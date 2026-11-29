// Storyline 7e „@annexe.cam“ (nach der Storyline von Fable) – Kapitel 6 „Die Sprachnachricht“, Januar, eine Woche später.
// Verdecktes Thema: Kommunikation und Grenzen (Ich-Botschaften, Stopp sagen, Einverständnis bei Fotos und Berührung).
// „War nur ein Witz“ und „Ist nur ein Video“ sind derselbe Satz. Ein Nein gilt, auch wenn jemand weiterfilmt.
// Auch Helfen hat eine Grenze: Man fragt, bevor man jemanden anfasst – und bevor man für jemanden handelt.
// Ende (neu, Runde 2 K5/K6): keine zweite Abstimmung. Freitag geht Lucas Video von Mila herum. 👁 zählt mit. Was früh
// gestoppt wird, sehen wenige; was weitergeleitet ist, sehen alle. Samstag kommt es wieder – ein Stopp für dich selbst.
// K6 Runde 1 (Fach + Jugend): Donnerstag durch Milas Augen (statt Rede), „War mein Nein zu leise?“ (statt Würfel und Stein),
// Wort-Schere (statt Ich-Botschaft-Bauplan), „Okay. Lösch ich.“ auf Milas Nein.
import { S6_SAGEN, S6_ABSTAND } from './skills-j1.js';
const pult = (r, c, s) => [-24.25 + r * 2.1, -27.2 + c * 3.4 + s * 0.62, -Math.PI / 2, 'sitzt'];
const KLASSE = { ayla: pult(0, 0, -1), ben: pult(1, 2, 1), chiara: pult(2, 1, -1), yusuf: pult(1, 0, 1), jo: pult(3, 2, -1), lina: pult(3, 0, 1), noah: pult(0, 1, 1), mila: pult(2, 2, 1) };
// Stuhlkreis vorne in der Aula (Mitte −14.5 | −63.4), Lücke im Süden für den Spieler
const AULA = { noah: [-16.18, -64.48, 1.00], mila: [-12.82, -64.48, -1.00], ben: [-12.50, -63.34, -1.60], jo: [-16.50, -63.34, 1.60], ayla: [-16.17, -62.31, 2.15], lina: [-12.83, -62.31, -2.15], chiara: [-13.56, -61.64, -2.65], yusuf: [-15.44, -61.64, 2.65] };
const F = { noah: { id: 'noah', name: 'Noah', farbe: '#3f78b8' }, mila: { id: 'mila', name: 'Mila', farbe: '#2fb8a8' }, ben: { id: 'ben', name: 'Ben', farbe: '#d9a21b' }, jo: { id: 'jo', name: 'Jo', farbe: '#c0392b' },
  ayla: { id: 'ayla', name: 'Ayla', farbe: '#e85d75' }, luca: { id: 'luca', name: 'Luca', farbe: '#7a6fb0' }, rantini: { id: 'rantini', name: 'Mme Rantini', farbe: '#6b7a8f' } };

export const SCHRITTE_N6 = [
  { id: 'k6_morgen', kap: 6, tag: 'Montag', uhr: 7.42, titel: 'Sieben Sekunden', ziel: 'Dario hat Kopfhörer in der Hand.', marker: 'dario',
    start: { teleport: 'busAnkunft' },
    leute: { dario: [-21.5, 41.6, -1.6, 'sitzt'], fahrer: [-11.2, 44.6, -Math.PI / 2] },
    fertig: { reden: 'dario', gespraech: 'n6_dario' } },
  { id: 'k6_skills', kap: 6, tag: 'Montag', uhr: 9.9, neben: 'skills', titel: 'Skills: Wie sag ich’s?', ziel: 'Aula. Herr Kuedes hat ein Ladekabel in der Hand.', marker: 'kaya',
    start: { teleport: 'eingangHof' },
    leute: { kaya: [-14.50, -65.40, 0.00], mesenberg: [-13.54, -65.16, -0.50], ...AULA },
    fertig: { reden: 'kaya', gespraech: 'n6_skills' } },
  { id: 'k6_jo', kap: 6, tag: 'Montag', uhr: 10.0, titel: 'Jo', ziel: 'Jo wirft allein Körbe.', marker: 'jo',
    start: { teleport: 'eingangHof' },
    leute: { jo: [29, 14.5, Math.PI] },
    fertig: { reden: 'jo', gespraech: 'n6_jo' } },
  { id: 'k6_beweis', kap: 6, tag: 'Dienstag', uhr: 12.17, titel: 'Darf ich?', ziel: 'Kantine. Jo sitzt am Tisch. Sein Handy liegt vor ihm.', marker: 'jo',
    start: { teleport: 'kantineTuer' },
    leute: { mila: [10.75, -10.1, Math.PI / 2, 'sitzt'], noah: [10.75, -11.1, Math.PI / 2, 'sitzt'], jo: [16.65, -10.1, Math.PI / 2, 'sitzt'], ben: [16.65, -11.1, Math.PI / 2, 'sitzt'], kremer: [26.8, -9, -Math.PI / 2] },
    fertig: { reden: 'jo', gespraech: 'n6_beweis' } },
  { id: 'k6_hof', kap: 6, tag: 'Mittwoch', uhr: 13.33, ruhig: true, titel: 'Nein', ziel: 'Hof. Luca hält sein Handy hoch. Mila steht vor ihm.', marker: 'mila',
    start: { teleport: 'eingangHof' },
    leute: { mila: [1.2, 18.2, -0.9], luca: [3.2, 19.6, 2.3, 'handy'], kenan: [4.4, 17.0, -1.7] },
    fertig: { reden: 'mila', gespraech: 'n6_luca' } },
  // Donnerstag 7:50 (Jugend-Panel K6 R1: statt Mme Tidderichs Rede): 20 Sekunden durch Milas Augen. Luca hat noch das Video.
  { id: 'k6_rede', kap: 6, tag: 'Donnerstag', uhr: 7.83, ruhig: true, titel: 'Milas Handy', ziel: 'Haltestelle. Mila wartet auf den Bus.', marker: null,
    start: { teleport: 'busAnkunft', gespraech: 'n6_rede' },
    leute: { mila: [-20.8, 41.85, 0, 'sitzt'], fahrer: [-11.2, 44.6, -Math.PI / 2] },
    fertig: { nachStart: true } },
  { id: 'k6_ende', kap: 6, tag: 'Freitag', uhr: 10.0, neben: 'skills', titel: 'Skills: Okay.', ziel: 'Letzte Skills-Stunde der Woche. Aula.', marker: 'kaya',
    start: { teleport: 'eingangHof' },
    leute: { kaya: [-14.50, -65.40, 0.00], ...AULA },
    fertig: { reden: 'kaya', gespraech: 'n6_ende' } },
  { id: 'k6_abstimmung', kap: 6, tag: 'Freitag', uhr: 12.0, ruhig: true, titel: 'Das Video', ziel: 'Mittagspause. Noah sitzt auf der Bank am Hof.', marker: 'noah',
    start: { teleport: 'eingangHof' },
    leute: { noah: [-20, 11.6, Math.PI, 'sitzt'], mila: [-16.4, 13.2, -2.3, 'handy'] },
    fertig: { reden: 'noah', gespraech: 'n6_abstimmung' } },
];

// ---------- Wort-Schere (Heft #05, Stunde 2): Giftwort raus · Sache bleibt · Wunsch dazu ----------
const ICH = {
  wo: 'Aula · Nur im Kopf', titel: '✂️ Wort-Schere', altTitel: 'Dein erster Satz',
  alt: 'Du bist IMMER so fies. Typisch du. Hau ab!',
  regeln: [['gift', 'kein Giftwort'], ['sache', 'die Sache bleibt'], ['wunsch', 'ein Wunsch']],
  teile: [
    [{ t: 'Deine Sprachnachricht über mich', regeln: { sache: true, gift: true } }, { t: 'Du bist IMMER so fies:', regeln: { gift: false } }, { t: 'Typisch du:', regeln: { gift: false } }],
    [{ t: 'war in einer fremden Gruppe.', regeln: { sache: true, gift: true } }, { t: 'hat mein Leben kaputt gemacht.', regeln: { sache: false } }, { t: 'war NIE lustig.', regeln: { gift: false } }],
    [{ t: 'Frag mich vorher.', regeln: { wunsch: true } }, { t: 'Sag’s mir allein.', regeln: { wunsch: true } }, { t: 'Hau ab.', regeln: { wunsch: false, gift: false } }],
  ],
};

// ---------- Montag: Jo. Wie du fragst, entscheidet, was du hörst. (Nachfragen statt ausfragen) ----------
const JO_FRAGEN = {
  wo: 'Hof · Korbfeld', wer: F.jo, start: '(wirft. Daneben.) Was willst du?',
  runden: [
    { fragen: [
      { t: 'Du hast den Fake gemacht!', art: 'zu', offen: -1, antwort: 'Es war ein WITZ. Ich hab nichts gebaut.' },
      { t: 'Ich hab deine Sprachnachricht gehört. Was war das?', art: 'offen', offen: 2, antwort: '(Lange Pause. Der Ball rollt weg.) … Das war in der Ecke-Gruppe.' },
      { t: 'Warum machst du so was?', art: 'zu', offen: 0, antwort: 'Keine Ahnung! Es war halt lustig. Da.' },
    ] },
    { fragen: (o) => (o >= 2 ? [
      { t: 'Was ist da passiert?', art: 'nachhaken', offen: 2, antwort: 'Vierzig Leute. Die Älteren. Ich wollte, dass die lachen. Die haben gelacht.' },
      { t: 'Wer war alles in der Gruppe?', art: 'nachhaken', offen: 1, antwort: 'Die von der Ecke. Luca. Kenan. Dario. Ein paar aus der 6.' },
    ] : [
      { t: 'Okay. Und was war mit der Sprachnachricht?', art: 'offen', offen: 2, antwort: '(seufzt) Ecke-Gruppe. Vierzig Leute. Ich wollte, dass die Älteren lachen.' },
      { t: 'Lüg nicht.', art: 'zu', offen: -1, antwort: 'Ich lüg nicht! Ich hab nichts GEBAUT!' },
    ]) },
    { fragen: (o) => (o >= 3 ? [
      { t: 'Und dann?', art: 'nachhaken', offen: 2, antwort: 'Zwei Tage später gab es den Screenshot. … Ich dachte, das macht keiner wirklich.' },
      { t: 'Hast du gewusst, wer ihn baut?', art: 'nachhaken', offen: 1, antwort: 'Nein. Ich schwör. Ich dachte, das macht keiner wirklich.' },
    ] : [
      { t: 'Und dann?', art: 'nachhaken', offen: 1, antwort: 'Dann kam der Screenshot. Nicht von mir.' },
      { t: 'Du bist echt das Letzte.', art: 'zu', offen: -1, antwort: '(dreht sich weg)' },
    ]) },
    { fragen: [
      { t: 'Ich war zwei Wochen allein damit.', art: 'ueber-mich', offen: 2, antwort: '(Er wird still. Er sagt lange nichts.)' },
      { t: 'Weißt du, was du kaputt gemacht hast?', art: 'zu', offen: -1, antwort: 'Ja! Okay? Ja.' },
      { t: 'Egal jetzt.', art: 'zu', offen: 0, antwort: 'Okay.' },
    ] },
  ],
  stufen: ['Jo macht dicht.', 'Jo sagt ein bisschen.', 'Jo erzählt.', 'Jo erzählt.', 'Jo erzählt mehr.', 'Jo erzählt alles. Und er hört dir zu.', 'Jo erzählt alles. Und er hört dir zu.', 'Jo erzählt alles. Und er hört dir zu.', 'Jo erzählt alles. Und er hört dir zu.'],
};

// ---------- Dienstag: Jo fragt, ob er deinen Namen sagen darf (Jugend-Panel K6 R2: statt Fakten-Chat – Einverständnis von der anderen Seite) ----------

// ---------- Mittwoch 13:20: Luca filmt Mila (Entscheidung B) ----------
// Jugend-Panel K6 R1: Bei 0 Sekunden gab es nur „Wegschauen“ – alle haben es gedrückt. Jetzt sind alle Wege sofort da.
// Der Balken ist die Aufnahme: Je länger keiner etwas tut, desto länger wird Lucas Video (0:10 · 0:25 · 0:40).
const MUT_LUCA = {
  wo: 'Hof · 13:20', titel: 'Luca filmt', balken: '🔴 0:00', rec: 40, warte: 3,
  situation: 'Luca filmt. Mila hat Nein gesagt. Kenan steht daneben.',
  info: 'Die Aufnahme läuft. Je länger keiner was tut, desto länger wird das Video.',
  dauer: 16,   // Fach + Jugend K6 R2: 8 s war für Vorlesen und schwache Leser zu knapp – Stopp gab trotzdem 0:40
  stufen: [
    { ab: 0, optionen: [{ key: 'stopp', t: '„Stopp. Sie hat Nein gesagt.“' }, { key: 'komm', t: '„Komm?“ (Hand hinhalten.)' }, { key: 'rantini', t: '(Mme Rantini holen.)' }, { key: 'weg', t: '(Wegschauen.)' }] },
  ],
};
const laenge6 = (m) => (m.k6Weggeschaut || (m.k6Mut != null && m.k6Mut >= 70) ? '0:40' : m.k6Mut != null && m.k6Mut >= 35 ? '0:25' : '0:10');

// ---------- Freitag 12:00: Das Video (statt Abstimmung – die gab es schon in Kapitel 5) ----------
// Wer nach deinem Satz im Chat mitzieht, hängt an dem, was du vorher getan hast. Ayla zieht immer mit.
const helferVon = (m) => [
  (m.listeBeiNoah || m.k4NoahVerteidigt || m.manonListeFalsch || m.wahlNoah || m.k5NoahLasst || m.k5NoahDaneben || m.k5NoahGeholt) ? { id: 'noah', wer: 'Noah', text: 'ja. löscht das.' } : null,
  { id: 'ayla', wer: 'Ayla', text: 'löschen. sofort.' },
  (m.k5BenGefragt || m.gegenlisteNein || m.gegenlisteFragen) ? { id: 'ben', wer: 'Ben', text: 'tom. lösch.' } : null,
  ((m.k6JoSelbst || m.k6JoVerstanden) && !m.k6DateiGepostet) ? { id: 'jo', wer: 'Jo', text: 'mach weg, tom.' } : null,
  (m.wahlLina || m.linaNachgegangen || m.k5BeweisFrage) ? { id: 'lina', wer: 'Lina', text: 'löscht das.' } : null,
  (m.wahlYusuf || m.k3YusufGeschickt || m.k3Uhr || m.k5YusufSorry) ? { id: 'yusuf', wer: 'Yusuf', text: '+1. weg damit.' } : null,
].filter(Boolean);
const VIDEO = (m) => ({
  gruppe: '7P2 🏫', mitglieder: 21, dauer: 30, regel: !!m.k6RegelVideo, duDrin: !!m.k6Linse, milaNah: !!m.k6DoSitzen,
  post: { wer: 'tom_7p2', laenge: laenge6(m),
    bild: m.k6Linse ? 'Erst Mila. Dann nur noch du.' : 'Mila. Die Hand vor dem Gesicht.', text: m.k6Linse ? 'hinten links als bodyguard 😂' : m.k6MilaLassMal ? 'sie fand’s selbst lustig 😂' : 'mila dreht durch 😂' },
  untertitel: m.k6Weggeschaut ? ['„Hör auf zu filmen.“', '„Ist doch nur ein Video.“', '„Ich hab Nein gesagt.“', '(Lachen.)', '„Ich hab Nein gesagt.“']
    : ['„Hör auf zu filmen.“', '„Ich hab Nein gesagt.“', m.k6Linse ? '(Dann nur noch du. Ganz nah.)' : m.k6Stopp ? '„Stopp. Sie hat Nein gesagt.“' : '(Dann bricht es ab.)'],
  gruppen: [{ id: '7p2', t: '7P2', n: 21 }, { id: 'ecke', t: 'Ecke 🔥', n: 40 }, { id: 'u14', t: '⚽ U14', n: 18 }],
  helfer: helferVon(m),
  mila: { antwort: [...(m.k6MilaNein ? ['ich hab ihm gestern nein geschrieben.'] : []), 'dass es weg ist.', 'nicht kommentieren. bitte.', 'kommst du mit zu kuedes? jetzt?'] },
  nachrichten: [
    { nach: 3, wer: 'sami.lu', text: 'wtf 😂😂' },
    { nach: 6.5, wer: 'unbekannt_09', text: 'schick das in die ecke', wennNicht: 'geloescht' },
    ...(m.k6DateiGepostet ? [{ nach: 3.6, wer: 'tom_7p2', text: 'erst jo, jetzt mila 😂', wennNicht: 'geloescht' }] : []),
    // Wer Dario am Montag nicht gedrängt hat: Dario hält die Ecke sauber (Jugend-Panel K6 R1 – die Wahl hat jetzt eine Folge)
    ...(m.k6DarioGeschuetzt ? [{ nach: 2.5, privat: 'Dario', text: 'kommt nicht in die ecke. pass ich auf.' },
      { nach: 13.5, system: 'In „Ecke 🔥“: Dario hat das Video gelöscht. „nicht hier rein.“', wennDa: 'ecke', stoppGruppe: 'ecke' }] : []),
    ...(m.k6DoGefragt ? [{ nach: 4, privat: 'Mila', text: 'du weißt es ja. hilfst du?', setzt: 'milaWill', wennNicht: 'gefragt' }] : []),
    ...(m.k6DoGeschaut && !m.k6DoGefragt ? [{ nach: 1.6, privat: 'Mila', text: 'frag halt.' }] : m.k6DoAllesGut ? [{ nach: 4, privat: 'Mila', text: 'ok.', setzt: 'milaOk', wennNicht: 'gefragt' }] : []),
    { nach: 11, system: 'tom_7p2 hat das Video weitergeleitet: Ecke 🔥', gruppe: 'ecke', wennNicht: 'geloescht' },
    { nach: 14, system: 'Mila ist online.', wennNicht: 'gefragt' },
    { nach: 17.5, system: 'Mila ist offline.', wennNicht: 'gefragt' },
    { nach: 20, system: 'Aus „Ecke 🔥“ weitergeleitet: ⚽ U14', gruppe: 'u14' },
    { nach: 25, wer: 'sami.lu', text: 'wer ist das eigentlich', wennNicht: 'geloescht' },
  ],
});
// Wie viele es am Ende gesehen haben: was früh gestoppt wird, bleibt klein. stopp: 'jetzt' | 'spaet' | 'app' | null
const bisZuletzt = (m, stopp, plus = 2) => {
  const V = m.k6Video || {}, G = V.gruppen || {}, jetzt = V.jetzt || 0;
  if (stopp === 'jetzt') return jetzt + plus;
  const order = ['7p2', 'ecke', 'u14'];
  let summe = 0, davorLaeuft = true;
  for (const id of order) {
    const g = G[id] || { v: 0, n: 0, da: false, aktiv: true };
    const laeuft = g.da ? g.aktiv : davorLaeuft;   // nicht angekommen: kommt noch an, solange die Gruppe davor läuft
    const rest = Math.max(0, g.n - g.v), anteil = (stopp === 'spaet' ? 0.4 : stopp === 'lang' ? 0.65 : stopp === 'app' ? 0.8 : 1) * (m.k6MilaScreen ? 0.6 : 1);   // Milas Screenshot vom Donnerstag: es geht schneller
    summe += g.v + (laeuft ? Math.round(rest * anteil) : 0);
    davorLaeuft = laeuft;
  }
  return Math.max(jetzt, summe);
};

export const GESPRAECHE_N6 = {
  n6_dario: [
    ['erzaehler', 'Montag. Dario hält dir einen Ohrstöpsel hin.'],
    ['dario', 'Die ging im Dezember in einer Gruppe rum. Hör mal.'],
    ['jo', '(Sprachnachricht) Stellt euch vor: Hinten links ist die Cam. Ein Screenshot, und alle glauben’s. Haha.'],
    ['erzaehler', 'Hinten lachen ältere Stimmen. Sieben Sekunden. Dann ist es still.'],
    { szene: 'blase', id: 'k6BlaseJo', pruefe: false, def: { t: 'Jo hat den Screenshot gebaut.', stufe: 'klein', zeit: 5 },
      ausgang: (r, m) => { m.k6JoGeprueft = !!(r && r.geprueft); return m.k6JoGeprueft ? 'ja' : 'nein'; },
      folgen: { ja: { dann: [{ handy: { wer: '📷 Kamera-Check', wann: '7:31', chat: [{ wer: 'Echt', t: 'Eine Idee. Kein „Ich war’s“.' }, { wer: 'Gebaut?', t: 'Sagt er nicht.' }] } }, { handy: null }] }, nein: { dann: [] } } },
    { wenn: (m) => !!m.k5HoerenJo, dann: [['dario', 'Jo hat mich am Wochenende dreimal angerufen. Weil du ihm geschrieben hast.']] },
    { wahl: [
      { t: '„Schick sie mir. Bitte.“', merke: 'k6Gedraengt', dann: [
        ['dario', 'Dann weiß man, von wem du sie hast.'],
        { wahl: [
          { t: '„Ich brauch sie. Bitte.“', herz: { dario: -1 }, merke: 'k6Datei', dann: [['erzaehler', 'Er schaut lange auf sein Display. Dann summt dein Handy. Eine Datei. 0:07.'], ['dario', 'Sag nicht, von wem.'], ['erzaehler', 'Er steckt die Kopfhörer weg. Er schaut dich nicht mehr an.']] },
          { t: '„Okay. Dann nicht.“', herz: { dario: 2 }, merke: 'k6DarioGeschuetzt', dann: [['dario', '(nickt) Danke.']] },
        ] } ] },
      { t: '„Woher hast du die?“', herz: { dario: 1 }, merke: 'k6DarioGeschuetzt', dann: [['dario', 'Ecke-Gruppe. Da sind alle drin.'], ['dario', 'Ich zeig sie dir, weil du’s nicht warst.']] },
      { t: '(Nicht drängen.)', staerke: 'warten', herz: { dario: 2 }, merke: 'k6DarioGeschuetzt', dann: [['erzaehler', 'Dario steckt die Kopfhörer ein. Er schaut dich kurz an. Dann weg.']] },
    ] },
  ],
  n6_jo: [
    { tu: 'n6_kuedesMontag' },
    { szene: 'nachhaken', id: 'joFragen', pruefe: false, def: JO_FRAGEN,
      ausgang: (r, m) => { if (r.arten && r.arten['ueber-mich']) m.k6JoGesagt = true; return r.offen >= 5 ? 'verstanden' : r.offen >= 2 ? 'gehoert' : 'zu'; },
      folgen: {
        verstanden: { staerke: 'zuhoeren', herz: { jo: 2 }, merke: ['k6JoVerstanden', 'spurEckeJo'] },
        gehoert: { herz: { jo: 1 }, merke: ['k6JoGehoert', 'spurEckeJo'] },
        zu: { herz: { jo: -1 }, merke: 'k6JoZu' },
      } },
    { tu: 'n6_joFolge' },
  ],
  n6_beweis: [
    { tu: 'n6_joFrage' },
  ],
  // Mittwoch 13:20 (Fable, Schlüsselszene K6): Kenans Satz fällt nur, wenn vorher jemand etwas gesagt oder getan hat.
  n6_luca: [
    ['erzaehler', 'Mittwoch. 13:20. Luca hält sein Handy hoch. Die Linse zeigt auf Mila.'],
    ['luca', 'Sag’s noch mal. Dass der Screenshot fake ist.'],
    ['mila', '(Hand vor dem Gesicht) Hör auf zu filmen. Ich hab Nein gesagt.'],
    ['luca', 'Sauer ist sie noch lustiger.'],
    { szene: 'mut', id: 'mutLuca', def: MUT_LUCA, ausgang: (r, m) => { m.k6Mut = r.mut; return r.key; },
      folgen: {
        stopp: { staerke: 'klar', herz: { mila: 2, kenan: 1 }, merke: ['k6Stopp', 'k6Eingegriffen'], dann: [['du', 'Stopp. Sie hat Nein gesagt.'], ['luca', 'Guck an. Hinten links kann reden.']] },
        linse: { staerke: 'mut', herz: { mila: 2, kenan: 1 }, merke: ['k6Linse', 'k6Eingegriffen'], dann: [['erzaehler', 'Du stellst dich vor die Linse. Auf Lucas Display bist jetzt nur noch du.'], ['luca', 'Geh weg da.']] },
        kenan: { staerke: 'einbeziehen', herz: { kenan: 2 }, merke: ['k6Kenan', 'k6Eingegriffen'], dann: [['du', 'Kenan. Sag du was.']] },
        rantini: { staerke: 'hilfe', merke: ['k6Rantini', 'k6Eingegriffen'], dann: [['erzaehler', 'Du rennst zum Eingang. Mme Rantini kommt sofort mit.'], ['rantini', 'Luca. Handy weg. Jetzt.']] },
        komm: { staerke: 'lesen', herz: { mila: 3 }, merke: ['k6Komm', 'k6Eingegriffen'], dann: [['du', 'Komm?'], ['erzaehler', 'Du hältst ihr die Hand hin. Du fasst sie nicht an. Mila schaut auf die Hand. Dann geht sie mit.']] },
        arm: { herz: { mila: -1 }, merke: ['k6Arm', 'k6Eingegriffen'], dann: [['erzaehler', 'Du ziehst Mila am Arm weg. Sie zuckt zusammen.'], ['mila', '(leise) Nicht anfassen.'], ['erzaehler', 'Sie kommt trotzdem mit. Steif.']] },
        weg: { merke: 'k6Weggeschaut', dann: [['erzaehler', 'Du schaust auf dein Handy. Es ist nichts drauf. Du schaust trotzdem.']] },
      } },
    { tu: 'n6_kenan' },
    ['luca', 'Entspann dich. Ich lösch’s ja.'],
    { tu: 'n6_video' },
    // Jugend-Panel K6 R1 (statt Würfel und Stein): Wer gefilmt wird, fragt sich, ob das Nein gereicht hat. (Heft #05: Wer erstarrt, ist nicht schuld.)
    ['mila', '(leise) War mein Nein zu leise?'],
    { wahl: [
      { t: '„Dein Nein war klar.“', merke: 'k6NeinKlar', staerke: 'klar', herz: { mila: 2 }, dann: [['mila', '(nickt) Okay.']] },
      { t: '„Luca hat’s ignoriert.“', merke: 'k6NeinIgnoriert', herz: { mila: 2 }, dann: [['mila', 'Ja. Hat er.']] },
      { t: '„Bisschen leise vielleicht.“', merke: 'k6NeinLeise', herz: { mila: -1 }, dann: [['mila', '(schaut weg) Hm.']] },
      { t: '(Nichts sagen.)', merke: 'k6NeinStill', dann: [['erzaehler', 'Mila wartet kurz. Dann geht sie rein.']] },
    ] },
  ],
  n6_rede: [
    // Heft #05, Stunde 1 (drei Kanäle): Worte, Stimme, Körper – im Chat sieht man nur die Worte
    { hin: { du: [-19.3, 43.1, -2.27] } },   // du stehst vor der Bank, Mila sitzt am Rand (nicht auf Opa Niks Platz)
    { sicht: { wer: 'mila', auf: 'du', gedanken: ['Donnerstag, 7:50. Mein Handy summt.', 'Luca. Schon wieder. Mein Bauch ist ein Knoten.'] } },
    { tu: 'n6_milaHandy' },
    ['erzaehler', 'Du bist jetzt Mila. Was schreibst du Luca?'],
    { fest: true, wahl: [
      { t: '„haha lass mal“', merke: 'k6MilaLassMal', dann: [{ handy: { wer: 'Luca → Mila', wann: '7:51', chat: [{ wer: 'Mila', t: 'haha lass mal' }, { wer: 'Luca', t: 'lol ok 😂' }] } }] },
      { t: '„Nein. Lösch es. Jetzt.“', merke: 'k6MilaNein', staerke: 'klar', dann: [{ handy: { wer: 'Luca → Mila', wann: '7:51', chat: [{ wer: 'Mila', t: 'Nein. Lösch es. Jetzt.' }, { wer: 'Luca', t: 'chill 🙄' }] } }] },
      { t: '(Screenshot machen.)', merke: 'k6MilaScreen', dann: [{ handy: { wer: 'Luca → Mila', wann: '7:51', chat: [{ wer: '📸', t: 'Screenshot gespeichert.' }] } }] },
      { t: '(Nicht antworten.)', merke: 'k6MilaStill', dann: [{ handy: { wer: 'Luca → Mila', wann: '7:53', chat: [{ wer: 'Luca', t: '??' }, { wer: 'Luca', t: 'ok dann halt 😂' }] } }] },
    ] },
    { handy: null },
    // Jugend-Panel K6 R2 (statt Chiaras Regeln): Du weißt, was auf ihrem Handy ist. Sie weiß nicht, dass du es weißt. Ihr Handy ist eine Grenze.
    ['erzaehler', 'Dann bist du wieder du. Mila sitzt auf der Bank. Ihr Handy ist halb weggedreht.'],
    { wahl: [
      { t: '„Willst du’s mir zeigen?“', merke: 'k6DoGefragt', staerke: 'lesen', herz: { mila: 2 }, dann: [['mila', '(dreht das Handy um) Luca. Er will’s posten.'],
        { wenn: (m) => !!m.k6MilaLassMal, dann: [['mila', 'Ich hab „haha“ geschrieben. Mir war schlecht dabei.']] }] },
      { t: '(Aufs Display schauen.)', merke: 'k6DoGeschaut', herz: { mila: -1 }, dann: [['mila', '(zieht das Handy weg) Frag halt.'], { wahl: [
        { t: '„Okay. Sorry.“', merke: 'k6DoSorry', staerke: 'lesen', herz: { mila: 1 }, dann: [['mila', 'Schon gut.']] },
        { t: '„Willst du’s mir zeigen?“', merke: ['k6DoGefragt', 'k6DoSpaetGefragt'], staerke: 'lesen', herz: { mila: 1 }, dann: [['mila', '(zögert, dreht das Handy um) Luca. Er will’s posten.']] },
        { t: '(Nichts sagen.)', dann: [] },
      ] }] },
      { t: '„Alles gut?“', merke: 'k6DoAllesGut', dann: [['mila', 'ok.'], ['erzaehler', 'Das Handy bleibt weggedreht.']] },
      { t: '(Neben ihr sitzen.)', merke: 'k6DoSitzen', herz: { mila: 1 }, dann: [['erzaehler', 'Der Bus kommt. Mila atmet aus.']] },
    ] },
  ],
  // Freitag 12:00: Die Stimmen laufen ein. Jede Nachricht kann eine Stimme kippen oder kosten.
  n6_abstimmung: [
    ['noah', '(schaut auf sein Display) Oh nein.'],
    { wenn: (m) => !!m.k6DoSitzen, dann: [{ hin: { mila: 'du' } }, ['erzaehler', 'Freitag. 12:00. Alle Handys summen gleichzeitig. Mila stellt sich neben dich. Ihr Handy auch.']],
      sonst: [['erzaehler', 'Freitag. 12:00. Alle Handys summen gleichzeitig. Mila steht drei Meter weiter. Ihr Handy auch.']] },
    { szene: 'video', id: 'video6', pruefe: false, def: (m) => VIDEO(m),
      ausgang: (r, m) => {
        const f = r.flags || {};
        m.k6Video = { jetzt: r.jetzt, gruppen: r.gruppen, wie: r.wie }; m.k6Helfer = r.helfer || []; m.k6SchereText = f.schereText || null;
        ['gefragt', 'kommentar', 'geteilt', 'anMila', 'chiara', 'app', 'beleg', 'noahGefragt', 'lucaDm', 'lucaBeleidigt', 'oeffentlichMila', 'angesehen', 'mitMila', 'milaWill', 'weg', 'okayMila', 'schere', 'schereSauber', 'milaNein']
          .forEach((k) => { if (f[k]) m['k6V' + k[0].toUpperCase() + k.slice(1)] = true; });
        return f.mitMila ? 'mitMila' : (f.geteilt || f.anMila) ? 'geteilt' : (f.kommentar || f.chiara || f.app || f.noahGefragt || f.gefragt || f.beleg) ? 'getan' : 'still';
      },
      folgen: { mitMila: { staerke: 'lesen', merke: 'k6VideoMitMila' }, geteilt: { merke: 'k6VideoGeteilt' }, getan: { staerke: 'klar', merke: 'k6VideoGetan' }, still: { merke: 'k6VideoStill' } } },
    { tu: 'n6_nachVideo' },
    { tu: 'n6_fuer' },
    { tu: 'n6_handy' },
    { tu: 'kapitelEnde' },
  ],
  n6_skills: [
    ['erzaehler', 'Aula. Herr Kuedes hält ein Ladekabel hoch. „Verbindung“, sagt er. Dann legt er es weg.'],
    { szene: 'skillsStunde', id: 's6_sagen', def: S6_SAGEN, ausgang: (r) => (r.check ? 'gut' : 'weiter'),
      folgen: { gut: { staerke: 'klar', merke: 's6Sagen' }, weiter: { merke: 's6Sagen' } } },
    ['kaya', 'Jetzt üben wir an etwas Echtem.'],
    ['kaya', 'Nur im Kopf. Niemand muss es sagen.'],
    { szene: 'satz', id: 'ichSatz', def: ICH, ausgang: (r) => (r.regeln >= 3 ? 'stark' : r.regeln >= 2 ? 'mittel' : 'schwach'),
      folgen: {
        stark: { staerke: 'klar', merke: 'ichBotschaft', dann: [['mesenberg', 'Kein Gift. Die Sache bleibt. Ein Wunsch. So kann man das sagen.']] },
        mittel: { merke: 'ichBotschaft', dann: [['mesenberg', 'Fast. Ein Wort macht noch Krieg. Schneid es raus.']] },
        schwach: { dann: [['mesenberg', 'Da würde Jo dichtmachen. Giftwörter machen Ohren zu.'], ['mesenberg', 'Probier’s nochmal im Kopf.']] },
      } },
    ['kaya', 'Mission: Einmal ein Giftwort weglassen. Und sagen, was du dir wünschst.'],
  ],
  n6_ende: [
    { szene: 'skillsStunde', id: 's6_wut', def: S6_ABSTAND, ausgang: (r) => (r.check ? 'gut' : 'weiter'),
      folgen: { gut: { staerke: 'ruhig', merke: 's6Wut' }, weiter: { merke: 's6Wut' } } },
    // Heft #05: Niemand sagt allein etwas vor allen – nur im Chor, im Sitzen. Der eigene Stopp-Satz bleibt im Kopf.
    ['kaya', 'Letzte Übung. Alle zusammen, im Sitzen. Ich sag einen Stopp-Satz. Ihr antwortet: „Okay.“'],
    ['kaya', 'Stopp. Erst fragen, bevor ihr mein Handy nehmt.'],
    ['alle', 'Okay.'],
    ['kaya', 'Jetzt still, jeder für sich: Welcher Stopp-Satz ist deiner?'],
    { wahl: [
      { t: '„Stopp. Keine Fotos ohne Fragen.“', staerke: 'klar', merke: 'k6StoppFoto', dann: [['erzaehler', 'Du sagst ihn nur im Kopf. Er passt.']] },
      { t: '„Stopp. Erst fragen, dann umarmen.“', staerke: 'klar', merke: 'k6StoppUmarmen', dann: [['erzaehler', 'Du sagst ihn nur im Kopf. Er passt.']] },
      { t: '„Stopp. Nicht vor allen.“', staerke: 'klar', merke: 'k6StoppAllen', dann: [['erzaehler', 'Du sagst ihn nur im Kopf. Er passt.']] },
      { t: '(Weiß ich noch nicht.)', dann: [['kaya', 'Auch okay. Er kommt, wenn du ihn brauchst.']] },
    ] },
    { tu: 'n6_schluss' },
  ],
};

export const tunN6 = (c) => { const T6 = {
  // Herr Kuedes fragt zuerst Mila. Er erklärt nicht lange: Es ist ihr Gesicht.
  // Jugend-Panel K6 R2: kein Vortrag nach dem Video – Herr Kuedes braucht etwas von dir: wer, wann. Was du mitbringst, entscheidet die Uhr.
  // Jugend K6 R4 „Wer erzählt?“: Helfen heißt nicht übernehmen. Mila schaut zu dir – fragen, warten oder alles erzählen.
  kuedes: (spaet) => {
    const m = c.S.merke;
    return [{ blende: 'Büro von Herrn Kuedes · ' + (spaet ? '12:35' : '12:24') },
      ['kaya', 'Mila. Was ist passiert?'],
      ['erzaehler', 'Mila schaut zu dir.'],
      { fest: true, wahl: [
        { t: '„Willst du, oder soll ich?“', merke: 'k6BueroGefragt', staerke: 'lesen', herz: { mila: 2 }, dann: [['mila', '(atmet) Ich mach’s.'], ...T6.milaSagt(), ...T6.kuedesSagt()] },
        { t: '(Warten.)', merke: 'k6BueroGewartet', staerke: 'warten', herz: { mila: 1 }, dann: [...T6.milaSagt(), ['mila', '(leise, zu dir) Danke fürs Warten.'], ...T6.kuedesSagt()] },
        { t: '(Alles erzählen.)', merke: 'k6BueroErzaehlt', herz: { mila: -1 }, dann: [['erzaehler', 'Du erzählst alles. Schnell. Auch das vom Donnerstag.'], ['mila', '(leise) Das wollte ich selbst sagen.'], ...T6.kuedesSagt()] },
        ...(m.k6VBeleg ? [{ t: '📎 (Screenshot zeigen.)', merke: 'k6WerBeleg', staerke: 'hilfe', dann: [['kaya', '(schaut lange drauf) Das reicht. Ich ruf jetzt an.'], ...T6.milaSagt(), ...T6.kuedesSagt()] }] : []),
      ] },
      { tu: 'n6_nachKuedes' }];
  },
  // Was Mila am Donnerstag selbst geschrieben hat – sie sagt es Herrn Kuedes selbst (nur dann darf er es zitieren)
  milaSagt: () => {
    const m = c.S.merke;
    return [['mila', m.k6MilaLassMal ? 'Luca wollte es posten. Ich hab „haha lass mal“ geschrieben. Mir war schlecht dabei.'
      : m.k6MilaNein ? 'Luca wollte es posten. Ich hab „Nein. Lösch es.“ geschrieben.'
      : m.k6MilaScreen ? 'Luca wollte es posten. Ich hab einen Screenshot gemacht.'
      : m.k6MilaStill ? 'Luca wollte es posten. Ich hab nicht geantwortet.' : 'Luca hat mich gefilmt. Ich hab Nein gesagt.']];
  },
  kuedesSagt: () => {
    const m = c.S.merke;
    return [['kaya', m.k6MilaNein ? '„Nein. Lösch es.“ Klarer geht’s nicht. Das liegt nicht an dir, Mila.'
      : m.k6MilaLassMal ? '„haha lass mal“ ist kein Ja. Das liegt nicht an dir, Mila.'
      : m.k6MilaScreen ? 'Dein Screenshot hilft. Und: Das liegt nicht an dir, Mila.'
      : m.k6MilaStill ? 'Nicht antworten ist okay. Das liegt nicht an dir, Mila.' : 'Mila, das liegt nicht an dir.']];
  },
  // Was die Spielfigur am Mittwoch zu Mila gesagt hat, sagt Mila am Freitag selbst (Jugend-Panel K6 R2: sonst war die Wahl egal)
  neinEcho: (nurKorrektur) => {
    const m = c.S.merke;
    if (nurKorrektur && (!(m.k6NeinLeise || m.k6NeinStill) || m.k6NeinKorrigiert)) return [];
    // Fach K6 R3 (E2): Wer am Mittwoch „zu leise“ gesagt oder geschwiegen hat, kann es heute geraderücken – das Video beweist das Nein
    const nochmal = { fest: true, wahl: [
      { t: '„Stimmt. Es war klar.“', merke: 'k6NeinKorrigiert', staerke: 'klar', herz: { mila: 2 }, dann: [['mila', '(nickt) Ja.']] },
      { t: '(Nichts sagen.)', dann: [] },
    ] };
    return m.k6NeinKlar ? [['mila', 'Ich hab Nein gesagt. Klar.']] : m.k6NeinIgnoriert ? [['mila', 'Er hat’s gehört. Und weitergefilmt.']]
      : m.k6NeinLeise ? [['mila', 'Mein Nein am Mittwoch? Im Video hört man’s. Zweimal.'], nochmal]
      : m.k6NeinStill ? [['mila', 'Mittwoch hab ich dich was gefragt. Im Video hört man mein Nein. Zweimal.'], nochmal] : [];
  },
  // Wie viele es gesehen haben (für die Lehrer-Ansicht) – im Spiel nur noch die Uhrzeit, keine Zahl ohne Vergleich (Jugend K6 R4)
  weg: (stopp, uhr, plus = 2) => {
    const m = c.S.merke, n = bisZuletzt(m, stopp, plus); m.k6Gesehen = n; m.k6GesehenStopp = stopp;
    const schonWeg = !!(m.k6Video && m.k6Video.wie);
    m.k6WegUm = schonWeg ? null : stopp === 'app' ? '16:00' : uhr;
    return schonWeg ? 'Das Video war da schon weg.' : stopp === 'app' ? 'Die App löscht das Video erst nach vier Stunden.' : 'Um ' + uhr + ' ist das Video überall weg.';
  },
}; return ({
  // Dienstag: Jo kommt an deinen Tisch – außer er hat am Montag dichtgemacht
  n6_joFrage: () => {
    const m = c.S.merke;
    const gepostet = [{ handy: { wer: '7P2 🏫', wann: '12:20', chat: [{ wer: 'Du', t: '🎤 Sprachnachricht · 0:07' }, { wer: 'sami.lu', t: 'JO???' }, { wer: 'unbekannt_09', t: 'also jo UND hinten links? 😂' }, { wer: '7P2', t: '+ 54 neue Nachrichten' }] } },
      ['du', '(denkt) Jetzt reden alle nur über Jo.'], { handy: null },
      { wahl: [
        { t: '„Sorry, Jo.“', merke: 'k6JoSorryStimme', herz: { jo: 1 }, dann: [['jo', '(schaut weg) … Hm.']] },
        { t: '(Löschen.)', merke: 'k6DateiGeloescht', dann: [['erzaehler', '54 haben es schon. Jo nickt trotzdem. Kurz.']] },
        { t: '(Nichts tun.)', dann: [] },
      ] }];
    const zuKuedes = [{ blende: 'Büro von Herrn Kuedes · 12:40' }, ['kaya', 'Ich red mit Jo. Heute noch. Und bevor ich etwas mache, sag ich es dir.'],
      ...(m.k6Datei ? [['kaya', 'Von wem hast du die Sprachnachricht?'], { wahl: [
        { t: '„Sag ich nicht.“', merke: 'k6DarioGeheim', dann: [['kaya', 'Okay. Dann frag ich nicht weiter.']] },
        { t: '„Von Dario.“', merke: 'k6DarioGesagt', dann: [['kaya', 'Danke. Ich sag ihm nicht, dass du’s warst.']] },
      ] }] : [])];
    // Jugend K6 R3 (statt „Jo sitzt allein“ ohne Folge): Jo schreibt es selbst – ohne zu fragen. Man spürt den Unterschied zu „Darf ich?“.
    if (m.k6JoZu) return [['erzaehler', 'Jo schaut nicht hoch. Dann summt dein Handy.'], { handy: { wer: '7P2 🏫', wann: '12:21', chat: [{ wer: 'Jo', t: 'das mit dem screenshot war meine idee. über hinten links. war dumm.' }, { wer: 'sami.lu', t: 'oha 👀' }] } },
      ['du', '(denkt) „Hinten links“. Das bin ich. Gefragt hat er nicht.'], { fest: true, wahl: [
      { t: '(Privat: „Frag mich vorher.“)', merke: ['k6JoFragMich', 'k6JoSelbst'], staerke: 'klar', dann: [{ handy: { wer: 'Jo (privat)', wann: '12:23', chat: [{ wer: 'Du', t: 'frag mich vorher.' }, { wer: 'Jo', t: 'sorry. hätt fragen sollen.' }] } }, { handy: null }] },
      { t: '„Danke, Jo.“', merke: ['k6JoDanke', 'k6JoSelbst'], herz: { jo: 1 }, dann: [{ handy: { wer: 'Jo (privat)', wann: '12:23', chat: [{ wer: 'Du', t: 'danke, jo.' }, { wer: 'Jo', t: 'hm. ok.' }] } }, { handy: null }] },
      ...(m.k6Datei ? [{ t: '(Jos Nachricht reinstellen.)', merke: 'k6DateiGepostet', herz: { jo: -3 }, dann: [{ handy: null }, ...gepostet] }]
        : [{ t: '(Nichts tun.)', merke: 'k6BeweisStill', dann: [{ handy: null }] }]),
      { t: '(Zu Herrn Kuedes gehen.)', merke: 'k6KuedesDatei', staerke: 'hilfe', dann: [{ handy: null }, ...zuKuedes] },
    ] }];
    return [['jo', '(hält dir sein Handy hin) Hab’s geschrieben. Noch nicht geschickt.'],
      { handy: { wer: 'Jo · Entwurf', wann: '12:20', chat: [{ wer: 'Jo', t: 'das mit dem screenshot war meine idee. über hinten links. war dumm. gebaut hab ich nix.' }, { wer: '⏸', t: 'Senden' }] } },
      ['jo', 'Darf ich das so schicken?'],
      { fest: true, wahl: [
        { t: '„Ja. Schick.“', merke: ['k6JoSelbst', 'k6JoMitName'], staerke: 'klar', herz: { jo: 2 }, dann: [
          { handy: { wer: '7P2 🏫', wann: '12:21', chat: [{ wer: 'Jo', t: 'das mit dem screenshot war meine idee. über hinten links. war dumm. gebaut hab ich nix.' }, { wer: 'sami.lu', t: 'sorry hinten links 🙏' }] } }, ['jo', '(drückt auf Senden) Okay. Danke.'], { handy: null }] },
        { t: '„Ja. Ohne ‚hinten links‘.“', merke: ['k6JoSelbst', 'k6JoOhneName'], staerke: 'klar', herz: { jo: 2 }, dann: [
          { handy: { wer: '7P2 🏫', wann: '12:21', chat: [{ wer: 'Jo', t: 'das mit dem screenshot war meine idee. war dumm. gebaut hab ich nix.' }, { wer: 'tom_7p2', t: 'und wer war’s dann 👀' }] } }, ['jo', '(löscht drei Wörter, drückt auf Senden) So.'], { handy: null }] },
        { t: '„Nein. Erst zu Kuedes.“', merke: 'k6KuedesDatei', staerke: 'hilfe', dann: [{ handy: null }, ['jo', 'Okay. … Kommst du mit?'], ...zuKuedes] },
        ...(m.k6Datei ? [{ t: '„Ich stell deine Nachricht rein.“', merke: 'k6DateiGepostet', herz: { jo: -3 }, dann: [{ handy: null }, ['jo', '(starrt dich an) Das ist meine Stimme.'], ...gepostet] }] : []),
      ] }];
  },
  // Nach dem Büro: zweite Chance für „zu leise“ (nur wer mit Mila direkt hin ist), eine Zeile Uhrzeit, ein Satz an der Tür
  n6_nachKuedes: () => {
    const m = c.S.merke;
    return [...(m.k6VMitMila ? T6.neinEcho(true) : []), ['erzaehler', T6.weg('jetzt', m.k6WerBeleg ? '12:31' : '12:41', m.k6WerBeleg ? 2 : 6)],
      ['kaya', m.k6Weggeschaut ? '(an der Tür, zu dir) Nächstes Mal: hol mich. Oder ins SePAS.' : '(an der Tür, zu dir) Wenn es wieder auftaucht: zu mir. Oder ins SePAS.']];
  },
  // Wer weitergeleitet hat, löscht es auf der Mauer doch noch: die Ecke stoppt, U14 läuft weiter (Jugend K6 R3)
  n6_eckeLoeschen: () => {
    const m = c.S.merke, G = (m.k6Video && m.k6Video.gruppen) || {};
    if (G.ecke) G.ecke.aktiv = false;
    return [{ handy: { wer: 'Ecke 🔥', wann: '12:09', chat: [{ wer: '🗑', t: 'Du hast deine Weiterleitung gelöscht.' }, ...(G.u14 && G.u14.da ? [{ wer: '⚽ U14', t: 'Da läuft es weiter.' }] : [])] } }, { handy: null }];
  },
  // Samstagabend: Dorf, dunkel
  n6_nacht: () => { try { if (c.uhr) c.uhr(20.25, 'Samstag'); } catch (e) { /* ohne Himmel geht’s auch */ } return [{ hin: { du: [-15.5, 44.6, Math.PI] } }]; },
  // K5 „Geht so“ (Jugend-Panel K5 R5): „Montag, zehn Minuten. Ich hol dich.“ – ein Erwachsener, der nicht kommt, ist schlimmer als keiner
  n6_kuedesMontag: () => {
    const m = c.S.merke;
    if (!(m.k5GehtSoNoch || m.k5GehtSoZucken)) return [];
    return [['kaya', m.k5GehtSoNoch ? '(kommt über den Hof) Montag. Zehn Minuten, wie versprochen. Jetzt?' : '(kommt über den Hof) Ich hab gesagt, ich frag Montag wieder. Wie geht’s?'],
      { wahl: [
        { t: '„Ja. Jetzt.“', merke: 'k6KuedesGeredet', dann: [{ blende: 'Büro von Herrn Kuedes · zehn Minuten' }, ['erzaehler', 'Ihr redet. Er hört zu. Am Ende ist es ein bisschen leichter.']] },
        { t: '„Besser.“', merke: 'k6KuedesBesser', dann: [['kaya', 'Gut. Die Tür bleibt offen.']] },
        { t: '„Heute nicht.“', merke: 'k6KuedesNicht', dann: [['kaya', 'Okay. Du weißt, wo ich bin.']] },
      ] }];
  },
  n6_joFolge: () => {
    const m = c.S.merke;
    if (m.k6JoZu) return [['erzaehler', 'Jo wirft weiter. Er trifft nicht mehr.']];
    return [...(m.k6JoGesagt ? [['jo', '(sehr leise) Ich hab nicht gedacht, dass das einer ernst nimmt.']] : []), ['erzaehler', 'Jo wirft. Diesmal trifft er. Er freut sich nicht.']];
  },
  n6_kenan: () => (c.S.merke.k6Eingegriffen ? [['kenan', 'Lass, Luca. Reicht.']] : [['erzaehler', 'Kenan sagt nichts. Er schaut weg. Wie alle.']]),
  n6_video: () => { const l = laenge6(c.S.merke); return [['erzaehler', 'Er steckt das Handy ein. Gelöscht hat er nichts: ' + (l === '0:10' ? 'zehn' : l === '0:25' ? 'fünfundzwanzig' : 'vierzig') + ' Sekunden Video.']]; },
  // Donnerstag 7:50: Lucas Nachricht an Mila (die Länge kommt vom Mittwoch)
  n6_milaHandy: () => { const l = laenge6(c.S.merke); return [{ handy: { wer: 'Luca → Mila', wann: '7:50', chat: [{ wer: 'Luca', t: 'hab noch ' + l.replace('0:', '') + ' sek von dir 😂' }, { wer: 'Luca', t: 'soll ich’s posten?' }] } }]; },
  // Nach dem Video: mit Mila zu Herrn Kuedes – oder Mila auf der Mauer (zweite Chance: „Was brauchst du?“)
  n6_nachVideo: () => {
    const m = c.S.merke;
    if (m.k6VMitMila) return T6.kuedes(false);
    const z = [{ hin: { mila: [-16.0, 13.6, -2.6] } }, ['erzaehler', 'Mila sitzt auf der Mauer. Das Handy liegt neben ihr. Display nach unten.']];
    const geschrieben = m.k6VKommentar || m.k6VLucaBeleidigt || m.k6VOeffentlichMila, okayFrage = !m.k6VGeteilt && !m.k6VAnMila && !m.k6VOeffentlichMila && m.k6VKommentar && !m.k6VGefragt;
    if (m.k6VGeteilt && !m.k6VOkayMila) {
      z.push(['mila', 'Du hast es weitergeleitet. In die Ecke. Lösch es.'], { fest: true, wahl: [
        { t: '👌 „Okay. Lösch ich.“', merke: 'k6EckeSpaetGeloescht', staerke: 'lesen', herz: { mila: 1 }, dann: [{ tu: 'n6_eckeLoeschen' }, ['mila', 'Okay.'], { tu: 'n6_milaAllein' }] },
        { t: '„Sorry.“', merke: 'k6MilaSorry', dann: [['mila', 'Sorry löscht nichts.'], { tu: 'n6_milaAllein' }] },
        { t: '„Ist doch nicht so schlimm.“', merke: 'k6MilaKleingeredet', herz: { mila: -2 }, dann: [['mila', '(steht auf) Für dich nicht.'], { tu: 'n6_milaAllein' }] },
      ] });
      return z;
    }
    z.push(...T6.neinEcho());   // Fach K6 R4: zuerst das Echo, damit Milas Frage direkt über der Wahl steht
    if (m.k6VOkayMila) z.push(['mila', m.k6VGeteilt ? 'Du hast es gelöscht. In der Ecke. Danke.' : 'Du hast es gelöscht. Danke.']);
    else if (m.k6VGeteilt) z.push(['mila', 'Du hast es weitergeleitet. In die Ecke.']);
    else if (m.k6VLucaBeleidigt) z.push(['mila', m.k6VSchereSauber ? 'Dein zweiter Satz war gut. Der erste nicht.' : '„Ekelhaft.“ Dann wollten alle das Video sehen.']);
    else if (m.k6VAnMila) z.push(['mila', 'Du hast es mir geschickt. Ich hatte es schon.']);
    else if (m.k6VOeffentlichMila) z.push(['mila', '„@Mila alles okay?“ Vor allen. Jetzt haben alle zu mir geschaut.']);
    else if (m.k6VKommentar && !m.k6VGefragt) z.push(['mila', 'Danke. Aber frag mich vorher. Okay?']);
    else if (m.k6VGefragt && geschrieben) z.push(['mila', 'Du hast gefragt. Und dann doch geschrieben.']);
    else if (m.k6VGefragt) z.push(['mila', 'Du hast gefragt. Das hat heute sonst keiner.']);
    else if (m.k6VLucaDm) z.push(['mila', 'Du hast Luca geschrieben. Gelöscht hat er nichts.']);
    else if (m.k6VAngesehen) z.push(['mila', '(hält ihr Handy hoch) „Gesehen von: … und dir.“']);
    else if (m.k6VWeg) z.push(['mila', 'Du hast das Handy weggelegt. Ich auch.']);
    else z.push(['mila', '(schaut dich an) Du hast es auch gesehen. Oder?']);
    z.push({ wahl: [
      ...(okayFrage ? [{ t: '„Okay.“', merke: 'k6MilaOkay', staerke: 'lesen', herz: { mila: 1 }, dann: [['mila', 'Gut.'], { tu: 'n6_milaAllein' }] }] : []),
      { t: '„Was brauchst du?“', merke: 'k6MilaGefragtSpaet', staerke: 'lesen', herz: { mila: 2 }, dann: [['mila', '(atmet aus) Dass es weg ist. Kommst du mit? Zu Kuedes.'], { tu: 'n6_kuedesSpaet' }] },
      ...(m.k6VGeteilt || m.k6VAnMila || m.k6VOeffentlichMila ? [{ t: '„Sorry. Ich wollte helfen.“', merke: 'k6MilaSorry', herz: { mila: 1 },
        dann: [['mila', m.k6VGeteilt ? 'Ich weiß. Aber drauf bin ich. Nicht Luca.' : 'Ich weiß. Frag mich das nächste Mal. Kurz.'], { tu: 'n6_milaAllein' }] }] : []),
      { t: '„Ist doch nicht so schlimm.“', merke: 'k6MilaKleingeredet', herz: { mila: -2 }, dann: [['mila', '(steht auf) Für dich nicht.'], { tu: 'n6_milaAllein' }] },
      { t: '„Darf ich mich setzen?“', merke: 'k6MilaDaneben', staerke: 'lesen', herz: { mila: 1 }, dann: [['mila', '(rückt ein Stück) Ja.'], ['erzaehler', 'Ihr sitzt da. Nach einer Weile atmet sie aus. Lange.'], { tu: 'n6_milaAllein' }] },
    ] });
    return z;
  },
  n6_kuedesSpaet: () => T6.kuedes(true),
  // Mila geht ohne dich zu Herrn Kuedes (Jugend K6 R4): „Währenddessen“ im Büro – sie erzählt selbst; dir erzählt sie nichts.
  n6_milaAllein: () => {
    const m = c.S.merke, dabei = m.k6MilaOkay || m.k6MilaDaneben || m.k6MilaSorry || m.k6EckeSpaetGeloescht;
    T6.weg(m.k6VApp ? 'app' : 'spaet', '14:05', 0);
    const hilfe = m.k6Weggeschaut ? 'Nächstes Mal: hol mich. Oder ins SePAS.' : 'Wenn was ist: zu mir. Oder ins SePAS.';
    return [{ blende: 'Freitag · 13:10' },
      ...(m.k6VBeleg ? [['mila', '(steht auf) Schick mir deinen Screenshot. Den nehm ich mit.']] : []),
      ['erzaehler', dabei ? 'Mila klopft bei Herrn Kuedes. Du wartest ein paar Meter weg.' : 'Mila geht allein zu Herrn Kuedes.'],
      { blende: 'Währenddessen · Büro von Herrn Kuedes' }, ...T6.milaSagt(), ...T6.kuedesSagt(),
      ...(dabei ? [['erzaehler', 'Mila kommt raus. Sie nickt dir zu.'], ...T6.neinEcho(true), ['kaya', '(an der Tür, zu dir) ' + hilfe]]
        : [['kaya', '(später, im Gang, zu dir) Mila war bei mir. ' + hilfe]])];
  },
  // Wer mit dir war (kommt in Kapitel 7 in der Montage und in Kapitel 10 zurück)
  n6_fuer: () => {
    const m = c.S.merke, s = new Set(m.k6Helfer || []);
    if (m.k6VGefragt || m.k6MilaGefragtSpaet || m.k6Stopp || m.k6Komm || m.k6Linse) s.add('mila');
    if (m.k6VNoahGefragt) s.add('noah');
    s.delete('ayla');
    m.k6Fuer = [...s];
    return [];
  },
  // Samstag 20:31 „Drin“ (Jugend K6 R4): dieselbe Frage wie Donnerstag, jetzt an dich. Ein Nein = ruhiger Abend. „haha“/Schweigen = drin, das Video wieder vor der Nase.
  // Fach K6 R4 (E1): Wer rausgeht, kann das klare Nein noch selbst schreiben – der Satz kommt in K7 zurück.
  n6_handy: () => {
    const m = c.S.merke, l = laenge6(m);
    const nachRaus = [{ handy: { wer: 'Luca (privat)', wann: '20:34', chat: [{ wer: 'Luca', t: '?? 🙄 wieso raus' }] } }, { fest: true, wahl: [
      { t: '„Nein. Frag nicht nochmal.“', merke: 'k6SaKlarSpaet', staerke: 'klar', dann: [{ handy: { wer: 'Luca (privat)', wann: '20:34', chat: [{ wer: 'Du', t: 'nein. frag nicht nochmal.' }, { wer: 'Luca', t: 'chill. ok.' }] } }, { handy: null }] },
      { t: '(Nichts mehr schreiben.)', dann: [{ handy: null }] },
    ] }];
    const raus = (mit) => ({ handy: { wer: 'Ecke 2.0 🔥', wann: '20:33', chat: [...mit, { wer: '🚪', t: 'Du hast die Gruppe verlassen.' }] } });
    const drin = (vorher, gedanke) => [{ handy: { wer: 'Luca (privat)', wann: '20:31', chat: [...vorher, { wer: '🔔', t: 'Luca hat dich zu „Ecke 2.0“ hinzugefügt.' }] } },
      ['du', gedanke],
      { handy: { wer: 'Ecke 2.0 🔥', wann: '20:32', chat: [{ wer: 'Luca', t: '▶ Mila · ' + l }, { wer: 'Luca', t: 'ist wieder da 😂' }] } },
      { fest: true, wahl: [
        { t: '📸 Screenshot. Raus.', merke: ['k6SaScreen', 'k6SaRaus'], staerke: 'ruhig', dann: [raus([{ wer: '📸', t: 'Screenshot gespeichert.' }]), ...nachRaus] },
        { t: '(Raus.)', merke: 'k6SaRaus', staerke: 'klar', dann: [raus([]), ...nachRaus] },
        { t: '(Anschauen.)', merke: ['k6SaAngesehen', 'k6SaDrin'], dann: [{ handy: { wer: 'Ecke 2.0 🔥', wann: '20:33', chat: [{ wer: '👁', t: 'Gesehen von: … und dir.' }] } }, { handy: null }] },
        { t: '(Drinbleiben.)', merke: 'k6SaDrin', dann: [{ handy: { wer: 'Ecke 2.0 🔥', wann: '20:33', chat: [{ wer: 'Ecke 2.0 🔥', t: '41 Mitglieder · 12 neue Nachrichten' }] } }, { handy: null }] },
      ] }];
    const still = (antwort, rueck) => [{ handy: { wer: 'Luca (privat)', wann: '20:31', chat: [{ wer: 'Du', t: antwort }, { wer: 'Luca', t: rueck }] } }, { handy: null }, ['erzaehler', 'Dein Handy bleibt still.']];
    return [{ tu: 'n6_nacht' }, { blende: 'Samstag · 20:31 · abends' },
      ['erzaehler', 'Dein Handy summt. Luca. Privat.'],
      { handy: { wer: 'Luca (privat)', wann: '20:31', chat: [{ wer: 'Luca', t: 'neue gruppe. ecke 2.0' }, { wer: 'Luca', t: 'soll ich dich adden? 😂' }] } },
      { fest: true, wahl: [
        { t: '„haha lass mal“', merke: 'k6SaAddHaha', dann: drin([{ wer: 'Du', t: 'haha lass mal' }, { wer: 'Luca', t: 'lol ok 😂' }], '(denkt) „haha“ ist kein Ja. Er addet trotzdem.') },
        { t: '„Nein.“', merke: 'k6SaAddNein', staerke: 'klar', dann: still('nein.', 'ok 🙄') },
        { t: '„Nein. Frag nicht nochmal.“', merke: 'k6SaAddKlar', staerke: 'klar', dann: still('nein. frag nicht nochmal.', 'chill. ok.') },
        { t: '(Nicht antworten.)', merke: 'k6SaAddStill', dann: drin([{ wer: 'Luca', t: '??' }, { wer: 'Luca', t: 'ok dann halt 😂' }], '(denkt) Nichts ist kein Ja. Er addet trotzdem.') },
      ] },
    ];
  },
  n6_schluss: () => [
    { szene: 'stempel', def: { modul: 'Modul 5 · Kommunikation und Grenzen', titel: 'Klar gesagt',
      gelernt: ['Worte, Stimme, Körper – und wem man glaubt', 'Wort-Schere: Giftwort raus, Wunsch dazu', '„Ist das okay?“ – vorher fragen', 'Stopp sagen – von unklar bis klar', 'Ein Stopp hören und „Okay“ sagen'],
      mission: 'Sag diese Woche einmal deinen Stopp-Satz. Und wenn jemand dir Stopp sagt: „Okay.“ Ohne Diskussion.' }, folgen: {} },
  ],
}); };
