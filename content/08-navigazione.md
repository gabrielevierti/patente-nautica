# Navigazione
> Sapere dove sei e dove stai andando: coordinate, carte, bussola, rotta, punto nave, strumenti elettronici.
@tema navigazione

=== coordinate | Coordinate geografiche
Per dire dove si trova un punto sul mare servono due numeri: la latitudine e la longitudine.
Sono le stesse coordinate che ti dà il GPS e che comunichi in una chiamata di soccorso.

{{demo:coordinate}}


{{fig:globo}}

## Il reticolo

- L'**equatore** è il cerchio che divide la Terra in emisfero nord e sud.
- I **paralleli** sono i cerchi paralleli all'equatore, sempre più piccoli verso i poli.
- I **meridiani** sono i semicerchi che vanno da un polo all'altro. Quello di riferimento passa per **Greenwich**.

## Latitudine e longitudine

- La **latitudine** è la distanza angolare di un punto dall'equatore. Si conta da 0° a 90°, verso **nord** o verso **sud**.
- La **longitudine** è la distanza angolare dal meridiano di Greenwich. Si conta da 0° a 180°, verso **est** o verso **ovest**.

L'Italia sta tra 36° e 47° di latitudine nord e tra 6° e 19° di longitudine est.

Un grado si divide in 60 **primi**.
Sulle carte e sul GPS i primi si dividono in decimi, non in secondi.
Si scrive sempre prima la latitudine:

```
42° 31',4 N   010° 22',6 E
```

La longitudine ha tre cifre per i gradi, perché arriva a 180.

## Il miglio e il nodo

Il **miglio nautico** è la lunghezza di **un primo di latitudine**: 1852 metri.
Non è un numero arbitrario: è la Terra stessa che fa da metro.
Un grado di latitudine sono 60 primi, quindi 60 miglia.

Il **nodo** è la velocità di un miglio all'ora.
Non si dice "nodi all'ora".

Un primo di **longitudine**, invece, vale un miglio solo all'equatore.
Salendo di latitudine i meridiani si avvicinano e il primo di longitudine si accorcia, fino a zero ai poli.
Alle nostre latitudini vale circa tre quarti di miglio.

## Differenze

- La **differenza di latitudine** tra due punti si ottiene sottraendo le latitudini se sono nello stesso emisfero. Tra 42° 10' N e 43° 40' N ci sono 1° 30', cioè 90 miglia in direzione nord-sud.
- La **differenza di longitudine** si ottiene allo stesso modo, ma non si può trasformare direttamente in miglia.


## Primi, decimi e secondi

Le coordinate si scrivono in tre modi, e bisogna saperli convertire.

| Formato | Esempio |
| --- | --- |
| Gradi, primi e decimi di primo (carte e GPS) | 42° 31',4 N |
| Gradi, primi e secondi | 42° 31' 24" N |
| Gradi decimali (telefoni e mappe online) | 42,5233° N |

Le conversioni:

- **Decimi di primo → secondi**: si moltiplica per 6. 0',4 = 24".
- **Primi → decimali di grado**: si divide per 60. 31',4 ÷ 60 = 0,5233°.

Comunicando una posizione via radio si usa il formato delle carte, gradi e primi con i decimi.
Un errore di formato, in una richiesta di soccorso, può mandare i soccorritori a chilometri di distanza.

## Quanto vale un decimo

Un decimo di primo di latitudine vale un decimo di miglio, cioè circa **185 metri**.
Il GPS di bordo dà la posizione al millesimo di primo: un paio di metri.
Nel carteggio d'esame si lavora al decimo, con la tolleranza di tre decimi.

## Esempio: una posizione da comunicare

Il GPS segna 42° 31,437' N, 010° 22,592' E.
Via radio si dice: "quarantadue gradi, trentuno virgola quattro primi nord; zero dieci gradi, ventidue virgola sei primi est".
Oppure, se si è vicini a un punto noto, si può aggiungere: "due miglia a sud di Punta Corallo". I soccorritori capiscono subito la zona.

## Le differenze, con il segno

Se due punti sono in emisferi diversi, le latitudini si sommano.
Tra 2° N e 3° S ci sono 5° di differenza.
Per l'esame italiano non capita: siamo tutti a nord e a est.

Q: Quanto vale, più o meno, un decimo di primo di latitudine?
+ Circa 185 metri
- Circa 18 metri
- Circa 1852 metri
= Un primo vale 1852 metri, un decimo la decima parte.

E: Trasforma 41° 52',5 N in gradi decimali.
S: 52,5 ÷ 60 = 0,875. La latitudine è 41,875° N.

Q: Quanto è lungo un miglio nautico?
+ 1852 metri, la lunghezza di un primo di latitudine
- 1609 metri
- 1000 metri
= Il miglio nautico corrisponde a un primo di arco di meridiano. Quello da 1609 metri è il miglio terrestre.

Q: La latitudine di un punto si misura:
+ dall'equatore, verso nord o verso sud, da 0° a 90°
- dal meridiano di Greenwich, verso est o verso ovest, da 0° a 180°
- dal polo nord, da 0° a 180°
= La latitudine parte dall'equatore. È la longitudine a partire da Greenwich.

Q: Tra due punti sullo stesso meridiano, a 41° 20' N e 42° 05' N, la distanza è:
+ 45 miglia
- 85 miglia
- 0,45 miglia
= La differenza di latitudine è 45 primi, e ogni primo di latitudine è un miglio.

=== carte-nautiche | Le carte nautiche
La carta nautica è il disegno del mare.
Ci trovi la costa, i fondali, i pericoli, i fari e tutto ciò che serve per tracciare una rotta.
Le carte ufficiali italiane sono pubblicate dall'**Istituto Idrografico della Marina**, a Genova.

## La proiezione di Mercatore

La Terra è una sfera e la carta è un foglio: qualcosa va deformato.
Quasi tutte le carte nautiche usano la **proiezione di Mercatore**.

- Meridiani e paralleli sono **rette perpendicolari** tra loro.
- Gli **angoli sono conservati**: l'angolo che misuri sulla carta è quello che hai in mare. Si dice che la carta è isogona.
- Una rotta che taglia tutti i meridiani con lo stesso angolo, cioè la rotta che si segue con la bussola, è una **linea retta**. Si chiama lossodromia.

Il prezzo è che la scala cambia con la latitudine.

{{demo:mercatore}}

I meridiani sono disegnati paralleli, quindi i paralleli vanno distanziati sempre di più andando verso i poli.
Ne viene la regola più importante del carteggio:

**Le distanze si misurano sulla scala delle latitudini, ai lati della carta, all'altezza del tratto da misurare. Mai sulla scala delle longitudini, in alto e in basso.**

## La scala

La scala dice quante volte la carta è più piccola della realtà.
Su una carta in scala 1:100 000 un centimetro corrisponde a un chilometro.

- Le carte **generali** hanno scala piccola: mostrano interi mari e servono a pianificare le traversate.
- Le carte **costiere** hanno scala media. La carta didattica 5/D dell'esame è in scala 1:100 000.
- I **piani nautici** hanno scala grande: mostrano in dettaglio porti, rade e passaggi stretti.

Si naviga sempre sulla carta a scala più grande disponibile per quella zona.

## Che cosa c'è scritto

{{fig:simboli}}

- I **fondali**, in metri, riferiti al livello delle basse maree più basse.
- Le **isobate**, linee che uniscono i punti con lo stesso fondale.
- La **natura del fondo**: S sabbia, M fango, R roccia.
- I **fari** con la loro caratteristica, le boe, i punti cospicui a terra.
- La **rosa** con la declinazione magnetica e la sua variazione annua.
- Il titolo, la scala, il sistema di riferimento delle coordinate e la data di aggiornamento.

I simboli e le abbreviazioni sono raccolti nella pubblicazione n. 1111.

## Tenerle aggiornate

Il mare cambia: un relitto nuovo, un fanale spostato, un porto ampliato.
Le correzioni sono pubblicate negli **Avvisi ai naviganti** e si riportano a mano sulla carta.
Una carta non aggiornata è una carta di cui non ci si può fidare.

Lo stesso vale per le carte elettroniche: vanno aggiornate, e una zona non va mai giudicata con lo zoom al minimo, perché i dettagli spariscono.

## Lossodromia e ortodromia

Sulle lunghe traversate la retta sulla carta di Mercatore non è la strada più breve.

- La **lossodromia** taglia i meridiani con angolo costante. È comoda, perché si tiene sempre la stessa rotta.
- L'**ortodromia** è l'arco di cerchio massimo tra due punti: è la più breve, ma la rotta cambia di continuo.

Per le distanze del diporto la differenza è trascurabile.


## Comprare e usare le carte

Le carte dell'Istituto Idrografico si comprano nelle rivendite autorizzate e nei negozi di nautica.

- Per l'esame servono la **5/D** e, per la senza limiti, la **42/D**: carte didattiche con aree inventate o semplificate.
- Per navigare servono le carte della zona, nella scala adatta: generali per la traversata, costiere per la navigazione, piani per i porti.

Una carta di carta si conserva piatta o arrotolata, lontana dall'acqua.
Si scrive solo a matita, leggera, e si cancella con una gomma morbida.

## Le carte elettroniche

Plotter e applicazioni usano carte elettroniche, di due tipi.

- **Vettoriali**: ogni oggetto è un dato, che il programma disegna. Si possono ingrandire e interrogare, ma con lo zoom ridotto alcuni dettagli spariscono.
- **Raster**: sono la scansione delle carte di carta. Appaiono identiche, ma ingrandendole si sgranano.

Oltre le 12 miglia le carte nautiche della zona sono una dotazione obbligatoria. Una carta di carta, in ogni caso, non dipende dalle batterie.

## Leggere i fondali per decidere

I numeri sulla carta sono i fondali alla bassa marea più bassa.
Per sapere se passi, sottrai al fondale il tuo **pescaggio** e un margine di sicurezza.

Esempio: la carta segna 2,4 metri, la tua barca pesca 1,5 metri.
Restano 90 centimetri sotto la chiglia, con mare calmo.
Con un'onda di un metro, nel cavo la chiglia può toccare: non passi.

## Gli errori più comuni

- Misurare le distanze sulla scala sbagliata.
- Usare una carta in una scala troppo piccola per entrare in un porto.
- Dimenticare che la carta può non essere aggiornata.
- Fidarsi di un fondale vicino al limite in una zona di sabbia, dove i fondali cambiano con le mareggiate.

Q: La carta segna un fondale di 2 metri e la tua barca pesca 1,6 metri. Con onda di mezzo metro, puoi passare tranquillo?
+ No, il margine è troppo piccolo: nel cavo dell'onda la chiglia può toccare
- Sì, perché 2 è più di 1,6
- Sì, se vai piano
= Al pescaggio si aggiunge un margine per le onde e per l'incertezza della carta.

Q: Sulla carta di Mercatore le distanze si misurano:
+ sulla scala delle latitudini, alla latitudine del tratto da misurare
- sulla scala delle longitudini
- su una qualunque delle due scale
= Un primo di latitudine vale sempre un miglio. Il primo di longitudine sulla carta è disegnato sempre uguale, ma in realtà vale meno di un miglio.

Q: La carta di Mercatore è isogona. Vuol dire che:
+ conserva gli angoli
- conserva le distanze
- conserva le superfici
= Gli angoli misurati sulla carta sono quelli reali: per questo una rotta a prora costante è una retta.

Q: I fondali riportati sulle carte nautiche italiane sono espressi in:
+ metri, riferiti al livello delle basse maree più basse
- piedi, riferiti al livello medio del mare
- braccia, riferite all'alta marea
= In metri e decimetri. Essendo riferiti alla marea più bassa, l'acqua reale è quasi sempre un po' di più.

Q: Per entrare in un porto che non conosci usi:
+ il piano nautico, cioè la carta a scala più grande
- la carta generale
- una qualunque carta della zona
= La scala grande mostra i dettagli: moli, fondali, fanali, pericoli vicino all'ingresso.

=== bussola | La bussola
La bussola indica una direzione di riferimento fissa, senza bisogno di corrente né di satelliti.
Per questo resta lo strumento principale, anche su una barca piena di elettronica.


{{fig:bussolaparti}}

## Com'è fatta

- La **rosa** è un disco graduato da 0° a 360° con sotto degli aghi magnetici. Gira libera e resta orientata.
- Il **mortaio** è il contenitore, pieno di un liquido che smorza le oscillazioni.
- La **linea di fede** è il riferimento fisso che indica la prua. La prora si legge dove la linea di fede incontra la rosa.
- La **sospensione cardanica** tiene la bussola orizzontale quando la barca rolla.
- La **chiesuola** è la colonnina che la sostiene sulle barche più grandi.

Non è la rosa a girare: resta ferma rispetto alla Terra, ed è la barca a ruotarle intorno.

## Tre nord

La bussola non indica il nord geografico.

{{demo:bussola}}

**Il nord vero (Nv)** è il polo geografico.
Meridiani e carte sono orientati al nord vero.

**Il nord magnetico (Nm)** è dove punta un ago libero.
L'angolo tra nord vero e nord magnetico è la **declinazione magnetica** (d).
Cambia da luogo a luogo e nel tempo.
Si legge sulla rosa della carta, che riporta il valore di un certo anno e la variazione annua.

**Il nord bussola (Nb)** è dove punta la bussola della tua barca.
A bordo ci sono ferro, motore e cavi elettrici, che disturbano l'ago.
L'angolo tra nord magnetico e nord bussola è la **deviazione** (δ).
È diversa per ogni barca e **cambia con la prora**.
Si ricava con i giri di bussola e si legge sulla **tabella delle deviazioni** di bordo.

Tutti e due gli angoli sono **positivi verso est** e **negativi verso ovest**.

## Le formule

Dalla bussola alla carta si **somma**: è la correzione.

```
Pm = Pb + δ
Pv = Pm + d
```

Dalla carta alla bussola si **sottrae**: è la conversione.

```
Pm = Pv − d
Pb = Pm − δ
```

Pb è la prora bussola, Pm la prora magnetica, Pv la prora vera.
La somma di declinazione e deviazione si chiama **variazione magnetica**.

Esempio.
Leggi sulla bussola 100°, la deviazione per quella prora è 3° ovest, la declinazione è 2° est.

```
Pm = 100° + (−3°) = 097°
Pv = 097° + (+2°) = 099°
```

Le stesse correzioni valgono per i **rilevamenti** presi con la bussola.
Attenzione: la deviazione da usare è sempre quella della **prora** della barca, non quella della direzione in cui stai guardando.

## Averne cura

Un telefono, un coltello, una radio portatile o un altoparlante appoggiati vicino alla bussola la fanno deviare di parecchi gradi.
La tabella delle deviazioni va rifatta quando si spostano o si aggiungono apparati vicino alla bussola.


## Il giro di bussola

La deviazione di una bussola si misura con il **giro di bussola**.

1. Si sceglie un **allineamento** sulla carta: due punti cospicui, uno dietro l'altro, di cui si conosce il rilevamento vero.
2. Si attraversa l'allineamento con la barca su prore diverse, ogni 30° o 45°.
3. Ogni volta si legge il rilevamento con la bussola nel momento in cui i due punti sono allineati.
4. La differenza tra rilevamento magnetico, calcolato dalla carta, e rilevamento bussola è la deviazione per quella prora.

Il risultato si scrive nella **tabella delle deviazioni**, che si tiene vicino alla bussola.
Le deviazioni grandi si correggono con piccoli magneti di compensazione: lo fa un **perito compensatore**.

## La bussola da rilevamento

Per rilevare un punto cospicuo si usa una **bussola da rilevamento**, portatile, con un mirino.
Si porta lontano dalle masse metalliche, si traguarda il punto e si legge il valore.
La sua deviazione non è quella della bussola di governo: lontana dai ferri, è quasi nulla.

## Esempio completo

Navighi con prora bussola 250°.
La tabella dà, per prora 240°, una deviazione di −5°, e per 270°, −4°: per 250° si interpola, circa −5°.
La declinazione dell'anno è +3°.

```
Pm = 250° + (−5°) = 245°
Pv = 245° + 3° = 248°
```

Sulla carta tracci la rotta a 248°, non a 250°.
Due gradi in apparenza, ma dopo 10 miglia sei a un terzo di miglio dal punto previsto.

## Perché anche con il GPS

La bussola non si spegne, non ha bisogno di corrente e di satelliti.
E indica la prora: dove punta la barca.
Il GPS indica la rotta sul fondo, ma a barca ferma o lenta non sa dove è girata la prua.

Q: La bussola da rilevamento portatile, usata lontano da masse metalliche, ha:
+ una deviazione molto piccola, diversa da quella della bussola di governo
- la stessa deviazione della bussola di governo
- una deviazione doppia
= La deviazione dipende dai ferri di bordo vicini: lontano da essi è quasi nulla.

E: Con prora bussola 080° la tabella dà δ = +4°. La declinazione è 2° W. Qual è la prora vera?
S: Pm = 080° + 4° = 084°. Pv = 084° − 2° = 082°.

Q: La declinazione magnetica è l'angolo tra:
+ il nord vero e il nord magnetico
- il nord magnetico e il nord bussola
- la prua e il nord vero
= È dovuta al campo magnetico terrestre, cambia con il luogo e con gli anni e si legge sulla carta.

Q: La deviazione della bussola dipende:
+ dai ferri e dagli impianti di bordo, e cambia con la prora
- dalla zona in cui si naviga
- dalla velocità della barca
= È propria di ogni barca e di ogni prora: per questo si usa una tabella delle deviazioni.

Q: Leggi sulla bussola una prora di 220°. La deviazione è +4°, la declinazione è −1°. Qual è la prora vera?
+ 223°
- 217°
- 225°
= Pv = Pb + δ + d = 220° + 4° − 1° = 223°.

Q: Sulla carta la rotta è 090°. La declinazione è 2° E e la deviazione è 3° E. Che prora bussola dai al timoniere?
+ 085°
- 095°
- 089°
= Dalla carta alla bussola si sottrae: 090° − 2° − 3° = 085°.

=== prora-e-rotta | Prora e rotta
La barca punta in una direzione e va in un'altra.
La differenza la fanno il vento e la corrente, e a fine giornata può valere qualche miglio.

## Le definizioni

- La **prora** è la direzione in cui punta la prua. È l'angolo tra il nord e l'asse della barca, contato in senso orario da 000° a 359°. Può essere vera, magnetica o bussola, secondo il nord di riferimento.
- La **rotta** è il percorso che la barca compie davvero sul fondo del mare. La **rotta vera** (Rv) è l'angolo tra il nord vero e questo percorso.

Senza vento e senza corrente prora vera e rotta vera coincidono.


{{fig:prorarotta}}

## Scarroccio e deriva

{{demo:scarroccio}}

Lo **scarroccio** è lo spostamento laterale dovuto al **vento**.
La barca continua a puntare nella stessa direzione ma scivola sottovento.
Si misura in gradi.
È positivo se la barca è spinta a dritta, cioè se il vento arriva da sinistra, e negativo nel caso contrario.

```
rotta di superficie = Pv + scarroccio
```

La **deriva** è lo spostamento dovuto alla **corrente**.
La corrente sposta tutta la massa d'acqua, con la barca dentro.
Non si somma come un angolo: va composta come un vettore, con direzione e velocità.

Di conseguenza cambia anche la velocità.

- La **velocità propria** (Vp) è quella rispetto all'acqua, misurata dal solcometro.
- La **velocità effettiva** (Ve) è quella rispetto al fondo, misurata dal GPS.

Con la corrente in poppa la velocità effettiva è maggiore di quella propria, con la corrente in prua è minore.

## I rilevamenti

Un **rilevamento** è la direzione in cui si vede un oggetto.

- Il **rilevamento vero** (Rilv) è l'angolo tra il nord vero e la direzione dell'oggetto.
- Il **rilevamento polare** (ρ) è l'angolo tra la prua e la direzione dell'oggetto, contato da 0° a 180° a dritta o a sinistra.

```
Rilv = Pv + ρ   se l'oggetto è a dritta
Rilv = Pv − ρ   se l'oggetto è a sinistra
```

Un oggetto **al traverso** ha un rilevamento polare di 90°.


## Quanto vale lo scarroccio

Lo scarroccio dipende dalla barca e dal vento.

- Un motoscafo veloce scarroccia poco: la velocità domina.
- Un gommone leggero con il vento al traverso, a bassa velocità, scarroccia moltissimo.
- Una barca a vela di bolina scarroccia di 3–8 gradi, di più con poco vento e con mare formato.

Lo si misura guardando la **scia**: l'angolo tra l'asse della barca e la scia è lo scarroccio.
Oppure confrontando la prora con la rotta sul fondo del GPS, se non c'è corrente.

## Le parole del GPS

Sugli strumenti elettronici le grandezze hanno sigle inglesi.

| Sigla | Significato | In italiano |
| --- | --- | --- |
| HDG | Heading | Prora |
| COG | Course over ground | Rotta sul fondo |
| SOG | Speed over ground | Velocità effettiva, sul fondo |
| STW | Speed through water | Velocità propria, sull'acqua |
| BRG | Bearing | Rilevamento verso un punto |
| XTE | Cross track error | Errore laterale rispetto alla rotta |

La differenza tra HDG e COG è l'effetto combinato di scarroccio e deriva.

## Esempio: tenere una rotta con il vento al traverso

Vuoi fare rotta vera 180° e il vento arriva da ovest, al tuo traverso di dritta.
Senti che la barca scivola verso est: scarroccio di 7°, spinta a sinistra, quindi negativo.

```
rotta = Pv + scarroccio
180° = Pv − 7°
Pv = 187°
```

Punti la prua 7° più a ovest, verso il vento, e la rotta torna 180°.

Q: Sul display leggi HDG 095° e COG 103°. Che cosa significa?
+ La barca punta a 095° ma si muove sul fondo verso 103°, per effetto di vento e corrente
- La bussola è guasta
- Il GPS ha perso il segnale
= HDG è la prora, COG la rotta sul fondo: la differenza è scarroccio più deriva.

Q: Lo scarroccio è causato:
+ dal vento
- dalla corrente
- dall'elica
= Il vento sposta la barca sull'acqua: scarroccio. La corrente sposta l'acqua con la barca dentro: deriva.

Q: Navighi con prora vera 050°. Il vento da sinistra ti fa scarrocciare di 6°. Qual è la rotta di superficie?
+ 056°
- 044°
- 050°
= Con il vento da sinistra la barca è spinta a dritta: lo scarroccio è positivo e si somma alla prora.

Q: Con una corrente contraria la velocità effettiva è:
+ minore della velocità propria
- maggiore della velocità propria
- uguale alla velocità propria
= La velocità sul fondo è quella sull'acqua meno la corrente che arriva di prua.

Q: Navighi con prora vera 120° e rilevi un faro a 40° a dritta della prua. Qual è il rilevamento vero?
+ 160°
- 080°
- 040°
= Con l'oggetto a dritta il rilevamento polare si somma alla prora vera: 120° + 40°.

=== navigazione-stimata | Navigazione stimata
La navigazione stimata risponde a una domanda: se sono partito da qui, con questa rotta e a questa velocità, dove sono adesso?
Non serve nessun riferimento esterno.
È il metodo che resta quando il GPS si spegne e la costa non si vede.

## Spazio, tempo, velocità

{{demo:stima}}

```
S = V × T        spazio in miglia
T = S ÷ V        tempo in ore
V = S ÷ T        velocità in nodi
```

L'unica difficoltà è il tempo, che va espresso in **ore e decimali**.

- Da minuti a ore: dividi per 60. 45 minuti sono 0,75 ore.
- Da ore decimali a minuti: moltiplica la parte decimale per 60. 1,4 ore sono un'ora e 0,4 × 60 = 24 minuti.

Esempio.
Devi percorrere 14 miglia a 8 nodi.

```
T = 14 ÷ 8 = 1,75 ore = 1 ora e 45 minuti
```

Se parti alle 09:20 arrivi alle 11:05.

## Il punto stimato

1. Parti da un punto certo: l'uscita del porto, un punto nave, una posizione GPS.
2. Dal punto traccia la **rotta vera**.
3. Calcola lo spazio percorso: velocità per tempo.
4. Riporta lo spazio sulla rotta.

Il punto che trovi è il **punto stimato**.
Si segna con l'ora accanto.

{{film:stima}}


{{fig:giornale}}

## Quanto è preciso

Il punto stimato accumula tutti gli errori: il timoniere che non tiene la prora, la velocità letta male, lo scarroccio e la corrente valutati a occhio.
Più tempo passa, più l'incertezza cresce.
Per questo va confermato con un punto nave appena si vede qualcosa di riconoscibile, e ripreso da lì.

L'abitudine giusta è annotare ogni ora, e a ogni cambio di rotta: l'ora, la prora, la velocità e la posizione.
Se l'elettronica si ferma, l'ultima riga del quaderno è il punto da cui ripartire.

## Gli strumenti

- Il **solcometro**, o log, misura la velocità rispetto all'acqua e la strada percorsa.
- L'**orologio**.
- La **bussola**.


## Più tratti di seguito

Una navigazione stimata è fatta di tratti: ogni volta che cambi prora o velocità ne cominci uno nuovo.

Esempio.
Alle 09:00 lasci l'imboccatura del porto, punto certo.

| Tratto | Dalle | Alle | Rotta | Velocità | Spazio |
| --- | --- | --- | --- | --- | --- |
| 1 | 09:00 | 10:00 | 090° | 6 kn | 6,0 M |
| 2 | 10:00 | 10:30 | 090° | 4 kn | 2,0 M |
| 3 | 10:30 | 11:30 | 045° | 6 kn | 6,0 M |

Sulla carta: 6 miglia a 090°, poi 2 miglia ancora a 090°, poi 6 miglia a 045°.
Alla fine di ogni tratto c'è un punto stimato con l'ora.

## L'area di incertezza

Il punto stimato non è un punto: è il centro di una zona in cui probabilmente ti trovi.
Con una stima prudente l'errore cresce del 5–10% della strada percorsa.
Dopo 20 miglia senza riferimenti, sei probabilmente entro un paio di miglia dal punto stimato, ma non sai dove.

Questa è la ragione per cui, avvicinandoti alla costa con la sola stima, si tiene un margine largo dai pericoli, e si cerca un punto nave appena si vede qualcosa.

## Esempio di problema d'esame

Alle 14:20 sei nel punto A e navighi con rotta vera 210° a 7,5 nodi.
Dove sei alle 15:44?

```
tempo = 15:44 − 14:20 = 1 h 24 min = 1,4 ore
spazio = 7,5 × 1,4 = 10,5 miglia
```

Dal punto A tracci la rotta 210° e riporti 10,5 miglia con il compasso sulla scala delle latitudini.

E: Alle 08:50 lasci un punto certo e navighi a 5 nodi. Alle 10:32 a che distanza sei dal punto di partenza, se non hai cambiato rotta?
S: Tempo = 1 ora e 42 minuti = 1,7 ore. Spazio = 5 × 1,7 = 8,5 miglia.

Q: Perché, navigando con la sola stima verso una costa, conviene tenere un margine largo dai pericoli?
+ Perché il punto stimato ha un errore che cresce con la strada percorsa
- Perché la carta potrebbe essere sbagliata
- Perché lo impone il regolamento
= Dopo molte miglia di stima la posizione vera può essere a qualche miglio da quella calcolata.

Q: A 6 nodi, quanto tempo serve per percorrere 9 miglia?
+ Un'ora e 30 minuti
- Un'ora e 50 minuti
- 54 minuti
= T = 9 ÷ 6 = 1,5 ore. Mezz'ora sono 30 minuti, non 50.

Q: In 40 minuti hai percorso 5 miglia. A che velocità stai navigando?
+ 7,5 nodi
- 8 nodi
- 12,5 nodi
= 40 minuti sono 0,667 ore. V = 5 ÷ 0,667 = 7,5 nodi.

Q: Il punto stimato si ottiene:
+ dalla rotta seguita, dalla velocità e dal tempo trascorso a partire da un punto noto
- da due rilevamenti di punti cospicui
- dal GPS
= È un punto calcolato, non osservato: per questo va verificato appena possibile.

E: Parti alle 10:15 e navighi a 5,5 nodi. A che ora avrai percorso 11 miglia?
S: T = 11 ÷ 5,5 = 2 ore. Arrivi alle 12:15.

=== navigazione-costiera | Navigazione costiera
Quando la costa è in vista, la posizione non si stima: si osserva.
Si usano i **punti cospicui**, cioè oggetti ben riconoscibili e segnati sulla carta: fari, campanili, torri, ciminiere, punte, isolotti.

## I luoghi di posizione

{{fig:luoghi}}

Un'osservazione non dà un punto: dà una linea su cui ti trovi.
Si chiama **luogo di posizione**.

- Un **rilevamento** dà una retta che passa per l'oggetto.
- Un **allineamento**, cioè due oggetti visti uno dietro l'altro, dà la retta che li unisce.
- Una **distanza** da un oggetto dà un cerchio.
- Un **fondale** misurato dà la batimetrica corrispondente.

Il **punto nave** è l'incrocio di almeno due luoghi di posizione presi nello stesso momento.

## Due rilevamenti

{{demo:puntonave}}

1. Rilevi con la bussola due punti cospicui, uno dopo l'altro, in fretta.
2. Trasformi i rilevamenti bussola in rilevamenti veri.
3. Da ciascun punto, sulla carta, tracci la retta nel verso **opposto** al rilevamento: se vedi il faro per 040°, il faro vede te per 220°.
4. Dove le rette si incrociano c'è la barca.

{{film:rilv}}

L'incrocio è preciso se le due rette formano un angolo tra **60° e 120°**.
Se sono quasi parallele, un piccolo errore sposta il punto di molto.

Con **tre rilevamenti** le rette quasi mai passano per lo stesso punto: formano un triangolino.
Più è piccolo, più le misure sono buone.
Il punto nave si prende al centro.

## Un solo oggetto

Se si vede un punto cospicuo soltanto, lo si rileva due volte a distanza di tempo.

{{demo:traverso}}

Il caso più comodo è quello dei **45° e 90°**.
Si annota l'ora quando l'oggetto è a 45° dalla prua e poi quando è al traverso.
La strada percorsa tra le due osservazioni è uguale alla distanza dall'oggetto al momento del traverso.

Lo stesso principio vale ogni volta che il secondo rilevamento polare è il doppio del primo: per esempio 30° e 60°.

## Altri modi

- **Rilevamento e distanza** dallo stesso oggetto, se hai un radar o conosci l'altezza del faro.
- **Rilevamento e batimetrica**: una retta e la linea del fondale che leggi sull'ecoscandaglio.
- **Allineamento e rilevamento**: il più preciso, perché l'allineamento non ha errori di bussola.

Gli allineamenti servono anche a controllare la bussola e a tenere una rotta sicura in un passaggio stretto: finché i due oggetti restano uno dietro l'altro, sei sulla linea.


## Scegliere i punti da rilevare

Non tutti i punti cospicui sono buoni per un punto nave.

- **Vicini** più che lontani: un errore di un grado su un punto a 10 miglia sposta la retta di un sesto di miglio.
- **Ben definiti**: un faro, una torre, l'estremità netta di un molo. Una "punta" bassa e arrotondata è difficile da collimare.
- **Ben distanziati in angolo**: due rette che si tagliano tra 60° e 120°.
- **Sicuramente riconosciuti**: un campanile sbagliato dà un punto nave sbagliato con tutta l'aria di essere giusto.

## L'ordine dei rilevamenti

La barca si muove mentre rilevi.
Si rileva **per primo** il punto che cambia rilevamento più lentamente, cioè quello più a proravia o a poppavia, e **per ultimo** quello al traverso, che cambia più in fretta.
L'ora del punto nave è quella dell'ultimo rilevamento.

## La linea di sicurezza

Un modo semplice di evitare un pericolo senza fare il punto nave è la **linea di sicurezza**.

1. Sulla carta tracci una retta che passa per un punto cospicuo e lascia il pericolo da una parte.
2. Ne misuri il rilevamento: per esempio, "faro per 040°".
3. Navigando, controlli che il rilevamento del faro resti maggiore, o minore, di quel valore.

Finché il faro resta "a destra" della linea, sei dalla parte sicura.
È un metodo usato da secoli, e funziona con una semplice bussola da rilevamento.

## Il punto con il radar o con l'ecoscandaglio

- Il **radar** dà distanza e rilevamento di una punta o di un'isola: un punto nave con un solo oggetto.
- L'**ecoscandaglio** conferma: se la carta dice che sei sull'isobata dei 20 metri e l'ecoscandaglio legge 45, qualcosa non torna.

Q: Devi rilevare due punti cospicui per un punto nave. Quale rilevi per ultimo?
+ Quello più vicino al traverso, perché il suo rilevamento cambia più in fretta
- Quello più lontano
- Quello più a proravia
= Si rileva per ultimo l'oggetto il cui rilevamento varia di più, e l'ora del punto è quella dell'ultimo rilevamento.

Q: Un solo rilevamento di un faro ti dice che la barca si trova:
+ su una retta che passa per il faro
- in un punto preciso
- su un cerchio intorno al faro
= Un rilevamento è un luogo di posizione. Per avere un punto ne servono due che si incrociano.

Q: Per avere un punto nave preciso con due rilevamenti, è meglio che l'angolo tra le due rette sia:
+ vicino a 90°
- minore di 20°
- vicino a 180°
= Rette che si tagliano quasi ad angolo retto danno un incrocio netto. Rette quasi parallele amplificano gli errori.

Q: Rilevi un faro a 45° dalla prua alle 10:00 e al traverso alle 10:20, navigando a 6 nodi. A che distanza dal faro ti trovi alle 10:20?
+ 2 miglia
- 6 miglia
- 3 miglia
= In 20 minuti a 6 nodi percorri 2 miglia, e con il metodo dei 45° e 90° la strada percorsa è uguale alla distanza al traverso.

Q: Con tre rilevamenti ottieni un piccolo triangolo. Dove prendi il punto nave?
+ Al centro del triangolo
- Nel vertice più vicino alla costa
- Fuori dal triangolo
= Il triangolo nasce dai piccoli errori di misura. Se è grande, i rilevamenti vanno rifatti.

=== strumenti-elettronici | Strumenti elettronici
L'elettronica ha reso la navigazione più semplice e più sicura.
Non ha tolto al comandante il dovere di sapere dov'è anche quando lo schermo è spento.


{{fig:strumenti}}

## Il GPS

Il ricevitore GPS calcola la posizione misurando la distanza da almeno quattro satelliti.
La precisione è di pochi metri.

Ti dà:

- la **posizione**, in latitudine e longitudine;
- la **rotta sul fondo** e la **velocità sul fondo**, cioè come ti stai muovendo davvero, corrente e scarroccio compresi;
- la direzione e la distanza di un **waypoint**, un punto di cui hai memorizzato le coordinate;
- l'errore laterale rispetto alla rotta programmata;
- il tasto **MOB**, che memorizza il punto in cui è caduta una persona.

Le coordinate del GPS sono riferite al sistema **WGS 84**.
Se la carta di carta usa un sistema diverso, riporta in un riquadro la correzione da applicare.


{{demo:plotter}}

## Il plotter cartografico

Mostra la posizione su una carta elettronica.
È comodissimo e ha tre trappole.

- Con lo **zoom ridotto** scogli e secche scompaiono dallo schermo.
- La carta può essere **vecchia** o imprecisa in una zona poco frequentata.
- Una rotta tracciata tra due waypoint può **passare sopra la terra**: il plotter non lo impedisce.

## L'ecoscandaglio

Misura la profondità con un impulso sonoro che rimbalza sul fondo.
Indica il fondale sotto il sensore, che sta più in basso della linea di galleggiamento e più in alto della chiglia: bisogna sapere quale dei due valori mostra.
Confrontato con la carta aiuta a confermare la posizione.

## Il solcometro

Misura la velocità rispetto all'acqua.
La differenza tra questa e la velocità sul fondo del GPS è l'effetto della corrente.

## Il radar

Emette impulsi radio e mostra gli echi di ciò che li riflette: coste, navi, boe.
Vede di notte e nella nebbia.
Misura la direzione e la distanza di ogni eco.

Una barca piccola in vetroresina o in legno riflette male.
Per essere vista si issa un **riflettore radar**, più in alto possibile.

## L'AIS

L'AIS è un sistema con cui le navi si scambiano via radio la propria identità, posizione, rotta e velocità.
Su uno schermo vedi le navi intorno a te con nome e direzione, anche dietro un promontorio.
Le navi commerciali sono obbligate ad averlo, le barche da diporto no: non vedere bersagli non vuol dire che il mare sia vuoto.

## La regola

Ogni strumento può guastarsi, e tutti dipendono dalla batteria.

- Sulla carta di carta si segna la posizione a intervalli regolari.
- Si confronta ciò che dice lo schermo con ciò che si vede fuori.
- Si tiene a bordo ciò che serve per navigare senza corrente: carta, bussola, squadrette, compasso.


## I limiti di ogni strumento

| Strumento | Che cosa può sbagliare |
| --- | --- |
| GPS | Disturbi, antenna coperta, posizione riferita a un datum diverso dalla carta |
| Plotter | Carte vecchie, dettagli nascosti dallo zoom, rotte che attraversano la terra |
| Ecoscandaglio | Letture false in acque basse e con bolle, sensore sporco |
| Solcometro | Elichetta bloccata da alghe: segna zero o troppo poco |
| Radar | Barche piccole e boe non riflettono; dietro un'isola non vede |
| AIS | Mostra solo chi lo ha e lo tiene acceso |

## Il GPS e la carta di carta

Ogni tanto si segna sulla carta di carta la posizione del GPS, con l'ora.
Se il GPS si spegne si riparte da lì con la stima.
E se il punto GPS, sulla carta, cade sulla terraferma mentre tu sei in mare, il problema è il datum della carta o il GPS stesso: meglio saperlo prima di entrare in un passaggio stretto.

## L'AIS, in pratica

Un ricevitore AIS mostra sul plotter le navi intorno, con una linea che indica la loro rotta.
Per ciascuna si possono leggere il **CPA**, la distanza minima a cui passerà, e il **TCPA**, il tempo che manca a quel momento.
Un CPA di 0,1 miglia tra 8 minuti con un portacontainer vuol dire: manovra adesso.

## Gli allarmi

I buoni strumenti hanno allarmi da impostare prima di partire.

- **Allarme di fondale basso**: suona sotto una profondità scelta.
- **Allarme di ancoraggio**: suona se la barca esce da un cerchio.
- **Allarme di fuori rotta**: suona se ti allontani troppo dalla rotta programmata.
- **Allarme AIS**: suona se un'altra nave avrà un CPA troppo piccolo.

Un allarme impostato male, che suona sempre, finisce per essere ignorato.

Q: Sul plotter, per una nave AIS leggi CPA 0,1 M e TCPA 8 minuti. Che cosa significa?
+ Tra 8 minuti passerà ad appena un decimo di miglio da te: devi valutare subito una manovra
- È a 8 miglia di distanza
- Sta andando a 8 nodi
= CPA è la distanza minima prevista, TCPA il tempo per arrivarci.

Q: La velocità indicata dal GPS è:
+ la velocità rispetto al fondo
- la velocità rispetto all'acqua
- la velocità del vento
= Il GPS misura lo spostamento reale sulla superficie terrestre. La velocità rispetto all'acqua la dà il solcometro.

Q: A che cosa serve il riflettore radar?
+ A rendere la propria barca più visibile ai radar delle altre navi
- A migliorare la ricezione del GPS
- A illuminare la coperta
= Le piccole unità riflettono poco gli impulsi radar: il riflettore rimanda un'eco più forte.

Q: Un waypoint è:
+ un punto di coordinate note memorizzato nel GPS
- la posizione attuale della barca
- un punto in cui la bussola non funziona
= Il GPS indica rotta e distanza per raggiungerlo.

=== pubblicazioni | Le pubblicazioni nautiche
La carta mostra dove sono le cose.
Per sapere come sono fatte, quando funzionano e che cosa aspettarsi servono i libri che la accompagnano.
In Italia li pubblica l'Istituto Idrografico della Marina.

## Il Portolano

Il **Portolano** descrive la costa a parole, tratto per tratto, come farebbe un pilota del posto.

- L'aspetto della costa vista dal mare e i punti che si riconoscono.
- I pericoli: scogli, secche, relitti, correnti.
- I porti e gli approdi: come si entra, i fondali, i servizi, le norme locali.
- Gli ancoraggi, con i venti da cui sono riparati.
- I venti e il tempo tipici della zona.

È il libro che si legge prima di andare in un posto nuovo.


{{fig:elencofari}}

## L'Elenco dei fari

L'**Elenco dei fari e segnali da nebbia** descrive tutte le luci: posizione, caratteristica, altezza, portata, settori e aspetto di giorno.
Lo trovi spiegato nel capitolo sui [fari](@fari).


{{demo:pubblicazioni}}

## Le altre

| Pubblicazione | Che cosa contiene |
| --- | --- |
| **Avvisi ai naviganti** | Le correzioni periodiche a carte e pubblicazioni, e i pericoli temporanei |
| **Radioservizi per la navigazione** | Stazioni costiere, frequenze, orari dei bollettini, servizi di soccorso |
| **Carta n. 1111** | Tutti i simboli e le abbreviazioni usati sulle carte |
| **Tavole di marea** | Ore e altezze delle maree nei porti principali |
| **Catalogo delle carte** | L'elenco delle carte e delle pubblicazioni disponibili |

## I documenti da usare insieme

Per preparare una navigazione si aprono, nell'ordine:

1. la **carta**, per vedere la strada e misurare rotte e distanze;
2. il **Portolano**, per sapere com'è il posto;
3. l'**Elenco dei fari**, se si arriva o si naviga di notte;
4. il **bollettino**, per decidere se partire.


## Esempio: preparare una gita a un'isola

Vuoi andare in un'isola che non conosci, con approdo in una piccola cala.

1. **Carta costiera**: tracci la rotta, misuri la distanza, guardi i pericoli lungo la strada.
2. **Piano nautico della cala**, se c'è: fondali, scogli, punti di ancoraggio.
3. **Portolano**: com'è la cala, da quali venti ripara, che fondo ha, se ci sono divieti o boe.
4. **Elenco dei fari**, se rientri dopo il tramonto: le luci che vedrai e come riconoscerle.
5. **Ordinanze** della Capitaneria competente e, se c'è un'area protetta, il suo regolamento.
6. **Bollettino** la mattina stessa.

## Le pubblicazioni sugli strumenti

Molte informazioni sono ormai anche elettroniche: guide alle cale con fotografie, aggiornamenti delle carte, avvisi in rete.
Le pubblicazioni ufficiali restano il riferimento: quando una guida privata e il portolano non sono d'accordo, si crede al portolano e agli avvisi ai naviganti più recenti.

## Gli avvisi ai naviganti in pratica

Gli avvisi hanno tre forme.

- **Fascicoli periodici** dell'Istituto Idrografico, con le correzioni da riportare sulle carte.
- **Avvisi urgenti** trasmessi via radio dalle stazioni costiere, introdotti dalla parola SÉCURITÉ.
- **Ordinanze temporanee** delle Capitanerie: una regata, lavori in porto, un'esercitazione.

Q: Una guida turistica alle cale e il Portolano danno indicazioni diverse sull'ancoraggio in una baia. A chi credi?
+ Al Portolano, controllando anche gli avvisi ai naviganti più recenti
- Alla guida, perché è più recente
- A nessuno dei due
= Le pubblicazioni ufficiali, tenute aggiornate con gli avvisi, sono il riferimento.

Q: Su quale pubblicazione trovi la descrizione di un porto, dei suoi fondali e dei pericoli nelle vicinanze?
+ Sul Portolano
- Sull'Elenco dei fari
- Sulle Tavole di marea
= Il Portolano descrive coste, porti, ancoraggi e pericoli.

Q: Gli Avvisi ai naviganti servono a:
+ tenere aggiornate carte e pubblicazioni e segnalare pericoli temporanei
- prevedere il tempo
- elencare le patenti rilasciate
= Riportano le variazioni: un fanale spento, un nuovo relitto, una zona interdetta.

Q: Dove sono raccolti i simboli usati sulle carte nautiche?
+ Nella carta n. 1111
- Nel Portolano
- Nel Codice della nautica
= La pubblicazione n. 1111 dell'Istituto Idrografico contiene simboli, abbreviazioni e termini delle carte.
