// Tanıtım sayfaları: ana sayfa, hakkımızda, hizmetler, iletişim
async function init() {
  const cfg = await loadConfig();
  // Sadece randevu paketinde tanıtım sayfaları yoktur.
  if (cfg.package === "randevu") return location.replace("/berber-demo/randevu");

  const page = document.body.dataset.page;
  mountLayout(cfg, page);
  fillCommon(cfg);
  const titles = { home: cfg.tagline, about: "Hakkımızda", services: "Hizmetler", contact: "İletişim" };
  document.title = `${cfg.name} · ${titles[page]}`;
  ({ home, about, services, contact })[page](cfg);
}

function stats(cfg) {
  for (const h of cfg.highlights ?? []) {
    $("stats").appendChild(el("li", {}, el("strong", { text: h.value }), el("span", { text: h.label })));
  }
}

function story(cfg) {
  $("story-1").textContent = cfg.story[0] ?? "";
  $("story-2").textContent = cfg.story[1] ?? "";
  $("about-img").src = cfg.images.about;
}

function renderServices(cfg, list) {
  for (const s of list) {
    $("service-list").appendChild(
      el("article", { class: "card" },
        el("div", { class: "bubble" }, icon(s.icon)),
        el("h3", { text: s.name }),
        el("div", { class: "meta" }, el("span", { text: fmtDuration(s.minutes) }), el("strong", { text: tl(s.price) }))
      )
    );
  }
}

function renderTeam(cfg, list) {
  for (const b of list) {
    const avatar = b.photo
      ? el("img", { src: b.photo, alt: b.name, width: "112", height: "112", loading: "lazy", referrerpolicy: "no-referrer" })
      : el("div", { class: "initials", text: initials(b.name), "aria-hidden": "true" });
    const card = el("article", { class: "member" },
      avatar,
      el("h3", { text: b.name }),
      el("span", { class: "role", text: b.title }),
      el("span", { class: "years", text: b.years ? `${b.years} yıllık tecrübe` : "" }),
      el("div", { class: "tags" }, ...(b.tags ?? []).map((t) => el("span", { class: "tag", text: t })))
    );
    if (hasBooking(cfg)) {
      card.appendChild(el("a", { class: "btn ghost sm", href: "/berber-demo/randevu?usta=" + encodeURIComponent(b.id), text: "Randevu al" }));
    }
    $("team").appendChild(card);
  }
}

function renderQuotes(cfg) {
  for (const q of cfg.testimonials ?? []) {
    const stars = el("div", { class: "stars", "aria-label": "5 yıldız" });
    for (let i = 0; i < 5; i++) stars.appendChild(icon("star"));
    $("quotes").appendChild(
      el("figure", { class: "quote" },
        stars,
        el("p", { text: q.text }),
        el("div", { class: "who" },
          el("img", { src: q.photo, alt: "", width: "42", height: "42", loading: "lazy", referrerpolicy: "no-referrer" }),
          el("span", { text: q.name })
        )
      )
    );
  }
}

function home(cfg) {
  $("hero-img").src = cfg.images.hero;
  $("hero-kicker").textContent = cfg.hero.kicker;
  $("hero-title").textContent = cfg.hero.title;
  $("hero-accent").textContent = cfg.hero.accent;
  $("hero-text").textContent = cfg.hero.text;
  story(cfg);
  stats(cfg);
  renderServices(cfg, cfg.services.slice(0, 4));

  const works = [
    [cfg.images.work1, "Saç Kesimi", "Profesyonel dokunuş"],
    [cfg.images.about, "Sakal Bakımı", "Makas ve ustura"],
    [cfg.images.work2, "Özel Seçim", "Premium ürünler"],
  ];
  for (const [src, title, sub] of works) {
    $("work").appendChild(
      el("figure", {},
        el("img", { src, alt: title, width: "900", height: "600", loading: "lazy" }),
        el("figcaption", {}, el("span", { text: sub }), el("b", { text: title }))
      )
    );
  }
  renderTeam(cfg, cfg.barbers.slice(0, 4));
  renderQuotes(cfg);
}

function about(cfg) {
  $("since-line").textContent = `${cfg.since}'den beri mahallemizin berberi.`;
  story(cfg);
  stats(cfg);
  cfg.values.forEach((v, i) =>
    $("values").appendChild(
      el("div", { class: "value" }, el("div", { class: "num-lg", text: `0${i + 1}` }), el("h3", { text: v.title }), el("p", { text: v.text }))
    )
  );
  renderTeam(cfg, cfg.barbers);
}

function services(cfg) {
  renderServices(cfg, cfg.services);
}

function contact(cfg) {
  $("address").textContent = cfg.address;
  $("link-map").href = cfg.mapUrl;
  if (cfg.email) {
    $("email").textContent = cfg.email;
    $("email").href = "mailto:" + cfg.email;
  } else {
    $("email-card").hidden = true;
  }
  if (cfg.instagram) { $("link-ig").href = cfg.instagram; $("link-ig").hidden = false; }
  if (cfg.website) { $("link-web").href = cfg.website; $("link-web").hidden = false; }
  if (!cfg.instagram && !cfg.website) $("social-card").hidden = true;

  const now = istNow();
  const today = now.getUTCDay();
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const h = cfg.hours[d];
    $("hours-list").appendChild(
      el("li", { class: d === today ? "today" : "" },
        el("span", { text: DAYS_LONG[d] }),
        el("span", { text: h ? `${h.open} – ${h.close}` : "Kapalı" })
      )
    );
  }
  const h = cfg.hours[today];
  const mins = now.getUTCHours() * 60 + now.getUTCMinutes();
  const toMin = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3));
  const open = !!h && mins >= toMin(h.open) && mins < toMin(h.close);
  $("open-badge").textContent = open ? "Şu an açık" : "Şu an kapalı";
  $("open-badge").classList.add(open ? "open" : "closed");
}

init();
