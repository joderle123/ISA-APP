// Lycée-Simulator – Kern: baut Bild (Renderer mit Kontur/Bloom, gemalter Himmel, Toon-Material), Welt, Möbel, Menschen und
// lässt die Geschichte laufen (geschichte.js). Gespeichert wird nur im Browser („lycee.stand“), nichts geht ins Netz.
// Für Tests: window.LYCEE (zustand, schritt(i), teleport(ort), rede(id), gespraechLaeuft).
import { neuePassAbzeichen, ABZEICHEN } from './pass.js';
import { wucht } from './wucht.js';
import { createTiere } from './tiere.js';
import { kronen } from './meister.js';
import * as THREE from 'three';
import { createKlassenTurnier } from './turnier.js';
import { createTraining } from './training/index.js';
import { createTitelbild } from './titelbild.js';
import { createEvents } from '../engine/events.js';
import { createLoop } from '../engine/loop.js';
import { createInput } from '../engine/input.js';
import { createAudio } from '../engine/audio.js';
import { createMusic, THEMES as MUSIK_THEMEN } from '../engine/music.js';
import { createSpeech } from '../engine/speech.js';
import { createRenderer, detectQuality } from '../engine/renderer.js';
import { createVeil } from '../world/veil.js';
import { createSky, stimmeLicht } from '../world/sky.js';
import { createAbend, LAMPEN_N, MASTEN } from './abend.js';
import { lambertVC } from '../world/landmarks.js';
import { baueWelt } from './welt.js';
import { baueRequisiten, stelle } from './requisiten.js';
import { baueNatur } from './natur.js';
import { createHund } from './hund.js';
import { ladePerson, BODEN, SITZ } from './figuren.js';
import { fussSchatten, WOLKEN, BODEN_U } from './texturen.js';
import { HERBST_FERN } from './landschaft.js';
import { ABEND, oberflaeche, brunnen, DRINNEN, RAUMGLUT, SONNE_INNEN, HIMMEL } from './oberflaeche.js';
import { createTischtennis } from './tt3d.js';
import { createFussball } from './ball.js';
import { createVolleyball } from './volley.js';
import { createVolley4 } from './volley4.js';
import { createVerkehr } from './verkehr.js';
import { createElfmeter } from './elfmeter.js';
import { createBallrunde, BALLRUNDE } from './ballrunde.js';
import { createSchneeball } from './schneeball.js';
import klingelWav from './toene/fahrradklingel.wav';
import schussOgg from './toene/ballschuss.ogg';   // Kenney Impact Sounds (CC0)
import baggerOgg from './toene/baggern.ogg';
import landungOgg from './toene/landung.ogg';
import pfostenOgg from './toene/pfosten.ogg';   // „Rotating Bicycle Bell“, opengameart.org, CC0
import { createInteraktionen } from './interaktion.js';
import { createKicker3d, KICKER_TISCH } from './kicker3d.js';
import { createBillard, BILLARD_TISCH } from './billard.js';
import { TANZ, REKORD_TAFEL, POKAL_REGAL } from './pausenraum.js';
import { kevinRennt } from './arcade.js';
import { createKursMissionen, codeNorm, INFO_LISTE } from './kursmission.js';
import { tanzSpiel, createTanzShow, SONGS } from './tanz.js';
import { buendle } from './buendel.js';
import { geuebt, drei, TAG_JETONS, GEBIETE, MEISTERSTUECKE, MANTEL, MANTEL_AB, alltagJetons, gebietStand, schwerZahl } from './alltag.js';
import { createBesorgung } from './besorgung.js';
import { LEBEN, sterneVon, lebenSterne } from './leben-sterne.js';
import { GARDEROBE, ARTEN as GD_ARTEN, freigeschaltet, levelVon, fortschritt } from './garderobe.js';
import { shopSperre } from './shop.js';
import { createSpur } from './spur.js';
import { createHofbau } from './hofbau.js';
import { createFangen } from './fangen.js';
import { createPosten } from './posten.js';
import { beatStudio } from './beat.js';
import { roboLabor } from './robo.js';
import { ansageSpiel, ansageBrett } from './ansage.js';
import { herzSpiel, herzPuppe } from './herz.js';
import { fahrtSpiel, fahrplanTafel } from './abfahrt.js';
import { kuechenSpiel, kuechenSachen } from './kueche.js';
import { kassenSpiel, kassenModell } from './kasse.js';
import { fallenSpiel, riesenHandy } from './falle.js';
import { monatSpiel, sparSchwein } from './monat.js';
import { stromSpiel, stromTisch } from './strom.js';
import { zimmerSpiel, zimmerModell } from './zimmer.js';
import { bremsSpiel, bremsTafel } from './brems.js';
import { waescheSpiel, waschmaschine } from './waesche.js';
import { radSpiel, radStaender } from './rad.js';
import { createPlatz, GLANZ } from './platz3d.js';
import { createSchnitt } from './schnitt.js';
import { klang as macheKlang } from './klang.js';
import { ladenSpiel, aufsteller } from './laden.js';
import { notrufSpiel, rotesTelefon } from './notruf.js';
import { bandSpiel, trennSchild } from './band.js';
import { bauSpiel, bauplatz } from './bau.js';
import { augenSpiel, augenTisch } from './augen.js';
import { tresorSpiel, tresorModell } from './tresor.js';
import { zeigsSpiel, zeigsKarten } from './zeigs.js';
import { globusSpiel } from './globus.js';
import { luxSpiel } from './lux.js';
import { packenSpiel } from './packen.js';
import { auftrittSpiel } from './auftritt.js';
import { fahrSpiel, dachschild } from './fahrschule.js';
import { wohnungSpiel } from './wohnung.js';
import { gespraechSpiel } from './bewerbung.js';
import { automatSpiel } from './automat.js';
import { umzugSpiel } from './umzug.js';
import { hemdSpiel } from './hemd.js';
import { serviceSpiel } from './service.js';
import { hundtreffSpiel } from './hundtreff.js';
import { regalSpiel } from './regal.js';
import { vortragSpiel } from './vortrag.js';
import { knackSpiel } from './knack.js';
import { schlossprop } from './knack-3d.js';
import { briefSpiel } from './brief.js';
import { briefkasten } from './brief-3d.js';
import { tischrundeSpiel } from './tischrunde.js';
import { rundenschild } from './tischrunde-3d.js';
import { radwegSpiel } from './radweg.js';
import { knipsSpiel } from './knips.js';
import { knipsstativ } from './knips-3d.js';
import { marktSpiel } from './markt.js';
import { marktkorb } from './markt-3d.js';
import { kochSpiel } from './koch.js';
import { kochplatte } from './koch-3d.js';
import { berufSpiel, berufStand } from './beruf.js';
import { rohrSpiel } from './rohr.js';
import { rohrkiste } from './rohr-3d.js';
import { kanuSpiel } from './kanu.js';
import { kanubock } from './kanu-3d.js';
import { feedSpiel } from './feed.js';
import { feedstativ } from './feed-3d.js';
import { malerSpiel } from './maler.js';
import { malerecke } from './maler-3d.js';
import { palastSpiel } from './palast.js';
import { ohrSpiel } from './ohr.js';
import { blasenschild } from './ohr-3d.js';
import { morgenSpiel } from './morgen.js';
import { gesichtSpiel } from './gesicht.js';
import { sauberSpiel } from './sauber.js';
import { schlafSpiel } from './schlaf.js';
import { weckertisch } from './schlaf-3d.js';
import { wundeSpiel } from './wunde.js';
import { verbandkasten } from './wunde-3d.js';
import { knetsockel } from './gesicht-3d.js';
import { weckerstand } from './morgen-3d.js';
import { fokusSpiel } from './fokus.js';
import { lernplatz } from './fokus-3d.js';
import { babySpiel } from './baby.js';
import { tragekorb } from './baby-3d.js';
import { ruheSpiel } from './ruhe.js';
import { rednerpult } from './vortrag-3d.js';
import { regalBock } from './regal-3d.js';
import { hundepfosten } from './hundtreff-3d.js';
import { serviceTablett } from './service-3d.js';
import { buegelbrett } from './hemd-3d.js';
import { umzugKisten } from './umzug-3d.js';
import { flugSpiel, flugKoffer } from './flug.js';
import { seiteSpiel, seitePuppe } from './seite.js';
import { feuerSpiel } from './feuer.js';
import { kuehlSpiel } from './kuehl.js';
import { spuren } from './spuren.js';
import { luxTisch } from './lux-3d.js';
import { createBeet } from './beet.js';
import { musterStudio, createGalerie } from './muster.js';
import { createLieferbot } from './lieferbot.js';
import { brueckenbau, brueckenModell } from './bruecke.js';
import { createLaternen } from './laternen.js';
import { KOMPASS } from './kurs/kompass-daten.js';
import { createBodenweg, PORTAL as BW_PORTAL } from './bodenweg.js';
import { createSchneemann } from './schneemann.js';
import { createEisbahn, auf as aufEisbahn, EIS as EISBAHN } from './eis.js';
import { createLaubhaufen } from './laubhaufen.js';
import { createPfuetzen } from './pfuetzen.js';
import { autoMaterial } from './autos.js';
import { createWiese, wieseKarte } from './wiese.js';
import { createPokale } from './pokale.js';
import { createHaustier } from './haustier.js';
import { DEUTSCH, deutschBlatt } from './deutsch.js';
import { LEKTIONEN } from './lektionen.js';
import { BLAETTER } from './blaetter.js';
import { MATHE, matheBlatt } from './mathe.js';
import { TE, nurTitel, stufeName, testCode } from './stufen.js';
import { createSteuerung } from './steuerung.js';
import { createUI } from './ui.js';
import { FACHLEHRER, PERSONAL } from './story/personal.js';
import { FR_LEKTIONEN } from './story/fachstunden.js';
if (!(LEKTIONEN.francais || []).length) LEKTIONEN.francais = FR_LEKTIONEN;   // Französisch fürs Spiel (handgeschrieben, story/fachstunden.js)
import { createKorbSpiel } from './korb3d.js';
import { createStreetball } from './streetball.js';
import { createBasket5 } from './basket5.js';
import { createFussball5 } from './fussball5.js';
import { createDarts } from './darts.js';
import { createRennen } from './rennen.js';
import { createSchritte } from './schritte.js';
import { baerAnhaenger } from './anhaenger.js';
import { MITSPIELER, MITSPIELER_LISTE } from './mitspieler.js';
import { JETON, alleDinge } from './belohnungen.js';
import { ladePaket, speicherePaket, bereinige, waehle, GRUNDPAKET } from './lernen.js';

// Drei Spielstände: Platz 1 = „lycee.stand“ (wie immer), Platz 2/3 = „lycee.stand.2/.3“. Welcher gerade spielt: „lycee.platz“.
let platz = 1;
try { platz = Math.min(3, Math.max(1, +localStorage.getItem('lycee.platz') || 1)); } catch (e) { /* privat */ }
const speicherName = (p = platz) => (p === 1 ? 'lycee.stand' : 'lycee.stand.' + p);
// Spielstand mit Sicherungskopie (AAA: nie alles verlieren): alle 5 Minuten wandert der letzte gute Stand nach „….kopie“.
// Ist der Hauptstand kaputt (z. B. Akku leer beim Schreiben), wird die Kopie geladen.
const lies = (p = platz) => {
  try { return JSON.parse(localStorage.getItem(speicherName(p)) || 'null'); }
  catch (e) { try { return JSON.parse(localStorage.getItem(speicherName(p) + '.kopie') || 'null'); } catch (e2) { return null; } }
};
let kopieZeit = 0;
let speicherFehler = null;   // wird im Spiel gesetzt: zeigt eine freundliche Meldung (Speicher voll / privat)
const schreib = (v) => { try { if (v) { v.zeit = Date.now(); if (Date.now() - kopieZeit > 300000) { const alt = localStorage.getItem(speicherName()); if (alt) { try { JSON.parse(alt); localStorage.setItem(speicherName() + '.kopie', alt); kopieZeit = Date.now(); } catch (e2) { /* kaputter Stand wird nicht kopiert */ } } } localStorage.setItem(speicherName(), JSON.stringify(v)); } else localStorage.removeItem(speicherName()); return true; } catch (e) { if (speicherFehler) speicherFehler(e); return false; } };

// Spielfiguren zur Wahl
const FIGUREN = [
  { titel: 'Figur 1', modell: 'menschen', stil: 'Casual', haut: '#e0b48c', haar: '#3a2a1c', oben: '#2f4f45', unten: '#3a3f4b', schuhe: '#f2f2f2' },
  { titel: 'Figur 2', modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#ffffff' },
  { titel: 'Figur 3', modell: 'menschen', stil: 'Casual2', haut: '#8d5a3b', haar: '#1b1410', oben: '#e9c46a', unten: '#2d3748', schuhe: '#2b2b2b' },
  { titel: 'Figur 4', modell: 'frauen', stil: 'Adventurer', haut: '#f3d2b5', haar: '#8a5a3a', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#6b4e3a' },
];

// Kleine Sätze, wenn man jemanden außerhalb der Geschichte anspricht: stimmen.js (PLAUDERN)

export async function startLycee({ canvas, root, onProgress = () => {} }) {
  const params = new URLSearchParams(location.search);
  const MONAT_JETZT = (() => { const m = +params.get('monat'); return m >= 1 && m <= 12 ? m : new Date().getMonth() + 1; })();
  const SAISON_AN = { herbst: MONAT_JETZT >= 9 && MONAT_JETZT <= 11, halloween: MONAT_JETZT === 10, weihnacht: MONAT_JETZT === 12, winter: MONAT_JETZT === 12 || MONAT_JETZT <= 2, fruehling: MONAT_JETZT >= 3 && MONAT_JETZT <= 5, sommer: MONAT_JETZT >= 6 && MONAT_JETZT <= 8 };
  let eisbahn = null;   // Eisbahn im Winter (eis.js)
  const test = params.has('test');
  const schritt = async (p, t) => { onProgress(p, t); await new Promise((r) => requestAnimationFrame(() => r())); };
  const events = createEvents();
  const rr = createRenderer({ canvas, quality: detectQuality(), events, look: 'klar' });
  const q = rr.quality;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.12, 700);
  rr.onResize((s) => { camera.aspect = s.aspect || (s.w / s.h); camera.fov = camera.userData.baseFov = s.portrait ? 64 : 52; camera.updateProjectionMatrix(); });
  const input = createInput({ root, events });
  const audio = createAudio();
  const speech = createSpeech({ events, audio });
  // Musik (AAA: Stimmung je Ort, weiche Übergänge, leiser beim Sprechen). Eigene ruhige Themen für die Annexe,
  // synthetisch über die Musik-Engine (keine fremden Stücke). Lautstärke über den Regler „Musik“.
  Object.assign(MUSIK_THEMEN, {
    annexeHof: { name: 'Annexe: Hof', root: 60, scale: 'pentaMajor', bpm: 82, prog: [0, 5, 3, 4],
      layers: [{ inst: 'pad', role: 'pad', gain: 0.55, oct: 0 }, { inst: 'gitarre', role: 'arp', gain: 0.4, oct: 0, every: 2 }, { inst: 'bass', role: 'bass', gain: 0.35, oct: -1 }, { inst: 'glocken', role: 'melody', gain: 0.32, oct: 0, density: 0.22 }] },
    annexeDrinnen: { name: 'Annexe: drinnen', root: 57, scale: 'ionian', bpm: 70, prog: [0, 3, 5, 4],
      layers: [{ inst: 'pad', role: 'pad', gain: 0.45, oct: 0 }, { inst: 'marimba', role: 'arp', gain: 0.3, oct: 0, every: 2 }, { inst: 'zupf', role: 'sparkle', gain: 0.25, oct: 0, density: 0.16 }, { inst: 'chor', role: 'pad', gain: 0.2, oct: 0 }] },
    annexeTitel: { name: 'Annexe: Titel', root: 62, scale: 'lydian', bpm: 76, prog: [0, 4, 5, 3],
      layers: [{ inst: 'pad', role: 'pad', gain: 0.6, oct: 0 }, { inst: 'glocken', role: 'melody', gain: 0.4, oct: 0, density: 0.3 }, { inst: 'bass', role: 'bass', gain: 0.3, oct: -1 }, { inst: 'glitzer', role: 'sparkle', gain: 0.3, oct: 1, density: 0.1 }] },
  });
  // Raumklang (AAA: Räume klingen verschieden): Geräusche gehen je nach Raum mehr oder weniger in den Hall
  let hallSend = null;
  const HALL = { gang: 0.6, halle: 0.55, aula: 0.7, turnhalle: 0.8, bogenO: 0.4, bogenW: 0.4, neubauFlur: 0.5, kantine: 0.35, wc: 0.5, cdi: 0.04, lesesaal: 0.04, sepas: 0.08, gewaechshaus: 0.12 };
  function raumHall(rid) {
    try {
      const b = audio.buses; if (!b) return;
      if (!hallSend) { hallSend = audio.context.createGain(); hallSend.gain.value = 0; b.sfx.connect(hallSend); hallSend.connect(b.reverb); }
      const ziel = rid == null ? 0.06 : HALL[rid] != null ? HALL[rid] : 0.18;   // draußen fast trocken, Säle etwas Hall
      hallSend.gain.setTargetAtTime(ziel, audio.context.currentTime, 0.4);
    } catch (e) { /* Ton noch nicht bereit */ }
  }
  const musik = createMusic({ audio, events });
  musik.setIntensity(0.55); musik.setVeil(0.25); musik.setRegion('annexeTitel');
  { const los1 = () => { try { musik.start(); } catch (e) { /* Ton gesperrt */ } }; document.addEventListener('pointerdown', los1, { once: true }); document.addEventListener('keydown', los1, { once: true }); }
  // Schulgeräusche (synthetisch, leise): Stimmengewirr auf dem Hof, Geschirr in der Kantine. Wind und Vögel: engine/audio.js
  audio.register('stimmen', (ctx, bus) => {
    const t = ctx.currentTime, h = audio.helpers;
    for (let i = 0; i < 3; i++) h.burst(t + Math.random() * 0.7, 0.25 + Math.random() * 0.4, 'bandpass', 320 + Math.random() * 800, 6 + Math.random() * 5, 0.005 + Math.random() * 0.007, bus);
  });
  // Unterricht hinter geschlossenen Türen: tiefes, gedämpftes Murmeln im Gang (nur während der Stunden)
  audio.register('unterricht', (ctx, bus) => {
    const t = ctx.currentTime, h = audio.helpers;
    for (let i = 0; i < 2; i++) h.burst(t + Math.random() * 0.9, 0.35 + Math.random() * 0.5, 'bandpass', 180 + Math.random() * 260, 4 + Math.random() * 3, 0.004 + Math.random() * 0.004, bus);
  });
  // Bumm. Tschak. Bumm-bumm. Tschak. – Noor am Schlagzeug (Bassdrum, Snare, Hi-Hat)
  const trommel = (laut) => (ctx, bus) => {
    const t = ctx.currentTime, h = audio.helpers, b = 0.3;
    const kick = (z) => h.tone('sine', 62, t + z, 0.004, 0.06 * laut, 0.2, bus), snare = (z) => h.burst(t + z, 0.13, 'bandpass', 1900, 0.8, 0.028 * laut, bus), hat = (z) => h.burst(t + z, 0.035, 'highpass', 7200, 1, 0.009 * laut, bus);
    kick(0); snare(2 * b); kick(4 * b); kick(5 * b); snare(6 * b); for (let i = 0; i < 8; i++) hat(i * b);
  };
  audio.register('trommel', trommel(1)); audio.register('trommelLeise', trommel(0.35));
  // Klänge der offenen Welt und der Situationen: Vögel im Wald, Sprühdose, Dose aufmachen
  audio.register('vogel', (ctx, bus) => {
    const t = ctx.currentTime, h = audio.helpers, base = 2900 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) { const tt = t + i * (0.09 + Math.random() * 0.05); const { o } = h.tone('sine', base, tt, 0.008, 0.03, 0.06, bus); o.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.4), tt + 0.05); }
  });
  audio.register('spruehen', (ctx, bus) => { const t = ctx.currentTime, h = audio.helpers; h.burst(t, 0.9, 'highpass', 3800, 0.6, 0.05, bus); h.burst(t + 0.02, 0.7, 'bandpass', 6500, 1.2, 0.025, bus); });
  audio.register('dose', (ctx, bus) => { const t = ctx.currentTime, h = audio.helpers; h.tone('square', 1900, t, 0.001, 0.05, 0.02, bus); h.burst(t + 0.01, 0.35, 'highpass', 4200, 0.8, 0.06, bus); });
  audio.register('geschirr', (ctx, bus) => {
    const t = ctx.currentTime, h = audio.helpers, n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) h.tone('triangle', 2600 + Math.random() * 1800, t + i * (0.07 + Math.random() * 0.08), 0.002, 0.008, 0.16, bus);
    h.burst(t, 0.05, 'highpass', 5200, 1, 0.004, bus);
  });

  await schritt(0.1, 'Die Annexe wird gebaut …');
  const veil = createVeil({ events, audio, zones: [], lampen: LAMPEN_N, echt: true });
  veil.setBaseOverride(0); veil.uniforms.uVeilStrength.value = 0;
  // Gemalte Oberflächen (oberflaeche.js): Holz, Metall, Putz, Sandstein; materialFest auch für fest stehende Modelle
  const gemalt = (key, statisch, rund) => veil.patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: !rund }), { key: 'lm-' + key, ramp: 'props', ...oberflaeche(statisch) });
  const material = gemalt('lycee', false), materialInnen = gemalt('lycee-innen', false), materialFest = gemalt('lycee-fest', true), materialRund = gemalt('lycee-rund', true, true);
  // Laub wiegt sich im Wind: je höher, desto mehr (Hauptbiegung), dazu feines Flattern. Kostet fast nichts (nur Vertex-Shader).
  const windZeit = { value: 0 };
  const materialLaub = veil.patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { key: 'lm-lycee-laub', ramp: 'props', uniforms: { uWind: windZeit },
    vertex: (vs) => vs.replace('void main() {', 'uniform float uWind;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
    float wH = max(position.y - 1.6, 0.0);
    float wP = position.x * 0.31 + position.z * 0.23;
    float wS = sin(uWind * 1.1 + wP) * 0.6 + sin(uWind * 2.3 + wP * 1.7) * 0.4;
    transformed.x += wS * 0.03 * wH;
    transformed.z += cos(uWind * 0.9 + wP) * 0.018 * wH;
    transformed.y += sin(uWind * 3.7 + position.x * 3.0 + position.z * 2.0) * 0.012 * min(wH, 1.0);`) });
  const welt = baueWelt({ niedrig: q.name === 'low', material, materialInnen, materialLaub, materialRund });
  // Nächster echter Sitz (Stuhl, Bank, Kübelrand): Figuren sitzen AUF etwas – mit dessen Höhe und Richtung
  const sitzSuche = (x, z, r = 1.3) => { let best = null, bd = r; for (const q of welt.sitze || []) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = q; } } return best; };
  welt.orte.meinPlatz = { x: -22.1, z: -24.4 };   // eigener Platz in Saal 1.04 (Arbeitsblätter, Lektionen, Prüfungs-Training)
  let paket = ladePaket();   // Aufgaben der Lehrperson (Phase 2) oder Grundaufgaben
  scene.add(welt.gruppe);
  BODEN.szene = scene; BODEN.fn = (x, z) => (eisbahn && eisbahn.an() && aufEisbahn(x, z) ? EISBAHN.y + 0.045 : welt.raumBei(x, z) ? 0.1 : (z > 40.5 && z < 44) || (z > 52 && z < 55) ? 0.14 : z >= 44 && z <= 52 ? 0.02 : Math.abs(x) < 46 && z > -2 ? 0.06 : 0.05);
  stimmeLicht((k, v) => {   // heller Tag: Schatten kühl, aber hell; Sonne warm; Himmel satter
    const z = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
    if (k.night > 0.5) { k.sun = z(k.sun, v('#B2CCE8'), 0.75); k.shadow = z(k.shadow, v('#3E5C84'), 0.7); k.ground = z(k.ground, v('#27394A'), 0.7); k.top = z(k.top, v('#0B1430'), 0.6); k.mid = z(k.mid, v('#1B2A50'), 0.6); k.hor = z(k.hor, v('#3B4A78'), 0.6); return; }   // Nacht: Mondlicht statt Blaulicht
    if (k.h < 6 || k.h > 18.9) return;
    k.shadow = z(k.shadow, v('#A6B8DC'), 0.75); k.ground = z(k.ground, v('#B09C7C'), 0.6); k.hemiI *= 0.92; k.sun = z(k.sun, v('#FFEED2'), 0.7); k.sunI *= 1.12; k.exp *= 0.93;
    k.top = z(k.top, v('#2F7FE0'), 0.4); k.hor = z(k.hor, v('#DDEFFA'), 0.4);
  });
  const sky = createSky({ scene, renderer: rr.renderer, audio, quality: { ...q, shadowSize: Math.min(q.shadowSize || 0, 2048), shadowSpan: 28, schattenWeich: 3 }, events });
  sky.time.paused = true;
  if (q.name !== 'low') { sky.kuppel.uWolk.value = 1; sky.clouds.visible = false; sky.clouds.traverse((o) => { o.visible = false; }); }   // gemalte Wolken statt Ballen
  sky.setStorm(0);   // der Himmel der Insel hat ein Gewitter am Rand – im Lycée nicht
  scene.fog.near = 90; scene.fog.far = 420;
  // Innenräume: weiches Raumlicht, sobald man drin ist (das Dach wirft sonst alles in Schatten)
  const raumLicht = new THREE.HemisphereLight(0xfff6e6, 0xe8dcc6, 0); scene.add(raumLicht);
  // Aufhelllicht von Norden: Schattenseiten der Gebäude (Hofseite) werden nicht fast schwarz
  let lampenwarm = 0; const GAIN_W = new THREE.Vector3(1.0, 0.96, 0.9), WARM_O = new THREE.Color('#ffdfb4'), WARM_U = new THREE.Color('#9a7a58');   // abends drinnen: Lampenlicht statt Mondblau
  const fuellLicht = new THREE.DirectionalLight(0xfff1dc, 0.9); fuellLicht.position.set(-30, 40, -90); scene.add(fuellLicht);

  await schritt(0.35, 'Tische und Stühle …');
  const req = await baueRequisiten({ welt, material, materialFest: materialRund, scene, materialAuto: autoMaterial(veil) });
  let wiese = null;
  if (q.name !== 'low') try { wiese = createWiese({ scene, karte: wieseKarte(rr.renderer, welt.gruppe, scene), rasenTex: welt.rasenTex, zahl: q.name === 'high' ? 24000 : 14000 }); } catch (e) { console.warn('Wiese', e); }
  const hofBrunnen = brunnen(materialFest); scene.add(hofBrunnen);
  let natur = null;
  try { natur = await baueNatur({ welt, scene, veil, windZeit, wenig: q.name === 'low' }); } catch (e) { console.warn('Natur', e); }
  let reqOrt = null, reqSichtTakt = 0;

  await schritt(0.6, 'Die Klasse kommt …');
  const ui = createUI({ root, input, speech });
  // Ton und Vorlesen für alle Situations-Spiele an einer Stelle: Klick auf Karten, Sprechblasen, Stempel, neue Karten
  (() => {
    let zuletzt = 0;
    const ton = (n) => { const t = performance.now(); if (t - zuletzt < 90) return; zuletzt = t; audio.play(n); };
    root.addEventListener('click', (e) => { const b = e.target.closest('.sz button'); if (b) ton(b.classList.contains('sz-weiter') ? 'pickup' : 'click'); }, true);
    const lies = (el) => { if (!ui.autoVorlesen || !speech || !speech.available) return; const k = el.cloneNode(true); k.querySelectorAll('b, small').forEach((x) => x.remove()); const t = k.textContent.trim(); if (t) speech.speak(t, { interrupt: false }); };
    new MutationObserver((ms) => {
      for (const m of ms) for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.querySelector && n.querySelector('.sz-stempel')) { ton('unlock'); continue; }
        // Chat: jede fremde Nachricht macht leise „pling“ und vibriert kurz; mit „Texte vorlesen“ wird sie vorgelesen (mit Namen)
        if (n.classList.contains('ly-h-msg') && n.closest('.sz-chat') && !n.classList.contains('ich')) {
          ton('bubble'); try { if (navigator.vibrate && matchMedia('(pointer: coarse)').matches && !ui.wenigBewegung) navigator.vibrate(12); } catch (e) { /* egal */ }
          if (ui.autoVorlesen && speech && speech.available) { const w = (n.querySelector('b') || {}).textContent || '', t = (n.querySelector('span') || {}).textContent || ''; if (t) speech.speak((w ? w + ': ' : '') + t, { interrupt: false }); }
          continue;
        }
        if (n.classList.contains('ly-h-sys') && n.closest('.sz-chat')) { lies(n); continue; }
        const blasen = n.classList.contains('sz-blase') ? [n] : n.querySelectorAll ? [...n.querySelectorAll('.sz-blase')] : [];
        if (blasen.length) { ton('bubble'); blasen.forEach(lies); continue; }
        if (n.classList.contains('sz-fall') || (n.querySelector && n.querySelector('.sz-fall p'))) lies(n.classList.contains('sz-fall') ? n : n.querySelector('.sz-fall p'));
      }
    }).observe(root, { childList: true, subtree: true });
  })();
  const steuerung = createSteuerung({ camera, input, welt });
  // Schulklingel (elektrisch, synthetisch): Rechteck mit schnellem Zittern, durch einen Tiefpass, 1,3 s
  try {
    audio.register('klingel', (ctx, bus) => {
      const t = ctx.currentTime, o = ctx.createOscillator(), am = ctx.createOscillator(), amG = ctx.createGain(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = 'square'; o.frequency.value = 1180; am.frequency.value = 24; amG.gain.value = 0.5; lp.type = 'lowpass'; lp.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.03); g.gain.setValueAtTime(0.05, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
      const mod = ctx.createGain(); mod.gain.value = 0.5; am.connect(amG); amG.connect(mod.gain);
      o.connect(mod); mod.connect(lp); lp.connect(g); g.connect(bus);
      o.start(t); am.start(t); o.stop(t + 1.4); am.stop(t + 1.4);
    });
  } catch (e) { /* Ton nicht verfügbar */ }
  // Schritte hörbar: Holz in Sälen, CDI, SePAS, Turnhalle; sonst Fliesen/Pflaster
  const vib = (m) => { try { if (navigator.vibrate && matchMedia('(pointer: coarse)').matches && !(ui.wenigBewegung) && ui.vibration !== false) navigator.vibrate(m); } catch (e) { /* egal */ } };
  steuerung.onSchritt = (rennt) => {
    if (imGespraech || !laeuft) return;
    const p = steuerung.pos, r = welt.raumBei(p.x, p.z), holz = r && /saal|cdi|profs|sepas|turnhalle/.test(r.id);
    // Boden bestimmt den Klang: Holz, Fliesen (drinnen), Pflaster (Hof und Wege), Rasen (außerhalb)
    const pflaster = (Math.abs(p.x) < 46 && p.z > -2 && p.z < 40.5) || (Math.abs(p.x) < 62 && p.z > -4 && p.z < 2) || (p.z > 44 && p.z < 52);
    try { audio.footstep(holz ? 'wood' : r ? 'tile' : pflaster ? 'rock' : 'grass', rennt ? 0.55 : 0.38); } catch (e) { /* Ton noch nicht bereit */ }
  };
  // ---------- Springen zu Fuß: Ton, Staub und Leute, die einen gelungenen Salto bemerken ----------
  const _sprP = new THREE.Vector3(); let staunT = 0;
  steuerung.darfSpringen = () => laeuft && !imGespraech && !ui.ebeneArt() && !gesperrt() && !kickerAn && !(ballrunde && ballrunde.aktiv()) && !(volley && volley.aktiv()) && !(elfmeter && elfmeter.aktiv()) && !(fussball && fussball.nah && fussball.nah(steuerung.pos));
  steuerung.onSprung = (n) => { const p = steuerung.pos; vib(n > 1 ? 14 : 8); ton(n > 1 ? 'salto' : 'sprung'); if (n === 1) wucht.staub(_sprP.set(p.x, p.y, p.z), 0.12, '#dfe3ea'); };
  steuerung.onLandung = (e) => {
    const p = steuerung.pos; if (e.wucht > 3) { steuerung.onSchritt(true); wucht.staub(_sprP.set(p.x, p.y, p.z), Math.min(1, e.wucht / 14), '#dfe3ea'); } if (e.wucht > 9.5) { wucht.stoss(0.3); vib(20); }
    if (!e.saltos || !S) return;
    S.merke.saltos = (S.merke.saltos || 0) + e.saltos;
    if (S.merke.saltos === 1) { ui.toastLeise('<b>🤸 Dein erster Salto!</b><span>In der Luft noch einmal drücken – so geht er immer.</span>', 'ly-t-ent'); sichern(); }
    if (performance.now() - staunT < 7000) return;
    const x = statisten.filter((x) => !x.weg && !x.parkt && x.f.pose && !(x.d.steht && x.d.steht[3] === 'sitzt')).map((x) => [Math.hypot(x.f.group.position.x - p.x, x.f.group.position.z - p.z), x]).filter(([d]) => d < 7).sort((a, b) => a[0] - b[0])[0];
    if (x) { staunT = performance.now(); const y = x[1]; if (y.d.weg) { y.warte = Math.max(y.warte || 0, 2.8); y.f.spiele('Idle'); y.f.group.rotation.y = Math.atan2(p.x - y.f.group.position.x, p.z - y.f.group.position.z); } if (!(y.d.steht && y.d.steht[3] === 'handy')) y.f.pose('klatschen'); emoteBlase(['👏', '🤩', '🔥'][S.merke.saltos % 3], y.f.group); }
  };
  const quizLauf = () => !!((bodenweg && bodenweg.aktiv()) || (fangen && fangen.aktiv()) || (posten && posten.aktiv()));
  let posten = null;   // Postenlauf (posten.js)
  let fangen = null;   // Kettenfangen auf dem Hof (fangen.js)
  let bodenweg = null;   // Boden weg! (bodenweg.js): Quiz-Arena über dem Hof
  let beet = null;     // eigenes Beet im Gewächshaus (beet.js): wächst durch Lernen
  let hofbau = null;   // Unser Hof (hofbau.js): mit Jetons vom Lernen gebaute Spielgeräte
  const tiere = createTiere({ scene, steuerung, wolken3d: q.name === "low" });
  // Bonbon, der Schulhund der SePAS (hund.js): Körbchen neben dem Regal
  const hund = createHund({ scene, x: -13.6, z: -9.6, rot: 0.6 });
  for (const [x, z] of MASTEN) welt.kasten.push({ x0: x - 0.1, x1: x + 0.1, z0: z - 0.1, z1: z + 0.1, y0: 0, y1: 3 });   // Laternenmasten
  welt.kasten.push({ x0: -14.25, x1: -12.95, z0: -10.25, z1: -8.95, y0: 0, y1: 0.5 });
  rr.attachPost({ scene, camera, veil });

  // ---------- Zustand ----------
  let S = lies();
  // Spielstände aus der Zeit mit Geschichte: Name, Figur, Jetons, Garderobe, Lernstand und Kompass bleiben – die Geschichte wird nicht mehr gebraucht
  const neuStart = (x) => { if (x) { x.v = 3; x.merke = x.merke || {}; delete x.nurCodes; } return x; };
  neuStart(S);
  const neuerStand = (name, figur) => ({ v: 3, name, figur, merke: {}, herz: {}, staerken: {}, entdeckt: [] });
  // Schul-Pass: neue Abzeichen beim Speichern prüfen (Toast + Ton, nie mehr als drei auf einmal anzeigen)
  // Abzeichen nie mitten in einer Szene (nicht nach dem Mitlachen, nicht nach einem Verdacht): erst, wenn das Gespräch vorbei ist
  let passSpaeter = 0, ruheBis = 0;   // ruheBis: nach einem Szenenwechsel ein paar Sekunden keine Abzeichen/Entdeckungen (Jugend-Kritik: mitten im Streit)
  const imG = () => { try { return imGespraech || Date.now() < ruheBis; } catch (e) { return false; } };   // imGespraech steht weiter unten (let)
  const passPruefen = () => { if (imG()) { if (!passSpaeter) passSpaeter = setInterval(() => { if (!imG()) { clearInterval(passSpaeter); passSpaeter = 0; passPruefen(); } }, 1500); return; }
    const neu = neuePassAbzeichen(S); neu.slice(0, 3).forEach((x) => ui.toastLeise('<b>🏅 ' + x.sy + ' ' + x.t + '</b><span>Neues Abzeichen im Schul-Pass.</span>', 'ly-t-ent')); };
  // Speichern sichtbar machen (AAA: „gespeichert“-Zeichen), aber gedrosselt – höchstens alle 20 s ein kleines Häkchen
  let gespeichertZeig = 0, fehlerGezeigt = false;
  speicherFehler = () => { if (fehlerGezeigt) return; fehlerGezeigt = true; ui.toast('<b>⚠️ Speichern klappt gerade nicht</b><span>Der Speicher im Browser ist voll oder gesperrt (privates Fenster?). Tipp: ⚙ Einstellungen → Sicherungscode kopieren.</span>', 'ly-t-kalt'); };
  // Sport-Challenge des Tages (10.12.2026): eine Aufgabe aus allen Sportspielen. Geschafft = der Zähler ist seit dem ersten Speichern des Tages gestiegen.
  // Belohnung: Konfetti, Zähler, Brett-Designs (zusammen mit den Renn-Challenges) – keine Jetons, die gibt es nur fürs Lernen.
  const SPORT_CH = [
    ['kickerSiege', 1, '⚽', 'Gewinne ein Spiel am Tischkicker', 'kicker'],
    ['ttSiege', 1, '🏓', 'Gewinne ein Tischtennis-Spiel', 'tischtennis'],
    ['billardSiege', 1, '🎱', 'Gewinne eine Partie Billard', 'billard'],
    ['dartsSiege', 1, '🎯', 'Gewinne beim Darts', 'darts'],
    ['basket5Siege', 1, '🏀', 'Gewinne ein Spiel 5 gegen 5 in der Halle', 'basket5'],
    ['fussball5Siege', 1, '⚽', 'Gewinne ein Fußballspiel 5 gegen 5', 'fussball5'],
    ['volleySiege', 1, '🏐', 'Gewinne einen Volleyball-Satz', 'volley'],
    ['streetballSiege', 1, '🏀', 'Gewinne ein Streetball-Spiel', 'streetball'],
    ['tore', 2, '⚽', 'Schieß 2 Tore', 'fussball5'],
    ['fussballTricks', 3, '⚽', 'Zeig 3 Tricks beim Fußball', 'fussball5'],
    ['skateCupSiege', 1, '🛹', 'Gewinne ein Downhill-Rennen', 'downhill'],
    ['rennFlows', 1, '🌈', 'Erreiche FLOW im Downhill-Cup', 'downhill'],
  ];
  const sportTag = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const sportCh = () => { const t = 'sport' + sportTag(); let h = 7; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0; return SPORT_CH[h % SPORT_CH.length]; };
  // Sport-Rang: alle Siege zusammen (gegen Spielfiguren; zu zweit zählt nicht) – Aufstieg mit Meldung
  const SIEG_KEYS = ['turnierSiege', 'kickerSiege', 'ttSiege', 'billardSiege', 'dartsSiege', 'basket5Siege', 'fussball5Siege', 'volleySiege', 'streetballSiege', 'horseSiege', 'skateCupSiege', 'snowCupSiege'];
  const RAENGE = [[0, '🌱', 'Rookie'], [3, '⭐', 'Talent'], [8, '💪', 'Stammspieler·in'], [15, '🔥', 'Profi'], [25, '🌟', 'Star'], [40, '👑', 'Legende'], [60, '💎', 'Ikone']];
  const sportSiege = () => { const M = (S && S.merke) || {}; return SIEG_KEYS.reduce((a, k) => a + (M[k] || 0), 0); };
  const sportRang = () => { const n = sportSiege(); let i = 0; while (i + 1 < RAENGE.length && n >= RAENGE[i + 1][0]) i++; const r = RAENGE[i], nx = RAENGE[i + 1];
    return { i, sy: r[1], name: r[2], siege: n, naechster: nx ? nx[2] : null, nsy: nx ? nx[1] : '', bis: nx ? nx[0] : n, von: r[0] }; };
  function rangPruefen() {
    const M = S && S.merke; if (!M) return; const r = sportRang();
    if (M.sportRang === undefined) { M.sportRang = r.i; return; }   // erster Aufruf: nur merken
    if (r.i > M.sportRang) { M.sportRang = r.i; setTimeout(() => { ton('melodie2'); vib([30, 40, 30, 40, 60]); ui.toast('<b>' + r.sy + ' Neuer Sport-Rang: ' + r.name + '!</b><span>' + r.siege + ' Siege' + (r.naechster ? ' · nächster Rang bei ' + r.bis : ' · höchster Rang!') + '</span>', 'ly-t-ent'); }, 4600); }
  }
  // Spielerkarte wächst: kurze Meldung bei höherer Gesamtwertung, großer Jubel bei neuer Kartenfarbe (Bronze → Silber → Gold → Holo)
  function karteGewachsen() {
    const M = S && S.merke; if (!M) return; const k = spielerkarteDaten();
    if (M.karteOvr === undefined) { M.karteOvr = k.ovr; M.karteStufe = k.stufe; return; }   // erster Aufruf: nur merken
    if (k.ovr <= M.karteOvr) return;
    const plus = k.ovr - M.karteOvr, neueFarbe = k.stufe !== M.karteStufe; M.karteOvr = k.ovr; M.karteStufe = k.stufe;
    const FARBE = { bronze: '🥉 Bronze', silber: '🥈 Silber', gold: '🥇 Gold', holo: '💎 Holo' };
    setTimeout(() => {
      if (neueFarbe) { ton('melodie2'); ui.toast('<b>🃏 Neue Kartenfarbe: ' + FARBE[k.stufe] + '!</b><span>Deine Spielerkarte steht jetzt auf ' + k.ovr + ' · ⚽ → Meine Spielerkarte</span>', 'ly-t-ent'); }
      else ui.toastLeise('<b>🃏 Spielerkarte ' + k.ovr + ' (+' + plus + ')</b><span>' + (k.platz === 1 ? '🥇 Platz 1 in der Klasse!' : 'Platz ' + k.platz + ' von ' + k.von + ' in der Klasse') + '</span>');
    }, 2600);
  }
  let sportImSichern = false;
  function sportChallenge() {   // { ch, erledigt, rest } – legt beim ersten Aufruf des Tages den Startwert an
    const M = S && S.merke; if (!M) return null;
    const t = sportTag(), ch = sportCh();
    if (M.sportChTag !== t) { M.sportChTag = t; M.sportChBasis = M[ch[0]] || 0; M.sportChOk = false; }
    return { ch, erledigt: !!M.sportChOk, rest: Math.max(0, ch[1] - ((M[ch[0]] || 0) - (M.sportChBasis || 0))) };
  }
  // Alltagsaufgaben und Denkspiele sind Lernen: beim ersten Schaffen 1 Jeton, bei drei Sternen noch einer (alltag.js)
  function alltagPruefen() {
    const r = alltagJetons(S.merke); if (r.n) jetons(r.n, r.nachtrag ? 'Für alles, was du bei „Fürs echte Leben“ schon geschafft hast' : r.meister ? 'Aufgabe gemeistert' : 'Aufgabe geschafft');
    if (r.tag && !r.nachtrag) { if (r.tag.n === r.tag.von && r.tag.von === 3) jetons(TAG_JETONS, 'Heute: alle drei geschafft'); else ui.toast('<b>' + 'Heute: {n} von {v}'.replace('{n}', r.tag.n).replace('{v}', r.tag.von) + '</b>', 'ly-t-ent'); }
  }
  // Meisterstück im Sport: nur bei normaler Schwierigkeit; die Karte mit dem neuen Teil zeigt garderobePruefen()
  function schwer(id, geschafft) {
    if (!geschafft || ui.leicht || !S) return; const M = S.merke, w = M.schwer = M.schwer || {}; if (w[id]) return;
    w[id] = true; sichern(); const x = MEISTERSTUECKE.find((y) => y.id === id);
    setTimeout(() => { ton('melodie2'); vib([30, 40, 30, 40, 80]); ui.konfetti(140); ui.toast('<b>🏅 Meisterstück!</b><span>' + x.was + '. Dein Teil: ' + x.teil.sy + ' ' + x.teil.name + '</span>', 'ly-t-ent'); }, 900);
  }
  function sportChPruefen() {
    const c = sportChallenge(); if (!c || c.erledigt || c.rest > 0) return;
    const M = S.merke; M.sportChOk = true; M.sportChallenges = (M.sportChallenges || 0) + 1;
    setTimeout(() => { ton('melodie2'); vib([20, 40, 20]); ui.toast('<b>🏅 Sport-Challenge geschafft!</b><span>' + c.ch[2] + ' ' + c.ch[3] + ' · schon ' + M.sportChallenges + ' geschafft</span>', 'ly-t-ent'); }, 3200);
  }
  const sichern = () => { if (S && S.merke && !sportImSichern) { sportImSichern = true; try { alltagPruefen(); sportChPruefen(); rangPruefen(); karteGewachsen(); } catch (e) { /* egal */ } sportImSichern = false; } if (S && S.merke) passPruefen(); if (S) S.zuletzt = Date.now(); const ok = schreib(S); if (ok && laeuft && performance.now() - gespeichertZeig > 20000) { gespeichertZeig = performance.now(); ui.gespeichert && ui.gespeichert(); } };

  // ---------- Winterkleidung (Jugend-Kritik: „Top und kurze Hose im Schnee“) ----------
  // Je Modell und Stil: welche Teile im Winter (Kap. 4–6) aus einem anderen Stil kommen. Der Kopf bleibt – man erkennt alle wieder.
  // Geprüft mit einer Galerie aller Stile (28.11.): Beach = Top, Shorts, barfuß · Casual (Männer) = Shorts · Punk = ärmellos ·
  // Frauen: Adventurer = Shorts, Formal = Top und Rock, Punk = bauchfrei.
  const WINTER_STIL = {
    // Runde 2 (Jugend- und Fach-Panel): auch kurze Ärmel sind im Januar falsch. Lange Ärmel haben nur Adventurer/Suit/Worker (Männer) und Suit/Worker (Frauen).
    menschen: { Beach: { Body: 'Adventurer', Legs: 'Casual2', Feet: 'Casual2' }, Casual: { Body: 'Adventurer', Legs: 'Casual2' }, Casual2: { Body: 'Adventurer' }, Punk: { Body: 'Adventurer' } },
    frauen: { Adventurer: { Body: 'Suit', Legs: 'Casual' }, Casual: { Body: 'Suit' }, Formal: { Body: 'Suit', Legs: 'Suit', Feet: 'Suit' }, Punk: { Body: 'Suit' } },
  };
  const mitWinter = (d) => {
    const st = typeof d.stil === 'string' ? d.stil : null, w = st && (WINTER_STIL[d.modell || 'menschen'] || {})[st];
    return w ? { ...d, winter: w } : d;
  };
  let winterAn = false;
  const winterKleidung = (an) => {
    winterAn = !!an;
    for (const x of statisten) if (x.f && x.f.saison) x.f.saison(winterAn);
    if (spieler && spieler.saison) spieler.saison(winterAn);
  };

  // ---------- Statisten: andere Schülerinnen und Schüler, die über Hof und Gang laufen (nur Kulisse) ----------
  const statisten = []; let ballLeute = [];
  // weg: läuft eine Runde · steht: [x, z, yaw, haltung] mit haltung 'redet' | 'sitzt' | 'handy' · skate: [x0, x1, z]
  const STATISTEN = [
    { modell: 'menschen', stil: 'Casual', haut: '#e8bf9a', haar: '#5a3a24', oben: '#7b8794', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.7, weg: [[-24, 22], [-10, 28], [16, 24], [8, 13.5], [-3, 6.4], [-20, 5.6]], tempo: 1.25 },
    { modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#1b1410', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.63, weg: [[12, 32.4], [40, 32], [43, 8], [14, 10]], tempo: 1.15 },
    { modell: 'menschen', stil: 'Beach', haut: '#9b6a45', haar: '#1b1410', oben: '#e85d75', unten: '#4a4f5c', schuhe: '#f2f2f2', hoehe: 1.74, kopf: 'cap', kopfFarbe: '#2b2b33', weg: [[-27, -15.0], [23.5, -15.0]], tempo: 1.2 },
    { modell: 'frauen', stil: 'Adventurer', haut: '#e0b48c', haar: '#2b1d14', oben: '#3fa66b', unten: '#2d3748', schuhe: '#6b4e3a', hoehe: 1.6, weg: [[23, -15.3], [-25, -15.3]], tempo: 1.1 },
    { modell: 'menschen', stil: 'Casual2', haut: '#f1c7a2', haar: '#d9b36a', oben: '#2fb8a8', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.68, frisur: 'locken', weg: [[-4.5, 38], [-4.5, 3], [-1, 3], [-1, 38]], tempo: 1.3 },
    // Pausenraum (Kantine): zwei Jugendliche am Tischkicker (spielen wirklich – kicker3d.demoTick), machen Platz, wenn man selbst spielt
    { modell: 'menschen', stil: 'Casual2', haut: '#c68e64', haar: '#1b1410', oben: '#3f78b8', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.66, steht: [16.2, -11.44, 0, 'redet'], kickerSeite: 'b' },
    { modell: 'frauen', stil: 'Casual', haut: '#f1c7a2', haar: '#a0522d', oben: '#e0384f', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.6, steht: [16.2, -9.76, Math.PI, 'redet'], kickerSeite: 'r' },
    // … und zwei am Billardtisch (billard.demoTick)
    { modell: 'menschen', stil: 'Beach', haut: '#e8bf9a', haar: '#3a2a1c', oben: '#2f8a5a', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.7, steht: [11.4, -11.3, 0.3, 'redet'], billardSeite: 'a' },
    { modell: 'frauen', stil: 'Adventurer', haut: '#9b6a45', haar: '#1b1410', oben: '#ffd166', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.62, steht: [12.4, -9.1, Math.PI + 0.3, 'redet'], billardSeite: 'b' },
    // Pausenaufsicht in Warnweste: läuft ihre Runde über den Hof
    { modell: 'menschen', stil: 'Worker', haut: '#e8bf9a', haar: '#7a7a7a', oben: '#ffd166', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.8, weg: [[-20, 28.4], [20, 28.4], [30, 6], [0, 4], [-26, 6]], tempo: 0.95 },
    // Schlange beim Bäcker gegenüber
    { modell: 'frauen', stil: 'Casual', haut: '#f3d2b5', haar: '#c9a15a', oben: '#9b7bc8', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.62, steht: [3.2, 55.6, Math.PI, 'handy'] },
    { modell: 'menschen', stil: 'Beach', haut: '#c99a72', haar: '#2b1d14', oben: '#4f88c8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.7, steht: [3.4, 54.4, Math.PI, 'redet'] },
    // Innenhof: Sitzstufen, Linde, ein Rundgang durch die Tore
    { modell: 'frauen', stil: 'Adventurer', haut: '#c68e64', haar: '#2b1d14', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.6, steht: [-19.15, -46.25, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual', haut: '#e0b48c', haar: '#6b4e3a', oben: '#4f88c8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.72, steht: [-23.25, -46.25, 0, 'sitzt'] },
    { modell: 'frauen', stil: 'Casual', haut: '#f3d2b5', haar: '#8a5a3a', oben: '#e85d75', unten: '#2b2b33', schuhe: '#2b2b2b', hoehe: 1.62, steht: [6.4, -43.2, 2.6, 'handy'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#9b6a45', haar: '#1b1410', oben: '#3fa66b', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.7, weg: [[-33, -20], [-33, -40.5], [-18, -40.5], [0, -34], [18, -40.5], [33, -40.5], [33, -20], [33, -40.5], [0, -34], [-33, -40.5]], tempo: 1.1 },
    // Skate-Ecke
    { modell: 'menschen', stil: 'Casual', haut: '#a8754f', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.72, kopf: 'cap', kopfFarbe: '#ffd166', skate: [-39, -29.5, 16.4] },
    { modell: 'menschen', stil: 'Casual2', haut: '#e8bf9a', haar: '#6b4e3a', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.69, frisur: 'stachel', steht: [-34.2, 18.2, -2.6, 'redet'] },
    { modell: 'frauen', stil: 'Casual', haut: '#8d5a3b', haar: '#1b1410', oben: '#ffffff', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.62, steht: [-44.6, 13.6, Math.PI / 2, 'sitzt'] },
    // Gruppe unter dem Vordach und zwei auf der Bank im Hof
    { modell: 'frauen', stil: 'Suit', haut: '#eec09a', haar: '#5a3a24', oben: '#e85d75', unten: '#2f3a4a', schuhe: '#2b2b2b', hoehe: 1.64, steht: [14.2, 9.6, 0.9, 'redet'] },
    { modell: 'menschen', stil: 'Worker', haut: '#d8a982', haar: '#3a2a1c', oben: '#5f8fc8', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.75, steht: [15.6, 10.6, -2.4, 'handy'] },
    { modell: 'frauen', stil: 'Formal', haut: '#c68e64', haar: '#2b1d14', oben: '#3fa66b', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.6, steht: [6, 23.6, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Beach', haut: '#f1c7a2', haar: '#d9b36a', oben: '#e9c46a', unten: '#4f88c8', schuhe: '#ffffff', hoehe: 1.7, steht: [6, 24.6, 0, 'handy'] },
    // Mehr Leben auf dem Hof (Details 17.11.): Dreiergruppe hält den Ball hoch (ballrunde.js), zwei an der Tischtennisplatte, eine auf dem Kübelrand, ein Rundgang
    { modell: 'frauen', stil: 'Casual', haut: '#8d5a3b', haar: '#1b1410', oben: '#2fb8a8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.61, steht: [-10.5, 10.4, 1.57, 'ball'], ballrunde: true },
    { modell: 'menschen', stil: 'Casual2', haut: '#f1c7a2', haar: '#6b4e3a', oben: '#e85d75', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.73, steht: [-8.6, 12.4, 3.14, 'ball'], ballrunde: true },
    { modell: 'frauen', stil: 'Adventurer', haut: '#e0b48c', haar: '#c9a15a', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.64, steht: [-6.6, 10.4, -1.57, 'ball'], ballrunde: true },
    { modell: 'menschen', stil: 'Beach', haut: '#c68e64', haar: '#1b1410', oben: '#ffd166', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.69, steht: [-20, 29.9, 0, 'redet'] },
    { modell: 'menschen', stil: 'Casual', haut: '#e8bf9a', haar: '#2b1d14', oben: '#3fa66b', unten: '#4a4f5c', schuhe: '#f2f2f2', hoehe: 1.75, kopf: 'cap', kopfFarbe: '#d9523c', steht: [-20, 34.1, Math.PI, 'redet'] },
    { modell: 'frauen', stil: 'Formal', haut: '#f3d2b5', haar: '#5a3a24', oben: '#9b7bc8', unten: '#2b2b33', schuhe: '#2b2b2b', hoehe: 1.6, steht: [5.6, 18.62, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Worker', haut: '#9b6a45', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.71, weg: [[-30, 20], [-6, 32], [10, 32], [-30, 20]], tempo: 1.1 },
    // Qualitätsrunde Grafik: Kantine nicht mehr leer, Innenhof, Basketball-Rand, Gang
    { modell: 'frauen', stil: 'Casual', haut: '#e0b48c', haar: '#5a3a24', oben: '#e85d75', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.6, steht: [19.55, -5.9, 1.57, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#9b6a45', haar: '#1b1410', oben: '#ffd166', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.72, steht: [21.05, -5.9, -1.57, 'sitzt'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#f3d2b5', haar: '#c9a15a', oben: '#4f88c8', unten: '#2b2b33', schuhe: '#f2f2f2', hoehe: 1.62, steht: [15.15, -4.9, 1.57, 'sitzt'] },
    { modell: 'menschen', stil: 'Beach', haut: '#c68e64', haar: '#2b1d14', oben: '#2fb8a8', unten: '#4a4f5c', schuhe: '#ffffff', hoehe: 1.7, steht: [-21.2, -46.25, 0, 'sitzt'] },
    { modell: 'frauen', stil: 'Formal', haut: '#8d5a3b', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.62, steht: [-6, -38, 2.2, 'redet'] },
    { modell: 'menschen', stil: 'Casual', haut: '#e8bf9a', haar: '#3a2a1c', oben: '#6b4e8a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.74, steht: [-7.1, -39.2, -0.9, 'redet'] },
    { modell: 'menschen', stil: 'Worker', haut: '#d8a982', haar: '#1b1410', oben: '#3f78b8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.76, steht: [40.8, 18.4, -1.57, 'redet'] },
    { modell: 'frauen', stil: 'Casual', haut: '#f1c7a2', haar: '#2b1d14', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.63, steht: [40.9, 20.2, -1.9, 'handy'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#c99a72', haar: '#2b1d14', oben: '#e85d75', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.7, steht: [4.2, -17.2, Math.PI, 'handy'] },
    // Halle: liest an der Pinnwand
    { modell: 'frauen', stil: 'Casual', haut: '#c99a72', haar: '#2b1d14', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.62, steht: [-6.7, -12.4, -Math.PI / 2, 'handy'] },
    // Eingangshalle in der Pause (25.12.2026): drei im Kreis, zwei an den Spinden, zwei kommen und gehen – der erste Eindruck soll leben
    { modell: 'frauen', stil: 'Casual', haut: '#9b6a45', haar: '#1b1410', oben: '#2fb8a8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.63, steht: [-3.6, -8.5, -2.86, 'redet'], halle: true },
    { modell: 'menschen', stil: 'Casual2', haut: '#f1c7a2', haar: '#6b4e3a', oben: '#d9693f', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.72, frisur: 'locken', steht: [-4.55, -9.35, 1.25, 'redet'], halle: true },
    { modell: 'menschen', stil: 'Casual', haut: '#c68e64', haar: '#1b1410', oben: '#4f88c8', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.69, steht: [-3.2, -9.8, -0.55, 'redet'], halle: true },
    { modell: 'frauen', stil: 'Adventurer', haut: '#e8bf9a', haar: '#a0522d', oben: '#9b7bc8', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.61, steht: [-2.3, -16.7, 1.9, 'redet'], halle: true },
    { modell: 'menschen', stil: 'Beach', haut: '#8d5a3b', haar: '#1b1410', oben: '#e9c46a', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.74, steht: [-1.3, -16.9, -1.75, 'handy'], halle: true },
    { modell: 'frauen', stil: 'Casual', haut: '#f3d2b5', haar: '#d9b36a', oben: '#e0384f', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.65, weg: [[1.3, -7.5], [1.1, -14.6], [12, -14.4], [1.1, -14.6], [1.3, -7.5], [1.2, 2.5]], tempo: 1.2 },
    { modell: 'menschen', stil: 'Casual2', haut: '#d8a982', haar: '#2b1d14', oben: '#3fa66b', unten: '#4a4f5c', schuhe: '#2b2b2b', hoehe: 1.71, weg: [[-1.6, -13], [-1.4, 2.6], [-1.6, -13], [-14, -14.4]], tempo: 1.3 },
    // Sporthalle (Bank), Aula, Bibliothek, Musikraum, Saal 1.04: überall ein paar Leute, immer am Rand
    { modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#1b1410', oben: '#3f78b8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.62, steht: [39.0, -6.6, 3.14, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#e8bf9a', haar: '#3a2a1c', oben: '#e0584f', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.73, steht: [42.2, -6.6, 3.14, 'sitzt'] },
    { modell: 'menschen', stil: 'Beach', haut: '#8d5a3b', haar: '#1b1410', oben: '#3fa66b', unten: '#4a4f5c', schuhe: '#ffffff', hoehe: 1.75, steht: [34.8, -13.4, 1.57, 'sitzt'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#f1c7a2', haar: '#8a5a3a', oben: '#e9c46a', unten: '#2b2b33', schuhe: '#f2f2f2', hoehe: 1.6, steht: [-15.6, -60.4, 3.14, 'sitzt'] },
    { modell: 'frauen', stil: 'Casual', haut: '#9b6a45', haar: '#1b1410', oben: '#e85d75', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.63, steht: [-16.8, -60.4, 3.14, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual', haut: '#d8a982', haar: '#6b4e3a', oben: '#5f8fc8', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.7, steht: [-11, -22.9, 1.57, 'sitzt'] },
    { modell: 'frauen', stil: 'Casual', haut: '#e0b48c', haar: '#c9a15a', oben: '#2fb8a8', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.61, steht: [-8, -21.9, -1.57, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#c68e64', haar: '#2b1d14', oben: '#9b7bc8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.68, steht: [-13.7, -19.8, 0, 'sitzt'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#8d5a3b', haar: '#1b1410', oben: '#ffd166', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.62, steht: [51.7, -55.8, 2.8, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual', haut: '#f3d2b5', haar: '#a0522d', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.71, steht: [52.8, -56.2, 3, 'sitzt'] },
    { modell: 'frauen', stil: 'Casual', haut: '#c99a72', haar: '#2b1d14', oben: '#d9693f', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.6, steht: [-20, -21, -1.57, 'sitzt'] },
    { modell: 'menschen', stil: 'Beach', haut: '#e8bf9a', haar: '#5a3a24', oben: '#3fa6a0', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.7, steht: [-17.9, -21, -1.57, 'sitzt'] },
    // Atelier: zwei besprechen einen Plan, eine Person tüftelt an der hinteren Werkbank
    { modell: 'menschen', stil: 'Worker', haut: '#c68e64', haar: '#2b1d14', oben: '#d9693f', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.74, steht: [-52.9, -14.6, 1.35, 'redet'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#f1c7a2', haar: '#a0522d', oben: '#3f78b8', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.63, steht: [-51.6, -14.4, -1.5, 'redet'] },
    { modell: 'frauen', stil: 'Casual', haut: '#8d5a3b', haar: '#1b1410', oben: '#3fa66b', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.61, steht: [-42.4, -19.9, 3.14, 'handy'] },
    // Neubau: malt an der Staffelei, sitzt am PC; Lesesaal: zwei lesen
    { modell: 'frauen', stil: 'Casual', haut: '#e0b48c', haar: '#7a4a2a', oben: '#e9b949', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.6, steht: [60.0, -51.3, Math.PI, 'redet'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#c68e64', haar: '#1b1410', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.66, steht: [50.0, -43.85, Math.PI, 'sitzt'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#f1c7a2', haar: '#c9a15a', oben: '#3fa66b', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.6, steht: [8.25, -65.65, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual', haut: '#9b6a45', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.7, steht: [19.7, -58.35, Math.PI, 'sitzt'] },
  ];
  // Eisbahn im Innenhof (eis.js): drei Leute drehen im Winter ihre Runden
  if (SAISON_AN.winter) STATISTEN.push(
    { modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#2b1d14', oben: '#3fa6a0', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.64, kopf: 'muetze', kopfFarbe: '#e0584f', schal: '#f4f1ea', eis: { cx: -10, cz: -45.4, rx: 4.9, rz: 3.2, ph: 0, tempo: 0.42 } },
    { modell: 'menschen', stil: 'Casual', haut: '#f1c7a2', haar: '#7a4a2a', oben: '#e0584f', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.74, kopf: 'muetze', kopfFarbe: '#2d5a8c', schal: '#ffd166', eis: { cx: -10, cz: -45.4, rx: 3.8, rz: 2.35, ph: 2.2, tempo: 0.5 } },
    { modell: 'frauen', stil: 'Adventurer', haut: '#8d5a3b', haar: '#1b1410', oben: '#6b7fd0', unten: '#2b2b33', schuhe: '#ffffff', hoehe: 1.6, kopf: 'muetze', kopfFarbe: '#e9b949', schal: '#3fa6a0', eis: { cx: -10, cz: -45.4, rx: 2.6, rz: 1.4, ph: 4.3, tempo: 0.46 } });
  let brett = null, brModell = null, werke = null;
  // eigene Brücke als Holzmodell auf der Werkbank im Atelier
  function modellSetzen() { if (brModell) { scene.remove(brModell); brModell = null; } brModell = brueckenModell(THREE, S && S.merke && S.merke.bruecke); if (brModell) { brModell.position.set(-48.2, 1.005, -16.4); scene.add(brModell); } }
  async function statistenLaden() { const t0 = performance.now();
    for (const d of STATISTEN) {
      const f = await ladePerson(veil, mitWinter(d));
      if (f.saison && winterAn) f.saison(true);
      f.group.add(fussSchatten()); scene.add(f.group);
      const st = d.steht || (d.skate ? [d.skate[0], d.skate[2], Math.PI / 2] : d.eis ? [d.eis.cx + Math.cos(d.eis.ph) * d.eis.rx, d.eis.cz + Math.sin(d.eis.ph) * d.eis.rz, 0] : null);
      const p = new THREE.Vector3(st ? st[0] : d.weg[0][0], 0, st ? st[1] : d.weg[0][1]);
      const x = { d, f, p, i: 1, warte: Math.random() * 3, h: { x: p.x, z: p.z, r: 0.3 }, richtung: 1 };
      f.group.position.copy(p);
      if (st) f.group.rotation.y = st[2];
      const halt = d.steht && d.steht[3];
      if (halt === 'sitzt') { const sp = sitzSuche(f.group.position.x, f.group.position.z); if (sp) { f.group.position.set(sp.x, 0, sp.z); f.group.rotation.y = sp.rot; d.steht = [sp.x, sp.z, sp.rot, 'sitzt']; } f.sitzen(true, sp ? sp.h || 0.47 : 0.47); f.spiele(Math.random() < 0.6 ? 'SitzenReden' : 'Idle'); }
      else if (halt === 'redet') f.spiele('Interact', { tempo: 0.35 });
      else if (halt === 'ball') f.spiele('Idle');
      else if (halt === 'handy') { f.spiele('Idle_Neutral'); if (f.pose) f.pose('handy', 1e6); }
      else if (d.skate) {
        f.spiele('Idle');
        if (!brett && req.geo['skate/skateboard']) brett = req.geo['skate/skateboard'];
        if (brett) { const m = new THREE.Mesh(stelle(brett, { x: 0, z: 0, s: 0.8, rot: 0 }), material); m.geometry.computeBoundingBox(); m.position.y = 0.06 - m.geometry.boundingBox.min.y; f.group.add(m); f.fahren({ hocke: 0.15, luft: false, lenk: 0, breit: 0.17, vorn: 1, deck: Math.min(0.14, (m.geometry.boundingBox.max.y - m.geometry.boundingBox.min.y) * 0.82) }); }
      } else if (d.eis) { f.spiele('Idle'); f.fahren({ art: 'eis', kraft: 1 }); f.group.visible = false; x.h.x = x.h.z = 1e5; f.group.position.set(1e5, 0, 1e5);
      } else f.spiele('Walk', { tempo: d.tempo / 1.4 });
      statisten.push(x);
    }
    statisten.ladeMs = performance.now() - t0;
  }
  const _wp = new THREE.Vector3();
  const _weit = new THREE.Vector3(1e5, 0, 1e5);
  // Figuren außerhalb des Bildausschnitts oder weiter als 70 m: nicht zeichnen und nicht animieren (Leistung)
  const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere(new THREE.Vector3(), 1.4);
  function ausschnittNeu() { camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); }
  const FIGUR_WEIT = { low: 40, medium: 56, high: 75 };   // Figuren weiter weg: nicht zeichnen (je Grafikstufe)
  function imBild(f, pos) {
    _sp.center.set(pos.x, 0.9, pos.z);
    const v = camera.position.distanceTo(_sp.center) < (FIGUR_WEIT[rr.qualityName] || 70) && _fr.intersectsSphere(_sp);
    const innen = f.group.children[0]; if (innen && innen.visible !== v) innen.visible = v;
    const fs = f.fussschatten || (f.fussschatten = f.group.children.find((c) => c.name === 'fussschatten') || 0); if (fs && fs.visible !== v) fs.visible = v;   // Fußschatten mit der Figur weg
    return v;
  }
  // Weitsicht (Leistung): kleine, feste Dinge werden ab einer Entfernung nicht mehr gezeichnet – je kleiner, desto früher.
  // Statt .visible (das andere Module selbst schalten) über Layer 1: die Kamera sieht nur Layer 0. Figuren (Skinned) sind ausgenommen,
  // die haben ihre eigene Ausblendung (imBild). Grenze = Radius × Faktor, mindestens „min“, höchstens bis zum Nebel.
  const WEIT = { low: { k: 30, min: 34, mini: 11, klein: 20 }, medium: { k: 46, min: 52, mini: 15, klein: 27 }, high: { k: 80, min: 90, mini: 24, klein: 42 } };   // mini: unter 12 cm (Kugeln, Schrauben, Kickerfiguren), klein: unter 35 cm (Pokale, Tassen)
  let weitListe = null, weitI = 0, weitAus = 0, weitStand = -1;
  const weitBekannt = new WeakSet(), _wc = new THREE.Vector3();
  const kugel = (o) => (o.isInstancedMesh ? (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)) : (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)));
  function weitsichtListe() {   // neue Teile aufnehmen (Modelle laden nach und nach); bekannte behalten ihren Zustand
    weitListe = weitListe || [];
    for (const top of scene.children) {
      let figur = false; top.traverse((o) => { if (o.isSkinnedMesh) figur = true; });
      if (figur || top.name === 'clouds' || top.name === 'sky' || /^buehne-/.test(top.name) || top.userData.immer) continue;   // Bühnen stehen weit draußen: nie ausblenden
      top.traverse((o) => {
        if (!o.isMesh || o.isSkinnedMesh || !o.geometry || weitBekannt.has(o)) return;
        weitBekannt.add(o);
        const bs = kugel(o); if (!bs || !isFinite(bs.radius)) return;
        const sc = o.getWorldScale(_wc), r = bs.radius * Math.max(sc.x, sc.y, sc.z);
        if (r > 40) return;   // Gelände, Häuser, große Flächen: immer zeichnen
        // Bälle und alles, was sich bewegt, behält die große Grenze (sonst verschwindet der Ball auf dem Spielfeld)
        weitListe.push({ o, r, aus: false, fest: !(/Sphere|Icosahedron/.test(o.geometry.type) && r > 0.06), x: NaN, z: 0 });
      });
    }
  }
  function weitsicht(n) {
    const jetzt = performance.now();
    if (!weitListe || jetzt - weitStand > 4000) { weitStand = jetzt; weitsichtListe(); }   // nachgeladene Modelle alle 4 s aufnehmen
    const g = WEIT[rr.qualityName] || WEIT.medium, cp = camera.position, max = (scene.fog && scene.fog.far) || 420;
    for (let j = 0; j < n && weitListe.length; j++) {
      const e = weitListe[weitI = (weitI + 1) % weitListe.length], o = e.o;
      if (!o.parent) continue;
      _wc.copy(kugel(o).center).applyMatrix4(o.matrixWorld);
      if (e.fest && e.r < 0.35) { if (e.x === e.x && Math.abs(_wc.x - e.x) + Math.abs(_wc.z - e.z) > 0.02) e.fest = false; e.x = _wc.x; e.z = _wc.z; }
      const grenze = Math.min(max, Math.max(!e.fest ? g.min : e.r < 0.12 ? g.mini : e.r < 0.35 ? g.klein : g.min, e.r * g.k)), aus = _wc.distanceTo(cp) > grenze;
      if (aus !== e.aus) { e.aus = aus; if (aus) { o.layers.set(1); weitAus++; } else { o.layers.set(0); weitAus--; } }
    }
  }
  function weitsichtAlle() { if (weitListe) weitsicht(weitListe.length); }
  // Wanduhren zeigen die Spielzeit (immer große Pause)
  const uhrBild = { jetzt: null, halle: null }, uhrFlaechen = [];
  function zifferblatt(tex, h) {
    const cv = tex.image, x = cv.getContext('2d'), m = ((h % 12) + 12) % 12;
    x.clearRect(0, 0, 256, 256);
    x.fillStyle = '#f4e8cc'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#2d3d5c'; x.lineWidth = 10; x.stroke();
    x.fillStyle = '#2d3d5c'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 4, 8, 8); }
    const zeiger = (a, l, w) => { x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); x.stroke(); };
    x.strokeStyle = '#2d3d5c'; zeiger(m / 12 * Math.PI * 2, 55, 9); zeiger((h % 1) * Math.PI * 2, 92, 6);
    x.fillStyle = '#c0392b'; x.beginPath(); x.arc(128, 128, 7, 0, 7); x.fill();
    tex.needsUpdate = true;
  }
  function uhrenStellen(h) {
    if (!uhrBild.jetzt) {
      for (const k of ['jetzt', 'halle']) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; uhrBild[k] = t; }
      scene.traverse((o) => { if (o.isMesh && (o.name === 'wanduhr' || o.name === 'wanduhr-halle')) uhrFlaechen.push(o); });
      for (const o of uhrFlaechen) { o.material.map = o.name === 'wanduhr-halle' ? uhrBild.halle : uhrBild.jetzt; o.material.needsUpdate = true; }
    }
    zifferblatt(uhrBild.jetzt, h); zifferblatt(uhrBild.halle, h);
  }
  // Kleine Reaktionen: wer in deiner Nähe steht oder sitzt und redet, lacht oder winkt ab und zu (ein Zeichen über dem Kopf, kein Text)
  const STIMMUNG = ['😂', '😄', '👍', '🎵', '⚽', '🍕', '🤔', '😮', '😎']; let stimmT = 3, begruesst = false, stimmWer = null;
  function stimmung(dt) {
    if (!laeuft || ui.ebeneArt() || imGespraech || (stimmT -= dt) > 0) return; stimmT = 5 + Math.random() * 6;
    const sp = steuerung.pos, da = statisten.filter((x) => x.d.steht && !x.weg && !x.quiz && !x.hof && !x.parkt && /redet|sitzt/.test(x.d.steht[3]) && x !== stimmWer && x.f.group.children[0] && x.f.group.children[0].visible && Math.hypot(x.f.group.position.x - sp.x, x.f.group.position.z - sp.z) < 9);
    if (!da.length) return;
    if (!begruesst) { const x = da.find((y) => y.d.halle); if (x) { begruesst = true; stimmWer = x; zurueckWinken(x); emoteBlase('👋', x.f.group); return; } }
    const x = stimmWer = da[Math.floor(Math.random() * da.length)]; emoteBlase(STIMMUNG[Math.floor(Math.random() * STIMMUNG.length)], x.f.group, x.d.steht[3] === 'sitzt' ? 1.6 : 2.2);
  }
  const galerie = createGalerie(THREE, scene, [[-7.84, 2.2, -5.7, Math.PI / 2, 1.05, 0], [52.7, 2.35, -53.84, 0, 1, 0], [47.4, 2.35, -53.84, 0, 1, 1], [45.6, 2.35, -53.84, 0, 1, 2]]);
  function galerieZeigen() { galerie.zeige(S && S.merke && S.merke.muster); }
  const lieferbot = createLieferbot(scene), botAn = () => { const r = S && S.merke && S.merke.robo; return !!r && Object.keys(r.st || {}).length >= 4; };
  function statistenBewegen(dt) {
    lieferbot.update(dt, botAn(), steuerung.pos, statisten.map((x) => x.f.group.position), (g) => emoteBlase('📦', g, 1.1));
    if (beet) beet.update(dt, Math.hypot(steuerung.pos.x - 17.7, steuerung.pos.z + 45.6) < 14);
    if (!quizLauf()) stimmung(dt);
    for (const x of statisten) {
      if (x.weg) continue;
      if (x.quiz) continue;   // spielt gerade „Boden weg!“ (bodenweg.js bewegt sie)
      if (x.hof && !x.parkt && hofbau) { if (hofbau.mensch(x, dt)) { x.f.blick(null); if (imBild(x.f, x.f.group.position)) x.f.update(dt); continue; } }
      if (x.parkt) { x.f.group.position.y = -40; x.h.x = 1e5; continue; }
      if (x.d.ballrunde) { if (imBild(x.f, x.f.group.position)) { x.f.blick(ballrunde && ballrunde.ball); x.f.update(dt); } continue; }
      if (imBild(x.f, x.f.group.position)) {
        const sp = steuerung.pos, gp = x.f.group.position, dd = Math.hypot(sp.x - gp.x, sp.z - gp.z);
        x.blickV = x.blickV || new THREE.Vector3();
        if (dd < 4 && dd > 0.7) { const jz = performance.now(); x.nahSeit = x.nahSeit || jz; x.f.blick((jz - x.nahSeit) % 8000 < 2600 ? x.blickV.set(sp.x, 1.45, sp.z) : null); }
        else { x.nahSeit = 0; x.f.blick(null); }
        x.f.update(dt);
      }
      // Wer steht und redet/aufs Handy guckt, dreht sich zu dir, wenn du nah vorbeikommst – und danach zurück
      if (x.d.steht && x.d.steht[3] !== 'sitzt' && x.f.group.children[0] && x.f.group.children[0].visible) {
        const sp = steuerung.pos, gp = x.f.group.position, dd = Math.hypot(sp.x - gp.x, sp.z - gp.z);
        const zielYaw = dd < 2.8 && dd > 0.6 ? Math.atan2(sp.x - gp.x, sp.z - gp.z) : x.d.steht[2];
        let dy = zielYaw - x.f.group.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        x.f.group.rotation.y += dy * Math.min(1, dt * 2.5);
      }
      if (x.d.steht || x.d.eis) continue;   // Eisbahn: eis.js bewegt sie
      if (x.d.skate) {   // hin und her rollen, an den Enden kurz stehen
        if (x.warte > 0) { x.warte -= dt; continue; }
        const [a, b] = x.d.skate; x.p.x += x.richtung * 3.2 * dt;
        if (x.p.x > Math.max(a, b) || x.p.x < Math.min(a, b)) { x.richtung *= -1; x.p.x = Math.max(Math.min(a, b), Math.min(Math.max(a, b), x.p.x)); x.warte = 1.5 + Math.random() * 2; }
        x.f.group.rotation.y = x.richtung > 0 ? 0 : Math.PI;   // seitlich auf dem Brett
        x.f.group.position.copy(x.p); x.h.x = x.p.x; x.h.z = x.p.z;
        continue;
      }
      if (x.warte > 0) { x.warte -= dt; if (x.warte <= 0) x.f.spiele('Walk', { tempo: x.d.tempo / 1.4 }); continue; }
      const [zx, zz] = x.d.weg[x.i];
      const dx = zx - x.p.x, dz = zz - x.p.z, d = Math.hypot(dx, dz);
      if (d < 0.3) { x.i = (x.i + 1) % x.d.weg.length; if (Math.random() < 0.35) { x.warte = 2 + Math.random() * 4; x.f.spiele('Idle'); } continue; }
      const sp = steuerung.pos; if (Math.hypot(sp.x - x.p.x, sp.z - x.p.z) < 0.9) continue;
      x.p.x += dx / d * x.d.tempo * dt; x.p.z += dz / d * x.d.tempo * dt;
      const yaw = Math.atan2(dx, dz); let dy = yaw - x.f.group.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      x.f.group.rotation.y += dy * Math.min(1, dt * 6);
      x.f.group.position.copy(x.p); x.h.x = x.p.x; x.h.z = x.p.z;
    }
  }

  // ---------- Andere Schülerinnen und Schüler: keine Gespräche – wer angesprochen wird, winkt zurück ----------
  function statistNah(p) { let best = null, bd = 1.7; for (const x of statisten) { if (x.weg || x.d.ballrunde) continue; const d = Math.hypot(x.f.group.position.x - p.x, x.f.group.position.z - p.z); if (d < bd) { bd = d; best = x; } } return best; }
  function gruss(x) {
    S.merke.gegruesst = (S.merke.gegruesst || 0) + 1; sichern();
    if (!(x.d.steht && x.d.steht[3] === 'sitzt')) zurueckWinken(x);
  }
  function zurueckWinken(x) {
    {
      const p = steuerung.pos; x.f.group.rotation.y = Math.atan2(p.x - x.f.group.position.x, p.z - x.f.group.position.z);
      x.f.spiele('Wave'); const w = x.warte; x.warte = Math.max(x.warte || 0, 2.6);
      setTimeout(() => { const h = x.d.steht && x.d.steht[3]; if (h === 'redet') x.f.spiele('Interact', { tempo: 0.35 }); else if (h === 'handy') { x.f.spiele('Idle_Neutral'); if (x.f.pose) x.f.pose('handy', 1e6); } else if (x.d.weg) { x.f.spiele('Walk', { tempo: x.d.tempo / 1.4 }); x.warte = w > 0 ? w : 0; if (x.d.steht) x.f.group.rotation.y = x.d.steht[2]; } else x.f.spiele('Idle'); if (x.d.steht) x.f.group.rotation.y = x.d.steht[2]; }, 2500);
    }
  }

  // Geheimwort: wer „gerd“ tippt, lässt alle Tauben auffliegen (Schul-Pass „Geheimwort“)
  { let puffer = '';
    document.addEventListener('keydown', (e) => {
      if (e.target && e.target.closest && e.target.closest('input, textarea')) return;
      if (!/^Key[A-Z]$/.test(e.code)) return;
      puffer = (puffer + e.code.slice(3).toLowerCase()).slice(-4);
      // H = winken: die Spielfigur winkt, Leute in der Nähe winken zurück
      if ((e.code === 'KeyJ' || e.code === 'KeyK') && laeuft && !imGespraech && !ui.ebeneArt() && spieler && steuerung.tempo < 0.3 && !steuerung.sitzt && !steuerung.brett) {   // J = jubeln, K = tanzen
        steuerung.emote = e.code === 'KeyJ' ? 'Jubeln' : 'Tanzen'; steuerung.emoteBis = performance.now() + (e.code === 'KeyJ' ? 2800 : 20000); steuerung.emoteVor = false; emoteBlase(EMOTE_SY[e.code === 'KeyJ' ? 'jubeln' : 'tanzen'], spieler.group); emoteGezaehlt(e.code === 'KeyJ' ? 'jubeln' : 'tanzen'); if (e.code === 'KeyJ') leuteAntworten('jubeln'); return;
      }
      if (e.code === 'KeyX' && laeuft && !imGespraech && !ui.ebeneArt() && spieler) { e.preventDefault(); emoteRadAuf(); return; }
      if (e.code === 'KeyH' && laeuft && !imGespraech && !ui.ebeneArt() && spieler && steuerung.tempo < 0.3 && !steuerung.sitzt && !steuerung.brett) { winkenStart(); emoteGezaehlt('winken'); }
      if (puffer === 'gerd' && S && S.merke) { puffer = ''; tiere.alleAuf(); const neu = !S.merke.geheimwort; S.merke.geheimwort = true; sichern(); ui.toast('<b>🐦 GERD!</b><span>' + (neu ? 'Du kennst das Geheimwort. Die Tauben auch.' : 'Alle Tauben fliegen. Gerd bleibt sitzen. Natürlich.') + '</span>', 'ly-t-ent'); ton('pling'); }
    });
  }
  // Winken (H oder Emote-Rad): die Spielfigur winkt, Leute in der Nähe winken zurück
  function winkenStart() {
    steuerung.emote = 'Wave'; steuerung.emoteBis = performance.now() + 2200;
    const p = steuerung.pos; let n = 0;
    for (const x of statisten) { const d = Math.hypot(x.f.group.position.x - p.x, x.f.group.position.z - p.z), sitzt = x.d.steht && x.d.steht[3] === 'sitzt';
      if (d < 9 && !sitzt && x.f.group.children[0] && x.f.group.children[0].visible && n < 4) { n++; setTimeout(() => zurueckWinken(x), 350 + Math.random() * 700); } }
    if (n) { S.merke.gewunken = (S.merke.gewunken || 0) + n; sichern(); }
    return n;
  }

  // ---------- Emotes (Emote-Rad: Taste X oder Knopf 🙌) – in der Garderobe verdient; Leute in der Nähe antworten manchmal ----------
  const EMOTES = GARDEROBE.filter((d) => d.art === 'emote');
  const EMOTE_SY = Object.fromEntries(EMOTES.map((d) => [d.wert, d.sy]));
  const EMOTE_ANTWORT = { jubeln: 'klatschen', tanzen: 'tanzen', sieger: 'klatschen', gitarre: 'klatschen', roboter: 'klatschen', verbeugen: 'klatschen', klatschen: 'daumen', herz: 'herz', daumen: 'daumen', facepalm: 'lachen', zucken: 'zucken', denken: 'zucken', winken2: 'winken' };
  const blasen = [];   // kleine Emoji-Blasen über dem Kopf, steigen auf und verblassen
  function emoteBlase(sy, obj, hoehe = 2.2) {
    if (!sy || !obj) return;
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
    c.font = '92px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sy, 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    sp.scale.setScalar(0.4); sp.renderOrder = 21; scene.add(sp);
    blasen.push({ sp, obj, h: hoehe, t: 0 });
  }
  function blasenTick(dt) {
    for (let i = blasen.length - 1; i >= 0; i--) {
      const b = blasen[i]; b.t += dt; const p = b.obj.position, k = b.t / 1.8;
      b.sp.position.set(p.x, b.h + k * 0.45, p.z); b.sp.material.opacity = k < 0.15 ? k / 0.15 : Math.max(0, 1 - (k - 0.6) / 0.4);
      b.sp.scale.setScalar(0.4 * (k < 0.15 ? 0.6 + (k / 0.15) * 0.4 : 1));
      if (k >= 1) { scene.remove(b.sp); b.sp.material.map.dispose(); b.sp.material.dispose(); blasen.splice(i, 1); }
    }
  }
  function emoteGezaehlt(art) {
    if (!S || !S.merke) return;
    S.merke.emotes = (S.merke.emotes || 0) + 1;
    const arten = S.merke.emoteArten || (S.merke.emoteArten = []);
    if (!arten.includes(art)) arten.push(art);
    const z = S.merke.emoteZahl || (S.merke.emoteZahl = {}); z[art] = (z[art] || 0) + 1;   // für „Mein Jahr“: Lieblings-Emote
    sichern();
  }
  const emoteFrei = () => { if (!S) return []; const hab = new Set(freigeschaltet(S)); return EMOTES.filter((d) => hab.has(d.id)); };
  // Spielberichte zählen: Bestnote, Spieler·in des Spiels (für Mein Jahr)
  ui.onBericht = (note, o) => {
    const M = S && S.merke; if (!M) return null;
    const alt = M.besteNote || 0; M.berichte = (M.berichte || 0) + 1; if (o.mvp) M.mvps = (M.mvps || 0) + 1;
    const best = M.berichte > 1 && note > alt; if (note > alt) M.besteNote = note; sichern();
    return { best };
  };
  ui.onErfolg = () => { if (!steuerung.emoteBis || performance.now() > steuerung.emoteBis) emoteSpielen('jubeln'); };   // Erfolg: die eigene Figur jubelt kurz mit
  function emoteSpielen(art, { vorschau = false } = {}) {
    if (!spieler || !EMOTE_SY[art]) return false;
    if (!vorschau && (!laeuft || imGespraech || ui.ebeneArt() || steuerung.sitzt || steuerung.brett || foto || !steuerung.frei || steuerung.kameraAus)) return false;
    if (spieler.pose) spieler.pose(null);
    steuerung.emoteBis = 0;
    if (art === 'winken') { if (vorschau) { steuerung.emote = 'Wave'; steuerung.emoteBis = performance.now() + 2200; steuerung.emoteVor = false; } else winkenStart(); }
    else if (art === 'jubeln') { steuerung.emote = 'Jubeln'; steuerung.emoteBis = performance.now() + 2800; steuerung.emoteVor = false; }
    else if (art === 'tanzen') { steuerung.emote = 'Tanzen'; steuerung.emoteBis = performance.now() + (vorschau ? 4000 : 12000); steuerung.emoteVor = false; }
    else if (art === 'zucken') spieler.geste('zucken');
    else if (spieler.pose) {
      spieler.pose(art);
      const kopf = { facepalm: 'senken', denken: 'neigen', daumen: 'lachen', herz: 'lachen', sieger: 'lachen' }[art]; if (kopf) setTimeout(() => spieler && spieler.geste(kopf), 300);
      if (art === 'klatschen') for (let i = 1; i <= 5; i++) setTimeout(() => ton('klatsch'), i * 419);
    }
    emoteBlase(EMOTE_SY[art], spieler.group);
    if (haustier && haustier.freu && !vorschau && ['jubeln', 'tanzen', 'klatschen', 'sieger', 'herz', 'winken2'].includes(art)) setTimeout(() => haustier.freu(), 400);   // Haustier hüpft mit
    if (vorschau) return true;
    emoteGezaehlt(art);
    if (art !== 'winken') leuteAntworten(art);
    return true;
  }
  // Leute in der Nähe (bis 2) drehen sich zu dir und antworten: mitklatschen, Daumen hoch, lachen, zurückwinken
  function leuteAntworten(art) {
    const antw = EMOTE_ANTWORT[art]; if (!antw || !S) return 0;
    const p = steuerung.pos;
    const nah = statisten.filter((x) => { const d = Math.hypot(x.f.group.position.x - p.x, x.f.group.position.z - p.z);
      return d < 7 && !(x.d.steht && x.d.steht[3] === 'sitzt') && x.f.group.children[0] && x.f.group.children[0].visible; })
      .sort(() => Math.random() - 0.5).slice(0, 2);
    for (const x of nah) setTimeout(() => {
      if (antw === 'winken') { zurueckWinken(x); emoteBlase('👋', x.f.group); return; }
      const q = steuerung.pos; x.f.group.rotation.y = Math.atan2(q.x - x.f.group.position.x, q.z - x.f.group.position.z);
      const w = x.warte; x.warte = Math.max(x.warte || 0, 3); x.f.spiele('Idle');
      if (antw === 'tanzen') { x.f.spiele('Tanzen'); x.warte = Math.max(x.warte || 0, 9); S.merke.tanzParty = (S.merke.tanzParty || 0) + 1; }   // Tanzparty: sie tanzen mit
      else if (antw === 'lachen' || antw === 'zucken') x.f.geste(antw);
      else if (x.f.pose) { x.f.pose(antw); if (antw === 'klatschen') for (let i = 1; i <= 4; i++) setTimeout(() => ton('klatsch'), i * 419); }
      emoteBlase(EMOTE_SY[antw] || (antw === 'lachen' ? '😂' : '🤷'), x.f.group);
      setTimeout(() => { const h = x.d.steht && x.d.steht[3]; if (h === 'redet') x.f.spiele('Interact', { tempo: 0.35 }); else if (h === 'handy') { x.f.spiele('Idle_Neutral'); if (x.f.pose) x.f.pose('handy', 1e6); } else if (x.d.weg) { x.f.spiele('Walk', { tempo: x.d.tempo / 1.4 }); x.warte = w > 0 ? w : 0; } else x.f.spiele('Idle'); if (x.d.steht) x.f.group.rotation.y = x.d.steht[2]; }, antw === 'tanzen' ? 8500 : 2900);
    }, 450 + Math.random() * 600);
    if (nah.length) S.merke.emoteAntwort = (S.merke.emoteAntwort || 0) + nah.length;
    return nah.length;
  }
  async function emoteRadAuf() {
    if (!S || !laeuft || imGespraech || ui.ebeneArt() || foto || !spieler || !steuerung.frei || steuerung.kameraAus) return;   // nicht in Minispielen
    if (steuerung.brett) { ui.toast('Erst absteigen (R / T) – dann Emotes.'); return; }
    const frei = emoteFrei(); ton('klack');
    const wahl = await ui.emoteRad({ liste: frei.map((d) => ({ wert: d.wert, sy: d.sy, name: d.name })), offen: EMOTES.length - frei.length });
    if (wahl) emoteSpielen(wahl);
  }
  ui.onEmote = emoteRadAuf;

  // ---------- Spielfigur ----------
  let spieler = null;
  async function spielerFigur(i) {
    tiere.kabelSync((S && S.merke && S.merke.kabel) || []);
    if (spieler) { scene.remove(spieler.group); }
    spieler = await ladePerson(veil, mitWinter({ ...(FIGUREN[i] || FIGUREN[0]), ...((S && S.aussehen) || {}), ...garderobeLook() }));
    if (spieler.saison && winterAn) spieler.saison(true);   // Aussehen aus dem Spind-Spiegel, darüber Belohnungen aus der Garderobe
    { const sch = fussSchatten(); sch.userData.y0 = sch.position.y; spieler.group.add(sch); steuerung.schatten = sch; } scene.add(spieler.group); steuerung.figur = spieler; steuerung.sitzSuche = sitzSuche;
    spieler.spiele('Idle');
    anhaengerDran(); tierDran(); spurDran();
  }
  // ---------- Garderobe: verdiente Kappen, Brillen, Oberteile, Schuhe, Haustier (garderobe.js) ----------
  const gd = () => { S.garderobe = S.garderobe || { an: {}, gesehen: [], neu: [] }; return S.garderobe; };
  const gdDing = (id) => GARDEROBE.find((g) => g.id === id);
  function garderobeLook() {
    if (!S || !S.garderobe) return {};
    const an = S.garderobe.an || {}, o = {}, k = gdDing(an.kopf), b = gdDing(an.brille), ob = gdDing(an.oben), sc = gdDing(an.schuhe);
    if (k) { o.kopf = k.wert; o.kopfFarbe = k.farbe; }
    if (b) { o.brille = b.farbe; o.brilleArt = b.wert; }
    if (ob) o.oben = ob.wert;
    { const ha = gdDing(an.haar); if (ha) o.haar = ha.wert; }
    if (sc) o.schuhe = sc.wert;
    { const r = gdDing(an.ruecken); if (r) { o.ruecken = r.wert; o.rueckenFarbe = r.farbe; } }
    { const h = gdDing(an.hals); if (h) { o.hals = h.wert; o.halsFarbe = h.farbe; } }
    { const h = gdDing(an.huefte); if (h) { o.huefte = h.wert; o.huefteFarbe = h.farbe; } }
    return o;
  }
  // Schulter der Spielfigur (Knochen „UpperArm.L“) – dort sitzen Ratte, Hamster und Wellensittich, wenn man stillsteht
  let schulterKn = null, schulterVon = null; const _schulter = new THREE.Vector3();
  const schulterPos = () => {
    if (!spieler || !spieler.group.visible) return null;
    if (schulterVon !== spieler) { schulterVon = spieler; schulterKn = null; spieler.group.traverse((o) => { if (o.isBone && o.name.replace(/\./g, '') === 'UpperArmL') schulterKn = o; }); }
    if (!schulterKn) return null; schulterKn.getWorldPosition(_schulter); _schulter.y += 0.07; return _schulter;
  };
  const tierName = (n) => (/[„“«]\s*([^“”»]+?)\s*[“”»]/.exec(n) || [0, n])[1];   // Rufname zwischen den Anführungszeichen, in jeder Sprache
  const haustier = createHaustier({ scene, steuerung, schulter: schulterPos });
  const spur = createSpur({ scene, steuerung });   // Spur hinter der Figur (Garderobe „✨ Spur“)
  const spurDran = () => { const t = S && S.garderobe && gdDing(S.garderobe.an.spur); spur.setArt(t ? t.wert : null); };
  const tierDran = () => { const t = S && S.garderobe && gdDing(S.garderobe.an.tier); haustier.setArt(t ? t.wert : null, t ? t.farbe : null); };
  let gdUhr = 0;
  // „Gleich anziehen“ auf der Belohnungs-Karte: Teil sofort an; Figur wird neu gebaut, sobald man frei unterwegs ist
  let gdUmbau = false;
  let pokalUhr = 2;
  function gleichAnziehen(id) {
    const d = gdDing(id); if (!d || !S) return;
    const G = gd(); G.an[d.art] = id; G.neu = G.neu.filter((x) => x !== id);
    if (d.art === 'tier') tierDran();
    else if (d.art === 'spur') spurDran();
    else if (d.art === 'fahrt') { if (d.ziel === 'deck') S.deck = d.wert; else S.trotti = d.wert; }
    else gdUmbau = true;
    ton('pling'); sichern();
  }
  let schwerBis = 0;
  function garderobePruefen(dt) {
    if (gdUmbau && spieler && steuerung.frei && !steuerung.kameraAus && !imGespraech && !fahrt && !steuerung.sitzt) {
      gdUmbau = false; const p = steuerung.pos.clone(), y = spieler.group.rotation.y;
      spielerFigur(S.figur).then(() => { if (spieler) { spieler.group.position.copy(p); spieler.group.rotation.y = y; } });
    }
    gdUhr -= dt; if (gdUhr > 0 || !S || !S.merke || S.schritt < 2 || imGespraech || performance.now() < sperreBis + 8000 || performance.now() < schwerBis || ui.ebeneArt()) return; gdUhr = 2;   // Belohnungen nur beim freien Herumlaufen, nicht zwischen zwei schweren Szenen
    const G = gd(), lvJetzt = levelVon(S.jetonsGesamt || 0).level;
    let verz = 0;   // Level-Up-Karte zuerst, die Karten für neue Teile danach (nicht übereinander)
    if (lvJetzt > (G.level || 1)) { G.level = lvJetzt; ui.belohnung({ sy: '⭐', name: 'Level ' + lvJetzt + '!', art: 'Level-Up', knopf: 'Garderobe öffnen', onKnopf: () => ui.onGarderobe && ui.onGarderobe() }); ton('melodie2'); sichern(); verz = 7400; }
    const neu = freigeschaltet(S).filter((id) => !G.gesehen.includes(id));
    if (ui.garderobeNeu) ui.garderobeNeu(G.neu.length + neu.length);
    fortschrittMelden(G);
    if (!neu.length) return;
    G.gesehen.push(...neu); G.neu.push(...neu); sichern();
    if (neu.length > 2) { ui.toastLeise('<b>🎁 ' + neu.length + ' neue Teile in deiner Garderobe</b><span>' + (TOUCH ? 'Oben unter „Mehr“: Garderobe' : 'Oben unter „Mehr“ oder Taste G') + ' zum Anziehen</span>', 'ly-t-ent'); return; }
    neu.forEach((id, i) => { const d = gdDing(id); setTimeout(() => ui.belohnung({ sy: d.sy, name: d.name, art: (GD_ARTEN.find((a) => a[0] === d.art) || [])[1] || '', ...(d.art === 'emote' ? { knopf: 'Gleich zeigen (X)', onKnopf: () => emoteSpielen(d.wert) } : { onKnopf: () => gleichAnziehen(id) }) }), verz + 600 + i * 7400); });
    ton('melodie2');
  }
  // Fortschritt zu gesperrten Teilen („👍 Daumen hoch 3/5“): nur wenn sich etwas bewegt hat, höchstens alle 25 s eine Meldung,
  // bei großen Zahlen (Meter, Punkte) nur in Vierteln. Beim ersten Mal still merken (alte Spielstände nicht zuschütten).
  let fortZuletzt = 0;
  function fortschrittMelden(G) {
    const alt = G.fort || null, jetzt = {}, hab = new Set(freigeschaltet(S));
    let best = null;
    for (const d of GARDEROBE) {
      if (hab.has(d.id)) continue;
      const f = fortschritt(d.id, S); if (!f || !f[0]) continue;
      const [ist, soll] = f, stufen = soll <= 10 ? soll : 4, st = Math.floor((ist / soll) * stufen);
      jetzt[d.id] = st;
      if (alt && st > (alt[d.id] || 0) && ist < soll && (!best || ist / soll > best.f[0] / best.f[1])) best = { d, f };
    }
    G.fort = jetzt;
    if (!best || !alt || performance.now() - fortZuletzt < 25000) return;
    fortZuletzt = performance.now();
    const [ist, soll] = best.f, gross = soll > 10;
    ui.toastLeise('<b>' + best.d.sy + ' ' + best.d.name + ' · ' + (gross ? Math.round((ist / soll) * 100) + ' %' : ist + '/' + soll) + '</b><span>' + best.d.hinweis + '</span><i class="ly-t-balken"><i style="width:' + Math.round((ist / soll) * 100) + '%"></i></i>', 'ly-t-fort');
  }
  // 🏆 Pausen-Turnier (11.12.2026): drei Runden gegen (erfundene) Mitspieler·innen, die immer stärker werden. Kein Jeton, nur Ruhm.
  async function turnier() {
    const SP = [['tischtennis', '🏓 Tischtennis'], ['kicker', '⚽ Tischkicker'], ['darts', '🎯 Darts'], ['billard', '🎱 Billard']].filter(([tu]) => ia.liste.find((e) => e.tu === tu));
    if (!SP.length) return;
    const j = await ui.waehle(SP.map((x) => x[1]).concat(['Zurück']), '🏆 Pausen-Turnier: Welches Spiel?', { fest: true }); ui.dialogZu();
    if (j === null || j === undefined || j >= SP.length) return;
    const [tu, name] = SP[j], e = ia.liste.find((x) => x.tu === tu), M = S.merke;
    const pool = MITSPIELER_LISTE.slice(); for (let i = pool.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [pool[i], pool[k]] = [pool[k], pool[i]]; }
    const st = (x) => (MITSPIELER[x.id] || {}).staerke || 1, gegner = pool.slice(0, 3).sort((a, b) => st(a) - st(b));
    const RUNDEN = ['Viertelfinale', 'Halbfinale', 'Finale'];
    if (fahrt) absteigen();
    steuerung.teleport(e.x, e.z, e.yaw !== undefined ? e.yaw : steuerung.yaw || 0); steuerung.kamera(0.016, true); weitsichtAlle(); ui.hinweis(null);
    M.turniere = (M.turniere || 0) + 1; sichern();
    for (let r = 0; r < RUNDEN.length; r++) {
      const g = gegner[r];
      const a = await ui.waehle(['▶ Los geht’s', 'Turnier abbrechen'], '🏆 ' + RUNDEN[r] + ' · ' + name + ' gegen ' + g.name, { fest: true }); ui.dialogZu();
      if (a !== 0) return;
      await new Promise((ok) => setTimeout(ok, 250));
      const sieg = await ia.spielGegen(e, { id: g.id, name: g.name });
      if (!S) return;
      if (sieg === null) { ui.toast('<b>🏆 Turnier abgebrochen</b><span>Das Spiel wurde nicht zu Ende gespielt.</span>'); return; }
      if (!sieg) { ton('klack'); ui.toast('<b>🏆 Ausgeschieden im ' + RUNDEN[r] + '</b><span>' + g.name + ' war heute stärker. Nächstes Mal!</span>'); return; }
      if (r < RUNDEN.length - 1) { ton('melodie2'); ui.toast('<b>✅ ' + RUNDEN[r] + ' gewonnen!</b><span>Weiter ins ' + RUNDEN[r + 1] + '</span>', 'ly-t-ent'); }
    }
    M.turnierSiege = (M.turnierSiege || 0) + 1; M.turnierArten = [...new Set([...(M.turnierArten || []), tu])]; sichern(); schwer('turnier', M.turnierArten.length >= 3);
    ton('melodie2'); vib([30, 40, 30, 40, 80]); ui.konfetti(120); emoteSpielen('jubeln');
    setTimeout(() => { try { garderobePruefen(5); } catch (e) { /* egal */ } }, 3800);   // 👑 Spur „Kronen“ gleich zeigen
    ui.toast('<b>🏆 TURNIERSIEG! ' + name + '</b><span>Drei Siege, drei Runden – du hast den Pokal! Turniersiege: ' + M.turnierSiege + '</span>', 'ly-t-ent');
  }
  // 🏅 Klassen-Turnier (25.12.2026): echte Personen an einem Gerät, wer wartet, tippt mit
  const klassenTurnier = createKlassenTurnier({ root, ui, audio, ton, vib, input, steuerung,
    spiele: () => [['kicker', '⚽', 'Tischkicker'], ['tischtennis', '🏓', 'Tischtennis'], ['darts', '🎯', 'Darts'], ['billard', '🎱', 'Billard']].map(([tu, sy, name]) => ({ tu, sy, name, e: ia.liste.find((x) => x.tu === tu) })).filter((x) => x.e),
    spiel: async (e, namen) => { if (fahrt) absteigen(); steuerung.teleport(e.x, e.z, e.yaw !== undefined ? e.yaw : steuerung.yaw || 0); steuerung.kamera(0.016, true); weitsichtAlle(); ui.hinweis(null); await new Promise((ok) => setTimeout(ok, 250)); return ia.spielZuZweit(e, namen); } });
  // 🃏 Spielerkarte (10.12.2026): sechs Werte (40–99) aus den eigenen Sport-Ergebnissen, Gesamtwertung, Rolle und Tipp
  function spielerkarteDaten() {
    const M = (S && S.merke) || {}, n = (k) => +M[k] || 0;
    const w = (x, sk) => Math.round(40 + 59 * (1 - Math.exp(-Math.max(0, x) / sk)));
    const sterne = (M.skateCupSterne || []).length + (M.snowCupSterne || []).length;
    const werte = [
      ['🎯', 'Schuss', w(n('tore') + n('korbLaufRekord') / 10 + n('elfmeterRekord') * 2 + n('streetballPunkte') / 5, 25), 'Mehr Schuss? Spiel Straßenfußball, Elfmeter oder Freiwürfe.', 'Torjäger·in'],
      ['⚡', 'Tempo', w(n('skateCupSiege') * 3 + n('snowCupSiege') * 3 + n('rennFlows') + sterne * 2, 20), 'Mehr Tempo? Fahr den Skate-Downhill oder die Gipfel-Piste.', 'Speedster'],
      ['🌀', 'Technik', w(n('fussballTricks') / 2 + n('skateRekord') / 2000 + n('tanzRekord') / 500, 15), 'Mehr Technik? Tricks am Ball, in der Skate-Ecke oder auf der Tanzfläche.', 'Trickser·in'],
      ['🤝', 'Teamplay', w(n('basket5Siege') + n('fussball5Siege') + n('volleySiege') + n('streetballSiege'), 8), 'Mehr Teamplay? Gewinn Basketball, Volleyball oder Straßenfußball.', 'Teamplayer'],
      ['🎱', 'Präzision', w(n('dartsSiege') * 2 + n('billardSiege') * 2 + n('schneeRekord'), 15), 'Mehr Präzision? Spiel Darts, Billard oder eine Schneeballschlacht.', 'Präzisions-Ass'],
      ['🏓', 'Reflexe', w(n('ttSiege') * 2 + n('kickerSiege') * 2, 10), 'Mehr Reflexe? Spiel Tischtennis oder Tischkicker.', 'Blitz']];
    const ovr = Math.round(werte.reduce((a, x) => a + x[2], 0) / werte.length);
    const dreh = werte.slice(new Date().getDate() % 6).concat(werte.slice(0, new Date().getDate() % 6));   // bei Gleichstand wechselt der Tipp täglich
    const top = werte.reduce((a, x) => (x[2] > a[2] ? x : a)), tief = dreh.reduce((a, x) => (x[2] < a[2] ? x : a));
    const rolle = top[2] - tief[2] < 6 ? (ovr >= 75 ? 'Allrounder·in' : 'Newcomer·in') : top[4];
    const stufe = ovr >= 88 ? 'holo' : ovr >= 75 ? 'gold' : ovr >= 60 ? 'silber' : 'bronze';
    // Klassenvergleich mit den (erfundenen) Mitspieler·innen: fester Grundwert je Name, wächst langsam übers Schuljahr
    const d = new Date(), wochen = Math.max(0, Math.min(40, Math.floor((d - new Date(d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1, 8, 15)) / 6048e5)));
    const hash = (t) => { let h = 11; for (let i = 0; i < t.length; i++) h = (h * 131 + t.charCodeAt(i)) >>> 0; return h; };
    const klasse = MITSPIELER_LISTE.slice(0, 9).map((x) => ({ name: x.name, ovr: Math.min(91, Math.round(46 + (hash(x.name + 'karte') % 1000) / 1000 * 22 + wochen * 0.45)) }));
    const reihe = klasse.concat([{ name: '', ovr, ich: true }]).sort((p, q) => q.ovr - p.ovr || (p.ich ? -1 : q.ich ? 1 : 0));
    const platz = reihe.findIndex((x) => x.ich) + 1, vor = platz > 1 ? reihe[platz - 2] : null;
    return { name: (S && S.name) || '', rang: sportRang(), werte: werte.map((x) => ({ sy: x[0], name: x[1], wert: x[2] })), ovr, rolle, stufe, tipp: tief[3],
      platz, von: reihe.length, vor: vor ? { name: vor.name, ovr: vor.ovr } : null,
      extra: [['🏆', sportSiege(), 'Sportsiege'], ['🏅', n('sportChallenges'), 'Challenges'], ['⭐', sterne + '/10', 'Rennsterne'], ['🔥', n('serieMax'), 'Beste Serie']] };
  }
  // ⚽ Sport-Menü (10.12.2026): jedes Sportspiel von überall – hingehen (teleportieren) und direkt starten
  ui.onMission = () => { if (!S || imGespraech) return; lernOrt(); };   // 🎟 Lernen: Prüfungs-Training, Kompass, Codes
  // Aus einer Lektion direkt zum passenden Alltagsspiel (kurs/pruefung.js): sobald das Lernfenster zu ist
  window.__lyAusprobieren = (tu) => { let n = 0; const warte = setInterval(async () => { if (++n > 60) return clearInterval(warte); if (document.querySelector('.kr')) return; if (!S || ui.ebeneArt() || imGespraech) return; clearInterval(warte); const e = ia.liste.find((i) => i.tu === tu); if (!e) return; if (fahrt) absteigen(); steuerung.teleport(e.x, e.z, e.yaw !== undefined ? e.yaw : steuerung.yaw || 0); steuerung.kamera(0.016, true); weitsichtAlle(); ui.hinweis(null); await new Promise((r) => setTimeout(r, 250)); await ia.tu(e); }, 100); };
  ui.onSport = async () => {
    const SPORT = [['korb', '🏀', 'Freiwürfe', 'Hof'], ['streetball', '🏀', 'Streetball 3 gegen 3', 'Hof'], ['basket5', '🏀', 'Basketball 5 gegen 5', 'Hall des sports'], ['fussball5', '⚽', 'Straßenfußball 5 gegen 5', 'Käfig am Stade'],
      ['elfmeter', '🥅', 'Elfmeter', 'Stade'], ['volley', '🏐', 'Volleyball', 'Hall des sports'], ['tischtennis', '🏓', 'Tischtennis', 'Hof'], ['skate', '🛹', 'Skaten', 'Skate-Ecke'],
      ['kicker', '⚽', 'Tischkicker', 'Pausenraum'], ['billard', '🎱', 'Billard', 'Pausenraum'], ['darts', '🎯', 'Darts', 'Pausenraum'], ['tanzen', '💃', 'Tanzfläche', 'Pausenraum'], ['ballrunde', '⚽', 'Ballrunde', 'Hof · kurz und schnell'], ['bodenweg', '🕳️', 'Boden weg!', 'Quiz hoch über dem Hof'], ['fangen', '🏃', 'Kettenfangen', 'Hof · 1 Minute'], ['ansage', '🧱', 'Bau nach Ansage', 'SePAS · zwei Geräte oder allein'], ['zeigs', '🎭', 'Zeig’s mir!', 'Kantine · Teams an einem Gerät'], ['ruhe', '🖐️', 'Ruhige Hand', 'Gang, bei den Spinden · Puls runter, dann zielen'], ['baby', '👶', 'Babysitten', 'SePAS, am Tragekorb · Zeichen lesen, füttern, wiegen, ablegen'], ['fokus', '📌', 'Dranbleiben', 'CDI, am großen Tisch · Tisch räumen, Gedanken parken, Pause planen'], ['wunde', '🩹', 'Kleine Verletzung', 'Turnhalle, am Verbandkasten · Schürfwunde, Nasenbluten, Verbrennung versorgen'], ['schlaf', '🌙', 'Abend bis Morgen', 'CDI, am Wecker · den Abend legen, schlafen, wach werden'], ['sauber', '🫧', 'Frisch', 'WC, am Waschbecken · Hände, Zähne, Rasieren üben'], ['gesicht', '😮', 'Mienenspiel', 'Aula, neben der Bühne · Gesichter formen und lesen'], ['morgen', '⏰', 'Bus um 7:32', 'Eingangshalle · den Morgen einteilen'], ['ohr', '👂', 'Zuhören', 'Kantine · nicken, warten, Wort geben'], ['palast', '🧠', 'Gedächtnisweg', 'Eingangshalle · merken ohne Zettel'], ['maler', '🖌️', 'Wand streichen', 'Gang · bei der Leiter'], ['feed', '📱', 'Feed-Maschine', 'SePAS · beim Handystativ'], ['kanu', '🛶', 'Kanu auf der Sauer', 'Hof · am roten Kanu'], ['beruf', '🧰', 'Ein Tag im Beruf', 'Eingangshalle · CCP und DAP, von Arbeitsbeginn bis Feierabend'], ['rohr', '🚰', 'Wasser!', 'WC · beim blauen Eimer'], ['koch', '🍳', 'Am Herd', 'Kantine · Theke'], ['markt', '🛒', 'Im Supermarkt', 'Kantine · Einkaufskorb'], ['knips', '📸', 'Gutes Bild', 'Kunstraum · Stativ'], ['radweg', '🚲', 'Mit dem Rad', 'Schulhof · Fahrradständer'], ['tischrunde', '💬', 'Am runden Tisch', 'CDI · Arbeitstisch'], ['brief', '📬', 'Post!', 'Sekretariat · Briefkasten'], ['knack', '🔐', 'Geknackt!', 'Informatikraum · am großen Schloss'], ['vortrag', '🎤', 'Vor der Klasse', 'Saal 1.04 · Blick, Stimme, Pausen, Unruhe'], ['regal', '🛠️', 'Regal an die Wand', 'Atelier · suchen, bohren, schrauben'], ['hundtreff', '🐕', 'Fremder Hund', 'Hof · Abstand, Körpersprache, still bleiben'], ['service', '🍹', 'Probetag im Service', 'Kantine · Tablett, Saal, Bestellungen'], ['hemd', '👔', 'Ausgehfertig', 'Waschraum · bügeln, Knopf, Krawatte'], ['umzug', '📦', 'Umzug', 'Wohnhaus · heben, tragen, um die Ecke'], ['flug', '✈️', 'Flughafen', 'Bushaltestelle · Kontrolle, Röntgen, Gate'], ['seitenlage', '⛑️', 'Seitenlage', 'Sporthalle · wenn jemand nicht antwortet'], ['herz', '❤️', 'Herzdruck', 'Sporthalle · Leben retten im Takt'], ['fahrt', '🚌', 'Abfahrt!', 'Haltestelle vor der Schule · Plan lesen, pünktlich da sein'], ['kueche', '🥞', 'Nach Rezept', 'Kantine · abwiegen, umrechnen, Rezept mitnehmen'], ['kasse', '💶', 'An der Kasse', 'Kantine · Rückgeld, Kleingeld, Überschlag'], ['falle', '🕵️', 'Echt oder Falle?', 'Informatikraum · Betrug und falsche Adressen erkennen'], ['monat', '🐷', 'Mein Monat', 'Sekretariat · Geld einteilen und dreißig Tage durchhalten'], ['posten', '🧭', 'Postenlauf', 'Hof · Karte und Kompass lesen'], ['strom', '⚡', 'Unter Strom', 'Atelier · Stromkreise bauen, Sicherung im Griff behalten'], ['zimmer', '📐', 'Zimmerplan', 'Kunstraum · Zimmer einrichten und in 3D ansehen'], ['brems', '🚗', 'Bremspunkt', 'Straße vor der Schule · Reaktion, Bremsweg, Tempo'], ['waesche', '🧺', 'Waschtag', 'Sporthalle · Etikett lesen, sortieren, waschen'], ['rad', '🚲', 'Radwerkstatt', 'Atelier · Platten flicken, prüfen, schalten'], ['laden', '🥐', 'Boulangerie', 'Gegenüber der Schule · Bestellungen hören'], ['notruf', '☎️', '112', 'Eingangshalle · Einen Notfall richtig melden'], ['band', '♻️', 'Am Fließband', 'Kantine · Abfall schnell und richtig trennen'], ['bau', '🔧', 'Aufbauen', 'Atelier · Möbel nach Plan bauen und testen'], ['augen', '📏', 'Augenmaß', 'Saal 1.06 · Mengen, Längen und Zeit schätzen'], ['tresor', '🔐', 'Tresor knacken', 'CDI · 24 Fundstücke'], ['globus', '🌍', 'Wo ist das?', 'Lesesaal · allein oder zu zweit'], ['kuehl', '🧊', 'Noch gut?', 'Kantine · Kühlschrank einräumen, Datum prüfen, kochen'], ['auftritt', '🧍', 'Wie du wirkst', 'Hof, vor dem Eingang · Abstand, Blick, Haltung, Stimme'], ['bancomat', '🏧', 'Geldautomat', 'Straße · PIN schützen, prüfen, ruhig bleiben'], ['feuer', '🔥', 'Feuer!', 'Gang · Pfanne, Papierkorb, Rauch in der Nacht'], ['gespraech', '💼', 'Das Gespräch', 'SePAS · Vorstellungsgespräch in drei Betrieben'], ['wohnung', '🔑', 'Wohnung übernehmen', 'Straße vor der Schule · Mängel finden, bevor du unterschreibst'], ['fuehrer', '🚘', 'Fahrschule', 'Straße vor der Schule · Theorie, Fahrstunden, Prüfungsfahrt'], ['packen', '🚗', 'Alles drin?', 'Straße, am roten Auto · Kofferraum packen, Vollbremsung'], ['lux', '🗺️', 'Kennst du Luxemburg?', 'Lesesaal · Städte, Burgen, Ballonpost'], ['muster', '🎨', 'Muster-Studio', 'Kunstraum · dein Bild in der Schule'], ['computer', '🤖', 'Roboter-Labor', 'Informatikraum · 10 Lager'], ['bruecke', '🌉', 'Brücken bauen', 'Atelier · 6 Aufgaben'], ['keyboard', '🎹', 'Beat-Studio', 'Musikraum · eigene Musik']];
    const liste = SPORT.map(([tu, sy, t, x]) => { const e = ia.liste.find((i) => i.tu === tu); return e ? { sy, t, x, e } : null; }).filter(Boolean);
    if (eisbahn && eisbahn.an()) { const e = ia.liste.find((i) => i.tu === 'eisSlalom'); if (e) liste.unshift({ sy: '⛸️', t: 'Eisbahn: Slalom', x: 'Innenhof · nur im Winter', e }); }
    const PREIS_SCHNEE = 25, schneeFrei = !!S.merke.schneeFrei;
    liste.push({ sy: '❄️', t: 'Schneeballschlacht', x: schneeFrei ? 'Hof · gegen drei' : '🔒 ' + PREIS_SCHNEE + ' Jetons', spezial: 'schnee' });
    liste.push({ sy: '🧾', t: 'Zu erledigen', x: 'Bäcker, Bus, Apotheke, Telefon', spezial: 'besorg' });
    liste.push({ sy: '🛹', t: 'Skate-Downhill', x: 'Rennen und Tricks', spezial: 'downhill' });
    liste.push({ sy: '🏆', t: 'Pausen-Turnier', x: (S.merke.turnierSiege ? '🏆 ' + S.merke.turnierSiege + ' · ' : '') + 'Viertelfinale bis Finale', spezial: 'turnier' });
    liste.push({ sy: '🏅', t: 'Klassen-Turnier', x: '2 bis 8 Personen an diesem Gerät', spezial: 'klasse' });
    liste.push({ sy: '🏂', t: 'Snowboard: Gipfel-Piste', x: S.merke.snowFrei ? 'Rennen und Tricks' : '🔒 ' + PREIS_SNOW + ' Jetons', spezial: 'snow' });
    { // Bestwerte auf den Kacheln: Siege bzw. Rekorde – macht Lust auf „noch einmal“
      const M = S.merke, SIEGE = { kicker: 'kickerSiege', tischtennis: 'ttSiege', billard: 'billardSiege', darts: 'dartsSiege', basket5: 'basket5Siege', fussball5: 'fussball5Siege', volley: 'volleySiege', streetball: 'streetballSiege', downhill: 'skateCupSiege', snow: 'snowCupSiege' };
      const sternSumme = (q, v) => { const n = q && q.st ? Object.values(q.st).reduce((a, b) => a + b, 0) : 0; return n && n + '/' + v; };
      const REK = { ...Object.fromEntries(Object.keys(LEBEN).map((id) => [id, () => { const z = sterneVon(M, id); const kr = kronen(M[id]); return z && z + '/' + LEBEN[id] * 3 + (kr ? ' 👑 ' + kr : ''); }])), bruecke: () => sternSumme(M.bruecke, 18), computer: () => sternSumme(M.robo, 30), eisSlalom: () => M.eisBest && String(M.eisBest).replace('.', ',') + ' s', korb: () => M.korbLaufRekord && M.korbLaufRekord + ' Pkt.', elfmeter: () => M.elfmeterRekord && M.elfmeterRekord + '/5', ballrunde: () => M.ballrundeRekord && M.ballrundeRekord + ' Pkt.', fangen: () => M.fangen && M.fangen.jagd && String(M.fangen.jagd).replace('.', ',') + ' s', tanzen: () => M.tanzRekord && M.tanzRekord + ' Pkt.', skate: () => M.skateRekord && M.skateRekord + ' Pkt.', schnee: () => M.schneeRekord && M.schneeRekord + ' Treffer' };
      for (const x of liste) { const id = (x.e && x.e.tu) || x.spezial; const n = SIEGE[id] ? M[SIEGE[id]] || 0 : 0; const r = REK[id] ? REK[id]() : ''; x.rek = n ? '🏆 ' + n : r ? '⭐ ' + r : ''; }
    }
    let chInfo = null; try { const c = sportChallenge(); if (c) chInfo = { sy: c.ch[2], text: c.ch[3], erledigt: c.erledigt, rest: c.rest, anzahl: S.merke.sportChallenges || 0 }; } catch (e) { chInfo = null; }
    try { const rv = ia.rivaleHeute && ia.rivaleHeute(); if (rv && !rv.geschafft) for (const x of liste) if (x.e && x.e.tu === rv.tu) x.x = '🔥 ' + rv.name; } catch (e) { /* egal */ }
    if (chInfo && !chInfo.erledigt) { const ziel = sportCh()[4]; for (const x of liste) if ((x.e && x.e.tu === ziel) || x.spezial === ziel) x.ch = true; }
    const w = await ui.sportMenu(liste, { challenge: chInfo, rang: sportRang(), heute: drei(S.merke), leben: { sterne: lebenSterne(S.merke), stufen: GARDEROBE.filter((d) => d.sterne), gebiete: GEBIETE.map((g) => ({ ...g, stand: gebietStand(S.merke, g) })) }, schwer: MEISTERSTUECKE.map((x) => ({ ...x, da: !!(S.merke.schwer || {})[x.id] })), mantel: [schwerZahl(S.merke), MANTEL_AB, MANTEL] });
    if (!w || !S) return;
    if (w.karte) { await ui.spielerkarte(spielerkarteDaten()); if (S && ui.onSport) ui.onSport(); return; }
    if (w.spezial === 'besorg') { besorgung.fenster(); return; }
    if (w.spezial === 'downhill') { await rennenSpiel('skate'); return; }
    if (w.spezial === 'turnier') { await turnier(); return; }
    if (w.spezial === 'klasse') { await klassenTurnier.start(); return; }
    if (w.spezial === 'snow') { await snowSpiel(); return; }
    if (w.spezial === 'schnee') {
      if (!S.merke.schneeFrei) {
        if ((S.jetons || 0) < PREIS_SCHNEE) { ui.toast('<b>🔒 Schneeballschlacht</b><span>Kostet ' + PREIS_SCHNEE + ' Jetons, du hast ' + (S.jetons || 0) + '. Jetons gibt es fürs Lernen und für „Fürs echte Leben“.</span>'); return; }
        const j = await ui.waehle(['Freischalten für ' + PREIS_SCHNEE + ' Jetons', 'Noch nicht'], 'Schneeballschlacht im Hof freischalten? Danach kannst du sie immer spielen.', { fest: true }); ui.dialogZu();
        if (j !== 0) return;
        S.jetons -= PREIS_SCHNEE; S.merke.schneeFrei = true; sichern(); ton('melodie2'); ui.toast('<b>❄️ Freigeschaltet!</b><span>Die Schneeballschlacht gehört jetzt dir.</span>', 'ly-t-ent');
      }
      await schneeSpiel();
      return;
    }
    if (fahrt) absteigen();
    steuerung.teleport(w.e.x, w.e.z, w.e.yaw !== undefined ? w.e.yaw : steuerung.yaw || 0); steuerung.kamera(0.016, true); weitsichtAlle();
    ui.hinweis(null);
    await new Promise((r) => setTimeout(r, 250));
    await ia.tu(w.e);
  };
  ui.onGarderobe = async () => {
    if (!S || !laeuft || imGespraech || ui.ebeneArt() || foto) return;
    const G = gd(), hab = new Set(freigeschaltet(S));
    const shopCtx = () => ({ kap: 10, km: Object.keys((S.merke.km && S.merke.km.fertig) || {}).length, lernen: S.merke.lernen || 0, level: levelVon(S.jetonsGesamt || 0).level });
    const liste = () => { const ctx = shopCtx(); return GARDEROBE.filter((d) => !d.alt || hab.has(d.id)).map((d) => {
      const x = { id: d.id, art: d.art, sy: d.sy, name: d.name, hinweis: d.hinweis, hab: hab.has(d.id), an: G.an[d.art] === d.id, neu: G.neu.includes(d.id), fort: hab.has(d.id) ? null : fortschritt(d.id, S) };
      if (d.preis) { const sp = shopSperre(d, ctx); x.preis = d.preis; x.satz = d.satz; x.sperre = sp ? sp.text : null; if (!x.hab && sp) x.fort = sp.fort; }
      return x; }); };
    let umziehen = false;
    input.setEnabled(false);
    // Kamera von vorn auf die Figur (rechts im Bild, links ist das Fenster); hochkant: Figur oben
    const hoch = innerHeight > innerWidth || innerWidth < 700, sp = steuerung.pos, yw = spieler ? spieler.group.rotation.y : (steuerung.yaw || 0), fx = Math.sin(yw), fz = Math.cos(yw);
    steuerung.kameraAus = true; steuerung.frei = false;
    const seit = hoch ? 0 : 0.75;   // Figur nach rechts verschieben
    let dreh = 0;   // ← → (oder Q/E) dreht die Kamera um die Figur – wie im Spind von großen Spielen
    const kameraSetzen = () => { const a = Math.atan2(fx, fz) + dreh, ax = Math.sin(a), az = Math.cos(a);
      camera.position.set(sp.x + ax * 2.6 - az * seit, 1.35 + (hoch ? 0.5 : 0), sp.z + az * 2.6 + ax * seit); camera.lookAt(sp.x - az * seit, hoch ? 0.75 : 1.0, sp.z + ax * seit); };
    kameraSetzen();
    // Leute direkt neben der Figur würden die Kamera verdecken: solange die Garderobe offen ist, kurz ausblenden
    const versteckt = [];
    for (const x of statisten) { const g = x && x.f && x.f.group; if (!g || !g.visible || g === (spieler && spieler.group)) continue;
      if (Math.hypot(g.position.x - sp.x, g.position.z - sp.z) < 3.4) { g.visible = false; versteckt.push(g); } }
    const drehTaste = (e) => { if (['ArrowLeft', 'ArrowRight', 'KeyQ'].includes(e.code)) { e.preventDefault(); dreh += (e.code === 'ArrowRight' ? -1 : 1) * 0.35; kameraSetzen(); } };
    document.addEventListener('keydown', drehTaste, true);
    const umbau = async () => { const p = steuerung.pos.clone(), y = spieler.group.rotation.y; await spielerFigur(S.figur); spieler.group.position.copy(p); spieler.group.rotation.y = y; };
    try {
      const st = levelVon(S.jetonsGesamt || 0), preis = GARDEROBE.find((g) => g.level === st.level + 1);
      await ui.garderobe({ arten: GD_ARTEN, liste: liste(), jetons: () => S.jetons || 0, woche: [], stufe: { ...st, preis: preis ? preis.sy + ' ' + preis.name : null, pokale: pokale.anzahl }, wahl: async (id) => {
        if (id === '__zufall') {   // Zufalls-Look: je Art ein verdientes Teil (Kopf, Brille, Rücken auch mal ohne)
          for (const art of ['kopf', 'haar', 'brille', 'oben', 'schuhe', 'ruecken']) {
            const wahlen = GARDEROBE.filter((x) => x.art === art && hab.has(x.id)).map((x) => x.id);
            if (['kopf', 'brille', 'ruecken', 'haar'].includes(art)) wahlen.push(null);
            G.an[art] = wahlen.length ? wahlen[Math.floor(Math.random() * wahlen.length)] : null;
          }
          S.merke.zufallsLook = (S.merke.zufallsLook || 0) + 1; sichern(); await umbau(); ton('pling'); return liste();
        }
        if (id.startsWith('__kauf:')) {   // Shop: kaufen (die Oberfläche fragt vorher nach), dann gleich anziehen
          const t = gdDing(id.slice(7)); if (!t || !t.preis || hab.has(t.id) || shopSperre(t, shopCtx()) || (S.jetons || 0) < t.preis) return liste();
          S.jetons -= t.preis; S.besitz = [...(S.besitz || []), t.id]; hab.add(t.id); S.merke.shopKaeufe = (S.merke.shopKaeufe || 0) + 1;
          if (!G.gesehen.includes(t.id)) G.gesehen.push(t.id);   // keine zweite „Neu freigeschaltet“-Karte für Gekauftes
          ui.toast('<b>' + t.sy + ' ' + t.name + '</b><span>Gekauft für ' + t.preis + ' Jetons. ' + (t.satz || '') + '</span>', 'ly-t-ent');
          id = t.id;   // gleich anziehen (unten)
        }
        const d = gdDing(id); if (!d || !hab.has(id)) return liste();
        if (d.art === 'emote') { G.neu = G.neu.filter((x) => x !== id); emoteSpielen(d.wert, { vorschau: true }); sichern(); return liste(); }
        G.an[d.art] = G.an[d.art] === id ? null : id; G.neu = G.neu.filter((x) => x !== id);
        if (d.art === 'tier') tierDran();
        else if (d.art === 'spur') { spurDran(); spur.vorschau(); if (G.an.spur === id) ui.toast('<b>' + d.sy + ' ' + d.name + '</b><span>Zu sehen, wenn du rennst, fährst oder rutschst.</span>'); }
        else if (d.art === 'fahrt') { if (G.an.fahrt === id) { if (d.ziel === 'deck') S.deck = d.wert; else S.trotti = d.wert; ui.toast('<b>' + d.sy + ' ' + d.name + '</b><span>Gilt beim nächsten Aufsteigen (R / T).</span>'); } }
        else { umziehen = false; sichern(); await umbau(); }   // sofort an der Figur sehen
        ton('pling'); sichern(); return liste();
      } });
    } finally { for (const g of versteckt) g.visible = true; document.removeEventListener('keydown', drehTaste, true); input.setEnabled(true); steuerung.kameraAus = false; steuerung.frei = true; steuerung.kamera(0.016, true); }
    G.neu = []; sichern(); if (ui.garderobeNeu) ui.garderobeNeu(0);
    if (umziehen) await umbau();
  };
  // „Mein Jahr“ (📒-Knopf, Tab, Brett): was ich gelernt habe – Prüfungs-Trainings, Kompass, Blätter, Lektionen, Jetons
  ui.onMeinJahr = async () => {
    if (!S || !laeuft || imGespraech) return;
    input.setEnabled(false); steuerung.frei = false;
    try { await meinJahrZeigen(); } finally { input.setEnabled(true); steuerung.frei = true; }
  };
  ui.onJournal = () => ui.onMeinJahr();
  ui.onTraining = () => { if (!S || !laeuft || imGespraech || training.aktiv()) return; training.tafel(); };
  // ---------- Kurz raus (⏸, P), Karte (M), „Was soll ich gerade tun?“, „Ich stecke fest“ ----------
  ui.onRaus = () => { if (!S || !laeuft || imGespraech) return; ui.kurzRaus(); };
  ui.zielJetzt = () => (S && S.merke.auftrag
    ? { titel: 'Dein Auftrag', ziel: S.merke.auftrag.titel + '. Am Brett in der Halle auf „Weitermachen“ tippen.' }
    : { titel: 'Freie Zeit', ziel: 'Am Brett in der Halle steht, was es gibt. Lernen: Saal 1.04 · Kompass: Aula · Pause: Kantine und Hof.' });
  ui.onFest = () => {
    if (!S || !laeuft) return;
    const h = welt.orte.halle; steuerung.teleport(h.x, h.z, h.yaw); steuerung.kamera(0.016, true); weitsichtAlle();
    ui.toast('<b>Zurück in der Halle</b><span>Nichts ist verloren. Das Brett ist gleich links.</span>');
  };
  // Schnell hin (25.12.2026): Kacheln am Brett und Räume auf der Karte – antippen, und man steht dort. Kennung, Zeichen, Name, was es dort gibt, x, z, Blick
  const REISEZIELE = [['saal104', '📚', 'Saal 1.04', 'Lernen', -22, -23, -Math.PI / 2], ['aula', '🧭', 'Aula', 'Kompass', -15, -58.5, Math.PI], ['kantine', '🎮', 'Kantine', 'Kicker, Billard, Darts', 16, -8, Math.PI / 2], ['hof', '🏀', 'Schulhof', 'Basketball, Tischtennis', 8, 16, Math.PI / 2],
    ['turnhalle', '🏐', 'Sporthalle', 'Volleyball, 5 gegen 5', 41.5, -8.6, 2.75], ['skate', '🛹', 'Skate-Ecke', 'Rampen und Tricks', -34, 16, -2.4], ['spind', '👕', 'Dein Spind', 'Kleidung und Shop', -24.6, -15.4, -2.15], ['lesesaal', '📖', 'Lesesaal', 'Comics und Ruhe', 15, -62, Math.PI]];
  // Freie Stelle: am Punkt selbst, sonst in Ringen darum herum (nicht in Möbeln, nicht in Wänden, im selben Raum)
  function freieStelle(x, z) {
    const r0 = welt.raumBei(x, z), ok = (a, b) => (welt.raumBei(a, b) || null) === (r0 || null) && !welt.kasten.some((q) => q.y0 < 1.5 && q.y1 > 0.35 && a > q.x0 - 0.55 && a < q.x1 + 0.55 && b > q.z0 - 0.55 && b < q.z1 + 0.55);
    if (ok(x, z)) return { x, z };
    for (let r = 0.5; r < 9; r += 0.5) for (let w = 0; w < 16; w++) { const a = x + Math.cos(w * 0.3927) * r, b = z + Math.sin(w * 0.3927) * r; if (ok(a, b)) return { x: a, z: b }; }
    return null;
  }
  let reist = false;
  async function hin(ziel) {
    if (!S || !laeuft || reist) return false;
    let o = null;
    if (typeof ziel === 'string') { const z = REISEZIELE.find((q) => q[0] === ziel); if (z) o = { name: z[2], x: z[4], z: z[5], yaw: z[6] }; else { const r = welt.raeume.find((q) => q.id === ziel); if (r) o = { name: r.name, x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, yaw: Math.PI }; else if (welt.orte[ziel]) o = { name: 'Schulhof', ...welt.orte[ziel] }; } } else o = ziel;
    const p = o && freieStelle(o.x, o.z); if (!p) return false;
    reist = true;
    try { if (fahrt) absteigen(); ui.ebeneZu(); await ui.blende(o.name); steuerung.teleport(p.x, p.z, o.yaw !== undefined ? o.yaw : steuerung.yaw || 0); steuerung.kamera(0.016, true); weitsichtAlle(); ui.hinweis(null); } finally { ui.blendeAus(350); reist = false; }
    return true;
  }
  const KARTE_NAME = { saal104: '📚 1.04', saal106: '📚 1.06', cdi: '📖 CDI', profs: '💻 Profs', aula: '🧭 Aula · Kompass', kantine: '🎮 Kantine', turnhalle: '🏐 Sporthalle', lesesaal: '📖 Lesesaal', werkstatt: '🔧 Atelier', gewaechshaus: '🌿', halle: '📌 Halle', gang: '👕 Gang mit Spinden', bogenW: '', bogenO: '', neubauFlur: '' };
  ui.onKarte = () => {
    if (!S || imGespraech || !laeuft) return;
    const p = steuerung.pos, o = welt.orte;
    const marken = [['hof', '🌳 Schulhof', 'hof'], ['korbfeld', '🏀 Korb'], ['skateEcke', '🛹 Skate-Ecke', 'skate'], ['tischtennis', '🏓 Tischtennis'], ['sportplatz', '⚽ Stade']]
      .filter(([id]) => o[id]).map(([id, t, h]) => ({ x: id === 'sportplatz' ? -86 : o[id].x, z: id === 'sportplatz' ? 1 : o[id].z, t, hin: h || id }));
    marken.push({ x: 0, z: -37, t: eisbahn && eisbahn.an() ? '⛸️ Eisbahn' : '🌳 Innenhof', hin: 'innenhof' });
    ui.karte({ titel: 'Annexe Junglinster', marken, raeume: welt.raeume.filter((r) => r.x1 - r.x0 < 120).map((r) => ({ id: r.id, x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, name: KARTE_NAME[r.id] !== undefined ? KARTE_NAME[r.id] : r.name })), ich: { x: p.x, z: p.z, yaw: steuerung.yaw }, ziele: [], hin, winter: SAISON_AN.winter, eis: !!(eisbahn && eisbahn.an()) });
  };
  async function meinJahrZeigen() {
    const M = S.merke || {}, st = levelVon(S.jetonsGesamt || 0), km = (M.km && M.km.fertig) || {};
    const codes = Object.keys(km), pt = codes.filter((c) => /^TEST-/.test(c)), kp = codes.filter((c) => /^KP/.test(c));
    const besiegt = pt.filter((c) => km[c].spiel && km[c].spiel.belohnt).length;
    const blaetter = Object.keys(S.blaetter || {}).length + Object.values(S.fach || {}).concat(S.mathe ? [S.mathe] : []).reduce((n, f) => n + Object.keys(f.stand || {}).length, 0);
    const SPIELE = [['Tischkicker', M.kicker], ['Billard', M.billard], ['Tanzfläche', M.tanz], ['Kevin rennt', M.kevin], ['Elfmeter', M.elfmeterSpiele], ['Volleyball', M.volleySpiele], ['Basketball 5 gegen 5', M.basket5], ['Straßenfußball 5 gegen 5', M.fussball5], ['Streetball 3 gegen 3', M.streetball], ['Darts', M.darts], ['Skate-Downhill', M.skateCupLaeufe], ['Snowboard: Gipfel-Piste', M.snowCupLaeufe], ['Schneeballschlacht', M.schneeSpiele]].filter((x) => (x[1] || 0) > 0).sort((a, b) => b[1] - a[1]);
    const karten = [
      { sy: '📚', titel: 'Prüfungs-Training', wert: pt.length ? pt.length + ' Module' : 'noch keins', text: pt.length ? besiegt + '× den Probe-Test geschafft' : 'Saal 1.04 oder 🎟', farbe: '#2f6db0' },
      { sy: '🧭', titel: 'Kompass', wert: kp.length + ' von ' + Object.keys(KOMPASS).length, text: 'Kapitel vertieft (Aula)', farbe: '#7a4fd0' },
      { sy: '📝', titel: 'Arbeitsblätter', wert: String(blaetter), text: 'am eigenen Platz geübt', farbe: '#2fb8a8' },
      { sy: '🎓', titel: 'Lektionen', wert: String(Object.keys(S.lektionen || {}).length), text: 'Deutsch, Mathe, Français', farbe: '#d9693f' },
      { sy: '🛠️', titel: 'Gebaut und gestaltet', wert: String(['bruecke', 'robo'].reduce((n, k) => n + Object.keys((M[k] || {}).st || {}).length, 0) + ((M.muster || {}).bilder || []).length + (M.hofbau || []).length), text: 'Brücken, Roboter, Muster, Hof', farbe: '#5c7a3a' },
      { sy: '🌱', titel: 'Mein Beet', wert: Object.values((M.beet || {}).ernte || {}).reduce((a, b) => a + b, 0) + '× geerntet', text: 'Gewächshaus: wächst durchs Lernen', farbe: '#3fa66b' },
      { sy: '⭐', titel: 'Level', wert: 'Level ' + st.level, text: (S.jetonsGesamt || 0) + ' Jetons verdient, durch Lernen und Alltagsaufgaben', farbe: '#e0a12e' },
      { sy: '👕', titel: 'Garderobe', wert: ((h) => h.length + ' von ' + GARDEROBE.filter((d) => !d.alt || h.includes(d.id)).length)(freigeschaltet(S)), text: 'Teile freigeschaltet', farbe: '#e85d75' },
      { sy: '🎮', titel: 'Lieblingsspiel', wert: SPIELE[0] ? SPIELE[0][0] : 'noch keins', text: SPIELE[0] ? SPIELE[0][1] + '× gespielt' : 'Pausenraum (Kantine), Hof, Turnhalle', farbe: '#8a6a4a' },
      { sy: sportRang().sy, titel: 'Sport-Rang', wert: sportRang().name, text: sportRang().siege + ' Siege · ' + (M.sportChallenges || 0) + ' Sport-Challenges' + (M.turnierSiege ? ' · 🏆 ' + M.turnierSiege + '× Turniersieg' : '') + (M.rivalenSiege ? ' · 🔥 ' + M.rivalenSiege + '× Rivale geschlagen' : ''), farbe: '#ff3d77' },
      ...(M.berichte ? [{ sy: '📋', titel: 'Beste Spielnote', wert: (Math.round((M.besteNote || 0) * 10) / 10).toFixed(1).replace('.', document.documentElement.lang === 'en' ? '.' : ','), text: M.berichte + ' Spielberichte · ' + (M.mvps || 0) + '× Spieler·in des Spiels', farbe: '#1fa463' }] : []),
      ...(() => { const k = spielerkarteDaten(); return [{ sy: '🃏', titel: 'Spielerkarte', wert: String(k.ovr), text: k.rolle + ' · Platz ' + k.platz + ' von ' + k.von + ' in der Klasse', farbe: '#f5a623' }]; })(),
      { sy: '⭐', titel: 'Versteckte Sterne', wert: ((M.skateCupSterne || []).length + (M.snowCupSterne || []).length) + ' von 10', text: 'Downhill-Cup und Gipfel-Piste', farbe: '#c9a000' },
      { sy: '🔥', titel: 'Serie', wert: (M.serie || 1) + ((M.serie || 1) === 1 ? ' Schultag' : ' Schultage'), text: 'Längste Serie: ' + (M.serieMax || M.serie || 1), farbe: '#ff7a18' },
    ];
    const hat = new Set(S.pass || []);
    await ui.meinJahr({ titel: 'Mein Jahr in der Annexe', unter: '📒 ' + (S.name || '') + ' · ' + heute(), karten, geuebt: geuebt(S.merke), pass: ABZEICHEN.map((a) => ({ ...a, hat: hat.has(a.id) })) });
  }
  // Anhänger (Lila Bär) an der Hüfte der Spielfigur
  function anhaengerDran() {
    if (!spieler) return;
    const alt = spieler.group.getObjectByName('anhaenger-baer'); if (alt) alt.parent.remove(alt);
    if (!S || S.anhaenger !== 'baer') return;
    let h = null; spieler.group.traverse((o) => { if (!h && o.isBone && /hips|pelvis/i.test(o.name)) h = o; });
    const b = baerAnhaenger();
    if (h) {
      spieler.group.updateMatrixWorld(true);
      const ws = new THREE.Vector3(); h.getWorldScale(ws); b.scale.setScalar(1 / (ws.x || 1));
      const wq = new THREE.Quaternion(); h.getWorldQuaternion(wq); b.quaternion.copy(wq.invert().multiply(spieler.group.getWorldQuaternion(new THREE.Quaternion())));
      b.position.set(0.16 / (ws.x || 1), -0.02 / (ws.x || 1), 0.02 / (ws.x || 1)); h.add(b);
    } else { b.position.set(0.17, 0.95, 0.02); spieler.group.add(b); }
  }

  // ---------- Fenster und Sperren ----------
  let imGespraech = false, sperreBis = 0;   // imGespraech: ein Ablauf hat die Bühne (Lektion, Minispiel-Einleitung)
  const gesperrt = () => performance.now() < sperreBis;
  const TOUCH = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();   // iPad: keine Tasten-Tipps
  const ersetze = (t) => String(t).replace(/\{name\}/g, S ? S.name : 'Sam');
  // Jetons gibt es fürs Lernen (Blätter, Lektionen, Trainings, Kompass, Alltagsaufgaben), nicht für Sport. Sie werden nie weniger, außer man kauft im Shop.
  function jetons(n, warum) {
    if (!n) return;
    S.jetons = (S.jetons || 0) + n; S.jetonsGesamt = (S.jetonsGesamt || 0) + n; S.merke.lernMal = (S.merke.lernMal || 0) + 1; if (beet) beet.gelernt(); sichern();
    ui.toastLeise('<b>+' + n + ' Jeton' + (n > 1 ? 's' : '') + '</b><span>' + warum + ' · Du hast ' + S.jetons + '.</span>' + (hofbau && hofbau.naechstes() ? '<span class="hb-ziel">' + hofbau.naechstes() + '</span>' : ''), 'ly-t-ent');
    if (!S.merke.ort_jetons) { S.merke.ort_jetons = true; sichern(); ui.toastLeise('<b>🏗️ Dafür sind Jetons</b><span>An der Bautafel vor dem Eingang baust du damit den Hof aus. In der Garderobe (oben unter „Mehr“) kaufst du damit Kappen, Schuhe, Outfits und sogar ein Haustier.</span>'); }
  }

  // ---------- Lernorte: jeder Raum hat eine Aufgabe (oben links steht, was man hier tun kann) ----------
  const heute = () => { try { return new Date().toLocaleDateString('de-LU', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } };
  const ORT_AUFGABE = {
    halle: ['Eingangshalle', 'Am Brett: Auftrag der Lehrperson und „Mein Jahr“ · Lernen: Saal 1.04 · Kompass: Aula · Pause: Kantine und Hof'],
    gang: ['Gang', 'Saal 1.04 und 1.06: lernen · Kantine: Pausenraum · Lehrerzimmer: für Lehrpersonen'],
    saal104: ['Saal 1.04', 'An deinem Platz: Arbeitsblätter, Lektionen und Prüfungs-Training'],
    saal106: ['Saal 1.06', 'Am Platz: Arbeitsblätter, Lektionen und Prüfungs-Training'],
    cdi: ['CDI', 'Am Arbeitstisch: Am runden Tisch, Dranbleiben · Am Tresor: Zahlen verbinden, bis der Code stimmt'], lesesaal: ['Lesesaal', 'An den Plätzen: Arbeitsblätter · Am Globus: Wo ist das? · Am Relief: Kennst du Luxemburg?'],
    aula: ['Aula · Kompass', 'Auf der Bühne: die Kompass-Kapitel aus dem Kurs vertiefen'],
    profs: ['Lehrerzimmer', 'Laptop auf dem Tisch: Ergebnisse auf diesem Gerät (für Lehrpersonen)'],
    kantine: ['Kantine · Pausenraum', 'Tischkicker, Billard, Tanzfläche · An der Theke: Nach Rezept, Am Herd, Noch gut?, An der Kasse · Beim Einkaufskorb: Im Supermarkt · Am Tisch mit den Karten: Zeig’s mir!'],
    werkstatt: ['Atelier', 'Brücken bauen, Stromkreise verkabeln, Räder reparieren'],
    gewaechshaus: ['Gewächshaus', 'Eigene Pflanzen säen: Sie wachsen, wenn du lernst'],
    kunst: ['Kunstraum', 'An der Staffelei: Muster zeichnen · Am Modell: Zimmer einrichten · Am Stativ: Gutes Bild'],
    informatik: ['Informatikraum', 'Am Computer: Lieferroboter programmieren · Am großen Handy: Echt oder Falle? · Am großen Schloss: Geknackt!'],
    musik: ['Musikraum', 'Am Keyboard: eigene Beats bauen · Schlagzeug: im Takt bleiben'],
    sekretariat: ['Sekretariat', 'Am Sparschwein: Mein Monat · Am Briefkasten: Post!'],
    turnhalle: ['Hall des sports', 'Volleyball · An der Puppe: Herzdruck'], sepas: ['SePAS', 'Bonbon, der Schulhund, wohnt hier · Am Legebrett: Bau nach Ansage · Am Stativ: Feed-Maschine'],
  };
  function auftragZeigen(rid = raumAlt) {
    if (rid === 'werkstatt') modellSetzen(); if (!rid || rid === 'halle' || rid === 'kunst') galerieZeigen(); if (beet) beet.zeige(); if (werke) werke.zeige();
    const a = ORT_AUFGABE[rid] || (rid ? null : eisbahn && eisbahn.an() && steuerung.pos.z < -30 && Math.abs(steuerung.pos.x) < 30 ? ['Innenhof', 'Eisbahn: frei fahren, Pirouette drehen oder Slalom gegen die Uhr'] : ['Schulhof', 'Basketball, Tischtennis, Skaten · Stade: Fußball und Elfmeter']);
    const r = rid ? welt.raeume && welt.raeume.find && welt.raeume.find((x) => x.id === rid) : null;
    ui.auftrag({ kapitel: 'Annexe Junglinster', titel: a ? a[0] : (r && r.name) || 'Annexe', ziel: a ? a[1] : 'Hier kannst du dich umschauen.', ort: true });
  }
  // Lernorte in der Welt (interaktion.js → lernen): Platz, Tafel, Bühne, Lehrerzimmer
  function lernOrt(art) {
    if (art === 'platz') return blattWahl();
    if (art === 'training') return km.fenster('', 'pt');
    if (art === 'kompass') return km.fenster('', 'kompass');
    if (art === 'lehrer') return km.lehrerAnsicht(true);
    return km.fenster();
  }

  // ---------- Brett in der Halle: Auftrag der Lehrperson (Code an der Tafel), Weitermachen, Mein Jahr, Wegweiser ----------
  const infoTitel = (code) => { const x = INFO_LISTE.find((m) => m.code === code); return x ? x.titel + ' · ' + (x.reihe || '') : code; };
  function auftragStarten(roh) {
    const c = String(roh || '').trim().toUpperCase().replace(/\s+/g, '').replace('Ç', 'C');
    if (!c) return 'Tippe den Code von der Tafel ein.';
    const r = kmApi.stundenCode(c); if (r) return kmApi.titelModus ? r : '';   // DEUTSCH-4, MATHE-2 … (Lektion im Modul startet gleich)
    const k = codeNorm(c);
    if (k === 'LEHRER') { km.lehrerAnsicht(true); return ''; }
    if (!k) return 'Diesen Code kenne ich nicht. Beispiele: <b>KP05-3</b> (Kompass), <b>TEST-MA4</b> (Prüfungs-Training), <b>MATHE-4</b> (Lektion).';
    S.merke.auftrag = { code: k, titel: infoTitel(k) }; sichern();
    ui.ebeneZu(); km.spielStart(k); return '';
  }
  function brettZeigen(meldung = '') {
    if (!meldung) { S.merke.pinnwand = (S.merke.pinnwand || 0) + 1; sichern(); }
    const auf = S.merke.auftrag, v = (S.merke.km && S.merke.km.verlauf) || [], letzt = v.length ? v[v.length - 1].code : null;
    const k = ui.ebeneAuf('km', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><div class="km-fenster br-brett"><span class="km-kicker">Eingangshalle</span><h2>📌 Das Brett</h2>' +
      '<h3 class="km-h3">Auftrag der Lehrperson</h3><p class="km-leer">Steht ein Code an der Tafel? Hier eintippen – zum Beispiel <b>KP05-3</b>, <b>TEST-MA4</b> oder <b>MATHE-4</b>.</p>' +
      '<form class="km-code br-code"><input type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="24" placeholder="Code von der Tafel" aria-label="Code von der Tafel"><button type="submit" class="ly-btn ly-primaer">Los</button></form>' +
      (meldung ? '<p class="km-meldung">' + meldung + '</p>' : '') +
      (auf ? '<p class="km-leer">Dein Auftrag: <b>' + esc(auf.titel) + '</b> <button type="button" class="ly-btn" data-a="auftrag">Weitermachen</button></p>' : '') +
      (letzt && (!auf || letzt !== auf.code) ? '<h3 class="km-h3">Weiter, wo ich aufgehört habe</h3><p class="km-leer"><b>' + esc(infoTitel(letzt)) + '</b> <button type="button" class="ly-btn" data-a="weiter">Weiter</button></p>' : '') +
      '<h3 class="km-h3">🧾 Zu erledigen</h3><p class="km-leer">Zettel mitnehmen, hingehen, selbst regeln – auf Französisch, Englisch oder Deutsch. <button type="button" class="ly-btn" data-a="besorg">Ansehen</button></p>' +
      '<h3 class="km-h3">📒 Mein Jahr</h3><p class="km-leer">Was du schon geschafft hast: Trainings, Kompass, Blätter, Lektionen. <button type="button" class="ly-btn" data-a="jahr">Ansehen</button></p>' +
      '<h3 class="km-h3">🗺️ Wo ist was? Tipp drauf, und du bist da.</h3><div class="br-wo">' + REISEZIELE.map((z) => '<button type="button" data-hin="' + z[0] + '"><i>' + z[1] + '</i><b>' + z[2] + '</b><small>' + z[3] + '</small></button>').join('') + '</div></div>');
    k.querySelectorAll('[data-hin]').forEach((b) => { b.onclick = () => hin(b.dataset.hin); });
    const f = k.querySelector('form.br-code'), inp = f.querySelector('input');
    inp.addEventListener('keydown', (e) => e.stopPropagation());
    f.onsubmit = (e) => { e.preventDefault(); const m = auftragStarten(inp.value); if (m) brettZeigen(m); };
    k.querySelector('.ly-zu').onclick = () => ui.ebeneZu();
    const a = k.querySelector('[data-a="auftrag"]'); if (a) a.onclick = () => { const m = auftragStarten(auf.code); if (m) brettZeigen(m); };
    k.querySelector('[data-a="besorg"]').onclick = () => besorgung.fenster();
    const w = k.querySelector('[data-a="weiter"]'); if (w) w.onclick = () => { ui.ebeneZu(); km.spielStart(letzt); };
    k.querySelector('[data-a="jahr"]').onclick = () => { ui.ebeneZu(); ui.onMeinJahr(); };
  }

  // ---------- Aufgaben der Lehrperson (lernen.js): drei Aufgaben aus dem Paket, Pflicht oder frei ----------
  async function lernmoment() {
    input.setEnabled(false);
    try {
      const r = await ui.quiz(waehle(paket, S.geloest || [], 3), { titel: paket.eigen ? paket.titel : 'Aufgaben der Lehrperson', pflicht: !!paket.pflicht });
      S.geloest = [...new Set((S.geloest || []).concat(r.geloest))]; S.lernzeit = (S.lernzeit || 0) + 1;
      if (r.geloest.length) jetons(JETON.blatt, 'Aufgaben der Lehrperson');
      sichern();
    } finally { input.setEnabled(true); }
  }
  ui.onAktion = () => { if (!imGespraech && !gesperrt() && laeuft && iaNah) aktion(iaNah); };

  // ---------- Mit Dingen etwas machen (interaktion.js) ----------
  let tonCtx = null;
  function ton(art) {   // kleine Töne ohne Dateien: Klavier, Keyboard, Trommel, Klack, Pling, Platsch
    try {
      tonCtx = tonCtx || new (window.AudioContext || window.webkitAudioContext)();
      const c = tonCtx, t0 = c.currentTime;
      const laut = (ui.einstellungen ? ui.einstellungen().laut : 0.8) ?? 0.8;
      const note = (f, t, d = 0.35, typ = 'triangle', v0 = 0.18) => { const v = Math.max(0.0001, v0 * laut); const o = c.createOscillator(), g = c.createGain(); o.type = typ; o.frequency.value = f; g.gain.setValueAtTime(v, t0 + t); g.gain.exponentialRampToValueAtTime(0.001, t0 + t + d); o.connect(g).connect(c.destination); o.start(t0 + t); o.stop(t0 + t + d + 0.05); };
      const rausch = (t, d = 0.12, v0 = 0.25) => { const v = Math.max(0.0001, v0 * laut); const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const q = c.createBufferSource(), g = c.createGain(); g.gain.value = v; q.buffer = b; q.connect(g).connect(c.destination); q.start(t0 + t); };
      if (art === 'melodie') [523, 659, 784, 659, 698, 880].forEach((f, i) => note(f, i * 0.28, 0.5));
      else if (art === 'melodie2') [392, 392, 523, 494, 440, 523, 587].forEach((f, i) => note(f, i * 0.18, 0.25, 'square', 0.08));
      else if (art === 'trommel') [0, 0.25, 0.5, 0.62, 0.75].forEach((t, i) => (i % 2 ? rausch(t, 0.08, 0.3) : note(70, t, 0.25, 'sine', 0.5)));
      else if (art === 'klack') { rausch(0, 0.05, 0.4); note(140, 0.05, 0.2, 'square', 0.1); }
      else if (art === 'pling') { note(1046, 0, 0.3, 'sine', 0.15); note(1318, 0.1, 0.4, 'sine', 0.12); }
      else if (art === 'platsch') rausch(0, 0.35, 0.2);
      else if (art === 'klatsch') { rausch(0, 0.035, 0.5); rausch(0.01, 0.05, 0.18); }
      else if (art === 'herz') { note(58, 0, 0.13, 'sine', 0.42); note(50, 0.16, 0.15, 'sine', 0.32); }   // Herzschlag im Rot-Modus
      else if (art === 'kamera') { rausch(0, 0.03, 0.55); note(2200, 0.005, 0.04, 'square', 0.05); rausch(0.07, 0.05, 0.35); }   // Handy-Kamera: Klick
      else if (art === 'summen') [0, 0.16, 0.5, 0.66].forEach((t) => note(150, t, 0.12, 'sawtooth', 0.05));   // Handys vibrieren
      else if (art === 'falsch') { note(220, 0, 0.12, 'square', 0.07); note(185, 0.1, 0.18, 'square', 0.07); }
      else if (art === 'rueck') [0, 0.05, 0.1, 0.15, 0.2, 0.25].forEach((t, i) => note(900 - i * 120, t, 0.06, 'sawtooth', 0.04));   // Rückspulen
      else if (art === 'klick') note(660, 0, 0.08, 'sine', 0.12);
      else if (art === 'knall') { rausch(0, 0.5, 0.22); note(70, 0, 0.3, 'sine', 0.22); [0.12, 0.2, 0.27].forEach((t) => rausch(t, 0.05, 0.1)); }
      else if (art === 'sprung') { note(300, 0, 0.09, 'sine', 0.05); note(430, 0.05, 0.1, 'sine', 0.05); rausch(0, 0.09, 0.05); }
      else if (art === 'salto') { [420, 560, 760].forEach((f, i) => note(f, i * 0.06, 0.12, 'sine', 0.05)); rausch(0.02, 0.28, 0.08); }
      else if (art === 'feder') { note(150, 0, 0.16, 'sine', 0.13); note(260, 0.05, 0.22, 'triangle', 0.08); note(390, 0.12, 0.2, 'sine', 0.05); }
      else if (art === 'rascheln') [0, 0.07, 0.15, 0.26].forEach((t, i) => rausch(t, 0.14 + i * 0.03, 0.14 - i * 0.025));   // Laub
    } catch (e) { /* kein Ton – egal */ }
  }
  function tanzTon(h) { try { tonCtx = tonCtx || new (window.AudioContext || window.webkitAudioContext)(); const c = tonCtx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = (ui.einstellungen ? ui.einstellungen().laut : 0.8) ?? 0.8; o.type = 'triangle'; o.frequency.value = 330 * Math.pow(2, h / 12); g.gain.setValueAtTime(Math.max(0.0001, 0.12 * l), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.5); } catch (e) { /* egal */ } }
  // ---------- Unterricht (lektionen.js, aus tools/sprachen): eine Lektion als Spiel ----------
  // Lehrperson erklärt kurz → Tafelkarte mit Regel → Rollenspiel mit der Klasse (richtig: Freundschaft wächst; falsch: freundlich
  // korrigiert, nochmal) → Übungsblatt mit wechselnden Aufgaben → Lernkarte ins Journal. Später fragen Freunde „Weißt du noch?“.
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const LOB = ['Okay, verstanden.', 'Passt.', 'Alles klar.', 'Ah, okay.', 'Gut. Weiter.'];
  const FACHNAME = { deutsch: 'Deutsch', francais: 'Français', mathe: 'Mathe' };
  // Wer in Lektionen spricht: Lehrpersonen (story/personal.js) und die Mitschüler aus den Rollenspielen (Namen ausgedacht)
  const KLASSE = { noah: ['Noah', '#3f78b8'], jo: ['Jo', '#c0392b'], ben: ['Ben', '#d9a21b'], ayla: ['Ayla', '#e85d75'], mila: ['Mila', '#2fb8a8'], chiara: ['Chiara', '#3fa66b'],
    yusuf: ['Yusuf', '#5fa0d0'], kenan: ['Kenan', '#2b2b33'], lina: ['Lina', '#9b7bc8'], kremer: ['Frau Kremer', '#2f4f45'], weber: ['Mme Weber', '#6b4e8a'], laurent: ['Mme Laurent', '#7a5af5'], sommer: ['Frau Sommer', '#d9693f'] };
  const sprecher = (wer) => (PERSONAL[wer] ? { wer: PERSONAL[wer].name, farbe: PERSONAL[wer].farbe } : KLASSE[wer] ? { wer: KLASSE[wer][0], farbe: KLASSE[wer][1] } : { wer: wer === 'du' ? (S ? S.name : 'Du') : '', farbe: '#2b3a55' });
  // Sätze nacheinander zeigen (je Satz „Weiter“), danach Dialog zu. zeilen: [[wer, text], …]
  async function spiele(zeilen) { for (const [wer, t] of zeilen) await ui.sprich({ ...sprecher(wer), text: ersetze(t) }); }
  async function unterricht(fach, nr, id) {
    const m = (LEKTIONEN[fach] || []).find((x) => x.nr === nr), l = m && m.lektionen.find((x) => x.id === id);
    if (!l) return;
    S.lektionen = S.lektionen || {};
    const lp = FACHLEHRER[fach] || l.lehrer;
    await spiele([[lp, FACHNAME[fach] + ', Modul ' + nr + ': „' + l.titel + '“.'], ...l.intro.map((t) => [lp, t])]);
    if (l.merke) { ui.dialogZu(); await ui.merke({ titel: l.merke.titel, punkte: l.merke.punkte, ziel: l.ziel, fach: FACHNAME[fach] + ' · Modul ' + nr }); }
    // Lernformen je Lektion (tools/sprachen): Rollenspiel, Satzbau, Paare, Hören, Uhr, Groß/klein, Wegsuche im Haus, Blatt
    const ablauf = l.ablauf || [{ art: 'rollenspiel' }, { art: 'blatt' }];
    let gleich = 0, fehler = 0, best = null;
    for (const sch of ablauf) {
      ui.dialogZu();
      if (sch.art === 'rollenspiel') {
        await spiele([[lp, 'Jetzt ihr. Redet miteinander!']]);
        for (const r of l.rolle) {
          for (let versuch = 0; versuch < 3; versuch++) {
            const i = await ui.waehle(r.optionen.map((o) => ersetze(o)), sprecher(r.wer).wer + ': ' + ersetze(r.sagt));
            if (i === r.richtig) { if (!versuch) gleich++; await spiele([[r.wer, LOB[(gleich + versuch) % LOB.length]]]); break; }
            fehler++; await spiele([[r.wer, r.korrektur]]);
          }
        }
      } else if (sch.art === 'satzbau') fehler += (await ui.satzbau({ titel: l.titel, saetze: sch.saetze })).fehler;
      else if (sch.art === 'paare') fehler += (await ui.paare({ titel: l.titel, frage: sch.frage, paare: sch.paare })).fehler;
      else if (sch.art === 'hoeren') fehler += (await ui.hoeren({ titel: l.titel, items: sch.items })).fehler;
      else if (sch.art === 'uhr') fehler += (await ui.uhrspiel({ titel: l.titel, items: sch.items })).fehler;
      else if (sch.art === 'gross') fehler += (await ui.grossKlein({ titel: l.titel, saetze: sch.saetze })).fehler;
      else if (sch.art === 'weg') { await spiele([[lp, sch.intro || 'Noah wartet in der Kantine. Lauf hin, nur nach Beschreibung!']]); await wegsuche(sch); if (sch.ende) await spiele(sch.ende); }
      else if (sch.art === 'blatt') {
        await spiele([[lp, 'Zum Schluss: üben.']]); ui.dialogZu();
        const pool = l.uebung.map((u) => (u.length === 3 ? { t: u[0], wahl: u[1], a: u[2] } : { t: u[0], a: [u[1]] }));
        for (let runde = 0; runde < 10; runde++) {
          const a = pool.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
          const r = await ui.arbeitsblatt({ blatt: { id, modul: FACHNAME[fach] + ' · Modul ' + nr, titel: l.titel, untertitel: m.titel, erkl: { idee: l.ziel, schritte: l.merke ? l.merke.punkte : [], beispiel: l.karte }, info: [], aufgaben: a.slice(0, 8) }, name: S.name, datum: heute(), neu: true });
          if (!best || r.richtig > best.richtig) best = r;
          if (!r.neu) break;
        }
      }
    }
    await spiele([[lp, fehler === 0 ? 'Null Fehler. Fast unheimlich.' : 'Hat gedauert. Sitzt aber.']]);
    const alt = S.lektionen[id] || { mal: 0 };
    S.lektionen[id] = { fach, nr, formen: ablauf.map((x) => x.art), fehler, rolle: gleich + '/' + l.rolle.length, richtig: Math.max(alt.richtig || 0, best ? best.richtig : 0), gesamt: best ? best.gesamt : 8, mal: (alt.mal || 0) + 1 };
    const karte = l.titel + ': ' + l.karte;
    S.lernkarten = S.lernkarten || []; if (!S.lernkarten.includes(karte)) S.lernkarten.push(karte);
    sichern();
    ui.dialogZu();
    ui.toast('<b>Lernkarte: ' + esc(l.titel) + '</b><span>' + esc(l.karte) + '</span>', 'ly-t-ent');
    S.merke.lernen = (S.merke.lernen || 0) + 1;
    jetons(alt.mal ? JETON.lektion : JETON.lektionNeu, 'Lektion geschafft');
  }
  // Fachstunde in der Geschichte (Rückmeldung der Schüler 24.11.: „wechselnde Lehrpersonen, Fach + Modul spielerisch“):
  // die nächste Lektion im eigenen Modul (Wahl beim Start). Gibt es im Spiel für das Modul keine Lektion, ein Modul-Blatt
  // mit Erklärung (Mathe; Deutsch ab Modul 4) oder – Französisch ab Modul 4 – eine Wiederholung, ehrlich angesagt.
  async function fachStunde(fach) {
    const fs = fachStand(fach), mods = LEKTIONEN[fach] || [];
    const m = mods.find((x) => x.nr === fs.modul);
    if (m) { const l = m.lektionen.find((x) => !(S.lektionen || {})[x.id]) || m.lektionen[0]; await unterricht(fach, m.nr, l.id); return; }
    const F = FAECHER[fach];
    if (F && !(F.module.find((x) => x.nr === fs.modul) || F.module[0]).blaetter.length) { const c = testCode(fach, fs.modul); if (c) await km.spielStart(c); return; }   // Français: gleich ins Prüfungs-Training
    if (F) {
      const mod = F.module.find((x) => x.nr === fs.modul) || F.module[0], b0 = mod.blaetter.find((x) => !fs.stand[x.id]) || mod.blaetter[0];
      const b = F.blatt(mod.nr, b0.id, Date.now()); if (!b) return;
      const r = await ui.arbeitsblatt({ blatt: b, name: S.name, datum: heute() });
      const alt = fs.stand[b0.id] || { richtig: 0, gesamt: r.gesamt, mal: 0 };
      fs.stand[b0.id] = { richtig: Math.max(alt.richtig, r.richtig), gesamt: r.gesamt, mal: (alt.mal || 0) + 1 };
      S.merke.lernen = (S.merke.lernen || 0) + 1; sichern();
      jetons(r.richtig === r.gesamt ? JETON.runde : JETON.blatt, r.richtig === r.gesamt ? 'Alles richtig' : 'Geübt');
      return;
    }
    const w = mods[0];
    if (w) await unterricht(fach, w.nr, w.lektionen[0].id);
  }
  // Wegsuche im Schulhaus: nur nach der gesagten Beschreibung laufen (kein Marker); jede Station gibt die nächste Anweisung
  let wegTick = null;
  function wegsuche(sch) {
    return new Promise((ok) => {
      ui.dialogZu(); input.setEnabled(true); steuerung.frei = true; steuerung.fokus = null;
      let i = 0;
      const zeige = () => { ui.auftrag({ kapitel: 'Wege finden', titel: 'Folge der Beschreibung', ziel: sch.schritte[i].sagen }); ui.toast('<b>' + esc(sch.schritte[i].sagen) + '</b>'); };
      zeige();
      wegTick = () => {
        const p = steuerung.pos, z = sch.schritte[i];
        if (Math.hypot(p.x - z.x, p.z - z.z) > z.r) return;
        i++; ton('pling');
        if (i < sch.schritte.length) { zeige(); return; }
        wegTick = null; input.setEnabled(false); steuerung.frei = false;
        auftragZeigen();
        ok();
      };
    });
  }
  // Fächer am eigenen Platz: Mathe (mathe.js) und Deutsch (deutsch.js), je Modul Blätter mit Erklärung und neuen Aufgaben
  const FAECHER = { mathe: { name: 'Mathe', module: MATHE, blatt: matheBlatt }, deutsch: { name: 'Deutsch', module: DEUTSCH, blatt: deutschBlatt }, francais: { name: 'Français', module: nurTitel('francais'), blatt: () => null } };
  const fachStand = (id) => { if (id === 'mathe') return (S.mathe = S.mathe || { modul: 1, stand: {} }); S.fach = S.fach || {}; return (S.fach[id] = S.fach[id] || { modul: 1, stand: {} }); };
  async function blattWahl() {
    S.blaetter = S.blaetter || {};
    const w = await ui.blattWahl({ blaetter: BLAETTER, stand: S.blaetter, lehrer: paket && paket.eigen ? { titel: paket.titel } : null,
      faecher: Object.entries(FAECHER).map(([id, f]) => ({ id, name: f.name, module: f.module, modul: fachStand(id).modul, stand: fachStand(id).stand, lektionen: LEKTIONEN[id] || [], lstand: S.lektionen || {} })), fach: S.letztesFach || 'mathe' });
    if (w.startsWith('lektion:')) { const [, fid, nr, id] = w.split(':'); fachStand(fid).modul = +nr; S.letztesFach = fid; await unterricht(fid, +nr, id); return; }
    if (w === 'nix') return;
    if (w.startsWith('test:')) { const [, f, nr] = w.split(':'); fachStand(f).modul = +nr; S.letztesFach = f; sichern(); await km.spielStart(testCode(f, +nr)); return; }
    const fid = w.split(':')[0];
    if (FAECHER[fid]) {   // Modul-Blatt: Erklärung, immer neue Aufgaben
      const [, nr, id] = w.split(':'), fs = fachStand(fid); fs.modul = +nr; S.letztesFach = fid;
      for (let runde = 0; runde < 20; runde++) {
        const b = FAECHER[fid].blatt(+nr, id, Date.now() + runde * 977); if (!b) return;
        const r = await ui.arbeitsblatt({ blatt: b, name: S.name, datum: heute(), neu: true });
        const alt = fs.stand[id] || { richtig: 0, gesamt: r.gesamt, mal: 0 };
        fs.stand[id] = { richtig: Math.max(alt.richtig, r.richtig), gesamt: r.gesamt, mal: (alt.mal || 0) + 1 };
        sichern();
        S.merke.lernen = (S.merke.lernen || 0) + 1;
        jetons(r.richtig === r.gesamt ? JETON.runde : JETON.blatt, r.richtig === r.gesamt ? 'Alles richtig' : 'Geübt');
        if (!r.neu) break;
      }
      return;
    }
    if (w === 'lehrer') { await lernmoment(); return; }
    const b = BLAETTER.find((x) => x.id === w); if (!b) return;
    const r = await ui.arbeitsblatt({ blatt: b, name: S.name, datum: heute() });
    const alt = S.blaetter[b.id];
    if (!alt || r.richtig > alt.richtig) S.blaetter[b.id] = r;
    sichern();
    S.merke.lernen = (S.merke.lernen || 0) + 1;
    jetons(r.richtig === r.gesamt ? JETON.blattAlles : JETON.blatt, r.richtig === r.gesamt ? 'Blatt alles richtig' : 'Blatt geübt');
  }
  // ---------- Skateboard fahren (Skate-Ecke): 60 Sekunden, Punkte für Ollies und Sprünge über Rail, Box, Bank ----------
  let skateTick = null;
  // ---------- Basketball direkt am Korb im Hof (korb3d.js) – ersetzt das flache Freiwurf-Fenster ----------
  const korbSpiel = createKorbSpiel({ scene, camera, steuerung, input, root, ton: (a) => ton(a), gegnerFigur: async (name) => (name === 'Ben' ? { f: await holeSpielFigur('ben') } : null) });
  // Tischtennis in 3D an der Platte (tt3d.js); das Gegenüber wird als eigene Figur geladen
  const ttFiguren = {};
  // Streetball 3 gegen 3 am Hof-Korb (Dez. 2026): zwei Mitspielende mit dir, drei dagegen
  const streetball = createStreetball({ scene, camera, steuerung, input, root, audio, holeFigur: holeSpielFigur, netz: () => korbSpiel.wackeln(0), vib });
  // Darts im Pausenraum (Dez. 2026)
  const darts = createDarts({ scene, camera, steuerung, input, root, audio, holeFigur: holeSpielFigur, vib });
  async function dartsSpiel(pa) {
    if (fahrt) absteigen(); ui.hinweis(null);
    const g = pa || { id: 'dario', name: 'Dario' };
    return darts.spiel({ gegnerId: g.id, gegnerName: g.name, staerke: (MITSPIELER[g.id] || {}).staerke || 1, leicht: !!ui.leicht, zuZweit: !!g.zuZweit, ab: g.ab || 301, namen: g.namen });
  }
  // Basketball 5 gegen 5 in der Hall des sports (10.12.2026): dein Team in Blau (vier aus den Mitspielenden), Gäste in Rot
  // Spielnote 1–10 für den Spielbericht: Grundwert + eigene Werte + Sieg + Abstand (gedeckelt)
  const spielNote = (plus, sieg, abstand) => Math.round(Math.max(3.5, Math.min(10, 5.6 + plus + (sieg ? 0.6 : 0) + Math.max(-0.8, Math.min(0.8, abstand)))) * 10) / 10;
  const bericht = (o) => { const note = spielNote(o.plus, o.sieg, o.abstand); ui.spielbericht({ ...o, note, mvp: note >= 8 }); };
  const b5Figuren = {};
  async function holeB5Figur(t, team, i) {
    const k = 'b5-' + team + '-' + (team === 0 ? t.id : i);
    if (!b5Figuren[k]) {
      const d = team === 0 && MITSPIELER[t.id] ? MITSPIELER[t.id] : TRIKOT_LEUTE[(i * 3 + 1) % TRIKOT_LEUTE.length];
      b5Figuren[k] = await ladePerson(veil, { ...d, kopf: undefined, oben: team === 0 ? '#1f5fae' : '#c0392b', unten: team === 0 ? '#1b2a44' : '#f4f4f0', schuhe: team === 0 ? '#ffffff' : '#2b2b2b' });
      b5Figuren[k].group.add(fussSchatten());
    }
    return b5Figuren[k];
  }
  const basket5 = createBasket5({ scene, camera, steuerung, input, root, audio, holeFigur: holeB5Figur, netz: (i) => korbSpiel.wackeln(i), vib });
  const B5_GAESTE = ['Luca', 'Sara', 'Tom', 'Nina', 'Elias', 'Lena', 'Noah', 'Emma', 'Paul', 'Lara'];
  async function basket5Spiel(o = {}) {
    if (fahrt) absteigen(); ui.hinweis(null);
    let laenge = o.viertel, staerke = o.staerke;
    if (!laenge) {
      const w = await ui.waehle(['Kurz: 4 × 1:30', 'Normal: 4 × 2:30', 'Lang: 4 × 4:00', 'Doch nicht'], 'Basketball 5 gegen 5 in der Halle. Wie lange?', { fest: true }); ui.dialogZu();
      if (w == null || w === 3) return null;
      laenge = [90, 150, 240][w];
      const g = await ui.waehle(['Locker', 'Normal', 'Stark'], 'Wie stark sind die Gäste?', { fest: true }); ui.dialogZu();
      if (g == null) return null;
      staerke = [0.85, 1, 1.18][g];
    }
    const alle = MITSPIELER_LISTE.slice().sort(() => Math.random() - 0.5);
    const team = alle.slice(0, 4).map((x) => ({ id: x.id, name: x.name, koennen: Math.min(1.25, (MITSPIELER[x.id] || {}).staerke || 1) }));
    const namen = B5_GAESTE.slice().sort(() => Math.random() - 0.5);
    const gegner = [0, 1, 2, 3, 4].map((i) => ({ id: 'gast' + i, name: namen[i], koennen: [1.1, 1.0, 1.05, 0.95, 1.0][i] }));
    const HALLE = (x, z) => x > 34 && x < 58 && z > -30 && z < -6;
    const platz = statisten.filter((x) => !x.weg && x.f.group.visible && HALLE(x.f.group.position.x, x.f.group.position.z));
    platz.forEach((x) => { x.f.group.visible = false; });
    let r = null;
    try { r = await basket5.spiel({ team, gegner, ichName: 'Du', viertel: laenge, staerke: staerke || 1, leicht: !!ui.leicht, auto: !!o.auto }); }
    finally { platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; }); }
    if (!r || !S) return r;
    if (!r.abbruch) {
      const M = S.merke; M.basket5 = (M.basket5 || 0) + 1; if (r.sieg) M.basket5Siege = (M.basket5Siege || 0) + 1;
      schwer('basket5', !o.auto && staerke >= 1.18 && laenge >= 90 && r.wir - r.die >= 10); const altP = M.basket5Punkte || 0; M.basket5Punkte = Math.max(altP, r.pkt || 0); sichern();
      if (!o.auto) bericht({ titel: 'Basketball 5 gegen 5', sieg: r.sieg, remis: r.wir === r.die, links: 'Annexe', rechts: 'Gäste', a: r.wir, b: r.die,
        plus: (r.pkt || 0) * 0.09 + (r.reb || 0) * 0.12 + (r.ass || 0) * 0.18 + (r.wuerfe ? ((r.treffer || 0) / r.wuerfe - 0.45) * 2 : 0), abstand: (r.wir - r.die) * 0.05,
        rekord: (r.pkt || 0) > altP && altP > 0 ? 'Neuer Punkte-Rekord!' : '', werte: [['Punkte', r.pkt || 0], ['Rebounds', r.reb || 0], ['Vorlagen', r.ass || 0], ['Treffer', (r.treffer || 0) + '/' + (r.wuerfe || 0)]] });
      else ui.toast('<b>🏀 Annexe ' + r.wir + ':' + r.die + ' Gäste' + (r.sieg ? ' – gewonnen!' : '') + '</b><span>Deine Punkte: ' + r.pkt + ' · Rebounds: ' + r.reb + ' · Vorlagen: ' + r.ass + ' · Würfe: ' + r.treffer + '/' + r.wuerfe + '</span>', r.sieg ? 'ly-t-ent' : '');
    }
    return r;
  }
  async function streetballSpiel() {
    if (fahrt) absteigen(); ui.hinweis(null);
    const alle = MITSPIELER_LISTE.slice().sort(() => Math.random() - 0.5), mit = (x) => ({ id: x.id, name: x.name, staerke: (MITSPIELER[x.id] || {}).staerke || 1 });
    const team = alle.slice(0, 2).map(mit), gegner = alle.slice(2, 5).map(mit);
    const FELD = (x, z) => x > 20.5 && x < 37.5 && z > 6.5 && z < 21;
    const platz = statisten.filter((x) => !x.weg && x.f.group.visible && FELD(x.f.group.position.x, x.f.group.position.z));
    platz.forEach((x) => { x.f.group.visible = false; });
    let r = null;
    try { r = await streetball.spiel({ team, gegner, ichName: 'Du', staerke: 1, leicht: !!ui.leicht }); }
    finally { platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; }); }
    if (!r) return;
    const M = S.merke; M.streetball = (M.streetball || 0) + 1; if (r.sieg) M.streetballSiege = (M.streetballSiege || 0) + 1;
    const altP = M.streetballPunkte || 0; M.streetballPunkte = Math.max(altP, r.punkte || 0); sichern();
    if (r.wir || r.die) { bericht({ titel: 'Streetball 3 gegen 3', sieg: r.sieg, remis: r.wir === r.die, links: 'Blau', rechts: 'Rot', a: r.wir, b: r.die,
      plus: (r.punkte || 0) * 0.12 + (r.assists || 0) * 0.2 + (r.steals || 0) * 0.25 + (r.gruen || 0) * 0.15, abstand: (r.wir - r.die) * 0.1,
      rekord: (r.punkte || 0) > altP && altP > 0 ? 'Neuer Punkte-Rekord!' : '', werte: [['Punkte', r.punkte || 0], ['Vorlagen', r.assists || 0], ['Ballgewinne', r.steals || 0]].concat(r.gruen ? [['Grüne Würfe', r.gruen]] : []) }); return; }
    ui.toast('<b>🏀 Streetball ' + r.wir + ':' + r.die + (r.sieg ? ' – gewonnen!' : '') + '</b><span>Deine Punkte: ' + r.punkte + ' · Vorlagen: ' + r.assists + ' · Ballgewinne: ' + r.steals + (r.gruen ? ' · grüne Würfe: ' + r.gruen : '') + '</span>', r.sieg ? 'ly-t-ent' : '');
  }
  const tt3d = createTischtennis({ scene, camera, steuerung, root, audio, rr, vib,
    holeGegner: async (id) => holeSpielFigur(id) });
  // Volleyball in der Hall des sports: Ballwechsel mit der besten Freundin / dem besten Freund (dieselben Spielfiguren wie beim Tischtennis)
  // Kundschaft der Boulangerie: acht verschiedene Leute (Tonlage der Stimme in laden.js nach derselben Nummer)
  const KUNDEN = [
    { modell: 'menschen', stil: 'Casual', haut: '#e8bf9a', haar: '#5b3620', oben: '#2f6fb0', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.74 }, { modell: 'menschen', stil: 'Beach', haut: '#8d5b3c', haar: '#20150f', oben: '#e0a02c', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.78, frisur: 'locken' },
    { modell: 'frauen', stil: 'Casual', haut: '#f6d7bf', haar: '#c9482c', oben: '#3f8f6b', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.65 }, { modell: 'frauen', stil: 'Adventurer', haut: '#c98f63', haar: '#241a14', oben: '#b8455f', unten: '#3a3f4b', schuhe: '#6b4e3a', hoehe: 1.62 },
    { modell: 'menschen', stil: 'Casual2', haut: '#f3cfb1', haar: '#c9cdd4', oben: '#6a5a8c', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.72, brille: '#2b2b33' }, { modell: 'menschen', stil: 'Casual', haut: '#6e4430', haar: '#17110d', oben: '#d9642a', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.8 },
    { modell: 'frauen', stil: 'Punk', haut: '#eec19b', haar: '#2d2622', oben: '#2a7f8f', unten: '#2b2b33', schuhe: '#2b2b2b', hoehe: 1.66 }, { modell: 'frauen', stil: 'Casual', haut: '#f5d3b5', haar: '#e2b65a', oben: '#44577d', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.68, brille: '#7a4a2a' },
    { modell: 'frauen', stil: 'Casual', haut: '#eec5a2', haar: '#3b261a', oben: '#fdf8ee', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.7 },
    { modell: 'menschen', stil: 'Casual2', haut: '#c98f63', haar: '#2a2019', oben: '#f7fbff', unten: '#3a4658', schuhe: '#f2f2f2', hoehe: 1.76, brille: '#2b2b33' }, { modell: 'menschen', stil: 'Casual', haut: '#f0c9a8', haar: '#7a7f88', oben: '#2f6f8f', unten: '#26303f', schuhe: '#20242c', hoehe: 1.76 }], kundenDa = {};
  // Team in Arbeitskleidung (beruf.js): dieselben Leute wie die Kundschaft, andere Kleidung
  const teamDa = {}, holeTeam = async (i, kleid = null) => { const a = i + JSON.stringify(kleid); return teamDa[a] = teamDa[a] || await ladePerson(veil, { ...KUNDEN[i], ...(kleid || {}) }); };
  const holeKunde = async (i) => { const f = kundenDa[i] = kundenDa[i] || await ladePerson(veil, mitWinter({ ...KUNDEN[i] })); if (f.saison) f.saison(winterAn && i < 8); return f; };
  async function holeSpielFigur(id) { const k = MITSPIELER[id] ? id : 'ben'; if (!ttFiguren[k]) { ttFiguren[k] = await ladePerson(veil, mitWinter({ ...MITSPIELER[k] })); ttFiguren[k].group.add(fussSchatten()); } if (ttFiguren[k].saison) ttFiguren[k].saison(winterAn); return ttFiguren[k]; }
  // Auf der Piste: lange Ärmel und Hosen, Mütze und Schal (gleiche Person, eigene Figur)
  async function holePistenFigur(id) {
    const k = MITSPIELER[id] ? id : 'ben', m = MITSPIELER[k], s = 'piste-' + k; if (ttFiguren[s]) return ttFiguren[s];
    const f = ttFiguren[s] = await ladePerson(veil, mitWinter({ ...m, kopf: m.stil === 'Punk' ? null : 'muetze', kopfFarbe: m.unten === '#4f88c8' ? '#1f3a6b' : m.unten, hals: 'schal', halsFarbe: m.oben })); f.group.add(fussSchatten()); if (f.saison) f.saison(true); if (f.handschuhe) f.handschuhe(true); return f;
  }
  const volley = createVolleyball({ scene, steuerung, input, ui, ton: (a) => (a === 'klack' ? geraeusch('baggern') : ton(a)), vib, holeFigur: holeSpielFigur });
  // Volleyball 4 gegen 4 (10.12.2026): Annahme, Zuspiel, Angriff, Block – allein, zu zweit gegeneinander oder zusammen
  const volley4 = createVolley4({ scene, camera, steuerung, input, root, audio, holeFigur: holeB5Figur, vib });
  // Abfahrts-Wettkampf (Dez. 2026): Skate-Downhill und – freischaltbar – Snowboard auf der Gipfel-Piste (rennen.js)
  const rennen = createRennen({ scene, camera, steuerung, root, audio, vib, leicht: q.name === 'low', holeFigur: (m, art) => (art === 'snow' ? holePistenFigur(m.id) : holeSpielFigur(m.id)) });
  const PREIS_SNOW = 60;
  // Brett-Designs: was man tun muss, um sie freizuschalten (Medaillen, Siege, FLOW, Tages-Challenges) – nie mit Jetons
  const rennM = () => (S && S.merke) || {};
  const DESIGN_REGEL = {
    klassik: ['', () => true],
    flammen: ['Bronze im Trick-Lauf', (M) => Math.max(M.skateCupMedaille || 0, M.snowCupMedaille || 0) >= 1],
    galaxie: ['Silber im Trick-Lauf', (M) => Math.max(M.skateCupMedaille || 0, M.snowCupMedaille || 0) >= 2],
    gold: ['Gold im Trick-Lauf', (M) => Math.max(M.skateCupMedaille || 0, M.snowCupMedaille || 0) >= 3],
    neon: ['3 Rennen gewonnen', (M) => (M.skateCupSiege || 0) + (M.snowCupSiege || 0) >= 3],
    tarn: ['10 Läufe gefahren', (M) => (M.skateCupLaeufe || 0) + (M.snowCupLaeufe || 0) >= 10],
    regenbogen: ['5-mal FLOW erreicht', (M) => (M.rennFlows || 0) >= 5],
    zebra: ['3 Tages-Challenges geschafft', (M) => (M.rennChallenges || 0) + (M.sportChallenges || 0) >= 3],
    lava: ['7 Tages-Challenges geschafft', (M) => (M.rennChallenges || 0) + (M.sportChallenges || 0) >= 7],
    sterne: ['Alle 5 Sterne einer Strecke gefunden', (M) => (M.skateCupSterne || []).length >= 5 || (M.snowCupSterne || []).length >= 5],
  };
  const designFrei = (id) => { const R = DESIGN_REGEL[id]; try { return !!R && R[1](rennM()); } catch (e) { return false; } };
  const designName = (id) => (rennen.DESIGNS.find((d) => d.id === id) || rennen.DESIGNS[0]).name;
  async function designWahl() {
    for (;;) {
      const M = rennM(), akt = M.rennDesign || 'klassik', L = rennen.DESIGNS;
      const w = await ui.waehle(L.map((d) => (designFrei(d.id) ? (d.id === akt ? '✅ ' : '🎨 ') + d.name : '🔒 ' + d.name + ' – ' + DESIGN_REGEL[d.id][0])).concat(['Zurück']), 'Dein Brett-Design (gilt für Skate und Snowboard)', { fest: true }); ui.dialogZu();
      if (w == null || w >= L.length) return;
      const d = L[w];
      if (!designFrei(d.id)) { ui.toast('<b>🔒 ' + d.name + '</b><span>' + DESIGN_REGEL[d.id][0] + '</span>'); continue; }
      M.rennDesign = d.id; sichern(); ui.toastLeise('<b>🎨 ' + d.name + '</b><span>Dein neues Brett.</span>'); return;
    }
  }
  // Tages-Challenge: jeden Tag eine andere Aufgabe (gleich für alle), Belohnung: Serie und Designs
  const CHALLENGES = [
    ['Lande einen 720er oder mehr', (r) => r.st.maxSpin >= 720],
    ['Erreiche den FLOW-Modus', (r) => r.st.flows >= 1],
    ['Grinde 2 Geländer in einem Lauf', (r) => r.st.grinds >= 2],
    ['Gewinne ein Rennen', (r) => r.modus === 'rennen' && r.platz === 1],
    ['Fahre einen ganzen Lauf ohne Sturz', (r) => r.st.stuerze === 0],
    ['Schaffe 3 Flips in einem Lauf', (r) => r.st.flips >= 3],
    ['Lande 5 Tricks sauber', (r) => r.st.perfekt >= 5],
    ['Hol eine Medaille im Trick-Lauf', (r) => r.medaille >= 1],
  ];
  const tagSchluessel = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const heuteChallenge = () => { const t = tagSchluessel(); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return CHALLENGES[h % CHALLENGES.length]; };
  // Erfundene Bestwerte der Mitspielenden für die Klassen-Bestenliste (fest je Name, also lernbar)
  function rivalen(art) {
    const hash = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 131 + t.charCodeAt(i)) >>> 0; return h; };
    return MITSPIELER_LISTE.slice(0, 9).map((x) => { const h = hash(x.name + art), u = (h % 1000) / 1000, v = ((h >>> 10) % 1000) / 1000;
      return art === 'snow' ? { name: x.name, zeit: 44.2 + u * 9, punkte: Math.round((7000 + v * 34000) / 10) * 10 } : { name: x.name, zeit: 49.6 + u * 12, punkte: Math.round((2500 + v * 10500) / 10) * 10 }; });
  }
  // Die Rennstrecken haben keine Laternen: abends und nachts fährt man im letzten Sonnenlicht (der Skate-Cup immer), danach ist es wieder wie vorher
  async function rennenBeiLicht(o) { const piste = o.art === 'snow'; if (piste && spieler && spieler.saison) { spieler.saison(true); spieler.handschuhe(true); } const a = abend.art, dunkel = a === 'abend' || a === 'nacht' || (o.art === 'skate' && a !== 'gold'); if (dunkel) abend.setze('gold', true); try { return await rennen.spiel(o); } finally { if (dunkel) abend.setze(a, true); if (piste && spieler && spieler.handschuhe) spieler.handschuhe(false); if (piste && spieler && spieler.saison) spieler.saison(winterAn); } }
  async function rennenSpiel(art, modus) {
    if (fahrt) absteigen(); ui.hinweis(null);
    while (!modus) {
      const M = rennM(), ch = heuteChallenge(), erledigt = M.rennChallengeTag === tagSchluessel();
      const w = await ui.waehle([art === 'snow' ? '🏂 Rennen gegen drei' : '🛹 Downhill-Rennen gegen drei', art === 'snow' ? '🏂 Trick-Lauf (Punkte, Medaillen)' : '🛹 Trick-Lauf (Punkte, Medaillen)', '👥 Zu zweit: Trick-Duell', '👥 Zu zweit: Zeit-Duell', '🎨 Brett: ' + designName(M.rennDesign || 'klassik'), 'Doch nicht'],
        (art === 'snow' ? 'Gipfel-Piste: Rennen oder Tricks?' : 'Downhill-Cup: Rennen oder Tricks?') + ' · Tages-Challenge: ' + ch[0] + (erledigt ? ' ✅' : '') + ' · ⭐ ' + (M[(art === 'snow' ? 'snowCup' : 'skateCup') + 'Sterne'] || []).length + '/5', { fest: true }); ui.dialogZu();
      if (w == null || w === 5) return null;
      if (w === 4) { await designWahl(); continue; }
      modus = ['rennen', 'trick', 'duellTrick', 'duellZeit'][w];
    }
    if (modus === 'duellTrick' || modus === 'duellZeit') return rennenDuell(art, modus === 'duellZeit');
    const alle = MITSPIELER_LISTE.slice().sort(() => Math.random() - 0.5);
    const gegner = alle.slice(0, 3).map((x) => ({ id: x.id, name: x.name, koennen: Math.min(1.12, Math.max(0.92, (MITSPIELER[x.id] || {}).staerke || 1)) }));
    let r = null;
    const kk = art === 'snow' ? 'snowCup' : 'skateCup', MM = rennM();
    const leicht = !!ui.leicht || (modus === 'rennen' && (MM[kk + 'Rennen'] || 0) - (MM[kk + 'Siege'] || 0) >= 3);
    const vorher = rennen.DESIGNS.filter((d) => designFrei(d.id)).map((d) => d.id);
    try { r = await rennenBeiLicht({ art, modus, gegner, ichName: 'Du', leicht, design: designFrei(MM.rennDesign || 'klassik') ? (MM.rennDesign || 'klassik') : 'klassik', rivalen: rivalen(art), geist: modus === 'trick' ? MM[kk + 'Geist'] || null : null, sterneSchon: (MM[kk + 'Sterne'] || []).slice(), tipps: ((MM.skateCupLaeufe || 0) + (MM.snowCupLaeufe || 0)) < 3 }); } catch (e) { console.error(e); }
    if (r && r.sterne && r.sterne.length && S) {   // versteckte Sterne: zählen auch bei abgebrochenem Lauf
      const st = MM[kk + 'Sterne'] = Array.from(new Set((MM[kk + 'Sterne'] || []).concat(r.sterne))).sort(); sichern();
      setTimeout(() => { ton('melodie2'); ui.toast('<b>⭐ ' + st.length + ' von 5 Sternen</b><span>' + (st.length >= 5 ? (art === 'snow' ? 'Gipfel-Piste' : 'Downhill-Cup') + ': alle gefunden! Neues Brett-Design „Sternenstaub“.' : 'Die anderen sind gut versteckt – über Schanzen, auf Geländern, am Rand …') + '</span>', 'ly-t-ent'); }, 3800);
    }
    if (!r || r.abbruch || !S) return r;
    const M = S.merke, k = kk;
    M[k + 'Laeufe'] = (M[k + 'Laeufe'] || 0) + 1;
    if (r.st) M.rennFlows = (M.rennFlows || 0) + (r.st.flows || 0);
    const altTrick = M[k + 'Tricks'] || 0; if (r.punkte > altTrick) M[k + 'Tricks'] = r.punkte;
    if (modus === 'trick' && r.spur && r.spur.length > 10 && r.punkte >= altTrick) M[k + 'Geist'] = r.spur;
    const sy = art === 'snow' ? '🏂' : '🛹';
    if (modus === 'rennen') {
      M[k + 'Rennen'] = (M[k + 'Rennen'] || 0) + 1;
      if (r.platz === 1) M[k + 'Siege'] = (M[k + 'Siege'] || 0) + 1;
      const alt = M[k + 'Bestzeit'] || 0, neu = !alt || r.zeit < alt; if (neu) M[k + 'Bestzeit'] = Math.round(r.zeit * 10) / 10;
      ui.toast('<b>' + sy + ' Platz ' + r.platz + ' von ' + r.von + '</b><span>Zeit ' + r.zeit.toFixed(1) + ' s' + (neu ? ' – Bestzeit!' : ' · Bestzeit ' + M[k + 'Bestzeit'] + ' s') + ' · ' + r.punkte + ' Trickpunkte</span>', r.platz === 1 ? 'ly-t-ent' : '');
    } else {
      M[k + 'Medaille'] = Math.max(M[k + 'Medaille'] || 0, r.medaille || 0);
      ui.toast('<b>' + sy + ' ' + r.punkte + ' Trickpunkte</b><span>' + ['Keine Medaille – noch mal!', 'Bronze!', 'Silber!', 'Gold!'][r.medaille || 0] + (r.punkte > altTrick ? ' Neuer Rekord!' : ' Rekord: ' + M[k + 'Tricks']) + '</span>', r.medaille >= 2 ? 'ly-t-ent' : '');
    }
    // Tages-Challenge
    const ch = heuteChallenge(), tag = tagSchluessel();
    if (M.rennChallengeTag !== tag && r.st) { let ok = false; try { ok = ch[1](r); } catch (e) { ok = false; }
      if (ok) { M.rennChallengeTag = tag; M.rennChallenges = (M.rennChallenges || 0) + 1; setTimeout(() => { ton('melodie2'); ui.toast('<b>🎯 Tages-Challenge geschafft!</b><span>' + ch[0] + ' · schon ' + M.rennChallenges + ' geschafft</span>', 'ly-t-ent'); }, 2600); } }
    // neue Designs?
    const neuFrei = rennen.DESIGNS.filter((d) => designFrei(d.id) && !vorher.includes(d.id));
    if (neuFrei.length) setTimeout(() => { vib([20, 40, 20]); ui.toast('<b>🎨 Neues Brett-Design: ' + neuFrei.map((d) => d.name).join(', ') + '</b><span>Im Menü unter „Brett“ auswählen.</span>', 'ly-t-ent'); }, 5200);
    sichern();
    return r;
  }
  // Zu zweit am selben iPad: Blau fährt, dann Rot – mehr Trickpunkte (oder schnellere Zeit) gewinnt
  async function rennenDuell(art, aufZeit) {
    const N = ['Blau', 'Rot'], FB = ['#4f8fe0', '#e05555'], erg = [null, null];
    const name = art === 'snow' ? 'Gipfel-Piste' : 'Downhill-Cup', sy = art === 'snow' ? '🏂' : '🛹';
    for (;;) {
      for (let k = 0; k < 2; k++) {
        if (k === 1) {
          const v = erg[0];
          const w = await ui.waehle(['▶ Rot fährt los', 'Abbrechen'], 'Gib das iPad an Rot weiter. ' + (aufZeit ? 'Blau braucht ' + v.zeit.toFixed(1) + ' s – schneller sein!' : 'Blau hat ' + v.punkte + ' Trickpunkte – schlag das!'), { fest: true }); ui.dialogZu();
          if (w !== 0) return null;
        }
        const titel = N[k] + ' ist dran · ' + (aufZeit ? 'Zeit-Duell' : 'Trick-Duell');
        let r = null;
        try { r = await rennenBeiLicht({ art, modus: 'trick', ichName: N[k], titel, brettFarbe: FB[k] }); } catch (e) { console.error(e); }
        if (!r || r.abbruch || !S) return r;
        erg[k] = r;
      }
      const [a, b] = erg, wert = (x) => aufZeit ? x.zeit.toFixed(1) + ' s' : x.punkte + ' P';
      const sieger = aufZeit ? (a.zeit < b.zeit ? 0 : b.zeit < a.zeit ? 1 : -1) : (a.punkte > b.punkte ? 0 : b.punkte > a.punkte ? 1 : -1);
      const text = sy + ' ' + name + ' · Blau ' + wert(a) + ' – Rot ' + wert(b) + '. ' + (sieger < 0 ? 'Unentschieden!' : N[sieger] + ' gewinnt!');
      ui.toast('<b>' + (sieger < 0 ? '🤝 Unentschieden' : '🏆 ' + N[sieger] + ' gewinnt') + '</b><span>Blau ' + wert(a) + ' · Rot ' + wert(b) + '</span>', 'ly-t-ent');
      const M = S.merke, kk = art === 'snow' ? 'snowCup' : 'skateCup'; M[kk + 'Duelle'] = (M[kk + 'Duelle'] || 0) + 1; sichern();
      const w = await ui.waehle(['🔁 Revanche', 'Fertig'], text, { fest: true }); ui.dialogZu();
      if (w !== 0) return { duell: true, sieger, blau: a, rot: b };
    }
  }
  async function skateWahl() {
    if (fahrt) absteigen(); ui.hinweis(null);
    const w = await ui.waehle(['🛹 Downhill-Cup: Rennen, Tricks, Duell', 'Frei in der Skate-Ecke (90 Sekunden)', 'Doch nicht'], 'Skaten: Wettkampf oder frei?', { fest: true }); ui.dialogZu();
    if (w == null || w === 2) return null;
    if (w === 1) return skaten();
    await rennenSpiel('skate'); return null;
  }
  async function snowSpiel() {
    if (!S) return null;
    if (!S.merke.snowFrei) {
      if ((S.jetons || 0) < PREIS_SNOW) { ui.toast('<b>🔒 Snowboard: Gipfel-Piste</b><span>Kostet ' + PREIS_SNOW + ' Jetons, du hast ' + (S.jetons || 0) + '. Jetons gibt es fürs Lernen und für „Fürs echte Leben“.</span>'); return null; }
      const j = await ui.waehle(['Freischalten für ' + PREIS_SNOW + ' Jetons', 'Noch nicht'], 'Die Gipfel-Piste freischalten? Schanzen, Steilkurven, Big Air – danach gehört sie dir.', { fest: true }); ui.dialogZu();
      if (j !== 0) return null;
      S.jetons -= PREIS_SNOW; S.merke.snowFrei = true; sichern(); ton('melodie2'); ui.toast('<b>🏂 Freigeschaltet!</b><span>Die Gipfel-Piste gehört jetzt dir.</span>', 'ly-t-ent');
    }
    return rennenSpiel('snow');
  }
  async function volleySpiel(o = {}) {
    if (fahrt) absteigen(); ui.hinweis(null);
    let modus = o.modus;
    if (!modus) {
      const w = await ui.waehle(['🏐 4 gegen 4 gegen Rot', '👥 Zu zweit gegeneinander', '👥 Zu zweit zusammen gegen Rot', 'Locker einspielen (Ballwechsel)', 'Doch nicht'], 'Volleyball in der Halle. Wie spielt ihr?', { fest: true }); ui.dialogZu();
      if (w == null || w === 4) return null;
      if (w === 3) return volley.spiel(o);
      modus = ['allein', 'gegeneinander', 'zusammen'][w];
    }
    const alle = MITSPIELER_LISTE.slice().sort(() => Math.random() - 0.5);
    const team = alle.slice(0, 3).map((x) => ({ id: x.id, name: x.name, koennen: Math.min(1.2, (MITSPIELER[x.id] || {}).staerke || 1) }));
    const namen = B5_GAESTE.slice().sort(() => Math.random() - 0.5);
    const gegner = [0, 1, 2, 3].map((i) => ({ id: 'gast' + i, name: namen[i], koennen: [1.05, 1.0, 1.0, 0.95][i] }));
    const HALLE = (x, z) => x > 34 && x < 58 && z > -30 && z < -6;
    const platz = statisten.filter((x) => !x.weg && x.f.group.visible && HALLE(x.f.group.position.x, x.f.group.position.z));
    platz.forEach((x) => { x.f.group.visible = false; });
    let r = null;
    try { r = await volley4.spiel({ team, gegner, ichName: modus === 'allein' ? 'Du' : (S.name || 'Du'), modus, bis: o.bis || 15, leicht: !!ui.leicht }); }
    finally { platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; }); }
    if (!r || !S) return r;
    const M = S.merke; M.volleySpiele = (M.volleySpiele || 0) + 1;
    const neu = r.best > (M.volleyRekord || 0); if (neu) M.volleyRekord = r.best;
    if (r.modus === 'gegeneinander') {
      if (r.wir || r.die) { M.volleyZuZweit = (M.volleyZuZweit || 0) + 1; ui.toast('<b>🏐 Zu zweit · Blau ' + r.wir + ' : ' + r.die + ' Rot</b><span>' + (r.wir > r.die ? 'Blau gewinnt.' : 'Rot gewinnt.') + ' Revanche?</span>', 'ly-t-ent'); }
    } else if (r.wir || r.die) {
      M.volleyMatches = (M.volleyMatches || 0) + 1; if (r.sieg) M.volleySiege = (M.volleySiege || 0) + 1; schwer('volley', r.modus === 'allein' && r.sieg && r.wir >= 15 && r.die <= 7);
      bericht({ titel: 'Volleyball', sieg: r.sieg, remis: false, links: 'Blau', rechts: 'Rot', a: r.wir, b: r.die,
        plus: (r.angriffPunkte || 0) * 0.35 + (r.blocks || 0) * 0.45 + (r.asse || 0) * 0.45 + (r.perfekt || 0) * 0.015, abstand: (r.wir - r.die) * 0.1,
        rekord: neu ? 'Längster Ballwechsel: ' + r.best : '', werte: [['Angriffspunkte', r.angriffPunkte || 0], ['Blocks', r.blocks || 0], ['Asse', r.asse || 0], ['Längster Ballwechsel', r.best || 0]] });
    }
    sichern();
    return r;
  }
  // Elfmeterschießen auf dem Stade: fünf Schüsse, die beste Freundin / der beste Freund steht im Tor
  // Schneeballschlacht im Hof (freischaltbar mit Jetons, 10.12.2026)
  const schneeball = createSchneeball({ scene, camera, steuerung, input, root, veil, ton, vib, holeFigur: async (t, team, i) => {
    const k = 'sn-' + team + '-' + t.id; if (!b5Figuren[k]) { b5Figuren[k] = await ladePerson(veil, { ...mitWinter({ ...MITSPIELER[t.id] }), oben: team ? '#c0392b' : '#1f6fc4' }); b5Figuren[k].group.add(fussSchatten()); if (b5Figuren[k].handschuhe && k.startsWith('sn-')) b5Figuren[k].handschuhe(true); if (b5Figuren[k].saison) b5Figuren[k].saison(true); } return b5Figuren[k]; } });
  async function schneeSpiel() {
    if (fahrt) absteigen(); ui.hinweis(null);
    const alle = MITSPIELER_LISTE.slice().sort(() => Math.random() - 0.5).map((x) => ({ id: x.id, name: x.name })), FELD = (p) => p.x > 16 && p.x < 42 && p.z > 4 && p.z < 32;
    const platz = statisten.filter((x) => !x.weg && x.f.group.visible && FELD(x.f.group.position)); platz.forEach((x) => { x.f.group.visible = false; });
    if (spieler && spieler.saison) { spieler.saison(true); spieler.handschuhe(true); } let r = null; try { r = await schneeball.spiel({ team: alle.slice(0, 2), gegner: alle.slice(2, 5), leicht: !!ui.leicht }); } finally { if (spieler && spieler.handschuhe) spieler.handschuhe(false); winterKleidung(winterAn); platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; }); }
    if (!r || !r.fertig) return r;
    const M = S.merke; M.schneeSpiele = (M.schneeSpiele || 0) + 1; const altR = M.schneeRekord || 0; M.schneeRekord = Math.max(altR, r.treffer); sichern();
    bericht({ titel: 'Schneeballschlacht 3 gegen 3', sieg: r.sieg, remis: r.wir === r.die, links: 'Blau', rechts: 'Rot', a: r.wir, b: r.die, plus: r.treffer * 0.16 - r.getroffen * 0.08 + r.best * 0.12, abstand: (r.wir - r.die) * 0.06,
      rekord: r.treffer > altR && altR > 0 ? 'Neuer Treffer-Rekord!' : '', werte: [['Deine Treffer', r.treffer], ['Abbekommen', r.getroffen], ['Beste Serie', r.best]] });
    return r;
  }
  const ballrunde = createBallrunde({ scene, camera, steuerung, input, ui, vib, ton: (a) => (a === 'kick' ? geraeusch('ballschuss') : ton(a)), leute: () => (ballLeute.length === 3 ? ballLeute : (ballLeute = statisten.filter((x) => x.d.ballrunde))),
    tritt: () => geste('Kick_Right', 420), jubel: () => geste('Jubeln', 2200) });
  const elfmeter = createElfmeter({ scene, camera, steuerung, input, ui, ton: (a) => (a === 'klack' ? geraeusch('ballschuss') : ton(a)), vib, holeFigur: holeSpielFigur,
    versteckeBall: (weg) => { const b = scene.getObjectByName('fussball'); if (b) b.visible = !weg; }, onSchuss: () => geste('Elfmeter', 1100), onTor: () => geste('Jubeln', 2700) });
  // Bildschirm wach halten (Handy/Tablet), solange die Seite sichtbar ist – sonst geht beim Lesen das Licht aus
  let wach = null;
  const wachHalten = () => { try { if (document.visibilityState === 'visible' && navigator.wakeLock && !wach) navigator.wakeLock.request('screen').then((w) => { wach = w; w.addEventListener('release', () => { wach = null; }); }).catch(() => {}); } catch (e) { /* nicht unterstützt */ } };
  document.addEventListener('visibilitychange', wachHalten); document.addEventListener('pointerdown', wachHalten, { once: true });
  // Skate-Ecke (10.12.2026): Rampe und Half-Pipe sind befahrbar. Zonen vor den Kanten, Richtung = hinein.
  steuerung.kicker = [
    { x0: -44.0, x1: -39.0, z0: 8.75, z1: 10.3, dx: 0, dz: -1, wende: true },     // Half-Pipe (Süden): hoch und zurück
    { x0: -34.4, x1: -32.82, z0: 11.3, z1: 13.5, dx: 1, dz: 0, hoch: 0.86 },      // Rampe von Westen
    { x0: -30.38, x1: -28.9, z0: 11.3, z1: 13.5, dx: -1, dz: 0, hoch: 0.86 },     // Rampe von Osten
  ];
  function skateboard() {
    const aussen = new THREE.Group(), b = new THREE.Group(); b.position.y = 0.028; aussen.add(b);   // Räder stehen auf dem Boden, nicht darin
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const df = (S && S.deck) || '#d9693f';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.022, 0.23), mat(df)); deck.position.y = 0.085; b.add(deck);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.004, 0.215), mat('#2b2b33')); grip.position.y = 0.098; b.add(grip);
    for (const s of [-1, 1]) {
      const n = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.23), mat(df)); n.position.set(s * 0.37, 0.1, 0); n.rotation.z = s * 0.38; b.add(n);
      const ng = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.004, 0.215), mat('#2b2b33')); ng.position.set(s * 0.37, 0.112, 0); ng.rotation.z = s * 0.38; b.add(ng);
      const achse = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.2), mat('#b8c0ca')); achse.position.set(s * 0.21, 0.055, 0); b.add(achse);
      for (const q of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 12), mat('#f4f1ea')); r.rotation.x = Math.PI / 2; r.position.set(s * 0.21, 0.03, q * 0.115); b.add(r); }
    }
    // Länge längs x der Gruppe: nach der 90°-Drehung der Gruppe zeigt das Brett in Fahrtrichtung
    return aussen;
  }
  // Skate-Hilfe (Standard an; „Profi“ wird gemerkt): Tricks mit einem Knopf, weniger Stürze (steuerung.js)
  const skateHilfe = () => { try { return localStorage.getItem('lycee.skate.profi') !== '1'; } catch (e) { return true; } };
  ui.onSkateHilfe = () => {
    const b = steuerung.brett; if (!b) return;
    b.hilfe = !b.hilfe; try { localStorage.setItem('lycee.skate.profi', b.hilfe ? '0' : '1'); } catch (e) { /* privat */ }
    ui.skate({ hilfe: b.hilfe, trick: b.hilfe ? 'Hilfe an: Knopf 1–3 springt mit Trick, kaum Stürze' : 'Profi: selbst springen, Trick vor der Landung fertig' });
  };
  function skaten() {
    if (fahrt) absteigen();
    { const q = steuerung.pos; if (q.x < -44.8 || q.x > -28.8 || q.z < 4 || q.z > 18.2) { steuerung.teleport(-36.5, 5.4, 0); steuerung.kamera(0.016, true); weitsichtAlle(); } }   // immer in der Skate-Ecke starten
    return new Promise((ok) => {
      let m = null;
      const g = req.geo['skate/skateboard'];
      // Brett längs der Fahrtrichtung, Figur steht seitlich darauf (Gruppe ist um 90° gedreht, steuerung.js) und oben auf dem Brett
      const koerper = spieler && spieler.group.children[0], hoch = koerper ? koerper.position.y : 0;
      if (spieler) { m = skateboard(); spieler.group.add(m); }
      if (koerper) koerper.position.y = hoch + 0.128;
      let punkte = 0, rest = 90, fertig = false, draussen = 0, aussen = 0, combo = 0, letzteLandung = -9, uhr = 0, stuerze = 0, tricks = 0, besteKombo = 0, besterTrick = 0, funkT = 0;
      const rekord = (S.merke && S.merke.skateRekord) || 0;
      const ZIELE = [[20, 'Bronze'], [50, 'Silber'], [100, 'Gold']];
      const zielText = () => { const z = ZIELE.find(([p]) => punkte < p); return z ? 'Nächstes Ziel: ' + z[1] + ' (' + z[0] + ')' : '🥇 Gold geschafft!'; };
      const trickTaste = (e) => { const t = { Digit1: 'kickflip', Digit2: 'shove', Digit3: 'dreh' }[e.code]; if (t && steuerung.brett) { e.preventDefault(); e.stopPropagation(); steuerung.brett.trickWunsch = t; } };
      document.addEventListener('keydown', trickTaste, true);
      ui.onSkateTrick = (t) => { if (steuerung.brett) steuerung.brett.trickWunsch = t; };
      const ende = () => {
        if (fertig) return; fertig = true; skateTick = null;
        steuerung.brett = null; steuerung.tempo = 0; steuerung.pos.y = 0;
        if (m) spieler.group.remove(m);
        if (koerper) koerper.position.y = hoch;
        document.removeEventListener('keydown', trickTaste, true); ui.onSkateTrick = null;
        if (spieler) { spieler.fahren && spieler.fahren(null, true); spieler.group.rotation.set(0, steuerung.yaw, 0); spieler.lehnen && spieler.lehnen(0); }
        const medaille = ZIELE.filter(([p]) => punkte >= p).pop();
        if (medaille) { S.merke.skateMedaille = Math.max(S.merke.skateMedaille || 0, ZIELE.indexOf(medaille) + 1); }
        ui.skate(null); ui.ansage(''); input.release('jump');
        const altR = (S.merke && S.merke.skateRekord) || 0;
        if (rest > 80 && !punkte || imGespraech) { ok(punkte); return; }
        ui.ergebnis({ titel: 'Skate-Ecke', sterne: medaille ? ZIELE.indexOf(medaille) + 1 : 0, gross: punkte, einheit: punkte === 1 ? 'Punkt' : 'Punkte', rekord: punkte > altR && altR > 0, werte: [['Tricks', tricks], ['Beste Kombo', '×' + Math.max(1, besteKombo)], ['Bester Trick', '+' + besterTrick]] })
          .then((n) => { if (n) { if (punkte > altR) S.merke.skateRekord = punkte; skaten().then((p2) => ok(Math.max(p2 || 0, punkte))); } else ok(punkte); });
      };
      steuerung.brett = { y: 0, vy: 0, ueber: new Set(), start: 0, bereich: [-45.3, -28.3, 3.5, 18.7], mesh: m, hilfe: skateHilfe(), vmax: 6.8, antrieb: 1.8, lenk: 2.8, crash: 5.6,
        onKicker: (qp) => { ton('klack'); wucht.staub(steuerung.pos, 0.5); ui.skate({ trick: qp ? '🛹 Hoch die Pipe!' : '🚀 Air!' }); },
        // Kombo: Tricks kurz nacheinander (innerhalb 1,6 s) zählen mehr – ×2, ×3 …
        onTrick: (name, p) => { combo = uhr - letzteLandung < 1.6 ? Math.min(5, combo + 1) : 1; letzteLandung = uhr; const g = p * combo; punkte += g; tricks++; besteKombo = Math.max(besteKombo, combo); besterTrick = Math.max(besterTrick, g); ton('pling'); geraeusch('landung'); vib(p >= 3 ? 18 : 8);
          { const k = Math.min(1, 0.25 + g * 0.05); wucht.staub(steuerung.pos, k); if (g >= 8) { wucht.treffer(steuerung.pos, Math.min(0.75, k), { farbe: '#ffd166', n: 20, boden: true }); wucht.glanz(g >= 15 ? '#ff8fd8' : '#ffd166'); } }
          ui.skate({ punkte, combo, ziel: zielText(), trick: name + ' +' + g + (combo > 1 ? ' (×' + combo + ')' : ''), gross: '+' + g + (combo > 1 ? '  ×' + combo : ''), farbe: combo >= 4 ? '#ff8fd8' : combo >= 2 ? '#ffd166' : '#dff0ff' }); },
        onSturz: (grund) => { combo = 0; stuerze++; wucht.stoss(0.7); wucht.staub(steuerung.pos, 0.9); ton('klack'); vib([30, 40, 30]); ui.skate({ combo: 0, bal: null, trick: '💥 ' + grund }); },
        onGrind: (dt, bal) => { ui.skate({ bal }); funkT += dt; if (funkT > 0.03) { funkT = 0; wucht.funken({ x: steuerung.pos.x, y: steuerung.pos.y + 0.05, z: steuerung.pos.z }, 3, ['#ffd166', '#fff2c2', '#ff9d3d'], { tempo: 2.4, hoch: 1.6, groesse: 0.045, leben: 0.35 }); } },
        onWackel: (t) => { combo = 0; ton('klack'); vib(14); ui.skate({ combo: 0, bal: null, trick: t }); },
        onRaus: () => { draussen = performance.now(); } };
      ui.skate({ rest, punkte, weg: ende, hilfe: steuerung.brett.hilfe, ziel: zielText() + (rekord ? ' · Rekord ' + rekord : ''),
        trick: steuerung.brett.hilfe ? 'Tipp: 1, 2, 3 = Sprung mit Trick · auf Bank oder Mäuerchen landen = Grind' : 'Sprung halten = höher · in der Luft 1/2/3 = Trick' });
      skateTick = (dt) => {
        rest -= dt; uhr += dt;
        if (steuerung.brett && !steuerung.brett.grind) ui.skate({ bal: null });
        if (rest <= 0 || imGespraech) { ende(); return; }
        if (rest < 59.4 && input.state.action) { ende(); return; }   // E noch einmal = absteigen (nicht das Loslassen vom Start)
        // Rand der Skate-Ecke: nicht aussteigen, sondern in einem Bogen zurück zur Mitte lenken (24.12.2026; vorher endete die Runde)
        if (performance.now() - draussen < 150) { const q = steuerung.pos, z = Math.atan2(-36.8 - q.x, 11 - q.z); let d = z - steuerung.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); steuerung.yaw += d * Math.min(1, dt * 5); steuerung.tempo = Math.max(1.6, Math.min(steuerung.tempo, 4)); q.x = Math.max(-45.3, Math.min(-26.8, q.x)); q.z = Math.max(2.2, Math.min(20, q.z)); if (!aussen) ui.skate({ trick: '↩ Zurück zur Rampe!' }); aussen = 1; } else aussen = 0;
        ui.skate({ rest: Math.ceil(rest) });
      };
    });
  }
  // ---------- Freie Fahrt (Auftrag 20.11.: „Skaten drastisch verbessern, Trottinette schnell in den Straßen fahren“) ----------
  // R = Skateboard, T = Trottinette (oder Knopf 🛹): überall draußen, ohne Zeitlimit. Helm sitzt immer. Tacho in km/h, Bestwert.
  // Brett: Tricks wie in der Skate-Ecke (1–3, Leertaste), Punkte als „Style“. Trottinette: schneller, wendiger, B = Klingel.
  // Leute: Wer schnell auf jemanden zufährt, bremst automatisch – „Achtung, Leute!“. Drinnen, im Gespräch, in Szenen: absteigen.
  let fahrt = null;
  function trottinette() {
    const t = new THREE.Group(), mat = (c) => new THREE.MeshLambertMaterial({ color: c }), farbe = (S && (S.trotti || S.deck)) || '#2fb8a8';
    const teil = (geo, c, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); t.add(m); return m; };
    teil(new THREE.BoxGeometry(0.62, 0.035, 0.13), farbe, 0.03, 0.11, 0);                         // Trittbrett
    teil(new THREE.BoxGeometry(0.5, 0.006, 0.12), '#2b2b33', 0.05, 0.13, 0);                      // Griptape
    teil(new THREE.BoxGeometry(0.16, 0.02, 0.1), '#b8c0ca', 0.38, 0.17, 0, 0, -0.35);              // Hinterradbremse
    for (const x of [-0.36, 0.36]) { teil(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 16), '#2b2b33', x, 0.085, 0, Math.PI / 2); teil(new THREE.CylinderGeometry(0.036, 0.036, 0.046, 10), '#e9ecef', x, 0.085, 0, Math.PI / 2); }
    teil(new THREE.CylinderGeometry(0.019, 0.023, 0.86, 8), '#b8c0ca', -0.37, 0.52, 0, 0, -0.07);  // Lenkstange (vorn = −x)
    teil(new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8), '#b8c0ca', -0.4, 0.94, 0, Math.PI / 2); // Lenker
    for (const q of [-1, 1]) teil(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 8), '#2b2b33', -0.4, 0.94, q * 0.2, Math.PI / 2);
    teil(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 10), '#ffd166', -0.4, 0.97, 0.11);          // Klingel
    t.userData.griffe = [0.2, -0.2].map((q) => { const o = new THREE.Object3D(); o.position.set(-0.4, 0.94, q); t.add(o); return o; });   // links, rechts (Blick nach −x)
    return t;
  }
  // Helm: an den Kopfknochen, wie Frisuren (in Ruhelage ausgerichtet); immer beim Fahren
  function helmAuf(an) {
    if (!spieler) return;
    const alt = spieler.group.getObjectByName('fahr-helm'); if (alt) alt.parent.remove(alt);
    if (!an) return;
    let kb = null; spieler.group.traverse((o) => { if (!kb && o.isBone && /^head$/i.test(o.name)) kb = o; });
    if (!kb) return;
    const h = new THREE.Group(); h.name = 'fahr-helm';
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const schale = new THREE.Mesh(new THREE.SphereGeometry(0.166, 20, 12, 0, Math.PI * 2, 0, 1.5), mat(S.helm || '#e85d75')); schale.position.set(0, 0.1, -0.005); schale.scale.set(0.98, 1.02, 1.08); h.add(schale);
    const rand = new THREE.Mesh(new THREE.TorusGeometry(0.166, 0.008, 6, 24), mat('#2b2b33')); rand.rotation.x = Math.PI / 2; rand.position.set(0, 0.11, -0.005); rand.scale.set(0.98, 1.08, 1); h.add(rand);
    for (const sx of [-1, 0, 1]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.167, sx ? 0.009 : 0.013, 5, 16, sx ? 1.7 : 2.1), mat(sx ? '#2b2b33' : '#ffffff')); b.rotation.set(0, Math.PI / 2, 0); const g2 = new THREE.Group(); b.rotation.z = (Math.PI - (sx ? 1.7 : 2.1)) / 2; g2.add(b); g2.rotation.z = -sx * 0.5; g2.position.set(0, 0.1, -0.005); g2.scale.set(0.98, 1.02, 1.08); h.add(g2); }   // Streifen und Lüftungsschlitze folgen der Schale
    const schirm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.06), mat('#2b2b33')); schirm.position.set(0, 0.125, 0.185); schirm.rotation.x = 0.25; h.add(schirm);
    for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.012), mat('#2b2b33')); r.position.set(sx * 0.105, 0.02, 0.03); h.add(r); }
    spieler.group.updateMatrixWorld(true);
    const wq = new THREE.Quaternion(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), gs = new THREE.Vector3();
    spieler.group.getWorldQuaternion(wq); kb.getWorldQuaternion(bq); kb.getWorldScale(bs); spieler.group.getWorldScale(gs);
    h.quaternion.copy(bq.invert().multiply(wq)); h.scale.setScalar(0.95 * gs.x / (bs.x || 1));
    kb.add(h);
  }
  const drinnen = (x, z) => { const r = welt.raumBei(x, z); return !!(r && !/^bogen/.test(r.id)); };
  function aufsteigen(art) {
    if (fahrt) { const war = fahrt.art; absteigen(); if (art === war || art === 'aus') return; }
    if (art === 'aus') return;
    const p = steuerung.pos;
    if (!laeuft || !S || imGespraech || ui.ebeneArt() || !spieler || steuerung.sitzt || steuerung.brett || skateTick || foto || korbSpiel.aktiv() || streetball.aktiv() || basket5.aktiv() || volley4.aktiv() || fussball5.aktiv() || darts.aktiv() || schneeball.aktiv() || rennen.aktiv() || quizLauf()) return;
    if (drinnen(p.x, p.z)) { ui.toast('<b>Drinnen nicht</b><span>Brett und Trottinette gibt’s draußen.</span>'); return; }
    const koerper = spieler.group.children[0];
    helmAuf(true);
    const m = art === 'trotti' ? trottinette() : skateboard();
    spieler.group.add(m);
    fahrt = { art, m, koerper, hoch: koerper.position.y, rotY: koerper.rotation.y, uhr: 0, warn: -9, max: 0, style: 0, brett: null };
    koerper.position.y = fahrt.hoch + (art === 'trotti' ? 0.13 : 0.128);
    if (art === 'trotti') koerper.rotation.y = fahrt.rotY - Math.PI / 2;   // nach vorn schauen, Hände am Lenker
    const trotti = art === 'trotti';
    steuerung.brett = fahrt.brett = { y: 0, vy: 0, ueber: new Set(), start: 0, bereich: [-1e4, 1e4, -1e4, 1e4], mesh: trotti ? null : m, roller: trotti ? m : null,
      vmax: trotti ? 9.5 : 7.4, antrieb: trotti ? 1.5 : 1.6, lenk: trotti ? 2.7 : 2.7, crash: trotti ? 7.2 : 6.0, hilfe: !trotti && skateHilfe(),
      onTrick: (name, pt) => { if (trotti || !fahrt) return; fahrt.style += pt; geraeusch('landung'); ton('pling'); vib(pt >= 3 ? 18 : 8); ui.skate({ punkte: fahrt.style, trick: name + ' +' + pt }); },
      onSturz: (grund) => { ton('klack'); vib([30, 40, 30]); ui.skate({ trick: '💥 ' + grund + (trotti ? '' : ' – wieder drauf!') }); },
      onGrind: (dt, bal) => { ui.skate({ bal }); },
      onKicker: () => { ton('klack'); ui.skate({ trick: '🚀 Air!' }); },
      onWackel: (t) => { ton('klack'); ui.skate({ bal: null, trick: t }); },
      onRaus: () => {} };
    if (!trotti) ui.onSkateTrick = (t) => { if (steuerung.brett) steuerung.brett.trickWunsch = t; };
    ui.skate({ kopf: trotti ? '🛴 Trottinette' : '🛹 Freie Fahrt', tacho: 0, punkte: trotti ? null : 0, ohneTricks: trotti, weg: () => absteigen(), hilfe: trotti ? null : steuerung.brett.hilfe,
      ziel: trotti ? 'B = Klingel · T = absteigen' : '1–3 = Tricks · R = absteigen',
      trick: trotti ? 'Pfeil vor = Gas · zurück = bremsen · Leertaste = Hüpfer' : steuerung.brett.hilfe ? 'Tipp: 1, 2, 3 = Sprung mit Trick' : 'Sprung halten = höher · in der Luft 1/2/3 = Trick' });
    if (!S.merke.helmGesehen) { S.merke.helmGesehen = true; sichern(); ui.toast('<b>🪖 Helm auf</b><span>Klar. Auch für kurze Strecken.</span>'); }
  }
  function absteigen(grund) {
    const f = fahrt; if (!f) return; fahrt = null;
    if (steuerung.brett === f.brett) { steuerung.brett = null; steuerung.tempo = 0; steuerung.pos.y = 0; input.release('jump'); ui.skate(null); ui.onSkateTrick = null; }
    if (f.m && f.m.parent) f.m.parent.remove(f.m);
    if (spieler && spieler.fahren) spieler.fahren(null, true);
    f.koerper.position.y = f.hoch; f.koerper.rotation.y = f.rotY;
    helmAuf(false);
    if (spieler) { spieler.group.rotation.set(0, steuerung.yaw, 0); if (spieler.lehnen) spieler.lehnen(0); }
    if (f.max > (S.merke.fahrMax || 0)) S.merke.fahrMax = f.max;
    S.merke.gefahren = (S.merke.gefahren || 0) + 1; sichern();
    if (grund === 'drinnen') ui.toast('<b>Abgestiegen</b><span>Drinnen wird nicht gefahren.</span>');
    else if (f.max >= 8 && !grund) ui.toast('<b>' + (f.art === 'trotti' ? '🛴' : '🛹') + ' Spitze ' + f.max + ' km/h</b><span>' + (f.style ? 'Style ' + f.style + ' · ' : '') + 'Bestwert ' + S.merke.fahrMax + ' km/h</span>');
  }
  ui.onFahrt = (art) => { if (art === null) art = !fahrt ? 'brett' : fahrt.art === 'brett' ? 'trotti' : 'aus'; aufsteigen(art); };
  ui.onKlingel = () => { if (!fahrt || fahrt.art !== 'trotti') return; try { audio.play('fahrradklingel'); } catch (e) { /* kein Ton */ }
    const p = steuerung.pos; for (const x of statisten) { const q = x.f.group.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 9 && x.f.group.visible) x.f.spiele('Wave', { einmal: true }); } };
  try {
    let klingelPuffer = null, klingelLaedt = false;
    audio.register('fahrradklingel', (ctx, bus) => {
      if (klingelPuffer) { const q = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.55; q.buffer = klingelPuffer; q.connect(g); g.connect(bus); q.start(); return; }
      if (!klingelLaedt) { klingelLaedt = true; try { ctx.decodeAudioData(klingelWav.buffer.slice(klingelWav.byteOffset, klingelWav.byteOffset + klingelWav.byteLength)).then((b) => { klingelPuffer = b; }, () => {}); } catch (e) { /* alter Browser */ } }
      const t = ctx.currentTime;
      for (const [d, f] of [[0, 2093], [0.16, 2093]]) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.76;
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.09, t + d + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5);
        o.connect(g); o2.connect(g); g.connect(bus); o.start(t + d); o2.start(t + d); o.stop(t + d + 0.55); o2.stop(t + d + 0.55); }
    });
  } catch (e) { /* Ton nicht verfügbar */ }
  // Echte Geräusche (Kenney Impact Sounds, CC0): beim ersten Mal wird dekodiert (dann kurz der synthetische Ton), danach das echte Geräusch
  const ogg = (name, bytes, laut = 0.6) => { let buf = null, laedt = false; try { audio.register(name, (ctx, bus) => {
    if (buf) { const q = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = laut; q.buffer = buf; q.playbackRate.value = 0.94 + Math.random() * 0.12; q.connect(g); g.connect(bus); q.start(); return; }
    ton('klack'); if (!laedt) { laedt = true; try { ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)).then((b) => { buf = b; }, () => {}); } catch (e) { /* Format nicht unterstützt */ } }
  }); } catch (e) { /* Ton nicht verfügbar */ } };
  ogg('ballschuss', schussOgg, 0.7); ogg('baggern', baggerOgg, 0.6); ogg('landung', landungOgg, 0.5); ogg('pfosten', pfostenOgg, 0.5);
  const geraeusch = (n) => { try { audio.play(n); } catch (e) { ton('klack'); } };
  // Gesten der Spielfigur mit Vorrang (auch im Laufen): Schuss, Jubel (Mixamo-Bewegungen)
  const geste = (name, ms) => { steuerung.emote = name; steuerung.emoteBis = performance.now() + ms; steuerung.emoteVor = true; };
  function fahrtTick(dt) {
    const f = fahrt; if (!f) return;
    if (steuerung.brett !== f.brett) { absteigen('weg'); return; }   // ein anderes Spiel hat übernommen
    f.uhr += dt;
    const p = steuerung.pos;
    if (imGespraech || !laeuft || ui.ebeneArt() || foto || skateTick) { absteigen('weg'); return; }
    if (drinnen(p.x, p.z)) { absteigen('drinnen'); return; }
    const kmh = Math.round(steuerung.tempo * 3.6); if (kmh > f.max) f.max = kmh;
    // Leute vor einem: automatisch bremsen
    if (steuerung.tempo > 2.4) {
      const vx = Math.sin(steuerung.yaw), vz = Math.cos(steuerung.yaw);
      const vor = (q) => { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); return d < 3.4 && d > 0.05 && (dx * vx + dz * vz) / d > 0.55; };
      let da = false;
      for (const x of statisten) if (!da && x.f.group.visible && vor(x.f.group.position)) da = true;
      if (da) { steuerung.tempo = Math.max(1.4, steuerung.tempo - dt * 16); if (f.uhr - f.warn > 6) { f.warn = f.uhr; ui.skate({ trick: '⚠️ Achtung, Leute! Langsam.' }); } }
    }
    ui.skate({ tacho: kmh });
  }
  // ---------- Autos auf der Hauptstraße vor der Schule (Tempo 30, halten vor Menschen) ----------
  const verkehr = createVerkehr({ scene, geo: req.geo, stelle, material: autoMaterial(veil), steuerung,
    personen: () => { const l = []; for (const x of statisten) if (x.f.group.visible) l.push(x.f.group.position); return l; } });
  // ---------- Lernen im eigenen Fenster (kursmission.js): Prüfungs-Training, Kompass, Codes, Resümees ----------
  const FACH_NAME = { deutsch: 'Deutsch', mathe: 'Mathe', francais: 'Français' };
  // ---------- Kompass-Training (training/): kurze Spiele, bei denen das Spielen selbst die Fähigkeit übt ----------
  let saisonAuf = () => {}, trLicht = null;
  const training = createTraining({ scene, camera, rr, steuerung, input, root, audio, ui, vib, welt, zustand: () => S, sichern: () => sichern(), spieler: () => spieler, statisten: () => statisten,
    ladeFigur: async (d) => { const f = await ladePerson(veil, { ...d }); f.group.add(fussSchatten()); return f; }, ichDaten: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}), ...garderobeLook() }), figurenDaten: FIGUREN,
    sicht: () => weitsichtAlle(), saison: (a) => saisonAuf(a), licht: (w) => { if (w) { if (!trLicht) trLicht = abend.art; abend.setze(w, true); } else if (trLicht) { abend.setze(trLicht, true); trLicht = null; } } });
  const kmApi = {
    bodenweg: (f) => { if (fahrt) absteigen(); bodenweg.start(null, f); },
    training: { fuer: (c) => (laeuft && !kmApi.titelModus ? training.fuer(c) : null), spielen: (id) => training.spielen(id, { fenster: true }), offen: () => laeuft && !kmApi.titelModus, tafel: () => training.tafel(), klasse: () => training.klasse(), schloss: () => training.schloss(), ecken: () => training.ecken(), hatWeg: (h) => laeuft && !kmApi.titelModus && training.hatWeg(h), weg: (h, f) => training.weg(h, f), fall: (h) => training.fall(h) },
    jetons: (n, warum) => jetons(n, warum),   // nur fürs echte Üben (Trainings, Kompass)
    vorlesen: (t) => ui.vorlesen && ui.vorlesen(t),
    belohnung: (info, o = {}) => {   // o: { jetons, item: false = Teil noch nicht (erst mit allen Sternen / bestandenem Probe-Test), titel, text }
      const n = o.jetons ?? 3; if (n) jetons(n, '„' + info.titel + '“');
      const g = GARDEROBE.find((x) => x.id === 'km_' + info.code);
      if (g && o.item !== false) ui.belohnung({ sy: g.sy, name: g.name, art: o.titel || 'Geschafft', onKnopf: () => gleichAnziehen(g.id) });
      else ui.toast('<b>🎟 ' + (o.titel || 'Geschafft') + '</b><span>' + (o.text || info.belohnung) + '</span>', 'ly-t-ent');
    },
    look: () => { const f = { ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }; let g = {}; try { g = garderobeLook() || {}; } catch (e) { g = {}; } return { haut: f.haut, haar: f.haar, oben: g.oben || f.oben }; },
    // Codes der Lehrperson: DEUTSCH, MATHE, FRANCAIS öffnen die nächste Lektion im eigenen Modul
    stundenCode: (c) => {
      if (!S) return '';
      const mm = /^([A-ZÄÖÜ]+)-?(\d)?(E)?$/.exec(c) || [];
      const f = { DEUTSCH: 'deutsch', MATHE: 'mathe', MATHS: 'mathe', FRANCAIS: 'francais', FRANZOESISCH: 'francais', FRANZÖSISCH: 'francais' }[mm[1]];
      if (!f) return '';
      const n = mm[3] ? +Object.keys(TE).find((k) => TE[k] === mm[2] + 'e') : +mm[2]; if (mm[3] && !n) return '';   // MATHE-7E = Technique
      if (n >= 1) { fachStand(f).modul = n; S.merke.auftrag = { code: c, titel: FACH_NAME[f] + ' · ' + stufeName(n) }; sichern(); }
      if (kmApi.titelModus) return FACH_NAME[f] + ' übst du in der Schule: am eigenen Platz in Saal 1.04. Starte dazu das Spiel und gib den Code dort unter 🎟 ein.';
      setTimeout(() => { ui.ebeneZu(); fachStunde(f); }, 50); return FACH_NAME[f] + ': Die Lektion startet.';
    },
  };
  const km = createKursMissionen({ scene, steuerung, ui, ton, vib, zustand: () => S, sichern: () => sichern(), api: kmApi });
  // ---------- Fußball auf dem Stade Annexe ----------
  // Fußball 5 gegen 5 auf dem Stade (Dez. 2026): Trikot-Teams blau/rot, Torwart in Gelb bzw. Grün
  const TRIKOT_LEUTE = [
    { modell: 'menschen', stil: 'Casual', haut: '#e0b48c', haar: '#3a2a1c', hoehe: 1.74 }, { modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#2b1d14', hoehe: 1.65 },
    { modell: 'menschen', stil: 'Casual2', haut: '#9b6a45', haar: '#1b1410', hoehe: 1.78, frisur: 'stachel' }, { modell: 'menschen', stil: 'Beach', haut: '#f1c7a2', haar: '#d9b36a', hoehe: 1.7 },
    { modell: 'frauen', stil: 'Punk', haut: '#8d5a3b', haar: '#1b1410', hoehe: 1.62 }, { modell: 'menschen', stil: 'Casual', haut: '#d8a982', haar: '#6b4a2e', hoehe: 1.72 },
    { modell: 'frauen', stil: 'Casual', haut: '#f1c7a2', haar: '#8a5a2b', hoehe: 1.66 }, { modell: 'menschen', stil: 'Casual2', haut: '#c68e64', haar: '#1b1410', hoehe: 1.76 },
    { modell: 'menschen', stil: 'Beach', haut: '#e0b48c', haar: '#2b1d14', hoehe: 1.69 }, { modell: 'frauen', stil: 'Casual', haut: '#9b6a45', haar: '#1b1410', hoehe: 1.64 },
  ];
  const trikotFiguren = {};
  async function holeTrikot(team, i) {
    const k = team + '-' + i;
    if (!trikotFiguren[k]) {
      const tw = i === 0, d = TRIKOT_LEUTE[(team * 5 + i) % TRIKOT_LEUTE.length];
      trikotFiguren[k] = await ladePerson(veil, { ...d, oben: tw ? (team === 0 ? '#f2c94c' : '#3fa66b') : (team === 0 ? '#2f6db0' : '#c0392b'), unten: team === 0 ? '#1b2a44' : '#f4f4f0', schuhe: '#2b2b2b' });
      trikotFiguren[k].group.add(fussSchatten());
    }
    return trikotFiguren[k];
  }
  const fussball5 = createFussball5({ scene, camera, steuerung, input, root, audio, holeTrikot, vib, versteckeBall: (weg) => { const b = scene.getObjectByName('fussball'); if (b) b.visible = !weg; } });
  async function fussball5Spiel(o = {}) {
    if (fahrt) absteigen(); ui.hinweis(null);
    let modus = o.modus;
    if (!modus) {   // allein oder zu zweit am selben Gerät (gegeneinander oder zusammen gegen Rot)
      const w = await ui.waehle(['Allein gegen Rot', '👥 Zu zweit gegeneinander', '👥 Zu zweit zusammen gegen Rot', 'Doch nicht'], 'Straßenfußball 5 gegen 5. Wie spielt ihr?', { fest: true }); ui.dialogZu();
      if (w == null || w === 3) return;
      modus = ['allein', 'gegeneinander', 'zusammen'][w];
    }
    const STADE = (x, z) => x > -106 && x < -66 && z > -36 && z < 20;
    const platz = statisten.filter((x) => !x.weg && x.f.group.visible && STADE(x.f.group.position.x, x.f.group.position.z));
    platz.forEach((x) => { x.f.group.visible = false; });
    let r = null;
    try { r = await fussball5.spiel({ staerke: 1, leicht: !!ui.leicht, ichName: modus === 'allein' ? 'Du' : (S.name || 'Du'), modus, spielzeit: o.spielzeit || 240 }); }
    finally { platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; }); }
    if (!r) return;
    if (r.modus === 'gegeneinander') {   // zu zweit gegeneinander: nur das Ergebnis
      if (r.wir || r.die) { S.merke.fussball5ZuZweit = (S.merke.fussball5ZuZweit || 0) + 1; sichern(); ui.toast('<b>⚽ Zu zweit · Blau ' + r.wir + ' : ' + r.die + ' Rot</b><span>' + (r.wir > r.die ? 'Blau gewinnt.' : r.die > r.wir ? 'Rot gewinnt.' : 'Unentschieden.') + ' Revanche?</span>', r.wir !== r.die ? 'ly-t-ent' : ''); }
      return;
    }
    const M = S.merke; M.fussball5 = (M.fussball5 || 0) + 1; M.fussballTricks = (M.fussballTricks || 0) + (r.tricks || 0); if (r.sieg) M.fussball5Siege = (M.fussball5Siege || 0) + 1; M.tore = (M.tore || 0) + (r.tore || 0); sichern(); schwer('fuss', modus === 'allein' && !o.spielzeit && r.sieg && r.die === 0 && r.tore >= 3);
    if (r.wir || r.die || r.tore) { bericht({ titel: 'Straßenfußball 5 gegen 5', sieg: r.sieg, remis: r.wir === r.die, links: 'Blau', rechts: 'Rot', a: r.wir, b: r.die,
      plus: (r.tore || 0) * 0.9 + (r.vorlagen || 0) * 0.6 + (r.schuesse || 0) * 0.08 + (r.tricks || 0) * 0.08, abstand: (r.wir - r.die) * 0.3,
      werte: [['Tore', r.tore || 0], ['Vorlagen', r.vorlagen || 0], ['Schüsse', r.schuesse || 0], ['Tricks am Ball', r.tricks || 0]] }); return; }
    ui.toast('<b>⚽ Blau ' + r.wir + ':' + r.die + ' Rot' + (r.sieg ? ' – gewonnen!' : r.unentschieden ? ' – unentschieden' : '') + '</b><span>Deine Tore: ' + r.tore + ' · Vorlagen: ' + r.vorlagen + ' · Schüsse: ' + r.schuesse + (r.tricks ? ' · Tricks: ' + r.tricks : '') + '</span>', r.sieg ? 'ly-t-ent' : '');
  }
  const fussball = createFussball({ scene, steuerung, input, ton: (a) => (a === 'klack' ? geraeusch('ballschuss') : ton(a)), vib, onSchuss: () => geste('Elfmeter', 900),
    onTor: () => { S.merke.tore = (S.merke.tore || 0) + 1; sichern(); ton('melodie2'); vib([20, 30, 20]); geste('Jubeln', 2700);
      const n = S.merke.tore; ui.toast('<b>⚽ TOOOR!</b><span>' + (n === 1 ? 'Dein erstes Tor auf dem Stade.' : n + ' Tore insgesamt.') + (n === 10 ? ' Zehn! Legende.' : '') + '</span>', 'ly-t-ent'); },
    onPfosten: () => { const t = performance.now(); if (t - (fussball._pf || 0) > 1500) { fussball._pf = t; ui.toast('<b>Pfosten!</b><span>Knapp.</span>'); } } });
  async function spindAuf() {
    const dinge = alleDinge().filter((d) => (S.besitz || []).includes(d.id));
    const w = await ui.spind({ dinge, lampe: S.spindLampe || '', deck: S.deck || '', jetons: S.jetons || 0, gesamt: S.jetonsGesamt || 0, lernkarten: (S.lernkarten || []).length, anhaenger: S.anhaenger || null });
    if (w && w.art === 'garderobe') { await ui.onGarderobe(); return; }
    if (w && w.art === 'spiegel') {
      const neu = await ui.editor({ aussehen: { ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) } });
      if (neu) { S.aussehen = neu; sichern(); const p = steuerung.pos.clone(), y = spieler.group.rotation.y; await spielerFigur(S.figur); spieler.group.position.copy(p); spieler.group.rotation.y = y; ui.toast('<b>Spiegel</b><span>Passt. Sieht nach dir aus.</span>'); }
      return;
    }
    if (w && w.art === 'song') ton(w.wert);
    if (w && w.art === 'deck') { S.deck = w.wert; sichern(); ui.toast('<b>' + esc(w.name) + '</b><span>Ab jetzt dein Brett an der Skate-Ecke.</span>'); }
    if (w && w.art === 'lampe') { S.spindLampe = w.wert; sichern(); }
    if (w && w.art === 'anhaenger') { S.anhaenger = S.anhaenger === w.wert ? null : w.wert; sichern(); anhaengerDran(); ui.toast('<b>' + esc(w.name) + '</b><span>' + (S.anhaenger ? 'Hängt jetzt an dir.' : 'Bleibt im Spind.') + '</span>'); }
  }
  let kickerAn = false;   // Tischkicker-Overlay offen: keine Zufallsbegegnungen
  // Spielt man gegen Kim, kommt Kim an den Tisch (sonst steht dort die gewählte Freundin / der gewählte Freund)
  // ---------- Tischkicker in 3D im Pausenraum (kicker3d.js) ----------
  const kicker3d = createKicker3d({ scene, camera, steuerung, ui, root, rr, ton: (a) => (a === 'klack' ? geraeusch('pfosten') : ton(a)), vib, canvas: rr.renderer.domElement, holeFigur: async (id) => (id ? holeSpielFigur(id) : null) });
  // ---------- Billard im Pausenraum (billard.js) ----------
  const billard = createBillard({ scene, camera, steuerung, ui, rr, ton, vib, canvas: rr.renderer.domElement, root, holeFigur: async (id) => (id ? holeSpielFigur(id) : null) });
  // ---------- Rekord-Tafel im Pausenraum (Westwand der Kantine): eigene Rekorde neben dem Schulrekord ----------
  // Pokal-Regal an der Westwand des Pausenraums (pokale.js): neue Pokale = Meldung, sonst nur Anzeige
  const pokale = createPokale({ scene, x: POKAL_REGAL.x, z0: POKAL_REGAL.z0, z1: POKAL_REGAL.z1 });
  let pokaleBereit = false;
  function pokaleTick() {
    if (!S || !S.merke) return;
    const neu = pokale.aktualisiere(S);
    if (!pokaleBereit) { pokaleBereit = true; return; }   // beim ersten Mal nur aufbauen, keine Meldungen für Altes
    if (neu.length) ui.konfetti(70);
    for (const p of neu) ui.toastLeise('<b>🏆 Neuer Pokal: ' + p.name + '</b><span>Er steht jetzt im Pausenraum (Kantine) im Regal.</span>', 'ly-t-ent');
  }
  const rekordTafel = (() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384; const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.set(REKORD_TAFEL.x + 0.03, 1.65, REKORD_TAFEL.z); m.rotation.y = Math.PI / 2; m.name = 'rekordtafel'; scene.add(m);
    const rahmen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.32, 1.72), new THREE.MeshLambertMaterial({ color: '#8a5a3a' })); rahmen.position.set(REKORD_TAFEL.x, 1.65, REKORD_TAFEL.z); scene.add(rahmen);
    let alt = '';
    return () => {
      if (!S || !S.merke) return; const M = S.merke;
      const zeilen = [['🌵 Kevin rennt', M.kevinRekord || 0, 'Schule', 640], ['💃 Tanzfläche', M.tanzRekord || 0, 'Schule', 3000], ['⚽ Kicker-Siege', M.kickerSiege || 0, 'Schule', 5], ['🎱 Billard-Siege', M.billardSiege || 0, 'Schule', 5], ['🥅 Elfmeter (von 5)', M.elfmeterRekord || 0, 'Schule', 5]];
      const neu = JSON.stringify(zeilen.map((z) => z[1])); if (neu === alt) return; alt = neu;
      g.fillStyle = '#2d4a3a'; g.fillRect(0, 0, 512, 384);
      g.fillStyle = '#f4efe6'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('REKORDE · Pausenraum', 256, 50);
      g.font = '24px system-ui'; g.textAlign = 'left';
      zeilen.forEach(([t, ich, wer, ihr], i) => { const y = 108 + i * 54; g.fillStyle = '#f4efe6'; g.fillText(t, 24, y); g.fillStyle = ich > ihr ? '#ffd166' : '#cfe8d8'; g.fillText('Du: ' + ich, 270, y); g.fillStyle = '#9fc4ae'; g.fillText(wer + ': ' + ihr, 376, y); });
      g.fillStyle = 'rgba(244,239,230,.7)'; g.font = 'italic 18px system-ui'; g.textAlign = 'center'; g.fillText('Gelb = du hast den Schulrekord geknackt.', 256, 372);
      tex.needsUpdate = true;
    };
  })();
  eisbahn = createEisbahn({ scene, camera, steuerung, ui, ton, vib, wucht, spieler: () => spieler });
  hofbau = createHofbau({ laternen: () => laternen, scene, steuerung, ui, input, audio, ton, vib, zustand: () => S, sichern: () => sichern(), welt, statisten, blase: (sy, g) => emoteBlase(sy, g), zumBrett: () => brettZeigen(), raumFrei: () => !imGespraech && !ui.ebeneArt() && !welt.raumBei(steuerung.pos.x, steuerung.pos.z) });
  bodenweg = createBodenweg({ scene, camera, steuerung, ui, input, audio, ton, vib, zustand: () => S, sichern: () => sichern(), statisten, jetons: (n, w) => jetons(n, w), paket: () => paket, modulVon: (f) => { try { return fachStand({ de: 'deutsch', ma: 'mathe', fr: 'francais' }[f]).modul || 1; } catch (e) { return 1; } },
    belohnung: (n, von) => (n >= von * 0.75 ? JETON.runde : n >= von * 0.4 ? JETON.blatt : 0) });
  fangen = createFangen({ scene, steuerung, ui, audio, ton, vib, zustand: () => S, sichern: () => sichern(), statisten, frei: () => laeuft && !imGespraech && !quizLauf() });
  posten = createPosten({ scene, steuerung, ui, ton, vib, zustand: () => S, sichern: () => sichern(), frei: () => laeuft && !imGespraech && !quizLauf(), raeume: () => welt.raeume.filter((r) => r.x1 - r.x0 < 120), winter: () => SAISON_AN.winter });
  steuerung.onTanzTon = (h) => tanzTon(h);
  const laternen = createLaternen({ scene, zustand: () => S, ui, ton, ABEND, steuerung, camera, drinnen: (x, z) => drinnen(x, z) });   // 🏮 eine je Kapitel/Lektion
  const schneemann = createSchneemann({ scene, steuerung, ui, ton, vib });   // Winter: Schneemann bauen auf dem Hof
  // ---------- Tanzfläche im Pausenraum (Kantine): 3×3 Leuchtfliesen, blinken beim Tanz-Spiel im Takt ----------
  const tanzFliesen = [];
  { const FARBEN = ['#ff7ac8', '#5ec8ff', '#ffd166', '#7CFC9A', '#b197fc', '#ffa94d'], geo = new THREE.PlaneGeometry(0.86, 0.86); geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: FARBEN[i % FARBEN.length], transparent: true, opacity: 0.45, toneMapped: false }));
      f.position.set(TANZ.x + ((i % 3) - 1) * 0.9, 0.106, TANZ.z + (Math.floor(i / 3) - 1) * 0.9); f.name = 'tanzfliese'; scene.add(f); tanzFliesen.push(f); } }
  const tanzShow = createTanzShow({ scene, camera, mitte: TANZ, fliesen: tanzFliesen, ruhig: () => !!ui.wenigBewegung });
  // Tischtennis an der Platte (auch aus Gesprächen: { tu: 'tt3d', mit: 'ayla' })
  const ttSpiel = welt.orte.tischtennis ? async (pa) => { ui.hinweis(null);
      // Leute direkt an der Platte gehen kurz zur Seite (sie stehen sonst im Spielfeld)
      const T = welt.orte.tischtennis, platz = statisten.filter((x) => !x.weg && Math.hypot(x.f.group.position.x - T.x, x.f.group.position.z - T.z) < 5);
      platz.forEach((x) => { x.f.group.visible = false; });
      for (const x of statisten) if (x.d.weg) x.parkt = true;   // wer spazieren geht, läuft während des Spiels nicht hinter der Platte durchs Bild
      const g = pa || { id: 'ben', name: 'Ben' };
      try { return await tt3d.spiel({ tisch: T, gegnerId: g.id, gegnerName: g.name, staerke: ((MITSPIELER[g.id] || {}).staerke || 1.2) * (ui.leicht ? 0.6 : 1), leicht: !!ui.leicht, zuZweit: !!g.zuZweit, bis: g.bis || 11, namen: g.namen }); }
      finally { for (const x of statisten) if (x.parkt) { x.parkt = false; x.f.group.position.copy(x.p); } platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; }); } } : null;
  // Kicker und Billard im Pausenraum: Leute am Tisch machen Platz; Gegnerin oder Gegner aus MITSPIELER (Standard: Dario)
  async function amTisch(art, pa, fn) {
    if (fahrt) absteigen(); ui.hinweis(null); input.setEnabled(false); kickerAn = true;
    const weg = statisten.filter((x) => x.d[art + 'Seite']); weg.forEach((x) => { x.f.group.visible = false; x.h.x = 1e5; });
    const g = pa || { id: 'dario', name: 'Dario' }, M = S.merke;
    try { return await fn({ gegner: g.name, gegnerId: g.id, zuZweit: !!g.zuZweit, bis: g.bis || 5, namen: g.namen, figur: null, leicht: !!ui.leicht || (M[art] || 0) - (M[art + 'Siege'] || 0) >= 3 }); }
    finally { kickerAn = false; weg.forEach((x) => { x.f.group.visible = true; x.h.x = x.p.x; x.h.z = x.p.z; }); input.release('jump'); input.setEnabled(true); }
  }
  // Spiele am echten Ort (platz3d.js): Radwerkstatt, Boulangerie, „Nach Rezept“ holen die Kamera an ihren Platz, statt ein Fenster zu öffnen
  const zeichneBild = () => buehne3d.mitLicht([sky.sun, sky.hemi, fuellLicht, raumLicht], () => rr.render({ night: buehne3d.eigenesLicht() ? 0 : sky.night * (1 - 0.85 * lampenwarm), time: loop.time, sun: sky.sunDir, sunColor: sky.colors && sky.colors.light }));
  const schnitt = createSchnitt({ canvas, camera, zeichne: () => zeichneBild(), darf: () => !steuerung.fokus && !root.querySelector('.ly-blende.an'), ruhig: () => !!ui.wenigBewegung }); ui.ueberblenden = schnitt.jetzt;
  if (q.name === 'low' && !/[?&]glanz=1/.test(location.search)) GLANZ.an = false;
  let kuecheModell = null; const buehne3d = createPlatz({ ueberblenden: () => schnitt.jetzt(), unterDach: (x, z) => !!welt.raumBei(x, z), lampen: () => [sky.sun, sky.hemi, fuellLicht, raumLicht], scene, camera, steuerung, input, root, rr, canvas: rr.renderer.domElement, wucht, ruhig: () => !!ui.wenigBewegung, leute: () => { const l = statisten.filter((x) => !x.weg).map((x) => x.f.group); const h = scene.children.find((o) => o.name === 'haustier'); if (h) l.push(h); return l; } }), klang = macheKlang(() => (ui.einstellungen ? ui.einstellungen().laut : 0.8) ?? 0.8); let radStand = null;
  ui.onSterne = (n) => { for (let i = 0; i < n; i++) setTimeout(() => { klang.eins('stern' + (i + 1)); vib(i === 2 ? 18 : 8); }, (ui.wenigBewegung ? 60 : 330) + i * 170); };   // jeder Stern klingt, wenn er aufspringt
  // Korb (10.12.2026): echter 3D-Korb statt flachem Fenster, mit Modus „frei laufen“
  // Auf dem Coiffeurstuhl sitzt die eigene Figur (Haut- und Haarfarbe wie gewählt) mit langem Haar
  let gastBauen = null, gastArt = ''; const holeGast = () => { const d = { ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }, tuch = d.kopf === 'kopftuch' || d.frisur === 'kopftuch', w = tuch ? FIGUREN[1] : d, k = [w.modell, w.haut, w.haar].join(); if (gastArt !== k) { gastArt = k; gastBauen = ladePerson(veil, { modell: w.modell, stil: 'Casual', haut: w.haut, haar: w.haar, oben: '#c9694c', unten: '#c9694c', schuhe: '#2b2b2b', hoehe: 1.7, frisur: 'lang' }).then((f) => { f.haarFarbe = w.haar; return f; }); } return gastBauen; };
  let michDa = null, michArt = ''; const holeMich = () => { const d = { ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}), ...garderobeLook() }, a = JSON.stringify(d); if (michArt !== a) { michArt = a; michDa = ladePerson(veil, d); } return michDa; };   // eigene Figur ein zweites Mal, für Bühnen
  const besorgung = createBesorgung({ holeGast, scene, ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeKunde, steuerung, winter: () => winterAn });
  dachschild(scene);
  const ia = createInteraktionen({ schwer, welt, steuerung, ui, zustand: () => S, sichern: () => sichern(), ton, blattWahl, spindAuf: () => spindAuf(), onKabel: (id) => tiere.kabelWeg(id),
    freiwurf: async (o) => { if (fahrt) absteigen(); ui.hinweis(null); const t = await korbSpiel.spiel(o); ui.letzteRunde = korbSpiel.letzteRunde; return t; }, skate: () => skateWahl(), elfmeter: async (o) => { if (fahrt) absteigen(); return elfmeter.spiel(o); }, elfmeterAktiv: () => elfmeter.aktiv(), ballrunde: async (o) => { if (fahrt) absteigen(); return ballrunde.spiel(o); }, volley: async (o) => { if (fahrt) absteigen(); return volleySpiel(o); }, volleyAktiv: () => volley.aktiv() || volley4.aktiv(),
    besorgung,
    bodenweg: { ...BW_PORTAL, start: () => bodenweg.start() }, fangen: { x: -14.5, z: 29.5, start: () => fangen.start() }, posten: { x: posten.x, z: posten.z, start: () => posten.start() }, hofbau, beet: () => beet, ansageSpiel: () => ansageSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), herzSpiel: () => herzSpiel({ ui, audio, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), fahrtSpiel: () => fahrtSpiel({ ui, audio, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d }), kuechenSpiel: () => kuechenSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, modell: kuecheModell }), kassenSpiel: () => kassenSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeKunde }), fallenSpiel: () => fallenSpiel({ ui, audio, zustand: () => S, sichern: () => sichern(), ton, vib, wenigBewegung: () => !!ui.wenigBewegung }), monatSpiel: () => monatSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), stromSpiel: () => stromSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), zimmerSpiel: () => zimmerSpiel({ ui, audio, zustand: () => S, sichern: () => sichern(), ton, vib, wenigBewegung: () => !!ui.wenigBewegung }), bremsSpiel: () => bremsSpiel({ ui, audio, zustand: () => S, sichern: () => sichern(), ton, vib, wenigBewegung: () => !!ui.wenigBewegung }), waescheSpiel: () => waescheSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), radSpiel: () => radSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, staender: radStand, steuerung, scene }), ladenSpiel: () => ladenSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeKunde }), notrufSpiel: () => notrufSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeKunde }), bandSpiel: () => bandSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), bauSpiel: () => bauSpiel({ ui, audio, zustand: () => S, sichern: () => sichern(), ton, vib, wenigBewegung: () => !!ui.wenigBewegung }).then((r) => { if (werke) werke.zeige(); return r; }), augenSpiel: () => augenSpiel({ ui, audio, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), tresorSpiel: () => tresorSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), zeigsSpiel: () => zeigsSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib }), kuehlSpiel: () => kuehlSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), packenSpiel: () => packenSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), umzugSpiel: () => umzugSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), hemdSpiel: () => hemdSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), serviceSpiel: () => serviceSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), hundtreffSpiel: () => hundtreffSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), regalSpiel: () => regalSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), ruheSpiel: () => ruheSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), babySpiel: () => babySpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), fokusSpiel: () => fokusSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), wundeSpiel: () => wundeSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), schlafSpiel: () => schlafSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), sauberSpiel: () => sauberSpiel({ haut: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).haut, ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), gesichtSpiel: () => gesichtSpiel({ ich: () => { const f = { ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }; return { haut: f.haut, haar: f.haar, frisur: f.modell === 'frauen' ? 'lang' : 'kurz' }; }, ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), morgenSpiel: () => morgenSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), ohrSpiel: () => ohrSpiel({ haut: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).haut, ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), palastSpiel: () => palastSpiel({ leute: () => statisten.filter((x) => !x.weg).map((x) => x.f.group), ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), malerSpiel: () => malerSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), feedSpiel: () => feedSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), kanuSpiel: () => kanuSpiel({ ui, scene, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), berufSpiel: () => berufSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeTeam, holeMich }), rohrSpiel: () => rohrSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), kochSpiel: () => kochSpiel({ haut: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).haut, pulli: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).oben, ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), marktSpiel: () => marktSpiel({ haut: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).haut, pulli: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).oben, ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), knipsSpiel: () => knipsSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), radwegSpiel: () => radwegSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde, scene, autoMat: autoMaterial(veil) }), tischrundeSpiel: () => tischrundeSpiel({ haut: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).haut, pulli: () => ({ ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }).oben, ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), briefSpiel: () => briefSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), knackSpiel: () => knackSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde }), vortragSpiel: () => vortragSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeKunde }), flugSpiel: () => flugSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde, ruhig: () => matchMedia('(prefers-reduced-motion: reduce)').matches }), seiteSpiel: () => seiteSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), automatSpiel: () => automatSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde, ruhig: () => matchMedia('(prefers-reduced-motion: reduce)').matches }), feuerSpiel: () => feuerSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, ruhig: () => matchMedia('(prefers-reduced-motion: reduce)').matches }), gespraechSpiel: () => gespraechSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeKunde, ruhig: () => matchMedia('(prefers-reduced-motion: reduce)').matches }), wohnungSpiel: () => wohnungSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeKunde, ruhig: () => matchMedia('(prefers-reduced-motion: reduce)').matches }), fahrSpiel: () => fahrSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeKunde, holeMich, steuerung, scene, autoMat: autoMaterial(veil) }), auftrittSpiel: () => auftrittSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang, holeMich, holeSpielFigur }), luxSpiel: () => luxSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }).then((r) => { if (werke) werke.zeige(); return r; }), globusSpiel: () => globusSpiel({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, wenigBewegung: () => !!ui.wenigBewegung }), musterStudio: () => musterStudio({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, haengt: galerieZeigen }), roboLabor: () => roboLabor({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }), bruecke: async () => { await brueckenbau({ ui, zustand: () => S, sichern: () => sichern(), ton, vib, platz: buehne3d, klang }); modellSetzen(); }, beatStudio: () => beatStudio({ audio, ui, platz: buehne3d, person: (i) => { const m = S ? S.figur || 0 : 0; return ladePerson(veil, mitWinter(i ? FIGUREN[(m + i * 2 + 1) % FIGUREN.length] : { ...(FIGUREN[m] || FIGUREN[0]), ...((S && S.aussehen) || {}), ...garderobeLook() })); }, zustand: () => S, sichern: () => sichern(), ton, tanzflaeche: () => !!(hofbau && hofbau.hat('tanz')) }), hofTafel: () => hofbau.tafel(camera), schneemann, eisbahn, winter: () => winterAn, farbeOben: () => garderobeLook().oben || (S && S.aussehen && S.aussehen.oben) || ((FIGUREN[S ? S.figur : 0] || FIGUREN[0]) || {}).oben || null,
    lernen: (art) => lernOrt(art), brett: async () => brettZeigen(), streetball: () => streetballSpiel(), basket5: () => basket5Spiel(), fussball5: () => fussball5Spiel(), darts: (pa) => dartsSpiel(pa),
    tanzen: async () => {
      if (fahrt) absteigen(); ui.hinweis(null);
      const M = S.merke, SR = M.tanzSongs || {}, w = await ui.waehle(SONGS.map((x) => x.name + ' · ' + x.wie + (SR[x.id] ? ' · ' + SR[x.id] + ' Pkt.' : '')).concat('Doch nicht'), 'Welches Lied?', { fest: true }); ui.dialogZu();
      const song = SONGS[w]; if (!song) return null;
      input.setEnabled(false); kickerAn = true; const platz = statisten.filter((x) => !x.weg && Math.hypot(x.f.group.position.x - TANZ.x, x.f.group.position.z - TANZ.z) < 3); platz.forEach((x) => { x.f.group.visible = false; });
      steuerung.teleport(TANZ.x, TANZ.z, Math.PI / 2); steuerung.frei = false; steuerung.kameraAus = true; root.classList.add('sb-modus');
      const mb = audio.buses && audio.buses.music, alt = mb ? mb.gain.value : 0;
      if (mb) mb.gain.setTargetAtTime(0, audio.context.currentTime, 0.15);   // Raummusik aus, der Song übernimmt
      steuerung.emote = 'Tanzen'; steuerung.emoteBis = performance.now() + 600000; steuerung.emoteVor = true; tanzShow.an(song.farben); let bester = null;
      try {
        for (;;) {
          const r = await tanzSpiel({ audio, song, rekord: SR[song.id] || 0, leicht: !!ui.leicht, ton, onSchlag: tanzShow.schlag, onFieber: (an) => { tanzShow.fieber(an); if (an) vib([15, 30, 15]); }, onTreffer: () => tanzShow.treffer(), onBild: tanzShow.update });
          tanzShow.fieber(false); if (!r.abbruch) { SR[song.id] = Math.max(SR[song.id] || 0, r.punkte); M.tanzSongs = SR; if (!bester || r.punkte > bester.punkte) bester = r; }
          if (!r.nochmal) return bester || r;
        }
      } finally {
        tanzShow.aus(); root.classList.remove('sb-modus'); steuerung.kameraAus = false; steuerung.kamera(0.016, true); platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; });
        steuerung.emoteBis = 0; steuerung.frei = true; kickerAn = false; input.release('jump'); input.setEnabled(true);
        if (mb) mb.gain.setTargetAtTime(alt, audio.context.currentTime, 0.4);
      }
    },
    arcade: async (o) => { if (fahrt) absteigen(); ui.hinweis(null); kickerAn = true; try { return await kevinRennt({ ton, ...o }); } finally { kickerAn = false; } },
    billard: (pa) => amTisch('billard', pa, (o) => billard.spiel(o)),
    kicker: (pa) => amTisch('kicker', pa, (o) => kicker3d.spiel(o)),
    tt3d: ttSpiel,
    bekannte: () => MITSPIELER_LISTE,
    partner: () => null });
  ansageBrett(scene, -12.7, -12.1);
  buendle(herzPuppe(scene, 36.4, -10.4, 0)); buendle(seitePuppe(scene, 39.4, -10.5)); buendle(tragekorb(scene, -10.2, -7.6, -1.2)); buendle(lernplatz(scene, -9.5, -23.05, Math.PI)); buendle(verbandkasten(scene, 36.4, -6.9, Math.PI)); buendle(knetsockel(scene, -2.2, -64.4, 0.1)); buendle(weckerstand(scene, 4.5, -2.55, Math.PI)); buendle(weckertisch(scene, -2.95, -22.1, -Math.PI / 2)); buendle(blasenschild(scene, 16.6, 0.77, -5.2, 2.6)); buendle(malerecke(scene, 27.3, -14.6, 0.4)); buendle(feedstativ(scene, -14.1, -3.75, 3.3)); buendle(kanubock(scene, -14.5, 37.2, Math.PI / 2)); buendle(rohrkiste(scene, 21.5, -28.3, 0.2)); buendle(berufStand(scene, 5.2, -9.9, 0)); buendle(kochplatte(scene, 24.55, 1.0, -5.2, -1.3)); buendle(marktkorb(scene, 17.7, 0.0, -3.25, 0.15)); buendle(knipsstativ(scene, 51.3, 0.0, -46.3, 2.7)); buendle(rundenschild(scene, -8.95, 0.77, -21.7, 0.1)); buendle(briefkasten(scene, -16.55, -12.4, -Math.PI / 2)); buendle(schlossprop(scene, 44.95, -39.9, Math.PI / 2)); buendle(rednerpult(scene, -27.6, -27.5, Math.PI / 2)); buendle(regalBock(scene, -50.2, -9.6, 0)); buendle(hundepfosten(scene, -5.2, 15.4, Math.PI)); buendle(serviceTablett(scene, 24.25, 1.0, -12.9)); buendle(buegelbrett(scene, 34.9, -19.9, Math.PI / 2)); buendle(umzugKisten(scene, -16.3, 55.7)); buendle(flugKoffer(scene, -16.4, 42.2));
  fahrplanTafel(scene, -27.2, 41.4, 0, 0.12); steuerung.extraBoxen.push({ x0: -27.7, x1: -26.7, z0: 41.25, z1: 41.55, y0: 0, y1: 2 });
  kuecheModell = kuechenSachen(scene, 25.6, 1.41, -10.6); buendle(kuecheModell);
  buendle(kassenModell(scene, 25.65, 1.41, -6.6));
  riesenHandy(scene, 63.55, -41.4, -Math.PI / 2); steuerung.extraBoxen.push({ x0: 63.1, x1: 64, z0: -41.9, z1: -40.9, y0: 0, y1: 2 });
  buendle(sparSchwein(scene, -18, -7.2, -Math.PI / 2)); steuerung.extraBoxen.push({ x0: -18.8, x1: -17.2, z0: -8, z1: -6.4, y0: 0, y1: 1.5 });
  buendle(stromTisch(scene, -56.4, -11.9, 0)); steuerung.extraBoxen.push({ x0: -57.3, x1: -55.5, z0: -12.4, z1: -11.4, y0: 0, y1: 1.2 });
  buendle(zimmerModell(scene, 47.6, 0.8, -48.6, -Math.PI / 2));
  bremsTafel(scene, 14.5, 40.95, 0);
  buendle(waschmaschine(scene, 34.42, -21.9, Math.PI / 2));
  radStand = buendle(radStaender(scene, -48.6, -25.2, 0));
  aufsteller(scene, -0.6, 55.7, Math.PI);
  buendle(rotesTelefon(scene, -7.88, -5.4, Math.PI / 2));
  trennSchild(scene, 20.9, -13.9, 0);
  buendle(bauplatz(scene, -43, -11.4, 0));
  buendle(augenTisch(scene, 10, -29.35, 0)); werke = spuren(scene, { stand: () => S, hindernisse: () => steuerung.hindernisse, tisch: luxTisch(scene, 14, -59.5) });
  tresorModell(scene, -2.42, -19.9); steuerung.extraBoxen.push({ x0: -2.85, x1: -2, z0: -20.45, z1: -19.35, y0: 0, y1: 1.1 });
  zeigsKarten(scene, 20.12, 0.8, -10.2);
  beet = createBeet({ scene, ui, zustand: () => S, sichern: () => sichern(), ton, vib, ia });
  let iaNah = null;
  // Bonbon, der Schulhund der SePAS: streicheln (ohne Gespräch)
  function hundBesuch() {
    const n = S.merke.hundBesuche = (S.merke.hundBesuche || 0) + 1; S.merke.hundFreund = true;
    hund.freude(); ton('pling'); vib(10);
    ui.toast('<b>🐕 Bonbon</b><span>' + ['wedelt mit dem Schwanz.', 'legt den Kopf auf dein Knie.', 'bringt dir sein Seil.', 'seufzt zufrieden.'][n % 4] + '</span>');
    sperreBis = performance.now() + 900; sichern();
  }
  async function aktion(i) {
    if (i.tu === 'sitzen') { await ia.tu(i); sperreBis = performance.now() + 350; return; }
    if (i.tu === 'training') { training.tafel(); return; }
    if (i.tu === 'hund') { hundBesuch(); return; }
    if (i.tu === 'tier') {   // eigenes Haustier: freut sich, kleiner Satz
  // eigenes Haustier: freut sich, kleiner Satz
      const t = gdDing(S.garderobe.an.tier), name = t ? tierName(t.name) : 'Dein Tier';
      const SATZ = { ratte: ['putzt sich die Schnurrhaare.', 'schnuppert an deiner Hand.', 'macht einen Freudensprung.'], frettchen: ['hüpft seitlich. Das heißt: Spielen!', 'macht leise „dook dook“.', 'rollt sich einmal um.'], igel: ['schnauft zufrieden.', 'zeigt die Nase. Mutig.', 'rollt sich halb ein. Und wieder auf.'], hamster: ['stopft die Backen voll. Womit?', 'putzt sich das Gesicht.', 'schaut dich mit Knopfaugen an.'], schildkroete: ['streckt langsam den Kopf raus.', 'blinzelt. Sehr langsam.', 'macht einen Schritt. Rekord!'],
        wellensittich: ['plustert sich auf.', 'legt den Kopf schief.', 'zwitschert dir etwas ins Ohr.'], wiesel: ['stellt sich auf die Hinterbeine.', 'flitzt einmal um dich herum.', 'schnuppert an deinen Schuhen.'], eichhoernchen: ['sucht in deiner Tasche nach Nüssen.', 'wedelt mit dem Schwanz.', 'versteckt etwas. Und vergisst, wo.'], kaetzchen: ['schnurrt.', 'reibt den Kopf an deinem Bein.', 'tut so, als wäre nichts. Schnurrt aber.'],
        pinguin: ['klatscht mit den Flossen.', 'watschelt einmal im Kreis.', 'rutscht fast aus. Fast.'], fuchs: ['legt den Kopf in deine Hand.', 'spitzt die Ohren.', 'jagt den eigenen Schwanz.'] };
      const l = SATZ[t ? t.wert : 'ratte'] || SATZ.ratte; S.merke.tierStreicheln = (S.merke.tierStreicheln || 0) + 1;
      haustier.freu(); ton('pling'); vib(10); ui.toast('<b>' + (t ? t.sy : '🐾') + ' ' + name + '</b><span>' + name + ' ' + l[S.merke.tierStreicheln % l.length] + '</span>'); sperreBis = performance.now() + 900; sichern(); return;
    }
    if (i.tu === 'statist') { gruss(i.st); sperreBis = performance.now() + 1200; return; }
    // Minispiele in der Welt (eigene Steuerung): nicht als Ablauf sperren – sonst enden sie sofort
    if (['ballrunde', 'skate', 'volley', 'elfmeter', 'kicker', 'billard', 'schneemann', 'schneeSetzen', 'eisSlalom', 'pirouette', 'bodenweg', 'fangen', 'posten', 'hofbau', 'hofmusik', 'hoffeuer'].includes(i.tu)) { ui.hinweis(null); await ia.tu(i); sperreBis = performance.now() + 500; return; }
    imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null); vib(12);
    try { await ia.tu(i); } finally { imGespraech = false; input.setEnabled(true); steuerung.frei = true; sperreBis = performance.now() + 350; }
  }

  // ---------- Schleife ----------
  let laufZeit = 0, spielerBlickV = null, hofStand = null;
  // Steuerung lernen beim Tun (AAA: Hinweise genau dann, wenn sie passen – jeder nur einmal, dann gemerkt)
  let freiZeit = 0, spielZeit = 0, pauseErinnert = false;
  const tipp = (id, html) => { if (!S || !S.merke || S.merke['tipp_' + id]) return; S.merke['tipp_' + id] = true; ui.toast('<b>💡 Tipp</b><span>' + html + '</span>'); };
  function tippTick(dt) {
    if (!laeuft || !S || imGespraech || ui.ebeneArt() || foto || steuerung.brett || !steuerung.frei || schritte.an || quizLauf()) return;   // keine Tipps in Minispielen
    freiZeit += dt;
    if (freiZeit > 25 && (TOUCH ? steuerung.tempo < 3.5 : true) && laufZeit > 6) tipp('rennen', TOUCH ? 'Joystick ganz nach außen schieben = rennen.' : 'Umschalt halten = langsam gehen. Ohne Umschalt rennst du (im Gang lieber nicht vor Lehrkräften 😉).');
    if (freiZeit > 32) tipp('sprung', TOUCH ? 'Der Pfeil-Knopf rechts unten ist Springen. In der Luft noch einmal: Salto.' : 'Leertaste = springen. In der Luft noch einmal: Salto.');
    if (freiZeit > 45 && !(S.merke.bodenweg && S.merke.bodenweg.runden)) tipp('bodenweg', 'Boden weg! Such den blauen Lichtstrahl auf dem Hof oder tipp oben auf „Lernen“: ein Quiz hoch über der Schule. Es bringt Jetons.');
    if (freiZeit > 70 && S.merke.hofbau && !S.merke.hofbau.length && (S.jetons || 0) >= 4) tipp('hof', 'Du hast genug Jetons, um etwas in den Hof zu bauen. Bautafel vor dem Eingang oder oben „Mehr“: Unser Hof.');
    if (freiZeit > 55) tipp('licht', 'Tippe oben auf die Uhr: Dann wird es Abend auf dem Schulhof.');
    if (freiZeit > 90) tipp('jahr', 'Oben rechts unter „Mehr“: „Mein Jahr“ zeigt, was du schon gelernt hast.');
    spielZeit += dt;
    if (spielZeit > 45 * 60 && !pauseErinnert) { pauseErinnert = true; ui.toast('<b>🌿 Kleine Pause?</b><span>Du spielst seit 45 Minuten. Schau 20 Sekunden aus dem Fenster, streck dich. Das Spiel wartet.</span>'); }
    if (freiZeit > 150) tipp('emotes', TOUCH ? 'Smiley unten rechts: Emotes – Daumen hoch, Klatschen, Tanzen. Weitere verdienst du.' : 'X = Emote-Rad: Daumen hoch, Klatschen, Tanzen. Weitere verdienst du.');
    if (freiZeit > 200) tipp('foto', TOUCH ? 'Oben unter „Mehr“: Fotomodus. Pose wählen, Filter, speichern.' : 'C = Fotomodus. Pose wählen, Filter, speichern.');
  }
  // Erste Schritte (schritte.js): laufen, umschauen, zum Brett – statt sechs Texttafeln
  const schritte = createSchritte({ scene, root, steuerung, ui, touch: TOUCH || 'ontouchstart' in window, ziel: { x: -6.8, z: -9 }, wenigBewegung: () => ui.wenigBewegung,
    onFertig: (g) => { if (!S) return; S.merke.einfGesehen = true; sichern(); if (g) ton('pling'); } });
  // Beim ersten Betreten eines Ortes ein Satz, was es hier gibt – jeder nur einmal
  const ORT_TIPP = { saal104: ['lernen', '📚 Hier lernst du', 'Setz dich an einen Platz. Jede fertige Lektion bringt Jetons.'], saal106: ['lernen', '📚 Hier lernst du', 'Setz dich an einen Platz. Jede fertige Lektion bringt Jetons.'],
    aula: ['kompass', '🧭 Hier ist der Kompass', 'Geh vor die Bühne und wähl ein Kapitel. Kurze Spiele, wenig Text.'], kantine: ['pausenraum', '🎮 Pausenraum', 'Kicker, Billard, Darts und Spielautomat. Alle Spiele gibt es auch oben bei ⚽.'],
    hof: ['hofspiele', '🏀 Pause', 'Basketball, Tischtennis und Skaten. Alle Spiele gibt es auch oben bei ⚽.'] };
  const ortTipp = (rid) => { const t = ORT_TIPP[rid || 'hof'], id = t && 'ort_' + t[0]; if (!t || !S || !S.merke || S.merke[id] || schritte.an || rid === undefined) return; S.merke[id] = true; ui.toastLeise('<b>' + t[1] + '</b><span>' + t[2] + '</span>'); };
  // ---------- Staub im Licht: drinnen am Tag schweben feine Teilchen um die Kamera (wie in großen Spielen, kostet fast nichts) ----------
  const STAUB_N = 70, STAUB_R = 4;   // Staub im Licht: dezent (viele helle Punkte wirkten wie Bildfehler)
  const staubPos = new Float32Array(STAUB_N * 3), staubPhase = new Float32Array(STAUB_N);
  for (let k = 0; k < STAUB_N; k++) { staubPos[k * 3] = (Math.random() * 2 - 1) * STAUB_R; staubPos[k * 3 + 1] = 0.4 + Math.random() * 2.6; staubPos[k * 3 + 2] = (Math.random() * 2 - 1) * STAUB_R; staubPhase[k] = Math.random() * 6.28; }
  const staubGeo = new THREE.BufferGeometry(); staubGeo.setAttribute('position', new THREE.BufferAttribute(staubPos, 3));
  // Punkte als weiche Scheiben bzw. Blätter statt als eckige Pixel
  const punktTex = (art) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    if (art === 'blatt') { g.translate(32, 32); g.rotate(0.6); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-24, 0); g.lineTo(24, 0); g.stroke(); }
    else { const rg = g.createRadialGradient(32, 32, 0, 32, 32, 30); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.45, 'rgba(255,255,255,0.65)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const TEX_RUND = punktTex('rund'), TEX_BLATT = punktTex('blatt');
  // Herbst (Kapitel 3–4): Laubhaufen unter den Bäumen auf dem Hof – hineinrennen, Blätter fliegen (laubhaufen.js)
  let laubAn = false;
  const laub = createLaubhaufen({ scene, steuerung, tex: TEX_BLATT, ton: (a) => ton(a), onSprung: () => {
    if (!S || !S.merke) return; S.merke.laub = (S.merke.laub || 0) + 1; vib(12);
    if (!S.merke.laubTipp) { S.merke.laubTipp = 1; sichern(); ui.toast('<b>🍂 Raschel!</b><span>Die Blätter wehen gleich wieder zusammen. Nochmal?</span>', 'ly-t-ent'); }
  } });
  // Frühling (Kapitel 7–8) und Regentage: Pfützen auf dem Hof – hindurchrennen = platsch (pfuetzen.js)
  let fruehlingAn = false;
  const pfuetzen = createPfuetzen({ scene, steuerung, tex: TEX_RUND, ton: (a) => ton(a), onPlatsch: () => {
    if (!S || !S.merke) return; S.merke.pfuetzen = (S.merke.pfuetzen || 0) + 1; vib(15);
    if (!S.merke.pfuetzenTipp) { S.merke.pfuetzenTipp = 1; sichern(); ui.toast('<b>💦 Platsch!</b><span>Nasse Schuhe gibt es im Spiel nicht. Nochmal!</span>', 'ly-t-ent'); }
  } });
  const staubMat = new THREE.PointsMaterial({ size: 0.03, map: TEX_RUND, color: 0xfff1d0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const staub = new THREE.Points(staubGeo, staubMat); staub.frustumCulled = false; staub.visible = false; scene.add(staub);
  let staubT = 0;
  // Jahreszeiten (AAA: die Welt verändert sich übers Jahr): Herbstlaub (Kap. 1–4), Schnee (Dez./Feb., Kap. 5–6),
  // Blüten (März/April, Kap. 7–8). Nur draußen, nur am Tag, leicht und langsam; bei Regen nichts davon.
  const SAISON_N = 140, SAISON_R = 14;
  const saisonPos = new Float32Array(SAISON_N * 3), saisonPh = new Float32Array(SAISON_N);
  for (let k = 0; k < SAISON_N; k++) { saisonPos[k * 3] = (Math.random() - 0.5) * SAISON_R * 2; saisonPos[k * 3 + 1] = Math.random() * 9; saisonPos[k * 3 + 2] = (Math.random() - 0.5) * SAISON_R * 2; saisonPh[k] = Math.random() * 6.28; }
  const saisonGeo = new THREE.BufferGeometry(); saisonGeo.setAttribute('position', new THREE.BufferAttribute(saisonPos, 3));
  const saisonMat = new THREE.PointsMaterial({ size: 0.09, map: TEX_BLATT, alphaTest: 0.4, color: 0xd9822b, transparent: true, opacity: 0, depthWrite: false });
  const saison = new THREE.Points(saisonGeo, saisonMat); saison.frustumCulled = false; saison.visible = false; scene.add(saison);
  const SAISON = { laub: { farbe: 0xd9822b, fall: 0.7, wind: 0.9, groesse: 0.1 }, schnee: { farbe: 0xffffff, fall: 0.55, wind: 0.35, groesse: 0.07 }, blueten: { farbe: 0xf6c1d4, fall: 0.45, wind: 0.8, groesse: 0.07 } };
  let saisonT = 0;
  // Jahreszeit nach dem echten Datum (keine Kapitel mehr): Laub im Herbst, Schnee von Dezember bis Februar, Blüten im April.
  // Deko je Monat (requisiten.js, plaetze mit saison). Für Tests: ?monat=7
  let dekoGesetzt = false;
  {   // Wanduhr über dem Schild der Halle (Kapitel 3: Yusuf schaut dauernd hoch) – zeigt die Spielzeit wie alle Wanduhren
    const rand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 32), new THREE.MeshLambertMaterial({ color: '#2d3d5c' }));
    rand.rotation.x = Math.PI / 2; rand.position.set(46.0, 4.45, -5.8); scene.add(rand);
    const blatt = new THREE.Mesh(new THREE.CircleGeometry(0.31, 32), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    blatt.position.set(46.0, 4.45, -5.765); blatt.name = 'wanduhr'; scene.add(blatt);
  }
  {   // Notausgang-Schild im Gang, an der Decke, zur Tür von 1.04 hin
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const g = cv.getContext('2d');
    g.fillStyle = '#10a04e'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round';
    g.strokeRect(86, 10, 30, 44); g.beginPath(); g.arc(44, 15, 6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(42, 22); g.lineTo(36, 38); g.lineTo(26, 52); g.moveTo(36, 38); g.lineTo(48, 52); g.moveTo(40, 27); g.lineTo(54, 32); g.moveTo(40, 27); g.lineTo(28, 30); g.stroke();
    g.beginPath(); g.moveTo(60, 32); g.lineTo(78, 32); g.moveTo(71, 25); g.lineTo(78, 32); g.lineTo(71, 39); g.stroke();
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const schild = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.03), [0, 1, 2, 3].map(() => new THREE.MeshBasicMaterial({ color: '#0c7a3b' })).concat([new THREE.MeshBasicMaterial({ map: tex }), new THREE.MeshBasicMaterial({ map: tex })]));
    schild.position.set(-20.4, 2.72, -15.9); schild.rotation.y = Math.PI; scene.add(schild);
    const stab = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.02), new THREE.MeshLambertMaterial({ color: '#9aa1ab' })); stab.position.set(-20.4, 3.08, -15.9); scene.add(stab);
  }
  // Jahreszeit zeigen (für das Schulfest im Sommer auch vorübergehend eine andere)
  let saisonAlt = null; const SOMMER = { herbst: false, halloween: false, weihnacht: false, winter: false, fruehling: false, sommer: true };
  function saisonZeigen(W) {
      HERBST_FERN.value = W.herbst ? 1 : 0;
      try { if (natur && natur.saison) natur.saison(W.winter ? 'winter' : W.herbst ? 'herbst' : ''); } catch (e) { /* nur Farbe */ }
      try { winterKleidung(W.winter); } catch (e) { /* nur Kleidung */ }
      try { if (welt.winterBoden) welt.winterBoden(W.winter); } catch (e) { /* nur Boden */ }
      if (req.saison) for (const [k, m] of Object.entries(req.saison)) m.visible = k === 'blueht' ? !W.winter : !!W[k];
  }
  saisonAuf = (art) => { if (art && !SAISON_AN.sommer) { saisonAlt = art; saisonZeigen(SOMMER); } else if (saisonAlt) { saisonAlt = null; saisonZeigen(SAISON_AN); } };
  function saisonTick(dt) {
    if (!dekoGesetzt && req.saison) {
      dekoGesetzt = true; const W = SAISON_AN;
      saisonZeigen(W);
      laubAn = W.herbst; fruehlingAn = W.fruehling;
      if (S && S.merke && S.merke.schneemannBau) schneemann.wiederherstellen(S.merke.schneemannBau);
    }
    const art = MONAT_JETZT === 10 || MONAT_JETZT === 11 ? 'laub' : SAISON_AN.winter ? 'schnee' : MONAT_JETZT === 4 ? 'blueten' : null, A = art && SAISON[art];
    const draussen = !welt.raumBei(steuerung.pos.x, steuerung.pos.z);
    const ziel = laeuft && A && draussen && !saisonAlt && !(sky.night > 0.5) && regenJetzt < 0.1 ? 0.9 : 0;
    saisonMat.opacity = draussen ? saisonMat.opacity + (ziel - saisonMat.opacity) * Math.min(1, dt * 1.2) : 0;
    saison.visible = saisonMat.opacity > 0.02; if (!saison.visible || !A) return;
    saisonMat.color.setHex(A.farbe); saisonMat.size = A.groesse * (art === 'laub' ? 1.4 : 1.1); const tx = art === 'laub' || art === 'blueten' ? TEX_BLATT : TEX_RUND; if (saisonMat.map !== tx) { saisonMat.map = tx; saisonMat.alphaTest = tx === TEX_BLATT ? 0.4 : 0.05; saisonMat.needsUpdate = true; }
    saisonT += dt; const c = camera.position, D = SAISON_R * 2;
    for (let k = 0; k < SAISON_N; k++) {
      const i = k * 3, ph = saisonPh[k];
      saisonPos[i] += (Math.sin(saisonT * 0.7 + ph) * 0.5 + A.wind * 0.4) * dt; saisonPos[i + 1] -= A.fall * (0.7 + 0.3 * Math.sin(ph)) * dt; saisonPos[i + 2] += Math.cos(saisonT * 0.5 + ph) * 0.4 * dt;
      let dx = saisonPos[i] - c.x; if (dx > SAISON_R) saisonPos[i] -= D; else if (dx < -SAISON_R) saisonPos[i] += D;
      let dz = saisonPos[i + 2] - c.z; if (dz > SAISON_R) saisonPos[i + 2] -= D; else if (dz < -SAISON_R) saisonPos[i + 2] += D;
      if (saisonPos[i + 1] < 0.05) saisonPos[i + 1] = 8 + Math.random() * 2;
    }
    saisonGeo.attributes.position.needsUpdate = true;
  }
  function staubTick(dt) {
    const r = welt.raumBei(steuerung.pos.x, steuerung.pos.z), ziel = r && !(sky.night > 0.5) ? 0.22 : 0;
    staubMat.opacity += (ziel - staubMat.opacity) * Math.min(1, dt * 1.5);
    staub.visible = staubMat.opacity > 0.01; if (!staub.visible) return;
    staubT += dt; const c = camera.position, D = STAUB_R * 2;
    for (let k = 0; k < STAUB_N; k++) {
      const i = k * 3, ph = staubPhase[k];
      staubPos[i] += Math.sin(staubT * 0.3 + ph) * 0.05 * dt; staubPos[i + 1] += (Math.sin(staubT * 0.21 + ph * 2) * 0.03 - 0.008) * dt; staubPos[i + 2] += Math.cos(staubT * 0.26 + ph) * 0.05 * dt;
      // um die Kamera herum halten (Teilchen, die zu weit weg sind, tauchen auf der anderen Seite wieder auf)
      let dx = staubPos[i] - c.x; if (dx > STAUB_R) staubPos[i] -= D; else if (dx < -STAUB_R) staubPos[i] += D;
      let dz = staubPos[i + 2] - c.z; if (dz > STAUB_R) staubPos[i + 2] -= D; else if (dz < -STAUB_R) staubPos[i + 2] += D;
      if (staubPos[i + 1] < 0.3) staubPos[i + 1] = 3; else if (staubPos[i + 1] > 3.1) staubPos[i + 1] = 0.4;
    }
    staubGeo.attributes.position.needsUpdate = true;
  }
  // ---------- Fotomodus ----------
  let foto = null;
  const FOTO_FILTER = { warm: 'sepia(.22) saturate(1.25) hue-rotate(-8deg) brightness(1.04)', kalt: 'saturate(.9) hue-rotate(12deg) brightness(1.03) contrast(1.05)', sw: 'grayscale(1) contrast(1.18)', retro: 'sepia(.45) contrast(.9) saturate(1.35) brightness(1.06)' };
  ui.onHof = () => { if (S && hofbau && !imGespraech && !hofbau.film()) hofbau.tafel(camera); };
  ui.onFoto = () => {
    if (foto || !laeuft || imGespraech || ui.ebeneArt() || !spieler || steuerung.brett || steuerung.kameraAus) return;
    const canvas = rr.renderer.domElement;
    foto = { yaw: steuerung.cam.yaw + Math.PI, pitch: 0.18, dist: 3.2, dof: 0.35, filter: '' };   // von vorn auf die Figur
    input.setEnabled(false); steuerung.frei = false; steuerung.kameraAus = true;
    ui.fotoAuf({
      dreh: (dx, dy) => { foto.yaw -= dx * 0.006; foto.pitch = Math.max(-0.12, Math.min(1.25, foto.pitch + dy * 0.004)); },
      zoom: (d) => { foto.dist = Math.max(1.1, Math.min(9, foto.dist + d)); },
      extraPosen: emoteFrei().filter((d) => !['winken', 'jubeln', 'tanzen', 'zucken'].includes(d.wert)).map((d) => ({ p: 'p:' + d.wert, t: d.sy + ' ' + d.name })),   // verdiente Emotes als Foto-Pose
      pose: (a) => { if (a.startsWith('p:')) { steuerung.emote = null; steuerung.emoteBis = 0; spieler.pose && spieler.pose(a.slice(2), 1e5); return; }
        if (spieler.pose) spieler.pose(null); steuerung.emote = a === 'Idle' ? null : a; steuerung.emoteBis = performance.now() + 1e9; },
      filter: (f) => { foto.filter = f; canvas.style.filter = FOTO_FILTER[f] || ''; },
      licht: abend.art, lichter: Object.entries(abend.ZEITEN).map(([k, z]) => ({ k, t: z.sy + ' ' + z.t })), setzeLicht: (k) => { abend.setze(k); ui.lichtMerken(k); },
      dof: (v) => { foto.dof = v; },
      knips: () => {
        rr.render({ night: sky.night * (1 - 0.85 * lampenwarm), time: loop.time, sun: sky.sunDir, sunColor: sky.colors && sky.colors.light });
        const c2 = document.createElement('canvas'); c2.width = canvas.width; c2.height = canvas.height;
        const x = c2.getContext('2d'); x.filter = FOTO_FILTER[foto.filter] || 'none'; x.drawImage(canvas, 0, 0); x.filter = 'none';
        const fs = Math.round(c2.height * 0.026); x.font = '800 ' + fs + 'px system-ui, sans-serif'; x.textAlign = 'right';
        x.fillStyle = 'rgba(0,0,0,.35)'; x.fillText('Annexe Junglinster', c2.width - fs * 1.1 + 1, c2.height - fs * 0.9 + 1);
        x.fillStyle = 'rgba(255,255,255,.88)'; x.fillText('Annexe Junglinster', c2.width - fs * 1.1, c2.height - fs * 0.9);
        try { const a = document.createElement('a'); a.download = 'annexe-foto-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.png'; a.href = c2.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); } catch (e) { /* manche Browser erlauben kein Speichern */ }
        ton('pling'); S.merke.fotos = (S.merke.fotos || 0) + 1; sichern();
      },
      zu: () => { canvas.style.filter = ''; steuerung.emote = null; if (spieler && spieler.pose) spieler.pose(null); steuerung.kameraAus = false; steuerung.frei = true; input.setEnabled(true); foto = null; rr.setDof(0); steuerung.kamera(0.016, true); },
    });
  };
  let eisHof = false;
  let laeuft = false, raumAlt = undefined, klangT = 1, trommelT = 1;
  // Während eines Minispiels auf eigener Fläche (Bandprobe, Tischtennis, Freiwurf) ruht die 3D-Welt fast ganz:
  // sie ist ohnehin verdeckt, und der Takt im Spiel braucht die Rechenzeit.
  let ruheN = 0;
  // Fenster, hinter denen die Welt nur noch jedes 20. Bild gezeichnet wird (Akku, Wärme, flüssiges Tippen). Nicht dabei: Garderobe, Emotes, Titel, Einführung – dort sieht man der Figur zu.
  const RUHIG_BEI = new Set(['beruf', 'knack', 'brief', 'tischrunde', 'radweg', 'knips', 'markt', 'koch', 'rohr', 'kanu', 'feed', 'maler', 'palast', 'ohr', 'morgen', 'gesicht', 'sauber', 'schlaf', 'wunde', 'fokus', 'baby', 'ruhe', 'vortrag', 'regal', 'hundtreff', 'service', 'hemd', 'umzug', 'flug', 'seitenlage', 'bancomat', 'feuer', 'gespraech', 'wohnung', 'fahrschule', 'fuehrer', 'auftritt', 'coiffeur', 'weg', 'apotheke', 'busfahrt', 'globus', 'lux', 'packen', 'kuehl', 'anruf', 'formular', 'besorg', 'beat', 'bruecke', 'fahrt', 'falle', 'herz', 'kasse', 'kueche', 'monat', 'muster', 'robo', 'strom', 'tresor', 'zeigs', 'spiel', 'szene', 'journal', 'handy', 'raus', 'ende', 'laden', 'skills', 'karte', 'kurs', 'blatt', 'blattwahl', 'bericht', 'bild', 'editor', 'ich', 'jahr', 'km', 'lehrer', 'lern', 'merke', 'quiz', 'reihe', 'saege', 'skala', 'sort', 'spielerkarte', 'spind', 'sport', 'woche', 'zimmer', 'brems', 'waesche', 'rad', 'laden', 'notruf', 'band', 'bau', 'augen', 'einkauf']);
  const startbild = createTitelbild({ scene, camera, root, figuren: FIGUREN, lade: (d) => ladePerson(veil, mitWinter(d)), schatten: () => fussSchatten(), ruhig: () => !!ui.wenigBewegung });
  // Wetter: an manchen Tagen Regen (Herbst und Frühling, je Tag ausgewürfelt) – nie Gewitter. Für Tests: ?regen=1
  const REGEN_HEUTE = params.has('regen') || ((SAISON_AN.herbst || SAISON_AN.fruehling) && (new Date().getDate() * 7) % 10 < 3);
  let regenJetzt = 0, regenDa = false; const GRAU = new THREE.Color('#aab4be'), WOLKE = new THREE.Vector3();
  function regenTick(dt) {
    const ziel = laeuft && REGEN_HEUTE ? 1 : 0;
    if (ziel && !regenDa) { regenDa = true; regenJetzt = 1; }   // beim Start regnet es schon, die Sonne „kippt“ nicht
    regenJetzt += (ziel - regenJetzt) * Math.min(1, dt * 0.4);
    if (regenJetzt < 0.01) return;
    const drin = !!welt.raumBei(steuerung.pos.x, steuerung.pos.z);
    try { const u = sky.rain.material.uniforms; u.uAmt.value = drin ? 0 : regenJetzt * 1.9; sky.rain.visible = !drin; u.uCam.value.copy(camera.position); } catch (e) { /* kein Regen im Himmel */ }
    // trüber Himmel: weniger Sonne, weniger Füll-Licht (die Szene wird grauer, nicht dunkel)
    if (sky.sun && sky.sun.isLight) sky.sun.intensity *= 1 - 0.72 * regenJetzt;
    if (sky.sun && sky.sun.shadow) sky.sun.shadow.intensity = 1 - 0.7 * regenJetzt;
    { const D = sky.dome.material.uniforms, k = 0.78 * regenJetzt, d = 1 - 0.72 * (sky.night || 0); D.uTop.value.lerp(WOLKE.set(0.47 * d, 0.53 * d, 0.61 * d), k); D.uMid.value.lerp(WOLKE.set(0.6 * d, 0.65 * d, 0.71 * d), k); D.uHorizon.value.lerp(WOLKE.set(0.74 * d, 0.77 * d, 0.8 * d), k * 0.8); D.uSunVis.value *= 1 - regenJetzt; }
    BODEN_U.uNass.value = regenJetzt; { const o = sky.dome.material.uniforms.uMid.value, u = sky.dome.material.uniforms.uHorizon.value; BODEN_U.uHimO.value.setRGB(o.x, o.y, o.z).convertSRGBToLinear().lerp(GRAU, 0.6 - 0.45 * abend.an); BODEN_U.uHimU.value.setRGB(u.x, u.y, u.z).convertSRGBToLinear().lerp(GRAU, 0.45 - 0.35 * abend.an); }
    sky.kuppel.uRegenW.value = regenJetzt; sky.hemi.intensity *= 1 - 0.15 * regenJetzt; fuellLicht.intensity *= 1 - 0.6 * regenJetzt;
  }
  // Schneefall: an manchen Wintertagen (je Tag ausgewürfelt) – drinnen nicht. Für Tests: ?schnee=1
  const SCHNEE_HEUTE = params.has('schnee') || (SAISON_AN.winter && (new Date().getDate() * 3) % 10 < 4);
  let schneeJetzt = 0;
  function schneeTick(dt) {
    if (!sky.snow) return;
    if (saisonAlt) { schneeJetzt = 0; sky.snow.visible = false; return; } if (buehne3d.aktiv()) schneeJetzt = 0; const ziel = laeuft && SCHNEE_HEUTE && !buehne3d.aktiv() ? 1 : 0;
    schneeJetzt += (ziel - schneeJetzt) * Math.min(1, dt * 0.5);
    if (schneeJetzt < 0.01) { sky.snow.visible = false; return; }
    const drin = !!welt.raumBei(steuerung.pos.x, steuerung.pos.z), u = sky.snow.material.uniforms;
    u.uAmt.value = drin ? 0 : schneeJetzt; sky.snow.visible = !drin; u.uTime.value = performance.now() / 1000; u.uCam.value.copy(camera.position);
  }
  // Tageszeit (Himmel, Laternen, Fenster): Tipp auf die Uhr, Fotomodus oder Einstellungen
  let uhrStand = -1;
  const abend = createAbend({ scene, veil, sky, ABEND, leicht: q.name === 'low', ruhig: () => !!ui.wenigBewegung, pixel: () => rr.renderer.domElement.height,
    uhrZeigen: (h) => { if (!laeuft) return; const m = Math.round(h * 12); if (m === uhrStand) return; uhrStand = m; ui.uhr(h, heute()); uhrenStellen(h); } });
  ui.onUhr = () => { if (!laeuft || foto) return; const z = abend.weiter(); ui.lichtMerken(abend.art); ton('pling'); ui.toast('<b>' + z.sy + ' ' + z.t + '</b><span>Tippe auf die Uhr für die nächste Tageszeit.</span>'); };
  ui.onLicht = (a) => { if (laeuft) abend.setze(a); };
  wucht.start({ scene, camera, root, audio, leicht: q.name === 'low', ruhig: () => !!ui.wenigBewegung, hoehe: () => rr.renderer.domElement.height });
  const loop = createLoop({ render: () => { if (training.aktiv() && !training.aktiv3d()) return;   /* 2D-Training deckt alles ab */ if (training.aktiv3d()) { rr.render({ night: sky.night * (1 - 0.85 * lampenwarm), time: loop.time, sun: sky.sunDir, sunColor: sky.colors && sky.colors.light }); return; } if (ui.ebeneArt && ui.ebeneArt() === 'kurs') return;   /* Kurs-Aktivität deckt alles ab: nichts zeichnen (Akku) */ if (ui.taktRuhe) { if (ui.ebeneArt && ui.ebeneArt() === 'szene') return; ui.taktRuhe = false; } if (ui.ebeneArt && RUHIG_BEI.has(ui.ebeneArt()) && !buehne3d.aktiv() && (ruheN++ % 20)) return; schnitt.pruefe(); wucht.vor(); zeichneBild(); wucht.nach(); schnitt.danach(); }, glatt: true });
  loop.add(() => input.beginFrame(), { order: -100, always: true });
  loop.add((dt) => {
    // Titelbild: langsame Kamerafahrt um die Schule (AAA: lebendiges Menü statt Standbild); bei „Weniger Bewegung“ fest
    if (!laeuft) { windZeit.value += dt; WOLKEN.value += dt; startbild.tick(Math.min(dt, 0.1)); for (const x of statisten) if (x.f && x.f.group.visible && x.f.group.position.distanceToSquared(camera.position) < 2000) x.f.update(dt); return; }
    windZeit.value += dt; WOLKEN.value += dt; staubTick(dt); saisonTick(dt);
    // Im Spiel führt das Spiel die Kamera: wer direkt vor der Linse steht, ist so lange unsichtbar
    { const im = steuerung.kameraAus && !foto; for (const x of statisten) { const g = x.f.group, d = im ? Math.hypot(g.position.x - camera.position.x, g.position.z - camera.position.z) : 99; if (x.linse) { if (d > 2.1) { x.linse = false; if (!x.weg) g.visible = true; } else g.visible = false; } else if (d < 1.7 && g.visible) { x.linse = true; g.visible = false; } } }
    wucht.tick(dt); dt = wucht.zeit(dt);   // Treffer-Stopp: Spiele laufen für einen Moment fast nicht
    steuerung.update(dt);
    // Schärfentiefe im Gespräch: scharf auf die Person im Bild, Hintergrund weich (wie Kino-Szenen)
    if (foto) {   // Fotomodus: Kamera kreist um die eigene Figur
      const p = steuerung.pos, cp = Math.cos(foto.pitch);
      camera.position.set(p.x - Math.sin(foto.yaw) * cp * foto.dist, Math.max(0.25, 1.15 + Math.sin(foto.pitch) * foto.dist), p.z - Math.cos(foto.yaw) * cp * foto.dist);
      camera.lookAt(p.x, 1.15 - Math.min(0.3, foto.dist * 0.04), p.z);
      rr.setDof(foto.dof, foto.dist);
    } else rr.setDof(0);
    buehne3d.tick(dt);
    training.tick(dt);
    tt3d.tick(dt);
    if (korbSpiel) korbSpiel.tick(dt);
    streetball.tick(dt); basket5.tick(dt); volley4.tick(dt); darts.tick(dt); rennen.tick(dt);
    if (skateTick) skateTick(dt);
    if (fahrt) fahrtTick(dt);
    if (volley.aktiv() && imGespraech) volley.beenden(); else if (laeuft && !ui.ebeneArt()) volley.tick(dt);
    if (elfmeter.aktiv() && imGespraech) elfmeter.beenden(); else if (laeuft && !ui.ebeneArt()) elfmeter.tick(dt);
    if (schneeball.aktiv() && imGespraech) schneeball.beenden(); else if (laeuft && !ui.ebeneArt()) schneeball.tick(dt);
    if (ballrunde.aktiv() && imGespraech) ballrunde.beenden(); else if (laeuft && !ui.ebeneArt()) ballrunde.tick(dt, Math.hypot(steuerung.pos.x - BALLRUNDE.x, steuerung.pos.z - BALLRUNDE.z) < 45);
    if (laeuft && !ui.ebeneArt()) kicker3d.tick(dt);
    if (laeuft && !ui.ebeneArt() && !kicker3d.aktiv()) { const p = steuerung.pos; kicker3d.demoTick(dt, Math.hypot(p.x - KICKER_TISCH.x, p.z - KICKER_TISCH.z) < 9 && statisten.some((x) => x.d.kickerSeite && x.f.group.visible)); }
    if (laeuft && !ui.ebeneArt()) billard.tick(dt);
    if (laeuft && Math.hypot(steuerung.pos.x - REKORD_TAFEL.x, steuerung.pos.z - REKORD_TAFEL.z) < 14) rekordTafel();
    if (laeuft && !ui.ebeneArt() && !billard.aktiv()) { const p = steuerung.pos; billard.demoTick(dt, Math.hypot(p.x - BILLARD_TISCH.x, p.z - BILLARD_TISCH.z) < 9 && statisten.some((x) => x.d.billardSeite && x.f.group.visible)); }   // Gespräch beginnt: Runde endet; Menü offen: Pause
    verkehr.tick(dt, imGespraech || !laeuft);
    haustier.tick(dt, !!(laeuft && S && spieler && spieler.group.visible));
    if (laeuft && hofbau && S) { if (hofStand !== S) { hofStand = S; hofbau.alles(); } hofbau.tick(dt); }
    if (laeuft && bodenweg && !ui.ebeneArt()) bodenweg.tick(dt);
    if (laeuft && fangen && !ui.ebeneArt()) fangen.tick(dt);
    if (laeuft && posten && !ui.ebeneArt()) posten.tick(dt);
    if (laeuft) laternen.tick(dt);
    schneemann.tick(dt, SAISON_AN.winter);
    if (eisbahn) eisbahn.tick(dt, SAISON_AN.winter && !saisonAlt, statisten);
    laub.tick(dt, laubAn);
    pfuetzen.tick(dt, fruehlingAn || regenJetzt > 0.3);
    if (wiese) wiese.tick(dt, { camera, fuss: steuerung.pos, an: !SAISON_AN.winter && rr.qualityName !== 'low' });
    spur.tick(dt, !!(laeuft && S && spieler && spieler.group.visible && !imGespraech && !steuerung.kameraAus));
    if (blasen.length) blasenTick(dt);
    if (spieler && spieler.poseAktiv && steuerung.tempo > 1.2) spieler.pose(null);   // losgelaufen: Emote endet
    if (laeuft) garderobePruefen(dt);
    if (laeuft && S && (pokalUhr -= dt) <= 0) { pokalUhr = 3; pokaleTick(); }
    if (S && laeuft && !elfmeter.aktiv() && !fussball5.aktiv()) fussball.tick(dt);
    fussball5.tick(dt);
    if (wegTick) wegTick();
    if (spieler) {
      // die eigene Figur schaut zur nächsten Person vor ihr (nicht beim Skaten)
      spielerBlickV = spielerBlickV || new THREE.Vector3();
      let ziel = null;
      if (!steuerung.brett) { let bd = 3.2; for (const x of statisten) { if (x.weg || !x.f.group.visible) continue; const g = x.f.group.position, dd = Math.hypot(g.x - steuerung.pos.x, g.z - steuerung.pos.z); if (dd < bd) { bd = dd; ziel = g; } } }
      spieler.blick(ziel ? spielerBlickV.set(ziel.x, 1.5, ziel.z) : null);
      spieler.update(dt);
    }
    // Mitspielende in Minispielen (Volleyball, Elfmeter, Kicker, Billard) bewegen sich – Tischtennis macht das selbst
    if (!tt3d.aktiv()) for (const f of Object.values(ttFiguren)) if (f.group.parent) f.update(dt);
  }, { order: -50, always: true });
  let rundZellen = null;
  loop.add((dt, t) => {
    // Andere Schülerinnen und Schüler: Bewegungen (statistenBewegen), Ausblenden außerhalb des Bildes
    const p = steuerung.pos;
    ausschnittNeu();
    weitsicht(weitListe ? Math.ceil(weitListe.length / 12) : 0);   // alle ~12 Bilder einmal ganz durch
    statistenBewegen(dt);
    hund.tick(dt, Math.hypot(steuerung.pos.x - hund.pos.x, steuerung.pos.z - hund.pos.z) < 3.2);
    if (natur) natur.sicht(camera, !!welt.raumBei(camera.position.x, camera.position.z));
    // Requisiten-Zellen nach Entfernung: drinnen nur die Nähe (Wände verdecken den Rest), draußen bis 150 m
    const sprung = !reqOrt || reqOrt.distanceTo(camera.position) > 5;   // nach einem Ortswechsel sofort, nicht erst nach 12 Bildern
    if (((reqSichtTakt = (reqSichtTakt + 1) % 12) === 0 || sprung) && req.mesh) { reqOrt = (reqOrt || new THREE.Vector3()).copy(camera.position);
      const drin = !!welt.raumBei(camera.position.x, camera.position.z), max = drin ? 45 : 150;
      for (const m of req.mesh.children) { const bs = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); m.visible = bs.center.distanceTo(camera.position) - bs.radius < (m.name === 'requisiten-innen' ? 26 : max); }
      // runde Innenteile (Stühle, Lampen, Instrumente): draußen nur, was nah hinter den Fenstern steht
      rundZellen = rundZellen || welt.gruppe.children.filter((m) => m.name === 'welt-rund');
      for (const m of rundZellen) { const bs = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); m.visible = bs.center.distanceTo(camera.position) - bs.radius < 24; }
    }
    tiere.update(dt, t, { night: sky.night || 0, onGerd: () => {
      if (!S || imGespraech) return;
      const n = S.merke.gerd = (S.merke.gerd || 0) + 1; sichern();
      const G = ['Gerd. Die Taube. Mit Partyhut. Niemand weiß, warum.', 'Gerd guckt dich an. Du guckst Gerd an. Gerd gewinnt.', 'Gerd fliegt nie weg. Gerd hat keine Angst. Vor nichts.', 'Gerd pickt an deinem Schuh. Ihr seid jetzt Freunde.', 'Gerd hat heute einen schlechten Tag. Man sieht es am Hut.', 'Gerd hat einen Fan-Club. Er weiß es nicht.'];
      ui.toast('<b>🐦 Gerd</b><span>' + G[(n - 1) % G.length] + '</span>', 'ly-t-herz'); ton('pling');
    } });
    laufZeit = steuerung.laeuft ? laufZeit + dt : Math.max(0, laufZeit - dt * 4);
    tippTick(dt); schritte.tick(dt); if (S) besorgung.tick(dt);
    ui.auftragRuhe && ui.auftragRuhe(laufZeit > 5 && !ui.einstellungen().vorlesen);
    if (!laeuft) return;
    // Raum
    const raum = welt.raumBei(p.x, p.z);
    const rid = raum ? raum.id : null;
    { const n = !rid && !!eisbahn && eisbahn.an() && steuerung.pos.z < -30 && Math.abs(steuerung.pos.x) < 30; if (n !== eisHof) { eisHof = n; if (rid === raumAlt && !wegTick) auftragZeigen(rid); } }   // Innenhof im Winter: Eisbahn
    if (rid !== raumAlt) { if (raumAlt !== undefined) ui.raum(raum ? raum.name : 'Schulhof'); raumAlt = rid; raumHall(rid); if (!wegTick) { auftragZeigen(rid); ortTipp(rid); } }   // Wegsuche: Anweisung bleibt stehen
    raumLicht.intensity += ((raum ? 1.15 + 0.8 * ABEND.value : 0) - raumLicht.intensity) * Math.min(1, dt * 3); RAUMGLUT.value = ABEND.value * Math.max(raum ? 0.5 : 0.3, 1 - raumLicht.intensity / 1.15);
    // Geräusche: draußen Wind und Vögel (am Tag), auf dem Hof Stimmen; drinnen leise, in der Kantine Geschirr. Kein Meer.
    // Stimmengewirr: je mehr Leute in der Nähe, desto lauter (Kantine, Gang, Hof in der Pause)
    let nah = 0; { const sp = steuerung.pos; for (const x of statisten) { if (x.weg) continue; const g = x.f.group.position; if (Math.abs(g.x - sp.x) < 14 && Math.abs(g.z - sp.z) < 14) nah++; } }
    const gewirr = Math.min(1, nah / 7) * (raum ? 1 : 0.6) * (sky.night > 0.5 ? 0.2 : 1);
    audio.setAmbience({ waves: 0, wind: regenJetzt > 0.05 ? (raum ? 0.12 : 0.85) * regenJetzt : (raum ? 0 : 0.35), birds: raum || regenJetzt > 0.3 ? 0 : 1, day: 1 - (sky.night || 0), night: raum ? 0 : (sky.night || 0), crowd: gewirr });
    audio.update();
    // Musik folgt dem Ort; im Gespräch werden Musik und Umgebung leiser (Ducking), damit man die Worte hört
    if (laeuft) musik.setRegion(raum ? (raum.id === 'kantine' ? ['strand', 'markt', 'glimmer', 'leuchtturm'][(S && S.merke && S.merke.jugendhausMusik) || 0] : 'annexeDrinnen') : 'annexeHof');
    { const d = imGespraech ? 0.55 : 0; if (Math.abs(d - (audio._duck || 0)) > 0.01) { audio._duck = d; try { audio.setDucking(d); } catch (e) { /* alt */ } } }
    musik.update();
    klangT -= dt;
    if (klangT <= 0) {
      klangT = 0.7 + Math.random() * 0.9;
      if (!raum && p.z > -2 && p.z < 40 && Math.abs(p.x) < 46 && !(sky.night > 0.5)) audio.play('stimmen');
      else if (rid === 'kantine') audio.play('geschirr');
    }
    // Noor übt im Musikraum (Stammgast): leiser Rhythmus, im Flur des Neubaus noch zu hören
    trommelT -= dt;
    if (trommelT <= 0) { trommelT = 2.4 + (Math.random() < 0.35 ? 2.4 : 0); if ((rid === 'musik' || rid === 'neubauFlur') && !(sky.night > 0.5)) audio.play(rid === 'musik' ? 'trommel' : 'trommelLeise'); }
    // Ansprechen: Dinge, Mitschüler (winken), Haustier, Bonbon
    const frei = !imGespraech && !steuerung.brett && !quizLauf();
    iaNah = frei ? ia.naechste(p) : null;
    if (!iaNah && frei && haustier.art && Math.hypot(p.x - haustier.pos.x, p.z - haustier.pos.z) < 1.3) { const t = gdDing(S.garderobe.an.tier); iaNah = { tu: 'tier', text: (t ? tierName(t.name) : 'Tier') + ' streicheln' }; }
    if (!iaNah && frei && Math.hypot(p.x - hund.pos.x, p.z - hund.pos.z) < 1.9) iaNah = { tu: 'hund', text: 'Bonbon streicheln', x: hund.pos.x, z: hund.pos.z };
    if (!iaNah && frei && !(eisbahn && eisbahn.aktiv())) { const st = statistNah(p); if (st) iaNah = { tu: 'statist', text: 'Winken', st, x: st.p.x, z: st.p.z }; }
    const imMinispiel = ballrunde.aktiv() || volley.aktiv() || elfmeter.aktiv() || schneeball.aktiv() || kicker3d.aktiv() || billard.aktiv() || rennen.aktiv() || kickerAn;
    ui.hinweis(imMinispiel ? null : iaNah ? iaNah.text : null);
    if (!imGespraech && !gesperrt() && (input.state.actionTap || input.state.action) && iaNah) aktion(iaNah);
    ui.update();
  }, { order: -10, always: true });
  let draussen = 0;   // Tageslicht im Freien: Sonne kräftiger und wärmer, Schatten tiefer und kühler
  loop.add((dt, t) => { camera.updateMatrixWorld(); sky.update(dt, t, camera, steuerung.pos, veil); sky.cloudMat.emissiveIntensity = 0.62 - 0.42 * (sky.night || 0); fuellLicht.intensity = 0.95 * Math.max(0, Math.min(1, sky.sunDir.y * 3)); abend.zone(steuerung.pos.z); abend.update(dt, t, !welt.raumBei(camera.position.x, camera.position.z)); sky.hemi.intensity *= abend.aufhellen(); { const tg = Math.max(0, Math.min(1, sky.sunDir.y * 4)), w = tg * (rennen.aktiv() || welt.raumBei(camera.position.x, camera.position.z) ? 0 : 1); draussen += (w - draussen) * Math.min(1, dt * 4); const k = [1.27, 0.75, 0.52]; sky.sun.intensity *= 1 + (k[0] - 1) * draussen; sky.hemi.intensity *= 1 + (k[1] - 1) * draussen; fuellLicht.intensity *= 1 + (k[2] - 1) * draussen; if (!SAISON_AN.winter) { sky.sun.color.r *= 1 + 0.05 * draussen; sky.sun.color.b *= 1 - 0.13 * draussen; } } { const tag = Math.max(0, Math.min(1, sky.sunDir.y * 3 + 0.1)), f = 0.16 + 0.84 * tag; hofBrunnen.userData.zeit.value = t; DRINNEN.value = welt.raumBei(camera.position.x, camera.position.z) && camera.position.y < 9 ? 1 : 0; SONNE_INNEN.value.w = tag * (1 - 0.75 * regenJetzt); lampenwarm += ((DRINNEN.value || welt.raumBei(steuerung.pos.x, steuerung.pos.z) ? 1 : 0) * ABEND.value - lampenwarm) * Math.min(1, dt * 4); if (lampenwarm > 0.01) { sky.hemi.color.lerp(WARM_O, 0.88 * lampenwarm); sky.hemi.groundColor.lerp(WARM_U, 0.85 * lampenwarm); sky.sun.intensity *= 1 - 0.7 * lampenwarm; const vu = veil.uniforms; if (vu && vu.uGradeGain) { vu.uGradeGain.value.lerp(GAIN_W, 0.95 * lampenwarm); vu.uGradeLift.value.multiplyScalar(1 - 0.8 * lampenwarm); } } { const o = sky.dome.material.uniforms.uMid.value, u = sky.dome.material.uniforms.uHorizon.value; HIMMEL.oben.value.setRGB(o.x, o.y, o.z).convertSRGBToLinear(); HIMMEL.unten.value.setRGB(u.x, u.y, u.z).convertSRGBToLinear(); } welt.fern.material.color.setRGB(f, f, 0.24 + 0.76 * tag); } regenTick(dt); schneeTick(dt); veil.update(dt, t); }, { order: 0, always: true });   // Wolken heller: keine dunklen Unterseiten
  loop.add(() => input.endFrame(), { order: 100, always: true });
  loop.start();

  await schritt(0.8, 'Die Schule füllt sich …');
  await statistenLaden();
  steuerung.hindernisse = statisten.map((x) => x.h);   // man läuft nicht durch andere hindurch
  await schritt(0.9, 'Gleich geht es los …');
  // Start: immer in der Eingangshalle, große Pause (der Hof ist voll), kein Vorspann, keine Geschichte
  const PAUSE_UHR = 10.25;
  async function los(neu, figur, name, module) {
    if (neu) { S = neuerStand(name, figur); if (module) for (const [f, n] of Object.entries(module)) if (n >= 1) fachStand(f).modul = n; sichern(); }
    await spielerFigur(S.figur);
    startbild.weg(); laeuft = true;
    abend.setze(ui.einstellungen().licht || 'tag', true); ui.uhr(abend.ZEITEN[abend.art].h, heute()); uhrenStellen(abend.ZEITEN[abend.art].h);
    const h = welt.orte.halle; steuerung.teleport(h.x, h.z, h.yaw); steuerung.kamera(0.016, true); weitsichtAlle();
    steuerung.frei = true; input.setEnabled(true);
    raumAlt = undefined; auftragZeigen('halle');
    // Serie (10.12.2026): Schultage in Folge – Samstag/Sonntag zählen zum Freitag, unterbrechen also nichts. Nur eine freundliche Meldung, keine Strafe.
    try {
      const M = S.merke, schultag = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); while (x.getDay() === 0 || x.getDay() === 6) x.setDate(x.getDate() - 1); return x; };
      const heute = schultag(new Date()), vor = new Date(heute); vor.setDate(vor.getDate() - 1); const vorher = schultag(vor);
      const k = heute.toDateString();
      if (M.serieTag !== k) {
        M.serie = M.serieTag === vorher.toDateString() ? (M.serie || 1) + 1 : 1; M.serieTag = k; M.serieMax = Math.max(M.serieMax || 0, M.serie); sichern();
        if (M.serie >= 2) setTimeout(() => ui.toastLeise('<b>🔥 ' + M.serie + ' Schultage in Folge</b><span>' + (M.serie === M.serieMax && M.serie >= 3 ? 'Deine längste Serie bisher!' : 'Schön, dass du wieder da bist.') + '</span>', 'ly-t-ent'), 6000);
      }
    } catch (e) { /* egal */ }
    setTimeout(() => { try { const c = sportChallenge(); if (c && !c.erledigt && S.merke.sportChGezeigt !== S.merke.sportChTag) { S.merke.sportChGezeigt = S.merke.sportChTag; sichern(); ui.toastLeise('<b>🏅 Sport-Challenge heute</b><span>' + c.ch[2] + ' ' + c.ch[3] + '</span>'); } } catch (e) { /* egal */ }
      setTimeout(() => { try { const rv = ia.rivaleHeute && ia.rivaleHeute(); if (rv && !rv.geschafft && S && S.merke.rivaleGezeigt !== rv.id + rv.tu + new Date().getDate()) { S.merke.rivaleGezeigt = rv.id + rv.tu + new Date().getDate(); sichern(); ui.toastLeise('<b>🔥 ' + rv.name + ' fordert dich heraus!</b><span>' + rv.sy + ' ' + rv.spiel + ' · ' + rv.ort + '</span>'); } } catch (e) { /* egal */ } }, 9000); }, neu ? 60000 : 9000);
    if (neu && !(S.merke && S.merke.einfGesehen)) setTimeout(function einf() { if (S.merke.einfGesehen) return; if (ui.ebeneArt() || steuerung.kameraAus || imGespraech || !steuerung.frei || steuerung.fremd) { setTimeout(einf, 1500); return; } schritte.start(); }, 900);
    sichern();
  }

  // Tests
  window.LYCEE = { training, testJetons: params.has('test') ? (n, w) => jetons(n, w) : undefined, ...(params.has('test') ? { testSichern: () => sichern(), testFrei: () => freigeschaltet(S), testSchwer: (i, g) => schwer(i, g) } : {}), klassenTurnier, wucht, amTisch: (a, p) => amTisch(a, p, (o) => (a === 'kicker' ? kicker3d : billard).spiel(o)), ttSpiel,
    startbild, get zustand() { return S; }, get imGespraech() { return imGespraech; },
    welt, steuerung, sky, camera, scene, req, ui, rr, km,
    ladePerson: (d) => ladePerson(veil, mitWinter(d)), winterKleidung, get gerd() { return tiere.gerdInfo; },   // Test: Figuren und Winterkleidung ansehen
    teleport: (ort, yaw) => { const o = typeof ort === 'string' ? welt.orte[ort] : ort; steuerung.teleport(o.x, o.z, yaw !== undefined ? yaw : o.yaw); steuerung.kamera(0.016, true); weitsichtAlle(); },
    get weitsicht() { return { teile: weitListe ? weitListe.length : 0, aus: weitAus }; },
    schritte, besorgung, hin, REISEZIELE, freieStelle, los, audio, SITZ, input, lernOrt, auftragZeigen, brett: brettZeigen, auftragStarten, meinJahr: () => meinJahrZeigen(), saison: SAISON_AN,
    daten: { STATISTEN, BLAETTER, MATHE, LEKTIONEN }, ia, aktion, haustier, spur, get hofbau() { return hofbau; }, get bodenweg() { return bodenweg; }, get fangen() { return fangen; }, get posten() { return posten; }, laternen, schneemann, eisbahn, laub, pfuetzen, pokale, gdPruefen: (dt = 5) => garderobePruefen(dt),
    emote: (a, o) => emoteSpielen(a, o), anziehen: (id) => gleichAnziehen(id), umbau: async () => { const p = steuerung.pos.clone(), y = spieler.group.rotation.y; await spielerFigur(S.figur); spieler.group.position.copy(p); spieler.group.rotation.y = y; },
    emoteFrei: () => emoteFrei().map((d) => d.wert), leuteAntworten, kicker3d, billard, garderobe: () => S && S.garderobe, get iaNah() { return iaNah && iaNah.tu; },
    tt3d, fussball, volley, volley4, volleySpiel, verkehr, elfmeter, ballrunde, schneeball, schneeSpiel, streetball, streetballSpiel, basket5, basket5Spiel, korbSpiel, fussball5, fussball5Spiel, darts, dartsSpiel, rennen, rennenSpiel, skateWahl, snowSpiel, get fahrt() { return fahrt; }, get spieler() { return spieler; }, get statisten() { return statisten; }, musik,
  };

  onProgress(1, '');
  if (test && params.get('start')) { await los(true, +(params.get('figur') || 0), 'Sam'); return window.LYCEE; }
  const lehrer = () => ui.lehrer({ paket, bereinige,
    speichern: (b) => { speicherePaket(b); paket = b; },
    zuruecksetzen: () => { speicherePaket(null); paket = GRUNDPAKET; } });
  ui.speicherName = () => speicherName();
  const plaetze = () => [1, 2, 3].map((p) => { const s2 = lies(p); return s2 && s2.name ? { name: s2.name, jetons: s2.jetonsGesamt || 0, zeit: s2.zeit || 0 } : null; });
  // Startmenü „🎟 Code eingeben“: Training oder Kompass sofort, ohne in die Schule zu gehen. Danach zurück zum Startmenü.
  async function codeModus(w) {
    if (w.neu) { S = neuerStand(w.name, w.figur); sichern(); }
    if (!S) return;
    kmApi.titelModus = true;
    try {
      km.fenster();
      // fertig, wenn kein Fenster und keine Aktivität mehr offen ist (kurz stabil, damit Übergänge nicht zählen)
      for (let ruhig = 0; ruhig < 3;) { await new Promise((r) => setTimeout(r, 250)); ruhig = ui.ebeneArt() || km.kursOffen() ? 0 : ruhig + 1; }
    } finally { kmApi.titelModus = false; }
  }
  let w;
  for (;;) {
    w = await ui.titel({ gespeichert: !!(S && S.name), figuren: FIGUREN, buehne: startbild, lehrer, platz, plaetze,
      wechsle: (p) => { platz = p; try { localStorage.setItem('lycee.platz', String(p)); } catch (e) { /* privat */ } S = neuStart(lies()); return !!(S && S.name); } });
    if (!w.code) break;
    await codeModus(w);
  }
  if (w.weiter) await los(false);
  else await los(true, w.figur, w.name, w.module);
  return window.LYCEE;
}
