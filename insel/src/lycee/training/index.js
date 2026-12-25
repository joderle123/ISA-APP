// Kompass-Training (Auftrag 24.12.2026: „kein Story-Spiel, lass dir etwas anderes einfallen“).
// Je Heft ein kurzes Spiel, bei dem das Spielen selbst die Fähigkeit übt: Abstand lesen, ruhig zielen, Gedanken ziehen lassen …
// Aufbau: Übersicht → Regel in einem Satz → Runde (1–2 Minuten) → Auswertung mit einer Zahl aus dem eigenen Spiel („Das zeigt dein Spiel“).
// Keine Geschichte, keine Dialoge, keine Jetons. Stand je Spiel in S.merke.tr[id] = { stufe, st: {1: Sterne}, b: {1: Punkte} }.
import { esc } from '../kurs/rahmen.js';
import { createBuehne } from './buehne.js';
import { ARCADE } from './arcade.js';
import { KOPF } from './kopf.js';
import { MENSCHEN } from './menschen.js';
import { klassenQuiz } from './klasse.js';
import { zwickEcken } from './ecken.js';
import { vierSchloesser } from './schloss.js';
import { frisch, marke } from './malen.js';
import { WEGE, deinWeg, fallFuerAlle } from './weg.js';

const STUFEN = 5;
// Wörter der Kopfzeile (mit Leerzeichen, damit die Übersetzung sie von gleichen Wörtern im Spiel unterscheidet)
const WORT = { Schloss: 'Schloss ', Runde: 'Runde ', Punkte: 'Punkte ', Versuch: 'Versuch ', Weg: 'Weg ', Aufgabe: 'Aufgabe ', Offen: 'Offen ', Person: 'Person ', Zeit: 'Zeit ', Wurf: 'Wurf ', Ballon: 'Ballon ', Sicher: 'Sicher ', Du: 'Du ', Gegner: 'Gegner ', Gefunden: 'Gefunden ', Anstoßen: 'Anstoßen ', Bild: 'Bild ', Frage: 'Frage ', Einschlafen: 'Einschlafen ', Schlaf: 'Schlaf ', Beitrag: 'Beitrag ', Sterne: 'Sterne ', Werkzeuge: 'Werkzeuge ', Notiert: 'Notiert ', 'Wichtig offen': 'Wichtig offen ' };
const REIHE = ['namen', 'wette', 'koerper', 'woche', 'ziehen', 'abstand', 'kuehl', 'echt', 'abend', 'blind', 'hofblick', 'nochmal', 'imblick', 'zweiter', 'pumpe', 'wurf'];

export function createTraining(K) {
  const { root, ui, audio, vib = () => {}, steuerung, input } = K;
  const ALLE = Object.assign({}, ARCADE, KOPF, MENSCHEN), SPIELE = REIHE.filter((id) => ALLE[id]).map((id) => Object.assign(ALLE[id], { id }));
  const KLANG = { gut: 'chime', schlecht: 'error', tipp: 'click', blase: 'bubble', wusch: 'whoosh', fertig: 'restore', klack: 'tile', auf: 'open', plus: 'pickup' };
  let A = null;
  const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.05 : 1);
  const stand = (id) => { const S = K.zustand(); if (!S) return { st: {}, b: {} }; const M = (S.merke = S.merke || {}); M.tr = M.tr || {}; const s = (M.tr[id] = M.tr[id] || {}); s.st = s.st || {}; s.b = s.b || {}; return s; };
  const frei = (id) => { const s = stand(id).st; let n = 1; while (n < STUFEN && s[n]) n++; return n; };   // nächste Stufe: sobald die davor mindestens einen Stern hat
  const sterne = (id) => Object.values(stand(id).st).reduce((a, b) => a + b, 0);
  const st3 = (n) => '<span class="tr-st" aria-label="' + n + ' von 3 Sternen">' + [1, 2, 3].map((i) => '<i class="' + (i <= n ? 'an' : '') + '">★</i>').join('') + '</span>';

  function auf(fenster) {
    const el = document.createElement('div'); el.className = 'tr' + (steuerung.wenigBewegung ? ' ruhig' : ''); el.innerHTML = '<div class="tr-kopf"><button type="button" class="tr-zu" aria-label="Schließen">✕</button><b class="tr-titel"></b><div class="tr-werte"></div></div><div class="tr-feld"></div>';
    document.body.appendChild(el); root.classList.add('tr-an');
    A = { el, feld: el.querySelector('.tr-feld'), werte: el.querySelector('.tr-werte'), titel: el.querySelector('.tr-titel'), fenster, lauf: new Set(), aus: [], d3: null, ende: false, frei0: steuerung.frei };
    input.setEnabled(false); steuerung.frei = false;
    const X = A; X.stop = new Promise((_, nein) => { X.weg = () => { if (X.ende) return; X.ende = true; nein(new Error('ABBRUCH')); }; }); X.stop.catch(() => {});
    el.querySelector('.tr-zu').onclick = () => { ton('tipp'); X.weg(); };
    X.taste = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); X.weg(); } }; document.addEventListener('keydown', X.taste, true);
    let t0 = performance.now(); const bild = (t) => { if (A !== X) return; const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; if (!document.hidden) for (const f of [...X.lauf]) { try { f(dt, t / 1000); } catch (e) { console.error('Training', e); X.lauf.delete(f); } } requestAnimationFrame(bild); }; requestAnimationFrame(bild);
  }
  function zu() { const X = A; if (!X) return; raeumen(X); A = null; X.ende = true; X.el.remove(); root.classList.remove('tr-an', 'tr-3d'); document.removeEventListener('keydown', X.taste, true); const offen = ui.ebeneArt && ui.ebeneArt(); steuerung.frei = !offen && !X.fenster; input.setEnabled(!offen && !X.fenster); }
  function raeumen(X) { X.lauf.clear(); for (const f of X.aus.splice(0)) { try { f(); } catch (e) { console.warn(e); } } if (X.d3) { X.d3.zu(); X.d3 = null; root.classList.remove('tr-3d'); X.el.classList.remove('d3'); } X.werte.innerHTML = ''; X.feld.className = 'tr-feld'; }
  const ton = (n, o) => { if (audio) audio.play(KLANG[n] || n, o); };

  // Was ein Spiel bekommt
  function werkzeug(X, spiel, stufe) {
    const oder = (p) => Promise.race([p, X.stop]);
    const G = {
      feld: X.feld, stufe, ton, vib, ruhig: !!steuerung.wenigBewegung, schnell: schnell(), esc, farbe: spiel.farbe, zeitlos: !!ui.zeitlos,
      get ende() { return X.ende; },
      schlaf: (ms) => oder(new Promise((ok) => setTimeout(ok, ms * schnell()))),
      je: (f) => { X.lauf.add(f); return () => X.lauf.delete(f); },
      aus: (f) => X.aus.push(f),
      frisch: (liste, text) => { const s = stand(spiel.id); return frisch(liste, s.da = s.da || [], text); },   // zuerst, was noch nicht dran war
      dran: (text) => { const s = stand(spiel.id), d = s.da = s.da || []; d.push(marke(text)); if (d.length > 120) d.splice(0, d.length - 120); },
      zeig: (o) => { X.z = o; },   // Zustand für Prüfskripte
      warte: (promise) => oder(promise),
      seite: (html, klasse = '') => { X.feld.className = 'tr-feld ' + klasse; X.feld.innerHTML = html; return X.feld; },
      // Klick auf [data-w] im Element; ms: Zeitgrenze (null = keine Wahl)
      wahl: (el = X.feld, ms = 0) => oder(new Promise((ok) => { let t = 0; const f = (e) => { const b = e.target.closest && e.target.closest('[data-w]'); if (!b || b.disabled || !el.contains(b)) return; el.removeEventListener('click', f); clearTimeout(t); ton('tipp'); ok(b.dataset.w); }; el.addEventListener('click', f); if (ms && !ui.zeitlos) t = setTimeout(() => { el.removeEventListener('click', f); ok(null); }, ms); X.aus.push(() => { clearTimeout(t); el.removeEventListener('click', f); }); })),
      werte: (o) => { X.werte.innerHTML = Object.entries(o).map(([k, v]) => '<span><small>' + esc(WORT[k] || k) + '</small><b>' + esc(String(v)) + '</b></span>').join(''); },
      ansage: (t, art = '') => { for (const a of X.el.querySelectorAll('.tr-ansage')) a.remove(); const d = document.createElement('div'); d.className = 'tr-ansage ' + art; d.textContent = t; X.el.appendChild(d); setTimeout(() => d.remove(), 1500); },
      // Zeichenfläche in Bildschirmgröße; zeichne(c, w, h, dt, t) läuft je Bild. Punkte in CSS-Pixeln.
      flaeche: (zeichne, klasse = '') => {
        const cv = document.createElement('canvas'); cv.className = 'tr-cv ' + klasse; X.feld.appendChild(cv); const c = cv.getContext('2d'), Z = { cv, c, w: 0, h: 0, zeiger: { x: 0, y: 0, an: false } };
        const mass = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); Z.w = r.width; Z.h = r.height; const W = Math.round(r.width * d), H = Math.round(r.height * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } c.setTransform(d, 0, 0, d, 0, 0); };
        mass(); const wo = (e) => { const r = cv.getBoundingClientRect(); Z.zeiger.x = e.clientX - r.left; Z.zeiger.y = e.clientY - r.top; };
        cv.addEventListener('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* älterer Browser */ } wo(e); Z.zeiger.an = true; if (Z.runter) Z.runter(Z.zeiger.x, Z.zeiger.y, e); });
        cv.addEventListener('pointermove', (e) => { wo(e); if (Z.zieht) Z.zieht(Z.zeiger.x, Z.zeiger.y, e); });
        for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, (e) => { wo(e); if (Z.zeiger.an && Z.hoch) Z.hoch(Z.zeiger.x, Z.zeiger.y, e); Z.zeiger.an = false; });
        G.je((dt, t) => { mass(); zeichne(c, Z.w, Z.h, dt, t); }); return Z;
      },
      // 3D-Bühne im Schulhaus (buehne.js)
      buehne: async (o) => { X.d3 = createBuehne(K); X.el.classList.add('d3'); root.classList.add('tr-3d'); await oder(X.d3.auf(o)); G.je((dt, t) => X.d3 && X.d3.tick(dt, t)); return X.d3; },
    };
    return G;
  }

  async function runde(spiel, stufe) {
    const X = A, S = spiel.stufen[stufe - 1]; raeumen(X); X.titel.textContent = spiel.titel; X.el.dataset.spiel = spiel.id; X.el.style.setProperty('--f', spiel.farbe);
    const G = werkzeug(X, spiel, stufe);
    G.seite('<div class="tr-start"><div class="tr-sy">' + spiel.sy + '</div><span class="tr-klein">Stufe ' + stufe + ' von ' + STUFEN + '</span><h2>' + esc(S.t) + '</h2><p>' + S.regel + '</p>' + (S.tipp ? '<p class="tr-tipp">' + S.tipp + '</p>' : '') + '<button type="button" class="tr-btn haupt" data-w="los">Los</button></div>', 'mitte');
    await G.wahl(); X.feld.innerHTML = '';
    const r = await G.warte(spiel.spiele(G, stufe, S)); if (X.ende) throw new Error('ABBRUCH');
    raeumen(X);
    const s = stand(spiel.id), n = Math.max(0, Math.min(3, r.sterne)), rekord = r.punkte > (s.b[stufe] || 0) && !!s.b[stufe]; s.st[stufe] = Math.max(s.st[stufe] || 0, n); if (!s.st[stufe]) delete s.st[stufe]; s.b[stufe] = Math.max(s.b[stufe] || 0, r.punkte); s.n = (s.n || 0) + 1; K.sichern();
    ton(n ? 'fertig' : 'blase'); if (n === 3 && ui.konfetti) ui.konfetti(50);
    const kann = n > 0 && stufe < STUFEN;
    G.seite('<div class="tr-ende"><div class="tr-ende-l">' + st3(n) + '<div class="tr-zahl">' + esc(String(r.gross != null ? r.gross : r.punkte)) + '</div><small>' + esc(r.einheit || 'Punkte') + (rekord ? ' · neuer Bestwert' : '') + '</small></div>' +
      '<div class="tr-ende-r">' + (r.bild ? '<div class="tr-bild">' + r.bild + '</div>' : '') + '<h3>Das zeigt dein Spiel</h3><p class="tr-satz">' + r.zeigt + '</p>' + (r.merke || S.merke ? '<h3>Für den Alltag</h3><p>' + (r.merke || S.merke) + '</p>' : '') + '</div>' +
      '<div class="tr-knoepfe">' + (X.fenster ? '' : '<button type="button" class="tr-btn" data-w="zurueck">Übersicht</button>') + '<button type="button" class="tr-btn' + (kann || X.fenster ? '' : ' haupt') + '" data-w="nochmal">Nochmal</button>' + (kann ? '<button type="button" class="tr-btn' + (X.fenster ? '' : ' haupt') + '" data-w="weiter">Stufe ' + (stufe + 1) + '</button>' : '') + (X.fenster ? '<button type="button" class="tr-btn haupt" data-w="zurueck">Weiter im Kapitel</button>' : '') + '</div></div>', 'mitte');
    return { r, n, w: await G.wahl() };
  }
  async function stufen(spiel, stufe) { let letzte = null; for (;;) { const x = await runde(spiel, stufe); letzte = x; if (x.w === 'weiter') stufe++; else if (x.w !== 'nochmal') return letzte; } }

  async function tafel() {
    if (A) return; auf(false); const X = A;
    try {
      for (;;) {
        raeumen(X); X.titel.textContent = 'Kompass-Training'; const G = werkzeug(X, SPIELE[0], 1), ges = SPIELE.reduce((a, s) => a + sterne(s.id), 0);
        G.werte({ Sterne: ges + ' / ' + SPIELE.length * STUFEN * 3 });
        G.seite('<div class="tr-tafel"><button type="button" class="tr-karte kq-karte" data-w="klasse"><span class="tr-k-sy">🏆</span><b>Klassen-Quiz</b><small>Für die Tafel: 2 bis 4 Teams, sechs Runden, etwa 15 Minuten</small></button>' +
          '<button type="button" class="tr-karte kq-karte vs-karte" data-w="schloss"><span class="tr-k-sy">🔐</span><b>Vier Schlösser</b><small>Escape-Game für 2 bis 4 Personen, jede mit eigenem iPad, etwa 10 Minuten</small></button>' +
          '<button type="button" class="tr-karte kq-karte ze-karte" data-w="ecken"><span class="tr-k-sy">⚖️</span><b>Zwickmühlen-Ecken</b><small>Für die Tafel: ganze Klasse, etwa 10 Minuten</small></button>' + SPIELE.map((s) => { const n = frei(s.id), x = stand(s.id).st; return '<button type="button" class="tr-karte" style="--f:' + s.farbe + '" data-w="' + s.id + '"><span class="tr-k-sy">' + s.sy + '</span><b>' + esc(s.titel) + '</b><small>' + esc(s.ziel) + '</small><span class="tr-k-st">' + [1, 2, 3, 4, 5].map((i) => '<i class="' + (x[i] ? 'st' + x[i] : i === n ? 'jetzt' : '') + '">' + i + '</i>').join('') + '</span></button>'; }).join('') + '</div>', 'rollt');
        const id = await G.wahl(); if (id === 'klasse') { X.titel.textContent = 'Klassen-Quiz'; X.el.style.setProperty('--f', '#4fa3d8'); await klassenQuiz(G, { stand: stand('klasse'), sichern: K.sichern }); continue; } if (id === 'schloss') { X.titel.textContent = 'Vier Schlösser'; X.el.style.setProperty('--f', '#3f9d86'); await vierSchloesser(G, { stand: stand('schloss'), sichern: K.sichern }); continue; } if (id === 'ecken') { X.titel.textContent = 'Zwickmühlen-Ecken'; X.el.style.setProperty('--f', '#c78a2c'); await zwickEcken(G, { stand: stand('ecken'), sichern: K.sichern }); continue; } const sp = SPIELE.find((q) => q.id === id); if (!sp) continue;
        G.seite('<div class="tr-start"><div class="tr-sy">' + sp.sy + '</div><span class="tr-klein">' + esc(sp.ziel) + '</span><h2>' + esc(sp.titel) + '</h2><div class="tr-stufen">' + sp.stufen.map((q, i) => { const zuS = i + 1 > frei(sp.id); return '<button type="button" data-w="' + (i + 1) + '"' + (zuS ? ' disabled' : '') + '><em>' + (i + 1) + '</em><b>' + esc(q.t) + '</b>' + (zuS ? '<span>🔒</span>' : st3(stand(sp.id).st[i + 1] || 0)) + '</button>'; }).join('') + '</div><button type="button" class="tr-btn" data-w="0">Zurück</button></div>', 'mitte');
        X.el.style.setProperty('--f', sp.farbe); const w = Number(await G.wahl()); if (w) await stufen(sp, w);
      }
    } catch (e) { if (!/ABBRUCH/.test(e.message)) console.error(e); } finally { zu(); }
  }

  // Welches Spiel zu welchem Kompass-Kapitel passt (je Heft vier Kapitel)
  const KAPITEL = ['namen abstand hofblick blind', 'wette abend wurf woche', 'koerper kuehl ziehen hofblick', 'woche kuehl ziehen wette', 'ziehen ziehen zweiter nochmal', 'abstand abstand pumpe koerper', 'kuehl kuehl blind nochmal', 'imblick echt blind echt', 'abend abend imblick woche', 'hofblick namen blind pumpe', 'hofblick abstand hofblick hofblick', 'wette wurf nochmal echt', 'imblick woche nochmal imblick', 'namen zweiter koerper blind', 'pumpe pumpe pumpe abstand', 'wette wurf zweiter namen'].map((z) => z.split(' '));
  return {
    SPIELE, tafel, klasse: async () => { if (A) return; auf(false); const X = A; X.titel.textContent = 'Klassen-Quiz'; try { await klassenQuiz(werkzeug(X, SPIELE[0], 1), { stand: stand('klasse'), sichern: K.sichern }); } catch (e) { if (!/ABBRUCH/.test(e.message)) console.error(e); } finally { zu(); } },
    schloss: async () => { if (A) return; auf(false); const X = A; X.titel.textContent = 'Vier Schlösser'; X.el.style.setProperty('--f', '#3f9d86'); try { await vierSchloesser(werkzeug(X, SPIELE[0], 1), { stand: stand('schloss'), sichern: K.sichern }); } catch (e) { if (!/ABBRUCH/.test(e.message)) console.error(e); } finally { zu(); } },
    ecken: async () => { if (A) return; auf(false); const X = A; X.titel.textContent = 'Zwickmühlen-Ecken'; X.el.style.setProperty('--f', '#c78a2c'); try { await zwickEcken(werkzeug(X, SPIELE[0], 1), { stand: stand('ecken'), sichern: K.sichern }); } catch (e) { if (!/ABBRUCH/.test(e.message)) console.error(e); } finally { zu(); } },
    // Probe: noch nicht freigegeben. Sichtbar nur mit ?probe=weg im Link; zum Freigeben die Bedingung hinter && entfernen.
    hatWeg: (h) => !!WEGE[h] && /[?&]probe=weg\b/.test(typeof location === 'undefined' ? '' : location.search),
    // Dein Weg durch ein Heft: Ergebnis ist die Nummer des Kapitels, das starten soll, oder 0
    async weg(h, fertig) { if (A || !WEGE[h]) return 0; auf(false); const X = A; X.titel.textContent = 'Dein Weg'; X.el.style.setProperty('--f', '#e0507a'); const M = K.zustand().merke = K.zustand().merke || {}; M.weg = M.weg || {}; const s = (M.weg[h] = M.weg[h] || {}); let r = 0;
      try { r = await deinWeg(werkzeug(X, SPIELE[0], 1), h, { stand: s, sichern: K.sichern, fertig }); } catch (e) { if (!/ABBRUCH/.test(e.message)) console.error(e); } finally { zu(); } return r; },
    async fall(h) { if (A || !WEGE[h]) return; auf(false); const X = A; X.titel.textContent = 'Ein Fall für alle'; X.el.style.setProperty('--f', '#e0507a'); try { await fallFuerAlle(werkzeug(X, SPIELE[0], 1), h); } catch (e) { if (!/ABBRUCH/.test(e.message)) console.error(e); } finally { zu(); } },
    frei, stand, aktiv: () => !!A, aktiv3d: () => !!(A && A.d3), tick() {},
    test: () => A,
    fuer: (code) => { const c = String(code), id = (KAPITEL[Number(c.slice(2, 4))] || [])[Number(c.slice(5)) - 1], s = SPIELE.find((x) => x.id === id); return s ? { id: s.id, titel: s.titel, sy: s.sy, x: s.ziel } : null; },
    async spielen(id, { fenster = false, stufe = 0 } = {}) {   // aus einem Kapitel: nächste Stufe, danach zurück ins Kapitel
      const sp = SPIELE.find((x) => x.id === id); if (A || !sp) return null; auf(fenster); let r = null;
      try { r = await stufen(sp, stufe || frei(id)); } catch (e) { if (!/ABBRUCH/.test(e.message)) console.error(e); } finally { zu(); }
      return r ? { ja: true, marke: '★ ' + sterne(id), sterne: r.n } : { ja: true, marke: '★ ' + sterne(id) };
    },
  };
}
