import { handleCors, requireAdmin, sb } from "../_lib/common.js";

// GET /api/admin/overview — للمدير الموثَّق فقط. رسائل الخطأ لا تكشف بيانات المديرين.
const HELD = ["held_in_escrow", "escrow_hold", "pending_escrow", "paid_escrow", "pending", "in_escrow", "awaiting_confirmation", "disputed"];
const RELEASED = ["released", "completed", "released_to_seller"];

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });

  try {
    const admin = await requireAdmin(req, res);
    if (!admin) return;

    const [o, m, p, w, l] = await Promise.all([
      sb("escrow_orders?select=*&order=created_at.desc&limit=1000"),
      sb("merchants?select=*"),
      sb("products?select=*"),
      sb("withdrawals?select=*&order=created_at.desc&limit=500"),
      sb("admin_audit_logs?select=*&order=created_at.desc&limit=25")
    ]);
    const arr = (r) => (r.ok && Array.isArray(r.data) ? r.data : []);
    const orders = arr(o).filter((x) => x.status !== "pending_payment").map(({ qr_token, ...rest }) => ({
      ...rest, metadata: rest.metadata && typeof rest.metadata === "object" ? (({ qr_token: _q, ...mm }) => mm)(rest.metadata) : rest.metadata
    }));
    const merchants = arr(m); const products = arr(p); const withdrawals = arr(w);

    let gross = 0, held = 0, released = 0, fees = 0, active = 0, disputes = 0;
    for (const x of orders) {
      const s = String(x.status || "").toLowerCase();
      const g = Number(x.gross_amount || 0);
      const fee = Number(x.platform_fee ?? g * Number(x.fee_rate ?? 0.05));
      if (s !== "cancelled" && s !== "refunded" && s !== "refunded_to_buyer") { gross += g; fees += fee; }
      if (RELEASED.includes(s)) released += g;
      else if (HELD.includes(s)) { held += g; active += 1; }
      if (x.dispute_status === "open" || s === "disputed") disputes += 1;
    }

    return res.status(200).json({
      success: true,
      environment: "mainnet",
      admin: { username: admin.username, role: "super_admin" },
      kpis: {
        gross_total_pi: Number(gross.toFixed(4)), held_pi: Number(held.toFixed(4)),
        released_pi: Number(released.toFixed(4)), platform_fees_pi: Number(fees.toFixed(4)),
        merchants_count: merchants.length, active_merchants_count: merchants.filter((x) => x?.is_active !== false).length,
        active_orders_count: active, pending_withdrawals_count: withdrawals.filter((x) => x?.status === "pending").length,
        open_disputes_count: disputes, pending_products_count: products.filter((x) => x?.active === false).length
      },
      merchants, orders, withdrawals, audit_logs: arr(l)
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Overview handler error" });
  }
}
