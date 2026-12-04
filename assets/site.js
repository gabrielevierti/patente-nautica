/* patentenautica: the shell of the site. Theme, menu, search, reading progress, page outline and, in the single-file build, the pages themselves. */
(function () {
  var root = document.documentElement, PN = window.PN || {};
  var SINGLE = !!PN.single, BASE = PN.root || "";
  var view = document.getElementById("view");
  var toc = document.querySelector(".toc");
  var S = window.PN_store;

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
  document.getElementById("menu-toggle").addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
  document.querySelector(".content").addEventListener("click", function () { document.body.classList.remove("nav-open"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { document.body.classList.remove("nav-open"); closeSearch(); } });
  document.addEventListener("click", function (e) {                    // "train on this topic" remembers the topic for the quiz page
    var a = e.target.closest && e.target.closest("a[data-train]");
    if (a) window.PN_train = a.dataset.train;
  });

  // ---------------------------------------------------------------- reading progress
  function paintRead() {
    var read = S.get("pn-read", []);
    document.querySelectorAll("a[data-slug]").forEach(function (a) { a.classList.toggle("read", read.indexOf(a.dataset.slug) >= 0); });
    var p = view.querySelector(".progress");
    if (p) {
      p.querySelector("span").textContent = read.length + " capitoli letti su " + PN.total + ".";
      p.querySelector("button").onclick = function () { S.set("pn-read", []); paintRead(); };
      p.querySelector("button").hidden = !read.length;
    }
  }
  window.PN_paintRead = paintRead;

  // ---------------------------------------------------------------- everything a freshly shown page needs
  var watcher = null;
  function enhance() {
    var article = view.querySelector("article");
    var slug = article ? article.dataset.slug : "home";
    document.querySelectorAll(".sidebar a").forEach(function (a) { a.classList.toggle("active", a.dataset.slug === slug); });
    document.querySelectorAll(".sidebar a.active").forEach(function (a) { if (a.offsetParent) a.scrollIntoView({ block: "nearest" }); });

    view.querySelectorAll(".lm-demo").forEach(function (el) { if (window.PN_demo) window.PN_demo(el); });
    view.querySelectorAll(".lm-fig").forEach(function (el) { if (window.PN_fig) window.PN_fig(el); });
    view.querySelectorAll(".pn-app").forEach(function (el) { if (window.PN_app && window.PN_app[el.dataset.app]) window.PN_app[el.dataset.app](el); });
    view.querySelectorAll(".quiz").forEach(function (box) {             // a quick question: say at once whether the answer is right
      var out = box.querySelector(".quiz-out"), why = box.querySelector(".quiz-why"), all = box.querySelectorAll(".quiz-opts button"), first = true;
      all.forEach(function (b) {
        b.addEventListener("click", function () {
          var ok = b.dataset.ok === "1";
          all.forEach(function (x) { x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", x === b); });
          b.classList.add(ok ? "right" : "wrong");
          out.hidden = false; out.textContent = ok ? "Giusto." : "Non è questa: riprova."; out.className = "quiz-out " + (ok ? "right" : "wrong");
          if (why) why.hidden = !ok;
          if (first && box.dataset.q && window.PN_answer) window.PN_answer(box.dataset.q, ok);
          first = false;
        });
      });
    });

    var list = toc.querySelector("ul");
    list.innerHTML = "";
    var heads = article && !article.classList.contains("app-page") ? article.querySelectorAll("h2") : [];
    heads.forEach(function (h) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = "#";
      a.textContent = h.textContent;
      a.addEventListener("click", function (e) { e.preventDefault(); h.scrollIntoView(); });
      li.appendChild(a);
      list.appendChild(li);
    });
    toc.hidden = heads.length < 2;

    if (watcher) watcher.disconnect();
    var pager = view.querySelector(".pager");
    if (article && pager && "IntersectionObserver" in window) {
      watcher = new IntersectionObserver(function (entries) {
        var read = S.get("pn-read", []);
        if (entries[0].isIntersecting && read.indexOf(slug) < 0) {
          read.push(slug);
          S.set("pn-read", read);
          paintRead();
        }
      });
      watcher.observe(pager);
    }
    paintRead();
  }

  // ---------------------------------------------------------------- single-file build: pages live in <template>s
  function show() {
    var hash = ((location.hash || "").slice(1) || "home").replace(/[^a-z0-9-]/g, "");
    var page = document.querySelector('template[data-page="' + hash + '"]') || document.querySelector('template[data-page="home"]');
    view.innerHTML = "";
    view.appendChild(page.content.cloneNode(true));
    document.body.classList.toggle("home", page.dataset.page === "home");
    document.body.classList.remove("nav-open");
    document.title = page.dataset.title;
    window.scrollTo(0, 0);
    enhance();
  }
  window.PN_go = function (slug) {                                     // used by the app pages to move between pages
    var p = (window.PN_INDEX || []).filter(function (x) { return x.g === slug; })[0];
    location.href = SINGLE ? "#" + slug : BASE + (p ? p.u : slug === "home" ? "index.html" : slug + ".html");
  };
  window.PN_href = function (slug) {
    var p = (window.PN_INDEX || []).filter(function (x) { return x.g === slug; })[0];
    return SINGLE ? "#" + slug : BASE + (p ? p.u : slug + ".html");
  };
  if (SINGLE) { window.addEventListener("hashchange", show); show(); } else enhance();

  // ---------------------------------------------------------------- search
  var input = document.getElementById("search-input"), results = document.getElementById("search-results");
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function closeSearch() { results.hidden = true; document.body.classList.remove("search-open"); }
  function search() {
    var q = input.value.trim().toLowerCase();
    if (q.length < 2) { results.hidden = true; return; }
    var words = q.split(/\s+/), hits = [];
    (window.PN_INDEX || []).forEach(function (p) {
      var title = p.t.toLowerCase(), text = p.x.toLowerCase(), score = 0;
      for (var i = 0; i < words.length; i++) {
        if (title.indexOf(words[i]) >= 0) score += 10;
        else if (text.indexOf(words[i]) >= 0) score += 1;
        else return;
      }
      var at = Math.max(0, text.indexOf(words[0]) - 50);
      hits.push({ p: p, score: score, snippet: (at ? "… " : "") + p.x.substr(at, 150) + " …" });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    var mark = new RegExp("(" + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "gi");
    results.innerHTML = hits.length ? hits.slice(0, 8).map(function (h) {
      return '<a href="' + (SINGLE ? "#" + h.p.g : BASE + h.p.u) + '"><strong>' + esc(h.p.t) + " <span>" + esc(h.p.c) + "</span></strong><small>" +
        esc(h.snippet).replace(mark, "<mark>$1</mark>") + "</small></a>";
    }).join("") : '<p class="search-empty">Nessun risultato per "' + esc(input.value) + '"</p>';
    results.hidden = false;
  }
  input.addEventListener("input", search);
  input.addEventListener("focus", search);
  input.addEventListener("keydown", function (e) {
    var first = results.querySelector("a");
    if (e.key === "Enter" && first && !results.hidden) first.click();
  });
  results.addEventListener("click", function (e) { if (e.target.closest("a")) { closeSearch(); input.value = ""; } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search") && !e.target.closest("#search-toggle")) results.hidden = true; });
  document.getElementById("search-toggle").addEventListener("click", function () {
    document.body.classList.toggle("search-open");
    if (document.body.classList.contains("search-open")) input.focus();
  });
})();
