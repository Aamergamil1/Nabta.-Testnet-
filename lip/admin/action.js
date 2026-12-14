export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-admin-username");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed. Use POST." });
  }

  try {
    const supabaseUrl = String(process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseServiceKey) {
      return res.status(500).json({ success: false, error: "Missing Supabase server configuration." });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const adminUsername = String(req.headers["x-admin-username"] || body.admin_username || "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();

    const { action, target_id, reason } = body;
    const networkMode =
      String(body.network || process.env.PI_NETWORK || "testnet")
        .trim()
        .toLowerCase() === "mainnet"
        ? "mainnet"
        : "testnet";

    if (!adminUsername || !action || !target_id) {
      return res.status(400).json({
        success: false,
        error: "admin_username, action, and target_id are required."
      });
    }

    const headers = {
      apikey: supabaseServiceKey,
      Authorization: `Bearer ${supabaseServiceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    };

    async function postWithColumnFallback(tableName, initialPayload) {
      let payload = { ...initialPayload };
      for (let i = 0; i < 10; i++) {
        const r = await fetch(`${supabaseUrl}/rest/v1/${tableName}`, {
          method: "POST",
          headers,
          body: JSON.stringify(payload)
        });
        if (r.ok) return r;
        const errJson = await r.json().catch(() => ({}));
        const msg = String(errJson?.message || errJson?.details || "");
        const colMatch =
          msg.match(/Could not find the '([^']+)' column/i) ||
          msg.match(/column "([^"]+)" of relation "[^"]+" does not exist/i);
        if (colMatch && colMatch[1] && Object.prototype.hasOwnProperty.call(payload, colMatch[1])) {
          delete payload[colMatch[1]];
          continue;
        }
        return r;
      }
      return null;
    }

    // التحقق من صلاحية المدير
    const adminCheckRes = await fetch(
      `${supabaseUrl}/rest/v1/admin_users?pi_username=ilike.${encodeURIComponent(adminUsername)}&is_active=eq.true&select=*`,
      { method: "GET", headers }
    );
    const adminRows = await adminCheckRes.json().catch(() => []);
    if (!adminCheckRes.ok || !Array.isArray(adminRows) || adminRows.length === 0) {
      return res.status(403).json({ success: false, error: "Access denied: Not an authorized admin." });
    }

    let logDetails = "";

    if (action === "toggle_merchant_active") {
      const nextActive = Boolean(body.is_active);
      const patchRes = await fetch(
        `${supabaseUrl}/rest/v1/merchants?id=eq.${encodeURIComponent(target_id)}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ is_active: nextActive, updated_at: new Date().toISOString() })
        }
      );
      if (!patchRes.ok) {
        return res.status(400).json({ success: false, error: "Failed to update merchant status." });
      }
      logDetails = `تغيير حالة التاجر (${target_id}) إلى ${nextActive ? "نشط" : "موقوف"}`;
    } else if (action === "approve_withdrawal" || action === "reject_withdrawal") {
      if (action === "reject_withdrawal" && !String(reason || "").trim()) {
        return res.status(400).json({ success: false, error: "سبب الرفض مطلوب عند رفض طلب السحب." });
      }
      const nextStatus = action === "approve_withdrawal" ? "approved" : "rejected";
      const patchRes = await fetch(
        `${supabaseUrl}/rest/v1/withdrawal_requests?id=eq.${encodeURIComponent(target_id)}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            status: nextStatus,
            reject_reason: action === "reject_withdrawal" ? String(reason).trim() : null,
            reviewed_by: adminUsername,
            reviewed_at: new Date().toISOString()
          })
        }
      );
      if (!patchRes.ok) {
        return res.status(400).json({ success: false, error: "Failed to update withdrawal request." });
      }
      logDetails =
        action === "approve_withdrawal"
          ? `الموافقة على طلب السحب (${target_id})`
          : `رفض طلب السحب (${target_id}) — السبب: ${String(reason).trim()}`;
    } else if (action === "resolve_dispute_seller" || action === "resolve_dispute_buyer") {
      const resolutionStatus = action === "resolve_dispute_seller" ? "resolved_seller" : "resolved_buyer";
      const escrowPatch =
        action === "resolve_dispute_seller"
          ? {
              status: "released",
              dispute_status: resolutionStatus,
              admin_resolution_note: String(reason || "تحرير الضمان للتاجر بقرار إداري").trim(),
              released_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          : {
              status: "refunded",
              dispute_status: resolutionStatus,
              admin_resolution_note: String(reason || "استرداد المبلغ للمشتري بقرار إداري").trim(),
              updated_at: new Date().toISOString()
            };

      const patchRes = await fetch(
        `${supabaseUrl}/rest/v1/escrow_orders?id=eq.${encodeURIComponent(target_id)}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify(escrowPatch)
        }
      );
      if (!patchRes.ok) {
        return res.status(400).json({ success: false, error: "Failed to resolve dispute order." });
      }
      logDetails =
        action === "resolve_dispute_seller"
          ? `حسم النزاع للطلب (${target_id}) لصالح التاجر (تحرير الضمان)`
          : `حسم النزاع للطلب (${target_id}) لصالح المشتري (استرداد)`;
    } else {
      return res.status(400).json({ success: false, error: "Unsupported admin action." });
    }

    // تسجيل القرار في سجل التدقيق (Audit Log)
    await postWithColumnFallback("admin_audit_logs", {
      admin_username: adminUsername,
      action_type: action,
      target_type: action.includes("merchant")
        ? "merchant"
        : action.includes("withdrawal")
        ? "withdrawal"
        : "escrow_order",
      target_id: String(target_id),
      network: networkMode,
      details: logDetails
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      network: networkMode,
      message: "Admin action completed.",
      details: logDetails
    });
  } catch (err) {
    console.error("Error in /api/admin/action:", err);
    return res.status(500).json({ success: false, error: "Internal server error in admin action." });
  }
          }
