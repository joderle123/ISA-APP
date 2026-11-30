// BUS-12 „Mehr, als man sieht“ – REAL TALK #00, Stunde 2 (Fragen und nachhaken). Auftrag 29.11.2026.
// Was das Spiel kann: zeigen, dass dieselbe Frage für vier Leute vier Farben hat („Rot schlägt Grün“), und Nachhaken als
// echtes Können üben – die passende Nachfrage bringt dich bei einer Person tiefer, eine wertende macht zu.
//   1 Fragen-Ampel – 10 Karten einordnen, dann die Ampel der Gruppe: Welche Fragen darf man hier wirklich stellen?
//   2 Der Eisberg – drei Leute. Man sieht nur die Spitze (Kopfhörer, Pflaster, ein Heft). Mit einer passenden grünen Frage
//     anfangen, dann nachhaken. Passt die Nachfrage, sinkt der Blick unter Wasser. Am Grund: etwas, das man nicht sieht.
// Danach: „Meine Fragen-Ampel“ zum Drucken.
import { esc, NEIN, beantwortet, blattAuto, blattZeigen } from './rahmen.js';
import { ablauf, fragenSeite, karteZeigen } from './bausteine.js';

const CODE = 'BUS-12';
const FRAGEN = [
  { id: 'serie', t: 'Welche Serie schaust du gerade?', npc: 'gggg' },
  { id: 'gut', t: 'Was kannst du richtig gut?', npc: 'ggyg' },
  { id: 'bus', t: 'Bist du schon mal in den falschen Bus gestiegen?', npc: 'gggg' },
  { id: 'spiel', t: 'Welches Spiel zockst du gerade?', npc: 'gggg' },
  { id: 'sprachen', t: 'Welche Sprachen sprichst du?', npc: 'gggg' },
  { id: 'lied', t: 'Welches Lied hörst du gerade oft?', npc: 'gggg' },
  { id: 'wohnen', t: 'Wo wohnst du?', npc: 'rgyg', warum: 'Chloé: „Ich bin gerade umgezogen. Darüber will ich noch nicht reden.“' },
  { id: 'klasse', t: 'Warum bist du in dieser Klasse?', npc: 'yryy', warum: 'Ben: „Das ist eine lange Geschichte. Nicht für den ersten Tag.“' },
  { id: 'note', t: 'Welche Note hattest du zuletzt?', npc: 'yygr', warum: 'Malik: „Noten sind bei mir gerade ein wunder Punkt.“' },
  { id: 'verliebt', t: 'Bist du verliebt?', npc: 'rrry' },
];
const LEUTE4 = [{ n: 'Chloé', sy: '🎧' }, { n: 'Ben', sy: '🧢' }, { n: 'Amira', sy: '✏️' }, { n: 'Malik', sy: '🏀' }];
const FARBE = { g: { t: 'geht immer', sy: '🟢', f: '#3ddc97' }, y: { t: 'erst, wenn man sich kennt', sy: '🟡', f: '#ffd166' }, r: { t: 'geht keinen was an', sy: '🔴', f: '#ff5d73' } };
const RANG = { g: 0, y: 1, r: 2 };
const strenger = (a, b) => (RANG[a] >= RANG[b] ? a : b);

// Der Eisberg: je Person eine Spitze (sichtbar), passende Einstiege, drei Stufen Nachhaken. Je Stufe: beste Nachfrage
// (tiefer), eine okaye (kurze Antwort, nicht tiefer) und zwei, die zumachen (werten, Thema klauen, verhören, abwürgen).
const EISBERGE = [
  { id: 'chloe', n: 'Chloé', sy: '🎧', spitze: 'Kopfhörer auf. Busticket in der Hand. Schaut aus dem Fenster.',
    einstieg: { lied: 'So ein altes Lied. Kennt eh keiner.', bus: 'Ja. Einmal richtig.', weg: 'Fast eine Stunde. Linie 12, dann umsteigen.' },
    stufen: [
      { gut: '„Welches denn?“', ok: ['„Und dann?“', 'Nix und dann. Hör ich halt.'], schlecht: ['„Alte Musik? Echt jetzt? 😂“', '„Ich hör nur Rap.“'], a: '„Linie 12“ heißt es. Lustig, oder? Ich fahr jeden Tag Linie 12.', fund: 'Hört ein Lied, das heißt wie ihr Bus.' },
      { gut: '„Wie war das, als du es zum ersten Mal gehört hast?“', ok: ['„Welche Band?“', 'Kennst du eh nicht.'], schlecht: ['„Warum hörst du so was?“', '„Cool.“'], a: 'Im Bus. Ich war in die falsche Linie gestiegen und bin bis zur Endstation gefahren. Da lief es im Radio.', fund: 'Ist mal bis zur Endstation falsch gefahren.' },
      { gut: '„Und dann? Wie bist du zurückgekommen?“', ok: ['„Welche Endstation?“', 'Irgendwo im Nirgendwo.'], schlecht: ['„Wie peinlich 😂“', '„Mir passiert so was nie.“'], a: 'Zu Fuß. Eine Stunde. Seitdem nehm ich immer einen Bus früher. Und das Lied hör ich, damit ich nicht aufgeregt bin.', fund: 'Hört das Lied, damit sie im Bus ruhig bleibt.' },
    ], treffer: 'Bist du auch schon mal falsch gefahren – oder hast ein Lied, das dich ruhig macht?' },
  { id: 'malik', n: 'Malik', sy: '🏀', spitze: 'Basketball-Schuhe. Pflaster am Finger. Wippt mit dem Bein.',
    einstieg: { gut: 'Basketball. Ganz okay.', spiel: 'Gerade keins. Kein Bock auf Zocken.', serie: 'Nur Basketball-Videos.' },
    stufen: [
      { gut: '„Wie war dein bestes Spiel?“', ok: ['„Welche Position?“', 'Aufbau. Point Guard.'], schlecht: ['„Du bist doch voll klein dafür.“', '„Basketball ist langweilig.“'], a: 'Bestes? Eher das schlimmste. Letztes Jahr, Finale. Ich hab den letzten Wurf genommen … daneben.', fund: 'Hat im Finale den letzten Wurf verworfen.' },
      { gut: '„Und dann?“', ok: ['„Welche Mannschaft?“', 'U14, Junglinster.'], schlecht: ['„Oh nein, wie peinlich.“', '„Warum hast du nicht abgegeben?“'], a: 'Zwei Wochen nicht mehr ins Training. Dann hat der Trainer gesagt: Wer nie danebenwirft, wirft nie.', fund: 'War zwei Wochen nicht mehr im Training.' },
      { gut: '„Wie war das, wieder hinzugehen?“', ok: ['„Welcher Trainer?“', 'Der mit der Pfeife. Alle haben eine Pfeife.'], schlecht: ['„Ich hätte getroffen.“', '„Ist doch nur ein Spiel.“'], a: 'Komisch. Aber jetzt nehm ich den letzten Wurf wieder. Das Pflaster? Gestern, beim Training. Ich hab getroffen.', fund: 'Nimmt den letzten Wurf wieder – trotz Angst.' },
    ], treffer: 'Hattest du auch schon mal einen Moment, nach dem du am liebsten nie wieder hingegangen wärst?' },
  { id: 'amira', n: 'Amira', sy: '✏️', spitze: 'Zeichnet in ihr Heft. Hat gerade leise in einer anderen Sprache telefoniert.',
    einstieg: { sprachen: 'Arabisch, Französisch, Deutsch … und ein bisschen Luxemburgisch.', gut: 'Zeichnen, vielleicht.', essen: 'Rosenkohl. Wie alle.' },
    stufen: [
      { gut: '„Welche ist die schwerste?“', ok: ['„Und dann?“', 'Was „und dann“?'], schlecht: ['„Boah, Angeberin.“', '„Ich kann nur Deutsch, reicht doch.“'], a: 'Luxemburgisch. Alle reden so schnell, ich versteh nur die Hälfte.', fund: 'Versteht im Luxemburgischen nur die Hälfte.' },
      { gut: '„Wie war das am Anfang hier?“', ok: ['„Welche Wörter kannst du schon?“', 'Moien. Merci. Äddi.'], schlecht: ['„Dann lern halt mehr.“', '„Warum kannst du das nicht?“'], a: 'Am ersten Tag hab ich gar nichts gesagt. Nur gezeichnet. Bis jemand gefragt hat, was ich da zeichne.', fund: 'Hat am ersten Tag nur gezeichnet.' },
      { gut: '„Und dann?“', ok: ['„Was zeichnest du so?“', 'Leute. Aber das zeig ich nicht jedem.'], schlecht: ['„Zeichnen ist was für Kinder.“', '„Zeig mal her!“'], a: 'Dann hab ich ihr mein Heft gezeigt. So hab ich hier meine erste Freundin gefunden. Mit einer Frage.', fund: 'Hat ihre erste Freundin hier durch eine einzige Frage gefunden.' },
    ], treffer: 'Gab es bei dir auch mal einen ersten Tag, an dem du nichts gesagt hast?' },
];
const NACHHAK = [{ w: 'welche', t: '„Welche?“' }, { w: 'wie', t: '„Wie war das?“' }, { w: 'dann', t: '„Und dann?“' }];
const FRAGEN_GRUPPE = ['Warum ist „Wo wohnst du?“ für die einen grün – und für andere rot?', 'Welche Nachfrage hat im Eisberg am besten funktioniert – und warum gerade die?', 'Über wen hier wisst ihr fast nichts? (Nur denken, nicht sagen.) Welche grüne Frage passt zu dieser Person?'];

export function busSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const meineAmpel = () => ((T().ampel || {}).erg || {}).ich || {};

  // ---------- Teil 1: Fragen-Ampel ----------
  async function ampel() {
    R.hilfe('Jede Frage kommt einzeln. Tipp auf die Farbe, die für DICH stimmt: 🟢 geht immer · 🟡 erst, wenn man sich kennt · 🔴 geht keinen was an. Danach siehst du die Ampel der Gruppe.');
    await karteZeigen(R, { kicker: 'Teil 1 · Fragen-Ampel', titel: 'Welche Frage geht?', emoji: '🚦', text: 'Zehn Fragen. Für jede Frage entscheidest du: Wie fühlt sie sich für dich an? Es gibt kein Richtig. Danach siehst du, was vier andere aus der Gruppe gesagt haben.' });
    await R.einmal('ampel', { emoji: '🚦', titel: 'Die Fragen-Ampel', punkte: ['🟢 <b>Grün:</b> Die Frage geht immer.', '🟡 <b>Gelb:</b> Die Frage geht erst, wenn man sich besser kennt.', '🔴 <b>Rot:</b> Die Frage geht keinen was an.', 'Es gibt kein Richtig – nur deine Farbe.'] });
    const ich = {};
    for (let i = 0; i < FRAGEN.length; i++) {
      const f = FRAGEN[i];
      const el = R.seite('<span class="kr-kicker">Teil 1 · Fragen-Ampel · ' + (i + 1) + ' von ' + FRAGEN.length + '</span>' +
        '<div class="gz-punkte">' + FRAGEN.map((q, j) => '<i style="' + (ich[q.id] ? 'background:' + FARBE[ich[q.id]].f : j === i ? 'background:#fff' : '') + '"></i>').join('') + '</div>' +
        '<div class="gz-fall bs-karte"><span class="sy">❓</span><p data-vor>„' + esc(f.t) + '“</p><small>Jemand aus der Gruppe fragt dich das.</small></div>' +
        '<div class="gz-eimer">' + ['g', 'y', 'r'].map((k) => '<button type="button" class="gz-e" data-w="' + k + '" style="--e:' + FARBE[k].f + '"><span>' + FARBE[k].sy + '</span><b>' + FARBE[k].t + '</b></button>').join('') + '</div>', { schmal: true, aufgabe: 'Stell dir vor, jemand aus der Gruppe fragt dich das. Wie fühlt es sich an? Tipp eine Farbe.' });
      const { w } = await R.warte(el, '.gz-e');
      ich[f.id] = w; R.ton('klick');
      await R.pause(120);
    }
    // Ampel der Gruppe
    const gruppe = Object.fromEntries(FRAGEN.map((f) => [f.id, [ich[f.id], ...f.npc.split('')].reduce(strenger, 'g')]));
    const zelle = (k) => '<td style="background:' + FARBE[k].f + '"></td>';
    let el = R.seite('<span class="kr-kicker">Teil 1 · Die Ampel der Gruppe</span><h2 class="kr-h2">Rot schlägt Grün</h2><p class="kr-lead" data-vor>Hier sind deine Farben und die von vier anderen. Findet eine Person eine Frage rot, ist sie für die Gruppe rot. Tipp jetzt alle Fragen an, die man <b>in dieser Gruppe</b> wirklich stellen darf.</p>' +
      '<div class="bs-tabelle"><table><thead><tr><th></th><th>du</th>' + LEUTE4.map((l) => '<th title="' + l.n + '">' + l.sy + '<small>' + l.n + '</small></th>').join('') + '</tr></thead><tbody>' +
      FRAGEN.map((f) => '<tr data-f="' + f.id + '"><th><button type="button" class="bs-wahl" data-f="' + f.id + '">' + esc(f.t) + '</button></th>' + zelle(ich[f.id]) + f.npc.split('').map(zelle).join('') + '</tr>').join('') + '</tbody></table></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen</button></div>', { schmal: true, aufgabe: 'Tipp alle Fragen an, die für ALLE fünf grün sind 🟢. Nur die darf man in dieser Gruppe stellen. Dann „Prüfen“.' });
    const gewaehlt = new Set();
    el.addEventListener('click', (e) => { const b = e.target.closest('.bs-wahl'); if (!b || b.disabled) return; const id = b.dataset.f; if (gewaehlt.has(id)) gewaehlt.delete(id); else gewaehlt.add(id); b.classList.toggle('an', gewaehlt.has(id)); R.ton('klick'); });
    await R.warte(el, '[data-w="pruefen"]');
    const sollGruen = FRAGEN.filter((f) => gruppe[f.id] === 'g').map((f) => f.id);
    const zuViel = [...gewaehlt].filter((id) => !sollGruen.includes(id)), fehlt = sollGruen.filter((id) => !gewaehlt.has(id));
    const ok = !zuViel.length && !fehlt.length;
    el.querySelectorAll('.bs-wahl').forEach((b) => { b.disabled = true; const id = b.dataset.f; b.classList.add(sollGruen.includes(id) ? 'gruen' : 'nicht'); });
    const unterschiede = FRAGEN.filter((f) => f.warum && ich[f.id] === 'g' && gruppe[f.id] !== 'g');
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '" data-vor>' + (ok ? (sollGruen.length ? '✓ <b>Genau.</b> ' + sollGruen.length + (sollGruen.length === 1 ? ' Frage ist für alle grün. Mit der fangt ihr an.' : ' Fragen sind für alle grün. Mit denen fangt ihr an.') : '✓ <b>Genau.</b> Keine Frage ist für alle grün. Dann fangt ihr mit noch leichteren Fragen an – oder fragt erst: „Ist das okay für dich?“') : (zuViel.length ? '✗ <b>Zu viel:</b> ' + zuViel.map((id) => '„' + esc(FRAGEN.find((f) => f.id === id).t) + '“').join(', ') + ' – für jemanden ist das gelb oder rot. ' : '') + (fehlt.length ? '<b>Vergessen:</b> ' + fehlt.length + (fehlt.length === 1 ? ' Frage, die für alle grün ist.' : ' Fragen, die für alle grün sind.') : '')) + '</div>' +
      (unterschiede.length ? '<div class="kr-hinweis">💬 Für dich grün, für jemand anderen nicht: ' + unterschiede.map((f) => '<br>„' + esc(f.t) + '“ – ' + esc(f.warum)).join('') + '</div>' : '');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    R.aufgabe('Lies die Auflösung. Dann tipp „Weiter“.');
    R.ton(ok ? 'melodie2' : 'falsch');
    await R.warte(el, '[data-w="ok"]');
    return { ich, gruppe, ok, zuViel, fehlt: fehlt.length };
  }

  // ---------- Teil 2: Der Eisberg ----------
  async function eisberg() {
    R.hilfe('Fang mit einer Frage an, die zur Person passt – schau auf das, was man sieht. Dann hak nach. Die passende Nachfrage bringt dich tiefer. Werten, Verhören oder das Thema klauen macht zu. Du hast fünf Züge pro Person.');
    await karteZeigen(R, { kicker: 'Teil 2 · Der Eisberg', titel: 'Mehr, als man sieht', emoji: '🧊', text: 'Von jedem Menschen sieht man nur die Spitze. Drei Leute aus der Gruppe. Fang mit einer grünen Frage an, die zu ihnen passt. Dann hak nach – die passende Nachfrage bringt dich unter Wasser.',
      extra: R.fakt('In einer Studie mit Speed-Dates mochten die Leute ihr Gegenüber mehr, wenn es öfter nachgefragt hat.', 'Huang, Yeomans, Brooks, Minson & Gino 2017, Journal of Personality and Social Psychology') });
    await R.einmal('eisberg', { emoji: '🧊', titel: 'Der Eisberg', punkte: ['Von jedem Menschen sieht man nur die Spitze (oben).', 'Fang mit einer Frage an, die zu dem passt, was du siehst.', 'Dann hak nach: Die Nachfrage, die genau zur Antwort passt, bringt dich tiefer 🧊.', 'Werten, verhören („Warum?“) oder von dir selbst erzählen macht zu 🚪. Du hast 5 Züge pro Person.'] });
    const gruen = FRAGEN.filter((f) => (meineAmpel()[f.id] || f.npc[0]) !== 'r');
    const erg = [];
    for (const p of EISBERGE) erg.push(await eineb(p, gruen));
    const tief = erg.filter((x) => x.tiefe >= 3).length;
    const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">Teil 2 geschafft</span><h2 class="kr-h2">' + tief + ' von 3 bis zum Grund</h2><p class="kr-lead" data-vor>' +
      erg.map((x) => esc(x.n) + ': ' + (x.funde.length ? esc(x.funde[x.funde.length - 1]) : 'noch an der Oberfläche')).join('<br>') + '</p></div>' +
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true });
    R.ton(tief >= 2 ? 'melodie2' : 'pling');
    await R.warte(el, '[data-w="ok"]');
    return erg;
  }
  async function eineb(p, gruen) {
    let zuege = 5, tiefe = 0, zu = 0, passend = 0, offen = null;
    const funde = [], verlauf = [];
    const bild = () => {
      const schichten = p.stufen.map((s, i) => '<div class="eb-s' + (i < tiefe ? ' auf' : '') + '" style="--i:' + i + '"><span>' + (i < tiefe ? esc(s.fund) : '…') + '</span></div>').join('');
      return '<div class="eb"><div class="eb-spitze"><span class="sy">' + p.sy + '</span><b>' + esc(p.n) + '</b><small>' + esc(p.spitze) + '</small></div><div class="eb-wasser"></div><div class="eb-unten">' + schichten + '</div>' +
        '<div class="eb-zuege">' + Array.from({ length: 5 }, (_, i) => '<i class="' + (i < 5 - zuege ? 'weg' : '') + '"></i>').join('') + '<span>Züge</span></div></div>';
    };
    const sprech = () => '<div class="eb-chat">' + verlauf.map((v) => '<div class="kt-blase' + (v.ich ? ' ich' : '') + '">' + (v.ich ? '' : '<b>' + esc(p.n) + '</b>') + '<p>' + esc(v.t) + '</p></div>').join('') + '</div>';
    const el = R.seite('<span class="kr-kicker">Teil 2 · Der Eisberg · ' + esc(p.n) + '</span><div class="eb-feld">' + bild() + sprech() + '</div><h3 class="kt-frage eb-frage">Womit fängst du an?</h3><div class="kr-raster zwei eb-wahl"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Schau, was man bei ' + esc(p.n) + ' sieht (oben auf dem Eisberg). Wähl eine Frage, die dazu passt.' });
    const neu = (frage, optionen, rueck = '') => {
      el.querySelector('.eb-feld').innerHTML = bild() + sprech();
      el.querySelector('.eb-frage').textContent = frage;
      el.querySelector('.eb-wahl').innerHTML = optionen.map((o, i) => '<button type="button" class="kr-wahl" data-w="' + i + '" data-k="' + (o.k || '') + '"><span class="sy">' + (o.sy || '💬') + '</span><b>' + esc(o.t) + '</b>' + (o.x ? '<small>' + esc(o.x) + '</small>' : '') + '</button>').join('');
      el.querySelector('.tk-rueck').innerHTML = rueck;
      const c = el.querySelector('.eb-chat'); if (c) c.scrollTop = c.scrollHeight;
    };
    // Einstieg: sechs Fragen zur Auswahl (passende und unpassende, nur grüne/gelbe aus der eigenen Ampel)
    const passendIds = Object.keys(p.einstieg);
    const mischen = (x) => x.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    const passG = gruen.filter((f) => passendIds.includes(f.id));
    const auswahl = mischen([...(passG.length ? passG.slice(0, 2) : FRAGEN.filter((f) => passendIds.includes(f.id)).slice(0, 1)), ...mischen(gruen.filter((f) => !passendIds.includes(f.id))).slice(0, 4)]);
    neu('Womit fängst du an? Schau, was man sieht.', auswahl.map((f) => ({ t: f.t, sy: '❓', k: p.einstieg[f.id] ? 'gut' : 'x' })));
    while (zuege > 0 && !offen) {
      const { w } = await R.warte(el, '.eb-wahl [data-w]');
      const f = auswahl[+w]; zuege--;
      verlauf.push({ ich: true, t: f.t });
      if (p.einstieg[f.id]) { offen = f.id; verlauf.push({ t: p.einstieg[f.id] }); R.ton('pling'); }
      else { verlauf.push({ t: ['Hm. Keine Ahnung.', 'Nicht so wichtig.', 'Weiß nicht.'][zuege % 3] }); R.ton('klick'); auswahl.splice(+w, 1); neu('Passt nicht so. Andere Frage? Schau auf die Spitze.', auswahl.map((x) => ({ t: x.t, sy: '❓', k: p.einstieg[x.id] ? 'gut' : 'x' })), '<div class="kr-hinweis">Kurze Antwort, kein Faden. Was sieht man bei ' + esc(p.n) + '?</div>'); }
    }
    // Nachhaken
    while (offen && zuege > 0 && tiefe < p.stufen.length && zu < 2) {
      const s = p.stufen[tiefe];
      const opt = mischen([{ k: 'gut', t: s.gut }, { k: 'ok', t: s.ok[0] }, { k: 'schlecht', t: s.schlecht[0] }, { k: 'schlecht', t: s.schlecht[1] }]);
      R.aufgabe('Lies, was ' + esc(p.n) + ' gerade gesagt hat. Wähl die Nachfrage, die genau dazu passt – sie bringt dich tiefer.');
      neu('Wie hakst du nach?', opt.map((o) => ({ t: o.t, sy: '🎣', k: o.k })), el.querySelector('.tk-rueck').innerHTML);
      const { w } = await R.warte(el, '.eb-wahl [data-w]');
      const o = opt[+w]; zuege--;
      verlauf.push({ ich: true, t: o.t.replace(/[„“]/g, '') });
      let rueck = '';
      if (o.k === 'gut') { tiefe++; passend++; funde.push(s.fund); verlauf.push({ t: s.a }); rueck = '<div class="kr-hinweis gut">🧊 Tiefer. Die Nachfrage hat genau zur Antwort gepasst.</div>'; R.ton('pling'); R.vib(20); }
      else if (o.k === 'ok') { verlauf.push({ t: s.ok[1] }); rueck = '<div class="kr-hinweis">Gute Frage – aber sie passt nicht genau zu dem, was gerade gesagt wurde. Kurze Antwort.</div>'; R.ton('klick'); }
      else { zu++; verlauf.push({ t: zu >= 2 ? '… Egal. Ich muss los.' : 'Hm. Egal.' }); rueck = '<div class="kr-hinweis schlecht">🚪 Das macht zu. ' + (/😂|peinlich|langweilig|Kinder|Angeber|klein/.test(o.t) ? 'Werten tut weh – auch als Witz.' : /Warum/.test(o.t) ? '„Warum?“ klingt schnell nach Verhör.' : /^„(Ich|Mir) /.test(o.t) ? 'Damit nimmst du das Gespräch an dich.' : /Zeig mal/.test(o.t) ? 'Das drängt. Gerade wurde gesagt: Das zeig ich nicht jedem.' : /doch nur|halt |reicht doch|Cool/.test(o.t) ? 'Das macht klein, was der anderen Person wichtig ist.' : 'Das würgt das Gespräch ab.') + '</div>'; R.ton('falsch'); }
      el.querySelector('.tk-rueck').innerHTML = rueck;
    }
    // Ende bei dieser Person
    let treffer = null;
    if (tiefe >= p.stufen.length) {
      neu('Am Grund.', [{ t: 'Ja, so was kenn ich.', sy: '🤝' }, { t: 'So ähnlich.', sy: '〰️' }, { t: 'Nein – aber jetzt weiß ich mehr.', sy: '🧭' }], '<div class="kr-hinweis gut" data-vor>🧊 <b>Am Grund.</b> ' + esc(p.n) + ' hat dir etwas erzählt, das man nicht sieht. ' + esc(p.treffer) + '</div>');
      R.aufgabe('Kennst du so etwas auch? Tipp eine Antwort.');
      const { w } = await R.warte(el, '.eb-wahl [data-w]');
      treffer = ['ja', 'aehnlich', 'nein'][+w];
      R.ton(treffer === 'nein' ? 'pling' : 'melodie2');
    }
    el.querySelector('.eb-wahl').innerHTML = '';
    R.aufgabe('Tipp „Weiter“ – dann kommt die nächste Person.');
    el.querySelector('.tk-rueck').innerHTML += tiefe < p.stufen.length ? '<div class="kr-hinweis">' + (zu >= 2 ? esc(p.n) + ' hat zugemacht.' : 'Keine Züge mehr.') + ' Unter Wasser bleibt noch etwas. Nächstes Mal: erst die passende Frage, dann nachhaken.</div>' : (treffer !== 'nein' ? '<div class="kr-hinweis gut">🤝 <b>Unsichtbarer Treffer.</b> Das hätte man euch beiden nicht angesehen.</div>' : '');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { id: p.id, n: p.n, tiefe, passend, zu, einstieg: offen, funde, treffer };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const a = (T().ampel || {}).erg, e = (T().eisberg || {}).erg;
    return [
      { t: '🚦 Rot respektiert', ja: !!a && a.ok, x: a ? (a.ok ? 'Nur die Fragen, die für alle grün sind.' : 'Bei der Gruppen-Ampel noch daneben.') : '' },
      { t: '🧊 Bis zum Grund', ja: !!e && e.filter((x) => x.tiefe >= 3).length >= 2, x: e ? e.filter((x) => x.tiefe >= 3).length + ' von 3 Leuten' : '' },
      { t: '🎣 Nachhaken', ja: !!e && e.reduce((s, x) => s + x.passend, 0) >= 6 && e.reduce((s, x) => s + x.zu, 0) <= 1, x: e ? e.reduce((s, x) => s + x.passend, 0) + ' passende Nachfragen, ' + e.reduce((s, x) => s + x.zu, 0) + '× zugemacht' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(2);
    R.hilfe('Jetzt geht es um dich und deine Gruppe. Bei jeder Frage geht „Möchte ich nicht sagen“. Du entscheidest, was aufs Blatt kommt.');
    const a = stand.check = stand.check || { __privat: { rot: true, unterwasser: true } };
    const ich = meineAmpel();
    const gruen = FRAGEN.filter((f) => ich[f.id] === 'g').map((f) => ({ w: f.id, t: f.t }));
    await fragenSeite(R, { kicker: 'Meine Fragen-Ampel · 1 von 2', titel: 'In deiner echten Gruppe', lead: 'Denk an die Leute aus deinem Kurs.', a, fragen: [
      { id: 'kopf', titel: 'Über wen weißt du am wenigsten? Nur denken – keinen Namen schreiben.', art: 'chips', optionen: [{ w: 'ja', t: 'Hab jemanden im Kopf' }, { w: 'alle', t: 'Ich kenne alle gut' }], ohnePrivat: true },
      { id: 'frage', titel: 'Welche grüne Frage stellst du dieser Person diese Woche?', art: 'chips', optionen: gruen.length ? gruen : FRAGEN.slice(0, 6).map((f) => ({ w: f.id, t: f.t })), eigen: 'Oder deine eigene Frage …' },
      { id: 'nachhak', titel: 'Dein Nachhak-Satz', art: 'chips', optionen: NACHHAK, eigen: 'Oder dein eigener …' },
    ] });
    await fragenSeite(R, { kicker: 'Meine Fragen-Ampel · 2 von 2', titel: 'Unter Wasser', lead: 'Zwei Fragen nur für dich. Du kannst sie überspringen.', a, fragen: [
      { id: 'rot', titel: 'Welche Frage ist für dich rot – auch wenn andere sie grün finden?', art: 'feld', platz: 'Eine Frage reicht.' },
      { id: 'unterwasser', titel: 'Was ist bei dir unter Wasser – etwas, das man dir nicht ansieht?', art: 'feld', platz: 'Zum Beispiel: Ich spreche drei Sprachen. Oder: Ich bin morgens schon eine Stunde unterwegs.' },
      { id: 'fragtMich', titel: 'Wie fühlt es sich an, wenn jemand bei dir nachhakt?', art: 'chips', optionen: [{ w: 'gut', t: 'Gut – jemand interessiert sich' }, { w: 'kommt', t: 'Kommt drauf an, wer' }, { w: 'komisch', t: 'Eher komisch' }] },
    ], knopf: 'Meine Fragen-Ampel ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Meine Fragen-Ampel', datei: 'Meine-Fragen-Ampel', qrText: qrText(), text: 'Deine Ampel für die Gruppe. Rote Fragen stehen nur drauf, wenn du willst.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  const name = (w, l) => (l.find((x) => x.w === w) || {}).t || '';
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const ich = meineAmpel();
    const liste = [
      { id: 'frage', titel: 'Meine grüne Frage diese Woche', wert: a.frage_eigen || (ok(a.frage) ? (FRAGEN.find((f) => f.id === a.frage) || {}).t || '' : '') },
      { id: 'nachhak', titel: 'Mein Nachhak-Satz', wert: a.nachhak_eigen || (ok(a.nachhak) ? name(a.nachhak, NACHHAK) : '') },
      { id: 'rot', titel: 'Für mich rot', wert: ok(a.rot) ? a.rot : '' },
      { id: 'unterwasser', titel: 'Bei mir unter Wasser', wert: ok(a.unterwasser) ? a.unterwasser : '' },
      { id: 'fragtMich', titel: 'Wenn jemand bei mir nachhakt', wert: ok(a.fragtMich) ? ({ gut: 'Gut – jemand interessiert sich', kommt: 'Kommt drauf an, wer', komisch: 'Eher komisch' })[a.fragtMich] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    const privat = liste.filter((f) => !g(f.id) && f.wert).length;
    return { liste, ich, privat };
  }
  async function blattMalen() {
    const { liste, ich } = felder(), F = Object.fromEntries(liste.map((f) => [f.id, f]));
    const nach = (k) => FRAGEN.filter((f) => ich[f.id] === k).map((f) => f.t);
    const z = (f) => (f.zeigen ? f : { ...f, wert: '', leer: true });
    const e = (T().eisberg || {}).erg || [];
    return blattAuto({ titel: 'Meine Fragen-Ampel', unter: 'REAL TALK #00 · Stunde 2 · Mehr, als man sieht', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#5ee0b0', a2: '#ffd166', akzent: '#1f8a63',
      abschnitte: [
        { titel: 'Meine Ampel', felder: [{ titel: '🟢 Geht immer', wert: nach('g').slice(0, 8) }, { titel: '🟡 Erst, wenn man sich kennt', wert: nach('y').slice(0, 8) }] },
        { titel: 'Fragen und nachhaken', felder: [z(F.frage), z(F.nachhak), { titel: 'Im Eisberg bis zum Grund', wert: e.filter((x) => x.tiefe >= 3).map((x) => x.n + ': ' + x.funde[x.funde.length - 1]), leer: !e.some((x) => x.tiefe >= 3), breit: true }] },
        { titel: 'Ehrlich', felder: [z(F.rot), z(F.fragtMich), { ...z(F.unterwasser), breit: true }] },
      ],
      kaesten: { text: 'Eine grüne Frage + einmal nachhaken – bei jemandem, über den du wenig weißt. Dreimal.', n: 3 },
      fragen: FRAGEN_GRUPPE.slice(0, 2) });
  }
  function qrText() { const { liste } = felder(); return ['MEINE FRAGEN-AMPEL' + (R.spielerName ? ' · ' + R.spielerName : ''), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const am = (T().ampel || {}).erg, e = (T().eisberg || {}).erg || [];
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Eigene Ampel', am ? ['g', 'y', 'r'].map((k) => FARBE[k].sy + ' ' + Object.values(am.ich).filter((v) => v === k).length).join(' · ') : '–'],
      ['Gruppen-Ampel', am ? (am.ok ? 'richtig: nur die für alle grünen Fragen' : (am.zuViel.length ? 'zu viel gewählt: ' + am.zuViel.map((id) => '„' + FRAGEN.find((f) => f.id === id).t + '“').join(', ') : '') + (am.fehlt ? ' · ' + am.fehlt + ' vergessen' : '')) : '–'],
      ['Eisberg', e.map((x) => x.n + ' ' + x.tiefe + '/3' + (x.zu ? ' (' + x.zu + '× zugemacht)' : '')).join(' · ') || '–'],
      ['Passende Nachfragen', String(e.reduce((s, x) => s + x.passend, 0))],
      ['Unsichtbare Treffer', e.filter((x) => x.treffer && x.treffer !== 'nein').map((x) => x.n).join(', ') || 'keine'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', f.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🧊', kicker: 'REAL TALK #00 · Stunde 2 · Linie 12', titel: 'Mehr, als man sieht', text: 'Von jedem Menschen sieht man nur die Spitze. Zwei Teile: Welche Fragen gehen hier wirklich? Und wie kommt man mit Nachhaken unter Wasser?',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🧢 Busfahrer-Kappe verdient' : 'alle drei = Busfahrer-Kappe'); } },
      teile: [
        { id: 'ampel', t: 'Fragen-Ampel', sy: '🚦', x: 'Zehn Fragen. Deine Farbe – und die der Gruppe.', lauf: ampel, marke: (e) => (e.ok ? 'Rot respektiert' : 'gespielt') },
        { id: 'eisberg', t: 'Der Eisberg', sy: '🧊', x: 'Drei Leute. Passend fragen, dann nachhaken.', lauf: eisberg, marke: (e) => e.filter((x) => x.tiefe >= 3).length + '/3 am Grund' },
      ],
      schluss: { sy: '🚦', t: 'Meine Fragen-Ampel', x: 'Deine Ampel, deine Frage für diese Woche. Zum Drucken.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
