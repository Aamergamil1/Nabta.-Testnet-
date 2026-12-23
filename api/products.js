export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-admin-username");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  function normalizeHandle(val) {
    return String(val ?? "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();
  }

  const rawEnv = String(process.env.APP_ENV || process.env.NETWORK_ENV || "testnet")
    .trim()
    .toLowerCase();

  if (rawEnv === "mainnet") {
    return res.status(403).json({
      ok: false,
      error: "This endpoint is restricted to testnet environment only",
    });
  }

  const envMode = rawEnv === "testnet" ? "testnet" : rawEnv;

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({
      ok: false,
      error: "Missing SUPABASE_URL or Supabase API key in environment variables",
    });
  }

  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  const tableEndpoint = `${supabaseUrl}/rest/v1/products`;

  function isAdminAuthorized(request) {
    const expectedAdmin = normalizeHandle(process.env.ADMIN_USERNAME || "");
    if (!expectedAdmin) {
      return { ok: false, status: 503, error: "ADMIN_USERNAME is not configured on server" };
    }

    const providedAdmin = normalizeHandle(
      request.headers["x-admin-username"] || request.headers["X-Admin-Username"] || ""
    );

    if (!providedAdmin || providedAdmin !== expectedAdmin) {
      return { ok: false, status: 403, error: "Admin authorization required" };
    }

    return { ok: true };
  }

  // توحيد شكل المنتج بين أعمدة الجدول القديمة/الجديدة والواجهة
  function normalizeProductRow(row) {
    const activeFlag =
      row.active !== undefined ? row.active === true : row.is_active !== false;

    const priceNum =
      row.price_num !== undefined && row.price_num !== null
        ? Number(row.price_num)
        : row.price_pi !== undefined && row.price_pi !== null
        ? Number(row.price_pi)
        : Number(row.price ?? 0);

    const photoUrl = row.photo_url || row.image_url || null;
    const category = row.category || row.category_key || row.category_ar || "plants";

    let approvalStatus = row.approval_status ?? row.review_status ?? row.moderation_status;
    if (!approvalStatus) {
      approvalStatus = activeFlag ? "approved" : "hidden";
    }

    return {
      ...row,
      price_num: Number.isFinite(priceNum) ? priceNum : 0,
      price: Number.isFinite(priceNum) ? priceNum : 0,
      price_pi: row.price_pi !== undefined ? row.price_pi : priceNum,
      photo_url: photoUrl,
      image_url: row.image_url !== undefined ? row.image_url : photoUrl,
      category,
      is_active: activeFlag,
      is_approved: row.is_approved !== undefined ? row.is_approved === true : activeFlag,
      approval_status: approvalStatus,
    };
  }

  async function sendWithColumnFallback(url, method, initialPayload) {
    let payload = initialPayload ? { ...initialPayload } : null;
    let lastResponse = null;
    let lastData = null;

    for (let attempt = 0; attempt < 20; attempt++) {
      const options = { method, headers };
      if (payload && method !== "GET" && method !== "DELETE") {
        options.body = JSON.stringify(payload);
      }

      lastResponse = await fetch(url, options);
      lastData = await lastResponse.json().catch(() => ({}));

      if (lastResponse.ok) {
        return { response: lastResponse, data: lastData, payload };
      }

      const errMsg = String(lastData?.message || lastData?.details || lastData?.hint || "");
      const match =
        errMsg.match(/Could not find the '([^']+)' column/i) ||
        errMsg.match(/column "([^"]+)" of relation "products" does not exist/i) ||
        errMsg.match(/column products\.([a-zA-Z0-9_]+) does not exist/i);

      if (match && match[1] && payload && Object.prototype.hasOwnProperty.call(payload, match[1])) {
        delete payload[match[1]];
        continue;
      }

      break;
    }

    return { response: lastResponse, data: lastData, payload };
  }

  try {
    // 1) جلب المنتجات (GET)
    if (req.method === "GET") {
      const { category, chip, seller, all } = req.query;
      const includeAll = all === "true";
      const params = new URLSearchParams();

      if (category && category !== "all" && category !== "الكل") {
        params.set("category", `eq.${category}`);
      }
      if (chip && chip !== "all" && chip !== "الكل") {
        params.set("chip", `eq.${chip}`);
      }
      if (seller) {
        params.set("seller_username", `eq.${normalizeHandle(seller)}`);
      }
      params.set("order", "created_at.desc");

      let url = `${tableEndpoint}?${params.toString()}`;
      let response = await fetch(url, { method: "GET", headers });
      let data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const fallbackParams = new URLSearchParams(params);
        fallbackParams.delete("order");
        const fallbackUrl = `${tableEndpoint}?${fallbackParams.toString()}`;
        response = await fetch(fallbackUrl, { method: "GET", headers });
        data = await response.json().catch(() => ({}));
      }

      if (!response.ok) {
        return res.status(response.status).json({
          ok: false,
          environment: envMode,
          error: data.message || "Failed to fetch products",
          details: data,
        });
      }

      let rows = (Array.isArray(data) ? data : []).map(normalizeProductRow);

      if (!includeAll) {
        rows = rows.filter((row) => {
          if (row.is_active === false || row.is_hidden === true) return false;
          const statusVal = String(
            row.approval_status ?? row.review_status ?? row.moderation_status ?? ""
          )
            .trim()
            .toLowerCase();

          if (
            ["hidden", "blocked", "rejected", "pending_approval", "pending", "review"].includes(
              statusVal
            )
          ) {
            return false;
          }
          if (["approved", "published", "active"].includes(statusVal)) {
            return true;
          }
          return row.is_approved === true;
        });
      }

      return res.status(200).json({
        ok: true,
        environment: envMode,
        products: rows,
      });
    }

    // 2) إضافة منتج جديد (POST) — يبدأ قيد المراجعة ولا يُنشر للعامة قبل الاعتماد
    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

      const name = String(body.name || "").trim();
      if (!name) {
        return res.status(400).json({
          ok: false,
          environment: envMode,
          error: "Product name is required",
        });
      }

      const sellerHandle = normalizeHandle(body.seller_username || "");
      if (!sellerHandle) {
        return res.status(400).json({
          ok: false,
          environment: envMode,
          error: "seller_username is required",
        });
      }

      const rawPrice =
        body.price_num !== undefined && body.price_num !== null && body.price_num !== ""
          ? Number(body.price_num)
          : body.price_pi !== undefined && body.price_pi !== null && body.price_pi !== ""
          ? Number(body.price_pi)
          : body.price !== undefined && body.price !== null && body.price !== ""
          ? Number(body.price)
          : 0;

      const priceNum = Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0;
      const priceText = String(body.price_text || "").trim() || `${priceNum} π`;

      let imagesArray = [];
      if (Array.isArray(body.images)) {
        imagesArray = body.images.filter(Boolean);
      } else if (typeof body.images === "string" && body.images.trim()) {
        try {
          const parsed = JSON.parse(body.images);
          if (Array.isArray(parsed)) imagesArray = parsed.filter(Boolean);
        } catch {
          imagesArray = [body.images.trim()];
        }
      }

      const photoUrl =
        String(body.photo_url || body.image_url || "").trim() ||
        (imagesArray.length > 0 ? imagesArray[0] : null);

      if (photoUrl && imagesArray.length === 0) {
        imagesArray = [photoUrl];
      }

      const categoryVal = body.category ? String(body.category).trim() : null;

      const payload = {
        name,
        category: categoryVal,
        category_key: categoryVal,
        chip: body.chip ? String(body.chip).trim() : null,
        qty_label: String(body.qty_label || "1 وحدة").trim(),
        price_num: priceNum,
        price_pi: priceNum,
        price_text: priceText,
        price: priceNum,
        location: body.location ? String(body.location).trim() : null,
        description: body.description ? String(body.description).trim() : null,
        photo_url: photoUrl,
        image_url: photoUrl,
        images: imagesArray,
        seller_username: sellerHandle,
        store_name: body.store_name ? String(body.store_name).trim() : null,
        approval_status: "pending_approval",
        review_status: "pending_approval",
        is_approved: false,
        is_active: false,
        active: false,
      };

      const { response, data } = await sendWithColumnFallback(tableEndpoint, "POST", payload);

      if (!response || !response.ok) {
        return res.status(response?.status || 500).json({
          ok: false,
          environment: envMode,
          error: data?.message || "Failed to insert product",
          details: data,
        });
      }

      const created = Array.isArray(data) ? data[0] : data;
      return res.status(201).json({
        ok: true,
        environment: envMode,
        product: created ? normalizeProductRow(created) : created,
      });
    }

    // 3) تعديل منتج أو اعتماده أو حجبه (PATCH) — يتطلب صلاحية الأدمن
    if (req.method === "PATCH") {
      const authCheck = isAdminAuthorized(req);
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({
          ok: false,
          environment: envMode,
          error: authCheck.error,
        });
      }

      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const id = body.id || req.query.id;

      if (!id) {
        return res.status(400).json({
          ok: false,
          environment: envMode,
          error: "Product id is required for update",
        });
      }

      const allowedFields = [
        "name",
        "category",
        "category_key",
        "chip",
        "qty_label",
        "price_num",
        "price_pi",
        "price_text",
        "price",
        "location",
        "description",
        "photo_url",
        "image_url",
        "images",
        "seller_username",
        "store_name",
        "is_active",
        "active",
        "is_approved",
        "approval_status",
        "review_status",
        "moderation_reason",
      ];

      const updatePayload = {};
      for (const key of allowedFields) {
        if (body[key] !== undefined) {
          updatePayload[key] = body[key];
        }
      }

      if (updatePayload.seller_username) {
        updatePayload.seller_username = normalizeHandle(updatePayload.seller_username);
      }

      const normalizedApproval = String(
        updatePayload.approval_status ?? updatePayload.review_status ?? ""
      )
        .trim()
        .toLowerCase();

      if (normalizedApproval === "approved" || updatePayload.is_approved === true) {
        updatePayload.approval_status = "approved";
        updatePayload.review_status = "approved";
        updatePayload.is_approved = true;
        if (updatePayload.is_active === undefined) updatePayload.is_active = true;
        if (updatePayload.active === undefined) updatePayload.active = true;
      } else if (["hidden", "blocked", "rejected"].includes(normalizedApproval)) {
        updatePayload.is_approved = false;
        if (updatePayload.is_active === undefined) updatePayload.is_active = false;
        if (updatePayload.active === undefined) updatePayload.active = false;
      }

      if (updatePayload.is_active !== undefined && updatePayload.active === undefined) {
        updatePayload.active = Boolean(updatePayload.is_active);
      }
      if (updatePayload.active !== undefined && updatePayload.is_active === undefined) {
        updatePayload.is_active = Boolean(updatePayload.active);
      }

      if (updatePayload.price_num !== undefined || updatePayload.price_pi !== undefined) {
        const raw = updatePayload.price_num ?? updatePayload.price_pi;
        const num = Number(raw) || 0;
        updatePayload.price_num = num;
        updatePayload.price_pi = num;
        if (!updatePayload.price_text) {
          updatePayload.price_text = `${num} π`;
        }
        if (updatePayload.price === undefined) {
          updatePayload.price = num;
        }
      }

      if (updatePayload.photo_url !== undefined && updatePayload.image_url === undefined) {
        updatePayload.image_url = updatePayload.photo_url;
      }
      if (updatePayload.image_url !== undefined && updatePayload.photo_url === undefined) {
        updatePayload.photo_url = updatePayload.image_url;
      }

      const url = `${tableEndpoint}?id=eq.${encodeURIComponent(id)}`;
      const { response, data } = await sendWithColumnFallback(url, "PATCH", updatePayload);

      if (!response || !response.ok) {
        return res.status(response?.status || 500).json({
          ok: false,
          environment: envMode,
          error: data?.message || "Failed to update product",
          details: data,
        });
      }

      const updated = Array.isArray(data) ? data[0] : data;
      if (!updated) {
        return res.status(404).json({
          ok: false,
          environment: envMode,
          error: "Product not found",
        });
      }

      return res.status(200).json({
        ok: true,
        environment: envMode,
        product: normalizeProductRow(updated),
      });
    }

    // 4) حذف منتج (DELETE) — يتطلب صلاحية الأدمن
    if (req.method === "DELETE") {
      const authCheck = isAdminAuthorized(req);
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({
          ok: false,
          environment: envMode,
          error: authCheck.error,
        });
      }

      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const id = body.id || req.query.id;

      if (!id) {
        return res.status(400).json({
          ok: false,
          environment: envMode,
          error: "Product id is required for deletion",
        });
      }

      const url = `${tableEndpoint}?id=eq.${encodeURIComponent(id)}`;
      const response = await fetch(url, {
        method: "DELETE",
        headers,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        return res.status(response.status).json({
          ok: false,
          environment: envMode,
          error: data.message || "Failed to delete product",
          details: data,
        });
      }

      if (Array.isArray(data) && data.length === 0) {
        return res.status(404).json({
          ok: false,
          environment: envMode,
          error: "Product not found",
        });
      }

      return res.status(200).json({
        ok: true,
        environment: envMode,
        deletedId: id,
      });
    }

    return res.status(405).json({
      ok: false,
      environment: envMode,
      error: "Method not allowed",
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      environment: envMode,
      error: err.message || "Unexpected server error",
    });
  }
}
