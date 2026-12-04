/* patentenautica: the chart lab. A training chart of an imaginary sea in Mercator projection, the tools to work on it,
   and exercises generated with new numbers every time, in the format of the exam. */
(function () {
  "use strict";
  var RAD = Math.PI / 180, RE = 180 * 60 / Math.PI;
  var LAT0 = 42 * 60 + 20, NLAT = 30, NLON = 50, PXL = 18, MG = 46;          // origin 42°20' N 010°00' E; positions are [lon, lat] in minutes from it
  function mp(lat) { return RE * Math.log(Math.tan(Math.PI / 4 + (LAT0 + lat) / 60 * RAD / 2)); }
  var MPTOP = mp(NLAT), CW = NLON * PXL, CH = (MPTOP - mp(0)) * PXL, VW = CW + 2 * MG, VH = CH + 2 * MG;
  function X(lon) { return MG + lon * PXL; }
  function Y(lat) { return MG + (MPTOP - mp(lat)) * PXL; }
  function LON(x) { return (x - MG) / PXL; }
  function LAT(y) { return (2 * Math.atan(Math.exp((MPTOP - (y - MG) / PXL) / RE)) - Math.PI / 2) / RAD * 60 - LAT0; }
  function norm(a) { return ((a % 360) + 360) % 360; }
  function course(a, b) {                              // rhumb line from a to b: course in degrees, distance in miles
    var dl = b[0] - a[0], c = Math.atan2(dl, mp(b[1]) - mp(a[1])), dlat = b[1] - a[1];
    return { c: norm(c / RAD), d: Math.abs(dlat) > 1e-6 ? Math.abs(dlat / Math.cos(c)) : Math.abs(dl) * Math.cos((LAT0 + a[1]) / 60 * RAD) };
  }
  function dest(a, c, d) {
    var cr = c * RAD, lat = a[1] + d * Math.cos(cr);
    return [Math.abs(Math.cos(cr)) > 1e-6 ? a[0] + (mp(lat) - mp(a[1])) * Math.tan(cr) : a[0] + d * Math.sin(cr) / Math.cos((LAT0 + a[1]) / 60 * RAD), lat];
  }
  function cross(a, ba, b, bb) {                       // where the line from a along bearing ba meets the line from b along bb
    var x1 = X(a[0]), y1 = Y(a[1]), x2 = X(b[0]), y2 = Y(b[1]), d1 = [Math.sin(ba * RAD), -Math.cos(ba * RAD)], d2 = [Math.sin(bb * RAD), -Math.cos(bb * RAD)];
    var den = d1[0] * d2[1] - d1[1] * d2[0], t = ((x2 - x1) * d2[1] - (y2 - y1) * d2[0]) / den;
    return [LON(x1 + d1[0] * t), LAT(y1 + d1[1] * t)];
  }
  function num(x, d) { return (+x).toFixed(d == null ? 1 : d).replace(".", ","); }
  function d3(a) { return ("00" + Math.round(norm(a)) % 360).slice(-3) + "°"; }
  function prime(x) { var s = (+x).toFixed(1).split("."); return (s[0].length < 2 ? "0" : "") + s[0] + "'," + s[1]; }      // 31',4 as on Italian charts
  function fLat(lat) { return "42° " + prime(20 + lat) + " N"; }
  function fLon(lon) { return "010° " + prime(lon) + " E"; }
  function fPos(p) { return fLat(p[1]) + " · " + fLon(p[0]); }
  function clock(min) { min = Math.round(min); return ("0" + Math.floor(min / 60) % 24).slice(-2) + ":" + ("0" + min % 60).slice(-2); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function r1(x) { return Math.round(x * 10) / 10; }

  // ---------------------------------------------------------------- the imaginary sea
  var LAND = [
    [[34, 30], [33.2, 28.6], [34.5, 27.2], [33, 25.8], [35.5, 24.6], [38.5, 23.4], [40.2, 21.5], [41, 19.6], [40, 18], [37.5, 16.6], [35.8, 15.2], [34.2, 13], [33.6, 12.4], [35, 11.2], [37.8, 10.8], [40.5, 9], [42, 6.5], [43.5, 3.5], [44, 0], [50, 0], [50, 30]],
    [[8.4, 7.2], [8, 9.5], [9.5, 11.2], [12.5, 11.8], [15.5, 10.6], [17.2, 8.6], [16.4, 6.4], [13.8, 5.2], [10.6, 5.6]],
    [[9, 24.4], [10.2, 25.3], [11.6, 24.6], [11.2, 23.4], [9.8, 23.2]],
    [[26.1, 6], [26.5, 6.4], [26.9, 6], [26.5, 5.6]], [[21.85, 17.5], [22, 17.65], [22.15, 17.5], [22, 17.35]]
  ];
  // name, position, kind (f lighthouse, l small light, t tower, b buoy, p point of land, m peak), light, can a route start or end here
  var MARKS = [
    ["Faro di Capo Tramontana", [33, 25.8], "f", "Lam.(3) 15s 48m 18M", 1], ["Faro di Punta Corallo", [33.6, 12.4], "f", "Lam.(2) 10s 35m 15M", 1], ["Faro di Isola Lanterna", [11.6, 24.6], "f", "Lam. 5s 28m 12M", 1],
    ["Scoglio del Gabbiano", [22, 17.5], "l", "Lam.(2) 6s 10m 5M", 1], ["Punta Grecale", [15.5, 10.6], "p", "", 1], ["Faro di Punta Libeccio", [8.4, 7.2], "f", "Lam.L. 10s 40m 14M", 1],
    ["Punta Ostro", [13.8, 5.2], "p", "", 1], ["Isolotto Formica", [26.5, 6], "l", "Lam. 3s 8m 5M", 1], ["Torre Saracena", [38.5, 23.4], "t", "", 0], ["Fanale di Porto Brezza", [40, 18], "l", "Lam. V. 4s 7m 4M", 1],
    ["Boa della Secca della Medusa", [24, 25.2], "b", "Sc.(6)+Lam.L. 15s", 1], ["Monte Verde", [12.4, 8.6], "m", "412", 0]
  ];
  var SEA = [["MARE DEI VENTI", 22, 21.5, 15], ["Canale della Lanterna", 16, 27.6, 10], ["Golfo delle Sirene", 37.4, 20.9, 10], ["Isola Verdemare", 12.6, 9.9, 11], ["I. Lanterna", 10.3, 22.6, 9.5], ["Secca della Medusa", 24, 27, 9.5]];
  var DEV = [2, 4, 5, 4, 2, 0, -2, -4, -5, -4, -2, 0];                     // deviation every 30° of heading
  function dev(h) { h = norm(h); var i = Math.floor(h / 30), f = h / 30 - i; return DEV[i] + (DEV[(i + 1) % 12] - DEV[i]) * f; }
  var YEAR = new Date().getFullYear(), DECL = Math.round((110 + 7 * (YEAR - 2016)) / 30) / 2;   // 1°50' E in 2016, 7' more each year, to the half degree
  function inLand(p) {
    return LAND.some(function (poly) {
      var inside = false;
      for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > p[1]) !== (poly[j][1] > p[1]) && p[0] < (poly[j][0] - poly[i][0]) * (p[1] - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) inside = !inside;
      return inside;
    });
  }
  function clearWay(a, b) { for (var f = 0.06; f < 0.95; f += 0.022) if (inLand([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])) return false; return true; }
  function onChart(p, m) { m = m || 1; return p[0] > m && p[0] < 33 && p[1] > m && p[1] < NLAT - m && !inLand(p); }
  function offLand(p) { return LAND.every(function (poly) { return poly.every(function (v) { return Math.hypot((v[0] - p[0]) * 0.74, v[1] - p[1]) > 1.3; }); }); }
  function seaPoint() { for (var n = 0; n < 400; n++) { var p = [Math.round((3 + Math.random() * 28) * 2) / 2, Math.round((3 + Math.random() * 24) * 2) / 2]; if (onChart(p, 2) && offLand(p)) return p; } return [20, 14]; }
  var LEGS = [];
  MARKS.forEach(function (a, i) { MARKS.forEach(function (b, j) { if (i !== j && a[4] && b[4] && clearWay(a[1], b[1])) LEGS.push([a, b, course(a[1], b[1])]); }); });

  function staticChart() {
    var g = '<rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="#f7f3e6"/><rect x="' + MG + '" y="' + MG + '" width="' + CW + '" height="' + CH + '" fill="#fbfdff"/><clipPath id="chc"><rect x="' + MG + '" y="' + MG + '" width="' + CW + '" height="' + CH + '"/></clipPath><g clip-path="url(#chc)">';
    var paths = LAND.map(function (poly) { return "M" + poly.map(function (p) { return X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join(" L") + "Z"; });
    paths.forEach(function (d) { g += '<path d="' + d + '" fill="none" stroke="#d3e8f6" stroke-width="40" stroke-linejoin="round"/>'; });
    paths.forEach(function (d) { g += '<path d="' + d + '" fill="none" stroke="#b9daf0" stroke-width="16" stroke-linejoin="round"/>'; });
    g += '<ellipse cx="' + X(24) + '" cy="' + Y(26.1) + '" rx="26" ry="15" fill="#b9daf0" stroke="#2f6fd6" stroke-width="0.8" stroke-dasharray="3 3"/>';
    var i, j;
    for (i = 0; i <= NLON; i += 5) g += '<line x1="' + X(i) + '" y1="' + MG + '" x2="' + X(i) + '" y2="' + (MG + CH) + '" stroke="#9aa9b8" stroke-width="0.5"/>';
    for (i = 0; i <= NLAT; i += 5) g += '<line x1="' + MG + '" y1="' + Y(i) + '" x2="' + (MG + CW) + '" y2="' + Y(i) + '" stroke="#9aa9b8" stroke-width="0.5"/>';
    for (i = 0; i < 150; i++) {                                              // soundings: deeper away from the land
      var p = [(i * 37.71 + 3) % 50, (i * 23.37 + 2) % 30];
      if (inLand(p)) continue;
      var dmin = 99;
      LAND.forEach(function (poly) { poly.forEach(function (v) { dmin = Math.min(dmin, Math.hypot((v[0] - p[0]) * 0.74, v[1] - p[1])); }); });
      if (dmin < 0.5) continue;
      g += '<text x="' + X(p[0]).toFixed(1) + '" y="' + Y(p[1]).toFixed(1) + '" font-size="9" fill="#55657a" text-anchor="middle" font-style="italic">' + Math.round(4 + dmin * 13 + (i * 7) % 9) + "</text>";
    }
    paths.forEach(function (d) { g += '<path d="' + d + '" fill="#f1e2b6" stroke="#8a7a4c" stroke-width="1.1" stroke-linejoin="round"/>'; });
    SEA.forEach(function (s) { g += '<text x="' + X(s[1]) + '" y="' + Y(s[2]) + '" font-size="' + s[3] + '" fill="#4a5a70" text-anchor="middle" font-style="italic" letter-spacing="' + (s[3] > 12 ? 3 : 0.4) + '">' + s[0] + "</text>"; });
    // compass rose: true outside, magnetic inside
    var cx = X(4.6), cy = Y(15.5), k;
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="64" fill="none" stroke="#b0148c" stroke-width="0.7"/><circle cx="' + cx + '" cy="' + cy + '" r="44" fill="none" stroke="#b0148c" stroke-width="0.5"/>';
    for (k = 0; k < 360; k += 5) {
      var s1 = Math.sin(k * RAD), c1 = -Math.cos(k * RAD), len = k % 30 ? (k % 10 ? 3 : 5) : 8, km = k + 3, s2 = Math.sin(km * RAD), c2 = -Math.cos(km * RAD);
      g += '<line x1="' + (cx + s1 * 64) + '" y1="' + (cy + c1 * 64) + '" x2="' + (cx + s1 * (64 - len)) + '" y2="' + (cy + c1 * (64 - len)) + '" stroke="#b0148c" stroke-width="0.6"/>';
      if (k % 10 === 0) g += '<line x1="' + (cx + s2 * 44) + '" y1="' + (cy + c2 * 44) + '" x2="' + (cx + s2 * (44 - (k % 30 ? 3 : 6))) + '" y2="' + (cy + c2 * (44 - (k % 30 ? 3 : 6))) + '" stroke="#b0148c" stroke-width="0.5"/>';
      if (k % 30 === 0) g += '<text x="' + (cx + s1 * 74) + '" y="' + (cy + c1 * 74 + 3) + '" font-size="8.5" fill="#b0148c" text-anchor="middle">' + ("00" + k).slice(-3) + "</text>";
    }
    g += '<text x="' + cx + '" y="' + (cy - 6) + '" font-size="8" fill="#b0148c" text-anchor="middle">Decl. 1°50\' E (2016)</text><text x="' + cx + '" y="' + (cy + 6) + '" font-size="8" fill="#b0148c" text-anchor="middle">aumento annuo 7\'</text>';
    MARKS.forEach(function (m) {
      var x = X(m[1][0]), y = Y(m[1][1]), left = m[1][0] > 30 && m[2] !== "t", tx = left ? x - 9 : x + 9, an = left ? "end" : "start";
      if (m[2] === "f" || m[2] === "l") g += '<path d="M' + x + " " + (y - 6) + ' l1.6 4 h4.2 l-3.4 2.8 l1.3 4.2 l-3.7 -2.6 l-3.7 2.6 l1.3 -4.2 l-3.4 -2.8 h4.2Z" fill="#111"/><path d="M' + (x + 3) + " " + (y + 2) + ' l15 -7 l-3 10Z" fill="#b0148c" opacity="0.85"/>';
      else if (m[2] === "b") g += '<path d="M' + (x - 4) + " " + (y + 4) + " L" + x + " " + (y - 7) + " L" + (x + 4) + " " + (y + 4) + 'Z" fill="#f2c230" stroke="#111" stroke-width="0.8"/><circle cx="' + x + '" cy="' + (y + 4) + '" r="1.6" fill="#111"/>';
      else if (m[2] === "m") g += '<path d="M' + (x - 5) + " " + (y + 3) + " L" + x + " " + (y - 5) + " L" + (x + 5) + " " + (y + 3) + '" fill="none" stroke="#6b5a2a" stroke-width="1.2"/><circle cx="' + x + '" cy="' + y + '" r="1.3" fill="#111"/>';
      else g += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#fbfdff" stroke="#111" stroke-width="1.1"/><circle cx="' + x + '" cy="' + y + '" r="1.2" fill="#111"/>';
      g += '<text x="' + tx + '" y="' + (y - 7) + '" font-size="10" fill="#111" font-weight="600" text-anchor="' + an + '">' + m[0] + (m[2] === "m" ? " (" + m[3] + ")" : "") + "</text>";
      if (m[3] && m[2] !== "m") g += '<text x="' + tx + '" y="' + (y + 13) + '" font-size="8" fill="#b0148c" text-anchor="' + an + '">' + m[3] + "</text>";
    });
    g += "</g>";
    // the border: latitude scale left and right, longitude scale top and bottom, with a tick every 0,2'
    g += '<rect x="' + MG + '" y="' + MG + '" width="' + CW + '" height="' + CH + '" fill="none" stroke="#111" stroke-width="1.4"/>';
    for (i = 0; i <= NLAT * 5; i++) {
      var la = i / 5, y0 = Y(la), big = i % 5 === 0, w = big ? (i % 25 === 0 ? 14 : 10) : 5;
      g += '<line x1="' + (MG - w) + '" y1="' + y0 + '" x2="' + MG + '" y2="' + y0 + '" stroke="#111" stroke-width="' + (big ? 0.9 : 0.4) + '"/><line x1="' + (MG + CW) + '" y1="' + y0 + '" x2="' + (MG + CW + w) + '" y2="' + y0 + '" stroke="#111" stroke-width="' + (big ? 0.9 : 0.4) + '"/>';
      if (i % 25 === 0) g += '<text x="' + (MG - 16) + '" y="' + (y0 + 3) + '" font-size="9.5" fill="#111" text-anchor="end">' + (20 + la) + "'</text>" + '<text x="' + (MG + CW + 16) + '" y="' + (y0 + 3) + '" font-size="9.5" fill="#111">' + (20 + la) + "'</text>";
      else if (big) g += '<text x="' + (MG - 12) + '" y="' + (y0 + 2.5) + '" font-size="6.5" fill="#444" text-anchor="end">' + (20 + la) + "</text>";
    }
    for (j = 0; j <= NLON * 5; j++) {
      var lo = j / 5, x0 = X(lo), bg = j % 5 === 0, hh = bg ? (j % 25 === 0 ? 14 : 10) : 5;
      g += '<line x1="' + x0 + '" y1="' + (MG + CH) + '" x2="' + x0 + '" y2="' + (MG + CH + hh) + '" stroke="#111" stroke-width="' + (bg ? 0.9 : 0.4) + '"/><line x1="' + x0 + '" y1="' + MG + '" x2="' + x0 + '" y2="' + (MG - hh) + '" stroke="#111" stroke-width="' + (bg ? 0.9 : 0.4) + '"/>';
      if (j % 25 === 0) g += '<text x="' + x0 + '" y="' + (MG + CH + 25) + '" font-size="9.5" fill="#111" text-anchor="middle">' + (lo < 10 ? "0" : "") + lo + "'</text>" + '<text x="' + x0 + '" y="' + (MG - 17) + '" font-size="9.5" fill="#111" text-anchor="middle">' + (lo < 10 ? "0" : "") + lo + "'</text>";
      else if (bg) g += '<text x="' + x0 + '" y="' + (MG + CH + 19) + '" font-size="6.5" fill="#444" text-anchor="middle">' + lo + "</text>";
    }
    g += '<text x="' + (MG - 4) + '" y="' + (MG - 30) + '" font-size="10" fill="#111" font-weight="700">42° N</text><text x="' + (MG + CW + 4) + '" y="' + (MG + CH + 38) + '" font-size="10" fill="#111" font-weight="700" text-anchor="end">010° E</text>';
    g += '<text x="' + VW / 2 + '" y="' + (VH - 6) + '" font-size="9" fill="#555" text-anchor="middle">Carta didattica PN-1 · mare immaginario · proiezione di Mercatore · scala 1:100 000 circa · fondali in metri · non valida per la navigazione</text>';
    return g;
  }
  var STATIC = null;

  // ---------------------------------------------------------------- the chart on the page, with its tools
  function mount(host, help) {
    STATIC = STATIC || staticChart();
    host.innerHTML = '<div class="ch-wrap"><div class="ch-tools"><button type="button" data-t="pan">Sposta</button><button type="button" data-t="line" class="on">Rotta</button><button type="button" data-t="pt">Punto</button>' +
      '<span class="gap"></span><button type="button" data-z="1.5" aria-label="Ingrandisci">+</button><button type="button" data-z="0.667" aria-label="Riduci">−</button><button type="button" data-z="0">Tutta</button>' +
      '<button type="button" data-a="undo">Annulla</button><button type="button" data-a="wipe">Pulisci</button></div>' +
      '<div class="ch-tools"><label>Rilevamento da <select class="ch-lm"></select></label><label>per <input class="ch-brg" type="number" min="0" max="359" inputmode="numeric" style="width:4.6em" aria-label="Rilevamento in gradi">°</label><button type="button" data-a="ray">Traccia</button>' +
      '<span class="gap"></span><label><input type="checkbox" class="ch-help"' + (help ? " checked" : "") + '>Mostra le misure in numeri</label></div>' +
      '<svg class="ch-svg" viewBox="0 0 ' + VW + " " + VH + '" role="img" aria-label="Carta nautica didattica">' + STATIC + '<g class="ov"></g><g class="fx"></g></svg><p class="ch-read" aria-live="polite">Scegli Rotta e trascina da un punto all\'altro: i fari e le punte attirano il tracciato. Con due dita, o con Sposta, muovi e ingrandisci la carta.</p></div>';
    var svg = host.querySelector("svg"), ov = host.querySelector(".ov"), read = host.querySelector(".ch-read"), sel = host.querySelector(".ch-lm"), helpBox = host.querySelector(".ch-help");
    host.querySelectorAll(".ch-tools select, .ch-tools input[type=number]").forEach(function (e) { e.style.cssText = "background:#1a3350;color:#e7ebf0;border:1px solid #35506e;border-radius:7px;padding:4px 6px;font:inherit"; });
    MARKS.forEach(function (m, n) { var o = document.createElement("option"); o.value = n; o.textContent = m[0]; sel.appendChild(o); });
    var view = { x: 0, y: 0, w: VW }, tool = "line", items = [], sol = [], draft = null, ptrs = {}, pinch = null, letters = 0;
    function setView() { view.w = Math.max(VW / 9, Math.min(VW, view.w)); var hgt = view.w * VH / VW; view.x = Math.max(0, Math.min(VW - view.w, view.x)); view.y = Math.max(0, Math.min(VH - hgt, view.y)); svg.setAttribute("viewBox", view.x + " " + view.y + " " + view.w + " " + hgt); paint(); }
    function at(e) { var r = svg.getBoundingClientRect(); return [view.x + (e.clientX - r.left) / r.width * view.w, view.y + (e.clientY - r.top) / r.height * view.w * VH / VW]; }
    function snap(xy) {
      var best = null, bd = 13 * view.w / VW + 5;
      MARKS.forEach(function (m) { var d = Math.hypot(X(m[1][0]) - xy[0], Y(m[1][1]) - xy[1]); if (d < bd) { bd = d; best = m; } });
      items.forEach(function (it) { (it.k === "pt" ? [it.p] : it.k === "line" ? [it.a, it.b] : []).forEach(function (p) { var d = Math.hypot(X(p[0]) - xy[0], Y(p[1]) - xy[1]); if (d < bd * 0.7) { bd = d; best = ["", p]; } }); });
      return best ? best[1].slice() : [LON(xy[0]), LAT(xy[1])];
    }
    function L(a, b, col, w, dash) { return '<line x1="' + X(a[0]).toFixed(1) + '" y1="' + Y(a[1]).toFixed(1) + '" x2="' + X(b[0]).toFixed(1) + '" y2="' + Y(b[1]).toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + ' stroke-linecap="round"/>'; }
    function T(p, s, col, dx, dy, size) { return '<text x="' + (X(p[0]) + (dx || 0)).toFixed(1) + '" y="' + (Y(p[1]) + (dy || 0)).toFixed(1) + '" font-size="' + (size || 11) + '" font-weight="700" fill="' + col + '" stroke="#fbfdff" stroke-width="3" paint-order="stroke">' + s + "</text>"; }
    function dot(p, col) { return '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="3.4" fill="' + col + '" stroke="#fff" stroke-width="1"/>'; }
    function paint() {
      var z = view.w / VW, hgt = view.w * VH / VW, g = "", last = draft || items[items.length - 1], i;
      function shape(it, col) {
        if (it.k === "line") { var c = course(it.a, it.b); return L(it.a, it.b, col, 1.6) + dot(it.a, col) + dot(it.b, col) + (it.n ? T(it.a, it.n[0], col, 6, -6) + T(it.b, it.n[1], col, 6, -6) : "") + (it.t ? T([(it.a[0] + it.b[0]) / 2, (it.a[1] + it.b[1]) / 2], it.t, col, 6, 12, 10) : ""); }
        if (it.k === "pt") return dot(it.p, col) + T(it.p, it.n || "", col, 6, -6);
        if (it.k === "ray") return L(it.a, dest(it.a, it.c, it.d || 40), col, 1.3, it.dash || "") + (it.t ? T(dest(it.a, it.c, Math.min(3, (it.d || 40) / 2)), it.t, col, 5, -4, 9.5) : "");
        return "";
      }
      items.forEach(function (it) { g += shape(it, "#0b5cad"); });
      sol.forEach(function (it) { g += shape(it, "#c2410c"); });
      if (draft) g += shape(draft, "#0b5cad");
      if (last && last.k === "pt" || last && last.k === "line") {             // dashed guides from a point to the scales
        var p = last.k === "pt" ? last.p : last.b;
        g += '<line x1="' + view.x + '" y1="' + Y(p[1]) + '" x2="' + X(p[0]) + '" y2="' + Y(p[1]) + '" stroke="#c2410c" stroke-width="' + 0.7 * Math.max(z, 0.4) + '" stroke-dasharray="4 4"/><line x1="' + X(p[0]) + '" y1="' + Y(p[1]) + '" x2="' + X(p[0]) + '" y2="' + (view.y + hgt) + '" stroke="#c2410c" stroke-width="' + 0.7 * Math.max(z, 0.4) + '" stroke-dasharray="4 4"/>';
      }
      if (last && last.k === "line") {                                        // a protractor on the start of the line
        var cx = X(last.a[0]), cy = Y(last.a[1]), R = 78;
        g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#b0148c" stroke-width="0.6" opacity="0.8"/>';
        for (i = 0; i < 360; i += z < 0.45 ? 1 : 5) {
          var s = Math.sin(i * RAD), c0 = -Math.cos(i * RAD), ln = i % 10 ? (i % 5 ? 2.5 : 4) : 7;
          g += '<line x1="' + (cx + s * R) + '" y1="' + (cy + c0 * R) + '" x2="' + (cx + s * (R - ln)) + '" y2="' + (cy + c0 * (R - ln)) + '" stroke="#b0148c" stroke-width="0.5"/>';
          if (i % 30 === 0 || (z < 0.45 && i % 10 === 0)) g += '<text x="' + (cx + s * (R + 8)) + '" y="' + (cy + c0 * (R + 8) + 2.5) + '" font-size="' + (z < 0.45 ? 5.5 : 7.5) + '" fill="#b0148c" text-anchor="middle">' + ("00" + i).slice(-3) + "</text>";
        }
      }
      // sliding scales on the left and bottom edges of what you see, so that they stay readable when zoomed in
      var bw = 30 * z, step = z < 0.3 ? 0.1 : z < 0.62 ? 0.2 : 1, lab = z < 0.3 ? 0.5 : z < 0.62 ? 1 : 5, fs = 9 * z;
      g += '<rect x="' + view.x + '" y="' + view.y + '" width="' + bw + '" height="' + hgt + '" fill="#fff" opacity="0.86"/><rect x="' + view.x + '" y="' + (view.y + hgt - bw) + '" width="' + view.w + '" height="' + bw + '" fill="#fff" opacity="0.86"/>';
      var la0 = Math.max(0, Math.floor(LAT(view.y + hgt) / step) * step), la1 = Math.min(NLAT, LAT(view.y)), lo0 = Math.max(0, Math.floor(LON(view.x) / step) * step), lo1 = Math.min(NLON, LON(view.x + view.w));
      for (var a = la0; a <= la1 + 1e-6; a += step) {
        var whole = Math.abs(a - Math.round(a)) < 1e-6, isLab = Math.abs(a / lab - Math.round(a / lab)) < 1e-6, yy = Y(a);
        g += '<line x1="' + (view.x + bw) + '" y1="' + yy + '" x2="' + (view.x + bw - (whole ? 9 : 4) * z) + '" y2="' + yy + '" stroke="#111" stroke-width="' + (whole ? 1 : 0.5) * z + '"/>';
        if (isLab) g += '<text x="' + (view.x + 2 * z) + '" y="' + (yy + fs * 0.35) + '" font-size="' + fs + '" fill="#111">' + num(20 + a, lab < 1 ? 1 : 0) + "'</text>";
      }
      for (var o = lo0; o <= lo1 + 1e-6; o += step) {
        var wh = Math.abs(o - Math.round(o)) < 1e-6, il = Math.abs(o / lab - Math.round(o / lab)) < 1e-6, xx = X(o);
        g += '<line x1="' + xx + '" y1="' + (view.y + hgt - bw) + '" x2="' + xx + '" y2="' + (view.y + hgt - bw + (wh ? 9 : 4) * z) + '" stroke="#111" stroke-width="' + (wh ? 1 : 0.5) * z + '"/>';
        if (il && xx > view.x + bw * 1.6) g += '<text x="' + xx + '" y="' + (view.y + hgt - 4 * z) + '" font-size="' + fs + '" fill="#111" text-anchor="middle">' + num(o, lab < 1 ? 1 : 0) + "'</text>";
      }
      if (last && last.k === "line") {                                        // the opening of the dividers, carried to the latitude scale
        var cc = course(last.a, last.b), mid = (last.a[1] + last.b[1]) / 2, y1 = Y(mid + cc.d / 2), y2 = Y(mid - cc.d / 2), bx = view.x + bw + 6 * z;
        g += '<line x1="' + bx + '" y1="' + y1 + '" x2="' + bx + '" y2="' + y2 + '" stroke="#c2410c" stroke-width="' + 3 * z + '"/><line x1="' + (bx - 8 * z) + '" y1="' + y1 + '" x2="' + (bx + 5 * z) + '" y2="' + y1 + '" stroke="#c2410c" stroke-width="' + 1.2 * z + '"/><line x1="' + (bx - 8 * z) + '" y1="' + y2 + '" x2="' + (bx + 5 * z) + '" y2="' + y2 + '" stroke="#c2410c" stroke-width="' + 1.2 * z + '"/>' +
          '<text x="' + (bx + 7 * z) + '" y="' + ((y1 + y2) / 2) + '" font-size="' + 8.5 * z + '" fill="#c2410c" font-weight="700">compasso</text>';
      }
      ov.innerHTML = g;
      say();
    }
    function say() {
      var last = draft || items[items.length - 1], hlp = helpBox.checked;
      if (!last) return;
      if (last.k === "line") {
        var c = course(last.a, last.b);
        read.innerHTML = hlp ? "Rotta vera <b>" + d3(c.c) + "</b> · distanza <b>" + num(c.d) + " M</b><br>da " + fPos(last.a) + "<br>a " + fPos(last.b)
          : "Leggi la rotta sul goniometro viola, dove lo taglia la linea. Per la distanza conta i primi coperti dalla barra arancione sulla scala delle latitudini: un primo è un miglio.";
      } else if (last.k === "pt") read.innerHTML = hlp ? "Punto " + (last.n || "") + ": <b>" + fPos(last.p) + "</b>" : "Segui i tratteggi fino alle scale: a sinistra leggi la latitudine, in basso la longitudine. Ogni trattino piccolo vale due decimi di primo.";
      else if (last.k === "ray") read.innerHTML = "Rilevamento " + d3(last.c + 180) + " tracciato: sei da qualche parte su questa retta.";
    }
    host.querySelectorAll("[data-t]").forEach(function (b) { b.addEventListener("click", function () { tool = b.dataset.t; host.querySelectorAll("[data-t]").forEach(function (x) { x.classList.toggle("on", x === b); }); svg.classList.toggle("pan", tool === "pan"); }); });
    host.querySelectorAll("[data-z]").forEach(function (b) { b.addEventListener("click", function () { var f = +b.dataset.z, cx = view.x + view.w / 2, cy = view.y + view.w * VH / VW / 2; view.w = f ? view.w / f : VW; view.x = cx - view.w / 2; view.y = cy - view.w * VH / VW / 2; setView(); }); });
    host.querySelector('[data-a="undo"]').addEventListener("click", function () { items.pop(); paint(); });
    host.querySelector('[data-a="wipe"]').addEventListener("click", function () { if (film) { film = null; fx.innerHTML = ""; } items = []; sol = []; letters = 0; paint(); read.textContent = "Carta pulita."; });
    host.querySelector('[data-a="ray"]').addEventListener("click", function () {
      var b = parseFloat(host.querySelector(".ch-brg").value);
      if (isNaN(b)) { read.textContent = "Scrivi il rilevamento vero in gradi, da 0 a 359."; return; }
      items.push({ k: "ray", a: MARKS[+sel.value][1], c: norm(b + 180), t: d3(b) }); paint();
    });
    helpBox.addEventListener("change", say);
    svg.addEventListener("pointerdown", function (e) {
      ptrs[e.pointerId] = [e.clientX, e.clientY];
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      var ids = Object.keys(ptrs);
      if (ids.length === 2) { draft = null; var p = ptrs[ids[0]], q = ptrs[ids[1]]; pinch = { d: Math.hypot(p[0] - q[0], p[1] - q[1]), w: view.w, c: at({ clientX: (p[0] + q[0]) / 2, clientY: (p[1] + q[1]) / 2 }) }; return; }
      var xy = at(e);
      if (tool === "line") draft = { k: "line", a: snap(xy), b: snap(xy) };
      else if (tool === "pan") pinch = { pan: xy };
    });
    svg.addEventListener("pointermove", function (e) {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(ptrs);
      if (ids.length === 2 && pinch && pinch.d) {
        var p = ptrs[ids[0]], q = ptrs[ids[1]], r = svg.getBoundingClientRect(), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        view.w = pinch.w * pinch.d / Math.max(20, Math.hypot(p[0] - q[0], p[1] - q[1]));
        view.w = Math.max(VW / 9, Math.min(VW, view.w));
        view.x = pinch.c[0] - (mx - r.left) / r.width * view.w; view.y = pinch.c[1] - (my - r.top) / r.height * view.w * VH / VW;
        setView();
      } else if (draft) { draft.b = snap(at(e)); paint(); }
      else if (pinch && pinch.pan) { var xy = at(e); view.x -= xy[0] - pinch.pan[0]; view.y -= xy[1] - pinch.pan[1]; setView(); }
    });
    function up(e) {
      var had = ptrs[e.pointerId];
      delete ptrs[e.pointerId];
      if (!had) return;
      if (draft) {
        if (Math.hypot(X(draft.a[0]) - X(draft.b[0]), Y(draft.a[1]) - Y(draft.b[1])) > 6) { var n = "ABCDEFGHJKLMNPQRSTUVWXYZ"; draft.n = [n[letters++ % 24], n[letters++ % 24]]; items.push(draft); }
        draft = null; paint();
      } else if (tool === "pt" && !pinch) { items.push({ k: "pt", p: snap(at(e)), n: "ABCDEFGHJKLMNPQRSTUVWXYZ"[letters++ % 24] }); paint(); }
      if (!Object.keys(ptrs).length) pinch = null;
    }
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", function (e) { delete ptrs[e.pointerId]; draft = null; pinch = null; paint(); });
    svg.addEventListener("wheel", function (e) {
      e.preventDefault();
      var c = at(e), r = svg.getBoundingClientRect(), f = e.deltaY > 0 ? 1.18 : 0.85;
      view.w = Math.max(VW / 9, Math.min(VW, view.w * f));
      view.x = c[0] - (e.clientX - r.left) / r.width * view.w; view.y = c[1] - (e.clientY - r.top) / r.height * view.w * VH / VW;
      setView();
    }, { passive: false });
    paint();

    // ---- the animated solution: a pencil draws, the protractor reads the angle, the dividers carry the distance to the scale
    var fx = svg.querySelector(".fx"), film = null;
    function ease(t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
    function P(p) { return [X(p[0]), Y(p[1])]; }
    function endOf(it) { return it.k === "ray" ? dest(it.a, it.c, it.d || 40) : it.b; }
    function pencil(x, y, z) {
      return '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(32) scale(" + z.toFixed(3) + ')">' +
        '<polygon points="0,0 -5.5,-13 5.5,-13" fill="#f3d19c" stroke="#7a5a2a" stroke-width="0.8"/><polygon points="0,0 -1.8,-4.3 1.8,-4.3" fill="#333"/>' +
        '<rect x="-5.5" y="-52" width="11" height="39" fill="#f59e0b" stroke="#9a5b06" stroke-width="0.8"/><line x1="0" y1="-52" x2="0" y2="-13" stroke="#d97706" stroke-width="1.2"/>' +
        '<rect x="-5.5" y="-57" width="11" height="5" fill="#aeb6c0"/><rect x="-5.5" y="-64" width="11" height="7" rx="2" fill="#f28b9b"/></g>';
    }
    function squadretta(a, b, z) {                                // a transparent set square lying along the line
      var A = P(a), B = P(b), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      if (ny > 0) { nx = -nx; ny = -ny; }
      var m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], h = 150 * z, w = Math.min(L * 0.9, 260 * z) / 2;
      var p1 = [m[0] - ux * w, m[1] - uy * w], p2 = [m[0] + ux * w, m[1] + uy * w], p3 = [m[0] - ux * w + nx * h * 0.6, m[1] - uy * w + ny * h * 0.6];
      var g = '<polygon points="' + [p1, p2, p3].map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" ") + '" fill="#7dd3fc" fill-opacity="0.22" stroke="#0369a1" stroke-opacity="0.7" stroke-width="' + 1.2 * z + '"/>';
      for (var i = 0; i <= 10; i++) { var q = [p1[0] + (p2[0] - p1[0]) * i / 10, p1[1] + (p2[1] - p1[1]) * i / 10]; g += '<line x1="' + q[0] + '" y1="' + q[1] + '" x2="' + (q[0] + nx * 7 * z) + '" y2="' + (q[1] + ny * 7 * z) + '" stroke="#0369a1" stroke-opacity="0.6" stroke-width="' + 0.8 * z + '"/>'; }
      return g;
    }
    function protractor(a, c, t, z) {                              // the angle from the meridian, sweeping clockwise from north
      var A = P(a), R = 62 * z, ang = c * t, g = "";
      g += '<line x1="' + A[0] + '" y1="' + (A[1] + R * 1.25) + '" x2="' + A[0] + '" y2="' + (A[1] - R * 1.35) + '" stroke="#0b5cad" stroke-width="' + 1.4 * z + '" stroke-dasharray="' + 5 * z + " " + 4 * z + '"/>';
      g += '<text x="' + A[0] + '" y="' + (A[1] - R * 1.42) + '" font-size="' + 10 * z + '" font-weight="800" fill="#0b5cad" text-anchor="middle">N</text>';
      g += '<circle cx="' + A[0] + '" cy="' + A[1] + '" r="' + R + '" fill="#fbcfe8" fill-opacity="0.25" stroke="#b0148c" stroke-width="' + 1 * z + '"/>';
      if (ang > 0.5) {
        var e = [A[0] + Math.sin(ang * RAD) * R * 0.72, A[1] - Math.cos(ang * RAD) * R * 0.72];
        g += '<path d="M' + A[0] + " " + (A[1] - R * 0.72) + " A" + R * 0.72 + " " + R * 0.72 + " 0 " + (ang > 180 ? 1 : 0) + " 1 " + e[0].toFixed(1) + " " + e[1].toFixed(1) + '" fill="none" stroke="#b0148c" stroke-width="' + 3 * z + '" stroke-linecap="round"/>';
      }
      var r2 = [A[0] + Math.sin(ang * RAD) * R, A[1] - Math.cos(ang * RAD) * R], lp = [A[0] + Math.sin((ang / 2) * RAD) * R * 0.42, A[1] - Math.cos((ang / 2) * RAD) * R * 0.42];
      g += '<line x1="' + A[0] + '" y1="' + A[1] + '" x2="' + r2[0] + '" y2="' + r2[1] + '" stroke="#b0148c" stroke-width="' + 1.6 * z + '"/>';
      g += '<text x="' + lp[0] + '" y="' + (lp[1] + 4 * z) + '" font-size="' + 13 * z + '" font-weight="800" fill="#86106b" stroke="#fff" stroke-width="' + 3 * z + '" paint-order="stroke" text-anchor="middle">' + d3(ang) + "</text>";
      return g;
    }
    function dividers(t1, t2, z, label) {                          // two legs and a hinge, standing on two points
      var m = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2], half = Math.hypot(t2[0] - t1[0], t2[1] - t1[1]) / 2, up = Math.max(half * 0.6, 46 * z);
      var ux = (t2[0] - t1[0]) / (2 * half || 1), uy = (t2[1] - t1[1]) / (2 * half || 1), nx = -uy, ny = ux;
      if (ny > 1e-6) { nx = -nx; ny = -ny; }
      if (Math.abs(ny) < 0.35 && nx < 0) { nx = -nx; ny = -ny; }       // standing on the scale: the hinge goes inside the chart
      var hx = m[0] + nx * up, hy = m[1] + ny * up, g = "";
      [t1, t2].forEach(function (tp) { g += '<line x1="' + hx + '" y1="' + hy + '" x2="' + tp[0] + '" y2="' + tp[1] + '" stroke="#4b5563" stroke-width="' + 3 * z + '" stroke-linecap="round"/><circle cx="' + tp[0] + '" cy="' + tp[1] + '" r="' + 2 * z + '" fill="#111"/>'; });
      g += '<line x1="' + hx + '" y1="' + hy + '" x2="' + (hx + nx * 16 * z) + '" y2="' + (hy + ny * 16 * z) + '" stroke="#374151" stroke-width="' + 4 * z + '" stroke-linecap="round"/><circle cx="' + hx + '" cy="' + hy + '" r="' + 5 * z + '" fill="#9ca3af" stroke="#374151" stroke-width="' + 1.2 * z + '"/>';
      if (label) g += '<text x="' + (Math.max(t1[0], t2[0]) + 12 * z) + '" y="' + (m[1] + 5 * z) + '" font-size="' + 14 * z + '" font-weight="800" fill="#c2410c" stroke="#fff" stroke-width="' + 3 * z + '" paint-order="stroke">' + label + "</text>";
      return g;
    }
    function fitPts(list, minW) {                                  // a view that frames these chart points
      var xs = [], ys = [];
      list.forEach(function (it) { (it.k === "pt" ? [it.p] : [it.a, endOf(it)]).forEach(function (p) { xs.push(X(p[0])); ys.push(Y(p[1])); }); });
      var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys), w = Math.max(minW, (x1 - x0) * 1.7 + 170, ((y1 - y0) * 1.7 + 170) * VW / VH);
      w = Math.min(VW, w);
      return { x: (x0 + x1) / 2 - w / 2 - 0.04 * w, y: (y0 + y1) / 2 - w * VH / VW / 2, w: w, ext: Math.max(x1 - x0, (y1 - y0) * VW / VH) };
    }
    function acts(ex) {                                            // the timeline: one scene per step of the written solution
      var st = ex.steps.map(function (h) { return h.replace(/<[^>]+>/g, ""); }), sc = st.map(function (t, i) { return { html: ex.steps[i], items: [] }; }), next = 0;
      ex.draw.forEach(function (it) {
        var key = it.t ? ((it.t.match(/\d{3}°/) || [])[0] || it.t.split(" ")[0]) : null, k = -1;
        if (key) for (var i = next; i < st.length; i++) if (st[i].indexOf(key) >= 0) { k = i; break; }
        if (k < 0) k = Math.min(next, st.length - 1);
        sc[k].items.push(it); next = k;
      });
      var out = [];
      sc.forEach(function (s, n) {
        if (!s.items.length) out.push({ s: n, dur: Math.max(2.4, Math.min(6, s.html.length / 26)), draw: function () { return ""; } });
        if (s.items.length) {                                      // keep what is already drawn in view, unless the new piece would be too small to see
          var prev = [].concat.apply([], sc.slice(0, n).map(function (q) { return q.items; })), cur = fitPts(s.items, VW / 3), all = fitPts(prev.concat(s.items), VW / 3);
          out.push({ s: n, dur: 0.9, cam: cur.ext / all.w > 0.18 ? all : cur });
        }
        s.items.forEach(function (it) {
          if (it.k === "pt") {                                     // the fix: a ring that closes on the point
            out.push({ s: n, dur: 1.6, draw: function (t, z) { var A = P(it.p), r = (1 - ease(Math.min(1, t * 1.3))) * 60 * z + 6 * z;
              return '<circle cx="' + A[0] + '" cy="' + A[1] + '" r="' + r + '" fill="none" stroke="#c2410c" stroke-width="' + 3 * z + '"/><circle cx="' + A[0] + '" cy="' + A[1] + '" r="' + 4 * z + '" fill="#c2410c"/>'; }, end: function () { sol.push(it); } });
            return;
          }
          var b = endOf(it), c = it.k === "ray" ? it.c : course(it.a, it.b).c, d = course(it.a, b).d;
          out.push({ s: n, dur: 1.5, draw: function (t, z) { var e = ease(t), q = [it.a[0] + (b[0] - it.a[0]) * e, it.a[1] + (b[1] - it.a[1]) * e], A = P(it.a), Q = P(q);
            return '<line x1="' + A[0] + '" y1="' + A[1] + '" x2="' + Q[0] + '" y2="' + Q[1] + '" stroke="#c2410c" stroke-width="' + 2 * z + '" stroke-linecap="round"' + (it.dash ? ' stroke-dasharray="' + it.dash + '"' : "") + "/>" + '<circle cx="' + A[0] + '" cy="' + A[1] + '" r="' + 3.4 * z + '" fill="#c2410c"/>' + pencil(Q[0], Q[1], z); },
            end: function () { sol.push(it); } });
          out.push({ s: n, dur: 2, draw: function (t, z) { return squadretta(it.a, b, z) + protractor(it.a, c, ease(Math.min(1, t * 1.4)), z); } });
          if (it.k === "line" && d > 0.4) out.push({ s: n, dur: 2.6, draw: function (t, z) {
            var A = P(it.a), B = P(b), hgt = view.w * VH / VW, sx = view.x + 30 * z + 8 * z, mid = (it.a[1] + b[1]) / 2, s1 = [sx, Y(mid + d / 2)], s2 = [sx, Y(mid - d / 2)];
            var o = ease(Math.min(1, t / 0.3)), mv = ease(Math.max(0, Math.min(1, (t - 0.38) / 0.4))), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
            var t1 = [M[0] + (A[0] - M[0]) * o, M[1] + (A[1] - M[1]) * o], t2 = [M[0] + (B[0] - M[0]) * o, M[1] + (B[1] - M[1]) * o];
            var lo = s1[1] < s2[1] ? s1 : s2, hi = lo === s1 ? s2 : s1, top = t1[1] < t2[1] ? t1 : t2, bot = top === t1 ? t2 : t1;
            t1 = [top[0] + (lo[0] - top[0]) * mv, top[1] + (lo[1] - top[1]) * mv]; t2 = [bot[0] + (hi[0] - bot[0]) * mv, bot[1] + (hi[1] - bot[1]) * mv];
            var bar = t > 0.8 ? '<line x1="' + (sx - 2 * z) + '" y1="' + lo[1] + '" x2="' + (sx - 2 * z) + '" y2="' + hi[1] + '" stroke="#c2410c" stroke-width="' + 4 * z + '" stroke-opacity="0.75"/>' : "";
            return bar + dividers(t1, t2, z, t > 0.8 ? num(d) + " M" : ""); } });
        });
      });
      out.push({ s: sc.length - 1, dur: 1, cam: fitPts(ex.draw, VW / 2.2) });
      return { list: out, scenes: sc };
    }
    function play(ex, box) {
      stopFilm();
      box.innerHTML = '<div class="cf-bar"><button type="button" data-f="prev" aria-label="Passo precedente">⏮</button><button type="button" data-f="play" aria-label="Pausa">⏸</button><button type="button" data-f="next" aria-label="Passo successivo">⏭</button><button type="button" data-f="speed">1×</button><span class="cf-n"></span><span class="gap"></span><button type="button" data-f="again">Da capo</button></div><p class="cf-text"></p>';
      var T = acts(ex), f = { i: 0, el: 0, pause: false, speed: 1, last: 0, scene: -1, from: null };
      var nEl = box.querySelector(".cf-n"), txt = box.querySelector(".cf-text"), bPlay = box.querySelector('[data-f="play"]'), bSpd = box.querySelector('[data-f="speed"]');
      film = f; sol = []; paint();
      function scene(n) { if (n === f.scene) return; f.scene = n; nEl.textContent = n < T.scenes.length ? "Passo " + (n + 1) + " di " + T.scenes.length : "Fine"; txt.innerHTML = n < T.scenes.length ? T.scenes[n].html : "Fatto. Confronta il disegno con il tuo, o premi Da capo per rivederlo."; }
      function jump(n) {
        n = Math.max(0, Math.min(T.scenes.length - 1, n));
        sol = []; T.scenes.forEach(function (s, k) { if (k < n) sol = sol.concat(s.items); });
        f.i = 0; while (f.i < T.list.length && T.list[f.i].s < n) f.i++;
        f.el = 0; f.from = null; scene(n); paint();
      }
      function moveCam(to, t) {
        if (!f.from) f.from = { x: view.x, y: view.y, w: view.w };
        var e = ease(Math.max(0, Math.min(1, t)));
        view.x = f.from.x + (to.x - f.from.x) * e; view.y = f.from.y + (to.y - f.from.y) * e; view.w = f.from.w + (to.w - f.from.w) * e; setView();
      }
      function frame(now) {
        if (film !== f) return;
        var dt = Math.min(0.1, (now - (f.last || now)) / 1000); f.last = now;
        if (!f.pause && f.i < T.list.length) {
          f.el += dt * f.speed;
          while (f.i < T.list.length && f.el >= T.list[f.i].dur) { var done = T.list[f.i]; f.el -= done.dur; if (done.cam) moveCam(done.cam, 1); if (done.end) { done.end(); paint(); } f.i++; f.from = null; }
        }
        var a = T.list[f.i];
        if (f.i >= T.list.length) { scene(T.scenes.length); fx.innerHTML = ""; bPlay.textContent = "▶"; f.pause = true; }
        else {
          scene(a.s);
          if (a.cam) { moveCam(a.cam, f.el / a.dur); fx.innerHTML = ""; }
          else fx.innerHTML = a.draw(f.el / a.dur, Math.max(view.w / VW, 0.3));
        }
        requestAnimationFrame(frame);
      }
      box.querySelector('[data-f="play"]').addEventListener("click", function () {
        if (f.i >= T.list.length) { jump(0); f.pause = false; } else f.pause = !f.pause;
        bPlay.textContent = f.pause ? "▶" : "⏸"; bPlay.setAttribute("aria-label", f.pause ? "Riproduci" : "Pausa");
      });
      box.querySelector('[data-f="next"]').addEventListener("click", function () { if (f.scene < T.scenes.length - 1) jump(f.scene + 1); else { sol = ex.draw.slice(); f.i = T.list.length; paint(); } });
      box.querySelector('[data-f="prev"]').addEventListener("click", function () { jump(f.i >= T.list.length ? T.scenes.length - 1 : f.scene - (f.el < 0.6 ? 1 : 0)); });
      box.querySelector('[data-f="again"]').addEventListener("click", function () { jump(0); f.pause = false; bPlay.textContent = "⏸"; });
      bSpd.addEventListener("click", function () { f.speed = f.speed === 1 ? 2 : f.speed === 2 ? 0.5 : 1; bSpd.textContent = (f.speed === 0.5 ? "½" : f.speed) + "×"; });
      scene(0);
      requestAnimationFrame(frame);
      return f;
    }
    function stopFilm() { film = null; fx.innerHTML = ""; }
    return { solution: function (list) { stopFilm(); sol = list || []; paint(); }, wipe: function () { stopFilm(); items = []; sol = []; letters = 0; paint(); }, play: play, stop: stopFilm };
  }

  // ---------------------------------------------------------------- exercises
  // a question: { label, kind: "num" | "time" | "pos", unit, ans, tol }. An exercise: { text, qs, steps, draw }.
  function ex12() {
    var legs = LEGS.filter(function (l) { return l[2].d >= 3 && l[2].d <= 13; }), leg = pick(legs), D = leg[2].d, T = pick(D < 5 ? [0.5, 1] : D < 9 ? [0.5, 1, 1.5] : [1, 1.5, 2]), V = Math.max(3, r1(D / T)), C = pick([8, 10, 12, 15, 20, 25]);
    var dep = pick([8, 8.5, 9, 9.5, 10, 10.5, 11, 14, 15, 16]) * 60, t = D / V, fuel = C * t * 1.3, dt = 0.3 / V * 60;
    return {
      text: "Partenza da <b>" + leg[0][0] + "</b> alle ore <b>" + clock(dep) + "</b> con rotta per <b>" + leg[1][0] + "</b>. La velocità è di <b>" + num(V) + " nodi</b> e il motore consuma <b>" + C + " litri all'ora</b>. Determina:",
      qs: [{ label: "1. Distanza", kind: "num", unit: "M", ans: D, tol: 0.3 }, { label: "2. Ora di arrivo", kind: "time", ans: dep + t * 60, tol: Math.max(1, dt) },
        { label: "3. Carburante da imbarcare, con la riserva del 30%", kind: "num", unit: "litri", ans: fuel, tol: Math.max(0.3, 0.3 / V * C * 1.3) },
        { label: "4. Coordinate del punto di partenza", kind: "pos", ans: leg[0][1], tol: 0.3 }, { label: "5. Coordinate del punto di arrivo", kind: "pos", ans: leg[1][1], tol: 0.3 }],
      steps: ["Trova sulla carta i due punti e uniscili con una linea: è la rotta. Qui la rotta vera è " + d3(leg[2].c) + ".",
        "Apri il compasso tra i due punti e riportalo sulla scala delle latitudini, ai lati della carta, alla stessa altezza: copre <b>" + num(D) + " primi, cioè " + num(D) + " miglia</b>.",
        "Tempo = spazio ÷ velocità = " + num(D) + " ÷ " + num(V) + " = " + num(t, 2) + " ore, cioè " + Math.round(t * 60) + " minuti. Ora di arrivo: " + clock(dep) + " + " + Math.round(t * 60) + " min = <b>" + clock(dep + t * 60) + "</b>.",
        "Consumo = " + C + " l/h × " + num(t, 2) + " h = " + num(C * t) + " litri. Con la riserva del 30%: " + num(C * t) + " × 1,3 = <b>" + num(fuel) + " litri</b>.",
        "Da ciascun punto porta una parallela fino alla scala di sinistra (latitudine) e una fino alla scala in basso (longitudine). Partenza: <b>" + fPos(leg[0][1]) + "</b>. Arrivo: <b>" + fPos(leg[1][1]) + "</b>."],
      draw: [{ k: "line", a: leg[0][1], b: leg[1][1], n: ["P", "A"], t: d3(leg[2].c) + " · " + num(D) + " M" }]
    };
  }
  function twoMarks(P) {
    var c = MARKS.filter(function (m) { var k = course(P, m[1]); return m[2] !== "b" && k.d > 2 && k.d < 13 && (m[2] === "m" || clearWay(P, m[1])); });
    for (var n = 0; n < 60 && c.length > 1; n++) { var a = pick(c), b = pick(c), x = Math.abs(((course(P, a[1]).c - course(P, b[1]).c + 540) % 360) - 180); if (a !== b && x > 45 && x < 135) return [a, b]; }
    return null;
  }
  var GEN = {
    stima: function () {
      for (var n = 0; n < 300; n++) {
        var A = seaPoint(), pv = Math.floor(Math.random() * 72) * 5, v = pick([5, 6, 7, 8, 9]), min = pick([40, 45, 50, 60, 75, 90]), B = dest(A, pv, v * min / 60);
        if (!onChart(B, 1.5) || !clearWay(A, B)) continue;
        var t0 = pick([8, 9, 10, 11, 14, 15]) * 60;
        return { text: "Alle <b>" + clock(t0) + "</b> il GPS ti dà la posizione A: <b>" + fPos(A) + "</b>. Navighi con prora vera <b>Pv = " + d3(pv) + "</b> e velocità <b>" + v + " nodi</b>, senza vento né corrente. Determina le coordinate del punto stimato alle <b>" + clock(t0 + min) + "</b>.",
          qs: [{ label: "Coordinate del punto stimato", kind: "pos", ans: B, tol: 0.3 }],
          steps: ["Segna A sulla carta usando le due scale.", "Senza vento e senza corrente la rotta vera coincide con la prora vera: da A traccia la semiretta per " + d3(pv) + ".",
            "Spazio = velocità × tempo = " + v + " × " + min + " ÷ 60 = <b>" + num(v * min / 60) + " miglia</b>.", "Prendi " + num(v * min / 60) + " primi sulla scala delle latitudini e riportali sulla rotta a partire da A: è il punto stimato, <b>" + fPos(B) + "</b>."],
          draw: [{ k: "line", a: A, b: B, n: ["A", "Ps"], t: d3(pv) + " · " + num(v * min / 60) + " M" }] };
      }
    },
    rilv: function (compass) {
      for (var n = 0; n < 300; n++) {
        var P = seaPoint(), m = twoMarks(P);
        if (!m) continue;
        var pb = Math.floor(Math.random() * 36) * 10, dv = compass ? Math.round(dev(pb)) : 0, dc = compass ? DECL : 0, tot = dv + dc;
        var b1 = Math.round(course(P, m[0][1]).c - tot), b2 = Math.round(course(P, m[1][1]).c - tot), F = cross(m[0][1], b1 + tot + 180, m[1][1], b2 + tot + 180);
        if (!onChart(F, 1)) continue;
        var steps = compass ? ["Declinazione: sulla rosa della carta leggi 1°50' E nel 2016 con aumento annuo di 7'. Nel " + YEAR + " vale circa <b>" + num(DECL) + "° E</b>.",
          "Deviazione: nella tabella, per prora " + d3(pb) + ", trovi <b>" + (dv >= 0 ? "+" : "−") + Math.abs(dv) + "°</b>. Attenzione: la deviazione dipende dalla prora della barca, non dalla direzione in cui guardi.",
          "Rilevamento vero = rilevamento bussola + deviazione + declinazione: " + d3(b1) + " → <b>" + d3(b1 + tot) + "</b> e " + d3(b2) + " → <b>" + d3(b2 + tot) + "</b>."] : [];
        return { text: (compass ? "Navighi con prora bussola <b>Pb = " + d3(pb) + "</b>. Rilevi nello stesso momento con la bussola: " : "Rilevi nello stesso momento: ") + "<b>" + m[0][0] + "</b> per " + (compass ? "Rilb" : "Rilv") + " = <b>" + d3(b1) + "</b> e <b>" + m[1][0] +
            "</b> per " + (compass ? "Rilb" : "Rilv") + " = <b>" + d3(b2) + "</b>." + (compass ? " Usa la declinazione della carta aggiornata al " + YEAR + " e la tabella delle deviazioni." : "") + " Determina le coordinate del punto nave.",
          table: compass, qs: [{ label: "Coordinate del punto nave", kind: "pos", ans: F, tol: 0.3 }],
          steps: steps.concat(["Da ogni punto rilevato traccia la retta nel verso opposto al rilevamento (rilevamento ± 180°): " + d3(b1 + tot + 180) + " dal primo, " + d3(b2 + tot + 180) + " dal secondo.", "Le due rette si incrociano nel punto nave: <b>" + fPos(F) + "</b>."]),
          draw: [{ k: "ray", a: m[0][1], c: norm(b1 + tot + 180), d: course(m[0][1], F).d + 2, t: d3(b1 + tot) }, { k: "ray", a: m[1][1], c: norm(b2 + tot + 180), d: course(m[1][1], F).d + 2, t: d3(b2 + tot) }, { k: "pt", p: F, n: "Pn" }] };
      }
    },
    rilb: function () { return GEN.rilv(true); },
    pb: function () {
      var leg = pick(LEGS.filter(function (l) { return l[2].d >= 4 && l[2].d <= 18; })), rv = leg[2].c, pm = rv - DECL, dv = Math.round(dev(pm)), pb = pm - dv;
      return { text: "Devi andare da <b>" + leg[0][0] + "</b> a <b>" + leg[1][0] + "</b>, senza vento né corrente. Usa la declinazione della carta aggiornata al " + YEAR + " e la tabella delle deviazioni. Determina la prora bussola Pb da dare al timoniere.", table: true,
        qs: [{ label: "Prora bussola Pb", kind: "num", unit: "°", ans: norm(pb), tol: 3, deg: true }],
        steps: ["Unisci i due punti e misura la rotta vera: <b>Rv = " + d3(rv) + "</b>. Senza vento e corrente è anche la prora vera.", "Declinazione nel " + YEAR + ": circa " + num(DECL) + "° E. Prora magnetica Pm = Pv − d = " + d3(rv) + " − " + num(DECL) + "° = <b>" + d3(pm) + "</b>.",
          "Nella tabella, per prora " + d3(pm) + ", la deviazione è " + (dv >= 0 ? "+" : "−") + Math.abs(dv) + "°. Prora bussola Pb = Pm − δ = <b>" + d3(pb) + "</b>."],
        draw: [{ k: "line", a: leg[0][1], b: leg[1][1], n: ["P", "A"], t: "Rv " + d3(rv) }] };
    },
    lsc: function () {
      for (var n = 0; n < 200; n++) {
        var leg = pick(LEGS.filter(function (l) { return l[2].d >= 4 && l[2].d <= 18; })), rv = leg[2].c, w = Math.floor(Math.random() * 8), rel = norm(w * 45 - rv), ang = rel < 180 ? rel : 360 - rel;
        if (ang < 40 || ang > 140) continue;
        var names = ["Tramontana (da nord)", "Grecale (da nord-est)", "Levante (da est)", "Scirocco (da sud-est)", "Ostro (da sud)", "Libeccio (da sud-ovest)", "Ponente (da ovest)", "Maestrale (da nord-ovest)"], l = pick([5, 8, 10]), star = rel < 180, pv = norm(rv + (star ? l : -l));
        return { text: "Devi andare da <b>" + leg[0][0] + "</b> a <b>" + leg[1][0] + "</b>. Soffia un vento di <b>" + names[w] + "</b> che provoca uno scarroccio di <b>" + l + "°</b>. Determina la prora vera Pv da tenere per arrivare a destinazione.",
          qs: [{ label: "Prora vera Pv", kind: "num", unit: "°", ans: pv, tol: 3, deg: true }],
          steps: ["Unisci i due punti e misura la rotta vera da seguire: <b>Rv = " + d3(rv) + "</b>.", "Il vento arriva da " + (star ? "dritta" : "sinistra") + " e spinge la barca verso " + (star ? "sinistra" : "dritta") + ".",
            "Per restare sulla rotta devi puntare la prua verso il vento, cioè a " + (star ? "dritta" : "sinistra") + ": Pv = Rv " + (star ? "+ " : "− ") + l + "° = <b>" + d3(pv) + "</b>."],
          draw: [{ k: "line", a: leg[0][1], b: leg[1][1], n: ["P", "A"], t: "Rv " + d3(rv) }, { k: "ray", a: leg[0][1], c: pv, d: 5, t: "Pv " + d3(pv), dash: "5 4" }] };
      }
    },
    cor2: function () {
      for (var n = 0; n < 200; n++) {
        var leg = pick(LEGS.filter(function (l) { return l[2].d >= 6 && l[2].d <= 18; })), rv = leg[2].c, vp = pick([6, 7, 8, 10]), dc = Math.floor(Math.random() * 36) * 10, vc = pick([1, 1.5, 2, 2.5]), x = norm(dc - rv), a = x < 180 ? x : 360 - x;
        if (a < 30 || a > 150) continue;
        var pv = norm(rv + Math.asin(-(vc / vp) * Math.sin((dc - rv) * RAD)) / RAD), ve = vp * Math.cos((pv - rv) * RAD) + vc * Math.cos((dc - rv) * RAD), askPv = Math.random() < 0.5, C = dest(leg[0][1], dc, vc), B = dest(leg[0][1], rv, ve);
        return { text: "Devi andare da <b>" + leg[0][0] + "</b> a <b>" + leg[1][0] + "</b> con velocità propria <b>Vp = " + vp + " nodi</b>. In zona c'è una corrente con direzione <b>Dc = " + d3(dc) + "</b> e velocità <b>Vc = " + num(vc) + " nodi</b>. Determina " + (askPv ? "la prora vera Pv da tenere." : "la velocità effettiva Ve."),
          qs: [askPv ? { label: "Prora vera Pv", kind: "num", unit: "°", ans: pv, tol: 3, deg: true } : { label: "Velocità effettiva Ve", kind: "num", unit: "nodi", ans: ve, tol: 0.3 }],
          steps: ["Traccia la rotta vera tra i due punti: <b>Rv = " + d3(rv) + "</b>.", "Dal punto di partenza traccia il vettore della corrente: direzione " + d3(dc) + ", lungo " + num(vc) + " miglia (un'ora di corrente).",
            "Apri il compasso di " + vp + " miglia (un'ora di velocità propria), punta sulla fine del vettore corrente e taglia la rotta vera.", "La direzione del lato appena tracciato è la prora vera: <b>Pv = " + d3(pv) + "</b>. Il tratto di rotta dalla partenza al taglio è la velocità effettiva: <b>Ve = " + num(ve) + " nodi</b>."],
          draw: [{ k: "line", a: leg[0][1], b: leg[1][1], n: ["P", "A"], t: "Rv " + d3(rv) }, { k: "line", a: leg[0][1], b: C, t: "corrente" }, { k: "line", a: C, b: B, t: "Pv " + d3(pv) }] };
      }
    },
    cor4: function () {
      for (var n = 0; n < 300; n++) {
        var A = seaPoint(), pv = Math.floor(Math.random() * 72) * 5, vp = pick([5, 6, 7, 8]), Sp = dest(A, pv, vp), dc0 = Math.floor(Math.random() * 36) * 10, vc0 = pick([1.5, 2, 2.5]), B = dest(Sp, dc0, vc0);
        B = [r1(B[0]), r1(B[1])];
        if (!onChart(Sp, 1.5) || !onChart(B, 1.5) || !clearWay(A, Sp) || !clearWay(A, B)) continue;
        var k = course(Sp, B), askD = Math.random() < 0.6, t0 = pick([8, 9, 10, 14]) * 60;
        return { text: "Alle <b>" + clock(t0) + "</b> sei nel punto A: <b>" + fPos(A) + "</b>. Navighi con <b>Pv = " + d3(pv) + "</b> e <b>Vp = " + vp + " nodi</b>. Alle <b>" + clock(t0 + 60) + "</b> il GPS ti dà la posizione B: <b>" + fPos(B) +
            "</b>. In zona c'è quindi una corrente. Determina " + (askD ? "la sua direzione Dc." : "la sua velocità Vc."),
          qs: [askD ? { label: "Direzione della corrente Dc", kind: "num", unit: "°", ans: k.c, tol: 4, deg: true } : { label: "Velocità della corrente Vc", kind: "num", unit: "nodi", ans: k.d, tol: 0.3 }],
          steps: ["Segna A e traccia la prora vera " + d3(pv) + ". In un'ora, a " + vp + " nodi, la barca avrebbe percorso " + vp + " miglia: segna su questa retta il punto stimato Ps.", "Segna B, il punto in cui ti trovi davvero.",
            "La corrente ti ha portato da Ps a B: la direzione di questo segmento è <b>Dc = " + d3(k.c) + "</b>. La sua lunghezza, " + num(k.d) + " miglia percorse in un'ora, è la velocità: <b>Vc = " + num(k.d) + " nodi</b>."],
          draw: [{ k: "line", a: A, b: Sp, n: ["A", "Ps"], t: "Pv " + d3(pv) }, { k: "line", a: Sp, b: B, n: ["", "B"], t: "corrente" }] };
      }
    },
    cor3: function () {
      for (var n = 0; n < 300; n++) {
        var leg = pick(LEGS.filter(function (l) { return l[2].d >= 6 && l[2].d <= 16; })), rv = leg[2].c, D = leg[2].d, T = pick([1, 1.5, 2]), ve = D / T;
        if (ve < 4.5 || ve > 11) continue;
        var dc = Math.floor(Math.random() * 36) * 10, vc = pick([1, 1.5, 2, 2.5]), x = norm(dc - rv), a = x < 180 ? x : 360 - x;
        if (a < 30 || a > 150) continue;
        var gx = ve * Math.sin(rv * RAD) - vc * Math.sin(dc * RAD), gy = ve * Math.cos(rv * RAD) - vc * Math.cos(dc * RAD), pv = norm(Math.atan2(gx, gy) / RAD), vp = Math.hypot(gx, gy), askPv = Math.random() < 0.5;
        var t0 = pick([8, 9, 10, 14, 15]) * 60, C = dest(leg[0][1], dc, vc), B = dest(leg[0][1], rv, ve);
        return { text: "Parti da <b>" + leg[0][0] + "</b> alle <b>" + clock(t0) + "</b> e vuoi arrivare a <b>" + leg[1][0] + "</b> alle <b>" + clock(t0 + T * 60) + "</b>. In zona c'è una corrente con direzione <b>Dc = " + d3(dc) + "</b> e velocità <b>Vc = " + num(vc) +
            " nodi</b>. Determina " + (askPv ? "la prora vera Pv da tenere." : "la velocità propria Vp da tenere."),
          qs: [askPv ? { label: "Prora vera Pv", kind: "num", unit: "°", ans: pv, tol: 3, deg: true } : { label: "Velocità propria Vp", kind: "num", unit: "nodi", ans: vp, tol: 0.3 }],
          steps: ["Traccia la rotta vera tra i due punti e misura la distanza: <b>Rv = " + d3(rv) + "</b>, " + num(D) + " miglia.", "Per arrivare in " + num(T) + " ore serve una velocità effettiva Ve = " + num(D) + " ÷ " + num(T) + " = <b>" + num(ve) + " nodi</b>.",
            "Dal punto di partenza riporta sulla rotta " + num(ve) + " miglia (un'ora di velocità effettiva) e traccia il vettore della corrente: direzione " + d3(dc) + ", lungo " + num(vc) + " miglia.",
            "Unisci la fine del vettore corrente con il punto segnato sulla rotta. La direzione di questo lato è la prora vera: <b>Pv = " + d3(pv) + "</b>. La sua lunghezza è la velocità propria: <b>Vp = " + num(vp) + " nodi</b>."],
          draw: [{ k: "line", a: leg[0][1], b: leg[1][1], n: ["P", "A"], t: "Rv " + d3(rv) }, { k: "line", a: leg[0][1], b: C, t: "corrente" }, { k: "line", a: C, b: B, t: "Pv " + d3(pv) + " · " + num(vp) + " kn" }] };
      }
    },
    int: function () {
      for (var n = 0; n < 600; n++) {
        var A = seaPoint(), B = seaPoint(), k = course(A, B);
        if (k.d < 4 || k.d > 14 || !clearWay(A, B)) continue;
        var rb = Math.floor(Math.random() * 72) * 5, vb = pick([4, 5, 6]), va = vb + pick([3, 4, 5, 6]), q = vb * Math.sin((rb - k.c) * RAD) / va, pv = norm(k.c + Math.asin(q) / RAD), vr = va * Math.cos((pv - k.c) * RAD) - vb * Math.cos((rb - k.c) * RAD);
        if (vr < 1.5) continue;
        var t = k.d / vr, min = Math.round(t * 60);
        if (min < 30 || min > 120) continue;
        var I = dest(B, rb, vb * t), B1 = dest(B, rb, vb), E = dest(B, k.c + 180, vr);
        if (!onChart(I, 1) || !clearWay(A, I) || !clearWay(B, I)) continue;
        var t0 = pick([8, 9, 10, 11, 14, 15]) * 60, askPv = Math.random() < 0.6;
        return { text: "Alle <b>" + clock(t0) + "</b> sei nel punto A: <b>" + fPos(A) + "</b>. Un'altra unità si trova nel punto B: <b>" + fPos(B) + "</b>, e naviga con rotta vera <b>" + d3(rb) + "</b> a <b>" + vb + " nodi</b>. Vuoi raggiungerla navigando a <b>" + va +
            " nodi</b>, senza vento né corrente. Determina " + (askPv ? "la prora vera da tenere per intercettarla." : "l'ora dell'incontro."),
          qs: [askPv ? { label: "Prora vera di intercettazione", kind: "num", unit: "°", ans: pv, tol: 3, deg: true } : { label: "Ora dell'incontro", kind: "time", ans: t0 + t * 60, tol: 5 }],
          steps: ["Segna A e B e uniscili: è la congiungente. Da A vedi l'altra unità per " + d3(k.c) + ", a " + num(k.d) + " miglia.", "Da B traccia la rotta dell'altra unità, " + d3(rb) + ", e segna B1 a " + vb + " miglia: è dove sarà tra un'ora.",
            "Apri il compasso di " + va + " miglia (un'ora della tua velocità), punta in B1 e taglia la congiungente, o il suo prolungamento, dalla parte di A: chiama E il punto.", "La direzione da E a B1 è la tua prora: <b>Pv = " + d3(pv) + "</b>. Il tratto da E a B, " + num(vr) + " miglia, è la velocità con cui vi avvicinate.",
            "Tempo = distanza ÷ velocità di avvicinamento = " + num(k.d) + " ÷ " + num(vr) + " = " + num(t, 2) + " ore, cioè " + min + " minuti: vi incontrate alle <b>" + clock(t0 + t * 60) + "</b>.", "Riporta la prora da A: incontra la rotta dell'altra unità nel punto di intercettazione, <b>" + fPos(I) + "</b>."],
          draw: [{ k: "ray", a: A, c: k.c, d: k.d, dash: "5 4", t: "congiungente" }, { k: "line", a: B, b: I, n: ["B", "I"], t: d3(rb) + " · " + vb + " kn" }, { k: "line", a: A, b: I, n: ["A", ""], t: "Pv " + d3(pv) }, { k: "line", a: E, b: B1, n: ["E", "B1"] }] };
      }
    },
    trav: function () {
      for (var n = 0; n < 400; n++) {
        var m = pick(MARKS.filter(function (x) { return x[2] === "f" || x[2] === "l"; })), star = Math.random() < 0.5, pv = Math.floor(Math.random() * 72) * 5, vp = pick([6, 8, 10, 12]), min = pick([10, 12, 15, 20]), d = vp * min / 60;
        var Q = dest(m[1], norm(pv + (star ? -90 : 90)), d), P = dest(Q, pv + 180, d);
        if (!onChart(Q, 1) || !onChart(P, 1) || !clearWay(P, Q) || !clearWay(P, m[1]) || !clearWay(Q, m[1])) continue;
        var t0 = pick([9, 10, 11, 15]) * 60, rb = norm(pv + (star ? 90 : -90));
        return { text: "Navighi con <b>Pv = " + d3(pv) + "</b> e <b>Vp = " + vp + " nodi</b>, senza vento né corrente. Alle <b>" + clock(t0) + "</b> rilevi <b>" + m[0] + "</b> a 45° dalla prua, a " + (star ? "dritta" : "sinistra") + ". Alle <b>" + clock(t0 + min) +
            "</b> lo rilevi al traverso. Determina le coordinate del punto nave al traverso.",
          qs: [{ label: "Coordinate del punto nave al traverso", kind: "pos", ans: Q, tol: 0.3 }],
          steps: ["Tra i due rilevamenti passano " + min + " minuti: strada percorsa = " + vp + " × " + min + " ÷ 60 = <b>" + num(d) + " miglia</b>.", "Con i rilevamenti a 45° e a 90° dalla prua, la distanza dall'oggetto al traverso è uguale alla strada percorsa: <b>" + num(d) + " miglia</b>.",
            "Al traverso il rilevamento vero è Pv " + (star ? "+" : "−") + " 90° = <b>" + d3(rb) + "</b>.", "Dal punto rilevato traccia la retta opposta, " + d3(rb + 180) + ", e riporta " + num(d) + " miglia: è il punto nave, <b>" + fPos(Q) + "</b>."],
          draw: [{ k: "line", a: P, b: Q, n: ["", "Pn"], t: "Pv " + d3(pv) }, { k: "ray", a: m[1], c: norm(rb + 180), d: d, t: d3(rb) }, { k: "ray", a: m[1], c: course(m[1], P).c, d: course(m[1], P).d, dash: "4 4" }] };
      }
    }
  };
  var KINDS = [["12", "Entro 12 miglia: distanza, ora di arrivo, carburante, coordinate"], ["sl", "Senza limiti: quattro problemi misti, come all'esame"], ["stima", "Navigazione stimata"], ["rilv", "Punto nave con due rilevamenti"],
    ["rilb", "Rilevamenti presi con la bussola"], ["pb", "Prora bussola da dare al timoniere"], ["lsc", "Scarroccio"], ["cor2", "Corrente: che prora tengo"], ["cor3", "Corrente: arrivare a un'ora stabilita"], ["cor4", "Corrente: quanto vale e dove va"], ["trav", "Rilevamenti a 45° e al traverso"], ["int", "Intercettazione di un'altra unità"]];
  function devTable() {
    return '<table class="dev-table"><tr><th>Prora</th>' + DEV.map(function (v, i) { return "<td>" + ("00" + i * 30).slice(-3) + "°</td>"; }).join("") + "</tr><tr><th>Deviazione</th>" + DEV.map(function (v) { return "<td>" + (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + "°</td>"; }).join("") + "</tr></table>" +
      '<p class="pn-muted">Tabella delle deviazioni della bussola di bordo. Per le prore intermedie si prende il valore in proporzione. Segno + vuol dire est, segno − ovest.</p>';
  }
  function parse(v) { v = parseFloat(String(v).replace(",", ".").replace(/[^0-9.\-]/g, "")); return isNaN(v) ? null : v; }

  function make(k) { if (k === "12") return ex12(); for (var n = 0; n < 6; n++) { var e = GEN[k](); if (e) return e; } return GEN.pb(); }

  // a set of exercises on one chart: opts.kind, opts.exam, opts.onDone({ right, n })
  function session(root, opts) {
    var list = opts.kind === "12" ? [ex12()] : opts.kind === "sl" ? shuffle(["stima", pick(["rilv", "rilb"]), pick(["pb", "lsc"]), pick(["cor2", "cor3", "cor4"]), pick(["trav", "int"])]).slice(0, 4).map(make) : [make(opts.kind)];
    var done = false, inputs = [];
    root.innerHTML = "";
    var head = document.createElement("div"), mapBox = document.createElement("div"), body = document.createElement("div");
    root.appendChild(head); root.appendChild(mapBox); root.appendChild(body);
    if (list.length === 1) head.innerHTML = '<div class="ch-text"><p>' + list[0].text + "</p></div>" + (list[0].table ? devTable() : "");
    else head.innerHTML = '<p class="pn-muted">Quattro quesiti indipendenti sulla stessa carta. Quando hai finito un problema usa Pulisci prima di passare al successivo.</p>' + devTable();
    var chart = mount(mapBox, false), filmBox = document.createElement("div");
    filmBox.className = "ch-film"; filmBox.hidden = true;
    root.insertBefore(filmBox, body);
    function watch(ex) { filmBox.hidden = false; chart.play(ex, filmBox); mapBox.scrollIntoView({ behavior: "smooth", block: "start" }); }
    list.forEach(function (ex, n) {
      var card = document.createElement("div");
      card.className = list.length > 1 ? "pn-card" : "";
      card.innerHTML = (list.length > 1 ? "<h3>Quesito " + (n + 1) + "</h3><p>" + ex.text + "</p>" : "") + '<div class="ch-form"></div><div class="ch-sol"></div>';
      var form = card.querySelector(".ch-form");
      ex.qs.forEach(function (q, m) {
        var row = document.createElement("div"), id = "q" + n + "-" + m;
        row.className = "ch-q";
        row.innerHTML = "<span>" + q.label + "</span>" + (q.kind === "pos"
          ? '<span>42° <input class="pn-in" id="' + id + 'a" inputmode="decimal" placeholder="primi" aria-label="Primi di latitudine">\' N</span><span>010° <input class="pn-in" id="' + id + 'b" inputmode="decimal" placeholder="primi" aria-label="Primi di longitudine">\' E</span>'
          : q.kind === "time" ? '<span><input class="pn-in" id="' + id + 'a" placeholder="hh:mm" aria-label="Ora di arrivo"></span>' : '<span><input class="pn-in" id="' + id + 'a" inputmode="decimal" aria-label="' + q.label.replace(/"/g, "") + '"> ' + q.unit + "</span>") + '<span class="res"></span>';
        form.appendChild(row);
        inputs.push({ q: q, row: row, a: row.querySelector("#" + id + "a"), b: row.querySelector("#" + id + "b") });
      });
      ex.card = card;
      body.appendChild(card);
    });
    function right(i) {
      var q = i.q, a = parse(i.a.value);
      if (q.kind === "pos") { var b = parse(i.b.value); return a != null && b != null && Math.abs(a - (20 + q.ans[1])) <= q.tol + 0.05 && Math.abs(b - q.ans[0]) <= q.tol + 0.05; }
      if (q.kind === "time") { var m = /^\s*(\d{1,2})[:.,h ]+(\d{1,2})/.exec(i.a.value); return !!m && Math.abs(+m[1] * 60 + +m[2] - q.ans) <= q.tol + 0.5; }
      if (a == null) return false;
      return q.deg ? Math.abs(((a - q.ans + 540) % 360) - 180) <= q.tol + 0.5 : Math.abs(a - q.ans) <= q.tol + 0.05;
    }
    function show(q) { return q.kind === "pos" ? fPos(q.ans) : q.kind === "time" ? clock(q.ans) : q.deg ? d3(q.ans) : num(q.ans) + " " + q.unit; }
    function check(final) {
      var n = 0;
      inputs.forEach(function (i) {
        var ok = right(i), res = i.row.querySelector(".res");
        if (ok) n++;
        [i.a, i.b].forEach(function (e) { if (e) { e.classList.remove("ok", "ko"); e.classList.add(ok ? "ok" : "ko"); if (final) e.disabled = true; } });
        res.className = "res " + (ok ? "ok" : "ko");
        res.textContent = ok ? "Giusto" + (final ? ": il valore esatto è " + show(i.q) + "." : ".") : final ? "Il valore esatto è " + show(i.q) + " (tolleranza ± " + (i.q.kind === "time" ? Math.round(i.q.tol) + " min" : num(i.q.tol) + (i.q.kind === "pos" ? "'" : i.q.deg ? "°" : "")) + ")." : "Non ci siamo ancora: ricontrolla.";
      });
      return n;
    }
    function reveal() {
      list.forEach(function (ex) {
        var box = ex.card.querySelector(".ch-sol");
        box.innerHTML = '<p class="pn-label">Soluzione passo per passo</p><ol class="ch-steps">' + ex.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>";
        var b = document.createElement("button");
        b.type = "button"; b.className = "pn-btn small"; b.textContent = "▶ Guarda la soluzione animata sulla carta";
        b.addEventListener("click", function () { watch(ex); });
        box.appendChild(b);
      });
      if (list.length === 1) watch(list[0]);
    }
    function submit() {
      if (done) return;
      done = true;
      var n = check(true), total = inputs.length, st = window.PN_store.get("pn-lab", {}), key = opts.kind === "12" ? "12" : "sl";
      st[key] = (st[key] || 0) + (opts.kind === "12" ? (n >= 4 ? 1 : 0) : n);
      window.PN_store.set("pn-lab", st);
      reveal();
      if (opts.onDone) opts.onDone({ right: n, n: total });
    }
    if (!opts.exam) {
      var row = document.createElement("div"), b1 = document.createElement("button"), b2 = document.createElement("button"), out = document.createElement("span");
      row.className = "pn-row"; b1.type = b2.type = "button"; b1.className = "pn-btn"; b2.className = "pn-btn ghost"; b1.textContent = "Verifica"; b2.textContent = "Mostra la soluzione"; out.className = "pn-muted";
      b1.addEventListener("click", function () { if (done) return; var n = check(false); out.textContent = n + " su " + inputs.length + " giuste."; if (n === inputs.length) { submit(); out.textContent = "Tutto giusto."; } });
      b2.addEventListener("click", function () { submit(); out.textContent = ""; });
      row.appendChild(b1); row.appendChild(b2); row.appendChild(out);
      body.appendChild(row);
    }
    return { submit: submit };
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function page(root) {
    root.innerHTML = '<div class="pn-row"><label for="lab-kind" class="pn-label" style="margin:0">Esercizio</label><select id="lab-kind" class="pn-in wide" style="flex:1;min-width:220px;height:40px"></select><button type="button" class="pn-btn" id="lab-new">Nuovo esercizio</button></div><div id="lab-body"></div>' +
      '<p class="pn-muted">La carta è inventata: per l\'esame vero esercitati poi sulle carte didattiche 5/D e 42/D dell\'Istituto Idrografico della Marina, che sono quelle che dovrai portare con te. Il metodo è lo stesso.</p>';
    var sel = root.querySelector("#lab-kind"), body = root.querySelector("#lab-body");
    KINDS.forEach(function (k) { var o = document.createElement("option"); o.value = k[0]; o.textContent = k[1]; sel.appendChild(o); });
    function go() { session(body, { kind: sel.value }); }
    sel.addEventListener("change", go);
    root.querySelector("#lab-new").addEventListener("click", go);
    go();
  }
  // {{film:kind}} in a chapter: a worked example that draws itself when it scrolls into view
  function filmBlock(el) {
    var kind = el.dataset.kind || "12";
    el.innerHTML = '<div class="ch-text"><p class="pn-label" style="margin:0 0 4px">Esempio animato</p><p class="fl-q"></p></div><div class="fl-map"></div><div class="ch-film"></div><div class="pn-row"><button type="button" class="pn-btn ghost small fl-new">Un altro esempio</button><a class="pn-btn ghost small" href="' + (window.PN_href ? window.PN_href("carteggio") : "#carteggio") + '">Prova tu nel laboratorio</a></div>';
    var chart = mount(el.querySelector(".fl-map"), false), box = el.querySelector(".ch-film"), started = false;
    function go() { var ex = make(kind); el.querySelector(".fl-q").innerHTML = ex.text; chart.play(ex, box); }
    el.querySelector(".fl-new").addEventListener("click", go);
    el.querySelector(".fl-q").textContent = "La soluzione si disegna da sola quando arrivi qui.";
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) { if (!started && en[0].isIntersecting) { started = true; io.disconnect(); go(); } }, { threshold: 0.35 });
      io.observe(el);
    } else go();
  }
  window.PN_app = window.PN_app || {};
  window.PN_app.film = filmBlock;
  window.PN_chart = { page: page, session: session, mount: mount, course: course, dest: dest, MARKS: MARKS, LEGS: LEGS, GEN: GEN, ex12: ex12, dev: dev, DECL: DECL };
})();
