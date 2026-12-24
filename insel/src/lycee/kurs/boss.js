// Gegner der Prüfungs-Trainings: gezeichnete, animierte Figuren statt eines Emojis. Je Fach eine Familie
// (Deutsch = Buch, Mathe = Zahlenwürfel, Français = Tintentropfen), je Modul eigene Farbe, Augen und Hörner – 27 verschiedene.
// bossBild({ fach, nr }) → SVG; bossReaktion(el, 'hit' | 'lacht' | 'ko', text) → kurze Bewegung mit fliegenden Funken.
const FARBTON = [265, 205, 160, 28, 340, 190, 90, 310, 8];
let nummer = 0;
const hsl = (h, s, l) => 'hsl(' + ((h % 360) + 360) % 360 + ',' + s + '%,' + l + '%)';

export function bossBild({ fach = 'ma', nr = 1 } = {}, klasse = '') {
  const id = 'bo' + (++nummer), h = FARBTON[(nr - 1) % 9] + (fach === 'de' ? 14 : fach === 'fr' ? -14 : 0), hell = hsl(h, 82, 68), mittel = hsl(h, 66, 50), dunkel = hsl(h + 14, 62, 28), tief = hsl(h + 20, 60, 16), akz = hsl(h + 165, 90, 66);
  const augen = [2, 1, 3][(nr - 1) % 3], horn = Math.floor((nr - 1) / 3) % 3;
  const auge = (x, y, r) => '<g class="b-auge" style="transform-origin:' + x + 'px ' + y + 'px"><circle cx="' + x + '" cy="' + y + '" r="' + (r + 3) + '" fill="' + tief + '"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/><g class="b-pup"><circle cx="' + x + '" cy="' + (y + 1) + '" r="' + r * 0.62 + '" fill="' + akz + '"/><circle cx="' + x + '" cy="' + (y + 1) + '" r="' + r * 0.36 + '" fill="#10131f"/><circle cx="' + (x - r * 0.24) + '" cy="' + (y - r * 0.26) + '" r="' + r * 0.2 + '" fill="#fff"/></g></g>';
  const kreuz = (x, y, r) => '<path d="M' + (x - r) + ' ' + (y - r) + 'L' + (x + r) + ' ' + (y + r) + 'M' + (x + r) + ' ' + (y - r) + 'L' + (x - r) + ' ' + (y + r) + '" stroke="#10131f" stroke-width="6" stroke-linecap="round"/>';
  const orte = augen === 1 ? [[120, 104, 25]] : augen === 2 ? [[93, 104, 18], [147, 104, 18]] : [[84, 108, 14], [120, 94, 18], [156, 108, 14]];
  const braue = augen === 1 ? '<path d="M88 74 Q120 62 152 74" stroke="' + tief + '" stroke-width="9" fill="none" stroke-linecap="round"/>' : '<path d="M72 78 L104 88 M168 78 L136 88" stroke="' + tief + '" stroke-width="9" stroke-linecap="round"/>';
  const hoerner = [
    '<path d="M70 62 Q44 44 50 14 Q66 34 94 46Z M170 62 Q196 44 190 14 Q174 34 146 46Z" fill="url(#' + id + 'h)" stroke="' + tief + '" stroke-width="4" stroke-linejoin="round"/>',
    '<path d="M88 50 Q80 28 66 18 M152 50 Q160 28 174 18" stroke="' + dunkel + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="64" cy="16" r="10" fill="' + akz + '"/><circle cx="176" cy="16" r="10" fill="' + akz + '"/><circle cx="61" cy="13" r="3" fill="#fff"/><circle cx="173" cy="13" r="3" fill="#fff"/>',
    '<path d="M82 52 L92 20 L108 42 L120 10 L132 42 L148 20 L158 52Z" fill="url(#' + id + 'h)" stroke="' + tief + '" stroke-width="4" stroke-linejoin="round"/><circle cx="120" cy="34" r="5" fill="#fff"/>'][horn];
  const zeichen = (t, x, y, s, r) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" transform="rotate(' + r + ' ' + x + ' ' + y + ')" font-weight="900" font-family="system-ui,sans-serif" fill="' + hell + '" opacity=".5">' + t + '</text>';
  const K = {
    ma: '<rect x="46" y="46" width="148" height="156" rx="34" fill="url(#' + id + 'g)" stroke="' + tief + '" stroke-width="5"/><path d="M58 78 Q60 58 84 57 L156 57" stroke="#fff" stroke-opacity=".45" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M186 80 V170 Q184 192 160 194" stroke="' + tief + '" stroke-opacity=".35" stroke-width="8" fill="none" stroke-linecap="round"/>' + zeichen('+', 58, 188, 26, -8) + zeichen('÷', 162, 72, 0, 0) + zeichen('√', 160, 190, 24, 10) + zeichen('π', 58, 98, 0, 0),
    de: '<path d="M34 60 Q76 38 120 56 Q164 38 206 60 V192 Q164 174 120 194 Q76 174 34 192Z" fill="' + dunkel + '" stroke="' + tief + '" stroke-width="5" stroke-linejoin="round"/><path d="M44 58 Q82 42 120 60 V186 Q82 168 44 182Z" fill="url(#' + id + 'g)"/><path d="M196 58 Q158 42 120 60 V186 Q158 168 196 182Z" fill="url(#' + id + 'g)"/><path d="M120 60 V186" stroke="' + tief + '" stroke-opacity=".4" stroke-width="4"/><path d="M54 68 Q84 56 110 66" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>' + zeichen('ä', 54, 170, 24, -8) + zeichen('ß', 170, 168, 24, 8) + '<path d="M150 192 v26 l9 -8 l9 8 v-32z" fill="' + akz + '"/>',
    fr: '<path d="M120 30 C146 62 200 96 196 146 C194 190 162 206 120 206 C78 206 46 190 44 146 C40 96 94 62 120 30Z" fill="url(#' + id + 'g)" stroke="' + tief + '" stroke-width="5"/><path d="M66 120 Q72 92 98 70" stroke="#fff" stroke-opacity=".55" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M184 128 Q188 172 152 192" stroke="' + tief + '" stroke-opacity=".35" stroke-width="8" fill="none" stroke-linecap="round"/>' + zeichen('é', 62, 178, 24, -8) + zeichen('ç', 164, 178, 24, 8),
  }[fach] || '';
  return '<svg class="boss ' + klasse + '" viewBox="0 0 240 240" aria-hidden="true"><defs><radialGradient id="' + id + 'g" cx=".36" cy=".26" r=".95"><stop offset="0" stop-color="' + hell + '"/><stop offset=".5" stop-color="' + mittel + '"/><stop offset="1" stop-color="' + dunkel + '"/></radialGradient><linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7e0"/><stop offset="1" stop-color="' + akz + '"/></linearGradient></defs>' +
    '<ellipse cx="120" cy="222" rx="70" ry="11" fill="#000" opacity=".38"/><g class="b-ganz">' +
    '<g class="b-arm l"><path d="M50 138 Q18 140 16 110" stroke="' + tief + '" stroke-width="21" fill="none" stroke-linecap="round"/><path d="M50 138 Q18 140 16 110" stroke="' + mittel + '" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="16" cy="106" r="14" fill="' + hell + '" stroke="' + tief + '" stroke-width="4"/></g><g class="b-arm r"><path d="M190 138 Q222 140 224 110" stroke="' + tief + '" stroke-width="21" fill="none" stroke-linecap="round"/><path d="M190 138 Q222 140 224 110" stroke="' + mittel + '" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="224" cy="106" r="14" fill="' + hell + '" stroke="' + tief + '" stroke-width="4"/></g>' +
    '<path d="M88 200 v16 M152 200 v16" stroke="' + tief + '" stroke-width="24" stroke-linecap="round"/><path d="M88 198 v14 M152 198 v14" stroke="' + dunkel + '" stroke-width="15" stroke-linecap="round"/>' +
    (fach === 'fr' && horn === 2 ? '' : hoerner) + K + '<g class="b-augen">' + orte.map((o) => auge(...o)).join('') + '</g><g class="b-braue">' + braue + '</g><g class="b-aua">' + orte.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 3) + '" fill="#fff" stroke="' + tief + '" stroke-width="4"/>' + kreuz(x, y, r * 0.5)).join('') + '</g>' +
    '<g class="b-grins"><path d="M84 144 Q120 158 156 144 Q152 182 120 182 Q88 182 84 144Z" fill="#1a0c1c" stroke="' + tief + '" stroke-width="4" stroke-linejoin="round"/><path d="M92 148 l9 12 l10 -9 l9 11 l9 -11 l10 9 l9 -12 Q120 156 92 148Z" fill="#fff"/><path d="M102 174 Q120 164 138 174 Q128 181 120 181 Q110 181 102 174Z" fill="#ff6b81"/></g>' +
    '<g class="b-oh"><ellipse cx="120" cy="162" rx="15" ry="17" fill="#1a0c1c" stroke="' + tief + '" stroke-width="4"/><ellipse cx="120" cy="170" rx="8" ry="6" fill="#ff6b81"/></g>' +
    '<g class="b-sterne"><path d="M60 30 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z M176 22 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z M120 4 l3 7 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1z" fill="#ffd166"/></g></g></svg>';
}

// Gegner mit Lebensbalken für die Übungsrunde (oben rechts über der Aufgabe)
export function duellHtml(def, hp, max, kopf = '') {
  return '<div class="pf-duell"><div class="pf-duell-l">' + kopf + '<div class="pf-hp duell"><i style="width:' + Math.round(Math.max(0, hp) / max * 100) + '%"></i><span>❤️ ' + Math.max(0, hp) + ' / ' + max + '</span></div></div><div class="pf-duell-b">' + bossBild(def, hp <= 0 ? 'ko' : '') + '<b class="pf-schaden"></b></div></div>';
}
export function bossReaktion(el, art, { text = '', hp = null, max = 1, von = null, ruhig = false } = {}) {
  const d = el && el.querySelector('.pf-duell-b, .pf-boss-buehne'); if (!d) return;
  const b = d.querySelector('.boss'), t = d.querySelector('.pf-schaden');
  const los = () => { b.classList.remove('hit', 'lacht'); void b.getBoundingClientRect(); b.classList.add(art); if (t && text) { t.textContent = text; t.className = 'pf-schaden an'; } if (hp != null) { const i = el.querySelector('.pf-hp > i'), s = el.querySelector('.pf-hp > span'); if (i) i.style.width = Math.round(Math.max(0, hp) / max * 100) + '%'; if (s) s.textContent = '❤️ ' + Math.max(0, hp) + ' / ' + max; } };
  if (art !== 'hit' || !von || ruhig || !b.animate) { los(); return; }
  // Funken fliegen von der richtigen Antwort zum Gegner
  const a = von.getBoundingClientRect(), z = d.getBoundingClientRect(), g = el.getBoundingClientRect(), x0 = a.left + a.width / 2 - g.left, y0 = a.top + a.height / 2 - g.top, x1 = z.left + z.width / 2 - g.left, y1 = z.top + z.height * 0.55 - g.top;
  for (let i = 0; i < 9; i++) { const f = document.createElement('i'); f.className = 'pf-funke'; f.style.left = x0 + 'px'; f.style.top = y0 + 'px'; el.appendChild(f); const w = (Math.random() - 0.5) * 150, v = -30 - Math.random() * 70, dx = x1 - x0, dy = y1 - y0;
    const an = f.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: 'translate(' + (dx * 0.4 + w) + 'px,' + (dy * 0.4 + v) + 'px) scale(1.3)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.5)', opacity: 0.9 }], { duration: 330 + i * 16, easing: 'cubic-bezier(.4,0,.7,1)' }); an.onfinish = () => f.remove(); }
  setTimeout(() => { if (b.isConnected) los(); }, 330);
}
