# Translating the game “Annexe Junglinster” from German into French

The game is a 3D school-life game for teenagers (12–16) at the Annexe Junglinster, a school in Luxembourg
(voie de préparation: pupils who find school hard, many with reading difficulties). It contains the story
(chapters), everyday conversations, mini-games, the skills course “REAL TALK” (social-emotional learning:
feelings, anger, stress, friendship, saying no, online life …) and a teacher view.

Every German text of the source code has been extracted. You translate one part.

## Input and output

- Input: `/home/user/isa-app/tmp/i18n/quelle-NN.json` — an array of entries
  `{ "i": number, "de": "German text", "ort": "file:line", "code": "the source line (only for short texts)" }`.
- Output: `/home/user/isa-app/tmp/i18n/fr-NN.json` — ONE JSON object `{ "i": "French text", … }` with an entry for
  EVERY `i` of the input (as a string key). Valid JSON, UTF-8. Write it in several steps if it is long
  (e.g. one file per 150 entries `fr-NN-a.json`, `fr-NN-b.json` …, then merge them with a small node script into `fr-NN.json`).
- Check your result: `cd /home/user/isa-app/insel && node tools/i18n/pruefe.mjs ../tmp/i18n/quelle-NN.json ../tmp/i18n/fr-NN.json`
  It must say “… in Ordnung” with 0 errors. Fix every error it reports and run it again.

## The texts are pieces of program code — keep the code intact

- Many texts are **fragments** that the program glues together, e.g. `'Etappe ' + n + ' von ' + max`.
  Translate the fragment so the glued result reads well (`'Étape '`, `' sur '`). Look at `code` to see how it is used.
- **Leading and trailing spaces must stay exactly the same** (a fragment `' von '` becomes `' sur '`, not `'sur'`).
- **HTML stays exactly the same**: tags, attribute names and attribute values (`class="kr-btn haupt"`,
  `data-w="weiter"`, `style=…`). Only the visible words between the tags change. Exception: the values of
  `title`, `aria-label`, `placeholder` and `alt` are visible to people — translate those.
- Keep `${…}` placeholders, `___` and `◻` gaps, `\n` line breaks, emojis, arrows (➜ → ▶), symbols (✓ ✗ · …) and numbers.
- **Never translate identifiers**: if a text is clearly a key, id, CSS class, file name, event name, code word or
  storage key (e.g. `tankVoll`, `j:ordre`, `kr-btn`, `TEST-FR1`), return it **unchanged**.
- **Names stay**: people (Noah, Lina, Mme Laurent, Herr Becker → M. Becker), places (Junglinster, Esch, Mersch),
  “Annexe”, “REAL TALK”, codes like `TANK-6`.
- **Text that is already French** (e.g. French exercises of the French course: “Quelle heure est-il ?”) stays unchanged.
- **German language-learning material** stays German: if a text is a German grammar/vocabulary exercise or a German
  word the pupil must learn (e.g. “Wie heißt *Montag* auf Französisch?” keeps “Montag”), keep that part German.

## Style

- Natural, simple, current French as spoken by teenagers in Luxembourg/France — short sentences, easy words
  (many readers struggle). Dialogue between teens is casual and believable (“T’as vu ?”, “Grave.”, “Laisse tomber.”),
  never cringe, no slang overload, no insults stronger than the German.
- The player is addressed with **tu**; several people with **vous**. Adults in the story say “tu” to pupils, pupils say
  “vous” to teachers (“Madame”, “Monsieur”).
- Texts for the teacher (Lehrer-Ansicht, Resümee) are neutral and clear.
- French typography: « … » for German „…“ quotes (keep the source’s quote style if it uses “…” or ‚…‘);
  use the typographic apostrophe ’ as in the source; a normal space before ? ! : ; is fine.
- Keep the length similar to the German (buttons and small labels must stay short).
- Gender: German forms like “Freund*in”, “Lehrer:in” → use simple French (“ami·e” or a neutral wording).

## Glossary (use consistently)

| German | French |
|---|---|
| Jetons | jetons |
| Garderobe | vestiaire |
| Shop | boutique |
| Mission | mission |
| Resümee | bilan |
| Lehrperson / Lehrer-Ansicht | enseignant·e / vue enseignant |
| Kapitel | chapitre |
| Spielstand | partie (sauvegarde) |
| Stunde (Unterrichtsstunde) | cours / heure de cours; Klassenstunde = heure de classe |
| Tank (Gefühls-Tank) / Tank-Check | réservoir / check-réservoir |
| Akku | batterie |
| Steuerpult | tableau de bord |
| Ampel | feu tricolore (Ampelplan = plan feu tricolore) |
| Wenn-dann(-Plan) | plan si-alors |
| Klassenchat | chat de classe |
| Journal | journal |
| Skill(s) | compétence(s) (in titles “Skill” may stay “Skill”) |
| Stärke(n) | force(s) / point(s) fort(s) |
| Gefühl(e) | émotion(s) / sentiment(s) |
| Wut / Deckel (Wut ist der Deckel) | colère / couvercle |
| Spur(en) (story traces) | trace(s) |
| Hof | cour |
| Kantine | cantine |
| CDI | CDI |
| Jugendhaus | maison des jeunes |
| Turnhalle | gymnase |
| Pause | récré (Mittagspause = pause de midi) |
| Heft | cahier |
| Blatt / Arbeitsblatt | fiche |
| Probe-Test / Test blanc | test blanc |
| Code eingeben | entrer un code |
| Weiter / Zurück / Prüfen / Fertig | Continuer / Retour / Vérifier / Terminé |
| Tipp (Hinweis) | astuce; „Tipp …“ as an instruction (tap) = « Touche … » |
| tippen (auf dem Bildschirm) | toucher |
| Mme / Herr X / Frau X | Mme / M. X / Mme X |

## Problems you cannot solve in the text

Some fragments cannot work in French (German word order, German plural endings glued on by the code such as
`'Spur' + (n > 1 ? 'en' : '')`, a fragment whose partner piece is not in your file). Translate as well as you can,
and write each such case as one line into `/home/user/isa-app/tmp/i18n/hinweise-NN.txt`:
`i | file:line | what goes wrong | what the code should do`. Do not change any code yourself.

When you are done, reply with one line: how many entries, and that `pruefe.mjs` reports 0 errors.
