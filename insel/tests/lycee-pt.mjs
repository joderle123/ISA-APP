// Test: Prüfungs-Trainings je Fach und Modul (kurs/pruefung.js + pt-*.js, Auftrag 2.12.2026) im echten Spiel.
// 🎟-Fenster → „📚 Prüfungs-Training“ → Modul starten → Übersicht → jede Etappe ① Lernen (mit Fehler) ② Üben ③ Wie im Test
// → Bonus-Spiele → Lernblatt → Probe-Test (alles richtig, Boss besiegt) → Wiederholen → Belohnung → Lehrer-Ansicht.
// Aufruf: node build-lycee.mjs && CODE=TEST-MA1 node tests/lycee-pt.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
const CODE = process.env.CODE || 'TEST-MA1', KURZ = CODE.replace('TEST-', '').toLowerCase();
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 400) : '')); } };
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: Number(process.env.BREIT || 1180), height: Number(process.env.HOCH || 820) }, deviceScaleFactor: process.env.BILDER ? 2 : 1 })).newPage();
page.setDefaultTimeout(60000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
let nr = 0, duellNr = 0;
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'pt-' + KURZ + '-' + String(++nr).padStart(2, '0') + '-' + n + '.png') }) : null);

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.ia && LYCEE.ui && LYCEE.km);
await L(() => { LYCEE.ui.atemMs = 30; LYCEE.zustand.merke.einfGesehen = true; }); await page.waitForTimeout(3500); await L(() => { for (let i = 0; i < 5 && LYCEE.ui.ebeneArt(); i++) LYCEE.ui.ebeneZu(); });   // Einführung überspringen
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

// ---------- 🎟-Fenster: Prüfungs-Training ----------
await page.click('[data-k="mission"]'); await page.waitForTimeout(300);
check('🎟-Fenster: Abschnitt „📚 Prüfungs-Training“ mit Deutsch, Mathe, Français × M1–M9 und Technique', await L(() => { const s = document.querySelector('.km-pt'); return !!s && s.querySelectorAll('.km-pt-zeile').length === 6 && s.querySelectorAll('.km-pt-m').length === 36 && !!s.querySelector('[data-start="TEST-FR1"]'); }));
check(CODE + ' lässt sich im Fenster starten', await L((c) => !!document.querySelector('.km-pt [data-start="' + c + '"]'), CODE));
await bild('fenster');
await page.click('.km-pt [data-start="' + CODE + '"]'); await page.waitForTimeout(300);
check('Karte: eigene Reihe „… · Prüfungs-Training“, Belohnung', await L(() => /Prüfungs-Training/.test(document.querySelector('.km-karte').textContent) && !/REAL TALK/.test(document.querySelector('.km-karte').textContent)));
await page.click('.km-karte [data-a="los"]'); await page.waitForTimeout(500);
await L(() => { const b = document.querySelector('.kr-ueber [data-e="ok"]'); if (b) b.click(); });
await page.waitForSelector('.pf-boss'); await page.waitForTimeout(300);
const ETAPPEN = await L(() => [...document.querySelectorAll('.pf-weg [data-w^="et:"]')].map((b) => b.dataset.w.slice(3)));
check('Übersicht: Boss 60 PV, Prognose 0, Weg mit Etappen + Probe-Test, Etappe 1 leuchtet', await L((n) => /60 \/ 60 PV/.test(document.querySelector('.pf-hp').textContent) && /ca\. 0 \/ 60/.test(document.querySelector('.pf-prog').textContent) && document.querySelectorAll('.pf-weg .pf-ez').length === n + 1 && !!document.querySelector('.pf-ez.jetzt') && /① 📖 Lernen/.test(document.querySelector('.pf-next').textContent), ETAPPEN.length), ETAPPEN);
await bild('uebersicht');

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
    if (process.env.BILDER && /^(wahl|kacheln|tippen|zahl)/.test(r) && await L(() => !!document.querySelector('.pf-duell')) && ++duellNr <= 6) { await page.waitForTimeout(480); await bild('duell-' + r); }
    if (r === 'ende' || r === 'karte') return arten;
    await page.waitForTimeout(r === 'warte' ? 250 : 90);
  }
  return arten;
}
const endeText = () => L(() => (document.querySelector('.pf-ende') || {}).textContent || '');
const naechstesEnde = () => L(() => (document.querySelector('.pf-ende .pf-next') || {}).textContent || '');
const zurUebersicht = async () => { await page.click('.pf-ende [data-w="uebersicht"]'); await page.waitForSelector('.pf-weg'); await page.waitForTimeout(200); };
const st = () => L((c) => LYCEE.zustand.merke.km.spiele[c], CODE);

// ---------- Etappe 1 über „Los geht’s“: ① ② ③ ----------
await page.click('.pf-next [data-w="weiter"]'); await page.waitForTimeout(400);
check('① Lernen: Regel 1 mit Erklärung und „So fragt der Test“', await L(() => /Regel 1 von/.test(document.querySelector('.kr-seite').textContent) && !!document.querySelector('.kr-seite .kr-h2')));
await bild('regel');
await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
await bild('aufgabe');
const t1 = await bisEnde(2);
check('① Lernen läuft durch (ein Fehler kommt gleich nochmal)', t1.ende === 1 && (t1['wahl-falsch'] || 0) + (t1['tippen-falsch'] || 0) + (t1['kacheln-falsch'] || 0) === 1, t1);
check('Schritt-Ende: „Das merkst du dir“ + Als Nächstes ② Üben', /Das merkst du dir/.test(await endeText()) && /② ✏️ Üben/.test(await naechstesEnde()), await naechstesEnde());
await L(() => { window.__nr = 0; });
await page.click('.pf-ende [data-w="weiter"]'); await page.waitForTimeout(300);
check('„Weiter“ startet ② Üben (8 Aufgaben)', await L(() => /② Üben · 1 \/ 8/.test(document.querySelector('.pf-runde').textContent)));
const t2 = await bisEnde(3);
check('② Üben bis zum Ende, Fehler mit Erklärung, Als Nächstes ③', t2.ende === 1 && /③ 📝 Wie im Test/.test(await naechstesEnde()) && await L(() => !!document.querySelector('.pf-ende .pf-fehler li')), t2);
await bild('ueben-ende');
await page.click('.pf-ende [data-w="weiter"]'); await page.waitForTimeout(300);
check('③ Wie im Test: Einleitung mit Schwelle', await L(() => /ab [\d,]+ von \d+ Punkten/i.test(document.querySelector('.kr-seite').textContent)));
await page.click('[data-w="los"]'); await page.waitForTimeout(300);
check('Im Test: keine Tipp-Knöpfe', await L(() => !document.querySelector('[data-w="tipp"]')));
await bild('wie-im-test');
const t3 = await bisEnde(0);
const w1 = (await st()).weg[ETAPPEN[0]];
check('③ Wie im Test: volle Punktzahl, Etappe 1 geschafft', t3.ende === 1 && /Etappe 1 geschafft/.test(await endeText()) && w1.tn === 1 && w1.bp > 0, [t3, w1]);
await zurUebersicht();

// ---------- alle anderen Etappen: ① ② ③ ----------
for (const e of ETAPPEN.slice(1)) {
  await page.click('[data-w="et:' + e + '"]'); await page.waitForTimeout(300);
  for (const s of ['lernen', 'ueben', 'test']) {
    await page.click('[data-w="' + s + ':' + e + '"]'); await page.waitForTimeout(300);
    if (s === 'lernen') await bild('lernen-' + e);
    const t = await bisEnde(0, 500);
    check('Etappe ' + e + ': ' + s + ' durchgespielt', t.ende === 1, t);
    await zurUebersicht();
    if (s !== 'test') { await page.click('[data-w="et:' + e + '"]'); await page.waitForTimeout(300); }
  }
  const w = (await st()).weg[e];
  check('Etappe ' + e + ' geschafft (' + w.bp + ' Punkte)', w.l === 1 && w.u >= 1 && w.tn === 1, w);
}
await bild('uebersicht-alle');
check('Prognose deutlich gestiegen', await L(() => +/ca\. (\d+)/.exec(document.querySelector('.pf-prog').textContent)[1] >= 20));

// ---------- Bonus-Spiele ----------
for (const e of ETAPPEN) {
  await page.click('[data-w="et:' + e + '"]'); await page.waitForTimeout(300);
  const da = await L((e) => !!document.querySelector('[data-w="spiel:' + e + '"]'), e);
  if (da) {
    await page.click('[data-w="spiel:' + e + '"]'); await page.waitForTimeout(300);
    await page.click('[data-w="los"]');
    for (let i = 0; i < 200; i++) {
      const r = await L(() => { if (!document.querySelector('.pf-blitz-blasen')) return 'ende'; const l = window.__pf && window.__pf.loesung; const b = [...document.querySelectorAll('.pf-blase:not(.richtig):not(.falsch)')].find((x) => x.dataset.b === String(l)); if (b) { b.click(); return 'klick'; } return 'warte'; });
      if (r === 'ende') break;
      if (i === 2) await bild('blitz-' + e);
      await page.waitForTimeout(r === 'klick' ? 260 : 120);
    }
    check('Blitz ' + e + ': Punkte und Highscore', await L(([c, e]) => LYCEE.zustand.merke.km.spiele[c].rek[e] > 0 && /Highscore/.test(document.querySelector('.kr-seite').textContent), [CODE, e]));
    await page.click('[data-w="ok"]'); await page.waitForTimeout(300);
  }
  await page.click('[data-w="zurueck"]'); await page.waitForSelector('.pf-weg');
}

// ---------- Lernblatt ----------
await page.click('[data-w="blatt"]'); await page.waitForSelector('.kr-blatt img'); await page.waitForFunction(() => document.querySelector('.kr-blatt img').naturalWidth > 0);
check('Lernblatt als Bild (A4)', await L(() => document.querySelector('.kr-blatt img').naturalWidth === 1240));
await bild('lernblatt');
await page.click('[data-w="fertig"]'); await page.waitForSelector('.pf-weg');

// ---------- Probe-Test (Bosskampf), alles richtig ----------
await page.click('.pf-weg [data-w="probe"]'); await page.waitForTimeout(300);
await bild('boss');
await page.click('[data-w="los"]'); await page.waitForTimeout(300);
for (let i = 0; i < 900; i++) {
  const r = await schritt(0);
  if (r === 'karte') break;
  if (await L(() => /Probe-Test · Ergebnis/.test((document.querySelector('.kr-seite') || {}).textContent || ''))) await bild('ergebnis');
  await page.waitForTimeout(r === 'warte' ? 250 : 80);
}
const probe = (await st()).proben;
check('Probe-Test fertig: 60 / 60 mit allen richtigen Antworten', probe.length === 1 && probe[0].s >= 57, probe);
check('Boss besiegt → Resümee „belohnt“', await L((c) => LYCEE.zustand.merke.km.fertig[c].spiel.belohnt === true, CODE));
check('Jetons fürs Lernen bekommen', (await L(() => LYCEE.zustand.jetons || 0)) > jetonsVor);

// ---------- Wiederholen ----------
await page.click('[data-w="wdh"]'); await page.waitForTimeout(300);
check('🔁 Wiederholen mischt Aufgaben aus den Etappen', await L(() => /🔁 Wiederholen · 1 \/ 6/.test(document.querySelector('.pf-runde').textContent)));
const tw = await bisEnde(0);
check('Wiederholen läuft durch', tw.ende === 1, tw);
await zurUebersicht();

// ---------- ✕ mitten im Schritt → zur Übersicht ----------
await page.click('[data-w="et:' + ETAPPEN[0] + '"]'); await page.waitForTimeout(300);
await page.click('[data-w="ueben:' + ETAPPEN[0] + '"]'); await page.waitForTimeout(300);
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(300);
await page.click('.kr-ueber [data-z="aus"]'); await page.waitForTimeout(600);
check('✕ → „Zur Übersicht“ führt zur Übersicht', await L(() => !!document.querySelector('.pf-weg')));

// ---------- Schließen, Belohnung, Lehrer-Ansicht ----------
await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(200); await page.click('.kr-ueber [data-f="1"]');
const beloh = await page.waitForFunction(() => document.querySelectorAll('.ly-beloh b').length > 0, null, { timeout: 6000 }).then(() => true, () => false);
check('Belohnung wird beim Schließen freigeschaltet', beloh);
await page.waitForTimeout(800);
await L(() => { for (let i = 0; i < 5 && LYCEE.ui.ebeneArt(); i++) LYCEE.ui.ebeneZu(); document.querySelectorAll('.ly-dialog .ly-d-weiter').forEach((b) => b.click()); });
await page.waitForTimeout(800);
await page.click('[data-k="mission"]'); await page.waitForTimeout(300);
check('🎟-Fenster: Modul als geschafft markiert', await L((c) => !!document.querySelector('.km-pt-m.fertig[data-start="' + c + '"]'), CODE));
await page.fill('.km-code:not(.km-partner) input', 'LEHRER'); await page.press('.km-code:not(.km-partner) input', 'Enter'); await page.waitForTimeout(300);
await page.click('[data-res="' + CODE + '"]'); await page.waitForTimeout(300);
const res = await L(() => document.querySelector('.km-res').textContent);
check('Resümee: Lernweg, Prognose, Probe-Test', /Lernweg/.test(res) && /Prognose für den Test/.test(res) && /Probe-Test/.test(res) && /Prüfungs-Training/.test(res), res.slice(0, 300));
await bild('lehrer');
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 3));
console.log(ok + ' ok, ' + bad + ' falsch');
await browser.close();
process.exit(bad ? 1 : 0);
