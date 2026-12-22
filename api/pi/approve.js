
const PI_API_BASE = "https://api.minepi.com/v2";

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

async function readJson(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { raw: text.slice(0, 500) };
  }
}

async function piFetch(url, options, stage) {
  try {
    const response = await fetch(url, options);
    const data = await readJson(response);

    if (!response.ok) {
      console.error("Pi API failure:", {
        stage,
        status: response.status,
        response: JSON.stringify(data).slice(0, 500)
      });
    }

    return { response, data };
  } catch (error) {
    console.error("Pi network failure:", {
      stage,
      message: error?.message || "Unknown fetch error"
    });
    throw new Error(`PI_CONNECTION_FAILED_${stage}`);
  }
}

export default async function handler(req, res) {
  setCors(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      ok: false,
      error: "Method not allowed"
    });
  }

  let stage = "configuration";

  try {
    const secretKey = String(process.env.PI_SECRET_KEY || "").trim();
    const configuredNetwork = String(
      process.env.PI_NETWORK || ""
    ).trim().toLowerCase();

    if (!secretKey) {
      console.error("Pi approval: PI_SECRET_KEY is missing");
      return res.status(500).json({
        ok: false,
        error: "PI_SECRET_KEY is missing",
        stage
      });
    }

    if (configuredNetwork !== "testnet") {
      console.error("Pi approval: PI_NETWORK is not testnet");
      return res.status(500).json({
        ok: false,
        error: "Server is not configured for Testnet",
        stage
      });
    }

    stage = "request_validation";

    const authHeader = req.headers.authorization || "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const accessToken = match ? match[1].trim() : "";

    if (!accessToken) {
      return res.status(401).json({
        ok: false,
        error: "Pi access token is required"
      });
    }

    let body = req.body;

    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({
          ok: false,
          error: "Invalid JSON body"
        });
      }
    }

    const paymentId = String(body?.paymentId || "").trim();

    if (
      !paymentId ||
      paymentId.length > 200 ||
      !/^[a-zA-Z0-9_-]+$/.test(paymentId)
    ) {
      return res.status(400).json({
        ok: false,
        error: "Invalid paymentId"
      });
    }

    stage = "pi_user_verification";

    const meResult = await piFetch(
      `${PI_API_BASE}/me`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      },
      stage
    );

    const me = meResult.data;

    if (!meResult.response.ok || !me.uid) {
      return res.status(401).json({
        ok: false,
        error: "Pi authentication failed"
      });
    }

    stage = "pi_payment_lookup";

    const paymentResult = await piFetch(
      `${PI_API_BASE}/payments/${encodeURIComponent(paymentId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Key ${secretKey}`
        }
      },
      stage
    );

    const payment = paymentResult.data;

    if (!paymentResult.response.ok) {
      return res.status(502).json({
        ok: false,
        error: "Could not verify Pi payment",
        piStatus: paymentResult.response.status
      });
    }

    stage = "payment_validation";

    if (String(payment.user_uid || "") !== String(me.uid)) {
      return res.status(403).json({
        ok: false,
        error: "Payment does not belong to authenticated user"
      });
    }

    if (
      String(payment.network || "").toLowerCase() !== "pi testnet"
    ) {
      return res.status(403).json({
        ok: false,
        error: "Payment is not on Pi Testnet"
      });
    }

    const status = payment.status || {};

    if (status.cancelled || status.user_cancelled) {
      return res.status(409).json({
        ok: false,
        error: "Payment is cancelled"
      });
    }

    if (status.developer_completed) {
      return res.status(200).json({
        ok: true,
        approved: true,
        alreadyCompleted: true,
        paymentId
      });
    }

    if (status.developer_approved) {
      return res.status(200).json({
        ok: true,
        approved: true,
        alreadyApproved: true,
        paymentId
      });
    }

    stage = "pi_approval";

    const approvalResult = await piFetch(
      `${PI_API_BASE}/payments/${encodeURIComponent(paymentId)}/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${secretKey}`
        }
      },
      stage
    );

    if (!approvalResult.response.ok) {
      return res.status(502).json({
        ok: false,
        error: "Pi payment approval failed",
        piStatus: approvalResult.response.status
      });
    }

    return res.status(200).json({
      ok: true,
      approved: true,
      paymentId
    });

  } catch (error) {
    console.error("Pi approval exception:", {
      stage,
      message: error?.message || "Unknown error"
    });

    return res.status(502).json({
      ok: false,
      error: "Pi approval request failed",
      stage
    });
  }
}
