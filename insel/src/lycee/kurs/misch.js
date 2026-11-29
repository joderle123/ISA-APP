// MISCH-10 „Der Deckel“ – REAL TALK #02, Stunde 4 „Wut ist der Deckel“. Auftrag 29.11.2026.
// Die Stunde: Gefühle kommen gemischt (Ines’ Torte). Unter einem wütenden Satz sitzt oft etwas anderes – Scham, Angst,
// Trauer, Enttäuschung, Eifersucht, hilflos. Der Wut-Übersetzer zum Aufklappen. Das Spiel macht daraus:
//   1 Ines’ Torte – vier Regler, eine Torte: so groß wie ihre Gefühle. Muss Ines sich entscheiden?
//   2 Der Wut-Übersetzer – acht laute Sätze. Was liegt darunter? Aufdecken, wie die Gruppe gelegt hat.
//   3 Amira und Chloé – „Dann geh doch!“ Antworte auf das, was unter der Wut liegt – und hilf beiden, es zu sagen.
// Dann: deine eigene Klappkarte – oben der laute Satz, unten, was darunter ist. Das Blatt ist zum Knicken gemacht.
// Fakt: Larsen, McGraw & Cacioppo 2001 (JPSP) – Studierende beim Auszug: froh und traurig gleichzeitig.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'MISCH-10';
const TORTE = [
  { id: 'freude', t: 'Freude', farbe: '#ffd166', warum: 'Größeres Zimmer, eigener Balkon.' },
  { id: 'wut', t: 'Wut', farbe: '#ff6b5e', warum: 'Keiner hat sie gefragt.' },
  { id: 'trauer', t: 'Trauer', farbe: '#5aa9ff', warum: 'Ihre Freundin im alten Haus.' },
  { id: 'angst', t: 'Angst', farbe: '#9aa3b5', warum: 'Dass sich die beiden wieder trennen.' },
];
export const DARUNTER = [
  { id: 'scham', t: 'Scham', sy: '🫣' }, { id: 'angst', t: 'Angst', sy: '😨' }, { id: 'trauer', t: 'Trauer', sy: '😢' },
  { id: 'enttaeuscht', t: 'Enttäuschung', sy: '😞' }, { id: 'eifersucht', t: 'Eifersucht', sy: '😒' }, { id: 'hilflos', t: 'hilflos', sy: '🫠' },
];
const D = Object.fromEntries(DARUNTER.map((d) => [d.id, d]));
export const WUTKARTEN = [
  { id: 'mannschaft', laut: 'Lass mich!', was: 'nicht in die Mannschaft gewählt', oft: ['scham', 'enttaeuscht'], npc: ['scham', 'scham', 'trauer', 'enttaeuscht'] },
  { id: 'spiel', laut: 'Mir doch egal!', was: 'Papa kommt nicht zum Spiel', oft: ['enttaeuscht', 'trauer'], npc: ['enttaeuscht', 'trauer', 'trauer', 'enttaeuscht'] },
  { id: 'fehler', laut: 'Lacht nicht!', was: 'ein Fehler vor allen', oft: ['scham'], npc: ['scham', 'scham', 'scham', 'angst'] },
  { id: 'wegzug', laut: 'Dann geh doch!', was: 'der beste Freund zieht weg', oft: ['trauer'], npc: ['trauer', 'trauer', 'angst', 'trauer'] },
  { id: 'termin', laut: 'Nie sagt mir jemand was!', was: 'morgen ein Termin, keiner erklärt was', oft: ['angst', 'hilflos'], npc: ['angst', 'hilflos', 'angst', 'hilflos'] },
  { id: 'note', laut: 'Ist doch egal, die Note!', was: 'alle haben eine bessere Note', oft: ['scham'], npc: ['scham', 'scham', 'enttaeuscht', 'scham'] },
  { id: 'freundin', laut: 'Hau ab!', was: 'die beste Freundin sitzt jetzt bei einer anderen', oft: ['eifersucht'], npc: ['eifersucht', 'eifersucht', 'trauer', 'eifersucht'] },
  { id: 'schwester', laut: 'Du nervst!', was: 'die kleine Schwester darf mit, du nicht', oft: ['eifersucht', 'enttaeuscht'], npc: ['eifersucht', 'enttaeuscht', 'eifersucht', 'enttaeuscht'] },
];
const NPC = ['Lea', 'Tom', 'Malik', 'Ben'];
const AMIRA = { haut: '#a8754a', haar: '#1b1410', oben: '#7a3fb0' }, CHLOE = { haut: '#f0cfae', haar: '#b5651d', oben: '#2f9c6b' };
const LAUTE = ['Lass mich!', 'Mir doch egal!', 'Lacht nicht!', 'Dann geh doch!', 'Hau ab!', 'Du nervst!', 'Ist doch egal!', 'Nie sagt mir jemand was!'];
const FRAGEN_GRUPPE = ['Was ist leichter zu zeigen – die Wut oder das darunter?', 'Welche Wut-Karte hat euch überrascht?', 'Hattet ihr schon mal zwei Gefühle gleichzeitig, die nicht zusammenpassen?'];

export function mischSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const unterText = (id) => ({ scham: 'beschämt', angst: 'ängstlich', trauer: 'traurig', enttaeuscht: 'enttäuscht', eifersucht: 'eifersüchtig', hilflos: 'hilflos' })[id] || '';
  const torteSvg = (w, px = 220) => {
    const sum = TORTE.reduce((s, t) => s + (w[t.id] || 0), 0) || 1; let a = -Math.PI / 2; const r = 100;
    const teile = TORTE.filter((t) => w[t.id] > 0).map((t) => {
      const b = (w[t.id] / sum) * Math.PI * 2, a2 = a + b;
      const pfad = b >= Math.PI * 2 - 0.001 ? '<circle cx="110" cy="110" r="' + r + '" fill="' + t.farbe + '"/>' : '<path d="M110 110 L' + (110 + r * Math.cos(a)) + ' ' + (110 + r * Math.sin(a)) + ' A' + r + ' ' + r + ' 0 ' + (b > Math.PI ? 1 : 0) + ' 1 ' + (110 + r * Math.cos(a2)) + ' ' + (110 + r * Math.sin(a2)) + ' Z" fill="' + t.farbe + '" stroke="#10131f" stroke-width="2"/>';
      a = a2; return pfad;
    }).join('');
    return '<svg class="mi-torte" viewBox="0 0 220 220" width="' + px + '" height="' + px + '"><circle cx="110" cy="110" r="102" fill="rgba(255,255,255,.06)"/>' + teile + '</svg>';
  };

  // ---------- Teil 1: Ines’ Torte ----------
  async function torte() {
    R.hilfe('Schieb die vier Regler: Je größer ein Gefühl bei Ines ist, desto größer sein Stück. Es gibt keine richtige Torte.');
    await R.einmal('torte', { emoji: '🥧', titel: 'Die Gefühls-Torte', punkte: ['Gefühle kommen oft gemischt – mehrere gleichzeitig.', 'Lies Ines’ Geschichte.', 'Schieb die vier Regler: So groß wie das Gefühl ist, so groß wird sein Stück.', 'Es gibt keine richtige Torte.'] });
    const w = stand.torte = stand.torte || { freude: 3, wut: 0, trauer: 0, angst: 0 };
    const el = R.seite('<span class="kr-kicker">Teil 1 · Ines’ Torte</span><div class="gz-fall"><span class="sy">📦</span><p data-vor>Ines, 13, zieht um. Größeres Zimmer, eigener Balkon. Alle sagen: „Freu dich doch!“ Ines freut sich. Ein bisschen. Sie ist auch wütend, weil keiner sie gefragt hat. Traurig wegen ihrer Freundin im alten Haus. Und sie hat Angst, dass ihre Mutter und deren Freund sich wieder trennen.</p></div>' +
      '<div class="mi-torten"><div class="mi-bild">' + torteSvg(w) + '</div><div class="mi-regler">' + TORTE.map((t) => '<label style="--tf:' + t.farbe + '"><span><b>' + t.t + '</b><small>' + esc(t.warum) + '</small></span><input type="range" min="0" max="10" step="1" value="' + (w[t.id] || 0) + '" data-t="' + t.id + '"><em>' + (w[t.id] || 0) + '</em></label>').join('') + '</div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="fertig">Das ist Ines’ Torte ➜</button></div>', { schmal: true, aufgabe: 'Lies Ines’ Geschichte. Schieb die vier Regler so, wie groß jedes Gefühl bei Ines ist. Dann „Das ist Ines’ Torte“.' });
    el.addEventListener('input', (e) => { const i = e.target.closest('[data-t]'); if (!i) return; w[i.dataset.t] = +i.value; i.parentElement.querySelector('em').textContent = i.value; el.querySelector('.mi-bild').innerHTML = torteSvg(w); sichern(); });
    await R.warte(el, '[data-w="fertig"]');
    const anz = TORTE.filter((t) => w[t.id] > 0).length;
    el.querySelectorAll('input[type="range"]').forEach((i) => { i.disabled = true; });
    el.querySelector('.tk-rueck').innerHTML = (anz < 4 ? '<div class="kr-hinweis">In deiner Torte ' + (anz === 1 ? 'ist nur ein Gefühl' : 'sind ' + anz + ' Gefühle') + '. Lies nochmal: Bei Ines sind es vier. Alle echt, alle gleichzeitig.</div>' : '<div class="kr-hinweis gut">✓ <b>Vier Gefühle in einer Torte.</b> Alle echt, alle gleichzeitig.</div>') +
      R.fakt('Forschende haben Studierende an dem Tag befragt, an dem sie aus ihrem Wohnheim ausgezogen sind. Viele fühlten sich gleichzeitig froh und traurig. Gemischte Gefühle sind normal – gerade bei großen Veränderungen.', 'Larsen, McGraw & Cacioppo, 2001, Journal of Personality and Social Psychology') +
      '<h3 class="kt-frage">Alle sagen: „Freu dich doch!“ Muss Ines sich für ein Gefühl entscheiden?</h3><div class="kr-raster">' + [['nein', 'Nein. Alle Gefühle sind echt.'], ['ja', 'Ja. Sie übertreibt.']].map(([v, t]) => '<button type="button" class="kr-wahl" data-w="' + v + '"><b>' + t + '</b></button>').join('') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.aufgabe('Lies den Fakt. Dann beantworte die Frage: Muss Ines sich entscheiden?');
    R.ton('pling');
    const ent = (await R.warte(el, '.kr-raster [data-w]')).w;
    el.querySelectorAll('.kr-raster .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === ent); });
    el.querySelector('.tk-knoepfe').innerHTML = '<div class="kr-hinweis ' + (ent === 'nein' ? 'gut' : '') + '" style="flex:1">' + (ent === 'nein' ? '✓ Genau. „Freu dich doch!“ macht drei Gefühle unsichtbar – weg sind sie nicht.' : 'Hm. Ines übertreibt nicht. Wer nur die Freude zeigen darf, versteckt den Rest – und der kommt später raus.') + '</div><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies die Antwort. Dann tipp „Weiter“.');
    R.ton(ent === 'nein' ? 'melodie2' : 'klick');
    await R.warte(el, '[data-w="ok"]');
    return { anz, ent, torte: { ...w } };
  }

  // ---------- Teil 2: Der Wut-Übersetzer ----------
  async function uebersetzer() {
    R.hilfe('Lies den lauten Satz und was passiert ist. Tipp, was darunter liegen könnte. Dann deckst du auf, wie die anderen gelegt haben.');
    await R.einmal('wutkarte', { emoji: '🔄', titel: 'Der Wut-Übersetzer', punkte: ['Oben auf der Karte steht ein lauter, wütender Satz.', 'Darunter steht, was passiert ist.', 'Tipp, was unter der Wut liegen könnte: Scham, Angst, Trauer, Enttäuschung, Eifersucht oder hilflos.', 'Dann dreht sich die Karte um – und du siehst, wie Lea, Tom, Malik und Ben gelegt haben.'] });
    const erg = [];
    for (const k of WUTKARTEN) {
      const el = R.seite('<span class="kr-kicker">Teil 2 · Der Wut-Übersetzer · ' + (erg.length + 1) + ' von 8</span>' +
        '<div class="mi-karte"><div class="mi-innen"><div class="mi-vorne"><p class="mi-laut">„' + esc(k.laut) + '“</p><small>' + esc(k.was) + '</small></div><div class="mi-hinten"><small>Darunter …</small><p class="mi-unten"></p></div></div></div>' +
        '<h3 class="kt-frage">Was liegt unter der Wut?</h3><div class="mi-darunter">' + DARUNTER.map((d) => '<button type="button" class="kr-chip" data-d="' + d.id + '">' + d.sy + ' ' + d.t + '</button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den lauten Satz und was passiert ist. Tipp, was darunter liegen könnte.' });
      const wahl = (await R.warte(el, '.mi-darunter [data-d]')).knopf.dataset.d;
      el.querySelectorAll('.mi-darunter [data-d]').forEach((b) => { b.disabled = true; b.classList.toggle('an', b.dataset.d === wahl); });
      el.querySelector('.mi-unten').textContent = 'Ich bin auch ' + unterText(wahl) + '.';
      el.querySelector('.mi-karte').classList.add('gedreht');
      R.ton('klack');
      await R.pause(500);
      const alle = [...k.npc, wahl];
      const z = {}; alle.forEach((d) => { z[d] = (z[d] || 0) + 1; });
      const oft = k.oft.includes(wahl);
      el.querySelector('.tk-rueck').innerHTML = '<div class="mi-gelegt">' + NPC.map((n, i) => '<span>' + n + ': ' + D[k.npc[i]].sy + ' ' + D[k.npc[i]].t + '</span>').join('') + '<span class="ich">Du: ' + D[wahl].sy + ' ' + D[wahl].t + '</span></div>' +
        '<div class="kr-hinweis ' + (oft ? 'gut' : '') + '">' + (oft ? '✓ <b>Das legen viele.</b> ' : '<b>Kann auch sein.</b> Häufig gelegt: ' + k.oft.map((o) => D[o].t).join(' oder ') + '. ') + 'Die Wut ist echt – darunter liegt noch mehr.</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 7 ? 'Nächste Karte ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Schau, wie die anderen gelegt haben. Dann tipp „' + (erg.length < 7 ? 'Nächste Karte' : 'Weiter') + '“.');
      R.ton(oft ? 'pling' : 'klick');
      el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await R.warte(el, '[data-w="ok"]');
      erg.push({ id: k.id, wahl, oft });
    }
    const zaehl = {}; erg.forEach((x) => { zaehl[x.wahl] = (zaehl[x.wahl] || 0) + 1; });
    const meist = Object.keys(zaehl).sort((a, b) => zaehl[b] - zaehl[a])[0];
    return { erg, oft: erg.filter((x) => x.oft).length, meist };
  }

  // ---------- Teil 3: Amira und Chloé ----------
  async function amira() {
    R.hilfe('Amira ist wütend. Antworte nicht auf die Wut, sondern auf das, was darunter liegt. Dann hilfst du beiden, es sich zu sagen.');
    const fig = (look, g, sag, laut) => '<div class="tk-figur">' + figurSvg(look, g, { px: 140, wackeln: !!laut }) + (sag ? '<div class="kr-sprech' + (laut ? ' laut' : '') + '">' + esc(sag) + '</div>' : '') + '</div>';
    // Szene 1
    let el = R.seite('<span class="kr-kicker">Teil 3 · Amira und Chloé</span><div class="gz-fall"><span class="sy">🏫</span><p data-vor>Pause. Chloé sagt leise: „Wir ziehen im Sommer nach Lyon.“ Amira steht auf.</p></div>' +
      '<div class="mi-zwei">' + fig(AMIRA, 'wuetend', 'Dann geh doch!', true) + fig(CHLOE, 'traurig', '') + '</div>' +
      '<p class="kr-lead" data-vor>Amira rennt weg. Du gehst ihr nach. Was sagst du?</p><div class="kr-raster mi-antw">' +
      [['chill', '„Chill mal. Das war gemein.“'], ['wut', '„Warum bist du so sauer auf sie?“'], ['darunter', '„Du bist traurig, dass sie weggeht, oder?“']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Amira ist wütend weggerannt. Wähl, was du ihr sagst.' });
    const a1 = (await R.warte(el, '.mi-antw [data-w]')).w;
    el.querySelectorAll('.mi-antw .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === a1); });
    const REAKT = { chill: ['„Ich soll chillen?! Du hast doch keine Ahnung.“', 'Amira dreht sich weg. Wer auf die Wut antwortet, bekommt noch mehr Wut.'], wut: ['„Bin ich nicht! … Doch. Keine Ahnung.“', 'Fast. Du hast nach der Wut gefragt – aber nicht darunter geschaut.'], darunter: ['„… Ja. Sie ist meine beste Freundin. Seit der ersten Klasse.“', 'Du hast unter den Deckel geschaut. Amira muss nicht mehr schreien.'] };
    el.querySelector('.tk-rueck').innerHTML = '<div class="kt-blase"><b>Amira</b><p>' + esc(REAKT[a1][0]) + '</p></div><div class="kr-hinweis ' + (a1 === 'darunter' ? 'gut' : '') + '">' + esc(REAKT[a1][1]) + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies Amiras Antwort. Dann tipp „Weiter“.');
    R.ton(a1 === 'darunter' ? 'melodie2' : 'falsch');
    await R.warte(el, '[data-w="ok"]');
    // Szene 2: Amira übersetzt
    el = R.seite('<span class="kr-kicker">Teil 3 · Amira und Chloé</span><div class="mi-zwei">' + fig(AMIRA, 'traurig', '') + '</div>' +
      '<p class="kr-lead" data-vor>Amira: „Und was soll ich ihr jetzt sagen? Ich hab sie angeschrien.“ Bau mit Amira einen Übersetzer-Satz.</p>' +
      '<div class="mi-bau"><div><small>Anfang</small>' + [['nicht', 'Ich bin nicht sauer.'], ['sorry', 'Sorry wegen vorhin.'], ['du', 'Du bist echt fies, wegzugehen.']].map(([w, t]) => '<button type="button" class="kr-chip" data-a="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div><small>Darunter</small>' + [['traurig', 'Ich bin traurig, dass du gehst.'], ['angst', 'Ich hab Angst, dass wir uns verlieren.'], ['egal', 'Ist mir eigentlich egal.']].map(([w, t]) => '<button type="button" class="kr-chip" data-b="' + w + '">' + esc(t) + '</button>').join('') + '</div></div>' +
      '<div class="mi-satz"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="sagen" disabled>Amira sagt es Chloé ➜</button></div>', { schmal: true, aufgabe: 'Wähl einen Anfang und was darunter liegt. Dann „Amira sagt es Chloé“.' });
    let anf = null, unt = null;
    const TA = { nicht: 'Ich bin nicht sauer.', sorry: 'Sorry wegen vorhin.', du: 'Du bist echt fies, wegzugehen.' }, TB = { traurig: 'Ich bin traurig, dass du gehst.', angst: 'Ich hab Angst, dass wir uns verlieren.', egal: 'Ist mir eigentlich egal.' };
    el.addEventListener('click', (e) => {
      const x = e.target.closest('[data-a]'), y = e.target.closest('[data-b]');
      if (!x && !y) return;
      if (x && !x.disabled) { anf = x.dataset.a; el.querySelectorAll('[data-a]').forEach((b) => b.classList.toggle('an', b === x)); R.ton('klick'); }
      if (y && !y.disabled) { unt = y.dataset.b; el.querySelectorAll('[data-b]').forEach((b) => b.classList.toggle('an', b === y)); R.ton('klick'); }
      el.querySelector('.mi-satz').innerHTML = anf || unt ? '<div class="kt-blase ich"><p>„' + esc([TA[anf], TB[unt]].filter(Boolean).join(' ')) + '“</p></div>' : '';
      const sag = el.querySelector('[data-w="sagen"]'); if (sag) sag.disabled = !(anf && unt);
    });
    await R.warte(el, '[data-w="sagen"]');
    el.querySelectorAll('[data-a],[data-b]').forEach((b) => { b.disabled = true; });
    const gut = anf !== 'du' && unt !== 'egal';
    el.querySelector('.tk-rueck').innerHTML = '<div class="mi-zwei">' + fig(CHLOE, gut ? 'froh' : 'gekraenkt', gut ? 'Ich auch. Wir schreiben jeden Tag. Versprochen.' : 'Okay … dann halt nicht.') + '</div><div class="kr-hinweis ' + (gut ? 'gut' : '') + '">' + (gut ? '✓ <b>Beide haben gesagt, was darunter liegt.</b> Der Deckel ist auf – und die Freundschaft ist noch da.' : '<b>Da ist der Deckel wieder drauf.</b> ' + (anf === 'du' ? 'Ein Vorwurf klingt wie Wut. ' : '') + (unt === 'egal' ? '„Egal“ versteckt, was darunter liegt. ' : '') + 'Probier es mit dem, was Amira wirklich fühlt.') + '</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies, wie Chloé reagiert. Dann tipp „Weiter“.');
    R.ton(gut ? 'melodie2' : 'falsch');
    await R.warte(el, '[data-w="ok"]');
    // Meine Klappkarte
    const K = stand.klapp = stand.klapp || { oben: '', unten: '', eigen: '' };
    el = R.seite('<span class="kr-kicker">Teil 3 · Mein Übersetzer</span><h2 class="kr-h2" data-vor>Bau deinen eigenen Übersetzer.</h2><p class="kr-lead" data-vor>Oben ein lauter Satz, den du manchmal sagst. Unten, was oft darunter liegt. Die Karte kommt aufs Blatt – zum Knicken.</p>' +
      '<section class="kr-frage"><h3>Oben: der laute Satz</h3><div class="kr-chips mi-oben">' + LAUTE.map((t) => '<button type="button" class="kr-chip ' + (K.oben === t ? 'an' : '') + '" data-o="' + esc(t) + '">„' + esc(t) + '“</button>').join('') + '</div><input type="text" class="kr-feld" data-eigen maxlength="40" placeholder="… oder dein eigener Satz" value="' + esc(K.eigen) + '" style="min-height:50px;margin-top:8px"></section>' +
      '<section class="kr-frage"><h3>Unten: Ich bin auch …</h3><div class="kr-chips mi-unten-w">' + DARUNTER.map((d) => '<button type="button" class="kr-chip ' + (K.unten === d.id ? 'an' : '') + '" data-u="' + d.id + '">' + d.sy + ' ' + d.t + '</button>').join('') + '</div></section>' +
      '<div class="mi-karte klein"><div class="mi-innen"><div class="mi-vorne"><p class="mi-laut"></p><small>Tipp mich an</small></div><div class="mi-hinten"><small>Darunter …</small><p class="mi-unten"></p></div></div></div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok"' + (K.unten && (K.oben || K.eigen) ? '' : ' disabled') + '>Mein Übersetzer ist fertig ➜</button></div>', { schmal: true, aufgabe: 'Wähl oben einen lauten Satz (oder schreib deinen eigenen) und unten, was darunter liegt. Tipp die Karte, um sie umzudrehen.' });
    const vorschau = () => {
      const o = (K.eigen || '').trim() || K.oben;
      el.querySelector('.mi-karte .mi-laut').textContent = o ? '„' + o.replace(/^„|“$/g, '') + '“' : '…';
      el.querySelector('.mi-karte .mi-unten').textContent = K.unten ? 'Ich bin auch ' + ({ scham: 'beschämt', angst: 'ängstlich', trauer: 'traurig', enttaeuscht: 'enttäuscht', eifersucht: 'eifersüchtig', hilflos: 'hilflos' })[K.unten] + '.' : '…';
      el.querySelector('[data-w="ok"]').disabled = !(K.unten && o);
    };
    vorschau();
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('input', (e) => { if (e.target.matches('[data-eigen]')) { K.eigen = e.target.value; vorschau(); sichern(); } });
    el.addEventListener('click', (e) => {
      const o = e.target.closest('[data-o]'), u = e.target.closest('[data-u]'), k = e.target.closest('.mi-karte');
      if (o) { K.oben = o.dataset.o; el.querySelectorAll('[data-o]').forEach((b) => b.classList.toggle('an', b === o)); R.ton('klick'); vorschau(); sichern(); }
      if (u) { K.unten = u.dataset.u; el.querySelectorAll('[data-u]').forEach((b) => b.classList.toggle('an', b === u)); R.ton('klick'); vorschau(); sichern(); el.querySelector('.mi-karte').classList.add('gedreht'); }
      if (k) { k.classList.toggle('gedreht'); R.ton('klack'); }
    });
    await R.warte(el, '[data-w="ok"]');
    return { a1, anf, unt, gut, klapp: { ...K } };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const t = (T().torte || {}).erg, u = (T().uebersetzer || {}).erg, a = (T().amira || {}).erg;
    return [
      { t: '🥧 Gemischt', ja: !!t && t.anz >= 3 && t.ent === 'nein', x: t ? t.anz + ' Gefühle in Ines’ Torte' : '' },
      { t: '🔄 Übersetzer', ja: !!u && u.oft >= 5, x: u ? u.oft + ' von 8 wie viele andere' : '' },
      { t: '💬 Deckel auf', ja: !!a && a.a1 === 'darunter' && a.gut, x: a ? (a.a1 === 'darunter' ? 'unter Amiras Wut geschaut' : 'auf die Wut geantwortet') + (a.gut ? ', beide haben es gesagt' : '') : '' },
    ];
  }
  const DOPT = DARUNTER.map((d) => ({ w: d.id, t: d.sy + ' ' + d.t }));
  const name = (v, l) => (l.find((o) => o.w === v) || {}).t || v;
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: { aufgeregt: true } };
    await fragenSeite(R, { kicker: 'Unter meiner Wut', titel: 'Zum Schluss', a, fragen: [
      { id: 'aufgeregt', titel: 'Was hat dich zuletzt aufgeregt? Ein Stichwort reicht.', art: 'feld', platz: 'Stichwort …' },
      { id: 'darunter', titel: 'Ich war nicht nur sauer, ich war auch …', art: 'chips', optionen: DOPT },
      { id: 'leichter', titel: 'Was ist leichter zu zeigen?', art: 'chips', optionen: [{ w: 'wut', t: 'die Wut' }, { w: 'darunter', t: 'das darunter' }, { w: 'beides', t: 'beides schwer' }] },
    ], knopf: 'Meine Klappkarte ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Wut-Übersetzer', datei: 'Mein-Wut-Uebersetzer', qrText: qrText(), text: 'Ausdrucken, an der Linie knicken – oben der laute Satz, innen, was darunter liegt.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'aufgeregt', titel: 'Zuletzt aufgeregt hat mich', wert: ok(a.aufgeregt) ? a.aufgeregt : '' },
      { id: 'darunter', titel: 'Darunter war bei mir', wert: ok(a.darunter) ? name(a.darunter, DOPT) : '' },
      { id: 'leichter', titel: 'Leichter zu zeigen', wert: ok(a.leichter) ? ({ wut: 'die Wut', darunter: 'das darunter', beides: 'beides schwer' })[a.leichter] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    const K = stand.klapp || {}, oben = ((K.eigen || '').trim() || K.oben || 'Lass mich!').replace(/^„|“$/g, ''), unten = 'Ich bin auch ' + (unterText(K.unten) || '…') + '.';
    const L = 70, B = BLATT_B - 140, mitte = BLATT_H / 2;
    // obere Hälfte: Klappkarte außen (auf dem Kopf, damit sie nach dem Knicken richtig steht) – Infos unten
    c.save(); c.translate(BLATT_B / 2, mitte / 2); c.rotate(Math.PI);
    c.fillStyle = '#ff6b5e'; rund(c, -B / 2, -mitte / 2 + 60, B, mitte - 120, 40); c.fill();
    schrift(c, 30, 900, 'rgba(255,255,255,.8)'); c.textAlign = 'center'; c.fillText('WAS ICH SAGE', 0, -mitte / 2 + 150);
    schrift(c, oben.length > 22 ? 70 : 96, 900, '#ffffff'); umbruchMitte(c, '„' + oben + '“', 0, -20, B - 120, oben.length > 22 ? 82 : 108);
    schrift(c, 26, 800, 'rgba(255,255,255,.85)'); c.fillText('Knick mich – und schau, was darunter ist.', 0, mitte / 2 - 120);
    c.restore();
    // Knicklinie
    c.setLineDash([18, 14]); c.strokeStyle = '#8a90a2'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, mitte); c.lineTo(BLATT_B - 30, mitte); c.stroke(); c.setLineDash([]);
    schrift(c, 18, 800, '#8a90a2'); c.fillText('✂ hier knicken', 40, mitte - 12);
    // untere Hälfte: innen
    let y = mitte + 70;
    c.fillStyle = '#eaf3ff'; rund(c, L, y, B, 300, 36); c.fill();
    schrift(c, 26, 900, '#3a6fd8'); c.textAlign = 'center'; c.fillText('WAS DARUNTER IST', BLATT_B / 2, y + 70);
    schrift(c, 72, 900, '#1d2233'); umbruchMitte(c, unten, BLATT_B / 2, y + 170, B - 100, 84); c.textAlign = 'left';
    y += 350;
    kopfMini(c, y);
    y += 70;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, f.wert, L, y + 32, B, 30, 2) + 12; });
    const u = (T().uebersetzer || {}).erg;
    if (u && y < BLATT_H - 120) { schrift(c, 17, 900, '#8a90a2'); c.fillText('IM SPIEL AM HÄUFIGSTEN GELEGT', L, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, D[u.meist].t, L, y + 32, B, 30, 1) + 12; }
    fuss(c, 'Annexe Junglinster · REAL TALK #02 · Wut ist echt – darunter ist noch mehr · „nur für mich“ steht nicht hier');
    return cv;
    function kopfMini(cc, yy) { schrift(cc, 22, 900, '#1d2233'); cc.fillText('Mein Wut-Übersetzer · ' + (R.spielerName || '') + ' · ' + new Date().toLocaleDateString('de-LU'), L, yy); schrift(cc, 18, 800, '#8a90a2'); cc.fillText('REAL TALK #02 · Stunde 4 · Wut ist der Deckel', L, yy + 30); }
  }
  function umbruchMitte(c, text, x, y, breite, zeile) {
    const w = String(text).split(/\s+/); const z = []; let s = '';
    w.forEach((wo) => { const p = s ? s + ' ' + wo : wo; if (c.measureText(p).width > breite && s) { z.push(s); s = wo; } else s = p; }); if (s) z.push(s);
    c.textAlign = 'center'; z.slice(0, 3).forEach((zz, i) => c.fillText(zz, x, y + (i - (Math.min(3, z.length) - 1) / 2) * zeile));
  }
  function qrText() { const K = stand.klapp || {}; const { liste } = felder(); return ['MEIN WUT-ÜBERSETZER' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Oben: „' + ((K.eigen || '').trim() || K.oben || '') + '“', 'Darunter: Ich bin auch ' + unterText(K.unten) + '.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const t = (T().torte || {}).erg, u = (T().uebersetzer || {}).erg, a = (T().amira || {}).erg, K = stand.klapp || {};
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Ines’ Torte', t ? TORTE.map((x) => x.t + ' ' + (t.torte[x.id] || 0)).join(' · ') + ' · entscheiden: ' + (t.ent === 'nein' ? 'nein' : 'ja') : '–'],
      ['Wut-Übersetzer', u ? u.oft + ' von 8 wie viele · am häufigsten gelegt: ' + D[u.meist].t : '–'],
      ['Amira', a ? ({ chill: '„Chill mal“', wut: 'nach der Wut gefragt', darunter: 'unter die Wut geschaut' })[a.a1] + ' · Satz: ' + (a.gut ? 'trifft das darunter' : 'Deckel wieder drauf') : '–'],
      ['Eigene Klappkarte', (K.eigen || K.oben) ? '„' + ((K.eigen || '').trim() || K.oben) + '“ → ' + unterText(K.unten) : '–'],
      ['Leichter zu zeigen', ((liste.find((f) => f.id === 'leichter') || {}).zeigen && liste.find((f) => f.id === 'leichter').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: [['Übersetzer:', '„' + ((K.eigen || '').trim() || K.oben || '') + '“ → Ich bin auch ' + unterText(K.unten)], ...liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', f.wert])], fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🎚️', kicker: 'REAL TALK #02 · Stunde 4 · Wut ist der Deckel', titel: 'Der Deckel', text: 'Wut ist echt. Aber oft liegt darunter noch etwas. Du backst Ines’ Gefühls-Torte, übersetzt acht wütende Sätze und hilfst Amira und Chloé – dann baust du deinen eigenen Übersetzer.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🎚️ Mütze „Deckel“ verdient' : 'alle drei = Mütze „Deckel“'); } },
      teile: [
        { id: 'torte', t: 'Ines’ Torte', sy: '🥧', x: 'Vier Gefühle gleichzeitig. Wie groß ist jedes?', lauf: torte, marke: (e) => e.anz + ' Gefühle' },
        { id: 'uebersetzer', t: 'Der Wut-Übersetzer', sy: '🔄', x: 'Acht laute Sätze. Was liegt darunter?', lauf: uebersetzer, marke: (e) => e.oft + '/8' },
        { id: 'amira', t: 'Amira und Chloé', sy: '💬', x: '„Dann geh doch!“ – und dein eigener Übersetzer.', lauf: amira, marke: (e) => (e.gut ? 'Deckel auf' : 'gespielt') },
      ],
      schluss: { sy: '📄', t: 'Meine Klappkarte', x: 'Drei kurze Fragen, dann dein Übersetzer zum Knicken.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
