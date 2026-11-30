// ALARM-3 „Das erste Signal“ – REAL TALK #02, Stunde 3 „Körper-Alarm“. Auftrag 29.11.2026.
// Die Stunde: Woran merkst du ein Gefühl, bevor es knallt? Körper-Karte (rot = heiß/stark, blau = kalt/schwach),
// Lina lächelt – ihr Gesicht lügt, ihr Körper nicht, und dein Plan für das erste Signal. Das Spiel macht daraus:
//   1 Meine Körper-Karte – Wut, Angst, Freude: Zonen antippen (rot/blau), dann mit der Forschung vergleichen
//   2 Der Signal-Scanner – Lina lächelt. Scanne ihren Körper und finde drei Signale. Was kann sie tun?
//   3 Das erste Signal – drei Situationen eskalieren Schritt für Schritt. Drück STOPP beim ersten Körpersignal.
// Fakt: Nummenmaa et al. 2014 (PNAS) – Körperkarten der Gefühle, über 700 Menschen aus mehreren Ländern.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'ALARM-3';
// Zonen der Körper-Karte (viewBox 0 0 200 400)
const ZONEN = [
  { id: 'kopf', t: 'Kopf', d: 'M100 12 C122 12 136 30 136 52 C136 76 120 92 100 92 C80 92 64 76 64 52 C64 30 78 12 100 12 Z' },
  { id: 'hals', t: 'Hals', d: 'M88 90 L112 90 L114 112 L86 112 Z' },
  { id: 'brust', t: 'Brust', d: 'M60 112 L140 112 C150 116 152 126 150 140 L146 190 L54 190 L50 140 C48 126 50 116 60 112 Z' },
  { id: 'bauch', t: 'Bauch', d: 'M54 190 L146 190 L144 246 C130 256 70 256 56 246 Z' },
  { id: 'armL', t: 'linker Arm', d: 'M50 120 C38 126 32 140 30 160 L22 236 L40 238 L50 170 L54 140 Z' },
  { id: 'armR', t: 'rechter Arm', d: 'M150 120 C162 126 168 140 170 160 L178 236 L160 238 L150 170 L146 140 Z' },
  { id: 'handL', t: 'linke Hand', d: 'M20 238 L42 240 C44 252 40 266 30 268 C18 266 16 252 20 238 Z' },
  { id: 'handR', t: 'rechte Hand', d: 'M158 240 L180 238 C184 252 182 266 170 268 C160 266 156 252 158 240 Z' },
  { id: 'beinL', t: 'linkes Bein', d: 'M58 250 C72 258 92 258 98 256 L94 386 L68 386 Z' },
  { id: 'beinR', t: 'rechtes Bein', d: 'M142 250 C128 258 108 258 102 256 L106 386 L132 386 Z' },
];
const GRUPPE = { armL: 'arme', armR: 'arme', handL: 'haende', handR: 'haende', beinL: 'beine', beinR: 'beine' };
const gr = (z) => GRUPPE[z] || z;
// Was viele Menschen angeben (vereinfacht nach Nummenmaa et al. 2014)
export const KARTEN = [
  { id: 'wut', t: 'Wut', sy: '😠', heiss: ['kopf', 'brust', 'arme', 'haende'], kalt: [], text: 'Bei Wut wird es bei fast allen heiß in Kopf, Brust, Armen und Händen – der Körper macht sich bereit zum Kämpfen.' },
  { id: 'angst', t: 'Angst', sy: '😨', heiss: ['brust', 'bauch'], kalt: ['haende', 'beine'], text: 'Bei Angst spüren viele es in Brust und Bauch – das Herz rast, der Magen zieht sich zusammen. Hände und Beine fühlen sich oft kalt oder schwach an.' },
  { id: 'freude', t: 'Freude', sy: '😄', heiss: ['kopf', 'hals', 'brust', 'bauch', 'arme', 'haende', 'beine'], kalt: [], text: 'Freude ist das einzige Gefühl, das bei fast allen den ganzen Körper warm macht – von Kopf bis Fuß.' },
];
export const SCAN = [
  { z: 'bauch', t: 'Ein Stein im Magen', echt: true },
  { z: 'handL', t: 'Eiskalte Hände', echt: true, auch: 'handR' },
  { z: 'kopf', t: 'Das Gesicht lächelt. Sieht alles okay aus.', echt: false },
  { z: 'brust', t: 'Sie hält die Luft an', echt: true },
  { z: 'beinL', t: 'nichts Besonderes', echt: false, auch: 'beinR' },
  { z: 'hals', t: 'ein Kloß im Hals', echt: true },
  { z: 'armL', t: 'nichts Besonderes', echt: false, auch: 'armR' },
];
export const LAEUFE = [
  { id: 'foul', t: 'Fußball in der Pause', sy: '⚽', gef: 'Wut', passt: ['atmen', 'raus', 'faeuste', 'sagen'], schritte: [
    { t: 'Ihr spielt. Es steht 2:2. Alles gut.', signal: false },
    { t: 'Ben foult dich. Der Schiri pfeift nicht. Dein Kiefer wird hart.', signal: true },
    { t: 'Deine Hände werden zu Fäusten.', signal: true },
    { t: 'Ben grinst: „Heul doch.“ Dein Kopf wird heiß.', signal: true },
    { t: 'Du stehst direkt vor ihm. Du schreist.', signal: true },
    { t: 'Ihr schubst euch. Frau Kremer pfeift. Beide raus.', signal: true },
  ] },
  { id: 'referat', t: 'Referat in Deutsch', sy: '🎤', gef: 'Angst', passt: ['atmen', 'faeuste', 'sagen', 'handy'], schritte: [
    { t: 'Montag. Du weißt: Freitag ist dein Referat.', signal: false },
    { t: 'Donnerstagabend. Du gehst ins Bett.', signal: false },
    { t: 'Du kannst nicht einschlafen. Dein Bauch zieht sich zusammen.', signal: true },
    { t: 'Freitag früh: Du hast keinen Hunger. Die Hände sind kalt.', signal: true },
    { t: 'Du stehst vorne. Dein Herz rast, die Stimme zittert.', signal: true },
    { t: 'Dein Kopf ist leer. Du rennst raus.', signal: true },
  ] },
  { id: 'chat', t: 'Der Klassenchat', sy: '📱', gef: 'Wut', passt: ['atmen', 'raus', 'handy', 'sagen'], schritte: [
    { t: 'Abends. Im Klassenchat geht es um die Party am Samstag.', signal: false },
    { t: 'Jemand schickt ein Foto von dir – von früher, peinlich.', signal: false },
    { t: 'Drei Leute schicken 😂. Du starrst aufs Handy.', signal: false },
    { t: 'Dein Gesicht wird heiß. Deine Finger zittern beim Tippen.', signal: true },
    { t: 'Du schreibst: „Lösch das, sonst …“ Dann Beleidigungen.', signal: true },
    { t: 'Am nächsten Tag: Screenshot bei der Klassenlehrerin.', signal: true },
  ] },
];
const TATEN = [
  { w: 'atmen', t: 'lang ausatmen', sy: '🌬' },
  { w: 'raus', t: 'kurz rausgehen', sy: '🚪' },
  { w: 'faeuste', t: 'Fäuste anspannen, loslassen', sy: '✊' },
  { w: 'sagen', t: 'jemandem Bescheid sagen', sy: '🗣' },
  { w: 'handy', t: 'Handy weglegen', sy: '📵' },
];
const FRAGEN_GRUPPE = ['Wo sitzt Wut bei dir zuerst – bevor du etwas sagst?', 'Kennt ihr das: lächeln, obwohl es innen ganz anders aussieht?', 'Welches erste Signal ist bei euch am lautesten?'];

export function alarmSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const farbe = (s) => (s === 'rot' ? '#ff5d5d' : s === 'blau' ? '#4d9dff' : 'rgba(255,255,255,.12)');
  const koerperSvg = (bem = {}, { klein = false, gesicht = '' } = {}) => '<svg class="al-koerper' + (klein ? ' klein' : '') + '" viewBox="0 0 200 400" role="img" aria-label="Körper-Karte">' +
    ZONEN.map((z) => '<path class="al-zone" data-z="' + z.id + '" d="' + z.d + '" fill="' + farbe(bem[z.id]) + '" stroke="rgba(255,255,255,.55)" stroke-width="2"/>').join('') + gesicht + '</svg>';

  // ---------- Teil 1: Meine Körper-Karte ----------
  async function karte() {
    R.hilfe('Tipp einmal = rot (heiß, stark). Zweimal = blau (kalt, schwach). Dreimal = wieder leer. Es gibt kein Falsch – es ist deine Karte.');
    await R.einmal('koerperkarte', { emoji: '🗺', titel: 'Deine Körper-Karte', punkte: ['Denk an ein Gefühl. Wo im Körper spürst du es?', 'Tipp eine Stelle einmal: rot = heiß oder stark.', 'Tipp nochmal: blau = kalt oder schwach. Nochmal: wieder leer.', 'Es gibt kein Falsch. Danach siehst du, was viele andere Menschen angeben.'] });
    const K = stand.karten = stand.karten || {};
    const erg = [];
    for (const k of KARTEN) {
      const bem = K[k.id] = K[k.id] || {};
      const el = R.seite('<span class="kr-kicker">Teil 1 · Meine Körper-Karte · ' + (erg.length + 1) + ' von 3</span><h2 class="kr-h2" data-vor>' + k.sy + ' Denk an ' + esc(k.t) + '.</h2><p class="kr-lead" data-vor>Ein Moment, in dem du ' + (k.id === 'freude' ? 'dich richtig gefreut hast' : k.id === 'wut' ? 'richtig wütend warst' : 'Angst hattest') + '. Wo spürst du es?</p>' +
        '<div class="al-karte"><div class="al-legende"><span><i style="background:#ff5d5d"></i>1× tippen: heiß / stark</span><span><i style="background:#4d9dff"></i>2× tippen: kalt / schwach</span><span><i></i>3× tippen: leer</span></div>' + koerperSvg(bem) + '<div class="al-vergleich"></div></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="fertig" disabled>Fertig – vergleichen ➜</button></div>', { schmal: true, aufgabe: 'Tipp die Stellen an, wo du ' + esc(k.t) + ' spürst: 1× rot (heiß/stark), 2× blau (kalt/schwach). Dann „Fertig – vergleichen“.' });
      const pruef = () => { el.querySelector('[data-w="fertig"]').disabled = !Object.values(bem).some(Boolean); };
      pruef();
      el.addEventListener('click', (e) => {
        const z = e.target.closest('.al-karte > .al-koerper .al-zone'); if (!z) return;
        const id = z.dataset.z; bem[id] = !bem[id] ? 'rot' : bem[id] === 'rot' ? 'blau' : null; if (!bem[id]) delete bem[id];
        z.setAttribute('fill', farbe(bem[id])); R.ton('klick'); pruef(); sichern();
      });
      await R.warte(el, '[data-w="fertig"]');
      el.querySelectorAll('.al-karte > .al-koerper .al-zone').forEach((z) => z.style.pointerEvents = 'none');
      const ref = {}; ZONEN.forEach((z) => { if (k.heiss.includes(gr(z.id))) ref[z.id] = 'rot'; else if (k.kalt.includes(gr(z.id))) ref[z.id] = 'blau'; });
      const gleich = ZONEN.filter((z) => ref[z.id] && bem[z.id] === ref[z.id]).map((z) => gr(z.id));
      el.querySelector('.al-vergleich').innerHTML = '<small>So geben es viele an</small>' + koerperSvg(ref, { klein: true });
      const NAME = { kopf: 'Kopf', hals: 'Hals', brust: 'Brust', bauch: 'Bauch', arme: 'Arme', haende: 'Hände', beine: 'Beine' };
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">' + esc(k.text) + (gleich.length ? ' <b>Bei dir auch: ' + esc([...new Set(gleich)].map((g) => NAME[g]).join(', ')) + '.</b>' : ' <b>Bei dir ist es anders – das ist normal.</b> Jeder Körper meldet sich ein bisschen anders.') + '</div>' +
        (erg.length === 0 ? R.fakt('Forschende haben über 700 Menschen aus mehreren Ländern gebeten, Gefühle auf einen Körper zu malen. Die Karten waren sich erstaunlich ähnlich – egal, woher die Leute kamen.', 'Nummenmaa et al., 2014, PNAS') : '');
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 2 ? 'Nächstes Gefühl ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Vergleich deine Karte mit der kleinen Karte rechts. Dann tipp „' + (erg.length < 2 ? 'Nächstes Gefühl' : 'Weiter') + '“.');
      R.ton('pling');
      el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await R.warte(el, '[data-w="ok"]');
      erg.push({ id: k.id, rot: Object.keys(bem).filter((z) => bem[z] === 'rot').length, blau: Object.keys(bem).filter((z) => bem[z] === 'blau').length, gleich: [...new Set(gleich)].length });
    }
    return { erg, alle: erg.every((x) => x.rot + x.blau > 0) };
  }

  // ---------- Teil 2: Der Signal-Scanner ----------
  async function scanner() {
    R.hilfe('Lina lächelt. Aber ihr Körper sendet Signale. Tipp Stellen an ihrem Körper, um sie zu scannen. Finde drei Signale – mit höchstens vier Scans. Lies den Text genau: Er verrät, wo du suchen musst.');
    await R.einmal('scanner', { emoji: '🔎', titel: 'Der Signal-Scanner', punkte: ['Linas Gesicht lächelt. Aber ihr Körper sagt etwas anderes.', 'Tipp eine Stelle an ihrem Körper: Der Scanner zeigt, was dort los ist.', 'Finde drei Signale. Du hast nur vier Scans – lies den Text genau, er verrät dir, wo.'] });
    const el0 = R.seite('<span class="kr-kicker">Teil 2 · Der Signal-Scanner</span><div class="gz-fall"><span class="sy">🏐</span><p data-vor>Lina, 13. Im Training sagt die Trainerin vor allen: „Aus dir wird nie was.“ Lina sagt: „Okay.“ Und lächelt. Ihre Hand krallt sich um die Wasserflasche. Sie schluckt zweimal. Sie atmet kaum.</p></div>' +
      '<div class="al-scan"><div class="al-scanfig">' + koerperSvg({}, { gesicht: '<path d="M84 60 q16 14 32 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="86" cy="44" r="4" fill="#fff"/><circle cx="114" cy="44" r="4" fill="#fff"/>' }) + '</div>' +
      '<div class="al-funde"><div class="al-scans">Scans übrig: <b>4</b></div><ul></ul></div></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den Text: Was verrät Linas Körper? Tipp dort, um zu scannen. Finde drei Signale mit höchstens vier Scans.' });
    let scans = 4; const funde = []; const gescannt = new Set();
    await new Promise((ok, nein) => {
      R.warte(el0, '[data-w="nie"]').catch(nein);
      el0.addEventListener('click', (e) => {
        const z = e.target.closest('.al-scanfig .al-zone'); if (!z || scans <= 0) return;
        const id = z.dataset.z; const s = SCAN.find((x) => x.z === id || x.auch === id);
        const key = s ? s.z : id;
        if (gescannt.has(key)) { R.meldung('Hier hast du schon gescannt.'); return; }
        gescannt.add(key); scans--;
        el0.querySelector('.al-scans b').textContent = scans;
        const treffer = s && s.echt;
        el0.querySelectorAll('.al-scanfig .al-zone').forEach((x) => { const k2 = SCAN.find((q) => q.z === x.dataset.z || q.auch === x.dataset.z); if ((k2 ? k2.z : x.dataset.z) === key) { x.setAttribute('fill', treffer ? '#ff5d5d' : 'rgba(255,255,255,.3)'); x.classList.add('gescannt'); } });
        el0.querySelector('.al-funde ul').insertAdjacentHTML('beforeend', '<li class="' + (treffer ? 'ja' : '') + '">' + (treffer ? '📡 ' : '· ') + esc(s ? s.t : 'nichts Besonderes') + '</li>');
        if (treffer) funde.push(s.t);
        R.ton(treffer ? 'pling' : 'klick'); if (treffer) R.vib(30);
        if (funde.length >= 3 || scans <= 0) ok();
      });
    });
    el0.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (funde.length >= 3 ? 'gut' : '') + '">' + (funde.length >= 3 ? '✓ <b>Drei Signale gefunden.</b> ' : '<b>' + funde.length + ' von 3 gefunden.</b> Der Text hatte Hinweise: Hand, schlucken, atmen. ') + 'Linas Gesicht hat gelernt zu lächeln. Ihr Körper nicht. Später, allein, zittert sie – und weiß nicht, warum.</div>';
    el0.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies, was Linas Körper sagt. Dann tipp „Weiter“.');
    R.ton(funde.length >= 3 ? 'melodie2' : 'klick');
    await R.warte(el0, '[data-w="ok"]');
    // Was kann Lina tun?
    const el = R.seite('<span class="kr-kicker">Teil 2 · Der Signal-Scanner</span><h2 class="kr-h2" data-vor>Lina merkt den Stein im Magen. Was kann sie tun?</h2>' +
      '<div class="kr-raster">' + [['raus', '🚪', 'Nach dem Training: rausgehen und es jemandem sagen'], ['laecheln', '🙂', 'Weiter lächeln'], ['beissen', '😬', 'Die Zähne zusammenbeißen']].map(([w, sy, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><span class="sy">' + sy + '</span><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wähl, was Lina tun kann. Dann siehst du, was passiert.' });
    const w = (await R.warte(el, '.kr-raster [data-w]')).w;
    el.querySelectorAll('.kr-raster .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
    const FOLGE = { raus: ['Lina sagt es Herrn Kuedes: „Der Satz hat mich voll getroffen.“ Er hört zu. Der Stein wird kleiner. Und die Trainerin hört davon.', 'gut'], laecheln: ['Lina lächelt weiter. Der Stein bleibt. Abends zittert sie wieder – und weiß nicht, warum.', ''], beissen: ['Lina beißt die Zähne zusammen. Nach dem Training hat sie Kopfweh. Der Satz bleibt in ihrem Kopf.', ''] };
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + FOLGE[w][1] + '">' + esc(FOLGE[w][0]) + (w !== 'raus' ? ' <b>Das Signal will etwas sagen:</b> Das hat dich getroffen. Wer es jemandem erzählt, muss es nicht allein tragen.' : '') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies, was passiert. Dann tipp „Weiter“.');
    R.ton(w === 'raus' ? 'melodie2' : 'klick');
    await R.warte(el, '[data-w="ok"]');
    return { funde: funde.length, scans: 4 - scans, tat: w };
  }

  // ---------- Teil 3: Das erste Signal ----------
  async function signal() {
    R.hilfe('Die Geschichte läuft Schritt für Schritt. Drück STOPP, sobald der Körper das erste Signal sendet – nicht zu früh, nicht zu spät.');
    await R.einmal('erstes', { emoji: '🚨', titel: 'Das erste Signal', punkte: ['Eine Situation wird Schritt für Schritt schlimmer.', 'Tipp „Weiter“, um den nächsten Schritt zu sehen.', 'Sobald der Körper ein Signal sendet (Kiefer, Hände, Bauch, Herz …): Drück STOPP.', 'Stopp genau beim ersten Signal im Körper – nicht schon bei der Situation.'] });
    const erg = [];
    for (const l of LAEUFE) {
      const el = R.seite('<span class="kr-kicker">Teil 3 · Das erste Signal · ' + (erg.length + 1) + ' von 3</span><h2 class="kr-h2">' + l.sy + ' ' + esc(l.t) + '</h2>' +
        '<div class="al-leiter">' + l.schritte.map((s, i) => '<div class="al-stufe" data-i="' + i + '"' + (i ? ' hidden' : '') + '><span>' + (i + 1) + '</span><p>' + esc(s.t) + '</p></div>').join('') + '</div>' +
        '<div class="al-druck"><div class="al-balken"><i style="width:0%"></i></div></div><div class="tk-rueck"></div>' +
        '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn" data-w="weiter">Weiter ➜</button><button type="button" class="kr-btn al-stopp" data-w="stopp">🛑 STOPP – erstes Signal!</button></div>', { schmal: true, aufgabe: 'Lies den Schritt. Kommt ein Körpersignal? Dann drück STOPP. Wenn nicht: „Weiter“.' });
      let i = 0, stopp = -1;
      for (;;) {
        const { w } = await R.warte(el, '[data-w]');
        if (w === 'stopp') { stopp = i; break; }
        if (i >= l.schritte.length - 1) break;
        i++;
        const st = el.querySelector('.al-stufe[data-i="' + i + '"]'); st.hidden = false;
        el.querySelector('.al-balken i').style.width = Math.round((i / (l.schritte.length - 1)) * 100) + '%';
        R.ton(i >= 4 ? 'falsch' : 'klick'); if (i >= 4) R.vib(40);
        st.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      const erst = l.schritte.findIndex((s) => s.signal);
      const urteil = stopp < 0 ? 'nie' : stopp < erst ? 'frueh' : stopp === erst ? 'perfekt' : stopp === erst + 1 ? 'knapp' : 'spaet';
      el.querySelectorAll('.al-stufe').forEach((s, k) => { s.hidden = false; s.classList.toggle('signal', l.schritte[k].signal); s.classList.toggle('erst', k === erst); s.classList.toggle('stopp', k === stopp); });
      const TEXT = { perfekt: '✓ <b>Genau beim ersten Signal.</b> Hier hast du noch alle Möglichkeiten.', knapp: '½ <b>Einen Schritt später.</b> Noch okay – aber das erste Signal war früher.', spaet: '<b>Zu spät.</b> Jetzt fährt das Gefühl schon allein. Das erste Signal kam bei Schritt ' + (erst + 1) + '.', frueh: '<b>Wachsam!</b> Aber da war noch kein Körpersignal – nur die Situation. Das erste Signal im Körper kam bei Schritt ' + (erst + 1) + '.', nie: '<b>Kein Stopp.</b> Das erste Signal kam bei Schritt ' + (erst + 1) + '.' };
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (urteil === 'perfekt' ? 'gut' : urteil === 'knapp' || urteil === 'frueh' ? '' : 'schlecht') + '">' + TEXT[urteil] + '</div><h3 class="kt-frage">Was tust du beim ersten Signal?</h3><div class="kr-chips al-taten">' + TATEN.map((t) => '<button type="button" class="kr-chip" data-t="' + t.w + '">' + t.sy + ' ' + esc(t.t) + '</button>').join('') + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '';
      R.aufgabe('Wähl, was du beim ersten Signal tun würdest.');
      R.ton(urteil === 'perfekt' ? 'melodie2' : urteil === 'knapp' ? 'pling' : 'falsch');
      el.querySelector('.tk-rueck').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const tat = (await R.warte(el, '.al-taten [data-t]')).knopf.dataset.t;
      el.querySelectorAll('.al-taten [data-t]').forEach((b) => { b.disabled = true; b.classList.toggle('an', b.dataset.t === tat); });
      const tatT = TATEN.find((t) => t.w === tat).t, passtTat = l.passt.includes(tat);
      el.querySelector('.tk-knoepfe').innerHTML = (passtTat ? '' : '<div class="kr-hinweis" style="flex-basis:100%">Hm – „' + esc(tatT) + '“ hilft hier wenig. Besser passt: ' + esc(l.passt.map((w) => TATEN.find((t) => t.w === w).t).slice(0, 2).join(' oder ')) + '. Damit:</div>') + '<div class="kr-hinweis gut" style="flex:1">Mit „' + esc(passtTat ? tatT : TATEN.find((t) => t.w === l.passt[0]).t) + '“ bei Schritt ' + (erst + 1) + ': ' + (l.id === 'foul' ? 'Das Spiel endet ohne Rauswurf.' : l.id === 'referat' ? 'Der Freitag endet anders: Du hältst das Referat – zittrig, aber du hältst es.' : 'Der Abend endet ohne Beleidigung – und ohne Screenshot.') + '</div><button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 2 ? 'Nächste Situation ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Lies, was dein Stopp ändert. Dann tipp „' + (erg.length < 2 ? 'Nächste Situation' : 'Weiter') + '“.');
      await R.warte(el, '[data-w="ok"]');
      erg.push({ id: l.id, stopp, erst, urteil, tat, passt: l.passt.includes(tat) });
    }
    return { erg, perfekt: erg.filter((x) => x.urteil === 'perfekt').length, gut: erg.filter((x) => x.urteil === 'perfekt' || x.urteil === 'knapp').length };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const k = (T().karte || {}).erg, s = (T().scanner || {}).erg, e = (T().signal || {}).erg;
    return [
      { t: '🗺 Körper-Karte', ja: !!k && k.alle, x: k ? 'drei Gefühle ausgemalt' : '' },
      { t: '🔎 Signal-Scanner', ja: !!s && s.funde >= 3 && s.tat === 'raus', x: s ? s.funde + ' Signale bei Lina' + (s.tat === 'raus' ? ', Hilfe geholt' : '') : '' },
      { t: '🚨 Erstes Signal', ja: !!e && e.perfekt >= 2, x: e ? e.perfekt + ' von 3 genau beim ersten Signal' : '' },
    ];
  }
  const WO = [{ w: 'kopf', t: 'Kopf' }, { w: 'kiefer', t: 'Kiefer / Zähne' }, { w: 'hals', t: 'Hals' }, { w: 'brust', t: 'Brust / Herz' }, { w: 'bauch', t: 'Bauch' }, { w: 'haende', t: 'Hände' }, { w: 'weiss', t: 'weiß nicht' }];
  const name = (v, l) => (l.find((o) => o.w === v) || {}).t || v;
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Mein erstes Signal', titel: 'Zum Schluss', a, fragen: [
      { id: 'wut', titel: 'Wo merkst du Wut zuerst?', art: 'chips', optionen: WO },
      { id: 'angst', titel: 'Wo merkst du Angst zuerst?', art: 'chips', optionen: WO },
      { id: 'tat', titel: 'Mein Plan: Wenn das erste Signal kommt, dann …', art: 'chips', optionen: TATEN.map((t) => ({ w: t.w, t: t.sy + ' ' + t.t })) },
      { id: 'laecheln', titel: 'Kennst du das: lächeln, obwohl es innen anders aussieht?', art: 'chips', optionen: [{ w: 'oft', t: 'oft' }, { w: 'manchmal', t: 'manchmal' }, { w: 'nie', t: 'nie' }], privat: true },
    ], knopf: 'Meine Körper-Karte ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Meine Körper-Karte', datei: 'Meine-Koerper-Karte', qrText: qrText(), text: 'Deine drei Karten und dein Plan für das erste Signal.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !(p[id] ?? (id === 'laecheln')), ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'wut', titel: 'Wut merke ich zuerst', wert: ok(a.wut) ? name(a.wut, WO) : '' },
      { id: 'angst', titel: 'Angst merke ich zuerst', wert: ok(a.angst) ? name(a.angst, WO) : '' },
      { id: 'tat', titel: 'Mein Plan beim ersten Signal', wert: ok(a.tat) ? (TATEN.find((t) => t.w === a.tat) || {}).t || '' : '' },
      { id: 'laecheln', titel: 'Lächeln, obwohl es innen anders ist', wert: ok(a.laecheln) ? a.laecheln : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Meine Körper-Karte', unter: 'REAL TALK #02 · Stunde 3 · Körper-Alarm', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ff8a7a', a2: '#ffd166' });
    const K = stand.karten || {}, L = 70, B = BLATT_B - 140;
    const bw = (B - 60) / 3, bh = bw * 2;
    for (let i = 0; i < KARTEN.length; i++) {
      const k = KARTEN[i], x = L + i * (bw + 30), y = 230;
      c.fillStyle = '#f3f5fa'; rund(c, x, y, bw, bh + 70, 24); c.fill();
      schrift(c, 28, 900, '#1d2233'); c.textAlign = 'center'; c.fillText(k.t, x + bw / 2, y + 44); c.textAlign = 'left';
      const sk = (bh - 20) / 400, ox = x + (bw - 200 * sk) / 2, oy = y + 60;
      c.save(); c.translate(ox, oy); c.scale(sk, sk);
      ZONEN.forEach((z) => { const p = new Path2D(z.d); const s = (K[k.id] || {})[z.id]; c.fillStyle = s === 'rot' ? '#ff5d5d' : s === 'blau' ? '#4d9dff' : '#dfe3ee'; c.fill(p); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke(p); });
      c.restore();
    }
    let y = 230 + bh + 120;
    schrift(c, 18, 800, '#8a90a2'); c.fillText('rot = heiß / stark     blau = kalt / schwach', L, y - 20);
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L, y + 20); schrift(c, 28, 800, '#1d2233'); y = umbruch(c, f.wert, L, y + 56, B, 32, 2) + 10; });
    const e = (T().signal || {}).erg;
    if (e) { schrift(c, 17, 900, '#8a90a2'); c.fillText('ERSTES SIGNAL ERKANNT', L, y + 20); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, e.erg.map((x) => LAEUFE.find((l) => l.id === x.id).t + ': ' + ({ perfekt: 'genau', knapp: 'knapp', spaet: 'zu spät', frueh: 'zu früh', nie: 'kein Stopp' })[x.urteil]).join(' · '), L, y + 54, B, 30, 2) + 10; }
    if (y < BLATT_H - 230) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn mein erstes Signal kommt, mache ich einmal meinen Plan – und schaue, was passiert.', L, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK · Das Gesicht kann lügen, der Körper nicht · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['MEINE KÖRPER-KARTE' + (R.spielerName ? ' · ' + R.spielerName : ''), ...KARTEN.map((k) => k.t + ': heiß ' + Object.keys((stand.karten || {})[k.id] || {}).filter((z) => stand.karten[k.id][z] === 'rot').map((z) => ZONEN.find((q) => q.id === z).t).join(', ')), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const k = (T().karte || {}).erg, s = (T().scanner || {}).erg, e = (T().signal || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const TAT = { raus: 'rausgehen und es sagen', laecheln: 'weiter lächeln', beissen: 'Zähne zusammenbeißen' };
    const lehrer = [
      ['Körper-Karte', k ? k.erg.map((x) => KARTEN.find((q) => q.id === x.id).t + ' ' + x.rot + ' rot / ' + x.blau + ' blau').join(' · ') : '–'],
      ['Signal-Scanner', s ? s.funde + ' von 4 Signalen in ' + s.scans + ' Scans' : '–'],
      ['Lina soll', s ? TAT[s.tat] : '–'],
      ['Erstes Signal', e ? e.erg.map((x) => LAEUFE.find((l) => l.id === x.id).t + ': ' + ({ perfekt: 'genau', knapp: 'knapp', spaet: 'zu spät', frueh: 'zu früh', nie: 'kein Stopp' })[x.urteil]).join(' · ') : '–'],
      ['Taten beim Signal', e ? e.erg.map((x) => (TATEN.find((t) => t.w === x.tat) || {}).t).join(' · ') : '–'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', f.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🚨', kicker: 'REAL TALK #02 · Stunde 3 · Körper-Alarm', titel: 'Das erste Signal', text: 'Dein Körper merkt ein Gefühl, bevor du es merkst. Du malst deine Körper-Karte, scannst Linas Lächeln – und lernst, beim ersten Signal zu stoppen.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '❤️ Sportbrille „Puls“ verdient' : 'alle drei = Sportbrille „Puls“'); } },
      teile: [
        { id: 'karte', t: 'Meine Körper-Karte', sy: '🗺', x: 'Wut, Angst, Freude: Wo spürst du sie?', lauf: karte, marke: () => '3 Karten' },
        { id: 'scanner', t: 'Der Signal-Scanner', sy: '🔎', x: 'Lina lächelt. Ihr Körper nicht.', lauf: scanner, marke: (e) => e.funde + '/4 Signale' },
        { id: 'signal', t: 'Das erste Signal', sy: '🚨', x: 'Drei Situationen. Drück STOPP beim ersten Signal.', lauf: signal, marke: (e) => e.perfekt + '/3 genau' },
      ],
      schluss: { sy: '📄', t: 'Meine Körper-Karte', x: 'Vier kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
