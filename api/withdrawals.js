export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const supabaseUrl = String(process.env.SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({
      ok: false,
      error: "Supabase environment variables are missing."
    });
  }

  const headers = {
    "Content-Type": "application/json",
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`
  };

  const tableEndpoint = `${supabaseUrl}/rest/v1/withdrawals`;

  function normalizeHandle(val) {
    return String(val ?? "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();
  }

  function normalizeNetwork(val) {
    return String(val ?? process.env.PI_NETWORK ?? "testnet")
      .trim()
      .toLowerCase() === "mainnet"
      ? "mainnet"
      : "testnet";
  }

  async function postWithColumnFallback(initialPayload) {
    let payload = { ...initialPayload };
    let lastResponse = null;
    let lastData = null;

    for (let i = 0; i < 15; i++) {
      lastResponse = await fetch(tableEndpoint, {
        method: "POST",
        headers: {
          ...headers,
          Prefer: "return=representation"
        },
        body: JSON.stringify(payload)
      });

      lastData = await lastResponse.json().catch(() => null);

      if (lastResponse.ok) {
        return { response: lastResponse, data: lastData };
      }

      const errMsg = String(lastData?.message || lastData?.details || lastData?.hint || "");
      const match =
        errMsg.match(/Could not find the '([^']+)' column/i) ||
        errMsg.match(/column "([^"]+)" of relation "withdrawals" does not exist/i) ||
        errMsg.match(/column withdrawals\.([a-zA-Z0-9_]+) does not exist/i);

      if (match && match[1] && Object.prototype.hasOwnProperty.call(payload, match[1])) {
        delete payload[match[1]];
        continue;
      }

      break;
    }

    return { response: lastResponse, data: lastData };
  }

  if (req.method === "GET") {
    try {
      const merchant = normalizeHandle(req.query?.merchant || "");
      const requestedNet = req.query?.network ? normalizeNetwork(req.query.network) : "";
      const query = merchant
        ? `merchant_username=eq.${encodeURIComponent(merchant)}&order=created_at.desc`
        : "order=created_at.desc";

      let response = await fetch(`${tableEndpoint}?${query}`, { headers });
      let data = await response.json().catch(() => []);

      if (!response.ok) {
        response = await fetch(`${tableEndpoint}?select=*`, { headers });
        data = await response.json().catch(() => []);
      }

      if (!response.ok) {
        return res.status(200).json({ ok: true, withdrawals: [], warning: data });
      }

      let rows = Array.isArray(data) ? data : [];
      if (merchant) {
        rows = rows.filter((w) => normalizeHandle(w?.merchant_username) === merchant);
      }
      if (requestedNet && rows.some((w) => w && w.network !== undefined && w.network !== null)) {
        rows = rows.filter((w) => normalizeNetwork(w.network) === requestedNet);
      }

      return res.status(200).json({
        ok: true,
        network: requestedNet || "testnet",
        withdrawals: rows
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

      const merchantUsername = normalizeHandle(body.merchant_username || "");
      const amountPi = Number(body.amount_pi || 0);
      const network = normalizeNetwork(body.network || process.env.PI_NETWORK || "testnet");
      const status = String(body.status || "pending").trim();
      const notes = body.notes ? String(body.notes).trim() : null;

      if (!merchantUsername || !Number.isFinite(amountPi) || amountPi <= 0) {
        return res.status(400).json({
          ok: false,
          error: "Invalid merchant_username or amount_pi."
        });
      }

      const payload = {
        merchant_username: merchantUsername,
        amount_pi: amountPi,
        network,
        status,
        notes
      };

      const { response, data: created } = await postWithColumnFallback(payload);

      if (!response || !response.ok) {
        return res.status(response?.status || 500).json({
          ok: false,
          error: created?.message || "Failed to insert withdrawal request.",
          details: created
        });
      }

      return res.status(201).json({
        ok: true,
        network,
        withdrawal: Array.isArray(created) ? created[0] : created
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  return res.status(405).json({ ok: false, error: "Method not allowed." });
}
