/* patentenautica: interactive demos, part six. Waves, fronts, the weather bulletin, the chartplotter, nautical publications,
   set squares, hours and minutes, the deviation table, interception. */
(function () {
  "use strict";
  var X = window.PN_demos, D = X.D, A = window.PN_art, K = X.K, O = X.O, DIM = X.DIM, GREEN = X.GREEN, RED = X.RED, YELLOW = X.YELLOW, BLUE = X.BLUE, LINE = X.LINE, RAD = X.RAD;
  var clamp = X.clamp, num = X.num, d3 = X.d3, norm = X.norm, arrow = X.arrow;
  var P = A.P, R = A.R, C = A.C, T = A.T, G = A.g, I = A.I;
  function lines(text, max) { var out = [""]; String(text).split(" ").forEach(function (w) { if ((out[out.length - 1] + " " + w).trim().length > max) out.push(w); else out[out.length - 1] = (out[out.length - 1] + " " + w).trim(); }); return out; }
  function block(x, y, text, max, size, color, weight, anchor) { return lines(text, max).map(function (l, i) { return T(x, y + i * size * 1.32, l, size, color || K, anchor || "start", weight); }).join(""); }
  function poly(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }
  function hhmm(m) { m = Math.round(m); m = ((m % 1440) + 1440) % 1440; return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + (m % 60)).slice(-2); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var DOUG = [[0.1, 1, "quasi calmo"], [0.5, 2, "poco mosso"], [1.25, 3, "mosso"], [2.5, 4, "molto mosso"], [4, 5, "agitato"], [6, 6, "molto agitato"], [9, 7, "grosso"], [14, 8, "molto grosso"], [99, 9, "tempestoso"]];
  function douglas(h) { for (var i = 0; i < DOUG.length; i++) if (h <= DOUG[i][0]) return DOUG[i]; return DOUG[8]; }
  var BFT = [1, 3, 6, 10, 16, 21, 27, 33, 40, 47, 55, 63];
  function beaufort(kn) { for (var i = 0; i < BFT.length; i++) if (kn <= BFT[i]) return i; return 12; }

  // ================================================================ how waves grow
  D.onde = function (h) {
    h.slider("u", "Vento", 4, 45, 1, 18, function (v) { return v + " nodi · forza " + beaufort(v); });
    h.slider("hrs", "Da quante ore soffia", 1, 36, 1, 8, function (v) { return v + " h"; });
    h.slider("f", "Mare libero sopravvento (fetch)", 2, 300, 1, 60, function (v) { return v + " miglia"; });
    h.check("shoal", "Mostra il basso fondale", true);
    h.caption("L'altezza delle onde dipende da tre cose insieme: quanto è forte il vento, da quanto tempo soffia e su quanto mare libero. Basta che una delle tre sia piccola perché il mare resti basso. I valori sono indicativi.");
    var t = 0;
    h.onDraw(function (s) {
      var U = s.u * 0.514, full = 0.21 * U * U / 9.81, fetchH = 0.0016 * U * Math.sqrt(s.f * 1852 / 9.81), tFull = 4 + s.u * 0.6, durH = full * Math.pow(Math.min(1, s.hrs / tFull), 0.7), Hs = Math.max(0.05, Math.min(full, fetchH, durH));
      var lim = Hs === full ? "è il massimo per questo vento: il mare è completamente formato" : Hs === fetchH ? "a limitarla è il fetch: il mare libero è troppo poco" : "a limitarla è la durata: il vento non soffia da abbastanza tempo", dg = douglas(Hs);
      var W = 700, H = 320, HY = 170, amp = Math.min(70, Hs * 14), len = 90 + Hs * 40, g = A.scene(W, H, 90, Hs > 2.5 ? "storm" : "day", t, { nosun: true });
      g += R(0, 90, W, H - 90, "#1d4f7a");
      var top = [], x;
      for (x = 0; x <= (s.shoal ? 520 : W); x += 6) { var ph = (x - t * len * 0.35) / len * 2 * Math.PI, y = HY - amp * (0.5 * Math.cos(ph) + 0.15 * Math.cos(2 * ph)); top.push([x, y]); }
      if (s.shoal) for (x = 520; x <= W; x += 6) { var k = (x - 520) / 180, ph2 = (x - t * len * 0.3) / (len * (1 - k * 0.5)) * 2 * Math.PI, a2 = amp * (1 + k * 1.2), y2 = HY - a2 * (0.5 * Math.cos(ph2) + 0.25 * Math.cos(2 * ph2)) + k * 10; top.push([x, y2]); }
      g += P(poly(top) + " L" + W + " " + H + " L0 " + H + "Z", "#2f7fb5") + P(poly(top), "none", "#e8f4fc", 2.2);
      for (var i = 0; i < top.length - 2; i += 3) if (top[i][1] < HY - amp * 0.55 && Hs > 0.9) g += C(top[i][0], top[i][1] - 2, 3 + Hs, "#ffffff").replace("/>", ' opacity="0.7"/>');
      if (s.shoal) { g += P("M520 " + H + " L700 250 L700 " + H + "Z", "#d8c38a") + T(640, 306, "le onde frangono", 11.5, "#3a2a10", "middle", 750); for (i = 0; i < 6; i++) { var q = (t * 0.7 + i / 6) % 1; g += C(600 + q * 80, 190 + Math.sin(i) * 10, 4 + q * 6, "#fff").replace("/>", ' opacity="' + (1 - q) * 0.8 + '"/>'); } }
      for (i = 0; i < 3; i++) g += arrow(30 + i * 60, 40 + i * 6, 70 + i * 60 + s.u, 40 + i * 6, "#fff", 2.4);
      g += R(W - 240, 14, 226, 70, "rgba(10,24,38,0.82)", 12) + T(W - 226, 40, "Onde di " + num(Hs) + " m", 18, "#fff", "start", 800) + T(W - 226, 64, "Douglas " + dg[1] + " · mare " + dg[2], 13, dg[1] >= 5 ? "#ffb4ae" : "#bfe8cf", "start", 700);
      h.svg(W, H, g, "Formazione delle onde");
      h.readout("Con " + s.u + " nodi di vento, dopo " + s.hrs + " ore e su " + s.f + " miglia di mare libero, l'onda significativa è di circa <b>" + num(Hs) + " metri</b>: " + lim + ". Una onda ogni mille, in questo mare, è alta quasi il doppio.");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ a front passing over the boat
  D.fronte = function (h) {
    var tau = 0, play = true;
    h.slider("tau", "Il tempo che passa", 0, 100, 1, 0, function (v) { return Math.round(v * 0.48) + " ore"; });
    var btn = h.button("Pausa", function () { play = !play; });
    h.caption("Una perturbazione atlantica passa sopra la barca da ovest a est: prima il fronte caldo, poi il settore caldo, poi il fronte freddo. Guarda le nubi, il barometro e il vento cambiare nell'ordine in cui li vedresti tu.");
    var t = 0;
    h.onDraw(function (s) {
      tau = s.tau / 100; btn.textContent = play ? "Pausa" : "Riparti";
      var W = 700, H = 356, HY = 190, off = 450 + tau * 1030, g = A.scene(W, 240, HY, tau > 0.15 && tau < 0.8 ? "storm" : "day", t, { nosun: tau > 0.1 && tau < 0.85 });
      function wx(x) { return x + off - 260; }
      g += P("M" + wx(-400) + " " + (HY - 20) + " L" + wx(60) + " 40 L" + wx(60) + " " + HY + "Z", "#9aa6b3", null, 0, ' opacity="0.35"');
      g += P("M" + wx(-560) + " " + HY + " L" + wx(-530) + " 30 L" + wx(-480) + " 40 L" + wx(-470) + " " + HY + "Z", "#4a525c", null, 0, ' opacity="0.8"');
      g += G(wx(160), 70, 1.1, 0, I.cloud("#ffffff")) + G(wx(250), 60, 0.8, 0, I.cloud("#ffffff")).replace("<g ", '<g opacity="0.5" ');
      g += G(wx(-40), 110, 1.4, 0, I.rain()) + G(wx(-160), 120, 1.5, 0, I.rain()) + G(wx(-300), 120, 1.2, 0, I.cloud("#8a95a2")) + G(wx(-510), 90, 2, 0, I.storm()) + G(wx(-640), 90, 1, 0, I.cloud("#ffffff"));
      g += T(wx(40), 30, "fronte caldo", 12, "#fff", "middle", 800) + T(wx(-300), 30, "settore caldo", 12, "#fff", "middle", 800) + T(wx(-510), 22, "fronte freddo", 12, "#fff", "middle", 800);
      g += A.sailboat(350, 222, 0.42, { main: false, jib: false });
      var pres = function (q) { return q < 0.15 ? 1016 - q * 10 : q < 0.42 ? 1014.5 - (q - 0.15) / 0.27 * 9 : q < 0.6 ? 1005.5 - (q - 0.42) * 6 : q < 0.66 ? 1004.4 - (q - 0.6) * 40 : 1002 + (q - 0.66) / 0.34 * 13; };
      var wdir = tau < 0.42 ? 150 + tau * 60 : tau < 0.62 ? 200 + (tau - 0.42) * 50 : 300 + Math.min(1, (tau - 0.62) * 10) * 20, wkn = tau < 0.3 ? 10 + tau * 30 : tau < 0.6 ? 18 : tau < 0.7 ? 30 : 22 - (tau - 0.7) * 25;
      g += R(0, 240, W, H - 240, "#0c1b2b") + T(20, 262, "BAROGRAFO", 11, DIM, "start", 800);
      var pts = []; for (var q = 0; q <= tau; q += 0.005) pts.push([20 + q * 400, 330 - (pres(q) - 998) * 3.6]);
      g += R(20, 268, 400, 66, "#0f2233", 6) + (pts.length > 1 ? P(poly(pts), "none", O, 2.5) : "") + T(430, 300, Math.round(pres(tau)) + " hPa", 18, "#fff", "start", 800) + T(430, 320, tau < 0.6 ? "in discesa" : tau < 0.66 ? "minimo" : "in risalita", 12, tau < 0.6 ? "#ffb4ae" : "#bfe8cf", "start", 700);
      var wv = X.vec(630, 296, 30, wdir), wt = X.vec(630, 296, -30, wdir);
      g += C(630, 296, 36, "#0f2233", LINE, 1) + arrow(wv[0], wv[1], wt[0], wt[1], BLUE, 3) + T(630, 254, "vento " + Math.round(wkn) + " kn", 12, K, "middle", 700) + T(630, 348, "da " + X.windName(wdir), 11, DIM, "middle");
      h.svg(W, H, g, "Passaggio di una perturbazione");
      h.readout(tau < 0.15 ? "Cirri che avanzano da ovest e si infittiscono: il barometro comincia a scendere piano. Il fronte caldo è ancora a centinaia di chilometri." :
        tau < 0.42 ? "Il cielo si chiude, le nubi si abbassano, comincia una pioggia fine e continua. Il vento rinforza da sud-est e da sud, il barometro scende con regolarità." :
        tau < 0.6 ? "Settore caldo: aria umida e tiepida, foschia, cielo grigio. Il barometro scende ancora, ma più lentamente." :
        tau < 0.7 ? "Arriva il fronte freddo: cumulonembi, rovesci e raffiche violente, il vento salta a ovest e nord-ovest. È il momento più duro." :
        "Il fronte freddo è passato: il barometro risale in fretta, l'aria è fresca e limpida, cumuli sparsi. Il vento da nord-ovest resta teso per qualche ora.");
    });
    h.animate(function (time, dt) { t = time; if (play) { h.state.tau = (h.state.tau + dt * 3.2) % 100; var i = h.el.querySelector('input[type=range]'); if (i) { i.value = h.state.tau; var o = i.nextSibling; if (o) o.textContent = Math.round(h.state.tau * 0.48) + " ore"; } } h.update(); });
  };

  // ================================================================ reading the bulletin
  var ZONES = ["Mar Ligure", "Tirreno settentrionale", "Tirreno centrale", "Mare di Sardegna", "Canale di Sicilia", "Ionio settentrionale", "Adriatico centrale", "Adriatico settentrionale"];
  var DIRS = [["N", 0, "settentrionali"], ["NE", 45, "nord-orientali"], ["E", 90, "orientali"], ["SE", 135, "sud-orientali"], ["S", 180, "meridionali"], ["SW", 225, "sud-occidentali"], ["W", 270, "occidentali"], ["NW", 315, "nord-occidentali"]];
  var SEAS = [[2, "poco mosso", 0.5], [3, "mosso", 1.25], [4, "molto mosso", 2.5], [5, "agitato", 4]];
  var SKY = [["sereno", "sun"], ["poco nuvoloso", "cloud"], ["nuvoloso con piogge", "rain"], ["temporali", "storm"], ["foschia", "fog"]];
  D.bollettino = function (h) {
    var b = null;
    function make() {
      var f = 2 + Math.floor(Math.random() * 6), up = Math.random() < 0.4 ? Math.min(8, f + 1 + Math.floor(Math.random() * 2)) : f, sea = SEAS[clamp(Math.round(up * 0.6 - 0.6), 0, 3)], dir = pick(DIRS), sky = up >= 6 ? pick([SKY[2], SKY[3]]) : pick(SKY.slice(0, 3).concat([SKY[4]]));
      b = { z: pick(ZONES), f: f, up: up, dir: dir, sea: sea, sky: sky, burr: up >= 7 };
      var ok = up <= 4 && sea[0] <= 3 && sky[1] !== "storm";
      h.readout("Hai un gommone di 6 metri con marcatura CE di categoria C e vuoi fare una gita di quattro ore entro 3 miglia. Esci?");
      h.opts(["Sì, esco", "No, resto in porto"], ok ? 0 : 1, function (right) { h.readout((right ? '<span class="ok">Giusto.</span> ' : '<span class="bad">Ci ripenserei.</span> ') + (ok ? "Vento fino a forza 4 e mare al massimo mosso, senza temporali: condizioni buone per la tua barca. Tieni comunque d'occhio il cielo." : "La categoria C è progettata per vento fino a forza 6 e onde fino a 2 metri, ma è un limite, non un obiettivo. Con " + (b.burr ? "un avviso di burrasca" : up > 4 ? "vento in aumento a forza " + up : sky[1] === "storm" ? "temporali previsti" : "mare " + sea[1]) + " una gita non vale il rischio.")); });
    }
    h.button("Nuovo bollettino", make);
    h.caption("Un bollettino Meteomar inventato, ma scritto come quelli veri, e sotto la sua traduzione in figure. Leggi, poi decidi se uscire.");
    make();
    h.onDraw(function () {
      var W = 700, H = 330, g = R(0, 0, W, H, "#0a1826"), txt = (b.burr ? "AVVISO DI BURRASCA. " : "") + b.z.toUpperCase() + ": " + b.dir[0] + " " + b.f + (b.up > b.f ? " IN AUMENTO " + b.up : "") + ", MARE " + b.sea[1].toUpperCase() + ", " + b.sky[0].toUpperCase() + ", VISIBILITÀ " + (b.sky[1] === "fog" ? "RIDOTTA" : "BUONA") + ".";
      g += R(16, 16, W - 32, 92, "#06121e", 10, "#1f3550", 1) + T(30, 40, "METEOMAR · PREVISIONE PER LE PROSSIME 12 ORE", 11, "#6db7ff", "start", 800) + block(30, 64, txt, 70, 15, "#e6f2ea", 700);
      var cells = [["vento da", G(90, 196, 1, 0, '<circle r="34" fill="#0f2233" stroke="#1f3550"/>' + (function () { var a = X.vec(0, 0, 26, b.dir[1]), z = X.vec(0, 0, -24, b.dir[1]); return arrow(a[0], a[1], z[0], z[1], BLUE, 4); })()), b.dir[2]],
        ["forza", T(250, 212, b.f + (b.up > b.f ? "→" + b.up : ""), 34, b.up >= 6 ? "#ffb4ae" : "#fff", "middle", 800), "Beaufort, " + BFT[Math.max(0, b.f - 1)] + "–" + BFT[b.up] + " kn"],
        ["mare", G(410, 200, 1, 0, P("M-40 10 q10 -" + b.sea[0] * 5 + " 20 0 t20 0 t20 0 t20 0", "none", "#6db7ff", 4)), "onde fino a " + num(b.sea[2], 2).replace(",00", "") + " m"],
        ["cielo", G(570, 200, 1.1, 0, I[b.sky[1]]()), b.sky[0]]];
      cells.forEach(function (c, i) { var x = 20 + i * 165; g += R(x, 126, 150, 150, "#0f2233", 12, "#1f3550", 1) + T(x + 75, 148, c[0], 12, DIM, "middle", 800) + c[1] + T(x + 75, 262, c[2], 12, K, "middle", 650); });
      if (b.burr) g += R(20, 288, 300, 30, "#a33b32", 8) + T(170, 308, "Avviso di burrasca: forza 7 o più", 13, "#fff", "middle", 800);
      h.svg(W, H, g, "Bollettino del mare tradotto in figure");
    });
  };

  // ================================================================ the chartplotter and its traps
  D.plotter = function (h) {
    h.slider("z", "Zoom", 1, 5, 1, 2, function (v) { return ["", "1 · tutto il golfo", "2", "3", "4", "5 · massimo dettaglio"][v]; });
    h.check("cur", "Corrente al traverso", true);
    h.check("route", "Rotta tracciata tra i due waypoint", true);
    h.caption("Un plotter cartografico. La barca segue la rotta verso il waypoint. Riduci lo zoom e guarda che cosa scompare. Con la corrente, la direzione in cui punta la prua (HDG) e quella in cui la barca va davvero (COG) non coincidono.");
    var t = 0;
    h.onDraw(function (s) {
      var W = 700, H = 340, z = Math.pow(1.6, s.z - 1), cx = 260, cy = 170, ph = (t * 0.03) % 1;
      var wp0 = [-200, 120], wp1 = [220, -120], bx = wp0[0] + (wp1[0] - wp0[0]) * ph, by = wp0[1] + (wp1[1] - wp0[1]) * ph, rock = [40, -17];
      function M(p) { return [cx + (p[0] - bx) * z * 0.45, cy + (p[1] - by) * z * 0.45]; }
      var g = R(0, 0, W, H, "#0b1622") + R(10, 10, 500, 320, "#cfe7f6", 8) + '<clipPath id="plclip"><rect x="10" y="10" width="500" height="320" rx="8"/></clipPath><g clip-path="url(#plclip)">';
      var land = [[-700, -190], [-150, -180], [-80, -130], [20, -150], [120, -165], [200, -160], [260, -140], [330, -170], [700, -190], [700, -800], [-700, -800]].map(M), land2 = [[270, 30], [370, 0], [440, 80], [350, 150], [260, 110]].map(M);
      g += P(poly(land) + "Z", "#e8dcaa", "#8a7a4a", 1) + P(poly(land2) + "Z", "#e8dcaa", "#8a7a4a", 1);
      var iso = [[-500, -140], [-80, -95], [120, -125], [500, -150]].map(M); g += P(poly(iso), "none", "#6aa6d4", 1.2, ' stroke-dasharray="6 4"');
      if (s.z >= 3) { var r = M(rock); g += C(r[0], r[1], 6 * z * 0.5 + 2, "#3a3a3a") + P("M" + (r[0] - 7) + " " + (r[1] - 7) + " l14 14 m0 -14 l-14 14", "none", "#d9483b", 2) + T(r[0] + 10, r[1] - 8, "scoglio isolato · 0,8 m", 11, "#333", "start", 700); }
      if (s.z >= 4) { var sh = M([-40, 40]); g += P("M" + (sh[0] - 30) + " " + sh[1] + " q30 -24 60 0 q-30 24 -60 0Z", "#a8d3ee", "#6aa6d4", 1) + T(sh[0], sh[1] + 4, "2,1", 10, "#1d4f7a", "middle", 700); }
      var a = M(wp0), b = M(wp1);
      if (s.route) g += P("M" + a[0] + " " + a[1] + " L" + b[0] + " " + b[1], "none", "#d946ef", 2.5);
      g += C(b[0], b[1], 7, "none", "#d946ef", 2.5) + T(b[0] + 10, b[1] - 8, "WPT 2", 11, "#86106b", "start", 800);
      var cog = Math.atan2(wp1[0] - wp0[0], -(wp1[1] - wp0[1])) / RAD, hdg = cog + (s.cur ? -14 : 0), bp = [cx, cy];
      g += P("M" + bp[0] + " " + bp[1] + " L" + (bp[0] + Math.sin(hdg * RAD) * 70) + " " + (bp[1] - Math.cos(hdg * RAD) * 70), "none", "#1d4f7a", 2, ' stroke-dasharray="4 4"') + P("M" + bp[0] + " " + bp[1] + " L" + (bp[0] + Math.sin(cog * RAD) * 90) + " " + (bp[1] - Math.cos(cog * RAD) * 90), "none", "#111", 2.4);
      g += X.boat(bp[0], bp[1], hdg, 26, O, "#7a2a08");
      if (s.cur) for (var i = 0; i < 4; i++) g += arrow(40 + i * 110, 300, 80 + i * 110, 290, "#3b77c4", 2);
      g += "</g>";
      var dist = Math.hypot(wp1[0] - bx, wp1[1] - by) / 60, rows = [["SOG", "7,2 kn"], ["STW", s.cur ? "6,8 kn" : "7,2 kn"], ["COG", d3(cog)], ["HDG", d3(hdg)], ["DPT", (s.z >= 3 && Math.abs(ph - 0.57) < 0.08 ? "1,4" : "18,6") + " m"], ["WPT 2", num(dist) + " M"]];
      rows.forEach(function (r, i) { g += R(522, 14 + i * 52, 166, 46, "#13232f", 8, "#2a4560", 1) + T(534, 34 + i * 52, r[0], 11, "#7fb4dd", "start", 800) + T(676, 50 + i * 52, r[1], 20, r[0] === "DPT" && r[1][0] === "1" ? "#ff5a5f" : "#e6f2ea", "end", 800); });
      if (s.z < 3) g += R(20, 20, 214, 30, "rgba(217,72,59,0.9)", 6) + T(127, 40, "zoom ridotto: dettagli nascosti", 12.5, "#fff", "middle", 800);
      h.svg(W, H, g, "Plotter cartografico");
      h.readout(s.z < 3 ? "Con lo zoom ridotto lo scoglio isolato sulla rotta <b>non viene disegnato</b>. La rotta sembra libera, ma passa proprio sopra. Prima di partire una rotta si controlla tutta, con lo zoom al massimo dettaglio." :
        "Ora lo scoglio si vede: la rotta tracciata tra i due waypoint ci passa sopra. Il plotter non te lo impedisce: va aggiunto un waypoint per girargli intorno." + (s.cur ? " La prua punta 14° più a sinistra della rotta sul fondo: è la correzione per la corrente." : ""));
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ which publication
  var BOOKS = [["Portolano", "#1d4f7a"], ["Elenco dei fari", "#a33b32"], ["Avvisi ai naviganti", "#3a9a6c"], ["Radioservizi", "#8c5bd6"], ["Carta 1111", "#b77d00"], ["Tavole di marea", "#2c7a8f"]];
  var BQ = [["Com'è l'ingresso del porto di Ponza e quali venti lo rendono difficile?", 0], ["Che caratteristica ha la luce del faro di Capo Mele?", 1], ["È stato segnalato un relitto davanti al porto: dove trovi la correzione della carta?", 2], ["A che ora e su che canale si ascolta il bollettino della stazione costiera?", 3],
    ["Che cosa vuol dire il simbolo di un asterisco con una croce sulla carta?", 4], ["A che ora c'è alta marea a Venezia domani?", 5], ["Dove si può ancorare a ridosso dal maestrale all'isola d'Elba?", 0], ["Quanto è alto il fanale verde del molo di Livorno e qual è la sua portata?", 1]];
  D.pubblicazioni = function (h) {
    var n = -1, pickB = -1, score = 0, done = 0, t = 0;
    function next() { n = (n + 1) % BQ.length; pickB = -1; h.readout("Tocca il libro giusto sullo scaffale."); }
    h.button("Altra domanda", next);
    h.caption("Ogni domanda ha il suo libro. Sullo scaffale ci sono le pubblicazioni dell'Istituto Idrografico della Marina: tocca quella in cui cercheresti la risposta.");
    h.drag(function (x, y, ph) {
      if (ph !== "down" || pickB >= 0) return;
      var i = Math.floor((x - 80) / 92); if (i < 0 || i >= BOOKS.length || y < 120 || y > 290) return;
      pickB = i; done++; var ok = i === BQ[n][1]; if (ok) score++;
      h.readout((ok ? '<span class="ok">Giusto.</span> ' : '<span class="bad">No: ' + BOOKS[BQ[n][1]][0] + ".</span> ") + ["Il Portolano descrive coste, porti, ancoraggi e pericoli.", "L'Elenco dei fari descrive tutte le luci: caratteristica, altezza, portata, settori.", "Gli Avvisi ai naviganti tengono aggiornate carte e pubblicazioni.", "I Radioservizi elencano stazioni, frequenze e orari dei bollettini.", "La carta 1111 spiega tutti i simboli delle carte.", "Le Tavole di marea danno ore e altezze delle maree nei porti principali."][BQ[n][1]] + " (" + score + " su " + done + ")");
    }, "pan-y");
    next();
    h.onDraw(function () {
      var W = 700, H = 320, g = "<defs>" + A.grad("shelf", [[0, "#3a2a1e"], [1, "#24180f"]]) + "</defs>" + R(0, 0, W, H, "url(#shelf)") + R(0, 290, W, 30, "#5a4030");
      g += R(20, 16, W - 40, 80, "#0c1b2b", 12, "#2a4560", 1) + block(40, 46, BQ[n][0], 80, 15.5, "#fff", 700);
      BOOKS.forEach(function (bk, i) {
        var x = 80 + i * 92 + 40, lift = i === pickB ? -18 : 0, ok = pickB >= 0 && i === BQ[n][1];
        g += G(x, 210 + lift, 2.6, 0, I.book(bk[1])) + (ok ? C(x, 136, 14, GREEN) + P("M" + (x - 6) + " 136 l4 5 l9 -10", "none", "#0b1622", 3) : "");
        lines(bk[0], 10).forEach(function (l, k) { g += T(x + 2, 230 + lift + k * 12, l, 10, "#f4f1e6", "middle", 800); });
      });
      h.svg(W, H, g, "Scaffale delle pubblicazioni nautiche");
    });
    h.animate(function (time) { t = time; });
  };

  // ================================================================ measuring a course with the set squares
  D.squadrette = function (h) {
    var q = 0, target = 70, mode = "free";
    h.slider("c", "Rotta da misurare", 0, 359, 1, 64, function (v) { return d3(v); });
    h.button("Mettimi alla prova", function () { mode = "quiz"; target = 10 + Math.floor(Math.random() * 340); q = 0; var o = norm(target + 180), w = norm(target + (Math.random() < 0.5 ? 10 : -10)); var opts = [target, o, w].sort(function () { return Math.random() - 0.5; }); h.opts(opts.map(d3), opts.indexOf(target), function (ok) { h.readout((ok ? '<span class="ok">Giusto.</span> ' : '<span class="bad">No.</span> ') + "La rotta va " + (target < 180 ? "verso est" : "verso ovest") + ", quindi è " + d3(target) + "."); }); });
    h.button("Torna libera", function () { mode = "free"; h.noOpts(); });
    h.caption("La squadretta appoggiata sulla rotta scivola lungo l'altra fino a un meridiano, senza ruotare. Sul goniometro si leggono due numeri: si sceglie quello che va nella direzione giusta.");
    h.onDraw(function (s) {
      var c = mode === "quiz" ? target : s.c, W = 700, H = 330, g = R(0, 0, W, H, "#f6f2e4"), A0 = [200, 230], L = 220, B0 = [A0[0] + Math.sin(c * RAD) * L, A0[1] - Math.cos(c * RAD) * L * 0.9];
      for (var x = 60; x < W; x += 140) g += P("M" + x + " 0 L" + x + " " + H, "none", "#9fb0c2", 1.2);
      for (var y = 40; y < H; y += 100) g += P("M0 " + y + " L" + W + " " + y, "none", "#c9d3dd", 1);
      g += T(480, 18, "meridiano", 11, "#5b6e82", "middle", 700) + P("M" + A0[0] + " " + A0[1] + " L" + B0[0].toFixed(1) + " " + B0[1].toFixed(1), "none", "#c2410c", 3) + C(A0[0], A0[1], 5, "#c2410c") + T(A0[0] - 12, A0[1] + 18, "A", 14, "#c2410c", "end", 800) + T(B0[0] + 10, B0[1], "B", 14, "#c2410c", "start", 800);
      var e = q < 0.5 ? 0 : Math.min(1, (q - 0.5) / 1.2), mid = [(A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2], tgt = [480, mid[1]], sq = [mid[0] + (tgt[0] - mid[0]) * e, mid[1] + (tgt[1] - mid[1]) * e];
      var sw = Math.min(1, Math.max(0, q - 1.7) / 1.4) * c;
      g += G(sq[0], sq[1], 1, c - 90, P("M-130 0 L130 0 L-130 -110Z", "#7dd3fc", "#0369a1", 1.6, ' fill-opacity="0.35"') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return R(-130 + i * 26, -6, 1.2, 6, "#0369a1"); }).join(""));
      g += G(sq[0], sq[1] + 70, 1, 0, P("M-150 0 L150 0 L150 -16 L-150 -16Z", "#7dd3fc", "#0369a1", 1.2, ' fill-opacity="0.3"')).replace("<g ", '<g opacity="' + (e < 1 ? 0.8 : 0.3) + '" ');
      if (e >= 1) {
        var Rr = 70, o = "";
        o += C(480, tgt[1], Rr, "#fbcfe8", "#b0148c", 1.2).replace("/>", ' fill-opacity="0.3"/>');
        var ep = [480 + Math.sin(sw * RAD) * Rr * 0.8, tgt[1] - Math.cos(sw * RAD) * Rr * 0.8];
        if (sw > 1) o += P("M480 " + (tgt[1] - Rr * 0.8) + " A" + Rr * 0.8 + " " + Rr * 0.8 + " 0 " + (sw > 180 ? 1 : 0) + " 1 " + ep[0].toFixed(1) + " " + ep[1].toFixed(1), "none", "#b0148c", 3);
        o += T(480, tgt[1] - Rr - 8, mode === "quiz" && q > 3.2 ? "" : d3(sw), 16, "#86106b", "middle", 800);
        o += T(600, tgt[1] - 30, "si legge anche " + d3(c + 180), 12, "#5b6e82", "middle", 700);
        g += o;
      }
      h.svg(W, H, g, "Misurare una rotta con le squadrette");
      if (mode === "free") h.readout("Rotta da A a B: <b>" + d3(c) + "</b>. La squadretta mostra anche " + d3(c + 180) + ", la rotta da B ad A. " + (c < 180 ? "Andando verso est si prende il valore tra 000° e 180°." : "Andando verso ovest si prende il valore tra 180° e 360°."));
      else if (q < 0.1) h.readout("Quale valore leggi per andare da A a B?");
    });
    h.animate(function (time, dt) { q = Math.min(4, q + dt); var c = h.state.c; if (h._lc !== c && mode === "free") { h._lc = c; q = 0; } h.update(); });
  };

  // ================================================================ hours, decimals and minutes
  D.orari = function (h) {
    var p = null, t = 0;
    function make() {
      var D_ = [4.5, 6, 7.5, 8, 9, 10, 10.5, 12, 13.5, 15][Math.floor(Math.random() * 10)], V = [5, 6, 8, 9, 10, 12, 15][Math.floor(Math.random() * 7)], T0 = (7 + Math.floor(Math.random() * 9)) * 60 + [0, 10, 15, 20, 30, 40, 45, 50][Math.floor(Math.random() * 8)];
      var hrs = D_ / V, m = Math.round(hrs * 60), wrong = Math.floor(hrs) * 60 + Math.round((hrs - Math.floor(hrs)) * 100), opts = [T0 + m, T0 + wrong, T0 + m + 10];
      if (wrong === m) opts[1] = T0 + m - 10;
      p = { D: D_, V: V, T0: T0, hrs: hrs, m: m, t: 0 };
      var o = opts.map(hhmm), right = o[0], sh = o.slice().sort(function () { return Math.random() - 0.5; });
      h.readout("A che ora arrivi?");
      h.opts(sh, sh.indexOf(right), function (ok) { h.readout((ok ? '<span class="ok">Giusto.</span> ' : '<span class="bad">No.</span> ') + "Tempo = " + num(D_) + " ÷ " + V + " = " + num(hrs, 2) + " ore. La parte decimale si moltiplica per 60: " + num(hrs - Math.floor(hrs), 2) + " × 60 = " + Math.round((hrs - Math.floor(hrs)) * 60) + " minuti. Arrivo alle <b>" + right + "</b>." + (sh.indexOf(hhmm(T0 + wrong)) >= 0 && wrong !== m ? " L'errore classico è leggere i decimali come minuti: " + hhmm(T0 + wrong) + "." : "")); });
    }
    h.button("Altro problema", make);
    h.caption("L'errore più comune del carteggio entro 12 miglia: 1,25 ore non sono un'ora e 25 minuti. L'orologio mostra il viaggio.");
    make();
    h.onDraw(function () {
      var W = 700, H = 300, g = R(0, 0, W, H, "#0a1826"), cx = 170, cy = 150, r = 110, e = Math.min(1, p.t / 2.2);
      g += C(cx, cy, r + 10, "#f4f1e6", "#33465a", 4);
      for (var i = 0; i < 60; i++) { var a = i * 6 * RAD; g += P("M" + (cx + Math.sin(a) * r) + " " + (cy - Math.cos(a) * r) + " L" + (cx + Math.sin(a) * (r - (i % 5 ? 5 : 12))) + " " + (cy - Math.cos(a) * (r - (i % 5 ? 5 : 12))), "none", "#33465a", i % 5 ? 1 : 2.5); }
      var startA = (p.T0 % 720) / 720 * 360, endA = startA + p.m / 720 * 360 * e;
      function pt(deg, rr) { return [cx + Math.sin(deg * RAD) * rr, cy - Math.cos(deg * RAD) * rr]; }
      var s0 = pt(startA, r - 26), s1 = pt(endA, r - 26);
      if (p.m * e > 1) g += P("M" + s0[0].toFixed(1) + " " + s0[1].toFixed(1) + " A" + (r - 26) + " " + (r - 26) + " 0 " + (endA - startA > 180 ? 1 : 0) + " 1 " + s1[0].toFixed(1) + " " + s1[1].toFixed(1), "none", O, 12, ' opacity="0.6"');
      var nowM = p.T0 + p.m * e, hA = (nowM % 720) / 720 * 360, mA = (nowM % 60) / 60 * 360, hp = pt(hA, 56), mp = pt(mA, 88);
      g += P("M" + cx + " " + cy + " L" + hp[0] + " " + hp[1], "none", "#1d2a38", 6) + P("M" + cx + " " + cy + " L" + mp[0] + " " + mp[1], "none", "#1d2a38", 3.5) + C(cx, cy, 5, "#d9483b");
      g += T(cx, cy + r + 34, hhmm(nowM), 18, "#fff", "middle", 800);
      g += R(330, 30, 350, 240, "#0f2233", 14, LINE, 1.2) + T(350, 62, "Partenza alle " + hhmm(p.T0), 16, "#fff", "start", 800) + T(350, 92, "Distanza " + num(p.D) + " miglia", 15, K, "start", 650) + T(350, 118, "Velocità " + p.V + " nodi", 15, K, "start", 650);
      g += T(350, 160, "Tempo = D ÷ V = " + num(p.hrs, 2) + " h", 15, O, "start", 800) + T(350, 188, "= " + Math.floor(p.hrs) + " h e " + Math.round((p.hrs % 1) * 60) + " min", 15, O, "start", 800).replace(">", e < 1 ? ' opacity="0.3">' : ">");
      h.svg(W, H, g, "Calcolo dell'ora di arrivo");
    });
    h.animate(function (time, dt) { t = time; p.t += dt; h.update(); });
  };

  // ================================================================ the deviation table and the compass corrections
  D.tabelladev = function (h) {
    h.select("dir", "Direzione", [["c", "Dalla bussola alla carta"], ["v", "Dalla carta alla bussola"]], "c");
    h.slider("p", "Prora", 0, 359, 1, 130, function (v) { return d3(v); });
    h.caption("La tabella delle deviazioni della barca del laboratorio, disegnata come curva. Muovi la prora: il punto scorre sulla curva e la scala delle correzioni si aggiorna. Est è più, ovest è meno.");
    h.onDraw(function (s) {
      var CH = window.PN_chart, dev = CH ? CH.dev : function () { return 0; }, decl = CH ? CH.DECL : 3, W = 700, H = 340, L = 50, Rr = 410, Tt = 40, B = 200, g = R(0, 0, W, H, "#0a1826");
      function X_(p) { return L + p / 360 * (Rr - L); } function Y_(d) { return (Tt + B) / 2 - d * 14; }
      g += R(L, Tt, Rr - L, B - Tt, "#0f2233", 6) + P("M" + L + " " + Y_(0) + " L" + Rr + " " + Y_(0), "none", "#3c5670", 1.4);
      [-4, -2, 2, 4].forEach(function (d) { g += P("M" + L + " " + Y_(d) + " L" + Rr + " " + Y_(d), "none", LINE, 1) + T(L - 6, Y_(d) + 4, (d > 0 ? "+" : "−") + Math.abs(d) + "°", 10.5, DIM, "end"); });
      for (var p = 0; p <= 360; p += 30) g += T(X_(p), B + 16, ("00" + p).slice(-3), 10, DIM);
      var pts = []; for (p = 0; p <= 360; p += 3) pts.push([X_(p), Y_(dev(p))]);
      g += P(poly(pts), "none", O, 3);
      var compass = s.dir === "c", pm = compass ? s.p + dev(s.p) : s.p - decl, dv = Math.round(dev(compass ? s.p : pm) * 2) / 2, at = compass ? s.p : pm;
      g += P("M" + X_(at) + " " + Tt + " L" + X_(at) + " " + B, "none", "#fff", 1, ' stroke-dasharray="3 3"') + C(X_(at), Y_(dev(at)), 7, "#fff", O, 2) + T(X_(at), Tt - 8, "δ = " + (dv > 0 ? "+" : dv < 0 ? "−" : "") + num(Math.abs(dv)) + "°", 13, "#fff", "middle", 800);
      var steps = compass ? [["Pb", s.p], ["δ", dv], ["Pm", s.p + dv], ["d", decl], ["Pv", s.p + dv + decl]] : [["Pv", s.p], ["d", -decl], ["Pm", s.p - decl], ["δ", -dv], ["Pb", s.p - decl - dv]];
      steps.forEach(function (st, i) {
        var x = 450 + (i % 2) * 0, y = 30 + i * 58, isVal = i % 2 === 0;
        g += isVal ? R(450, y, 220, 44, i === 4 ? "#3d2414" : "#13293d", 10, i === 4 ? O : "#2a4560", 1.6) + T(470, y + 29, st[0], 18, "#9fc5e8", "start", 800) + T(650, y + 29, d3(st[1]), 20, "#fff", "end", 800)
          : T(560, y + 28, (st[1] >= 0 ? "+ " : "− ") + num(Math.abs(st[1])) + "°  " + (st[0] === "δ" ? "deviazione" : "declinazione"), 13, st[1] >= 0 ? "#8ff0b8" : "#ffb4ae", "middle", 750) + arrow(560, y - 10, 560, y + 6, "#3c5670", 2);
      });
      g += T(L, 250, "Declinazione sulla carta: 1°50' E nel 2016, +7' all'anno → " + num(decl) + "° E oggi", 12, K, "start", 650);
      g += T(L, 276, compass ? "Dalla bussola alla carta si somma: Pv = Pb + δ + d" : "Dalla carta alla bussola si sottrae: Pb = Pv − d − δ", 13, O, "start", 800);
      g += T(L, 300, compass ? "La deviazione si prende in tabella con la prora bussola." : "Qui si entra in tabella con la prora magnetica:", 12, DIM, "start") + (compass ? "" : T(L, 316, "la prora bussola è proprio quella che cerchi.", 12, DIM, "start"));
      h.svg(W, H, g, "Tabella delle deviazioni e correzione della bussola");
      h.readout("");
    });
  };

  // ================================================================ interception: keep the bearing constant
  D.intercetta = function (h) {
    h.slider("pv", "La tua prora", 0, 359, 1, 40, function (v) { return d3(v); });
    var t = 0, run = false, log = [], res = "";
    h.button("Parti", function () { t = 0; run = true; log = []; res = ""; });
    h.button("Ferma", function () { run = false; });
    h.caption("Vuoi raggiungere la barca rossa, che va verso sud a 5 nodi. Tu fai 10 nodi. Scegli la prora e parti: ogni dieci minuti si traccia la linea con cui la vedi. Se il rilevamento resta costante, la raggiungerai.");
    var A0 = [120, 260], B0 = [420, 80], vb = 5, va = 10, BR = 180, SC = 12;
    h.onDraw(function (s) {
      var W = 700, H = 320, hrs = t, a = [A0[0] + Math.sin(s.pv * RAD) * va * hrs * SC, A0[1] - Math.cos(s.pv * RAD) * va * hrs * SC], b = [B0[0] + Math.sin(BR * RAD) * vb * hrs * SC, B0[1] - Math.cos(BR * RAD) * vb * hrs * SC];
      var g = "<defs>" + A.grad("icsea", [[0, "#1d4f7a"], [1, "#0d2b47"]]) + "</defs>" + R(0, 0, W, H, "url(#icsea)");
      for (var x = 0; x < W; x += 60) g += P("M" + x + " 0 L" + x + " " + H, "none", "#2a5e88", 0.6);
      log.forEach(function (l, i) { g += P("M" + l[0][0] + " " + l[0][1] + " L" + l[1][0] + " " + l[1][1], "none", "#fff", 1, ' opacity="' + (0.25 + i / log.length * 0.5) + '"'); });
      g += P("M" + A0[0] + " " + A0[1] + " L" + a[0] + " " + a[1], "none", O, 2, ' stroke-dasharray="4 4"') + P("M" + B0[0] + " " + B0[1] + " L" + b[0] + " " + b[1], "none", "#ff5a5f", 2, ' stroke-dasharray="4 4"');
      g += X.boat(a[0], a[1], s.pv, 30, O, "#7a2a08") + X.boat(b[0], b[1], BR, 30, "#ff5a5f", "#7a1a1a");
      var brg = norm(Math.atan2(b[0] - a[0], -(b[1] - a[1])) / RAD), dist = Math.hypot(b[0] - a[0], b[1] - a[1]) / SC;
      g += R(W - 220, 14, 206, 110, "rgba(10,24,38,0.85)", 12) + T(W - 206, 40, "Rilevamento", 12, DIM, "start", 700) + T(W - 26, 40, d3(brg), 18, "#fff", "end", 800) + T(W - 206, 70, "Distanza", 12, DIM, "start", 700) + T(W - 26, 70, num(dist) + " M", 18, "#fff", "end", 800) + T(W - 206, 104, res, 13, res[0] === "I" ? "#8ff0b8" : "#ffb4ae", "start", 800);
      var recent = log.slice(-2).map(function (l) { return l[2]; });
      h.svg(W, H, g, "Intercettazione di un'altra unità");
      var ideal = (function () { var k = Math.atan2(B0[0] - A0[0], -(B0[1] - A0[1])) / RAD, q = vb * Math.sin((BR - k) * RAD) / va; return norm(k + Math.asin(q) / RAD); })();
      h.readout(log.length < 2 ? "Rilevamenti presi: " + log.length + ". Per riuscire serve una prora intorno a " + (Math.abs(s.pv - ideal) < 4 ? "quella che hai scelto" : "…prova a trovarla tu") + "." :
        "Ultimi rilevamenti: " + recent.map(d3).join(", ") + (Math.abs(recent[1] - recent[0]) < 0.6 ? ". Costanti: siete in rotta di incontro." : recent[1] > recent[0] ? ". Il rilevamento cresce: l'altra barca ti passerà davanti, devi accostare a dritta." : ". Il rilevamento cala: le passerai davanti, devi accostare a sinistra."));
    });
    h.animate(function (time, dt) {
      if (!run) { h.update(); return; }
      var prev = t; t += dt * 0.12;
      var s = h.state, a = [A0[0] + Math.sin(s.pv * RAD) * va * t * SC, A0[1] - Math.cos(s.pv * RAD) * va * t * SC], b = [B0[0] + Math.sin(BR * RAD) * vb * t * SC, B0[1] - Math.cos(BR * RAD) * vb * t * SC];
      if (Math.floor(t * 6) !== Math.floor(prev * 6)) log.push([a, b, norm(Math.atan2(b[0] - a[0], -(b[1] - a[1])) / RAD)]);
      var d = Math.hypot(b[0] - a[0], b[1] - a[1]) / SC;
      if (d < 0.25) { run = false; res = "Intercettata in " + Math.round(t * 60) + " minuti!"; }
      else if (t > 3 || a[0] < 0 || a[0] > 700 || a[1] < 0 || a[1] > 320) { run = false; res = "Mancata: cambia prora e riprova"; }
      h.update();
    });
  };
})();
