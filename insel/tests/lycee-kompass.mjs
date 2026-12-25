// Test: Kompass-Vertiefungen (kurs/kompass.js). Startet jedes Kapitel im Kurs-Fenster,
// spielt alle Teile automatisch durch (Blitzrunde, Molekül, Selbsttest, Quiz, Experimente aller Arten, Achtsamkeit, Auswahl,
// Ampel, Sortieren, Situationen, Reihenfolge), macht den Kapitel-Check und das Blatt und prüft Resümee, Sterne und Garderobe.
// Aufruf: node tests/lycee-kompass.mjs [KP01-1 …]   · BILDER=1 → Bildschirmfotos nach SHOTS (kein Spiel-Build nötig)
import { SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { KOMPASS } from '../src/lycee/kurs/kompass-daten.js';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');

// Schnell-Prüfstand: Statt des ganzen 3D-Spiels (in der Testumgebung sehr langsam) wird nur das Kurs-Fenster gebündelt,
// mit einer schlanken Ersatz-Oberfläche. Die Einbindung ins Spiel (Brett, Aula, 🎟) prüft lycee.mjs.
const HIER = dirname(fileURLToPath(import.meta.url));
const AUS = process.env.KP_OUT || join(tmpdir(), 'kompass-pruefstand');
mkdirSync(AUS, { recursive: true });
const EINSTIEG = `import { createKurs } from ${JSON.stringify(join(HIER, '..', 'src', 'lycee', 'kurs', 'index.js'))};
const S = { name: 'Test', merke: { km: {} } };
let ebene = null;
const ui = { ebeneAuf(art, html) { if (ebene) ebene.remove(); ebene = document.createElement('div'); ebene.className = 'ly-ebene'; ebene.dataset.art = art; ebene.innerHTML = html; document.body.appendChild(ebene); return ebene; },
  ebeneZu() { if (ebene) { ebene.remove(); ebene = null; } }, ebeneArt: () => (ebene ? ebene.dataset.art : ''), vorlesen() {} };
const kurs = createKurs({ ui, ton: () => {}, vib: () => {}, zustand: () => S, sichern: () => {}, api: {} });
window.KP = { S, kurs, ui, start: (code) => kurs.starten(code, { fertig: (e) => { S.merke.km.fertig = S.merke.km.fertig || {}; S.merke.km.fertig[code] = e; } }) };`;
await build({ stdin: { contents: EINSTIEG, resolveDir: HIER, loader: 'js' }, bundle: true, format: 'iife', outfile: join(AUS, 'kp.js'), loader: { '.json': 'json', '.webp': 'dataurl' }, logLevel: 'error' });
const CSS = readFileSync(join(HIER, '..', 'src', 'lycee', 'kurs', 'kurs.css'), 'utf8');
writeFileSync(join(AUS, 'index.html'), '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#0b0f1d;font-family:system-ui,sans-serif}.ly-ebene{position:fixed;inset:0}' + CSS + '</style><body><script src="kp.js"></script>');
const ARGS = process.argv.slice(2);   // Codes (KP04-1) oder Hefte (KP04)
const CODES = ARGS.length ? Object.keys(KOMPASS).filter((c) => ARGS.some((a) => c === a || c.startsWith(a + '-'))) : Object.keys(KOMPASS);
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1, hasTouch: true })).newPage();
page.setDefaultTimeout(60000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
await page.goto('file://' + join(AUS, 'index.html'));
await page.waitForFunction(() => window.KP);
await page.evaluate(() => { window.__kursSchnell = true; });

// Ein Schritt: tippt, was gerade dran ist
async function schritt() {
  return L(() => {
    const s = document.querySelector('.kr-buehne .kr-seite'); if (!s) return 'leer';
    const ueber = document.querySelector('.kr-ueber'); if (ueber) { const b = ueber.querySelector('[data-e="ok"], [data-u="zu"], [data-f="1"]'); if (b) { b.click(); return 'ueber'; } }
    const frei = (b) => b && !b.disabled && !b.classList.contains('zu');
    const klick = (b, n) => { b.click(); return n; };
    if (s.querySelector('.kr-blatt')) { const img = s.querySelector('.kr-blatt img'); const f = s.querySelector('[data-w="fertig"]'); return img && img.complete && f ? klick(f, 'blatt') : 'warten'; }
    if (s.querySelector('.ab-teile')) {
      const h = s.querySelector('.kr-hero [data-w^="t"]'); if (h) return klick(h, 'teil');
      const sch = s.querySelector('.ab-teile [data-w="schluss"]:not(.zu)'); if (sch && !window.__kpFertig) return klick(sch, 'schluss');
      return 'uebersicht';
    }
    const z = [...s.querySelectorAll('.kp-z:not(.weg)')].sort((a, b) => a.dataset.z - b.dataset.z)[0]; if (z) return klick(z, 'zahl');
    const r = s.querySelector('.kp-reaktion.gruen'); if (r) return klick(r, 'reaktion');
    if (s.querySelector('.kp-reaktion')) return 'warten';
    const go = s.querySelector('.kp-go.gruen:not(.ok)'); if (go) return klick(go, 'go');
    if (s.querySelector('.kp-gofeld')) return 'warten';
    const u = s.querySelector('.kp-uwahl:not([hidden]) .kp-u:not(:disabled)'); if (u) return klick(u, 'urteil');
    if (s.querySelector('.kp-uwahl')) return 'warten';
    const tz = s.querySelector('.kp-tz:not(:disabled)'); if (tz) return klick(tz, 'teilen');
    const zn = s.querySelector('.kp-zehn [data-n="7"]'); if (zn) return klick(zn, 'skala');
    if (s.querySelector('.kp-feed, .kp-ruhe')) return 'warten';
    const zl = s.querySelector('.kp-zaehler:not(:disabled)'); if (zl && !s.querySelector('.kp-eingabe:not([hidden])')) return klick(zl, 'zaehler');
    const dw = s.querySelector('.kp-dingwahl'); if (dw && !dw.querySelector('.kp-ding.an')) { const b = dw.querySelector('.kp-ding:not(:disabled)'); if (b) return klick(b, 'ding'); }
    if (s.querySelector('.kp-dinge:not(.kp-dingwahl)')) return 'warten';
    const skg = [...s.querySelectorAll('.kp-sk-gruppe')].find((g) => !g.querySelector('.kr-chip.an')); if (skg) return klick(skg.querySelector('.kr-chip'), 'karte');
    const skp = s.querySelector('.kp-sk-werte [data-d="1"]'); if (skp && !window.__skPlus) { window.__skPlus = 1; s.querySelector('.kp-sk-werte [data-d="-1"]').click(); return klick(skp, 'wert'); }
    const chk = [...s.querySelectorAll('.kp-check > div')].find((d) => !d.querySelector('button.an')); if (chk) return klick(chk.querySelector('button'), 'check');
    const gross = s.querySelector('.kp-mol-rahmen.gross'); if (gross && !gross.querySelector('.kp-atom.stern')) { const a = gross.querySelector('.kp-atom'); if (a) { a.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'stern'; } }
    const wt = s.querySelector('[data-w="weiter"]');
    if (s.querySelector('.kp-gruppe') && wt && wt.disabled) { const c = s.querySelector('.kp-gruppe .kr-chip:not(.an)'); if (c) return klick(c, 'atom'); }
    if (s.querySelector('.kp-wahl') && wt && wt.disabled) { const c = s.querySelector('.kp-wahl .kr-chip:not(.an)'); if (c) return klick(c, 'wahl'); }
    const kn = s.querySelector('.kp-knopf:not([data-f]), .kp-knopf[data-f=""]'); if (kn) return klick(kn, 'ampel');
    const ding = s.querySelector('.kr-stapel[data-start] .kr-ding'); if (ding) { ding.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); ding.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); const e = s.querySelector('.kr-eimer'); e.click(); return 'sortieren'; }
    const seite = s.querySelector('.kp-seite:not(.an)'); if (seite && !s.querySelector('.kp-seite.an')) return klick(seite, 'paar');
    const mf = s.querySelector('.kp-mf:not(:disabled)'); if (mf) return klick(mf, 'quiz');
    const zw = s.querySelector('.kp-zw .kr-wahl:not(:disabled)'); if (zw) return klick(zw, 'zwick');
    const ab = s.querySelector('.kp-ab .kr-wahl:not(:disabled)'); if (ab && !s.querySelector('.kp-ab .kr-wahl.gewaehlt')) return klick(ab, 'ab');
    const ord = s.querySelector('.kp-reihe'); if (ord) { const n = ord.children.length; const b = s.querySelector('.kp-opt [data-s="' + n + '"]:not(:disabled)'); if (b) return klick(b, 'ordnen'); }
    const opt = s.querySelector('.kp-opt .kr-wahl:not(:disabled):not(.kp-ok)'); if (opt && !s.querySelector('.kp-opt .kp-ok, .kp-opt .kp-falsch')) return klick(opt, 'fall');
    const st = s.querySelector('[data-g="stimmt"] [data-w], .kp-nach [data-w]'); if (st && !st.disabled) return klick(st, 'chip');
    for (const w of ['pruefen', 'los', 'wurf', 'stopp', 'weiter']) { const b = s.querySelector('[data-w="' + w + '"]'); if (frei(b)) return klick(b, w); }
    const pm = s.querySelector('.kp-eingabe:not([hidden]) [data-w="weiter"]'); if (pm) return klick(pm, 'puls');
    return 'warten';
  });
}

for (const CODE of CODES) {
  const d = KOMPASS[CODE];
  console.log('\n' + CODE + ' · Kompass #' + d.heft + ' Kapitel ' + d.nr + ' „' + d.titel + '“');
  await L((c) => { window.__kpFertig = false; window.__kpErg = null; KP.start(c).then((e) => { window.__kpErg = e || 'zu'; }); }, CODE);
  await page.waitForTimeout(300);
  check('Kurs-Fenster offen', await L(() => KP.ui.ebeneArt() === 'kurs' && !!document.querySelector('.kr .kr-buehne')));
  const gesehen = new Set(); let n = 0, bild = 0;
  for (let i = 0; i < 3000; i++) {
    const kick = await L(() => ((document.querySelector('.kr-buehne .kr-kicker') || {}).textContent || '') + '|' + ((document.querySelector('.kr-buehne h2') || {}).textContent || ''));
    if (process.env.BILDER && !gesehen.has(kick)) { gesehen.add(kick); await page.screenshot({ path: join(SHOTS, 'kompass-' + CODE + '-' + String(++bild).padStart(2, '0') + '.png') }); }
    const s = await schritt(); n++;
    if (s === 'blatt') await L(() => { window.__kpFertig = true; });
    if (s === 'uebersicht' || s === 'leer' || (await L(() => !!window.__kpErg))) break;
    await page.waitForTimeout(s === 'warten' ? 120 : s === 'zahl' ? 20 : 60);
  }
  const e = await L((c) => JSON.parse(JSON.stringify((KP.S.merke.km.fertig || {})[c] || null)), CODE);
  check('fertig gespeichert (' + n + ' Schritte)', !!e, e);
  if (e) {
    check('Sterne für alle Teile', e.spiel.sterne.length === 5 || d.teile.length === 6 && e.spiel.sterne.length >= 4, e.spiel.sterne);
    console.log('    Sterne: ' + e.skillJa + '/' + e.skillVon + ' · ' + e.spiel.lehrer.map((x) => x.join(': ')).join(' · '));
    check('Blatt-Einträge vorhanden', (e.spiel.blatt || []).length >= 2, e.spiel.blatt);
  }
  await L(() => KP.ui.ebeneZu());
}
check('keine Fehler in der Konsole', !fehler.length, fehler.slice(0, 5));
console.log('\n' + ok + ' ok, ' + bad + ' Fehler');
await browser.close();
process.exit(bad ? 1 : 0);
