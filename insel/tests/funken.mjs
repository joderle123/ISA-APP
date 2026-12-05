// Funkenreich: Kernprüfung im Browser. Baut nichts, lädt dist/funken.html (vorher: node build-funken.mjs).
//   node tests/funken.mjs        → zählt bestanden / nicht bestanden, Exit-Code 1 bei Fehlern
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');
const DATEI = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'funken.html');
if (!existsSync(DATEI)) { console.error('dist/funken.html fehlt: zuerst node build-funken.mjs'); process.exit(1); }

let ok = 0, nein = 0;
const pruefe = (name, wahr, info) => { if (wahr) { ok++; console.log('  ✓ ' + name); } else { nein++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info) : '')); } };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fehler = [];
page.on('pageerror', (e) => fehler.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') fehler.push('console.error: ' + m.text()); });
const laden = async (q) => { await page.goto('file://' + DATEI + '?test' + (q || '')); await page.waitForFunction(() => window.FUNKEN && window.FUNKEN.S.held, null, { timeout: 30000 }); await page.evaluate(() => { window.FUNKEN.pause(true); localStorage.removeItem('funken.lernen'); }); };
const ev = (fn, arg) => page.evaluate(fn, arg);

await laden();
console.log('Start');
pruefe('?test startet direkt als Neuling in der Akademie', await ev(() => { const s = FUNKEN.stand; return s.klasse === 'neuling' && s.gebiet === 'stadt'; }));

// Hilfe im Browser: Monster neben den Helden setzen und kämpfen, bis es besiegt ist (oder die Zeit um ist)
const hilfe = () => ev(() => {
  window.kampf = (id, dx, sek, opts) => {
    const F = FUNKEN, S = F.S;
    const m = F.spawn(id, dx == null ? 1.2 : dx, 0, null, opts); m.wach = true;
    const vorher = { ep: S.held.ep + S.held.level * 100000, gold: S.held.gold, leben: m.leben, inv: S.held.inventar.length };
    S.eingabe.angriff = true;
    let t = 0;
    while (t < (sek || 20) && !m.tot) { F.tick(1 / 30, 1); t += 1 / 30; S.held.leben = S.werte.leben; }
    S.eingabe.angriff = false;
    F.tick(1 / 30, 30); S.held.x = m.x; S.held.y = m.y; F.tick(1 / 30, 60);   // Beute fällt, Held geht hin und hebt sie auf
    return { tot: !!m.tot, schaden: vorher.leben - Math.max(0, m.leben), ep: S.held.ep + S.held.level * 100000 - vorher.ep, gold: S.held.gold - vorher.gold, inv: S.held.inventar.length - vorher.inv, zeit: t };
  };
});

await hilfe();
console.log('Neuling');
const n1 = await ev(() => { FUNKEN.geheZu('wiese'); FUNKEN.S.monster.length = 0; return kampf('ratte'); });
pruefe('Neuling besiegt eine Ratte und bekommt EP und Gold', n1.tot && n1.ep > 0 && n1.gold > 0, n1);
pruefe('Meister verweigert die Prüfung vor Level 3', await ev(() => FUNKEN.spiel.pruefungStarten('jaeger') === false && !FUNKEN.S.held.pruefung));
const pr = await ev(() => {
  const F = FUNKEN, S = F.S;
  F.gib({ level: 3 });
  const gestartet = F.spiel.pruefungStarten('jaeger');
  F.geheZu('wiese'); S.monster = S.monster.filter((m) => m.pruefName);
  const elite = S.monster.find((m) => m.pruefName);
  kampf('fledermaus'); kampf('biene'); kampf('ratte');
  return { gestartet, n: S.held.pruefung.n, elite: !!elite, eliteName: elite && elite.name };
});
pruefe('ab Level 3 beginnt die Prüfung', pr.gestartet, pr);
pruefe('Prüfung zählt passende Monster (2 von 3 Siegen)', pr.n === 2, pr);
pruefe('benanntes Prüfungs-Monster steht auf der Wiese', pr.elite && pr.eliteName === 'Nachtflügel', pr);
const pr2 = await ev(() => {
  const F = FUNKEN, S = F.S;
  const e = S.monster.find((m) => m.pruefName); e.x = S.held.x + 1.2; e.y = S.held.y; e.wach = true;
  S.eingabe.angriff = true; for (let i = 0; i < 1200 && !e.tot; i++) { F.tick(1 / 30, 1); S.held.leben = S.werte.leben; } S.eingabe.angriff = false;
  for (let i = 0; i < 4; i++) kampf('fledermaus');
  const fertig = F.spiel.pruefungFertig();
  F.geheZu('stadt'); F.spiel.klasseWerden('jaeger'); F.tick(1 / 60, 2);
  return { fertig, klasse: S.held.klasse, waffe: S.held.waffe.klasse, ruestung: S.held.ruestung.klasse, fern: S.werte.fern };
});
pruefe('Prüfung ist nach 6 Siegen und dem Elite-Monster geschafft', pr2.fertig, pr2);
pruefe('Abschluss macht zur Jägerin/zum Jäger mit Bogen und Rüstung', pr2.klasse === 'jaeger' && pr2.waffe === 'jaeger' && pr2.ruestung === 'jaeger' && pr2.fern, pr2);

console.log('Klassen');
for (const k of ['krieger', 'jaeger', 'magier']) {
  const r = await ev((k) => { FUNKEN.neu({ klasse: k }); FUNKEN.geheZu('wiese'); FUNKEN.S.monster.length = 0; return kampf('schleim', k === 'krieger' ? 1.2 : 3.5); }, k);
  pruefe(k + ' startet und macht Schaden', r.schaden > 0 && r.tot, r);
}
const lv = await ev(() => { FUNKEN.neu({ klasse: 'krieger' }); const a = FUNKEN.stand.werte; FUNKEN.gib({ level: 4 }); const b = FUNKEN.stand.werte; return { a, b, level: FUNKEN.stand.level }; });
pruefe('Level-Aufstieg erhöht den Schaden', lv.level === 4 && lv.b.min > lv.a.min && lv.b.max > lv.a.max, lv);
const drop = await ev(() => { FUNKEN.neu({ klasse: 'krieger' }); FUNKEN.gib({ level: 8 }); FUNKEN.geheZu('wiese'); FUNKEN.S.monster.length = 0; return kampf('ratte', 1.2, 20, { elite: true }); });
pruefe('Elite-Monster gibt EP, Gold und einen Gegenstand', drop.tot && drop.ep > 0 && drop.gold > 0 && drop.inv >= 1, drop);

console.log('Innerer Kompass');
const kp = await ev(() => {
  const F = FUNKEN, S = F.S;
  F.neu({ klasse: 'krieger' }); F.geheZu('wiese'); S.monster.length = 0;
  const vorher = F.stand.werte;
  for (let i = 0; i < 4; i++) { const m = F.spawn('wolf', 0.9 * Math.cos(i * 1.6), 0.9 * Math.sin(i * 1.6), 4); m.wach = true; }
  let wut = false, wSchaden = 0, wMin = 0;
  for (let i = 0; i < 900; i++) { F.tick(1 / 30, 1); S.held.leben = Math.max(S.held.leben, S.werte.leben * 0.5); if (S.werte.kw.zustand === 'wut' && S.werte.kompassSchaden > 0.15) { wut = true; wSchaden = S.werte.kompassSchaden; wMin = S.werte.min; break; } }
  S.monster.length = 0;
  F.geheZu('stadt'); const f = S.karte.objekte.find((o) => o.art === 'feuer' && !o.esse); S.held.x = f.x + 1; S.held.y = f.y; F.tick(1 / 60, 2);
  F.spiel.benutze(); const rastet = S.held.rastet;
  F.tick(1 / 30, 150);
  return { wut, wSchaden, wMin, rastet, e: S.kompass.e, s: S.kompass.s, fMin: S.werte.min, fSchaden: S.werte.kompassSchaden, krit: S.werte.krit, zustand: F.S.werte.kw.zustand, vorher };
});
pruefe('Treffer einstecken führt in die Wut', kp.wut, kp);
pruefe('in der Wut steigt der angezeigte Schaden', kp.wSchaden > 0 && kp.wMin > kp.vorher.min, kp);
pruefe('Rast am Lagerfeuer führt in den Fokus', kp.rastet && kp.zustand === 'fokus' && kp.e < 0 && kp.s > 0, kp);
pruefe('im Fokus ändert sich der angezeigte Schaden wieder', kp.fMin !== kp.wMin && kp.krit > 0.08, kp);

console.log('Schmied');
const sm = await ev(() => {
  const F = FUNKEN, S = F.S; F.neu({ klasse: 'krieger' }); F.gib({ steine: 6, gold: 2000 });
  const a = { plus: S.held.waffe.plus, min: S.werte.min, max: S.werte.max, steine: S.held.steine };
  S.test = 'sicher'; const r1 = F.spiel.aufwerten(S.held.waffe); const r2 = F.spiel.aufwerten(S.held.waffe); S.test = true; F.tick(1 / 60, 1);
  return { a, r1, r2, plus: S.held.waffe.plus, min: S.werte.min, max: S.werte.max, steine: S.held.steine };
});
pruefe('Aufwerten verbraucht Funkensteine', sm.steine === sm.a.steine - 2, sm);
pruefe('Aufwerten erhöht Plus und Schaden', sm.plus === 2 && sm.max > sm.a.max, sm);

console.log('Dungeon');
const dg = await ev(() => {
  const F = FUNKEN, S = F.S; F.neu({ klasse: 'krieger' });
  const r = [];
  for (let i = 0; i < 6; i++) {
    F.geheZu('hoehle', 1); const k = S.karte; const ab = k.objekte.find((o) => o.art === 'treppe' && o.ziel === 'ab');
    r.push(!!ab && F.erreichbar(S.held.x, S.held.y, ab.x, ab.y) && S.monster.filter((m) => !m.puppe).length > 5);
  }
  F.geheZu('hoehle', 2); const boss = S.monster.find((m) => m.boss);
  return { alle: r.every(Boolean), r, boss: !!boss, weg: boss && F.erreichbar(S.held.x, S.held.y, boss.x, boss.y) };
});
pruefe('Koboldhöhle Etage 1: Eingang führt zur Treppe (6 Erzeugungen)', dg.alle, dg);
pruefe('Etage 2 hat den Boss und er ist erreichbar', dg.boss && dg.weg, dg);
const bs = await ev(() => {
  const F = FUNKEN, S = F.S; F.neu({ klasse: 'krieger' }); F.gib({ level: 12 }); S.held.waffe.plus = 6; F.gib({ traenke: 20 });
  F.geheZu('hoehle', 2); const boss = S.monster.find((m) => m.boss);
  S.monster = S.monster.filter((m) => m.boss); S.held.x = boss.x - 1.3; S.held.y = boss.y; boss.schlaeft = false;
  S.eingabe.angriff = true; let t = 0;
  while (t < 120 && !boss.tot) { F.tick(1 / 30, 1); t += 1 / 30; if (S.held.leben < S.werte.leben * 0.4) S.held.leben = S.werte.leben; if (Math.hypot(boss.x - S.held.x, boss.y - S.held.y) > 1.6) { S.held.x = boss.x - 1.3; S.held.y = boss.y; } }
  S.eingabe.angriff = false; F.tick(1 / 30, 30);
  return { tot: !!boss.tot, zeit: Math.round(t), portal: S.karte.objekte.some((o) => o.bild === 'portalStern'), bosse: S.held.bosse };
});
pruefe('Boss Oger Grumm kann besiegt werden, danach öffnet sich ein Tor', bs.tot && bs.portal, bs);
for (const id of ['gruft', 'vulkan']) {
  const r = await ev((id) => { const F = FUNKEN, S = F.S; F.geheZu(id, 1); const ab = S.karte.objekte.find((o) => o.ziel === 'ab'); const a = F.erreichbar(S.held.x, S.held.y, ab.x, ab.y); F.geheZu(id, 3); const b = S.monster.find((m) => m.boss); return a && !!b && F.erreichbar(S.held.x, S.held.y, b.x, b.y); }, id);
  pruefe(id + ': Etagen begehbar, Boss erreichbar', r);
}

console.log('Speichern');
const sp = await ev(() => { const F = FUNKEN; F.neu({ klasse: 'magier', koerper: 'w', haar: 3 }); F.gib({ level: 5, gold: 123, steine: 2 }); F.geheZu('wald'); F.speichern(); return F.stand; });
await laden('&laden');
const sp2 = await ev(() => FUNKEN.stand);
pruefe('Laden stellt Klasse, Level, Gold, Steine und Gebiet wieder her', sp2.klasse === 'magier' && sp2.level === sp.level && sp2.gold === sp.gold && sp2.steine === sp.steine && sp2.gebiet === 'wald', { sp, sp2 });

await hilfe();
console.log('Eigenschaften, Karten, Lernen, Aufgaben');
const ek = await ev(() => {
  const F = FUNKEN, S = F.S, sp = F.spiel; F.neu({ klasse: 'krieger' });
  const vorher = S.werte.min; F.gib({ level: 2 }); const punkte = S.held.punkte;
  for (let i = 0; i < punkte; i++) sp.punktVerteilen('kraft'); F.tick(1 / 60, 1);
  const r = { punkte, kraft: S.werte.att.kraft, schadenHoeher: S.werte.min > vorher };
  F.geheZu('wiese'); S.monster.length = 0; S.kartenMal = 1000; kampf('wolf'); S.kartenMal = 1; r.karte = S.held.kartenBesitz.wolf || 0;
  r.eingesetzt = S.held.ruestung.sel === 0 ? 'keinPlatz' : sp.karteEinsetzen(S.held.ruestung, 'wolf');
  const g = F.gib({ item: { typ: 'waffe', klasse: 'krieger', t: 2, sel: 1 } }); r.platz = sp.karteEinsetzen(g, 'wolf'); r.kartenInWaffe = g.karten.length;
  return r;
});
pruefe('Level-Aufstieg gibt Punkte, Kraft erhöht den Schaden', ek.punkte >= 4 && ek.kraft >= 9 + ek.punkte && ek.schadenHoeher, ek);
pruefe('jedes Monster hat eine Karte; sie fällt und passt in eine seltene Waffe', ek.karte >= 1 && ek.platz === true && ek.kartenInWaffe === 1, ek);
const ln = await ev(() => {
  const F = FUNKEN, S = F.S, sp = F.spiel; F.neu({ klasse: 'neuling' }); F.gib({ level: 3 });
  const r = { vorher: sp.anfPruefen({ level: 3, themen: ['gefuehle'], module: 1 }).ok, mobbingZu: sp.lernStand('mobbing') };
  F.lernen('gefuehle'); F.lernen('mathe1');
  r.nachher = sp.anfPruefen({ level: 3, themen: ['gefuehle'], module: 1 }).ok; r.grenzen = sp.lernStand('grenzen'); r.mathe2 = sp.lernStand('mathe2');
  F.geheZu('wald'); const tor = S.karte.objekte.find((o) => o.nach === 'spiegel'); S.held.x = tor.x; S.held.y = tor.y; F.tick(1 / 30, 20); r.gesperrt = S.gebiet === 'wald';
  F.lernen('grenzen'); F.lernen('mobbing'); F.geheZu('wald'); S.held.x = tor.x - 3 * Math.sign(tor.x - S.karte.b / 2); F.tick(1 / 30, 5); S.held.x = tor.x; S.held.y = tor.y; F.tick(1 / 30, 40); r.offen = S.gebiet;
  r.boss = (() => { F.geheZu('spiegel', 2); const b = S.monster.find((m) => m.boss); return b && b.id; })();
  return r;
});
pruefe('Lern-Schranke: Klasse braucht Thema und Modul', !ln.vorher && ln.nachher, ln);
pruefe('Lernpfad: Voraussetzungen öffnen neue Themen', ln.mobbingZu === 'zu' && ln.grenzen === 'offen' && ln.mathe2 === 'offen', ln);
pruefe('Spiegelgang ist erst nach dem Thema Mobbing begehbar, mit eigenem Boss', ln.gesperrt && ln.offen === 'spiegel' && ln.boss === 'nachtmahr', ln);
const qu = await ev(() => {
  const F = FUNKEN, S = F.S, sp = F.spiel; F.neu({ klasse: 'jaeger' }); F.gib({ level: 6 });
  sp.questAnnehmen('woelfe'); F.geheZu('wiese'); S.monster.length = 0;
  for (let i = 0; i < 6; i++) kampf('wolf', 3);
  const fertig = sp.questFertig('woelfe'), gold = S.held.gold; sp.questAbgeben('woelfe');
  return { fertig, mehrGold: S.held.gold > gold, erledigt: !!S.held.questsFertig.woelfe };
});
pruefe('Aufgabe „Wolfsrudel“ zählt Siege und gibt Belohnung', qu.fertig && qu.mehrGold && qu.erledigt, qu);
const tod = await ev(() => { const F = FUNKEN, S = F.S; F.neu({ klasse: 'krieger' }); F.gib({ ep: 20 }); const ep = S.held.ep; F.geheZu('wiese'); S.held.leben = 1; const m = F.spawn('wolf', 1, 0, 4); m.wach = true; for (let i = 0; i < 300 && !S.held.tot; i++) F.tick(1 / 30, 1); F.tick(1 / 30, 120); return { ep, nach: S.held.ep, level: S.held.level, gebiet: S.gebiet }; });
pruefe('Niederlage kostet etwas EP, kein Level, zurück zur Akademie', tod.nach < tod.ep && tod.level === 1 && tod.gebiet === 'stadt', tod);

// alles einmal zeichnen (Fehler beim Zeichnen fallen hier auf)
await ev(() => { for (const id of ['stadt', 'wiese', 'wald', 'hoehle', 'gruft', 'vulkan']) { FUNKEN.geheZu(id); FUNKEN.tick(1 / 60, 30); } });
pruefe('keine Fehler in der Konsole', fehler.length === 0, fehler.slice(0, 5));

console.log('Handy 844×390 mit Berührung');
const hctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const hp = await hctx.newPage(); const hf = [];
hp.on('pageerror', (e) => hf.push(e.message));
await hp.goto('file://' + DATEI + '?test&klasse=krieger'); await hp.waitForFunction(() => window.FUNKEN && window.FUNKEN.S.held, null, { timeout: 30000 });
const tippe = async (sel) => { const b = await hp.$(sel); const r = await b.boundingBox(); await hp.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); return r; };
const angriff = await tippe('.fr-angriff');
pruefe('Handy: Angriffsknopf ist groß und im Bild', angriff.width >= 70 && angriff.x + angriff.width <= 844 && angriff.y + angriff.height <= 390, angriff);
const knopfe = await hp.$$eval('.fr-k, .fr-menue button', (l) => l.filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.right), Math.round(r.bottom)]; }));
pruefe('Handy: alle Knöpfe mindestens 44 px und im Bild', knopfe.every(([w, h, r, b]) => w >= 44 && h >= 44 && r <= 844 && b <= 390), knopfe);
for (const fenster of ['tasche', 'buch', 'lernbuch']) {
  await hp.evaluate((f) => FUNKEN.ui.oeffne(f), fenster); await hp.waitForTimeout(150);
  const r = await hp.$eval('.fr-panel', (p) => { const b = p.getBoundingClientRect(); const z = p.querySelector('.fr-zu').getBoundingClientRect(); return { b: [b.left, b.top, b.right, b.bottom].map(Math.round), zu: [z.right, z.bottom].map(Math.round) }; });
  pruefe('Handy: Fenster „' + fenster + '“ passt ins Bild, Schließen erreichbar', r.b[0] >= 0 && r.b[1] >= 0 && r.b[2] <= 844 && r.b[3] <= 390 && r.zu[0] <= 844 && r.zu[1] <= 390, r);
  await tippe('.fr-zu');
}
const zoom = await hp.evaluate(() => FUNKEN.renderer.Z);
pruefe('Handy: etwa 14–18 Kacheln breit', 844 / zoom >= 13 && 844 / zoom <= 19, { kacheln: 844 / zoom });
pruefe('Handy: keine Fehler', hf.length === 0, hf);
await hctx.close();
await browser.close();
console.log('\n' + ok + ' bestanden, ' + nein + ' nicht bestanden');
process.exit(nein ? 1 : 0);
