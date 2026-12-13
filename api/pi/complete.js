import crypto from "crypto";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { paymentId, txid = "", orderData = {} } = body;

    if (!paymentId) {
      return res.status(400).json({
        success: false,
        error: "paymentId is required"
      });
    }

    const piSecretKey = process.env.PI_SECRET_KEY;
    if (!piSecretKey) {
      return res.status(500).json({
        success: false,
        error: "Missing PI_SECRET_KEY environment variable"
      });
    }

    const supabaseUrl = String(process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const supabaseHeaders =
      supabaseUrl && supabaseServiceKey
        ? {
            apikey: supabaseServiceKey,
            Authorization: `Bearer ${supabaseServiceKey}`,
            "Content-Type": "application/json",
            Prefer: "return=representation"
          }
        : null;

    const networkMode =
      String(orderData.network || process.env.PI_NETWORK || "testnet")
        .trim()
        .toLowerCase() === "mainnet"
        ? "mainnet"
        : "testnet";

    // 0. منع التكرار: فحص إن كان payment_id مسجلاً مسبقاً في Supabase
    if (supabaseHeaders) {
      const existingPaymentRes = await fetch(
        `${supabaseUrl}/rest/v1/payments?payment_id=eq.${encodeURIComponent(paymentId)}&select=*`,
        { method: "GET", headers: supabaseHeaders }
      );
      const existingPayments = await existingPaymentRes.json().catch(() => []);

      if (Array.isArray(existingPayments) && existingPayments.length > 0) {
        const existingEscrowRes = await fetch(
          `${supabaseUrl}/rest/v1/escrow_orders?payment_id=eq.${encodeURIComponent(paymentId)}&select=*`,
          { method: "GET", headers: supabaseHeaders }
        );
        const existingEscrow = await existingEscrowRes.json().catch(() => []);

        return res.status(200).json({
          success: true,
          duplicate: true,
          network: networkMode,
          message: "Payment already processed and recorded",
          payment: existingPayments[0],
          escrow_order: Array.isArray(existingEscrow) ? existingEscrow[0] || null : null
        });
      }
    }

    // 1. إتمام الدفع رسمياً عبر خوادم Pi Platform API
    const piCompleteRes = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/complete`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${piSecretKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(txid ? { txid } : {})
      }
    );

    const piPayment = await piCompleteRes.json().catch(() => ({}));

    if (!piCompleteRes.ok) {
      return res.status(piCompleteRes.status).json({
        success: false,
        network: networkMode,
        error: "Failed to complete payment with Pi API",
        details: piPayment
      });
    }

    // 2. حساب المبالغ والعمولة
    const grossAmount = Number(
      piPayment.amount ?? orderData.amount ?? orderData.total_amount ?? 0
    );
    const feeRate = Number(process.env.ESCROW_FEE_RATE ?? "0.05");
    const safeFeeRate = Number.isFinite(feeRate) && feeRate >= 0 && feeRate < 1 ? feeRate : 0.05;
    const platformFee = Number((grossAmount * safeFeeRate).toFixed(7));
    const sellerNetAmount = Number((grossAmount - platformFee).toFixed(7));

    const buyerUsername =
      orderData.buyer_username ||
      piPayment.user?.username ||
      "unknown_buyer";

    const sellerUsername =
      orderData.seller_username ||
      orderData.merchant_username ||
      "unknown_seller";

    const resolvedTxid = txid || piPayment.transaction?.txid || "";

    // توليد رمز QR تلقائياً إذا لم يُمرّر
    const generatedQrCode =
      orderData.qr_code ||
      `NABTA-QR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    let paymentDbData = null;
    let escrowDbData = null;
    const dbWarnings = [];

    // 3. تسجيل الدفعة وطلب الضمان وتحديث رصيد الضمان للتاجر
    if (supabaseHeaders) {
      const paymentPayload = {
        payment_id: paymentId,
        txid: resolvedTxid,
        buyer_username: buyerUsername,
        seller_username: sellerUsername,
        amount: grossAmount,
        fee_rate: safeFeeRate,
        platform_fee: platformFee,
        seller_net_amount: sellerNetAmount,
        network: networkMode,
        status: "completed_in_escrow",
        raw_pi_data: piPayment
      };

      const paymentDbRes = await fetch(`${supabaseUrl}/rest/v1/payments`, {
        method: "POST",
        headers: supabaseHeaders,
        body: JSON.stringify(paymentPayload)
      });

      const paymentDbText = await paymentDbRes.text();
      try {
        paymentDbData = paymentDbText ? JSON.parse(paymentDbText) : null;
      } catch {
        paymentDbData = paymentDbText;
      }

      if (!paymentDbRes.ok) {
        console.warn("Supabase payments insert warning:", paymentDbData);
        dbWarnings.push({ table: "payments", details: paymentDbData });
      }

      const escrowPayload = {
        payment_id: paymentId,
        txid: resolvedTxid,
        buyer_username: buyerUsername,
        seller_username: sellerUsername,
        gross_amount: grossAmount,
        fee_rate: safeFeeRate,
        platform_fee: platformFee,
        seller_amount: sellerNetAmount,
        network: networkMode,
        status: "held_in_escrow",
        item_title: orderData.item_title || orderData.title || null,
        item_id: orderData.item_id || null,
        qr_code: generatedQrCode,
        metadata: orderData.metadata || null
      };

      const escrowDbRes = await fetch(`${supabaseUrl}/rest/v1/escrow_orders`, {
        method: "POST",
        headers: supabaseHeaders,
        body: JSON.stringify(escrowPayload)
      });

      const escrowDbText = await escrowDbRes.text();
      try {
        escrowDbData = escrowDbText ? JSON.parse(escrowDbText) : null;
      } catch {
        escrowDbData = escrowDbText;
      }

      if (!escrowDbRes.ok) {
        console.warn("Supabase escrow_orders insert warning:", escrowDbData);
        dbWarnings.push({ table: "escrow_orders", details: escrowDbData });
      }

      // تحديث escrow_balance للتاجر إذا كان معروفاً
      if (sellerUsername && sellerUsername !== "unknown_seller") {
        const merchantRes = await fetch(
          `${supabaseUrl}/rest/v1/merchants?pi_username=eq.${encodeURIComponent(sellerUsername)}&select=*`,
          { method: "GET", headers: supabaseHeaders }
        );
        const merchants = await merchantRes.json().catch(() => []);

        if (Array.isArray(merchants) && merchants.length > 0) {
          const currentEscrow = Number(merchants[0].escrow_balance || 0);
          const nextEscrow = Number((currentEscrow + sellerNetAmount).toFixed(7));

          await fetch(
            `${supabaseUrl}/rest/v1/merchants?pi_username=eq.${encodeURIComponent(sellerUsername)}`,
            {
              method: "PATCH",
              headers: supabaseHeaders,
              body: JSON.stringify({
                escrow_balance: nextEscrow,
                updated_at: new Date().toISOString()
              })
            }
          );
        }
      }
    } else {
      dbWarnings.push({
        table: "supabase",
        details: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
      });
    }

    return res.status(200).json({
      success: true,
      network: networkMode,
      message: "Payment completed with Pi API",
      qr_code: generatedQrCode,
      payment: Array.isArray(paymentDbData) ? paymentDbData[0] : paymentDbData,
      escrow_order: Array.isArray(escrowDbData) ? escrowDbData[0] : escrowDbData,
      breakdown: {
        gross_amount: grossAmount,
        fee_rate: safeFeeRate,
        platform_fee: platformFee,
        seller_net_amount: sellerNetAmount
      },
      db_warnings: dbWarnings
    });
  } catch (err) {
    console.error("Error in /api/pi/complete:", err);
    return res.status(500).json({
      success: false,
      error: "Internal server error in complete endpoint",
      details: err?.message || String(err)
    });
  }
}
