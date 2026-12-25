// Ersatzfarben für ältere iPads (Safari vor 16.2 kennt color-mix nicht). Mit var() darin hilft kein Doppel-Eintrag davor:
// Der Browser merkt den Fehler erst beim Rechnen und nimmt dann gar keine Farbe. Darum steht hinter jeder Regel mit color-mix
// eine Kopie in „@supports not (…)“ mit einer einfachen Farbe. Neuere Geräte lesen sie nicht. In @keyframes geht das nicht, dort bleibt es beim Schatten.
const TEST = '@supports not (color:color-mix(in srgb,red 50%,blue))';
const trenne = (s) => { const t = []; let tief = 0, a = ''; for (const z of s) { if (z === '(') tief++; if (z === ')') tief--; if (z === ',' && !tief) { t.push(a.trim()); a = ''; } else a += z; } t.push(a.trim()); return t; };
export function ersatz(wert) {
  for (;;) {
    const i = wert.lastIndexOf('color-mix('); if (i < 0) return wert;   // von hinten: innere zuerst
    let e = i + 9, tief = 0; do { if (wert[e] === '(') tief++; if (wert[e] === ')') tief--; e++; } while (tief && e < wert.length);
    const [, A, B] = trenne(wert.slice(i + 10, e - 1)), m = /^(.*\S)\s+([\d.]+)%$/.exec(A), p = m ? Number(m[2]) : 50, a = m ? m[1] : A.replace(/\s+calc\(.*$/, '');
    wert = wert.slice(0, i) + (p >= 50 ? a : B === 'transparent' ? 'rgba(127,140,170,' + (p / 160).toFixed(2) + ')' : B) + wert.slice(e);
  }
}
export function mitErsatz(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{};]+)\{([^{}]*color-mix\([^{}]*)\}/g, (regel, wer, was) => {
    const w = wer.trim(); if (!w || /^(from|to|[\d.]+%)/.test(w)) return regel;
    const zeilen = was.split(/;(?![^(]*\))/).filter((d) => d.includes('color-mix(')).map((d) => ersatz(d.trim()));
    return regel + TEST + '{' + w + '{' + zeilen.join(';') + '}}';
  });
}
