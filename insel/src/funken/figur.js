// Funkenreich: Figur als Anziehpuppe. Ebenen von hinten nach vorn: Umhang, Körper, Schuhe, Beine, Rüstung, Haare, Kopf,
// Schild, Waffe. Einmal je Ausrüstung in eine kleine Leinwand gezeichnet und wiederverwendet.
import { AUSSEHEN, HAARE, WAFFEN } from './daten.js';
import { kachel, K } from './atlas.js';
import { eintrag } from './werte.js';

const cache = {};
export function figurTeile(held) {
  const klasse = held.klasse, a = AUSSEHEN[klasse] || AUSSEHEN.neuling;
  const rt = held.ruestung ? held.ruestung.t : 1;
  const waffeHand = held.leihKlasse ? WAFFEN[held.leihKlasse][0][1] : held.waffe ? eintrag(held.waffe)[1] : null;
  const ruestBild = held.ruestung ? eintrag(held.ruestung)[1] : null;
  const kopf = a.kopf ? a.kopf[Math.min(a.kopf.length - 1, rt - 1)] : null;
  const schild = a.schild && !held.leihKlasse ? a.schild[Math.min(a.schild.length - 1, rt - 1)] : null;
  return [a.umhang || null, held.koerper === 'w' ? 'koerperF' : 'koerperM', a.schuhe, a.beine, ruestBild, kopf && /Helm/.test(kopf) ? null : HAARE[held.haar % HAARE.length], kopf, schild, waffeHand];
}
export function figurBild(held) {
  const teile = figurTeile(held), key = teile.join('|');
  let c = cache[key];
  if (c) return c;
  c = document.createElement('canvas'); c.width = K; c.height = K;
  const x = c.getContext('2d');
  for (const t of teile) if (t) kachel(x, t, 0, 0, K, K);
  cache[key] = c;
  return c;
}
// Weiße Silhouette der Figur (Aufblitzen bei Treffern)
const weiss = {};
export function figurWeiss(held, farbe) {
  const b = figurBild(held), key = figurTeile(held).join('|') + farbe;
  let c = weiss[key]; if (c) return c;
  c = document.createElement('canvas'); c.width = K; c.height = K;
  const x = c.getContext('2d'); x.drawImage(b, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = farbe; x.fillRect(0, 0, K, K);
  weiss[key] = c; return c;
}
