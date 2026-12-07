// api/pi/complete.js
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
    const { paymentId, txid = "", orderData = {} } = req.body || {};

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

    // 3. تسجيل الدفعة في Supabase إذا كانت متغيراته متوفرة
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    let paymentDbData = null;
    let escrowDbData = null;

    if (supabaseUrl && supabaseServiceKey) {
      const supabaseHeaders = {
        apikey: supabaseServiceKey,
        Authorization: `Bearer ${supabaseServiceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation"
      };

      const paymentPayload = {
        payment_id: paymentId,
        txid: resolvedTxid,
        buyer_username: buyerUsername,
        seller_username: sellerUsername,
        amount: grossAmount,
        fee_rate: safeFeeRate,
        platform_fee: platformFee,
        seller_net_amount: sellerNetAmount,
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
        status: "held_in_escrow",
        item_title: orderData.item_title || orderData.title || null,
        item_id: orderData.item_id || null,
        qr_code: orderData.qr_code || null,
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
      }
    }

    return res.status(200).json({
      success: true,
      message: "Payment completed with Pi API",
      payment: Array.isArray(paymentDbData) ? paymentDbData[0] : paymentDbData,
      escrow_order: Array.isArray(escrowDbData) ? escrowDbData[0] : escrowDbData,
      breakdown: {
        gross_amount: grossAmount,
        fee_rate: safeFeeRate,
        platform_fee: platformFee,
        seller_net_amount: sellerNetAmount
      }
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
