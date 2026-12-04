#!/usr/bin/env python3
"""Static site generator for patentenautica.

    pip install markdown
    python3 build.py            the site
    python3 build.py --pdf      the site and the course as a PDF (needs Chrome and playwright)

Reads Markdown from content/, questions from quiz/ and cards from data/, and writes:
  docs/                             the multi-page site, ready for GitHub Pages
  dist/patentenautica.html          the same site in a single self-contained file
  dist/patente-nautica-corso.pdf    the whole course to print (also copied to docs/)

Content: one file per part, NN-name.md.

    # Part title
    > One-line description of the part.
    @tema scafo                      the quiz topic of the quick questions of its chapters (a chapter may open with its own @tema line)

    === chapter-slug | Chapter title
    Markdown of the chapter, one sentence per line...

Extras inside a chapter:
    {{demo:name}}        an interactive demo from assets/demos*.js
    {{film:kind}}        a worked chart exercise that draws itself (kind: 12 or a key of GEN in chart.js)
    {{fig:name}}         a drawing from assets/figures.js
    {{yt:words}}         a link that searches YouTube for those words
    Q: question          then "+ right", "- wrong", "- wrong" and "= why": a quick question (it also joins the quiz bank)
    [text](@slug)        a link to another chapter or to a page (quiz, esame, flashcard, carteggio, glossario, percorso)
    E: exercise          an exercise
    S: answer            its solution, hidden until the reader opens it
"""
import hashlib
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote_plus

import markdown

ROOT = Path(__file__).parent
CONTENT, ASSETS, QUIZ, DATA = ROOT / "content", ROOT / "assets", ROOT / "quiz", ROOT / "data"
OUT, DIST = ROOT / "docs", ROOT / "dist"

SITE = "patentenautica"
AUTHOR = "Gabriele Vierti"
YEAR = "2026"
GITHUB = "https://github.com/gabrielevierti"
PDF = "patente-nautica-corso.pdf"
DEMO_JS = ("demos.js", "art.js") + tuple(sorted(p.name for p in (Path(__file__).parent / "assets").glob("demos?*.js")))
FIG_JS = tuple(sorted(p.name for p in (Path(__file__).parent / "assets").glob("figures*.js")))
SCRIPTS = ("data.js",) + DEMO_JS + FIG_JS + ("chart.js", "app.js", "site.js")   # data.js is written by this script
TAGLINE = "Il corso gratuito per la patente nautica entro 12 miglia e senza limiti, a vela e a motore: teoria, quiz, carteggio e simulazioni d'esame."

# quiz topics: key, name, questions in the official Quiz base
THEMES = [("scafo", "Teoria dello scafo", 1), ("motore", "Motore", 1), ("sicurezza", "Sicurezza", 3), ("manovre", "Manovre e condotta", 4),
          ("colreg", "Colreg e segnalamento", 2), ("meteo", "Meteorologia", 2), ("navigazione", "Navigazione", 4), ("normativa", "Normativa", 3),
          ("vela", "Vela", 0), ("carteggio", "Carteggio", 0)]
PRIVACY = """<article><p class="crumb">App e sito</p><h1>Privacy</h1>
<p>L'app Bolina e questo sito non raccolgono dati personali.</p>
<p>Non ci sono account, pubblicità, statistiche o tracciamento.</p>
<p>I progressi (capitoli letti, risposte, simulazioni, flashcard) restano salvati solo sul tuo dispositivo e non vengono inviati a nessuno.</p>
<p>I promemoria di studio sono notifiche locali, create dal telefono stesso: puoi spegnerli quando vuoi dalle impostazioni dell'app.</p>
<p>Se apri un link esterno (per esempio un sito istituzionale), quel sito ha le sue regole sulla privacy.</p>
<h2>Contatti</h2>
<p>Per domande o segnalazioni scrivi a <a href="mailto:gabriele.vierti@gmail.com">gabriele.vierti@gmail.com</a>.</p>
<p>Ultimo aggiornamento: dicembre 2026.</p></article>"""

PAGES = [
    ("percorso", "Percorso e PDF", "Il piano di studio settimana per settimana, i tuoi progressi e il corso completo da scaricare in PDF."),
    ("quiz", "Quiz per argomento", "Allenati su un tema alla volta. Ogni domanda ha tre risposte e una sola è giusta, come all'esame. Dopo ogni risposta trovi la spiegazione."),
    ("esame", "Simulazione d'esame", "Le prove vere, con il loro tempo e la loro soglia: quiz base, quiz vela, carteggio entro 12 miglia e prova di carteggio senza limiti. Le domande cambiano a ogni tentativo."),
    ("carteggio", "Laboratorio di carteggio", "Una carta nautica didattica su cui tracciare rotte, misurare distanze e fare il punto nave. Gli esercizi sono generati ogni volta con numeri diversi e hanno la soluzione passo per passo."),
    ("flashcard", "Flashcard", "Le definizioni e i numeri da sapere a memoria. Le carte che sbagli tornano presto, quelle che sai tornano dopo giorni."),
    ("glossario", "Glossario", "Le parole del mare in ordine alfabetico: cerca un termine e leggi che cosa significa."),
]

LOGO = ('<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#fe8b3c"/>'
        '<path d="M17 5v17H7.5z M19.5 10.5 25 22h-5.5z" fill="#13293d"/>'
        '<path d="M5 24.5c2.2 2 4.4 2 6.6 0s4.4-2 6.6 0 4.4 2 6.6 0" fill="none" stroke="#13293d" stroke-width="2.2" stroke-linecap="round"/></svg>')
APP_LOGO = ('<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf7a"/>'
            '<stop offset="1" stop-color="#f06d1f"/></linearGradient></defs><rect width="32" height="32" rx="7" fill="url(#bl)"/>'
            '<circle cx="25.4" cy="8.2" r="2.9" fill="#fff1dc"/><g transform="rotate(-10 16 22)"><path d="M15.4 6.2C14.4 10.3 12.3 16.2 9.2 21.1H15.4Z" fill="#fff"/>'
            '<path d="M16.5 8.2C18.5 12.2 20.5 16.9 21.6 21.1H16.5Z" fill="#fff"/><rect x="15.4" y="5.6" width="0.6" height="16" fill="#13293d"/>'
            '<path d="M7.2 21.9H24.7C24.1 23.8 22.5 24.7 20 24.7H10.3C9 24.7 7.8 23.8 7.2 21.9Z" fill="#13293d"/></g>'
            '<path d="M0 24.1C3 22.9 6 22.9 9.4 23.8S17.5 24.8 21.9 23.8 28 22.8 32 23.9V32H0Z" fill="#1d3a55"/>'
            '<path d="M0 26.9C3.8 25.8 7.8 26 11.9 27.3S20 28.8 24.4 27.3 30 26 32 26.9V32H0Z" fill="#13293d"/></svg>')
CHROMES = ("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome",
           "C:/Program Files/Google/Chrome/Application/chrome.exe")
FAVICON = "data:image/svg+xml," + LOGO.replace("#", "%23").replace('"', "'").replace("<", "%3C").replace(">", "%3E")
GH_ICON = ('<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38'
           'l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66'
           '.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 4 0'
           'c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2'
           'c0 .21.15.46.55.38A8 8 0 0 0 8 0z"/></svg>')
e = html.escape
MD = dict(extensions=["fenced_code", "tables", "admonition", "attr_list", "nl2br", "sane_lists"])


def inline(text):
    out = markdown.markdown(text)
    return out[3:-4] if out.startswith("<p>") and out.endswith("</p>") else out


def qid(text):
    return hashlib.md5(re.sub(r"\W+", "", text.lower()).encode()).hexdigest()[:7]


def parse(path):
    head, *parts = re.split(r"^=== *(.+?) *\| *(.+?) *$", path.read_text(encoding="utf-8"), flags=re.M)
    tema = re.search(r"^@tema (\w+)$", head, re.M).group(1)
    assert tema in dict((t[0], 1) for t in THEMES), f"{path.name}: unknown @tema {tema}"
    return dict(title=re.search(r"^# (.+)$", head, re.M).group(1).strip(), blurb=re.search(r"^> (.+)$", head, re.M).group(1).strip(),
                tema=tema, folder=re.sub(r"^\d+-", "", path.stem),
                chapters=[chapter(parts[i], parts[i + 1], parts[i + 2].strip(), tema, path) for i in range(0, len(parts), 3)])


def chapter(slug, title, md, tema, path):
    """A chapter may open with its own @tema line, when its questions belong to another topic than the rest of the part."""
    own = re.match(r"@tema (\w+)\n", md)
    if own:
        assert own.group(1) in dict((t[0], 1) for t in THEMES), f"{path.name}: unknown @tema {own.group(1)}"
        tema, md = own.group(1), md[own.end():].strip()
    return dict(slug=slug, title=title, md=md, tema=tema)


def questions(text, where):
    """Blocks of Q: / + / - / = lines to a list of questions."""
    out = []
    for line in text.split("\n"):
        if line.startswith("Q: "):
            out.append(dict(q=line[3:].strip(), o=[], w=""))
        elif out and line[:2] in ("+ ", "- ") and not out[-1]["w"]:
            out[-1]["o"].append((line[0] == "+", line[2:].strip()))
        elif out and line.startswith("= "):
            out[-1]["w"] = line[2:].strip()
    for q in out:
        if len(q["o"]) != 3 or sum(ok for ok, _ in q["o"]) != 1:
            raise SystemExit(f'{where}: a question needs three answers and one right one: {q["q"]}')
    return out


def render(md, href, bank=None):
    """Chapter Markdown to HTML. Quick questions are also appended to bank."""
    md = re.sub(r"\]\(@([a-z0-9-]+)\)", lambda m: "](" + href(m.group(1)) + ")", md)
    lines, items, quiz = [], [], []

    def flush_items():
        if items:
            body = "".join("<li>" + inline(q) + (f'<details class="solution"><summary>Mostra la soluzione</summary><p>{inline(s)}</p></details>' if s else "") + "</li>" for q, s in items)
            lines.extend(["", f'<ol class="ex">{body}</ol>', ""])
            items.clear()

    def flush_quiz():
        if quiz:
            q = quiz[0]
            opts = "".join(f'<button type="button" data-ok="{int(ok)}">{inline(text)}</button>' for ok, text in q["o"])
            why = f'<p class="quiz-why" hidden>{inline(q["w"])}</p>' if q["w"] else ""
            lines.extend(["", f'<div class="quiz" data-q="{qid(q["q"])}"><p class="quiz-q">{inline(q["q"])}</p><div class="quiz-opts">{opts}</div><p class="quiz-out" aria-live="polite" hidden></p>{why}</div>', ""])
            if bank is not None:
                bank.append(q)
            quiz.clear()

    for line in md.split("\n"):
        if line.startswith("Q: "):
            flush_items()
            flush_quiz()
            quiz.append(dict(q=line[3:].strip(), o=[], w=""))
        elif quiz and line[:2] in ("+ ", "- "):
            quiz[0]["o"].append((line[0] == "+", line[2:].strip()))
        elif quiz and line.startswith("= "):
            quiz[0]["w"] = line[2:].strip()
            flush_quiz()
        elif line.startswith("E: "):
            flush_quiz()
            items.append([line[3:], ""])
        elif line.startswith("S: ") and items:
            items[-1][1] = line[3:]
        elif not line.strip() and items:
            continue
        else:
            flush_items()
            flush_quiz()
            tag = re.fullmatch(r"\{\{(demo|fig|yt|film):(.+?)\}\}", line.strip())
            if not tag:
                lines.append(line)
            elif tag.group(1) == "demo":
                lines.extend(["", f'<div class="lm-demo" data-demo="{tag.group(2)}"></div>', ""])
            elif tag.group(1) == "film":
                lines.extend(["", f'<div class="pn-app ch-filmblock" data-app="film" data-kind="{tag.group(2)}"></div>', ""])
            elif tag.group(1) == "fig":
                lines.extend(["", f'<figure class="lm-fig" data-fig="{tag.group(2)}"></figure>', ""])
            else:
                lines.extend(["", f'<p class="yt"><a href="https://www.youtube.com/results?search_query={quote_plus(tag.group(2))}" target="_blank" rel="noopener">'
                                  f'<span>Guardalo dal vero</span> Cerca su YouTube: {e(tag.group(2))}</a></p>', ""])
    flush_items()
    flush_quiz()
    return markdown.markdown("\n".join(lines), **MD)


def plain(body):
    text = re.sub(r"<details.*?</details>", " ", body, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text))).strip()


def load_data(sections, by_id):
    """The quiz bank, the cards and the study plan, as the JavaScript file every page loads."""
    seen, bank = {}, []

    def add(q, tema, chapter):
        key = qid(q["q"])
        if key in seen:
            raise SystemExit(f'the same question twice: {q["q"]} ({seen[key]} and {chapter or tema})')
        seen[key] = chapter or tema
        order = sorted(q["o"], key=lambda o: not o[0])                # the right answer first; pages shuffle
        bank.append(dict(i=key, t=tema, q=inline(q["q"]), o=[inline(t) for _, t in order], w=inline(q["w"]), c=chapter))

    for s in sections:
        for c in s["chapters"]:
            for q in c["bank"]:
                add(q, c["tema"], c["slug"])
    for path in sorted(QUIZ.glob("*.txt")):
        if path.stem not in dict((t[0], 1) for t in THEMES):
            raise SystemExit(f"quiz/{path.name}: unknown topic")
        for q in questions(path.read_text(encoding="utf-8"), path.name):
            add(q, path.stem, "")
    cards = []
    for n, line in enumerate((DATA / "flashcard.txt").read_text(encoding="utf-8").split("\n"), 1):
        if line.strip() and not line.startswith("#"):
            parts = [p.strip() for p in line.split("|")]
            if len(parts) != 3:
                raise SystemExit(f"flashcard.txt line {n}: tema | fronte | retro")
            cards.append(dict(i=qid(parts[1]), t=parts[0], f=inline(parts[1]), b=inline(parts[2])))
    plan = []
    for line in (DATA / "percorso.txt").read_text(encoding="utf-8").split("\n"):
        if line.startswith("# "):
            plan.append(dict(title=line[2:].strip(), note="", tasks=[]))
        elif line.startswith("> ") and plan:
            plan[-1]["note"] = line[2:].strip()
        elif line.startswith("- ") and plan:
            kind, _, rest = line[2:].partition(":")
            rest = rest.strip()
            if kind == "c" and rest not in by_id:
                raise SystemExit(f"percorso.txt: unknown chapter {rest}")
            plan[-1]["tasks"].append([kind, rest])
    themes = [dict(k=k, n=n, x=x) for k, n, x in THEMES]
    counts = {k: sum(1 for q in bank if q["t"] == k) for k, _, _ in THEMES}
    print("questions:", len(bank), counts, "cards:", len(cards))
    js = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return f"window.PN_THEMES={js(themes)};\nwindow.PN_QUIZ={js(bank)};\nwindow.PN_CARDS={js(cards)};\nwindow.PN_PLAN={js(plan)};\n", bank, cards, plan


def build(pdf=False):
    sections = [parse(p) for p in sorted(CONTENT.glob("*.md"))]
    chapters = [dict(c, sec=s) for s in sections for c in s["chapters"]]
    by_id = {c["slug"]: c for c in chapters}
    assert len(by_id) == len(chapters), "duplicate chapter slug"
    page_ids = {p[0] for p in PAGES}
    assert not page_ids & set(by_id), "a chapter has the slug of a page"
    demos_src = "".join((ASSETS / n).read_text(encoding="utf-8") for n in DEMO_JS)
    figures = set(re.findall(r"^  F\.([a-z0-9]+) = ", "".join((ASSETS / n).read_text(encoding="utf-8") for n in FIG_JS), flags=re.M))
    css = (ASSETS / "style.css").read_text(encoding="utf-8")
    js = {name: (ASSETS / name).read_text(encoding="utf-8") for name in SCRIPTS if name != "data.js"}

    for s in sections:                          # a first pass collects the quick questions of the chapters
        for c in s["chapters"]:
            c["bank"] = []
            render(c["md"], lambda slug: "#", c["bank"])
    js["data.js"], bank, cards, plan = load_data(sections, by_id)

    def checks(c, body):
        for name in re.findall(r'data-demo="([a-z0-9-]+)"', body):
            if f"D.{name} = " not in demos_src:
                raise SystemExit(f'{c["slug"]}: unknown demo {name}')
        for name in re.findall(r'data-fig="([a-z0-9-]+)"', body):
            if name not in figures:
                raise SystemExit(f'{c["slug"]}: unknown figure {name}')

    index_json = "[]"
    for single in (False, True):
        def path(page):                         # path of a page from the site root; page is a chapter, "home" or a page slug
            if page == "home":
                return "index.html"
            if isinstance(page, str):
                return page + ".html"
            return f'{page["sec"]["folder"]}/{page["slug"]}.html'

        def href(page, root):
            if single:
                return "#" + (page if isinstance(page, str) else page["slug"])
            return root + path(page)

        def resolve(root):
            def go(slug):
                if slug in page_ids or slug == "home":
                    return href(slug, root)
                if slug not in by_id:
                    raise SystemExit(f"unknown chapter: {slug}")
                return href(by_id[slug], root)
            return go

        def nav(root):
            out = [f'<div class="nav-section"><h4>Allenati</h4><ul>' + "".join(f'<li><a data-slug="{p[0]}" href="{href(p[0], root)}">{p[1]}</a></li>' for p in PAGES) + "</ul></div>"]
            for s in sections:
                links = "".join(f'<li><a data-slug="{c["slug"]}" href="{href(c, root)}">{e(c["title"])}</a></li>' for c in chapters if c["sec"] is s)
                out.append(f'<div class="nav-section"><h4>{e(s["title"])}</h4><ul>{links}</ul></div>')
            return "".join(out)

        def chapter_body(i, root):
            c = chapters[i]
            body = render(c["md"], resolve(root))
            checks(c, body)
            c["text"] = plain(body)
            pager = ""
            if i > 0:
                pager += f'<a class="prev" href="{href(chapters[i - 1], root)}"><small>Precedente</small>{e(chapters[i - 1]["title"])}</a>'
            if i + 1 < len(chapters):
                pager += f'<a class="next" href="{href(chapters[i + 1], root)}"><small>Successivo</small>{e(chapters[i + 1]["title"])}</a>'
            train = (f'<p class="train"><a class="cta small" href="{href("quiz", root)}" data-train="{c["tema"]}">Allenati sui quiz di questo tema</a></p>'
                     if c["tema"] != "carteggio" else f'<p class="train"><a class="cta small" href="{href("carteggio", root)}">Apri il laboratorio di carteggio</a></p>')
            return (f'<article data-slug="{c["slug"]}"><p class="crumb">{e(c["sec"]["title"])}</p><h1>{e(c["title"])}</h1>{body}{train}</article>'
                    f'<nav class="pager">{pager}</nav>')

        def page_body(p, root):
            extra = f' data-pdf="{root}{PDF}"' if p[0] == "percorso" else ""
            return (f'<article data-slug="{p[0]}" class="app-page"><p class="crumb">Allenati</p><h1>{p[1]}</h1><p class="lead">{p[2]}</p>'
                    f'<div class="pn-app" data-app="{p[0]}"{extra}></div></article>')

        def home_body(root):
            parts = []
            for s in sections:
                chips = "".join(f'<li><a data-slug="{c["slug"]}" href="{href(c, root)}">{e(c["title"])}</a></li>' for c in chapters if c["sec"] is s)
                parts.append(f'<li><div class="syl-head"><h3>{e(s["title"])}</h3><p>{e(s["blurb"])}</p></div><ul>{chips}</ul></li>')
            tools = "".join(f'<a class="tool" href="{href(p[0], root)}"><strong>{p[1]}</strong><span>{p[2]}</span></a>' for p in PAGES)
            return f'''<section class="hero"><div><p class="eyebrow">Entro 12 miglia · Senza limiti · Vela e motore</p>
<h1>La patente nautica <b>si studia da soli</b>. Qui c'è tutto, gratis.</h1>
<p>Tutto il programma d'esame spiegato da zero, con simulazioni da toccare, {len(bank)} quiz con spiegazione, il carteggio passo per passo e le prove d'esame a tempo. A una scuola nautica chiedi solo quello che la legge impone: le ore di manovra e la barca per l'esame.</p>
<div class="hero-actions"><a class="cta" href="{href(chapters[0], root)}">Inizia dal primo capitolo</a><a class="cta ghost" href="{href("esame", root)}">Prova un esame</a><a class="cta ghost" href="{href("percorso", root)}">Percorso e PDF</a></div></div>
<div class="lm-demo" data-demo="fanali" data-hero="1"></div></section>
<section class="syllabus home-stats"><div class="pn-app" data-app="stats"></div></section>
<section class="syllabus"><h2>Allenati</h2><div class="tools">{tools}</div></section>
<section class="syllabus"><div class="syl-top"><h2>Il corso</h2><p class="progress"><span></span> <button type="button">Azzera il progresso</button></p></div><ol>{"".join(parts)}</ol></section>
<section class="syllabus home-notes"><h2>Come funziona</h2>
<p><strong>Segue il programma ministeriale.</strong> I capitoli coprono tutti i temi del decreto 10 agosto 2021 n. 323: scafo, motori, sicurezza, manovre, Colreg e segnalamento, meteorologia, navigazione, normativa, più la vela e il carteggio per il senza limiti.</p>
<p><strong>Si impara toccando.</strong> I fanali si guardano di notte girando la nave, le precedenze si provano su scenari animati, la bussola si corregge con i cursori, la carta nautica si usa davvero.</p>
<p><strong>I quiz hanno il formato dell'esame.</strong> Tre risposte, una sola giusta. Le domande sono scritte per questo sito e ognuna ha la sua spiegazione: prima di presentarti ripassa anche il listato ufficiale del Ministero, che trovi indicato nel primo capitolo.</p>
<p><strong>Le simulazioni usano le regole vere.</strong> Venti domande in trenta minuti con al massimo quattro errori per il quiz base, cinque quesiti di carteggio in venti minuti, quattro problemi in un'ora per il senza limiti, cinque domande di vela in un quarto d'ora.</p>
<p><strong>I progressi restano nel tuo browser.</strong> Capitoli letti, risposte date ed esami fatti sono salvati sul dispositivo che stai usando, senza account.</p>
<p><strong>C'è anche su carta.</strong> Tutto il corso, con esercizi, soluzioni ed eserciziario, si scarica in PDF dalla pagina del percorso.</p></section>'''

        def shell(title, body, root, page, extra=""):
            config = dict(single=single, root=root, total=len(chapters), pdf=PDF, site=SITE)
            cfg = f"<script>window.PN={json.dumps(config)};"
            if single:
                head = f"<style>{css}</style>"
                tail = cfg + f"window.PN_INDEX={index_json};</script>" + "".join(f"<script>{js[n].replace('</script', '<\\/script')}</script>" for n in SCRIPTS)
                home = "#home"
            else:
                head = f'<link rel="stylesheet" href="{root}assets/style.css">'
                tail = cfg + f'</script><script src="{root}assets/search-index.js"></script>' + "".join(f'<script src="{root}assets/{n}"></script>' for n in SCRIPTS)
                home = root + "index.html"
            return f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(TAGLINE)}">
<link rel="icon" href="{FAVICON}">
<script>(function(){{var r=document.documentElement,t;try{{t=localStorage.getItem("theme")}}catch(e){{}}r.dataset.theme=t||r.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}})();</script>
{head}
</head>
<body class="{"home" if page == "home" else ""}">
<a class="skip" href="#view">Vai al contenuto</a>
<header class="topbar">
<button class="icon-btn" id="menu-toggle" type="button" aria-label="Apri l'elenco dei capitoli"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 4h14M2 9h14M2 14h14"/></svg></button>
<a class="brand" href="{home}">{LOGO}<span>patente<b>nautica</b></span></a>
<div class="search" role="search"><input id="search-input" type="search" autocomplete="off" placeholder="Cerca" aria-label="Cerca"><div class="search-results" id="search-results" hidden></div></div>
<button class="icon-btn" id="search-toggle" type="button" aria-label="Cerca"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="5"/><path d="M12 12l4 4"/></svg></button>
<button class="icon-btn" id="theme-toggle" type="button" aria-label="Passa dal tema chiaro a quello scuro"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M9 1a8 8 0 1 0 0 16V1z"/><circle cx="9" cy="9" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
<a class="icon-btn" href="{GITHUB}" aria-label="GitHub">{GH_ICON}</a>
</header>
<div class="layout">
<nav class="sidebar" aria-label="Capitoli">{nav(root)}</nav>
<main class="content"><div id="view">{body}</div>
<footer class="site-footer"><p>© {YEAR} {AUTHOR}. Tutti i diritti riservati. Materiale di studio: per le regole in vigore fanno fede le norme e le ordinanze ufficiali.</p><a href="{GITHUB}">{GH_ICON} github.com/gabrielevierti</a></footer>
</main>
<aside class="toc" hidden><h4>In questa pagina</h4><ul></ul></aside>
</div>
{extra}
{tail}
</body>
</html>
'''

        def index():
            rows = [dict(g=c["slug"], u=path(c), t=c["title"], c=c["sec"]["title"], x=c["text"]) for c in chapters]
            return rows + [dict(g=p[0], u=path(p[0]), t=p[1], c="Allenati", x=p[2]) for p in PAGES]

        if single:
            t = [f'<template data-page="home" data-title="{SITE}">{home_body("")}</template>']
            t += [f'<template data-page="{p[0]}" data-title="{p[1]} · {SITE}">{page_body(p, "")}</template>' for p in PAGES]
            t += [f'<template data-page="{c["slug"]}" data-title="{e(c["title"])} · {SITE}">{chapter_body(i, "")}</template>' for i, c in enumerate(chapters)]
            index_json = json.dumps(index(), ensure_ascii=False).replace("</", "<\\/")
            DIST.mkdir(exist_ok=True)
            (DIST / f"{SITE}.html").write_text(shell("Patente nautica a costo zero", "", "", "home", "".join(t)), encoding="utf-8")
            # The iOS app (Bolina) shows the same course under its own name and logo.
            app = (DIST / f"{SITE}.html").read_text(encoding="utf-8").replace(LOGO, APP_LOGO).replace("<span>patente<b>nautica</b></span>", "<span>Bolina</span>").replace(f" · {SITE}", " · Bolina")
            (DIST / "app.html").write_text(app, encoding="utf-8")
            course = dict(chapters=[dict(g=c["slug"], t=c["title"], c=c["sec"]["title"]) for c in chapters], quiz=len(bank), cards=len(cards))
            (DIST / "course.json").write_text(json.dumps(course, ensure_ascii=False), encoding="utf-8")   # read by the iOS app
        else:
            keep = (OUT / PDF).read_bytes() if (OUT / PDF).exists() else None
            if OUT.exists():
                shutil.rmtree(OUT)
            (OUT / "assets").mkdir(parents=True)
            (OUT / ".nojekyll").write_text("")
            if keep:
                (OUT / PDF).write_bytes(keep)
            (OUT / "assets" / "style.css").write_text(css, encoding="utf-8")
            for name in SCRIPTS:
                (OUT / "assets" / name).write_text(js[name], encoding="utf-8")

            def write(page, title, body_of):
                target = OUT / path(page)
                root = "../" * path(page).count("/")
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(shell(title, body_of(root), root, page), encoding="utf-8")

            for i, c in enumerate(chapters):
                write(c, f'{c["title"]} · {SITE}', lambda root, i=i: chapter_body(i, root))
            write("home", "Patente nautica a costo zero: il corso gratuito", home_body)
            for p in PAGES:
                write(p[0], f"{p[1]} · {SITE}", lambda root, p=p: page_body(p, root))
            (OUT / "privacy.html").write_text(shell(f"Privacy · {SITE}", PRIVACY, "", "privacy"), encoding="utf-8")   # linked from the App Store
            (OUT / "assets" / "search-index.js").write_text("window.PN_INDEX=" + json.dumps(index(), ensure_ascii=False) + ";", encoding="utf-8")

    words = sum(len(c["text"].split()) for c in chapters)
    demos = len(re.findall(r"^  D\.[a-z0-9]+ = ", demos_src, flags=re.M))
    print(f"{len(sections)} parts, {len(chapters)} chapters, {words} words, {demos} demos, {len(figures)} figures -> {OUT.name}/ and {DIST.name}/{SITE}.html")
    if pdf:
        make_pdf(sections, chapters, by_id, bank, cards, plan, css, js, render, checks)


def make_pdf(sections, chapters, by_id, bank, cards, plan, css, js, render, checks):
    """The whole course as one long page, printed to PDF by Chrome. Two passes: the second knows the page of every chapter."""
    from playwright.sync_api import sync_playwright
    theme_name = {k: n for k, n, _ in THEMES}

    def page(pages):
        pg = lambda key: f'<span class="pg">{pages.get(key, "")}</span>'
        toc, body = [], []
        toc.append(f'<li class="l0"><a href="#p-percorso">Il percorso formativo</a>{pg("percorso")}</li>')
        for n, s in enumerate(sections, 1):
            toc.append(f'<li class="l0">{n}. {e(s["title"])}</li>')
            body.append(f'<section class="pr-part"><p class="crumb">Parte {n}</p><h1>{e(s["title"])}</h1><p>{e(s["blurb"])}</p></section>')
            for c in chapters:
                if c["sec"] is s:
                    html_body = render(c["md"], lambda slug: "#c-" + slug if slug in by_id else "#")
                    toc.append(f'<li><a href="#c-{c["slug"]}">{e(c["title"])}</a>{pg(c["slug"])}</li>')
                    body.append(f'<article class="pr-chapter" id="c-{c["slug"]}"><span class="pr-mark">@@{c["slug"]}@@</span><p class="crumb">{e(s["title"])}</p><h1>{e(c["title"])}</h1>{html_body}</article>')
        toc.append(f'<li class="l0"><a href="#p-quiz">Eserciziario: {len(bank)} quiz con soluzione</a>{pg("quiz")}</li>')
        toc.append(f'<li class="l0"><a href="#p-carte">Flashcard e glossario</a>{pg("carte")}</li>')
        weeks = ""
        for w in plan:
            tasks = ""
            for kind, rest in w["tasks"]:
                if kind == "c":
                    label = f'Studia: {e(by_id[rest]["title"])}'
                elif kind == "q":
                    tema, _, n = rest.partition(" ")
                    label = f"Quiz: {theme_name[tema]}" + (f", almeno {n} domande" if n else "")
                elif kind == "x":
                    label = f"Simulazione d'esame: {e(rest)}"
                else:
                    label = inline(rest)
                tasks += f'<li><span class="box"></span>{label}</li>'
            weeks += f'<div class="pr-week"><h3>{e(w["title"])}</h3><p>{e(w["note"])}</p><ul>{tasks}</ul></div>'
        quiz = ""
        for k, name, _ in THEMES:
            qs = [q for q in bank if q["t"] == k]
            if qs:
                rows = "".join(f'<li><p class="q">{q["q"]}</p><ol type="A">' + "".join(f'<li class="{"ok" if i == 0 else ""}">{o}</li>' for i, o in enumerate(q["o"])) + f'</ol><p class="w">{q["w"]}</p></li>' for q in qs)
                quiz += f'<h2>{name}</h2><ol class="pr-quiz">{rows}</ol>'
        cardrows = "".join(f'<h2>{name}</h2><dl class="pr-cards">' + "".join(f'<dt>{c["f"]}</dt><dd>{c["b"]}</dd>' for c in cards if c["t"] == k) + "</dl>" for k, name, _ in THEMES if any(c["t"] == k for c in cards))
        scripts = "".join(f"<script>{js[n].replace('</script', '<\\/script')}</script>" for n in ("data.js",) + DEMO_JS + FIG_JS)
        return f'''<!DOCTYPE html><html lang="it" data-theme="light"><head><meta charset="utf-8"><title>Patente nautica a costo zero: il corso completo</title><style>{css}</style></head>
<body class="print">
<section class="pr-cover">{LOGO}<p class="eyebrow">Entro 12 miglia · Senza limiti · Vela e motore</p><h1>Patente nautica<br>a costo zero</h1>
<p>Il corso completo: percorso formativo, teoria, esercizi con soluzione, {len(bank)} quiz spiegati, flashcard e glossario.</p>
<p class="pr-by">{SITE} · © {YEAR} {AUTHOR}<br>Edizione di dicembre {YEAR}. Materiale di studio: per le regole in vigore fanno fede le norme e le ordinanze ufficiali.</p></section>
<section class="pr-toc"><h1>Indice</h1><ol>{"".join(toc)}</ol></section>
<section class="pr-plan" id="p-percorso"><span class="pr-mark">@@percorso@@</span><h1>Il percorso formativo</h1>
<p>Dieci settimane, da cinque a sette ore l'una. Spunta le caselle man mano: sul sito lo stesso percorso si aggiorna da solo mentre studi.</p>{weeks}</section>
{"".join(body)}
<section class="pr-bank" id="p-quiz"><span class="pr-mark">@@quiz@@</span><h1>Eserciziario</h1><p>Tre risposte, una sola giusta: è segnata in grassetto, con la spiegazione sotto. Copri le soluzioni con un foglio mentre rispondi.</p>{quiz}</section>
<section class="pr-bank" id="p-carte"><span class="pr-mark">@@carte@@</span><h1>Flashcard e glossario</h1>{cardrows}</section>
{scripts}
<script>document.querySelectorAll(".lm-demo").forEach(function(el){{try{{window.PN_demo(el)}}catch(e){{console.error(el.dataset.demo,e)}}}});
document.querySelectorAll(".lm-fig").forEach(function(el){{window.PN_fig(el)}});
document.querySelectorAll("details").forEach(function(d){{d.open=true}});
document.querySelectorAll(".quiz-why").forEach(function(p){{p.hidden=false}});
window.__ready=true;</script></body></html>'''

    out = DIST / PDF
    src = DIST / "print.html"
    footer = ('<div style="font:8px sans-serif;color:#667;width:100%;padding:0 14mm;display:flex;justify-content:space-between">'
              f'<span>{SITE} · Patente nautica a costo zero</span><span class="pageNumber"></span></div>')
    with sync_playwright() as p:
        chrome = next((c for c in CHROMES if Path(c).exists()), None)   # an installed Chrome, else Playwright's own Chromium
        browser = p.chromium.launch(executable_path=chrome, args=["--no-sandbox"])
        pages = {}
        for attempt in (1, 2):
            src.write_text(page(pages), encoding="utf-8")
            tab = browser.new_page(viewport={"width": 794, "height": 1123})
            tab.on("console", lambda m: print("  console:", m.text) if m.type == "error" else None)
            tab.goto(src.as_uri())
            tab.wait_for_function("window.__ready===true")
            tab.wait_for_timeout(1200)
            tab.pdf(path=str(out), format="A4", print_background=True, display_header_footer=True, header_template="<span></span>", footer_template=footer,
                    margin=dict(top="16mm", bottom="18mm", left="15mm", right="15mm"), outline=True, tagged=True)
            tab.close()
            text = pdf_text(out)
            pages = {m: n for n, t in enumerate(text, 1) for m in re.findall(r"@@([a-z0-9-]+)", t)}
            print(f"  pdf pass {attempt}: {len(text)} pages, {len(pages)} marks")
        browser.close()
    shutil.copy(out, OUT / PDF)
    print(f"{out.name}: {out.stat().st_size // 1024} KB")


def pdf_text(path):
    """The text of each page: pdftotext if installed, otherwise pypdf (pip install pypdf)."""
    if shutil.which("pdftotext"):
        return subprocess.run(["pdftotext", str(path), "-"], capture_output=True, text=True).stdout.split("\f")[:-1]
    try:
        from pypdf import PdfReader
    except ImportError:
        raise SystemExit("Per il PDF serve pypdf: pip install pypdf (oppure brew install poppler)")
    return [p.extract_text() or "" for p in PdfReader(str(path)).pages]


if __name__ == "__main__":
    build(pdf="--pdf" in sys.argv)
