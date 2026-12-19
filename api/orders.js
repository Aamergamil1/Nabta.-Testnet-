import crypto from "node:crypto";
import { handleCors, readJson, requireUser, isAdminUser, sb, writeWithOptional, isValidHandle, isSafeId, normalizeHandle } from "./_lib/common.js";

// GET   /api/orders        — طلبات المستخدم (أو الكل للمدير). رمز QR يظهر للمشتري فقط.
// PATCH /api/orders        — إجراءات محدّدة فقط: confirm_receipt | mark_delivered | release_with_qr | open_dispute
// الإنشاء يتم حصراً عبر /api/pi/complete بعد دفعة Pi مُتحقَّق منها.

const LIVE = ["held_in_escrow", "escrow_hold", "pending_escrow", "paid_escrow", "awaiting_confirmation"];
const DEFAULT_NETWORK = "testnet";

function normalizeNetwork(val) {
  const s = String(val || "").trim().toLowerCase();
  if (s === "mainnet" || s === "testnet") return s;
  return DEFAULT_NETWORK;
}

function resolveNetwork(req, body, order) {
  return normalizeNetwork(
    body?.network ||
    req?.query?.network ||
    req?.headers?.["x-pi-network"] ||
    order?.metadata?.network ||
    DEFAULT_NETWORK
  );
}

function sanitize(row, caller, admin) {
  const o = { ...row };
  const isBuyer = normalizeHandle(o.buyer_username) === caller.username;
  if (!isBuyer && !admin) {
    delete o.qr_token;
    if (o.metadata && typeof o.metadata === "object") {
      o.metadata = { ...o.metadata };
      delete o.metadata.qr_token;
    }
  }
  if (admin && !isBuyer) delete o.qr_token;
  return o;
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  try {
    const caller = await requireUser(req, res);
    if (!caller) return;

    if (req.method === "GET") {
      const q = req.query || {};
      const network = resolveNetwork(req, null, null);
      const admin = await isAdminUser(caller.username);
      const buyer = q.buyer ? normalizeHandle(q.buyer) : "";
      const seller = q.seller ? normalizeHandle(q.seller) : "";
      if ((buyer && !isValidHandle(buyer)) || (seller && !isValidHandle(seller))) {
        return res.status(400).json({ ok: false, error: "اسم مستخدم غير صالح." });
      }
      if (!admin && ((buyer && buyer !== caller.username) || (seller && seller !== caller.username))) {
        return res.status(403).json({ ok: false, error: "لا يمكنك عرض طلبات مستخدم آخر." });
      }

      const params = new URLSearchParams();
      if (buyer) params.set("buyer_username", `eq.${buyer}`);
      if (seller) params.set("seller_username", `eq.${seller}`);
      if (!buyer && !seller && !admin) {
        params.set("or", `(buyer_username.eq.${caller.username},seller_username.eq.${caller.username})`);
      }
      for (const key of ["status", "payment_id", "escrow_code", "order_code"]) {
        if (q[key]) {
          if (!isSafeId(q[key])) return res.status(400).json({ ok: false, error: `قيمة ${key} غير صالحة.` });
          params.set(key, `eq.${q[key]}`);
        }
      }
      if (!q.status && !admin) params.set("status", "neq.pending_payment");
      params.set("order", "created_at.desc");
      params.set("limit", "500");

      const r = await sb(`escrow_orders?${params.toString()}`);
      if (!r.ok) return res.status(r.status).json({ ok: false, error: r.data?.message || "تعذر جلب الطلبات." });
      return res.status(200).json({ ok: true, network, orders: (Array.isArray(r.data) ? r.data : []).map((o) => sanitize(o, caller, admin)) });
    }

    if (req.method === "PATCH") {
      const body = await readJson(req);
      const id = String(body.id || req.query?.id || "").trim();
      const action = String(body.action || "").trim();
      if (!isSafeId(id)) return res.status(400).json({ ok: false, error: "معرّف الطلب مطلوب." });

      const cur = await sb(`escrow_orders?id=eq.${encodeURIComponent(id)}&select=*&limit=1`);
      const order = Array.isArray(cur.data) ? cur.data[0] : null;
      if (!order) return res.status(404).json({ ok: false, error: "الطلب غير موجود." });

      const network = resolveNetwork(req, body, order);
      const isBuyer = normalizeHandle(order.buyer_username) === caller.username;
      const isSeller = normalizeHandle(order.seller_username) === caller.username;
      if (!isBuyer && !isSeller) return res.status(403).json({ ok: false, error: "هذا الطلب لا يخصك." });

      const now = new Date().toISOString();
      const meta = order.metadata && typeof order.metadata === "object" ? order.metadata : {};
      let patch = null;
      let allowedFrom = LIVE;

      if (action === "confirm_receipt") {
        if (!isBuyer) return res.status(403).json({ ok: false, error: "تأكيد الاستلام للمشتري فقط." });
        patch = { status: "released", released_at: now };
      } else if (action === "mark_delivered") {
        if (!isSeller) return res.status(403).json({ ok: false, error: "تأكيد التسليم للبائع فقط." });
        allowedFrom = ["held_in_escrow", "escrow_hold", "pending_escrow", "paid_escrow"];
        patch = { status: "awaiting_confirmation", metadata: { ...meta, delivered_at: now, network } };
      } else if (action === "release_with_qr") {
        if (!isSeller) return res.status(403).json({ ok: false, error: "المسح بالرمز للبائع فقط." });
        if (order.qr_used === true || !order.qr_token || !safeEqual(order.qr_token, body.qr_token || "")) {
          return res.status(403).json({ ok: false, error: "رمز QR غير صحيح أو مستخدم." });
        }
        patch = { status: "released", released_at: now, qr_used: true };
      } else if (action === "open_dispute") {
        const reason = String(body.reason || "").trim().slice(0, 500);
        if (!reason) return res.status(400).json({ ok: false, error: "سبب النزاع مطلوب." });
        patch = { status: "disputed", dispute_status: "open", metadata: { ...meta, dispute_reason: reason, disputed_by: caller.username, disputed_at: now, network } };
      } else {
        return res.status(400).json({ ok: false, error: "إجراء غير مدعوم." });
      }

      // الشرط على الحالة داخل الاستعلام يمنع التحرير المزدوج وسباق الطلبات.
      const r = await writeWithOptional(
        `escrow_orders?id=eq.${encodeURIComponent(id)}&status=in.(${allowedFrom.join(",")})`,
        "PATCH", { ...patch, updated_at: now }, ["updated_at", "released_at", "dispute_status", "qr_used"]
      );
      if (!r.ok) return res.status(r.status).json({ ok: false, error: r.data?.message || "تعذر تحديث الطلب." });
      if (!Array.isArray(r.data) || !r.data.length) {
        return res.status(409).json({ ok: false, error: "حالة الطلب الحالية لا تسمح بهذا الإجراء." });
      }
      return res.status(200).json({ ok: true, network, order: sanitize(r.data[0], caller, false) });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed. الطلبات تُنشأ تلقائياً بعد الدفع." });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unexpected server error" });
  }
}
