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
    const { pi_uid = "", pi_username = "" } = req.body || {};

    const cleanUid = String(pi_uid).trim();
    const cleanUsername = String(pi_username).trim();

    if (!cleanUid || !cleanUsername) {
      return res.status(400).json({
        success: false,
        error: "pi_uid and pi_username are required."
      });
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
      Prefer: "resolution=merge-duplicates,return=representation"
    };

    // إنشاء التاجر إذا لم يكن موجوداً أو تحديث updated_at دون المساس بأرصدته
    const upsertRes = await fetch(
      `${supabaseUrl}/rest/v1/merchants?on_conflict=pi_uid`,
      {
        method: "POST",
        headers: supabaseHeaders,
        body: JSON.stringify({
          pi_uid: cleanUid,
          pi_username: cleanUsername,
          updated_at: new Date().toISOString()
        })
      }
    );

    const data = await upsertRes.json().catch(() => []);
    if (!upsertRes.ok) {
      return res.status(upsertRes.status).json({
        success: false,
        error: "Failed to upsert merchant record.",
        details: data
      });
    }

    const merchant = Array.isArray(data) ? data[0] : data;

    return res.status(200).json({
      success: true,
      merchant
    });
  } catch (err) {
    console.error("Error in /api/merchants/upsert:", err);
    return res.status(500).json({
      success: false,
      error: "Internal server error in merchant upsert",
      details: err?.message || String(err)
    });
  }
}
