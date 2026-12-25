// Jede Stufe: Musterlösung hält und passt ins Budget, die nackte Straße bricht. Zeigt auch, wie stark belastet wird.
import { STUFEN, kosten, erlaubt, strasseGanz, pruefstand, sterne, ARTEN } from '../src/lycee/bruecke-rechnen.js';
let ok = 0, rot = 0; const pruefe = (n, x, z = '') => { x ? ok++ : rot++; console.log((x ? '✓ ' : '✗ ') + n, z); };
const kette = (y, x0, x1, art, s = 1) => { const o = []; for (let x = x0; x < x1; x += s) o.push([x, y, x + s, y, art]); return o; };
// Fachwerk über der Straße: Straße in 2-m-Stücken, Dreiecke mit Spitzen bei ungeraden x auf Höhe h
const oben = (w, h, schr = () => 1, gurt = () => 1) => { const o = kette(0, 0, w, 0, 2); for (let x = 0; x < w; x += 2) { o.push([x, 0, x + 1, h, schr(x)]); o.push([x + 1, h, x + 2, 0, schr(x + 1)]); if (x + 2 < w) o.push([x + 1, h, x + 3, h, gurt(x)]); } return o; };
// Stützen vom Ufer aus, zwei Felder weit
const ufer = (w, m) => [[0, -2, 1, -1, m], [1, -1, 2, 0, m], [w, -2, w - 1, -1, m], [w - 1, -1, w - 2, 0, m], [1, -1, 0, 0, 1], [w - 1, -1, w, 0, 1]];
const mitte = (w, h, schr, gurt) => [...kette(0, 0, w, 0, 2), ...oben(w - 4, h, schr, gurt).filter((b) => b[4]).map((b) => [b[0] + 2, b[1], b[2] + 2, b[3], b[4]])];
export const MUSTER = {
  bach: oben(4, 1), weg: [...kette(0, 0, 6, 0, 2), [0, -2, 2, -1, 1], [2, -1, 2, 0, 1], [0, 0, 2, -1, 1], [6, -2, 4, -1, 1], [4, -1, 4, 0, 1], [6, 0, 4, -1, 1]],
  boot: oben(6, 2), pfeiler: [...kette(0, 0, 10, 0, 2), [5, -2, 4, 0, 1], [5, -2, 6, 0, 1], ...ufer(10, 1)],
  bus: oben(8, 2, (x) => (x === 0 || x === 7 ? 2 : 1), () => 2), laster: [...mitte(10, 1, (x) => (x === 0 || x === 5 ? 2 : 1), () => 2), ...ufer(10, 2)],
};
for (const st of STUFEN) { const m = MUSTER[st.id], k = kosten(m), s = pruefstand(st, m), e = s.bisEnde(), max = Math.max(...s.B.map((b) => b.spitze));
  const schlecht = s.B.slice().sort((a, b) => b.spitze - a.spitze).slice(0, 3).map((b) => ARTEN[b.art].name + (b.zug ? ' Zug ' : ' Druck ') + b.spitze.toFixed(2)).join(', ');
  pruefe(st.id + ': Muster erlaubt und durchgehend', m.every((b) => erlaubt(st, b)) && strasseGanz(st, m)); pruefe(st.id + ': Muster hält', e === 'ja', 'Kosten ' + k + '/' + st.geld + ' · ⭐' + sterne(st, k) + ' · max ' + max.toFixed(2) + ' · ' + schlecht);
  pruefe(st.id + ': im Budget', k <= st.geld); const n = pruefstand(st, kette(0, 0, st.weite, 0, 2)); pruefe(st.id + ': nackte Straße hält nicht', n.bisEnde() === 'nein'); }
console.log(ok + ' grün, ' + rot + ' rot'); process.exit(rot ? 1 : 0);
