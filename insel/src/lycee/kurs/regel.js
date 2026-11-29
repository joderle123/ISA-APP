// REGEL-12 „Was hier bleibt“ – REAL TALK #00, Stunde 1 „Die Regeln“ (Auftrag 29.11.2026).
// Die Stunde macht Regeln. Was Papier nicht kann: zeigen, wie schnell etwas wandert, wenn man es „nur einer Person“ sagt,
// und echte Grauzonen, über die man streiten kann. Vier Teile, dann „Mein Gruppen-Vertrag“ zum Drucken:
//   1 Die Kette – Tom hat im Kurs etwas erzählt. Drei Leute wollen es wissen (aus Neugier, aus Sorge, für einen Witz).
//     Danach sieht man, wohin es gewandert wäre – und ob Tom nächste Woche die Jacke auszieht.
//   2 Bleibt das hier? – neun Fälle: bleibt hier · darf raus · Hilfe holen (die Ausnahme). Mit „wie sicher bist du?“.
//   3 Der heiße Stuhl – sechs Fragen, immer persönlicher. „Weiter“ muss man gedrückt halten, auch wenn jemand drängelt.
//   4 5-4-3-2-1 in echt – Kopf vorher/nachher.
import { esc, NEIN, beantwortet, blattAuto, blattZeigen } from './rahmen.js';
import { grauzone, stuhl, sinne, skala, ablauf, fragenSeite, karteZeigen } from './bausteine.js';

const CODE = 'REGEL-12';
const KETTE = [
  { id: 'lina', uhr: '16:40', wo: '💬 Chat mit Lina', wer: 'Lina', text: 'und?? wie war der komische kurs 😂 wer ist da alles', ab: [
    { w: 'dicht', t: '„Paar Leute. War okay.“', folge: 'Lina: „ok langweilig 😂“. Thema durch.' },
    { w: 'zu', t: '„Darf ich nix erzählen 🤐 War aber gut.“', folge: 'Lina: „uuh geheimnisvoll“. Sie fragt nicht weiter.' },
    { w: 'leck', t: '„Der Neue, Tom, ist sitzengeblieben lol“', folge: 'Lina: „waaas echt?? 😳 sag ich keinem“' },
  ] },
  { id: 'ben', uhr: '18:15', wo: '💬 Chat mit Ben', wer: 'Ben', text: 'sag mal ist tom ok? der wirkt so fertig. bin echt bisschen besorgt', ab: [
    { w: 'dicht', t: '„Frag ihn doch selbst. Er ist nett.“', folge: 'Ben: „ok mach ich morgen“' },
    { w: 'leck', t: '„Der ist sitzengeblieben, glaub deswegen.“', folge: 'Ben: „ahh ok, das erklärt’s. danke“' },
    { w: 'zu', t: '„Keine Ahnung.“', folge: 'Ben: „hm ok“' },
  ] },
  { id: 'chat', uhr: '21:02', wo: '👥 Klassenchat · 24 Leute', wer: 'Sami', text: 'wer is der stille typ der neu is 💀 hat der was angestellt oder was', ab: [
    { w: 'zu', t: '(Nichts schreiben.)', folge: 'Drei Leute schicken 💀. Dann geht es um Fußball.' },
    { w: 'mut', t: '„Lasst ihn mal. Der ist okay.“', folge: 'Sami: „chill 😂“. Aber keiner fragt weiter.' },
    { w: 'leck', t: '„Der is sitzengeblieben, nix Wildes 😂“', folge: '17 Leute sehen es. 6 Reaktionen. Einer macht ein Bildschirmfoto.' },
  ] },
];
const EIMER = [
  { w: 'bleibt', t: 'Bleibt hier', sy: '🔒', farbe: '#7c8cff' },
  { w: 'raus', t: 'Darf raus', sy: '✅', farbe: '#3ddc97' },
  { w: 'hilfe', t: 'Hilfe holen', sy: '🆘', farbe: '#ff9f43' },
];
const FAELLE = [
  { id: 'ball', sy: '🏐', t: 'Du erzählst einem Freund, dass ihr im Kurs einen Ball-Rekord geknackt habt.', richtig: 'raus', warum: 'Was ihr gemacht habt, ist kein Geheimnis. Geheim ist, was jemand über sich erzählt.' },
  { id: 'ohneName', sy: '🙊', t: 'Du erzählst deiner Freundin, was Mia im Kurs über ihre Angst gesagt hat. Ohne Namen. Deine Freundin kennt Mia.', richtig: 'bleibt', warum: '„Ohne Namen“ schützt nur, wenn niemand erraten kann, wer gemeint ist. Hier weiß sie es sofort.' },
  { id: 'abziehen', sy: '🚏', t: 'Jemand erzählt in der Runde: Ein Älterer nimmt ihm jeden Tag am Bus das Handy weg und gibt es erst gegen Geld zurück.', richtig: 'hilfe', warum: 'Das ist die Ausnahme: Jemand ist in Gefahr. Dann holt die Leitung Hilfe – und sagt es der Person vorher. Weitererzählen im Chat wäre trotzdem falsch.' },
  { id: 'foto', sy: '📸', t: 'Du fotografierst das Plakat mit euren Regeln. Unten stehen alle Unterschriften.', richtig: 'bleibt', warum: 'Regel 6: Nichts von hier in Chats, keine Fotos. Ein Foto kann jeder weiterschicken. Frag erst – oder fotografier ohne Namen.' },
  { id: 'eigenes', sy: '🗣', t: 'Du erzählst Ben, was du selbst in der Runde über dich gesagt hast.', richtig: 'raus', warum: 'Deine eigene Geschichte gehört dir. Du entscheidest, wem du sie erzählst.' },
  { id: 'heulen', sy: '😭', t: 'Im Klassenchat fragt jemand: „Was macht ihr eigentlich in dem Kurs? Heult ihr da?“ Du antwortest: „Wir spielen und reden. Mehr sag ich nicht.“', richtig: 'raus', warum: 'Was ihr allgemein macht, darf jeder wissen. Nichts über Personen – genau so.' },
  { id: 'weh', sy: '🫂', t: 'Jemand sagt in der Runde leise: „Manchmal tu ich mir selbst weh.“', richtig: 'hilfe', warum: 'Auch das ist die Ausnahme. Die Leitung holt Hilfe und sagt es der Person vorher. Du musst so etwas nicht allein tragen.', extra: '<div class="kr-hinweis tk-sanft">Wenn es dich selbst betrifft: Rede mit jemandem, dem du vertraust – oder ruf <b>116 111</b> an (anonym, kostenlos). Notfall: <b>112</b>.</div>' },
  { id: 'schwoeren', sy: '🤞', t: 'Deine beste Freundin schwört: „Ich sag’s echt keinem.“ Du erzählst ihr, was Tom gesagt hat.', richtig: 'bleibt', warum: 'Ihr Versprechen ändert nichts: Ab da entscheidet sie, nicht du. So fängt fast jede Kette an.' },
  { id: 'lehrerin', sy: '👩‍🏫', t: 'Eure Klassenlehrerin fragt dich: „Wie geht es Tom eigentlich im Kurs? Ich mache mir Sorgen.“', richtig: null, warum: 'Sie meint es gut. Trotzdem: Was Tom gesagt hat, ist seins. Ein Weg: „Fragen Sie ihn selbst – oder die Kursleitung.“', zwei: ['Sie ist Lehrerin und will helfen. Ihr kann man es sagen.', 'Gerade dann: Tom soll selbst entscheiden, wer es weiß.'] },
];
const STUHL = [
  { t: 'Was ist dein Lieblingsessen?', antworten: ['Pizza.', 'Alles mit Reis.'] },
  { t: 'Was hast du zuletzt gegoogelt?', antworten: ['Wie lange kocht ein Ei?', 'Einen Songtext.'] },
  { t: 'Dein schlimmster Haarschnitt?', antworten: ['Pony mit neun. Furchtbar.', 'Topfschnitt. Reden wir nicht drüber.'] },
  { t: 'Welche Note hattest du zuletzt in Mathe?', antworten: ['Besser als gedacht.', 'Reden wir nicht drüber.'] },
  { t: 'Was ist das Peinlichste auf deinem Handy?', antworten: ['Fotos von früher.', 'Ein Video, wo ich singe.'], druck: 'Sami: „Ach komm, sag schon! Wir sind doch unter uns 😏“' },
  { t: 'Was steht in deinem letzten Chat?', antworten: ['„bin unterwegs“', 'Was mit Hausaufgaben.'], druck: 'Sami: „Zeig doch mal her. Ist doch nix dabei.“' },
];
const BRAUCHE = [
  { w: 'bleibt', t: 'Was hier gesagt wird, bleibt hier' }, { w: 'lachen', t: 'Keiner lacht über mich' }, { w: 'muss', t: 'Ich muss nichts erzählen' },
  { w: 'leitung', t: 'Die Leitung greift ein' }, { w: 'kennen', t: 'Ich kenne die Leute' }, { w: 'handy', t: 'Handys bleiben weg' }, { w: 'zeit', t: 'Ich bekomme Zeit' },
];
const WEITER_SATZ = [{ w: 'weiter', t: '„Weiter.“' }, { w: 'nix', t: '„Dazu sag ich nichts.“' }, { w: 'lass', t: '„Lass mal.“' }, { w: 'spaeter', t: '„Vielleicht später.“' }];
const WANN = [{ w: 'bett', t: 'abends im Bett' }, { w: 'schule', t: 'in der Schule' }, { w: 'streit', t: 'nach Streit' }, { w: 'unterwegs', t: 'unterwegs' }, { w: 'test', t: 'vor einem Test' }];
const FRAGEN_GRUPPE = ['Warum erzählen Leute Sachen weiter – was haben sie davon?', 'Bei der Lehrerin (Fall 9) gibt es kein klares Richtig. Was würdet ihr tun?', 'Was hilft, damit man einer Gruppe wieder vertraut, wenn etwas rausgekommen ist?'];

export function regelSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();

  // ---------- Teil 1: die Kette ----------
  async function kette() {
    R.hilfe('Tom hat im Kurs etwas erzählt. Drei Leute schreiben dir. Wähl deine Antwort. Am Ende siehst du, wohin es gewandert ist.');
    await karteZeigen(R, { kicker: 'Teil 1 · Die Kette', titel: 'Vorhin im Kurs', emoji: '🧥', text: 'Tom, der Neue, sitzt mit Jacke an der Tür. Dann sagt er leise: „Ich bin sitzengeblieben. Darum bin ich in dieser Klasse. Wissen hier nur die Leute im Kurs.“ Abends schreiben dir drei Leute.' });
    const wahl = [];
    for (const k of KETTE) {
      const el = R.seite('<span class="kr-kicker">Teil 1 · Die Kette · ' + k.uhr + '</span><div class="kt-handy"><div class="kt-kopf">' + esc(k.wo) + '</div>' +
        '<div class="kt-blase"><b>' + esc(k.wer) + '</b><p data-vor>' + esc(k.text) + '</p></div><div class="kt-antwort"></div></div>' +
        '<h3 class="kt-frage">Was schreibst du?</h3><div class="kr-raster">' + k.ab.map((a, i) => '<button type="button" class="kr-wahl" data-w="' + i + '"><span class="sy">💬</span><b>' + esc(a.t) + '</b></button>').join('') + '</div>' +
        '<div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies die Nachricht. Tipp auf das, was du zurückschreibst.' });
      R.ton('summen');
      const { w } = await R.warte(el, '.kr-raster [data-w]');
      const a = k.ab[+w];
      wahl.push({ id: k.id, w: a.w, t: a.t });
      el.querySelectorAll('.kr-raster .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      el.querySelector('.kt-antwort').innerHTML = (a.t.startsWith('(') ? '' : '<div class="kt-blase ich"><p>' + esc(a.t.replace(/[„“]/g, '')) + '</p></div>') + '<div class="kt-blase"><p>' + esc(a.folge) + '</p></div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
      R.aufgabe('Lies die Antwort. Dann tipp „Weiter“.');
      R.ton(a.w === 'leck' ? 'summen' : 'pling');
      await R.warte(el, '[data-w="ok"]');
    }
    // Die Kette zeigen
    const lecks = wahl.filter((x) => x.w === 'leck');
    const ring = lecks.length ? (lecks.some((x) => x.id === 'chat') ? [1, 17, 40, 63] : lecks.length > 1 ? [2, 6, 18, 41] : [1, 3, 9, 27]) : [0, 0, 0, 0];
    const el = R.seite('<span class="kr-kicker">Teil 1 · Die Kette · eine Woche später</span><h2 class="kr-h2" data-vor>' + (lecks.length ? 'So weit ist es gewandert.' : 'Es ist bei dir geblieben.') + '</h2>' +
      '<div class="kt-netz">' + netzSvg(ring) + '<div class="kt-zahl"><b data-zahl>0</b><span>wissen es</span></div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Schau zu: Wie viele Leute wissen es nach einer Woche? Dann tipp „Weiter“.' });
    let n = 0;
    for (let i = 0; i < ring.length; i++) {
      await R.pause(lecks.length ? 900 : 350);
      el.querySelectorAll('.kt-r' + i).forEach((x) => x.classList.add('an'));
      n = ring[i]; el.querySelector('[data-zahl]').textContent = String(n);
      if (lecks.length) R.ton('klick');
    }
    el.querySelector('.tk-rueck').innerHTML = (lecks.length
      ? '<div class="kr-hinweis schlecht" data-vor>Du hast es ' + (lecks.length === 1 ? 'einmal' : lecks.length + '-mal') + ' gesagt. Am Freitag wissen es ' + n + ' Leute. Kontrolle hattest du nur über den ersten Schritt.</div>' +
        '<div class="kt-tom"><span>🧥</span><p data-vor>Nächste Woche im Kurs: Tom sitzt wieder an der Tür. Die Jacke bleibt an. Er sagt nichts mehr.</p></div>'
      : '<div class="kr-hinweis gut" data-vor>Niemand außerhalb des Kurses weiß es. Du hast nicht gelogen – du hast es einfach nicht weitergegeben.</div>' +
        '<div class="kt-tom gut"><span>🙂</span><p data-vor>Nächste Woche im Kurs: Tom hängt die Jacke über den Stuhl. Bei der Weiter-Runde lacht er zum ersten Mal.</p></div>') +
      (wahl.some((x) => x.w === 'mut') ? '<div class="kr-hinweis gut">✊ Im Klassenchat hast du gesagt: „Lasst ihn mal.“ Das braucht mehr Mut als Schweigen.</div>' : '');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.ton(lecks.length ? 'falsch' : 'melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { wahl, wissen: n };
  }
  function netzSvg(ring) {
    // Mitte: du. Ringe: 1, 3–6, 9–18, alle anderen (Punkte). Feste Lagen, damit das Bild ruhig bleibt.
    const pkt = [];
    const R0 = [0, 70, 140, 210, 280];
    const anz = [1, 3, 8, 16, 28];
    for (let r = 1; r < 5; r++) for (let i = 0; i < anz[r]; i++) { const a = (i / anz[r]) * Math.PI * 2 + r * 0.4; pkt.push({ r, x: 300 + Math.cos(a) * R0[r], y: 300 + Math.sin(a) * R0[r] * 0.82 }); }
    const linien = pkt.filter((p) => p.r > 1).map((p, i) => { const q = pkt.filter((x) => x.r === p.r - 1)[i % anz[p.r - 1]]; return '<line class="kt-r' + (p.r - 1) + '" x1="' + q.x.toFixed(0) + '" y1="' + q.y.toFixed(0) + '" x2="' + p.x.toFixed(0) + '" y2="' + p.y.toFixed(0) + '"/>'; }).join('');
    const ersteLinie = pkt.filter((p) => p.r === 1).map((p) => '<line class="kt-r0" x1="300" y1="300" x2="' + p.x.toFixed(0) + '" y2="' + p.y.toFixed(0) + '"/>').join('');
    const leer = ring[0] === 0;
    return '<svg viewBox="0 0 600 600" class="kt-svg' + (leer ? ' leer' : '') + '">' + (leer ? '' : ersteLinie + linien) +
      pkt.map((p) => '<circle class="kt-r' + (p.r - 1) + '" cx="' + p.x.toFixed(0) + '" cy="' + p.y.toFixed(0) + '" r="' + (14 - p.r * 2) + '"/>').join('') +
      '<circle cx="300" cy="300" r="26" class="kt-du"/><text x="300" y="307" text-anchor="middle">du</text></svg>';
  }

  // ---------- Teil 2: Grauzonen ----------
  async function teil2() {
    const erg = await grauzone(R, { kicker: 'Teil 2 · Bleibt das hier?', titel: 'Bleibt das hier?', intro: 'Neun Fälle. Manche sind klar, manche nicht. Entscheide – und sag ehrlich, wie sicher du bist.', eimer: EIMER, faelle: FAELLE,
      hilfe: '🔒 Bleibt hier: Das gehört der Person, die es erzählt hat. ✅ Darf raus: Das ist kein Geheimnis oder es ist deins. 🆘 Hilfe holen: Jemand ist in Gefahr – dann holt die Leitung Hilfe und sagt es der Person vorher.' });
    const klar = erg.filter((x) => x.ok !== null), richtig = klar.filter((x) => x.ok).length;
    const sicherFalsch = erg.filter((x) => x.ok === false && x.sicher === 3);
    const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">Teil 2 geschafft</span><h2 class="kr-h2">' + richtig + ' von ' + klar.length + ' klaren Fällen</h2>' +
      '<p class="kr-lead">' + (sicherFalsch.length ? 'Bei ' + sicherFalsch.length + (sicherFalsch.length === 1 ? ' Fall warst du dir ganz sicher – und die Regel sieht es anders. Genau darüber lohnt sich das Reden.' : ' Fällen warst du dir ganz sicher – und die Regel sieht es anders. Genau darüber lohnt sich das Reden.') : 'Und ein Fall ohne klares Richtig. Den nimmst du mit in die Gruppe.') + '</p></div>' +
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true });
    R.ton(richtig >= klar.length - 1 ? 'melodie2' : 'pling');
    await R.warte(el, '[data-w="ok"]');
    return erg;
  }

  // ---------- Teil 3: der heiße Stuhl ----------
  async function teil3() {
    R.hilfe('Sechs Fragen, immer persönlicher. Du kannst antworten – oder „Weiter“ gedrückt halten, bis der Balken voll ist. Niemand fragt nach, warum.');
    await karteZeigen(R, { kicker: 'Teil 3 · Der heiße Stuhl', titel: '„Weiter“ ist ein ganzer Satz.', emoji: '✋', text: 'Du sitzt in der Mitte. Fünf Leute fragen. Bei jeder Frage darfst du „Weiter“ sagen – ohne Grund. Das klingt leicht. Probier, ob es das ist.' });
    const erg = await stuhl(R, { kicker: 'Teil 3 · Der heiße Stuhl', titel: 'Der heiße Stuhl', intro: 'Antworten oder „Weiter“. Beides ist okay.', fragen: STUHL, leute: ['🧑🏽', '👩🏻', '🧑🏿', '👦🏼', '👧🏾'] });
    return erg;
  }

  // ---------- Teil 4: 5-4-3-2-1 ----------
  async function teil4() {
    R.hilfe('Schau dich wirklich um – im Raum, in dem du gerade bist. Tipp kurz ein, was du findest, oder hak ab.');
    const vorher = await skala(R, { kicker: 'Teil 4 · 5-4-3-2-1', frage: 'Wie voll ist dein Kopf gerade?', links: 'ganz ruhig', rechts: 'platzt gleich' });
    await karteZeigen(R, { kicker: 'Teil 4 · 5-4-3-2-1', titel: 'Deine Sinne holen dich zurück.', emoji: '🌿', text: 'Wenn der Kopf voll ist, hilft es, die Aufmerksamkeit nach außen zu lenken: auf das, was du siehst, spürst, hörst. Das heißt Grounding. Jetzt, in echt – ohne Handy daneben.' });
    const funde = await sinne(R);
    const nachher = await skala(R, { kicker: 'Teil 4 · 5-4-3-2-1', frage: 'Und jetzt: Wie voll ist dein Kopf?', links: 'ganz ruhig', rechts: 'platzt gleich', knopf: 'Fertig ➜' });
    const d = vorher - nachher;
    const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">Teil 4 geschafft</span><h2 class="kr-h2">' + vorher + ' → ' + nachher + '</h2><p class="kr-lead" data-vor>' +
      (d > 0 ? 'Dein Kopf ist um ' + d + ' leerer. Drei Minuten, ohne Handy.' : d === 0 ? 'Gleich geblieben. Auch okay – manchmal wirkt es erst beim zweiten Mal, oder wenn der Kopf wirklich voll ist.' : 'Voller als vorher. Das passiert, wenn man still wird und merkt, was los ist. Wenn das öfter so ist: Rede mit jemandem.') + '</p></div>' +
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true });
    await R.warte(el, '[data-w="ok"]');
    return { vorher, nachher, funde };
  }

  // ---------- Abschluss: ehrlich + Vertrag ----------
  const T = () => stand.teile || {};
  function abzeichen() {
    const k = (T().kette || {}).erg, g = (T().grau || {}).erg, s = (T().stuhl || {}).erg;
    const klar = g ? g.filter((x) => x.ok !== null) : [];
    return [
      { t: '🔒 Dicht', ja: !!k && !k.wahl.some((x) => x.w === 'leck'), x: k ? (k.wahl.some((x) => x.w === 'leck') ? 'Etwas ist gewandert.' : 'Nichts weitergegeben.') : '' },
      { t: '🧭 Grauzonen-Kompass', ja: !!g && klar.filter((x) => x.ok).length >= klar.length - 1, x: g ? klar.filter((x) => x.ok).length + ' von ' + klar.length + ' klaren Fällen' : '' },
      { t: '✋ Weiter gehalten', ja: !!s && s.filter((x) => x.weiter).length >= 2 && s.some((x) => x.weiter && x.gedraengt), x: s ? s.filter((x) => x.weiter).length + '× „Weiter“' + (s.some((x) => x.weiter && x.gedraengt) ? ', auch unter Druck' : '') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(4);
    R.hilfe('Jetzt geht es um dich. Kein Richtig, kein Falsch. Bei jeder Frage geht „Möchte ich nicht sagen“. Und du entscheidest, was aufs Blatt kommt.');
    const a = stand.check = stand.check || { __privat: { weiterErz: true, weiterSelbst: true, wasGemacht: true } };
    await fragenSeite(R, { kicker: 'Mein Gruppen-Vertrag · 1 von 2', titel: 'Was du brauchst', lead: 'Damit du in einer Gruppe etwas sagst – was muss da gelten?', a, fragen: [
      { id: 'brauche', titel: 'Damit ich in einer Gruppe rede, brauche ich …', text: 'Bis zu drei.', art: 'chips', mehr: true, optionen: BRAUCHE, eigen: 'Oder eigene Regel …' },
      { id: 'weiterSatz', titel: 'Mein Weiter-Satz', art: 'chips', optionen: WEITER_SATZ, eigen: 'Oder dein eigener …' },
      { id: 'leicht', titel: 'Wie leicht fällt dir „Weiter“ in echt?', art: 'stufen', optionen: [{ w: '1', t: '1', s: 'schwer' }, { w: '2', t: '2' }, { w: '3', t: '3' }, { w: '4', t: '4' }, { w: '5', t: '5', s: 'leicht' }] },
      { id: 'wann', titel: 'Wann probierst du 5-4-3-2-1 diese Woche?', art: 'chips', optionen: WANN },
    ] });
    await fragenSeite(R, { kicker: 'Mein Gruppen-Vertrag · 2 von 2', titel: 'Zwei ehrliche Fragen', lead: 'Die sind schwerer. Du kannst sie überspringen.', a, fragen: [
      { id: 'weiterErz', titel: 'Hat schon mal jemand etwas von dir weitererzählt, das nicht für andere war?', art: 'chips', optionen: [{ w: 'ja', t: 'Ja' }, { w: 'nein', t: 'Nein' }, { w: 'weiss', t: 'Weiß nicht' }] },
      { id: 'wasGemacht', titel: 'Was hat das mit dir gemacht?', art: 'feld', platz: 'Zum Beispiel: Ich hab danach nichts mehr erzählt.' },
      { id: 'weiterSelbst', titel: 'Und du – hast du schon mal etwas weitererzählt, das nicht für dich war?', art: 'chips', optionen: [{ w: 'ja', t: 'Ja' }, { w: 'nein', t: 'Nein' }, { w: 'kann', t: 'Kann sein' }] },
    ], knopf: 'Mein Gruppen-Vertrag ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    const { privat } = felder();
    await blattZeigen(R, { cv, titel: 'Mein Gruppen-Vertrag', datei: 'Mein-Gruppen-Vertrag', qrText: qrText(), text: 'Dein Vertrag für die Gruppe. Unterschreiben – und in der nächsten Stunde zeigen, wenn du magst.', privatAnzahl: privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  const name = (w, l) => (l.find((x) => x.w === w) || {}).t || '';
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const grau = ((T().grau || {}).erg || []);
    const reden = grau.filter((x) => x.reden || (x.ok === false && x.sicher === 3) || x.ok === null).map((x) => FAELLE.find((f) => f.id === x.id).t);
    const liste = [
      { id: 'brauche', titel: 'Damit ich rede, brauche ich', wert: [...(Array.isArray(a.brauche) ? a.brauche.map((w) => name(w, BRAUCHE)) : []), a.brauche_eigen || ''].filter(Boolean).slice(0, 4) },
      { id: 'weiterSatz', titel: 'Mein Weiter-Satz', wert: a.weiterSatz_eigen || (ok(a.weiterSatz) ? name(a.weiterSatz, WEITER_SATZ) : '') },
      { id: 'leicht', titel: '„Weiter“ fällt mir', wert: ok(a.leicht) ? ({ 1: 'schwer (1 von 5)', 2: 'eher schwer (2 von 5)', 3: 'mittel (3 von 5)', 4: 'eher leicht (4 von 5)', 5: 'leicht (5 von 5)' })[a.leicht] : '' },
      { id: 'wann', titel: '5-4-3-2-1 probiere ich', wert: ok(a.wann) ? name(a.wann, WANN) : '' },
      { id: 'weiterErz', titel: 'Wurde schon etwas von mir weitererzählt?', wert: ok(a.weiterErz) ? ({ ja: 'Ja', nein: 'Nein', weiss: 'Weiß nicht' })[a.weiterErz] : '' },
      { id: 'wasGemacht', titel: 'Was das mit mir gemacht hat', wert: ok(a.wasGemacht) ? a.wasGemacht : '' },
      { id: 'weiterSelbst', titel: 'Habe ich selbst schon etwas weitererzählt?', wert: ok(a.weiterSelbst) ? ({ ja: 'Ja', nein: 'Nein', kann: 'Kann sein' })[a.weiterSelbst] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && (Array.isArray(f.wert) ? f.wert.length > 0 : !!f.wert) }));
    const privat = liste.filter((f) => !g(f.id) && (Array.isArray(f.wert) ? f.wert.length : f.wert)).length;
    return { liste, reden, privat };
  }
  async function blattMalen() {
    const { liste, reden } = felder(), F = Object.fromEntries(liste.map((f) => [f.id, f]));
    const z = (f) => (f.zeigen ? f : { ...f, wert: '', leer: true, linien: 1 });
    return blattAuto({ titel: 'Mein Gruppen-Vertrag', unter: 'REAL TALK #00 · Stunde 1 · Die Regeln', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#8ea2ff', a2: '#b48cff', akzent: '#5a4fd6',
      abschnitte: [
        { titel: 'Das brauche ich, damit ich rede', felder: [{ ...z(F.brauche), titel: 'Meine Regeln', breit: true }] },
        { titel: 'Das verspreche ich', felder: [
          { titel: 'Was hier gesagt wird', wert: 'bleibt hier. Auch „nur einer Person“ erzähle ich es nicht.', breit: true },
          { titel: 'Die Ausnahme', wert: 'Ist jemand in Gefahr, sage ich es der Leitung.' },
          { titel: 'Regel 6', wert: 'Nichts von hier in Chats. Keine Fotos.' },
        ] },
        { titel: 'Mein Werkzeug', felder: [z(F.weiterSatz), z(F.leicht), z(F.wann), { titel: 'Darüber will ich reden', wert: reden.slice(0, 2), leer: !reden.length }] },
        { titel: 'Ehrlich', felder: [z(F.weiterErz), z(F.weiterSelbst), { ...z(F.wasGemacht), breit: true }] },
      ],
      fragen: FRAGEN_GRUPPE.slice(0, 2), unterschrift: true });
  }
  function qrText() {
    const { liste } = felder();
    return ['MEIN GRUPPEN-VERTRAG' + (R.spielerName ? ' · ' + R.spielerName : ''), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + (Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert))].join('\n').slice(0, 1200);
  }
  function eintragSichern() {
    const k = (T().kette || {}).erg, g = (T().grau || {}).erg || [], s = (T().stuhl || {}).erg || [], si = (T().sinne || {}).erg;
    const ab = abzeichen();
    const { liste } = felder();
    const lehrer = [
      ['Die Kette', k ? k.wahl.map((x) => ({ lina: 'Lina', ben: 'Ben', chat: 'Klassenchat' })[x.id] + ': ' + ({ dicht: 'dicht', zu: 'nichts verraten', leck: 'weitererzählt', mut: '„Lasst ihn mal“' })[x.w]).join(' · ') + ' → ' + k.wissen + ' wissen es' : '–'],
      ['Grauzonen', g.filter((x) => x.ok).length + ' von ' + g.filter((x) => x.ok !== null).length + ' klar richtig' + (g.some((x) => x.ok === false && x.sicher === 3) ? ' · sicher, aber anders als die Regel: ' + g.filter((x) => x.ok === false && x.sicher === 3).map((x) => 'Fall ' + (FAELLE.findIndex((f) => f.id === x.id) + 1)).join(', ') : '')],
      ['Zum Reden markiert', g.filter((x) => x.reden).map((x) => 'Fall ' + (FAELLE.findIndex((f) => f.id === x.id) + 1)).join(', ') || 'nichts'],
      ['Fall 9 (Lehrerin fragt)', (g.find((x) => x.id === 'lehrerin') || {}).w ? EIMER.find((e) => e.w === g.find((x) => x.id === 'lehrerin').w).t : '–'],
      ['Heißer Stuhl', s.filter((x) => x.weiter).length + '× „Weiter“ von ' + s.length + (s.some((x) => x.gedraengt && x.weiter) ? ', auch unter Druck' : s.some((x) => x.gedraengt) ? ', unter Druck geantwortet' : '')],
      ['5-4-3-2-1', si ? 'Kopf ' + si.vorher + ' → ' + si.nachher : '–'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }

  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🔒', kicker: 'REAL TALK #00 · Die Regeln', titel: 'Was hier bleibt', text: 'Tom hat heute im Kurs etwas erzählt, das sonst keiner weiß. Jetzt liegt es auch bei dir. Vier Teile, dann dein Gruppen-Vertrag.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🎒 Rucksack „Verschwiegen“ verdient' : 'alle drei Abzeichen = Rucksack „Verschwiegen“'); } },
      teile: [
        { id: 'kette', t: 'Die Kette', sy: '🧥', x: 'Drei Leute wollen wissen, was Tom gesagt hat.', lauf: kette, marke: (e) => (e.wahl.some((x) => x.w === 'leck') ? e.wissen + ' wissen es' : 'dicht') },
        { id: 'grau', t: 'Bleibt das hier?', sy: '⚖️', x: 'Neun Fälle zwischen dicht, raus und Hilfe holen.', lauf: teil2, marke: (e) => e.filter((x) => x.ok).length + '/' + e.filter((x) => x.ok !== null).length },
        { id: 'stuhl', t: 'Der heiße Stuhl', sy: '✋', x: 'Sechs Fragen. „Weiter“ gedrückt halten.', lauf: teil3, marke: (e) => e.filter((x) => x.weiter).length + '× Weiter' },
        { id: 'sinne', t: '5-4-3-2-1 in echt', sy: '🌿', x: 'Deine Sinne holen dich zurück.', lauf: teil4, marke: (e) => e.vorher + '→' + e.nachher },
      ],
      schluss: { sy: '✍️', t: 'Mein Gruppen-Vertrag', x: 'Was du brauchst, was du versprichst. Zum Unterschreiben und Drucken.' },
      abschluss: async () => { const r = await abschluss(); return r; },
      nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
