// ENDE-4 „Stärken-Post zum Abschied“ – REAL TALK #08, Stunde 4 „Letzte Stunde“. Auftrag 29.11.2026.
// Die Stunde: Wie geht ein guter Abschied? Chloé an der Tür (in der Grundschule ist sie einfach weggeblieben und hat sich
// den ganzen Sommer gefragt, was die anderen gesagt hätten). Der Kloß im Hals ist ein Kompliment. Postkarte an mich für
// den Herbst. Die Stärken-Post. Mein Netz. Der letzte Kreis: 5-4-3-2-1 und „Ich nehme mit …“. Das Spiel macht daraus:
//   1 Chloé an der Tür – ihre Hand liegt auf der Klinke. Was sagst du ihr? Holst du sie zurück?
//   2 Die Stärken-Post – Musik, Stopp, ein Stuhl: Schreib jeder Person eine Stärke, die wirklich passt. Dann liest du deine.
//   3 Mein Netz und der letzte Kreis – wer ist nach dem Kurs für dich da? Dann 5-4-3-2-1 und „Ich nehme mit …“.
// Fakt: Zhao & Epley 2021 (Psychological Science) – wer ein Kompliment macht, unterschätzt, wie sehr es den anderen freut.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'ENDE-4';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
const CHLOE = { haut: '#f0c9a8', haar: '#6b3a1e', oben: '#2f8f83' };
export const TUER = [
  { w: 'bleib', t: '„Hey Chloé – bleib. Ohne dich ist es nicht dasselbe.“', r: 'r' },
  { w: 'kloss', t: '„Ich hab auch einen Kloß im Hals. Komm, wir gehen zusammen rein.“', r: 'r' },
  { w: 'egal', t: 'nichts sagen – ist ja ihre Sache', r: 'g' },
  { w: 'lach', t: '„Stell dich nicht so an, ist doch nur die letzte Stunde.“', r: 'g' },
];
// „hört zu“ → „Du hörst zu“: aus der Er-Form die Du-Form machen.
const DU = { ist: 'bist', hat: 'hast', kann: 'kannst', hilft: 'hilfst', gibt: 'gibst', hält: 'hältst', weiß: 'weißt' };
// Feste Du-Formen der Stärken (so lassen sie sich auch übersetzen); sonst wird die Form gebildet.
const DU_FORM = { 'hört zu': 'hörst zu', 'ist ehrlich': 'bist ehrlich', 'bringt andere zum Lachen': 'bringst andere zum Lachen', 'gibt nicht auf': 'gibst nicht auf', 'ist mutig': 'bist mutig', 'hilft': 'hilfst', 'bleibt ruhig': 'bleibst ruhig', 'hat gute Ideen': 'hast gute Ideen', 'ist fair': 'bist fair', 'traut sich was': 'traust dich was', 'kann sich entschuldigen': 'kannst dich entschuldigen', 'ist da, wenn es brennt': 'bist da, wenn es brennt', 'sagt, was los ist': 'sagst, was los ist', 'macht mit': 'machst mit', 'ist geduldig': 'bist geduldig' };
export function duForm(s) {
  if (Object.prototype.hasOwnProperty.call(DU_FORM, s)) return DU_FORM[s];
  const m = String(s).match(/^(\S+?)(,?)(\s.*)?$/); if (!m) return s;
  const v = m[1], v2 = DU[v] || (/t$/.test(v) ? v.replace(/t$/, 'st') : v);
  return v2 + m[2] + (m[3] || '').replace(/(^|\s)sich(?=\s|$)/g, '$1dich');
}
export const STAERKEN = ['hört zu', 'ist ehrlich', 'bringt andere zum Lachen', 'gibt nicht auf', 'ist mutig', 'hilft', 'bleibt ruhig', 'hat gute Ideen', 'ist fair', 'traut sich was', 'kann sich entschuldigen', 'ist da, wenn es brennt', 'sagt, was los ist', 'macht mit', 'ist geduldig'];
export const STUEHLE = [
  { n: 'Lea', x: 'Hat bei der Grenz-Skala als Erste gesagt: „Für mich ist das eine 5.“', passt: ['traut sich was', 'sagt, was los ist', 'ist ehrlich', 'ist mutig'] },
  { n: 'Malik', x: 'Hat beim Plakat-Streit gefragt: „Was ist dir daran wichtig?“', passt: ['hört zu', 'ist fair', 'hat gute Ideen', 'bleibt ruhig'] },
  { n: 'Tom', x: 'War im Herbst oft still. Im Frühling hat er Ben geholfen, als der allein war.', passt: ['hilft', 'ist da, wenn es brennt', 'gibt nicht auf', 'ist mutig'] },
  { n: 'Ben', x: 'Hat nach dem Clip von Lea gesagt: „Das war mies von mir. Sorry.“', passt: ['kann sich entschuldigen', 'ist ehrlich', 'ist mutig'] },
  { n: 'Chloé', x: 'Ist heute geblieben, obwohl sie fast umgedreht wäre.', passt: ['ist mutig', 'traut sich was', 'gibt nicht auf', 'macht mit'] },
];
const NETZ = [['freund', '👫', 'ein Freund oder eine Freundin'], ['klasse', '🧑‍🏫', 'meine Klassenleitung'], ['sepas', '🫶', 'Herr Kuedes (SePAS)'], ['verein', '⚽', 'jemand aus Sport oder Verein'], ['telefon', '📞', 'Kinder- und Jugendtelefon 116 111'], ['bee', '💻', 'BEE SECURE Helpline 8002 1234']];
const RINGE = [['nah', 'ganz nah'], ['mitte', 'nah'], ['profi', 'Profis']];
const SINNE = [['👀', 'fünf Dinge, die du siehst'], ['✋', 'vier Dinge, die du spürst'], ['👂', 'drei Dinge, die du hörst'], ['👃', 'zwei Dinge, die du riechst'], ['👅', 'eins, das du schmeckst']];
const MIT = [['eule', '… die Eule: „Was ist dir daran wichtig?“'], ['atem', '… 4 ein, 8 aus'], ['nein', '… dass Nein ein ganzer Satz ist'], ['gruppe', '… dass ich nicht allein bin'], ['ich', '… dass ich mehr kann, als ich dachte']];
// Schlusssatz in der Du-Form (die Karten oben sprechen in der Ich-Form)
const MIT_DU = { eule: 'Du nimmst die Eule mit: „Was ist dir daran wichtig?“', atem: 'Du nimmst „4 ein, 8 aus“ mit.', nein: 'Du nimmst mit, dass Nein ein ganzer Satz ist.', gruppe: 'Du nimmst mit, dass du nicht allein bist.', ich: 'Du nimmst mit, dass du mehr kannst, als du dachtest.' };
const FRAGEN_GRUPPE = ['Wie verabschiedet ihr euch meistens – richtig, kurz oder gar nicht?', 'Welche Stärke auf deinem Blatt hat dich überrascht?', 'An wen wendet ihr euch, wenn der Kurs vorbei ist?'];

export function endeSpiel({ R, stand, sichern, fertig, andere }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const gespielt = (code) => { try { return andere ? andere(code) : null; } catch (e) { return null; } };
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Chloé an der Tür ----------
  async function tuer() {
    R.hilfe('Letzte Stunde vor den Ferien. Chloé steht vor der Tür und will umdrehen. Was sagst du ihr?');
    const el = R.seite('<span class="kr-kicker">Teil 1 · Chloé an der Tür</span><div class="gz-fall"><span class="sy">🚪</span><p data-vor>Letzte Stunde vor den Ferien. Chloé steht vor der Tür und überlegt umzudrehen. Am letzten Tag in der Grundschule hat sie Bauchweh gesagt und ist zu Hause geblieben. Kein Tschüss. Den ganzen Sommer hat sie sich gefragt, was die anderen gesagt hätten.</p></div>' +
      '<div class="en-tuer"><div class="tk-figur">' + figurSvg(CHLOE, 'unruhig', { px: 140 }) + '<div class="kr-sprech">Ich hasse Abschiede …</div></div><div class="en-klinke">🚪<small>Ihre Hand liegt auf der Klinke.</small></div></div>' +
      '<h3 class="kt-frage">Du kommst gerade den Gang entlang. Was sagst du?</h3><div class="kr-raster en-wahl">' + TUER.map((o) => '<button type="button" class="kr-wahl" data-w="' + o.w + '"><b>' + esc(o.t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Chloé will umdrehen. Was sagst du ihr? Tipp eine Antwort.' });
    const w = (await R.warte(el, '.en-wahl [data-w]')).w, o = TUER.find((x) => x.w === w);
    el.querySelectorAll('.en-wahl .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
    const geholt = o.r === 'r';
    el.querySelector('.en-tuer').innerHTML = '<div class="tk-figur">' + figurSvg(CHLOE, geholt ? 'froh' : 'traurig', { px: 140 }) + '<div class="kr-sprech">' + (geholt ? 'Okay … ich komm mit.' : w === 'lach' ? '… Tschüss.' : '…') + '</div></div>';
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (geholt ? 'gut' : 'schlecht') + '">' + (geholt ? '✓ <b>Chloé kommt mit rein.</b> Drinnen sagt Lea: „Gut, dass du da bist.“ Chloé hat einen Kloß im Hals – und lächelt.' : '<b>Chloé dreht um.</b> Wieder kein Tschüss. Wieder ein Sommer mit der Frage, was die anderen gesagt hätten.') + '</div>' +
      '<div class="en-kloss"><b>Der Kloß im Hals ist ein Kompliment.</b> Wäre dir die Gruppe egal, wäre dir der Abschied auch egal.</div>';
    R.ton(geholt ? 'melodie2' : 'falsch');
    let zweiter = null;
    if (!geholt) {
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="zurueck">↺ Nochmal – Chloé ist noch im Gang</button>';
      R.aufgabe('Du kannst es nochmal versuchen. Tipp „Nochmal“.');
      await R.warte(el, '[data-w="zurueck"]');
      el.querySelectorAll('.en-wahl .kr-wahl').forEach((b) => { const r = TUER.find((x) => x.w === b.dataset.w).r; b.disabled = r !== 'r'; b.classList.remove('gewaehlt'); });
      el.querySelector('.tk-knoepfe').innerHTML = ''; R.aufgabe('Was sagst du Chloé diesmal?');
      zweiter = (await R.warte(el, '.en-wahl [data-w]')).w;
      el.querySelectorAll('.en-wahl .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === zweiter); });
      el.querySelector('.en-tuer').innerHTML = '<div class="tk-figur">' + figurSvg(CHLOE, 'froh', { px: 140 }) + '<div class="kr-sprech">Okay … ich komm mit.</div></div>';
      el.querySelector('.tk-rueck .kr-hinweis').outerHTML = '<div class="kr-hinweis gut">✓ Diesmal kommt Chloé mit rein. Manchmal braucht es nur einen Satz.</div>';
      R.ton('melodie2');
    }
    await weiter(el, 'Weiter ➜');
    return { erst: w, geholt, zweiter };
  }

  // ---------- Teil 2: Die Stärken-Post ----------
  async function post() {
    R.hilfe('Musik läuft. Bei Stopp stehst du an einem Stuhl. Lies, was die Person dieses Jahr gemacht hat, und schreib ihr eine Stärke, die wirklich passt.');
    await R.einmal('post', { emoji: '💌', titel: 'Die Stärken-Post', punkte: ['An jedem Stuhl hängt ein Blatt mit einem Namen.', 'Die Musik läuft. Bei Stopp stehst du an einem Stuhl.', 'Du liest, was die Person dieses Jahr gemacht hat – und schreibst ihr eine Stärke, die wirklich passt.', 'Nur Stärken. Keine Witze, keine Spitznamen.'] });
    const erg = [];
    for (const p of STUEHLE) {
      const el = R.seite('<span class="kr-kicker">Teil 2 · Die Stärken-Post · ' + (erg.length + 1) + ' von 5</span><div class="en-musik"><span>🎵</span><b class="en-mstat">Musik läuft …</b></div><div class="en-stuhl" hidden><div class="en-blatt"><small>Das Blatt an diesem Stuhl</small><b>' + esc(p.n) + '</b><p>' + esc(p.x) + '</p></div>' +
        '<h3 class="kt-frage">Welche Stärke schreibst du ' + esc(p.n) + '?</h3><div class="kr-chips en-staerken">' + STAERKEN.map((s) => '<button type="button" class="kr-chip" data-s="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Die Musik läuft. Warte auf „Stopp“.' });
      R.ton('melodie2');
      await R.pause(1600 * schnell() + 100);
      el.querySelector('.en-mstat').textContent = 'STOPP! Du stehst an ' + p.n + 's Stuhl.';
      el.querySelector('.en-musik').classList.add('stopp');
      el.querySelector('.en-stuhl').hidden = false; R.ton('klack');
      R.aufgabe('Lies, was ' + p.n + ' dieses Jahr gemacht hat. Tipp eine Stärke, die wirklich passt.');
      const s = (await R.warte(el, '.en-staerken [data-s]')).knopf.dataset.s;
      const passt = p.passt.includes(s);
      el.querySelectorAll('.en-staerken .kr-chip').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.s === s ? (passt ? 'richtig' : 'auch') : p.passt.includes(b.dataset.s) ? 'aus' : 'aus'); });
      el.querySelector('.en-blatt').insertAdjacentHTML('beforeend', '<div class="en-zettel">✍️ „Du ' + esc(duForm(s)) + '.“</div>');
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (passt ? 'gut' : '') + '">' + (passt ? '✓ Passt genau zu dem, was ' + esc(p.n) + ' gemacht hat.' : 'Das ist eine Stärke – aber passt sie zu dem, was ' + esc(p.n) + ' gemacht hat? Noch genauer wäre: „' + esc(p.passt[0]) + '“.') + '</div>';
      R.ton(passt ? 'pling' : 'klick');
      await weiter(el, erg.length < 4 ? 'Musik an ➜' : 'Dein Blatt lesen ➜');
      erg.push({ n: p.n, s, passt });
    }
    // Das eigene Blatt – aus dem, was im Spiel wirklich passiert ist
    const quellen = [['STOPP-4', 'traut sich was', 'Ben'], ['EULE-1', 'ist fair', 'Malik'], ['BUEHNE-3', 'ist da, wenn es brennt', 'Lea'], ['KOERPER-1', 'hört zu', 'Tom'], ['ICH-2', 'sagt, was los ist', 'Chloé'], ['ATEM-48', 'bleibt ruhig', 'Malik'], ['NEU-4', 'ist mutig', 'Lea'], ['STARK-24', 'hat gute Ideen', 'Tom']];
    const TITEL = { 'STOPP-4': 'Nein ist ein Satz', 'EULE-1': 'Hai oder Eule', 'BUEHNE-3': 'Keine Bühne', 'KOERPER-1': 'Ohne Worte', 'ICH-2': 'Die Wort-Schere', 'ATEM-48': 'Vier ein, acht aus', 'NEU-4': 'Neuer Satz, neuer Tag', 'STARK-24': 'Was nicht drinsteht' };
    const meine = quellen.filter(([c]) => gespielt(c)).slice(0, 4).map(([c, s, n]) => [n, s, 'geübt in „' + TITEL[c] + '“']);
    const zahl = quellen.filter(([c]) => gespielt(c)).length;
    if ((T().tuer || {}).erg && T().tuer.erg.geholt) meine.unshift(['Chloé', 'ist da, wenn es brennt', 'heute: du hast für Chloé Hilfe geholt']);
    if (meine.length < 4) [['Lea', 'macht mit', 'zum Ausprobieren'], ['Ben', 'gibt nicht auf', 'zum Ausprobieren'], ['Tom', 'hilft', 'zum Ausprobieren'], ['Malik', 'ist geduldig', 'zum Ausprobieren']].forEach((x) => { if (meine.length < 4 && !meine.some((m) => m[1] === x[1])) meine.push(x); });
    const el2 = R.seite('<span class="kr-kicker">Teil 2 · Dein Blatt</span><p class="kr-lead">Die Musik ist aus. Du gehst zu deinem Stuhl. Auf deinem Blatt steht:</p><div class="en-meins">' + meine.slice(0, 5).map(([n, s, q], i) => '<div class="en-zettel" style="--i:' + i + '"><small>' + esc(n) + '</small>„Du ' + esc(duForm(s)) + '.“' + (q ? '<small class="en-quelle">' + esc(q) + '</small>' : '') + '</div>').join('') + '</div>' +
      '<p class="kr-leise">' + (zahl ? (zahl > 1 ? 'Diese Stärken hast du in ' + zahl + ' Missionen geübt. Ob sie zu dir passen? Das entscheidest du.' : 'Diese Stärken hast du in einer Mission geübt. Ob sie zu dir passen? Das entscheidest du.') : 'Du hast noch keine anderen Missionen gespielt. Diese Stärken sind zum Ausprobieren.') + '</p>' +
      '<h3 class="kt-frage">Welche Stärke hat dich überrascht?</h3><div class="kr-chips en-ueber">' + meine.slice(0, 5).map(([, s]) => '<button type="button" class="kr-chip" data-s="' + esc(s) + '">' + esc(s) + '</button>').join('') + '<button type="button" class="kr-chip" data-s="keine">keine</button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies dein Blatt. Tipp die Stärke, die dich überrascht hat.' });
    R.ton('melodie2');
    const ueber = (await R.warte(el2, '.en-ueber [data-s]')).knopf.dataset.s;
    el2.querySelectorAll('.en-ueber .kr-chip').forEach((b) => { b.disabled = true; b.classList.toggle('an', b.dataset.s === ueber); });
    el2.querySelector('.tk-rueck').innerHTML = R.fakt('In mehreren Versuchen schrieben Leute anderen ein ehrliches Kompliment. Vorher schätzten sie, wie sehr es freuen würde – und lagen im Schnitt zu niedrig. Komplimente freuen mehr, als wir denken.', 'Zhao & Epley, 2021, Psychological Science');
    await weiter(el2, 'Weiter ➜');
    stand.meine = meine.slice(0, 5);
    return { erg, passend: erg.filter((x) => x.passt).length, ueber, meine: meine.slice(0, 5) };
  }

  // ---------- Teil 3: Mein Netz und der letzte Kreis ----------
  async function kreis() {
    R.hilfe('Wer ist für dich da, wenn der Kurs vorbei ist? Tipp eine Person, dann den Ring. Danach kommt der letzte Kreis.');
    await R.einmal('netz', { emoji: '🕸', titel: 'Mein Netz', punkte: ['Der Kurs ist bald vorbei. Wer ist dann für dich da?', 'Tipp eine Person oder Stelle an, dann einen Ring: ganz nah, nah oder Profis.', 'Mindestens drei. 🔒 Dein Netz kommt nicht zur Lehrperson.'] });
    const netz = {}; let aktiv = null;
    const el = R.seite('<span class="kr-kicker">Teil 3 · Mein Netz</span><div class="en-ringe">' + RINGE.map(([r, t]) => '<button type="button" class="en-ring" data-r="' + r + '"><small>' + t + '</small><div></div></button>').join('') + '<div class="en-ich">ICH</div></div>' +
      '<div class="kr-chips en-leute">' + NETZ.map(([w, sy, t]) => '<button type="button" class="kr-chip" data-n="' + w + '">' + sy + ' ' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Mein Netz steht ✓</button></div>', { schmal: true, aufgabe: 'Tipp eine Person an, dann einen Ring. Mindestens drei. Dann tipp „Mein Netz steht“.' });
    const zeig = () => { RINGE.forEach(([r]) => { el.querySelector('[data-r="' + r + '"] div').innerHTML = Object.keys(netz).filter((n) => netz[n] === r).map((n) => '<span>' + NETZ.find((x) => x[0] === n)[1] + '</span>').join(''); }); el.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('drin', !!netz[b.dataset.n])); el.querySelector('[data-w="ok"]').disabled = Object.keys(netz).length < 3; };
    el.addEventListener('click', (e) => {
      const n = e.target.closest('[data-n]'), r = e.target.closest('[data-r]');
      if (n) { aktiv = n.dataset.n; el.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('an', x === n)); R.ton('klick'); R.aufgabe('Jetzt tipp den Ring: ganz nah, nah oder Profis.'); return; }
      if (r) { if (!aktiv) { R.meldung('Tipp zuerst eine Person an.'); return; } netz[aktiv] = r.dataset.r; aktiv = null; el.querySelectorAll('[data-n]').forEach((x) => x.classList.remove('an')); R.ton('klack'); zeig(); R.aufgabe('Noch jemand? Mindestens drei. Dann tipp „Mein Netz steht“.'); }
    });
    await R.warte(el, '[data-w="ok"]');
    stand.netz = { ...netz };
    sichern();
    const profi = Object.values(netz).includes('profi');
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (profi ? 'gut' : '') + '">' + (profi ? '✓ Dein Netz hat auch Profis. ' : 'Tipp: Ein Profi im Netz hilft, wenn es mal richtig schwer wird – zum Beispiel der SePAS oder 116 111. ') + 'Der SePAS sitzt auch nach dem Kurs in der Schule.</div>';
    await weiter(el, 'Der letzte Kreis ➜');
    // Der letzte Kreis
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Der letzte Kreis</span><p class="kr-lead"><b>Wie am ersten Tag:</b> 5-4-3-2-1. Derselbe Raum, dieselbe Übung. Tipp jede Zeile, wenn du fertig bist – in echt, wo du gerade bist.</p>' +
      '<div class="en-sinne">' + SINNE.map(([sy, t], i) => '<button type="button" class="en-sinn" data-i="' + i + '"' + (i ? ' disabled' : '') + '><span>' + sy + '</span><b>' + (5 - i) + '</b> ' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="en-mit" hidden><h3 class="kt-frage">Ein Gegenstand geht reihum. Du hältst ihn. „Ich nehme mit …“</h3><div class="kr-raster en-mitw">' + MIT.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(t) + '</b></button>').join('') + '<button type="button" class="kr-wahl" data-w="weiter"><b>weitergeben ohne Satz</b></button></div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Mach 5-4-3-2-1 in echt. Tipp jede Zeile, wenn du fertig bist.' });
    for (let i = 0; i < SINNE.length; i++) {
      await R.warte(el2, '.en-sinn[data-i="' + i + '"]');
      const b = el2.querySelector('.en-sinn[data-i="' + i + '"]'); b.disabled = true; b.classList.add('fertig'); R.ton('pling');
      const n = el2.querySelector('.en-sinn[data-i="' + (i + 1) + '"]'); if (n) n.disabled = false;
    }
    el2.querySelector('.en-mit').hidden = false; R.aufgabe('Du hältst den Gegenstand. Was nimmst du mit? Tipp eins – oder gib weiter ohne Satz.');
    el2.querySelector('.en-mit').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const mit = (await R.warte(el2, '.en-mitw [data-w]')).w;
    el2.querySelectorAll('.en-mitw .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === mit); });
    el2.querySelector('.tk-rueck').innerHTML = '<div class="en-ende">🎓 <b>Das war REAL TALK, Jahr 1.</b><p>' + (mit === 'weiter' ? 'Du gibst weiter, ohne Satz. Das ist erlaubt.' : esc(MIT_DU[mit] || 'Du nimmst etwas mit.')) + ' Schöne Ferien.</p></div>';
    R.ton('melodie2');
    await weiter(el2, 'Weiter ➜');
    return { netz: Object.keys(netz).length, profi, mit };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const t = (T().tuer || {}).erg, p = (T().post || {}).erg, k = (T().kreis || {}).erg;
    return [
      { t: '🚪 Chloé geholt', ja: !!t && t.geholt, x: t ? (t.geholt ? 'beim ersten Satz' : 'beim zweiten Versuch') : '' },
      { t: '💌 Stärken-Post', ja: !!p && p.passend >= 4, x: p ? p.passend + ' von 5 Stärken passen genau' : '' },
      { t: '🕸 Mein Netz', ja: !!k && k.netz >= 3, x: k ? 'Netz gebaut – wer drin ist, bleibt privat' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Abschied', titel: 'Zum Schluss', a, fragen: [
      { id: 'karte', titel: 'Postkarte an dich im Herbst:', art: 'feld', platz: '„Darauf bin ich stolz: …“ · „Das war hart, und ich bin noch da: …“ · „Vergiss nicht: …“', privat: true },
      { id: 'gefuehl', titel: 'Wie geht es dir mit dem letzten Tag?', art: 'chips', optionen: [{ w: 'mies', t: 'mies' }, { w: 'gemischt', t: 'gemischt' }, { w: 'gut', t: 'gut' }] },
      { id: 'mit', titel: 'Was nimmst du mit?', art: 'chips', optionen: MIT.map(([w, t]) => ({ w, t: t.replace('… ', '') })) },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Stärken-Post', datei: 'Staerken-Post', qrText: qrText(), text: 'Deine Stärken-Post, dein Netz – und was du mitnimmst.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'karte', titel: 'Postkarte an mich im Herbst', wert: ok(a.karte) ? String(a.karte).trim() : '' },
      { id: 'gefuehl', titel: 'Der letzte Tag', wert: ok(a.gefuehl) ? ({ mies: 'mies', gemischt: 'gemischt', gut: 'gut' })[a.gefuehl] : '' },
      { id: 'mit', titel: 'Ich nehme mit', wert: ok(a.mit) ? (MIT.find((x) => x[0] === a.mit) || [, a.mit])[1].replace('… ', '') : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Stärken-Post', unter: 'REAL TALK #08 · Stunde 4 · Abschied', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ff8a8a', a2: '#ffd166' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('MEINE STÄRKEN-POST', L0, y); y += 22;
    const meine = stand.meine || [];
    meine.forEach(([n, s], i) => { const xx = L0 + (i % 2) * (B / 2 + 10), yy = y + Math.floor(i / 2) * 110, w = B / 2 - 10; c.save(); c.translate(xx + w / 2, yy + 48); c.rotate((i % 2 ? 1 : -1) * 0.02); c.fillStyle = ['#fff3d6', '#e8f7ef', '#fdecea', '#eef0ff', '#f1ecff'][i % 5]; rund(c, -w / 2, -46, w, 96, 14); c.fill(); schrift(c, 16, 900, '#8a90a2'); c.fillText(n.toUpperCase() + ' SCHREIBT', -w / 2 + 18, -16); schrift(c, 28, 1000, '#1d2233'); c.fillText('„Du ' + duForm(s) + '.“', -w / 2 + 18, 24); c.restore(); });
    y += Math.ceil(Math.max(1, meine.length) / 2) * 110 + 20;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 140, 24); c.fill();
    schrift(c, 21, 900, '#ffd166'); c.fillText('DER KLOSS IM HALS IST EIN KOMPLIMENT.', L0 + 28, y + 52);
    schrift(c, 22, 800, '#ffffff'); umbruch(c, 'Wäre dir die Gruppe egal, wäre dir der Abschied auch egal.', L0 + 28, y + 96, B - 56, 28, 2);
    y += 180;
    const netz = stand.netz || {};
    if (Object.keys(netz).length) { schrift(c, 18, 900, '#8a90a2'); c.fillText('MEIN NETZ', L0, y); y += 14; RINGE.forEach(([r, t], i) => { const leute = Object.keys(netz).filter((n) => netz[n] === r).map((n) => NETZ.find((x) => x[0] === n)[2]); schrift(c, 20, 900, '#1d2233'); c.fillText(t + ':', L0, y + 30 + i * 36); schrift(c, 20, 700, '#4a5068'); c.fillText(leute.join(' · ') || '–', L0 + 130, y + 30 + i * 36); }); y += 140; }
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 32, B, 30, 3) + 14; });
    y = Math.max(y + 10, BLATT_H - 200);
    c.fillStyle = '#e8f2ff'; rund(c, L0, y, B, 90, 18); c.fill();
    schrift(c, 20, 800, '#1d2233'); c.fillText('SePAS in der Schule · Kinder- und Jugendtelefon 116 111 · BEE SECURE 8002 1234', L0 + 20, y + 54);
    fuss(c, 'Annexe Junglinster · REAL TALK #08 · Letzte Stunde · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['STÄRKEN-POST' + (R.spielerName ? ' · ' + R.spielerName : ''), ...(stand.meine || []).map(([n, s]) => n + ': „Du ' + duForm(s) + '.“'), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert), 'Hilfe: SePAS · 116 111 · BEE SECURE 8002 1234'].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const t = (T().tuer || {}).erg, p = (T().post || {}).erg, k = (T().kreis || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Chloé an der Tür', t ? (TUER.find((x) => x.w === t.erst) || {}).t + (t.geholt ? '' : ' → zweiter Versuch') : '–'],
      ['Stärken-Post geschrieben', p ? p.erg.map((x) => x.n + ': ' + x.s).join(' · ') : '–'],
      ['Passende Stärken', p ? p.passend + ' von 5' : '–'],
      ['Überrascht hat', p ? (p.ueber === 'keine' ? 'keine' : '„' + p.ueber + '“') : '–'],
      ['Netz', k ? 'gebaut (wer drin ist, bleibt privat)' : '–'],
      ['Ich nehme mit', k ? (MIT.find((x) => x[0] === k.mit) || [, 'weitergegeben ohne Satz'])[1].replace('… ', '') : '–'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '💌', kicker: 'REAL TALK #08 · Stunde 4 · Wie geht ein guter Abschied?', titel: 'Stärken-Post zum Abschied', text: 'Chloé will an der letzten Tür umdrehen. Du holst sie zurück, verteilst Stärken-Post, liest deine eigene, baust dein Netz für die Zeit nach dem Kurs – und machst den letzten Kreis.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🧥 Jahrgangs-Jacke verdient' : 'alle drei = Jahrgangs-Jacke'); } },
      teile: [
        { id: 'tuer', t: 'Chloé an der Tür', sy: '🚪', x: 'Ihre Hand liegt auf der Klinke.', lauf: tuer, marke: (e) => (e.geholt ? '✓' : '↺') },
        { id: 'post', t: 'Die Stärken-Post', sy: '💌', x: 'Musik, Stopp – und eine Stärke, die wirklich passt.', lauf: post, marke: (e) => e.passend + '/5' },
        { id: 'kreis', t: 'Mein Netz und der letzte Kreis', sy: '🕸', x: 'Wer ist danach für dich da?', lauf: kreis, marke: (e) => e.netz + ' im Netz' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
