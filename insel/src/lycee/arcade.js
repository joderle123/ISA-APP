// Spielautomat im Jugendhaus: „Kevin rennt“ (Auftrag 20.11.: „spaßiger“). Kevin, der Kaktus (Linas Sticker), läuft durchs Dorf
// und springt über Hausaufgaben-Stapel, Pfützen und Tauben. Sterne sammeln, immer schneller. Leertaste/↑/Tippen = springen
// (lang = höher), ↓ = ducken. Eigenes kleines Spiel (eigene Figuren, eigene Regeln) – kein Nachbau eines bekannten Spiels.
export function kevinRennt({ ton = () => {}, rekord = 0 } = {}) {
  return new Promise((ok) => {
    const W = 640, H = 300, BODEN = 248;
    const huelle = document.createElement('div');
    huelle.style.cssText = 'position:fixed;inset:0;z-index:60;background:radial-gradient(ellipse at center,rgba(24,30,54,.9),rgba(9,12,24,.96));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:inherit;touch-action:none;-webkit-user-select:none;user-select:none';
    huelle.innerHTML = '<div style="color:#ffcb52;font-weight:900;font-size:24px;letter-spacing:.07em">🌵 KEVIN RENNT</div><canvas width="' + W + '" height="' + H + '" style="width:min(94vw,1000px,calc((100vh - 176px) * 2.1333));aspect-ratio:32/15;border-radius:22px;box-shadow:0 0 0 6px #1b2138,0 0 0 8px rgba(255,203,82,.75),0 24px 70px rgba(0,0,0,.6);background:#9fdcff"></canvas>' +
      '<div style="color:#b7c1da;font-size:15px;text-align:center;padding:0 12px">Leertaste / ↑ / tippen = springen (halten = höher) · ↓ = ducken</div><button type="button" style="font:inherit;font-weight:800;font-size:16px;min-height:46px;padding:8px 24px;border-radius:15px;border:0;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);color:#fff">Aufhören</button>';
    document.body.appendChild(huelle);
    const cv = huelle.querySelector('canvas'), g = cv.getContext('2d'), F = Math.min(3, Math.max(1, (cv.getBoundingClientRect().width || W) / W * Math.min(2, window.devicePixelRatio || 1)));
    cv.width = Math.round(W * F); cv.height = Math.round(H * F); const B = kulisse(W, H, BODEN, F), ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const schrift = getComputedStyle(huelle).fontFamily || 'system-ui', staub = []; let weg = 0, druck = 0, ruck = 0, oben = false;
    const puste = (x, y, n, f, v) => { for (let i = 0; i < n; i++) staub.push({ x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * v - 30, vy: -Math.random() * v * 0.7, t: 0, d: 0.35 + Math.random() * 0.3, r: 2 + Math.random() * 3, f }); };
    const k = { y: BODEN, vy: 0, duck: false, halten: false }, hind = [], sterne = [], wolken = [];
    let t = 0, tempo = 260, punkte = 0, st = 0, bisNext = 1.2, vorbei = false, fertig = false, alt = performance.now(), start = 1.2;
    for (let i = 0; i < 4; i++) wolken.push({ x: Math.random() * W, y: 20 + Math.random() * 80, s: 0.6 + Math.random() * 0.8 });
    const sprung = () => { if (vorbei) { neu(); return; } if (k.y >= BODEN - 0.5) { k.vy = -560; ton('pling'); } k.halten = true; };
    const neu = () => { hind.length = 0; sterne.length = 0; t = 0; tempo = 260; punkte = 0; st = 0; bisNext = 1.2; vorbei = false; weg = 0; staub.length = 0; k.y = BODEN; k.vy = 0; start = 0.8; };
    const runter = (e) => {
      if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) sprung(); }
      if (['ArrowDown', 'KeyS'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); k.duck = true; }
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); ende(); }
    };
    const hoch = (e) => { if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) k.halten = false; if (['ArrowDown', 'KeyS'].includes(e.code)) k.duck = false; };
    document.addEventListener('keydown', runter, true); document.addEventListener('keyup', hoch, true);
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); sprung(); }); cv.addEventListener('pointerup', () => { k.halten = false; });
    huelle.querySelector('button').onclick = () => ende();
    let best = rekord;
    function ende() { if (fertig) return; fertig = true; document.removeEventListener('keydown', runter, true); document.removeEventListener('keyup', hoch, true); huelle.remove(); ok({ punkte: Math.max(best, Math.floor(punkte)), rekord: best > rekord }); }
    const TYPEN = [{ art: 'stapel', w: 26, h: 34 }, { art: 'stapel2', w: 26, h: 52 }, { art: 'pfuetze', w: 46, h: 8 }, { art: 'taube', w: 30, h: 18, fliegt: true }];
    function bild(ms) {
      if (fertig) return;
      const dt = Math.min(0.033, (ms - alt) / 1000); alt = ms;
      if (start > 0) start -= dt;
      else if (!vorbei) {
        t += dt; tempo = Math.min(560, 260 + t * 9); punkte += dt * tempo / 30;
        // Kevin: Schwerkraft, kurzer Druck = kleiner Sprung, halten = hoch
        k.vy += (k.halten && k.vy < 0 ? 1100 : 2300) * dt; k.y = Math.min(BODEN, k.y + k.vy * dt); if (k.y >= BODEN) k.vy = 0; weg += tempo * dt;
        if (k.y < BODEN) oben = true; else if (oben) { oben = false; druck = 1; puste(90, BODEN, 7, '#e9dcc0', 90); } else if (Math.random() < dt * 9) puste(80, BODEN, 1, '#e9dcc0', 40);
        bisNext -= dt;
        if (bisNext <= 0) {
          const typ = TYPEN[t < 8 ? Math.floor(Math.random() * 3) : Math.floor(Math.random() * 4)];
          hind.push({ ...typ, x: W + 20, y: typ.fliegt ? BODEN - 32 - Math.random() * 8 : BODEN });
          if (Math.random() < 0.55) sterne.push({ x: W + 120 + Math.random() * 80, y: BODEN - 70 - Math.random() * 70 });
          bisNext = 0.75 + Math.random() * 0.9 - Math.min(0.35, t * 0.008);
        }
        for (const h of hind) h.x -= tempo * dt * (h.fliegt ? 1.15 : 1);
        for (const s of sterne) s.x -= tempo * dt;
        while (hind.length && hind[0].x < -60) hind.shift();
        while (sterne.length && sterne[0].x < -30) sterne.shift();
        // Kollision (Kevin ist schmal; ducken = niedriger)
        const kh = k.duck && k.y >= BODEN ? 26 : 44, kx = 90, kw = 24;
        for (const h of hind) if (kx + kw / 2 > h.x - h.w / 2 + 4 && kx - kw / 2 < h.x + h.w / 2 - 4 && k.y > h.y - h.h + 3 && k.y - kh < h.y) { vorbei = true; ruck = 1; puste(100, k.y - 20, 12, '#fff', 200); ton('klack'); best = Math.max(best, Math.floor(punkte)); }
        for (const s of sterne) if (!s.weg && Math.abs(s.x - kx) < 22 && Math.abs(s.y - (k.y - kh / 2)) < 30) { s.weg = true; st++; punkte += 25; ton('pling'); puste(s.x, s.y, 9, '#ffd75e', 150); }
      }
      for (const w of wolken) { w.x -= dt * 18 * w.s; if (w.x < -80) { w.x = W + 40; w.y = 20 + Math.random() * 80; } }
      // Zeichnen: Himmel und Licht wandern mit den Punkten vom Tag über den Abend in die Nacht, die Kulisse in Ebenen dahinter
      druck = Math.max(0, druck - dt * 6); ruck = Math.max(0, ruck - dt * 3.5);
      const zeit = (punkte / 900) % 3, tag = Math.max(0, 1 - Math.min(zeit, 3 - zeit)), nacht = Math.max(0, 1 - Math.abs(zeit - 1.9)), abend = Math.max(0, 1 - tag - nacht);
      g.setTransform(F, 0, 0, F, 0, 0); if (ruck > 0 && !ruhig) g.translate(Math.sin(ruck * 40) * 5 * ruck, Math.cos(ruck * 33) * 3 * ruck);
      const misch = (x) => 'rgb(' + [0, 1, 2].map((i) => Math.round(x[0][i] * tag + x[1][i] * abend + x[2][i] * nacht)).join() + ')', himmel = g.createLinearGradient(0, 0, 0, BODEN);
      himmel.addColorStop(0, misch([[74, 165, 232], [70, 74, 142], [14, 20, 52]])); himmel.addColorStop(1, misch([[206, 238, 255], [255, 196, 140], [66, 78, 134]])); g.fillStyle = himmel; g.fillRect(-10, -10, W + 20, H + 20);
      if (nacht > 0.05) { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = nacht * (0.35 + 0.5 * Math.abs(Math.sin(i * 7 + ms / 900))); g.fillRect((i * 97) % W, (i * 53) % 150, 1.6, 1.6); } g.globalAlpha = 1; }
      { const sx = 500, sy = 62 + abend * 70; const sch = g.createRadialGradient(sx, sy, 4, sx, sy, 90); sch.addColorStop(0, nacht > 0.5 ? 'rgba(220,230,255,.45)' : 'rgba(255,244,200,.8)'); sch.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = sch; g.fillRect(sx - 90, sy - 90, 180, 180); g.fillStyle = nacht > 0.5 ? '#eef2ff' : '#fff6d2'; g.beginPath(); g.arc(sx, sy, 20, 0, 7); g.fill(); }
      g.globalAlpha = 0.9 - nacht * 0.6; g.fillStyle = '#fff'; for (const w of wolken) { g.beginPath(); g.ellipse(w.x, w.y, 34 * w.s, 9 * w.s, 0, 0, 7); g.ellipse(w.x - 12 * w.s, w.y - 7 * w.s, 15 * w.s, 11 * w.s, 0, 0, 7); g.ellipse(w.x + 10 * w.s, w.y - 9 * w.s, 18 * w.s, 13 * w.s, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      const ebene = (c, v) => { const x = -((weg * v) % B.L); g.drawImage(c, x, 0, B.L, H); if (x + B.L < W) g.drawImage(c, x + B.L, 0, B.L, H); };
      ebene(B.berge, 0.06); ebene(B.wald, 0.16); ebene(B.dorf, 0.34); ebene(B.boden, 1);
      if (abend + nacht > 0.02) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, abend + nacht); const ton2 = 'rgb(' + [0, 1, 2].map((i) => Math.round(([236, 176, 160][i] * abend + [84, 98, 158][i] * nacht) / (abend + nacht))).join() + ')'; const vl = g.createLinearGradient(0, 84, 0, 190); vl.addColorStop(0, '#fff'); vl.addColorStop(1, ton2); g.fillStyle = vl; g.fillRect(-10, 84, W + 20, H); g.globalCompositeOperation = 'source-over'; if (nacht > 0.02) { g.globalAlpha = nacht; ebene(B.licht, 0.34); } g.globalAlpha = 1; }
      const rund = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
      const schatten = (x, b, a) => { g.fillStyle = 'rgba(20,26,48,' + a + ')'; g.beginPath(); g.ellipse(x, BODEN + 4, b, 4, 0, 0, 7); g.fill(); };
      // Hindernisse
      for (const h of hind) {
        if (h.art.startsWith('stapel')) { const n = h.art === 'stapel2' ? 5 : 3, d = h.h / n; schatten(h.x, 20, 0.25); for (let i = 0; i < n; i++) { const x = h.x - 15 + [0, 3, -1, 2, 0][i], y = h.y + 3 - (i + 1) * d; g.fillStyle = ['#d8503f', '#2f7fc1', '#f2b632', '#2f9e77', '#8a5bc7'][i]; rund(x, y, 30, d - 1, 2.5); g.fillStyle = '#fbf6ea'; g.fillRect(x + 4, y + 2.5, 26, d - 6); g.fillStyle = 'rgba(70,60,50,.22)'; g.fillRect(x + 4, y + d / 2 - 0.5, 26, 1); } }
        else if (h.art === 'pfuetze') { g.fillStyle = 'rgba(40,70,110,.5)'; g.beginPath(); g.ellipse(h.x, h.y + 4, 27, 7, 0, 0, 7); g.fill(); g.fillStyle = misch([[140, 205, 245], [240, 170, 140], [90, 110, 180]]); g.beginPath(); g.ellipse(h.x, h.y + 3, 24, 5.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(h.x - 8, h.y + 1.6, 8, 1.3, 0, 0, 7); g.fill(); }
        else { const fl = Math.sin(t * 22) * 9; schatten(h.x, 13, 0.16); g.fillStyle = '#8b96a8'; g.beginPath(); g.ellipse(h.x, h.y - 9, 14, 7.5, 0.08, 0, 7); g.fill(); g.beginPath(); g.moveTo(h.x + 10, h.y - 12); g.lineTo(h.x + 24, h.y - 9); g.lineTo(h.x + 10, h.y - 5); g.fill(); g.fillStyle = '#5f7a86'; g.beginPath(); g.arc(h.x - 13, h.y - 15, 6, 0, 7); g.fill(); g.fillStyle = '#eda63a'; g.beginPath(); g.moveTo(h.x - 18, h.y - 16.5); g.lineTo(h.x - 25, h.y - 14); g.lineTo(h.x - 18, h.y - 12.5); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(h.x - 14.5, h.y - 16, 1.7, 0, 7); g.fill(); g.fillStyle = '#6c778a'; g.beginPath(); g.moveTo(h.x - 7, h.y - 12); g.quadraticCurveTo(h.x + 2, h.y - 16 - fl, h.x + 12, h.y - 14 - fl * 1.5); g.quadraticCurveTo(h.x + 9, h.y - 8, h.x - 3, h.y - 8); g.fill(); }
      }
      for (const s of sterne) if (!s.weg) { const br = ruhig ? 1 : Math.max(0.25, Math.abs(Math.cos(ms / 330 + s.y))), hof = g.createRadialGradient(s.x, s.y, 2, s.x, s.y, 20); hof.addColorStop(0, 'rgba(255,226,120,.75)'); hof.addColorStop(1, 'rgba(255,226,120,0)'); g.fillStyle = hof; g.fillRect(s.x - 20, s.y - 20, 40, 40); g.beginPath(); for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.2 : 11.5; g.lineTo(s.x + Math.cos(w) * r * br, s.y + Math.sin(w) * r); } g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#f39a1f'; g.stroke(); }
      // Kevin der Kaktus mit Sonnenbrille: Turnschuhe laufen, Arme schwingen, bei Sprung und Landung dehnt und staucht er sich
      { const duckt = k.duck && k.y >= BODEN, kh = duckt ? 26 : 44, x = 90, y = k.y + 3, luft = k.y < BODEN, lauf = t * 17, dehn = 1 + Math.max(-0.1, Math.min(0.13, -k.vy / 4200)) - druck * 0.16;
        schatten(x, 17 - Math.min(9, (BODEN - k.y) / 12), 0.3); g.save(); g.translate(x, y); g.rotate(vorbei ? -0.35 : luft ? -0.07 : 0.05); g.scale(1 / dehn, dehn);
        for (const q of [0, Math.PI]) { const sx = luft ? (q ? 7 : -5) : Math.sin(lauf + q) * 8, sy = luft ? (q ? -3 : 0) : -Math.max(0, Math.cos(lauf + q)) * 6; g.strokeStyle = '#2c7a3c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(q ? 4 : -4, -10); g.lineTo(sx, sy - 4); g.stroke(); g.fillStyle = '#fff'; rund(sx - 5, sy - 5, 13, 5.5, 2.4); g.fillStyle = '#e0483a'; rund(sx - 5, sy - 7.5, 9, 4, 2); }
        const arm = luft ? -7 : Math.sin(lauf) * 3.5; g.strokeStyle = '#37964a'; g.lineWidth = 7.5; g.lineJoin = 'round'; if (!duckt) { g.beginPath(); g.moveTo(-9, -19); g.lineTo(-17, -19); g.lineTo(-18, -28 + arm); g.moveTo(9, -22); g.lineTo(17, -22); g.lineTo(18, -32 - arm); g.stroke(); }
        const kg = g.createLinearGradient(-12, 0, 12, 0); kg.addColorStop(0, '#2f8a43'); kg.addColorStop(0.45, '#58bd62'); kg.addColorStop(1, '#2b7f3f'); g.fillStyle = kg; rund(-12, -kh, 24, kh - 7, 10.5); g.strokeStyle = 'rgba(20,80,40,.35)'; g.lineWidth = 1.2; for (const q of [-5, 0, 5]) { g.beginPath(); g.moveTo(q, -kh + 4); g.lineTo(q, -10); g.stroke(); }
        g.fillStyle = '#ff7aa8'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(5 + Math.cos(i * 1.257) * 3.4, -kh + Math.sin(i * 1.257) * 3.4, 2.6, 0, 7); g.fill(); } g.fillStyle = '#ffd75e'; g.beginPath(); g.arc(5, -kh, 2.2, 0, 7); g.fill();
        const by = -kh + (duckt ? 7 : 11); g.fillStyle = '#171b2b'; rund(-6, by, 9, 6.5, 2.6); rund(4.5, by, 9, 6.5, 2.6); g.fillRect(-12, by + 1, 24, 2); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-4, by + 1.2, 3, 1.5); g.fillRect(6.5, by + 1.2, 3, 1.5); g.strokeStyle = '#14532a'; g.lineWidth = 1.6; g.beginPath(); if (vorbei) g.arc(4, by + 14, 3, Math.PI, 0); else g.arc(4, by + 9, 3.6, 0.25, 2.5); g.stroke(); g.restore(); }
      for (let i = staub.length - 1; i >= 0; i--) { const s = staub[i]; s.t += dt; if (s.t > s.d) { staub.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; g.globalAlpha = (1 - s.t / s.d) * 0.85; g.fillStyle = s.f; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); } g.globalAlpha = 1;
      // Anzeige
      g.setTransform(F, 0, 0, F, 0, 0); g.textBaseline = 'middle'; g.font = '800 15px ' + schrift; const links = 'Punkte ' + Math.floor(punkte) + '   ★ ' + st, rechts = 'Rekord ' + Math.max(best, rekord), lb = g.measureText(links).width, rb = g.measureText(rechts).width;
      g.fillStyle = 'rgba(20,25,45,.82)'; rund(12, 11, lb + 26, 30, 11); rund(W - 38 - rb, 11, rb + 26, 30, 11); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(links, 25, 27); g.fillStyle = '#ffcb52'; g.textAlign = 'right'; g.fillText(rechts, W - 25, 27);
      g.textAlign = 'center'; if (start > 0 && !vorbei) { g.font = '900 38px ' + schrift; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(20,25,45,.85)'; g.strokeText('Los geht’s!', W / 2, 112); g.fillStyle = '#fff'; g.fillText('Los geht’s!', W / 2, 112); }
      if (vorbei) { g.fillStyle = 'rgba(10,13,26,.5)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(20,25,45,.95)'; rund(W / 2 - 190, 78, 380, 112, 22); g.fillStyle = '#fff'; g.font = '900 30px ' + schrift; g.fillText('Autsch! ' + Math.floor(punkte) + ' Punkte', W / 2, 118); g.fillStyle = '#b7c1da'; g.font = '700 16px ' + schrift; g.fillText('Springen = nochmal · Aufhören = Ende', W / 2, 158); }
      requestAnimationFrame(bild);
    }
    requestAnimationFrame(bild);
  });
}

// Kulisse in Ebenen, einmal vorgezeichnet (Breite L, nahtlos): Hügel, Wald, Dorf mit Kirchturm, Straße; dazu die Fensterlichter für die Nacht
function kulisse(W, H, BODEN, F) {
  const L = 960, neu = (mal) => { const c = document.createElement('canvas'); c.width = Math.round(L * F); c.height = Math.round(H * F); const g = c.getContext('2d'); g.scale(F, F); mal(g); return c; }, zufall = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
  const welle = (g, y, h, n, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= L; x += 8) { const w = x / L * Math.PI * 2; g.lineTo(x, y - Math.sin(w * n) * h - Math.sin(w * (n + 2) + 1) * h * 0.5); } g.lineTo(L, H); g.fill(); };
  const haeuser = Array.from({ length: 10 }, (_, i) => ({ x: 14 + i * 95 + zufall(i) * 12, b: 54 + zufall(i + 20) * 20, h: 46 + zufall(i + 40) * 26, f: ['#f3e3c8', '#e9c9a4', '#dfe6ea', '#f0d4b8', '#d9c6b0'][i % 5], d: ['#b4553f', '#7a4b46', '#5d6b82', '#a8623c'][i % 4], turm: i === 6 }));
  const fenster = (h) => { const l = []; for (let y = BODEN - h.h + 9; y < BODEN - 24; y += 19) for (let x = h.x + 8; x < h.x + h.b - 12; x += 17) l.push([x, y]); return l; };
  const baum = (g, x, y, r, f) => { g.fillStyle = '#6b4a35'; g.fillRect(x - 2, y - r, 4, r); g.fillStyle = f; g.beginPath(); g.arc(x, y - r * 1.7, r, 0, 7); g.arc(x - r * 0.7, y - r * 1.2, r * 0.75, 0, 7); g.arc(x + r * 0.7, y - r * 1.2, r * 0.75, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(x - r * 0.25, y - r * 1.95, r * 0.5, 0, 7); g.fill(); };
  return { L,
    berge: neu((g) => { welle(g, 150, 20, 2, '#a9d3dd'); welle(g, 172, 14, 3, '#8fc6bd'); }),
    wald: neu((g) => { welle(g, 196, 9, 2, '#6fb48b'); for (let i = 0; i < 48; i++) { const x = 12 + i * 19.5, y = 200 - zufall(i) * 12, h = 20 + zufall(i + 9) * 16; g.fillStyle = i % 3 ? '#4f9a74' : '#5aa77e'; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x, y - h); g.lineTo(x + 8, y); g.fill(); } g.fillStyle = '#62ab80'; g.fillRect(0, 198, L, H); }),
    dorf: neu((g) => { for (const h of haeuser) { const y = BODEN - h.h; if (h.turm) { g.fillStyle = '#e8dcc6'; g.fillRect(h.x + 16, BODEN - 118, 26, 118); g.fillStyle = '#4d5a72'; g.beginPath(); g.moveTo(h.x + 12, BODEN - 118); g.lineTo(h.x + 29, BODEN - 164); g.lineTo(h.x + 46, BODEN - 118); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(h.x + 29, BODEN - 102, 7, 0, 7); g.fill(); g.strokeStyle = '#333c52'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(h.x + 29, BODEN - 107); g.lineTo(h.x + 29, BODEN - 102); g.lineTo(h.x + 33, BODEN - 100); g.stroke(); }
      g.fillStyle = h.f; g.fillRect(h.x, y, h.b, h.h); g.fillStyle = 'rgba(40,40,70,.12)'; g.fillRect(h.x + h.b - 9, y, 9, h.h); g.fillStyle = h.d; g.beginPath(); g.moveTo(h.x - 6, y + 1); g.lineTo(h.x + 10, y - 22); g.lineTo(h.x + h.b - 10, y - 22); g.lineTo(h.x + h.b + 6, y + 1); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(h.x + 6, y - 15, h.b - 14, 2); g.fillRect(h.x + 2, y - 8, h.b - 6, 2);
      for (const [x, fy] of fenster(h)) { g.fillStyle = '#fff'; g.fillRect(x - 1, fy - 1, 11, 13); g.fillStyle = '#7fa9c9'; g.fillRect(x, fy, 9, 11); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 1, fy + 1, 3, 5); } g.fillStyle = '#6d4a3a'; g.fillRect(h.x + h.b / 2 - 5, BODEN - 18, 10, 18); }
      for (let i = 0; i < 10; i++) baum(g, 8 + i * 95, BODEN + 1, 10 + zufall(i + 60) * 5, i % 2 ? '#4fa45a' : '#64b25c'); g.fillStyle = '#4c9a55'; for (let x = 0; x < L; x += 16) { g.beginPath(); g.arc(x + 8, BODEN + 1, 10, Math.PI, 0); g.fill(); } }),
    licht: neu((g) => { haeuser.forEach((h, n) => fenster(h).forEach(([x, y], i) => { if (zufall(n * 13 + i) < 0.35) return; g.fillStyle = 'rgba(255,196,92,.28)'; g.fillRect(x - 3, y - 3, 15, 17); g.fillStyle = '#ffd98a'; g.fillRect(x, y, 9, 11); })); }),
    boden: neu((g) => { const v = g.createLinearGradient(0, BODEN, 0, H); v.addColorStop(0, '#d9cbb4'); v.addColorStop(0.24, '#c9b99f'); v.addColorStop(0.25, '#6a7186'); v.addColorStop(1, '#4e5468'); g.fillStyle = v; g.fillRect(0, BODEN, L, H - BODEN); g.fillStyle = 'rgba(90,76,58,.35)'; for (let x = 0; x < L; x += 32) g.fillRect(x, BODEN, 1.5, 12); g.fillStyle = '#f1e8d6'; g.fillRect(0, BODEN, L, 2); g.fillStyle = 'rgba(255,255,255,.55)'; for (let x = 10; x < L; x += 80) g.fillRect(x, BODEN + 31, 40, 3.5); }) };
}
