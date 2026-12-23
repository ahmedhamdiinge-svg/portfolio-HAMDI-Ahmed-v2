/* Octagramme Octalysis : scores par Core Drive relevés sur les tableaux
   de bord de l'application pour les trois terrains de validation. */
(function () {
  "use strict";
  var root = document.getElementById("radar");
  if (!root) return;
  var CD = ["Sens épique et vocation", "Développement et accomplissement", "Créativité et feedback", "Propriété et possession",
    "Influence sociale et appartenance", "Rareté et impatience", "Imprévisibilité et curiosité", "Perte et évitement"];
  var DATA = {
    orexa: { score: "5,2", n: "10 opérateurs, ligne d’assemblage automobile", v: [3.0, 3.3, 3.5, 3.3, 8.0, 3.3, 8.7, 8.6] },
    oria: { score: "6,5", n: "10 étudiants, TP Usine École", v: [5.6, 7.3, 6.9, 6.4, 6.2, 6.6, 6.7, 6.0] },
    pjt: { score: "6,3", n: "9 participants, projet de conception en équipe", v: [7.0, 8.0, 7.5, 7.9, 4.2, 6.3, 4.7, 4.5] }
  };
  var NS = "http://www.w3.org/2000/svg";
  function el(n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; }
  var cx = 200, cy = 200, R = 150;
  function pt(i, v) { var a = -Math.PI / 2 + i * Math.PI / 4; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; }

  var svg = el("svg", { viewBox: "0 0 400 400", class: "chart", role: "img" });
  [2, 4, 6, 8, 10].forEach(function (r) {
    var p = []; for (var i = 0; i < 8; i++) p.push(pt(i, r).join(","));
    svg.appendChild(el("polygon", { points: p.join(" "), fill: "none", stroke: r === 10 ? "#14202e" : "#e2e7ec" }));
    svg.appendChild(el("text", { x: cx + 3, y: cy - R * r / 10 + 11, style: "font-size:10px;fill:#7a8592" }, r));
  });
  for (var i = 0; i < 8; i++) {
    var e = pt(i, 10), l = pt(i, 11.4);
    svg.appendChild(el("line", { x1: cx, y1: cy, x2: e[0], y2: e[1], stroke: "#e2e7ec" }));
    svg.appendChild(el("text", { x: l[0], y: l[1] + 4, "text-anchor": "middle", style: "font-weight:600;fill:#14202e" }, "CD" + (i + 1)));
  }
  var poly = el("polygon", { fill: "rgba(31,95,224,.18)", stroke: "#1f5fe0", "stroke-width": 2 });
  poly.style.transition = "all .4s ease";
  svg.appendChild(poly);
  var dots = [];
  for (var k = 0; k < 8; k++) { var d = el("circle", { r: 3.5, fill: "#1f5fe0" }); svg.appendChild(d); dots.push(d); }
  root.querySelector("[data-radar]").appendChild(svg);

  var list = root.querySelector("[data-list]");
  list.innerHTML = CD.map(function (name, i) {
    return '<li><span class="cd">CD' + (i + 1) + '</span><span>' + name + '<span class="bar"><i></i></span></span><span class="v"></span></li>';
  }).join("");
  var rows = list.querySelectorAll("li");

  function show(key) {
    var d = DATA[key];
    poly.setAttribute("points", d.v.map(function (v, i) { return pt(i, v).join(","); }).join(" "));
    d.v.forEach(function (v, i) {
      var p = pt(i, v); dots[i].setAttribute("cx", p[0]); dots[i].setAttribute("cy", p[1]);
      rows[i].querySelector(".v").textContent = v.toFixed(1).replace(".", ",");
      rows[i].querySelector(".bar i").style.width = v * 10 + "%";
    });
    root.querySelector("[data-score]").textContent = d.score;
    root.querySelector("[data-n]").textContent = d.n;
    svg.setAttribute("aria-label", "Octagramme " + key.toUpperCase() + " : score global " + d.score + " sur 10");
  }
  root.addEventListener("change", function (e) { if (e.target.name === "ctx") show(e.target.value); });
  show("orexa");
})();
