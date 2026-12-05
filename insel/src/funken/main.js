// Funkenreich – Rollenspiel-Prototyp (Auftrag 5.12.2026). Start: Atlas laden, Leinwand, Eingabe, Oberfläche, Ton, Schleife.
// Für Tests: window.FUNKEN (Stand lesen, tick(dt, n), Gebiet wechseln, Dinge geben). Adresse ?test überspringt den Start
// (&klasse=jaeger: gleich mit Klasse, &laden: gespeicherten Stand laden).
import { ladeAtlas, ATLAS_URL } from './atlas.js';
import { ladeLpc, lpcAlles, lpcBereit, zeichneStueck, STUECKE } from './lpc.js';
import * as fert from './faehig.js';
import * as boss from './boss.js';
import * as reise from './reise.js';
import { istFest } from './welt.js';
import { hoeheBeobachten } from './vollbild.js';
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
import { kurse } from './kurse.js';
import { createKursmaschine } from './kursmaschine.js';
import { TRAINING_GOLD } from './daten.js';

const SCHLUESSEL = 'funken.stand.v1';
const such = new URLSearchParams(location.search);
const TEST = such.has('test');
// Zeitmessung bis zum ersten Bild (ms seit Seitenstart): window.FR_ZEIT
const FR_ZEIT = window.FR_ZEIT = { skript: performance.now(), atlas: 0, ersterFrame: 0, lpcErst: 0, lpcAlles: 0 };

function speichern() {
  if (!S.held) return false;
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(standDaten())); return true; } catch (e) { return false; }
}
function stand() { try { const t = localStorage.getItem(SCHLUESSEL); return t ? JSON.parse(t) : null; } catch (e) { return null; } }

let loop = null;
async function start() {
  const wurzel = document.getElementById('fr-root');
  const boot = document.getElementById('fr-boot');
  await ladeAtlas(); FR_ZEIT.atlas = performance.now();
  // LPC-Grafik: zuerst Gelände und Startfigur, der Rest im Hintergrund. Der Startbildschirm wartet nicht darauf.
  const lpcFertig = ladeLpc().then(() => { FR_ZEIT.lpcErst = performance.now(); });
  if (TEST) await lpcFertig;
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
  // Unterricht: echte Kurse (Kompass-Kapitel, Prüfungs-Trainings) im eigenen Fenster. Das Spiel steht still, solange es offen ist.
  // Jetons aus dem Training werden zu Gold (ausgezahlt beim Schließen, damit die Meldung im Spiel zu sehen ist).
  let kursGold = 0;
  const maschine = createKursmaschine({
    ton,
    name: () => '',
    lohn: (n) => { if (n > 0) kursGold += n; },
    beimAuf: () => { S.kursOffen = true; S.eingabe.angriff = false; S.eingabe.mx = 0; S.eingabe.my = 0; },
    beimZu: () => { S.kursOffen = false; if (kursGold && S.held) spiel.kursLohn({ gold: kursGold * TRAINING_GOLD }); kursGold = 0; speichern(); },
  });
  kurse.anbieter(maschine);
  const uiAus = S.aus;
  S.aus = (n, d) => { uiAus(n, d); if (n === 'gebiet') { ton.setzeThema(GEBIETE[S.gebiet].musik); ton.umgebung(S.gebiet); speichern(); } };
  const entsperren = () => ton.entsperren();
  window.addEventListener('pointerdown', entsperren, true); window.addEventListener('keydown', entsperren, true);
  hoeheBeobachten(() => renderer.resize());
  document.addEventListener('visibilitychange', () => { if (!loop) return; if (document.hidden) { speichern(); loop.stop(); } else loop.start(); });

  let echtzeit = true, sparen = 0;
  loop = createLoop({ render: () => { renderer.zeichne(); if (!FR_ZEIT.ersterFrame) FR_ZEIT.ersterFrame = performance.now(); if (!FR_ZEIT.lpcAlles && lpcAlles()) FR_ZEIT.lpcAlles = performance.now(); } });
  loop.add((dt) => {
    if (S.held && echtzeit && !S.panel && !S.kursOffen) schritt(dt);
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
      if (o.sp) h.sp = (h.sp || 0) + o.sp;
      if (o.material) for (const m in o.material) h.material[m] = (h.material[m] || 0) + o.material[m];
      if (o.item) { const g = neuerGegenstand(o.item.typ || 'waffe', o.item.klasse || h.klasse, o.item.t || 1, o.item.sel || 0); if (o.item.set) g.set = o.item.set; h.inventar.push(g); return g; }
      S.werte = berechneWerte(h, S.kompass, S.werte);
      return this.stand;
    },
    spawn(id, dx, dy, l, opts) {
      const h = S.held; let x = h.x + (dx || 2), y = h.y + (dy || 0);
      // freier Platz in der Nähe suchen (Felder haben Bäume und Wasser)
      for (let r = 0; r < 6 && istFest(S.karte, x, y); r += 0.5) for (let a = 0; a < 12; a++) { const nx = h.x + (dx || 2) + Math.cos(a / 2) * r, ny = h.y + (dy || 0) + Math.sin(a / 2) * r; if (!istFest(S.karte, nx, ny) && !istFest(S.karte, nx + 0.3, ny) && !istFest(S.karte, nx - 0.3, ny)) { x = nx; y = ny; break; } }
      const m = spiel.neuesMonster(id, x, y, l || MONSTER[id].l, opts); m.erscheinen = 0; return m;
    },
    // Ort mit freiem Platz rundum (für Kampf-Tests auf Feldern)
    freierPlatz(r) { const k = S.karte; r = r || 3; for (let i = 0; i < 4000; i++) { const x = 3 + Math.random() * (k.b - 6), y = 3 + Math.random() * (k.h - 6); let ok = true; for (let dy = -r; dy <= r && ok; dy++) for (let dx = -r; dx <= r; dx++) if (istFest(k, x + dx, y + dy)) { ok = false; break; } if (ok) { S.held.x = x; S.held.y = y; return { x, y }; } } return null; },
    lpcFertig: () => lpcAlles(), lpcBereit: () => lpcBereit(), zeit: FR_ZEIT,
    fert, boss, reise, lpc: { zeichneStueck, STUECKE },
    spielzeit(sek) { S.held.spielzeit = sek; return S.held.spielzeit; },
    kompass(e, s) { kompassSetzen(S.kompass, e, s); S.werte = berechneWerte(S.held, S.kompass, S.werte); return this.stand; },
    speichern, ladeGespeichert() { const d = stand(); if (d) ladeStand(d); return this.stand; },
    erreichbar: (ax, ay, bx, by) => erreichbar(S.karte, ax, ay, bx, by),
    lernen: (id) => spiel.lernen(id, true),
    kurse: maschine,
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
