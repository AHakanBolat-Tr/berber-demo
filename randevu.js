// Randevu sayfası (/randevu)
let cfg;
const state = { service: null, barber: "any", date: null, time: null };
let slotReq = 0;
let lastCode = "";

async function init() {
  cfg = await loadConfig();
  if (cfg.package === "web") return location.replace("/berber-demo/");

  mountLayout(cfg, "booking");
  fillCommon(cfg);
  document.querySelectorAll("[data-phone-text]").forEach((n) => (n.textContent = cfg.phone));
  document.title = `Randevu Al · ${cfg.name}`;
  $("policy").textContent =
    `Randevunuzu en geç ${cfg.cancelHoursBefore} saat öncesine kadar kod ile iptal edebilirsiniz.`;

  if (!cfg.bookingOpen) {
    $("booking-closed").hidden = false;
    $("booking-form").hidden = true;
    return;
  }

  setupPhoneInput($("f-phone"));
  setupNameInput($("f-name"));

  cfg.services.forEach((s, i) =>
    $("c-service").appendChild(
      choice("service", s.id, i === 0,
        el("span", { class: "bubble" }, icon(s.icon)),
        el("span", {}, el("b", { text: s.name }), el("small", { text: `${fmtDuration(s.minutes)} · ${tl(s.price)}` }))
      )
    )
  );
  state.service = cfg.services[0].id;

  const wanted = new URLSearchParams(location.search).get("usta");
  if (cfg.barbers.some((b) => b.id === wanted)) state.barber = wanted;

  $("c-barber").appendChild(
    choice("barber", "any", state.barber === "any",
      el("span", { class: "bubble" }, icon("users")),
      el("span", {}, el("b", { text: "Fark etmez" }), el("small", { text: "İlk uygun usta" }))
    )
  );
  for (const b of cfg.barbers) {
    $("c-barber").appendChild(
      choice("barber", b.id, state.barber === b.id,
        b.photo
          ? el("img", { src: b.photo, alt: "", width: "44", height: "44", referrerpolicy: "no-referrer" })
          : el("span", { class: "bubble", text: initials(b.name) }),
        el("span", {}, el("b", { text: b.name }), el("small", { text: b.title }))
      )
    );
  }

  $("c-service").addEventListener("change", (e) => { state.service = e.target.value; state.time = null; loadSlots(); });
  $("c-barber").addEventListener("change", (e) => { state.barber = e.target.value; state.time = null; loadSlots(); });
  $("f-name").addEventListener("input", updateSummary);
  $("f-phone").addEventListener("input", () => { $("f-phone").classList.remove("invalid"); updateSummary(); });
  $("f-phone").addEventListener("blur", checkPhoneHint);
  $("booking-form").addEventListener("submit", submitBooking);
  $("again").addEventListener("click", () => {
    $("booking-done").hidden = true;
    $("booking-form").hidden = false;
    state.time = null;
    loadSlots();
  });
  $("copy-code").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastCode);
      $("copy-code").textContent = "Kopyalandı ✓";
    } catch {
      $("copy-code").textContent = "Kopyalanamadı, elle yazın";
    }
  });

  renderDays();
  updateSummary();
}

function choice(group, value, checked, ...content) {
  const input = el("input", { type: "radio", name: group, value });
  input.checked = checked;
  return el("label", { class: "choice" }, input, el("span", { class: "box" }, ...content));
}

function checkPhoneHint() {
  const v = $("f-phone").value;
  const bad = v.length > 0 && !phoneValid(v);
  $("f-phone").classList.toggle("invalid", bad);
  $("phone-hint").classList.toggle("bad", bad);
  $("phone-hint").textContent = bad ? "Numara 05 ile başlamalı ve 11 haneli olmalı" : "05 ile başlayan 11 haneli numara";
}

function renderDays() {
  const base = istNow();
  let first = null;
  for (let i = 0; i <= cfg.bookingDaysAhead; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    const iso = isoDay(d);
    const btn = el("button", { type: "button", class: "day", "data-date": iso },
      el("small", { text: i === 0 ? "Bugün" : DAYS_SHORT[d.getUTCDay()] }),
      el("b", { text: String(d.getUTCDate()) }),
      el("small", { text: MONTHS[d.getUTCMonth()] })
    );
    const open = !!cfg.hours[d.getUTCDay()];
    btn.disabled = !open;
    btn.addEventListener("click", () => selectDay(iso));
    $("days").appendChild(btn);
    if (open && !first) first = iso;
  }
  if (first) selectDay(first);
}

function selectDay(iso) {
  state.date = iso;
  state.time = null;
  for (const b of $("days").children) b.classList.toggle("on", b.dataset.date === iso);
  loadSlots();
}

async function loadSlots() {
  updateSummary();
  if (!state.service || !state.barber || !state.date) return;
  const mine = ++slotReq;
  $("slots").replaceChildren(el("em", { text: "Boş saatler yükleniyor..." }));

  let res, data;
  try {
    res = await fetch("/api/slots?" + new URLSearchParams({ date: state.date, service: state.service, barber: state.barber }));
    data = await res.json();
  } catch {
    if (mine === slotReq) $("slots").replaceChildren(el("em", { text: "Bağlantı hatası, tekrar deneyin." }));
    return;
  }
  if (mine !== slotReq) return;

  if (!res.ok || !data.slots.length) {
    const own = state.barber !== "any" ? " Bu usta o gün çalışmıyor olabilir, başka usta ya da gün seçebilirsiniz." : "";
    $("slots").replaceChildren(el("em", { text: res.ok ? "Bu gün için boş saat kalmadı." + own : data.error || "Hata" }));
    return;
  }
  $("slots").replaceChildren(
    ...data.slots.map((t) => {
      const b = el("button", { type: "button", class: "slot", text: t });
      b.addEventListener("click", () => {
        state.time = t;
        for (const x of $("slots").children) x.classList.toggle("on", x === b);
        updateSummary();
      });
      return b;
    })
  );
}

function updateSummary() {
  const s = cfg.services.find((x) => x.id === state.service);
  const b = cfg.barbers.find((x) => x.id === state.barber);
  $("sum-service").textContent = s ? s.name : "—";
  $("sum-barber").textContent = state.barber === "any" ? "Fark etmez" : b ? b.name : "—";
  $("sum-date").textContent = state.date ? longDate(state.date) : "—";
  $("sum-time").textContent = state.time ?? "—";
  $("sum-minutes").textContent = s ? fmtDuration(s.minutes) : "—";
  $("sum-price").textContent = s ? tl(s.price) : "—";
  const ready = state.service && state.barber && state.date && state.time &&
    nameValid($("f-name").value) && phoneValid($("f-phone").value);
  $("f-submit").disabled = !ready;
}

function setMsg(text, cls = "") {
  $("f-msg").textContent = text;
  $("f-msg").className = cls;
}

async function submitBooking(e) {
  e.preventDefault();
  $("f-submit").disabled = true;
  setMsg("Gönderiliyor...");
  let res, data;
  try {
    res = await fetch("/api/book", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        service: state.service, barber: state.barber, date: state.date, time: state.time,
        name: $("f-name").value.trim(), phone: phoneDigits($("f-phone").value),
      }),
    });
    data = await res.json();
  } catch {
    setMsg("Bağlantı hatası, tekrar deneyin.", "err");
    updateSummary();
    return;
  }

  if (res.ok) {
    setMsg("");
    lastCode = data.code;
    $("done-code").textContent = data.code;
    $("copy-code").textContent = "Kodu kopyala";
    $("done-text").textContent = `${longDate(data.date)} saat ${data.time}, ${data.barber} ile ${data.service}. Görüşmek üzere!`;
    $("booking-form").hidden = true;
    $("booking-done").hidden = false;
    $("booking-done").scrollIntoView({ block: "center" });
    $("f-name").value = "";
    $("f-phone").value = "";
    state.time = null;
  } else {
    setMsg(data.error || "Bir hata oluştu", "err");
    state.time = null;
    await loadSlots();
  }
}

init();
