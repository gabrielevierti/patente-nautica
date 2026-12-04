/* patentenautica: interactive demos, part three. Safety, boat handling, sailing, rules. */
(function () {
  "use strict";
  var X = window.PN_demos, D = X.D, K = X.K, O = X.O, DIM = X.DIM, GREEN = X.GREEN, RED = X.RED, YELLOW = X.YELLOW, BLUE = X.BLUE, SEA = X.SEA, LINE = X.LINE, RAD = X.RAD;
  var clamp = X.clamp, num = X.num, norm = X.norm, d3 = X.d3, ln = X.ln, pth = X.pth, tx = X.tx, circ = X.circ, rect = X.rect, pol = X.pol, arrow = X.arrow, boat = X.boat, sector = X.sector, craft = X.craft, key = X.key, vec = X.vec;
  function waves(W, H) { var g = ""; for (var y = 34; y < H; y += 46) g += pth("M0 " + y + " q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0", "#16395a", 1.2); return g; }
  function windArrow(x, y, from, label) { var a = vec(x, y, 26, from), b = vec(x, y, -8, from); return arrow(a[0], a[1], b[0], b[1], BLUE, 3) + tx(x, y + 46, label || "vento", "middle", BLUE, 11.5); }

  // ---------------------------------------------------------------- a player for manoeuvres: boats that follow keyframes, with a caption per step
  // scene: { name, wind, boats: [[kind, colour, keys]], caps: [[from t, text]], back(t), front(t, poses) }
  function player(h, W, H, scenes, label) {
    var tf = 0, play = false, last = null;
    h.select("sc", label || "Manovra", scenes.map(function (s, n) { return [n, s.name]; }), "0");
    var sl = h.slider("t", "Tempo", 0, 100, 1, 0, function (v) { return v + "%"; });
    h.el.querySelector('input[type="range"]').addEventListener("input", function () { play = false; tf = h.state.t / 100; });
    var btn = h.button("Avvia", function () { if (tf >= 1) tf = 0; play = !play; });
    h.onDraw(function (s) {
      var sc = scenes[+s.sc];
      if (last !== s.sc) { tf = 0; play = false; sl.set(0); last = s.sc; }
      var g = rect(0, 0, W, H, SEA) + waves(W, H) + (sc.back ? sc.back(tf) : "") + (sc.wind != null ? windArrow(52, 44, sc.wind) : ""), poses = [];
      sc.boats.forEach(function (b) {
        var d = "";
        for (var q = 0; q <= tf + 0.001; q += 0.02) { var p = key(b[2], q); d += (d ? " L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
        g += pth(d, b[1] === O ? "#fe8b3c" : "#6db7ff", 2, "none", "2 6");
        poses.push(key(b[2], tf));
      });
      if (sc.front) g += sc.front(tf, poses);
      sc.boats.forEach(function (b, n) { g += craft(b[0], poses[n], b[1], sc.wind == null ? 0 : sc.wind); });
      h.svg(W, H, g, sc.name);
      var step = 0;
      sc.caps.forEach(function (c, n) { if (tf >= c[0]) step = n; });
      btn.textContent = play ? "Pausa" : tf >= 1 ? "Rivedi" : "Avvia";
      h.readout("<b>Passo " + (step + 1) + " di " + sc.caps.length + ".</b> " + sc.caps[step][1]);
    });
    h.animate(function (time, dt) {
      if (!play) return;
      tf = Math.min(1, tf + dt / (scenes[+h.state.sc].dur || 12));
      sl.set(Math.round(tf * 100));
      if (tf >= 1) play = false;
      h.update();
    });
  }
  // a boat that steers: steps are { r: rudder -1..1, until(state) } or { home: [x, y], until }. The turn rate follows the rudder with a delay, like a real hull.
  function simulate(start, steps) {
    var st = { x: start[0], y: start[1], h: start[2], w: 0 }, pts = [[0, st.x, st.y, st.h]], T = 0, dt = 0.04, V = 60, WMAX = 42, TAU = 0.9, marks = [];
    steps.forEach(function (sp) {
      var n = 0;
      while (n++ < 1600 && !sp.until(st)) {
        var want = sp.home ? clamp((((Math.atan2(sp.home[0] - st.x, -(sp.home[1] - st.y)) / RAD - st.h + 540) % 360) - 180) * 3, -WMAX, WMAX) : sp.r * WMAX;
        st.w += (want - st.w) * dt / TAU; st.h += st.w * dt;
        var p = pol(V * dt * (sp.slow || 1), st.h); st.x += p[0]; st.y += p[1]; T += dt;
        if (n % 3 === 0) pts.push([T, st.x, st.y, st.h]);
      }
      pts.push([T, st.x, st.y, st.h]);
      marks.push(T);
    });
    pts.forEach(function (p) { p[0] /= T; });
    return { keys: pts, marks: marks.map(function (m) { return m / T; }) };
  }

  // ================================================================ safety
  var BANDS = ["Entro 300 metri", "Entro 1 miglio", "Entro 3 miglia", "Entro 6 miglia", "Entro 12 miglia", "Entro 50 miglia", "Senza limiti"];
  var GEAR = [                                   // item, then what is needed in each band: "" nothing, "P" one per person, "T" for everybody, a number, or 1 for yes
    ["Giubbotto di salvataggio da almeno 100 N", "", "P", "P", "P", "", "", ""], ["Giubbotto di salvataggio da almeno 150 N, con luce automatica", "", "", "", "", "P", "P", "P"],
    ["Salvagente anulare con cima", "", 1, 1, 1, 1, 1, 1], ["Boetta luminosa per il salvagente", "", "", "", 1, 1, 1, 1],
    ["Zattera costiera", "", "", "", "", "T", "", ""], ["Zattera di salvataggio", "", "", "", "", "", "T", "T"],
    ["Boette fumogene", "", "", 1, 2, 2, 2, 2], ["Fuochi a mano a luce rossa", "", "", 2, 2, 2, 2, 3], ["Razzi a paracadute a luce rossa", "", "", "", 2, 2, 2, 3],
    ["Estintori (se c'è un motore)", "", "s", "s", "s", "s", "s", "s"], ["Pompa o altro attrezzo per svuotare la sentina", "", "s", "s", "s", "s", "s", "s"], ["Pallone nero di fonda (unità oltre 7 m)", "", "s", "s", "s", "s", "s", "s"],
    ["Fanali regolamentari", "", "", "s", "s", "s", "s", "s"], ["Fischio, e campana se oltre 12 m", "", "", "s", "s", "s", "s", "s"],
    ["Bussola e tabella delle deviazioni", "", "", "", "", "s", "s", "s"], ["Orologio", "", "", "", "", "s", "s", "s"], ["Tabella dei segnali del Colreg", "", "", "", "", "s", "s", "s"], ["Apparato VHF", "", "", "", "", "s", "s", "s"],
    ["Barometro", "", "", "", "", "", "s", "s"], ["Binocolo", "", "", "", "", "", "s", "s"], ["Scandaglio", "", "", "", "", "", "s", "s"], ["Carte nautiche della zona e strumenti da carteggio", "", "", "", "", "", "s", "s"],
    ["Cassetta di pronto soccorso", "", "", "", "", "", "s", "s"], ["GPS", "", "", "", "", "", "s", "s"], ["Riflettore radar", "", "", "", "", "", "s", "s"], ["EPIRB", "", "", "", "", "", "", "s"]
  ];
  D.dotazioni = function (h) {
    h.select("b", "Fin dove navighi", BANDS.map(function (b, n) { return [n, b]; }), "3");
    h.slider("p", "Persone a bordo", 1, 12, 1, 4, function (v) { return String(v); });
    h.check("sail", "Barca a vela", false);
    h.caption("Le dotazioni dipendono da quanto ti allontani davvero dalla costa, non dalla barca. È la tabella in vigore dal 21 ottobre 2024 per natanti e imbarcazioni in uso privato.");
    h.onDraw(function (s) {
      var b = +s.b, rows = GEAR.filter(function (g) { return g[b + 1] !== ""; }).map(function (g) {
        var v = g[b + 1], q = v === "P" ? s.p + " (uno a persona)" : v === "T" ? "per " + s.p + " persone" : v === "s" ? "" : String(v);
        return "<li>" + g[0] + (q ? ": <b style=\"color:#fe8b3c\">" + q + "</b>" : "") + "</li>";
      });
      if (s.sail && b >= 4) rows.push("<li>Imbragatura di sicurezza con cordone: <b style=\"color:#fe8b3c\">" + (b === 4 ? 1 : 2) + "</b></li>");
      h.html("<p><b>" + BANDS[b] + "</b></p>" + (rows.length ? "<ul>" + rows.join("") + "</ul>" : "<p>Nessuna dotazione obbligatoria, di giorno e con tempo buono. Un giubbotto per ciascuno resta la cosa più sensata da portare.</p>"));
      h.readout(b === 4 ? "Entro 12 miglia la zattera costiera può essere sostituita dal battello di servizio, e un gommone con marcatura CE di categoria A, B o C può farne a meno portando il kit di sopravvivenza e un estintore in più."
        : b >= 5 ? "Oltre le 12 miglia serve la zattera d'altura; la costiera è ammessa solo restando nell'area di soccorso nazionale con un apparato che trasmette la posizione. " + (b === 6 ? "L'EPIRB può essere sostituito da un telefono satellitare che invia la richiesta di soccorso." : "")
        : b >= 2 ? "I fuochi a mano possono essere sostituiti da un dispositivo luminoso a LED omologato. Tutti i segnali hanno una scadenza stampata sopra: scaduti non valgono." : "");
    });
  };
  var FIRES = [
    ["Legno, tessuti, carta", "A", [1, 1, 1, 0, 1], "Materiali solidi che fanno brace. L'acqua è l'estinguente migliore perché raffredda; la CO₂ spegne la fiamma ma non la brace."],
    ["Benzina, gasolio, olio", "B", [0, 1, 1, 1, 1], "Liquidi infiammabili. Mai acqua: il carburante galleggia e l'incendio si allarga. Si soffoca con schiuma, polvere o CO₂."],
    ["Gas della cucina", "C", [0, 0, 1, 1, 0], "Prima di tutto chiudi la bombola: finché il gas esce, spegnere la fiamma serve a poco e può causare un'esplosione. Poi polvere o CO₂."],
    ["Quadro elettrico o batterie", "E", [0, 0, 1, 1, 0], "Stacca la corrente dallo staccabatteria. Mai acqua né schiuma su impianti sotto tensione: conducono. La CO₂ non lascia residui."],
    ["Olio in padella", "F", [0, 0, 0, 0, 1], "Mai acqua: l'olio bollente esplode in una fiammata. Spegni il fornello e copri con un coperchio o con la coperta antifiamma."]
  ];
  D.estintori = function (h) {
    h.select("f", "Che cosa brucia", FIRES.map(function (f, n) { return [n, f[0]]; }), "1");
    h.caption("Un incendio ha bisogno di tre cose insieme: combustibile, ossigeno e calore. Ogni estinguente toglie una delle tre. Sceglierne uno sbagliato può peggiorare le cose.");
    h.onDraw(function (s) {
      var f = FIRES[+s.f], names = ["Acqua", "Schiuma", "Polvere", "CO₂", "Coperta antifiamma"], how = ["raffredda", "soffoca e raffredda", "soffoca, blocca la reazione", "soffoca", "soffoca"];
      h.html("<table><tr><th>Estinguente</th><th>Come agisce</th><th>Su questo incendio</th></tr>" + names.map(function (n, i) {
        return "<tr><td>" + n + "</td><td>" + how[i] + '</td><td class="' + (f[2][i] ? "yes" : "no") + '">' + (f[2][i] ? "Sì" : "No") + "</td></tr>";
      }).join("") + "</table>");
      h.readout("<b>Classe " + f[1] + ".</b> " + f[3] + " L'estintore si punta alla base delle fiamme, stando sopravvento.");
    });
  };
  D.uomoamare = function (h) {
    var W = 640, H = 360, mob = [210, 130];
    function scene(name, steps, caps, dur) {
      var r = simulate([90, 130, 90], steps);
      return { name: name, dur: dur, boats: [["motore", O, r.keys]], caps: caps.map(function (c, n) { return [n ? r.marks[n - 1] : 0, c]; }),
        back: function () { return ln(40, 130, 600, 130, "#35506e", 1.2, "3 7") + tx(596, 122, "rotta iniziale", "end", DIM, 11); },
        front: function (t) { return t >= r.marks[0] ? circ(mob[0], mob[1], 8, "none", O, 4) + circ(mob[0], mob[1], 8, "none", "#fff", 4).replace("/>", ' stroke-dasharray="6 6.5"/>') + tx(mob[0], mob[1] - 16, "uomo a mare", "middle", "#fff", 11.5, 700) : ""; } };
    }
    var fall = function (s) { return s.x >= mob[0]; }, near = function (s) { return Math.hypot(s.x - mob[0], s.y - mob[1]) < 26; };
    player(h, W, H, [
      scene("Curva di Williamson", [{ r: 0, until: fall }, { r: 1, until: function (s) { return s.h >= 150; } }, { r: -1, until: function (s) { return s.h <= -70; } }, { home: mob, slow: 0.7, until: near }],
        ["Qualcuno cade in acqua. Chi lo vede grida «uomo a mare!», lancia il salvagente anulare e non lo perde più di vista. Sul GPS si preme il tasto MOB.",
          "Timone tutto dalla parte in cui è caduto, così la poppa e l'elica si allontanano da lui.",
          "Quando la prua ha girato di 60° rispetto alla rotta iniziale, timone tutto dalla parte opposta.",
          "La barca si ritrova sulla propria scia, in rotta opposta: ridurre la velocità e avvicinarsi piano, con il naufrago sottovento e l'elica ferma negli ultimi metri."], 16),
      scene("Curva di Anderson (giro completo)", [{ r: 0, until: fall }, { r: 1, until: function (s) { return s.h >= 330; } }, { home: mob, slow: 0.7, until: near }],
        ["Uomo a mare: grido d'allarme, salvagente in acqua, una persona che non stacca gli occhi dal naufrago.",
          "Timone tutto dalla parte in cui è caduto e si continua a girare per circa 250°: è la manovra più rapida, adatta a barche piccole e veloci e quando il naufrago è in vista.",
          "A fine giro il naufrago è di prua: si riduce la velocità e ci si avvicina controvento, motore in folle negli ultimi metri."], 13)
    ]);
    h.caption("Due modi per tornare su una persona caduta in mare. La curva di Williamson riporta la barca esattamente sulla propria scia: serve quando il naufrago non si vede più, di notte o con la nebbia.");
  };
  D.mayday = function (h) {
    var box = h.html(
      '<p style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' +
      '<label>Chiamata <select id="my-k" class="lm-in"><option value="m">MAYDAY: pericolo grave e imminente</option><option value="p">PAN PAN: urgenza</option><option value="s">SÉCURITÉ: avviso di sicurezza</option></select></label>' +
      '<label>Nome <input id="my-n" type="text" value="Stella Maris" maxlength="22"></label><label>Persone <input id="my-p" type="number" min="1" max="20" value="4" style="width:4.5em"></label></p>' +
      '<p><label style="display:block">Posizione <input id="my-pos" type="text" value="42° 31\' Nord, 010° 45\' Est, tre miglia a sud di Punta Corallo" style="width:100%" maxlength="90"></label></p>' +
      '<p><label style="display:block">Che cosa succede <input id="my-w" type="text" value="incendio a bordo" style="width:100%" maxlength="70"></label></p><div class="lm-script" id="my-out"></div>');
    box.querySelectorAll("input, select").forEach(function (i) {
      i.style.cssText += ";background:#1a3350;color:#e7ebf0;border:1px solid #35506e;border-radius:7px;padding:5px 8px;font:inherit;margin-top:3px";
      i.addEventListener("input", paint);
    });
    function v(id) { return box.querySelector("#" + id).value.replace(/[<>&]/g, ""); }
    function paint() {
      var k = v("my-k"), n = v("my-n").toUpperCase(), out;
      if (k === "m") out = "<b>MAYDAY MAYDAY MAYDAY</b>\nQUI " + n + ", " + n + ", " + n + "\n<b>MAYDAY</b> " + n + "\nPOSIZIONE: " + v("my-pos") + "\n" + v("my-w").toUpperCase() + "\nCHIEDO ASSISTENZA IMMEDIATA\n" + v("my-p") + " PERSONE A BORDO\nPASSO";
      else if (k === "p") out = "<b>PAN PAN, PAN PAN, PAN PAN</b>\nA TUTTE LE STAZIONI, A TUTTE LE STAZIONI, A TUTTE LE STAZIONI\nQUI " + n + ", " + n + ", " + n + "\nPOSIZIONE: " + v("my-pos") + "\n" + v("my-w").toUpperCase() + "\nCHIEDO ASSISTENZA\n" + v("my-p") + " PERSONE A BORDO\nPASSO";
      else out = "<b>SÉCURITÉ, SÉCURITÉ, SÉCURITÉ</b>\nA TUTTE LE STAZIONI, A TUTTE LE STAZIONI, A TUTTE LE STAZIONI\nQUI " + n + ", " + n + ", " + n + "\nAVVISO DI SICUREZZA: " + v("my-w").toUpperCase() + "\nPOSIZIONE: " + v("my-pos") + "\nTERMINATO";
      box.querySelector("#my-out").innerHTML = out;
      h.readout(k === "m" ? "<b>MAYDAY</b> si usa solo se la barca o una persona sono in pericolo grave e imminente: incendio, falla che non si controlla, uomo a mare. Ha la precedenza su tutte le altre comunicazioni."
        : k === "p" ? "<b>PAN PAN</b> è il messaggio di urgenza: c'è un problema serio per la barca o per una persona, ma il pericolo non è immediato. Per esempio un'avaria al motore lontano dalla costa o un malore."
        : "<b>SÉCURITÉ</b> annuncia un avviso che riguarda la sicurezza di chi naviga: un pericolo alla deriva, un fanale spento, un avviso di burrasca. Lo trasmettono di solito le stazioni costiere.");
    }
    h.caption("Canale 16 del VHF, potenza alta, parla lentamente e in modo chiaro. Con un VHF dotato di DSC si preme prima per cinque secondi il tasto rosso DISTRESS, poi si fa la chiamata a voce. Scrivi i tuoi dati e leggi il messaggio.");
    h.onDraw(paint);
  };

  var CASES = [
    ["Apri il vano motore di un entrobordo a benzina e senti odore di carburante.", ["Non avvio. Apro tutto, ventilo e cerco la perdita", "Avvio subito, così l'aspiratore porta via i vapori", "Accendo la luce del vano per vedere meglio"], "I vapori di benzina ristagnano in basso e basta una scintilla: quella del motorino di avviamento o di un interruttore."],
    ["In navigazione vedi fumo e fiamme uscire dal vano motore, a poppa.", ["Fermo il motore, chiudo il carburante, metto la prua al vento e scarico l'estintore senza spalancare il portello", "Spalanco il portello per vedere dove brucia", "Accelero verso il porto più vicino"], "Il fuoco va tenuto sottovento e privato di ossigeno e di carburante. Aprire il portello gli dà aria."],
    ["Il pagliolo è bagnato e l'acqua in sentina sta salendo.", ["Giubbotti a tutti, pompa in funzione, cerco l'entrata partendo dalle prese a mare", "Aspetto di capire se sale ancora", "Chiamo subito il MAYDAY e abbandono la barca"], "Quasi sempre è un tubo o una presa a mare: si chiude la valvola. La chiamata di soccorso si fa in tempo, ma la barca non si abbandona finché galleggia."],
    ["A bassa velocità tocchi il fondo e la barca si ferma su un banco di sabbia.", ["Folle. Controllo persone, scafo e sentina, poi provo a uscire da dove sono venuto", "Do tutta la potenza in avanti per scavalcare il banco", "Do tutta marcia indietro senza guardare"], "Prima si capisce se ci sono danni e dov'è l'acqua profonda. Forzare con il motore peggiora l'incaglio e può aspirare sabbia."],
    ["Una persona cade in mare dal lato sinistro mentre navighi a motore.", ["Grido l'allarme, timone a sinistra, lancio il salvagente e qualcuno non la perde di vista", "Fermo il motore e aspetto che torni a nuoto", "Timone a dritta per allontanare la barca"], "Accostando dal lato della caduta la poppa e l'elica si allontanano dalla persona, e la barca comincia già a tornare indietro."],
    ["Il motore si ferma e non riparte. Il vento ti sta portando verso gli scogli, a duecento metri.", ["Do fondo all'ancora subito, poi chiamo sul canale 16", "Provo a riavviare finché la batteria regge", "Aspetto di vedere dove mi porta il vento"], "L'ancora è il freno di emergenza. Fermata la barca c'è tempo per chiamare e per guardare il motore."],
    ["Entri in un banco di nebbia fitta, a motore.", ["Riduco la velocità, accendo i fanali, do un suono prolungato ogni due minuti e metto una vedetta a prua", "Mantengo la velocità per uscirne in fretta", "Spengo il motore per sentire meglio e resto fermo senza segnali"], "Con visibilità ridotta bisogna poter fermarsi nello spazio che si vede, e farsi vedere e sentire."],
    ["Di notte vedi salire un razzo rosso all'orizzonte.", ["Rilevo la direzione, avviso la Guardia Costiera sul canale 16 o al 1530 e, se posso, mi dirigo sul posto", "Non faccio nulla: sarà una festa", "Rispondo con un altro razzo rosso"], "Un razzo rosso è un segnale di pericolo. Chi lo vede ha l'obbligo di dare l'allarme e di prestare soccorso se può farlo senza grave rischio."]
  ];
  D.emergenze = function (h) {
    var n = -1, order, score = 0, done = 0;
    function next() {
      n = (n + 1) % CASES.length;
      var c = CASES[n];
      order = [0, 1, 2].sort(function () { return Math.random() - 0.5; });
      h.html('<p style="color:#9fb0c2;font:700 .78rem var(--sans);letter-spacing:.06em;text-transform:uppercase">Situazione ' + (n + 1) + " di " + CASES.length + '</p><p style="font-size:1.08rem;line-height:1.5">' + c[0] + "</p>");
      h.readout("Qual è la prima cosa da fare?");
      h.opts(order.map(function (i) { return c[1][i]; }), order.indexOf(0), function (ok) { done++; if (ok) score++; h.readout((ok ? '<span class="ok">Giusto.</span> ' : '<span class="bad">No.</span> ') + c[2] + " (" + score + " giuste su " + done + ")"); });
    }
    h.button("Prossima situazione", next);
    h.caption("Otto emergenze, una alla volta. In mare non c'è tempo di consultare un manuale: conta avere già deciso che cosa si fa per primo.");
    h.onDraw(function () {});
    next();
  };

  // ================================================================ boat handling
  D.ormeggio = function (h) {
    var W = 640, H = 340, DOCK = 300;
    function dock(extra) { return function () { return rect(0, DOCK, W, 40, "#8d7b4a") + rect(0, DOCK, W, 5, "#c9a86a") + [70, 190, 310, 430, 550].map(function (x) { return rect(x - 5, DOCK + 9, 10, 9, "#3a2f12", null, 2); }).join("") + (extra || ""); }; }
    function ends(p, L) { var a = pol(L / 2, p[2]); return [[p[0] + a[0], p[1] + a[1]], [p[0] - a[0], p[1] - a[1]]]; }
    function rope(a, b) { return ln(a[0], a[1], b[0], b[1], "#f2e6c0", 1.8); }
    player(h, W, H, [
      { name: "Accosto di fianco alla banchina", dur: 11, boats: [["motore", O, [[0, 110, 140, 118], [0.4, 300, 244, 116], [0.68, 392, 276, 96], [0.82, 418, 283, 90], [1, 420, 284, 90]]]],
        caps: [[0, "Parabordi fuori sul lato della banchina, cime pronte a prua e a poppa. Ci si avvicina piano, con un angolo di 20–30°, meglio controvento o controcorrente."],
          [0.4, "A una lunghezza dalla banchina: timone verso il largo e un colpo di marcia indietro. La barca si ferma e la poppa si accosta."],
          [0.82, "A terra prima la cima di prua, poi quella di poppa. Gli spring, messi in diagonale, impediscono alla barca di scorrere avanti e indietro."]],
        back: dock(), front: function (t, P) { if (t < 0.82) return ""; var e = ends(P[0], 44); return rope(e[0], [470, DOCK + 4]) + rope(e[1], [366, DOCK + 4]) + (t > 0.9 ? rope(e[0], [392, DOCK + 4]) + rope(e[1], [448, DOCK + 4]) : ""); } },
      { name: "Partenza con lo spring di prua", dur: 11, boats: [["motore", O, [[0, 420, 284, 90], [0.2, 420, 284, 90], [0.55, 424, 272, 124], [0.66, 424, 272, 124], [1, 300, 190, 118]]]],
        caps: [[0, "Il vento spinge contro la banchina. Si mollano tutte le cime tranne lo spring di prua, che va dalla prua verso poppa. Un parabordo protegge il mascone."],
          [0.2, "Marcia avanti al minimo con il timone verso la banchina: la prua è trattenuta dallo spring e la poppa si allarga."],
          [0.66, "Quando la poppa è libera: timone al centro, marcia indietro, si recupera lo spring e ci si allontana di poppa."]],
        back: dock(windArrow(580, 60, 0)), front: function (t, P) { var e = ends(P[0], 44); return t < 0.66 ? rope(e[0], [388, DOCK + 4]) + circ(e[0][0] - 4, e[0][1] + 8, 5, "#fff") : ""; } },
      { name: "Ormeggio di poppa", dur: 12, boats: [["motore", O, [[0, 90, 150, 90], [0.3, 372, 150, 90], [0.36, 372, 150, 90], [0.62, 346, 196, 35], [0.86, 320, 252, 0], [1, 320, 272, 0]]]],
        caps: [[0, "Si passa davanti al proprio posto guardando vento e spazio, con cime di poppa e parabordi già pronti su tutti e due i lati."],
          [0.3, "Ci si ferma con la poppa poco oltre il posto, poi marcia indietro piano. A marcia indietro il timone risponde poco: si corregge con brevi colpi di motore."],
          [0.86, "A due metri dalla banchina si passano a terra le due cime di poppa. Poi si prende la trappa o la cima del corpo morto e la si tende a prua."]],
        back: dock(boat(266, 272, 0, 46, "#28405c", "#9fb0c2") + boat(374, 272, 0, 46, "#28405c", "#9fb0c2")),
        front: function (t, P) { if (t < 0.9) return ""; var e = ends(P[0], 44); return rope(e[1], [306, DOCK + 4]) + rope(e[1], [334, DOCK + 4]) + ln(e[0][0], e[0][1], e[0][0], e[0][1] - 60, "#f2e6c0", 1.8, "5 4") + tx(e[0][0] + 8, e[0][1] - 50, "al corpo morto", "start", DIM, 11); } }
    ]);
    h.caption("Le tre manovre di porto più comuni viste dall'alto. In porto si va sempre piano: la barca non ha freni e conserva l'abbrivo.");
  };
  D.ancoraggio = function (h) {
    var W = 640, H = 290;
    h.slider("d", "Fondale", 2, 30, 1, 8, function (v) { return v + " m"; });
    h.select("l", "Linea di ancoraggio", [["c", "Tutta catena"], ["m", "Catena e cima"]], "c");
    h.select("w", "Tempo", [["0", "Buono"], ["1", "Vento fresco"], ["2", "Cattivo tempo"]], "0");
    h.caption("Il calumo è la lunghezza di catena o cima filata in acqua. L'ancora tiene solo se viene tirata quasi in orizzontale: più calumo, meno ripida la trazione.");
    h.onDraw(function (s) {
      var ratio = (s.l === "c" ? [4, 5, 7] : [6, 7, 10])[+s.w], L = s.d * ratio, bow = 1.2, hor = Math.sqrt(Math.max(1, L * L - (s.d + bow) * (s.d + bow))), sw = hor + 10;
      var k = Math.min(500 / (hor + 14), 150 / (s.d + 3)), sea = 70, bed = sea + s.d * k, ax = 60, bx = ax + hor * k, g = rect(0, 0, W, H, "#bfe0f5") + rect(0, sea, W, H - sea, "#3f86b8") + rect(0, bed, W, H - bed, "#c8b27a");
      var lay = s.l === "c" ? Math.min(0.5, 0.18 + 0.05 * (2 - +s.w)) * hor * k : 0;      // chain lying on the bottom
      g += pth("M" + ax + " " + bed + " L" + (ax + lay) + " " + bed + " Q" + (ax + lay + (bx - ax - lay) * 0.62) + " " + bed + " " + bx + " " + (sea - bow * k * 0.6), "#1d2c3b", 2.4, "none", s.l === "c" ? "3 3" : "");
      g += pth("M" + (ax - 12) + " " + (bed - 14) + " L" + ax + " " + bed + " L" + (ax + 14) + " " + (bed - 5) + " M" + ax + " " + bed + " L" + (ax - 3) + " " + (bed - 20), "#1d2c3b", 3.4);
      g += pth("M" + (bx - 4) + " " + (sea - 16) + " L" + (bx + 70) + " " + (sea - 16) + " L" + (bx + 58) + " " + (sea + 6) + " L" + (bx + 6) + " " + (sea + 6) + "Z", "#13293d", 1.6, "#f4f4f4") + rect(bx + 26, sea - 30, 26, 14, "#e8edf2", "#13293d", 2);
      g += ln(W - 30, sea, W - 30, bed, "#13293d", 1.4) + tx(W - 36, (sea + bed) / 2 + 4, s.d + " m", "end", "#fff", 13, 700) + ln(ax, bed + 18, bx, bed + 18, "#3a2f12", 1.4) + tx((ax + bx) / 2, bed + 34, "circa " + num(hor, 0) + " m", "middle", "#3a2f12", 12);
      h.svg(W, H, g, "Ancoraggio: fondale e calumo");
      h.readout("Calumo consigliato: " + s.d + " m × " + ratio + " = <b>" + num(L, 0) + " metri</b>. La barca girerà intorno all'ancora con un raggio di circa <b>" + num(sw, 0) + " metri</b>: controlla che in quel cerchio non ci siano scogli, bassi fondali o altre barche. " +
        (s.l === "c" ? "La catena lavora con il suo peso: la parte che resta sul fondo fa tirare l'ancora in orizzontale." : "La cima è leggera e non resta sul fondo: per questo ne serve di più, con qualche metro di catena vicino all'ancora."));
    });
  };

  // ================================================================ sailing
  var POINTS = [[40, "Prua al vento", "Angolo morto: le vele fileggiano, la barca si ferma e poi indietreggia."], [52, "Bolina stretta", "Vele cazzate a ferro. È l'andatura più vicina al vento che la barca riesce a tenere: sbanda e scarroccia più che in ogni altra."],
    [75, "Bolina larga", "Scotte appena lascate: la barca cammina meglio e sbanda meno."], [105, "Traverso", "Vento a 90° dalla prua, vele lascate a metà. Andatura veloce e comoda."],
    [145, "Lasco", "Vento dal giardinetto, vele ben lascate. È l'andatura più veloce per molte barche."], [170, "Gran lasco", "Vento quasi da poppa: il fiocco comincia a essere coperto dalla randa."],
    [181, "Poppa", "Vento esattamente da poppa (fil di ruota): randa tutta fuori, fiocco a farfalla sul lato opposto. Attenzione alla strambata involontaria."]];
  D.andature = function (h) {
    var W = 640, H = 384, cx = 250, cy = 198, cont = -60, target = null;
    var sl = h.slider("a", "Angolo con il vento", -180, 180, 1, cont, function (v) { return Math.abs(v) + "°"; });
    h.el.querySelector('input[type="range"]').addEventListener("input", function () { target = null; cont = h.state.a; });
    function side() { return h.state.a < 0 ? -1 : 1; }
    h.button("Orza", function () { cont = h.state.a; target = side() * Math.max(0, Math.abs(cont) - 15); });
    h.button("Poggia", function () { cont = h.state.a; target = side() * Math.min(180, Math.abs(cont) + 15); });
    h.button("Vira", function () { cont = h.state.a; if (Math.abs(cont) <= 90) target = -cont; });
    h.button("Abbatti", function () { cont = h.state.a; if (Math.abs(cont) >= 90) target = cont > 0 ? 360 - cont : -360 - cont; });
    h.caption("Il vento arriva dall'alto. Gira la barca: le vele si regolano da sole e leggi come si chiama l'andatura. Orzare vuol dire avvicinare la prua al vento, poggiare allontanarla.");
    h.drag(function (x, y, ph) { if (ph === "up") return; target = null; cont = Math.round(clamp(Math.atan2(x - cx, -(y - cy)) / RAD, -180, 180)); sl.set(cont); }, "pan-y");
    h.onDraw(function (s) {
      var v = ((s.a + 540) % 360) - 180, m = Math.abs(v), g = rect(0, 0, W, H, SEA) + waves(W, H), pt = POINTS.filter(function (p) { return m < p[0]; })[0];
      g += sector(cx, cy, 150, -40, 40, RED, 0.16) + tx(cx, cy - 158, "angolo morto", "middle", "#ff9d9f", 11.5);
      [[45, "bolina"], [90, "traverso"], [135, "lasco"], [180, "poppa"]].forEach(function (p) { [1, -1].forEach(function (sg) { if (p[0] === 180 && sg < 0) return; var q = vec(cx, cy, 166 + 26 * Math.abs(Math.sin(p[0] * RAD)), p[0] * sg); g += tx(q[0], q[1] + 4, p[1], "middle", DIM, 11); var r0 = vec(cx, cy, 140, p[0] * sg), r1 = vec(cx, cy, 150, p[0] * sg); g += ln(r0[0], r0[1], r1[0], r1[1], "#35506e", 1.5); }); });
      g += circ(cx, cy, 150, "none", "#1f3550", 1.2);
      for (var i = -2; i <= 2; i++) g += arrow(cx + i * 70, 4, cx + i * 70, 30, BLUE, 2.4);
      var boom = m < 40 ? 4 : clamp((m - 20) / 2, 12, 84), side = v >= 0 ? 1 : -1, flap = m < 40 ? Math.sin(Date.now() / 90) * 10 : 0;
      var rig = '<g transform="rotate(' + (-(boom * side) + flap) + ' 0 -6)">' + ln(0, -6, 0, 30, "#fff", 3.4) + "</g>" + '<g transform="rotate(' + (-(clamp(boom * 0.9, 6, 70) * side) + flap) + ' 0 -34)">' + ln(0, -34, 0, -8, "#dfe6ee", 2.6) + "</g>" + circ(0, -6, 3, "#fff");
      g += boat(cx, cy, v, 78, O, "#fff", rig);
      var sp = m < 40 ? 0.04 : m < 60 ? 0.62 + (m - 40) / 20 * 0.2 : m < 110 ? 0.82 + (m - 60) / 50 * 0.18 : m < 150 ? 1 - (m - 110) / 40 * 0.1 : 0.9 - (m - 150) / 30 * 0.12;
      g += tx(450, 60, pt[1], "start", K, 24, 800) + tx(450, 86, m < 2 || m > 178 ? "" : "mure a " + (v > 0 ? "sinistra" : "dritta"), "start", v > 0 ? "#ff9d9f" : "#7fe0aa", 14, 700) +
        tx(450, 128, "velocità", "start", DIM, 12) + rect(450, 136, 160, 12, "#0c1b2b", LINE, 6) + rect(450, 136, 160 * sp, 12, O, null, 6);
      h.svg(W, H, g, "Andature a vela");
      h.readout("<b>" + pt[1] + ".</b> " + pt[2] + (m >= 40 && m < 178 ? " Ricevi il vento da " + (v > 0 ? "sinistra" : "dritta") + ": sei con le mure a " + (v > 0 ? "sinistra" : "dritta") + ", e il boma sta dall'altra parte." : ""));
    });
    h.animate(function () {
      if (target == null) { if (Math.abs(h.state.a) < 40) h.update(); return; }
      var d = target - cont;
      if (Math.abs(d) < 1.5) { cont = target; target = null; } else cont += clamp(d, -2.4, 2.4);
      sl.set(Math.round(((cont + 540) % 360) - 180));
      h.update();
    });
  };
  D.ventoapparente = function (h) {
    var W = 640, H = 340, cx = 230, cy = 200;
    h.slider("tw", "Vento reale", 0, 35, 1, 14, function (v) { return v + " kn"; });
    h.slider("ta", "Da che angolo", 0, 180, 5, 60, function (v) { return v + "° dalla prua"; });
    h.slider("bs", "Velocità della barca", 0, 25, 0.5, 6, function (v) { return num(v) + " kn"; });
    h.caption("Una barca che avanza sente anche il vento creato dal proprio moto, che arriva sempre da prua. Sommato al vento reale dà il vento apparente: quello che gonfia le vele e che leggi sul segnavento.");
    h.onDraw(function (s) {
      var k = 5.2, g = rect(0, 0, W, H, SEA), tr = pol(s.tw * k, s.ta), ax = tr[0], ay = tr[1] - s.bs * k, aws = Math.hypot(s.tw * Math.sin(s.ta * RAD), s.tw * Math.cos(s.ta * RAD) + s.bs), awa = Math.atan2(s.tw * Math.sin(s.ta * RAD), s.tw * Math.cos(s.ta * RAD) + s.bs) / RAD;
      g += boat(cx, cy, 0, 70, "#28405c", "#fff") + arrow(cx, cy, cx, cy - s.bs * k - 2, "#fff", 2) + tx(cx - 10, cy - s.bs * k / 2, "moto", "end", "#fff", 11.5);
      g += arrow(cx + tr[0], cy + tr[1], cx, cy, BLUE, 3) + "";
      if (s.bs > 0) g += arrow(cx + ax, cy + ay, cx + tr[0], cy + tr[1], YELLOW, 2.2) + "";
      g += arrow(cx + ax, cy + ay, cx, cy, O, 3.6) + tx(440, 60, "Vento apparente", "start", DIM, 12.5) + tx(440, 90, num(aws) + " kn", "start", O, 26, 800) + tx(440, 118, "a " + Math.round(awa) + "° dalla prua", "start", K, 14, 700);
      g += [["vento reale " + s.tw + " kn", BLUE], ["vento di avanzamento", YELLOW], ["vento apparente", O]].map(function (l, i) { var y = 172 + i * 24; return ln(440, y - 4, 466, y - 4, l[1], 3) + tx(476, y, l[0], "start", l[1], 12.5, 700); }).join("");
      h.svg(W, H, g, "Vento reale e vento apparente");
      h.readout("Il vento apparente arriva sempre <b>più da prua</b> di quello reale: qui " + Math.round(awa) + "° invece di " + s.ta + "°. " + (s.ta < 90 ? "Di bolina è anche più forte del reale: per questo la barca sbanda e sembra che il vento sia aumentato." : s.ta > 150 ? "Con il vento in poppa è più debole del reale: sembra una giornata tranquilla, ma appena orzi ti accorgi di quanto vento c'è davvero." : "Più la barca accelera, più il vento apparente gira verso prua: bisogna cazzare le vele."));
    });
  };
  D.centrovelico = function (h) {
    var W = 640, H = 330;
    h.select("s", "Vele a riva", [["rf", "Randa e fiocco"], ["r", "Solo randa"], ["f", "Solo fiocco"], ["rt", "Randa terzarolata e fiocco"]], "rf");
    h.caption("Il centro velico è il punto in cui si può pensare applicata la spinta del vento sulle vele, il centro di deriva quello in cui l'acqua si oppone allo scarroccio. La loro posizione reciproca decide se la barca tende a orzare o a poggiare da sola.");
    h.onDraw(function (s) {
      var main = s.s !== "f", jib = s.s !== "r", reef = s.s === "rt", g = rect(0, 0, W, H, "#bfe0f5") + rect(0, 232, W, H - 232, "#3f86b8");
      g += pth("M110 212 L470 206 L448 232 Q390 250 316 250 L312 292 L266 292 L262 250 Q180 248 130 236Z", "#13293d", 1.8, "#f4f4f4") + ln(290, 208, 290, 30, "#13293d", 4) + ln(290, 190, 136, 196, "#13293d", 3.4) + pth("M126 236 L120 276 L140 276 L138 240", "#13293d", 1.5, "#f4f4f4");
      var mt = reef ? 86 : 36, ce = [0, 0], area = 0;
      if (main) { g += pth("M286 " + mt + " L286 188 L140 194Z", "#13293d", 1.4, "#fff"); var am = reef ? 0.62 : 1; ce[0] += am * 237; ce[1] += am * (mt + 188 + 194) / 3; area += am; }
      if (jib) { g += pth("M294 58 L462 204 L298 200Z", "#13293d", 1.4, "#fdf3e7"); ce[0] += 0.8 * 351; ce[1] += 0.8 * 154; area += 0.8; }
      ce = [ce[0] / area, ce[1] / area];
      var cl = [292, 262], off = ce[0] - cl[0];
      g += ln(ce[0], ce[1], ce[0], 308, O, 1.4, "4 4") + ln(cl[0], cl[1], cl[0], 308, "#fff", 1.4, "4 4") + circ(ce[0], ce[1], 8, O, "#fff", 2) + tx(ce[0] + 12, ce[1] - 8, "centro velico", "start", "#9c3d0c", 12.5, 800) + circ(cl[0], cl[1], 8, "#13293d", "#fff", 2) + tx(cl[0] + 14, cl[1] + 22, "centro di deriva", "start", "#fff", 12.5, 800);
      var word = off < -12 ? "orziera" : off > 12 ? "poggiera" : "equilibrata";
      g += tx(500, 60, word, "start", "#13293d", 26, 800) + tx(500, 84, off < -12 ? "la prua va" : off > 12 ? "la prua si allontana" : "tiene la rotta", "start", "#17324a", 12.5) + tx(500, 100, off < -12 ? "verso il vento" : off > 12 ? "dal vento" : "da sola", "start", "#17324a", 12.5);
      h.svg(W, H, g, "Centro velico e centro di deriva");
      h.readout(off < -12 ? "Il centro velico è <b>a poppavia</b> del centro di deriva: la spinta sulle vele fa ruotare la poppa sottovento e la prua verso il vento. La barca è <b>orziera</b>. Un po' orziera va bene: se molli il timone si ferma da sola con la prua al vento."
        : off > 12 ? "Il centro velico è <b>a proravia</b> del centro di deriva: la prua viene spinta sottovento. La barca è <b>poggiera</b>, una tendenza pericolosa: lasciata a sé si mette di traverso al vento e continua a correre."
        : "I due centri sono quasi sulla stessa verticale: la barca è <b>equilibrata</b> e il timone resta leggero. Togliere o ridurre una sola vela sposta il centro velico: per questo con vento forte si riducono insieme randa e fiocco.");
    });
  };
  D.virata = function (h) {
    var W = 640, H = 360;
    player(h, W, H, [
      { name: "Virata in prua", wind: 0, dur: 10, boats: [["vela", O, [[0, 170, 330, 45], [0.38, 290, 210, 45], [0.52, 318, 176, 0], [0.64, 312, 142, 315], [1, 190, 30, 315]]]],
        caps: [[0, "Bolina stretta con le mure a sinistra e una buona velocità. Il timoniere avvisa: «Pronti a virare?»"],
          [0.38, "«Viro!» Si orza con decisione. La prua attraversa la direzione del vento, le vele fileggiano: si molla la scotta del fiocco e si cazza quella dell'altro lato."],
          [0.64, "La randa passa da sola sul nuovo lato. Si riprende la bolina con le mure a dritta. In tutto la prua ha girato di circa 90°."]] },
      { name: "Abbattuta (virata in poppa)", wind: 0, dur: 10, boats: [["vela", O, [[0, 190, 40, 140], [0.38, 300, 170, 140], [0.52, 322, 204, 180], [0.64, 318, 238, 220], [1, 220, 340, 220]]]],
        caps: [[0, "Gran lasco con le mure a sinistra. Prima di abbattere si cazza la randa verso il centro, per accorciare la corsa del boma. «Pronti ad abbattere?»"],
          [0.38, "«Abbatto!» Si poggia: la poppa attraversa la direzione del vento e il boma passa di colpo sull'altro lato. Tutti con la testa bassa."],
          [0.64, "Subito si lasca la randa sulle nuove mure e si porta il fiocco dall'altra parte. Con vento forte un'abbattuta non controllata è una strambata: può rompere l'attrezzatura e ferire qualcuno."]] }
    ], "Cambio di mure");
    h.caption("I due modi di cambiare mure. Nella virata è la prua ad attraversare il vento, nell'abbattuta è la poppa. Guarda da che parte finisce il boma.");
  };

  // ================================================================ rules
  D.patente = function (h) {
    h.select("u", "Unità", [["n", "Natante (fino a 10 m)"], ["i", "Imbarcazione (da 10 a 24 m)"], ["m", "Moto d'acqua"], ["v", "Nave da diporto (oltre 24 m)"]], "n");
    h.select("d", "Distanza dalla costa", [["6", "Entro 6 miglia"], ["12", "Tra 6 e 12 miglia"], ["99", "Oltre 12 miglia"]], "6");
    h.select("e", "Motore", [["0", "Nessuno, solo vela o remi"], ["750", "Benzina 2 tempi"], ["1000", "Benzina 4 tempi fuoribordo"], ["1300", "Benzina 4 tempi entrobordo"], ["2000", "Diesel aspirato"], ["1301", "Diesel turbo"]], "1000");
    h.slider("kw", "Potenza", 2, 250, 1, 29, function (v) { return v + " kW · " + Math.round(v * 1.36) + " CV"; });
    h.slider("cc", "Cilindrata", 50, 4000, 50, 900, function (v) { return v + " cc"; });
    h.slider("age", "Età di chi comanda", 12, 70, 1, 25, function (v) { return v + " anni"; });
    h.check("ski", "Sci nautico o traino", false);
    h.caption("Quando la patente è obbligatoria secondo l'articolo 39 del Codice della nautica. Basta superare uno solo dei limiti perché serva.");
    h.onDraw(function (s) {
      var why = [], motor = s.e !== "0", lim = s.e === "1301" ? 1300 : +s.e;
      if (s.u === "v") why.push("le navi da diporto si comandano con la patente di categoria B");
      if (s.u === "m") why.push("per la moto d'acqua la patente serve sempre");
      if (s.ski) why.push("per lo sci nautico e il traino serve sempre, qualunque sia il motore");
      if (+s.d > 6) why.push("stai navigando oltre le 6 miglia dalla costa");
      if (motor && s.kw > 30) why.push("il motore supera i 30 kW (40,8 CV)");
      if (motor && s.cc > lim) why.push("la cilindrata supera i " + lim + " cc previsti per questo tipo di motore");
      var need = why.length > 0, which = s.u === "v" ? "Categoria B" : +s.d > 12 ? "Categoria A, senza alcun limite dalla costa" : "Categoria A, entro 12 miglia";
      var age = s.u === "i" || s.u === "m" ? 18 : motor ? 16 : 14, d1 = need && s.u !== "v" && +s.d === 6 && (!motor || s.kw <= 85) && !s.ski;
      h.html('<p style="font:800 1.5rem var(--display);color:' + (need ? "#fe8b3c" : "#6fd08c") + '">' + (need ? "Serve la patente" : "Non serve la patente") + "</p>" +
        (need ? "<p><b>" + which + "</b>" + (s.age < 18 ? ". Si consegue a 18 anni." : ".") + "</p><ul>" + why.map(function (w) { return "<li>" + w.charAt(0).toUpperCase() + w.slice(1) + ".</li>"; }).join("") + "</ul>" +
          (d1 ? "<p>In alternativa basta la <b>patente D1</b>: dai 16 anni, solo di giorno, entro 6 miglia, motore fino a 85 kW" + (s.u === "m" ? ", moto d'acqua entro 1 miglio" : "") + ".</p>" : "")
          : "<p>" + (s.age >= age ? "Puoi comandare questa unità: l'età minima è " + age + " anni." : '<span class="no">Ma chi comanda deve avere almeno ' + age + " anni.</span>") + "</p>"));
      h.readout("Limiti di cilindrata: 750 cc per i due tempi, 1000 cc per i quattro tempi fuoribordo, 1300 cc per i quattro tempi entrobordo e per i diesel turbo, 2000 cc per i diesel aspirati. Senza patente: 18 anni per le imbarcazioni, 16 per i natanti a motore, 14 per le derive a vela oltre 4 m² e per le unità a remi oltre un miglio.");
    });
  };
  var ZONES = [
    [0.108, "Entro 200 metri dalle spiagge", "Zona riservata ai bagnanti durante la stagione balneare. A motore e a vela non si naviga: si entra e si esce solo dai corridoi di lancio, piano e in linea retta. Davanti alle coste a picco la fascia è di solito di 100 metri."],
    [0.162, "Entro 300 metri", "Per natanti e piccoli mezzi da spiaggia, di giorno e con tempo buono, non è obbligatoria alcuna dotazione."],
    [0.54, "Entro 500–1000 metri", "Fascia in cui quasi tutte le ordinanze impongono una velocità ridotta, in genere non oltre 10 nodi e con lo scafo in dislocamento. Attenzione a subacquei e nuotatori."],
    [1, "Entro 1 miglio", "Limite per pattini, pedalò, tavole, canoe, piccole derive e moto d'acqua. Dotazioni: giubbotti, salvagente anulare, pompa o sassola, estintore se c'è un motore."],
    [3, "Entro 3 miglia", "Si aggiungono fuochi a mano, una boetta fumogena, fanali e fischio."],
    [6, "Entro 6 miglia", "Limite per chi naviga senza patente e per i natanti senza marcatura CE. Si aggiungono i razzi a paracadute, la seconda boetta fumogena e la boetta luminosa."],
    [12, "Entro 12 miglia", "Limite della patente entro 12 miglia e dei natanti con marcatura CE adeguata. È anche il limite delle acque territoriali. Servono zattera costiera, giubbotti da 150 N, bussola, VHF."],
    [50, "Oltre 12 miglia", "Serve la patente senza limiti e un'imbarcazione. Zattera d'altura, carte, GPS, barometro, cassetta di pronto soccorso; oltre le 50 miglia anche l'EPIRB."]
  ];
  D.costa = function (h) {
    var W = 640, H = 190;
    h.slider("x", "Distanza dalla costa", 0, 100, 1, 34, function (v) { var m = Math.pow(10, v / 100 * 2.55 - 1.3); return m < 0.54 ? Math.round(m * 1852 / 10) * 10 + " m" : num(m, m < 3 ? 1 : 0) + " M"; });
    h.caption("Che cosa cambia man mano che ti allontani dalla riva. Le distanze sotto il miglio dipendono dall'ordinanza della Capitaneria di porto del posto: questi sono i valori più comuni.");
    h.onDraw(function (s) {
      var m = Math.pow(10, s.x / 100 * 2.55 - 1.3), g = rect(0, 0, W, H, "#bfe0f5") + rect(0, 96, W, H - 96, "#3f86b8") + pth("M0 60 Q30 70 46 96 L46 190 L0 190Z", "none", 0, "#c8b27a");
      function px(mi) { return 50 + (Math.log(mi) / Math.LN10 + 1.3) / 2.55 * 570; }
      var cols = ["#ffd24a", "#ffe9a8", "#fe8b3c", "#6db7ff", "#35d07f", "#fff", "#ff9d9f"];
      ZONES.slice(0, 7).forEach(function (z, i) { g += ln(px(z[0]), 96, px(z[0]), 168, cols[i], 2, "5 4") + tx(px(z[0]), 184, z[0] < 0.54 ? Math.round(z[0] * 1852 / 10) * 10 + " m" : z[0] === 0.54 ? "1000 m" : z[0] + " M", "middle", "#fff", 11, 700); });
      g += '<g transform="translate(' + px(m).toFixed(1) + ' 92)">' + pth("M-22 -6 L22 -6 L16 8 L-18 8Z", "#fff", 1.2, O) + rect(-8, -17, 16, 11, "#f4f4f4") + "</g>";
      h.svg(W, H, g, "Fasce di distanza dalla costa");
      var z = ZONES.filter(function (q) { return m <= q[0] * 1.0001; })[0] || ZONES[7];
      h.readout("<b>" + z[1] + ".</b> " + z[2]);
    });
  };
  X.GEAR = GEAR; X.BANDS = BANDS; X.FIRES = FIRES; X.CASES = CASES; X.ZONES = ZONES; X.player = player;
})();
