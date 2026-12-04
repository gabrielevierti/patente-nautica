/* patentenautica: interactive demos, part seven. Rules (units, documents, capacity, limits, activities, environment, authorities),
   sail parts and reefing, the pre-departure check, and two small simulators: berthing under engine and sailing round the buoys. */
(function () {
  "use strict";
  var X = window.PN_demos, D = X.D, A = window.PN_art, K = X.K, O = X.O, DIM = X.DIM, GREEN = X.GREEN, RED = X.RED, YELLOW = X.YELLOW, BLUE = X.BLUE, LINE = X.LINE, RAD = X.RAD;
  var clamp = X.clamp, num = X.num, d3 = X.d3, norm = X.norm, arrow = X.arrow;
  var P = A.P, R = A.R, C = A.C, T = A.T, G = A.g, I = A.I;
  function lines(text, max) { var out = [""]; String(text).split(" ").forEach(function (w) { if ((out[out.length - 1] + " " + w).trim().length > max) out.push(w); else out[out.length - 1] = (out[out.length - 1] + " " + w).trim(); }); return out; }
  function block(x, y, text, max, size, color, weight, anchor) { return lines(text, max).map(function (l, i) { return T(x, y + i * size * 1.32, l, size, color || K, anchor || "start", weight); }).join(""); }
  function verdict(x, y, w, h, ok, title, sub) { return R(x, y, w, h, ok ? "#103a28" : "#3d1a12", 12, ok ? GREEN : O, 2) + T(x + 16, y + (sub ? 28 : h / 2 + 6), title, 16, ok ? "#8ff0b8" : "#ffb48a", "start", 800) + (sub ? block(x + 16, y + 50, sub, Math.floor(w / 7.2), 12, K) : ""); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ================================================================ how long is the boat
  D.classifica = function (h) {
    h.slider("L", "Lunghezza dello scafo", 2.5, 30, 0.5, 8.5, function (v) { return num(v) + " m"; });
    h.check("remi", "A remi", false);
    h.caption("Natante, imbarcazione o nave da diporto: decide la lunghezza dello scafo. Allunga la barca lungo la banchina e guarda che cosa cambia per documenti e patente.");
    var t = 0;
    h.onDraw(function (s) {
      var W = 700, H = 320, kind = s.remi || s.L <= 10 ? 0 : s.L <= 24 ? 1 : 2, px = 20, g = A.scene(W, 190, 70, "day", t, { nosun: true }) + R(0, 160, W, 30, "#8a8f98") + R(0, 158, W, 4, "#6b7078");
      for (var m = 0; m <= 30; m += 5) g += P("M" + (40 + m * px) + " 176 L" + (40 + m * px) + " 186", "none", "#2b2f36", 2) + T(40 + m * px, 184, m + " m", 10, "#2b2f36", "start", 700).replace('x="' + (40 + m * px).toFixed(1) + '"', 'x="' + (43 + m * px).toFixed(1) + '"');
      [10, 24].forEach(function (m) { g += P("M" + (40 + m * px) + " 70 L" + (40 + m * px) + " 160", "none", "#fff", 1.4, ' stroke-dasharray="4 4"') + T(40 + m * px, 86, m + " m", 12, "#fff", "middle", 800); });
      var sc = s.L * px / 140, cx = 40 + s.L * px / 2;
      g += s.remi ? P("M" + (cx - s.L * px / 2) + " 140 Q" + cx + " 158 " + (cx + s.L * px / 2) + " 140 L" + (cx + s.L * px / 2 - 6) + " 132 L" + (cx - s.L * px / 2 + 6) + " 132Z", "#c49a5a", "#6b4a1e", 1.5) : kind === 2 ? A.ship(cx, 146, s.L * px / 330) : A.motorboat(cx, 148, sc, { outboard: s.L < 9 });
      var cards = [[["Natante", "fino a 10 m e tutte le unità a remi"], ["Imbarcazione", "da 10 a 24 m"], ["Nave da diporto", "oltre 24 m"]][kind], [["Non iscritto", "niente targa e niente licenza"], ["Iscritta nell'ATCN", "sigla sullo scafo e licenza di navigazione"], ["Iscritta", "licenza e certificato di sicurezza"]][kind], [["Patente A", "solo se serve per motore o distanza"], ["Patente A", "per il motore o oltre 6 miglia"], ["Patente B", "sempre, per il comando"]][kind]];
      g += R(0, 190, W, H - 190, "#0c1b2b");
      cards.forEach(function (c, i) { var x = 14 + i * 230; g += R(x, 204, 220, 100, i === 0 ? "#3d2414" : "#13293d", 12, i === 0 ? O : "#2a4560", 1.6) + T(x + 16, 236, c[0], 18, "#fff", "start", 800) + block(x + 16, 262, c[1], 28, 12.5, K); });
      h.svg(W, H, g, "Natante, imbarcazione o nave da diporto");
      h.readout(kind === 0 ? (s.remi && s.L > 10 ? "Anche oltre i 10 metri un'unità a remi resta un natante. " : "") + "Il natante può navigare al massimo entro 12 miglia, o entro 6 se non ha la marcatura CE. Può essere iscritto, se il proprietario lo chiede." : kind === 1 ? "L'imbarcazione naviga secondo quanto scritto sulla licenza: dipende dalla categoria di progettazione." : "La nave da diporto si comanda solo con la patente di categoria B.");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ which documents
  D.documenti = function (h) {
    h.select("u", "Unità", [["v", "Natante a vela o a remi, senza motore"], ["n", "Natante a motore"], ["i", "Imbarcazione"]], "n");
    h.check("pat", "Navighi oltre 6 miglia, o il motore supera i limiti", false);
    h.check("vhf", "C'è un VHF fisso", false);
    h.caption("I documenti da tenere a bordo cambiano con l'unità. Scegli e guarda la cartellina riempirsi.");
    var shown = 0, last = "";
    h.onDraw(function (s) {
      var key = s.u + s.pat + s.vhf; if (key !== last) { last = key; shown = 0; }
      var docs = [["card", "Documento di identità", "di chi comanda"]];
      if (s.u !== "v") docs.push(["doc", "Dichiarazione di potenza", "o certificato d'uso del motore"], ["doc", "Assicurazione", "responsabilità civile, obbligatoria con un motore"]);
      if (s.pat) docs.push(["licence", "Patente nautica", "in corso di validità"]);
      docs.push(["book", "Manuale del proprietario", "categoria CE e persone trasportabili"]);
      if (s.u === "i") docs.push(["doc", "Licenza di navigazione", "la carta d'identità della barca"], ["doc", "Certificato di sicurezza", "rinnovo ogni 5 anni"]);
      if (s.vhf) docs.push(["vhf", "Licenza dell'apparato", "e certificato di radiotelefonista"]);
      var W = 700, H = 60 + Math.ceil(docs.length / 2) * 74 + 20, g = "<defs>" + A.grad("fold", [[0, "#c9a26b"], [1, "#a8834e"]]) + "</defs>" + R(0, 0, W, H, "#0a1826") + R(14, 14, W - 28, H - 28, "url(#fold)", 14) + R(14, 14, 200, 30, "#b48c58", 10) + T(30, 35, "DOCUMENTI DI BORDO", 12, "#3a2a10", "start", 800);
      docs.forEach(function (d, i) {
        var e = clamp(shown - i * 0.35, 0, 1), x = 30 + (i % 2) * 330, y = 56 + Math.floor(i / 2) * 74 + (1 - e) * 30;
        g += '<g opacity="' + e.toFixed(2) + '">' + R(x, y, 310, 64, "#fffdf6", 8, "#c9bfa4", 1) + G(x + 34, y + 32, 0.75, 0, d[0] === "book" ? I.book("#1d4f7a") : I[d[0]]()) + T(x + 66, y + 28, d[1], 14, "#33465a", "start", 800) + T(x + 66, y + 48, d[2], 11.5, "#6b7785", "start") + "</g>";
      });
      h.svg(W, H, g, "Documenti da tenere a bordo");
      h.readout(s.u === "v" ? "Senza motore non c'è obbligo di assicurazione né di dichiarazione di potenza." : s.u === "n" ? "Il natante non ha licenza né certificato di sicurezza: i suoi dati stanno sul manuale e sulla targhetta del costruttore." : "L'imbarcazione ha in più la licenza di navigazione e il certificato di sicurezza.");
    });
    h.animate(function (time, dt) { if (shown < 6) { shown += dt * 2.2; h.update(); } });
  };

  // ================================================================ how many people
  var CAP = [[3.5, 3], [4.5, 4], [6, 5], [7.5, 6], [8.5, 7], [99, 9]];
  D.persone = function (h) {
    h.slider("L", "Lunghezza del natante, senza marcatura CE", 3, 10, 0.1, 5.2, function (v) { return num(v) + " m"; });
    h.slider("n", "Persone a bordo", 1, 12, 1, 4, function (v) { return String(v); });
    h.caption("Quante persone può portare un natante senza marcatura CE. Per quelli con marcatura CE il numero è sulla targhetta del costruttore; per le imbarcazioni sulla licenza. Aggiungi persone e guarda la linea di galleggiamento.");
    var t = 0;
    h.onDraw(function (s) {
      var max = CAP.filter(function (c) { return s.L <= c[0]; })[0][1], over = s.n > max, sink = Math.max(0, s.n - max) * 4 + s.n * 1.2, W = 700, H = 300, g = A.scene(W, 220, 120, "day", t, { nosun: true });
      var sc = 0.9 + s.L * 0.12;
      g += A.motorboat(330, 168 + sink, sc, { outboard: true });
      for (var i = 0; i < s.n; i++) { var x = 330 - 40 * sc + (i % 6) * 14 * sc - (Math.floor(i / 6) * 7), y = 168 + sink - 26 * sc - Math.floor(i / 6) * 8; g += C(x, y - 9, 5.5, "#f2c9a0") + R(x - 5, y - 4, 10, 10, i < max ? O : "#ff5a5f", 2); }
      g += P("M0 168 L" + W + " 168", "none", "#fff", 1, ' stroke-dasharray="4 6" opacity="0.5"');
      g += R(0, 220, W, H - 220, "#0c1b2b") + verdict(16, 232, 420, 56, !over, over ? "Troppe persone: massimo " + max : "In regola: massimo " + max + " persone", "") ;
      var rows = CAP.map(function (c, i) { return [i ? (CAP[i - 1][0] + 0.01).toFixed(2).replace(".", ",") : "fino a", c[0] > 50 ? "oltre 8,50 m" : "fino a " + num(c[0], 2) + " m", c[1]]; });
      rows.forEach(function (r, i) { var on = r[2] === max; g += R(456 + (i % 3) * 80, 230 + Math.floor(i / 3) * 32, 76, 28, on ? O : "#13293d", 6) + T(494 + (i % 3) * 80, 248 + Math.floor(i / 3) * 32, r[1].replace("fino a ", "≤ ").replace(" m", "") + " → " + r[2], 11, on ? "#0b1622" : K, "middle", 750); });
      h.svg(W, H, g, "Numero massimo di persone");
      h.readout(over ? "Con " + s.n + " persone la barca è sovraccarica: meno bordo libero, meno stabilità, l'acqua entra più facilmente. Il comandante ne risponde." : "Il limite conta tutte le persone a bordo, bambini compresi, e serve un giubbotto per ciascuna.");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ how far may you go
  var UNITS = [["m", "Moto d'acqua", 1], ["p", "Pattino, pedalò, piccola deriva", 1], ["n", "Natante senza marcatura CE", 6], ["c", "Natante con marcatura CE", 12], ["i", "Imbarcazione abilitata senza limiti", 999]];
  D.limiti = function (h) {
    h.select("u", "Unità", UNITS.map(function (u) { return [u[0], u[1]]; }), "c");
    h.select("pat", "Patente", [["0", "Nessuna"], ["12", "Entro 12 miglia"], ["999", "Senza limiti"]], "0");
    var bx = 360, by = 150;
    h.drag(function (x, y) { bx = clamp(x, 70, 690); by = clamp(y, 40, 250); }, "pan-y");
    h.caption("Fin dove può andare la tua barca: il limite più stretto tra quello dell'unità e quello della patente. Trascina la barca lontano dalla costa.");
    function px(m) { return 70 + Math.log(1 + m) / Math.log(1 + 40) * 610; }
    function miles(x) { return Math.exp((x - 70) / 610 * Math.log(41)) - 1; }
    h.onDraw(function (s) {
      var u = UNITS.filter(function (q) { return q[0] === s.u; })[0], licence = +s.pat, needs = s.u === "m", lim = Math.min(u[2], needs && licence === 0 ? 0 : s.u === "m" ? 1 : licence === 0 ? 6 : licence), W = 700, H = 300;
      var g = "<defs>" + A.grad("lmsea", [[0, "#2f7fb5"], [1, "#0d2b47"]], 1, 0) + "</defs>" + R(0, 0, W, H, "url(#lmsea)") + P("M0 0 L56 0 Q70 60 50 120 Q74 190 56 300 L0 300Z", "#d8c38a") + P("M0 0 L40 0 Q54 60 34 120 Q58 190 40 300 L0 300Z", "#6c8a72");
      if (lim > 0) g += R(60, 20, Math.min(px(lim), 690) - 60, 240, "#35d07f", 0).replace("/>", ' opacity="0.16"/>');
      [1, 3, 6, 12, 24].forEach(function (m) { g += P("M" + px(m) + " 20 L" + px(m) + " 270", "none", "#fff", 1.2, ' stroke-dasharray="4 5" opacity="0.7"') + T(px(m), 288, m + " M", 12, "#fff", "middle", 800); });
      g += T(px(30), 288, "oltre", 12, "#fff", "middle", 800);
      var d = miles(bx), ok = d <= lim + 0.001;
      g += s.u === "m" ? G(bx, by, 0.8, 0, I.jetski()) : X.boat(bx, by, 90, 36, ok ? "#f5f7fa" : "#ffb4ae", "#33465a");
      g += T(bx, by - 26, num(d, d < 3 ? 1 : 0) + " M", 13, "#fff", "middle", 800);
      g += verdict(400, 16, 284, 60, ok, ok ? "Puoi stare qui" : "Troppo lontano", "limite: " + (lim >= 999 ? "nessuno" : lim === 0 ? "non puoi uscire senza patente" : lim + " miglia"));
      h.svg(W, H, g, "Limiti di distanza dalla costa");
      var why = [];
      if (u[2] < 999) why.push("l'unità: " + (u[2] === 1 ? "1 miglio" : u[2] + " miglia"));
      why.push(licence === 0 ? (needs ? "la moto d'acqua richiede sempre la patente" : "senza patente: 6 miglia, con un motore entro i limiti") : licence === 12 ? "la patente: 12 miglia" : "la patente: nessun limite");
      h.readout("Contano due limiti, " + why.join(" e ") + ". Vale il più stretto. La distanza si misura dalla costa, isole comprese.");
    });
  };

  // ================================================================ divers and water skiing
  D.subacqueo = function (h) {
    h.select("m", "Attività", [["s", "Subacqueo in immersione"], ["k", "Sci nautico"]], "s");
    var bx = 560, by = 220, t = 0;
    h.drag(function (x, y) { bx = clamp(x, 20, 680); by = clamp(y, 20, 300); }, "none");
    h.caption("Trascina la barca. Con un subacqueo in zona si passa ad almeno 100 metri dal suo pallone. Con lo sci nautico si sta oltre i 200 metri dalla spiaggia e a 50 metri dalle altre barche, anche di lato.");
    h.onDraw(function (s) {
      var W = 700, H = 320, m = 1.6, g = "<defs>" + A.grad("sbsea", [[0, "#2f7fb5"], [1, "#0d2b47"]]) + "</defs>" + R(0, 0, W, H, "url(#sbsea)") + A.waves(0, W, 0, H, t, "day");
      var ok, title, sub;
      if (s.m === "s") {
        var fx = 260, fy = 160, dist = Math.hypot(bx - fx, by - fy) / m;
        g += C(fx, fy, 100 * m, "#ff5a5f", "#ff5a5f", 2).replace("/>", ' fill-opacity="0.08" stroke-dasharray="6 6"/>') + C(fx, fy, 50 * m, "#ffd24a", "#ffd24a", 1.5).replace("/>", ' fill-opacity="0.12"/>');
        g += C(fx, fy, 9, O) + R(fx - 1, fy - 34, 2.4, 30, "#ddd") + P("M" + (fx + 1) + " " + (fy - 34) + " L" + (fx + 26) + " " + (fy - 34) + " L" + (fx + 26) + " " + (fy - 16) + " L" + (fx + 1) + " " + (fy - 16) + "Z", "#e0453a") + P("M" + (fx + 1) + " " + (fy - 34) + " L" + (fx + 26) + " " + (fy - 16), "none", "#fff", 3.4);
        var dvx = fx + Math.cos(t * 0.4) * 30 * m, dvy = fy + Math.sin(t * 0.4) * 22 * m;
        for (var i = 0; i < 4; i++) g += C(dvx + Math.sin(t * 3 + i) * 3, dvy - i * 6, 2 + i * 0.6, "#fff").replace("/>", ' opacity="0.6"/>');
        g += T(fx, fy + 50 * m + 16, "il subacqueo può essere fino a 50 m dal pallone", 11.5, "#ffe9a8", "middle", 700) + T(fx, Math.max(16, fy - 100 * m - 6), "100 m", 12, "#ffb4ae", "middle", 800);
        ok = dist >= 100; title = ok ? "A " + Math.round(dist) + " m: va bene" : "A " + Math.round(dist) + " m: troppo vicino"; sub = ok ? "Passa comunque piano e guarda bene." : "Allontanati: là sotto c'è una persona che non ti vede e non ti sente arrivare.";
        g += X.boat(bx, by, 300, 34, ok ? "#f5f7fa" : "#ffb4ae", "#33465a");
      } else {
        g += R(0, H - 40, W, 40, "#d8c38a") + P("M0 " + (H - 40 - 200 * m * 0.5) + " L" + W + " " + (H - 40 - 200 * m * 0.5), "none", "#ffd24a", 2, ' stroke-dasharray="6 6"') + T(10, H - 40 - 100 * m - 6, "200 m dalla spiaggia", 12, "#ffe9a8", "start", 800);
        var ox = 180, oy = 80, sx = bx - 0, sy = by + 12 * m * 0.8, other = Math.hypot(bx - ox, by - oy) / m * 0.5, beach = (H - 40 - by) / m * 2;
        g += X.boat(ox, oy, 90, 34, "#cfd6de", "#33465a") + C(ox, oy, 50 * m * 2 * 0.5 * 2, "#fff", "#fff", 1).replace("/>", ' fill-opacity="0.06" stroke-dasharray="4 5"/>');
        g += X.boat(bx, by, 270, 34, "#f5f7fa", "#33465a") + P("M" + (bx + 16) + " " + by + " L" + (bx + 16 + 12 * m * 2) + " " + by, "none", "#e6dcc6", 1.5) + C(bx + 16 + 12 * m * 2, by, 5, O);
        ok = other >= 50 && beach >= 200; title = ok ? "Puoi sciare qui" : "Non qui"; sub = (beach < 200 ? "Sei a " + Math.round(beach) + " m dalla spiaggia. " : "") + (other < 50 ? "Sei a " + Math.round(other) + " m dall'altra barca. " : "") + (ok ? "Cavo di almeno 12 m, una seconda persona che guarda lo sciatore, solo di giorno." : "");
      }
      g += verdict(W - 300, 12, 288, 84, ok, title, sub);
      h.svg(W, H, g, s.m === "s" ? "Distanza da un subacqueo" : "Sci nautico");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ anchoring on sand, not on Posidonia
  D.posidonia = function (h) {
    var drop = null, t = 0, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var blobs = []; for (var i = 0; i < 16; i++) blobs.push([rnd() * 620, 60 + rnd() * 240, 20 + rnd() * 34]);
    function onPos(x, y) { return blobs.some(function (b) { return Math.hypot(x - b[0], y - b[1]) < b[2]; }); }
    h.drag(function (x, y, ph) { if (ph === "down" && y > 40) drop = [x, y]; }, "pan-y");
    h.button("Togli l'ancora", function () { drop = null; });
    h.caption("Una baia vista dall'alto, con l'acqua trasparente. Le macchie scure sono praterie di posidonia, quelle chiare sabbia. Tocca dove daresti fondo all'ancora.");
    h.onDraw(function () {
      var W = 700, H = 320, g = "<defs>" + A.grad("pbsea", [[0, "#7cc7d6"], [1, "#2f8fb0"]]) + '<pattern id="posp" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M2 8 L3 0 M6 8 L5 1" stroke="#1d5a3a" stroke-width="1.4"/></pattern></defs>' + R(0, 0, W, H, "url(#pbsea)") + R(0, 0, W, 34, "#d8c38a") + T(350, 22, "spiaggia", 12, "#5a4010", "middle", 800);
      blobs.forEach(function (b) { g += C(b[0], b[1], b[2], "#3f7f55").replace("/>", ' opacity="0.85"/>') + C(b[0], b[1], b[2], "url(#posp)"); });
      for (var k = 0; k < 6; k++) g += C(560 + (k % 3) * 40, 250 + Math.floor(k / 3) * 36, 7, "#ffd24a", "#8a6d12", 1.5);
      g += T(600, 312, "campo boe", 11.5, "#0b2233", "middle", 800);
      var ok = null;
      if (drop) {
        ok = !onPos(drop[0], drop[1]); var r = 60;
        g += C(drop[0], drop[1], r, ok ? "#ffffff" : "#ff5a5f", ok ? "#ffffff" : "#ff5a5f", 1.4).replace("/>", ' fill-opacity="0.12" stroke-dasharray="5 5"/>') + G(drop[0], drop[1], 0.45, 0, I.anchor());
        var a = t * 0.3, bx = drop[0] + Math.sin(a) * r * 0.8, by = drop[1] - Math.abs(Math.cos(a)) * r * 0.8;
        g += P("M" + drop[0] + " " + drop[1] + " L" + bx + " " + by, "none", "#555", 1.6) + X.boat(bx, by, 180 + Math.sin(a) * 30, 34, "#f5f7fa", "#33465a");
        g += verdict(16, H - 74, 360, 60, ok, ok ? "Sabbia: ancora ben piantata" : "Posidonia: la stai strappando", "");
      }
      h.svg(W, H, g, "Ancoraggio sulla sabbia o sulla posidonia");
      h.readout(drop == null ? "" : ok ? "Sulla sabbia l'ancora tiene bene e non fa danni. Il cerchio tratteggiato è lo spazio in cui la barca girerà con il vento: deve restare libero da altre barche e dalla posidonia, perché anche la catena che striscia la rovina." : "Sulle praterie di posidonia l'ancora non tiene e strappa piante che ricrescono di pochi centimetri l'anno. Dove ci sono, si usano i campi boe.");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ who to call
  var WHO = [["Hai visto una grande chiazza di gasolio in mare.", 0, "La Capitaneria: tutela l'ambiente marino. Il numero è il 1530."], ["Vuoi sapere a che velocità si può andare nella baia vicino al porto.", 1, "Lo dice l'ordinanza della Capitaneria di porto competente, sul suo sito."],
    ["Vuoi la patente entro 12 miglia e abiti in città, lontano dal mare.", 2, "Gli esami entro 12 miglia si fanno anche alla Motorizzazione civile."], ["Una persona è caduta in mare e non la trovi più.", 3, "Canale 16 del VHF o 1530: è un'emergenza, coordina la centrale operativa della Guardia Costiera."],
    ["Vuoi iscrivere la tua nuova imbarcazione di 12 metri.", 4, "Si fa allo Sportello telematico del diportista, lo STED, che la iscrive nell'ATCN."], ["Vuoi la patente senza limiti dalla costa.", 0, "La senza limiti si consegue solo all'autorità marittima: Capitaneria o Ufficio circondariale."]];
  var WHO_OPT = ["Capitaneria di porto", "Ordinanza della Capitaneria", "Motorizzazione civile", "Canale 16 o 1530", "Sportello del diportista (STED)"];
  D.chichiamo = function (h) {
    var n = -1, score = 0, done = 0, t = 0;
    function next() {
      n = (n + 1) % WHO.length; var q = WHO[n], opts = [q[1]];
      while (opts.length < 3) { var r = Math.floor(Math.random() * WHO_OPT.length); if (opts.indexOf(r) < 0) opts.push(r); }
      opts.sort(function () { return Math.random() - 0.5; });
      h.readout("A chi ti rivolgi?");
      h.opts(opts.map(function (i) { return WHO_OPT[i]; }), opts.indexOf(q[1]), function (ok) { done++; if (ok) score++; h.readout((ok ? '<span class="ok">Giusto.</span> ' : '<span class="bad">No.</span> ') + q[2] + " (" + score + " su " + done + ")"); });
    }
    h.button("Altra situazione", next);
    h.caption("Sei situazioni pratiche. Sapere chi fa che cosa fa risparmiare tempo, e in emergenza lo fa guadagnare.");
    next();
    h.onDraw(function () {
      var W = 700, H = 230, q = WHO[n], g = A.scene(W, H, 130, "day", t, { nosun: true }) + A.coast(0, 260, 130, 50, "#6c8a72", 2) + R(80, 92, 120, 40, "#f4f1ea", 2, "#30404f", 1) + P("M74 92 L140 66 L206 92Z", "#a33b32") + R(132, 50, 3, 20, "#888") + P("M135 50 L156 54 L135 60Z", "#2f6fb0") + T(140, 118, "CAPITANERIA", 9, "#30404f", "middle", 800);
      g += A.motorboat(470, 170, 0.9, {}) + R(0, 180, W, 50, "#0c1b2b") + T(20, 212, q[0], 15.5, "#fff", "start", 700);
      h.svg(W, H, g, "A chi rivolgersi");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ the parts of a sailing boat
  var SP = [["Albero", 300, 120], ["Boma", 230, 258], ["Randa", 245, 180], ["Fiocco", 380, 190], ["Strallo", 420, 150], ["Paterazzo", 210, 140], ["Sartie", 318, 200], ["Crocette", 300, 150], ["Penna", 300, 44], ["Bugna della randa", 168, 252], ["Mura del fiocco", 452, 256],
    ["Balumina della randa", 236, 140], ["Vang", 280, 248], ["Chiglia", 300, 340], ["Timone", 150, 330], ["Pulpito", 470, 272], ["Winch", 210, 284], ["Scotta del fiocco", 330, 268]];
  D.partivela = function (h) {
    var mode = "x", sel = -1, ask = -1, score = 0, done = 0, msg = "";
    h.button("Esplora", function () { mode = "x"; sel = -1; msg = ""; });
    h.button("Mettimi alla prova", function () { mode = "q"; ask = Math.floor(Math.random() * SP.length); sel = -1; msg = ""; });
    h.drag(function (x, y, ph) {
      if (ph !== "down") return; var best = -1, bd = 1e9;
      SP.forEach(function (p, i) { var d = Math.hypot(p[1] - x, p[2] - y); if (d < bd) { bd = d; best = i; } });
      if (bd > 40) return; sel = best;
      if (mode === "q") { done++; var ok = best === ask; if (ok) score++; msg = (ok ? "Giusto: " : "No, quello è: " + SP[best][0] + ". ") + (ok ? SP[ask][0] : "") + " (" + score + " su " + done + ")"; if (ok) { ask = Math.floor(Math.random() * SP.length); } }
    }, "pan-y");
    h.caption("Una barca a vela, con tutte le sue parti. In modalità esplora tocca un punto per sapere come si chiama; in modalità prova trova la parte richiesta.");
    h.onDraw(function () {
      var W = 700, H = 380, g = A.scene(W, H, 300, "day", 0);
      g += P("M300 40 L300 300", "none", "#c7cfd8", 5) + P("M300 40 L460 262 M300 40 L170 280 M300 150 L330 150 M300 150 L270 150 M330 150 L318 276 M270 150 L282 276", "none", "#9aa6b3", 1.6);
      g += P("M304 46 Q348 150 306 250 L176 256Z", "#fbfaf5", "#8c96a1", 1.4) + R(168, 252, 140, 7, "#44505c", 3) + P("M310 60 Q380 150 452 256 L320 262Z", "#fff9ec", "#8c96a1", 1.4) + P("M300 272 L280 248", "none", "#555", 2.4);
      g += P("M120 290 L150 270 L470 270 Q500 270 520 280 L500 300 Q330 318 140 305Z", "#f5f7fa", "#33465a", 2) + P("M286 310 L314 310 L318 350 L290 350Z", "#33465a") + P("M150 305 L146 340 L160 340 L164 306Z", "#33465a") + P("M452 270 Q470 256 486 270", "none", "#9aa6b3", 2) + C(210, 280, 7, "#9aa6b3", "#5b6470", 1.5);
      g += P("M320 262 Q330 270 338 270", "none", "#e6dcc6", 1.6);
      SP.forEach(function (p, i) { var on = i === sel || (mode === "x" && false); g += C(p[1], p[2], on ? 9 : 6, on ? O : "#ffffff", on ? "#fff" : O, 2).replace("/>", on ? "/>" : ' opacity="0.85"/>'); });
      if (mode === "x" && sel >= 0) g += R(SP[sel][1] + 12, SP[sel][2] - 26, SP[sel][0].length * 8 + 20, 28, "rgba(10,24,38,0.9)", 8) + T(SP[sel][1] + 22, SP[sel][2] - 7, SP[sel][0], 14, "#fff", "start", 800);
      if (mode === "q") g += R(470, 20, 214, 66, "rgba(10,24,38,0.9)", 12) + T(484, 44, "Trova:", 12, DIM, "start", 700) + T(484, 70, SP[ask][0], 17, O, "start", 800);
      h.svg(W, H, g, "Le parti di una barca a vela");
      h.readout(mode === "q" ? msg || "Tocca il punto giusto." : sel >= 0 ? "<b>" + SP[sel][0] + ".</b>" : "Tocca un punto arancione.");
    });
  };

  // ================================================================ reefing in a rising wind
  D.terzaroli = function (h) {
    h.slider("w", "Vento reale", 4, 32, 1, 12, function (v) { return v + " nodi · forza " + (v <= 3 ? 1 : v <= 6 ? 2 : v <= 10 ? 3 : v <= 16 ? 4 : v <= 21 ? 5 : v <= 27 ? 6 : 7); });
    h.slider("reef", "Mani di terzaroli", 0, 2, 1, 0, function (v) { return v ? v + (v === 1 ? " mano" : " mani") : "randa piena"; });
    h.slider("jib", "Fiocco aperto", 30, 100, 10, 100, function (v) { return v + "%"; });
    h.caption("Una barca di bolina con il vento che rinforza. Più tela vuol dire più sbandamento, non più velocità: oltre i 20–25 gradi la barca rallenta, diventa dura al timone e rischia la straorzata.");
    var t = 0, heel = 10;
    h.onDraw(function (s) {
      var area = (1 - s.reef * 0.22) * 0.6 + s.jib / 100 * 0.4, target = clamp(s.w * s.w * area * 0.075, 0, 60), W = 700, H = 330, g = A.scene(W, H, 220, s.w > 22 ? "storm" : "day", t, { nosun: s.w > 16 });
      var gust = Math.max(0, Math.sin(t * 0.8) * 6), hh = heel + gust * area, broach = hh > 38;
      g += A.sailboat(330, 252, 1.35, { heel: hh, reef: s.reef, jib: s.jib > 20, fullJib: s.jib / 20 - 2 });
      for (var i = 0; i < 4; i++) g += arrow(40 + i * 24, 40 + i * 16, 40 + i * 24 + 20 + s.w, 40 + i * 16 + 6, "#ffffff", 2.4);
      var spd = clamp(6.5 - Math.abs(hh - 18) * 0.12 + Math.min(s.w, 14) * 0.05, 2, 7.5);
      g += R(W - 230, 16, 214, 128, "rgba(10,24,38,0.85)", 12) + T(W - 216, 44, "Sbandamento", 12, DIM, "start", 700) + T(W - 30, 44, Math.round(hh) + "°", 20, hh > 30 ? "#ffb4ae" : hh > 22 ? "#ffe9a8" : "#8ff0b8", "end", 800) + T(W - 216, 78, "Velocità", 12, DIM, "start", 700) + T(W - 30, 78, num(spd) + " kn", 20, "#fff", "end", 800);
      g += T(W - 123, 120, broach ? "STRAORZATA!" : hh > 25 ? "Troppa tela" : hh < 8 ? "Puoi dare più tela" : "Ben regolata", 15, broach ? "#ff5a5f" : hh > 25 ? "#ffb48a" : "#8ff0b8", "middle", 800);
      h.svg(W, H, g, "Barca a vela di bolina e terzaroli");
      h.readout(broach ? "Una raffica ha portato la barca oltre i 38°: il timone esce dall'acqua e la barca parte all'orza da sola. Si molla la scotta della randa, poi si riduce la tela." : hh > 25 ? "La barca è sovrainvelata: prendi una mano di terzaroli o arrotola un po' di fiocco. Ridurre la tela per tempo è la prima manovra di sicurezza." : "Uno sbandamento tra 15 e 20 gradi è quello in cui una barca da crociera va meglio.");
    });
    h.animate(function (time, dt) { t = time; var s = h.state, area = (1 - s.reef * 0.22) * 0.6 + s.jib / 100 * 0.4, target = clamp(s.w * s.w * area * 0.075, 0, 60); heel += (target - heel) * Math.min(1, dt * 1.2); h.update(); });
  };

  // ================================================================ the check before leaving
  var CHK = [["Bollettino ascoltato", "cloud", 600, 60], ["Carburante e riserva", "fuel", 150, 196], ["Olio del motore", "pump", 210, 196], ["Sentina asciutta", "bucket", 330, 236], ["Batteria e staccabatteria", "battery", 270, 236],
    ["Giubbotti per tutti", "vest", 420, 150], ["Salvagente con cima a poppa", "ring", 110, 150], ["Estintore a portata di mano", "extinguisher", 360, 150], ["VHF acceso sul 16", "vhf", 300, 120], ["Cime e parabordi pronti", "rope", 500, 196],
    ["Leva in folle prima di avviare", "wrench", 240, 120], ["Stacco di sicurezza al polso", "harness", 180, 120], ["Detto a terra dove vai e quando torni", "phone", 600, 196]];
  D.checklist = function (h) {
    var done = {}, t = 0;
    h.drag(function (x, y, ph) {
      if (ph !== "down") return;
      if (x > 470 && y > 0) { var i = Math.floor((y - 14) / 24); if (i >= 0 && i < CHK.length) done[i] = !done[i]; return; }
      var best = -1, bd = 1e9; CHK.forEach(function (c, i) { var d = Math.hypot(c[2] * 0.75 - x, c[3] - y); if (d < bd) { bd = d; best = i; } }); if (bd < 30) done[best] = !done[best];
    }, "pan-y");
    h.button("Azzera", function () { done = {}; });
    h.caption("I controlli prima di mollare gli ormeggi, gli stessi che l'esaminatore vuole vederti fare ad alta voce. Tocca le voci della lista o le icone sulla barca.");
    h.onDraw(function () {
      var W = 700, H = 340, n = Object.keys(done).filter(function (k) { return done[k]; }).length, g = A.scene(470, H, 120, "day", t, { nosun: true }) + R(470, 0, 230, H, "#0c1b2b");
      g += A.motorboat(230, 250, 3, { outboard: true });
      CHK.forEach(function (c, i) {
        var x = c[2] * 0.75, y = c[3], on = !!done[i];
        g += C(x, y, 17, on ? "#103a28" : "#0f2233", on ? GREEN : O, 2) + G(x, y, 0.42, 0, I[c[1]]()) + (on ? C(x + 13, y - 13, 7, GREEN) : "");
        g += R(478, 14 + i * 24, 214, 21, on ? "#103a28" : "#13293d", 5) + C(490, 24.5 + i * 24, 6, on ? GREEN : "none", on ? GREEN : "#5b7894", 1.5) + T(502, 29 + i * 24, c[0], 10.5, on ? "#bfe8cf" : K, "start", on ? 700 : 500);
      });
      g += R(14, 14, 230, 44, n === CHK.length ? "#103a28" : "rgba(10,24,38,0.85)", 10) + T(28, 42, n === CHK.length ? "Pronti a partire" : n + " controlli su " + CHK.length, 16, n === CHK.length ? "#8ff0b8" : "#fff", "start", 800);
      h.svg(W, H, g, "Controlli prima della partenza");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ berthing simulator
  D.ormeggiogioco = function (h) {
    var S, msg = "", t = 0, best = null;
    function reset() { S = { x: 18, y: 36, hd: 90, u: 0, r: 0, th: 0, done: false, time: 0 }; msg = "Porta la barca nel posto libero tra le due barche, affiancata alla banchina, e fermala."; }
    reset();
    h.select("wind", "Vento", [["0", "Calma"], ["1", "Leggero, verso la banchina"], ["-1", "Leggero, dalla banchina"]], "0");
    h.slider("rud", "Timone", -35, 35, 1, 0, function (v) { return v === 0 ? "al centro" : v > 0 ? v + "° a dritta" : -v + "° a sinistra"; });
    ["Indietro", "Folle", "Avanti"].forEach(function (lab, i) { h.button(lab === "Folle" ? "Folle" : lab === "Avanti" ? "Avanti piano" : "Indietro piano", function () { S.th = i - 1; }); });
    h.button("Ricomincia", reset);
    h.caption("Un piccolo simulatore di manovra. Elica destrorsa: a marcia indietro la poppa va a sinistra. Il timone funziona solo se c'è acqua che scorre sulla pala. Usa poca velocità: si può sempre correggere.");
    var PX = 6, Q = 8, B1 = [8, 33], B2 = [74, 99], LB = 8, BB = 3;
    function corners(x, y, hd) { var s = Math.sin(hd * RAD), c = Math.cos(hd * RAD), out = []; [[LB / 2, BB / 2], [LB / 2, -BB / 2], [-LB / 2, -BB / 2], [-LB / 2, BB / 2]].forEach(function (p) { out.push([x + p[0] * s + p[1] * c, y - p[0] * c + p[1] * s]); }); return out; }
    h.onDraw(function (s) {
      var W = 700, H = 320, g = "<defs>" + A.grad("ogsea", [[0, "#1d4f7a"], [1, "#0d2b47"]]) + "</defs>" + R(0, 0, W, H, "url(#ogsea)") + R(0, 0, W, Q * PX, "#8a8f98") + R(0, Q * PX - 4, W, 4, "#6b7078");
      for (var b = 4; b < 116; b += 12) g += C(b * PX, Q * PX - 10, 5, "#3b4450");
      [B1, B2].forEach(function (bb) { g += X.boat((bb[0] + bb[1]) / 2 * PX, (Q + 1.8) * PX, 90, (bb[1] - bb[0] - 1) * PX * 0.95, "#cfd6de", "#33465a").replace('scale(', 'scale('); });
      g += R(33 * PX, Q * PX, (74 - 33) * PX, 3.6 * PX, "#35d07f", 0).replace("/>", ' opacity="0.15"/>') + T(53.5 * PX, (Q + 2.4) * PX, "posto libero", 12, "#8ff0b8", "middle", 800);
      g += X.boat(S.x * PX, S.y * PX, S.hd, LB * PX, "#f5f7fa", "#33465a") + P("M" + S.x * PX + " " + S.y * PX + " L" + (S.x * PX - Math.sin(S.hd * RAD) * LB * PX * 0.5) + " " + (S.y * PX + Math.cos(S.hd * RAD) * LB * PX * 0.5), "none", "none", 0);
      var stern = [S.x - Math.sin(S.hd * RAD) * LB / 2, S.y + Math.cos(S.hd * RAD) * LB / 2], rdA = (S.hd + 180 - s.rud) * RAD;
      g += P("M" + stern[0] * PX + " " + stern[1] * PX + " L" + (stern[0] * PX + Math.sin(rdA) * 10) + " " + (stern[1] * PX - Math.cos(rdA) * 10), "none", O, 3);
      if (S.th !== 0) for (var i = 0; i < 5; i++) { var q = (t * 2 + i / 5) % 1, dir = S.th > 0 ? 1 : -1; g += C((stern[0] - Math.sin(S.hd * RAD) * q * 6 * dir) * PX, (stern[1] + Math.cos(S.hd * RAD) * q * 6 * dir) * PX, 2 + q * 4, "#fff").replace("/>", ' opacity="' + (0.6 - q * 0.6) + '"/>'); }
      if (+s.wind) for (i = 0; i < 3; i++) g += arrow(560 + i * 40, +s.wind > 0 ? 300 : 120, 560 + i * 40, +s.wind > 0 ? 260 : 160, "#cfe3f2", 2.4);
      var kn = S.u / 0.514;
      g += R(W - 190, H - 70, 178, 58, "rgba(10,24,38,0.85)", 10) + T(W - 178, H - 46, "Velocità " + num(Math.abs(kn)) + " kn" + (kn < -0.05 ? " indietro" : ""), 13, Math.abs(kn) > 1.6 ? "#ffb4ae" : "#fff", "start", 800) + T(W - 178, H - 24, "Motore: " + (S.th > 0 ? "avanti" : S.th < 0 ? "indietro" : "folle"), 12.5, K, "start", 700);
      g += R(12, H - 52, 460, 40, "rgba(10,24,38,0.85)", 10) + block(24, H - 28, msg, 70, 12.5, S.done === "ok" ? "#8ff0b8" : S.done ? "#ffb4ae" : K, 700);
      h.svg(W, H, g, "Simulatore di ormeggio");
    });
    h.animate(function (time, dt) {
      t = time; if (S.done) { h.update(); return; }
      var s = h.state, th = S.th, thrust = th > 0 ? 0.32 : th < 0 ? -0.22 : 0, wind = +s.wind;
      S.time += dt;
      S.u += (thrust - 0.35 * S.u * Math.abs(S.u) - 0.06 * S.u) * dt;
      var flow = S.u + (th > 0 ? 0.6 : 0), rt = s.rud / 35 * 16 * flow + (th < 0 ? 5 : 0);
      S.r += (rt - S.r) * Math.min(1, dt * 1.6); S.hd = norm(S.hd + S.r * dt);
      S.x += S.u * Math.sin(S.hd * RAD) * dt; S.y -= S.u * Math.cos(S.hd * RAD) * dt; S.y -= wind * 0.18 * dt;
      var cs = corners(S.x, S.y, S.hd), sp = Math.abs(S.u);
      var hitQuay = cs.some(function (p) { return p[1] < Q; }), hitBoat = cs.some(function (p) { return p[1] < Q + 3.6 && ((p[0] > B1[0] && p[0] < B1[1] - 1) || (p[0] > B2[0] + 1 && p[0] < B2[1])); });
      if (hitBoat) { S.done = "x"; msg = "Urto con una barca ormeggiata a " + num(sp / 0.514) + " nodi. Più piano, e prepara i parabordi."; }
      else if (hitQuay) { if (sp > 0.35) { S.done = "x"; msg = "Urto con la banchina a " + num(sp / 0.514) + " nodi: troppo veloce. Ricomincia."; } else { S.y += 0.05; S.u *= 0.5; } }
      var along = Math.abs(Math.sin(S.hd * RAD)) > 0.95, inBerth = S.x > 33 + LB / 2 - 1 && S.x < 74 - LB / 2 + 1, close = S.y < Q + BB / 2 + 1.1;
      if (!S.done && along && inBerth && close && sp < 0.12 && S.th === 0) { S.done = "ok"; best = best == null ? S.time : Math.min(best, S.time); msg = "Ormeggiato in " + Math.round(S.time) + " secondi" + (best < S.time ? " (record " + Math.round(best) + ")" : "") + ". Ora le cime: prua, poppa e spring."; }
      if (S.x < -5 || S.x > 122 || S.y > 60) { S.done = "x"; msg = "Sei uscito dalla zona. Ricomincia."; }
      h.update();
    });
  };

  // ================================================================ sailing round the buoys
  D.giroboa = function (h) {
    var S, t = 0, trail = [], best = null;
    function reset() { S = { x: 350, y: 270, hd: 45, v: 2, tacks: 0, gybes: 0, rounded: false, done: false, time: 0, side: 1, msg: "Gira intorno alla boa gialla, in alto, lasciandola a sinistra, e torna tra le due boe in basso." }; trail = []; }
    reset();
    h.slider("rud", "Timone", -20, 20, 1, 0, function (v) { return v === 0 ? "al centro" : v > 0 ? "a dritta " + v : "a sinistra " + -v; });
    h.button("Timone al centro", function () { h.state.rud = 0; var i = h.el.querySelector('input[type=range]'); i.value = 0; i.dispatchEvent(new Event("input")); });
    h.button("Ricomincia", reset);
    h.caption("Il vento arriva dall'alto. Governa con il timone: le vele si regolano da sole. Per salire verso la boa devi bordeggiare, perché nell'angolo morto la barca si ferma. Ogni passaggio della prua nel vento è una virata, della poppa un'abbattuta.");
    function polar(a) { a = Math.abs(a); return a < 38 ? 0 : a < 50 ? (a - 38) / 12 * 4.6 : a < 100 ? 4.6 + (a - 50) / 50 * 1.6 : 6.2 - (a - 100) / 80 * 1.8; }
    function rel(hd) { var a = norm(hd); return a > 180 ? a - 360 : a; }
    h.onDraw(function (s) {
      var W = 700, H = 340, g = "<defs>" + A.grad("gbsea", [[0, "#1d4f7a"], [1, "#0d2b47"]]) + "</defs>" + R(0, 0, W, H, "url(#gbsea)") + A.waves(0, W, 0, H, t, "day", true);
      for (var i = 0; i < 4; i++) g += arrow(40 + i * 30, 20, 40 + i * 30, 54, "#cfe3f2", 2.4);
      g += T(85, 72, "vento", 11, "#cfe3f2", "middle", 700);
      g += C(350, 50, 9, "#ffd24a", "#8a6d12", 2) + T(366, 46, "boa", 12, "#ffe9a8", "start", 800) + C(300, 300, 7, O) + C(400, 300, 7, O) + T(350, 286, "arrivo", 11, "#ffd6b0", "middle", 800);
      if (trail.length > 1) g += P("M" + trail.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"), "none", "#fff", 1.2, ' opacity="0.45" stroke-dasharray="3 4"');
      var a = rel(S.hd), boom = (a >= 0 ? -1 : 1) * clamp(Math.abs(a) * 0.5, 8, 80);
      g += X.boat(S.x, S.y, S.hd, 34, "#f5f7fa", "#33465a") + P("M" + S.x + " " + S.y + " L" + (S.x + Math.sin((S.hd + 180 + boom) * RAD) * 18) + " " + (S.y - Math.cos((S.hd + 180 + boom) * RAD) * 18), "none", "#fff", 2.6);
      var name = Math.abs(a) < 38 ? "angolo morto" : Math.abs(a) < 55 ? "bolina" : Math.abs(a) < 80 ? "bolina larga" : Math.abs(a) < 100 ? "traverso" : Math.abs(a) < 135 ? "lasco" : Math.abs(a) < 165 ? "gran lasco" : "poppa";
      g += R(W - 210, 14, 196, 104, "rgba(10,24,38,0.85)", 12) + T(W - 196, 40, name + (Math.abs(a) >= 38 && Math.abs(a) < 175 ? (a > 0 ? ", mure a sinistra" : ", mure a dritta") : ""), 12.5, Math.abs(a) < 38 ? "#ffb4ae" : "#fff", "start", 800) + T(W - 196, 66, num(S.v) + " kn", 18, "#fff", "start", 800) + T(W - 196, 92, "virate " + S.tacks + " · abbattute " + S.gybes, 12, K, "start", 700) + T(W - 196, 110, "tempo " + Math.round(S.time) + " s", 11, DIM, "start");
      g += R(12, H - 46, 470, 34, "rgba(10,24,38,0.85)", 10) + T(24, H - 24, S.msg, 12.5, S.done ? "#8ff0b8" : K, "start", 700);
      h.svg(W, H, g, "Simulatore di vela: giro di boa");
    });
    h.animate(function (time, dt) {
      t = time; if (S.done) { h.update(); return; }
      var s = h.state, before = rel(S.hd);
      S.time += dt;
      S.hd = norm(S.hd + s.rud * (0.6 + S.v * 0.45) * dt);
      var after = rel(S.hd);
      if (before * after < 0 && Math.abs(before) < 90) S.tacks++;
      if (before * after < 0 && Math.abs(before) > 90) S.gybes++;
      var target = polar(after); S.v += (target - S.v) * Math.min(1, dt * (target < S.v ? 0.9 : 0.5));
      S.x += S.v * Math.sin(S.hd * RAD) * dt * 6; S.y -= S.v * Math.cos(S.hd * RAD) * dt * 6;
      S.x = clamp(S.x, 10, 690); S.y = clamp(S.y, 10, 330);
      if (!trail.length || Math.hypot(trail[trail.length - 1][0] - S.x, trail[trail.length - 1][1] - S.y) > 6) trail.push([S.x, S.y]);
      if (trail.length > 400) trail.shift();
      if (Math.abs(after) < 38 && S.v < 0.4) S.msg = "Sei nell'angolo morto: le vele sbattono e la barca è ferma. Poggia per ripartire.";
      if (!S.rounded && S.y < 50 && S.x > 350) { S.rounded = true; S.msg = "Boa girata! Ora torna giù tra le due boe arancioni."; }
      if (S.rounded && S.y > 300 && S.x > 300 && S.x < 400) { S.done = true; best = best == null ? S.time : Math.min(best, S.time); S.msg = "Arrivato in " + Math.round(S.time) + " s con " + S.tacks + " virate e " + S.gybes + " abbattute." + (best < S.time ? " Record " + Math.round(best) + " s." : ""); }
      h.update();
    });
  };
})();
