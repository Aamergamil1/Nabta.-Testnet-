    const adminCheckRes = await fetch(
      `${supabaseUrl}/rest/v1/admin_users?select=*`,
      { method: "GET", headers }
    );
    const adminRows = await adminCheckRes.json().catch(() => null);

    if (!adminCheckRes.ok) {
      return res.status(403).json({
        success: false,
        error: `DB Query Error (${adminCheckRes.status}): ${JSON.stringify(adminRows)}`,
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
      const foundList = Array.isArray(adminRows)
        ? adminRows.map((r) => `${r?.pi_username || r?.username || "?"}(active=${r?.is_active})`)
        : [];
      return res.status(403).json({
        success: false,
        error: `Not authorized for @${adminUsername}. Rows=${Array.isArray(adminRows) ? adminRows.length : 0} | Found=[${foundList.join(", ")}]`,
        checked_username: adminUsername
      });
    }
