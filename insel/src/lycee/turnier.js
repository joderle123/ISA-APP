// 🏅 Klassen-Turnier (25.12.2026): 2 bis 8 Personen an einem Gerät. Jede Person spielt zwei Spiele, dann treffen sich die zwei Besten im Finale.
// Wer wartet, tippt vor jedem Spiel, wer gewinnt (1 Punkt). So sind alle bis zum Schluss dabei, niemand scheidet nach einem Spiel aus.
// Namen bleiben nur bis zum Neuladen im Speicher, sie werden nirgends abgelegt. Keine Jetons.
import { esc } from './kurs/rahmen.js';

const TIERE = [['🦊', 'Fuchs'], ['🐼', 'Panda'], ['🦁', 'Löwe'], ['🐸', 'Frosch'], ['🦉', 'Eule'], ['🐺', 'Wolf'], ['🦈', 'Hai'], ['🐙', 'Krake']];
const misch = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Spielplan: ein Ring aus allen Personen. Jede Kante ist ein Spiel, also spielt jede Person genau zweimal; erst die geraden Kanten, dann die ungeraden.
export function plan(n) {
  if (n === 2) return [[0, 1], [1, 0]];
  const k = Array.from({ length: n }, (_, i) => [i, (i + 1) % n]); return k.filter((_, i) => i % 2 === 0).concat(k.filter((_, i) => i % 2));
}
export const rangliste = (P) => P.slice().sort((a, b) => b.p - a.p || b.siege - a.siege || b.tipps - a.tipps || a.los - b.los);

export function createKlassenTurnier({ root, ui, audio, ton, vib, input, steuerung, spiele, spiel }) {
  let el = null, taste = null, laeuft = false, L = { n: 4, namen: TIERE.map((t) => t[1]), wahl: 'kicker' };
  const zeig = (h) => {
    if (!el) {
      el = document.createElement('div'); el.className = 'tr ktu' + (steuerung.wenigBewegung ? ' ruhig' : '');
      el.innerHTML = '<div class="tr-kopf"><button type="button" class="tr-zu" aria-label="Schließen">✕</button><b class="tr-titel">🏅 Klassen-Turnier</b><div class="tr-werte"></div></div><div class="tr-feld rollt"></div>';
      document.body.appendChild(el); root.classList.add('tr-an'); input.setEnabled(false); steuerung.frei = false;
      taste = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); el.querySelector('.tr-zu').click(); } }; document.addEventListener('keydown', taste, true);
    }
    const f = el.querySelector('.tr-feld'); f.innerHTML = '<div class="ktu-blatt">' + h + '</div>'; f.scrollTop = 0; return f;
  };
  const weg = () => { if (!el) return; el.remove(); el = null; document.removeEventListener('keydown', taste, true); root.classList.remove('tr-an'); input.setEnabled(true); steuerung.frei = true; };
  // wartet auf einen Knopf mit data-w; „weg“ = ✕
  const klick = () => new Promise((ok) => { const f = (e) => { const b = e.target.closest('.tr-zu,[data-w]'); if (!b || !el || b.disabled) return; el.removeEventListener('click', f); audio.play('click'); ok(b.classList.contains('tr-zu') ? 'weg' : b.dataset.w); }; el.addEventListener('click', f); });
  const wer = (p, x = '') => '<span class="ktu-wer ' + x + '"><i>' + p.sy + '</i><b>' + esc(p.name) + '</b></span>';
  const knopf = (w, t, x = 'haupt') => '<button type="button" class="tr-btn ' + x + '" data-w="' + w + '">' + t + '</button>';

  async function aufbau() {
    const S = spiele(); if (!S.length) return null; if (!S.some((x) => x.tu === L.wahl)) L.wahl = S[0].tu;
    for (;;) {
      const zahl = L.n === 2 ? 3 : L.n + 1;
      const f = zeig('<h2>Wer spielt mit?</h2><p class="ktu-hin">Jede Person spielt zwei Spiele. Die zwei Besten spielen das Finale. Wer wartet, tippt mit.</p>' +
        '<div class="ktu-anzahl"><button type="button" data-w="-" aria-label="weniger"' + (L.n <= 2 ? ' disabled' : '') + '>−</button><strong>' + L.n + '</strong><button type="button" data-w="+" aria-label="mehr"' + (L.n >= 8 ? ' disabled' : '') + '>+</button><span>Personen</span></div>' +
        '<div class="ktu-leute">' + TIERE.slice(0, L.n).map((t, i) => '<label><i>' + t[0] + '</i><input type="text" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" data-i="' + i + '" value="' + esc(L.namen[i]) + '" aria-label="Name"></label>').join('') + '</div>' +
        '<p class="ktu-klein">Namen antippen und ändern, wenn ihr wollt. Sie werden nicht gespeichert.</p>' +
        '<h3>Was spielt ihr?</h3><div class="ktu-spiele">' + S.concat(S.length > 1 ? [{ tu: 'mix', sy: '🎲', name: 'Gemischt' }] : []).map((x) => '<button type="button" data-w="s:' + x.tu + '" class="' + (x.tu === L.wahl ? 'an' : '') + '" aria-pressed="' + (x.tu === L.wahl) + '"><i>' + x.sy + '</i><b>' + x.name + '</b></button>').join('') + '</div>' +
        '<div class="ktu-unten">' + knopf('los', 'Auslosen') + '<small>' + zahl + ' kurze Spiele</small></div>');
      f.querySelectorAll('input').forEach((e) => { e.oninput = () => { L.namen[Number(e.dataset.i)] = e.value; }; e.onfocus = () => e.select(); e.onkeydown = (k) => { k.stopPropagation(); if (k.key === 'Enter') e.blur(); }; });
      const w = await klick(); if (w === 'weg') return null;
      if (w === '-' || w === '+') L.n = Math.max(2, Math.min(8, L.n + (w === '+' ? 1 : -1)));
      else if (w.startsWith('s:')) L.wahl = w.slice(2);
      else { for (let i = 0; i < 8; i++) L.namen[i] = L.namen[i].trim() || TIERE[i][1]; return S; }
    }
  }
  const tabelle = (P, n = 0) => '<ol class="ktu-tab">' + rangliste(P).map((p, i) => '<li class="' + (i < n ? 'vorn' : '') + '"><em>' + (i + 1) + '</em>' + wer(p) + '<small>' + p.siege + (p.siege === 1 ? ' Sieg' : ' Siege') + ' · ' + p.tipps + (p.tipps === 1 ? ' Tipp richtig' : ' Tipps richtig') + '</small><strong>' + p.p + '<small> Punkte</small></strong></li>').join('') + '</ol>';

  async function einSpiel(P, a, b, sp, titel, rest) {
    const wart = P.filter((p) => p !== a && p !== b), tipp = new Map();
    for (;;) {   // Ansage und Tipps
      const f = zeig('<p class="ktu-kopf">' + titel + ' · ' + sp.sy + ' ' + sp.name + '</p><div class="ktu-gegen"><div class="blau">' + wer(a, 'gross') + '<small>Blau</small></div><strong>gegen</strong><div class="rot">' + wer(b, 'gross') + '<small>Rot</small></div></div>' +
        (wart.length ? '<h3>Wer gewinnt? Alle anderen tippen.</h3><div class="ktu-tipps">' + wart.map((p) => { const i = P.indexOf(p); return '<div>' + wer(p) + '<button type="button" class="blau" data-w="t:' + i + ':a" aria-label="' + esc(p.name + ': ' + a.name) + '">' + a.sy + '</button><button type="button" class="rot" data-w="t:' + i + ':b" aria-label="' + esc(p.name + ': ' + b.name) + '">' + b.sy + '</button></div>'; }).join('') + '</div>' : '') +
        '<div class="ktu-unten">' + knopf('los', 'Spiel starten') + '<small>' + rest + '</small></div>');
      let w = ''; while (w !== 'los') {
        w = await klick(); if (w === 'weg') return false;
        if (w.startsWith('t:')) { const [, i, s] = w.split(':'); tipp.set(P[Number(i)], s === 'a' ? a : b); f.querySelectorAll('[data-w^="t:' + i + ':"]').forEach((k) => k.classList.toggle('an', k.dataset.w === w)); }
      }
      break;
    }
    let sieger = null;
    for (;;) {
      weg(); let r = null; try { r = await spiel(sp.e, [a.name, b.name]); } catch (e) { console.error('Klassen-Turnier', e); }
      if (r) { sieger = r === 'blau' ? a : b; break; }
      zeig('<h2>Das Spiel wurde nicht beendet.</h2><p class="ktu-hin">Wie geht es weiter?</p><div class="ktu-wahl">' + knopf('neu', 'Nochmal spielen') + knopf('a', wer(a) + ' gewinnt', '') + knopf('b', wer(b) + ' gewinnt', '') + '</div>');
      const w = await klick(); if (w === 'weg') return false; if (w === 'a') { sieger = a; break; } if (w === 'b') { sieger = b; break; }
    }
    sieger.p += 3; sieger.siege++; const treffer = [...tipp].filter(([, x]) => x === sieger).map(([p]) => p); for (const p of treffer) { p.p++; p.tipps++; }
    return { sieger, treffer };
  }

  async function start() {
    if (laeuft) return; laeuft = true;
    try {
      let S = await aufbau(); if (!S) return;
      for (;;) {
        const P = misch(TIERE.slice(0, L.n).map((t, i) => ({ sy: t[0], name: L.namen[i], p: 0, siege: 0, tipps: 0, los: Math.random() }))), SPIEL = plan(P.length);
        const art = (i) => (L.wahl === 'mix' ? S[i % S.length] : S.find((x) => x.tu === L.wahl)); if (L.wahl === 'mix') S = misch(S);
        let ab = false;
        for (let i = 0; i < SPIEL.length; i++) {
          const [x, y] = SPIEL[i], r = await einSpiel(P, P[x], P[y], art(i), 'Partie ' + (i + 1), i < SPIEL.length - 1 ? 'Danach: ' + P[SPIEL[i + 1][0]].name + ' gegen ' + P[SPIEL[i + 1][1]].name : 'Danach: das Finale');
          if (!r) { ab = true; break; }
          ton('melodie2'); const letzte = i === SPIEL.length - 1;
          zeig('<h2>' + r.sieger.sy + ' ' + esc(r.sieger.name) + ' gewinnt</h2><p class="ktu-hin">' + (r.treffer.length ? 'Richtig getippt: ' + r.treffer.map((p) => p.sy + ' ' + esc(p.name)).join(', ') : P.length > 2 ? 'Diesmal lag kein Tipp richtig.' : '') + '</p>' + tabelle(P, 2) + '<div class="ktu-unten">' + knopf('w', letzte ? 'Zum Finale' : 'Nächstes Spiel') + '</div>');
          if (await klick() === 'weg') { ab = true; break; }
        }
        if (ab) return;
        const [a, b] = rangliste(P), f = await einSpiel(P, a, b, art(SPIEL.length), '🏆 Finale', 'Wer hier gewinnt, gewinnt das Turnier'); if (!f) return;
        const zweite = f.sieger === a ? b : a, tipper = P.filter((p) => p.tipps).sort((p, q) => q.tipps - p.tipps), beste = tipper.filter((p) => p.tipps === tipper[0].tipps);
        ton('melodie2'); vib([30, 40, 30, 40, 80]); ui.konfetti(120);
        const dritte = rangliste(P.filter((p) => p !== f.sieger && p !== zweite))[0];
        zeig('<h2>🏆 ' + esc(f.sieger.name) + ' gewinnt das Turnier</h2><div class="ktu-podest"><div class="zwei">' + wer(zweite, 'gross') + '<em>2</em></div><div class="eins">' + wer(f.sieger, 'gross') + '<em>1</em></div>' + (dritte ? '<div class="drei">' + wer(dritte, 'gross') + '<em>3</em></div>' : '') + '</div>' +
          (beste.length && P.length > 2 ? '<p class="ktu-hin">🔮 Beste Tipps: ' + beste.map((p) => p.sy + ' ' + esc(p.name)).join(', ') + ' (' + beste[0].tipps + ' richtig)</p>' : '') +
          '<div class="ktu-unten">' + knopf('fertig', 'Fertig', '') + knopf('neu', 'Neues Turnier') + '</div>');
        if (await klick() !== 'neu') return;
        S = await aufbau(); if (!S) return;
      }
    } finally { weg(); laeuft = false; }
  }
  return { start, offen: () => laeuft };
}
