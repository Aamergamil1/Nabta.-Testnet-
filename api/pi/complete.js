const PI_API = "https://api.minepi.com/v2";

function sendError(res, status, error, extra = {}) {
  const safeStatus =
    Number.isInteger(status) && status >= 400 && status <= 599
      ? status
      : 500;

  return res.status(safeStatus).json({
    success: false,
    error,
    ...extra,
  });
}

async function readJson(response) {
  return response.json().catch(() => ({}));
}

async function supabaseRpc(url, key, functionName, args) {
  const response = await fetch(`${url}/rest/v1/rpc/${functionName}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });

  const data = await readJson(response);

  if (!response.ok) {
    const error = new Error(
      data?.message ||
        data?.details ||
        data?.hint ||
        `Supabase RPC ${functionName} failed (${response.status})`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

async function getPiPayment(paymentId, piSecretKey) {
  const response = await fetch(
    `${PI_API}/payments/${encodeURIComponent(paymentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Key ${piSecretKey}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await readJson(response);

  if (!response.ok) {
    const error = new Error(
      data?.message || "Could not retrieve payment from Pi"
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

function extractOrderItems(metadata) {
  if (!metadata || typeof metadata !== "object") {
    throw new Error("Payment metadata is missing");
  }

  // سلة متعددة المنتجات
  if (Array.isArray(metadata.items) && metadata.items.length > 0) {
    return metadata.items.map((item) => ({
      product_id: String(item?.productId || item?.product_id || "").trim(),
      quantity: Number(item?.quantity ?? item?.qty),
    }));
  }

  // شراء منتج واحد
  if (metadata.productId) {
    return [
      {
        product_id: String(metadata.productId).trim(),
        quantity: Number(metadata.qty),
      },
    ];
  }

  throw new Error("No valid products found in payment metadata");
}

function parseRequestBody(rawBody) {
  if (!rawBody) return {};
  if (typeof rawBody === "object") return rawBody;
  if (typeof rawBody === "string") {
    try {
      return JSON.parse(rawBody);
    } catch {
      const err = new Error("Invalid JSON request body");
      err.status = 400;
      throw err;
    }
  }
  return {};
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return sendError(res, 405, "Method not allowed. Use POST.");
  }

  try {
    const body = parseRequestBody(req.body);

    const paymentId = String(body.paymentId || "").trim();
    const suppliedTxid = String(body.txid || "").trim();
    const incompleteRecovery = body.incompleteRecovery === true;

    if (!paymentId) {
      return sendError(res, 400, "paymentId is required");
    }

    // لا نقبل أي شبكة يحددها المتصفح.
    if (
      String(process.env.PI_NETWORK || "")
        .trim()
        .toLowerCase() !== "testnet"
    ) {
      return sendError(
        res,
        500,
        "This endpoint is configured for Testnet only"
      );
    }

    const piSecretKey = process.env.PI_SECRET_KEY;
    const supabaseUrl = String(process.env.SUPABASE_URL || "")
      .trim()
      .replace(/\/+$/, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!piSecretKey || !supabaseUrl || !serviceKey) {
      return sendError(
        res,
        500,
        "Server environment configuration is incomplete"
      );
    }

    // 1. التحقق من هوية المستخدم باستخدام Pi Access Token.
    const authorization = String(req.headers.authorization || "");
    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);

    if (!tokenMatch) {
      return sendError(res, 401, "Pi access token is required");
    }

    const accessToken = tokenMatch[1].trim();

    const meResponse = await fetch(`${PI_API}/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const me = await readJson(meResponse);

    if (!meResponse.ok || !me.uid || !me.username) {
      return sendError(res, 401, "Pi user authentication failed");
    }

    // 2. جلب الدفع من Pi، وعدم الاعتماد على بيانات الدفع المرسلة من المتصفح.
    let piPayment = await getPiPayment(paymentId, piSecretKey);

    if (piPayment.identifier && piPayment.identifier !== paymentId) {
      return sendError(res, 400, "Payment identifier mismatch");
    }

    if (piPayment.user_uid !== me.uid) {
      return sendError(
        res,
        403,
        "Payment does not belong to the authenticated Pi user"
      );
    }

    if (piPayment.network !== "Pi Testnet") {
      return sendError(res, 400, "Payment is not on Pi Testnet");
    }

    if (piPayment.status?.cancelled || piPayment.status?.user_cancelled) {
      return sendError(res, 400, "Payment was cancelled");
    }

    if (!piPayment.status?.developer_approved) {
      return sendError(res, 409, "Payment has not been approved");
    }

    const piTxid = String(piPayment.transaction?.txid || "").trim();

    if (!piTxid) {
      return sendError(
        res,
        409,
        "Pi has not supplied a transaction ID yet",
        {
          paymentId,
          incompleteRecovery,
          reconciliation_required: true,
        }
      );
    }

    if (suppliedTxid && piTxid !== suppliedTxid) {
      return sendError(
        res,
        400,
        "Transaction ID does not match Pi payment"
      );
    }

    const grossAmount = Number(piPayment.amount);

    if (!Number.isFinite(grossAmount) || grossAmount <= 0) {
      return sendError(res, 400, "Invalid Pi payment amount");
    }

    // 3. استخراج المنتجات من metadata التي أعادتها Pi.
    // لا نستخدم metadata المرسلة مباشرة في طلب complete.
    const orderItems = extractOrderItems(piPayment.metadata);

    for (const item of orderItems) {
      if (
        !item.product_id ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return sendError(res, 400, "Invalid product or quantity");
      }
    }

    const feeRateValue = Number(process.env.ESCROW_FEE_RATE ?? "0.05");

    const feeRate =
      Number.isFinite(feeRateValue) && feeRateValue >= 0 && feeRateValue < 1
        ? feeRateValue
        : 0.05;

    // 4. إنشاء الحجز الذري في Supabase.
    // هذه الدالة تتحقق من الأسعار والمخزون من قاعدة البيانات.
    const prepared = await supabaseRpc(
      supabaseUrl,
      serviceKey,
      "prepare_nabta_escrow",
      {
        p_payment_id: paymentId,
        p_txid: piTxid,
        p_buyer_username: me.username,
        p_pi_amount: grossAmount,
        p_fee_rate: feeRate,
        p_items: orderItems,
        p_metadata: {
          pi_network: "Pi Testnet",
          pi_uid: me.uid,
          pi_payment_id: paymentId,
          incomplete_recovery: incompleteRecovery,
        },
      }
    );

    if (!prepared?.ok || !prepared.order_id) {
      return sendError(
        res,
        prepared?.status || 500,
        prepared?.error || "Supabase did not confirm escrow preparation"
      );
    }

    // 5. إتمام الدفع عبر Pi.
    // إذا كان Pi قد أكمله سابقاً، لا نكرر طلب الإتمام.
    if (!piPayment.status?.developer_completed) {
      const completeResponse = await fetch(
        `${PI_API}/payments/${encodeURIComponent(paymentId)}/complete`,
        {
          method: "POST",
          headers: {
            Authorization: `Key ${piSecretKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ txid: piTxid }),
        }
      );

      const completeData = await readJson(completeResponse);

      if (!completeResponse.ok) {
        console.error(
          "Pi completion response:",
          completeResponse.status,
          completeData
        );

        return sendError(
          res,
          409,
          "Escrow is reserved, but Pi completion is not confirmed. Do not retry payment.",
          {
            paymentId,
            order_id: prepared.order_id,
            escrow_status: "PENDING_COMPLETION",
            reconciliation_required: true,
          }
        );
      }
    }

    // 6. إعادة قراءة حالة الدفع من Pi بعد الإتمام.
    piPayment = await getPiPayment(paymentId, piSecretKey);

    const finalTxid = String(piPayment.transaction?.txid || "").trim();

    if (
      piPayment.user_uid !== me.uid ||
      piPayment.network !== "Pi Testnet" ||
      finalTxid !== piTxid ||
      !piPayment.status?.developer_completed ||
      !(
        piPayment.status?.transaction_verified === true ||
        piPayment.transaction?.verified === true
      )
    ) {
      return sendError(
        res,
        409,
        "Pi payment completion or transaction verification is not confirmed",
        {
          paymentId,
          order_id: prepared.order_id,
          escrow_status: "PENDING_COMPLETION",
          reconciliation_required: true,
        }
      );
    }

    // 7. تثبيت الضمان في معاملة Supabase ذرية.
    const finalized = await supabaseRpc(
      supabaseUrl,
      serviceKey,
      "finalize_nabta_escrow",
      {
        p_payment_id: paymentId,
        p_txid: piTxid,
      }
    );

    if (!finalized?.ok || finalized.status !== "HELD") {
      return sendError(
        res,
        500,
        "Pi payment completed, but escrow finalization needs reconciliation",
        {
          paymentId,
          order_id: prepared.order_id,
          reconciliation_required: true,
        }
      );
    }

    // 8. إرجاع بيانات مؤكدة للواجهة.
    const [orderResponse, itemsResponse] = await Promise.all([
      fetch(
        `${supabaseUrl}/rest/v1/escrow_orders?id=eq.${encodeURIComponent(
          prepared.order_id
        )}&select=*`,
        {
          method: "GET",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      ),
      fetch(
        `${supabaseUrl}/rest/v1/escrow_order_items?escrow_order_id=eq.${encodeURIComponent(
          prepared.order_id
        )}&select=*`,
        {
          method: "GET",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      ),
    ]);

    const [orderRows, orderItemsRows] = await Promise.all([
      readJson(orderResponse),
      readJson(itemsResponse),
    ]);

    const order = Array.isArray(orderRows) ? orderRows[0] : null;

    if (!orderResponse.ok || !itemsResponse.ok || !order) {
      return sendError(
        res,
        500,
        "Escrow was finalized, but order details could not be loaded",
        {
          paymentId,
          order_id: prepared.order_id,
          escrow_status: "HELD",
        }
      );
    }

    return res.status(200).json({
      success: true,
      ok: true,
      duplicate: Boolean(prepared.duplicate || finalized.duplicate),
      network: "testnet",
      paymentId,
      txid: piTxid,
      incompleteRecovery,
      order,
      escrow_order: order,
      items: Array.isArray(orderItemsRows) ? orderItemsRows : [],
      order_code: order.id,
      escrow_code: order.qr_code,
      qr_code: order.qr_code,
      breakdown: {
        gross_amount: order.gross_amount,
        platform_fee: order.platform_fee,
        seller_payout: order.seller_payout,
        fee_rate: order.fee_rate,
      },
    });
  } catch (err) {
    console.error("Error in /api/pi/complete:", {
      message: err?.message || String(err),
      status: err?.status || null,
      data: err?.data || null,
    });

    return sendError(
      res,
      err?.status || 500,
      err?.message || "Internal server error in complete endpoint"
    );
  }
}
