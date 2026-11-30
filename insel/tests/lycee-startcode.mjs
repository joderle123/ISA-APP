// Test: Startmenü „🎟 Code eingeben“ (Auftrag 30.11.2026). Ohne Spielstand: kurz anmelden (Name, Figur) → Code-Fenster
// sofort, ohne die Geschichte zu starten → TEST-FR1 üben, Jetons landen im neuen Spielstand → ✕ → zurück im Startmenü
// (Platz zeigt „nur Codes“) → „Geschichte starten“ beginnt Kapitel 1 von vorn, Jetons bleiben. Keine Fehler.
// Aufruf: node build-lycee.mjs && node tests/lycee-startcode.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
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
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'startcode-' + n + '.png') }) : null);

await page.goto('file://' + DIST + '?test');
// Erster Start: Einstellungen kommen zuerst – schließen
for (let i = 0; i < 80; i++) {
  const r = await L(() => { const w = document.querySelector('.ly-k-raus [data-a="w"]'); if (w) { w.click(); return 'einst'; } return document.querySelector('.ly-t-code [data-a="code"]') ? 'titel' : ''; });
  if (r === 'titel') break;
  await page.waitForTimeout(250);
}
check('Startmenü zeigt „🎟 Code eingeben“', await L(() => /Code eingeben/.test((document.querySelector('.ly-t-code') || {}).textContent || '')));
check('Ohne Spielstand: Hinweis „nur einen Namen“', await L(() => /nur einen Namen/.test(document.querySelector('.ly-t-code small').textContent)));
await bild('01-titel');

await page.click('.ly-t-code [data-a="code"]'); await page.waitForTimeout(300);
check('Kurz anmelden: Name und Figur', await L(() => /Kurz anmelden/.test(document.querySelector('.ly-ebene').textContent) && document.querySelectorAll('.ly-w-figuren [data-f]').length >= 2));
await page.fill('.ly-w-name input', 'Kim'); await page.click('.ly-k-wer .ly-w-figuren [data-f="1"]');
await bild('02-anmelden');
await page.click('[data-x="ok"]');
await page.waitForSelector('.km-fenster'); await page.waitForTimeout(300);
check('Code-Fenster öffnet sofort, mit Konto „Kim“ und Jetons', await L(() => /Du spielst als Kim · 0 Jetons/.test(document.querySelector('.km-fenster').textContent)));
check('Spielstand angelegt (nur Codes, Geschichte nicht gestartet)', await L(() => { const S = LYCEE.zustand; return S.name === 'Kim' && S.figur === 1 && S.nurCodes === true && S.schritt === 0; }));
check('Noch kein Geschichts-Bericht (Meine Resümees (0))', await L(() => /Meine Resümees \(0\)/.test(document.querySelector('.km-fenster').textContent)));
check('Keine Stunden in der Welt im Startmenü', await L(() => !/Skills-Stunde|Fachstunde/.test(document.querySelector('.km-fenster').textContent)));
await bild('03-code-fenster');
// Fach-Code braucht die Welt → freundlicher Hinweis statt Start
await page.fill('.km-code:not(.km-partner) input', 'MATHE'); await page.press('.km-code:not(.km-partner) input', 'Enter'); await page.waitForTimeout(400);
check('Fach-Code im Startmenü: Hinweis, keine Stunde', await L(() => /Starte dazu das Spiel/.test(document.querySelector('.km-meldung').textContent) && !LYCEE.imGespraech));
// TEST-FR1
await page.fill('.km-code:not(.km-partner) input', 'TEST-FR1'); await page.press('.km-code:not(.km-partner) input', 'Enter'); await page.waitForTimeout(300);
await page.click('.km-karte [data-a="los"]'); await page.waitForTimeout(500);
await L(() => { const b = document.querySelector('.kr-ueber [data-e="ok"]'); if (b) b.click(); });
await page.waitForSelector('.pf-boss'); await page.waitForTimeout(300);
check('TEST-FR1 läuft im eigenen Fenster', await L(() => LYCEE.ui.ebeneArt() === 'kurs'));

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
    if (s.querySelector('.pf-weg')) return 'karte';
    const ende = s.querySelector('.pf-ende [data-w="uebersicht"]'); if (ende) { ende.click(); return 'ende'; }   // Schritt fertig → zur Übersicht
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


await page.click('.pf-next [data-w="weiter"]'); await page.waitForTimeout(400);   // Lernweg: Etappe 1 · ① Lernen
const t1 = await bisKarte(0, 300);
check('Erster Schritt (Etappe 1 · ① Lernen) läuft durch', t1.karte === 1 && t1.ende === 1, t1);
const jet = await L(() => LYCEE.zustand.jetons || 0);
check('Jetons landen im Spielstand „Kim“', jet > 0, jet);
await bild('04-nach-training');
// Fenster schließen → zurück ins Startmenü
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(300);
await page.click('.kr-ueber [data-f="1"]');   // „Pausieren?“ → Pausieren
await page.waitForSelector('.ly-t-code [data-a="code"]', { timeout: 15000 }).catch(() => null);
check('Nach ✕: wieder im Startmenü', await L(() => !!document.querySelector('.ly-t-code [data-a="code"]')), await L(() => ({ art: LYCEE.ui.ebeneArt(), kurs: LYCEE.km.kursOffen(), text: (document.querySelector('.ly-ebene') || {}).textContent.slice(0, 200) })));
if (bad) { await bild('99-haengt'); console.log(ok + ' ok, ' + bad + ' falsch'); await browser.close(); process.exit(1); }
check('Platz 1 zeigt „Kim · nur Codes“, Knopf „Geschichte starten“', await L(() => /Kim · nur Codes/.test(document.querySelector('.ly-t-plaetze').textContent) && /Geschichte starten/.test(document.querySelector('[data-a="weiter"]').textContent)));
const jet2 = await L(() => LYCEE.zustand.jetons || 0);
check('Erste Runde geschafft: Belohnungs-Jetons dazu', jet2 > jet, { jet, jet2 });
check('Jetons-Hinweis nennt den Spielstand', await L(() => /Jetons gehen an Kim/.test(document.querySelector('.ly-t-code small').textContent)));
await bild('05-titel-danach');
// Noch einmal Code: jetzt ohne Anmelden
await page.click('.ly-t-code [data-a="code"]'); await page.waitForSelector('.km-fenster');
check('Mit Spielstand: Code-Fenster ohne Anmelden', await L(() => new RegExp('Du spielst als Kim · ' + LYCEE.zustand.jetons + ' Jetons').test(document.querySelector('.km-fenster').textContent)));
await page.click('.km-fenster ~ .ly-zu, .ly-k-km .ly-zu');
await page.waitForSelector('.ly-t-code [data-a="code"]', { timeout: 15000 });
// Geschichte starten: Kapitel 1 von vorn, Jetons bleiben
await page.click('[data-a="weiter"]');
await page.waitForFunction(() => LYCEE.zustand && !LYCEE.zustand.nurCodes && LYCEE.schritt, null, { timeout: 60000 });
await page.waitForTimeout(2500);
check('Geschichte startet bei Kapitel 1 (Anfang), Jetons bleiben', await L((j) => LYCEE.zustand.schritt === 0 && LYCEE.zustand.jetons >= j && LYCEE.zustand.name === 'Kim', jet2), await L(() => ({ s: LYCEE.zustand.schritt, j: LYCEE.zustand.jetons })));
await bild('06-geschichte');
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 3));
console.log(ok + ' ok, ' + bad + ' falsch');
await browser.close();
process.exit(bad ? 1 : 0);
