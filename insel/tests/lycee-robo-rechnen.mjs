import { LAGER, probe, groesse, folge } from '../src/lycee/robo-rechnen.js';
const p = (t) => { const o = []; let in_ = null; for (const c of t.replace(/ /g, '')) { if (/\d/.test(c)) in_ = { n: +c, b: [] }; else if (c === '[') continue; else if (c === ']') { o.push(in_); in_ = null; } else (in_ ? in_.b : o).push(c); } return o; };
export const LOESUNG = { erste: 'vvgvvg', ecke: 'vvgrvvlvg', gang: '5[v]g5[v]g', treppe: 'g4[vrvl]g', doppelt: '2[vgvvg]', rueck: '2[vvvgrr]', runde: '4[vvvgr]', zickzack: '4[vvrvlg]', gross: '4[vvgvvgr]', nischen: '3[vgvrvgrrvr]' };
let rot = 0; for (const l of LAGER) { const q = p(LOESUNG[l.id]), e = probe(l, q), n = groesse(q); const ok = e === 'ja' && n === l.ziel && n <= l.max && new Set(l.karte.map((z) => z.length)).size === 1; if (!ok) rot++;
  // mit weniger Bausteinen ohne Schleife? (kürzeste Folge = Breitensuche)
  const start = JSON.stringify([]); let tiefe = 0, schicht = [''], gesehen = new Set(), best = 0; while (!best && tiefe < 40 && schicht.length) { const neu = []; for (const s of schicht) for (const c of 'vlrg') { const t = s + c, r = probe(l, [...t]); if (r === 'ja') { best = t.length; break; } if (r !== 'offen') continue; const k = zustand(l, t); if (gesehen.has(k)) continue; gesehen.add(k); neu.push(t); } tiefe++; schicht = neu; }
  console.log((ok ? '✓ ' : '✗ ') + l.id, e, n + '/' + l.ziel, 'kürzester Weg ohne Schleife: ' + best + ' Schritte, erlaubt ' + l.max); }
import { lauf } from '../src/lycee/robo-rechnen.js'; function zustand(l, t) { const r = lauf(l); for (const c of t) r.tu(c); return JSON.stringify([r.R, r.pakete, r.ziele]); }
process.exit(rot ? 1 : 0);
