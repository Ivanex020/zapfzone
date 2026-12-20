/* ZAPFZONE Website · interactions + settings
 * - navigation, language menu, scroll reveal, hero parallax
 * - applies config.js (contact, address, store links, service status)
 * - optional data from the ZAPFZONE Control Center (announcement, events, contact)
 * No tracking, no cookies. localStorage only remembers the chosen language.
 */
(function () {
  "use strict";
  var d = document, html = d.documentElement;
  var C = window.ZZ_CONFIG || {};
  var LANG = html.lang || "de";
  var T = {};
  try { T = JSON.parse(d.getElementById("zz-t").textContent); } catch (e) { T = {}; }
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function httpsURL(u) { return typeof u === "string" && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : null; }
  function validEmail(e) { return typeof e === "string" && /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(e) ? e : null; }
  function loc(o) { if (!o) return ""; if (typeof o === "string") return o; return o[LANG] || (LANG === "uk" && o.ua) || o.de || o.en || ""; }

  /* ---------- clean up data of the former website version (games, demo accounts) ---------- */
  try {
    ["zapfzone_demo_v2", "zapfzone-xp", "zapfzone-best", "zapfzone-fav", "zapfzone-quizbest"].forEach(function (k) { localStorage.removeItem(k); });
    ["intro-done", "zapfzone-age-confirmed"].forEach(function (k) { sessionStorage.removeItem(k); });
  } catch (e) {}

  /* ---------- header ---------- */
  var hdr = $(".hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("solid", window.scrollY > 24 || html.classList.contains("menu-open")); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var burger = $(".burger");
  function setMenu(open) {
    html.classList.toggle("menu-open", open);
    if (burger) { burger.setAttribute("aria-expanded", open ? "true" : "false"); burger.setAttribute("aria-label", open ? (T.close || "Close") : (T.menu || "Menu")); }
    var m = $(".mnav"); if (m) m.setAttribute("aria-hidden", open ? "false" : "true");
    d.body.style.overflow = open ? "hidden" : "";
    $$(".mnav a.ml").forEach(function (a, i) { a.style.transitionDelay = open ? (0.04 * i + 0.05) + "s" : "0s"; });
    onScroll();
  }
  if (burger) burger.addEventListener("click", function () { setMenu(!html.classList.contains("menu-open")); });
  $$(".mnav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMenu(false); closeLang(); } });

  /* language menu */
  var lang = $(".lang");
  function closeLang() { if (lang) { lang.classList.remove("open"); $("button", lang).setAttribute("aria-expanded", "false"); } }
  if (lang) {
    var lb = $("button", lang);
    lb.addEventListener("click", function (e) { e.stopPropagation(); var o = !lang.classList.contains("open"); lang.classList.toggle("open", o); lb.setAttribute("aria-expanded", o ? "true" : "false"); });
    d.addEventListener("click", function (e) { if (!lang.contains(e.target)) closeLang(); });
  }
  $$("[data-setlang]").forEach(function (a) { a.addEventListener("click", function () { try { localStorage.setItem("zapfzone.site.lang", a.getAttribute("data-setlang")); } catch (e) {} }); });

  /* ---------- reveal on scroll ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rv = $$(".rv,.rv-s");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* hero parallax */
  var stage = $(".hero-stage img");
  if (stage && !reduce) {
    var tick = false;
    window.addEventListener("scroll", function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { var y = Math.min(window.scrollY, 900); stage.style.transform = "translate3d(0," + (y * 0.12) + "px,0) scale(" + (1 + y * 0.00012) + ")"; tick = false; });
    }, { passive: true });
  }

  /* ---------- settings from config.js ---------- */
  var appUrl = httpsURL(C.appUrl) || "https://ivanex020.github.io/zapfzone-app/";
  $$("[data-app]").forEach(function (a) { a.href = appUrl; });

  function applyContact(email, social) {
    email = validEmail(email);
    $$("[data-email]").forEach(function (a) { if (email) { a.href = "mailto:" + email; if (a.hasAttribute("data-email-text")) a.textContent = email; } });
    $$("[data-if-email]").forEach(function (el) { el.hidden = !email; });
    $$("[data-if-no-email]").forEach(function (el) { el.hidden = !!email; });
    var phone = typeof C.phone === "string" && /^[+\d][\d\s/()-]{5,}$/.test(C.phone) ? C.phone : null;
    $$("[data-phone]").forEach(function (a) { if (phone) { a.href = "tel:" + phone.replace(/[^\d+]/g, ""); a.textContent = phone; } });
    $$("[data-if-phone]").forEach(function (el) { el.hidden = !phone; });
    var links = ["instagram", "tiktok", "facebook"].map(function (k) { var u = httpsURL((social && social[k]) || C[k]); return u ? { k: k, u: u } : null; }).filter(Boolean);
    $$("[data-social]").forEach(function (box) {
      box.innerHTML = links.map(function (l) { return '<a class="btn btn-g btn-sm" href="' + esc(l.u) + '" target="_blank" rel="noopener">' + esc(l.k.charAt(0).toUpperCase() + l.k.slice(1)) + "</a>"; }).join("");
      var w = box.closest("[data-if-social]"); if (w) w.hidden = !links.length;
    });
    $$("[data-if-any-contact]").forEach(function (el) { el.hidden = !(email || phone || links.length); });
    $$("[data-if-no-contact]").forEach(function (el) { el.hidden = !!(email || phone || links.length); });
    form.email = email;
  }

  /* address, opening hours, map */
  var a = C.address && typeof C.address === "object" && C.address.street ? C.address : null;
  if (a) {
    var line = esc(a.street) + "<br>" + esc((a.zip || "") + " " + (a.city || "Braunschweig"));
    $$("[data-addr]").forEach(function (el) { el.innerHTML = line; });
    var q = encodeURIComponent(a.street + ", " + (a.zip || "") + " " + (a.city || "Braunschweig"));
    $$("[data-route]").forEach(function (el) { el.href = "https://www.openstreetmap.org/search?query=" + q; });
  }
  $$("[data-if-addr]").forEach(function (el) { el.hidden = !a; });
  $$("[data-if-no-addr]").forEach(function (el) { el.hidden = !!a; });
  var hours = loc(C.hours);
  $$("[data-hours]").forEach(function (el) { if (hours) el.textContent = hours; });
  $$("[data-if-hours]").forEach(function (el) { el.hidden = !hours; });
  $$("[data-if-no-hours]").forEach(function (el) { el.hidden = !!hours; });
  var od = loc(C.openingDate);
  $$("[data-opening]").forEach(function (el) { if (od) el.textContent = od; });
  $$("[data-if-opening]").forEach(function (el) { el.hidden = !od; });
  var g = C.geo && isFinite(C.geo.lat) && isFinite(C.geo.lon) ? C.geo : null;
  if (g && a) {
    $$("[data-map]").forEach(function (box) {
      var f = d.createElement("iframe"), dl = 0.006;
      f.title = T.map || "Map"; f.loading = "lazy"; f.referrerPolicy = "no-referrer";
      f.src = "https://www.openstreetmap.org/export/embed.html?bbox=" + (g.lon - dl) + "%2C" + (g.lat - dl / 2) + "%2C" + (g.lon + dl) + "%2C" + (g.lat + dl / 2) + "&layer=mapnik&marker=" + g.lat + "%2C" + g.lon;
      box.innerHTML = ""; box.appendChild(f);
    });
  }

  /* service status */
  var S = C.services || {};
  $$("[data-svc]").forEach(function (el) {
    var st = S[el.getAttribute("data-svc")];
    if (st !== "live" && st !== "soon" && st !== "planned") st = "planned";
    el.className = "badge " + st; el.textContent = T["st_" + st] || st;
  });

  /* store badges: only shown once real store links exist */
  var stores = [["appStore", "App Store"], ["googlePlay", "Google Play"]].map(function (s) { var u = httpsURL(C[s[0]]); return u ? '<a class="btn btn-g" href="' + esc(u) + '" target="_blank" rel="noopener">' + s[1] + "</a>" : ""; }).join("");
  $$("[data-stores]").forEach(function (el) { el.innerHTML = stores; });
  $$("[data-if-stores]").forEach(function (el) { el.hidden = !stores; });
  $$("[data-if-no-stores]").forEach(function (el) { el.hidden = !!stores; });

  /* legal notice data */
  var L = C.legal && typeof C.legal === "object" && C.legal.name ? C.legal : null;
  $$("[data-legal]").forEach(function (el) {
    if (!L) return;
    el.innerHTML = "<p>" + [L.company, L.name, L.street, ((L.zip || "") + " " + (L.city || "")).trim()].filter(Boolean).map(esc).join("<br>") + "</p>" +
      (L.email || L.phone ? "<p>" + [L.email ? "E-Mail: " + esc(L.email) : "", L.phone ? (T.phone || "Telefon") + ": " + esc(L.phone) : ""].filter(Boolean).join("<br>") + "</p>" : "") +
      (L.vat ? "<p>USt-IdNr.: " + esc(L.vat) + "</p>" : "");
  });
  $$("[data-if-legal]").forEach(function (el) { el.hidden = !L; });
  $$("[data-if-no-legal]").forEach(function (el) { el.hidden = !!L; });

  /* ---------- contact form: opens the visitor's e-mail app (no server, nothing is sent by the website) ---------- */
  var form = { email: null };
  var f = $("#contact-form");
  if (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = $("#form-out");
      if (!form.email) return;
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var topic = f.topic.options[f.topic.selectedIndex].text;
      var subject = "ZAPFZONE · " + topic + " · " + f.name.value.trim();
      var body = f.message.value.trim() + "\n\n— " + f.name.value.trim() + (f.reply.value.trim() ? "\n" + f.reply.value.trim() : "");
      window.location.href = "mailto:" + form.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      if (out) { out.hidden = false; out.textContent = T.form_opened || ""; }
    });
  }
  applyContact(C.email, null);

  /* ---------- optional: data published in the ZAPFZONE Control Center ---------- */
  var ZS = window.ZZShared;
  function applyShared() {
    var doc = null;
    try { doc = ZS && ZS.current ? ZS.current() : null; } catch (e) { doc = null; }
    var bar = $(".zz-bar"); if (bar) { bar.remove(); html.classList.remove("has-bar"); }
    var news = $("#zz-news"); if (news) news.hidden = true;
    if (!doc) { applyContact(C.email, null); return; }
    var view = ZS.forPlatform(doc, "website");
    var wc = view.content || {};
    applyContact(C.email, wc.social); /* e-mail only from config.js (confirmed by the owner) */
    /* announcement bar */
    var b = view.banners.filter(function (x) { return x.placement === "website-top"; })[0];
    var seenKey = "zapfzone.site.bar";
    var seen = null; try { seen = sessionStorage.getItem(seenKey); } catch (e) {}
    if (b && loc(b.title) && seen !== b.id) {
      var el = d.createElement("div"); el.className = "zz-bar"; el.setAttribute("role", "status");
      var target = httpsURL(b.ctaTarget);
      el.innerHTML = "<b>" + esc(loc(b.title)) + "</b>" + (loc(b.text) ? " · " + esc(loc(b.text)) : "") + (target && loc(b.ctaLabel) ? ' · <a href="' + esc(target) + '" target="_blank" rel="noopener" style="text-decoration:underline">' + esc(loc(b.ctaLabel)) + "</a>" : "") + '<button type="button" aria-label="' + esc(T.close || "Close") + '">×</button>';
      d.body.insertBefore(el, d.body.firstChild);
      html.classList.add("has-bar"); html.style.setProperty("--barh", el.offsetHeight + "px");
      $("button", el).addEventListener("click", function () { try { sessionStorage.setItem(seenKey, b.id); } catch (e) {} el.remove(); html.classList.remove("has-bar"); });
    }
    /* events + promotions on the home page */
    if (news) {
      var items = [];
      view.events.slice(0, 3).forEach(function (ev) {
        var dt = ev.date ? new Date(ev.date + "T12:00:00") : null;
        var when = dt ? dt.toLocaleDateString(LANG, { weekday: "short", day: "numeric", month: "long" }) + (ev.time ? " · " + ev.time : "") : "";
        items.push({ tag: T.event || "Event", when: when, t: loc(ev.title), p: loc(ev.description), link: httpsURL(ev.link) });
      });
      view.promotions.filter(function (p) { return p.showAsBanner !== false; }).slice(0, 3).forEach(function (p) { items.push({ tag: T.promo || "Aktion", when: "", t: loc(p.name || p.title), p: loc(p.description), link: null }); });
      items = items.filter(function (i) { return i.t; });
      if (items.length) {
        $(".news-g", news).innerHTML = items.slice(0, 6).map(function (i) {
          return '<article class="card"><span class="badge soon">' + esc(i.tag) + "</span>" + (i.when ? '<p class="muted" style="margin-top:14px;font-size:14px">' + esc(i.when) + "</p>" : "") + "<h3>" + esc(i.t) + "</h3>" + (i.p ? "<p>" + esc(i.p) + "</p>" : "") + (i.link ? '<p style="margin-top:16px"><a class="link" href="' + esc(i.link) + '" target="_blank" rel="noopener">' + esc(T.more || "Mehr") + "</a></p>" : "") + "</article>";
        }).join("");
        news.hidden = false;
      }
    }
  }
  if (ZS) {
    applyShared();
    if (ZS.subscribe) ZS.subscribe(function () { applyShared(); });
    if (ZS.fetchLive) ZS.fetchLive();
  }
})();
