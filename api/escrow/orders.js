export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return res.status(500).json({
        success: false,
        error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable."
      });
    }

    const seller = String(req.query?.seller || "").trim();
    const limitRaw = parseInt(req.query?.limit || "25", 10);
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 100) : 25;

    let url = `${supabaseUrl}/rest/v1/escrow_orders?select=*&order=created_at.desc&limit=${limit}`;
    if (seller) {
      // في اختبار Testnet قد تكون بعض الطلبات مسجلة تحت unknown_seller أو nabta_seller
      const sellersList = [seller, "nabta_seller", "unknown_seller"].map(v => `"${v.replace(/"/g, "")}"`).join(",");
      url += `&seller_username=in.(${encodeURIComponent(sellersList)})`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers: {
        apikey: supabaseServiceKey,
        Authorization: `Bearer ${supabaseServiceKey}`,
        "Content-Type": "application/json"
      }
    });

    const data = await response.json().catch(() => []);
    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error: "Failed to load escrow orders from Supabase.",
        details: data
      });
    }

    return res.status(200).json({
      success: true,
      orders: Array.isArray(data) ? data : []
    });
  } catch (err) {
    console.error("Error in /api/escrow/orders:", err);
    return res.status(500).json({
      success: false,
      error: "Internal server error while loading escrow orders.",
      details: err?.message || String(err)
    });
  }
}
