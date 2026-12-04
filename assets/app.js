/* patentenautica: the pages that are programs. Progress, quiz by topic, exam simulation, flashcards, glossary, study plan. */
(function () {
  "use strict";
  var S = window.PN_store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var PN = window.PN || {}, THEMES = window.PN_THEMES || [], QUIZ = window.PN_QUIZ || [], CARDS = window.PN_CARDS || [], PLAN = window.PN_PLAN || [];
  var TNAME = {}, BYID = {};
  THEMES.forEach(function (t) { TNAME[t.k] = t.n; });
  QUIZ.forEach(function (q) { BYID[q.i] = q; });
  var BASE8 = THEMES.filter(function (t) { return t.x > 0; });
  var QTHEMES = THEMES.filter(function (t) { return QUIZ.some(function (q) { return q.t === t.k; }); });

  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function bar(p, good) { return '<div class="bar' + (good ? " good" : "") + '"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div>'; }
  function title(slug) { var p = (window.PN_INDEX || []).filter(function (x) { return x.g === slug; })[0]; return p ? p.t : slug; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function today() { return Math.floor(Date.now() / 86400000); }

  // ---------------------------------------------------------------- answers and statistics
  function answer(id, ok) {                     // pn-quiz: { id: [right, wrong, last] }
    var st = S.get("pn-quiz", {}), r = st[id] || [0, 0, 0];
    r[ok ? 0 : 1]++; r[2] = ok ? 1 : 0; st[id] = r;
    S.set("pn-quiz", st);
  }
  window.PN_answer = answer;
  function themeStats(k) {
    var st = S.get("pn-quiz", {}), o = { total: 0, seen: 0, ok: 0, right: 0, wrong: 0 };
    QUIZ.forEach(function (q) {
      if (k && q.t !== k) return;
      o.total++;
      var r = st[q.i];
      if (r) { o.seen++; o.ok += r[2]; o.right += r[0]; o.wrong += r[1]; }
    });
    return o;
  }
  function readiness() {
    var read = S.get("pn-read", []).length, all = themeStats(""), ex = S.get("pn-exams", []).filter(function (x) { return x.k === "base"; }).slice(-3);
    var e = ex.length ? ex.reduce(function (a, x) { return a + x.r / x.n; }, 0) / ex.length : 0;
    return { read: read, all: all, exams: ex, value: Math.round(100 * (0.35 * read / (PN.total || 1) + 0.35 * all.ok / (all.total || 1) + 0.3 * e)) };
  }
  function tiles() {
    var r = readiness(), last = r.exams[r.exams.length - 1];
    var word = r.value < 25 ? "All'inizio" : r.value < 55 ? "In rotta" : r.value < 80 ? "A buon punto" : "Pronto per l'esame";
    return '<div class="tiles">' +
      '<div class="tile"><small>Prontezza stimata</small><b>' + r.value + '<span> %</span></b>' + bar(r.value, r.value >= 80) + '<small>' + word + "</small></div>" +
      '<div class="tile"><small>Capitoli letti</small><b>' + r.read + "<span> / " + PN.total + "</span></b>" + bar(pct(r.read, PN.total)) + "</div>" +
      '<div class="tile"><small>Quiz che sai</small><b>' + r.all.ok + "<span> / " + r.all.total + "</span></b>" + bar(pct(r.all.ok, r.all.total)) + "</div>" +
      '<div class="tile"><small>Ultimo quiz base</small><b>' + (last ? last.r + "<span> / " + last.n + "</span>" : "<span>ancora nessuno</span>") + "</b>" +
      (last ? bar(pct(last.r, last.n), last.p) + "<small>" + (last.p ? "Superato" : "Non superato: servono 16 risposte giuste") + "</small>" : bar(0)) + "</div></div>";
  }

  // ---------------------------------------------------------------- one question on the page
  // mode "train": the answer is judged at once. mode "exam": the answer is only remembered. mode "review": everything is shown.
  function questionView(q, order, picked, mode, onPick) {
    var box = h("div", "qr-body");
    box.appendChild(h("span", "qr-tag", TNAME[q.t]));
    box.appendChild(h("p", "qr-q", q.q));
    var opts = h("div", "quiz-opts");
    box.appendChild(opts);
    var why = h("p", "qr-why", q.w + (q.c ? ' <a href="' + window.PN_href(q.c) + '">Ripassa: ' + title(q.c) + "</a>" : ""));
    function paint(p) {
      opts.querySelectorAll("button").forEach(function (b, n) {
        var idx = order[n];
        b.classList.toggle("pick", mode === "exam" && idx === p);
        if (mode !== "exam" && p != null) {
          b.disabled = true;
          if (idx === 0) b.classList.add("right"); else if (idx === p) b.classList.add("wrong");
        }
      });
      if (mode !== "exam" && p != null && q.w && !why.isConnected) box.appendChild(why);
    }
    order.forEach(function (idx) {
      var b = h("button", "", q.o[idx]);
      b.type = "button";
      b.addEventListener("click", function () { picked = idx; paint(idx); onPick(idx); });
      opts.appendChild(b);
    });
    if (mode === "review") { opts.querySelectorAll("button").forEach(function (b) { b.disabled = true; }); if (picked == null) { opts.querySelectorAll("button")[order.indexOf(0)].classList.add("right"); if (q.w) box.appendChild(why); } }
    paint(picked);
    return box;
  }

  // ---------------------------------------------------------------- quiz by topic
  function trainRun(root, list, back) {
    var i = 0, right = 0, wrongs = [], t0 = Date.now();
    function step() {
      root.innerHTML = "";
      if (i >= list.length) return end();
      var q = list[i], card = h("div", "pn-card qr");
      card.appendChild(h("div", "qr-head", "<span>Domanda " + (i + 1) + " di " + list.length + "</span>" + bar(pct(i, list.length)) + "<span>" + right + " giuste</span>"));
      var next = h("button", "pn-btn", i + 1 < list.length ? "Avanti" : "Vedi il risultato");
      next.disabled = true;
      card.appendChild(questionView(q, shuffle([0, 1, 2]), null, "train", function (idx) {
        var ok = idx === 0;
        answer(q.i, ok);
        if (ok) right++; else wrongs.push(q);
        next.disabled = false; next.focus();
      }));
      var nav = h("div", "qr-nav"), quit = h("button", "pn-btn ghost", "Interrompi");
      quit.addEventListener("click", function () { list = list.slice(0, i); end(); });
      next.addEventListener("click", function () { i++; step(); });
      nav.appendChild(quit); nav.appendChild(next);
      card.appendChild(nav);
      root.appendChild(card);
    }
    function end() {
      root.innerHTML = "";
      var n = list.length, card = h("div", "pn-card");
      card.appendChild(h("div", "verdict " + (pct(right, n) >= 80 ? "pass" : "fail"), "<b>" + right + " su " + n + "</b>" + (n ? pct(right, n) + "% di risposte giuste in " + mmss((Date.now() - t0) / 1000) + ". All'esame serve l'80%." : "Nessuna domanda fatta.")));
      if (wrongs.length) {
        card.appendChild(h("p", "pn-label", "Da ripassare"));
        var ul = h("ul", "sum-list");
        wrongs.forEach(function (q) { ul.appendChild(h("li", "", "<strong>" + q.q + '</strong><br><span class="ok">' + q.o[0] + "</span><br>" + q.w + (q.c ? ' <a href="' + window.PN_href(q.c) + '">Ripassa: ' + title(q.c) + "</a>" : ""))); });
        card.appendChild(ul);
      }
      var row = h("div", "pn-row"), again = h("button", "pn-btn", "Rifai le sbagliate"), menu = h("button", "pn-btn ghost", "Torna agli argomenti");
      again.addEventListener("click", function () { trainRun(root, shuffle(wrongs), back); });
      menu.addEventListener("click", back);
      if (wrongs.length) row.appendChild(again);
      row.appendChild(menu);
      card.appendChild(row);
      root.appendChild(card);
    }
    step();
  }

  function quizPage(root) {
    var pick = {}, count = 20, filter = "all";
    if (window.PN_train && TNAME[window.PN_train]) { pick[window.PN_train] = 1; window.PN_train = null; }
    else BASE8.forEach(function (t) { pick[t.k] = 1; });
    function menu() {
      root.innerHTML = "";
      var st = S.get("pn-quiz", {});
      root.appendChild(h("p", "pn-label", "Argomenti"));
      var chips = h("div", "chips");
      QTHEMES.forEach(function (t) {
        var s = themeStats(t.k), b = h("button", "chip" + (pick[t.k] ? " on" : ""), t.n + "<small>" + s.ok + "/" + s.total + "</small>");
        b.type = "button";
        b.addEventListener("click", function () { pick[t.k] = !pick[t.k]; b.classList.toggle("on", !!pick[t.k]); info(); });
        chips.appendChild(b);
      });
      root.appendChild(chips);
      function group(label, items, get, set) {
        root.appendChild(h("p", "pn-label", label));
        var c = h("div", "chips");
        items.forEach(function (it) {
          var b = h("button", "chip" + (get() === it[0] ? " on" : ""), it[1]);
          b.type = "button";
          b.addEventListener("click", function () { set(it[0]); c.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); info(); });
          c.appendChild(b);
        });
        root.appendChild(c);
      }
      group("Quante domande", [[10, "10"], [20, "20"], [40, "40"], [0, "Tutte"]], function () { return count; }, function (v) { count = v; });
      group("Quali", [["all", "Tutte"], ["new", "Mai viste"], ["bad", "Sbagliate o mai viste"]], function () { return filter; }, function (v) { filter = v; });
      var row = h("div", "pn-row"), go = h("button", "pn-btn", "Inizia"), note = h("span", "pn-muted");
      row.appendChild(go); row.appendChild(note);
      root.appendChild(row);
      function pool() {
        return QUIZ.filter(function (q) {
          if (!pick[q.t]) return false;
          var r = st[q.i];
          return filter === "all" || !r || (filter === "bad" && !r[2]);
        });
      }
      function info() { var n = pool().length; note.textContent = n + " domande disponibili con questa scelta."; go.disabled = !n; }
      info();
      go.addEventListener("click", function () { var p = shuffle(pool()); trainRun(root, count ? p.slice(0, count) : p, menu); });
      root.appendChild(h("p", "pn-label", "Come stai andando"));
      var rows = QTHEMES.map(function (t) {
        var s = themeStats(t.k), acc = pct(s.right, s.right + s.wrong);
        return "<tr><td>" + t.n + "</td><td>" + bar(pct(s.ok, s.total), pct(s.ok, s.total) >= 80) + "</td><td>" + s.ok + "/" + s.total + (s.seen ? " · " + acc + "% giuste" : "") + "</td></tr>";
      }).join("");
      root.appendChild(h("table", "th-table", rows));
    }
    menu();
  }

  // ---------------------------------------------------------------- exam simulation
  var KIND = {
    c12: { name: "Quiz su elementi di carteggio", sub: "5 quesiti sulla carta · 20 minuti · almeno 4 esatti", min: 20 },
    csl: { name: "Prova di carteggio nautico", sub: "4 quesiti indipendenti · 60 minuti · almeno 3 esatti", min: 60 },
    base: { name: "Quiz base", sub: "20 domande · 30 minuti · al massimo 4 errori", min: 30, max: 4 },
    vela: { name: "Quiz vela", sub: "5 domande · 15 minuti · al massimo 1 errore", min: 15, max: 1 }
  };
  var PATHS = [["Entro 12 miglia, a motore", ["c12", "base"]], ["Entro 12 miglia, vela e motore", ["c12", "base", "vela"]],
    ["Senza limiti, a motore", ["csl", "base"]], ["Senza limiti, vela e motore", ["csl", "base", "vela"]]];
  function drawBase() {
    var out = [];
    BASE8.forEach(function (t) { out = out.concat(shuffle(QUIZ.filter(function (q) { return q.t === t.k; })).slice(0, t.x)); });
    return out;
  }
  function timer(top, minutes, onZero) {        // a countdown shown in top; returns a function that stops it and gives the seconds used
    var end = Date.now() + minutes * 60000, t0 = Date.now(), out = h("span", "ex-timer"), id;
    top.appendChild(out);
    function tick() {
      var left = (end - Date.now()) / 1000;
      out.textContent = mmss(left);
      out.classList.toggle("low", left < 120);
      if (!out.isConnected) return clearInterval(id);
      if (left <= 0) { clearInterval(id); onZero(); }
    }
    id = setInterval(tick, 500); tick();
    return function () { clearInterval(id); return Math.round((Date.now() - t0) / 1000); };
  }
  function record(kind, right, n, pass, secs) {
    var ex = S.get("pn-exams", []);
    ex.push({ d: Date.now(), k: kind, r: right, n: n, p: pass ? 1 : 0, s: secs });
    S.set("pn-exams", ex.slice(-60));
  }
  function examQuiz(root, kind, done) {
    var K = KIND[kind], list = kind === "base" ? drawBase() : shuffle(QUIZ.filter(function (q) { return q.t === "vela"; })).slice(0, 5);
    var orders = list.map(function () { return shuffle([0, 1, 2]); }), picks = list.map(function () { return null; }), cur = 0, over = false;
    root.innerHTML = "";
    var top = h("div", "ex-top", "<strong>" + K.name + "</strong>"), body = h("div", "pn-card qr"), dots = h("div", "ex-dots");
    var hand = h("button", "pn-btn small", "Consegna");
    root.appendChild(top); root.appendChild(dots); root.appendChild(body);
    var stop = timer(top, K.min, finish);
    top.appendChild(hand);
    function paintDots() {
      dots.innerHTML = "";
      list.forEach(function (q, n) {
        var b = h("button", (n === cur ? "cur " : "") + (over ? (picks[n] === 0 ? "ok" : "ko") : picks[n] != null ? "done" : ""), String(n + 1));
        b.type = "button";
        b.addEventListener("click", function () { cur = n; show(); });
        dots.appendChild(b);
      });
    }
    function show() {
      paintDots();
      body.innerHTML = "";
      body.appendChild(h("div", "qr-head", "<span>Domanda " + (cur + 1) + " di " + list.length + "</span>"));
      body.appendChild(questionView(list[cur], orders[cur], picks[cur], over ? "review" : "exam", function (idx) { picks[cur] = idx; paintDots(); }));
      if (over && picks[cur] != null) { /* review of an answered question shows right and wrong */
        var bs = body.querySelectorAll(".quiz-opts button");
        orders[cur].forEach(function (idx, n) { if (idx === 0) bs[n].classList.add("right"); else if (idx === picks[cur]) bs[n].classList.add("wrong"); });
        if (list[cur].w && !body.querySelector(".qr-why")) body.querySelector(".qr-body").appendChild(h("p", "qr-why", list[cur].w));
      }
      var nav = h("div", "qr-nav"), prev = h("button", "pn-btn ghost", "Indietro"), next = h("button", "pn-btn" + (over ? " ghost" : ""), "Avanti");
      prev.disabled = cur === 0; next.disabled = cur === list.length - 1;
      prev.addEventListener("click", function () { cur--; show(); });
      next.addEventListener("click", function () { cur++; show(); });
      nav.appendChild(prev); nav.appendChild(next);
      body.appendChild(nav);
    }
    var asked = false;
    hand.addEventListener("click", function () {
      var blank = picks.filter(function (p) { return p == null; }).length;
      if (blank && !asked) { asked = true; hand.textContent = "Consegna con " + blank + " in bianco?"; return; }
      finish();
    });
    function finish() {
      if (over) return;
      over = true;
      var secs = stop(), right = 0;
      list.forEach(function (q, n) { var ok = picks[n] === 0; if (ok) right++; answer(q.i, ok); });
      var pass = list.length - right <= K.max;
      record(kind, right, list.length, pass, secs);
      top.innerHTML = "<strong>" + K.name + ": correzione</strong>";
      var res = h("div", "verdict " + (pass ? "pass" : "fail"), "<b>" + (pass ? "Superato" : "Non superato") + "</b>" + right + " risposte giuste su " + list.length + " in " + mmss(secs) +
        ". Errori ammessi: " + K.max + ". Le risposte lasciate in bianco valgono come errori. Tocca i numeri per rivedere ogni domanda.");
      root.insertBefore(res, dots);
      var go = h("button", "pn-btn", "Continua");
      go.addEventListener("click", function () { done({ kind: kind, right: right, n: list.length, pass: pass }); });
      res.appendChild(h("div", "pn-row")).appendChild(go);
      cur = Math.max(0, picks.findIndex(function (p) { return p !== 0; }));
      show();
      window.scrollTo(0, 0);
    }
    show();
  }
  function examChart(root, kind, done) {
    root.innerHTML = "";
    var K = KIND[kind], top = h("div", "ex-top", "<strong>" + K.name + "</strong>"), body = h("div");
    var hand = h("button", "pn-btn small", "Consegna"), session;
    root.appendChild(top); root.appendChild(body);
    var stop = timer(top, K.min, function () { session.submit(); });
    top.appendChild(hand);
    session = window.PN_chart.session(body, {
      kind: kind === "c12" ? "12" : "sl", exam: true,
      onDone: function (r) {
        var secs = stop(), need = kind === "c12" ? 4 : 3, pass = r.right >= need;
        record(kind, r.right, r.n, pass, secs);
        top.innerHTML = "<strong>" + K.name + ": correzione</strong>";
        var res = h("div", "verdict " + (pass ? "pass" : "fail"), "<b>" + (pass ? "Superato" : "Non superato") + "</b>" + r.right + " quesiti esatti su " + r.n + " in " + mmss(secs) + ". Ne servono almeno " + need +
          ". All'esame vero questa prova è propedeutica: se non la superi, l'esame si ferma qui.");
        var go = h("button", "pn-btn", "Continua");
        go.addEventListener("click", function () { done({ kind: kind, right: r.right, n: r.n, pass: pass }); });
        res.appendChild(h("div", "pn-row")).appendChild(go);
        root.insertBefore(res, body);
        window.scrollTo(0, 0);
      }
    });
    hand.addEventListener("click", function () { session.submit(); });
  }
  function examPage(root) {
    function menu() {
      root.innerHTML = "";
      root.appendChild(h("p", "pn-label", "L'esame completo, nell'ordine vero"));
      var g = h("div", "ex-types");
      PATHS.forEach(function (p) {
        var b = h("button", "ex-type", "<strong>" + p[0] + "</strong><span>" + p[1].map(function (k) { return KIND[k].name; }).join(" → ") + "</span>");
        b.type = "button";
        b.addEventListener("click", function () { runPath(p[0], p[1]); });
        g.appendChild(b);
      });
      root.appendChild(g);
      root.appendChild(h("p", "pn-label", "Una prova sola"));
      g = h("div", "ex-types");
      ["base", "vela", "c12", "csl"].forEach(function (k) {
        var b = h("button", "ex-type", "<strong>" + KIND[k].name + "</strong><span>" + KIND[k].sub + "</span>");
        b.type = "button";
        b.addEventListener("click", function () { runPath(KIND[k].name, [k]); });
        g.appendChild(b);
      });
      root.appendChild(g);
      var ex = S.get("pn-exams", []).slice(-12).reverse();
      if (ex.length) {
        root.appendChild(h("p", "pn-label", "Le tue ultime prove"));
        root.appendChild(h("table", "hist", "<tr><th>Data</th><th>Prova</th><th>Risultato</th><th>Tempo</th><th></th></tr>" + ex.map(function (x) {
          return "<tr><td>" + new Date(x.d).toLocaleDateString("it-IT", { day: "numeric", month: "short" }) + "</td><td>" + KIND[x.k].name + "</td><td>" + x.r + " / " + x.n + "</td><td>" + mmss(x.s) +
            '</td><td class="' + (x.p ? "p" : "f") + '">' + (x.p ? "Superata" : "Non superata") + "</td></tr>";
        }).join("")));
      }
      root.appendChild(h("p", "pn-muted", "All'esame vero puoi usare una calcolatrice non programmabile, le tue carte 5/D e 42/D e gli strumenti da carteggio. Niente telefono e niente libri."));
    }
    function runPath(name, kinds) {
      var results = [], i = 0;
      function next(r) {
        if (r) results.push(r);
        if (i >= kinds.length) return end();
        var k = kinds[i++];
        (k === "base" || k === "vela" ? examQuiz : examChart)(root, k, next);
      }
      function end() {
        root.innerHTML = "";
        var pass = results.every(function (r) { return r.pass; });
        root.appendChild(h("div", "verdict " + (pass ? "pass" : "fail"), "<b>" + name + ": " + (pass ? "teoria superata" : "teoria non superata") + "</b>" +
          results.map(function (r) { return KIND[r.kind].name + ": " + r.right + " su " + r.n + (r.pass ? ", superata" : ", non superata"); }).join("<br>") +
          (pass ? "<br>All'esame vero ora passeresti alla prova pratica." : "<br>All'esame vero puoi ripetere una volta, dopo almeno 30 giorni, solo la prova non superata.")));
        var b = h("button", "pn-btn", "Torna alle prove");
        b.addEventListener("click", menu);
        root.appendChild(b);
      }
      next();
    }
    menu();
  }

  // ---------------------------------------------------------------- flashcards (Leitner boxes) and glossary
  var GAP = [0, 1, 3, 7, 21];
  function cardPage(root) {
    var pick = {}, CT = THEMES.filter(function (t) { return CARDS.some(function (c) { return c.t === t.k; }); });
    function menu() {
      root.innerHTML = "";
      var st = S.get("pn-cards", {}), day = today();
      root.appendChild(h("p", "pn-label", "Argomenti (nessuno = tutti)"));
      var chips = h("div", "chips");
      CT.forEach(function (t) {
        var all = CARDS.filter(function (c) { return c.t === t.k; }), known = all.filter(function (c) { return st[c.i] && st[c.i][0] >= 2; }).length;
        var b = h("button", "chip" + (pick[t.k] ? " on" : ""), t.n + "<small>" + known + "/" + all.length + "</small>");
        b.type = "button";
        b.addEventListener("click", function () { pick[t.k] = !pick[t.k]; menu(); });
        chips.appendChild(b);
      });
      root.appendChild(chips);
      var any = Object.keys(pick).some(function (k) { return pick[k]; });
      var pool = CARDS.filter(function (c) { return !any || pick[c.t]; });
      var due = pool.filter(function (c) { return st[c.i] && st[c.i][1] <= day; }), fresh = pool.filter(function (c) { return !st[c.i]; });
      var known = pool.filter(function (c) { return st[c.i] && st[c.i][0] >= 2; }).length;
      root.appendChild(h("div", "tiles", '<div class="tile"><small>Da ripassare oggi</small><b>' + due.length + '</b></div><div class="tile"><small>Nuove</small><b>' + fresh.length +
        '</b></div><div class="tile"><small>Imparate</small><b>' + known + "<span> / " + pool.length + "</span></b>" + bar(pct(known, pool.length), true) + "</div>"));
      var deck = shuffle(due).concat(shuffle(fresh).slice(0, Math.max(0, 20 - due.length)));
      var row = h("div", "pn-row"), go = h("button", "pn-btn", deck.length ? "Studia " + deck.length + " carte" : "Niente da ripassare oggi"), all = h("button", "pn-btn ghost", "Ripassale tutte comunque");
      go.disabled = !deck.length;
      go.addEventListener("click", function () { run(deck); });
      all.addEventListener("click", function () { run(shuffle(pool).slice(0, 30)); });
      row.appendChild(go); row.appendChild(all);
      root.appendChild(row);
      root.appendChild(h("p", "pn-muted", "Una carta che sai torna dopo 1, 3, 7 e poi 21 giorni. Una carta che sbagli ricomincia da capo."));
    }
    function run(deck) {
      var i = 0, good = 0;
      function step() {
        root.innerHTML = "";
        if (i >= deck.length) {
          root.appendChild(h("div", "verdict pass", "<b>Sessione finita</b>" + good + " carte sapute su " + deck.length + "."));
          var b = h("button", "pn-btn", "Torna alle carte");
          b.addEventListener("click", menu);
          return root.appendChild(b);
        }
        var c = deck[i];
        root.appendChild(h("div", "qr-head", "<span>Carta " + (i + 1) + " di " + deck.length + "</span>" + bar(pct(i, deck.length))));
        var wrap = h("div", "fc-wrap"), card = h("button", "fc", '<span class="fc-face fc-front"><small>' + TNAME[c.t] + "</small>" + c.f + '</span><span class="fc-face fc-back">' + c.b + "</span>");
        card.type = "button";
        card.setAttribute("aria-label", "Gira la carta");
        if (c.b.length > 260) card.style.minHeight = "340px";
        var act = h("div", "fc-actions"), no = h("button", "pn-btn no", "Non la sapevo"), yes = h("button", "pn-btn yes", "La sapevo"), tip = h("p", "pn-muted", "Pensa alla risposta, poi tocca la carta per girarla.");
        act.hidden = true;
        card.addEventListener("click", function () { card.classList.toggle("flip"); act.hidden = false; tip.hidden = true; });
        function mark(ok) {
          var st = S.get("pn-cards", {}), box = ok ? Math.min(4, ((st[c.i] || [0])[0]) + 1) : 0;
          st[c.i] = [box, today() + GAP[box]];
          S.set("pn-cards", st);
          if (ok) good++;
          i++; step();
        }
        no.addEventListener("click", function () { mark(false); });
        yes.addEventListener("click", function () { mark(true); });
        act.appendChild(no); act.appendChild(yes);
        wrap.appendChild(card);
        root.appendChild(wrap); root.appendChild(tip); root.appendChild(act);
        card.focus();
      }
      step();
    }
    menu();
  }
  function glossaryPage(root) {
    var terms = CARDS.filter(function (c) { return !/\?\s*$/.test(c.f.replace(/<[^>]+>/g, "")); }).sort(function (a, b) { return a.f.replace(/<[^>]+>/g, "").localeCompare(b.f.replace(/<[^>]+>/g, ""), "it"); });
    var input = h("input", "pn-in wide"), list = h("dl", "gl-list"), n = h("p", "pn-muted");
    input.type = "search"; input.placeholder = "Cerca un termine: opera viva, scarroccio, cardinale…"; input.id = "gl-search"; input.setAttribute("aria-label", "Cerca nel glossario");
    function paint() {
      var q = input.value.trim().toLowerCase();
      var hits = terms.filter(function (c) { return !q || (c.f + " " + c.b).toLowerCase().indexOf(q) >= 0; });
      n.textContent = hits.length + " termini.";
      list.innerHTML = hits.map(function (c) { return "<dt>" + c.f + "<small>" + TNAME[c.t] + "</small></dt><dd>" + c.b + "</dd>"; }).join("");
    }
    input.addEventListener("input", paint);
    root.appendChild(input); root.appendChild(n); root.appendChild(list);
    paint();
  }

  // ---------------------------------------------------------------- study plan
  function planPage(root) {
    function paint() {
      root.innerHTML = tiles();
      var read = S.get("pn-read", []), done = S.get("pn-plan", {}), ex = S.get("pn-exams", []), lab = S.get("pn-lab", {}), cst = S.get("pn-cards", {});
      var row = h("div", "pn-row"), a = h("a", "pn-btn", "Scarica il corso in PDF"), note = h("span", "pn-muted", "Tutto il corso da stampare: percorso, teoria, esercizi con soluzione, eserciziario e flashcard.");
      a.href = root.dataset.pdf || PN.pdf; a.setAttribute("download", PN.pdf || "");
      a.addEventListener("click", function (ev) {       // inside Claude a page cannot start a download by itself: ask the viewer
        if (!(window.claude && window.claude.use)) return;
        ev.preventDefault();
        note.textContent = "Preparo il PDF…";
        window.claude.use("downloads").then(function (d) {
          if (!d) throw new Error("no downloads");
          return fetch(a.href).then(function (r) { if (!r.ok) throw new Error("no file"); return r.blob(); }).then(function (b) { return d.save({ filename: PN.pdf, data: b }); });
        }).then(function () { note.textContent = "PDF pronto."; }, function () { note.textContent = "In questa anteprima il download non è disponibile: il PDF è allegato nella chat e nella versione pubblicata del sito."; });
      });
      row.appendChild(a); row.appendChild(note);
      root.appendChild(row);
      root.appendChild(h("p", "pn-label", "Il percorso: dieci settimane"));
      PLAN.forEach(function (w, wi) {
        var tasks = w.tasks.map(function (t, ti) {
          var kind = t[0], rest = t[1], key = wi + "." + ti, ok = false, label = "", extra = "", manual = false;
          if (kind === "c") { ok = read.indexOf(rest) >= 0; label = '<a href="' + window.PN_href(rest) + '">' + title(rest) + "</a>"; manual = true; }
          else if (kind === "q") {
            var p = rest.split(" "), s = themeStats(p[0]), need = +p[1] || 20, acc = pct(s.right, s.right + s.wrong);
            ok = s.seen >= Math.min(need, s.total) && acc >= 75;
            label = '<a href="' + window.PN_href("quiz") + '" data-train="' + p[0] + '">Quiz: ' + TNAME[p[0]] + "</a>";
            extra = s.seen + " su " + Math.min(need, s.total) + " domande" + (s.seen ? ", " + acc + "% giuste (servono 75%)" : "");
          } else if (kind === "x") {
            ok = ex.some(function (x) { return x.k === rest && x.p; });
            label = '<a href="' + window.PN_href("esame") + '">Supera: ' + KIND[rest].name + "</a>";
          } else if (kind === "l") {
            var q = rest.split(" "), have = lab[q[0]] || 0;
            ok = have >= +q[1];
            label = '<a href="' + window.PN_href("carteggio") + '">Carteggio ' + (q[0] === "12" ? "entro 12 miglia" : "senza limiti") + ": " + q[1] + " esercizi giusti</a>";
            extra = have + " su " + q[1];
          } else if (kind === "f") {
            var cs = CARDS.filter(function (c) { return c.t === rest; }), kn = cs.filter(function (c) { return cst[c.i] && cst[c.i][0] >= 2; }).length;
            ok = cs.length > 0 && kn >= 0.8 * cs.length;
            label = '<a href="' + window.PN_href("flashcard") + '">Flashcard: ' + TNAME[rest] + "</a>";
            extra = kn + " su " + cs.length + " imparate";
          } else { ok = !!done[key]; label = "<span>" + rest + "</span>"; manual = true; }
          return { ok: ok, html: '<label class="task' + (ok ? " done" : "") + '"><input type="checkbox" id="t-' + wi + "-" + ti + '" data-kind="' + kind + '" data-key="' + (kind === "c" ? rest : key) + '"' + (ok ? " checked" : "") + (manual ? "" : " disabled") + ">" +
            label + (extra ? "<em>" + extra + "</em>" : "") + "</label>" };
        });
        var n = tasks.filter(function (t) { return t.ok; }).length;
        var d = h("details", "week", "<summary><strong>" + w.title + "</strong><span>" + n + "/" + tasks.length + "</span>" + bar(pct(n, tasks.length), n === tasks.length) + '</summary><div class="week-body"><p>' + w.note + "</p>" +
          tasks.map(function (t) { return t.html; }).join("") + "</div>");
        d.open = n < tasks.length && !root.querySelector(".week[open]");
        root.appendChild(d);
      });
      root.querySelectorAll(".task input:not([disabled])").forEach(function (box) {
        box.addEventListener("change", function () {
          if (box.dataset.kind === "c") {
            var r = S.get("pn-read", []), at = r.indexOf(box.dataset.key);
            if (box.checked && at < 0) r.push(box.dataset.key); else if (!box.checked && at >= 0) r.splice(at, 1);
            S.set("pn-read", r);
            if (window.PN_paintRead) window.PN_paintRead();
          } else { var dn = S.get("pn-plan", {}); dn[box.dataset.key] = box.checked ? 1 : 0; S.set("pn-plan", dn); }
          var open = [].map.call(root.querySelectorAll(".week"), function (x) { return x.open; });
          paint();
          root.querySelectorAll(".week").forEach(function (x, n) { x.open = open[n]; });
        });
      });
      var reset = h("button", "pn-btn ghost small", "Azzera tutti i progressi"), sure = false;
      reset.addEventListener("click", function () {
        if (!sure) { sure = true; reset.textContent = "Sicuro? Tocca di nuovo per cancellare tutto"; return; }
        ["pn-read", "pn-quiz", "pn-exams", "pn-cards", "pn-plan", "pn-lab"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
        if (window.PN_paintRead) window.PN_paintRead();
        paint();
      });
      root.appendChild(h("div", "pn-row")).appendChild(reset);
    }
    paint();
  }

  window.PN_app = Object.assign(window.PN_app || {}, {
    stats: function (root) { root.innerHTML = "<h2>A che punto sei</h2>" + tiles(); },
    quiz: quizPage, esame: examPage, flashcard: cardPage, glossario: glossaryPage, percorso: planPage,
    carteggio: function (root) { window.PN_chart.page(root); }
  });
})();
