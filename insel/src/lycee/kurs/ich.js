// ICH-2 „Die Wort-Schere“ – REAL TALK #05, Stunde 2. Auftrag 29.11.2026.
// Die Stunde: Welche Wörter machen aus Ärger Krieg? Giftwörter (immer, nie, typisch, schon wieder, du bist …, wegen dir)
// treffen die Person – die Sache darf bleiben, auch hart. Die Falle: Ein Satz mit „Ich“ kann trotzdem Gift haben.
// Yusuf kommt zu spät, der Bus ist ausgefallen – „Sie haben doch eh was gegen mich!“. Das Spiel macht daraus:
//   1 Treffer – zwei Sätze übers Ladekabel. Wie sehr willst du zurückschießen? Welche Wörter haben getroffen?
//   2 Die Wort-Schere – erst die Ich-Falle, dann fünf Streifen: Gift rausschneiden, Sache behalten, Wunsch dazu.
//   3 Yusufs zweiter Versuch – sein Satz kommt in die Schere, nichts bleibt. Bau einen neuen. Und der Lehrer?
// Fakten: Carrère & Gottman 1999 (Family Process) – der Start eines Streits sagt viel über das Ende.
//         Gottman 1994 – Beschwerde (Sache) und Kritik (Person) sind nicht dasselbe.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { ICH_SPRACHEN } from './ich-sprachen.js';

const CODE = 'ICH-2';
const SPRACHE = typeof __LYCEE_SPRACHE__ === 'string' ? __LYCEE_SPRACHE__ : 'de';
const ANDERS = ICH_SPRACHEN[SPRACHE] || null;   // andere Sprache: eigene Wortlisten (Satzbau)
const GIFT = ANDERS ? ANDERS.gift : ['immer', 'nie', 'typisch', 'schon wieder', 'du bist …', 'wegen dir'];
const NIE_WORT = ANDERS ? ANDERS.nie : 'NIE';
// Streifen: Wörter mit Art g = Gift, k = Sache (muss bleiben), f = Füllwort (egal). rest = so klingt der saubere Satz.
export const STREIFEN = [
  { w: [['Du', 'k'], ['kommst', 'k'], ['IMMER', 'g'], ['zu', 'k'], ['spät,', 'k'], ['typisch', 'g'], ['du!', 'g']], rest: 'Du kommst zu spät.',
    wunsch: [['Sag das nächste Mal Bescheid.', 'r'], ['Ich hab gewartet.', 'a'], ['Komm NIE wieder zu spät!', 'g']] },
  { w: [['Du', 'k'], ['hörst', 'k'], ['NIE', 'g'], ['zu,', 'k'], ['wenn', 'k'], ['ich', 'k'], ['rede!', 'k']], rest: 'Du hörst gerade nicht zu, wenn ich rede.', nie: true,
    wunsch: [['Lass mich bitte ausreden.', 'r'], ['Hörst du mir kurz zu?', 'a'], ['Du bist so respektlos.', 'g']] },
  { w: [['Wegen', 'g'], ['dir', 'g'], ['kriegen', 'k'], ['wir', 'k'], ['eine', 'k'], ['schlechte', 'k'], ['Note.', 'k']], rest: 'Wir kriegen eine schlechte Note.',
    wunsch: [['Machen wir den Rest heute zusammen?', 'r'], ['Ich mach mir Sorgen um die Note.', 'a'], ['Du machst IMMER alles kaputt.', 'g']] },
];
export const FALLE = [
  { t: 'Ich finde, du bist ein Lügner.', gift: true, x: '„du bist ein Lügner“ – das ist ein Urteil über die Person. „Ich finde“ davor macht es nicht netter.' },
  { t: 'Ich bin sauer, weil mein Heft weg ist.', gift: false, x: 'Kein Giftwort. Ein Gefühl und eine Sache – klar und ehrlich.' },
  { t: 'Ich fühle mich, als wärst du IMMER gegen mich.', gift: true, x: '„IMMER“ steckt drin. Und „als wärst du gegen mich“ ist ein Vorwurf, kein Gefühl.' },
  { t: 'Ich sag ja nur: Du bist peinlich.', gift: true, x: '„Du bist peinlich“ trifft die Person. „Ich sag ja nur“ ist eine Verpackung.' },
];
const TREFFER = [{ t: 'Du nimmst IMMER mein Ladekabel. Typisch du.', npc: [4, 5, 3, 4] }, { t: 'Mein Ladekabel ist weg. Frag vorher.', npc: [1, 0, 2, 1] }];
const KREIS = ANDERS ? ANDERS.kreis : [['IMMER', true], ['Ladekabel', false], ['Typisch du', true], ['nimmst', false]];
if (ANDERS) STREIFEN.forEach((s, i) => { s.w = ANDERS.streifen[i]; });
export const BAUSTEINE = [['bus', 'Der Bus ist ausgefallen.'], ['sorry', 'Sorry.'], ['mit', 'Kann ich trotzdem mitmachen?'], ['nachher', 'Können wir das nachher klären?'], ['allen', 'Nicht vor allen.'], ['nichts', 'Ich kann nichts dafür!']];
const LEHRER_NEU = [['r', 'Du bist zu spät. Was ist los?'], ['g', 'Typisch. Jede Woche dasselbe.'], ['a', 'Du bist zu spät.']];
const FRAGEN_GRUPPE = ['Welches Giftwort rutscht euch selbst am schnellsten raus?', 'Darf ein Satz ohne Gift trotzdem hart sein?', 'Was hätte der Sportlehrer anders sagen können?'];
const NPC = ['Lea', 'Malik', 'Tom', 'Ben'];

export function ichSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Treffer ----------
  async function treffer() {
    R.hilfe('Du hörst zwei Sätze. Tipp nach jedem Satz, wie sehr du zurückschießen willst: 0 = gar nicht, 5 = sofort.');
    await R.einmal('finger', { emoji: '✋', titel: 'Treffer', punkte: ['Gleich sagt jemand zwei Sätze zu dir. Es geht um dein Ladekabel.', 'Tipp nach jedem Satz eine Zahl von 0 bis 5: Wie sehr willst du zurückschießen?', '0 = gar nicht. 5 = sofort. Es gibt kein Richtig und kein Falsch.'] });
    const finger = [];
    for (let i = 0; i < 2; i++) {
      const s = TREFFER[i];
      const el = R.seite('<span class="kr-kicker">Teil 1 · Treffer · Satz ' + (i + 1) + ' von 2</span><div class="ich-satz"><span class="sy">🔌</span><p>„' + esc(s.t) + '“</p></div>' +
        '<h3 class="kt-frage">Wie sehr willst du zurückschießen?</h3><div class="ich-finger">' + [0, 1, 2, 3, 4, 5].map((n) => '<button type="button" class="kr-wahl" data-w="' + n + '"><b>' + n + '</b><small>' + (n === 0 ? 'gar nicht' : n === 5 ? 'sofort' : '') + '</small></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den Satz. Tipp eine Zahl: Wie sehr willst du zurückschießen? 0 bis 5.' });
      const n = +(await R.warte(el, '.ich-finger [data-w]')).w;
      el.querySelectorAll('.ich-finger .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', +b.dataset.w === n); });
      finger.push(n);
      el.querySelector('.tk-rueck').innerHTML = '<div class="ich-npc">' + NPC.map((p, j) => '<div><small>' + p + '</small><b>' + s.npc[j] + '</b></div>').join('') + '<div class="ich"><small>du</small><b>' + n + '</b></div></div>';
      R.ton('klick');
      await weiter(el, i === 0 ? 'Satz 2 ➜' : 'Vergleichen ➜', 'Schau, was die anderen getippt haben. Dann tipp „' + (i === 0 ? 'Satz 2' : 'Vergleichen') + '“.');
    }
    const el = R.seite('<span class="kr-kicker">Teil 1 · Treffer · Was hat getroffen?</span><div class="ich-vgl"><div><small>Satz 1</small><p>„' + esc(TREFFER[0].t) + '“</p><b>' + finger[0] + ' von 5</b></div><div><small>Satz 2</small><p>„' + esc(TREFFER[1].t) + '“</p><b>' + finger[1] + ' von 5</b></div></div>' +
      '<p class="kr-lead">Beide Sätze sagen: Das Ladekabel ist weg. Aber Satz 1 trifft mehr. <b>Welche Wörter in Satz 1 haben getroffen?</b> Tipp alle an, die treffen.</p>' +
      '<div class="kr-chips ich-kreis">' + KREIS.map(([w], i) => '<button type="button" class="kr-chip" data-k="' + i + '">' + esc(w) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Tipp alle Wörter an, die in Satz 1 treffen. Dann tipp „Prüfen“.' });
    el.querySelector('.ich-kreis').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el, '[data-w="check"]');
    let ok = 0;
    el.querySelectorAll('.ich-kreis [data-k]').forEach((b) => { const soll = KREIS[+b.dataset.k][1], an = b.classList.contains('an'); b.disabled = true; b.classList.add(soll === an ? (soll ? 'richtig' : 'aus') : (soll ? 'auch' : 'falsch')); if (soll === an) ok++; });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok >= 3 ? 'gut' : '') + '"><b>' + ok + ' von 4 richtig.</b> <b>IMMER</b> und <b>Typisch du</b> treffen die Person. <b>Ladekabel</b> und <b>nimmst</b> sind die Sache – die dürfen bleiben. Diese Wörter heißen ab jetzt <b>Giftwörter</b>.</div>' +
      R.fakt('Forschende haben Streitgespräche gefilmt. Schon die ersten drei Minuten – harter oder weicher Start – sagten voraus, wie der Streit weitergeht. Der erste Satz zählt.', 'Carrère & Gottman, 1999, Family Process');
    R.ton(ok >= 3 ? 'pling' : 'klack');
    await weiter(el, 'Weiter ➜');
    return { finger, kreis: ok };
  }

  // ---------- Teil 2: Die Wort-Schere ----------
  async function schere() {
    R.hilfe('Erst die Falle: Welche Ich-Sätze haben trotzdem Gift? Dann schneidest du: Tipp jedes Giftwort an. Die Sache bleibt.');
    await R.einmal('falle', { emoji: '🪤', titel: 'Die Ich-Falle', punkte: ['Viele sagen: Fang mit „Ich“ an, dann ist alles gut.', 'Stimmt nicht immer. Hier sind vier Sätze mit „Ich“.', 'Tipp bei jedem: Hat er trotzdem Gift – oder nicht?'] });
    const falle = [];
    for (const f of FALLE) {
      const el = R.seite('<span class="kr-kicker">Teil 2 · Die Ich-Falle · ' + (falle.length + 1) + ' von 4</span><div class="ich-satz"><span class="sy">🪤</span><p>„' + esc(f.t) + '“</p></div>' +
        '<div class="kr-raster ich-gift"><button type="button" class="kr-wahl" data-w="ja"><span class="sy">☠️</span><b>Hat trotzdem Gift</b></button><button type="button" class="kr-wahl" data-w="nein"><span class="sy">✅</span><b>Kein Gift</b></button></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den Ich-Satz. Hat er trotzdem Gift? Tipp deine Antwort.' });
      const w = (await R.warte(el, '.ich-gift [data-w]')).w;
      const ok = (w === 'ja') === f.gift;
      el.querySelectorAll('.ich-gift .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ ' : '✗ ') + esc(f.x) + '</div>';
      R.ton(ok ? 'pling' : 'falsch');
      await weiter(el, falle.length < 3 ? 'Nächster Satz ➜' : 'Zur Schere ✂️');
      falle.push(ok);
    }
    await R.einmal('schere', { emoji: '✂️', titel: 'Die Wort-Schere', punkte: ['Drei Streit-Sätze. Tipp jedes Giftwort an – es wird abgeschnitten und fällt in die Giftdose.', 'Giftwörter: immer, nie, typisch, schon wieder, du bist …, wegen dir.', 'Die Sache bleibt. Was übrig bleibt, darf hart sein. Nur das Gift muss weg.', 'Falsch geschnitten? Tipp das Wort nochmal – dann kommt es zurück.'] });
    const erg = []; let dose = 0;
    for (const st of STREIFEN) {
      const weg = new Set();
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Die Wort-Schere · Streifen ' + (erg.length + 1) + ' von ' + STREIFEN.length + '</span><span class="qz-punkte">☠️ Giftdose: <b class="ich-dosezahl">' + dose + '</b></span></div>' +
        '<div class="ich-streifen">' + st.w.map(([t], i) => '<button type="button" class="ich-w" data-i="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
        '<p class="kr-leise ich-merk">Giftwörter: ' + GIFT.map((g) => '<s>' + esc(g) + '</s>').join(' · ') + '</p>' +
        '<div class="ich-rest"><small>Was übrig bleibt</small><p></p></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Schnitt prüfen ✂️</button></div>', { schmal: true, aufgabe: 'Tipp jedes Giftwort an. Die Sache bleibt stehen. Dann tipp „Schnitt prüfen“.' });
      const restZeigen = () => { el.querySelector('.ich-rest p').textContent = st.w.map(([t], i) => (weg.has(i) ? (st.nie && t === NIE_WORT ? 'gerade nicht' : '') : t)).filter(Boolean).join(' ') || '(nichts mehr übrig)'; };   // NIE raus → „gerade nicht“ rein, sonst kippt der Sinn
      restZeigen();
      el.querySelector('.ich-streifen').addEventListener('click', (e) => { const b = e.target.closest('.ich-w'); if (!b || b.disabled) return; const i = +b.dataset.i; if (weg.has(i)) { weg.delete(i); b.classList.remove('weg'); R.ton('klick'); } else { weg.add(i); b.classList.add('weg'); R.ton('klack'); R.vib(15); } restZeigen(); });
      let versuch = 0, ersterOk = false, okJetzt = false;
      while (true) {
        await R.warte(el, '[data-w="check"]');
        versuch++;
        const giftDrin = st.w.map((x, i) => [x, i]).filter(([[, a], i]) => a === 'g' && !weg.has(i)).map(([[t]]) => t);
        const sacheWeg = st.w.map((x, i) => [x, i]).filter(([[, a], i]) => a === 'k' && weg.has(i)).map(([[t]]) => t);
        okJetzt = !giftDrin.length && !sacheWeg.length;
        if (versuch === 1) ersterOk = okJetzt;
        if (okJetzt || versuch >= 2) break;
        el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis schlecht">' + (giftDrin.length ? '☠️ Da ist noch Gift: <b>' + esc(giftDrin.join(' ')) + '</b>. ' : '') + (sacheWeg.length ? '✂️ Zu viel geschnitten: <b>' + esc(sacheWeg.join(' ')) + '</b> gehört zur Sache. Tipp es nochmal, dann kommt es zurück.' : '') + '</div>';
        el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="check">Nochmal prüfen ✂️</button>';
        R.aufgabe('Verbessere den Schnitt. Dann tipp „Nochmal prüfen“.'); R.ton('falsch');
      }
      el.querySelectorAll('.ich-w').forEach((b) => { const i = +b.dataset.i; b.disabled = true; if (st.w[i][1] === 'g') { b.classList.add('weg'); } else if (weg.has(i)) { b.classList.remove('weg'); } });
      const jetztWeg = st.w.filter(([, a]) => a === 'g').length; dose += jetztWeg; el.querySelector('.ich-dosezahl').textContent = dose;
      el.querySelector('.ich-rest p').innerHTML = '<b>„' + esc(st.rest) + '“</b>' + (st.nie ? ' <small>(Bei NIE: rausschneiden und „gerade nicht“ drüberschreiben.)</small>' : '');
      el.querySelector('.ich-rest').classList.add('sauber');
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ersterOk ? 'gut' : '') + '">' + (ersterOk ? '✓ Sauber geschnitten! ' : okJetzt ? '✓ Jetzt passt der Schnitt. ' : 'So wäre es sauber geschnitten. ') + 'Die Sache steht noch. Aber was will die Person eigentlich?</div>' +
        '<h3 class="kt-frage">Leg eine Wunsch-Karte dazu:</h3><div class="kr-raster ich-wunsch">' + st.wunsch.map(([t], i) => '<button type="button" class="kr-wahl" data-w="' + i + '"><b>„' + esc(t) + '“</b></button>').join('') + '</div><div class="ich-wrueck"></div>';
      el.querySelector('.tk-knoepfe').innerHTML = '';
      R.aufgabe('Wähl die Wunsch-Karte, die am besten sagt, was die Person will.'); R.ton(ersterOk ? 'pling' : 'klick');
      el.querySelector('.ich-wunsch').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const wi = +(await R.warte(el, '.ich-wunsch [data-w]')).w, art = st.wunsch[wi][1];
      el.querySelectorAll('.ich-wunsch .kr-wahl').forEach((b) => { const a = st.wunsch[+b.dataset.w][1]; b.disabled = true; b.classList.add(a === 'r' ? 'richtig' : +b.dataset.w === wi ? (a === 'g' ? 'falsch' : 'auch') : 'aus'); });
      el.querySelector('.ich-wrueck').innerHTML = '<div class="kr-hinweis ' + (art === 'g' ? 'schlecht' : 'gut') + '">' + (art === 'r' ? '✓ Genau: Der Wunsch sagt, was jetzt passieren soll.' : art === 'a' ? 'Geht auch – das ist ein Gefühl oder eine Info. Noch klarer ist ein Wunsch: „' + esc(st.wunsch.find((x) => x[1] === 'r')[0]) + '“' : '✗ Vorsicht: Da ist das Gift durch die Hintertür zurück.') + '</div>' +
        '<div class="ich-neu"><small>Dein neuer Satz</small><p>„' + esc(st.rest) + ' ' + esc(st.wunsch[art === 'g' ? st.wunsch.findIndex((x) => x[1] === 'r') : wi][0]) + '“</p></div>';
      R.ton(art === 'g' ? 'falsch' : 'pling');
      await weiter(el, erg.length < STREIFEN.length - 1 ? 'Nächster Streifen ➜' : 'Weiter ➜');
      erg.push({ ersterOk, wunsch: art });
    }
    const el = R.seite('<span class="kr-kicker">Teil 2 · Die Giftdose</span><div class="ich-dose"><span>☠️</span><b>' + dose + ' Giftwörter</b><small>aus fünf Sätzen</small></div>' +
      '<p class="kr-lead">Alle Sätze sagen noch, worum es geht. Nur ohne Angriff. <b>Die Sache darf bleiben – auch hart. Nur das Gift muss weg.</b></p>' +
      R.fakt('Der Forscher John Gottman unterscheidet zwei Arten zu meckern: Eine Beschwerde geht um die Sache („Du bist zu spät.“). Kritik greift die Person an („Typisch du.“). Auf Kritik folgt oft Verteidigung – und dann geht es nicht mehr um die Sache.', 'Gottman, 1994, Why Marriages Succeed or Fail') +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Lies das. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { falle: falle.filter(Boolean).length, sauber: erg.filter((x) => x.ersterOk).length, wunsch: erg.filter((x) => x.wunsch === 'r').length, gift: erg.filter((x) => x.wunsch === 'g').length, dose };
  }

  // ---------- Teil 3: Yusufs zweiter Versuch ----------
  async function yusuf() {
    R.hilfe('Yusuf kommt zu spät in die Sporthalle. Sein Satz kommt in die Schere. Dann baust du ihm einen neuen Satz aus 2 oder 3 Bausteinen.');
    const blasen = '<div class="kt-handy ich-szene"><div class="kt-blase"><b>Sportlehrer</b><p>„Schon wieder.“</p></div><div class="kt-blase ich"><b>Yusuf</b><p>„Sie haben doch eh was gegen mich!“</p></div><div class="kt-blase"><b>Sportlehrer</b><p>„Raus.“</p></div><div class="kt-blase denkt"><b>💭 Yusuf denkt</b><p>Bus ausgefallen. Voll peinlich.</p></div></div>';
    const el = R.seite('<span class="kr-kicker">Teil 3 · Yusufs zweiter Versuch</span><div class="gz-fall"><span class="sy">🏀</span><p data-vor>Yusuf kommt zu spät in die Sporthalle. Der Bus ist ausgefallen.</p></div>' + blasen +
      '<h3 class="kt-frage">Wer benutzt das erste Giftwort?</h3><div class="kr-raster ich-erst"><button type="button" class="kr-wahl" data-w="lehrer"><b>Der Sportlehrer: „Schon wieder.“</b></button><button type="button" class="kr-wahl" data-w="yusuf"><b>Yusuf: „Sie haben doch eh was gegen mich!“</b></button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den Streit. Wer sagt das erste Giftwort? Tipp deine Antwort.' });
    const erst = (await R.warte(el, '.ich-erst [data-w]')).w;
    el.querySelectorAll('.ich-erst .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'lehrer' ? 'richtig' : b.dataset.w === erst ? 'falsch' : 'aus'); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (erst === 'lehrer' ? 'gut' : '') + '">' + (erst === 'lehrer' ? '✓ ' : '') + '„<b>Schon wieder</b>“ ist das erste Giftwort – vom Erwachsenen. Yusufs Satz bringt es dann auf 100. Auch Erwachsene benutzen Giftwörter.</div>';
    R.ton(erst === 'lehrer' ? 'pling' : 'klack');
    await weiter(el, 'Yusufs Satz in die Schere ✂️');
    // Yusufs Satz in der Schere: nichts bleibt
    const WORTE = ANDERS ? ANDERS.yusuf : ['Sie', 'haben', 'doch', 'eh', 'was', 'gegen', 'mich!'];
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Yusufs Satz in der Schere</span><div class="ich-streifen ganz">' + WORTE.map((t, i) => '<span class="ich-w" data-i="' + i + '">' + esc(t) + '</span>').join('') + '</div>' +
      '<div class="ich-rest"><small>Was übrig bleibt</small><p>…</p></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Schau zu: Was bleibt von Yusufs Satz übrig?' });
    for (const s of el2.querySelectorAll('.ich-w')) { await R.pause(260); s.classList.add('weg'); R.ton('klack'); }
    el2.querySelector('.ich-rest p').textContent = '(nichts mehr übrig)';
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">Der ganze Satz ist ein Vorwurf. <b>Die Sache fehlt komplett:</b> Der Bus ist ausgefallen. Und es ist Yusuf peinlich.</div>';
    await weiter(el2, 'Neuen Satz bauen ➜');
    // Neuer Satz aus 2–3 Bausteinen
    await R.einmal('bausteine', { emoji: '🧱', titel: 'Yusufs neuer Satz', punkte: ['Tipp 2 oder 3 Bausteine an. Die Reihenfolge ist egal.', 'Dann tipp „Yusuf sagt es“ – und schau, was der Sportlehrer macht.', 'Du hast zwei Versuche.'] });
    let versuch = 0, bester = null;
    const el3 = R.seite('<span class="kr-kicker">Teil 3 · Yusufs neuer Satz</span><div class="kt-handy ich-szene"><div class="kt-blase"><b>Sportlehrer</b><p>„Schon wieder.“</p></div><div class="ich-yneu"></div></div>' +
      '<div class="kr-chips ich-bau">' + BAUSTEINE.map(([w, t]) => '<button type="button" class="kr-chip" data-b="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="sagen" disabled>Yusuf sagt es 🗣</button></div>', { schmal: true, aufgabe: 'Tipp 2 oder 3 Bausteine für Yusufs neuen Satz an. Dann tipp „Yusuf sagt es“.' });
    const gewaehlt = () => [...el3.querySelectorAll('.ich-bau .an')].map((b) => b.dataset.b);
    el3.querySelector('.ich-bau').addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (!b || b.disabled) return; if (!b.classList.contains('an') && gewaehlt().length >= 3) { R.meldung('Höchstens 3 Bausteine.'); return; } b.classList.toggle('an'); R.ton('klick'); const n = gewaehlt().length; const s = el3.querySelector('[data-w="sagen"]'); if (s) s.disabled = n < 2 || n > 3; el3.querySelector('.ich-yneu').innerHTML = n ? '<div class="kt-blase ich"><b>Yusuf</b><p>„' + esc(gewaehlt().map((w) => BAUSTEINE.find((x) => x[0] === w)[1]).join(' ')) + '“</p></div>' : ''; });
    while (versuch < 2) {
      await R.warte(el3, '[data-w="sagen"]');
      versuch++;
      const g = gewaehlt(), bus = g.includes('bus'), nichts = g.includes('nichts');
      const hoert = bus && !nichts;
      const antwort = hoert ? (g.includes('sorry') ? 'Okay. Danke, dass du es sagst. Zieh dich schnell um.' : g.includes('mit') ? 'Ja. Zieh dich schnell um.' : 'Okay. Dann zieh dich schnell um.') : bus ? 'Kein Grund zu schreien. Aber gut – zieh dich um.' : nichts ? 'Das sagst du jedes Mal.' : 'Und warum bist du zu spät?';
      el3.querySelector('.ich-yneu').insertAdjacentHTML('beforeend', '<div class="kt-blase"><b>Sportlehrer</b><p>„' + esc(antwort) + '“</p></div>');
      el3.querySelectorAll('.ich-bau [data-b]').forEach((b) => { b.disabled = true; });
      bester = { g, hoert, bus };
      el3.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (hoert ? 'gut' : 'schlecht') + '">' + (hoert ? '✓ <b>Der Lehrer hört zu.</b> Die Sache ist da: Der Bus ist ausgefallen. Kein Angriff.' : !bus ? 'Der Lehrer weiß immer noch nicht, <b>warum</b> Yusuf zu spät ist. Die Sache fehlt.' : '„Ich kann nichts dafür!“ klingt nach Verteidigung – mit Ausrufezeichen. Ohne geht es leichter.') + '</div>';
      R.ton(hoert ? 'melodie2' : 'falsch');
      if (hoert || versuch >= 2) break;
      el3.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="nochmal">Nochmal versuchen ↺</button>';
      R.aufgabe('Tipp „Nochmal versuchen“ und bau einen besseren Satz.');
      await R.warte(el3, '[data-w="nochmal"]');
      el3.querySelectorAll('.ich-bau [data-b]').forEach((b) => { b.disabled = false; b.classList.remove('an'); });
      el3.querySelector('.ich-yneu').innerHTML = ''; el3.querySelector('.tk-rueck').innerHTML = '';
      el3.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="sagen" disabled>Yusuf sagt es 🗣</button>';
      R.aufgabe('Tipp 2 oder 3 Bausteine an. Dann tipp „Yusuf sagt es“.');
    }
    await weiter(el3, 'Und der Lehrer? ➜');
    // Der Satz des Lehrers
    const el4 = R.seite('<span class="kr-kicker">Teil 3 · Und der Lehrer?</span><div class="ich-satz"><span class="sy">🧑‍🏫</span><p>„Schon wieder.“</p></div><p class="kr-lead">Auch der erste Satz des Lehrers ist nur Gift. Welcher Satz wäre besser gewesen?</p>' +
      '<div class="kr-raster ich-lneu">' + LEHRER_NEU.map(([a, t]) => '<button type="button" class="kr-wahl" data-w="' + a + '"><b>„' + esc(t) + '“</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Welcher Satz wäre für den Lehrer besser gewesen? Tipp deine Antwort.' });
    const l = (await R.warte(el4, '.ich-lneu [data-w]')).w;
    el4.querySelectorAll('.ich-lneu .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'r' ? 'richtig' : b.dataset.w === l ? (l === 'g' ? 'falsch' : 'auch') : 'aus'); });
    el4.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (l === 'g' ? 'schlecht' : 'gut') + '">' + (l === 'r' ? '✓ Die Sache und eine echte Frage. Dann hätte Yusuf vom Bus erzählen können.' : l === 'a' ? 'Ohne Gift – gut. Mit einer Frage dazu wäre es noch besser: „Was ist los?“' : '✗ „Typisch“ und „jede Woche“ – noch mehr Gift.') + ' <b>Wer zuerst Gift weglässt, macht es beiden leichter.</b></div>';
    R.ton(l === 'g' ? 'falsch' : 'pling');
    await weiter(el4, 'Weiter ➜');
    return { erst, hoert: bester.hoert, versuche: versuch, bausteine: bester.g, lehrer: l };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const s = (T().schere || {}).erg, y = (T().yusuf || {}).erg, t = (T().treffer || {}).erg;
    return [
      { t: '✂️ Gift raus', ja: !!s && s.sauber >= STREIFEN.length - 1 && !s.gift, x: s ? s.sauber + ' von ' + STREIFEN.length + ' sauber geschnitten' : '' },
      { t: '🪤 Falle erkannt', ja: !!s && s.falle >= 3 && !!t && t.kreis >= 3, x: s ? s.falle + ' von 4 Ich-Sätzen' : '' },
      { t: '🗣 Yusufs Satz', ja: !!y && y.hoert && y.lehrer !== 'g', x: y ? (y.hoert ? 'Lehrer hört zu' : 'Lehrer hört nicht zu') + ' · ' + y.versuche + (y.versuche > 1 ? ' Versuche' : ' Versuch') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Die Wort-Schere', titel: 'Zum Schluss', a, fragen: [
      { id: 'gift', titel: 'Welches Giftwort rutscht dir am schnellsten raus?', art: 'chips', optionen: GIFT.map((g) => ({ w: g, t: g })), privat: true },
      { id: 'jetzt', titel: 'Wie gut kannst du jetzt sagen, was dich stört?', art: 'chips', optionen: [{ w: 'schwer', t: 'noch schwer' }, { w: 'besser', t: 'etwas besser' }, { w: 'gut', t: 'gut' }] },
      { id: 'satz', titel: 'Ein Satz ohne Gift, den du sagen willst:', art: 'feld', platz: 'Die Sache + was du willst. Zum Beispiel: Mein Platz ist besetzt. Rutschst du rüber?' },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Die Wort-Schere', datei: 'Wort-Schere', qrText: qrText(), text: 'Gift raus, Sache bleibt, Wunsch dazu.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'gift', titel: 'Mein schnellstes Giftwort', wert: ok(a.gift) ? '„' + a.gift + '“' : '' },
      { id: 'jetzt', titel: 'Sagen, was mich stört', wert: ok(a.jetzt) ? ({ schwer: 'noch schwer', besser: 'etwas besser', gut: 'gut' })[a.jetzt] : '' },
      { id: 'satz', titel: 'Mein Satz ohne Gift', wert: ok(a.satz) ? String(a.satz).trim() : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Die Wort-Schere', unter: 'REAL TALK #05 · Stunde 2 · Ohne Gift reden', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#c39bff', a2: '#ff8a5c' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('DIESE WÖRTER KOMMEN IN DIE GIFTDOSE', L0, y); y += 24;
    let x = L0;
    GIFT.forEach((g) => { schrift(c, 30, 900, '#c0392b'); const w = c.measureText(g).width + 40; if (x + w > L0 + B) { x = L0; y += 70; } c.fillStyle = '#fdecea'; rund(c, x, y, w, 56, 14); c.fill(); schrift(c, 30, 900, '#c0392b'); c.fillText(g, x + 20, y + 39); c.strokeStyle = '#c0392b'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 12, y + 30); c.lineTo(x + w - 12, y + 30); c.stroke(); x += w + 14; });
    y += 100;
    const w3 = (B - 40) / 3;
    [['✂️', 'GIFT RAUS', 'Was die Person trifft, wird abgeschnitten.'], ['📌', 'SACHE BLEIBT', 'Worum es geht. Darf auch hart sein.'], ['🙏', 'WUNSCH DAZU', 'Was soll jetzt passieren?']].forEach(([sy, t, tx], i) => { const xx = L0 + i * (w3 + 20); c.fillStyle = ['#fdecea', '#e8f2ff', '#e8f7ef'][i]; rund(c, xx, y, w3, 200, 24); c.fill(); c.font = '56px system-ui'; c.fillText(sy, xx + 22, y + 74); schrift(c, 26, 1000, '#1d2233'); c.fillText(t, xx + 22, y + 124); schrift(c, 19, 700, '#4a5068'); umbruch(c, tx, xx + 22, y + 156, w3 - 44, 24, 2); });
    y += 250;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 170, 24); c.fill();
    schrift(c, 20, 900, '#ffd166'); c.fillText('VORHER', L0 + 28, y + 44); schrift(c, 26, 800, 'rgba(255,255,255,.55)'); c.fillText('„Du kommst IMMER zu spät, typisch du!“', L0 + 28, y + 80);
    schrift(c, 20, 900, '#7dffb0'); c.fillText('NACHHER', L0 + 28, y + 118); schrift(c, 28, 900, '#ffffff'); c.fillText('„Du kommst zu spät. Sag das nächste Mal Bescheid.“', L0 + 28, y + 152);
    y += 220;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 3) + 14; });
    if (y < BLATT_H - 220) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn mir ein Giftwort rausrutscht, merke ich es – und sage den Satz nochmal ohne.', L0, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #05 · Wort-Schere · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['DIE WORT-SCHERE' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Gift raus: ' + GIFT.join(', '), 'Sache bleibt. Wunsch dazu.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const t = (T().treffer || {}).erg, s = (T().schere || {}).erg, y = (T().yusuf || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Treffer (0–5)', t ? 'Satz mit Gift ' + t.finger[0] + ' · ohne Gift ' + t.finger[1] + ' · Giftwörter erkannt ' + t.kreis + '/4' : '–'],
      ['Ich-Falle', s ? s.falle + ' von 4 richtig' : '–'],
      ['Wort-Schere', s ? s.sauber + ' von ' + STREIFEN.length + ' im ersten Versuch sauber · Wunsch passend ' + s.wunsch + '/' + STREIFEN.length : '–'],
      ['Yusuf', y ? (y.hoert ? 'Lehrer hört zu' : 'Lehrer hört nicht zu') + ' · ' + y.bausteine.map((w) => (BAUSTEINE.find((b) => b[0] === w) || [, w])[1]).join(' ') : '–'],
      ['Erstes Giftwort', y ? (y.erst === 'lehrer' ? 'beim Lehrer erkannt' : 'bei Yusuf gesucht') : '–'],
      ['Satz ohne Gift', ((liste.find((x) => x.id === 'satz') || {}).zeigen && liste.find((x) => x.id === 'satz').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '✂️', kicker: 'REAL TALK #05 · Stunde 2 · Welche Wörter machen aus Ärger Krieg?', titel: 'Die Wort-Schere', text: 'Manche Wörter treffen die Person statt die Sache. Du spürst den Treffer, schneidest das Gift aus fünf Streit-Sätzen und baust Yusuf einen Satz, bei dem der Lehrer zuhört.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🗣️ Hoodie „Ohne Gift“ verdient' : 'alle drei = Hoodie „Ohne Gift“'); } },
      teile: [
        { id: 'treffer', t: 'Treffer', sy: '🎯', x: 'Zwei Sätze übers Ladekabel. Welcher trifft?', lauf: treffer, marke: (e) => e.finger[0] + ' → ' + e.finger[1] },
        { id: 'schere', t: 'Die Wort-Schere', sy: '✂️', x: 'Die Ich-Falle und fünf Streit-Sätze.', lauf: schere, marke: (e) => e.sauber + '/5' },
        { id: 'yusuf', t: 'Yusufs zweiter Versuch', sy: '🏀', x: 'Ein neuer Satz – hört der Lehrer zu?', lauf: yusuf, marke: (e) => (e.hoert ? '✓' : '✗') },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
