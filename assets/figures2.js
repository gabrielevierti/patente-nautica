/* patentenautica: illustrated figures, part two. Licence and exam, hull and engine, safety, harbour. */
(function () {
  "use strict";
  var FG = window.PN_figs, F = FG.F, note = FG.note, wrap = FG.wrap, A = window.PN_art, X = window.PN_demos;
  var P = A.P, R = A.R, C = A.C, T = A.T, G = A.g, I = A.I, O = "#fe8b3c", K = "#dfe6ee", DIM = "#7f93a8", GREEN = "#35d07f", RED = "#ff5a5f", BLUE = "#6db7ff", LINE = "#1f3550", BG = "#0a1826";
  function card(x, y, w, h, title) { return R(x, y, w, h, "#0f2233", 12, LINE, 1.4) + (title ? T(x + 14, y + 24, title, 13.5, K, "start", 750) : ""); }
  function lab(x, y, s, anchor, color, size) { return T(x, y, s, size || 12, color || K, anchor || "middle", 650); }

  // ---------------------------------------------------------------- 01
  F.categorie = function () {
    var g = A.scene(760, 330, 150, "day", 0, { nosun: true }) + R(0, 250, 760, 80, BG);
    g += G(70, 214, 1.1, 0, I.jetski()) + A.motorboat(205, 214, 0.62, {}) + A.sailboat(380, 214, 0.62, {}) + A.motorboat(520, 216, 1.05, { outboard: false }) + A.ship(690, 214, 0.3);
    [[70, "moto d'acqua", "meno di 4 m"], [205, "natante", "fino a 10 m"], [380, "natante a vela", "fino a 10 m"], [520, "imbarcazione", "da 10 a 24 m"], [690, "nave da diporto", "oltre 24 m"]].forEach(function (c) { g += lab(c[0], 278, c[1], "middle", "#fff", 13) + lab(c[0], 298, c[2], "middle", O, 12); });
    g += P("M20 316 L740 316", "none", LINE, 2) + T(380, 326, "le unità da diporto si distinguono per la lunghezza dello scafo", 10.5, DIM);
    return { w: 760, h: 330, svg: g, alt: "Le unità da diporto per lunghezza", cap: "Moto d'acqua, natanti, imbarcazioni e navi da diporto. La lunghezza è quella dello scafo, senza le appendici come plancetta e pulpito. Le unità a remi sono sempre natanti." };
  };
  F.documentiesame = function () {
    var g = R(0, 0, 760, 300, BG), items = [["firstaid", "Certificato medico", "di idoneità"], ["card", "Due fotografie", "formato tessera"], ["doc", "Marche da bollo", "tre da 16 €"], ["doc", "Versamenti", "diritti d'esame"], ["card", "Documento", "e codice fiscale"], ["anchor", "Attestato", "5 ore di manovra"]];
    items.forEach(function (it, i) { var x = 20 + (i % 3) * 245, y = 20 + Math.floor(i / 3) * 135; g += card(x, y, 230, 120) + G(x + 56, y + 60, 1.15, 0, I[it[0]]()) + T(x + 108, y + 56, it[1], 15, "#fff", "start", 750) + T(x + 108, y + 78, it[2], 12.5, O, "start", 650); });
    return { w: 760, h: 300, svg: g, alt: "I documenti per la domanda d'esame", cap: "Che cosa serve per presentare la domanda d'esame. Gli importi dei versamenti e gli uffici a cui farli si trovano sul sito della Capitaneria o della Motorizzazione dove ti iscrivi: controllali prima di pagare." };
  };
  F.settimana = function () {
    var days = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"], plan = [["Teoria", "book", "#3b77c4"], ["Quiz", "check", "#3a9a6c"], ["Teoria", "book", "#3b77c4"], ["Carteggio", "dividers", O], ["Flashcard", "card", "#8c5bd6"], ["Esame simulato", "clock", "#d9483b"], ["Riposo", "sun", "#5b6470"]];
    var g = R(0, 0, 760, 250, BG);
    days.forEach(function (d, i) { var x = 14 + i * 106; g += card(x, 20, 98, 210) + T(x + 49, 46, d, 14, "#fff", "middle", 800) + R(x + 10, 60, 78, 6, plan[i][2], 3) + G(x + 49, 120, 0.9, 0, I[plan[i][1]](plan[i][2] === "#3b77c4" ? "#3b77c4" : undefined)) + T(x + 49, 184, plan[i][0], 12.5, K, "middle", 700) + T(x + 49, 204, i === 6 ? "" : i === 5 ? "45 minuti" : "45–60 min", 11, DIM); });
    return { w: 760, h: 250, svg: g, alt: "Una settimana tipo di studio", cap: "Una settimana tipo: poco ogni giorno, sempre alternando lettura, quiz e carteggio. Il sabato una simulazione d'esame completa, la domenica niente. Meglio quaranta minuti al giorno che sei ore la domenica." };
  };

  // ---------------------------------------------------------------- 02 hull
  F.archimede = function () {
    var g = R(0, 0, 760, 330, BG);
    function sect(cx, heel, ttl) {
      var o = R(cx - 170, 40, 340, 270, "#0f2233", 14, LINE, 1.2) + T(cx, 66, ttl, 14, "#fff", "middle", 800) + R(cx - 168, 180, 336, 128, "#1d4f7a", 0) + P("M" + (cx - 168) + " 180 L" + (cx + 168) + " 180", "none", "#cfe7f6", 2);
      var hull = P("M-80 -60 L80 -60 L74 10 Q40 46 0 50 Q-40 46 -74 10Z", "#f5f7fa", "#33465a", 2) + R(-6, 50, 12, 40, "#33465a") + R(-14, 88, 28, 12, "#33465a", 4);
      o += G(cx, 180, 1, heel, hull + C(0, -10, 6, "#ff5a5f") + T(14, -6, "G", 13, "#ff5a5f", "start", 800));
      var bx = cx + heel * 2.1, by = 200;
      o += C(bx, by, 6, BLUE) + T(bx + 12, by + 14, "B", 13, BLUE, "start", 800);
      var gx = cx + Math.sin(heel * Math.PI / 180) * 10, gy = 180 - Math.cos(heel * Math.PI / 180) * 10;
      o += X.arrow(gx, gy, gx, gy + 70, "#ff5a5f", 3) + X.arrow(bx, by, bx, by - 70, BLUE, 3);
      if (heel) o += P("M" + gx + " " + (gy + 40) + " L" + bx + " " + (gy + 40), "none", "#ffd24a", 3) + T((gx + bx) / 2, gy + 58, "braccio raddrizzante", 11, "#ffd24a", "middle", 700);
      return o;
    }
    g += sect(195, 0, "Dritta: peso e spinta allineati") + sect(565, 18, "Sbandata: la spinta la raddrizza");
    g += T(30, 322, "G baricentro, dove agisce il peso · B centro di carena, dove agisce la spinta di galleggiamento", 11, DIM, "start");
    return { w: 760, h: 330, svg: g, alt: "Baricentro, centro di carena e coppia raddrizzante", cap: "Quando la barca sbanda, la parte immersa cambia forma e il centro di carena B si sposta dal lato che affonda. Peso e spinta non sono più sulla stessa verticale e formano una coppia che riporta la barca dritta. Più il baricentro G è basso, più il braccio è lungo." };
  };

  // ---------------------------------------------------------------- 03 engine
  F.fuoribordo = function () {
    var g = R(0, 0, 760, 380, BG), cx = 300;
    g += P("M" + (cx - 70) + " 40 L" + (cx + 70) + " 40 Q" + (cx + 96) + " 40 " + (cx + 96) + " 70 L" + (cx + 90) + " 150 L" + (cx - 84) + " 150 L" + (cx - 90) + " 70 Q" + (cx - 90) + " 40 " + (cx - 70) + " 40Z", "#3b4450", "#11151a", 2);
    g += R(cx - 60, 60, 110, 70, "#5b6470", 8) + [0, 1].map(function (i) { return R(cx - 50 + i * 50, 74, 36, 44, "#2b2f36", 4); }).join("") + C(cx + 70, 90, 14, "#2b2f36");
    g += R(cx - 30, 150, 50, 150, "#2b2f36", 6, "#11151a", 2) + P("M" + (cx - 40) + " 300 L" + (cx + 40) + " 300 L" + (cx + 30) + " 330 L" + (cx - 34) + " 330Z", "#2b2f36") + P("M" + (cx + 28) + " 310 l26 -24 l0 48z", "#9aa6b3") + P("M" + (cx + 28) + " 314 l-20 -30 l0 48z", "#9aa6b3");
    g += R(cx - 22, 170, 6, 120, "#c9a26b") + R(cx + 6, 170, 6, 120, "#7c8794") + R(cx - 34, 240, 10, 8, "#6db7ff") + R(cx - 100, 120, 70, 14, "#7c8794", 3) + R(cx - 100, 104, 18, 60, "#7c8794", 3);
    g += P("M0 260 L760 260", "none", "#6db7ff", 1.5, ' stroke-dasharray="6 6"') + T(10, 254, "acqua", 11, BLUE, "start");
    g += note(cx - 10, 96, 520, 60, "Testata e cilindri", "il motore vero e proprio") + note(cx + 70, 90, 520, 104, "Volano e avviamento", "a strappo o elettrico") + note(cx - 19, 200, 520, 160, "Albero di trasmissione", "porta il moto all'elica") + note(cx + 9, 220, 520, 204, "Tubo dell'acqua e scarico", "nel gambo") + note(cx - 29, 244, 520, 248, "Presa dell'acqua", "sul piede, sotto l'acqua") + note(cx + 40, 310, 520, 300, "Piede con ingranaggi ed elica", "lo scarico esce dal mozzo") + note(cx - 92, 128, 40, 60, "Staffa e trim", "", "start");
    return { w: 760, h: 380, svg: g, alt: "Spaccato di un motore fuoribordo", cap: "Un fuoribordo dentro: in alto il motore, nel gambo l'albero che porta il moto agli ingranaggi del piede, il tubo dell'acqua di raffreddamento e lo scarico, che esce dal mozzo dell'elica. La presa dell'acqua è sul piede: se il motore è troppo alto e la presa esce dall'acqua, il motore scalda." };
  };
  F.ricambi = function () {
    var g = R(0, 0, 760, 320, BG), it = [["wrench", "Chiavi e cacciaviti"], ["gear", "Girante di ricambio"], ["fuel", "Filtri del carburante"], ["rope", "Cinghia"], ["battery", "Fusibili e cavetti"], ["doc", "Manuale del motore"], ["pump", "Olio e imbuto"], ["knife", "Nastro e fascette"], ["torch", "Torcia"], ["anchor", "Tappi conici"]];
    I.gear = function () { var o = C(0, 0, 20, "#2b2f36"); for (var a = 0; a < 360; a += 40) o += '<g transform="rotate(' + a + ')">' + R(-3, -26, 6, 14, "#e0b052", 2) + "</g>"; return o + C(0, 0, 6, "#9aa6b3"); };
    it.forEach(function (x, i) { g += A.tile(14 + (i % 5) * 148, 16 + Math.floor(i / 5) * 150, 138, 140, x[0], x[1], { size: 12 }); });
    return { w: 760, h: 320, svg: g, alt: "La cassetta dei ricambi di bordo", cap: "La cassetta che risolve la maggior parte delle avarie: chiavi, girante, filtri, cinghia, fusibili, olio, nastro americano, fascette, una torcia e i tappi conici per le prese a mare. E il manuale del motore, che dice dove si trova ogni cosa." };
  };
  F.consumi = function () {
    var g = R(0, 0, 760, 330, BG), L = 80, Rr = 700, Tt = 40, B = 270, pts1 = [], pts2 = [];
    function X_(v) { return L + (v - 0) / 32 * (Rr - L); }
    for (var v = 2; v <= 32; v += 0.5) { var lh = 2 + Math.pow(v / 32, 2.2) * 60 + (v > 8 && v < 16 ? Math.sin((v - 8) / 8 * Math.PI) * 8 : 0), lpm = lh / v; pts1.push([X_(v), B - lh / 70 * (B - Tt)]); pts2.push([X_(v), B - lpm / 6 * (B - Tt)]); }
    for (var y = 0; y <= 4; y++) g += P("M" + L + " " + (B - y * (B - Tt) / 4) + " L" + Rr + " " + (B - y * (B - Tt) / 4), "none", LINE, 1);
    [0, 8, 16, 24, 32].forEach(function (v) { g += T(X_(v), B + 20, v + " kn", 11, DIM); });
    g += R(X_(20), Tt, X_(27) - X_(20), B - Tt, "#1f9d55", 0).replace("/>", ' opacity="0.14"/>') + T((X_(20) + X_(27)) / 2, Tt + 18, "crociera economica", 12, GREEN, "middle", 750);
    g += R(X_(8), Tt, X_(15) - X_(8), B - Tt, "#ff5a5f", 0).replace("/>", ' opacity="0.1"/>') + T((X_(8) + X_(15)) / 2, Tt + 18, "transizione", 12, "#ffb4ae", "middle", 750);
    g += P("M" + pts1.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"), "none", O, 3) + P("M" + pts2.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"), "none", BLUE, 3);
    g += R(90, 312, 14, 4, O) + T(110, 318, "litri all'ora", 12, K, "start") + R(230, 312, 14, 4, BLUE) + T(250, 318, "litri per miglio (scala diversa)", 12, K, "start");
    return { w: 760, h: 330, svg: g, alt: "Consumi di una barca planante al variare della velocità", cap: "Una barca planante tipo. I litri all'ora crescono sempre con la velocità; i litri per miglio, che sono quelli che contano per arrivare, hanno un massimo nella transizione e un minimo in planata a velocità di crociera. Ogni barca ha la sua curva: si ricava dal manuale o provando." };
  };

  // ---------------------------------------------------------------- 04 safety
  F.giubbotto = function () {
    var g = R(0, 0, 760, 360, BG);
    g += G(250, 190, 4.2, 0, I.vest());
    g += C(196, 110, 9, "#ffcf3a", "#8a6d12", 1.5) + R(290, 100, 12, 22, "#e6ebf0", 4) + P("M184 250 Q250 290 316 250", "none", "#2b2f36", 4) + P("M150 200 L350 200", "none", "#d9dee5", 8, ' opacity="0.8"');
    g += note(196, 110, 470, 60, "Luce ad accensione automatica", "obbligatoria per i 150 N") + note(296, 112, 470, 110, "Fischietto", "per farsi sentire") + note(330, 200, 470, 160, "Bande riflettenti", "si vedono con una torcia") + note(250, 270, 470, 210, "Cinghia sottocoscia", "impedisce che salga sopra la testa") + note(250, 150, 470, 260, "Collare galleggiante", "tiene la faccia fuori dall'acqua");
    g += R(470, 290, 270, 50, "#0f2233", 10, LINE, 1) + T(486, 312, "100 N entro 6 miglia", 13, K, "start", 700) + T(486, 330, "150 N oltre le 6 miglia", 13, O, "start", 700);
    return { w: 760, h: 360, svg: g, alt: "Le parti di un giubbotto di salvataggio", cap: "Un giubbotto di salvataggio. Va scelto della taglia giusta, regolato e allacciato: un giubbotto largo, in acqua, sale sopra la testa. Quelli autogonfiabili hanno una bombola da controllare e un indicatore verde da guardare prima di uscire." };
  };
  F.triangolo = function () {
    var g = R(0, 0, 760, 330, BG), a = [380, 40], b = [200, 290], c = [560, 290];
    g += P("M" + a + " L" + b + " L" + c + "Z", "#2a1a14", O, 4) + A.flame(380, 230, 1.6, 0.4);
    g += G(380, 60 + 20, 0.6, 0, I.wind()) + T(380, 30, "OSSIGENO (comburente)", 14, "#cfe3f2", "middle", 800);
    g += G(170, 300, 0.6, 0, I.fuel()) + T(120, 300, "COMBUSTIBILE", 14, "#ffd6b0", "end", 800);
    g += G(590, 300, 0.6, 0, I.thermometer()) + T(640, 300, "CALORE", 14, "#ffb4ae", "start", 800);
    g += T(30, 90, "Togli il combustibile:", 12.5, K, "start", 700) + T(30, 108, "chiudi carburante e gas", 12, DIM, "start") + T(560, 90, "Togli l'ossigeno:", 12.5, K, "start", 700) + T(560, 108, "schiuma, polvere, CO₂, coperta", 12, DIM, "start") + T(560, 140, "Togli il calore:", 12.5, K, "start", 700) + T(560, 158, "acqua, sui solidi", 12, DIM, "start");
    return { w: 760, h: 330, svg: g, alt: "Il triangolo del fuoco", cap: "Il triangolo del fuoco. Combustibile, ossigeno e calore devono esserci tutti e tre: ogni estinguente ne toglie uno. A bordo il primo gesto è quasi sempre togliere il combustibile: chiudere il carburante o la bombola del gas, e staccare la corrente." };
  };
  F.falla = function () {
    var g = R(0, 0, 760, 330, BG);
    g += R(0, 230, 760, 100, "#1d4f7a") + P("M60 60 L700 60 L660 260 Q380 300 100 260Z", "#e8edf2", "#33465a", 3) + R(100, 190, 560, 8, "#8a6d4a") + P("M120 250 Q380 280 640 250 L650 230 L110 230Z", "#3f86b8", null, 0, ' opacity="0.7"');
    g += C(220, 268, 8, "#0b1622") + P("M220 268 L220 300", "none", "#6db7ff", 4) + P("M208 236 L232 236 L226 266 L214 266Z", "#c49a5a", "#6b4a1e", 1.5);
    g += R(400, 236, 70, 26, "#d9483b", 8) + P("M450 258 L470 280", "none", "#333", 3) + G(560, 214, 0.9, 0, I.pump());
    g += note(220, 236, 70, 24, "Tappo conico", "nella presa a mare rotta") + note(435, 249, 330, 24, "Cuscino premuto", "contro il buco") + note(560, 200, 560, 24, "Pompa di sentina", "manuale ed elettrica");
    return { w: 760, h: 330, svg: g, alt: "Come si tampona una falla dall'interno", cap: "Una falla si combatte da dentro. Prima si trova da dove entra l'acqua: quasi sempre una presa a mare, un tubo, il premistoppa. Poi si chiude con quello che si ha: tappi conici, cunei, stracci, cuscini, perfino un giubbotto. Intanto la pompa lavora." };
  };
  F.recupero = function () {
    var g = A.scene(760, 330, 120, "day", 0);
    g += A.motorboat(390, 230, 2.1, { outboard: false }) + G(220, 210, 1.1, 0, I.ladder()) + A.swimmer(215, 262, 1.6, { vest: true }) + G(300, 252, 0.7, 0, I.ring());
    g += A.person(430, 168, 1.1, { vest: true }) + P("M440 140 L300 240", "none", "#e6dcc6", 2);
    g += R(20, 20, 300, 74, "rgba(10,24,38,0.8)", 12) + T(36, 44, "Motore in folle o spento", 14, "#fff", "start", 800) + T(36, 64, "La persona va presa a poppa o a centro barca,", 12, K, "start") + T(36, 82, "lontano dall'elica, con la scaletta o una cima.", 12, K, "start");
    return { w: 760, h: 330, svg: g, alt: "Recupero a bordo di una persona caduta in acqua", cap: "Gli ultimi metri del recupero. Si arriva quasi fermi, controvento, con il motore in folle. Una persona stanca o infreddolita non riesce a salire da sola: si usa la scaletta, un'imbragatura o un paranco. Mai tirarla per le braccia lungo la murata." };
  };
  F.vhf = function () {
    var g = R(0, 0, 760, 330, BG), cx = 170;
    g += R(cx - 110, 70, 220, 160, "#2b2f36", 14, "#11151a", 2) + R(cx - 90, 88, 130, 70, "#9ee6b0", 6) + T(cx - 25, 136, "16", 40, "#0b3d20", "middle", 800) + T(cx - 80, 104, "HI", 11, "#0b3d20", "start", 800) + R(cx + 54, 88, 40, 26, "#d9483b", 6) + T(cx + 74, 105, "DIST", 9, "#fff", "middle", 800);
    [0, 1, 2].forEach(function (r) { [0, 1, 2, 3].forEach(function (c) { g += R(cx - 90 + c * 46, 170 + r * 18, 38, 12, "#4a525c", 3); }); });
    g += R(cx - 130, 110, 20, 80, "#1b1f25", 6) + P("M" + (cx - 120) + " 190 Q" + (cx - 150) + " 260 " + (cx - 100) + " 280", "none", "#1b1f25", 4) + R(cx - 112, 276, 30, 44, "#2b2f36", 10);
    g += note(cx - 25, 125, 330, 50, "Display: canale e potenza", "HI 25 W, LO 1 W") + note(cx + 74, 100, 330, 100, "Tasto DISTRESS", "5 secondi: allarme con posizione") + note(cx - 97, 296, 330, 150, "Microfono", "si preme per parlare, si lascia per ascoltare");
    var ch = [["16", "Soccorso, sicurezza, chiamata"], ["70", "Chiamata digitale DSC: non si parla"], ["68", "Bollettino meteo continuo"], ["9 · 72 · 73", "Tra barche da diporto"], ["porti", "Il canale indicato dal portolano"]];
    ch.forEach(function (c, i) { g += R(330, 190 + i * 26, 80, 22, i === 0 ? O : "#1a3350", 5) + T(370, 206 + i * 26, c[0], 12, i === 0 ? "#0b1622" : "#fff", "middle", 800) + T(420, 206 + i * 26, c[1], 12.5, K, "start"); });
    return { w: 760, h: 330, svg: g, alt: "Apparato VHF e canali principali", cap: "Un VHF fisso di bordo e i canali da conoscere. Il 16 si tiene sempre in ascolto in navigazione; ci si chiama sul 16 e poi si passa su un canale di lavoro. Il tasto DISTRESS manda la posizione solo se il VHF è collegato al GPS e ha il suo MMSI programmato." };
  };

  // ---------------------------------------------------------------- 05 harbour
  F.porto = function () {
    var g = "<defs>" + A.grad("ptsea", [[0, "#1d4f7a"], [1, "#0d2b47"]]) + "</defs>" + R(0, 0, 760, 380, "url(#ptsea)");
    g += P("M0 0 L760 0 L760 110 L470 110 L470 150 L760 150 L760 0Z", "#6c7f8f") + P("M0 0 L300 0 L300 150 L260 150 L260 110 L0 110Z", "#6c7f8f") + R(0, 0, 760, 60, "#8a9aa8");
    g += R(300, 140, 14, 14, "#ff5a5f", 3) + C(307, 147, 14, "#ff5a5f").replace("/>", ' opacity="0.3"/>') + R(456, 140, 14, 14, "#35d07f", 3) + C(463, 147, 14, "#35d07f").replace("/>", ' opacity="0.3"/>');
    g += T(250, 180, "fanale rosso", 12, "#ffb4ae", "end", 750) + T(520, 180, "fanale verde", 12, "#8ff0b8", "start", 750);
    g += X.boat(420, 270, 0, 54, "#f5f7fa", "#33465a") + X.arrow(420, 236, 420, 186, "#fff", 2.5) + T(440, 300, "chi entra tiene la dritta", 12, "#fff", "start", 700);
    g += X.boat(330, 210, 180, 54, "#f5f7fa", "#33465a") + X.arrow(330, 244, 330, 290, "#fff", 2.5) + T(310, 300, "chi esce ha la precedenza", 12, "#fff", "end", 700);
    g += P("M600 380 L600 300 M680 380 L680 300", "none", "#ffd24a", 2, ' stroke-dasharray="4 5"') + T(640, 290, "corridoio di lancio", 11, "#ffd24a", "middle", 700);
    for (var x = 20; x < 560; x += 34) g += C(x, 352, 5, "#ff9d4a");
    g += T(20, 340, "boe della zona riservata ai bagnanti", 11, "#ffd6b0", "start", 650) + R(0, 362, 760, 18, "#d8c38a");
    g += T(380, 40, "PORTO", 15, "#fff", "middle", 800) + T(380, 90, "velocità minima, al massimo 3 nodi", 12, "#fff", "middle", 700);
    return { w: 760, h: 380, svg: g, alt: "Ingresso di un porto visto dall'alto", cap: "L'ingresso di un porto visto dall'alto. Entrando, il fanale verde è sul molo a dritta e quello rosso sul molo a sinistra. Nel canale si tiene la dritta e chi esce passa per primo. Lungo la spiaggia, la zona dei bagnanti si attraversa solo nei corridoi di lancio." };
  };
})();
