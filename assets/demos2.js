/* patentenautica: interactive demos, part two. Weather, navigation, hull and engine. */
(function () {
  "use strict";
  var X = window.PN_demos, D = X.D, K = X.K, O = X.O, DIM = X.DIM, GREEN = X.GREEN, RED = X.RED, WHITE = X.WHITE, YELLOW = X.YELLOW, BLUE = X.BLUE, SEA = X.SEA, LINE = X.LINE, RAD = X.RAD;
  var clamp = X.clamp, num = X.num, norm = X.norm, d3 = X.d3, ln = X.ln, pth = X.pth, tx = X.tx, circ = X.circ, rect = X.rect, pol = X.pol, arrow = X.arrow, boat = X.boat, glow = X.glow, sector = X.sector;
  function hm(hours) { var m = Math.round(hours * 60); return Math.floor(m / 60) + " h " + ("0" + m % 60).slice(-2) + " min"; }
  function clock(hours) { var m = Math.round(hours * 60) % 1440; return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); }
  function vec(cx, cy, len, deg) { var p = pol(len, deg); return [cx + p[0], cy + p[1]]; }
  function arc(cx, cy, r, a0, a1, col, w) {          // an arc from bearing a0 clockwise to a1
    var d = norm(a1 - a0), p0 = pol(r, a0), p1 = pol(r, a1);
    if (d < 0.5) return "";
    return pth("M" + (cx + p0[0]).toFixed(1) + " " + (cy + p0[1]).toFixed(1) + " A" + r + " " + r + " 0 " + (d > 180 ? 1 : 0) + " 1 " + (cx + p1[0]).toFixed(1) + " " + (cy + p1[1]).toFixed(1), col, w || 1.6);
  }
  var WINDS = ["Tramontana (N)", "Grecale (NE)", "Levante (E)", "Scirocco (SE)", "Ostro (S)", "Libeccio (SW)", "Ponente (W)", "Maestrale (NW)"];
  function windName(deg) { return WINDS[Math.round(norm(deg) / 45) % 8]; }

  // ================================================================ weather
  var BFT = [
    ["Calma", 0, 1, "Mare come uno specchio.", 0], ["Bava di vento", 1, 3, "Piccole increspature a squame, senza creste.", 0.1], ["Brezza leggera", 4, 6, "Ondine corte ma evidenti, le creste non si rompono.", 0.2],
    ["Brezza tesa", 7, 10, "Le creste cominciano a rompersi: compare qualche pecorella.", 0.6], ["Vento moderato", 11, 16, "Onde piccole che si allungano, pecorelle frequenti.", 1], ["Vento teso", 17, 21, "Onde moderate e allungate, molte pecorelle, qualche spruzzo.", 2],
    ["Vento fresco", 22, 27, "Si formano i cavalloni, creste di schiuma bianca dappertutto, spruzzi.", 3], ["Vento forte", 28, 33, "Il mare si ingrossa, la schiuma è soffiata in strisce lungo il vento.", 4],
    ["Burrasca", 34, 40, "Onde alte e lunghe, le creste si rompono in spruzzi vorticosi.", 5.5], ["Burrasca forte", 41, 47, "Onde alte, strisce dense di schiuma, gli spruzzi riducono la visibilità.", 7],
    ["Tempesta", 48, 55, "Onde molto alte con lunghe creste a pennacchio, il mare appare biancastro.", 9], ["Tempesta violenta", 56, 63, "Onde eccezionalmente alte, mare coperto di banchi di schiuma.", 11.5], ["Uragano", 64, 80, "Aria piena di schiuma e spruzzi, visibilità quasi nulla.", 14]
  ];
  var DGL = [[0, "0, calmo"], [0.1, "1, quasi calmo"], [0.5, "2, poco mosso"], [1.25, "3, mosso"], [2.5, "4, molto mosso"], [4, "5, agitato"], [6, "6, molto agitato"], [9, "7, grosso"], [14, "8, molto grosso"], [99, "9, tempestoso"]];
  D.beaufort = function (h) {
    var W = 640, H = 250, t = 0;
    h.slider("f", "Forza del vento", 0, 12, 1, 4, function (v) { return "forza " + v; });
    h.caption("La scala Beaufort misura il vento da 0 a 12 guardando i suoi effetti sul mare. La scala Douglas descrive invece lo stato del mare, cioè l'altezza delle onde.");
    h.onDraw(function (s) {
      var b = BFT[s.f], amp = 3 + b[4] * 6.5, len = 90 + s.f * 16, g = rect(0, 0, W, H, s.f >= 8 ? "#5d7385" : s.f >= 5 ? "#8fb1c9" : "#bfe0f5");
      var fx = 70, fy = 40, lift = clamp(s.f / 7, 0.05, 1) * 80;                // a flag that lifts with the wind
      g += ln(fx, fy - 14, fx, fy + 78, "#1d2c3b", 4) + pth("M" + fx + " " + (fy - 12) + " L" + (fx + 60) + " " + (fy - 12 + (80 - lift) * 0.75 + Math.sin(t * (2 + s.f)) * 3) + " L" + (fx + 58) + " " + (fy + 14 + (80 - lift) * 0.75 + Math.sin(t * (2 + s.f) + 1) * 3) + " L" + fx + " " + (fy + 14) + "Z", "#9c3d0c", 1, O);
      for (var layer = 0; layer < 3; layer++) {
        var base = 150 + layer * 30, d = "M0 " + H;
        for (var x = 0; x <= W; x += 8) {
          var y = base - amp * (0.6 + layer * 0.25) * Math.sin((x + t * (30 + s.f * 9) * (1 + layer * 0.3)) / len * 6.283 + layer * 2);
          d += " L" + x + " " + y.toFixed(1);
          if (s.f >= 3 && layer < 2 && x % (s.f >= 6 ? 24 : 56) === 0 && Math.sin((x + t * (30 + s.f * 9) * (1 + layer * 0.3)) / len * 6.283 + layer * 2) > 0.82) g += rect(x - 7, y - 3, 16, 4, "#fff", null, 2);
        }
        g += pth(d + " L" + W + " " + H + "Z", "none", 0, ["#3f86b8", "#2f6f9f", "#1f5a86"][layer]);
      }
      var bx = 430, by = 150 - amp * 0.6 * Math.sin((bx + t * (30 + s.f * 9)) / len * 6.283), tilt = Math.cos((bx + t * (30 + s.f * 9)) / len * 6.283) * amp * 0.9;
      g += '<g transform="translate(' + bx + " " + by.toFixed(1) + ") rotate(" + clamp(-tilt, -32, 32).toFixed(1) + ')">' + pth("M-34 -4 L34 -4 L26 10 L-28 10Z", "#fff", 1.2, "#13293d") + rect(-12, -16, 22, 12, "#f4f4f4") + "</g>";
      h.svg(W, H, g, "Il mare con vento forza " + s.f);
      var dg = DGL.filter(function (x) { return b[4] <= x[0]; })[0][1];
      h.readout("<b>Forza " + s.f + ": " + b[0].toLowerCase() + "</b>, " + (s.f === 0 ? "meno di 1 nodo" : s.f === 12 ? "64 nodi e oltre" : b[1] + "–" + b[2] + " nodi") + ". " + b[3] +
        "<br>Onde in mare aperto intorno a " + num(b[4]) + " m: mare " + dg + " sulla scala Douglas." + (s.f >= 7 ? ' <span class="bad">Da forza 7 in su il bollettino emette l\'avviso di burrasca.</span>' : s.f >= 5 ? " Per una piccola unità da diporto è già una giornata impegnativa." : ""));
    });
    h.animate(function (time, dt) { t += dt; h.update(); });
  };
  D.brezze = function (h) {
    var W = 640, H = 260, t = 0;
    h.select("m", "Momento", [["day", "Pomeriggio: brezza di mare"], ["night", "Notte: brezza di terra"]], "day");
    h.caption("La terra si scalda e si raffredda più in fretta del mare. Dove l'aria è più calda sale, e al suo posto arriva aria dall'altra parte: così nasce la brezza.");
    h.onDraw(function (s) {
      var day = s.m === "day", g = rect(0, 0, W, H, day ? "#bfe0f5" : "#061322") + rect(0, 190, 380, 70, day ? "#3f86b8" : "#0a2036") + pth("M330 190 Q420 150 520 160 T640 120 L640 260 L300 260Z", "none", 0, day ? "#c8b27a" : "#3b3523");
      g += day ? glow(560, 46, YELLOW, 14) : circ(560, 46, 16, "#e8edf2") + circ(568, 40, 14, "#061322");
      var c = day ? "#d9480f" : BLUE, ph = (t * 0.25) % 1;
      function flow(pts, col) {                      // dots that run along a closed loop
        var out = "";
        for (var i = 0; i < 14; i++) {
          var f = ((i / 14 + ph) % 1) * pts.length, n = Math.floor(f), a = pts[n], b = pts[(n + 1) % pts.length], q = f - n;
          out += circ(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 4, col);
        }
        return out;
      }
      var loop = [[160, 172], [300, 172], [470, 140], [470, 70], [300, 50], [160, 60]];
      if (!day) loop = loop.slice().reverse();
      g += pth("M160 172 L300 172 L470 140 L470 70 L300 50 L160 60Z", day ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.12)", 1.4, "none", "4 6") + flow(loop, c);
      g += tx(230, 196, day ? "brezza di mare →" : "← brezza di terra", "middle", day ? "#0f2233" : K, 15, 750);
      g += tx(day ? 470 : 160, 110, "aria calda che sale", "middle", day ? "#7a2a06" : "#9fd0ff", 12) + tx(day ? 160 : 470, 110, "aria fresca che scende", "middle", day ? "#17324a" : DIM, 12);
      h.svg(W, H, g, day ? "Brezza di mare" : "Brezza di terra");
      h.readout(day ? "<b>Brezza di mare</b>: di giorno soffia dal mare verso terra. Si alza in tarda mattinata, è più forte nel primo pomeriggio e cala al tramonto."
        : "<b>Brezza di terra</b>: di notte soffia dalla terra verso il mare ed è più debole. Tra le due c'è una pausa di calma, all'alba e al tramonto.");
    });
    h.animate(function (time, dt) { t += dt; h.update(); });
  };
  D.pressione = function (h) {
    var W = 640, H = 330, P = [190, 165, 1], L = [460, 165, -1], me = [330, 250];
    h.slider("g", "Distanza tra le isobare", 14, 34, 1, 24, function (v) { return v < 19 ? "strette" : v > 28 ? "larghe" : "medie"; });
    h.caption("A sinistra un'alta pressione (A), a destra una bassa (B). Nel nostro emisfero il vento gira in senso orario intorno all'alta e antiorario intorno alla bassa. Trascina la barca.");
    function wind(x, y) {                            // where the air goes at a point
      var vx = 0, vy = 0;
      [P, L].forEach(function (c) {
        var rx = x - c[0], ry = y - c[1], r = Math.sqrt(rx * rx + ry * ry) || 1, w = 1 / (r + 50);
        vx += w * (c[2] * (-ry / r) + c[2] * 0.3 * rx / r);
        vy += w * (c[2] * (rx / r) + c[2] * 0.3 * ry / r);
      });
      return [vx, vy];
    }
    h.drag(function (x, y) { me = [clamp(x, 20, W - 20), clamp(y, 20, H - 20)]; });
    h.onDraw(function (s) {
      var g = rect(0, 0, W, H, "#0c2238"), i;
      for (i = 1; i <= 6; i++) g += circ(P[0], P[1], i * s.g, "none", "#3a5e84", 1.2) + circ(L[0], L[1], i * s.g, "none", "#3a5e84", 1.2);
      for (var x = 40; x < W; x += 56) for (var y = 34; y < H; y += 52) {
        var v = wind(x, y), m = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1, k = 17;
        g += arrow(x - v[0] / m * k, y - v[1] / m * k, x + v[0] / m * k, y + v[1] / m * k, "#6db7ff", 1.6);
      }
      g += circ(P[0], P[1], 17, "#13293d", BLUE, 2) + tx(P[0], P[1] + 6, "A", "middle", BLUE, 18, 800) + circ(L[0], L[1], 17, "#13293d", RED, 2) + tx(L[0], L[1] + 6, "B", "middle", RED, 18, 800);
      var w = wind(me[0], me[1]), to = norm(Math.atan2(w[0], -w[1]) / RAD), from = norm(to + 180);
      g += boat(me[0], me[1], to, 36, O, "#fff");
      h.svg(W, H, g, "Campo di vento intorno a un'alta e a una bassa pressione");
      var near = Math.min(Math.hypot(me[0] - P[0], me[1] - P[1]), Math.hypot(me[0] - L[0], me[1] - L[1])), kn = Math.round(clamp(520 / s.g * (60 / (near + 40)), 3, 45));
      h.readout("Dove sei tu il vento arriva da <b>" + d3(from) + ", " + windName(from) + "</b>, a circa <b>" + kn + " nodi</b>. Mettiti con le spalle al vento: la bassa pressione è alla tua sinistra, un po' in avanti (legge di Buys Ballot). " +
        (s.g < 19 ? "Isobare strette vuol dire pressione che cambia in poco spazio: vento forte." : s.g > 28 ? "Isobare larghe: vento debole." : ""));
    });
  };

  // ================================================================ navigation
  D.coordinate = function (h) {
    var W = 640, H = 340, cx = 200, cy = 170, R = 140, tilt = 22 * RAD;
    h.slider("lat", "Latitudine", -80, 80, 1, 42, function (v) { return Math.abs(v) + "° " + (v >= 0 ? "N" : "S"); });
    h.slider("lon", "Longitudine", -170, 170, 1, 12, function (v) { return ("00" + Math.abs(v)).slice(-3) + "° " + (v >= 0 ? "E" : "W"); });
    h.caption("La latitudine si conta dall'equatore verso nord o sud, da 0° a 90°. La longitudine dal meridiano di Greenwich verso est o ovest, da 0° a 180°. Muovi i cursori e segui il punto.");
    h.onDraw(function (s) {
      var lon0 = s.lon - 28;
      function P(lat, lon) {                        // orthographic projection; z > 0 is the side we see
        var f = lat * RAD, l = (lon - lon0) * RAD, x = Math.cos(f) * Math.sin(l), y = Math.sin(f), z = Math.cos(f) * Math.cos(l);
        return [cx + R * x, cy - R * (y * Math.cos(tilt) - z * Math.sin(tilt)), y * Math.sin(tilt) + z * Math.cos(tilt)];
      }
      function path(fn, a, b, step, col, w, dash) {
        var d = "", pen = false;
        for (var v = a; v <= b + 0.001; v += step) { var p = fn(v); if (p[2] > 0) { d += (pen ? " L" : " M") + p[0].toFixed(1) + " " + p[1].toFixed(1); pen = true; } else pen = false; }
        return d ? pth(d, col, w, "none", dash) : "";
      }
      var g = rect(0, 0, W, H, "#081828") + circ(cx, cy, R, "#0f2a44", "#3a5e84", 1.5), a;
      for (a = -60; a <= 60; a += 30) g += path(function (v) { return P(a, v); }, -180, 180, 4, a === 0 ? O : "#2a4a6c", a === 0 ? 2.2 : 1);
      for (a = -180; a < 180; a += 30) g += path(function (v) { return P(v, a); }, -90, 90, 4, a === 0 ? GREEN : "#2a4a6c", a === 0 ? 2.2 : 1);
      g += path(function (v) { return P(v, s.lon); }, Math.min(0, s.lat), Math.max(0, s.lat), 1, YELLOW, 3.4);          // the arc of latitude
      g += path(function (v) { return P(0, v); }, Math.min(0, s.lon), Math.max(0, s.lon), 1, BLUE, 3.4);                 // the arc of longitude
      var p = P(s.lat, s.lon);
      g += glow(p[0], p[1], "#fff", 4.5);
      g += tx(390, 60, "equatore", "start", O, 13, 700) + tx(390, 82, "meridiano di Greenwich", "start", GREEN, 13, 700) + tx(390, 122, "latitudine", "start", YELLOW, 13, 700) +
        tx(390, 150, Math.abs(s.lat) + "° " + (s.lat >= 0 ? "N" : "S"), "start", K, 24, 800) + tx(390, 190, "longitudine", "start", BLUE, 13, 700) +
        tx(390, 218, ("00" + Math.abs(s.lon)).slice(-3) + "° " + (s.lon >= 0 ? "E" : "W"), "start", K, 24, 800);
      g += tx(390, 258, "Dall'equatore a qui: " + Math.abs(s.lat) + "° × 60 = " + Math.abs(s.lat) * 60 + " miglia", "start", DIM, 12) + tx(390, 278, "1° di latitudine = 60 primi = 60 miglia", "start", DIM, 12);
      h.svg(W, H, g, "La Terra con equatore, meridiano di Greenwich e un punto");
      h.readout("Si scrive prima la latitudine, poi la longitudine: <b>" + Math.abs(s.lat) + "° " + (s.lat >= 0 ? "N" : "S") + " · " + ("00" + Math.abs(s.lon)).slice(-3) + "° " + (s.lon >= 0 ? "E" : "W") +
        "</b>. Sulle carte si usano gradi, primi e decimi di primo: 42° 31',4 N.");
    });
  };
  D.mercatore = function (h) {
    h.slider("f", "Latitudine", 0, 70, 1, 42, function (v) { return v + "°"; });
    h.caption("A sinistra un quadratino di un primo per un primo com'è davvero sulla Terra, a destra com'è disegnato sulla carta di Mercatore. I meridiani sulla carta sono paralleli, quindi i paralleli vanno distanziati sempre di più.");
    h.onDraw(function (s) {
      var W = 640, H = 270, c = Math.cos(s.f * RAD), k = 120, g = rect(0, 0, W, H, "#081828");
      g += tx(160, 30, "Sulla Terra", "middle", K, 14, 700) + rect(160 - k * c / 2, 60, k * c, k, "#1a3350", BLUE) + tx(160, 60 + k + 22, "1' di longitudine = " + num(c, 2) + " M", "middle", BLUE, 12.5) +
        tx(160 + k * c / 2 + 10, 60 + k / 2 + 4, "1' di lat. = 1 M", "start", YELLOW, 12.5);
      var w2 = 86, h2 = Math.min(190, w2 / c);
      g += tx(470, 30, "Sulla carta di Mercatore", "middle", K, 14, 700) + rect(470 - w2 / 2, 235 - h2, w2, h2, "#f7f3e6", "#8d7b4a") + tx(470, 256, "1' di longitudine: sempre largo uguale", "middle", BLUE, 12.5) +
        tx(470 + w2 / 2 + 10, 235 - h2 / 2 + 4, "1' di lat.", "start", YELLOW, 12.5) + tx(470 + w2 / 2 + 10, 235 - h2 / 2 + 20, "× " + num(1 / c, 2), "start", YELLOW, 12.5);
      h.svg(W, H, g, "Deformazione della carta di Mercatore");
      h.readout("A " + s.f + "° un primo di longitudine vale solo <b>" + num(c, 2) + " miglia</b>, mentre un primo di latitudine vale sempre <b>1 miglio</b>. Per questo le distanze si misurano sulla scala delle latitudini (ai lati della carta), all'altezza del tratto che stai misurando, e mai su quella delle longitudini.");
    });
  };
  D.bussola = function (h) {
    var W = 640, H = 370, cx = 190, cy = 200;
    h.select("dir", "Calcolo", [["c", "Correzione: dalla bussola alla carta"], ["v", "Conversione: dalla carta alla bussola"]], "c");
    h.slider("p", "Prora di partenza", 0, 359, 1, 100, function (v) { return d3(v); });
    h.slider("d", "Declinazione", -12, 12, 0.5, 2.5, function (v) { return num(Math.abs(v)) + "° " + (v >= 0 ? "E" : "W"); });
    h.slider("e", "Deviazione", -8, 8, 0.5, -3, function (v) { return num(Math.abs(v)) + "° " + (v >= 0 ? "E" : "W"); });
    h.caption("Tre nord diversi: il nord vero della carta (Nv), il nord magnetico (Nm), spostato della declinazione, e il nord bussola (Nb), spostato ancora della deviazione dovuta ai ferri di bordo. Est è positivo, ovest negativo.");
    h.onDraw(function (s) {
      var corr = s.dir === "c", pb = corr ? s.p : s.p - s.d - s.e, pm = pb + s.e, pv = pm + s.d, g = rect(0, 0, W, H, "#081828"), R = 118;
      g += circ(cx, cy, R, "#0c2238", "#3a5e84", 1.5);
      for (var a = 0; a < 360; a += 10) { var p0 = pol(R, a), p1 = pol(R - (a % 30 ? 6 : 12), a); g += ln(cx + p0[0], cy + p0[1], cx + p1[0], cy + p1[1], "#3a5e84", 1); }
      function ray(deg, col, label, len) { var p = vec(cx, cy, len || R + 14, deg), q = vec(cx, cy, (len || R + 14) + 15, deg); return ln(cx, cy, p[0], p[1], col, 2.2) + tx(q[0], q[1] + 4, label, "middle", col, 13, 750); }
      g += ray(0, "#fff", "Nv", R + 4) + ray(s.d, YELLOW, "Nm", R + 22) + ray(s.d + s.e, RED, "Nb", R + 40);   // three lengths: the labels never pile up
      g += arc(cx, cy, 58, 0, pv, "#fff", 2) + arc(cx, cy, 74, s.d, pv, YELLOW, 2) + arc(cx, cy, 90, s.d + s.e, pv, RED, 2);
      var b = vec(cx, cy, R - 4, pv);
      g += arrow(cx, cy, b[0], b[1], O, 3.5) + boat(cx, cy, pv, 46, O, "#fff");
      var x = 370, y = 62, f = function (v) { return (v >= 0 ? "+" : "−") + num(Math.abs(v)) + "°"; };
      g += tx(x, y, "Prora bussola  Pb", "start", RED, 13, 700) + tx(W - 24, y, d3(pb), "end", K, 20, 800);
      g += tx(x, y + 34, "deviazione  δ", "start", DIM, 13) + tx(W - 24, y + 34, f(s.e), "end", DIM, 16, 700);
      g += ln(x, y + 46, W - 24, y + 46, LINE, 1) + tx(x, y + 74, "Prora magnetica  Pm", "start", YELLOW, 13, 700) + tx(W - 24, y + 74, d3(pm), "end", K, 20, 800);
      g += tx(x, y + 108, "declinazione  d", "start", DIM, 13) + tx(W - 24, y + 108, f(s.d), "end", DIM, 16, 700);
      g += ln(x, y + 120, W - 24, y + 120, LINE, 1) + tx(x, y + 148, "Prora vera  Pv", "start", "#fff", 13, 700) + tx(W - 24, y + 148, d3(pv), "end", K, 20, 800);
      g += tx(x, y + 196, corr ? "Dall'alto in basso: si sommano δ e d" : "Dal basso in alto: si sottraggono d e δ", "start", O, 12.5, 600) + tx(x, y + 216, "con il loro segno.", "start", O, 12.5, 600);
      h.svg(W, H, g, "I tre nord e la prora");
      h.readout(corr ? "Pv = Pb + δ + d = " + d3(pb) + " " + f(s.e) + " " + f(s.d) + " = <b>" + d3(pv) + "</b>. Il timoniere legge " + d3(pb) + " sulla bussola, sulla carta la barca va per " + d3(pv) + "."
        : "Pb = Pv − d − δ = " + d3(pv) + " − (" + f(s.d) + ") − (" + f(s.e) + ") = <b>" + d3(pb) + "</b>. Per seguire " + d3(pv) + " sulla carta dici al timoniere di tenere " + d3(pb) + ". La deviazione va letta sulla tabella di bordo in corrispondenza della prora.");
    });
  };
  function ground(pv, vp, windFrom, lee, dc, vc) {   // heading, speed, wind and current to the track over the ground
    var rel = norm(windFrom - pv), lsc = lee === 0 || rel === 0 || rel === 180 ? 0 : rel < 180 ? -lee : lee, rs = pv + lsc;
    var vx = vp * Math.sin(rs * RAD) + vc * Math.sin(dc * RAD), vy = vp * Math.cos(rs * RAD) + vc * Math.cos(dc * RAD);
    return { lsc: lsc, rs: norm(rs), rv: norm(Math.atan2(vx, vy) / RAD), ve: Math.sqrt(vx * vx + vy * vy) };
  }
  D.scarroccio = function (h) {
    var W = 640, H = 340, cx = 200, cy = 250;
    h.slider("pv", "Prora vera", 0, 359, 1, 40, function (v) { return d3(v); });
    h.slider("vp", "Velocità propria", 2, 20, 0.5, 6, function (v) { return num(v) + " kn"; });
    h.slider("wf", "Vento da", 0, 359, 5, 310, function (v) { return d3(v); });
    h.slider("lee", "Scarroccio", 0, 15, 1, 8, function (v) { return v + "°"; });
    h.slider("dc", "Corrente verso", 0, 359, 5, 120, function (v) { return d3(v); });
    h.slider("vc", "Velocità corrente", 0, 4, 0.1, 1.5, function (v) { return num(v) + " kn"; });
    h.caption("La prora è dove punta la barca, la rotta è dove va davvero. Il vento la sposta di lato sull'acqua (scarroccio), la corrente sposta tutta l'acqua con la barca dentro (deriva).");
    h.onDraw(function (s) {
      var r = ground(s.pv, s.vp, s.wf, s.lee, s.dc, s.vc), k = 190 / Math.max(8, s.vp + s.vc), g = rect(0, 0, W, H, SEA);
      var a = vec(cx, cy, s.vp * k, s.pv), b = vec(cx, cy, s.vp * k, r.rs), c = vec(b[0], b[1], s.vc * k, s.dc), w0 = vec(cx, cy, 150, s.wf), w1 = vec(cx, cy, 96, s.wf);
      g += arrow(w0[0], w0[1], w1[0], w1[1], BLUE, 3) + tx(w0[0], w0[1] - 8, "vento", "middle", BLUE, 12);
      var labels = [[a[0] + 8, a[1], "Pv " + d3(s.pv), "#fff", 12.5, 700]];
      g += ln(cx, cy, a[0], a[1], "#fff", 1.6, "6 6");
      if (r.lsc) { g += arrow(cx, cy, b[0], b[1], YELLOW, 2.4); labels.push([b[0] + 8, b[1] + 16, "rotta di superficie " + d3(r.rs), YELLOW, 12, 600]); }
      if (s.vc > 0) { g += arrow(b[0], b[1], c[0], c[1], GREEN, 2.4); labels.push([(b[0] + c[0]) / 2 + 8, (b[1] + c[1]) / 2 - 6, "corrente", GREEN, 12, 600]); }
      g += arrow(cx, cy, c[0], c[1], O, 3.6) + boat(cx, cy, s.pv, 40, "#28405c", "#fff");
      labels.push([c[0] + 8, c[1] - 10, "Rv " + d3(r.rv), O, 13.5, 800]);
      labels.forEach(function (l, i) {             // a legend on the right: the arrow tips are often too close for labels
        var y = 172 + i * 24;
        g += ln(430, y - 4, 456, y - 4, l[3], 3, i === 0 ? "6 4" : null) + tx(466, y, l[2], "start", l[3], 12.5, 700);
      });
      g += tx(430, 40, "Velocità effettiva", "start", DIM, 12.5) + tx(430, 68, num(r.ve) + " kn", "start", K, 24, 800) + tx(430, 100, "Rotta vera", "start", DIM, 12.5) + tx(430, 128, d3(r.rv), "start", O, 24, 800);
      h.svg(W, H, g, "Prora, scarroccio, deriva e rotta vera");
      var side = r.lsc > 0 ? "a dritta (segno +)" : r.lsc < 0 ? "a sinistra (segno −)" : "";
      h.readout((r.lsc ? "Il vento arriva da " + (r.lsc > 0 ? "sinistra" : "dritta") + " e fa scarrocciare " + side + ": rotta di superficie = Pv " + (r.lsc > 0 ? "+ " : "− ") + Math.abs(r.lsc) + "° = " + d3(r.rs) + ". " : "Nessuno scarroccio. ") +
        (s.vc > 0 ? "La corrente aggiunge il suo vettore: la barca percorre davvero la freccia arancione, <b>Rv " + d3(r.rv) + "</b> a <b>" + num(r.ve) + " nodi</b>." : "Senza corrente la rotta vera coincide con quella di superficie."));
    });
  };
  D.stima = function (h) {
    h.select("x", "Calcola", [["s", "lo spazio"], ["t", "il tempo"], ["v", "la velocità"]], "t");
    h.slider("s", "Spazio", 0.5, 60, 0.5, 12, function (v) { return num(v) + " M"; });
    h.slider("v", "Velocità", 1, 30, 0.5, 8, function (v) { return num(v) + " kn"; });
    h.slider("t", "Tempo", 5, 600, 5, 90, function (v) { return hm(v / 60); });
    h.slider("dep", "Partenza", 0, 23.5, 0.5, 9.5, function (v) { return clock(v); });
    h.caption("Spazio in miglia, velocità in nodi (miglia all'ora), tempo in ore. Il cursore della grandezza che stai calcolando non conta.");
    h.onDraw(function (s) {
      var S = s.s, V = s.v, T = s.t / 60, line, big;
      if (s.x === "s") { S = V * T; line = "S = V × T = " + num(V) + " × " + num(T, 2) + " h"; big = num(S) + " miglia"; }
      else if (s.x === "t") { T = S / V; line = "T = S ÷ V = " + num(S) + " ÷ " + num(V) + " = " + num(T, 2) + " h"; big = hm(T); }
      else { V = S / T; line = "V = S ÷ T = " + num(S) + " ÷ " + num(T, 2) + " h"; big = num(V) + " nodi"; }
      var W = 640, H = 200, g = rect(0, 0, W, H, "#081828") + tx(40, 56, line, "start", DIM, 17) + tx(40, 112, big, "start", O, 44, 800);
      g += ln(40, 150, 600, 150, "#3a5e84", 2) + circ(40, 150, 6, "#fff") + circ(600, 150, 6, O) + tx(40, 178, "partenza " + clock(s.dep), "start", K, 13) + tx(600, 178, "arrivo " + clock(s.dep + T), "end", K, 13) + tx(320, 142, num(S) + " M a " + num(V) + " kn", "middle", DIM, 12.5);
      h.svg(W, H, g, "Calcolo di spazio, tempo e velocità");
      h.readout("Per passare dai minuti alle ore dividi per 60: " + Math.round(T * 60) + " min = " + num(T, 2) + " h. Per tornare ai minuti moltiplica la parte decimale per 60. Un nodo è un miglio all'ora, e un miglio è 1852 metri.");
    });
  };
  D.puntonave = function (h) {
    var W = 640, H = 360, M = [[110, 78, "Faro"], [418, 52, "Torre"], [566, 236, "Scoglio"]], me = [300, 250], goal = null;
    h.select("n", "Rilevamenti", [["2", "due"], ["3", "tre"]], "2");
    h.slider("err", "Errore della bussola", -5, 5, 0.5, 0, function (v) { return num(v) + "°"; });
    h.button("Sfida: trova il punto", function () { goal = [140 + Math.random() * 300, 170 + Math.random() * 150]; });
    h.caption("Un rilevamento è la direzione in cui vedi un punto noto. Sulla carta parti dal punto e tracci la retta nel verso opposto: sei da qualche parte su quella retta. Due rette che si incrociano danno il punto nave. Trascina la barca.");
    function brg(a, b) { return norm(Math.atan2(b[0] - a[0], -(b[1] - a[1])) / RAD); }
    h.drag(function (x, y) { me = [clamp(x, 30, W - 30), clamp(y, 120, H - 20)]; });
    h.onDraw(function (s) {
      var g = rect(0, 0, W, H, "#dcebf5") + pth("M0 0 L640 0 L640 250 Q600 240 590 215 Q560 150 500 120 Q470 80 430 68 Q330 40 250 70 Q170 110 120 92 Q60 80 0 110Z", "#8d7b4a", 1.4, "#e9dcae");
      var used = M.slice(0, +s.n), from = goal || me, txt = [];
      used.forEach(function (m, i) {
        var b = brg(from, m), shown = norm(b + s.err), back = vec(m[0], m[1], 520, shown + 180);
        g += ln(m[0], m[1], back[0], back[1], ["#b3261e", "#1f5fa8", "#1f7a3d"][i], 1.8, goal ? "" : "7 5");
        txt.push(m[2] + " <b>" + d3(shown) + "</b>");
      });
      M.forEach(function (m, i) { g += circ(m[0], m[1], 6, i < +s.n ? "#b3261e" : "#998", "#fff", 1.5) + tx(m[0] + 10, m[1] - 8, m[2], "start", "#3a2f12", 12.5, 700); });
      g += boat(me[0], me[1], 30, 34, O, "#13293d");
      h.svg(W, H, g, "Punto nave con rilevamenti");
      if (goal) {
        var d = Math.hypot(me[0] - goal[0], me[1] - goal[1]);
        h.readout("Hai rilevato: " + txt.join(", ") + ". Porta la barca dove le rette si incrociano. " + (d < 9 ? '<span class="ok">Ci sei: questo è il punto nave.</span>' : "Sei a " + num(d / 22) + " miglia dal punto giusto."));
        if (d < 9) goal = null;
      } else h.readout("Rilevamenti veri: " + txt.join(", ") + "." + (s.err ? " Con " + num(Math.abs(s.err)) + "° di errore " + (s.n === "3" ? "le tre rette non passano più per lo stesso punto e disegnano un triangolo: il punto nave si prende al centro del triangolo." : "le due rette si incrociano lo stesso, ma nel posto sbagliato: con due soli rilevamenti l'errore non si vede.") : " Due rette che si tagliano con un angolo tra 60° e 120° danno il punto più preciso."));
    });
  };
  D.traverso = function (h) {
    var W = 640, H = 340, k = 52, fx = 430, fy = 40;
    h.slider("v", "Velocità", 3, 20, 0.5, 6, function (v) { return num(v) + " kn"; });
    h.slider("d", "Distanza dal faro al traverso", 0.5, 4, 0.1, 1.6, function (v) { return num(v) + " M"; });
    h.slider("x", "Posizione lungo la rotta", -1.3, 0.5, 0.01, -1, function (v) { return v < -0.99 ? "prima dei 45°" : v < 0 ? "tra 45° e 90°" : "oltre il traverso"; });
    h.caption("Il rilevamento polare (ρ) è l'angolo tra la prua e un oggetto. Quando un faro passa da 45° a 90° dalla prua, la strada che hai fatto nel frattempo è uguale alla tua distanza dal faro al traverso.");
    h.onDraw(function (s) {
      var off = s.d * k, y = fy + off, bx = fx + s.x * off, p45 = fx - off, rho = Math.atan2(off, fx - bx) / RAD, g = rect(0, 0, W, H, SEA);
      g += ln(20, y, W - 20, y, "#3a5e84", 1.5, "6 6") + glow(fx, fy, WHITE, 5) + tx(fx - 12, fy + 4, "faro", "end", K, 12.5, 700);
      g += ln(p45, y, fx, fy, YELLOW, 1.4, "4 5") + ln(fx, y, fx, fy, YELLOW, 1.4, "4 5") + circ(p45, y, 4, YELLOW) + circ(fx, y, 4, YELLOW);
      g += (off < 120 ? tx(p45 - 8, y - 10, "ρ = 45°", "end", YELLOW, 12) : tx(p45, y + 24, "ρ = 45°", "middle", YELLOW, 12)) + tx(fx, y + 24, "ρ = 90° (traverso)", "middle", YELLOW, 12);   // close together: one label above
      g += ln(p45, y + 36, fx, y + 36, O, 3) + tx((p45 + fx) / 2, y + 54, "strada fatta = " + num(s.d) + " M", "middle", O, 12.5, 700) + ln(fx + 8, fy + 8, fx + 8, y - 8, O, 3) + tx(fx + 16, (fy + y) / 2, "distanza = " + num(s.d) + " M", "start", O, 12.5, 700);
      g += ln(bx, y, fx, fy, "#fff", 1.6) + boat(bx, y, 90, 38, O, "#fff");
      h.svg(W, H, g, "Metodo del 45 e 90 gradi");
      var mins = s.d / s.v * 60;
      h.readout("Adesso il faro è a <b>ρ = " + Math.round(rho) + "°</b> dalla prua. Tra il rilevamento a 45° e quello al traverso passano " + num(mins, 0) + " minuti: a " + num(s.v) + " nodi sono " + num(s.v) + " × " + num(mins, 0) + " ÷ 60 = <b>" + num(s.d) + " miglia</b>, che è anche la distanza dal faro. Rilevamento vero = prora vera + ρ se l'oggetto è a dritta, − ρ se è a sinistra.");
    });
  };
  D.correnti = function (h) {
    var W = 640, H = 350, ax = 150, ay = 280;
    h.select("k", "Problema", [["1", "1°: so la prora, dove vado davvero?"], ["2", "2°: so la rotta, che prora tengo?"]], "2");
    h.slider("a", "Prora o rotta", 0, 359, 1, 50, function (v) { return d3(v); });
    h.slider("vp", "Velocità propria", 3, 15, 0.5, 6, function (v) { return num(v) + " kn"; });
    h.slider("dc", "Corrente verso", 0, 359, 5, 150, function (v) { return d3(v); });
    h.slider("vc", "Velocità corrente", 0.5, 4, 0.1, 2, function (v) { return num(v) + " kn"; });
    h.caption("Il triangolo delle correnti si disegna per un'ora di navigazione: un lato è la corrente, uno la velocità propria lungo la prora, il terzo è la strada vera sul fondo.");
    h.onDraw(function (s) {
      var k = 26, g = rect(0, 0, W, H, "#f7f3e6"), pv, rv, ve, ok = true;
      if (s.k === "1") { pv = s.a; var r = ground(pv, s.vp, 0, 0, s.dc, s.vc); rv = r.rv; ve = r.ve; }
      else {
        rv = s.a;
        var q = -(s.vc / s.vp) * Math.sin((s.dc - rv) * RAD);
        ok = Math.abs(q) <= 1;
        pv = norm(rv + Math.asin(clamp(q, -1, 1)) / RAD);
        ve = s.vp * Math.cos((pv - rv) * RAD) + s.vc * Math.cos((s.dc - rv) * RAD);
      }
      var C = vec(ax, ay, s.vc * k, s.dc), B = vec(C[0], C[1], s.vp * k, pv), far = vec(ax, ay, 420, rv);
      for (var i = 0; i < W; i += 40) g += ln(i, 0, i, H, "#e6dfc6", 1);
      for (i = 0; i < H; i += 40) g += ln(0, i, W, i, "#e6dfc6", 1);
      g += ln(ax, ay, far[0], far[1], "#b3261e", 1.2, "6 5") + arrow(ax, ay, C[0], C[1], "#1f7a3d", 2.6) + arrow(C[0], C[1], B[0], B[1], "#1f5fa8", 2.6) + arrow(ax, ay, B[0], B[1], "#b3261e", 3.4);
      if (s.k === "2") g += circ(C[0], C[1], s.vp * k, "none", "#1f5fa8", 0.8).replace("/>", ' stroke-dasharray="3 5"/>');
      g += circ(ax, ay, 5, "#111") + tx(ax - 12, ay + 18, "A", "end", "#111", 14, 800) + tx(C[0] > W - 190 ? Math.min(C[0] - 8, W - 8) : Math.max(C[0] + 8, 8), clamp(C[1] > H - 30 ? C[1] - 10 : C[1] + 16, 16, H - 8), "corrente " + d3(s.dc) + " · " + num(s.vc) + " kn", C[0] > W - 190 ? "end" : "start", "#1f7a3d", 12, 700) +
        tx((C[0] + B[0]) / 2 + 10, (C[1] + B[1]) / 2, "Pv " + d3(pv) + " · " + num(s.vp) + " kn", "start", "#1f5fa8", 12, 700) + tx(B[0] + 8, B[1] - 8, "Rv " + d3(rv) + " · Ve " + num(ve) + " kn", "start", "#b3261e", 12.5, 800);
      h.svg(W, H, g, "Triangolo delle correnti");
      h.readout(!ok ? '<span class="bad">La corrente è più forte della barca: con questa velocità non puoi restare sulla rotta.</span>' : s.k === "1"
        ? "Da A traccia la corrente (verde) lunga quanto la sua velocità. Dalla punta traccia la prora (blu) lunga quanto la velocità propria. Unisci A con la fine: è la <b>rotta vera " + d3(rv) + "</b> e la sua lunghezza è la <b>velocità effettiva, " + num(ve) + " nodi</b>."
        : "Da A traccia la rotta da seguire (tratteggio rosso) e la corrente (verde). Con il compasso aperto quanto la velocità propria, punta sulla fine della corrente e taglia la rotta: il lato blu è la <b>prora vera da tenere, " + d3(pv) + "</b>. Il tratto rosso è la <b>velocità effettiva, " + num(ve) + " nodi</b>.");
    });
  };

  // ================================================================ hull
  D.stabilita = function (h) {
    var W = 640, H = 340, ox = 250, oy = 205, k = 62, T = 0.6, KB = 0.35, BM = 1.3;
    h.slider("a", "Sbandamento", 0, 50, 1, 20, function (v) { return v + "°"; });
    h.slider("kg", "Altezza del baricentro", 0.5, 2.2, 0.05, 1.0, function (v) { return num(v, 2) + " m"; });
    h.caption("Sezione dello scafo vista da poppa. Il peso spinge in giù dal baricentro G, l'acqua spinge in su dal centro di carena C, che si sposta verso il lato immerso. Finché G resta sotto il metacentro M la coppia raddrizza la barca.");
    h.onDraw(function (s) {
      var th = s.a * RAD, tc = Math.tan(Math.min(th, 38 * RAD)), g = rect(0, 0, W, H, "#bfe0f5") + rect(0, oy, W, H - oy, "#3f86b8");
      function P(x, y) { var yy = y - T, xw = x * Math.cos(th) + yy * Math.sin(th), yw = -x * Math.sin(th) + yy * Math.cos(th); return [ox + k * xw, oy - k * yw]; }
      var hull = [[-1.5, 1.35], [-1.5, 0.5], [-1.2, 0.15], [-0.5, 0], [0.5, 0], [1.2, 0.15], [1.5, 0.5], [1.5, 1.35]].map(function (p) { return P(p[0], p[1]).map(function (v) { return v.toFixed(1); }).join(" "); });
      g += pth("M" + hull.join(" L") + "Z", "#13293d", 2, "#f4f4f4");
      var m0 = P(0, 1.35), m1 = P(0, 4.3);
      g += ln(m0[0], m0[1], m1[0], m1[1], "#13293d", 3);
      g += '<clipPath id="stw"><rect x="0" y="' + oy + '" width="' + W + '" height="' + (H - oy) + '"/></clipPath>' + pth("M" + hull.join(" L") + "Z", "none", 0, "#7fb2d6").replace("/>", ' clip-path="url(#stw)" opacity="0.75"/>');
      var G = P(0, s.kg), C = P(BM * tc, KB + 0.5 * BM * tc * tc), M = P(0, KB + BM), gm = KB + BM - s.kg, gz = Math.sin(th) * (gm + 0.5 * BM * tc * tc);
      var k0 = P(0, 0), ktop = P(0, 2.4);
      g += ln(k0[0], k0[1], ktop[0], ktop[1], "#5b6776", 1, "4 4");
      g += arrow(G[0], G[1], G[0], G[1] + 62, "#b3261e", 3) + arrow(C[0], C[1], C[0], C[1] - 62, "#1f5fa8", 3) + ln(C[0], C[1] - 62, C[0], Math.min(M[1], C[1] - 62) - 30, "#1f5fa8", 1, "3 4");
      g += circ(G[0], G[1], 6, "#b3261e", "#fff", 1.5) + tx(G[0] - 12, G[1] + 4, "G", "end", "#b3261e", 15, 800) + circ(C[0], C[1], 6, "#1f5fa8", "#fff", 1.5) + tx(C[0] + 12, C[1] + 16, "C", "start", "#fff", 15, 800) +
        circ(M[0], M[1], 5, "#13293d", "#fff", 1.5) + tx(M[0] + 10, M[1] - 6, "M", "start", "#13293d", 15, 800);
      var stable = gz > 0.005, flat = Math.abs(gz) <= 0.005;
      g += tx(440, 46, "Altezza metacentrica GM", "start", "#17324a", 12.5) + tx(440, 74, num(gm, 2) + " m", "start", gm > 0 ? "#1f7a3d" : "#b3261e", 24, 800) +
        tx(440, 108, "Braccio raddrizzante", "start", "#17324a", 12.5) + tx(440, 136, num(gz, 2) + " m", "start", stable ? "#1f7a3d" : "#b3261e", 24, 800);
      h.svg(W, H, g, "Stabilità di uno scafo sbandato");
      h.readout(s.a === 0 ? "Barca dritta: G e C sono sulla stessa verticale e le due forze si annullano. Inclina la barca." : flat ? "Equilibrio indifferente: le due forze sono sulla stessa verticale." : stable
        ? '<span class="ok">Equilibrio stabile.</span> La spinta agisce più all\'esterno del peso: la coppia di ' + num(gz, 2) + " m di braccio riporta la barca dritta. Più G è basso, più il braccio è lungo: i pesi vanno stivati in basso."
        : '<span class="bad">Equilibrio instabile.</span> G è salito sopra il metacentro: ora il peso agisce più all\'esterno della spinta e la coppia fa sbandare ancora di più. Succede con troppi pesi in alto o troppe persone in coperta su una barca piccola.');
    });
  };
  D.elica = function (h) {
    var W = 640, H = 330, st, run = false;
    function reset() { st = { x: 320, y: 190, hd: 0, trail: [] }; }
    reset();
    h.select("g", "Marcia", [["1", "Avanti"], ["-1", "Indietro"]], "-1");
    h.select("p", "Elica", [["1", "Destrorsa"], ["-1", "Sinistrorsa"]], "1");
    h.slider("r", "Timone", -35, 35, 5, 0, function (v) { return v === 0 ? "al centro" : Math.abs(v) + "° a " + (v > 0 ? "dritta" : "sinistra"); });
    var btn = h.button("Dai motore", function () { run = !run; });
    h.button("Da capo", function () { reset(); run = false; });
    h.caption("L'elica non spinge solo avanti o indietro: sposta anche la poppa di lato. È l'effetto evolutivo, che si sente soprattutto a marcia indietro, quando il timone lavora poco.");
    h.onDraw(function (s) {
      var g = rect(0, 0, W, H, SEA), d = "";
      st.trail.forEach(function (p, i) { d += (i ? " L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); });
      if (d) g += pth(d, "#6db7ff", 2, "none", "2 6");
      var rud = '<g transform="translate(0 25) rotate(' + (-s.r) + ')">' + ln(0, 0, 0, 14, "#fff", 3) + "</g>";
      g += boat(st.x, st.y, st.hd, 62, O, "#fff", rud);
      var walk = (+s.g > 0 ? 1 : -1) * +s.p, side = walk > 0 ? "dritta" : "sinistra";       // where the stern goes
      var sp = pol(-31, st.hd), kick = pol(30, st.hd + (walk > 0 ? 90 : -90));
      g += arrow(st.x + sp[0], st.y + sp[1], st.x + sp[0] + kick[0], st.y + sp[1] + kick[1], YELLOW, 2.4) + tx(st.x + sp[0] + kick[0] * 1.5, st.y + sp[1] + kick[1] * 1.5 + 4, "poppa", "middle", YELLOW, 11.5);
      btn.textContent = run ? "Ferma" : "Dai motore";
      h.svg(W, H, g, "Effetto evolutivo dell'elica");
      h.readout("Elica " + (+s.p > 0 ? "destrorsa" : "sinistrorsa") + " a marcia " + (+s.g > 0 ? "avanti" : "indietro") + ": la <b>poppa va a " + side + "</b>, quindi la prua accosta a " + (walk > 0 ? "sinistra" : "dritta") + ". " +
        (+s.g > 0 ? "In avanti l'effetto è piccolo e basta un filo di timone per annullarlo." : "A marcia indietro è marcato: conviene accostare alla banchina dal lato verso cui la poppa tira, così l'ultimo colpo indietro avvicina la poppa invece di allontanarla."));
    });
    h.animate(function (time, dt) {
      if (!run) return;
      var s = h.state, g = +s.g, walk = g * +s.p;
      var turn = (g > 0 ? 34 : -15) * (s.r / 35) - (walk > 0 ? 1 : -1) * (g > 0 ? 5 : 15);   // the stern to starboard turns the bow to port
      st.hd += turn * dt;
      var p = pol(g * 26 * dt, st.hd);
      st.x += p[0]; st.y += p[1];
      st.trail.push([st.x, st.y]);
      if (st.trail.length > 400) st.trail.shift();
      if (st.x < 30 || st.x > W - 30 || st.y < 30 || st.y > H - 30) run = false;
      h.update();
    });
  };
  var PARTS = [
    [596, 62, "Prua (prora)", "La parte anteriore dello scafo."], [74, 92, "Poppa", "La parte posteriore dello scafo."], [450, 96, "Opera morta", "La parte dello scafo che resta fuori dall'acqua, dal galleggiamento alla coperta."],
    [450, 138, "Opera viva (carena)", "La parte immersa dello scafo."], [222, 120, "Linea di galleggiamento", "La linea dove la superficie dell'acqua taglia lo scafo: separa opera viva e opera morta."],
    [344, 184, "Chiglia", "La trave che corre sul fondo da prua a poppa: è la spina dorsale dello scafo. Nelle barche a vela porta la deriva con la zavorra."],
    [127, 152, "Timone", "La pala orientabile a poppa che fa cambiare direzione."], [160, 142, "Elica", "Trasforma la rotazione dell'asse del motore in spinta."],
    [340, 50, "Tuga", "La sovrastruttura che sporge dalla coperta e dà altezza alla cabina."], [168, 74, "Pozzetto", "La zona ribassata verso poppa da cui si governa la barca."],
    [578, 46, "Pulpito", "La ringhiera di protezione a prua. Lungo i fianchi continua con candelieri e battagliola."], [522, 91, "Bordo libero", "L'altezza tra la linea di galleggiamento e la coperta."],
    [408, 153, "Pescaggio", "La distanza verticale tra la linea di galleggiamento e il punto più basso dello scafo. Si chiama anche immersione."],
    [510, 337, "Mascone di dritta", "La zona curva tra la prua e il traverso, sul lato destro. Dritta è la destra di chi guarda verso prua."], [510, 263, "Mascone di sinistra", "La zona curva tra la prua e il traverso, sul lato sinistro."],
    [140, 334, "Giardinetto di dritta", "La zona tra il traverso e la poppa, sul lato destro."], [140, 266, "Giardinetto di sinistra", "La zona tra il traverso e la poppa, sul lato sinistro."],
    [318, 352, "Traverso", "La direzione perpendicolare all'asse della barca: un oggetto è al traverso quando lo vedi a 90° dalla prua."], [78, 300, "Specchio di poppa", "La superficie che chiude lo scafo a poppa."],
    [318, 300, "Baglio massimo", "La larghezza massima dello scafo."], [400, 244, "Murata", "Il fianco dello scafo sopra il galleggiamento."], [590, 300, "Lunghezza fuori tutto", "La lunghezza massima dello scafo, da un estremo all'altro."]
  ];
  D.nomenclatura = function (h) {
    var W = 640, H = 380, cur = 0, ask = -1, msg = "", score = 0, asked = 0;
    h.button("Mettimi alla prova", function () { ask = Math.floor(Math.random() * PARTS.length); msg = ""; });
    h.button("Torna a esplorare", function () { ask = -1; msg = ""; });
    h.caption("Una barca vista di fianco e dall'alto, con la prua a destra. Tocca un punto per sapere come si chiama quella parte.");
    h.drag(function (x, y, ph) {
      if (ph !== "down") return;
      var best = -1, bd = 26;
      PARTS.forEach(function (p, i) { var d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = i; } });
      if (best < 0) return;
      if (ask >= 0) {
        asked++;
        if (best === ask) { score++; msg = '<span class="ok">Giusto.</span> ' + PARTS[ask][3]; cur = ask; ask = Math.floor(Math.random() * PARTS.length); }
        else { msg = '<span class="bad">Quello è: ' + PARTS[best][2].toLowerCase() + ".</span> Riprova."; }
      } else cur = best;
    }, "pan-y");
    h.onDraw(function () {
      var g = rect(0, 0, W, H, "#bfe0f5") + rect(0, 120, W, 96, "#3f86b8") + rect(0, 216, W, H - 216, "#d7ecf8");
      var hull = "M80 78 L596 62 L562 120 Q500 150 384 150 L374 188 L316 188 L306 150 Q200 150 150 140 L112 124 Z";
      g += pth(hull, "#13293d", 2, "#f4f4f4") + '<clipPath id="nmw"><rect x="0" y="120" width="640" height="100"/></clipPath>' + pth(hull, "none", 0, "#b5482f").replace("/>", ' clip-path="url(#nmw)"/>');
      g += pth("M250 70 L266 46 L420 44 L440 66", "#13293d", 2, "#e8edf2") + pth("M112 77 L112 66 L226 64 L226 72", "#13293d", 1.6, "none") + pth("M124 124 L120 166 L140 166 L138 130", "#13293d", 1.6, "#b5482f") + circ(160, 142, 7, "none", "#13293d", 2) + ln(150, 142, 172, 142, "#13293d", 2);
      g += pth("M560 62 L566 44 L592 44 L596 62", "#13293d", 1.6, "none") + ln(440, 64, 560, 60, "#13293d", 1) + ln(480, 63, 480, 52, "#13293d", 1) + ln(520, 62, 520, 50, "#13293d", 1) + ln(440, 52, 566, 46, "#13293d", 1);
      g += ln(522, 64, 522, 119, O, 1.5) + ln(516, 64, 528, 64, O, 1.5) + ln(516, 119, 528, 119, O, 1.5) + ln(408, 121, 408, 187, O, 1.5) + ln(402, 121, 414, 121, O, 1.5) + ln(402, 187, 414, 187, O, 1.5);
      var plan = "M78 268 L78 332 Q230 352 318 350 Q470 346 596 300 Q470 254 318 250 Q230 248 78 268Z";
      g += pth(plan, "#13293d", 2, "#f4f4f4") + ln(78, 300, 596, 300, "#9fb0c2", 1, "5 5") + ln(318, 250, 318, 350, O, 1.5) + pth("M250 282 L420 284 L420 316 L250 318Z", "#9fb0c2", 1.2, "#e8edf2") + pth("M108 280 L226 278 L226 322 L108 320Z", "#9fb0c2", 1.2, "none");
      g += tx(628, 248, "sinistra", "end", RED, 12, 700) + tx(628, 362, "dritta", "end", "#1f7a3d", 12, 700);
      PARTS.forEach(function (p, i) { g += circ(p[0], p[1], i === cur && ask < 0 ? 9 : 6.5, i === cur && ask < 0 ? O : "#13293d", "#fff", 2); });
      if (ask < 0) g += tx(clamp(PARTS[cur][0], 90, 550), PARTS[cur][1] - 14, PARTS[cur][2], "middle", "#13293d", 13, 800);
      h.svg(W, H, g, "Nomenclatura dello scafo");
      h.readout(ask >= 0 ? "Tocca: <b>" + PARTS[ask][2].toLowerCase() + "</b>. " + msg + (asked ? " (" + score + " giuste su " + asked + ")" : "") : "<b>" + PARTS[cur][2] + "</b>. " + PARTS[cur][3]);
    });
  };

  // ================================================================ engine
  D.quattrotempi = function (h) {
    var W = 640, H = 330, ph = 0, play = true;
    h.select("f", "Motore", [["b", "A benzina (ciclo Otto)"], ["d", "Diesel"]], "d");
    h.slider("sp", "Velocità", 0.2, 2, 0.1, 0.6, function (v) { return "×" + num(v); });
    var btn = h.button("Pausa", function () { play = !play; });
    h.button("Fase successiva", function () { play = false; ph = (Math.floor(ph / 180) + 1) % 4 * 180 + 1; });
    h.caption("Quattro corse del pistone, due giri dell'albero motore, una sola corsa utile. È il ciclo dei motori entrobordo e dei fuoribordo a quattro tempi.");
    var NAMES = ["Aspirazione", "Compressione", "Scoppio ed espansione", "Scarico"];
    h.onDraw(function (s) {
      var n = Math.floor(ph / 180) % 4, f = (ph % 180) / 180, down = n % 2 === 0, pos = down ? (1 - Math.cos(f * Math.PI)) / 2 : (1 + Math.cos(f * Math.PI)) / 2;
      var cx = 180, top = 70, stroke = 96, py = top + 16 + pos * stroke, crank = [cx + 30 * Math.sin(ph * RAD), 262 - 30 * Math.cos(ph * RAD)], diesel = s.f === "d", g = rect(0, 0, W, H, "#081828");
      var gas = n === 0 ? (diesel ? "#4c8dff" : "#57c2a8") : n === 1 ? "#8fa5ff" : n === 2 ? (f < 0.25 ? "#ffd24a" : "#fe8b3c") : "#7f93a8";
      g += rect(cx - 44, top, 88, py - top, gas).replace("/>", ' opacity="' + (n === 2 ? 0.9 : 0.55) + '"/>');
      g += pth("M" + (cx - 46) + " " + top + " L" + (cx - 46) + " 200 M" + (cx + 46) + " " + top + " L" + (cx + 46) + " 200", "#dfe6ee", 4) + ln(cx - 46, top, cx + 46, top, "#dfe6ee", 4);
      g += rect(cx - 43, py, 86, 30, "#9fb0c2", "#dfe6ee", 4) + ln(cx, py + 20, crank[0], crank[1], "#dfe6ee", 6) + circ(cx, 262, 30, "none", "#3a5e84", 2) + circ(crank[0], crank[1], 6, O) + circ(cx, 262, 5, "#dfe6ee");
      var vin = n === 0 ? 10 : 0, vex = n === 3 ? 10 : 0;                    // the valves open downwards
      g += ln(cx - 26, top - 22, cx - 26, top + vin, BLUE, 4) + ln(cx - 38, top + vin, cx - 14, top + vin, BLUE, 5) + ln(cx + 26, top - 22, cx + 26, top + vex, "#b08968", 4) + ln(cx + 14, top + vex, cx + 38, top + vex, "#b08968", 5);
      g += tx(cx - 26, top - 30, "aspirazione", "middle", BLUE, 11) + tx(cx + 30, top - 30, "scarico", "middle", "#b08968", 11);
      g += rect(cx - 4, top - 16, 8, 18, diesel ? "#1f9d55" : "#f2c230") + tx(cx, top - 48, diesel ? "iniettore" : "candela", "middle", diesel ? "#35d07f" : YELLOW, 11);
      if (n === 2 && f < 0.2) g += glow(cx, top + 10, diesel ? "#ffb347" : "#fff", 6);
      if (n === 0) g += arrow(cx - 26, top + 16, cx - 26, top + 38, BLUE, 2); else if (n === 3) g += arrow(cx + 26, top + 34, cx + 26, top + 14, "#b08968", 2);
      NAMES.forEach(function (nm, i) { g += rect(320, 46 + i * 44, 290, 34, i === n ? "#1a3350" : "#0c1b2b", i === n ? O : LINE, 8) + tx(336, 68 + i * 44, (i + 1) + ". " + nm, "start", i === n ? "#fff" : DIM, 14, i === n ? 750 : 500); });
      btn.textContent = play ? "Pausa" : "Riparti";
      h.svg(W, H, g, "Ciclo a quattro tempi");
      var T = diesel
        ? ["La valvola di aspirazione è aperta e il pistone scende: nel cilindro entra <b>solo aria</b>.", "Valvole chiuse, il pistone sale e comprime l'aria fino a 16–22 volte: l'aria supera i 500 °C.", "A fine compressione l'iniettore spruzza il gasolio, che <b>si accende da solo</b> nell'aria rovente. I gas spingono il pistone: è la corsa utile.", "La valvola di scarico si apre e il pistone, risalendo, espelle i gas bruciati."]
        : ["La valvola di aspirazione è aperta e il pistone scende: nel cilindro entra la <b>miscela di aria e benzina</b>.", "Valvole chiuse, il pistone sale e comprime la miscela, circa 8–11 volte.", "La <b>candela</b> fa scoccare la scintilla, la miscela brucia e i gas spingono il pistone: è la corsa utile.", "La valvola di scarico si apre e il pistone, risalendo, espelle i gas bruciati."];
      h.readout("<b>" + NAMES[n] + ".</b> " + T[n]);
    });
    h.animate(function (time, dt) { if (play) { ph = (ph + dt * 360 * h.state.sp) % 720; h.update(); } });
  };
  D.autonomia = function (h) {
    h.select("f", "Motore", [["d", "Diesel"], ["b4", "Benzina 4 tempi"], ["b2", "Benzina 2 tempi"]], "d");
    h.slider("cv", "Potenza usata", 5, 400, 5, 100, function (v) { return v + " CV"; });
    h.slider("tank", "Carburante a bordo", 10, 800, 10, 200, function (v) { return v + " l"; });
    h.slider("v", "Velocità", 3, 35, 0.5, 18, function (v) { return num(v) + " kn"; });
    h.slider("trip", "Viaggio da fare", 1, 120, 1, 40, function (v) { return v + " M"; });
    h.caption("Consumo orario = potenza × consumo specifico. Dal consumo orario si ricavano le ore e le miglia di autonomia. Al carburante necessario si aggiunge sempre una riserva del 30%.");
    var SPEC = { d: [180, 0.84, "gasolio"], b4: [250, 0.74, "benzina"], b2: [350, 0.74, "miscela"] };
    h.onDraw(function (s) {
      var sp = SPEC[s.f], kgh = s.cv * sp[0] / 1000, lh = kgh / sp[1], hours = s.tank / lh, miles = hours * s.v, need = s.trip / s.v * lh, tot = need * 1.3, W = 640, H = 230, g = rect(0, 0, W, H, "#081828");
      g += tx(30, 40, "Consumo orario", "start", DIM, 12.5) + tx(30, 72, num(lh) + " l/h", "start", K, 28, 800) + tx(230, 40, "Autonomia", "start", DIM, 12.5) + tx(230, 72, hm(hours), "start", K, 28, 800) + tx(450, 40, "Strada possibile", "start", DIM, 12.5) + tx(450, 72, num(miles, 0) + " M", "start", K, 28, 800);
      var full = 580, w1 = clamp(need / s.tank, 0, 1) * full, w2 = clamp(tot / s.tank, 0, 1) * full;
      g += rect(30, 120, full, 30, "#0c1b2b", LINE, 8) + rect(30, 120, w2, 30, tot > s.tank ? "#b3261e" : "#b77d00", null, 8) + rect(30, 120, w1, 30, "#1f9d55", null, 8);
      g += tx(30, 172, "per " + s.trip + " miglia: " + num(need, 0) + " l", "start", "#35d07f", 13, 700) + tx(30, 194, "con la riserva del 30%: " + num(tot, 0) + " l", "start", tot > s.tank ? RED : YELLOW, 13, 700) + tx(610, 172, "serbatoio " + s.tank + " l", "end", DIM, 13);
      h.svg(W, H, g, "Calcolo di consumo e autonomia");
      h.readout(s.cv + " CV × " + sp[0] + " g/CV·h = " + num(kgh) + " kg/h di " + sp[2] + ", cioè " + num(lh) + " l/h (un litro pesa " + num(sp[1], 2) + " kg). Per " + s.trip + " miglia a " + num(s.v) + " nodi servono " + hm(s.trip / s.v) + ": " +
        num(need, 0) + " l, che diventano <b>" + num(tot, 0) + " l con la riserva</b>. " + (tot > s.tank ? '<span class="bad">Non bastano: fai rifornimento o riduci la velocità.</span>' : '<span class="ok">Il carburante a bordo basta.</span>'));
    });
  };

  X.ground = ground; X.vec = vec; X.arc = arc; X.hm = hm; X.clock = clock; X.windName = windName;
})();
