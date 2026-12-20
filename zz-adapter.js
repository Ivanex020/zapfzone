/* ZAPFZONE Website · Shared demo data adapter
 *
 * Reads the shared demo document written by the ZAPFZONE Control Center
 * (localStorage key "zapfzone.shared.demo.v1", same origin) and applies it to
 * the existing website (beer world, kiosk, offers, hero texts, sections).
 *
 * - Without a valid shared document NOTHING changes: the website keeps its
 *   built-in content exactly as before.
 * - The adapter never writes the shared document and never writes the
 *   website's own keys (accounts, favourites, XP, age confirmation).
 * - Demo only: no backend, no sync between devices.
 *
 * Hooks:
 *   ZZWeb.registerKiosk(KIOSK, CATLABEL, renderKiosk)  inside the kiosk script
 *   everything else runs on DOMContentLoaded and on shared-data changes
 */
(function () {
  "use strict";
  var ZS = window.ZZShared;
  var WEB_LANGS = ["de", "ua", "en"];
  var SECTIONS = ["sortiment", "gluecksrad", "finder", "stammkarte", "kiosk", "offers", "about", "challenge", "location", "contact", "quiz"];
  var params = new URLSearchParams(location.search);
  var PREVIEW = params.get("zz-preview") === "1" && window.top !== window;
  var SEEN_KEY = (ZS ? ZS.NS : "zapfzone.shared.demo.v1") + ".web.seen";
  var st = { doc: null, view: null, kiosk: null, origBeers: null, origKiosk: null, origCatLabel: null, trBackup: {}, applied: false, contact: null };

  /* preview inside the Control Center shows the draft; everywhere else the newer of draft and published data */
  function readDoc() {
    if (!ZS) return null;
    if (PREVIEW || !ZS.current) { var r = ZS.read(); return r.doc && (r.status === "ok" || r.status === "migrated") ? r.doc : null; }
    return ZS.current();
  }
  /* published data: load on start, again every 5 minutes and when the screen becomes visible (kiosk) */
  function watchLive() {
    if (!ZS || !ZS.fetchLive || PREVIEW) return;
    ZS.fetchLive();
    setInterval(function () { ZS.fetchLive(); }, 5 * 60 * 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) ZS.fetchLive(); });
  }

  function curLang() { try { return lang; } catch (e) { return "de"; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tx(o, l) { if (!o) return ""; if (typeof o === "string") return o; l = l || curLang(); return o[l] || o.de || o.en || ""; }
  function by3(o) { var r = {}; WEB_LANGS.forEach(function (l) { r[l] = esc(tx(o, l)); }); return r; }
  function hasText(o) { return !!(o && Object.keys(o).some(function (k) { return o[k]; })); }
  function color(c, fb) { return /^#[0-9a-fA-F]{3,8}$/.test(String(c || "")) ? c : fb; }
  function safeURL(u) { u = String(u || ""); return /^(blob:|https:\/\/|data:image\/|\.{0,2}\/)[^"'()<>\s]*$/.test(u) ? u : null; }
  function img(ref) { return ref ? safeURL(ZS.imageURLSync(ref)) : null; }
  function money(cents, l) { return ZS.money(cents, l === "ua" ? "uk" : (l || "de")); }
  function setTr(l, key, val) {
    var k = l + "|" + key;
    if (!(k in st.trBackup)) st.trBackup[k] = Object.prototype.hasOwnProperty.call(translations[l], key) ? translations[l][key] : undefined;
    translations[l][key] = val;
  }
  function restoreTr() {
    Object.keys(st.trBackup).forEach(function (k) { var p = k.split("|"); if (st.trBackup[k] === undefined) delete translations[p[0]][p[1]]; else translations[p[0]][p[1]] = st.trBackup[k]; });
    st.trBackup = {};
  }
  function replaceArray(a, items) { a.length = 0; Array.prototype.push.apply(a, items); }

  /* ---------------- beer world (cards in #sortiment) ---------------- */
  function isBeerWorld(p) { return !!(p.attributes && p.attributes.country); }
  function beerFrom(p, i) {
    var a = p.attributes || {}, ap = p.appearance || {};
    var l = curLang();
    var priceHTML = p.priceOnRequest && !p.price ? esc(tx({ de: "Preis folgt", en: "Price to follow", ua: "Ціна згодом" }, l)) : esc(money(p.pricing.price, l)) + (p.pricing.discounted ? ' <s style="opacity:.6;font-weight:400">' + esc(money(p.pricing.regular, l)) + "</s>" : "");
    return {
      id: (p.legacyIds && p.legacyIds.website && +String(p.legacyIds.website).replace(/\D/g, "")) || 1000 + i,
      country: String(a.country || ""), flag: String(a.flag || ""), name: tx(p.name), style: String(a.style || tx(p.shortDescription) || ""),
      abv: esc(a.abv || ""), price: priceHTML, glow: color(ap.glow, "#a855f755"), can: color(ap.color, "#a16207"),
      taste: a.taste || "light", desc: tx(p.description) || tx(p.shortDescription) || "", _zz: p.id
    };
  }
  function applyBeers() {
    if (typeof beers === "undefined") return;
    if (!st.origBeers) st.origBeers = beers.slice();
    var list = st.view.products.filter(isBeerWorld).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    replaceArray(beers, list.map(beerFrom));
    /* country filter buttons for new countries (existing buttons stay) */
    var f = document.getElementById("filters");
    if (f) {
      Array.prototype.forEach.call(f.querySelectorAll("[data-zz]"), function (b) { b.remove(); });
      var have = {}; Array.prototype.forEach.call(f.querySelectorAll("[data-country]"), function (b) { have[b.dataset.country] = 1; });
      beers.forEach(function (b) {
        if (b.country && !have[b.country]) { have[b.country] = 1; var btn = document.createElement("button"); btn.className = "filter"; btn.dataset.country = b.country; btn.dataset.zz = "1"; btn.textContent = b.flag + " " + b.country; f.appendChild(btn); }
      });
    }
  }

  /* ---------------- kiosk ---------------- */
  function catKey(c) { return c ? ((c.legacyKeys && c.legacyKeys.website) || c.key || c.id) : "other"; }
  function applyKiosk() {
    var k = st.kiosk; if (!k) return;
    if (!st.origKiosk) { st.origKiosk = k.KIOSK.slice(); st.origCatLabel = JSON.parse(JSON.stringify(k.CATLABEL)); }
    var showPrices = !!(st.view.content && st.view.content.showPricesInKiosk === true);
    var list = st.view.products.filter(function (p) { return !isBeerWorld(p); }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    list.forEach(function (p) {
      var key = catKey(p.category);
      if (!k.CATLABEL[key]) k.CATLABEL[key] = p.category ? by3(p.category.name) : { de: "Weitere", ua: "Інше", en: "Other" };
    });
    replaceArray(k.KIOSK, list.map(function (p) {
      var ap = p.appearance || {}, it = {
        id: (p.legacyIds && p.legacyIds.website) || p.id.replace(/\W/g, ""), cat: catKey(p.category), c: color(ap.color, "#a855f7"),
        icon: esc(ap.icon || "•"), size: esc(p.unit || ""), name: by3(p.name), _zz: p.id
      };
      var u = img(p.image);
      if (u) it.icon = '<img src="' + u + '" alt="" style="width:70%;height:70%;object-fit:contain">';
      if (showPrices && !(p.priceOnRequest && !p.price)) {
        it.priceText = {}; WEB_LANGS.forEach(function (l) { it.priceText[l] = esc(money(p.pricing.price, l)) + (p.pricing.discounted ? ' <s style="opacity:.55">' + esc(money(p.pricing.regular, l)) + "</s>" : ""); });
      }
      return it;
    }));
  }

  /* ---------------- offers: promotions + events ---------------- */
  function applyOffers() {
    var sec = document.getElementById("offers"); if (!sec) return;
    var grid = sec.querySelector(".promo-grid"); if (!grid) return;
    Array.prototype.forEach.call(sec.querySelectorAll("[data-zz]"), function (n) { n.remove(); });
    var c = st.view.content || {}, l = curLang();
    Array.prototype.forEach.call(grid.querySelectorAll(".promo"), function (p) { p.hidden = c.showExampleOffers === false; });
    var promos = st.view.promotions.filter(function (p) { return p.showAsBanner !== false; });
    var label = { discount: { de: "Rabatt", ua: "Знижка", en: "Discount" }, special: { de: "Angebot", ua: "Пропозиція", en: "Offer" }, featured: { de: "Empfohlen", ua: "Рекомендуємо", en: "Featured" }, bundle: { de: "Bundle", ua: "Набір", en: "Bundle" }, limited: { de: "Limitiert", ua: "Обмежено", en: "Limited" } };
    promos.slice().reverse().forEach(function (p) {
      var val = p.value ? (p.discountType === "fixed" ? "−" + money(p.value, l) : "−" + p.value + " %") : "";
      var d = document.createElement("div"); d.className = "promo reveal visible"; d.dataset.zz = "promo";
      d.innerHTML = '<span class="tag">' + esc(tx(label[p.type] || label.special)) + (val ? " · " + esc(val) : "") + "</span><h3>" + esc(tx(p.title)) + "</h3><p>" + esc(tx(p.description)) + "</p>" + (p.code ? '<p style="margin-top:-4px"><b style="letter-spacing:.08em">' + esc(p.code) + "</b></p>" : "") + (p.endsAt ? '<p class="muted" style="font-size:13px">' + esc(tx({ de: "bis", ua: "до", en: "until" })) + " " + esc(new Date(p.endsAt + "T12:00:00").toLocaleDateString(l === "ua" ? "uk" : l)) + "</p>" : "");
      grid.insertBefore(d, grid.firstChild);
    });
    var evs = st.view.events;
    if (evs.length) {
      var box = document.createElement("div"); box.dataset.zz = "events"; box.style.marginTop = "28px";
      box.innerHTML = '<h3 style="margin:0 0 14px">' + esc(tx({ de: "Kommende Events", ua: "Найближчі події", en: "Upcoming events" })) + '</h3><div class="promo-grid">' + evs.slice(0, 6).map(function (e) {
        var d = new Date(e.date + "T12:00:00"), u = img(e.image), link = /^https:\/\/[^\s"'<>]+$/.test(e.link || "") ? e.link : null;
        return '<div class="promo"' + (u ? ' style="background:linear-gradient(180deg,#0b0910cc,#0b0910f2),url(' + u + ') center/cover"' : "") + '><span class="tag">' + esc(d.toLocaleDateString(l === "ua" ? "uk" : l, { weekday: "short", day: "numeric", month: "short" })) + (e.time ? " · " + esc(e.time) : "") + "</span><h3>" + esc(tx(e.title)) + "</h3><p>" + esc(tx(e.description)) + "</p>" + (hasText(e.location) ? '<p class="muted" style="font-size:13px">' + esc(tx(e.location)) + "</p>" : "") + (link ? '<a class="btn small" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(tx({ de: "Mehr erfahren", ua: "Детальніше", en: "Learn more" })) + "</a>" : "") + "</div>";
      }).join("") + "</div>";
      grid.parentNode.insertBefore(box, grid.nextSibling);
    }
  }

  /* ---------------- texts, sections, contact, announcement ---------------- */
  function applyTexts() {
    var c = st.view.content || {};
    WEB_LANGS.forEach(function (l) {
      var h = c.hero || {};
      if (h.kicker && h.kicker[l]) setTr(l, "heroKicker", h.kicker[l]);
      if (h.copy && h.copy[l]) setTr(l, "heroCopy", h.copy[l]);
      if (h.cta && h.cta[l]) setTr(l, "heroCta", h.cta[l]);
      var o = c.offersSection || {};
      if (o.title && o.title[l]) setTr(l, "oTitle", o.title[l]);
      if (o.sub && o.sub[l]) setTr(l, "oSub", o.sub[l]);
    });
  }
  function applySections() {
    var s = (st.view.content && st.view.content.sections) || {};
    SECTIONS.forEach(function (id) {
      var on = s[id] !== false, el = document.getElementById(id);
      if (el) el.hidden = !on;
      Array.prototype.forEach.call(document.querySelectorAll('.nav-links a[href="#' + id + '"], footer a[href="#' + id + '"]'), function (a) { a.hidden = !on; });
    });
  }
  function applyContact() {
    var c = st.view.content || {}, email = c.contact && c.contact.email;
    var ok = /^[^@\s"'<>]+@[^@\s"'<>]+\.[^@\s"'<>]+$/.test(email || "");
    if (!st.contact) st.contact = Array.prototype.map.call(document.querySelectorAll('a[href^="mailto:"], #contact .contact-box p'), function (n) { return { n: n, href: n.getAttribute("href"), text: n.textContent }; });
    st.contact.forEach(function (x) {
      if (!ok) { if (x.href) x.n.setAttribute("href", x.href); if (!x.n.hasAttribute("data-i")) x.n.textContent = x.text; return; }
      if (x.href) x.n.setAttribute("href", "mailto:" + email);
      if (!x.n.hasAttribute("data-i") && /@/.test(x.text)) x.n.textContent = email;
    });
    var foot = document.querySelector("footer .wrap");
    if (foot) {
      var old = foot.querySelector("[data-zz]"); if (old) old.remove();
      var soc = c.social || {}, links = ["instagram", "tiktok", "facebook"].filter(function (k) { return /^https:\/\/[^\s"'<>]+$/.test(soc[k] || ""); });
      var note = tx(c.footerNote);
      if (links.length || note) {
        var d = document.createElement("div"); d.dataset.zz = "footer"; d.style.cssText = "margin-top:18px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;color:var(--muted,#a1a1aa);font-size:14px";
        d.innerHTML = links.map(function (k) { return '<a href="' + esc(soc[k]) + '" target="_blank" rel="noopener">' + esc(k.charAt(0).toUpperCase() + k.slice(1)) + "</a>"; }).join("") + (note ? "<span>" + esc(note) + "</span>" : "");
        foot.appendChild(d);
      }
    }
  }
  function applyAnnouncement() {
    var old = document.querySelector(".zz-announce"); if (old) old.remove();
    var b = st.view.banners.filter(function (x) { return x.placement === "website-top"; })[0];
    if (!b) return;
    var hc = document.querySelector(".hero-content"); if (!hc) return;
    var target = /^#[\w-]+$/.test(b.ctaTarget || "") || /^https:\/\/[^\s"'<>]+$/.test(b.ctaTarget || "") ? b.ctaTarget : null;
    var d = document.createElement(target ? "a" : "div"); d.className = "zz-announce";
    if (target) { d.href = target; if (/^https/.test(target)) { d.target = "_blank"; d.rel = "noopener"; } }
    d.style.cssText = "display:inline-flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 18px;padding:8px 14px;border-radius:999px;border:1px solid #a855f788;background:#a855f71f;color:#fff;font-size:14px;text-decoration:none;max-width:100%";
    d.innerHTML = '<b style="font-weight:700">' + esc(tx(b.title)) + "</b>" + (hasText(b.text) ? "<span style=\"opacity:.85\">" + esc(tx(b.text)) + "</span>" : "") + (target && hasText(b.ctaLabel) ? '<span style="text-decoration:underline">' + esc(tx(b.ctaLabel)) + "</span>" : "");
    hc.insertBefore(d, hc.firstChild);
  }
  function applyNotifications() {
    var old = document.getElementById("zz-note"); if (old) old.remove();
    if (PREVIEW) return;
    var seen = []; try { seen = JSON.parse(sessionStorage.getItem(SEEN_KEY) || "[]"); } catch (e) { seen = []; }
    var l = curLang();
    var n = st.view.notifications.filter(function (x) { return (!x.language || x.language === "all" || x.language === l) && seen.indexOf(x.id + "@" + (x.publishedAt || "")) < 0; })[0];
    if (!n) return;
    var d = document.createElement("div"); d.id = "zz-note"; d.setAttribute("role", "status");
    d.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:65;max-width:min(380px,calc(100vw - 32px));padding:14px 16px;border-radius:14px;background:#120e19;border:1px solid #a855f788;box-shadow:0 10px 40px #0009;color:#fff;font-size:14px;line-height:1.45";
    d.innerHTML = '<div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><b>' + esc(tx(n.title)) + '</b><div style="opacity:.85;margin-top:2px">' + esc(tx(n.message)) + '</div><div style="opacity:.5;font-size:12px;margin-top:6px">Demo</div></div><button type="button" aria-label="OK" style="background:none;border:0;color:#fff;font-size:20px;line-height:1;cursor:pointer">×</button></div>';
    d.querySelector("button").addEventListener("click", function () {
      seen.push(n.id + "@" + (n.publishedAt || "")); try { sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-50))); } catch (e) { /* ignore */ }
      d.remove();
    });
    document.body.appendChild(d);
  }

  function restoreAll() {
    if (!st.applied) return;
    restoreTr();
    try { SITE.showPrices = false; SITE.couponsRedeemable = false; } catch (e) { /* ignore */ }
    if (st.origBeers) replaceArray(beers, st.origBeers);
    if (st.kiosk && st.origKiosk) { replaceArray(st.kiosk.KIOSK, st.origKiosk); Object.keys(st.kiosk.CATLABEL).forEach(function (k) { delete st.kiosk.CATLABEL[k]; }); Object.assign(st.kiosk.CATLABEL, st.origCatLabel); }
    Array.prototype.forEach.call(document.querySelectorAll("[data-zz], .zz-announce, #zz-note"), function (n) { n.remove(); });
    Array.prototype.forEach.call(document.querySelectorAll("#offers .promo-grid .promo"), function (p) { p.hidden = false; });
    SECTIONS.forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = false; });
    Array.prototype.forEach.call(document.querySelectorAll(".nav-links a, footer a"), function (a) { a.hidden = false; });
    if (st.contact) st.contact.forEach(function (x) { if (x.href) x.n.setAttribute("href", x.href); if (!x.n.hasAttribute("data-i")) x.n.textContent = x.text; });
    st.applied = false; st.doc = null; st.view = null;
  }
  function applyData() {
    st.doc = readDoc();
    if (!st.doc) return false;
    st.view = ZS.forPlatform(st.doc, "website");
    restoreTr();
    /* prices only once the admin marks them as real; wheel codes redeemable per admin setting */
    try { SITE.showPrices = !!(st.view.content && st.view.content.showPricesInKiosk === true); } catch (e) { /* older site */ }
    try {
      var redeem = !!(st.doc.games && st.doc.games.wheel && st.doc.games.wheel.redeemable);
      SITE.couponsRedeemable = redeem;
      if (redeem) WEB_LANGS.forEach(function (l) { if (translations[l] && translations[l].wheelLegalOn) setTr(l, "wheelLegal", translations[l].wheelLegalOn); });
    } catch (e) { /* older site */ }
    applyBeers(); applyKiosk(); applyTexts();
    st.applied = true;
    return true;
  }
  function applyDom() {
    if (!st.applied) return;
    applySections(); applyContact(); applyAnnouncement(); applyOffers(); applyNotifications();
  }
  function rerender() {
    try { if (typeof window.setLanguage === "function") window.setLanguage(curLang()); } catch (e) { console.warn("ZAPFZONE adapter: re-render failed", e); }
  }
  function refresh() {
    if (!readDoc()) { restoreAll(); rerender(); return; }
    applyData(); rerender(); applyDom(); preload();
  }
  function preload() {
    if (!st.doc) return;
    var refs = [];
    st.doc.products.forEach(function (p) { if (p.image) refs.push(p.image); });
    st.doc.events.forEach(function (e) { if (e.image) refs.push(e.image); });
    var pending = refs.filter(function (r) { return /^asset:/.test(r) && !ZS.imageURLSync(r); });
    if (pending.length) ZS.preloadImages(pending).then(function () { applyData(); rerender(); applyDom(); });
  }

  if (PREVIEW) {
    /* inside the Control Center preview: hide the age gate and intro visually, never store the confirmation */
    var s = document.createElement("style");
    s.textContent = "#ageGate,#intro,#preloader{display:none!important}";
    (document.head || document.documentElement).appendChild(s);
  }

  window.ZZWeb = Object.freeze({
    registerKiosk: function (KIOSK, CATLABEL, renderKiosk) {
      st.kiosk = { KIOSK: KIOSK, CATLABEL: CATLABEL, render: renderKiosk };
      try { if (st.applied || applyData()) applyKiosk(); } catch (e) { console.warn("ZAPFZONE adapter: kiosk not applied", e); }
    },
    connected: function () { return st.applied; },
    preview: PREVIEW
  });
  window.__ZZ_ADAPTER__ = { platform: "website", version: 1 };

  document.addEventListener("DOMContentLoaded", function () {
    try {
      if (st.applied || applyData()) { rerender(); applyDom(); preload(); }
    } catch (e) { console.warn("ZAPFZONE adapter: not applied", e); }
    if (ZS) {
      var t = null;
      ZS.subscribe(function (msg) { if (msg && msg.type !== "doc") return; clearTimeout(t); t = setTimeout(function () { try { refresh(); } catch (e) { console.warn("ZAPFZONE adapter: refresh failed", e); } }, 60); });
      watchLive();
    }
  });
})();
