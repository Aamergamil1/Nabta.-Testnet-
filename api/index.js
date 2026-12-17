export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    return res.status(200).end();
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return res.status(500).json({
      success: false,
      error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
    });
  }

  const supabaseHeaders = {
    apikey: supabaseServiceKey,
    Authorization: `Bearer ${supabaseServiceKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };

  try {
    // 1. جلب العروض وتصفيتها (GET)
    if (req.method === "GET") {
      const { category = "", merchant = "", activeOnly = "true" } = req.query || {};

      let url = `${supabaseUrl}/rest/v1/listings?select=*&order=created_at.desc`;

      if (activeOnly === "true") {
        url += `&is_active=eq.true`;
      }
      if (category && category !== "all") {
        url += `&category=eq.${encodeURIComponent(String(category).trim())}`;
      }
      if (merchant) {
        url += `&merchant_username=eq.${encodeURIComponent(String(merchant).trim())}`;
      }

      const listRes = await fetch(url, { method: "GET", headers: supabaseHeaders });
      const listings = await listRes.json().catch(() => []);

      if (!listRes.ok) {
        return res.status(listRes.status).json({
          success: false,
          error: "Failed to load listings",
          details: listings
        });
      }

      return res.status(200).json({
        success: true,
        listings: Array.isArray(listings) ? listings : []
      });
    }

    // 2. إضافة عرض جديد للتاجر (POST)
    if (req.method === "POST") {
      const {
        merchant_username = "",
        category = "",
        title = "",
        price_pi = 0,
        meta_text = ""
      } = req.body || {};

      const cleanMerchant = String(merchant_username).trim();
      const cleanCategory = String(category).trim();
      const cleanTitle = String(title).trim();
      const numericPrice = Number(price_pi);

      const allowedCategories = ["plants", "animals", "inputs", "services", "auctions"];
      if (!cleanMerchant || !cleanTitle || !allowedCategories.includes(cleanCategory)) {
        return res.status(400).json({
          success: false,
          error: "Invalid listing data. Check merchant_username, title, and category."
        });
      }

      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({
          success: false,
          error: "price_pi must be greater than 0."
        });
      }

      const insertRes = await fetch(`${supabaseUrl}/rest/v1/listings`, {
        method: "POST",
        headers: supabaseHeaders,
        body: JSON.stringify({
          merchant_username: cleanMerchant,
          category: cleanCategory,
          title: cleanTitle,
          price_pi: Number(numericPrice.toFixed(7)),
          meta_text: String(meta_text || "").trim() || null,
          is_active: true
        })
      });

      const created = await insertRes.json().catch(() => []);
      if (!insertRes.ok) {
        return res.status(insertRes.status).json({
          success: false,
          error: "Failed to save listing",
          details: created
        });
      }

      return res.status(201).json({
        success: true,
        listing: Array.isArray(created) ? created[0] : created
      });
    }

    return res.status(405).json({ error: "Method not allowed. Use GET or POST." });
  } catch (err) {
    console.error("Error in /api/listings:", err);
    return res.status(500).json({
      success: false,
      error: "Internal server error in listings endpoint",
      details: err?.message || String(err)
    });
  }
  }
