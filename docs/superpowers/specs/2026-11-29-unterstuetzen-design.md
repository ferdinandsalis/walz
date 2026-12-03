# Unterstützen: eine Seite zum Spenden

## Warum

Die Walz braucht Geld. Spenden sollen vor allem von zwei Gruppen kommen: von
ehemaligen Walzist:innen und von engagierten, gut situierten Eltern. Heute steht
der Spendenaufruf „Ehrensache Walz“ oben auf /alumni. Eltern aktueller
Schüler:innen suchen dort aber nicht, und auf /alumni kommen die Ehemaligen erst
nach rund 1400 px Text vor. Daneben gibt es /unterstuetzende
(„Unterstützer:innen“): einen Absatz Dank und drei Förderer-Logos.

## Ziele

- Eine Seite **/unterstuetzen** („Unterstützen“) im Hauptmenü, auf die man
  Eltern und Ehemalige direkt schicken kann (Newsletter, Elternbrief).
- Wer auf der Seite landet, versteht schnell, was eine Spende bewirkt, und kann
  sofort spenden: QR-Code mit der Banking-App scannen oder IBAN abschreiben.
- Agnes pflegt Texte und Zahlen der Seite selbst in Sanity.
- /alumni handelt von den Ehemaligen (Jahrgänge) und endet mit einem klaren
  Aufruf, der zu /unterstuetzen führt.

## Nicht-Ziele

- Keine Online-Zahlung (Karte, EPS, Stripe): Das braucht ein Konto bei einem
  Zahlungsanbieter im Namen der Schule und kostet Gebühren. Entschieden: nein.
- Kein Formular für Spendenzusagen und keine Erfassung von Geburtsdaten auf der
  Website. Die Daten für die steuerliche Absetzbarkeit gehen weiter per Mail an
  office@walz.at.
- Keine neuen Texte erfinden: Bestehender Text zieht um, neue Zahlen und Sätze
  kommen von Agnes.

## Anti-Ziele

- Die Seite darf nicht wie eine Bettelseite wirken oder Druck machen. Ton wie
  der Rest der Seite, in der Du-Form.
- Kein neues npm-Paket ohne Prüfung und Ferdinands OK (siehe unten: es braucht
  keines).
- Falsche Bankdaten im QR-Code wären der schlimmste Fehler. Der Code wird vor
  dem Commit dekodiert und gegen die IBAN geprüft.

## Vorgehen (entschieden)

### Spendenweg: Überweisung, leicht gemacht

Gewählt aus drei Wegen (Überweisung leicht machen / Online-Zahlung /
Zusageformular): **Überweisung mit GiroCode**.

- GiroCode (EPC-QR, Version 002) mit Empfänger „W@lz Wiener Lernzentrum“, IBAN
  AT47 1200 0094 3508 9999, Verwendungszweck „Ehrensache Walz“. **Ohne Betrag**:
  Die Banking-App öffnet sich ausgefüllt, der Betrag wird dort eingetippt. Ohne
  BIC (in Version 002 innerhalb des EWR erlaubt), damit kein falscher BIC drin
  steht.
- Einmal mit `qrencode` erzeugt (lokal installiert, so wie für die Flyer) und
  als SVG im Repo eingecheckt, mit `--svg-path`. Kein npm-Paket. Das Skript bzw.
  der genaue Befehl samt Nutzlast steht als Kommentar neben der Datei, damit man
  den Code bei einer Kontoänderung neu erzeugen kann.
- Daneben IBAN, Empfänger und Verwendungszweck als Text zum Kopieren, und der
  Hinweis, dass ein Dauerauftrag hilft.
- Ein QR-Code mit vorgegebenem Betrag oder mehreren Beträgen zur Auswahl wurde
  verworfen: Das braucht eine QR-Bibliothek.

### Wo Texte und Zahlen leben: Sanity

Gewählt aus zwei Wegen (im Code / in Sanity): **ein Sanity-Singleton**, so wie
`curriculum`. Grund: Die Seite lebt von aktuellen Zahlen (Stipendien dieses
Jahres, Kosten eines Monats), und die kennt Agnes. Auf /alumni steht heute noch
„Schuljahr 24/25“, weil der Text im Code steckt.

Bankdaten, QR-Code und der Steuerhinweis bleiben im Code: Sie gehören zusammen
und ändern sich selten.

### Eine Seite statt zwei

/unterstuetzende und der Spendenteil von /alumni werden zu **/unterstuetzen**
zusammengelegt. /unterstuetzende leitet dauerhaft (301) auf /unterstuetzen um.
Ferdinand hat diese Umleitung ausdrücklich freigegeben.

## Die Seite /unterstuetzen

```
Unterstützen                                    (grauer Seitentitel)
Ehrensache Walz                                 (Überschrift)
  Ein, zwei Sätze: was eine Spende möglich macht         [Sanity]
  Beispiele: „765 € – ein Monat Walz für …“             [Sanity]
  Stipendien in diesem Schuljahr: Zahl + Satz            [Sanity]
  [QR]  Empfänger · IBAN · Verwendungszweck              [Code]
        „Oder als Dauerauftrag“, Steuerhinweis, office@  [Code]
Was aus Walzist:innen wird
  Erfahrungsberichte (Zitat, Jahrgang, was sie wurden)   [Sanity, vorhanden]
Der Gedanke                                               [Sanity]
  Gekürzte Geschichte der Initiative (Vater eines Ex-Walzisten, Eltern und
  Ehemalige tragen sie weiter)
Wir danken                                                [Code]
  Absatz Dank + Logos BMBF, Stadt Wien, OeAD (von /unterstuetzende)
```

- Sektionen mit Inhaltsverzeichnis rechts (`PageHead`, `TocRail`), wie auf
  /alumni.
- Erfahrungsberichte kommen aus dem vorhandenen Typ `testimonial` (Name,
  Jahrgang, Zitat, Erfolg, Foto), in der Reihenfolge aus dem Studio.
- Wer die Seite am Handy liest, kann den QR-Code dort nicht scannen. Am Handy
  stehen deshalb IBAN, Empfänger und Verwendungszweck zum Kopieren vorne, und
  der QR-Code tritt zurück. Wie genau, entscheidet der Bau (siehe unten).
- Designsprache wie in `app.css` festgehalten: keine dunkleren Markentöne,
  Orange sparsam, Zwischenüberschriften dunkel.

### Sanity-Singleton `support`

Felder (deutsche Titel im Studio):

- `intro` (Text): was eine Spende möglich macht.
- `examples` (Liste aus `{ amount: number, text: string }`): „Was deine Spende
  bewirkt“.
- `scholarships` (`{ count: number, schoolYear: string, note: text }`): die
  Stipendien des aktuellen Schuljahres und der Bedarf.
- `story` (Text): „Der Gedanke“, die Geschichte der Initiative.

Eingehängt im Studio wie `curriculum` (eigener Listeneintrag, fixe documentId,
nicht neu anlegbar). Die Seite muss auch rendern, wenn ein Feld leer ist (dann
fehlt der Teil, ohne Lücke).

Der erste Inhalt ist der heutige Text von /alumni. Das Dokument im
Produktions-Dataset legt Ferdinand an oder gibt dafür ausdrücklich frei.

Verteilung des heutigen Textes (Entscheidung des Entwurfs):

- Einleitung und „Ziel“ → `intro` (zusammengeführt, ohne neuen Text).
- „Der Gedanke“ → `story`.
- „Erfolg“ → `scholarships` (4, „24/25“, „Der Bedarf ist jedoch viel höher.“),
  bis Agnes die aktuelle Zahl einträgt.
- Der fette Aufruf („Unterstütze „Ehrensache Walz“ mit einer einmaligen oder
  regelmäßigen Spende …“) → fester Satz im Code über den Bankdaten.
- `examples` startet leer und ist dann unsichtbar, bis Agnes Beträge liefert.

### Live-Gang in einem Schritt

Entschieden (Ferdinand): **ein PR, ein Deploy.** Damit die Seite ab dem ersten
Moment Text hat, wird das Dokument `support` vor dem Merge angelegt:

- Der Inhalt liegt als JSON im Repo (`scripts/support-seed.json`, fixe `_id`
  `support`), erzeugt aus dem heutigen /alumni-Text nach der Verteilung oben.
- Angelegt wird es mit der Sanity-CLI, die schon im Projekt ist:
  `npx sanity documents create scripts/support-seed.json --replace`. Die CLI
  nutzt Ferdinands Sanity-Login; es braucht keinen Token im Repo. Ferdinand
  führt den Befehl aus oder gibt ihn ausdrücklich frei.
- Sanity speichert Dokumente auch, wenn das Schema im Studio noch nicht deployt
  ist. Nach dem Deploy ist es im Studio unter „Unterstützen“ bearbeitbar.
- Reihenfolge: Seed anlegen → prüfen, dass die Seite lokal gegen Produktion den
  Text zeigt → Agnes sieht Screenshots → Merge → Deploy.
- Die Seite rendert trotzdem ohne Dokument (nur Bankdaten, Erfahrungsberichte,
  Dank), damit ein vergessener Seed keinen Fehler wirft.

## /alumni danach

- Der ganze Abschnitt „Ehrensache Walz“ samt Bankdaten zieht um.
- Oben ein kurzer Satz an die Ehemaligen, dann die Jahrgänge („Finde deinen
  Jahrgang“), wie heute als `YearCard`. `YearCard` wird auch auf /aktuelles
  benutzt und bleibt unverändert.
- Am Ende ein Aufruf („Ehrensache Walz: Hilf, dass die Walz für alle offen
  bleibt“ o. Ä.) mit Link zu /unterstuetzen. Der genaue Text kommt von Agnes;
  bis dahin ein Vorschlag im PR.
- Entscheidung des Entwurfs: /alumni behält das Inhaltsverzeichnis mit zwei
  Abschnitten, „Ehemalige Jahrgänge“ (`id="jahrgaenge"`) und „Ehrensache Walz“
  (der Aufruf am Ende, `id="ehrensache"`). So landen alte Links auf
  `/alumni#ehrensache` aus Newslettern und Posts beim Aufruf mit dem Link zur
  neuen Seite, und die Tests in `tests/toc.spec.ts` bleiben gültig, ohne dass
  ein Test wegfällt.

## Navigation und Links

- Hauptmenü: „Unterstützen“ nach „Alumni“. Prüfen, dass sechs Einträge in allen
  Breiten passen (Handy-Menü, Leiste oben, Spalte ab `xl`).
- Footer: „Unterstützende“ wird „Unterstützen“ mit Ziel /unterstuetzen.
- Alle Links im Code auf `/alumni#ehrensache` und `/unterstuetzende` zeigen
  danach auf /unterstuetzen.
- In Sanity-Inhalten (Posts, Texte) nach Links auf `/alumni#ehrensache` und
  `/unterstuetzende` suchen und Ferdinand eine Liste geben. Die Umleitung fängt
  /unterstuetzende auf; `#ehrensache` auf /alumni landet beim Aufruf dort (siehe
  oben).

## Prüfen

- E2E: /unterstuetzen zeigt IBAN, Empfänger, Verwendungszweck und einen QR-Code
  mit sprechendem Alternativtext; /unterstuetzende antwortet mit 301 auf
  /unterstuetzen; das Menü führt hin; /alumni verlinkt hin; bei 390 px läuft
  nichts seitlich hinaus.
- Der QR-Code wird vor dem Commit mit einem kleinen Swift-Skript (CoreImage,
  `CIDetectorTypeQRCode`) dekodiert, und die Nutzlast wird mit den Bankdaten
  verglichen. Ergebnis im PR.
- Nur Tests ohne Mailversand lokal (ohne „Aufnahme Form“).
- Agnes sieht die Seite vor dem Live-Gang als Screenshots (siehe Live-Gang).

## Offen für den Bau

- Wie der QR-Code am Handy zurücktritt (kleiner, unter den Bankdaten oder
  ausgeblendet).
- Ob die Beispiele als Liste, als Karten oder als ein Satz erscheinen.
- Wie viele Erfahrungsberichte (alle oder eine Auswahl).
- Genaue Abstände und Größen innerhalb der Designsprache.
