/* patentenautica: the illustration kit shared by demos and figures. Scenes (sky, sea, coast), boats in profile, people and a set of
   equipment icons, all as SVG strings. Gradients get unique ids, so many drawings can live on the same page. */
(function () {
  "use strict";
  var X = window.PN_demos, RAD = Math.PI / 180, n = 0;
  var O = "#fe8b3c", K = "#dfe6ee", DIM = "#7f93a8", INK = "#0b1622";
  function id(p) { return (p || "g") + (++n); }
  function f(v) { return (+v).toFixed(1); }
  function grad(gid, stops, x2, y2) {
    return '<linearGradient id="' + gid + '" x1="0" y1="0" x2="' + (x2 == null ? 0 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join("") + "</linearGradient>";
  }
  function rgrad(gid, stops) {
    return '<radialGradient id="' + gid + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join("") + "</radialGradient>";
  }
  function g(x, y, s, rot, inner) { return '<g transform="translate(' + f(x) + " " + f(y) + ")" + (rot ? " rotate(" + f(rot) + ")" : "") + (s !== 1 ? " scale(" + (+s).toFixed(3) + ")" : "") + '">' + inner + "</g>"; }
  function P(d, fill, stroke, w, extra) { return '<path d="' + d + '" fill="' + (fill || "none") + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (w || 1.5) + '" stroke-linejoin="round" stroke-linecap="round"' : "") + (extra || "") + "/>"; }
  function R(x, y, w, h, fill, rx, stroke, sw) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + (rx || 0) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 1.5) + '"' : "") + "/>"; }
  function C(x, y, r, fill, stroke, sw) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + (fill || "none") + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 1.5) + '"' : "") + "/>"; }
  function T(x, y, s, size, color, anchor, weight) { return '<text x="' + f(x) + '" y="' + f(y) + '" font-size="' + (size || 13) + '" fill="' + (color || K) + '" text-anchor="' + (anchor || "middle") + '"' + (weight ? ' font-weight="' + weight + '"' : "") + ">" + s + "</text>"; }

  // ---------------------------------------------------------------- scenes
  var SKY = {
    day: [[0, "#5fa8dc"], [1, "#cfe7f6"]], dusk: [[0, "#2b3a67"], [0.55, "#c76b5a"], [1, "#f5b971"]], night: [[0, "#050b16"], [1, "#16304d"]],
    storm: [[0, "#2c3440"], [1, "#6b7785"]], fog: [[0, "#b9c4cc"], [1, "#dde3e7"]]
  };
  var SEAC = { day: ["#2f7fb5", "#0f3d63"], dusk: ["#3d5a80", "#142a44"], night: ["#0e2236", "#050d18"], storm: ["#3c5566", "#17262f"], fog: ["#8aa1ad", "#4c6370"] };
  // a sky above a sea: w, h, horizon y, mood, t (seconds, moves the waves)
  function scene(w, h, hy, mood, t, opt) {
    mood = mood || "day"; opt = opt || {};
    var a = id("sky"), b = id("sea"), out = "<defs>" + grad(a, SKY[mood]) + grad(b, [[0, SEAC[mood][0]], [1, SEAC[mood][1]]]) + "</defs>";
    out += R(0, 0, w, hy + 1, "url(#" + a + ")") + R(0, hy, w, h - hy, "url(#" + b + ")");
    if (mood === "day" && !opt.nosun) out += C(w * 0.84, hy * 0.32, 26, "#fff3c4") + C(w * 0.84, hy * 0.32, 44, "#fff3c4").replace("/>", ' opacity="0.25"/>');
    if (mood === "night") { for (var i = 0; i < 40; i++) out += C((i * 137.5) % w, (i * 53.3) % (hy * 0.9), i % 5 ? 0.8 : 1.4, "#fff").replace("/>", ' opacity="' + (0.4 + (i % 3) * 0.2) + '"/>'); out += C(w * 0.18, hy * 0.3, 16, "#f2f0e6"); }
    if (mood === "dusk" && !opt.nosun) out += C(w * 0.7, hy - 6, 30, "#ffd28a").replace("/>", ' opacity="0.9"/>');
    out += waves(0, w, hy, h, t || 0, mood, opt.calm);
    return out;
  }
  function waves(x0, w, y0, y1, t, mood, calm) {           // light crests drifting on the water
    var out = "", rows = Math.max(3, Math.round((y1 - y0) / 22)), c = mood === "night" ? "#7fa7d0" : "#ffffff";
    for (var r = 0; r < rows; r++) {
      var y = y0 + 6 + (r + 0.5) * (y1 - y0 - 6) / rows, amp = (calm ? 0.8 : 2) + r * (calm ? 0.3 : 0.7), len = 40 + r * 18, ph = (t * (12 + r * 6)) % len, d = "";
      for (var x = x0 - len + ph + (r % 2) * len / 2; x < x0 + w; x += len) d += "M" + f(x) + " " + f(y) + " q" + f(len / 4) + " " + f(-amp) + " " + f(len / 2) + " 0";
      out += P(d, "none", c, 1 + r * 0.12, ' opacity="' + (0.16 + r * 0.03) + '"');
    }
    return out;
  }
  // a coast seen from the sea: a hill silhouette from x0 to x1 with its foot on the horizon
  function coast(x0, x1, hy, hgt, col, seed) {
    var d = "M" + x0 + " " + hy, k = seed || 1;
    for (var x = x0; x <= x1; x += 12) d += " L" + x + " " + f(hy - hgt * (0.55 + 0.45 * Math.sin((x + k * 37) / 47) * Math.cos((x - k * 11) / 83)));
    return P(d + " L" + x1 + " " + hy + "Z", col || "#5d7a6a");
  }
  function lighthouse(x, y, s, lit) {                     // base at x,y
    var in_ = P("M-9 0 L-6 -46 L6 -46 L9 0Z", "#f4f1ea", "#30404f", 1) + P("M-8.2 -12 L8.2 -12 L7.6 -20 L-7.6 -20Z", "#d9483b") + P("M-7 -30 L7 -30 L6.5 -38 L-6.5 -38Z", "#d9483b") +
      R(-8, -55, 16, 9, lit ? "#ffe680" : "#9fb3c3", 1, "#30404f", 1) + P("M-9 -55 L0 -62 L9 -55Z", "#30404f") + R(-11, -46, 22, 2.5, "#30404f");
    if (lit) in_ = P("M0 -51 L-120 -70 L-120 -32Z", "#fff3b0", null, 0, ' opacity="0.25"') + in_;
    return g(x, y, s, 0, in_);
  }

  // ---------------------------------------------------------------- boats in profile (bow to the right unless flip)
  function motorboat(x, y, s, opt) {                      // y is the waterline
    opt = opt || {};
    var hull = opt.hull || "#f5f7fa", stripe = opt.stripe || O, inner =
      P("M-62 -4 L-60 -22 L40 -22 Q58 -22 70 -14 L66 -4 Q50 4 -50 4Z", hull, "#33465a", 1.3) +
      P("M-60 -14 L62 -14", "none", stripe, 3.2) +
      P("M-20 -22 L-14 -40 L22 -40 L34 -22Z", "#e4e9ef", "#33465a", 1.2) + P("M-11 -36 L20 -36 L28 -24 L-15 -24Z", "#5b7894") +
      R(-6, -50, 2, 10, "#33465a") + C(-5, -51, 2, O) +
      (opt.outboard === false ? "" : P("M-60 -26 L-71 -26 Q-74 -18 -71 -10 L-69 6 L-64 10 L-62 -2 L-60 -10Z", "#2b2f36", "#11151a", 1));
    if (opt.people) inner += C(-34, -32, 5, "#f2c9a0") + P("M-39 -27 L-29 -27 L-30 -22 L-38 -22Z", opt.vest ? O : "#3b6ea8") + C(4, -46, 4.6, "#f2c9a0");
    if (opt.wake) inner += P("M-76 2 Q-110 -2 -150 6 M-76 4 Q-112 8 -150 14", "none", "#ffffff", 2, ' opacity="0.55"');
    return g(x, y, opt.flip ? -s : s, opt.rot || 0, inner).replace("scale(-", "scale(-").replace(/scale\((-?[\d.]+)\)/, opt.flip ? "scale(-" + s + " " + s + ")" : "scale(" + s + ")");
  }
  function sailboat(x, y, s, opt) {                       // y is the waterline; opt.main, opt.jib: 0..1 trim (fullness), opt.reef 0..2, opt.heel deg
    opt = opt || {};
    var reef = opt.reef || 0, top = -150 + reef * 26, hull =
      P("M-58 -2 L-54 -16 L52 -16 Q66 -16 74 -10 L68 -2 Q40 6 -46 5Z", opt.hull || "#f5f7fa", "#33465a", 1.3) + P("M-54 -10 L70 -10", "none", opt.stripe || "#1d4f7a", 2.6) +
      P("M-4 4 L4 4 L8 26 L-2 26Z", "#33465a") + R(-1.6, -152, 3.2, 136, "#c7cfd8", 1) + P("M-1 -150 L66 -16", "none", "#9aa6b3", 0.9) + P("M0 -150 L-56 -16", "none", "#9aa6b3", 0.9);
    var sails = "";
    if (opt.main !== false) sails += P("M3 " + top + " Q" + f(14 + (opt.fullMain || 8)) + " " + f((top - 28) / 2) + " 3 -26 L-50 -26 Z", "#fbfaf5", "#8c96a1", 1.1) + R(-52, -28, 56, 3.2, "#44505c", 1);
    if (opt.jib !== false) sails += P("M8 -146 Q" + f(46 + (opt.fullJib || 8)) + " -82 64 -18 L14 -24 Z", "#fff9ec", "#8c96a1", 1.1);
    if (reef) sails += P("M-48 -32 L2 -32", "none", "#c9b98d", 2.5);
    return g(x, y, opt.flip ? -s : s, opt.heel || 0, hull + sails).replace(/scale\((-?[\d.]+)\)/, opt.flip ? "scale(-" + s + " " + s + ")" : "scale(" + s + ")");
  }
  function ship(x, y, s, opt) {                           // a cargo ship
    opt = opt || {};
    var inner = P("M-150 -6 L-146 -30 L150 -30 L162 -22 L150 -2 Q0 6 -140 4Z", opt.hull || "#36475a", "#1a2430", 1.2) + P("M-150 -12 L156 -12", "none", "#a33b32", 5) +
      R(-130, -66, 46, 36, "#eef1f4", 1, "#1a2430", 1) + R(-124, -62, 34, 6, "#5b7894") + R(-112, -88, 10, 22, "#d9483b") +
      [[-74, "#d9483b"], [-40, "#3b77c4"], [-6, "#e2a63a"], [28, "#3a9a6c"], [62, "#d9483b"], [96, "#3b77c4"]].map(function (c) { return R(c[0], -50, 32, 20, c[1], 1, "#1a2430", 0.6) + R(c[0], -70, 32, 20, c[1] === "#d9483b" ? "#3a9a6c" : "#e2a63a", 1, "#1a2430", 0.6); }).join("");
    return g(x, y, s, 0, inner).replace(/scale\((-?[\d.]+)\)/, opt.flip ? "scale(-" + s + " " + s + ")" : "scale(" + s + ")");
  }
  function fishing(x, y, s, opt) {
    opt = opt || {};
    var inner = P("M-60 -4 L-58 -24 L48 -24 L64 -30 L60 -4 Q40 4 -50 4Z", "#c9473c", "#4a1d18", 1.2) + R(-10, -48, 30, 24, "#f2eee6", 1, "#4a1d18", 1) + R(-6, -44, 22, 6, "#5b7894") +
      R(-40, -78, 3, 54, "#444") + P("M-38 -76 L40 -60 M-38 -70 L-70 -10", "none", "#444", 1.2) + P("M-68 -10 Q-84 10 -100 30", "none", "#777", 1, ' stroke-dasharray="3 3"');
    return g(x, y, s, 0, inner).replace(/scale\((-?[\d.]+)\)/, opt.flip ? "scale(-" + s + " " + s + ")" : "scale(" + s + ")");
  }
  function person(x, y, s, opt) {                         // standing, feet at y
    opt = opt || {};
    var vest = opt.vest ? P("M-8 -34 L8 -34 L9 -16 L-9 -16Z", O, "#a8541c", 1) : "";
    var inner = C(0, -46, 7, "#f2c9a0") + P("M-7 -51 Q0 -58 7 -51", "none", "#4a3426", 3) + P("M-9 -36 L9 -36 L8 -14 L-8 -14Z", opt.shirt || "#3b6ea8") + vest +
      P("M-6 -14 L-6 0 M6 -14 L6 0", "none", "#2c3e50", 4) + P("M-9 -33 L" + (opt.wave ? "-18 -50" : "-14 -16") + " M9 -33 L14 -16", "none", opt.shirt || "#3b6ea8", 3.6);
    return g(x, y, s, 0, inner);
  }
  function swimmer(x, y, s, opt) {                        // a head in the water, an arm up
    opt = opt || {};
    var inner = (opt.vest ? P("M-12 2 Q0 -8 12 2 L10 8 L-10 8Z", O) : "") + C(0, -6, 7, "#f2c9a0") + P("M-7 -10 Q0 -17 7 -10", "none", "#4a3426", 3) +
      P("M6 -2 L16 -22", "none", "#f2c9a0", 3.4) + P("M-18 4 q6 -4 12 0 q6 4 12 0 q6 -4 12 0", "none", "#fff", 1.4, ' opacity="0.7"');
    return g(x, y, s, 0, inner);
  }
  function flame(x, y, s, t) {                            // a flickering flame, base at y
    var k = Math.sin((t || 0) * 13) * 2, inner = P("M-16 0 Q-20 -22 -6 -34 Q-6 -22 0 -20 Q2 -40 " + f(10 + k) + " -52 Q12 -30 20 -24 Q22 -8 16 0Z", "#ff7a1a") + P("M-8 0 Q-10 -14 -2 -22 Q2 -12 6 -26 Q12 -14 10 0Z", "#ffd24a");
    return g(x, y, s, 0, inner);
  }
  function smoke(x, y, s, t, col) {
    var out = "";
    for (var i = 0; i < 6; i++) { var p = ((t || 0) * 0.35 + i / 6) % 1; out += C(x + Math.sin(p * 6 + i) * 8 * s + p * 30 * s, y - p * 90 * s, (6 + p * 16) * s, col || "#ff8a3d").replace("/>", ' opacity="' + f(0.55 * (1 - p)) + '"/>'); }
    return out;
  }

  // ---------------------------------------------------------------- equipment icons, each centred on 0,0 and about 60 units tall
  var I = {
    vest: function () { return P("M-18 -26 L-6 -26 L-4 -14 L4 -14 L6 -26 L18 -26 L24 -6 L22 26 L4 26 L2 -2 L-2 -2 L-4 26 L-22 26 L-24 -6Z", O, "#a8541c", 1.4) + P("M-22 6 L-4 6 M4 6 L22 6", "none", "#e8eef4", 3) + R(-3, 8, 6, 5, "#333", 1); },
    ring: function () { return C(0, 0, 24, "none", "#f2f2f2", 12) + [0, 90, 180, 270].map(function (a) { return '<g transform="rotate(' + (a + 45) + ')">' + R(-6, -31, 12, 14, O) + "</g>"; }).join("") + C(0, 0, 30, "none", "#c9d1da", 1) + P("M30 0 q14 10 4 26 q-8 10 6 22", "none", "#e6dcc6", 2); },
    light: function () { return R(-8, -4, 16, 26, "#ffcf3a", 4, "#8a6d12", 1.2) + P("M-8 -4 Q0 -22 8 -4Z", "#fff6c4", "#8a6d12", 1) + C(0, -12, 14, "#fff6c4").replace("/>", ' opacity="0.35"/>'); },
    flare: function () { return R(-6, -6, 12, 34, "#d9483b", 2, "#7a2019", 1) + R(-7, 18, 14, 10, "#333", 2) + C(0, -14, 10, "#ff4d3a") + C(0, -14, 18, "#ff4d3a").replace("/>", ' opacity="0.3"/>') + C(0, -14, 5, "#fff2c4"); },
    rocket: function () { return R(-7, -10, 14, 38, "#d9483b", 3, "#7a2019", 1) + P("M-7 -10 L0 -24 L7 -10Z", "#7a2019") + R(-7, 20, 14, 6, "#333") + P("M-14 -30 L-22 -44 M0 -30 L0 -48 M14 -30 L22 -44", "none", "#ffb020", 2.4); },
    smoke: function () { return R(-14, 8, 28, 18, O, 3, "#a8541c", 1.2) + C(-6, -6, 10, O).replace("/>", ' opacity="0.7"/>') + C(6, -16, 12, O).replace("/>", ' opacity="0.55"/>') + C(-2, -28, 13, O).replace("/>", ' opacity="0.35"/>'); },
    extinguisher: function () { return R(-11, -16, 22, 44, "#d9483b", 9, "#7a2019", 1.2) + R(-4, -24, 8, 8, "#333") + P("M4 -22 L18 -26 L20 -22 M-4 -22 Q-22 -24 -24 -6", "none", "#333", 2.6) + C(0, 0, 5, "#fff") + R(-7, 8, 14, 10, "#fff", 1); },
    vhf: function () { return R(-14, -18, 28, 46, "#2b2f36", 5, "#11151a", 1.2) + R(-10, -12, 20, 12, "#9ee6b0", 2) + T(0, -3, "16", 9, "#0b3d20", "middle", 800) + R(4, -36, 4, 18, "#2b2f36", 2) + [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return R(-9 + c * 7, 5 + r * 7, 5, 4, "#5b6470", 1); }).join(""); }).join("") + R(-10, -18, 7, 4, "#d9483b", 1); },
    epirb: function () { return R(-11, -10, 22, 38, "#ffcf3a", 6, "#8a6d12", 1.2) + R(-2, -34, 4, 26, "#333", 2) + C(0, -36, 4, "#d9483b") + T(0, 12, "SOS", 8, "#5a4510", "middle", 800); },
    raft: function () { return P("M-30 6 Q-30 -10 0 -12 Q30 -10 30 6 Q30 18 0 20 Q-30 18 -30 6Z", O, "#a8541c", 1.4) + P("M-22 -6 Q0 -40 22 -6", "#f6a35f", "#a8541c", 1.2) + P("M-24 6 Q0 14 24 6", "none", "#a8541c", 1); },
    compass: function () { return C(0, 0, 26, "#1d2a38", "#c9d1da", 2) + C(0, 0, 20, "#f4f1e6") + P("M0 -16 L4 0 L0 16 L-4 0Z", "#d9483b") + P("M0 0 L4 0 L0 16 L-4 0Z", "#33465a") + T(0, -21, "N", 7, "#fff", "middle", 800) + C(0, 0, 2, "#333"); },
    anchor: function () { return C(0, -24, 5, "none", "#7c8794", 3) + P("M0 -19 L0 22 M-12 -10 L12 -10 M-22 8 Q-18 24 0 24 Q18 24 22 8 M-22 8 L-26 14 M22 8 L26 14", "none", "#7c8794", 4); },
    barometer: function () { return C(0, 0, 26, "#7a5636", "#4a321e", 2) + C(0, 0, 21, "#f4f1e6") + P("M-14 10 A16 16 0 1 1 14 10", "none", "#33465a", 1) + P("M0 0 L-9 -11", "none", "#d9483b", 2) + C(0, 0, 2.4, "#333") + T(0, 13, "hPa", 6, "#33465a"); },
    gps: function () { return R(-18, -24, 36, 50, "#2b2f36", 6, "#11151a", 1.2) + R(-14, -19, 28, 30, "#1c5d8f", 2) + P("M-14 -2 Q-2 -14 14 -8", "none", "#e8d9a0", 3) + C(4, -6, 3, O) + [0, 1, 2].map(function (c) { return R(-12 + c * 9, 16, 6, 5, "#5b6470", 1); }).join(""); },
    binoculars: function () { return C(-11, 8, 10, "#2b2f36") + C(11, 8, 10, "#2b2f36") + R(-18, -16, 14, 24, "#3b4450", 3) + R(4, -16, 14, 24, "#3b4450", 3) + R(-4, -8, 8, 8, "#2b2f36") + C(-11, 8, 6, "#6db7ff") + C(11, 8, 6, "#6db7ff"); },
    horn: function () { return P("M-22 -6 L2 -14 L22 -24 L22 24 L2 14 L-22 6Z", "#c9d1da", "#6b7785", 1.4) + R(-28, -8, 8, 16, "#d9483b", 2) + P("M28 -14 q8 14 0 28 M34 -20 q12 20 0 40", "none", "#fe8b3c", 2); },
    bell: function () { return P("M-18 16 Q-18 -18 0 -20 Q18 -18 18 16Z", "#d4a83a", "#7a5a10", 1.4) + R(-22, 14, 44, 5, "#7a5a10", 2) + C(0, 24, 4, "#7a5a10") + R(-3, -28, 6, 8, "#7a5a10"); },
    pump: function () { return R(-8, -20, 16, 46, "#3b77c4", 3, "#1d3f6a", 1.2) + R(-2, -36, 4, 16, "#666") + R(-12, -38, 24, 4, "#333", 2) + P("M8 18 Q26 18 26 34", "none", "#333", 3); },
    bucket: function () { return P("M-18 -10 L18 -10 L13 24 L-13 24Z", "#3a9a6c", "#1f5a3d", 1.4) + P("M-18 -10 Q0 -36 18 -10", "none", "#555", 2); },
    firstaid: function () { return R(-24, -16, 48, 36, "#f4f4f4", 5, "#a33b32", 1.6) + R(-6, -10, 12, 24, "#d9483b") + R(-12, -4, 24, 12, "#d9483b") + R(-8, -22, 16, 6, "#a33b32", 2); },
    torch: function () { return R(-18, -6, 30, 12, "#333", 3) + R(12, -9, 8, 18, "#555", 2) + P("M20 -9 L52 -22 L52 22 L20 9Z", "#fff6c4", null, 0, ' opacity="0.45"'); },
    flag: function (c) { return R(-2, -30, 3, 60, "#8a95a2") + P("M1 -30 L30 -24 L1 -12Z", c || "#d9483b"); },
    doc: function (c) { return P("M-18 -24 L10 -24 L18 -16 L18 26 L-18 26Z", "#f8f6ef", "#8c96a1", 1.2) + P("M10 -24 L10 -16 L18 -16", "none", "#8c96a1", 1.2) + [-8, -1, 6, 13].map(function (y) { return R(-12, y, y === 13 ? 14 : 24, 2.6, "#b8c0c8", 1); }).join("") + R(-12, -18, 16, 5, c || O, 1); },
    card: function (c) { return R(-26, -17, 52, 34, c || "#e9f1fb", 4, "#8c96a1", 1.2) + R(-21, -10, 14, 18, "#c8d3df", 2) + R(-3, -9, 22, 3, "#8c96a1", 1) + R(-3, -2, 18, 3, "#8c96a1", 1) + R(-3, 5, 20, 3, "#8c96a1", 1); },
    phone: function () { return R(-12, -24, 24, 48, "#2b2f36", 5) + R(-9, -18, 18, 34, "#6db7ff", 2) + C(0, 20, 2, "#777"); },
    chart: function () { return R(-28, -20, 56, 40, "#f6f2e4", 2, "#8c96a1", 1.2) + P("M-28 -4 Q-14 -14 -4 -8 Q6 -2 0 20", "#e9dcaa", "#8c96a1", 0.8) + P("M6 -12 L22 10", "none", "#d9483b", 1.6) + C(6, -12, 2, "#d9483b") + C(22, 10, 2, "#d9483b"); },
    dividers: function () { return P("M0 -26 L-12 24 M0 -26 L12 24", "none", "#5b6470", 3.4) + C(0, -26, 5, "#9ca3af", "#374151", 1.2) + R(-2, -38, 4, 10, "#374151", 1); },
    setsquare: function () { return P("M-26 20 L26 20 L-26 -24Z", "#7dd3fc", "#0369a1", 1.4, ' fill-opacity="0.45"') + P("M-18 12 L6 12 L-18 -8Z", "none", "#0369a1", 1) + [0, 1, 2, 3, 4, 5].map(function (i) { return R(-24 + i * 9, 16, 1, 4, "#0369a1"); }).join(""); },
    pencil: function () { return g(0, 0, 1, 32, P("M0 28 L-5 16 L5 16Z", "#f3d19c") + P("M0 28 L-1.6 24 L1.6 24Z", "#333") + R(-5, -22, 10, 38, "#f59e0b") + R(-5, -27, 10, 5, "#aeb6c0") + R(-5, -33, 10, 6, "#f28b9b", 2)); },
    clock: function () { return C(0, 0, 24, "#f4f1e6", "#33465a", 3) + P("M0 0 L0 -15 M0 0 L10 6", "none", "#33465a", 2.6) + C(0, 0, 2, "#d9483b"); },
    fuel: function () { return P("M-16 -18 L8 -18 L18 -8 L18 26 L-16 26Z", "#d9483b", "#7a2019", 1.4) + R(-12, -26, 10, 8, "#333", 1) + P("M1 -6 Q-8 6 -6 10 Q1 18 8 10 Q10 6 1 -6Z", "#f4d7d4"); },
    battery: function () { return R(-22, -14, 44, 30, "#2b2f36", 3) + R(-16, -20, 8, 6, "#d9483b") + R(8, -20, 8, 6, "#333") + T(-12, 8, "+", 14, "#fff", "middle", 800) + T(12, 8, "−", 14, "#fff", "middle", 800); },
    wrench: function () { return g(0, 0, 1, 45, R(-3.5, -18, 7, 40, "#9aa6b3", 3) + P("M-10 -24 A10 10 0 1 1 10 -24 L4 -24 L4 -16 L-4 -16 L-4 -24Z", "#9aa6b3")); },
    rope: function () { return C(0, 0, 22, "none", "#e6dcc6", 5) + C(0, 0, 15, "none", "#d6c9ab", 5) + C(0, 0, 8, "none", "#e6dcc6", 5) + P("M22 0 q10 14 -2 26", "none", "#e6dcc6", 5); },
    fender: function () { return R(-11, -24, 22, 48, "#3b77c4", 11, "#1d3f6a", 1.2) + P("M0 -24 L0 -34", "none", "#e6dcc6", 3); },
    boathook: function () { return P("M-28 22 L22 -20", "none", "#c49a5a", 4) + P("M22 -20 L28 -26 M22 -20 L30 -16 Q34 -22 28 -26", "none", "#7c8794", 3); },
    ladder: function () { return P("M-12 -26 L-12 26 M12 -26 L12 26", "none", "#9aa6b3", 3.4) + [-16, -4, 8, 20].map(function (y) { return P("M-12 " + y + " L12 " + y, "none", "#9aa6b3", 3); }).join(""); },
    harness: function () { return P("M-14 -24 L-6 24 M14 -24 L6 24 M-14 -4 L14 -4", "none", "#f0c53a", 5) + P("M6 24 Q20 30 28 18", "none", "#333", 2.4) + C(28, 16, 4, "none", "#777", 2.4); },
    radar: function () { return P("M-24 -4 L24 -4 L18 8 L-18 8Z", "#e4e9ef", "#6b7785", 1.4) + R(-3, 8, 6, 16, "#6b7785") + P("M-30 -22 q8 -8 0 -16 M30 -22 q-8 -8 0 -16", "none", "#fe8b3c", 2); },
    reflector: function () { return P("M0 -24 L18 0 L0 24 L-18 0Z", "#c9d1da", "#6b7785", 1.4) + P("M0 -24 L0 24 M-18 0 L18 0", "none", "#6b7785", 1); },
    knife: function () { return P("M-24 8 L4 -6 L24 -12 Q14 0 4 4Z", "#c9d1da", "#6b7785", 1) + R(-30, 4, 14, 8, "#7a5636", 2); },
    sun: function () { var o = C(0, 0, 13, "#ffd24a"); for (var a = 0; a < 360; a += 45) { var c = Math.cos(a * RAD), s = Math.sin(a * RAD); o += P("M" + f(c * 18) + " " + f(s * 18) + " L" + f(c * 26) + " " + f(s * 26), "none", "#ffd24a", 3); } return o; },
    cloud: function (c) { return C(-12, 4, 12, c || "#dfe6ee") + C(4, -4, 15, c || "#dfe6ee") + C(18, 6, 10, c || "#dfe6ee") + R(-24, 4, 52, 12, c || "#dfe6ee", 6); },
    rain: function () { return I.cloud("#9aa6b3") + P("M-12 22 l-4 10 M0 22 l-4 10 M12 22 l-4 10", "none", "#6db7ff", 2.4); },
    storm: function () { return I.cloud("#6b7785") + P("M2 18 L-6 32 L2 32 L-4 46", "none", "#ffd24a", 3); },
    fog: function () { return [-12, -2, 8, 18].map(function (y, i) { return P("M" + (-26 + i * 3) + " " + y + " L" + (26 - i * 4) + " " + y, "none", "#c9d1da", 4); }).join(""); },
    wind: function () { return P("M-26 -10 L10 -10 Q22 -10 22 -20 Q22 -28 14 -28 M-26 2 L18 2 M-26 14 L8 14 Q18 14 18 22 Q18 30 10 30", "none", "#c9d1da", 3.4); },
    book: function (c, label) { return R(-14, -26, 28, 52, c || "#1d4f7a", 2, "#0b1622", 1) + R(-14, -26, 4, 52, "rgba(0,0,0,0.25)") + R(-8, -16, 18, 3, "#f4d38a", 1) + (label ? T(1, 10, label, 7, "#f4f1e6", "middle", 700) : ""); },
    thermometer: function () { return R(-4, -24, 8, 36, "#f4f1e6", 4, "#6b7785", 1.2) + C(0, 16, 8, "#d9483b") + R(-1.6, -14, 3.2, 28, "#d9483b"); },
    check: function (ok) { return C(0, 0, 14, ok ? "#35d07f" : "#ff5a5f") + P(ok ? "M-6 0 L-2 5 L7 -5" : "M-5 -5 L5 5 M5 -5 L-5 5", "none", "#0b1622", 3); }
  };
  function icon(name, x, y, s, arg, arg2) { return g(x, y, s || 1, 0, I[name](arg, arg2)); }

  // a card with an icon and a label, for equipment lists and choices
  function tile(x, y, w, h, name, label, opt) {
    opt = opt || {};
    var bg = opt.off ? "#0f1d2c" : opt.bg || "#13293d", st = opt.hi ? O : opt.off ? "#1b2b3b" : "#2a4560";
    return R(x, y, w, h, bg, 12, st, opt.hi ? 2.4 : 1.2) + g(x + w / 2, y + h * 0.42, Math.min(w, h) / 92, 0, I[name](opt.arg)).replace("<g ", opt.off ? '<g opacity="0.25" ' : "<g ") +
      T(x + w / 2, y + h - 12, label, opt.size || 12, opt.off ? "#47607a" : K, "middle", 650) + (opt.badge != null ? C(x + w - 14, y + 14, 12, opt.off ? "#223447" : O) + T(x + w - 14, y + 18.5, opt.badge, 12, INK, "middle", 800) : "");
  }
  // a gauge needle from 0..1, centre x,y, radius r
  function gauge(x, y, r, v, label, colors) {
    var out = "", a0 = -120, a1 = 120;
    (colors || [[0, 0.6, "#35d07f"], [0.6, 0.85, "#ffd24a"], [0.85, 1, "#ff5a5f"]]).forEach(function (c) {
      var s = a0 + (a1 - a0) * c[0], e = a0 + (a1 - a0) * c[1], p0 = [x + r * Math.sin(s * RAD), y - r * Math.cos(s * RAD)], p1 = [x + r * Math.sin(e * RAD), y - r * Math.cos(e * RAD)];
      out += P("M" + f(p0[0]) + " " + f(p0[1]) + " A" + r + " " + r + " 0 0 1 " + f(p1[0]) + " " + f(p1[1]), "none", c[2], 7);
    });
    var a = a0 + (a1 - a0) * Math.max(0, Math.min(1, v));
    out += P("M" + x + " " + y + " L" + f(x + (r - 4) * Math.sin(a * RAD)) + " " + f(y - (r - 4) * Math.cos(a * RAD)), "none", "#f4f1e6", 3) + C(x, y, 5, "#f4f1e6");
    if (label) out += T(x, y + r * 0.62, label, 12, K, "middle", 700);
    return out;
  }

  window.PN_art = { id: id, grad: grad, rgrad: rgrad, g: g, P: P, R: R, C: C, T: T, scene: scene, waves: waves, coast: coast, lighthouse: lighthouse,
    motorboat: motorboat, sailboat: sailboat, ship: ship, fishing: fishing, person: person, swimmer: swimmer, flame: flame, smoke: smoke,
    I: I, icon: icon, tile: tile, gauge: gauge, O: O, K: K, DIM: DIM, INK: INK };
})();
