// „Wohnung übernehmen“: Mängel finden, bevor man unterschreibt. Regeln ohne Grafik.
// Recht (guichet.public.lu, Stand 2025): Kaution höchstens 2 Monatsmieten; mit Kaution ist das „état des lieux“ beim Einzug Pflicht, schriftlich, mit Datum und beiden
// Unterschriften; die Hälfte der Kaution kommt spätestens einen Monat nach der Schlüsselrückgabe zurück; Rauchmelder: einbauen muss ihn, wer vermietet, pflegen, wer mietet.
export const MIETE = 750, KAUTION = MIETE * 2;
// Mangel: raum, text (Protokoll), kosten (Beispiel in €), test: muss man etwas ausprobieren, damit man ihn sieht?
export const MAENGEL = {
  abfluss: { raum: 'bad', text: 'Abfluss tropft in den Schrank', kosten: 140, test: 1 }, spuelung: { raum: 'bad', text: 'Spülung läuft immer weiter', kosten: 120, test: 1 },
  dusche: { raum: 'bad', text: 'Duschschlauch ist undicht', kosten: 60, test: 1 }, fliese: { raum: 'bad', text: 'Fliese ist gesprungen', kosten: 130 },
  lampe: { raum: 'bad', text: 'Licht im Bad geht nicht', kosten: 90, test: 1 }, fenster: { raum: 'schlaf', text: 'Fenster geht nicht auf', kosten: 260, test: 1 },
  rollo: { raum: 'schlaf', text: 'Rollladen hängt schief', kosten: 240, test: 1 }, schimmel: { raum: 'schlaf', text: 'Schimmel hinter dem Schrank', kosten: 450, test: 1 },
  heizung: { raum: 'schlaf', text: 'Heizung bleibt kalt', kosten: 280, test: 1 }, dose: { raum: 'schlaf', text: 'Steckdose hat keinen Strom', kosten: 110, test: 1 },
  tuer: { raum: 'schlaf', text: 'Zimmertür schließt nicht', kosten: 110, test: 1 }, glas: { raum: 'wohn', text: 'Riss in der Fensterscheibe', kosten: 320 },
  herd: { raum: 'wohn', text: 'Eine Kochplatte bleibt kalt', kosten: 220, test: 1 }, kuehl: { raum: 'wohn', text: 'Kühlschrank kühlt nicht', kosten: 350, test: 1 },
  boden: { raum: 'wohn', text: 'Brandfleck unter dem Teppich', kosten: 380, test: 1 }, fleck: { raum: 'wohn', text: 'Wasserfleck an der Decke', kosten: 300 },
  loch: { raum: 'wohn', text: 'Löcher hinter dem Bild', kosten: 90, test: 1 }, melder: { raum: 'wohn', text: 'Rauchmelder piept nicht', kosten: 50, test: 1 },
  schloss: { raum: 'flur', text: 'Türschloss schließt nicht ab', kosten: 190, test: 1 }, klingel: { raum: 'flur', text: 'Sprechanlage ist tot', kosten: 80, test: 1 },
};
export const RUNDEN = {
  tag: { sy: '☀️', titel: 'Bei Tageslicht', text: '5 Mängel, 5 Minuten', n: 5, zeit: 300, offen: 2 },
  druck: { sy: '⏱️', titel: 'Jemand drängelt', text: '7 Mängel, 4 Minuten', n: 7, zeit: 240, offen: 1, draengt: 1 },
  nacht: { sy: '🔦', titel: 'Abends, Strom weg', text: '7 Mängel, nur Taschenlampe', n: 7, zeit: 300, offen: 1, nacht: 1 },
};
export const FILM = 12;
// Ohne Strom lassen sich manche Dinge nicht prüfen: Sie kommen abends nicht vor
export const STROM = ['lampe', 'herd', 'kuehl', 'dose', 'klingel'];
export function ziehe(runde, z = Math.random) {
  const R = RUNDEN[runde], alle = Object.keys(MAENGEL).filter((id) => !(R.nacht && STROM.includes(id))).map((id) => [z(), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), aus = [], raum = {};
  // höchstens „offen“ viele, die man ohne Ausprobieren sieht; höchstens 3 je Raum, damit man überall suchen muss
  let offen = 0; for (const id of alle) { const m = MAENGEL[id]; if (aus.length >= R.n) break; if (!m.test && offen >= R.offen) continue; if ((raum[m.raum] || 0) >= 3) continue; if (!m.test) offen++; raum[m.raum] = (raum[m.raum] || 0) + 1; aus.push(id); } return aus;
}
export function abrechnung(maengel, fotos) { const l = maengel.map((id) => ({ id, ...MAENGEL[id], da: fotos.includes(id) })), weg = Math.min(KAUTION, l.reduce((a, m) => a + (m.da ? 0 : m.kosten), 0)), fehlt = l.filter((m) => !m.da).length; return { l, weg, zurueck: KAUTION - weg, fehlt, sterne: fehlt === 0 ? 3 : fehlt <= 2 ? 2 : fehlt < l.length ? 1 : 0 }; }
// ---------- Grundriss in Metern. Zimmer: Bad links vorn, Schlafzimmer links hinten, Wohnküche rechts hinten, Flur rechts vorn
export const RAEUME = { schlaf: [-4, -3, 0, 0.6], wohn: [0, -3, 4, 1.4], bad: [-4, 0.6, -1, 3], flur: [-1, 1.4, 4, 3], ecke: [-1, 0.6, 0, 1.4] };
export const raumVon = (x, z) => { for (const [id, [a, b, c, d]] of Object.entries(RAEUME)) if (x >= a && x <= c && z >= b && z <= d) return id === 'ecke' ? 'flur' : id; return 'flur'; };
// Türöffnungen: [x0, z0, x1, z1]
export const OEFFNUNGEN = { schlaf: [-0.94, 0.6, -0.1, 0.6], bad: [-1, 1.65, -1, 2.5], wohn: [1.5, 1.4, 2.5, 1.4] };
// Möbel, um die man herumgeht: [x0, z0, x1, z1]
export const IM_WEG = [[3.36, -3, 4, 0.5], [-4, -1.5, -3.35, 0.55], [-4, 0.6, -3.05, 1.5], [-3.0, 0.6, -2.1, 1.1], [-4, 2.2, -3.35, 2.75], [0.9, -3, 2.9, -2.8], [-2.8, -3, -1.2, -2.8], [-1.0, -0.2, -0.92, 0.6], [3.35, 2.25, 3.8, 2.75]];
const ZELLE = 0.1, NX = 80, NZ = 60, RAD = 0.2, gitter = (() => { const g = new Uint8Array(NX * NZ); const wand = (x, z) => { if (x < -4 + RAD || x > 4 - RAD || z < -3 + RAD || z > 3 - RAD) return true; const O = OEFFNUNGEN, in1 = (v, a, b) => v > a + 0.16 && v < b - 0.16;
  if (Math.abs(x) < RAD && z < 1.4 + RAD) { if (!(z > 0.6 + RAD * 0 && z >= 1.4)) { if (z < 1.42) return true; } } if (x < 0 && Math.abs(z - 0.6) < RAD && !(in1(x, O.schlaf[0], O.schlaf[2]))) return true; if (Math.abs(x + 1) < RAD && z > 0.6 && !(in1(z, O.bad[1], O.bad[3]))) return true; if (x > 0 && Math.abs(z - 1.4) < RAD && !(in1(x, O.wohn[0], O.wohn[2]))) return true; return false; };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = -4 + (i + 0.5) * ZELLE, z = -3 + (j + 0.5) * ZELLE; g[j * NX + i] = wand(x, z) || IM_WEG.some(([a, b, c, d]) => x > a - 0.14 && x < c + 0.14 && z > b - 0.14 && z < d + 0.14) ? 1 : 0; } return g; })();
const zelle = (x, z) => [Math.max(0, Math.min(NX - 1, Math.floor((x + 4) / ZELLE))), Math.max(0, Math.min(NZ - 1, Math.floor((z + 3) / ZELLE)))], mitte = (i, j) => [-4 + (i + 0.5) * ZELLE, -3 + (j + 0.5) * ZELLE];
export const begehbar = (x, z) => { const [i, j] = zelle(x, z); return !gitter[j * NX + i]; };
function naechste(i, j) { for (let r = 0; r < 22; r++) { let b = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= NX || c >= NZ || gitter[c * NX + a]) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; b = [a, c]; } } if (b) return b; } return null; }
// Weg als Liste von Punkten, um Wände und Möbel herum
export function weg(x0, z0, x1, z1) {
  const s = naechste(...zelle(x0, z0)), t = naechste(...zelle(x1, z1)); if (!s || !t) return []; const S = s[1] * NX + s[0], T = t[1] * NX + t[0], D = new Float32Array(NX * NZ).fill(1e9), V = new Int32Array(NX * NZ).fill(-1); D[S] = 0; let rand = [S];
  const h = (k) => Math.hypot(k % NX - t[0], Math.floor(k / NX) - t[1]); while (rand.length) { let m = 0; for (let i = 1; i < rand.length; i++) if (D[rand[i]] + h(rand[i]) < D[rand[m]] + h(rand[m])) m = i; const k = rand.splice(m, 1)[0]; if (k === T) break; const x = k % NX, y = Math.floor(k / NX); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; const n = b * NX + a; if (gitter[n] || (dx && dy && (gitter[y * NX + a] || gitter[b * NX + x]))) continue; const d = D[k] + (dx && dy ? 1.414 : 1); if (d < D[n] - 1e-4) { if (D[n] === 1e9) rand.push(n); D[n] = d; V[n] = k; } } }
  if (D[T] === 1e9) return []; const p = []; for (let k = T; k >= 0; k = V[k]) p.push(mitte(k % NX, Math.floor(k / NX))); p.reverse(); const frei = (a, b) => { const q = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(q / 0.05); for (let i = 0; i <= n; i++) if (!begehbar(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const aus = []; let i = 0; while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !frei(p[i], p[j])) j--; aus.push(p[j]); i = j; } return aus;
}
