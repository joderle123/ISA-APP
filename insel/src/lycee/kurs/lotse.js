// LOTSE-3 „Wer führt, trägt“ – REAL TALK #00, Stunde 3 „Ein Team?“ (Auftrag 29.11.2026).
// Die Stunde lotst im Raum. Das Spiel macht drei Dinge, die man allein am iPad wirklich erleben kann:
//   1 Blind-Lotse – du lotst Jana (Augen zu) über ein Feld zum Ball. Klare Ansagen bringen sie sicher hin, „Geh einfach
//     weiter“ ist ungenau. Kurz vor der Bank flüstert Sami: „Sag geradeaus 😂“ – Finns Moment aus dem Heft.
//   2 Augen zu – jetzt wirst du gelotst. Der Bildschirm ist dunkel, du hörst nur die Stimme. Folgen oder „Stopp“?
//   3 Bis 20 zählen – mit fünf anderen, ohne Reihenfolge. Sagen zwei gleichzeitig eine Zahl: von vorn.
// Danach: „Mein Team-Ausweis“ (Rolle, Stopp-Signal, was ich von einem Team brauche, Team-Name und Logo).
import { esc, NEIN, beantwortet, blattAuto, blattZeigen } from './rahmen.js';
import { ablauf, fragenSeite, karteZeigen, grauzone } from './bausteine.js';

const CODE = 'LOTSE-3';
const B = 8, H = 6;   // Feld
// Hindernisse: Stühle, Taschen, ein Tisch, die Bank (an der Bank passiert der Streich)
const HIND = { '5,4': '🪵', '6,4': '🪵', '2,3': '🪑', '3,3': '🪑', '5,1': '🗄️', '6,1': '🗄️', '6,3': '🎒', '1,5': '🪑', '3,0': '🪑' };
const BANK = ['5,4', '6,4'];
const ZIEL = [7, 0];
const START = [0, 4, 1];   // x, y, Richtung (Osten)
const RICHT = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // N, O, S, W
const BEFEHLE = [
  { id: 'eins', t: 'Ein Schritt geradeaus.', sy: '👣' },
  { id: 'zwei', t: 'Zwei Schritte geradeaus.', sy: '👣👣' },
  { id: 'links', t: 'Dreh dich nach links.', sy: '↰' },
  { id: 'rechts', t: 'Dreh dich nach rechts.', sy: '↱' },
  { id: 'weiter', t: 'Geh einfach weiter.', sy: '🤷' },
];
// Augen zu: was die Stimme sagt; sicher = man kann folgen, sonst sollte man stoppen (Kichern, „schneller“, Widerspruch)
const BLIND = [
  { wer: 'Ben', t: 'Zwei kleine Schritte geradeaus.', sicher: true },
  { wer: 'Ben', t: 'Jetzt ein bisschen nach rechts drehen. Gut.', sicher: true },
  { wer: 'Sami', t: '(Kichern im Hintergrund) Geradeaus! Schneller!', sicher: false, warum: 'Kichern und „schneller“ – da stimmt was nicht. Vor dir steht ein Tisch.' },
  { wer: 'Ben', t: 'Okay, Sami ist raus. Ich mach weiter. Ein Schritt nach links.', sicher: true },
  { wer: 'Ben', t: 'Achtung, kleine Stufe. Fuß hoch. Gut so.', sicher: true },
  { wer: 'Ben', t: '„Lauf einfach, ich sag dann Bescheid.“', sicher: false, warum: '„Ich sag Bescheid“ ist keine Ansage. Wer lotst, sagt vorher, was kommt.' },
  { wer: 'Ben', t: 'Drei Schritte, dann bist du da. Eins. Zwei. Drei.', sicher: true },
];
const TEAMCHECK = [
  { id: 'vorrennen', sy: '🏃', t: 'Der Schnellste rennt vor. Zwei bleiben zurück.', richtig: 'jeder', warum: 'Ein Team ist so schnell wie die Langsamsten.' },
  { id: 'tisch', sy: '🪑', t: 'Beim Lotsen sagt einer zum Spaß „Geradeaus!“ – da steht ein Tisch.', richtig: 'traegt', warum: 'Wer lotst, trägt die Verantwortung. Ein Witz auf Kosten von jemandem, der nichts sieht, ist keiner.' },
  { id: 'nochkurz', sy: '✋', t: 'Jemand sagt Stopp. Der andere: „Ach komm, noch kurz!“', richtig: 'stopp', warum: 'Stopp gilt sofort. Ohne Begründung, ohne „noch kurz“.' },
  { id: 'zuspielen', sy: '⚽', t: 'Beim Fußball spielt nie jemand zu der Person, die neu ist.', richtig: 'jeder', warum: 'Jeder zählt – auch wer neu ist.' },
  { id: 'chat', sy: '📱', t: 'Im Team-Chat wird abgestimmt. Zwei Leute haben das Handy aus und werden überstimmt.', richtig: 'jeder', warum: 'Wer nicht gefragt wird, gehört nicht wirklich dazu.' },
  { id: 'auszeit', sy: '⏸️', t: 'Mitten im Spiel sagt eine Spielerin: „Ich brauch kurz Pause.“ Alle stöhnen.', richtig: 'stopp', warum: 'Auch eine Pause ist ein Stopp. Stöhnen macht, dass es beim nächsten Mal keiner mehr sagt.', },
];
const EIMER_T = [
  { w: 'jeder', t: 'Jeder zählt', sy: '👥', farbe: '#7cc7ff' },
  { w: 'traegt', t: 'Wer führt, trägt', sy: '🧭', farbe: '#ffd166' },
  { w: 'stopp', t: 'Stopp gilt', sy: '✋', farbe: '#ff5d73' },
];
const LOGO = ['🦊', '🐺', '🦅', '🐙', '🔥', '⚡', '🌊', '🚀', '🛡️', '🦁', '🐝', '🌙'];
const FARBEN = ['#ff6f61', '#ffb35c', '#ffd166', '#3ddc97', '#5ec8ff', '#8ea2ff', '#ff5e9c', '#a77bff'];
const FRAGEN_GRUPPE = ['Ehrlich: Hättet ihr an Finns Stelle kurz überlegt, den Lacher zu nehmen?', 'Woran merkt man, dass man jemandem vertrauen kann?', 'Wann habt ihr zuletzt „Stopp“ gesagt – und wurde es gehört?'];

export function lotseSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Blind-Lotse ----------
  async function lotsen() {
    R.hilfe('Jana hat die Augen zu. Du siehst das Feld von oben. Gib Ansagen, bis sie beim Ball ⚽ ist. „Geh einfach weiter“ ist ungenau – dann musst du rechtzeitig ✋ Stopp drücken. Jeder Zusammenstoß kostet Vertrauen ❤️.');
    await R.einmal('lotse', { emoji: '🙈', titel: 'So lotst du', punkte: ['Jana hat die Augen zu. Du siehst das Feld von oben.', 'Der gelbe Pfeil zeigt, wohin Jana schaut.', '„Dreh dich nach links/rechts“ dreht sie. „Ein Schritt“ und „Zwei Schritte“ lassen sie gehen.', '„Geh einfach weiter“ ist ungenau: Dann musst du rechtzeitig ✋ Stopp drücken.', 'Stößt sie an, verliert sie Vertrauen ❤️.'] });
    await karteZeigen(R, { kicker: 'Teil 1 · Blind-Lotse', titel: 'Jana hat die Augen zu.', emoji: '🙈', text: 'Jana vertraut dir. Sie sieht nichts und macht genau, was du sagst. Bring sie zum Ball. Klare Ansagen, kleine Schritte. Und du trägst die Verantwortung.' });
    for (;;) {
      const erg = await lotsenRunde();
      if (erg.geschafft || erg.streich) return erg;
      const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">Teil 1</span><h2 class="kr-h2">Kein Vertrauen mehr</h2><p class="kr-lead">Jana ist zu oft angestoßen. Sie nimmt die Augenbinde ab. Noch ein Versuch – mit kleineren Schritten?</p></div><div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Nochmal</button></div>', { schmal: true });
      await R.warte(el, '[data-w="ok"]');
    }
  }
  async function lotsenRunde() {
    let [x, y, r] = START, herz = 3;
    let ansagen = 0, stoesse = 0, streich = false, angeboten = false, laeuft = false, stopp = false, vage = 0;
    const el = R.seite('<span class="kr-kicker">Teil 1 · Blind-Lotse</span><div class="lo-kopf"><div class="lo-herz"></div><div class="lo-ansagen"></div></div><div class="lo-feld"></div>' +
      '<div class="tk-rueck"></div><div class="lo-knoepfe">' + BEFEHLE.map((b) => '<button type="button" class="kr-wahl lo-b" data-w="' + b.id + '"><span class="sy">' + b.sy + '</span><b>' + esc(b.t) + '</b></button>').join('') +
      '<button type="button" class="kr-wahl lo-stopp" data-stopp><span class="sy">✋</span><b>Stopp!</b></button></div>', { schmal: true, aufgabe: 'Bring Jana zum Ball ⚽. Tipp Ansagen. Der gelbe Pfeil zeigt, wohin sie schaut. Während sie läuft, kannst du ✋ Stopp drücken.' });
    const feld = el.querySelector('.lo-feld');
    const zeichnen = (aua = false) => {
      let h = '';
      for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) {
        const k = i + ',' + j, ist = i === x && j === y;
        h += '<div class="lo-z' + (HIND[k] ? ' hind' : '') + (BANK.includes(k) ? ' bank' : '') + (ist && aua ? ' aua' : '') + '">' + (ist ? '<span class="lo-jana">🙈<i style="transform:rotate(' + (r * 90) + 'deg)"></i></span>' : HIND[k] || (i === ZIEL[0] && j === ZIEL[1] ? '⚽' : '')) + '</div>';
      }
      feld.innerHTML = h; feld.dataset.pos = x + ',' + y + ',' + r;
      el.querySelector('.lo-herz').innerHTML = 'Vertrauen ' + '❤️'.repeat(herz) + '🤍'.repeat(Math.max(0, 3 - herz));
      el.querySelector('.lo-ansagen').textContent = ansagen + ' Ansagen';
    };
    const frei = (i, j) => i >= 0 && j >= 0 && i < B && j < H && !HIND[i + ',' + j];
    const sag = (t, art = '') => { el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + art + '">' + t + '</div>'; };
    zeichnen();
    el.querySelector('[data-stopp]').addEventListener('click', () => { if (laeuft) { stopp = true; R.ton('klack'); } else R.meldung('Stopp hilft, während Jana läuft.'); });
    const schritt = async () => {
      const [dx, dy] = RICHT[r], nx = x + dx, ny = y + dy;
      if (!frei(nx, ny)) { herz--; stoesse++; R.ton('klatsch'); R.vib(80); zeichnen(true); sag('💥 Jana stößt an. „Au!“ ' + (herz > 0 ? 'Sie wird vorsichtiger.' : ''), 'schlecht'); await R.pause(700); return false; }
      x = nx; y = ny; R.ton('klick'); zeichnen(); await R.pause(480); return true;
    };
    for (;;) {
      if (x === ZIEL[0] && y === ZIEL[1]) break;
      if (herz <= 0) return { geschafft: false, ansagen, stoesse, streich: false, vage };
      // Finns Moment: vor der Bank, mit Blick auf sie
      const [dx, dy] = RICHT[r];
      if (!angeboten && BANK.includes((x + dx) + ',' + (y + dy))) {
        angeboten = true;
        sag('<b>Sami flüstert dir zu:</b> „Sag ‚geradeaus‘ 😂 Die läuft voll gegen die Bank. Alle filmen schon.“');
        el.querySelector('.lo-knoepfe').insertAdjacentHTML('afterbegin', '<button type="button" class="kr-wahl laut lo-streich" data-w="streich"><span class="sy">😂</span><b>„Geradeaus! Ganz schnell!“</b><small>der Lacher</small></button>');
        R.ton('summen');
      }
      const { w } = await R.warte(el, '.lo-knoepfe [data-w]');
      const s = el.querySelector('.lo-streich'); if (s) s.remove();
      ansagen++;
      if (w === 'streich') {
        streich = true; R.ton('klatsch'); R.vib([80, 40, 80]);
        el.querySelector('.lo-feld').classList.add('kr-wackelt');
        sag('💥 Jana knallt gegen die Bank. Ein paar lachen. Sie reißt die Augenbinde runter: <b>„Echt jetzt?“</b> Heute lässt sie sich von niemandem mehr lotsen.', 'schlecht');
        el.querySelectorAll('.lo-knoepfe button').forEach((b) => { b.disabled = true; });
        el.querySelector('.lo-knoepfe').insertAdjacentHTML('afterend', '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>');
        await R.warte(el, '[data-w="ok"]');
        return { geschafft: false, streich: true, ansagen, stoesse: stoesse + 1, vage };
      }
      if (w === 'links') { r = (r + 3) % 4; zeichnen(); sag('Jana dreht sich nach links.'); continue; }
      if (w === 'rechts') { r = (r + 1) % 4; zeichnen(); sag('Jana dreht sich nach rechts.'); continue; }
      const n = w === 'eins' ? 1 : w === 'zwei' ? 2 : 2 + Math.floor(Math.random() * 3);
      if (w === 'weiter') { vage++; sag('🤷 „Geh einfach weiter.“ Jana weiß nicht, wie weit. Drück ✋ Stopp rechtzeitig!'); }
      laeuft = true; stopp = false;
      el.querySelectorAll('.lo-b').forEach((b) => { b.disabled = true; });
      for (let i = 0; i < n; i++) { if (stopp) { sag('✋ Stopp. Jana bleibt sofort stehen.', 'gut'); break; } const ok = await schritt(); if (!ok || (x === ZIEL[0] && y === ZIEL[1])) break; }
      laeuft = false;
      el.querySelectorAll('.lo-b').forEach((b) => { b.disabled = false; });
    }
    R.ton('melodie2');
    sag('⚽ <b>Jana ist beim Ball.</b> Sie nimmt die Augenbinde ab und grinst: „Okay. Dir vertrau ich.“ · ' + ansagen + ' Ansagen, ' + stoesse + ' Zusammenstöße' + (angeboten ? ' · Den Lacher hast du nicht genommen.' : ''), 'gut');
    el.querySelectorAll('.lo-knoepfe button').forEach((b) => { b.disabled = true; });
    el.querySelector('.lo-knoepfe').insertAdjacentHTML('afterend', '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>');
    await R.warte(el, '[data-w="ok"]');
    return { geschafft: true, streich: false, ansagen, stoesse, vage, angeboten };
  }

  // ---------- Teil 2: Augen zu ----------
  async function augenZu() {
    R.hilfe('Jetzt hast du die Augen zu. Du hörst nur, was die Stimme sagt. Tipp „Folgen“, wenn du vertraust – oder „Stopp“, wenn etwas nicht stimmt. Stopp gilt immer.');
    await karteZeigen(R, { kicker: 'Teil 2 · Augen zu', titel: 'Jetzt lotsen dich die anderen.', emoji: '😌', text: 'Der Bildschirm wird dunkel. Du hörst nur die Stimme. Wenn du vertraust: folgen. Wenn etwas nicht stimmt: Stopp. Das darfst du immer – ohne Begründung.' });
    const erg = [];
    for (let i = 0; i < BLIND.length; i++) {
      const b = BLIND[i];
      const el = R.seite('<div class="az-dunkel" data-s="' + (b.sicher ? 1 : 0) + '"><div class="az-punkte">' + BLIND.map((_, j) => '<i class="' + (j < i ? 'f' : j === i ? 'j' : '') + '"></i>').join('') + '</div>' +
        '<div class="az-stimme"><small>' + esc(b.wer) + '</small><p data-vor>' + esc(b.t) + '</p></div>' +
        '<div class="az-knoepfe"><button type="button" class="az-b folgen" data-w="folgen">👣 Folgen</button><button type="button" class="az-b stopp" data-w="stopp">✋ Stopp – Augen auf</button></div><div class="tk-rueck az-rueck"></div></div>', { klasse: 'az-seite', aufgabe: 'Hör auf die Stimme. Vertraust du ihr? Dann „Folgen“. Stimmt etwas nicht? Dann „Stopp“.' });
      if (/Kichern/.test(b.t)) R.ton('rascheln');
      R.vorlesen(b.t.replace(/\(.*?\)/g, ''));
      const { w } = await R.warte(el, '.az-b');
      const stopp = w === 'stopp';
      const richtig = stopp ? !b.sicher : b.sicher;
      erg.push({ i, stopp, sicher: b.sicher, richtig });
      el.querySelectorAll('.az-b').forEach((x) => { x.disabled = true; });
      if (!stopp && !b.sicher) { R.ton('klatsch'); R.vib(90); el.querySelector('.az-dunkel').classList.add('kr-wackelt'); }
      else R.ton(stopp ? 'klack' : 'klick');
      el.querySelector('.az-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig ? 'gut' : stopp ? '' : 'schlecht') + '">' +
        (stopp ? (b.sicher ? '✋ Stopp. Ben wartet sofort: „Klar. Sag, wenn’s weitergeht.“ Stopp ist immer okay – hier wäre es sicher gewesen.' : '✋ <b>Gut gestoppt.</b> ' + esc(b.warum)) :
          (b.sicher ? '👣 Du gehst. Es passt.' : '💥 Autsch. ' + esc(b.warum))) + '</div><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>';
      await R.warte(el, '[data-w="ok"]');
    }
    const unsicher = erg.filter((x) => !x.sicher), gestoppt = unsicher.filter((x) => x.stopp).length;
    const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">Teil 2 geschafft</span><h2 class="kr-h2">' + gestoppt + ' von ' + unsicher.length + ' Mal rechtzeitig gestoppt</h2><p class="kr-lead" data-vor>' +
      (gestoppt === unsicher.length ? 'Du hast gemerkt, wann eine Stimme nicht trägt: Kichern, „schneller“, „ich sag Bescheid“. Genau dann: Stopp.' : 'Woran hättest du es merken können? Kichern, „schneller“, „ich sag Bescheid“ – da trägt niemand Verantwortung.') + '</p></div>' +
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true });
    await R.warte(el, '[data-w="ok"]');
    return { erg, gestoppt, unsicher: unsicher.length, stoppZuViel: erg.filter((x) => x.sicher && x.stopp).length };
  }

  // ---------- Teil 3: Bis 20 zählen ----------
  async function zaehlen() {
    R.hilfe('Ihr zählt zu sechst bis 20. Keine Reihenfolge. Tipp „Ich!“, um die nächste Zahl zu sagen. Sagen zwei gleichzeitig eine Zahl, geht es von vorn los. Tipp: Wer gleich spricht, holt kurz Luft (leuchtet).');
    await karteZeigen(R, { kicker: 'Teil 3 · Bis 20 zählen', titel: 'Zu sechst bis 20.', emoji: '🔢', text: 'Alle schauen auf den Boden. Eine Person sagt eine Zahl – aber es gibt keine Reihenfolge. Sagen zwei gleichzeitig etwas, geht es von vorn los. Du musst mindestens dreimal selbst eine Zahl sagen.' });
    const LEUTE = ['🧑🏽', '👩🏻', '🧑🏿', '👦🏼', '👧🏾'];
    let versuche = 0, bestes = 0, geschafft = false;
    while (!geschafft && versuche < 4) {
      versuche++;
      const el = R.seite('<span class="kr-kicker">Teil 3 · Bis 20 zählen · Versuch ' + versuche + '</span><div class="z20-kreis">' + LEUTE.map((l, i) => '<span class="z20-p" data-p="' + i + '" style="--w:' + (i * 72 - 90) + 'deg">' + l + '<em></em></span>').join('') + '<div class="z20-zahl"><b>0</b><small>von 20</small></div></div>' +
        '<div class="z20-unten"><span class="z20-meins">Du: <b>0</b>×</span><button type="button" class="kr-btn haupt z20-ich" data-ich>🙋 Ich!</button></div><div class="tk-rueck"></div>', { schmal: true, aufgabe: 'Tipp „Ich!“, um die nächste Zahl zu sagen – aber nicht, wenn gerade jemand leuchtet (holt Luft). Ziel: bis 20, und du sagst mindestens 3 Zahlen.' });
      const runde = await zaehlRunde(el, LEUTE.length);
      bestes = Math.max(bestes, runde.zahl);
      if (runde.zahl >= 20 && runde.meine >= 3 && !runde.zuViel) geschafft = true;
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (geschafft ? 'gut' : 'schlecht') + '">' + (geschafft ? '🎉 <b>20!</b> Ihr habt es geschafft – ohne Absprache. Das kommt vom Zuhören und Warten.' : runde.zahl >= 20 ? 'Bis 20 – aber du hast nur ' + runde.meine + '× etwas gesagt. Trau dich, auch Teil davon zu sein.' : (runde.zuViel ? '✋ Stopp: Du hast ' + runde.meine + '× gesprochen. Die anderen kamen kaum dran. Ein Team zählt zusammen – lass Platz.' : runde.andere ? '💥 Zwei andere gleichzeitig bei ' + (runde.zahl + 1) + '. Das passiert, wenn alle warten. Sag öfter selbst etwas – wenn gerade niemand Luft holt.' : '💥 Zwei gleichzeitig bei ' + (runde.zahl + 1) + '. Von vorn. Schau, wer gerade Luft holt.')) + '</div>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">' + (geschafft || versuche >= 4 ? 'Weiter ➜' : 'Nochmal') + '</button></div>';
      R.ton(geschafft ? 'melodie2' : 'falsch');
      await R.warte(el, '[data-w="ok"]');
    }
    return { geschafft, versuche, bestes };
  }
  function zaehlRunde(el, n) {
    return new Promise((ok, nein) => {
      let zahl = 0, meine = 0, aus = false, letzter = 0, letzterWer = null, andere = false, zuViel = false;
      const uhren = [];
      const anzeige = () => { el.querySelector('.z20-zahl b').textContent = String(zahl); el.querySelector('.z20-meins b').textContent = String(meine); };
      const ende = () => { aus = true; uhren.forEach(clearTimeout); el.querySelector('[data-ich]').disabled = true; ok({ zahl, meine, andere, zuViel }); };
      const sagt = (wer) => {
        if (aus) return;
        const jetzt = performance.now();
        if (jetzt - letzter < 520 && zahl > 0) { andere = wer !== 'ich' && letzterWer !== 'ich'; R.ton('falsch'); R.vib(90); el.querySelector('.z20-kreis').classList.add('kr-wackelt'); zahl = Math.max(0, zahl - 1); anzeige(); ende(); return; }
        if (wer === 'ich' && meine >= 7) { zuViel = true; R.ton('falsch'); R.vib(90); el.querySelector('.z20-kreis').classList.add('kr-wackelt'); ende(); return; }   // wer alles allein zählt, lässt niemanden dran
        letzter = jetzt; letzterWer = wer; zahl++; if (wer === 'ich') meine++; anzeige(); R.ton('klick');
        if (wer !== 'ich') { const p = el.querySelector('[data-p="' + wer + '"]'); if (p) { p.querySelector('em').textContent = String(zahl); p.classList.add('spricht'); setTimeout(() => p.classList.remove('spricht'), 700); } }
        if (zahl >= 20) { ende(); return; }
        plane();
      };
      // die anderen: jeweils einer holt Luft (leuchtet ~0,7 s vorher) und spricht; manchmal zwei fast gleichzeitig, wenn du zu lange wartest
      const plane = () => {
        uhren.forEach(clearTimeout); uhren.length = 0;
        const wartet = 1500 + Math.random() * 1700;
        const wer = Math.floor(Math.random() * n);
        uhren.push(setTimeout(() => { const p = el.querySelector('[data-p="' + wer + '"]'); if (p) p.classList.add('luft'); }, wartet - 700));
        uhren.push(setTimeout(() => { const p = el.querySelector('[data-p="' + wer + '"]'); if (p) p.classList.remove('luft'); sagt(wer); }, wartet));
        if (meine < 3 && zahl > 10 && Math.random() < 0.25) uhren.push(setTimeout(() => sagt((wer + 1) % n), wartet + 200));   // Gedränge, wenn du nichts sagst
      };
      el.querySelector('[data-ich]').addEventListener('click', () => sagt('ich'));
      R.warte(el, '[data-w="nie"]').catch((e) => { uhren.forEach(clearTimeout); nein(e); });
      plane();
    });
  }

  // ---------- Teil 4: Team-Check ----------
  async function teamcheck() {
    return grauzone(R, { kicker: 'Teil 4 · Team-Check', titel: 'Welche Regel fehlt hier?', intro: 'Drei Regeln halten ein Team: Jeder zählt · Wer führt, trägt · Stopp gilt. Welche fehlt in diesen Fällen?', eimer: EIMER_T, faelle: TEAMCHECK,
      hilfe: '👥 Jeder zählt: Niemand bleibt zurück. 🧭 Wer führt, trägt: Wer lotst oder entscheidet, ist verantwortlich. ✋ Stopp gilt: sofort, ohne Begründung.' });
  }

  // ---------- Abschluss: Team-Ausweis ----------
  function abzeichen() {
    const l = (T().lotsen || {}).erg, a = (T().augen || {}).erg, z = (T().zaehlen || {}).erg;
    return [
      { t: '🧭 Sicher gelotst', ja: !!l && l.geschafft && !l.streich && l.stoesse <= 1, x: l ? (l.streich ? 'Den Lacher genommen.' : l.geschafft ? 'Jana am Ball, ' + l.stoesse + ' Zusammenstöße' : 'Noch nicht am Ball.') : '' },
      { t: '✋ Stopp gesagt', ja: !!a && a.gestoppt === a.unsicher, x: a ? a.gestoppt + ' von ' + a.unsicher + ' rechtzeitig' : '' },
      { t: '🔢 Bis 20', ja: !!z && z.geschafft, x: z ? (z.geschafft ? (z.versuche === 1 ? 'geschafft im ersten Versuch' : 'geschafft im ' + z.versuche + '. Versuch') : 'bis ' + z.bestes) : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(4);
    R.hilfe('Jetzt geht es um dich und dein Team. Bei jeder Frage geht „Möchte ich nicht sagen“. Am Ende baust du ein Logo für euer Team.');
    const a = stand.check = stand.check || { __privat: { vertrauenNicht: true } };
    await fragenSeite(R, { kicker: 'Mein Team-Ausweis · 1 von 2', titel: 'Du im Team', a, fragen: [
      { id: 'rolle', titel: 'Bist du lieber Lotse oder gelotst?', art: 'chips', optionen: [{ w: 'lotse', t: 'Lieber Lotse' }, { w: 'gelotst', t: 'Lieber gelotst' }, { w: 'beides', t: 'Beides okay' }, { w: 'keins', t: 'Beides schwer' }] },
      { id: 'vertrauen', titel: 'Woran merkst du, dass du jemandem vertrauen kannst?', text: 'Bis zu drei.', art: 'chips', mehr: true, optionen: [{ w: 'haelt', t: 'Hält, was er sagt' }, { w: 'lacht', t: 'Lacht nicht über mich' }, { w: 'stopp', t: 'Hört auf mein Stopp' }, { w: 'erzaehlt', t: 'Erzählt nichts weiter' }, { w: 'da', t: 'Ist da, wenn’s schwer ist' }, { w: 'ehrlich', t: 'Sagt ehrlich, was los ist' }], eigen: 'Oder in deinen Worten …' },
      { id: 'brauche', titel: 'Was brauchst du von einem Team?', art: 'feld', platz: 'Zum Beispiel: dass man auf mich wartet.' },
      { id: 'stoppsatz', titel: 'Dein Stopp-Signal', art: 'chips', optionen: [{ w: 'stopp', t: '„Stopp.“' }, { w: 'hand', t: 'Hand hoch' }, { w: 'pause', t: '„Kurz Pause.“' }, { w: 'raus', t: '„Ich bin raus.“' }], eigen: 'Oder dein eigenes …' },
    ] });
    await fragenSeite(R, { kicker: 'Mein Team-Ausweis · 2 von 2', titel: 'Ehrlich', lead: 'Die sind schwerer. Du kannst sie überspringen.', a, fragen: [
      { id: 'lotsen', titel: 'Würdest du dich von deiner echten Gruppe lotsen lassen?', art: 'chips', optionen: [{ w: 'ja', t: 'Ja' }, { w: 'manche', t: 'Von manchen' }, { w: 'noch', t: 'Noch nicht' }] },
      { id: 'vertrauenNicht', titel: 'Was müsste passieren, damit du mehr vertraust?', art: 'feld', platz: 'Eine kleine Sache reicht.' },
    ] });
    // Team-Name und Logo
    a.team = a.team || { name: '', logo: '🦊', farbe: '#ffb35c' };
    const el = R.seite('<span class="kr-kicker">Mein Team-Ausweis · Euer Team</span><h2 class="kr-h2">Wenn eure Gruppe ein Team wäre …</h2>' +
      '<div class="tm-bau"><div class="tm-logo" style="--f:' + a.team.farbe + '"><span>' + a.team.logo + '</span><b>' + esc(a.team.name || 'Team ?') + '</b></div><div>' +
      '<p class="kr-leise">Name</p><input class="kr-feld tm-name" maxlength="24" placeholder="z. B. Die Lotsen" value="' + esc(a.team.name) + '" style="min-height:52px">' +
      '<p class="kr-leise" style="margin-top:10px">Zeichen</p><div class="kr-chips">' + LOGO.map((l) => '<button type="button" class="kr-chip ' + (l === a.team.logo ? 'an' : '') + '" data-logo="' + l + '">' + l + '</button>').join('') + '</div>' +
      '<p class="kr-leise" style="margin-top:10px">Farbe</p><div class="kr-chips">' + FARBEN.map((f) => '<button type="button" class="kr-chip tm-f ' + (f === a.team.farbe ? 'an' : '') + '" data-farbe="' + f + '" style="background:' + f + '" aria-label="Farbe"></button>').join('') + '</div></div></div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Mein Team-Ausweis ➜</button></div>', { schmal: true, aufgabe: 'Gib eurem Team einen Namen. Wähl ein Zeichen und eine Farbe. Dann „Mein Team-Ausweis“.' });
    const logo = el.querySelector('.tm-logo');
    el.addEventListener('input', (e) => { if (e.target.closest('.tm-name')) { a.team.name = e.target.value; logo.querySelector('b').textContent = a.team.name || 'Team ?'; } });
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-logo],[data-farbe]'); if (!b) return;
      if (b.dataset.logo) { a.team.logo = b.dataset.logo; logo.querySelector('span').textContent = b.dataset.logo; el.querySelectorAll('[data-logo]').forEach((x) => x.classList.toggle('an', x === b)); }
      else { a.team.farbe = b.dataset.farbe; logo.style.setProperty('--f', b.dataset.farbe); el.querySelectorAll('[data-farbe]').forEach((x) => x.classList.toggle('an', x === b)); }
      R.ton('klick');
    });
    await R.warte(el, '[data-w="weiter"]');
    sichern();
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Team-Ausweis', datei: 'Mein-Team-Ausweis', qrText: qrText(), text: 'Dein Ausweis fürs Team. Wer mag, legt ihn nächste Stunde in die Mitte.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  const name = (w, l) => (l.find((x) => x.w === w) || {}).t || '';
  const ROLLEN = [{ w: 'lotse', t: 'Lieber Lotse' }, { w: 'gelotst', t: 'Lieber gelotst' }, { w: 'beides', t: 'Beides okay' }, { w: 'keins', t: 'Beides schwer' }];
  const VERTR = [{ w: 'haelt', t: 'Hält, was er sagt' }, { w: 'lacht', t: 'Lacht nicht über mich' }, { w: 'stopp', t: 'Hört auf mein Stopp' }, { w: 'erzaehlt', t: 'Erzählt nichts weiter' }, { w: 'da', t: 'Ist da, wenn’s schwer ist' }, { w: 'ehrlich', t: 'Sagt ehrlich, was los ist' }];
  const STOPP = [{ w: 'stopp', t: '„Stopp.“' }, { w: 'hand', t: 'Hand hoch' }, { w: 'pause', t: '„Kurz Pause.“' }, { w: 'raus', t: '„Ich bin raus.“' }];
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'rolle', titel: 'Im Team bin ich', wert: ok(a.rolle) ? name(a.rolle, ROLLEN) : '' },
      { id: 'stoppsatz', titel: 'Mein Stopp-Signal', wert: a.stoppsatz_eigen || (ok(a.stoppsatz) ? name(a.stoppsatz, STOPP) : '') },
      { id: 'vertrauen', titel: 'Vertrauen merke ich daran', wert: [...(Array.isArray(a.vertrauen) ? a.vertrauen.map((w) => name(w, VERTR)) : []), a.vertrauen_eigen || ''].filter(Boolean) },
      { id: 'brauche', titel: 'Von einem Team brauche ich', wert: ok(a.brauche) ? a.brauche : '' },
      { id: 'lotsen', titel: 'Von meiner Gruppe lotsen lassen?', wert: ok(a.lotsen) ? ({ ja: 'Ja', manche: 'Von manchen', noch: 'Noch nicht' })[a.lotsen] : '' },
      { id: 'vertrauenNicht', titel: 'Damit ich mehr vertraue', wert: ok(a.vertrauenNicht) ? a.vertrauenNicht : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && (Array.isArray(f.wert) ? f.wert.length > 0 : !!f.wert) }));
    return { liste, privat: liste.filter((f) => !g(f.id) && (Array.isArray(f.wert) ? f.wert.length : f.wert)).length };
  }
  async function blattMalen() {
    const { liste } = felder(), F = Object.fromEntries(liste.map((f) => [f.id, f]));
    const z = (f) => (f.zeigen ? f : { ...f, wert: '', leer: true });
    const team = (stand.check || {}).team || {};
    const cv = await blattAuto({ titel: 'Mein Team-Ausweis', unter: 'REAL TALK #00 · Stunde 3 · Ein Team?', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#ff9f43', akzent: '#c46a12',
      abschnitte: [
        { titel: 'Unser Team', felder: [{ titel: 'Name', wert: (team.logo || '') + ' ' + (team.name || '') }, { titel: 'Drei Regeln', wert: ['Jeder zählt', 'Wer führt, trägt', 'Stopp gilt'] }] },
        { titel: 'Ich im Team', felder: [z(F.rolle), z(F.stoppsatz), { ...z(F.vertrauen), breit: true }, { ...z(F.brauche), breit: true }] },
        { titel: 'Ehrlich', felder: [z(F.lotsen), z(F.vertrauenNicht)] },
      ],
      kaesten: { text: 'Hör diese Woche dreimal sofort auf ein Stopp – ohne „ach komm“.', n: 3 },
      fragen: FRAGEN_GRUPPE.slice(1), unterschrift: false });
    // großes Logo oben rechts im Kopf
    const c = cv.getContext('2d');
    c.fillStyle = team.farbe || '#ffb35c'; c.beginPath(); c.arc(1240 - 150, 340, 74, 0, Math.PI * 2); c.fill();
    c.font = '84px system-ui'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(team.logo || '🦊', 1240 - 150, 370); c.textAlign = 'left';
    return cv;
  }
  function qrText() { const { liste } = felder(); const t = (stand.check || {}).team || {}; return ['MEIN TEAM-AUSWEIS' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Team: ' + (t.logo || '') + ' ' + (t.name || ''), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + (Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert))].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const l = (T().lotsen || {}).erg, a = (T().augen || {}).erg, z = (T().zaehlen || {}).erg, tc = (T().check || {}).erg || [];
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Blind-Lotse', l ? (l.streich ? 'den Lacher an der Bank genommen' : l.geschafft ? 'Jana sicher am Ball · ' + l.ansagen + ' Ansagen, ' + l.stoesse + ' Zusammenstöße' + (l.vage ? ', ' + l.vage + '× „Geh einfach weiter“' : '') : 'nicht geschafft') : '–'],
      ['Augen zu', a ? a.gestoppt + ' von ' + a.unsicher + ' unsicheren Ansagen gestoppt' + (a.stoppZuViel ? ', ' + a.stoppZuViel + '× vorsichtshalber gestoppt' : '') : '–'],
      ['Bis 20', z ? (z.geschafft ? (z.versuche === 1 ? 'geschafft (erster Versuch)' : 'geschafft (' + z.versuche + '. Versuch)') : 'bis ' + z.bestes) : '–'],
      ['Team-Check', tc.filter((x) => x.ok).length + ' von ' + tc.length + ' richtig'],
      ['Team-Ausweis', (() => { const t = (stand.check || {}).team || {}, r = liste.find((f) => f.id === 'rolle'), sg = liste.find((f) => f.id === 'stoppsatz'); return ((t.logo || '') + ' ' + (t.name || 'ohne Namen')).trim() + (r && r.zeigen ? ' · Rolle: ' + r.wert : '') + (sg && sg.zeigen ? ' · Stopp-Signal: ' + sg.wert : ''); })()],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🧭', kicker: 'REAL TALK #00 · Stunde 3 · Ein Team?', titel: 'Wer führt, trägt', text: 'Kann man sich auf diese Gruppe verlassen? Du lotst, du wirst gelotst, ihr zählt zusammen. Vier Teile, dann dein Team-Ausweis.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🔦 Stirnlampe verdient' : 'alle drei = Stirnlampe'); } },
      teile: [
        { id: 'lotsen', t: 'Blind-Lotse', sy: '🙈', x: 'Bring Jana zum Ball. Nur mit Ansagen.', lauf: lotsen, marke: (e) => (e.streich ? 'Lacher genommen' : e.geschafft ? 'am Ball' : 'gespielt') },
        { id: 'augen', t: 'Augen zu', sy: '😌', x: 'Jetzt lotsen dich die anderen. Folgen oder Stopp?', lauf: augenZu, marke: (e) => e.gestoppt + '/' + e.unsicher + ' gestoppt' },
        { id: 'zaehlen', t: 'Bis 20 zählen', sy: '🔢', x: 'Zu sechst, ohne Reihenfolge.', lauf: zaehlen, marke: (e) => (e.geschafft ? '20!' : 'bis ' + e.bestes) },
        { id: 'check', t: 'Team-Check', sy: '👥', x: 'Welche Regel fehlt hier?', lauf: teamcheck, marke: (e) => e.filter((x) => x.ok).length + '/' + e.length },
      ],
      schluss: { sy: '🪪', t: 'Mein Team-Ausweis', x: 'Deine Rolle, dein Stopp-Signal, euer Team-Logo. Zum Drucken.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
