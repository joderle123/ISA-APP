// BLEIBT-3 „Das Jahres-Museum“ – REAL TALK #08, Stunde 3 „Was bleibt“. Auftrag 29.11.2026.
// Die Stunde: Was hat sich verändert – auch wenn du es nicht merkst? Lio und der Neue (im September zwei Wörter für alles,
// im Juni zeigt er einem Neuen „4 ein, 8 aus“ – und merkt es selbst nicht). Das Jahres-Museum: Stücke aus dem Jahr
// ausstellen, Führung, Münzen auf die Hefte. Meine Jahreskurve. Post für die Neuen. Das Spiel macht daraus:
//   1 Lio im September und im Juni – zwei Bilder. Finde, was sich verändert hat. Warum merkt Lio es nicht?
//   2 Das Jahres-Museum – wähl zwei Stücke aus dem Jahr, schreib das Museumsschild, führ den Neuen herum, leg drei Münzen.
//   3 Kurve und Post – deine Jahreskurve (nur für dich) und eine Karte für die Neuen im Herbst.
// Fakt: Quoidbach, Gilbert & Wilson 2013 (Science) – Menschen merken, dass sie sich verändert haben, glauben aber, dass sie
// sich ab jetzt kaum noch ändern. Beides stimmt selten.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'BLEIBT-3';
const LIO = { haut: '#d9a77c', haar: '#3a2618', oben: '#4f7f3a' };
export const ANDERS = [['neben', 'setzt sich neben einen Neuen', true], ['erklaert', 'erklärt einen Skill: „4 ein, 8 aus“', true], ['woerter', 'hat mehr als zwei Wörter für Gefühle', true], ['dumm', 'sagt nicht mehr „Ich bin halt dumm“', true], ['zaubern', 'kann zaubern', false], ['groesser', 'ist zehn Zentimeter gewachsen', false]];
export const STUECKE = [
  { id: 'regel', heft: '#00', sy: '🤝', t: 'Unsere Regeln', x: 'Was in der Gruppe gilt', code: 'REGEL-12', hilft: 'jemand Neues dazukommt' },
  { id: 'sinne', heft: '#00', sy: '🖐', t: '5-4-3-2-1', x: 'Fünf Dinge sehen, vier spüren …', code: 'REGEL-12', hilft: 'der Kopf zu voll ist' },
  { id: 'tank', heft: '#01', sy: '🔋', t: 'Der Tank-Check', x: 'Wie voll bin ich gerade?', code: 'TANK-6', hilft: 'ich gereizt bin und nicht weiß, warum' },
  { id: 'baum', heft: '#01', sy: '🌳', t: 'Baum der Stärken', x: 'Was ich kann – mit Beweisen', code: 'STARK-24', hilft: 'ich an mir zweifle' },
  { id: 'wort', heft: '#02', sy: '🪜', t: 'Die Wort-Leiter', x: 'Mehr Wörter als „scheiße“', code: 'WORT-6', hilft: 'ich sagen will, wie es mir geht' },
  { id: 'atem', heft: '#03', sy: '🌬', t: '4 ein, 8 aus', x: 'Lang ausatmen bremst', code: 'ATEM-48', hilft: 'mein Herz rast' },
  { id: 'eis', heft: '#03', sy: '🧊', t: 'Der Eiswürfel', x: 'Kälte holt dich runter', code: 'KALT-30', hilft: 'die Wut bei 90 ist' },
  { id: 'ampel', heft: '#03', sy: '🚦', t: 'Mein Ampelplan', x: 'Grün, Gelb, Rot – und was ich dann tue', code: 'AMPEL-3', hilft: 'es gleich kippt' },
  { id: 'mut', heft: '#04', sy: '🧗', t: 'Die Mut-Leiter', x: 'Kleine Schritte zuerst', code: 'NEU-4', hilft: 'etwas zu groß aussieht' },
  { id: 'schere', heft: '#05', sy: '✂️', t: 'Die Wort-Schere', x: 'Gift raus, Sache bleibt', code: 'ICH-2', hilft: 'ich sauer bin und es sagen will' },
  { id: 'eule', heft: '#06', sy: '🦉', t: 'Die Eule', x: '„Was ist dir daran wichtig?“', code: 'EULE-1', hilft: 'ein Streit anfängt' },
  { id: 'wenn', heft: '#07', sy: '📵', t: 'Mein Wenn-dann', x: 'Wenn 22 Uhr, dann Handy in den Flur', code: 'SCROLL-1', hilft: 'ich nicht aufhören kann' },
];
const HEFTE = [['#00', 'Neu hier'], ['#01', 'Ich'], ['#02', 'Gefühle'], ['#03', 'Druck'], ['#04', 'Gedanken'], ['#05', 'Grenzen'], ['#06', 'Ärger'], ['#07', 'Netz']];
const MONATE = ['Sep', 'Okt', 'Nov', 'Dez', 'Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun'];
const POST = [['stimmt', '„Das stimmt wirklich über diesen Kurs: …“'], ['quatsch', '„Das war Quatsch: …“'], ['tipp', '„Mein Tipp für den ersten Tag: …“']];
const FRAGEN_GRUPPE = ['Jana hat es gesehen, Lio nicht. Wer sieht bei euch, was sich verändert hat?', 'Auf welchem Heft liegen die meisten Münzen – und warum gerade da?', 'Welches Stück hättet ihr im September gebraucht?'];

export function bleibtSpiel({ R, stand, sichern, fertig, andere }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const gespielt = (code) => { try { return !!(andere && andere(code)); } catch (e) { return false; } };
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Lio im September und im Juni ----------
  async function lio() {
    R.hilfe('Zwei Bilder von Lio: September und Juni. Tipp alles an, was sich bei ihm verändert hat.');
    await R.einmal('lio', { emoji: '🔍', titel: 'Finde die Unterschiede', punkte: ['Lio im September – und Lio im Juni.', 'Tipp alles an, was sich bei Lio verändert hat.', 'Achtung: Zwei Sachen sind ausgedacht.'] });
    const el = R.seite('<span class="kr-kicker">Teil 1 · Lio im September und im Juni</span><div class="bl-paar">' +
      '<div class="bl-karte"><small>September · erster Tag</small><div class="tk-figur">' + figurSvg(LIO, 'gelangweilt', { px: 120 }) + '</div><p>Zwei Wörter für alles: „gut“ und „scheiße“. Sein Satz über sich: „Ich bin halt dumm.“</p></div>' +
      '<div class="bl-karte juni"><small>Juni</small><div class="tk-figur">' + figurSvg(LIO, 'ok', { px: 120 }) + '</div><p>Ein Neuer kommt, Kapuze auf, er setzt sich an die Tür. Lio setzt sich neben ihn: „Vier rein, acht raus. Klingt blöd, hilft aber.“</p></div></div>' +
      '<p class="kr-lead">Jana grinst: „Ey. Im September hättest du das nie gemacht.“ Lio zuckt mit den Schultern. <b>Was hat sich bei Lio verändert?</b></p>' +
      '<div class="kr-chips bl-anders">' + ANDERS.map(([w, t]) => '<button type="button" class="kr-chip" data-k="' + w + '">' + esc(t) + '</button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Tipp alles an, was sich bei Lio verändert hat. Dann tipp „Prüfen“.' });
    el.querySelector('.bl-anders').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el, '[data-w="check"]');
    let richtig = 0, falsch = 0;
    el.querySelectorAll('.bl-anders [data-k]').forEach((b) => { const soll = ANDERS.find((x) => x[0] === b.dataset.k)[2], an = b.classList.contains('an'); b.disabled = true; b.classList.add(an ? (soll ? 'richtig' : 'falsch') : (soll ? 'auch' : 'aus')); if (an && soll) richtig++; if (an && !soll) falsch++; });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= 3 && !falsch ? 'gut' : '') + '"><b>' + richtig + ' von 4.</b> Lio setzt sich zu einem Neuen, erklärt einen Skill, hat mehr Wörter – und sagt nicht mehr „Ich bin halt dumm“.</div>' +
      '<h3 class="kt-frage">Warum merkt Lio seine Veränderung nicht?</h3><div class="kr-raster bl-warum"><button type="button" class="kr-wahl" data-w="klein"><b>Sie kam in kleinen Schritten. Er war jeden Tag dabei.</b></button><button type="button" class="kr-wahl" data-w="nichts"><b>Weil sich nichts verändert hat.</b></button></div><div class="bl-wrueck"></div>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.ton('pling'); R.aufgabe('Warum merkt Lio es nicht? Tipp deine Antwort.');
    const w = (await R.warte(el, '.bl-warum [data-w]')).w;
    el.querySelectorAll('.bl-warum .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'klein' ? 'richtig' : b.dataset.w === w ? 'falsch' : 'aus'); });
    el.querySelector('.bl-wrueck').innerHTML = '<div class="kr-hinweis ' + (w === 'klein' ? 'gut' : '') + '">' + (w === 'klein' ? '✓ ' : '') + 'Kleine Schritte sieht man nicht – vor allem bei sich selbst. <b>Andere sehen es oft zuerst.</b> Jana hat zugeschaut.</div>' +
      R.fakt('Forschende haben über 19.000 Menschen gefragt. Fast alle sagten: In den letzten Jahren habe ich mich stark verändert. Aber fast alle glaubten auch, dass sie sich ab jetzt kaum noch ändern. Das stimmt meistens nicht – wir verändern uns weiter, oft ohne es zu merken.', 'Quoidbach, Gilbert & Wilson, 2013, Science');
    R.ton(w === 'klein' ? 'melodie2' : 'klack');
    await weiter(el, 'Weiter ➜');
    return { richtig, falsch, warum: w };
  }

  // ---------- Teil 2: Das Jahres-Museum ----------
  async function museum() {
    R.hilfe('Du stellst zwei Stücke aus dem Jahr aus. Tipp zwei Stücke an, schreib die Museumsschilder, dann kommt ein Neuer zur Führung.');
    await R.einmal('museum', { emoji: '🏛', titel: 'Das Jahres-Museum', punkte: ['Zwölf Stücke aus dem Jahr. Ein ✓ heißt: Das hast du im Spiel gespielt.', 'Wähl zwei Stücke für deinen Tisch im Museum.', 'Für jedes Stück schreibst du ein Museumsschild: Wann hilft es?', 'Dann kommt der Neue zur Führung. Du kennst dich jetzt aus.'] });
    const el = R.seite('<span class="kr-kicker">Teil 2 · Das Jahres-Museum · Stücke wählen</span><div class="bl-stuecke">' + STUECKE.map((s) => '<button type="button" class="bl-stueck" data-s="' + s.id + '"><span>' + s.sy + '</span><b>' + esc(s.t) + '</b><small>' + s.heft + (gespielt(s.code) ? ' · ✓ gespielt' : '') + '</small></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Schilder schreiben ➜</button></div>', { schmal: true, aufgabe: 'Tipp zwei Stücke an, die du ausstellen willst. Dann tipp „Schilder schreiben“.' });
    const wahl = [];
    el.querySelector('.bl-stuecke').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const id = b.dataset.s, i = wahl.indexOf(id); if (i >= 0) wahl.splice(i, 1); else { if (wahl.length >= 2) { R.meldung('Zwei Stücke. Tipp eins an, um es wieder abzuwählen.'); return; } wahl.push(id); } el.querySelectorAll('.bl-stueck').forEach((x) => x.classList.toggle('an', wahl.includes(x.dataset.s))); R.ton('klick'); el.querySelector('[data-w="ok"]').disabled = wahl.length !== 2; });
    await R.warte(el, '[data-w="ok"]');
    const schilder = {};
    for (const id of wahl) {
      const s = STUECKE.find((x) => x.id === id);
      const andereHilfe = STUECKE.filter((x) => x.id !== id).slice(0, 12).map((x) => x.hilft);
      const opts = [s.hilft, andereHilfe[(id.length * 3) % andereHilfe.length], andereHilfe[(id.length * 5 + 1) % andereHilfe.length]].filter((v, i, a) => a.indexOf(v) === i);
      const el2 = R.seite('<span class="kr-kicker">Teil 2 · Museumsschild</span><div class="bl-schild"><div class="bl-sy">' + s.sy + '</div><div><small>Ausstellungsstück · ' + s.heft + '</small><b>' + esc(s.t) + '</b><p>Das ist es: ' + esc(s.x) + '</p><p class="bl-hilft">Es hilft, wenn … <em>?</em></p></div></div>' +
        '<h3 class="kt-frage">Es hilft, wenn …</h3><div class="kr-raster bl-opt">' + opts.map((o, i) => '<button type="button" class="kr-wahl" data-w="' + i + '"><b>… ' + esc(o) + '</b></button>').join('') + '</div><input type="text" class="bl-eigen" maxlength="70" placeholder="… oder schreib es selbst"><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn" data-w="eigen">Eigenen Satz nehmen</button></div>', { schmal: true, aufgabe: 'Wann hilft dein Stück? Tipp einen Satz – oder schreib einen eigenen und tipp „Eigenen Satz nehmen“.' });
      const r = await R.warte(el2, '.bl-opt [data-w], [data-w="eigen"]');
      let satz = r.w === 'eigen' ? el2.querySelector('.bl-eigen').value.trim() : opts[+r.w];
      if (!satz) satz = s.hilft;
      const passt = r.w === 'eigen' || satz === s.hilft;
      schilder[id] = { satz, passt };
      el2.querySelectorAll('.bl-opt .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === r.w); });
      el2.querySelector('.bl-hilft em').textContent = satz;
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (passt ? 'gut' : '') + '">' + (passt ? '✓ Schild fertig.' : 'Hm – das passt eher zu einem anderen Stück. Für ' + esc(s.t) + ' passt: „… ' + esc(s.hilft) + '“. Das Schild bleibt so, wie du es willst.') + '</div>';
      R.ton('pling');
      await weiter(el2, 'Weiter ➜');
    }
    // Führung
    const el3 = R.seite('<span class="kr-kicker">Teil 2 · Die Führung</span><div class="gz-fall"><span class="sy">🚪</span><p data-vor>Ein Neuer kommt ins Museum. Kapuze auf, Hände in den Taschen. Er bleibt an deinem Tisch stehen.</p></div><div class="bl-tisch">' +
      wahl.map((id) => { const s = STUECKE.find((x) => x.id === id); return '<div class="bl-schild klein"><div class="bl-sy">' + s.sy + '</div><div><b>' + esc(s.t) + '</b><p>Es hilft, wenn ' + esc(schilder[id].satz) + '.</p></div></div>'; }).join('') + '</div>' +
      '<div class="kt-handy bl-fuehrung"><div class="kt-blase"><b>Der Neue</b><p>„Was ist das? Und bringt das echt was?“</p></div></div>' +
      '<div class="kr-raster bl-antwort"><button type="button" class="kr-wahl" data-w="erklaeren"><b>Erklären: „Das hilft, wenn … Probier mal.“</b></button><button type="button" class="kr-wahl" data-w="egal"><b>„Keine Ahnung, war halt im Kurs.“</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Der Neue fragt. Was sagst du? Tipp deine Antwort.' });
    const f = (await R.warte(el3, '.bl-antwort [data-w]')).w;
    el3.querySelectorAll('.bl-antwort .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === f); });
    const s0 = STUECKE.find((x) => x.id === wahl[0]);
    el3.querySelector('.bl-fuehrung').insertAdjacentHTML('beforeend', f === 'erklaeren' ? '<div class="kt-blase ich"><b>Du</b><p>„' + esc(s0.t) + '. Das hilft, wenn ' + esc(schilder[s0.id].satz) + '. Probier mal.“</p></div><div class="kt-blase"><b>Der Neue</b><p>„Hm. Okay … zeig nochmal.“ Er nimmt die Kapuze ab.</p></div>' : '<div class="kt-blase ich"><b>Du</b><p>„Keine Ahnung, war halt im Kurs.“</p></div><div class="kt-blase"><b>Der Neue</b><p>„Aha.“ Er geht weiter.</p></div>');
    el3.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (f === 'erklaeren' ? 'gut' : '') + '">' + (f === 'erklaeren' ? '✓ <b>Du kennst dich jetzt aus.</b> Was du erklären kannst, hast du wirklich gelernt. Genau wie Lio.' : 'Schade – du weißt mehr, als du sagst. Im September war es dir auch neu.') + '</div>';
    R.ton(f === 'erklaeren' ? 'melodie2' : 'klack');
    await weiter(el3, 'Münzen legen 🪙');
    // Münzen auf die Hefte
    const muenzen = {};
    const el4 = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Drei Münzen</span><span class="qz-punkte bl-rest">🪙🪙🪙</span></div><h3 class="kt-frage">Welche Hefte haben dir am meisten gebracht?</h3><p class="kr-leise">Leg drei Münzen. Alle drei auf eins ist erlaubt. Niemand muss sagen, warum. Tipp ein Heft nochmal, um eine Münze zurückzunehmen.</p>' +
      '<div class="bl-hefte">' + HEFTE.map(([h, n]) => '<button type="button" class="bl-heft" data-h="' + h + '"><b>' + h + '</b><small>' + n + '</small><em></em></button>').join('') + '</div>' +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Fertig ✓</button></div>', { schmal: true, aufgabe: 'Tipp drei Mal auf die Hefte, die dir am meisten gebracht haben. Dann tipp „Fertig“.' });
    const summe = () => Object.values(muenzen).reduce((a, b) => a + b, 0);
    el4.querySelector('.bl-hefte').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; const h = b.dataset.h; if (summe() >= 3) { if (muenzen[h]) muenzen[h]--; else { R.meldung('Alle drei Münzen liegen. Tipp ein Heft mit Münze, um sie zurückzunehmen.'); return; } } else muenzen[h] = (muenzen[h] || 0) + 1; el4.querySelectorAll('.bl-heft').forEach((x) => { x.querySelector('em').textContent = '🪙'.repeat(muenzen[x.dataset.h] || 0); }); el4.querySelector('.bl-rest').textContent = '🪙'.repeat(3 - summe()) || '✓'; R.ton('klack'); el4.querySelector('[data-w="ok"]').disabled = summe() !== 3; });
    await R.warte(el4, '[data-w="ok"]');
    return { wahl, schilder, fuehrung: f, muenzen };
  }

  // ---------- Teil 3: Kurve und Post ----------
  async function kurve() {
    R.hilfe('Erst deine Jahreskurve – nur für dich. Dann schreibst du eine Karte für die Neuen im Herbst.');
    await R.einmal('kurve', { emoji: '📈', titel: 'Meine Jahreskurve', punkte: ['Zehn Monate, von September bis Juni.', 'Schieb bei jedem Monat: Wie ging es dir da?', '🔒 Nur für dich. Die Kurve kommt nicht aufs Blatt und nicht zur Lehrperson.', 'Keine Kurve geht nur nach oben.'] });
    const k = stand.kurve = stand.kurve || MONATE.map(() => 5);
    const el = R.seite('<span class="kr-kicker">Teil 3 · Meine Jahreskurve · nur für dich</span><svg class="bl-svg" viewBox="0 0 400 160"></svg><div class="bl-monate">' + MONATE.map((m, i) => '<label><input type="range" min="0" max="10" value="' + k[i] + '" data-m="' + i + '" orient="vertical"><small>' + m + '</small></label>').join('') + '</div>' +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Schieb jeden Monat: Wie ging es dir? Nur für dich. Dann tipp „Weiter“.' });
    const svg = el.querySelector('.bl-svg');
    const mal = () => { const pts = k.map((v, i) => [20 + i * 40, 140 - v * 12]); svg.innerHTML = '<line x1="0" y1="80" x2="400" y2="80" stroke="rgba(255,255,255,.14)" stroke-dasharray="4 6"/><text x="396" y="12" text-anchor="end" font-size="11" font-weight="700" fill="#a6afc4">oben: gut</text><text x="396" y="157" text-anchor="end" font-size="11" font-weight="700" fill="#a6afc4">unten: schwer</text><polyline points="' + pts.map((p) => p.join(',')).join(' ') + '" fill="none" stroke="#ffd166" stroke-width="4" stroke-linejoin="round"/>' + pts.map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="#ffd166"/>').join(''); };
    mal();
    el.querySelectorAll('[data-m]').forEach((r) => r.addEventListener('input', () => { k[+r.dataset.m] = +r.value; mal(); }));
    await R.warte(el, '[data-w="ok"]');
    sichern();
    // Post für die Neuen
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Post für die Neuen</span><p class="kr-lead">Im Herbst sitzt hier eine neue Gruppe – genauso ahnungslos wie ihr im September. <b>Schreib ihr eine Karte. Ohne Namen.</b></p>' +
      '<div class="kr-chips bl-anfang">' + POST.map(([w, t]) => '<button type="button" class="kr-chip" data-p="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="bl-karte post"><small>Für die Neuen</small><textarea maxlength="220" rows="4" placeholder="Tipp oben einen Anfang an – oder schreib einfach los."></textarea></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Karte einwerfen 📮</button></div>', { schmal: true, aufgabe: 'Tipp einen Anfang an und schreib deine Karte für die Neuen. Dann tipp „Karte einwerfen“.' });
    const ta = el2.querySelector('textarea');
    el2.querySelector('.bl-anfang').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; ta.value = POST.find((x) => x[0] === b.dataset.p)[1].replace(/[„“…]/g, '').trim() + ' '; ta.focus(); R.ton('klick'); });
    await R.warte(el2, '[data-w="ok"]');
    const text = ta.value.trim();
    stand.post = text;
    el2.querySelector('.bl-karte.post').classList.add('weg');
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (text.length >= 10 ? 'gut' : '') + '">' + (text.length >= 10 ? '📮 Fertig. Die Karte steht unten auf deinem Blatt – zum Abschneiden, ohne Namen. Wenn du willst, gib sie der Leitung. Dann kann sie im Herbst der neuen Gruppe vorgelesen werden – auch, wenn draufsteht: „Das war Quatsch.“' : 'Die Karte ist fast leer. Das ist okay – vielleicht fällt dir später noch etwas ein.') + '</div>';
    R.ton('melodie2');
    await weiter(el2, 'Weiter ➜');
    const hoch = k.indexOf(Math.max(...k)), tief = k.indexOf(Math.min(...k));
    return { post: text.length >= 10, postLaenge: text.length, hoch: MONATE[hoch], tief: MONATE[tief] };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const l = (T().lio || {}).erg, m = (T().museum || {}).erg, k = (T().kurve || {}).erg;
    return [
      { t: '🔍 Veränderung gesehen', ja: !!l && l.richtig >= 3 && !l.falsch && l.warum === 'klein', x: l ? l.richtig + ' von 4 bei Lio' : '' },
      { t: '🏛 Museum eröffnet', ja: !!m && m.wahl.length === 2 && m.fuehrung === 'erklaeren', x: m ? m.wahl.map((id) => STUECKE.find((s) => s.id === id).t).join(' + ') : '' },
      { t: '💌 Post für die Neuen', ja: !!k && k.post, x: k ? (k.post ? 'Karte eingeworfen' : 'Karte leer') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Das Jahres-Museum', titel: 'Zum Schluss', a, fragen: [
      { id: 'gleich', titel: 'Bist du noch genau wie im September?', art: 'chips', optionen: [{ w: 'ja', t: 'ja' }, { w: 'nein', t: 'nein' }, { w: 'weiss', t: 'weiß nicht' }] },
      { id: 'zeigen', titel: 'Lio hat dem Neuen seinen Skill gezeigt. Wem zeigst du deinen diese Woche?', art: 'chips', optionen: [{ w: 'freund', t: 'einem Freund oder einer Freundin' }, { w: 'verein', t: 'jemandem aus Sport oder Verein' }, { w: 'geschwister', t: 'jemand Jüngerem' }, { w: 'noch', t: 'weiß ich noch nicht' }] },
      { id: 'satz', titel: 'Ein Satz zu deinem Jahr:', art: 'feld', platz: 'Im September habe ich … Heute …', privat: true },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Das Jahres-Museum', datei: 'Jahres-Museum', qrText: qrText(), text: 'Deine zwei Ausstellungsstücke – und deine Post für die Neuen.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'gleich', titel: 'Noch wie im September?', wert: ok(a.gleich) ? ({ ja: 'ja', nein: 'nein', weiss: 'weiß nicht' })[a.gleich] : '' },
      { id: 'zeigen', titel: 'Meinen Skill zeige ich', wert: ok(a.zeigen) ? ({ freund: 'einem Freund oder einer Freundin', verein: 'jemandem aus Sport oder Verein', geschwister: 'jemand Jüngerem', noch: 'weiß ich noch nicht' })[a.zeigen] : '' },
      { id: 'satz', titel: 'Mein Jahr in einem Satz', wert: ok(a.satz) ? String(a.satz).trim() : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Das Jahres-Museum', unter: 'REAL TALK #08 · Stunde 3 · Was bleibt', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#c39bff' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    const m = (T().museum || {}).erg;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('MEINE AUSSTELLUNGSSTÜCKE', L0, y); y += 20;
    const ws = m ? m.wahl : ['atem', 'eule'];
    ws.forEach((id, i) => { const s = STUECKE.find((x) => x.id === id), xx = L0 + i * (B / 2 + 10), w = B / 2 - 10; c.fillStyle = '#fffdf3'; rund(c, xx, y, w, 230, 20); c.fill(); c.strokeStyle = '#c9a227'; c.lineWidth = 5; rund(c, xx, y, w, 230, 20); c.stroke(); c.font = '56px system-ui'; c.fillText(s.sy, xx + 22, y + 76); schrift(c, 16, 900, '#8a7a4a'); c.fillText('AUSSTELLUNGSSTÜCK · ' + s.heft, xx + 22, y + 108); schrift(c, 28, 1000, '#1d2233'); c.fillText(s.t, xx + 22, y + 144); schrift(c, 19, 700, '#4a5068'); umbruch(c, 'Es hilft, wenn ' + ((m && m.schilder[id]) ? m.schilder[id].satz : s.hilft) + '.', xx + 22, y + 178, w - 44, 24, 2); });
    y += 280;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 160, 24); c.fill();
    schrift(c, 21, 900, '#ffd166'); c.fillText('WAS BLEIBT', L0 + 28, y + 50);
    schrift(c, 26, 800, '#ffffff'); umbruch(c, 'Kleine Schritte sieht man selbst kaum. Andere sehen sie oft zuerst. Was du erklären kannst, hast du wirklich gelernt.', L0 + 28, y + 92, B - 56, 32, 2);
    y += 200;
    if (stand.post) { schrift(c, 17, 900, '#8a90a2'); c.fillText('POST FÜR DIE NEUEN – ZUM ABSCHNEIDEN, OHNE NAMEN', L0, y); c.fillStyle = '#eef3ff'; rund(c, L0, y + 14, B, 130, 16); c.fill(); schrift(c, 22, 800, '#1d2233'); umbruch(c, stand.post, L0 + 20, y + 52, B - 40, 28, 3); y += 170; }
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    fuss(c, 'Annexe Junglinster · REAL TALK #08 · Das Jahres-Museum · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); const m = (T().museum || {}).erg; return ['DAS JAHRES-MUSEUM' + (R.spielerName ? ' · ' + R.spielerName : ''), m ? 'Meine Stücke: ' + m.wahl.map((id) => STUECKE.find((s) => s.id === id).t).join(', ') : '', 'Kleine Schritte sieht man selbst kaum – andere sehen sie zuerst.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].filter(Boolean).join('\n').slice(0, 1200); }
  function eintragSichern() {
    const l = (T().lio || {}).erg, m = (T().museum || {}).erg, k = (T().kurve || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Lio: Veränderungen', l ? l.richtig + ' von 4' + (l.falsch ? ' · ' + l.falsch + ' ausgedachte gewählt' : '') : '–'],
      ['Ausgestellt', m ? m.wahl.map((id) => STUECKE.find((s) => s.id === id).t).join(' · ') : '–'],
      ['Führung für den Neuen', m ? (m.fuehrung === 'erklaeren' ? 'erklärt und zum Ausprobieren eingeladen' : '„keine Ahnung“') : '–'],
      ['Münzen auf die Hefte', m ? Object.entries(m.muenzen).filter(([, n]) => n).map(([h, n]) => h + '×' + n).join(' · ') : '–'],
      ['Post für die Neuen', k ? (k.post ? 'geschrieben (' + k.postLaenge + ' Zeichen)' : 'leer') : '–'],
      ['Noch wie im September?', ((liste.find((x) => x.id === 'gleich') || {}).zeigen && liste.find((x) => x.id === 'gleich').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🏛', kicker: 'REAL TALK #08 · Stunde 3 · Was hat sich verändert?', titel: 'Das Jahres-Museum', text: 'Lio merkt nicht, wie sehr er sich verändert hat – Jana schon. Du findest die Unterschiede, stellst zwei Stücke aus dem Jahr aus, führst einen Neuen herum und schreibst Post für den Herbst.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🧥 Jacke „Erinnerung“ verdient' : 'alle drei = Jacke „Erinnerung“'); } },
      teile: [
        { id: 'lio', t: 'Lio im September und im Juni', sy: '🔍', x: 'Was hat sich verändert?', lauf: lio, marke: (e) => e.richtig + '/4' },
        { id: 'museum', t: 'Das Jahres-Museum', sy: '🏛', x: 'Zwei Stücke, zwei Schilder, eine Führung.', lauf: museum, marke: (e) => e.wahl.length + ' Stücke' },
        { id: 'kurve', t: 'Kurve und Post', sy: '📈', x: 'Deine Jahreskurve – und Post für die Neuen.', lauf: kurve, marke: (e) => (e.post ? '📮' : '–') },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
