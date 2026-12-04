/* patentenautica: interactive demos, part four. Illustrated versions of the rule and safety demos: licence, autonomy, equipment,
   extinguishers, emergencies, the distress call. They replace the plainer first versions of the same names. */
(function () {
  "use strict";
  var X = window.PN_demos, D = X.D, A = window.PN_art, K = X.K, O = X.O, DIM = X.DIM, GREEN = X.GREEN, RED = X.RED, YELLOW = X.YELLOW, BLUE = X.BLUE, LINE = X.LINE, RAD = X.RAD;
  var clamp = X.clamp, num = X.num, tx = X.tx, rect = X.rect, circ = X.circ, ln = X.ln, pth = X.pth, arrow = X.arrow;
  var P = A.P, R = A.R, C = A.C, T = A.T, G = A.g, I = A.I;

  // extra icons used here and in the figures
  I.ball = function () { return C(0, 0, 20, "#111") + C(-6, -7, 5, "#555").replace("/>", ' opacity="0.6"/>') + P("M0 -20 L0 -30", "none", "#888", 2); };
  I.navlights = function () { return R(-26, -10, 20, 20, "#2b2f36", 4) + C(-16, 0, 7, "#ff5a5f") + R(6, -10, 20, 20, "#2b2f36", 4) + C(16, 0, 7, "#35d07f") + C(-16, 0, 13, "#ff5a5f").replace("/>", ' opacity="0.25"/>') + C(16, 0, 13, "#35d07f").replace("/>", ' opacity="0.25"/>'); };
  I.sounder = function () { return P("M0 -28 L0 10", "none", "#e6dcc6", 2) + P("M-7 10 L7 10 L4 26 L-4 26Z", "#7c8794") + [-20, -10, 0].map(function (y) { return R(-4, y, 8, 2.4, "#d9483b"); }).join(""); };
  I.licence = function (c) { return R(-30, -20, 60, 40, c || "#e9f1fb", 5, "#7f93a8", 1.4) + R(-24, -13, 16, 20, "#c8d3df", 2) + C(-16, -6, 4, "#8c96a1") + R(-4, -12, 28, 3.5, "#1d4f7a", 1) + R(-4, -4, 22, 3, "#8c96a1", 1) + R(-4, 3, 24, 3, "#8c96a1", 1) + P("M14 12 q6 -6 12 0", "none", O, 2); };
  I.jetski = function () { return P("M-30 4 L-26 -6 L4 -8 L18 -16 L30 -8 L28 4 Q0 10 -30 4Z", "#f5f7fa", "#33465a", 1.3) + P("M-20 -6 L6 -8", "none", O, 3) + P("M10 -14 L14 -24 L20 -24", "none", "#333", 2.4); };

  function wrapLines(text, max) {
    var lines = [""];
    text.split(" ").forEach(function (w) { if ((lines[lines.length - 1] + " " + w).trim().length > max) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim(); });
    return lines;
  }
  function textBlock(x, y, text, max, size, color, weight, anchor) {
    return wrapLines(text, max).map(function (l, i) { return T(x, y + i * size * 1.3, l, size, color || K, anchor || "start", weight); }).join("");
  }
  function badge(x, y, w, h, ok, title, sub) {
    return R(x, y, w, h, ok ? "#103a28" : "#3d1a12", 14, ok ? GREEN : O, 2) + G(x + 34, y + h / 2, 1.1, 0, I.check(ok)) + T(x + 62, y + h / 2 - (sub ? 4 : -6), title, 19, ok ? "#8ff0b8" : "#ffb48a", "start", 800) + (sub ? T(x + 62, y + h / 2 + 16, sub, 12.5, K, "start") : "");
  }

  // ================================================================ when you need the licence
  D.patente = function (h) {
    h.select("u", "Unità", [["n", "Natante (fino a 10 m)"], ["i", "Imbarcazione (da 10 a 24 m)"], ["m", "Moto d'acqua"], ["v", "Nave da diporto (oltre 24 m)"]], "n");
    h.select("d", "Distanza dalla costa", [["6", "Entro 6 miglia"], ["12", "Tra 6 e 12 miglia"], ["99", "Oltre 12 miglia"]], "6");
    h.select("e", "Motore", [["0", "Nessuno, solo vela o remi"], ["750", "Benzina 2 tempi"], ["1000", "Benzina 4 tempi fuoribordo"], ["1300", "Benzina 4 tempi entrobordo"], ["2000", "Diesel aspirato"], ["1301", "Diesel turbo"]], "1000");
    h.slider("kw", "Potenza", 2, 250, 1, 29, function (v) { return v + " kW · " + Math.round(v * 1.36) + " CV"; });
    h.slider("cc", "Cilindrata", 50, 4000, 50, 900, function (v) { return v + " cc"; });
    h.slider("age", "Età di chi comanda", 12, 70, 1, 25, function (v) { return v + " anni"; });
    h.check("ski", "Sci nautico o traino", false);
    h.caption("Quando la patente è obbligatoria secondo l'articolo 39 del Codice della nautica. Basta superare uno solo dei limiti perché serva. Cambia i dati e guarda la barca allontanarsi dalla costa.");
    var t = 0, pos = null;
    h.onDraw(function (s) {
      var W = 700, H = 330, HY = 120, why = [], motor = s.e !== "0", lim = s.e === "1301" ? 1300 : +s.e;
      if (s.u === "v") why.push("le navi da diporto si comandano con la patente di categoria B");
      if (s.u === "m") why.push("per la moto d'acqua la patente serve sempre");
      if (s.ski) why.push("per lo sci nautico e il traino serve sempre, qualunque sia il motore");
      if (+s.d > 6) why.push("stai navigando oltre le 6 miglia dalla costa");
      if (motor && s.kw > 30) why.push("il motore supera i 30 kW (40,8 CV)");
      if (motor && s.cc > lim) why.push("la cilindrata supera i " + lim + " cc previsti per questo tipo di motore");
      var need = why.length > 0, which = s.u === "v" ? "Categoria B" : +s.d > 12 ? "Categoria A senza limiti" : "Categoria A entro 12 miglia";
      var age = s.u === "i" || s.u === "m" ? 18 : motor ? 16 : 14, d1 = need && s.u !== "v" && +s.d === 6 && (!motor || s.kw <= 85) && !s.ski;
      var target = s.d === "6" ? 250 : s.d === "12" ? 420 : 590;
      pos = pos == null ? target : pos + (target - pos) * 0.12;
      var g = A.scene(W, 220, HY, "day", t) + A.coast(0, 150, HY, 70, "#5d7a6a", 3) + A.lighthouse(110, HY, 0.9, false) + R(0, HY - 2, 150, 6, "#d9c690");
      [[150, "costa"], [330, "6 miglia"], [500, "12 miglia"]].forEach(function (m, i) { if (i) g += P("M" + m[0] + " " + (HY + 4) + " L" + m[0] + " 214", "none", "#ffffff", 1.4, ' stroke-dasharray="5 5" opacity="0.7"') + T(m[0], 210, m[1], 12, "#fff", "middle", 700); });
      var bob = Math.sin(t * 2) * 2, y = 175 + bob;
      if (s.u === "v") g += A.ship(pos, y, 0.42);
      else if (s.u === "m") g += G(pos, y - 6, 1.3, 0, I.jetski());
      else if (!motor) g += A.sailboat(pos, y, s.u === "i" ? 0.72 : 0.55);
      else g += A.motorboat(pos, y, s.u === "i" ? 1 : 0.8, { wake: true, people: true });
      if (s.ski && s.u !== "v") g += P("M" + (pos - 70) + " " + (y - 8) + " L" + (pos - 150) + " " + (y - 12), "none", "#e6dcc6", 1.2) + A.person(pos - 156, y + 2, 0.55, { vest: true }) + R(pos - 170, y + 2, 28, 3, O, 1);
      g += R(0, 220, W, H - 220, "#0c1b2b");
      g += badge(18, 236, 400, 76, !need, need ? "Serve la patente" : "Non serve la patente", need ? which + (d1 ? " (oppure D1)" : "") : s.age >= age ? "Età minima per comandarla: " + age + " anni" : "Ma chi comanda deve avere almeno " + age + " anni");
      g += G(470, 274, 1.25, -6, I.licence(need ? "#fde7d6" : "#e9f1fb")) + T(470, 316, need ? "patente nautica" : "niente patente", 11.5, DIM);
      g += G(600, 274, 1.1, 0, I.check(!need ? s.age >= age : s.age >= 18)) + T(600, 316, s.age + " anni", 12, K, "middle", 700);
      h.svg(W, H, g, "Serve la patente nautica?");
      h.readout(need ? "<b>Perché:</b> " + why.map(function (w) { return w; }).join("; ") + "." + (d1 ? " In alternativa basta la <b>patente D1</b>: dai 16 anni, solo di giorno, entro 6 miglia, motore fino a 85 kW." : "") + (s.age < 18 && s.u !== "v" ? " La patente A si consegue a 18 anni." : "")
        : "Limiti di cilindrata: 750 cc per i due tempi, 1000 cc per i quattro tempi fuoribordo, 1300 cc per i quattro tempi entrobordo e per i diesel turbo, 2000 cc per i diesel aspirati.");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ fuel and range
  D.autonomia = function (h) {
    h.select("f", "Motore", [["d", "Diesel"], ["b4", "Benzina 4 tempi"], ["b2", "Benzina 2 tempi"]], "d");
    h.slider("cv", "Potenza usata", 5, 400, 5, 100, function (v) { return v + " CV"; });
    h.slider("tank", "Carburante a bordo", 10, 800, 10, 200, function (v) { return v + " l"; });
    h.slider("v", "Velocità", 3, 35, 0.5, 18, function (v) { return num(v) + " kn"; });
    h.slider("trip", "Viaggio da fare", 1, 120, 1, 40, function (v) { return v + " M"; });
    h.caption("Consumo orario = potenza × consumo specifico. Dal consumo orario si ricavano le ore e le miglia di autonomia. Al carburante necessario si aggiunge sempre una riserva del 30%. La barca qui sotto parte e consuma davvero: guarda dove si ferma.");
    var SPEC = { d: [180, 0.84, "gasolio"], b4: [250, 0.74, "benzina"], b2: [350, 0.74, "miscela"] }, ph = 0;
    h.onDraw(function (s) {
      var sp = SPEC[s.f], kgh = s.cv * sp[0] / 1000, lh = kgh / sp[1], hours = s.tank / lh, miles = hours * s.v, need = s.trip / s.v * lh, tot = need * 1.3, W = 700, H = 330;
      var x0 = 70, x1 = 640, scale = (x1 - x0) / Math.max(s.trip * 1.15, Math.min(miles, s.trip * 1.6)), xDest = x0 + s.trip * scale, xDry = x0 + miles * scale, run = ph * Math.max(s.trip, Math.min(miles, s.trip * 1.6)), bx = x0 + Math.min(run, miles) * scale;
      var used = Math.min(run, miles) / s.v * lh, left = Math.max(0, s.tank - used);
      var g = A.scene(W, 190, 70, "day", ph * 30) + A.coast(0, 80, 70, 40, "#5d7a6a", 1) + A.coast(xDest - 30, Math.min(W, xDest + 120), 70, 34, "#6c8a72", 5);
      g += P("M" + x0 + " 150 L" + x1 + " 150", "none", "#ffffff", 1.4, ' stroke-dasharray="3 6" opacity="0.6"') + G(xDest, 146, 0.55, 0, I.flag("#35d07f")) + T(xDest, 182, "arrivo · " + s.trip + " M", 12, "#fff", "middle", 750);
      if (miles < s.trip * 1.6) g += G(xDry, 132, 0.6, 0, I.fuel()) + T(xDry, 104, "serbatoio vuoto", 11.5, miles < s.trip ? "#ffcfcb" : "#fff", "middle", 750);
      g += A.motorboat(bx, 150 + Math.sin(ph * 40) * 1.5, 0.62, { wake: bx < xDry - 2 && bx > x0 + 2 });
      g += R(0, 190, W, H - 190, "#0c1b2b");
      [["Consumo orario", num(lh) + " l/h"], ["Autonomia", X.hm(hours)], ["Strada possibile", num(miles, 0) + " M"]].forEach(function (c, i) { g += T(40 + i * 170, 222, c[0], 12, DIM, "start") + T(40 + i * 170, 252, c[1], 24, K, "start", 800); });
      g += G(600, 246, 1.05, 0, I.fuel()) + R(560, 210, 14, 74, "#13293d", 4, LINE, 1) + R(562, 212 + 70 * (1 - left / s.tank), 10, 70 * left / s.tank, left / s.tank > 0.3 ? GREEN : left > 0 ? YELLOW : RED, 3);
      var full = 480, w1 = clamp(need / s.tank, 0, 1) * full, w2 = clamp(tot / s.tank, 0, 1) * full;
      g += R(40, 274, full, 18, "#13293d", 6, LINE, 1) + R(40, 274, w2, 18, tot > s.tank ? "#b3261e" : "#b77d00", 6) + R(40, 274, w1, 18, "#1f9d55", 6);
      g += T(40, 312, "per il viaggio " + num(need, 0) + " l · con la riserva " + num(tot, 0) + " l · a bordo " + s.tank + " l", 12.5, tot > s.tank ? "#ffb4ae" : "#bfe8cf", "start", 650);
      h.svg(W, H, g, "Consumo e autonomia");
      h.readout(s.cv + " CV × " + sp[0] + " g/CV·h = " + num(kgh) + " kg/h di " + sp[2] + ", cioè " + num(lh) + " l/h (un litro pesa " + num(sp[1], 2) + " kg). Per " + s.trip + " miglia a " + num(s.v) + " nodi servono " + X.hm(s.trip / s.v) + ": " +
        num(need, 0) + " l, che diventano <b>" + num(tot, 0) + " l con la riserva</b>. " + (tot > s.tank ? '<span class="bad">Non bastano: fai rifornimento o riduci la velocità.</span>' : '<span class="ok">Il carburante a bordo basta.</span>'));
    });
    h.animate(function (time, dt) { ph = (ph + dt * 0.12) % 1.15; h.update(); });
  };

  // ================================================================ the equipment, band by band
  var GEAR_ICON = [["vest", "Giubbotti 100 N"], ["vest", "Giubbotti 150 N"], ["ring", "Salvagente"], ["light", "Boetta luminosa"], ["raft", "Zattera costiera"], ["raft", "Zattera d'altura"],
    ["smoke", "Boette fumogene"], ["flare", "Fuochi a mano"], ["rocket", "Razzi"], ["extinguisher", "Estintori"], ["pump", "Pompa"], ["ball", "Pallone nero"], ["navlights", "Fanali"], ["horn", "Fischio"],
    ["compass", "Bussola"], ["clock", "Orologio"], ["doc", "Segnali Colreg"], ["vhf", "VHF"], ["barometer", "Barometro"], ["binoculars", "Binocolo"], ["sounder", "Scandaglio"], ["chart", "Carte"],
    ["firstaid", "Pronto soccorso"], ["gps", "GPS"], ["reflector", "Riflettore radar"], ["epirb", "EPIRB"]];
  D.dotazioni = function (h) {
    var BANDS = X.BANDS, GEAR = X.GEAR, pick = -1;
    h.slider("b", "Fin dove navighi", 0, 6, 1, 3, function (v) { return BANDS[v]; });
    h.slider("p", "Persone a bordo", 1, 12, 1, 4, function (v) { return String(v); });
    h.check("sail", "Barca a vela", false);
    h.caption("Le dotazioni dipendono da quanto ti allontani davvero dalla costa, non dalla barca. Sposta il cursore: le dotazioni si accendono man mano. Tocca un'icona per sapere che cos'è. È la tabella in vigore dal 21 ottobre 2024 per natanti e imbarcazioni in uso privato.");
    var L = { W: 700, cols: 9, tw: 75.5, th: 84 };
    h.drag(function (x, y, ph) {
      if (ph !== "down") return;
      var c = Math.floor((x - 10) / L.tw), r = Math.floor((y - 104) / L.th);
      if (c >= 0 && c < L.cols && r >= 0) pick = r * L.cols + c; else pick = -1;
    }, "pan-y");
    h.onDraw(function (s) {
      var narrow = h.stage.clientWidth > 0 && h.stage.clientWidth < 560, items0 = GEAR.length + (s.sail ? 1 : 0);
      L = narrow ? { W: 420, cols: 4, tw: 100, th: 112 } : { W: 700, cols: 9, tw: 75.5, th: 84 };
      var b = +s.b, W = L.W, H = 104 + Math.ceil(items0 / L.cols) * L.th + 6, g = R(0, 0, W, H, "#0a1826"), marks = [0, 1, 2, 3, 4, 5, 6], step = (W - 80) / 6;
      g += A.scene(W, 92, 40, "day", 0, { nosun: true }) + A.coast(0, 56, 40, 26, "#5d7a6a") + R(0, 38, 56, 4, "#d9c690");
      marks.forEach(function (m) { var x = 70 + m * step; g += P("M" + x + " 44 L" + x + " 90", "none", "#fff", 1, ' stroke-dasharray="3 4" opacity="' + (m <= b ? 0.8 : 0.3) + '"') + T(m === 6 ? x - 2 : x, 86, ["300 m", "1 M", "3 M", "6 M", "12 M", "50 M", "oltre"][m], 10.5, "#fff", m === 6 ? "end" : "middle", m === b ? 800 : 500); });
      g += A.motorboat(70 + b * step - 10, 64, 0.38, { wake: true });
      var items = GEAR.map(function (gr, i) { return { icon: GEAR_ICON[i], v: gr[b + 1], name: gr[0] }; });
      if (s.sail) items.push({ icon: ["harness", "Imbragatura"], v: b >= 4 ? (b === 4 ? 1 : 2) : "", name: "Imbragatura di sicurezza con cordone (unità a vela oltre le 6 miglia)" });
      items.forEach(function (it, i) {
        var c = i % L.cols, r = Math.floor(i / L.cols), on = it.v !== "", q = it.v === "P" || it.v === "T" ? s.p : it.v === "s" ? null : it.v;
        g += A.tile(10 + c * L.tw, 104 + r * L.th, L.tw - 5.5, L.th - 6, it.icon[0], it.icon[1], { off: !on, badge: on ? q : null, size: narrow ? 11.5 : 9.5, hi: i === pick });
      });
      h.svg(W, H, g, "Dotazioni di sicurezza per fascia di distanza");
      var list = items.filter(function (it) { return it.v !== ""; }), it = items[pick];
      h.readout((it ? "<b>" + it.name + ".</b> " + (it.v === "" ? "Non obbligatoria in questa fascia." : it.v === "P" ? "Uno per ogni persona a bordo." : it.v === "T" ? "Con posti per tutte le persone a bordo." : it.v === "s" ? "Obbligatoria." : "Quantità: " + it.v + ".") + " " : "") +
        (b === 0 ? "Entro 300 metri, di giorno e con tempo buono, non ci sono dotazioni obbligatorie. Un giubbotto per ciascuno resta la cosa più sensata da portare."
          : "<b>" + BANDS[b] + ": " + list.length + " dotazioni.</b> " + (b === 4 ? "La zattera costiera può essere sostituita dal battello di servizio, e un gommone con marcatura CE di categoria A, B o C può farne a meno portando il kit di sopravvivenza e un estintore in più."
            : b >= 5 ? "Oltre le 12 miglia serve la zattera d'altura. " + (b === 6 ? "L'EPIRB può essere sostituito da un telefono satellitare che invia la richiesta di soccorso." : "")
              : b >= 2 ? "I fuochi a mano possono essere sostituiti da un dispositivo luminoso a LED omologato. Tutti i segnali hanno una scadenza stampata sopra: scaduti non valgono." : "Il salvagente anulare con la cima va tenuto a portata di mano di chi governa.")));
    });
  };

  // ================================================================ which extinguisher on which fire
  D.estintori = function (h) {
    var FIRES = X.FIRES, AG = [["Acqua", "#6db7ff"], ["Schiuma", "#f4f1e6"], ["Polvere", "#f6e3a0"], ["CO₂", "#dfe6ee"], ["Coperta", "#c9a26b"]], used = -1, tu = 0, t = 0;
    h.select("f", "Che cosa brucia", FIRES.map(function (f, n) { return [n, f[0]]; }), "1");
    AG.forEach(function (a, i) { h.button(a[0], function () { used = i; tu = 0; }); });
    h.button("Riaccendi", function () { used = -1; });
    h.caption("Un incendio ha bisogno di tre cose insieme: combustibile, ossigeno e calore. Ogni estinguente toglie una delle tre. Scegli che cosa brucia, poi prova un estinguente: con quello sbagliato il fuoco cresce.");
    var last = null;
    h.onDraw(function (s) {
      if (last !== s.f) { used = -1; last = s.f; }
      var f = FIRES[+s.f], W = 700, H = 300, ok = used >= 0 && f[2][used], p = Math.min(1, tu / 1.6), size = used < 0 ? 1 : ok ? Math.max(0, 1 - p * 1.1) : 1 + p * 0.9, g = "";
      g += "<defs>" + A.grad("estbg", [[0, "#2a1a14"], [1, "#0e0b0a"]]) + "</defs>" + R(0, 0, W, H, "url(#estbg)") + R(0, 236, W, 64, "#4a3a2c") + P("M0 236 L700 236", "none", "#6d5a46", 3);
      var fx = 300, fy = 236, n = +s.f;
      if (n === 0) g += R(fx - 50, fy - 40, 100, 40, "#8a5a2b", 3, "#5a3a18", 2) + P("M" + (fx - 50) + " " + (fy - 20) + " L" + (fx + 50) + " " + (fy - 20), "none", "#5a3a18", 2);
      if (n === 1) g += P("M" + (fx - 90) + " " + fy + " Q" + fx + " " + (fy - 14) + " " + (fx + 90) + " " + fy + "Z", "#3a2a18") + G(fx + 110, fy - 22, 0.9, 0, I.fuel());
      if (n === 2) g += R(fx - 22, fy - 70, 44, 70, "#d9483b", 12, "#7a2019", 2) + R(fx - 8, fy - 84, 16, 14, "#555", 2) + T(fx, fy - 30, "GPL", 12, "#fff", "middle", 800);
      if (n === 3) g += R(fx - 60, fy - 110, 120, 110, "#5b6470", 6, "#2b2f36", 2) + [0, 1, 2].map(function (i) { return R(fx - 48 + i * 34, fy - 96, 24, 34, "#2b2f36", 3); }).join("") + G(fx, fy - 40, 0.8, 0, I.battery());
      if (n === 4) g += R(fx - 120, fy - 30, 240, 30, "#3b4450", 4) + P("M" + (fx - 60) + " " + (fy - 30) + " L" + (fx + 60) + " " + (fy - 30) + " L" + (fx + 48) + " " + (fy - 46) + " L" + (fx - 48) + " " + (fy - 46) + "Z", "#22272e") + R(fx + 60, fy - 40, 60, 6, "#22272e", 3);
      var by = n === 2 ? fy - 84 : n === 3 ? fy - 110 : n === 4 ? fy - 44 : n === 0 ? fy - 40 : fy - 4;
      if (size > 0.02) { for (var i = -1; i <= 1; i++) g += A.flame(fx + i * 34 * Math.min(1.6, size), by, (0.9 + (i === 0 ? 0.5 : 0)) * size, t + i); g += A.smoke(fx, by - 60 * size, 1.2 * size, t, "#555"); }
      else g += A.smoke(fx, by, 1, t, "#9aa6b3");
      if (used >= 0 && tu < 1.6) {
        var ex = 590, ey = 170, col = AG[used][1];
        g += G(ex, ey, 1.6, 0, used === 4 ? I.knife() : I.extinguisher());
        if (used === 4) g += P("M" + (fx - 70) + " " + (by - 20 + 60 * p) + " L" + (fx + 70) + " " + (by - 20 + 60 * p) + " L" + (fx + 60) + " " + (by + 10) + " L" + (fx - 60) + " " + (by + 10) + "Z", "#c9a26b").replace("/>", ' opacity="' + Math.min(1, p * 2) + '"/>');
        else for (var k = 0; k < 18; k++) { var q = ((k / 18) + tu * 2) % 1; g += C(ex - 40 - q * (ex - 40 - fx), ey - 30 + (by - ey + 30) * q + Math.sin(k * 7) * 12 * q, 4 + q * 9, col).replace("/>", ' opacity="' + (0.8 - q * 0.5) + '"/>'); }
      }
      if (used >= 0 && tu >= 1.6) g += R(18, 18, 320, 50, ok ? "#103a28" : "#3d1a12", 12, ok ? GREEN : O, 2) + T(36, 50, ok ? AG[used][0] + ": spento" : AG[used][0] + ": sbagliato, il fuoco cresce", 16, ok ? "#8ff0b8" : "#ffb48a", "start", 800);
      g += T(W - 16, 26, "Classe " + f[1], 15, "#ffd6b0", "end", 800);
      h.svg(W, H, g, "Che estinguente usare");
      h.readout("<b>Classe " + f[1] + ".</b> " + f[3] + " Funzionano qui: " + AG.filter(function (a, i) { return f[2][i]; }).map(function (a) { return a[0]; }).join(", ") + ". L'estintore si punta alla base delle fiamme, stando sopravvento.");
    });
    h.animate(function (time, dt) { t = time; tu += dt; h.update(); });
  };

  // ================================================================ eight emergencies, each with its picture
  function emScene(n, t) {
    var W = 700, g = "", b = Math.sin(t * 2) * 2;
    if (n === 0) { g += A.scene(W, 210, 90, "day", t) + A.motorboat(330, 170 + b, 1.4, {}) + R(250, 120 + b, 60, 8, "#6b7785", 2) + [0, 1, 2].map(function (i) { var q = (t * 0.5 + i / 3) % 1; return P("M" + (270 + i * 12) + " " + (118 - q * 50) + " q6 -8 0 -16 q-6 -8 0 -16", "none", "#9be08a", 3, ' opacity="' + (0.8 - q * 0.8) + '"'); }).join(""); }
    if (n === 1) { g += A.scene(W, 210, 90, "dusk", t) + A.motorboat(380, 170 + b, 1.4, {}) + A.flame(300, 150 + b, 1, t) + A.smoke(300, 110, 1.4, t, "#3a3a3a"); }
    if (n === 2) { var lv = 30 + (t * 6) % 40; g += R(0, 0, W, 210, "#0a1826") + P("M150 40 L550 40 L520 180 Q350 200 180 180Z", "#e8edf2", "#33465a", 3) + P("M" + (170 + (70 - lv) * 0.1) + " " + (180 - lv) + " L" + (530 - (70 - lv) * 0.1) + " " + (180 - lv) + " L520 180 Q350 200 180 180Z", "#3f86b8", null, 0, ' opacity="0.85"') + R(170, 60, 360, 6, "#8a6d4a") + T(350, 30, "sezione dello scafo: l'acqua sale sopra il pagliolo", 13, K, "middle", 700) + C(470, 170, 6, "#ff5a5f") + T(470, 200, "presa a mare?", 11, "#ffb4ae"); }
    if (n === 3) { g += A.scene(W, 210, 70, "day", t, { calm: true }) + P("M0 210 Q200 150 420 160 Q560 170 700 210Z", "#d8c38a") + A.motorboat(360, 160, 1.3, { rot: -6 }) + P("M240 170 q30 -10 60 0", "none", "#fff", 2); }
    if (n === 4) { g += A.scene(W, 210, 70, "day", t) + A.motorboat(430, 150 + b, 1.2, { people: true }) + A.swimmer(250, 176, 1.3, {}) + G(200, 150, 0.6, 0, I.ring()) + T(250, 206, "a sinistra", 12, "#fff", "middle", 750); }
    if (n === 5) { g += A.scene(W, 210, 80, "storm", t) + P("M560 210 L600 120 L640 140 L700 90 L700 210Z", "#3a3f3a") + P("M540 210 L570 170 L600 190 L620 160 L650 210Z", "#2a2e2a") + A.motorboat(330 + (t * 4) % 60, 170 + b, 1.1, {}) + [0, 1, 2].map(function (i) { return arrow(80 + i * 80, 120 + i * 20, 140 + i * 80, 120 + i * 20, "#dfe6ee", 3); }).join("") + T(400, 110, "200 m dagli scogli", 13, "#fff", "middle", 750); }
    if (n === 6) { g += A.scene(W, 210, 90, "fog", t) + A.motorboat(330, 170 + b, 1.2, {}) + R(0, 0, W, 210, "#dfe6ea").replace("/>", ' opacity="0.55"/>') + A.ship(620, 120, 0.4).replace("<g ", '<g opacity="0.25" '); }
    if (n === 7) { var q = (t * 0.25) % 1; g += A.scene(W, 210, 140, "night", t) + A.motorboat(200, 185, 0.8, {}) + P("M520 140 Q540 " + (140 - q * 80) + " 548 " + (140 - q * 110), "none", "#ff9d7a", 1.4, ' stroke-dasharray="2 4"') + C(548, 140 - q * 110 + q * q * 20, 6 + q * 3, "#ff3b2f") + C(548, 140 - q * 110 + q * q * 20, 18, "#ff3b2f").replace("/>", ' opacity="0.3"/>'); }
    return g;
  }
  D.emergenze = function (h) {
    var CASES = X.CASES, n = -1, order, score = 0, done = 0, t = 0;
    function next() {
      n = (n + 1) % CASES.length;
      var c = CASES[n];
      order = [0, 1, 2].sort(function () { return Math.random() - 0.5; });
      h.readout("Qual è la prima cosa da fare?");
      h.opts(order.map(function (i) { return c[1][i]; }), order.indexOf(0), function (ok) { done++; if (ok) score++; h.readout((ok ? '<span class="ok">Giusto.</span> ' : '<span class="bad">No.</span> ') + c[2] + " (" + score + " giuste su " + done + ")"); });
    }
    h.button("Prossima situazione", next);
    h.caption("Otto emergenze, una alla volta. In mare non c'è tempo di consultare un manuale: conta avere già deciso che cosa si fa per primo.");
    next();
    h.onDraw(function () {
      var W = 700, H = 290, c = CASES[n];
      var g = emScene(n, t) + R(0, 210, W, 80, "#0c1b2b") + T(18, 234, "SITUAZIONE " + (n + 1) + " DI " + CASES.length, 11, "#9fb0c2", "start", 800) + textBlock(18, 256, c[0], 92, 15, K, 600);
      h.svg(W, H, g, "Situazione di emergenza");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ the distress call, read from a radio
  D.mayday = function (h) {
    var line = 0, t0 = 0;
    var box = h.html('<div class="my-grid"><svg class="my-radio" viewBox="0 0 220 300" role="img" aria-label="Apparato VHF"></svg><div>' +
      '<p class="my-row"><label>Chiamata <select id="my-k"><option value="m">MAYDAY: pericolo grave e imminente</option><option value="p">PAN PAN: urgenza</option><option value="s">SÉCURITÉ: avviso di sicurezza</option></select></label></p>' +
      '<p class="my-row"><label>Nome <input id="my-n" type="text" value="Stella Maris" maxlength="22"></label><label>Persone <input id="my-p" type="number" min="1" max="20" value="4"></label></p>' +
      '<p class="my-row"><label class="wide">Posizione <input id="my-pos" type="text" value="42° 31\' Nord, 010° 45\' Est, tre miglia a sud di Punta Corallo" maxlength="90"></label></p>' +
      '<p class="my-row"><label class="wide">Che cosa succede <input id="my-w" type="text" value="incendio a bordo" maxlength="70"></label></p></div></div><ol class="my-script" id="my-out"></ol>');
    box.querySelectorAll("input, select").forEach(function (i) { i.addEventListener("input", function () { line = 0; paint(); }); });
    var radio = box.querySelector(".my-radio");
    function v(id) { return box.querySelector("#" + id).value.replace(/[<>&]/g, ""); }
    function lines() {
      var k = v("my-k"), n = v("my-n").toUpperCase();
      if (k === "m") return ["MAYDAY MAYDAY MAYDAY", "QUI " + n + ", " + n + ", " + n, "MAYDAY " + n, "POSIZIONE: " + v("my-pos"), v("my-w").toUpperCase(), "CHIEDO ASSISTENZA IMMEDIATA", v("my-p") + " PERSONE A BORDO", "PASSO"];
      if (k === "p") return ["PAN PAN, PAN PAN, PAN PAN", "A TUTTE LE STAZIONI, A TUTTE LE STAZIONI, A TUTTE LE STAZIONI", "QUI " + n + ", " + n + ", " + n, "POSIZIONE: " + v("my-pos"), v("my-w").toUpperCase(), "CHIEDO ASSISTENZA", v("my-p") + " PERSONE A BORDO", "PASSO"];
      return ["SÉCURITÉ, SÉCURITÉ, SÉCURITÉ", "A TUTTE LE STAZIONI, A TUTTE LE STAZIONI, A TUTTE LE STAZIONI", "QUI " + n + ", " + n + ", " + n, "AVVISO DI SICUREZZA: " + v("my-w").toUpperCase(), "POSIZIONE: " + v("my-pos"), "TERMINATO"];
    }
    function drawRadio(t) {
      var k = v("my-k"), tx_ = Math.floor(t * 2) % 2 === 0, g = "";
      g += "<defs>" + A.grad("vhfbody", [[0, "#3a4049"], [1, "#1b1f25"]]) + "</defs>";
      g += R(20, 40, 180, 250, "url(#vhfbody)", 22, "#0b0e12", 2) + R(96, 4, 10, 40, "#2b2f36", 4) + R(40, 62, 140, 80, "#9ee6b0", 8, "#0b3d20", 2);
      g += T(110, 112, "16", 46, "#0b3d20", "middle", 800) + T(52, 80, "HI", 12, "#0b3d20", "start", 800) + T(168, 80, tx_ ? "TX" : "", 12, "#0b3d20", "end", 800) + T(110, 134, "CANALE DI SOCCORSO", 9, "#0b3d20", "middle", 700);
      [0, 1, 2, 3].forEach(function (r) { [0, 1, 2].forEach(function (c) { g += R(48 + c * 44, 160 + r * 26, 36, 18, "#4a525c", 5); }); });
      g += R(48, 266, 124, 18, k === "m" ? "#d9483b" : "#4a525c", 5) + T(110, 279, "DISTRESS", 10, "#fff", "middle", 800);
      for (var i = 1; i <= 3; i++) { var q = (t * 0.8 + i / 3) % 1; g += P("M" + (120 + q * 60) + " " + (10 + q * 10) + " q12 16 0 32", "none", O, 2.4, ' opacity="' + (1 - q) + '"'); }
      radio.innerHTML = g;
    }
    function paint() {
      var L = lines(), out = box.querySelector("#my-out"), k = v("my-k");
      out.innerHTML = L.map(function (l, i) { return '<li class="' + (i === line ? "now" : i < line ? "done" : "") + '">' + l + "</li>"; }).join("");
      h.readout(k === "m" ? "<b>MAYDAY</b> si usa solo se la barca o una persona sono in pericolo grave e imminente: incendio, falla che non si controlla, uomo a mare. Ha la precedenza su tutte le altre comunicazioni."
        : k === "p" ? "<b>PAN PAN</b> è il messaggio di urgenza: c'è un problema serio per la barca o per una persona, ma il pericolo non è immediato. Per esempio un'avaria al motore lontano dalla costa o un malore."
          : "<b>SÉCURITÉ</b> annuncia un avviso che riguarda la sicurezza di chi naviga: un pericolo alla deriva, un fanale spento, un avviso di burrasca. Lo trasmettono di solito le stazioni costiere.");
    }
    h.caption("Canale 16 del VHF, potenza alta, parla lentamente e in modo chiaro. Con un VHF dotato di DSC si preme prima per cinque secondi il tasto rosso DISTRESS, poi si fa la chiamata a voce. Scrivi i tuoi dati e leggi ad alta voce la riga evidenziata.");
    h.onDraw(paint);
    h.animate(function (t) { drawRadio(t); if (!t0) t0 = t; if (t - t0 > 2.4) { t0 = t; line = (line + 1) % (lines().length + 1); paint(); } });
  };
})();
