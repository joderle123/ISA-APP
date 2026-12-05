// Funkenreich – Rollenspiel-Prototyp (Auftrag 5.12.2026). Start: Atlas laden, Leinwand, Eingabe, Oberfläche, Ton, Schleife.
// Für Tests: window.FUNKEN (Stand lesen, tick(dt, n), Gebiet wechseln, Dinge geben). Adresse ?test überspringt den Start
// (&klasse=jaeger: gleich mit Klasse, &laden: gespeicherten Stand laden).
import { ladeAtlas, ATLAS_URL } from './atlas.js';
import { ladeLpc } from './lpc.js';
import * as spiel from './spiel.js';
import { S, neuerHeld, starteSpiel, schritt, standDaten, ladeStand, betrete, gibEp } from './spiel.js';
import { createRenderer } from './zeichnen.js';
import { createUI } from './ui.js';
import { richteEingabeEin } from './eingabe.js';
import { createTon } from './ton.js';
import { createLoop } from '../engine/loop.js';
import { GEBIETE, MONSTER, KARTEN, epBis } from './daten.js';
import { neuerGegenstand, berechneWerte } from './werte.js';
import { erreichbar } from './welt.js';
import { setze as kompassSetzen } from './kompass.js';

const SCHLUESSEL = 'funken.stand.v1';
const such = new URLSearchParams(location.search);
const TEST = such.has('test');

function speichern() {
  if (!S.held) return false;
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(standDaten())); return true; } catch (e) { return false; }
}
function stand() { try { const t = localStorage.getItem(SCHLUESSEL); return t ? JSON.parse(t) : null; } catch (e) { return null; } }

let loop = null;
async function start() {
  const wurzel = document.getElementById('fr-root');
  const boot = document.getElementById('fr-boot');
  await ladeAtlas(); await ladeLpc((f) => { const b = document.getElementById('fr-boot'); if (b) b.textContent = 'Funkenreich lädt … ' + Math.round(f * 100) + ' %'; });
  const stilAtlas = document.createElement('style'); stilAtlas.textContent = '.ik{background-image:url(' + ATLAS_URL + ')}'; document.head.appendChild(stilAtlas);
  const leinwand = document.getElementById('fr-leinwand');
  const stickFeld = document.createElement('div'); stickFeld.className = 'fr-stickfeld'; wurzel.appendChild(stickFeld);
  const stickBasis = document.createElement('div'); stickBasis.className = 'fr-stick'; stickBasis.innerHTML = '<div class="fr-stick-knopf"></div>'; wurzel.appendChild(stickBasis);
  const renderer = createRenderer(leinwand);
  const ton = createTon();
  S.ton = (n) => ton.play(n);
  S.test = TEST;
  let ui = null;
  const knopf = richteEingabeEin({ leinwand, stickFeld, stickBasis, stickKnopf: stickBasis.firstChild, welt: (x, y) => renderer.welt(x, y), tasten: (c, e) => ui && ui.tasten(c, e) });
  ui = createUI({ wurzel, knopf, ton, speichern });
  const uiAus = S.aus;
  S.aus = (n, d) => { uiAus(n, d); if (n === 'gebiet') { ton.setzeThema(GEBIETE[S.gebiet].musik); ton.umgebung(S.gebiet); speichern(); } };
  const entsperren = () => ton.entsperren();
  window.addEventListener('pointerdown', entsperren, true); window.addEventListener('keydown', entsperren, true);
  window.addEventListener('resize', () => renderer.resize());
  document.addEventListener('visibilitychange', () => { if (!loop) return; if (document.hidden) { speichern(); loop.stop(); } else loop.start(); });

  let echtzeit = true, sparen = 0;
  loop = createLoop({ render: () => renderer.zeichne() });
  loop.add((dt) => {
    if (S.held && echtzeit && !S.panel) schritt(dt);
    ui.aktualisiere(dt); ton.update();
    sparen += dt; if (sparen > 15 && S.held && !TEST) { sparen = 0; speichern(); }
  });
  loop.start();
  if (boot) boot.remove();

  // Test-Schnittstelle
  window.FUNKEN = {
    S, spiel, loop,
    get stand() { const h = S.held; return h && { klasse: h.klasse, level: h.level, ep: h.ep, gold: h.gold, steine: h.steine, leben: h.leben, max: S.werte.leben, gebiet: S.gebiet, etage: S.etage, x: h.x, y: h.y, waffe: h.waffe && { name: h.waffe.klasse + h.waffe.t, plus: h.waffe.plus, karten: h.waffe.karten.slice() }, werte: { min: S.werte.min, max: S.werte.max, dps: S.werte.dps, kompassSchaden: S.werte.kompassSchaden }, kompass: { e: S.kompass.e, s: S.kompass.s, ausraster: S.kompass.ausraster }, monster: S.monster.filter((m) => !m.puppe && !m.tot).length, inventar: h.inventar.length, pruefung: h.pruefung && Object.assign({}, h.pruefung) }; },
    tick(dt, n) { dt = dt || 1 / 60; n = n || 1; for (let i = 0; i < n; i++) schritt(dt); ui.aktualisiere(dt * n); renderer.zeichne(); return this.stand; },
    pause(p) { echtzeit = !p; },
    neu(o) { const h = neuerHeld(o || {}); starteSpiel(h, (o && o.gebiet) || 'stadt'); return this.stand; },
    geheZu(id, etage) { betrete(id, { etage: etage || 1, von: null }); return this.stand; },
    gib(o) {
      const h = S.held;
      if (o.gold) h.gold += o.gold; if (o.steine) h.steine += o.steine; if (o.traenke) h.traenke += o.traenke;
      if (o.ep) gibEp(o.ep);
      if (o.level) while (h.level < o.level) gibEp(Math.max(1, epBis(h.level) - h.ep));
      if (o.karte) { h.kartenBesitz[o.karte] = (h.kartenBesitz[o.karte] || 0) + 1; h.buch.karten[o.karte] = true; }
      if (o.item) { const g = neuerGegenstand(o.item.typ || 'waffe', o.item.klasse || h.klasse, o.item.t || 1, o.item.sel || 0); h.inventar.push(g); return g; }
      S.werte = berechneWerte(h, S.kompass, S.werte);
      return this.stand;
    },
    spawn(id, dx, dy, l, opts) { const h = S.held; const m = spiel.neuesMonster(id, h.x + (dx || 2), h.y + (dy || 0), l || MONSTER[id].l, opts); m.erscheinen = 0; return m; },
    kompass(e, s) { kompassSetzen(S.kompass, e, s); S.werte = berechneWerte(S.held, S.kompass, S.werte); return this.stand; },
    speichern, ladeGespeichert() { const d = stand(); if (d) ladeStand(d); return this.stand; },
    erreichbar: (ax, ay, bx, by) => erreichbar(S.karte, ax, ay, bx, by),
    lernen: (id) => spiel.lernen(id, true),
    ui, renderer, GEBIETE, MONSTER, KARTEN,
  };

  if (TEST) {
    const d = such.has('laden') ? stand() : null;
    if (d) ladeStand(d);
    else starteSpiel(neuerHeld({ klasse: such.get('klasse') || 'neuling', koerper: such.get('koerper') || 'm', haar: +(such.get('haar') || 0) }), such.get('gebiet') || 'stadt');
    return;
  }
  const d = stand();
  ui.startbild({
    hatStand: !!d,
    weiter: () => ladeStand(d),
    neu: ({ koerper, haar, haut }) => { starteSpiel(neuerHeld({ klasse: 'neuling', koerper, haar, haut }), 'stadt'); speichern(); },
  });
}
start().catch((e) => { console.error(e); const b = document.getElementById('fr-boot'); if (b) b.textContent = 'Fehler beim Start: ' + e.message; });
