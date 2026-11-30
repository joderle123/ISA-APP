// GRENZE-3 „Bauchgefühl“ – REAL TALK #05, Stunde 3 „Mein Abstand“. Auftrag 29.11.2026.
// Die Stunde: Woran merkst du „zu viel“ – und warum liegt das bei jedem woanders? Chloé lacht, obwohl ihr Bauch sich
// zusammenzieht. Ausmalen, wo sich „zu viel“ meldet. Abstand-Streifen auf dem Boden (F, K, B). Die Grenz-Skala mit den
// Fingern: gleich oder verschieden – und dann die Frage „Ist das okay?“. Das Spiel macht daraus:
//   1 Chloé lacht – außen und innen. Darf es sie stören? Woran hätte man es sehen können?
//   2 Mein Abstand – wo meldet sich „zu viel“ (nur für dich)? Drei Leute kommen auf dich zu: Tipp „Stopp“.
//   3 Die Grenz-Skala – acht Situationen, 0 bis 5 Finger, gleich oder verschieden. Dann: Was hätte man fragen können?
// Fakt: Sorokowska et al. 2017 (Journal of Cross-Cultural Psychology) – fast 9000 Menschen in 42 Ländern: Der Wunsch-
// Abstand zu Fremden liegt je nach Land zwischen etwa 75 cm und 1,40 m; zu nahen Menschen ist er immer kleiner.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'GRENZE-3';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
const CHLOE = { haut: '#f0c9a8', haar: '#6b3a1e', oben: '#2f8f83' };
export const ZEICHEN = [['Schritt zur Seite', true], ['Schultern hoch', true], ['Blick weg', true], ['komisches Lachen', true], ['umarmt zurück', false], ['redet fröhlich weiter', false]];
const SELBST = [['bauch', 'Der Bauch zieht sich zusammen.', true], ['lachen', 'Sie lacht, obwohl nichts lustig ist.', true], ['abend', 'Am Abend ist sie völlig fertig.', true], ['nett', 'Gar nicht – es war ja nett gemeint.', false]];
const ZONEN = [['kopf', 'Kopf'], ['hals', 'Hals'], ['brust', 'Brust/Herz'], ['bauch', 'Bauch'], ['haende', 'Hände'], ['beine', 'Beine']];
export const LEUTE = [{ id: 'F', t: 'ein Fremder', sy: '🧍', npc: [150, 90, 120, 70] }, { id: 'K', t: 'jemand aus der Klasse', sy: '🧑‍🎓', npc: [90, 60, 100, 45] }, { id: 'B', t: 'jemand, den du richtig gern hast', sy: '🫶', npc: [30, 20, 50, 10] }];
export const SKALA = [
  { t: 'Jemand legt dir den Arm um die Schulter.', npc: [5, 1, 3, 2] },
  { t: 'Jemand nimmt dein Ladekabel, ohne zu fragen.', npc: [3, 2, 3, 3] },
  { t: 'Jemand fasst in deine Haare.', npc: [5, 0, 4, 2] },
  { t: 'Jemand erzählt dein Geheimnis weiter.', npc: [5, 5, 4, 5] },
  { t: 'Jemand postet ein Foto von dir.', npc: [4, 1, 5, 2] },
  { t: 'Jemand isst von deinem Teller.', npc: [0, 4, 1, 5] },
  { t: 'Jemand sagt: „Stell dich nicht so an.“', npc: [4, 5, 4, 4] },
  { t: 'Jemand schreibt dir nachts zwanzig Nachrichten.', npc: [3, 5, 1, 4] },
];
export const SAETZE = [['okay', '„Ist das okay?“', 'r'], ['nervt', '„Sag, wenn’s nervt.“', 'a'], ['machen', 'einfach machen', 'g'], ['gesicht', 'aufs Gesicht schauen', 'a']];
const NPC = ['Lea', 'Malik', 'Tom', 'Ben'];
const FRAGEN_GRUPPE = ['Chloé zeigt 5, der Junge 1 – wer hat recht?', 'Woran sieht man es anderen an, wenn es ihnen zu nah ist?', 'Warum ist „Ist das okay?“ manchmal schwer zu fragen?'];

export function grenzeSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };
  const mehrfach = async (el, sel, liste, knopf) => {
    el.querySelector(sel).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el, '[data-w="' + knopf + '"]');
    let richtig = 0, falsch = 0;
    el.querySelectorAll(sel + ' [data-k]').forEach((b) => { const soll = liste[+b.dataset.k][liste[0].length - 1], an = b.classList.contains('an'); b.disabled = true; b.classList.add(an ? (soll ? 'richtig' : 'falsch') : (soll ? 'auch' : 'aus')); if (an && soll) richtig++; if (an && !soll) falsch++; });
    return { richtig, falsch, von: liste.filter((x) => x[x.length - 1]).length };
  };

  // ---------- Teil 1: Chloé lacht ----------
  async function chloe() {
    R.hilfe('Chloé ist neu in der Klasse. Schau erst von außen, dann nach innen. Dann entscheidest du: Darf es sie stören?');
    await R.einmal('innen', { emoji: '🔍', titel: 'Außen und innen', punkte: ['Du siehst, was alle sehen: Chloé lacht.', 'Tipp „Nach innen schauen“ – dann siehst du, was in Chloé passiert.', 'Danach entscheidest du: Darf es Chloé stören, auch wenn es nett gemeint war?'] });
    const el = R.seite('<span class="kr-kicker">Teil 1 · Chloé lacht</span><div class="gz-fall"><span class="sy">🏫</span><p data-vor>Erster Tag in der neuen Klasse. Ein Junge legt Chloé den Arm um die Schulter: „Hey, Neue!“ Nett gemeint.</p></div>' +
      '<div class="gr-chloe"><div class="tk-figur">' + figurSvg(CHLOE, 'froh', { px: 150 }) + '<div class="kr-sprech">Haha … hey!</div></div><div class="gr-innen" hidden><b>Innen</b><p>Ihr Bauch zieht sich zusammen. Sie sagt nichts – sie ist ja neu.</p></div></div>' +
      '<div class="kr-knoepfe gr-schau"><button type="button" class="kr-btn" data-w="innen">🔍 Nach innen schauen</button></div><div class="gr-frage"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Schau dir Chloé an. Dann tipp „Nach innen schauen“.' });
    await R.warte(el, '[data-w="innen"]');
    el.querySelector('.gr-innen').hidden = false; el.querySelector('.gr-schau').remove(); R.ton('klack');
    el.querySelector('.gr-frage').innerHTML = '<h3 class="kt-frage">Der Arm war nett gemeint. Darf es Chloé trotzdem stören?</h3><div class="kr-raster gr-darf"><button type="button" class="kr-wahl" data-w="ja"><b>Ja. Ihr Bauch entscheidet.</b></button><button type="button" class="kr-wahl" data-w="nein"><b>Nein. Nett gemeint ist nett gemeint.</b></button></div>';
    R.aufgabe('Darf es Chloé stören? Tipp deine Antwort.');
    const darf = (await R.warte(el, '.gr-darf [data-w]')).w;
    el.querySelectorAll('.gr-darf .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === darf); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (darf === 'ja' ? 'gut' : 'schlecht') + '">' + (darf === 'ja' ? '✓ ' : '') + 'Nett gemeint heißt nicht: Es darf nicht stören. <b>Ob etwas zu nah ist, spürt nur Chloé.</b> Niemand ist schuld – aber Chloé darf etwas sagen. Und der Junge kann fragen.</div>';
    R.ton(darf === 'ja' ? 'pling' : 'klack');
    await weiter(el, 'Weiter ➜');
    const el2 = R.seite('<span class="kr-kicker">Teil 1 · Woran sieht man es?</span><p class="kr-lead">Chloé lacht. Trotzdem gibt es oft Zeichen für „zu nah“. <b>Welche Zeichen können „zu nah“ bedeuten?</b> Tipp alle an, die passen.</p>' +
      '<div class="kr-chips gr-zeichen">' + ZEICHEN.map(([t], i) => '<button type="button" class="kr-chip" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Tipp alle Zeichen an, die „zu nah“ bedeuten können. Dann tipp „Prüfen“.' });
    const z = await mehrfach(el2, '.gr-zeichen', ZEICHEN, 'check');
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (z.richtig >= 3 && !z.falsch ? 'gut' : '') + '"><b>' + z.richtig + ' von ' + z.von + ' Zeichen gefunden.</b> Schritt zur Seite, Schultern hoch, Blick weg, ein komisches Lachen – das sind oft Zeichen für „zu nah“. Sicher weiß man es nur, wenn man fragt.</div>';
    R.ton(z.richtig >= 3 ? 'pling' : 'klack');
    await weiter(el2, 'Weiter ➜');
    const el3 = R.seite('<span class="kr-kicker">Teil 1 · Chloé am Abend</span><div class="gz-fall"><span class="sy">🌙</span><p data-vor>Am Abend ist Chloé völlig fertig. Sie weiß nicht, warum.</p></div><p class="kr-lead"><b>Woran hätte Chloé selbst ihre Grenze merken können?</b> Tipp alle an, die passen.</p>' +
      '<div class="kr-chips gr-selbst">' + SELBST.map(([, t], i) => '<button type="button" class="kr-chip" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Woran hätte Chloé ihre Grenze merken können? Tipp alle an, die passen. Dann „Prüfen“.' });
    const s = await mehrfach(el3, '.gr-selbst', SELBST, 'check');
    el3.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (s.richtig >= 2 && !s.falsch ? 'gut' : '') + '">Der Bauch, das Lachen ohne Grund, die Erschöpfung danach – <b>der Körper merkt „zu viel“ oft vor dem Kopf.</b> Darum lohnt es sich, das eigene Signal zu kennen. Das machst du gleich.</div>';
    R.ton('melodie2');
    await weiter(el3, 'Weiter ➜');
    return { darf, zeichen: z.richtig, zeichenFalsch: z.falsch, selbst: s.richtig, selbstFalsch: s.falsch };
  }

  // ---------- Teil 2: Mein Abstand ----------
  function koerperSvg() {
    const z = (id, d) => '<path class="gr-z" data-z="' + id + '" d="' + d + '"/>';
    return '<svg class="gr-koerper" viewBox="0 0 200 300" role="img" aria-label="Körper zum Antippen">' +
      z('kopf', 'M100 8a28 30 0 1 1 0 60a28 30 0 1 1 0-60z') + z('hals', 'M88 66h24v16H88z') +
      z('brust', 'M58 84q42-10 84 0l4 58H54z') + z('bauch', 'M54 142h92l-4 52H58z') +
      z('haende', 'M54 88l-22 70-4 44 14 2 8-42 12-40zM146 88l22 70 4 44-14 2-8-42-12-40z') +
      z('beine', 'M60 196h36l-4 96H70zM104 196h36l-10 96h-22z') + '</svg>';
  }
  async function abstand() {
    R.hilfe('Erst tippst du, wo sich „zu viel“ bei dir meldet – das sieht niemand. Dann kommen drei Leute auf dich zu. Tipp „Stopp“, wenn sie stehen bleiben sollen.');
    const el = R.seite('<span class="kr-kicker">Teil 2 · Mein Signal · nur für dich</span><h2 class="kr-h2">Wo meldet sich „zu viel“ bei dir zuerst?</h2>' +
      '<div class="gr-signal">' + koerperSvg() + '<div><p class="kr-lead">Tipp die Stelle an. Du kannst auch zwei antippen.</p><p class="gr-gewaehlt kr-leise">Noch nichts angetippt.</p><p class="kr-leise">🔒 Nur für dich. Das kommt nicht aufs Blatt und nicht zur Lehrperson.</p></div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Tipp am Körper an, wo sich „zu viel“ bei dir zuerst meldet. Dann tipp „Weiter“. Nur für dich.' });
    const an = new Set();
    el.querySelector('.gr-koerper').addEventListener('click', (e) => { const p = e.target.closest('[data-z]'); if (!p) return; const id = p.dataset.z; if (an.has(id)) an.delete(id); else { if (an.size >= 2) { R.meldung('Höchstens zwei Stellen.'); return; } an.add(id); } p.classList.toggle('an', an.has(id)); R.ton('klick'); el.querySelector('.gr-gewaehlt').textContent = an.size ? 'Dein Signal: ' + [...an].map((x) => ZONEN.find((q) => q[0] === x)[1]).join(' und ') : 'Noch nichts angetippt.'; });
    await R.warte(el, '[data-w="ok"]');
    stand.signalZonen = [...an];
    await R.einmal('stopp', { emoji: '✋', titel: 'Wie nah darf jemand kommen?', punkte: ['Du stehst unten. Gleich kommt jemand von oben langsam auf dich zu.', 'Tipp „Stopp“, sobald die Person stehen bleiben soll.', 'Drei Durchgänge: ein Fremder, jemand aus der Klasse, jemand, den du richtig gern hast.', 'Es gibt kein Richtig und kein Falsch.'] });
    const cm = {};
    for (const p of LEUTE) {
      const el2 = R.seite('<span class="kr-kicker">Teil 2 · Mein Abstand · ' + (Object.keys(cm).length + 1) + ' von 3</span><h3 class="kt-frage">' + p.sy + ' ' + esc(p.t[0].toUpperCase() + p.t.slice(1)) + ' kommt auf dich zu.</h3>' +
        '<div class="gr-bahn"><div class="gr-spur"><div class="gr-skala">' + [300, 200, 100, 0].map((v) => '<span style="bottom:' + (v / 300 * 100) + '%">' + (v ? (v / 100) + ' m' : '') + '</span>').join('') + '</div><div class="gr-person" style="bottom:100%">' + p.sy + '</div></div><div class="gr-ich">🙂<small>du</small></div><div class="gr-cm">3,00 m</div></div>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt gr-stopp" data-w="stopp">✋ Stopp – hier!</button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Die Person kommt näher. Tipp „Stopp“, wenn sie stehen bleiben soll.' });
      let pos = 300, gestoppt = false;
      const fig = el2.querySelector('.gr-person'), anz = el2.querySelector('.gr-cm');
      const dauer = 9000 * schnell(), t0 = performance.now();
      await new Promise((ok) => {
        const tick = () => { if (gestoppt || !el2.isConnected) return ok(); pos = Math.max(0, 300 - (performance.now() - t0) / dauer * 300); fig.style.bottom = (pos / 300 * 100) + '%'; anz.textContent = (pos / 100).toFixed(2).replace('.', ',') + ' m'; if (pos <= 0) { gestoppt = true; return ok(); } requestAnimationFrame(tick); };
        el2.querySelector('[data-w="stopp"]').addEventListener('click', () => { gestoppt = true; R.ton('klack'); R.vib(30); ok(); }, { once: true });
        requestAnimationFrame(tick);
      });
      cm[p.id] = Math.round(pos / 5) * 5;
      el2.querySelector('[data-w="stopp"]').disabled = true;
      el2.querySelector('.gr-cm').textContent = (cm[p.id] / 100).toFixed(2).replace('.', ',') + ' m';
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">' + (cm[p.id] <= 0 ? 'Ganz nah – bis zu dir. Für manche ist das bei dieser Person okay.' : 'Hier bleibt ' + esc(p.t) + ' stehen: <b>' + (cm[p.id] / 100).toFixed(2).replace('.', ',') + ' m</b>.') + '</div>';
      await weiter(el2, Object.keys(cm).length < 3 ? 'Nächste Person ➜' : 'Vergleichen ➜');
    }
    const max = 300;
    const el3 = R.seite('<span class="kr-kicker">Teil 2 · Abstände vergleichen</span><h2 class="kr-h2">So weit weg sollen die Leute stehen bleiben</h2>' +
      '<div class="gr-vgl">' + LEUTE.map((p) => '<div class="gr-zeile"><b>' + p.sy + ' ' + esc(p.t) + '</b><div class="gr-linie">' + NPC.map((n, j) => '<span class="gr-m" style="left:' + (p.npc[j] / max * 100) + '%" title="' + n + '">' + n[0] + '</span>').join('') + '<span class="gr-m du" style="left:' + (cm[p.id] / max * 100) + '%">du</span></div></div>').join('') + '<div class="gr-achse"><span>0</span><span>1 m</span><span>2 m</span><span>3 m</span></div></div>' +
      '<p class="kr-lead">Die Punkte liegen verstreut. <b>Jeder hat einen anderen Abstand – und das ist kein Fehler.</b> Bei Menschen, die man gern hat, ist er bei fast allen kleiner.</p>' +
      R.fakt('In einer Studie mit fast 9000 Menschen aus 42 Ländern lag der Wunsch-Abstand zu Fremden je nach Land zwischen etwa 75 cm und 1,40 m. Zu Bekannten und zu nahen Menschen wollten alle weniger Abstand.', 'Sorokowska et al., 2017, Journal of Cross-Cultural Psychology') +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Vergleich deinen Abstand mit den anderen. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el3, '[data-w="ok"]');
    return { cm, signal: stand.signalZonen.length > 0 };
  }

  // ---------- Teil 3: Die Grenz-Skala ----------
  async function skala() {
    R.hilfe('Acht Situationen. Tipp jedes Mal 0 bis 5: Wie sehr würde dich das stören? Dann siehst du die anderen.');
    await R.einmal('skala', { emoji: '🖐', titel: 'Die Grenz-Skala', punkte: ['Acht Situationen. Tipp eine Zahl: Wie sehr würde dich das stören? 0 = gar nicht, 5 = sehr.', 'Dann siehst du, was Lea, Malik, Tom und Ben getippt haben.', 'Liegen die Zahlen 3 oder mehr auseinander, kommt die Karte auf „verschieden“. Sonst auf „gleich“.', 'Niemand muss sagen, ob ihm das schon passiert ist.'] });
    const erg = [];
    for (const k of SKALA) {
      const st = { gleich: erg.filter((e) => !e.versch).length, versch: erg.filter((e) => e.versch).length };
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 3 · Die Grenz-Skala · ' + (erg.length + 1) + ' von 8</span><span class="qz-punkte">🟰 gleich: ' + st.gleich + ' · ↔️ verschieden: ' + st.versch + '</span></div>' +
        '<div class="gr-karte"><p>' + esc(k.t) + '</p></div><h3 class="kt-frage">Wie sehr würde dich das stören?</h3>' +
        '<div class="gr-finger">' + [0, 1, 2, 3, 4, 5].map((n) => '<button type="button" class="kr-wahl" data-w="' + n + '"><b>' + n + '</b><small>' + (n === 0 ? 'gar nicht' : n === 5 ? 'sehr' : '') + '</small></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies die Situation. Tipp eine Zahl von 0 bis 5: Wie sehr würde dich das stören?' });
      const n = +(await R.warte(el, '.gr-finger [data-w]')).w;
      el.querySelectorAll('.gr-finger .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', +b.dataset.w === n); });
      const alle = [...k.npc, n], sp = Math.max(...alle) - Math.min(...alle), versch = sp >= 3;
      el.querySelector('.tk-rueck').innerHTML = '<div class="gr-hand">' + NPC.map((p, j) => '<div><small>' + p + '</small><b>' + k.npc[j] + '</b></div>').join('') + '<div class="ich"><small>du</small><b>' + n + '</b></div></div>' +
        '<div class="gr-stapel ' + (versch ? 'versch' : 'gleich') + '">' + (versch ? '↔️ <b>verschieden</b> – die Zahlen liegen ' + sp + ' auseinander.' : '🟰 <b>gleich</b> – die Zahlen liegen nah beieinander.') + '</div>';
      R.ton(versch ? 'klack' : 'klick');
      await weiter(el, erg.length < 7 ? 'Nächste Karte ➜' : 'Auswerten ➜', 'Schau, wo die Karte landet. Dann tipp „' + (erg.length < 7 ? 'Nächste Karte' : 'Auswerten') + '“.');
      erg.push({ t: k.t, n, sp, versch });
    }
    const versch = erg.filter((e) => e.versch);
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Wer hat recht?</span><div class="gr-stapel-paar"><div class="gleich"><b>' + (8 - versch.length) + '</b><small>🟰 gleich</small></div><div class="versch"><b>' + versch.length + '</b><small>↔️ verschieden</small></div></div>' +
      '<div class="gz-fall"><span class="sy">🖐</span><p data-vor>Beim Arm um die Schulter zeigt Chloé 5 Finger. Der Junge zeigt 1.</p></div><h3 class="kt-frage">Wer hat recht?</h3>' +
      '<div class="kr-raster gr-recht"><button type="button" class="kr-wahl" data-w="chloe"><b>Chloé</b></button><button type="button" class="kr-wahl" data-w="junge"><b>Der Junge</b></button><button type="button" class="kr-wahl" data-w="beide"><b>Beide. Jede Grenze zählt.</b></button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Chloé zeigt 5, der Junge 1. Wer hat recht? Tipp deine Antwort.' });
    const recht = (await R.warte(el2, '.gr-recht [data-w]')).w;
    el2.querySelectorAll('.gr-recht .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'beide' ? 'richtig' : b.dataset.w === recht ? 'falsch' : 'aus'); });
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (recht === 'beide' ? 'gut' : '') + '">' + (recht === 'beide' ? '✓ ' : '') + 'Beide haben recht – <b>für sich</b>. Für den Jungen ist der Arm okay. Für Chloé nicht. Weil man es von außen nicht weiß, hilft nur eins: <b>fragen.</b></div>';
    R.ton(recht === 'beide' ? 'pling' : 'klack');
    await weiter(el2, 'Was hätte man fragen können? ➜');
    await R.einmal('satz', { emoji: '💬', titel: 'Was hätte man tun können?', punkte: ['Jetzt kommen drei Karten vom Stapel „verschieden“.', 'Leg zu jeder eine Satz-Karte: Was hätte die andere Person tun können?'] });
    const drei = (versch.length >= 3 ? versch : [...versch, ...erg.filter((e) => !e.versch)]).slice(0, 3);
    const satz = [];
    for (const k of drei) {
      const el3 = R.seite('<span class="kr-kicker">Teil 3 · Was hätte die Person tun können? · ' + (satz.length + 1) + ' von 3</span><div class="gr-karte"><p>' + esc(k.t) + '</p></div>' +
        '<div class="kr-raster gr-satz">' + SAETZE.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Was hätte die andere Person tun können? Tipp eine Satz-Karte.' });
      const w = (await R.warte(el3, '.gr-satz [data-w]')).w, art = SAETZE.find((x) => x[0] === w)[2];
      el3.querySelectorAll('.gr-satz .kr-wahl').forEach((b) => { const a = SAETZE.find((x) => x[0] === b.dataset.w)[2]; b.disabled = true; b.classList.add(a === 'r' ? 'richtig' : b.dataset.w === w ? (a === 'g' ? 'falsch' : 'auch') : 'aus'); });
      el3.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (art === 'g' ? 'schlecht' : 'gut') + '">' + ({ okay: '✓ Vorher fragen – dann muss niemand raten.', nervt: 'Geht – aber dann muss die andere Person sich trauen, etwas zu sagen. Das schaffen nicht alle. Vorher fragen ist leichter.', machen: '✗ Bei dieser Karte liegen die Zahlen weit auseinander. „Einfach machen“ trifft fast sicher jemanden, für den es zu viel ist.', gesicht: (/Nachricht|Chat|schreibt|postet|Foto|Story/.test(k.t) ? 'Bei Nachrichten sieht man kein Gesicht. Sicherer ist: „Ist das okay?“' : 'Hilft – aber am Gesicht sieht man es nicht immer. Chloé hat auch gelacht. Sicherer ist: „Ist das okay?“') })[w] + '</div>';
      R.ton(art === 'r' ? 'pling' : art === 'g' ? 'falsch' : 'klick');
      await weiter(el3, satz.length < 2 ? 'Nächste Karte ➜' : 'Weiter ➜');
      satz.push(w);
    }
    return { versch: versch.length, recht, okay: satz.filter((w) => w === 'okay').length, machen: satz.filter((w) => w === 'machen').length, werte: erg.map((e) => e.n) };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const c = (T().chloe || {}).erg, a = (T().abstand || {}).erg, s = (T().skala || {}).erg;
    return [
      { t: '🧭 Signal gelesen', ja: !!c && c.darf === 'ja' && c.zeichen >= 3 && c.zeichenFalsch === 0, x: c ? c.zeichen + ' von 4 Zeichen bei Chloé' : '' },
      { t: '📏 Abstand gemessen', ja: !!a && Object.keys(a.cm || {}).length === 3, x: a ? 'F ' + a.cm.F + ' cm · K ' + a.cm.K + ' cm · B ' + a.cm.B + ' cm' : '' },
      { t: '❓ Erst fragen', ja: !!s && s.recht === 'beide' && s.okay >= 2 && !s.machen, x: s ? s.okay + '× „Ist das okay?“' : '' },
    ];
  }
  const SIGNALE = ['Knoten im Bauch', 'Herz klopft', 'Kiefer fest', 'Schritt zurück', 'werde still', 'lache komisch', 'werde laut', 'will weg'];
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Bauchgefühl', titel: 'Zum Schluss', a, fragen: [
      { id: 'signal', titel: 'Woran merkt dein Körper „zu viel“?', art: 'chips', optionen: SIGNALE.map((t) => ({ w: t, t })), privat: true },
      { id: 'sagen', titel: 'Sagst du es, wenn dir etwas zu nah ist?', art: 'chips', optionen: [{ w: 'meistens', t: 'meistens' }, { w: 'manchmal', t: 'manchmal' }, { w: 'fastnie', t: 'fast nie' }], privat: true },
      { id: 'frage', titel: 'Welchen Satz würdest du am ehesten benutzen?', art: 'chips', optionen: [{ w: 'okay', t: '„Ist das okay?“' }, { w: 'nervt', t: '„Sag, wenn’s nervt.“' }, { w: 'gesicht', t: 'aufs Gesicht schauen' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Bauchgefühl', datei: 'Bauchgefuehl', qrText: qrText(), text: 'Dein Abstand, dein Signal – und die Frage, die hilft.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'signal', titel: 'Mein Signal für „zu viel“', wert: ok(a.signal) ? a.signal : '' },
      { id: 'sagen', titel: 'Ich sage es', wert: ok(a.sagen) ? ({ meistens: 'meistens', manchmal: 'manchmal', fastnie: 'fast nie' })[a.sagen] : '' },
      { id: 'frage', titel: 'Mein Satz', wert: ok(a.frage) ? ({ okay: '„Ist das okay?“', nervt: '„Sag, wenn’s nervt.“', gesicht: 'aufs Gesicht schauen' })[a.frage] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Bauchgefühl', unter: 'REAL TALK #05 · Stunde 3 · Mein Abstand', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#5fd3a0', a2: '#7cc7ff' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    const a = (T().abstand || {}).erg;
    // Ringe: mein Abstand
    const mx = L0 + 230, my = y + 230, rmax = 210;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('MEIN ABSTAND', L0, y);
    [['F', 'ein Fremder', '#7cc7ff'], ['K', 'aus der Klasse', '#ffd166'], ['B', 'jemand, den ich gern habe', '#ff8a8a']].forEach(([id, t, f], i) => {
      const cm = a && a.cm ? a.cm[id] : [150, 90, 30][i]; const r = 26 + Math.min(300, cm) / 300 * (rmax - 26);
      c.strokeStyle = f; c.lineWidth = 8; c.setLineDash(a ? [] : [10, 10]); c.beginPath(); c.arc(mx, my, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      schrift(c, 22, 900, '#1d2233'); c.fillText(id, mx + r * 0.71 - 8, my - r * 0.71 + 8);
      schrift(c, 22, 800, '#1d2233'); c.fillText(id + ' = ' + t + (a ? ': ' + (cm / 100).toFixed(2).replace('.', ',') + ' m' : ''), L0 + 490, y + 70 + i * 54);
    });
    c.fillStyle = '#1d2233'; c.beginPath(); c.arc(mx, my, 22, 0, Math.PI * 2); c.fill(); schrift(c, 16, 900, '#fff'); c.fillText('ICH', mx - 15, my + 6);
    schrift(c, 20, 700, '#4a5068'); umbruch(c, 'Bei jedem liegen die Ringe woanders. Das ist kein Fehler. Jede Grenze zählt.', L0 + 490, y + 270, B - 490, 28, 3);
    y += 490;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 170, 24); c.fill();
    schrift(c, 21, 900, '#7dffb0'); c.fillText('VON AUSSEN WEISS MAN ES NICHT. DARUM:', L0 + 28, y + 50);
    schrift(c, 58, 1000, '#ffffff'); c.fillText('„Ist das okay?“', L0 + 28, y + 128);
    y += 220;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    y = Math.max(y, BLATT_H - 330);
    c.fillStyle = '#e8f7ef'; rund(c, L0, y, B, 130, 20); c.fill();
    schrift(c, 19, 900, '#1d6b4a'); c.fillText('WENN JEMAND DEINE GRENZE IMMER WIEDER ÜBERSCHREITET', L0 + 24, y + 40);
    schrift(c, 21, 700, '#1d2233'); umbruch(c, 'Sag es einer Person, der du vertraust. Oder ruf an: Kinder- und Jugendtelefon 116 111 – kostenlos und anonym.', L0 + 24, y + 76, B - 48, 28, 2);
    fuss(c, 'Annexe Junglinster · REAL TALK #05 · Grenzen spüren · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); const a = (T().abstand || {}).erg; return ['BAUCHGEFÜHL' + (R.spielerName ? ' · ' + R.spielerName : ''), a ? 'Mein Abstand: Fremder ' + a.cm.F + ' cm · Klasse ' + a.cm.K + ' cm · gern ' + a.cm.B + ' cm' : '', 'Grenzen liegen bei jedem woanders. „Ist das okay?“', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert), 'Hilfe: 116 111'].filter(Boolean).join('\n').slice(0, 1200); }
  function eintragSichern() {
    const ch = (T().chloe || {}).erg, a = (T().abstand || {}).erg, s = (T().skala || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Chloé: darf es stören?', ch ? (ch.darf === 'ja' ? 'Ja' : 'Nein') + ' · ' + ch.zeichen + ' von 4 Zeichen' + (ch.zeichenFalsch ? ', ' + ch.zeichenFalsch + ' falsch' : '') : '–'],
      ['Eigene Grenze merken', ch ? ch.selbst + ' von 3 Signale erkannt' : '–'],
      ['Abstand (F/K/B)', a ? a.cm.F + ' / ' + a.cm.K + ' / ' + a.cm.B + ' cm' : '–'],
      ['Grenz-Skala', s ? s.versch + ' von 8 Karten „verschieden“ · „wer hat recht?“ ' + ({ beide: 'Beide', chloe: 'Chloé', junge: 'der Junge' })[s.recht] : '–'],
      ['Satz-Karten', s ? s.okay + '× „Ist das okay?“' + (s.machen ? ' · ' + s.machen + '× „einfach machen“' : '') : '–'],
      ['Mein Satz', ((liste.find((x) => x.id === 'frage') || {}).zeigen && liste.find((x) => x.id === 'frage').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🧭', kicker: 'REAL TALK #05 · Stunde 3 · Woran merkst du „zu viel“?', titel: 'Bauchgefühl', text: 'Chloé lacht – und ihr Bauch sagt etwas anderes. Du findest dein Signal, misst deinen Abstand und siehst auf der Grenz-Skala: Grenzen liegen bei jedem woanders.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🧭 Spur „Kompass“ verdient' : 'alle drei = Spur „Kompass“'); } },
      teile: [
        { id: 'chloe', t: 'Chloé lacht', sy: '😅', x: 'Außen und innen – darf es sie stören?', lauf: chloe, marke: (e) => e.zeichen + '/4' },
        { id: 'abstand', t: 'Mein Abstand', sy: '📏', x: 'Dein Signal. Drei Leute kommen auf dich zu.', lauf: abstand, marke: (e) => e.cm.F + ' cm' },
        { id: 'skala', t: 'Die Grenz-Skala', sy: '🖐', x: 'Acht Situationen: gleich oder verschieden?', lauf: skala, marke: (e) => e.versch + '× ↔️' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
