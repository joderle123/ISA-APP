// 🌉 Brückenbau in der Werkstatt (25.12.2026): Brücke mit Budget planen, testen, sehen, welcher Balken bricht, verbessern.
// Lernsinn: Dreiecke halten, Vierecke nicht; Kosten überschlagen; aus einem Bruch lernen statt aufgeben. Keine Jetons.
// Rechnung: bruecke-rechnen.js. Spielstand: S.merke.bruecke = { offen, plan: { id: [Balken] }, st: { id: Sterne }, k: { id: Kosten }, tests }
import { STUFEN, ARTEN, MAXLANG, laenge, kosten, gleich, erlaubt, strasseGanz, pruefstand, sterne } from './bruecke-rechnen.js';
const FARBE = ['#4a5163', '#c98a4b', '#7fa9d6'];

export function brueckenbau({ ui, zustand, sichern, ton, vib = () => {} }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.bruecke = S.merke.bruecke || { offen: 0, plan: {}, st: {}, k: {}, tests: 0 };
    let nr = Math.max(0, STUFEN.findIndex((s) => !M.st[s.id])), art = 0, st, plan, sim = null, zieh = null, zurueck = [], raf = 0, letzte = 0, bruch = null, brueche = 0, fall = [], endeT = 0;
    const k = ui.ebeneAuf('bruecke', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="br-kopf"><h2></h2><div class="br-stufen"></div></div>' +
      '<div class="br-bild"><canvas></canvas><div class="br-geld"></div><div class="br-info"></div></div>' +
      '<div class="br-leiste"><div class="br-arten">' + ARTEN.map((a, i) => '<button type="button" data-m="' + i + '" style="--f:' + FARBE[i] + '"><b>' + a.name + '</b><small>' + a.preis + ' € pro Meter</small></button>').join('') + '<button type="button" data-m="-1" style="--f:#e0584f"><b>Entfernen</b><small>Balken antippen</small></button></div>' +
      '<button type="button" data-a="undo">↩ Zurück</button><button type="button" data-a="leer">Leeren</button><button type="button" class="br-test" data-a="test"></button></div>');
    const $ = (q) => k.querySelector(q), cv = $('canvas'), c = cv.getContext('2d'); let W = 0, H = 0, m = 40, ox = 0, oy = 0;
    const X = (x) => ox + x * m, Y = (y) => oy - y * m;
    function mass() { const r = $('.br-bild').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); m = Math.min(W / (st.weite + 3.6), H / 7.2); ox = (W - st.weite * m) / 2; oy = H * 0.56; }
    const info = (t, art2 = '') => { const e = $('.br-info'); e.textContent = t; e.className = 'br-info ' + art2; };
    function zeig() {
      const g = kosten(plan), zuviel = g > st.geld; $('h2').textContent = st.name;
      $('.br-stufen').innerHTML = STUFEN.map((s, i) => { const auf = i === 0 || M.st[STUFEN[i - 1].id] || M.st[s.id]; return '<button type="button" data-s="' + i + '" class="' + (i === nr ? 'an' : '') + '"' + (auf ? '' : ' disabled') + ' aria-label="' + s.name + '">' + (auf ? i + 1 : '🔒') + '<small>' + '★'.repeat(M.st[s.id] || 0) + '</small></button>'; }).join('');
      $('.br-geld').innerHTML = '<b class="' + (zuviel ? 'zu' : '') + '">' + g + ' €</b> von ' + st.geld + ' €<small>★★★ bis ' + st.stern + ' €</small>'; k.querySelectorAll('[data-m]').forEach((b) => { b.classList.toggle('an', +b.dataset.m === art); b.hidden = +b.dataset.m === 2 && !st.stahl; });
      const t = $('.br-test'); t.textContent = sim ? (sim.ergebnis ? '✏️ Weiterbauen' : '⏹ Anhalten') : '▶ Testen'; $('[data-a="undo"]').disabled = !zurueck.length || !!sim; $('[data-a="leer"]').disabled = !!sim || !plan.length;
    }
    function lade(i) { nr = i; st = STUFEN[i]; plan = (M.plan[st.id] || []).filter((b) => erlaubt(st, b)); M.plan[st.id] = plan; zurueck = []; sim = null; bruch = null; brueche = 0; endeT = 0; if (art === 2 && !st.stahl) art = 1; mass(); zeig(); info(plan.length ? 'Weiter an deiner Brücke bauen oder testen.' : 'Zieh von einem Punkt zum nächsten. Bau zuerst die Straße, dann die Stützen.'); }
    const merken = () => { zurueck.push(JSON.stringify(plan)); if (zurueck.length > 60) zurueck.shift(); bruch = null; };
    const setzeN = (p) => { plan = M.plan[st.id] = p; sichern(); zeig(); };
    // ---------- Bauen: von Punkt zu Punkt ziehen ----------
    const punkte = () => { const l = st.fest.map((f) => f.slice()); for (const b of plan) for (const q of [[b[0], b[1]], [b[2], b[3]]]) if (!l.some((f) => f[0] === q[0] && f[1] === q[1])) l.push(q); return l; };
    const ort = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / m, (oy - (e.clientY - r.top)) / m]; };
    const nah = (x, y) => { let b = null, d = 0.75; for (const p of punkte()) { const e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; b = p; } } return b; };
    function ziel(von, x, y) { let best = null, d = 1e9; for (let i = Math.max(0, von[0] - 2); i <= Math.min(st.weite, von[0] + 2); i++) for (let j = von[1] - 2; j <= von[1] + 2; j++) { const b = [von[0], von[1], i, j, art]; if (!erlaubt(st, b) || (art === 0 && j !== von[1])) continue; const e = Math.hypot(i - x, j - y); if (e < d) { d = e; best = b; } } return best && Math.hypot(x - von[0], y - von[1]) > 0.45 ? best : null; }
    const treffer = (x, y) => { let b = -1, d = 0.4; plan.forEach((q, i) => { const dx = q[2] - q[0], dy = q[3] - q[1], u = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / (dx * dx + dy * dy))), e = Math.hypot(q[0] + dx * u - x, q[1] + dy * u - y); if (e < d) { d = e; b = i; } }); return b; };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (sim) return; const [x, y] = ort(e);
      if (art < 0) { const i = treffer(x, y); if (i >= 0) { merken(); setzeN(plan.filter((_, j) => j !== i)); ton('klack'); } return; }
      const p = nah(x, y); if (p) { zieh = { von: p, b: null, x, y }; try { cv.setPointerCapture(e.pointerId); } catch (f) { /* egal */ } } else info('Fang bei einem Punkt an, der schon da ist.'); });
    cv.addEventListener('pointermove', (e) => { if (!zieh) return; const [x, y] = ort(e); zieh.x = x; zieh.y = y; zieh.b = ziel(zieh.von, x, y); });
    const los = () => { if (!zieh) return; const b = zieh.b; zieh = null; if (!b) return; const i = plan.findIndex((q) => gleich(q, b)); if (i >= 0 && plan[i][4] === b[4]) return; merken(); setzeN(i >= 0 ? plan.map((q, j) => (j === i ? b : q)) : plan.concat([b])); ton('klick'); vib(8); info(strasseGanz(st, plan) ? 'Die Straße ist durchgehend. Stützen bauen oder testen.' : 'Die Straße muss von Ufer zu Ufer reichen.'); };
    cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', () => { zieh = null; });
    // ---------- Testen ----------
    function test() {
      if (sim) { sim = null; info('Verbessere deine Brücke.'); zeig(); return; }
      if (!strasseGanz(st, plan)) { info('Die Straße muss von Ufer zu Ufer reichen.', 'schlecht'); ton('klack'); return; }
      if (kosten(plan) > st.geld) { info('Zu teuer: ' + (kosten(plan) - st.geld) + ' € über dem Budget.', 'schlecht'); ton('klack'); return; }
      M.tests++; sim = pruefstand(st, plan); bruch = null; endeT = 0; fall = []; zieh = null; info('Grün hält gut. Rot ist kurz vor dem Bruch.'); zeig();
    }
    function ende() {
      const ok = sim.ergebnis === 'ja', kost = kosten(plan); 
      if (ok) {
        const n = sterne(st, kost), alt = M.st[st.id] || 0; M.st[st.id] = Math.max(alt, n); M.k[st.id] = Math.min(M.k[st.id] || 1e9, kost); M.best = M.best || {}; if (n >= alt) M.best[st.id] = plan.map((b) => b.slice()); sichern(); ton('melodie2'); ui.konfetti(60); vib([20, 40, 20]);
        const heiss = sim.B.slice().sort((a, b) => b.spitze - a.spitze)[0], teuer = n < 3 ? ' Für ★★★ musst du noch ' + (kost - st.stern) + ' € sparen.' : '';
        info('Hält! ' + '★'.repeat(n) + ' Am stärksten belastet: ' + ARTEN[heiss.art].name + ' (' + Math.round(heiss.spitze * 100) + ' %).' + teuer, 'gut'); $('.br-info').insertAdjacentHTML('beforeend', nr < STUFEN.length - 1 ? ' <button type="button" data-a="next">Nächste Brücke ➜</button>' : ' <b>Alle Brücken gebaut!</b>');
      } else {
        brueche++; const e = sim.erster; bruch = e ? plan[e.i] : null; ton('klack'); vib(40);
        info(e ? ARTEN[e.art].name + ' gebrochen: ' + (e.zug ? 'zu stark gezogen.' : 'zu stark gedrückt.') + (brueche > 1 ? ' Tipp: ' + st.tipp : ' Verstärk die markierte Stelle.') : 'Die Brücke ist weggekippt. Tipp: ' + st.tipp, 'schlecht');
      }
      if (!ok) sim = null; sichern(); zeig();
    }
    // ---------- Bild ----------
    const balken = (x1, y1, x2, y2, a, f = null, dick = 1) => { const b = (a === 0 ? 0.2 : a === 2 ? 0.13 : 0.16) * m * dick; c.lineCap = 'round'; c.strokeStyle = 'rgba(20,28,50,.35)'; c.lineWidth = b + 4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = f || FARBE[a]; c.lineWidth = b; c.stroke(); if (a === 0) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.setLineDash([m * 0.22, m * 0.18]); c.stroke(); c.setLineDash([]); } else if (!f) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = b * 0.3; c.stroke(); } };
    const glut = (v) => { const u = Math.min(1, v); return u < 0.5 ? 'hsl(' + (140 - u * 150) + ',62%,46%)' : 'hsl(' + Math.max(0, 65 - (u - 0.5) * 130) + ',88%,50%)'; };
    function rund(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function fahrzeug(F, achse) {
      const r = (st.fz === 'roller' ? 0.13 : st.fz === 'auto' ? 0.22 : 0.27) * m, x1 = X(F.x - achse), y1 = Y(F.y2) - r - 0.1 * m, x2 = X(F.x), y2 = Y(F.y1) - r - 0.1 * m, a = F.ab ? -F.dreh : Math.atan2(y2 - y1, x2 - x1), L = achse * m; c.save(); c.translate((x1 + x2) / 2, (y1 + y2) / 2); c.rotate(a);
      const rad = (x) => { c.fillStyle = '#1d2230'; c.beginPath(); c.arc(x, 0, r, 0, 7); c.fill(); c.fillStyle = '#c9d2e4'; c.beginPath(); c.arc(x, 0, r * 0.45, 0, 7); c.fill(); }, glas = '#cfeaff';
      if (st.fz === 'roller') { c.strokeStyle = '#35c98f'; c.lineWidth = 0.09 * m; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(L / 2, 0); c.lineTo(L / 2 - 0.16 * m, -1.05 * m); c.stroke(); c.strokeStyle = '#2d3d5c'; c.lineWidth = 0.17 * m; c.beginPath(); c.moveTo(-0.1 * m, -0.05 * m); c.lineTo(-0.12 * m, -0.72 * m); c.stroke(); c.strokeStyle = '#ff9f43'; c.lineWidth = 0.25 * m; c.beginPath(); c.moveTo(-0.12 * m, -0.78 * m); c.lineTo(-0.08 * m, -1.15 * m); c.stroke(); c.lineWidth = 0.09 * m; c.beginPath(); c.moveTo(-0.06 * m, -1.1 * m); c.lineTo(L / 2 - 0.16 * m, -1 * m); c.stroke(); c.fillStyle = '#c68e64'; c.beginPath(); c.arc(-0.05 * m, -1.45 * m, 0.17 * m, 0, 7); c.fill(); c.fillStyle = '#e0384f'; c.beginPath(); c.arc(-0.05 * m, -1.49 * m, 0.19 * m, Math.PI, 0); c.fill(); }
      else if (st.fz === 'auto') { c.fillStyle = '#e0584f'; rund(-L / 2 - 0.42 * m, -0.62 * m, L + 0.84 * m, 0.55 * m, 0.16 * m); c.fill(); c.beginPath(); c.moveTo(-L / 2 + 0.05 * m, -0.6 * m); c.lineTo(-L / 2 + 0.3 * m, -1.08 * m); c.lineTo(L / 2 - 0.35 * m, -1.08 * m); c.lineTo(L / 2 + 0.05 * m, -0.6 * m); c.fill(); c.fillStyle = glas; c.beginPath(); c.moveTo(-L / 2 + 0.2 * m, -0.62 * m); c.lineTo(-L / 2 + 0.38 * m, -1 * m); c.lineTo(-0.04 * m, -1 * m); c.lineTo(-0.04 * m, -0.62 * m); c.fill(); c.beginPath(); c.moveTo(0.05 * m, -0.62 * m); c.lineTo(0.05 * m, -1 * m); c.lineTo(L / 2 - 0.42 * m, -1 * m); c.lineTo(L / 2 - 0.12 * m, -0.62 * m); c.fill(); }
      else if (st.fz === 'bus') { c.fillStyle = '#ffd23f'; rund(-L / 2 - 0.55 * m, -1.5 * m, L + 1.1 * m, 1.42 * m, 0.16 * m); c.fill(); c.fillStyle = glas; for (let i = 0; i < 5; i++) { rund(-L / 2 - 0.42 * m + i * (L + 0.8 * m) / 5, -1.32 * m, (L + 0.8 * m) / 5 - 0.1 * m, 0.55 * m, 0.06 * m); c.fill(); } c.fillStyle = '#2d3d5c'; c.fillRect(-L / 2 - 0.55 * m, -0.6 * m, L + 1.1 * m, 0.1 * m); }
      else { c.fillStyle = '#5b6b8c'; rund(-L / 2 - 0.55 * m, -1.65 * m, L + 0.2 * m, 1.45 * m, 0.08 * m); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 1; i < 6; i++) c.fillRect(-L / 2 - 0.55 * m + i * (L + 0.2 * m) / 6, -1.6 * m, 2, 1.35 * m); c.fillStyle = '#35a7e0'; rund(L / 2 - 0.28 * m, -1.35 * m, 0.95 * m, 1.2 * m, 0.14 * m); c.fill(); c.fillStyle = glas; rund(L / 2 + 0.1 * m, -1.2 * m, 0.48 * m, 0.48 * m, 0.07 * m); c.fill(); c.fillStyle = '#2b3140'; c.fillRect(-L / 2 - 0.5 * m, -0.24 * m, L + 1 * m, 0.12 * m); }
      rad(-L / 2); rad(L / 2); if (st.fz === 'laster') rad(-L / 2 + 2.3 * r); c.restore();
    }
    function ufer(t) {
      const h = c.createLinearGradient(0, 0, 0, H); h.addColorStop(0, '#9fd4f7'); h.addColorStop(0.62, '#e6f5ff'); c.fillStyle = h; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y, r] of [[0.16, 0.16, 0.5], [0.62, 0.1, 0.62], [0.87, 0.24, 0.42]]) { const q = ((x * W + t * 4) % (W + 160)) - 60; for (const [d, e, f] of [[0, 0, 1], [0.8, 0.12, 0.75], [-0.8, 0.14, 0.7]]) { c.beginPath(); c.arc(q + d * r * m, y * H + e * m, r * f * m * 0.7, 0, 7); c.fill(); } }
      c.fillStyle = '#b5d8b8'; c.beginPath(); c.moveTo(0, oy); for (let x = 0; x <= W; x += 12) c.lineTo(x, oy - m * (0.9 + 0.5 * Math.sin(x / 90) + 0.25 * Math.sin(x / 37))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      const wy = Y(-2.55); c.fillStyle = '#4fa3d1'; c.fillRect(0, wy, W, H - wy); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let r = 0; r < 3; r++) { c.beginPath(); for (let x = X(0); x <= X(st.weite); x += 6) c.lineTo(x, wy + 6 + r * m * 0.28 + Math.sin(x / 22 + t * 1.6 + r) * 2.5); c.stroke(); }
      for (const s of [-1, 1]) { const x0 = s < 0 ? 0 : X(st.weite), x1 = s < 0 ? X(0) : W; c.fillStyle = '#8a6a4b'; c.fillRect(x0, Y(0) + 0.1 * m, x1 - x0, H); c.fillStyle = 'rgba(0,0,0,.09)'; for (let i = 0; i < 5; i++) c.fillRect(x0, Y(-0.6 - i * 0.7), x1 - x0, 0.1 * m); c.fillStyle = '#58b368'; c.fillRect(x0, Y(0) + 0.1 * m, x1 - x0, 0.22 * m); c.fillStyle = FARBE[0]; c.fillRect(x0, Y(0) - 0.1 * m, x1 - x0, 0.2 * m); }
      for (const f of st.fest) if (f[0] > 0 && f[0] < st.weite) { c.fillStyle = '#9aa3b3'; c.fillRect(X(f[0]) - 0.35 * m, Y(f[1]), 0.7 * m, H); c.fillStyle = '#7d8798'; c.fillRect(X(f[0]) - 0.45 * m, Y(f[1]), 0.9 * m, 0.2 * m); }
      if (st.zu) { const bx = X(st.weite / 2 + Math.sin(t * 0.25) * st.weite * 0.16), by = wy + Math.sin(t * 1.4) * 2; c.fillStyle = '#e8eef7'; c.beginPath(); c.moveTo(bx - 1.1 * m, by - 0.35 * m); c.lineTo(bx + 1.25 * m, by - 0.35 * m); c.lineTo(bx + 0.85 * m, by + 0.2 * m); c.lineTo(bx - 0.85 * m, by + 0.2 * m); c.fill(); c.fillStyle = '#e0584f'; c.fillRect(bx - 1.05 * m, by - 0.2 * m, 2.15 * m, 0.09 * m); c.fillStyle = '#fff'; c.fillRect(bx - 0.5 * m, by - 0.85 * m, 0.9 * m, 0.5 * m); c.fillStyle = '#8fc8ec'; c.fillRect(bx - 0.36 * m, by - 0.74 * m, 0.24 * m, 0.2 * m); c.fillRect(bx + 0.02 * m, by - 0.74 * m, 0.24 * m, 0.2 * m);
        if (!sim) { c.fillStyle = 'rgba(224,88,79,.10)'; c.fillRect(X(0), Y(-0.25), st.weite * m, wy - Y(-0.25)); } }
    }
    function male(jetzt) {
      if (!k.isConnected) { cancelAnimationFrame(raf); removeEventListener('resize', mass); sichern(); fertig(M); return; } raf = requestAnimationFrame(male);
      const dt = Math.min(0.05, (jetzt - letzte) / 1000 || 0), t = jetzt / 1000; letzte = jetzt; if (sim && !sim.ergebnis) sim.lauf(dt); if (sim && sim.ergebnis && !endeT) { endeT = 1; ende(); }
      ufer(t);
      if (sim) { for (const b of sim.B) if (!b.kaputt && b.art) balken(X(b.a.x), Y(b.a.y), X(b.c.x), Y(b.c.y), b.art, glut(b.last)); for (const b of sim.B) if (!b.kaputt && !b.art) balken(X(b.a.x), Y(b.a.y), X(b.c.x), Y(b.c.y), 0);
        for (const b of sim.B) if (b.kaputt) { if (!b.f) { b.f = { x: (b.a.x + b.c.x) / 2, y: (b.a.y + b.c.y) / 2, w: Math.atan2(b.c.y - b.a.y, b.c.x - b.a.x), v: 0 }; ton('klack'); } b.f.v += 9.8 * dt; b.f.y -= b.f.v * dt; for (const s of [-1, 1]) { const q = b.f.w + s * b.f.v * 0.12, l = b.l / 4, mx = b.f.x + Math.cos(b.f.w) * s * l * 1.1, my = b.f.y + Math.sin(b.f.w) * s * l * 1.1; balken(X(mx - Math.cos(q) * l), Y(my - Math.sin(q) * l), X(mx + Math.cos(q) * l), Y(my + Math.sin(q) * l), b.art, '#e0384f'); } }
        fahrzeug(sim.F, sim.achse); for (const p of sim.punkte) { c.fillStyle = p.fest ? '#ffd23f' : '#fff'; c.beginPath(); c.arc(X(p.x), Y(p.y), 0.1 * m, 0, 7); c.fill(); }
        return; }
      c.fillStyle = 'rgba(45,61,92,.35)'; for (let x = 0; x <= st.weite; x++) for (let y = -2; y <= 3; y++) { if (st.zu && y < 0 && x > 0 && x < st.weite) continue; c.beginPath(); c.arc(X(x), Y(y), 2.4, 0, 7); c.fill(); }
      for (const b of plan) if (b[4]) balken(X(b[0]), Y(b[1]), X(b[2]), Y(b[3]), b[4]); for (const b of plan) if (!b[4]) balken(X(b[0]), Y(b[1]), X(b[2]), Y(b[3]), 0);
      if (bruch) { c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 6); balken(X(bruch[0]), Y(bruch[1]), X(bruch[2]), Y(bruch[3]), bruch[4], '#ff2f4e', 1.5); c.globalAlpha = 1; }
      if (zieh) { c.strokeStyle = 'rgba(45,61,92,.25)'; c.lineWidth = 2; c.beginPath(); c.arc(X(zieh.von[0]), Y(zieh.von[1]), MAXLANG * m, 0, 7); c.stroke(); if (zieh.b) { c.globalAlpha = 0.8; balken(X(zieh.b[0]), Y(zieh.b[1]), X(zieh.b[2]), Y(zieh.b[3]), zieh.b[4]); c.globalAlpha = 1; } }
      for (const p of punkte()) { const f = st.fest.some((q) => q[0] === p[0] && q[1] === p[1]); c.fillStyle = f ? '#ffd23f' : '#fff'; c.strokeStyle = '#2d3d5c'; c.lineWidth = 2.5; c.beginPath(); c.arc(X(p[0]), Y(p[1]), (f ? 0.17 : 0.13) * m, 0, 7); c.fill(); c.stroke(); }
    }
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.a === 'zu') ui.ebeneZu(); else if (d.a === 'test') test(); else if (d.a === 'next') lade(nr + 1); else if (d.s !== undefined) lade(+d.s);
      else if (d.m !== undefined) { if (sim) { sim = null; } art = +d.m; zeig(); info(art < 0 ? 'Tipp auf einen Balken, um ihn zu entfernen.' : art === 0 ? 'Straße: darauf wird gefahren.' : art === 1 ? 'Holz: günstig. Kurze Balken halten mehr als lange.' : 'Stahl: teuer, hält mehr als doppelt so viel wie Holz.'); }
      else if (d.a === 'undo' && zurueck.length) { bruch = null; setzeN(JSON.parse(zurueck.pop())); } else if (d.a === 'leer') { merken(); setzeN([]); } });
    addEventListener('resize', mass); lade(nr); k.__br = { get sim() { return sim; }, setze: (p) => { sim = null; setzeN(p); }, X, Y, laenge }; raf = requestAnimationFrame(male);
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
