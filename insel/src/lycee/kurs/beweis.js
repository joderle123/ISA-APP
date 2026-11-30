// BEWEIS-3 „Wiegt das was?“ – REAL TALK #04, Stunde 3. Auftrag 29.11.2026.
// Die Stunde: Stimmt der Satz – oder fühlt er sich nur wahr an? Beweis (kann man sehen oder zählen), Gefühl, Meinung.
// Lios Satz „Ich bin dumm“ kommt auf die Lineal-Wippe: Nur Beweise bekommen eine Münze. Gefühle und Meinungen kommen auf den
// Lautsprecher – laut, aber ohne Gewicht. Am Ende ein Satz für Lio, der beide Seiten trägt. Das Spiel macht daraus:
//   1 Zeigen oder fühlen? – Tempo-Runde mit acht Sätzen: Beweis, Gefühl oder Meinung?
//   2 Lio auf der Wippe – zehn Karten. Beweise auf die Wippe, alles andere auf den Lautsprecher. Wie kippt sie?
//   3 Ein Satz, der beide Seiten trägt – für Lio. Dann dein eigener Prüfstand (nur für dich).
// Fakt: Baumeister et al. 2001 (Review of General Psychology) – Schlechtes bleibt stärker hängen als Gutes.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite, quiz } from './bausteine.js';

const CODE = 'BEWEIS-3';
const ARTEN = ['👆 kann man sehen oder zählen', '❤️ ein Gefühl oder Gedanke', '🗣 jemand sagt das'];
export const ZEIGEN = [
  ['Lio hat 22 Punkte.', 0], ['Ich fühle mich dumm.', 1], ['Alle sagen, er ist faul.', 2], ['Er hat zwei Fahrräder repariert.', 0],
  ['Ich bin so peinlich.', 1], ['Der Trainer sagt, ich bin zu langsam.', 2], ['Ich bin dreimal zu spät gekommen.', 0], ['Keiner mag mich.', 1],
];
// Lio-Karten: art beweis (seite stimmt/nicht), gefuehl, meinung
export const LIO = [
  { t: '22 von 60 Punkten im Mathetest.', art: 'beweis', seite: 'stimmt' },
  { t: 'Sieben Punkte mehr als beim letzten Test.', art: 'beweis', seite: 'nicht' },
  { t: 'Fühlt sich dumm.', art: 'gefuehl' },
  { t: 'Repariert jedes Fahrrad im Viertel.', art: 'beweis', seite: 'nicht' },
  { t: 'Der Cousin sagt: „Du checkst nichts.“', art: 'meinung' },
  { t: 'Durfte beim Schulfest allein an die Kasse.', art: 'beweis', seite: 'nicht' },
  { t: 'Hat im Test drei Aufgaben nicht verstanden.', art: 'beweis', seite: 'stimmt' },
  { t: '„Alle denken, Lio ist faul.“', art: 'meinung' },
  { t: 'Erklärt seiner Schwester die Uhr.', art: 'beweis', seite: 'nicht' },
  { t: 'Lio sagt: „War ja klar.“', art: 'gefuehl' },
];
const LINKS = [['schwer', 'Mathe fällt mir schwer.'], ['luecken', 'In Mathe habe ich noch Lücken.'], ['dumm', 'Ich bin halt dumm.']];
const RECHTS = [['rad', 'Fahrräder kann ich.'], ['besser', 'Und ich werde besser – sieben Punkte mehr.'], ['egal', 'Aber das ist eh egal.']];
const FRAGEN_GRUPPE = ['Lob oder fieser Spruch – was bleibt länger hängen?', 'Warum ist der Lautsprecher so laut, obwohl er nichts wiegt?', 'Welcher Satz fühlt sich an wie ein Beweis – und ist keiner?'];

export function beweisSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Zeigen oder fühlen? ----------
  const zeigen = () => quiz(R, { kicker: 'Teil 1 · Zeigen oder fühlen?', titel: 'Beweis, Gefühl oder Meinung?', intro: 'Ein Beweis kann man sehen oder zählen. Ein Gefühl ist echt – aber kein Beweis. Und manches sagt nur jemand. Acht Sätze – was ist was?',
    fragen: ZEIGEN.map(([t, r]) => ({ t: '„' + t + '“', antworten: ARTEN, richtig: r, sy: '🤔', warum: ['Das kann man nachzählen oder sehen – ein Beweis.', 'Das ist ein Gefühl. Es ist echt – aber kein Beweis.', 'Das sagt jemand. Eine Meinung ist kein Beweis.'][r] })), zeit: 12 });

  // ---------- Teil 2: Lio auf der Wippe ----------
  function wippeSvg(l, r, laut) {
    const diff = Math.max(-5, Math.min(5, r - l)), winkel = diff * 4;   // rechts schwerer = rechts runter
    const muenzen = (n, x) => Array.from({ length: n }, (_, i) => '<circle cx="' + (x + (i % 3) * 18 - 18) + '" cy="' + (-14 - Math.floor(i / 3) * 16) + '" r="8" fill="#ffd166" stroke="#b8860b" stroke-width="2"/>').join('');
    return '<svg class="be-wippe" viewBox="-220 -150 440 230"><polygon points="-26,60 26,60 0,10" fill="#7c86a8"/>' +
      '<g style="transform:rotate(' + winkel + 'deg);transition:transform .7s cubic-bezier(.3,1.5,.5,1)">' +
      '<rect x="-200" y="-4" width="400" height="12" rx="6" fill="#c9a26a"/>' +
      '<rect x="-200" y="-10" width="90" height="10" rx="4" fill="#ff8a9a"/><rect x="110" y="-10" width="90" height="10" rx="4" fill="#3ddc97"/>' +
      '<g transform="translate(-155,0)">' + muenzen(l, 0) + '</g><g transform="translate(155,0)">' + muenzen(r, 0) + '</g>' +
      '<text x="-155" y="34" text-anchor="middle" font-size="15" font-weight="900" fill="#ff8a9a">„Ich bin dumm“ stimmt</text><text x="155" y="34" text-anchor="middle" font-size="15" font-weight="900" fill="#3ddc97">stimmt nicht</text></g>' +
      '<g transform="translate(0,-110)" class="be-laut" style="--l:' + laut + '"><text x="0" y="0" text-anchor="middle" font-size="' + (24 + laut * 6) + '">📢</text>' + Array.from({ length: laut }, (_, i) => '<path d="M' + (20 + i * 10) + ' -18 q10 10 0 20" stroke="#ffd166" stroke-width="3" fill="none" opacity="' + (1 - i * 0.15) + '"/>').join('') + '<text x="0" y="22" text-anchor="middle" font-size="12" font-weight="900" fill="#a6afc4">Lautsprecher – kein Gewicht</text></g></svg>';
  }
  async function wippe() {
    R.hilfe('Nur Beweise kommen auf die Wippe – auf die Seite, zu der sie passen. Gefühle und Meinungen kommen auf den Lautsprecher: laut, aber ohne Gewicht.');
    await R.einmal('wippe', { emoji: '⚖️', titel: 'Lio auf der Wippe', punkte: ['Lios Satz: „Ich bin dumm.“ Die Wippe ist der Richter.', 'Links: Beweise, dass der Satz stimmt. Rechts: Beweise, dass er nicht stimmt.', 'Gefühle und Meinungen kommen auf den Lautsprecher 📢 – sie sind laut, aber sie wiegen nichts.', 'Zehn Karten. Für jede tippst du, wohin sie gehört.'] });
    let l = 0, r = 0, laut = 0, fehler = 0;
    const el = R.seite('<span class="kr-kicker">Teil 2 · Lio auf der Wippe</span><div class="gz-fall be-fall"><span class="sy">🧑</span><p data-vor>Lio, 12. 22 von 60 Punkten in Mathe. Sein Satz: „Ich bin halt dumm.“</p></div>' +
      '<div class="be-buehne">' + wippeSvg(0, 0, 0) + '</div><div class="be-karte"></div>' +
      '<div class="kr-raster be-ziele">' + [['stimmt', '⬅️ Beweis: Satz stimmt'], ['laut', '📢 Lautsprecher'], ['nicht', 'Beweis: stimmt nicht ➡️']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies die Karte. Ist sie ein Beweis (sehen, zählen)? Dann auf die passende Seite. Gefühl oder Meinung? Auf den Lautsprecher.' });
    for (let i = 0; i < LIO.length; i++) {
      const k = LIO[i];
      el.querySelector('.be-karte').innerHTML = '<div class="be-k"><small>Karte ' + (i + 1) + ' von 10</small><b>' + esc(k.t) + '</b></div>';
      const soll = k.art === 'beweis' ? k.seite : 'laut';
      const erkl = k.art === 'gefuehl' ? 'Ein Gefühl – echt, aber kein Beweis.' : k.art === 'meinung' ? 'Das sagt jemand. Man kann es nicht sehen oder zählen.' : 'Ein Beweis – das kann man sehen oder zählen.';
      // falsch gelegt: die Karte springt zurück – erst wenn sie richtig liegt, bewegt sich die Wippe
      for (;;) {
        const w = (await R.warte(el, '.be-ziele [data-w]')).w;
        if (w === soll) break;
        fehler++;
        const kk = el.querySelector('.be-k'); if (kk) { kk.classList.add('kr-wackelt'); setTimeout(() => kk.classList.remove('kr-wackelt'), 500); }
        el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis schlecht">↩️ <b>Die Karte springt zurück.</b> ' + (w === 'laut' ? 'Das ist kein Gefühl und keine Meinung – das kann man sehen oder zählen.' : soll === 'laut' ? erkl + ' Das wiegt nichts auf der Wippe.' : 'Falsche Seite: Spricht die Karte für den Satz oder dagegen?') + ' Versuch es nochmal.</div>';
        R.ton('falsch'); R.vib(40);
      }
      const ok = true;
      if (soll === 'stimmt') l++; else if (soll === 'nicht') r++; else laut++;
      el.querySelector('.be-buehne').innerHTML = wippeSvg(l, r, laut);
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ ' : (soll === 'laut' ? '✗ <b>Eher Lautsprecher.</b> ' : soll === 'stimmt' ? '✗ <b>Eher links.</b> ' : '✗ <b>Eher rechts.</b> ')) + erkl + '</div>';
      R.ton(soll === 'laut' ? 'trommel' : 'klack'); if (!ok) R.vib(40);
    }
    el.querySelectorAll('.be-ziele .kr-wahl').forEach((b) => { b.disabled = true; });
    el.querySelector('.be-karte').innerHTML = '';
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut"><b>Die Wippe kippt nach rechts: ' + l + ' Beweise dafür, ' + r + ' dagegen.</b> „Ich bin dumm“ stimmt nicht. Was stimmt: Mathe ist gerade schwer. Der Lautsprecher war laut – ' + laut + ' Karten –, aber er wiegt nichts.</div>' +
      R.fakt('Schlechtes bleibt stärker hängen als Gutes: Ein fieser Spruch wiegt im Kopf oft mehr als mehrere Lobe. Darum muss man die guten Beweise extra auf die Wippe legen.', 'Baumeister et al., 2001, Review of General Psychology');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Schau, wie die Wippe steht. Dann tipp „Weiter“.');
    R.ton('melodie2');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { l, r, laut, fehler };
  }

  // ---------- Teil 3: Ein Satz, der beide Seiten trägt ----------
  async function satz() {
    R.hilfe('Bau für Lio einen Satz aus zwei Hälften: links, was schwer ist – rechts, was er kann. Er muss beide Seiten der Wippe tragen.');
    const el = R.seite('<span class="kr-kicker">Teil 3 · Ein Satz für Lio</span><h2 class="kr-h2" data-vor>Bau Lio einen Satz, der beide Seiten trägt.</h2><p class="kr-lead" data-vor>Nicht schönreden. Nicht runtermachen. Beides darf drinstehen.</p>' +
      '<div class="be-bau"><div><small>Was schwer ist</small>' + LINKS.map(([w, t]) => '<button type="button" class="kr-chip" data-l="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div><small>Was er kann</small>' + RECHTS.map(([w, t]) => '<button type="button" class="kr-chip" data-r="' + w + '">' + esc(t) + '</button>').join('') + '</div></div>' +
      '<div class="be-satz"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="fertig" disabled>Satz prüfen ➜</button></div>', { schmal: true, aufgabe: 'Tipp links eine Hälfte und rechts eine Hälfte. Dann „Satz prüfen“.' });
    let a = null, b = null;
    el.addEventListener('click', (e) => {
      const x = e.target.closest('[data-l]:not([disabled])'), y = e.target.closest('[data-r]:not([disabled])'); if (!x && !y) return;
      if (x) { a = x.dataset.l; el.querySelectorAll('[data-l]').forEach((q) => q.classList.toggle('an', q === x)); }
      if (y) { b = y.dataset.r; el.querySelectorAll('[data-r]').forEach((q) => q.classList.toggle('an', q === y)); }
      el.querySelector('.be-satz').innerHTML = '<div class="kt-blase ich"><p>„' + esc([a && LINKS.find((q) => q[0] === a)[1], b && RECHTS.find((q) => q[0] === b)[1]].filter(Boolean).join(' ')) + '“</p></div>';
      const f = el.querySelector('[data-w="fertig"]'); if (f) f.disabled = !(a && b); R.ton('klick');
    });
    await R.warte(el, '[data-w="fertig"]');
    el.querySelectorAll('[data-l],[data-r]').forEach((q) => { q.disabled = true; });
    const gut = a !== 'dumm' && b !== 'egal';
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (gut ? 'gut' : 'schlecht') + '">' + (gut ? '✓ <b>Der Satz trägt beide Seiten.</b> Er ist ehrlich über Mathe – und über die Fahrräder. Den kann Lio glauben.' : (a === 'dumm' ? '„Ich bin halt dumm“ ist wieder der alte Satz – die Wippe hat ihn gerade widerlegt. ' : '') + (b === 'egal' ? '„Ist eh egal“ wirft die guten Beweise weg. ' : '') + 'Probier es mit Hälften, die stimmen.') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = gut ? '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>' : '<button type="button" class="kr-btn haupt" data-w="nochmal">Nochmal bauen</button>';
    R.aufgabe(gut ? 'Lies die Rückmeldung. Dann tipp „Weiter“.' : 'Tipp „Nochmal bauen“.');
    R.ton(gut ? 'melodie2' : 'falsch');
    const { w } = await R.warte(el, '.tk-knoepfe [data-w]');
    if (w === 'nochmal') return satz();
    return { links: a, rechts: b, gut };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const z = (T().zeigen || {}).erg, w = (T().wippe || {}).erg, s = (T().satz || {}).erg;
    return [
      { t: '👆 Zeige-Test', ja: !!z && z.richtig >= 6, x: z ? z.richtig + ' von 8 richtig' : '' },
      { t: '⚖️ Gewogen', ja: !!w && w.fehler <= 2, x: w ? (10 - w.fehler) + ' von 10 Karten richtig gelegt' : '' },
      { t: '🔧 Satz für Lio', ja: !!s && s.gut, x: s ? 'Satz trägt beide Seiten' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: { stuetzt: true, dagegen: true } };
    await fragenSeite(R, { kicker: 'Mein Prüfstand', titel: 'Nur für dich – wenn du willst', lead: 'Denk an deinen alten Satz aus Stunde 2 – oder an einen von jemandem, den du kennst. Du musst ihn nicht aufschreiben.', a, fragen: [
      { id: 'stuetzt', titel: 'Worauf stützt er sich vor allem?', art: 'chips', optionen: [{ w: 'gefuehl', t: '❤️ auf ein Gefühl' }, { w: 'spruch', t: '🗣 auf einen Spruch von jemandem' }, { w: 'beweis', t: '👆 auf etwas, das man sehen oder zählen kann' }] },
      { id: 'dagegen', titel: 'Ein Beweis dagegen – etwas, das man sehen oder zählen kann:', art: 'feld', platz: 'Zum Beispiel: Ich habe letzte Woche …' },
      { id: 'merke', titel: 'Was merkst du dir leichter?', art: 'chips', optionen: [{ w: 'schief', t: 'was schiefging' }, { w: 'geklappt', t: 'was geklappt hat' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Wiegt das was?', datei: 'Wiegt-das-was', qrText: qrText(), text: 'Deine Wippe zum Mitnehmen – mit Platz für deine eigenen Beweise.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'stuetzt', titel: 'Mein alter Satz stützt sich auf', wert: ok(a.stuetzt) ? ({ gefuehl: 'ein Gefühl', spruch: 'einen Spruch von jemandem', beweis: 'etwas, das man sehen oder zählen kann' })[a.stuetzt] : '' },
      { id: 'dagegen', titel: 'Ein Beweis dagegen', wert: ok(a.dagegen) ? a.dagegen : '' },
      { id: 'merke', titel: 'Ich merke mir leichter', wert: ok(a.merke) ? ({ schief: 'was schiefging', geklappt: 'was geklappt hat' })[a.merke] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Wiegt das was?', unter: 'REAL TALK #04 · Stunde 3 · Beweise wiegen', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#3ddc97' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 260;
    // Legende
    [['👆 Beweis', 'kann man sehen oder zählen', '#e8f7ef'], ['❤️ Gefühl', 'echt – aber kein Beweis', '#ffeef0'], ['🗣 Meinung', 'das sagt jemand', '#fff6dc']].forEach(([t, x, f], i) => { const w = (B - 40) / 3, xx = L0 + i * (w + 20); c.fillStyle = f; rund(c, xx, y, w, 110, 20); c.fill(); schrift(c, 28, 900, '#1d2233'); c.fillText(t, xx + 20, y + 46); schrift(c, 20, 700, '#4a5068'); c.fillText(x, xx + 20, y + 84); });
    y += 160;
    // leere Wippe zum Ausfüllen
    const mx = BLATT_B / 2;
    c.fillStyle = '#c9a26a'; rund(c, L0 + 40, y + 200, B - 80, 18, 9); c.fill();
    c.fillStyle = '#7c86a8'; c.beginPath(); c.moveTo(mx - 40, y + 300); c.lineTo(mx + 40, y + 300); c.lineTo(mx, y + 220); c.closePath(); c.fill();
    schrift(c, 22, 900, '#d9485f'); c.fillText('Mein Satz stimmt – Beweise:', L0 + 40, y + 30);
    schrift(c, 22, 900, '#2f8a3e'); c.textAlign = 'right'; c.fillText('Mein Satz stimmt nicht – Beweise:', L0 + B - 40, y + 30); c.textAlign = 'left';
    for (let i = 0; i < 3; i++) { c.strokeStyle = '#c9cede'; c.lineWidth = 2; c.beginPath(); c.moveTo(L0 + 40, y + 70 + i * 40); c.lineTo(mx - 40, y + 70 + i * 40); c.moveTo(mx + 40, y + 70 + i * 40); c.lineTo(L0 + B - 40, y + 70 + i * 40); c.stroke(); }
    schrift(c, 40, 900, '#1d2233'); c.fillText('📢', mx - 20, y + 370); schrift(c, 18, 800, '#8a90a2'); c.textAlign = 'center'; c.fillText('Gefühle und Sprüche: laut, aber kein Gewicht', mx, y + 410); c.textAlign = 'left';
    y += 460;
    const s = (T().satz || {}).erg;
    if (s) { schrift(c, 17, 900, '#8a90a2'); c.fillText('MEIN SATZ FÜR LIO', L0, y); schrift(c, 28, 900, '#1d2233'); y = umbruch(c, '„' + LINKS.find((q) => q[0] === s.links)[1] + ' ' + RECHTS.find((q) => q[0] === s.rechts)[1] + '“', L0, y + 40, B, 36, 2) + 20; }
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 32, B, 30, 2) + 12; });
    if (y < BLATT_H - 200) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn ein alter Satz kommt, frage ich einmal: Kann man das sehen oder zählen? Und lege einen Beweis auf die andere Seite.', L0, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #04 · Gefühle sind echt – als Beweis wiegen sie nichts · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); const s = (T().satz || {}).erg; return ['WIEGT DAS WAS?' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Beweis = sehen oder zählen · Gefühl = echt, kein Beweis · Meinung = jemand sagt das', s ? 'Satz für Lio: ' + LINKS.find((q) => q[0] === s.links)[1] + ' ' + RECHTS.find((q) => q[0] === s.rechts)[1] : '', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].filter(Boolean).join('\n').slice(0, 1200); }
  function eintragSichern() {
    const z = (T().zeigen || {}).erg, w = (T().wippe || {}).erg, s = (T().satz || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Zeigen oder fühlen?', z ? z.richtig + ' von 8 (' + z.punkte + ' Punkte)' : '–'],
      ['Lios Wippe', w ? (10 - w.fehler) + ' von 10 richtig gelegt · ' + w.l + ' dafür, ' + w.r + ' dagegen, ' + w.laut + ' auf dem Lautsprecher' : '–'],
      ['Satz für Lio', s ? '„' + LINKS.find((q) => q[0] === s.links)[1] + ' ' + RECHTS.find((q) => q[0] === s.rechts)[1] + '“' : '–'],
      ['Alter Satz stützt sich auf', ((liste.find((x) => x.id === 'stuetzt') || {}).zeigen && liste.find((x) => x.id === 'stuetzt').wert) || 'nicht geteilt'],
      ['Merkt sich leichter', ((liste.find((x) => x.id === 'merke') || {}).zeigen && liste.find((x) => x.id === 'merke').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '⚖️', kicker: 'REAL TALK #04 · Stunde 3 · Wiegt das was?', titel: 'Wiegt das was?', text: 'Stimmt ein Satz – oder fühlt er sich nur wahr an? Du machst den Zeige-Test, legst Lios Karten auf die Wippe und baust ihm einen Satz, der beide Seiten trägt.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🕶 Brille „Durchblick“ verdient' : 'alle drei = Brille „Durchblick“'); } },
      teile: [
        { id: 'zeigen', t: 'Zeigen oder fühlen?', sy: '👆', x: 'Acht Sätze: Beweis, Gefühl oder Meinung?', lauf: zeigen, marke: (e) => e.richtig + '/8' },
        { id: 'wippe', t: 'Lio auf der Wippe', sy: '⚖️', x: 'Nur Beweise wiegen. Der Rest ist Lautsprecher.', lauf: wippe, marke: (e) => (10 - e.fehler) + '/10' },
        { id: 'satz', t: 'Ein Satz für Lio', sy: '🔧', x: 'Ein Satz, der beide Seiten trägt.', lauf: satz, marke: () => 'gebaut' },
      ],
      schluss: { sy: '📄', t: 'Mein Prüfstand', x: 'Drei Fragen – nur für dich, wenn du willst.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
