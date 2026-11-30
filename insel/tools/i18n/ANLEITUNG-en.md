# Translating the game “Annexe Junglinster” from German into English

The game is a 3D school-life game for teenagers (12–16) at the Annexe Junglinster, a school in Luxembourg
(voie de préparation: pupils who find school hard, many with reading difficulties). It contains the story
(chapters), everyday conversations, mini-games, the skills course “REAL TALK” (social-emotional learning:
feelings, anger, stress, friendship, saying no, online life …) and a teacher view.

Every German text of the source code has been extracted. You translate one part.

## Input and output

- Input: `/home/user/isa-app/tmp/i18n/quelle-NN.json` — an array of entries
  `{ "i": number, "de": "German text", "ort": "file:line", "code": "the source line (only for short texts)" }`.
- Output: `/home/user/isa-app/tmp/i18n/en-NN.json` — ONE JSON object `{ "i": "English text", … }` with an entry for
  EVERY `i` of the input (as a string key). Valid JSON, UTF-8. Work in batches of about 150 entries, key every
  translation by its own `i` (never by position), then merge them with a small node script into `en-NN.json`.
- Put ALL scratch and batch files in your own folder `/home/user/isa-app/tmp/i18n/p/en-NN/` (other translators
  work at the same time; never write scratch files directly into `/tmp/i18n/` or `/tmp/i18n/p/`).
- Check your result: `cd /home/user/isa-app/insel && node tools/i18n/pruefe.mjs ../tmp/i18n/quelle-NN.json ../tmp/i18n/en-NN.json`
  It must say “… in Ordnung” with 0 errors. Fix every error it reports and run it again.

## The texts are pieces of program code — keep the code intact

- Many texts are **fragments** that the program glues together, e.g. `'Etappe ' + n + ' von ' + max`.
  Translate the fragment so the glued result reads well (`'Stage '`, `' of '`). Look at `code` to see how it is used.
- **Leading and trailing spaces must stay exactly the same** (a fragment `' von '` becomes `' of '`, not `'of'`).
- **HTML stays exactly the same**: tags, attribute names and attribute values (`class="kr-btn haupt"`,
  `data-w="weiter"`, `style=…`). Only the visible words between the tags change. Exception: the values of
  `title`, `aria-label`, `placeholder` and `alt` are visible to people — translate those.
- Keep `${…}` placeholders, `{n}` `{x}` `{s}` `{w}` `{hl}` `{name}` style placeholders (each exactly once, placed where
  English word order needs it), `___` and `◻` gaps, `\n` line breaks, emojis, arrows (➜ → ▶), symbols (✓ ✗ · …) and numbers.
- **Never translate identifiers**: if a text is clearly a key, id, CSS class, file name, event name, code word or
  storage key (e.g. `tankVoll`, `j:ordre`, `kr-btn`, `TEST-FR1`), return it **unchanged**.
- **Names stay**: people (Noah, Lina, Mme Laurent, Herr Becker → Mr Becker, Frau Sommer → Ms Sommer), places
  (Junglinster, Esch, Mersch), “Annexe”, “REAL TALK”, codes like `TANK-6`. Luxembourg school words stay French:
  7e / 7P1, CDI, Lycée, Mme / M. may become Ms / Mr.
- **Text that is already French** (French exercises of the French course: “Quelle heure est-il ?”) stays unchanged.
  German glosses next to French words (e.g. “avant = davor”) become English glosses (“avant = before”).
- **German language-learning material** stays German: if a text is a German grammar/vocabulary exercise or a German
  word the pupil must learn, keep that part German.
- Single words shown as answer chips or emotion labels (gereizt, traurig, ja, nein, oft …) → short English labels
  (irritated, sad, yes, no, often …), same capitalisation style. Pieces that start with ". " continue a sentence
  after a glued name or number — keep the leading ". ".

## Style

- Natural, simple, current English (British spelling: colour, mum, maths, mobile/phone) as spoken by teenagers —
  short sentences, easy words (many readers struggle). Dialogue between teens is casual and believable
  (“Did you see that?”, “Same.”, “Forget it.”), never cringe, no slang overload, no insults stronger than the German.
- Address the player as “you”. Texts for the teacher (Lehrer-Ansicht, Resümee) are neutral and clear.
- Quotes: German „…“ → “…”; keep the typographic apostrophe ’.
- Keep the length similar to the German (buttons and small labels must stay short).
- Gender: German forms like “Freund*in”, “Lehrer:in” → neutral English (friend, teacher, they).

## Glossary (use consistently)

| German | English |
|---|---|
| Jetons | tokens |
| Garderobe | wardrobe |
| Shop | shop |
| Mission | mission |
| Resümee | summary |
| Lehrperson / Lehrer-Ansicht | teacher / teacher view |
| Kapitel | chapter |
| Spielstand | save (progress) |
| Stunde (Unterrichtsstunde) | lesson; Klassenstunde = form time |
| Tank (Gefühls-Tank) / Tank-Check | tank / tank check |
| Tankstelle (echte / Fake-) | filling station (real / fake) |
| Akku | battery |
| Steuerpult | control panel |
| Ampel | traffic light (Ampelplan = traffic-light plan) |
| Wenn-dann(-Plan) | if-then plan |
| Klassenchat | class chat |
| Journal | journal |
| Skill(s) | skill(s) |
| Stärke(n) | strength(s) |
| Gefühl(e) | feeling(s) / emotion(s) |
| Wut / Deckel (Wut ist der Deckel) | anger / lid |
| Giftwörter | poison words |
| Spur(en) (story traces) | clue(s) |
| Hof | schoolyard |
| Kantine | canteen |
| Jugendhaus | youth club |
| Turnhalle | gym |
| Pause | break (Mittagspause = lunch break) |
| Heft | booklet / notebook |
| Blatt / Arbeitsblatt | sheet / worksheet |
| Probe-Test / Test blanc | practice test |
| Code eingeben | enter a code |
| Weiter / Zurück / Prüfen / Fertig | Next / Back / Check / Done |
| Tipp (Hinweis) | tip; „Tipp …“ as an instruction (tap) = “Tap …” |
| tippen (auf dem Bildschirm) | tap |

## Problems you cannot solve in the text

Some fragments cannot work in English (German word order, German plural endings glued on by the code, a fragment
whose partner piece is not in your file). Translate as well as you can, and write each such case as one line into
`/home/user/isa-app/tmp/i18n/hinweise-en-NN.txt`: `i | file:line | what goes wrong | what the code should do`.
Do not change any code yourself.

When you are done, reply with one line: how many entries, and that `pruefe.mjs` reports 0 errors.
