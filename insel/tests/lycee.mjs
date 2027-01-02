// Test: Annexe Junglinster als Lernort (Umbau Dezember 2026: keine Geschichte, Start in der Halle).
// Geprüft: Titelbild → Figur und Name → Start in der Eingangshalle ohne Gespräche, Raum-Hinweis oben links,
// Brett (E an der Pinnwand): falscher Code, KP01-1 öffnet den Kompass, TEST-DE3 das Prüfungs-Training, „Dein Auftrag“ bleibt,
// Mein Jahr (Tab) mit Abzeichen, Kurz raus (P) mit „Was soll ich gerade tun?“, Karte (M), Räume mit Aufgabe
// (Saal 1.04, Aula, Kantine, Lehrerzimmer, Hof), Lernorte und Pausenspiele in Reichweite, Lehrer-Laptop,
// Speichern und „In die Schule“ nach Neuladen. Keine Fehler, keine Netzanfragen. Nur erfundene Namen.
// Aufruf: node build-lycee.mjs && node tests/lycee.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
const ORT = 'http://annexe.test/lycee.html';   // wie im Netz: bei file:// verliert der Test-Browser beim Neuladen manchmal den Speicher
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 400) : '')); } };

const browser = await launch();
const context = await browser.newContext({ viewport: { width: 1000, height: 640 }, deviceScaleFactor: 1 });
const page = await context.newPage();
page.setDefaultTimeout(60000);
const fehler = [], netz = [];
page.on('pageerror', (e) => fehler.push(String(e && e.stack || e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(ORT)) return r.fulfill({ path: DIST, contentType: 'text/html; charset=utf-8' }); if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); netz.push(u); return r.abort(); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'lycee-' + n + '.png'), timeout: 240000 }) : null);
const auftragText = () => L(() => (document.querySelector('.ly-auftrag') || {}).textContent || '');
const ebene = () => L(() => LYCEE.ui.ebeneArt());
const ebeneText = () => L(() => (document.querySelector('.ly-ebene:not([hidden])') || {}).textContent || '');
const hin = async (o, yaw = 0) => { await L(([o, y]) => LYCEE.teleport(o, y), [o, yaw]); await page.waitForTimeout(900); };

// ---------- Titelbild, Figur, Name ----------
// Beim allerersten Start zeigt das Spiel erst die Einstellungen – im Test schon gesetzt (nur Standardwerte)
await context.addInitScript(() => { try { if (!localStorage.getItem('lycee.einstellungen')) localStorage.setItem('lycee.einstellungen', '{}'); } catch (e) { /* privat */ } });
await page.goto(ORT + '?test');
await page.waitForSelector('.ly-k-titel', { timeout: 240000 });
check('Titelbild „Annexe Junglinster“', /Annexe/.test(await page.textContent('.ly-k-titel')));
check('Titelbild ohne Kapitel und Geschichte', !/Kapitel|Geschichte starten/.test(await page.textContent('.ly-k-titel')), await page.textContent('.ly-k-titel'));
await page.click('[data-a="neu"]');
await page.click('[data-f="1"]');
await page.fill('.ly-w-name input', 'Robin');
await page.click('[data-a="start"]');
await page.waitForFunction(() => window.LYCEE && window.LYCEE.zustand && window.LYCEE.zustand.name === 'Robin');
await page.waitForTimeout(2500);
check('Figur 2 und Name gewählt', (await L(() => [LYCEE.zustand.figur, LYCEE.zustand.name])).join() === '1,Robin');

await page.waitForTimeout(1500); await L(() => { const u = [...document.querySelectorAll('.ly-ebene button')].find((b) => /Überspringen/.test(b.textContent)); if (u) u.click(); });   // Einführung
// ---------- Start in der Halle ----------
const start = await L(() => ({ x: LYCEE.steuerung.pos.x, z: LYCEE.steuerung.pos.z, gespraech: LYCEE.imGespraech, dialog: !!document.querySelector('.ly-dialog:not([hidden])'), frei: LYCEE.steuerung.frei }));
check('Start in der Eingangshalle, frei, ohne Gespräch', Math.hypot(start.x - 0, start.z + 6) < 1.5 && !start.gespraech && !start.dialog && start.frei, start);
check('Oben links: Eingangshalle mit Brett und Lernorten', /Eingangshalle/.test(await auftragText()) && /Brett/.test(await auftragText()), await auftragText());
const knoepfe = await L(() => [...document.querySelectorAll('.ly-knoepfe button')].map((b) => b.dataset.k));
check('Knöpfe: 🎟, Garderobe, Mein Jahr (kein 📱)', ['mission', 'garderobe', 'journal'].every((k) => knoepfe.includes(k)) && !knoepfe.includes('handy'), knoepfe);
check('Keine Story-Daten im Spiel', await L(() => !(LYCEE.daten && LYCEE.daten.SCHRITTE)));
await bild('01-halle');

// ---------- Das Brett ----------
await hin('pinnwand', -Math.PI / 2);
check('Am Brett: „📌 Brett …“ in Reichweite', (await L(() => { const i = LYCEE.ia.naechste(LYCEE.steuerung.pos); return i && i.tu; })) === 'pinnwand');
await page.waitForFunction(() => LYCEE.iaNah === 'pinnwand', null, { timeout: 60000 }).catch(() => {});   // die Spielschleife muss den Ort auch gesehen haben
await page.keyboard.press('KeyE');
await page.waitForSelector('.br-brett');
check('Brett: Auftrag, Mein Jahr, Wo ist was?', await L(() => { const t = document.querySelector('.br-brett').textContent; return /Auftrag der Lehrperson/.test(t) && /Mein Jahr/.test(t) && /Wo ist was/.test(t); }));
await bild('02-brett');
await page.fill('.br-code input', 'quatsch');
await page.press('.br-code input', 'Enter');
await page.waitForSelector('.br-brett .km-meldung');
check('Falscher Code: freundliche Meldung mit Beispielen', /kenne ich nicht/.test(await page.textContent('.br-brett .km-meldung')));
await page.fill('.br-code input', 'kp01-1');
await page.press('.br-code input', 'Enter');
await page.waitForTimeout(900);
check('KP01-1 öffnet Kompass #01, Kapitel 1', /Kompass #01/.test(await ebeneText()), (await ebeneText()).slice(0, 120));
await bild('03-kompass');
check('Kapitel startet beim ersten Mal direkt mit dem Einstiegs-Spiel', !!(await page.$('.tr .tr-zu')));
await page.click('.tr-zu'); await page.waitForTimeout(700);
check('Danach zuerst eine Situation, erst dann die Karten', /Dein erster Tipp/i.test(await ebeneText()), (await ebeneText()).slice(0, 160));
await L(() => LYCEE.ui.ebeneZu());
check('Auftrag gespeichert (KP01-1)', (await L(() => LYCEE.zustand.merke.auftrag && LYCEE.zustand.merke.auftrag.code)) === 'KP01-1');
await L(() => { LYCEE.brett(); });
await page.waitForSelector('.br-brett');
check('Brett zeigt „Dein Auftrag“ mit Weitermachen', await L(() => /Dein Auftrag/.test(document.querySelector('.br-brett').textContent) && !!document.querySelector('.br-brett [data-a="auftrag"]')));
await page.fill('.br-code input', 'TEST-DE3');
await page.press('.br-code input', 'Enter');
await page.waitForTimeout(900);
check('TEST-DE3 öffnet das Prüfungs-Training Deutsch M3', /Deutsch · Modul 3/.test(await ebeneText()), (await ebeneText()).slice(0, 120));
await L(() => LYCEE.ui.ebeneZu());

// ---------- Mein Jahr (Tab), Kurz raus (P), Karte (M) ----------
await page.keyboard.press('Tab');
await page.waitForTimeout(500);
check('Tab öffnet „Mein Jahr“ mit Abzeichen', (await ebene()) === 'jahr' && /Abzeichen/.test(await ebeneText()), await ebene());
check('Zähler fürs Abzeichen „Gut informiert“: Brett zweimal geöffnet', (await L(() => LYCEE.zustand.merke.pinnwand)) >= 2, await L(() => LYCEE.zustand.merke.pinnwand));
await bild('04-mein-jahr');
await page.keyboard.press('Tab');
await page.waitForTimeout(400);
check('Tab schließt „Mein Jahr“, Steuerung wieder frei', (await ebene()) === '' && (await L(() => LYCEE.steuerung.frei)), [await ebene(), await L(() => LYCEE.steuerung.frei)]);
await page.keyboard.press('KeyP');
await page.waitForTimeout(400);
check('P öffnet „Kurz raus“', (await ebene()) === 'raus', await ebene());
await page.click('.ly-ebene [data-w="ziel"]');
await page.waitForTimeout(300);
check('„Was soll ich gerade tun?“ nennt den Auftrag', /Dein Auftrag|Andere Länder/.test(await ebeneText()), (await ebeneText()).slice(0, 200));
await L(() => { if (LYCEE.ui.rausZu) LYCEE.ui.rausZu(); else LYCEE.ui.ebeneZu(); });
await page.waitForTimeout(300);
await page.keyboard.press('KeyM');
await page.waitForTimeout(400);
check('M öffnet die Karte mit Halle, Aula, Kantine', (await ebene()) === 'karte' && await L(() => ['Halle', 'Aula', 'Kantine'].every((t) => document.querySelector('.ly-ebene').textContent.includes(t))), await ebene());
await L(() => document.querySelector('.k-tipp[data-hin="sepas"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await page.waitForTimeout(1500); await page.waitForFunction(() => { const p = LYCEE.steuerung.pos, r = LYCEE.welt.raumBei(p.x, p.z); return !!r && r.id === 'sepas' && !LYCEE.ui.ebeneArt().length; }, null, { timeout: 20000 }).catch(() => {});
check('Karte: Raum antippen bringt einen hin (SePAS)', await L(() => { const p = LYCEE.steuerung.pos, r = LYCEE.welt.raumBei(p.x, p.z); return !!r && r.id === 'sepas' && !LYCEE.ui.ebeneArt().length; }));
check('Alle Reiseziele haben eine freie Stelle im richtigen Raum', await L(() => LYCEE.REISEZIELE.every((z) => { const f = LYCEE.freieStelle(z[4], z[5]); return f && Math.hypot(f.x - z[4], f.z - z[5]) < 2; })));
await L(() => LYCEE.schritte.start()); await page.waitForTimeout(400);
check('Erste Schritte: Karte mit „Laufen“, „Kenne ich schon“ schließt sie', await L(async () => { const k = document.querySelector('.ly-schritte'); const da = !!k && /Laufen/.test(k.textContent); k.querySelector('button').click(); await new Promise((r) => setTimeout(r, 600)); return da && !document.querySelector('.ly-schritte') && LYCEE.zustand.merke.einfGesehen === true; }));
await bild('05-karte');
await page.keyboard.press('KeyM');
await page.waitForTimeout(300);

// ---------- Räume mit Aufgabe ----------
for (const [name, o, muster] of [['Saal 1.04', { x: -22, z: -24 }, /Saal 1\.04.*Platz/], ['Aula', { x: -15, z: -61 }, /Aula.*Kompass/], ['Kantine', { x: 13, z: -6 }, /Pausenraum.*kicker/i], ['Lehrerzimmer', { x: 3, z: -20.5 }, /Lehrerzimmer.*Laptop/], ['Hof', { x: 0, z: 18 }, /Schulhof.*Basketball/]]) {
  await hin(o);
  // langsamer Test-Browser: warten, bis die Spielschleife den Raumwechsel gesehen hat
  await page.waitForFunction((q) => new RegExp(q).test((document.querySelector('.ly-auftrag') || {}).textContent || ''), muster.source, { timeout: 60000 }).catch(() => {});
  const t = await auftragText();
  check('Raum ' + name + ': Hinweis oben links', muster.test(t) && !/✓/.test(t), t);
}
await hin({ x: 13, z: -6 }, Math.PI); await bild('06-pausenraum');

// ---------- Lernorte und Pausenspiele in Reichweite ----------
for (const [name, o, tu, art] of [['Prüfungs-Training (Tafel 1.04)', { x: -28.9, z: -25.4 }, 'lernen', 'training'], ['Kompass (Aula-Bühne)', { x: -15, z: -65.2 }, 'lernen', 'kompass'], ['Lehrer-Laptop', { x: 3, z: -22.6 }, 'lernen', 'lehrer'],
  ['Tischkicker', { x: 16.2, z: -8.7 }, 'kicker'], ['Billard', { x: 10.4, z: -10.2 }, 'billard'], ['Musik (Jukebox)', { x: 8.95, z: -7.6 }, 'jukebox'], ['Spielautomat', { x: 14.3, z: -12.4 }, 'arcade'], ['Tanzfläche', { x: 12.4, z: -5.0 }, 'tanzen']]) {
  await hin(o);
  const n = await L(() => { const i = LYCEE.ia.naechste(LYCEE.steuerung.pos); return i ? [i.tu, i.art || ''] : null; });
  check('In Reichweite: ' + name, n && n[0] === tu && (!art || n[1] === art), n);
}
await L(() => LYCEE.lernOrt('lehrer'));
await page.waitForTimeout(500);
check('Lehrer-Laptop öffnet die Lehrer-Ansicht', /Für die Lehrperson/.test(await ebeneText()), (await ebeneText()).slice(0, 120));
await bild('07-lehrer');
await L(() => LYCEE.ui.ebeneZu());

// ---------- Neu laden, „In die Schule“ ----------
await page.waitForTimeout(600);
const gespeichert = await L(() => !!localStorage.getItem('lycee.stand'));
check('Spielstand im Browser gespeichert', gespeichert);
await page.reload();   // (goto auf dieselbe file://-Adresse verliert im Test-Browser den Speicher; reload nicht)
await page.waitForSelector('.ly-k-titel', { timeout: 240000 });
check('Titelbild: Platz mit Robin und „In die Schule“', /Robin/.test(await page.textContent('.ly-k-titel')) && !!(await page.$('.ly-k-titel [data-a="weiter"]')));
if (!(await page.$('.ly-k-titel [data-a="weiter"]'))) console.log('  Titel:', await page.textContent('.ly-k-titel'), await L(() => Object.entries(localStorage).map(([k, v]) => k + '=' + v.length + ' ' + v.slice(0, 160))));
await page.click('.ly-k-titel [data-a="weiter"]');
await page.waitForFunction(() => window.LYCEE && window.LYCEE.zustand && window.LYCEE.zustand.name === 'Robin');
await page.waitForTimeout(2000);
const nach = await L(() => ({ x: LYCEE.steuerung.pos.x, z: LYCEE.steuerung.pos.z, auftrag: LYCEE.zustand.merke.auftrag && LYCEE.zustand.merke.auftrag.code }));
check('Weiter: wieder in der Halle, Auftrag ist noch da', Math.hypot(nach.x, nach.z + 6) < 1.5 && nach.auftrag === 'TEST-DE3', nach);

check('Keine Fehler im Browser', fehler.length === 0, fehler.slice(0, 5));
check('Keine Netzanfragen', netz.length === 0, netz.slice(0, 5));
console.log(`\n${ok} ok, ${bad} fehlgeschlagen`);
await browser.close();
process.exit(bad ? 1 : 0);
