
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({
      ok: false,
      error: "Method not allowed. Use the secure payment and escrow endpoints."
    });
  }

  const network = String(process.env.PI_NETWORK || "").trim().toLowerCase();

  if (network !== "testnet") {
    return res.status(403).json({
      ok: false,
      error: "This endpoint is restricted to Testnet."
    });
  }

  const supabaseUrl = String(process.env.SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "");

  const serviceKey = String(
    process.env.SUPABASE_SERVICE_ROLE_KEY || ""
  ).trim();

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({
      ok: false,
      error: "Missing Supabase server configuration."
    });
  }

  function normalizeHandle(value) {
    return String(value || "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();
  }

  function sendError(status, message, details) {
    return res.status(status).json({
      ok: false,
      error: message,
      ...(details ? { details } : {})
    });
  }

  async function supabaseGet(table, filters = {}) {
    const params = new URLSearchParams();

    params.set("select", "*");
    params.set("limit", "500");

    for (const [key, value] of Object.entries(filters)) {
      params.set(key, value);
    }

    const url =
      `${supabaseUrl}/rest/v1/${table}?${params.toString()}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Accept: "application/json"
      }
    });

    const data = await response.json().catch(() => []);

    if (!response.ok) {
      const error = new Error(
        data?.message || `Supabase ${table} request failed.`
      );
      error.status = response.status;
      throw error;
    }

    return Array.isArray(data) ? data : [];
  }

  try {
    // 1. تحديد نوع العرض المطلوب.
    const wantsBuyer = req.query?.buyer !== undefined;
    const wantsSeller = req.query?.seller !== undefined;

    if (wantsBuyer === wantsSeller) {
      return sendError(
        400,
        "Specify either buyer or seller view."
      );
    }

    // 2. التحقق من Pi Access Token.
    const authorization = String(
      req.headers?.authorization || ""
    );

    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);

    if (!tokenMatch) {
      return sendError(401, "Pi authentication is required.");
    }

    const accessToken = tokenMatch[1].trim();

    if (!accessToken) {
      return sendError(401, "Invalid Pi access token.");
    }

    const meResponse = await fetch(
      "https://api.minepi.com/v2/me",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json"
        }
      }
    );

    const me = await meResponse.json().catch(() => ({}));

    if (!meResponse.ok || !me.uid || !me.username) {
      return sendError(401, "Pi authentication failed.");
    }

    const authenticatedUser = normalizeHandle(me.username);

    if (!authenticatedUser) {
      return sendError(401, "Invalid Pi username.");
    }

    // 3. التأكد من أن نوع العرض المطلوب يطابق المستخدم الموثق.
    const requestedHandle = normalizeHandle(
      wantsBuyer ? req.query.buyer : req.query.seller
    );

    if (
      !requestedHandle ||
      requestedHandle !== authenticatedUser
    ) {
      return sendError(
        403,
        "You cannot access another user's orders."
      );
    }

    // 4. عرض طلبات المشتري: سجل رئيسي واحد مع عناصره.
    if (wantsBuyer) {
      const orders = await supabaseGet("escrow_orders", {
        buyer_username: `eq.${authenticatedUser}`,
        order: "created_at.desc"
      });

      if (!orders.length) {
        return res.status(200).json({
          ok: true,
          view: "buyer",
          orders: []
        });
      }

      const orderIds = orders.map((order) => order.id);

      const items = await supabaseGet("escrow_order_items", {
        escrow_order_id: `in.(${orderIds.join(",")})`,
        order: "created_at.asc"
      });

      const itemsByOrder = new Map();

      for (const item of items) {
        const key = String(item.escrow_order_id);

        if (!itemsByOrder.has(key)) {
          itemsByOrder.set(key, []);
        }

        itemsByOrder.get(key).push(item);
      }

      const result = orders.map((order) => {
        const orderItems = itemsByOrder.get(String(order.id)) || [];

        const sellers = [
          ...new Set(
            orderItems
              .map((item) => normalizeHandle(item.seller_username))
              .filter(Boolean)
          )
        ];

        const totalQuantity = orderItems.reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0
        );

        return {
          ...order,

          product_name:
            orderItems.length === 1
              ? orderItems[0].product_name
              : orderItems.length > 1
              ? `طلب متعدد المنتجات (${orderItems.length})`
              : order.item_title || "Order",

          quantity: totalQuantity || 1,

          seller_username:
            sellers.length === 1
              ? sellers[0]
              : sellers.length > 1
              ? "multiple"
              : order.seller_username || "",

          amount_pi: Number(order.gross_amount || 0),

          notes:
            order.notes ||
            order.metadata?.address ||
            "",

          items: orderItems
        };
      });

      return res.status(200).json({
        ok: true,
        view: "buyer",
        orders: result
      });
    }

    // 5. عرض عناصر التاجر فقط.
    const sellerItems = await supabaseGet(
      "escrow_order_items",
      {
        seller_username: `eq.${authenticatedUser}`,
        order: "created_at.desc"
      }
    );

    if (!sellerItems.length) {
      return res.status(200).json({
        ok: true,
        view: "merchant",
        orders: []
      });
    }

    const parentIds = [
      ...new Set(
        sellerItems.map((item) => String(item.escrow_order_id))
      )
    ];

    const parentOrders = await supabaseGet("escrow_orders", {
      id: `in.(${parentIds.join(",")})`
    });

    const parentMap = new Map(
      parentOrders.map((order) => [
        String(order.id),
        order
      ])
    );

    const merchantRows = sellerItems
      .map((item) => {
        const parent = parentMap.get(
          String(item.escrow_order_id)
        );

        if (!parent) return null;

        return {
          ...parent,
          ...item,

          // الاحتفاظ بمعرف الطلب الرئيسي.
          id: parent.id,
          order_id: parent.id,
          order_item_id: item.id,

          // بيانات هذا التاجر وهذا المنتج فقط.
          product_id: item.product_id,
          product_name: item.product_name,
          seller_username: item.seller_username,
          quantity: item.quantity,

          gross_amount: Number(item.gross_amount || 0),
          amount_pi: Number(item.gross_amount || 0),

          platform_fee: Number(item.platform_fee || 0),
          seller_payout: Number(item.seller_payout || 0),

          // بيانات الطلب الرئيسي.
          payment_id: parent.payment_id,
          txid: parent.txid,
          status: parent.status,
          created_at: parent.created_at,

          notes:
            parent.notes ||
            parent.metadata?.address ||
            ""
        };
      })
      .filter(Boolean);

    return res.status(200).json({
      ok: true,
      view: "merchant",
      orders: merchantRows
    });

  } catch (err) {
    console.error("Secure orders API error:", err);

    return sendError(
      err.status || 500,
      err.status ? err.message : "Failed to load orders."
    );
  }
}
