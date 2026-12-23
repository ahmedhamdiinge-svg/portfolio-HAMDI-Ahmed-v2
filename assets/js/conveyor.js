/* Schéma de principe animé du convoyeur bi-étage (chargement de ligne).
   Les positions des racks et l'état des capteurs suivent, étape par étape,
   le tableau 4-2 du rapport de stage. Schéma sans échelle. */
(function () {
  "use strict";
  var host = document.getElementById("conveyor-schema");
  var player = document.getElementById("player-charge");
  if (!host || !player) return;

  var NS = "http://www.w3.org/2000/svg";
  function el(n, a, txt) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; }

  // géométrie du schéma
  var L1 = 150, L2 = 40, UP = 95;           // y du haut d'un rack : étage 1, étage 2, élévateur levé
  var EX = 452;                              // x du rack dans l'élévateur
  var P = { q: 270, s1: 360, s3: 230, s4: 110 };
  // états : [x, y] par rack, null = absent ; e = hauteur du plateau d'élévateur ; c = vérins de serrage ; s = capteurs actifs ; pcb = transfert vers la ligne
  var S = [
    { r: [[EX, L1], [P.s1, L1], [P.q, L1]], e: L1, c: false, s: [1], pcb: false },
    { r: [[EX, L1], [P.s1, L1], [P.q, L1]], e: L1, c: true, s: [1], pcb: false },
    { r: [[EX, UP], [P.s1, L1], [P.q, L1]], e: UP, c: true, s: [1], pcb: true },
    { r: [[P.s3, L2], [P.s1, L1], [P.q, L1]], e: L2, c: false, s: [2, 3], pcb: false },
    { r: [[P.s3, L2], [EX, UP], [P.s1, L1]], e: UP, c: true, s: [1], pcb: true },
    { r: [[P.s4, L2], [P.s3, L2], [P.s1, L1]], e: L2, c: false, s: [2, 3, 4], pcb: false },
    { r: [[P.s4, L2], [P.s3, L2], [EX, UP]], e: UP, c: true, s: [3, 4], pcb: true },
    { r: [null, [P.s4, L2], [P.s3, L2]], e: L1, c: false, s: [3, 4], pcb: false }
  ];

  var svg = el("svg", { viewBox: "0 0 640 290", class: "chart", role: "img", "aria-label": "Schéma de principe du convoyeur à deux étages, mis à jour à chaque étape" });
  // bâti
  var g = el("g", { stroke: "#14202e", "stroke-width": "1.5", fill: "none" });
  g.appendChild(el("line", { x1: 30, y1: 232, x2: 445, y2: 232 }));
  g.appendChild(el("line", { x1: 30, y1: 122, x2: 445, y2: 122 }));
  [30, 445].forEach(function (x) { g.appendChild(el("line", { x1: x, y1: 122, x2: x, y2: 262 })); });
  g.appendChild(el("rect", { x: 446, y: 20, width: 82, height: 242, "stroke-dasharray": "4 3", stroke: "#7a8592" }));
  g.appendChild(el("rect", { x: 540, y: 60, width: 90, height: 202, fill: "#f2f4f6" }));
  svg.appendChild(g);
  svg.appendChild(el("text", { x: 36, y: 250 }, "Étage 1"));
  svg.appendChild(el("text", { x: 36, y: 140 }, "Étage 2"));
  svg.appendChild(el("text", { x: 487, y: 278, "text-anchor": "middle" }, "Élévateur"));
  svg.appendChild(el("text", { x: 585, y: 278, "text-anchor": "middle" }, "Chargeur"));
  svg.appendChild(el("text", { x: 585, y: 52, "text-anchor": "middle" }, "Ligne CMS"));
  // flèche opérateur
  svg.appendChild(el("text", { x: 36, y: 22 }, "Évacuation opérateur ←"));

  // capteurs
  var sensors = {};
  [[1, 438, 232], [2, 438, 122], [3, P.s3 + 30, 122], [4, P.s4 + 30, 122]].forEach(function (d) {
    var c = el("g", {});
    c.appendChild(el("circle", { cx: d[1], cy: d[2] + 12, r: 7, fill: "#fff", stroke: "#14202e", "stroke-width": "1.2" }));
    c.appendChild(el("text", { x: d[1], y: d[2] + 16, "text-anchor": "middle", style: "font-size:10px;font-weight:600" }, "S" + d[0]));
    svg.appendChild(c); sensors[d[0]] = c.firstChild;
  });

  // plateau de l'élévateur
  var plate = el("rect", { x: 450, width: 74, height: 6, fill: "#14202e" });
  svg.appendChild(plate);
  // flèche PCB
  var pcb = el("g", { opacity: 0 });
  pcb.appendChild(el("line", { x1: 530, y1: 110, x2: 600, y2: 110, stroke: "#1f5fe0", "stroke-width": "3" }));
  pcb.appendChild(el("path", { d: "M600 104 L610 110 L600 116 Z", fill: "#1f5fe0" }));
  pcb.appendChild(el("text", { x: 568, y: 102, "text-anchor": "middle", style: "fill:#0e3a99;font-weight:600" }, "cartes"));
  svg.appendChild(pcb);

  // racks
  var racks = [1, 2, 3].map(function (n) {
    var r = el("g", { class: "rack" });
    r.appendChild(el("rect", { width: 66, height: 80, fill: "#e6eefc", stroke: "#0e3a99", "stroke-width": "1.4" }));
    for (var i = 1; i < 6; i++) r.appendChild(el("line", { x1: 6, x2: 60, y1: i * 13, y2: i * 13, stroke: "#9fb6e8" }));
    r.appendChild(el("text", { x: 33, y: 46, "text-anchor": "middle", style: "font-size:15px;font-weight:600;fill:#14202e" }, "R" + n));
    var clamp = el("g", { opacity: 0 });
    clamp.appendChild(el("rect", { x: -6, y: 30, width: 6, height: 20, fill: "#14202e" }));
    clamp.appendChild(el("rect", { x: 66, y: 30, width: 6, height: 20, fill: "#14202e" }));
    r.appendChild(clamp);
    r._clamp = clamp;
    r.style.transition = "transform .6s ease, opacity .4s ease";
    svg.appendChild(r);
    return r;
  });
  plate.style.transition = "transform .6s ease";
  host.appendChild(svg);

  function apply(i) {
    var st = S[i] || S[0];
    racks.forEach(function (r, k) {
      var p = st.r[k];
      if (!p) { r.setAttribute("opacity", "0"); return; }
      r.setAttribute("opacity", "1");
      r.style.transform = "translate(" + p[0] + "px," + p[1] + "px)";
      r._clamp.setAttribute("opacity", st.c && p[0] === EX ? "1" : "0");
    });
    plate.style.transform = "translateY(" + (st.e + 80) + "px)";
    pcb.setAttribute("opacity", st.pcb ? "1" : "0");
    Object.keys(sensors).forEach(function (k) {
      var on = st.s.indexOf(+k) >= 0;
      sensors[k].setAttribute("fill", on ? "#1f5fe0" : "#fff");
      sensors[k].nextSibling.style.fill = on ? "#fff" : "#14202e";
    });
  }
  apply(0);
  player.addEventListener("stepchange", function (e) { apply(e.detail.index); });
})();
