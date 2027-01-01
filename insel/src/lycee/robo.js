// 🤖 Roboter-Labor im Informatikraum (25.12.2026): Lieferroboter mit Bausteinen programmieren, Fehler finden, kürzer schreiben, eigene Lager bauen.
// Lernsinn: Ablauf planen, Muster erkennen (Schleife), aus dem Fehler schließen, welcher Schritt falsch ist. Jetons: alltag.js.
// Rechnung: robo-rechnen.js. Spielstand: S.merke.robo = { prog: { id: Programm }, st: { id: Sterne }, k: { id: Bausteine }, eigen: [Lager] }
import { LAGERHALLE, lagerBuehne } from './robo-3d.js';
import { LAGER, DX, DY, groesse, sterne, folge, lauf, gueltig } from './robo-rechnen.js';
const BEF = { v: ['↑', 'Vor'], l: ['↶', 'Links'], r: ['↷', 'Rechts'], g: ['✋', 'Greifen'] };
const FEHLER = { regal: 'Hier steht ein Regal oder das Lager ist zu Ende.', keinPaket: 'Hier liegt kein Paket.', keineAblage: 'Hier ist keine freie Ablage.' };

export function roboLabor({ ui, zustand, sichern, ton, vib = () => {}, platz, klang }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.robo = S.merke.robo || { prog: {}, st: {}, k: {}, eigen: [] }; M.eigen = M.eigen || [];
    let nr = Math.max(0, LAGER.findIndex((l) => !M.st[l.id])), lg, prog, zeiger = [-1], rueck = [], sim = null, schnell = false, fehlt = 0, baut = null, werkzeug = '#', falsch = null;
    const k = ui.ebeneAuf('robo', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="rl-in p3-spiel"><div class="rl-kopf"><h2></h2><div class="rl-stufen"></div></div><div class="p3-frei rl-feld"></div><button type="button" class="rl-mit" data-a="mit" aria-pressed="false">🎥 Mitfahren</button><div class="rl-info" role="status"></div><div class="rl-seite"></div></div>');
    const $ = (q) => k.querySelector(q), cv = $('.rl-feld'), P3 = platz.auf({ karte: k, ort: LAGERHALLE, licht: [0.95, 0.5, 0.5, 2] }), B3 = lagerBuehne(P3, { klang });
    const info = (t, art = '', knopf = '') => { const e = $('.rl-info'); e.textContent = t; e.className = 'rl-info ' + art; if (knopf) e.insertAdjacentHTML('beforeend', ' ' + knopf); };
    const letzterStand = () => { const l = lauf(lg); return { l, R: { x: l.R.x, y: l.R.y, d: l.R.d }, von: null, t: 0 }; };
    let stand = null;
    // ---------- Programm bearbeiten ----------
    const block = (p) => (p.length === 1 ? prog[p[0]] : prog[p[0]].b[p[1]]), gleicherPfad = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    function merken() { rueck.push(JSON.stringify([prog, zeiger])); if (rueck.length > 60) rueck.shift(); falsch = null; }
    function halt() { sim = null; stand = letzterStand(); B3.waren(stand.l); }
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
      halt(); falsch = null; sim = { f: folge(prog), i: 0, t: 0, einzeln, weiter: true, aus: false }; info(einzeln ? 'Ein Schritt nach dem anderen: Tipp immer wieder auf „Schritt“.' : 'Schau, welcher Baustein gerade läuft.'); zeig();
    }
    function tick(dt) {
      const dauer = schnell ? 0.16 : 0.4; if (stand && stand.von) { stand.t += dt / dauer; if (stand.t >= 1) stand.von = null; }
      if (!sim || sim.aus || (stand && stand.von)) return; if (sim.pause > 0) { sim.pause -= dt; return; } if (sim.einzeln && !sim.weiter) return;
      if (stand.l.fertig) { ende(true); return; } if (sim.i >= sim.f.length) { ende(false); return; }
      const [b, pfad, runde] = sim.f[sim.i++], R = stand.l.R, von = { x: R.x, y: R.y, d: R.d, traegt: R.traegt }, e = stand.l.tu(b); sim.weiter = false; markiere(pfad, runde); if (!e) { if (b === 'v') B3.schritt(R.x, R.y); else if (b === 'g') (R.traegt ? B3.greif : B3.ablege)(R.x, R.y, dauer * 0.8); klang.eins(b === 'v' ? 'schritt' : 'tick'); }
      if (e) { sim.aus = true; falsch = pfad; fehlt++; B3.fehler(); vib(40); stand.von = b === 'v' ? { ...von, stoss: true } : null; stand.t = 0; zeig(); info(FEHLER[e] + ' Schau dir den roten Baustein an.' + (fehlt > 2 && lg.tipp ? ' Tipp: ' + lg.tipp : ''), 'schlecht'); return; }
      if (b === 'g') sim.pause = dauer * 1.1; else { stand.von = von; stand.t = 0; }
    }
    function ende(ok) {
      sim.aus = true; const n = groesse(prog); let vier = false; 
      if (!ok) { fehlt++; B3.fehler(); info('Das Programm ist zu Ende, aber es fehlen noch Pakete.' + (fehlt > 2 && lg.tipp ? ' Tipp: ' + lg.tipp : ''), 'schlecht'); zeig(); return; }
      B3.jubel(); ui.konfetti(60); vib([20, 40, 20]); const alt = M.k[lg.id] || 0; M.k[lg.id] = alt ? Math.min(alt, n) : n;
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
      roll($('.rl-prog .an'));
    }
    // nur das Programmfeld rollen, nie die ganze Karte
    function roll(e) { const f = $('.rl-prog'); if (!e || !f) return; const a = e.getBoundingClientRect(), b = f.getBoundingClientRect(); if (a.top < b.top + 6) f.scrollTop += a.top - b.top - 8; else if (a.bottom > b.bottom - 6) f.scrollTop += a.bottom - b.bottom + 8; }
    function markiere(p, runde) { k.querySelectorAll('.rl-prog .lauf').forEach((e) => e.classList.remove('lauf')); const e = $('.rl-prog [data-p="' + p.join(',') + '"]'); if (e) { e.classList.add('lauf'); roll(e); } if (p.length === 2) { const n = $('[data-n="' + p[0] + '"]'); if (n) n.textContent = '🔁 ' + (runde + 1) + '/' + prog[p[0]].n; } }
    function lade(l, i = nr) { nr = i; lg = l; baut = null; prog = (M.prog[l.id] || []).map((b) => (b.b ? { n: b.n, b: b.b.slice() } : b)); zeiger = [prog.length - 1]; rueck = []; fehlt = 0; falsch = null; B3.lade(l.karte, l.start); halt(); zeig(); info(prog.length ? 'Weiter am Programm schreiben oder starten.' : 'Bring jedes Paket auf eine grüne Ablage. Tipp auf die Befehle.'); }
    // ---------- Eigenes Lager ----------
    function eigenListe() { const l = M.eigen; if (l.length) { baut = null; lade(l[l.length - 1]); info('Dein Lager. Du kannst es ändern oder ein neues bauen.', '', '<button type="button" data-a="aendern">Ändern</button><button type="button" data-a="neu">Neu</button>'); } else neu(); }
    function neu() { baut = { id: 'e' + Date.now().toString(36), name: 'Eigenes Lager', karte: Array(6).fill('.......'), start: [0, 0, 0], max: 20, eigen: true }; bauAn(); zeig(); info('Bau ein Lager: erst etwas auswählen, dann ein Feld antippen.'); }
    function bauAn() { sim = null; if (B3.mit) mitfahren(false); B3.lade(baut.karte, baut.start); B3.waren(null, true); }
    function mitfahren(an) { B3.mitfahren(an); const b = $('.rl-mit'); b.setAttribute('aria-pressed', an); b.classList.toggle('an', an); }
    const WERK = [['#', 'Regal'], ['p', 'Paket'], ['z', 'Ablage'], ['s', 'Start'], ['.', 'Leer']];
    function seiteBauen() { $('h2').textContent = 'Eigenes Lager'; const t = baut.karte.join(''), np = (t.match(/p/g) || []).length, nz = (t.match(/z/g) || []).length;
      $('.rl-seite').innerHTML = '<div class="rl-werk">' + WERK.map(([w, n]) => '<button type="button" data-w="' + w + '" class="' + (w === werkzeug ? 'an' : '') + '"><i class="rl-i rl-i' + ({ '#': 'r', '.': 'l' }[w] || w) + '"></i>' + n + '</button>').join('') + '</div><p class="rl-regel">Pakete: ' + np + ' · Ablagen: ' + nz + '. Es müssen gleich viele sein. Danach musst du dein Lager selbst lösen, sonst weiß niemand, ob es geht.</p><div class="rl-tun"><button type="button" data-a="abbruch">Abbrechen</button><button type="button" class="rl-los" data-a="fertig"' + (gueltig(baut) ? '' : ' disabled') + '>Fertig, lösen</button></div>'; }
    cv.addEventListener('pointerdown', (e) => { if (!baut) return; e.preventDefault(); const f = B3.feldBei(e); if (!f) return; const [x, y] = f;
      const [sx, sy, sd] = baut.start; if (werkzeug === 's') { if (sx === x && sy === y) baut.start = [x, y, (sd + 1) % 4]; else if (baut.karte[y][x] !== '#') baut.start = [x, y, sd]; } else { if (werkzeug === '#' && sx === x && sy === y) return; const z = baut.karte[y]; baut.karte[y] = z.slice(0, x) + (z[x] === werkzeug ? '.' : werkzeug) + z.slice(x + 1); } B3.umbau(baut.karte, baut.start); B3.waren(null, true); ton('klick'); seiteBauen(); });
    // ---------- Bild ----------
    P3.bild = (dt, t) => { if (!baut) tick(dt); let R, w; const L = baut || lg;
      if (baut) { R = { x: L.start[0], y: L.start[1] }; w = L.start[2] * Math.PI / 2; } else { const q = stand.l.R, v = stand.von; R = { x: q.x, y: q.y }; w = q.d * Math.PI / 2; if (v) { const f = sim && !sim.einzeln && !v.stoss && (sim.f[sim.i] || [])[0] === 'v' ? 0.75 : 0, u = stand.t * f + (1 - f) * stand.t * stand.t * (3 - 2 * stand.t); if (v.stoss) { const s = Math.sin(stand.t * Math.PI) * 0.16; R.x += DX[v.d] * s; R.y += DY[v.d] * s; } else { R.x = v.x + (q.x - v.x) * u; R.y = v.y + (q.y - v.y) * u; let dd = q.d - v.d; if (dd > 2) dd -= 4; if (dd < -2) dd += 4; w = (v.d + dd * u) * Math.PI / 2; } } }
      B3.bild(dt, t, R, w, true); };
    const wache = setInterval(() => { if (k.isConnected) return; clearInterval(wache); klang.still(); B3.ende(); P3.zu(); sichern(); fertig(M); }, 150);
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.a === 'zu') ui.ebeneZu(); else if (d.a === 'mit') { ton('klick'); if (!baut) mitfahren(!B3.mit); } else if (d.s !== undefined) lade(LAGER[+d.s], +d.s); else if (d.a === 'next') lade(LAGER[nr + 1], nr + 1);
      else if (d.b) dazu(d.b === 'w' ? { n: 2, b: [] } : d.b); else if (d.n !== undefined) { halt(); merken(); const q = prog[+d.n]; q.n = q.n >= 9 ? 2 : q.n + 1; zeiger = [+d.n, q.b.length - 1]; setze(); }
      else if (d.p !== undefined) { if (sim) halt(); zeiger = d.p.split(',').map(Number); zeig(); }
      else if (d.a === 'weg') weg(); else if (d.a === 'undo' && rueck.length) { halt(); falsch = null; [prog, zeiger] = JSON.parse(rueck.pop()); setze(); }
      else if (d.a === 'tempo') { schnell = !schnell; b.classList.toggle('an', schnell); } else if (d.a === 'los') starte(false); else if (d.a === 'schritt') starte(true);
      else if (d.a === 'eigen') eigenListe(); else if (d.a === 'neu') neu(); else if (d.a === 'aendern') { baut = JSON.parse(JSON.stringify(lg)); bauAn(); zeig(); info('Wähl etwas aus und tipp dann auf ein Feld.'); }
      else if (d.w) { werkzeug = d.w; seiteBauen(); if (d.w === 's') info('Nochmal auf den Roboter tippen dreht ihn.'); } else if (d.a === 'abbruch') { lade(LAGER[nr], nr); }
      else if (d.a === 'fertig') { const i = M.eigen.findIndex((l) => l.id === baut.id); if (i >= 0) M.eigen[i] = baut; else M.eigen.push(baut); if (M.eigen.length > 3) M.eigen.shift(); delete M.k[baut.id]; delete M.prog[baut.id]; sichern(); lade(baut); info('Jetzt zeig, dass dein Lager lösbar ist.'); } });
    lade(LAGER[nr], nr); k.__rl = { ort: B3.ort, B3, get sim() { return sim; }, get stand() { return stand; } }
  });
}
