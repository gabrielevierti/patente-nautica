/* patentenautica: interactive demos, part one. The kit every demo receives, then lights, right of way, sound signals, buoys, light characters. */
(function () {
  "use strict";
  var D = {};
  var K = "#dfe6ee", O = "#fe8b3c", DIM = "#7f93a8", BG = "#0a1826", GREEN = "#35d07f", RED = "#ff5a5f", WHITE = "#fff6d6", YELLOW = "#ffd24a", BLUE = "#6db7ff", SEA = "#0f2a44", LINE = "#1f3550";
  var RAD = Math.PI / 180;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function num(x, d) { return (+x).toFixed(d == null ? 1 : d).replace(".", ","); }
  function norm(a) { return ((a % 360) + 360) % 360; }
  function d3(a) { return ("00" + Math.round(norm(a)) % 360).slice(-3) + "°"; }

  // ---------------------------------------------------------------- SVG strings
  function ln(x1, y1, x2, y2, c, w, dash) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || K) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + "/>"; }
  function pth(d, stroke, w, fill, dash) { return '<path d="' + d + '" fill="' + (fill || "none") + '" stroke="' + (stroke || "none") + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + "/>"; }
  function tx(x, y, s, anchor, color, size, weight) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "start") + '" fill="' + (color || K) + '" font-size="' + (size || 13) + '"' + (weight ? ' font-weight="' + weight + '"' : "") + ">" + s + "</text>"; }
  function circ(x, y, r, fill, stroke, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (fill || "none") + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (w || 2) + '"' : "") + "/>"; }
  function rect(x, y, w, h, fill, stroke, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + (fill || "none") + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="1.5"' : "") + "/>"; }
  function pol(r, deg) { return [r * Math.sin(deg * RAD), -r * Math.cos(deg * RAD)]; }       // 0° is up (north), clockwise
  function arrow(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = 9 + (w || 2);
    return ln(x1, y1, x2 - Math.cos(a) * s * 0.6, y2 - Math.sin(a) * s * 0.6, c, w || 2.5) + '<polygon points="' + [x2, y2, x2 - s * Math.cos(a - 0.42), y2 - s * Math.sin(a - 0.42), x2 - s * Math.cos(a + 0.42), y2 - s * Math.sin(a + 0.42)].map(function (v) { return v.toFixed(1); }).join(" ") + '" fill="' + (c || K) + '"/>';
  }
  function boat(x, y, deg, len, fill, stroke, extra) {              // a hull seen from above, bow at deg
    var L = len / 2, B = len * 0.19;
    return '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + deg.toFixed(1) + ')">' +
      pth("M0 " + -L + " C" + B + " " + -L * 0.35 + " " + B + " " + L * 0.45 + " " + B * 0.72 + " " + L + " L" + -B * 0.72 + " " + L + " C" + -B + " " + L * 0.45 + " " + -B + " " + -L * 0.35 + " 0 " + -L + "Z", stroke || K, 1.6, fill || "#28405c") + (extra || "") + "</g>";
  }
  function glow(x, y, c, r) { return circ(x, y, (r || 5) * 3.2, c).replace("/>", ' opacity="0.16"/>') + circ(x, y, (r || 5) * 1.8, c).replace("/>", ' opacity="0.3"/>') + circ(x, y, r || 5, c); }
  function sector(cx, cy, r, a0, a1, fill, op) {                    // a pie slice from bearing a0 to a1, clockwise
    var p0 = pol(r, a0), p1 = pol(r, a1), big = norm(a1 - a0) > 180 ? 1 : 0;
    return '<path d="M' + cx + " " + cy + " L" + (cx + p0[0]).toFixed(1) + " " + (cy + p0[1]).toFixed(1) + " A" + r + " " + r + " 0 " + big + " 1 " + (cx + p1[0]).toFixed(1) + " " + (cy + p1[1]).toFixed(1) + 'Z" fill="' + fill + '" opacity="' + (op || 0.3) + '"/>';
  }

  // ---------------------------------------------------------------- the kit
  function kit(el) {
    el.innerHTML = '<div class="lm-stage"></div><div class="lm-controls"></div><div class="lm-opts" hidden></div><p class="lm-readout" aria-live="polite" hidden></p><p class="lm-caption"></p>';
    var stage = el.children[0], ctr = el.children[1], opts = el.children[2], out = el.children[3], cap = el.children[4];
    var state = {}, draw = function () {}, vw = 1, vh = 1, uid = 0;
    function update() { draw(state); }
    function field(label) {
      var l = document.createElement("label");
      l.appendChild(document.createTextNode(label + " "));
      ctr.appendChild(l);
      return l;
    }
    var h = {
      el: el, stage: stage, state: state, update: update, hero: !!el.dataset.hero,
      caption: function (t) { cap.textContent = t; },
      readout: function (t) { out.innerHTML = t; out.hidden = !t; },
      svg: function (w, hh, inner, alt) { vw = w; vh = hh; stage.innerHTML = '<svg viewBox="0 0 ' + w + " " + hh + '" role="img" aria-label="' + (alt || cap.textContent).replace(/"/g, "") + '">' + inner + "</svg>"; },
      html: function (inner) { stage.innerHTML = '<div class="lm-html">' + inner + "</div>"; return stage.firstChild; },
      slider: function (key, label, min, max, step, val, show) {
        var l = field(label), i = document.createElement("input"), o = document.createElement("output");
        i.type = "range"; i.min = min; i.max = max; i.step = step; i.value = val; i.id = "d" + (el.dataset.demo || "") + "-" + key + (uid++);
        var sync = function () { state[key] = +i.value; o.textContent = show ? show(state[key]) : num(state[key]); };
        i.addEventListener("input", function () { sync(); update(); });
        l.appendChild(i); l.appendChild(o);
        sync();
        return { set: function (v) { i.value = v; sync(); } };
      },
      select: function (key, label, options, val) {
        var l = field(label), s = document.createElement("select");
        s.id = "d" + (el.dataset.demo || "") + "-" + key + (uid++);
        options.forEach(function (op) { var e = document.createElement("option"); e.value = op[0]; e.textContent = op[1]; s.appendChild(e); });
        s.value = val; state[key] = s.value;
        s.addEventListener("change", function () { state[key] = s.value; update(); });
        l.appendChild(s);
        return { set: function (v) { s.value = v; state[key] = s.value; }, el: l };
      },
      check: function (key, label, val) {
        var l = field(label), i = document.createElement("input");
        l.className = "lm-check";
        i.type = "checkbox"; i.checked = !!val; i.id = "d" + (el.dataset.demo || "") + "-" + key + (uid++);
        state[key] = !!val;
        i.addEventListener("change", function () { state[key] = i.checked; update(); });
        l.appendChild(i);
        return { set: function (v) { i.checked = !!v; state[key] = !!v; } };
      },
      button: function (label, fn) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "lm-btn"; b.textContent = label;
        b.addEventListener("click", function () { fn(b); update(); });
        ctr.appendChild(b);
        return b;
      },
      // answers to pick from: labels, the index of the right one, and what to do after the pick
      opts: function (labels, right, after) {
        opts.hidden = false; opts.innerHTML = "";
        labels.forEach(function (t, n) {
          var b = document.createElement("button");
          b.type = "button"; b.textContent = t;
          b.addEventListener("click", function () {
            opts.querySelectorAll("button").forEach(function (x, m) { x.disabled = true; if (m === right) x.classList.add("right"); });
            if (n !== right) b.classList.add("wrong");
            if (after) after(n === right);
          });
          opts.appendChild(b);
        });
      },
      noOpts: function () { opts.hidden = true; opts.innerHTML = ""; },
      // pointer on the drawing: fn(x, y, "down" | "move" | "up") in viewBox units
      drag: function (fn, touch) {
        var on = false;
        stage.style.touchAction = touch || "none";
        function at(e, phase) {
          var g = stage.firstElementChild; if (!g) return;
          var r = g.getBoundingClientRect();
          fn((e.clientX - r.left) / r.width * vw, (e.clientY - r.top) / r.height * vh, phase);
          update();
        }
        stage.addEventListener("pointerdown", function (e) { on = true; try { stage.setPointerCapture(e.pointerId); } catch (x) {} at(e, "down"); });
        stage.addEventListener("pointermove", function (e) { if (on) at(e, "move"); });
        stage.addEventListener("pointerup", function (e) { if (on) { on = false; at(e, "up"); } });
        stage.addEventListener("pointercancel", function () { on = false; });
      },
      onDraw: function (fn) { draw = fn; update(); },
      // fn(seconds, seconds since the last frame) every frame while the demo is on the page
      animate: function (fn) {
        var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, last = 0;
        function tick(t) { if (!el.isConnected) return; t /= 1000; fn(t, last ? Math.min(0.1, t - last) : 0); last = t; if (!still) requestAnimationFrame(tick); }
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(tick); else fn(0, 0);
      }
    };
    return h;
  }

  // ================================================================ navigation lights seen at night
  // a light: [kind, u along the hull (-1 stern, 1 bow), height 0..1, v side]. Kinds: M masthead, G green side, R red side, S stern, Y towing,
  // w r g y all-round, T tricolour.
  var Gs = ["G", 0.3, 0.26, 1], Rs = ["R", 0.3, 0.26, -1], St = ["S", -1, 0.2, 0];
  var SHIPS = [
    ["motore", "A motore, meno di 50 m", [["M", 0.3, 0.6, 0], Gs, Rs, St], [], "Un fanale di testa d'albero, i due fanali laterali e il coronamento."],
    ["motore50", "A motore, 50 m o più", [["M", 0.65, 0.5, 0], ["M", -0.35, 0.78, 0], Gs, Rs, St], [], "Due fanali di testa d'albero: quello verso poppa è più alto. Così capisci da che parte va."],
    ["motore12", "A motore, meno di 12 m", [["w", 0.1, 0.55, 0], Gs, Rs], [], "Può mostrare un solo bianco visibile a 360° al posto di testa d'albero e coronamento, più i laterali."],
    ["motore7", "A motore, meno di 7 m e non oltre 7 nodi", [["w", 0, 0.42, 0]], [], "Basta un bianco a 360°. Se può, mostra anche i fanali laterali."],
    ["vela", "A vela", [Gs, Rs, St], [], "Solo laterali e coronamento: una vela non ha il fanale di testa d'albero.", 1],
    ["velatri", "A vela sotto i 20 m, con il tricolore", [["T", 0.1, 0.97, 0]], [], "Un solo fanale in testa d'albero fa da verde, da rosso e da coronamento.", 1],
    ["velarv", "A vela, con rosso su verde", [Gs, Rs, St, ["r", 0.1, 0.97, 0], ["g", 0.1, 0.87, 0]], [], "Facoltativi: rosso sopra verde a 360° in testa d'albero. Mai insieme al tricolore.", 1],
    ["velamotore", "A vela con il motore acceso", [["M", 0.1, 0.7, 0], Gs, Rs, St], [["conedown", 0.62, 0.5]], "Di notte è a tutti gli effetti una nave a motore. Di giorno mostra a prua un cono con la punta in basso.", 1],
    ["strascico", "Peschereccio a strascico", [["g", 0.1, 0.74, 0], ["w", 0.1, 0.62, 0], Gs, Rs, St], [["hourglass", 0.1, 0.7]], "Verde su bianco. Con abbrivo aggiunge laterali e coronamento. Di giorno due coni uniti per i vertici."],
    ["pesca", "Peschereccio non a strascico", [["r", 0.1, 0.74, 0], ["w", 0.1, 0.62, 0], Gs, Rs, St], [["hourglass", 0.1, 0.7]], "Rosso su bianco. Con abbrivo aggiunge laterali e coronamento. Di giorno due coni uniti per i vertici."],
    ["rimorchio", "Rimorchiatore con rimorchio fino a 200 m", [["M", 0.3, 0.62, 0], ["M", 0.3, 0.75, 0], Gs, Rs, St, ["Y", -1, 0.33, 0]], [], "Due fanali di testa d'albero in verticale e un giallo sopra il coronamento. Oltre i 200 m i bianchi diventano tre e di giorno si mostra un bicono."],
    ["nongoverna", "Nave che non governa", [["r", 0.1, 0.8, 0], ["r", 0.1, 0.66, 0], Gs, Rs, St], [["ball", 0.1, 0.8], ["ball", 0.1, 0.66]], "Due rossi in verticale: non può manovrare. Laterali e coronamento solo se ha abbrivo. Di giorno due palloni."],
    ["limitata", "Nave con manovrabilità limitata", [["r", 0.1, 0.86, 0], ["w", 0.1, 0.74, 0], ["r", 0.1, 0.62, 0], ["M", 0.5, 0.48, 0], Gs, Rs, St], [["ball", 0.1, 0.86], ["diamond", 0.1, 0.74], ["ball", 0.1, 0.62]], "Rosso, bianco, rosso in verticale: il suo lavoro le impedisce di scostarsi. Di giorno pallone, bicono, pallone."],
    ["immersione", "Condizionata dalla propria immersione", [["r", -0.1, 0.9, 0], ["r", -0.1, 0.78, 0], ["r", -0.1, 0.66, 0], ["M", 0.6, 0.5, 0], Gs, Rs, St], [["cylinder", -0.1, 0.78]], "Tre rossi in verticale oltre ai fanali di nave a motore: pesca troppo per uscire dal canale. Di giorno un cilindro."],
    ["pilota", "Nave pilota in servizio", [["w", 0.1, 0.78, 0], ["r", 0.1, 0.66, 0], Gs, Rs, St], [], "Bianco su rosso in testa d'albero, più laterali e coronamento quando è in navigazione."],
    ["ancora", "All'ancora, meno di 50 m", [["w", 0.78, 0.5, 0]], [["ball", 0.78, 0.5]], "Un bianco a 360° dove si vede meglio. Di giorno un pallone nero a prua."],
    ["ancora50", "All'ancora, 50 m o più", [["w", 0.82, 0.56, 0], ["w", -0.85, 0.36, 0]], [["ball", 0.82, 0.56]], "Due bianchi a 360°: quello di prua è più alto di quello di poppa."],
    ["incaglio", "Incagliata", [["w", 0.78, 0.5, 0], ["r", 0.1, 0.82, 0], ["r", 0.1, 0.68, 0]], [["ball", 0.1, 0.9], ["ball", 0.1, 0.78], ["ball", 0.1, 0.66]], "Il fanale di fonda più due rossi in verticale. Di giorno tre palloni."]
  ];
  var LCOL = { M: WHITE, S: WHITE, w: WHITE, G: GREEN, g: GREEN, R: RED, r: RED, Y: YELLOW, y: YELLOW };
  function seen(kind, a) {
    if (kind === "M") return a <= 112.5 || a >= 247.5;
    if (kind === "G") return a <= 112.5 || a >= 358;
    if (kind === "R") return a >= 247.5 || a <= 2;
    if (kind === "S" || kind === "Y") return a > 112.5 && a < 247.5;
    return true;
  }
  D.fanali = function (h) {
    var W = 640, H = h.hero ? 300 : 330, cx = W / 2, hor = H - 96, Lp = 150, Hp = 150, asked = null;
    var sel = h.select("ship", "Nave", SHIPS.map(function (s) { return [s[0], s[1]]; }), "motore50");
    var ang = h.slider("a", "Da dove la guardi", 0, 359, 1, 55, function (v) { return d3(v); });
    h.check("day", "Di giorno", false);
    var ghost = h.check("ghost", "Mostra la sagoma", false);
    h.button("Indovina la nave", function () {
      var s = SHIPS[Math.floor(Math.random() * SHIPS.length)], others = SHIPS.filter(function (x) { return x !== s; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      var all = others.concat([s]).sort(function () { return Math.random() - 0.5; });
      asked = s; sel.set(s[0]); ghost.set(false); sel.el.hidden = true;
      ang.set([20, 50, 80, 140, 180, 220, 280, 310, 340][Math.floor(Math.random() * 9)]);
      h.opts(all.map(function (x) { return x[1]; }), all.indexOf(s), function () { asked = null; sel.el.hidden = false; h.update(); });
    });
    h.caption("Di notte una nave è solo i suoi fanali. Trascina o usa il cursore per girarle intorno: a 000° la vedi di prua, a 090° sei al suo traverso di dritta, a 180° la vedi di poppa.");
    h.drag(function (x, y, ph) { if (ph !== "up") ang.set(Math.round(norm(x / W * 720))); }, "pan-y");
    function px(u, v, a) { return cx + (u * Math.sin(a * RAD) * Lp) - v * Math.cos(a * RAD) * Lp * 0.2; }
    h.onDraw(function (s) {
      var ship = SHIPS.filter(function (x) { return x[0] === s.ship; })[0], a = s.a, day = s.day && !asked, g = "", refl = "", vis = [];
      var sky = day ? "#bfe0f5" : "#061322", sea = day ? "#3f86b8" : "#0a2036";
      g += rect(0, 0, W, hor, sky) + rect(0, hor, W, H - hor, sea) + ln(0, hor, W, hor, day ? "#2f6f9f" : "#12324f", 1.5);
      if (!day) for (var i = 0; i < 26; i++) g += circ((i * 97 + 31) % W, (i * 53 + 17) % (hor - 40), i % 3 ? 0.8 : 1.3, "#9fb6d0");
      // the hull, as a dim shape at night or a dark one by day
      if (day || s.ghost) {
        var xs = px(-1, 0, a), xb = px(1, 0, a), bw = Math.abs(Math.cos(a * RAD)) * Lp * 0.2 + 3, lo = Math.min(xs, xb) - bw, hi = Math.max(xs, xb) + bw, dk = hor - 0.13 * Hp;
        var bowRight = xb >= xs, col = day ? "#1d2c3b" : "#12283d";
        g += pth("M" + lo + " " + dk + " L" + hi + " " + dk + " L" + (hi - (bowRight ? 0 : 6)) + " " + (hor + 3) + " L" + (lo + (bowRight ? 6 : 0)) + " " + (hor + 3) + "Z", "none", 0, col);
        if (ship[5]) {                             // a sailing boat: mast and two sails
          var mx = px(0.1, 0, a), top = hor - 0.95 * Hp;
          g += ln(mx, dk, mx, top, col, 3) + pth("M" + mx + " " + (top + 6) + " L" + px(-0.75, 0, a) + " " + (dk - 8) + " L" + mx + " " + (dk - 8) + "Z", "none", 0, col).replace("/>", ' opacity="0.8"/>') +
            pth("M" + mx + " " + (top + 16) + " L" + px(0.98, 0, a) + " " + (dk - 2) + " L" + px(0.18, 0, a) + " " + (dk - 4) + "Z", "none", 0, col).replace("/>", ' opacity="0.65"/>');
        } else {
          var c0 = px(-0.55, 0, a), c1 = px(0.15, 0, a);
          g += rect(Math.min(c0, c1) - bw * 0.6, hor - 0.32 * Hp, Math.abs(c1 - c0) + bw * 1.2, 0.2 * Hp, col);
          ship[2].forEach(function (l) { if ("MwrgyT".indexOf(l[0]) >= 0) g += ln(px(l[1], 0, a), dk, px(l[1], 0, a), hor - l[2] * Hp, col, 2.5); });
        }
      }
      if (day) {
        ship[3].forEach(function (d) {
          var x = px(d[1], 0, a), y = hor - d[2] * Hp, r = 8;
          if (d[0] === "ball") g += circ(x, y, r, "#0b0f14");
          else if (d[0] === "diamond") g += pth("M" + x + " " + (y - r) + " L" + (x + r) + " " + y + " L" + x + " " + (y + r) + " L" + (x - r) + " " + y + "Z", "none", 0, "#0b0f14");
          else if (d[0] === "cylinder") g += rect(x - r * 0.8, y - r * 1.4, r * 1.6, r * 2.8, "#0b0f14");
          else if (d[0] === "conedown") g += pth("M" + (x - r) + " " + (y - r) + " L" + (x + r) + " " + (y - r) + " L" + x + " " + (y + r) + "Z", "none", 0, "#0b0f14");
          else g += pth("M" + (x - r) + " " + (y - 2 * r) + " L" + (x + r) + " " + (y - 2 * r) + " L" + (x - r) + " " + (y + 2 * r) + " L" + (x + r) + " " + (y + 2 * r) + "Z", "none", 0, "#0b0f14");
        });
      } else {
        ship[2].forEach(function (l) {
          var kind = l[0], cols = [];
          if (kind === "T") cols = a > 112.5 && a < 247.5 ? [WHITE] : a <= 2 || a >= 358 ? [GREEN, RED] : a <= 112.5 ? [GREEN] : [RED];
          else if (seen(kind, a)) cols = [LCOL[kind]];
          cols.forEach(function (c, n) {
            var x = px(l[1], l[3], a) + (cols.length > 1 ? (n ? 7 : -7) : 0), y = hor - l[2] * Hp;
            g += glow(x, y, c, 4.2);
            refl += '<rect x="' + (x - 2) + '" y="' + (hor + 6) + '" width="4" height="' + (30 + l[2] * 40) + '" fill="' + c + '" opacity="0.28" rx="2"/>';
            vis.push(c === GREEN ? "verde" : c === RED ? "rosso" : c === YELLOW ? "giallo" : "bianco");
          });
        });
      }
      g += refl;
      // a small compass of where you are around the ship
      var kx = W - 62, ky = 58, p = pol(34, a);
      g += circ(kx, ky, 40, day ? "rgba(255,255,255,0.55)" : "rgba(10,24,38,0.7)", day ? "#2f6f9f" : LINE, 1) + sector(kx, ky, 38, 0, 112.5, GREEN, 0.28) + sector(kx, ky, 38, 247.5, 360, RED, 0.28) + sector(kx, ky, 38, 112.5, 247.5, "#ffffff", 0.2) +
        boat(kx, ky, 0, 34, day ? "#1d2c3b" : "#28405c", day ? "#1d2c3b" : K) + circ(kx + p[0], ky + p[1], 5, O, "#fff", 1.5) + tx(kx, ky + 56, "tu sei il punto arancione", "middle", day ? "#17324a" : DIM, 10.5);
      h.svg(W, H, g, "Una nave vista di notte con i suoi fanali accesi");
      if (asked) { h.readout("Che nave è? Guarda i fanali, poi scegli."); return; }
      var side = a <= 2 || a >= 358 ? "esattamente di prua: vedi insieme verde e rosso" : a <= 112.5 ? "dal suo lato dritto: ti mostra il <b>verde</b>" : a < 247.5 ? "di poppa: ti mostra solo il <b>coronamento</b>" : "dal suo lato sinistro: ti mostra il <b>rosso</b>";
      var tip = day ? "" : a > 2 && a <= 112.5 && vis.indexOf("verde") >= 0 ? " Verde con verde: in rotta incrociata tra navi a motore ha la precedenza chi vede il verde." : a >= 247.5 && a < 358 && vis.indexOf("rosso") >= 0 ? " Vedi rosso: in rotta incrociata tra navi a motore tocca a te manovrare." : "";
      h.readout("<b>" + ship[1] + "</b>. La guardi " + side + "." + tip + "<br>" + ship[4]);
    });
  };

  // ================================================================ who gives way: animated situations
  // each boat: kind, colour, keyframes [t, x, y, heading]
  var RULES = [
    { t: "Due navi a motore con rotte opposte", wind: null, give: 2, rule: "Regola 14", why: "Nessuna ha la precedenza: tutte e due accostano a dritta e si passano sinistra contro sinistra, rosso con rosso.",
      a: ["motore", [[0, 320, 330, 0], [0.3, 320, 250, 0], [0.5, 345, 190, 25], [0.7, 362, 130, 0], [1, 362, 30, 0]]], b: ["motore", [[0, 320, 30, 180], [0.3, 320, 110, 180], [0.5, 295, 170, 205], [0.7, 278, 230, 180], [1, 278, 330, 180]]] },
    { t: "Rotte incrociate: l'altra arriva dalla tua dritta", wind: null, give: 0, rule: "Regola 15", why: "Tra navi a motore manovra chi vede l'altra sulla propria dritta, cioè chi ne vede il rosso. Accosti a dritta e le passi di poppa.",
      a: ["motore", [[0, 320, 330, 0], [0.3, 320, 262, 0], [0.5, 350, 215, 50], [0.72, 420, 170, 30], [1, 440, 60, 0]]], b: ["motore", [[0, 600, 150, 270], [1, 110, 150, 270]]] },
    { t: "Rotte incrociate: l'altra arriva dalla tua sinistra", wind: null, give: 1, rule: "Regole 15 e 17", why: "Hai diritto di rotta: mantieni rotta e velocità. Tieni d'occhio l'altra e, se non manovra in tempo, manovra tu per evitare l'urto.",
      a: ["motore", [[0, 320, 330, 0], [1, 320, 30, 0]]], b: ["motore", [[0, 40, 150, 90], [0.3, 160, 150, 90], [0.5, 232, 185, 140], [0.72, 300, 250, 120], [1, 470, 270, 90]]] },
    { t: "Raggiungi una nave più lenta", wind: null, give: 0, rule: "Regola 13", why: "Chi raggiunge deve tenersi fuori dalla rotta della nave raggiunta, qualunque tipo di nave sia e da qualunque lato la superi. Vale anche per una vela che raggiunge un motore.",
      a: ["motore", [[0, 320, 340, 0], [0.3, 320, 270, 0], [0.5, 350, 215, 30], [0.7, 368, 150, 0], [1, 368, 30, 0]]], b: ["motore", [[0, 320, 190, 0], [1, 320, 110, 0]]] },
    { t: "Due vele con mure diverse", wind: 0, give: 0, rule: "Regola 12", why: "Tu ricevi il vento da sinistra (mure a sinistra), l'altra da dritta. Manovra chi ha le mure a sinistra: poggi e le passi di poppa.",
      a: ["vela", [[0, 190, 330, 45], [0.35, 262, 258, 45], [0.5, 300, 240, 85], [0.7, 372, 232, 70], [1, 470, 160, 45]]], b: ["vela", [[0, 450, 330, 315], [1, 190, 70, 315]]] },
    { t: "Due vele con le stesse mure", wind: 0, give: 0, rule: "Regola 12", why: "Tutte e due con mure a dritta. Manovra chi è sopravvento, cioè tu, che sei più vicino al vento: orzi e ti tieni discosto.",
      a: ["vela", [[0, 520, 110, 250], [0.3, 440, 139, 250], [0.45, 400, 148, 290], [1, 180, 68, 290]]], b: ["vela", [[0, 540, 260, 290], [1, 240, 150, 290]]] },
    { t: "Tu a motore, l'altra a vela", wind: 0, give: 0, rule: "Regola 18", why: "Una nave a motore lascia libera la rotta a una vela che naviga a vela. Non vale se è la vela a raggiungerti e nei canali stretti.",
      a: ["motore", [[0, 320, 330, 0], [0.3, 320, 265, 0], [0.5, 290, 215, 320], [0.72, 232, 165, 340], [1, 220, 40, 0]]], b: ["vela", [[0, 60, 160, 90], [1, 560, 160, 90]]] },
    { t: "Tu a vela, l'altra sta pescando", wind: 270, give: 0, rule: "Regola 18", why: "Anche la vela deve lasciare libera la rotta a chi è intento alla pesca, a chi non governa e a chi ha manovrabilità limitata.",
      a: ["vela", [[0, 320, 330, 0], [0.3, 320, 262, 0], [0.5, 352, 212, 50], [0.72, 430, 165, 30], [1, 452, 50, 0]]], b: ["pesca", [[0, 540, 150, 270], [1, 380, 150, 270]]] },
    { t: "Attraversi un canale stretto", wind: null, give: 0, rule: "Regola 9", why: "Le unità sotto i 20 metri e le vele non devono intralciare chi può navigare in sicurezza solo dentro il canale: aspetti che passi.",
      a: ["motore", [[0, 90, 200, 90], [0.3, 170, 200, 90], [0.5, 205, 222, 175], [1, 205, 330, 180]]], b: ["nave", [[0, 320, 20, 180], [1, 320, 340, 180]]], canal: 1 }
  ];
  function key(k, t) {
    for (var i = 1; i < k.length; i++) if (t <= k[i][0]) {
      var a = k[i - 1], b = k[i], f = (t - a[0]) / (b[0] - a[0] || 1), dh = ((b[3] - a[3] + 540) % 360) - 180;
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + dh * f];
    }
    return k[k.length - 1].slice(1);
  }
  function craft(kind, p, col, wind) {
    var L = kind === "nave" ? 86 : 44, extra = "";
    if (kind === "vela") {                         // the boom swings to the side away from the wind
      var rel = norm(p[2] - wind), sgn = rel < 180 ? -1 : 1, out = clamp((rel < 180 ? rel : 360 - rel) / 2, 12, 80) * sgn;
      extra = '<g transform="rotate(' + out + ' 0 -4)">' + ln(0, -4, 0, 20, "#fff", 3) + "</g>" + circ(0, -4, 2.5, "#fff");
    } else if (kind === "pesca") extra = ln(-6, 22, -14, 40, DIM, 1.2, "3 3") + ln(6, 22, 14, 40, DIM, 1.2, "3 3") + pth("M-14 40 Q0 50 14 40", DIM, 1.2, "none", "3 3");
    else extra = rect(-5, -6, 10, 16, "rgba(255,255,255,0.35)", null, 2);
    return boat(p[0], p[1], p[2], L, col, "#fff", extra);
  }
  D.precedenze = function (h) {
    var W = 640, H = 360, t = 0, play = false, quiz = false;
    var sel = h.select("sc", "Situazione", RULES.map(function (r, n) { return [n, r.t]; }), "1");
    var btn = h.button("Avvia", function () { if (t >= 1) t = 0; play = !play; });
    h.button("Da capo", function () { t = 0; play = false; });
    h.button("Mettimi alla prova", function () {
      var n = Math.floor(Math.random() * RULES.length);
      sel.set(n); t = 0; play = false; quiz = true;
      h.opts(["Manovro io", "Manovra l'altra", "Manovriamo tutte e due"], RULES[n].give, function () { quiz = false; play = true; h.update(); });
    });
    h.caption("Tu sei la barca arancione. Scegli una situazione e guarda chi deve manovrare e come. La freccia azzurra è il vento.");
    var lastSc = null;
    h.onDraw(function (s) {
      var r = RULES[+s.sc], g = rect(0, 0, W, H, SEA);
      if (lastSc !== s.sc) { if (lastSc !== null && !quiz) { t = 0; play = false; h.noOpts(); } lastSc = s.sc; }
      for (var y = 30; y < H; y += 44) g += pth("M0 " + y + " q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0", "#16395a", 1.2);
      if (r.canal) g += rect(250, 0, 4, H, "#c9a86a") + rect(386, 0, 4, H, "#c9a86a") + tx(396, 22, "canale", "start", "#c9a86a", 11);
      if (r.wind != null) { var w0 = pol(-34, r.wind), w1 = pol(-4, r.wind); g += arrow(60 - w0[0], 52 - w0[1], 60 - w1[0], 52 - w1[1], BLUE, 3) + tx(60, 96, "vento", "middle", BLUE, 11); }
      var tt = quiz ? Math.min(t, 0.22) : t, pa = key(r.a[1], tt), pb = key(r.b[1], tt);
      [[r.a, "#fe8b3c"], [r.b, "#3d6fa0"]].forEach(function (bt) {               // the wake of each boat
        var d = "";
        for (var q = 0; q <= tt + 0.001; q += 0.02) { var p = key(bt[0][1], q); d += (d ? " L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
        g += pth(d, bt[1], 2, "none", "2 6");
      });
      g += craft(r.b[0], pb, "#3d6fa0", r.wind) + craft(r.a[0], pa, O, r.wind) + tx(pa[0] + 26, pa[1] + 4, "tu", "start", O, 12, 700);
      h.svg(W, H, g, r.t);
      btn.textContent = play ? "Pausa" : t >= 1 ? "Rivedi" : "Avvia";
      h.readout(quiz ? "<b>" + r.t + ".</b> Chi deve manovrare?" : "<b>" + ["Manovri tu", "Manovra l'altra", "Manovrate tutte e due"][r.give] + "</b> (" + r.rule + "). " + r.why);
    });
    h.animate(function (time, dt) { if (play) { t = Math.min(1, t + dt / 7); if (t >= 1) play = false; h.update(); } });
  };

  // ================================================================ sound signals, played with Web Audio
  var SOUNDS = [
    ["•", "Sto accostando a dritta", "manovra"], ["• •", "Sto accostando a sinistra", "manovra"], ["• • •", "Sto andando a marcia indietro", "manovra"],
    ["• • • • •", "Non capisco le tue intenzioni, o dubito che tu stia manovrando abbastanza", "manovra"],
    ["—", "Mi avvicino a una curva del canale dove non si vede oltre", "manovra"],
    ["— — •", "In un canale stretto: intendo superarti sulla tua dritta", "sorpasso"], ["— — • •", "In un canale stretto: intendo superarti sulla tua sinistra", "sorpasso"], ["— • — •", "D'accordo, puoi superarmi", "sorpasso"],
    ["—", "Nebbia: nave a motore con abbrivo (ogni 2 minuti)", "nebbia"], ["— —", "Nebbia: nave a motore ferma, senza abbrivo (ogni 2 minuti)", "nebbia"],
    ["— • •", "Nebbia: vela, pesca, nave che non governa, con manovrabilità limitata o che rimorchia (ogni 2 minuti)", "nebbia"],
    ["— • • •", "Nebbia: nave rimorchiata con equipaggio a bordo", "nebbia"], ["• • • •", "Nebbia: nave pilota in servizio, in aggiunta agli altri segnali", "nebbia"]
  ];
  var actx = null;
  function blast(pattern, fast) {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { return 0; }
    var t = actx.currentTime + 0.05, k = fast ? 0.4 : 1, total = 0;
    pattern.split(" ").forEach(function (sym) {
      var dur = (sym === "—" ? 4.5 : 1) * k, o1 = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
      o1.type = "sawtooth"; o1.frequency.value = 174; o2.type = "sawtooth"; o2.frequency.value = 261;
      f.type = "lowpass"; f.frequency.value = 820;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.06); g.gain.setValueAtTime(0.22, t + dur - 0.08); g.gain.linearRampToValueAtTime(0, t + dur);
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(actx.destination);
      o1.start(t); o2.start(t); o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
      t += dur + 1 * k; total += dur + 1 * k;
    });
    return total;
  }
  D.sonori = function (h) {
    h.check("fast", "Più veloce", true);
    h.caption("Un suono breve dura circa un secondo, uno prolungato da quattro a sei. Tocca un segnale per sentirlo. I segnali di manovra si danno solo tra navi in vista una dell'altra, quelli da nebbia quando non ci si vede.");
    var box = h.html(""), current = null;
    function row(s, n) { return '<tr><td><button type="button" class="lm-btn" data-n="' + n + '">Suona</button></td><td style="font:700 1.05rem var(--mono);white-space:nowrap;color:#fe8b3c">' + s[0] + "</td><td>" + s[1] + "</td></tr>"; }
    function table() {
      box.innerHTML = "<table>" + ["manovra", "sorpasso", "nebbia"].map(function (grp) {
        return '<tr><th colspan="3" style="text-align:left;color:#9fb0c2;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase">' + { manovra: "Manovra e avvertimento, in vista", sorpasso: "Sorpasso in canale stretto", nebbia: "Visibilità ridotta" }[grp] + "</th></tr>" +
          SOUNDS.map(function (s, n) { return s[2] === grp ? row(s, n) : ""; }).join("");
      }).join("") + "</table>";
    }
    table();
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-n]");
      if (b) blast(SOUNDS[+b.dataset.n][0], h.state.fast);
    });
    h.button("Ascolta e indovina", function () {
      var pool = SOUNDS.filter(function (s, n) { return n !== 4; }), s = pool[Math.floor(Math.random() * pool.length)];
      var all = pool.filter(function (x) { return x !== s && x[0] !== s[0]; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3).concat([s]).sort(function () { return Math.random() - 0.5; });
      current = s; blast(s[0], true);
      h.readout("Che cosa significa il segnale che hai sentito?");
      h.opts(all.map(function (x) { return x[1]; }), all.indexOf(s), function (ok) { h.readout((ok ? "Giusto: " : "Era: ") + "<b>" + s[0] + "</b> " + s[1] + "."); });
    });
    h.button("Risentilo", function () { if (current) blast(current[0], true); });
    h.onDraw(function () {});
  };

  // ================================================================ light rhythms, shared by buoys and lighthouses
  // a rhythm is a list of seconds: on, off, on, off... A negative first value means the light starts dark.
  function rep(n, on, off) { var a = []; for (var i = 0; i < n; i++) a.push(on, off); return a; }
  var RH = {
    F: [1, 0], Fl: [0.5, 4.5], LFl: [2, 8], Fl2: [0.5, 1.5, 0.5, 7.5], Fl3: [0.5, 1.5, 0.5, 1.5, 0.5, 10.5], Fl21: [0.5, 1, 0.5, 3, 0.5, 6.5],
    Oc: [4.5, 1.5], Iso: [2, 2], Q: [0.3, 0.7], VQ: [0.2, 0.3], Q3: rep(2, 0.3, 0.7).concat([0.3, 7.7]), Q6: rep(6, 0.3, 0.7).concat([2, 7]), Q9: rep(8, 0.3, 0.7).concat([0.3, 6.7]), MoA: [0.4, 0.4, 1.2, 6]
  };
  function period(r) { return r.reduce(function (a, b) { return a + b; }, 0); }
  function lit(r, t) { var p = period(r), x = t % p; for (var i = 0; i < r.length; i++) { if (x < r[i]) return i % 2 === 0; x -= r[i]; } return false; }
  function strip(r, x, y, w, hh, col, t) {         // the rhythm drawn as a bar over one period, with a cursor
    var p = period(r), g = rect(x, y, w, hh, "#0c1b2b", LINE, 4), at = 0;
    r.forEach(function (d, i) { if (i % 2 === 0 && d > 0) g += rect(x + at / p * w, y + 2, Math.max(2, d / p * w), hh - 4, col, null, 2); at += d; });
    return g + ln(x + (t % p) / p * w, y - 3, x + (t % p) / p * w, y + hh + 3, "#fff", 2) + tx(x, y + hh + 16, "0 s", "start", DIM, 11) + tx(x + w, y + hh + 16, num(p, p % 1 ? 1 : 0) + " s", "end", DIM, 11);
  }

  // ================================================================ IALA buoyage, region A
  var MARKS = [
    ["Laterale di sinistra", "cil", ["#d8343a"], "can", RED, "Fl", "Lam. rossa (qualsiasi ritmo)", "Rossa, cilindrica, miraglio a cilindro rosso. Entrando dal mare in un porto o in un canale la lasci alla tua sinistra."],
    ["Laterale di dritta", "con", ["#1f9d55"], "cone", GREEN, "Fl", "Lam. verde (qualsiasi ritmo)", "Verde, conica, miraglio a cono verde con la punta in alto. Entrando dal mare la lasci alla tua dritta."],
    ["Canale principale a dritta", "cil", ["#d8343a", "#1f9d55", "#d8343a"], "can", RED, "Fl21", "Lam.(2+1) rossa", "Rossa con una fascia verde. Il canale si biforca: quello principale è a dritta, quindi la tratti come una boa di sinistra."],
    ["Canale principale a sinistra", "con", ["#1f9d55", "#d8343a", "#1f9d55"], "cone", GREEN, "Fl21", "Lam.(2+1) verde", "Verde con una fascia rossa. Il canale principale è a sinistra, quindi la tratti come una boa di dritta."],
    ["Cardinale nord", "pil", ["#111", "#f2c230"], "nn", WHITE, "Q", "Sc. bianca continua", "Nero sopra giallo, due coni con le punte in alto. Il pericolo è a sud della boa: passa a nord."],
    ["Cardinale est", "pil", ["#111", "#f2c230", "#111"], "ee", WHITE, "Q3", "Sc.(3) bianca ogni 10 s", "Nero, giallo, nero; due coni uniti per le basi. Passa a est. Tre scintillii come le ore 3 dell'orologio."],
    ["Cardinale sud", "pil", ["#f2c230", "#111"], "ss", WHITE, "Q6", "Sc.(6) + lampo lungo ogni 15 s", "Giallo sopra nero, due coni con le punte in basso. Passa a sud. Sei scintillii come le ore 6, più un lampo lungo."],
    ["Cardinale ovest", "pil", ["#f2c230", "#111", "#f2c230"], "ww", WHITE, "Q9", "Sc.(9) bianca ogni 15 s", "Giallo, nero, giallo; due coni uniti per le punte, come un calice. Passa a ovest. Nove scintillii come le ore 9."],
    ["Pericolo isolato", "pil", ["#111", "#d8343a", "#111"], "balls", WHITE, "Fl2", "Lam.(2) bianca", "Nera con una o più fasce rosse, due sfere nere. È piantata sopra un pericolo piccolo con acque libere tutto intorno: non andarle addosso."],
    ["Acque sicure", "sph", ["v:#d8343a:#f4f4f4"], "ball", WHITE, "Iso", "Iso., Int., lampo lungo ogni 10 s o Morse A, bianca", "Strisce verticali rosse e bianche, una sfera rossa. Acqua libera tutto intorno: segna l'inizio di un canale o il suo asse."],
    ["Segnale speciale", "pil", ["#f2c230"], "x", YELLOW, "Fl", "Gialla", "Tutta gialla, miraglio a X. Non serve alla navigazione: indica zone riservate, cavi, scarichi, campi di regata, aree militari."],
    ["Nuovo pericolo (relitto)", "pil", ["v:#2f6fd6:#f2c230"], "cross", "alt", "Iso", "Alternata blu e gialla", "Strisce verticali blu e gialle, croce gialla. Segna un pericolo appena scoperto e non ancora riportato sulle carte."]
  ];
  function buoy(m, x, y, s, on, t) {              // a buoy drawn at x, y (waterline), scale s
    var g = "", w = 34 * s, hh = 92 * s, top = y - hh, body = m[1], cols = m[2], id = "bq" + Math.round(x) + m[1] + m[3];
    var shape = body === "cil" ? "M" + (x - w * 0.7) + " " + y + " L" + (x - w * 0.7) + " " + (top + 26 * s) + " L" + (x + w * 0.7) + " " + (top + 26 * s) + " L" + (x + w * 0.7) + " " + y + "Z"
      : body === "con" ? "M" + (x - w * 0.85) + " " + y + " L" + x + " " + (top + 8 * s) + " L" + (x + w * 0.85) + " " + y + "Z"
      : body === "sph" ? "M" + (x - w * 0.9) + " " + y + " A" + w * 0.9 + " " + w * 0.9 + " 0 0 1 " + (x + w * 0.9) + " " + y + "Z"
      : "M" + (x - w * 0.8) + " " + y + " L" + (x - w * 0.8) + " " + (y - 18 * s) + " L" + (x - w * 0.3) + " " + (y - 30 * s) + " L" + (x - w * 0.22) + " " + (top + 16 * s) + " L" + (x + w * 0.22) + " " + (top + 16 * s) + " L" + (x + w * 0.3) + " " + (y - 30 * s) + " L" + (x + w * 0.8) + " " + (y - 18 * s) + " L" + (x + w * 0.8) + " " + y + "Z";
    g += '<clipPath id="' + id + '"><path d="' + shape + '"/></clipPath><g clip-path="url(#' + id + ')">';
    if (cols[0].charAt(0) === "v") { var c = cols[0].split(":"); for (var i = 0; i < 6; i++) g += rect(x - w + i * w / 3, top, w / 3 + 0.5, hh, c[1 + i % 2]); }
    else cols.forEach(function (c, i) { g += rect(x - w, top + i * hh / cols.length, 2 * w, hh / cols.length + 0.5, c); });
    g += "</g>" + pth(shape, "#0b0f14", 1.2);
    var ty = body === "sph" ? y - w * 0.9 : body === "con" ? top + 8 * s : body === "cil" ? top + 26 * s : top + 16 * s, r = 9 * s, k = "#0b0f14";
    function cone(cy, up, fill) { return pth("M" + (x - r) + " " + (cy + (up ? r : -r)) + " L" + (x + r) + " " + (cy + (up ? r : -r)) + " L" + x + " " + (cy + (up ? -r : r)) + "Z", "#0b0f14", 0.8, fill || k); }
    g += ln(x, ty, x, ty - 14 * s, "#0b0f14", 2 * s);
    var y1 = ty - 24 * s, y2 = y1 - 2.3 * r, lamp = ty - 16 * s, tm = m[3];
    if (tm === "can") g += rect(x - r * 0.8, y1 - r * 0.6, r * 1.6, r * 1.6, "#d8343a", "#0b0f14");
    else if (tm === "cone") g += cone(y1, true, "#1f9d55");
    else if (tm === "nn") g += cone(y1, true) + cone(y2, true);
    else if (tm === "ss") g += cone(y1, false) + cone(y2, false);
    else if (tm === "ee") g += cone(y1, false) + cone(y2, true);
    else if (tm === "ww") g += cone(y1, true) + cone(y2, false);
    else if (tm === "balls") g += circ(x, y1, r * 0.95, k) + circ(x, y2, r * 0.95, k);
    else if (tm === "ball") g += circ(x, y1, r, "#d8343a", "#0b0f14", 1);
    else if (tm === "x") g += ln(x - r, y1 - r, x + r, y1 + r, "#f2c230", 4 * s) + ln(x - r, y1 + r, x + r, y1 - r, "#f2c230", 4 * s);
    else if (tm === "cross") g += ln(x - r, y1, x + r, y1, "#f2c230", 4 * s) + ln(x, y1 - r, x, y1 + r, "#f2c230", 4 * s);
    if (on) { var col = m[4] === "alt" ? (Math.floor(t / 1.5) % 2 ? "#4c8dff" : YELLOW) : m[4]; if (m[4] === "alt" ? (t % 1.5) < 1 : lit(RH[m[5]], t)) g += glow(x, lamp, col, 4 * s); }
    return g;
  }
  D.iala = function (h) {
    var W = 640, H = 352, t = 0;
    h.select("m", "Segnale", MARKS.map(function (m, n) { return [n, m[0]]; }), "4");
    h.check("night", "Luce accesa", true);
    h.caption("Il sistema IALA regione A, quello usato in Italia e in Europa. Scegli un segnale: colori e miraglio lo riconosci di giorno, il ritmo della luce di notte.");
    h.onDraw(function (s) {
      var m = MARKS[+s.m], g = rect(0, 0, W, H, s.night ? "#071626" : "#bfe0f5") + rect(0, 232, W, H - 232, s.night ? "#0a2036" : "#3f86b8");
      g += buoy(m, 150, 240, 1.7, s.night, t);
      g += pth("M40 240 q15 -7 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0", s.night ? "#12324f" : "#2f6f9f", 2);
      var ink = s.night ? K : "#10222f", sub = s.night ? DIM : "#33506b";
      g += tx(300, 46, m[0], "start", ink, 21, 750);
      wrap("Luce: " + m[6], 40).slice(0, 2).forEach(function (l, i) { g += tx(300, 68 + i * 15, l, "start", s.night ? O : "#a84a06", 13, 600); });   // long lights on two lines
      if (m[4] !== "alt") g += strip(RH[m[5]], 300, 96, 300, 20, m[4] === WHITE ? "#fff6d6" : m[4], t);
      var n = +s.m;
      if (n >= 4 && n <= 7) {                      // the four cardinals around their danger
        var cx = 450, cy = 232;
        g += circ(cx, cy, 13, "#8d5a2b") + tx(cx, cy + 4, "!", "middle", "#fff", 13, 800);
        [[0, -62, 4, "N"], [62, 0, 5, "E"], [0, 62, 6, "S"], [-62, 0, 7, "O"]].forEach(function (c) {
          g += '<g opacity="' + (c[2] === n ? 1 : 0.45) + '">' + buoy(MARKS[c[2]], cx + c[0], cy + c[1] + 22, 0.42, false, 0) + "</g>" + tx(cx + c[0] * 1.42, cy + c[1] * 1.3 + 5, c[3], "middle", c[2] === n ? O : sub, 13, 700);
        });
        g += tx(cx, 344, "il pericolo è al centro: passa dal lato della boa", "middle", sub, 11);
      } else if (n < 4) {                          // a channel seen from above, entering from the sea
        var x0 = 330;
        g += tx(x0, 150, "entrando dal mare", "start", sub, 11) + arrow(x0, 232, x0 + 250, 232, s.night ? "#35506e" : "#2f6f9f", 2);
        for (var i = 0; i < 3; i++) g += circ(x0 + 40 + i * 80, 186, 8, "#d8343a") + circ(x0 + 40 + i * 80, 278, 8, "#1f9d55");
        g += boat(x0 + 110, 232, 90, 40, O, "#fff") + tx(x0 + 40, 172, "rosso a sinistra", "start", RED, 11.5, 600) + tx(x0 + 40, 300, "verde a dritta", "start", GREEN, 11.5, 600);
      }
      h.svg(W, H, g, m[0]);
      h.readout(m[7]);
    });
    h.animate(function (time, dt) { t += dt; if (h.state.night) h.update(); });
  };

  // ================================================================ light characters of lighthouses
  var CHARS = [
    ["F", "F", "Fissa", "Luce continua, senza interruzioni."], ["Fl", "Lam.", "Lampeggiante", "Un lampo ogni periodo: la luce dura meno del buio."],
    ["Fl3", "Lam.(3)", "A gruppi di lampi", "Tre lampi ravvicinati, poi buio. Il numero tra parentesi dice quanti."], ["LFl", "Lam.L.", "Lampi lunghi", "Lampi di almeno due secondi."],
    ["Oc", "Int.", "Intermittente", "Il contrario del lampeggiante: quasi sempre accesa, con brevi eclissi."], ["Iso", "Iso.", "Isofase", "Luce e buio durano uguale."],
    ["Q", "Sc.", "Scintillante", "Lampi brevissimi e continui, circa uno al secondo."], ["VQ", "Sc.r.", "Scintillante rapida", "Come la scintillante ma al doppio del ritmo, circa due al secondo."],
    ["MoA", "Mo.(A)", "Morse A", "Punto e linea: la lettera A in codice Morse."]
  ];
  function wrap(text, max) {                       // splits a sentence into lines of at most max characters
    var out = [""];
    text.split(" ").forEach(function (w) { var l = out[out.length - 1]; if (l && (l + " " + w).length > max) out.push(w); else out[out.length - 1] = l ? l + " " + w : w; });
    return out;
  }
  D.luci = function (h) {
    var W = 640, H = 250, t = 0;
    h.select("c", "Caratteristica", CHARS.map(function (c) { return [c[0], c[2] + " · " + c[1]]; }), "Fl3");
    h.select("col", "Colore", [[WHITE, "bianca"], [RED, "rossa"], [GREEN, "verde"]], WHITE);
    h.caption("Ogni faro si riconosce dal ritmo della sua luce, che trovi scritto sulla carta e nell'Elenco dei fari. Il periodo è il tempo dopo il quale il disegno si ripete.");
    h.onDraw(function (s) {
      var c = CHARS.filter(function (x) { return x[0] === s.c; })[0], r = RH[s.c], g = rect(0, 0, W, H, "#061322") + rect(0, 196, W, H - 196, "#0a2036");
      g += pth("M96 196 L104 96 L136 96 L144 196Z", "#28405c", 1.5, "#132a40") + rect(98, 76, 44, 22, "#1a3350", "#28405c", 3) + pth("M100 76 L120 58 L140 76Z", "none", 0, "#28405c");
      if (lit(r, t)) g += glow(120, 86, s.col, 7) + pth("M134 86 L330 46 L330 126Z", "none", 0, s.col).replace("/>", ' opacity="0.13"/>');
      g += tx(200, 128, c[1] + " " + num(period(r), period(r) % 1 ? 1 : 0) + "s", "start", K, 24, 750);
      wrap(c[2] + ". " + c[3], 52).forEach(function (l, i) { g += tx(200, 152 + i * 17, l, "start", DIM, 12.5); });   // long descriptions go on two lines
      g += strip(r, 200, 196, 400, 20, s.col, t);
      h.svg(W, H, g, "Un faro con luce " + c[2]);
      h.readout("Sulla carta italiana una luce si legge così: <b>Lam.(3) 15s 52m 24M</b> = tre lampi ogni 15 secondi, luce a 52 metri sul livello del mare, portata nominale 24 miglia. Se non è indicato il colore, la luce è bianca.");
    });
    h.animate(function (time, dt) { t += dt; h.update(); });
  };
  D.portata = function (h) {
    h.slider("f", "Altezza della luce", 5, 150, 1, 52, function (v) { return v + " m"; });
    h.slider("e", "Altezza del tuo occhio", 1, 12, 0.5, 2.5, function (v) { return num(v) + " m"; });
    h.slider("n", "Portata nominale", 3, 30, 1, 24, function (v) { return v + " M"; });
    h.caption("La curvatura della Terra nasconde le luci lontane. La portata geografica dipende solo dalle altezze: D = 2,04 × (√h + √e), con le altezze in metri e la distanza in miglia.");
    h.onDraw(function (s) {
      var W = 640, H = 210, geo = 2.04 * (Math.sqrt(s.f) + Math.sqrt(s.e)), see = Math.min(geo, s.n), g = rect(0, 0, W, H, "#061322");
      g += pth("M0 190 Q320 108 640 190 L640 210 L0 210Z", "#12324f", 1.5, "#0a2036");
      var fx = 560, fy = 178 - 10, ex = 80, ey = 178 - 10, fh = 18 + s.f / 150 * 60, eh = 6 + s.e * 1.6;
      g += ln(fx, fy, fx, fy - fh, "#9fb0c2", 5) + glow(fx, fy - fh, WHITE, 5) + boat(ex, ey + 2, 90, 34, O, "#fff") + ln(ex, ey, ex, ey - eh, "#fff", 2) + circ(ex, ey - eh, 3, "#fff");
      g += ln(ex, ey - eh, fx, fy - fh, see >= geo ? "#fff6d6" : "#7f93a8", 1.4, "5 5") + tx(320, 60, "portata geografica " + num(geo) + " M", "middle", K, 15, 700);
      h.svg(W, H, g, "Portata geografica di un faro");
      h.readout("Portata geografica <b>" + num(geo) + " M</b>, nominale <b>" + s.n + " M</b>. Con buona visibilità cominci a vedere la luce a circa <b>" + num(see) + " M</b>: " +
        (geo < s.n ? "la luce è abbastanza potente, ma resta sotto l'orizzonte finché non ti avvicini." : "saresti sopra l'orizzonte anche prima, ma la luce non è abbastanza potente."));
    });
  };

  window.PN_demos = { D: D, kit: kit, K: K, O: O, DIM: DIM, BG: BG, GREEN: GREEN, RED: RED, WHITE: WHITE, YELLOW: YELLOW, BLUE: BLUE, SEA: SEA, LINE: LINE, RAD: RAD,
    clamp: clamp, num: num, norm: norm, d3: d3, ln: ln, pth: pth, tx: tx, circ: circ, rect: rect, pol: pol, arrow: arrow, boat: boat, glow: glow, sector: sector, craft: craft, key: key, lit: lit, RH: RH, strip: strip, buoy: buoy, MARKS: MARKS, SHIPS: SHIPS };
  window.PN_demo = function (el) {
    if (el.dataset.ready) return;
    var f = D[el.dataset.demo];
    if (!f) return;
    el.dataset.ready = "1";
    f(kit(el));
  };
})();
