// api/pi/complete.js
export default async function handler(req, res) {
  // دعم طلبات Preflight (CORS) إذا لزم الأمر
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
    const { paymentId, txid, orderData = {} } = req.body || {};

    if (!paymentId || !txid) {
      return res.status(400).json({
        success: false,
        error: "paymentId and txid are required"
      });
    }

    const piSecretKey = process.env.PI_SECRET_KEY;
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const feeRate = Number(process.env.ESCROW_FEE_RATE ?? "0.05");

    if (!piSecretKey || !supabaseUrl || !supabaseServiceKey) {
      return res.status(500).json({
        success: false,
        error: "Missing required environment variables (PI_SECRET_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)"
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
        body: JSON.stringify({ txid })
      }
    );

    const piPayment = await piCompleteRes.json();

    if (!piCompleteRes.ok) {
      return res.status(piCompleteRes.status).json({
        success: false,
        error: "Failed to complete payment with Pi API",
        details: piPayment
      });
    }

    // 2. حساب المبلغ الإجمالي، عمولة المنصة (5% افتراضياً)، وصافي البائع في الضمان (Escrow)
    const grossAmount = Number(
      piPayment.amount ?? orderData.amount ?? orderData.total_amount ?? 0
    );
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

    const supabaseHeaders = {
      apikey: supabaseServiceKey,
      Authorization: `Bearer ${supabaseServiceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    };

    // 3. تسجيل الدفعة في جدول payments
    const paymentPayload = {
      payment_id: paymentId,
      txid: txid,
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
    let paymentDbData = null;
    try {
      paymentDbData = paymentDbText ? JSON.parse(paymentDbText) : null;
    } catch {
      paymentDbData = paymentDbText;
    }

    if (!paymentDbRes.ok) {
      return res.status(500).json({
        success: false,
        error: "Pi payment completed, but failed to save to 'payments' table",
        details: paymentDbData
      });
    }

    // 4. إنشاء طلب الضمان (Escrow Order) وحجز المبلغ حتى تأكيد الاستلام
    const escrowPayload = {
      payment_id: paymentId,
      txid: txid,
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
    let escrowDbData = null;
    try {
      escrowDbData = escrowDbText ? JSON.parse(escrowDbText) : null;
    } catch {
      escrowDbData = escrowDbText;
    }

    if (!escrowDbRes.ok) {
      return res.status(500).json({
        success: false,
        error: "Pi payment completed, but failed to create 'escrow_orders' record",
        details: escrowDbData
      });
    }

    // 5. الرد النهائي للتطبيق
    return res.status(200).json({
      success: true,
      message: "Payment completed and held in escrow with 5% fee calculation",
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
