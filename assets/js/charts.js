/* Graphiques à barres horizontales générés depuis un tableau HTML.
   Sans JavaScript, le tableau reste affiché ; avec, il devient un SVG
   et le tableau est conservé pour les lecteurs d'écran. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(n, a, txt) {
    var e = document.createElementNS(NS, n);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    return e;
  }
  function fmt(v) { return String(v).replace(".", ","); }

  Array.prototype.forEach.call(document.querySelectorAll("[data-hbar]"), function (box) {
    var table = box.querySelector("table");
    if (!table) return;
    var unit = box.getAttribute("data-unit") || "";
    var rows = Array.prototype.map.call(table.tBodies[0].rows, function (tr) {
      return {
        label: tr.cells[0].textContent.trim(),
        value: parseFloat(tr.cells[1].textContent.replace(",", ".")),
        extra: tr.cells[2] ? tr.cells[2].textContent.trim() : "",
        hi: tr.hasAttribute("data-hi")
      };
    });
    var max = parseFloat(box.getAttribute("data-max")) || Math.max.apply(null, rows.map(function (r) { return r.value; }));
    var labelW = parseFloat(box.getAttribute("data-label-width") || "210");
    var extraW = rows.some(function (r) { return r.extra; }) ? 110 : 0;
    var W = 720, rowH = 38, top = 8, H = top + rows.length * rowH + 26;
    var plotW = W - labelW - 60 - extraW;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "chart", role: "img", "aria-label": box.getAttribute("data-title") || "" });
    // graduations
    var ticks = parseInt(box.getAttribute("data-ticks") || "4", 10);
    for (var t = 0; t <= ticks; t++) {
      var x = labelW + plotW * t / ticks;
      svg.appendChild(el("line", { x1: x, x2: x, y1: top - 4, y2: H - 22, class: "grid" }));
      svg.appendChild(el("text", { x: x, y: H - 6, "text-anchor": "middle" }, fmt(Math.round(max * t / ticks * 10) / 10) + (t === ticks ? " " + unit : "")));
    }
    rows.forEach(function (r, i) {
      var y = top + i * rowH;
      svg.appendChild(el("text", { x: labelW - 12, y: y + rowH / 2 + 4, "text-anchor": "end", class: "lbl" }, r.label));
      var w = Math.max(1, plotW * r.value / max);
      svg.appendChild(el("rect", { x: labelW, y: y + 8, width: w, height: rowH - 16, class: "bar" + (r.hi ? " hi" : "") }));
      svg.appendChild(el("text", { x: labelW + w + 8, y: y + rowH / 2 + 4, class: "val" }, fmt(r.value) + " " + unit));
      if (r.extra) svg.appendChild(el("text", { x: W - 4, y: y + rowH / 2 + 4, "text-anchor": "end" }, r.extra));
    });
    svg.appendChild(el("line", { x1: labelW, x2: labelW, y1: top - 4, y2: H - 22, class: "axis" }));
    table.parentNode.insertBefore(svg, table);
    var sr = document.createElement("div");
    sr.className = "visually-hidden";
    table.parentNode.insertBefore(sr, table);
    sr.appendChild(table);
  });
})();
