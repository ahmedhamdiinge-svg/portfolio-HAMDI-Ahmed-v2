/* Portfolio V2 — comportements communs (sans dépendance) */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) { links.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---------- Rubrique active dans le menu (page d'accueil) ---------- */
  var navAnchors = links ? Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]')) : [];
  if (navAnchors.length && "IntersectionObserver" in window) {
    var map = {};
    navAnchors.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          navAnchors.forEach(function (a) { a.removeAttribute("aria-current"); });
          map[en.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- Visionneuse plein écran ---------- */
  var lb, lbImg, lbCap, lbView, lastFocus;
  function buildLightbox() {
    lb = document.createElement("div");
    lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Visionneuse d'image");
    lb.innerHTML = '<div class="lb-bar"><p></p><button type="button">Fermer</button></div><div class="lb-view"><img alt=""></div>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector("img"); lbCap = lb.querySelector("p"); lbView = lb.querySelector(".lb-view");
    lb.querySelector("button").addEventListener("click", closeLb);
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbView) closeLb(); });
    lbImg.addEventListener("click", function () { lbView.classList.toggle("is-full"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("is-open")) closeLb(); });
  }
  function openLb(src, alt, cap) {
    if (!lb) buildLightbox();
    lastFocus = document.activeElement;
    lbImg.src = src; lbImg.alt = alt || ""; lbCap.textContent = cap || alt || "";
    lbView.classList.remove("is-full");
    lb.classList.add("is-open"); document.body.style.overflow = "hidden";
    lb.querySelector("button").focus();
  }
  function closeLb() {
    lb.classList.remove("is-open"); document.body.style.overflow = "";
    lbImg.removeAttribute("src");
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button.zoom");
    if (!b) return;
    var img = b.querySelector("img");
    var fig = b.closest("figure, li");
    var cap = fig ? (fig.querySelector("figcaption, div") || {}).textContent : "";
    openLb(b.getAttribute("data-full") || img.currentSrc || img.src, img.alt, (cap || "").trim().replace(/\s+/g, " "));
  });

  /* ---------- Onglets ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-tabs]"), function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (k === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === "Home") n = tabs[0];
        if (k === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- Lecteur de séquences (étapes illustrées) ---------- */
  var ICON_PREV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11L13 8z" fill="currentColor"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/></svg>';

  Array.prototype.forEach.call(document.querySelectorAll(".player"), function (p) {
    var items = Array.prototype.slice.call(p.querySelectorAll(".player-list li"));
    if (!items.length) return;
    var delay = parseInt(p.getAttribute("data-delay") || "3800", 10);
    var stage = document.createElement("div"); stage.className = "player-stage";
    var img = document.createElement("img"); img.alt = ""; stage.appendChild(img);
    var bar = document.createElement("div"); bar.className = "progress"; stage.appendChild(bar);
    var live = document.createElement("p"); live.className = "visually-hidden"; live.setAttribute("aria-live", "polite"); stage.appendChild(live);
    p.insertBefore(stage, p.firstChild);
    var side = p.querySelector(".player-side");
    var ctrl = document.createElement("div"); ctrl.className = "player-ctrl";
    ctrl.innerHTML = '<button type="button" data-a="prev" aria-label="Étape précédente">' + ICON_PREV + '</button>' +
      '<button type="button" data-a="play" aria-label="Lire la séquence">' + ICON_PLAY + '</button>' +
      '<button type="button" data-a="next" aria-label="Étape suivante">' + ICON_NEXT + '</button>' +
      '<span class="player-count"></span>';
    side.appendChild(ctrl);
    var count = ctrl.querySelector(".player-count");
    var playBtn = ctrl.querySelector('[data-a="play"]');
    // précharge
    items.forEach(function (li) { var s = li.getAttribute("data-img"); if (s) { var im = new Image(); im.src = s; } });

    var cur = 0, timer = null, t0 = 0, raf = null;
    function show(i, announce) {
      cur = (i + items.length) % items.length;
      items.forEach(function (li, k) { li.classList.toggle("is-on", k === cur); li.querySelector("button").setAttribute("aria-current", k === cur ? "step" : "false"); });
      var li = items[cur];
      img.src = li.getAttribute("data-img");
      img.alt = li.getAttribute("data-alt") || li.querySelector("b").textContent;
      count.textContent = "Étape " + (cur + 1) + " / " + items.length;
      if (announce) live.textContent = li.textContent.trim().replace(/\s+/g, " ");
      p.dispatchEvent(new CustomEvent("stepchange", { detail: { index: cur, total: items.length } }));
      var list = p.querySelector(".player-list");
      var top = li.offsetTop - list.offsetTop;
      if (top < list.scrollTop || top + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top - 8;
    }
    function tick() {
      var r = Math.min(1, (performance.now() - t0) / delay);
      bar.style.width = (r * 100) + "%";
      if (r >= 1) { show(cur + 1); t0 = performance.now(); }
      raf = requestAnimationFrame(tick);
    }
    function play() { if (timer) return; timer = true; t0 = performance.now(); raf = requestAnimationFrame(tick); playBtn.innerHTML = ICON_PAUSE; playBtn.setAttribute("aria-label", "Mettre en pause"); }
    function stop() { timer = null; cancelAnimationFrame(raf); bar.style.width = "0"; playBtn.innerHTML = ICON_PLAY; playBtn.setAttribute("aria-label", "Lire la séquence"); }
    ctrl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "play") { timer ? stop() : play(); return; }
      stop(); show(cur + (a === "next" ? 1 : -1), true);
    });
    items.forEach(function (li, k) { li.querySelector("button").addEventListener("click", function () { stop(); show(k, true); }); });
    p.addEventListener("keydown", function (e) {
      if (e.target.closest("input, textarea")) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); stop(); show(cur + 1, true); items[cur].querySelector("button").focus(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); stop(); show(cur - 1, true); items[cur].querySelector("button").focus(); }
    });
    // pause hors écran
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { if (!en[0].isIntersecting && timer) stop(); }).observe(p);
    }
    p.classList.add("is-ready");
    show(0);
  });

  /* ---------- Vidéos : une seule à la fois ---------- */
  var vids = Array.prototype.slice.call(document.querySelectorAll("video"));
  vids.forEach(function (v) {
    v.addEventListener("play", function () { vids.forEach(function (o) { if (o !== v) o.pause(); }); });
  });

  /* ---------- Année du pied de page ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (n) { n.textContent = new Date().getFullYear(); });
  window.__portfolioReduceMotion = reduce;
})();
