// Demo sürümü: sunucu yok. /api/* çağrılarını tarayıcıda karşılar.
// Kurallar functions/_lib/* ile aynıdır (saat ızgarası, telefon, iptal süresi). Randevular sadece bu tarayıcıda saklanır.
(() => {
  const CONFIG = {"package":"tam","clientId":"demo","name":"Demo Berber","since":2009,"tagline":"Klasik ustalık, modern tarz.","hero":{"kicker":"Premium berber deneyimi","title":"Klasik Ustalık,","accent":"Modern Tarz.","text":"Saç, sakal ve bakımda ustalarımızın deneyimi, size ayrılmış saatte. Randevunuzu birkaç dokunuşla alın, sıra beklemeyin."},"images":{"hero":"https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1800&q=72","about":"https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1100&q=72","work1":"https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=72","work2":"https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=72"},"story":["2009'dan beri mahallemizin güvenilir berberiyiz. Geleneksel ustura tıraşını modern kesim teknikleriyle buluşturuyor, her müşterimize kendi tarzına uygun bir sonuç sunuyoruz.","Randevu sistemimizle zamanınıza saygı duyuyoruz. Seçtiğiniz saatte geliyorsunuz, ustanız sizi bekliyor olacak."],"values":[{"title":"Ustalık","text":"Yılların tecrübesi, her kesimde aynı titizlik."},{"title":"Hijyen","text":"Her müşteri için temiz ekipman ve taze havlu."},{"title":"Zamana saygı","text":"Randevulu çalışıyoruz, bekleme yok."}],"highlights":[{"value":"15+","label":"Yıllık tecrübe"},{"value":"10K+","label":"Mutlu müşteri"},{"value":"4","label":"Uzman berber"}],"phone":"+90 500 000 00 00","email":"info@ornekberber.com","address":"Örnek Mah. Örnek Sok. No:1, İstanbul","mapUrl":"https://maps.google.com/","instagram":"https://instagram.com/","website":"","gridMinutes":15,"startStepMinutes":30,"bookingDaysAhead":6,"leadMinutes":30,"cancelHoursBefore":2,"maxActivePerPhone":2,"testimonials":[{"name":"Murat K.","text":"Randevuyla gittim, sıra beklemeden çıktım. Tıraş tam istediğim gibiydi.","photo":"https://randomuser.me/api/portraits/men/12.jpg"},{"name":"Emre A.","text":"Sakal bakımı için en iyi yer. Temiz, ilgili ve işini bilen bir ekip.","photo":"https://randomuser.me/api/portraits/men/76.jpg"},{"name":"Burak T.","text":"Telefonla uğraşmadan siteden saat seçip randevu almak çok rahat.","photo":"https://randomuser.me/api/portraits/men/22.jpg"}]};
  const SETTINGS = {"hours":{"0":null,"1":{"open":"09:00","close":"20:00"},"2":{"open":"09:00","close":"20:00"},"3":{"open":"09:00","close":"20:00"},"4":{"open":"09:00","close":"20:00"},"5":{"open":"09:00","close":"20:00"},"6":{"open":"10:00","close":"19:00"}},"services":[{"id":"sac","name":"Saç Kesimi","minutes":30,"price":300,"icon":"scissors","active":true},{"id":"sakal","name":"Sakal Şekillendirme","minutes":30,"price":150,"icon":"comb","active":true},{"id":"ustura","name":"Ustura Tıraşı","minutes":30,"price":200,"icon":"razor","active":true},{"id":"sac-sakal","name":"Saç + Sakal","minutes":60,"price":400,"icon":"combo","active":true},{"id":"cocuk","name":"Çocuk Tıraşı","minutes":30,"price":200,"icon":"kid","active":true},{"id":"bakim","name":"Cilt Bakımı ve Maske","minutes":45,"price":250,"icon":"drop","active":true},{"id":"damat","name":"Damat Tıraşı","minutes":90,"price":1200,"icon":"combo","active":true},{"id":"boya","name":"Saç Boyama","minutes":60,"price":450,"icon":"drop","active":true}],"barbers":[{"id":"usta1","name":"Ahmet Usta","title":"Kurucu ve baş berber","years":18,"tags":["Klasik kesim","Ustura"],"photo":"https://randomuser.me/api/portraits/men/32.jpg","active":true,"hours":null,"daysOff":[]},{"id":"usta2","name":"Mehmet Usta","title":"Sakal uzmanı","years":12,"tags":["Sakal tasarım","Cilt bakımı"],"photo":"https://randomuser.me/api/portraits/men/45.jpg","active":true,"hours":null,"daysOff":[]},{"id":"usta3","name":"Kemal Usta","title":"Saç tasarım","years":9,"tags":["Modern kesim","Fade"],"photo":"https://randomuser.me/api/portraits/men/52.jpg","active":true,"hours":null,"daysOff":[]},{"id":"usta4","name":"Emre Usta","title":"Genç stil","years":5,"tags":["Çocuk tıraşı","Fön"],"photo":"https://randomuser.me/api/portraits/men/64.jpg","active":true,"hours":null,"daysOff":[]}]};
  const STORE = "berber-demo-randevular-v1";

  // ---- zaman (Türkiye UTC+3 sabit) ----
  const istanbul = () => new Date(Date.now() + 3 * 3600 * 1000);
  const todayStr = () => istanbul().toISOString().slice(0, 10);
  const nowMinutes = () => { const d = istanbul(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
  const toMin = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
  const fmt = (min) => String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
  const appointmentTime = (date, time) => Date.parse(date + "T" + time + ":00+03:00");

  function validDate(str) {
    if (typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
    const d = new Date(str + "T00:00:00Z");
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== str) return false;
    const max = new Date(new Date(todayStr() + "T00:00:00Z").getTime() + CONFIG.bookingDaysAhead * 86400000).toISOString().slice(0, 10);
    return str >= todayStr() && str <= max;
  }

  // ---- doğrulama ----
  function normalizePhone(input) {
    let d = String(input ?? "").replace(/\D/g, "");
    if (d.length === 12 && d.startsWith("90")) d = d.slice(2);
    if (d.length === 10 && d.startsWith("5")) d = "0" + d;
    return /^05\d{9}$/.test(d) ? d : null;
  }
  function cleanName(input) {
    const s = String(input ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
    return /^[\p{L}][\p{L} .'’-]{1,59}$/u.test(s) ? s : null;
  }

  // ---- saat ızgarası ----
  function effectiveHours(barber, date) {
    if (!barber.active || (barber.daysOff ?? []).includes(date)) return null;
    const dow = new Date(date + "T00:00:00Z").getUTCDay();
    const shop = SETTINGS.hours[dow];
    if (!shop) return null;
    const own = barber.hours ? barber.hours[dow] : shop;
    if (!own) return null;
    const open = Math.max(toMin(shop.open), toMin(own.open));
    const close = Math.min(toMin(shop.close), toMin(own.close));
    return open < close ? { open, close } : null;
  }
  function startsFor(barber, date, minutes) {
    const h = effectiveHours(barber, date);
    if (!h) return [];
    const isToday = date === todayStr();
    const earliest = nowMinutes() + CONFIG.leadMinutes;
    const out = [];
    for (let t = h.open; t + minutes <= h.close; t += CONFIG.startStepMinutes) {
      if (isToday && t < earliest) continue;
      out.push(t);
    }
    return out;
  }

  // ---- kayıtlar (localStorage) ----
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) ?? []; } catch { return []; } };
  const save = (list) => { try { localStorage.setItem(STORE, JSON.stringify(list)); } catch {} };

  // Takvim boş görünmesin: her ustanın günlerinde sabit (rastgele olmayan) bazı saatler dolu gösterilir.
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const fakeBusy = (barberId, date, time) => hash(barberId + date + time) % 100 < 28;

  function takenSet(barberId, date) {
    const taken = new Set();
    for (const a of load()) {
      if (a.barber_id !== barberId || a.date !== date) continue;
      for (let m = toMin(a.time); m < toMin(a.time) + a.minutes; m += CONFIG.gridMinutes) taken.add(fmt(m));
    }
    return taken;
  }
  function isFree(barberId, date, start, minutes) {
    const taken = takenSet(barberId, date);
    for (let m = start; m < start + minutes; m += CONFIG.gridMinutes) {
      if (taken.has(fmt(m))) return false;
    }
    // Sahte doluluk sadece başlangıç saatine bakar (30 dk adımla), süreyi bozmaz.
    return !fakeBusy(barberId, date, fmt(start));
  }
  function freeSlots(date, service, barberId) {
    const list = barberId === "any" ? SETTINGS.barbers : SETTINGS.barbers.filter((b) => b.id === barberId);
    const free = new Set();
    for (const b of list) {
      for (const t of startsFor(b, date, service.minutes)) if (isFree(b.id, date, t, service.minutes)) free.add(t);
    }
    return [...free].sort((a, b) => a - b).map(fmt);
  }

  const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const makeCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => CODE_ALPHABET[b % 32]).join("");

  // ---- uçlar ----
  const reply = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8" } });

  function config_() {
    const barbers = SETTINGS.barbers.filter((b) => b.active);
    return reply({
      ...CONFIG,
      hours: SETTINGS.hours,
      services: SETTINGS.services.filter((s) => s.active),
      barbers: barbers.map(({ id, name, title, years, tags, photo }) => ({ id, name, title, years, tags, photo })),
      bookingOpen: true,
    });
  }

  function slots(url) {
    const p = new URL(url, location.href).searchParams;
    const date = p.get("date");
    const service = SETTINGS.services.find((s) => s.id === p.get("service") && s.active);
    const b = p.get("barber");
    const barber = b === "any" ? "any" : SETTINGS.barbers.find((x) => x.id === b && x.active)?.id;
    if (!validDate(date) || !service || !barber) return reply({ error: "Geçersiz istek" }, 400);
    return reply({ slots: freeSlots(date, service, barber) });
  }

  function book(body) {
    const name = cleanName(body.name);
    const phone = normalizePhone(body.phone);
    const service = SETTINGS.services.find((s) => s.id === body.service && s.active);
    const wantAny = body.barber === "any";
    const wantBarber = SETTINGS.barbers.find((b) => b.id === body.barber && b.active);
    const { date, time } = body;
    if (!name) return reply({ error: "Ad soyad geçersiz. Sadece harf kullanın." }, 400);
    if (!phone) return reply({ error: "Telefon numarası 05XX XXX XX XX biçiminde olmalı." }, 400);
    if (!service || (!wantAny && !wantBarber) || !validDate(date) || typeof time !== "string" || !/^\d{2}:\d{2}$/.test(time))
      return reply({ error: "Geçersiz istek" }, 400);

    const list = load();
    const active = list.filter((a) => a.phone === phone && a.date >= todayStr()).length;
    if (active >= CONFIG.maxActivePerPhone)
      return reply({ error: "Bu telefonla en fazla " + CONFIG.maxActivePerPhone + " yaklaşan randevu alınabilir." }, 429);

    const start = toMin(time);
    const candidates = wantAny ? SETTINGS.barbers.filter((b) => b.active) : [wantBarber];
    let chosen = null, worked = false;
    for (const b of candidates) {
      if (!startsFor(b, date, service.minutes).includes(start)) continue;
      worked = true;
      if (isFree(b.id, date, start, service.minutes)) { chosen = b; break; }
    }
    if (!chosen) return worked ? reply({ error: "Bu saat dolu" }, 409) : reply({ error: "Bu saat seçilemez" }, 400);

    const code = makeCode();
    list.push({ id: crypto.randomUUID(), barber_id: chosen.id, service_id: service.id, date, time, minutes: service.minutes, phone, code });
    save(list);
    return reply({ ok: true, code, date, time, service: service.name, barber: chosen.name }, 201);
  }

  function find(body) {
    const phone = normalizePhone(body?.phone);
    const code = String(body?.code ?? "").trim().toUpperCase();
    const row = phone && /^[A-Z2-9]{6}$/.test(code) ? load().find((a) => a.phone === phone && a.code === code) : null;
    if (!row) return { error: reply({ error: "Randevu bulunamadı. Telefon numarasını ve kodu kontrol edin." }, 404) };
    const hoursLeft = (appointmentTime(row.date, row.time) - Date.now()) / 3600000;
    let cancellable = true, reason = null;
    if (hoursLeft <= 0) { cancellable = false; reason = "Bu randevunun saati geçmiş."; }
    else if (hoursLeft < CONFIG.cancelHoursBefore) {
      cancellable = false;
      reason = "Randevuya " + CONFIG.cancelHoursBefore + " saatten az kaldı. İptal için lütfen dükkânı arayın: " + CONFIG.phone;
    }
    return { row, cancellable, reason };
  }

  const orig = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    if (typeof input !== "string" || !input.startsWith("/api/")) return orig(input, init);
    const path = input.split("?")[0];
    const method = (init?.method ?? "GET").toUpperCase();
    let body = {};
    try { body = init?.body ? JSON.parse(init.body) : {}; } catch {}
    if (path === "/api/config" && method === "GET") return config_();
    if (path === "/api/slots" && method === "GET") return slots(input);
    if (path === "/api/book" && method === "POST") return book(body);
    if (path === "/api/appointment/find" && method === "POST") {
      const r = find(body);
      if (r.error) return r.error;
      const { row } = r;
      return reply({
        appointment: {
          date: row.date, time: row.time, minutes: row.minutes,
          service: SETTINGS.services.find((s) => s.id === row.service_id)?.name ?? "Randevu",
          barber: SETTINGS.barbers.find((b) => b.id === row.barber_id)?.name ?? "Usta",
        },
        cancellable: r.cancellable, reason: r.reason,
      });
    }
    if (path === "/api/appointment/cancel" && method === "POST") {
      const r = find(body);
      if (r.error) return r.error;
      if (!r.cancellable) return reply({ error: r.reason }, 403);
      save(load().filter((a) => a.id !== r.row.id));
      return reply({ ok: true });
    }
    return reply({ error: "Bulunamadı" }, 404);
  };

  // Üstte ince "demo" şeridi
  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.textContent = "Demo sürümü: randevular gerçek değildir, sadece bu tarayıcıda saklanır.";
    document.body.prepend(bar);
  });
})();
