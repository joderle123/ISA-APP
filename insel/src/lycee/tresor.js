// 🔐 Tresor im CDI (25.12.2026): Zahlenkarten mit +, −, ×, ÷ verbinden, bis der Code entsteht. Die Tür geht auf, drinnen liegt ein Fundstück für die Sammlung.
// Lernsinn: Kopfrechnen, Umkehren, Ausprobieren. Es gibt viele Wege, keine Uhr und keine Strafe. Tipp zeigt den nächsten Schritt. Keine Jetons.
// Spielstand: S.merke.tresor = { auf: { l, m, s }, fund: [ids] }
import * as THREE from 'three';
import { KAMMER, tresorBuehne } from './tresor-3d.js';
import { STUFEN, rechne, zeile, wege, aufgabe } from './tresor-rechnen.js';
export const FUND = {
  l: [['ente', '🦆', 'Badeente'], ['socke', '🧦', 'Einzelne Socke'], ['kaese', '🧀', 'Alter Käse'], ['ballon', '🎈', 'Letzter Luftballon'], ['kaktus', '🌵', 'Kaktus mit Namen'], ['wuerfel', '🎲', 'Würfel ohne Sechs'], ['moehre', '🥕', 'Karotte von gestern'], ['teddy', '🧸', 'Teddy der Direktion']],
  m: [['hut', '🎩', 'Zauberhut'], ['kompass', '🧭', 'Kompass nach Süden'], ['geige', '🎻', 'Stumme Geige'], ['magnet', '🧲', 'Magnet für Ausreden'], ['puzzle', '🧩', 'Fehlendes Puzzleteil'], ['flamingo', '🦩', 'Garten-Flamingo'], ['eis', '🧊', 'Eiswürfel von 1987'], ['roboter', '🤖', 'Roboter ohne Akku']],
  s: [['dino', '🦖', 'Mini-Dino'], ['krone', '👑', 'Krone aus der Theater-AG'], ['ufo', '🛸', 'Kleines Ufo'], ['geist', '👻', 'Schulgeist'], ['kopf', '🗿', 'Steinkopf mit Meinung'], ['fernrohr', '🔭', 'Fernrohr ins Lehrerzimmer'], ['kristall', '🔮', 'Kugel mit den Prüfungsfragen'], ['diamant', '💎', 'Der echte Diamant']],
};
const NAME = { l: 'Leicht', m: 'Mittel', s: 'Schwer' }, ALLE = [...FUND.l, ...FUND.m, ...FUND.s];

// Der Tresor im Raum: steht an der Wand, Tür zeigt nach -x
export function tresorModell(scene, x, z) {
  const g = new THREE.Group(), M = (c, r, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), teil = (geo, mat, px, py, pz) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const stahl = M('#3d5a80', 0.45, 0.35), dunkel = M('#24384f', 0.5, 0.35), gold = M('#e9b949', 0.3, 0.7);
  teil(new THREE.BoxGeometry(0.7, 1.05, 0.95), dunkel, 0, 0.58, 0); teil(new THREE.BoxGeometry(0.06, 0.92, 0.82), stahl, -0.36, 0.58, 0);
  for (const [dy, dz] of [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]]) { const n = teil(new THREE.SphereGeometry(0.022, 8, 6), gold, -0.395, 0.58 + dy, dz); n.castShadow = false; }
  const rad = teil(new THREE.TorusGeometry(0.15, 0.022, 8, 24), gold, -0.45, 0.52, 0.1); rad.rotation.y = Math.PI / 2; const nabe = teil(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 14), gold, -0.42, 0.52, 0.1); nabe.rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const s = teil(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 6), gold, -0.45, 0.52, 0.1); s.rotation.x = i * Math.PI / 3; }
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const k = c.getContext('2d'); k.fillStyle = '#0c1a12'; k.fillRect(0, 0, 256, 96); k.fillStyle = '#7dff9a'; k.font = 'bold 74px monospace'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('? ? ?', 128, 52); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const an = teil(new THREE.PlaneGeometry(0.44, 0.165), new THREE.MeshBasicMaterial({ map: t }), -0.393, 0.89, 0); an.rotation.y = -Math.PI / 2; an.castShadow = false;
  for (const dz of [-0.38, 0.38]) teil(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10), dunkel, -0.22, 0.04, dz);
  g.position.set(x, 0, z); g.name = 'tresor'; scene.add(g); return g;
}

export function tresorSpiel({ ui, zustand, sichern, ton, vib = () => {}, platz, klang }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.tresor = S.merke.tresor || { auf: { l: 0, m: 0, s: 0 }, fund: [] };
    const k = ui.ebeneAuf('tresor', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="tsr-box"><div class="tsr-safe p3-frei"></div><div class="tsr-seite"></div></div>');
    const q = (s) => k.querySelector(s), safe = q('.tsr-safe'), seite = q('.tsr-seite'); let stufe = null, A = null, karten = [], wahl = -1, zei = '', zuege = [], hilf = null, zu = false, nid = 0; const P3 = platz.auf({ karte: k, ort: KAMMER, licht: [0.8, 0.45, 0.4, 2] }), B3 = tresorBuehne(P3, { klang }); B3.regal(ALLE, M.fund); P3.bild = B3.bild;
    const code = (t) => B3.code(t);
    const sammlung = () => '<div class="tsr-regal" aria-label="Fundstücke">' + ALLE.map(([id, sy, n]) => (M.fund.includes(id) ? '<span class="da" title="' + n + '">' + sy + '</span>' : '<span></span>')).join('') + '</div>';
    function menue() { stufe = null; zu = false; safe.classList.remove('auf'); B3.regal(ALLE, M.fund); B3.zu(); code('? ? ?');
      seite.innerHTML = '<h2>🔐 Tresor</h2><p>Verbinde Zahlenkarten, bis der Code stimmt. In jedem Tresor liegt etwas.</p><div class="tsr-stufen">' + Object.keys(NAME).map((s) => '<button type="button" data-s="' + s + '"><b>' + NAME[s] + '</b><small>' + STUFEN[s].karten + ' Karten · ' + STUFEN[s].zeichen.join(' ') + '</small><span>' + FUND[s].filter((f) => M.fund.includes(f[0])).length + '/8</span></button>').join('') + '</div><h3>Fundstücke ' + M.fund.length + ' von ' + ALLE.length + '</h3>' + sammlung(); }
    function neu(s) { stufe = s; A = aufgabe(s); zurueck(); safe.classList.remove('auf'); B3.zu(); zu = false; hilf = null; code(A.ziel); zeig(); ton('klack'); }
    function zurueck() { karten = A.karten.map((w) => ({ w, id: nid++ })); zuege = []; wahl = -1; zei = ''; }
    function zeig(text = '') {
      seite.innerHTML = '<div class="tsr-kopf"><b>Mach daraus ' + A.ziel + '</b><small>Du musst nicht alle Karten brauchen.</small></div><div class="tsr-karten">' + karten.map((c, i) => '<button type="button" data-k="' + i + '" class="' + (i === wahl ? 'an ' : '') + (c.neu ? 'neu ' : '') + (hilf && hilf.includes(c.id) ? 'hilf' : '') + '" aria-pressed="' + (i === wahl) + '">' + c.w + '</button>').join('') + '</div><div class="tsr-zeichen">' + STUFEN[stufe].zeichen.map((z) => '<button type="button" data-z="' + z + '" class="' + (z === zei ? 'an' : '') + '" aria-pressed="' + (z === zei) + '">' + z + '</button>').join('') + '</div><div class="tsr-text" role="status">' + (text || (wahl < 0 ? 'Tipp auf eine Karte.' : !zei ? 'Jetzt ein Rechenzeichen.' : 'Und die zweite Karte.')) + '</div><div class="tsr-zuege">' + zuege.map((z) => '<span>' + z.t + '</span>').join('') + '</div><div class="tsr-kn"><button type="button" data-a="weg"' + (zuege.length ? '' : ' disabled') + '>↩︎ Zurück</button><button type="button" data-a="tipp">💡 Tipp</button><button type="button" data-a="neu">Anderer Code</button></div>';
      for (const c of karten) c.neu = false; hilf = null;
    }
    function verbinde(i, j) {
      const a = karten[i], b = karten[j], e = rechne(a.w, zei, b.w);
      if (e === null) { B3.falsch(); const t = zei === '÷' ? 'Das geht nicht ohne Rest auf.' : 'Das ergibt 0. Damit geht es nicht weiter.'; zei = ''; zeig(t); return; }
      zuege.push({ t: zeile(a.w, zei, b.w), davor: karten }); karten = karten.filter((_, n) => n !== i && n !== j); karten.push({ w: e, id: nid++, neu: true }); wahl = -1; zei = '';
      if (e === A.ziel) return offen(); B3.zwischen(e); vib(8);
      if (karten.length === 1) { zeig('Das ist ' + e + '. Geh einen Schritt zurück und probier einen anderen Weg.'); return; }
      wahl = karten.length - 1; zeig();
    }
    function offen() {
      zu = true; M.auf[stufe] = (M.auf[stufe] || 0) + 1; const rest = FUND[stufe].filter((f) => !M.fund.includes(f[0])), f = rest.length ? rest[Math.floor(Math.random() * rest.length)] : FUND[stufe][Math.floor(Math.random() * 8)]; if (rest.length) M.fund.push(f[0]); sichern();
      safe.classList.add('auf'); vib(25); B3.auf(ALLE.indexOf(f), f, !!rest.length, () => { if (rest.length && k.isConnected) ui.konfetti(60); });
      const anders = A.weg.length < zuege.length ? A.weg : null;
      seite.innerHTML = '<div class="tsr-kopf"><b>Offen!</b><small>' + (rest.length ? 'Neu in deiner Sammlung: ' + f[2] : 'Das hast du schon: ' + f[2]) + '</small></div><div class="tsr-zuege gross">' + zuege.map((z) => '<span>' + z.t + '</span>').join('') + '</div>' + (anders ? '<div class="tsr-anders"><small>Es ging auch kürzer:</small>' + anders.map((s) => '<span>' + zeile(...s) + '</span>').join('') + '</div>' : '') + '<h3>Fundstücke ' + M.fund.length + ' von ' + ALLE.length + '</h3>' + sammlung() + '<div class="tsr-kn"><button type="button" data-a="menue">Andere Stufe</button><button type="button" class="tsr-los" data-a="neu">Nächster Tresor</button></div>'; }
    function tipp() { const w = wege(karten.map((c) => c.w), STUFEN[stufe].zeichen).get(A.ziel); if (!w) { zeig('Von hier geht es nicht mehr. Geh einen Schritt zurück.'); return; }
      const [a, z, b] = w[0], i = karten.findIndex((c) => c.w === a), j = karten.findIndex((c, n) => n !== i && c.w === b); hilf = [karten[i].id, karten[j].id]; wahl = -1; zei = ''; zeig('Probier diese zwei Karten mit ' + z); }
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.a === 'zu') ui.ebeneZu(); else if (d.s) neu(d.s); else if (d.a === 'menue') menue(); else if (d.a === 'neu') neu(stufe); else if (zu) return;
      else if (d.k !== undefined) { const i = +d.k; if (wahl === i) { wahl = -1; zei = ''; } else if (wahl >= 0 && zei) { verbinde(wahl, i); return; } else wahl = i; ton('klick'); zeig(); }
      else if (d.z) { if (wahl < 0) { zeig('Zuerst eine Karte.'); return; } zei = zei === d.z ? '' : d.z; ton('klick'); zeig(); }
      else if (d.a === 'weg') { const z = zuege.pop(); if (z) { karten = z.davor; wahl = -1; zei = ''; const l = zuege.length ? karten[karten.length - 1].w : null; B3.zwischen(l, false); zeig(); } } else if (d.a === 'tipp') tipp(); });
    const wache = setInterval(() => { if (k.isConnected) return; clearInterval(wache); klang.still(); B3.ende(); P3.zu(); sichern(); fertig(M); }, 150); menue(); k.__tr = { get A() { return A; }, get karten() { return karten.map((c) => c.w); }, B3, setze: (x) => { A = x; zurueck(); code(A.ziel); zeig(); } };
  });
}
