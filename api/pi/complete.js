import crypto from "node:crypto";
import { handleCors, readJson, requireUser, piServer, validateCheckout, sb, writeWithOptional, feeRate, round8, isSafeId } from "../_lib/common.js";

// POST /api/pi/complete — يكمل الدفعة ثم يسجّل الطلبات (صف لكل منتج) كل ذلك من الخادم.
const OPTIONAL_COLS = ["pi_payment_id", "txid", "item_id", "item_title", "product_name", "quantity", "notes", "fee_rate", "platform_fee", "seller_payout", "amount_pi", "dispute_status"];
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

function buyerView(rows) {
  const orders = Array.isArray(rows) ? rows : [];
  const first = orders[0] || null;
  return {
    orders,
    order: first,
    order_code: first?.order_code || null,
    escrow_code: first?.escrow_code || null,
    qr_token: first?.qr_token || null,
    qr_payload: first ? JSON.stringify({ escrow_code: first.escrow_code, order_code: first.order_code, qr_token: first.qr_token }) : null
  };
}

async function completeAtPi(payment, paymentId, txid) {
  if (payment.status?.developer_completed) return { ok: true };
  return piServer(`/payments/${encodeURIComponent(paymentId)}/complete`, { method: "POST", body: { txid } });
}

async function promote(paymentId) {
  return writeWithOptional(
    `escrow_orders?payment_id=eq.${encodeURIComponent(paymentId)}&status=eq.pending_payment`,
    "PATCH", { status: "held_in_escrow", updated_at: new Date().toISOString() }, ["updated_at"]
  );
}

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method Not Allowed" });

  try {
    const caller = await requireUser(req, res);
    if (!caller) return;

    const body = await readJson(req);
    const paymentId = String(body.paymentId || body.payment_id || "").trim();
    const txid = String(body.txid || "").trim();
    if (!isSafeId(paymentId) || !/^[A-Za-z0-9_-]{8,200}$/.test(txid)) {
      return res.status(400).json({ ok: false, error: "paymentId أو txid غير صالح." });
    }

    const pay = await piServer(`/payments/${encodeURIComponent(paymentId)}`);
    if (!pay.ok) return res.status(502).json({ ok: false, error: "تعذر قراءة الدفعة من Pi.", detail: pay.data });
    const payment = pay.data;
    const network = resolveNetwork(req, body, payment);

    if (payment.user_uid && payment.user_uid !== caller.uid) {
      return res.status(403).json({ ok: false, error: "هذه الدفعة لا تخص حسابك." });
    }
    if (!payment.status?.developer_approved) {
      return res.status(409).json({ ok: false, error: "الدفعة لم تُعتمد من الخادم بعد." });
    }

    // استدعاء مكرر: لا نُنشئ طلبات جديدة، نُكمل ما تبقى فقط.
    const existing = await sb(`escrow_orders?payment_id=eq.${encodeURIComponent(paymentId)}&select=*&order=created_at.asc`);
    if (existing.ok && Array.isArray(existing.data) && existing.data.length) {
      if (existing.data[0].buyer_username !== caller.username) {
        return res.status(403).json({ ok: false, error: "هذه الدفعة لا تخص حسابك." });
      }
      const done = await completeAtPi(payment, paymentId, txid);
      if (!done.ok) return res.status(done.status || 502).json({ ok: false, error: "تعذر إكمال الدفعة عند Pi.", detail: done.data });
      await promote(paymentId);
      const fresh = await sb(`escrow_orders?payment_id=eq.${encodeURIComponent(paymentId)}&select=*&order=created_at.asc`);
      return res.status(200).json({ ok: true, completed: true, paymentId, txid, network, repeated: true, ...buyerView(fresh.data) });
    }

    const check = await validateCheckout(payment, caller.username);
    if (!check.ok) {
      console.error("complete: validation failed after approval", paymentId, check.error);
      return res.status(409).json({ ok: false, error: check.error, needs_review: true });
    }

    // 1) نحفظ الطلبات بحالة pending_payment  2) نُكمل عند Pi  3) نرفع الحالة إلى held_in_escrow
    const rate = feeRate();
    const stamp = Date.now().toString(36).toUpperCase();
    const rows = check.lines.map((l, i) => {
      const suffix = `${crypto.randomBytes(2).toString("hex").toUpperCase()}${i}`;
      const fee = round8(l.lineTotal * rate);
      return {
        payment_id: paymentId,
        pi_payment_id: paymentId,
        txid,
        item_id: l.product.id,
        item_title: String(l.product.name || "").slice(0, 200),
        product_name: String(l.product.name || "").slice(0, 200),
        buyer_username: caller.username,
        seller_username: l.seller,
        quantity: l.qty,
        notes: check.address,
        gross_amount: l.lineTotal,
        amount_pi: l.lineTotal,
        fee_rate: rate,
        platform_fee: fee,
        seller_payout: round8(l.lineTotal - fee),
        escrow_code: `ESC-${stamp}-${suffix}`,
        order_code: `ORD-${stamp}-${suffix}`,
        qr_token: crypto.randomUUID(),
        qr_used: false,
        status: "pending_payment",
        dispute_status: "none",
        metadata: { product_id: String(l.product.id), quantity: l.qty, unit_price: l.unit, address: check.address, network }
      };
    });

    const ins = await writeWithOptional("escrow_orders", "POST", rows, OPTIONAL_COLS);
    if (!ins.ok) {
      console.error("complete: insert failed", ins.data);
      return res.status(500).json({ ok: false, error: "تعذر حفظ الطلب؛ لم يُكمَل الدفع.", detail: ins.data?.message });
    }

    const done = await completeAtPi(payment, paymentId, txid);
    if (!done.ok) return res.status(done.status || 502).json({ ok: false, error: "تعذر إكمال الدفعة عند Pi.", detail: done.data });

    const up = await promote(paymentId);
    const saved = Array.isArray(up.data) && up.data.length ? up.data : ins.data;
    return res.status(200).json({ ok: true, completed: true, paymentId, txid, network, warnings: ins.warnings, ...buyerView(saved) });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unexpected error in /api/pi/complete" });
  }
}
