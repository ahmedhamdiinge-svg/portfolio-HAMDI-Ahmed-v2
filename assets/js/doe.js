/* Explorateur du plan d'expériences Box-Behnken (projet métier FDM).
   - Modèle réduit du grade relationnel gris (GRG) en traction, tel que publié
     dans le rapport (variables codées -1 / 0 / +1).
   - Résultats mesurés des 27 essais (tableau 2-4 du rapport). */
(function () {
  "use strict";
  var root = document.getElementById("doe");
  if (!root) return;

  // [A, B, C, D, RMT (MPa), Et (MPa), RMF (MPa), Ef (MPa)]
  var RUNS = [
    [-1,-1,0,0,13.81,409.47,24.14,916.4],[1,-1,0,0,15.39,492.88,25.73,1402],[-1,1,0,0,33.74,1304.33,64.13,2830.5],[1,1,0,0,36.05,1134,56.33,2504],
    [0,0,-1,-1,27.6,1157,58.87,2870],[0,0,1,-1,23.05,879.1,31.85,1365],[0,0,-1,1,23.25,1100.63,54.88,2899.5],[0,0,1,1,20.85,755.43,41.02,2172.5],
    [-1,0,0,-1,17.44,588.73,31,1471.5],[1,0,0,-1,21.35,670.83,29.22,1925.5],[-1,0,0,1,19.82,699.03,32.4,1499],[1,0,0,1,23.33,905.93,40.97,1913],
    [0,-1,-1,0,29.72,958.23,45.93,1997],[0,1,-1,0,46.81,1475.33,77.74,3069],[0,-1,1,0,13.71,462.27,25.69,1359],[0,1,1,0,37.66,1272,57.96,2621],
    [-1,0,-1,0,29.19,1242.67,62.72,2058],[1,0,-1,0,25.74,1012.63,58.04,1851.5],[-1,0,1,0,16.85,629.4,32,2042.5],[1,0,1,0,20.63,668.6,33.47,1632],
    [0,-1,0,-1,14.79,511.97,17.96,1679],[0,1,0,-1,34.84,1268,59.18,2682],[0,-1,0,1,15.6,536.2,27.71,696.5],[0,1,0,1,34.51,1186,62.52,2626],
    [0,0,0,0,23.12,717.33,43.56,1460.5],[0,0,0,0,23.12,717.33,43.56,1460.5],[0,0,0,0,23.12,716.33,43.56,1460.5]
  ];
  var LEVELS = { A: ["0,1 mm", "0,2 mm", "0,3 mm"], B: ["60 %", "80 %", "100 %"], C: ["0°", "45°", "90°"], D: ["40 mm/s", "50 mm/s", "60 mm/s"] };

  function grg(a, b, c, d) {
    return 0.4689 + 0.1917 * b - 0.0930 * c - 0.0260 * a * a + 0.0985 * b * b + 0.0895 * c * c - 0.0106 * d * d;
  }
  function fr(v, n) { return v.toFixed(n).replace(".", ","); }

  var out = root.querySelector("[data-out]");
  var bar = root.querySelector(".gauge-bar i");
  var meas = root.querySelector("[data-measured]");
  var desc = root.querySelector("[data-desc]");

  function read(name) { var r = root.querySelector('input[name="' + name + '"]:checked'); return parseInt(r.value, 10); }
  function update() {
    var a = read("A"), b = read("B"), c = read("C"), d = read("D");
    var g = grg(a, b, c, d);
    out.textContent = fr(g, 3);
    bar.style.width = Math.max(0, Math.min(1, g)) * 100 + "%";
    desc.textContent = LEVELS.A[a + 1] + ", " + LEVELS.B[b + 1] + ", " + LEVELS.C[c + 1] + ", " + LEVELS.D[d + 1];
    var hits = RUNS.filter(function (r) { return r[0] === a && r[1] === b && r[2] === c && r[3] === d; });
    if (hits.length) {
      var r = hits[0];
      meas.innerHTML = '<h4>Essai réalisé pour cette combinaison' + (hits.length > 1 ? " (point central, répété 3 fois)" : "") + '</h4>' +
        '<dl><dt>Résistance max. en traction</dt><dd>' + fr(r[4], 2) + ' MPa</dd>' +
        '<dt>Module de Young en traction</dt><dd>' + fr(r[5], 0) + ' MPa</dd>' +
        '<dt>Résistance max. en flexion</dt><dd>' + fr(r[6], 2) + ' MPa</dd>' +
        '<dt>Module de Young en flexion</dt><dd>' + fr(r[7], 0) + ' MPa</dd></dl>';
    } else {
      meas.innerHTML = '<h4>Combinaison non testée</h4><p class="muted">Le plan de Box-Behnken ne réalise pas toutes les combinaisons : seule la prédiction du modèle est disponible ici.</p>';
    }
  }
  root.addEventListener("change", update);
  update();

  /* Nuage : résistance en traction des 27 essais selon la densité de remplissage */
  var host = document.getElementById("doe-scatter");
  if (host) {
    var NS = "http://www.w3.org/2000/svg";
    var el = function (n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
    var W = 640, H = 300, L = 56, R = 20, T = 16, B = 44, ymax = 50;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "chart", role: "img", "aria-label": "Résistance maximale en traction des 27 essais en fonction de la densité de remplissage : elle augmente nettement de 60 à 100 %" });
    for (var y = 0; y <= ymax; y += 10) {
      var py = T + (H - T - B) * (1 - y / ymax);
      svg.appendChild(el("line", { x1: L, x2: W - R, y1: py, y2: py, class: "grid" }));
      svg.appendChild(el("text", { x: L - 8, y: py + 4, "text-anchor": "end" }, y));
    }
    svg.appendChild(el("text", { x: 14, y: T + 4, style: "font-size:11px" }, "MPa"));
    var cols = [0, 1, 2].map(function (i) { return L + 70 + i * (W - L - R - 140) / 2; });
    ["60 %", "80 %", "100 %"].forEach(function (t, i) { svg.appendChild(el("text", { x: cols[i], y: H - 18, "text-anchor": "middle", class: "lbl" }, t)); });
    svg.appendChild(el("text", { x: (L + W - R) / 2, y: H - 2, "text-anchor": "middle" }, "Densité de remplissage"));
    svg.appendChild(el("line", { x1: L, x2: L, y1: T, y2: H - B, class: "axis" }));
    svg.appendChild(el("line", { x1: L, x2: W - R, y1: H - B, y2: H - B, class: "axis" }));
    [-1, 0, 1].forEach(function (lv, i) {
      var pts = RUNS.filter(function (r) { return r[1] === lv; });
      var mean = pts.reduce(function (s, r) { return s + r[4]; }, 0) / pts.length;
      var my = T + (H - T - B) * (1 - mean / ymax);
      svg.appendChild(el("line", { x1: cols[i] - 44, x2: cols[i] + 44, y1: my, y2: my, stroke: "#14202e", "stroke-width": 2 }));
      svg.appendChild(el("text", { x: cols[i] + 50, y: my + 4, class: "val" }, "moy. " + fr(mean, 1)));
      pts.forEach(function (r, k) {
        var px = cols[i] - 30 + (k % 7) * 10;
        var py2 = T + (H - T - B) * (1 - r[4] / ymax);
        svg.appendChild(el("circle", { cx: px, cy: py2, r: 4.5, fill: "#1f5fe0", "fill-opacity": .75 }));
      });
    });
    host.appendChild(svg);
  }
})();
