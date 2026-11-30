// AMPEL-3 „Dein Ampelplan“ – REAL TALK #03, Stunde 5 „Dein Plan“. Auftrag 29.11.2026.
// Die Stunde: Grün = auftanken, Gelb = Warnsignal merken und Skill machen, Rot = raus und zu einem Menschen. Bei Rot wird
// nicht geredet und nicht gedacht – erst runter. Finn, vier Wochen später. Der Skills-Notruf (Würfel sagt die Zone).
// Der eigene Ampelplan zum Falten. Das Spiel macht daraus – und nimmt mit, was in den Stunden davor bei dir gewirkt hat:
//   1 Finn, vier Wochen später – Zeitlupe: Wann merkt Finn es, was tut er bei Gelb, wann redet er?
//   2 Der Skills-Notruf – sechs Notrufe, der Würfel sagt die Zone, du spielst eine Karte von deiner Hand. Rot ist streng.
//   3 Mein Ampelplan – eine Karte für Grün, Gelb und Rot, dein Warnsignal und zu wem du bei Rot gehst. Dann die Probe.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H, HILFE_NUMMERN } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'AMPEL-3';
export const SKILLS = [
  ['atmen', '4 ein, 8 aus', 'Körper', '🌬'], ['faeuste', 'Fäuste ballen, loslassen', 'Körper', '✊'], ['sprint', 'auf der Stelle sprinten', 'Körper', '🏃'], ['wand', 'gegen die Wand drücken', 'Körper', '🧱'],
  ['wasser', 'kaltes Wasser über die Hände', 'Sinne', '💧'], ['duft', 'mein Duft aus der Tasche', 'Sinne', '🌿'], ['musik', 'Musik auf die Ohren', 'Sinne', '🎧'], ['bonbon', 'saures Bonbon', 'Sinne', '🍬'],
  ['zaehlen', 'rückwärts zählen', 'Kopf', '🔢'], ['54321', '5-4-3-2-1', 'Sinne', '👀'], ['park', 'einen Parkschein schreiben', 'Kopf', '🅿️'], ['blau', 'alle blauen Dinge zählen', 'Kopf', '🔵'],
  ['anrufen', 'jemanden anrufen', 'Mensch', '📞'], ['pause', 'sagen: „Ich brauche kurz Pause.“', 'Mensch', '✋'], ['vertrauen', 'zu jemandem gehen, dem ich vertraue', 'Mensch', '🫂'], ['schreiben', 'schreiben statt reden', 'Mensch', '✍️'],
  ['raus', 'rausgehen', 'Tun', '🚪'], ['kritzeln', 'kritzeln oder zeichnen', 'Tun', '✏️'], ['essen', 'etwas essen und trinken', 'Tun', '🥪'], ['aufraeumen', 'aufräumen', 'Tun', '🧹'],
].map(([id, t, art, sy]) => ({ id, t, art, sy }));
const S = Object.fromEntries(SKILLS.map((k) => [k.id, k]));
// Was in welcher Zone zählt (Rot ist streng: nur Körper, Sinne, rausgehen, zu jemandem gehen)
export const passt = (id, zone) => {
  const k = S[id]; if (!k) return false;
  if (zone === 'rot') return k.art === 'Körper' || k.art === 'Sinne' || id === 'raus' || id === 'vertrauen' || id === 'anrufen' || id === 'pause';
  if (zone === 'gelb') return id !== 'aufraeumen' && id !== 'park';
  return true;
};
const WARUM = { rot: 'Bei Rot denkt keiner mehr. Es zählen nur Körper, Sinne, rausgehen – oder ein Mensch: zu jemandem gehen, anrufen, „Pause“ sagen.', gelb: 'Bei Gelb hilft alles, was dich schnell runterholt. Aufräumen oder Parkschein dauert zu lange.', gruen: 'Bei Grün tankst du auf – fast alles passt.' };
export const NOTRUF = ['Jemand macht sich vor allen über dich lustig.', 'Du hast kaum geschlafen. Erste Stunde: Test.', 'Du wartest auf ein Gespräch mit der Klassenlehrerin.', 'Dein Handy wird eingesammelt.', 'Im Chat wird über dich gelästert.', 'Es ist nachts. Du kannst nicht schlafen.', 'Jemand rempelt dich im Flur an – mit Absicht.', 'Du sollst vor allen etwas vortragen.'];
const ZONEN = { gruen: { t: 'Grün', farbe: '#3ddc97' }, gelb: { t: 'Gelb', farbe: '#ffd166' }, rot: { t: 'Rot', farbe: '#ff5d73' } };
const FRAGEN_GRUPPE = ['Was war bei Finn diesmal anders als beim Tisch?', 'Welche Karte hat fast immer gepasst – und welche ging bei Rot nicht mehr?', 'Was ist schwerer: bei Gelb reagieren oder bei Grün auftanken?'];

export function ampelSpiel({ R, stand, sichern, fertig, andere = () => null }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  // Was hat in den Stunden davor gewirkt?
  function vorher() {
    const vor = [];
    const atem = andere('ATEM-48'); const best = atem && atem.teile && atem.teile.labor && atem.teile.labor.erg && atem.teile.labor.erg.best;
    if (best === 'b') vor.push(['atmen', 'Puls-Labor: hat bei dir am meisten gebremst']); if (best === 'c') vor.push(['faeuste', 'Puls-Labor: hat bei dir am meisten gebremst']);
    const kalt = andere('KALT-30'); const set = kalt && kalt.set && kalt.set.dinge || [];
    if (set.includes('duft')) vor.push(['duft', 'ist in deinem Notfall-Set']); if (set.includes('bonbon')) vor.push(['bonbon', 'ist in deinem Notfall-Set']); if (set.includes('kopfhoerer')) vor.push(['musik', 'ist in deinem Notfall-Set']);
    const lab = kalt && kalt.labor || {}; if (lab.kaelte === 'beruhigt') vor.push(['wasser', 'Sinnes-Labor: Kälte hat dich beruhigt']);
    const schiff = andere('SCHIFF-7'); if (schiff && schiff.park && schiff.park.was) vor.push(['park', 'du hast schon einen Parkschein geschrieben']);
    const seen = new Set(); return vor.filter(([id]) => (seen.has(id) ? false : seen.add(id)));
  }
  const kartenHtml = (ids, klasse = '') => ids.map((id) => { const k = S[id]; return '<button type="button" class="am-karte ' + klasse + '" data-k="' + id + '"><span>' + k.sy + '</span><b>' + esc(k.t) + '</b><small>' + k.art + '</small></button>'; }).join('');

  // ---------- Teil 1: Finn, vier Wochen später ----------
  async function finn() {
    R.hilfe('Finns Moment läuft in Zeitlupe. Tipp „Stopp“, sobald Finn das erste Warnsignal hat. Dann entscheidest du, was er tut – und wann er redet.');
    await R.einmal('ampel', { emoji: '🚦', titel: 'Die Ampel', punkte: ['🟢 Grün: auftanken – Schlaf, Essen, Leute. Und reden.', '🟡 Gelb: Warnsignal merken, Skill machen.', '🔴 Rot: raus aus der Situation, zu einem Menschen gehen. Nicht diskutieren.'] });
    const BILD = [
      { t: 'Mathe, sechste Stunde. Finn ist müde. Der Lehrer sagt: „Handy weg.“', z: 40, signal: false },
      { t: 'Finn merkt: Sein Kiefer wird fest.', z: 55, signal: true },
      { t: 'Hitze steigt ihm ins Gesicht. 60 – Tendenz steigend.', z: 62, signal: true },
      { t: 'Der Lehrer kommt näher. Finns Hand liegt auf dem Handy.', z: 70, signal: true },
    ];
    const el = R.seite('<span class="kr-kicker">Teil 1 · Finn, vier Wochen später</span><h2 class="kr-h2" data-vor>Wieder Mathe. Wieder: „Handy weg.“</h2>' +
      '<div class="am-zeitlupe">' + BILD.map((b, i) => '<div class="am-bild" data-i="' + i + '"' + (i ? ' hidden' : '') + '><span class="am-z" style="background:' + (b.z >= 70 ? '#ff5d73' : b.z >= 30 ? '#ffd166' : '#3ddc97') + '">' + b.z + '</span><p>' + esc(b.t) + '</p></div>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn" data-w="weiter">▶ Weiter</button><button type="button" class="kr-btn al-stopp" data-w="stopp">🛑 Stopp – Warnsignal!</button></div>', { schmal: true, aufgabe: 'Lies Bild für Bild. Sobald Finn ein Warnsignal im Körper hat: „Stopp“. Sonst „Weiter“.' });
    let i = 0, stopp = -1;
    for (;;) {
      const { w } = await R.warte(el, '[data-w]');
      if (w === 'stopp') { stopp = i; break; }
      if (i >= BILD.length - 1) break;
      i++; el.querySelector('.am-bild[data-i="' + i + '"]').hidden = false; R.ton('klick');
    }
    const gut = stopp === 1;
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (gut ? 'gut' : stopp === 2 ? '' : 'schlecht') + '">' + (gut ? '✓ <b>Genau da.</b> Der feste Kiefer ist Finns erstes Signal – bei Gelb.' : stopp === 2 ? '½ <b>Knapp.</b> Das erste Signal war schon der feste Kiefer.' : stopp === 0 ? '<b>Zu früh.</b> Da war noch kein Signal im Körper.' : '<b>Zu spät.</b> Bei 70 ist Rot. Das erste Signal war der feste Kiefer.') + '</div>' +
      '<h3 class="kt-frage">Was tut Finn jetzt – bei Gelb, mitten in Mathe?</h3><div class="kr-raster am-gelb">' + [['faeuste', '✊', 'Handy hinlegen, unter dem Tisch Fäuste ballen, lang ausatmen'], ['diskutieren', '🗣', 'Sofort mit dem Lehrer diskutieren: „Das ist unfair!“'], ['raus', '🚪', 'Ohne ein Wort rausrennen']].map(([w, sy, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><span class="sy">' + sy + '</span><b>' + esc(t) + '</b></button>').join('') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.aufgabe('Wähl, was Finn bei Gelb tut.');
    R.ton(gut ? 'pling' : 'klick');
    const g = (await R.warte(el, '.am-gelb [data-w]')).w;
    const GK = { faeuste: 'richtig', diskutieren: 'falsch', raus: 'mittel' };
    el.querySelectorAll('.am-gelb .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === g ? GK[g] : b.dataset.w === 'faeuste' ? 'auch' : 'aus'); });
    const GT = { faeuste: ['✓ So hat Finn es gemacht. Keiner merkt etwas – und Finn bleibt bei Gelb.', 'gut'], diskutieren: ['Bei 60 und steigend wird aus Diskutieren schnell Rot. Reden ist wichtig – aber später, bei Grün.', 'schlecht'], raus: ['Rausgehen ist bei Rot richtig. Bei Gelb geht es meistens noch leiser – ohne Ärger wegen Weglaufen.', 'mittel'] };
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + GT[g][1] + '">' + GT[g][0] + '</div><h3 class="kt-frage">Und wann redet Finn mit dem Lehrer?</h3><div class="kr-raster am-wann">' + [['sofort', '⚡', 'Sofort, noch in der Stunde'], ['nachher', '🟢', 'Nach der Stunde, wenn er wieder bei Grün ist'], ['nie', '🤐', 'Gar nicht – ist ja nichts passiert']].map(([w, sy, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><span class="sy">' + sy + '</span><b>' + esc(t) + '</b></button>').join('') + '</div>');
    R.aufgabe('Wähl, wann Finn mit dem Lehrer redet.');
    el.querySelector('.am-wann').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const wann = (await R.warte(el, '.am-wann [data-w]')).w;
    el.querySelectorAll('.am-wann .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === wann ? (wann === 'nachher' ? 'richtig' : 'falsch') : b.dataset.w === 'nachher' ? 'auch' : 'aus'); });
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (wann === 'nachher' ? 'gut' : '') + '">' + (wann === 'nachher' ? '✓ <b>Bei Grün.</b> Finn sagt: „Ich war kurz davor. Können wir das anders regeln?“ Der Lehrer ist so überrascht, dass er Ja sagt.' : wann === 'sofort' ? 'In der Stunde, bei Gelb, wird es schnell ein Streit vor allen. Besser: nachher, bei Grün.' : 'Dann passiert es nächste Woche wieder. Reden bei Grün ändert etwas.') + '</div>');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies, was passiert. Dann tipp „Weiter“.');
    R.ton(wann === 'nachher' && g === 'faeuste' ? 'melodie2' : 'klick');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { stopp, gut, gelb: g, wann, ok: gut && g === 'faeuste' && wann === 'nachher' };
  }

  // ---------- Teil 2: Der Skills-Notruf ----------
  async function notruf() {
    R.hilfe('Ein Notruf kommt, dazu deine Zahl. Tipp die Zone: Grün (0–29), Gelb (30–69), Rot (70–100). Dann spiel die Karte, die in dieser Zone am besten hilft. Bei Rot ist es streng.');
    await R.einmal('notruf', { emoji: '🃏', titel: 'Der Skills-Notruf', punkte: ['Du hast vier Skill-Karten auf der Hand.', 'Ein Notruf kommt – mit deiner Zahl. Erst tippst du die Zone: Grün (0–29), Gelb (30–69) oder Rot (70–100).', 'Spiel die Karte, die jetzt am besten hilft. Danach ziehst du eine neue.', 'Bei Rot ist es streng: Nur Körper, Sinne, rausgehen oder ein Mensch (hingehen, anrufen, „Pause“ sagen). Bei Rot denkt keiner.'] });
    const vor = vorher().map(([id]) => id);
    const stapel = [...vor, ...SKILLS.map((k) => k.id).filter((id) => !vor.includes(id)).sort(() => Math.random() - 0.5)];
    let hand = stapel.splice(0, 4); const erg = [];
    const zonen = ['gelb', 'rot', 'gruen', 'rot', 'gelb', 'rot'];   // fest gemischt: dreimal Rot, weil es dort zählt
    const rufe = NOTRUF.slice().sort(() => Math.random() - 0.5).slice(0, 6);
    for (let r = 0; r < 6; r++) {
      const zone = zonen[r], Z = ZONEN[zone];
      const BEREICH = { gruen: [8, 29], gelb: [30, 69], rot: [70, 95] }, zahl = BEREICH[zone][0] + Math.floor(Math.random() * (BEREICH[zone][1] - BEREICH[zone][0] + 1));
      if (!hand.some((id) => passt(id, zone))) { const j = stapel.findIndex((id) => passt(id, zone)); if (j >= 0) { const neu = stapel.splice(j, 1)[0]; stapel.push(hand[3]); hand[3] = neu; } }   // mindestens eine passende Karte auf der Hand
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Skills-Notruf · ' + (r + 1) + ' von 6</span><span class="qz-punkte">✓ ' + erg.filter((x) => x.ok).length + '</span></div>' +
        '<div class="gz-fall"><span class="sy">🚨</span><p data-vor>' + esc(rufe[r]) + ' <b>Deine Zahl: ' + zahl + '.</b></p></div><div class="am-wurf"><h3 class="kt-frage">In welcher Zone bist du bei ' + zahl + '?</h3><div class="kr-knoepfe am-zwahl">' + ['gruen', 'gelb', 'rot'].map((z) => '<button type="button" class="kr-btn" data-z="' + z + '" style="border-color:' + ZONEN[z].farbe + '">' + (z === 'gruen' ? '🟢' : z === 'gelb' ? '🟡' : '🔴') + ' ' + ZONEN[z].t + '</button>').join('') + '</div></div>' +
        '<h3 class="kt-frage am-handtitel" hidden>Deine Hand – welche Karte spielst du?</h3><div class="am-hand" data-zone="' + zone + '" hidden>' + kartenHtml(hand) + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den Notruf und deine Zahl. Tipp die Zone: Grün (0–29), Gelb (30–69) oder Rot (70–100).' });
      const zt = (await R.warte(el, '.am-zwahl [data-z]')).knopf.dataset.z, zoneOk = zt === zone;
      el.querySelector('.am-wurf').innerHTML = '<div class="am-zone" style="--zf:' + Z.farbe + '">🌡 ' + zahl + ' → <b>' + Z.t + '</b>' + (zoneOk ? ' ✓' : ' <small>– nicht ' + ZONEN[zt].t + '. ' + Z.t + ' geht von ' + BEREICH[zone][0] + ' bis ' + BEREICH[zone][1] + '.</small>') + '</div>';
      el.querySelector('.am-hand').hidden = false; el.querySelector('.am-handtitel').hidden = false;
      R.ton(zone === 'rot' ? 'falsch' : 'klack');
      R.aufgabe('Du bist bei ' + Z.t + '. Tipp die Karte, die jetzt am besten hilft.');
      const id = (await R.warte(el, '.am-hand [data-k]')).knopf.dataset.k;
      const ok = passt(id, zone);
      el.querySelectorAll('.am-hand .am-karte').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.k === id ? (ok ? 'richtig' : 'falsch') : passt(b.dataset.k, zone) ? 'auch' : 'aus'); });
      const daumen = ok ? '👍👍👍' : '👎👎👍';
      el.querySelector('.tk-rueck').innerHTML = '<div class="am-daumen">Lea, Tom, Malik: ' + daumen + '</div><div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ <b>Passt bei ' + Z.t + '.</b> ' : '✗ <b>Bei ' + Z.t + ' eher nicht.</b> ') + esc(WARUM[zone]) + (ok ? '' : ' Gestrichelt: Karten auf deiner Hand, die gepasst hätten.') + '</div>';
      el.querySelector('.qz-punkte').textContent = '✓ ' + (erg.filter((x) => x.ok).length + (ok ? 1 : 0));
      hand = hand.filter((x) => x !== id); stapel.push(id); hand.push(stapel.shift());
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (r < 5 ? 'Nächster Notruf ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Lies, warum die Karte passt oder nicht. Dann tipp „' + (r < 5 ? 'Nächster Notruf' : 'Weiter') + '“.');
      R.ton(ok ? 'pling' : 'falsch');
      el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await R.warte(el, '[data-w="ok"]');
      erg.push({ ruf: rufe[r], zone, karte: id, ok, zahl, zoneOk });
    }
    return { erg, ok: erg.filter((x) => x.ok).length, rotOk: erg.filter((x) => x.zone === 'rot' && x.ok).length };
  }

  // ---------- Teil 3: Mein Ampelplan ----------
  async function plan() {
    R.hilfe('Leg für jede Zone eine Karte fest. Bei Gelb schreibst du dein Warnsignal dazu, bei Rot, zu wem du gehst.');
    const P = stand.plan = stand.plan || { gruen: null, gelb: null, rot: null, signal: '', person: '' };
    const vor = vorher();
    const el = R.seite('<span class="kr-kicker">Teil 3 · Mein Ampelplan</span><h2 class="kr-h2" data-vor>Dein Plan für Grün, Gelb und Rot.</h2>' +
      (vor.length ? '<div class="kr-hinweis gut"><b>Aus deinen Stunden davor:</b> ' + vor.map(([id, warum]) => S[id].sy + ' ' + esc(S[id].t) + ' – ' + esc(warum)).join(' · ') + '</div>' : '') +
      ['gruen', 'gelb', 'rot'].map((z) => '<section class="am-feld" style="--zf:' + ZONEN[z].farbe + '"><h3>' + (z === 'gruen' ? '🟢' : z === 'gelb' ? '🟡' : '🔴') + ' ' + ZONEN[z].t + ' – ' + (z === 'gruen' ? 'so tanke ich auf' : z === 'gelb' ? 'mein Skill bei Warnsignal' : 'mein Notausgang') + '</h3><div class="am-wahl" data-z="' + z + '">' +
        SKILLS.filter((k) => passt(k.id, z)).sort((a, b) => (vor.find((v) => v[0] === b.id) ? 1 : 0) - (vor.find((v) => v[0] === a.id) ? 1 : 0)).map((k) => '<button type="button" class="kr-chip ' + (P[z] === k.id ? 'an' : '') + '" data-s="' + k.id + '">' + k.sy + ' ' + esc(k.t) + (vor.find((v) => v[0] === k.id) ? ' ⭐' : '') + '</button>').join('') + '</div>' +
        (z === 'gelb' ? '<input type="text" class="kr-feld" data-f="signal" maxlength="50" placeholder="Mein Warnsignal: z. B. Kiefer fest, heißes Gesicht" value="' + esc(P.signal) + '">' : z === 'rot' ? '<input type="text" class="kr-feld" data-f="person" maxlength="50" placeholder="Bei Rot gehe ich zu: z. B. Herr Kuedes (SePAS), Raum …" value="' + esc(P.person) + '"><div class="kr-chips am-person">' + ['Herr Kuedes (SePAS)', 'meine Klassenleitung', '116 111 anrufen', 'weiß ich noch nicht'].map((t) => '<button type="button" class="kr-chip" data-person="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div><p class="kr-leise am-person-tipp" hidden>Das ist okay. Herr Kuedes (SePAS) und die 116 111 sind immer für dich da – auch ohne Termin.</p>' : '') + '</section>').join('') +
      '<div class="kr-hinweis am-gleich" hidden>💡 Überall dieselbe Karte? Das geht. Aber oft hilft bei Rot etwas anderes als bei Grün – zum Beispiel rausgehen statt atmen.</div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="probe" disabled>Zur Probe ➜</button></div>', { schmal: true, aufgabe: 'Tipp für jede Zone eine Karte an. Schreib bei Gelb dein Warnsignal und bei Rot, zu wem du gehst. Dann „Zur Probe“.' });
    const pruef = () => { el.querySelector('[data-w="probe"]').disabled = !(P.gruen && P.gelb && P.rot && P.person.trim()); el.querySelector('.am-gleich').hidden = !(P.gruen && P.gruen === P.gelb && P.gelb === P.rot); };
    pruef();
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('input', (e) => { const t = e.target.closest('[data-f]'); if (t) { P[t.dataset.f] = t.value; pruef(); sichern(); } });
    el.addEventListener('click', (e) => { const p = e.target.closest('[data-person]'); if (!p) return; P.person = p.dataset.person; const f = el.querySelector('[data-f="person"]'); f.value = P.person; el.querySelectorAll('[data-person]').forEach((x) => x.classList.toggle('an', x === p)); el.querySelector('.am-person-tipp').hidden = P.person !== 'weiß ich noch nicht'; R.ton('klick'); pruef(); sichern(); });
    el.addEventListener('click', (e) => { const b = e.target.closest('.am-wahl [data-s]'); if (!b) return; const z = b.parentElement.dataset.z; P[z] = b.dataset.s; b.parentElement.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('an', x === b)); R.ton('klick'); pruef(); sichern(); });
    await R.warte(el, '[data-w="probe"]');
    // Probe
    const ruf = NOTRUF[Math.floor(Math.random() * NOTRUF.length)];
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Die Probe</span><div class="gz-fall"><span class="sy">🚨</span><p data-vor>' + esc(ruf) + '</p></div>' +
      '<div class="am-plan">' + ['gruen', 'gelb', 'rot'].map((z) => '<div style="--zf:' + ZONEN[z].farbe + '"><small>' + ZONEN[z].t + '</small><b>' + S[P[z]].sy + ' ' + esc(S[P[z]].t) + '</b>' + (z === 'gelb' && P.signal ? '<em>Signal: ' + esc(P.signal) + '</em>' : '') + (z === 'rot' ? '<em>→ ' + esc(P.person) + '</em>' : '') + '</div>').join('') + '</div>' +
      '<h3 class="kt-frage">Stell dir den Notruf vor. Hält dein Plan?</h3><div class="kr-raster am-probe">' + [['ja', '✅', 'Ja'], ['fast', '🔁', 'Fast – ich würde eine Karte tauschen'], ['nein', '❓', 'Nein – ich frag die Lehrperson']].map(([w, sy, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><span class="sy">' + sy + '</span><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Stell dir den Notruf vor. Tipp ehrlich: Hält dein Plan?' });
    const probe = (await R.warte(el2, '.am-probe [data-w]')).w;
    el2.querySelectorAll('.am-probe .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === probe); });
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (probe === 'ja' ? 'gut' : '') + '">' + (probe === 'ja' ? '✓ Dein Plan steht.' : probe === 'fast' ? 'Ein guter Plan wird beim Ausprobieren besser. Du kannst ihn jederzeit ändern – hier im Spiel oder auf dem Blatt.' : 'Das ist ehrlich – und gut. Zeig der Lehrperson dein Blatt. Zusammen findet ihr eine Karte, die hält.') + '</div>';
    el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies die Rückmeldung. Dann tipp „Weiter“.');
    R.ton(probe === 'ja' ? 'melodie2' : 'pling');
    await R.warte(el2, '[data-w="ok"]');
    return { plan: { ...P }, probe, ruf };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const f = (T().finn || {}).erg, n = (T().notruf || {}).erg, p = (T().plan || {}).erg;
    return [
      { t: '🚦 Finn verstanden', ja: !!f && f.ok, x: f ? (f.gut ? 'Signal erkannt' : 'Signal verpasst') + ', bei Gelb: ' + ({ faeuste: 'Skill', diskutieren: 'diskutiert', raus: 'raus' })[f.gelb] + ', reden: ' + ({ sofort: 'sofort', nachher: 'bei Grün', nie: 'nie' })[f.wann] : '' },
      { t: '🃏 Notruf', ja: !!n && n.ok >= 5, x: n ? n.ok + ' von 6 passend, Rot ' + n.rotOk + ' von 3' : '' },
      { t: '📋 Mein Ampelplan', ja: !!p && !!p.plan.person.trim(), x: p ? 'Plan steht, Probe: ' + ({ ja: 'hält', fast: 'fast', nein: 'noch nicht' })[p.probe] : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Mein Ampelplan', titel: 'Zum Schluss', a, fragen: [
      { id: 'schwer', titel: 'Was ist für dich schwerer?', art: 'chips', optionen: [{ w: 'gelb', t: 'bei Gelb reagieren' }, { w: 'gruen', t: 'bei Grün auftanken' }, { w: 'rot', t: 'bei Rot rausgehen' }] },
      { id: 'woche', titel: 'Diese Woche probiere ich meinen Plan …', art: 'chips', optionen: [{ w: 'schule', t: 'in der Schule' }, { w: 'zuhause', t: 'zu Hause' }, { w: 'sport', t: 'beim Sport' }, { w: 'online', t: 'beim Zocken / im Chat' }] },
    ], knopf: 'Mein Ampelplan ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Ampelplan', datei: 'Mein-Ampelplan', qrText: qrText(), text: 'Ausdrucken, zweimal falten – passt in jede Hosentasche.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'schwer', titel: 'Schwerer für mich', wert: ok(a.schwer) ? ({ gelb: 'bei Gelb reagieren', gruen: 'bei Grün auftanken', rot: 'bei Rot rausgehen' })[a.schwer] : '' },
      { id: 'woche', titel: 'Diese Woche probiere ich ihn', wert: ok(a.woche) ? ({ schule: 'in der Schule', zuhause: 'zu Hause', sport: 'beim Sport', online: 'beim Zocken / im Chat' })[a.woche] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Ampelplan', unter: 'REAL TALK #03 · Stunde 5 · Dein Plan', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#3ddc97', a2: '#ff5d73' });
    const P = stand.plan || {}, L0 = 70, B = BLATT_B - 140, top = 240, h = (BLATT_H - top - 200) / 3;
    [['gruen', 'GRÜN · so tanke ich auf', '#3ddc97'], ['gelb', 'GELB · Warnsignal – mein Skill', '#ffd166'], ['rot', 'ROT · raus – zu einem Menschen', '#ff5d73']].forEach(([z, t, f], i) => {
      const y = top + i * h;
      c.fillStyle = f; rund(c, L0, y + 10, B, h - 20, 30); c.fill();
      schrift(c, 26, 1000, 'rgba(16,19,31,.75)'); c.fillText(t, L0 + 34, y + 62);
      const k = S[P[z]];
      schrift(c, 64, 1000, '#10131f'); c.fillText(k ? k.sy + ' ' + k.t : '…', L0 + 34, y + 150);
      schrift(c, 30, 800, '#10131f');
      if (z === 'gelb' && P.signal) umbruch(c, 'Mein Warnsignal: ' + P.signal, L0 + 34, y + 210, B - 68, 36, 2);
      if (z === 'rot') umbruch(c, 'Ich gehe zu: ' + (P.person || '______________'), L0 + 34, y + 210, B - 68, 36, 2);
      if (z === 'gruen') umbruch(c, 'Und: reden, wenn ich wieder ruhig bin.', L0 + 34, y + 210, B - 68, 36, 2);
      if (i < 2) { c.setLineDash([14, 10]); c.strokeStyle = '#8a90a2'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, y + h); c.lineTo(BLATT_B - 30, y + h); c.stroke(); c.setLineDash([]); }
    });
    schrift(c, 18, 800, '#8a90a2'); c.fillText('✂ an den Linien falten', L0, top - 8);
    const { liste } = felder(); let y = BLATT_H - 170;
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 20, 800, '#4a5068'); c.fillText(f.titel + ': ' + f.wert, L0, y); y += 30; });
    schrift(c, 18, 800, '#4a5068'); c.fillText('Wenn es gar nicht mehr geht: ' + HILFE_NUMMERN.filter((x) => x[0] === '116 111' || x[0] === '112').map((x) => x[0]).join(' · '), L0, BLATT_H - 80);
    fuss(c, 'Annexe Junglinster · REAL TALK #03 · Bei Rot wird nicht geredet – erst runter · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const P = stand.plan || {}; const { liste } = felder(); return ['MEIN AMPELPLAN' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Grün: ' + ((S[P.gruen] || {}).t || ''), 'Gelb: ' + ((S[P.gelb] || {}).t || '') + (P.signal ? ' (Signal: ' + P.signal + ')' : ''), 'Rot: ' + ((S[P.rot] || {}).t || '') + ' → ' + (P.person || ''), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const f = (T().finn || {}).erg, n = (T().notruf || {}).erg, p = (T().plan || {}).erg, P = stand.plan || {};
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Finn', f ? (f.gut ? 'Signal genau erkannt' : 'Stopp bei Bild ' + (f.stopp + 1)) + ' · Gelb: ' + ({ faeuste: 'Skill unter dem Tisch', diskutieren: 'diskutieren', raus: 'rausrennen' })[f.gelb] + ' · reden: ' + ({ sofort: 'sofort', nachher: 'bei Grün', nie: 'nie' })[f.wann] : '–'],
      ['Skills-Notruf', n ? n.ok + ' von 6 passend · Rot: ' + n.rotOk + ' von 3' : '–'],
      ['Bei Rot gespielt', n ? n.erg.filter((x) => x.zone === 'rot').map((x) => S[x.karte].t + (x.ok ? ' ✓' : ' ✗')).join(' · ') : '–'],
      ['Ampelplan', P.gruen ? 'Grün: ' + S[P.gruen].t + ' · Gelb: ' + S[P.gelb].t + ' · Rot: ' + S[P.rot].t : '–'],
      ['Bei Rot geht zu', P.person || '–'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: [['Grün:', (S[P.gruen] || {}).t || ''], ['Gelb:', (S[P.gelb] || {}).t || ''], ['Rot:', ((S[P.rot] || {}).t || '') + ' → ' + (P.person || '')], ...liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert])], fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🚦', kicker: 'REAL TALK #03 · Stunde 5 · Dein Plan', titel: 'Dein Ampelplan', text: 'Grün auftanken, Gelb reagieren, Rot raus. Du schaust Finn in Zeitlupe zu, spielst den Skills-Notruf – und baust deinen eigenen Ampelplan aus dem, was bei dir gewirkt hat.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '👟 Ampel-Sneaker verdient' : 'alle drei = Ampel-Sneaker'); } },
      teile: [
        { id: 'finn', t: 'Finn, vier Wochen später', sy: '🎬', x: 'Zeitlupe: Wann merkt er es – und was tut er?', lauf: finn, marke: (e) => (e.ok ? 'verstanden' : 'gespielt') },
        { id: 'notruf', t: 'Der Skills-Notruf', sy: '🃏', x: 'Würfel sagt die Zone. Welche Karte hilft?', lauf: notruf, marke: (e) => e.ok + '/6 passend' },
        { id: 'plan', t: 'Mein Ampelplan', sy: '📋', x: 'Eine Karte je Zone – dann die Probe.', lauf: plan, marke: () => 'Plan steht' },
      ],
      schluss: { sy: '📄', t: 'Mein Ampelplan zum Falten', x: 'Zwei kurze Fragen, dann dein Plan für die Hosentasche.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
