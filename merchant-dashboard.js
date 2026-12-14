// حالة التطبيق الحالية في الذاكرة
const NabtaState = {
  piUser: null,
  merchant: null,
  selectedCategory: "all",
  network: "testnet"
};

function normalizeHandle(val) {
  return String(val ?? "")
    .trim()
    .replace(/^@+/, "")
    .toLowerCase();
}

async function readJsonSafe(res) {
  const rawText = await res.text();
  if (!rawText) return {};
  try {
    return JSON.parse(rawText);
  } catch (_) {
    return { error: rawText };
  }
}

// 1. تسجيل الدخول عبر Pi SDK (Testnet) وإنشاء سجل التاجر تلقائياً
async function connectPiMerchant() {
  if (!window.Pi) {
    throw new Error("يرجى فتح التطبيق من داخل متصفح Pi Browser.");
  }

  window.Pi.init({ version: "2.0", sandbox: true });

  const onIncompletePaymentFound = async (payment) => {
    try {
      await fetch("/api/pi/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: payment.identifier,
          txid: payment.transaction?.txid || "",
          orderData: { network: NabtaState.network }
        })
      });
    } catch (err) {
      console.warn("Incomplete payment handling error:", err);
    }
  };

  const auth = await window.Pi.authenticate(
    ["username", "payments"],
    onIncompletePaymentFound
  );

  const cleanUid = String(auth?.user?.uid || "").trim();
  const cleanUsername = normalizeHandle(auth?.user?.username || "");

  const upsertRes = await fetch("/api/merchants/upsert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pi_uid: cleanUid,
      pi_username: cleanUsername,
      network: NabtaState.network
    })
  });

  const upsertData = await readJsonSafe(upsertRes);
  if (!upsertRes.ok || !upsertData.success) {
    throw new Error(upsertData.error || "تعذر إنشاء أو جلب حساب التاجر.");
  }

  NabtaState.piUser = auth.user;
  NabtaState.merchant = upsertData.merchant;

  return NabtaState.merchant;
}

// 2. حفظ عرض جديد في Supabase
async function saveNewListing({ category, title, pricePi, metaText }) {
  const merchantHandle = normalizeHandle(NabtaState.merchant?.pi_username);
  if (!merchantHandle) {
    throw new Error("سجّل الدخول بحساب التاجر أولاً.");
  }

  const res = await fetch("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_username: merchantHandle,
      category,
      title,
      price_pi: Number(pricePi),
      meta_text: metaText,
      network: NabtaState.network
    })
  });

  const data = await readJsonSafe(res);
  if (!res.ok || !data.success) {
    throw new Error(data.error || "فشل حفظ العرض.");
  }

  return data.listing;
}

// 3. جلب العروض وتصفيتها حسب القسم أو اسم التاجر
async function fetchListings({ category = "all", onlyMyListings = false } = {}) {
  const params = new URLSearchParams();
  if (category && category !== "all") {
    params.set("category", category);
  }
  const merchantHandle = normalizeHandle(NabtaState.merchant?.pi_username);
  if (onlyMyListings && merchantHandle) {
    params.set("merchant", merchantHandle);
  }
  params.set("network", NabtaState.network);

  const res = await fetch(`/api/listings?${params.toString()}`);
  const data = await readJsonSafe(res);

  if (!res.ok || !data.success) {
    throw new Error(data.error || "فشل تحميل العروض.");
  }

  return data.listings;
}

// 4. تأكيد رمز QR وتحرير أموال الضمان للتاجر
async function confirmQrAndReleaseEscrow(qrCodeInput) {
  const cleanQr = String(qrCodeInput || "").trim();
  if (!cleanQr) {
    throw new Error("أدخل رمز QR الخاص بالطلب أولاً.");
  }

  const res = await fetch("/api/escrow/release", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      qr_code: cleanQr,
      actorUsername: normalizeHandle(NabtaState.merchant?.pi_username || ""),
      network: NabtaState.network
    })
  });

  const data = await readJsonSafe(res);
  if (!res.ok || !data.success) {
    throw new Error(data.error || "تعذر تأكيد الرمز وتحرير الضمان.");
  }

  // تحديث بيانات التاجر وأرصدته في الحالة المحلية
  if (data.merchant) {
    NabtaState.merchant = data.merchant;
  }

  return data;
}
