// Funkenreich – Figuren aus LPC-Ebenen zusammensetzen (Universal LPC Spritesheet Character Generator;
// Lizenzen CC-BY-SA 3.0 / GPL 3.0 / OGA-BY 3.0, Namen der Künstlerinnen und Künstler in DANK.md).
// Jede Ebene ist ein Blatt je Bewegung: 64×64-Rahmen, Reihen = Richtungen (oben, links, unten, rechts).
// Manche Waffen haben Übergrößen-Blätter (128×128-Rahmen, z. B. Schwerthieb, Bogen beim Laufen).
export const ANIM = { walk: 9, slash: 6, shoot: 13, spellcast: 7, thrust: 8, hurt: 6, idle: 2, run: 8 };
// Weitere Hieb-Arten mit dem Körper einer Grund-Bewegung (nur wenn eine Ebene dafür ein Übergrößen-Blatt hat)
export const EXTRA = { backslash: 'slash', halfslash: 'slash' };
export const RICHTUNG = { oben: 0, links: 1, unten: 2, rechts: 3 };
export const FUSS = 60;   // Fußpunkt im 64er-Rahmen (y)

// Farbe ändern (Haut, Haare, Stoff): Farbton und Sättigung setzen, Helligkeit staffeln. ziel = { h: 0–360, s: 0–1, l: Faktor }
export function faerbe(bild, ziel) {
  const c = document.createElement('canvas'); c.width = bild.width; c.height = bild.height;
  const x = c.getContext('2d'); x.drawImage(bild, 0, 0);
  if (!ziel) return c;
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] === 0) continue;
    const r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let l = (mx + mn) / 2;
    if (mx - mn < 0.04 && l < 0.2) continue;   // Umrisslinie (fast schwarz) bleibt
    l = Math.max(0, Math.min(1, l * ziel.l));
    const s = ziel.s, h = ziel.h / 360;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q;
    const kanal = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; };
    p[i] = kanal(h + 1 / 3) * 255; p[i + 1] = kanal(h) * 255; p[i + 2] = kanal(h - 1 / 3) * 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}

// ebenen: [{ z, bild: (anim) => Bild|null, gross?: { anim: Bild } }] → { walk: { bild, n, k, reihen }, … }
export function baueFigur(ebenen) {
  const sortiert = ebenen.slice().sort((a, b) => a.z - b.z);
  const out = {};
  const liste = Object.entries(ANIM).map(([a, n]) => [a, n, a]);
  for (const [a, basis] of Object.entries(EXTRA)) if (sortiert.some((e) => e.gross && e.gross[a])) liste.push([a, ANIM[basis], basis]);
  for (const [anim, n, basis] of liste) {
    const reihen = anim === 'hurt' ? 1 : 4;
    const gross = sortiert.some((e) => e.gross && e.gross[anim]);
    const k = gross ? 128 : 64, off = gross ? 32 : 0;
    const c = document.createElement('canvas'); c.width = n * k; c.height = reihen * k;
    const x = c.getContext('2d');
    let etwas = false;
    for (const e of sortiert) {
      if (e.gross && e.gross[anim]) { const g = e.gross[anim]; for (let r = 0; r < reihen; r++) for (let f = 0; f < n; f++) x.drawImage(g, f * 128, r * 128, 128, 128, f * k, r * k, 128, 128); etwas = true; continue; }
      let im = e.bild ? e.bild(basis) : null;
      if (!im && anim === 'run' && e.bild && (im = e.bild('walk'))) {   // ohne eigenes Rennen: Lauf-Rahmen 1–8
        for (let r = 0; r < reihen; r++) for (let f = 0; f < n; f++) x.drawImage(im, (f + 1) * 64, r * 64, 64, 64, f * k + off, r * k + off, 64, 64);
        etwas = true; continue;
      }
      if (!im && anim === 'idle' && e.bild && (im = e.bild('walk'))) {   // ohne eigenes Stehen: erster Lauf-Rahmen
        for (let r = 0; r < reihen; r++) for (let f = 0; f < n; f++) x.drawImage(im, 0, r * 64, 64, 64, f * k + off, r * k + off, 64, 64);
        etwas = true; continue;
      }
      if (!im) continue;
      etwas = true;
      if (!gross) { x.drawImage(im, 0, 0); continue; }
      for (let r = 0; r < reihen; r++) for (let f = 0; f < n; f++) x.drawImage(im, f * 64, r * 64, 64, 64, f * k + off, r * k + off, 64, 64);
    }
    if (etwas) out[anim] = { bild: c, n, k, reihen };
  }
  return out;
}

// x, y = Fußpunkt in Pixeln; mal = Zoom; frame darf eine Kommazahl sein
export function zeichneFigur(ctx, fig, anim, richtung, frame, x, y, mal = 1) {
  const a = fig[anim] || fig.walk; if (!a) return;
  const r = a.reihen === 1 ? 0 : richtung, f = Math.max(0, Math.min(a.n - 1, frame | 0));
  const fy = a.k === 128 ? 32 + FUSS : FUSS;
  ctx.drawImage(a.bild, f * a.k, r * a.k, a.k, a.k, Math.round(x - (a.k / 2) * mal), Math.round(y - fy * mal), a.k * mal, a.k * mal);
}
