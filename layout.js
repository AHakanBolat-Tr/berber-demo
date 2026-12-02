// Üst bar, alt bilgi ve (telefonda) alta yapışan randevu butonu. Tüm sayfalarda ortaktır.
const NAV = [
  { href: "/berber-demo/", label: "Ana Sayfa", id: "home" },
  { href: "/berber-demo/hakkimizda", label: "Hakkımızda", id: "about" },
  { href: "/berber-demo/hizmetler", label: "Hizmetler", id: "services" },
  { href: "/berber-demo/iletisim", label: "İletişim", id: "contact" },
];

// Aynı saatleri olan günleri birleştirir: "Pzt – Cum  09:00 – 20:00"
function hoursSummary(hours) {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const key = (d) => (hours[d] ? `${hours[d].open} – ${hours[d].close}` : "Kapalı");
  const groups = [];
  for (const d of order) {
    const last = groups[groups.length - 1];
    if (last && last.key === key(d)) last.days.push(d);
    else groups.push({ key: key(d), days: [d] });
  }
  return groups.map((g) => {
    const a = DAYS_SHORT[g.days[0]];
    const b = DAYS_SHORT[g.days[g.days.length - 1]];
    return `${g.days.length > 1 ? `${a} – ${b}` : a}: ${g.key}`;
  });
}

function mountLayout(cfg, page) {
  const site = hasSite(cfg);
  const booking = hasBooking(cfg);
  document.body.classList.add("pkg-" + cfg.package);

  // ---- üst bar ----
  const nav = el("nav", { class: "nav", "aria-label": "Ana menü" });
  if (site) for (const p of NAV) nav.appendChild(el("a", { href: p.href, class: p.id === page ? "on" : "", text: p.label }));
  if (booking) nav.appendChild(el("a", { href: "/berber-demo/iptal", class: page === "cancel" ? "on" : "", text: "Randevu İptal" }));

  const right = el("div", { class: "bar-right" });
  if (booking) right.appendChild(el("a", { class: "btn sm", href: "/berber-demo/randevu", text: "Randevu Al" }));
  const menuBtn = el("button", { type: "button", class: "menu-btn", "aria-label": "Menü", "aria-expanded": "false" }, icon("menu"));
  right.appendChild(menuBtn);

  const header = el("header", { class: "top" },
    el("div", { class: "wrap bar" },
      el("a", { class: "brand", href: site ? "/berber-demo/" : "/berber-demo/randevu" }, icon("scissors"), el("span", { text: cfg.name })),
      nav,
      right
    )
  );
  menuBtn.addEventListener("click", () => {
    const open = header.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $("site-header").replaceWith(header);

  // ---- alt bilgi ----
  const col = (title, content) => {
    const d = el("details", { class: "fcol" }, el("summary", { text: title }), content);
    return d;
  };
  const links = [];
  if (site) for (const p of NAV) links.push(el("li", {}, el("a", { href: p.href, text: p.label })));
  if (booking) {
    links.push(el("li", {}, el("a", { href: "/berber-demo/randevu", text: "Randevu Al" })));
    links.push(el("li", {}, el("a", { href: "/berber-demo/iptal", text: "Randevu İptal" })));
  }
  const services = cfg.services.slice(0, 5).map((s) => el("li", {}, el("a", { href: site ? "/berber-demo/hizmetler" : "/berber-demo/randevu", text: s.name })));
  const tel = "tel:" + cfg.phone.replace(/[^\d+]/g, "");
  const contact = [
    el("li", {}, icon("pin"), el("span", { text: cfg.address })),
    el("li", {}, icon("phone"), el("a", { href: tel, text: cfg.phone })),
  ];
  if (cfg.email) contact.push(el("li", {}, icon("mail"), el("a", { href: "mailto:" + cfg.email, text: cfg.email })));
  contact.push(el("li", {}, icon("clock"), el("span", {}, ...hoursSummary(cfg.hours).flatMap((t, i) => (i ? [el("br"), t] : [t])))));

  const social = el("div", { class: "social" });
  if (cfg.instagram) social.appendChild(el("a", { href: cfg.instagram, target: "_blank", rel: "noopener", "aria-label": "Instagram" }, icon("instagram")));
  if (cfg.website) social.appendChild(el("a", { href: cfg.website, target: "_blank", rel: "noopener", "aria-label": "Web sitesi" }, icon("globe")));

  const footer = el("footer", {},
    el("div", { class: "wrap" },
      el("div", { class: "footer-grid" },
        el("div", { class: "fbrand" },
          el("a", { class: "brand", href: site ? "/berber-demo/" : "/berber-demo/randevu" }, icon("scissors"), el("span", { text: cfg.name })),
          el("p", { text: cfg.tagline }),
          social
        ),
        col("Sayfalar", el("ul", {}, ...links)),
        col("Hizmetler", el("ul", {}, ...services)),
        col("İletişim", el("ul", {}, ...contact))
      ),
      el("div", { class: "footer-bottom" },
        el("span", { text: `© ${new Date().getFullYear()} ${cfg.name}. Tüm hakları saklıdır.` }),
        el("span", { class: "credit", text: "BolatSoftware tarafından yapılmıştır" })
      )
    )
  );
  $("site-footer").replaceWith(footer);

  // Masaüstünde sütunlar hep açık, telefonda "çekmece" gibi açılıp kapanır.
  const mq = matchMedia("(min-width: 880px)");
  const sync = () => footer.querySelectorAll(".fcol").forEach((d) => (d.open = mq.matches));
  sync();
  mq.addEventListener("change", sync);

  // Telefonda alta yapışan randevu butonu
  if (booking && page !== "booking" && page !== "cancel") {
    document.body.classList.add("has-sticky");
    document.body.appendChild(el("a", { class: "btn sticky-cta", href: "/berber-demo/randevu", text: "Randevu Al" }));
  }
}
