// Test: TEST-FR1 „Prêt pour le test !“ (Prüfungs-Training Französisch Modul 1, Auftrag 30.11.2026, Lernweg seit 1.12.2026).
// Code eingeben → Übersicht mit „Als Nächstes“ und dem Weg (7 Etappen + Test blanc) → Etappe 1 mit dem roten Faden:
// ① Lernen (Regel für Regel, Aufgabe mit passender Consigne, absichtlicher Fehler) → ② Üben → ③ Wie im Test (geschafft)
// → ✕ mitten in einem Schritt → zur Übersicht → ① Lernen aller anderen Etappen → Mon texte bauen, lernen, frei schreiben
// → Bonus-Spiele aus den Etappen → Lernblatt → Test blanc /60 (Boss besiegt, Krone) → Wiederholen → Lehrer-Ansicht.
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
check('Übersicht: Boss, Prognose 0, „Als Nächstes: Etappe 1 · Les jours · ① Lernen“, Weg mit 7 Etappen + Test blanc', await L(() => {
  const n = (document.querySelector('.pf-next') || {}).textContent || '';
  return /60 \/ 60 PV/.test(document.querySelector('.pf-hp').textContent) && /ca\. 0 \/ 60/.test(document.querySelector('.pf-prog').textContent) && /Etappe 1 · Les jours/.test(n) && /① 📖 Lernen/.test(n) && document.querySelectorAll('.pf-weg .pf-ez').length === 8 && !!document.querySelector('.pf-ez.jetzt[data-w="et:jours"]');
}));
await bild('01-uebersicht');

// ---------- Löser: ein Schritt pro Aufruf ----------
// falsch: Nummer der Aufgabe (0 = keine), die absichtlich falsch beantwortet wird. Am Ende eines Schritts: 'ende' (der Ablauf entscheidet)
async function schritt(falsch = 0) {
  return L((falsch) => {
    const kr = document.querySelector('.kr'); if (!kr) return 'zu';
    const ue = kr.querySelector('.kr-ueber [data-e="ok"], .kr-ueber [data-u="zu"]'); if (ue) { ue.click(); return 'ueber'; }
    const s = kr.querySelector('.kr-buehne .kr-seite'); if (!s) return 'leer';
    if (s.querySelector('.pf-ende [data-w="uebersicht"]')) return 'ende';
    if (s.querySelector('.pf-weg')) return 'karte';
    const pf = window.__pf || {};
    const klick = (el) => { if (!el) return false; el.click(); return true; };
    if (/Mein Text · Satz/.test(s.textContent) && !s.dataset.t) { s.dataset.t = 1; const o = s.querySelector('.pf-opt'); if (o) o.click(); else { const inp = s.querySelector('.pf-ein'); inp.value = 'Sam'; inp.dispatchEvent(new Event('input', { bubbles: true })); } klick(s.querySelector('[data-w="weiter"]')); return 'textbau'; }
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
        klick(s.querySelector('[data-w="pruefen"]')); return fehl ? 'kacheln-falsch' : 'kacheln';
      }
      if (pf.typ === 'lesen') { klick(s.querySelector('.pf-satz[data-i="' + pf.loesung.satz[0] + '"]')); return 'lesen1'; }
      if (pf.typ === 'produktion') { s.querySelector('textarea').value = pf.loesung; klick(s.querySelector('[data-w="fertig"]')); return 'produktion'; }
      return 'unbekannt:' + pf.typ;
    }
    if (pf.typ === 'lesen2') { const bau = s.querySelector('.pf-bau'); if (bau && !bau.dataset.t) { bau.dataset.t = 1; for (const t of pf.loesung) klick([...bau.querySelectorAll('.pf-kacheln .pf-kachel:not(.weg)')].find((b) => b.textContent === t)); klick(bau.querySelector('[data-w="pruefen"]')); return 'lesen2'; } }
    if (klick(s.querySelector('[data-w="los"]'))) return 'los';
    const ok = s.querySelector('[data-w="ok"], [data-w="weiter"]'); if (klick(ok)) return 'ok';
    return 'warte';
  }, falsch);
}
// bis zum Ende des Schritts (oder zur Übersicht); zählt, was passiert ist
async function bisEnde(falsch = 0, max = 300) {
  const arten = {};
  for (let i = 0; i < max; i++) {
    const r = await schritt(falsch); arten[r] = (arten[r] || 0) + 1;
    if (r === 'ende' || r === 'karte') return arten;
    await page.waitForTimeout(r === 'warte' ? 250 : 90);
  }
  return arten;
}
const endeText = () => L(() => (document.querySelector('.pf-ende') || {}).textContent || '');
const naechstesEnde = () => L(() => (document.querySelector('.pf-ende .pf-next') || {}).textContent || '');
const zurUebersicht = async () => { await page.click('.pf-ende [data-w="uebersicht"]'); await page.waitForSelector('.pf-weg'); await page.waitForTimeout(200); };
const fr1 = () => L(() => LYCEE.zustand.merke.km.spiele['TEST-FR1']);

// ---------- Etappe 1, Schritt ①: Lernen – Regel für Regel ----------
await page.click('.pf-next [data-w="weiter"]'); await page.waitForTimeout(400);
check('① Lernen: Regel 1 von 4 „Die sieben Tage“ mit Wochentagen und 🔊', await L(() => /Regel 1 von 4/.test(document.querySelector('.kr-seite').textContent) && /Die sieben Tage/.test(document.querySelector('.kr-seite h2').textContent) && document.querySelectorAll('.pf-wochen > div').length === 7 && !!document.querySelector('.pf-achtung')));
await bild('02-lernen-regel');
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
check('Aufgabe: Consigne passt zur Aufgabe (Reihenfolge) und „Deine Aufgabe“ sagt dasselbe auf Deutsch', await L(() => {
  const c = document.querySelector('.pf-consigne').textContent, auf = document.querySelector('.kr-aufgabe p').textContent;
  return /Mets les jours dans l’ordre/.test(c) && /Reihenfolge/.test(auf) && /Kacheln/.test(auf) && !/Écris le bon jour/.test(document.body.textContent);
}));
await bild('03-aufgabe');
const t1 = await bisEnde(2);
check('① Lernen läuft durch bis zum Schritt-Ende (ein Fehler kommt gleich nochmal)', t1.ende === 1 && (t1['wahl-falsch'] || 0) + (t1['tippen-falsch'] || 0) + (t1['kacheln-falsch'] || 0) === 1, t1);
check('Schritt-Ende: „Das merkst du dir“ + Als Nächstes ② Üben', /Das merkst du dir/.test(await endeText()) && /② ✏️ Üben/.test(await naechstesEnde()), await naechstesEnde());
await bild('04-lernen-ende');

// ---------- ② Üben (direkt mit „Weiter“) ----------
await L(() => { window.__nr = 0; });
await page.click('.pf-ende [data-w="weiter"]'); await page.waitForTimeout(300);
check('„Weiter“ startet direkt ② Üben', await L(() => /② Üben · 1 \/ 8/.test(document.querySelector('.pf-runde').textContent)));
const t2 = await bisEnde(3);
check('② Üben: 8 Aufgaben bis zum Ende, Als Nächstes ③ Wie im Test', t2.ende === 1 && /③ 📝 Wie im Test/.test(await naechstesEnde()), t2);
check('Fehler stehen mit Erklärung auf der Ende-Seite', await L(() => !!document.querySelector('.pf-ende .pf-fehler li')));
await bild('05-ueben-ende');

// ---------- ③ Wie im Test ----------
await page.click('.pf-ende [data-w="weiter"]'); await page.waitForTimeout(300);
check('③ Wie im Test: Einleitung mit Schwelle (ab 7,5 von 10)', await L(() => /ab 7,5 von 10 Punkten/i.test(document.querySelector('.kr-seite').textContent)));
await page.click('[data-w="los"]'); await page.waitForTimeout(300);
check('Im Test: keine Tipp-Knöpfe, Consigne wie im Test', await L(() => !document.querySelector('[data-w="tipp"]') && /Écris le jour qui vient avant et le jour qui vient après/.test(document.querySelector('.pf-consigne').textContent)));
await bild('06-wie-im-test');
const t3 = await bisEnde(0);
check('③ Wie im Test: 10 / 10, Etappe 1 geschafft', t3.ende === 1 && /Etappe 1 geschafft/.test(await endeText()) && (await fr1()).weg.jours.bp === 10, t3);
check('Als Nächstes: Etappe 2 · L’heure ① Lernen', /Etappe 2 · L’heure/.test(await naechstesEnde()) && /① 📖 Lernen/.test(await naechstesEnde()), await naechstesEnde());
await bild('07-test-ende');
await zurUebersicht();
check('Übersicht: Etappe 1 grün, Etappe 2 leuchtet, Prognose gestiegen, Resümee gespeichert', await L(() => !!document.querySelector('.pf-ez.fertig[data-w="et:jours"]') && !!document.querySelector('.pf-ez.jetzt[data-w="et:heure"]') && +/ca\. (\d+)/.exec(document.querySelector('.pf-prog').textContent)[1] > 0 && !!(LYCEE.zustand.merke.km.fertig || {})['TEST-FR1']));
await bild('08-uebersicht-2');

// ---------- Etappe-Seite + ✕ mitten im Schritt → zur Übersicht ----------
await page.click('[data-w="et:heure"]'); await page.waitForTimeout(300);
check('Etappe-Seite: So steht es im Test + drei Schritte, ① leuchtet', await L(() => /So steht es im Test/.test(document.querySelector('.pf-imtest').textContent) && document.querySelectorAll('.pf-sz').length === 3 && !!document.querySelector('.pf-sz.jetzt[data-w="lernen:heure"]') && !!document.querySelector('[data-w="spiel:uhr:heure"]')));
await bild('09-etappe');
await page.click('[data-w="lernen:heure"]'); await page.waitForTimeout(300);
check('① Lernen L’heure: Uhren mit Beispiel und Zahlen', await L(() => document.querySelectorAll('.pf-uhren svg').length === 3 && !!document.querySelector('.pf-testbsp')));
await bild('10-lernen-uhr');
await page.click('.pf-uhren .pf-hoer'); await page.waitForTimeout(400);
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(300);
check('✕ in einem Schritt fragt: Zur Übersicht / Ganz schließen / Weiterüben', await L(() => { const t = (document.querySelector('.kr-ueber') || {}).textContent || ''; return /Zur Übersicht/.test(t) && /Ganz schließen/.test(t) && /Weiterüben/.test(t); }));
await page.click('.kr-ueber [data-z="aus"]'); await page.waitForTimeout(600);
check('„Zur Übersicht“ führt zur Übersicht, Fenster bleibt offen', await L(() => !!document.querySelector('.pf-weg') && LYCEE.ui.ebeneArt() === 'kurs'));
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(300);
check('✕ auf der Übersicht: wie bisher „Pausieren?“', await L(() => /Pausieren\?/.test((document.querySelector('.kr-ueber') || {}).textContent || '')));
await page.click('.kr-ueber [data-f="0"]'); await page.waitForTimeout(300);

// ---------- ① Lernen in allen anderen Etappen ----------
for (const st of ['heure', 'emploi', 'etre', 'aller', 'texte']) {
  await page.click('[data-w="et:' + st + '"]'); await page.waitForTimeout(300);
  await page.click('[data-w="lernen:' + st + '"]'); await page.waitForTimeout(300);
  if (st === 'emploi' || st === 'etre' || st === 'texte') await bild('11-lernen-' + st);
  const t = await bisEnde(0);
  check('Etappe ' + st + ': ① Lernen durchgespielt', t.ende === 1 && (await fr1()).weg[st].l === 1, t);
  await zurUebersicht();
}
// ② Üben im Lesen (Texte inconnu)
await page.click('[data-w="et:texte"]'); await page.waitForTimeout(300);
await page.click('[data-w="ueben:texte"]'); await page.waitForTimeout(300);
await bild('12-texte-aufgabe');
const tt = await bisEnde(0);
check('Texte inconnu: ② Üben durchgespielt', tt.ende === 1 && (await fr1()).weg.texte.u === 1, tt);
await zurUebersicht();

// ---------- Etappe 7: Mon texte – bauen, lernen, frei schreiben ----------
await page.click('[data-w="et:ecrit"]'); await page.waitForTimeout(300);
await page.click('[data-w="lernen:ecrit"]'); await page.waitForTimeout(300);
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);   // Erklärung → Text bauen
for (let i = 0; i < 12; i++) {
  const r = await L(() => {
    const s = document.querySelector('.kr-seite'); if (!/Mein Text · Satz/.test(s.textContent)) return 'fertig';
    const o = s.querySelector('.pf-opt'); if (o) o.click(); else { const inp = s.querySelector('.pf-ein'); inp.value = 'Sam'; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    s.querySelector('[data-w="weiter"]').click(); return 'satz';
  });
  if (r === 'fertig') break; await page.waitForTimeout(150);
}
check('Text gebaut: 10 Sätze, Checkliste erfüllt', await L(() => document.querySelectorAll('.pf-meintext p').length === 10 && document.querySelectorAll('.pf-check p.ok').length === 4));
await bild('13-mein-text');
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
check('Mon texte: ① geschafft', /Dein Text steht/.test(await endeText()));
await zurUebersicht();
await page.click('[data-w="et:ecrit"]'); await page.waitForTimeout(300);
await page.click('[data-w="ueben:ecrit"]'); await page.waitForTimeout(300);
const te = await bisEnde(0);
check('Mon texte: ② Text lernen (Lücken/blind) läuft durch', te.ende === 1 && !!(await fr1()).k['w:luecke'], te);
await zurUebersicht();
await page.click('[data-w="et:ecrit"]'); await page.waitForTimeout(300);
await page.click('[data-w="test:ecrit"]'); await page.waitForTimeout(300);
const tp6 = await bisEnde(0);
check('Mon texte: ③ frei schreiben wie im Test, Punkte', tp6.ende === 1 && (await fr1()).weg.ecrit.tn === 1, tp6);
await zurUebersicht();

// ---------- Bonus-Spiele aus den Etappen ----------
await page.click('[data-w="et:jours"]'); await page.waitForTimeout(300);
await page.click('[data-w="spiel:sprint:jours"]'); await page.waitForTimeout(300);
await bild('14-sprint');
await L(() => { document.querySelector('[data-j="mardi"]').click(); });   // ein Fehler (+1 s)
for (const j of ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']) { await page.click('[data-j="' + j + '"]'); await page.waitForTimeout(60); }
await page.waitForTimeout(300);
check('Tage-Sprint: Zeit mit Strafsekunde, Rekord gespeichert', await L(() => /Neuer Rekord/.test(document.querySelector('.kr-seite').textContent) && LYCEE.zustand.merke.km.spiele['TEST-FR1'].rek.sprint >= 1000));
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
check('Nach dem Spiel zurück auf der Etappe-Seite', await L(() => !!document.querySelector('[data-w="spiel:sprint:jours"]')));
await page.click('[data-w="zurueck"]'); await page.waitForSelector('.pf-weg');

await page.click('[data-w="et:heure"]'); await page.waitForTimeout(300);
await page.click('[data-w="spiel:uhr:heure"]'); await page.waitForTimeout(300);
for (let r = 0; r < 5; r++) {
  const [h, m] = await L(() => window.__pf.loesung);
  for (let i = 0; i < h; i++) await page.click('[data-s="h+"]');
  for (let i = 0; i < m / 5; i++) await page.click('[data-s="m+"]');
  await page.click('[data-w="pruefen"]'); await page.waitForTimeout(150);
  await page.click('[data-w="weiter"]'); await page.waitForTimeout(150);
}
check('Uhr stellen: 5 von 5', await L(() => /5 \/ 5/.test(document.querySelector('.pf-gross').textContent)));
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
await page.click('[data-w="zurueck"]'); await page.waitForSelector('.pf-weg');

await page.click('[data-w="et:etre"]'); await page.waitForTimeout(300);
await page.click('[data-w="spiel:blitz:etre"]'); await page.waitForTimeout(300);
await page.click('[data-w="los"]');
for (let i = 0; i < 200; i++) {
  const r = await L(() => { if (!document.querySelector('.pf-blitz-blasen')) return 'ende'; const l = window.__pf && window.__pf.loesung; const b = [...document.querySelectorAll('.pf-blase:not(.richtig):not(.falsch)')].find((x) => x.dataset.b === l); if (b) { b.click(); return 'klick'; } return 'warte'; });
  if (r === 'ende') break;
  await page.waitForTimeout(r === 'klick' ? 260 : 120);
}
check('Verb-Blitz: Punkte und Highscore', await L(() => LYCEE.zustand.merke.km.spiele['TEST-FR1'].rek.blitz > 0 && /Highscore/.test(document.querySelector('.kr-seite').textContent)));
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
await page.click('[data-w="zurueck"]'); await page.waitForSelector('.pf-weg');

// ---------- Lernblatt ----------
await page.click('[data-w="blatt"]'); await page.waitForSelector('.kr-blatt img'); await page.waitForFunction(() => document.querySelector('.kr-blatt img').naturalWidth > 0);
check('Lernblatt als Bild (A4) mit Teilen/Drucken', await L(() => { const i = document.querySelector('.kr-blatt img'); return i && i.naturalWidth === 1240 && !!document.querySelector('[data-b="pdf"]'); }));
await page.click('[data-w="fertig"]'); await page.waitForSelector('.pf-weg');

// ---------- Test blanc (Bosskampf), alles richtig ----------
await page.click('.pf-weg [data-w="probe"]'); await page.waitForTimeout(300);
await bild('15-boss');
await page.click('[data-w="los"]'); await page.waitForTimeout(300);
for (let i = 0; i < 600; i++) {
  const r = await schritt(0);
  if (r === 'karte') break;
  if (await L(() => /Test blanc · Ergebnis/.test((document.querySelector('.kr-seite') || {}).textContent || ''))) { await bild('16-ergebnis'); }
  await page.waitForTimeout(r === 'warte' ? 250 : 80);
}
const probe = (await fr1()).proben;
check('Test blanc fertig: mindestens 55 / 60 mit allen richtigen Antworten', probe.length === 1 && probe[0].s >= 55, probe);
check('Boss besiegt → Resümee „belohnt“ (Krone)', await L(() => LYCEE.zustand.merke.km.fertig['TEST-FR1'].spiel.belohnt === true));
check('Jetons fürs Lernen bekommen', (await L(() => LYCEE.zustand.jetons || 0)) > jetonsVor);

// ---------- Wiederholen ----------
await page.click('[data-w="wdh"]'); await page.waitForTimeout(300);
check('🔁 Wiederholen mischt Aufgaben aus den Etappen', await L(() => /🔁 Wiederholen · 1 \/ 6/.test(document.querySelector('.pf-runde').textContent)));
const tw = await bisEnde(0);
check('Wiederholen läuft durch', tw.ende === 1, tw);
await zurUebersicht();
await bild('17-uebersicht-ende');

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
check('Resümee: Lernweg, Prognose, Probe-Test, Sterne je Station', /Lernweg/.test(res) && /Prognose für den Test/.test(res) && /Probe-Test/.test(res) && /Français · Prüfungs-Training/.test(res) && /Les jours/.test(res), res.slice(0, 300));
await bild('18-lehrer');
check('🔊 spielt die Aufnahme ab (nicht die Gerätestimme)', await L(() => (window.__tonGespielt || []).includes('aufnahme') && !(window.__tonGespielt || []).includes('geraet')), await L(() => window.__tonGespielt));
check('Jeder 🔊-Satz hat eine Aufnahme (französische Stimme)', await L(() => !(window.__tonFehlt || []).length), await L(() => [...new Set(window.__tonFehlt || [])].slice(0, 8)));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 3));
console.log(ok + ' ok, ' + bad + ' falsch');
await browser.close();
process.exit(bad ? 1 : 0);
