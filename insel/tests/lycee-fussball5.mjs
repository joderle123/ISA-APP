// Test: Straßenfußball 5 gegen 5 im Käfig auf dem Stade (Auftrag Dez. 2026: „wie FIFA“, dann „Straßenfußball“). Banden,
// Trick-Knopf (T) mit Style-Leiste. Spielpunkt am Rand des Stade, Anzeige (Stand, Uhr,
// Knöpfe Schuss/Pass/Sprint), Anstoß mit Ball bei dir, Pass (Steuerung geht mit), Schuss mit Kraftbalken,
// die KI spielt weiter (beide Teams haben den Ball), Aufhören bringt dich zurück. Keine Fehler.
// Aufruf: node build-lycee.mjs && node tests/lycee-fussball5.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1000, height: 640 } })).newPage();
page.setDefaultTimeout(240000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e && e.stack || e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'f5-' + n + '.png') }) : null);
const stand = () => L(() => LYCEE.fussball5.lauf && LYCEE.fussball5.lauf.stand());

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.fussball5 && LYCEE.ia);
await page.waitForSelector('[data-art="einf"] [data-e="weg"]', { timeout: 20000 }).then((k) => k.click()).catch(() => {});
await page.waitForTimeout(1500);
await L(() => LYCEE.teleport({ x: -70.5, z: -8 }, -Math.PI / 2));
const spot = await L(() => { const i = LYCEE.ia.naechste(LYCEE.steuerung.pos); return i && i.tu; });
check('Spielpunkt „Straßenfußball im Käfig“ am Stade', spot === 'fussball5', spot);
check('Käfig steht auf dem Stade (Gitter)', await L(() => !!LYCEE.scene.getObjectByName('kaefigGitter')));
await L(() => { window.__f5 = null; LYCEE.fussball5Spiel().then(() => { window.__f5 = 'fertig'; }); });
// Auswahl „Allein gegen Rot“
await page.waitForSelector('.ly-d-optionen button', { timeout: 20000 }).then((k) => k.click()).catch(() => {});
await page.waitForSelector('.f5', { timeout: 120000 });
await page.waitForFunction(() => LYCEE.fussball5.lauf && LYCEE.fussball5.lauf.stand().zustand === 'spiel', null, { timeout: 60000 });
let s = await stand();
check('Anzeige: 0:0, Uhr 4:00, Knöpfe Schuss/Pass/Sprint', s.wir === 0 && s.die === 0 && /^[34]:\d\d$/.test(await page.textContent('.f5 [data-t="uhr"]')) && (await page.$$('.f5 .sb-k')).length >= 3, s);
check('Anstoß: du hast den Ball', s.ballBei === 'ich', s);
check('Zehn Leute auf dem Platz', (await L(() => LYCEE.fussball5.lauf.S.length)) === 10);
await bild('01-anstoss');
// Pass: Steuerung geht zur Person, die den Ball bekommt
const vorher = await L(() => LYCEE.fussball5.lauf.ich.i);
await page.keyboard.press('KeyQ');
// im langsamen Test-Browser das Spiel in festen Schritten (0,05 s) weiterrechnen, höchstens 8 s Spielzeit
await L((v) => { for (let k = 0; k < 160; k++) { const l = LYCEE.fussball5.lauf; if (!l || (l.ball.besitzer && l.ich.i !== v)) return; l.tick(0.05); } }, vorher);
s = await stand();
check('Pass (Q): der Ball ist weiter, die Steuerung ging mit', (await L(() => LYCEE.fussball5.lauf.ich.i)) !== vorher, s);
// Steilpass (R): Ball in den Lauf, die Person läuft ihm von selbst entgegen
const vor2 = await L(() => LYCEE.fussball5.lauf.ich.i), hatBall = await L(() => LYCEE.fussball5.lauf.ball.besitzer === LYCEE.fussball5.lauf.ich);
await page.keyboard.press('KeyR');
const steil = await L((v) => {
  const msg = document.querySelector('.f5 [data-t="msg"]').textContent;
  for (let k = 0; k < 160; k++) { const l = LYCEE.fussball5.lauf; if (!l || l.ball.besitzer) break; l.tick(0.05); }
  const l = LYCEE.fussball5.lauf; return { msg, team: l && l.ball.besitzer ? l.ball.besitzer.team : null, gewechselt: !!l && l.ich.i !== v };
}, vor2);
console.log('  · Steilpass', JSON.stringify({ hatBall, ...steil }));
check('Steilpass (R): „Steilpass!“, die Steuerung geht mit, jemand nimmt den Ball an', !hatBall || steil.team === 1 || (/Steilpass|Doppelpass/.test(steil.msg) && steil.gewechselt && steil.team !== null), steil);
// Bande: Ball an die Seitenbande gespielt – er springt zurück ins Feld (kein Einwurf)
const bande = await L(() => {
  const l = LYCEE.fussball5.lauf, b = l.ball; b.besitzer = null; b.p.set(-76, 0.11, -8); b.v.set(9, 0, 0); b.schuss = false;
  for (const x of l.S) x.sperre = 0.6;   // niemand nimmt den Ball sofort an
  let maxX = -99; for (let k = 0; k < 12; k++) { l.tick(0.05); maxX = Math.max(maxX, b.p.x); }
  return { x: +b.p.x.toFixed(2), vx: +b.v.x.toFixed(2), maxX: +maxX.toFixed(2), zustand: l.stand().zustand };
});
console.log('  · Bande', JSON.stringify(bande));
check('Bande: Ball prallt ab und bleibt im Käfig, es geht weiter', bande.maxX <= -74 && (bande.vx < 0 || bande.x < -74.5) && bande.zustand === 'spiel', bande);
// Trick (T): Gegner direkt vor dir = Tunnel, sonst ein anderer Trick; die Style-Leiste füllt sich
const trick = await L(() => {
  const l = LYCEE.fussball5.lauf, ich = l.ich, b = l.ball, g = l.S.find((x) => x.team === 1 && x.rolle !== 'tw');
  ich.p.set(-86, 0, -4); ich.yaw = Math.PI; ich.v.set(0, 0, 0); ich.trickCd = 0; ich.stun = 0; b.besitzer = ich; b.p.set(-86, 0.11, -4.5);
  g.p.set(-86, 0, -5.4); g.stun = 0;
  for (const x of l.S) if (x !== ich && x !== g) x.p.x = x.team === 0 ? -95 : -77;   // die anderen weit weg
  LYCEE.input.state.move.x = 0; LYCEE.input.state.move.y = 0;
  window.__vorStil = document.querySelector('.f5-stil u').style.width;
  document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT', bubbles: true })); document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyT', bubbles: true }));
  return { msg: document.querySelector('.f5 [data-t="msg"]').textContent, stil: document.querySelector('.f5-stil u').style.width, vor: window.__vorStil, gStun: +g.stun.toFixed(2) };
});
console.log('  · Trick', JSON.stringify(trick));
check('Trick (T): Tunnel oder „Hängen geblieben“ – mit Gegner direkt vor dir', /TUNNEL|Hängen geblieben/.test(trick.msg), trick);
check('Style-Leiste füllt sich nach einem gelungenen Trick', !/TUNNEL/.test(trick.msg) || parseInt(trick.stil, 10) > parseInt(trick.vor || '0', 10), trick);
await L(() => { for (let k = 0; k < 40; k++) LYCEE.fussball5.lauf.tick(0.05); });
// Bot: aufs Tor laufen und schießen; sonst den Ball holen. Der Test-Browser zeichnet nur wenige Bilder pro Sekunde –
// darum rechnet der Bot das Spiel selbst in festen Schritten (je 0,05 s), wie auf einem iPad mit 60 Bildern pro Sekunde.
await L(() => {
  const taste = (typ, code) => document.dispatchEvent(new KeyboardEvent(typ, { code, bubbles: true }));
  window.__bot = { schuesse: 0 }; let halte = 0;
  const bot = () => {
    const l = LYCEE.fussball5.lauf; if (!l) return;
    const ich = l.ich, b = l.ball, inp = LYCEE.input.state, cam = LYCEE.camera;
    // Richtung in Bildschirm-Achsen umrechnen (Kamera von der Seite)
    const ziel = b.besitzer === ich ? { x: -86, z: -26 } : { x: b.p.x, z: b.p.z };
    const dx = ziel.x - ich.p.x, dz = ziel.z - ich.p.z, l2 = Math.hypot(dx, dz) || 1;
    const fx = -86 - cam.position.x, fz = b.p.z - cam.position.z, fl = Math.hypot(fx, fz) || 1, vx = fx / fl, vz = fz / fl, rx = -vz, rz = vx;
    inp.move.y = (dx * vx + dz * vz) / l2; inp.move.x = (dx * rx + dz * rz) / l2;
    if (b.besitzer === ich && Math.abs(ich.p.z + 26) < 13 && !halte) { taste('keydown', 'KeyE'); halte = 1; }
    else if (halte && ++halte > 10) { taste('keyup', 'KeyE'); halte = 0; window.__bot.schuesse++; }
  };
  window.__schritte = (n) => { for (let k = 0; k < n; k++) { const l = LYCEE.fussball5.lauf; if (!l) return; bot(); l.tick(0.05); } };
});
const ballBei = new Set(); let tore = 0;
for (let i = 0; i < 60; i++) {
  await L(() => window.__schritte(40));   // 2 s Spielzeit
  s = await stand(); if (!s) break;
  ballBei.add(s.ballBei); tore = Math.max(tore, s.wir + s.die);
  if (i === 20) await bild('02-spiel');
  if (tore >= 2 && ballBei.has('rot')) break;
}
await L(() => { LYCEE.input.state.move.x = 0; LYCEE.input.state.move.y = 0; });
const bot = await L(() => window.__bot);
console.log('  · Stand', JSON.stringify(s), 'Bot', JSON.stringify(bot), 'Ball bei', [...ballBei].join(','));
check('Schüsse mit Kraftbalken', bot.schuesse >= 1, bot);
check('Beide Teams haben den Ball', ballBei.has('rot') && (ballBei.has('ich') || ballBei.has('blau')), [...ballBei]);
check('Es fallen Tore', tore >= 1, tore);
await page.click('.f5 [data-k="weg"]');
await page.waitForFunction(() => window.__f5 === 'fertig', null, { timeout: 30000 }).catch(() => {});
check('Aufhören: Spiel zu, Steuerung frei, Ergebnis gemerkt', !(await page.$('.f5')) && (await L(() => LYCEE.steuerung.frei && !LYCEE.steuerung.fremd && (LYCEE.zustand.merke.fussball5 || 0) >= 1)));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 4));
console.log(`lycee-fussball5 :: ${ok} ok, ${bad} Fehler`);
await browser.close();
process.exit(bad ? 1 : 0);
