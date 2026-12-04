# patentenautica

Il corso gratuito per la patente nautica: entro 12 miglia e senza limiti, a motore e a vela.

61 lezioni, 71 simulazioni interattive, 64 illustrazioni, 663 quiz con spiegazione, esami simulati a tempo, laboratorio di carteggio con soluzioni animate, flashcard, percorso di studio in dieci settimane e il corso intero in PDF.

## Pubblicarlo su GitHub Pages

Il sito pronto è nella cartella `docs/`.

1. Crea un repository su GitHub, per esempio `patente-nautica`, e carica tutto il contenuto di questa cartella.
2. Nel repository apri **Settings → Pages**.
3. In **Build and deployment** scegli **Deploy from a branch**, ramo `main`, cartella `/docs`, e salva.
4. Dopo un paio di minuti il sito è online su `https://<tuo-utente>.github.io/patente-nautica/`.

## Modificarlo

Il sito si genera dai testi con uno script Python.

```
pip install markdown playwright pypdf
python3 -m playwright install chromium   # una volta sola, serve per il PDF
python3 build.py          # rigenera docs/ e dist/patentenautica.html
python3 build.py --pdf    # rigenera anche il PDF
```

| Cartella | Contenuto |
| --- | --- |
| `content/` | I capitoli, in Markdown: una frase per riga |
| `quiz/` | Le domande per argomento |
| `data/flashcard.txt` | Le flashcard, una per riga: `tema \| fronte \| retro` |
| `data/percorso.txt` | Il piano di studio settimana per settimana |
| `assets/` | Stile, simulazioni, figure, carta nautica e app di allenamento |
| `docs/` | Il sito generato, da pubblicare |

Nei capitoli si possono inserire:

- `{{demo:nome}}` una simulazione interattiva;
- `{{fig:nome}}` una figura;
- `{{film:tipo}}` un esercizio di carteggio che si risolve da solo sulla carta (`12`, `stima`, `rilv`, `rilb`, `pb`, `lsc`, `cor2`, `cor3`, `cor4`, `trav`, `int`);
- `{{yt:parole}}` un link a una ricerca su YouTube;
- domande rapide con `Q:`, `+` risposta giusta, `-` risposte sbagliate, `=` spiegazione.

## App per iPhone e iPad

Nella cartella `ios/` c'è il progetto Xcode dell'app, con il corso incluso e funzionante offline.
Le istruzioni sono in `ios/README.md`, i testi per l'App Store in `ios/APPSTORE.md`.

## Avvertenze

Materiale di studio.
Per le regole in vigore fanno fede le norme e le ordinanze ufficiali.
I quiz sono originali: l'elenco ministeriale ufficiale si trova sul sito del Ministero delle infrastrutture e dei trasporti.
La carta del laboratorio è inventata: per l'esame ci si esercita anche sulle carte 5/D e 42/D dell'Istituto Idrografico della Marina.

© 2026 Gabriele Vierti
