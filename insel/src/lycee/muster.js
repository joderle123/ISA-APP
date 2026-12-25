// 🎨 Muster-Studio im Kunstraum (25.12.2026): zeichnen mit Drehung und Spiegelung; bis zu drei Bilder hängen gerahmt in der Schule.
// Lernsinn: Symmetrie ausprobieren, zur Ruhe kommen, etwas Eigenes zeigen. Kein richtig oder falsch, keine Jetons.
// Spielstand: S.merke.muster = { bilder: [{ g, l: [[farbe, dicke, n, spiegel, x, y, x, y …]] }], entwurf } – Punkte 0–1000, Mitte 500
const FARBEN = ['#1f2a44', '#e0384f', '#ff8a1f', '#ffc928', '#3fae5a', '#0fa3a3', '#2f6db0', '#7a4fc0', '#e76fa8', '#8a5a34', '#ffffff'], GRUND = ['#fffaf0', '#1b2440', '#dff1ec', '#fde3d3', '#f6e7ff'], ARMS = [1, 2, 4, 6, 8, 12], MAXP = 5200;

export function maleMuster(c, G, B) {
  c.save(); c.scale(G / 1000, G / 1000); c.fillStyle = GRUND[B.g] || GRUND[0]; c.fillRect(0, 0, 1000, 1000); for (const z of B.l) strich(c, z); c.restore();
}
function strich(c, z, ab = 4) {
  const [f, d, n, sp] = z; c.strokeStyle = c.fillStyle = FARBEN[f]; c.lineWidth = d; c.lineCap = c.lineJoin = 'round';
  for (let a = 0; a < n; a++) for (let s = 0; s < (sp ? 2 : 1); s++) {
    c.save(); c.translate(500, 500); c.rotate(a * 2 * Math.PI / n); if (s) c.scale(-1, 1); c.translate(-500, -500); c.beginPath();
    if (z.length <= 6) { c.arc(z[4], z[5], d / 2, 0, 7); c.fill(); } else { const i0 = Math.max(4, ab); c.moveTo(z[i0], z[i0 + 1]); let i = i0 + 2; for (; i + 3 < z.length; i += 2) c.quadraticCurveTo(z[i], z[i + 1], (z[i] + z[i + 2]) / 2, (z[i + 1] + z[i + 3]) / 2); c.lineTo(z[i], z[i + 1]); c.stroke(); }
    c.restore();
  }
}
const anzahl = (B) => B.l.reduce((s, z) => s + z.length / 2, 0);

export function musterStudio({ ui, zustand, sichern, ton, vib = () => {}, haengt = () => {} }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.muster = S.merke.muster || { bilder: [], entwurf: { g: 0, l: [] } }; let B = M.entwurf = M.entwurf || { g: 0, l: [] }, farbe = 1, dick = 14, n = 8, sp = true, z = null, raf = 0, neu = true;
    const k = ui.ebeneAuf('muster', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><h2>🎨 Muster-Studio</h2><div class="mu-teile"><div class="mu-blatt"><canvas></canvas></div><div class="mu-seite">' +
      '<div class="mu-r"><b>Farbe</b><div class="mu-farben">' + FARBEN.map((f, i) => '<button type="button" data-f="' + i + '" style="background:' + f + '" aria-label="Farbe"></button>').join('') + '</div></div>' +
      '<div class="mu-r"><b>Stift</b><div class="mu-reihe">' + [6, 14, 30, 60].map((d) => '<button type="button" data-d="' + d + '" aria-label="Stift"><i style="width:' + Math.round(6 + d / 2.6) + 'px;height:' + Math.round(6 + d / 2.6) + 'px"></i></button>').join('') + '</div></div>' +
      '<div class="mu-r"><b>Anzahl der Arme</b><div class="mu-reihe">' + ARMS.map((a) => '<button type="button" data-n="' + a + '">' + a + '</button>').join('') + '</div></div>' +
      '<div class="mu-r"><button type="button" class="mu-sp" data-a="sp">Spiegeln</button></div>' +
      '<div class="mu-r"><b>Papier</b><div class="mu-reihe">' + GRUND.map((f, i) => '<button type="button" data-g="' + i + '" style="background:' + f + '" aria-label="Papier"></button>').join('') + '</div></div>' +
      '<div class="mu-reihe"><button type="button" data-a="undo">↩ Zurück</button><button type="button" data-a="leer">Neues Blatt</button></div><button type="button" class="mu-los" data-a="auf">🖼️ Aufhängen</button><div class="mu-galerie"></div></div></div>');
    const $ = (q) => k.querySelector(q), cv = $('canvas'), c = cv.getContext('2d'), puffer = document.createElement('canvas'), pc = puffer.getContext('2d'); let G = 0;
    const alles = () => { maleMuster(pc, puffer.width, B); neu = true; };
    function mass() { const r = $('.mu-blatt').getBoundingClientRect(); G = Math.round(Math.min(2, devicePixelRatio || 1) * r.width); cv.width = cv.height = puffer.width = puffer.height = G; alles(); }
    function zeig() {
      k.querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('an', +b.dataset.f === farbe)); k.querySelectorAll('[data-d]').forEach((b) => b.classList.toggle('an', +b.dataset.d === dick)); k.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('an', +b.dataset.n === n)); k.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('an', +b.dataset.g === B.g));
      $('.mu-sp').classList.toggle('an', sp); $('.mu-sp').textContent = sp ? 'Spiegeln: an' : 'Spiegeln: aus'; $('[data-a="undo"]').disabled = !B.l.length; $('[data-a="leer"]').disabled = $('[data-a="auf"]').disabled = !B.l.length;
      const g = $('.mu-galerie'); g.innerHTML = M.bilder.length ? '<b>Hängt in der Schule</b><div class="mu-reihe">' + M.bilder.map((_, i) => '<button type="button" data-b="' + i + '" aria-label="Bild abhängen"><canvas width="112" height="112"></canvas></button>').join('') + '</div>' : ''; g.querySelectorAll('canvas').forEach((q, i) => maleMuster(q.getContext('2d'), 112, M.bilder[i]));
    }
    const ort = (e) => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (z) return; if (anzahl(B) > MAXP) { ui.toast('<b>Das Blatt ist voll</b><span>Häng es auf oder nimm ein neues Blatt.</span>'); return; } z = [farbe, dick, n, sp ? 1 : 0, ...ort(e)]; z.id = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (f) { /* egal */ } neu = true; });
    cv.addEventListener('pointermove', (e) => { if (!z || e.pointerId !== z.id) return; for (const q of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) { const [x, y] = ort(q), l = z.length; if (Math.hypot(x - z[l - 2], y - z[l - 1]) >= 6 && l < 1400) z.push(Math.max(-60, Math.min(1060, x)), Math.max(-60, Math.min(1060, y))); } neu = true; });
    const los = (e) => { if (!z || e.pointerId !== z.id) return; const q = z.slice(); z = null; B.l.push(q); pc.save(); pc.scale(G / 1000, G / 1000); strich(pc, q); pc.restore(); neu = true; sichern(); zeig(); };
    cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
    function male() {
      if (!k.isConnected) { cancelAnimationFrame(raf); removeEventListener('resize', mass); sichern(); fertig(M); return; } raf = requestAnimationFrame(male); if (!neu) return; neu = false;
      c.drawImage(puffer, 0, 0); if (z) { c.save(); c.scale(G / 1000, G / 1000); strich(c, z); c.restore(); }
      if (!B.l.length && !z) { c.save(); c.translate(G / 2, G / 2); c.strokeStyle = B.g === 1 ? 'rgba(255,255,255,.25)' : 'rgba(45,61,92,.2)'; c.lineWidth = 2; c.setLineDash([8, 10]); for (let a = 0; a < n; a++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -G * 0.46); c.stroke(); c.rotate(2 * Math.PI / n); } c.restore(); c.fillStyle = B.g === 1 ? 'rgba(255,255,255,.8)' : 'rgba(45,61,92,.75)'; c.font = '700 ' + Math.round(G * 0.034) + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('Zeichne hier los.', G / 2, G * 0.72); }
    }
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.a === 'zu') ui.ebeneZu(); else if (d.f) { farbe = +d.f; zeig(); } else if (d.d) { dick = +d.d; zeig(); } else if (d.n) { n = +d.n; neu = true; zeig(); } else if (d.g) { B.g = +d.g; alles(); sichern(); zeig(); } else if (d.a === 'sp') { sp = !sp; zeig(); }
      else if (d.a === 'undo') { B.l.pop(); alles(); sichern(); zeig(); } else if (d.a === 'leer') { B = M.entwurf = { g: B.g, l: [] }; alles(); sichern(); zeig(); ui.toast('<b>Neues Blatt</b>'); }
      else if (d.a === 'auf') { M.bilder.push({ g: B.g, l: B.l }); if (M.bilder.length > 3) M.bilder.shift(); B = M.entwurf = { g: B.g, l: [] }; alles(); sichern(); zeig(); haengt(); ton('melodie2'); vib(20); ui.konfetti(40); ui.toast('<b>🖼️ Aufgehängt</b><span>Dein Bild hängt jetzt im Kunstraum und in der Eingangshalle.</span>'); }
      else if (d.b) { const w = M.bilder.splice(+d.b, 1)[0]; if (B.l.length) { M.bilder.splice(+d.b, 0, w); ui.toast('<b>Erst das Blatt fertig machen</b><span>Dann kannst du ein altes Bild abnehmen und weiterzeichnen.</span>'); return; } B = M.entwurf = w; alles(); sichern(); zeig(); haengt(); } });
    addEventListener('resize', mass); mass(); zeig(); k.__mu = () => B; raf = requestAnimationFrame(male);
  });
}

// Rahmen an den Wänden: plaetze = [[x, y, z, drehung, größe, bildnummer von hinten]]
export function createGalerie(THREE, scene, plaetze) {
  const g = new THREE.Group(), holz = new THREE.MeshStandardMaterial({ color: '#8a5f3a', roughness: 0.7 }), weiss = new THREE.MeshStandardMaterial({ color: '#fbf8f1', roughness: 0.9 }); g.userData.immer = true; scene.add(g); let stand = '';
  return { gruppe: g, zeige(M) {
    const b = (M && M.bilder) || [], k = b.map((x) => x.l.length + '.' + x.g + '.' + (x.l[0] || []).slice(0, 8).join()).join('|'); if (k === stand) return; stand = k;
    for (const o of [...g.children]) { o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.userData.bild) { q.material.map.dispose(); q.material.dispose(); } }); g.remove(o); }
    const tex = b.map((x) => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; maleMuster(cv.getContext('2d'), 512, x); return cv; });
    for (const [x, y, z, w, G, nr] of plaetze) { const cv = tex[tex.length - 1 - nr]; if (!cv) continue; const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = w;
      const r = new THREE.Mesh(new THREE.BoxGeometry(G + 0.24, G + 0.24, 0.05), holz), p = new THREE.Mesh(new THREE.BoxGeometry(G + 0.15, G + 0.15, 0.056), weiss), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(G, G), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); m.position.z = 0.031; m.userData.bild = true; r.castShadow = true; o.add(r, p, m); g.add(o); } } };
}
