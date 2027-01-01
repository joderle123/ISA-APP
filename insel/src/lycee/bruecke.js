// 🌉 Brückenbau in der Werkstatt (25.12.2026): Brücke mit Budget planen, testen, sehen, welcher Balken bricht, verbessern.
// Lernsinn: Dreiecke halten, Vierecke nicht; Kosten überschlagen; aus einem Bruch lernen statt aufgeben. Jetons: alltag.js.
// Rechnung: bruecke-rechnen.js. Spielstand: S.merke.bruecke = { offen, plan: { id: [Balken] }, st: { id: Sterne }, k: { id: Kosten }, tests }
import { FLUSS, brueckenBuehne } from './bruecke-3d.js';
import { STUFEN, ARTEN, laenge, kosten, gleich, erlaubt, strasseGanz, pruefstand, sterne } from './bruecke-rechnen.js';
const FARBE = ['#4a5163', '#c98a4b', '#7fa9d6'];

export function brueckenbau({ ui, zustand, sichern, ton, vib = () => {}, platz, klang }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.bruecke = S.merke.bruecke || { offen: 0, plan: {}, st: {}, k: {}, tests: 0 };
    let nr = Math.max(0, STUFEN.findIndex((s) => !M.st[s.id])), art = 0, st, plan, sim = null, zieh = null, zurueck = [], bruch = null, brueche = 0, endeT = 0;
    const k = ui.ebeneAuf('bruecke', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="br-in p3-spiel"><div class="p3-tafel br-kopf"><h2></h2><div class="br-geld"></div><div class="br-stufen"></div></div>' +
      '<div class="p3-frei br-flaeche"></div><div class="br-fuss"><div class="br-info" role="status"></div>' +
      '<div class="br-leiste"><div class="br-arten">' + ARTEN.map((a, i) => '<button type="button" data-m="' + i + '" style="--f:' + FARBE[i] + '"><b>' + a.name + '</b><small>' + a.preis + ' € pro Meter</small></button>').join('') + '<button type="button" data-m="-1" style="--f:#e0584f"><b>Entfernen</b><small>Balken antippen</small></button></div>' +
      '<div class="br-tun"><button type="button" data-a="undo">' + '↩ Zurück' + '</button><button type="button" data-a="leer">' + 'Leeren' + '</button><button type="button" class="br-test" data-a="test"></button></div></div></div></div>');
    const $ = (q) => k.querySelector(q), cv = $('.br-flaeche'), P3 = platz.auf({ karte: k, ort: FLUSS, licht: [1.15, 0.5, 0.6, 2.3] }), B3 = brueckenBuehne(P3, { klang });
    const info = (t, art2 = '') => { const e = $('.br-info'); e.textContent = t; e.className = 'br-info ' + art2; };
    function zeig() {
      const g = kosten(plan), zuviel = g > st.geld; $('h2').textContent = st.name;
      $('.br-stufen').innerHTML = STUFEN.map((s, i) => { const auf = i === 0 || M.st[STUFEN[i - 1].id] || M.st[s.id]; return '<button type="button" data-s="' + i + '" class="' + (i === nr ? 'an' : '') + '"' + (auf ? '' : ' disabled') + ' aria-label="' + s.name + '">' + (auf ? i + 1 : '🔒') + '<small>' + '★'.repeat(M.st[s.id] || 0) + '</small></button>'; }).join('');
      $('.br-geld').innerHTML = '<b class="' + (zuviel ? 'zu' : '') + '">' + g + ' €</b> von ' + st.geld + ' €<small>★★★ bis ' + st.stern + ' €</small>'; k.querySelectorAll('[data-m]').forEach((b) => { b.classList.toggle('an', +b.dataset.m === art); b.hidden = +b.dataset.m === 2 && !st.stahl; });
      const t = $('.br-test'); t.textContent = sim ? (sim.ergebnis ? '✏️ Weiterbauen' : '⏹ Anhalten') : '▶ Testen'; $('[data-a="undo"]').disabled = !zurueck.length || !!sim; $('[data-a="leer"]').disabled = !!sim || !plan.length;
    }
    function lade(i) { nr = i; st = STUFEN[i]; plan = (M.plan[st.id] || []).filter((b) => erlaubt(st, b)); M.plan[st.id] = plan; zurueck = []; sim = null; bruch = null; brueche = 0; endeT = 0; if (art === 2 && !st.stahl) art = 1; zeig(); B3.lade(st); B3.plan(plan); info(plan.length ? 'Weiter an deiner Brücke bauen oder testen.' : 'Zieh von einem Punkt zum nächsten. Bau zuerst die Straße, dann die Stützen.'); }
    const merken = () => { zurueck.push(JSON.stringify(plan)); if (zurueck.length > 60) zurueck.shift(); bruch = null; };
    const setzeN = (p, neu) => { plan = M.plan[st.id] = p; sichern(); zeig(); B3.plan(plan, neu); };
    // ---------- Bauen: von Punkt zu Punkt ziehen ----------
    const punkte = () => { const l = st.fest.map((f) => f.slice()); for (const b of plan) for (const q of [[b[0], b[1]], [b[2], b[3]]]) if (!l.some((f) => f[0] === q[0] && f[1] === q[1])) l.push(q); return l; };
    const ort = (e) => B3.punkt(e);
    const nah = (x, y) => { let b = null, d = 0.75; for (const p of punkte()) { const e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; b = p; } } return b; };
    function ziel(von, x, y) { let best = null, d = 1e9; for (let i = Math.max(0, von[0] - 2); i <= Math.min(st.weite, von[0] + 2); i++) for (let j = von[1] - 2; j <= von[1] + 2; j++) { const b = [von[0], von[1], i, j, art]; if (!erlaubt(st, b) || (art === 0 && j !== von[1])) continue; const e = Math.hypot(i - x, j - y); if (e < d) { d = e; best = b; } } return best && Math.hypot(x - von[0], y - von[1]) > 0.45 ? best : null; }
    const treffer = (x, y) => { let b = -1, d = 0.4; plan.forEach((q, i) => { const dx = q[2] - q[0], dy = q[3] - q[1], u = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / (dx * dx + dy * dy))), e = Math.hypot(q[0] + dx * u - x, q[1] + dy * u - y); if (e < d) { d = e; b = i; } }); return b; };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (sim) return; const [x, y] = ort(e);
      if (art < 0) { const i = treffer(x, y); if (i >= 0) { merken(); setzeN(plan.filter((_, j) => j !== i)); ton('klack'); } return; }
      const p = nah(x, y); if (p) { zieh = { von: p, b: null, x, y }; try { cv.setPointerCapture(e.pointerId); } catch (f) { /* egal */ } } else info('Fang bei einem Punkt an, der schon da ist.'); });
    cv.addEventListener('pointermove', (e) => { if (!zieh) return; const [x, y] = ort(e); zieh.x = x; zieh.y = y; const alt = zieh.b && zieh.b.join(); zieh.b = ziel(zieh.von, x, y); if (zieh.b && zieh.b.join() !== alt) klang.eins('tick'); B3.zieh(zieh, Math.max(0, art)); });
    const los = () => { if (!zieh) return; const b = zieh.b; zieh = null; B3.zieh(null); if (!b) return; const i = plan.findIndex((q) => gleich(q, b)); if (i >= 0 && plan[i][4] === b[4]) return; merken(); setzeN(i >= 0 ? plan.map((q, j) => (j === i ? b : q)) : plan.concat([b]), b); klang.eins('einrasten'); vib(8); info(strasseGanz(st, plan) ? 'Die Straße ist durchgehend. Stützen bauen oder testen.' : 'Die Straße muss von Ufer zu Ufer reichen.'); };
    cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', () => { zieh = null; B3.zieh(null); });
    // ---------- Testen ----------
    function test() {
      if (sim) { sim = null; B3.aus(plan); info('Verbessere deine Brücke.'); zeig(); return; }
      if (!strasseGanz(st, plan)) { info('Die Straße muss von Ufer zu Ufer reichen.', 'schlecht'); ton('klack'); return; }
      if (kosten(plan) > st.geld) { info('Zu teuer: ' + (kosten(plan) - st.geld) + ' € über dem Budget.', 'schlecht'); ton('klack'); return; }
      M.tests++; sim = pruefstand(st, plan); bruch = null; endeT = 0; zieh = null; B3.zieh(null); B3.plan(plan); B3.test(sim); info('Grün hält gut. Rot ist kurz vor dem Bruch.'); zeig();
    }
    function ende() {
      const ok = sim.ergebnis === 'ja', kost = kosten(plan); 
      if (ok) {
        const n = sterne(st, kost), alt = M.st[st.id] || 0; M.st[st.id] = Math.max(alt, n); M.k[st.id] = Math.min(M.k[st.id] || 1e9, kost); M.best = M.best || {}; if (n >= alt) M.best[st.id] = plan.map((b) => b.slice()); sichern(); B3.jubel(); ui.konfetti(60); vib([20, 40, 20]);
        const heiss = sim.B.slice().sort((a, b) => b.spitze - a.spitze)[0], teuer = n < 3 ? ' Für ★★★ musst du noch ' + (kost - st.stern) + ' € sparen.' : '';
        info('Hält! ' + '★'.repeat(n) + ' Am stärksten belastet: ' + ARTEN[heiss.art].name + ' (' + Math.round(heiss.spitze * 100) + ' %).' + teuer, 'gut'); $('.br-info').insertAdjacentHTML('beforeend', nr < STUFEN.length - 1 ? ' <button type="button" data-a="next">Nächste Brücke ➜</button>' : ' <b>Alle Brücken gebaut!</b>');
      } else {
        brueche++; const e = sim.erster; bruch = e ? plan[e.i] : null; ton('klack'); vib(40);
        info(e ? ARTEN[e.art].name + ' gebrochen: ' + (e.zug ? 'zu stark gezogen.' : 'zu stark gedrückt.') + (brueche > 1 ? ' Tipp: ' + st.tipp : ' Verstärk die markierte Stelle.') : 'Die Brücke ist weggekippt. Tipp: ' + st.tipp, 'schlecht');
      }
      if (!ok) { const i = bruch ? plan.indexOf(bruch) : -1; sim = null; B3.aus(plan); if (i >= 0) B3.bruch(i); } sichern(); zeig();
    }
    // ---------- Bild ----------
    P3.bild = (dt, t) => { if (B3.pruefe()) B3.kamera(B3.art(), 0.2); if (sim && !sim.ergebnis) sim.lauf(dt); B3.bild(dt, t); if (sim && sim.ergebnis && !endeT) { endeT = 1; ende(); } };
    const wache = setInterval(() => { if (k.isConnected) return; clearInterval(wache); klang.still(); B3.ende(); P3.zu(); sichern(); fertig(M); }, 150);
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.a === 'zu') ui.ebeneZu(); else if (d.a === 'test') test(); else if (d.a === 'next') lade(nr + 1); else if (d.s !== undefined) lade(+d.s);
      else if (d.m !== undefined) { if (sim) { sim = null; B3.aus(plan); } art = +d.m; zeig(); info(art < 0 ? 'Tipp auf einen Balken, um ihn zu entfernen.' : art === 0 ? 'Straße: darauf wird gefahren.' : art === 1 ? 'Holz: günstig. Kurze Balken halten mehr als lange.' : 'Stahl: teuer, hält mehr als doppelt so viel wie Holz.'); }
      else if (d.a === 'undo' && zurueck.length) { bruch = null; setzeN(JSON.parse(zurueck.pop())); } else if (d.a === 'leer') { merken(); setzeN([]); } });
    lade(nr); k.__br = { get sim() { return sim; }, setze: (p) => { if (sim) { sim = null; B3.aus(p); } setzeN(p); }, ort: B3.ort, B3, laenge };
  });
}

// Holzmodell der besten eigenen Brücke auf der Werkbank (nur Bild): Mitte x/z, Tischhöhe y
export function brueckenModell(THREE, M) {
  const nr = STUFEN.map((s, i) => (M && M.st && M.st[s.id] && M.best && M.best[s.id] ? i : -1)).reduce((a, b) => Math.max(a, b), -1); if (nr < 0) return null;
  const st = STUFEN[nr], plan = M.best[st.id].filter((b) => Array.isArray(b) && b.length === 5), g = new THREE.Group(), s = 1.7 / (st.weite + 1.6), h0 = st.fest.some((f) => f[1] < 0) ? 2.4 : 1.2, mat = ['#3c4354', '#d29a5c', '#8fb6de', '#e3cda6'].map((f) => new THREE.MeshStandardMaterial({ color: f, roughness: 0.75 })), wuerfel = new THREE.BoxGeometry(1, 1, 1);
  const teil = (m, x, y, z, l, h, t, w = 0) => { const q = new THREE.Mesh(wuerfel, mat[m]); q.position.set(x, y, z); q.scale.set(l, h, t); q.rotation.z = w; q.castShadow = true; g.add(q); };
  const X = (x) => (x - st.weite / 2) * s, Y = (y) => (y + h0) * s;
  for (const v of [-1, 1]) teil(3, v * (st.weite / 2 + 0.4) * s, h0 * s / 2, 0, 0.8 * s, h0 * s, 0.34);
  for (const f of st.fest) if (f[0] > 0 && f[0] < st.weite) teil(3, X(f[0]), Y(f[1]) / 2, 0, 0.5 * s, Y(f[1]), 0.3);
  for (const b of plan) { const l = laenge(b) * s, w = Math.atan2(b[3] - b[1], b[2] - b[0]), x = X((b[0] + b[2]) / 2), y = Y((b[1] + b[3]) / 2); if (b[4] === 0) teil(0, x, y, 0, l, 0.018, 0.27); else for (const z of [-0.13, 0.13]) teil(b[4], x, y, z, l + 0.012, 0.02, 0.02, w); }
  g.userData.immer = true; g.userData.stufe = st.id; return g;
}
