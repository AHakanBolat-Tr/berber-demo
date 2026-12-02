// Tüm sayfalarda ortak yardımcılar.
const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const DAYS_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const DAYS_LONG = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

const tl = (n) => n.toLocaleString("tr-TR") + " ₺";
const istNow = () => new Date(Date.now() + 3 * 3600 * 1000);
const isoDay = (d) => d.toISOString().slice(0, 10);

function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids);
  return n;
}

function icon(name, cls = "ico") {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("class", cls);
  s.setAttribute("aria-hidden", "true");
  const u = document.createElementNS(NS, "use");
  u.setAttribute("href", "/berber-demo/icons.svg#" + name);
  s.appendChild(u);
  return s;
}

function longDate(iso) {
  const d = new Date(iso + "T00:00:00Z");
  return `${DAYS_LONG[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

const initials = (name) => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toLocaleUpperCase("tr")).join("");

// 45 -> "45 dk", 60 -> "1 saat", 90 -> "1 saat 30 dk"
function fmtDuration(min) {
  if (min < 60) return `${min} dk`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} saat ${m} dk` : `${h} saat`;
}

const loadConfig = async () => (await fetch("/api/config")).json();

const hasSite = (cfg) => cfg.package === "web" || cfg.package === "tam";
const hasBooking = (cfg) => cfg.package === "randevu" || cfg.package === "tam";

// Telefon: sadece rakam, en fazla 11 hane, 05XX XXX XX XX biçiminde gösterilir.
// "+90 532..." veya "532..." yapıştırılırsa düzeltilir.
function formatPhone(raw) {
  let d = String(raw).replace(/\D/g, "");
  if (d.startsWith("90") && d.length > 11) d = d.slice(2);
  if (d.length > 0 && d[0] !== "0") d = "0" + d;
  d = d.slice(0, 11);
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).join(" ");
}
const phoneDigits = (s) => String(s).replace(/\D/g, "");
const phoneValid = (s) => /^05\d{9}$/.test(phoneDigits(s));

function setupPhoneInput(input) {
  input.setAttribute("inputmode", "numeric");
  input.setAttribute("maxlength", "14");
  input.setAttribute("placeholder", "05XX XXX XX XX");
  input.setAttribute("autocomplete", "tel");
  input.addEventListener("input", () => {
    input.value = formatPhone(input.value);
  });
}

// Ad: sadece harf, boşluk, nokta, tire ve kesme işareti.
function setupNameInput(input) {
  input.setAttribute("maxlength", "60");
  input.setAttribute("autocomplete", "name");
  input.setAttribute("autocapitalize", "words");
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^\p{L} .'’-]/gu, "").replace(/^\s+/, "").replace(/\s{2,}/g, " ");
  });
}
const nameValid = (s) => /^[\p{L}][\p{L} .'’-]{1,59}$/u.test(s.trim());

function fillCommon(cfg) {
  const tel = "tel:" + cfg.phone.replace(/[^\d+]/g, "");
  document.querySelectorAll("[data-brand]").forEach((n) => (n.textContent = cfg.name));
  document.querySelectorAll("[data-phone]").forEach((n) => { n.textContent = cfg.phone; n.href = tel; });
  document.querySelectorAll("[data-tel]").forEach((n) => (n.href = tel));
  document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
  document.body.classList.add("pkg-" + cfg.package);
}
