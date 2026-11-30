// SATZ-2 „Der alte Satz“ – REAL TALK #04, Stunde 2 „Alte Sätze“. Auftrag 29.11.2026.
// Die Stunde: Sätze über dich sind gelernt – jemand hat sie gesagt, und irgendwann sagt man sie sich selbst. Lea und der Satz
// vom Abendessen. Die geheime Zählung: Fast alle kennen dieselben Sätze. Der Satz-Umbau: ein Freundes-Satz, der stimmt,
// über den alten geklebt. Das Spiel macht daraus:
//   1 Leas Spuren – vier Momente aus Leas Schulwoche. Welcher alte Satz steckt dahinter? Wer sagt ihn heute?
//   2 Die geheime Zählung – erst wetten, dann geheim ankreuzen (bleibt nur bei dir). Die Gruppe zählt mit.
//   3 Der Satz-Umbau – welcher Freundes-Satz ist glaubwürdig? Dann klebst du deinen eigenen über einen alten Satz.
// Fakt: Jordan et al. 2011 (Personality and Social Psychology Bulletin) – wir unterschätzen, wie oft es anderen schlecht geht.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'SATZ-2';
export const SAETZE = ['Ich bin nicht gut genug.', 'Mich mag eh keiner.', 'Ich darf keine Fehler machen.', 'Ich muss stark sein.', 'Ich bin zu viel.', 'Ich bin dumm.', 'Auf mich hört keiner.', 'Ich mache immer alles kaputt.', 'Ich muss es allen recht machen.', 'Ich schaffe das eh nicht.', 'Ich bin anders als die anderen.', 'Ich störe nur.'];
// Wie oft die Gruppe (8 Leute + Leitung) die Sätze kennt – erfunden, aber typisch
export const ZAEHLUNG = [6, 3, 5, 4, 2, 3, 3, 2, 4, 5, 4, 2];
export const SPUREN = [
  { t: 'Lea lacht über einen Witz – und hält sofort die Hand vor den Mund.', sy: '🤭' },
  { t: 'Lea will in der Gruppe etwas erzählen. Dann: „Ach, egal.“', sy: '🤐' },
  { t: 'Lea fragt die Lehrerin etwas – und sagt dreimal „Sorry“.', sy: '🙇' },
  { t: 'Im Projekt hat Lea die beste Idee. Sie schreibt sie nur klein auf einen Zettel.', sy: '📝' },
];
export const UMBAU = [
  { alt: 'Ich bin zu viel.', karten: [['Du bist genau richtig laut für Leute, die dich mögen.', true], ['Du bist die Allerbeste, immer und überall!', false], ['Wer dich zu viel findet, ist halt dumm.', false], ['Du darfst Platz brauchen. Andere brauchen auch Platz.', true]] },
  { alt: 'Ich bin nicht gut genug.', karten: [['Du musst nicht perfekt sein, um dazuzugehören.', true], ['Du bist perfekt.', false], ['In ein paar Sachen bist du richtig gut – und in anderen übst du noch.', true], ['Andere sind auch nicht gut.', false]] },
  { alt: 'Ich schaffe das eh nicht.', karten: [['Du schaffst alles, wenn du nur willst!', false], ['Du hast schon Sachen geschafft, die schwer waren.', true], ['Schritt für Schritt – den ersten schaffst du.', true], ['Egal, ist eh nicht wichtig.', false]] },
];
const FRAGEN_GRUPPE = ['Wer hat den Satz gesagt – und wer sagt ihn heute?', 'Hättet ihr gedacht, dass so viele denselben Satz kennen?', 'Warum sind wir zu Freunden netter als zu uns selbst?'];

export function satzSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Leas Spuren ----------
  async function spuren() {
    R.hilfe('Lea hat einen alten Satz im Kopf. Lies die vier Momente. Welcher Satz steckt dahinter?');
    await R.einmal('spuren', { emoji: '🕵️', titel: 'Leas Spuren', punkte: ['Manche Sätze über uns sind gelernt: Jemand hat sie gesagt – und sie sind geblieben.', 'Lies vier Momente aus Leas Schulwoche.', 'Dann tippst du: Welcher alte Satz steckt dahinter?'] });
    const el = R.seite('<span class="kr-kicker">Teil 1 · Leas Spuren</span><h2 class="kr-h2" data-vor>Lea, 13. Vier Momente aus einer Woche.</h2>' +
      '<div class="sa-spuren">' + SPUREN.map((s, i) => '<div class="sa-spur" style="--i:' + i + '"><span>' + s.sy + '</span><p>' + esc(s.t) + '</p></div>').join('') + '</div>' +
      '<h3 class="kt-frage">Welcher Satz wohnt in Leas Kopf?</h3><div class="kr-raster sa-wahl">' + [['zu', 'Ich bin zu viel.'], ['dumm', 'Ich bin dumm.'], ['allein', 'Ich bin allein.']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>„' + esc(t) + '“</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies die vier Momente. Tipp den Satz, der dahinterstecken könnte.' });
    const w = (await R.warte(el, '.sa-wahl [data-w]')).w;
    el.querySelectorAll('.sa-wahl .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); b.classList.toggle('richtig', b.dataset.w === 'zu'); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (w === 'zu' ? 'gut' : '') + '">' + (w === 'zu' ? '✓ <b>Genau.</b> ' : '<b>Eher: „Ich bin zu viel.“</b> ') + 'Mit neun hat Leas Stiefvater beim Abendessen gesagt: „Du bist echt zu viel.“ Er war genervt. Der Satz ist geblieben – heute macht Lea sich selbst klein, damit sie nicht „zu viel“ ist.</div>' +
      '<h3 class="kt-frage">Ein Erwachsener hat es gesagt. Stimmt der Satz deshalb?</h3><div class="kr-raster sa-stimmt">' + [['nein', 'Nein. Er war genervt – der Satz war falsch.'], ['vielleicht', 'Vielleicht. Er kennt sie ja.']].map(([v, t]) => '<button type="button" class="kr-wahl" data-w="' + v + '"><b>' + esc(t) + '</b></button>').join('') + '</div>';
    R.aufgabe('Lies, woher der Satz kommt. Dann tipp: Stimmt er deshalb?');
    R.ton(w === 'zu' ? 'pling' : 'klick');
    const st = (await R.warte(el, '.sa-stimmt [data-w]')).w;
    el.querySelectorAll('.sa-stimmt .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === st); });
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (st === 'nein' ? 'gut' : '') + '">' + (st === 'nein' ? '✓ <b>Nein.</b> Ein Satz wird nicht wahr, weil ein Erwachsener ihn sagt – schon gar nicht, wenn er genervt ist.' : 'Er kennt sie – aber er war genervt. Genervte Sätze sind selten wahr. Und: Gesagt hat er ihn einmal. Wer sagt ihn heute jeden Tag? <b>Lea selbst.</b>') + '</div>');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies die Antwort. Dann tipp „Weiter“.');
    R.ton(st === 'nein' ? 'melodie2' : 'klick');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { satz: w, stimmt: st, ok: w === 'zu' && st === 'nein' };
  }

  // ---------- Teil 2: Die geheime Zählung ----------
  async function zaehlung() {
    R.hilfe('Erst wettest du: Welche drei Sätze kennen die meisten? Dann kreuzt du geheim an, welche du kennst. Das bleibt nur bei dir – es wird nirgends gespeichert.');
    await R.einmal('geheim', { emoji: '📦', titel: 'Die geheime Zählung', punkte: ['Zwölf Sätze, die viele über sich kennen.', 'Schritt 1 – Wette: Welche drei kennen die meisten in der Gruppe?', 'Schritt 2 – geheim: Tipp an, welche du von dir kennst. Das wird nicht gespeichert und steht nirgends.', 'Dann zählt die Gruppe: acht Leute aus der Klasse und Frau Sommer.'] });
    const el = R.seite('<span class="kr-kicker">Teil 2 · Die geheime Zählung · Schritt 1</span><h2 class="kr-h2 sa-schritt" data-vor>Deine Wette: Welche drei Sätze kennen die meisten?</h2>' +
      '<div class="sa-saetze">' + SAETZE.map((t, i) => '<button type="button" class="sa-s" data-s="' + i + '"><small>' + (i + 1) + '</small><b>„' + esc(t) + '“</b><i class="sa-strich"></i></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="wette" disabled>Wette abgeben ➜</button></div>', { schmal: true, aufgabe: 'Tipp drei Sätze an, von denen du glaubst: Die kennen die meisten. Dann „Wette abgeben“.' });
    const wette = new Set();
    const klick = (e) => { const b = e.target.closest('.sa-s:not([disabled])'); if (!b) return; const i = +b.dataset.s; if (wette.has(i)) wette.delete(i); else if (wette.size < 3) wette.add(i); else { R.meldung('Genau drei.'); return; } b.classList.toggle('wette', wette.has(i)); el.querySelector('[data-w="wette"]').disabled = wette.size !== 3; R.ton('klick'); };
    el.addEventListener('click', klick);
    await R.warte(el, '[data-w="wette"]');
    el.removeEventListener('click', klick);
    // Schritt 2: geheim
    let geheim = new Set();
    el.querySelector('.sa-schritt').textContent = 'Jetzt geheim: Welche Sätze kennst du von dir?';
    el.querySelector('.kr-kicker').textContent = 'Teil 2 · Die geheime Zählung · Schritt 2 · 🔒 nur für dich';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="einwerfen">🔒 Geheim einwerfen ➜</button>';
    el.querySelectorAll('.sa-s').forEach((b) => b.classList.add('geheim-modus'));
    R.aufgabe('Tipp die Sätze an, die du von dir kennst – oder keinen. Es bleibt geheim. Dann „Geheim einwerfen“.');
    const klick2 = (e) => { const b = e.target.closest('.sa-s:not([disabled])'); if (!b) return; const i = +b.dataset.s; if (geheim.has(i)) geheim.delete(i); else geheim.add(i); b.classList.toggle('geheim', geheim.has(i)); R.ton('klick'); };
    el.addEventListener('click', klick2);
    await R.warte(el, '[data-w="einwerfen"]');
    el.removeEventListener('click', klick2);
    const meineAnzahl = geheim.size;
    // Auszählen: Gruppe + du
    const zahl = ZAEHLUNG.slice();   // nur die Zettel der anderen – deine Kreuze tauchen nirgends auf (auch nicht als +1 für den Nachbarn)
    geheim = null;   // nicht aufheben
    el.querySelectorAll('.sa-s').forEach((b) => { b.disabled = true; b.classList.remove('geheim', 'geheim-modus'); });
    el.querySelector('.kr-kicker').textContent = 'Teil 2 · Die geheime Zählung · Frau Sommer zählt';
    el.querySelector('.sa-schritt').textContent = 'Frau Sommer zählt die Zettel der anderen neun. Deiner bleibt geheim – auch hier.';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.aufgabe('Schau zu, wie gezählt wird.');
    const max = Math.max(...zahl);
    for (let runde = 1; runde <= max; runde++) {
      el.querySelectorAll('.sa-s').forEach((b) => { const i = +b.dataset.s; if (zahl[i] >= runde) b.querySelector('.sa-strich').textContent = '|'.repeat(runde); });
      R.ton('klack'); await R.pause(240);
    }
    const grenze = zahl.slice().sort((a, b) => b - a)[2], top = zahl.map((n, i) => [n, i]).sort((a, b) => b[0] - a[0]).filter((x) => x[0] >= grenze).map((x) => x[1]);   // Gleichstand: alle mit gleich vielen Strichen zählen
    const treffer = [...wette].filter((i) => top.includes(i)).length;
    el.querySelectorAll('.sa-s').forEach((b) => { const i = +b.dataset.s; b.classList.toggle('top', top.includes(i)); });
    el.querySelector('.sa-schritt').textContent = 'Die meisten Striche: ' + top.map((i) => '„' + SAETZE[i] + '“').join(' · ');
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (treffer ? 'gut' : '') + '"><b>' + treffer + ' von 3 richtig gewettet.</b> „' + esc(SAETZE[top[0]]) + '“ kennen ' + zahl[top[0]] + ' von den anderen neun. Wer so einen Satz hat, ist damit nicht allein – auch wenn es sich so anfühlt.</div>' +
      '<div class="kt-blase"><b>Finn</b><p>Echt? Ich dachte, das kenn nur ich.</p></div>' +
      R.fakt('Menschen unterschätzen, wie oft es anderen schlecht geht. Wer das glaubt, fühlt sich einsamer – und denkt, mit ihm stimmt etwas nicht.', 'Jordan et al., 2011, Personality and Social Psychology Bulletin');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Schau, welche Sätze die meisten kennen. Dann tipp „Weiter“.');
    R.ton('melodie2');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { wette: [...wette], top, treffer, mitgemacht: meineAnzahl > 0 };
  }

  // ---------- Teil 3: Der Satz-Umbau ----------
  async function umbau() {
    R.hilfe('Ein Freundes-Satz muss nicht schön klingen – er muss stimmen. Tipp die Sätze, die man glauben kann. Dann baust du deinen eigenen.');
    await R.einmal('umbau', { emoji: '🩹', titel: 'Der Satz-Umbau', punkte: ['Über jeden alten Satz kommt ein Freundes-Satz – so wie eine gute Freundin ihn sagen würde.', 'Wichtig: Er muss stimmen. „Du bist perfekt“ glaubt keiner.', 'Tipp bei jedem alten Satz die zwei Freundes-Sätze, die man glauben kann.'] });
    let richtig = 0;
    for (const u of UMBAU) {
      const el = R.seite('<span class="kr-kicker">Teil 3 · Der Satz-Umbau · ' + (UMBAU.indexOf(u) + 1) + ' von 3</span><div class="sa-alt">„' + esc(u.alt) + '“</div>' +
        '<h3 class="kt-frage">Welche zwei Freundes-Sätze kann man glauben?</h3><div class="kr-raster sa-fr">' + u.karten.map(([t], i) => '<button type="button" class="kr-wahl" data-k="' + i + '"><span class="sy">💬</span><b>„' + esc(t) + '“</b></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen" disabled>Daumen zeigen ➜</button></div>', { schmal: true, aufgabe: 'Tipp die zwei Freundes-Sätze an, die man glauben kann. Dann „Daumen zeigen“.' });
      const gew = new Set();
      el.addEventListener('click', (e) => { const b = e.target.closest('.sa-fr [data-k]:not([disabled])'); if (!b) return; const i = +b.dataset.k; if (gew.has(i)) gew.delete(i); else if (gew.size < 2) gew.add(i); else { R.meldung('Zwei reichen.'); return; } b.classList.toggle('gewaehlt', gew.has(i)); const p = el.querySelector('[data-w="pruefen"]'); if (p) p.disabled = gew.size !== 2; R.ton('klick'); });
      await R.warte(el, '[data-w="pruefen"]');
      let ok = 0;
      el.querySelectorAll('.sa-fr [data-k]').forEach((b) => { const i = +b.dataset.k, gut = u.karten[i][1]; b.disabled = true; b.classList.remove('gewaehlt'); b.classList.add(gut && gew.has(i) ? 'richtig' : gut ? 'auch' : gew.has(i) ? 'falsch' : 'aus'); b.insertAdjacentHTML('beforeend', '<em class="sa-daumen">' + (gut ? '👍👍👍' : '🤷👎🤷') + '</em>'); if (gut && gew.has(i)) ok++; });
      if (ok === 2) richtig++;
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok === 2 ? 'gut' : '') + '">' + (ok === 2 ? '✓ <b>Beide glaubwürdig.</b> ' : '<b>' + ok + ' von 2.</b> ') + 'Glaubwürdig ist ein Satz, der stimmt – nicht einer, der übertreibt oder andere runtermacht.</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
      R.aufgabe('Schau dir die Daumen an. Dann tipp „Weiter“.');
      R.ton(ok === 2 ? 'pling' : 'klick');
      await R.warte(el, '[data-w="ok"]');
    }
    // Eigene Karte
    const K = stand.karte = stand.karte || { alt: null, neu: '' };
    const el = R.seite('<span class="kr-kicker">Teil 3 · Deine Karte</span><h2 class="kr-h2" data-vor>Nimm eine Satz-Karte – es muss nicht deine sein.</h2>' +
      '<div class="kr-chips sa-karten">' + SAETZE.map((t, i) => '<button type="button" class="kr-chip ' + (K.alt === i ? 'an' : '') + '" data-a="' + i + '">„' + esc(t) + '“</button>').join('') + '</div>' +
      '<div class="sa-karte"><p class="sa-k-alt">„' + esc(K.alt != null ? SAETZE[K.alt] : '…') + '“</p><div class="sa-tape"><input type="text" class="kr-feld" data-neu maxlength="90" placeholder="Was würde eine gute Freundin sagen – und stimmt?" value="' + esc(K.neu) + '"></div></div>' +
      '<p class="kr-leise">Du musst den neuen Satz noch nicht glauben. Er muss nur stimmen.</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Draufkleben ➜</button></div>', { schmal: true, aufgabe: 'Tipp eine Satz-Karte an. Schreib auf den Klebestreifen einen Freundes-Satz, der stimmt. Dann „Draufkleben“.' });
    const pruef = () => { el.querySelector('[data-w="ok"]').disabled = !(K.alt != null && K.neu.trim().length >= 6); };
    pruef();
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('input', (e) => { if (e.target.matches('[data-neu]')) { K.neu = e.target.value; pruef(); sichern(); } });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; K.alt = +b.dataset.a; el.querySelectorAll('[data-a]').forEach((x) => x.classList.toggle('an', x === b)); el.querySelector('.sa-k-alt').textContent = '„' + SAETZE[K.alt] + '“'; R.ton('klick'); pruef(); sichern(); });
    await R.warte(el, '[data-w="ok"]');
    el.querySelector('.sa-karte').classList.add('geklebt');
    R.ton('melodie2');
    await R.pause(700);
    return { richtig, eigen: { alt: SAETZE[K.alt], neu: K.neu.trim() } };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const s = (T().spuren || {}).erg, z = (T().zaehlung || {}).erg, u = (T().umbau || {}).erg;
    return [
      { t: '🕵️ Spur gefunden', ja: !!s && s.ok, x: s ? (s.ok ? 'Leas Satz erkannt – und: Er stimmt nicht' : 'Leas Satz gesucht') : '' },
      { t: '📦 Nicht allein', ja: !!z, x: z ? 'mitgezählt · ' + z.treffer + ' Wett-Treffer' : '' },
      { t: '🩹 Satz umgebaut', ja: !!u && u.richtig >= 2 && !!u.eigen.neu, x: u ? u.richtig + ' von 3 glaubwürdig erkannt, eigene Karte geklebt' : '' },
    ];
  }
  const KOSTET = [{ w: 'spass', t: 'Spaß' }, { w: 'freunde', t: 'Freunde' }, { w: 'stimme', t: 'meine Stimme' }, { w: 'ruhe', t: 'Ruhe' }, { w: 'chancen', t: 'Chancen' }];
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Der alte Satz', titel: 'Zum Schluss', a, fragen: [
      { id: 'kostet', titel: 'Was kostet so ein alter Satz? Bis zu drei.', art: 'chips', mehr: true, optionen: KOSTET },
      { id: 'reden', titel: 'Wie willst du mit dir reden, wenn etwas schiefgeht?', art: 'chips', optionen: [{ w: 'freund', t: 'wie mit einem Freund' }, { w: 'fair', t: 'fair, aber ehrlich' }, { w: 'weiss', t: 'weiß ich noch nicht' }] },
    ], knopf: 'Meine Karte ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Satz-Umbau', datei: 'Mein-Satz-Umbau', qrText: qrText(), text: 'Der alte Satz ist überklebt. Der neue muss nur stimmen.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'kostet', titel: 'Ein alter Satz kostet', wert: Array.isArray(a.kostet) ? a.kostet.map((w) => (KOSTET.find((o) => o.w === w) || {}).t).filter(Boolean) : [] },
      { id: 'reden', titel: 'So will ich mit mir reden', wert: ok(a.reden) ? ({ freund: 'wie mit einem Freund', fair: 'fair, aber ehrlich', weiss: 'weiß ich noch nicht' })[a.reden] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && (Array.isArray(f.wert) ? f.wert.length > 0 : !!f.wert) }));
    return { liste, privat: liste.filter((f) => !g(f.id) && (Array.isArray(f.wert) ? f.wert.length : f.wert)).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Satz-Umbau', unter: 'REAL TALK #04 · Stunde 2 · Alte Sätze', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffb35c', a2: '#ff8ad8' });
    const K = stand.karte || {}, L0 = 70, B = BLATT_B - 140;
    // die Karte
    const kx = L0 + 60, ky = 270, kw = B - 120, kh = 520;
    c.fillStyle = '#f3f5fa'; rund(c, kx, ky, kw, kh, 34); c.fill(); c.strokeStyle = '#c9cede'; c.lineWidth = 3; rund(c, kx, ky, kw, kh, 34); c.stroke();
    schrift(c, 22, 900, '#8a90a2'); c.fillText('DER ALTE SATZ', kx + 40, ky + 60);
    schrift(c, 46, 900, '#9aa0b4'); const yAlt = umbruch(c, '„' + (K.alt != null ? SAETZE[K.alt] : '') + '“', kx + 40, ky + 130, kw - 80, 54, 2);
    c.strokeStyle = '#ff5d73'; c.lineWidth = 6; c.beginPath(); c.moveTo(kx + 30, ky + 116); c.lineTo(kx + kw - 30, ky + 116); c.stroke();
    // Klebestreifen
    c.save(); c.translate(kx + kw / 2, ky + 330); c.rotate(-0.03);
    c.fillStyle = 'rgba(255, 214, 102, .92)'; c.fillRect(-kw / 2 + 10, -110, kw - 20, 220);
    c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = -kw / 2 + 20; i < kw / 2 - 20; i += 40) c.fillRect(i, -110, 14, 220);
    schrift(c, 22, 900, '#7a5a00'); c.textAlign = 'center'; c.fillText('DER FREUNDES-SATZ', 0, -64);
    schrift(c, 40, 900, '#1d2233'); const w = String(K.neu || '').split(/\s+/); const z = []; let s = ''; w.forEach((wo) => { const p = s ? s + ' ' + wo : wo; if (c.measureText(p).width > kw - 100 && s) { z.push(s); s = wo; } else s = p; }); if (s) z.push(s);
    z.slice(0, 3).forEach((zz, i) => c.fillText(zz, 0, -6 + i * 48 - (Math.min(3, z.length) - 1) * 18));
    c.restore(); c.textAlign = 'left'; void yAlt;
    let y = ky + kh + 60;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, Array.isArray(f.wert) ? f.wert.join(', ') : f.wert, L0, y + 34, B, 32, 2) + 14; });
    schrift(c, 22, 800, '#1d2233'); y = umbruch(c, 'Wer hat den Satz gesagt? Einmal jemand. Wer sagt ihn heute? Vielleicht du selbst. Dann kannst du ihn auch umbauen.', L0, y + 10, B, 30, 3) + 10;
    if (y < BLATT_H - 200) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn der alte Satz kommt, sag ich mir einmal den Freundes-Satz. Laut oder im Kopf.', L0, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #04 · Sätze sind gelernt – man kann sie umbauen · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const K = stand.karte || {}; const { liste } = felder(); return ['MEIN SATZ-UMBAU' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Alt: „' + (K.alt != null ? SAETZE[K.alt] : '') + '“', 'Neu: „' + (K.neu || '') + '“', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + (Array.isArray(f.wert) ? f.wert.join(', ') : f.wert))].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const s = (T().spuren || {}).erg, z = (T().zaehlung || {}).erg, u = (T().umbau || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Leas Spuren', s ? 'Satz: ' + ({ zu: '„Ich bin zu viel.“', dumm: '„Ich bin dumm.“', allein: '„Ich bin allein.“' })[s.satz] + ' · stimmt er? ' + (s.stimmt === 'nein' ? 'nein' : 'vielleicht') : '–'],
      ['Geheime Zählung', z ? z.treffer + ' von 3 richtig gewettet (eigene Antworten werden nicht gespeichert)' : '–'],
      ['Freundes-Sätze', u ? u.richtig + ' von 3 glaubwürdig erkannt' : '–'],
      ['Eigene Karte', u ? '„' + u.eigen.alt + '“ → „' + u.eigen.neu + '“' : '–'],
      ['Mit sich reden', ((liste.find((x) => x.id === 'reden') || {}).zeigen && liste.find((x) => x.id === 'reden').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: [['Freundes-Satz:', u ? u.eigen.neu : ''], ...liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', Array.isArray(x.wert) ? x.wert.join(', ') : x.wert])], fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🩹', kicker: 'REAL TALK #04 · Stunde 2 · Alte Sätze', titel: 'Der alte Satz', text: 'Manche Sätze über dich hat mal jemand gesagt – und jetzt sagst du sie dir selbst. Du liest Leas Spuren, zählst geheim mit der Gruppe und klebst einen Freundes-Satz über einen alten.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🦺 Weste „Werkstatt“ verdient' : 'alle drei = Weste „Werkstatt“'); } },
      teile: [
        { id: 'spuren', t: 'Leas Spuren', sy: '🕵️', x: 'Vier Momente. Welcher Satz steckt dahinter?', lauf: spuren, marke: (e) => (e.ok ? 'gefunden' : 'gespielt') },
        { id: 'zaehlung', t: 'Die geheime Zählung', sy: '📦', x: 'Wetten, geheim ankreuzen, zählen.', lauf: zaehlung, marke: (e) => e.treffer + '/3 gewettet' },
        { id: 'umbau', t: 'Der Satz-Umbau', sy: '🩹', x: 'Freundes-Sätze, die stimmen – und deine Karte.', lauf: umbau, marke: (e) => e.richtig + '/3' },
      ],
      schluss: { sy: '📄', t: 'Meine Karte', x: 'Zwei kurze Fragen, dann deine umgebaute Karte.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
