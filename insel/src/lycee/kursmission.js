// Annexe Junglinster – Lernen im eigenen Fenster (🎟): Prüfungs-Training (Deutsch, Mathe, Français, Module 1–9), Kompass-Vertiefung
// (36 Kapitel der Hefte #00–#08), Codes der Lehrperson und die Resümees (Lehrer-Ansicht).
// Umbau 3.12.2026: keine Geschichte, keine Welt-Missionen mehr – die REAL-TALK-Missionen sind durch den Kompass ersetzt.
// Gespeicherte Ergebnisse früherer Missionen bleiben lesbar (Lehrer-Ansicht, „Meine Resümees“). Speicher: S.merke.km (frei, fertig, verlauf).
// Codes: TEST-DE1 … TEST-FR9, KP00-1 … (Kompass), DEUTSCH / MATHE / FRANCAIS (nächste Lektion), LEHRER (Lehrer-Ansicht).
import { createKurs } from './kurs/index.js';
import INFO from './kurs-missionen.json';
import { KOMPASS, KOMPASS_HEFTE, KOMPASS_BEREICHE, kpCode } from './kurs/kompass-daten.js';
import { PRUEFUNGEN, PT_FAECHER, PT_TECHNIK, TECHNIK_KLASSEN, ptCode, ptDa } from './kurs/pruefung-daten.js';
import { stufeText } from './kurs/pruefung-hilfe.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Infos zu allen Codes: TEST-FR1 (kurs-missionen.json), Kompass, Prüfungs-Trainings. Frühere REAL-TALK-Missionen nur für alte Resümees.
const REIHE_ALT = Object.entries(INFO.hefte).flatMap(([heft, l]) => l.map((m, i) => ({ ...m, heft, nr: i + 1 })));
export const INFO_LISTE = REIHE_ALT.filter((m) => m.reihe).concat(kompassInfo(), pruefungInfo());
function kompassInfo() {
  return Object.entries(KOMPASS).map(([code, d]) => ({ code, titel: d.titel, ort: 'Eigenes Fenster', reihe: 'Kompass #' + d.heft + ' · Kapitel ' + d.nr, badge: 'K' + d.heft + '·' + d.nr,
    kurz: d.kurz, belohnung: d.belohnung[0], skill: d.skill, item: d.belohnung[1], heft: d.heft, nr: d.nr }));
}
function pruefungInfo() {
  const FN = { de: 'Deutsch', ma: 'Mathe', fr: 'Français' };
  return Object.entries(PRUEFUNGEN).map(([code, d]) => ({ code, titel: d.titel, ort: 'Eigenes Fenster', reihe: FN[d.fach] + ' · Prüfungs-Training', badge: d.fach.toUpperCase() + '·' + (d.klasse || d.nr),
    kurz: 'Training für den ' + FN[d.fach] + '-Test ' + stufeText(d) + ' (' + d.thema + '). ' + d.etappen.length + ' Etappen wie die Teile des Tests: Lernen, Üben, Wie im Test. Fehler kommen wieder – und am Ende der Bosskampf: ein Probe-Test über 60 Punkte.',
    belohnung: d.belohnung[0], skill: 'Für den Test lernen', item: d.belohnung[1], heft: d.fach.toUpperCase(), nr: d.nr }));
}
const infoVon = (code) => INFO_LISTE.find((m) => m.code === code) || REIHE_ALT.find((m) => m.code === code);
const reiheText = (x) => (x && x.reihe ? x.reihe : 'REAL TALK #' + x.heft + ' · Stunde ' + x.nr);
const badge = (x) => (x && x.badge ? x.badge : '#' + x.heft + '·' + x.nr);
// Code säubern: Groß, ohne Leerzeichen, „ANNEXE:“ vom QR weg, O/0 und Bindestrich großzügig
export function codeNorm(roh) {
  const c = String(roh || '').toUpperCase().replace(/^\s*ANNEXE\s*:\s*/, '').replace(/[\s_.]+/g, '').replace(/–|—/g, '-');
  if (c === 'LEHRER' || c === 'LEHRERIN' || c === 'LEHRPERSON') return 'LEHRER';
  const treffer = INFO_LISTE.find((m) => m.code === c || m.code.replace('-', '') === c.replace('-', '') || m.code.replace('-', '') === c.replace(/O/g, '0').replace('-', ''));
  return treffer ? treffer.code : null;
}

export function createKursMissionen({ ui, ton = () => {}, vib = () => {}, zustand, sichern, api }) {
  const M = () => { const S = zustand(); S.merke.km = S.merke.km || { frei: [], aktiv: null }; return S.merke.km; };
  const kurs = createKurs({ ui, ton, vib, zustand, sichern, api });   // Aktivitäten im eigenen Fenster (kurs/)

  // ---------- Resümee ----------
  const skillText = (e) => !e.skillVon ? 'In dieser Mission ging es vor allem ums Hinschauen.' :
    e.skillJa === e.skillVon ? 'Du hast den Skill jedes Mal angewendet (' + e.skillJa + ' von ' + e.skillVon + ').' :
    e.skillJa === 0 ? 'Diesmal hast du den Skill noch nicht eingesetzt. Das ist ein Anfang: Jetzt weißt du, wo er gefehlt hätte.' :
    'Du hast den Skill ' + e.skillJa + ' von ' + e.skillVon + ' Mal angewendet.';
  function resuemeeHtml(e, { mitFeld = false, name = '' } = {}) {
    if (e.art === 'spiel') return kurs.resuemeeHtml(e, { name });
    const d = new Date(e.datum);
    const gut = e.entscheidungen.filter((x) => x.skill === 1), probier = e.entscheidungen.filter((x) => x.skill === 0 && x.besser);
    return '<div class="km-res"><div class="km-res-kopf"><span class="km-kicker">Resümee · ' + esc(reiheText(e)) + (name ? ' · ' + esc(name) : '') + '</span><h2>' + esc(e.titel) + '</h2>' +
      '<p class="km-skill">Skill: <b>' + esc(e.skill) + '</b> · ' + d.toLocaleDateString('de-LU') + ' · ' + e.min + ' Min.</p></div>' +
      '<section><h3>Was du entschieden hast – und was dann passiert ist</h3><ol class="km-ent">' + e.entscheidungen.map((x) => '<li class="' + (x.skill === 1 ? 'ja' : x.skill === 0 ? 'nein' : '') + '"><b>' + esc(x.t) + '</b>' + (x.folge ? '<span>→ ' + esc(x.folge) + '</span>' : '') + '</li>').join('') + '</ol></section>' +
      (e.momente.length ? '<section><h3>Die Wendung</h3><ul class="km-mom">' + e.momente.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></section>' : '') +
      '<section class="km-sk"><h3>Dein Skill</h3><p>' + esc(skillText(e)) + '</p>' +
      (gut.length ? '<p><b>Das lief gut:</b> ' + gut.slice(0, 3).map((x) => esc(x.t)).join(' · ') + '</p>' : '') +
      (probier.length ? '<p><b>Nächstes Mal probieren:</b> ' + probier.slice(0, 2).map((x) => esc(x.besser)).join(' · ') + '</p>' : '') + '</section>' +
      (e.skalen.length ? '<section><h3>Deine Einschätzung</h3><ul class="km-mom">' + e.skalen.map((s) => '<li>' + esc(s.frage) + ' <b>' + s.wert + ' / 10</b></li>').join('') + '</ul></section>' : '') +
      (e.notizen.length ? '<section><h3>Deine Notizen</h3><ul class="km-mom">' + e.notizen.map((n) => '<li>' + esc(n.frage) + ' <i>„' + esc(n.text) + '“</i></li>').join('') + '</ul></section>' : '') +
      (mitFeld ? '<section><h3>Dein Satz (freiwillig)</h3><textarea class="km-satz" rows="2" maxlength="240" placeholder="' + esc(mitFeld) + '"></textarea></section>' : (e.satz ? '<section><h3>Dein Satz</h3><p class="km-zitat">„' + esc(e.satz) + '“</p></section>' : '')) +
      '<section class="km-gruppe"><h3>💬 Frage für die Gruppe</h3><p>' + esc(e.frage) + '</p></section></div>';
  }
  function resuemeeZeigen(e) {
    return new Promise((ok) => {
      const k = ui.ebeneAuf('km', resuemeeHtml(e, { name: zustand().name }) + '<p class="km-hinweis">Gespeichert auf diesem Gerät. Deine Lehrperson kann es sich mit dir ansehen.</p><div class="km-knoepfe"><button type="button" class="ly-btn ly-primaer" data-a="ok">Fertig</button></div>');
      k.querySelector('[data-a="ok"]').onclick = () => { ui.ebeneZu(); ok(); };
    });
  }
  const alsText = (e, name) => e.art === 'spiel' ? kurs.text(e, name) : [
    'REAL TALK – Mission „' + e.titel + '“ (#' + e.heft + ', Stunde ' + e.nr + ')' + (name ? ' · ' + name : ''),
    'Skill: ' + e.skill + ' · ' + new Date(e.datum).toLocaleDateString('de-LU') + ' · ' + e.min + ' Min.',
    'Entscheidungen:', ...e.entscheidungen.map((x, i) => (i + 1) + '. ' + x.t + (x.folge ? ' → ' + x.folge : '') + (x.skill === 1 ? ' ✓' : '')),
    ...(e.momente.length ? ['Wendung: ' + e.momente.join(' ')] : []),
    skillText(e),
    ...(e.skalen.length ? e.skalen.map((s) => s.frage + ' ' + s.wert + '/10') : []),
    ...(e.notizen.length ? e.notizen.map((n) => n.frage + ' „' + n.text + '“') : []),
    ...(e.satz ? ['Mein Satz: „' + e.satz + '“'] : []),
    'Frage für die Gruppe: ' + e.frage,
  ].join('\n');
  async function teilen(liste) {
    const name = zustand().name || '';
    const text = liste.map((e) => alsText(e, name)).filter(Boolean).join('\n\n———\n\n');
    if (!text) return;
    try { if (navigator.share) { await navigator.share({ title: 'Annexe – Resümee' + (name ? ' von ' + name : ''), text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); ui.toast('<b>📋 Kopiert</b><span>Jetzt in eine Mail oder Nachricht einfügen.</span>'); }
    catch (e) { ui.toast('<b>Teilen geht hier nicht</b><span>Bitte die Lehrer-Ansicht zeigen.</span>'); }
  }

  // ---------- Fenster: Prüfungs-Training, Kompass, Code ----------
  // art: '' = alles, 'pt' = nur Prüfungs-Training (Saal 1.04), 'kompass' = nur Kompass (Aula)
  function fenster(meldung = '', art = '') {
    const m = M(), fertig = m.fertig || {};
    const TITEL = { pt: ['Saal 1.04', '📚 Prüfungs-Training'], kompass: ['Aula', '🧭 Kompass'] }[art] || ['Annexe Junglinster', '🎟 Lernen'];
    const k = ui.ebeneAuf('km', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><div class="km-fenster"><span class="km-kicker">' + TITEL[0] + '</span><h2>' + TITEL[1] + '</h2>' +
      (api.titelModus ? '<p class="km-leer">Du spielst als <b>' + esc(zustand().name || '') + '</b> · ' + (zustand().jetons || 0) + ' Jetons.</p>' : '') +
      (art !== 'kompass' ? pruefungHtml(fertig) : '') + (art !== 'pt' ? kompassHtml(fertig, art === 'kompass') : '') +
      '<p class="km-leer">Einen Code von deiner Lehrperson? Hier eintippen.</p>' +
      '<form class="km-code"><input type="text" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="z. B. TEST-MA3" maxlength="24" aria-label="Code"><button type="submit" class="ly-btn ly-primaer">Los</button></form>' +
      (meldung ? '<p class="km-meldung">' + meldung + '</p>' : '') +
      '<p class="km-fuss"><button type="button" class="ly-link" data-a="meine">Meine Resümees (' + Object.keys(fertig).length + ')</button>' + (art ? ' · <button type="button" class="ly-link" data-a="alles">Alles zeigen</button>' : '') + '</p></div>');
    const code = k.querySelector('form.km-code'), inp = code.querySelector('input'); inp.addEventListener('keydown', (e) => e.stopPropagation());
    k.querySelector('.ly-zu').onclick = () => ui.ebeneZu();
    code.onsubmit = (e) => { e.preventDefault(); codeRein(inp.value); };
    k.querySelectorAll('[data-start]').forEach((b) => { b.onclick = () => karte(b.dataset.start); });
    k.querySelectorAll('[data-weg]').forEach((b) => { b.onclick = () => weg(b.dataset.weg); });
    k.querySelectorAll('[data-fall]').forEach((b) => { b.onclick = async () => { ui.ebeneZu(); await api.training.fall(b.dataset.fall); }; });
    k.querySelectorAll('[data-tr]').forEach((b) => { b.onclick = () => { ui.ebeneZu(); api.training[b.dataset.tr](); }; });
    k.querySelectorAll('[data-bw]').forEach((b) => { b.onclick = () => { ui.ebeneZu(); api.bodenweg(b.dataset.bw); }; });
    k.querySelector('[data-a="meine"]').onclick = () => lehrerAnsicht(false);
    const al = k.querySelector('[data-a="alles"]'); if (al) al.onclick = () => fenster();
  }
  // Dein Weg (training/weg.js): Check → Vorschlag → Kapitel, danach zurück zum Weg mit der neuen Werkzeug-Karte
  async function weg(h) {
    ui.ebeneZu();
    for (;;) {
      const n = await api.training.weg(h, (i) => !!(M().fertig || {})[kpCode(h, i)]); if (!n) return;
      const erg = await spielStart(kpCode(h, n)); if (erg !== 'fertig' && erg !== 'nochmal') return;
    }
  }
  // Prüfungs-Training: Fächer × Module 1–9 auf einen Blick, ohne Code (gebaute Module lassen sich starten)
  function pruefungHtml(fertig) {
    return '<section class="km-pt"><h3>📚 Prüfungs-Training</h3><p class="km-leer">Üb für den nächsten Test – jeden Tag 10 Minuten.</p>' + (api.bodenweg && !api.titelModus ? '<div class="km-tr km-tr1"><button type="button" data-bw="ma"><span>🕳️</span><b>Boden weg!</b><small>Quiz über dem Schulhof: Lauf auf die richtige Antwort</small></button></div>' : '') +
      ['', 'te'].map((art) => '<h4 class="km-pt-art">' + (art ? 'Technique <small>7e · 6e · 5e</small>' : 'Voie de préparation <small>Modul 1–9</small>') + '</h4>' + PT_FAECHER.map(([f, name, themen]) => '<div class="km-pt-zeile"><b>' + esc(name) + '</b><div>' + (art ? PT_TECHNIK[f] : themen).map((t, i) => {
        const c = ptCode(f, art ? TECHNIK_KLASSEN[i] : i + 1), da = ptDa(c), e = fertig[c], kurz = art ? TECHNIK_KLASSEN[i].toLowerCase() : 'M' + (i + 1);
        return '<button type="button" class="km-pt-m' + (e ? ' fertig' : '') + (art ? ' te' : '') + '" title="' + esc((art ? 'Technique ' + kurz : 'Modul ' + (i + 1)) + ': ' + t) + '"' + (da ? ' data-start="' + c + '"' : ' disabled') + '>' + kurz + (e ? ' ✓' : '') + '<small>' + (da ? (art ? esc(t) : '') : 'folgt') + '</small></button>';
      }).join('') + '</div></div>').join('')).join('') + '</section>';
  }
  // Kompass: alle Kapitel der Hefte #00–#08 auf einen Blick, ohne Code (gebaute Kapitel lassen sich starten)
  function kompassHtml(fertig, nurKompass = false) {
    // nach den fünf Bereichen (KOMPASS_BEREICHE); jedes Kapitel erklärt sich selbst und geht auch ohne Unterricht
    const zeile = ([h, name, kap]) => '<div class="km-kp-zeile"><b>#' + h + ' ' + esc(name) + '</b><div>' + kap.map((t, i) => {
        const c = kpCode(h, i + 1), da = !!KOMPASS[c], f = fertig[c];
        return '<button type="button" class="km-kp k' + (i + 1) + (f ? ' fertig' : '') + '"' + (da ? ' data-start="' + c + '"' : ' disabled') + '><small>K' + (i + 1) + (f ? ' ✓' : da ? '' : ' · folgt') + '</small>' + esc(t) + '</button>';
      }).join('') + '</div>' + (api.training && api.training.hatWeg(h) ? '<div class="km-weg"><button type="button" data-weg="' + h + '">🧭 Dein Weg <small>Check, dann der passende Start</small></button><button type="button" data-fall="' + h + '">👥 Ein Fall für alle <small>für die Tafel</small></button></div>' : '') + '</div>';
    return '<section class="km-kompass"><h3>🧭 Kompass</h3><p class="km-leer">16 Themen in 5 Bereichen. Jedes Kapitel erklärt dir alles – du kannst es auch allein spielen.</p>' +
      (api.training && api.training.offen && api.training.offen() ? '<div class="km-tr">' + (api.bodenweg && !api.titelModus && nurKompass ? '<button type="button" data-bw="kp"><span>🕳️</span><b>Boden weg!</b><small>Quiz über dem Schulhof: Lauf auf die richtige Antwort</small></button>' : '') + '<button type="button" data-tr="tafel"><span>🎯</span><b>Kompass-Training</b><small>16 kurze Spiele, je 1 bis 2 Minuten</small></button><button type="button" data-tr="klasse"><span>🏆</span><b>Klassen-Quiz</b><small>Für die Tafel: 2 bis 4 Teams, sechs Runden, etwa 15 Minuten</small></button><button type="button" data-tr="schloss"><span>🔐</span><b>Vier Schlösser</b><small>Escape-Game für 2 bis 4 Personen, jede mit eigenem iPad</small></button><button type="button" data-tr="ecken"><span>⚖️</span><b>Zwickmühlen-Ecken</b><small>Für die Tafel: ganze Klasse, etwa 10 Minuten</small></button></div>' : '') +
      KOMPASS_BEREICHE.map((B) => '<h4 class="km-kp-bereich">' + B.sy + ' ' + esc(B.name) + '</h4>' + B.hefte.map((h) => KOMPASS_HEFTE.find((x) => x[0] === h)).filter(Boolean).map(zeile).join('')).join('') + '</section>';
  }
  function codeRein(roh) {
    const c = codeNorm(roh);
    if (c === 'LEHRER') { lehrerAnsicht(true); return; }
    { const roh2 = String(roh || '').trim().toUpperCase().replace(/\s+/g, '').replace('Ç', 'C'); const r = api.stundenCode && api.stundenCode(roh2); if (r) { ton('pling'); fenster(r); return; } }   // DEUTSCH, MATHE, FRANCAIS
    if (!c) { ton('click'); fenster('Diesen Code kenne ich nicht. Schau noch mal nach – zum Beispiel <b>TEST-MA3</b> oder <b>KP01-2</b>.'); return; }
    const m = M(); if (!m.frei.includes(c)) { m.frei.push(c); sichern(); ton('pling'); }
    karte(c);
  }
  // Karte vor dem Start: Titel, Reihe, kurz, Belohnung, Dauer
  function karte(code) {
    const x = infoVon(code);
    if (!x || !kurs.hat(code)) return fenster();
    const ki = kurs.info(code), e = (M().fertig || {})[code];
    const k = ui.ebeneAuf('km', '<div class="km-karte"><span class="km-kicker">' + esc(reiheText(x)) + '</span><h2>' + esc(x.titel) + '</h2>' +
      '<p class="km-kurz' + (ki.frage ? ' km-frage' : '') + '">' + esc(ki.frage || x.kurz) + '</p><ul class="km-fakten"><li>🧠 ' + esc(x.skill) + '</li><li>🎁 ' + esc(x.belohnung) + (e && e.spiel ? ' · ⭐ ' + e.skillJa + '/' + e.skillVon : '') + '</li><li>⏱ ' + esc(ki.dauer) + '</li></ul>' +
      '<div class="km-knoepfe"><button type="button" class="ly-btn" data-a="zurueck">Später</button><button type="button" class="ly-btn ly-primaer" data-a="los">' + (e ? 'Weiterspielen' : 'Starten') + '</button></div></div>');
    k.querySelector('[data-a="zurueck"]').onclick = () => fenster();
    k.querySelector('[data-a="los"]').onclick = () => { ui.dialogZu(); spielStart(code); };
  }
  // Aktivität (kurs/): Resümee speichern, Belohnung beim ersten Mal, Teil erst mit allen Sternen bzw. bestandenem Probe-Test
  async function spielStart(code) {
    const info = infoVon(code), m = M();
    if (!m.frei.includes(code)) m.frei.push(code);
    const vorher = (m.fertig || {})[code], hatteItem = !!(vorher && vorher.spiel && vorher.spiel.belohnt), warFertig = !!vorher;
    const erg = await kurs.starten(code, { fertig: (e) => {
      m.fertig = m.fertig || {};
      m.fertig[code] = { ...e, titel: info.titel, skill: info.skill, heft: info.heft, nr: info.nr, ort: info.ort, ...(info.reihe ? { reihe: info.reihe, badge: info.badge } : {}) };
      m.verlauf = (m.verlauf || []).concat([{ code, datum: e.datum }]).slice(-80);
      sichern();
    } });
    const jetzt = (m.fertig || {})[code];
    if (!jetzt) return erg;
    const belohnt = !!(jetzt.spiel && jetzt.spiel.belohnt);
    if (!warFertig) api.belohnung(info, { jetons: 5, item: belohnt, titel: 'Geschafft: ' + info.titel, text: belohnt ? '' : 'Mit allen ' + jetzt.skillVon + ' Sternen gibt es die ' + info.belohnung + '. Jede Runde kannst du nochmal spielen.' });
    else if (belohnt && !hatteItem) api.belohnung(info, { jetons: 0, item: true });
    return erg;
  }

  // ---------- Lehrer-Ansicht (Code LEHRER, Lehrerzimmer) und „Meine Resümees“ ----------
  function lehrerAnsicht(lehrer) {
    const m = M(), alle = Object.values(m.fertig || {}).sort((a, b) => (a.datum < b.datum ? 1 : -1)), name = zustand().name || '';
    const k = ui.ebeneAuf('km', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><div class="km-fenster"><span class="km-kicker">' + (lehrer ? 'Für die Lehrperson' : 'Für dich') + '</span><h2>' + (lehrer ? 'Resümees von ' + esc(name || 'diesem Gerät') : 'Meine Resümees') + '</h2>' +
      (lehrer ? '<p class="km-leer">Alles bleibt auf diesem Gerät. „Alle teilen“ öffnet AirDrop, Mail oder Nachrichten. Gut fürs Gespräch: erst ansehen, was sitzt und was noch geübt wird, dann die Frage stellen.</p>' : '') +
      (alle.length ? '<ul class="km-liste">' + alle.map((e) => '<li class="fertig"><span class="km-heft">' + esc(badge(e)) + '</span><div><b>' + esc(e.titel) + '</b><small>' + new Date(e.datum).toLocaleDateString('de-LU') + (e.art === 'spiel' ? ' · ⭐ ' + e.skillJa + '/' + e.skillVon : ' · Skill ' + e.skillJa + '/' + e.skillVon) + (e.satz ? ' · „' + esc(e.satz.slice(0, 40)) + (e.satz.length > 40 ? '…' : '') + '“' : '') + '</small></div><button type="button" class="ly-btn" data-res="' + esc(e.code) + '">Ansehen</button></li>').join('') + '</ul>' : '<p class="km-leer">Noch nichts gespielt. Prüfungs-Training gibt es in Saal 1.04, den Kompass in der Aula – oder hier mit 🎟.</p>') +
      '<div class="km-knoepfe">' + (alle.length ? '<button type="button" class="ly-btn" data-a="teilen">Alle teilen</button>' : '') + '<button type="button" class="ly-btn ly-primaer" data-a="zurueck">Zurück</button></div></div>');
    k.querySelector('.ly-zu').onclick = () => ui.ebeneZu();
    k.querySelector('[data-a="zurueck"]').onclick = () => fenster();
    const t = k.querySelector('[data-a="teilen"]'); if (t) t.onclick = () => teilen(alle);
    k.querySelectorAll('[data-res]').forEach((b) => { b.onclick = () => einzeln(m.fertig[b.dataset.res], () => lehrerAnsicht(lehrer)); });
  }
  function einzeln(e, zurueck) {
    if (!e) return;
    const k = ui.ebeneAuf('km', resuemeeHtml(e, { name: zustand().name }) + '<div class="km-knoepfe"><button type="button" class="ly-btn" data-a="teilen">Teilen</button><button type="button" class="ly-btn ly-primaer" data-a="zurueck">Zurück</button></div>');
    k.querySelector('[data-a="teilen"]').onclick = () => teilen([e]);
    k.querySelector('[data-a="zurueck"]').onclick = zurueck;
  }
  return { fenster, codeRein, lehrerAnsicht, spielStart, kursOffen: () => kurs.offen(), aktiv: () => false, teilen, resuemeeHtml, alsText, resuemeeZeigen };
}
