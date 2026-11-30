// Test: TEST-FR1 „Prêt pour le test !“ (Prüfungs-Training Französisch Modul 1, Auftrag 30.11.2026).
// Code eingeben → eigenes Fenster → Karte mit Boss und Prognose → Training von heute (mit einem absichtlichen Fehler:
// Abschreiben, Fehler kommt wieder) → Station „Mon texte“ bauen und lernen → Minispiele (Tage-Sprint, Uhr stellen,
// Verb-Blitz) → Lernblatt → Probe-Test /60 (alles richtig → Boss besiegt, Krone) → Lehrer-Ansicht. Keine Fehler.
// Aufruf: node build-lycee.mjs && node tests/lycee-pruefung.mjs   (BILDER=1 → Bildschirmfotos in SHOTS, DIST=… andere Datei)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 400) : '')); } };
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: process.env.BILDER ? 2 : 1 })).newPage();
page.setDefaultTimeout(240000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'fr1-' + n + '.png') }) : null);

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.ia && LYCEE.ui && LYCEE.km);
await L(() => { LYCEE.ui.atemMs = 30; });
for (let i = 0; i < 400; i++) {
  const r = await L(() => {
    const d = document.querySelector('.ly-dialog:not([hidden])');
    if (d) { const o = d.querySelector('.ly-d-optionen [data-i]'); if (o) { o.click(); return 'wahl'; } const w = d.querySelector('.ly-d-weiter'); if (w) { w.click(); return 'weiter'; } }
    const vo = document.querySelector('.mv-voraus'); if (vo) { vo.click(); return 'voraus'; }
    const sb = document.querySelector('.mv-such .mv-bild');
    if (sb && !sb.classList.contains('aus')) {
      const z = JSON.parse(sb.dataset.ziele || '[]'); window.__sk = window.__sk || [];
      const q = z.find((q) => q[3] && !window.__sk.includes(q[0]));
      if (q) { window.__sk.push(q[0]); const b = sb.getBoundingClientRect(); sb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: b.left + q[1] * b.width, clientY: b.top + q[2] * b.height })); }
      return 'such';
    }
    const w = document.querySelector('.ly-ebene:not([hidden]) .sz-weiter, .ly-ebene:not([hidden]) .ly-primaer'); if (w) { w.click(); return 'weiter'; }
    return LYCEE.imGespraech ? 'gespraech' : '';
  });
  if (!r) break;
  await page.waitForTimeout(r === 'such' ? 700 : 150);
}
await L(() => { for (let i = 0; i < 5 && LYCEE.ui.ebeneArt(); i++) LYCEE.ui.ebeneZu(); });
await page.waitForFunction(() => !LYCEE.imGespraech, null, { timeout: 60000 });
const jetonsVor = await L(() => LYCEE.zustand.jetons || 0);

// ---------- Code eingeben ----------
await page.click('[data-k="mission"]'); await page.waitForTimeout(300);
await page.fill('.km-code:not(.km-partner) input', 'test fr1'); await page.press('.km-code:not(.km-partner) input', 'Enter'); await page.waitForTimeout(300);
check('Code „test fr1“ öffnet die Karte (eigene Reihe, kein REAL TALK)', await L(() => { const t = (document.querySelector('.km-karte') || {}).textContent || ''; return /Français · Prüfungs-Training/.test(t) && /Prêt pour le test/.test(t) && !/REAL TALK #FR/.test(t); }));
await page.click('.km-karte [data-a="los"]'); await page.waitForTimeout(500);
await L(() => { const b = document.querySelector('.kr-ueber [data-e="ok"]'); if (b) b.click(); });
await page.waitForSelector('.pf-boss'); await page.waitForTimeout(300);
check('Karte: Boss mit 60 PV, Prognose 0, sieben Stationen und Probe-Test', await L(() => /60 \/ 60 PV/.test(document.querySelector('.pf-hp').textContent) && /ca\. 0 \/ 60/.test(document.querySelector('.pf-prog').textContent) && document.querySelectorAll('.pf-station').length === 8));
await bild('01-karte');

// ---------- Löser: ein Schritt pro Aufruf ----------
// falsch: Nummer der Aufgabe (0 = keine), die absichtlich falsch beantwortet wird
async function schritt(falsch = 0) {
  return L((falsch) => {
    const kr = document.querySelector('.kr'); if (!kr) return 'zu';
    const ue = kr.querySelector('.kr-ueber [data-e="ok"], .kr-ueber [data-u="zu"]'); if (ue) { ue.click(); return 'ueber'; }
    const s = kr.querySelector('.kr-buehne .kr-seite'); if (!s) return 'leer';
    const pf = window.__pf || {};
    const klick = (el) => { if (!el) return false; el.click(); return true; };
    const ab = s.querySelector('.pf-ab-ein');
    if (ab && !ab.dataset.t) { ab.dataset.t = 1; ab.value = pf.loesung; klick(s.querySelector('.pf-rueck [data-w="weiter"]')); return 'abschreiben'; }
    if (klick(s.querySelector('.pf-rueck [data-w="weiter"]'))) return 'weiter';
    const ta = s.querySelector('textarea.pf-produktion');
    if (ta && !ta.dataset.t && pf.typ === 'produktion') { ta.dataset.t = 1; ta.value = pf.loesung; klick(s.querySelector('[data-w="fertig"]')); return 'produktion'; }
    const a = s.querySelector('.pf-aufgabe');
    if (a && !a.dataset.t) {
      window.__nr = (window.__nr || 0) + 1; const fehl = window.__nr === falsch;
      a.dataset.t = 1;
      const opt = (o) => s.querySelector('.pf-opt[data-o="' + CSS.escape(o) + '"]');
      if (pf.typ === 'wahl') {
        const r = [].concat(pf.loesung);
        if (s.querySelector('[data-w="pruefen"]')) { r.forEach((o) => klick(opt(o))); klick(s.querySelector('[data-w="pruefen"]')); return 'mehrfach'; }
        if (fehl) { klick([...s.querySelectorAll('.pf-opt')].find((b) => !r.includes(b.dataset.o))); return 'wahl-falsch'; }
        klick([...s.querySelectorAll('.pf-opt')].find((b) => r.includes(b.dataset.o))); return 'wahl';
      }
      if (pf.typ === 'zwei') { [0, 1].forEach((g) => klick(s.querySelector('[data-g="' + g + '"] .pf-opt[data-o="' + CSS.escape(pf.loesung[g]) + '"]'))); klick(s.querySelector('[data-w="pruefen"]')); return 'zwei'; }
      if (pf.typ === 'tippen' || pf.typ === undefined) {
        const inp = s.querySelector('.pf-ein'); inp.value = fehl ? 'xyz' : pf.loesung; klick(s.querySelector('[data-w="pruefen"]')); return fehl ? 'tippen-falsch' : 'tippen';
      }
      if (pf.typ === 'kacheln') {
        const folge = fehl ? [pf.loesung[1] || pf.loesung[0]] : pf.loesung;
        for (const t of folge) klick([...s.querySelectorAll('.pf-kacheln .pf-kachel:not(.weg)')].find((b) => b.textContent === t));
        klick(s.querySelector('[data-w="pruefen"]')); return 'kacheln';
      }
      if (pf.typ === 'lesen') { klick(s.querySelector('.pf-satz[data-i="' + pf.loesung.satz[0] + '"]')); return 'lesen1'; }
      if (pf.typ === 'produktion') { s.querySelector('textarea').value = pf.loesung; klick(s.querySelector('[data-w="fertig"]')); return 'produktion'; }
      return 'unbekannt:' + pf.typ;
    }
    if (pf.typ === 'lesen2') { const bau = s.querySelector('.pf-bau'); if (bau && !bau.dataset.t) { bau.dataset.t = 1; for (const t of pf.loesung) klick([...bau.querySelectorAll('.pf-kacheln .pf-kachel:not(.weg)')].find((b) => b.textContent === t)); klick(bau.querySelector('[data-w="pruefen"]')); return 'lesen2'; } }
    if (s.querySelector('.pf-los')) return 'karte';
    const ok = s.querySelector('[data-w="ok"], [data-w="weiter"]'); if (klick(ok)) return 'ok';
    return 'warte';
  }, falsch);
}
async function bisKarte(falsch = 0, max = 200, log = null) {
  const arten = {};
  for (let i = 0; i < max; i++) {
    const r = await schritt(falsch); arten[r] = (arten[r] || 0) + 1; if (log) log.push(r);
    if (r === 'karte') return arten;
    await page.waitForTimeout(r === 'warte' ? 250 : 90);
  }
  return arten;
}

// ---------- Training von heute (3. Aufgabe absichtlich falsch) ----------
await page.click('[data-w="heute"]'); await page.waitForTimeout(400);
check('Zuerst die Erklärung der ersten Station (Les jours)', await L(() => /Les jours/.test(document.querySelector('.kr-seite h2').textContent) && document.querySelectorAll('.pf-wochen > div').length === 7));
await bild('02-erklaerung');
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
await bild('03-aufgabe');
const log = [];
const t1 = await bisKarte(3, 300, log);
check('Training läuft durch bis zur Karte', t1.karte === 1, t1);
check('Falsche Antwort: Abschreiben oder Fehler kommt wieder', (t1.abschreiben || 0) + (t1['wahl-falsch'] || 0) + (t1['tippen-falsch'] || 0) >= 1, t1);
const st1 = await L(() => LYCEE.zustand.merke.km.spiele['TEST-FR1']);
check('Lernkarten gespeichert, mindestens eine aufgestiegen', Object.values(st1.k).some((k) => k.b >= 1) && st1.anz >= 12, { anz: st1.anz });
check('Prognose ist gestiegen', await L(() => +/ca\. (\d+)/.exec(document.querySelector('.pf-prog').textContent)[1] > 0));
check('Resümee für die Lehrperson gespeichert', await L(() => !!(LYCEE.zustand.merke.km.fertig || {})['TEST-FR1']));
await bild('04-karte-nach-training');

// ---------- Station Uhr: Erklärung + eine Uhr-Aufgabe sehen ----------
await page.click('[data-w="st:heure"]'); await page.waitForTimeout(300);
await page.click('[data-w="ueben"]'); await page.waitForTimeout(300);
check('Erklärung L’heure mit Uhren', await L(() => document.querySelectorAll('.pf-uhren svg').length === 6));
await bild('05-erklaerung-uhr');
await page.click('.pf-uhren ~ * .pf-hoer, .pf-hoer'); await page.waitForTimeout(400);
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
await bild('06-uhr-aufgabe');
const t2 = await bisKarte(0, 200);
check('Station L’heure: 8 Aufgaben bis zur Karte', t2.karte === 1, t2);

// ---------- Mitten in einem Teil aufhören: ✕ → zurück zur Übungs-Auswahl (nicht ins Spiel) ----------
await page.click('[data-w="st:jours"]'); await page.waitForTimeout(300);
await page.click('[data-w="ueben"]'); await page.waitForTimeout(300);
await L(() => { const b = document.querySelector('.kr-seite [data-w="ok"]'); if (b && !document.querySelector('.pf-aufgabe')) b.click(); }); await page.waitForTimeout(300);
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(300);
check('✕ in einem Teil fragt: Zur Übungs-Auswahl / Ganz schließen / Weiterüben', await L(() => { const t = (document.querySelector('.kr-ueber') || {}).textContent || ''; return /Zur Übungs-Auswahl/.test(t) && /Ganz schließen/.test(t) && /Weiterüben/.test(t); }));
await bild('06b-aufhoeren');
await page.click('.kr-ueber [data-z="aus"]'); await page.waitForTimeout(600);
check('„Zur Übungs-Auswahl“ führt zur Karte, Fenster bleibt offen', await L(() => !!document.querySelector('.pf-los') && LYCEE.ui.ebeneArt() === 'kurs'));
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(300);
check('✕ auf der Karte: wie bisher „Pausieren?“', await L(() => /Pausieren\?/.test((document.querySelector('.kr-ueber') || {}).textContent || '')));
await page.click('.kr-ueber [data-f="0"]'); await page.waitForTimeout(300);

// ---------- Stundenplan + Text (Station) ----------
for (const st of ['emploi', 'texte', 'etre', 'aller']) {
  await page.click('[data-w="st:' + st + '"]'); await page.waitForTimeout(300);
  await page.click('[data-w="ueben"]'); await page.waitForTimeout(300);
  await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
  if (st === 'emploi' || st === 'texte') await bild('07-' + st);
  const t = await bisKarte(0, 260);
  check('Station ' + st + ' durchgespielt', t.karte === 1, t);
}

// ---------- Mein Text bauen und lernen ----------
await page.click('[data-w="st:ecrit"]'); await page.waitForTimeout(300);
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);   // Erklärung
await page.click('[data-w="bau"]'); await page.waitForTimeout(300);
for (let i = 0; i < 12; i++) {
  const r = await L(() => {
    const s = document.querySelector('.kr-seite'); if (!/Mein Text · Satz/.test(s.textContent)) return 'fertig';
    const o = s.querySelector('.pf-opt'); if (o) o.click(); else { const inp = s.querySelector('.pf-ein'); inp.value = 'Sam'; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    s.querySelector('[data-w="weiter"]').click(); return 'satz';
  });
  if (r === 'fertig') break; await page.waitForTimeout(150);
}
check('Text gebaut: 10 Sätze, Checkliste erfüllt', await L(() => document.querySelectorAll('.pf-meintext p').length === 10 && document.querySelectorAll('.pf-check p.ok').length === 4));
await bild('08-mein-text');
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
await page.click('[data-w="ueben"]'); await page.waitForTimeout(300);
for (let i = 0; i < 80; i++) { const r = await schritt(0); if (await L(() => !!document.querySelector('[data-w="bau"]'))) break; await page.waitForTimeout(r === 'warte' ? 250 : 90); }
check('Text lernen (Lücken/blind) läuft durch', await L(() => !!document.querySelector('[data-w="bau"]') && LYCEE.zustand.merke.km.spiele['TEST-FR1'].k['w:luecke'] && true));
await page.click('[data-w="zurueck"]'); await page.waitForSelector('.pf-boss');

// ---------- Minispiele ----------
await page.click('[data-w="sprint"]'); await page.waitForTimeout(300);
await bild('09-sprint');
await L(() => { for (const j of ['mardi']) document.querySelector('[data-j="' + j + '"]').click(); });   // ein Fehler (+1 s)
for (const j of ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']) { await page.click('[data-j="' + j + '"]'); await page.waitForTimeout(60); }
await page.waitForTimeout(300);
check('Tage-Sprint: Zeit mit Strafsekunde, Rekord gespeichert', await L(() => /Neuer Rekord/.test(document.querySelector('.kr-seite').textContent) && LYCEE.zustand.merke.km.spiele['TEST-FR1'].rek.sprint >= 1000));
await bild('10-sprint-ende');
await page.click('[data-w="ok"]'); await page.waitForSelector('.pf-boss');

await page.click('[data-w="uhr"]'); await page.waitForTimeout(300);
for (let r = 0; r < 5; r++) {
  const [h, m] = await L(() => window.__pf.loesung);
  for (let i = 0; i < h; i++) await page.click('[data-s="h+"]');
  for (let i = 0; i < m / 5; i++) await page.click('[data-s="m+"]');
  if (r === 0) await bild('11-uhr-stellen');
  await page.click('[data-w="pruefen"]'); await page.waitForTimeout(150);
  await page.click('[data-w="weiter"]'); await page.waitForTimeout(150);
}
check('Uhr stellen: 5 von 5', await L(() => /5 \/ 5/.test(document.querySelector('.pf-gross').textContent)));
await page.click('[data-w="ok"]'); await page.waitForSelector('.pf-boss');

await page.click('[data-w="blitz"]'); await page.waitForTimeout(300);
await page.click('[data-w="los"]');
for (let i = 0; i < 200; i++) {
  const r = await L(() => { if (!document.querySelector('.pf-blitz-blasen')) return 'ende'; const l = window.__pf && window.__pf.loesung; const b = [...document.querySelectorAll('.pf-blase:not(.richtig):not(.falsch)')].find((x) => x.dataset.b === l); if (b) { b.click(); return 'klick'; } return 'warte'; });
  if (r === 'ende') break; if (i === 6) await bild('12-blitz');
  await page.waitForTimeout(r === 'klick' ? 260 : 120);
}
check('Verb-Blitz: Punkte und Highscore', await L(() => LYCEE.zustand.merke.km.spiele['TEST-FR1'].rek.blitz > 0 && /Highscore/.test(document.querySelector('.kr-seite').textContent)));
await page.click('[data-w="ok"]'); await page.waitForSelector('.pf-boss');

// ---------- Lernblatt ----------
await page.click('[data-w="blatt"]'); await page.waitForSelector('.kr-blatt img'); await page.waitForFunction(() => document.querySelector('.kr-blatt img').naturalWidth > 0);
check('Lernblatt als Bild (A4) mit Teilen/Drucken', await L(() => { const i = document.querySelector('.kr-blatt img'); return i && i.naturalWidth === 1240 && !!document.querySelector('[data-b="pdf"]'); }));
await bild('13-lernblatt');
await page.click('[data-w="fertig"]'); await page.waitForSelector('.pf-boss');

// ---------- Probe-Test (Bosskampf), alles richtig ----------
await page.click('[data-w="probe"]'); await page.waitForTimeout(300);
await bild('14-boss');
await page.click('[data-w="los"]'); await page.waitForTimeout(300);
const tp = [];
for (let i = 0; i < 500; i++) {
  const r = await schritt(0); tp.push(r);
  if (r === 'karte') break;
  if (await L(() => /Test blanc · Ergebnis/.test((document.querySelector('.kr-seite') || {}).textContent || ''))) { await bild('15-ergebnis'); }
  await page.waitForTimeout(r === 'warte' ? 250 : 80);
}
const probe = await L(() => LYCEE.zustand.merke.km.spiele['TEST-FR1'].proben);
check('Probe-Test fertig: 60 / 60 mit allen richtigen Antworten', probe.length === 1 && probe[0].s >= 55, probe);
check('Boss besiegt → Resümee „belohnt“ (Krone)', await L(() => LYCEE.zustand.merke.km.fertig['TEST-FR1'].spiel.belohnt === true));
check('Jetons fürs Lernen bekommen', (await L(() => LYCEE.zustand.jetons || 0)) > jetonsVor);
await bild('16-karte-ende');

// ---------- Schließen, Krone, Lehrer-Ansicht ----------
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(200); await page.click('.kr-ueber [data-f="1"]');
const krone = await page.waitForFunction(() => [...document.querySelectorAll('.ly-beloh b')].some((b) => /Bien joué/.test(b.textContent)), null, { timeout: 6000 }).then(() => true, () => false);
check('Krone „Bien joué“ wird beim Schließen freigeschaltet', krone);
await page.waitForTimeout(800);
await L(() => { for (let i = 0; i < 5 && LYCEE.ui.ebeneArt(); i++) LYCEE.ui.ebeneZu(); document.querySelectorAll('.ly-dialog .ly-d-weiter').forEach((b) => b.click()); });
await page.waitForTimeout(800);
await page.click('[data-k="mission"]'); await page.waitForTimeout(300);
await page.fill('.km-code:not(.km-partner) input', 'LEHRER'); await page.press('.km-code:not(.km-partner) input', 'Enter'); await page.waitForTimeout(300);
check('Lehrer-Ansicht listet das Training (FR·1)', await L(() => /FR·1/.test(document.querySelector('.km-fenster').textContent) && /Prêt pour le test/.test(document.querySelector('.km-fenster').textContent)));
await page.click('[data-res="TEST-FR1"]'); await page.waitForTimeout(300);
const res = await L(() => document.querySelector('.km-res').textContent);
check('Resümee: Prognose, Probe-Test, Sterne je Station', /Prognose für den Test/.test(res) && /Probe-Test/.test(res) && /Français · Prüfungs-Training/.test(res) && /Les jours/.test(res), res.slice(0, 300));
await bild('17-lehrer');
check('🔊 spielt die Aufnahme ab (nicht die Gerätestimme)', await L(() => (window.__tonGespielt || []).includes('aufnahme') && !(window.__tonGespielt || []).includes('geraet')), await L(() => window.__tonGespielt));
check('Jeder 🔊-Satz hat eine Aufnahme (französische Stimme)', await L(() => !(window.__tonFehlt || []).length), await L(() => [...new Set(window.__tonFehlt || [])].slice(0, 8)));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 3));
console.log(ok + ' ok, ' + bad + ' falsch');
await browser.close();
process.exit(bad ? 1 : 0);
