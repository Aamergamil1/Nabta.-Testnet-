
const PI_API = "https://api.minepi.com/v2";

const PAYMENT_ID = "OoTlQLxjDKoz8xxGvhxf7xvEmTVz";

function send(res, status, data) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(data);
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return send(res, 405, { ok: false, error: "Method not allowed" });
  }

  if (String(process.env.PI_NETWORK || "").toLowerCase() !== "testnet") {
    return send(res, 403, { ok: false, error: "Testnet only" });
  }

  const expectedToken = process.env.PI_DIAGNOSTIC_TOKEN;
  const suppliedToken = req.query?.key;

  if (
    !expectedToken ||
    typeof suppliedToken !== "string" ||
    suppliedToken.length < 32 ||
    suppliedToken !== expectedToken
  ) {
    return send(res, 401, { ok: false, error: "Unauthorized" });
  }

  const secret = process.env.PI_SECRET_KEY;

  if (!secret) {
    return send(res, 500, { ok: false, error: "Pi server key is not configured" });
  }

  try {
    const response = await fetch(
      `${PI_API}/payments/${encodeURIComponent(PAYMENT_ID)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Key ${secret}`,
          Accept: "application/json",
        },
      }
    );

    const payment = await response.json().catch(() => ({}));

    if (!response.ok) {
      return send(res, response.status, {
        ok: false,
        piStatus: response.status,
        error: payment?.error || payment?.message || "Pi API read failed",
      });
    }

    return send(res, 200, {
      ok: true,
      readOnly: true,
      payment: {
        identifier: payment?.identifier,
        amount: payment?.amount,
        memo: payment?.memo,
        status: payment?.status,
        developer_approved: payment?.developer_approved,
        developer_completed: payment?.developer_completed,
        cancelled: payment?.cancelled,
        transaction: payment?.transaction,
        network: payment?.network,
      },
    });
  } catch (error) {
    return send(res, 500, {
      ok: false,
      error: "Diagnostic request failed",
    });
  }
}
