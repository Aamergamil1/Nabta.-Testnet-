import { handleCors, readJson, requireAdmin, sb } from "../_lib/common.js";

// POST /api/admin/action — الهوية من توكن Pi (لا من ترويسة x-admin-username).
const DEFAULT_NETWORK = "testnet";

function normalizeNetwork(val) {
  const s = String(val || "").trim().toLowerCase();
  if (s === "mainnet" || s === "testnet") return s;
  return DEFAULT_NETWORK;
}

function resolveNetwork(req, body) {
  return normalizeNetwork(body?.network || req?.headers?.["x-pi-network"] || DEFAULT_NETWORK);
}

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ success: false, error: "Method not allowed" });

  try {
    const admin = await requireAdmin(req, res);
    if (!admin) return;

    const body = await readJson(req);
    const network = resolveNetwork(req, body);
    const action = String(body.action || "").trim();
    const targetId = String(body.target_id || "").trim();
    const reason = String(body.reason || "").trim().slice(0, 500);
    if (!action || !/^[A-Za-z0-9_-]{1,64}$/.test(targetId)) {
      return res.status(400).json({ success: false, error: "action و target_id صالح مطلوبان." });
    }

    const now = new Date().toISOString();
    const enc = encodeURIComponent(targetId);
    let result; let details = "";

    if (action === "toggle_merchant_active") {
      const next = typeof body.is_active === "boolean" ? body.is_active : true;
      result = await sb(`merchants?id=eq.${enc}`, { method: "PATCH", body: { is_active: next } });
      const u = Array.isArray(result.data) ? result.data[0]?.pi_username : null;
      details = `${next ? "تم تفعيل" : "تم إيقاف"} التاجر ${u ? "@" + u : targetId}`;
    } else if (action === "approve_withdrawal") {
      result = await sb(`withdrawals?id=eq.${enc}&status=eq.pending`, { method: "PATCH", body: { status: "approved", reviewed_by: admin.username, reviewed_at: now } });
      details = `تمت الموافقة على طلب السحب (${targetId})`;
    } else if (action === "reject_withdrawal") {
      if (!reason) return res.status(400).json({ success: false, error: "سبب الرفض مطلوب." });
      result = await sb(`withdrawals?id=eq.${enc}&status=eq.pending`, { method: "PATCH", body: { status: "rejected", rejection_reason: reason, reviewed_by: admin.username, reviewed_at: now } });
      details = `تم رفض طلب السحب (${targetId}) — السبب: ${reason}`;
    } else if (action === "resolve_dispute_seller" || action === "resolve_dispute_buyer") {
      const toSeller = action === "resolve_dispute_seller";
      result = await sb(`escrow_orders?id=eq.${enc}&status=eq.disputed`, {
        method: "PATCH",
        body: {
          status: toSeller ? "released_to_seller" : "refunded_to_buyer",
          dispute_status: "resolved",
          resolution_note: reason || (toSeller ? "Resolved in favor of seller" : "Refunded to buyer"),
          resolved_by: admin.username,
          resolved_at: now
        }
      });
      details = `تم حسم النزاع (${targetId}) لصالح ${toSeller ? "التاجر" : "المشتري"}`;
    } else {
      return res.status(400).json({ success: false, error: `إجراء غير مدعوم: ${action}` });
    }

    if (!result.ok) return res.status(500).json({ success: false, error: result.data?.message || "فشل تنفيذ الإجراء." });
    if (action !== "toggle_merchant_active" && (!Array.isArray(result.data) || !result.data.length)) {
      return res.status(409).json({ success: false, error: "العنصر غير موجود أو ليس في الحالة المطلوبة (معلّق/متنازع عليه)." });
    }

    await sb("admin_audit_logs", {
      method: "POST",
      body: { admin_username: admin.username, action, target_id: targetId, details: { message: details, reason: reason || null, network } }
    }).catch(() => {});
    return res.status(200).json({ success: true, action, target_id: targetId, network, message: "Action executed successfully", details });
  } catch (err) {
    return res.status(500).json({ success: false, error: err?.message || "Unexpected server error in admin action" });
  }
}
