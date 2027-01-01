// Duell per Code: gleiche Aufgaben für zwei Geräte, ohne Server, Konto oder Namen. Im Code stehen nur Spiel, Thema, Aufgabensatz und fünf Ergebnisse.
const ZIFFERN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // ohne I, O, 0 und 1 (leicht zu verwechseln)
export const SPIELE = { globus: 0, augen: 1, jahr: 2, kasse: 3, lux: 4 };
// 50 Bit: Spiel 3, Thema 4, Satz 8, fünf Werte zu 6, Prüfsumme 5
const summe = (b) => { let h = 7; for (const x of b) h = (h * 33 + (x === '1' ? 5 : 2)) % 9973; return h % 32; }, bits = (n, w) => n.toString(2).padStart(w, '0');
export function codeAus({ spiel, thema, satz, werte }) { const b = bits(SPIELE[spiel], 3) + bits(thema, 4) + bits(satz, 8) + werte.map((w) => bits(Math.max(0, Math.min(63, w)), 6)).join(''), g = b + bits(summe(b), 5); let s = ''; for (let i = 0; i < 50; i += 5) s += ZIFFERN[parseInt(g.slice(i, i + 5), 2)]; return s.slice(0, 5) + '-' + s.slice(5); }
export function codeLesen(text) { const s = String(text).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/0/g, 'Q').replace(/1/g, 'L').replace(/I/g, 'L').replace(/O/g, 'Q'); if (s.length !== 10) return null; let b = ''; for (const c of s) { const i = ZIFFERN.indexOf(c); if (i < 0) return null; b += bits(i, 5); } if (parseInt(b.slice(45), 2) !== summe(b.slice(0, 45))) return null; const n = (a, w) => parseInt(b.slice(a, a + w), 2), spiel = Object.keys(SPIELE).find((x) => SPIELE[x] === n(0, 3)); return spiel ? { spiel, thema: n(3, 4), satz: n(7, 8), werte: [0, 1, 2, 3, 4].map((i) => n(15 + i * 6, 6)) } : null; }
// Zufall aus dem Aufgabensatz: auf jedem Gerät dieselbe Folge
export function folge(satz) { let a = (satz + 1) * 0x9e3779b1 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Kilometer ↔ 6 Bit (0 = Treffer, darüber gleichmäßig in Prozent: rund 13 % je Stufe)
const STUFE = 1.13; export const kmStufe = (d) => (d < 1 ? 0 : Math.max(1, Math.min(63, 1 + Math.round(Math.log(Math.max(1, d / 10)) / Math.log(STUFE))))), stufeKm = (n) => (n ? 10 * Math.pow(STUFE, n - 1) : 0);
// Bausteine fürs Fenster: Eingabefeld, eigener Code zum Weitergeben, Bedienung
export const codeFeld = (falsch, text, wert = '') => '<form class="gl-code"><input type="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="14" placeholder="ABCDE-FGHJK" aria-label="Code" value="' + wert.replace(/[^A-Za-z0-9 -]/g, '') + '"><button type="submit">' + 'Los' + '</button></form><p class="gl-codetext" role="status">' + (falsch ? 'Der Code stimmt nicht. Schau noch einmal genau hin.' : text) + '</p>';
export const codeKnopf = (c) => '<button type="button" class="gl-meincode" data-kopie="' + c + '" aria-label="Code kopieren">' + c + '</button>';
export function codeBedienung(k, ui, spiel, gut, schlecht) {   // gut(g): Runde beginnt, schlecht(text): Feld neu zeigen
  k.addEventListener('submit', (e) => { e.preventDefault(); const f = k.querySelector('.gl-code input'), v = f.value, g = codeLesen(v); if (g && g.spiel === spiel) { f.blur(); gut(g); } else schlecht(v); });
  for (const w of ['keydown', 'keyup']) k.addEventListener(w, (e) => { if (e.target.closest && e.target.closest('.gl-code input') && e.key !== 'Escape') e.stopPropagation(); });
  k.addEventListener('click', (e) => { const b = e.target.closest('[data-kopie]'); if (!b) return; const c = b.dataset.kopie; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(() => ui.toast('<b>📨 Code kopiert</b><span>' + c + '</span>'), () => {}); });
}
