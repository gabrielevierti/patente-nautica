/* patentenautica: illustrated figures, part four. Rules, environment, authorities, sailing and the practical test. */
(function () {
  "use strict";
  var FG = window.PN_figs, F = FG.F, note = FG.note, wrap = FG.wrap, A = window.PN_art, X = window.PN_demos;
  var P = A.P, R = A.R, C = A.C, T = A.T, G = A.g, I = A.I, O = "#fe8b3c", K = "#dfe6ee", DIM = "#7f93a8", GREEN = "#35d07f", RED = "#ff5a5f", BLUE = "#6db7ff", YELLOW = "#ffd24a", LINE = "#1f3550", BG = "#0a1826", RAD = Math.PI / 180;
  var arrow = X.arrow, boat = X.boat, vec = X.vec;
  function panel(x, y, w, h, title) { return R(x, y, w, h, "#0f2233", 12, LINE, 1.2) + (title ? T(x + w / 2, y + 24, title, 13.5, "#fff", "middle", 800) : ""); }

  // ---------------------------------------------------------------- 10 rules
  F.categoriece = function () {
    var g = R(0, 0, 760, 300, BG), cats = [["A", "oltre forza 8", "onde oltre 4 m", "storm", 4], ["B", "fino a forza 8", "fino a 4 m", "storm", 3], ["C", "fino a forza 6", "fino a 2 m", "day", 2], ["D", "fino a forza 4", "fino a 0,3 m", "day", 1]];
    cats.forEach(function (c, i) {
      var x = 10 + i * 187, id = A.id("cl"), w = 180;
      g += '<clipPath id="' + id + '"><rect x="' + x + '" y="10" width="' + w + '" height="200" rx="12"/></clipPath><g clip-path="url(#' + id + ')"><g transform="translate(' + x + ' 10)">' + A.scene(w, 200, 90, c[3], i, { nosun: true }) + "</g>";
      var pts = []; for (var k = 0; k <= w; k += 6) pts.push([x + k, 150 - Math.sin(k / (16 + c[4] * 6) * Math.PI) * c[4] * 7]);
      g += P("M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + " L" + (x + w) + " 210 L" + x + " 210Z", "#1d4f7a") + A.sailboat(x + w / 2, 150, 0.42, { heel: c[4] * 4 }) + "</g>";
      g += T(x + w / 2, 244, "Categoria " + c[0], 17, i === 2 ? O : "#fff", "middle", 800) + T(x + w / 2, 266, c[1], 12.5, K, "middle", 650) + T(x + w / 2, 286, c[2], 12.5, DIM, "middle");
    });
    return { w: 760, h: 300, svg: g, alt: "Le quattro categorie di progettazione CE", cap: "Le categorie di progettazione della marcatura CE. Dicono per quali condizioni di vento e di mare il costruttore ha progettato la barca. Sono un limite di sicurezza, non un obiettivo: una barca di categoria C con forza 6 è già al suo massimo." };
  };
  F.cartella = function () {
    var g = R(0, 0, 760, 330, BG), cols = [["Natante a vela, senza motore", ["card", "book"]], ["Natante a motore", ["card", "doc", "doc", "book"]], ["Imbarcazione", ["card", "doc", "doc", "book", "doc", "doc"]]], labs = { card: "identità", book: "manuale", doc: "" };
    var names = [["Identità", "Manuale"], ["Identità", "Potenza del motore", "Assicurazione", "Manuale"], ["Identità", "Potenza del motore", "Assicurazione", "Manuale", "Licenza di navigazione", "Certificato di sicurezza"]];
    cols.forEach(function (c, i) {
      var x = 12 + i * 250; g += panel(x, 12, 238, 306, c[0]);
      c[1].forEach(function (ic, j) { var y = 50 + j * 44; g += R(x + 12, y, 214, 38, "#fffdf6", 7, "#c9bfa4", 1) + G(x + 34, y + 19, 0.5, 0, ic === "book" ? I.book("#1d4f7a") : I[ic]()) + T(x + 58, y + 24, names[i][j], 12.5, "#33465a", "start", 750); });
    });
    g += T(380, 326, "In più, se serve: la patente; con un VHF fisso, la licenza dell'apparato e il certificato di radiotelefonista.", 11.5, DIM, "middle").replace('y="326"', 'y="314"');
    return { w: 760, h: 330, svg: g, alt: "I documenti di bordo per tipo di unità", cap: "I documenti da tenere a bordo, per tipo di unità. Il natante a motore porta il documento del motore e l'assicurazione; l'imbarcazione aggiunge licenza di navigazione e certificato di sicurezza. A chi conduce si chiede sempre un documento di identità." };
  };
  F.capienza = function () {
    var g = R(0, 0, 760, 260, BG), rows = [["fino a 3,50 m", 3], ["3,51 – 4,50 m", 4], ["4,51 – 6,00 m", 5], ["6,01 – 7,50 m", 6], ["7,51 – 8,50 m", 7], ["oltre 8,50 m", 9]];
    rows.forEach(function (r, i) {
      var y = 18 + i * 39; g += R(12, y, 736, 34, i % 2 ? "#0f2233" : "#13293d", 8) + T(28, y + 22, r[0], 13.5, "#fff", "start", 800);
      for (var k = 0; k < r[1]; k++) g += C(200 + k * 34, y + 11, 5.5, "#f2c9a0") + R(195 + k * 34, y + 16, 10, 12, O, 3);
      g += T(730, y + 23, r[1] + " persone", 13.5, O, "end", 800);
    });
    return { w: 760, h: 260, svg: g, alt: "Persone trasportabili sui natanti senza marcatura CE", cap: "Quante persone possono stare su un natante senza marcatura CE, secondo la lunghezza. Con la marcatura CE vale il numero della targhetta del costruttore; sulle imbarcazioni quello della licenza di navigazione." };
  };
  F.fasce = function () {
    var g = "<defs>" + A.grad("fsea", [[0, "#3f9bd0"], [1, "#0d2b47"]], 1, 0) + "</defs>" + R(0, 0, 760, 368, "url(#fsea)") + R(0, 0, 70, 368, "#d8c38a") + P("M0 0 L44 0 Q60 80 40 160 Q60 250 44 368 L0 368Z", "#6c8a72");
    var zones = [[70, 110, "#ffd24a", "200 m", "zona dei bagnanti: si entra solo nei corridoi"], [110, 190, "#fe8b3c", "1000 m", "velocità massima 10 nodi, in dislocamento"], [190, 300, "#35d07f", "1 miglio", "fin qui moto d'acqua, pattini, piccole derive"], [300, 470, "#6db7ff", "6 miglia", "fin qui senza patente, e i natanti senza marcatura CE"], [470, 740, "#c9a2ff", "12 miglia", "fin qui la patente entro 12 miglia e i natanti CE"]];
    zones.forEach(function (z, i) { g += R(z[0], 20, z[1] - z[0], 230, z[2], 0).replace("/>", ' opacity="0.13"/>') + P("M" + z[1] + " 20 L" + z[1] + " 250", "none", z[2], 2, ' stroke-dasharray="5 5"') + R(z[1] - 10 - z[3].length * 7, 28, z[3].length * 7 + 8, 17, "#0d2b47", 4) + T(z[1] - 6, 40, z[3], 12, z[2], "end", 800); });
    zones.forEach(function (z, i) { var y = 274 + i * 19, x = 90; g += R(x, y - 10, 10, 10, z[2], 2) + T(x + 16, y, z[3] + ": " + z[4], 11.5, K, "start", 650); });
    for (var x = 78; x < 108; x += 12) for (var y = 30; y < 250; y += 30) g += C(x + (y % 60 ? 4 : 0), y, 3, "#ff9d4a");
    g += P("M150 20 L150 250 M175 20 L175 250", "none", "#ffd24a", 1, ' opacity="0.5"');
    return { w: 760, h: 368, svg: g, alt: "Le fasce di distanza dalla costa", cap: "Le fasce dalla costa, non in scala. Le prime due, 200 metri e 1000 metri, le fissano le ordinanze locali e possono cambiare da posto a posto; le altre sono i limiti del Codice per le unità e per la patente." };
  };
  F.posidoniafig = function () {
    var g = "<defs>" + A.grad("uw", [[0, "#3f9bd0"], [1, "#0d3a57"]]) + "</defs>" + R(0, 0, 760, 330, "url(#uw)") + P("M0 270 Q200 250 380 262 Q560 274 760 256 L760 330 L0 330Z", "#d8c38a");
    for (var i = 0; i < 60; i++) { var x = 420 + i * 5.5, h = 50 + Math.sin(i * 1.7) * 18; g += P("M" + x + " 266 Q" + (x + 6) + " " + (266 - h / 2) + " " + (x + 2) + " " + (266 - h), "none", "#2f7f4a", 3.4); }
    g += A.motorboat(200, 30, 0.8, {}) + P("M200 34 Q190 160 170 250", "none", "#555", 2) + G(160, 262, 0.7, 0, I.anchor());
    g += A.motorboat(560, 30, 0.8, {}) + P("M560 34 Q570 140 600 236", "none", "#555", 2) + G(600, 230, 0.7, 30, I.anchor()) + P("M560 240 q20 -30 60 -10", "none", "#d9483b", 2.4, ' stroke-dasharray="4 3"');
    g += R(40, 290, 300, 30, "rgba(16,58,40,0.85)", 8) + T(190, 310, "sulla sabbia: tiene, nessun danno", 13, "#8ff0b8", "middle", 800) + R(420, 290, 320, 30, "rgba(61,26,18,0.85)", 8) + T(580, 310, "sulla posidonia: ara e la strappa", 13, "#ffb48a", "middle", 800);
    return { w: 760, h: 330, svg: g, alt: "Ancora sulla sabbia e sulla posidonia", cap: "La stessa ancora su due fondi. Sulla sabbia penetra e tiene; sulle praterie di posidonia scivola tra le foglie e, salpando o arando, strappa piante che crescono di pochi centimetri l'anno. Dall'alto la sabbia si vede come una macchia chiara." };
  };
  F.organigramma = function () {
    var g = R(0, 0, 760, 330, BG), lv = [["Comando generale", "Roma"], ["Direzioni marittime", "15 in Italia"], ["Capitanerie di porto", "compartimenti marittimi"], ["Uffici circondariali marittimi", "circondari"], ["Uffici locali e delegazioni di spiaggia", "sul territorio"]];
    lv.forEach(function (l, i) { var w = 240 + i * 90, x = 380 - w / 2, y = 16 + i * 58; g += R(x, y, w, 48, i === 2 ? "#3d2414" : "#13293d", 10, i === 2 ? O : "#2a4560", 1.6) + T(380, y + 22, l[0], 14, "#fff", "middle", 800) + T(380, y + 40, l[1], 11.5, DIM, "middle"); });
    g += G(70, 60, 0.9, 0, I.flag("#2f6fb0")) + G(690, 60, 0.9, 0, I.vhf()) + T(690, 110, "1530", 16, O, "middle", 800);
    return { w: 760, h: 330, svg: g, alt: "Organizzazione delle Capitanerie di porto", cap: "Il Corpo delle Capitanerie di porto – Guardia Costiera, dal comando centrale fino alle delegazioni di spiaggia. Le ordinanze locali le emanano i capi dei compartimenti e dei circondari. Per le emergenze il numero è il 1530." };
  };

  // ---------------------------------------------------------------- 11 sailing
  F.rosaandature = function () {
    var g = R(0, 0, 760, 424, BG), cx = 380, cy = 215, r = 150;
    g += X.sector(cx, cy, r + 20, -40, 40, "#ff5a5f", 0.18) + T(cx, cy - r + 44, "angolo morto", 13, "#ffb4ae", "middle", 800);
    for (var i = 0; i < 4; i++) g += arrow(cx - 30 + i * 20, 14, cx - 30 + i * 20, 40, BLUE, 2.4);
    var list = [[45, "bolina"], [65, "bolina larga"], [90, "traverso"], [120, "lasco"], [150, "gran lasco"], [180, "poppa"]];
    list.forEach(function (a) {
      [1, -1].forEach(function (sd) {
        var ang = a[0] * sd, p = vec(cx, cy, r, ang), q = vec(cx, cy, r + 34, ang), boom = sd > 0 ? -1 : 1, bAng = ang + 180 + boom * Math.min(80, a[0] * 0.5);
        g += boat(p[0], p[1], ang, 34, "#f5f7fa", "#33465a") + P("M" + p[0] + " " + p[1] + " L" + (p[0] + Math.sin(bAng * RAD) * 16).toFixed(1) + " " + (p[1] - Math.cos(bAng * RAD) * 16).toFixed(1), "none", O, 2.6);
        if (sd > 0 || a[0] === 180) g += T(q[0] + (a[0] === 180 ? 0 : 6), q[1] + 4, a[1], 12.5, "#fff", a[0] === 180 ? "middle" : "start", 750);
      });
    });
    g += T(cx + 210, cy + 170, "mure a sinistra", 12, DIM, "middle") + T(cx - 210, cy + 170, "mure a dritta", 12, DIM, "middle") + C(cx, cy, 4, DIM);
    return { w: 760, h: 424, svg: g, alt: "La rosa delle andature", cap: "Le andature, per ogni direzione della barca rispetto al vento che arriva dall'alto. A destra le barche hanno il vento da sinistra, quindi le mure a sinistra e il boma a dritta; a sinistra il contrario. Dentro l'angolo morto non si naviga." };
  };
  F.forzevela = function () {
    var g = R(0, 0, 760, 392, BG), o = [300, 210], hd = 45;
    for (var i = 0; i < 4; i++) g += arrow(150 + i * 26, 20, 150 + i * 26, 60, BLUE, 2.4);
    g += T(190, 80, "vento", 13, BLUE, "middle", 800);
    g += boat(o[0], o[1], hd, 130, "#f5f7fa", "#33465a");
    var mast = vec(o[0], o[1], 18, hd), clew = vec(mast[0], mast[1], 70, hd + 180 + 22);
    g += P("M" + mast[0] + " " + mast[1] + " Q" + ((mast[0] + clew[0]) / 2 + 14) + " " + ((mast[1] + clew[1]) / 2 - 4) + " " + clew[0] + " " + clew[1], "none", "#fbfaf5", 5);
    var c = [o[0] + 6, o[1] + 6], Ft = vec(c[0], c[1], 170, hd + 80), Fa = vec(c[0], c[1], 60, hd), Fl = vec(c[0], c[1], 160, hd + 90);
    g += arrow(c[0], c[1], Fl[0], Fl[1], O, 3) + arrow(c[0], c[1], Ft[0], Ft[1], YELLOW, 3.6) + arrow(c[0], c[1], Fa[0], Fa[1], GREEN, 3.6);
    g += T(Ft[0] + 10, Ft[1] - 6, "forza totale sulla vela", 13, YELLOW, "start", 800) + T(Fa[0] + 8, Fa[1] - 4, "spinta in avanti", 13, GREEN, "start", 800) + T(Fl[0] - 10, Fl[1] + 22, "spinta di lato", 13, O, "end", 800) + T(Fl[0] - 10, Fl[1] + 40, "sbandamento e scarroccio", 12, O, "end", 650);
    var k0 = vec(o[0], o[1], 46, hd + 180), k1 = vec(k0[0], k0[1], 80, hd + 270);
    g += arrow(k0[0], k0[1], k1[0], k1[1], "#9fc5e8", 3) + T(k1[0] - 8, k1[1] + 4, "la chiglia si oppone", 12.5, "#9fc5e8", "end", 800);
    g += R(500, 40, 240, 120, "#0f2233", 12, LINE, 1) + T(516, 68, "Di bolina", 14, "#fff", "start", 800) + T(516, 92, "la forza della vela è quasi", 12, K, "start") + T(516, 110, "tutta di lato: solo una piccola", 12, K, "start") + T(516, 128, "parte fa avanzare la barca.", 12, K, "start");
    return { w: 760, h: 392, svg: g, alt: "Le forze su una vela di bolina", cap: "Di bolina la vela lavora come un'ala: la forza che nasce è diretta quasi di lato. Solo una piccola parte spinge in avanti. La chiglia si oppone alla parte laterale; quello che resta fa camminare la barca, con un po' di scarroccio." };
  };
  F.viraabbatte = function () {
    var g = R(0, 0, 760, 340, BG);
    for (var i = 0; i < 6; i++) g += arrow(60 + i * 130, 14, 60 + i * 130, 40, BLUE, 2.2);
    g += panel(10, 50, 365, 280, "Virata: la prua passa nel vento") + panel(385, 50, 365, 280, "Abbattuta: la poppa passa nel vento");
    var v = [[110, 290, 45], [165, 235, 45], [205, 196, 0], [165, 157, 315], [110, 102, 315]];
    v.forEach(function (b, k) { g += boat(b[0], b[1], b[2], 30, k === 2 ? "#ffe0c8" : "#f5f7fa", "#33465a"); });
    g += P("M90 310 L196 204 Q205 196 196 188 L90 82", "none", O, 2, ' stroke-dasharray="5 5"') + T(220, 200, "la prua passa nel vento:", 12, "#ffb4ae", "start", 800) + T(220, 216, "le vele fileggiano", 12, "#ffb4ae", "start", 800);
    var a = [[460, 92, 135], [515, 147, 135], [560, 196, 180], [515, 245, 225], [460, 300, 225]];
    a.forEach(function (b, k) { g += boat(b[0], b[1], b[2], 30, k === 2 ? "#ffe0c8" : "#f5f7fa", "#33465a"); });
    g += P("M440 72 L552 186 Q562 196 552 206 L440 318", "none", O, 2, ' stroke-dasharray="5 5"') + T(585, 190, "la poppa passa nel vento:", 12, "#ffb4ae", "start", 800) + T(585, 206, "il boma attraversa", 12, "#ffb4ae", "start", 800) + T(585, 222, "il pozzetto", 12, "#ffb4ae", "start", 800);
    return { w: 760, h: 340, svg: g, alt: "Virata e abbattuta viste dall'alto", cap: "Due modi di cambiare mure. Nella virata si orza e la prua attraversa il vento: le vele fileggiano per qualche secondo e la barca rallenta. Nell'abbattuta si poggia e passa la poppa: il boma attraversa il pozzetto, perciò si cazza la randa al centro prima di farla." };
  };
  F.presaterzaroli = function () {
    var g = R(0, 0, 760, 320, BG), steps = ["Lasca la randa e il vang", "Cala la drizza fino al segno", "Aggancia la mura", "Tesa di nuovo la drizza", "Cazza la borosa", "Raccogli la tela con i matafioni"];
    steps.forEach(function (s, i) {
      var x = 10 + (i % 3) * 250, y = 10 + Math.floor(i / 3) * 155, h = 140, top = i < 1 ? 26 : 50, rr = i >= 5;
      g += panel(x, y, 240, h, "") + C(x + 22, y + 22, 13, O) + T(x + 22, y + 27, String(i + 1), 13, "#0b1622", "middle", 800) + T(x + 42, y + 27, s, 12.5, "#fff", "start", 750);
      g += R(x + 120, y + 40, 3, 92, "#c7cfd8") + P("M" + (x + 123) + " " + (y + top + 20) + " Q" + (x + 150) + " " + (y + 80) + " " + (x + 123) + " " + (y + 112) + " L" + (x + 60) + " " + (y + 112) + "Z", "#fbfaf5", "#8c96a1", 1) + R(x + 56, y + 112, 70, 5, "#44505c", 2);
      if (i >= 2) g += C(x + 122, y + 106, 4, O);
      if (i >= 4) g += C(x + 64, y + 106, 4, O) + P("M" + (x + 64) + " " + (y + 106) + " L" + (x + 56) + " " + (y + 114), "none", O, 2);
      if (rr) g += [74, 90, 106].map(function (q) { return P("M" + (x + q) + " " + (y + 104) + " L" + (x + q) + " " + (y + 120), "none", "#e6dcc6", 2); }).join("");
      if (i === 1 || i === 3) g += X.arrow(x + 180, y + (i === 1 ? 60 : 110), x + 180, y + (i === 1 ? 110 : 60), YELLOW, 2.4);
    });
    return { w: 760, h: 320, svg: g, alt: "Presa di una mano di terzaroli", cap: "La presa di una mano di terzaroli, in sei passi. Si fa di bolina larga, con la randa lascata, prima che il vento sia troppo forte. I matafioni servono solo a raccogliere la tela: il carico lo prendono mura e borosa." };
  };

  // ---------------------------------------------------------------- 12 practical test
  F.giornoesame = function () {
    var g = R(0, 0, 760, 280, BG), it = [["card", "Documento"], ["doc", "Convocazione"], ["chart", "Carta 5/D"], ["setsquare", "Squadrette"], ["dividers", "Compasso"], ["pencil", "Matita e gomma"], ["clock", "Orologio"], ["vest", "Scarpe e giacca"]];
    it.forEach(function (x, i) { g += A.tile(14 + (i % 4) * 186, 14 + Math.floor(i / 4) * 130, 176, 120, x[0], x[1], { size: 13 }); });
    return { w: 760, h: 280, svg: g, alt: "Che cosa portare il giorno dell'esame", cap: "La borsa del giorno dell'esame: documento, convocazione, la tua carta 5/D pulita, squadrette, compasso, matita, gomma, un orologio. Per la prova pratica scarpe che non scivolano e qualcosa per il vento." };
  };
})();
