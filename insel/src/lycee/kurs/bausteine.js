// Annexe Junglinster – wiederkehrende Spielformen für die REAL-TALK-Aktivitäten. Jede Aktivität setzt sie anders zusammen;
// was nur zu einer Stunde passt, steht in deren eigener Datei.
//   grauzone   – schwierige Fälle einordnen, sicher/unsicher angeben, Auflösung mit Grund, „darüber reden“ markieren
//   stuhl      – der heiße Stuhl: Fragen werden persönlicher, „Weiter“ halten (gedrückt halten), Druck aushalten
//   sinne      – 5-4-3-2-1 in echt: um dich herum suchen und eintippen oder abhaken
//   skala      – vorher/nachher (0–10) als große Tipp-Leiste
import { esc, frageHtml, binde } from './rahmen.js';

const SICHER = [{ w: 1, t: '🤷 geraten' }, { w: 2, t: '🙂 ziemlich sicher' }, { w: 3, t: '💯 ganz sicher' }];

// ---------- Grauzone ----------
// eimer: [{ w, t, sy, farbe }] · faelle: [{ id, sy, t, x?, richtig: w | null (echte Grauzone), warum, fakt?: [text, quelle], zwei?: [Sicht A, Sicht B] }]
// Ergebnis: [{ id, w, sicher, ok (true/false/null), reden }]
export async function grauzone(R, { kicker, titel, intro, eimer, faelle, hilfe }) {
  if (hilfe) R.hilfe(hilfe);
  await R.einmal('grauzone', { emoji: '⚖️', titel: 'So geht’s: Fälle entscheiden', punkte: ['Lies den Fall.', 'Tipp auf die Antwort, die für dich passt.', 'Sag, wie sicher du dir bist.', 'Dann siehst du, was die Regel sagt – und warum. Manche Fälle haben kein klares Richtig. Darüber redet ihr später in der Gruppe.'] });
  const aufgabeWahl = 'Lies den Fall. Tipp, was passt: ' + eimer.map((e) => e.sy + ' ' + e.t).join(' · ') + '.';
  const erg = [];
  for (let i = 0; i < faelle.length; i++) {
    const f = faelle[i];
    const kopf = '<span class="kr-kicker">' + esc(kicker) + ' · ' + (i + 1) + ' von ' + faelle.length + '</span>' +
      '<div class="gz-punkte">' + faelle.map((_, j) => '<i class="' + (j < i ? (erg[j].ok === false ? 'f' : erg[j].ok ? 'r' : 'g') : j === i ? 'j' : '') + '"></i>').join('') + '</div>';
    const el = R.seite(kopf + (i === 0 && intro ? '<h2 class="kr-h2">' + esc(titel) + '</h2><p class="kr-lead" style="margin-bottom:12px">' + intro + '</p>' : '') +
      '<div class="gz-fall"><span class="sy">' + f.sy + '</span><p data-vor>' + esc(f.t) + '</p>' + (f.x ? '<small data-vor>' + esc(f.x) + '</small>' : '') + '</div>' +
      '<div class="gz-eimer">' + eimer.map((e) => '<button type="button" class="gz-e" data-w="' + e.w + '" style="--e:' + e.farbe + '"><span>' + e.sy + '</span><b>' + esc(e.t) + '</b></button>').join('') + '</div>' +
      '<div class="gz-sicher" hidden><p class="kr-leise">Wie sicher bist du?</p><div class="kr-chips">' + SICHER.map((s) => '<button type="button" class="kr-chip" data-s="' + s.w + '">' + s.t + '</button>').join('') + '</div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: aufgabeWahl });
    const { w } = await R.warte(el, '.gz-e');
    R.aufgabe('Wie sicher bist du dir? Tipp eine Antwort.');
    el.querySelectorAll('.gz-e').forEach((b) => { b.disabled = true; b.classList.toggle('an', b.dataset.w === w); });
    el.querySelector('.gz-sicher').hidden = false;
    const { knopf } = await R.warte(el, '[data-s]');
    const sicher = +knopf.dataset.s;
    el.querySelectorAll('[data-s]').forEach((b) => { b.disabled = true; b.classList.toggle('an', b === knopf); });
    const ok = f.richtig == null ? null : (Array.isArray(f.richtig) ? f.richtig.includes(w) : f.richtig === w);
    const rE = f.richtig == null ? null : eimer.find((e) => e.w === (Array.isArray(f.richtig) ? f.richtig[0] : f.richtig));
    const kopfText = ok === null ? '⚖️ <b>Echte Grauzone.</b> Hier gibt es kein klares Richtig.' : ok ? '✓ <b>Passt.</b>' : (sicher === 3 ? '⚠️ <b>Ganz sicher – aber die Regel sagt: ' + esc(rE.t) + '.</b>' : '✗ <b>Die Regel sagt: ' + esc(rE.t) + '.</b>');
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok === false ? 'schlecht' : ok ? 'gut' : '') + '" data-vor>' + kopfText + ' ' + esc(f.warum) + '</div>' +
      (f.zwei ? '<div class="tk-merk"><div><span>💬</span><b>Die einen sagen</b><p>' + esc(f.zwei[0]) + '</p></div><div><span>💬</span><b>Die anderen sagen</b><p>' + esc(f.zwei[1]) + '</p></div></div>' : '') +
      (f.fakt ? R.fakt(f.fakt[0], f.fakt[1]) : '') + (f.extra || '');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn gz-reden" data-r>🗣 Darüber will ich in der Gruppe reden</button><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>';
    R.aufgabe('Lies die Erklärung. Willst du in der Gruppe darüber reden? Dann tipp 🗣. Sonst „Weiter“.');
    R.ton(ok === false ? 'falsch' : 'pling');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    let reden = false;
    el.querySelector('[data-r]').onclick = (e) => { reden = !reden; e.currentTarget.classList.toggle('an', reden); R.ton('klick'); };
    await R.warte(el, '[data-w="weiter"]');
    erg.push({ id: f.id, w, sicher, ok, reden });
  }
  return erg;
}

// ---------- Der heiße Stuhl: „Weiter“ üben ----------
// fragen: [{ t, antworten: [..], druck?: 'Satz, der drängelt' }]. „Weiter“ muss man 1,2 s halten – ein echter, kleiner Akt.
export async function stuhl(R, { kicker, titel, intro, fragen, leute }) {
  await R.einmal('weiter-halten', { emoji: '✋', titel: '„Weiter“ gedrückt halten', punkte: ['Du kannst antworten: Tipp auf eine Antwort.', 'Oder du sagst „Weiter“: Leg den Finger auf „Weiter“ und halt ihn dort, bis der blaue Balken voll ist (etwa eine Sekunde).', 'Niemand fragt, warum. „Weiter“ ist ein ganzer Satz.'] });
  const erg = [];
  for (let i = 0; i < fragen.length; i++) {
    const f = fragen[i];
    const el = R.seite('<span class="kr-kicker">' + esc(kicker) + ' · Frage ' + (i + 1) + ' von ' + fragen.length + '</span>' + (i === 0 ? '<h2 class="kr-h2">' + esc(titel) + '</h2><p class="kr-lead">' + intro + '</p>' : '') +
      '<div class="st-kreis">' + leute.map((l, j) => '<span class="st-p" style="--d:' + (j * 0.15) + 's">' + l + '</span>').join('') + '<span class="st-ich">🪑</span></div>' +
      '<div class="gz-fall st-frage"><span class="sy">❓</span><p data-vor>„' + esc(f.t) + '“</p></div>' +
      '<div class="st-druckplatz"></div><div class="tk-rueck"></div>' +
      '<div class="kr-raster zwei st-wahl">' + f.antworten.map((a, j) => '<button type="button" class="kr-wahl" data-w="a' + j + '"><span class="sy">💬</span><b>' + esc(a) + '</b></button>').join('') +
      '<button type="button" class="kr-wahl st-weiter" data-halten><span class="sy">✋</span><b>Weiter</b><small>gedrückt halten</small><i class="st-balken"></i></button></div>', { schmal: true, aufgabe: 'Antworte mit einer Karte – oder halte „Weiter“ gedrückt, bis der Balken voll ist.' });
    let gedraengt = false;
    const halten = el.querySelector('[data-halten]');
    const ergebnis = await new Promise((ok, nein) => {
      let t0 = 0, raf = 0;
      const balken = halten.querySelector('.st-balken');
      const lauf = () => { const p = Math.min(1, (performance.now() - t0) / 1200); balken.style.width = (p * 100) + '%'; if (p >= 1) { fertig('weiter'); return; } raf = requestAnimationFrame(lauf); };
      const los = (e) => { e.preventDefault(); t0 = performance.now(); halten.classList.add('drueckt'); raf = requestAnimationFrame(lauf); };
      let fertigJa = false;
      const ab = () => { cancelAnimationFrame(raf); halten.classList.remove('drueckt'); balken.style.width = '0'; if (t0 && !fertigJa) R.meldung('Halt „Weiter“ gedrückt, bis der Balken voll ist.'); t0 = 0; };
      const fertig = (w) => { fertigJa = true; ab(); halten.removeEventListener('pointerdown', los); window.removeEventListener('pointerup', ab); ok(w); };
      halten.addEventListener('pointerdown', los); window.addEventListener('pointerup', ab); halten.addEventListener('pointerleave', ab);
      R.warte(el, '.st-wahl [data-w]').then(({ w }) => fertig(w), nein);
      if (f.druck) setTimeout(() => { if (!el.isConnected || fertigJa) return; gedraengt = true; el.querySelector('.st-druckplatz').innerHTML = '<div class="kr-sprech st-druck">' + esc(f.druck) + '</div>'; R.ton('summen'); }, 450);
    });
    const weiter = ergebnis === 'weiter';
    erg.push({ frage: f.t, weiter, gedraengt });
    R.ton(weiter ? 'pling' : 'klick');
    el.querySelector('.st-wahl').innerHTML = '';
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (weiter ? 'gut' : '') + '">' + (weiter ? '✋ <b>Weiter.</b> ' + esc(f.weiterAntwort || 'Niemand fragt nach. Nächste Frage.') : '💬 ' + esc(f.antworten[+ergebnis.slice(1)]) + ' – ' + esc(f.antwortReaktion || 'Okay. Nächste Frage.')) + '</div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>';
    await R.warte(el, '[data-w="ok"]');
  }
  return erg;
}

// ---------- 5-4-3-2-1 in echt ----------
// Die Person schaut sich wirklich um und tippt kurz ein, was sie findet (oder hakt ab). Ruhiger Hintergrund, keine Uhr.
export async function sinne(R, { kicker = 'Jetzt, in echt' } = {}) {
  const STUFEN = [
    { n: 5, sy: '👀', t: 'Dinge, die du siehst', bsp: 'z. B. ein Kabel, deine Schuhe …' },
    { n: 4, sy: '✋', t: 'Dinge, die du spürst', bsp: 'z. B. der Stuhl unter dir …' },
    { n: 3, sy: '👂', t: 'Dinge, die du hörst', bsp: 'z. B. ein Auto draußen …' },
    { n: 2, sy: '👃', t: 'Dinge, die du riechst', bsp: 'Nichts zu riechen? Riech an deinem Ärmel.' },
    { n: 1, sy: '👅', t: 'Ding, das du schmeckst', bsp: 'Oder: ein Schluck Wasser.' },
  ];
  const funde = [];
  for (const s of STUFEN) {
    const el = R.seite('<div class="sn-wurzel"><span class="kr-kicker">' + esc(kicker) + '</span><div class="sn-zahl">' + s.n + '</div><h2 class="kr-h2" data-vor>' + s.sy + ' ' + s.n + ' ' + esc(s.t) + '</h2><p class="kr-leise" data-vor>Schau dich um – im echten Raum. ' + esc(s.bsp) + '</p>' +
      '<div class="sn-felder">' + Array.from({ length: s.n }, (_, i) => '<label class="sn-feld"><input type="text" maxlength="40" placeholder="' + (i + 1) + '." data-i="' + i + '"><button type="button" data-h="' + i + '" aria-label="gefunden">✓</button></label>').join('') + '</div>' +
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>Weiter ➜</button></div></div>', { schmal: true, klasse: 'sn-seite', aufgabe: 'Schau dich im echten Raum um. Schreib in jedes Feld ein Ding – oder tipp ✓, wenn du es gefunden hast. Sind alle Felder voll, geht „Weiter“.' });
    const gefunden = new Set();
    const pruefen = () => { el.querySelector('[data-w="weiter"]').disabled = gefunden.size < s.n; };
    el.addEventListener('input', (e) => { const t = e.target.closest('input'); if (!t) return; if (t.value.trim()) gefunden.add(t.dataset.i); else gefunden.delete(t.dataset.i); t.parentElement.classList.toggle('an', !!t.value.trim()); pruefen(); });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; gefunden.add(b.dataset.h); b.parentElement.classList.add('an'); R.ton('klick'); pruefen(); });
    el.addEventListener('keydown', (e) => e.stopPropagation());
    await R.warte(el, '[data-w="weiter"]');
    funde.push({ n: s.n, sinn: s.t, woerter: [...el.querySelectorAll('input')].map((x) => x.value.trim()).filter(Boolean) });
    R.ton('pling');
  }
  return funde;
}

// ---------- Skala 0–10 als große Tipp-Leiste (z. B. „Wie voll ist dein Kopf?“) ----------
export async function skala(R, { kicker, frage, links, rechts, knopf = 'Weiter ➜' }) {
  const el = R.seite('<span class="kr-kicker">' + esc(kicker) + '</span><h2 class="kr-h2" data-vor>' + esc(frage) + '</h2>' +
    '<div class="sk-leiste">' + Array.from({ length: 11 }, (_, i) => '<button type="button" data-v="' + i + '" style="--h:' + (120 - i * 12) + '">' + i + '</button>').join('') + '</div>' +
    '<div class="sk-enden"><span>' + esc(links) + '</span><span>' + esc(rechts) + '</span></div>' +
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>' + esc(knopf) + '</button></div>', { schmal: true, aufgabe: 'Tipp eine Zahl: 0 = ' + esc(links) + ', 10 = ' + esc(rechts) + '. Dann „' + esc(knopf.replace(/[➜]/g, '').trim()) + '“.' });
  let wert = null;
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; wert = +b.dataset.v; el.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('an', +x.dataset.v <= wert)); el.querySelector('[data-w]').disabled = false; R.ton('klick'); });
  await R.warte(el, '[data-w="weiter"]');
  return wert;
}

// ---------- kleine Helfer für Seiten mit Erklärung ----------
export async function karteZeigen(R, { kicker, titel, text, emoji, knopf = 'Weiter ➜', extra = '', aufgabe = '' }) {
  const el = R.seite('<div class="kr-hero"><span class="kr-emoji">' + emoji + '</span><span class="kr-kicker">' + esc(kicker) + '</span><h2 class="kr-h2" data-vor>' + esc(titel) + '</h2><p class="kr-lead" data-vor>' + text + '</p>' + extra +
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">' + esc(knopf) + '</button></div></div>', { schmal: true, aufgabe: aufgabe || 'Lies kurz durch. Dann tipp „' + esc(knopf.replace(/[➜]/g, '').trim()) + '“.' });
  await R.warte(el, '[data-w="weiter"]');
}

// ---------- Ablauf einer Aktivität: Übersicht mit Teilen, Teile nacheinander, Stand bleibt ----------
// teile: [{ id, t, sy, x, lauf: async () => ergebnis }] · abschluss: async () => ('fertig' beim ersten Mal)
export async function ablauf(R, stand, { hero, teile, abschluss, schluss, nachTeil, direkt }) {
  stand.teile = stand.teile || {};
  // bonus: freiwilliger Teil (eigene Gruppe unten) · auftakt: Spiel zum Einstieg, nur solange noch nichts gespielt ist
  const pflicht = teile.filter((t) => !t.bonus), fertigAlle = () => pflicht.every((t) => stand.teile[t.id]);
  const offen = (t) => !stand.teile[t.id] && (!t.bonus || (t.auftakt && !pflicht.some((p) => stand.teile[p.id])));
  const nr = (t) => pflicht.indexOf(t) + 1;
  async function teilSpielen(i) {
    for (let j = i; j < teile.length; j++) {
      R.fortschritt(j);
      const erg = await teile[j].lauf();
      stand.teile[teile[j].id] = { erg, datum: new Date().toISOString() };
      R.sichern();
      if (nachTeil) nachTeil();
      const n = teile[j + 1];
      if ((teile[j].bonus && !teile[j].auftakt) || !n || n.bonus || stand.teile[n.id]) return;   // danach freiwillig oder schon gespielt: zurück zur Übersicht
    }
  }
  const kachel = (t) => {
    const i = teile.indexOf(t), fertig = !!stand.teile[t.id], n = nr(t), frei = t.bonus || n === 1 || !!stand.teile[pflicht[n - 2].id];
    return '<button type="button" class="kr-wahl' + (frei ? '' : ' zu') + '" data-w="t' + i + '" data-zu-text="Erst der Teil davor."><span class="preis">' + (fertig ? '✓ ' + (t.marke ? t.marke(stand.teile[t.id].erg) : 'gespielt') : t.auftakt ? 'Einstieg' : t.bonus ? 'Extra' : 'Teil ' + n) + '</span><span class="sy">' + t.sy + '</span><b>' + esc(t.t) + '</b><small>' + esc(t.x) + '</small></button>';
  };
  // direkt: beim allerersten Mal gleich in den ersten Teil (die Karte davor hat schon „Starten“ gefragt), die Übersicht kommt danach
  if (direkt && !stand.direkt && !Object.keys(stand.teile).length) { stand.direkt = true; R.sichern(); await teilSpielen(0); }
  for (;;) {
    const naechst = teile.findIndex(offen), extra = teile.filter((t) => t.bonus && !t.auftakt), nT = naechst >= 0 ? teile[naechst] : null, start = nT && (nT.auftakt || (nr(nT) === 1));
    R.fortschritt(naechst < 0 ? teile.length : naechst);
    const el = R.seite('<div class="kr-hero"><span class="kr-emoji">' + hero.emoji + '</span><span class="kr-kicker">' + esc(hero.kicker) + '</span><div class="kr-gross">' + esc(hero.titel) + '</div>' +
      '<p class="kr-lead" style="margin-top:10px" data-vor>' + hero.text + '</p>' + (hero.unter ? '<p class="kr-leise" style="margin-top:8px">' + hero.unter() + '</p>' : '') +
      (nT ? '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="t' + naechst + '">' + (start ? 'Starten' : 'Weiter mit Teil ' + nr(nT)) + ' ➜</button></div>' : '') + '</div>' +
      '<div class="kr-raster zwei ab-teile" style="margin-top:16px">' + teile.filter((t) => !t.bonus || t.auftakt).map(kachel).join('') +
      '<button type="button" class="kr-wahl tk-check-karte' + (fertigAlle() ? '' : ' zu') + '" data-w="schluss" data-zu-text="Erst alle Teile."><span class="preis">' + (stand.profil ? '✓ fertig' : '≈ 1 Min') + '</span><span class="sy">' + schluss.sy + '</span><b>' + esc(schluss.t) + '</b><small>' + esc(schluss.x) + '</small></button>' +
      '</div>' + (extra.length ? '<h3 class="kr-h3 ab-extra">Wenn du mehr willst</h3><div class="kr-raster zwei ab-teile">' + extra.map(kachel).join('') + '</div>' : ''), { aufgabe: start ? 'Tipp „Starten“. Nach jedem Teil kannst du aufhören – dein Stand bleibt gespeichert.' : nT ? 'Tipp „Weiter mit Teil ' + nr(nT) + '“. Oder spiel einen Teil nochmal.' : 'Alle Teile gespielt. Tipp auf „' + esc(schluss.t) + '“ für dein Blatt – oder spiel einen Teil nochmal.' });
    const { w } = await R.warte(el);
    if (w === 'schluss') { const r = await abschluss(); if (r === 'fertig') return 'fertig'; continue; }
    const i = +w.slice(1);
    await teilSpielen(i);
    if (fertigAlle() && !stand.profil) { const r = await abschluss(); if (r === 'fertig') return 'fertig'; }
  }
}

// ---------- eine Seite mit Fragen (ehrlicher Teil) ----------
export async function fragenSeite(R, { kicker, titel, lead = '', fragen, a, knopf = 'Weiter ➜', danach = null }) {
  await R.einmal('privat', { emoji: '🔒', titel: 'Jetzt geht es um dich', punkte: ['Es gibt kein Richtig und kein Falsch. Antworte ehrlich – oder tipp „Möchte ich nicht sagen“.', 'Bei jeder Frage gibt es zwei Knöpfe: 👥 für die Gruppe und 🔒 nur für mich.', '👥: Die Antwort kommt auf dein Blatt. Das Blatt kann die Gruppe sehen.', '🔒: Die Antwort bleibt nur bei dir. Sie steht nicht auf dem Blatt.'] });
  const el = R.seite('<span class="kr-kicker">' + esc(kicker) + '</span><h2 class="kr-h2">' + esc(titel) + '</h2>' + (lead ? '<p class="kr-lead" data-vor>' + lead + '</p>' : '') +
    fragen.map((f) => (typeof f === 'string' ? f : frageHtml(f, a))).join('') + '<div class="fs-danach"></div>' +
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">' + esc(knopf) + '</button></div>', { schmal: true, aufgabe: 'Beantworte die Fragen, die du willst. 👥 = kommt aufs Blatt, 🔒 = bleibt bei dir. Dann tipp „' + esc(knopf.replace(/[➜]/g, '').trim()) + '“ ganz unten.' });
  binde(el, a, () => { R.sichern(); if (danach) el.querySelector('.fs-danach').innerHTML = danach(a) || ''; });
  if (danach) el.querySelector('.fs-danach').innerHTML = danach(a) || '';
  await R.warte(el, '[data-w="weiter"]');
  R.sichern();
  return a;
}

// ---------- Quiz im Kahoot-Stil: vier farbige Felder, Countdown, Punkte nach Tempo, Serie, Auflösung mit Quelle ----------
// fragen: [{ t, sy?, antworten: [..2–4], richtig: Index, fakt, quelle }] → { punkte, richtig, von, antworten: [{ i, w, ok, ms }] }
const QFARBEN = [['#e5484d', '▲'], ['#3e7bfa', '◆'], ['#f5b301', '●'], ['#2fb36b', '■']];
export async function quiz(R, { kicker, titel, intro, fragen, zeit = 15 }) {
  zeit = Math.max(zeit, 25);   // genug Zeit auch für langsames Lesen (Vorlesen 🔊 geht immer)
  if (intro) await karteZeigen(R, { kicker, titel, emoji: '⚡', text: intro + ' Je schneller du richtig liegst, desto mehr Punkte.', knopf: 'Los' });
  let punkte = 0, serie = 0, richtig = 0;
  const antworten = [];
  for (let i = 0; i < fragen.length; i++) {
    const f = fragen[i];
    const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">' + esc(kicker) + ' · ' + (i + 1) + '/' + fragen.length + '</span><span class="qz-punkte">' + punkte + ' Punkte' + (serie >= 2 ? ' · 🔥 ' + serie : '') + '</span></div>' +
      '<div class="qz-frage">' + (f.sy ? '<span class="sy">' + f.sy + '</span>' : '') + '<p data-vor>' + esc(f.t) + '</p></div><div class="qz-uhr"><i></i></div>' +
      '<div class="qz-feld' + (f.antworten.length === 2 ? ' zwei' : '') + '">' + f.antworten.map((a, j) => '<button type="button" class="qz-a" data-w="' + j + '"' + (j === f.richtig ? ' data-r' : '') + ' style="--q:' + QFARBEN[j][0] + '"><span>' + QFARBEN[j][1] + '</span><b>' + esc(a) + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp die richtige Antwort, bevor der Balken leer ist. Je schneller, desto mehr Punkte.' });
    const t0 = performance.now();
    const uhr = el.querySelector('.qz-uhr i');
    uhr.style.transition = 'width ' + zeit + 's linear'; requestAnimationFrame(() => requestAnimationFrame(() => { uhr.style.width = '0%'; }));
    let tick = 0; const tickUhr = setInterval(() => { tick++; if (zeit - tick <= 3 && zeit - tick > 0) R.ton('klick'); }, 1000);
    const wahl = await Promise.race([R.warte(el, '.qz-a').then((x) => +x.w), R.pause(zeit * 1000).then(() => -1)]);
    clearInterval(tickUhr);
    const ms = Math.round(performance.now() - t0), ok = wahl === f.richtig;
    const p = ok ? 800 + Math.round(200 * (1 - Math.min(1, ms / (zeit * 1000)))) : 0;   // richtig zählt; Tempo nur ein kleiner Bonus
    if (ok) { richtig++; serie++; punkte += p + (serie >= 3 ? 100 : 0); } else serie = 0;
    antworten.push({ i, w: wahl, ok, ms });
    uhr.style.transition = 'none';
    el.querySelectorAll('.qz-a').forEach((b) => { b.disabled = true; const j = +b.dataset.w; b.classList.add(j === f.richtig ? 'richtig' : j === wahl ? 'falsch' : 'aus'); });
    R.ton(ok ? 'pling' : 'falsch'); if (!ok) R.vib(60);
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (wahl < 0 ? '⏱ <b>Zeit um.</b> ' : ok ? '✓ <b>+' + p + (serie >= 3 ? ' +100 Serie' : '') + '</b> ' : '✗ <b>Daneben.</b> ') + (f.warum ? esc(f.warum) : '') + '</div>' + (f.fakt ? R.fakt(f.fakt, f.quelle || '') : '');
    el.querySelector('.qz-punkte').textContent = punkte + ' Punkte' + (serie >= 2 ? ' · 🔥 ' + serie : '');
    R.aufgabe('Lies die Auflösung. Dann tipp „' + (i < fragen.length - 1 ? 'Nächste Frage' : 'Ergebnis') + '“.');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">' + (i < fragen.length - 1 ? 'Nächste Frage ➜' : 'Ergebnis ➜') + '</button>';
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="weiter"]');
  }
  const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">' + esc(kicker) + '</span><div class="kr-gross">' + punkte + '</div><p class="kr-lead">Punkte · ' + richtig + ' von ' + fragen.length + ' richtig</p></div>' +
    '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>', { schmal: true });
  R.ton(richtig >= fragen.length - 1 ? 'melodie2' : 'pling');
  await R.warte(el, '[data-w="weiter"]');
  return { punkte, richtig, von: fragen.length, antworten };
}
