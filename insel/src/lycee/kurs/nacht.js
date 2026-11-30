// NACHT-8 „Acht Stunden“ – REAL TALK #08, Stunde 1 „Nachtmodus“. Auftrag 29.11.2026.
// Die Stunde: Warum bist du müde – und was hilft wirklich? Die Schlaf-Linie (20 bis 1 Uhr). Amira um 1:50 Uhr: um zehn
// im Bett, aber nicht müde – die innere Uhr geht nach. Bau Amiras Zimmer um: genau drei Züge. Amira wehrt sich. Dein Zug
// für heute Abend. Das Spiel macht daraus:
//   1 Die Schlaf-Linie – drei Fragen, du schiebst die Uhrzeit. Wann musst du schlafen, um neun Stunden zu schaffen?
//   2 Amira wehrt sich – sechs Sätze von Amira. Hat sie recht? Dazu: die innere Uhr.
//   3 Amiras Zimmer um 1:50 – finde, was sie wach hält, und mach genau drei Züge. Dann läuft die Nacht.
// Fakten: Paruthi et al. 2016 (Journal of Clinical Sleep Medicine) – mit 13 bis 18 Jahren braucht man 8 bis 10 Stunden.
//         Carskadon 2011 (Pediatric Clinics of North America) – in der Pubertät verschiebt sich die innere Uhr nach hinten.
//         Chang et al. 2015 (PNAS) – wer abends am leuchtenden Bildschirm liest, wird später müde und ist morgens weniger wach.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'NACHT-8';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
const zeit = (min) => { const m = ((20 * 60 + min) % 1440 + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const LINIE = [
  { id: 'schaetz', t: 'Wann schlafen viele 13-Jährige an einem Schultag ein? Schätze.', npc: [150, 165, 120, 180] },
  { id: 'wochenende', t: 'Wann wirst du am Wochenende von selbst müde?', npc: [180, 210, 150, 240], privat: true },
  { id: 'neun', t: 'Dein Wecker klingelt um 6:30 Uhr. Wann musst du einschlafen, um neun Stunden zu schlafen?', npc: [90, 120, 90, 60], richtig: 90 },
];
export const AMIRA = [
  { t: '„Ohne Handy kann ich nicht einschlafen.“', recht: false, x: 'Fühlt sich so an. Aber Licht und immer neue Clips halten das Gehirn wach.' },
  { t: '„Ich war um zehn im Bett. Ich bin nicht faul – ich war einfach nicht müde.“', recht: true, x: 'Stimmt. In der Pubertät geht die innere Uhr nach. Man wird später müde.', fakt: 'uhr' },
  { t: '„Das Handy ist mein Wecker.“', recht: false, x: 'Der echte Wecker liegt im Regal. Oder das Handy so weit weg legen, dass sie morgens aufstehen muss.' },
  { t: '„Am Wochenende schlafe ich alles nach.“', recht: false, x: 'Ein bisschen. Aber bis mittags schlafen verstellt die innere Uhr noch weiter.' },
  { t: '„Ein Energy-Drink am Abend macht mir nichts.“', recht: false, x: 'Doch. Koffein wirkt viele Stunden – auch wenn man es nicht merkt. Der halbe Drink auf ihrem Nachttisch ist von 21 Uhr.' },
  { t: '„Ich brauche eh nur fünf Stunden.“', recht: false, x: 'Aushalten ist nicht brauchen. Mit 13 sind es acht bis zehn Stunden.', fakt: 'schlaf' },
];
// Zimmer: Ort im Plan, Zug, Punkte
export const DINGE = [
  { id: 'handy', sy: '📱', t: 'Handy', wo: 'bett', x: 'im Bett, unter dem Kissen', zug: 'auf den Schreibtisch legen', p: 30 },
  { id: 'kabel', sy: '🔌', t: 'Ladekabel', wo: 'bett', x: 'im Bett, eingesteckt', zug: 'an den Schreibtisch stecken', p: 4 },
  { id: 'energy', sy: '🥤', t: 'Energy-Drink', wo: 'nacht', x: 'halb leer, auf dem Nachttisch', zug: 'wegräumen', p: 12 },
  { id: 'konsole', sy: '🎮', t: 'Konsole', wo: 'boden', x: 'vor dem Bett, Controller auf der Decke', zug: 'ausschalten', p: 10 },
  { id: 'lampe', sy: '💡', t: 'helle Lampe', wo: 'tisch', x: 'am Schreibtisch – an', zug: 'ausschalten', p: 10 },
  { id: 'vorhang', sy: '🪟', t: 'Vorhang', wo: 'fenster', x: 'offen – draußen die Straßenlaterne', zug: 'zuziehen', p: 10 },
  { id: 'wecker', sy: '⏰', t: 'Wecker', wo: 'regal', x: 'im Regal, ausgeschaltet', zug: 'ans Bett stellen und einschalten', p: 8 },
  { id: 'buch', sy: '📖', t: 'Buch', wo: 'regal', x: 'im Regal', zug: 'ans Bett legen', p: 4 },
  { id: 'kopfhoerer', sy: '🎧', t: 'Kopfhörer', wo: 'bett', x: 'auf dem Kissen', zug: 'wegräumen', p: 3 },
  { id: 'zettel', sy: '📝', t: 'Zettel und Stift', wo: 'tisch', x: 'in der Schublade', zug: 'ans Bett legen – für Gedanken, die rattern', p: 6 },
  { id: 'uhr', sy: '🕐', t: 'Leuchtuhr', wo: 'bett', x: 'neben dem Kissen', zug: 'umdrehen', p: 6 },
  { id: 'chips', sy: '🍟', t: 'Chips', wo: 'bett', x: 'auf der Bettdecke', zug: 'wegräumen', p: 3 },
  { id: 'tv', sy: '📺', t: 'Fernseher', wo: 'boden', x: 'läuft leise, eine Serie', zug: 'ausschalten', p: 14 },
];
const ORTE = [['fenster', 'Fenster'], ['regal', 'Regal'], ['tisch', 'Schreibtisch'], ['nacht', 'Nachttisch'], ['bett', 'Bett'], ['boden', 'vor dem Bett']];
const NPC = ['Lea', 'Malik', 'Tom', 'Ben'];
const FRAGEN_GRUPPE = ['Was denken Erwachsene oft, wenn Jugendliche morgens müde sind – und was stimmt wirklich?', 'Welcher Zug bringt Amira am meisten – und warum?', 'Welcher Zug geht auch bei dir, egal wie dein Zimmer aussieht?'];

export function nachtSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Die Schlaf-Linie ----------
  async function linie() {
    R.hilfe('Schieb den Regler auf die Uhrzeit. Links ist 20 Uhr, rechts 1 Uhr nachts.');
    await R.einmal('linie', { emoji: '🕘', titel: 'Die Schlaf-Linie', punkte: ['Drei Fragen. Bei jeder schiebst du den Regler auf eine Uhrzeit.', 'Links ist 20 Uhr, rechts 1 Uhr nachts.', 'Danach siehst du, wo Lea, Malik, Tom und Ben stehen.'] });
    const werte = {};
    for (const q of LINIE) {
      const v0 = 120;
      const el = R.seite('<span class="kr-kicker">Teil 1 · Die Schlaf-Linie · ' + (Object.keys(werte).length + 1) + ' von 3</span><h3 class="kt-frage">' + esc(q.t) + '</h3>' +
        '<div class="na-linie"><div class="na-skala">' + [0, 60, 120, 180, 240, 300].map((m) => '<span style="left:' + (m / 300 * 100) + '%">' + zeit(m) + '</span>').join('') + '</div><input type="range" min="0" max="300" step="15" value="' + v0 + '" class="na-regler"><b class="na-wert">' + zeit(v0) + '</b><div class="na-npc"></div></div>' +
        (q.privat ? '<p class="kr-leise">🔒 Diese Antwort bleibt bei dir.</p>' : '') + '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">Hier stehe ich ✓</button></div>', { schmal: true, aufgabe: 'Schieb den Regler auf deine Uhrzeit. Dann tipp „Hier stehe ich“.' });
      const reg = el.querySelector('.na-regler'), wert = el.querySelector('.na-wert');
      reg.addEventListener('input', () => { wert.textContent = zeit(+reg.value); R.ton('klick'); });
      await R.warte(el, '[data-w="los"]');
      reg.disabled = true; werte[q.id] = +reg.value;
      el.querySelector('.na-npc').innerHTML = (() => { const g = {}; NPC.forEach((n, i) => { (g[q.npc[i]] = g[q.npc[i]] || []).push(n); }); return Object.keys(g).map(Number).sort((x, y) => x - y).map((m, j) => '<span style="left:' + (m / 300 * 100) + '%;--r:' + (j % 2) + '">' + g[m].join(' · ') + '</span>').join(''); })() + '<span class="du" style="left:' + (+reg.value / 300 * 100) + '%">du</span>';
      let txt = '';
      if (q.id === 'schaetz') txt = 'Viele 13-Jährige schlafen an Schultagen erst <b>nach 22:30 Uhr</b> ein.';
      if (q.id === 'wochenende') txt = 'Am Wochenende werden die meisten <b>noch später</b> müde. Das ist die innere Uhr.';
      if (q.id === 'neun') { const ok = Math.abs(werte.neun - 90) <= 15; txt = (ok ? '✓ ' : '') + 'Von <b>21:30</b> bis 6:30 Uhr sind es neun Stunden. ' + (ok ? 'Richtig gerechnet.' : 'Du hattest ' + zeit(werte.neun) + '.') + ' Zwischen 21:30 und dem echten Einschlafen liegt die <b>fehlende Nacht</b>.'; }
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">' + txt + '</div>' + (q.id === 'neun' ? R.fakt('Fachleute für Schlaf empfehlen: Mit 13 bis 18 Jahren braucht man jede Nacht 8 bis 10 Stunden Schlaf.', 'Paruthi et al., 2016, Journal of Clinical Sleep Medicine') : '');
      R.ton('pling');
      await weiter(el, q.id !== 'neun' ? 'Nächste Frage ➜' : 'Weiter ➜');
    }
    return { ...werte, richtig: Math.abs(werte.neun - 90) <= 15 };
  }

  // ---------- Teil 2: Amira wehrt sich ----------
  async function amira() {
    R.hilfe('Amira war um zehn im Bett und um 1:50 noch wach. Sie sagt sechs Sätze. Tipp jedes Mal: Hat sie recht?');
    const el0 = R.seite('<span class="kr-kicker">Teil 2 · Amira um 1:50 Uhr</span><div class="na-zeitleiste">' + [['22:00', 'Amira liegt im Bett. Nicht müde.'], ['1:50', 'Wach. Das Handy leuchtet.'], ['6:30', 'Der Wecker klingelt.'], ['1. Stunde', 'Der Kopf fällt auf den Tisch.']].map(([u, t]) => '<div><b>' + u + '</b><p>' + esc(t) + '</p></div>').join('') + '</div>' +
      '<h3 class="kt-frage">Wie viele Stunden hat Amira höchstens geschlafen?</h3><div class="kr-raster na-std">' + [['4', 'etwa 4½'], ['7', 'etwa 7'], ['9', 'etwa 9']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Rechne: Wie viele Stunden hat Amira höchstens geschlafen? Tipp deine Antwort.' });
    const std = (await R.warte(el0, '.na-std [data-w]')).w;
    el0.querySelectorAll('.na-std .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === '4' ? 'richtig' : b.dataset.w === std ? 'falsch' : 'aus'); });
    el0.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (std === '4' ? 'gut' : '') + '">' + (std === '4' ? '✓ ' : '') + 'Von 1:50 bis 6:30 sind es <b>höchstens 4½ Stunden</b>. Die Lehrerin denkt: Party. Dabei war Amira um zehn im Bett.</div>';
    R.ton(std === '4' ? 'pling' : 'klack');
    await weiter(el0, 'Amira wehrt sich ➜');
    await R.einmal('wehrt', { emoji: '🗯', titel: 'Amira wehrt sich', punkte: ['Amira sagt sechs Sätze über ihre Nacht.', 'Tipp jedes Mal: Hat sie recht – oder nicht ganz?', 'Manchmal hat sie recht.'] });
    let ok = 0;
    for (let i = 0; i < AMIRA.length; i++) {
      const a = AMIRA[i];
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Amira wehrt sich · ' + (i + 1) + ' von 6</span><span class="qz-punkte">' + ok + ' richtig</span></div><div class="na-amira"><span>😤</span><p>' + esc(a.t) + '</p></div>' +
        '<div class="kr-raster na-recht"><button type="button" class="kr-wahl" data-w="ja"><span class="sy">👍</span><b>Sie hat recht</b></button><button type="button" class="kr-wahl" data-w="nein"><span class="sy">👎</span><b>Nicht ganz</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Hat Amira recht? Tipp deine Antwort.' });
      const w = (await R.warte(el, '.na-recht [data-w]')).w, r = (w === 'ja') === a.recht;
      if (r) ok++;
      el.querySelectorAll('.na-recht .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (r ? 'gut' : 'schlecht') + '">' + (r ? '✓ ' : '✗ ') + '<b>' + (a.recht ? 'Sie hat recht.' : 'Nicht ganz.') + '</b> ' + esc(a.x) + '</div>' +
        (a.fakt === 'uhr' ? R.fakt('In der Pubertät verschiebt sich die innere Uhr nach hinten: Das Schlafhormon kommt abends später. Jugendliche werden darum oft erst spät müde – müssen aber früh aufstehen.', 'Carskadon, 2011, Pediatric Clinics of North America') : '');
      R.ton(r ? 'pling' : 'falsch');
      await weiter(el, i < 5 ? 'Nächster Satz ➜' : 'Weiter ➜');
    }
    return { std, richtig: ok };
  }

  // ---------- Teil 3: Amiras Zimmer ----------
  const plan = (zuege, ermittelt) => '<div class="na-zimmer">' + ORTE.map(([o, n]) => '<div class="na-ort" data-o="' + o + '"><small>' + n + '</small><div>' + DINGE.filter((d) => !(zuege[d.id] && d.zug === 'wegräumen')).filter((d) => (zuege[d.id] ? (d.id === 'handy' || d.id === 'kabel' ? 'tisch' : (d.id === 'wecker' || d.id === 'buch' || d.id === 'zettel') ? 'nacht' : d.wo) : d.wo) === o).map((d) => '<button type="button" class="na-ding' + (zuege[d.id] ? ' umgebaut' : '') + (ermittelt === d.id ? ' ermittelt' : '') + '" data-d="' + d.id + '" title="' + esc(d.t) + '"><span>' + d.sy + '</span><small>' + esc(d.t) + '</small></button>').join('') + '</div></div>').join('') + '</div>';
  async function zimmer() {
    R.hilfe('Das ist Amiras Zimmer um 1:50 Uhr. Erst findest du, was sie am meisten wach hält. Dann machst du genau drei Züge.');
    await R.einmal('zimmer', { emoji: '🛏', titel: 'Amiras Zimmer um 1:50', punkte: ['Das ist Amiras Zimmer, genau so, wie es um 1:50 Uhr aussah.', 'Schritt 1: Tipp das Ding an, das Amira am meisten wach hält.', 'Schritt 2: Amira darf genau drei Dinge ändern – wegräumen, umstellen oder ausschalten. Kaufen geht nicht.', 'Dann läuft die Nacht: Wann schläft Amira ein? Wie voll ist ihr Akku um 6:30?'] });
    const el = R.seite('<span class="kr-kicker">Teil 3 · Amiras Zimmer · Ermitteln</span><p class="kr-lead">Tipp ein Ding an. <b>Was hält Amira am meisten wach?</b></p>' + plan({}, null) + '<div class="na-info"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp das Ding an, das Amira am meisten wach hält.' });
    const e1 = (await R.warte(el, '.na-ding')).knopf.dataset.d;
    const d1 = DINGE.find((d) => d.id === e1);
    el.querySelectorAll('.na-ding').forEach((b) => { b.disabled = true; b.classList.toggle('ermittelt', b.dataset.d === e1); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (e1 === 'handy' ? 'gut' : '') + '">' + (e1 === 'handy' ? '✓ <b>Das Handy unter dem Kissen.</b> Licht, neue Nachrichten, ein Clip nach dem anderen.' : esc(d1.sy + ' ' + d1.t) + ' hält auch wach. Am stärksten ist aber das <b>Handy unter dem Kissen</b>: Licht, Nachrichten, ein Clip nach dem anderen.') + '</div>' +
      R.fakt('In einem Versuch lasen junge Erwachsene abends vier Stunden – mal am leuchtenden Bildschirm, mal ein gedrucktes Buch. Mit Bildschirm kam das Schlafhormon später, sie schliefen später ein und waren morgens weniger wach.', 'Chang et al., 2015, PNAS');
    R.ton(e1 === 'handy' ? 'pling' : 'klack');
    await weiter(el, 'Drei Züge ➜');
    let versuch = 0, best = null;
    while (versuch < 2) {
      versuch++;
      const zuege = {};
      const el2 = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 3 · Amiras Zimmer · Umbau' + (versuch > 1 ? ' · 2. Versuch' : '') + '</span><span class="qz-punkte na-zahl">Züge: 0 von 3</span></div>' + plan({}, null) +
        '<div class="na-info"><p class="kr-leise">Tipp ein Ding an, um zu sehen, was du damit machen kannst.</p></div><div class="na-liste"></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="nacht" disabled>🌙 Nacht laufen lassen</button></div>', { schmal: true, aufgabe: 'Tipp ein Ding an und dann seinen Zug. Genau drei Züge. Dann tipp „Nacht laufen lassen“.' });
      const neu = () => { el2.querySelector('.na-zimmer').outerHTML = plan(zuege, null); el2.querySelector('.na-zahl').textContent = 'Züge: ' + Object.keys(zuege).length + ' von 3'; el2.querySelector('.na-liste').innerHTML = Object.keys(zuege).map((id) => { const d = DINGE.find((x) => x.id === id); return '<span class="kr-chip an">' + d.sy + ' ' + esc(d.zug) + ' <button type="button" data-zurueck="' + id + '">✕</button></span>'; }).join(''); el2.querySelector('[data-w="nacht"]').disabled = Object.keys(zuege).length !== 3; };
      el2.addEventListener('click', (e) => {
        const z = e.target.closest('[data-zurueck]'); if (z) { delete zuege[z.dataset.zurueck]; R.ton('klick'); neu(); el2.querySelector('.na-info').innerHTML = ''; return; }
        const b = e.target.closest('.na-ding'); const zb = e.target.closest('[data-zug]');
        if (zb) { if (Object.keys(zuege).length >= 3) { R.meldung('Genau drei Züge. Nimm erst einen zurück (✕).'); return; } zuege[zb.dataset.zug] = true; R.ton('klack'); el2.querySelector('.na-info').innerHTML = ''; neu(); return; }
        if (b) { const d = DINGE.find((x) => x.id === b.dataset.d); el2.querySelector('.na-info').innerHTML = '<div class="na-karte"><span>' + d.sy + '</span><div><b>' + esc(d.t) + '</b><small>um 1:50: ' + esc(d.x) + '</small></div>' + (zuege[d.id] ? '<em>✓ schon umgebaut</em>' : '<button type="button" class="kr-btn" data-zug="' + d.id + '">' + esc(d.zug) + '</button>') + '</div>'; R.ton('klick'); }
      });
      await R.warte(el2, '[data-w="nacht"]');
      const ids = Object.keys(zuege), punkte = Math.min(100, 30 + ids.reduce((s, id) => s + DINGE.find((d) => d.id === id).p, 0));
      const ein = Math.round(230 * (1 - (punkte - 30) / 70 * 0.87) / 5) * 5, schlaf = 630 - 120 - ein, akku = Math.min(100, Math.round(schlaf / 540 * 100));
      el2.querySelectorAll('.na-ding,[data-zurueck]').forEach((b) => { b.disabled = true; });
      el2.querySelector('[data-w="nacht"]').disabled = true;
      el2.querySelector('.tk-rueck').innerHTML = '<div class="na-sim"><div class="na-mond">🌙 <b class="na-uhr">22:00</b></div><div class="na-akku"><i style="width:0%"></i><b>0 %</b></div></div>';
      const uhrEl = el2.querySelector('.na-uhr'), bar = el2.querySelector('.na-akku i'), proz = el2.querySelector('.na-akku b');
      for (let m = 0; m <= ein; m += 15) { uhrEl.textContent = zeit(120 + m) + ' · noch wach'; await R.pause(130 * schnell() + 10); }
      uhrEl.textContent = zeit(120 + ein) + ' · Amira schläft ein 😴'; R.ton('pling');
      for (let p = 0; p <= akku; p += 4) { bar.style.width = p + '%'; proz.textContent = p + ' %'; await R.pause(30 * schnell() + 5); }
      bar.style.width = akku + '%'; proz.textContent = akku + ' %';
      const gut = punkte >= 80, mitHandy = ids.includes('handy');
      el2.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (gut ? 'gut' : '') + '">⏰ 6:30 Uhr: Akku <b>' + akku + ' %</b>. ' + (gut ? '✓ Starker Umbau.' : !mitHandy ? 'Das Handy lag noch im Bett – das ist der größte Wachmacher.' : 'Geht noch besser.') + ' ' + (ids.includes('handy') && !ids.includes('wecker') ? 'Tipp: Wenn das Handy weg ist, hilft der echte Wecker am Bett.' : '') + '</div>');
      R.ton(gut ? 'melodie2' : 'klack');
      if (!best || punkte > best.punkte) best = { punkte, akku, ein: zeit(120 + ein), ids };
      if (gut || versuch >= 2) { await weiter(el2, 'Weiter ➜'); break; }
      el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="nochmal">Nochmal umbauen ↺</button><button type="button" class="kr-btn" data-w="ok">So lassen ➜</button>';
      R.aufgabe('Willst du es nochmal versuchen? Tipp „Nochmal umbauen“ oder „So lassen“.');
      const w = (await R.warte(el2, '.tk-knoepfe [data-w]')).w;
      if (w === 'ok') break;
    }
    return { ermittelt: e1, ...best, versuche: versuch };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const l = (T().linie || {}).erg, a = (T().amira || {}).erg, z = (T().zimmer || {}).erg;
    return [
      { t: '🕘 Schlaf-Linie', ja: !!l && l.richtig, x: l ? 'neun Stunden: ' + zeit(l.neun) : '' },
      { t: '🦉 Innere Uhr', ja: !!a && a.richtig >= 5 && a.std === '4', x: a ? a.richtig + ' von 6 Amira-Sätzen' : '' },
      { t: '🔋 Akku voll', ja: !!z && z.punkte >= 80, x: z ? 'Akku ' + z.akku + ' % um 6:30' : '' },
    ];
  }
  const ORT_HANDY = [['flur', 'im Flur'], ['tisch', 'auf dem Schreibtisch'], ['kueche', 'in der Küche'], ['schachtel', 'in einer Schachtel']];
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Acht Stunden', titel: 'Zum Schluss', a, fragen: [
      { id: 'wach', titel: 'Was hält dich wach?', art: 'chips', optionen: ['Handy', 'Gedanken', 'Zocken', 'Lärm', 'Sorgen', 'Koffein'].map((t) => ({ w: t, t })), privat: true },
      { id: 'uhr', titel: 'Mein Zug für heute Abend: Um wie viel Uhr legst du das Handy weg?', art: 'chips', optionen: ['21:00', '21:30', '22:00', '22:30'].map((t) => ({ w: t, t })) },
      { id: 'ort', titel: '… und wohin?', art: 'chips', optionen: ORT_HANDY.map(([w, t]) => ({ w, t })) },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Acht Stunden', datei: 'Acht-Stunden', qrText: qrText(), text: 'Deine innere Uhr, Amiras drei Züge – und dein Zug für heute Abend.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'wach', titel: 'Das hält mich wach', wert: ok(a.wach) ? a.wach : '' },
      { id: 'uhr', titel: 'Handy weg um', wert: ok(a.uhr) ? a.uhr + ' Uhr' : '' },
      { id: 'ort', titel: 'Das Handy liegt dann', wert: ok(a.ort) ? (ORT_HANDY.find((x) => x[0] === a.ort) || [, a.ort])[1] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Acht Stunden', unter: 'REAL TALK #08 · Stunde 1 · Nachtmodus', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7c8cff', a2: '#c39bff' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    // Nacht-Leiste 20–7 Uhr
    schrift(c, 18, 900, '#8a90a2'); c.fillText('NEUN STUNDEN BIS 6:30', L0, y); y += 18;
    const w = B, h = 90, x0 = L0, span = 11 * 60;
    c.fillStyle = '#e9ecf8'; rund(c, x0, y, w, h, 16); c.fill();
    const px = (min) => x0 + (min / span) * w;
    c.fillStyle = '#7c8cff'; rund(c, px(90), y + 10, px(630) - px(90), h - 20, 12); c.fill();
    schrift(c, 22, 900, '#ffffff'); c.fillText('21:30 → 6:30 · 9 Stunden', px(90) + 20, y + 54);
    for (let m = 0; m <= span; m += 120) { schrift(c, 16, 800, '#4a5068'); c.fillText(zeit(m), px(m) - 18, y + h + 24); }
    y += h + 70;
    const w3 = (B - 40) / 3;
    [['📱', 'HANDY RAUS', 'aus dem Bett – der echte Wecker ans Bett'], ['💡', 'LICHT AUS', 'Lampe, Fernseher, Vorhang zu'], ['🥤', 'KEIN KOFFEIN', 'ab dem Nachmittag']].forEach(([sy, t, tx], i) => { const xx = L0 + i * (w3 + 20); c.fillStyle = ['#eef0ff', '#fff3d6', '#fdecea'][i]; rund(c, xx, y, w3, 190, 22); c.fill(); c.font = '52px system-ui'; c.fillText(sy, xx + 20, y + 68); schrift(c, 24, 1000, '#1d2233'); c.fillText(t, xx + 20, y + 116); schrift(c, 19, 700, '#4a5068'); umbruch(c, tx, xx + 20, y + 148, w3 - 40, 24, 2); });
    y += 240;
    schrift(c, 22, 700, '#4a5068'); y = umbruch(c, 'Wer abends nicht müde ist, ist nicht faul: In der Pubertät geht die innere Uhr nach. Mit 13 braucht man trotzdem 8 bis 10 Stunden.', L0, y, B, 30, 3) + 30;
    const { liste } = felder();
    const u = liste.find((f) => f.id === 'uhr' && f.zeigen), o = liste.find((f) => f.id === 'ort' && f.zeigen);
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 170, 24); c.fill();
    schrift(c, 21, 900, '#c39bff'); c.fillText('MEIN ZUG FÜR HEUTE ABEND', L0 + 28, y + 50);
    schrift(c, 34, 1000, '#ffffff'); umbruch(c, 'Um ' + (u ? u.wert.replace(' Uhr', '') : '___') + ' Uhr liegt mein Handy ' + (o ? o.wert : '_____________') + '.', L0 + 28, y + 110, B - 56, 40, 2);
    y += 210;
    const wach = liste.find((f) => f.id === 'wach' && f.zeigen);
    if (wach) { schrift(c, 17, 900, '#8a90a2'); c.fillText('DAS HÄLT MICH WACH', L0, y); schrift(c, 26, 800, '#1d2233'); c.fillText(wach.wert, L0, y + 34); y += 70; }
    if (y < BLATT_H - 200) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DREI ABENDE', L0, y + 20);
      [0, 1, 2].forEach((i) => { c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + i * 120, y + 40, 100, 70, 14); c.stroke(); schrift(c, 20, 900, '#1d2233'); c.fillText(String(i + 1), L0 + i * 120 + 42, y + 84); });
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #08 · Nachtmodus · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['ACHT STUNDEN' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Mit 13: 8 bis 10 Stunden Schlaf. Neun Stunden bis 6:30 = einschlafen um 21:30.', 'Handy raus aus dem Bett · Licht aus · ab nachmittags kein Koffein.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const l = (T().linie || {}).erg, a = (T().amira || {}).erg, z = (T().zimmer || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Schlaf-Linie', l ? 'Schätzung ' + zeit(l.schaetz) + ' · neun Stunden: ' + zeit(l.neun) + (l.richtig ? ' ✓' : '') : '–'],
      ['Amiras Nacht', a ? (a.std === '4' ? '4½ Stunden erkannt' : 'falsch gerechnet') + ' · Amira-Sätze ' + a.richtig + '/6' : '–'],
      ['Größter Wachmacher', z ? (DINGE.find((d) => d.id === z.ermittelt) || {}).t || '–' : '–'],
      ['Drei Züge', z ? z.ids.map((id) => DINGE.find((d) => d.id === id).t).join(', ') + ' → Akku ' + z.akku + ' %' : '–'],
      ['Einschlafen nach Umbau', z ? z.ein : '–'],
      ['Handy weg um', ((liste.find((x) => x.id === 'uhr') || {}).zeigen && liste.find((x) => x.id === 'uhr').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🌙', kicker: 'REAL TALK #08 · Stunde 1 · Warum bist du müde – und was hilft wirklich?', titel: 'Acht Stunden', text: 'Amira war um zehn im Bett und um 1:50 noch wach. Du schiebst die Schlaf-Linie, prüfst Amiras Ausreden und baust ihr Zimmer mit genau drei Zügen um – dann läuft die Nacht.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🧢 Beanie „Nachtmodus“ verdient' : 'alle drei = Beanie „Nachtmodus“'); } },
      teile: [
        { id: 'linie', t: 'Die Schlaf-Linie', sy: '🕘', x: 'Drei Fragen, drei Uhrzeiten.', lauf: linie, marke: (e) => zeit(e.neun) },
        { id: 'amira', t: 'Amira wehrt sich', sy: '😤', x: 'Sechs Sätze. Hat sie recht?', lauf: amira, marke: (e) => e.richtig + '/6' },
        { id: 'zimmer', t: 'Amiras Zimmer um 1:50', sy: '🛏', x: 'Ermitteln, drei Züge, dann läuft die Nacht.', lauf: zimmer, marke: (e) => '🔋 ' + e.akku + ' %' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
