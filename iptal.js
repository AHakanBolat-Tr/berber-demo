// Müşteri iptal sayfası (/iptal)
let cfg;
let creds = null;

const post = (url, body) =>
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

async function init() {
  cfg = await loadConfig();
  if (cfg.package === "web") return location.replace("/berber-demo/");
  mountLayout(cfg, "cancel");
  fillCommon(cfg);
  document.title = `Randevu İptali · ${cfg.name}`;

  setupPhoneInput($("phone"));
  $("code").addEventListener("input", () => {
    $("code").value = $("code").value.toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 6);
  });
  const prefill = new URLSearchParams(location.search).get("kod");
  if (prefill) $("code").value = prefill.toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 6);

  $("find-form").addEventListener("submit", find);
  $("cancel-btn").addEventListener("click", () => { $("r-actions").hidden = true; $("r-confirm").hidden = false; });
  $("no").addEventListener("click", () => { $("r-actions").hidden = false; $("r-confirm").hidden = true; });
  $("yes").addEventListener("click", doCancel);
}

async function find(e) {
  e.preventDefault();
  $("msg").textContent = "";
  if (!phoneValid($("phone").value)) {
    $("msg").textContent = "Telefon numarası 05 ile başlamalı ve 11 haneli olmalı.";
    return;
  }
  if ($("code").value.length !== 6) {
    $("msg").textContent = "İptal kodu 6 karakter olmalı.";
    return;
  }
  creds = { phone: phoneDigits($("phone").value), code: $("code").value };
  $("find-btn").disabled = true;
  let res, data;
  try {
    res = await post("/api/appointment/find", creds);
    data = await res.json();
  } catch {
    $("msg").textContent = "Bağlantı hatası, tekrar deneyin.";
    $("find-btn").disabled = false;
    return;
  }
  $("find-btn").disabled = false;
  if (!res.ok) {
    $("msg").textContent = data.error || "Bir hata oluştu";
    return;
  }

  const a = data.appointment;
  $("r-when").textContent = `${longDate(a.date)}, saat ${a.time}`;
  $("r-what").textContent = `${a.service} · ${a.barber} · ${a.minutes} dk`;
  $("r-msg").textContent = data.cancellable ? "" : data.reason;
  $("r-actions").hidden = !data.cancellable;
  $("r-confirm").hidden = true;
  $("find-form").hidden = true;
  $("result").hidden = false;
}

async function doCancel() {
  $("yes").disabled = true;
  let res, data;
  try {
    res = await post("/api/appointment/cancel", creds);
    data = await res.json();
  } catch {
    $("r-msg").textContent = "Bağlantı hatası, tekrar deneyin.";
    $("yes").disabled = false;
    return;
  }
  if (res.ok) {
    $("result").hidden = true;
    $("cancelled").hidden = false;
  } else {
    $("r-msg").textContent = data.error || "İptal edilemedi";
    $("r-confirm").hidden = true;
    $("yes").disabled = false;
  }
}

init();
