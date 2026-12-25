// Prüft die Kompass-Kapitel (kurs/kp*.js) ohne Browser: Aufbau nach dem Kapitel-Bauplan, Pflichtfelder je Teil-Art,
// gültige Antworten, Selbstlernen ohne Unterricht (Teil „erklaeren“ am Anfang, kein Verweis auf die Stunde im Einstieg),
// Emoji, die Safari 14 (iPad) zeigen kann, keine Jugendsprache.
// Aufruf: node tests/kp-daten-check.mjs [KP09 KP10-2 …]   (ohne Argument: alle Kapitel)   · STRENG=0 → Bauplan nur als Hinweis
import { KOMPASS, KOMPASS_HEFTE } from '../src/lycee/kurs/kompass-daten.js';
import { wissen } from '../src/lycee/training/klasse.js';
import { KNIFFLIG } from '../src/lycee/training/quiz-wahl.js';

const ARTEN = ['zwick', 'erklaeren', 'karte', 'paare', 'molekuel', 'test', 'quiz', 'raten', 'sortieren', 'faelle', 'ordnen', 'experiment', 'achtsam', 'wahl', 'ampel', 'kenntest', 'spielerkarte', 'tag', 'chat', 'spiegel', 'turnier', 'lauf'];
const VERSUCHE = ['zahlen', 'reaktion', 'zaehlen', 'zeit', 'puls', 'merken', 'wurf', 'urteil', 'stopp', 'teilen', 'naehe', 'skala'];
const UEBEN = ['quiz', 'raten', 'sortieren', 'faelle', 'ordnen', 'ampel', 'paare', 'test', 'molekuel', 'experiment', 'kenntest', 'spielerkarte', 'tag', 'chat', 'spiegel', 'turnier', 'lauf'];
const STRENG = process.env.STRENG !== '0';
const filter = process.argv.slice(2);
let fehler = 0, hinweise = 0;
const F = (c, m) => { fehler++; if (fehler < 120) console.log('  ✗ ' + c + ': ' + m); };
const H = (c, m) => { hinweise++; if (hinweise < 80) console.log('  · ' + c + ': ' + m); };
const B = (c, m) => (STRENG ? F : H)(c, m);   // Bauplan
const text = (x) => String(x == null ? '' : x).replace(/<[^>]+>/g, '');
// Emoji, die erst ab Unicode-Emoji 14 kommen (Safari 14.1 zeigt sie als leeres Kästchen)
const ERLAUBT_1FA = [[0x1fa70, 0x1fa74], [0x1fa78, 0x1fa7a], [0x1fa80, 0x1fa86], [0x1fa90, 0x1faa8], [0x1fab0, 0x1fab6], [0x1fac0, 0x1fac2], [0x1fad0, 0x1fad6]];
const zuNeu = (s) => [...String(s)].filter((ch) => { const c = ch.codePointAt(0);
  if (c >= 0x1fa70 && c <= 0x1faff) return !ERLAUBT_1FA.some(([a, b]) => c >= a && c <= b);
  return c === 0x1f979 || c === 0x1f9cc || (c >= 0x1f6dc && c <= 0x1f6df) || c === 0x1f7f0 || c === 0x1f6dd; });
const SLANG = /\b(krass|bro|digga|alter!|cringe|lit|chillig|abgefahren|mega|safe\b|lowkey|sus|yolo|fly)\b/i;

function alleTexte(o, out = []) {
  if (o == null) return out;
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach((x) => alleTexte(x, out));
  else if (typeof o === 'object') Object.values(o).forEach((x) => alleTexte(x, out));
  return out;
}

for (const [heft, name, kapitel] of KOMPASS_HEFTE) {
  kapitel.forEach((titel, i) => {
    const code = 'KP' + heft + '-' + (i + 1);
    if (filter.length && !filter.some((f) => code.startsWith(f))) return;
    const d = KOMPASS[code];
    if (!d) { H(code, 'noch nicht gebaut (' + name + ' · ' + titel + ')'); return; }
    if (d.heft !== heft || d.nr !== i + 1) F(code, 'heft/nr passt nicht (' + d.heft + '/' + d.nr + ')');
    if (d.titel !== titel) F(code, 'Titel „' + d.titel + '“ ≠ Verzeichnis „' + titel + '“');
    for (const f of ['frage', 'emoji', 'einstieg', 'kurz', 'skill']) if (!d[f]) F(code, 'Feld fehlt: ' + f);
    if (!Array.isArray(d.check) || d.check.length !== 3) F(code, 'check braucht genau 3 Sätze');
    if (!Array.isArray(d.belohnung) || !d.belohnung[0] || !d.belohnung[1] || !d.belohnung[1].art) F(code, 'belohnung fehlt: [Name, { art, sy, wert, farbe? }] (Garderobe im Schulspiel)');
    if (!Array.isArray(d.fragen) || d.fragen.length < 2) F(code, 'fragen: mindestens 2 Gesprächsfragen');
    if (/im kurs habt ihr|in der stunde habt ihr|im heft habt ihr|habt ihr im kurs/i.test(d.einstieg || '')) B(code, 'Einstieg setzt die Stunde voraus – muss auch allein verständlich sein');
    const T = d.teile || [], ids = new Set();
    if (T.length < 5 || T.length > 9) B(code, T.length + ' Teile (Bauplan: 5–8 und die Zwickmühle)');
    if (!T.length || T[0].art !== 'erklaeren') B(code, 'erster Teil muss „erklaeren“ sein (Selbstlernen)');
    if (!T.some((t) => t.art === 'achtsam')) B(code, 'keine Achtsamkeitsübung');
    if (!T.some((t) => t.art === 'wahl')) B(code, 'kein „wahl“-Teil (Mein Plan fürs Blatt)');
    if (!T.some((t) => t.art === 'experiment' || t.art === 'kenntest' || t.art === 'spiegel' || t.art === 'lauf' || (t.vorhersage && (t.art === 'quiz' || t.art === 'raten')))) B(code, 'kein Experiment und keine Vorhersage');
    if (T.filter((t) => UEBEN.includes(t.art)).length < 2) B(code, 'weniger als 2 Übungsteile');
    { const z = T.filter((t) => t.art === 'zwick'); if (z.length !== 1) F(code, 'genau eine Zwickmühle je Kapitel (zwick-daten.js)');
      for (const { z: q } of z) { if (!q.kurz || !q.text || !/^Und wenn .*\?$/.test(q.wechsel || '')) F(code, 'Zwickmühle: kurz, text und Wechsel-Frage „Und wenn …?“'); if ((q.o || []).length !== 3 || q.o.some((o) => !o[0] || !o[1])) F(code, 'Zwickmühle: 3 Antworten, jede mit ihrem Preis'); if ((q.w || []).length !== 2 || q.w.some((w) => !w[0] || !w[1])) F(code, 'Zwickmühle: zwei Werte mit Zeichen');
        const n = q.text.split(/\s+/).length; if (n > 34) B(code, 'Zwickmühle: ' + n + ' Wörter (höchstens 34)'); } }
    for (const t of T) {
      const c = code + '/' + (t.id || '?');
      if (!t.id) F(c, 'id fehlt'); else if (ids.has(t.id)) F(c, 'id doppelt'); else ids.add(t.id);
      if (!ARTEN.includes(t.art)) { F(c, 'unbekannte Art ' + t.art); continue; }
      for (const f of ['t', 'sy', 'x']) if (!t[f]) F(c, 'Feld fehlt: ' + f);
      if (t.art === 'erklaeren') {
        if (!Array.isArray(t.karten) || t.karten.length < 2 || t.karten.length > 6) F(c, 'erklaeren: 2–6 Karten');
        (t.karten || []).forEach((k, j) => { if (!k.sy || !k.titel || !k.text) F(c, 'Karte ' + (j + 1) + ': sy/titel/text fehlt');
          const w = text(k.text).split(/\s+/).length; if (w > 60) B(c, 'Karte ' + (j + 1) + ' hat ' + w + ' Wörter (höchstens 60)'); });
        if (!t.check) B(c, 'erklaeren ohne Verständnisfrage (check)');
        else { const k = t.check; if (!k.frage || !Array.isArray(k.optionen) || k.optionen.length < 2 || !(k.richtig >= 0 && k.richtig < k.optionen.length) || !k.x) F(c, 'check unvollständig');
          if (k.karte != null && !(k.karte >= 0 && k.karte < t.karten.length)) F(c, 'check.karte außerhalb'); }
      }
      if (t.art === 'quiz') { if (!(t.fragen || []).length) F(c, 'quiz ohne fragen'); (t.fragen || []).forEach((q, j) => { if (!q.t || typeof q.wahr !== 'boolean' || !q.x) F(c, 'Frage ' + (j + 1) + ' unvollständig (t, wahr, x)'); }); }
      if (t.art === 'raten') { if (!(t.fragen || []).length) F(c, 'raten ohne fragen'); (t.fragen || []).forEach((q, j) => { if (!Array.isArray(q.optionen) || q.optionen.length < 2 || !(q.richtig >= 0 && q.richtig < q.optionen.length)) F(c, 'Frage ' + (j + 1) + ': optionen/richtig'); if (new Set(q.optionen).size !== (q.optionen || []).length) F(c, 'Frage ' + (j + 1) + ': doppelte Option'); }); }
      if (t.art === 'sortieren') { const e = new Set((t.eimer || []).map((x) => x[0])); if (e.size < 2) F(c, 'sortieren: mindestens 2 Eimer'); (t.dinge || []).forEach((x, j) => { if (!e.has(x[1])) F(c, 'Ding ' + (j + 1) + ' in unbekanntem Eimer ' + x[1]); }); if ((t.dinge || []).length < 4) F(c, 'sortieren: mindestens 4 Dinge'); if (!t.frage) F(c, 'sortieren: frage fehlt'); }
      if (t.art === 'faelle') (t.faelle || []).forEach((f, j) => { if (!f.text || !Array.isArray(f.optionen) || f.optionen.length < 2) F(c, 'Fall ' + (j + 1) + ' unvollständig'); else if (!f.offen && !f.optionen.some((o) => o[1] === true)) F(c, 'Fall ' + (j + 1) + ' ohne richtige Antwort'); else if (!f.offen && f.optionen.some((o) => !o[2])) F(c, 'Fall ' + (j + 1) + ': jede Antwort braucht ein Warum'); });
      if (t.art === 'ordnen') { if ((t.schritte || []).length < 3) F(c, 'ordnen: mindestens 3 Schritte'); if (!t.frage) F(c, 'ordnen: frage fehlt'); }
      if (t.art === 'achtsam') { if ((t.schritte || []).length < 3) F(c, 'achtsam: mindestens 3 Schritte'); if (!t.text) F(c, 'achtsam: text fehlt'); }
      if (t.art === 'wahl') { const n = (t.optionen || []).length; if (!(t.min >= 1 && t.max >= t.min && t.max <= n)) F(c, 'wahl: min/max passt nicht zu ' + n + ' Optionen'); if (!t.frage) F(c, 'wahl: frage fehlt'); if (!t.blatt) H(c, 'wahl ohne blatt'); }
      if (t.art === 'ampel') { if ((t.farben || []).length !== 3 || (t.dinge || []).length < 4) F(c, 'ampel: 3 Farben, mindestens 4 Dinge'); }
      if (t.art === 'experiment' && !VERSUCHE.includes(t.versuch)) F(c, 'unbekannter Versuch ' + t.versuch);
      if (t.art === 'kenntest') { const ok = ['zeit', 'merken', 'wurf', 'reaktion']; if (!(t.challenges || []).length) F(c, 'kenntest ohne challenges'); (t.challenges || []).forEach((k, j) => { if (!ok.includes(k.id)) F(c, 'Challenge ' + (j + 1) + ': unbekannte id ' + k.id); if ((k.stufen || []).length !== 3 || !k.frage || !k.titel) F(c, 'Challenge ' + (j + 1) + ': titel, frage, 3 stufen'); }); }
      if (t.art === 'tag') { const ids = (t.balken || []).map((b) => b[0]);
        if (ids.length < 3) F(c, 'tag: mindestens 3 Balken');
        ids.forEach((id) => { if (!(t.start || {})[id] && (t.start || {})[id] !== 0) F(c, 'tag: start fehlt für ' + id); if (!(t.gefuehle || {})[id]) F(c, 'tag: gefuehle fehlt für ' + id); if (!(t.tipps || {})[id]) F(c, 'tag: tipps fehlt für ' + id); });
        if ((t.momente || []).length < 4) F(c, 'tag: mindestens 4 Momente');
        (t.momente || []).forEach((m, j) => { if (!m.zeit || !m.text || (m.optionen || []).length < 2) F(c, 'Moment ' + (j + 1) + ' unvollständig');
          (m.optionen || []).forEach((o) => { if (!o[0] || !o[2] || typeof o[1] !== 'object' || Object.keys(o[1]).some((k) => !ids.includes(k))) F(c, 'Moment ' + (j + 1) + ': Option „' + o[0] + '“ braucht Text, Balken-Änderung mit bekannten ids und Folge'); });
          if (m.ereignis && Object.keys(m.ereignis[1] || {}).some((k) => !ids.includes(k))) F(c, 'Moment ' + (j + 1) + ': Ereignis mit unbekanntem Balken'); }); }
      if (t.art === 'chat') { const ids = (t.familien || []).map((b) => b[0]);
        if ((t.chats || []).length < 2) F(c, 'chat: mindestens 2 Chats');
        (t.chats || []).forEach((h, j) => { const n = 'Chat ' + (j + 1);
          if (!h.name || !(h.start || []).length) F(c, n + ': name/start fehlt');
          if (!(h.fragen || []).some((f) => f[1] === true)) F(c, n + ': keine gute Frage'); if ((h.fragen || []).some((f) => !f[1] && !f[3])) F(c, n + ': schlechte Frage ohne Hinweis');
          if (!ids.includes(h.beduerfnis) || (h.auch && !ids.includes(h.auch))) F(c, n + ': unbekanntes Bedürfnis'); if (!h.warum) F(c, n + ': warum fehlt');
          if ((h.antworten || []).filter((a) => a[1] === true).length !== 1 || (h.antworten || []).some((a) => a.length < 4 || !a[2] || !a[3])) F(c, n + ': genau eine gute Antwort, jede mit Warum und Reaktion'); }); }
      if (t.art === 'spiegel') { if (!(t.versuche >= 3 && t.versuche <= 8) || !(t.sek >= 15)) F(c, 'spiegel: 3–8 Versuche, sek ≥ 15'); if (!t.vorhersage || (t.optionen || []).length !== 3) F(c, 'spiegel: vorhersage mit 3 Optionen'); }
      if (t.art === 'turnier') { const namen = (t.werte || []).map((w) => w[1]);
        if (namen.length !== 8) F(c, 'turnier: genau 8 Werte'); if ((t.werte || []).some((w) => !w[0] || !w[2])) F(c, 'turnier: jeder Wert braucht sy und Beschreibung');
        (t.test || []).forEach((f, j) => { if (!f.text || !f.a || !f.b || !namen.includes(f.a[1]) || !namen.includes(f.b[1]) || f.a[1] === f.b[1]) F(c, 'Alltags-Check ' + (j + 1) + ': a/b mit zwei verschiedenen Werten aus der Liste'); });
        if ((t.test || []).length < 3) F(c, 'turnier: mindestens 3 Alltags-Situationen'); }
      if (t.art === 'lauf') { if (!t.ziel || (t.hindernisse || []).length < 3) F(c, 'lauf: ziel und mindestens 3 Hindernisse');
        (t.hindernisse || []).forEach((h, j) => { if (!h.id || !h.wenn || !h.gut || (h.schlecht || []).length < 2) F(c, 'Hindernis ' + (j + 1) + ' unvollständig'); });
        if (!t.vorhersage || (t.optionen || []).length !== 3 || !t.optionen.some((o) => o[1] === 'mit')) F(c, 'lauf: vorhersage mit 3 Optionen (ohne/mit/gleich)'); }
      if (t.art === 'spielerkarte') { if ((t.rollen || []).length < 3 || (t.werte || []).length !== 6 || !(t.akku || []).length || !(t.superkraft || []).length || !(t.kryptonit || []).length) F(c, 'spielerkarte: rollen, 6 werte, akku, superkraft, kryptonit'); }
      // Verräter: Ist die richtige Antwort fast immer die längste, rät man ohne zu lesen (Hinweis, kein Fehler)
      { const fragen = t.art === 'raten' ? (t.fragen || []).map((q) => [q.optionen, [q.richtig]]) : t.art === 'faelle' ? (t.faelle || []).filter((f) => !f.offen).map((f) => [f.optionen.map((o) => o[0]), f.optionen.map((o, j) => (o[1] === true ? j : -1)).filter((j) => j >= 0)]) : t.art === 'erklaeren' && t.check ? [[t.check.optionen, [t.check.richtig]]] : [];
        const laengste = fragen.filter(([op, ri]) => { const L = op.map((o) => text(o).length), m = Math.max(...L); return ri.some((j) => L[j] === m) && L.filter((x) => x >= m * 0.8).length === 1; }).length;
        if (fragen.length >= 2 && laengste / fragen.length > 0.6) H(c, 'richtige Antwort meist deutlich die längste (' + laengste + ' von ' + fragen.length + ')');
        if (fragen.length === 1 && laengste === 1 && t.art === 'erklaeren') H(c, 'Verständnisfrage: richtige Antwort deutlich die längste'); }
      if (t.vorhersage && !(t.vorhersageOptionen || t.optionen || []).length) F(c, 'vorhersage ohne Optionen');
    }
    for (const s of alleTexte({ ...d, teile: T.map((t) => { const { blatt, ergebnis, deutung, ...r } = t; return r; }) })) {
      const neu = zuNeu(s); if (neu.length) F(code, 'Emoji zu neu für Safari 14: ' + neu.join(' ') + ' in „' + text(s).slice(0, 40) + '“');
      if (SLANG.test(text(s))) B(code, 'Jugendsprache: „' + text(s).match(SLANG)[0] + '“ in „' + text(s).slice(0, 50) + '“');
      if (/undefined|NaN/.test(s)) F(code, 'undefined/NaN im Text');
    }
  });
}
// Klassen-Quiz: jede ausgewählte Frage gibt es wirklich, und jedes Heft hat mindestens vier
{ const da = new Set(wissen('alle').map((f) => f.t)); for (const t of KNIFFLIG) if (!da.has(t)) F('Klassen-Quiz', 'Frage nicht gefunden: ' + t);
  for (const [h] of KOMPASS_HEFTE) { const n = wissen(h).filter((f) => KNIFFLIG.has(f.t)).length; if (n < 4) F('Klassen-Quiz', '#' + h + ' hat nur ' + n + ' ausgewählte Fragen'); } }
console.log(fehler ? '✗ ' + fehler + ' Fehler' + (hinweise ? ', ' + hinweise + ' Hinweise' : '') : '✓ alles in Ordnung' + (hinweise ? ' (' + hinweise + ' Hinweise)' : ''));
process.exit(fehler ? 1 : 0);
