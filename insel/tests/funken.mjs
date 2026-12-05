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
    S.monster = S.monster.filter((x) => x.puppe || x.pruefName); if (!F.freierPlatz.ok) F.freierPlatz(3);
    const m = F.spawn(id, dx == null ? 1.2 : dx, 0, null, opts); m.wach = true;
    const vorher = { ep: S.held.ep + S.held.level * 100000, gold: S.held.gold, leben: m.leben, inv: S.held.inventar.length };
    S.eingabe.angriff = true;
    let t = 0;
    while (t < (sek || 20) && !m.tot) { F.tick(1 / 30, 1); t += 1 / 30; S.held.leben = S.werte.leben; S.spawnUhr = 0; }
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
  while (t < 120 && !boss.tot) { F.tick(1 / 30, 1); t += 1 / 30; if (S.held.leben < S.werte.leben * 0.7) S.held.leben = S.werte.leben; if (Math.hypot(boss.x - S.held.x, boss.y - S.held.y) > 1.6) { S.held.x = boss.x - 1.3; S.held.y = boss.y; } }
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
  F.geheZu('muehle'); const tor = S.karte.objekte.find((o) => o.nach === 'spiegel'); S.held.x = tor.x; S.held.y = tor.y; F.tick(1 / 30, 20); r.gesperrt = S.gebiet === 'muehle';
  F.lernen('grenzen'); F.lernen('mobbing'); F.geheZu('muehle'); S.held.x = tor.x - 3 * Math.sign(tor.x - S.karte.b / 2); F.tick(1 / 30, 5); S.held.x = tor.x; S.held.y = tor.y; F.tick(1 / 30, 40); r.offen = S.gebiet;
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

console.log('Etappe A: Akademie, Klassen-Akademien, Dungeons, Welt');
const ak = await ev(() => {
  const F = FUNKEN, S = F.S; F.neu({ klasse: 'neuling' }); const r = {};
  const tor = (nach) => S.karte.objekte.find((o) => o.art === 'tor' && o.nach === nach);
  const geh = (nach) => { const t = tor(nach); if (!t) return 'kein Tor'; S.held.x = t.x; S.held.y = t.y; S.torSperre = false; F.tick(1 / 30, 30); return S.gebiet; };
  F.geheZu('stadt'); r.meisterImHof = S.karte.objekte.filter((o) => o.rolle === 'meister').length;
  const h0 = tor('halle'); r.halleErreichbar = F.erreichbar(S.karte.start.x, S.karte.start.y, h0.x, h0.y + 1);
  r.inHalle = geh('halle');
  r.raeume = {};
  for (const id of ['bibliothek', 'unterricht1', 'rektorat', 'unterricht2', 'speisesaal']) {
    F.geheZu('halle'); const t = tor(id); const ok = F.erreichbar(S.karte.start.x, S.karte.start.y, t.x, t.y + 0.9);
    const da = geh(id); const raus = tor('halle'); const zurueck = raus && F.erreichbar(S.held.x, S.held.y, raus.x, raus.y - 0.6);
    r.raeume[id] = ok && da === id && zurueck;
  }
  F.geheZu('stadt'); r.schlafsaal = geh('schlafsaal') === 'schlafsaal' && S.karte.objekte.some((o) => o.art === 'bett');
  F.geheZu('unterricht1'); r.lehrer = S.karte.objekte.some((o) => o.rolle === 'lehrer' && o.fach === 'themen');
  F.geheZu('stadt'); r.leute = S.tiere.filter((t) => t.schueler).length;
  F.geheZu('speisesaal'); r.sitzen = S.tiere.filter((t) => t.sitzt).length;
  r.akademien = {};
  for (const [von, id, kl] of [['stadt', 'klingenhalle', 'krieger'], ['stadt', 'zauberturm', 'magier'], ['wiese', 'bogenhof', 'jaeger']]) {
    F.geheZu(von); const da = geh(id); const m = S.karte.objekte.find((o) => o.rolle === 'meister' && o.klasse === kl);
    const ueben = S.tiere.filter((t) => t.uebt && t.klasse === kl).length, puppen = S.monster.filter((x) => x.puppe).length;
    r.akademien[id] = { da: da === id, meister: !!m, ueben, puppen, weg: m && F.erreichbar(S.karte.start.x, S.karte.start.y, m.x, m.y + 1) };
  }
  // Aufnahmeprüfung in der Klingenhalle: Neuling mit Level 3 leiht das Schwert auf dem Platz, startet beim Meister
  F.gib({ level: 3 }); F.geheZu('klingenhalle'); const pl = S.karte.objekte.find((o) => o.art === 'platz'); S.held.x = (pl.x0 + pl.x1) / 2; S.held.y = (pl.y0 + pl.y1) / 2; F.tick(1 / 30, 2);
  r.leihe = S.held.leihKlasse; r.pruefung = F.spiel.pruefungStarten('krieger') && S.held.pruefung.klasse === 'krieger';
  return r;
});
pruefe('Akademie: keine Klassen-Meister mehr im Hof (eigene Akademien)', ak.meisterImHof === 0, ak);
pruefe('Akademie: Große Halle über die Tür erreichbar', ak.halleErreichbar && ak.inHalle === 'halle', ak);
for (const id in ak.raeume) pruefe('Innenraum „' + id + '“ über die Tür der Halle erreichbar, Ausgang erreichbar', ak.raeume[id], ak.raeume);
pruefe('Schlafsaal über eigene Tür im Hof, mit Betten', ak.schlafsaal, ak);
pruefe('Unterrichtsraum hat eine Lehrkraft für Lektionen', ak.lehrer, ak);
pruefe('Akademie lebt: Schüler laufen im Hof, sitzen im Speisesaal', ak.leute >= 8 && ak.sitzen >= 8, ak);
for (const id in ak.akademien) { const a = ak.akademien[id]; pruefe('Klassen-Akademie „' + id + '“ erreichbar, mit Meister, Übenden und Puppen', a.da && a.meister && a.weg && a.ueben >= 2 && a.puppen >= 2, a); }
pruefe('Aufnahmeprüfung in der Klingenhalle: Waffe leihen und Prüfung starten', ak.leihe === 'krieger' && ak.pruefung, ak);

const dg2 = await ev(() => {
  const F = FUNKEN, S = F.S; F.neu({ klasse: 'krieger' }); F.gib({ level: 6 }); const r = {};
  F.geheZu('hoehle', 1); const k = S.karte; let boden = 0; for (let i = 0; i < k.b * k.h; i++) if (k.typ[i] === 1) boden++;
  r.flaeche = k.b * k.h; r.boden = boden; r.raeume = k.raeume.length; r.vorlagen = Array.from(new Set(k.raeume.map((x) => x.art))).sort();
  r.lpc = !!(k.lpc && k.lpc.vollBoden);
  const hh = k.hinterhalte[0]; S.monster = S.monster.filter((m) => false);
  S.held.x = (hh.x0 + hh.x1) / 2; S.held.y = (hh.y0 + hh.y1) / 2; F.tick(1 / 30, 3);
  r.zu = hh.zustand === 'kampf' && hh.gitter.length > 0 && hh.gitter.every((p) => k.fest[p.y * k.b + p.x] === 1);
  for (let w = 0; w < 3; w++) { for (const m of S.monster) if (!m.tot) F.spiel.schadeMonster(m, 1e6, false, m.x, m.y); F.tick(1 / 30, 20); }
  r.offen = hh.zustand === 'fertig' && hh.gitter.every((p) => k.fest[p.y * k.b + p.x] === 0);
  const hb = k.hebel[0]; r.hebelZu = hb.gitter.every((p) => k.fest[p.y * k.b + p.x] === 1);
  const ho = k.objekte.find((o) => o.art === 'hebel'); S.held.x = ho.x; S.held.y = ho.y + 1; F.tick(1 / 30, 2); F.spiel.benutze(); r.hebelAuf = hb.gitter.every((p) => k.fest[p.y * k.b + p.x] === 0);
  const ri = k.objekte.find((o) => o.art === 'riss'); if (ri) { S.held.x = ri.x - 1.2; S.held.y = ri.y; F.tick(1 / 30, 2); F.spiel.benutze(); r.riss = k.fest[Math.floor(ri.y) * k.b + Math.floor(ri.x)] === 0; } else r.riss = 'kein';
  return r;
});
pruefe('Dungeon-Etage etwa 3× größer als im Prototyp (54×44)', dg2.flaeche >= 3 * 54 * 44 && dg2.boden > 1500, dg2);
pruefe('Dungeon hat Raum-Vorlagen (Eingang, Schatz, Schlucht, Schrein, Hinterhalt, Hebel …) und LPC-Boden', dg2.lpc && ['eingang', 'hebel', 'hinterhalt', 'schatz', 'schlucht', 'schrein'].every((a) => dg2.vorlagen.indexOf(a) >= 0) && dg2.raeume >= 15, dg2);
pruefe('Hinterhalt: Gitter schließen beim Betreten und öffnen nach allen Wellen', dg2.zu && dg2.offen, dg2);
pruefe('Hebel öffnet das Gitter zum Zielraum, rissige Wand lässt sich einschlagen', dg2.hebelZu && dg2.hebelAuf && dg2.riss !== false, dg2);

const sk = await ev(() => {
  const F = FUNKEN, S = F.S, f = F.fert; F.neu({ klasse: 'krieger' }); F.gib({ level: 12 }); const r = { sp: S.held.sp, start: S.held.fert.wirbel };
  F.geheZu('wiese'); S.monster.length = 0; F.freierPlatz(4);
  const messe = () => { let sum = 0; for (let i = 0; i < 12; i++) { const m = F.spawn('oger', 1.0, 0, 8); m.wach = true; m.d = Object.assign({}, m.d, { objekt: false }); const v = m.leben; S.held.skillCd = {}; F.kompass(0, 0); S.held.schutz = 99; f.nutzeFaehigkeit('wirbel'); F.tick(1 / 60, 30); sum += v - m.leben; S.monster.length = 0; } return sum; };
  F.S.werte.krit = 0; const s1 = messe();
  while (S.held.fert.wirbel < 4 && f.fertLernen('wirbel')); r.stufe = S.held.fert.wirbel; const s4 = messe();
  r.s1 = s1; r.s4 = s4;
  const vor = S.werte.basisMin; r.gelernt = f.fertLernen('klingenkunst'); F.tick(1 / 60, 1); r.passiv = S.werte.basisMin > vor * 1.03;
  return r;
});
pruefe('Fertigkeitspunkte: 1 je Level ab der Klasse, Start-Fertigkeit gratis', sk.sp === 10 && sk.start === 1, sk);
pruefe('Höhere Fertigkeitsstufe macht mehr Schaden, dauerhafte Fertigkeit hebt den Schaden', sk.stufe === 4 && sk.s4 > sk.s1 * 1.15 && sk.passiv, sk);

const ausr = await ev(() => {
  const F = FUNKEN, S = F.S, sp = F.spiel; F.neu({ klasse: 'krieger' }); F.gib({ level: 20 }); const r = {};
  const fp = () => JSON.stringify([S.werte.leben, S.werte.ruestung, S.werte.krit, S.werte.tempo, S.werte.ausweichen, S.werte.block, S.werte.min, S.werte.kritMal]);
  for (const typ of ['nebenhand', 'kopf', 'umhang', 'schuhe', 'ring', 'amulett']) { S.held[typ] = null; F.tick(1 / 60, 1); const a = fp(); const g = F.gib({ item: { typ, t: 3, sel: 1 } }); sp.anlegen(g); F.tick(1 / 60, 1); r[typ] = S.held[typ] === g && fp() !== a; }
  for (const n of ['kopf', 'umhang']) S.held[n] = null; F.tick(1 / 60, 1);
  const g1 = F.gib({ item: { typ: 'kopf', t: 2, sel: 1, set: 'wiesenwacht' } }), g2 = F.gib({ item: { typ: 'umhang', t: 2, sel: 1, set: 'wiesenwacht' } });
  sp.anlegen(g1); sp.anlegen(g2); F.tick(1 / 60, 1); const mitSet = S.werte.leben; g1.set = null; F.tick(1 / 60, 1); r.setBonus = mitSet - S.werte.leben;
  return r;
});
for (const typ of ['nebenhand', 'kopf', 'umhang', 'schuhe', 'ring', 'amulett']) pruefe('Ausrüstungsplatz „' + typ + '“ verändert die Werte', ausr[typ], ausr);
pruefe('Set-Bonus (2 Teile Wiesenwacht: +40 Leben)', ausr.setBonus === 40, ausr);

const bo = await ev(() => {
  const F = FUNKEN, S = F.S, B = F.boss; F.neu({ klasse: 'krieger' }); F.gib({ level: 10 }); const r = {};
  F.geheZu('hoehle', 2); const m = S.monster.find((x) => x.boss); S.monster = [m]; m.schlaeft = false; m.wach = true; S.held.x = m.x - 2.5; S.held.y = m.y;
  F.tick(1 / 30, 2); r.p0 = m.phaseNr; m.leben = m.max * 0.6; F.tick(1 / 30, 3); r.p1 = m.phaseNr; r.helfer = S.monster.filter((x) => x.helfer).length; m.leben = m.max * 0.35; F.tick(1 / 30, 3); r.p2 = m.phaseNr;
  S.monster = []; B.WARN.length = 0; S.held.leben = S.werte.leben; S.held.schutz = 0; const l0 = S.held.leben;
  B.warnung({ form: 'kreis', x: S.held.x + 4, y: S.held.y, r: 1.5, dauer: 0.2, schaden: 80 }); F.tick(1 / 30, 12); r.aussen = l0 - S.held.leben;
  S.held.leben = S.werte.leben; S.held.schutz = 0; const l1 = S.held.leben;
  let treffer = 0; for (let i = 0; i < 6 && !treffer; i++) { B.warnung({ form: 'linie', x: S.held.x - 3, y: S.held.y, w: 0, laenge: 6, breite: 1.4, dauer: 0.2, schaden: 80 }); F.tick(1 / 30, 12); treffer = l1 - S.held.leben; }
  r.innen = treffer;
  // Lich: Schild-Phase mit Kristallen
  F.geheZu('gruft', 3); const l = S.monster.find((x) => x.boss); S.monster = [l]; l.schlaeft = false; l.wach = true; S.held.x = l.x - 3; S.held.y = l.y; F.tick(1 / 30, 2); l.leben = l.max * 0.6; F.tick(1 / 30, 3);
  r.schild = l.unverwundbar && S.monster.filter((x) => x.id === 'kristall').length === 3; const v = l.leben; F.spiel.schadeMonster(l, 500, false, l.x, l.y); r.geschuetzt = l.leben === v;
  for (const x of S.monster) if (x.id === 'kristall') F.spiel.schadeMonster(x, 1e6, false, x.x, x.y); F.tick(1 / 30, 3); r.schildWeg = !l.unverwundbar;
  return r;
});
pruefe('Boss-Phasen wechseln nach Leben (Oger: 0 → 1 → 2, Helfer kommen)', bo.p0 === 0 && bo.p1 === 1 && bo.p2 === 2 && bo.helfer >= 1, bo);
pruefe('Angekündigter Angriff trifft nur in seiner Fläche', bo.aussen === 0 && bo.innen > 0, bo);
pruefe('Schild-Phase: Lich unverwundbar, bis die Kristalle zerstört sind', bo.schild && bo.geschuetzt && bo.schildWeg, bo);

const welt = await ev(() => {
  const F = FUNKEN, S = F.S; F.neu({ klasse: 'krieger' }); F.gib({ level: 10, gold: 500 }); const r = {};
  // Ränder aller Karten der Region 1 und 2: jeder Ausgang führt zur Zielkarte, Ausgänge untereinander erreichbar
  const fehler = [];
  for (const id of Object.keys(F.GEBIETE)) {
    const g = F.GEBIETE[id]; if (g.art !== 'feld' && g.art !== 'lager') continue;
    F.geheZu(id); const tore = S.karte.objekte.filter((o) => o.art === 'tor');
    for (let i = 1; i < tore.length; i++) { const a = tore[0], b = tore[i]; const pa = S.karte.ankunft[a.nach], pb = S.karte.ankunft[b.nach]; if (!pa || !pb || !F.erreichbar(pa.x, pa.y, pb.x, pb.y)) fehler.push(id + ':' + a.nach + '→' + b.nach); }
    for (const t of tore.filter((o) => o.rand)) { F.geheZu(id); S.held.x = t.x; S.held.y = t.y; S.torSperre = false; F.tick(1 / 30, 30); if (S.gebiet !== t.nach) fehler.push(id + '→' + t.nach + ' = ' + S.gebiet); }
  }
  r.fehler = fehler;
  F.ui.oeffne('weltkarte'); r.karte = !!document.querySelector('.fr-wkarte') && document.querySelectorAll('.fr-wort').length >= 10; F.ui.schliesse();
  S.held.besucht.moosheim = true; F.geheZu('wiese'); const g0 = S.held.gold; r.reise = F.reise.reisen('moosheim'); F.tick(1 / 30, 30); r.reiseOrt = S.gebiet; r.kosten = g0 - S.held.gold;
  return r;
});
pruefe('Alle Ränder der Region 1 und 2 führen zur richtigen Karte, Ausgänge untereinander erreichbar', welt.fehler.length === 0, welt.fehler.slice(0, 6));
pruefe('Weltkarte zeigt die Karten', welt.karte, welt);
pruefe('Reisen zu einem besuchten Lager kostet Gold', welt.reise && welt.reiseOrt === 'moosheim' && welt.kosten > 0, welt);

const wb = await ev(() => {
  const F = FUNKEN, S = F.S; F.neu({ klasse: 'krieger' }); F.gib({ level: 10 }); F.geheZu('muehle');
  const st = F.boss.weltbossStand(S.held); const r = { vorher: S.monster.some((m) => m.weltboss) };
  F.spielzeit(st.naechste - 60); F.tick(1 / 30, 5); r.angekuendigt = st.angekuendigt;
  F.spielzeit(st.naechste - 0.05); F.tick(1 / 30, 10); r.da = S.monster.some((m) => m.weltboss && !m.tot); r.minuten = Math.round((st.aktivBis - st.naechste) / 60);
  return r;
});
pruefe('Weltboss wird angekündigt und erscheint pünktlich auf dem Mühlhügel', !wb.vorher && wb.angekuendigt && wb.da, wb);

const alt = await ev(() => {
  const F = FUNKEN, S = F.S;
  const d = { v: 1, zeit: Date.now(), gebiet: 'wald', von: null, x: 10, y: 10, kompass: { e: 0.1, s: 0.2, muede: 0 }, held: { klasse: 'jaeger', koerper: 'w', haar: 3, haut: 'braun', level: 9, ep: 100, gold: 321, steine: 4, traenke: 2, essen: { apfel: 1 }, inventar: [], waffe: { id: 5, typ: 'waffe', klasse: 'jaeger', t: 3, sel: 1, plus: 2, karten: [], zug: null, att: { geschick: 3 }, lv: 4 }, ruestung: { id: 6, typ: 'ruestung', klasse: 'jaeger', t: 2, sel: 0, plus: 0, karten: [], zug: null, att: {}, lv: 3 }, kartenBesitz: {}, buch: { besiegt: { ratte: 3 }, karten: {} }, pruefung: null, bosse: {}, schmiedGeschenk: true, att: { kraft: 5, gewandtheit: 8, ausdauer: 5, geist: 5, geschick: 12, glueck: 5 }, punkte: 0, stufe: 1, gelernt: { themen: { gefuehle: true }, module: { mathe1: true } }, quests: {}, questsFertig: {} } };
  F.spiel.ladeStand(d); F.tick(1 / 60, 5);
  const h = S.held; return { gebiet: S.gebiet, level: h.level, gold: h.gold, sp: h.sp, fert: h.fert, leiste: h.leiste, neben: !!h.nebenhand, kopf: h.kopf, besucht: !!h.besucht.wald };
});
pruefe('Alter Stand (Prototyp) lädt: Werte bleiben, Fertigkeiten und neue Plätze werden ergänzt', alt.gebiet === 'wald' && alt.level === 9 && alt.gold === 321 && alt.sp === 7 && alt.fert.dreifach === 1 && alt.leiste[0] === 'dreifach' && alt.neben && alt.kopf === null, alt);
const vb = await ev(() => !!document.querySelector('.fr-vollbild') || !!document.querySelector('[data-m="vollbild"]'));
pruefe('Vollbild-Knopf ist da (wo der Browser Vollbild kann)', vb);

// alles einmal zeichnen (Fehler beim Zeichnen fallen hier auf)
await ev(() => { for (const id of Object.keys(FUNKEN.GEBIETE)) { FUNKEN.geheZu(id); FUNKEN.tick(1 / 60, 20); } });
pruefe('keine Fehler in der Konsole', fehler.length === 0, fehler.slice(0, 5));

console.log('Handy 844×390 mit Berührung');
const hctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const hp = await hctx.newPage(); const hf = [];
hp.on('pageerror', (e) => hf.push(e.message));
await hp.goto('file://' + DATEI + '?test&klasse=krieger'); await hp.waitForFunction(() => window.FUNKEN && window.FUNKEN.S.held, null, { timeout: 30000 });
const kleinsteSchrift = (wurzel) => { let px = 99, wo = ''; for (const e of document.querySelectorAll(wurzel + ' *')) { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const hatText = Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()); if (!hatText) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < px) { px = f; wo = e.className + ': ' + e.textContent.trim().slice(0, 30); } } return { px, wo }; };
const hudKlein = async () => hp.evaluate(kleinsteSchrift, '.fr-hud');
const tippe = async (sel) => { const b = await hp.$(sel); const r = await b.boundingBox(); await hp.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); return r; };
const angriff = await tippe('.fr-angriff');
pruefe('Handy: Angriffsknopf ist groß und im Bild', angriff.width >= 70 && angriff.x + angriff.width <= 844 && angriff.y + angriff.height <= 390, angriff);
const knopfe = await hp.$$eval('.fr-k, .fr-menue button', (l) => l.filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.right), Math.round(r.bottom)]; }));
pruefe('Handy: alle Knöpfe mindestens 44 px und im Bild', knopfe.every(([w, h, r, b]) => w >= 44 && h >= 44 && r <= 844 && b <= 390), knopfe);
for (const fenster of ['tasche', 'buch', 'lernbuch', 'fertigkeiten', 'weltkarte', 'aufgaben', 'mehr']) {
  await hp.evaluate((f) => FUNKEN.ui.oeffne(f), fenster); await hp.waitForTimeout(150);
  const r = await hp.$eval('.fr-panel', (p) => { const b = p.getBoundingClientRect(); const z = p.querySelector('.fr-zu').getBoundingClientRect(); return { b: [b.left, b.top, b.right, b.bottom].map(Math.round), zu: [z.right, z.bottom].map(Math.round) }; });
  pruefe('Handy: Fenster „' + fenster + '“ passt ins Bild, Schließen erreichbar', r.b[0] >= 0 && r.b[1] >= 0 && r.b[2] <= 844 && r.b[3] <= 390 && r.zu[0] <= 844 && r.zu[1] <= 390, r);
  const klein = await hp.evaluate(kleinsteSchrift, '.fr-panel-huelle');
  pruefe('Handy: Text im Fenster „' + fenster + '“ mindestens 14 px', klein.px >= 14, klein);
  await tippe('.fr-zu');
}
const hk = await hudKlein(); pruefe('Handy: Text in der Anzeige mindestens 14 px', hk.px >= 14, hk);
const zoom = await hp.evaluate(() => FUNKEN.renderer.Z);
pruefe('Handy: etwa 14–18 Kacheln breit', 844 / zoom >= 13 && 844 / zoom <= 19, { kacheln: 844 / zoom });
pruefe('Handy: keine Fehler', hf.length === 0, hf);
await hctx.close();
console.log('Handy 667×375');
const kctx6 = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const kp6 = await kctx6.newPage(); const kf6 = []; kp6.on('pageerror', (e) => kf6.push(e.message));
await kp6.goto('file://' + DATEI + '?test&klasse=magier'); await kp6.waitForFunction(() => window.FUNKEN && window.FUNKEN.S.held, null, { timeout: 30000 });
const kk6 = await kp6.$$eval('.fr-k, .fr-menue button', (l) => l.filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.right), Math.round(r.bottom), Math.round(r.left), Math.round(r.top)]; }));
pruefe('667×375: alle Knöpfe mindestens 44 px und im Bild', kk6.every(([w, h, r, b, l, t]) => w >= 44 && h >= 44 && r <= 667 && b <= 375 && l >= 0 && t >= 0), kk6);
for (const fenster of ['tasche', 'fertigkeiten', 'weltkarte']) { await kp6.evaluate((f) => FUNKEN.ui.oeffne(f), fenster); await kp6.waitForTimeout(100); const r = await kp6.$eval('.fr-panel', (p) => { const b = p.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }); pruefe('667×375: Fenster „' + fenster + '“ passt ins Bild', r[0] >= 0 && r[1] >= 0 && r[2] <= 667 && r[3] <= 375, r); await kp6.evaluate(() => FUNKEN.ui.schliesse()); }
pruefe('667×375: keine Fehler', kf6.length === 0, kf6);
await kctx6.close();
await browser.close();
console.log('\n' + ok + ' bestanden, ' + nein + ' nicht bestanden');
process.exit(nein ? 1 : 0);
