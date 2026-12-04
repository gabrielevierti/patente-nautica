/* patentenautica: illustrated figures, part three. Rules of the road, weather, navigation and chart work. */
(function () {
  "use strict";
  var FG = window.PN_figs, F = FG.F, note = FG.note, A = window.PN_art, X = window.PN_demos;
  var P = A.P, R = A.R, C = A.C, T = A.T, G = A.g, I = A.I, O = "#fe8b3c", K = "#dfe6ee", DIM = "#7f93a8", GREEN = "#35d07f", RED = "#ff5a5f", BLUE = "#6db7ff", YELLOW = "#ffd24a", LINE = "#1f3550", BG = "#0a1826", RAD = Math.PI / 180;
  var arrow = X.arrow, boat = X.boat, vec = X.vec;
  function panel(x, y, w, h, title) { return R(x, y, w, h, "#0f2233", 12, LINE, 1.2) + (title ? T(x + w / 2, y + 24, title, 13.5, "#fff", "middle", 800) : ""); }
  function poly(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }
  function sea(x, y, w, h) { return R(x, y, w, h, "#123a5c", 10); }
  function d3(a) { return X.d3(a); }

  // ---------------------------------------------------------------- 06 rules of the road
  F.incontri = function () {
    var g = R(0, 0, 760, 330, BG);
    g += panel(10, 10, 240, 310, "Rotte opposte") + sea(22, 44, 216, 230);
    g += boat(110, 230, 0, 40, "#f5f7fa", "#33465a") + boat(150, 90, 180, 40, "#f5f7fa", "#33465a") + P("M110 205 Q112 160 136 132", "none", O, 2.5, ' stroke-dasharray="5 4"') + P("M150 115 Q148 160 124 188", "none", O, 2.5, ' stroke-dasharray="5 4"');
    g += T(130, 296, "accostano entrambe a dritta", 12, K, "middle", 700);
    g += panel(260, 10, 240, 310, "Rotte incrociate") + sea(272, 44, 216, 230);
    g += boat(330, 240, 0, 40, "#f5f7fa", "#33465a") + boat(440, 150, 270, 40, "#f5f7fa", "#33465a") + C(457, 150, 4, RED) + P("M330 215 Q340 160 400 130 L470 120", "none", O, 2.5, ' stroke-dasharray="5 4"') + T(330, 268, "manovra", 11, O, "middle", 800) + T(440, 184, "mantiene", 11, GREEN, "middle", 800);
    g += T(380, 296, "chi ha l'altra a dritta le passa di poppa", 12, K, "middle", 700);
    g += panel(510, 10, 240, 310, "Sorpasso") + sea(522, 44, 216, 230);
    g += boat(630, 110, 0, 40, "#f5f7fa", "#33465a") + boat(630, 236, 0, 40, "#f5f7fa", "#33465a") + P("M630 212 Q632 170 670 150 L670 110", "none", O, 2.5, ' stroke-dasharray="5 4"') + X.sector(630, 110, 70, 112.5, 247.5, "#fff", 0.12) + T(630, 268, "chi raggiunge si tiene lontano", 12, K, "middle", 700) + T(630, 296, "anche se va a vela", 12, DIM, "middle");
    return { w: 760, h: 330, svg: g, alt: "Le tre situazioni di incontro tra navi a motore", cap: "Le tre situazioni base tra navi a motore. Di prua: tutte e due a dritta. In rotta incrociata: manovra chi vede l'altra sulla propria dritta, cioè chi vede il suo fanale rosso, e le passa di poppa. Nel sorpasso: chi arriva dal settore del coronamento si tiene lontano, qualunque nave sia." };
  };
  F.suoni = function () {
    var g = R(0, 0, 760, 380, BG), rows = [["•", "Accosto a dritta"], ["• •", "Accosto a sinistra"], ["• • •", "Macchine indietro"], ["• • • • •", "Non capisco le tue intenzioni"], ["▬", "Mi avvicino a una curva cieca"], ["▬ ▬ •", "Ti supero sulla tua dritta"], ["▬ ▬ • •", "Ti supero sulla tua sinistra"], ["▬ • ▬ •", "D'accordo per il sorpasso"]];
    var fog = [["▬", "Nave a motore con abbrivo", "ogni 2 min"], ["▬ ▬", "Nave a motore ferma", "ogni 2 min"], ["▬ • •", "Vela, pesca, non governa, ecc.", "ogni 2 min"], ["▬ • • •", "Nave rimorchiata", "ogni 2 min"], ["campana 5 s", "All'ancora", "ogni minuto"], ["3 colpi + campana + 3 colpi", "Incagliata", "ogni minuto"]];
    function sig(x, y, code) {
      if (code.indexOf("campana") >= 0 || code.indexOf("colpi") >= 0) return G(x + 14, y - 4, 0.4, 0, I.bell()) + T(x + 34, y + 1, code, 11.5, YELLOW, "start", 700);
      var o = "", cx = x; code.split(" ").forEach(function (c) { if (c === "•") { o += R(cx, y - 7, 12, 10, O, 3); cx += 18; } else { o += R(cx, y - 7, 46, 10, O, 3); cx += 52; } }); return o;
    }
    g += panel(10, 10, 370, 360, "Segnali di manovra, navi in vista") + panel(390, 10, 360, 360, "Visibilità ridotta");
    rows.forEach(function (r, i) { var y = 64 + i * 38; g += sig(26, y, r[0]) + T(370, y + 2, r[1], 12.5, K, "end", 650); });
    fog.forEach(function (r, i) { var y = 64 + i * 50; g += sig(406, y, r[0]) + T(406, y + 22, r[1], 12.5, K, "start", 700) + T(736, y + 22, r[2], 11.5, DIM, "end"); });
    g += R(30, 360, 12, 8, O, 2) + T(48, 368, "breve, circa 1 s", 11, DIM, "start") + R(160, 360, 40, 8, O, 2) + T(206, 368, "prolungato, 4–6 s", 11, DIM, "start");
    return { w: 760, h: 380, svg: g, alt: "Tabella dei segnali sonori", cap: "I segnali sonori del regolamento. A sinistra quelli che si danno tra navi in vista, quando si manovra; a destra quelli per la nebbia, ripetuti a intervalli. Un trucco per i primi tre: uno, due, tre suoni brevi per dritta, sinistra, indietro." };
  };
  F.canale = function () {
    var g = "<defs>" + A.grad("cnsea", [[0, "#0d2b47"], [1, "#1d4f7a"]]) + "</defs>" + R(0, 0, 760, 400, "url(#cnsea)");
    g += P("M0 0 L760 0 L760 70 L470 70 L430 120 L330 120 L290 70 L0 70Z", "#d8c38a") + T(380, 40, "PORTO", 14, "#5a4010", "middle", 800);
    g += P("M330 120 L300 400 M430 120 L470 400", "none", "#9fc5e8", 1, ' stroke-dasharray="6 6" opacity="0.6"');
    function lat(x, y, red) { return red ? R(x - 8, y - 22, 16, 22, "#e0453a", 2) + R(x - 6, y - 30, 12, 8, "#e0453a", 1) : P("M" + (x - 9) + " " + y + " L" + (x + 9) + " " + y + " L" + x + " " + (y - 26) + "Z", "#2fa65a") + P("M" + (x - 6) + " " + (y - 28) + " L" + (x + 6) + " " + (y - 28) + " L" + x + " " + (y - 38) + "Z", "#2fa65a"); }
    [[310, 170], [295, 250], [285, 330]].forEach(function (p) { g += lat(p[0], p[1], true); });
    [[452, 170], [466, 250], [478, 330]].forEach(function (p) { g += lat(p[0], p[1], false); });
    g += boat(380, 360, 0, 40, "#f5f7fa", "#33465a") + arrow(380, 330, 380, 280, "#fff", 2.5) + T(380, 392, "entrando dal mare", 11.5, "#fff", "middle", 750);
    g += C(140, 220, 26, "#7a6a4a") + T(140, 266, "scoglio", 11, "#e6dcc6", "middle");
    g += R(132, 150, 16, 28, "#111", 1) + R(132, 164, 16, 14, "#f2c230") + P("M134 146 L146 146 L140 136Z M134 134 L146 134 L140 124Z", "#111") + T(140, 118, "cardinale nord", 11, "#fff", "middle", 700) + T(140, 104, "si passa a nord", 10.5, DIM, "middle");
    g += R(612, 230, 16, 30, "#111", 1) + R(612, 240, 16, 8, "#e0453a") + C(620, 222, 5, "#111") + C(620, 212, 5, "#111") + T(620, 282, "pericolo isolato", 11, "#fff", "middle", 700);
    g += R(372, 220, 16, 30, "#fff", 2) + R(372, 220, 5, 30, "#e0453a") + R(383, 220, 5, 30, "#e0453a") + C(380, 212, 6, "#e0453a") + T(380, 208 - 14, "acque sicure", 11, "#fff", "middle", 700).replace('y="194"', 'y="198"');
    g += T(250, 360, "rosso a sinistra", 12, "#ffb4ae", "end", 750) + T(510, 360, "verde a dritta", 12, "#8ff0b8", "start", 750);
    return { w: 760, h: 400, svg: g, alt: "Avvicinamento a un porto con il segnalamento IALA A", cap: "Entrando in porto dal mare, nella regione A: boe rosse cilindriche a sinistra e verdi coniche a dritta. Al centro del canale una boa di acque sicure. Lo scoglio è segnato da un cardinale nord, che si lascia passando a nord; la secca a destra da un segnale di pericolo isolato." };
  };
  F.faro = function () {
    var g = A.scene(760, 360, 230, "night", 0) + A.coast(0, 160, 230, 50, "#1f2a24", 4) + A.lighthouse(90, 230, 1.4, true);
    g += R(200, 20, 540, 120, "rgba(10,24,38,0.9)", 12, LINE, 1) + T(220, 46, "Lam.(3) 15s 52m 24M", 18, YELLOW, "start", 800);
    var x0 = 220, sc = 33;
    for (var s = 0; s <= 15; s++) g += P("M" + (x0 + s * sc) + " 66 L" + (x0 + s * sc) + " " + (s % 5 ? 70 : 74), "none", DIM, 1) + (s % 5 ? "" : T(x0 + s * sc, 88, s + " s", 10, DIM));
    [0, 2, 4].forEach(function (t0) { g += R(x0 + t0 * sc, 96, sc * 0.6, 18, YELLOW, 3); });
    g += R(x0, 120, 15 * sc, 2, "#2a4560") + T(x0 + 7.5 * sc, 134, "periodo: 15 secondi, poi tutto si ripete", 11.5, K, "middle", 650);
    g += P("M150 222 L740 290", "none", "#fff3b0", 1.5, ' opacity="0.5" stroke-dasharray="4 6"') + A.motorboat(660, 300, 0.5, {}) + T(560, 330, "la luce si vede se sei entro la portata luminosa", 12, K, "middle", 650) + T(560, 348, "e oltre l'orizzonte non c'è (portata geografica)", 12, DIM, "middle");
    g += note(100, 180, 220, 190, "52 m: altezza della luce", "sul livello del mare") + T(220, 160, "24 M: portata nominale", 12.5, K, "start", 750);
    return { w: 760, h: 360, svg: g, alt: "Un faro e la sua caratteristica", cap: "Come si legge la scritta di un faro sulla carta. Lam.(3) 15s: gruppi di tre lampi bianchi che si ripetono ogni 15 secondi. 52m: altezza della luce. 24M: portata nominale. Per riconoscerlo di notte si conta, con l'orologio, il periodo e il numero di lampi." };
  };

  // ---------------------------------------------------------------- 07 weather
  F.isobare = function () {
    var g = R(0, 0, 760, 360, "#f3f1ea"), i;
    for (i = 0; i < 5; i++) g += '<ellipse cx="220" cy="190" rx="' + (40 + i * 34) + '" ry="' + (30 + i * 26) + '" fill="none" stroke="#5b6e82" stroke-width="1.4"/>' + T(220 + 40 + i * 34, 186, 996 + i * 4, 10, "#5b6e82", "start");
    for (i = 0; i < 4; i++) g += '<ellipse cx="590" cy="180" rx="' + (60 + i * 60) + '" ry="' + (50 + i * 50) + '" fill="none" stroke="#5b6e82" stroke-width="1.4"/>';
    g += T(220, 202, "B", 34, "#d9483b", "middle", 800) + T(590, 194, "A", 34, "#1d4f7a", "middle", 800);
    [0, 60, 120, 180, 240, 300].forEach(function (a) { var r = 120, p = [220 + Math.sin(a * RAD) * r * 1.2, 190 - Math.cos(a * RAD) * r * 0.9], d = a - 70, q = [p[0] + Math.sin(d * RAD) * -34, p[1] - Math.cos(d * RAD) * -34]; g += arrow(p[0], p[1], q[0], q[1], "#3b77c4", 2.6); });
    [30, 150, 270].forEach(function (a) { var p = [590 + Math.sin(a * RAD) * 110, 180 - Math.cos(a * RAD) * 90], d = a + 110, q = [p[0] + Math.sin(d * RAD) * 26, p[1] - Math.cos(d * RAD) * 26]; g += arrow(p[0], p[1], q[0], q[1], "#3b77c4", 1.8); });
    g += T(220, 340, "Bassa: vento forte, giro antiorario verso il centro", 12.5, "#33465a", "middle", 750) + T(590, 340, "Alta: vento debole, giro orario verso l'esterno", 12.5, "#33465a", "middle", 750);
    g += T(380, 40, "isobare fitte = vento forte", 13, "#d9483b", "middle", 800);
    return { w: 760, h: 360, svg: g, alt: "Carta delle isobare con una bassa e un'alta pressione", cap: "Una carta del tempo semplificata. Intorno alla bassa pressione le isobare sono fitte e il vento gira forte in senso antiorario, entrando un po' verso il centro. Intorno all'alta sono larghe, il vento è debole e gira in senso orario. Nell'emisfero sud i versi si invertono." };
  };
  F.onda = function () {
    var g = R(0, 0, 760, 330, BG), pts = [];
    for (var x = 40; x <= 720; x += 4) pts.push([x, 170 - 60 * Math.cos((x - 160) / 340 * 2 * Math.PI)]);
    g += P(poly(pts) + " L720 300 L40 300Z", "#1d4f7a") + P(poly(pts), "none", "#cfe7f6", 3) + P("M40 170 L720 170", "none", DIM, 1, ' stroke-dasharray="4 5"');
    g += C(160, 110, 5, O) + C(500, 110, 5, O) + C(330, 230, 5, BLUE);
    g += P("M160 92 L500 92", "none", O, 2) + P("M160 84 L160 100 M500 84 L500 100", "none", O, 2) + T(330, 84, "lunghezza d'onda: da cresta a cresta", 12.5, O, "middle", 750);
    g += P("M600 110 L600 230", "none", YELLOW, 2) + P("M592 110 L608 110 M592 230 L608 230", "none", YELLOW, 2) + T(612, 166, "altezza:", 12.5, YELLOW, "start", 750) + T(612, 184, "dal cavo alla cresta", 12.5, YELLOW, "start", 750);
    g += T(160, 70, "cresta", 12, K, "middle", 700) + T(330, 256, "cavo", 12, K, "middle", 700) + T(40, 320, "Il periodo è il tempo, in secondi, tra il passaggio di due creste nello stesso punto.", 12, DIM, "start");
    return { w: 760, h: 330, svg: g, alt: "Le parti di un'onda", cap: "Le misure di un'onda: altezza, lunghezza, periodo. Le previsioni danno l'altezza significativa, cioè la media del terzo più alto delle onde: una ogni tanto è molto più alta. Onde corte e ripide sono più scomode e pericolose di onde lunghe della stessa altezza." };
  };
  F.letturabollettino = function () {
    var g = R(0, 0, 760, 340, BG), parts = [["MAR TIRRENO CENTRALE:", "#9fc5e8", "la zona"], ["NW 5", O, "vento da nord-ovest, forza 5 Beaufort"], ["IN AUMENTO 6,", YELLOW, "tendenza: arriverà a forza 6"], ["MARE MOLTO MOSSO,", BLUE, "Douglas 4: onde da 1,25 a 2,5 m"], ["NUVOLOSO CON ROVESCI,", "#c9d1da", "il tempo"], ["VISIBILITÀ DISCRETA.", "#8ff0b8", "fin dove vedi"]];
    function line(y, list) { return '<text x="40" y="' + y + '" font-size="16" font-weight="800">' + list.map(function (p) { return '<tspan fill="' + p[1] + '">' + p[0] + " </tspan>"; }).join("") + "</text>"; }
    g += R(20, 24, 720, 82, "#06121e", 10, LINE, 1) + line(58, parts.slice(0, 3)) + line(88, parts.slice(3));
    parts.forEach(function (p, i) { var x = 40 + (i % 2) * 360, y = 146 + Math.floor(i / 2) * 44; g += R(x, y - 16, 8, 22, p[1], 2) + T(x + 18, y - 1, p[0].replace(/[,:.]$/, ""), 13, p[1], "start", 800) + T(x + 18, y + 16, p[2], 12, K, "start"); });
    g += T(20, 326, "Sopra la previsione ci sono sempre gli avvisi di burrasca e la situazione generale; sotto, la tendenza per le 12 ore successive.", 12, DIM, "start");
    return { w: 760, h: 340, svg: g, alt: "Come si legge una riga del bollettino del mare", cap: "Una riga del bollettino Meteomar, pezzo per pezzo. La direzione del vento è quella da cui viene; la forza è in gradi Beaufort; lo stato del mare segue la scala Douglas. Se c'è scritto in aumento, la decisione si prende sul valore più alto." };
  };

  // ---------------------------------------------------------------- 08 navigation
  F.globo = function () {
    var g = R(0, 0, 760, 360, BG), cx = 220, cy = 180, r = 150, i;
    g += "<defs>" + A.rgrad("glob", [[0, "#3f86b8"], [1, "#0d2b47"]]) + "</defs>" + C(cx, cy, r, "url(#glob)", "#9fc5e8", 1.5);
    for (i = -60; i <= 60; i += 30) { var y = cy - Math.sin(i * RAD) * r, rx = Math.cos(i * RAD) * r; g += '<ellipse cx="' + cx + '" cy="' + y.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + (rx * 0.18).toFixed(1) + '" fill="none" stroke="' + (i === 0 ? YELLOW : "#9fc5e8") + '" stroke-width="' + (i === 0 ? 2.4 : 1) + '"/>'; }
    for (i = 0; i < 180; i += 30) g += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + Math.abs(Math.cos(i * RAD) * r).toFixed(1) + '" ry="' + r + '" fill="none" stroke="' + (i === 90 ? O : "#9fc5e8") + '" stroke-width="' + (i === 90 ? 2.4 : 1) + '"/>';
    var lat = 42, px = cx + 60, py = cy - Math.sin(lat * RAD) * r;
    g += P("M" + cx + " " + cy + " L" + px + " " + py, "none", "#fff", 1.4, ' stroke-dasharray="3 3"') + C(px, py, 6, RED) + T(px + 10, py - 6, "un punto", 12, "#fff", "start", 800);
    g += T(cx + r * 0.5, cy + 42, "equatore, 0°", 12, YELLOW, "middle", 700) + T(cx, cy - r - 10, "Polo Nord", 12, K, "middle", 700) + T(cx - 18, cy + r + 22, "meridiano di Greenwich", 12, O, "middle", 700);
    g += panel(420, 30, 320, 300, "Due numeri per ogni punto");
    g += T(440, 80, "Latitudine", 15, YELLOW, "start", 800) + T(440, 102, "quanto sei a nord o a sud dell'equatore", 12, K, "start") + T(440, 122, "da 0° a 90°, N o S", 12, DIM, "start");
    g += T(440, 166, "Longitudine", 15, O, "start", 800) + T(440, 188, "quanto sei a est o a ovest di Greenwich", 12, K, "start") + T(440, 208, "da 0° a 180°, E o W", 12, DIM, "start");
    g += R(440, 236, 280, 70, "#06121e", 8) + T(580, 266, "42° 31',4 N", 18, "#fff", "middle", 800) + T(580, 292, "010° 22',6 E", 18, "#fff", "middle", 800);
    return { w: 760, h: 360, svg: g, alt: "Paralleli, meridiani, latitudine e longitudine", cap: "Paralleli e meridiani formano il reticolo che dà a ogni punto della Terra due coordinate. Si scrive sempre prima la latitudine. Un primo di latitudine è un miglio nautico, ovunque." };
  };
  F.bussolaparti = function () {
    var g = R(0, 0, 760, 360, BG), cx = 230, cy = 190;
    g += P("M" + (cx - 120) + " " + (cy + 20) + " Q" + cx + " " + (cy + 150) + " " + (cx + 120) + " " + (cy + 20) + "Z", "#2b2f36", "#11151a", 2);
    g += '<ellipse cx="' + cx + '" cy="' + (cy + 20) + '" rx="120" ry="34" fill="#cfe7f6" fill-opacity="0.35" stroke="#9fc5e8" stroke-width="2"/>';
    g += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="96" ry="26" fill="#f4f1e6" stroke="#33465a" stroke-width="1.5"/>';
    for (var a = 0; a < 360; a += 30) { var p = [cx + Math.sin(a * RAD) * 84, cy - Math.cos(a * RAD) * 22]; g += T(p[0], p[1] + 4, a === 0 ? "N" : String(a / 10), 9, "#33465a", "middle", 700); }
    g += P("M" + cx + " " + (cy - 26) + " L" + cx + " " + (cy - 60), "none", RED, 3) + P("M" + (cx - 140) + " " + (cy + 20) + " L" + (cx - 160) + " " + (cy + 20) + " M" + (cx + 140) + " " + (cy + 20) + " L" + (cx + 160) + " " + (cy + 20), "none", "#9aa6b3", 4) + R(cx - 20, cy + 120, 40, 90, "#3b4450", 4);
    g += note(cx, cy - 60, 430, 60, "Linea di fede", "indica la prua: lì si legge la prora") + note(cx + 60, cy - 8, 430, 120, "Rosa graduata", "con gli aghi magnetici sotto, gira libera") + note(cx + 100, cy + 40, 430, 180, "Mortaio pieno di liquido", "smorza le oscillazioni") + note(cx + 150, cy + 20, 430, 240, "Sospensione cardanica", "tiene la rosa orizzontale") + note(cx + 20, cy + 160, 430, 300, "Chiesuola", "la colonnina che la sostiene");
    return { w: 760, h: 360, svg: g, alt: "Le parti di una bussola magnetica", cap: "Una bussola magnetica di bordo. La rosa resta orientata al nord magnetico mentre la barca le gira intorno; la prora si legge sulla linea di fede. Ferro, motori, casse acustiche e telefoni vicino alla bussola la fanno deviare." };
  };
  F.prorarotta = function () {
    var g = R(0, 0, 760, 360, BG), o = [200, 300];
    g += sea(10, 10, 740, 340) + P("M" + o[0] + " 340 L" + o[0] + " 30", "none", "#9fc5e8", 1.4, ' stroke-dasharray="5 5"') + T(o[0], 26, "Nv", 13, "#9fc5e8", "middle", 800);
    var pv = 40, sc = 8, rv = 52, a = vec(o[0], o[1], 230, pv), b = vec(o[0], o[1], 230, rv);
    g += arrow(o[0], o[1], a[0], a[1], "#fff", 3) + T(a[0] + 6, a[1], "prora vera " + d3(pv), 13, "#fff", "start", 800);
    g += arrow(o[0], o[1], b[0], b[1], O, 3) + T(b[0] + 6, b[1] + 6, "rotta vera " + d3(rv), 13, O, "start", 800);
    g += boat(o[0] + 40, o[1] - 50, pv, 40, "#f5f7fa", "#33465a");
    var arc1 = vec(o[0], o[1], 70, 0), arc2 = vec(o[0], o[1], 70, pv), arc3 = vec(o[0], o[1], 120, pv), arc4 = vec(o[0], o[1], 120, rv);
    g += P("M" + arc1[0] + " " + arc1[1] + " A70 70 0 0 1 " + arc2[0].toFixed(1) + " " + arc2[1].toFixed(1), "none", "#fff", 1.6) + P("M" + arc3[0].toFixed(1) + " " + arc3[1].toFixed(1) + " A120 120 0 0 1 " + arc4[0].toFixed(1) + " " + arc4[1].toFixed(1), "none", YELLOW, 3) + T(o[0] + 112, o[1] - 120, "scarroccio +12°", 12.5, YELLOW, "start", 800);
    for (var i = 0; i < 3; i++) g += arrow(560 + i * 20, 60 + i * 40, 520 + i * 20, 80 + i * 40, BLUE, 3);
    g += T(560, 200, "vento da sinistra:", 12.5, BLUE, "middle", 750) + T(560, 218, "spinge la barca a dritta", 12.5, BLUE, "middle", 750);
    g += T(400, 330, "rotta = prora + scarroccio (con il suo segno)", 13, K, "middle", 700);
    return { w: 760, h: 360, svg: g, alt: "Prora vera, rotta vera e scarroccio", cap: "La prora è dove punta la barca, la rotta è dove va davvero. Il vento la fa scivolare sottovento: l'angolo tra le due è lo scarroccio, positivo se la barca è spinta a dritta. Con la corrente si aggiunge la deriva, che si risolve con il triangolo delle correnti." };
  };
  F.giornale = function () {
    var g = R(0, 0, 760, 360, "#f6f2e4");
    g += R(20, 20, 380, 320, "#fffdf6", 6, "#c9bfa4", 1.2) + T(40, 48, "Giornale di bordo", 16, "#33465a", "start", 800);
    var head = ["Ora", "Prora", "Velocità", "Posizione"], rows = [["09:00", "—", "—", "uscita porto"], ["09:00", "090°", "6 kn", "punto certo"], ["10:00", "090°", "6 kn", "stimato"], ["10:30", "045°", "6 kn", "accostata"], ["11:30", "045°", "6 kn", "stimato"]];
    head.forEach(function (h, i) { g += T(40 + i * 86, 80, h, 12, "#5b6e82", "start", 800); });
    rows.forEach(function (r, j) { r.forEach(function (c, i) { g += T(40 + i * 86, 108 + j * 30, c, 12.5, "#33465a", "start", i === 0 ? 800 : 500); }); g += P("M36 " + (116 + j * 30) + " L384 " + (116 + j * 30), "none", "#e2d9c2", 1); });
    g += T(40, 300, "Una riga ogni ora e a ogni cambio di rotta.", 12, "#5b6e82", "start", 650) + T(40, 320, "Se l'elettronica si spegne, si riparte da qui.", 12, "#5b6e82", "start", 650);
    var o = [460, 290], p1 = [460 + 120, 290], p2 = [p1[0] + 60, 290], p3 = [p2[0] + 85, 290 - 85];
    g += R(420, 20, 320, 320, "#eef5f9", 6, "#9fb0c2", 1) + P(poly([o, p1, p2, p3]), "none", "#c2410c", 2.4);
    [[o, "09:00"], [p1, "10:00"], [p2, "10:30"], [p3, "11:30"]].forEach(function (q, i) { g += (i === 0 ? C(q[0][0], q[0][1], 6, "#c2410c") : P("M" + (q[0][0] - 6) + " " + (q[0][1] - 6) + " l12 12 m0 -12 l-12 12", "none", "#c2410c", 2.4)) + T(q[0][0], q[0][1] + 22, q[1], 11.5, "#33465a", "middle", 800); });
    g += T(580, 48, "il percorso stimato sulla carta", 12.5, "#33465a", "middle", 750);
    return { w: 760, h: 360, svg: g, alt: "Giornale di bordo e punti stimati sulla carta", cap: "La navigazione stimata in pratica: ogni riga del giornale diventa un tratto sulla carta. Partendo da un punto certo, rotta per velocità per tempo dà il punto stimato, che si segna con una crocetta e l'ora accanto." };
  };
  F.strumenti = function () {
    var g = R(0, 0, 760, 330, BG), items = [["gps", "GPS e plotter", "posizione, rotta e velocità sul fondo"], ["sounder", "Ecoscandaglio", "profondità sotto lo scafo"], ["clock", "Solcometro", "velocità sull'acqua, miglia percorse"], ["radar", "Radar", "echi di coste e navi, di notte e nella nebbia"], ["vhf", "VHF con AIS", "nome, rotta e velocità delle navi vicine"], ["compass", "Bussola", "funziona anche senza corrente"]];
    items.forEach(function (it, i) { var x = 14 + (i % 3) * 248, y = 14 + Math.floor(i / 3) * 156; g += R(x, y, 236, 146, "#0f2233", 12, LINE, 1.2) + G(x + 50, y + 70, 1.1, 0, I[it[0]]()) + T(x + 98, y + 58, it[1], 15, "#fff", "start", 800) + FG.wrap(x + 160, y + 82, it[2], 22, K, 11.5); });
    return { w: 760, h: 330, svg: g, alt: "Gli strumenti elettronici di bordo", cap: "Gli strumenti di bordo e che cosa dicono. Tutti tranne la bussola hanno bisogno di corrente: per questo la bussola resta lo strumento principale e la posizione si segna anche sulla carta." };
  };
  F.elencofari = function () {
    var g = R(0, 0, 760, 300, "#f6f2e4"), cols = [["N.", 50], ["Nome e posizione", 160], ["Caratteristica", 150], ["Alt.", 60], ["Port.", 60], ["Descrizione", 240]];
    var x = 20; cols.forEach(function (c) { g += R(x, 40, c[1], 34, "#33465a") + T(x + 8, 62, c[0], 12.5, "#fff", "start", 800); x += c[1]; });
    var row = ["1234", "Capo Lanterna · 42°34',2 N 010°06',0 E", "Lam.(3) 15s · settore rosso 140°–170°", "52", "24", "Torre bianca con fasce rosse, 30 m"];
    x = 20; cols.forEach(function (c, i) { g += R(x, 74, c[1], 70, "#fffdf6", 0, "#c9bfa4", 1) + FG.wrap(x + c[1] / 2, 98, row[i], Math.floor(c[1] / 7.2), "#33465a", 11.5); x += c[1]; });
    var notes = [[62, "numero"], [180, "dove si trova"], [325, "come lampeggia e i settori"], [420, "metri sul mare"], [480, "miglia"], [610, "come appare di giorno"]];
    notes.forEach(function (n, i) { var y = 180 + (i % 2) * 40; g += P("M" + n[0] + " 146 L" + n[0] + " " + (y - 14), "none", "#c2410c", 1.4) + T(n[0], y, n[1], 12, "#c2410c", "middle", 750); });
    return { w: 760, h: 300, svg: g, alt: "Come si legge una riga dell'Elenco dei fari", cap: "Una riga dell'Elenco dei fari e segnali da nebbia, inventata ma fatta come quelle vere. Il numero è lo stesso che si trova accanto al faro su alcune carte; da qui si ricavano settori, aspetto diurno e segnali da nebbia, che la carta non riporta per intero." };
  };

  // ---------------------------------------------------------------- 09 chart work
  F.attrezzi = function () {
    var g = R(0, 0, 760, 330, "#f6f2e4") + R(20, 20, 720, 290, "#eef5f9", 8, "#9fb0c2", 1);
    for (var x = 60; x < 740; x += 80) g += P("M" + x + " 20 L" + x + " 310", "none", "#c9d3dd", 1);
    g += G(170, 140, 2.6, 0, I.setsquare()) + G(260, 190, 2.2, 20, I.setsquare()) + G(430, 160, 2.6, -18, I.dividers()) + G(620, 160, 2.2, 10, I.dividers()) + G(660, 230, 1.6, 0, I.pencil()) + R(380, 240, 60, 24, "#f4f4f4", 4, "#b8c0c8", 1) + R(480, 230, 60, 70, "#2b2f36", 6) + R(488, 238, 44, 16, "#9ee6b0", 2);
    g += T(210, 300, "due squadrette nautiche", 12.5, "#33465a", "middle", 800) + T(420, 50, "compasso a punte fisse", 12.5, "#33465a", "middle", 800) + T(630, 70, "compasso con la mina", 12.5, "#33465a", "middle", 800) + T(410, 290, "gomma", 12, "#33465a", "middle", 700) + T(510, 316, "calcolatrice", 12, "#33465a", "middle", 700).replace('y="316"', 'y="306"') + T(690, 300, "matita 2B", 12, "#33465a", "middle", 700);
    return { w: 760, h: 330, svg: g, alt: "Gli strumenti da carteggio", cap: "Tutto quello che serve per il carteggio, anche all'esame: due squadrette nautiche, un compasso a punte fisse per le distanze, uno con la mina per gli archi, matita morbida ben appuntita, gomma, una calcolatrice non programmabile. E la carta pulita." };
  };
  F.foglio = function () {
    var g = R(0, 0, 760, 340, "#fffdf6") + R(20, 20, 720, 300, "none", 6, "#c9bfa4", 1.2) + T(40, 50, "Partenza dallo Scoglio del Gabbiano alle 09:30 per il Faro di Punta Corallo. V = 8 kn, consumo 12 l/h", 13, "#33465a", "start", 750);
    var rows = [["1", "Distanza", "compasso sulla scala delle latitudini", "10,0 M"], ["2", "Ora di arrivo", "10 ÷ 8 = 1,25 h = 1 h 15 min", "10:45"], ["3", "Carburante", "12 × 1,25 × 1,3", "19,5 l"], ["4", "Partenza", "compasso sulle due scale", "42° 37',5 N · 010° 22',0 E"], ["5", "Arrivo", "compasso sulle due scale", "42° 32',4 N · 010° 33',6 E"]];
    rows.forEach(function (r, i) { var y = 76 + i * 46; g += R(36, y, 688, 40, i % 2 ? "#f6f2e4" : "#fffdf6", 6, "#e2d9c2", 1) + C(58, y + 20, 13, O) + T(58, y + 25, r[0], 13, "#0b1622", "middle", 800) + T(84, y + 25, r[1], 13.5, "#33465a", "start", 800) + T(210, y + 25, r[2], 12.5, "#5b6e82", "start") + T(712, y + 25, r[3], 14, "#c2410c", "end", 800); });
    return { w: 760, h: 340, svg: g, alt: "Il foglio di un quiz di carteggio entro 12 miglia", cap: "Le cinque risposte del quiz di carteggio entro 12 miglia, con il ragionamento accanto. Per ognuna c'è una piccola tolleranza: tre decimi di miglio sulle distanze, tre decimi di primo sulle coordinate." };
  };
  F.trenord = function () {
    var g = R(0, 0, 760, 360, BG), o = [260, 320], L = 280, d = 8, de = 6, pr = 50;
    function ray(a, col, lab, w) { var p = vec(o[0], o[1], L, a); return P("M" + o[0] + " " + o[1] + " L" + p[0].toFixed(1) + " " + p[1].toFixed(1), "none", col, w || 2.4) + T(p[0], p[1] - 8, lab, 13.5, col, "middle", 800); }
    g += ray(0, "#9fc5e8", "Nv") + ray(d, "#8ff0b8", "Nm") + ray(d + de, YELLOW, "Nb");
    var q = vec(o[0], o[1], L * 0.74, pr); g += arrow(o[0], o[1], q[0], q[1], O, 3.4) + T(q[0] + 10, q[1], "prora", 13.5, O, "start", 800);
    function arc(r, a0, a1, col, lab) { var p0 = vec(o[0], o[1], r, a0), p1 = vec(o[0], o[1], r, a1), m = vec(o[0], o[1], r + 16, (a0 + a1) / 2); return P("M" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + " A" + r + " " + r + " 0 0 1 " + p1[0].toFixed(1) + " " + p1[1].toFixed(1), "none", col, 2.4) + T(m[0], m[1], lab, 12.5, col, "middle", 800); }
    g += arc(220, 0, d, "#8ff0b8", "d") + arc(190, d, d + de, YELLOW, "δ") + arc(110, 0, pr, "#9fc5e8", "Pv") + arc(140, d + de, pr, YELLOW, "Pb");
    g += R(470, 40, 270, 270, "#0f2233", 12, LINE, 1) + T(490, 70, "Nv nord vero, della carta", 12.5, "#9fc5e8", "start", 700) + T(490, 94, "Nm nord magnetico", 12.5, "#8ff0b8", "start", 700) + T(490, 118, "Nb nord della bussola di bordo", 12.5, YELLOW, "start", 700);
    g += T(490, 158, "d declinazione: tra Nv e Nm", 12.5, K, "start") + T(490, 180, "δ deviazione: tra Nm e Nb", 12.5, K, "start") + T(490, 222, "Pv = Pb + δ + d", 16, O, "start", 800) + T(490, 250, "Pb = Pv − d − δ", 16, O, "start", 800) + T(490, 286, "est positivo, ovest negativo", 12, DIM, "start");
    return { w: 760, h: 360, svg: g, alt: "Nord vero, nord magnetico e nord bussola", cap: "I tre nord e le due correzioni. La prora si può misurare da ciascuno dei tre: vera dalla carta, magnetica dal nord magnetico, bussola da quello che legge la bussola di bordo. Qui declinazione e deviazione sono tutte e due verso est, cioè positive." };
  };
  F.triangolocorrenti = function () {
    var g = R(0, 0, 760, 360, BG), P0 = [170, 240], C1 = vec(P0[0], P0[1], 80, 200), B1 = vec(P0[0], P0[1], 300, 58);
    g += sea(10, 10, 740, 340) + P("M" + P0[0] + " 340 L" + P0[0] + " 30", "none", "#9fc5e8", 1.2, ' stroke-dasharray="5 5"') + T(P0[0], 26, "N", 13, "#9fc5e8", "middle", 800);
    g += arrow(P0[0], P0[1], C1[0], C1[1], BLUE, 3) + arrow(C1[0], C1[1], B1[0], B1[1], "#fff", 3) + arrow(P0[0], P0[1], B1[0], B1[1], O, 3.4);
    g += T((P0[0] + C1[0]) / 2 - 12, (P0[1] + C1[1]) / 2 + 8, "corrente", 13, BLUE, "end", 800) + T((P0[0] + C1[0]) / 2 - 12, (P0[1] + C1[1]) / 2 + 24, "Dc, Vc", 12, BLUE, "end");
    g += T((C1[0] + B1[0]) / 2 + 30, (C1[1] + B1[1]) / 2 + 20, "moto proprio: Pv, Vp", 13, "#fff", "start", 800) + T((P0[0] + B1[0]) / 2 - 20, (P0[1] + B1[1]) / 2 - 16, "moto effettivo: Rv, Ve", 13, O, "end", 800);
    g += C(P0[0], P0[1], 6, "#fff") + T(P0[0] + 12, P0[1] + 18, "partenza", 12, K, "start", 700) + C(B1[0], B1[1], 6, O) + T(B1[0] + 10, B1[1] - 6, "dove sei dopo un'ora", 12, K, "start", 700);
    g += R(470, 210, 270, 120, "#0f2233", 12, LINE, 1) + T(490, 238, "Disegnato per un'ora:", 13, "#fff", "start", 800) + T(490, 262, "le velocità diventano miglia.", 12.5, K, "start") + T(490, 290, "Effettivo = proprio + corrente", 14, O, "start", 800) + T(490, 314, "6 grandezze: con 4 trovi le altre 2", 12, DIM, "start");
    return { w: 760, h: 360, svg: g, alt: "Il triangolo delle correnti", cap: "Il triangolo delle correnti. Il moto della barca sul fondo è la somma del suo moto nell'acqua e del moto dell'acqua stessa. Se conosci quattro delle sei grandezze, con squadrette e compasso trovi le altre due." };
  };
  F.interc = function () {
    var g = R(0, 0, 760, 360, BG), Ap = [120, 300], Bp = [420, 90], B1 = [420, 150], E = [200, 244];
    g += sea(10, 10, 740, 340) + P("M" + Ap[0] + " " + Ap[1] + " L" + Bp[0] + " " + Bp[1], "none", "#fff", 1.6, ' stroke-dasharray="6 5"') + T(250, 186, "congiungente", 12, "#fff", "middle", 700);
    g += arrow(Bp[0], Bp[1], 420, 260, "#ff5a5f", 2.6) + T(436, 220, "rotta dell'altra unità", 12, "#ffb4ae", "start", 700);
    g += P("M" + E[0] + " " + E[1] + " L" + B1[0] + " " + B1[1], "none", YELLOW, 2.4) + T(300, 214, "la tua velocità in un'ora", 12, YELLOW, "middle", 700);
    var I0 = [420, 232]; g += arrow(Ap[0], Ap[1], I0[0], I0[1], O, 3) + T(260, 288, "la tua prora, parallela a E–B1", 12.5, O, "middle", 800);
    [[Ap, "A"], [Bp, "B"], [B1, "B1"], [E, "E"], [I0, "I"]].forEach(function (p) { g += C(p[0][0], p[0][1], 6, "#fff") + T(p[0][0] + 10, p[0][1] - 8, p[1], 14, "#fff", "start", 800); });
    g += R(480, 30, 260, 150, "#0f2233", 12, LINE, 1) + T(500, 58, "B1: dove sarà l'altra tra un'ora", 12, K, "start") + T(500, 82, "E: dove il compasso, aperto", 12, K, "start") + T(500, 100, "della tua velocità e puntato", 12, K, "start") + T(500, 118, "in B1, taglia la congiungente", 12, K, "start") + T(500, 150, "I: il punto d'incontro", 13, O, "start", 800);
    return { w: 760, h: 360, svg: g, alt: "La costruzione dell'intercettazione", cap: "La costruzione dell'intercettazione. Il segmento da E a B1 dà la direzione da tenere; riportata da A, incontra la rotta dell'altra unità nel punto I. Se la manovra è giusta, l'altra unità si vede sempre con lo stesso rilevamento." };
  };
})();
