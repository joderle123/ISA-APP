// Klassen-Quiz (24.12.2026): 2 bis 4 Teams an einer Tafel oder einem iPad, sechs Runden, etwa 15 Minuten.
// Wissen: Fragen aus den Kompass-Kapiteln, jedes Team setzt 1 bis 3 Punkte (Wie sicher sind wir?).
// Klassen-Tipp: eine Situation ohne richtige Lösung. Die Teams schätzen, wie die Klasse entscheidet. Abgestimmt wird mit geschlossenen Augen.
import { esc } from '../kurs/rahmen.js';
import { KOMPASS, KOMPASS_HEFTE } from '../kurs/kompass-daten.js';

const TEAMS = [['Blau', '#3f8be0'], ['Orange', '#e8883a'], ['Grün', '#3fae72'], ['Violett', '#9a6be0']];
const BU = ['A', 'B', 'C', 'D'];
const misch = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// [Situation, A, B, Wechselfrage]
export const TIPPS = {
  '00': [['Jemand kommt neu in die Klasse. Was ist am ersten Tag besser?', 'Gleich ansprechen', 'Erst ankommen lassen', 'Was müsste die Person tun, damit du dich anders entscheidest?'],
    ['Die Klasse beschließt eine Regel. Wann gilt sie?', 'Wenn alle zustimmen', 'Wenn die Mehrheit zustimmt', 'Bei welcher Regel würdest du anders entscheiden?'],
    ['In der Pause kennst du niemanden. Was tust du?', 'Zu einer Gruppe dazustellen', 'Jemanden suchen, der auch allein ist', 'Wie müsste die Gruppe sein, damit du anders wählst?'],
    ['Die Klasse fährt weg. Wer bestimmt, wer in welchem Zimmer schläft?', 'Wir wählen selbst', 'Das Los entscheidet', 'Wer hätte bei deiner Wahl einen Nachteil?'],
    ['Jemand kommt oft zu spät, und alle warten. Was ist fairer?', 'Ohne die Person anfangen', 'Zuerst nach dem Grund fragen', 'Welcher Grund würde deine Meinung ändern?']],
  '01': [['Du hast einen Nachmittag ganz frei. Was ist dir lieber?', 'Mit anderen zusammen sein', 'Zeit für mich allein', 'Nach was für einem Tag würdest du anders wählen?'],
    ['Du suchst ein neues Hobby. Was zählt mehr?', 'Dass es Spaß macht', 'Dass ich gut darin werde', 'Was müsste passieren, damit das andere wichtiger wird?'],
    ['Du übernimmst eine Aufgabe für die Klasse. Was ist dir lieber?', 'Etwas, das ich schon kann', 'Etwas, das neu für mich ist', 'Wer müsste dir helfen, damit du das andere nimmst?'],
    ['Deine Freunde mögen etwas, das dich langweilt. Was tust du?', 'Mitmachen, um dabei zu sein', 'Etwas anderes machen', 'Wie oft wäre Mitmachen für dich in Ordnung?'],
    ['Jemand sagt: „Du bist immer so still.“ Was ist dir lieber?', 'Ich erkläre, warum', 'Ich lasse es so stehen', 'Wer dürfte das zu dir sagen, ohne dass es dich stört?']],
  '02': [['Eine Freundin ist still und sagt: „Es ist nichts.“ Was tust du?', 'Noch einmal nachfragen', 'Sie in Ruhe lassen', 'Woran würdest du merken, dass das andere besser ist?'],
    ['Du hast schlechte Laune und gehst in die Schule. Was ist dir lieber?', 'Es jemandem sagen', 'Es für mich behalten', 'Bei welcher Person würdest du anders entscheiden?'],
    ['Ein Freund weint in der Pause. Was tust du zuerst?', 'Mich dazusetzen', 'Fragen, ob er allein sein will', 'Woran würdest du merken, dass du falsch liegst?'],
    ['Du hast eine gute Note, dein Freund eine schlechte. Was tust du?', 'Zeigen, dass ich mich freue', 'Mich erst später freuen', 'Was würdest du dir an seiner Stelle wünschen?'],
    ['Du bist nervös vor einem Vortrag. Was hilft dir mehr?', 'Es den anderen sagen', 'Mir nichts anmerken lassen', 'Vor welcher Gruppe wäre es umgekehrt?']],
  '03': [['Zwei Tests in einer Woche, wenig Zeit. Wie lernst du?', 'Für beide ein bisschen', 'Für einen richtig', 'Was müsstest du über die Tests wissen, um anders zu entscheiden?'],
    ['Morgen ist eine Prüfung. Wie lernst du heute?', 'Mit anderen', 'Allein', 'In welchem Fach würdest du es anders machen?'],
    ['Heute ist Training, morgen ist ein Test. Was tust du?', 'Hingehen und kurz lernen', 'Absagen und länger lernen', 'Wie oft darf man absagen, ohne das Team hängen zu lassen?'],
    ['Morgen ist Abgabe, und zwei aus der Gruppe haben nichts gemacht. Was tust du?', 'Ich mache es fertig', 'Wir geben es unfertig ab', 'Was hätte die Gruppe früher anders machen können?'],
    ['Zu Hause fragt jemand jeden Tag, wie es in der Schule war. Was ist dir lieber?', 'Jeden Tag kurz erzählen', 'Nur erzählen, wenn etwas war', 'Welche Frage würdest du gern beantworten?']],
  '04': [['Abends fällt dir ein Fehler vom Tag ein. Was tust du?', 'Jetzt darüber nachdenken', 'Auf morgen verschieben', 'Bei welchem Fehler würdest du anders entscheiden?'],
    ['Ein Freund grüßt dich nicht zurück. Was tust du?', 'Gleich nachfragen', 'Erst einmal abwarten', 'Wie oft müsste es passieren, damit du dich umentscheidest?'],
    ['Morgen ist ein wichtiger Tag. Was hilft dir mehr?', 'Durchdenken, was schiefgehen kann', 'Heute nicht mehr daran denken', 'Wann wird aus Planen Grübeln?'],
    ['Zwei Leute lachen, als du vorbeigehst. Was tust du?', 'Fragen, was los ist', 'Weitergehen', 'Was müsste dazukommen, damit du anders entscheidest?'],
    ['Eine Freundin redet seit Tagen über dasselbe Problem. Was tust du?', 'Weiter zuhören', 'Etwas mit ihr unternehmen', 'Woran merkst du, dass Reden gerade nicht mehr hilft?']],
  '05': [['Ein Freund will kurz dein Handy haben. Was sagst du?', 'Ja, aber ich bleibe dabei', 'Nein, das gebe ich nicht her', 'Wofür müsste er es brauchen, damit du anders entscheidest?'],
    ['Jemand umarmt alle zur Begrüßung. Du magst das nicht. Was tust du?', 'Es vorher sagen', 'Einfach die Hand geben', 'Bei wem würdest du es anders machen?'],
    ['Eine Freundin schreibt dir jeden Abend sehr viel. Es ist dir zu viel. Was tust du?', 'Ich sage es ihr', 'Ich antworte später und kürzer', 'Was wäre für sie leichter auszuhalten?'],
    ['Dein kleiner Bruder kommt oft in dein Zimmer, ohne zu fragen. Was tust du?', 'Eine feste Regel machen', 'Nur etwas sagen, wenn es stört', 'Welche Regel würde er bei sich selbst wollen?'],
    ['Ein Freund macht Witze über dich. Sonst lachst du mit, heute nicht. Was tust du?', 'Es gleich sagen', 'Es ihm später allein sagen', 'Was müsste er gesagt haben, damit du anders entscheidest?']],
  '06': [['Du ärgerst dich über jemanden aus der Klasse. Wann redest du?', 'Noch heute', 'Erst nach einer Nacht', 'Was müsste passiert sein, damit du anders entscheidest?'],
    ['Jemand hat sich entschuldigt und tut es wieder. Was tust du?', 'Noch eine Chance geben', 'Erst einmal Abstand halten', 'Was müsste die Person tun, damit du deine Meinung änderst?'],
    ['Du bist richtig wütend. Was hilft dir mehr?', 'Eine Weile allein sein', 'Mit jemandem reden, dem ich vertraue', 'Was dürfen andere zu dir sagen, wenn du wütend bist?'],
    ['Im Spiel zählt ein Tor gegen euch, das keins war. Was tust du?', 'Nachfragen und es erklären', 'Weiterspielen', 'Wie wichtig müsste das Spiel sein, damit du anders handelst?'],
    ['Zwei Freunde waren beide unfair. Wer macht den ersten Schritt?', 'Wer angefangen hat', 'Wer zuerst so weit ist', 'Was passiert, wenn beide warten?']],
  '07': [['In einer Gruppe kommen jeden Tag 200 Nachrichten. Was tust du?', 'Stumm schalten', 'Austreten', 'Welche Gruppe würdest du anders behandeln?'],
    ['Ein Freund postet ein gutes Foto von dir, ohne zu fragen. Was tust du?', 'Es ansprechen', 'Es so lassen', 'Bei welchem Foto würdest du anders entscheiden?'],
    ['Ein Freund hat deine Nachricht gelesen und antwortet nicht. Was tust du?', 'Noch einmal schreiben', 'Warten, bis er antwortet', 'Nach wie vielen Stunden würdest du wechseln?'],
    ['In der Klassengruppe streiten zwei. Was tust du?', 'Etwas in die Gruppe schreiben', 'Morgen in der Schule mit ihnen reden', 'Was müssten sie schreiben, damit du sofort Hilfe holst?'],
    ['Soll die Klassengruppe abends Pause haben?', 'Ja, ab 21 Uhr schreibt niemand', 'Nein, jeder entscheidet selbst', 'Für wen wäre deine Lösung schwierig?']],
  '08': [['Wo liegt das Handy in der Nacht am besten?', 'In einem anderen Zimmer', 'Stumm neben dem Bett', 'Was müsste sich ändern, damit du das andere ausprobierst?'],
    ['Du kommst nach einem langen Schultag nach Hause. Was kommt zuerst?', 'Pause, dann Aufgaben', 'Aufgaben, dann Pause', 'An welchem Tag würdest du es umdrehen?'],
    ['Samstagmorgen ohne Wecker. Was tut dir besser?', 'Lange ausschlafen', 'Aufstehen wie sonst auch', 'Was ändert sich dadurch am Sonntagabend?'],
    ['Du bist müde, und Freunde fragen, ob du rauskommst. Was tust du?', 'Mitgehen', 'Zu Hause bleiben', 'Woran merkst du vorher, was dir guttut?'],
    ['Du hast 30 Minuten Pause. Was lädt dich mehr auf?', 'Etwas mit Bewegung', 'Etwas im Sitzen oder Liegen', 'Nach welchem Fach wäre es umgekehrt?']],
  '09': [['Ein Freund zeigt dir sein Lied. Es gefällt dir nicht. Was tust du?', 'Es ehrlich sagen', 'Etwas nennen, das gut ist', 'Wann wäre das andere besser für die Freundschaft?'],
    ['Zwei Freunde streiten. Was tust du?', 'Beim Klären helfen', 'Mich heraushalten', 'Was müsste passieren, damit du dich umentscheidest?'],
    ['Was ist in einer Freundschaft wichtiger?', 'Sich oft sehen', 'Sich alles sagen können', 'Kann eine Freundschaft ohne das andere halten?'],
    ['Zwei Freunde laden dich für denselben Abend ein. Zu wem gehst du?', 'Zu dem, der zuerst gefragt hat', 'Zu dem, bei dem es wichtiger ist', 'Wie sagst du es dem anderen?'],
    ['Deine beste Freundin ist jetzt oft mit anderen zusammen. Was tust du?', 'Ihr sagen, dass sie mir fehlt', 'Auch mehr mit anderen machen', 'Was müsste sie tun, damit du dich umentscheidest?']],
  '10': [['Über jemanden wird gelacht, und die Person lacht nicht mit. Was tust du?', 'Sofort etwas sagen', 'Danach zur Person gehen', 'Wie müsste die Situation sein, damit du anders handelst?'],
    ['Du willst einer erwachsenen Person etwas Schwieriges erzählen. Wie?', 'Ich sage es persönlich', 'Ich schreibe es auf', 'Bei wem würdest du es anders machen?'],
    ['Jemand aus der Klasse sitzt immer allein. Was tust du?', 'Mich dazusetzen', 'Zuerst fragen, ob das in Ordnung ist', 'Woran merkst du, ob jemand gern allein ist?'],
    ['Jemand wird geärgert und sagt dir: „Erzähl es niemandem.“ Was tust du?', 'Selbst eine erwachsene Person fragen', 'Die Person überreden, mit mir hinzugehen', 'Ab wann sagst du es auf jeden Fall weiter?'],
    ['Ein Freund war gemein zu jemandem. Was tust du zuerst?', 'Mit dem Freund reden', 'Zu der anderen Person gehen', 'Was ist für dich schwerer, und warum?']],
  '11': [['Du hast etwas gut gemacht. Welches Lob ist dir lieber?', 'Vor der ganzen Klasse', 'Unter vier Augen', 'Für welche Leistung würdest du anders wählen?'],
    ['Du kommst bei einer Aufgabe nicht weiter. Was tust du?', 'Allein weiter probieren', 'Gleich um Hilfe bitten', 'Nach wie vielen Minuten würdest du wechseln?'],
    ['Jemand findet etwas an deiner Arbeit nicht gut. Wie soll er es sagen?', 'Direkt und kurz', 'Zuerst sagen, was gut ist', 'Von wem würdest du es anders wollen?'],
    ['Etwas macht dir Spaß, aber du bist nicht besonders gut darin. Was tust du?', 'Einfach so weitermachen', 'Üben, um besser zu werden', 'Was müsste passieren, damit du aufhörst?'],
    ['Auf einem Gruppenfoto gefällst du dir nicht. Die anderen mögen es. Was tust du?', 'Bitten, es zu löschen', 'Bitten, es nicht zu posten', 'Bei welchem Foto wäre die Antwort für dich sofort klar?']],
  '12': [['Wie kannst du zu Hause besser arbeiten?', 'Mit Musik', 'In völliger Ruhe', 'Bei welcher Aufgabe wäre das andere besser?'],
    ['Eine Aufgabe ist schwer, eine ist leicht. Womit fängst du an?', 'Mit der schweren', 'Mit der leichten', 'An welchem Tag würdest du es umdrehen?'],
    ['Dein Freund neben dir redet im Unterricht mit dir. Du kommst nicht mit. Was tust du?', 'Ihn bitten, zu warten', 'Mich woanders hinsetzen', 'Was ist für eure Freundschaft besser?'],
    ['Du brauchst eine Stunde für eine Aufgabe. Wie machst du es?', 'Vier Teile mit kurzen Pausen', 'Alles in einem Stück', 'Was tust du, damit eine Pause kurz bleibt?'],
    ['Was hilft dir mehr beim Zuhören?', 'Etwas in der Hand haben', 'Ein leerer Tisch', 'Was davon könnte andere stören?']],
  '13': [['Jemand sagt etwas Unfaires über eine Gruppe und meint, es war Spaß. Was tust du?', 'Vor allen widersprechen', 'Später allein ansprechen', 'Wer müsste zuhören, damit du anders entscheidest?'],
    ['Zwei Leute neben dir sprechen eine Sprache, die du nicht verstehst. Was tust du?', 'Fragen, worum es geht', 'Sie reden lassen', 'Wann würdest du das andere tun?'],
    ['Eine Lehrperson spricht deinen Namen falsch aus. Was tust du?', 'Es sofort sagen', 'Nach der Stunde hingehen', 'Nach dem wievielten Mal würdest du es anders machen?'],
    ['Bei Freunden gibt es ein Essen, das du nicht kennst. Was tust du?', 'Ein bisschen probieren', 'Freundlich Nein sagen', 'Wie sagst du Nein, ohne jemanden zu verletzen?'],
    ['In einer Gruppe sprechen nicht alle dieselbe Sprache. Welche Regel ist besser?', 'Eine Sprache, die alle verstehen', 'Jeder spricht, wie er will', 'Wer hätte bei deiner Regel einen Nachteil?']],
  '14': [['Die Gruppe will etwas machen, das du nicht willst. Was tust du?', 'Nein sagen und dableiben', 'Nein sagen und gehen', 'Was müsste die Gruppe vorhaben, damit du anders entscheidest?'],
    ['Ein Freund will etwas Gefährliches ausprobieren. Was tust du zuerst?', 'Selbst mit ihm reden', 'Jemanden dazuholen', 'Wie gefährlich müsste es sein, damit du anders entscheidest?'],
    ['Im Schwimmbad springen alle vom hohen Brett. Du hast Angst. Was tust du?', 'Es heute versuchen', 'Heute zuschauen', 'Für wen würdest du springen: für dich oder für die anderen?'],
    ['Du bekommst 50 Euro geschenkt. Was tust du?', 'Kaufen, was ich jetzt will', 'Für etwas Größeres sparen', 'Wie lange könntest du höchstens warten?'],
    ['Ein Freund fährt ohne Helm und sagt: „Das ist meine Sache.“ Was tust du?', 'Es einmal sagen und dann lassen', 'Jedes Mal wieder etwas sagen', 'Ab wann ist es nicht mehr nur seine Sache?']],
  '15': [['Welcher Beruf ist besser?', 'Macht Spaß, bringt weniger Geld', 'Bringt viel Geld, macht weniger Spaß', 'Wie groß müsste der Unterschied sein, damit du wechselst?'],
    ['Du hast dir ein Ziel für dieses Jahr gesetzt. Was tust du?', 'Es anderen erzählen', 'Es für mich behalten', 'Bei welchem Ziel würdest du anders entscheiden?'],
    ['Du darfst dir ein Praktikum aussuchen. Was nimmst du?', 'Etwas, das ich schon mag', 'Etwas, das ich gar nicht kenne', 'Was könntest du beim anderen lernen?'],
    ['Mit 20 Jahren: Was ist dir lieber?', 'In der Nähe der Familie wohnen', 'Weiter weg etwas Neues anfangen', 'Was würdest du am meisten vermissen?'],
    ['Nach der Schule: Was ist dir lieber?', 'Früh arbeiten und Geld verdienen', 'Länger lernen und mehr Auswahl haben', 'Was müsstest du wissen, um sicher zu sein?']],
};

// Wissensfragen eines Heftes aus den Kapiteln: { t, sy, antworten, richtig, x, q }
export function wissen(heft) {
  const aus = [];
  for (const d of Object.values(KOMPASS)) {
    if (heft !== 'alle' && d.heft !== heft) continue;
    for (const T of d.teile) {
      if (T.art === 'quiz') for (const f of T.fragen) aus.push({ art: 'quiz', kopf: T.seiten ? T.t : 'Stimmt das?', t: f.t, antworten: T.seiten ? [T.seiten[1][1], T.seiten[0][1]] : ['stimmt', 'stimmt nicht'], richtig: f.wahr ? 0 : 1, x: f.x, q: f.q });
      if (T.art === 'sortieren' && T.eimer.length <= 4) for (const [t, e, x] of T.dinge) aus.push({ art: 'sortieren', kopf: T.frage || T.t, t, antworten: T.eimer.map((b) => b[2]), richtig: T.eimer.findIndex((b) => b[0] === e), x });
      if (T.art === 'faelle') for (const f of T.faelle) { const o = misch(f.optionen), r = o.findIndex((p) => p[1] === true); if (r >= 0 && o.filter((p) => p[1] === true).length === 1 && o.length <= 4) aus.push({ art: 'faelle', kopf: T.frage || 'Was passt am besten?', t: f.text, antworten: o.map((p) => p[0]), richtig: r, x: o[r][2] }); }
    }
  }
  return aus.filter((f) => f.richtig >= 0 && f.x);
}
// Was schon dran war, kommt erst wieder, wenn alles andere durch ist (die ältesten zuerst)
const marke = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
const frisch = (liste, da, text) => misch(liste).map((x) => [da.lastIndexOf(marke(text(x))), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
function waehle(heft, da) {   // vier Fragen, möglichst verschiedene Arten
  const P = frisch(wissen(heft), da, (f) => f.t), w = []; for (const a of misch(['quiz', 'sortieren', 'faelle'])) { const f = P.find((x) => x.art === a); if (f) w.push(f); }
  for (const f of P) if (w.length < 4 && !w.includes(f)) w.push(f); return misch(w.slice(0, 4));
}

export async function klassenQuiz(G, { stand, sichern }) {
  const da = stand.da = stand.da || [];
  const E = { teams: 3, n: 12, heft: 'alle' }, hefte = [['alle', 'Alle Themen gemischt']].concat(KOMPASS_HEFTE.map((h) => ['' + h[0], '#' + h[0] + ' ' + h[1]]));
  G.werte({});
  for (;;) {   // Einstellungen
    G.seite('<div class="tr-start kq-start"><h2>Klassen-Quiz</h2><p>Sechs Runden an der Tafel. Jedes Team berät sich und zeigt seine Antwort mit den Fingern. Eine Person tippt.</p>' +
      '<div class="kq-zeile"><b>Teams</b><span>' + [2, 3, 4].map((n) => '<button type="button" data-w="t' + n + '" class="' + (E.teams === n ? 'an' : '') + '">' + n + '</button>').join('') + '</span></div>' +
      '<div class="kq-zeile"><b>Personen</b><span><button type="button" data-w="n-" aria-label="weniger">−</button><em>' + E.n + '</em><button type="button" data-w="n+" aria-label="mehr">+</button></span></div>' +
      '<div class="kq-zeile"><b>Thema</b><select class="kq-heft">' + hefte.map(([k, t]) => '<option value="' + k + '"' + (k === E.heft ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div>' +
      '<div class="tr-zwei"><button type="button" class="tr-btn" data-w="weg">Zurück</button><button type="button" class="tr-btn haupt" data-w="los">Los</button></div></div>', 'mitte');
    const s = G.feld.querySelector('select'); s.onchange = () => { E.heft = s.value; }; const w = await G.wahl();
    if (w === 'weg') return null; if (w === 'los') break; if (w[0] === 't') E.teams = Number(w[1]); else E.n = Math.max(3, Math.min(30, E.n + (w === 'n+' ? 1 : -1)));
  }
  const T = TEAMS.slice(0, E.teams).map(([name, farbe]) => ({ name, farbe, p: 0, sicher: [0, 0], abw: [] })), F = waehle(E.heft, da), alleT = E.heft === 'alle' ? Object.values(TIPPS).flat() : TIPPS[E.heft], D = frisch(alleT, da, (t) => t[0]).slice(0, 2), R = [F[0], F[1], { tipp: D[0] }, F[2], F[3], { tipp: D[1] }];
  const kopf = (i) => G.werte({ Runde: (i + 1) + ' / ' + R.length }), leiste = (extra) => '<div class="kq-teams" style="--n:' + T.length + '">' + T.map((t, i) => '<div class="kq-team" style="--t:' + t.farbe + '"><div class="kq-tk"><b>' + t.name + '</b><em>' + t.p + '</em></div>' + (extra ? extra(t, i) : '') + '</div>').join('') + '</div>';
  const uhr = (s) => (G.zeitlos ? '' : '<div class="kq-uhr"><i style="animation-duration:' + s + 's"></i></div>');
  for (let r = 0; r < R.length; r++) {
    const Q = R[r]; kopf(r); da.push(marke(Q.tipp ? Q.tipp[0] : Q.t)); if (da.length > 400) da.splice(0, da.length - 400); sichern();
    if (!Q.tipp) {
      const st = T.map(() => ({ a: -1, e: 0 }));
      G.seite('<div class="kq"><p class="kq-kopf">' + esc(Q.kopf) + '</p><h2 class="kq-f">' + esc(Q.t) + '</h2><div class="kq-ant n' + Q.antworten.length + '">' + Q.antworten.map((a, i) => '<div data-a="' + i + '"><i>' + BU[i] + '</i><span>' + esc(a) + '</span></div>').join('') + '</div>' + uhr(45) + '<p class="kq-hin">Beratet euch. Dann: Antwort und Einsatz. Wer falsch liegt, verliert den Einsatz.</p>' +
        leiste((t, i) => '<div class="kq-w">' + Q.antworten.map((_, j) => '<button type="button" data-w="a' + i + j + '">' + BU[j] + '</button>').join('') + '</div><div class="kq-e"><small>Einsatz</small>' + [1, 2, 3].map((e) => '<button type="button" data-w="e' + i + e + '">' + e + '</button>').join('') + '</div>') + '<div class="kq-unten"><button type="button" class="tr-btn haupt" data-w="auf" disabled>Auflösen</button></div></div>', 'rollt');
      G.zeig({ Q, st });
      for (;;) { const w = await G.wahl(); if (w === 'auf') break; const i = Number(w[1]), v = Number(w[2]); if (w[0] === 'a') st[i].a = v; else st[i].e = v; G.feld.querySelectorAll('[data-w^="' + w[0] + i + '"]').forEach((b) => b.classList.toggle('an', b.dataset.w === w)); G.feld.querySelector('[data-w="auf"]').disabled = st.some((s) => s.a < 0 || !s.e); }
      const vor = T.map((t) => t.p); T.forEach((t, i) => { const ok = st[i].a === Q.richtig; t.p = Math.max(0, t.p + (ok ? st[i].e : -st[i].e)); if (st[i].e === 3) { t.sicher[1]++; if (ok) t.sicher[0]++; } });
      G.ton('fertig'); G.feld.querySelectorAll('[data-a]').forEach((d) => d.classList.add(Number(d.dataset.a) === Q.richtig ? 'ja' : 'nein'));
      const u = G.feld.querySelector('.kq-uhr'); if (u) u.remove(); G.feld.querySelector('.kq-hin').outerHTML = '<p class="kq-x">' + esc(Q.x) + (Q.q ? ' <small>(' + esc(Q.q) + ')</small>' : '') + '</p>';
      G.feld.querySelectorAll('.kq-team').forEach((el, i) => { const ok = st[i].a === Q.richtig, d = T[i].p - vor[i]; el.classList.add(ok ? 'ja' : 'nein'); el.querySelector('.kq-tk em').textContent = T[i].p; el.querySelector('.kq-w').innerHTML = '<span class="kq-d">' + BU[st[i].a] + ' · ' + (d > 0 ? '+' + d : d < 0 ? '−' + -d : '0') + '</span>'; el.querySelector('.kq-e').remove(); });
      G.feld.querySelector('.kq-unten').innerHTML = '<button type="button" class="tr-btn haupt" data-w="w">Weiter</button>'; G.feld.scrollTop = 0; await G.wahl();
    } else {
      const [sit, a, b, frage] = Q.tipp, tip = T.map(() => Math.round(E.n / 2)); let hand = 0;
      const oben = '<p class="kq-kopf">Klassen-Tipp: Hier gibt es kein Richtig oder Falsch.</p><h2 class="kq-f">' + esc(sit) + '</h2><div class="kq-ant n2"><div class="ta"><i>A</i><span>' + esc(a) + '</span></div><div class="tb"><i>B</i><span>' + esc(b) + '</span></div></div>';
      G.seite('<div class="kq">' + oben + '<p class="kq-hin">Entscheide erst still für dich. Dann tippt jedes Team: <b>Wie viele von ' + E.n + ' wählen A?</b></p>' + leiste((t, i) => '<div class="kq-z"><button type="button" data-w="-' + i + '" aria-label="weniger">−</button><strong>' + tip[i] + '</strong><button type="button" data-w="+' + i + '" aria-label="mehr">+</button></div>') + '<div class="kq-unten"><button type="button" class="tr-btn haupt" data-w="ab">Abstimmen</button></div></div>', 'rollt'); G.zeig({ Q, tip });
      for (;;) { const w = await G.wahl(); if (w === 'ab') break; const i = Number(w[1]); tip[i] = Math.max(0, Math.min(E.n, tip[i] + (w[0] === '+' ? 1 : -1))); G.feld.querySelectorAll('.kq-z strong')[i].textContent = tip[i]; }
      G.seite('<div class="kq">' + oben + '<p class="kq-hin gross">Alle schließen die Augen. Dann: <b>Hand hoch für A.</b><br>Eine Person zählt.</p><div class="kq-z breit"><button type="button" data-w="-" aria-label="weniger">−</button><strong>0</strong><button type="button" data-w="+" aria-label="mehr">+</button><span>Hände für A</span></div><div class="kq-unten"><button type="button" class="tr-btn haupt" data-w="auf">Auflösen</button></div></div>', 'rollt');
      for (;;) { const w = await G.wahl(); if (w === 'auf') break; hand = Math.max(0, Math.min(E.n, hand + (w === '+' ? 1 : -1))); G.feld.querySelector('.kq-z strong').textContent = hand; }
      const pkt = tip.map((x) => { const d = Math.abs(x - hand); return d === 0 ? 3 : d <= Math.max(1, E.n * 0.1) ? 2 : d <= Math.max(1, E.n * 0.25) ? 1 : 0; }); T.forEach((t, i) => { t.p += pkt[i]; t.abw.push(Math.abs(tip[i] - hand)); });
      G.ton('fertig'); G.seite('<div class="kq">' + oben + '<div class="kq-bal"><u style="width:' + Math.max(8, hand / E.n * 100) + '%">' + hand + '</u><s>' + (E.n - hand) + '</s></div>' + leiste((t, i) => '<span class="kq-d">Tipp ' + tip[i] + ' · +' + pkt[i] + '</span>') + '<div class="kq-wechsel"><small>Jetzt reden: eine Minute zu zweit, dann in der Runde</small><b>' + esc(frage) + '</b></div><div class="kq-unten"><button type="button" class="tr-btn haupt" data-w="w">Weiter</button></div></div>', 'rollt'); await G.wahl();
    }
  }
  const best = Math.max(...T.map((t) => t.p)), S = T.slice().sort((x, y) => y.p - x.p), komma = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  G.werte({}); G.ton('fertig'); G.seite('<div class="tr-start kq-ende"><h2>' + (S.filter((t) => t.p === best).length > 1 ? 'Gleichstand' : 'Team ' + S[0].name + ' gewinnt') + '</h2><div class="kq-tab">' + S.map((t) => '<div style="--t:' + t.farbe + '"><b>' + t.name + '</b><em>' + t.p + '</em><span>' + (t.sicher[1] ? 'Mit Einsatz 3: ' + t.sicher[0] + ' von ' + t.sicher[1] + ' richtig.' : 'Nie 3 Punkte gesetzt.') + ' Klassen-Tipp: im Schnitt ' + komma((t.abw[0] + t.abw[1]) / 2) + ' daneben.</span></div>').join('') + '</div><div class="kq-wechsel"><small>Zum Schluss</small><b>Wobei wart ihr euch sicher und lagt trotzdem falsch?</b></div><div class="tr-zwei"><button type="button" class="tr-btn" data-w="weg">Übersicht</button><button type="button" class="tr-btn haupt" data-w="neu">Neue Fragen</button></div></div>', 'mitte');
  if ((await G.wahl()) === 'neu') return klassenQuiz(G, { stand, sichern }); return true;
}
