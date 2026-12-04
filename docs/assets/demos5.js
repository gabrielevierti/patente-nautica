/* patentenautica: interactive demos, part five. Exam path, costs, spaced repetition, engine cooling, fault finding,
   abandoning ship, heavy seas, planing, knots. */
(function () {
  "use strict";
  var X = window.PN_demos, D = X.D, A = window.PN_art, K = X.K, O = X.O, DIM = X.DIM, GREEN = X.GREEN, RED = X.RED, YELLOW = X.YELLOW, BLUE = X.BLUE, LINE = X.LINE, RAD = X.RAD;
  var clamp = X.clamp, num = X.num, arrow = X.arrow;
  var P = A.P, R = A.R, C = A.C, T = A.T, G = A.g, I = A.I;
  function lines(text, max) {
    var out = [""];
    String(text).split(" ").forEach(function (w) { if ((out[out.length - 1] + " " + w).trim().length > max) out.push(w); else out[out.length - 1] = (out[out.length - 1] + " " + w).trim(); });
    return out;
  }
  function block(x, y, text, max, size, color, weight, anchor) { return lines(text, max).map(function (l, i) { return T(x, y + i * size * 1.32, l, size, color || K, anchor || "start", weight); }).join(""); }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
  function along(pts, q) {                                  // a point at fraction q of a polyline
    var L = [], tot = 0, i;
    for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
    var d = clamp(q, 0, 1) * tot;
    for (i = 0; i < L.length; i++) { if (d <= L[i]) { var f = d / (L[i] || 1); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } d -= L[i]; }
    return pts[pts.length - 1];
  }
  function poly(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }

  // ================================================================ the road to the licence
  var STOPS = {
    medico: ["firstaid", "Visita medica", "Un medico abilitato (medico legale dell'ASL, medico militare, della Motorizzazione o dell'autorità marittima) rilascia il certificato: vista, udito, idoneità psicofisica. Costa di solito da 30 a 50 euro."],
    domanda: ["doc", "Domanda d'esame", "Si presenta con il certificato, due fotografie, le marche da bollo e i versamenti dei diritti. Entro 12 miglia: Capitaneria o Motorizzazione. Senza limiti: solo Capitaneria. La domanda vale sei mesi."],
    ore: ["anchor", "5 ore di manovra", "Le fai con una scuola nautica, che ti rilascia l'attestato. Servono anche a chi si presenta da privatista: è l'unica parte che si paga oltre ai diritti."],
    attesa: ["clock", "Almeno 30 giorni", "Tra la domanda e l'esame passano almeno trenta giorni. È il tempo giusto per finire il percorso di questo sito."],
    c12: ["dividers", "Quiz di carteggio", "Cinque domande su un tratto della carta 5/D: distanza, ora di arrivo, carburante, coordinate. 20 minuti, almeno 4 risposte giuste. È la prima prova: se non la superi le altre non si fanno."],
    csl: ["dividers", "Prova di carteggio", "Quattro problemi sulla carta 5/D o 42/D: stima, punto nave, correnti, prora bussola. 60 minuti, almeno 3 giusti. È la prima prova."],
    base: ["check", "Quiz base", "Venti domande, tre risposte ciascuna. 30 minuti, al massimo 4 errori. Copre scafo, motore, sicurezza, manovre, Colreg, meteo, navigazione, normativa."],
    vela: ["flag", "Quiz di vela", "Cinque domande sulla vela. 15 minuti, al massimo 1 errore."],
    pmot: ["ring", "Prova pratica a motore", "Su una barca di almeno 5,90 metri: controlli, disormeggio, condotta, uomo a mare, ancoraggio, ormeggio, domande su dotazioni e nodi."],
    pvel: ["harness", "Prova pratica a vela", "Su una barca a vela di almeno 9 metri: issare le vele, andature, virata, abbattuta, uomo a mare a vela, terzaroli."],
    ok: ["licence", "Patente", "Superate tutte le prove, la patente arriva dopo qualche settimana e vale dieci anni."]
  };
  var ROUTES = [["Entro 12 miglia, motore", ["medico", "domanda", "ore", "attesa", "c12", "base", "pmot", "ok"]], ["Entro 12 miglia, vela e motore", ["medico", "domanda", "ore", "attesa", "c12", "base", "vela", "pmot", "pvel", "ok"]],
    ["Senza limiti, motore", ["medico", "domanda", "ore", "attesa", "csl", "base", "pmot", "ok"]], ["Senza limiti, vela e motore", ["medico", "domanda", "ore", "attesa", "csl", "base", "vela", "pmot", "pvel", "ok"]]];
  D.percorsoesame = function (h) {
    var sel = 0, q = 0, hold = 0, t = 0;
    h.select("r", "Che patente vuoi", ROUTES.map(function (r, i) { return [i, r[0]]; }), "0");
    h.button("Tappa precedente", function () { sel = Math.max(0, sel - 1); hold = 6; });
    h.button("Tappa successiva", function () { sel = Math.min(ROUTES[+h.state.r][1].length - 1, sel + 1); hold = 6; });
    h.caption("La strada dalla visita medica alla patente, tappa per tappa. La barca avanza da sola; tocca una tappa per leggerla con calma. Il giorno dell'esame le prove si fanno in quest'ordine.");
    h.drag(function (x, y, ph) { if (ph !== "down") return; var r = ROUTES[+h.state.r][1], best = -1, bd = 1e9; r.forEach(function (k, i) { var p = spot(i, r.length), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = i; } }); if (bd < 46) { sel = best; hold = 8; } }, "pan-y");
    function spot(i, n) { var u = i / (n - 1); return [52 + u * 596, 150 + (i % 2 ? -34 : 34) * (Number.isInteger(i) ? 1 : 0)]; }
    var last = null;
    h.onDraw(function (s) {
      var r = ROUTES[+s.r][1], n = r.length, W = 700, H = 330;
      if (last !== s.r) { last = s.r; sel = 0; q = 0; }
      var g = A.scene(W, 260, 40, "day", t, { nosun: true }), pts = [];
      for (var k = 0; k < n; k++) pts.push(spot(k, n));
      g += P(poly(pts), "none", "#ffffff", 3, ' stroke-dasharray="2 8" opacity="0.8"');
      r.forEach(function (key, i) {
        var p = spot(i, n), st = STOPS[key], on = i === sel, past = i < sel;
        g += C(p[0], p[1], on ? 30 : 24, on ? "#fff7ea" : past ? "#d8f3e3" : "#e9f1fb", on ? O : "#33465a", on ? 3 : 1.4) + G(p[0], p[1], on ? 0.62 : 0.5, 0, I[st[0]]());
        g += T(p[0], p[1] + (i % 2 ? -40 : 48), st[1], on ? 13 : 11.5, on ? "#fff" : "#e8f1fa", "middle", on ? 800 : 650);
      });
      var p0 = spot(Math.max(0, sel - 1), n), p1 = spot(sel, n), e = ease(q), bp = [p0[0] + (p1[0] - p0[0]) * e, p0[1] + (p1[1] - p0[1]) * e];
      g += A.motorboat(bp[0], bp[1] - 30, 0.32, {});
      var st = STOPS[r[sel]];
      g += R(0, 260, W, 70, "#0c1b2b") + T(20, 284, "TAPPA " + (sel + 1) + " DI " + n + " · " + st[1].toUpperCase(), 12, O, "start", 800) + block(20, 304, st[2], 104, 12.5, K);
      h.svg(W, H, g, "Le tappe per arrivare alla patente");
      h.readout("");
    });
    h.animate(function (time, dt) {
      t = time; q = Math.min(1, q + dt * 1.5);
      if (hold > 0) hold -= dt; else { hold = 3.6; var n = ROUTES[+h.state.r][1].length; sel = (sel + 1) % n; q = 0; }
      h.update();
    });
  };

  // ================================================================ what it costs
  D.costi = function (h) {
    h.slider("corso", "Corso completo in una scuola", 400, 1600, 50, 850, function (v) { return v + " €"; });
    h.slider("ore", "Le 5 ore di manovra", 100, 500, 10, 250, function (v) { return v + " €"; });
    h.slider("barca", "Barca della scuola per l'esame", 0, 250, 10, 100, function (v) { return v + " €"; });
    h.slider("med", "Visita medica", 25, 80, 5, 40, function (v) { return v + " €"; });
    h.check("vela", "Anche la vela", false);
    h.caption("Quanto costa la patente, con la scuola e da privatista. Le tariffe delle scuole cambiano molto da città a città: sposta i cursori sui prezzi che trovi tu. Diritti e bolli sono uguali per tutti.");
    var grow = 0, t = 0;
    h.onDraw(function (s) {
      var W = 700, H = 320, stato = 66 + 3 * 16, mat = 45, vela = s.vela ? 1 : 0;
      var school = [["Corso", s.corso + vela * 250, "#3b77c4"], ["Diritti e bolli", stato, "#8c96a1"], ["Visita medica", s.med, "#3a9a6c"], ["Materiale", mat, "#b77d00"]];
      var self = [["5 ore di manovra", s.ore + vela * 200, O], ["Barca per l'esame", s.barca + vela * 100, "#d9483b"], ["Diritti e bolli", stato, "#8c96a1"], ["Visita medica", s.med, "#3a9a6c"], ["Materiale", mat, "#b77d00"]];
      function sum(a) { return a.reduce(function (z, c) { return z + c[1]; }, 0); }
      var a = sum(school), b = sum(self), mx = Math.max(a, b) * 1.08, g = R(0, 0, W, H, "#0a1826");
      function bar(y, items, title, icon, tot) {
        var x = 200, full = 440, o = T(24, y + 20, title, 15, "#fff", "start", 800) + G(170, y + 18, 0.6, 0, icon), acc = 0;
        items.forEach(function (it) { var w = it[1] / mx * full * ease(grow); o += R(x + acc, y, Math.max(0, w - 2), 36, it[2], 6); if (w > 62) o += T(x + acc + w / 2, y + 23, it[0].split(" ")[0], 10.5, "#fff", "middle", 700); acc += w; });
        return o + T(x + acc + 10, y + 24, Math.round(tot * ease(grow)) + " €", 17, "#fff", "start", 800);
      }
      g += bar(40, school, "Con la scuola", I.doc(), a) + bar(120, self, "Da privatista", I.licence(), b);
      var save = a - b;
      g += R(24, 196, W - 48, 64, save > 0 ? "#103a28" : "#3d1a12", 14, save > 0 ? GREEN : O, 2) + T(50, 236, save > 0 ? "Risparmi circa " + Math.round(save) + " €" : "In questo caso la scuola conviene", 22, save > 0 ? "#8ff0b8" : "#ffb48a", "start", 800);
      g += G(620, 228, 0.9, Math.sin(t * 3) * 6, I.ring());
      var legend = [["Corso", "#3b77c4"], ["Manovra", O], ["Barca", "#d9483b"], ["Diritti", "#8c96a1"], ["Medico", "#3a9a6c"], ["Materiale", "#b77d00"]];
      legend.forEach(function (l, i) { g += R(26 + i * 112, 286, 14, 14, l[1], 3) + T(46 + i * 112, 298, l[0], 12, K, "start"); });
      h.svg(W, H, g, "Costi della patente con la scuola e da privatista");
      h.readout("Diritti e bolli: 66 € di diritti più tre marche da 16 €. Materiale: carta 5/D, squadrette, compasso. Da privatista paghi la scuola solo per le 5 ore obbligatorie" + (s.vela ? " (più quelle a vela)" : "") + " e, di solito, per la barca il giorno della prova pratica. La teoria la studi qui.");
    });
    h.animate(function (time, dt) { t = time; grow = Math.min(1, grow + dt * 0.9); h.update(); });
  };

  // ================================================================ spaced repetition
  D.ripetizione = function (h) {
    var DAYS = [1, 3, 7, 14, 21];
    DAYS.forEach(function (d, i) { h.check("r" + d, "Ripasso al giorno " + d, i < 3); });
    h.check("cram", "Ripasso tutto la sera prima", false);
    h.caption("Quanto ti resta in testa di una lezione nei trenta giorni prima dell'esame. Ogni ripasso fatto al momento giusto rende il ricordo più stabile e la curva più piatta. Le flashcard del sito ti propongono i ripassi proprio così.");
    var cur = 0;
    function curve(s) {
      var reviews = DAYS.filter(function (d) { return s["r" + d]; }); if (s.cram) reviews.push(29);
      var out = [], S = 1.4, last = 0, k = 0;
      for (var d = 0; d <= 30; d += 0.1) {
        if (k < reviews.length && d >= reviews[k]) { S *= 2.4; last = reviews[k]; k++; }
        out.push([d, Math.exp(-(d - last) / S)]);
      }
      return { pts: out, reviews: reviews };
    }
    h.onDraw(function (s) {
      var W = 700, H = 320, L = 70, Rr = 660, Tt = 40, B = 250, c = curve(s), g = R(0, 0, W, H, "#0a1826");
      function X_(d) { return L + d / 30 * (Rr - L); } function Y_(r) { return B - r * (B - Tt); }
      for (var p = 0; p <= 1; p += 0.25) g += P("M" + L + " " + Y_(p) + " L" + Rr + " " + Y_(p), "none", LINE, 1) + T(L - 10, Y_(p) + 4, Math.round(p * 100) + "%", 11, DIM, "end");
      [0, 7, 14, 21, 30].forEach(function (d) { g += T(X_(d), B + 20, d === 30 ? "esame" : "giorno " + d, 11, d === 30 ? O : DIM, "middle", d === 30 ? 800 : 500); });
      var vis = c.pts.filter(function (q) { return q[0] <= cur; });
      if (vis.length > 1) {
        g += P(poly(vis.map(function (q) { return [X_(q[0]), Y_(q[1])]; })) + " L" + X_(vis[vis.length - 1][0]) + " " + B + " L" + L + " " + B + "Z", "#1f9d55", null, 0, ' opacity="0.18"');
        g += P(poly(vis.map(function (q) { return [X_(q[0]), Y_(q[1])]; })), "none", GREEN, 3);
      }
      c.reviews.forEach(function (d) { g += P("M" + X_(d) + " " + Tt + " L" + X_(d) + " " + B, "none", O, 1.2, ' stroke-dasharray="4 4"') + G(X_(d), Tt - 14, 0.45, 0, I.book(d === 29 ? "#a33b32" : "#1d4f7a")); });
      var end = c.pts[c.pts.length - 1][1], now = vis.length ? vis[vis.length - 1] : [0, 1];
      g += C(X_(now[0]), Y_(now[1]), 6, "#fff");
      g += R(470, 270, 210, 40, end > 0.6 ? "#103a28" : "#3d1a12", 10, end > 0.6 ? GREEN : O, 1.6) + T(575, 296, "all'esame ricordi il " + Math.round(end * 100) + "%", 14, end > 0.6 ? "#8ff0b8" : "#ffb48a", "middle", 800);
      h.svg(W, H, g, "Curva dell'oblio e ripassi");
      h.readout(c.reviews.length === 0 ? "Senza ripassi, dopo un mese resta poco o niente." : s.cram && c.reviews.length === 1 ? "Il ripasso la sera prima aiuta per il giorno dopo, ma quello che sai non è stabile: basta l'agitazione dell'esame a farlo sparire." : "Ogni ripasso riporta il ricordo in alto e lo fa scendere più lentamente. Tre o quattro ripassi ben distanziati valgono più di dieci ore di fila.");
    });
    h.animate(function (time, dt) { cur = cur >= 31 ? 0 : cur + dt * 6; if (cur > 30) cur = 31; h.update(); });
  };

  // ================================================================ the cooling circuit
  D.circuito = function (h) {
    h.check("presa", "Presa a mare chiusa", false);
    h.check("filtro", "Filtro pieno di alghe", false);
    h.check("girante", "Girante rotta", false);
    h.check("termo", "Termostato bloccato", false);
    h.button("Rimetti tutto a posto", function () { ["presa", "filtro", "girante", "termo"].forEach(function (k) { h.state[k] = false; }); h.el.querySelectorAll(".lm-check input").forEach(function (i) { i.checked = false; }); });
    h.caption("Il raffreddamento indiretto di un entrobordo. L'acqua di mare entra dalla presa, passa nel filtro, la girante la spinge nello scambiatore, dove porta via il calore del liquido del motore, poi esce con lo scarico. Prova a rompere qualcosa e guarda il termometro.");
    var temp = 78, t = 0, ph1 = 0, ph2 = 0;
    var SEA = [[90, 300], [90, 230], [160, 230], [250, 230], [250, 120], [330, 120], [470, 120], [560, 120], [600, 200], [680, 260]], LOOP = [[350, 150], [470, 150], [470, 250], [350, 250], [350, 150]];
    h.onDraw(function (s) {
      var flow = s.presa || s.girante ? 0 : s.filtro ? 0.3 : 1, inner = s.termo ? 0.05 : 1, W = 700, H = 330, g = "";
      g += "<defs>" + A.grad("cbg", [[0, "#0e1d2d"], [1, "#09131e"]]) + "</defs>" + R(0, 0, W, H, "url(#cbg)") + R(0, 276, W, 54, "#1d4f7a") + A.waves(0, W, 276, 330, t, "day") + T(16, 270, "linea di galleggiamento", 10.5, DIM, "start");
      g += P("M30 276 L670 276 L640 320 L60 320Z", "none", "#5b6e82", 2, ' opacity="0.6"');
      g += P(poly(SEA), "none", "#1f4f78", 12) + P(poly(SEA), "none", flow ? "#3f9bd8" : "#2a3d50", 6);
      g += P(poly(LOOP), "none", "#4a2a18", 12) + P(poly(LOOP), "none", temp > 95 ? "#ff5a5f" : "#e08a3a", 6);
      for (var i = 0; i < 18; i++) { var p = along(SEA, (i / 18 + ph1) % 1); if (flow) g += C(p[0], p[1], 3, "#d8f0ff"); }
      for (i = 0; i < 10; i++) { p = along(LOOP, (i / 10 + ph2) % 1); g += C(p[0], p[1], 3, "#ffe0c2"); }
      g += R(330, 140, 160, 120, "#5b6470", 10, "#2b2f36", 2) + T(410, 200, "MOTORE", 15, "#e6ebf0", "middle", 800) + T(410, 220, Math.round(temp) + " °C", 14, temp > 95 ? "#ffb4ae" : "#cfe3f2", "middle", 700);
      g += R(300, 96, 200, 48, "#2c5a7a", 8, "#0f2a44", 2) + T(400, 126, "SCAMBIATORE", 12, "#e6ebf0", "middle", 800);
      g += R(468, 210, 26, 26, s.termo ? "#a33b32" : "#3a9a6c", 5) + T(481, 254, "termostato", 10, K, "middle");
      g += C(90, 296, 12, s.presa ? "#a33b32" : "#3a9a6c", "#0b1622", 2) + P(s.presa ? "M80 296 L100 296" : "M90 286 L90 306", "none", "#fff", 3) + T(90, 324, "presa a mare", 11, K, "middle", 700);
      g += R(140, 206, 40, 48, "#cfe3f2", 8, "#6b7785", 2).replace("/>", ' opacity="0.75"/>') + (s.filtro ? P("M146 246 q6 -16 12 -2 q6 -18 12 0 q4 -10 6 2", "none", "#3a8a3a", 3) : "") + T(160, 200, "filtro", 11, K, "middle", 700);
      g += C(250, 230, 22, "#3b4450", "#0b1622", 2);
      for (var v = 0; v < 6; v++) { var a = v * 60 + ph1 * 3600 * (flow > 0 ? 1 : 0.2); g += P("M250 230 L" + (250 + 18 * Math.cos(a * RAD)).toFixed(1) + " " + (230 + 18 * Math.sin(a * RAD)).toFixed(1), "none", s.girante && v % 2 ? "#3b4450" : "#e0b052", 3); }
      g += T(250, 270, "pompa e girante", 11, K, "middle", 700) + T(600, 150, "gomito di scarico", 11, K, "start", 700);
      if (flow > 0) for (i = 0; i < 5; i++) { var q = (t * 1.5 + i / 5) % 1; g += C(680 + q * 18, 262 + q * 30, 3 + q * 3, "#d8f0ff").replace("/>", ' opacity="' + (1 - q) * flow + '"/>'); }
      else g += A.smoke(684, 258, 0.6, t, "#c9d1da");
      g += A.gauge(610, 50, 34, (temp - 40) / 90, "", [[0, 0.5, "#6db7ff"], [0.5, 0.62, "#35d07f"], [0.62, 1, "#ff5a5f"]]) + T(610, 98, "temperatura", 11, K, "middle", 700);
      if (temp > 95 && Math.floor(t * 3) % 2) g += R(20, 20, 250, 40, "#a33b32", 10) + T(145, 46, "ALLARME TEMPERATURA", 15, "#fff", "middle", 800);
      h.svg(W, H, g, "Circuito di raffreddamento del motore");
      h.readout(flow === 1 && inner === 1 ? "Tutto funziona: dallo scarico esce acqua insieme ai gas, il motore sta intorno agli 80 °C." :
        s.presa ? "<b>Presa a mare chiusa.</b> L'acqua non entra, la girante gira a secco e si distrugge in pochi secondi. Lo scarico diventa secco e fuma. Si ferma il motore, si apre la presa e si controlla la girante." :
        s.girante ? "<b>Girante rotta.</b> La pompa non spinge più acqua: niente acqua allo scarico, temperatura in salita. Si ferma il motore e si cambia la girante; i pezzi persi vanno cercati nello scambiatore." :
        s.filtro ? "<b>Filtro intasato.</b> Passa poca acqua: lo scarico butta meno acqua e la temperatura sale piano. Si ferma il motore, si chiude la presa, si pulisce il filtro." :
        "<b>Termostato bloccato chiuso.</b> L'acqua di mare circola, ma il liquido del motore non arriva allo scambiatore: il motore scalda anche se dallo scarico esce acqua.");
    });
    h.animate(function (time, dt) {
      var s = h.state, flow = s.presa || s.girante ? 0 : s.filtro ? 0.3 : 1, inner = s.termo ? 0.05 : 1, target = 78 + (1 - Math.min(flow, inner)) * 55;
      t = time; temp += (target - temp) * Math.min(1, dt * 0.35); ph1 = (ph1 + dt * 0.12 * flow) % 1; ph2 = (ph2 + dt * 0.25 * inner) % 1; h.update();
    });
  };

  // ================================================================ fault finding
  var PARTS = { batt: [70, 250, "Batteria e staccabatteria"], mot: [210, 230, "Motorino di avviamento"], tank: [70, 110, "Serbatoio e sfiato"], fil: [190, 110, "Filtro separatore"], inj: [330, 80, "Pompa e iniettori"], air: [450, 70, "Filtro dell'aria"],
    sea: [250, 300, "Presa a mare"], gir: [330, 270, "Girante"], exch: [470, 150, "Scambiatore"], belt: [520, 250, "Cinghia e alternatore"], oil: [400, 250, "Olio motore"], gear: [600, 200, "Invertitore"], prop: [670, 270, "Elica"], leva: [600, 90, "Leva in folle"] };
  var FAULTS = [
    ["Il motorino non gira", ["leva", "batt", "mot"], ["La leva è in folle? Molti motori non partono con la marcia inserita.", "Staccabatteria acceso, morsetti stretti e puliti, batteria carica.", "Se si sente solo un clic, la batteria è scarica o il motorino è bloccato."]],
    ["Il motorino gira ma il motore non parte", ["tank", "fil", "inj"], ["C'è carburante? Il rubinetto è aperto? Lo sfiato del serbatoio è libero?", "Filtro separatore: acqua nella coppetta o filtro sporco.", "Nel diesel, se si è rimasti a secco, c'è aria nel circuito: va spurgato."]],
    ["Parte e si spegne dopo poco", ["tank", "fil", "air"], ["Lo sfiato del serbatoio è chiuso e crea il vuoto: apri il tappo e prova.", "Filtro del carburante intasato o con acqua.", "Filtro dell'aria ostruito: il motore soffoca."]],
    ["Allarme temperatura", ["sea", "gir", "exch", "belt"], ["Esce acqua dallo scarico? Se no, ferma subito il motore.", "Presa a mare aperta e filtro dell'acqua pulito.", "Girante: si controlla e si sostituisce.", "Cinghia della pompa rotta o lenta."]],
    ["Fumo nero", ["air", "inj", "prop"], ["Filtro dell'aria sporco: entra poca aria.", "Iniettori che gocciolano o pompa da regolare.", "Motore sovraccarico: elica sporca, carena incrostata, troppo peso."]],
    ["Fumo bianco a motore caldo", ["exch", "inj"], ["Acqua nei cilindri: guarnizione o scambiatore. Controlla l'olio: se è lattiginoso, il motore va fermato.", "Combustione incompleta, iniettori difettosi."]],
    ["Vibrazioni forti e perdita di giri", ["prop", "gear"], ["Una cima o un sacchetto nell'elica, o una pala piegata: folle, spegni, controlla.", "Giunto o invertitore danneggiati."]],
    ["Spia dell'olio accesa", ["oil", "belt"], ["Ferma subito il motore e controlla il livello con l'astina.", "Se il livello è giusto può essere il sensore, ma non rischiare: senza pressione il motore si distrugge."]]
  ];
  D.diagnosi = function (h) {
    h.select("f", "Che cosa succede", FAULTS.map(function (f, i) { return [i, f[0]]; }), "0");
    h.caption("Un motore che non va ha quasi sempre una causa semplice. Scegli il sintomo: si illuminano i punti da controllare, nell'ordine in cui conviene farlo.");
    var t = 0;
    h.onDraw(function (s) {
      var f = FAULTS[+s.f], W = 700, H = 330, g = "<defs>" + A.grad("dgbg", [[0, "#13202e"], [1, "#0a121c"]]) + "</defs>" + R(0, 0, W, H, "url(#dgbg)");
      g += P("M20 220 Q20 320 120 320 L620 320 Q690 310 690 230", "none", "#33465a", 3) + T(30, 30, "VANO MOTORE", 12, DIM, "start", 800);
      g += R(300, 110, 220, 120, "#4a525c", 14, "#2b2f36", 2) + R(320, 90, 180, 26, "#5b6470", 6) + [0, 1, 2, 3].map(function (i) { return C(345 + i * 44, 103, 6, "#2b2f36"); }).join("") + T(410, 180, "motore", 14, "#cfd6de", "middle", 800);
      g += P("M520 200 L600 200 L670 270", "none", "#7c8794", 6) + P("M90 110 L190 110 L330 80", "none", "#b77d00", 3) + P("M250 300 L330 270 L470 150", "none", "#3f9bd8", 3) + P("M70 250 L210 230", "none", "#d9483b", 3);
      Object.keys(PARTS).forEach(function (k) {
        var p = PARTS[k], idx = f[1].indexOf(k), on = idx >= 0, pulse = on ? 4 + Math.sin(t * 5 - idx) * 3 : 0;
        if (on) g += C(p[0], p[1], 20 + pulse, O).replace("/>", ' opacity="0.25"/>');
        g += C(p[0], p[1], 14, on ? O : "#26384b", on ? "#fff" : "#3c5670", 2) + T(p[0], p[1] + 5, on ? String(idx + 1) : "", 13, "#0b1622", "middle", 800);
        g += T(p[0], p[1] + (p[1] > 200 && p[1] < 265 ? 32 : -22), p[2], 10.5, on ? "#ffe0c8" : "#8aa0b6", "middle", on ? 750 : 500);
      });
      h.svg(W, H, g, "Dove cercare il guasto");
      h.readout("<b>" + f[0] + ".</b><br>" + f[2].map(function (c, i) { return (i + 1) + ". " + c; }).join("<br>"));
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ abandoning ship, step by step
  var ABB = [
    ["MAYDAY e giubbotti", "Prima di tutto si chiama soccorso e tutti indossano il giubbotto. Si prendono EPIRB, VHF portatile, sacca di emergenza, acqua."],
    ["La cima va legata a bordo", "La cima che esce dal contenitore della zattera si lega a un punto robusto della barca. È lei che, tirata, apre la bombola."],
    ["Lancio sottovento", "La zattera si butta chiusa, dal lato sottovento, dove la barca fa da riparo e il vento non la porta sotto lo scafo."],
    ["Strappo: si gonfia", "Si tira la cima fino in fondo con un colpo deciso. In meno di un minuto la zattera è gonfia; la si avvicina tirando la cima."],
    ["Si sale asciutti", "Si passa dalla barca alla zattera senza bagnarsi, se si può. Prima i più pesanti, che la tengono stabile. Mai saltarci sopra dall'alto."],
    ["Si taglia la cima", "Quando tutti sono a bordo si taglia la cima con il coltello della zattera e ci si allontana dalla barca, che affondando può trascinarla."],
    ["Ancora galleggiante e attesa", "Si fila l'ancora galleggiante, si chiude la tenda, si accende l'EPIRB, si razionano acqua e viveri. Fuochi e razzi solo quando i soccorsi sono in vista."]
  ];
  D.zattera = function (h) {
    var st = 0, ts = 0, t = 0;
    h.button("Indietro", function () { st = Math.max(0, st - 1); ts = 0; });
    h.button("Avanti", function () { st = Math.min(ABB.length - 1, st + 1); ts = 0; });
    h.button("Da capo", function () { st = 0; ts = 0; });
    h.caption("Abbandonare la barca è l'ultima scelta: finché galleggia, la barca è il posto più sicuro. Quando non si può fare altro, la sequenza è questa.");
    h.onDraw(function () {
      var W = 700, H = 320, HY = 150, p = ease(ts / 2.2), b = Math.sin(t * 1.8) * 2, tilt = 6 + st * 2.2, g = A.scene(W, 250, HY, "storm", t);
      var bx = 470, by = 210 + st * 4;
      g += A.motorboat(bx, by + b, 1.6, { rot: tilt, outboard: false });
      if (st === 0) g += A.person(450, 154 + b, 0.9, { vest: p > 0.3, wave: true }) + A.person(486, 156 + b, 0.85, { vest: p > 0.6 }) + [1, 2, 3].map(function (i) { var q = (t * 0.7 + i / 3) % 1; return P("M" + (520 + q * 60) + " " + (110 - q * 20) + " q14 18 0 36", "none", O, 2.6, ' opacity="' + (1 - q) + '"'); }).join("");
      var cx = st === 1 ? 420 : st === 2 ? 420 - p * 180 : 240, cy = st === 1 ? 160 + b : st === 2 ? 160 - Math.sin(p * Math.PI) * 60 + p * 40 : 205;
      if (st >= 1 && st <= 2) g += R(cx - 22, cy - 14, 44, 28, "#f4f1e6", 10, "#6b7785", 2) + T(cx, cy + 4, "ZATTERA", 8, "#33465a", "middle", 800);
      if (st >= 1 && st < 5) g += P("M" + (bx - 40) + " " + (by - 30 + b) + " Q" + ((bx - 40 + cx) / 2) + " " + (Math.max(cy, by) + 20) + " " + cx + " " + cy, "none", "#e6dcc6", 1.6);
      if (st >= 3) {
        var inf = st === 3 ? ease(p * 1.4) : 1, rx = st >= 5 ? 240 - (st === 5 ? p : 1) * 110 : 240, ry = 206 + Math.sin(t * 2.2) * 3;
        g += G(rx, ry, 0.2 + inf * 2.1, 0, I.raft());
        if (st === 4) g += A.person(rx - 10 + p * 0, ry - 30, 0.7, { vest: true }) + A.person(rx + 26, ry - 28 - (1 - p) * 30, 0.7, { vest: true });
        if (st >= 5) g += C(rx - 20, ry - 20, 6, "#f2c9a0") + C(rx + 10, ry - 22, 6, "#f2c9a0") + C(rx + 34, ry - 20, 6, "#f2c9a0");
        if (st === 5) g += G(rx + 70, ry - 10, 0.6, 0, I.knife());
        if (st === 6) g += P("M" + (rx - 60) + " " + ry + " L" + (rx - 140) + " " + (ry + 12), "none", "#e6dcc6", 1.4) + P("M" + (rx - 140) + " " + (ry + 4) + " L" + (rx - 160) + " " + (ry + 12) + " L" + (rx - 140) + " " + (ry + 20) + "Z", O) + G(rx + 50, ry - 34, 0.6, 0, I.epirb()) + T(rx - 150, ry + 38, "ancora galleggiante", 11, "#fff", "middle", 700);
      }
      g += R(0, 250, W, 70, "#0c1b2b") + T(20, 274, "PASSO " + (st + 1) + " DI " + ABB.length + " · " + ABB[st][0].toUpperCase(), 12, O, "start", 800) + block(20, 294, ABB[st][1], 104, 12.5, K);
      [0, 1, 2, 3, 4, 5, 6].forEach(function (i) { g += C(560 + i * 18, 270, 5, i <= st ? O : "#2a4560"); });
      h.svg(W, H, g, "Abbandono della barca e uso della zattera");
      h.readout("");
    });
    h.animate(function (time, dt) { t = time; ts += dt; if (ts > 6) { st = (st + 1) % ABB.length; ts = 0; } h.update(); });
  };

  // ================================================================ taking the sea from different angles
  D.mareformato = function (h) {
    h.slider("a", "Angolo tra prua e onde", 0, 180, 5, 35, function (v) { return v === 0 ? "di prua" : v < 60 ? v + "° · al mascone" : v < 120 ? v + "° · al traverso" : v < 180 ? v + "° · al giardinetto" : "di poppa"; });
    h.slider("v", "Velocità", 2, 28, 1, 8, function (v) { return v + " kn"; });
    h.select("hw", "Onde", [["1", "1 metro"], ["2.5", "2,5 metri"], ["4", "4 metri"]], "2.5");
    h.caption("Una barca a motore in mare formato. Le onde arrivano dall'alto. Cambia l'angolo con cui le prendi e la velocità: a destra vedi come rolla e beccheggia, e che cosa rischi.");
    var t = 0;
    h.onDraw(function (s) {
      var W = 700, H = 330, hw = +s.hw, a = s.a * RAD, cw = 6 + hw * 2.2, roll = Math.abs(Math.sin(a)) * hw * 7, pitch = Math.max(0, Math.cos(a)) * hw * 2.2 * (1 + s.v / 10) + Math.max(0, -Math.cos(a)) * hw;
      var slam = Math.cos(a) > 0.5 && s.v > 6 + 12 / hw, broach = s.a > 130 && Math.abs(s.v - cw) < 4, beam = s.a > 60 && s.a < 120 && hw >= 2.5;
      var g = "<defs>" + A.grad("mfsea", [[0, "#1d4f7a"], [1, "#0d2b47"]]) + "</defs>" + R(0, 0, 380, H, "url(#mfsea)");
      for (var i = -1; i < 9; i++) { var y = ((i * 44 + t * cw * 6) % 396) - 22; g += P("M0 " + y + " Q95 " + (y - 8) + " 190 " + y + " T380 " + y, "none", "#cfe7f6", 2 + hw * 0.4, ' opacity="0.55"'); }
      g += arrow(30, 20, 30, 60, "#fff", 3) + T(30, 76, "onde", 11, "#fff", "middle", 700);
      g += X.boat(190, 170, s.a, 90, "#f5f7fa", "#33465a") + P("M" + (190 + Math.sin(s.a * RAD) * 52) + " " + (170 - Math.cos(s.a * RAD) * 52) + " L" + (190 + Math.sin(s.a * RAD) * 80) + " " + (170 - Math.cos(s.a * RAD) * 80), "none", "#fff", 2, ' stroke-dasharray="3 4"');
      var rr = Math.sin(t * 2.4) * roll, pp = Math.sin(t * 2.4 + 1) * pitch;
      g += R(380, 0, 320, H, "#0c1b2b") + T(400, 26, "ROLLIO", 11, DIM, "start", 800) + T(560, 26, "BECCHEGGIO", 11, DIM, "start", 800);
      g += R(390, 34, 150, 100, "#1d4f7a", 8) + G(465, 104, 1, rr, P("M-34 -8 L34 -8 L26 14 L-26 14Z", "#f5f7fa", "#33465a", 1.2) + R(-12, -26, 24, 18, "#e4e9ef", 3)) + T(465, 150, Math.round(roll) + "°", 15, roll > 18 ? "#ffb4ae" : "#fff", "middle", 800);
      g += R(550, 34, 140, 100, "#1d4f7a", 8) + A.motorboat(620, 100, 0.55, { rot: pp });
      g += T(620, 150, Math.round(pitch) + "°", 15, pitch > 12 ? "#ffb4ae" : "#fff", "middle", 800);
      var risk = slam ? ["Sbatte sulle onde", "A questa velocità la prua salta e ricade: scafo, motore e persone prendono colpi violenti. Riduci."] :
        broach ? ["Rischio di traversarsi", "Stai andando alla stessa velocità delle onde: la poppa viene sollevata e la barca può girarsi di traverso e ingavonarsi. Cambia velocità."] :
        beam ? ["Rollio pericoloso", "Di traverso a onde alte la barca rolla molto e un'onda frangente può rovesciarla. Prendi le onde al mascone."] :
        s.a >= 20 && s.a <= 50 && s.v <= 12 ? ["Andatura giusta", "Al mascone, a velocità moderata: la barca sale sull'onda e ne scende di lato, senza sbattere. È così che si prende il mare formato."] :
        ["Si può fare meglio", "Prova a prendere le onde a 30–45° dalla prua, con la velocità che basta per governare."];
      var good = risk[0] === "Andatura giusta";
      g += R(392, 170, 296, 140, good ? "#103a28" : "#3d1a12", 12, good ? GREEN : O, 2) + T(410, 198, risk[0], 17, good ? "#8ff0b8" : "#ffb48a", "start", 800) + block(410, 222, risk[1], 42, 12.5, K);
      h.svg(W, H, g, "Barca in mare formato");
      h.readout("Le onde da " + hw.toString().replace(".", ",") + " metri qui viaggiano a circa " + Math.round(cw) + " nodi.");
    });
    h.animate(function (time) { t = time; h.update(); });
  };

  // ================================================================ from displacement to planing
  D.planata = function (h) {
    h.slider("g", "Manetta", 0, 100, 1, 30, function (v) { return v + "%"; });
    h.slider("tr", "Trim del piede", -2, 2, 1, 0, function (v) { return v < 0 ? "verso lo scafo (" + v + ")" : v > 0 ? "verso fuori (+" + v + ")" : "neutro"; });
    h.select("w", "Peso a bordo", [["c", "Ben distribuito"], ["p", "Tutto a poppa"], ["f", "Tutto a prua"]], "c");
    h.caption("Una barca planante che accelera. A bassa velocità sposta l'acqua; poi si impenna nella fase di transizione; infine si solleva e scivola sull'acqua. Il grafico mostra quanti litri consumi per ogni miglio.");
    var t = 0, sp = 0;
    function speedOf(gv) { return gv < 30 ? gv / 30 * 7 : gv < 55 ? 7 + (gv - 30) / 25 * 9 : 16 + (gv - 55) / 45 * 16; }
    function trimOf(v, s) { var base = v < 6 ? v * 0.4 : v < 15 ? 2.4 + Math.sin((v - 6) / 9 * Math.PI) * 9 : 4 - (v - 15) * 0.05; if (v > 15) base += s.tr * 1.6; return base + (s.w === "p" ? 3 : s.w === "f" ? -2 : 0); }
    h.onDraw(function (s) {
      var W = 700, H = 320, v = sp, ang = trimOf(v, s), HY = 170, lift = v > 15 ? Math.min(10, (v - 15) * 1.2) : 0, g = A.scene(W, H, HY, "day", t * (1 + v / 6), { nosun: true });
      g += A.motorboat(300, HY + 10 - lift, 1.7, { rot: -ang, wake: v > 3, people: true });
      if (v > 3) g += P("M190 " + (HY + 4) + " Q120 " + (HY - 4 - v * 0.6) + " 20 " + (HY + 6), "none", "#ffffff", 2 + v * 0.18, ' opacity="0.7"');
      var phase = v < 7 ? "Dislocamento" : v < 15 ? "Transizione: la prua si impenna" : "Planata";
      g += R(16, 16, 250, 62, "rgba(10,24,38,0.78)", 12) + T(30, 42, phase, 15, "#fff", "start", 800) + T(30, 64, num(v) + " nodi · assetto " + num(ang) + "°", 13, "#cfe3f2", "start", 650);
      var gx = 450, gy = 24, gw = 230, gh = 110;
      g += R(gx - 10, gy - 8, gw + 20, gh + 34, "rgba(10,24,38,0.82)", 12) + T(gx, gy + 8, "litri per miglio", 11, DIM, "start", 800);
      var pts = [];
      for (var q = 2; q <= 32; q += 0.5) { var lpm = (q < 7 ? 1.2 + q * 0.08 : q < 15 ? 1.8 + Math.sin((q - 7) / 8 * Math.PI) * 2.4 + (q - 7) * 0.12 : 2.6 + (q - 15) * 0.04); pts.push([gx + (q - 2) / 30 * gw, gy + gh - lpm / 5 * (gh - 20)]); }
      g += P(poly(pts), "none", O, 2.5);
      var cur = pts[Math.round(clamp((v - 2) / 0.5, 0, pts.length - 1))];
      g += C(cur[0], cur[1], 5, "#fff") + T(gx, gy + gh + 18, "2 kn", 10, DIM, "start") + T(gx + gw, gy + gh + 18, "32 kn", 10, DIM, "end");
      h.svg(W, H, g, "Dalla navigazione in dislocamento alla planata");
      h.readout(v < 7 ? "In dislocamento la barca sposta l'acqua e consuma poco, ma non può superare la sua velocità critica." :
        v < 15 ? "È la fase peggiore: prua alta, visuale coperta, consumi al massimo, onda grande. Non si resta qui: o si rallenta o si accelera fino alla planata." + (s.w === "p" ? " Con tutto il peso a poppa la prua si alza ancora di più: sposta le persone in avanti." : "") :
        "In planata lo scafo scivola sull'acqua e consuma meno per miglio. " + (s.tr > 0 ? "Trim verso fuori: prua alta, più velocità con mare calmo, ma la barca può saltellare." : s.tr < 0 ? "Trim verso lo scafo: prua bassa, utile con mare formato, ma la barca è più dura e consuma di più." : "Trim neutro.") + (s.w === "f" ? " Con il peso tutto a prua la barca diventa nervosa e può piantare la prua nell'onda." : ""));
    });
    h.animate(function (time, dt) { t = time; sp += (speedOf(h.state.g) - sp) * Math.min(1, dt * 0.8); h.update(); });
  };

  // ================================================================ which knot
  var KN = ["Gassa d'amante", "Nodo parlato", "Nodo di bitta", "Nodo di bozza", "Nodo piano", "Nodo Savoia"];
  var KQ = [
    ["Vuoi un anello fisso da buttare su una bitta della banchina.", 0, "bitta", "La gassa d'amante fa un anello che non si stringe e si scioglie anche dopo aver lavorato."],
    ["Devi appendere un parabordo alla draglia, all'altezza giusta.", 1, "fender", "Il parlato si fa in un attimo e si regola facilmente."],
    ["Devi dare volta alla cima di ormeggio su una galloccia.", 2, "cleat", "Un giro, due otto e un mezzo collo rovesciato: il nodo di bitta."],
    ["La scotta è incattivita sul winch e devi toglierle il carico per liberarla.", 3, "winch", "Il nodo di bozza morde sulla cima tesa e ne prende il carico."],
    ["Devi legare i matafioni dei terzaroli sopra la randa.", 4, "reef", "Il nodo piano unisce due capi dello stesso diametro e si scioglie tirando un capo."],
    ["Non vuoi che la scotta sfili dal bozzello.", 5, "block", "Il Savoia è il nodo d'arresto a forma di otto."]
  ];
  function kpic(kind, t) {
    var g = R(0, 0, 700, 200, "#0f2233"), rope = "#e6dcc6";
    if (kind === "bitta") g += R(0, 140, 700, 60, "#8a8f98") + R(320, 90, 40, 52, "#3b4450", 6) + R(310, 84, 60, 14, "#4a525c", 7) + P("M340 100 C 300 104 300 130 340 132 C 380 130 380 104 340 100 M320 128 Q240 170 120 120", "none", rope, 5);
    if (kind === "fender") g += P("M80 60 L620 60", "none", "#9aa6b3", 3) + R(316, 100, 44, 90, "#3b77c4", 22) + P("M338 60 L338 100", "none", rope, 4) + C(338, 62, 8, "none", rope, 4);
    if (kind === "cleat") g += R(0, 140, 700, 60, "#8a8f98") + P("M270 132 Q300 110 350 112 Q400 110 430 132 L420 140 L280 140Z", "#4a525c") + P("M200 170 Q260 140 300 128", "none", rope, 5);
    if (kind === "winch") g += C(350, 110, 46, "#9aa6b3", "#5b6470", 3) + C(350, 110, 30, "#c9d1da") + P("M120 170 L310 140", "none", rope, 5) + P("M390 90 L600 40", "none", rope, 5) + T(350, 186, "il carico tira da sinistra", 12, DIM);
    if (kind === "reef") g += P("M100 150 L600 150", "none", "#c9d1da", 10) + P("M110 100 Q350 130 590 100 L590 146 L110 146Z", "#fbfaf5") + [200, 300, 400, 500].map(function (x) { return P("M" + x + " 106 L" + x + " 160", "none", rope, 3); }).join("");
    if (kind === "block") g += C(300, 90, 28, "#4a525c", "#2b2f36", 3) + C(300, 90, 12, "#9aa6b3") + P("M120 90 L300 62 M300 118 L300 170", "none", rope, 5) + C(300, 176, 8, "none", "#ff5a5f", 3) + T(380, 180, "qui finisce la scotta", 12, DIM, "start");
    return g;
  }
  D.qualenodo = function (h) {
    var n = -1, score = 0, done = 0;
    function next() {
      n = (n + 1) % KQ.length;
      var q = KQ[n], opts = [q[1]];
      while (opts.length < 3) { var r = Math.floor(Math.random() * KN.length); if (opts.indexOf(r) < 0) opts.push(r); }
      opts.sort(function () { return Math.random() - 0.5; });
      h.readout("Quale nodo usi?");
      h.opts(opts.map(function (i) { return KN[i]; }), opts.indexOf(q[1]), function (ok) { done++; if (ok) score++; h.readout((ok ? '<span class="ok">Giusto.</span> ' : '<span class="bad">No: ' + KN[q[1]] + ".</span> ") + q[3] + " (" + score + " su " + done + ")"); });
    }
    h.button("Altra situazione", next);
    h.caption("Sei situazioni di bordo, sei nodi. Prima di imparare a farli, impara quando servono.");
    next();
    h.onDraw(function () { var q = KQ[n]; h.svg(700, 240, kpic(q[2]) + R(0, 200, 700, 40, "#0c1b2b") + T(20, 226, q[0], 15, "#fff", "start", 700), "Situazione: quale nodo"); });
  };
})();
