    const adminCheckRes = await fetch(
      `${supabaseUrl}/rest/v1/admin_users?select=*`,
      { method: "GET", headers }
    );
    const adminRows = await adminCheckRes.json().catch(() => null);

    if (!adminCheckRes.ok) {
      return res.status(403).json({
        success: false,
        error: "Supabase query failed on admin_users",
        supabase_status: adminCheckRes.status,
        supabase_detail: adminRows,
        checked_username: adminUsername
      });
    }

    const matchedAdmin = Array.isArray(adminRows)
      ? adminRows.find(
          (r) =>
            String(r?.pi_username || r?.username || "")
              .trim()
              .replace(/^@+/, "")
              .toLowerCase() === adminUsername && r?.is_active !== false
        )
      : null;

    if (!matchedAdmin) {
      return res.status(403).json({
        success: false,
        error: "Access denied: Not an authorized admin.",
        checked_username: adminUsername,
        rows_count: Array.isArray(adminRows) ? adminRows.length : 0,
        found_usernames: Array.isArray(adminRows)
          ? adminRows.map((r) => r?.pi_username || r?.username || null)
          : []
      });
    }
