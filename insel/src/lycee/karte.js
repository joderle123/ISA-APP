// Lageplan der Annexe als gezeichnete Karte: Gelände, Plätze, Bäume, Gebäude mit farbigen Räumen (Lernen, Kompass, Pause, Sport).
// Koordinaten wie in der Welt (x nach Osten, z nach Süden). Räume und Plätze lassen sich antippen (hin).
const ART = { saal104: 'l', saal106: 'l', cdi: 'l', lesesaal: 'l', informatik: 'l', kunst: 'l', musik: 'l', aula: 'k', kantine: 'p', turnhalle: 's', gang: 'g', neubauFlur: 'g', bogenW: 'g', bogenO: 'g' };
const X0 = -107, X1 = 67, Z0 = -75, Z1 = 48;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r = (x0, z0, x1, z1, kl, rx = 0) => '<rect x="' + x0 + '" y="' + z0 + '" width="' + (x1 - x0) + '" height="' + (z1 - z0) + '" rx="' + rx + '" class="' + kl + '"/>';
const baum = (x, z, g = 1) => '<g transform="translate(' + x + ',' + z + ') scale(' + g + ')"><ellipse cx=".9" cy="1.1" rx="2.7" ry="2.4" class="kb-s"/><circle r="2.6" class="kb-b"/><circle cx="-.7" cy="-.8" r="1.5" class="kb-h"/></g>';

export function kartenSvg({ raeume, ich, ziele = [], marken = [], hin = null, winter = false, eis = false }) {
  const tipp = (id, name) => (hin && id ? ' class="k-tipp" data-hin="' + esc(id) + '" role="button" tabindex="0" aria-label="' + esc(name || id) + '"' : '');
  const teile = (n) => { const i = n.indexOf(' '); return i > 0 && !/[A-Za-z0-9]/.test(n.slice(0, i)) ? [n.slice(0, i), n.slice(i + 1)] : /[A-Za-z0-9]/.test(n) ? ['', n] : [n, '']; };
  let s = r(X0, Z0, X1, Z1, 'kf-gras');
  // Straße mit Gehweg im Süden, Hof, Innenhof, Wege
  s += r(-420, 41, 400, 90, 'kf-strasse') + '<path d="M-420,45.5H400" class="kf-linie"/>' + r(-420, 39.4, 400, 41, 'kf-weg');
  s += r(-46, -1, 46, 39.4, 'kf-hof', 2) + r(-26, -54, 26, -30, 'kf-innen') + r(-68, -4, -44, 2, 'kf-weg') + r(30, -38, 44, -34, 'kf-weg') + r(29, -36, 34, 0, 'kf-weg') + r(44, -1, 58, 3, 'kf-weg');
  // Stade
  s += r(-104, -34, -68, 18, 'kf-bahn', 14) + r(-99, -27, -73, 11, 'kf-rasen', 1) + '<path d="M-99,-8H-73M-91,-27v5h10v-5M-91,11v-5h10v5" class="kf-w"/><circle cx="-86" cy="-8" r="4.6" class="kf-w"/>';
  // Basketballfeld, Skate-Ecke, Tischtennis, Brunnen
  s += r(20, 6, 38, 33, 'kf-korb', 1) + r(25.5, 6, 32.5, 13, 'kf-blau') + r(25.5, 26, 32.5, 33, 'kf-blau') + '<path d="M20,19.5H38" class="kf-w"/><circle cx="29" cy="19.5" r="3" class="kf-w"/>';
  s += r(-44, 4, -27, 21, 'kf-skate', 2) + '<path d="M-42,18l5-5v5zM-31,7h3v6h-3z" class="kf-rampe"/>';
  s += [[-23, 31], [-31, 26]].map(([x, z]) => r(x, z, x + 5, z + 3, 'kf-tt', .4) + '<path d="M' + (x + 2.5) + ',' + (z - .3) + 'v3.6" class="kf-w"/>').join('');
  s += '<circle cx="-8" cy="18" r="4" class="kf-brunnen"/><circle cx="-8" cy="18" r="2.9" class="kf-wasser"/>';
  if (eis) s += r(-18, -49, 4, -35, 'kf-eis', 4);
  s += [[-50, 12], [-54, 28], [-60, 34], [-66, 26], [-40, 33], [-12, 34], [10, 34], [44, 14], [50, 24], [56, 12], [60, 32], [64, 20], [-64, -44], [-52, -40], [-40, -58], [-58, -60], [-76, -50], [-90, -46], [-100, -60], [-84, -66], [-70, -70], [-48, -72], [38, -72], [36, -20], [64, -34], [-98, 32], [-84, 28], [-74, 36], [16, -38], [12, 26], [-2, 28]].map(([x, z], i) => baum(x, z, 0.85 + (i % 4) * 0.12)).join('');
  // Gebäude: Schattenkante unten, dann die Räume
  s += raeume.map((q) => r(q.x0 - .5, q.z0 + 1, q.x1 + .5, q.z1 + 2.2, 'kf-kante', .6)).join('') + raeume.map((q) => r(q.x0 - .5, q.z0 - .5, q.x1 + .5, q.z1 + .5, 'kf-mauer', .6)).join('');
  s += raeume.map((q) => '<g class="k-r k-' + (ART[q.id] || 'x') + '"><rect' + tipp(q.id, teile(q.name || '')[1] || q.name) + ' x="' + (q.x0 + .3) + '" y="' + (q.z0 + .3) + '" width="' + (q.x1 - q.x0 - .6) + '" height="' + (q.z1 - q.z0 - .6) + '" rx=".5"/></g>').join('');
  s += raeume.map((q) => {
    const bw = q.x1 - q.x0, bh = q.z1 - q.z0, [sy, t] = teile(q.name || ''), mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2; if (bw < 6 || bh < 3.5 || !q.name) return '';
    const fs = Math.min(3.5, (bw - 1) / Math.max(1, t.length) / 0.56), flach = bh < 7;
    return flach ? '<text x="' + mx + '" y="' + (mz + fs * .35) + '" font-size="' + Math.min(fs, 2.9) + '">' + esc(q.name) + '</text>'
      : (sy ? '<text x="' + mx + '" y="' + (t ? mz - .5 : mz + 1.7) + '" font-size="4.8">' + sy + '</text>' : '') + (t ? '<text x="' + mx + '" y="' + (mz + (sy ? 3.9 : fs * .35)) + '" font-size="' + fs.toFixed(2) + '">' + esc(t) + '</text>' : '');
  }).join('').replace(/^/, '<g class="k-name">') + '</g>';
  // Plätze draußen als Schildchen
  s += marken.map((m) => { const b = m.t.length * 1.75 + 4; return '<g class="k-schild" transform="translate(' + m.x + ',' + m.z + ')"><rect' + tipp(m.hin, m.t) + ' x="' + -b / 2 + '" y="-3" width="' + b + '" height="6" rx="3"/><text y="1.15" font-size="3.2">' + esc(m.t) + '</text></g>'; }).join('');
  s += ziele.map((z) => '<g transform="translate(' + z.x + ',' + z.z + ')"><circle r="3.4" class="k-ziel-ring"/><text y="1.6" font-size="4.6" class="k-ziel">★</text></g>').join('');
  s += '<g transform="translate(' + ich.x + ',' + ich.z + ') rotate(' + (180 - ich.yaw * 180 / Math.PI) + ')"><circle r="4.2" class="k-ich-hof"/><path d="M0,-4.2 L3,3.2 L0,1.7 L-3,3.2 Z" class="k-ich"/></g>';
  return '<svg class="ly-karte-svg' + (winter ? ' winter' : '') + '" viewBox="' + [X0, Z0, X1 - X0, Z1 - Z0].join(' ') + '" role="img" aria-label="Karte der Schule">' + s + '</svg>';
}
