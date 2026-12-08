// Annexe Junglinster – Kompass-Vertiefungen (Auftrag 1.12.2026): je Kapitel der Kompass-Hefte #00–#08 ein Spiel im Kurs-Fenster.
// Gleiches Vorgehen wie im Heft (Muster: #01 Kapitel 1): kurze Teile, aktiv tippen statt schreiben, je Kapitel mindestens ein
// Experiment mit Vorhersage und eine Achtsamkeitsübung, am Ende der Kapitel-Check (😀 😐 🙁) und ein Blatt. Klare, ruhige
// Sprache ohne Jugendsprache. Die Inhalte stehen in kompass-daten.js; hier sind nur die Spielformen (Teil-Arten):
//   karte      – eine Erklärung mit großem Symbol
//   erklaeren  – Selbstlernen ohne Unterricht: 3–5 kurze Karten (Was ist das? Beispiel, Merke), eine Karte je Seite, am Ende eine Verständnisfrage
//   paare      – Dies oder das: Blitzrunde mit Paaren, am Ende „deine Mischung“
//   molekuel   – Identitätsmolekül: Atome wählen, Sterne setzen, Bild wächst mit
//   test       – Selbsttest A/B mit Ergebnis auf einer Skala und Typ-Karte
//   quiz       – Mythos oder Fakt (oder zwei andere Seiten), mit Vorhersage und Erklärung
//   sortieren  – Karten in Eimer legen, prüfen, Erklärung zu jedem Fehler
//   faelle     – Situationen: Was hilft hier? Rückmeldung mit Warum
//   ordnen     – Schritte in die richtige Reihenfolge tippen
//   experiment – Vorhersage, zwei oder drei Runden unter verschiedenen Bedingungen, Vergleich. Versuche: zahlen, reaktion,
//                zaehlen, zeit, puls, merken, wurf, urteil (Karten beurteilen, z. B. Gruppendruck, echt/fake), stopp (Go/No-Go),
//                teilen (teilen oder nehmen), naehe (Abstand in cm), skala (Laune 1–10); je Runde optional eine Pause davor
//   achtsam    – geführte Übung mit Atemkreis, danach kurz einordnen
//   wahl       – ein paar Dinge auswählen, die aufs Blatt kommen (für die Gruppe oder nur für mich)
//   ampel      – Dinge rot, gelb oder grün färben (z. B. Auslöser), persönlich
//   kenntest   – Fassung 6: „Wie gut kennst du dich?“ – vor jeder Challenge (Zeitgefühl, Merken, Zielen, Reaktion) schätzen, dann testen; Punkte fürs richtige Schätzen
//   spielerkarte – Fassung 6: eigene Spielerkarte (Rolle, 30 Punkte auf 6 Werte, Akku, Superkraft, Kryptonit)
import { esc, blattZeigen, blattAuto, sortieren as sortierenBinden } from './rahmen.js';
import { ablauf } from './bausteine.js';

const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
const misch = (a, r = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function zufall(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const weiter = (t = 'Weiter ➜') => '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">' + esc(t) + '</button></div>';
const sichtbar = (el) => { const k = el.querySelector('.tk-knoepfe'); if (k) k.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };

// ---------------------------------------------------------------- Teil-Arten

async function karte(R, t) {
  const el = R.seite('<div class="kr-hero"><span class="kr-emoji">' + t.sy + '</span><span class="kr-kicker">' + esc(t.kicker || t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.titel || t.t) + '</h2><p class="kr-lead" data-vor>' + t.text + '</p>' +
    (t.fakt ? R.fakt(t.fakt[0], t.fakt[1]) : '') + weiter() + '</div>', { schmal: true, aufgabe: 'Lies kurz durch. Dann tipp „Weiter“.' });
  await R.warte(el, '[data-w="weiter"]');
  return { ja: true };
}

// Dies oder das: t.paare = [[[sy, text], [sy, text]], …], t.fakt
async function paare(R, t) {
  await R.einmal('kp-paare', { emoji: '⚡', titel: 'Blitzrunde: Dies oder das?', punkte: ['Zwei Dinge erscheinen.', 'Tipp schnell auf das, was eher zu dir passt. Nicht lange überlegen.', 'Es gibt kein Richtig und kein Falsch.'] });
  const wahl = [];
  for (let i = 0; i < t.paare.length; i++) {
    const [a, b] = t.paare[i];
    const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · ' + (i + 1) + ' von ' + t.paare.length + '</span>' +
      '<div class="kp-paar"><button type="button" class="kp-seite" data-w="0"><span>' + a[0] + '</span><b>' + esc(a[1]) + '</b></button><span class="kp-oder">oder</span>' +
      '<button type="button" class="kp-seite" data-w="1"><span>' + b[0] + '</span><b>' + esc(b[1]) + '</b></button></div><div class="kp-blitz"><i></i></div>', { schmal: true, aufgabe: 'Tipp schnell, was eher zu dir passt.' });
    const { w, knopf } = await R.warte(el, '.kp-seite');
    knopf.classList.add('an'); wahl.push(+w);
    await R.pause(260 * schnell());
  }
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>Das ist deine Mischung</h2>' +
    '<div class="kp-mix">' + t.paare.map((p, i) => '<span>' + p[wahl[i]][0] + ' ' + esc(p[wahl[i]][1]) + '</span>').join('') + '</div>' +
    (t.fakt ? R.fakt(t.fakt[0], t.fakt[1]) : '') + weiter(), { schmal: true, aufgabe: 'Schau dir deine Mischung an. Dann tipp „Weiter“.' });
  R.ton('pling');
  await R.warte(el, '[data-w="weiter"]');
  return { ja: true, wahl: wahl.map((w, i) => t.paare[i][w][1]), marke: '✓ ' + t.paare.length + ' Paare' };
}

// Identitätsmolekül: t.gruppen = [[sy, Gruppe, [Optionen …]], …], t.min, t.max, t.sterne (höchstens so viele ⭐)
function molekuelSvg(atome, name) {
  const n = atome.length, cx = 210, cy = 160, r = n > 6 ? 118 : 108;
  let s = '<svg viewBox="0 0 420 320" class="kp-mol">';
  atome.forEach((_, i) => { const a = (i / Math.max(n, 1)) * Math.PI * 2 - Math.PI / 2; s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r * Math.sin(a)).toFixed(1) + '" stroke="rgba(255,255,255,.35)" stroke-width="3"/>'; });
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="url(#kpMolG)"/><text x="' + cx + '" y="' + (cy + 7) + '" text-anchor="middle" font-size="20" font-weight="900" fill="#10131f">' + esc((name || 'ICH').slice(0, 10)) + '</text>';
  atome.forEach((x, i) => {
    const a = (i / Math.max(n, 1)) * Math.PI * 2 - Math.PI / 2, px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
    s += '<g data-atom="' + i + '" class="kp-atom' + (x.stern ? ' stern' : '') + '"><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="40" /><text x="' + px.toFixed(1) + '" y="' + (py - 6).toFixed(1) + '" text-anchor="middle" font-size="22">' + x.sy + '</text>' +
      '<text x="' + px.toFixed(1) + '" y="' + (py + 16).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">' + esc(x.t.length > 14 ? x.t.slice(0, 13) + '…' : x.t) + '</text>' +
      (x.stern ? '<text x="' + (px + 26).toFixed(1) + '" y="' + (py - 24).toFixed(1) + '" font-size="20">⭐</text>' : '') + '</g>';
  });
  return s + '<defs><radialGradient id="kpMolG"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffd166"/></radialGradient></defs></svg>';
}
async function molekuel(R, t, stand) {
  await R.einmal('kp-molekuel', { emoji: '⚛️', titel: 'Dein Identitätsmolekül', punkte: ['In der Mitte bist du. Drumherum hängen Atome: Dinge, die zu dir gehören.', 'Tipp in den Gruppen an, was zu dir passt. Dein Molekül wächst mit.', 'Danach setzt du Sterne bei dem, worauf du stolz bist.'] });
  const S = (stand.molekuel = stand.molekuel || { atome: [] });
  const name = R.spielerName || 'ICH';
  const atome = S.atome;
  const hat = (g, o) => atome.some((x) => x.g === g && x.t === o);
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>Was gehört zu dir?</h2>' +
    '<div class="kp-mol-rahmen">' + molekuelSvg(atome, name) + '</div><p class="kr-leise kp-zahl"></p>' +
    t.gruppen.map(([sy, g, opt]) => '<section class="kp-gruppe"><h4>' + sy + ' ' + esc(g) + '</h4><div class="kr-chips">' + opt.map((o) => '<button type="button" class="kr-chip' + (hat(g, o) ? ' an' : '') + '" data-g="' + esc(g) + '" data-sy="' + sy + '" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div></section>').join('') +
    '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>Sterne setzen ➜</button></div>', { schmal: true, aufgabe: 'Tipp ' + t.min + ' bis ' + t.max + ' Dinge an, die zu dir gehören. Dann „Sterne setzen“.' });
  const neu = () => {
    el.querySelector('.kp-mol-rahmen').innerHTML = molekuelSvg(atome, name);
    el.querySelector('.kp-zahl').textContent = atome.length + ' von höchstens ' + t.max + ' Atomen';
    el.querySelector('[data-w="weiter"]').disabled = atome.length < t.min;
  };
  neu();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-o]'); if (!b) return;
    const g = b.dataset.g, o = b.dataset.o, i = atome.findIndex((x) => x.g === g && x.t === o);
    if (i >= 0) { atome.splice(i, 1); b.classList.remove('an'); }
    else if (atome.length < t.max) { atome.push({ g, t: o, sy: b.dataset.sy, stern: false }); b.classList.add('an'); R.ton('klick'); }
    else { R.meldung('Höchstens ' + t.max + ' Atome. Tipp eins an, um es wieder wegzunehmen.'); return; }
    R.sichern(); neu();
  });
  await R.warte(el, '[data-w="weiter"]');
  // Sterne
  const el2 = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>Worauf bist du stolz?</h2><p class="kr-lead" data-vor>Tipp bis zu ' + t.sterne + ' Atome an. Sie bekommen einen Stern.</p>' +
    '<div class="kp-mol-rahmen gross">' + molekuelSvg(atome, name) + '</div>' +
    '<div class="kp-privat"><button type="button" data-p="0" class="an">👥 Molekül aufs Blatt</button><button type="button" data-p="1">🔒 nur für mich</button></div>' + weiter('Fertig ➜'), { schmal: true, aufgabe: 'Tipp bis zu ' + t.sterne + ' Atome für einen Stern an. Dann „Fertig“.' });
  let privat = !!S.privat;
  el2.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('an', (b.dataset.p === '1') === privat));
  el2.addEventListener('click', (e) => {
    const p = e.target.closest('[data-p]');
    if (p) { privat = p.dataset.p === '1'; S.privat = privat; el2.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('an', b === p)); R.sichern(); return; }
    const g = e.target.closest('[data-atom]'); if (!g) return;
    const x = atome[+g.dataset.atom];
    if (!x.stern && atome.filter((a) => a.stern).length >= t.sterne) { R.meldung('Höchstens ' + t.sterne + ' Sterne.'); return; }
    x.stern = !x.stern; R.ton('klick'); R.sichern();
    el2.querySelector('.kp-mol-rahmen').innerHTML = molekuelSvg(atome, name);
  });
  await R.warte(el2, '[data-w="weiter"]');
  return { ja: atome.length >= t.min, atome: atome.map((x) => x.sy + ' ' + x.t + (x.stern ? ' ⭐' : '')), privat, marke: '✓ ' + atome.length + ' Atome' };
}

// Selbsttest: t.fragen = [[Anfang, A, B]], t.typen = [{ bis, t, sy, punkte: [[Was, Text]] }], t.pole = [links, rechts] (A zählt nach rechts)
async function test(R, t) {
  let a = 0;
  for (let i = 0; i < t.fragen.length; i++) {
    const [st, x, y] = t.fragen[i];
    const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · ' + (i + 1) + ' von ' + t.fragen.length + '</span><h2 class="kr-h2" data-vor>' + esc(st) + '</h2>' +
      '<div class="kp-ab"><button type="button" class="kr-wahl" data-w="a"><b>' + esc(x) + '</b></button><button type="button" class="kr-wahl" data-w="b"><b>' + esc(y) + '</b></button></div>' +
      '<p class="kr-leise" style="margin-top:12px">Wenn beides passt: Nimm das, was öfter stimmt.</p>', { schmal: true, aufgabe: 'Tipp, was eher zu dir passt.' });
    const { w } = await R.warte(el, '.kr-wahl');
    if (w === 'a') a++;
  }
  const typ = t.typen.find((x) => a <= x.bis) || t.typen[t.typen.length - 1];
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · Ergebnis</span><h2 class="kr-h2" data-vor>' + typ.sy + ' ' + esc(typ.t) + '</h2>' +
    '<div class="kp-skala"><div class="kp-balken"><i style="left:' + (a / t.fragen.length * 100).toFixed(1) + '%"></i></div><div class="kp-enden"><span>' + esc(t.pole[0]) + '</span><span>' + esc(t.pole[1]) + '</span></div></div>' +
    '<dl class="kp-typ">' + typ.punkte.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd data-vor>' + esc(v) + '</dd>').join('') + '</dl>' +
    '<h3 class="kt-frage">Stimmt das für dich?</h3><div class="kr-chips" data-g="stimmt">' + ['ja', 'ein bisschen', 'nein'].map((x) => '<button type="button" class="kr-chip" data-w="' + x + '">' + x + '</button>').join('') + '</div>' +
    (t.fakt ? R.fakt(t.fakt[0], t.fakt[1]) : ''), { schmal: true, aufgabe: 'Lies dein Ergebnis. Stimmt es? Tipp eine Antwort.' });
  R.ton('pling');
  const { w } = await R.warte(el, '[data-g="stimmt"] [data-w]');
  return { ja: true, a, typ: typ.t, stimmt: w, marke: '✓ ' + typ.t };
}

// Mythos oder Fakt: t.seiten = [[sy, Name für falsch], [sy, Name für richtig]], t.fragen = [{ t, wahr, x, q? }], t.vorhersage (optional)
async function quiz(R, t) {
  const seiten = t.seiten || [['🧚', 'Mythos'], ['📏', 'Fakt']];
  let vorher = null;
  if (t.vorhersage) {
    const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.vorhersage) + '</h2>' +
      '<div class="kp-ab drei">' + t.vorhersageOptionen.map((o, i) => '<button type="button" class="kr-wahl" data-w="' + i + '"><b>' + esc(o) + '</b></button>').join('') + '</div>', { schmal: true, aufgabe: 'Deine Vorhersage: Tipp eine Antwort.' });
    vorher = +(await R.warte(el, '.kr-wahl')).w;
  }
  let richtig = 0;
  for (let i = 0; i < t.fragen.length; i++) {
    const f = t.fragen[i];
    const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · ' + (i + 1) + ' von ' + t.fragen.length + '</span><div class="kp-aussage" data-vor>' + esc(f.t) + '</div>' +
      '<div class="kp-ab"><button type="button" class="kr-wahl kp-mf" data-w="0"><span class="sy">' + seiten[0][0] + '</span><b>' + esc(seiten[0][1]) + '</b></button><button type="button" class="kr-wahl kp-mf" data-w="1"><span class="sy">' + seiten[1][0] + '</span><b>' + esc(seiten[1][1]) + '</b></button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: seiten[0][1] + ' oder ' + seiten[1][1] + '? Tipp deine Antwort.' });
    const { w } = await R.warte(el, '.kp-mf');
    const ok = (w === '1') === !!f.wahr; if (ok) richtig++;
    el.querySelectorAll('.kp-mf').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '" data-vor>' + (ok ? '✓ <b>Richtig.</b> ' : '✗ <b>Es ist ' + esc(seiten[f.wahr ? 1 : 0][1]) + '.</b> ') + esc(f.x) + (f.q ? '<small class="kp-quelle">Quelle: ' + esc(f.q) + '</small>' : '') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">' + (i < t.fragen.length - 1 ? 'Nächste ➜' : 'Ergebnis ➜') + '</button>';
    R.ton(ok ? 'pling' : 'falsch'); sichtbar(el);
    await R.warte(el, '[data-w="weiter"]');
  }
  const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">' + esc(t.t) + '</span><div class="kr-gross">' + richtig + ' von ' + t.fragen.length + '</div>' +
    (vorher != null ? '<p class="kr-lead">Deine Vorhersage war: <b>' + esc(t.vorhersageOptionen[vorher]) + '</b>.</p>' : '') + (t.danach ? '<p class="kr-lead" data-vor>' + t.danach + '</p>' : '') + '</div>' + weiter(), { schmal: true });
  R.ton(richtig >= t.fragen.length - 1 ? 'melodie2' : 'pling');
  await R.warte(el, '[data-w="weiter"]');
  return { ja: richtig >= Math.ceil(t.fragen.length * 0.6), richtig, von: t.fragen.length, vorher: vorher != null ? t.vorhersageOptionen[vorher] : '', marke: richtig + '/' + t.fragen.length };
}

// Raten: t.fragen = [{ sy, t?, optionen: [..], richtig: Index, x }], t.vorhersage, t.vorhersageOptionen – wie quiz, aber mit bis zu vier Antworten
async function raten(R, t) {
  let vorher = null;
  if (t.vorhersage) {
    const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.vorhersage) + '</h2>' +
      '<div class="kp-ab drei">' + t.vorhersageOptionen.map((o, i) => '<button type="button" class="kr-wahl" data-w="' + i + '"><b>' + esc(o) + '</b></button>').join('') + '</div>', { schmal: true, aufgabe: 'Deine Vorhersage: Tipp eine Antwort.' });
    vorher = +(await R.warte(el, '.kr-wahl')).w;
  }
  let richtig = 0;
  for (let i = 0; i < t.fragen.length; i++) {
    const f = t.fragen[i], reihe = misch(f.optionen.map((o, j) => j));
    const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · ' + (i + 1) + ' von ' + t.fragen.length + '</span>' + (f.sy ? '<div class="kp-gross-sy">' + f.sy + '</div>' : '') + (f.t ? '<div class="kp-aussage klein" data-vor>' + esc(f.t) + '</div>' : '') +
      '<div class="kp-ab">' + reihe.map((j) => '<button type="button" class="kr-wahl kp-mf" data-w="' + j + '"><b>' + esc(f.optionen[j]) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: esc(t.frage || 'Tipp die passende Antwort.') });
    const { w } = await R.warte(el, '.kp-mf');
    const ok = +w === f.richtig; if (ok) richtig++;
    el.querySelectorAll('.kp-mf').forEach((b) => { b.disabled = true; b.classList.add(+b.dataset.w === f.richtig ? 'kp-ok' : b.dataset.w === w ? 'kp-falsch' : 'kp-aus'); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '" data-vor>' + (ok ? '✓ <b>Richtig.</b> ' : '✗ <b>Gemeint war: ' + esc(f.optionen[f.richtig]) + '.</b> ') + esc(f.x || '') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">' + (i < t.fragen.length - 1 ? 'Nächste ➜' : 'Ergebnis ➜') + '</button>';
    R.ton(ok ? 'pling' : 'falsch'); sichtbar(el);
    await R.warte(el, '[data-w="weiter"]');
  }
  const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">' + esc(t.t) + '</span><div class="kr-gross">' + richtig + ' von ' + t.fragen.length + '</div>' +
    (vorher != null ? '<p class="kr-lead">Deine Vorhersage war: <b>' + esc(t.vorhersageOptionen[vorher]) + '</b>.</p>' : '') + (t.danach ? '<p class="kr-lead" data-vor>' + t.danach + '</p>' : '') + '</div>' + weiter(), { schmal: true });
  await R.warte(el, '[data-w="weiter"]');
  return { ja: richtig >= Math.ceil(t.fragen.length * 0.6), richtig, von: t.fragen.length, vorher: vorher != null ? t.vorhersageOptionen[vorher] : '', marke: richtig + '/' + t.fragen.length };
}

// Sortieren: t.eimer = [[id, sy, Name]], t.dinge = [[Text, id, Warum?]], t.frage
async function sortieren(R, t) {
  const werte = {};
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.frage) + '</h2>' +
    '<div class="kr-eimer-reihe">' + t.eimer.map(([id, sy, n]) => '<div class="kr-eimer" data-eimer="' + id + '"><h4>' + sy + ' ' + esc(n) + '</h4><div class="kr-stapel"></div></div>').join('') + '</div>' +
    '<div class="kr-stapel" data-start>' + misch(t.dinge.map((d, i) => i)).map((i) => '<button type="button" class="kr-ding" data-ding="' + i + '">' + esc(t.dinge[i][0]) + '</button>').join('') + '</div>' +
    '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen" disabled>Prüfen</button></div>', { schmal: true, aufgabe: 'Tipp eine Karte an, dann den Eimer. Oder zieh sie hinein. Wenn alle liegen: „Prüfen“.' });
  sortierenBinden(el, { werte, aenderung: () => { el.querySelector('[data-w="pruefen"]').disabled = t.dinge.some((_, i) => !werte[i]); } });
  await R.warte(el, '[data-w="pruefen"]');
  let richtig = 0; const fehler = [];
  el.querySelectorAll('.kr-ding').forEach((b) => { const i = +b.dataset.ding, ok = werte[i] === t.dinge[i][1]; if (ok) richtig++; else fehler.push(t.dinge[i]); b.classList.add(ok ? 'kp-ok' : 'kp-falsch'); b.disabled = true; });
  const name = (id) => { const e = t.eimer.find((x) => x[0] === id); return e ? e[1] + ' ' + e[2] : id; };
  el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= t.dinge.length * 0.75 ? 'gut' : '') + '" data-vor><b>' + richtig + ' von ' + t.dinge.length + ' richtig.</b> ' + (t.danach || '') + '</div>' +
    (fehler.length ? '<ul class="kp-fehler">' + fehler.map(([x, id, w]) => '<li><b>' + esc(x) + '</b> gehört zu ' + esc(name(id)) + '.' + (w ? ' ' + esc(w) : '') + '</li>').join('') + '</ul>' : '') + (t.fakt ? R.fakt(t.fakt[0], t.fakt[1]) : '');
  el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>';
  R.ton(richtig >= t.dinge.length * 0.75 ? 'pling' : 'klick'); sichtbar(el);
  await R.warte(el, '[data-w="weiter"]');
  return { ja: richtig >= Math.ceil(t.dinge.length * 0.75), richtig, von: t.dinge.length, marke: richtig + '/' + t.dinge.length };
}

// Situationen: t.faelle = [{ sy, text, optionen: [[Text, gut (true/false/'teils'), Warum]] }]
async function faelle(R, t) {
  let gut = 0;
  for (let i = 0; i < t.faelle.length; i++) {
    const f = t.faelle[i];
    const opt = misch(f.optionen.map((o, j) => j));
    const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · ' + (i + 1) + ' von ' + t.faelle.length + '</span><div class="kp-fall"><span class="sy">' + f.sy + '</span><p data-vor>' + esc(f.text) + '</p></div>' +
      '<h3 class="kt-frage">' + esc(t.frage || 'Was hilft hier am meisten?') + '</h3><div class="kp-opt">' + opt.map((j) => '<button type="button" class="kr-wahl" data-w="' + j + '"><b>' + esc(f.optionen[j][0]) + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies die Situation. Tipp, was am meisten hilft.' });
    const { w } = await R.warte(el, '.kp-opt .kr-wahl');
    if (f.offen) {   // Dilemma: kein Richtig, nur der Wert dahinter
      const wert = f.optionen[+w][1];
      el.querySelectorAll('.kp-opt .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); b.insertAdjacentHTML('beforeend', '<small>' + esc(f.optionen[+b.dataset.w][1]) + '</small>'); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis" data-vor>⚖️ Hinter deiner Wahl steckt der Wert <b>' + esc(wert) + '</b>. Bei einem Dilemma gibt es kein Richtig. Unter jeder Antwort siehst du den Wert dahinter.</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">' + (i < t.faelle.length - 1 ? 'Nächstes Dilemma ➜' : 'Weiter ➜') + '</button>';
      (t._werte = t._werte || []).push(wert); gut++; R.ton('pling'); sichtbar(el);
      await R.warte(el, '[data-w="weiter"]');
      continue;
    }
    const [, g, warum] = f.optionen[+w];
    if (g === true) gut++;
    el.querySelectorAll('.kp-opt .kr-wahl').forEach((b) => { b.disabled = true; const o = f.optionen[+b.dataset.w]; b.classList.add(o[1] === true ? 'kp-ok' : b.dataset.w === w ? 'kp-falsch' : 'kp-aus'); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (g === true ? 'gut' : g === 'teils' ? '' : 'schlecht') + '" data-vor>' + (g === true ? '✓ <b>Gute Wahl.</b> ' : g === 'teils' ? '◐ <b>Geht, aber es gibt Besseres.</b> ' : '✗ <b>Eher nicht.</b> ') + esc(warum) + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">' + (i < t.faelle.length - 1 ? 'Nächste Situation ➜' : 'Weiter ➜') + '</button>';
    R.ton(g === true ? 'pling' : 'klick'); sichtbar(el);
    await R.warte(el, '[data-w="weiter"]');
  }
  if (t.faelle.some((f) => f.offen)) { const werte = t._werte || []; t._werte = []; return { ja: true, werte, marke: '✓ ' + werte.join(', ') }; }
  return { ja: gut >= Math.ceil(t.faelle.length * 0.6), richtig: gut, von: t.faelle.length, marke: gut + '/' + t.faelle.length };
}

// Reihenfolge: t.schritte = [[sy, Text]] in richtiger Reihenfolge
async function ordnen(R, t) {
  const reihe = misch(t.schritte.map((s, i) => i));
  let naechst = 0, fehler = 0;
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.frage) + '</h2><ol class="kp-reihe"></ol>' +
    '<div class="kp-opt">' + reihe.map((i) => '<button type="button" class="kr-wahl" data-s="' + i + '"><span class="sy">' + t.schritte[i][0] + '</span><b>' + esc(t.schritte[i][1]) + '</b></button>').join('') + '</div>' +
    '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp die Schritte in der richtigen Reihenfolge an: zuerst Schritt 1.' });
  await new Promise((ok) => {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-s]'); if (!b || b.disabled) return;
      if (+b.dataset.s === naechst) {
        b.disabled = true; b.classList.add('kp-ok'); R.ton('klick');
        el.querySelector('.kp-reihe').insertAdjacentHTML('beforeend', '<li>' + t.schritte[naechst][0] + ' ' + esc(t.schritte[naechst][1]) + '</li>');
        naechst++; if (naechst === t.schritte.length) ok();
      } else { fehler++; b.classList.add('kr-wackelt'); setTimeout(() => b.classList.remove('kr-wackelt'), 500); R.ton('falsch'); R.meldung('Noch nicht. Was kommt als Schritt ' + (naechst + 1) + '?'); }
    });
  });
  el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut" data-vor>' + (fehler <= 1 ? '✓ <b>Richtig sortiert.</b> ' : '✓ <b>Geschafft, mit ' + fehler + ' Fehlversuchen.</b> ') + esc(t.danach || '') + '</div>';
  el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>';
  R.ton('pling'); sichtbar(el);
  await R.warte(el, '[data-w="weiter"]');
  return { ja: fehler <= 2, fehler, marke: fehler <= 2 ? '✓' : fehler + ' Fehlversuche' };
}

// Experiment: t.vorhersage, t.optionen = [[Text, Ergebnis-Schlüssel]], t.versuch, t.runden = [{ name, text, stoerung }], t.wissen = [Text, Quelle]
const STOERUNG_TEXTE = {
  trubel: ['📱 Lena: Hast du kurz Zeit?', '🔔 Neue Nachricht', '😂 Ben hat ein Video geschickt', '📣 „Wer hat mein Lineal?“', '🎵 Jemand singt', '🙋 „Frau Weber, darf ich aufs Klo?“', '💬 Klassenchat: 12 neue Nachrichten', '🥁 Jemand trommelt auf den Tisch'],
  pling: ['🔔 Lena hat dein Foto geliket', '💬 Neue Nachricht von Mama', '📱 Ben: kommst du heute?', '🎮 Dein Spiel wartet auf dich', '🔔 Neuer Follower', '💬 Klassenchat: 8 neue Nachrichten'],
  mut: ['💪 Du schaffst das.', '🌬️ Ruhig weiter.', '👍 Eins nach dem anderen.', '🙂 Du hast das geübt.', '⭐ Gut so, weiter!'],
  druck: ['⏱ Schneller!', '😤 Die anderen sind schon weiter!', '⏱ Gleich ist die Zeit um!', '📝 Das zählt für die Note!', '😬 Konzentrier dich!'],
  kritik: ['😒 Das schaffst du eh nicht.', '😬 Die anderen sind viel besser.', '🙄 Wie peinlich.', '😞 Gleich machst du einen Fehler.', '👎 Du bist zu langsam.'],
  aerger: ['😝 Haha, daneben!', '🙄 Das kann ja jeder.', '😤 Mach endlich!', '😏 Ganz schön schwach.', '🤭 Alle schauen zu.'],
};
const STOER_KLASSE = { druck: ' druck', aerger: ' druck', mut: ' mut', kritik: ' kritik' };
const STOER_TAKT = { druck: 2600, kritik: 2200, aerger: 2000 };
// Sprechblasen, die während einer Runde aufploppen (Ablenkung, Druck, Kritik oder Mut)
function stoerUhr(R, box, stoerung) {
  const texte = STOERUNG_TEXTE[stoerung] || []; if (!texte.length || !box) return () => {};
  let k = 0;
  const neu = () => {
    const d = document.createElement('div'); d.className = 'kp-blase' + (STOER_KLASSE[stoerung] || '');
    d.textContent = texte[k++ % texte.length];
    d.style.left = (5 + Math.random() * 55) + '%'; d.style.top = (5 + Math.random() * 70) + '%';
    box.appendChild(d); R.ton(stoerung === 'druck' || stoerung === 'aerger' ? 'klick' : 'pling'); setTimeout(() => d.remove(), 1500);
  };
  const uhr = setInterval(neu, (STOER_TAKT[stoerung] || 1700) * schnell());
  return () => clearInterval(uhr);
}
async function zahlenRunde(R, { sek, seed, stoerung, ordnung = false }) {
  const r = zufall(seed), n = 30, plaetze = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) plaetze.push([x, y]);
  const lage = ordnung ? plaetze : misch(plaetze, r);
  const knopf = ([x, y], i) => ordnung
    ? '<button type="button" class="kp-z" data-z="' + (i + 1) + '" style="left:' + (6 + x * 19).toFixed(1) + '%;top:' + (4 + y * 16).toFixed(1) + '%;font-size:26px">' + (i + 1) + '</button>'
    : '<button type="button" class="kp-z" data-z="' + (i + 1) + '" style="left:' + (4 + x * 19 + r() * 6).toFixed(1) + '%;top:' + (3 + y * 16 + r() * 5).toFixed(1) + '%;font-size:' + (18 + r() * 16).toFixed(0) + 'px;transform:rotate(' + ((r() - 0.5) * 40).toFixed(0) + 'deg)">' + (i + 1) + '</button>';
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">Tipp die Zahlen der Reihe nach: 1, 2, 3 …</span><b class="kp-zeit">' + sek + '</b></div><div class="kp-zfeld">' +
    lage.map(knopf).join('') + '<div class="kp-stoer"></div></div>', { aufgabe: 'Tipp so schnell wie möglich 1, dann 2, dann 3 … Du hast ' + sek + ' Sekunden.' });
  let naechst = 1, laeuft = true, zuletzt = performance.now();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.kp-z'); if (!b || !laeuft) return;
    if (+b.dataset.z === naechst) { b.classList.add('weg'); b.classList.remove('tipp'); naechst++; zuletzt = performance.now(); R.ton('klick'); if (naechst > n) laeuft = false; }
    else { b.classList.add('kr-wackelt'); setTimeout(() => b.classList.remove('kr-wackelt'), 400); }
  });
  // Hilfe: Wer 2 Sekunden lang die nächste Zahl nicht findet, sieht sie aufleuchten
  const hilfeUhr = stoerung === 'hilfe' ? setInterval(() => { if (laeuft && performance.now() - zuletzt > 2000 * schnell()) { const b = el.querySelector('.kp-z[data-z="' + naechst + '"]'); if (b) b.classList.add('tipp'); } }, 200) : null;
  const box = el.querySelector('.kp-stoer'), uhr = el.querySelector('.kp-zeit');
  const texte = STOERUNG_TEXTE[stoerung] || [];
  const t0 = performance.now(); let k = 0, naechsteStoerung = 900;
  while (laeuft) {
    await R.pause(100);
    const ms = (performance.now() - t0) / schnell();
    const rest = Math.max(0, sek - Math.floor(ms / 1000));
    uhr.textContent = rest; uhr.classList.toggle('knapp', rest <= 5);
    if (texte.length && ms > naechsteStoerung) {
      naechsteStoerung += STOER_TAKT[stoerung] || 1700;
      const d = document.createElement('div'); d.className = 'kp-blase' + (STOER_KLASSE[stoerung] || '');
      d.textContent = texte[k++ % texte.length];
      d.style.left = (5 + Math.random() * 55) + '%'; d.style.top = (5 + Math.random() * 75) + '%';
      box.appendChild(d); R.ton(stoerung === 'druck' || stoerung === 'aerger' ? 'klick' : 'pling'); setTimeout(() => d.remove(), 1500);
    }
    if (rest <= 0) laeuft = false;
  }
  if (hilfeUhr) clearInterval(hilfeUhr);
  return naechst - 1;
}
// Namen merken: personen = [[sy, Name, Merk-Trick?]], sek zum Anschauen, dann zu jedem Gesicht den Namen wählen
const FARBTOEPFE = ['#5a4fcf', '#0e8a73', '#e08a0b', '#d4446c', '#2f7fbf', '#8a5a3a', '#3fa66b', '#b2203f'];
async function merkenRunde(R, { personen, sek, trick, stoerung }) {
  const karte = (p, i, mitName) => '<div class="kp-person" style="--f:' + FARBTOEPFE[i % 8] + '"><span>' + p[0] + '</span>' + (mitName ? '<b>' + esc(p[1]) + '</b>' + (trick && p[2] ? '<small>' + esc(p[2]) + '</small>' : '') : '') + '</div>';
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">Merk dir die Namen</span><b class="kp-zeit">' + sek + '</b></div><div class="kp-merkfeld"><div class="kp-personen">' + personen.map((p, i) => karte(p, i, true)).join('') + '</div><div class="kp-stoer"></div></div>', { aufgabe: 'Schau dir Gesichter und Namen an. Gleich musst du sie zuordnen.' });
  const t0 = performance.now(), stopp = stoerUhr(R, el.querySelector('.kp-stoer'), stoerung);
  try { for (;;) { await R.pause(200); const rest = Math.max(0, sek - Math.floor((performance.now() - t0) / 1000 / schnell())); el.querySelector('.kp-zeit').textContent = rest; if (rest <= 0) break; } } finally { stopp(); }
  let richtig = 0;
  const namen = personen.map((p) => p[1]);
  for (const i of misch(personen.map((p, j) => j))) {
    const p = personen[i], opt = misch([p[1], ...misch(namen.filter((n) => n !== p[1])).slice(0, 3)]);
    const e2 = R.seite('<span class="kr-kicker">Wer ist das?</span><div class="kp-personen eins">' + karte(p, i, false) + '</div><div class="kp-ab">' + opt.map((o) => '<button type="button" class="kr-wahl" data-w="' + esc(o) + '"><b>' + esc(o) + '</b></button>').join('') + '</div>', { schmal: true, aufgabe: 'Tipp den richtigen Namen.' });
    const { w, knopf } = await R.warte(e2, '.kr-wahl');
    const ok = w === p[1]; if (ok) richtig++;
    knopf.classList.add(ok ? 'kp-ok' : 'kp-falsch'); R.ton(ok ? 'pling' : 'falsch');
    await R.pause(450 * schnell());
  }
  return richtig;
}
// Zielwurf: ein Balken läuft hin und her, tippen, wenn er im Ziel ist. Weiter weg = kleineres Ziel, mehr Punkte
async function wurfRunde(R, { weite, punkte, wuerfe = 5, satz = '', stoerung }) {
  const breite = { nah: 34, mittel: 16, weit: 6 }[weite] || 16;
  let summe = 0;
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">Tipp „Wurf!“, wenn der Punkt im grünen Feld ist · ' + punkte + ' Punkt' + (punkte > 1 ? 'e' : '') + ' je Treffer</span><b class="kp-zeit">0</b></div>' +
    (satz ? '<p class="kp-satz">Vor jedem Wurf leise zu dir: „' + esc(satz) + '“</p>' : '') +
    '<div class="kp-wurffeld"><div class="kp-bahn"><i class="ziel" style="left:' + (50 - breite / 2) + '%;width:' + breite + '%"></i><i class="punkt"></i></div><div class="kp-stoer"></div></div><p class="kr-leise kp-wuerfe"></p>' +
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt kp-wurf" data-w="wurf">🎯 Wurf!</button></div>', { schmal: true, aufgabe: 'Tipp „Wurf!“, wenn der Punkt im grünen Feld ist. ' + wuerfe + ' Würfe.' });
  const punkt = el.querySelector('.punkt'), info = el.querySelector('.kp-wuerfe');
  const stopp = stoerUhr(R, el.querySelector('.kp-stoer'), stoerung);
  try {
  for (let i = 0; i < wuerfe; i++) {
    info.textContent = 'Wurf ' + (i + 1) + ' von ' + wuerfe;
    let pos = 0, richtung = 1, an = true;
    const tempo = 1.6 + Math.random() * 0.8;
    const lauf = setInterval(() => { if (!an) return; pos += richtung * tempo; if (pos >= 100 || pos <= 0) richtung *= -1; punkt.style.left = Math.max(0, Math.min(100, pos)) + '%'; }, 16);
    await R.warte(el, '[data-w="wurf"]');
    an = false; clearInterval(lauf);
    const treffer = Math.abs(pos - 50) <= breite / 2;
    if (treffer) summe += punkte;
    el.querySelector('.kp-zeit').textContent = summe;
    R.ton(treffer ? 'pling' : 'falsch'); R.meldung(treffer ? '🎯 Treffer! +' + punkte : 'Daneben.', 900);
    await R.pause(700 * schnell());
  }
  } finally { stopp(); }
  return summe;
}
async function reaktionRunde(R, { versuche = 5, stoerung }) {
  const zeiten = [];
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">Tipp, sobald der Kreis grün wird</span><b class="kp-zeit">0/' + versuche + '</b></div><button type="button" class="kp-reaktion" data-r>warten …</button><div class="kp-stoer"></div>', { schmal: true, aufgabe: 'Warte, bis der Kreis grün wird. Dann tipp so schnell du kannst.' });
  const knopf = el.querySelector('[data-r]'), box = el.querySelector('.kp-stoer'), texte = STOERUNG_TEXTE[stoerung] || [];
  for (let i = 0; i < versuche; i++) {
    knopf.className = 'kp-reaktion'; knopf.textContent = 'warten …';
    let zuFrueh = false;
    const frueh = () => { zuFrueh = true; };
    knopf.addEventListener('click', frueh);
    const warte = 1200 + Math.random() * 2200;
    if (texte.length) { const d = document.createElement('div'); d.className = 'kp-blase'; d.textContent = texte[i % texte.length]; d.style.left = (10 + Math.random() * 50) + '%'; d.style.top = (10 + Math.random() * 60) + '%'; box.appendChild(d); R.ton('pling'); setTimeout(() => d.remove(), 1400); }
    await R.pause(warte * schnell());
    knopf.removeEventListener('click', frueh);
    if (zuFrueh) { R.meldung('Zu früh! Warte auf Grün.'); i--; await R.pause(500 * schnell()); continue; }
    knopf.className = 'kp-reaktion gruen'; knopf.textContent = 'JETZT!';
    const t0 = performance.now();
    await R.warte(el, '[data-r]');
    zeiten.push(Math.round(performance.now() - t0));
    el.querySelector('.kp-zeit').textContent = (i + 1) + '/' + versuche;
  }
  return Math.round(zeiten.reduce((a, b) => a + b, 0) / zeiten.length);
}
async function zaehlRunde(R, { sek, text, knopf = 'Tipp mich' }) {
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">' + esc(text) + '</span><b class="kp-zeit">' + sek + '</b></div><button type="button" class="kp-zaehler" data-r>' + esc(knopf) + '<small>0</small></button>', { schmal: true, aufgabe: text });
  let n = 0; const b = el.querySelector('[data-r]');
  b.addEventListener('click', () => { n++; b.querySelector('small').textContent = n; R.ton('klick'); });
  const t0 = performance.now();
  for (;;) { await R.pause(200); const rest = Math.max(0, sek - Math.floor((performance.now() - t0) / 1000 / schnell())); el.querySelector('.kp-zeit').textContent = rest; if (rest <= 0) break; }
  b.disabled = true;
  return n;
}
async function zeitRunde(R, { ziel, hinweis = '' }) {
  const el = R.seite('<span class="kr-kicker">Ohne Uhr</span><h2 class="kr-h2" data-vor>Tipp auf Start. Tipp auf Stopp, wenn du glaubst, dass ' + ziel + ' Sekunden vorbei sind.</h2>' + (hinweis ? '<p class="kp-satz">' + esc(hinweis) + '</p>' : '') + '<button type="button" class="kp-zaehler" data-r>Start</button>', { schmal: true, aufgabe: hinweis || 'Start tippen, Augen zu, innerlich nicht zählen. Stopp, wenn du denkst, die Zeit ist um.' });
  const b = el.querySelector('[data-r]');
  await R.warte(el, '[data-r]');
  b.textContent = 'Stopp'; const t0 = performance.now();
  await R.warte(el, '[data-r]');
  return Math.round((performance.now() - t0) / 100 / schnell()) / 10;
}
async function pulsRunde(R, { vorher = '' }) {
  const el = R.seite('<span class="kr-kicker">Puls messen</span><h2 class="kr-h2" data-vor>' + (vorher ? esc(vorher) + ' ' : '') + 'Leg zwei Finger an den Hals. Tipp auf Start und zähl 15 Sekunden lang die Schläge.</h2><button type="button" class="kp-zaehler" data-r>Start</button>' +
    '<div class="kp-eingabe" hidden><p class="kr-lead">Wie viele Schläge hast du gezählt?</p><div class="kp-plusminus"><button type="button" data-d="-1">−</button><b>15</b><button type="button" data-d="1">+</button></div>' + weiter('Eintragen ➜') + '</div>', { schmal: true, aufgabe: 'Finger an den Hals, Start tippen, 15 Sekunden zählen.' });
  await R.warte(el, '[data-r]');
  const b = el.querySelector('[data-r]'); b.disabled = true;
  for (let s = 15; s > 0; s--) { b.textContent = s; await R.pause(1000 * schnell()); }
  b.textContent = 'Stopp!'; R.ton('pling');
  const ein = el.querySelector('.kp-eingabe'); ein.hidden = false;
  let n = 15; const z = ein.querySelector('b');
  ein.addEventListener('click', (e) => { const d = e.target.closest('[data-d]'); if (!d) return; n = Math.max(5, Math.min(60, n + +d.dataset.d)); z.textContent = n; });
  await R.warte(el, '[data-w="weiter"]');
  return n * 4;
}

// Urteilen: Karten nacheinander, zu jeder eine Antwort. items = [{ t, von?, bild?, info?: [..], gruppe?: [[Name, Antwort]], optionen?, richtig? }]
// sek = Zeit je Karte (0 = ohne Limit) · info = Zusatz-Infos zeigen · zeige = Karte nur so viele Sekunden zeigen, dann wählen
// mass = 'richtig' (Anzahl richtiger Antworten) oder 'ms' (mittlere Entscheidungszeit, ohne richtig/falsch)
async function urteilRunde(R, { items, optionen, sek = 0, info = false, zeige = 0, mass = 'richtig', titel = 'Karte', aufgabe = '' }) {
  let richtig = 0; const zeiten = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i], opt = it.optionen || optionen;
    const karte = '<div class="kp-ukarte">' + (it.von ? '<small class="von">' + esc(it.von) + '</small>' : '') + (it.bild || '') + (it.t ? '<p>' + esc(it.t) + '</p>' : '') +
      (info && it.info ? '<ul class="kp-uinfo">' + it.info.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + '</div>';
    const gruppe = it.gruppe ? '<div class="kp-ugruppe">' + it.gruppe.map(([n, a], j) => '<span style="animation-delay:' + (j * 0.45 * schnell()).toFixed(2) + 's">' + esc(n) + ': <b>' + esc(a) + '</b></span>').join('') + '</div>' : '';
    const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">' + esc(titel) + ' · ' + (i + 1) + ' von ' + items.length + '</span><b class="kp-zeit">' + (sek || '') + '</b></div>' +
      '<div class="kp-uplatz">' + karte + '</div>' + gruppe + '<div class="kp-uwahl"' + (zeige ? ' hidden' : '') + '><div class="kp-ab' + (opt.length > 2 ? ' drei' : '') + '">' +
      opt.map((o, j) => '<button type="button" class="kr-wahl kp-u" data-w="' + j + '"' + (it.gruppe ? ' disabled' : '') + '><b>' + esc(o) + '</b></button>').join('') + '</div></div>',
      { schmal: true, aufgabe: aufgabe || (sek ? 'Entscheide schnell. Du hast ' + sek + ' Sekunden.' : 'Tipp deine Antwort.') });
    if (zeige) { await R.pause(zeige * 1000 * schnell()); el.querySelector('.kp-uplatz').innerHTML = '<div class="kp-ukarte leer"><p>Welche war es?</p></div>'; el.querySelector('.kp-uwahl').hidden = false; }
    if (it.gruppe) { await R.pause((it.gruppe.length * 450 + 300) * schnell()); el.querySelectorAll('.kp-u').forEach((b) => { b.disabled = false; }); }
    let w = null, fertig = false;
    R.warte(el, '.kp-u').then((x) => { if (!fertig) { w = +x.w; fertig = true; } }, () => {});
    const t0 = performance.now(), uhr = el.querySelector('.kp-zeit');
    while (!fertig) {
      await R.pause(60);
      if (sek) { const rest = sek - (performance.now() - t0) / 1000 / schnell(); uhr.textContent = Math.max(0, Math.ceil(rest)); uhr.classList.toggle('knapp', rest <= 1.5); if (rest <= 0) fertig = true; }
    }
    zeiten.push((performance.now() - t0) / schnell());
    el.querySelectorAll('.kp-u').forEach((b) => { b.disabled = true; });
    if (mass === 'ms') { const b = w != null && el.querySelector('.kp-u[data-w="' + w + '"]'); if (b) b.classList.add('gewaehlt'); await R.pause(350 * schnell()); continue; }
    const ok = w === it.richtig; if (ok) richtig++;
    el.querySelectorAll('.kp-u').forEach((b) => b.classList.add(+b.dataset.w === it.richtig ? 'kp-ok' : +b.dataset.w === w ? 'kp-falsch' : 'kp-aus'));
    if (w == null) R.meldung('⏱ Zeit um.', 800);
    R.ton(ok ? 'pling' : 'falsch');
    await R.pause(800 * schnell());
  }
  return mass === 'ms' ? Math.round(zeiten.reduce((a, b) => a + b, 0) / zeiten.length) : richtig;
}

// Stopp-Spiel (Go/No-Go): grünen Kreis antippen, roten nicht. Fehler = rot getippt oder grün verpasst
async function stoppRunde(R, { anzahl = 20, tempo = 900, stoerung, seed = 7 }) {
  const r = zufall(seed);
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">👆 Grün antippen · ✋ Rot nicht antippen</span><b class="kp-zeit">0/' + anzahl + '</b></div>' +
    '<div class="kp-gofeld"><button type="button" class="kp-go" data-r></button><div class="kp-stoer"></div></div><p class="kr-leise kp-gofehler">Fehler: 0</p>', { schmal: true, aufgabe: 'Tipp auf den Kreis, wenn er grün ist. Wenn er rot ist: nicht tippen!' });
  const knopf = el.querySelector('[data-r]'), anz = el.querySelector('.kp-gofehler');
  let fehler = 0, jetzt = null, getippt = false;
  const zaehl = () => { anz.textContent = 'Fehler: ' + fehler; };
  knopf.addEventListener('click', () => {
    if (!jetzt || getippt) return; getippt = true;
    if (jetzt === 'rot') { fehler++; zaehl(); knopf.classList.add('kr-wackelt'); R.ton('falsch'); } else { knopf.classList.add('ok'); R.ton('klick'); }
  });
  const stopp = stoerUhr(R, el.querySelector('.kp-stoer'), stoerung);
  try {
    for (let i = 0; i < anzahl; i++) {
      jetzt = r() < 0.3 ? 'rot' : 'gruen'; getippt = false;
      knopf.className = 'kp-go ' + jetzt; knopf.textContent = jetzt === 'rot' ? '✋' : '👆';
      await R.pause(tempo * schnell());
      if (jetzt === 'gruen' && !getippt) { fehler++; zaehl(); }
      knopf.className = 'kp-go'; knopf.textContent = ''; jetzt = null;
      el.querySelector('.kp-zeit').textContent = (i + 1) + '/' + anzahl;
      await R.pause((250 + r() * 350) * schnell());
    }
  } finally { stopp(); }
  return fehler;
}

// Teilen oder nehmen: mehrere Züge gegen eine Spielfigur, die fair anfängt und dann deinen letzten Zug wiederholt (Axelrod)
const TEILEN_PUNKTE = { 'teilen,teilen': [3, 3], 'nehmen,teilen': [5, 0], 'teilen,nehmen': [0, 5], 'nehmen,nehmen': [1, 1] };
async function teilenRunde(R, { zuege = 6, ziel = '', gegen = 'Kim' }) {
  let du = 0, sie = 0, letzter = 'teilen';
  const sy = { teilen: '🤝', nehmen: '✊' };
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">' + esc(ziel) + '</span><b class="kp-zeit">0/' + zuege + '</b></div>' +
    '<div class="kp-tpunkte"><span>Du: <b data-du>0</b></span><span>' + esc(gegen) + ': <b data-sie>0</b></span></div>' +
    '<table class="kp-ttab"><tr><th></th><th>' + esc(gegen) + ' 🤝</th><th>' + esc(gegen) + ' ✊</th></tr><tr><th>Du 🤝</th><td>3 | 3</td><td>0 | 5</td></tr><tr><th>Du ✊</th><td>5 | 0</td><td>1 | 1</td></tr></table>' +
    '<ol class="kp-tlog"></ol><div class="kp-ab"><button type="button" class="kr-wahl kp-tz" data-w="teilen"><span class="sy">🤝</span><b>Teilen</b></button><button type="button" class="kr-wahl kp-tz" data-w="nehmen"><span class="sy">✊</span><b>Nehmen</b></button></div>',
    { schmal: true, aufgabe: 'Wähl in jedem Zug: teilen oder nehmen. ' + gegen + ' wählt gleichzeitig. Die Tabelle zeigt die Punkte (du | ' + gegen + ').' });
  for (let i = 0; i < zuege; i++) {
    const { w } = await R.warte(el, '.kp-tz');
    const kim = letzter, [a, b] = TEILEN_PUNKTE[w + ',' + kim];
    du += a; sie += b; letzter = w;
    el.querySelector('[data-du]').textContent = du; el.querySelector('[data-sie]').textContent = sie; el.querySelector('.kp-zeit').textContent = (i + 1) + '/' + zuege;
    el.querySelector('.kp-tlog').insertAdjacentHTML('beforeend', '<li>Du ' + sy[w] + ' · ' + esc(gegen) + ' ' + sy[kim] + ' → <b>+' + a + '</b> | +' + b + '</li>');
    R.ton(a >= 3 ? 'pling' : 'klick');
    el.querySelectorAll('.kp-tz').forEach((x) => { x.disabled = true; });
    await R.pause(450 * schnell());
    el.querySelectorAll('.kp-tz').forEach((x) => { x.disabled = false; });
  }
  return du;
}

// Nähe-Test: Eine Person kommt langsam näher. „Stopp“, sobald es zu nah wird. Ergebnis in Zentimetern
async function naeheRunde(R, { person }) {
  const [sy, name, info] = person;
  const el = R.seite('<span class="kr-kicker">Tipp „Stopp“, sobald es dir zu nah wird</span><h2 class="kr-h2" data-vor>' + sy + ' ' + esc(name) + ' kommt auf dich zu</h2>' + (info ? '<p class="kr-leise">' + esc(info) + '</p>' : '') +
    '<div class="kp-naehe"><span class="du">🧍<b>du</b></span><span class="er" style="left:92%">' + sy + '</span></div><p class="kp-cm">300 cm</p>' +
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="stopp">✋ Stopp</button></div>', { schmal: true, aufgabe: 'Stell dir vor, die Person kommt wirklich auf dich zu. Tipp „Stopp“, wenn es dir zu nah wird.' });
  let cm = 300, an = true;
  const er = el.querySelector('.er'), anz = el.querySelector('.kp-cm');
  const lauf = setInterval(() => { if (!an) return; cm = Math.max(10, cm - 1.2); er.style.left = (14 + (cm / 300) * 78).toFixed(1) + '%'; anz.textContent = Math.round(cm) + ' cm'; }, 30 * schnell());
  try { await R.warte(el, '[data-w="stopp"]'); } finally { an = false; clearInterval(lauf); }
  R.ton('pling');
  await R.pause(600 * schnell());
  return Math.round(cm / 5) * 5;
}

// Stimmung messen: optional zuerst eine kurze Aufgabe mit Uhr, dann Skala von 1 bis 10
async function skalaRunde(R, { aktion = '', sek = 0, frage = 'Wie ist deine Laune gerade?', pole = ['schlecht', 'sehr gut'] }) {
  if (aktion) {
    const e1 = R.seite('<div class="kp-zkopf"><span class="kr-kicker">Deine Aufgabe</span><b class="kp-zeit">' + sek + '</b></div><h2 class="kr-h2" data-vor>' + esc(aktion) + '</h2><div class="kp-atem an laeuft"><i></i><span>…</span></div>', { schmal: true, aufgabe: aktion });
    const t0 = performance.now();
    for (;;) { await R.pause(200); const rest = Math.max(0, sek - Math.floor((performance.now() - t0) / 1000 / schnell())); e1.querySelector('.kp-zeit').textContent = rest; if (rest <= 0) break; }
    R.ton('pling');
  }
  const el = R.seite('<span class="kr-kicker">Messen</span><h2 class="kr-h2" data-vor>' + esc(frage) + '</h2><div class="kp-zehn">' +
    Array.from({ length: 10 }, (_, i) => '<button type="button" data-n="' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div><div class="kp-enden"><span>1 = ' + esc(pole[0]) + '</span><span>10 = ' + esc(pole[1]) + '</span></div>',
    { schmal: true, aufgabe: 'Tipp eine Zahl von 1 bis 10. Sei ehrlich, es gibt kein Richtig.' });
  const { knopf } = await R.warte(el, '[data-n]');
  return +knopf.dataset.n;
}

// Pause vor einer Runde: 'feed' (Videos-Feed zum Scrollen) oder 'ruhe' (aus dem Fenster schauen, Augen zu)
const FEED = [['🐱', 'Katze fällt vom Sofa', '12,4k'], ['⚽', 'Tor aus 40 Metern', '88k'], ['🍕', 'Pizza mit 100 Käsesorten', '3,1k'], ['🎮', 'Neues Update ist da', '41k'], ['🐶', 'Hund fährt Skateboard', '230k'],
  ['😂', 'Die lustigsten Pannen, Teil 7', '19k'], ['🎤', 'Wer singt besser?', '7,7k'], ['🚗', 'Einparken in eine winzige Lücke', '64k'], ['🦖', '10 Fakten über Dinos', '5,2k'], ['🛹', 'Neuer Trick im Skatepark', '15k'], ['🧁', 'Kuchen, der wie ein Schuh aussieht', '33k'], ['🐒', 'Affe klaut eine Sonnenbrille', '120k']];
async function pauseRunde(R, { art = 'ruhe', sek = 60, titel = '', text = '', sy = '🪟' }) {
  const feed = art === 'feed';
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">' + esc(titel || ('Pause · ' + (feed ? 'mit Feed' : 'ohne Handy'))) + '</span><b class="kp-zeit">' + sek + '</b></div>' +
    (feed ? '<div class="kp-feed"></div>' : '<div class="kp-ruhe"><span>' + sy + '</span><p>' + esc(text || 'Schau aus dem Fenster in die Ferne oder schließ die Augen. Atme ruhig. Tu nichts.') + '</p></div>'),
    { schmal: true, aufgabe: feed ? 'Pause: Schau dir den Feed an. Tipp auf ❤️, wenn dir etwas gefällt.' : (text || 'Pause: Schau in die Ferne oder schließ die Augen. Tu einfach nichts.') });
  const box = el.querySelector('.kp-feed');
  if (box) box.addEventListener('click', (e) => { const h = e.target.closest('[data-h]'); if (h) { h.classList.toggle('an'); R.ton('klick'); } });
  const t0 = performance.now(); let k = 0, naechst = 0;
  for (;;) {
    await R.pause(150);
    const ms = (performance.now() - t0) / schnell(), rest = Math.max(0, sek - Math.floor(ms / 1000));
    el.querySelector('.kp-zeit').textContent = rest;
    if (box && ms >= naechst) {
      naechst += 2200; const [sy, t, n] = FEED[k++ % FEED.length];
      box.insertAdjacentHTML('afterbegin', '<div class="kp-post"><span>' + sy + '</span><b>' + esc(t) + '</b><button type="button" data-h>❤️ ' + n + '</button></div>');
      if (box.children.length > 4) box.lastElementChild.remove();
      R.ton('pling');
    }
    if (rest <= 0) break;
  }
  R.ton('melodie2');
}
const EINHEIT = { zahlen: 'Zahlen', reaktion: 'ms', zaehlen: 'mal', zeit: 's', puls: 'pro Minute', merken: 'Namen', wurf: 'Punkte', urteil: 'richtig', stopp: 'Fehler', teilen: 'Punkte', naehe: 'cm', skala: 'von 10' };
async function experiment(R, t, stand) {
  await R.einmal('kp-experiment', { emoji: '🧪', titel: 'Ein Experiment', punkte: ['Zuerst sagst du voraus, was passiert.', 'Dann machst du zwei Runden, einmal unter dieser, einmal unter jener Bedingung.', 'Am Ende vergleichst du: Hattest du recht?'] });
  const el = R.seite('<div class="kr-hero"><span class="kr-emoji">🧪</span><span class="kr-kicker">Experiment</span><h2 class="kr-h2" data-vor>' + esc(t.titel || t.t) + '</h2><p class="kr-lead" data-vor>' + t.text + '</p></div>' +
    '<h3 class="kt-frage" data-vor>Deine Vorhersage: ' + esc(t.vorhersage) + '</h3><div class="kp-ab drei">' + t.optionen.map(([o], i) => '<button type="button" class="kr-wahl" data-w="' + i + '"><b>' + esc(o) + '</b></button>').join('') + '</div>', { schmal: true, aufgabe: 'Tipp deine Vorhersage.' });
  const vorher = +(await R.warte(el, '.kr-wahl')).w;
  const werte = [];
  for (let i = 0; i < t.runden.length; i++) {
    const rd = t.runden[i];
    const e2 = R.seite('<div class="kr-hero"><span class="kr-emoji">' + (rd.sy || '▶️') + '</span><span class="kr-kicker">Runde ' + (i + 1) + ' von ' + t.runden.length + '</span><h2 class="kr-h2" data-vor>' + esc(rd.name) + '</h2><p class="kr-lead" data-vor>' + rd.text + '</p>' + weiter('Los ➜') + '</div>', { schmal: true, aufgabe: 'Lies, was in dieser Runde passiert. Dann tipp „Los“.' });
    await R.warte(e2, '[data-w="weiter"]');
    let w;
    if (rd.pause) await pauseRunde(R, rd.pause);
    if (t.versuch === 'zahlen') w = await zahlenRunde(R, { sek: t.sek || 30, seed: 11 + i * 17, stoerung: rd.stoerung, ordnung: rd.ordnung });
    else if (t.versuch === 'merken') w = await merkenRunde(R, { personen: rd.personen, sek: t.sek || 20, trick: rd.trick, stoerung: rd.stoerung });
    else if (t.versuch === 'wurf') w = await wurfRunde(R, { weite: rd.weite, punkte: rd.punkte, satz: rd.satz, stoerung: rd.stoerung });
    else if (t.versuch === 'urteil') w = await urteilRunde(R, { items: rd.items, optionen: rd.optionen || t.antworten, sek: rd.sek || 0, info: !!rd.info, zeige: rd.zeige || 0, mass: t.mass, titel: rd.kurz || 'Karte', aufgabe: rd.aufgabe });
    else if (t.versuch === 'stopp') w = await stoppRunde(R, { anzahl: t.anzahl || 20, tempo: rd.tempo || 900, stoerung: rd.stoerung, seed: 5 + i * 13 });
    else if (t.versuch === 'teilen') w = await teilenRunde(R, { zuege: t.zuege || 6, ziel: rd.ziel, gegen: t.gegen });
    else if (t.versuch === 'naehe') w = await naeheRunde(R, { person: rd.person });
    else if (t.versuch === 'skala') w = await skalaRunde(R, { aktion: rd.aktion, sek: rd.sek || 0, frage: t.frage, pole: t.pole });
    else if (t.versuch === 'reaktion') w = await reaktionRunde(R, { stoerung: rd.stoerung });
    else if (t.versuch === 'zaehlen') w = await zaehlRunde(R, { sek: t.sek || 60, text: rd.aufgabe, knopf: rd.knopf });
    else if (t.versuch === 'zeit') w = await zeitRunde(R, { ziel: t.ziel || 30, hinweis: rd.hinweis });
    else if (t.versuch === 'puls') w = await pulsRunde(R, { vorher: rd.vorher });
    werte.push(w);
    R.ton('pling');
  }
  // Vergleich: Ergebnis-Schlüssel aus dem Datensatz (t.ergebnis(werte) → Schlüssel)
  const schluessel = t.ergebnis(werte);
  const treffer = t.optionen[vorher][1] === schluessel;
  const max = Math.max(...werte, 1);
  const e3 = R.seite('<span class="kr-kicker">Experiment · Ergebnis</span><h2 class="kr-h2" data-vor>' + esc(t.titel || t.t) + '</h2>' +
    '<div class="kp-saeulen">' + werte.map((w, i) => '<div><b>' + w + ' <small>' + esc(t.einheit || EINHEIT[t.versuch]) + '</small></b><i style="height:' + Math.max(6, (w / max) * 100).toFixed(0) + '%"></i><span>' + esc(t.runden[i].kurz || t.runden[i].name) + '</span></div>').join('') + '</div>' +
    '<div class="kr-hinweis ' + (treffer ? 'gut' : '') + '" data-vor>Deine Vorhersage: <b>' + esc(t.optionen[vorher][0]) + '</b> · ' + (treffer ? '✓ Das hat bei dir gestimmt.' : 'Bei dir kam es anders.') + ' ' + esc(t.deutung ? t.deutung(werte, schluessel) : '') + '</div>' +
    (t.wissen ? R.fakt(t.wissen[0], t.wissen[1]) : '') + weiter(), { schmal: true, aufgabe: 'Vergleich die Runden und lies den Fakt. Dann „Weiter“.' });
  R.ton(treffer ? 'melodie2' : 'pling');
  await R.warte(e3, '[data-w="weiter"]');
  return { ja: true, werte, vorher: t.optionen[vorher][0], treffer, marke: werte.join(' · ') + ' ' + (t.einheit || EINHEIT[t.versuch]) };
}

// Achtsamkeit: t.schritte = [Text …], t.sek (je Schritt), t.atem (Atemkreis), t.frage, t.antworten
async function achtsam(R, t) {
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.titel || t.t) + '</h2><p class="kr-lead" data-vor>' + t.text + '</p>' +
    '<div class="kp-atem' + (t.atem ? ' an' : '') + '"><i></i><span>bereit?</span></div><p class="kp-schritt" data-vor></p>' +
    '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn" data-v>🔊 Vorlesen lassen</button><button type="button" class="kr-btn haupt" data-w="los">Starten</button></div>', { schmal: true, aufgabe: 'Setz dich bequem hin. Tipp „Starten“ und folge dem Text. Mit 🔊 liest das Gerät vor (Kopfhörer).' });
  let vor = false;
  el.querySelector('[data-v]').onclick = (e) => { vor = !vor; e.currentTarget.classList.toggle('an', vor); };
  await R.warte(el, '[data-w="los"]');
  el.querySelector('.tk-knoepfe').innerHTML = '';
  const kreis = el.querySelector('.kp-atem'), p = el.querySelector('.kp-schritt'), lab = kreis.querySelector('span');
  kreis.classList.add('laeuft');
  let atemUhr = null;
  if (t.atem) { let ein = true; lab.textContent = 'ein'; atemUhr = setInterval(() => { ein = !ein; lab.textContent = ein ? 'ein' : 'aus'; kreis.classList.toggle('aus', !ein); }, (ein ? 4000 : 5000) * schnell()); }
  for (const s of t.schritte) {
    p.classList.remove('neu'); void p.offsetWidth; p.textContent = s; p.classList.add('neu');
    if (vor) R.vorlesen(s);
    await R.pause((t.sek || 9) * 1000 * schnell());
  }
  if (atemUhr) clearInterval(atemUhr);
  kreis.classList.remove('laeuft'); lab.textContent = '✓';
  p.insertAdjacentHTML('afterend', '<h3 class="kt-frage">' + esc(t.frage || 'Wie fühlst du dich jetzt?') + '</h3><div class="kr-chips kp-nach">' + (t.antworten || ['ruhiger', 'gleich', 'unruhiger']).map((a) => '<button type="button" class="kr-chip" data-w="' + esc(a) + '">' + esc(a) + '</button>').join('') + '</div>');
  R.aufgabe('Tipp, wie es dir jetzt geht.');
  const { w } = await R.warte(el, '.kp-nach [data-w]');
  return { ja: true, danach: w, marke: '✓ ' + w };
}

// Auswahl fürs Blatt: t.frage, t.optionen = [[sy, Text]], t.min, t.max
async function wahl(R, t, stand) {
  const S = (stand['w_' + t.id] = stand['w_' + t.id] || { an: [], privat: false });
  S.an = S.an.filter((x) => t.optionen.some(([, o]) => o === x));   // Optionen, die es nicht mehr gibt (gekürzte Listen), fallen weg
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.frage) + '</h2>' + (t.text ? '<p class="kr-lead" data-vor>' + t.text + '</p>' : '') +
    '<div class="kr-chips kp-wahl">' + t.optionen.map(([sy, x]) => '<button type="button" class="kr-chip' + (S.an.includes(x) ? ' an' : '') + '" data-o="' + esc(x) + '">' + sy + ' ' + esc(x) + '</button>').join('') + '</div>' +
    '<div class="kp-privat"><button type="button" data-p="0">👥 aufs Blatt</button><button type="button" data-p="1">🔒 nur für mich</button></div>' +
    '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>Weiter ➜</button></div>', { schmal: true, aufgabe: 'Tipp ' + (t.min === t.max ? t.min : t.min + ' bis ' + t.max) + ' Dinge an. Dann „Weiter“.' });
  const neu = () => { el.querySelector('[data-w="weiter"]').disabled = S.an.length < t.min; el.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('an', (b.dataset.p === '1') === S.privat)); };
  neu();
  el.addEventListener('click', (e) => {
    const p = e.target.closest('[data-p]'); if (p) { S.privat = p.dataset.p === '1'; neu(); R.sichern(); return; }
    const b = e.target.closest('[data-o]'); if (!b) return;
    const x = b.dataset.o, i = S.an.indexOf(x);
    if (i >= 0) S.an.splice(i, 1); else if (S.an.length < t.max) S.an.push(x); else { R.meldung('Höchstens ' + t.max + '.'); return; }
    b.classList.toggle('an', S.an.includes(x)); R.ton('klick'); neu(); R.sichern();
  });
  await R.warte(el, '[data-w="weiter"]');
  return { ja: true, an: S.an.slice(), privat: S.privat, marke: '✓ ' + S.an.length };
}

// Ampel: t.dinge = [[sy, Text]], t.farben = [[Name rot], [gelb], [grün]] → jedes Ding antippen, bis die Farbe passt
async function ampel(R, t, stand) {
  const S = (stand['a_' + t.id] = stand['a_' + t.id] || {});
  const F = [['rot', '#ff5d73'], ['gelb', '#ffd166'], ['gruen', '#3ddc97']];
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>' + esc(t.frage) + '</h2>' +
    '<div class="kp-legende">' + F.map(([k, f], i) => '<span><i style="background:' + f + '"></i>' + esc(t.farben[i]) + '</span>').join('') + '</div>' +
    '<div class="kp-knoepfe">' + t.dinge.map(([sy, x], i) => '<button type="button" class="kp-knopf" data-i="' + i + '" data-f="' + (S[i] || '') + '"><span>' + sy + '</span><b>' + esc(x) + '</b></button>').join('') + '</div>' +
    '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>Weiter ➜</button></div>', { schmal: true, aufgabe: 'Tipp jeden Knopf an: 1× rot, 2× gelb, 3× grün. Dann „Weiter“.' });
  const neu = () => { el.querySelector('[data-w="weiter"]').disabled = t.dinge.some((_, i) => !S[i]); };
  neu();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.kp-knopf'); if (!b) return;
    const i = +b.dataset.i, jetzt = F.findIndex(([k]) => k === S[i]);
    S[i] = F[(jetzt + 1) % 3][0]; b.dataset.f = S[i]; R.ton('klick'); neu(); R.sichern();
  });
  await R.warte(el, '[data-w="weiter"]');
  const rot = t.dinge.filter((_, i) => S[i] === 'rot').map(([, x]) => x);
  return { ja: true, rot, marke: '✓ ' + rot.length + ' rot' };
}

// Erklären (Selbstlernen ohne Unterricht): t.karten = [{ sy, titel, text, beispiel?, merke? }] – eine Karte je Seite, kurz und konkret.
// t.check = { frage, optionen: [..], richtig: Index, x } – eine Verständnisfrage am Ende. Falsch → Erklärung und die passende Karte noch einmal.
async function erklaeren(R, t) {
  const n = t.karten.length;
  // Aufzählungen „1. … 2. … 3. …“ in einem Absatz: jede Nummer auf eine eigene Zeile (leichter zu lesen)
  const zeilen = (s) => (/(^|\s)1\.\s/.test(s) && /\s2\.\s/.test(s) && !/<br/.test(s) ? s.replace(/\s(?=[2-9]\.\s)/g, '<br>') : s);
  const kartenSeite = (i, zurueck) => {
    const k = t.karten[i], letzte = i === n - 1;
    return R.seite('<span class="kr-kicker">' + esc(t.t) + (zurueck ? ' · noch einmal' : ' · ' + (i + 1) + ' von ' + n) + '</span>' +
      '<div class="kp-erkl"><span class="kp-erkl-sy">' + k.sy + '</span><h2 class="kr-h2" data-vor>' + esc(k.titel) + '</h2><p class="kr-lead" data-vor>' + zeilen(k.text) + '</p>' +
      (k.beispiel ? '<div class="kp-erkl-bsp" data-vor><b>Beispiel:</b> ' + zeilen(k.beispiel) + '</div>' : '') +
      (k.merke ? '<div class="kp-erkl-merke" data-vor><b>Merke:</b> ' + k.merke + '</div>' : '') + '</div>' +
      '<div class="kp-erkl-punkte">' + t.karten.map((_, j) => '<i class="' + (j < i ? 'f' : j === i ? 'j' : '') + '"></i>').join('') + '</div>' +
      weiter(zurueck ? 'Zurück zur Frage ➜' : letzte && !t.check ? 'Verstanden ➜' : 'Weiter ➜'), { schmal: true, aufgabe: 'Lies die Karte. Mit 🔊 oben wird sie vorgelesen. Dann „Weiter“.' });
  };
  for (let i = 0; i < n; i++) { const el = kartenSeite(i); await R.warte(el, '[data-w="weiter"]'); }
  let versuche = 0, ok = true;
  if (t.check) {
    const c = t.check;
    for (;;) {
      versuche++;
      const reihe = misch(c.optionen.map((o, j) => j));
      const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · Hast du es verstanden?</span><div class="kp-aussage klein" data-vor>' + esc(c.frage) + '</div>' +
        '<div class="kp-ab">' + reihe.map((j) => '<button type="button" class="kr-wahl kp-mf" data-w="' + j + '"><b>' + esc(c.optionen[j]) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>',
        { schmal: true, aufgabe: 'Tipp die richtige Antwort.' });
      const { w } = await R.warte(el, '.kp-mf');
      ok = +w === c.richtig;
      el.querySelectorAll('.kp-mf').forEach((b) => { b.disabled = true; b.classList.add(+b.dataset.w === c.richtig ? 'kp-ok' : b.dataset.w === w ? 'kp-falsch' : 'kp-aus'); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '" data-vor>' + (ok ? '✓ <b>Richtig.</b> ' : '✗ <b>Noch nicht.</b> ') + esc(c.x || '') + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = ok || versuche >= 2 ? '<button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>'
        : '<button type="button" class="kr-btn" data-w="lesen">📖 Karte noch einmal lesen</button><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>';
      R.ton(ok ? 'pling' : 'falsch'); sichtbar(el);
      const r = await R.warte(el, '[data-w]');
      if (r.w === 'lesen') { const el2 = kartenSeite(Math.max(0, Math.min(n - 1, c.karte == null ? n - 1 : c.karte)), true); await R.warte(el2, '[data-w="weiter"]'); continue; }
      break;
    }
  }
  return { ja: ok, versuche, marke: ok ? '✓ verstanden' : 'gelesen' };
}

// ---------------------------------------------------------------- Fassung 6 (8.12.2026): Spiel statt Heft-Wiederholung
// Merken: t Dinge kurz zeigen, dann unter doppelt so vielen wiederfinden (höchstens so viele antippen, wie gezeigt wurden)
const DINGE = ['🍎', '🚲', '⚽', '🎸', '📱', '🔑', '🐶', '🌵', '🎧', '🍕', '⏰', '📚', '🧢', '🚗', '🌙', '⭐', '🎁', '🕶️', '🧦', '🏀', '🍦', '🐱', '✏️', '☂️'];
async function dingeRunde(R, { anzahl = 8, sek = 8, seed = 3 }) {
  const r = zufall(seed), alle = misch(DINGE, r), gezeigt = alle.slice(0, anzahl), feld = misch(alle.slice(0, anzahl * 2), r);
  const el = R.seite('<div class="kp-zkopf"><span class="kr-kicker">Merk dir diese ' + anzahl + ' Dinge</span><b class="kp-zeit">' + sek + '</b></div><div class="kp-dinge">' + gezeigt.map((d) => '<span>' + d + '</span>').join('') + '</div>', { schmal: true, aufgabe: 'Schau genau hin. Gleich sind sie weg.' });
  const t0 = performance.now();
  for (;;) { await R.pause(200); const rest = Math.max(0, sek - Math.floor((performance.now() - t0) / 1000 / schnell())); el.querySelector('.kp-zeit').textContent = rest; if (rest <= 0) break; }
  const e2 = R.seite('<div class="kp-zkopf"><span class="kr-kicker">Welche ' + anzahl + ' waren es?</span><b class="kp-zeit">0/' + anzahl + '</b></div><div class="kp-dinge kp-dingwahl">' + feld.map((d) => '<button type="button" class="kp-ding" data-d="' + d + '">' + d + '</button>').join('') + '</div>' + weiter('Fertig ➜'), { schmal: true, aufgabe: 'Tipp die Dinge an, die du gesehen hast. Höchstens ' + anzahl + '.' });
  const an = new Set();
  e2.querySelector('.kp-dingwahl').addEventListener('click', (e) => {
    const b = e.target.closest('.kp-ding'); if (!b) return;
    const d = b.dataset.d;
    if (an.has(d)) an.delete(d); else if (an.size < anzahl) an.add(d); else { R.meldung('Höchstens ' + anzahl + '.'); return; }
    b.classList.toggle('an', an.has(d)); e2.querySelector('.kp-zeit').textContent = an.size + '/' + anzahl; R.ton('klick');
  });
  await R.warte(e2, '[data-w="weiter"]');
  let treffer = 0;
  e2.querySelectorAll('.kp-ding').forEach((b) => { const war = gezeigt.includes(b.dataset.d); if (war && an.has(b.dataset.d)) treffer++; b.classList.add(war ? 'war' : 'nicht'); b.disabled = true; });
  await R.pause(900 * schnell());
  return treffer;
}

// Wie gut kennst du dich? t.challenges = [{ id, sy, titel, text, frage, stufen: [beste … schlechteste] }] – erst schätzen, dann testen.
// Punkte gibt es nicht fürs Können, sondern fürs richtige Einschätzen (Volltreffer 2, knapp 1).
async function kenntest(R, t, stand) {
  await R.einmal('kp-kenntest', { emoji: '🎯', titel: 'Wie gut kennst du dich?', punkte: ['Vor jeder Challenge schätzt du, wie gut du sein wirst.', 'Dann spielst du sie.', 'Punkte gibt es nicht fürs Können, sondern fürs richtige Schätzen.'] });
  const STUFE = {
    zeit: (w) => { const d = Math.abs(w - 10); return d <= 0.5 ? 0 : d <= 1.5 ? 1 : 2; },
    merken: (w) => (w >= 7 ? 0 : w >= 5 ? 1 : 2),
    wurf: (w) => (w >= 4 ? 0 : w >= 2 ? 1 : 2),
    reaktion: (w) => (w < 320 ? 0 : w <= 420 ? 1 : 2),
  };
  const zeile = [];
  let punkte = 0, unter = 0, ueber = 0;
  for (let i = 0; i < t.challenges.length; i++) {
    const c = t.challenges[i];
    const el = R.seite('<div class="kr-hero"><span class="kr-emoji">' + c.sy + '</span><span class="kr-kicker">Challenge ' + (i + 1) + ' von ' + t.challenges.length + '</span><h2 class="kr-h2" data-vor>' + esc(c.titel) + '</h2><p class="kr-lead" data-vor>' + c.text + '</p></div>' +
      '<h3 class="kt-frage" data-vor>Schätz zuerst: ' + esc(c.frage) + '</h3><div class="kp-ab drei">' + c.stufen.map((o, j) => '<button type="button" class="kr-wahl" data-w="' + j + '"><b>' + esc(o) + '</b></button>').join('') + '</div>', { schmal: true, aufgabe: 'Tipp deine Schätzung. Dann geht es los.' });
    const vorher = +(await R.warte(el, '.kr-wahl')).w;
    let w, text;
    if (c.id === 'zeit') { w = await zeitRunde(R, { ziel: 10, hinweis: 'Nicht zählen, nur fühlen.' }); text = String(w).replace('.', ',') + ' Sekunden'; }
    else if (c.id === 'merken') { w = await dingeRunde(R, { anzahl: 8, sek: 8, seed: 3 + i }); text = w + ' von 8'; }
    else if (c.id === 'wurf') { w = await wurfRunde(R, { weite: 'mittel', punkte: 1, wuerfe: 5 }); text = w + ' von 5 Treffern'; }
    else { w = await reaktionRunde(R, {}); text = w + ' ms'; }
    const ist = STUFE[c.id](w), d = Math.abs(ist - vorher);
    if (ist < vorher) unter++; else if (ist > vorher) ueber++;
    const p = d === 0 ? 2 : d === 1 ? 1 : 0; punkte += p;
    const urteil = d === 0 ? '🎯 Volltreffer! Du hast dich genau richtig eingeschätzt.' : ist < vorher ? '📈 Du warst besser, als du gedacht hast.' : '📉 Du hast dich etwas zu gut eingeschätzt.';
    zeile.push(c.titel + ': geschätzt „' + c.stufen[vorher] + '“, geschafft ' + text);
    const e2 = R.seite('<span class="kr-kicker">' + esc(c.titel) + ' · Ergebnis</span><div class="kp-kt"><div><small>Geschätzt</small><b>' + esc(c.stufen[vorher]) + '</b></div><span>→</span><div class="ist"><small>Geschafft</small><b>' + esc(text) + '</b><em>' + esc(c.stufen[ist]) + '</em></div></div>' +
      '<div class="kr-hinweis ' + (d === 0 ? 'gut' : '') + '" data-vor>' + urteil + ' <b>+' + p + ' Punkt' + (p === 1 ? '' : 'e') + '</b></div>' + weiter(i < t.challenges.length - 1 ? 'Nächste Challenge ➜' : 'Auswertung ➜'), { schmal: true, aufgabe: 'Vergleich deine Schätzung mit dem Ergebnis.' });
    R.ton(d === 0 ? 'melodie2' : 'pling');
    await R.warte(e2, '[data-w="weiter"]');
  }
  const max = t.challenges.length * 2;
  const typ = unter > ueber ? ['📈', 'Du schätzt dich eher zu streng ein.', 'Du kannst mehr, als du denkst. Trau dir öfter etwas zu.'] : ueber > unter ? ['📉', 'Du schätzt dich eher zu gut ein.', 'Das ist nicht schlimm. Prüfen lohnt sich: Dann weißt du genau, wo du stehst.'] : ['🎯', 'Du kennst dich ziemlich genau.', 'Gut! Und auch dein Bild von dir kann sich ändern, wenn du übst.'];
  const e3 = R.seite('<div class="kr-hero kr-mitte"><span class="kr-emoji">' + typ[0] + '</span><span class="kr-kicker">' + esc(t.t) + '</span><div class="kr-gross">' + punkte + ' von ' + max + '</div><h2 class="kr-h2" data-vor>' + typ[1] + '</h2><p class="kr-lead" data-vor>' + typ[2] + '</p></div>' +
    (t.fakt ? R.fakt(t.fakt[0], t.fakt[1]) : '') + weiter(), { schmal: true, aufgabe: 'Lies deine Auswertung. Dann „Weiter“.' });
  R.ton('melodie2');
  await R.warte(e3, '[data-w="weiter"]');
  return { ja: true, punkte, max, typ: typ[1], zeilen: zeile, text: typ[1] + ' ' + zeile.join(' · '), marke: punkte + '/' + max };
}

// Meine Spielerkarte: Rolle, 30 Punkte auf 6 Werte verteilen (wer irgendwo mehr will, muss woanders abgeben), Akku, Superkraft, Kryptonit
async function spielerkarte(R, t, stand) {
  const S = (stand['k_' + t.id] = stand['k_' + t.id] || {});
  const el = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · 1 von 3</span><h2 class="kr-h2" data-vor>Welche Rolle spielst du meistens in einer Gruppe?</h2>' +
    '<div class="kp-ab kp-rollen">' + t.rollen.map(([sy, n, x], i) => '<button type="button" class="kr-wahl" data-w="' + i + '"><span class="sy">' + sy + '</span><b>' + esc(n) + '</b><small>' + esc(x) + '</small></button>').join('') + '</div>', { aufgabe: 'Tipp die Rolle, die am besten zu dir passt.' });
  S.rolle = +(await R.warte(el, '.kr-wahl')).w;
  const werte = (S.werte = S.werte && S.werte.length === t.werte.length ? S.werte : t.werte.map(() => 5));
  const e2 = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · 2 von 3</span><h2 class="kr-h2" data-vor>Verteil deine Punkte</h2><p class="kr-lead" data-vor>Jeder Wert hat 5. Willst du irgendwo mehr, musst du woanders etwas abgeben. Höchstens 10, mindestens 1.</p>' +
    '<div class="kp-sk-werte">' + t.werte.map(([sy, n], i) => '<div data-i="' + i + '"><span class="sy">' + sy + '</span><b>' + esc(n) + '</b><button type="button" data-d="-1">−</button><span class="balken"><i></i></span><em>5</em><button type="button" data-d="1">+</button></div>').join('') + '</div>' +
    '<p class="kp-sk-rest" data-vor></p>' + weiter(), { schmal: true, aufgabe: 'Tipp + und −. Die Summe bleibt immer gleich.' });
  const zeig = () => {
    e2.querySelectorAll('.kp-sk-werte > div').forEach((d) => { const v = werte[+d.dataset.i]; d.querySelector('em').textContent = v; d.querySelector('.balken i').style.width = v * 10 + '%'; });
    const frei = 30 - werte.reduce((a, b) => a + b, 0);
    e2.querySelector('.kp-sk-rest').textContent = frei > 0 ? 'Noch ' + frei + ' Punkt' + (frei === 1 ? '' : 'e') + ' zu verteilen.' : 'Alle 30 Punkte sind verteilt.';
  };
  zeig();
  e2.querySelector('.kp-sk-werte').addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const i = +b.closest('[data-i]').dataset.i, d = +b.dataset.d, frei = 30 - werte.reduce((a, c) => a + c, 0);
    if (d > 0 && (frei <= 0 || werte[i] >= 10)) { R.meldung(werte[i] >= 10 ? 'Höchstens 10.' : 'Erst woanders etwas abgeben.'); return; }
    if (d < 0 && werte[i] <= 1) { R.meldung('Mindestens 1.'); return; }
    werte[i] += d; R.ton('klick'); zeig(); R.sichern();
  });
  await R.warte(e2, '[data-w="weiter"]');
  const gruppe = (key, titel, liste) => '<h3 class="kt-frage">' + esc(titel) + '</h3><div class="kr-chips kp-sk-gruppe" data-g="' + key + '">' + liste.map(([sy, x], i) => '<button type="button" class="kr-chip" data-i="' + i + '">' + sy + ' ' + esc(x) + '</button>').join('') + '</div>';
  const e3 = R.seite('<span class="kr-kicker">' + esc(t.t) + ' · 3 von 3</span><h2 class="kr-h2" data-vor>Akku, Superkraft und Kryptonit</h2>' +
    gruppe('akku', 'Wie lädt dein Akku?', t.akku) + gruppe('kraft', 'Deine Superkraft: Wann bist du am besten?', t.superkraft) + gruppe('krypto', 'Dein Kryptonit: Was raubt dir Kraft?', t.kryptonit) +
    '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>Karte zeigen ➜</button></div>', { schmal: true, aufgabe: 'Tipp in jeder Reihe eins an.' });
  const wahl = {};
  e3.addEventListener('click', (e) => {
    const b = e.target.closest('.kp-sk-gruppe .kr-chip'); if (!b) return;
    const g = b.closest('[data-g]'); wahl[g.dataset.g] = +b.dataset.i;
    g.querySelectorAll('.kr-chip').forEach((c) => c.classList.toggle('an', c === b)); R.ton('klick');
    e3.querySelector('[data-w="weiter"]').disabled = Object.keys(wahl).length < 3;
  });
  await R.warte(e3, '[data-w="weiter"]');
  Object.assign(S, wahl);
  const [rsy, rn] = t.rollen[S.rolle], top = werte.indexOf(Math.max(...werte));
  const karteHtml = '<div class="kp-sk-karte"><div class="kp-sk-kopf"><span class="wert">' + werte[top] * 10 + '</span><span class="pos">' + esc(t.werte[top][1]) + '</span></div><span class="kp-sk-rsy">' + rsy + '</span><b class="kp-sk-rolle">' + esc(rn) + '</b>' +
    '<div class="kp-sk-stats">' + t.werte.map(([sy, n], i) => '<span><b>' + werte[i] * 10 + '</b> ' + esc(n) + '</span>').join('') + '</div>' +
    '<div class="kp-sk-zeilen"><span>' + t.akku[S.akku][0] + ' ' + esc(t.akku[S.akku][1]) + '</span><span>⚡ ' + esc(t.superkraft[S.kraft][1]) + '</span><span>🪨 ' + esc(t.kryptonit[S.krypto][1]) + '</span></div></div>';
  const e4 = R.seite('<span class="kr-kicker">' + esc(t.t) + '</span><h2 class="kr-h2" data-vor>Das bist du, als Spielerkarte</h2>' + karteHtml +
    (t.danach ? '<p class="kr-lead" data-vor>' + t.danach + '</p>' : '') + weiter(), { schmal: true, aufgabe: 'Schau dir deine Karte an. Sie kommt aufs Blatt.' });
  R.ton('melodie2');
  await R.warte(e4, '[data-w="weiter"]');
  return { ja: true, rolle: rn, werte: t.werte.map(([, n], i) => n + ' ' + werte[i] * 10).join(', '), akku: t.akku[S.akku][1], kraft: t.superkraft[S.kraft][1], krypto: t.kryptonit[S.krypto][1], marke: '🃏 ' + rn };
}

const ARTEN = { erklaeren, karte, paare, molekuel, test, quiz, raten, sortieren, faelle, ordnen, experiment, achtsam, wahl, ampel, kenntest, spielerkarte };

// ---------------------------------------------------------------- Kapitel-Spiel
// def = { code, heft, nr, titel, frage, a1, a2, emoji, teile: [{ id, art, t, sy, x, …, blatt?: (erg) => [[Titel, Wert]] }], check: [3 Sätze], fragen: [Gesprächsfragen] }
export function kompassSpiel(def) {
  return function ({ R, stand, fertig }) {
    stand.t0 = stand.t0 || Date.now();
    R.hilfe(def.hilfe || 'Spiel die Teile der Reihe nach. Nach jedem Teil kannst du aufhören, dein Stand bleibt gespeichert. Am Ende kommen der Kapitel-Check und dein Blatt.');
    const erg = (id) => ((stand.teile || {})[id] || {}).erg || null;

    async function abschluss() {
      const S = (stand.check = stand.check || {});
      const GES = [['😀', 'stimmt'], ['😐', 'ein bisschen'], ['🙁', 'nicht']];
      const el = R.seite('<span class="kr-kicker">Kompass #' + def.heft + ' · Kapitel ' + def.nr + '</span><h2 class="kr-h2" data-vor>⭐ Kapitel-Check</h2><p class="kr-lead" data-vor>Tipp bei jedem Satz ein Gesicht an.</p>' +
        '<div class="kp-check">' + def.check.map((s, i) => '<div><p data-vor>' + esc(s) + '</p><span>' + GES.map(([g, n]) => '<button type="button" data-c="' + i + '" data-g="' + n + '" class="' + (S[i] === n ? 'an' : '') + '" aria-label="' + n + '">' + g + '</button>').join('') + '</span></div>').join('') + '</div>' +
        '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>Mein Blatt ➜</button></div>', { schmal: true, aufgabe: 'Tipp bei jedem Satz 😀, 😐 oder 🙁. Dann „Mein Blatt“.' });
      const pruef = () => { el.querySelector('[data-w="weiter"]').disabled = def.check.some((_, i) => !S[i]); };
      pruef();
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; S[b.dataset.c] = b.dataset.g; el.querySelectorAll('[data-c="' + b.dataset.c + '"]').forEach((x) => x.classList.toggle('an', x === b)); R.ton('klick'); pruef(); R.sichern(); });
      await R.warte(el, '[data-w="weiter"]');
      // Blatt
      const abschnitte = [];
      for (const t of def.teile) { const e = erg(t.id); if (t.blatt && e) { const felder = t.blatt(e).filter(Boolean).map(([titel, wert, breit]) => ({ titel, wert, breit: breit !== false })); if (felder.length) abschnitte.push({ titel: t.t, felder }); } }
      abschnitte.push({ titel: 'Kapitel-Check', felder: def.check.map((s, i) => ({ titel: s, wert: { stimmt: '😀 stimmt', 'ein bisschen': '😐 ein bisschen', nicht: '🙁 nicht' }[S[i]] || '', breit: true })) });
      const cv = await blattAuto({ titel: def.titel, unter: 'Kompass #' + def.heft + ' · Kapitel ' + def.nr + (R.spielerName ? ' · ' + R.spielerName : ''), rechts: [new Date().toLocaleDateString('de-LU')], a1: def.a1, a2: def.a2, akzent: def.akzent || '#5a4fcf', abschnitte, fragen: def.fragen, fuss: 'Annexe Junglinster · Kompass · Antworten „nur für mich“ stehen nicht hier · Reden hilft: 116 111' });
      const privat = def.teile.filter((t) => { const e = erg(t.id); return e && e.privat; }).length;
      await blattZeigen(R, { cv, titel: def.titel, datei: 'Kompass-' + def.heft + '-K' + def.nr, text: 'Dein Blatt zu Kapitel ' + def.nr + '.', privatAnzahl: privat, weiter: 'Fertig' });
      const sterne = def.teile.map((t) => [t.t, erg(t.id) && erg(t.id).ja ? 1 : 0, 1]);
      const ja = sterne.filter((x) => x[1]).length;
      const lehrer = def.teile.map((t) => { const e = erg(t.id); return e && e.marke ? [t.t, e.marke.replace(/^✓ ?/, '') || 'gespielt'] : null; }).filter(Boolean);
      const blatt = abschnitte.flatMap((a) => a.felder.filter((f) => f.wert && (!Array.isArray(f.wert) || f.wert.length)).map((f) => [a.titel + ' · ' + f.titel + ':', Array.isArray(f.wert) ? f.wert.join(', ') : f.wert]));
      const erstes = !stand.profil;
      stand.profil = true; R.sichern();
      fertig({ code: def.code, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
        spiel: { sterne, lehrer, blatt, fragen: def.fragen || [], fragenTitel: 'Fragen für die Gruppe', belohnt: ja === sterne.length },
        frage: (def.fragen || [''])[0], satz: '', skillJa: ja, skillVon: sterne.length, entscheidungen: [], momente: [], notizen: [], skalen: [] });
      return erstes ? 'fertig' : 'nochmal';
    }

    async function lauf() {
      const teile = def.teile.map((t) => ({ id: t.id, t: t.t, sy: t.sy, x: t.x, lauf: () => ARTEN[t.art](R, t, stand), marke: (e) => (e && e.marke) || 'gespielt' }));
      return ablauf(R, stand, {
        hero: { emoji: def.emoji, kicker: 'Kompass #' + def.heft + ' · Kapitel ' + def.nr, titel: def.titel, text: def.einstieg, unter: () => 'Die große Frage: ' + esc(def.frage) },
        teile, abschluss, schluss: { sy: '⭐', t: 'Kapitel-Check und Blatt', x: 'Drei Sätze, dann dein Blatt zum Teilen oder Drucken' },
      });
    }
    return { lauf };
  };
}
