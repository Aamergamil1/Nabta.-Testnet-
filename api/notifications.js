JavaScript

function normalizeHandle(val) {
  return String(val ?? "").trim().replace(/^@+/, "").toLowerCase();
}

const PI_API = "https://api.minepi.com/v2";

function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  return { url, key };
}

function supabaseHeaders(key, extra = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...extra
  };
}

async function readJson(response) {
  return response.json().catch(() => ({}));
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;

  if (typeof req.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch (_) {
      return {};
    }
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch (_) {
    return {};
  }
}

function sendError(res, status, error) {
  return res.status(status).json({
    success: false,
    error
  });
}

async function authenticatePi(req) {
  const authorization = String(req.headers.authorization || "").trim();
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    const error = new Error("Pi Bearer token is required.");
    error.status = 401;
    throw error;
  }

  const token = match[1].trim();

  const response = await fetch(`${PI_API}/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const me = await readJson(response);

  if (!response.ok || !me?.uid || !me?.username) {
    const error = new Error("Pi authentication failed.");
    error.status = 401;
    throw error;
  }

  return {
    uid: String(me.uid),
    username: normalizeHandle(me.username)
  };
}

async function supabaseGet(url, key, table, params) {
  const query = new URLSearchParams(params);

  const response = await fetch(
    `${url}/rest/v1/${table}?${query.toString()}`,
    {
      method: "GET",
      headers: supabaseHeaders(key)
    }
  );

  const data = await readJson(response);

  if (!response.ok) {
    const error = new Error(
      data?.message || `Supabase read failed: ${table}`
    );
    error.status = response.status;
    throw error;
  }

  return Array.isArray(data) ? data : [];
}

async function createOrderNotifications({
  url,
  key,
  me,
  paymentId,
  orderId
}) {
  if (String(process.env.PI_NETWORK || "").trim().toLowerCase() !== "testnet") {
    const error = new Error("This notification endpoint is restricted to Testnet.");
    error.status = 403;
    throw error;
  }

  const orders = await supabaseGet(url, key, "escrow_orders", {
    select: "id,payment_id,txid,buyer_username,status,metadata,gross_amount,created_at",
    id: `eq.${orderId}`,
    payment_id: `eq.${paymentId}`,
    limit: "1"
  });

  const order = orders[0];

  if (!order) {
    const error = new Error("Confirmed escrow order was not found.");
    error.status = 404;
    throw error;
  }

  const metadata =
    order.metadata &&
    typeof order.metadata === "object" &&
    !Array.isArray(order.metadata)
      ? order.metadata
      : {};

  if (
    String(order.status || "").toUpperCase() !== "HELD" ||
    String(order.payment_id || "").trim() !== paymentId ||
    String(metadata.pi_uid || "").trim() !== me.uid ||
    String(metadata.pi_network || "").trim() !== "Pi Testnet" ||
    normalizeHandle(order.buyer_username) !== me.username
  ) {
    const error = new Error("Pi identity or confirmed escrow order verification failed.");
    error.status = 403;
    throw error;
  }

  const items = await supabaseGet(url, key, "escrow_order_items", {
    select: "id,escrow_order_id,product_name,seller_username,quantity,gross_amount",
    escrow_order_id: `eq.${order.id}`,
    order: "created_at.asc"
  });

  if (
    !items.length ||
    items.some(item => String(item.escrow_order_id || "") !== String(order.id))
  ) {
    const error = new Error("Confirmed escrow order items are missing or invalid.");
    error.status = 409;
    throw error;
  }

  const sellerMap = new Map();

  for (const item of items) {
    const seller = normalizeHandle(item.seller_username);
    if (!seller) continue;

    const current = sellerMap.get(seller) || {
      titles: [],
      totalGross: 0
    };

    const quantity = Math.max(1, Number(item.quantity) || 1);
    const gross = Number(item.gross_amount) || 0;

    current.titles.push(
      `${item.product_name || "Order"} (${quantity})`
    );
    current.totalGross += gross;

    sellerMap.set(seller, current);
  }

  if (!sellerMap.size) {
    const error = new Error("No valid sellers were found for this escrow order.");
    error.status = 409;
    throw error;
  }

  const notifications = [];

  for (const [seller, info] of sellerMap.entries()) {
    const dedupeKey = `new_order:${order.id}:${seller}`;

    const payload = {
      recipient_username: seller,
      actor_username: me.username,
      notif_type: "new_order",
      title: `🛒 طلب جديد مؤكد بالضمان (${String(order.id).slice(0, 8)})`,
      body: `${info.titles.join("، ")} • الإجمالي: ${Number(info.totalGross.toFixed(7))} π من @${me.username}`,
      target_tab: "orders",
      reference_id: String(order.id),
      dedupe_key: dedupeKey,
      is_read: false
    };

    const query = new URLSearchParams({
      on_conflict: "dedupe_key"
    });

    const response = await fetch(
      `${url}/rest/v1/notifications?${query.toString()}`,
      {
        method: "POST",
        headers: supabaseHeaders(key, {
          Prefer: "resolution=ignore-duplicates,return=representation"
        }),
        body: JSON.stringify(payload)
      }
    );

    const created = await readJson(response);

    if (!response.ok) {
      const error = new Error(
        created?.message || "Failed to create seller notification."
      );
      error.status = response.status;
      throw error;
    }

    if (Array.isArray(created) && created.length) {
      notifications.push(created[0]);
    }
  }

  return {
    success: true,
    order_id: order.id,
    payment_id: paymentId,
    sellers_count: sellerMap.size,
    created_count: notifications.length,
    duplicate_safe: true
  };
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  const { url, key } = getSupabaseConfig();

  if (!url || !key) {
    return sendError(res, 500, "Supabase server configuration is incomplete.");
  }

  const method = String(req.method || "GET").toUpperCase();

  if (!["GET", "POST", "PATCH"].includes(method)) {
    return sendError(res, 405, "Method not allowed.");
  }

  try {
    const me = await authenticatePi(req);

    if (method === "GET") {
      const requestedUser = normalizeHandle(
        req.query?.user || req.headers["x-user-handle"] || ""
      );

      if (!requestedUser || requestedUser !== me.username) {
        return sendError(res, 403, "You can only read your own notifications.");
      }

      const limitRaw = Number(req.query?.limit || 30);
      const limit = Number.isFinite(limitRaw)
        ? Math.min(Math.max(limitRaw, 1), 100)
        : 30;

      const rows = await supabaseGet(url, key, "notifications", {
        select: "*",
        recipient_username: `eq.${me.username}`,
        order: "created_at.desc",
        limit: String(limit)
      });

      return res.status(200).json({
        success: true,
        notifications: rows,
        unread_count: rows.filter(n => n && n.is_read === false).length
      });
    }

    if (method === "POST") {
      const body = await parseJsonBody(req);

      const paymentId = String(body.paymentId || "").trim();
      const orderId = String(body.orderId || "").trim();

      if (!paymentId || !orderId) {
        return sendError(res, 400, "paymentId and orderId are required.");
      }

      const result = await createOrderNotifications({
        url,
        key,
        me,
        paymentId,
        orderId
      });

      return res.status(200).json(result);
    }

    if (method === "PATCH") {
      const body = await parseJsonBody(req);
      const id = String(body.id || "").trim();
      const markAll = body.mark_all === true;

      if (!id && !markAll) {
        return sendError(res, 400, "Specify id or mark_all: true.");
      }

      const query = new URLSearchParams({
        recipient_username: `eq.${me.username}`
      });

      if (id) {
        query.set("id", `eq.${id}`);
      } else {
        query.set("is_read", "eq.false");
      }

      const response = await fetch(
        `${url}/rest/v1/notifications?${query.toString()}`,
        {
          method: "PATCH",
          headers: supabaseHeaders(key),
          body: JSON.stringify({ is_read: true })
        }
      );

      const updated = await readJson(response);

      if (!response.ok) {
        return sendError(
          res,
          response.status || 500,
          updated?.message || "Failed to update notifications."
        );
      }

      return res.status(200).json({
        success: true,
        updated_count: Array.isArray(updated) ? updated.length : 0,
        notifications: Array.isArray(updated) ? updated : []
      });
    }
  } catch (err) {
    console.error("Notifications API error:", err);

    return sendError(
      res,
      Number.isInteger(err?.status) ? err.status : 500,
      err?.message || "Internal notifications error."
    );
  }
}
