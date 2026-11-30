// ATEM-48 „Vier ein, acht aus“ – REAL TALK #03, Stunde 2 „Das Puls-Labor“. Auftrag 29.11.2026.
// Die Stunde: „Heute glauben wir nichts. Wir messen.“ Puls finden, Vollgas mit Würfel, drei Bremsen (sitzen, 4 ein/8 aus,
// Fäuste an und los) – welche bringt deinen Puls wirklich runter? Sami wartet vor dem Lehrerzimmer. Das Spiel macht daraus:
//   1 Puls finden – Finger an den Hals, bei jedem Schlag tippen: Das Spiel rechnet deinen Puls aus.
//   2 Sami vor dem Lehrerzimmer – Signale erkennen, dann mit Sami atmen (Atem-Kreis): Samis Puls sinkt.
//   3 Das Puls-Labor – dreimal Vollgas (Würfel), messen, eine Bremse, messen. Am Ende siehst du, was bei DIR wirkt.
// Wer sich nicht bewegen kann oder will, nimmt Samis Werte („Mit Sami messen“) – niemand muss vor anderen etwas vormachen.
// Fakten: Balban et al. 2023 (Cell Reports Medicine) – Atmen mit langem Ausatmen hob die Stimmung, 5 Minuten am Tag.
//         Zaccaro et al. 2018 (Frontiers in Human Neuroscience) – langsames Atmen beruhigt Herz und Nerven.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'ATEM-48';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
export const BREMSEN = [
  { id: 'a', t: 'Einfach sitzen', sy: '🪑', wie: 'Setz dich hin. Mach nichts Besonderes.', sami: 12 },
  { id: 'b', t: '4 ein, 8 aus', sy: '🌬', wie: 'Atme 4 Sekunden durch die Nase ein. Dann 8 Sekunden langsam durch den Mund aus.', sami: 26 },
  { id: 'c', t: 'Fäuste an und los', sy: '✊', wie: 'Mach feste Fäuste, zähl bis 5. Dann lass ganz los. Immer wieder.', sami: 18 },
];
const bremseT = (id) => (id === 'gleich' ? 'alle fast gleich' : (BREMSEN.find((b) => b.id === id) || { t: '–' }).t);
const WUERFEL = { 1: 'Hampelmann', 2: 'Hampelmann', 3: 'Auf der Stelle laufen', 4: 'Auf der Stelle laufen', 5: 'Kniebeugen', 6: 'Kniebeugen' };
export const SIGNALE = [{ t: 'Bein wippt', ja: true }, { t: 'Hände schwitzen', ja: true }, { t: 'Film im Kopf', ja: true }, { t: 'er gähnt', ja: false }, { t: 'Herz klopft', ja: true }, { t: 'er singt', ja: false }];
const FRAGEN_GRUPPE = ['Welche Bremse geht im Unterricht, ohne dass es einer merkt?', 'Wirken alle Bremsen gleich? Was fühlt sich ruhiger an?', 'Wo wartet ihr ungern – und was macht euer Körper dann?'];

export function atemSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const M = stand.mess = stand.mess || { modus: null, ruhe: null, labor: {} };
  const samiPuls = (basis) => Math.round(basis + (Math.random() * 6 - 3));

  // Puls messen: 15 Sekunden, bei jedem Schlag tippen
  async function messen(titel, { kicker }) {
    if (M.modus === 'sami') return null;
    const el = R.seite('<span class="kr-kicker">' + esc(kicker) + '</span><h2 class="kr-h2" data-vor>' + esc(titel) + '</h2>' +
      '<div class="at-mess"><div class="at-finger">☝️✌️<small>Zwei Finger an den Hals – neben den Kehlkopf. Oder innen ans Handgelenk.</small></div>' +
      '<button type="button" class="at-herz" data-herz disabled>❤️<b>0</b><small>Schläge</small></button><div class="at-uhr"><i></i></div><p class="at-zeit kr-leise">Tipp „Start“, wenn du deinen Puls spürst.</p></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="start">▶ Start – 15 Sekunden</button><button type="button" class="kr-btn" data-w="nicht">Ich finde meinen Puls nicht</button></div>', { schmal: true, aufgabe: 'Leg zwei Finger an den Hals. Tipp „Start“. Dann tipp das Herz bei jedem Schlag, den du spürst – 15 Sekunden lang.' });
    for (;;) {
      const { w } = await R.warte(el, '[data-w]');
      if (w === 'nicht') {
        el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis"><b>Tipp:</b> Drück etwas fester – aber nicht zu fest. Am Hals spürt man ihn meistens gut, unterhalb vom Kiefer. Klappt es nicht, misst du mit Sami.</div>';
        el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="start">▶ Nochmal versuchen</button><button type="button" class="kr-btn" data-w="sami">Mit Sami messen</button>';
        R.aufgabe('Versuch es nochmal – oder miss mit Sami.');
        const { w: w2 } = await R.warte(el, '[data-w]');
        if (w2 === 'sami') { M.modus = 'sami'; sichern(); return null; }
      }
      // Messung
      let n = 0; const herz = el.querySelector('[data-herz]'); herz.disabled = false;
      el.querySelector('.tk-knoepfe').innerHTML = ''; el.querySelector('.tk-rueck').innerHTML = '';
      const tipp = () => { n++; herz.querySelector('b').textContent = n; herz.classList.remove('schlag'); void herz.offsetWidth; herz.classList.add('schlag'); };
      herz.addEventListener('click', tipp);
      const dauer = 15000 * schnell(), uhr = el.querySelector('.at-uhr i');
      uhr.style.transition = 'none'; uhr.style.width = '100%'; requestAnimationFrame(() => requestAnimationFrame(() => { uhr.style.transition = 'width ' + dauer / 1000 + 's linear'; uhr.style.width = '0%'; }));
      R.aufgabe('Tipp das Herz bei jedem Schlag, den du spürst. Die Zeit läuft.');
      el.querySelector('.at-zeit').textContent = 'Zähl mit: Bei jedem Schlag tippen!';
      R.ton('klick');
      await R.pause(dauer);
      herz.removeEventListener('click', tipp); herz.disabled = true;
      R.ton('pling');
      const puls = n * 4;
      if (puls < 40 || puls > 200) {
        el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">' + n + ' Schläge × 4 = ' + puls + '. Das ist ungewöhnlich – vielleicht hast du nicht jeden Schlag getippt. Nochmal?</div>';
        el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="start">▶ Nochmal</button><button type="button" class="kr-btn" data-w="sami">Mit Sami messen</button>';
        herz.querySelector('b').textContent = '0';
        R.aufgabe('Miss nochmal – oder miss mit Sami.');
        const { w: w3 } = await R.warte(el, '[data-w]');
        if (w3 === 'sami') { M.modus = 'sami'; sichern(); return null; }
        continue;
      }
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">❤️ <b>' + n + ' Schläge in 15 Sekunden × 4 = ' + puls + ' pro Minute.</b></div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
      R.aufgabe('Dein Puls steht da. Tipp „Weiter“.');
      await R.warte(el, '[data-w="ok"]');
      M.modus = 'echt'; sichern();
      return puls;
    }
  }
  // Atem-Kreis: 4 ein, 8 aus (oder Fäuste)
  async function bremseZeigen(b, sekunden, kicker) {
    const el = R.seite('<span class="kr-kicker">' + esc(kicker) + '</span><h2 class="kr-h2">' + b.sy + ' ' + esc(b.t) + '</h2><p class="kr-lead" data-vor>' + esc(b.wie) + '</p>' +
      '<div class="at-kreis-box"><div class="at-kreis ' + b.id + '"><span></span></div><p class="at-ansage">Gleich geht’s los …</p></div><div class="at-uhr"><i></i></div>', { schmal: true, aufgabe: b.id === 'b' ? 'Atme mit dem Kreis: Er wird größer – einatmen. Er wird kleiner – ausatmen.' : b.id === 'c' ? 'Mach mit: Fäuste fest, wenn der Kreis klein und rot wird. Loslassen, wenn er groß wird.' : 'Bleib einfach sitzen, bis die Zeit um ist.' });
    const dauer = sekunden * 1000 * schnell(), uhr = el.querySelector('.at-uhr i'), kreis = el.querySelector('.at-kreis'), ansage = el.querySelector('.at-ansage');
    requestAnimationFrame(() => requestAnimationFrame(() => { uhr.style.transition = 'width ' + dauer / 1000 + 's linear'; uhr.style.width = '0%'; }));
    const t0 = Date.now(); let zyklen = 0;
    while (Date.now() - t0 < dauer) {
      if (b.id === 'b') {
        kreis.className = 'at-kreis b ein'; ansage.textContent = 'Einatmen … 1 · 2 · 3 · 4'; await R.pause(4000 * schnell());
        kreis.className = 'at-kreis b aus'; ansage.textContent = 'Ausatmen … langsam … bis 8'; await R.pause(8000 * schnell());
      } else if (b.id === 'c') {
        kreis.className = 'at-kreis c fest'; ansage.textContent = 'Fäuste fest! 1 · 2 · 3 · 4 · 5'; R.vib(30); await R.pause(5000 * schnell());
        kreis.className = 'at-kreis c los'; ansage.textContent = 'Loslassen … spür die Hände'; await R.pause(5000 * schnell());
      } else { kreis.className = 'at-kreis a'; ansage.textContent = 'Einfach sitzen.'; await R.pause(Math.min(4000 * schnell(), dauer)); }
      zyklen++;
    }
    R.ton('pling');
    return zyklen;
  }

  // ---------- Teil 1: Puls finden ----------
  async function finden() {
    R.hilfe('Leg zwei Finger an den Hals, neben den Kehlkopf. Spürst du das Klopfen? Tipp bei jedem Schlag das Herz. Das Spiel rechnet: Schläge in 15 Sekunden × 4.');
    await R.einmal('puls', { emoji: '❤️', titel: 'Heute glauben wir nichts. Wir messen.', punkte: ['Dein Puls zeigt, wie schnell dein Herz schlägt – pro Minute.', 'Leg zwei Finger an den Hals (neben den Kehlkopf) oder innen ans Handgelenk.', 'Tipp „Start“ und dann das Herz bei jedem Schlag, den du spürst – 15 Sekunden lang.', 'Wer seinen Puls nicht findet oder sich nicht bewegen kann: Du kannst mit Sami messen.'] });
    const el0 = R.seite('<span class="kr-kicker">Teil 1 · Puls finden</span><h2 class="kr-h2" data-vor>Wie willst du messen?</h2>' +
      '<div class="kr-raster"><button type="button" class="kr-wahl" data-w="echt"><span class="sy">❤️</span><b>Mit meinem eigenen Puls</b><small>Finger an den Hals, mitzählen. Später auch kurz bewegen.</small></button>' +
      '<button type="button" class="kr-wahl" data-w="sami"><span class="sy">🧑</span><b>Mit Sami</b><small>Sami misst, du schaust zu. Für alle, die sich gerade nicht bewegen können oder wollen.</small></button></div>', { schmal: true, aufgabe: 'Wähl, wie du messen willst: mit deinem eigenen Puls oder mit Sami.' });
    const { w } = await R.warte(el0, '.kr-raster [data-w]');
    M.modus = w; sichern();
    if (w === 'echt') M.ruhe = await messen('Dein Ruhepuls', { kicker: 'Teil 1 · Puls finden' });
    if (M.modus === 'sami') M.ruhe = samiPuls(84);
    sichern();
    const el = R.seite('<span class="kr-kicker">Teil 1 · Puls finden</span><div class="kr-hero kr-mitte"><div class="kr-gross">❤️ ' + M.ruhe + '</div><p class="kr-lead">' + (M.modus === 'sami' ? 'Samis Ruhepuls' : 'Dein Ruhepuls') + ' – Schläge pro Minute.</p></div>' +
      '<div class="kr-hinweis">Bei Jugendlichen liegt der Ruhepuls meistens zwischen etwa 60 und 100. Bei Sport, Aufregung oder Angst geht er hoch – das ist normal. Gleich schauen wir, was ihn wieder runterbringt.</div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Merk dir die Zahl. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { modus: M.modus, ruhe: M.ruhe };
  }

  // ---------- Teil 2: Sami vor dem Lehrerzimmer ----------
  async function sami() {
    R.hilfe('Sami wartet und weiß nicht, warum. Tipp alle Signale an, die zeigen, dass er auf Vollgas ist. Dann atmest du mit ihm.');
    const el = R.seite('<span class="kr-kicker">Teil 2 · Sami vor dem Lehrerzimmer</span><div class="gz-fall"><span class="sy">🚪</span><p data-vor>Sami, 13, soll in der Pause zum Lehrerzimmer kommen. Er weiß nicht, warum. Jetzt sitzt er auf dem Stuhl davor und wartet.</p></div>' +
      '<h3 class="kt-frage">Was passiert gerade in Sami? Woran merkt er selbst, dass er auf Vollgas ist? Tipp alle passenden an.</h3><div class="kr-chips at-sig">' + SIGNALE.map((s, i) => '<button type="button" class="kr-chip" data-s="' + i + '">' + esc(s.t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen</button></div>', { schmal: true, aufgabe: 'Tipp alle Signale an, die zeigen, dass Sami auf Vollgas ist. Dann „Prüfen“.' });
    const gew = new Set();
    el.addEventListener('click', (e) => { const b = e.target.closest('.at-sig [data-s]'); if (!b || b.disabled) return; const i = +b.dataset.s; if (gew.has(i)) gew.delete(i); else gew.add(i); b.classList.toggle('an', gew.has(i)); R.ton('klick'); });
    await R.warte(el, '[data-w="pruefen"]');
    let richtig = 0;
    el.querySelectorAll('.at-sig [data-s]').forEach((b) => { const i = +b.dataset.s, s = SIGNALE[i], g = gew.has(i); b.disabled = true; b.classList.remove('an'); b.classList.add(s.ja && g ? 'richtig' : s.ja ? 'auch' : g ? 'falsch' : 'aus'); if ((s.ja && g) || (!s.ja && !g)) richtig++; });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= 5 ? 'gut' : '') + '">' + richtig + ' von 6 richtig. Samis Körper ist auf Vollgas: Bein, Hände, Herz – und ein Film im Kopf: „Was hab ich gemacht?“ Samis Puls: <b>112</b>.</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Mit Sami atmen ➜</button>';
    R.aufgabe('Lies die Auflösung. Dann tipp „Mit Sami atmen“.');
    R.ton('pling');
    await R.warte(el, '[data-w="ok"]');
    await R.einmal('atemkreis', { emoji: '🌬', titel: 'Der Atem-Kreis', punkte: ['Der Kreis wird größer: einatmen – 4 Sekunden.', 'Der Kreis wird kleiner: langsam ausatmen – 8 Sekunden.', 'Mach mit, wenn du magst. Niemand muss.'] });
    const zyklen = await bremseZeigen(BREMSEN[1], 36, 'Teil 2 · Mit Sami atmen');
    const el2 = R.seite('<span class="kr-kicker">Teil 2 · Sami vor dem Lehrerzimmer</span><div class="at-vergleich"><div><small>vorher</small><b class="hoch">112</b></div><span>➜</span><div><small>nach 3× atmen</small><b class="runter">94</b></div></div>' +
      '<p class="kr-lead" data-vor>Die Tür geht auf. Herr Mesenberg sagt: „Sami, du hast deine Jacke im Werkraum liegen lassen.“ Mehr nicht.</p>' +
      R.fakt('Langes Ausatmen bremst den Körper. In einer Studie atmeten Menschen jeden Tag 5 Minuten mit langem Ausatmen – ihre Stimmung wurde besser, mehr als bei einer Meditations-Gruppe.', 'Balban et al., 2023, Cell Reports Medicine') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Schau, wie sich Samis Puls verändert hat. Dann „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el2, '[data-w="ok"]');
    return { richtig, zyklen };
  }

  // ---------- Teil 3: Das Puls-Labor ----------
  async function labor() {
    R.hilfe('Dreimal: Vollgas, messen, Bremse, messen. Vorher tippst du, wie weit der Puls runtergeht. Am Ende siehst du, welche Bremse bei dir am besten wirkt.');
    await R.einmal('labor', { emoji: '🧪', titel: 'Das Puls-Labor', punkte: ['Drei Durchgänge. Jedes Mal: Vollgas – messen – Bremse – messen.', 'Der Würfel sagt dir, was Vollgas ist: Hampelmann, laufen oder Kniebeugen.', 'Wem schwindelig wird: hinsetzen und normal weiteratmen.', 'Keine Punkte. Du vergleichst nur dich mit dir.'] });
    const L = M.labor;
    for (const b of BREMSEN) {
      if (L[b.id] && L[b.id].nach != null) continue;
      // Tipp
      const el = R.seite('<span class="kr-kicker">Teil 3 · Das Puls-Labor · Bremse ' + b.id.toUpperCase() + '</span><h2 class="kr-h2">' + b.sy + ' ' + esc(b.t) + '</h2><p class="kr-lead" data-vor>' + esc(b.wie) + '</p>' +
        '<h3 class="kt-frage">Dein Tipp: Wie gut bremst das?</h3><div class="kr-raster at-tipp">' + [['viel', 'stark – fast wieder Ruhe'], ['etwas', 'ein bisschen'], ['nichts', 'kaum']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div>', { schmal: true, aufgabe: 'Tipp, wie gut diese Bremse deinen Puls runterbringt.' });
      const tipp = (await R.warte(el, '.at-tipp [data-w]')).w;
      // Vollgas
      const wurf = 1 + Math.floor(Math.random() * 6);
      const el2 = R.seite('<span class="kr-kicker">Teil 3 · Bremse ' + b.id.toUpperCase() + ' · Vollgas</span><div class="kr-hero kr-mitte"><div class="at-wuerfel">🎲 ' + wurf + '</div><h2 class="kr-h2" data-vor>' + esc(M.modus === 'sami' ? 'Sami macht: ' + WUERFEL[wurf] : WUERFEL[wurf] + '!') + '</h2><p class="kr-lead">' + (M.modus === 'sami' ? 'Du schaust zu.' : '30 Sekunden Vollgas. Wer nicht mag: zügig auf der Stelle gehen.') + '</p></div><div class="at-uhr"><i></i></div>' +
        '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="los">▶ Los – 30 Sekunden</button></div>', { schmal: true, aufgabe: 'Tipp „Los“ und mach 30 Sekunden ' + esc(WUERFEL[wurf]) + '. Danach sofort messen.' });
      await R.warte(el2, '[data-w="los"]');
      el2.querySelector('.kr-knoepfe').innerHTML = '';
      const d = 30000 * schnell(), u = el2.querySelector('.at-uhr i'); requestAnimationFrame(() => requestAnimationFrame(() => { u.style.transition = 'width ' + d / 1000 + 's linear'; u.style.width = '0%'; }));
      R.ton('trommel'); await R.pause(d); R.ton('pling');
      const vor = M.modus === 'sami' ? samiPuls(128) : await messen('Sofort messen: nach Vollgas', { kicker: 'Teil 3 · Bremse ' + b.id.toUpperCase() });
      const vorW = vor == null ? samiPuls(128) : vor;
      await bremseZeigen(b, 60, 'Teil 3 · Bremse ' + b.id.toUpperCase() + ' · eine Minute');
      const nach = M.modus === 'sami' ? samiPuls(128 - b.sami) : await messen('Und jetzt: nach der Bremse', { kicker: 'Teil 3 · Bremse ' + b.id.toUpperCase() });
      const nachW = nach == null ? samiPuls(128 - b.sami) : nach;
      L[b.id] = { tipp, vor: vorW, nach: nachW, wurf }; sichern();
    }
    // Ergebnis
    const diff = (b) => Math.max(0, L[b.id].vor - L[b.id].nach);
    const best = BREMSEN.slice().sort((x, y) => diff(y) - diff(x))[0];
    const spitze = BREMSEN.filter((b) => diff(b) >= diff(best) - 4);   // 4/min = 1 Schlag in 15 Sekunden: Messfehler, gilt als gleich
    const titel = diff(best) <= 4 ? 'Kein klarer Unterschied – alle drei fast gleich' : spitze.length > 1 ? 'Fast gleich stark: ' + spitze.map((b) => b.sy + ' ' + esc(b.t)).join(' und ') : 'Am meisten gebremst hat: ' + best.sy + ' ' + esc(best.t);
    const max = Math.max(...BREMSEN.map((b) => L[b.id].vor), M.ruhe || 80);
    const el = R.seite('<span class="kr-kicker">Teil 3 · Dein Ergebnis' + (M.modus === 'sami' ? ' (mit Sami)' : '') + '</span><h2 class="kr-h2" data-vor>' + titel + '</h2>' +
      '<div class="at-balken">' + BREMSEN.map((b) => { const x = L[b.id]; return '<div class="at-b"><small>' + b.sy + ' ' + esc(b.t) + ' <em class="at-tippvgl">· dein Tipp: ' + ({ viel: 'stark', etwas: 'ein bisschen', nichts: 'kaum' })[x.tipp] + ' · gemessen: ' + (diff(b) ? '−' + diff(b) : '±0') + '</em></small><div class="at-bar"><i class="vor" style="width:' + Math.round((x.vor / max) * 100) + '%">' + x.vor + '</i></div><div class="at-bar"><i class="nach" style="width:' + Math.round((x.nach / max) * 100) + '%">' + x.nach + '</i></div><em>' + (diff(b) ? '−' + diff(b) : '±0') + '</em></div>'; }).join('') + '</div>' +
      '<p class="kr-leise">Oben: nach Vollgas. Unten: nach der Bremse. Ruhepuls: ' + M.ruhe + '.</p>' +
      '<div class="kr-hinweis">Wirken alle ähnlich? Dann zählt, was sich ruhiger anfühlt. Und: Welche Bremse geht im Unterricht, ohne dass es einer merkt?</div>' +
      R.fakt('Langsames Atmen – unter etwa 10 Atemzügen pro Minute – beruhigt Herz und Nerven. Das zeigen viele Studien.', 'Zaccaro et al., 2018, Frontiers in Human Neuroscience') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Vergleich die drei Bremsen. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { best: diff(best) <= 4 ? 'gleich' : best.id, labor: JSON.parse(JSON.stringify(L)), modus: M.modus };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const f = (T().finden || {}).erg, s = (T().sami || {}).erg, l = (T().labor || {}).erg;
    return [
      { t: '❤️ Puls gefunden', ja: !!f && !!f.ruhe, x: f ? (f.modus === 'sami' ? 'mit Sami gemessen' : 'Ruhepuls ' + f.ruhe) : '' },
      { t: '🔎 Samis Signale erkannt', ja: !!s && s.richtig >= 5, x: s ? s.richtig + ' von 6 Signalen erkannt' : '' },
      { t: '🧪 Labor fertig', ja: !!l && !!l.best, x: l ? 'beste Bremse: ' + bremseT(l.best) : '' },
    ];
  }
  const WIRKT = [{ w: 'wirkt', t: 'wirkt' }, { w: 'geht', t: 'geht so' }, { w: 'nichts', t: 'nichts für mich' }];
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Mein Puls-Labor', titel: 'Zum Schluss', a, fragen: [
      ...BREMSEN.map((b) => ({ id: 'w' + b.id, titel: b.sy + ' ' + b.t + ' – wirkt das bei dir?', art: 'chips', optionen: WIRKT })),
      { id: 'wann', titel: 'Mein Favorit: Wann und wo willst du ihn ausprobieren?', art: 'feld', platz: 'Wenn ich … (z. B. vor einem Test, vor dem Lehrerzimmer), dann mache ich …' },
    ], knopf: 'Mein Puls-Labor ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Puls-Labor', datei: 'Mein-Puls-Labor', qrText: qrText(), text: 'Deine Messungen, deine beste Bremse – und der Atem-Kreis zum Mitnehmen.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      ...BREMSEN.map((b) => ({ id: 'w' + b.id, titel: b.t, wert: ok(a['w' + b.id]) ? (WIRKT.find((x) => x.w === a['w' + b.id]) || {}).t : '' })),
      { id: 'wann', titel: 'Mein Plan', wert: ok(a.wann) ? a.wann : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Puls-Labor', unter: 'REAL TALK #03 · Stunde 2 · Das Puls-Labor', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7cc7ff', a2: '#3ddc97' });
    const L0 = 70, B = BLATT_B - 140, Lm = M.labor || {};
    let y = 250;
    schrift(c, 21, 900, '#2f7fbf'); c.fillText('MEINE MESSUNGEN' + (M.modus === 'sami' ? ' (MIT SAMI)' : '') + ' · RUHEPULS ' + (M.ruhe || '–'), L0, y); y += 30;
    const max = Math.max(140, ...BREMSEN.map((b) => (Lm[b.id] || {}).vor || 0));
    BREMSEN.forEach((b) => {
      const x = Lm[b.id] || {}; y += 20;
      schrift(c, 24, 900, '#1d2233'); c.fillText(b.t, L0, y + 30);
      const bx = L0 + 330, bw = B - 330 - 90;
      c.fillStyle = '#ffb3bd'; rund(c, bx, y + 4, bw * ((x.vor || 0) / max), 34, 10); c.fill();
      c.fillStyle = '#3ddc97'; rund(c, bx, y + 46, bw * ((x.nach || 0) / max), 34, 10); c.fill();
      schrift(c, 20, 900, '#1d2233'); c.fillText((x.vor || '–') + ' nach Vollgas', bx + 12, y + 28); c.fillText((x.nach || '–') + ' nach Bremse', bx + 12, y + 70);
      schrift(c, 30, 1000, '#2f8a3e'); c.textAlign = 'right'; c.fillText(x.vor ? (x.vor - x.nach > 0 ? '−' + (x.vor - x.nach) : '±0') : '', L0 + B, y + 56); c.textAlign = 'left';
      y += 100;
    });
    // Atem-Kreis zum Mitnehmen
    y += 30; const cx = L0 + 170, cy = y + 170;
    c.strokeStyle = '#7cc7ff'; c.lineWidth = 14; c.beginPath(); c.arc(cx, cy, 150, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(124,199,255,.25)'; c.beginPath(); c.arc(cx, cy, 90, 0, Math.PI * 2); c.fill();
    schrift(c, 40, 1000, '#1d2233'); c.textAlign = 'center'; c.fillText('4 ein', cx, cy - 8); c.fillText('8 aus', cx, cy + 40); c.textAlign = 'left';
    schrift(c, 24, 900, '#1d2233'); c.fillText('Mein Atem-Kreis', L0 + 380, y + 60);
    schrift(c, 22, 700, '#4a5068'); umbruch(c, 'Fahr mit dem Finger um den Kreis: einatmen bis oben (4), ausatmen bis unten (8). Dreimal. Geht überall – auch im Unterricht, ohne dass es einer merkt.', L0 + 380, y + 100, B - 380, 30, 5);
    y += 380;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 32, B, 30, 2) + 12; });
    fuss(c, 'Annexe Junglinster · REAL TALK #03 · Heute glauben wir nichts – wir messen · „nur für mich“ steht nicht hier');
    void BLATT_H;
    return cv;
  }
  function qrText() { const Lm = M.labor || {}; const { liste } = felder(); return ['MEIN PULS-LABOR' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Ruhepuls: ' + (M.ruhe || '–') + (M.modus === 'sami' ? ' (mit Sami)' : ''), ...BREMSEN.map((b) => b.t + ': ' + ((Lm[b.id] || {}).vor || '–') + ' → ' + ((Lm[b.id] || {}).nach || '–')), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const f = (T().finden || {}).erg, s = (T().sami || {}).erg, l = (T().labor || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const TIPP = { viel: 'stark', etwas: 'etwas', nichts: 'kaum' };
    const lehrer = [
      ['Messung', f ? (f.modus === 'sami' ? 'mit Sami (ohne eigene Bewegung)' : 'eigener Puls · Ruhepuls ' + f.ruhe) : '–'],
      ['Samis Signale', s ? s.richtig + ' von 6 · ' + s.zyklen + ' Atemzüge mitgemacht' : '–'],
      ['Labor', l ? BREMSEN.map((b) => b.t + ': ' + l.labor[b.id].vor + '→' + l.labor[b.id].nach + ' (Tipp: ' + TIPP[l.labor[b.id].tipp] + ')').join(' · ') : '–'],
      ['Beste Bremse', l ? bremseT(l.best) : '–'],
      ['Plan', ((liste.find((x) => x.id === 'wann') || {}).zeigen && liste.find((x) => x.id === 'wann').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🌬', kicker: 'REAL TALK #03 · Stunde 2 · Das Puls-Labor', titel: 'Vier ein, acht aus', text: 'Heute glauben wir nichts – wir messen. Du findest deinen Puls, atmest mit Sami vor dem Lehrerzimmer und testest drei Bremsen an dir selbst.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🌬 Spur „Atem“ verdient' : 'alle drei = Spur „Atem“'); } },
      teile: [
        { id: 'finden', t: 'Puls finden', sy: '❤️', x: 'Finger an den Hals – und mitzählen.', lauf: finden, marke: (e) => (e.modus === 'sami' ? 'mit Sami' : '❤️ ' + e.ruhe) },
        { id: 'sami', t: 'Sami vor dem Lehrerzimmer', sy: '🚪', x: 'Signale erkennen, dann mit Sami atmen.', lauf: sami, marke: (e) => e.richtig + '/6 Signale' },
        { id: 'labor', t: 'Das Puls-Labor', sy: '🧪', x: 'Drei Bremsen. Welche wirkt bei dir?', lauf: labor, marke: (e) => 'beste: ' + bremseT(e.best) },
      ],
      schluss: { sy: '📄', t: 'Mein Puls-Labor', x: 'Vier kurze Fragen, dann dein Blatt mit Atem-Kreis.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
