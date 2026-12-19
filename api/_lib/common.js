// أدوات مشتركة: توثيق Pi، الوصول إلى Supabase، والتحقق من الدفعات.
// المجلد api/_lib لا يُنشَر كنقطة نهاية في Vercel (البادئة _).

export const PI_API = "https://api.minepi.com/v2";
const HANDLE_RE = /^[a-z0-9_.-]{1,50}$/;
const TOKEN_TTL_MS = 5 * 60 * 1000;
const tokenCache = new Map();

export const normalizeHandle = (v) => String(v ?? "").trim().replace(/^@+/, "").toLowerCase();
export const isValidHandle = (h) => HANDLE_RE.test(h);
export const isSafeId = (v) => /^[A-Za-z0-9_.:-]{1,80}$/.test(String(v ?? ""));
export const round8 = (n) => Number(Number(n).toFixed(8));
export const RELEASED_STATUSES = ["released", "released_to_seller", "delivered", "completed"];
export function feeRate() {
  const r = Number(process.env.PLATFORM_FEE_RATE);
  return Number.isFinite(r) && r >= 0 && r < 0.5 ? r : 0.05;
}

// CORS: نفس النطاق لا يحتاجه. أضف نطاقات إضافية في ALLOWED_ORIGINS (مفصولة بفاصلة).
export function handleCors(req, res) {
  const allowed = String(process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const origin = req.headers?.origin;
  if (origin && allowed.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }
  if (req.method === "OPTIONS") { res.status(204).end(); return true; }
  return false;
}

export async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.trim()) {
    try { return JSON.parse(req.body); } catch (_) { return {}; }
  }
  return {};
}

// ---------- Supabase (service role فقط، على الخادم) ----------
export async function sb(path, { method = "GET", body, prefer = "return=representation" } = {}) {
  const url = String(process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) return { ok: false, status: 500, data: { message: "Supabase env vars missing" } };
  const r = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: prefer },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, data };
}

// كتابة تحذف فقط الأعمدة "الاختيارية" غير الموجودة، وتُرجع تحذيراً بدل الإخفاء الصامت.
export async function writeWithOptional(path, method, payload, optional) {
  const body = Array.isArray(payload) ? payload.map((r) => ({ ...r })) : { ...payload };
  const warnings = [];
  for (let i = 0; i < 12; i++) {
    const r = await sb(path, { method, body });
    if (r.ok) return { ...r, warnings };
    const m = String(r.data?.message || "").match(/Could not find the '([^']+)' column/i);
    if (m && optional.includes(m[1])) {
      (Array.isArray(body) ? body : [body]).forEach((o) => { delete o[m[1]]; });
      warnings.push(`dropped optional column: ${m[1]}`);
      continue;
    }
    return { ...r, warnings };
  }
  return { ok: false, status: 400, data: { message: "too many missing columns" }, warnings };
}

// ---------- Pi ----------
export async function piServer(path, { method = "GET", body } = {}) {
  const key = String(process.env.PI_SECRET_KEY || process.env.PI_MAINNET_API_KEY || "").replace(/[^\x20-\x7E]/g, "").trim();
  if (!key) return { ok: false, status: 500, data: { error: "PI_SECRET_KEY is not configured" } };
  const r = await fetch(`${PI_API}${path}`, {
    method,
    headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

export async function verifyPiToken(token) {
  const cached = tokenCache.get(token);
  if (cached && cached.exp > Date.now()) return cached.user;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const r = await fetch(`${PI_API}/me`, { headers: { Authorization: `Bearer ${token}` }, signal: ctrl.signal });
    if (!r.ok) return null;
    const d = await r.json().catch(() => ({}));
    const username = normalizeHandle(d?.username);
    if (!username || !d?.uid) return null;
    const user = { uid: String(d.uid), username };
    if (tokenCache.size > 500) tokenCache.clear();
    tokenCache.set(token, { user, exp: Date.now() + TOKEN_TTL_MS });
    return user;
  } catch (_) { return null; } finally { clearTimeout(timer); }
}

export async function requireUser(req, res) {
  const m = String(req.headers?.authorization || "").match(/^Bearer\s+(.+)$/i);
  const user = m ? await verifyPiToken(m[1].trim()) : null;
  if (!user) {
    res.status(401).json({ ok: false, success: false, error: "يلزم تسجيل الدخول عبر Pi (أعد ربط المحفظة)." });
    return null;
  }
  return user;
}

export async function isAdminUser(username) {
  const r = await sb("admin_users?select=*&limit=200");
  if (!r.ok || !Array.isArray(r.data)) return false;
  return r.data.some((row) => normalizeHandle(row?.pi_username || row?.username) === username && row?.is_active !== false);
}

export async function requireAdmin(req, res) {
  const user = await requireUser(req, res);
  if (!user) return null;
  if (!(await isAdminUser(user.username))) {
    res.status(403).json({ ok: false, success: false, error: "هذا الحساب ليس مديراً." });
    return null;
  }
  return user;
}

// ---------- التحقق من الدفعة مقابل أسعار قاعدة البيانات ----------
const OK_STATUS = ["approved", "published", "active"];
const BAD_STATUS = ["hidden", "blocked", "rejected", "deleted", "archived"];

function productPurchasable(row) {
  const st = ["approval_status", "review_status", "moderation_status", "status"]
    .map((k) => String(row[k] ?? "").trim().toLowerCase()).filter(Boolean);
  if (row.is_active === false || row.is_hidden === true || st.some((s) => BAD_STATUS.includes(s))) return false;
  return row.is_approved === true || row.published === true || st.some((s) => OK_STATUS.includes(s)) || row.is_active === true;
}

export async function validateCheckout(payment, buyer) {
  const fail = (status, error) => ({ ok: false, status, error });
  const amount = Number(payment?.amount);
  if (!Number.isFinite(amount) || amount <= 0) return fail(400, "مبلغ الدفعة غير صالح.");

  const raw = payment?.metadata?.items;
  if (!Array.isArray(raw) || !raw.length || raw.length > 50) return fail(400, "بيانات المنتجات في الدفعة مفقودة.");

  const qtyById = new Map();
  for (const it of raw) {
    const id = String(it?.productId ?? it?.id ?? "").trim();
    const qty = Number(it?.qty);
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id) || !Number.isInteger(qty) || qty < 1 || qty > 100000) {
      return fail(400, "عنصر غير صالح في الدفعة.");
    }
    qtyById.set(id, (qtyById.get(id) || 0) + qty);
  }

  const ids = [...qtyById.keys()];
  const r = await sb(`products?select=*&id=in.(${ids.join(",")})`);
  if (!r.ok || !Array.isArray(r.data)) return fail(502, "تعذر قراءة المنتجات من قاعدة البيانات.");

  const lines = [];
  for (const id of ids) {
    const row = r.data.find((p) => String(p.id) === id);
    if (!row || !productPurchasable(row)) return fail(400, `المنتج ${id} غير متاح للشراء.`);
    const seller = normalizeHandle(row.seller_username);
    if (!isValidHandle(seller)) return fail(400, `المنتج ${id} بلا بائع صالح.`);
    if (seller === buyer) return fail(400, "لا يمكنك شراء منتجك الخاص.");
    const unit = Number(row.price_num ?? row.price);
    if (!Number.isFinite(unit) || unit <= 0) return fail(400, `سعر المنتج ${id} غير صالح.`);
    const qty = qtyById.get(id);
    lines.push({ product: row, productId: id, qty, unit, seller, lineTotal: round8(unit * qty) });
  }

  const total = round8(lines.reduce((s, l) => s + l.lineTotal, 0));
  if (Math.abs(total - amount) > 1e-6) {
    return fail(400, `المبلغ المدفوع (${amount}) لا يطابق سعر المنتجات (${total}).`);
  }
  return { ok: true, lines, total, amount, address: String(payment.metadata?.address || "").slice(0, 300) };
}


// الرصيد المتاح للسحب = صافي الطلبات المحرَّرة − طلبات السحب غير المرفوضة (يمكن استثناء طلب بعينه).
export async function availableFor(username, excludeWithdrawalId = null) {
  const u = encodeURIComponent(String(username).replace(/_/g, "\\_"));
  const [orders, wds] = await Promise.all([
    sb(`escrow_orders?seller_username=ilike.${u}&status=in.(${RELEASED_STATUSES.join(",")})&select=gross_amount,seller_payout`),
    sb(`withdrawals?merchant_username=ilike.${u}&select=id,amount_pi,status`)
  ]);
  if (!orders.ok || !Array.isArray(orders.data) || !wds.ok || !Array.isArray(wds.data)) return null;
  const earned = orders.data.reduce((t, o) => t + Number(o.seller_payout ?? Number(o.gross_amount || 0) * (1 - feeRate())), 0);
  const used = wds.data
    .filter((w) => !["rejected", "cancelled"].includes(String(w.status || "").toLowerCase()))
    .filter((w) => excludeWithdrawalId === null || String(w.id) !== String(excludeWithdrawalId))
    .reduce((t, w) => t + Number(w.amount_pi || 0), 0);
  return round8(earned - used);
}
