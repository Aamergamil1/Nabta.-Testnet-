export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-admin-username");
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseServiceKey) {
      return res.status(500).json({ success: false, error: "Missing Supabase server configuration." });
    }

    const adminUsername = String(req.headers["x-admin-username"] || req.query?.admin || "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();

    if (!adminUsername) {
      return res.status(401).json({ success: false, error: "Admin username is required." });
    }

    const headers = {
      apikey: supabaseServiceKey,
      Authorization: `Bearer ${supabaseServiceKey}`,
      "Content-Type": "application/json"
    };

    // التحقق الصارم من صلاحية المدير في قاعدة البيانات
    const adminCheckRes = await fetch(
      `${supabaseUrl}/rest/v1/admin_users?pi_username=ilike.${encodeURIComponent(adminUsername)}&is_active=eq.true&select=*`,
      { method: "GET", headers }
    );
    const adminRows = await adminCheckRes.json().catch(() => []);
    if (!adminCheckRes.ok || !Array.isArray(adminRows) || adminRows.length === 0) {
      return res.status(403).json({ success: false, error: "Access denied: Not an authorized admin." });
    }

    // جلب التجار، طلبات الضمان، المنتجات، طلبات السحب، وسجل القرارات
    const [merchantsRes, ordersRes, productsRes, withdrawalsRes, logsRes] = await Promise.all([
      fetch(`${supabaseUrl}/rest/v1/merchants?select=*&order=created_at.desc`, { headers }),
      fetch(`${supabaseUrl}/rest/v1/escrow_orders?select=*&order=created_at.desc&limit=100`, { headers }),
      fetch(`${supabaseUrl}/rest/v1/products?select=*&order=created_at.desc&limit=100`, { headers }),
      fetch(`${supabaseUrl}/rest/v1/withdrawal_requests?select=*&order=created_at.desc&limit=100`, { headers }),
      fetch(`${supabaseUrl}/rest/v1/admin_audit_logs?select=*&order=created_at.desc&limit=50`, { headers })
    ]);

    const [merchants, orders, products, withdrawals, logs] = await Promise.all([
      merchantsRes.json().catch(() => []),
      ordersRes.json().catch(() => []),
      productsRes.json().catch(() => []),
      withdrawalsRes.json().catch(() => []),
      logsRes.json().catch(() => [])
    ]);

    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeMerchants = Array.isArray(merchants) ? merchants : [];
    const safeProducts = Array.isArray(products) ? products : [];
    const safeWithdrawals = Array.isArray(withdrawals) ? withdrawals : [];
    const safeLogs = Array.isArray(logs) ? logs : [];

    // حساب المؤشرات المالية للنظرة العامة
    let grossTotal = 0;
    let heldAmount = 0;
    let releasedAmount = 0;
    let totalFees = 0;
    let activeOrdersCount = 0;
    let openDisputesCount = 0;

    for (const o of safeOrders) {
      const gross = Number(o.gross_amount || 0);
      const feeRate = Number(o.fee_rate ?? 0.05);
      const fee = Number(o.platform_fee ?? gross * feeRate);
      const sellerNet = Number(o.seller_amount ?? gross - fee);

      grossTotal += gross;
      totalFees += fee;

      if (o.status === "released") {
        releasedAmount += sellerNet;
        activeOrdersCount += 0;
      } else {
        heldAmount += sellerNet;
        activeOrdersCount += 1;
      }

      if (o.dispute_status === "open") {
        openDisputesCount += 1;
      }
    }

    const pendingWithdrawalsCount = safeWithdrawals.filter(w => w.status === "pending").length;
    const pendingProductsCount = safeProducts.filter(p => p.active === false).length;

    return res.status(200).json({
      success: true,
      admin: adminRows[0],
      kpis: {
        gross_total_pi: Number(grossTotal.toFixed(4)),
        held_pi: Number(heldAmount.toFixed(4)),
        released_pi: Number(releasedAmount.toFixed(4)),
        platform_fees_pi: Number(totalFees.toFixed(4)),
        merchants_count: safeMerchants.length,
        active_merchants_count: safeMerchants.filter(m => m.is_active !== false).length,
        active_orders_count: activeOrdersCount,
        pending_withdrawals_count: pendingWithdrawalsCount,
        open_disputes_count: openDisputesCount,
        pending_products_count: pendingProductsCount
      },
      merchants: safeMerchants,
      orders: safeOrders,
      withdrawals: safeWithdrawals,
      audit_logs: safeLogs
    });
  } catch (err) {
    console.error("Error in /api/admin/overview:", err);
    return res.status(500).json({ success: false, error: "Failed to load admin overview." });
  }
}
