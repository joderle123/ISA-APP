// STARK-24 „Was nicht drinsteht“ – REAL TALK #01, Stunde 3 „Was du kannst“ (Stärken sehen). Auftrag 29.11.2026.
// Die Stunde: Yusufs Akte zeigt nur, was schiefläuft. Das Spiel lässt Beweise finden, Stärken verschenken – und am Ende
// den eigenen Baum der Stärken gestalten (Idee des Nutzers): Früchte = Stärken mit „weil …“, Wurzeln = was Kraft gibt,
// frei zeichnen, verschieben, Farben. Das Blatt geht per AirDrop, Druck oder QR raus.
//   1 Die Akte – drei Szenen „was nicht drinsteht“: die passende Stärke finden, dann „laut im Unterricht“ umdeuten
//   2 Stärke und Kehrseite – sechs Paare verbinden: Was passiert, wenn es zu viel davon wird?
//   3 Der Stärken-Markt – vier Leute, je zwei Beweise: Karte + „weil …“ verschenken. Am Ende bekommst du selbst eine.
//   4 Mein Baum der Stärken – gestalten, dann drucken
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite, karteZeigen } from './bausteine.js';

const CODE = 'STARK-24';
export const STAERKEN = ['treu', 'mutig', 'lustig', 'geduldig', 'ehrlich', 'hilfsbereit', 'kreativ', 'hartnäckig', 'fair', 'neugierig', 'schnell im Kopf', 'geschickt mit den Händen', 'bleibt ruhig', 'kann zuhören', 'hält Wort', 'gibt nicht auf', 'macht Stimmung', 'sieht, wenn es jemandem schlecht geht', 'kann gut erklären', 'steht für andere ein', 'gut mit Tieren', 'gut mit Kindern'];
const AKTE = ['laut im Unterricht', 'gibt Widerworte', 'zwei Verwarnungen', 'Auf die Frage „Was kannst du gut?“: „Nichts Besonderes.“'];
export const SZENEN = [
  { id: 'schwester', sy: '🏫', uhr: '7:40 · vor der Grundschule', t: 'Yusuf bringt seine kleine Schwester zur Schule. Jeden Tag. Auch im Regen. Er wartet, bis sie drin ist.', karten: ['hält Wort', 'gut mit Kindern', 'lustig', 'schnell im Kopf', 'treu', 'neugierig'], passt: ['hält Wort', 'gut mit Kindern', 'treu'], beleg: 'bringt seine Schwester jeden Tag zur Schule, auch im Regen', warum: 'Jeden Tag, auch im Regen: Darauf kann man sich verlassen.' },
  { id: 'erklaeren', sy: '📐', uhr: 'Mathe, 2. Stunde', t: 'Ein Neuer versteht die Aufgabe nicht. Yusuf erklärt sie ihm. Zweimal. Ohne genervt zu sein.', karten: ['kann gut erklären', 'geduldig', 'mutig', 'macht Stimmung', 'hilfsbereit', 'fair'], passt: ['kann gut erklären', 'geduldig', 'hilfsbereit'], beleg: 'erklärt einem Neuen die Aufgabe – zweimal, ohne genervt zu sein', warum: 'Zweimal erklären, ohne genervt zu sein – das ist Geduld.' },
  { id: 'streit', sy: '📱', uhr: 'Abends, nach einem Streit', t: 'Yusuf schreibt seinem Kumpel als Erster: „Sorry wegen gestern. Fußball morgen?“', karten: ['mutig', 'fair', 'treu', 'kreativ', 'gut mit Tieren', 'schnell im Kopf'], passt: ['mutig', 'fair', 'treu'], beleg: 'schreibt nach einem Streit als Erster', warum: 'Als Erster schreiben braucht Mut – man kann ja abgelehnt werden.' },
];
export const KEHR = [['mutig', 'macht gefährliche Sachen'], ['ehrlich', 'sagt Dinge, die wehtun'], ['hilfsbereit', 'kann nie Nein sagen'], ['lustig', 'nimmt nichts ernst'], ['hartnäckig', 'hört nicht mehr auf andere'], ['bleibt ruhig', 'wirkt, als wäre alles egal']];
export const MARKT = [
  { id: 'lea', n: 'Lea', sy: '🎨', beweise: [['hat beim Brückenbau dreimal neu angefangen', 'beim Brückenbau dreimal neu angefangen hast'], ['hat Tom zugehört, als er Stress hatte', 'Tom zugehört hast, als er Stress hatte']], passt: ['gibt nicht auf', 'hartnäckig', 'kann zuhören', 'sieht, wenn es jemandem schlecht geht'], pb: [['gibt nicht auf', 'hartnäckig'], ['kann zuhören', 'sieht, wenn es jemandem schlecht geht']], reaktion: 'Echt? Ich dachte, ich nerv nur.' },
  { id: 'tom', n: 'Tom', sy: '🧥', beweise: [['hat beim Ball-Rekord alle Namen gemerkt', 'dir beim Ball-Rekord alle Namen gemerkt hast'], ['hat „Weiter“ gesagt, als ihn jemand ausgefragt hat', '„Weiter“ gesagt hast, als dich jemand ausgefragt hat']], passt: ['schnell im Kopf', 'mutig', 'bleibt ruhig'], pb: [['schnell im Kopf'], ['mutig', 'bleibt ruhig']], reaktion: 'Hm. Danke. Das hat noch nie wer gesagt.' },
  { id: 'sara', n: 'Sara', sy: '🛠', beweise: [['hat das kaputte Klebeband mit einer Büroklammer repariert', 'das kaputte Klebeband mit einer Büroklammer repariert hast'], ['hat Ben verteidigt, als alle gelacht haben', 'Ben verteidigt hast, als alle gelacht haben']], passt: ['geschickt mit den Händen', 'kreativ', 'steht für andere ein', 'mutig', 'fair'], pb: [['geschickt mit den Händen', 'kreativ'], ['steht für andere ein', 'mutig', 'fair']], reaktion: 'Oh. Das hast du gesehen?' },
  { id: 'malik', n: 'Malik', sy: '🏀', beweise: [['hat den Neuen in sein Basketball-Team geholt', 'den Neuen in dein Basketball-Team geholt hast'], ['hat beim Lotsen langsam und deutlich gesprochen', 'beim Lotsen langsam und deutlich gesprochen hast']], passt: ['fair', 'hilfsbereit', 'kann gut erklären', 'bleibt ruhig', 'geduldig'], pb: [['fair', 'hilfsbereit'], ['kann gut erklären', 'bleibt ruhig', 'geduldig']], reaktion: 'Okay, okay. Das nehm ich.' },
];
const THEMEN = { fruehling: { t: '🌸 Frühling', himmel: ['#bfe8fb', '#eef9ff'], krone: ['#6fcf74', '#4fb760', '#8fdc85'], frucht: ['#ff6f61', '#ffb35c', '#ffd166', '#ff5e9c', '#b48cff'] }, herbst: { t: '🍂 Herbst', himmel: ['#ffe1bd', '#fff4e6'], krone: ['#f3a04c', '#e07b3a', '#f6c35c'], frucht: ['#c0392b', '#7a3fb0', '#2f6fbf', '#2f9c6b', '#ff5e9c'] }, nacht: { t: '🌙 Nacht', himmel: ['#18214a', '#3a2f6b'], krone: ['#3fa67f', '#2e8a6c', '#5cc39a'], frucht: ['#ffd166', '#ff9f43', '#7cc7ff', '#ff8ad8', '#9ef01a'] } };
const SLOTS = [[0.5, 0.14], [0.28, 0.26], [0.72, 0.26], [0.5, 0.35], [0.15, 0.44], [0.85, 0.44], [0.33, 0.47], [0.67, 0.47], [0.5, 0.58], [0.1, 0.27], [0.9, 0.27], [0.5, 0.25]];
const hell = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6; };
const KRAFT = ['Freunde', 'Musik', 'Sport', 'ein Tier', 'ein Ort', 'eine Person', 'Zocken', 'Draußen sein', 'Glaube', 'Essen'];
const FRAGEN_GRUPPE = ['Kennt ihr das: Andere sehen nur, was schiefgeht? Was steht nicht in eurer Akte?', 'Welche Karte hättest du dir selbst nie gegeben – und warum nicht?', 'Was ist leichter: eine Stärke verschenken oder eine bekommen?'];

// ---------- der Baum: auf jedes Canvas zeichnen (Bildschirm und Blatt) ----------
export function baumZeichnen(c, w, h, { thema = 'fruehling', fruechte = [], wurzeln = [], zeichnung = null }) {
  const T = THEMEN[thema] || THEMEN.fruehling, nacht = thema === 'nacht';
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, T.himmel[0]); g.addColorStop(1, T.himmel[1]);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (nacht) { c.fillStyle = 'rgba(255,255,255,.8)'; [[0.08, 0.06], [0.2, 0.12], [0.86, 0.08], [0.94, 0.18], [0.72, 0.04], [0.04, 0.3]].forEach(([x, y]) => { c.beginPath(); c.arc(x * w, y * h, w * 0.004, 0, Math.PI * 2); c.fill(); }); }
  const boden = h * 0.8, wx = w / 2, holz = nacht ? '#5d4636' : '#7a5236', holz2 = nacht ? '#4a382b' : '#64422b';
  c.fillStyle = nacht ? '#22344f' : '#86c96f'; c.beginPath(); c.moveTo(0, boden); c.quadraticCurveTo(wx, boden - h * 0.04, w, boden); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  c.fillStyle = nacht ? '#172338' : '#6b4b35'; c.fillRect(0, boden + h * 0.025, w, h);
  // Wurzeln mit Beschriftung
  c.strokeStyle = nacht ? '#8a7563' : '#a37a55'; c.lineCap = 'round';
  const wz = wurzeln.slice(0, 3);
  [-1, 0, 1].forEach((d, i) => {
    c.lineWidth = w * 0.016; c.beginPath(); c.moveTo(wx + d * w * 0.03, boden + h * 0.02); c.quadraticCurveTo(wx + d * w * 0.1, boden + h * 0.07, wx + d * w * 0.28, boden + h * 0.12); c.stroke();
    if (wz[i]) { c.font = '900 ' + Math.round(w * 0.032) + 'px Nunito, system-ui'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(wz[i], wx + d * w * 0.28, boden + h * 0.175); }
  });
  // Krone (weich, hinter den Ästen)
  const kreise = [[0.5, 0.2, 0.2], [0.27, 0.3, 0.19], [0.73, 0.3, 0.19], [0.5, 0.42, 0.24], [0.16, 0.46, 0.13], [0.84, 0.46, 0.13], [0.5, 0.58, 0.15], [0.12, 0.28, 0.1], [0.88, 0.28, 0.1]];
  kreise.forEach(([x, y, r], i) => { c.fillStyle = T.krone[i % T.krone.length]; c.beginPath(); c.arc(x * w, y * h, r * w, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = 'rgba(255,255,255,.12)'; kreise.forEach(([x, y, r]) => { c.beginPath(); c.arc(x * w - r * w * 0.25, y * h - r * w * 0.3, r * w * 0.55, 0, Math.PI * 2); c.fill(); });
  // Stamm und Äste (vor der Krone, damit man sie sieht)
  c.fillStyle = holz;
  c.beginPath(); c.moveTo(wx - w * 0.06, boden + h * 0.03); c.quadraticCurveTo(wx - w * 0.035, h * 0.62, wx - w * 0.028, h * 0.48); c.lineTo(wx + w * 0.028, h * 0.48); c.quadraticCurveTo(wx + w * 0.035, h * 0.62, wx + w * 0.06, boden + h * 0.03); c.fill();
  c.strokeStyle = holz; c.lineCap = 'round';
  [[0.28, 0.26], [0.72, 0.26], [0.15, 0.44], [0.85, 0.44], [0.5, 0.14]].forEach(([x, y], i) => { c.lineWidth = w * (i < 2 ? 0.022 : 0.017); c.beginPath(); c.moveTo(wx, h * 0.52); c.quadraticCurveTo(wx + (x - 0.5) * w * 0.35, h * (y + 0.16), x * w, y * h + w * 0.08); c.stroke(); });
  c.strokeStyle = holz2; c.lineWidth = w * 0.006; c.beginPath(); c.moveTo(wx - w * 0.01, boden); c.lineTo(wx - w * 0.006, h * 0.6); c.stroke();
  if (zeichnung) c.drawImage(zeichnung, 0, 0, w, h);
  // Früchte mit Stiel
  fruechte.forEach((f, i) => {
    const r = w * 0.088, x = f.x * w, y = f.y * h, farbe = f.farbe || T.frucht[i % T.frucht.length];
    c.strokeStyle = holz; c.lineWidth = w * 0.008; c.beginPath(); c.moveTo(x, y - r * 0.95); c.lineTo(x + r * 0.15, y - r * 1.3); c.stroke();
    c.fillStyle = nacht ? '#4bd18a' : '#3e9d4c'; c.beginPath(); c.ellipse(x + r * 0.42, y - r * 1.15, r * 0.3, r * 0.14, -0.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x + 3, y + 6, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = farbe; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x - r * 0.4, y - r * 0.4, r * 0.22, 0, Math.PI * 2); c.fill();
    c.fillStyle = hell(farbe) ? '#10131f' : '#ffffff'; c.textAlign = 'center';
    let fs = Math.round(w * 0.03), zeilen = [];
    for (; fs >= Math.round(w * 0.019); fs--) {
      c.font = '900 ' + fs + 'px Nunito, system-ui'; zeilen = []; let z = '';
      f.t.split(' ').forEach((wo) => { const p = z ? z + ' ' + wo : wo; if (c.measureText(p).width > r * 1.7 && z) { zeilen.push(z); z = wo; } else z = p; }); if (z) zeilen.push(z);
      if (zeilen.length <= 3 && zeilen.every((zz) => c.measureText(zz).width <= r * 1.8)) break;
    }
    zeilen.slice(0, 3).forEach((zz, j) => c.fillText(zz, x, y + (j - (Math.min(3, zeilen.length) - 1) / 2) * fs * 1.08 + fs * 0.36));
  });
  c.textAlign = 'left';
}

export function starkSpiel({ R, stand, sichern, fertig, andere = () => null }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Die Akte ----------
  async function akte() {
    R.hilfe('In der Akte steht nur, was schiefgeht. Du findest, was nicht drinsteht: Lies jede Szene und tipp die Stärken, die man daran sieht – bis zu zwei.');
    const akteHtml = (seite2 = []) => '<div class="stk-akte"><div class="stk-stempel ' + (seite2.length ? 'voll' : '') + '">' + (seite2.length ? 'vollständiger' : 'unvollständig') + '</div><small>AKTE</small><h3>Yusuf, 13</h3><ul>' + AKTE.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      (seite2.length ? '<h4>Was nicht drinsteht</h4><ul class="stk-neu">' + seite2.map((x) => '<li><b>' + esc(x.k.join(', ')) + '</b> – ' + esc(x.weil) + '</li>').join('') + '</ul>' : '') + '</div>';
    const el0 = R.seite('<span class="kr-kicker">Teil 1 · Die Akte</span><h2 class="kr-h2">Das steht über Yusuf in der Akte.</h2>' + akteHtml() + '<p class="kr-lead" style="margin-top:12px" data-vor>Stimmt alles. Aber es fehlt etwas. Drei Szenen aus Yusufs Woche – such, was nicht in der Akte steht.</p><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Zu den Szenen ➜</button></div>', { schmal: true, aufgabe: 'Lies die Akte. Dann tipp „Zu den Szenen“.' });
    await R.warte(el0, '[data-w="ok"]');
    const seite2 = [], erg = [];
    for (const sz of SZENEN) {
      const el = R.seite('<span class="kr-kicker">Teil 1 · Was nicht drinsteht · ' + (erg.length + 1) + ' von 3</span><div class="gz-fall"><span class="sy">' + sz.sy + '</span><small>' + esc(sz.uhr) + '</small><p data-vor>' + esc(sz.t) + '</p></div>' +
        '<h3 class="kt-frage">Welche Stärke sieht man hier? Bis zu zwei.</h3><div class="kr-chips stk-karten">' + sz.karten.map((k) => '<button type="button" class="kr-chip" data-k="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen" disabled>Prüfen</button></div>', { schmal: true, aufgabe: 'Lies die Szene. Tipp bis zu zwei Stärken, die man daran sieht. Dann „Prüfen“.' });
      const gew = new Set();
      el.addEventListener('click', (e) => { const b = e.target.closest('.stk-karten [data-k]'); if (!b || b.disabled) return; const k = b.dataset.k; if (gew.has(k)) gew.delete(k); else if (gew.size < 2) gew.add(k); else { R.meldung('Höchstens zwei.'); return; } b.classList.toggle('an', gew.has(k)); el.querySelector('[data-w="pruefen"]').disabled = !gew.size; R.ton('klick'); });
      await R.warte(el, '[data-w="pruefen"]');
      const treffer = [...gew].filter((k) => sz.passt.includes(k));
      el.querySelectorAll('.stk-karten [data-k]').forEach((b) => { b.disabled = true; const p = sz.passt.includes(b.dataset.k), g = gew.has(b.dataset.k); b.classList.remove('an'); b.classList.add(p && g ? 'richtig' : p ? 'auch' : g ? 'falsch' : 'aus'); if (p && g) b.textContent = '✓ ' + b.dataset.k; });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (treffer.length === gew.size ? 'gut' : treffer.length ? '' : 'schlecht') + '">' + (treffer.length === gew.size ? '✓ <b>Gut gesehen.</b> ' : treffer.length ? '½ <b>Teilweise.</b> ' : '✗ <b>Daneben.</b> ') + 'Grün = passt. Gestrichelt = hätte auch gepasst. Passend: ' + esc(sz.passt.join(', ')) + '. ' + esc(sz.warum) + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
      R.aufgabe('Lies die Auflösung. Dann tipp „Weiter“.');
      R.ton(treffer.length ? 'pling' : 'falsch');
      await R.warte(el, '[data-w="ok"]');
      seite2.push({ k: treffer.length ? treffer : [sz.passt[0]], weil: sz.beleg });
      erg.push({ id: sz.id, gewaehlt: [...gew], treffer: treffer.length, von: gew.size });
    }
    // Kehrseite: laut im Unterricht
    const el2 = R.seite('<span class="kr-kicker">Teil 1 · Die Akte</span><h2 class="kr-h2" data-vor>In der Akte steht: „laut im Unterricht“.</h2><p class="kr-lead" data-vor>Welche Stärke könnte dahinterstecken?</p>' +
      '<div class="kr-raster">' + [['traut sich was', '🦁'], ['hat viel Energie', '⚡'], ['sagt, was er denkt', '🗣']].map(([t, sy]) => '<button type="button" class="kr-wahl" data-w="' + esc(t) + '"><span class="sy">' + sy + '</span><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp eine Stärke, die hinter „laut im Unterricht“ stecken könnte.' });
    const { w } = await R.warte(el2, '.kr-raster [data-w]');
    el2.querySelectorAll('.kr-raster .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>Alle drei können stimmen.</b> In manchem Ärger steckt eine Stärke. Wer nur „laut“ sieht, übersieht „traut sich was“.</div>' + akteHtml(seite2);
    el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Schau dir die neue Akte an. Dann tipp „Weiter“.');
    R.ton('melodie2');
    await R.warte(el2, '[data-w="ok"]');
    return { szenen: erg, laut: w, treffer: erg.reduce((s, x) => s + x.treffer, 0) };
  }

  // ---------- Teil 2: Stärke und Kehrseite ----------
  async function kehrseite() {
    R.hilfe('Links stehen Stärken, rechts „zu viel davon“. Tipp erst links, dann rechts. Passt es, bleibt das Paar verbunden.');
    await R.einmal('verbinden', { emoji: '🔗', titel: 'Paare verbinden', punkte: ['Links stehen Stärken. Rechts steht, was passiert, wenn es zu viel davon wird.', 'Tipp zuerst eine Stärke links an.', 'Dann tipp rechts, was dazu passt. Richtig = das Paar wird grün.'] });
    const rechts = KEHR.map((p) => p[1]).map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    const el = R.seite('<span class="kr-kicker">Teil 2 · Stärke und Kehrseite</span><h2 class="kr-h2" data-vor>Jede Stärke hat eine Kehrseite.</h2><p class="kr-lead" data-vor>Wird es zu viel davon, wird es schwierig. Verbinde.</p>' +
      '<div class="stk-paare"><div>' + KEHR.map((p, i) => '<button type="button" class="kr-chip stk-l" data-l="' + i + '">' + esc(p[0]) + '</button>').join('') + '</div><div>' + rechts.map((t) => '<button type="button" class="kr-chip stk-r" data-r="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp links eine Stärke. Dann tipp rechts, was passiert, wenn es zu viel davon wird.' });
    let links = null, fehler = 0, fertigN = 0;
    await new Promise((ok, nein) => {
      R.warte(el, '[data-w="nie"]').catch(nein);
      el.addEventListener('click', (e) => {
        const l = e.target.closest('.stk-l:not([disabled])'), r = e.target.closest('.stk-r:not([disabled])');
        if (l) { el.querySelectorAll('.stk-l').forEach((x) => x.classList.toggle('an', x === l)); links = +l.dataset.l; R.ton('klick'); return; }
        if (r && links != null) {
          if (KEHR[links][1] === r.dataset.r) {
            const lb = el.querySelector('[data-l="' + links + '"]'); lb.disabled = true; r.disabled = true; lb.classList.remove('an'); lb.classList.add('richtig'); r.classList.add('richtig');
            R.ton('pling'); fertigN++; links = null;
            if (fertigN === KEHR.length) ok();
          } else { fehler++; r.classList.add('kr-wackelt'); setTimeout(() => r.classList.remove('kr-wackelt'), 500); R.ton('falsch'); }
        } else if (r) R.meldung('Tipp zuerst links eine Stärke an.');
      });
    });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>Alle sechs Paare.</b> ' + (fehler ? fehler + '× daneben getippt.' : 'Ohne Fehler!') + ' Und umgekehrt gilt auch: Wer „stur“ genannt wird, ist vielleicht hartnäckig.</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies den Satz. Dann tipp „Weiter“.');
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { fehler };
  }

  // ---------- Teil 3: Der Stärken-Markt ----------
  function geschenkFuerMich() {
    const sp = { 'REGEL-12': andere('REGEL-12'), 'LEISE-4': andere('LEISE-4'), 'LOTSE-3': andere('LOTSE-3') };
    const regel = sp['REGEL-12'] && sp['REGEL-12'].teile && sp['REGEL-12'].teile.kette && sp['REGEL-12'].teile.kette.erg;
    const leise = sp['LEISE-4'] && sp['LEISE-4'].teile && sp['LEISE-4'].teile.leiten && sp['LEISE-4'].teile.leiten.erg;
    const lotse = sp['LOTSE-3'] && sp['LOTSE-3'].teile && sp['LOTSE-3'].teile.lotsen && sp['LOTSE-3'].teile.lotsen.erg;
    if (regel && !regel.wahl.some((x) => x.w === 'leck')) return { von: 'Tom', k: 'hält Wort', weil: 'weil du meine Sache für dich behalten hast. Ich weiß das.' };
    if (leise && leise.klappt) return { von: 'Amira', k: 'sieht, wenn es jemandem schlecht geht', weil: 'weil du gemerkt hast, dass ich was sagen wollte.' };
    if (lotse && lotse.geschafft && !lotse.streich) return { von: 'Jana', k: 'steht für andere ein', weil: 'weil du den Lacher an der Bank nicht genommen hast.' };
    const t1 = (T().akte || {}).erg;
    return { von: 'Lea', k: 'sieht, was andere übersehen', weil: t1 && t1.treffer ? 'weil du in Yusufs Akte ' + t1.treffer + (t1.treffer === 1 ? ' Stärke' : ' Stärken') + ' gefunden hast, die keiner gesehen hat.' : 'weil du heute genau hingeschaut hast.' };
  }
  async function markt() {
    R.hilfe('Für jede Person: Lies die zwei Beweise. Wähl eine Stärken-Karte, die passt. Dann tipp den Beweis an – das ist dein „weil …“.');
    await R.einmal('markt', { emoji: '🎁', titel: 'Der Stärken-Markt', punkte: ['Du verschenkst Stärken-Karten an vier Leute.', 'Zu jeder Person siehst du zwei Dinge, die sie gemacht hat – das sind Beweise.', 'Wähl eine Karte, die passt. Dann tipp einen Beweis an: Das ist dein „weil …“.', 'Eine Stärke mit „weil“ glaubt man. Ohne „weil“ klingt sie wie ein Spruch.'] });
    const erg = [];
    for (const p of MARKT) {
      const karten = [...new Set([...p.pb[0].slice(0, 2), ...p.pb[1].slice(0, 2), ...STAERKEN.filter((k) => !p.passt.includes(k)).sort(() => Math.random() - 0.5).slice(0, 2)])].sort(() => Math.random() - 0.5);
      const el = R.seite('<span class="kr-kicker">Teil 3 · Der Stärken-Markt · ' + (erg.length + 1) + ' von 4</span><div class="stk-person"><span>' + p.sy + '</span><h2 class="kr-h2">' + esc(p.n) + '</h2></div>' +
        '<h3 class="kt-frage">Das hast du gesehen:</h3><div class="kr-chips">' + p.beweise.map((b, i) => '<button type="button" class="kr-chip stk-b" data-b="' + i + '">👁 ' + esc(b[0]) + '</button>').join('') + '</div>' +
        '<h3 class="kt-frage">Welche Karte schenkst du ' + esc(p.n) + '?</h3><div class="kr-chips">' + karten.map((k) => '<button type="button" class="kr-chip stk-k" data-k="' + esc(k) + '">🃏 ' + esc(k) + '</button>').join('') + '</div>' +
        '<div class="stk-satz"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="geben" disabled>🎁 Karte geben</button></div>', { schmal: true, aufgabe: 'Wähl eine Karte für ' + esc(p.n) + '. Dann tipp den Beweis an – das ist dein „weil …“. Dann „Karte geben“.' });
      let karte = null, beweis = null;
      const satz = () => { el.querySelector('.stk-satz').innerHTML = karte ? '<div class="kt-blase ich"><p>„' + esc(karte) + '“ passt zu dir' + (beweis != null ? ', weil du ' + esc(p.beweise[beweis][1]) + '.' : ' …') + '</p></div>' : ''; el.querySelector('[data-w="geben"]').disabled = !karte; };
      el.addEventListener('click', (e) => {
        const k = e.target.closest('.stk-k'), b = e.target.closest('.stk-b');
        if (k && !k.disabled) { karte = k.dataset.k; el.querySelectorAll('.stk-k').forEach((x) => x.classList.toggle('an', x === k)); R.ton('klick'); satz(); }
        if (b && !b.disabled) { beweis = +b.dataset.b; el.querySelectorAll('.stk-b').forEach((x) => x.classList.toggle('an', x === b)); R.ton('klick'); satz(); }
      });
      await R.warte(el, '[data-w="geben"]');
      if (beweis == null) {
        el.querySelector('.tk-rueck').innerHTML = '<div class="kt-blase"><b>' + esc(p.n) + '</b><p>Danke … aber woran hast du das gemerkt?</p></div><div class="kr-hinweis">Tipp einen Beweis an. Mit „weil“ glaubt man dir.</div>';
        R.aufgabe('Tipp einen Beweis an. Dann nochmal „Karte geben“.');
        R.ton('klick');
        await R.warte(el, '.stk-b');
        await R.warte(el, '[data-w="geben"]');
      }
      const zumBeweis = p.pb[beweis], passt = zumBeweis.includes(karte), anderer = !passt && p.passt.includes(karte);
      el.querySelectorAll('.stk-k, .stk-b').forEach((x) => { x.disabled = true; });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kt-blase"><b>' + esc(p.n) + '</b><p>' + esc(passt ? p.reaktion : 'Hm. Okay … danke.') + '</p></div>' + (passt ? '' : anderer ? '<div class="kr-hinweis">Die Karte passt zu ' + esc(p.n) + ' – aber zum <b>anderen</b> Beweis. Zu „' + esc(p.beweise[beweis][0]) + '“ passt: ' + esc(zumBeweis.join(', ')) + '.</div>' : '<div class="kr-hinweis">Die Karte passt nicht zum Beweis. Zu „' + esc(p.beweise[beweis][0]) + '“ passt: ' + esc(zumBeweis.join(', ')) + '.</div>');
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
      R.aufgabe('Lies, was ' + esc(p.n) + ' sagt. Dann tipp „Weiter“.');
      R.ton(passt ? 'melodie2' : 'klick');
      await R.warte(el, '[data-w="ok"]');
      erg.push({ id: p.id, karte, beweis: p.beweise[beweis][0], passt });
    }
    const g = geschenkFuerMich();
    const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">Und dann …</span><div class="stk-geschenk">🃏</div><h2 class="kr-h2" data-vor>' + esc(g.von) + ' gibt dir eine Karte: „' + esc(g.k) + '“</h2><p class="kr-lead" data-vor>„… ' + esc(g.weil) + '“</p></div>' +
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Danke ➜</button></div>', { schmal: true, aufgabe: 'Diese Karte ist für dich. Ein „Danke“ reicht – tipp „Danke“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { erg, bekommen: g };
  }

  // ---------- Teil 4: Mein Baum der Stärken ----------
  async function baum() {
    R.hilfe('Wähl deine Stärken – sie werden Früchte. Unten die Wurzeln: was dir Kraft gibt. Dann gestalten: Früchte verschieben, Farben wählen, frei zeichnen.');
    await R.einmal('baum', { emoji: '🌳', titel: 'Dein Baum der Stärken', punkte: ['Wähl 3 bis 8 Stärken. Jede wird eine Frucht an deinem Baum.', 'Schreib zu Stärken ein „weil …“ – ein Beispiel, wo man es gesehen hat.', 'Die Wurzeln sind, was dir Kraft gibt.', 'Dann gestaltest du: Früchte verschieben, Jahreszeit wählen, mit dem Finger malen.'] });
    const B = stand.baum = stand.baum || { staerken: [], weil: {}, wurzeln: [], thema: 'fruehling', pos: {}, eigen: '' };
    const bek = ((T().markt || {}).erg || {}).bekommen;
    // 1) Stärken wählen
    const wahl = () => R.seite('<span class="kr-kicker">Teil 4 · Mein Baum der Stärken · 1 von 3</span><h2 class="kr-h2" data-vor>Welche Stärken hast du?</h2><p class="kr-lead" data-vor>Auch wenn sie dir klein vorkommen. 3 bis 8.' + (bek ? ' Die Karte von ' + esc(bek.von) + ' ist schon dabei, wenn du willst.' : '') + '</p>' +
      '<div class="kr-chips stk-wahl">' + [...(bek ? [bek.k] : []), ...STAERKEN.filter((k) => !bek || k !== bek.k)].map((k) => '<button type="button" class="kr-chip ' + (B.staerken.includes(k) ? 'an' : '') + '" data-s="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>' +
      '<div class="id-eingabe" style="margin-top:12px"><input type="text" class="kr-feld stk-eigen" maxlength="30" placeholder="Eigene Stärke …" style="min-height:52px"><button type="button" class="kr-btn" data-plus>+</button></div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter"' + (B.staerken.length >= 3 ? '' : ' disabled') + '>Weiter ➜</button></div>', { schmal: true, aufgabe: 'Tipp 3 bis 8 Stärken an, die du hast. Eigene kannst du unten eintippen. Dann „Weiter“.' });
    let el = wahl();
    const zaehl = () => { el.querySelector('[data-w="weiter"]').disabled = B.staerken.length < 3; };
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-s]');
      if (b) { const k = b.dataset.s; if (B.staerken.includes(k)) B.staerken = B.staerken.filter((x) => x !== k); else if (B.staerken.length < 8) B.staerken.push(k); else { R.meldung('Höchstens 8.'); return; } b.classList.toggle('an', B.staerken.includes(k)); R.ton('klick'); zaehl(); sichern(); }
      if (e.target.closest('[data-plus]')) { const i = el.querySelector('.stk-eigen'); const t = i.value.trim(); if (t && B.staerken.length < 8 && !B.staerken.includes(t)) { B.staerken.push(t); el.querySelector('.stk-wahl').insertAdjacentHTML('afterbegin', '<button type="button" class="kr-chip an" data-s="' + esc(t) + '">' + esc(t) + '</button>'); i.value = ''; R.ton('pling'); zaehl(); sichern(); } }
    });
    await R.warte(el, '[data-w="weiter"]');
    // 2) „weil …“ und Wurzeln
    el = R.seite('<span class="kr-kicker">Teil 4 · Mein Baum der Stärken · 2 von 3</span><h2 class="kr-h2" data-vor>Woran sieht man es?</h2><p class="kr-lead" data-vor>Ein Beispiel reicht. Leer lassen geht auch.</p>' +
      B.staerken.map((k) => '<section class="kr-frage"><h3>' + esc(k) + '</h3><input type="text" class="kr-feld" data-weil="' + esc(k) + '" maxlength="70" placeholder="weil … (z. B. ich jeden Tag …)" value="' + esc(B.weil[k] || '') + '" style="min-height:50px"></section>').join('') +
      '<section class="kr-frage"><h3>🌱 Deine Wurzeln: Was gibt dir Kraft?</h3><p class="kr-leise">Bis zu drei.</p><div class="kr-chips">' + KRAFT.map((k) => '<button type="button" class="kr-chip ' + (B.wurzeln.includes(k) ? 'an' : '') + '" data-wz="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div></section>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Zum Baum ➜</button></div>', { schmal: true, aufgabe: 'Schreib zu deinen Stärken ein Beispiel („weil …“). Tipp unten bis zu drei Wurzeln an. Dann „Zum Baum“.' });
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('input', (e) => { const t = e.target.closest('[data-weil]'); if (t) { B.weil[t.dataset.weil] = t.value; sichern(); } });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-wz]'); if (!b) return; const k = b.dataset.wz; if (B.wurzeln.includes(k)) B.wurzeln = B.wurzeln.filter((x) => x !== k); else if (B.wurzeln.length < 3) B.wurzeln.push(k); else { R.meldung('Höchstens drei.'); return; } b.classList.toggle('an', B.wurzeln.includes(k)); R.ton('klick'); sichern(); });
    await R.warte(el, '[data-w="weiter"]');
    // 3) Gestalten
    B.staerken.forEach((k, i) => { if (!B.pos[k]) B.pos[k] = { x: SLOTS[i % SLOTS.length][0], y: SLOTS[i % SLOTS.length][1] }; });
    el = R.seite('<span class="kr-kicker">Teil 4 · Mein Baum der Stärken · 3 von 3</span>' +
      '<div class="bm-layout"><div class="bm-werkzeug"><small>Jahreszeit</small><div class="kr-chips">' + Object.entries(THEMEN).map(([k, t]) => '<button type="button" class="kr-chip ' + (B.thema === k ? 'an' : '') + '" data-thema="' + k + '">' + t.t + '</button>').join('') + '</div>' +
      '<small>Was dein Finger macht</small><div class="kr-chips"><button type="button" class="kr-chip an" data-modus="schieben">✋ Früchte schieben</button><button type="button" class="kr-chip" data-modus="malen">✏️ Malen</button></div>' +
      '<small>Stiftfarbe</small><div class="kr-chips">' + ['#ffffff', '#ffd166', '#ff5e9c', '#3e7bfa', '#10131f'].map((f) => '<button type="button" class="kr-chip bm-farbe" data-stift="' + f + '" style="background:' + f + '" aria-label="Stift"></button>').join('') + '</div>' +
      '<button type="button" class="kr-chip" data-weg>🧽 Gemaltes löschen</button>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="fertig">Mein Baum ist fertig ➜</button></div></div>' +
      '<div class="bm-buehne"><canvas class="bm-cv"></canvas></div></div>', { aufgabe: 'Gestalte deinen Baum: Wähl eine Jahreszeit. Zieh die Früchte mit dem Finger, wohin du willst. Mit „✏️ Malen“ malst du. Dann „Mein Baum ist fertig“.' });
    const cv = el.querySelector('.bm-cv'), dpr = Math.min(2, window.devicePixelRatio || 1), bue = el.querySelector('.bm-buehne');
    const platzH = Math.max(360, window.innerHeight - bue.getBoundingClientRect().top - 28);
    const hoehe = Math.round(Math.min((Math.min(bue.clientWidth || 700, 760)) * 1.05, platzH)), breite = Math.round(hoehe / 1.05);
    cv.width = breite * dpr; cv.height = hoehe * dpr; cv.style.width = breite + 'px'; cv.style.height = hoehe + 'px';
    const c = cv.getContext('2d');
    const mal = document.createElement('canvas'); mal.width = 600; mal.height = 630; const mc = mal.getContext('2d');
    if (B.malBild) { const img = new Image(); img.onload = () => { mc.drawImage(img, 0, 0); zeichnen(); }; img.src = B.malBild; }
    let modus = 'schieben', stift = '#ffffff', zieh = null, strich = null;
    const fruechte = () => B.staerken.map((k) => ({ t: k, x: B.pos[k].x, y: B.pos[k].y }));
    const zeichnen = () => { c.setTransform(dpr, 0, 0, dpr, 0, 0); baumZeichnen(c, breite, hoehe, { thema: B.thema, fruechte: fruechte(), wurzeln: B.wurzeln, zeichnung: mal }); };
    zeichnen();
    const punkt = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
    cv.addEventListener('pointerdown', (e) => {
      const p = punkt(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      if (modus === 'schieben') { const f = B.staerken.slice().reverse().find((k) => Math.hypot((B.pos[k].x - p.x), (B.pos[k].y - p.y) * hoehe / breite) < 0.08); if (f) zieh = f; }
      else { strich = p; mc.strokeStyle = stift; mc.lineWidth = 7; mc.lineCap = 'round'; mc.beginPath(); mc.moveTo(p.x * mal.width, p.y * mal.height); }
    });
    cv.addEventListener('pointermove', (e) => {
      const p = punkt(e);
      if (zieh) { B.pos[zieh] = { x: Math.max(0.06, Math.min(0.94, p.x)), y: Math.max(0.05, Math.min(0.72, p.y)) }; zeichnen(); }
      else if (strich) { mc.lineTo(p.x * mal.width, p.y * mal.height); mc.stroke(); zeichnen(); }
    });
    const los = () => { if (zieh || strich) { zieh = null; strich = null; try { B.malBild = mal.toDataURL('image/png'); } catch (x) { /* egal */ } sichern(); } };
    cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
    el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-thema]'), m = e.target.closest('[data-modus]'), s = e.target.closest('[data-stift]');
      if (t) { B.thema = t.dataset.thema; el.querySelectorAll('[data-thema]').forEach((x) => x.classList.toggle('an', x === t)); zeichnen(); R.ton('klick'); sichern(); }
      if (m) { modus = m.dataset.modus; el.querySelectorAll('[data-modus]').forEach((x) => x.classList.toggle('an', x === m)); R.ton('klick'); }
      if (s) { stift = s.dataset.stift; modus = 'malen'; el.querySelectorAll('[data-modus]').forEach((x) => x.classList.toggle('an', x.dataset.modus === 'malen')); el.querySelectorAll('[data-stift]').forEach((x) => x.classList.toggle('an', x === s)); R.ton('klick'); }
      if (e.target.closest('[data-weg]')) { mc.clearRect(0, 0, mal.width, mal.height); B.malBild = null; zeichnen(); sichern(); }
    });
    await R.warte(el, '[data-w="fertig"]');
    sichern();
    return { staerken: B.staerken.length, mitWeil: B.staerken.filter((k) => (B.weil[k] || '').trim()).length, wurzeln: B.wurzeln.length };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const a = (T().akte || {}).erg, m = (T().markt || {}).erg, b = (T().baum || {}).erg;
    return [
      { t: '🔎 Akte ergänzt', ja: !!a && a.treffer >= 4, x: a ? a.treffer + ' passende Stärken in drei Szenen' : '' },
      { t: '🎁 Mit Beweis verschenkt', ja: !!m && m.erg.filter((x) => x.passt).length >= 3, x: m ? m.erg.filter((x) => x.passt).length + ' von 4 Karten passend, alle mit „weil“' : '' },
      { t: '🌳 Mein Baum', ja: !!b && b.staerken >= 5 && b.mitWeil >= 2, x: b ? b.staerken + ' Stärken, ' + b.mitWeil + ' mit Beispiel' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(4);
    const a = stand.check = stand.check || { __privat: { nie: true, keiner: true } };
    await fragenSeite(R, { kicker: 'Meine Akte, Seite 2', titel: 'Zum Schluss', a, fragen: [
      { id: 'satz', titel: 'Jemand fragt dich: „Was kannst du gut?“ Was sagst du jetzt?', art: 'feld', platz: 'Ich kann gut …' },
      { id: 'nie', titel: 'Welche Stärke hättest du dir selbst nie gegeben?', art: 'feld', platz: 'Zum Beispiel die Karte, die du bekommen hast …' },
      { id: 'keiner', titel: 'Was kannst du, das keiner sieht?', art: 'feld', platz: 'Eine Sache reicht.' },
      { id: 'schwer', titel: 'Was fällt dir leichter?', art: 'chips', optionen: [{ w: 'geben', t: 'eine Stärke verschenken' }, { w: 'bekommen', t: 'eine Stärke bekommen' }, { w: 'beides', t: 'beides schwer' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Baum der Stärken', datei: 'Mein-Baum-der-Staerken', qrText: qrText(), text: 'Du bist mehr als deine Akte. Dein Baum zum Aufhängen, Teilen oder Drucken.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'satz', titel: 'Ich kann gut', wert: ok(a.satz) ? a.satz : '' },
      { id: 'nie', titel: 'Hätte ich mir selbst nie gegeben', wert: ok(a.nie) ? a.nie : '' },
      { id: 'keiner', titel: 'Das sieht keiner', wert: ok(a.keiner) ? a.keiner : '' },
      { id: 'schwer', titel: 'Leichter fällt mir', wert: ok(a.schwer) ? ({ geben: 'eine Stärke verschenken', bekommen: 'eine Stärke bekommen', beides: 'beides ist schwer' })[a.schwer] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const B = stand.baum || { staerken: [], weil: {}, wurzeln: [], thema: 'fruehling', pos: {} };
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Baum der Stärken', unter: 'REAL TALK #01 · Stunde 3 · Was du kannst', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7fd67a', a2: '#ffd166' });
    // Baum
    const bw = 820, bh = 860, bx = (BLATT_B - bw) / 2, by = 220;
    const baumCv = document.createElement('canvas'); baumCv.width = bw; baumCv.height = bh;
    const mal = document.createElement('canvas'); mal.width = 600; mal.height = 630;
    if (B.malBild) await new Promise((ok) => { const img = new Image(); img.onload = () => { mal.getContext('2d').drawImage(img, 0, 0); ok(); }; img.onerror = ok; img.src = B.malBild; });
    baumZeichnen(baumCv.getContext('2d'), bw, bh, { thema: B.thema, fruechte: B.staerken.map((k) => ({ t: k, x: (B.pos[k] || { x: 0.5 }).x, y: (B.pos[k] || { y: 0.3 }).y })), wurzeln: B.wurzeln, zeichnung: B.malBild ? mal : null });
    c.save(); rund(c, bx, by, bw, bh, 28); c.clip(); c.drawImage(baumCv, bx, by); c.restore();
    // Stärken mit „weil“
    let y = by + bh + 50; const L = 70, Bb = BLATT_B - 140, halb = (Bb - 40) / 2;
    schrift(c, 21, 900, '#2f8a3e'); c.fillText('MEINE STÄRKEN – UND WORAN MAN SIE SIEHT', L, y); y += 34;
    const mitWeil = B.staerken.map((k) => k + ((B.weil[k] || '').trim() ? ': weil ' + B.weil[k].trim().replace(/^weil\s+/i, '') : ''));
    let yl = y, yr = y;
    mitWeil.forEach((t, i) => { schrift(c, 20, 800, '#1d2233'); if (i % 2 === 0) yl = umbruch(c, '🍎 ' + t, L, yl, halb, 27, 2) + 4; else yr = umbruch(c, '🍎 ' + t, L + halb + 40, yr, halb, 27, 2) + 4; });
    y = Math.max(yl, yr) + 14;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).slice(0, 3).forEach((f) => { schrift(c, 16, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L, y); schrift(c, 21, 800, '#1d2233'); y = umbruch(c, f.wert, L, y + 28, Bb, 28, 2) + 10; });
    if (y < BLATT_H - 150) {
      schrift(c, 21, 900, '#2f8a3e'); c.fillText('DIESE WOCHE', L, y + 8);
      schrift(c, 20, 800, '#1d2233'); const y2 = umbruch(c, 'Sag einer Person eine Stärke, die du an ihr siehst – und woran du sie gemerkt hast.', L, y + 40, Bb - 140, 27, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L + Bb - 100, y + 14, 90, 70, 16); c.stroke(); void y2;
    }
    fuss(c, 'Annexe Junglinster · REAL TALK · Du bist mehr als deine Akte · Antworten „nur für mich“ stehen nicht hier');
    return cv;
  }
  function qrText() { const B = stand.baum || { staerken: [], weil: {} }; const { liste } = felder(); return ['MEIN BAUM DER STÄRKEN' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Stärken: ' + B.staerken.map((k) => k + ((B.weil[k] || '').trim() ? ' (weil ' + B.weil[k].trim() + ')' : '')).join(', '), 'Wurzeln: ' + (B.wurzeln || []).join(', '), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const a = (T().akte || {}).erg, k = (T().kehr || {}).erg, m = (T().markt || {}).erg, B = stand.baum || { staerken: [], weil: {}, wurzeln: [] };
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Die Akte', a ? a.treffer + ' passende Stärken gefunden · „laut im Unterricht“ = ' + a.laut : '–'],
      ['Kehrseiten', k ? (k.fehler ? k.fehler + '× daneben' : 'ohne Fehler') : '–'],
      ['Stärken-Markt', m ? m.erg.map((x) => x.id[0].toUpperCase() + x.id.slice(1) + ': ' + x.karte + (x.passt ? '' : ' (passt nicht ganz)')).join(' · ') : '–'],
      ['Bekommen', m && m.bekommen ? '„' + m.bekommen.k + '“ von ' + m.bekommen.von : '–'],
      ['Baum', B.staerken.length + ' Stärken (' + B.staerken.join(', ') + ')' + (B.wurzeln.length ? ' · Wurzeln: ' + B.wurzeln.join(', ') : '')],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: [['Stärken:', B.staerken.join(', ')], ...liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', f.wert])], fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🌳', kicker: 'REAL TALK #01 · Stunde 3 · Was du kannst', titel: 'Was nicht drinsteht', text: 'In jeder Akte fehlt das Wichtigste. Du suchst es bei Yusuf, verschenkst Stärken – und baust am Ende deinen eigenen Baum der Stärken.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '💪 Stärken-Jacke verdient' : 'alle drei = Stärken-Jacke'); } },
      teile: [
        { id: 'akte', t: 'Die Akte Yusuf', sy: '📁', x: 'Drei Szenen: Was steht nicht in der Akte?', lauf: akte, marke: (e) => e.treffer + ' Stärken gefunden' },
        { id: 'kehr', t: 'Stärke und Kehrseite', sy: '🔗', x: 'Sechs Paare: Was, wenn es zu viel wird?', lauf: kehrseite, marke: (e) => (e.fehler ? e.fehler + ' Fehler' : 'fehlerfrei') },
        { id: 'markt', t: 'Der Stärken-Markt', sy: '🎁', x: 'Vier Leute. Karte plus „weil …“.', lauf: markt, marke: (e) => e.erg.filter((x) => x.passt).length + '/4 passend' },
        { id: 'baum', t: 'Mein Baum der Stärken', sy: '🌳', x: 'Gestalten: Früchte, Wurzeln, Farben, malen.', lauf: baum, marke: (e) => e.staerken + ' Früchte' },
      ],
      schluss: { sy: '📄', t: 'Meine Akte, Seite 2', x: 'Vier kurze Fragen, dann dein Baum als Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
