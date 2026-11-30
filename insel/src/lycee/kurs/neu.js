// NEU-4 „Neuer Satz, neuer Tag“ – REAL TALK #04, Stunde 4. Auftrag 29.11.2026.
// Die Stunde: Denken allein reicht nicht – ein neuer Satz braucht Beweise, und Beweise entstehen durch kleine Schritte.
// Mia am Montag (mutig mit Herzklopfen), klein genug oder zu groß, die Mut-Leiter, ein Wenn-dann-Plan. Das Spiel macht daraus:
//   1 Mia am Montag – der alte Satz brüllt. Halt den Knopf gedrückt, bis Mia ihre Idee sagt. Beweis Nummer eins.
//   2 Klein genug? – sechs Schritte sortieren: klein genug für diese Woche oder zu groß? Dazu „noch nicht“.
//   3 Meine Mut-Leiter – 10 Mut-Karten nach leicht und schwer sortieren, vergleichen, deinen Schritt wählen, Wenn-dann-Plan.
// Fakten: Yeager et al. 2019 (Nature) – kurze Stunden über „Das Gehirn kann wachsen“ halfen schwächeren Schülern.
//         Gollwitzer & Sheeran 2006 – Wenn-dann-Pläne machen es viel wahrscheinlicher, dass man etwas wirklich tut.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H, sortieren } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'NEU-4';
export const MUT = ['jemanden grüßen, den du kaum kennst', 'etwas fragen, das du nicht weißt', 'freundlich Nein sagen', 'um Hilfe bitten', 'einen Vorschlag machen', 'einen Fehler zugeben', 'jemandem etwas Nettes sagen', 'allein etwas bestellen', 'anrufen statt schreiben', 'in der Runde einen Satz sagen', 'jemand Neues ansprechen', 'sagen: „Das habe ich nicht verstanden.“', 'eine Idee in der Gruppe sagen', 'sich entschuldigen', 'um eine zweite Chance bitten', 'ein Lob annehmen: „Danke.“'].slice(0, 10);   // zehn Karten reichen – sonst wird es Fleißarbeit
// Wie schwer es Mia und Finn finden (1 leicht … 3 schwer) – damit man sieht: für jeden ist etwas anderes schwer
const MIA = [1, 2, 3, 1, 3, 2, 1, 2, 3, 3], FINN = [2, 1, 1, 3, 1, 2, 2, 1, 1, 2];
export const KLEIN = [['in der Pause eine Frage stellen', 'klein'], ['vor der ganzen Schule eine Rede halten', 'gross'], ['einmal freundlich Nein sagen', 'klein'], ['ab morgen nie mehr Angst haben', 'gross'], ['jemanden grüßen, den ich kaum kenne', 'klein'], ['in einer Woche der Beste in Mathe werden', 'gross']];
const FRAGEN_GRUPPE = ['Wann habt ihr zuletzt etwas gemacht, obwohl das Herz geklopft hat?', 'Welche Mut-Karte ist für die einen leicht und für die anderen schwer?', 'Was passiert mit dem alten Satz, wenn du den Schritt gemacht hast?'];

export function neuSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Mia am Montag ----------
  async function mia() {
    R.hilfe('Mia hat eine Idee. Der alte Satz brüllt dagegen. Halt den Knopf gedrückt, bis der Ring voll ist – dann sagt Mia ihre Idee.');
    await R.einmal('mut-halten', { emoji: '💓', titel: 'Mut mit Herzklopfen', punkte: ['Mia hat in der Gruppenarbeit eine Idee.', 'Der alte Satz in ihrem Kopf brüllt: „Halt die Klappe.“', 'Halt den Knopf gedrückt, bis der Ring voll ist. Lässt du zu früh los, schweigt Mia wieder.'] });
    const el = R.seite('<span class="kr-kicker">Teil 1 · Mia am Montag</span><div class="gz-fall"><span class="sy">👥</span><p data-vor>Montag, Gruppenarbeit. Die anderen streiten über das Plakat. Mia hat eine Idee, wie es klappen könnte.</p></div>' +
      '<div class="ne-kopf"><div class="ne-alt">„Halt die Klappe. Das interessiert eh keinen.“</div><div class="ne-herz">💓<small>Herzklopfen</small></div></div>' +
      '<div class="ne-halten"><button type="button" class="ne-knopf" data-halten><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="ne-bahn"/><circle cx="60" cy="60" r="52" class="ne-ring"/></svg><b>Gedrückt halten:<br>Idee sagen</b></button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Halt den Knopf gedrückt, bis der Ring voll ist. Dann sagt Mia ihre Idee.' });
    let versuche = 0;
    await new Promise((ok, nein) => {
      R.warte(el, '[data-w="nie"]').catch(nein);
      const k = el.querySelector('[data-halten]'), ring = el.querySelector('.ne-ring'), herz = el.querySelector('.ne-herz'), alt = el.querySelector('.ne-alt');
      let t0 = 0, raf = 0;
      const dauer = (typeof window !== 'undefined' && window.__kursSchnell ? 300 : 1800);
      const tick = () => { const p = Math.min(1, (performance.now() - t0) / dauer); ring.style.strokeDashoffset = String(327 * (1 - p)); herz.style.transform = 'scale(' + (1 + p * 0.5) + ')'; alt.style.transform = 'scale(' + (1 + p * 0.15) + ')'; alt.style.opacity = String(1 - p * 0.6); if (p >= 1) { cancelAnimationFrame(raf); ende(true); return; } raf = requestAnimationFrame(tick); };
      const start = (e) => { e.preventDefault(); if (t0) return; t0 = performance.now(); versuche++; R.vib(20); raf = requestAnimationFrame(tick); };
      const ende = (fertigJa) => { if (!t0) return; cancelAnimationFrame(raf); t0 = 0; window.removeEventListener('pointerup', los); if (fertigJa) { k.disabled = true; ok(); } else { ring.style.strokeDashoffset = '327'; herz.style.transform = ''; alt.style.transform = ''; alt.style.opacity = ''; R.meldung('Zu früh losgelassen – der alte Satz war lauter. Nochmal!'); window.addEventListener('pointerup', los); } };
      const los = () => ende(false);
      k.addEventListener('pointerdown', start);
      window.addEventListener('pointerup', los);
    });
    R.ton('melodie2');
    el.querySelector('.ne-alt').classList.add('leise'); el.querySelector('.ne-alt').style.transform = 'scale(.94)';
    el.querySelector('.tk-rueck').innerHTML = '<div class="kt-blase ich"><b>Mia</b><p>„Was, wenn wir es in drei Teile machen – jeder malt einen?“</p></div><div class="kt-blase"><b>Malik</b><p>Oh. Das ist gut. Machen wir so.</p></div>' +
      '<div class="ne-stempel">🏅 Beweis Nummer eins</div>' +
      '<h3 class="kt-frage">War Mia mutig?</h3><div class="kr-raster ne-mutig">' + [['ja', 'Ja – mit Herzklopfen'], ['nein', 'Nein – sie hatte ja Angst']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div>';
    R.aufgabe('Lies, was passiert. Dann tipp: War Mia mutig?');
    const m = (await R.warte(el, '.ne-mutig [data-w]')).w;
    el.querySelectorAll('.ne-mutig .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === m); });
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (m === 'ja' ? 'gut' : '') + '">' + (m === 'ja' ? '✓ <b>Genau.</b> ' : '<b>Doch!</b> ') + 'Mut heißt nicht: keine Angst. Mut heißt: Angst haben – und es trotzdem tun. Und der kleine Moment ist ein Beweis gegen den alten Satz.</div>');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies die Antwort. Dann tipp „Weiter“.');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { versuche, mutig: m === 'ja' };
  }

  // ---------- Teil 2: Klein genug? ----------
  async function klein() {
    R.hilfe('Leg jeden Schritt in den passenden Eimer: Klein genug heißt, es passiert diese Woche wirklich.');
    await R.einmal('kleingenug', { emoji: '🪜', titel: 'Klein genug?', punkte: ['Ein neuer Satz wird erst wahr, wenn man etwas tut.', 'Aber zu große Schritte klappen nicht – und dann glaubt man dem alten Satz wieder.', 'Tipp einen Schritt an, dann den Eimer: klein genug für diese Woche – oder zu groß?'] });
    const werte = {};
    const el = R.seite('<span class="kr-kicker">Teil 2 · Klein genug?</span><h2 class="kr-h2" data-vor>Klein genug heißt: Es passiert diese Woche wirklich.</h2>' +
      '<div class="kr-eimer-reihe"><div class="kr-eimer" data-eimer="klein"><h4>✅ klein genug</h4><div class="kr-stapel"></div></div><div class="kr-eimer" data-eimer="gross"><h4>🏔 zu groß</h4><div class="kr-stapel"></div></div></div>' +
      '<div class="kr-stapel" data-start>' + KLEIN.map(([t], i) => '<button type="button" class="kr-ding" data-ding="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen" disabled>Prüfen</button></div>', { schmal: true, aufgabe: 'Tipp einen Schritt an, dann den Eimer. Wenn alle sechs liegen: „Prüfen“.' });
    sortieren(el, { werte, aenderung: () => { const p = el.querySelector('[data-w="pruefen"]'); if (p) p.disabled = KLEIN.some((_, i) => !werte[i]); } });
    await R.warte(el, '[data-w="pruefen"]');
    let richtig = 0;
    el.querySelectorAll('.kr-ding').forEach((b) => { const i = +b.dataset.ding, ok = werte[i] === KLEIN[i][1]; if (ok) richtig++; b.classList.add(ok ? 'richtig' : 'falsch'); b.disabled = true; });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= 5 ? 'gut' : '') + '"><b>' + richtig + ' von 6.</b> „Nie mehr Angst“ und „der Beste werden“ sind Ziele, keine Schritte. Ein Schritt ist so klein, dass er morgen passieren kann.</div>' +
      '<h3 class="kt-frage">Und wenn ein Schritt nicht klappt? Was sagst du dir?</h3><div class="kr-raster ne-noch">' + [['noch', '„Ich kann das noch nicht.“'], ['halt', '„Ich kann das halt nicht.“']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.aufgabe('Tipp, was du dir sagst, wenn ein Schritt nicht klappt.');
    R.ton(richtig >= 5 ? 'pling' : 'klick');
    const n = (await R.warte(el, '.ne-noch [data-w]')).w;
    el.querySelectorAll('.ne-noch .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === n); });
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (n === 'noch' ? 'gut' : '') + '">' + (n === 'noch' ? '✓ ' : '') + '„Noch nicht“ lässt die Tür offen. Das Gehirn lernt durch Üben – wie ein Muskel.</div>' +
      R.fakt('In einem großen Versuch mit über 12.000 Jugendlichen reichten zwei kurze Online-Stunden darüber, dass das Gehirn durch Üben wächst – und schwächere Schülerinnen und Schüler bekamen danach bessere Noten.', 'Yeager et al., 2019, Nature'));
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies den Fakt. Dann tipp „Weiter“.');
    R.ton(n === 'noch' ? 'melodie2' : 'klick');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { richtig, noch: n === 'noch' };
  }

  // ---------- Teil 3: Meine Mut-Leiter ----------
  async function leiter() {
    R.hilfe('Tipp jede Mut-Karte so oft an, bis die Farbe passt: grün = leicht, gelb = mittel, rot = schwer. Dann siehst du deine Leiter.');
    await R.einmal('mutleiter', { emoji: '🪜', titel: 'Deine Mut-Leiter', punkte: ['Zehn Mut-Karten. Für jeden ist etwas anderes schwer.', 'Tipp eine Karte: grün = leicht. Nochmal: gelb = mittel. Nochmal: rot = schwer.', 'Dann baut sich deine Leiter – und du vergleichst mit Mia und Finn.'] });
    const W = stand.wert = stand.wert || {};
    const FARBE = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };
    const el = R.seite('<span class="kr-kicker">Teil 3 · Meine Mut-Leiter</span><h2 class="kr-h2" data-vor>Wie schwer ist das für dich?</h2>' +
      '<div class="ne-karten">' + MUT.map((t, i) => '<button type="button" class="ne-k" data-m="' + i + '" data-st="' + (W[i] || 0) + '">' + esc(t) + '<small>' + (W[i] ? FARBE[W[i]] : 'antippen') + '</small></button>').join('') + '</div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="leiter" disabled>Meine Leiter bauen ➜</button></div>', { schmal: true, aufgabe: 'Tipp jede Karte an: 1× grün (leicht), 2× gelb (mittel), 3× rot (schwer). Wenn alle zehn eine Farbe haben: „Meine Leiter bauen“.' });
    const pruef = () => { el.querySelector('[data-w="leiter"]').disabled = MUT.some((_, i) => !W[i]); };
    pruef();
    el.addEventListener('click', (e) => { const b = e.target.closest('.ne-k'); if (!b) return; const i = +b.dataset.m; W[i] = ((W[i] || 0) % 3) + 1; b.dataset.st = W[i]; b.querySelector('small').textContent = FARBE[W[i]]; R.ton('klick'); pruef(); sichern(); });
    await R.warte(el, '[data-w="leiter"]');
    // Leiter + Vergleich
    const reihenfolge = MUT.map((t, i) => i).sort((a, b) => W[a] - W[b]);
    const unterschied = MUT.map((t, i) => i).filter((i) => Math.abs(W[i] - MIA[i]) >= 2 || Math.abs(W[i] - FINN[i]) >= 2);   // nur, wo DU anders liegst als Mia oder Finn
    const S = stand.schritt = stand.schritt || { m: null, wenn: '', dann: '' };
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Meine Mut-Leiter</span><h2 class="kr-h2" data-vor>Deine Leiter: oben schwer, unten leicht</h2><p class="kr-leise">Die Punkte rechts zeigen, wie schwer es für Mia und Finn ist: ● leicht · ●● mittel · ●●● schwer.</p><div class="ne-leiter">' + reihenfolge.slice().reverse().map((i) => '<div class="ne-sprosse" data-st="' + W[i] + '"><span>' + esc(MUT[i]) + '</span><em>Mia ' + '●'.repeat(MIA[i]) + ' · Finn ' + '●'.repeat(FINN[i]) + '</em></div>').join('') + '</div>' +
      (unterschied.length ? '<div class="kr-hinweis">Bei <b>' + esc(MUT[unterschied[0]]) + '</b> liegt ihr weit auseinander: für dich ' + FARBE[W[unterschied[0]]] + ', für ' + (Math.abs(W[unterschied[0]] - MIA[unterschied[0]]) >= 2 ? 'Mia ' + FARBE[MIA[unterschied[0]]] : 'Finn ' + FARBE[FINN[unterschied[0]]]) + '. Beides stimmt.</div>' : '<div class="kr-hinweis">Bei dir, Mia und Finn liegt nichts weit auseinander. Trotzdem hat jede Leiter eine eigene Reihenfolge.</div>') +
      '<h3 class="kt-frage">Dein Schritt für diese Woche – aus der leichten Hälfte:</h3><div class="kr-chips ne-schritt">' + reihenfolge.slice(0, 5).map((i) => '<button type="button" class="kr-chip ' + (S.m === i ? 'an' : '') + '" data-s="' + i + '">' + esc(MUT[i]) + '</button>').join('') + '</div>' +
      '<section class="kr-frage ne-plan"><h3>Mein Wenn-dann-Plan</h3><label>Wenn (wann, wo, bei wem):<input type="text" class="kr-feld" data-f="wenn" maxlength="70" placeholder="z. B. Dienstag in der Pause bei Malik" value="' + esc(S.wenn) + '"></label><label>dann (mein Schritt):<input type="text" class="kr-feld" data-f="dann" maxlength="70" placeholder="… wird ausgefüllt, wenn du einen Schritt wählst" value="' + esc(S.dann) + '"></label></section>' +
      R.fakt('Ein Wenn-dann-Plan („Wenn Dienstag Pause ist, dann frage ich Malik …“) macht es viel wahrscheinlicher, dass man etwas wirklich tut. Das zeigt eine Auswertung von fast 100 Studien.', 'Gollwitzer & Sheeran, 2006, Advances in Experimental Social Psychology') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Mein Plan steht ➜</button></div>', { schmal: true, aufgabe: 'Wähl einen Schritt aus der leichten Hälfte. Schreib dazu, wann, wo und bei wem. Dann „Mein Plan steht“.' });
    const pruef2 = () => { el2.querySelector('[data-w="ok"]').disabled = !(S.m != null && S.wenn.trim().length >= 3); };
    pruef2();
    el2.addEventListener('keydown', (e) => e.stopPropagation());
    el2.addEventListener('input', (e) => { const t = e.target.closest('[data-f]'); if (t) { S[t.dataset.f] = t.value; pruef2(); sichern(); } });
    el2.addEventListener('click', (e) => { const b = e.target.closest('.ne-schritt [data-s]'); if (!b) return; S.m = +b.dataset.s; el2.querySelectorAll('.ne-schritt [data-s]').forEach((x) => x.classList.toggle('an', x === b)); const d = el2.querySelector('[data-f="dann"]'); if (!S.dann.trim() || MUT.includes(S.dann)) { S.dann = MUT[S.m]; d.value = S.dann; } R.ton('klick'); pruef2(); sichern(); });
    await R.warte(el2, '[data-w="ok"]');
    R.ton('melodie2');
    return { leicht: MUT.filter((_, i) => W[i] === 1).length, schwer: MUT.filter((_, i) => W[i] === 3).length, schritt: MUT[S.m], wenn: S.wenn.trim(), dann: S.dann.trim() };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const m = (T().mia || {}).erg, k = (T().klein || {}).erg, l = (T().leiter || {}).erg;
    return [
      { t: '💓 Mit Herzklopfen', ja: !!m && m.mutig, x: m ? 'Mia hat ihre Idee gesagt' + (m.versuche > 1 ? ' (' + m.versuche + '. Versuch)' : '') : '' },
      { t: '🪜 Klein genug', ja: !!k && k.richtig >= 5 && k.noch, x: k ? k.richtig + ' von 6 sortiert, „noch nicht“' + (k.noch ? ' ✓' : ' ✗') : '' },
      { t: '🗓 Wenn-dann', ja: !!l && !!l.wenn && !!l.schritt, x: l ? 'Plan: ' + l.schritt : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Neuer Satz, neuer Tag', titel: 'Zum Schluss', a, fragen: [
      { id: 'meldet', titel: 'Der alte Satz meldet sich wieder. Was heißt das?', art: 'chips', optionen: [{ w: 'normal', t: 'Das ist normal. Ich mache trotzdem meinen Schritt.' }, { w: 'klappt', t: 'Es hat nicht geklappt.' }] },
      { id: 'schwerer', titel: 'Was ist schwerer?', art: 'chips', optionen: [{ w: 'denken', t: 'neu denken' }, { w: 'handeln', t: 'neu handeln' }, { w: 'gleich', t: 'beides gleich' }] },
    ], knopf: 'Mein Plan ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Neuer Satz, neuer Tag', datei: 'Neuer-Satz-neuer-Tag', qrText: qrText(), text: 'Deine Leiter, dein Plan – und sieben Kästchen für die Woche.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'meldet', titel: 'Wenn der alte Satz kommt', wert: ok(a.meldet) ? ({ normal: 'Das ist normal. Ich mache trotzdem meinen Schritt.', klappt: 'Es hat nicht geklappt.' })[a.meldet] : '' },
      { id: 'schwerer', titel: 'Schwerer ist für mich', wert: ok(a.schwerer) ? ({ denken: 'neu denken', handeln: 'neu handeln', gleich: 'beides gleich' })[a.schwerer] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Neuer Satz, neuer Tag', unter: 'REAL TALK #04 · Stunde 4 · Mut-Leiter', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#ff9f43' });
    const W = stand.wert || {}, S = stand.schritt || {}, L0 = 70, B = BLATT_B - 140;
    // Leiter links
    const lx = L0, lw = 560, top = 250, n = MUT.length, sh = 46;
    const reihe = MUT.map((t, i) => i).sort((a, b) => (W[a] || 2) - (W[b] || 2)).reverse();
    c.fillStyle = '#c9a26a'; c.fillRect(lx, top - 10, 14, n * sh + 20); c.fillRect(lx + lw - 14, top - 10, 14, n * sh + 20);
    reihe.forEach((i, k) => { const y = top + k * sh; const f = W[i] === 3 ? '#ffb3bd' : W[i] === 2 ? '#ffe9a8' : '#bff0d6'; c.fillStyle = f; rund(c, lx + 20, y + 4, lw - 40, sh - 8, 10); c.fill(); schrift(c, 18, 800, '#1d2233'); umbruch(c, MUT[i], lx + 34, y + 30, lw - 70, 20, 1); if (S.m === i) { schrift(c, 22, 900, '#1d2233'); c.fillText('⭐', lx + lw - 58, y + 32); } });
    schrift(c, 16, 900, '#8a90a2'); c.fillText('SCHWER ↑', lx, top - 20); c.fillText('LEICHT ↓', lx, top + n * sh + 32);
    // rechts: Plan
    const rx = lx + lw + 40, rw = BLATT_B - rx - 70;
    let y = top;
    c.fillStyle = '#fff3d6'; rund(c, rx, y, rw, 360, 24); c.fill();
    schrift(c, 20, 900, '#b26a00'); c.fillText('MEIN WENN-DANN', rx + 24, y + 44);
    schrift(c, 18, 900, '#8a90a2'); c.fillText('WENN', rx + 24, y + 96); schrift(c, 24, 800, '#1d2233'); let yy = umbruch(c, S.wenn || '______________', rx + 24, y + 130, rw - 48, 30, 3);
    schrift(c, 18, 900, '#8a90a2'); c.fillText('DANN', rx + 24, yy + 20); schrift(c, 24, 800, '#1d2233'); umbruch(c, S.dann || '______________', rx + 24, yy + 54, rw - 48, 30, 3);
    y += 400;
    schrift(c, 20, 900, '#1d2233'); c.fillText('Beweis-Kästchen diese Woche', rx, y);
    ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].forEach((t, i) => { const bx = rx + (i % 4) * ((rw) / 4), by = y + 24 + Math.floor(i / 4) * 100; c.strokeStyle = '#1d2233'; c.lineWidth = 3; rund(c, bx, by, 70, 60, 12); c.stroke(); schrift(c, 18, 800, '#4a5068'); c.fillText(t, bx + 20, by + 84); });
    y += 260;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 16, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), rx, y); schrift(c, 20, 800, '#1d2233'); y = umbruch(c, f.wert, rx, y + 28, rw, 26, 3) + 12; });
    fuss(c, 'Annexe Junglinster · REAL TALK #04 · Mut heißt: Angst haben und es trotzdem tun · „nur für mich“ steht nicht hier');
    void BLATT_H;
    return cv;
  }
  function qrText() { const S = stand.schritt || {}; const { liste } = felder(); return ['NEUER SATZ, NEUER TAG' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Wenn: ' + (S.wenn || ''), 'Dann: ' + (S.dann || ''), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const m = (T().mia || {}).erg, k = (T().klein || {}).erg, l = (T().leiter || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Mia am Montag', m ? (m.mutig ? 'mutig = mit Herzklopfen' : 'mutig = ohne Angst?') + ' · ' + m.versuche + ' Versuch(e) gehalten' : '–'],
      ['Klein genug', k ? k.richtig + ' von 6 · „' + (k.noch ? 'noch nicht' : 'halt nicht') + '“' : '–'],
      ['Mut-Leiter', l ? l.leicht + ' leicht, ' + l.schwer + ' schwer' : '–'],
      ['Wenn-dann', l ? 'Wenn ' + l.wenn + ', dann ' + l.dann : '–'],
      ['Schwerer', ((liste.find((x) => x.id === 'schwerer') || {}).zeigen && liste.find((x) => x.id === 'schwerer').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: [['Wenn:', l ? l.wenn : ''], ['Dann:', l ? l.dann : ''], ...liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert])], fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🌅', kicker: 'REAL TALK #04 · Stunde 4 · Neuer Satz, neuer Tag', titel: 'Neuer Satz, neuer Tag', text: 'Ein neuer Satz braucht Beweise – und Beweise entstehen durch kleine Schritte. Du hilfst Mia gegen den alten Satz, sortierst „klein genug“ und baust deine eigene Mut-Leiter mit Plan.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🌅 Sonnenaufgang-Shirt verdient' : 'alle drei = Sonnenaufgang-Shirt'); } },
      teile: [
        { id: 'mia', t: 'Mia am Montag', sy: '💓', x: 'Der alte Satz brüllt. Halt durch.', lauf: mia, marke: (e) => (e.mutig ? 'Beweis Nr. 1' : 'gespielt') },
        { id: 'klein', t: 'Klein genug?', sy: '✅', x: 'Schritt oder Ziel? Und: „noch nicht“.', lauf: klein, marke: (e) => e.richtig + '/6' },
        { id: 'leiter', t: 'Meine Mut-Leiter', sy: '🪜', x: 'Zehn Karten, dein Schritt, dein Wenn-dann.', lauf: leiter, marke: () => 'Plan steht' },
      ],
      schluss: { sy: '📄', t: 'Mein Plan', x: 'Zwei Fragen, dann Leiter, Plan und Wochen-Kästchen.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
