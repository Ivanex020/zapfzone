// ZAPFZONE Website · static page generator
// Usage: node tools/build.mjs   (writes the HTML pages, sitemap.xml and robots.txt into the repository root)
// Pages are plain static HTML, so GitHub Pages serves them without any build step.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import de from "./content/de.mjs";
import en from "./content/en.mjs";
import uk from "./content/uk.mjs";
import ru from "./content/ru.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = "https://ivanex020.github.io";
const BASE = "/zapfzone/";
const APP = "https://ivanex020.github.io/zapfzone-app/";
const LANGS = [de, en, uk, ru];
const V = "20261220"; // cache-busting for CSS/JS
const PAGES = [
  ["home", ""], ["about", "ueber-uns/"], ["concept", "konzept/"], ["range", "sortiment/"], ["app", "app/"],
  ["zclub", "z-club/"], ["zfinder", "z-finder/"], ["location", "standort/"], ["contact", "kontakt/"],
  ["imprint", "impressum/"], ["privacy", "datenschutz/"],
];
const NAV = ["about", "concept", "range", "app", "zclub", "zfinder", "location", "contact"];
const SLUG = Object.fromEntries(PAGES);

const pre = (L) => (L.code === "de" ? "" : L.code + "/");
const url = (L, page) => BASE + pre(L) + SLUG[page];
const abs = (L, page) => ORIGIN + url(L, page);
const A = (p) => BASE + "assets/" + p;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- icons (original, simple line icons) ---------- */
const P = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  drop: '<path d="M12 2.5S5 10 5 14.5a7 7 0 0 0 14 0C19 10 12 2.5 12 2.5z"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10.5 3 8 3.5 7 8 12 8zM12 8s1.5-5 4-4.5S17 8 12 8z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  party: '<path d="M4 20 9 7l8 8zM14 4l1 2M19 9l2-1M17 4l-1 3"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  compare: '<path d="M8 4v16M16 4v16M4 8h8M12 16h8"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  handshake: '<path d="m3 12 4-4 4 2 4-3 6 5M7 8v6l4 4 2-2M13 16l2 2 4-4"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  kiosk: '<path d="M3 9h18l-2-5H5zM4 9v11h16V9M9 20v-6h6v6"/>',
  bag: '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  package: '<path d="M4 7h16v13H4zM2 4h20v3H2zM10 11h4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
};
const I = (n, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
const ARW = I("arrow");

/* ---------- shared bits ---------- */
const btnOpen = (L, cls = "btn btn-p") => `<a class="${cls}" href="${APP}" data-app rel="noopener">${esc(L.ui.open)} ${I("ext")}</a>`;
const btnDiscover = (L, cls = "btn btn-g") => `<a class="${cls}" href="${url(L, "app")}">${esc(L.ui.discover)} ${ARW}</a>`;
const qr = (L) => `<div class="qr"><img src="${A("img/qr-app.svg")}" width="112" height="112" alt="QR-Code: ${esc(L.ui.open)}" loading="lazy"><div><b>${esc(L.ui.qr_t)}</b><span>${esc(L.ui.qr_p)}</span></div></div>`;
const phone = (L, screen, alt, eager = false) => `<div class="phone"><img src="${A(`app/${L.code}/${screen}.webp`)}" width="540" height="1169" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></div>`;
const hd = (eyebrow, h, p, extra = "", cls = "") => cls.includes("split")
  ? `<div class="sec-hd ${cls} rv"><div class="stack"><span class="eyebrow">${esc(eyebrow)}</span><h2 class="d2">${h}</h2></div><div class="stack">${p ? `<p class="lead">${p}</p>` : ""}${extra}</div></div>`
  : `<div class="sec-hd ${cls} rv"><span class="eyebrow">${esc(eyebrow)}</span><h2 class="d2">${h}</h2>${p ? `<p class="lead">${p}</p>` : ""}${extra}</div>`;
const CATS = ["getraenke", "bier", "energy", "soft", "suess", "snacks", "international"];
const catCard = (L, k, i, lg = false) => `<a class="cat${lg ? " cat-lg" : ""} rv" style="--d:${(i % 4) * 0.07}s" href="${url(L, "range")}#${k}"><img src="${A(`img/cat-${k}.webp`)}" width="640" height="800" alt="" loading="lazy" decoding="async"><div class="cat-t"><h3>${esc(L.range.cats[k][0])}</h3><p>${esc(L.range.cats[k][1])}</p></div></a>`;
const SVCS = [["kiosk", "kiosk"], ["app", "phone"], ["onlineShop", "bag"], ["pickup", "box"], ["delivery", "truck"], ["shipping", "package"]];
const node = (L, k, ic) => `<div class="node rv"><span class="ico">${I(ic)}</span><div><h3>${esc(L.concept.nodes[k][0])}</h3><p>${esc(L.concept.nodes[k][1])}</p><span class="badge planned" data-svc="${k}">${esc(L.ui.st_planned)}</span></div></div>`;

function appBand(L) {
  return `<section class="sec-sm" data-appband><div class="wrap"><div class="band rv-s"><div class="band-g">
<div class="stack"><span class="eyebrow">${esc(L.home.ap_e)}</span><h2 class="d3">${esc(L.footer.cta_t)}</h2><p class="lead">${esc(L.footer.cta_p)}</p>
<div class="btns">${btnOpen(L)}${btnDiscover(L)}</div>${qr(L)}</div>
<div class="floaty">${phone(L, "home", L.app.screens.home[0])}</div>
</div></div></div></section>`;
}

/* ---------- layout ---------- */
function head(L, page, extraHead = "") {
  const m = L.meta[page];
  const alts = page === "notfound" ? "" : LANGS.map((x) => `<link rel="alternate" hreflang="${x.code}" href="${abs(x, page)}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${abs(de, page)}">`;
  const canon = page === "notfound" ? "" : `<link rel="canonical" href="${abs(L, page)}">`;
  const ld = page === "home" ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": ORIGIN + BASE + "#org", name: "ZAPFZONE", slogan: "Mitnehmen und genießen", url: ORIGIN + BASE, logo: ORIGIN + A("img/logo-900.webp"), areaServed: "Braunschweig" },
    { "@type": "WebSite", name: "ZAPFZONE", url: ORIGIN + BASE, inLanguage: ["de", "en", "uk", "ru"], publisher: { "@id": ORIGIN + BASE + "#org" } },
    { "@type": "WebApplication", name: "ZAPFZONE App", url: APP, applicationCategory: "ShoppingApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
  ] })}</script>` : "";
  return `<!DOCTYPE html>
<html lang="${L.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(m.t)}</title>
<meta name="description" content="${esc(m.d)}">
${page === "notfound" ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index,follow,max-image-preview:large">'}
${canon}${alts}
<meta name="theme-color" content="#09080D">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ZAPFZONE">
<meta property="og:title" content="${esc(m.t)}">
<meta property="og:description" content="${esc(m.d)}">
${page === "notfound" ? "" : `<meta property="og:url" content="${abs(L, page)}">`}
<meta property="og:image" content="${ORIGIN + A("img/og-image.jpg")}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="ZAPFZONE – Mitnehmen und genießen">
<meta property="og:locale" content="${L.locale}">${LANGS.filter((x) => x !== L).map((x) => `<meta property="og:locale:alternate" content="${x.locale}">`).join("")}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${BASE}favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="${A("icons/favicon-32.png")}">
<link rel="apple-touch-icon" href="${A("icons/apple-touch-icon.png")}">
<link rel="manifest" href="${BASE}site.webmanifest">
<link rel="preload" href="${A(`fonts/${L.code === "uk" || L.code === "ru" ? "manrope-cyrillic" : "space-grotesk-latin"}.woff2`)}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A("css/site.css")}?v=${V}">
<script>document.documentElement.classList.add("js")</script>
<script src="${BASE}config.js?v=${V}" defer></script>
<script src="${BASE}zz-shared.js?v=${V}" defer></script>
<script src="${A("js/site.js")}?v=${V}" defer></script>
${extraHead}${ld}
</head>`;
}

function header(L, page) {
  const links = NAV.map((k) => `<a href="${url(L, k)}"${k === page ? ' aria-current="page"' : ""}>${esc(L.nav[k])}</a>`).join("");
  const target = page === "notfound" ? "home" : page;
  const langs = LANGS.map((x) => `<li><a href="${url(x, target)}" hreflang="${x.code}" lang="${x.code}" data-setlang="${x.code}"${x === L ? ' aria-current="true"' : ""}>${esc(x.name)}<span>${x.short}</span></a></li>`).join("");
  const mlinks = ["home", ...NAV].map((k) => `<a class="ml" href="${url(L, k)}"${k === page ? ' aria-current="page"' : ""}>${esc(L.nav[k])}</a>`).join("");
  const mlangs = LANGS.map((x) => `<a href="${url(x, target)}" hreflang="${x.code}" lang="${x.code}" data-setlang="${x.code}"${x === L ? ' aria-current="true"' : ""}>${x.short}</a>`).join("");
  return `<body>
<a class="skip" href="#main">${esc(L.ui.skip)}</a>
<header class="hdr"><div class="wrap hdr-in">
<a class="brand" href="${url(L, "home")}" aria-label="ZAPFZONE – ${esc(L.nav.home)}"><img src="${A("img/logo-480.webp")}" width="480" height="137" alt="ZAPFZONE"></a>
<nav class="nav" aria-label="${esc(L.nav.home)}">${links}</nav>
<div class="hdr-cta">
<div class="lang"><button type="button" aria-haspopup="true" aria-expanded="false" aria-label="${esc(L.ui.language)}: ${esc(L.name)}">${I("lang")}${L.short}</button><ul>${langs}</ul></div>
${btnOpen(L, "btn btn-p btn-sm")}
<button class="burger" type="button" aria-expanded="false" aria-controls="mnav" aria-label="${esc(L.ui.menu)}"><i></i><i></i><i></i></button>
</div></div></header>
<div class="mnav" id="mnav" aria-hidden="true">${mlinks}<div class="btns">${btnOpen(L)}${btnDiscover(L)}</div><div class="mlangs">${mlangs}</div></div>
`;
}

function footer(L, cta = true) {
  const col = (h, keys) => `<div><h4>${esc(h)}</h4><ul>${keys.map((k) => `<li><a href="${url(L, k)}">${esc(L.nav[k])}</a></li>`).join("")}</ul></div>`;
  return `<footer class="ftr"><div class="wrap">
${cta ? `<div class="ftr-cta rv"><div class="stack"><h2 class="d3">${esc(L.footer.cta_t)}</h2><p class="lead">${esc(L.footer.cta_p)}</p><div class="btns">${btnOpen(L)}${btnDiscover(L)}</div></div>${qr(L)}</div>` : ""}
<div class="ftr-top">
<div><img class="ftr-logo" src="${A("img/logo-480.webp")}" width="480" height="137" alt="ZAPFZONE" loading="lazy"><p class="muted" style="font-size:15px;max-width:34ch">${esc(L.footer.claim)}</p></div>
${col(L.footer.h_brand, ["home", "about", "concept", "range"])}
${col(L.footer.h_app, ["app", "zclub", "zfinder"])}
<div><h4>${esc(L.footer.h_info)}</h4><ul>${["location", "contact", "imprint", "privacy"].map((k) => `<li><a href="${url(L, k)}">${esc(L.nav[k])}</a></li>`).join("")}<li><a href="${APP}" data-app rel="noopener">${esc(L.ui.open)} ↗</a></li></ul></div>
</div>
<div class="ftr-bot"><span>© ${new Date().getFullYear()} ZAPFZONE · Braunschweig · ${esc(L.ui.rights)}</span><span>${esc(L.ui.age)}</span></div>
</div></footer>
<script type="application/json" id="zz-t">${JSON.stringify(L.ui).replace(/</g, "\\u003c")}</script>
</body>
</html>
`;
}

function phero(L, page, e, h, lead, extra = "", right = "", cls = "") {
  return `<section class="phero ${right ? "ph-split" : ""} ${cls}"><div class="wrap">
<div class="stack"><nav class="crumbs rv" aria-label="Breadcrumb"><a href="${url(L, "home")}">${esc(L.ui.home_crumb)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(L.nav[page])}</span></nav>
<span class="eyebrow rv">${esc(e)}</span><h1 class="d1 rv">${esc(h)}</h1><p class="lead rv">${lead}</p>${extra}</div>
${right}</div></section>`;
}

/* ---------- pages ---------- */
const R = {
  home(L) {
    const H = L.home;
    return `<main id="main">
<section class="hero"><div class="hero-grid" aria-hidden="true"></div>
<div class="wrap hero-c">
<span class="eyebrow in-1">${esc(H.eyebrow)}</span>
<img class="hero-logo in-1" src="${A("img/logo-900.webp")}" width="900" height="257" alt="ZAPFZONE" fetchpriority="high">
<h1 class="caps in-2">${esc(H.h1)}</h1>
<p class="lead in-3">${esc(H.lead)}</p>
<div class="btns in-4">${btnDiscover(L, "btn btn-p")}${btnOpen(L, "btn btn-g")}</div>
</div>
<div class="hero-stage in-5"><picture><source type="image/webp" srcset="${A("img/hero-768.webp")} 768w, ${A("img/hero-1200.webp")} 1200w, ${A("img/hero-1920.webp")} 1920w" sizes="(max-width:900px) 170vw, 1500px"><img src="${A("img/hero-1200.webp")}" width="1920" height="1080" alt="" decoding="async"></picture>
<div class="hero-chips" aria-hidden="true">${H.chips.map((c) => `<span class="chip"><i></i>${esc(c)}</span>`).join("")}</div></div>
<span class="scroll-hint" aria-hidden="true"></span>
</section>

<div class="marquee" aria-hidden="true"><div class="marquee-t">${[...H.marquee, ...H.marquee].map((m) => `<span>${esc(m)}</span>`).join("")}</div></div>

<section class="sec" id="zz-news" hidden><div class="wrap">${hd(H.news_e, esc(H.news_h), "")}<div class="grid g3 news-g"></div></div></section>

<section class="sec"><div class="orb a" style="left:-200px;top:0" aria-hidden="true"></div><div class="wrap">
${hd(H.is_e, esc(H.is_h), esc(H.is_p), `<p><a class="link" href="${url(L, "about")}">${esc(L.ui.more)} ${ARW}</a></p>`)}
<div class="grid g3">${H.pillars.map(([ic, t, p], i) => `<div class="card lift rv" style="--d:${i * 0.08}s"><span class="ico">${I(ic)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap">
${hd(H.co_e, esc(H.co_h), esc(H.co_p), `<p><a class="link" href="${url(L, "concept")}">${esc(L.ui.more)} ${ARW}</a></p>`, "split")}
<div class="grid g3">${SVCS.map(([k, ic], i) => `<div class="card rv" style="--d:${(i % 3) * 0.07}s"><span class="ico">${I(ic)}</span><h3>${esc(L.concept.nodes[k][0])}</h3><p>${esc(L.concept.nodes[k][1])}</p><p style="margin-top:16px"><span class="badge planned" data-svc="${k}">${esc(L.ui.st_planned)}</span></p></div>`).join("")}</div>
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap">
${hd(H.ra_e, esc(H.ra_h), esc(H.ra_p), `<div class="btns"><a class="btn btn-g btn-sm" href="${url(L, "range")}">${esc(L.nav.range)} ${ARW}</a>${btnOpen(L, "btn btn-p btn-sm")}</div>`, "split")}
<div class="cats">${CATS.map((k, i) => catCard(L, k, i)).join("")}<a class="cat cat-cta rv" href="${APP}" data-app rel="noopener"><span class="ico">${I("bag")}</span><div><h3>${esc(L.range.cta_h)}</h3><p>${esc(L.range.cta_p)}</p></div><span class="btn btn-w btn-sm">${esc(L.ui.open)} ${I("ext")}</span></a></div>
</div></section>

<section class="sec" style="overflow:hidden"><div class="orb b" style="right:-150px;top:10%" aria-hidden="true"></div><div class="wrap split">
<div class="stack rv"><span class="eyebrow">${esc(H.ap_e)}</span><h2 class="d2">${esc(H.ap_h)}</h2><p class="lead">${esc(H.ap_p)}</p>
<ul class="ticks">${H.ap_ticks.map(([b, t]) => `<li><span><b>${esc(b)}</b> – ${esc(t)}</span></li>`).join("")}</ul>
<div class="btns" style="margin-top:28px">${btnOpen(L)}<a class="btn btn-g" href="${url(L, "app")}">${esc(L.ui.start)} ${ARW}</a></div>
<div style="margin-top:24px">${qr(L)}</div></div>
<div class="phones rv-s">${phone(L, "shop", L.app.screens.shop[0])}${phone(L, "home", L.app.screens.home[0])}${phone(L, "club", L.app.screens.club[0])}</div>
</div></section>

<section class="sec"><div class="wrap">
${hd(H.zc_e, esc(H.zc_h), esc(H.zc_p), `<div class="btns"><a class="btn btn-g btn-sm" href="${url(L, "zclub")}">${esc(L.nav.zclub)} ${ARW}</a>${btnOpen(L, "btn btn-p btn-sm")}</div>`, "split")}
<div class="tiers">${L.zclub.tiers.map(([n, s, p], i) => `<div class="tier t-${["bronze", "silver", "gold", "vip"][i]} rv" style="--d:${i * 0.08}s"><div><span class="tl">${esc(s)}</span><h3>${esc(n)}</h3></div><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap split rev">
<div class="stack rv"><span class="eyebrow">${esc(H.zf_e)}</span><h2 class="d2">${esc(H.zf_h)}</h2><p class="lead">${esc(H.zf_p)}</p>
<div class="btns" style="margin-top:10px">${btnOpen(L)}<a class="btn btn-g" href="${url(L, "zfinder")}">${esc(L.ui.more)} ${ARW}</a></div></div>
<div class="rv-s" style="display:flex;justify-content:center">${chat(L)}</div>
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap">
${hd(H.lo_e, esc(H.lo_h), "", "", "split")}
<div class="loc">${mapBox(L)}<div class="info">
<div class="card"><p class="lead" data-if-no-addr>${esc(H.lo_p)}</p><p class="lead" data-if-addr hidden>${esc(H.lo_p_addr)}</p><p data-if-addr hidden style="font-size:20px;margin-top:10px" data-addr></p>
<div class="btns" style="margin-top:22px"><a class="btn btn-g btn-sm" href="${url(L, "location")}">${esc(L.nav.location)} ${ARW}</a></div></div>
</div></div>
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap">
<div class="band rv-s"><div class="band-g"><div class="stack"><span class="eyebrow">${esc(H.ko_e)}</span><h2 class="d2">${esc(H.ko_h)}</h2><p class="lead">${esc(H.ko_p)}</p><div class="btns"><a class="btn btn-w" href="${url(L, "contact")}">${esc(L.nav.contact)} ${ARW}</a></div></div>
<div class="topics">${L.contact.topics.map(([ic, t, p]) => `<div class="topic" style="background:rgba(9,8,13,.45)"><span class="ico">${I(ic)}</span><div><h3>${esc(t)}</h3><p>${esc(p)}</p></div></div>`).join("")}</div></div></div>
</div></section>
</main>`;
  },

  about(L) {
    const X = L.about;
    return `<main id="main">
${phero(L, "about", X.e, X.h, esc(X.lead))}
<section class="sec-sm" style="padding-top:0"><div class="wrap split">
<div class="stack rv"><h2 class="d3">${esc(X.what_h)}</h2>${X.what_p.map((p) => `<p class="lead">${esc(p)}</p>`).join("")}</div>
<div class="stack rv" style="--d:.1s"><h2 class="d3">${esc(X.idea_h)}</h2><p class="lead">${esc(X.idea_p)}</p></div>
</div></section>
<section class="sec"><div class="orb a" style="right:-200px;top:0" aria-hidden="true"></div><div class="wrap">
${hd(X.phil_e, esc(X.phil_h), "")}
<div class="grid g4">${X.phil.map(([t, p], i) => `<div class="card lift rv" style="--d:${i * 0.07}s"><span class="num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
${hd(X.dual_e, esc(X.dual_h), esc(X.dual_p))}
<div class="grid g2">
<div class="cat cat-lg rv"><img src="${A("img/cat-bier.webp")}" width="640" height="800" alt="" loading="lazy"><div class="cat-t"><span class="ico">${I("kiosk")}</span><h3 style="margin-top:14px">${esc(X.dual_k)}</h3><p>${esc(X.dual_k_p)}</p></div></div>
<div class="card rv" style="--d:.1s;display:flex;flex-direction:column;justify-content:space-between;gap:30px;min-height:520px"><div><span class="ico">${I("phone")}</span><h3>${esc(X.dual_d)}</h3><p>${esc(X.dual_d_p)}</p></div><div style="display:flex;justify-content:center">${phone(L, "home", L.app.screens.home[0])}</div></div>
</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
${hd(X.adv_e, esc(X.adv_h), "")}
<div class="grid g4">${X.adv.map(([t, p], i) => `<div class="card rv" style="--d:${i * 0.07}s"><span class="ico">${I(["grid", "phone", "star", "pin"][i])}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>
${appBand(L)}
</main>`;
  },

  concept(L) {
    const X = L.concept;
    return `<main id="main">
${phero(L, "concept", X.e, X.h, esc(X.lead))}
<section class="sec-sm" style="padding-top:0"><div class="wrap">
<h2 class="vh">${esc(X.hub_h)}</h2>
<div class="hub">
<div class="hub-col">${node(L, "kiosk", "kiosk")}${node(L, "onlineShop", "bag")}${node(L, "pickup", "box")}</div>
<div class="hub-core rv-s"><img src="${A("img/logo-480.webp")}" width="480" height="137" alt="ZAPFZONE" loading="lazy"></div>
<div class="hub-col">${node(L, "app", "phone")}${node(L, "delivery", "truck")}${node(L, "shipping", "package")}</div>
</div>
<p class="note rv" style="margin-top:40px">${X.honest}</p>
</div></section>
<section class="sec"><div class="wrap">
${hd(X.how_e, esc(X.how_h), "")}
<div class="steps">${X.steps.map(([t, p], i) => `<div class="step rv" style="--d:${i * 0.08}s"><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split">
<div class="stack rv"><span class="eyebrow">${esc(X.future_e)}</span><h2 class="d2">${esc(X.future_h)}</h2><p class="lead">${esc(X.future_p)}</p></div>
<div class="rv-s"><img src="${A("img/hero-1200.webp")}" width="1200" height="675" alt="" loading="lazy" style="border-radius:var(--r2);box-shadow:inset 0 0 0 1px var(--line)"></div>
</div></section>
${appBand(L)}
</main>`;
  },

  range(L) {
    const X = L.range;
    return `<main id="main">
${phero(L, "range", X.e, X.h, esc(X.lead), `<div class="btns rv">${btnOpen(L)}</div>`)}
<section class="sec-sm" style="padding-top:0"><div class="wrap" style="display:grid;gap:clamp(60px,8vw,110px)">
${CATS.map((k, i) => `<article class="split${i % 2 ? " rev" : ""}" id="${k}">
<div class="cat cat-lg rv-s" style="min-height:clamp(380px,50vw,620px)"><img src="${A(`img/cat-${k}.webp`)}" width="640" height="800" alt="" loading="lazy" decoding="async"></div>
<div class="stack rv"><span class="num">0${i + 1} / 07</span><h2 class="d2">${esc(X.cats[k][0])}</h2><p class="lead">${esc(X.cats[k][1])}</p><div class="btns"><a class="btn btn-g btn-sm" href="${APP}" data-app rel="noopener">${esc(L.ui.open)} ${I("ext")}</a></div></div>
</article>`).join("")}
<p class="muted rv" style="font-size:14px;text-align:center">${esc(X.note)}</p>
<p class="note rv">${esc(X.resp)}</p>
</div></section>
<section class="sec-sm"><div class="wrap"><div class="band rv-s"><div class="band-g"><div class="stack"><h2 class="d2">${esc(X.cta_h)}</h2><p class="lead">${esc(X.cta_p)}</p><div class="btns">${btnOpen(L)}</div>${qr(L)}</div><div class="floaty">${phone(L, "shop", L.app.screens.shop[0])}</div></div></div></div></section>
</main>`;
  },

  app(L) {
    const X = L.app;
    const order = ["home", "shop", "club", "finder", "activities", "cart"];
    return `<main id="main">
${phero(L, "app", X.e, X.h, esc(X.lead), `<div class="btns rv">${btnOpen(L)}<a class="btn btn-g" href="#tour">${esc(L.ui.discover)} ${ARW}</a></div><div class="rv" style="margin-top:10px">${qr(L)}</div>`, `<div class="phones rv-s">${phone(L, "club", X.screens.club[0])}${phone(L, "home", X.screens.home[0], true)}${phone(L, "finder", X.screens.finder[0])}</div>`)}
<section class="sec-sm"><div class="wrap">
${hd(X.why_e, esc(X.why_h), "")}
<div class="grid g4">${X.why.map(([ic, t, p], i) => `<div class="card lift rv" style="--d:${i * 0.07}s"><span class="ico">${I(ic)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>
<section class="sec" id="tour"><div class="wrap">
${hd(X.tour_e, esc(X.tour_h), "", "", "c")}
<div class="tour">${order.map((k, i) => `<div class="tour-i"><div class="tour-m rv-s">${phone(L, k, X.screens[k][0])}</div><div class="stack rv"><span class="num">0${i + 1} / 06</span><h3 class="d3">${esc(X.screens[k][0])}</h3><p class="lead">${esc(X.screens[k][1])}</p><div class="btns">${btnOpen(L, "btn btn-p btn-sm")}</div></div></div>`).join("")}</div>
<p class="muted" style="text-align:center;margin-top:60px;font-size:14px">${esc(X.shots_note)}</p>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
${hd(X.install_e, esc(X.install_h), "")}
<div class="grid g2">${[X.ios, X.android].map(([t, p], i) => `<div class="card rv" style="--d:${i * 0.08}s"><span class="ico">${I("phone")}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
<div class="card rv" style="margin-top:20px"><h3 style="margin-top:0">${esc(X.stores_h)}</h3><p data-if-no-stores>${esc(X.stores_p)}</p><div class="stores" data-if-stores hidden data-stores></div></div>
</div></section>
</main>`;
  },

  zclub(L) {
    const X = L.zclub;
    return `<main id="main">
${phero(L, "zclub", X.e, X.h, esc(X.lead), `<div class="btns rv">${btnOpen(L)}</div>`, `<div class="rv-s" style="display:flex;justify-content:center">${phone(L, "club", L.app.screens.club[0], true)}</div>`)}
<section class="sec-sm"><div class="wrap">
${hd(X.tiers_e, esc(X.tiers_h), "")}
<div class="tiers">${X.tiers.map(([n, s, p], i) => `<div class="tier t-${["bronze", "silver", "gold", "vip"][i]} rv" style="--d:${i * 0.08}s"><div><span class="tl">${esc(s)}</span><h3>${esc(n)}</h3></div><p>${esc(p)}</p></div>`).join("")}</div>
<p class="muted rv" style="margin-top:22px;font-size:15px">${esc(X.tiers_note)}</p>
</div></section>
<section class="sec"><div class="wrap">
${hd(X.how_e, esc(X.how_h), "")}
<div class="steps">${X.steps.map(([t, p], i) => `<div class="step rv" style="--d:${i * 0.08}s"><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
${hd(X.pts_e, esc(X.pts_h), "")}
<div class="grid g3">${X.pts.map(([ic, t, p], i) => `<div class="card lift rv" style="--d:${i * 0.07}s"><span class="ico">${I(ic)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
<p class="note rv" style="margin-top:30px">${esc(X.fair)}</p>
</div></section>
${appBand(L)}
</main>`;
  },

  zfinder(L) {
    const X = L.zfinder;
    return `<main id="main">
${phero(L, "zfinder", X.e, X.h, esc(X.lead), `<div class="btns rv">${btnOpen(L)}</div>`, `<div class="rv-s" style="display:flex;justify-content:center">${chat(L)}</div>`)}
<section class="sec-sm"><div class="wrap">
${hd(X.can_e, esc(X.can_h), "")}
<div class="grid g3">${X.can.map(([ic, t, p], i) => `<div class="card lift rv" style="--d:${(i % 3) * 0.07}s"><span class="ico">${I(ic)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>
<section class="sec"><div class="wrap split">
<div class="stack rv"><span class="eyebrow">${esc(X.ex_e)}</span><h2 class="d2">${esc(X.ex_h)}</h2><div class="prompts" style="margin-top:10px">${X.examples.map((e) => `<span>„${esc(e)}“</span>`).join("")}</div><p class="lead" style="margin-top:24px">${esc(X.where)}</p><div class="btns" style="margin-top:20px">${btnOpen(L)}</div><p class="note" style="margin-top:24px">${esc(X.honest)}</p></div>
<div class="tour-m rv-s">${phone(L, "finder", X.e)}</div>
</div></section>
${appBand(L)}
</main>`;
  },

  location(L) {
    const X = L.location;
    return `<main id="main">
${phero(L, "location", X.e, X.h, esc(X.lead))}
<section class="sec-sm" style="padding-top:0"><div class="wrap">
<div class="loc">${mapBox(L)}
<dl class="info">
<div class="card rv"><dt>${esc(X.status_h)}</dt><dd><span class="badge soon" data-svc="kiosk">${esc(L.ui.st_soon)}</span></dd><dd class="muted" style="margin-top:10px">${esc(X.status_soon)}</dd></div>
<div class="card rv"><dt>${esc(X.addr_h)}</dt><dd data-if-addr hidden data-addr></dd><dd class="muted" data-if-no-addr>${esc(X.addr_none)}</dd><dd data-if-addr hidden style="margin-top:14px"><a class="link" href="#" data-route target="_blank" rel="noopener">${esc(X.route)} ${ARW}</a></dd></div>
<div class="card rv"><dt>${esc(X.hours_h)}</dt><dd data-if-hours hidden data-hours></dd><dd class="muted" data-if-no-hours>${esc(X.hours_none)}</dd></div>
<div class="card rv" data-if-opening hidden><dt>${esc(X.open_h)}</dt><dd data-opening></dd></div>
<div class="card rv" data-if-any-contact hidden><dt>${esc(X.contact_h)}</dt><dd data-if-email hidden><a data-email data-email-text href="#"></a></dd><dd data-if-phone hidden><a data-phone href="#"></a></dd><dd data-if-social hidden><div class="btns" data-social style="margin-top:8px"></div></dd></div>
</dl></div>
</div></section>
<section class="sec-sm"><div class="wrap"><div class="card rv" style="text-align:center;padding:50px 30px"><span class="ico" style="margin:0 auto">${I("kiosk")}</span><h2 class="d3" style="margin-top:18px">${esc(X.photos_h)}</h2><p class="lead" style="margin:12px auto 0">${esc(X.photos_p)}</p></div></div></section>
${appBand(L)}
</main>`;
  },

  contact(L) {
    const X = L.contact;
    return `<main id="main">
${phero(L, "contact", X.e, X.h, esc(X.lead))}
<section class="sec-sm" style="padding-top:0"><div class="wrap split" style="align-items:start">
<div class="topics">${X.topics.map(([ic, t, p], i) => `<div class="topic rv" style="--d:${i * 0.07}s"><span class="ico">${I(ic)}</span><div><h3>${esc(t)}</h3><p>${esc(p)}</p></div></div>`).join("")}
<div class="card rv" data-if-any-contact hidden><h3 style="margin-top:0">${esc(X.direct_h)}</h3><dl class="info" style="margin:12px 0 0">
<div data-if-email hidden><dt>${esc(X.email_l)}</dt><dd><a data-email data-email-text href="#"></a></dd></div>
<div data-if-phone hidden><dt>${esc(X.phone_l)}</dt><dd><a data-phone href="#"></a></dd></div>
<div data-if-social hidden><dt>${esc(X.social_l)}</dt><dd><div class="btns" data-social></div></dd></div></dl></div>
</div>
<div class="card rv" style="--d:.1s;padding:clamp(26px,4vw,40px)">
<div data-if-email hidden>
<h2 class="d3" style="margin-bottom:22px">${esc(X.form_h)}</h2>
<form id="contact-form" class="form" novalidate>
<div class="field"><label for="f-topic">${esc(X.f_topic)}</label><select id="f-topic" name="topic">${X.f_topics.map((t) => `<option>${esc(t)}</option>`).join("")}</select></div>
<div class="row2"><div class="field"><label for="f-name">${esc(X.f_name)}</label><input id="f-name" name="name" autocomplete="name" required maxlength="80"></div>
<div class="field"><label for="f-reply">${esc(X.f_reply)}</label><input id="f-reply" name="reply" autocomplete="email" maxlength="120"></div></div>
<div class="field"><label for="f-msg">${esc(X.f_msg)}</label><textarea id="f-msg" name="message" required maxlength="3000"></textarea></div>
<label class="check"><input type="checkbox" name="consent" required><span>${esc(X.f_consent)} <a href="${url(L, "privacy")}" style="text-decoration:underline">${esc(L.nav.privacy)}</a></span></label>
<p class="muted" style="font-size:14px">${esc(X.f_how)}</p>
<div><button class="btn btn-p" type="submit">${I("mail")} ${esc(X.f_send)}</button></div>
<p class="note" id="form-out" role="status" hidden></p>
</form></div>
<div data-if-no-email><span class="ico">${I("mail")}</span><h2 class="d3" style="margin:18px 0 12px">${esc(X.none_h)}</h2><p class="lead">${esc(X.none_p)}</p><div class="btns" style="margin-top:24px">${btnOpen(L)}</div></div>
</div>
</div></section>
</main>`;
  },

  imprint(L) {
    const X = L.imprint;
    return `<main id="main">${phero(L, "imprint", L.nav.imprint, X.h, "")}
<section class="sec-sm" style="padding-top:0"><div class="wrap"><div class="prose">
<div data-if-legal hidden><h2>${esc(X.resp)}</h2><div data-legal></div></div>
<p class="note" data-if-no-legal>${esc(X.none)}</p>
</div></div></section></main>`;
  },

  privacy(L) {
    const X = L.privacy;
    return `<main id="main">${phero(L, "privacy", L.nav.privacy, X.h, "")}
<section class="sec-sm" style="padding-top:0"><div class="wrap"><div class="prose">${X.body}<p><a href="${url(L, "imprint")}">${esc(X.resp)}</a></p></div></div></section></main>`;
  },

  notfound(L) {
    const X = L.notfound;
    return `<main id="main"><section class="phero" style="min-height:80vh;display:grid;align-items:center"><div class="wrap" style="text-align:center;justify-items:center">
<span class="eyebrow">404</span><h1 class="d1">${esc(X.h)}</h1><p class="lead">${esc(X.p)}</p><div class="btns" style="justify-content:center"><a class="btn btn-g" href="${url(L, "home")}">${esc(X.home)}</a>${btnOpen(L)}</div></div></section></main>`;
  },
};

function chat(L) {
  const X = L.zfinder;
  return `<div class="chat" role="img" aria-label="Z-FINDER">
<div class="chat-h"><span class="orbi" aria-hidden="true"></span><div><b>Z-FINDER</b><span>${esc(X.chat_sub)}</span></div></div>
<div class="msg u">${esc(X.chat_u)}</div>
<div class="msg b">${esc(X.chat_b)}</div>
<div class="msg b" style="width:max-content" aria-hidden="true"><span class="typing"><i></i><i></i><i></i></span></div>
<div class="prompts">${X.examples.slice(1, 3).map((e) => `<span>${esc(e)}</span>`).join("")}</div>
</div>`;
}
function mapBox(L) {
  const X = L.location;
  return `<div class="map rv-s" data-map><div class="map-grid" aria-hidden="true"></div><div style="position:relative"><div class="pin" aria-hidden="true"><span></span></div><h3 class="d3">${esc(X.map_none_t)}</h3><p class="muted" style="margin-top:8px">${esc(X.map_none_p)}</p></div></div>`;
}

/* ---------- write ---------- */
let count = 0;
for (const L of LANGS) {
  for (const [page] of PAGES) {
    const out = path.join(ROOT, pre(L), SLUG[page], "index.html");
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const body = R[page](L);
    fs.writeFileSync(out, head(L, page) + "\n" + header(L, page) + body + "\n" + footer(L, !body.includes("data-appband")));
    count++;
  }
}
fs.writeFileSync(path.join(ROOT, "404.html"), head(de, "notfound") + "\n" + header(de, "notfound") + R.notfound(de) + "\n" + footer(de));

const today = new Date().toISOString().slice(0, 10);
const sm = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.flatMap(([page]) => LANGS.map((L) => `<url><loc>${abs(L, page)}</loc><lastmod>${today}</lastmod>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x.code}" href="${abs(x, page)}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${abs(de, page)}"/></url>`)).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sm);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}${BASE}sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, "site.webmanifest"), JSON.stringify({ name: "ZAPFZONE", short_name: "ZAPFZONE", start_url: BASE, scope: BASE, display: "browser", background_color: "#09080D", theme_color: "#09080D", icons: [{ src: A("icons/icon-192.png"), sizes: "192x192", type: "image/png" }, { src: A("icons/icon-282.png"), sizes: "282x282", type: "image/png" }] }, null, 2));
console.log(`built ${count} pages + 404, sitemap.xml, robots.txt, site.webmanifest`);
