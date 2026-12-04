/* patentenautica: the drawings of the lessons. Each one is a function that returns an SVG picture and its caption. {{fig:name}} in a chapter puts one on the page. */
(function () {
  "use strict";
  var X = window.PN_demos, K = X.K, O = X.O, DIM = X.DIM, GREEN = X.GREEN, RED = X.RED, WHITE = X.WHITE, YELLOW = X.YELLOW, BLUE = X.BLUE, LINE = X.LINE;
  var ln = X.ln, pth = X.pth, tx = X.tx, circ = X.circ, rect = X.rect, pol = X.pol, arrow = X.arrow, boat = X.boat, glow = X.glow, sector = X.sector, vec = X.vec, arc = X.arc;
  var F = {}, HULL = "#28405c";
  function note(fx, fy, lx, ly, title, sub, anchor) {       // a label with a thin line to the thing it names
    var a = anchor || "start";
    return ln(fx, fy, a === "end" ? lx + 5 : a === "middle" ? lx : lx - 5, a === "middle" ? ly + (fy > ly ? 6 : -14) : ly - 4, O, 1.1) + circ(fx, fy, 2.6, O) + tx(lx, ly, title, a, K, 12.5, 700) + (sub ? tx(lx, ly + 15, sub, a, DIM, 11) : "");
  }
  function panel(x, y, w, h, title) { return rect(x, y, w, h, "#0c1b2b", LINE, 10) + tx(x + 14, y + 24, title, "start", K, 13.5, 750); }
  function wrap(x, y, text, max, color, size) {             // centred text on up to three lines
    var lines = [""];
    text.split(" ").forEach(function (w) { if ((lines[lines.length - 1] + " " + w).trim().length > max) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim(); });
    return lines.map(function (l, i) { return tx(x, y + i * ((size || 10.5) + 2.5), l, "middle", color || DIM, size || 10.5); }).join("");
  }
  function cloud(x, y, s, col) { return [[0, 0, 26, 13], [-22, 5, 18, 10], [22, 5, 20, 10], [-6, -9, 16, 11], [12, -7, 14, 9]].map(function (e) { return '<ellipse cx="' + (x + e[0] * s) + '" cy="' + (y + e[1] * s) + '" rx="' + e[2] * s + '" ry="' + e[3] * s + '" fill="' + col + '"/>'; }).join(""); }

  F.settori = function () {
    var cx = 380, cy = 215, R = 150, g = "";
    g += sector(cx, cy, R, 0, 112.5, GREEN, 0.34) + sector(cx, cy, R, 247.5, 360, RED, 0.34) + sector(cx, cy, R, 112.5, 247.5, "#ffffff", 0.2);
    g += arc(cx, cy, R + 18, 247.5, 112.5, WHITE, 3) + boat(cx, cy, 0, 96, HULL, K);
    [112.5, 247.5].forEach(function (a) { var p = vec(cx, cy, R + 30, a); g += ln(cx, cy, p[0], p[1], DIM, 1, "4 5"); });
    var t = vec(cx, cy, R + 34, 0);
    g += tx(t[0], t[1] - 4, "testa d'albero: bianco, 225°", "middle", WHITE, 13, 700) + tx(cx + 110, cy - 60, "verde", "middle", GREEN, 14, 800) + tx(cx + 110, cy - 42, "112,5°", "middle", GREEN, 12) +
      tx(cx - 110, cy - 60, "rosso", "middle", RED, 14, 800) + tx(cx - 110, cy - 42, "112,5°", "middle", RED, 12) + tx(cx, cy + 112, "coronamento", "middle", K, 14, 800) + tx(cx, cy + 130, "bianco, 135°", "middle", DIM, 12);
    g += tx(cx + R + 44, cy + 66, "22,5° a poppavia", "start", DIM, 11.5) + tx(cx + R + 44, cy + 81, "del traverso", "start", DIM, 11.5) + tx(cx + 60, cy + 8, "dritta", "start", GREEN, 11.5) + tx(cx - 60, cy + 8, "sinistra", "end", RED, 11.5);
    return { w: 760, h: 420, svg: g, alt: "I settori di visibilità dei fanali di navigazione visti dall'alto",
      cap: "I settori dei fanali. I due laterali coprono dalla prua fino a 22,5° a poppavia del traverso, ciascuno dal proprio lato. Il coronamento chiude il cerchio a poppa. Il fanale di testa d'albero copre lo stesso arco dei due laterali messi insieme. In totale 112,5 + 112,5 + 135 = 360 gradi." };
  };

  F.rosa = function () {
    var cx = 380, cy = 220, R = 150, g = circ(cx, cy, R, "#0c1b2b", LINE, 1.5), names = [["N", "Tramontana"], ["NE", "Grecale"], ["E", "Levante"], ["SE", "Scirocco"], ["S", "Ostro"], ["SW", "Libeccio"], ["W", "Ponente"], ["NW", "Maestrale"]];
    for (var a = 0; a < 360; a += 5) { var p0 = vec(cx, cy, R, a), p1 = vec(cx, cy, R - (a % 45 ? (a % 15 ? 5 : 9) : 16), a); g += ln(p0[0], p0[1], p1[0], p1[1], a % 45 ? "#35506e" : K, a % 45 ? 1 : 2); }
    names.forEach(function (n, i) {
      var a = i * 45, tip = vec(cx, cy, i % 2 ? 84 : 122, a), l = vec(cx, cy, 16, a - 90), r = vec(cx, cy, 16, a + 90), lab = vec(cx, cy, R + 30, a);
      g += pth("M" + tip[0] + " " + tip[1] + " L" + l[0] + " " + l[1] + " L" + r[0] + " " + r[1] + "Z", "none", 0, i % 2 ? "#35506e" : i === 0 ? O : "#9fb0c2");
      g += tx(lab[0], lab[1] - 2, n[1], a === 0 || a === 180 ? "middle" : a < 180 ? "start" : "end", K, 13, 750) + tx(lab[0], lab[1] + 13, n[0] + " · " + ("00" + a).slice(-3) + "°", a === 0 || a === 180 ? "middle" : a < 180 ? "start" : "end", DIM, 11.5);
    });
    [["I", 45], ["II", 135], ["III", 225], ["IV", 315]].forEach(function (q) { var p = vec(cx, cy, 104, q[1] + 22); g += tx(p[0], p[1] + 4, q[0] + " quadrante", "middle", "#55708f", 10.5); });
    return { w: 760, h: 450, svg: g, alt: "La rosa dei venti con gli otto venti principali",
      cap: "La rosa dei venti. Un vento prende il nome dalla direzione da cui arriva: il Maestrale viene da nord-ovest, lo Scirocco da sud-est. Le direzioni si contano in gradi da nord in senso orario, da 000° a 359°. I quattro quadranti vanno da nord a est, da est a sud, da sud a ovest e da ovest a nord." };
  };

  F.raffreddamento = function () {
    var g = rect(0, 250, 760, 80, "#0f2a44") + ln(0, 250, 760, 250, "#1f5a86", 1.5), B = "#4c9bff", H = "#fe8b3c";
    function box(x, y, w, h, t, s) { return rect(x, y, w, h, "#132a40", "#35506e", 8) + tx(x + w / 2, y + h / 2 + (s ? -2 : 5), t, "middle", K, 12.5, 700) + (s ? tx(x + w / 2, y + h / 2 + 14, s, "middle", DIM, 10.5) : ""); }
    g += box(40, 196, 96, 40, "Presa a mare", "con valvola") + box(160, 120, 80, 44, "Filtro") + box(266, 120, 96, 44, "Pompa", "con girante") + box(390, 96, 120, 92, "Scambiatore", "di calore") + box(590, 30, 130, 100, "Motore") + box(550, 196, 150, 40, "Scarico", "acqua e gas insieme");
    g += arrow(88, 196, 88, 142, B) + ln(88, 142, 160, 142, B, 2.5) + arrow(240, 142, 264, 142, B) + arrow(362, 142, 388, 142, B) + ln(450, 188, 450, 216, B, 2.5) + arrow(450, 216, 548, 216, B) + arrow(700, 216, 740, 244, B);
    g += arrow(510, 112, 588, 62, H) + arrow(588, 100, 512, 152, H) + tx(548, 66, "acqua dolce", "middle", H, 11) + tx(548, 150, "calda", "middle", H, 11) + tx(200, 108, "acqua di mare", "middle", B, 11);
    g += tx(40, 286, "mare", "start", "#6db7ff", 12) + tx(40, 40, "Circuito chiuso (acqua dolce e antigelo): raffredda il motore.", "start", H, 12.5, 700) + tx(40, 60, "Circuito aperto (acqua di mare): raffredda lo scambiatore e torna in mare.", "start", B, 12.5, 700);
    return { w: 760, h: 320, svg: g, alt: "Schema del raffreddamento indiretto di un motore marino",
      cap: "Il raffreddamento indiretto dei motori entrobordo. L'acqua di mare non entra mai nel motore: passa nello scambiatore, porta via il calore dell'acqua dolce ed esce dallo scarico. Nel raffreddamento diretto, tipico dei fuoribordo, è l'acqua di mare stessa a girare nel motore." };
  };

  F.ancore = function () {
    var g = "", S = "#dfe6ee";
    function base(x, name, sub) { return tx(x, 262, name, "middle", K, 13, 750) + tx(x, 280, sub, "middle", DIM, 11); }
    // ammiragliato
    g += circ(90, 38, 8, "none", S, 3) + ln(90, 46, 90, 200, S, 5) + ln(46, 70, 134, 70, S, 5) + pth("M36 150 Q40 204 90 204 Q140 204 144 150", S, 5) + pth("M36 150 l-8 14 l20 2Z M144 150 l8 14 l-20 2Z", S, 2, S) + base(90, "Ammiragliato", "tiene su ogni fondo");
    g += note(90, 30, 162, 30, "cicala") + note(134, 70, 162, 64, "ceppo") + note(90, 120, 162, 110, "fuso") + note(140, 180, 162, 150, "marre") + note(150, 160, 162, 190, "patte") + note(90, 204, 100, 228, "diamante");
    // danforth
    g += circ(280, 38, 7, "none", S, 3) + ln(280, 45, 280, 196, S, 4) + pth("M274 196 L250 78 L262 196Z M286 196 L310 78 L298 196Z", S, 2, "#9fb0c2") + ln(236, 198, 324, 198, S, 5) + base(280, "Danforth", "sabbia e fango");
    // cqr
    g += circ(430, 38, 7, "none", S, 3) + pth("M430 45 L430 120 Q432 150 452 168", S, 4) + pth("M452 168 L404 150 L384 204 L470 200Z", S, 2, "#9fb0c2") + base(430, "A vomere (CQR)", "si interra da sola");
    // bruce
    g += circ(570, 38, 7, "none", S, 3) + pth("M570 45 L570 130 Q572 160 590 172", S, 4) + pth("M590 172 Q530 150 520 196 Q548 176 568 204 Q588 176 624 196 Q622 160 590 172Z", S, 2, "#9fb0c2") + base(570, "A cucchiaio (Bruce)", "tiene con poco calumo");
    // grappino
    g += circ(700, 38, 7, "none", S, 3) + ln(700, 45, 700, 190, S, 4) + pth("M700 190 Q664 190 660 150 M700 190 Q736 190 740 150 M700 190 Q690 206 676 196 M700 190 Q710 206 724 196", S, 4) + base(700, "Grappino", "scogli, piccoli natanti");
    return { w: 760, h: 296, svg: g, alt: "Cinque tipi di ancora",
      cap: "I tipi di ancora più comuni. Sull'ancora ammiragliato si leggono i nomi delle parti. Le ancore moderne a vomere e a cucchiaio non hanno il ceppo: affondano la punta e si interrano da sole quando vengono tirate in orizzontale." };
  };

  F.nubi = function () {
    var g = "", x;
    [[20, 96, "#0e2a48"], [116, 96, "#123457"], [212, 108, "#173e66"]].forEach(function (b) { g += rect(0, b[0], 760, b[1], b[2]); });
    g += rect(0, 320, 760, 30, "#0f2a44") + ln(0, 116, 760, 116, "#28405c", 1, "5 6") + ln(0, 212, 760, 212, "#28405c", 1, "5 6");
    g += tx(14, 40, "ALTE · oltre 6000 m", "start", DIM, 11, 700) + tx(14, 136, "MEDIE · 2000–6000 m", "start", DIM, 11, 700) + tx(14, 232, "BASSE · sotto 2000 m", "start", DIM, 11, 700);
    g += pth("M150 70 q30 -22 60 -10 M160 86 q34 -20 70 -6 M176 60 q20 -14 44 -8", "#e8edf2", 1.6) + tx(190, 106, "cirri", "middle", K, 12, 700);
    for (x = 0; x < 5; x++) for (var y = 0; y < 2; y++) g += circ(330 + x * 16 + y * 8, 62 + y * 13, 4.5, "#e8edf2");
    g += tx(366, 106, "cirrocumuli", "middle", K, 12, 700) + rect(470, 56, 150, 26, "#e8edf2", null, 13).replace("/>", ' opacity="0.35"/>') + tx(545, 106, "cirrostrati", "middle", K, 12, 700);
    for (x = 0; x < 4; x++) g += cloud(180 + x * 34, 166 + (x % 2) * 8, 0.5, "#c9d3de");
    g += tx(232, 204, "altocumuli", "middle", K, 12, 700) + rect(400, 152, 190, 30, "#9aa8b8", null, 15).replace("/>", ' opacity="0.7"/>') + tx(495, 204, "altostrati", "middle", K, 12, 700);
    g += rect(150, 262, 150, 16, "#aab6c4", null, 8) + tx(225, 304, "strati", "middle", K, 12, 700);
    for (x = 0; x < 3; x++) g += cloud(350 + x * 44, 268, 0.62, "#b7c2ce");
    g += tx(394, 304, "stratocumuli", "middle", K, 12, 700) + rect(470, 252, 130, 30, "#5f6f82", null, 12) + tx(535, 304, "nembostrati", "middle", K, 12, 700);
    for (x = 0; x < 6; x++) g += ln(486 + x * 20, 284, 480 + x * 20, 300, "#6db7ff", 1.4);
    g += cloud(640, 250, 0.7, "#e8edf2") + tx(640, 304, "cumuli", "middle", K, 12, 700);
    g += pth("M690 300 Q676 250 690 190 Q670 110 700 60 L748 52 Q760 60 756 80 Q740 96 742 190 Q752 250 742 300Z", "none", 0, "#c9d3de") + pth("M664 60 L756 50 L760 76 L672 80Z", "none", 0, "#e8edf2") + pth("M716 304 l-8 16 h8 l-6 14", YELLOW, 2) + tx(716, 344, "cumulonembo", "middle", K, 12, 700);
    return { w: 760, h: 350, svg: g, alt: "I tipi di nubi ordinati per quota",
      cap: "Le nubi per quota. I cirri in arrivo, seguiti da un velo di cirrostrati che si abbassa e si ispessisce, annunciano spesso un fronte caldo e il peggioramento entro 12–24 ore. Il cumulonembo, alto come tutta l'atmosfera e con la cima a incudine, porta temporali, raffiche violente e salti di vento." };
  };

  F.fronti = function () {
    var g = panel(10, 10, 365, 290, "Fronte caldo") + panel(385, 10, 365, 290, "Fronte freddo");
    g += pth("M30 270 L355 270 L355 120 Q200 200 30 270Z", "none", 0, "#1f4d7a") + pth("M30 270 Q200 200 355 120", RED, 3) + tx(250, 250, "aria fredda", "middle", "#9fd0ff", 12, 700) + tx(120, 190, "aria calda che sale piano", "middle", "#ffb49c", 12, 700);
    g += pth("M40 262 q20 -18 40 -10 M110 240 q30 -22 60 -12", "#e8edf2", 1.6) + rect(200, 150, 110, 18, "#9aa8b8", null, 9) + rect(250, 186, 96, 22, "#5f6f82", null, 9);
    for (var x = 0; x < 5; x++) g += ln(262 + x * 18, 210, 256 + x * 18, 228, "#6db7ff", 1.4);
    g += arrow(60, 60, 130, 60, RED, 2.5) + tx(140, 64, "avanza", "start", RED, 11.5);
    g += pth("M405 270 L730 270 L730 60 L560 60 Q600 180 520 270Z", "none", 0, "#1f4d7a") + pth("M520 270 Q600 180 560 60", BLUE, 3) + tx(660, 250, "aria fredda", "middle", "#9fd0ff", 12, 700) + tx(456, 210, "aria calda", "middle", "#ffb49c", 12, 700) + tx(456, 226, "sollevata di colpo", "middle", "#ffb49c", 12, 700);
    g += pth("M470 180 Q456 130 474 90 Q464 60 490 52 L552 50 Q560 70 548 90 Q560 140 548 180Z", "none", 0, "#c9d3de") + pth("M508 184 l-8 16 h8 l-6 14", YELLOW, 2);
    for (x = 0; x < 4; x++) g += ln(476 + x * 20, 184, 468 + x * 20, 204, "#6db7ff", 1.6);
    g += arrow(700, 100, 630, 100, BLUE, 2.5) + tx(620, 104, "avanza", "end", BLUE, 11.5);
    return { w: 760, h: 310, svg: g, alt: "Sezione di un fronte caldo e di un fronte freddo",
      cap: "Fronte caldo: l'aria calda scivola sopra quella fredda lungo una rampa dolce. Il barometro scende lentamente, il cielo si copre per gradi, piove a lungo e con poca intensità. Fronte freddo: l'aria fredda si incunea sotto quella calda e la solleva di colpo. Rovesci, temporali, raffiche e un salto del vento verso nord-ovest; poi il barometro risale e la visibilità diventa ottima." };
  };

  F.vele = function () {
    var g = rect(0, 372, 760, 48, "#0f2a44"), S = "#dfe6ee";
    g += pth("M150 352 L604 346 L580 372 Q500 392 392 392 L388 414 L344 414 L340 392 Q240 390 176 378Z", S, 1.6, HULL) + pth("M172 378 L166 410 L186 410 L184 380", S, 1.4, HULL);
    g += ln(396, 350, 396, 34, S, 5) + ln(396, 322, 196, 328, S, 4) + ln(396, 34, 606, 348, "#9fb0c2", 1.4) + ln(396, 34, 152, 352, "#9fb0c2", 1.4) + ln(380, 150, 412, 150, S, 3) + ln(396, 40, 384, 150, "#9fb0c2", 1) + ln(384, 150, 388, 350, "#9fb0c2", 1);
    g += pth("M392 48 L392 318 L204 324Z", S, 1.4, "#f4f4f4").replace("/>", ' opacity="0.92"/>') + pth("M400 62 L594 344 L404 340Z", S, 1.4, "#fdf3e7").replace("/>", ' opacity="0.86"/>');
    [110, 170, 230].forEach(function (y) { g += ln(392 - (y - 48) * 0.16, y, 392 - (y - 48) * 0.5, y + 2, "#9fb0c2", 1.5); });
    g += ln(392, 262, 256, 268, "#9fb0c2", 1, "6 5") + ln(396, 322, 330, 350, "#9fb0c2", 1.2);
    g += note(396, 100, 470, 30, "Albero") + note(300, 325, 250, 300, "Boma", "", "end") + note(330, 220, 150, 190, "Randa", "", "end") + note(470, 250, 600, 190, "Fiocco") +
      note(520, 220, 620, 110, "Strallo di prua") + note(250, 224, 150, 110, "Paterazzo", "strallo di poppa", "end") + note(412, 150, 500, 80, "Crocette") + note(386, 250, 630, 262, "Sartie", "tengono l'albero di lato") +
      note(392, 52, 300, 34, "Penna", "angolo in alto", "end") + note(392, 316, 470, 372, "Mura", "angolo sull'albero") + note(206, 324, 110, 300, "Bugna", "angolo di scotta", "end") +
      note(392, 190, 500, 150, "Inferitura", "lato sull'albero") + note(290, 190, 110, 240, "Balumina", "lato libero", "end") + note(300, 321, 250, 344, "Base", "", "end") +
      note(350, 150, 110, 150, "Stecche", "", "end") + note(324, 265, 60, 270, "Terzaroli", "", "end") + note(360, 337, 300, 372, "Vang", "", "end") + note(366, 404, 440, 410, "Deriva con zavorra");
    return { w: 760, h: 425, svg: g, alt: "Una barca a vela armata a sloop con i nomi dell'attrezzatura",
      cap: "Uno sloop: un albero, una randa e un fiocco. Le manovre fisse (stralli e sartie) tengono su l'albero. Le manovre correnti regolano le vele: le drizze le issano, le scotte le orientano, il vang tiene basso il boma. Ogni vela triangolare ha tre angoli (penna, mura, bugna) e tre lati (inferitura, balumina, base)." };
  };

  F.armi = function () {
    var g = "", S = "#dfe6ee", names = [["Sloop", "un albero, un fiocco"], ["Cutter", "un albero, due vele di prua"], ["Ketch", "mezzana a proravia del timone"], ["Yawl", "mezzana piccola, dietro al timone"], ["Goletta", "l'albero di poppa è il più alto"]];
    names.forEach(function (n, i) {
      var x = 20 + i * 148, w = 128, by = 170;
      g += pth("M" + x + " " + (by - 10) + " L" + (x + w) + " " + (by - 12) + " L" + (x + w - 12) + " " + by + " L" + (x + 10) + " " + by + "Z", S, 1.2, HULL);
      function mast(mx, h) { return ln(x + mx, by - 10, x + mx, by - h, S, 2.4); }
      function sail(pts, c) { return pth("M" + pts.map(function (p) { return (x + p[0]) + " " + (by - p[1]); }).join(" L") + "Z", S, 1, c || "#f4f4f4").replace("/>", ' opacity="0.9"/>'); }
      if (i === 0) g += mast(64, 140) + sail([[62, 136], [62, 20], [14, 18]]) + sail([[66, 126], [124, 14], [68, 16]], "#fdf3e7");
      if (i === 1) g += mast(58, 140) + sail([[56, 136], [56, 20], [10, 18]]) + sail([[60, 126], [126, 14], [96, 16]], "#fdf3e7") + sail([[60, 100], [94, 14], [62, 16]], "#fdf3e7");
      if (i === 2) g += mast(76, 140) + mast(34, 96) + sail([[74, 136], [74, 20], [42, 18]]) + sail([[78, 126], [126, 14], [80, 16]], "#fdf3e7") + sail([[32, 92], [32, 20], [6, 18]]);
      if (i === 3) g += mast(70, 140) + mast(12, 70) + sail([[68, 136], [68, 20], [22, 18]]) + sail([[72, 126], [126, 14], [74, 16]], "#fdf3e7") + sail([[10, 66], [10, 22], [-8, 20]]);
      if (i === 4) g += mast(88, 112) + mast(44, 140) + sail([[86, 108], [86, 20], [52, 18]]) + sail([[90, 100], [126, 14], [92, 16]], "#fdf3e7") + sail([[42, 136], [42, 20], [6, 18]]);
      if (i === 2 || i === 3) g += ln(x + (i === 2 ? 22 : 20), by, x + (i === 2 ? 22 : 20), by + 12, O, 3);
      g += tx(x + w / 2, by + 34, n[0], "middle", K, 13.5, 750) + tx(x + w / 2, by + 50, n[1], "middle", DIM, 10.5);
    });
    return { w: 760, h: 232, svg: g, alt: "Cinque tipi di armo velico", cap: "Gli armi più diffusi. In arancione il timone: nel ketch l'albero di mezzana sta davanti all'asse del timone, nello yawl dietro." };
  };

  F.segnalidiurni = function () {
    var g = "", k = "#e8edf2", items = [
      [["ball"], "All'ancora", "un pallone a prua"], [["ball", "ball"], "Non governa", "due palloni"], [["ball", "ball", "ball"], "Incagliata", "tre palloni"],
      [["ball", "diamond", "ball"], "Manovrabilità limitata", "pallone, bicono, pallone"], [["cyl"], "Condizionata dall'immersione", "un cilindro"], [["diamond"], "Rimorchio oltre 200 m", "un bicono"],
      [["down"], "Vela con motore acceso", "cono con la punta in basso"], [["down", "up"], "Intenta alla pesca", "due coni uniti per i vertici"]];
    items.forEach(function (it, i) {
      var x = 20 + (i % 4) * 185, y = 16 + Math.floor(i / 4) * 150, cx = x + 86, n = it[0].length, r = 13;
      g += rect(x, y, 172, 134, "#0c1b2b", LINE, 10);
      it[0].forEach(function (s, j) {
        var cy = y + 50 + (j - (n - 1) / 2) * 28 - 8;
        if (s === "ball") g += circ(cx, cy, r, k);
        else if (s === "diamond") g += pth("M" + cx + " " + (cy - r) + " L" + (cx + r) + " " + cy + " L" + cx + " " + (cy + r) + " L" + (cx - r) + " " + cy + "Z", "none", 0, k);
        else if (s === "cyl") g += rect(cx - 10, cy - 20, 20, 40, k);
        else g += pth("M" + (cx - r) + " " + (cy + (s === "down" ? -r : r)) + " L" + (cx + r) + " " + (cy + (s === "down" ? -r : r)) + " L" + cx + " " + (cy + (s === "down" ? r : -r)) + "Z", "none", 0, k);
      });
      g += tx(cx, y + 106, it[1], "middle", K, 12.5, 750) + tx(cx, y + 122, it[2], "middle", DIM, 10.5);
    });
    return { w: 760, h: 320, svg: g, alt: "I segnali diurni delle navi", cap: "I segnali diurni sono neri (qui disegnati chiari per farli vedere) e sostituiscono i fanali quando c'è luce. Si mostrano dove sono più visibili." };
  };

  F.soccorso = function () {
    var g = "", items = ["Fuoco a mano a luce rossa", "Razzo a paracadute a luce rossa", "Fumo arancione", "Braccia alzate e abbassate lentamente", "Bandiere N sopra C", "Bandiera quadra con un pallone", "SOS in Morse, con luce o suono", "MAYDAY per radiotelefono", "Suono continuo del fischio"];
    items.forEach(function (t, i) {
      var x = 16 + (i % 3) * 246, y = 14 + Math.floor(i / 3) * 122, cx = x + 116, cy = y + 46;
      g += rect(x, y, 234, 110, "#0c1b2b", LINE, 10) + tx(cx, y + 96, t, "middle", K, 12, 700);
      if (i === 0) g += ln(cx, cy + 22, cx, cy - 6, "#9fb0c2", 5) + glow(cx, cy - 14, RED, 7);
      if (i === 1) g += pth("M" + (cx - 20) + " " + (cy - 14) + " Q" + cx + " " + (cy - 40) + " " + (cx + 20) + " " + (cy - 14), "#e8edf2", 2) + ln(cx - 20, cy - 14, cx, cy + 8, "#e8edf2", 1) + ln(cx + 20, cy - 14, cx, cy + 8, "#e8edf2", 1) + glow(cx, cy + 12, RED, 6);
      if (i === 2) g += rect(cx - 10, cy + 12, 20, 14, O) + [[-6, 0, 12], [8, -12, 15], [-10, -24, 13], [10, -32, 10]].map(function (c) { return circ(cx + c[0], cy + c[1], c[2], O).replace("/>", ' opacity="0.75"/>'); }).join("");
      if (i === 3) g += circ(cx, cy - 20, 7, "#e8edf2") + ln(cx, cy - 13, cx, cy + 14, "#e8edf2", 3) + ln(cx, cy - 6, cx - 26, cy - 18, "#e8edf2", 3) + ln(cx, cy - 6, cx + 26, cy - 18, "#e8edf2", 3) + ln(cx, cy + 14, cx - 10, cy + 28, "#e8edf2", 3) + ln(cx, cy + 14, cx + 10, cy + 28, "#e8edf2", 3) + arrow(cx - 36, cy - 26, cx - 36, cy - 2, YELLOW, 1.6) + arrow(cx + 36, cy - 2, cx + 36, cy - 26, YELLOW, 1.6);
      if (i === 4) { for (var a = 0; a < 16; a++) g += rect(cx - 22 + (a % 4) * 11, cy - 34 + Math.floor(a / 4) * 7, 11, 7, (a + Math.floor(a / 4)) % 2 ? "#fff" : "#2f6fd6"); ["#2f6fd6", "#fff", "#d8343a", "#fff", "#2f6fd6"].forEach(function (c, n) { g += rect(cx - 22, cy + n * 5.6, 44, 5.6, c); }); }
      if (i === 5) g += rect(cx - 18, cy - 34, 36, 28, "#e8edf2") + circ(cx, cy + 14, 13, "#e8edf2");
      if (i === 6) g += tx(cx, cy + 6, "· · ·  — — —  · · ·", "middle", YELLOW, 22, 800);
      if (i === 7) g += rect(cx - 26, cy - 26, 52, 44, "#132a40", "#9fb0c2", 6) + tx(cx, cy + 2, "16", "middle", O, 20, 800) + ln(cx + 18, cy - 26, cx + 18, cy - 42, "#9fb0c2", 2);
      if (i === 8) g += pth("M" + (cx - 26) + " " + (cy - 8) + " L" + (cx - 6) + " " + (cy - 8) + " L" + (cx + 8) + " " + (cy - 20) + " L" + (cx + 8) + " " + (cy + 14) + " L" + (cx - 6) + " " + (cy + 2) + " L" + (cx - 26) + " " + (cy + 2) + "Z", "none", 0, "#e8edf2") + pth("M" + (cx + 18) + " " + (cy - 16) + " q10 13 0 26 M" + (cx + 28) + " " + (cy - 24) + " q16 21 0 42", "#e8edf2", 2);
    });
    return { w: 760, h: 384, svg: g, alt: "I segnali di pericolo riconosciuti dal Colreg",
      cap: "I segnali di pericolo dell'Annesso IV del Colreg dicono tutti la stessa cosa: sono in pericolo e chiedo aiuto. Si aggiungono il colpo di cannone ogni minuto, le fiamme a bordo, la chiamata selettiva digitale, l'EPIRB. Usarli senza motivo è un reato." };
  };

  F.luoghi = function () {
    var g = "", T = ["Rilevamento", "Allineamento", "Cerchio di distanza", "Batimetrica"], S = ["sei su questa retta", "due punti uno dietro l'altro", "sai quanto sei lontano", "il fondale che misuri"];
    T.forEach(function (t, i) {
      var x = 14 + i * 186, cx = x + 87;
      g += rect(x, 14, 174, 200, "#0f2a44", LINE, 10) + tx(cx, 190, t, "middle", K, 13, 750) + tx(cx, 206, S[i], "middle", DIM, 10.5);
      if (i === 0) g += glow(x + 130, 50, WHITE, 4) + ln(x + 130, 50, x + 36, 160, O, 2) + boat(x + 62, 130, 40, 26, HULL, K) + tx(x + 100, 110, "Rilv 040°", "start", O, 11);
      if (i === 1) g += glow(x + 120, 44, WHITE, 3.5) + circ(x + 100, 70, 5, "#c9a86a") + ln(x + 130, 31, x + 40, 148, O, 2) + boat(x + 58, 125, 38, 26, HULL, K);
      if (i === 2) g += glow(cx, 84, WHITE, 4) + circ(cx, 84, 58, "none", O, 2) + boat(cx - 44, 122, 20, 26, HULL, K) + ln(cx, 84, cx + 58, 84, DIM, 1, "3 4") + tx(cx + 28, 78, "2 M", "middle", DIM, 11);
      if (i === 3) g += pth("M" + (x + 16) + " 150 Q" + (x + 60) + " 60 " + (x + 110) + " 100 T" + (x + 160) + " 60", O, 2, "none", "7 5") + tx(x + 60, 86, "20", "middle", O, 11.5, 700) + boat(x + 112, 102, 70, 26, HULL, K) + tx(x + 40, 44, "5", "middle", DIM, 11) + tx(x + 130, 150, "38", "middle", DIM, 11);
    });
    return { w: 760, h: 228, svg: g, alt: "Quattro luoghi di posizione",
      cap: "Un luogo di posizione è una linea sulla carta sulla quale ti trovi di sicuro. Uno solo non basta: il punto nave è l'incrocio di due luoghi di posizione presi nello stesso momento. Un allineamento è il più preciso, perché non ha bisogno della bussola." };
  };

  F.simboli = function () {
    var g = "", S = "#17324a", items = ["Faro", "Fanale", "Scoglio che affiora", "Scoglio sempre sommerso", "Relitto pericoloso", "Fondale: 12,5 m", "Isobata dei 20 m", "Fondo: sabbia, fango, roccia", "Punto cospicuo", "Ancoraggio"];
    items.forEach(function (t, i) {
      var x = 14 + (i % 5) * 148, y = 14 + Math.floor(i / 5) * 118, cx = x + 68, cy = y + 44;
      g += rect(x, y, 136, 104, "#f7f3e6", "#8d7b4a", 8) + tx(cx, y + 92, t, "middle", S, 10.8, 700);
      if (i === 0) g += pth("M" + cx + " " + (cy - 12) + " l3 8 h8 l-6 6 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -6 h8Z", "none", 0, "#111") + pth("M" + (cx + 6) + " " + (cy + 2) + " l34 -16 l-6 22Z", "none", 0, "#b0148c") + tx(cx - 44, cy + 26, "Lam.(2) 10s 25m 15M", "start", "#b0148c", 8.5);
      if (i === 1) g += circ(cx - 6, cy, 3.5, "#111") + pth("M" + (cx - 2) + " " + (cy + 2) + " l26 -12 l-4 16Z", "none", 0, "#b0148c");
      if (i === 2) g += pth("M" + (cx - 9) + " " + cy + " h18 M" + cx + " " + (cy - 9) + " v18", "#111", 2) + [[-9, -9], [9, -9], [-9, 9], [9, 9]].map(function (d) { return circ(cx + d[0], cy + d[1], 1.6, "#111"); }).join("");
      if (i === 3) g += pth("M" + (cx - 9) + " " + cy + " h18 M" + cx + " " + (cy - 9) + " v18", "#111", 2);
      if (i === 4) g += pth("M" + (cx - 18) + " " + cy + " h36 M" + (cx - 9) + " " + (cy - 8) + " v16 M" + cx + " " + (cy - 11) + " v22 M" + (cx + 9) + " " + (cy - 8) + " v16", "#111", 2) + circ(cx, cy, 20, "none", "#111", 1).replace("/>", ' stroke-dasharray="2 3"/>');
      if (i === 5) g += tx(cx - 4, cy + 8, "12", "middle", "#111", 22, 500) + tx(cx + 14, cy + 14, "5", "middle", "#111", 13);
      if (i === 6) g += pth("M" + (x + 14) + " " + (cy + 14) + " Q" + cx + " " + (cy - 30) + " " + (x + 122) + " " + (cy + 6), "#2f6fd6", 1.6) + tx(cx, cy - 4, "20", "middle", "#2f6fd6", 11);
      if (i === 7) g += tx(cx, cy + 8, "S   M   R", "middle", "#111", 18, 500);
      if (i === 8) g += circ(cx, cy, 8, "none", "#111", 1.6) + circ(cx, cy, 1.8, "#111") + tx(cx + 14, cy + 4, "Torre", "start", "#111", 10.5);
      if (i === 9) g += circ(cx, cy - 14, 4, "none", "#b0148c", 2) + pth("M" + cx + " " + (cy - 10) + " v24 M" + (cx - 8) + " " + (cy - 2) + " h16 M" + (cx - 13) + " " + (cy + 4) + " q2 12 13 12 q11 0 13 -12", "#b0148c", 2);
    });
    return { w: 760, h: 250, svg: g, alt: "Alcuni simboli delle carte nautiche",
      cap: "Qualche simbolo delle carte nautiche. I fondali sono in metri, con i decimetri scritti più piccoli e più in basso, e sono riferiti al livello delle basse maree più basse. Tutti i simboli e le abbreviazioni sono raccolti nella pubblicazione n. 1111 dell'Istituto Idrografico della Marina." };
  };

  F.propulsioni = function () {
    var g = "", S = "#dfe6ee", T = [["Fuoribordo", "motore, piede ed elica appesi allo specchio di poppa"], ["Entrobordo", "motore dentro, linea d'asse, elica e timone separati"], ["Entrofuoribordo", "motore dentro, piede poppiero orientabile fuori"], ["Idrogetto", "aspira acqua dal fondo e la spara da poppa"]];
    T.forEach(function (t, i) {
      var x = 12 + i * 187, wl = 110;
      g += rect(x, 12, 176, 196, "#0c1b2b", LINE, 10) + rect(x, wl, 176, 98, "#0f2a44", null, 0) + pth("M" + (x + 40) + " 70 L" + (x + 170) + " 66 L" + (x + 170) + " 128 Q" + (x + 110) + " 138 " + (x + 40) + " 124Z", S, 1.4, HULL);
      if (i === 0) g += rect(x + 22, 52, 22, 34, "#9fb0c2", S, 4) + rect(x + 28, 86, 9, 52, "#9fb0c2") + circ(x + 24, 140, 7, "none", O, 2.5) + ln(x + 14, 140, x + 34, 140, O, 2.5);
      if (i === 1) g += rect(x + 96, 86, 40, 26, "#9fb0c2", S, 4) + ln(x + 96, 104, x + 40, 142, "#9fb0c2", 3) + circ(x + 38, 143, 7, "none", O, 2.5) + ln(x + 30, 137, x + 46, 149, O, 2.5) + pth("M" + (x + 22) + " 126 l-2 30 h10 l2 -30Z", S, 1.2, "#9fb0c2");
      if (i === 2) g += rect(x + 48, 86, 40, 26, "#9fb0c2", S, 4) + pth("M" + (x + 40) + " 98 h-14 v44 h10", "#9fb0c2", 7) + circ(x + 22, 144, 7, "none", O, 2.5) + ln(x + 12, 144, x + 32, 144, O, 2.5);
      if (i === 3) g += rect(x + 84, 86, 40, 24, "#9fb0c2", S, 4) + pth("M" + (x + 84) + " 128 Q" + (x + 70) + " 112 " + (x + 40) + " 112", "#9fb0c2", 8) + arrow(x + 38, 112, x + 14, 112, BLUE, 3) + arrow(x + 96, 150, x + 86, 132, BLUE, 2);
      g += tx(x + 88, 176, t[0], "middle", K, 13.5, 750);
      var words = t[1].split(" "), l1 = "", l2 = "";
      words.forEach(function (w) { if ((l1 + " " + w).length < 30 && !l2) l1 += " " + w; else l2 += " " + w; });
      g += tx(x + 88, 192, l1.trim(), "middle", DIM, 10) + tx(x + 88, 204, l2.trim(), "middle", DIM, 10);
    });
    return { w: 760, h: 220, svg: g, alt: "Quattro tipi di propulsione a motore", cap: "I quattro sistemi di propulsione, visti di fianco con la poppa a sinistra. In arancione l'elica. Con fuoribordo, piede poppiero e idrogetto si governa orientando la spinta, e quindi la barca risponde solo quando il motore spinge." };
  };

  F.cime = function () {
    var g = rect(0, 190, 760, 60, "#8d7b4a") + rect(0, 190, 760, 6, "#c9a86a"), R = "#f2e6c0", bx = 380, by = 150;
    [110, 250, 380, 510, 650].forEach(function (x) { g += rect(x - 7, 200, 14, 10, "#3a2f12", null, 3); });
    g += boat(bx, by, 90, 300, HULL, K) + [-90, 0, 90].map(function (d) { return '<ellipse cx="' + (bx + d) + '" cy="182" rx="12" ry="6" fill="#fff"/>'; }).join("");
    g += ln(bx + 140, by + 8, 650, 202, R, 2.2) + ln(bx - 140, by + 12, 110, 202, R, 2.2) + ln(bx + 120, by + 22, 380, 202, R, 2.2) + ln(bx - 124, by + 22, 380, 202, R, 2.2) + ln(bx + 100, by + 26, 510, 202, R, 2.2, "5 4") + ln(bx - 100, by + 26, 250, 202, R, 2.2, "5 4");
    g += note(600, 180, 744, 100, "Cima di prua", "", "end") + note(160, 180, 16, 100, "Cima di poppa") + note(440, 180, 560, 50, "Spring di prua", "dalla prua verso poppa") + note(320, 180, 200, 50, "Spring di poppa", "dalla poppa verso prua", "end") +
      note(505, 190, 744, 140, "Traversino", "", "end") + note(380, 176, 380, 96, "Parabordi", "", "middle");
    return { w: 760, h: 250, svg: g, alt: "Le cime di un ormeggio di fianco",
      cap: "L'ormeggio di fianco, detto all'inglese. Le cime di prua e di poppa tengono la barca accostata. Gli spring lavorano in diagonale e le impediscono di scorrere lungo la banchina. I traversini, quasi perpendicolari, si aggiungono quando serve tenerla ferma contro il vento che allontana." };
  };

  F.carene = function () {
    var g = "", S = "#dfe6ee", T = [["Dislocante", "tonda e profonda: sposta l'acqua, è lenta ma tiene il mare"], ["Planante", "a V: in velocità si solleva e scivola sull'acqua"], ["Catamarano", "due scafi stretti: stabile di forma, poco pescaggio"]];
    T.forEach(function (t, i) {
      var x = 16 + i * 248, cx = x + 116;
      g += rect(x, 14, 232, 190, "#0c1b2b", LINE, 10) + rect(x, 96, 232, 74, "#0f2a44");
      if (i === 0) g += pth("M" + (cx - 62) + " 60 L" + (cx - 62) + " 96 Q" + (cx - 60) + " 150 " + cx + " 154 Q" + (cx + 60) + " 150 " + (cx + 62) + " 96 L" + (cx + 62) + " 60Z", S, 1.6, HULL) + ln(cx, 154, cx, 166, S, 4);
      if (i === 1) g += pth("M" + (cx - 74) + " 66 L" + (cx - 72) + " 104 L" + cx + " 128 L" + (cx + 72) + " 104 L" + (cx + 74) + " 66Z", S, 1.6, HULL);
      if (i === 2) g += pth("M" + (cx - 84) + " 70 L" + (cx - 84) + " 100 Q" + (cx - 70) + " 132 " + (cx - 56) + " 100 L" + (cx - 56) + " 84 L" + (cx + 56) + " 84 L" + (cx + 56) + " 100 Q" + (cx + 70) + " 132 " + (cx + 84) + " 100 L" + (cx + 84) + " 70Z", S, 1.6, HULL);
      g += tx(cx, 46, t[0], "middle", K, 14, 750) + wrap(cx, 182, t[1], 36);
    });
    return { w: 760, h: 218, svg: g, alt: "Tre forme di carena viste in sezione", cap: "Tre carene in sezione. La velocità massima di una carena dislocante dipende dalla sua lunghezza al galleggiamento. Una carena planante ha bisogno di potenza per salire in planata, e solo allora consuma meno per ogni miglio." };
  };

  F.bandiere = function () {
    var g = "", T = [["Lettera A", "ho un sommozzatore in immersione:", "tenetevi lontani e procedete adagio"], ["Segnale del subacqueo", "rossa con striscia diagonale bianca:", "resta ad almeno 100 metri"], ["N sopra C", "sono in pericolo e chiedo", "assistenza immediata"], ["Lettera O", "uomo a mare", ""]];
    T.forEach(function (t, i) {
      var x = 14 + i * 186, fx = x + 44, fy = 34, a;
      g += rect(x, 14, 174, 190, "#0c1b2b", LINE, 10);
      if (i === 0) g += rect(fx, fy, 44, 64, "#fff") + pth("M" + (fx + 44) + " " + fy + " L" + (fx + 88) + " " + fy + " L" + (fx + 66) + " " + (fy + 32) + " L" + (fx + 88) + " " + (fy + 64) + " L" + (fx + 44) + " " + (fy + 64) + "Z", "none", 0, "#2f6fd6");
      if (i === 1) g += rect(fx, fy, 88, 64, "#d8343a") + pth("M" + fx + " " + fy + " L" + (fx + 16) + " " + fy + " L" + (fx + 88) + " " + (fy + 52) + " L" + (fx + 88) + " " + (fy + 64) + " L" + (fx + 72) + " " + (fy + 64) + " L" + fx + " " + (fy + 12) + "Z", "none", 0, "#fff");
      if (i === 2) { for (a = 0; a < 16; a++) g += rect(fx + 16 + (a % 4) * 14, fy - 6 + Math.floor(a / 4) * 8.5, 14, 8.5, (a + Math.floor(a / 4)) % 2 ? "#fff" : "#2f6fd6"); ["#2f6fd6", "#fff", "#d8343a", "#fff", "#2f6fd6"].forEach(function (c, n) { g += rect(fx + 16, fy + 36 + n * 6.8, 56, 6.8, c); }); }
      if (i === 3) g += pth("M" + fx + " " + fy + " L" + (fx + 88) + " " + fy + " L" + (fx + 88) + " " + (fy + 64) + "Z", "none", 0, "#d8343a") + pth("M" + fx + " " + fy + " L" + fx + " " + (fy + 64) + " L" + (fx + 88) + " " + (fy + 64) + "Z", "none", 0, "#f2c230");
      g += tx(x + 87, 132, t[0], "middle", K, 13, 750) + tx(x + 87, 152, t[1], "middle", DIM, 10.2) + tx(x + 87, 166, t[2], "middle", DIM, 10.2);
    });
    return { w: 760, h: 218, svg: g, alt: "Quattro segnali con bandiere", cap: "Le bandiere che un diportista deve riconoscere. La lettera A del Codice internazionale dei segnali è bianca e blu a coda di rondine. La bandiera rossa con la striscia bianca è quella che il subacqueo espone sul pallone o sulla barca d'appoggio." };
  };

  F.esame = function () {
    var g = "", y = 46, B = [["Domanda", "all'ufficio marittimo", "o alla Motorizzazione"], ["Carteggio", "si fa per primo:", "se non lo superi ti fermi"], ["Quiz base", "20 domande, 30 minuti", "al massimo 4 errori"], ["Quiz vela", "5 domande, 15 minuti", "al massimo 1 errore"], ["Prova pratica", "manovre in acqua", "con l'esaminatore"]];
    B.forEach(function (b, i) {
      var x = 14 + i * 150, hot = i > 0 && i < 4;
      g += rect(x, y, 132, 96, hot ? "#132a40" : "#0c1b2b", i === 1 ? O : LINE, 10) + tx(x + 66, y + 30, b[0], "middle", i === 1 ? O : K, 15, 800) + tx(x + 66, y + 54, b[1], "middle", DIM, 10.8) + tx(x + 66, y + 70, b[2], "middle", DIM, 10.8);
      if (i < 4) g += arrow(x + 134, y + 48, x + 148, y + 48, "#9fb0c2", 2);
    });
    g += tx(155, 30, "almeno 30 giorni", "middle", YELLOW, 11.5, 700) + tx(380, 30, "prove teoriche, nello stesso giorno", "middle", DIM, 11.5) + ln(170, 36, 590, 36, LINE, 1.2) + tx(530, 164, "solo se chiedi anche la vela", "middle", DIM, 10.8);
    g += tx(380, 196, "La domanda vale sei mesi. Una prova non superata si ripete una volta, dopo almeno 30 giorni.", "middle", K, 12);
    return { w: 760, h: 214, svg: g, alt: "Le tappe dell'esame per la patente nautica", cap: "Le tappe dell'esame. Per la patente entro 12 miglia il carteggio è un quiz di cinque quesiti in venti minuti; per il senza limiti è una prova di quattro problemi in un'ora." };
  };

  F.maltempo = function () {
    var g = "", T = [["Al mascone", "onde a 30–45° dalla prua, velocità ridotta", 35], ["Alla cappa", "prua quasi al mare, appena il motore per governare", 12], ["In fuga", "mare in poppa, frenati da cime o da un'ancora galleggiante", 180]];
    T.forEach(function (t, i) {
      var x = 14 + i * 248, cx = x + 116, cy = 118;
      g += rect(x, 14, 232, 236, "#0f2a44", LINE, 10);
      for (var y = 44; y < 190; y += 26) g += pth("M" + (x + 14) + " " + y + " q17 -8 34 0 t34 0 t34 0 t34 0 t34 0 t34 0", "#2a5a86", 1.6);
      g += arrow(x + 30, 30, x + 30, 60, BLUE, 2.6) + tx(x + 42, 42, "mare", "start", BLUE, 11);
      g += boat(cx, cy, t[2], 74, O, "#fff");
      if (i === 0) g += ln(cx, cy, cx, cy - 62, "#9fb0c2", 1, "4 4") + arc(cx, cy, 50, 0, 35, YELLOW, 2) + tx(cx + 22, cy - 56, "30–45°", "start", YELLOW, 11.5, 700);
      if (i === 2) g += ln(cx - 6, cy - 37, cx - 16, cy - 84, "#f2e6c0", 1.4) + ln(cx + 6, cy - 37, cx + 16, cy - 84, "#f2e6c0", 1.4) + pth("M" + (cx - 20) + " " + (cy - 84) + " L" + (cx + 20) + " " + (cy - 84) + " L" + cx + " " + (cy - 100) + "Z", "#fff", 1.2, "#b77d00");
      g += tx(cx, 208, t[0], "middle", K, 14, 750) + wrap(cx, 225, t[1], 36);
    });
    return { w: 760, h: 264, svg: g, alt: "Tre modi di affrontare il mare formato", cap: "Tre modi di affrontare il mare formato, visti dall'alto. La cosa da evitare sempre è restare di traverso alle onde." };
  };

  F.evoluzione = function () {
    var g = rect(0, 0, 760, 360, "#0f2a44"), cx = 400, cy = 150, R = 100, i, p;
    g += ln(cx - R, 344, cx - R, cy, "#9fb0c2", 1.4, "5 5") + circ(cx, cy, R, "none", "#9fb0c2", 1.4).replace("/>", ' stroke-dasharray="5 5"/>');
    g += boat(cx - R, 318, 0, 46, HULL, K) + boat(cx - R + 5, cy + 30, 24, 46, O, "#fff");
    for (i = 1; i < 6; i++) { p = vec(cx, cy, R, 270 + i * 60); g += boat(p[0], p[1], i * 60 + 12, 46, HULL, K); }
    g += arrow(cx - R - 22, cy + 50, cx - R - 50, cy + 58, YELLOW, 2) + tx(cx - R - 58, cy + 56, "la poppa si allarga", "end", YELLOW, 12, 700) + tx(cx - R - 58, cy + 72, "verso l'esterno", "end", YELLOW, 12, 700);
    g += circ(cx - R + 9, cy + 20, 3, "#fff") + tx(cx - R - 58, cy + 8, "la barca ruota intorno", "end", K, 12) + tx(cx - R - 58, cy + 24, "a un punto verso prua", "end", K, 12);
    g += ln(cx - R, cy + R + 30, cx + R, cy + R + 30, O, 2) + ln(cx - R, cy + R + 22, cx - R, cy + R + 38, O, 2) + ln(cx + R, cy + R + 22, cx + R, cy + R + 38, O, 2) + tx(cx + 20, cy + R + 52, "diametro di evoluzione", "middle", O, 12.5, 700);
    g += tx(cx - R - 30, 322, "timone tutto a dritta", "end", K, 12) + tx(cx + R + 34, cy - 10, "a regime la barca", "start", DIM, 11.5) + tx(cx + R + 34, cy + 6, "descrive un cerchio", "start", DIM, 11.5);
    return { w: 760, h: 360, svg: g, alt: "La curva di evoluzione di una barca", cap: "La curva di evoluzione. Messa la barra o la ruota da una parte, la barca prima scoda con la poppa verso l'esterno, poi descrive un cerchio. Il diametro del cerchio dice in quanto spazio si riesce a invertire la rotta: cresce con la velocità e si riduce dando un colpo di motore con il timone già tutto da una parte." };
  };

  F.nodi = function () {
    var g = "", R = "#f2e6c0", T = [["Gassa d'amante", "un anello che non si stringe:", "ormeggio a bitta o ad anello"], ["Nodo parlato", "due mezzi colli su un palo", "o su una draglia: i parabordi"], ["Nodo di bitta", "un giro, due otto, un mezzo collo:", "dare volta alla galloccia"],
      ["Nodo di bozza", "morde una cima tesa", "e ne prende il carico"], ["Nodo piano", "unisce due cime uguali:", "terzaroli, legature"], ["Nodo Savoia", "un otto in fondo alla scotta:", "non la fa sfilare"]];
    function rope(d, w) { return pth(d, "#081320", (w || 5) + 3.4) + pth(d, R, w || 5); }
    T.forEach(function (t, i) {
      var x = 14 + (i % 3) * 248, y = 14 + Math.floor(i / 3) * 172, cx = x + 116, cy = y + 62;
      g += rect(x, y, 232, 158, "#0c1b2b", LINE, 10) + tx(cx, y + 118, t[0], "middle", K, 13.5, 750) + tx(cx, y + 136, t[1], "middle", DIM, 10.6) + tx(cx, y + 149, t[2], "middle", DIM, 10.6);
      if (i === 0) g += rect(cx + 20, cy - 26, 26, 56, "#9fb0c2", null, 8) + rope("M" + (cx - 100) + " " + cy + " L" + (cx - 28) + " " + cy) + rope("M" + (cx - 22) + " " + cy + " C" + (cx - 4) + " " + (cy - 44) + " " + (cx + 66) + " " + (cy - 40) + " " + (cx + 66) + " " + cy + " C" + (cx + 66) + " " + (cy + 40) + " " + (cx - 4) + " " + (cy + 44) + " " + (cx - 22) + " " + cy, 4.5) + circ(cx - 26, cy, 9, R, "#081320", 2) + rope("M" + (cx - 30) + " " + (cy + 7) + " l-14 14", 4);
      if (i === 1) g += rect(cx - 100, cy - 30, 200, 12, "#9fb0c2", null, 6) + rope("M" + (cx - 14) + " " + (cy - 36) + " l8 24") + rope("M" + (cx + 4) + " " + (cy - 36) + " l8 24") + rope("M" + (cx - 16) + " " + (cy - 30) + " l30 12", 4) + rope("M" + (cx - 4) + " " + (cy - 12) + " L" + (cx - 4) + " " + (cy + 6), 4.5) + rect(cx - 16, cy + 4, 24, 40, "#fff", "#081320", 11);
      if (i === 2) g += rect(cx - 12, cy - 6, 24, 34, "#9fb0c2", null, 4) + rect(cx - 62, cy - 12, 124, 14, "#c9d3de", null, 7) + rope("M" + (cx - 104) + " " + (cy + 34) + " L" + (cx - 24) + " " + (cy + 12)) + rope("M" + (cx - 24) + " " + (cy + 12) + " L" + (cx + 44) + " " + (cy - 20), 4.6) + rope("M" + (cx + 44) + " " + (cy + 10) + " L" + (cx - 44) + " " + (cy - 20), 4.6) + rope("M" + (cx - 44) + " " + (cy + 10) + " L" + (cx + 40) + " " + (cy - 16), 4.6);
      if (i === 3) g += rope("M" + (cx - 104) + " " + (cy - 6) + " L" + (cx + 104) + " " + (cy - 6), 8) + [-34, -20, 14].map(function (d) { return rope("M" + (cx + d - 5) + " " + (cy - 18) + " l10 24", 4.2); }).join("") + rope("M" + (cx + 22) + " " + (cy + 6) + " Q" + (cx + 60) + " " + (cy + 30) + " " + (cx + 100) + " " + (cy + 36), 4.2) + arrow(cx - 60, cy + 30, cx - 96, cy + 30, YELLOW, 2) + tx(cx - 56, cy + 34, "tiro", "start", YELLOW, 11);
      if (i === 4) g += rope("M" + (cx - 104) + " " + (cy - 10) + " C" + (cx - 20) + " " + (cy - 10) + " " + (cx + 30) + " " + (cy - 16) + " " + (cx + 30) + " " + cy + " C" + (cx + 30) + " " + (cy + 16) + " " + (cx - 20) + " " + (cy + 10) + " " + (cx - 104) + " " + (cy + 10), 4.6) + pth("M" + (cx + 104) + " " + (cy - 10) + " C" + (cx + 20) + " " + (cy - 10) + " " + (cx - 30) + " " + (cy - 16) + " " + (cx - 30) + " " + cy + " C" + (cx - 30) + " " + (cy + 16) + " " + (cx + 20) + " " + (cy + 10) + " " + (cx + 104) + " " + (cy + 10), "#081320", 8) + pth("M" + (cx + 104) + " " + (cy - 10) + " C" + (cx + 20) + " " + (cy - 10) + " " + (cx - 30) + " " + (cy - 16) + " " + (cx - 30) + " " + cy + " C" + (cx - 30) + " " + (cy + 16) + " " + (cx + 20) + " " + (cy + 10) + " " + (cx + 104) + " " + (cy + 10), "#fe8b3c", 4.6);
      if (i === 5) g += rect(cx + 34, cy - 24, 14, 48, "#9fb0c2", null, 5) + rope("M" + (cx + 104) + " " + cy + " L" + (cx + 2) + " " + cy) + rope("M" + cx + " " + cy + " C" + (cx - 10) + " " + (cy - 30) + " " + (cx - 40) + " " + (cy - 28) + " " + (cx - 30) + " " + cy + " C" + (cx - 20) + " " + (cy + 28) + " " + (cx - 56) + " " + (cy + 30) + " " + (cx - 60) + " " + cy + " C" + (cx - 62) + " " + (cy - 18) + " " + (cx - 44) + " " + (cy - 10) + " " + (cx - 30) + " " + cy, 4.4) + rope("M" + (cx - 62) + " " + (cy + 6) + " l-22 16", 4.2);
    });
    return { w: 760, h: 372, svg: g, alt: "Sei nodi marinari e il loro uso", cap: "I sei nodi e il lavoro che fanno. Sono disegni d'insieme, per riconoscerli: come si eseguono è scritto qui sotto, passo per passo, e si impara solo con una cima in mano." };
  };

  F.provamotore = function () {
    var g = rect(0, 0, 760, 330, "#0f2a44"), S = [[98, 128], [191, 140], [320, 50], [650, 90], [500, 205], [307, 209]],
      T = ["Controlli e messa in moto", "Disormeggio, uscita a lento moto", "Rotta alla bussola, accostate", "Uomo a mare: recupero", "Arresto, ancoraggio simulato", "Rientro e ormeggio"];
    g += rect(0, 0, 60, 250, "#3b4a3a") + rect(60, 150, 76, 10, "#8a8f98") + rect(60, 200, 76, 10, "#8a8f98") + tx(30, 112, "PORTO", "middle", "#c8d2c2", 11, 700);
    g += pth("M124 180 C200 180 200 70 320 50 S560 30 650 90 S640 200 500 205 S250 215 130 190", O, 2.4).replace("/>", ' stroke-dasharray="7 6"/>');
    g += boat(98, 180, 90, 40, HULL, K) + boat(427, 38, 95, 40, HULL, K) + boat(661, 168, 200, 40, HULL, K) + boat(400, 209, 268, 40, HULL, K);
    g += circ(706, 96, 7, "none", "#ff7a3a", 3.4) + tx(706, 80, "salvagente", "middle", "#ffb48a", 11) + ln(500, 216, 500, 236, "#f2e6c0", 1.4, "3 3") + pth("M493 236 q7 8 14 0 M500 228 v12", "#f2e6c0", 1.8);
    g += rect(0, 250, 760, 80, "#0c1b2b");
    S.forEach(function (p, i) {
      var lx = 22 + (i % 3) * 250, ly = 276 + Math.floor(i / 3) * 30;
      g += circ(p[0], p[1], 11, O, "#0b1622", 1.5) + tx(p[0], p[1] + 4.5, i + 1, "middle", "#0b1622", 12.5, 800);
      g += circ(lx, ly, 10, O) + tx(lx, ly + 4.5, i + 1, "middle", "#0b1622", 12, 800) + tx(lx + 18, ly + 4.5, T[i], "start", K, 12.5, 600);
    });
    return { w: 760, h: 330, svg: g, alt: "Lo svolgimento tipico della prova pratica a motore, visto dall'alto",
      cap: "Una prova pratica a motore, vista dall'alto. L'ordine e il numero delle manovre li decide l'esaminatore: questo è lo schema più comune. In ogni fase conta più la calma che la velocità." };
  };

  F.provavela = function () {
    var g = rect(0, 0, 760, 340, "#0f2a44"), P = [[330, 306], [226, 202], [330, 98], [500, 98], [590, 196], [496, 300]], i;
    function sail(x, y, h, d) {                               // a boat with its boom on the leeward side; wind from the top
      var port = ((360 - h) % 360) > 180, b = vec(x, y, 26, h + 180 + (port ? -d : d));
      return boat(x, y, h, 44, HULL, K) + ln(x, y, b[0], b[1], "#fff", 2.6);
    }
    for (i = 0; i < 4; i++) g += arrow(120 + i * 150, 14, 120 + i * 150, 44, BLUE, 2.4);
    g += tx(700, 34, "vento", "end", BLUE, 12.5, 700);
    g += pth("M" + P.map(function (p) { return p[0] + " " + p[1]; }).join(" L"), O, 2.2).replace("/>", ' stroke-dasharray="7 6"/>');
    g += sail(278, 254, 315, 12) + sail(278, 150, 45, 12) + sail(416, 98, 90, 45) + sail(546, 148, 138, 65) + sail(542, 250, 222, 70);
    [[226, 202, "virata"], [590, 196, "abbattuta"]].forEach(function (v) { g += circ(v[0], v[1], 7, YELLOW, "#0b1622", 1.5) + tx(v[0] + (v[0] < 300 ? -14 : 14), v[1] + 4, v[2], v[0] < 300 ? "end" : "start", YELLOW, 12.5, 750); });
    g += tx(246, 270, "bolina, mure a dritta", "end", K, 11.5) + tx(246, 140, "bolina, mure a sinistra", "end", K, 11.5) + tx(416, 76, "traverso", "middle", K, 11.5) + tx(586, 136, "lasco", "start", K, 11.5) + tx(586, 262, "gran lasco", "start", K, 11.5);
    g += circ(330, 306, 5, "#fff") + tx(330, 328, "partenza", "middle", DIM, 11) + circ(496, 300, 5, "#fff") + tx(496, 322, "si orza, prua al vento: si ammaina", "middle", DIM, 11);
    return { w: 760, h: 340, svg: g, alt: "Il giro delle andature nella prova pratica a vela",
      cap: "Il giro delle andature che di solito viene chiesto nella prova a vela: due bordi di bolina con una virata, poi si poggia al traverso e al lasco, si abbatte e si torna. A ogni cambio di andatura le vele vanno regolate senza che nessuno lo ricordi." };
  };

  window.PN_figs = { F: F, note: note, panel: panel, wrap: wrap, cloud: cloud, HULL: HULL };
  window.PN_fig = function (el) {
    if (el.dataset.ready) return;
    var f = F[el.dataset.fig];
    if (!f) return;
    var r = f();
    el.dataset.ready = "1";
    el.innerHTML = '<svg viewBox="0 0 ' + r.w + " " + r.h + '" role="img" aria-label="' + r.alt.replace(/"/g, "") + '">' + r.svg + "</svg><figcaption>" + r.cap + "</figcaption>";
  };
})();
