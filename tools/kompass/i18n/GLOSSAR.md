# Kompass · Übersetzung DE → FR / EN

Die Hefte werden auf Deutsch gebaut und im Browser übersetzt (siehe `ausgeben()` in `basis.mjs`).
Wörterbuch je Heft: `i18n/<nr>-<name>.fr.json` und `.en.json` mit `{ "deutscher Text": "Übersetzung" }`.

```
KOMPASS_SAMMELN=/tmp/x.json node tools/kompass/ich.mjs /tmp/aus     # alle deutschen Texte sammeln (Schlüssel)
node tools/kompass/i18n/pruefe.mjs 01-ich                              # Platzhalter, fehlende und alte Einträge prüfen
node tools/kompass/ich.mjs                                             # baut DE, FR, EN (FR/EN nur, wenn Wörterbuch da ist)
```

## Regeln für die Übersetzung

- Platzhalter bleiben genau erhalten: `{1}` (Zeichen, Kästchen, Emoji, Zahl) und `<2>…</2>` (fetter oder farbiger Text). Reihenfolge darf sich ändern, Anzahl nicht.
- Schülerheft: **du** (FR *tu*, EN *you*), kurze Sätze, einfache Wörter (Niveau A2–B1, Jugendliche 12–16 mit Förderbedarf). Keine Jugendsprache.
- Lehrerheft: **Sie** (FR *vous*), knapp und konkret.
- Länge: höchstens so lang wie das Deutsche, lieber kürzer. Die Seiten sind voll.
- Namen bleiben (Malik, Noah, Aylin …). Luxemburger Bezüge bleiben (SePAS, 116 111, BEE SECURE).
- FR: Leerzeichen vor `? ! : ;` als normales Leerzeichen schreiben, Anführungszeichen « … ». Der Bau macht daraus automatisch geschützte Leerzeichen.
- EN: britisches oder neutrales Englisch, Anführungszeichen “ … ”.

## Feste Begriffe

| Deutsch | Français | English |
|---|---|---|
| Kompass (Kurs) | Boussole | Compass |
| Heft | cahier | booklet |
| Lehrerheft | Cahier de l’enseignant | Teacher’s booklet |
| Material | Matériel | Materials |
| Kapitel | chapitre | chapter |
| Doppelstunde | double leçon | double lesson |
| Übung 1.2 | Exercice 1.2 | Activity 1.2 |
| Kapitel-Check | Bilan du chapitre | Chapter check |
| Kreis ein, was für dich stimmt. | Entoure ce qui est vrai pour toi. | Circle what is true for you. |
| stimmt · ein bisschen · nicht | oui · un peu · non | true · a bit · not true |
| Gut zu wissen. | Bon à savoir. | Good to know. |
| Deine Vorhersage: | Ta prédiction : | Your prediction: |
| Darum geht’s | De quoi il s’agit | What it’s about |
| Das machst du heute | Aujourd’hui, tu vas… | What you’ll do today |
| Die große Frage | La grande question | The big question |
| Du entscheidest, was du anderen zeigst. | Tu décides ce que tu montres aux autres. | You decide what you show others. |
| allein · zu zweit · Gruppe · Raum · Klasse · zeichnen | seul · à deux · groupe · espace · classe · dessiner | alone · in pairs · group · room · class · draw |
| Min | min | min |
| Ideen: | Idées : | Ideas: |
| Bedürfnis / Gefühl | besoin / émotion | need / feeling |
| Körper · Sicherheit · Miteinander · Ich selbst · Freude | Corps · Sécurité · Ensemble · Moi-même · Joie | Body · Safety · Together · Myself · Joy |
| Energieräuber · Kraftquelle | voleur d’énergie · source de force | energy thief · source of strength |
| Stärke · Stärken-Ausweis | force · carte de mes forces | strength · strengths ID card |
| Werte · Werte-Auktion · Werte-Diamant | valeurs · vente aux enchères des valeurs · diamant des valeurs | values · values auction · values diamond |
| Taler | thalers | thalers |
| Eher laut · eher leise | plutôt animé · plutôt calme | more outgoing · more quiet |
| Dilemma-Ecken · Wechsel-Frage | coins du dilemme · question bascule | dilemma corners · switch question |
| Ziel-Ticket | Ticket objectif | Goal ticket |
| Wenn … dann … | Si … alors … | If … then … |
| Lernkarte | carte d’apprentissage | learning card |
| Eisberg | iceberg | iceberg |
| Gefühle-Würfel | dé des émotions | feelings dice |
| Turm-Challenge · Boxenstopp · Spielbericht | défi de la tour · arrêt au stand · rapport de match | tower challenge · pit stop · match report |
| Lernkurve · Plateau · Durchbruch | courbe d’apprentissage · plateau · déclic | learning curve · plateau · breakthrough |
| Trainingsplan | plan d’entraînement | training plan |
| SePAS | SePAS | SePAS (school psycho-social service) |

Die 24 Stärken (VIA): Neugier *Curiosité / Curiosity*, Kreativität *Créativité / Creativity*, Lernfreude *Amour d’apprendre / Love of learning*, Nachdenken *Réflexion / Judgement*, Guter Rat *Sagesse / Perspective*, Mut *Courage / Bravery*, Ausdauer *Persévérance / Perseverance*, Ehrlichkeit *Honnêteté / Honesty*, Energie *Énergie / Zest*, Freundschaft *Amitié / Love*, Freundlichkeit *Gentillesse / Kindness*, Gespür für andere *Intelligence sociale / Social intelligence*, Teamgeist *Esprit d’équipe / Teamwork*, Fairness *Équité / Fairness*, Führen *Leadership / Leadership*, Verzeihen *Pardon / Forgiveness*, Bescheidenheit *Modestie / Humility*, Vorsicht *Prudence / Prudence*, Selbstkontrolle *Maîtrise de soi / Self-control*, Sinn für Schönes *Sens du beau / Appreciation of beauty*, Dankbarkeit *Gratitude / Gratitude*, Hoffnung *Espoir / Hope*, Humor *Humour / Humour*, Halt im Glauben *Spiritualité / Spirituality*.
