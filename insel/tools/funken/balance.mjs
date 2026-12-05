// Funkenreich: Balance-Simulation (Etappe A). Bots spielen Begegnungen auf echten Karten: „unvorsichtig“ (kein Ausweichen,
// Trank erst unter 20 %) und „vorsichtig“ (weicht Ausholen und Ansturm aus, Trank unter 45 %, rastet unter 60 %).
// Aufruf (nach node build-funken.mjs): node tools/funken/balance.mjs
// Balance-Simulation mit Begegnungen: Rudel nach den Daten der Karte, Bot kämpft (unvorsichtig / vorsichtig).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 600 } });
await p.goto('file://' + new URL('../../dist/funken.html', import.meta.url).pathname + '?test'); await p.waitForFunction(() => window.FUNKEN && FUNKEN.S.held);
const erg = await p.evaluate(([faelle]) => {
  const F = FUNKEN, S = F.S, E = S.eingabe; F.pause(true);
  const kampfBot = (vorsichtig) => {
    let t = 0;
    while (t < 60) {
      const h = S.held; if (h.tot) return 'tot';
      const mon = S.monster.filter((m) => !m.tot && !m.puppe); if (!mon.length) return 'ok';
      t += 1 / 30; E.mx = 0; E.my = 0; E.angriff = false;
      const W = S.werte, anteil = h.leben / W.leben;
      let ziel = null, bd = 1e9; for (const m of mon) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < bd) { bd = d; ziel = m; } }
      if (vorsichtig) {
        if (anteil < 0.45 && h.traenke > 0 && h.trankCd <= 0) E.trank = 1;
        const gefahr = mon.find((m) => (m.zustand === 'ausholen' && m.t < 0.22 && Math.hypot(m.x - h.x, m.y - h.y) < 2.4) || (m.zustand === 'anlauf' && m.t < 0.35 && Math.hypot(m.x - h.x, m.y - h.y) < 6));
        if (gefahr && h.ausweichCd <= 0) { const a = Math.atan2(h.y - gefahr.y, h.x - gefahr.x) + (gefahr.zustand === 'anlauf' ? 1.57 : 0); E.mx = Math.cos(a); E.my = Math.sin(a); E.ausweichen = 1; F.tick(1 / 30, 1); continue; }
        for (let i = 0; i < 4; i++) if (h.leiste && h.leiste[i] && !(h.skillCd[h.leiste[i]] > 0) && bd < 3.5) { E['f' + (i + 1)] = 1; break; }
      } else if (anteil < 0.2 && h.traenke > 0 && h.trankCd <= 0) E.trank = 1;
      const reich = W.fern ? W.reichweite * 0.75 : W.reichweite + 0.25;
      if (bd > reich) { E.mx = (ziel.x - h.x) / bd; E.my = (ziel.y - h.y) / bd; }
      else { E.angriff = true; if (vorsichtig && W.fern && bd < 2.2) { E.mx = (h.x - ziel.x) / bd; E.my = (h.y - ziel.y) / bd; } }
      F.tick(1 / 30, 1);
    }
    return 'zeit';
  };
  const out = [];
  for (const [art, gebiet, n, klasse, level, plus] of faelle) {
    F.neu({ klasse }); if (level > 1) F.gib({ level }); S.held.waffe.plus = plus || 0;
    while (S.held.punkte > 0) F.spiel.punktVerteilen(klasse === 'jaeger' ? 'geschick' : klasse === 'magier' ? 'geist' : S.held.punkte % 3 ? 'kraft' : 'ausdauer');
    F.geheZu(gebiet); const g = F.GEBIETE[gebiet]; let tode = 0, siege = 0, trankVerbraucht = 0, rasten = 0;
    for (let i = 0; i < n; i++) {
      const h = S.held;
      if (h.tot) { tode++; h.tot = 0; h.leben = S.werte.leben; F.geheZu(gebiet); }
      if (art === 'vorsichtig' && h.leben < S.werte.leben * 0.6) { h.leben = S.werte.leben; rasten++; }
      if (h.leben < S.werte.leben * 0.15 && art !== 'vorsichtig') { h.leben = S.werte.leben * 0.5; } // auch Unvorsichtige erholen sich ein wenig
      S.monster = []; S.spawnUhr = -1e9; F.freierPlatz(4);
      const liste = g.monster.filter(([m]) => F.MONSTER[m].l <= g.stufe[1]);
      const tot = liste.reduce((a, x) => a + x[1], 0); let r = Math.random() * tot, mid = liste[0][0]; for (const [m, w] of liste) { r -= w; if (r <= 0) { mid = m; break; } }
      const fern = F.MONSTER[mid].art === 'fern', anz = fern ? 1 + (Math.random() < 0.5 ? 1 : 0) : 2 + Math.floor(Math.random() * 3);
      const l = Math.max(F.MONSTER[mid].l, g.stufe[0] + Math.floor(Math.random() * (g.stufe[1] - g.stufe[0] + 1)));
      for (let k = 0; k < anz; k++) { const m = F.spawn(mid, 4 + Math.random() * 2, (Math.random() - 0.5) * 3, l, { elite: Math.random() < 0.06 }); m.wach = true; }
      const vt = S.held.traenke, e = kampfBot(art === 'vorsichtig'); trankVerbraucht += Math.max(0, vt - S.held.traenke);
      if (e === 'ok') siege++; else if (e === 'tot') { tode++; S.held.tot = 0; S.held.leben = S.werte.leben; F.geheZu(gebiet); }
      F.tick(1 / 30, 45);
    }
    out.push({ art, gebiet, klasse, level, endLevel: S.held.level, siege, tode, rasten, trankVerbraucht, traenke: S.held.traenke });
  }
  return out;
}, [[
  ['unvorsichtig', 'wiese', 30, 'neuling', 1], ['vorsichtig', 'wiese', 30, 'neuling', 1],
  ['unvorsichtig', 'wiese', 25, 'krieger', 3], ['vorsichtig', 'wiese', 25, 'krieger', 3],
  ['unvorsichtig', 'wiese', 25, 'jaeger', 3], ['vorsichtig', 'wiese', 25, 'jaeger', 3],
  ['unvorsichtig', 'wieseSued', 25, 'magier', 5], ['vorsichtig', 'wieseSued', 25, 'magier', 5],
  ['unvorsichtig', 'bach', 25, 'krieger', 6, 2], ['vorsichtig', 'bach', 25, 'krieger', 6, 2],
]]);
for (const e of erg) console.log(JSON.stringify(e));
await b.close();
