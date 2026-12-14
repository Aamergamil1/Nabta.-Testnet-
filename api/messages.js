  async function handleSendChatMessage(event) {
    event.preventDefault();
    const input = document.getElementById("chatMessageInput");
    const sendBtn = document.getElementById("chatSendBtn");
    const text = (input?.value || "").trim();
    const peer = normalizeHandle(activeChatContext.peerHandle);
    if (!text) return;

    if (!peer) {
      alert("تعذر تحديد حساب البائع أو المستقبل.");
      return;
    }

    const me = getCurrentUserHandle();
    if (!me) {
      alert(t("connectWallet"));
      return;
    }

    sendBtn.disabled = true;
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_username: me,
          receiver_username: peer,
          product_id: activeChatContext.productId ? Number(activeChatContext.productId) || null : null,
          product_name: activeChatContext.productName || null,
          message_text: text,
          network: "testnet"
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Send failed");

      await triggerNotification({
        recipientUsername: peer,
        actorUsername: me,
        notifType: "message",
        title: `💬 رسالة جديدة من @${me}`,
        body: text.slice(0, 140),
        targetTab: "messages",
        referenceId: activeChatContext.productId || me
      });

      input.value = "";
      await loadChatMessages();
    } catch (err) {
      alert(err.message || "Error sending message.");
    } finally {
      sendBtn.disabled = false;
    }
  }
