// 🤖 Roboter-Labor im Informatikraum (25.12.2026): Lieferroboter mit Bausteinen programmieren, Fehler finden, kürzer schreiben, eigene Lager bauen.
// Lernsinn: Ablauf planen, Muster erkennen (Schleife), aus dem Fehler schließen, welcher Schritt falsch ist. Keine Jetons.
// Rechnung: robo-rechnen.js. Spielstand: S.merke.robo = { prog: { id: Programm }, st: { id: Sterne }, k: { id: Bausteine }, eigen: [Lager] }
import { LAGER, DX, DY, groesse, sterne, folge, lauf, gueltig } from './robo-rechnen.js';
const BEF = { v: ['↑', 'Vor'], l: ['↶', 'Links'], r: ['↷', 'Rechts'], g: ['✋', 'Greifen'] };
const FEHLER = { regal: 'Hier steht ein Regal oder das Lager ist zu Ende.', keinPaket: 'Hier liegt kein Paket.', keineAblage: 'Hier ist keine freie Ablage.' };

export function roboLabor({ ui, zustand, sichern, ton, vib = () => {} }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.robo = S.merke.robo || { prog: {}, st: {}, k: {}, eigen: [] }; M.eigen = M.eigen || [];
    let nr = Math.max(0, LAGER.findIndex((l) => !M.st[l.id])), lg, prog, zeiger = [-1], rueck = [], sim = null, raf = 0, letzte = 0, schnell = false, fehlt = 0, baut = null, werkzeug = '#', falsch = null;
    const k = ui.ebeneAuf('robo', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="rl-kopf"><h2></h2><div class="rl-stufen"></div></div><div class="rl-teile"><div class="rl-bild"><canvas></canvas><div class="rl-info"></div></div><div class="rl-seite"></div></div>');
    const $ = (q) => k.querySelector(q), cv = $('canvas'), c = cv.getContext('2d'); let W = 0, H = 0, m = 30, ox = 0, oy = 0;
    const info = (t, art = '', knopf = '') => { const e = $('.rl-info'); e.textContent = t; e.className = 'rl-info ' + art; if (knopf) e.insertAdjacentHTML('beforeend', ' ' + knopf); };
    const karte = () => (baut || lg).karte;
    function mass() { const r = $('.rl-bild').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), K = karte(), n = K[0].length, h = K.length; W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); m = Math.min((W - 24) / ((n + h) * 0.87), (H - 90) / ((n + h) * 0.5 + 1), 58); ox = W / 2 - (n - h) * 0.87 * m / 2; oy = (H - 46 - (n + h) * 0.5 * m) / 2 + 0.5 * m; }
    const P = (x, y, z = 0) => [ox + (x - y) * 0.87 * m, oy + (x + y) * 0.5 * m - z * m];
    const letzterStand = () => { const l = lauf(lg); return { l, R: { x: l.R.x, y: l.R.y, d: l.R.d }, von: null, t: 0 }; };
    let stand = null;
    // ---------- Programm bearbeiten ----------
    const block = (p) => (p.length === 1 ? prog[p[0]] : prog[p[0]].b[p[1]]), gleicherPfad = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    function merken() { rueck.push(JSON.stringify([prog, zeiger])); if (rueck.length > 60) rueck.shift(); falsch = null; }
    function halt() { sim = null; stand = letzterStand(); }
    const setze = () => { M.prog[lg.id] = prog; sichern(); zeig(); };
    function dazu(b) {
      if (groesse(prog) >= lg.max) { ton('klack'); info('Mehr als ' + lg.max + ' Bausteine gehen nicht. Such etwas, das sich wiederholt.', 'schlecht'); return; } halt(); merken();
      if (zeiger.length === 2 && b.b) zeiger = [zeiger[0]];
      if (zeiger.length === 2) { prog[zeiger[0]].b.splice(zeiger[1] + 1, 0, b); zeiger = [zeiger[0], zeiger[1] + 1]; } else { prog.splice(zeiger[0] + 1, 0, b); zeiger = b.b ? [zeiger[0] + 1, -1] : [zeiger[0] + 1]; }
      ton('klick'); vib(6); setze();
    }
    function weg() { if (zeiger[0] < 0) return; halt(); merken(); if (zeiger.length === 2 && zeiger[1] >= 0) { prog[zeiger[0]].b.splice(zeiger[1], 1); zeiger = [zeiger[0], zeiger[1] - 1]; } else { prog.splice(zeiger[0], 1); zeiger = [zeiger[0] - 1]; } ton('klack'); setze(); }
    // ---------- Ablauf ----------
    function starte(einzeln) {
      if (!prog.length) { info('Das Programm ist noch leer.', 'schlecht'); ton('klack'); return; }
      if (sim && einzeln && !sim.aus) { sim.einzeln = true; sim.weiter = true; return; } if (sim && !einzeln && !sim.aus) { if (sim.einzeln) { sim.einzeln = false; zeig(); return; } halt(); zeig(); info('Angehalten.'); return; }
      stand = letzterStand(); falsch = null; sim = { f: folge(prog), i: 0, t: 0, einzeln, weiter: true, aus: false }; info(einzeln ? 'Ein Schritt nach dem anderen: Tipp immer wieder auf „Schritt“.' : 'Schau, welcher Baustein gerade läuft.'); zeig();
    }
    function tick(dt) {
      const dauer = schnell ? 0.16 : 0.4; if (stand && stand.von) { stand.t += dt / dauer; if (stand.t >= 1) stand.von = null; }
      if (!sim || sim.aus || (stand && stand.von)) return; if (sim.pause > 0) { sim.pause -= dt; return; } if (sim.einzeln && !sim.weiter) return;
      if (stand.l.fertig) { ende(true); return; } if (sim.i >= sim.f.length) { ende(false); return; }
      const [b, pfad, runde] = sim.f[sim.i++], R = stand.l.R, von = { x: R.x, y: R.y, d: R.d, traegt: R.traegt }, e = stand.l.tu(b); sim.weiter = false; markiere(pfad, runde);
      if (e) { sim.aus = true; falsch = pfad; fehlt++; ton('klack'); vib(40); stand.von = b === 'v' ? { ...von, stoss: true } : null; stand.t = 0; zeig(); info(FEHLER[e] + ' Schau dir den roten Baustein an.' + (fehlt > 2 && lg.tipp ? ' Tipp: ' + lg.tipp : ''), 'schlecht'); return; }
      if (b === 'g') { ton(R.traegt ? 'klick' : 'pling'); sim.pause = dauer * 0.8; } else { stand.von = von; stand.t = 0; }
    }
    function ende(ok) {
      sim.aus = true; const n = groesse(prog); let vier = false; 
      if (!ok) { fehlt++; ton('klack'); info('Das Programm ist zu Ende, aber es fehlen noch Pakete.' + (fehlt > 2 && lg.tipp ? ' Tipp: ' + lg.tipp : ''), 'schlecht'); zeig(); return; }
      ton('melodie2'); ui.konfetti(60); vib([20, 40, 20]); const alt = M.k[lg.id] || 0; M.k[lg.id] = alt ? Math.min(alt, n) : n;
      if (lg.eigen) { info('Geliefert mit ' + n + ' Bausteinen.' + (alt && n < alt ? ' Neuer Rekord!' : alt ? ' Rekord: ' + Math.min(alt, n) + '.' : ' Dein Lager ist lösbar. Lass jemand anderen versuchen, es kürzer zu schaffen.'), 'gut'); }
      else { const s = sterne(lg, n), vorher = Object.keys(M.st).length; M.st[lg.id] = Math.max(M.st[lg.id] || 0, s); vier = vorher === 3 && Object.keys(M.st).length === 4; info('Geliefert! ' + '★'.repeat(s) + ' ' + n + ' Bausteine gebraucht.' + (s < 3 ? ' ★★★ gibt es mit ' + lg.ziel + '.' : ''), 'gut', nr < LAGER.length - 1 ? '<button type="button" data-a="next">Weiter ➜</button>' : ''); }
      if (vier) ui.toast('<b>📦 Der Lieferroboter fährt</b><span>Du triffst ihn ab jetzt in der Eingangshalle.</span>'); sichern(); zeig();
    }
    // ---------- Seite: Bausteine und Programm ----------
    const chip = (b, p) => { const an = gleicherPfad(p, zeiger), rot = falsch && gleicherPfad(p, falsch); return '<button type="button" class="rl-b rl-' + b + (an ? ' an' : '') + (rot ? ' rot' : '') + '" data-p="' + p.join(',') + '" aria-label="' + BEF[b][1] + '">' + BEF[b][0] + '</button>'; };
    function zeig() {
      const auf = (i) => i === 0 || M.st[LAGER[i - 1].id] || M.st[LAGER[i].id]; $('h2').textContent = lg.name;
      $('.rl-stufen').innerHTML = LAGER.map((l, i) => '<button type="button" data-s="' + i + '" class="' + (!lg.eigen && !baut && i === nr ? 'an' : '') + '"' + (auf(i) ? '' : ' disabled') + ' aria-label="' + l.name + '">' + (auf(i) ? i + 1 : '🔒') + '<small>' + '★'.repeat(M.st[l.id] || 0) + '</small></button>').join('') + '<button type="button" data-a="eigen" class="rl-eigen' + (lg.eigen || baut ? ' an' : '') + '">✏️ Eigene</button>';
      if (baut) { seiteBauen(); return; }
      const n = groesse(prog), laeuft = sim && !sim.aus;
      $('.rl-seite').innerHTML = '<div class="rl-befehle">' + Object.keys(BEF).map((b) => '<button type="button" class="rl-' + b + '" data-b="' + b + '"><b>' + BEF[b][0] + '</b><small>' + BEF[b][1] + '</small></button>').join('') + '<button type="button" class="rl-w" data-b="w"><b>🔁</b><small>Wiederholen</small></button></div>' +
        '<div class="rl-zahl"><b>' + n + '</b> von ' + lg.max + ' Bausteinen' + (lg.ziel ? '<small>★★★ mit ' + lg.ziel + '</small>' : '') + '</div>' +
        '<div class="rl-prog"><button type="button" class="rl-start' + (zeiger[0] < 0 ? ' an' : '') + '" data-p="-1">Start</button>' + prog.map((b, i) => (b.b ? '<span class="rl-loop' + (zeiger[0] === i ? ' offen' : '') + '"><button type="button" class="rl-n" data-n="' + i + '" aria-label="Anzahl ändern">🔁 ' + b.n + '×</button>' + '<button type="button" class="rl-in' + (gleicherPfad(zeiger, [i, -1]) ? ' an' : '') + '" data-p="' + i + ',-1" aria-label="In die Schleife">[</button>' + b.b.map((q, j) => chip(q, [i, j])).join('') + '<button type="button" class="rl-in' + (gleicherPfad(zeiger, [i]) ? ' an' : '') + '" data-p="' + i + '" aria-label="Hinter die Schleife">]</button></span>' : chip(b, [i]))).join('') + '</div>' +
        '<div class="rl-klein"><button type="button" data-a="weg"' + (zeiger[0] < 0 ? ' disabled' : '') + '>⌫ Löschen</button><button type="button" data-a="undo"' + (rueck.length ? '' : ' disabled') + '>↩ Zurück</button><button type="button" data-a="tempo" class="' + (schnell ? 'an' : '') + '">⏩ Schnell</button></div>' +
        '<div class="rl-tun"><button type="button" data-a="schritt">Schritt</button><button type="button" class="rl-los" data-a="los">' + (laeuft && !sim.einzeln ? '⏹ Anhalten' : '▶ Starten') + '</button></div>';
      const e = $('.rl-prog .an'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' });
    }
    function markiere(p, runde) { k.querySelectorAll('.rl-prog .lauf').forEach((e) => e.classList.remove('lauf')); const e = $('.rl-prog [data-p="' + p.join(',') + '"]'); if (e) { e.classList.add('lauf'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); } if (p.length === 2) { const n = $('[data-n="' + p[0] + '"]'); if (n) n.textContent = '🔁 ' + (runde + 1) + '/' + prog[p[0]].n; } }
    function lade(l, i = nr) { nr = i; lg = l; baut = null; prog = (M.prog[l.id] || []).map((b) => (b.b ? { n: b.n, b: b.b.slice() } : b)); zeiger = [prog.length - 1]; rueck = []; fehlt = 0; falsch = null; halt(); mass(); zeig(); info(prog.length ? 'Weiter am Programm schreiben oder starten.' : 'Bring jedes Paket auf eine grüne Ablage. Tipp auf die Befehle.'); }
    // ---------- Eigenes Lager ----------
    function eigenListe() { const l = M.eigen; if (l.length) { baut = null; lade(l[l.length - 1]); info('Dein Lager. Du kannst es ändern oder ein neues bauen.', '', '<button type="button" data-a="aendern">Ändern</button><button type="button" data-a="neu">Neu</button>'); } else neu(); }
    function neu() { baut = { id: 'e' + Date.now().toString(36), name: 'Eigenes Lager', karte: Array(6).fill('.......'), start: [0, 0, 0], max: 20, eigen: true }; sim = null; mass(); zeig(); info('Bau ein Lager: erst etwas auswählen, dann ein Feld antippen.'); }
    const WERK = [['#', 'Regal'], ['p', 'Paket'], ['z', 'Ablage'], ['s', 'Start'], ['.', 'Leer']];
    function seiteBauen() { $('h2').textContent = 'Eigenes Lager'; const t = baut.karte.join(''), np = (t.match(/p/g) || []).length, nz = (t.match(/z/g) || []).length;
      $('.rl-seite').innerHTML = '<div class="rl-werk">' + WERK.map(([w, n]) => '<button type="button" data-w="' + w + '" class="' + (w === werkzeug ? 'an' : '') + '"><i class="rl-i rl-i' + ({ '#': 'r', '.': 'l' }[w] || w) + '"></i>' + n + '</button>').join('') + '</div><p class="rl-regel">Pakete: ' + np + ' · Ablagen: ' + nz + '. Es müssen gleich viele sein. Danach musst du dein Lager selbst lösen, sonst weiß niemand, ob es geht.</p><div class="rl-tun"><button type="button" data-a="abbruch">Abbrechen</button><button type="button" class="rl-los" data-a="fertig"' + (gueltig(baut) ? '' : ' disabled') + '>Fertig, lösen</button></div>'; }
    cv.addEventListener('pointerdown', (e) => { if (!baut) return; e.preventDefault(); const r = cv.getBoundingClientRect(), a = (e.clientX - r.left - ox) / (0.87 * m), b = (e.clientY - r.top - oy) / (0.5 * m), x = Math.round((a + b) / 2), y = Math.round((b - a) / 2); if (y < 0 || y >= baut.karte.length || x < 0 || x >= baut.karte[0].length) return;
      const [sx, sy, sd] = baut.start; if (werkzeug === 's') { if (sx === x && sy === y) baut.start = [x, y, (sd + 1) % 4]; else if (baut.karte[y][x] !== '#') baut.start = [x, y, sd]; } else { if (werkzeug === '#' && sx === x && sy === y) return; const z = baut.karte[y]; baut.karte[y] = z.slice(0, x) + (z[x] === werkzeug ? '.' : werkzeug) + z.slice(x + 1); } ton('klick'); seiteBauen(); });
    // ---------- Bild ----------
    const vieleck = (pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
    function kasten(x, y, w, t, z0, z1, oben, links, rechts) { const a = x - w, b = x + w, d = y - t, e = y + t; vieleck([P(a, e, z0), P(b, e, z0), P(b, e, z1), P(a, e, z1)], links); vieleck([P(b, d, z0), P(b, e, z0), P(b, e, z1), P(b, d, z1)], rechts); vieleck([P(a, d, z1), P(b, d, z1), P(b, e, z1), P(a, e, z1)], oben); }
    const paket = (x, y, z) => { kasten(x, y, 0.24, 0.24, z, z + 0.36, '#e8b877', '#c98f4a', '#b57d3c'); vieleck([P(x - 0.24, y - 0.05, z + 0.361), P(x + 0.24, y - 0.05, z + 0.361), P(x + 0.24, y + 0.05, z + 0.361), P(x - 0.24, y + 0.05, z + 0.361)], '#f7e2b8'); };
    function roboter(x, y, w, traegt, t) {
      const fx = Math.cos(w), fy = Math.sin(w), q = P(x, y, 0.02); c.fillStyle = 'rgba(20,28,50,.25)'; c.beginPath(); c.ellipse(q[0], q[1], 0.42 * m, 0.25 * m, 0, 0, 7); c.fill();
      const huepf = 0.02 * Math.sin(t * 9); for (const s of [-1, 1]) { const r = P(x - fy * 0.27 * s, y + fx * 0.27 * s, 0.1); c.fillStyle = '#20273a'; c.beginPath(); c.ellipse(r[0], r[1], 0.15 * m, 0.17 * m, 0, 0, 7); c.fill(); }
      const dreh = (a, b, z) => P(x + fx * a - fy * b, y + fy * a + fx * b, z + huepf), ring = (r, z) => { const o = []; for (let i = 0; i < 8; i++) { const v = (i + 0.5) * Math.PI / 4; o.push(dreh(Math.cos(v) * r, Math.sin(v) * r * 0.92, z)); } return o; };
      const u = ring(0.31, 0.12), o = ring(0.29, 0.62); c.fillStyle = '#d9e2f1'; c.beginPath(); const alle = u.concat(o).sort((a, b) => a[0] - b[0]), l = alle[0][0], r = alle[alle.length - 1][0], my = P(x, y, 0.12 + huepf)[1], oben = P(x, y, 0.62 + huepf)[1], hb = (r - l) / 2, g = c.createLinearGradient(l, 0, r, 0); g.addColorStop(0, '#f6f9ff'); g.addColorStop(0.55, '#dbe4f3'); g.addColorStop(1, '#a9b7d1'); c.fillStyle = g; c.ellipse((l + r) / 2, my, hb, hb * 0.56, 0, 0, Math.PI); c.ellipse((l + r) / 2, oben, hb, hb * 0.56, 0, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = '#35c98f'; c.beginPath(); c.ellipse((l + r) / 2, oben, hb * 0.86, hb * 0.46, 0, 0, 7); c.fill(); vieleck([dreh(0.24, 0, 0.625), dreh(-0.06, 0.15, 0.625), dreh(-0.06, -0.15, 0.625)], '#ffffff');
      // Gesicht nur, wenn er nach vorn schaut (Süd oder Ost)
      if (fx + fy > 0.2) { const vis = [dreh(0.29, -0.17, 0.5), dreh(0.29, 0.17, 0.5), dreh(0.31, 0.17, 0.27), dreh(0.31, -0.17, 0.27)]; vieleck(vis, '#1b2440'); c.fillStyle = '#7ff0ff'; const zu = Math.sin(t * 1.3) > 0.985; for (const s of [-0.075, 0.075]) { const a = dreh(0.32, s, 0.39); c.beginPath(); c.ellipse(a[0], a[1], 0.035 * m, (zu ? 0.008 : 0.05) * m, 0, 0, 7); c.fill(); } }
      if (traegt) paket(x, y, 0.68 + huepf);
    }
    function male(jetzt) {
      if (!k.isConnected) { cancelAnimationFrame(raf); removeEventListener('resize', mass); sichern(); fertig(M); return; } raf = requestAnimationFrame(male);
      const dt = Math.min(0.2, (jetzt - letzte) / 1000 || 0), t = jetzt / 1000; letzte = jetzt; if (!baut) tick(dt); const L = baut || lg, K = L.karte, st = stand && !baut ? stand.l : null;
      const h = c.createLinearGradient(0, 0, 0, H); h.addColorStop(0, '#26335a'); h.addColorStop(1, '#3f5487'); c.fillStyle = h; c.fillRect(0, 0, W, H);
      const nx = K[0].length, ny = K.length; vieleck([P(-0.62, ny - 0.38, -0.3), P(nx - 0.38, ny - 0.38, -0.3), P(nx - 0.38, ny - 0.38, 0), P(-0.62, ny - 0.38, 0)], '#7f8db0'); vieleck([P(nx - 0.38, -0.62, -0.3), P(nx - 0.38, ny - 0.38, -0.3), P(nx - 0.38, ny - 0.38, 0), P(nx - 0.38, -0.62, 0)], '#68769a'); vieleck([P(-0.62, -0.62), P(nx - 0.38, -0.62), P(nx - 0.38, ny - 0.38), P(-0.62, ny - 0.38)], '#a9b5d0');
      const feld = (x, y, f, r = 0.47) => vieleck([P(x - r, y - r), P(x + r, y - r), P(x + r, y + r), P(x - r, y + r)], f);
      let R, w, hebe = 0; if (baut) { R = { x: L.start[0], y: L.start[1], traegt: false }; w = L.start[2] * Math.PI / 2; } else { const q = stand.l.R, v = stand.von; R = { x: q.x, y: q.y, traegt: q.traegt }; w = q.d * Math.PI / 2; if (v) { const u = stand.t * stand.t * (3 - 2 * stand.t); if (v.stoss) { const s = Math.sin(stand.t * Math.PI) * 0.22; R.x += DX[v.d] * s; R.y += DY[v.d] * s; } else { R.x = v.x + (q.x - v.x) * u; R.y = v.y + (q.y - v.y) * u; let dd = q.d - v.d; if (dd > 2) dd -= 4; if (dd < -2) dd += 4; w = (v.d + dd * u) * Math.PI / 2; } } }
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const f = K[y][x]; feld(x, y, (x + y) % 2 ? '#dfe6f3' : '#eef2fa'); if (f === 'z') { feld(x, y, '#35c98f', 0.42); feld(x, y, '#c8f5e0', 0.32); } if (x === L.start[0] && y === L.start[1]) { const p = P(x, y); c.strokeStyle = '#4f88c8'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(p[0], p[1], 0.4 * m, 0.23 * m, 0, 0, 7); c.stroke(); } }
      const dinge = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { if (K[y][x] === '#') dinge.push([x + y, () => { kasten(x, y, 0.44, 0.44, 0, 0.62, '#5d79b8', '#46609b', '#374e82'); for (const [i, f] of [[-0.22, '#ffd166'], [0.2, '#ef7f6d']]) kasten(x + i, y, 0.15, 0.24, 0.62, 0.62 + (i < 0 ? 0.24 : 0.16), f, '#00000022', '#00000033'); }]); if (baut && K[y][x] === 'p') dinge.push([x + y, () => paket(x, y, 0)]); }
      if (st) { for (const p of st.pakete) dinge.push([p[0] + p[1] - 0.1, () => paket(p[0], p[1], 0)]); for (const z of st.ziele) if (z[2]) dinge.push([z[0] + z[1] - 0.1, () => paket(z[0], z[1], 0)]); }
      dinge.push([R.x + R.y + 0.05, () => roboter(R.x, R.y, w, R.traegt, t)]); dinge.sort((a, b) => a[0] - b[0]).forEach((d) => d[1]());
    }
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.a === 'zu') ui.ebeneZu(); else if (d.s !== undefined) lade(LAGER[+d.s], +d.s); else if (d.a === 'next') lade(LAGER[nr + 1], nr + 1);
      else if (d.b) dazu(d.b === 'w' ? { n: 2, b: [] } : d.b); else if (d.n !== undefined) { halt(); merken(); const q = prog[+d.n]; q.n = q.n >= 9 ? 2 : q.n + 1; zeiger = [+d.n, q.b.length - 1]; setze(); }
      else if (d.p !== undefined) { if (sim) halt(); zeiger = d.p.split(',').map(Number); zeig(); }
      else if (d.a === 'weg') weg(); else if (d.a === 'undo' && rueck.length) { halt(); falsch = null; [prog, zeiger] = JSON.parse(rueck.pop()); setze(); }
      else if (d.a === 'tempo') { schnell = !schnell; b.classList.toggle('an', schnell); } else if (d.a === 'los') starte(false); else if (d.a === 'schritt') starte(true);
      else if (d.a === 'eigen') eigenListe(); else if (d.a === 'neu') neu(); else if (d.a === 'aendern') { baut = JSON.parse(JSON.stringify(lg)); sim = null; mass(); zeig(); info('Wähl etwas aus und tipp dann auf ein Feld.'); }
      else if (d.w) { werkzeug = d.w; seiteBauen(); if (d.w === 's') info('Nochmal auf den Roboter tippen dreht ihn.'); } else if (d.a === 'abbruch') { lade(LAGER[nr], nr); }
      else if (d.a === 'fertig') { const i = M.eigen.findIndex((l) => l.id === baut.id); if (i >= 0) M.eigen[i] = baut; else M.eigen.push(baut); if (M.eigen.length > 3) M.eigen.shift(); delete M.k[baut.id]; delete M.prog[baut.id]; sichern(); lade(baut); info('Jetzt zeig, dass dein Lager lösbar ist.'); } });
    addEventListener('resize', mass); lade(LAGER[nr], nr); k.__rl = { P, get sim() { return sim; }, get stand() { return stand; } }; raf = requestAnimationFrame(male);
  });
}
