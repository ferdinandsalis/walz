# Unterstützen: die Gestaltung der Spendenseite

Ergänzt `2026-11-29-unterstuetzen-design.md` (Inhalt, Sanity, Spendenweg). Hier
geht es nur darum, wie die Seite aussieht und gebaut wird.

## Warum

Die erste Fassung von /unterstuetzen hat alles Nötige, liest sich aber wie ein
Formular: Die Bitte steht unter drei Absätzen, die Stipendienzahl steckt mitten
im Text, die drei Erfahrungsberichte sind große Karten, die Förderer stehen in
Kacheln, und das Spendenkonto ist ein hellblauer Kasten. Wer aus einem
Elternbrief oder Newsletter kommt, soll sofort sehen, worum es geht, und ohne
Suchen spenden können.

## Ziele

- Oben eine Aussage, die man behält: wie viele Jugendliche ein Teilstipendium
  bekamen und dass der Bedarf höher ist.
- Das Spendenkonto steht neben dem Text, nicht darunter, und die IBAN lässt sich
  mit einem Klick kopieren.
- Die Erfahrungsberichte zeigen Gesichter: was aus Walzist:innen wird, auf einen
  Blick, mit einem Zitat.
- Der Dank an die Förderer ist eine ruhige Zeile mit Logos, kein eigener Block.

## Nicht-Ziele

- Keine neuen Inhalte in Sanity, keine Schemaänderung. Alles kommt aus den
  vorhandenen Feldern und aus `bank.ts`.
- Kein Foto als Seitenöffner (Richtung F, siehe unten).

## Anti-Ziele

- Blau als Fläche. Blau ist nur Markierung (Chip „Spendenkonto“, Linie am Zitat,
  Ring um das gewählte Porträt, griechischer Jahrgangsbuchstabe). Entschieden
  (Ferdinand).
- Eine IBAN, die auf schmalen Schirmen überläuft oder umbricht.
- Neue npm-Pakete.

## Rahmen

Designregeln aus `app/styles/app.css`: Markenfarben wie sie sind, nie dunkler;
eine orange Überschrift je Block; Zahlen und Text auf Markenfläche dunkel;
Beschriftung am Ort. Seitenraster mit `PageHead` und `TocRail` wie auf /alumni
und /aufnahme.

## Wege (im Spike verglichen)

- **F: Foto und Zahl.** Foto als Öffner mit dem Titel darauf, eine große „4“,
  Konto als Linie, ein einzelnes Zitat. Stark, aber die Bitte rutscht unter das
  Foto, und die große Zahl wirkt wie eine Statistik.
- **G2: Konto als Band.** Text über die ganze Breite, darunter das Konto als
  breites weißes Band mit großer IBAN und QR-Code. Klar, aber das Konto kommt
  erst nach dem ganzen Text.
- **G1: ausgeglichene Spalten.** Gewählt (Ferdinand). Text links, Konto als
  schmale Karte rechts, Hinweise und QR-Code in einer Zeile darunter. Die Bitte
  und das Konto stehen auf einer Höhe.

## Die Seite (G1)

```
Unterstützen                                          (Seitentitel)

Ehrensache Walz                                       (orange, text-h3)
4 Jugendliche bekamen im Schuljahr 24/25 ein          (Leitsatz, condensed,
Teilstipendium. Der Bedarf ist jedoch viel höher.      mittlere Stärke)

Einleitung (Sanity, Absätze)           ┌ Spendenkonto (blauer Chip) ┐
...                                    │ AT47 1200 0094 3508 9999   │
Unterstütze „Ehrensache Walz“ mit      │ [IBAN kopieren]            │
einer einmaligen oder regelmäßigen     │ Empfänger  …               │
Spende. (fett)                         │ Verwendungszweck …         │
                                       │ Bank …                     │
                                       └────────────────────────────┘
───────────────────────────────────────────────────────────────────
Dauerauftrag, Steuerhinweis, office@walz.at          [QR] Mit der
                                                          Banking-App …

Was aus Walzist:innen wird                            (dunkel, text-h4)
 (o) Tischlerin      (o) Ärztin        (o) Musiker    (Porträts, das gewählte
     Anna α              Ben β             Cleo γ      mit blauem Ring, die
     Matura 2018         Matura 2012       Matura …    anderen grau)
 ▌ „Zitat der gewählten Person …“                     (blaue Linie links)

Der Gedanke                                           (dunkel, text-h4)
 Geschichte (Sanity)

───────────────────────────────────────────────────────────────────
Die Walz ist ein gemeinnütziger Verein …   [BMBF] [Stadt Wien] [OeAD]
```

### Entschieden (im Spike mit Ferdinand)

- Richtung G, Aufbau G1.
- Zwei Spalten erst ab `xl`; darunter steht die Karte unter dem Text. Die Karte
  ist 17rem breit, damit die Textspalte nicht zu schmal wird.
- Der Leitsatz ist kein zweiter Titel: condensed, mittlere Stärke, `text-h5`
  bzw. `md:text-h4`.
- Die IBAN ist `text-h5`, condensed, fett, ohne Umbruch, markierbar.
- Erfahrungsberichte: drei Porträts in einer Reihe, darunter das Zitat der
  gewählten Person. Unter dem Porträt der Erfolg, dann Name mit
  Jahrgangsbuchstabe, dann „Matura {Jahr}“ in einer eigenen Zeile.
- Förderer als Zeile mit Linie darüber, Logos `h-10`, ohne Kacheln.

### Meine Entscheidungen für den Bau (bitte prüfen)

- **Am Handy steht das Konto nach dem Text**, nicht davor. Der erste Entwurf
  wollte die Bankdaten am Handy „vorne“; in G1 kommen zuerst Leitsatz,
  Einleitung und Bitte. Die Einleitung ist zwei kurze Absätze; im Spike steht
  die IBAN bei 390 × 844 px auf Höhe 897 px, also knapp unter dem ersten
  Bildschirm. Der E2E-Test „puts the IBAN first on a
  phone“ prüft Sichtbarkeit, verdeckten QR-Code und dass nichts überläuft; er
  bleibt so und bekommt einen ehrlicheren Namen.
- Der Leitsatz wird aus `scholarships.count`, `schoolYear` und `note` aus
  Sanity gebaut (die Notiz bleibt Agnes’ Text, im Spike war sie fest
  verdrahtet). Ohne Zahl fällt der Leitsatz weg. Er ersetzt den bisherigen
  Stipendiensatz in der Einleitung.
- „IBAN kopieren“ schreibt die IBAN ohne Leerzeichen in die Zwischenablage und
  zeigt zwei Sekunden „Kopiert“. Scheitert das Kopieren (kein Zugriff), bleibt
  der Knopf unverändert; die IBAN ist weiter markierbar.
- Die Porträts sind Knöpfe mit `aria-pressed`; das Zitat darunter ist eine
  `aria-live`-Region. Ohne JavaScript steht das erste Zitat da.
- „Wir danken“ behält eine kleine dunkle Überschrift, weil das
  Inhaltsverzeichnis dorthin springt (im Spike fehlte sie).
- Die Beispiele (`examples`, derzeit leer) bleiben wie gebaut und stehen nach
  der Bitte, damit sie nicht verloren gehen, sobald Agnes Beträge einträgt.
- Bankdaten nur aus `bank.ts`; die GiroCode-Datei bleibt.

### Neuer Text, Vorschlag für Agnes

Bis Agnes zustimmt, sind das Vorschläge; sie stehen so im PR.

- Leitsatz: „{n} Jugendliche bekamen im Schuljahr {Jahr} ein Teilstipendium.“
  (für eins: „Ein:e Jugendliche:r bekam …“), gefolgt von der Notiz aus Sanity.
- Hinweise gekürzt: „Regelmäßig geht es am einfachsten mit einem Dauerauftrag.
  Die Walz ist spendenbegünstigt: Damit deine Spende absetzbar ist, schick uns
  Name und Geburtsdatum an office@walz.at.“ Der Satz „Für Fragen … stehen wir
  gerne zur Verfügung“ fällt weg.
- Bitte gekürzt: „Unterstütze „Ehrensache Walz“ mit einer einmaligen oder
  regelmäßigen Spende.“ („und ermögliche Jugendlichen den Besuch der Walz“
  fällt weg, weil der Leitsatz das schon sagt.)
- QR-Beschriftung: „Mit der Banking-App scannen, alles ist ausgefüllt“.
- Dank gekürzt: „Die Walz ist ein gemeinnütziger Verein und finanziert sich vor
  allem über Schulgeld. Wir danken auch unseren öffentlichen Förderern.“

## Prüfen

- Unit (TDD): Kopierknopf (schreibt die IBAN, zeigt „Kopiert“, setzt zurück,
  bleibt bei Fehler still); Leitsatz (Mehrzahl, Einzahl, ohne Zahl);
  Erfahrungsberichte (drei Porträts, ein Zitat, Wahl wechselt das Zitat).
  Der Test „shows the first three testimonials“ wird ehrlich umgeschrieben: drei
  Porträts, das Zitat der ersten Person, nach Klick das der zweiten.
- E2E wie bisher, ohne „Aufnahme Form“.
- Screenshots bei 390 und 1280 px.

## Dem Bau überlassen

Genaue Abstände, Hover-Zustände, Fallback bei fehlendem Porträtfoto, Aufteilung
in Komponenten.
