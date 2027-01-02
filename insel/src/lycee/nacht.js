// Ergebniskarten und Menüs der 3D-Spiele sind dunkel. Die Kästen darin (Listen, Werte, Erklärungen) haben je Spiel eigene helle Farben:
// Hier werden sie an einer Stelle umgesetzt – der Farbton bleibt als Hauch, die Schrift wird hell. Knöpfe, Bilder und Felder bleiben, wie sie sind.
const zahl = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const v = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] === undefined ? 1 : v[3] }; };
const hell = (c) => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
const bunt = (c) => Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
const ton = (c) => { const M = Math.max(c.r, c.g, c.b), d = bunt(c) || 1; return Math.round(60 * (M === c.r ? ((c.g - c.b) / d + 6) % 6 : M === c.g ? (c.b - c.r) / d + 2 : (c.r - c.g) / d + 4)); };
const AUS = /^(BUTTON|svg|CANVAS|IMG|INPUT|TEXTAREA|SELECT|VIDEO|KBD)$/;
const HELL = new WeakSet(), GESETZT = new WeakMap();   // Kästen, die hell bleiben (Gold, kräftige Farben) · was hier gesetzt wurde
const setz = (el, was, wert) => { if (was === 'background') el.style.setProperty(was, wert, 'important'); else el.style[was] = wert; const s = GESETZT.get(el) || new Set(); s.add(was); GESETZT.set(el, s); };
const zurueck = (el) => { const s = GESETZT.get(el); if (s) { for (const w of s) el.style[w] = ''; GESETZT.delete(el); } HELL.delete(el); };
function kasten(el, dunkel, wurzel = false) {
  if (el.classList.contains('le-heft')) return;   // Comics und Geschichten bleiben Papier
  if (el.tagName === 'BUTTON') {   // helle Knöpfe bleiben hell, aber ihre Schrift muss dunkel sein (und umgekehrt)
    zurueck(el); const s = getComputedStyle(el), b = zahl(s.backgroundColor), c = zahl(s.color); if (!b || !c || /gradient/.test(s.backgroundImage)) return;
    if (b.a > 0.6 && hell(b) > 0.6 && hell(c) > 0.62) { setz(el, 'color', '#1b2033'); HELL.add(el); for (const x of el.children) kasten(x, false); } else if (b.a < 0.35 && dunkel && hell(c) < 0.5) { setz(el, 'color', '#f3f5fb'); for (const x of el.children) kasten(x, true); } return;
  }
  if (AUS.test(el.tagName)) return;
  zurueck(el); const st = getComputedStyle(el); if (!wurzel && st.touchAction === 'none') return;   // Flächen zum Ziehen und Halten behalten ihre Farben
  let f = zahl(st.backgroundColor);
  if ((!f || f.a < 0.5) && /gradient/.test(st.backgroundImage)) f = zahl(st.backgroundImage);
  if (!wurzel && f && f.a >= 0.5) {
    if (hell(f) > 0.6 && bunt(f) < 66) { setz(el, 'background', bunt(f) < 14 ? 'rgba(255, 255, 255, .08)' : 'hsla(' + ton(f) + ', 72%, 62%, .17)'); setz(el, 'boxShadow', 'inset 0 0 0 1px rgba(255, 255, 255, .1)'); dunkel = true; }
    else if (dunkel && hell(f) < 0.3 && bunt(f) < 70 && !el.children.length && !el.textContent.trim()) setz(el, 'background', '#dfe5f4');   // Füllung eines Balkens
    else { dunkel = hell(f) < 0.5; if (!dunkel) HELL.add(el); }
  }
  const c = zahl(st.color);
  if (c) { const h = hell(c); if (dunkel && h < 0.52) setz(el, 'color', bunt(c) < 60 ? '#dfe5f4' : 'hsl(' + ton(c) + ', 82%, 76%)'); else if (!dunkel && h > 0.7) setz(el, 'color', '#1b2033'); }
  for (const x of el.children) kasten(x, dunkel);
}
// Karten, Aufgabentafeln und Statuschips der Spiele; das Übergabeprotokoll bleibt Papier
// dazu alle Fenster der Schulwelt, die keine Blätter sind (Arbeitsblätter, Formulare und das Handy bleiben hell)
const FENSTER = '.ly-ebene:is(' + ['blattwahl', 'spiel', 'partner', 'bw', 'ende', 'einf', 'ich', 'woche', 'reihe', 'quiz', 'sort', 'skala', 'saege', 'atem', 'journal', 'spind', 'editor'].map((a) => '[data-art="' + a + '"]').join() + ') > .ly-karte';
const WEN = FENSTER + ', .p3 .p3-karte:not(.wo-prot), .p3 .p3-tafel, .p3 .fe-stand, .p3 .bo-stand > *, .p3 .no-stand > *, .p3 .br-fuss, .p3 .ka-unten, .p3 .st-fuss, .p3 .wa-unten, .p3 .ag-unten, .p3 .be-unten, .p3 .lx-unten, .p3 .pk-seite, .p3 .au-koerper, .p3 .au-stimme, .p3 .au-ziel, .p3 .fs-regler, .p3 .fs-unten, .p3 .bw-koerper, .p3 .bw-stimme, .p3 .as-seite, .p3 .bw-wo, .p3 .vk-text';
// beiSternen(n): eine Ergebniskarte mit n goldenen Sternen ist gerade erschienen
export function nachtkarten(ebene, beiSternen = () => {}) {
  const gezaehlt = new WeakSet();
  const um = (n) => { if (!n.isConnected) return; const k = n.closest(WEN);
    if (!k) { n.querySelectorAll(WEN).forEach((x) => { if (!x.parentElement.closest(WEN)) kasten(x, true, true); }); return; }
    let d = true; for (let x = n.parentElement; x && x !== k.parentElement; x = x.parentElement) if (HELL.has(x)) { d = false; break; } kasten(n, d, n === k); };
  new MutationObserver((l) => {
    const neu = new Set(); for (const m of l) { if (m.type === 'attributes') { if (m.target !== ebene && m.target.closest(WEN)) neu.add(m.target); } else for (const n of m.addedNodes) if (n.nodeType === 1) neu.add(n); }
    for (const n of neu) um(n);
    for (const n of neu) if (n.isConnected) { const k = n.closest('.p3-karte[class*="-ende"]') || n.querySelector('.p3-karte[class*="-ende"]'), r = k && k.querySelector(':scope > .hz-st'); if (r && !gezaehlt.has(r)) { gezaehlt.add(r); beiSternen(r.querySelectorAll('i.an').length); } }
  }).observe(ebene, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
