
const PI_API_BASE = "https://api.minepi.com/v2";

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
}

async function readJson(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { raw: text };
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

  try {
    const secretKey = String(process.env.PI_SECRET_KEY || "").trim();
    const configuredNetwork = String(
      process.env.PI_NETWORK || ""
    ).trim().toLowerCase();

    if (!secretKey) {
      return res.status(500).json({
        ok: false,
        error: "PI_SECRET_KEY is missing"
      });
    }

    // منع تشغيل هذا الملف إذا لم تكن بيئة الخادم محددة صراحةً كتست.
    if (configuredNetwork !== "testnet") {
      return res.status(500).json({
        ok: false,
        error: "Server is not configured for Testnet"
      });
    }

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

    // 1. التحقق من هوية المستخدم من Pi مباشرة.
    const meResponse = await fetch(`${PI_API_BASE}/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    const me = await readJson(meResponse);

    if (!meResponse.ok || !me.uid) {
      return res.status(401).json({
        ok: false,
        error: "Pi authentication failed"
      });
    }

    // 2. جلب الدفعة من Pi باستخدام مفتاح الخادم.
    const paymentResponse = await fetch(
      `${PI_API_BASE}/payments/${encodeURIComponent(paymentId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Key ${secretKey}`
        }
      }
    );

    const payment = await readJson(paymentResponse);

    if (!paymentResponse.ok) {
      return res.status(paymentResponse.status).json({
        ok: false,
        error: "Could not verify Pi payment",
        details: payment
      });
    }

    // 3. التأكد من أن الدفعة تخص المستخدم الذي تم التحقق منه.
    if (String(payment.user_uid || "") !== String(me.uid)) {
      return res.status(403).json({
        ok: false,
        error: "Payment does not belong to authenticated user"
      });
    }

    // 4. التأكد من أن الدفعة على Testnet.
    const paymentNetwork = String(payment.network || "").toLowerCase();

    if (!paymentNetwork.includes("test")) {
      return res.status(403).json({
        ok: false,
        error: "Payment is not on Testnet"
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
        alreadyCompleted: true
      });
    }

    // 5. التعامل مع طلب الموافقة المكرر.
    if (status.developer_approved) {
      return res.status(200).json({
        ok: true,
        approved: true,
        alreadyApproved: true
      });
    }

    // 6. الموافقة من خادم Pi.
    const approvalResponse = await fetch(
      `${PI_API_BASE}/payments/${encodeURIComponent(paymentId)}/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${secretKey}`
        }
      }
    );

    const approval = await readJson(approvalResponse);

    if (!approvalResponse.ok) {
      return res.status(approvalResponse.status).json({
        ok: false,
        error: "Pi payment approval failed",
        details: approval
      });
    }

    return res.status(200).json({
      ok: true,
      approved: true,
      paymentId
    });

  } catch (error) {
    console.error("Pi approval error:", error);

    return res.status(500).json({
      ok: false,
      error: "Internal server error"
    });
  }
}
