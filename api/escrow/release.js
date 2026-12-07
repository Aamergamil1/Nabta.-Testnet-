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
    const {
      qr_code = "",
      qrCode = "",
      orderId = "",
      paymentId = "",
      confirmDelivery = false,
      actorUsername = ""
    } = req.body || {};

    const normalizedQr = String(qr_code || qrCode || "").trim();
    const normalizedOrderId = String(orderId || "").trim();
    const normalizedPaymentId = String(paymentId || "").trim();

    if (!normalizedQr && !normalizedOrderId && !normalizedPaymentId) {
      return res.status(400).json({
        success: false,
        error: "Provide qr_code, orderId, or paymentId to release escrow."
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return res.status(500).json({
        success: false,
        error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable."
      });
    }

    const supabaseHeaders = {
      apikey: supabaseServiceKey,
      Authorization: `Bearer ${supabaseServiceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    };

    // 1. جلب طلب الضمان المطلوب
    let queryUrl = `${supabaseUrl}/rest/v1/escrow_orders?select=*&limit=1`;
    if (normalizedQr) {
      queryUrl += `&qr_code=eq.${encodeURIComponent(normalizedQr)}`;
    } else if (normalizedOrderId) {
      queryUrl += `&id=eq.${encodeURIComponent(normalizedOrderId)}`;
    } else if (normalizedPaymentId) {
      queryUrl += `&payment_id=eq.${encodeURIComponent(normalizedPaymentId)}`;
    }

    const orderRes = await fetch(queryUrl, {
      method: "GET",
      headers: supabaseHeaders
    });

    const orders = await orderRes.json().catch(() => []);
    if (!orderRes.ok || !Array.isArray(orders) || orders.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Escrow order not found."
      });
    }

    const order = orders[0];

    // 2. التحقق من رمز QR إذا تم إرساله
    if (normalizedQr && String(order.qr_code || "").trim() !== normalizedQr) {
      return res.status(400).json({
        success: false,
        error: "Invalid QR code for this escrow order."
      });
    }

    // إذا لم يُرسل qr_code، يشترط تأكيد التسليم صراحةً (confirmDelivery: true)
    if (!normalizedQr && confirmDelivery !== true) {
      return res.status(400).json({
        success: false,
        error: "qr_code or confirmDelivery=true is required to release escrow."
      });
    }

    // 3. منع التحرير المكرر
    if (order.status === "released" || order.released_at) {
      return res.status(200).json({
        success: true,
        already_released: true,
        message: "Escrow order has already been released.",
        escrow_order: order
      });
    }

    if (order.status !== "held_in_escrow") {
      return res.status(409).json({
        success: false,
        error: `Cannot release order from current status: ${order.status}`
      });
    }

    const sellerUsername = String(order.seller_username || "").trim();
    const sellerAmount = Number(order.seller_amount || 0);
    const releasedAt = new Date().toISOString();

    // 4. تحديث حالة طلب الضمان إلى released (مع شرط status=eq.held_in_escrow لزيادة الأمان ضد التكرار)
    const updatedMetadata = {
      ...(order.metadata && typeof order.metadata === "object" ? order.metadata : {}),
      released_by: actorUsername || order.buyer_username || "system",
      release_method: normalizedQr ? "qr_code" : "delivery_confirmation",
      released_at: releasedAt
    };

    const updateOrderRes = await fetch(
      `${supabaseUrl}/rest/v1/escrow_orders?id=eq.${encodeURIComponent(order.id)}&status=eq.held_in_escrow`,
      {
        method: "PATCH",
        headers: supabaseHeaders,
        body: JSON.stringify({
          status: "released",
          released_at: releasedAt,
          metadata: updatedMetadata
        })
      }
    );

    const updatedOrders = await updateOrderRes.json().catch(() => []);
    if (!updateOrderRes.ok || !Array.isArray(updatedOrders) || updatedOrders.length === 0) {
      return res.status(409).json({
        success: false,
        error: "Order was already processed or could not be updated."
      });
    }

    const releasedOrder = updatedOrders[0];

    // 5. نقل صافي المبلغ للتاجر من escrow_balance إلى available_balance
    let updatedMerchant = null;
    if (sellerUsername && sellerUsername !== "unknown_seller") {
      const merchantRes = await fetch(
        `${supabaseUrl}/rest/v1/merchants?pi_username=eq.${encodeURIComponent(sellerUsername)}&select=*&limit=1`,
        { method: "GET", headers: supabaseHeaders }
      );
      const merchants = await merchantRes.json().catch(() => []);

      if (Array.isArray(merchants) && merchants.length > 0) {
        const merchant = merchants[0];
        const currentEscrow = Number(merchant.escrow_balance || 0);
        const currentAvailable = Number(merchant.available_balance || 0);

        const nextEscrow = Number(Math.max(0, currentEscrow - sellerAmount).toFixed(7));
        const nextAvailable = Number((currentAvailable + sellerAmount).toFixed(7));

        const patchMerchantRes = await fetch(
          `${supabaseUrl}/rest/v1/merchants?pi_username=eq.${encodeURIComponent(sellerUsername)}`,
          {
            method: "PATCH",
            headers: supabaseHeaders,
            body: JSON.stringify({
              escrow_balance: nextEscrow,
              available_balance: nextAvailable,
              updated_at: releasedAt
            })
          }
        );

        const patchedMerchants = await patchMerchantRes.json().catch(() => []);
        if (patchMerchantRes.ok && Array.isArray(patchedMerchants) && patchedMerchants.length > 0) {
          updatedMerchant = patchedMerchants[0];
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "Escrow released and seller balance updated.",
      released_amount_pi: sellerAmount,
      escrow_order: releasedOrder,
      merchant: updatedMerchant
    });
  } catch (err) {
    console.error("Error in /api/escrow/release:", err);
    return res.status(500).json({
      success: false,
      error: "Internal server error in escrow release endpoint",
      details: err?.message || String(err)
    });
  }
}
