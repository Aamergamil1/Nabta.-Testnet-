export default async function handler(req, res) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY" });
  }

  const baseHeaders = {
    "apikey": serviceKey,
    "Authorization": `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  };

  try {
    if (req.method === "GET") {
      const onlyActive = req.query?.includeInactive === "1" ? "" : "&active=eq.true";
      const r = await fetch(`${supabaseUrl}/rest/v1/products?select=*${onlyActive}&order=created_at.desc`, {
        headers: baseHeaders
      });
      const rows = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: rows });
      return res.status(200).json({ success: true, products: rows });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
      const r = await fetch(`${supabaseUrl}/rest/v1/products`, {
        method: "POST",
        headers: baseHeaders,
        body: JSON.stringify(body)
      });
      const rows = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: rows });
      return res.status(201).json({ success: true, product: Array.isArray(rows) ? rows[0] : rows });
    }

    if (req.method === "PATCH") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
      const id = body.id;
      if (!id) return res.status(400).json({ error: "Product id is required" });
      const patchData = { ...body };
      delete patchData.id;
      const r = await fetch(`${supabaseUrl}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: baseHeaders,
        body: JSON.stringify(patchData)
      });
      const rows = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: rows });
      return res.status(200).json({ success: true, product: Array.isArray(rows) ? rows[0] : rows });
    }

    if (req.method === "DELETE") {
      const id = req.query?.id || (typeof req.body === "string" ? JSON.parse(req.body || "{}").id : req.body?.id);
      if (!id) return res.status(400).json({ error: "Product id is required" });
      const r = await fetch(`${supabaseUrl}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: baseHeaders
      });
      if (!r.ok) {
        const errData = await r.json().catch(() => ({}));
        return res.status(r.status).json({ error: errData });
      }
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
