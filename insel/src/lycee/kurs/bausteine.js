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
  const erg = [];
  for (let i = 0; i < faelle.length; i++) {
    const f = faelle[i];
    const kopf = '<span class="kr-kicker">' + esc(kicker) + ' · ' + (i + 1) + ' von ' + faelle.length + '</span>' +
      '<div class="gz-punkte">' + faelle.map((_, j) => '<i class="' + (j < i ? (erg[j].ok === false ? 'f' : erg[j].ok ? 'r' : 'g') : j === i ? 'j' : '') + '"></i>').join('') + '</div>';
    const el = R.seite(kopf + (i === 0 && intro ? '<h2 class="kr-h2">' + esc(titel) + '</h2><p class="kr-lead" style="margin-bottom:12px">' + intro + '</p>' : '') +
      '<div class="gz-fall"><span class="sy">' + f.sy + '</span><p data-vor>' + esc(f.t) + '</p>' + (f.x ? '<small data-vor>' + esc(f.x) + '</small>' : '') + '</div>' +
      '<div class="gz-eimer">' + eimer.map((e) => '<button type="button" class="gz-e" data-w="' + e.w + '" style="--e:' + e.farbe + '"><span>' + e.sy + '</span><b>' + esc(e.t) + '</b></button>').join('') + '</div>' +
      '<div class="gz-sicher" hidden><p class="kr-leise">Wie sicher bist du?</p><div class="kr-chips">' + SICHER.map((s) => '<button type="button" class="kr-chip" data-s="' + s.w + '">' + s.t + '</button>').join('') + '</div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true });
    const { w } = await R.warte(el, '.gz-e');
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
  const erg = [];
  for (let i = 0; i < fragen.length; i++) {
    const f = fragen[i];
    const el = R.seite('<span class="kr-kicker">' + esc(kicker) + ' · Frage ' + (i + 1) + ' von ' + fragen.length + '</span>' + (i === 0 ? '<h2 class="kr-h2">' + esc(titel) + '</h2><p class="kr-lead">' + intro + '</p>' : '') +
      '<div class="st-kreis">' + leute.map((l, j) => '<span class="st-p" style="--d:' + (j * 0.15) + 's">' + l + '</span>').join('') + '<span class="st-ich">🪑</span></div>' +
      '<div class="gz-fall st-frage"><span class="sy">❓</span><p data-vor>„' + esc(f.t) + '“</p></div>' +
      '<div class="tk-rueck"></div>' +
      '<div class="kr-raster zwei st-wahl">' + f.antworten.map((a, j) => '<button type="button" class="kr-wahl" data-w="a' + j + '"><span class="sy">💬</span><b>' + esc(a) + '</b></button>').join('') +
      '<button type="button" class="kr-wahl st-weiter" data-halten><span class="sy">✋</span><b>Weiter</b><small>gedrückt halten</small><i class="st-balken"></i></button></div>', { schmal: true });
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
      if (f.druck) setTimeout(() => { if (!el.isConnected) return; gedraengt = true; el.querySelector('.tk-rueck').innerHTML = '<div class="kr-sprech st-druck">' + esc(f.druck) + '</div>'; R.ton('summen'); }, 1600);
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
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>Weiter ➜</button></div></div>', { schmal: true, klasse: 'sn-seite' });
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
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter" disabled>' + esc(knopf) + '</button></div>', { schmal: true });
  let wert = null;
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; wert = +b.dataset.v; el.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('an', +x.dataset.v <= wert)); el.querySelector('[data-w]').disabled = false; R.ton('klick'); });
  await R.warte(el, '[data-w="weiter"]');
  return wert;
}

// ---------- kleine Helfer für Seiten mit Erklärung ----------
export async function karteZeigen(R, { kicker, titel, text, emoji, knopf = 'Weiter ➜', extra = '' }) {
  const el = R.seite('<div class="kr-hero"><span class="kr-emoji">' + emoji + '</span><span class="kr-kicker">' + esc(kicker) + '</span><h2 class="kr-h2" data-vor>' + esc(titel) + '</h2><p class="kr-lead" data-vor>' + text + '</p>' + extra +
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">' + esc(knopf) + '</button></div></div>', { schmal: true });
  await R.warte(el, '[data-w="weiter"]');
}

// ---------- Ablauf einer Aktivität: Übersicht mit Teilen, Teile nacheinander, Stand bleibt ----------
// teile: [{ id, t, sy, x, lauf: async () => ergebnis }] · abschluss: async () => ('fertig' beim ersten Mal)
export async function ablauf(R, stand, { hero, teile, abschluss, schluss, nachTeil }) {
  stand.teile = stand.teile || {};
  const fertigAlle = () => teile.every((t) => stand.teile[t.id]);
  async function teilSpielen(i) {
    for (let j = i; j < teile.length; j++) {
      R.fortschritt(j);
      const erg = await teile[j].lauf();
      stand.teile[teile[j].id] = { erg, datum: new Date().toISOString() };
      R.sichern();
      if (nachTeil) nachTeil();
      if (j < teile.length - 1 && stand.teile[teile[j + 1].id]) return;   // danach schon gespielt: zurück zur Übersicht
    }
  }
  for (;;) {
    R.fortschritt(fertigAlle() ? teile.length : teile.findIndex((t) => !stand.teile[t.id]));
    const naechst = teile.findIndex((t) => !stand.teile[t.id]);
    const el = R.seite('<div class="kr-hero"><span class="kr-emoji">' + hero.emoji + '</span><span class="kr-kicker">' + esc(hero.kicker) + '</span><div class="kr-gross">' + esc(hero.titel) + '</div>' +
      '<p class="kr-lead" style="margin-top:10px" data-vor>' + hero.text + '</p>' + (hero.unter ? '<p class="kr-leise" style="margin-top:8px">' + hero.unter() + '</p>' : '') +
      (naechst >= 0 ? '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="t' + naechst + '">' + (naechst === 0 ? 'Starten' : 'Weiter mit Teil ' + (naechst + 1)) + ' ➜</button></div>' : '') + '</div>' +
      '<div class="kr-raster zwei ab-teile" style="margin-top:16px">' + teile.map((t, i) => {
        const fertig = !!stand.teile[t.id], frei = i === 0 || !!stand.teile[teile[i - 1].id];
        return '<button type="button" class="kr-wahl' + (frei ? '' : ' zu') + '" data-w="t' + i + '" data-zu-text="Erst der Teil davor."><span class="preis">' + (fertig ? '✓ ' + (t.marke ? t.marke(stand.teile[t.id].erg) : 'gespielt') : 'Teil ' + (i + 1)) + '</span><span class="sy">' + t.sy + '</span><b>' + esc(t.t) + '</b><small>' + esc(t.x) + '</small></button>';
      }).join('') +
      '<button type="button" class="kr-wahl tk-check-karte' + (fertigAlle() ? '' : ' zu') + '" data-w="schluss" data-zu-text="Erst alle Teile."><span class="preis">' + (stand.profil ? '✓ fertig' : '≈ 6 Min') + '</span><span class="sy">' + schluss.sy + '</span><b>' + esc(schluss.t) + '</b><small>' + esc(schluss.x) + '</small></button>' +
      '</div>');
    const { w } = await R.warte(el);
    if (w === 'schluss') { const r = await abschluss(); if (r === 'fertig') return 'fertig'; continue; }
    const i = +w.slice(1);
    await teilSpielen(i);
    if (fertigAlle() && !stand.profil) { const r = await abschluss(); if (r === 'fertig') return 'fertig'; }
  }
}

// ---------- eine Seite mit Fragen (ehrlicher Teil) ----------
export async function fragenSeite(R, { kicker, titel, lead = '', fragen, a, knopf = 'Weiter ➜', danach = null }) {
  const el = R.seite('<span class="kr-kicker">' + esc(kicker) + '</span><h2 class="kr-h2">' + esc(titel) + '</h2>' + (lead ? '<p class="kr-lead" data-vor>' + lead + '</p>' : '') +
    fragen.map((f) => (typeof f === 'string' ? f : frageHtml(f, a))).join('') + '<div class="fs-danach"></div>' +
    '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">' + esc(knopf) + '</button></div>', { schmal: true });
  binde(el, a, () => { R.sichern(); if (danach) el.querySelector('.fs-danach').innerHTML = danach(a) || ''; });
  if (danach) el.querySelector('.fs-danach').innerHTML = danach(a) || '';
  await R.warte(el, '[data-w="weiter"]');
  R.sichern();
  return a;
}
