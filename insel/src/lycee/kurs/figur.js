// Annexe Junglinster – die eigene Spielfigur als Brustbild (SVG) für die Kurs-Aktivitäten. Farben aus dem Spiel (Haut, Haare,
// Oberteil). Gefühle sind sichtbare Signale – man soll sie lesen lernen, ohne dass eine Zahl dasteht.
const G = {
  ok: { augen: 'auf', brauen: 'ruhig', mund: 'laecheln' },
  froh: { augen: 'froh', brauen: 'hoch', mund: 'breit' },
  muede: { augen: 'halb', brauen: 'ruhig', mund: 'gerade', extra: 'zzz' },
  gereizt: { augen: 'schmal', brauen: 'boese', mund: 'runter', extra: 'dampf' },
  wuetend: { augen: 'schmal', brauen: 'boese', mund: 'schrei', extra: 'dampf', rot: true },
  unruhig: { augen: 'gross', brauen: 'sorge', mund: 'welle', extra: 'tropfen' },
  misstrauisch: { augen: 'seite', brauen: 'eine', mund: 'gerade' },
  traurig: { augen: 'unten', brauen: 'sorge', mund: 'runter', extra: 'traene' },
  allein: { augen: 'unten', brauen: 'sorge', mund: 'gerade' },
  neidisch: { augen: 'seite', brauen: 'sorge', mund: 'runter' },
  gekraenkt: { augen: 'unten', brauen: 'sorge', mund: 'klein' },
  dicht: { augen: 'zu', brauen: 'ruhig', mund: 'gerade' },
  trotzig: { augen: 'seite', brauen: 'eine', mund: 'schief', extra: 'pff' },
  gelangweilt: { augen: 'halb', brauen: 'ruhig', mund: 'gerade', extra: 'seufz' },
  zappelig: { augen: 'auf', brauen: 'hoch', mund: 'gerade', extra: 'zappel' },
};
export const GEFUEHLE = Object.keys(G);

const dunkler = (hex, f = 0.82) => { const n = parseInt(String(hex || '#e0b48c').slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r * f) + ',' + Math.round(g * f) + ',' + Math.round(b * f) + ')'; };

function augen(art) {
  const p = (x) => {
    if (art === 'zu') return '<path d="M' + (x - 7) + ' 90 q7 5 14 0" stroke="#2a1f1a" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    if (art === 'halb') return '<ellipse cx="' + x + '" cy="91" rx="6" ry="3.2" fill="#2a1f1a"/><path d="M' + (x - 8) + ' 88 h16" stroke="#2a1f1a" stroke-width="3" stroke-linecap="round"/>';
    if (art === 'schmal') return '<ellipse cx="' + x + '" cy="90" rx="6" ry="3.6" fill="#2a1f1a"/>';
    if (art === 'froh') return '<path d="M' + (x - 7) + ' 92 q7 -8 14 0" stroke="#2a1f1a" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    if (art === 'gross') return '<circle cx="' + x + '" cy="89" r="7" fill="#fff"/><circle cx="' + x + '" cy="89" r="4.2" fill="#2a1f1a"/>';
    if (art === 'unten') return '<ellipse cx="' + x + '" cy="93" rx="4.4" ry="5" fill="#2a1f1a"/>';
    if (art === 'seite') return '<circle cx="' + x + '" cy="89" r="6.5" fill="#fff"/><circle cx="' + (x + 3) + '" cy="89" r="3.8" fill="#2a1f1a"/>';
    return '<ellipse cx="' + x + '" cy="89" rx="4.6" ry="5.6" fill="#2a1f1a"/><circle cx="' + (x + 1.6) + '" cy="87" r="1.5" fill="#fff"/>';
  };
  return p(84) + p(116);
}
function brauen(art, haar) {
  const s = 'stroke="' + haar + '" stroke-width="4.2" fill="none" stroke-linecap="round"';
  if (art === 'boese') return '<path d="M74 76 L92 82" ' + s + '/><path d="M126 76 L108 82" ' + s + '/>';
  if (art === 'sorge') return '<path d="M75 80 L92 75" ' + s + '/><path d="M125 80 L108 75" ' + s + '/>';
  if (art === 'hoch') return '<path d="M75 74 q9 -6 17 0" ' + s + '/><path d="M108 74 q9 -6 17 0" ' + s + '/>';
  if (art === 'eine') return '<path d="M75 78 h17" ' + s + '/><path d="M108 74 q9 -5 17 2" ' + s + '/>';
  return '<path d="M75 78 q9 -3 17 0" ' + s + '/><path d="M108 78 q9 -3 17 0" ' + s + '/>';
}
function mund(art) {
  const s = 'stroke="#5a2a24" stroke-width="3.6" fill="none" stroke-linecap="round"';
  if (art === 'laecheln') return '<path d="M89 111 q11 8 22 0" ' + s + '/>';
  if (art === 'breit') return '<path d="M86 108 q14 16 28 0 z" fill="#5a2a24"/><path d="M90 109 q10 4 20 0" fill="#fff"/>';
  if (art === 'runter') return '<path d="M89 116 q11 -8 22 0" ' + s + '/>';
  if (art === 'schrei') return '<ellipse cx="100" cy="114" rx="11" ry="9" fill="#5a2a24"/><path d="M92 110 h16" stroke="#fff" stroke-width="3"/>';
  if (art === 'welle') return '<path d="M88 113 q4 -4 8 0 t8 0 t8 0" ' + s + '/>';
  if (art === 'klein') return '<path d="M95 114 q5 -3 10 0" ' + s + '/>';
  if (art === 'schief') return '<path d="M90 114 q10 -1 20 -5" ' + s + '/>';
  return '<path d="M90 113 h20" ' + s + '/>';
}
function extra(art) {
  if (art === 'zzz') return '<g fill="#cfd8ff" font-family="Nunito,system-ui" font-weight="900"><text x="146" y="54" font-size="18">z</text><text x="158" y="38" font-size="24">z</text><text x="172" y="20" font-size="30">Z</text></g>';
  if (art === 'dampf') return '<g stroke="#ff4d5e" stroke-width="4.5" fill="none" stroke-linecap="round" transform="translate(150 34)"><path d="M-12 -4 q8 0 8 -8"/><path d="M12 -4 q-8 0 -8 -8"/><path d="M-12 4 q8 0 8 8"/><path d="M12 4 q-8 0 -8 8"/></g>';   // Ärger-Zeichen
  if (art === 'tropfen') return '<path d="M144 70 q7 10 0 14 q-7 -4 0 -14z" fill="#7cc7ff"/>';
  if (art === 'traene') return '<path d="M84 98 q5 9 0 12 q-5 -3 0 -12z" fill="#7cc7ff"/>';
  if (art === 'pff') return '<g><rect x="134" y="22" width="56" height="30" rx="14" fill="#fff"/><text x="162" y="43" font-size="17" text-anchor="middle" font-family="Nunito,system-ui" font-weight="900" fill="#222">pff</text></g>';
  if (art === 'seufz') return '<g><rect x="134" y="26" width="58" height="28" rx="14" fill="#fff" opacity=".9"/><text x="163" y="46" font-size="15" text-anchor="middle" font-family="Nunito,system-ui" font-weight="900" fill="#444">hmm…</text></g>';
  if (art === 'zappel') return '<g stroke="#ffd166" stroke-width="4" stroke-linecap="round"><path d="M40 80 l-10 -4"/><path d="M40 92 h-12"/><path d="M160 80 l10 -4"/><path d="M160 92 h12"/></g>';
  return '';
}
// look: { haut, haar, oben } · gefuehl: Schlüssel aus G · gross: Pixel
export function figurSvg(look = {}, gefuehl = 'ok', { px = 180, wackeln = false } = {}) {
  const g = G[gefuehl] || G.ok, haut = look.haut || '#e0b48c', haar = look.haar || '#3a2a1c', oben = look.oben || '#2f4f45';
  return '<svg class="kr-figur' + (wackeln ? ' kr-wackelt' : '') + '" viewBox="0 0 200 200" width="' + px + '" height="' + px + '" role="img" aria-label="Deine Figur: ' + gefuehl + '">' +
    '<ellipse cx="100" cy="196" rx="70" ry="6" fill="rgba(0,0,0,.35)"/>' +
    '<path d="M28 200 C28 152 60 136 100 136 C140 136 172 152 172 200 Z" fill="' + oben + '"/>' +
    '<path d="M84 136 q16 14 32 0" fill="' + dunkler(oben, 0.75) + '"/>' +
    '<rect x="88" y="118" width="24" height="22" rx="8" fill="' + dunkler(haut) + '"/>' +
    '<circle cx="58" cy="92" r="9" fill="' + dunkler(haut, 0.92) + '"/><circle cx="142" cy="92" r="9" fill="' + dunkler(haut, 0.92) + '"/>' +
    '<ellipse cx="100" cy="88" rx="42" ry="46" fill="' + haut + '"/>' +
    (g.rot ? '<ellipse cx="100" cy="92" rx="40" ry="40" fill="#ff3b3b" opacity=".28"/>' : '') +
    '<path d="M57 84 C54 44 80 30 102 30 C128 30 148 46 143 84 C136 64 120 56 100 57 C82 57 66 64 57 84 Z" fill="' + haar + '"/>' +
    '<circle cx="74" cy="104" r="6" fill="#ff8a8a" opacity=".22"/><circle cx="126" cy="104" r="6" fill="#ff8a8a" opacity=".22"/>' +
    augen(g.augen) + brauen(g.brauen, dunkler(haar, 0.7)) + mund(g.mund) + extra(g.extra) + '</svg>';
}
