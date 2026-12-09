export default async function handler(req, res) {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(500).json({
      success: false,
      error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in Vercel environment variables"
    });
  }

  const baseUrl = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/products`;
  const headers = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };

  try {
    if (req.method === "GET") {
      const includeInactive = req.query?.includeInactive === "1";
      const url = includeInactive
        ? `${baseUrl}?select=*&order=created_at.desc`
        : `${baseUrl}?select=*&active=eq.true&order=created_at.desc`;

      const response = await fetch(url, { headers });
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        return res.status(response.status).json({ success: false, error: data });
      }
      return res.status(200).json({ success: true, products: Array.isArray(data) ? data : [] });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
      const row = {
        code: body.code || `PRD-${Date.now().toString().slice(-5)}`,
        name: String(body.name || "").trim(),
        seller_username: String(body.seller_username || "nabta_merchant").trim(),
        category_ar: String(body.category_ar || "نباتات").trim(),
        category_key: String(body.category_key || "plants").trim(),
        chip: String(body.chip || "البذور والحبوب").trim(),
        unit: String(body.unit || "kg").trim(),
        weight_value: Number(body.weight_value || 1),
        qty_label: String(body.qty_label || `${body.weight_value || 1} ${body.unit || "kg"}`).trim(),
        price_pi: Number(body.price_pi || 0),
        stock: Number(body.stock ?? 10),
        unlimited: Boolean(body.unlimited),
        active: body.active !== false,
        location: String(body.location || "حدائق أكتوبر").trim(),
        description: String(body.description || "").trim(),
        image_url: String(body.image_url || "").trim()
      };

      if (!row.name || !(row.price_pi > 0)) {
        return res.status(400).json({ success: false, error: "Product name and valid price_pi are required" });
      }

      const response = await fetch(baseUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(row)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return res.status(response.status).json({ success: false, error: data });
      }
      const created = Array.isArray(data) ? data[0] : data;
      return res.status(201).json({ success: true, product: created });
    }

    if (req.method === "PATCH") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
      if (!body.id) {
        return res.status(400).json({ success: false, error: "Product id is required" });
      }
      const patch = {};
      if (body.price_pi !== undefined) patch.price_pi = Number(body.price_pi);
      if (body.stock !== undefined) patch.stock = Number(body.stock);
      if (body.unlimited !== undefined) patch.unlimited = Boolean(body.unlimited);
      if (body.active !== undefined) patch.active = Boolean(body.active);
      if (body.image_url !== undefined) patch.image_url = String(body.image_url || "");
      if (body.name !== undefined) patch.name = String(body.name || "");

      const response = await fetch(`${baseUrl}?id=eq.${encodeURIComponent(body.id)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify(patch)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return res.status(response.status).json({ success: false, error: data });
      }
      return res.status(200).json({ success: true, product: Array.isArray(data) ? data[0] : data });
    }

    if (req.method === "DELETE") {
      const id = req.query?.id;
      if (!id) {
        return res.status(400).json({ success: false, error: "Product id is required" });
      }
      const response = await fetch(`${baseUrl}?id=eq.${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        return res.status(response.status).json({ success: false, error: data });
      }
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ success: false, error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || "Internal server error" });
  }
}

