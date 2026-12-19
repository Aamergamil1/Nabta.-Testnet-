import { handleCors, readJson, requireUser, piServer, validateCheckout, isSafeId } from "../_lib/common.js";

// POST /api/pi/approve — يعتمد الدفعة عند Pi فقط بعد مطابقتها لأسعار قاعدة البيانات.
const DEFAULT_NETWORK = "testnet";

function normalizeNetwork(val) {
  const s = String(val || "").trim().toLowerCase();
  if (s === "mainnet" || s === "testnet") return s;
  return DEFAULT_NETWORK;
}

function resolveNetwork(req, body, payment) {
  const headerNet = req?.headers?.["x-pi-network"];
  return normalizeNetwork(body?.network || body?.metadata?.network || headerNet || payment?.network || DEFAULT_NETWORK);
}

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method Not Allowed" });

  try {
    const caller = await requireUser(req, res);
    if (!caller) return;

    const body = await readJson(req);
    const paymentId = String(body.paymentId || body.payment_id || "").trim();
    if (!isSafeId(paymentId)) return res.status(400).json({ ok: false, error: "paymentId غير صالح." });

    const pay = await piServer(`/payments/${encodeURIComponent(paymentId)}`);
    if (!pay.ok) return res.status(pay.status === 404 ? 404 : 502).json({ ok: false, error: "تعذر قراءة الدفعة من Pi.", detail: pay.data });

    const payment = pay.data;
    const network = resolveNetwork(req, body, payment);

    if (payment.user_uid && payment.user_uid !== caller.uid) {
      return res.status(403).json({ ok: false, error: "هذه الدفعة لا تخص حسابك." });
    }
    if (payment.status?.cancelled || payment.status?.user_cancelled) {
      return res.status(409).json({ ok: false, error: "الدفعة ملغاة." });
    }

    const check = await validateCheckout(payment, caller.username);
    if (!check.ok) return res.status(check.status).json({ ok: false, error: check.error });

    if (!payment.status?.developer_approved) {
      const ap = await piServer(`/payments/${encodeURIComponent(paymentId)}/approve`, { method: "POST" });
      if (!ap.ok) return res.status(ap.status || 502).json({ ok: false, error: "رفض Pi اعتماد الدفعة.", detail: ap.data });
    }

    return res.status(200).json({ ok: true, approved: true, paymentId, network, total: check.total });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unexpected error in /api/pi/approve" });
  }
}
