// Lycée-Simulator – Kern: baut Bild (Renderer mit Kontur/Bloom, gemalter Himmel, Toon-Material), Welt, Möbel, Menschen und
// lässt die Geschichte laufen (geschichte.js). Gespeichert wird nur im Browser („lycee.stand“), nichts geht ins Netz.
// Für Tests: window.LYCEE (zustand, schritt(i), teleport(ort), rede(id), gespraechLaeuft).
import { ABZEICHEN, neuePassAbzeichen } from './pass.js';
import { createTiere } from './tiere.js';
import * as THREE from 'three';
import { createEvents } from '../engine/events.js';
import { createLoop } from '../engine/loop.js';
import { createInput } from '../engine/input.js';
import { createAudio } from '../engine/audio.js';
import { createMusic, THEMES as MUSIK_THEMEN } from '../engine/music.js';
import { createSpeech } from '../engine/speech.js';
import { createRenderer, detectQuality } from '../engine/renderer.js';
import { createVeil } from '../world/veil.js';
import { createSky } from '../world/sky.js';
import { lambertVC } from '../world/landmarks.js';
import { baueWelt } from './welt.js';
import { baueRequisiten, stelle } from './requisiten.js';
import { baueNatur } from './natur.js';
import { STAMM, stammSzene, stammPlan } from './stammgaeste.js';
import { ORTE_UMLAND, DORF_DEKO, tagTextur, wandbild } from './dorf.js';
import { SIT_LEUTE, SZENEN, sitSichtbar, sitOffen, SIT_ZONEN, lichtung, laden, graffiti, halle, wette, kiste, vape, link, video, fest, spiel, dach, fundkiste, CHAT_NAMEN, zurueckbringen, sitSaetze, sitRueckblick, sitAntwortenOffen, SEPAS_NACH, sepasThemen, zaun, roller, witz } from './situationen.js';
const SIT_FN = { wald: lichtung, laden, graffiti, halle, wette, kiste, vape, link, video, fest, spiel, dach, fundkiste, zaun, roller, witz };
import { createHund, HUND_ERSTMAL, HUND_MOMENTE } from './hund.js';
import { ladePerson, namensschild, SITZ } from './figuren.js';
import { fussSchatten, WOLKEN } from './texturen.js';
import { createHandschlag, HANDSCHLAEGE } from './handschlag.js';
import { createTischtennis } from './tt3d.js';
import { createFussball } from './ball.js';
import { createVolleyball } from './volley.js';
import { createVerkehr } from './verkehr.js';
import { createElfmeter } from './elfmeter.js';
import { createSticker } from './sammeln.js';
import klingelWav from './toene/fahrradklingel.wav';
import schussOgg from './toene/ballschuss.ogg';   // Kenney Impact Sounds (CC0)
import baggerOgg from './toene/baggern.ogg';
import landungOgg from './toene/landung.ogg';
import pfostenOgg from './toene/pfosten.ogg';   // „Rotating Bicycle Bell“, opengameart.org, CC0
import { createZufall } from './zufall.js';
// Das Schuljahr vergeht: Monat auf der Zeitkarte (die Kapitel liegen Wochen auseinander, nicht direkt hintereinander)
const MONAT = { 1: 'September', 2: 'November', 3: 'November', 4: 'Dezember', 5: 'Januar', 6: 'Januar', 7: 'Juni', 8: 'Juni', 9: 'Juli', 10: 'Juli' };   // Kalender der Storyline 7e
import { createInteraktionen } from './interaktion.js';
import { createKicker3d } from './kicker3d.js';
import { createBillard } from './billard.js';
import { kevinRennt } from './arcade.js';
import { createBotengang } from './botengang.js';
import { createKursMissionen, KM_CREW } from './kursmission.js';
import { createBuchstaben } from './buchstaben.js';
import { tanzSpiel } from './tanz.js';
import { createDosen } from './dosen.js';
import { GARDEROBE, ARTEN as GD_ARTEN, freigeschaltet, levelVon, fortschritt } from './garderobe.js';
import { shopSperre } from './shop.js';
import { createSpur } from './spur.js';
import { createSchneemann } from './schneemann.js';
import { createLaubhaufen } from './laubhaufen.js';
import { createPfuetzen } from './pfuetzen.js';
import { createPokale } from './pokale.js';
import { createSchatzsuche, jagdFund, JAGD, TIPP_NACH } from './schatzsuche.js';
import { createHaustier } from './haustier.js';
import { herausforderungPruefen } from './herausforderungen.js';
import { AUFGABEN, aufgabenFuer, aufgabenStand } from './wochenaufgaben.js';
import { FAEDEN } from './faeden.js';
import { BOEGEN } from './boegen.js';
import { muster } from './muster.js';
import { GEDAECHTNIS, RUF, BELAUSCHT } from './gedaechtnis.js';
import { PLAUDERN, BANK } from './stimmen.js';
import { DEUTSCH, deutschBlatt } from './deutsch.js';
import { LEKTIONEN } from './lektionen.js';
import { CHARAKTER, GLEICHALTRIGE, GRUSS, GRUSS as FREUND_GRUSS, GRUENDE, nachricht, profil, stufe } from './freunde.js';
import { BLAETTER } from './blaetter.js';
import { MATHE, matheBlatt } from './mathe.js';
import { createSteuerung } from './steuerung.js';
import { createUI } from './ui.js';
import { situationen } from './situation.js';
import { mechaniken } from './mechanik.js';
import { mechanikenK5 } from './mechanik5.js';
import { mechanikenK6 } from './mechanik6.js';
import { FACHLEHRER, PERSONAL } from './story/personal.js';
import { FR_LEKTIONEN } from './story/fachstunden.js';
if (!(LEKTIONEN.francais || []).length) LEKTIONEN.francais = FR_LEKTIONEN;   // Französisch fürs Spiel (handgeschrieben, story/fachstunden.js)
import { tunN2, ORTE_N2, RUECKBLICK_N2 } from './story/kapitel2.js';
import { tunN1, RUECKBLICK_N1 } from './story/kapitel1.js';
import { fotoSpeichern, fotosLaden, fotosLoeschen } from './fotoablage.js';
import { tunN3, ORTE_N3, RUECKBLICK_N3 } from './story/kapitel3.js';
import { tunN4, ORTE_N4, RUECKBLICK_N4 } from './story/kapitel4.js';
import { tunN5, ORTE_N5, RUECKBLICK_N5 } from './story/kapitel5.js';
import { tunN6 } from './story/kapitel6.js';
import { tunN7 } from './story/kapitel7.js';
import { tunN8 } from './story/kapitel8.js';
import { tunN9 } from './story/kapitel9.js';
import { tunN10 } from './story/kapitel10.js';
import { chronik, chronikKern, GESPRAECH, GESPRAECH_ZUSATZ, SKILLKURZ } from './story/chronik.js';
import { createKorbSpiel } from './korb3d.js';
import { baerAnhaenger } from './anhaenger.js';
import { SCHRITTE, GESPRAECHE, LEUTE, STAERKEN, BINGO, GEHEIMNISSE, SPRECHER, KAPITEL, KAPITEL_MODUL } from './geschichte.js';
import { ORTE2, CHAT, CHAT5, ichBotschaftThema } from './kapitel2.js';
import { ORTE3, saegeFolgen } from './kapitel3.js';
import { ORTE4, IMMER, SCHLICHTEN } from './kapitel4.js';
import { ORTE6, LEITER } from './kapitel6.js';
import { DURCHSAGEN } from './welttexte.js';
import { installSkillsRaum } from './skillsraum.js';
import { JETON, ANGEBOTE, alleDinge } from './belohnungen.js';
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
const kapName = (k) => 'Kapitel ' + k + ' · ' + KAPITEL[k];
const FREI = { titel: 'Freies Herumlaufen', ziel: 'Schau dich in der Schule um. Das nächste Kapitel kommt bald.' };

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
  const veil = createVeil({ events, audio, zones: [] });
  veil.setBaseOverride(0); veil.uniforms.uVeilStrength.value = 0;
  const material = lambertVC(veil, 'lycee', { ramp: 'props' });
  const materialInnen = lambertVC(veil, 'lycee-innen', { ramp: 'props' });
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
  const welt = baueWelt({ material, materialInnen, materialLaub });
  // Nächster echter Sitz (Stuhl, Bank, Kübelrand): Figuren sitzen AUF etwas – mit dessen Höhe und Richtung
  const sitzSuche = (x, z, r = 1.3) => { let best = null, bd = r; for (const q of welt.sitze || []) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = q; } } return best; };
  Object.assign(welt.orte, ORTE2, ORTE3, ORTE4, ORTE6, ORTE_N3, ORTE_UMLAND, ORTE_N2, ORTE_N4, ORTE_N5);
  let paket = ladePaket();   // Aufgaben der Lehrperson (Phase 2) oder Grundaufgaben
  scene.add(welt.gruppe);
  const sky = createSky({ scene, renderer: rr.renderer, audio, quality: { ...q, shadowSize: Math.min(q.shadowSize || 0, 2048), shadowSpan: 28 }, events });
  sky.time.paused = true;
  sky.setStorm(0);   // der Himmel der Insel hat ein Gewitter am Rand – im Lycée nicht
  scene.fog.near = 90; scene.fog.far = 420;
  // Innenräume: weiches Raumlicht, sobald man drin ist (das Dach wirft sonst alles in Schatten)
  const raumLicht = new THREE.HemisphereLight(0xfff6e6, 0xe8dcc6, 0); scene.add(raumLicht);
  // Aufhelllicht von Norden: Schattenseiten der Gebäude (Hofseite) werden nicht fast schwarz
  const fuellLicht = new THREE.DirectionalLight(0xfff1dc, 0.9); fuellLicht.position.set(-30, 40, -90); scene.add(fuellLicht);

  await schritt(0.35, 'Tische und Stühle …');
  const req = await baueRequisiten({ welt, material, scene });
  let natur = null;
  try { natur = await baueNatur({ welt, scene, veil, windZeit, wenig: q.name === 'low' }); } catch (e) { console.warn('Natur', e); }
  const bus = req.eigene.bus;
  let reqSichtTakt = 0;

  await schritt(0.6, 'Die Klasse kommt …');
  const ui = createUI({ root, input, speech });
  situationen(ui, { name: () => 'Du', ersetze: (t) => ersetze(t), speech, ton: (a) => ton(a) });
  mechaniken(ui, { ersetze: (t) => ersetze(t), ton: (a) => ton(a) });
  mechanikenK5(ui, { ersetze: (t) => ersetze(t), ton: (a) => ton(a) });
  mechanikenK6(ui, { ersetze: (t) => ersetze(t), ton: (a) => ton(a) });
  installSkillsRaum(ui, { vorlesen: (t) => { try { if (speech && speech.available) speech.speak(t, { interrupt: true }); } catch (e) { /* keine Stimme */ } }, ton: (a) => { try { audio.play(a === 'pling' ? 'chime' : 'click'); } catch (e) { /* Ton */ } } });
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
  const tiere = createTiere({ scene, steuerung });
  // Bonbon, der Schulhund der SePAS (hund.js): Körbchen neben dem Regal
  const hund = createHund({ scene, x: -13.6, z: -9.6, rot: 0.6 });
  welt.kasten.push({ x0: -14.25, x1: -12.95, z0: -10.25, z1: -8.95, y0: 0, y1: 0.5 });
  rr.attachPost({ scene, camera, veil });

  // ---------- Zustand ----------
  let S = lies();
  // Neue Geschichte (v2): alte Spielstände starten beim neuen Kapitel 1 – Freundschaften, Jetons, Dinge, Aussehen bleiben
  const neuStart = (x) => {
    // Kapitel 5 wurde neu gebaut (Gesamtkonzept): Wer mitten im alten Kapitel 5 stand, beginnt es neu – die alten Szenen gibt es nicht mehr
    if (x && !x.k5v2) { if (/^k5_/.test(x.schrittId || '')) { x.schrittId = 'k5_morgen'; x.fertig = false; } x.k5v2 = true; }
    // Spielstand merkt sich den Schritt auch beim Namen: kommen Schritte dazu oder fallen weg, stimmt die Nummer trotzdem
    if (x && x.schrittId) { const j = SCHRITTE.findIndex((s) => s.id === x.schrittId); if (j >= 0) x.schritt = j; }
    if (x && (x.v || 1) < 2) { Object.assign(x, { v: 2, schritt: 0, fertig: false, kapitelFertig: 0, bingo: {}, gefragt: [], szenen: {} }); } return x; };
  neuStart(S);
  const neuerStand = (name, figur) => ({ v: 2, k5v2: true, name, figur, schritt: 0, herz: {}, staerken: {}, merke: {}, entdeckt: [], stundenplan: false, bingo: {}, gefragt: [], fertig: false });
  // Schul-Pass: neue Abzeichen beim Speichern prüfen (Toast + Ton, nie mehr als drei auf einmal anzeigen)
  // Abzeichen nie mitten in einer Szene (nicht nach dem Mitlachen, nicht nach einem Verdacht): erst, wenn das Gespräch vorbei ist
  let passSpaeter = 0, ruheBis = 0;   // ruheBis: nach einem Szenenwechsel ein paar Sekunden keine Abzeichen/Entdeckungen (Jugend-Kritik: mitten im Streit)
  const imG = () => { try { return imGespraech || startet || Date.now() < ruheBis; } catch (e) { return false; } };   // imGespraech/startet stehen weiter unten (let)
  const passPruefen = () => { if (imG()) { if (!passSpaeter) passSpaeter = setInterval(() => { if (!imG()) { clearInterval(passSpaeter); passSpaeter = 0; passPruefen(); } }, 1500); return; }
    const neu = neuePassAbzeichen(S); neu.slice(0, 3).forEach((x) => ui.toastLeise('<b>🏅 ' + x.sy + ' ' + x.t + '</b><span>Neues Abzeichen im Schul-Pass.</span>', 'ly-t-ent')); };
  // Speichern sichtbar machen (AAA: „gespeichert“-Zeichen), aber gedrosselt – höchstens alle 20 s ein kleines Häkchen
  let gespeichertZeig = 0, fehlerGezeigt = false;
  speicherFehler = () => { if (fehlerGezeigt) return; fehlerGezeigt = true; ui.toast('<b>⚠️ Speichern klappt gerade nicht</b><span>Der Speicher im Browser ist voll oder gesperrt (privates Fenster?). Tipp: ⚙ Einstellungen → Sicherungscode kopieren.</span>', 'ly-t-kalt'); };
  const sichern = () => { if (S && S.merke) passPruefen(); if (S) S.zuletzt = Date.now(); const ok = schreib(S); if (ok && laeuft && performance.now() - gespeichertZeig > 20000) { gespeichertZeig = performance.now(); ui.gespeichert && ui.gespeichert(); } };

  // ---------- Menschen ----------
  const leute = {};   // id → { def, f, pos, yaw, haltung, schild, ziel }
  // Erkennungszeichen: jede Figur trägt etwas, das zu ihr passt (Charakter auf einen Blick)
  function zubehoer(f, id) {
    const knochen = (...namen) => { namen = namen.map((n) => n.replace(/\./g, '')); let k = null; f.group.traverse((o) => { if (!k && o.isBone && namen.includes(o.name.replace(/\./g, ''))) k = o; }); return k; };
    const an = (k, mesh, x, y, z) => { if (!k) return; k.updateMatrixWorld(true); const sk = new THREE.Vector3(); k.getWorldScale(sk); mesh.scale.multiplyScalar(1 / (sk.x || 1)); mesh.position.set(x / (sk.x || 1), y / (sk.x || 1), z / (sk.x || 1)); k.add(mesh); };
    const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
    const links = knochen('Wrist.L', 'Hand.L'), rechts = knochen('Wrist.R', 'Hand.R'), hals = knochen('Neck', 'Head');
    if (id === 'mila') { const w = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.055), ['#e85d75', '#ffd166', '#3fa66b', '#4f88c8', '#ffffff', '#f28c38'].map(lam)); w.rotation.set(0.4, 0.6, 0); an(links, w, -0.03, 0.08, 0.03); }
    if (id === 'lina') { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.26), [lam('#2b2b33'), lam('#2b2b33'), lam('#f4f1ea'), lam('#f4f1ea'), lam('#9b7bc8'), lam('#9b7bc8')]); b.rotation.z = Math.PI / 2; an(links, b, -0.02, 0.1, 0.06); }
    if (id === 'chiara') { const b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.23), lam('#2f6db0')); b.rotation.z = Math.PI / 2; an(links, b, -0.02, 0.1, 0.05); }
    if (id === 'ben') { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), lam('#e07b39')); an(rechts, ball, 0.04, 0.14, 0.06); }
    if (id === 'dario') { const h = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.012), lam('#2b2b33')); an(rechts, h, 0.02, 0.09, 0.04); }
    if (id === 'ayla' && hals) { const g = new THREE.Group(); const bg = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 20, Math.PI), lam('#2b2b33')); bg.rotation.x = -Math.PI / 2; g.add(bg);
      for (const sx of [-0.11, 0.11]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 14), lam('#e85d75')); m.rotation.z = Math.PI / 2; m.position.x = sx; g.add(m); } an(hals, g, 0, hals.name === 'Neck' ? 0.02 : -0.12, 0.04); }
  }
  async function person(id) {
    if (leute[id]) return leute[id];
    const def = LEUTE[id];
    const f = await ladePerson(veil, mitWinter(def));
    if (f.saison && winterAn) f.saison(true);
    const schild = namensschild(def.name, def.farbe); f.group.add(schild); f.group.add(fussSchatten());
    scene.add(f.group);
    zubehoer(f, id);
    const p = { id, def, f, pos: new THREE.Vector3(), yaw: 0, haltung: '', schild, dreh: 0 };
    f.spiele('Idle');
    leute[id] = p;
    return p;
  }
  async function stelleLeute(plan) {
    plan = { ...IMMER, ...plan };   // Mme Laurent steht immer an der Ausleihe, wenn die Geschichte sie nicht braucht
    const ids = Object.keys(plan);
    await Promise.all(ids.map(person));
    for (const [id, p] of Object.entries(leute)) {
      const w = plan[id];
      p.f.group.visible = !!w;
      if (!w) continue;
      let [x, z, yaw, haltung] = w;
      // „sitzt“: auf dem Stuhl, Blick zum Tisch (Stuhl steht 0,62 m hinter der Tischmitte – Figur etwas nach hinten)
      const sitzend = haltung === 'sitzt' || haltung === 'schlaeft';   // „schlaeft“: sitzt, Kopf zur Seite, Augen zu
      const sp = sitzend ? sitzSuche(x, z) : null;
      if (sp) { x = sp.x; z = sp.z; yaw = sp.rot; }
      p.f.sitzen(sitzend, sp ? sp.h || 0.47 : 0.47);
      if (p.f.schlafen) p.f.schlafen(haltung === 'schlaeft');
      p.pos.set(x, 0, z); p.yaw = yaw; p.basisYaw = yaw; p.haltung = haltung || ''; p.gegruesst = false;
      p.f.group.position.copy(p.pos); p.f.group.rotation.y = yaw;
      p.f.spiele(haltung === 'redet' ? 'Interact' : haltung === 'winkt' ? 'Wave' : haltung === 'handy' ? 'Idle_Neutral' : 'Idle', { tempo: haltung === 'redet' ? 0.35 : 1 });
      if (p.f.pose) { if (haltung === 'handy') p.f.pose('handy', 1e6); else if (p.f.poseAktiv === 'handy') p.f.pose(null); }   // aufs Handy schauen
    }
    feste = Object.values(leute).filter((p) => p.f.group.visible).map((p) => ({ x: p.pos.x, z: p.pos.z, r: 0.3 })).concat(klassenBankHind());
    steuerung.hindernisse = feste.concat(statisten.map((x) => x.h));
  }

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
    for (const p of Object.values(leute)) if (p && p.f && p.f.saison) p.f.saison(winterAn);
    for (const x of statisten) if (x.f && x.f.saison) x.f.saison(winterAn);
    if (spieler && spieler.saison) spieler.saison(winterAn);
  };

  // ---------- Statisten: andere Schülerinnen und Schüler, die über Hof und Gang laufen (nur Kulisse) ----------
  let feste = [];
  const statisten = [];
  // weg: läuft eine Runde · steht: [x, z, yaw, haltung] mit haltung 'redet' | 'sitzt' | 'raucht' | 'handy' · skate: [x0, x1, z]
  const STATISTEN = [
    { modell: 'menschen', stil: 'Casual', haut: '#e8bf9a', haar: '#5a3a24', oben: '#7b8794', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.7, weg: [[-24, 22], [-10, 28], [16, 24], [8, 12], [-20, 8]], tempo: 1.25 },
    { modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#1b1410', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.63, weg: [[12, 32.4], [40, 32], [43, 8], [14, 10]], tempo: 1.15 },
    { modell: 'menschen', stil: 'Beach', haut: '#9b6a45', haar: '#1b1410', oben: '#e85d75', unten: '#4a4f5c', schuhe: '#f2f2f2', hoehe: 1.74, kopf: 'cap', kopfFarbe: '#2b2b33', weg: [[-27, -15.0], [23.5, -15.0]], tempo: 1.2 },
    { modell: 'frauen', stil: 'Adventurer', haut: '#e0b48c', haar: '#2b1d14', oben: '#3fa66b', unten: '#2d3748', schuhe: '#6b4e3a', hoehe: 1.6, weg: [[23, -15.3], [-25, -15.3]], tempo: 1.1 },
    { modell: 'menschen', stil: 'Casual2', haut: '#f1c7a2', haar: '#d9b36a', oben: '#2fb8a8', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.68, frisur: 'locken', weg: [[-4.5, 38], [-4.5, 3], [-1, 3], [-1, 38]], tempo: 1.3 },
    // Jugendhaus: zwei Jugendliche am Tischkicker (spielen wirklich – kicker3d.demoTick), machen Platz, wenn man selbst spielt
    { modell: 'menschen', stil: 'Casual2', haut: '#c68e64', haar: '#1b1410', oben: '#3f78b8', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.66, steht: [20.5, 116.36, 0, 'redet'], kickerSeite: 'b' },
    { modell: 'frauen', stil: 'Casual', haut: '#f1c7a2', haar: '#a0522d', oben: '#e0384f', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.6, steht: [20.5, 118.04, Math.PI, 'redet'], kickerSeite: 'r' },
    // … und zwei am Billardtisch (billard.demoTick)
    { modell: 'menschen', stil: 'Beach', haut: '#e8bf9a', haar: '#3a2a1c', oben: '#2f8a5a', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.7, steht: [25.6, 114.1, 0.3, 'redet'], billardSeite: 'a' },
    { modell: 'frauen', stil: 'Adventurer', haut: '#9b6a45', haar: '#1b1410', oben: '#ffd166', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.62, steht: [26.6, 116.3, Math.PI + 0.3, 'redet'], billardSeite: 'b' },
    // Pausenaufsicht in Warnweste: läuft ihre Runde über den Hof
    { modell: 'menschen', stil: 'Worker', haut: '#e8bf9a', haar: '#7a7a7a', oben: '#ffd166', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.8, weg: [[-20, 28.4], [20, 28.4], [30, 6], [0, 4], [-26, 6]], tempo: 0.95 },
    // Schlange beim Bäcker gegenüber
    { modell: 'frauen', stil: 'Casual', haut: '#f3d2b5', haar: '#c9a15a', oben: '#9b7bc8', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.62, steht: [3.2, 55.6, Math.PI, 'handy'] },
    { modell: 'menschen', stil: 'Beach', haut: '#c99a72', haar: '#2b1d14', oben: '#4f88c8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.7, steht: [3.4, 54.4, Math.PI, 'redet'] },
    // Innenhof: Sitzstufen, Linde, ein Rundgang durch die Tore
    { modell: 'frauen', stil: 'Adventurer', haut: '#c68e64', haar: '#2b1d14', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.6, steht: [-19.5, -46.25, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual', haut: '#e0b48c', haar: '#6b4e3a', oben: '#4f88c8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.72, steht: [-14.2, -46.25, 0, 'sitzt'] },
    { modell: 'frauen', stil: 'Casual', haut: '#f3d2b5', haar: '#8a5a3a', oben: '#e85d75', unten: '#2b2b33', schuhe: '#2b2b2b', hoehe: 1.62, steht: [6.4, -43.2, 2.6, 'handy'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#9b6a45', haar: '#1b1410', oben: '#3fa66b', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.7, weg: [[-33, -20], [-33, -40.5], [-18, -40.5], [0, -34], [18, -40.5], [33, -40.5], [33, -20], [33, -40.5], [0, -34], [-33, -40.5]], tempo: 1.1 },
    // Raucherecke hinter der Turnhalle
    { modell: 'menschen', stil: 'Punk', haut: '#e0b48c', haar: '#2b1d14', oben: '#2b2b33', unten: '#4a4f5c', schuhe: '#2b2b2b', hoehe: 1.78, kopf: 'muetze', kopfFarbe: '#5a5a5a', steht: [60.2, -19.4, 1.9, 'raucht'] },
    { modell: 'frauen', stil: 'Punk', haut: '#f0c9a8', haar: '#8a5a3a', oben: '#6b4e8a', unten: '#2b2b33', schuhe: '#f2f2f2', hoehe: 1.66, steht: [61.3, -18.1, -2.6, 'handy'] },
    // Skate-Ecke
    { modell: 'menschen', stil: 'Casual', haut: '#a8754f', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.72, kopf: 'cap', kopfFarbe: '#ffd166', skate: [-39, -29.5, 16.4] },
    { modell: 'menschen', stil: 'Casual2', haut: '#e8bf9a', haar: '#6b4e3a', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.69, frisur: 'stachel', steht: [-34.2, 18.2, -2.6, 'redet'] },
    { modell: 'frauen', stil: 'Casual', haut: '#8d5a3b', haar: '#1b1410', oben: '#ffffff', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.62, steht: [-44.6, 13.6, Math.PI / 2, 'sitzt'] },
    // Gruppe unter dem Vordach und zwei auf der Bank im Hof
    { modell: 'frauen', stil: 'Suit', haut: '#eec09a', haar: '#5a3a24', oben: '#e85d75', unten: '#2f3a4a', schuhe: '#2b2b2b', hoehe: 1.64, steht: [14.2, 9.6, 0.9, 'redet'] },
    { modell: 'menschen', stil: 'Worker', haut: '#d8a982', haar: '#3a2a1c', oben: '#5f8fc8', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.75, steht: [15.6, 10.6, -2.4, 'handy'] },
    { modell: 'frauen', stil: 'Formal', haut: '#c68e64', haar: '#2b1d14', oben: '#3fa66b', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.6, steht: [6, 23.6, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Beach', haut: '#f1c7a2', haar: '#d9b36a', oben: '#e9c46a', unten: '#4f88c8', schuhe: '#ffffff', hoehe: 1.7, steht: [6, 24.6, 0, 'handy'] },
    // Mehr Leben auf dem Hof (Details 17.11.): Dreiergruppe am Brunnen, zwei an der Tischtennisplatte, eine auf dem Kübelrand, ein Rundgang
    { modell: 'frauen', stil: 'Casual', haut: '#8d5a3b', haar: '#1b1410', oben: '#2fb8a8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.61, steht: [-14.0, 21.2, 0.52, 'redet'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#f1c7a2', haar: '#6b4e3a', oben: '#e85d75', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.73, steht: [-12.9, 21.9, -1.57, 'handy'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#e0b48c', haar: '#c9a15a', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.64, steht: [-13.9, 22.6, 2.74, 'redet'] },
    { modell: 'menschen', stil: 'Beach', haut: '#c68e64', haar: '#1b1410', oben: '#ffd166', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.69, steht: [-20, 29.9, 0, 'redet'] },
    { modell: 'menschen', stil: 'Casual', haut: '#e8bf9a', haar: '#2b1d14', oben: '#3fa66b', unten: '#4a4f5c', schuhe: '#f2f2f2', hoehe: 1.75, kopf: 'cap', kopfFarbe: '#d9523c', steht: [-20, 34.1, Math.PI, 'redet'] },
    { modell: 'frauen', stil: 'Formal', haut: '#f3d2b5', haar: '#5a3a24', oben: '#9b7bc8', unten: '#2b2b33', schuhe: '#2b2b2b', hoehe: 1.6, steht: [5.6, 18.62, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Worker', haut: '#9b6a45', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.71, weg: [[-30, 20], [-6, 32], [10, 32], [-30, 20]], tempo: 1.1 },
    // Qualitätsrunde Grafik: Kantine nicht mehr leer, Innenhof, Basketball-Rand, Gang
    { modell: 'frauen', stil: 'Casual', haut: '#e0b48c', haar: '#5a3a24', oben: '#e85d75', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.6, steht: [10.75, -5.9, 1.57, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#9b6a45', haar: '#1b1410', oben: '#ffd166', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.72, steht: [12.25, -5.9, -1.57, 'sitzt'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#f3d2b5', haar: '#c9a15a', oben: '#4f88c8', unten: '#2b2b33', schuhe: '#f2f2f2', hoehe: 1.62, steht: [15.15, -4.9, 1.57, 'sitzt'] },
    { modell: 'menschen', stil: 'Beach', haut: '#c68e64', haar: '#2b1d14', oben: '#2fb8a8', unten: '#4a4f5c', schuhe: '#ffffff', hoehe: 1.7, steht: [-21.2, -46.25, 0, 'sitzt'] },
    { modell: 'frauen', stil: 'Formal', haut: '#8d5a3b', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.62, steht: [-6, -38, 2.2, 'redet'] },
    { modell: 'menschen', stil: 'Casual', haut: '#e8bf9a', haar: '#3a2a1c', oben: '#6b4e8a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.74, steht: [-7.1, -39.2, -0.9, 'redet'] },
    { modell: 'menschen', stil: 'Worker', haut: '#d8a982', haar: '#1b1410', oben: '#3f78b8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.76, steht: [40.8, 18.4, -1.57, 'redet'] },
    { modell: 'frauen', stil: 'Casual', haut: '#f1c7a2', haar: '#2b1d14', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.63, steht: [40.9, 20.2, -1.9, 'handy'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#c99a72', haar: '#2b1d14', oben: '#e85d75', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.7, steht: [4.2, -17.2, Math.PI, 'handy'] },
    // Halle: liest an der Pinnwand
    { modell: 'frauen', stil: 'Casual', haut: '#c99a72', haar: '#2b1d14', oben: '#e9c46a', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.62, steht: [-6.7, -12.4, -Math.PI / 2, 'handy'] },
    // Neubau: malt an der Staffelei, sitzt am PC; Lesesaal: zwei lesen
    { modell: 'frauen', stil: 'Casual', haut: '#e0b48c', haar: '#7a4a2a', oben: '#e9b949', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.6, steht: [60.0, -51.3, Math.PI, 'redet'] },
    { modell: 'menschen', stil: 'Casual2', haut: '#c68e64', haar: '#1b1410', oben: '#4f88c8', unten: '#3a3f4b', schuhe: '#ffffff', hoehe: 1.66, steht: [50.0, -43.85, Math.PI, 'sitzt'] },
    { modell: 'frauen', stil: 'Adventurer', haut: '#f1c7a2', haar: '#c9a15a', oben: '#3fa66b', unten: '#3a3f4b', schuhe: '#f2f2f2', hoehe: 1.6, steht: [8.25, -65.65, 0, 'sitzt'] },
    { modell: 'menschen', stil: 'Casual', haut: '#9b6a45', haar: '#1b1410', oben: '#d9693f', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.7, steht: [19.7, -58.35, Math.PI, 'sitzt'] },
  ];
  // Stammgäste (stammgaeste.js): feste Orte, Namensschild, eigene Geschichte über das Jahr
  // Leben im Dorf: Leute auf der Rue du Moulin, in der Gasse und eine Joggerin auf dem Waldweg
  STATISTEN.push(
    { modell: 'menschen', stil: 'Casual', haut: '#f0c9a8', haar: '#9a9a9a', oben: '#5a6b7a', unten: '#3a3f4b', schuhe: '#3a2a1c', hoehe: 1.72, weg: [[-24, 83.3], [0.8, 83.3], [1.2, 84.5], [8.4, 84.5], [8.8, 83.3], [26, 83.3], [52, 83.3], [96, 83.3], [52, 83.3], [26, 83.3], [8.8, 83.3], [8.4, 84.5], [1.2, 84.5], [0.8, 83.3]], tempo: 0.8 },   // um das Bushäuschen herum
    { modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#2b1d14', oben: '#c0392b', unten: '#2d3748', schuhe: '#f2f2f2', hoehe: 1.64, weg: [[90, 91], [50, 91.1], [20, 91], [-20, 91.1]], tempo: 1.0 },
    { modell: 'menschen', stil: 'Casual2', haut: '#a0694a', haar: '#1b1410', oben: '#e9b949', unten: '#2d3748', schuhe: '#2b2b2b', hoehe: 1.76, weg: [[32, 47], [32.2, 70], [32, 82.6], [40, 83], [32, 82.6], [32.2, 70]], tempo: 1.05 },
    { modell: 'frauen', stil: 'Adventurer', haut: '#f1c7a2', haar: '#c9a15a', oben: '#2fb8a8', unten: '#2b2b33', schuhe: '#e85d75', hoehe: 1.66, weg: [[-64, -8], [-63.8, -50], [-64, -88], [-63.8, -50]], tempo: 1.6 },
  );
  // Sommer (Kapitel 9–10): Tonio am Eiswagen auf dem Marktplatz (Probier-Kugeln, siehe eiswagen in interaktion.js)
  STATISTEN.push({ modell: 'menschen', stil: 'Casual', haut: '#e0b48c', haar: '#3a2a1c', oben: '#ffffff', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.74, kopf: 'cap', kopfFarbe: '#ff7ac8', steht: [48.0, 114.9, 0, 'redet'], sommer: true });
  // Winter (Kapitel 5–6): zwei Jugendliche drehen Runden auf der Eisbahn (Marktplatz) – sonst unsichtbar
  STATISTEN.push(
    { modell: 'frauen', stil: 'Casual', haut: '#e0b48c', haar: '#2b1d14', oben: '#5ec8ff', unten: '#2d3748', schuhe: '#f4f4f0', hoehe: 1.6, kopf: 'muetze', kopfFarbe: '#e0384f', eis: { cx: 48.7, cz: 119.4, rx: 5.4, rz: 3.7, w: 0.42, ph: 0 } },
    { modell: 'menschen', stil: 'Casual2', haut: '#9b6a45', haar: '#1b1410', oben: '#ffd166', unten: '#3a3f4b', schuhe: '#2b2b2b', hoehe: 1.68, kopf: 'muetze', kopfFarbe: '#2b2f4a', eis: { cx: 48.7, cz: 119.4, rx: 3.9, rz: 2.5, w: 0.5, ph: 2.6 } },
  );
  for (const st of STAMM) STATISTEN.push({ ...st.aussehen, steht: [...st.steht], stamm: st.id });
  // Figuren der Situationen (situationen.js): Ältere an der Lichtung, Mika, Mo vor dem Laden, Tante Lisette in der Épicerie
  for (const [id, d] of Object.entries(SIT_LEUTE)) STATISTEN.push({ ...d.aussehen, steht: [...d.steht], sitPerson: id });
  // Kurs-Missionen (kursmission.js): die Leute aus den REAL-TALK-Heften – unsichtbar, bis eine Mission sie an einen Ort stellt
  for (const [id, d] of Object.entries(KM_CREW)) STATISTEN.push({ ...d.aussehen, steht: [1e5, 1e5, 0, ''], kmPerson: id });
  let brett = null;
  async function statistenLaden() {
    for (const d of STATISTEN) {
      const f = await ladePerson(veil, mitWinter(d));
      if (f.saison && winterAn) f.saison(true);
      f.group.add(fussSchatten()); scene.add(f.group);
      if (d.stamm) { const sg = STAMM.find((q) => q.id === d.stamm); if (sg) f.group.add(namensschild(sg.name, sg.farbe)); }
      if (d.sitPerson && !SIT_LEUTE[d.sitPerson].stumm) { const sl = SIT_LEUTE[d.sitPerson]; f.group.add(namensschild(sl.name, sl.farbe)); }
      if (d.kmPerson) { const kc = KM_CREW[d.kmPerson]; f.group.add(namensschild(kc.name, kc.farbe)); }
      const st = d.steht || (d.skate ? [d.skate[0], d.skate[2], Math.PI / 2] : d.eis ? [d.eis.cx + Math.cos(d.eis.ph) * d.eis.rx, d.eis.cz + Math.sin(d.eis.ph) * d.eis.rz, 0] : null);
      const p = new THREE.Vector3(st ? st[0] : d.weg[0][0], 0, st ? st[1] : d.weg[0][1]);
      const x = { d, f, p, i: 1, warte: Math.random() * 3, h: { x: p.x, z: p.z, r: 0.3 }, richtung: 1 };
      f.group.position.copy(p);
      if (st) f.group.rotation.y = st[2];
      const halt = d.steht && d.steht[3];
      if (halt === 'sitzt') { const sp = sitzSuche(f.group.position.x, f.group.position.z); if (sp) { f.group.position.set(sp.x, 0, sp.z); f.group.rotation.y = sp.rot; d.steht = [sp.x, sp.z, sp.rot, 'sitzt']; } f.sitzen(true, sp ? sp.h || 0.47 : 0.47); f.spiele(Math.random() < 0.6 ? 'SitzenReden' : 'Idle'); }
      else if (halt === 'redet') f.spiele('Interact', { tempo: 0.35 });
      else if (halt === 'raucht') { f.spiele('Idle'); x.rauch = zigarette(f); }
      else if (halt === 'handy') { f.spiele('Idle_Neutral'); if (f.pose) f.pose('handy', 1e6); }
      else if (d.skate) {
        f.spiele('Idle');
        if (!brett && req.geo['skate/skateboard']) brett = req.geo['skate/skateboard'];
        if (brett) { const m = new THREE.Mesh(stelle(brett, { x: 0, z: 0, s: 0.8, rot: Math.PI / 2 }), material); m.position.y = -0.05; f.group.add(m); f.group.children[0].position.y = 0.12; }
      } else if (d.eis) { f.spiele('Skaten', { tempo: 0.8 }); f.group.visible = false; x.h.x = x.h.z = 1e5; f.group.position.set(1e5, 0, 1e5);
      } else f.spiele('Walk', { tempo: d.tempo / 1.4 });
      statisten.push(x);
    }
  }
  // Zigarette in der rechten Hand, kleine Rauchwölkchen steigen auf
  const rauchMat = new THREE.MeshBasicMaterial({ color: '#e8e8ee', transparent: true, opacity: 0.4, depthWrite: false });
  function zigarette(f) {
    let hand = null; f.group.traverse((o) => { if (o.isBone && o.name.replace(/\./g, '') === 'WristR') hand = o; });
    if (!hand) return null;
    const z = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 6), new THREE.MeshBasicMaterial({ color: '#f4f1ea' }));
    z.rotation.z = Math.PI / 2; z.position.set(0.03, 0.09, 0.03);
    hand.updateMatrixWorld(true); const sk = new THREE.Vector3(); hand.getWorldScale(sk); z.scale.setScalar(1 / (sk.x || 1));
    hand.add(z);
    const wolken = [];
    for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), rauchMat.clone()); w.visible = false; scene.add(w); wolken.push({ w, t: i * 0.5 }); }
    return { z, wolken };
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
  // Klassenvertrag (K1): vier Regeln hängen ab dem ersten Tag in Saal 1.04 neben der Tafel – mit der Regel, die die eigene Stimme entschieden hat
  // Sport (Kapitel 1, Dienstag): Hütchen-Parcours, zwei Langbänke und die blaue Matte in der Turnhalle. Nur in dieser Stunde da.
  // Vier Draw-Calls: Hütchen als InstancedMesh, Bänke und Matte je ein Mesh.
  let sportGruppe = null;
  function sportParcours() {
    const an = !!S && (SCHRITTE[S.schritt] || {}).id === 'k1_sport';
    if (!an) { if (sportGruppe) sportGruppe.visible = false; return; }
    if (!sportGruppe) {
      const g = new THREE.Group(), lam = (c) => new THREE.MeshLambertMaterial({ color: c });
      const HUET = [[38.5, -21], [40.2, -24.5], [42, -20.6], [43.6, -25.2], [45.4, -22], [47.6, -26], [49.2, -21.2], [51, -24.6], [53, -22.4], [44.8, -27.6], [40, -27.8], [50.6, -28]];
      const kegel = new THREE.ConeGeometry(0.16, 0.34, 12); kegel.translate(0, 0.17, 0);
      const im = new THREE.InstancedMesh(kegel, lam('#f0702f'), HUET.length), mx = new THREE.Matrix4();
      HUET.forEach(([x, z], i) => { mx.makeTranslation(x, 0, z); im.setMatrixAt(i, mx); });
      im.computeBoundingSphere(); g.add(im);
      const bank = (x, z, rot) => { const m = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 0.26), lam('#b98a55')); m.position.set(x, 0.15, z); m.rotation.y = rot; g.add(m); };
      bank(46.2, -23.4, 0.15); bank(41.4, -22.8, Math.PI / 2 - 0.1);
      const matte = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.5), lam('#3c78c8')); matte.position.set(55.4, 0.06, -24); g.add(matte);
      g.name = 'sportParcours'; scene.add(g); sportGruppe = g;
    }
    sportGruppe.visible = true;
  }
  // Die Bank der 7P2 (K2, Atelier): steht ab dem Bau im Hof, das ganze Jahr. Falsch gemessen = schief, mit Karton unter einem Bein.
  const BANK_KLASSE = { x: -2.0, z: 27.6 };
  let klassenBankGruppe = null;
  const klassenBankHind = () => (S && S.merke && S.merke.bankGebaut ? [-0.62, 0, 0.62].map((dx) => ({ x: BANK_KLASSE.x + dx, z: BANK_KLASSE.z, r: 0.34 })) : []);
  function klassenBank() {
    const m = S && S.merke;
    if (!m || !m.bankGebaut) { if (klassenBankGruppe) klassenBankGruppe.visible = false; return; }
    const wackelt = !!m.bankWackelt;
    if (!klassenBankGruppe || klassenBankGruppe.userData.wackelt !== wackelt) {
      if (klassenBankGruppe) { scene.remove(klassenBankGruppe); klassenBankGruppe.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
      const g = new THREE.Group(), holz = new THREE.MeshLambertMaterial({ color: '#c9975e' }), dunkel = new THREE.MeshLambertMaterial({ color: '#94663a' });
      const teil = (w, h, d, x, y, z, mat = holz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; };
      for (let i = 0; i < 3; i++) teil(1.9, 0.045, 0.12, 0, 0.44, -0.16 + i * 0.14);   // Sitz aus drei Latten
      for (const [bx, bz] of [[-0.82, -0.17], [0.82, -0.17], [-0.82, 0.17], [0.82, 0.17]]) teil(0.07, 0.42, 0.07, bx, 0.21, bz, dunkel);
      teil(1.9, 0.1, 0.035, 0, 0.66, 0.21); teil(1.9, 0.1, 0.035, 0, 0.84, 0.21);   // Lehne
      for (const bx of [-0.82, 0.82]) teil(0.06, 0.52, 0.05, bx, 0.7, 0.21, dunkel);
      const c = document.createElement('canvas'); c.width = 128; c.height = 48; const x = c.getContext('2d');
      x.fillStyle = '#b07a44'; x.fillRect(0, 0, 128, 48); x.fillStyle = '#4a2c14'; x.font = 'bold 30px Georgia, serif'; x.textAlign = 'center'; x.fillText('7P2', 64, 35);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const schild = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.1), new THREE.MeshLambertMaterial({ map: t })); schild.position.set(0, 0.75, 0.19); schild.rotation.y = Math.PI; g.add(schild);
      if (wackelt) {   // ein Bein zu lang: die Bank steht schief, jemand hat Karton druntergeklemmt
        g.rotation.z = 0.028;
        teil(0.16, 0.028, 0.13, -0.82, 0.014, -0.17, new THREE.MeshLambertMaterial({ color: '#c8a77a' }));
      }
      g.position.set(BANK_KLASSE.x, wackelt ? 0.012 : 0, BANK_KLASSE.z); g.name = 'klassenBank'; g.userData.wackelt = wackelt; scene.add(g); klassenBankGruppe = g;
      if (welt.sitze && !welt.sitze.some((q) => q.bank7p2)) welt.sitze.push(...[-0.5, 0.5].map((dx) => ({ x: BANK_KLASSE.x + dx, z: BANK_KLASSE.z - 0.02, rot: Math.PI, h: 0.47, bank7p2: true })));   // man kann sich draufsetzen
    }
    klassenBankGruppe.visible = true;
  }
  let vertragMesh = null;
  function vertragPlakat() {
    const m = S && S.merke; if (!m || !m.vertragGewaehlt) { if (vertragMesh) vertragMesh.visible = false; return; }
    const regeln = ['Lachen ja. Auslachen nein.', '„Weiter.“ oder „Stopp.“ – gilt sofort. Keiner fragt nach.', 'Was hier gesagt wird, bleibt hier – außer bei Gefahr.', 'Regel 6: Nichts von hier in Chats. Keine Fotos.'];   // wie im Heft #00
    const schluessel = regeln.join('|');
    if (vertragMesh && vertragMesh.userData.k === schluessel) { vertragMesh.visible = true; return; }
    const c = document.createElement('canvas'); c.width = 512; c.height = 400; const g = c.getContext('2d');
    g.fillStyle = '#f6f1e3'; g.fillRect(0, 0, 512, 400); g.strokeStyle = '#c9b98f'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 394);
    g.fillStyle = '#2d3d5c'; g.font = 'bold 38px Georgia, serif'; g.textAlign = 'center'; g.fillText('Unser Klassenvertrag', 256, 58);
    g.font = '22px Georgia, serif'; g.fillStyle = '#7a6a4a'; g.fillText('7P2 · gilt das ganze Jahr', 256, 90);
    const farben = ['#e9734a', '#2fb8a8', '#8a7bc8', '#f2b134'];
    g.textAlign = 'left';
    regeln.forEach((r, i) => {
      const y = 138 + i * 56 + (i === 3 ? 12 : 0); g.fillStyle = farben[i]; g.beginPath(); g.arc(46, y - 8, 12, 0, Math.PI * 2); g.fill();
      const [a1, a2] = r.split(' – '); g.fillStyle = '#2b2b33'; g.font = '27px Arial, sans-serif'; g.fillText(a1, 72, y);
      if (a2) { g.font = 'italic 21px Arial, sans-serif'; g.fillStyle = '#5a5a66'; g.fillText(a2, 72, y + 24); }
    });
    g.strokeStyle = '#3f78b8'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const x = 40 + k * 50, y = 370 + (k % 3) * 6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 10, y - 14, x + 22, y + 8, x + 36, y - 6); g.stroke(); }   // Unterschriften
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (!vertragMesh) { vertragMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.98), new THREE.MeshLambertMaterial({ map: t })); vertragMesh.position.set(-29.6, 1.72, -28.5); vertragMesh.rotation.y = Math.PI / 2; vertragMesh.name = 'klassenvertrag'; scene.add(vertragMesh); }
    else { vertragMesh.material.map.dispose(); vertragMesh.material.map = t; vertragMesh.material.needsUpdate = true; }
    vertragMesh.userData.k = schluessel; vertragMesh.visible = true;
  }
  // Weitsicht (Leistung): kleine, feste Dinge werden ab einer Entfernung nicht mehr gezeichnet – je kleiner, desto früher.
  // Statt .visible (das andere Module selbst schalten) über Layer 1: die Kamera sieht nur Layer 0. Figuren (Skinned) sind ausgenommen,
  // die haben ihre eigene Ausblendung (imBild). Grenze = Radius × Faktor, mindestens „min“, höchstens bis zum Nebel.
  const WEIT = { low: { k: 30, min: 34 }, medium: { k: 46, min: 52 }, high: { k: 80, min: 90 } };
  let weitListe = null, weitI = 0, weitAus = 0, weitStand = -1;
  const weitBekannt = new WeakSet(), _wc = new THREE.Vector3();
  const kugel = (o) => (o.isInstancedMesh ? (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)) : (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)));
  function weitsichtListe() {   // neue Teile aufnehmen (Modelle laden nach und nach); bekannte behalten ihren Zustand
    weitListe = weitListe || [];
    for (const top of scene.children) {
      let figur = false; top.traverse((o) => { if (o.isSkinnedMesh) figur = true; });
      if (figur || top.name === 'clouds') continue;
      top.traverse((o) => {
        if (!o.isMesh || o.isSkinnedMesh || !o.geometry || weitBekannt.has(o)) return;
        weitBekannt.add(o);
        const bs = kugel(o); if (!bs || !isFinite(bs.radius)) return;
        const sc = o.getWorldScale(_wc), r = bs.radius * Math.max(sc.x, sc.y, sc.z);
        if (r > 40) return;   // Gelände, Häuser, große Flächen: immer zeichnen
        weitListe.push({ o, r, aus: false });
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
      const grenze = Math.min(max, Math.max(g.min, e.r * g.k)), aus = _wc.distanceTo(cp) > grenze;
      if (aus !== e.aus) { e.aus = aus; if (aus) { o.layers.set(1); weitAus++; } else { o.layers.set(0); weitAus--; } }
    }
  }
  function weitsichtAlle() { if (weitListe) weitsicht(weitListe.length); }
  // Während der Stunden ist der Hof fast leer (ein Viertel bleibt: Aufsicht, Raucherecke, Schwänzer); in Pausen sind alle draußen
  function statistenNachZeit(uhr) {
    const unterricht = (uhr >= 8.0 && uhr < 9.85) || (uhr >= 10.4 && uhr < 11.95) || (uhr >= 13.6 && uhr < 15.4);
    statisten.forEach((x, n) => {
      const draussen = !welt.raumBei(x.p.x, x.p.z) && x.p.z > 2;
      const weg = unterricht && draussen && n % 4 !== 0 && !(x.d.steht && x.d.steht[3] === 'raucht') && !x.d.stamm && !x.d.sitPerson && !x.d.sommer && !x.d.eis;
      if (!!x.weg === weg) return;
      x.weg = weg; x.f.group.visible = !weg; if (x.f.group.children[0]) x.f.group.children[0].visible = !weg;
      x.h.x = weg ? 1e5 : x.p.x; x.h.z = weg ? 1e5 : x.p.z;
    });
    stammUmsetzen(uhr);
    sitSichtbarkeit();
    // Neue Situation verfügbar: einmal eine Nachricht aufs Handy, die neugierig macht (wie ein Gruppenchat)
    if (S && risikoAn()) { const kap = (SCHRITTE[S.schritt] || {}).kap || 1;
      const sid = (SCHRITTE[S.schritt] || {}).id;
      for (const [id, sz] of Object.entries(SZENEN)) if (sz.teaser && sitOffen(id, kap, S.merke, sid, uhrJetzt) && !S.merke['sitTeaser_' + id]) { S.merke['sitTeaser_' + id] = true; (S.merke.nachrichten = S.merke.nachrichten || []).push(...(Array.isArray(sz.teaser[0]) ? sz.teaser : [sz.teaser])); break; } }
    // Nachrichten aus Situationen (Gruppe, Sina, Mika …) kommen beim nächsten Schritt aufs Handy
    if (S && S.merke && ui.handyNeu) ui.handyNeu(S.merke.handyNeu || 0);
    nachrichtenRein();
    // Nach einem schweren Ausgang: einmal ein leiser Hinweis, dass man noch schreiben kann
    if (S && risikoAn()) { const o = sitAntwortenOffen(S.merke).find((x) => !S.merke['antwortTipp_' + x.id]);
      if (o) { S.merke['antwortTipp_' + o.id] = true; setTimeout(() => ui.toastLeise('<b>📱 Du kannst ' + o.an + ' noch schreiben.</b><span>' + (TOUCH ? 'Tipp auf 📱' : 'Handy: Taste N') + '</span>'), 9000); sichern(); } }
  }
  function tagLabel() { const st = SCHRITTE[S.schritt] || {}; return 'Kapitel ' + (st.kap || 1) + (st.tag ? ' · ' + st.tag : ''); }
  function nachrichtenRein() {
    const nq = S && S.merke && S.merke.nachrichten;
    if (!nq || !nq.length) return;
    S.merke.nachrichten = []; S.merke.handyLog = (S.merke.handyLog || []).concat(nq.map(([von, t]) => [von, t, tagLabel()])).slice(-40);
    S.merke.handyNeu = (S.merke.handyNeu || 0) + nq.length; ui.handyNeu && ui.handyNeu(S.merke.handyNeu);
    nq.forEach(([von, t], i) => setTimeout(() => leiseWennFrei('<b>📱 ' + von + '</b><span>' + t + '</span>'), 3500 + i * 2600)); sichern();
  }
  // Nebenmeldungen nie mitten in eine Story-Szene (Jugend-Panel K6 R2: „Wette am Spielplatz ⚡“ mitten in Milas Nein) – warten, bis frei
  function leiseWennFrei(html, n = 0) {
    let besetzt = false; try { besetzt = imGespraech || !!ui.ebeneArt() || !!(S && SCHRITTE[S.schritt] && SCHRITTE[S.schritt].ruhig && !S.fertig); } catch (e) { besetzt = false; }
    if (besetzt && n < 150) { setTimeout(() => leiseWennFrei(html, n + 1), 2000); return; }
    ui.toastLeise(html);
  }
  // Situationen: wer ist gerade da (Kapitel, Schalter „Schwierige Situationen“, was schon passiert ist)
  const risikoAn = () => !ui.einstellungen || ui.einstellungen().risiko !== false;
  // Unterricht und Skills-Stunden (Rückmeldung 24.11.): nicht Teil der Hauptgeschichte. Freiwillig (🎟 → Stunden), per Code
  // oder – wenn die Lehrperson es einschaltet – wieder mitten in der Geschichte (Schritte mit „neben“).
  const unterrichtAn = () => !!(ui.einstellungen && ui.einstellungen().unterricht);
  let einstStunde = false;   // freiwillige Fachstunde: die Stunde läuft wirklich, auch wenn der Unterricht in der Geschichte aus ist
  // Nebengeschichten (neben: 'geschichte') laufen nie im Hauptweg; Unterricht und Skills-Stunden nur, wenn eingeschaltet
  const imHauptweg = (x) => !!x && !(x.neben && (x.neben === 'geschichte' || !unterrichtAn())) && !(x.wenn && S && !x.wenn(S.merke));
  const letzterHaupt = () => { for (let i = SCHRITTE.length - 1; i >= 0; i--) if (!SCHRITTE[i].neben) return i; return SCHRITTE.length - 1; };   // Nebengeschichten stehen hinten
  const kapStart = (kap) => { const i = SCHRITTE.findIndex((x) => (x.kap || 1) === kap && imHauptweg(x)); return i >= 0 ? i : SCHRITTE.findIndex((x) => (x.kap || 1) === kap); };
  function sitSichtbarkeit() {
    if (!S) return;
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1;
    for (const x of statisten) {
      if (!x.d.sitPerson) continue;
      const v = sitSichtbar(x.d.sitPerson, kap, S.merke || {}, risikoAn(), S.schritt, (SCHRITTE[S.schritt] || {}).id, uhrJetzt);
      x.weg = !v; x.f.group.visible = v; if (x.f.group.children[0]) x.f.group.children[0].visible = v;
      x.h.x = v ? x.p.x : 1e5; x.h.z = v ? x.p.z : 1e5;
    }
    // Dex’ Wandbild im Neubau-Flur – nur, wenn man ihn zu Mme Kiesser geschickt hat (ab dem nächsten Kapitel)
    if (!DORF_DEKO.dexWand) {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
      const hg = g.createLinearGradient(0, 0, 1024, 512); hg.addColorStop(0, '#2b3a55'); hg.addColorStop(1, '#5a3a7a'); g.fillStyle = hg; g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 40; i++) { g.fillStyle = ['#e85d75', '#2fb8a8', '#e9b949', '#9b7bc8'][i % 4]; g.globalAlpha = 0.25; g.beginPath(); g.arc((i * 137) % 1024, (i * 89) % 512, 6 + (i % 5) * 4, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      // Bus als Wal (aus Dex’ Skizzenbuch)
      g.fillStyle = '#2fb8a8'; g.beginPath(); g.ellipse(700, 300, 230, 110, -0.08, 0, 7); g.fill();
      g.fillStyle = '#e9f6f4'; for (let i = 0; i < 5; i++) g.fillRect(540 + i * 62, 250 - i * 4, 44, 36);
      g.fillStyle = '#2fb8a8'; g.beginPath(); g.moveTo(920, 290); g.lineTo(1010, 220); g.lineTo(990, 330); g.fill();
      g.strokeStyle = '#e9f6f4'; g.lineWidth = 6; g.beginPath(); g.moveTo(760, 190); g.quadraticCurveTo(750, 120, 800, 100); g.moveTo(760, 190); g.quadraticCurveTo(770, 120, 720, 100); g.stroke();
      g.fillStyle = '#1b1b1f'; g.beginPath(); g.arc(560, 380, 26, 0, 7); g.arc(820, 380, 26, 0, 7); g.fill();
      // fliegende Buchstaben
      g.font = 'bold 120px Impact, system-ui'; g.lineWidth = 10; g.lineJoin = 'round';
      [['A', 90, 180, -0.3, '#e85d75'], ['N', 200, 140, 0.2, '#e9b949'], ['N', 310, 200, -0.15, '#9b7bc8'], ['E', 110, 350, 0.25, '#e85d75'], ['X', 220, 390, 0.1, '#2fb8a8'], ['E', 330, 330, -0.2, '#ffffff']].forEach(([t, x, y, r, c]) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = '#1b1b1f'; g.strokeText(t, 0, 0); g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); });
      g.font = 'italic bold 30px Georgia, serif'; g.fillStyle = '#ffffff'; g.fillText('Dex · 5ème · mit Mme Kiesser', 40, 480);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const wm = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0), new THREE.MeshLambertMaterial({ map: tex }));
      wm.position.set(43.87, 1.75, -54.0); wm.rotation.y = -Math.PI / 2; wm.visible = false; scene.add(wm); DORF_DEKO.dexWand = wm;
    }
    // Schild an den Umkleiden (Turnhalle), nachdem man Romy geholfen hat – Fernand hat es gemacht
    if (!DORF_DEKO.umkleide) {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const g = cv.getContext('2d');
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#c0392b'; g.lineWidth = 16; g.strokeRect(8, 8, 496, 304);
      g.font = 'bold 110px system-ui'; g.textAlign = 'center'; g.fillText('📵', 256, 128);
      g.fillStyle = '#2b3a55'; g.font = 'bold 46px system-ui'; g.fillText('Handys bleiben', 256, 210); g.fillText('draußen.', 256, 262);
      g.fillStyle = '#8a5a3a'; g.font = 'italic 24px Georgia, serif'; g.fillText('– Herr Mesenberg & Fernand', 256, 300);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const gr = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
      for (const zz of [-24.0, -10.8]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), mat); k.position.set(34.3, 1.6, zz + 0.98); k.rotation.y = Math.PI / 2; gr.add(k); }
      gr.visible = false; scene.add(gr); DORF_DEKO.umkleide = gr;
    }
    // Sachas E-Roller in der Gasse (Roller-Situation)
    if (!DORF_DEKO.roller) {
      const gr = new THREE.Group(), dunkel = new THREE.MeshLambertMaterial({ color: '#2b2b33' }), lila = new THREE.MeshLambertMaterial({ color: '#7a5af5' }), grau = new THREE.MeshLambertMaterial({ color: '#9aa3ad' });
      const teil = (g, mat, x, y, z) => { const k = new THREE.Mesh(g, mat); k.position.set(x, y, z); gr.add(k); return k; };
      teil(new THREE.BoxGeometry(0.17, 0.05, 0.85), lila, 0, 0.13, 0);
      for (const z of [-0.42, 0.42]) { const r = teil(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 14), dunkel, 0, 0.1, z); r.rotation.z = Math.PI / 2; }
      const st = teil(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), grau, 0, 0.6, -0.44); st.rotation.x = 0.12;
      const lk = teil(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8), dunkel, 0, 1.06, -0.5); lk.rotation.z = Math.PI / 2;
      gr.position.set(32.6, 0.05, 66.6); gr.rotation.y = 0.25; gr.visible = false; scene.add(gr); DORF_DEKO.roller = gr;
    }
    // Süße Wolke im WC, solange Ines und Kai dort stehen (Vape-Situation)
    if (!DORF_DEKO.wolke) {
      const gr = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#f4eef8', transparent: true, opacity: 0.16, depthWrite: false });
      for (const [x, y, z, r] of [[22.6, 1.75, -27.9, 0.45], [23.1, 1.95, -28.3, 0.55], [22.2, 2.2, -27.4, 0.5], [23.6, 2.35, -27.6, 0.6], [22.9, 2.6, -28.6, 0.7]]) {
        const k = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat); k.position.set(x, y, z); gr.add(k);
      }
      gr.visible = false; scene.add(gr); DORF_DEKO.wolke = gr;
    }
    // Spuren der Situationen in der Welt: Dosen am Spielplatz, Dex’ Kürzel am Bushäuschen
    const m = S.merke || {}, an = (id) => statisten.some((q) => q.d.sitPerson === id && !q.weg);
    if (DORF_DEKO.dosen) DORF_DEKO.dosen.visible = an('lenny');
    if (DORF_DEKO.wolke) DORF_DEKO.wolke.visible = an('kai');
    if (DORF_DEKO.roller) DORF_DEKO.roller.visible = an('sacha');
    if (DORF_DEKO.umkleide) DORF_DEKO.umkleide.visible = !!m.romyMesenberg;
    if (DORF_DEKO.dexWand) DORF_DEKO.dexWand.visible = m.sit_graffiti === 'kiesser' && kap > (m.sitKap_graffiti || 99);
    if (DORF_DEKO.tagDex) DORF_DEKO.tagDex.visible = an('dexWand') || (['gegangen', 'verstanden', 'weiter', 'reden', 'kiesser', 'papier'].includes(m.sit_graffiti) && m.sitKap_graffiti === kap);
    // Das Wandbild zeigt, was aus Noors Trommel geworden ist
    const wb = DORF_DEKO.wandbild, var_ = m.graffitiGesagt || ((m.sit_graffiti === 'reden' || m.graffitiGeholfen) && (m.sitKap_graffiti || 0) < kap) ? 'neu'
      : m.sit_graffiti === 'weggemacht' ? 'rosa' : m.sit_graffiti === 'gespruht' ? 'leer' : '';
    if (wb && wb.userData.variante !== var_) { wb.userData.variante = var_; const alt = wb.material.map; wb.material.map = wandbild(THREE, var_); wb.material.needsUpdate = true; if (alt) alt.dispose(); }
    if (DORF_DEKO.tagDu && !DORF_DEKO.tagDu.userData.gemalt && S.name) { DORF_DEKO.tagDu.userData.gemalt = true; const t = DORF_DEKO.tagDu.material.map; DORF_DEKO.tagDu.material.map = tagTextur(THREE, S.name.slice(0, 3).toUpperCase(), '#e9b949'); t.dispose(); }
  }
  // Wanduhren zeigen die Spielzeit; die Uhr in der Halle geht drei Minuten nach – bis Fernand sie stellt (Stammgast, Kapitel 10)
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
  function uhrenStellen(h, kap) {
    if (!uhrBild.jetzt) {
      for (const k of ['jetzt', 'halle']) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; uhrBild[k] = t; }
      scene.traverse((o) => { if (o.isMesh && (o.name === 'wanduhr' || o.name === 'wanduhr-halle')) uhrFlaechen.push(o); });
      for (const o of uhrFlaechen) { o.material.map = o.name === 'wanduhr-halle' ? uhrBild.halle : uhrBild.jetzt; o.material.needsUpdate = true; }
    }
    const gestellt = S && S.merke && S.merke.stb_fernand_10;
    zifferblatt(uhrBild.jetzt, h); zifferblatt(uhrBild.halle, gestellt ? h : h - 3 / 60);
  }
  // Tagesablauf der Stammgäste (stammgaeste.js: plan): bei jedem Schritt der Geschichte an den Ort der Uhrzeit setzen
  let uhrJetzt = 8;
  function stammUmsetzen(uhr) {
    uhrJetzt = uhr;
    for (const x of statisten) {
      if (!x.d.stamm) continue;
      const st = STAMM.find((q) => q.id === x.d.stamm), e = st && stammPlan(st, uhr);
      if (!e || !st.plan) continue;
      x.planSaetze = e.saetze || null;
      if (x.planAb === e.ab) continue;
      const neuOrt = x.planAb !== undefined || e.steht[0] !== st.steht[0] || e.steht[1] !== st.steht[1];
      x.planAb = e.ab;
      if (!neuOrt) continue;
      const [px, pz, rot, halt] = e.steht, f = x.f;
      let q = { x: px, z: pz, rot, h: 0.47 };
      if (halt === 'sitzt') { const sp = sitzSuche(px, pz); if (sp) q = { x: sp.x, z: sp.z, rot: sp.rot, h: sp.h || 0.47 }; }
      f.group.position.set(q.x, 0, q.z); f.group.rotation.y = q.rot; x.p.set(q.x, 0, q.z); x.h.x = q.x; x.h.z = q.z;
      x.d.steht = [q.x, q.z, q.rot, halt];
      f.sitzen(halt === 'sitzt', q.h);
      f.spiele(halt === 'redet' ? 'Interact' : halt === 'handy' ? 'Idle_Neutral' : 'Idle', halt === 'redet' ? { tempo: 0.35 } : undefined); if (f.pose) { if (halt === 'handy') f.pose('handy', 1e6); else if (f.poseAktiv === 'handy') f.pose(null); }
    }
  }
  function statistenBewegen(dt) {
    for (const x of statisten) {
      if (x.weg) continue;
      if (imBild(x.f, x.f.group.position)) {
        const sp = steuerung.pos, gp = x.f.group.position, dd = Math.hypot(sp.x - gp.x, sp.z - gp.z);
        x.blickV = x.blickV || new THREE.Vector3();
        if (dd < 4 && dd > 0.7) { const jz = performance.now(); x.nahSeit = x.nahSeit || jz; x.f.blick((jz - x.nahSeit) % 8000 < 2600 ? x.blickV.set(sp.x, 1.45, sp.z) : null); }
        else { x.nahSeit = 0; x.f.blick(null); }
        x.f.update(dt);
      }
      if (x.rauch) {
        x.rauch.z.getWorldPosition(_wp);
        for (const r of x.rauch.wolken) {
          r.t += dt; if (r.t > 3) { r.t = 0; r.w.position.copy(_wp); }
          r.w.visible = r.t < 2.8; r.w.position.y += dt * 0.35; r.w.position.x += dt * 0.08;
          r.w.scale.setScalar(0.6 + r.t * 0.9); r.w.material.opacity = Math.max(0, 0.35 * (1 - r.t / 2.8));
        }
      }
      // Wer steht und redet/aufs Handy guckt, dreht sich zu dir, wenn du nah vorbeikommst – und danach zurück
      if (x.d.steht && x.d.steht[3] !== 'sitzt' && x.f.group.children[0] && x.f.group.children[0].visible) {
        const sp = steuerung.pos, gp = x.f.group.position, dd = Math.hypot(sp.x - gp.x, sp.z - gp.z);
        const zielYaw = dd < 2.8 && dd > 0.6 ? Math.atan2(sp.x - gp.x, sp.z - gp.z) : x.d.steht[2];
        let dy = zielYaw - x.f.group.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        x.f.group.rotation.y += dy * Math.min(1, dt * 2.5);
      }
      if (x.d.sommer) {   // nur im Sommer da (Eiswagen)
        if (x.f.group.visible !== sommerAn) { x.f.group.visible = sommerAn; if (x.f.group.children[0]) x.f.group.children[0].visible = sommerAn; x.f.group.position.copy(sommerAn ? x.p : _weit); x.h.x = sommerAn ? x.p.x : 1e5; x.h.z = sommerAn ? x.p.z : 1e5; }
        if (!sommerAn) continue;
      }
      if (x.d.eis) {   // Eisbahn: Ellipse gegen den Uhrzeigersinn, nur wenn die Bahn steht (Winter)
        const e = x.d.eis, an = eisbahn.visible;
        if (x.f.group.visible !== an) { x.f.group.visible = an; if (x.f.group.children[0]) x.f.group.children[0].visible = an; }
        if (!an) { x.h.x = x.h.z = 1e5; x.f.group.position.set(1e5, 0, 1e5); continue; }   // weit weg: niemand „Unsichtbares“ zum Ansprechen
        const tAlt = e.t === undefined ? e.ph : e.t; e.t = tAlt + dt * e.w;
        let nx = e.cx + Math.cos(e.t) * e.rx, nz = e.cz + Math.sin(e.t) * e.rz;
        { const sp = steuerung.pos; if (Math.hypot(sp.x - nx, sp.z - nz) < 1.0) { e.t = tAlt; nx = x.p.x; nz = x.p.z; } }   // du stehst im Weg: kurz bremsen statt rempeln
        if (nx !== x.p.x || nz !== x.p.z) x.f.group.rotation.y = Math.atan2(nx - x.p.x, nz - x.p.z) + Math.sin(e.t * 6) * 0.12;   // leichtes Pendeln beim Abstoßen
        x.p.set(nx, 0, nz); x.f.group.position.copy(x.p); x.h.x = nx; x.h.z = nz;
        continue;
      }
      if (x.d.steht) continue;
      if (x.d.skate) {   // hin und her rollen, an den Enden kurz stehen
        if (x.warte > 0) { x.warte -= dt; continue; }
        const [a, b] = x.d.skate; x.p.x += x.richtung * 3.2 * dt;
        if (x.p.x > Math.max(a, b) || x.p.x < Math.min(a, b)) { x.richtung *= -1; x.p.x = Math.max(Math.min(a, b), Math.min(Math.max(a, b), x.p.x)); x.warte = 1.5 + Math.random() * 2; }
        x.f.group.rotation.y = x.richtung > 0 ? Math.PI / 2 : -Math.PI / 2;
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

  // ---------- Sprüche im Vorbeigehen: Statisten sagen kurz etwas, manche winken (Lebendigkeit) ----------
  const SPRUECHE = {
    draussen: ['Moien! 👋', 'Wer hat Seite 12?', 'Pause ist zu kurz. Fakt.', 'Ich hab Hunger. Seit der ersten Stunde.', 'Gerd ist wieder da 🐦', 'Eins gegen eins? Am Korb?', 'Ich hab mein Ladekabel vergessen. Schon wieder.',
      'Lowkey müde.', 'Hast du Mathe gemacht? … Ich auch nicht.', 'Salut! Wer hat heute Aufsicht?', 'Wer hat meinen Ball?', 'Heute ist so ein Tag. Du weißt.', 'Bro, mein Akku hat zwei Prozent. Rette mich.', 'Noch 12 Minuten bis zum Klingeln!'],
    kantine: ['Das Curry ist heute okay!', 'Nudeln. Schon wieder.', 'Wer isst seinen Nachtisch nicht?', 'Frau Kremer hat mir extra Soße gegeben 🙏', 'Zu wenig Salz. Sagt Luca immer.', 'Ich hol mir Nachschlag. Wünsch mir Glück.'],
    gang: ['Mein Spind klemmt. Wie immer.', 'Wo ist Saal 1.06?', 'Hast du den Plan für morgen?', 'Pssst. Da kommt wer.', 'Ich renn nicht. Ich gehe schnell.'],
    innenhof: ['Psst. Hier findet uns keiner. Bleib leise.', 'Hast du das Plakat für die Aula gesehen?', 'Ich übe meinen Text. Leise.'],
    skate: ['Kickflip! … fast.', 'Guck! … Nee, warte. Nochmal.', 'Das Board ist von meinem Cousin.'],
  };
  const TAGESGESPRAECH = {
    1: ['Habt ihr die Neuen gesehen? In der 7P2?', 'Dieser @annexe.cam-Account … wer ist das?', 'Heute Umfrage im Chat. Cringe.', 'Die Hallenuhr geht falsch. Seit immer.'],
    2: ['Schon wieder ein Foto von @annexe.cam. Krass.', 'Talenttag in der 7P2? Gibt’s das bei uns auch?', 'Wer ist #3? Alle raten.', 'Im Musikraum trommelt wer. Hörst du’s?'],
    3: ['Sportfest Freitag! Ich lauf als Erster.', 'Die 7P2 war Letzte. Aber mit Stil, sagen sie.', 'Hast du das mit dem Foto gehört? Voll fies.', 'Wo sind die zwei Hütchen hin? Fernand sucht.'],
    4: ['Test morgen. Ich hab null gelernt.', 'Raumwechsel ohne Ansage. Typisch.', 'Atmen hilft. Hab ich im Skills-Kurs gelernt.', 'Ich hab Tiagos Spiel getestet. Die Figur fällt durch den Boden.'],
    5: ['Dieser Fake-Screenshot … glaubt das echt wer?', 'Drei Konten, dreißig Kommentare. Lächerlich.', 'Ich teil nix mehr ohne Quelle.', 'Rosa hat Boxemännercher! Schnell, bevor sie weg sind.'],
    6: ['Klassenfoto heute! Ich hab meinen besten Pulli an.', 'Ich hab mich heute was getraut. Ganz klein.', 'Hast du schon mal Stopp gesagt? Echt jetzt?', 'Bonbon hat heute gegähnt. Süßester Moment der Woche.'],
    7: ['Die 7P2 hat jetzt zwei Gruppen. Drama.', 'Luca hat eine neue Gruppe gemacht. Elf Leute.', 'Praktikum nächstes Jahr. Ich will in eine Bäckerei.', 'Noor hat vor der Klasse getrommelt. Alle haben geklatscht.'],
    8: ['Das Video von Mme Tidderich ist KI! Hundert Pro.', 'Echt oder KI? Ich erkenn das nicht mehr.', 'Ich hab mein Konto auf privat gestellt.', 'Der Roboter im Informatikraum sagt „HALLO MENSCH“. Gruselig.'],
    9: ['Ich schlaf so schlecht. Handy bis zwei Uhr.', 'Ben hat einen Riesen-Würfel gebaut. Aus Pappe!', 'Meine Serie ist gerissen. Und? Lebe noch.', 'Fernand sagt, um sechs ist die Schule ganz still.'],
    10: ['Letzte Woche! Ferien!', 'Sommerfest Freitag. Mit Lampions.', 'Nächstes Jahr 6ème. Wir sind dann die Großen.', 'Schulfest! Noor und Gilles spielen. Erste Reihe!'],
  };
  const sprueche_el = document.createElement('div'); sprueche_el.className = 'ly-bark'; sprueche_el.hidden = true; root.appendChild(sprueche_el);
  const _bv = new THREE.Vector3();
  let spruchNaechst = performance.now() + 4000, spruchWer = null, spruchBis = 0, spruchFolge = [];   // spruchFolge: mitgehörtes Gespräch zwischen zwei
  function sprueche(dt) {
    const offen = !imGespraech && !ui.ebeneArt() && laeuft;
    if (spruchWer && performance.now() < spruchBis && offen) {
      _bv.copy(spruchWer.f.group.position); _bv.y += (spruchWer.d.steht && spruchWer.d.steht[3] === 'sitzt') ? 1.55 : 2.05; _bv.project(camera);
      const sicht = _bv.z < 1 && Math.abs(_bv.x) < 1 && Math.abs(_bv.y) < 1;
      sprueche_el.hidden = !sicht;
      if (sicht) { sprueche_el.style.left = ((_bv.x + 1) * 50) + '%'; sprueche_el.style.top = ((1 - _bv.y) * 50) + '%'; }
    } else if (spruchWer) {
      sprueche_el.hidden = true; spruchWer = null;
      if (spruchFolge.length && offen) { const n = spruchFolge.shift(); sprueche_el.textContent = n.t; spruchWer = n.wer; spruchBis = performance.now() + 2900; return; }
      spruchFolge = [];
    }
    if (performance.now() < spruchNaechst || !offen) return;
    spruchNaechst = performance.now() + 5000 + Math.random() * 6000;
    const p = steuerung.pos; let best = null, bd = 7.5;
    for (const x of statisten) { const d = Math.hypot(x.f.group.position.x - p.x, x.f.group.position.z - p.z); const sichtbar = x.f.group.children[0] && x.f.group.children[0].visible; if (d < bd && d > 1.2 && sichtbar) { bd = d; best = x; } }
    if (!best) return;
    // Komplimente: Leute bemerken neue Teile aus der Garderobe (je Teil einmal) – Belohnungen werden im Dorf gesehen
    if (S && S.garderobe && Math.random() < 0.5) { const lob = komplimentFuer(); if (lob) { sprueche_el.textContent = lob; spruchWer = best; spruchBis = performance.now() + 3600; sprueche_el.hidden = false; return; } }
    // Leute aus den Situationen murmeln, was sie beschäftigt – passend zu dem, was passiert ist (statt Allerwelts-Sprüchen)
    if (best.d.sitPerson && S) { const sp = SIT_LEUTE[best.d.sitPerson], m0 = S.merke || {};
      if (sp.stumm) return;
      if (sp.immer || m0['sit_' + sp.szene]) { const pool = sitSaetze(best.d.sitPerson, m0).filter((t) => t !== '…');
        if (pool.length) { sprueche_el.textContent = pool[Math.floor(Math.random() * pool.length)]; spruchWer = best; spruchBis = performance.now() + 3400; return; } } }
    const r = welt.raumBei(best.p.x, best.p.z), rid = r ? r.id : 'draussen';
    const pool = best.d.skate ? SPRUECHE.skate : SPRUECHE[rid === 'kantine' || rid === 'gang' ? rid : best.p.z < -32 && best.p.z > -50 && !r ? 'innenhof' : 'draussen'] || SPRUECHE.draussen;
    // Die Welt redet über die Geschichte (Gerüchte, Ereignisse der Woche) – passend zum Kapitel, nicht nur Kulisse
    const kap = (S && SCHRITTE[S.schritt] && SCHRITTE[S.schritt].kap) || 1, tk = TAGESGESPRAECH[kap];
    const tpool = regenJetzt > 0.3 && !r && Math.random() < 0.5 ? ['Mein Pulli ist komplett nass.', 'Wer hat einen Schirm? … Niemand. Okay.', 'Regen am Montag. Doppelt Montag.', 'Pfütze! … zu spät.'] : tk && !best.d.skate && rid !== 'kantine' && Math.random() < 0.35 ? tk : pool;
    // Mitgehört: Steht neben der Person jemand, der auch redet, unterhalten sich die beiden (BELAUSCHT, je Kapitel)
    const partner = best.d.steht && best.d.steht[3] === 'redet' ? statisten.find((y) => y !== best && !y.weg && y.d.steht && y.d.steht[3] === 'redet' && Math.hypot(y.p.x - best.p.x, y.p.z - best.p.z) < 3.2) : null;
    const bel = BELAUSCHT[kap];
    if (partner && bel && Math.random() < 0.55) {
      S.merke.belauscht = S.merke.belauscht || {};
      const frei = bel.map((g, i) => i).filter((i) => !S.merke.belauscht[kap + '_' + i]);
      const i = frei.length ? frei[Math.floor(Math.random() * frei.length)] : Math.floor(Math.random() * bel.length);
      S.merke.belauscht[kap + '_' + i] = 1;
      const g = bel[i].map((t, j) => ({ t, wer: j % 2 ? partner : best }));
      const erst = g.shift(); spruchFolge = g;
      sprueche_el.textContent = erst.t; spruchWer = erst.wer; spruchBis = performance.now() + 2900;
      spruchNaechst = performance.now() + 2900 * (g.length + 1) + 6000;
      return;
    }
    // Ruf: Fremde reden über das, was du getan hast (gedaechtnis.js) – jede Sache höchstens zweimal
    const ruf = S ? RUF.filter((r) => kap >= r.ab && kap <= r.bis && r.wenn(S.merke) && (S.merke['rf_' + r.id] || 0) < 2) : [];
    if (ruf.length && !best.d.skate && Math.random() < 0.35) {
      const r = ruf[Math.floor(Math.random() * ruf.length)]; S.merke['rf_' + r.id] = (S.merke['rf_' + r.id] || 0) + 1;
      sprueche_el.textContent = r.t[Math.floor(Math.random() * r.t.length)];
    } else sprueche_el.textContent = tpool[Math.floor(Math.random() * tpool.length)];
    spruchWer = best; spruchBis = performance.now() + 3400;
    if (bd < 3.5 && best.d.steht && best.d.steht[3] === 'redet' && Math.random() < 0.6) { best.f.spiele('Wave'); setTimeout(() => best.f.spiele('Interact', { tempo: 0.35 }), 2400); }
  }

  const LOB_EIGEN = {
    k_dino: 'Rawr! Die Dino-Kapuze ist der Hammer.', k_ohren: 'Miau! Die Katzenohren stehen dir.', k_einhorn: 'Ein Einhorn auf dem Schulhof. Guter Tag heute.',
    k_propeller: 'Propellermütze! Hebst du gleich ab?', k_krone: 'Eine Krone? Okay, Majestät.', l_krone: 'Eine Krone? Okay, Majestät.', k_entdecker: 'Entdeckerhut! Hast du Linas Zettel alle gefunden?',
    r_fluegel: 'Flügel?! Kannst du damit fliegen?', r_rakete: 'Startest du gleich? Drei, zwei, eins …', r_panzer: 'Schildkröten-Style. Langsam, aber sicher.', r_teddy: 'Da schaut ein Teddy aus deinem Rucksack!', r_gitarre: 'Gitarrenkoffer! Spielst du in einer Band?',
    t_ratte: 'Ist das eine Ratte? … Okay, sie ist süß.', t_kaetzchen: 'Ein Kätzchen! Darf ich streicheln?', t_eichhoernchen: 'Ein Eichhörnchen! Hat es Nüsse dabei?', t_wiesel: 'Ist das ein Wiesel? So flink!', t_igel: 'Ein Igel! Pass auf die Stacheln auf.',
  };
  function komplimentFuer() {
    const an = (S.garderobe && S.garderobe.an) || {}, gelobt = S.merke.lob = S.merke.lob || [];
    for (const art of ['tier', 'kopf', 'ruecken', 'haar', 'oben', 'brille', 'schuhe']) {
      const id = an[art], d = id && gdDing(id);
      if (!d || gelobt.includes(id) || ['k_start', 'r_schul'].includes(id)) continue;
      gelobt.push(id); S.merke.komplimente = (S.merke.komplimente || 0) + 1; sichern();
      if (LOB_EIGEN[id]) return LOB_EIGEN[id];
      const n = d.name;
      return art === 'tier' ? 'Ist das ' + n + '? Wie süß!' : art === 'haar' ? 'Neue Haarfarbe? Mutig. Gefällt mir.' : ['Oh, ' + n + '! Steht dir.', 'Nice: ' + n + '. Will ich auch.', n + '? Wie hast du das bekommen?'][gelobt.length % 3];
    }
    return null;
  }
  // Statisten ansprechen: kurzer, witziger Gruß (zählt für den Schul-Pass)
  const GRUSS = ['Hey! Neu hier, oder?', 'Salut! Coole Schuhe.', 'Moien! Hast du Gerd gesehen? Die Taube mit Hut.', 'Yo. Kennst du Ben? Der schuldet mir 2 €.', 'Hi! … Sorry, ich dachte, du bist wer anders.',
    'Hallo! Ich bin in der 7P1. Wir sind besser. Spaß.', 'Salut! Gleich Französisch. Ohne Hausaufgaben. Hilfe.', 'Moien. Ich hab Hunger. Hast du was?', 'Ey, du bist doch aus der 7P2. Ihr seid laut.', 'Hey. Frag nicht nach Mathe. Bitte.',
    'Der Automat hat Chips. Unten links. Gern geschehen.', 'Salut! Coole Jacke. Wo gibt’s die?', 'Yo! Eins gegen eins am Korb? Später?', 'Moien. Noch drei Stunden. Ich zähl mit.',
    'Hey. Lowkey müde heute.', 'Same. Ich hab auch nix gemacht.', 'Real talk: Die Pommes heute sind tuff.', 'Hast du Zoés Umfrage gemacht? Ich hab „Laut“ gesagt.', 'Ey, hast du Bonbon gesehen? Der Hund in der SePAS!', 'Jeff sucht schon wieder was. Jedes Mal.'];
  const GRUSS_SITZ = ['Mmmh. Willst du probieren? … Nee, Spaß.', '(mit vollem Mund) Hmpf. Hallo.', 'Psst. Ich lern gerade. Also … tu ich so.'];
  function statistNah(p) { let best = null, bd = 1.7; for (const x of statisten) { if (x.weg) continue; const d = Math.hypot(x.f.group.position.x - p.x, x.f.group.position.z - p.z); if (d < bd) { bd = d; best = x; } } return best; }
  function gruss(x) {
    const sitzt = x.d.steht && x.d.steht[3] === 'sitzt', pool = sitzt ? GRUSS_SITZ : GRUSS;
    const n = S.merke.gegruesst = (S.merke.gegruesst || 0) + 1; sichern();
    sprueche_el.textContent = pool[(n * 7 + Math.floor(Math.random() * pool.length)) % pool.length];
    spruchWer = x; spruchBis = performance.now() + 3600; spruchNaechst = performance.now() + 6000; sprueche_el.hidden = false;
    audio.play('bubble');
    if (!sitzt) zurueckWinken(x);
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
      if (e.code === 'KeyG' && hsPartner) { e.preventDefault(); handschlagMit(hsPartner); return; }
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
    spieler.group.add(fussSchatten()); scene.add(spieler.group); steuerung.figur = spieler; steuerung.sitzSuche = sitzSuche;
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
    if (lvJetzt > (G.level || 1)) { G.level = lvJetzt; ui.belohnung({ sy: '⭐', name: 'Dorf-Level ' + lvJetzt + '!', art: 'Level-Up', knopf: 'Garderobe öffnen', onKnopf: () => ui.onGarderobe && ui.onGarderobe() }); ton('melodie2'); sichern(); verz = 7400; }
    const neu = freigeschaltet(S).filter((id) => !G.gesehen.includes(id));
    if (ui.garderobeNeu) ui.garderobeNeu(G.neu.length + neu.length);
    fortschrittMelden(G);
    if (!neu.length) return;
    G.gesehen.push(...neu); G.neu.push(...neu); sichern();
    if (neu.length > 2) { ui.toastLeise('<b>🎁 ' + neu.length + ' neue Teile in deiner Garderobe</b><span>' + (TOUCH ? '☰ → Garderobe' : 'Taste G (oder ☰ → Garderobe)') + ' zum Anziehen</span>', 'ly-t-ent'); return; }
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
  // Herausforderungen von Freund:innen (herausforderungen.js): je Abschnitt höchstens eine neue Nachricht; geschafft = Antwort, Herz, Jetons
  let hfUhr = 3;
  function herausforderungTick(dt) {
    hfUhr -= dt; if (hfUhr > 0 || !S || !S.merke || imGespraech || !laeuft || S.schritt < 3) return; hfUhr = 5;
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1, r = herausforderungPruefen(S.merke, kap, S.schritt);
    if (!r) return;
    const hf = S.merke.hf = S.merke.hf || { fertig: [] }; hf.fertig = hf.fertig || [];
    const h = r.neu || r.geschafft, wer = (LEUTE[h.von] && LEUTE[h.von].name) || h.von;
    if (r.neu) { hf.aktiv = h.id; hf.schritt = S.schritt; (S.merke.nachrichten = S.merke.nachrichten || []).push([wer, h.text]); }
    else { hf.aktiv = null; hf.fertig.push(h.id); hf.schritt = S.schritt; (S.merke.nachrichten = S.merke.nachrichten || []).push([wer, '✅ ' + h.danke]); herz(h.von, 1); setTimeout(() => jetons(2, 'Herausforderung von ' + wer.split(' ')[0]), 6500); }
    nachrichtenRein(); sichern();
  }
  // Wochenaufgaben (wochenaufgaben.js): je Kapitel drei, eine davon Lernen. Startwerte beim ersten Blick ins Kapitel.
  function wochenaufgaben() {
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1, wa = S.merke.woche = S.merke.woche || {};
    if (wa.kap !== kap) {
      const liste = aufgabenFuer(kap, S), start = {};
      for (const x of liste) start[x.id] = AUFGABEN.find((q) => q.id === x.id).zahl(S);   // ab jetzt zählen
      Object.assign(wa, { kap, liste, start, belohnt: [] });
      const t = aufgabenStand(S, wa).map((a) => a.sy + ' ' + a.text).join(' · ');
      setTimeout(() => ui.toastLeise('<b>📅 Neue Wochenaufgaben</b><span>' + t + ' – Fortschritt in der Garderobe' + (TOUCH ? ' (☰)' : ' (G)') + '</span>'), 4000);
    }
    return wa;
  }
  let waUhr = 4;
  function wochenaufgabenTick(dt) {
    waUhr -= dt; if (waUhr > 0 || !S || !S.merke || S.schritt < 2) return; waUhr = 3;
    const wa = wochenaufgaben(), stand = aufgabenStand(S, wa);
    for (const a of stand) if (a.fertig && !wa.belohnt.includes(a.id)) {
      wa.belohnt.push(a.id); S.merke.wochenGesamt = (S.merke.wochenGesamt || 0) + 1; if (wa.belohnt.length === 3) S.merke.wochenVoll = (S.merke.wochenVoll || 0) + 1; sichern();
      ui.toastLeise('<b>✅ Wochenaufgabe: ' + a.sy + ' ' + a.text + '</b><span>' + wa.belohnt.length + ' von 3 geschafft</span>', 'ly-t-ent');
      setTimeout(() => jetons(wa.belohnt.length === 3 ? 4 : 2, wa.belohnt.length === 3 ? 'Alle Wochenaufgaben' : 'Wochenaufgabe'), 2600);
    }
  }
  ui.onGarderobe = async () => {
    if (!S || !laeuft || imGespraech || ui.ebeneArt() || foto) return;
    const G = gd(), hab = new Set(freigeschaltet(S));
    const shopCtx = () => ({ kap: (SCHRITTE[S.schritt] || {}).kap || 1, km: Object.keys((S.merke.km && S.merke.km.fertig) || {}).length, lernen: S.merke.lernen || 0, level: levelVon(S.jetonsGesamt || 0).level });
    const liste = () => { const ctx = shopCtx(); return GARDEROBE.map((d) => {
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
    for (const x of [...statisten, ...Object.values(leute || {})]) { const g = x && x.f && x.f.group; if (!g || !g.visible || g === (spieler && spieler.group)) continue;
      if (Math.hypot(g.position.x - sp.x, g.position.z - sp.z) < 3.4) { g.visible = false; versteckt.push(g); } }
    const drehTaste = (e) => { if (['ArrowLeft', 'ArrowRight', 'KeyQ'].includes(e.code)) { e.preventDefault(); dreh += (e.code === 'ArrowRight' ? -1 : 1) * 0.35; kameraSetzen(); } };
    document.addEventListener('keydown', drehTaste, true);
    const umbau = async () => { const p = steuerung.pos.clone(), y = spieler.group.rotation.y; await spielerFigur(S.figur); spieler.group.position.copy(p); spieler.group.rotation.y = y; };
    try {
      const st = levelVon(S.jetonsGesamt || 0), preis = GARDEROBE.find((g) => g.level === st.level + 1);
      const woche = aufgabenStand(S, wochenaufgaben());
      await ui.garderobe({ arten: GD_ARTEN, liste: liste(), jetons: () => S.jetons || 0, woche, stufe: { ...st, preis: preis ? preis.sy + ' ' + preis.name : null, pokale: pokale.anzahl }, wahl: async (id) => {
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
  // „Mein Jahr“ (☰ → Mein Jahr): Rückblick aus dem Spielstand – Level, Pokale, Freundschaft, Lieblingsspiel, Eis, Haustier …
  ui.onMeinJahr = async () => {
    if (!S || !laeuft || imGespraech) return;
    const M = S.merke || {}, st = levelVon(S.jetonsGesamt || 0), kap = (SCHRITTE[S.schritt] || {}).kap || 1;
    const herzen = Object.entries(S.herz || {}).sort((a, b) => b[1] - a[1]), best = herzen[0] && herzen[0][1] > 0 ? (LEUTE[herzen[0][0]] || {}).name : null;
    const SPIELE = [['Tischkicker', M.kicker], ['Billard', M.billard], ['Tanzfläche', M.tanz], ['Dosenwerfen', M.dosenSpiele], ['Kevin rennt', M.kevin], ['Elfmeter', M.elfmeterSpiele], ['Volleyball', M.volleySpiele]].filter((x) => (x[1] || 0) > 0).sort((a, b) => b[1] - a[1]);
    const tier = S.garderobe && gdDing(S.garderobe.an.tier), sorten = M.eisSorten || [];
    const SORTE = { erdbeere: 'Erdbeere', schoko: 'Schoko', pistazie: 'Pistazie', zitrone: 'Zitrone', vanille: 'Vanille', ueberraschung: 'Gurke-Minze' };
    const karten = [
      { sy: '⭐', titel: 'Dorf-Level', wert: 'Level ' + st.level, text: (S.jetonsGesamt || 0) + ' Jetons verdient', farbe: '#e0a12e' },
      { sy: '🏆', titel: 'Pokale', wert: pokale.anzahl + ' von 10', text: pokale.anzahl ? 'Sie stehen im Jugendhaus.' : 'Das Regal wartet.', farbe: '#c58a1d' },
      { sy: '📚', titel: 'Gelernt', wert: (M.lernen || 0) + '×', text: 'Arbeitsblätter und Lektionen', farbe: '#2f6db0' },
      { sy: '💛', titel: 'Freundschaft', wert: best || 'kommt noch', text: best ? 'Mit dieser Person die meisten Herzen' : 'Rede mit den Leuten in der Pause.', farbe: '#e85d75' },
      { sy: '🎮', titel: 'Lieblingsspiel', wert: SPIELE[0] ? SPIELE[0][0] : 'noch keins', text: SPIELE[0] ? SPIELE[0][1] + '× gespielt' : 'Im Jugendhaus gibt es viel.', farbe: '#7a4fd0' },
      { sy: '👕', titel: 'Garderobe', wert: freigeschaltet(S).length + ' von ' + GARDEROBE.length, text: 'Teile freigeschaltet', farbe: '#2fb8a8' },
      { sy: '🐾', titel: 'Haustier', wert: tier ? tier.name.replace(/^[^„]*„|“$/g, '') : 'noch keins', text: tier ? (M.tierStreicheln || 0) + '× gestreichelt' : 'In der Garderobe (G).', farbe: '#8a6a4a' },
      { sy: '🍦', titel: 'Eis', wert: sorten.length ? SORTE[sorten[sorten.length - 1]] || 'probiert' : 'noch keins', text: sorten.length + ' von 6 Sorten bei Tonio', farbe: '#ff7ac8' },
      (() => { const z = Object.entries(M.emoteZahl || {}).sort((a, b) => b[1] - a[1])[0], d = z && EMOTES.find((e) => e.wert === z[0]);
        return { sy: d ? d.sy : '🙌', titel: 'Lieblings-Emote', wert: d ? d.name : 'noch keins', text: d ? z[1] + '× gezeigt · ' + (M.emoteAntwort || 0) + '× hat jemand geantwortet' : 'Taste X oder Knopf 🙌', farbe: '#f08a24' }; })(),
      { sy: '🗺️', titel: 'Schnitzeljagd', wert: M.jagd ? (M.jagd.fertig ? 'geschafft!' : (M.jagd.i || 0) + ' von ' + JAGD.length) : 'kommt noch', text: M.jagd ? (M.jagd.fertig ? 'Alle Zettel von Lina gefunden' : 'Zettel von Lina gefunden') : 'Ab Kapitel 2 schreibt Lina', farbe: '#8a5a10' },
      { sy: '⭐', titel: 'Sticker', wert: (M.sticker || []).length + ' von 24', text: 'im Dorf gefunden', farbe: '#d6452f' },
      { sy: '📌', titel: 'Botengänge', wert: String((M.boten && M.boten.n) || 0), text: 'für Leute im Dorf erledigt', farbe: '#3a8a5a' },
      { sy: '⛄', titel: 'Winter', wert: M.schneemann ? 'Schneemann gebaut' : (M.eisMeter ? Math.round(M.eisMeter) + ' m Eis' : '–'), text: M.eisMeter ? Math.round(M.eisMeter) + ' m auf der Eisbahn' : 'Dezember bis Februar', farbe: '#5ec8ff' },
    ];
    input.setEnabled(false); steuerung.frei = false;
    try { await ui.meinJahr({ titel: kap >= 10 && S.fertig ? 'Dein Jahr in der Annexe' : 'Dein Jahr bis jetzt', unter: '📒 Mein Jahr · Kapitel ' + kap + ' von 10', karten }); }
    finally { input.setEnabled(true); steuerung.frei = true; }
  };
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

  // ---------- Markierungen ----------
  const markerMat = new THREE.MeshBasicMaterial({ color: '#ffcf4a', toneMapped: false, transparent: true, opacity: 0.95 });
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffcf4a', toneMapped: false, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const marker = [];
  const zielV = new THREE.Vector3();
  const zielPfeil = document.createElement('div'); zielPfeil.className = 'ly-zielpfeil'; zielPfeil.hidden = true; zielPfeil.innerHTML = '<i>➜</i>'; root.appendChild(zielPfeil);
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 4), markerMat); spitze.rotation.x = Math.PI; g.add(spitze);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 32), ringMat); ring.rotation.x = -Math.PI / 2; ring.name = 'ring'; g.add(ring);
    g.visible = false; scene.add(g); marker.push(g);
  }
  function zielPunkte() {
    const st = SCHRITTE[S.schritt]; if (!st || S.fertig) return [];
    let m = st.frei && freiLauf ? freiOffen().map((f) => f.id) : st.marker; if (!m) return [];
    if (m === 'bingo') m = Object.keys(GESPRAECHE).filter((k) => k.startsWith('bingo_')).map((k) => k.slice(6)).filter((id) => id !== 'noah' && !S.gefragt.includes(id));
    if (!Array.isArray(m)) m = [m];
    const out = [];
    for (const id of m) {
      if (leute[id] && leute[id].f.group.visible) out.push({ x: leute[id].pos.x, z: leute[id].pos.z, y: 2.45, person: true });
      else if (welt.orte[id]) out.push({ x: welt.orte[id].x, z: welt.orte[id].z, y: 1.6, person: false });
    }
    return out;
  }

  // ---------- Gespräche ----------
  // kapEndeNr: zählt Kapitelenden. Endet ein Kapitel MITTEN in einem Gespräch (z. B. Dario am Freitag), startet danach schon das neue
  // Kapitel – wer nach dem Gespräch noch „naechster()“ ruft, darf dann nicht ein zweites Mal weiterschalten (sonst fehlt die erste Szene).
  let kapEndeNr = 0;
  let imGespraech = false, sperreBis = 0, danach = null;   // nach einem Gespräch kurz kein neues (Echtzeit, auch auf langsamen Geräten)
  const gesperrt = () => performance.now() < sperreBis;
  const TOUCH = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();   // iPad: keine Tasten-Tipps
  const ersetze = (t) => { const nm = S ? S.name : 'Sam', hl = S && S.merke && S.merke.nameStattLinks; return String(t).replace(/\{hl\}/g, hl ? nm : 'hinten links').replace(/\{Hl\}/g, hl ? nm : 'Hinten links').replace(/\{name\}/g, nm); };
  function sprecher(wer) {
    if (SPRECHER[wer]) return { wer: wer === 'du' ? S.name : SPRECHER[wer].name, farbe: SPRECHER[wer].farbe };
    const d = LEUTE[wer]; return { wer: d ? d.name : wer, farbe: d ? d.farbe : '#2b3a55' };
  }
  let tagHerz = {};
  function herz(id, n) {
    if (!LEUTE[id] || !n) { if (LEUTE[id] && S.herz[id] == null) { S.herz[id] = 1; freund(id, 5, 'kennen'); } return; }
    if (S.herz[id] == null) freund(id, 5, 'kennen');
    S.herz[id] = Math.max(0, Math.min(5, (S.herz[id] == null ? 1 : S.herz[id]) + n));
    tagHerz[id] = (tagHerz[id] || 0) + n;   // erst im Tagesrückblick sichtbar, nicht sofort
    freund(id, n * 6, 'wahl');
  }
  // ---------- Freundschaften (freunde.js): Punkte 0–100 mit Gründen, Stufen, Profil; die engsten Freunde bekommen Rollen ----------
  function sicherFreund() {
    if (S.freund) return;
    S.freund = {}; S.freundGrund = {};
    for (const [id, h] of Object.entries(S.herz || {})) if (CHARAKTER[id]) S.freund[id] = Math.max(5, (h - 1) * 15 + 5);   // alter Spielstand
  }
  function freund(id, n, grund) {
    if (!CHARAKTER[id] || !n || !S) return;
    sicherFreund();
    const alt = S.freund[id] || 0, neu = Math.max(0, Math.min(100, alt + n));
    S.freund[id] = neu;
    const g = (S.freundGrund[id] = S.freundGrund[id] || {}); g[grund] = (g[grund] || 0) + 1;
    // Stufe gestiegen: sofort zeigen – außer bei Entscheidungen (die zeigt erst der Tagesrückblick, sonst verrät es die „richtige“ Antwort)
    if (grund !== 'wahl' && neu > alt && stufe(neu) !== stufe(alt)) ui.toastLeise('<b>' + LEUTE[id].name + ': ' + stufe(neu) + '</b><span>Hat dich jetzt auf dem Schirm.' + (HANDSCHLAEGE[id] && alt < 20 && neu >= 20 ? ' Neu: euer eigener Handschlag (🤝 oder Taste G).' : '') + '</span>', 'ly-t-herz');
  }
  const besteFreunde = () => { if (!S) return []; sicherFreund(); return Object.entries(S.freund).filter(([id, p]) => CHARAKTER[id] && p >= 20).sort((a, b) => b[1] - a[1]).map(([id]) => id); }
  // Jetons fürs Lernen: werden nie weniger, außer man löst sie bei einer Figur ein (das Ding bleibt dann für immer)
  function jetons(n, warum) {
    if (!n) return;
    S.jetons = (S.jetons || 0) + n; S.jetonsGesamt = (S.jetonsGesamt || 0) + n; sichern();
    ui.toastLeise('<b>+' + n + ' Jeton' + (n > 1 ? 's' : '') + '</b><span>' + warum + ' · Du hast ' + S.jetons + '.</span>', 'ly-t-ent');
  }
  function staerke(k) {
    if (!STAERKEN[k]) return;
    S.staerken[k] = (S.staerken[k] || 0) + 1;
    // still: keine Glocke, keine Karte – sonst verrät das Spiel die „richtige“ Antwort. Sichtbar im Journal und am Kapitelende.
  }
  // Geste zum Satz: Nein → Kopf schütteln, Frage → Kopf neigen, Lachen → Kopf zurück, Seufzen/leise → Kopf senken
  function gesteZu(t) {
    const s = String(t || '').toLowerCase();
    if (/\((lacht|grinst|kichert|rit|sourit|ricane|laughs|grins)|haha|mdr|😂|😭/.test(s)) return 'lachen';   // auch Französisch/Englisch (Sprachfassungen)
    if (/\((seufzt|leise|sehr leise|guckt weg|guckt auf|schaut auf den|soupire|tout bas|à voix basse|regarde ailleurs|baisse les yeux|sighs|quietly|looks away|looks down)/.test(s)) return 'senken';
    if (/^(„|« ?)?(nein|nee|nö|nope|auf keinen fall|niemals|non|nan|jamais|hors de question|no|nah|no way|never)\b/.test(s)) return 'schuetteln';
    if (/\((zuckt|schulterzucken|hausse les épaules|shrugs)|^(„|« ?)?(keine ahnung|weiß nicht|weiss nicht|egal|vielleicht|mal sehen|aucune idée|je sais pas|je ne sais pas|bof|peut-être|on verra|no idea|dunno|whatever|maybe)\b/.test(s)) return 'zucken';
    if (/\?(“|\))?\s*$/.test(s) && s.length < 90) return 'neigen';
    if (s.length > 55) return 'erklaeren';   // längere Sätze: Hand erklärt mit
    return null;
  }
  // Blick: die beteiligte Person dreht sich zum Spieler
  let gegenueber = null, sprichtJetzt = null;
  // Sprechende Figur gestikuliert (wie in Story-Spielen), danach zurück in ihre Haltung
  const haltungAnim = (x) => (x.haltung === 'redet' ? ['Interact', 0.35] : x.haltung === 'handy' ? ['Idle_Neutral', 1] : ['Idle', 1]);
  // Eine Handy-Karte, auf die direkt die nächste Karte (oder { handy: null }) folgt, wäre sofort wieder weg (Jugend-Panel K5 R3):
  // dann erst „Weiter“ abwarten. Gelesen gilt sie, sobald eine Zeile, eine Wahl oder eine Szene kommt.
  let handyUngelesen = false;
  async function spiele(zeilen) {
    for (const z of zeilen) {
      if (z && (Array.isArray(z) || z.wahl || z.szene)) handyUngelesen = false;
      else if (z && 'handy' in z && handyUngelesen) { handyUngelesen = false; await ui.sprich({ text: '' }); }
      if (Array.isArray(z)) {
        const [wer, text] = z;
        if (LEUTE[wer] && S.herz[wer] == null) { S.herz[wer] = 1; freund(wer, 5, 'kennen'); }
        if (leute[wer] && leute[wer].f.group.visible && wer !== 'du') { gegenueber = leute[wer]; steuerung.fokus = gegenueber.pos; }
        if (sprichtJetzt && leute[sprichtJetzt] && leute[sprichtJetzt].f.redet) leute[sprichtJetzt].f.redet(false);
        sprichtJetzt = wer;
        if (leute[wer] && leute[wer].f.redet) leute[wer].f.redet(true);
        { const g = gesteZu(text), f = wer === 'du' ? spieler : leute[wer] && leute[wer].f; if (g && f && f.geste) setTimeout(() => f.geste(g), 250); }
        if (spieler && spieler.redet) spieler.redet(wer === 'du');
        if (wer === 'du' && gegenueber && gegenueber.f.nicken) setTimeout(() => { if (gegenueber && gegenueber.f.nicken) gegenueber.f.nicken(); }, 700 + Math.random() * 600);   // Zuhörer nickt
        steuerung.gegenSchuss = wer === 'du' && !!gegenueber;   // du sprichst: Kamera schaut dich an
        const redner = leute[wer] && leute[wer].f.group.visible && leute[wer].haltung !== 'sitzt' ? leute[wer] : null;
        if (redner && redner.f.aktion !== 'Wave') redner.f.spiele('Interact', { tempo: 0.55 + Math.random() * 0.2, blende: 0.35 });
        await ui.sprich({ ...sprecher(wer), text: ersetze(text) });
        if (redner) { const [a, tp] = haltungAnim(redner); redner.f.spiele(a, { tempo: tp, blende: 0.4 }); }
      } else if (z.wahl) {
        const filtern = () => z.wahl.filter((w) => (!w.wenn || w.wenn(S.merke, S)) && (!w.bemerkt || bemerkt(w.bemerkt)) && (!w.ohne || !bemerkt(w.ohne)) && (!w.beweis || beweisDa(w.beweis)));
        let opt = filtern();   // ohne: nur, wenn das NICHT bemerkt wurde   // manche Antworten gibt es nur nach früheren Entscheidungen – oder nur, wenn man hingeschaut hat
        // Reihenfolge mischen, wenn eine Antwort eine Stärke zeigt – sonst wäre „die erste ist die gute“ zu leicht
        const mischen = () => { const o = opt.map((_, k) => k);
          if (opt.some((w) => w.staerke) && !z.fest) for (let k = o.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [o[k], o[r]] = [o[r], o[k]]; }
          return o; };
        let ord = mischen();
        // Steuerpult auf Rot: ruhige Antworten (ruhig: true) sind zu, bis man runterkommt (Atmen, Abstand, Gedanken prüfen)
        let i; const versucht = {};
        for (;;) {
          const rot = pultRot(), gesperrt = {}, tags = {};
          const rh = z.rotHilfe || null;   // eigene Hilfe für diesen Moment (z. B. K1: „Stopp.“ statt Atmen)
          ord.forEach((k, pos) => { if (rot && opt[k].ruhig) gesperrt[pos] = (rh && rh.sperre) || 'Zu viel. Erst atmen.'; else if (opt[k].beweis) tags[pos] = '📎 ' + (opt[k].weil || beweisText(opt[k].beweis) || 'Beweis'); else if (opt[k].bemerkt) tags[pos] = opt[k].weil || 'Weil du hingeschaut hast.'; });
          const extra = Object.keys(gesperrt).length ? (rh ? [rh] : PULT_HILFEN).filter((h) => !versucht[h.id]) : [];
          if (extra.length && rh && rh.toast) ui.toast('<b>🔴 Rot</b><span>' + esc(rh.toast) + '</span>', 'ly-t-ent');
          else if (extra.length && !rh && !S.merke.rotErklaert) { S.merke.rotErklaert = true; sichern(); ui.toast('<b>🔴 Rot</b><span>' + ((S.pult && S.pult.g && S.pult.g !== 'Ruhe' && ((SCHRITTE[S.schritt] || {}).kap || 1) >= 3) ? S.pult.g + ' am Steuer. ' : 'Zu viel. ') + 'Erst atmen (🫁).</span>', 'ly-t-ent'); }
          const r = partnerAn() && z.warum && !extra.length ? await partnerWahl(opt, ord) : await ui.waehle(ord.map((k) => ersetze(opt[k].t)), '', { fest: !!z.fest, gesperrt, tags, extra });
          if (r && typeof r === 'object' && r.extra) {
            versucht[r.extra] = true;
            if (rh && r.extra === rh.id) {   // eigene Hilfe: kurze Szene, dann runter
              ui.dialogZu(); if (rh.merke) S.merke[rh.merke] = true;
              const kap = (SCHRITTE[S.schritt] || {}).kap || 1, l = (S.pultLog = S.pultLog || {})[kap] = (S.pultLog[kap] || { max: 0, rot: 0, hilfen: [] });
              l.hilfen.push(rh.id); sichern();
              if (rh.dann) await spiele(rh.dann);
              pultSetzen({ plus: -(rh.minus || 3) });
            } else await pultHilfe(r.extra);
            // Nach dem Runterkommen neu prüfen, welche Antworten jetzt passen (z. B. ★ folgt der Farbe: Rot → Gelb)
            { const neu = filtern(); if (neu.length !== opt.length || neu.some((w, k) => w !== opt[k])) { opt = neu; ord = mischen(); } }
            continue;
          }
          i = r; break;
        }
        vib(10);
        const w = opt[ord[i]];
        if (w.staerke) staerke(w.staerke);
        if (w.herz) for (const [id, n] of Object.entries(w.herz)) herz(id, n);
        if (w.merke) [].concat(w.merke).forEach((m) => { S.merke[m] = true; });
        sichern();
        merktSich(w);
        if (w.dann && w.dann.length) await spiele(w.dann);
        // „Warum?“ erst nach der Szene (nicht zwischen Wahl und Reaktion). Eine Figur fragt, wenn die Szene es sagt.
        if (z.warum) { const wz = typeof z.warum === 'function' ? z.warum(S.merke) : z.warum; await warumFrage(w, Array.isArray(wz) || (wz && wz.wer) ? wz : null); }
        else if (w.warum) { const wq = typeof w.warum === 'function' ? w.warum(S.merke) : w.warum; if (wq) await warumFrage(w, wq); }
      } else if ('pult' in z) {   // Steuerpult: { pult: { g, w } } setzen, { pult: { plus } } ändern, { pult: null } aus
        pultSetzen(z.pult);
      } else if ('handy' in z) {   // Handy, das jemand hinhält: { handy: { wer, foto: { von, auf, wer }, text, umfrage } } – { handy: null } weg
        handyUngelesen = !!z.handy;
        if (!z.handy) ui.handyBild(null);
        else if (typeof z.handy === 'function') { const h = z.handy(S.merke, S); ui.handyBild({ ...h, fotoErwartet: !!(h.fotoId || h.bild || h.foto), text: ersetze(h.text || ''), chat: (h.chat || []).map((c) => ({ ...c, t: ersetze(c.t || ''), wer: ersetze(c.wer || '') })), bild: h.fotoId ? fotoHolen(h.fotoId) : h.bild || '' }); }
        else ui.handyBild({ ...z.handy, fotoErwartet: !!(z.handy.foto || z.handy.fotoId || z.handy.bild), text: ersetze(z.handy.text || ''), chat: (z.handy.chat || []).map((c) => ({ ...c, t: ersetze(c.t || ''), wer: ersetze(c.wer || '') })), bild: z.handy.foto ? fotoAusWelt(z.handy.foto) : z.handy.fotoId ? fotoHolen(z.handy.fotoId) : z.handy.bild || '' });
      } else if (z.blick) {   // Hinschauen: unten die Leiste, die Kamera geht nah an die gewählte Person
        ui.dialogZu();
        const r = await ui.blickSzene(z.blick, { fokus: (w) => { const p = leute[w]; if (p) { steuerung.fokus = p.pos || p.f.group.position; steuerung.gegenSchuss = false; } },
          vorlesen: (t) => { if (ui.autoVorlesen) ui.vorlesen(t); } });
        S.bemerkt = S.bemerkt || {}; r.gesehen.forEach((k) => { S.bemerkt[k] = true; });
        const kap = (SCHRITTE[S.schritt] || {}).kap || 1, alle = z.blick.personen.flatMap((p) => p.signale.filter((x) => x.key).map((x) => x.key));
        const BL = S.blickLog = S.blickLog || {}; BL[kap] = (BL[kap] || []).concat([{ titel: z.blick.titel || 'Hinschauen', gesehen: r.texte.map((x) => x.t), wichtig: alle.length, bemerkt: r.gesehen.length, uebersehen: (z.blick.uebersehen || []).filter((u) => !r.gesehen.includes(u.key)).map((u) => u.t) }]);
        // Tank-Blick (Werkzeug aus K2): wer die Karte „Sechs Tanks“ hat, tippt danach, welcher Tank leer ist. Die Vermutung öffnet Wege
        // (bemerkt: 'tank_<wer>_<tank>'); ob sie stimmte, steht nur in der Lehrer-Ansicht.
        const T = z.blick.tank;
        if (T && S.merke.tankKarte) {
          const p = leute[T.wer]; if (p) { steuerung.fokus = p.pos || p.f.group.position; steuerung.gegenSchuss = false; }
          const tipp = (await ui.tankBlick(T)) || 'keiner';
          S.merke['tankTipp_' + T.wer] = tipp; S.bemerkt['tank_' + T.wer + '_' + tipp] = true;
          if (tipp === T.leer) { S.bemerkt['tankRichtig_' + T.wer] = true; S.merke['tankRichtig_' + T.wer] = true; }
          const TL = S.tankLog = S.tankLog || {}; TL[kap] = (TL[kap] || []).filter((x) => x.wer !== T.name).concat([{ wer: T.name, tipp, leer: T.leer, richtig: tipp === T.leer }]);
        }
        steuerung.fokus = null; sichern();
      } else if (z.tankZeig) {   // eine Tank-Anzeige steigt/fällt sichtbar: { tankZeig: { wer, tank, verlauf: [..], fake } }
        await ui.tankKurve(typeof z.tankZeig === 'function' ? z.tankZeig(S.merke, S) : z.tankZeig);
      } else if (z.sicht) {   // Andere Sicht (Baustein 5): ein paar Sekunden durch die Augen einer anderen Figur
        await andereSicht(typeof z.sicht === 'function' ? z.sicht(S.merke, S) : z.sicht);
      } else if (z.foto) {   // Foto in der Welt aufnehmen (still), später auf einem Handy zeigen: { foto: 'id', wer, von, auf }
        fotoMerken(z.foto, fotoAusWelt(z));
      } else if (z.schnapp) {   // { schnapp: { id, von: [x, z], sonst: 'platz' } } – jemand fotografiert dich, genau da, wo du bist
        await schnappschuss(z.schnapp);
      } else if (z.ton) {   // { ton: 'kamera' } – kurzer Klang im Gespräch
        ton(z.ton);
      } else if ('gerd' in z) {   // { gerd: 'rafa' | [x, y, z] | null } – Gerd landet (auf dem Kopf von …) oder fliegt weg
        if (!z.gerd) tiere.gerdLos();
        else { const p = typeof z.gerd === 'string' && leute[z.gerd] ? leute[z.gerd].f.group.position : null; const q = p ? [p.x + (z.dx || 0), (z.hoehe || 1.32), p.z + (z.dz || 0)] : z.gerd; if (q && q.length === 3) { tiere.gerdAuf(q[0], q[1], q[2]); const g0 = Date.now(); await new Promise((r) => setTimeout(r, 1200)); while (!tiere.gerdGelandet() && Date.now() - g0 < 2500) await new Promise((r) => setTimeout(r, 100)); tiere.gerdLanden(); /* Gerd sitzt jetzt sicher – Fotos danach zeigen ihn */ } }
      } else if (z.verdacht) {   // { verdacht: 'dario', spur: 'Handy in der Hand, 7:25' } – Verdachts-Wand
        spurMerken(z.verdacht, ersetze(z.spur || ''), z.still);
      } else if (z.beweis) {   // { beweis: 'id', t: '…' } – 📎 in die Galerie
        beweisMerken(z.beweis, ersetze(z.t || '')); sichern();
      } else if (z.bemerke) {   // etwas wurde bemerkt (z. B. im Bus hingeschaut) – öffnet später Antworten mit bemerkt: 'key'
        [].concat(z.bemerke).forEach((k) => { S.bemerkt = S.bemerkt || {}; S.bemerkt[k] = true; }); sichern();
      } else if (z.szene) {
        // Situations-Spiel (situation.js): Ausgang → Folgen (wie eine Wahl: staerke, herz, merke, dann)
        let def = bilderEinsetzen(mischeKarten(z.szene, typeof z.def === 'function' ? z.def(S.merke, S) : z.def));
        if (z.szene === 'verdacht') def = { ...def, leute: (def.leute || Object.keys(S.verdacht || {})).map((p) => { const id = typeof p === 'string' ? p : p.id, L = LEUTE[id] || {}; return { id, name: L.name || id, farbe: L.farbe || '#5b6472', ...(typeof p === 'object' ? p : {}), spuren: (S.verdacht || {})[id] || [] }; }) };
        ui.dialogZu();
        // Nicht durchklicken: Skill-Szenen prüfen, ob sie wirklich gemacht wurden (nie bei Entscheidungen – die haben Folgen, kein Falsch).
        // Sonst „Noch mal“ mit Tipp, höchstens dreimal; danach geht es weiter, und die Lehrer-Ansicht zeigt es.
        let r = {};
        for (let v = 1; ; v++) {
          const lauf = ui[SZ_UI[z.szene] || z.szene](def);
          hilfeKnopf(z.szene, v);
          r = (await lauf) || {};
          const grund = z.pruefe === false ? null : (z.pruefe || PRUEF[z.szene] || (() => null))(r, def);
          if (!grund) { if (v > 1) versuchMerken(z, def, v, true); break; }
          if (v >= 3) { versuchMerken(z, def, v, false); break; }
          await ui.nochmal({ ...grund, versuch: v + 1, max: 3 });
        }
        if (z.szene === 'skillsStunde' && (r.versuche > 1 || r.geschafft === false)) versuchMerken(z, def, r.versuche, r.geschafft !== false);
        if (z.szene === 'skillsStunde' && r.checkVersuche > 1) versuchMerken(z, def, r.checkVersuche, !!r.check, ': Kann-ich-das-Frage');
        if (typeof r.bild === 'string') { if (z.bildId && r.bild) fotoMerken(z.bildId, r.bild); delete r.bild; }
        if (z.szene === 'suchbild') {
          if (z.bildId && def.bildUrl) fotoMerken(z.bildId, def.bildUrl);
          for (const zz of def.ziele || []) if ((r.gefunden || []).includes(zz.id)) { if (zz.beweis) beweisMerken(zz.beweis, ersetze(zz.kurz || zz.t || '')); if (zz.verdacht) spurMerken(zz.verdacht, ersetze(zz.spur || zz.kurz || zz.t || ''), true); }
          const SL = S.suchLog = S.suchLog || {}, kap = (SCHRITTE[S.schritt] || {}).kap || 1;
          SL[kap] = (SL[kap] || []).filter((x) => x.id !== z.id).concat([{ id: z.id, frage: def.frage, gefunden: (r.gefunden || []).length, von: (def.ziele || []).filter((x) => x.richtig !== false).length, falsch: (r.falsch || []).length }]);
        }
        if (z.szene === 'verdacht') { S.merke['verdacht' + ((SCHRITTE[S.schritt] || {}).kap || 1)] = r.wahl; }   // Bild aus der Szene (z. B. „So bist du gelaufen“) → Rückblick
        const key = z.ausgang ? z.ausgang(r, S.merke) : 'standard';
        S.szenen = S.szenen || {}; if (z.id) S.szenen[z.id] = key;
        if (r.merkkarte) { S.skillsHeft = S.skillsHeft || []; if (!S.skillsHeft.some((m) => m.titel === r.merkkarte.titel)) S.skillsHeft.push(r.merkkarte); }   // Skills-Heft im Journal
        S.sz = S.sz || {}; if (z.id) { const kurz = {}; for (const [a, v] of Object.entries(r)) if (typeof v !== 'object' || Array.isArray(v)) kurz[a] = v; S.sz[z.id] = kurz; }
        const f = (z.folgen && (z.folgen[key] || z.folgen.standard)) || {};
        if (f.staerke) [].concat(f.staerke).forEach(staerke);
        if (f.herz) for (const [id, n] of Object.entries(f.herz)) herz(id, n);
        if (f.merke) [].concat(f.merke).forEach((m) => { S.merke[m] = true; });
        sichern();
        if (f.dann && f.dann.length) await spiele(f.dann);
      } else if ('anzeige' in z) {
        setzeAnzeige(z.anzeige, z.wert, z.plus);
      } else if (z.blende) {
        ui.dialogZu(); await ui.blende(ersetze(z.blende)); await new Promise((r) => setTimeout(r, 1300)); await ui.blendeAus(300);   // Zeitsprung
      } else if (z.stunde) {
        // Fachstunde im eigenen Modul (Deutsch, Mathe, Français): nur, wenn der Unterricht eingeschaltet ist – sonst läuft
        // die Stunde im Hintergrund, und man kann sie freiwillig nachholen (🎟 → Stunden)
        if (unterrichtAn() || einstStunde) await fachStunde(z.stunde);
        else {
          ui.dialogZu(); await ui.blende(z.text || ({ deutsch: 'Deutsch. 50 Minuten.', mathe: 'Mathe. 50 Minuten.', francais: 'Français. 50 minutes.' })[z.stunde] || 'Unterricht.'); await new Promise((r) => setTimeout(r, 1100)); await ui.blendeAus(300);
          if (!S.merke.stundeTipp) { S.merke.stundeTipp = true; setTimeout(() => ui.toast('<b>📚 Die ganze Stunde spielen?</b><span>Freiwillig, jederzeit: 🎟 → Stunden.</span>'), 900); }
        }
      } else if (z.tu) {
        const mehr = await TUN[z.tu]?.(...(z.mit && LEUTE[z.mit] ? [{ id: z.mit, name: LEUTE[z.mit].name }] : []));   // { tu, mit: 'ayla' }: Mitspieler
        if (Array.isArray(mehr) && mehr.length) await spiele(mehr);
      } else if (z.hin) {   // Figuren während eines Gesprächs umstellen: { hin: { id: [x, z, yaw, haltung] } }
        for (const [id, w0] of Object.entries(z.hin)) {
          let w = w0;
          if (id === 'du') { steuerung.teleport(w[0], w[1], w[2] || 0); steuerung.kamera(0.016, true); continue; }   // dich an einen Ort stellen (z. B. Pause = ein Ort)
          if (w === 'du') {   // jemand kommt zu dir: 1,4 m vor dich, schaut dich an
            const sp = steuerung.pos, yw = spieler ? spieler.group.rotation.y : 0, x = sp.x + Math.sin(yw) * 1.4, zz = sp.z + Math.cos(yw) * 1.4;
            w = [x, zz, Math.atan2(sp.x - x, sp.z - zz)];
          }
          const p = leute[id]; if (!p) continue; const [x, zz, yaw = 0, h = ''] = w;
          if (p.f.sitzen) p.f.sitzen(h === 'sitzt' || h === 'schlaeft', 0.47);   // auch hinsetzen/aufstehen (z. B. auf die Bank im Hof)
          if (p.f.schlafen) p.f.schlafen(h === 'schlaeft');
          p.pos.set(x, 0, zz); p.yaw = p.basisYaw = yaw; p.haltung = h; p.f.group.position.copy(p.pos); p.f.group.rotation.y = yaw;
          p.f.spiele(h === 'redet' ? 'Interact' : h === 'handy' ? 'Idle_Neutral' : 'Idle'); if (p.f.pose) { if (h === 'handy') p.f.pose('handy', 1e6); else if (p.f.poseAktiv === 'handy') p.f.pose(null); }
        }
      } else if (typeof z.wenn === 'function' && (z.dann || z.sonst)) {   // bedingte Zeilen: { wenn: (merke) => …, dann: [...], sonst: [...] }
        const zs = z.wenn(S.merke, S) ? z.dann : z.sonst;
        if (Array.isArray(zs) && zs.length) await spiele(zs);
      }
    }
  }
  const dbgG = (t) => { try { if (window.__gdbg) window.__gdbg.push(t + ' @' + (S && S.schrittId)); } catch (e) { /* nur Test */ } };
  // Dinge in der Welt, die die Geschichte gerade braucht (Schritt mit dinge: { brunnen: 'gespraech', automat: … }) –
  // z. B. Kapitel 4: am Brunnen und am Automaten ausprobieren, was die Anspannung senkt. Läuft im Rahmen von aktion().
  async function storyDing(tu) {
    const st = SCHRITTE[S.schritt], g = st && !S.fertig && st.dinge && st.dinge[tu];
    if (!g) return false;
    // aktion() hat das Gespräch schon gesperrt (imGespraech), darum hier direkt abspielen
    try { await spiele(typeof g === 'string' ? GESPRAECHE[g] : g); } finally { ui.dialogZu(); ui.handyBild(null); }
    return true;
  }
  async function gespraech(zeilen) {
    if (imGespraech) { dbgG('G-übersprungen ' + JSON.stringify((zeilen || [])[0] || '').slice(0, 50)); return; }
    dbgG('G ' + JSON.stringify((zeilen || [])[0] || '').slice(0, 50));
    imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null); ui.leiseWeg && ui.leiseWeg();
    try { await spiele(zeilen); } finally {
      ui.dialogZu(); ui.handyBild(null); imGespraech = false; input.setEnabled(true); steuerung.frei = true; steuerung.fokus = null; steuerung.gegenSchuss = false; gegenueber = null; if (sprichtJetzt && leute[sprichtJetzt] && leute[sprichtJetzt].f.redet) leute[sprichtJetzt].f.redet(false); sprichtJetzt = null; if (spieler && spieler.redet) spieler.redet(false); sperreBis = performance.now() + 350; sichern();
      if (danach) { const d = danach; danach = null; await d(); }
    }
  }

  // Gespräch in der SePAS (Herr Kuedes): über Erlebtes reden, „Mir geht’s nicht gut“, Hallo – nie ein Verhör
  function sepasGespraech() {
    const m = S.merke || {}, themen = risikoAn() ? sepasThemen(m) : [];
    const wahl = themen.map((id) => ({ t: 'Über „' + SZENEN[id].titel[1] + '“ reden.', merke: 'sepas_' + id, dann: [
      ['kaya', 'Erzähl. Ich hör zu.'], ['erzaehler', 'Du erzählst. Herr Kuedes unterbricht dich nicht.'],
      ['kaya', SEPAS_NACH[id]], ['kaya', 'Okay. Kekse stehen da. Nimm ruhig zwei.']] }));
    wahl.push({ t: '„Mir geht’s gerade nicht gut.“', merke: 'sepasSchlecht', dann: [
      ['kaya', 'Okay. Setz dich. Wir atmen erst mal.'], { tu: 'kurzRaus' },
      ['kaya', 'Besser? Ein bisschen reicht schon.'], ['kaya', 'Du kannst jederzeit wiederkommen. Oder 116 111 anrufen, anonym.']] });
    wahl.push({ t: '„Nur Hallo sagen.“', dann: [['kaya', 'Hallo! Schön, dass du reinschaust. Tür ist offen.']] });
    return [['kaya', m.sepasBesuch ? 'Ah, {name}. Setz dich, wenn du magst.' : 'Hallo {name}. Das hier ist die SePAS. Hier darf man reden.'], { tu: 'sepasBesuch' }, { wahl, fest: true }];
  }

  // ---------- Besondere Momente ----------
  const TUN = {
    kurzRaus: async () => { if (ui.atem) await ui.atem(); else await ui.kurzRaus(); },
    tt3d: async (pa) => { ui.dialogZu(); if (ttSpiel) await ttSpiel(pa); },   // Tischtennis aus einem Gespräch heraus
    // Handschlag aus einem Gespräch heraus ({ tu: 'handschlag', mit: 'dario' }): startet direkt, wenn genau dieses Gespräch zu ist –
    // nicht später mitten in einem anderen und nur, wenn die Person noch in der Nähe steht (sonst wartet das Spiel auf jemanden, der weg ist)
    handschlag: (pa) => { const x = pa && leute[pa.id]; if (!x) return;
      const los = async () => { for (let i = 0; i < 40 && ui.ebeneArt(); i++) await new Promise((r) => setTimeout(r, 250));
        if (!ui.ebeneArt() && x.f.group.visible && steuerung.pos.distanceTo(x.f.group.position) < 5) await handschlagMit(x); };
      if (imGespraech) { const vorher = danach; danach = async () => { if (vorher) await vorher(); await los(); }; } else los(); },
    vertragPlakat: () => { vertragPlakat(); },   // in der SePAS: direkt die Atem-Übung (Kreis)
    sepasBesuch: () => { S.merke.sepasBesuch = (S.merke.sepasBesuch || 0) + 1; sichern(); },
    ...tunN1({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus) }),
    ...tunN2({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus), welt: () => klassenBank(), foto: (id, z) => fotoMerken(id, fotoAusWelt(z)) }),
    ...tunN3({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus) }),
    ...tunN4({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus),
      setzen: (x, z, yaw) => steuerung.setzen(x, z, yaw),
      teleport: (ort) => { const o = welt.orte[ort]; if (o) steuerung.teleport(o.x, o.z, o.yaw); },
      // Foto von dir, aus der Richtung einer Person (Gesicht im Rückblick)
      fotoAufDich: (id, vonWer, fov = 34) => { try { const p = spieler && spieler.group.position, q = leute[vonWer] && leute[vonWer].f.group.position; if (!p || !q) return;
        const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1; fotoMerken(id, fotoAusWelt({ von: [p.x + (dx / d) * 1.4, 1.62, p.z + (dz / d) * 1.4], auf: [p.x, 1.42, p.z], fov })); } catch (e) { /* Foto ist nur Rückblick */ } } }),
    ...tunN5({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus) }),
    ...tunN6({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus), uhr: (h, tag) => { sky.time.setTimeOfDay(h); ui.uhr(h, tag); } }),
    ...tunN7({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus) }),
    ...tunN8({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus) }),
    ...tunN9({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus) }),
    ...tunN10({ get S() { return S; }, ui, anzeige: (art, wert, plus) => setzeAnzeige(art, wert, plus) }),
    stundenplanTipp: () => { ui.toast('<b>Tipp</b><span>' + (TOUCH ? 'Tipp auf ☰: Da ist dein Journal.' : 'Mit Tab oder ☰ öffnest du dein Journal.') + '</span>'); },
    weberTelefon: () => { const w = leute.weber; if (w) w.f.spiele('Interact', { tempo: 0.5 }); },
    stundenplan: () => { S.stundenplan = true; ui.toast('📄 Stundenplan bekommen – steht im Journal.'); },
    // Freischaltung in den ersten fünf Minuten: der eigene Spind (Code steht auf dem Stundenplan)
    spindFrei: () => { S.frei = { ...(S.frei || {}), spind: true }; setTimeout(() => ui.toastLeise('<b>Neu: Spind 117</b><span>Im Gang. Der Code steht auf deinem Plan.</span>', 'ly-t-ent'), 2600); },
    // Running Gag: Ben leiht sich Geld. Der Zähler steht im Journal und wird nie kleiner.
    benSchuld: () => { S.benSchuld = (S.benSchuld || 0) + 2; ui.toast('<b>Ben schuldet dir ' + S.benSchuld + ' €</b><span>Steht im Journal. Für immer, vermutlich.</span>'); },
    benZahlt: () => { S.benZurueck = (S.benZurueck || 0) + 2; ui.toast('<b>Ben hat 2 € zurückgezahlt</b><span>Ein historischer Moment. Steht im Journal.</span>', 'ly-t-ent'); },
    benSchuld4: () => { S.benSchuld = (S.benSchuld || 0) + 4; ui.toast('<b>Ben schuldet dir ' + S.benSchuld + ' €</b><span>Der Zähler im Journal läuft.</span>'); },
    zuSpaet: () => {
      const m = S.merke, z = [];
      if (m.weberGewartet && m.gewartet) z.push(['hoffmann', 'Zehn Minuten zu spät. Am ersten Tag passiert das. Setz dich.']);
      else if (m.gewartet) z.push(['hoffmann', 'Gerade noch. Setz dich.']);
      if (m.falscherPlan) z.push(['hoffmann', 'Zeig mal deinen Plan … Das ist der Plan der 7P1.'], ['erzaehler', 'Ein paar lachen. Mme Tidderich gibt dir ihre eigene Kopie.']);
      return z;
    },
    bingoStart: () => { zeigeBingo(); },
    freiwurf: async () => {
      input.setEnabled(false);
      const t = await ui.freiwurf();
      S.merke.freiwurf = t; ui.toast('Freiwürfe: ' + t + ' von 5 getroffen');
      return t >= 4 ? [['yusuf', t + ' von 5.'], ['ben', 'Okay. Du spielst nicht zum ersten Mal.']]
        : t >= 2 ? [['ben', t + ' von 5. Ich hatte drei.'], ['yusuf', 'Zwei.']]
        : [['ben', t + ' von 5. Der Korb ist schief.'], ['yusuf', 'Ist er nicht.']];
    },
    n1_kunstLina: () => (S.merke.linaTisch ? [['lina', '(leise) Du warst gestern an meinem Tisch.'], ['erzaehler', 'Sie rutscht ein Stück zur Seite. Bei Lina ist das viel.']] : []),
    tablett: () => {},
    gegessen: async () => {   // Spielfigur setzt sich mit an den Tisch (gegenüber)
      const sitz = S.merke.tisch === 'p1' ? [19.55, -10.6, Math.PI / 2] : S.merke.tisch === 'mila' ? [19.55, -4.9, Math.PI / 2] : S.merke.tisch === 'lina' ? [16.65, -5.9, -Math.PI / 2] : S.merke.tisch === 'ben' ? [18.15, -10.1, -Math.PI / 2] : [12.25, -10.1, -Math.PI / 2];
      steuerung.setzen(sitz[0] - Math.sin(sitz[2]) * 0.1, sitz[1] - Math.cos(sitz[2]) * 0.1, sitz[2]);
      await new Promise((r) => setTimeout(r, 1400));
      await ui.bild('Mittagspause', S.merke.tisch === 'p1' ? 'Kenan redet die ganze Zeit über Gerd. Dario sagt kein einziges Wort.' : S.merke.tisch === 'mila' ? 'Mila gibt dir einen Hörer. Ihr hört Regen. Keiner redet. Es ist gut so.' : S.merke.tisch === 'ben' ? 'Ben erzählt von seinem Hund. Jo schaut die ganze Zeit aufs Handy. Einmal lachen alle drei. Du weißt nicht genau, worüber.' : S.merke.tisch === 'noah' ? 'Noah rechnet, wie viele Steine die Turmuhr braucht. Zweimal verrechnet er sich. Beim dritten Mal sagt er: „Zwölf. Wusste ich.“' : S.merke.tisch === 'lina' ? 'Lina zeichnet weiter. Am Ende schiebt sie dir die Serviette rüber. Die Kantine, von oben. Du bist auch drauf.' : 'Ayla trommelt einen Takt auf das Tablett. Noah versucht mitzuhalten und verschüttet sein Wasser. Alle lachen, Noah auch.', 3);
    },
    plakat: async () => {
      const m = S.merke;
      const text = m.linaGefragt ? 'Lina malt die Orte, wo einen keiner nervt. Jeden erkennt man. Jo malt das Gebäude. Riesig.' : m.ideeGeklaut ? 'Jo malt. Lina malt aus. Sie guckt dich kein einziges Mal an.' : m.joMacht ? 'Jo malt das Gebäude. Lina malt aus. Dein Handy-Akku: 12 %.' : 'Jo malt das Gebäude. Das Gebäude hat jetzt einen Drachen.';
      await ui.bild('20 Minuten später …', text, 3);
    },
    plakatEnde: () => {
      const m = S.merke;
      if (m.hoffmannGelaestert) return [['hoffmann', '(zu dir, trocken) Schräg. Aber pünktlich fertig.'], ...TUN.plakatEndeKern()];
      return TUN.plakatEndeKern();
    },
    plakatEndeKern: () => {
      const m = S.merke;
      if (m.ideeGeklaut) return [['hoffmann', 'Orte, wo einen keiner nervt. Gut. Von wem?'],
        { wahl: [
          { t: '„Von mir.“', herz: { hoffmann: 1, lina: -2 }, merke: 'ideeBehalten', dann: [['hoffmann', 'Stark, {name}.'], ['erzaehler', 'Lina guckt aus dem Fenster. Sehr lange.']] },
          { t: '„Eigentlich von Lina.“', staerke: 'ehrlich', herz: { lina: 1 }, dann: [['jo', 'Hä? Du hast doch gesagt …'], ['hoffmann', 'Aha. Dann: gut, Lina.'], ['erzaehler', 'Unter dem Tisch: ein Zettel. Ein gezeichneter Daumen.']] },
        ] }];
      if (m.linaGefragt) return [['hoffmann', 'Orte ohne Nerverei. Wessen Idee?'], ['jo', 'Linas. Das Gebäude ist von mir. Und der Drache.']];
      if (m.joMacht) return [['hoffmann', 'Schönes Gebäude. Und ihr zwei?'], ['jo', 'Ausgemalt. Und {name} war am Handy.'], ['hoffmann', '{name}. Handy. Mein Pult. Bis 16 Uhr.'], ['weber', '(durch die Tür) 16 Uhr. Nicht 16:05.']];
      return [['hoffmann', 'Schönes Gebäude, Jo. Warum hat es einen Drachen?'], ['jo', 'Weil es geht.'], ['lina', '(ganz leise) … ausgemalt.']];
    },
    // ---------- Zweite Jugend-Kritik: neue Folgen (Kapitel 1–3) ----------
    noahTisch: () => {
      const m = S.merke;
      if (m.noahKlebt) return [['noah', 'Hier! Platz frei gehalten. Mit meiner Jacke.'], ['ayla', 'Seit zehn Minuten. Er hat Ben weggeschickt.']];
      if (m.noahGeneckt) return [['noah', '(zu Ayla) Das ist die Person mit dem Prospekt.'], ['ayla', '(guckt Noah an. Lacht.) Stimmt aber.']];
      if (m.noahKopfhoerer) return [['noah', 'Oh. Ohne Kopfhörer. Du kannst also hören.']];
      return [['noah', 'Hey! Setz dich. Der Stuhl wackelt. Alle wackeln.']];
    },
    aylaTisch: () => [{ wahl: [
      ...(S.gefragt.includes('ayla') ? [{ t: '„Ja. Und du spielst Bass.“', staerke: 'zuhoeren', herz: { ayla: 2 }, merke: 'aylaBand', dann: [
        ['ayla', 'Du hast zugehört? Wow. Ich hab eine Band.'], ['ayla', 'Wir haben noch keinen Namen. Und keinen Proberaum.'], ['erzaehler', 'Sie zeigt dir Bass-Videos. Die ganze Pause. Noah gähnt.']] }] : []),
      { t: '„Ja. Die Tidderich ist schräg, oder?“', staerke: 'humor', herz: { ayla: 1, noah: 1 }, merke: 'hoffmannGelaestert', dann: [
        ['ayla', '(lacht) Total. „Neue Methode!“'], ['noah', '(wird blass) Sie steht hinter dir.'], ['hoffmann', '(mit Tablett) Guten Appetit. Schräg grüßt.']] },
      { t: '(Nicken. Essen.)', dann: [['erzaehler', 'Ayla redet mit Noah weiter. Du isst. Das Curry ist okay.']] },
    ] }],
    samstag: () => {
      const m = S.merke;
      if (m.doppeltZugesagt) return [['noah', 'Samstag. Wir haben bis halb drei gewartet.'], ['noah', 'Ayla sagt, bei ihr warst du auch nicht.'],
        { wahl: [
          { t: '„Hab’s nicht geschafft. Sorry.“', staerke: 'ehrlich', dann: [['noah', 'Hättest schreiben können.']] },
          { t: '„Mir ist was dazwischengekommen.“', dann: [['noah', 'Hm. Okay.']] },
          { t: '(Schulterzucken.)', herz: { noah: -1 }, dann: [['noah', '… Ja. Okay.']] },
        ] }];
      if (m.samstagNoah) return [['noah', 'Die vom Bolzplatz fragen, ob du wieder kommst.']];
      if (m.samstagAyla) return [['noah', 'Und? Die Band?'], ['erzaehler', 'Drei Leute. Zwei Lieder. Eins davon zweimal.']];
      return [];
    },
    anruf: () => [
      ['weber', 'Annexe Junglinster, Sekretariat. Weber.'],
      { wahl: [
        { t: '„Guten Morgen. {name}, 7P2. Bus verpasst.“', herz: { weber: 1 }, dann: [['weber', 'Mit Noah? Gut. Wann seid ihr da?']] },
        { t: '„Der Bus war zu früh!“', merke: 'busAusrede', dann: [['weber', 'Der 7:35? Der ist seit Jahren pünktlich.'], ['weber', 'Aber gut. Wann seid ihr da?']] },
        { t: '„Äh … hallo? Ich bin’s.“', dann: [['weber', 'Wer ist „ich“? Name, Klasse.'], ['du', '{name}. 7P2. Bus weg.'], ['weber', 'Wann seid ihr da?']] },
      ] },
      ['du', 'Halb neun. Mit dem nächsten.'],
      ['weber', 'Ich sag’s Mme Tidderich.'],
      ['noah', '(flüstert) Wie machst du das?'],
    ],
    spaetFolge: () => {
      const m = S.merke;
      if (m.nichtAngerufen) return [['hoffmann', 'Unentschuldigt, ihr zwei. Mme Weber hat zuhause angerufen.'],
        { wahl: [
          { t: '„Wir haben nicht angerufen. Stimmt.“', staerke: 'ehrlich', dann: [['hoffmann', 'Zettel. Unterschrieben. Beide.'], ['noah', '(leise) Das gibt Ärger. Großen.']] },
          { t: '„Noah sollte anrufen.“', herz: { noah: -2 }, merke: 'noahGeschoben', dann: [['noah', 'Was? Das …'], ['hoffmann', 'Noah: Zettel. {name}: setzen.'], ['erzaehler', 'Noah sagt bis Mittag kein Wort.']] },
          { t: '„Mein Akku war leer.“', dann: [['hoffmann', 'Und Noahs auch. Klar. Zettel, beide.']] },
        ] }];
      if (m.noahRuft) return [['hoffmann', 'Noah ist entschuldigt. Du stehst nicht auf meinem Zettel.'],
        { wahl: [
          { t: '„Ich war mit Noah. Er hat mich vergessen.“', herz: { noah: -1 }, dann: [['noah', 'Sorry! Ich war so nervös.'], ['hoffmann', 'Okay. Ich trag dich nach.']] },
          { t: '„Dann ruf ich jetzt an.“', staerke: 'klar', dann: [['jo', 'Jetzt? Live? Bitte, ja.'], ['hoffmann', 'Lass. Ich geh in der Pause zu Weber.']] },
          { t: '(Schulterzucken. Hinsetzen.)', merke: 'fehlstunde', dann: [['hoffmann', 'Dann steht da „unentschuldigt“.']] },
        ] }];
      return [['hoffmann', 'Ah, da seid ihr. Mme Weber hat Bescheid gesagt.'], ['jo', 'Guten Morgen, Hoheit.'],
        { wahl: [
          { t: '„Morgen, Jo. Hast mich vermisst?“', staerke: 'humor', herz: { jo: 1 }, dann: [['jo', '(grinst) Keine Sekunde.']] },
          { t: '(Hinsetzen. Nicht hinschauen.)', staerke: 'ruhig', dann: [['erzaehler', 'Ein paar lachen. Dann ist es vorbei.']] },
        ] }];
    },
    regalWackelt: () => (S.merke.brettVersteckt ? [['erzaehler', 'Das Regal wackelt. Ein Brett ist kürzer.'], ['becker', '(misst) Wer hat das auf den Stapel gelegt?'],
      { wahl: [
        { t: '„Ich. War zu kurz.“', staerke: 'ehrlich', herz: { becker: 1 }, dann: [['becker', 'Nächstes Mal: Restekiste. Nicht Stapel.']] },
        { t: '(Kenan anschauen.)', herz: { kenan: -2 }, merke: 'kenanAngeschaut', dann: [['becker', 'Kenan?'], ['kenan', '… Ja. Meins.'], ['erzaehler', 'Kenan sagt den Rest der Stunde nichts.']] },
        { t: '„Keine Ahnung.“', dann: [['kenan', '(schaut dich an. Sagt nichts.)'], ['becker', 'Dann neu. Zu zweit.']] },
      ] }] : [['kenan', 'Nicht schlecht für den ersten Tag.']]),
    noahSchuld: () => (S.merke.noahGeschoben ? [['noah', 'Du schuldest mir was. Wegen dem Zettel.']] : []),
    torGespraech: () => (S.merke.torWeg ? [['hoffmann', 'Montag, Tor. Wir reden noch.']] : []),
    // ---------- Kapitel 7: Praktikum ----------
    k7Platz: () => (S.merke.berufHolz
      ? [['erzaehler', 'Dein Name: „Werkstatt, M. Becker“. Mit Stern.'], ['noah', 'Wieso hast du schon was? … Ah. Becker.']]
      : [['erzaehler', 'Dein Name. Daneben: nichts. „Bitte zum SePAS.“'], ['noah', 'Bei mir auch. Wir sind die Reste.']]),
    k7Jo: () => {
      const m = S.merke;
      if (m.berufHolz) return [['jo', 'Werkstatt? Viel Spaß mit der Taucherbrille.']];
      if (m.joVerpetzt || m.racheJo) return [['jo', 'Mein Onkel sucht noch wen. Garage.'], ['jo', '(schaut dich an) Keinen, der petzt.'], ['noah', '(leise) Mich hat er auch nicht gefragt.']];
      return [['jo', 'Mein Onkel sucht noch wen. Garage. Reifen schleppen.'],
        { wahl: [
          { t: '„Ernsthaft? Ich komm.“', staerke: 'entscheiden', herz: { jo: 1, noah: -1 }, merke: 'garageJo', dann: [['jo', 'Sieben Uhr. Bist du zu spät, bin ich dran.'], ['noah', '(leise) Und ich?']] },
          { t: '„Frag Noah. Der hat auch nix.“', staerke: 'einbeziehen', herz: { noah: 2 }, merke: 'garageNoah', dann: [['jo', 'Noah? Der hebt keinen Reifen.'], ['noah', 'Doch! … Vielleicht.'], ['jo', '… Okay. Noah.']] },
          { t: '„Bei dir? Nee, danke.“', herz: { jo: -1 }, dann: [['jo', 'Dann Kantine. Viel Spaß mit Kremer.']] },
        ] }];
    },
    k7Unterschrift: () => {
      const m = S.merke;
      if (m.gefaelscht) return [['kaya', 'Mme Tidderich hat mir deinen Zettel gezeigt. Von neulich.'], ['kaya', 'Die Unterschrift sieht aus wie Noahs Schrift.'], ['erzaehler', 'Noah, an der Tür, wird ganz still.'],
        { wahl: [
          { t: '„Die ist echt.“', merke: 'kayaRuftAn', dann: [['kaya', 'Okay. Dann ruf ich kurz zuhause an. Zum Prüfen.']] },
          { t: '„Hat Noah gemacht. Ich hab ihn gefragt.“', staerke: 'ehrlich', herz: { noah: -1 }, merke: 'faelschungZu', dann: [['kaya', 'Danke. Mme Tidderich muss ich’s sagen. Nur das.'], ['noah', '(leise) Super. Danke.']] },
          { t: '„Hat Noah gemacht. Ohne mich zu fragen.“', herz: { noah: -3 }, merke: 'noahGeopfert', dann: [['noah', 'Was?!'], ['kaya', 'Noah. Bleib mal kurz hier.']] },
          { t: '(Schweigen.)', dann: [['kaya', 'Okay. Donnerstag ist Elternabend. Ich frag dort.']] },
        ] }];
      if (m.zettelVerloren) return [['kaya', 'Mme Tidderich sagt, dein Zettel ist „verloren“.'], ['kaya', 'Der hier geht nicht verloren. Ja?']];
      if (m.haStress || m.hoffmannReden) return [['kaya', 'Wenn unterschreiben zuhause schwer ist: sag nur das.'], ['kaya', 'Warum, musst du nicht sagen.'],
        { wahl: [
          { t: '„Geht schon. Ich bring’s.“', dann: [['kaya', 'Okay.']] },
          { t: '„Rufen Sie an. Morgens ist es ruhig.“', staerke: 'hilfe', dann: [['kaya', 'Morgens. Notiert.']] },
        ] }];
      return [];
    },
    k7Garage: () => {
      const m = S.merke;
      if (m.berufHolz) return [['kaya', 'Werkstatt. Becker. Morgen 7:30. Nicht 7:35.']];
      if (m.garageJo) return [['kaya', 'Garage? Der Onkel will dich erst sehen. Samstag.'], ['kaya', 'Diese Woche: Kantine. Oder du findest heute was.']];
      if (m.garageNoah) return [['kaya', 'Noah, Jos Onkel will dich Samstag sehen.'], ['noah', '(strahlt) Echt?'], ['kaya', '{name}: Bäcker anrufen. Sonst Kantine.']];
      if (m.berufMenschen) return [['kaya', 'Du wolltest was mit Menschen. Kantine sind viele Menschen.'], ['kaya', 'Ruf vorher noch beim Bäcker an.']];
      return [['kaya', 'Bei dir ist noch nichts. Ruf heute beim Bäcker an.'], ['kaya', 'Sonst bleibt die Kantine.']];
    },
    weberKennt: () => (S.merke.portiWeber ? [['weber', 'Du hast mal Bens Portemonnaie gebracht. Weiß ich noch.']]
      : S.merke.diebstahlGelogen ? [['weber', '(schaut dich lange an) Ich bin bis 16 Uhr hier.']] : []),
    lucaHaube: () => (S.merke.lucaAngelegt || S.merke.lucaGepetzt ? [['luca', '(mit Haube) Kantinen-Polizei. Jetzt in echt.']]
      : S.merke.lucaBeschuldigt ? [['luca', 'Kenan sagt, du hast mich verdächtigt. Danke auch.']]
      : [['luca', '(mit Haube) Sag nix. Ich weiß, wie ich aussehe.']]),
    lucaTeilt: () => (S.merke.lucaWitz
      ? [['luca', 'Deal. Ich hasse schälen.'], ['erzaehler', 'Zwei Kisten um Viertel vor neun.'], ['kremer', '(nickt nur)']]
      : [['luca', 'Ich bin seit gestern hier. Ich sag, wer schält.'], ['erzaehler', 'Du schälst. Er schaut zu. Kremer sieht es nicht.']]),
    kenanBetreuer: () => {
      const m = S.merke;
      if (m.kenanVerpfiffen) return [['kenan', 'Ausgerechnet du.'], ['kenan', 'Wegen dir kam ein Brief nach Hause.'],
        { wahl: [
          { t: '„Am Tor hätte ich die Klappe halten können.“', staerke: 'ehrlich', herz: { kenan: 1 }, dann: [['kenan', 'Hättest du. … Okay. Brille auf.']] },
          { t: '„Du hast die Kippe vor mich geworfen.“', staerke: 'klar', dann: [['kenan', '(Pause) … Stimmt.'], ['kenan', 'Trotzdem. Ich zeig’s einmal.']] },
          { t: '(Nichts sagen. Brille auf.)', dann: [['kenan', 'Bohren. Schrauben. Fertig. Mehr sag ich nicht.']] },
        ] }];
      if (m.schuldGenommen || m.kenanSchuldet) return [['kenan', 'Becker sagt, ich bin für dich verantwortlich.'], ['kenan', 'Passt. Ich schulde dir eh was.']];
      if (m.torWeg) return [['kenan', 'Ah. Tor. Weggerannt. Ich erinnere mich.']];
      return [['kenan', 'Becker sagt, ich bin für dich verantwortlich. Also: zuhören.']];
    },
    quitt: () => (S.merke.kenanVerpfiffen && S.merke.kenanGerettet ? [['kenan', '(leise) Tor und Bohrer. Jetzt sind wir quitt.']]
      : S.merke.kenanVerpfiffen && S.merke.kenanVerraten2 ? [['kenan', 'Zweimal. Merk ich mir.']] : []),
    k7Mila: () => {
      const m = S.merke;
      const z = [['mila', m.berufHolz ? 'Du hast Sägemehl in den Haaren.' : 'Du riechst nach Zwiebel. Stark.'], ['mila', 'Freitag präsentieren wir zwei. Hat Mme Tidderich so verteilt.']];
      if (m.milaVerleugnet) z.push(['mila', 'Keine Sorge. Ich sag allen, wir sind „niemals“ was.'],
        { wahl: [
          { t: '„Das in der Kantine war feige.“', staerke: 'ehrlich', herz: { mila: 2 }, merke: 'milaVersoehnt', dann: [['mila', '… Ja. War es.'], ['mila', 'Freitag redest du zuerst.']] },
          { t: '„Ich frag Mme Tidderich, ob ich allein darf.“', staerke: 'abstand', herz: { mila: -1 }, merke: 'alleinPraesentieren', dann: [['mila', 'Mach. Ich frag nicht für dich.']] },
          { t: '„Luca hat genervt. Mehr war nicht.“', herz: { mila: -1 }, dann: [['mila', 'Luca hat nicht „niemals“ gesagt.']] },
        ] });
      else if (m.geruechtStehen) z.push(['mila', 'Die fragen immer noch, ob wir … du weißt.'], ['mila', 'Ich sag jetzt einfach ja. Spart Zeit.'],
        { wahl: [
          { t: '„Dann sag ich auch ja.“', staerke: 'humor', herz: { mila: 1 }, dann: [['mila', '(lacht. Laut.)']] },
          { t: '„Lieber nicht. Ernsthaft.“', staerke: 'klar', dann: [['mila', 'Okay. Dann: geht keinen was an.']] },
        ] });
      else z.push(['mila', 'Ich mach die Folien. Du redest. Deal?'],
        { wahl: [
          { t: '„Deal.“', herz: { mila: 1 }, dann: [] },
          { t: '„Andersrum. Ich red nicht gern.“', staerke: 'klar', dann: [['mila', 'Ich auch nicht. Dann jeder die Hälfte.']] },
        ] });
      return z;
    },
    k7Noah: () => {
      const m = S.merke;
      if (m.noahGeopfert) return [['erzaehler', 'Noah steht auf, als du kommst. Er geht.']];
      if (m.beweisDu) return [['noah', 'Der Screenshot von dir. Für Kuedes.'], ['noah', 'Ich hab ihn nie geschickt. Sorry.'],
        { wahl: [
          { t: '„Weiß ich. Hab’s gemerkt.“', staerke: 'lesen', dann: [['noah', 'Jo hätte sofort gewusst, dass ich’s war.']] },
          { t: '„Dann schick ihn jetzt.“', staerke: 'klar', dann: [['noah', 'Geht nicht. Ich hab den Chat gelöscht. Aus Panik.'], ['noah', 'Alles weg. Auch das Bild.']] },
          { t: '„Feige, Noah.“', herz: { noah: -2 }, dann: [['noah', 'Ja.'], ['erzaehler', 'Er steht auf. Er geht zum Brunnen.']] },
        ] }];
      return [['noah', m.garageNoah ? 'Samstag Garage. Ich hab jetzt schon Angst.' : 'Ich hab immer noch nix. Nur Kuedes.']];
    },
    benKasse: () => {
      const m = S.merke;
      if (m.zwanzigGenommen && m.diebstahlGelogen) return [['ben', '(in der Schlange) Echt jetzt? {name} an der Kasse?'], ['kremer', 'Wieso?'],
        { wahl: [
          { t: '„Ich hab damals Bens Geld genommen.“', staerke: 'ehrlich', herz: { ben: 1 }, merke: 'diebstahlSpaet', dann: [['kremer', '(lange Pause) Dann heute Tabletts. Morgen sehen wir.'], ['ben', '… Okay. Wenigstens jetzt.']] },
          { t: '„Ben spinnt. Frag ihn, was er meint.“', herz: { ben: -1 }, merke: 'kasseBeobachtet', dann: [['ben', 'Frag die Tidderich.'], ['kremer', 'Ich zähl heute Abend. Auf den Cent.']] },
          { t: '(Kremer die Kasse geben. Wortlos.)', staerke: 'abstand', merke: 'keineKasse', dann: [['kremer', 'Hm. Dann Tabletts.']] },
        ] }];
      if (m.diebstahlZugegeben) return [['ben', 'An die Kasse? Mutig, Frau Kremer.'], ['kremer', 'Weiß ich. Ist geklärt.'], ['ben', '… Hm.']];
      if (m.vierGenommen && m.benMisstrauen) return [['ben', '(zu Yusuf, laut genug) Zähl dein Wechselgeld.']];
      return [['ben', 'Krieg ich Rabatt? … Nein? Okay.']];
    },
    lucaKarte: () => {
      if (S.merke.diebstahlSpaet || S.merke.keineKasse) return [['erzaehler', 'An der Kasse: Luca. Rotes Licht. Karte leer.'], ['kremer', '(leise) Geht heute.'], ['erzaehler', 'Luca sieht, dass du es gesehen hast.']];
      return [['erzaehler', 'Luca ist dran. Karte drauf. Rotes Licht.'], ['luca', '(leise) Leer. Lass mich durch. Merkt keiner.'],
        { wahl: [
          { t: '„Karte leer. Geht nicht.“', staerke: 'klar', herz: { luca: -2 }, dann: [['luca', 'Eine Woche hier und schon Chef.'], ['erzaehler', 'Er stellt das Tablett hin. Und geht.']] },
          { t: '(Durchwinken.)', herz: { luca: 2 }, merke: 'lucaDurch', dann: [['luca', '(nickt. Sagt nichts.)'], ['erzaehler', 'Keiner hat’s gesehen. Glaubst du.']] },
          { t: '„Frau Kremer? Lucas Karte ist leer.“', staerke: 'hilfe', herz: { luca: -1, kremer: 1 }, dann: [['kremer', '(leise) Geht heute. Sag zuhause Bescheid.'], ['luca', '(rot) Musst du das so laut sagen?']] },
          { t: '(Zwei Euro aus deiner Tasche drauflegen.)', staerke: 'loyal', herz: { luca: 1 }, merke: 'lucaBezahlt', dann: [['luca', 'Was soll das? … Okay. Danke.'], ['erzaehler', 'Zwei Euro weg. Deine.']] },
        ] }];
    },
    k7Bogen: () => {
      const m = S.merke;
      if (m.berufHolz) return [['erzaehler', m.kenanGerettet ? 'Becker: „Pünktlich. Der Bohrer? Glaub ich nicht ganz.“' : 'Becker: „Pünktlich. Tempo üben.“']];
      return [['erzaehler', m.lucaDurch ? 'Kremer: „Fleißig. Kasse: ein Essen fehlt. Wir reden.“'
        : m.diebstahlSpaet ? 'Kremer: „Spüle gut. Kasse später.“' : 'Kremer: „Zack, zack. Geht doch.“']];
    },
    k7Folgen: () => {
      const m = S.merke, z = [];
      if (m.garageNoah) z.push(['noah', 'Jos Onkel nimmt mich. Ab nächstem Monat.'], ['noah', 'Wegen dir. Weißt du, oder?']);
      if (m.garageJo) z.push(['jo', 'Samstag, sieben Uhr. Mein Onkel wartet nicht.']);
      if (m.noahGeopfert) z.push(['erzaehler', 'Noah setzt sich ganz vorne hin. Neben den Fahrer.']);
      if (m.kayaRuftAn) z.push(['erzaehler', 'Dein Handy: drei verpasste Anrufe. Von zuhause.']);
      if (m.milaVersoehnt) z.push(['mila', 'Präsentation war okay. Du hast zu schnell geredet.']);
      else if (m.alleinPraesentieren) z.push(['erzaehler', 'Mila steigt hinten ein. Ohne zu schauen.']);
      if (m.kenanGerettet && m.kenanVerpfiffen) z.push(['kenan', '(im Vorbeigehen) Quitt.']);
      if (!z.length) z.push(['noah', 'Erste Arbeitswoche. Ich bin so müde.']);
      return z;
    },
    // ---------- Kapitel 6: kleine Schritte ----------
    torCheck: async () => { const v = await ui.skala({ frage: 'Wie stark ist es gerade?', links: 'ganz ruhig', rechts: 'sehr stark' }); S.merke.torWert = v; sichern(); },
    kayaStart: () => (S.merke.torHeim ? [['kaya', 'Gestern warst du nicht da. Kein Verhör.'], ['kaya', 'Bauch?'], { wahl: [{ t: '(Nicken.)', dann: [] }, { t: '„Geht schon.“', dann: [['kaya', 'Okay.']] }] }]
      : [['kaya', 'Gestern war zäh, oder? Sah man dir an.']]),
    leiterBauen: async () => {
      const ord = await ui.sortieren({ titel: 'Was geht, was ist hart?', frage: 'Tipp zuerst an, was für dich am leichtesten wäre.', teile: LEITER });
      S.leiter = ord; sichern();
      const t = (id) => LEITER.find((l) => l.id === id).t;
      return [['kaya', 'Unten: „' + t(ord[0]) + '“.'], ['kaya', 'Oben: „' + t(ord[ord.length - 1]) + '“. Das kommt später.']];
    },
    leiterStart: () => {
      const rang = (S.leiter || []).indexOf('pause');
      S.merke.pauseKurz = rang >= 2;
      return [['kaya', 'Die Pause kommt sowieso jeden Tag. Da fangen wir an.'],
        ['kaya', rang >= 2 ? 'Steht bei dir weit oben. Also nur eine halbe Minute.' : 'Zwei Minuten bei den anderen stehen. Reden musst du nicht.']];
    },
    probePause: async () => {
      const vorher = await ui.skala({ frage: 'Wie stark ist die Anspannung jetzt?' });
      const r = await mutprobe({ titel: 'Bei den anderen bleiben', mitte: welt.orte.preau, r: 5.5, dauer: S.merke.pauseKurz ? 30 : 45, start: vorher,
        hinweis: 'Bleib in der Nähe. Reden musst du nicht.',
        saetze: [{ bei: 0.3, wer: 'yusuf', text: 'Hat wer Bio gemacht?' }, { bei: 0.55, wer: 'ayla', text: '(lacht über was auf Noahs Handy)' }, { bei: 0.8, wer: 'noah', text: '(nickt dir zu)' }] });
      const nachher = await ui.skala({ frage: r.geblieben ? 'Und jetzt, am Ende?' : 'Und jetzt, wo du weg bist?' });
      logMut('pause', 'Pause bei der Gruppe', vorher, nachher, r);
      if (r.geblieben) { staerke('bleiben'); return [['erzaehler', 'Vorher: ' + vorher + '. Am Ende: ' + nachher + '.'], ...(nachher < vorher ? [['erzaehler', 'Irgendwann lachst du übers Katzenvideo mit. Gemerkt hat’s keiner.']] : [['erzaehler', 'Heute ging’s kaum runter. Kommt vor.']]), ['noah', 'Kommst du morgen wieder her?'], { wahl: [{ t: '„Mal sehen.“', dann: [] }, { t: '„Ja.“', herz: { noah: 1 }, dann: [['noah', 'Cool.']] }] }]; }
      return [['erzaehler', 'Du bist nach ' + r.sek + ' Sekunden gegangen.'], ['erzaehler', 'Später, im Gang. Herr Kuedes: „Wie lang warst du da?“'],
        { wahl: [{ t: '„' + r.sek + ' Sekunden.“', dann: [['kaya', 'Zählt. Nächstes Mal: so lang plus fünf.']] }, { t: '„Kaum. Bringt eh nix.“', dann: [['kaya', 'Notiert. Morgen nochmal? Ich wette einen Keks.']] }] }];
    },
    sicherVorher: async () => { S.merke.sicherV = await ui.skala({ kicker: 'Dein Kopf', frage: 'Wie sicher bist du, dass es um dich geht?', links: 'gar nicht', rechts: 'total sicher' }); sichern(); },
    sicherNachher: async () => {
      const n = await ui.skala({ kicker: 'Dein Kopf', frage: 'Und jetzt: Wie sicher, dass es um dich ging?', links: 'gar nicht', rechts: 'total sicher' });
      logMut('lachen', 'Das Lachen im Gang', S.merke.sicherV || 3, n, { geblieben: true }, 'Wie sicher: „Die lachen über mich“');
      return [['erzaehler', 'Vorhin: ' + (S.merke.sicherV || 3) + ' von 5. Jetzt: ' + n + ' von 5.']];
    },
    tafelFolge: () => {
      const m = S.merke;
      if (m.tafelGelesen) logLeiter('tafel', 'ok');
      else if (m.tafelGleich || m.tafelKarte) logLeiter('tafel', 'halb');
      if (m.tafelStumm && !m.karte) return [['erzaehler', 'Nach der Stunde.'], ['hoffmann', '(packt ein) Vorhin. Blöd gelaufen.'], ['hoffmann', 'Nächstes Mal sag einfach „gleich“. Dann komm ich zurück.']];
      if (m.tafelStumm) return [['erzaehler', 'Nach der Stunde.'], ['hoffmann', 'Die Karte darfst du echt benutzen. Ich mein das so.']];
      if (m.tafelKlo) return [['erzaehler', 'Nach der Stunde. Mme Tidderich sagt nichts. Sie nickt nur.']];
      return [];
    },
    fehlerAufgabe: async () => {
      await ui.quiz([{ id: 'k6f', fach: 'Mathe', frage: '2,5 + 1,25 = ?', antworten: ['3,75', '3,30', '2,75'], richtig: 0, erklaerung: 'Komma unter Komma: 2,50 + 1,25 = 3,75.' }], { titel: 'Ein Fehler' });
      if (S.merke.testFrage) logLeiter('frage', 'ok');
    },
    stufeVorschlag: () => {
      const l = S.leiter || [], b = l.indexOf('baecker'), k = l.indexOf('kantine');
      const leichter = b >= 0 && k >= 0 ? (b < k ? 'der Bäcker' : 'die Kantine') : 'der Bäcker';
      return [['kaya', 'Auf deiner Liste ist {x} leichter.'.replace('{x}', leichter)], ['kaya', 'Du entscheidest.']];
    },
    probeBaecker: async () => {
      const vorher = await ui.skala({ frage: 'Wie stark ist die Anspannung jetzt?' });
      const r = await mutprobe({ titel: 'In der Schlange bleiben', mitte: welt.orte.baeckerSchlange, r: 4, dauer: 30, start: vorher, hinweis: 'Bleib in der Schlange.',
        saetze: [{ bei: 0.4, wer: 'baeckerin', text: 'Zwei Croissants? Bitte schön.' }, { bei: 0.75, wer: 'baeckerin', text: 'Der Nächste, bitte.' }] });
      if (!r.geblieben) {
        const n = await ui.skala({ frage: 'Und jetzt, wo du weg bist?' });
        logMut('baecker', 'Beim Bäcker bestellen', vorher, n, r);
        return [['erzaehler', 'Du gehst zurück. Ohne Teilchen.'], ['erzaehler', 'Nach ' + r.sek + ' Sekunden. Nächstes Mal: kürzer anstellen. Oder mit Mila.']];
      }
      const z = [['baeckerin', 'Und für dich?'], { wahl: [
        { t: '„Ein Kirsch-Teilchen, bitte.“', staerke: 'mut6', merke: 'bestellt', dann: [['baeckerin', 'Eins fünfzig.'], ['erzaehler', 'Du zahlst. Sie sagt „Schönen Tag“. Das war’s.']] },
        { t: '(Aufs Teilchen zeigen.) „Das da.“', merke: 'bestellt', dann: [['baeckerin', 'Kirsch? Eins fünfzig.'], ['erzaehler', 'Du hast ein Teilchen. Keiner hat was gemerkt.']] },
        { t: '„Ähm … nichts. Sorry.“', dann: [['baeckerin', 'Kein Problem. Der Nächste.']] },
      ] }, { tu: 'baeckerNachher', v: vorher, r }];
      S.merke.baeckerVorher = vorher;
      return z;
    },
    baeckerNachher: async () => {
      const n = await ui.skala({ frage: 'Und jetzt?' });
      logMut('baecker', 'Beim Bäcker bestellen', S.merke.baeckerVorher || 3, n, { geblieben: true, sek: 30 });
      if (!S.merke.bestellt) logLeiter('baecker', 'halb');
      return [['erzaehler', 'Vorher: ' + (S.merke.baeckerVorher || 3) + '. Jetzt: ' + n + '.']];
    },
    probeKantine: async () => {
      const pl = welt.orte.kantinePlatz; steuerung.setzen(pl.x - 0.1, pl.z, Math.PI / 2);
      const vorher = await ui.skala({ frage: 'Wie stark ist die Anspannung jetzt?' });
      const r = await mutprobe({ titel: 'Am Tisch sitzen bleiben', mitte: pl, r: 2.5, dauer: 40, start: vorher, hinweis: 'Sitzen bleiben. Reden musst du nicht.',
        saetze: [{ bei: 0.25, wer: 'ayla', text: 'Die Soße schmeckt nach Fuß.' }, { bei: 0.5, wer: 'yusuf', text: 'Samstag Skatepark, wer kommt?' }, { bei: 0.8, wer: 'noah', text: '(schiebt dir die Wasserflasche hin)' }] });
      const nachher = await ui.skala({ frage: r.geblieben ? 'Und jetzt, am Ende?' : 'Und jetzt, wo du weg bist?' });
      logMut('kantine', 'Kantine am Tisch', vorher, nachher, r);
      if (!r.geblieben) return [['erzaehler', 'Du stehst auf. Nach ' + r.sek + ' Sekunden.'], ['ayla', 'Schon fertig?'], ['erzaehler', 'Es klang nicht böse. Nur erstaunt.']];
      staerke('bleiben');
      return [['erzaehler', 'Vorher: ' + vorher + '. Am Ende: ' + nachher + '.'], ['yusuf', 'Und du? Samstag Skatepark?'],
        { wahl: [{ t: '„Vielleicht.“', dann: [['yusuf', 'Vielleicht ist kein Nein.']] }, { t: '„Ich kann nicht skaten.“', herz: { yusuf: 1 }, dann: [['yusuf', 'Ich auch nicht. Ich fall nur hin.']] }, { t: '(Schultern zucken.)', dann: [] }] }];
    },
    wocheZeigen: async () => {
      const e = (S.mutLog || []).filter((x) => x.kap === 6).map((x) => ({ titel: x.titel, vorher: x.vorher, nachher: x.nachher, notiz: x.notiz }));
      await ui.woche(e);
    },
    milaAbschied: () => ((S.herz.mila || 0) >= 2 ? GESPRAECHE.milaAbschied_ja : []),
    kapitelEnde: async () => {
      kapEndeNr++; busFaehrt = -1; ui.dialogZu();   // der letzte Satz bleibt nicht hinter dem Kapitelende stehen
      await new Promise((r) => setTimeout(r, 1200));
      const kap = SCHRITTE[S.schritt].kap, weiterIdx = SCHRITTE.some((x) => x.kap === kap + 1) ? kapStart(kap + 1) : -1, startIdx = kapStart(kap);
      S.kapitelFertig = Math.max(S.kapitelFertig || 0, kap);
      if (weiterIdx < 0) S.fertig = true;
      sichern();
      const bf = besteFreunde()[0];
      audio.play('unlock'); setTimeout(() => audio.play('chime'), 350);
      const woche = chronik(kap, S.merke); S.chronik = { ...(S.chronik || {}), [kap]: woche }; sichern();
      const bilder = (RUECKBLICK[kap] ? RUECKBLICK[kap](S.merke, S) : []).map((b) => ({ ...b, url: fotoHolen(b.id) })).filter((b) => b.url);
      const wahl = await ui.ende({ ...bilanz(), kap, chronik: woche, kern: chronikKern(kap, S.merke), bilder, brief: bf ? { von: LEUTE[bf].name, farbe: LEUTE[bf].farbe, text: nachricht(bf, kap) } : null, ueberschrift: ({ 1: 'Das Foto', 2: 'Die Liste', 3: 'Unter der Wut', 4: '8:34', 5: 'Die Admin-Woche', 6: 'Die Sprachnachricht', 7: 'Wer geblieben ist', 8: 'Nicht echt', 9: 'Haltestelle, früh', 10: 'Hinter der Kamera' })[kap] || KAPITEL[kap],
        weiter: weiterIdx >= 0 ? 'Weiter: Kapitel ' + (kap + 1) + ' „' + KAPITEL[kap + 1] + '“' : '',
        // Haken fürs nächste Kapitel (kein Spoiler, nur die Frage)
        frage: (() => { const sit = Object.entries(SZENEN).find(([id]) => S.merke['sitKap_' + id] === kap && S.merke['sit_' + id]); return sit ? (REFLEXION[kap] ? REFLEXION[kap] + ' · ' : '') + 'Diese Woche: ' + sit[1].titel[1] + '. ' + sit[1].frage : REFLEXION[kap] || ''; })(), vorschau: weiterIdx >= 0 ? ({ 1: 'Eine Liste. Fünf Plätze. Wer steht drauf?', 2: 'Eine Neue. Ein Turnier. Und einer, der dauernd zur Uhr schaut.',
          3: 'Mittwoch, 8:34. Ein Test. Ein Blitz an der Tür.', 4: 'Nach den Ferien: eine Umfrage. Dein Name steht drin.',
          5: 'Eine Sprachnachricht. Sieben Sekunden. Jos Stimme.', 6: 'Fünf Monate später. Wer ist geblieben?',
          7: 'Ein Video von Mme Tidderich. Ihre Stimme. Ihr Gesicht.', 8: 'Ein Armband. Wie auf der Zeichnung.',
          9: 'Sommerfest. Freitag. 15:00. Alle Namen.' })[kap] || '' : '' });
      if (wahl === 'weiter') danach = () => starteSchritt(weiterIdx, true);
      else if (wahl === 'neu') { S.fertig = false; danach = () => starteSchritt(startIdx, true); }
      else ui.auftrag({ kapitel: kapName(kap), ...FREI });
    },
    korbRunde: async () => {
      input.setEnabled(false);
      const t = await ui.freiwurf();
      S.merke.korb = t;
      const z = [];
      if (S.merke.joGekontert) z.push(['erzaehler', 'Jo passt dir den Ball kein einziges Mal.']);
      if (t >= 3) return z.concat([['jo', 'Gewonnen. Siehste.'], ['sommer', '(pfeift) Gut. Umziehen.']]);
      const wen = S.merke.linaTeam ? 'lina' : 'du';
      return z.concat([
        ['jo', wen === 'lina' ? 'Verloren. Gegen die Klavierspielerin. Super.' : 'Verloren. Wegen dir, {name}.'],
        { wahl: wen === 'lina' ? [
          { t: '„Du hast dreimal danebengeworfen.“', staerke: 'mut', herz: { lina: 1, jo: -1 }, dann: [['jo', 'Und?'], ['ben', '(grinst) Stimmt aber.']] },
          { t: '„War halt Pech.“', dann: [['erzaehler', 'Lina geht schnell in die Umkleide.']] },
          { t: '(Lina zunicken. Nichts sagen.)', herz: { lina: 1 }, dann: [['lina', '(nickt zurück)']] },
        ] : [
          { t: '„Und du? Drei daneben.“', herz: { jo: -1, ben: 1 }, dann: [['jo', 'Ich war gedeckt.'], ['ben', 'Klar, Jo.']] },
          { t: '(Schulterzucken.) „Nächstes Mal.“', staerke: 'ruhig', dann: [['jo', 'Wenn du dann noch im Team bist.']] },
          { t: '„Halt die Klappe, Jo.“', herz: { jo: -1 }, dann: [['jo', 'Uuh. Sensibel.']] },
        ] },
      ]);
    },
    lernkarte: () => { S.lernkarten = (S.lernkarten || []).concat(['½ + ¼ = ¾ (Pizza: zwei Viertel + ein Viertel)']); ui.toast('<b>Gelernt</b><span>½ + ¼ = ¾ – steht im Journal.</span>', 'ly-t-ent'); },
    chat: async () => { await ui.handy(CHAT, { gelesen: 14, mitglieder: 19 }); },
    milaGelacht: () => (S.merke.chatGelacht ? [
      ['mila', 'Dein Smiley war der dritte. Ich hab gezählt.'],
      { wahl: [
        { t: '„Sorry. War dumm.“', staerke: 'ehrlich', herz: { mila: 1 }, dann: [['mila', 'Ja. War es.'], ['mila', '… Setz dich halt.']] },
        { t: '„Alle haben gelacht. Nicht nur ich.“', herz: { mila: -1 }, dann: [['mila', 'Weiß ich. Darum ist es ja so schlimm.']] },
        { t: '(Umdrehen. Gehen.)', merke: 'milaWeg', dann: [] },
      ] }]
      : S.merke.chatMut ? [['mila', 'Jetzt machen sie sich über dich lustig. Wegen mir.']]
      : S.merke.chatStumm ? [['mila', 'Du warst online. Ich hab’s gesehen.']]
      : S.merke.chatPrivat ? [['mila', 'Hab deine Nachricht gesehen. Konnte nicht antworten.']] : []),
    setzen: () => { steuerung.setzen(-22.18, -24.42, -Math.PI / 2); },
    atem: async () => { input.setEnabled(false); await ui.atem(); staerke('atmen'); },
    testPizza: () => (S.merke.testGeguckt ? [['erzaehler', 'Aufgabe 3 steht da. Wie man drauf kommt, weißt du nicht.']]
      : S.merke.matheFoto ? [['erzaehler', 'Aufgabe 3: Brüche. Du erinnerst dich an das Foto. Nicht an den Weg.']]
      : S.merke.matheGefragt || S.merke.matheRichtig ? [['erzaehler', 'Aufgabe 3: Brüche. Halbe Pizza, Viertel Pizza. Drei Viertel.']]
      : [['erzaehler', 'Aufgabe 3: Brüche. Leer.']]),
    ichBotschaft: async () => {
      input.setEnabled(false);
      const satz = await ui.ichBotschaft(ichBotschaftThema(S.merke));
      staerke('ichbotschaft'); S.merke.ichSatz = satz;
      return [['du', satz], ['hoffmann', 'Danke, {name}. Jo?'],
        S.merke.chatGelacht ? ['jo', '(verdreht die Augen) Jaja. Gelöscht. Zufrieden?'] : ['jo', '(verdreht die Augen) Jaja. Ich frag vorher. Zufrieden?'],
        ['hoffmann', 'Dann schreiben wir das als Klassenregel auf.']];
    },
    // Kapitel 3
    warten: async () => { await ui.bild('40 Minuten später …', 'Der nächste Bus kommt um 8:17. Ihr steigt ein.', 2.6); },
    kenanErinnert: () => (S.merke.gedraengelt ? [
      ['kenan', 'Moment. Dich kenn ich. Gang. Erster Tag. Gedrängelt.'],
      { wahl: [
        { t: '„Ja. War nicht cool.“', staerke: 'ehrlich', herz: { kenan: 2 }, dann: [['kenan', 'Hm. Okay. Vergessen.']] },
        { t: '„Ihr standet halt im Weg.“', herz: { kenan: -1 }, dann: [['kenan', 'Stimmt sogar. Trotzdem.']] },
        { t: '(Schulterzucken.)', dann: [['kenan', 'Wie du meinst.']] },
      ] }] : S.merke.gewartet ? [['kenan', 'Dich kenn ich vom Gang. Wir standen im Weg. Sorry.']] : [['kenan', 'Ah. Gang. Erster Tag. Hi.']]),
    saege: async () => {
      input.setEnabled(false);
      const abw = await ui.saege();
      S.merke.saege = abw;
      return saegeFolgen(abw, S.merke).zeilen;
    },
    beckerLob: () => [
      ['becker', (S.merke.saege || 0) <= 1 ? 'Sauber gemessen. Das war richtig gut.' : 'Gut war: Du hast es ein zweites Mal versucht.'],
      ...((S.staerken.sicher || 0) ? [['becker', 'Und du hast sofort an die Brille gedacht.']] : []),
    ],
    kenanBus: () => {
      const m = S.merke;
      if (m.kenanVerpfiffen) return [['erzaehler', 'Kenan steigt ein. Er setzt sich weit weg.'], ['dario', '(im Vorbeigehen) Mutig. Oder dumm. Mal sehen.']];
      if (m.schuldGenommen) return [['kenan', 'Du hast einen Brief nach Hause gekriegt. Wegen mir.'], ['kenan', 'Warum hast du das gemacht?'],
        { wahl: [
          { t: '„Du hast schon genug Ärger.“', staerke: 'lesen', herz: { kenan: 1 }, dann: [['kenan', 'Woher weißt du das?'], ['kenan', '… Okay. Danke.']] },
          { t: '„Weiß ich auch nicht.“', dann: [['kenan', '(lacht kurz) Du bist komisch.']] },
          { t: '„Du schuldest mir was.“', herz: { kenan: -1 }, merke: 'kenanSchuldet', dann: [['kenan', 'Okay. Merk ich mir. Echt.']] },
        ] }];
      if (m.torWeg) return [['kenan', 'Abgehauen. Die Tidderich hat dich trotzdem erkannt.'], ['kenan', 'Sie hat drei Namen. Deiner ist dabei.']];
      return [['kenan', 'Die Tidderich kam genau zu uns. Als ob sie’s wusste.'], ['kenan', 'Hast du vorher was gesagt?'],
        { wahl: [
          { t: '„Nein.“', dann: [['kenan', 'Hm. Okay.']] },
          { t: '„Frag lieber Luca.“', herz: { kenan: 1, luca: -1 }, merke: 'lucaBeschuldigt', dann: [['kenan', 'Luca? … Hm.']] },
          { t: '„Frag Dario.“', staerke: 'lesen', herz: { dario: -1 }, merke: 'darioVerdacht', dann: [['kenan', '(schaut zu Dario) … Lass das.'], ['erzaehler', 'Dario schaut auf sein Handy. Sehr lange.']] },
        ] }];
    },
    lernmoment: async () => {
      input.setEnabled(false);
      const r = await ui.quiz(waehle(paket, S.geloest || [], 3), { titel: paket.eigen ? paket.titel : 'Hausaufgaben-Club', pflicht: !!paket.pflicht });
      S.geloest = [...new Set((S.geloest || []).concat(r.geloest))]; S.lernzeit = (S.lernzeit || 0) + 1;
      if (r.geloest.length) staerke('dranbleiben');
      sichern();
    },
    abschreibFolge: () => (S.merke.abgeschrieben ? [
      ['hoffmann', '{name}, Noah. Bleibt kurz da.'],
      ['hoffmann', 'Gleiche Fehler. Gleiche Reihenfolge. Wer von wem?'],
      ...(S.merke.testGeguckt ? [['hoffmann', 'Beim Test hast du auch schon rübergeschaut.']] : []),
      ['erzaehler', 'Noah schaut dich an.'],
      { wahl: [
        { t: '„Er hat bei mir. Ich hab’s erlaubt.“', staerke: 'ehrlich', herz: { hoffmann: 1, noah: -1 }, dann: [
          ['hoffmann', 'Beide nochmal. Bis Freitag.'], ['noah', '(draußen) Danke auch.'] ] },
        { t: '„Wir haben zusammen gelernt.“', staerke: 'loyal', herz: { noah: 2 }, merke: 'gedeckt', dann: [
          ['hoffmann', 'Zusammen gelernt. Mit denselben Fehlern.'],
          ['hoffmann', 'Dann erklärt mir Noah Aufgabe 3. Jetzt.'],
          ['erzaehler', 'Noah kann es nicht. Mme Tidderich sagt nichts mehr. Sie schreibt was auf.'] ] },
        { t: '(Schweigen.)', dann: [
          ['hoffmann', 'Okay. Dann beide null Punkte.'],
          ['noah', 'Warte. {name} kann nix dafür. Ich war’s.'],
          ['hoffmann', '… Gut. Noah, du machst sie nochmal.'] ] },
      ] }] : []),
    schwaenzFolge: () => (S.merke.geschwaenzt ? [
      ['erzaehler', 'Nach der Stunde. Frau Sommer hält ihre Liste hoch.'],
      ['sommer', 'Unentschuldigt. Steht schon drin.'],
      ...(S.merke.bank ? [['sommer', 'Vor zwei Wochen schlecht. Heute weg. Interessant.']] : []),
      ...(S.merke.fehlstunde ? [['sommer', 'Mme Tidderich sagt, du hattest schon eine Fehlstunde.']] : []),
      ['sommer', 'Wo warst du? Und mit wem?'],
      { wahl: [
        { t: '„Beim Bäcker. Mit Dario und Luca.“', staerke: 'ehrlich', herz: { sommer: 1, dario: -2, luca: -2 }, merke: 'darioVerpfiffen', dann: [
          ['sommer', 'Danke. Die zwei hol ich mir.'], ['sommer', 'Zettel von zuhause bis Freitag. Unterschrieben.'] ] },
        { t: '„Beim Bäcker. Allein.“', staerke: 'loyal', herz: { dario: 1 }, dann: [
          ['sommer', 'Allein. Mit drei Croissants. Klar.'], ['sommer', 'Zettel von zuhause bis Freitag.'] ] },
        { t: '„Mir war schlecht.“', merke: 'zettelLuege', dann: [
          ['sommer', 'Dann bring morgen einen Zettel. Von zuhause.'] ] },
      ] }]
      : S.merke.deckt ? [
      ['sommer', 'Hast du Dario und Luca gesehen?'],
      { wahl: [
        { t: '„Nö.“', staerke: 'loyal', herz: { dario: 1 }, merke: 'gelogenFuerDario', dann: [['sommer', 'Hm.']] },
        { t: '„Die sind beim Bäcker.“', staerke: 'ehrlich', herz: { sommer: 1, dario: -2 }, merke: 'darioVerpfiffen', dann: [['sommer', 'Danke.']] },
      ] }] : []),
    sommerFrage: () => [],
    schlichten: async () => {
      input.setEnabled(false);
      await ui.reihenfolge(SCHLICHTEN);
      staerke('schlichten');
      return [['ben', 'Okay … wir wollten beide spielen.'], ['jo', 'Dann halbe Pause ihr, halbe Pause wir?'], ['ben', 'Deal.'],
        ...(S.merke.sommerGeholt ? [['sommer', '(pfeift) Gut. Und jetzt Basket.']] : [['lina', '(leise) Das war cool, {name}.']])];
    },
    noahWoche: () => (S.merke.erklaert ? [['noah', 'Die Tidderich hat mich drangenommen. Ich wusste es. Sie war geschockt.']] : S.merke.abgeschrieben ? [['noah', 'Sorry wegen der Hausaufgabe. Das hat dir Ärger gemacht.']] : [['noah', 'Schönes Wochenende, {name}.']]),
    matheErklaeren: () => (S.merke.matheGefragt ? [
      ['chiara', 'Halbe Pizza plus Viertel Pizza. Wie viel?'],
      { wahl: [
        { t: '3/4', merke: 'matheRichtig', dann: [['chiara', 'Ja. Siehst du. Jetzt lass mich.']] },
        { t: '2/6', dann: [['chiara', 'Nein. Die Stücke müssen gleich groß sein.'], ['chiara', 'Halbe sind zwei Viertel. Plus eins. Drei Viertel.'], ['chiara', 'Wenn’s nicht klickt: Laurent. Donnerstags.']] },
        { t: '„Jetzt hab ich Hunger.“', staerke: 'humor', dann: [['chiara', '(muss lachen) Konzentrier dich. Drei Viertel.']] },
      ] },
      { tu: 'lernkarte' },
    ] : []),

    kayaBeweis: () => (S.merke.chatBeweis ? [
      { wahl: [
        { t: '(Den Screenshot zeigen.)', merke: 'beweisGezeigt', dann: [['kaya', '(schaut lange) Okay. Schick mir das. An die Schuladresse.']] },
        { t: '(Handy in der Tasche lassen.)', dann: [] },
      ] }] : []),

    milaFehlt: () => (S.merke.keinKaya || S.merke.abgewiegelt || S.merke.milaWeg
      ? [['erzaehler', 'Mila sitzt da. Kapuze auf. Sie schaut niemanden an.']] : []),
    milaRest: () => (S.merke.milaWeg ? [['erzaehler', 'Du gehst. Hinter dir: nichts.']] : GESPRAECHE.milaChatRest),
    entfernt: async () => { const wer = S.merke.chatGelacht ? 'Ben' : 'Jo'; await ui.handy(CHAT5.map((n) => (n.system ? { ...n, text: n.text.replace('{wer}', wer) } : n)), { titel: '7P2 ohne Lehrer 🚫👨‍🏫', mitglieder: 19 }); return []; },

    skateLuca: () => (S.merke.lucaAngelegt || S.merke.lucaGepetzt ? [['luca', 'Ah. Die Kantinen-Polizei.']]
      : S.merke.lucaWitz ? [['luca', 'Ah. Die Nudel-Nummer. Hi.']]
      : S.merke.geraucht ? [['luca', 'Du rauchst mit Kenan am Tor, hab ich gehört.']] : []),

    screenshotDu: () => {
      const m = S.merke;
      const bild = m.gefahren && !m.clipWeg ? 'Dein Sturz an der Box. In Zeitlupe. 112 Aufrufe.'
        : m.fundkiste ? 'Du in den pinken Fundkiste-Schuhen. Mit Clown-Sticker.'
        : m.joPrivat ? 'Deine Nachricht an Jo: „lösch das“. Darunter: „Polizei 🚨“.'
        : 'Ein Foto von dir beim Gähnen. Mit Schlaf-Sticker.';
      return [['erzaehler', bild], ['noah', 'Sorry. Ich hab nicht gelacht. Glaub ich.'],
        { wahl: [
          { t: '„Leite mir das weiter. Für Kuedes.“', staerke: 'hilfe', merke: 'beweisDu', dann: [['noah', 'Dann weiß Jo, dass ich’s war …'], ['noah', '… Okay. Mach ich. Später.']] },
          { t: '„Ist doch lustig.“', staerke: 'ruhig', dann: [['noah', '(erleichtert) Ja, oder?']] },
          { t: '„Ich mach was über Jo.“', merke: 'racheJo', dann: [['noah', 'Lass das. Bitte. Dann geht’s nie zu Ende.']] },
        ] }];
    },

    noahZahlt: () => [
      ['noah', S.merke.abgeschrieben ? 'Ich zahl. Wegen der Hausaufgabe.' : 'Ich lad dich ein. Echt.'],
      { wahl: [
        { t: '„Danke. Nächstes Mal ich.“', herz: { noah: 1 }, merke: 'noahGezahlt', dann: [['erzaehler', 'Noah zahlt. Du merkst dir den Betrag.']] },
        { t: '„Nee, lass. Ich will nix schulden.“', dann: [['noah', 'Das sind doch keine Schulden …'], ['erzaehler', 'Du bleibst am Brunnen. Allein.']] },
      ] }],
    benLeihen: () => [{ wahl: [
      ...(S.merke.kantinengeldWeg ? [] : [{ t: '„Hier. Zwei Euro.“ (Das Kantinengeld.)', herz: { ben: 1 }, merke: 'kantinengeldWeg', dann: [{ tu: 'benSchuld' }, ['ben', 'Du rettest mich. Morgen. Versprochen. Wirklich morgen.']] }]),
      { t: '„Hab nix. Wirklich.“', staerke: 'neinsagen', dann: [['ben', 'Okay, okay.'], ['erzaehler', 'Er fragt Yusuf. Yusuf gibt.']] },
      { t: '„Du gibst Yusuf auch nie was zurück.“', staerke: 'klar', herz: { ben: -1 }, merke: 'benSchulden', dann: [['ben', 'Wie kleinlich bist du denn?'], ['yusuf', '(grinst) Stimmt aber.']] },
      ...(S.merke.lucaAngelegt ? [{ t: '(Luca kommt dazu.)', dann: [['luca', 'Die Kantinen-Polizei hat Geld? Ich nehm auch zwei.'], ['erzaehler', 'Jetzt wollen zwei was von dir.']] }] : []),
    ] }],

    benMorgen: () => (S.benSchuld ? [['erzaehler', 'Er schuldet dir schon ' + S.benSchuld + ' Euro. „Morgen“ war vor einer Woche.']] : [['erzaehler', 'Das mit „morgen“ hat er heute schon zweimal gesagt.']]),
    benSchuldet: () => (S.benSchuld ? [['erzaehler', 'Ben schuldet dir ' + S.benSchuld + ' Euro. Er hat es nicht vergessen. Sagt er.']] : []),

    zuhauseFolge: () => (S.merke.angeblafft && !S.merke.hoffmannReden ? [
      ['erzaehler', 'Nach der Stunde. Alle sind raus.'],
      ['hoffmann', 'Der Ton gerade. Was war los?'],
      { wahl: [
        { t: '„Müde.“', dann: [['hoffmann', 'Okay. Hausaufgabe bis Freitag.']] },
        { t: '„Nichts.“', dann: [['hoffmann', 'Okay. Nichts.']] },
        { t: '(Schweigen.)', dann: [['hoffmann', 'Okay. Geh ruhig.']] },
      ] }] : S.merke.hoffmannReden ? [
      ['erzaehler', 'Nach der Stunde. Alle sind raus.'],
      ['hoffmann', 'Ich frag nicht nach Details. Musst du nicht erzählen.'],
      ['hoffmann', 'Hausaufgabe bis Freitag. Und wenn’s öfter so ist: Herr Kuedes.'],
      { wahl: [
        { t: '„Okay.“', dann: [] },
        { t: '„Kuedes erzählt eh alles weiter.“', dann: [['hoffmann', 'Manches muss er. Er sagt dir vorher, was.']] },
        { t: '(Gehen, ohne was zu sagen.)', dann: [['hoffmann', '(ruft nach) Freitag, {name}!']] },
      ] }] : []),

    unfairDanach: () => {
      const m = S.merke, z = [['erzaehler', 'Nach zehn Minuten geht die Tür auf.']];
      if ((S.herz.ayla || 0) >= 3) z.push(['hoffmann', 'Ayla sagt, du warst es nicht.'], ['hoffmann', 'Ich hab mich vertan. Sorry.']);
      else z.push(['hoffmann', 'Komm rein. Und ab jetzt: ruhig.']);
      if (m.laut || m.sarkasmus) z.push(['hoffmann', 'Der Ton steht trotzdem im Klassenbuch.']);
      if (m.schuldGeschluckt) z.push(['erzaehler', 'In der Pause. Jo steht neben dir.'], ['jo', 'Danke. Ehrlich. Hast was gut.']);
      if (m.nachDerStunde) z.push(['erzaehler', 'Nach der Stunde.'], ['hoffmann', 'Du wolltest was sagen. Zwei Minuten.'], { wahl: [
        { t: '„Das war Jo.“', dann: [['hoffmann', 'Ich red mit ihm. Und: War unfair. Sorry.']] },
        { t: '„Sie haben nur mich gesehen.“', dann: [['hoffmann', '… Kann sein. Ich schau nächstes Mal genauer.']] },
        { t: '„Schon gut.“', dann: [['hoffmann', 'Okay.']] },
      ] });
      if (m.joVerpetzt || m.racheJo) z.push(['jo', '(leise) Das kriegst du zurück.']);
      return z;
    },
    // Wer was mit Bens Portemonnaie gemacht hat, merkt man am Freitag
    portiFolge: () => {
      const m = S.merke;
      if (m.vierGenommen) return [['ben', 'Komisch. Da waren zwanzig drin. Jetzt sechzehn.'],
        { wahl: [
          { t: '„Du schuldest mir vier. Jetzt quitt.“', wenn: (mm) => mm.kantinengeldWeg, staerke: 'ehrlich', herz: { ben: -1 }, dann: [['ben', 'Hättest fragen können.'], ['ben', '… Okay. Quitt.']] },
          { t: '„Hab vier genommen. Finderlohn.“', wenn: (mm) => !mm.kantinengeldWeg, herz: { ben: -2 }, dann: [['ben', 'Finderlohn? Aus meinem Portemonnaie?'], ['erzaehler', 'Er redet den Rest des Tages nicht mit dir.']] },
          { t: '„Keine Ahnung.“', merke: 'benMisstrauen', dann: [['ben', 'Hm.'], ['erzaehler', 'Er schaut dich einen Moment zu lang an.']] },
        ] }];
      if (m.zwanzigGenommen) return [['hoffmann', 'Bens Portemonnaie lag im Müll. Das Geld ist weg.'], ['hoffmann', 'Wer war nach Sport im WC?'], ['noah', '(leise) Ich hab {name} reingehen sehen …'],
        { wahl: [
          { t: '„Ich war’s. Ich geb’s zurück.“', staerke: 'ehrlich', herz: { ben: -2, hoffmann: 1 }, merke: 'diebstahlZugegeben', dann: [['hoffmann', 'Gut, dass du es sagst. Das geht trotzdem nach Hause.'], ['ben', '(sagt nichts mehr)']] },
          { t: '„Da waren viele drin.“', merke: 'diebstahlGelogen', dann: [['hoffmann', 'Hm. Ich frag weiter.'], ['erzaehler', 'Noah redet in der Pause nicht mit dir.']] },
          { t: '„Danke auch, Noah.“', herz: { noah: -2 }, dann: [['noah', 'Ich hab nur gesagt, was ich gesehen hab.']] },
        ] }];
      if (m.portiLiegen) return [['ben', 'Mein Portemonnaie ist weg. Mit allem.'], ['ben', 'Du warst doch im WC, oder?'],
        { wahl: [
          { t: '„Ja. Es lag da. Ich hab’s liegen lassen.“', staerke: 'ehrlich', dann: [['ben', 'Und dann? Einfach liegen lassen?'], ['ben', '… Okay. Nicht deine Schuld. Trotzdem.']] },
          { t: '„Nö.“', dann: [['ben', 'Okay.']] },
        ] }];
      if (m.portiWeber) return [['ben', 'Weber sagt, jemand hat mein Portemonnaie abgegeben. Warst du das?'],
        { wahl: [{ t: '„Ja.“', herz: { ben: 1 }, dann: [['ben', 'Danke. Echt.']] }, { t: '„Nö. Glück gehabt.“', dann: [['ben', 'Ja, voll.']] }] }];
      if (m.portiZurueck && m.kantinengeldWeg) return [['ben', 'Hier. Zwei Euro. Diesmal echt.'], ['erzaehler', 'Er gibt sie dir. Dann fragt er nach einem Kaugummi.'], { tu: 'benZahlt' }];
      return [];
    },
    // Kapitel 5: Mme Tidderich erinnert sich an den Klassenrat
    hoffmannGemerkt: () => (S.merke.hoffmannGestoppt ? [['hoffmann', '(im Vorbeigehen) Das mit Mila neulich. Hab’s mir gemerkt. Danke.']] : []),
    // Kapitel 5, Freitag am Bus: was von der Woche bleibt
    k5Folgen: () => {
      const m = S.merke, z = [];
      if (m.milaVerleugnet) z.push(['erzaehler', 'Mila setzt sich in die letzte Reihe. Weit weg.'], ['erzaehler', 'Abends eine Nachricht: „niemals, ja? gut zu wissen“']);
      else if (m.geruechtStehen) z.push(['mila', 'Jetzt denken alle, wir … egal.'], ['mila', 'Danke. Glaub ich.']);
      if (!m.ideeBehalten && (m.milaVerleugnet || m.geruechtStehen || m.lucaEifersucht)) z.push(['lina', '(leise, im Vorbeigehen) Das mit Mila hat Ben rumgeschickt. Nicht Luca.']);
      if (m.haVergessen) z.push(['noah', 'Hast du den Zettel unterschrieben? Für die Tidderich?'], ['noah', 'Ich kann Unterschriften. Gut sogar.'],
        { wahl: [
          { t: '„Mach.“', merke: 'gefaelscht', dann: [['erzaehler', 'Zwei Sekunden. Sieht echt aus.'], ['noah', 'Montag abgeben. Nicht vorher zeigen.']] },
          { t: '„Ich zeig’s zuhause. Wenn’s ruhig ist.“', staerke: 'ehrlich', dann: [['noah', 'Okay. Viel Glück.']] },
          { t: '„Ich sag, ich hab ihn verloren.“', merke: 'zettelVerloren', dann: [['noah', 'Das klappt genau einmal.']] },
        ] });
      if (m.schuldGeschluckt && !m.chatMut) z.push(['jo', '(schreibt) „bist wieder drin“'], ['erzaehler', 'Gruppe: „7P2 ohne Lehrer“. 19 Leute.']);
      if (m.joVerpetzt || m.racheJo) z.push(['erzaehler', 'Jo geht an dir vorbei. Rempelt. Wie aus Versehen.']);
      if (!z.length) z.push(['noah', 'Was für eine Woche.']);
      return z;
    },
    milaWoche: () => ((S.herz.mila || 0) >= 4 ? [['mila', 'Donnerstag. Du weißt schon.'], ['mila', '… Okay. Tschüss.']] : []),
  };

  // ---------- Bingo ----------
  function zeigeBingo() { ui.bingo(BINGO.map((b) => ({ text: b.text, wer: S.bingo[b.id] ? LEUTE[S.bingo[b.id]].name : '' }))); }
  async function bingoFrage(id) {
    const g = GESPRAECHE['bingo_' + id]; if (!g) return;
    const erst = !S.gefragt.includes(id);
    const zeilen = [];
    // je Person anders: Höflichkeit ist nicht bei allen richtig (zweite Jugend-Kritik). [höflich, Karte hinhalten, Witz]
    const RE = {
      jo: [S.merke.mussIch ? ['jo', 'Du schon wieder. Okay, frag.'] : ['jo', 'Frag wen anders. … Na gut.'], ['jo', 'Was? Red halt.'], ['jo', '(grinst) Endlich mal ehrlich.']],
      lina: [['lina', '(nickt nur)'], ['lina', '(zeigt auf ein Feld. Lächelt kurz.)'], ['lina', '(zuckt zusammen) … okay.']],
      ayla: [['ayla', 'Klar! Frag!'], ['ayla', 'Du redest nicht so gern, oder?'], ['ayla', 'Haha. Ja. Los.']],
      ben: [['ben', 'Klar.'], ['ben', 'Zeig. Oh, das bin ich zweimal!'], ['ben', 'Hinter uns bringen? Ich liebe Bingo.']],
      chiara: [['chiara', 'Kurz. Ich hab noch was vor.'], ['chiara', 'Was soll ich damit?'], ['chiara', 'Deal. Aber nichts Peinliches.']],
      yusuf: [['yusuf', 'Hm.'], ['yusuf', '(liest. Tippt auf „Sport“.)'], ['yusuf', 'Hm. (Fast ein Grinsen.)']],
    };
    if (erst && id !== 'noah') {
      const r = RE[id] || [[id, 'Klar.'], [id, 'Ah, das Bingo.'], [id, 'Okay.']];
      zeilen.push({ wahl: [
        { t: 'Darf ich dich was fürs Bingo fragen?', staerke: 'kontakt', herz: { [id]: id === 'jo' ? -1 : 1 }, dann: [r[0]] },
        { t: '(Die Karte hinhalten. Nichts sagen.)', herz: { [id]: id === 'lina' || id === 'yusuf' ? 1 : 0 }, dann: [r[1]] },
        { t: '„Ich muss. Du musst. Hinter uns bringen?“', staerke: 'humor', herz: { [id]: id === 'lina' ? -1 : 1 }, dann: [r[2]] },
      ] });
    }
    zeilen.push(...g.zeilen);
    await gespraech(zeilen);
    if (!S.gefragt.includes(id)) S.gefragt.push(id);
    const neu = g.felder.filter((f) => !S.bingo[f]);
    for (const f of neu) S.bingo[f] = id;
    if (neu.length) { zeigeBingo(); ui.toast('✓ Bingo-Feld: ' + BINGO.filter((b) => neu.includes(b.id)).map((b) => b.text).join(', ')); }
    else if (g.felder.length && id !== 'noah') ui.toast('Diese Felder hast du schon.');
    sichern();
    if (BINGO.every((b) => S.bingo[b.id])) { ui.bingo(null); await gespraechDannWeiter(GESPRAECHE.bingoFertig); }
  }

  // ---------- Schritte ----------
  let busFaehrt = 0;   // 0 steht, 1 fährt los (weg), −1 fährt am Ende ab
  let startet = false;   // solange ein Schritt startet (Tagesrückblick, Teleport), lösen Orte nichts aus
  ui.beschaeftigt = () => imGespraech || startet || !!ui.ebeneArt();   // Nebenbei-Meldungen warten so lange (ui.toastLeise)
  // ---------- Neues Spielsystem (25.11.2026): Steuerpult, Hinschauen, echtes Foto aus der Welt ----------
  // Steuerpult (Baustein 3): S.pult = { g, w (0–10), kap }. Ab 7 ist Rot – ruhige Antworten sind zu.
  const pultRot = () => !!(S.pult && S.pult.kap === ((SCHRITTE[S.schritt] || {}).kap || 1) && S.pult.w >= 7);
  function pultSetzen(p) {
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1;
    if (!p) { if (S.pult) schwerBis = performance.now() + 90000; S.pult = null; ui.pult(null); sichern(); return; }   // nach einem schweren Moment: 90 s keine Belohnungs-Karten
    const alt = S.pult && S.pult.kap === kap ? S.pult : { g: p.g || 'Ruhe', w: 2, kap };
    S.pult = { g: p.g || alt.g, w: Math.max(0, Math.min(10, p.w != null ? p.w : alt.w + (p.plus || 0))), kap };
    const L = S.pultLog = S.pultLog || {}, l = L[kap] = L[kap] || { max: 0, rot: 0, hilfen: [] };
    if (S.pult.w >= 7 && !(alt.w >= 7)) l.rot++;
    l.max = Math.max(l.max, S.pult.w);
    ui.pult(S.pult); sichern();
  }
  const PULT_HILFEN = [{ id: 'atmen', t: '🫁 Atmen' }];   // Rot-Modus: eine Hilfe, immer dieselbe – einfach zu merken
  async function pultHilfe(id) {
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1, l = (S.pultLog = S.pultLog || {})[kap] = (S.pultLog[kap] || { max: 0, rot: 0, hilfen: [] });
    ui.dialogZu();
    let minus = 0;
    if (id === 'atmen') { await ui.atemKurz(2); minus = 3; staerke('atmen'); }
    else if (id === 'abstand') { await ui.blende('Ein paar Schritte weg. Kurz Luft holen.'); await new Promise((r) => setTimeout(r, 1200)); await ui.blendeAus(300); minus = 2; }
    else if (id === 'gedanke') {
      const g = (S.pult && S.pult.gedanke) || 'Alle lachen über mich.';
      const j = await ui.waehle(['Ja. Ganz sicher.', 'Weiß ich nicht. Ich hab nur ein paar gesehen.'], 'Der Gedanke: „' + g + '“ – stimmt das sicher?', { fest: true });
      minus = j === 1 ? 2 : 0;
      if (!minus) ui.toast('<b>🧠 Der Gedanke bleibt laut</b><span>Prüf ihn noch mal: Was weißt du wirklich?</span>');
    }
    if (minus) { l.hilfen.push(id); if (id === 'atmen') { S.merke['rotGeatmet' + kap] = true; S.merke.rotAtemT = Date.now(); } pultSetzen({ plus: -minus }); }   // Erholung auf Rot: für Rückblick und Chronik
  }
  // Hinschauen (Baustein 2): was man bemerkt hat, öffnet später Antworten (bemerkt: 'key')
  // Chat-Nachrichten mit bildId bekommen das echte Foto (bildUrl); ohne Foto bleibt die Beschreibung
  // Bilder für Szenen: bild: 'fotoId' | { von, auf, wer, fov } (Foto aus der Welt, jetzt) → bildUrl. Auch in runden[], orte[], detail.
  const bildAus = (b) => (!b ? '' : typeof b === 'string' ? fotoHolen(b) : fotoAusWelt(b));
  const bildFeld = (o) => (o && o.bild && !o.bildUrl ? { ...o, bildUrl: bildAus(o.bild) } : o);
  const bilderEinsetzen = (def) => {
    if (!def || typeof def !== 'object') return def;
    if (def.bildId && !def.bildUrl) def = { ...def, bildUrl: fotoHolen(def.bildId) };
    def = bildFeld(def);
    if (Array.isArray(def.nachrichten)) def = { ...def, nachrichten: def.nachrichten.map((n) => (n && n.bildId ? { ...n, bildUrl: fotoHolen(n.bildId) } : n)) };
    if (Array.isArray(def.runden)) def = { ...def, runden: def.runden.map((r) => { r = bildFeld(r); return r && r.detail ? { ...r, detail: bildFeld(r.detail) } : r; }) };
    if (Array.isArray(def.orte)) def = { ...def, orte: def.orte.map(bildFeld) };
    // Suchbild: Foto aus der Welt + Ziele an Figuren/Punkten → Bildkoordinaten
    // def.gespeichertZuerst: ein Foto aus einem früheren Kapitel nehmen (bildId), nur wenn es fehlt, neu aus der Welt (foto)
    if (def.foto && Array.isArray(def.ziele) && !(def.gespeichertZuerst && def.bildUrl)) {
      const pk = {};
      for (const z of def.ziele) {
        if (z.x != null) continue;
        if (z.obj) { const o = scene.getObjectByName(z.obj); if (o) { o.updateWorldMatrix(true, false); const v = new THREE.Vector3(); o.getWorldPosition(v); pk[z.id] = [v.x, v.y, v.z]; } continue; }
        const p = z.wer && leute[z.wer] ? leute[z.wer].f.group.position : null; pk[z.id] = p ? [p.x, (z.hoehe != null ? z.hoehe : 1.2), p.z] : z.wo || null;
      }
      const url = fotoAusWelt({ w: 960, h: 600, ...def.foto, punkte: pk }), P = fotoPunkte;
      def = { ...def, bildUrl: url, ziele: def.ziele.map((z) => (z.x != null ? z : P[z.id] ? { ...z, x: P[z.id][0], y: P[z.id][1] } : null)).filter(Boolean) };
    }
    return def;
  };
  // Galerie (📎 Beweise) und Verdachts-Wand – gespeichert im Spielstand, für Dialoge und Lehrer-Ansicht
  const beweisDa = (k) => [].concat(k).every((x) => String(x).split('|').some((y) => !!(S.galerie || {})[y]));   // 'a|b' = einer von beiden reicht
  const beweisText = (k) => { const g = S.galerie || {}; const id = String([].concat(k)[0]).split('|').find((y) => g[y]); return (g[id] || {}).t; };
  function beweisMerken(id, t, kap) { S.galerie = S.galerie || {}; if (!S.galerie[id]) S.galerie[id] = { t, kap: kap || (SCHRITTE[S.schritt] || {}).kap || 1 }; }
  function spurMerken(wer, t, still) {
    S.verdacht = S.verdacht || {}; const l = S.verdacht[wer] = S.verdacht[wer] || [];
    if (l.includes(t)) return; l.push(t); sichern();
    if (!still) { const L = LEUTE[wer] || {}; ui.toast('<b>📌 Verdachts-Wand</b><span>' + esc(L.name || wer) + ': ' + esc(t) + '</span>', 'ly-t-ent'); }
  }
  // Andere Sicht: Kamera auf Augenhöhe der Figur, Blick auf ein Ziel, langsames Schwenken; Gedanken als Untertitel; Gruppen lachen.
  // def = { wer, auf: [dx, y, dz] oder Figur-Id, name, gedanken: ['…'], lachen: ['ben', 'jo'], schwenk: Grad }
  async function andereSicht(def) {
    const p = leute[def.wer]; if (!p) return;
    ui.dialogZu();
    const altFrei = steuerung.frei; steuerung.kameraAus = true; steuerung.frei = false; input.setEnabled(false);
    const kopf = p.f.group.position.clone().add(new THREE.Vector3(0, (p.def.hoehe || 1.6) * 0.93, 0));
    const zielP = def.auf === 'du' && spieler ? spieler.group.position.clone().add(new THREE.Vector3(0, 1.2, 0))
      : typeof def.auf === 'string' && leute[def.auf] ? leute[def.auf].f.group.position.clone().add(new THREE.Vector3(0, 1.3, 0))
      : new THREE.Vector3(kopf.x + (def.auf || [0, 0, 3])[0], (def.auf || [0, 1.4])[1], kopf.z + (def.auf || [0, 0, 3])[2]);
    const sichtbar = p.f.group.visible; p.f.group.visible = false;   // die eigene Figur nicht im Bild
    const el = document.createElement('div'); el.className = 'ly-sicht'; el.innerHTML = '<div class="ly-sicht-name">👁 ' + esc('{n}s Sicht'.replace('{n}', def.name || p.def.name)) + '</div><div class="ly-sicht-text"></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('an'));
    const schwenk = ((def.schwenk || 14) * Math.PI) / 180, t0 = performance.now(), basis = Math.atan2(zielP.x - kopf.x, zielP.z - kopf.z);
    const dist = Math.hypot(zielP.x - kopf.x, zielP.z - kopf.z);
    let an = true;
    const fuehren = () => {   // langsam schwenken, leicht atmen
      if (!an) return; const t = (performance.now() - t0) / 1000, w = basis + Math.sin(t * 0.35) * schwenk * 0.5;
      camera.position.set(kopf.x, kopf.y + Math.sin(t * 1.7) * 0.01, kopf.z);
      camera.lookAt(kopf.x + Math.sin(w) * dist, zielP.y, kopf.z + Math.cos(w) * dist);
      requestAnimationFrame(fuehren);
    };
    fuehren();
    for (const id of def.lachen || []) { const q = leute[id]; if (q && q.f.geste) { q.f.geste('lachen'); setTimeout(() => q.f.geste && q.f.geste('lachen'), 1800); } }
    const txt = el.querySelector('.ly-sicht-text');
    for (const g0 of def.gedanken || []) { const g = ersetze(g0); txt.textContent = g; if (ui.autoVorlesen) ui.vorlesen(g); await new Promise((r) => setTimeout(r, Math.max(2600, g.split(/\s+/).length * 420))); }
    an = false; el.classList.remove('an'); setTimeout(() => el.remove(), 500);
    p.f.group.visible = sichtbar; steuerung.kameraAus = false; steuerung.frei = altFrei; input.setEnabled(true); steuerung.kamera(0.016, true);
  }
  // ---------- Freier Moment (Baustein 1): echte Zeit, mehrere Fäden gleichzeitig, man kann nicht überall sein ----------
  // Schritt mit frei: { titel, dauer (s), faeden: { id: { gespraech, label, ab, bis, einmal } }, ereignisse: [{ t, gespraech }], ende }
  let freiLauf = null;
  const freiOffen = () => { if (!freiLauf) return []; const L = freiLauf, t = L.dauer - L.rest;
    return Object.entries(L.def.faeden).map(([id, f]) => ({ id, ...f })).filter((f) => !(f.einmal !== false && L.besucht[f.id]) && t >= (f.ab || 0) && t <= (f.bis == null ? 1e9 : f.bis)); };
  function freiStart(st) {
    freiLauf = { st, def: st.frei, dauer: st.frei.dauer || 360, rest: st.frei.dauer || 360, besucht: {}, ereignis: 0, ende: false };
    freiZeigen();
    ui.toast('<b>⏱ ' + esc(st.frei.titel || 'Freie Zeit') + '</b><span>Du entscheidest, wohin. Du schaffst nicht alles.</span>');
  }
  function freiZeigen() {
    const L = freiLauf; if (!L) { ui.freiUhr(null); return; }
    const t = L.dauer - L.rest;
    ui.freiUhr({ titel: L.def.titel || 'Freie Zeit', rest: L.rest, faeden: Object.entries(L.def.faeden).filter(([id, f]) => L.besucht[id] || t >= (f.ab || 0)).map(([id, f]) => ({ label: f.label || id, besucht: !!L.besucht[id], vorbei: !L.besucht[id] && f.bis != null && t > f.bis })) });
  }
  async function freiFaden(id) {
    const L = freiLauf; if (!L || L.ende || imGespraech) return false;   // läuft schon ein Gespräch, geht der Faden nicht verloren
    const f = freiOffen().find((x) => x.id === id); if (!f) return false;
    L.besucht[id] = true; S.merke['frei_' + L.st.id + '_' + id] = true; sichern(); freiZeigen();
    for (const g of [].concat(f.gespraech)) await gespraech(typeof g === 'string' ? GESPRAECHE[g] : g);
    return true;
  }
  async function freiTick(dt) {
    const L = freiLauf; if (!L || L.ende || startet) return;
    if (imGespraech || ui.ebeneArt() || foto) return;   // die Uhr steht, solange man redet oder liest
    L.rest -= dt * (ui.zeitlos ? 0.5 : 1);
    if (Math.floor(L.rest) !== L.angezeigt) { L.angezeigt = Math.floor(L.rest); freiZeigen(); }
    const t = L.dauer - L.rest, e = (L.def.ereignisse || [])[L.ereignis];
    if (e && t >= e.t) {
      L.ereignis++;
      if (e.wenn && !e.wenn(S.merke, S)) return;
      if (e.schnapp) { await schnappschuss(e.schnapp); return; }
      if (e.toast) { ui.toast(e.toast); return; }
      await gespraech(typeof e.gespraech === 'string' ? GESPRAECHE[e.gespraech] : e.gespraech); return;
    }
    if (L.rest <= 0) {
      L.ende = true; ui.freiUhr(null);
      const kap = L.st.kap || 1, alle = Object.entries(L.def.faeden);
      const FL = S.freiLog = S.freiLog || {};
      FL[kap] = (FL[kap] || []).concat([{ titel: L.def.titel || 'Freie Zeit', besucht: alle.filter(([id]) => L.besucht[id]).map(([, f]) => f.label), verpasst: alle.filter(([id]) => !L.besucht[id]).map(([, f]) => f.label) }]);
      sichern(); try { audio.play('klingel'); } catch (x) { /* kein Ton */ }
      if (L.def.ende) await gespraech(GESPRAECHE[L.def.ende]);
      freiLauf = null; await naechster();
    }
  }
  const FOTOS = {};   // Fotos aus der Welt (dataURL), für später: Handy-Karte, Rückblick
  fotosLaden(platz).then((f) => { for (const [k, v] of Object.entries(f)) if (!FOTOS[k]) FOTOS[k] = v; });   // für Lehrer-Ansicht schon vor dem Weiterspielen
  const RUECKBLICK = { 1: RUECKBLICK_N1, 2: RUECKBLICK_N2, 3: RUECKBLICK_N3, 4: RUECKBLICK_N4, 5: RUECKBLICK_N5 };   // Rückblick in Bildern je Kapitel: (merke) => [{ id, titel, text }]
  const fotoHolen = (id) => FOTOS[id] || (() => { try { return sessionStorage.getItem('lycee.foto.' + id) || ''; } catch (e) { return ''; } })();
  const bemerkt = (k) => [].concat(k).every((x) => !!(S.bemerkt || {})[x]);
  const fotoMerken = (id, url) => { if (!url) return; FOTOS[id] = url; try { sessionStorage.setItem('lycee.foto.' + id, url); } catch (e) { /* voll */ } fotoSpeichern(platz, id, url); };   // auch dauerhaft (IndexedDB, nur auf dem Gerät)
  // Schnappschuss (Gesamtkonzept K1): Jemand fotografiert dich – genau dort, wo du gerade bist. Von einem festen Punkt aus (z. B. der Treppe).
  // { id, von: [x, z] Kamera-Richtung, plaetze: [{ key, x, z | wer, r, sieht }], sonst, gesehen: Gespräch, wenn man es bemerkt,
  //   auch: [{ id, wer, von, auf, fov }] – weitere stille Fotos (z. B. „Das war auch“ für den Rückblick) }
  async function schnappschuss(d) {
    if (!spieler) return;
    const p = spieler.group.position;
    const wo = (q) => (q.wer && leute[q.wer] && leute[q.wer].f.group.visible ? leute[q.wer].f.group.position : q.x != null ? { x: q.x, z: q.z } : null);
    const pl = (d.plaetze || []).find((q) => { if (q.zMax != null) return p.z < q.zMax; const o = wo(q); return o && Math.hypot(o.x - p.x, o.z - p.z) < (q.r || 3); }) || { key: d.sonst || 'allein' };
    S.merke[d.id + 'Platz'] = pl.key;
    const dx = d.von[0] - p.x, dz = d.von[1] - p.z, L = Math.hypot(dx, dz) || 1;
    const nah = !!pl.nah || L > (d.weit || 45), a = nah ? 2.4 : Math.min(d.abstand || 7, Math.max(2.6, L - 1));
    const ux = nah ? -Math.sin(spieler.group.rotation.y) : dx / L, uz = nah ? -Math.cos(spieler.group.rotation.y) : dz / L;
    fotoMerken(d.id, fotoAusWelt({ wer: 'du', von: [ux * a, nah ? 1.7 : d.hoehe || 2.3, uz * a], auf: [0, 1.0, 0], fov: nah ? 50 : d.fov || 36, filter: 'saturate(1.05) contrast(1.06)' }));
    for (const z of d.auch || []) if (leute[z.wer] && leute[z.wer].f.group.visible) fotoMerken(z.id, fotoAusWelt(z));
    sichern();
    if (pl.sieht && d.gesehen) await gespraech(GESPRAECHE[d.gesehen]);
  }
  // Echtes Foto aus der Spielwelt (Baustein 4): Kamera kurz an einen Punkt setzen, ein Bild zeichnen, klein als JPEG.
  // { wer: Figur, von: [dx, y, dz] relativ zur Figur, auf: [dx, y, dz] } oder absolute Punkte ohne wer. Rückgabe: dataURL oder ''.
  // punkte: { id: [x, y, z] (Welt) } → nach dem Foto in fotoPunkte: { id: [u, v] } (0–1 im Bild, null = hinter der Kamera)
  let fotoPunkte = {};
  function fotoAusWelt({ von = [1.6, 1.2, 1.6], auf, wer, fov = 44, w = 480, h = 330, filter = '', punkte = null } = {}) {
    fotoPunkte = {};
    try {
      const canvas = rr.renderer.domElement, b = wer === 'du' && spieler ? spieler.group.position : wer && leute[wer] ? leute[wer].f.group.position : null;
      const punkt = (v) => new THREE.Vector3(b ? b.x + v[0] : v[0], v[1], b ? b.z + v[2] : v[2]);
      const p0 = camera.position.clone(), q0 = camera.quaternion.clone(), f0 = camera.fov;
      camera.position.copy(punkt(von)); camera.fov = fov; camera.updateProjectionMatrix();
      camera.lookAt(punkt(auf || [0, 1.0, 0])); camera.updateMatrixWorld();
      // Figuren, die im Spielbild gerade ausgeblendet sind (Leistung), für das Foto nach dem Foto-Ausschnitt zeigen
      ausschnittNeu(); const vorher = [];
      if (spieler && wer !== 'du' && spieler.group.visible && camera.position.distanceTo(spieler.group.position.clone().setY(camera.position.y)) < 1.4) { vorher.push([spieler.group, true]); spieler.group.visible = false; }
      for (const x of [...Object.values(leute), ...statisten]) {
        if (x.f) for (const k of x.f.group.children) if (k.userData && k.userData.namensschild && k.visible) { vorher.push([k, true]); k.visible = false; }   // Namensschilder gehören nicht ins Foto
        const innen = x.f && x.f.group.visible && x.f.group.children[0]; if (!innen) continue;
        vorher.push([innen, innen.visible]);
        if (imBild(x.f, x.f.group.position) && (!vorher[vorher.length - 1][1] || !x.f.__fotoBereit) && x.f.update) try { x.f.update(vorher[vorher.length - 1][1] ? 0.001 : 0.05); x.f.__fotoBereit = true; } catch (e) { /* Haltung später */ }   // gerade erst erschienen: noch nie bewegt → sonst T-Pose im Foto   // nicht animierte Figuren: einmal in ihre Haltung
        const gl = x.f.group.getObjectByName('handyGlanz'); if (gl && !gl.visible) { vorher.push([gl, false]); gl.visible = true; }   // Handy-Bildschirme leuchten im Foto
      }
      rr.render({ night: sky.night, time: loop.time, sun: sky.sunDir, sunColor: sky.colors && sky.colors.light });
      for (const [o, v] of vorher) o.visible = v;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      const cw = canvas.width, ch = canvas.height, r = w / h; let sw = cw, sh = cw / r; if (sh > ch) { sh = ch; sw = ch * r; }
      if (punkte) for (const [id, q] of Object.entries(punkte)) {
        if (!q) continue; const v = new THREE.Vector3(q[0], q[1], q[2]).project(camera);
        if (v.z > 1 || v.z < -1) { fotoPunkte[id] = null; continue; }
        const px = (v.x + 1) / 2 * cw, py = (1 - v.y) / 2 * ch; fotoPunkte[id] = [(px - (cw - sw) / 2) / sw, (py - (ch - sh) / 2) / sh];
      }
      x.filter = filter || 'saturate(1.08) contrast(1.04)'; x.drawImage(canvas, (cw - sw) / 2, (ch - sh) / 2, sw, sh, 0, 0, w, h); x.filter = 'none';
      const url = c.toDataURL('image/jpeg', 0.84);
      camera.position.copy(p0); camera.quaternion.copy(q0); camera.fov = f0; camera.updateProjectionMatrix(); ausschnittNeu();
      return url;
    } catch (e) { return ''; }
  }
  const SZ_UI = { rutsche: 'rutsche', hitze: 'hitzeDuell', chat: 'liveChat', checkin: 'checkIn', namen: 'namenRekord', zwei: 'zweiWahrheiten', blind: 'blindParcours', stempel: 'skillsStempel', tanks: 'tankRaten', meinetanks: 'meineTanks', nachhaken: 'nachhaken', teams: 'teamsWaehlen', pult: 'gefuehlsPult', lesen: 'gesichterLesen', mischpult: 'mischpult', linie: 'linie', staerken: 'staerkenSchenken', sort: 'sortSprint', platz: 'platzwechsel', koerper: 'koerperKarte', synchron: 'synchron', spuren: 'spurenWand', antippen: 'gedankeAntippen', mut: 'mutBalken', thermo: 'thermometer', zonen: 'zonenWette', test: 'mathTest', atem: 'atemSync', koffer: 'koffer', weiche: 'gedankenWeiche', bohnen: 'bohnenWette', waage: 'beweisWaage', satz: 'satzBau', zettel: 'wenRaten', abstand: 'stoppAbstand', stopp: 'stoppBau', treppe: 'treppe', druck: 'druckRunde', buehne: 'buehneKippen', feed: 'feedSim', rucksack: 'rucksack', akku: 'akkuTag', wuerfel: 'gesundWuerfel', kurve: 'jahresKurve', brief: 'briefAnMich', werkzeug: 'werkzeugKarte', werkbank: 'werkbank', steckbrief: 'steckbrief', weg: 'wegweiser', aufstellung: 'aufstellung', pass: 'passSpiel', schneeball: 'schneeball', voraus: 'vorausblende', suchbild: 'suchbild', orte: 'ortWahl', stoerung: 'stoerung', schnitt: 'schnitt', verdacht: 'verdachtWand', blase: 'kopfBlase', taube: 'taubeTest', eisrennen: 'eisRennen', fenster: 'busfenster', video: 'videoTeilen' };
  // Prüfungen gegen Durchklicken (nur Skill-Szenen). Rückgabe null = gemacht; sonst { sy, t, tipp } für „Noch mal“.
  const PRUEF = {
    atem: (r) => (r.gut < 2 ? { sy: '🫁', t: 'Das war noch kein ruhiges Atmen.', tipp: 'Halte, bis der Kreis groß ist (zwei, drei Sekunden). Dann loslassen und lange ausatmen – länger als das Einatmen. Erst dann wieder halten.' } : null),
    spuren: (r, def) => {
      const n = (def.spuren || []).length;
      if (r.gleich) return { sy: '🔎', t: 'Alles an die Wand – oder alles weg – ist keine Spurensuche.', tipp: 'Prüf jede Karte einzeln: Beweist das wirklich etwas? Oder fühlt es sich nur so an?' };
      if (n && r.schnell >= Math.ceil(n * 0.6) && (r.heringe || 0) + (r.verworfen || 0) >= 1) return { sy: '🔎', t: 'Zu schnell entschieden.', tipp: 'Lies jede Spur ganz, bevor du wählst. Eine Spur zählt nur, wenn sie etwas zeigt – nicht, wenn sie nur passt.' };
      return null;
    },
    nachhaken: (r) => (r.runden && r.schnell >= Math.ceil(r.runden * 0.6) && r.offen < 2 ? { sy: '👂', t: 'Das war zu schnell. Zuhören geht langsamer.', tipp: 'Lies, was die Person sagt. Dann such die Frage, die sie weiterreden lässt – nicht die, die schnell vorbei ist.' } : null),
    satz: (r) => (r.regeln < 2 ? { sy: '🔧', t: 'Dein Satz trägt noch nicht.', tipp: 'Schau auf die Regeln mit ○. Tausch einen Teil aus, bis mindestens zwei Haken da sind.' } : null),
  };
  // „❓ Wie geht das?“ in jeder Szene: kurz, einfach, mit Vorlesen. Beim ersten Mal (je Szenen-Art) offen, später auf Tipp.
  const SZ_HILFE = {
    video: 'Ein Video geht herum. 👁 zählt, wie oft es gesehen wird. Oben siehst du, in welche Gruppen es wandert. Du kannst schreiben, teilen, melden oder privat fragen. Oder das Handy weglegen.',
    suchbild: 'Ein Standbild. Oben steht die Frage. Tipp im Bild auf die richtige Person. Die Zeit läuft. Wer wild tippt, wird kurz gesperrt.',
    orte: 'Such dir einen Ort aus. Nur einen. Was an den anderen Orten passiert, verpasst du.',
    verdacht: 'An der Wand hängen die Spuren, die du gefunden hast. Wähl, wem du es zutraust – oder sag: Noch zu früh. Ein Verdacht ist kein Beweis.',
    spuren: 'Eine Karte nach der anderen. Frag dich: Zeigt das wirklich etwas? Oder fühlt es sich nur so an? 📌 heißt: das zählt. 🗑️ heißt: das beweist nichts. Am Ende ziehst du einen Schluss – nur einen, für den du Spuren hast.',
    mut: 'Alle Wege sind sofort da. Du kannst jederzeit tippen.',
    druck: 'Mehrere reden auf dich ein. Oben siehst du zwei Balken: den Druck der Gruppe und dein Ich. Wähl deine Antwort, bevor die Zeit um ist. Einmal darfst du den Anker ⚓ werfen: dann hält die Zeit an.',
    atem: 'Halte den Knopf (oder die Leertaste) gedrückt: einatmen, zwei, drei Sekunden. Loslassen: lange ausatmen, länger als das Einatmen. Dann wieder halten. Nur ruhige Atemzüge zählen.',
    nachhaken: 'Du stellst Fragen. Fragen mit „Wie“ oder „Was“ öffnen ein Gespräch. „Warum machst du …?“ klingt schnell nach Vorwurf. Fragen mit Ja oder Nein machen es oft zu. Der Balken zeigt, wie viel die Person erzählt.',
    antippen: 'Ein Gedanke ist laut. Tipp ihn an. Dann siehst du, was wirklich dahintersteckt.',
    weiche: 'Wähl den Gedanken, der zuerst kommt. Der Zug fährt los: Gedanke, Gefühl, Körper, was du tust. Danach kannst du zurückspulen und einen anderen Gedanken ausprobieren.',
    satz: 'Bau einen Satz aus den Teilen. Tipp in jeder Reihe einen Teil an. Die Haken zeigen, was ein guter Satz braucht. Ändern geht immer.',
    hitze: 'Jemand provoziert dich. Oben steht die Hitze. Jede Antwort macht sie heißer oder kühler. Wähl, bevor die Zeit um ist. Nichts sagen ist auch eine Antwort.',
    feed: 'Du wischst durch einen Feed. Was du likest – und wo du länger hinschaust –, bekommst du öfter. Am Ende siehst du, woraus dein Feed geworden ist.',
    akku: 'Ein Tag von morgens bis nachts. Jede Entscheidung lädt deinen Akku – oder zieht ihn leer. Am Ende siehst du, wie voll du in den nächsten Morgen startest.',
    test: 'Bei Rot: unten tippen, was hilft. Dann rechnen. Gedanken tauchen auf – du kannst sie parken.',
    koffer: 'Pack deinen Skills-Koffer: aus jedem Fach bis zu zwei Skills. Dann wählst du drei für die Notfallkarte – für Momente auf Rot.',
    zonen: 'Wo stehst du auf der Linie? Grün, Gelb oder Rot? Tipp auf die Linie. Dann wettest du, wo die meisten aus der Klasse stehen.',
    bohnen: 'Du hast fünf Bohnen. Leg sie zu den Sätzen, die du von dir kennst. Niemand sieht, wer was gelegt hat.',
    staerken: 'Schenk jemandem eine Stärke. Je genauer, desto mehr wirkt sie: nicht „Du bist nett“, sondern was genau die Person gut gemacht hat.',
    linie: 'Wo stehst du zwischen zwei Seiten? Schieb dich auf die Linie. Danach siehst du, wie andere dich sehen.',
    kurve: 'Fotos aus deinem Jahr. Sag bei jedem, wie es sich angefühlt hat. Daraus wird deine Kurve.',
    brief: 'Du schreibst einen Brief an dich in einem Jahr. Satz für Satz. Niemand sonst liest ihn.',
    checkin: 'Wie geht es dir heute? Erst das Gefühl, dann das genauere Wort. Es gibt kein Falsch.',
    zwei: 'Drei Sätze. Zwei stimmen, einer ist gelogen. Lies auch, WIE die Person es sagt – das steht schräg darunter. Dann tipp auf die Lüge. Danach bist du dran.',
    blind: 'Du lotst. Die andere Person sieht nichts. Eine Ansage nach der anderen: Links, Rechts, Geradeaus, Stopp. Zu viele Ansagen auf einmal – dann bleibt sie stehen. Und wenn sie selbst Stopp sagt: warten, bis sie weiter will.',
    gefuehrt: 'Du siehst nichts. Nur eine Person sagt an. Links und Rechts drehen dich, ⬆ geht los, ✋ hält an. Wenn dir etwas zu schnell ist: Stopp – das gilt sofort. Wenn du nicht sicher bist, wer gerade spricht: ❓ Nachfragen.',
  };
  const hilfeGesehen = (art, setzen) => { try { const k = 'lycee.hilfe.' + art; if (setzen) localStorage.setItem(k, '1'); return localStorage.getItem(k) === '1'; } catch (e) { return true; } };
  function hilfeKnopf(art, versuch) {
    const text = SZ_HILFE[art]; if (!text) return;
    const kopf = document.querySelector('.ly-ebene:not([hidden]) .sz-kopf'); if (!kopf || kopf.querySelector('.sz-hilfe')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sz-hilfe'; b.textContent = '❓ Wie geht das?';
    const box = document.createElement('div'); box.className = 'sz-hilfe-text'; box.hidden = true;
    box.innerHTML = '<p></p><button type="button" class="ly-link">🔊 Vorlesen</button>'; box.querySelector('p').textContent = text;
    box.querySelector('button').onclick = () => ui.vorlesen && ui.vorlesen(text);
    b.onclick = () => { box.hidden = !box.hidden; };
    kopf.appendChild(b); kopf.insertAdjacentElement('afterend', box);
    const eilig = art === 'suchbild' || art === 'orte' || art === 'verdacht';   // Zeit läuft oder eigene Erklärung im Spiel: Hilfe nur auf Tipp
    if (!eilig && (!hilfeGesehen(art) || versuch > 1)) { box.hidden = false; hilfeGesehen(art, true); if (ui.autoVorlesen) ui.vorlesen && ui.vorlesen(text); }   // beim ersten Mal und nach „Noch mal“ offen
  }
  // Antwort-Karten nicht immer an derselben Stelle (sonst lernt man die Position, nicht den Inhalt): Druck-Runde, Hitze-Duell,
  // Nachhaken. Kopie – die Geschichte selbst bleibt unverändert, jedes Spielen mischt neu.
  const misch = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  function mischeKarten(art, def) {
    if (!def || !Array.isArray(def.runden)) return def;
    if (art === 'druck' || art === 'hitze') return { ...def, runden: def.runden.map((r) => (Array.isArray(r.karten) ? { ...r, karten: misch(r.karten) } : r)) };
    if (art === 'nachhaken') return { ...def, runden: def.runden.map((r) => (Array.isArray(r.fragen) ? { ...r, fragen: misch(r.fragen) } : typeof r.fragen === 'function' ? { ...r, fragen: (o) => misch(r.fragen(o)) } : r)) };
    return def;
  }
  // Szene für die Kurs-Missionen: dieselben Spiele und dieselben Prüfungen wie in der Geschichte (höchstens drei Versuche),
  // aber ohne Kapitel-Folgen – die Mission wertet selbst aus. Rückgabe { r, versuche, ok }.
  async function szeneSpielen(art, defRoh) {
    const def = mischeKarten(art, defRoh); ui.dialogZu();
    let r = {}, v = 1;
    for (; ; v++) {
      const lauf = ui[SZ_UI[art] || art](def);
      hilfeKnopf(art, v);
      r = (await lauf) || {};
      const grund = (PRUEF[art] || (() => null))(r, def);
      if (!grund) return { r, versuche: v, ok: true };
      if (v >= 3) return { r, versuche: v, ok: false };
      await ui.nochmal({ ...grund, versuch: v + 1, max: 3 });
    }
  }
  const SZ_TITEL = { atem: 'Gemeinsam atmen', spuren: 'Spuren-Wand', nachhaken: 'Nachfragen', satz: 'Satz bauen' };
  function versuchMerken(z, def, n, ok, zusatz = '') {
    const kap = z.szene === 'skillsStunde' && def && def.kap ? def.kap : (SCHRITTE[S.schritt] || {}).kap || 1;
    const titel = (z.szene === 'skillsStunde' ? 'Skills-Stunde „' + ((def && def.titel) || '') + '“' : (SZ_TITEL[z.szene] || 'Szene') + (def && def.wo ? ' (' + def.wo + ')' : '')) + zusatz;
    S.versuche = S.versuche || {}; S.versuche[kap] = { ...(S.versuche[kap] || {}), [titel]: { n, ok } }; sichern();
  }
  // „… wird sich das merken“ (wie in großen Story-Spielen): nur bei Entscheidungen, die später wirklich zurückkommen
  // (die Merker, die in „Deine Woche“ stehen). Sagt nie, ob es gut oder schlecht war – nur, dass es zählt.
  const ECHO = (() => { const e = new Set(); const p = new Proxy({}, { get: (t, k) => { if (typeof k === 'string') e.add(k); return undefined; } }); for (let k = 1; k <= 10; k++) { try { chronik(k, p); } catch (x) { /* egal */ } } return e; })();
  // „Warum hast du das gemacht?“ – einmal je Kapitel, bei der wichtigsten Entscheidung. Über die eigenen Gründe nachdenken ist
  // der Kern von sozial-emotionalem Lernen. Kein richtig/falsch; die Lehrperson sieht es in der Lehrer-Ansicht.
  // Eine Szene darf eigene Gründe mitgeben (warum: [..]) – die passen besser als allgemeine. Höchstens vier (Formregel).
  const WARUM_STD = ['Wollte helfen.', 'Angst, selbst dran zu sein.', 'Wollte dazugehören.', 'Hab nicht nachgedacht.'];
  async function warumFrage(w, eigene) {
    if (eigene && eigene.wer) {   // jemand neben dir fragt – kein Fenster vom System
      await spiele([[eigene.wer, eigene.frage || '(leise) Warum?']]);
      const g = eigene.gruende[await ui.waehle(eigene.gruende, '', { fest: true })];
      const kap = (SCHRITTE[S.schritt] || {}).kap || 1;
      S.gruende = S.gruende || {}; S.gruende[kap] = [...(S.gruende[kap] || []).filter((x) => x.t !== ersetze(w.t)), { t: ersetze(w.t), grund: g }]; sichern();
      if (eigene.antwort) await spiele([[eigene.wer, eigene.antwort]]);
      return;
    }
    const WARUM = (eigene && eigene.length) ? eigene.slice(0, 4) : WARUM_STD;
    let grund;
    if (partnerAn()) {   // zu zweit: jede Person sagt ihren eigenen Grund
      const P = S.partner, gA = WARUM[await ui.waehle(WARUM, P.a + ': Warum? Sei ehrlich.', { fest: true })], gB = WARUM[await ui.waehle(WARUM, P.b + ': Und du? Warum?', { fest: true })];
      grund = P.a + ': ' + gA + ' · ' + P.b + ': ' + gB;
    } else grund = WARUM[await ui.waehle(WARUM, 'Warum? Das sieht nur deine Lehrperson.', { fest: true })];
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1;
    S.gruende = S.gruende || {}; S.gruende[kap] = [...(S.gruende[kap] || []).filter((g) => g.t !== ersetze(w.t)), { t: ersetze(w.t), grund }]; sichern();
  }
  // ---------- Zu zweit an einem iPad (ohne Server, ohne Daten im Netz) ----------
  // Nur bei den wichtigsten Entscheidungen (warum: true): erst wählt jede Person allein, dann wird verglichen. Uneinig → mindestens
  // 20 Sekunden reden, dann gemeinsam entscheiden. In Minispielen und Szenen mit Zeitdruck gibt es keinen Partner-Modus – dort stört er nur.
  const partnerAn = () => !!(S && S.partner && S.partner.an && S.partner.a && S.partner.b);
  ui.partner = () => (partnerAn() ? S.partner : null);
  async function partnerWahl(opt, ord) {
    const P = S.partner, texte = ord.map((k) => ersetze(opt[k].t));
    await ui.partnerKarte({ titel: P.a + ' entscheidet zuerst', text: 'Allein. ' + P.b + ' schaut kurz weg.\nNicht reden – erst danach.', knopf: P.a + ' ist bereit' });
    const iA = await ui.waehle(texte, P.a + ': Was machst du?', { fest: true, kontext: true });
    await ui.partnerKarte({ titel: 'Jetzt ' + P.b, text: 'Gib das iPad an ' + P.b + '.\n' + P.a + ', nichts verraten!', knopf: P.b + ' ist bereit' });
    const ordB = misch(texte.map((_, k) => k));
    const iB = ordB[await ui.waehle(ordB.map((k) => texte[k]), P.b + ': Was machst du?', { fest: true, kontext: true })];
    let wahl = iA;
    const zit = (t) => (/^[„("]/.test(t) ? t : '„' + t + '“');   // Antworten mit eigenen Anführungszeichen nicht doppelt einrahmen
    if (iA === iB) await ui.partnerKarte({ titel: '🤝 Ihr seid euch einig', text: zit(texte[iA]), knopf: 'Weiter' });
    else {
      await ui.partnerKarte({ titel: '💬 Ihr seid euch nicht einig', text: P.a + ': ' + zit(texte[iA]) + '\n' + P.b + ': ' + zit(texte[iB]) + '\n\nRedet kurz: Warum habt ihr so gewählt? Was könnte danach passieren? Dann entscheidet ihr zusammen.', knopf: 'Wir haben geredet', warteMs: 20000 });
      wahl = (await ui.waehle([texte[iA], texte[iB]], 'Eure gemeinsame Entscheidung:', { fest: true })) === 0 ? iA : iB;
    }
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1;
    S.partnerLog = S.partnerLog || {}; (S.partnerLog[kap] = S.partnerLog[kap] || []).push({ a: texte[iA], b: texte[iB], einig: iA === iB, gemeinsam: texte[wahl] }); sichern();
    return wahl;
  }
  function merktSich(w) {
    const ms = [].concat(w.merke || []).filter((m) => ECHO.has(m));
    if (!ms.length) return;
    const wer = Object.keys(w.herz || {}).filter((id) => LEUTE[id] && GLEICHALTRIGE.includes(id))[0] || Object.keys(w.herz || {}).filter((id) => LEUTE[id])[0];
    setTimeout(() => ui.toast('<b>🔖</b>', 'ly-t-merkt'), 350);   // nur ein Lesezeichen – kein „X wird sich das merken“ (Jugend-Kritik: abgekupfert)
  }
  // Reflexionsfrage am Kapitelende (eine offene Frage, kein richtig/falsch – auch als Einstieg fürs Klassengespräch)
  const REFLEXION = { 1: 'Was hat dir am ersten Tag geholfen, dich ein bisschen sicherer zu fühlen?', 2: 'Was kannst du gut – auch wenn es keiner sieht?',
    3: 'Was war unter Yusufs Wut? Und unter deiner?', 4: 'Was hilft dir, wenn du „bei Rot“ bist?',
    5: 'Welcher Gedanke war laut – und was hätte eine Kamera gesehen?', 6: 'Wann hast du zuletzt klar Stopp gesagt? Wie war das?',
    7: 'Was hättest du gebraucht, um in der Kantine aufzustehen?', 8: 'Was prüfst du, bevor du etwas teilst?',
    9: 'Was lädt deinen Akku wirklich auf?', 10: 'Was nimmst du aus diesem Jahr mit?' };
  // Inhaltshinweise je Kapitel (wie in großen Spielen): kurz, sachlich, mit Weg nach draußen
  const INHALT = { 1: 'Ein Foto von dir wird gepostet und bewertet.', 2: 'Eine Ranking-Liste, Auslachen im Klassenchat.', 3: 'Jemand rastet aus. Schubsen. Ein fieses Foto im Chat.', 4: 'Test-Stress. Ein fieses Foto. Falscher Verdacht.',
    5: 'Eine Umfrage im Klassenchat: Wer ist der Admin? Verdacht, Rauswurf aus dem Chat.', 6: 'Filmen ohne Erlaubnis. Ein Video von jemandem geht herum.', 7: 'Gruppendruck, Mobbing in der Kantine.',
    8: 'Ein KI-Fake-Video über eine Lehrerin.', 9: 'Schlafmangel, ein schweres Geheimnis, ein Freund in einer Krise.', 10: 'Geständnis, Entschuldigungen, Abschied.' };
  // Dauer-Anzeige einer Woche (Anspannung 0–100 in Kapitel 4, Akku in Kapitel 9): gilt bis zum Kapitelende
  function setzeAnzeige(art, wert, plus) {
    if (!art) { S.merke.anzeige = null; ui.anzeige(null); sichern(); return; }
    const alt = S.merke.anzeige && S.merke.anzeige.art === art ? S.merke.anzeige.wert : 0;
    const w = Math.max(0, Math.min(100, wert != null ? wert : alt + (plus || 0)));
    S.merke.anzeige = { art, wert: w, kap: (SCHRITTE[S.schritt] || {}).kap || 1 }; ui.anzeige(S.merke.anzeige);
    { const v = S.merke.anzeigeVerlauf = S.merke.anzeigeVerlauf || {}, k = S.merke.anzeige.kap, a = v[k] && v[k].art === art ? v[k] : { art, max: 0, min: 100 };   // für die Lehrer-Ansicht
      v[k] = { art, max: Math.max(a.max, w), min: Math.min(a.min, w), ende: w }; }
    sichern();
  }
  async function starteSchritt(i, mitStart) {
    startet = true; ruheBis = Date.now() + 8000;
    try { await starteSchrittJetzt(i, mitStart); } finally { startet = false; ruheBis = Math.max(ruheBis, Date.now() + 6000); }
  }
  async function starteSchrittJetzt(i, mitStart) {
    const vorher = SCHRITTE[S.schritt];
    S.schritt = i; S.schrittId = SCHRITTE[i] && SCHRITTE[i].id; S.fertig = false; sichern();
    const st = SCHRITTE[i];
    if (mitStart !== false && vorher && (vorher.tag !== st.tag || vorher.kap !== st.kap) && i > 0) {
      // Keine Beziehungs-Liste mehr am Tagesanfang (Jugend-Kritik: „Dating-Spiel“) – Beziehungen sieht man in der Welt, man zählt sie nicht
      const eintraege = [];
      tagHerz = {};
      await ui.rueckblick(st.tag, st.kap !== vorher.kap ? kapName(st.kap) : 'Ein neuer Tag in der Annexe Junglinster.', eintraege);
      if (st.kap !== vorher.kap) await vorspann(st);
      const b = besteFreunde()[0];
      if (b && st.kap !== vorher.kap) setTimeout(() => ui.toastLeise('<b>' + LEUTE[b].name + ' (' + stufe(S.freund[b]) + ')</b><span>„' + (FREUND_GRUSS[b] || 'Da bist du ja.') + '“</span>', 'ly-t-herz'), 2500);
      if (st.kap !== vorher.kap && INHALT[st.kap]) ui.toast('<b>ℹ️ In diesem Kapitel</b><span>' + INHALT[st.kap] + ' Wenn es zu viel wird: ⏸ → Kurz raus.</span>');
    }
    sky.time.setTimeOfDay(st.uhr); ui.uhr(st.uhr, st.tag); uhrenStellen(st.uhr, st.kap);
    // Schulklingel, wenn am selben Tag eine neue Stunde/Pause beginnt
    if (mitStart !== false && vorher && vorher.tag === st.tag && Math.abs(st.uhr - vorher.uhr) >= 0.4 && st.uhr < 16.5) setTimeout(() => { ui.toast('🔔 Es klingelt.'); try { audio.play('klingel'); } catch (e) { /* kein Ton */ } }, 600);
    ui.bingo(null);
    const ort = st.start && st.start.teleport ? welt.orte[st.start.teleport] : null;
    const mitBlende = !!(ort && mitStart !== false && vorher && i > 0);
    if (mitBlende) { const hh = Math.floor(st.uhr), mm = Math.round((st.uhr - hh) * 60); await ui.blende((MONAT[st.kap] ? MONAT[st.kap] + ' · ' : '') + (st.tag || '') + ' · ' + hh + ':' + String(mm).padStart(2, '0') + ' · ' + st.titel); }
    statistenNachZeit(st.uhr);
    await stelleLeute(st.leute || {});
    if (ort && mitStart !== false) { steuerung.teleport(ort.x, ort.z, ort.yaw); steuerung.kamera(0.016, true); weitsichtAlle(); }
    if (mitBlende) ui.blendeAus();
    if (bus) { bus.position.x = st.id === 'ankunft' || st.fertig.ort === 'bus' ? -12 : 300; busFaehrt = 0; }
    ui.auftrag({ kapitel: kapName(st.kap), titel: st.titel, ziel: st.ziel });
    if (st.id === 'bingo') zeigeBingo();
    { const an = S.merke.anzeige; ui.anzeige(an && an.kap === st.kap ? an : null); }
    ui.pult(S.pult && S.pult.kap === st.kap ? S.pult : null);
    freiLauf = null; ui.freiUhr(null);
    vertragPlakat(); sportParcours(); klassenBank();
    if (st.frei) freiStart(st);
    if (st.start && st.start.gespraech && mitStart !== false) {
      // läuft noch ein Gespräch (z. B. das Ende des letzten Schritts), warten statt überspringen – sonst fehlt der Anfang des Schritts
      for (let w = 0; imGespraech && w < 300; w++) await new Promise((r) => setTimeout(r, 100));
      await gespraech(GESPRAECHE[st.start.gespraech]);
      if (st.id === 'ankunft' && bus) busFaehrt = 1;
      if (st.fertig && st.fertig.nachStart && S.schritt === i) { S.fertig = true; setTimeout(() => { if (S.schritt === i) naechster(); }, 60); }
    }
  }
  // Gespräch, danach der nächste Schritt – außer das Gespräch hat das Kapitel beendet (dann läuft schon das nächste Kapitel)
  async function gespraechDannWeiter(zeilen) { const k0 = kapEndeNr; await gespraech(zeilen); if (kapEndeNr === k0) await naechster(); }
  async function naechster() {
    let i = S.schritt + 1;
    while (i < SCHRITTE.length && !imHauptweg(SCHRITTE[i])) i++;   // Szenen nur nach bestimmten Entscheidungen; Unterricht nur, wenn eingeschaltet
    if (i < SCHRITTE.length) await starteSchritt(i, true);
  }
  // Wen spricht man in diesem Schritt an – und was passiert?
  async function rede(id) {
    if (startet) return;   // solange ein Schritt startet (Rückblick, Vorspann, Start-Gespräch), noch nicht ansprechbar – sonst kommt die Startszene zu spät
    if (freiLauf && await freiFaden(id)) return;
    const st = SCHRITTE[S.schritt];
    const f = st && !S.fertig ? st.fertig : null;
    if (f && f.reden === id) { await gespraechDannWeiter(GESPRAECHE[f.gespraech]); return; }
    if (st && st.id === 'bingo' && GESPRAECHE['bingo_' + id]) { await bingoFrage(id); return; }
    if (f && f.eins) {
      if (st.id === 'pause' && id === 'mila' && !S.merke.pauseMila) { S.merke.pauseMila = true; await gespraech(GESPRAECHE.mila); await nachPause(); return; }
      if (st.id === 'pause' && (id === 'ben' || id === 'yusuf') && !S.merke.pauseKorb) { S.merke.pauseKorb = true; await gespraech(GESPRAECHE.freiwurf); await gespraech(GESPRAECHE.freiwurfDanach); await nachPause(); return; }
      if (st.id === 'tisch' && GESPRAECHE['tisch_' + id] && f.eins.includes(id)) { S.merke.tisch = id; await gespraechDannWeiter(GESPRAECHE['tisch_' + id]); return; }
    }
    // Lernstation: Mme Laurent außerhalb der Geschichte
    if (id === 'laurent') {
      await gespraech([['laurent', 'Hallo {name}! Lust auf ein paar Aufgaben?'], { wahl: [{ t: 'Ja, gern.', dann: [{ tu: 'lernmoment' }, ['laurent', 'Schön. Komm wieder, wann du willst.']] }, { t: 'Heute nicht.', dann: [['laurent', 'Kein Problem. Ich bin da.']] }] }]);
      return;
    }
    // Freundschafts-Bogen (boegen.js): Riss, Funkstille oder Klärung, Versöhnung – je Teil ein Zeitfenster (Kapitel),
    // höchstens ein Teil je Abschnitt, nur wenn man sich schon kennt. Der dritte Teil landet im Journal unter „Erinnerungen“.
    {
      const bg = BOEGEN[id];
      if (bg) {
        S.boegen = S.boegen || {};
        const n = S.boegen[id] || 0, teil = bg[n], abschnitt = S.fertig ? 'e' + Math.floor(Date.now() / 600000) : String(S.schritt);
        const kapB = S.fertig ? 10 : ((SCHRITTE[S.schritt] || {}).kap || 1);
        const kennt = (S.herz[id] == null ? 1 : S.herz[id]) >= 2 || (S.freund[id] || 0) >= 30;
        if (teil && kennt && kapB >= teil.ab && kapB <= teil.bis && S.merke['bgA_' + id] !== abschnitt && S.merke['fd_' + id] !== abschnitt) {
          S.merke['bgA_' + id] = abschnitt; S.merke['fd_' + id] = abschnitt; S.boegen[id] = n + 1; sicherFreund(); freund(id, 6, 'tief'); sichern();
          const g = teil.g(S.merke);
          await gespraech(g);
          if (n + 1 === bg.length) {
            const erste = g.find((z) => Array.isArray(z));
            S.erinnerungen = [...(S.erinnerungen || []), { wer: (LEUTE[id] || {}).name || id, farbe: (LEUTE[id] || {}).farbe || '#2b3a55', text: erste ? ersetze(erste[1]) : '', kap: kapB }];
            sichern();
          }
          ui.toastLeise('<b>' + ((LEUTE[id] || {}).name || id) + ': „' + teil.titel + '“</b><span>Freundschaft · Teil ' + (n + 1) + ' von ' + bg.length + '</span>');
          return;
        }
      }
    }
    // Gesprächsfaden (faeden.js): ein tieferes Gespräch, wenn die Freundschaft gewachsen ist – je Person höchstens eins
    // pro Abschnitt der Geschichte (nach dem Ende: alle zehn Minuten), damit sie sich über die Wochen verteilen
    const fd = FAEDEN[id];
    if (fd) {
      S.faeden = S.faeden || {};
      const n = S.faeden[id] || 0, fa = fd[n], abschnitt = S.fertig ? 'e' + Math.floor(Date.now() / 600000) : String(S.schritt);
      sicherFreund();
      const kapJetzt = (SCHRITTE[S.schritt] || {}).kap || 1;   // zeitgebunden: z. B. keine Luca-Plaudereien, solange er der Gegenspieler ist
      if (fa && !(fa.nichtKap && !S.fertig && fa.nichtKap.includes(kapJetzt)) && ((S.herz[id] == null ? 1 : S.herz[id]) >= fa.herz || (S.freund[id] || 0) >= fa.herz * 15) && S.merke['fd_' + id] !== abschnitt) {
        S.merke['fd_' + id] = abschnitt; S.faeden[id] = n + 1; freund(id, 8, 'tief'); sichern();
        await gespraech(fa.g);
        ui.toastLeise('<b>' + ((LEUTE[id] || {}).name || id) + ': „' + fa.titel + '“</b><span>Gesprächsfaden ' + (n + 1) + ' von ' + fd.length + '</span>');
        return;
      }
    }
    // SePAS: Herr Kuedes außerhalb der Geschichte – zuhören, kurz durchatmen, Tür offen
    if (id === 'kaya' && !(st && st.leute && st.leute.kaya)) { await gespraech(sepasGespraech()); return; }
    // Jetons einlösen: bei Kenan, Lina, Ayla, Chiara – einmal je Abschnitt angeboten, nur wenn es reicht
    const ang = ANGEBOTE[id];
    if (ang && S.jetons && S.merke['laden_' + id] !== String(S.schritt)) {
      const offen = ang.dinge.filter((d) => !(S.besitz || []).includes(d.id));
      if (offen.length && Math.min(...offen.map((d) => d.preis)) <= S.jetons) {
        S.merke['laden_' + id] = String(S.schritt);
        await gespraech([[id, ang.hallo]]);
        const d = await ui.laden({ wer: (LEUTE[id] || {}).name || id, dinge: ang.dinge, besitz: S.besitz || [], jetons: S.jetons });
        if (d) {
          S.jetons -= d.preis; S.besitz = [...(S.besitz || []), d.id];
          if (d.art === 'deck') S.deck = d.wert;
          if (d.art === 'lampe') S.spindLampe = d.wert;
          if (d.art === 'anhaenger') { S.anhaenger = d.wert; anhaengerDran(); }
          sichern(); freund(id, 2, 'gespraech');
          await gespraech([[id, d.satz]]);
          ui.toastLeise('<b>' + esc(d.name) + '</b><span>Liegt jetzt in deinem Spind 117.</span>', 'ly-t-ent');
        } else await gespraech([[id, 'Okay. Das Angebot bleibt.']]);
        return;
      }
    }
    // sonst: kurz plaudern – zählt für die Freundschaft (einmal je Person und Abschnitt)
    if (CHARAKTER[id] && S.merke['fg_' + id] !== String(S.schritt)) { S.merke['fg_' + id] = String(S.schritt); freund(id, 3, 'gespraech'); }
    // Gedächtnis der Welt (gedaechtnis.js): eine frühere Entscheidung kommt zurück – einmal, im passenden Zeitfenster
    {
      const kapJ = S.fertig ? 10 : ((SCHRITTE[S.schritt] || {}).kap || 1);
      const gd = S.merke['gdk_' + id] !== String(S.schritt) && GEDAECHTNIS.find((g) => g.wer === id && !S.merke['gd_' + g.id] && kapJ >= g.ab && kapJ <= (g.bis || g.ab + 3) && g.wenn(S.merke));
      if (gd) {
        S.merke['gd_' + gd.id] = true; S.merke['gdk_' + id] = String(S.schritt);
        const erste = gd.g.find((z) => Array.isArray(z));   // fürs Journal: „Erinnerungen“ – was zurückkam, mit wem, wann
        S.erinnerungen = [...(S.erinnerungen || []), { wer: (LEUTE[id] || {}).name || id, farbe: (LEUTE[id] || {}).farbe || '#2b3a55', text: erste ? ersetze(erste[1]) : '', kap: kapJ }];
        sichern(); await gespraech(gd.g); return;
      }
    }
    if (CHARAKTER[id] && S.lektionen && S.merke['wn_' + id] !== String(S.schritt) && Math.random() < 0.15) { S.merke['wn_' + id] = String(S.schritt); if (await weisstDuNoch(id)) return; }
    const l = PLAUDERN[id] || ['Hi.'];
    const n = (S.merke['p_' + id] = ((S.merke['p_' + id] || 0) + 1));
    await gespraech([[id, l[(n - 1) % l.length]]]);
  }
  async function nachPause() {
    const beide = S.merke.pauseMila && S.merke.pauseKorb;
    if (beide) { await gespraech([['erzaehler', 'Es klingelt. Die Pause ist vorbei.']]); await naechster(); return; }
    await gespraech([{ wahl: [{ t: 'Noch etwas Pause machen.', dann: [] }, { t: 'Weiter: zum Mittagessen.', dann: [] }] }]);
    // die zweite Antwort beendet die Pause
    if (lastWahl === 1) await naechster();
  }
  let lastWahl = -1;
  { const w = ui.waehle; ui.waehle = (o, f, opts) => w(o, f, opts).then((i) => { lastWahl = i; try { audio.play('click'); } catch (e) { /* Ton */ } return i; }); }

  // ---------- Mutprobe (gestufte Exposition) ----------
  // Während einer Mutprobe läuft das Gespräch weiter (imGespraech bleibt an, niemand anderes spricht dich an), aber man
  // kann sich bewegen. Weggehen beendet sie – das ist erlaubt. Die Anspannung steigt erst etwas und fällt dann ab.
  let probe = null, mutTempo = 1;
  function mutprobe(def) {
    return new Promise((ok) => {
      ui.dialogZu(); input.setEnabled(true); steuerung.frei = true; steuerung.fokus = null;
      probe = { ...def, t: 0, t0: performance.now(), verlauf: [], ok, gesagt: 0, uiT: 0 };
    });
  }
  function probeSchritt(dt, p) {
    const pr = probe; pr.t = (performance.now() - pr.t0) / 1000 * mutTempo;   // Echtzeit: auf langsamen Geräten nicht länger
    const f = Math.min(1, pr.t / pr.dauer), hoch = pr.start * 2, tief = Math.max(1, hoch * 0.45);
    const wert = Math.max(0, Math.min(10, f < 0.2 ? hoch + 1.2 * Math.sin(f / 0.2 * Math.PI / 2) : tief + (hoch + 1.2 - tief) * Math.exp(-(f - 0.2) * 4.2)));
    const s = pr.saetze && pr.saetze[pr.gesagt];
    if (s && f >= s.bei) { pr.gesagt++; ui.toast('<b>' + (LEUTE[s.wer] ? LEUTE[s.wer].name : '') + '</b><span>' + s.text + '</span>'); }
    pr.uiT -= dt;
    if (pr.uiT <= 0) { pr.uiT = 0.2; pr.verlauf.push(wert); ui.mut({ titel: pr.titel, wert, verlauf: pr.verlauf, hinweis: pr.hinweis, rest: Math.ceil((pr.dauer - pr.t) / mutTempo) }); }
    const weg = Math.hypot(pr.mitte.x - p.x, pr.mitte.z - p.z) > pr.r;
    if (weg || f >= 1) {
      probe = null; ui.mut(null); input.setEnabled(false); steuerung.frei = false;
      pr.ok({ geblieben: !weg, sek: Math.round(pr.t), wert: Math.round(wert) });
    }
  }
  function logMut(id, titel, vorher, nachher, r, notiz) {
    S.mutLog = (S.mutLog || []).filter((x) => !(x.id === id && x.kap === 6));
    S.mutLog.push({ id, kap: 6, titel, vorher, nachher, geblieben: !!r.geblieben, notiz: notiz || (r.geblieben ? 'geblieben' : 'nach {s} s gegangen – zählt trotzdem'.replace('{s}', r.sek)) });
    if (LEITER.some((l) => l.id === id)) logLeiter(id, r.geblieben ? 'ok' : 'halb');
    sichern();
  }
  function logLeiter(id, status) {
    S.leiterStatus = S.leiterStatus || {};
    if (S.leiterStatus[id] !== 'ok') S.leiterStatus[id] = status;
    sichern();
  }
  function leiterJournal() {
    if (!S.leiter) return null;
    return { stufen: S.leiter.map((id) => { const l = LEITER.find((x) => x.id === id) || { t: id }; const st = (S.leiterStatus || {})[id]; return { t: l.t, status: st || '', notiz: st === 'ok' ? 'geschafft' : st === 'halb' ? 'probiert' : '' }; }) };
  }
  // ---------- Bilanz ----------
  function bilanz() {
    sicherFreund();
    const faeden = (id) => (FAEDEN[id] ? FAEDEN[id].slice(0, (S.faeden || {})[id] || 0).map((f) => f.titel).join(' · ') : '');
    const gruende = (id) => Object.entries((S.freundGrund || {})[id] || {}).map(([g, n]) => n + '× ' + (GRUENDE[g] || g)).join(' · ');
    const leute = Object.entries(S.herz).filter(([id]) => LEUTE[id]).map(([id, h]) => {
      const c = CHARAKTER[id], p = c ? (S.freund[id] || 0) : null;
      return { id, name: LEUTE[id].name, farbe: LEUTE[id].farbe, herz: h, punkte: p, stufe: c ? stufe(p) : '', typ: c ? c.typ : '', hobby: c ? c.hobby : '', mag: c && p >= 20 ? c.mag : '',
        gruende: c ? gruende(id) : '', notiz: faeden(id) };
    }).sort((a, b) => (b.punkte ?? -1) - (a.punkte ?? -1) || b.herz - a.herz);
    const beste = besteFreunde().slice(0, 3);
    return {
      name: S.name, leute,
      freunde: { beste: beste.map((id) => ({ name: LEUTE[id].name, farbe: LEUTE[id].farbe, punkte: S.freund[id], stufe: stufe(S.freund[id]), typ: CHARAKTER[id].typ })), profil: profil(S.freund),
        unbekannt: GLEICHALTRIGE.filter((id) => S.herz[id] == null).length },
      staerken: Object.entries(S.staerken).map(([k, n]) => ({ ...STAERKEN[k], n })),
      entdeckt: S.entdeckt.length, gesamt: GEHEIMNISSE.length,
    };
  }
  // Durchsagen von Mme Weber, ab und zu beim Herumlaufen (nicht im Test, nicht im Gespräch)
  if (!new URLSearchParams(location.search).has('test')) {
    let durchsage = 0;
    setInterval(() => {
      if (!S || imGespraech || ui.ruhig || !steuerung.frei || document.hidden || Math.random() < 0.5) return;
      const pool = DURCHSAGEN.concat((S.merke && (S.merke.kabel || []).length < 5) ? ['Herr Mesenberg sucht sein Ladekabel. Schon wieder. Finderlohn: Dankbarkeit.'] : []);
      durchsage += 1 + Math.floor(Math.random() * 3);
      ui.toastLeise('<b>📢 Durchsage</b><span>' + pool[durchsage % pool.length] + '</span>'); audio.play('chime');
    }, 140000);
  }
  ui.onEinstellungen = (e) => {
    try { audio.setVolume(e.laut); audio.setMusicVolume(e.musik); } catch (x) { /* Ton noch nicht bereit */ }
    try { const b = audio.buses; if (b) { b.sfx.gain.value = e.effekte != null ? e.effekte : 0.9; b.amb.gain.value = e.umgebung != null ? e.umgebung : 0.8; } } catch (x) { /* noch kein Ton */ }
    try { speech.set('rate', 0.95 * (e.tempo || 1)); } catch (x) { /* keine Stimme */ }
    try { if (S && statisten.length) sitSichtbarkeit(); } catch (x) { /* Welt noch nicht fertig */ }   // Schalter „Schwierige Situationen“ wirkt sofort
    try { if (e.grafik && e.grafik !== 'auto') rr.setQuality(e.grafik); else if (e.grafik === 'auto' && rr.qualityName) rr.setQuality(rr.qualityName, { enableAuto: true }); } catch (x) { /* alt */ }
  };
  // Lautstärken erst setzen, wenn der Ton bereit ist (nach der ersten Berührung)
  document.addEventListener('pointerdown', () => setTimeout(() => { ui.onEinstellungen(ui.einstellungen()); try { raumHall(raumAlt == null ? null : raumAlt); } catch (e) { /* noch nicht bereit */ } }, 300), { once: true });
  document.addEventListener('keydown', () => setTimeout(() => ui.onEinstellungen(ui.einstellungen()), 300), { once: true });
  ui.wendeEinst();
  ui.ohneName = (t) => (S && S.name && S.name.length > 1 ? t.split(S.name).join('{name}') : t);
  ui.onJournal = () => {
    if (!S || imGespraech) return;
    const b = bilanz();
    ui.journal({ muster: muster(S.merke), name: S.name, stundenplan: S.stundenplan, module: { deutsch: fachStand('deutsch').modul, mathe: fachStand('mathe').modul, francais: fachStand('francais').modul }, regeln: S.klassenregeln || [], leute: b.leute, freunde: b.freunde, staerken: b.staerken, geheimnisse: GEHEIMNISSE.filter((g) => S.entdeckt.includes(g.id)), gesamt: GEHEIMNISSE.length, lernkarten: S.lernkarten || [], heft: S.skillsHeft || [], erinnerungen: S.erinnerungen || [], stamm: STAMM.map((q) => ({ name: q.name, farbe: q.farbe, ort: stammPlan(q, uhrJetzt).ort || q.ort || '', text: q.steckbrief || '', kennt: !!S.merke['stk_' + q.id], besuche: Object.keys(S.merke).filter((k) => k.startsWith('stb_' + q.id + '_')).length })), leiter: leiterJournal(), zaehler: zaehler(), pass: ABZEICHEN.map((x) => ({ sy: x.sy, t: x.t, hinweis: x.hinweis, hat: (S.pass || []).includes(x.id) })) });
  };
  // Running Gags als Zähler im Journal (werden nie kleiner)
  function zaehler() {
    const z = [];
    if (S.benSchuld) z.push({ t: 'Ben hat sich geliehen', w: S.benSchuld + ' €' });
    if (S.benZurueck) z.push({ t: 'Ben hat zurückgezahlt', w: S.benZurueck + ' €' });
    if (S.jetonsGesamt) z.push({ t: 'Jetons (jetzt / verdient)', w: (S.jetons || 0) + ' / ' + S.jetonsGesamt });
    if (S.merke.situationen) { z.push({ t: 'Schwierige Situationen erlebt', w: String(S.merke.situationen) }); z.push(...sitRueckblick(S.merke)); }
    if (S.merke.sit_laden === 'geklaut' && !S.merke.zurueckgebracht) z.push({ t: 'In der Jacke (nicht bezahlt)', w: 'Gummibärchen' });
    if (S.merke.automat) z.push({ t: 'Münzen im Automaten', w: String(S.merke.automat) });
    if (S.merke.korbRekord || S.merke.freiwurf) z.push({ t: 'Freiwurf-Rekord', w: Math.max(S.merke.korbRekord || 0, S.merke.freiwurf || 0) + ' von 5' });
    if (S.merke.skateRekord) z.push({ t: 'Skate-Rekord (Punkte)', w: String(S.merke.skateRekord) });
    if (S.merke.ttRekord) z.push({ t: 'Tischtennis: längster Ballwechsel', w: String(S.merke.ttRekord) });
    if (S.merke.ttSiege) z.push({ t: 'Tischtennis: gewonnen', w: String(S.merke.ttSiege) });
    { const hs2 = Object.values(S.handschlag || {}).filter((h) => h && h.gelernt).length; if (hs2) z.push({ t: 'Handschläge gelernt', w: String(hs2) }); }
    if (S.merke.geholfen) z.push({ t: 'Einfach geholfen', w: S.merke.geholfen + '×' });
    return z;
  }
  // Handy (📱 / N): alle Nachrichten aus Gruppen und von Leuten, die du getroffen hast – sie bleiben, bis das Jahr vorbei ist
  ui.onMission = () => { if (!S || imGespraech || km.imSzene()) return; km.fenster(); };
  ui.onHandy = async () => {
    if (!S || imGespraech || probe) return;
    const log = S.merke.handyLog || [];
    const liste = log.length ? [] : [{ system: true, text: 'Noch keine Nachrichten. Ist auch mal schön.' }];
    let tagVorher = null;
    for (const [von, t, tag, ich] of log) { if (tag && tag !== tagVorher) { liste.push({ system: true, text: tag }); tagVorher = tag; } liste.push({ wer: ich ? 'Du → ' + von : von, text: t, ich: !!ich }); }
    S.merke.handyNeu = 0; ui.handyNeu && ui.handyNeu(0); sichern();
    const offen = risikoAn() ? sitAntwortenOffen(S.merke).slice(0, 3) : [];   // höchstens drei auf einmal, damit der Verlauf sichtbar bleibt
    const r = await ui.handy(liste, { titel: '📱 Nachrichten', sofort: true, antworten: offen.map((x) => ({ an: x.an, text: x.text })) });
    const A = r && r.antwort != null ? offen[r.antwort] : null;
    if (!A) return;
    // Geschrieben: zählt wie im Gespräch. Die Antwort kommt etwas später.
    S.merke['antwort_' + A.id] = true; for (const k of A.setzt || []) S.merke[k] = true;
    S.merke.handyLog = (S.merke.handyLog || []).concat([[A.an, A.text, tagLabel(), true]]).slice(-40);
    (S.merke.nachrichten = S.merke.nachrichten || []).push([A.an, A.antwort]);
    ui.toast('<b>✉️ Gesendet</b><span>an ' + A.an + '</span>'); sichern(); sitSichtbarkeit();
    setTimeout(() => { if (S) nachrichtenRein(); }, 14000);
  };
  ui.onRaus = () => {
    if (!S || (imGespraech && !probe && !sitLaeuft)) return;
    if (sitLaeuft) { ui.dialogVerstecken(true); ui.kurzRaus().then(() => ui.dialogVerstecken(false)); return; }   // auch mitten in einer schwierigen Situation
    ui.kurzRaus();
  };
  // Pausenmenü: aktuelles Ziel und „Ich stecke fest“ (zurück an den Anfang des Abschnitts, nichts geht verloren)
  ui.zielJetzt = () => { const st = S && SCHRITTE[S.schritt]; return st && !S.fertig ? { titel: st.titel, ziel: st.ziel } : null; };
  ui.onKarte = () => {
    if (!S || imGespraech || !laeuft) return;
    const st = SCHRITTE[S.schritt], p = steuerung.pos;
    // Nur das Erdgeschoss-Gelände: Räume ohne „Stockwerk“-Angabe; doppelte Namen zusammen lassen
    const MARKE = { bus: '🚌 Bus', hof: 'Schulhof', skateEcke: '🛹 Skate-Ecke', korbfeld: '🏀 Korb', tischtennis: '🏓 Tischtennis', sportplatz: '🏃 Sportplatz', innenhof: 'Innenhof', fahrrad: '🚲 Fahrräder', bank: 'Bank', lichtung: '🌲 Lichtung', epicerie: '🛒 Épicerie', spielplatz: '🛝 Spielplatz', rueMoulin: 'Rue du Moulin', arretMoulin: '🚏 Bushäuschen' };
    // Stammgäste: mit 💬, solange diese Woche noch nicht besucht, bekannte mit Namen
    const kapK = (st && st.kap) || 1;
    const stammMarken = STAMM.map((q) => { const neu = !S.merke['stb_' + q.id + '_' + (Object.keys(q.besuch).map(Number).filter((k) => k <= kapK).sort((a, b) => b - a)[0])]; const wo = stammPlan(q, uhrJetzt).steht; return { x: wo[0], z: wo[1], t: (neu ? '💬 ' : '') + (S.merke['stk_' + q.id] ? q.name.split(' ')[0] : '?') }; });
    stammMarken.push({ x: hund.pos.x, z: hund.pos.z, t: '🐕' + (S.merke.hundFreund ? ' Bonbon' : '') });
    // Freizeit-Orte im Dorf (Auftrag 20.11.: größer, spaßiger) – fest, damit man sie findet
    for (const [x, z, t] of [[92, 77.6, '🔥 Skatepark'], [19, 119, '🎧 Jugendhaus'], [60, 119, '🧺 Markt'], [-55, 105, '🦆 Park am Weiher'], [96, 119, '🚧 Baustelle'], [-8.4, 54.6, '📌 Hilfe gesucht']]) stammMarken.push({ x, z, t });
    // Jahreszeiten-Orte: nur wenn gerade da
    if (eisbahn.visible) { stammMarken.push({ x: 48.7, z: 119.4, t: '⛸️ Eisbahn' }); if (!schneemann.fertig) stammMarken.push({ x: 12.4, z: 20.6, t: '⛄ Schneemann' }); }
    if (laubAn) stammMarken.push({ x: -14.5, z: 5.4, t: '🍂 Laubhaufen' });
    if (fruehlingAn) stammMarken.push({ x: -2, z: 14.6, t: '💦 Pfützen' });
    if (sommerAn) stammMarken.push({ x: 48, z: 117.2, t: '🍦 Eiswagen' });
    { const j = S.merke.jagd; if (j && !j.fertig && j.tipp && JAGD[j.i]) stammMarken.push({ x: JAGD[j.i].x, z: JAGD[j.i].z, t: '🗺️ Zettel' }); }
    if (botengang.aktiv()) { const l = botengang.lauf, z = l.phase === 'holen' ? l.b.von : l.b.nach; stammMarken.push({ x: z.x, z: z.z, t: (l.phase === 'holen' ? '📦 ' : l.b.ding.split(' ')[0] + ' ') + z.ort }); }
    // Situationen, von denen eine Nachricht kam und die noch offen sind: Markierung wie ein Auftrag (ohne zu verraten, was passiert)
    if (risikoAn()) { const sid = (SCHRITTE[S.schritt] || {}).id;
      for (const [id, sz] of Object.entries(SZENEN)) { const o = sz.zone || sz.start; if (o && S.merke['sitTeaser_' + id] && sitOffen(id, kapK, S.merke, sid, uhrJetzt)) stammMarken.push({ x: o.x, z: o.z, t: sz.titel[0] + ' ?' }); } }
    ui.karte({ marken: Object.entries(MARKE).filter(([id]) => welt.orte[id]).map(([id, t]) => ({ x: welt.orte[id].x, z: welt.orte[id].z, t })).concat(stammMarken), raeume: welt.raeume.filter((r) => r.x1 - r.x0 < 120), ich: { x: p.x, z: p.z, yaw: steuerung.yaw }, ziele: zielPunkte().map((z) => ({ x: z.x, z: z.z })), titel: st && !S.fertig ? st.titel : 'Freie Zeit' });
  };
  ui.onWenigBewegung = (v) => { steuerung.wenigBewegung = !!v; }; ui.onWenigBewegung(ui.wenigBewegung);
  ui.bodyscanFrei = () => !!(S && S.merke && S.merke.bodyscanGemacht);
  ui.onFest = () => {
    if (!S || imGespraech) return;
    const st = SCHRITTE[S.schritt]; const ort = st && st.start && st.start.teleport ? welt.orte[st.start.teleport] : welt.orte.eingangHof;
    if (steuerung.brett) return;
    if (ort) steuerung.teleport(ort.x, ort.z, ort.yaw);
    ui.toast('<b>↺ Zurückgesetzt</b><span>Du stehst wieder am Anfang dieses Abschnitts. Nichts ist verloren.</span>');
  };
  // Speichern, wenn das Fenster weggeklickt oder geschlossen wird (Tablets schließen Tabs gern ohne Vorwarnung)
  document.addEventListener('visibilitychange', () => { if (document.hidden && S) { try { sichern(); } catch (e) { /* egal */ } } });
  window.addEventListener('pagehide', () => { if (S) { try { sichern(); } catch (e) { /* egal */ } } });
  // Grafik verloren (Tablet wechselt App): freundlich melden statt schwarzer Fläche
  rr.renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); try { sichern(); } catch (x) { /* egal */ } ui.toast('<b>Grafik kurz weg</b><span>Dein Spielstand ist gesichert. Bitte die Seite neu laden.</span>'); });

  // ---------- Nähe: wen kann man ansprechen? ----------
  let naechste = null;
  function wenNah() {
    let best = null, bd = Infinity;
    const p = steuerung.pos;
    for (const x of Object.values(leute)) {
      if (!x.f.group.visible) continue;
      const d = Math.hypot(x.pos.x - p.x, x.pos.z - p.z);
      if (d < (x.def.reich || 2.2) && d < bd) { bd = d; best = x; }
    }
    return best;
  }
  ui.onAktion = () => { if (!imGespraech && !gesperrt() && laeuft) { if (naechste) rede(naechste.id); else if (iaNah) aktion(iaNah); } };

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
      else if (art === 'rascheln') [0, 0.07, 0.15, 0.26].forEach((t, i) => rausch(t, 0.14 + i * 0.03, 0.14 - i * 0.025));   // Laub
    } catch (e) { /* kein Ton – egal */ }
  }
  // ---------- Unterricht (lektionen.js, aus tools/sprachen): eine Lektion als Spiel ----------
  // Lehrperson erklärt kurz → Tafelkarte mit Regel → Rollenspiel mit der Klasse (richtig: Freundschaft wächst; falsch: freundlich
  // korrigiert, nochmal) → Übungsblatt mit wechselnden Aufgaben → Lernkarte ins Journal. Später fragen Freunde „Weißt du noch?“.
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const LOB = ['Okay, verstanden.', 'Passt.', 'Alles klar.', 'Ah, okay.', 'Gut. Weiter.'];
  const FACHNAME = { deutsch: 'Deutsch', francais: 'Français', mathe: 'Mathe' };
  const alleLektionen = () => Object.values(LEKTIONEN).flat().flatMap((m) => m.lektionen.map((l) => ({ ...l, modulNr: m.nr, modulTitel: m.titel })));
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
            if (i === r.richtig) { if (!versuch) gleich++; await spiele([[r.wer, LOB[(gleich + versuch) % LOB.length]]]); freund(r.wer, 2, 'lernen'); break; }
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
          const st = SCHRITTE[S.schritt];
          const r = await ui.arbeitsblatt({ blatt: { id, modul: FACHNAME[fach] + ' · Modul ' + nr, titel: l.titel, untertitel: m.titel, erkl: { idee: l.ziel, schritte: l.merke ? l.merke.punkte : [], beispiel: l.karte }, info: [], aufgaben: a.slice(0, 8) }, name: S.name, datum: st ? st.tag : '', neu: true });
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
    if (best && best.richtig === best.gesamt) staerke('dranbleiben');
    sichern();
    ui.toast('<b>Lernkarte: ' + esc(l.titel) + '</b><span>' + esc(l.karte) + '</span>', 'ly-t-ent');
    S.merke.lernen = (S.merke.lernen || 0) + 1;
    jetons(alt.mal ? JETON.lektion : JETON.lektionNeu, 'Lektion geschafft');
  }
  // Fachstunde in der Geschichte (Rückmeldung der Schüler 24.11.: „wechselnde Lehrpersonen, Fach + Modul spielerisch“):
  // die nächste Lektion im eigenen Modul (Wahl beim Start). Gibt es im Spiel für das Modul keine Lektion, ein Modul-Blatt
  // mit Erklärung (Mathe; Deutsch ab Modul 4) oder – Französisch ab Modul 4 – eine Wiederholung, ehrlich angesagt.
  async function fachStunde(fach) {
    const fs = fachStand(fach), lp = FACHLEHRER[fach], mods = LEKTIONEN[fach] || [];
    const m = mods.find((x) => x.nr === fs.modul);
    if (m) { const l = m.lektionen.find((x) => !(S.lektionen || {})[x.id]) || m.lektionen[0]; await unterricht(fach, m.nr, l.id); return; }
    const F = FAECHER[fach];
    if (F) {
      const mod = F.module.find((x) => x.nr === fs.modul) || F.module[0], b0 = mod.blaetter.find((x) => !fs.stand[x.id]) || mod.blaetter[0];
      await spiele([[lp, F.name + ', Modul ' + mod.nr + ': „' + mod.titel + '“. Heute: ' + b0.titel + '.']]);
      ui.dialogZu();
      const b = F.blatt(mod.nr, b0.id, Date.now()); if (!b) return;
      const st = SCHRITTE[S.schritt];
      const r = await ui.arbeitsblatt({ blatt: b, name: S.name, datum: st ? st.tag : '' });
      const alt = fs.stand[b0.id] || { richtig: 0, gesamt: r.gesamt, mal: 0 };
      fs.stand[b0.id] = { richtig: Math.max(alt.richtig, r.richtig), gesamt: r.gesamt, mal: (alt.mal || 0) + 1 };
      if (r.richtig === r.gesamt) staerke('dranbleiben');
      S.merke.lernen = (S.merke.lernen || 0) + 1; sichern();
      jetons(r.richtig === r.gesamt ? JETON.runde : JETON.blatt, r.richtig === r.gesamt ? 'Alles richtig' : 'Geübt');
      await spiele([[lp, r.richtig === r.gesamt ? 'Alles richtig. Notiert.' : r.richtig + ' von ' + r.gesamt + '. Der Rest kommt mit Üben.']]);
      return;
    }
    const w = mods[0];
    if (w) { await spiele([[lp, 'Heute Wiederholung für alle. Auch für die, die schon weiter sind.']]); await unterricht(fach, w.nr, w.lektionen[0].id); }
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
        const st = SCHRITTE[S.schritt]; if (st && !S.fertig) ui.auftrag({ kapitel: kapName(st.kap), titel: st.titel, ziel: st.ziel });
        ok();
      };
    });
  }
  // „Weißt du noch?“ – Freunde fragen Gelerntes ab (verteilte Wiederholung, höchstens einmal je Person und Abschnitt)
  async function weisstDuNoch(id) {
    const gelernt = Object.keys(S.lektionen || {}); if (!gelernt.length) return false;
    const l = alleLektionen().find((x) => x.id === gelernt[Math.floor(Math.random() * gelernt.length)]); if (!l) return false;
    const eigene = l.rolle.filter((r) => r.wer === id), wahl = l.uebung.filter((u) => u.length === 3);
    let frage = null;
    if (eigene.length) { const r = eigene[0]; frage = { t: r.sagt, o: r.optionen, i: r.richtig, k: r.korrektur }; }
    else if (wahl.length) { const u = wahl[Math.floor(Math.random() * wahl.length)]; frage = { t: 'Weißt du noch? ' + u[0].replace('◻', '…'), o: u[1], i: u[1].indexOf(u[2]), k: 'Richtig wäre: ' + u[2] + '.' }; }
    if (!frage) return false;
    await spiele([[id, 'Hey, „' + l.titel + '“ – weißt du das noch?']]);
    const i = await ui.waehle(frage.o.map((o) => ersetze(o)), LEUTE[id].name + ': ' + ersetze(frage.t));
    if (i === frage.i) { await spiele([[id, 'Gewusst! Respekt.']]); S.merke.gewusst = (S.merke.gewusst || 0) + 1; }
    else await spiele([[id, frage.k]]);
    sichern(); return true;
  }
  // Fächer am eigenen Platz: Mathe (mathe.js) und Deutsch (deutsch.js), je Modul Blätter mit Erklärung und neuen Aufgaben
  const FAECHER = { mathe: { name: 'Mathe', module: MATHE, blatt: matheBlatt }, deutsch: { name: 'Deutsch', module: DEUTSCH, blatt: deutschBlatt } };
  const fachStand = (id) => { if (id === 'mathe') return (S.mathe = S.mathe || { modul: 1, stand: {} }); S.fach = S.fach || {}; return (S.fach[id] = S.fach[id] || { modul: 1, stand: {} }); };
  async function blattWahl() {
    S.blaetter = S.blaetter || {};
    const w = await ui.blattWahl({ blaetter: BLAETTER, stand: S.blaetter, lehrer: paket && paket.eigen ? { titel: paket.titel } : null,
      faecher: Object.entries(FAECHER).map(([id, f]) => ({ id, name: f.name, module: f.module, modul: fachStand(id).modul, stand: fachStand(id).stand, lektionen: LEKTIONEN[id] || [], lstand: S.lektionen || {} })), fach: S.letztesFach || 'mathe' });
    if (w.startsWith('lektion:')) { const [, fid, nr, id] = w.split(':'); fachStand(fid).modul = +nr; S.letztesFach = fid; await unterricht(fid, +nr, id); return; }
    if (w === 'nix') return;
    const fid = w.split(':')[0];
    if (FAECHER[fid]) {   // Modul-Blatt: Erklärung, immer neue Aufgaben
      const [, nr, id] = w.split(':'), fs = fachStand(fid); fs.modul = +nr; S.letztesFach = fid;
      for (let runde = 0; runde < 20; runde++) {
        const b = FAECHER[fid].blatt(+nr, id, Date.now() + runde * 977); if (!b) return;
        const st = SCHRITTE[S.schritt];
        const r = await ui.arbeitsblatt({ blatt: b, name: S.name, datum: st ? st.tag : '', neu: true });
        const alt = fs.stand[id] || { richtig: 0, gesamt: r.gesamt, mal: 0 };
        fs.stand[id] = { richtig: Math.max(alt.richtig, r.richtig), gesamt: r.gesamt, mal: (alt.mal || 0) + 1 };
        if (r.richtig === r.gesamt) staerke('dranbleiben');
        sichern();
        S.merke.lernen = (S.merke.lernen || 0) + 1;
        jetons(r.richtig === r.gesamt ? JETON.runde : JETON.blatt, r.richtig === r.gesamt ? 'Alles richtig' : 'Geübt');
        if (!r.neu) break;
      }
      return;
    }
    if (w === 'lehrer') { await TUN.lernmoment(); return; }
    const b = BLAETTER.find((x) => x.id === w); if (!b) return;
    const st = SCHRITTE[S.schritt];
    const r = await ui.arbeitsblatt({ blatt: b, name: S.name, datum: st ? st.tag : '' });
    const alt = S.blaetter[b.id];
    if (!alt || r.richtig > alt.richtig) S.blaetter[b.id] = r;
    if (r.richtig === r.gesamt) staerke('dranbleiben');
    sichern();
    S.merke.lernen = (S.merke.lernen || 0) + 1;
    jetons(r.richtig === r.gesamt ? JETON.blattAlles : JETON.blatt, r.richtig === r.gesamt ? 'Blatt alles richtig' : 'Blatt geübt');
  }
  // ---------- Skateboard fahren (Skate-Ecke): 60 Sekunden, Punkte für Ollies und Sprünge über Rail, Box, Bank ----------
  let skateTick = null;
  // ---------- Basketball direkt am Korb im Hof (korb3d.js) – ersetzt das flache Freiwurf-Fenster ----------
  const korbSpiel = createKorbSpiel({ scene, camera, steuerung, input, root, ton: (a) => ton(a), gegnerFigur: (name) => (name === 'Ben' && LEUTE.ben ? person('ben') : null) });
  // ---------- Handschläge (handschlag.js): mit Freundinnen und Freunden ab „Kumpel“ ----------
  const hs = createHandschlag({ steuerung, camera, root, audio, rr, ton: (a) => ton(a), vib });
  // Tischtennis in 3D an der Platte (tt3d.js); das Gegenüber wird als eigene Figur geladen
  const ttFiguren = {};
  const tt3d = createTischtennis({ scene, camera, steuerung, root, audio, rr, vib,
    holeGegner: async (id) => { const k = LEUTE[id] ? id : 'ben'; if (!ttFiguren[k]) { ttFiguren[k] = await ladePerson(veil, { ...LEUTE[k] }); ttFiguren[k].group.add(fussSchatten()); } return ttFiguren[k]; } });
  // Volleyball in der Hall des sports: Ballwechsel mit der besten Freundin / dem besten Freund (dieselben Spielfiguren wie beim Tischtennis)
  const holeSpielFigur = async (id) => { const k = LEUTE[id] ? id : 'ben'; if (!ttFiguren[k]) { ttFiguren[k] = await ladePerson(veil, { ...LEUTE[k] }); ttFiguren[k].group.add(fussSchatten()); } return ttFiguren[k]; };
  const volley = createVolleyball({ scene, steuerung, input, ui, ton: (a) => (a === 'klack' ? geraeusch('baggern') : ton(a)), vib, holeFigur: holeSpielFigur });
  // Elfmeterschießen auf dem Stade: fünf Schüsse, die beste Freundin / der beste Freund steht im Tor
  const elfmeter = createElfmeter({ scene, steuerung, input, ui, ton: (a) => (a === 'klack' ? geraeusch('ballschuss') : ton(a)), vib, holeFigur: holeSpielFigur,
    versteckeBall: (weg) => { const b = scene.getObjectByName('fussball'); if (b) b.visible = !weg; }, onSchuss: () => geste('Elfmeter', 1100), onTor: () => geste('Jubeln', 2700) });
  const hsKannMit = (x) => !!(x && HANDSCHLAEGE[x.id] && S && ((S.freund && S.freund[x.id] >= 20) || (S.herz[x.id] || 0) >= 3) && x.f.armOk && x.haltung !== 'sitzt');
  const sag = (wer, text) => ui.sprich({ ...sprecher(wer), text: ersetze(text) });
  ui.onHandschlag = () => { if (hsPartner) handschlagMit(hsPartner); };
  // Kleine Begegnungen (zufall.js): helfen, ehrlich sein, dazusetzen
  // Bildschirm wach halten (Handy/Tablet), solange die Seite sichtbar ist – sonst geht beim Lesen das Licht aus
  let wach = null;
  const wachHalten = () => { try { if (document.visibilityState === 'visible' && navigator.wakeLock && !wach) navigator.wakeLock.request('screen').then((w) => { wach = w; w.addEventListener('release', () => { wach = null; }); }).catch(() => {}); } catch (e) { /* nicht unterstützt */ } };
  document.addEventListener('visibilitychange', wachHalten); document.addEventListener('pointerdown', wachHalten, { once: true });
  const blase = (x, t, ms = 3200) => { sprueche_el.textContent = t; spruchWer = x; spruchBis = performance.now() + ms; spruchNaechst = performance.now() + ms + 2500; sprueche_el.hidden = false; try { audio.play('bubble'); } catch (e) { /* Ton */ } };
  const zufall = createZufall({ scene, steuerung, welt, statisten: () => statisten, blase, sag, waehle: (o) => ui.waehle(o), dialogZu: () => ui.dialogZu(), ton: (a) => ton(a), zustand: () => S, sichern: () => sichern(), toast: (t, a) => ui.toast(t, a) });
  async function handschlagMit(x) {
    if (hs.aktiv || imGespraech || !laeuft || !spieler || !spieler.armOk || ui.ebeneArt() || steuerung.brett || steuerung.sitzt || foto) return;
    const id = x.id, H = HANDSCHLAEGE[id];
    S.handschlag = S.handschlag || {};
    const st = S.handschlag[id] = S.handschlag[id] || {};
    dbgG('HS ' + x.id); imGespraech = true; gegenueber = x; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null); hsPartner = null; ui.hsKnopf && ui.hsKnopf(null);
    const name = LEUTE[id].name;
    try {
      hs.start(spieler, x);
      let folge = st.eigen || H.folge;
      const ueben = async (titel, opt) => { const l = hs.leiste({ titel, laenge: folge.length }); const ok = await hs.mitmachen(folge, l, opt); await new Promise((r) => setTimeout(r, 350)); l.zu(); return ok; };
      const vormachen = async () => { const l = hs.leiste({ titel: 'Schau genau hin: {n}s Handschlag'.replace('{n}', name), laenge: folge.length, modus: 'zeigen' }); await hs.zeigen(folge, l); l.zu(); };
      if (!st.gelernt) {
        await sag(id, H.intro); ui.dialogZu();
        await vormachen();
        let versuch = 0, hilfe = false;
        while (true) {
          versuch++;
          const ok = await ueben(hilfe ? 'Mit Spickzettel: drück die Teile nacheinander (1–9)' : 'Jetzt du! Aus dem Kopf – in der richtigen Reihenfolge (1–9)', { zeit: (hilfe ? 3 : 2.2) * (ui.leicht ? 1.6 : 1), hilfe });
          if (ok) {
            st.gelernt = true; st.mal = 1; await sag(id, H.klappt); ui.dialogZu();
            freund(id, 6, 'handschlag'); ui.toast('<b>🤝 Handschlag mit ' + name + '</b><span>Gelernt! Ab jetzt: ' + (TOUCH ? '🤝' : 'Taste G oder 🤝') + ', wenn ihr euch trefft.</span>', 'ly-t-ent'); break;
          }
          await sag(id, H.daneben);
          const w = await ui.waehle(['Nochmal versuchen', 'Zeig ihn mir nochmal', versuch >= 2 ? 'Mit Spickzettel' : 'Später']);
          ui.dialogZu();
          if (w === 1) await vormachen();
          else if (w === 2) { if (versuch >= 2) hilfe = true; else break; }
        }
      } else {
        const GRUESSE = ['Na? Handschlag?', 'Hey! Du weißt, was jetzt kommt.', 'Da bist du ja. Los.', 'Kannst du ihn noch?'];
        await sag(id, GRUESSE[(st.mal || 0) % GRUESSE.length]);
        const w = await ui.waehle(['Unser Handschlag', 'Einen neuen erfinden', 'Doch nicht']);
        ui.dialogZu();
        if (w === 0) {
          // jedes Mal etwas weniger Zeit – wer ihn oft macht, wird schneller
          const zeit = Math.max(1.05, 1.9 - (st.mal || 0) * 0.08) * (ui.leicht ? 1.7 : 1);
          const ok = await ueben('Euer Handschlag – ohne Hilfe! (1–9)', { zeit });
          if (ok) { st.mal = (st.mal || 0) + 1; const kap = (SCHRITTE[S.schritt] || {}).kap || 1, key = 'hs_' + id + '_' + kap; if (!S.merke[key]) { S.merke[key] = true; freund(id, 3, 'handschlag'); }
            ui.toast('<b>🤝 ' + name + '</b><span>' + (st.mal % 5 === 0 ? st.mal + '-mal geschafft. Ihr seid ein eingespieltes Team.' : H.klappt) + '</span>', 'ly-t-herz'); }
          else { await sag(id, H.daneben); ui.dialogZu(); }
        } else if (w === 1) {
          const l = hs.leiste({ titel: 'Neuer Handschlag: wähle 3 bis 5 Teile (1–9)', laenge: 3, modus: 'bauen' });
          const neu = await l.bauen(); l.zu();
          const satz = neu.includes('ran') ? 'Mit Ranziehen? Okay. Für dich.' : neu.length >= 5 ? 'Fünf Teile?! Das ist ja ein Tanz. Okay, ich lern das.' : neu.includes('pistole') && neu.includes('boom') ? 'Explosion UND Peng? Du übertreibst. Ich lieb es.' : 'Okay. Langsam, ich lern das.';
          await sag(id, satz); ui.dialogZu();
          folge = neu; st.eigen = neu; st.mal = 0;
          await vormachen();
          ui.toast('<b>🤝 Neuer Handschlag</b><span>' + name + ' kennt ihn jetzt. Beim nächsten Mal machst du ihn aus dem Kopf.</span>', 'ly-t-ent');
        }
      }
    } finally {
      ui.dialogZu(); await hs.ende();
      imGespraech = false; gegenueber = null; input.setEnabled(true); steuerung.frei = true; sperreBis = performance.now() + 500; sichern();
    }
  }
  ui.freiwurf2d = ui.freiwurf;
  ui.freiwurf = async (o) => {
    const imG = imGespraech;
    const t = await korbSpiel.spiel(o || {});
    ui.letzteRunde = korbSpiel.letzteRunde;
    if (imG) { input.setEnabled(false); steuerung.frei = false; }
    return t;
  };
  // Eigenes Skateboard: flaches Deck mit hochgezogener Nase und Tail, Griptape, zwei Achsen, vier Rollen. Liegt quer zur
  // Gruppe (die Gruppe ist beim Fahren um 90° gedreht), also längs der Fahrtrichtung.
  function skateboard() {
    const b = new THREE.Group(), mat = (c) => new THREE.MeshLambertMaterial({ color: c });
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
    return b;
  }
  function skaten() {
    if (fahrt) absteigen();
    return new Promise((ok) => {
      let m = null;
      const g = req.geo['skate/skateboard'];
      // Brett längs der Fahrtrichtung, Figur steht seitlich darauf (Gruppe ist um 90° gedreht, steuerung.js) und oben auf dem Brett
      const koerper = spieler && spieler.group.children[0], hoch = koerper ? koerper.position.y : 0;
      if (spieler) { m = skateboard(); spieler.group.add(m); }
      if (koerper) koerper.position.y = hoch + 0.1;
      let punkte = 0, rest = 90, fertig = false, draussen = 0, aussen = 0, combo = 0, letzteLandung = -9, uhr = 0, stuerze = 0;
      const rekord = (S.merke && S.merke.skateRekord) || 0;
      const ZIELE = [[10, 'Bronze'], [25, 'Silber'], [45, 'Gold']];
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
        if (spieler) { spieler.group.rotation.set(0, steuerung.yaw, 0); spieler.lehnen && spieler.lehnen(0); }
        const medaille = ZIELE.filter(([p]) => punkte >= p).pop();
        if (medaille) { S.merke.skateMedaille = Math.max(S.merke.skateMedaille || 0, ZIELE.indexOf(medaille) + 1); }
        ui.skate(null); input.release('jump'); ok(punkte);
      };
      steuerung.brett = { y: 0, vy: 0, ueber: new Set(), start: 0, bereich: [-45.3, -28.3, 3.5, 18.7], mesh: m,
        // Kombo: Tricks kurz nacheinander (innerhalb 1,6 s) zählen mehr – ×2, ×3 …
        onTrick: (name, p) => { combo = uhr - letzteLandung < 1.6 ? Math.min(5, combo + 1) : 1; letzteLandung = uhr; const g = p * combo; punkte += g; ton('pling'); vib(p >= 3 ? 18 : 8);
          ui.skate({ punkte, combo, ziel: zielText(), trick: name + ' +' + g + (combo > 1 ? ' (×' + combo + ')' : '') }); },
        onSturz: (grund) => { combo = 0; stuerze++; ton('klack'); vib([30, 40, 30]); ui.skate({ combo: 0, bal: null, trick: '💥 ' + grund }); },
        onGrind: (dt, bal) => { ui.skate({ bal }); },
        onRaus: () => { draussen = performance.now(); } };
      ui.skate({ rest, punkte, weg: ende, ziel: zielText() + (rekord ? ' · Rekord ' + rekord : '') });
      skateTick = (dt) => {
        rest -= dt; uhr += dt;
        if (steuerung.brett && !steuerung.brett.grind) ui.skate({ bal: null });
        if (rest <= 0 || imGespraech) { ende(); return; }
        if (rest < 59.4 && input.state.action) { ende(); return; }   // E noch einmal = absteigen (nicht das Loslassen vom Start)
        // aus der Skate-Ecke gerollt: zwei Sekunden Zeit zum Umdrehen, dann erst absteigen
        if (performance.now() - draussen < 150) { aussen += dt; if (aussen > 2) { ende(); return; } if (aussen < dt * 1.5) ui.skate({ punkte, trick: '↩ Zurück zur Rampe!' }); } else aussen = 0;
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
    const schale = new THREE.Mesh(new THREE.SphereGeometry(0.152, 16, 9, 0, Math.PI * 2, 0, 1.42), mat(S.helm || '#e85d75')); schale.position.set(0, 0.105, 0.0); h.add(schale);
    const kamm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.27), mat('#ffffff')); kamm.position.set(0, 0.255, -0.005); h.add(kamm);
    const schirm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.06), mat('#2b2b33')); schirm.position.set(0, 0.13, 0.155); schirm.rotation.x = 0.25; h.add(schirm);
    for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.012), mat('#2b2b33')); r.position.set(sx * 0.1, 0.0, 0.03); h.add(r); }
    spieler.group.updateMatrixWorld(true);
    const wq = new THREE.Quaternion(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), gs = new THREE.Vector3();
    spieler.group.getWorldQuaternion(wq); kb.getWorldQuaternion(bq); kb.getWorldScale(bs); spieler.group.getWorldScale(gs);
    h.quaternion.copy(bq.invert().multiply(wq)); h.scale.setScalar(gs.x / (bs.x || 1));
    kb.add(h);
  }
  const drinnen = (x, z) => { const r = welt.raumBei(x, z); return !!(r && !/^bogen/.test(r.id)); };
  function aufsteigen(art) {
    if (fahrt) { const war = fahrt.art; absteigen(); if (art === war || art === 'aus') return; }
    if (art === 'aus') return;
    const p = steuerung.pos;
    if (!laeuft || !S || imGespraech || ui.ebeneArt() || !spieler || steuerung.sitzt || steuerung.brett || skateTick || hs.aktiv || foto || korbSpiel.aktiv()) return;
    if (drinnen(p.x, p.z)) { ui.toast('<b>Drinnen nicht</b><span>Brett und Trottinette gibt’s draußen.</span>'); return; }
    const koerper = spieler.group.children[0];
    helmAuf(true);
    const m = art === 'trotti' ? trottinette() : skateboard();
    spieler.group.add(m);
    fahrt = { art, m, koerper, hoch: koerper.position.y, rotY: koerper.rotation.y, uhr: 0, warn: -9, max: 0, style: 0, brett: null };
    koerper.position.y = fahrt.hoch + (art === 'trotti' ? 0.13 : 0.1);
    if (art === 'trotti') koerper.rotation.y = fahrt.rotY - Math.PI / 2;   // nach vorn schauen, Hände am Lenker
    const trotti = art === 'trotti';
    steuerung.brett = fahrt.brett = { y: 0, vy: 0, ueber: new Set(), start: 0, bereich: [-1e4, 1e4, -1e4, 1e4], mesh: trotti ? null : m,
      vmax: trotti ? 9.5 : 7.4, antrieb: trotti ? 1.5 : 1.05, lenk: trotti ? 2.7 : 2.25, crash: trotti ? 7.2 : 6.0,
      onTrick: (name, pt) => { if (trotti || !fahrt) return; fahrt.style += pt; geraeusch('landung'); ton('pling'); vib(pt >= 3 ? 18 : 8); ui.skate({ punkte: fahrt.style, trick: name + ' +' + pt }); },
      onSturz: (grund) => { ton('klack'); vib([30, 40, 30]); ui.skate({ trick: '💥 ' + grund + (trotti ? '' : ' – wieder drauf!') }); },
      onGrind: (dt, bal) => { ui.skate({ bal }); },
      onKicker: () => { ton('klack'); ui.skate({ trick: '🚀 Air!' }); },
      onRaus: () => {} };
    if (!trotti) ui.onSkateTrick = (t) => { if (steuerung.brett) steuerung.brett.trickWunsch = t; };
    ui.skate({ kopf: trotti ? '🛴 Trottinette' : '🛹 Freie Fahrt', tacho: 0, punkte: trotti ? null : 0, ohneTricks: trotti, weg: () => absteigen(),
      ziel: (trotti ? 'B = Klingel · T = absteigen' : '1–3 = Tricks · R = absteigen') + ' · 🏁 Rennen: Hauptstraße West',
      trick: trotti ? 'Pfeil vor = Gas · zurück = bremsen · Leertaste = Hüpfer' : 'Sprung halten = höher · in der Luft 1/2/3 = Trick' });
    if (!S.merke.helmGesehen) { S.merke.helmGesehen = true; sichern(); ui.toast('<b>🪖 Helm auf</b><span>Klar. Auch für kurze Strecken.</span>'); }
    rennenZeigen(true);
  }
  function absteigen(grund) {
    const f = fahrt; if (!f) return; fahrt = null;
    if (steuerung.brett === f.brett) { steuerung.brett = null; steuerung.tempo = 0; steuerung.pos.y = 0; input.release('jump'); ui.skate(null); ui.onSkateTrick = null; }
    if (f.m && f.m.parent) f.m.parent.remove(f.m);
    f.koerper.position.y = f.hoch; f.koerper.rotation.y = f.rotY;
    helmAuf(false);
    if (spieler) { spieler.group.rotation.set(0, steuerung.yaw, 0); if (spieler.lehnen) spieler.lehnen(0); }
    rennen = null; rennenZeigen(false);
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
  // ---------- Zeitrennen durchs Dorf: Hauptstraße nach Osten, Gasse hinunter, Rue du Moulin nach Westen ----------
  const RENNEN = [[-30, 48], [0, 48], [24, 48], [32, 60], [32, 76], [46, 87], [20, 87], [-6, 87], [-24, 87]];
  let rennen = null; const ringe = [];
  { const geo = new THREE.TorusGeometry(2.4, 0.12, 8, 32);
    RENNEN.forEach(([x, z], i) => {
      const n = RENNEN[Math.min(i + 1, RENNEN.length - 1)], v = RENNEN[Math.max(0, i - 1)], dx = n[0] - v[0], dz = n[1] - v[1];
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i === 0 ? '#7CFC9A' : i === RENNEN.length - 1 ? '#ffd166' : '#5ec8ff', transparent: true, opacity: 0.85, toneMapped: false }));
      m.position.set(x, 2.3, z); m.rotation.y = Math.atan2(dx, dz); m.visible = false; m.name = 'rennring'; scene.add(m); ringe.push(m);
    }); }
  function rennenZeigen(an) { ringe.forEach((r, i) => { r.visible = an && (rennen ? i >= rennen.n && i <= rennen.n + 2 : i === 0); if (r.visible) r.material.opacity = rennen && i === rennen.n ? 0.95 : 0.45; }); }
  function rennenTick(dt) {
    const p = steuerung.pos, art = fahrt.art, key = 'renn_' + art;
    if (!rennen) {
      if (!botengang.aktiv() && Math.hypot(p.x - RENNEN[0][0], p.z - RENNEN[0][1]) < 2.8 && steuerung.tempo > 1) {
        rennen = { n: 1, t: 0 }; ton('melodie2'); rennenZeigen(true);
        ui.skate({ trick: '🏁 Los! ' + (RENNEN.length - 1) + ' Ringe' + (S.merke[key] ? ' · Rekord ' + S.merke[key].toFixed(1) + ' s' : '') });
      }
      ringe.forEach((r) => { if (r.visible) r.rotation.z += dt * 0.6; });
      return;
    }
    rennen.t += dt;
    ui.skate({ ziel: '🏁 ' + rennen.t.toFixed(1) + ' s · Ring ' + rennen.n + '/' + (RENNEN.length - 1) });
    const [zx, zz] = RENNEN[rennen.n];
    if (Math.hypot(p.x - zx, p.z - zz) < 2.8) {
      rennen.n++; ton('pling'); vib(10);
      if (rennen.n >= RENNEN.length) {
        const t = rennen.t, alt = S.merke[key], neu = !alt || t < alt;
        if (neu) S.merke[key] = t; sichern();
        ui.skate({ trick: '🏆 Ziel! ' + t.toFixed(1) + ' s' + (neu ? ' – neuer Rekord!' : ' · Rekord ' + alt.toFixed(1) + ' s'), ziel: 'Zum Start: Hauptstraße West' });
        if (neu) ton('melodie2');
        rennen = null;
      }
      rennenZeigen(true);
    }
    if (rennen && rennen.t > 120) { rennen = null; rennenZeigen(true); ui.skate({ trick: 'Rennen abgebrochen' }); }
  }
  // Kicker (Holzrampen): in der Skate-Ecke und am Rand des Hofs; der Absprung steckt in steuerung.js (brettUpdate)
  steuerung.kicker = [];
  { const holz = new THREE.MeshLambertMaterial({ color: '#c89f74' }), metall = new THREE.MeshLambertMaterial({ color: '#7d8590' });
    for (const [x, z, dx, dz] of [[-33.2, 6.2, -1, 0], [-41.2, 17.2, 1, 0], [-29.6, 15.6, 0, -1], [84.5, 79.6, 1, 0], [100.5, 76.0, -1, 0]]) {   // Skate-Ecke, Skatepark Junglinster
      const L = 1.6, W = 1.3, a = 0.24, k = new THREE.Group();
      const brett = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, L), holz); brett.rotation.x = -a; brett.position.set(0, Math.sin(a) * L / 2 + 0.03, 0); k.add(brett);
      const stuetze = new THREE.Mesh(new THREE.BoxGeometry(W, Math.sin(a) * L, 0.08), metall); stuetze.position.set(0, Math.sin(a) * L / 2, L / 2 - 0.04); k.add(stuetze);
      for (const sx of [-1, 1]) { const seite = new THREE.Mesh(new THREE.BoxGeometry(0.04, Math.sin(a) * L * 0.9, L * 0.9), metall); seite.position.set(sx * W / 2, Math.sin(a) * L * 0.22, 0.08); seite.scale.y = 0.5; k.add(seite); }
      k.position.set(x, 0.1, z); k.rotation.y = Math.atan2(dx, dz); k.name = 'kicker'; scene.add(k);
      // Absprung-Zone: das untere Drittel des Bretts (dann fliegt man über den Rest)
      const cx = x - dx * L * 0.25, cz = z - dz * L * 0.25, hx = Math.abs(dx) > 0.5 ? 0.6 : W / 2, hz = Math.abs(dz) > 0.5 ? 0.6 : W / 2;   // tief genug, auch bei wenig Bildern pro Sekunde
      steuerung.kicker.push({ x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, dx, dz });
    } }
  function fahrtTick(dt) {
    const f = fahrt; if (!f) return;
    if (steuerung.brett !== f.brett) { absteigen('weg'); return; }   // ein anderes Spiel hat übernommen
    f.uhr += dt;
    const p = steuerung.pos;
    if (imGespraech || !laeuft || ui.ebeneArt() || hs.aktiv || foto || skateTick) { absteigen('weg'); return; }
    if (drinnen(p.x, p.z)) { absteigen('drinnen'); return; }
    const kmh = Math.round(steuerung.tempo * 3.6); if (kmh > f.max) f.max = kmh;
    // Leute vor einem: automatisch bremsen
    if (steuerung.tempo > 2.4) {
      const vx = Math.sin(steuerung.yaw), vz = Math.cos(steuerung.yaw);
      const vor = (q) => { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); return d < 3.4 && d > 0.05 && (dx * vx + dz * vz) / d > 0.55; };
      let da = false;
      for (const x of statisten) if (!da && x.f.group.visible && vor(x.f.group.position)) da = true;
      if (!da) for (const x of Object.values(leute)) if (!da && x.f.group.visible && vor(x.pos)) da = true;
      if (da) { steuerung.tempo = Math.max(1.4, steuerung.tempo - dt * 16); if (f.uhr - f.warn > 6) { f.warn = f.uhr; ui.skate({ trick: '⚠️ Achtung, Leute! Langsam.' }); } }
    }
    ui.skate({ tacho: kmh });
    rennenTick(dt);
  }
  // ---------- Leben im Dorf: Autos auf der Hauptstraße (Tempo 30, halten vor Menschen) ----------
  const verkehr = createVerkehr({ scene, geo: req.geo, stelle, material, steuerung,
    personen: () => { const l = []; for (const x of statisten) if (x.f.group.visible) l.push(x.f.group.position); for (const x of Object.values(leute)) if (x.f.group.visible) l.push(x.pos); return l; } });
  // ---------- Jugendliche auf Trottinette und Brett (Leben im Dorf): Rue du Moulin und Skatepark, bremsen vor Menschen ----------
  const FAHRER = [
    { aussehen: { modell: 'frauen', stil: 'Casual', haut: '#c68e64', haar: '#1b1410', oben: '#ff7ac8', unten: '#2d3748', schuhe: '#ffffff', hoehe: 1.58 }, art: 'trotti', weg: [[-26, 87], [106, 87]], tempo: 4.4 },
    { aussehen: { modell: 'menschen', stil: 'Casual2', haut: '#e8bf9a', haar: '#5a3a24', oben: '#2fb8a8', unten: '#3a3f4b', schuhe: '#e85d75', hoehe: 1.6, kopf: 'cap', kopfFarbe: '#ffd166' }, art: 'brett', weg: [[84, 81], [101, 81]], tempo: 3.2 },
    { aussehen: { modell: 'menschen', stil: 'Casual', haut: '#9b6a45', haar: '#1b1410', oben: '#e9c46a', unten: '#4a4f5c', schuhe: '#f2f2f2', hoehe: 1.62 }, art: 'trotti', weg: [[-60, 94.5], [-44, 94.5], [-44, 115.5], [-66, 115.5], [-66, 94.5]], tempo: 3.6 },
  ];
  const fahrer = [];
  (async () => { for (const d of FAHRER) { try {
    const f = await ladePerson(veil, d.aussehen); f.group.add(fussSchatten());
    const m = d.art === 'trotti' ? trottinette() : (req.geo['skate/skateboard'] ? new THREE.Mesh(stelle(req.geo['skate/skateboard'], { x: 0, z: 0, s: 0.8, rot: Math.PI / 2 }), material) : null);
    if (m && d.art === 'trotti') m.rotation.y = Math.PI / 2;   // Lenker nach vorn (+z der Figur)
    if (m) f.group.add(m); f.group.children[0].position.y += d.art === 'trotti' ? 0.13 : 0.1;
    f.group.position.set(d.weg[0][0], 0, d.weg[0][1]); scene.add(f.group); f.spiele('Idle');
    fahrer.push({ f, d, i: 1, v: d.tempo });
  } catch (e) { /* Figur fehlt: dann eben ohne */ } } })();
  function fahrerTick(dt, still) {
    const p = steuerung.pos;
    for (const r of fahrer) {
      const g = r.f.group.position, [zx, zz] = r.d.weg[r.i], dx = zx - g.x, dz = zz - g.z, d = Math.hypot(dx, dz);
      if (d < 0.4) { r.i = (r.i + 1) % r.d.weg.length; continue; }
      const vx = dx / d, vz = dz / d, vor = (p.x - g.x) * vx + (p.z - g.z) * vz, seit = Math.abs((p.x - g.x) * vz - (p.z - g.z) * vx);
      const ziel = still || (vor > 0 && vor < 4 && seit < 1.3) ? 0 : r.d.tempo;
      r.v += (ziel - r.v) * Math.min(1, dt * 3);
      g.x += vx * r.v * Math.min(dt, 0.1); g.z += vz * r.v * Math.min(dt, 0.1);
      r.f.group.rotation.y = Math.atan2(vx, vz);
      if (r.f.update) r.f.update(dt);
    }
  }
  // ---------- Sticker-Jagd: 24 Sticker im Dorf, Belohnungen bei 8 / 16 / 24 ----------
  const sticker = createSticker({ scene, steuerung, ui, ton, vib, zustand: () => S, sichern: () => sichern(),
    belohnung: (art) => {
      if (art === 'deck') { S.deck = '#ff3fa4'; ui.toast('<b>🛹 Neues Brett: Neon</b><span>8 Sticker gefunden. Drück R und probier es aus!</span>', 'ly-t-ent'); }
      if (art === 'helm') { S.helm = '#ffd166'; ui.toast('<b>🪖 Goldener Helm</b><span>16 Sticker. Sieht man von weitem.</span>', 'ly-t-ent'); }
      if (art === 'titel') { S.merke.titelDorf = true; jetons(5, 'Alle 24 Sticker'); ui.toast('<b>🗺️ Kennt jede Ecke</b><span>Alle 24 Sticker gefunden. Respekt!</span>', 'ly-t-ent'); }
    } });
  // ---------- Botengänge: Brett „Hilfe gesucht“ neben der Bäckerei, Aufträge von Rosa, Kim, Opa Nik … ----------
  const botengang = createBotengang({ scene, steuerung, ui, ton, vib, zustand: () => S, sichern: () => sichern(),
    belohnung: ({ sterne, neu, anzahl, alle }) => {
      jetons(sterne === 3 ? 2 : 1, 'Botengang');
      if (neu && alle && !S.merke.titelBote) { S.merke.titelBote = true; S.trotti = '#ff9f1c'; ui.toast('<b>🛴 Neue Trottinette: Orange</b><span>Alle acht Botengänge geschafft. Das Dorf kennt dich jetzt.</span>', 'ly-t-ent'); }
      if (anzahl === 3) ui.toast('<b>🥐 Rosa</b><span>„Drei Botengänge! Ab jetzt heißt du bei mir: die Rakete.“</span>');
    } });
  // ---------- Kurs-Missionen (REAL TALK ↔ Spiel): Code aus dem Heft, Wege, Szenen, Resümee, Lehrer-Ansicht ----------
  function kmFrei(x, z, r = 0.45) { return !welt.kasten.some((k) => (k.y0 || 0) < 1.6 && x + r > k.x0 && x - r < k.x1 && z + r > k.z0 && z - r < k.z1); }
  function kmPlatz(x, z) {   // nächster freier Punkt (Spirale bis 3 m)
    if (kmFrei(x, z)) return [x, z];
    for (let r = 0.4; r <= 3; r += 0.4) for (let a = 0; a < 12; a++) { const nx = x + Math.cos(a * Math.PI / 6) * r, nz = z + Math.sin(a * Math.PI / 6) * r; if (kmFrei(nx, nz)) return [nx, nz]; }
    return [x, z];
  }
  function kmCrew(plan = {}, ziel = null) {
    for (const x of statisten) {
      if (!x.d.kmPerson) continue;
      const st = plan[x.d.kmPerson];
      if (!st) { x.weg = true; x.f.group.visible = false; x.h.x = x.h.z = 1e5; x.p.set(1e5, 0, 1e5); x.f.group.position.set(1e5, 0, 1e5); continue; }
      const [px, pz] = kmPlatz(st[0], st[1]), halt = st[3] || '';
      const yaw = st[2] != null ? st[2] : ziel ? Math.atan2(ziel[0] - px, ziel[1] - pz) : 0;
      x.p.set(px, 0, pz); x.f.group.position.set(px, 0, pz); x.f.group.rotation.y = yaw; x.h.x = px; x.h.z = pz; x.d.steht = [px, pz, yaw, halt];
      x.weg = false; x.f.group.visible = true; if (x.f.group.children[0]) x.f.group.children[0].visible = true;
      if (halt === 'redet') x.f.spiele('Interact', { tempo: 0.35 }); else if (halt === 'handy') { x.f.spiele('Idle_Neutral'); if (x.f.pose) x.f.pose('handy', 1e6); } else x.f.spiele('Idle');
    }
  }
  const kmApi = {
    sag: async (wer, t) => {
      const c = KM_CREW[wer], L = !c && (SIT_LEUTE[wer] || STAMM.find((q) => q.id === wer));
      const w = /^h:/.test(wer) ? { wer: '📱 ' + wer.slice(2), farbe: '#5b6472' } : c ? { wer: c.name, farbe: c.farbe } : L ? { wer: L.name, farbe: L.farbe } : sprecher(wer === 'du' ? 'du' : wer === 'e' ? 'erzaehler' : wer);
      const x = statisten.find((q) => q.d.kmPerson === wer && !q.weg) || statisten.find((q) => q.d.stamm === wer && !q.weg && q.f.group.visible && steuerung.pos.distanceTo(q.f.group.position) < 8);
      if (x) steuerung.fokus = x.f.group.position;
      steuerung.gegenSchuss = wer === 'du' && !!steuerung.fokus;
      if (x && x.f.redet) x.f.redet(true);
      { const g = gesteZu(t), f = wer === 'du' ? spieler : x && x.f; if (g && f && f.geste) setTimeout(() => f.geste(g), 250); }
      if (spieler && spieler.redet) spieler.redet(wer === 'du');
      await ui.sprich({ ...w, text: ersetze(t) });
      if (x && x.f.redet) x.f.redet(false);
    },
    sitzung: async (fn, wer) => {
      if (imGespraech) return false;
      const x = wer && statisten.find((q) => q.d.kmPerson === wer && !q.weg);
      await sitGespraech(fn, x ? x.f.group.position : null); return true;
    },
    blende: async (t) => { ui.dialogZu(); await ui.blende(t); await new Promise((r) => setTimeout(r, 1400)); await ui.blendeAus(300); },
    atem: async () => { ui.dialogZu(); await ui.atem(); staerke('atmen'); },
    szene: (art, def) => szeneSpielen(art, def),
    vorlesen: (t) => ui.vorlesen && ui.vorlesen(t),
    jetons: (n, warum) => jetons(n, warum),   // Lern-Aktivitäten (TEST-FR1): Jetons nur fürs echte Üben
    crew: kmCrew,
    ersetze: (t) => ersetze(t),
    belohnung: (info, o = {}) => {   // o: { jetons, item: false = Teil noch nicht (Aktivitäten: erst mit allen Sternen), titel, text }
      const n = o.jetons ?? 3; if (n) jetons(n, 'Mission „' + info.titel + '“');
      const g = GARDEROBE.find((x) => x.id === 'km_' + info.code);
      if (g && o.item !== false) ui.belohnung({ sy: g.sy, name: g.name, art: o.titel || 'Mission geschafft', onKnopf: () => gleichAnziehen(g.id) });
      else ui.toast('<b>🎟 ' + (o.titel || 'Mission geschafft') + '</b><span>' + (o.text || info.belohnung) + '</span>', 'ly-t-ent');
    },
    look: () => { const f = { ...(FIGUREN[S.figur] || FIGUREN[0]), ...(S.aussehen || {}) }; let g = {}; try { g = garderobeLook() || {}; } catch (e) { g = {}; } return { haut: f.haut, haar: f.haar, oben: g.oben || f.oben }; },
  };
  // ---------- Freiwillige Stunden (🎟 → Stunden): Fachstunden im eigenen Modul und die Skills-Stunden mit der Klasse ----------
  const FACH_RAUM = { deutsch: 'k1_deutsch', mathe: 'k2_mathe', francais: 'k3_franz' };
  const FACH_NAME = { deutsch: 'Deutsch', mathe: 'Mathe', francais: 'Français' };
  const kapJetzt = () => (S && S.fertig ? 10 : (SCHRITTE[S ? S.schritt : 0] || {}).kap || 1);
  const skillsStunden = () => SCHRITTE.filter((x) => x.neben === 'skills');
  const stundeFrei = (x) => (x.kap || 1) <= kapJetzt() || !!(S.merke.stundenFrei || {})[x.kap || 1];
  let nebenLaeuft = false;
  // Etwas außerhalb der Geschichte spielen: Zeit, Leute und Ort der Stunde – danach genau zurück, wo man war
  async function ausserhalb(titel, plan, zeilen) {
    if (!S || imGespraech || nebenLaeuft) return;
    nebenLaeuft = true; ui.ebeneZu();
    const haupt = SCHRITTE[S.schritt] || {}, p = steuerung.pos.clone(), yaw = steuerung.yaw;
    try {
      await ui.blende(titel);
      sky.time.setTimeOfDay(plan.uhr || 9); ui.uhr(plan.uhr || 9, plan.tag || haupt.tag); uhrenStellen(plan.uhr || 9, plan.kap || haupt.kap || 1);
      await stelleLeute(plan.leute || {});
      const o = plan.ort && welt.orte[plan.ort]; if (o) steuerung.teleport(o.x, o.z, o.yaw);
      await new Promise((r) => setTimeout(r, 700)); await ui.blendeAus(300);
      await gespraech(zeilen);
    } finally {
      await ui.blende('Zurück zur Geschichte');
      sky.time.setTimeOfDay(haupt.uhr || 8); ui.uhr(haupt.uhr || 8, haupt.tag); uhrenStellen(haupt.uhr || 8, haupt.kap || 1);
      await stelleLeute(S.fertig ? {} : haupt.leute || {});
      steuerung.teleport(p.x, p.z, yaw);
      await new Promise((r) => setTimeout(r, 500)); await ui.blendeAus(300);
      nebenLaeuft = false; sichern();
    }
  }
  async function stundeSpielen(id) {
    const st = SCHRITTE.find((x) => x.id === id); if (!st) return;
    const f = st.fertig || {};
    const zeilen = [...((st.start && st.start.gespraech && GESPRAECHE[st.start.gespraech]) || []), ...((f.gespraech && GESPRAECHE[f.gespraech]) || [])].filter((z) => !(z && z.tu === 'kapitelEnde'));
    S.merke.neben = { ...(S.merke.neben || {}), [id]: (S.merke.neben || {})[id] || 0 };
    await ausserhalb(st.neben === 'geschichte' ? st.wer + ' · „' + st.titel + '“' : st.titel.replace(/^Skills: /, 'Skills-Stunde: '), { uhr: st.uhr, tag: st.tag, kap: st.kap, leute: st.leute, ort: (st.start && st.start.teleport) || 'eingangHof' }, zeilen);
    S.merke.neben[id] = (S.merke.neben[id] || 0) + 1; sichern();
  }
  async function fachFreiwillig(fach) {
    const st = SCHRITTE.find((x) => x.id === FACH_RAUM[fach]) || {}, lp = FACHLEHRER[fach];
    const leute = { ...(st.leute || {}) }; for (const k of Object.keys(leute)) if (PERSONAL[k] && k !== lp) delete leute[k];
    if (lp && !leute[lp]) leute[lp] = [-27, -24, Math.PI / 2];
    const alt = einstStunde; einstStunde = true;
    try { await ausserhalb(FACH_NAME[fach] + ' · Modul ' + fachStand(fach).modul, { uhr: st.uhr || 9, tag: st.tag, kap: st.kap, leute, ort: 'saal104' }, [{ stunde: fach }]); } finally { einstStunde = alt; }
  }
  // Zehn Nebengeschichten (Fable): freiwillig, je ein paar Minuten, offen ab einem Kapitel (manche nur bis zu einem Kapitel)
  const nebenGeschichtenHtml = (neben) => {
    const k = kapJetzt(), alle = SCHRITTE.filter((x) => x.neben === 'geschichte');
    const offen = alle.filter((x) => (x.ab || 1) <= k && (!x.bis || k <= x.bis));
    const li = offen.map((x) => '<li class="' + (neben[x.id] ? 'fertig' : '') + '"><span class="km-heft">📖</span><div><b>' + esc(x.wer) + ' · „' + esc(x.titel) + '“</b><small>' + esc(x.thema || '') + ' · ' + (neben[x.id] ? 'gespielt' : 'ein paar Minuten') + '</small></div><button type="button" class="ly-btn' + (neben[x.id] ? '' : ' ly-primaer') + '" data-neben="' + x.id + '">' + (neben[x.id] ? 'Nochmal' : 'Spielen') + '</button></li>').join('');
    const spaeter = alle.filter((x) => (x.ab || 1) > k).length;
    return '<h3 class="km-h3">📖 Nebengeschichten</h3>' + (li ? '<ul class="km-liste">' + li + '</ul>' : '<p class="km-leer">Noch keine. Die erste kommt in Kapitel 2.</p>') + (spaeter ? '<p class="km-leer">' + spaeter + ' weitere kommen mit den nächsten Kapiteln.</p>' : '');
  };
  kmApi.stundenHtml = () => {
    if (!S) return '';
    const sk = skillsStunden(), neben = S.merke.neben || {};
    const fach = Object.keys(FACH_NAME).map((f) => '<li><span class="km-heft">📚</span><div><b>' + FACH_NAME[f] + '</b><small>Modul ' + fachStand(f).modul + ' · bei ' + esc((LEUTE[FACHLEHRER[f]] || {}).name || '') + '</small></div><button type="button" class="ly-btn" data-fach="' + f + '">Stunde spielen</button></li>').join('');
    const skills = sk.filter(stundeFrei).map((x) => '<li class="' + (neben[x.id] ? 'fertig' : '') + '"><span class="km-heft">K' + x.kap + '</span><div><b>' + esc(x.titel.replace(/^Skills: /, '')) + '</b><small>Skills-Stunde · ' + (neben[x.id] ? 'gespielt' : 'mit der Klasse') + '</small></div><button type="button" class="ly-btn' + (neben[x.id] ? '' : ' ly-primaer') + '" data-neben="' + x.id + '">' + (neben[x.id] ? 'Nochmal' : 'Spielen') + '</button></li>').join('');
    const zu = sk.filter((x) => !stundeFrei(x)).length;
    const P = S.partner || {};
    const zuZweit = '<h3 class="km-h3">👥 Zu zweit an einem iPad</h3><p class="km-leer">Bei den wichtigsten Entscheidungen wählt jede Person zuerst allein. Seid ihr euch nicht einig, redet ihr und entscheidet zusammen. In Skills-Stunden antwortet ihr abwechselnd.</p>' +
      (partnerAn() ? '<p class="km-leer">Ihr spielt zu zweit: <b>' + esc(P.a) + '</b> und <b>' + esc(P.b) + '</b>. <button type="button" class="ly-link" data-partner="aus">Allein weiterspielen</button></p>'
        : '<form class="km-code km-partner"><input type="text" maxlength="16" placeholder="Name 1" aria-label="Name 1" value="' + esc(S.name || '') + '"><input type="text" maxlength="16" placeholder="Name 2" aria-label="Name 2"><button type="submit" class="ly-btn">Zu zweit spielen</button></form>');
    return zuZweit + '<h3 class="km-h3">📚 Stunden – freiwillig</h3><p class="km-leer">Gehören nicht zur Geschichte. Spiel sie, wann du willst' + (unterrichtAn() ? ' (deine Lehrperson hat sie auch in der Geschichte eingeschaltet).' : '.') + '</p>' +
      '<ul class="km-liste">' + fach + skills + '</ul>' + (zu ? '<p class="km-leer">' + zu + ' weitere Skills-Stunden kommen mit den nächsten Kapiteln – oder mit einem Code deiner Lehrperson.</p>' : '') + nebenGeschichtenHtml(neben) + '<h3 class="km-h3">🎟 Missionen</h3>';
  };
  kmApi.stundenBinden = (k, neu) => {
    const pf = k.querySelector('.km-partner');
    if (pf) { pf.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => e.stopPropagation()));
      pf.onsubmit = (e) => { e.preventDefault(); const [a, b] = [...pf.querySelectorAll('input')].map((i) => i.value.trim().slice(0, 16));
        if (!a || !b) { ui.toast('<b>Zwei Namen bitte</b><span>Damit das Spiel weiß, wer dran ist.</span>'); return; }
        S.partner = { a, b, an: true }; sichern(); ui.toast('<b>👥 Zu zweit</b><span>' + esc(a) + ' und ' + esc(b) + '. Bei wichtigen Entscheidungen wählt ihr zuerst allein.</span>'); if (neu) neu(); }; }
    const pa = k.querySelector('[data-partner="aus"]'); if (pa) pa.onclick = () => { S.partner = { ...(S.partner || {}), an: false }; sichern(); if (neu) neu(); };
    k.querySelectorAll('[data-fach]').forEach((b) => { b.onclick = () => fachFreiwillig(b.dataset.fach); });
    k.querySelectorAll('[data-neben]').forEach((b) => { b.onclick = () => stundeSpielen(b.dataset.neben); });
  };
  // Codes der Lehrperson: SKILLS-3 schaltet die Skills-Stunden von Kapitel 3 frei; DEUTSCH, MATHE, FRANCAIS öffnen die Fachstunde
  kmApi.stundenCode = (c) => {
    if (!S) return '';
    const m = /^SKILLS-?(\d{1,2})$/.exec(c);
    if (m && +m[1] >= 1 && +m[1] <= 10) { S.merke.stundenFrei = { ...(S.merke.stundenFrei || {}), [+m[1]]: true }; sichern(); return 'Skills-Stunden aus Kapitel ' + (+m[1]) + ' sind frei. ' + (kmApi.titelModus ? 'Du findest sie im Spiel unter 🎟.' : 'Unten in der Liste.'); }
    const f = { DEUTSCH: 'deutsch', MATHE: 'mathe', MATHS: 'mathe', FRANCAIS: 'francais', FRANZOESISCH: 'francais', FRANZÖSISCH: 'francais' }[c];
    if (f && kmApi.titelModus) return FACH_NAME[f] + ' ist eine Stunde in der Schule. Starte dazu das Spiel und gib den Code dort unter 🎟 ein.';   // Startmenü: die Welt läuft noch nicht
    if (f) { setTimeout(() => fachFreiwillig(f), 50); return FACH_NAME[f] + ': Die Stunde startet.'; }
    return '';
  };
  // Lehrer-Ansicht (Code LEHRER) und „Meine Resümees“: die Geschichte in einfachen Sätzen – was entschieden wurde, wo es gehakt hat, eine Frage fürs Gespräch
  kmApi.geschichteBericht = () => {
    if (!S || S.nurCodes) return null;   // nur Codes gespielt: noch keine Geschichte
    const ch = S.chronik || {}, fertigBis = Math.min(10, Math.max(S.kapitelFertig || 0, ...Object.keys(ch).map(Number), 0));
    // Auch das laufende Kapitel („bisher“): wer in der Stunde nicht fertig wird, liefert der Lehrperson trotzdem etwas
    const jetztK = S.fertig ? 0 : kapJetzt();
    const bis = Math.min(10, Math.max(fertigBis, jetztK, ...Object.keys(S.versuche || {}).map(Number)));
    const VW = { anspannung: 'Anspannung', akku: 'Akku' };
    const kapitel = [];
    for (let k = 1; k <= bis; k++) {
      const a = (S.merke.anzeigeVerlauf || {})[k];
      kapitel.push({ kap: k, titel: KAPITEL[k] || '', thema: KAPITEL_MODUL[k] || '', saetze: k <= fertigBis ? ch[k] || chronik(k, S.merke) : k === jetztK ? chronik(k, S.merke) : [], gespielt: k <= fertigBis, bisher: k > fertigBis && k === jetztK, frage: (GESPRAECH[k] || REFLEXION[k] || '') + (GESPRAECH_ZUSATZ[k] && S.merke && GESPRAECH_ZUSATZ[k](S.merke) ? ' ' + GESPRAECH_ZUSATZ[k](S.merke) : ''),
        kurz: SKILLKURZ[k] && (k <= fertigBis || k === jetztK) ? SKILLKURZ[k](S.merke).filter(Boolean) : [],
        kern: k <= fertigBis || k === jetztK ? chronikKern(k, S.merke) : [],
        anzeige: a ? VW[a.art] + (a.art === 'akku' ? ': am wenigsten ' + a.min + ', am Ende ' + a.ende : ': höchstens ' + a.max + ', am Ende ' + a.ende) + ' (von 100)' : '',
        versuche: Object.entries((S.versuche || {})[k] || {}).map(([t, v]) => ({ t, n: typeof v === 'object' ? v.n : v, ok: typeof v === 'object' ? v.ok !== false : true })),
        gruende: (S.gruende || {})[k] || [], partner: (S.partnerLog || {})[k] || [],
        blick: (S.blickLog || {})[k] || [], tank: (S.tankLog || {})[k] || [], pult: (S.pultLog || {})[k] || null, frei: (S.freiLog || {})[k] || [],
        such: (S.suchLog || {})[k] || [],
        verdacht: S.merke['verdacht' + k] ? { wahl: S.merke['verdacht' + k] === 'offen' ? 'noch niemand (zu früh)' : (LEUTE[S.merke['verdacht' + k]] || {}).name || S.merke['verdacht' + k], spuren: Object.entries(S.verdacht || {}).map(([id, l]) => ((LEUTE[id] || {}).name || id) + ' ' + l.length).join(', ') } : null,
        bilder: RUECKBLICK[k] && k <= fertigBis ? RUECKBLICK[k](S.merke, S).map((x) => ({ ...x, url: fotoHolen(x.id) })).filter((x) => x.url) : [] });
    }
    const ng = SCHRITTE.filter((x) => x.neben === 'geschichte'), gespielt = ng.filter((x) => (S.merke.neben || {})[x.id]);
    const em = S.merke.endeMit;
    return {
      kapitel, laeuft: S.fertig ? 0 : kapJetzt(), fertig: !!S.fertig, zuZweit: S.partner && S.partner.a ? S.partner.a + ' und ' + S.partner.b : '',
      freunde: besteFreunde().slice(0, 3).map((id) => LEUTE[id].name),
      staerken: Object.entries(S.staerken || {}).filter(([k]) => STAERKEN[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => STAERKEN[k].name + ' (' + n + '×)'),
      ende: em && LEUTE[em] ? '{n}-Ende'.replace('{n}', LEUTE[em].name) + (S.merke.endeLina ? ' und Lina-Ende' : '') : '',
      neben: gespielt.map((x) => x.wer + ' „' + x.titel + '“'), nebenVon: ng.length,
    };
  };
  const km = createKursMissionen({ scene, steuerung, ui, ton, vib, zustand: () => S, sichern: () => sichern(), api: kmApi });
  let kmGeladen = false;
  // ---------- S-K-A-T-E im Skatepark: fünf Buchstaben über den Rampen, nur mit Sprung auf dem Brett ----------
  const buchstaben = createBuchstaben({ scene, steuerung, ui, ton, vib, zustand: () => S, sichern: () => sichern(),
    belohnung: (art) => {
      if (art === 'erst') { S.deck = '#8e5cf7'; jetons(3, 'S-K-A-T-E'); ui.toast('<b>🔤 S-K-A-T-E komplett!</b><span>Neues Brett: Lila (neu aufsteigen). Jetzt auf Zeit – wie schnell schaffst du alle fünf?</span>', 'ly-t-ent'); }
    } });
  // ---------- Enten im Weiher (Park am Weiher): schwimmen gemütlich, Küken folgen der Mutter ----------
  const enten = [];
  { const weiss = new THREE.MeshLambertMaterial({ color: '#f4f1ea' }), braun = new THREE.MeshLambertMaterial({ color: '#8a6a4a' }), gruen = new THREE.MeshLambertMaterial({ color: '#2f7d4a' }), gelb = new THREE.MeshLambertMaterial({ color: '#ffd23f' }), orange = new THREE.MeshLambertMaterial({ color: '#f2994a' });
    const ente = (gross, kopfMat, koerperMat) => { const g = new THREE.Group(), k = gross;
      const rumpf = new THREE.Mesh(new THREE.SphereGeometry(0.22 * k, 10, 8), koerperMat); rumpf.scale.set(1.35, 0.75, 1); rumpf.position.y = 0.12 * k; g.add(rumpf);
      const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.11 * k, 8, 6), kopfMat); kopf.position.set(0.24 * k, 0.32 * k, 0); g.add(kopf);
      const schnabel = new THREE.Mesh(new THREE.ConeGeometry(0.04 * k, 0.12 * k, 6), orange); schnabel.rotation.z = -Math.PI / 2; schnabel.position.set(0.37 * k, 0.3 * k, 0); g.add(schnabel);
      scene.add(g); return g; };
    enten.push({ g: ente(1, gruen, braun), a: 0, r: [6, 4], v: 0.12 }, { g: ente(1, braun, braun), a: 2.2, r: [5, 3.2], v: -0.1 });
    for (let i = 0; i < 3; i++) enten.push({ g: ente(0.5, gelb, gelb), folgt: 1, abstand: 0.55 * (i + 1) }); }
  function entenTick(dt, t) {
    for (const e of enten) {
      if (e.folgt) { const m = enten[e.folgt], a = m.a - e.abstand / 5 * Math.sign(m.v); e.g.position.set(-55 + Math.cos(a) * m.r[0], 0.1 + Math.sin(t * 3 + e.abstand * 4) * 0.01, 105 + Math.sin(a) * m.r[1]); e.g.rotation.y = m.g.rotation.y; continue; }
      e.a += e.v * dt; const x = -55 + Math.cos(e.a) * e.r[0], z = 105 + Math.sin(e.a) * e.r[1];
      const dx = -Math.sin(e.a) * e.r[0] * Math.sign(e.v), dz = Math.cos(e.a) * e.r[1] * Math.sign(e.v);
      e.g.position.set(x, 0.1 + Math.sin(t * 2 + e.a) * 0.015, z); e.g.rotation.y = Math.atan2(-dz, dx);
    }
  }
  // Pausenfußball: Teams wählen – wer bleibt übrig? (Wochenplan Tag 2: Freizeit mit sozialer Seite; einmal je Abschnitt)
  async function pausenFussball() {
    if (imGespraech || !S) return;
    const m = S.merke;
    if (m.teamSchritt === S.schritt) { ui.toast('<b>⚽ Die Pause ist vorbei</b><span>Morgen wird wieder gewählt.</span>'); return; }
    m.teamSchritt = S.schritt; m.teams = (m.teams || 0) + 1;
    await gespraech([
      ['erzaehler', 'Pause auf dem Stade. Heute darfst du die Teams wählen.'],
      ['erzaehler', 'Am Ende stehen noch zwei da: Dario und Jeff.'],
      ['erzaehler', 'Dario ist schnell. Jeff schaut auf seine Schuhe.'],
      { wahl: [
        { t: '„Jeff, komm zu uns!“', merke: 'teamJeff', staerke: 'einbeziehen', dann: [['erzaehler', 'Jeff schaut hoch. Dann grinst er breit.'], ['erzaehler', 'Ihr verliert knapp. Jeff hält zwei Bälle.'], ['erzaehler', 'Nach dem Spiel klatscht er dich ab.']] },
        { t: '„Dario.“', merke: 'teamDario', dann: [['erzaehler', 'Jeff geht als Letzter rüber. Langsam.'], ['erzaehler', 'Er bekommt fast nie den Ball.'], ['erzaehler', '(Als Letzter gewählt werden fühlt sich mies an.)']] },
        { t: '„Lasst uns abzählen. Dann bleibt keiner übrig.“', merke: 'teamFair', staerke: 'klar', dann: [['erzaehler', 'Ihr zählt ab. Eins, zwei, eins, zwei.'], ['erzaehler', 'Einer mault kurz. Dann spielen alle mit.'], ['erzaehler', 'Jeff kriegt zweimal den Ball. Einmal trifft er fast.']] },
      ] },
    ]);
    ui.toast('<b>⚽ Noch Lust?</b><span>Am Nordtor wartet das Elfmeterschießen.</span>');
  }
  // ---------- Fußball auf dem Stade Annexe ----------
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
  function kimAnDenTisch(x, z) {
    const k = statisten.find((q) => q.d.stamm === 'kim'); if (!k || !k.f.group.visible) return () => {};
    const alt = k.p.clone(); k.p.set(x, alt.y, z); k.f.group.position.copy(k.p); k.h.x = 1e5;
    return () => { k.p.copy(alt); k.f.group.position.copy(alt); k.h.x = alt.x; k.h.z = alt.z; };
  }
  // ---------- Tischkicker in 3D im Jugendhaus (kicker3d.js) ----------
  const kicker3d = createKicker3d({ scene, camera, steuerung, ui, rr, ton: (a) => (a === 'klack' ? geraeusch('pfosten') : ton(a)), vib, canvas: rr.renderer.domElement, holeFigur: async (id) => (id ? holeSpielFigur(id) : null) });
  // ---------- Billard im Jugendhaus (billard.js) ----------
  const billard = createBillard({ scene, camera, steuerung, ui, rr, ton, vib, canvas: rr.renderer.domElement, holeFigur: async (id) => (id ? holeSpielFigur(id) : null) });
  // ---------- Rekord-Tafel im Jugendhaus (Westwand): eigene Rekorde neben denen der Clique – wird aktualisiert ----------
  // Pokal-Regal an der Westwand des Jugendhauses (pokale.js): neue Pokale = Meldung, sonst nur Anzeige
  const pokale = createPokale({ scene });
  let pokaleBereit = false;
  function pokaleTick() {
    if (!S || !S.merke) return;
    const neu = pokale.aktualisiere(S);
    if (!pokaleBereit) { pokaleBereit = true; return; }   // beim ersten Mal nur aufbauen, keine Meldungen für Altes
    for (const p of neu) ui.toastLeise('<b>🏆 Neuer Pokal: ' + p.name + '</b><span>Er steht jetzt im Jugendhaus im Regal.</span>', 'ly-t-ent');
  }
  const rekordTafel = (() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384; const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.set(8.33, 1.65, 119.4); m.rotation.y = Math.PI / 2; m.name = 'rekordtafel'; scene.add(m);
    const rahmen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.32, 1.72), new THREE.MeshLambertMaterial({ color: '#8a5a3a' })); rahmen.position.set(8.3, 1.65, 119.4); scene.add(rahmen);
    let alt = '';
    return () => {
      if (!S || !S.merke) return; const M = S.merke;
      const zeilen = [['🌵 Kevin rennt', M.kevinRekord || 0, 'Tiago', 640], ['💃 Tanzfläche', M.tanzRekord || 0, 'Ayla', 3000], ['⚽ Kicker-Siege', M.kickerSiege || 0, 'Dario', 2], ['🎱 Billard-Siege', M.billardSiege || 0, 'Kenan', 2], ['🥫 Dosen (von 6)', M.dosenRekord || 0, 'Ben', 5]];
      const neu = JSON.stringify(zeilen.map((z) => z[1])); if (neu === alt) return; alt = neu;
      g.fillStyle = '#2d4a3a'; g.fillRect(0, 0, 512, 384);
      g.fillStyle = '#f4efe6'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('REKORDE · Jugendhaus', 256, 50);
      g.font = '24px system-ui'; g.textAlign = 'left';
      zeilen.forEach(([t, ich, wer, ihr], i) => { const y = 108 + i * 54; g.fillStyle = '#f4efe6'; g.fillText(t, 24, y); g.fillStyle = ich > ihr ? '#ffd166' : '#cfe8d8'; g.fillText('Du: ' + ich, 270, y); g.fillStyle = '#9fc4ae'; g.fillText(wer + ': ' + ihr, 376, y); });
      g.fillStyle = 'rgba(244,239,230,.7)'; g.font = 'italic 18px system-ui'; g.textAlign = 'center'; g.fillText('Gelb = du bist vorn. Kim schreibt alles mit Kreide.', 256, 372);
      tex.needsUpdate = true;
    };
  })();
  // ---------- Dosenwerfen auf dem Marktplatz (dosen.js) ----------
  const dosen = createDosen({ scene, steuerung, input, ui, ton, vib });
  const schneemann = createSchneemann({ scene, steuerung, ui, ton, vib });   // Winter: Schneemann bauen auf dem Hof
  // ---------- Tanzfläche im Jugendhaus: 3×3 Leuchtfliesen, blinken beim Tanz-Spiel im Takt ----------
  const TANZ = { x: 23.4, z: 123.4 }, tanzFliesen = [];
  { const FARBEN = ['#ff7ac8', '#5ec8ff', '#ffd166', '#7CFC9A', '#b197fc', '#ffa94d'], geo = new THREE.PlaneGeometry(0.86, 0.86); geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: FARBEN[i % FARBEN.length], transparent: true, opacity: 0.45, toneMapped: false }));
      f.position.set(TANZ.x + ((i % 3) - 1) * 0.9, 0.078, TANZ.z + (Math.floor(i / 3) - 1) * 0.9); f.name = 'tanzfliese'; scene.add(f); tanzFliesen.push(f); } }
  const tanzTakt = (n) => tanzFliesen.forEach((f, i) => { f.material.opacity = (i + n) % 3 === 0 ? 0.95 : 0.3; });
  // Tischtennis an der Platte (auch aus Gesprächen: { tu: 'tt3d', mit: 'ayla' })
  const ttSpiel = welt.orte.tischtennis ? async (pa) => { ui.hinweis(null); const STAERKE = { ben: 1.4, jo: 1.6, ayla: 1.3, dario: 1.2, yusuf: 1.1 };
      // Leute direkt an der Platte gehen kurz zur Seite (sie stehen sonst im Spielfeld)
      const T = welt.orte.tischtennis, platz = [...statisten.filter((x) => !x.weg), ...Object.values(leute).filter((x) => x.f.group.visible)].filter((x) => Math.hypot(x.f.group.position.x - T.x, x.f.group.position.z - T.z) < 3.6);   // auch Figuren der Geschichte (z. B. Ayla, die gleich die Gegnerin ist)
      platz.forEach((x) => { x.f.group.visible = false; });
      try { return await tt3d.spiel({ tisch: T, gegnerId: pa ? pa.id : 'ben', gegnerName: pa ? pa.name : 'Ben', staerke: (pa ? STAERKE[pa.id] || 0.9 : 1.2) * (ui.leicht ? 0.6 : 1), leicht: !!ui.leicht }); }
      finally { platz.forEach((x) => { if (!x.weg) x.f.group.visible = true; }); } } : null;
  const ia = createInteraktionen({ welt, steuerung, ui, zustand: () => S, sichern: () => sichern(), ton, blattWahl, onDing: (tu) => storyDing(tu), spindAuf: () => spindAuf(), onKabel: (id) => tiere.kabelWeg(id),
    freiwurf: async (o) => ui.freiwurf(o), skate: () => skaten(), pausenFussball: () => pausenFussball(), elfmeter: async (o) => { if (fahrt) absteigen(); return elfmeter.spiel(o); }, elfmeterAktiv: () => elfmeter.aktiv(), volley: async (o) => { if (fahrt) absteigen(); return volley.spiel(o); }, volleyAktiv: () => volley.aktiv(),
    botengang,
    dosen: async (o) => { if (fahrt) absteigen(); return dosen.spiel(o); }, dosenAktiv: () => dosen.aktiv(), schneemann, winter: () => eisbahn.visible, sommer: () => sommerAn, eiswagen: () => eiswagenBesuch(), farbeOben: () => garderobeLook().oben || (S && S.aussehen && S.aussehen.oben) || ((FIGUREN[S ? S.figur : 0] || FIGUREN[0]) || {}).oben || null,
    tanzen: async () => {
      if (fahrt) absteigen(); ui.hinweis(null); input.setEnabled(false); kickerAn = true;
      steuerung.teleport(TANZ.x, TANZ.z, Math.PI / 2); steuerung.frei = false;
      const mb = audio.buses && audio.buses.music, alt = mb ? mb.gain.value : 0;
      if (mb) mb.gain.setTargetAtTime(alt * 0.12, audio.context.currentTime, 0.2);   // Raummusik leiser, der Beat übernimmt
      steuerung.emote = 'Tanzen'; steuerung.emoteBis = performance.now() + 120000; steuerung.emoteVor = true;
      try { return await tanzSpiel({ audio, leicht: !!ui.leicht, ton, onSchlag: tanzTakt, onTreffer: (art, combo) => { if (combo === 10 || combo === 25) vib(12); } }); }
      finally {
        steuerung.emoteBis = 0; steuerung.frei = true; kickerAn = false; input.release('jump'); input.setEnabled(true);
        if (mb) mb.gain.setTargetAtTime(alt, audio.context.currentTime, 0.4);
        tanzFliesen.forEach((f) => { f.material.opacity = 0.45; });
      }
    },
    arcade: async (o) => { if (fahrt) absteigen(); ui.hinweis(null); kickerAn = true; try { return await kevinRennt({ ton, ...o }); } finally { kickerAn = false; } },
    billard: async (pa) => { if (fahrt) absteigen(); ui.hinweis(null); input.setEnabled(false); kickerAn = true; const amTisch = statisten.filter((x) => x.d.billardSeite); amTisch.forEach((x) => { x.f.group.visible = false; x.h.x = 1e5; }); const kimZurueck = pa ? () => {} : kimAnDenTisch(27.4, 115.9), kimF = pa ? null : (statisten.find((q) => q.d.stamm === 'kim') || {}).f; try { return await billard.spiel({ gegner: pa ? pa.name : 'Kim', gegnerId: pa ? pa.id : null, figur: kimF && kimF.group.visible ? kimF : null, leicht: !!ui.leicht || (S.merke.billard || 0) - (S.merke.billardSiege || 0) >= 3 }); } finally { kickerAn = false; kimZurueck(); amTisch.forEach((x) => { x.f.group.visible = true; x.h.x = x.p.x; x.h.z = x.p.z; }); input.release('jump'); input.setEnabled(true); } },
    kicker: async (pa) => { if (fahrt) absteigen(); ui.hinweis(null); input.setEnabled(false); kickerAn = true; const amTisch = statisten.filter((x) => x.d.kickerSeite); amTisch.forEach((x) => { x.f.group.visible = false; x.h.x = 1e5; }); const kimZurueck = pa ? () => {} : kimAnDenTisch(20.5, 117.94), kimF = pa ? null : (statisten.find((q) => q.d.stamm === 'kim') || {}).f; try { return await kicker3d.spiel({ gegner: pa ? pa.name : 'Kim', gegnerId: pa ? pa.id : null, figur: kimF && kimF.group.visible ? kimF : null, leicht: !!ui.leicht || (S.merke.kicker || 0) - (S.merke.kickerSiege || 0) >= 3 }); } finally { kickerAn = false; kimZurueck(); amTisch.forEach((x) => { x.f.group.visible = true; x.h.x = x.p.x; x.h.z = x.p.z; }); input.release('jump'); input.setEnabled(true); } },
    tt3d: ttSpiel, freund: (id, n, g) => freund(id, n, g),
    bekannte: () => GLEICHALTRIGE.filter((id) => LEUTE[id] && (S.herz[id] || 0) >= 1).sort((a, b) => (S.herz[b] || 0) - (S.herz[a] || 0)).map((id) => ({ id, name: LEUTE[id].name })),
    partner: () => { const b = besteFreunde()[0] || GLEICHALTRIGE.find((id) => S.herz[id] != null); return b ? { id: b, name: LEUTE[b].name } : null; } });
  let iaNah = null;
  // Mission „Tank auffüllen“ (Kurs-Ritual nach Modul 1): passende Tätigkeiten in der Welt zählen
  const TANKSTELLE = { korb: 'koerper', automat: 'koerper', skate: 'spass', tischtennis: 'spass', buch: 'sicherheit', sitzen: 'sicherheit', schlagzeug: 'dazu', keyboard: 'spass', spind: 'selbst', giessen: 'selbst', klavier: 'sicherheit' };
  function missionTank(tu) {
    const m = S && S.mission; if (!m || m.fertig || TANKSTELLE[tu] !== m.tank) return;
    const jetzt = Date.now(); if (m.zuletzt && jetzt - m.zuletzt < 20000) return;   // nicht dreimal hintereinander am selben Ort
    m.zuletzt = jetzt; m.mal = (m.mal || 0) + 1;
    if (m.mal >= 3) { m.fertig = true; S.missionen = (S.missionen || 0) + 1; ui.toast('<b>Mission geschafft</b><span>Tank dreimal gefüllt. Sticker für den Spind: 🫙</span>', 'ly-t-ent'); jetons(2, 'Mission'); }
    else ui.toast('<b>Tank +1</b><span>Mission: ' + m.mal + ' von 3.</span>');
    sichern();
  }
  // Bonbon besuchen: beim ersten Mal (und bis es klappt) die Wahl „Hand hinhalten“ oder „einfach streicheln“
  // Eiswagen (Sommer): Tonio gibt Probier-Kugeln – Sorte wählen, kurzer Satz, Eistüte 40 s in der Hand. Kein Geld im Spiel.
  const EIS_SORTEN = [
    ['erdbeere', '🍓 Erdbeere', '#ff8fb0', 'Erdbeere. Der Klassiker. Mit extra Liebe.'],
    ['schoko', '🍫 Schoko', '#7a4a2a', 'Schoko geht immer. Sagt die Wissenschaft. Glaube ich.'],
    ['pistazie', '🟢 Pistazie', '#9ed36a', 'Pistazie! Du hast Geschmack.'],
    ['zitrone', '🍋 Zitrone', '#fff27a', 'Zitrone. Sauer macht lustig, sagt meine Oma.'],
    ['vanille', '🤍 Vanille', '#f4efe6', 'Vanille ist nicht langweilig. Vanille ist mutig.'],
    ['ueberraschung', '🎲 Überraschung', '#c58cff', 'Gurke-Minze. Lou gab zwei Sterne. Von fünf.'],
  ];
  let tuete = null, tueteBis = 0;
  function eistuete(farbe) {
    if (tuete && tuete.parent) tuete.parent.remove(tuete); tuete = null;
    if (!spieler) return;
    let hand = null; spieler.group.traverse((o) => { if (o.isBone && o.name.replace(/\./g, '') === 'WristR') hand = o; });
    if (!hand) return;
    const g = new THREE.Group();
    const w = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.13, 10), new THREE.MeshLambertMaterial({ color: '#d9a35b' })); w.rotation.x = Math.PI; g.add(w);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), new THREE.MeshLambertMaterial({ color: farbe })); k.position.y = 0.075; g.add(k);
    g.position.set(0.02, 0.1, 0.04); g.rotation.z = Math.PI;   // die Hand hängt: lokales „oben“ zeigt nach unten – also umdrehen, Kugel oben
    hand.updateMatrixWorld(true); const sk = new THREE.Vector3(); hand.getWorldScale(sk); g.scale.setScalar(1 / (sk.x || 1));
    hand.add(g); tuete = g; tueteBis = performance.now() + 40000;
  }
  async function eiswagenBesuch() {
    if (imGespraech) return;
    imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null);
    const tonio = (t) => ui.sprich({ wer: 'Tonio vom Eiswagen', farbe: '#d6457f', text: t });
    try {
      const M = S.merke, n = M.eisBesuche = (M.eisBesuche || 0) + 1;
      await tonio(n === 1 ? 'Ciao! Heute ist Probier-Tag: eine Kugel gratis. Welche?' : 'Du schon wieder! Sehr gut. Welche Sorte heute?');
      const i = await ui.waehle(EIS_SORTEN.map((x) => x[1]), 'Probier-Kugel', { fest: true }), [id, name, farbe, satz] = EIS_SORTEN[i] || EIS_SORTEN[0];
      await tonio(satz);
      const sorten = M.eisSorten = M.eisSorten || []; const neu = !sorten.includes(id); if (neu) sorten.push(id);
      eistuete(farbe); ton('pling');
      if (sorten.length === EIS_SORTEN.length && neu) ui.toast('<b>🍦 Alle sechs Sorten probiert!</b><span>Tonio: „Du bist jetzt offiziell Eis-Expert:in.“</span>', 'ly-t-ent');
      else ui.toast('<b>🍦 ' + name + '</b><span>' + sorten.length + ' von ' + EIS_SORTEN.length + ' Sorten probiert</span>');
    } finally {
      ui.dialogZu(); imGespraech = false; input.setEnabled(true); steuerung.frei = true; sperreBis = performance.now() + 600; sichern();
    }
  }
  async function hundBesuch() {
    if (imGespraech) return;
    imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null); steuerung.fokus = hund.pos;
    const erz = (t) => ui.sprich({ ...sprecher('erzaehler'), text: t });
    try {
      if (!S.merke.hundFreund) {
        await erz(HUND_ERSTMAL.frage);
        const i = await ui.waehle(HUND_ERSTMAL.opt.map((o) => o.t)), o = HUND_ERSTMAL.opt[i] || HUND_ERSTMAL.opt[0];
        for (const t of o.dann) await erz(t);
        if (o.gut) { S.merke.hundFreund = true; hund.freude(); ui.toast('<b>🐕 Bonbon mag dich</b><span>Du hast gefragt und gewartet. Er hat entschieden.</span>', 'ly-t-herz'); }
        else S.merke.hundZuSchnell = (S.merke.hundZuSchnell || 0) + 1;
      } else {
        const n = S.merke.hundBesuche = (S.merke.hundBesuche || 0) + 1;
        hund.freude(); await erz(HUND_MOMENTE[n % HUND_MOMENTE.length]);
        if (n === 5) ui.toast('<b>🐕 Fünfmal bei Bonbon</b><span>Manche Pausen sind am besten mit Hund.</span>', 'ly-t-ent');
      }
      setTimeout(() => missionTank('sitzen'), 0);
    } finally {
      ui.dialogZu(); ui.handyBild(null); imGespraech = false; input.setEnabled(true); steuerung.frei = true; steuerung.fokus = null; sperreBis = performance.now() + 600; sichern();
    }
  }
  // Gespräch mit einem Stammgast: einmal je Kapitel eine neue Szene, sonst ein kurzer Satz
  // ---------- Situationen (situationen.js): Lichtung, Épicerie – eigene Gespräche mit Abblende, Folgen, Nachrichten ----------
  const sitApi = () => ({
    sag: async (wer, t) => {
      const L = SIT_LEUTE[wer] || STAMM.find((q) => q.id === wer);
      const w = wer === 'zu' ? { wer: 'Ein paar Leute', farbe: '#5b6472' } : CHAT_NAMEN[wer] ? { wer: '📱 ' + CHAT_NAMEN[wer], farbe: '#5b6472' } : L ? { wer: L.stumm ? 'Jemand' : L.name, farbe: L.farbe } : sprecher(wer === 'du' ? 'du' : wer === 'e' ? 'erzaehler' : wer);
      const x = statisten.find((q) => q.d.sitPerson === wer && !q.weg) || statisten.find((q) => q.d.stamm === wer && !q.weg && q.f.group.visible && steuerung.pos.distanceTo(q.f.group.position) < 8);
      // Gesprächskamera wie in der Geschichte: über die Schulter auf die Person, die spricht; sprichst du, schaut die Kamera dich an
      if (x) steuerung.fokus = x.f.group.position;
      steuerung.gegenSchuss = wer === 'du' && !!steuerung.fokus;
      if (x && x.f.redet) x.f.redet(true);
      { const g = gesteZu(t), f = wer === 'du' ? spieler : x && x.f; if (g && f && f.geste) setTimeout(() => f.geste(g), 250); }
      if (spieler && spieler.redet) spieler.redet(wer === 'du');
      await ui.sprich({ ...w, text: ersetze(t) });
      if (x && x.f.redet) x.f.redet(false);
    },
    wahl: (o) => ui.waehle(o),
    blende: async (t) => { ui.dialogZu(); await ui.blende(t); await new Promise((r) => setTimeout(r, 1400)); await ui.blendeAus(300); },
    merke: (k, v = true) => { S.merke[k] = v; sichern(); },
    m: () => S.merke,
    nachricht: (von, t) => { (S.merke.nachrichten = S.merke.nachrichten || []).push([von, t]); },
    teleport: (ort) => { const o = welt.orte[ort]; if (o) { steuerung.fokus = null; steuerung.gegenSchuss = false; steuerung.teleport(o.x, o.z, o.yaw); } },
    deko: (n, an) => { if (DORF_DEKO[n]) DORF_DEKO[n].visible = an; },
    ton: (n) => (['vogel', 'spruehen', 'dose'].includes(n) ? audio.play(n) : ton(n)),
  });
  async function sitGespraech(fn, gp) {
    if (imGespraech) return;
    dbgG('SIT'); imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null); if (gp) steuerung.fokus = gp;
    try { await fn(); } finally {
      ui.dialogZu(); ui.handyBild(null); imGespraech = false; input.setEnabled(true); steuerung.frei = true; steuerung.fokus = null; steuerung.gegenSchuss = false; if (spieler && spieler.redet) spieler.redet(false); sperreBis = performance.now() + 900; sichern(); sitSichtbarkeit();
    }
  }
  let sitLaeuft = false;
  async function sitStart(id) {
    if (sitLaeuft) return; sitLaeuft = true; ui.pauseImDialog = true;
    if (!S.merke.sitPauseTipp) { S.merke.sitPauseTipp = true; ui.toast('<b>⏸ Kurz raus geht immer</b><span>Wenn es zu viel wird: ⏸ tippen (oder P). Auch mitten im Gespräch.</span>'); }
    try {
      await sitGespraech(async () => {
        const a = sitApi(), kap = (SCHRITTE[S.schritt] || {}).kap || 1;
        await SIT_FN[id](a);
        // Gefühle benennen: kurz nachspüren, keine richtige oder falsche Antwort (steht danach im Journal-Rückblick)
        const gf = await ui.waehle(['😌 Erleichtert', '💪 Ein bisschen stolz', '😕 Gemischt. Unsicher.', '😔 Mies'], 'Kurz durchatmen. Wie geht’s dir gerade damit?', { fest: true });
        S.merke['gefuehl_' + id] = ['erleichtert', 'ein bisschen stolz', 'gemischt', 'mies'][gf];
        await a.sag('e', ['(Erleichtert. Das darf sich gut anfühlen.)', '(Stolz sein ist erlaubt. Auch leise.)', '(Gemischt ist normal. Beides darf da sein.)', '(Mies ist ein Signal. Reden hilft: Herr Kuedes, 116 111.)'][gf]);
        S.merke.sitWeg = { ...(S.merke.sitWeg || {}), [id]: S.schritt }; S.merke['sitKap_' + id] = kap;
        if (!S.merke['sit_' + id]) S.merke['sit_' + id] = 'erlebt';
        S.merke.situationen = (S.merke.situationen || 0) + 1;
        const [ic, ti, tx] = SZENEN[id].titel;
        ui.toastLeise('<b>' + ic + ' Erlebt: ' + ti + '</b><span>' + tx + '</span>', 'ly-t-ent');
      });
    } finally { sitLaeuft = false; ui.pauseImDialog = false; }
  }
  function sitZonen(p) {
    if (!S || !laeuft || imGespraech || probe || steuerung.brett || gesperrt() || !risikoAn()) return;
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1;
    const sid = (SCHRITTE[S.schritt] || {}).id;
    for (const z of SIT_ZONEN) if (sitOffen(z.id, kap, S.merke || {}, sid, uhrJetzt) && Math.hypot(p.x - z.x, p.z - z.z) < z.r) { sitStart(z.id); return; }
  }
  async function sitRede(x) {
    const id = x.d.sitPerson, kap = (SCHRITTE[S.schritt] || {}).kap || 1, gp = x.f.group.position;
    const sz = SIT_LEUTE[id].szene;
    if (sz && sitOffen(sz, kap, S.merke, (SCHRITTE[S.schritt] || {}).id, uhrJetzt) && risikoAn()) return sitStart(sz);
    await sitGespraech(async () => {
      const a = sitApi();
      if (id === 'lisette' && S.merke.sit_laden === 'geklaut' && !S.merke.zurueckgebracht) {
        const w = await a.wahl(['Die Gummibärchen bezahlen. Ehrlich sagen.', '„Moien!“ (Nur Hallo sagen.)']);
        if (w === 0) { await zurueckbringen(a); S.merke.zurueckKap = kap; ui.toast('<b>🧾 Wiedergutgemacht</b><span>Zurückkommen braucht Mut. Du hattest ihn.</span>', 'ly-t-ent'); return; }
      }
      const pool = sitSaetze(id, S.merke), n = (S.merke['sitn_' + id] = (S.merke['sitn_' + id] || 0) + 1);
      await a.sag(id, pool[n % pool.length]);
    }, gp);
  }

  async function stammRede(x) {
    const st = STAMM.find((q) => q.id === x.d.stamm); if (!st || imGespraech) return;
    const kap = (SCHRITTE[S.schritt] || {}).kap || 1, sitzt = x.d.steht && x.d.steht[3] === 'sitzt', gp = x.f.group.position, p = steuerung.pos;
    imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null); steuerung.fokus = gp;
    if (!sitzt) { x.f.group.rotation.y = Math.atan2(p.x - gp.x, p.z - gp.z); x.f.spiele('Interact', { tempo: 0.55 }); }
    const neuBekannt = !S.merke['stk_' + st.id];
    try {
      const sz = stammSzene(st, kap, S.merke, x.planSaetze);
      const spiel = async (zeilen) => {
        for (const z of zeilen) {
          if (Array.isArray(z)) {
            const [w, t] = z;
            const wer = w === 's' ? { wer: st.name, farbe: st.farbe } : sprecher(w === 'du' ? 'du' : 'erzaehler');
            if (w === 's' && x.f.redet) x.f.redet(true);
            await ui.sprich({ ...wer, text: ersetze(t) });
            if (x.f.redet) x.f.redet(false);
          } else if (z && z.wahl) {
            const i = await ui.waehle(z.wahl.map((o) => o.t)), o = z.wahl[i] || z.wahl[0];
            if (o.merke) { const [k, v] = o.merke.split('='); S.merke[k] = v != null ? Number(v) : true; }
            if (o.dann) await spiel(o.dann);
          }
        }
      };
      await spiel(sz.zeilen);
      if (sz.neu) { S.merke[sz.key] = true; S.merke.stammBesuche = (S.merke.stammBesuche || 0) + 1; }
      if (neuBekannt) { S.merke['stk_' + st.id] = true; ui.toastLeise('<b>⭐ Stammgast: ' + st.name + '</b><span>Immer hier. Jede Woche gibt es etwas Neues.</span>', 'ly-t-ent'); }
    } finally {
      ui.dialogZu(); if (x.f.redet) x.f.redet(false);
      const h = x.d.steht && x.d.steht[3]; if (h === 'redet') x.f.spiele('Interact', { tempo: 0.35 }); else if (h === 'handy') { x.f.spiele('Idle_Neutral'); if (x.f.pose) x.f.pose('handy', 1e6); } else if (h !== 'sitzt') x.f.spiele('Idle');
      if (x.d.steht && !sitzt) x.f.group.rotation.y = x.d.steht[2];
      imGespraech = false; input.setEnabled(true); steuerung.frei = true; steuerung.fokus = null; sperreBis = performance.now() + 600; sichern();
    }
  }
  async function aktion(i) {
    setTimeout(() => missionTank(i.tu), 0);
    if (i.tu === 'sitzen') { await ia.tu(i); sperreBis = performance.now() + 350; return; }
    if (i.tu === 'hund') { await hundBesuch(); return; }
    if (i.tu === 'eiswagen') { await eiswagenBesuch(); return; }
    if (i.tu === 'tier') {   // eigenes Haustier: freut sich, kleiner Satz
      const t = gdDing(S.garderobe.an.tier), name = t ? t.name.split('„')[1].replace('“', '') : 'Dein Tier';
      const SATZ = { ratte: ['putzt sich die Schnurrhaare.', 'schnuppert an deiner Hand.', 'macht einen Freudensprung.'], frettchen: ['hüpft seitlich. Das heißt: Spielen!', 'macht leise „dook dook“.', 'rollt sich einmal um.'], igel: ['schnauft zufrieden.', 'zeigt die Nase. Mutig.', 'rollt sich halb ein. Und wieder auf.'], hamster: ['stopft die Backen voll. Womit?', 'putzt sich das Gesicht.', 'schaut dich mit Knopfaugen an.'], schildkroete: ['streckt langsam den Kopf raus.', 'blinzelt. Sehr langsam.', 'macht einen Schritt. Rekord!'] };
      const l = SATZ[t ? t.wert : 'ratte'] || SATZ.ratte; S.merke.tierStreicheln = (S.merke.tierStreicheln || 0) + 1;
      haustier.freu(); ton('pling'); vib(10); ui.toast('<b>' + (t ? t.sy : '🐾') + ' ' + name + '</b><span>' + name + ' ' + l[S.merke.tierStreicheln % l.length] + '</span>'); sperreBis = performance.now() + 900; sichern(); return;
    }
    if (i.tu === 'statist' && i.st.d.stamm) { await stammRede(i.st); return; }
    if (i.tu === 'statist' && i.st.d.sitPerson) { await sitRede(i.st); return; }
    if (i.tu === 'statist') { gruss(i.st); sperreBis = performance.now() + 1200; return; }
    if (i.tu === 'zufall') { imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null);
      try { await zufall.tu(); } finally { ui.dialogZu(); imGespraech = false; input.setEnabled(true); steuerung.frei = true; sperreBis = performance.now() + 500; } return; }
    // Minispiele in der Welt (eigene Steuerung, enden bei einem Gespräch): nicht als Gespräch behandeln – sonst enden sie sofort
    if (['skate', 'volley', 'elfmeter', 'dosen', 'kicker', 'billard', 'schneemann', 'schneeSetzen'].includes(i.tu)) { ui.hinweis(null); await ia.tu(i); sperreBis = performance.now() + 500; return; }
    dbgG('IA ' + i.tu); imGespraech = true; input.setEnabled(false); steuerung.frei = false; ui.hinweis(null); vib(12);
    try { await ia.tu(i); } finally { imGespraech = false; input.setEnabled(true); steuerung.frei = true; sperreBis = performance.now() + 350; }
  }

  // ---------- Schleife ----------
  let laufZeit = 0, spielerBlickV = null, hsPartner = null;
  // Steuerung lernen beim Tun (AAA: Hinweise genau dann, wenn sie passen – jeder nur einmal, dann gemerkt)
  let freiZeit = 0, stillZeit = 0, zielSchrittAlt = -1, zielZeit = 0, spielZeit = 0, pauseErinnert = false;
  const tipp = (id, html) => { if (!S || !S.merke || S.merke['tipp_' + id]) return; if (SCHRITTE[S.schritt] && SCHRITTE[S.schritt].ruhig && !S.fertig) return; S.merke['tipp_' + id] = true; ui.toast('<b>💡 Tipp</b><span>' + html + '</span>'); };
  function tippTick(dt) {
    if (!laeuft || !S || imGespraech || ui.ebeneArt() || foto || steuerung.brett || !steuerung.frei) return;   // keine Tipps in Minispielen
    freiZeit += dt;
    if (steuerung.laeuft) stillZeit = 0; else stillZeit += dt;
    if (freiZeit > 25 && (TOUCH ? steuerung.tempo < 3.5 : true) && laufZeit > 6) tipp('rennen', TOUCH ? 'Joystick ganz nach außen schieben = rennen.' : 'Umschalt halten = langsam gehen. Ohne Umschalt rennst du (im Gang lieber nicht vor Lehrkräften 😉).');
    if (freiZeit > 90) tipp('journal', TOUCH ? '☰ oben rechts: Journal mit Freundschaften, Stärken und Entdeckungen.' : 'Tab = Journal: Freundschaften, Stärken, Entdeckungen.');
    spielZeit += dt;
    if (spielZeit > 45 * 60 && !pauseErinnert) { pauseErinnert = true; ui.toast('<b>🌿 Kleine Pause?</b><span>Du spielst seit 45 Minuten. Schau 20 Sekunden aus dem Fenster, streck dich. Das Spiel wartet.</span>'); }
    if (freiZeit > 150) tipp('emotes', TOUCH ? '🙌 unten rechts: Emotes – Daumen hoch, Klatschen, Tanzen. Weitere verdienst du.' : 'X = Emote-Rad: Daumen hoch, Klatschen, Tanzen. Weitere verdienst du.');
    if (freiZeit > 200) tipp('foto', TOUCH ? '📷 oben: Fotomodus. Pose wählen, Filter, speichern.' : 'C = Fotomodus. Pose wählen, Filter, speichern.');
    if (spruchWer && spruchWer.d && spruchWer.d.steht && Math.hypot(spruchWer.f.group.position.x - steuerung.pos.x, spruchWer.f.group.position.z - steuerung.pos.z) < 5) tipp('winken', TOUCH ? 'Lange auf die Person tippen oder 👋 = winken.' : 'H = winken. Manche winken zurück.');
    // Lange kein Fortschritt im aktuellen Auftrag: Ziel-Box pulsiert und ein sanfter Hinweis (nicht nervig: einmal je Auftrag)
    if (S.schritt !== zielSchrittAlt) { zielSchrittAlt = S.schritt; zielZeit = 0; }
    zielZeit += dt;
    if (zielZeit > 75 && !S.fertig && !S.merke['tippZiel_' + S.schritt]) { S.merke['tippZiel_' + S.schritt] = true; ui.auftragPuls && ui.auftragPuls(); ui.toast('<b>🧭 Wohin?</b><span>Oben links steht dein Ziel. Der gelbe Pfeil am Rand zeigt die Richtung. ☰ → „Was soll ich tun?“ hilft auch.</span>'); }
  }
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
  let sommerAn = false;   // Kapitel 9–10: Eiswagen
  // Schnitzeljagd (schatzsuche.js): Lina schickt ab Kapitel 2 den ersten Hinweis aufs Handy; Rätsel stehen unter dem Auftrag
  const jagd = createSchatzsuche({ scene });
  let jagdUhr = 0, jagdInit = false, jagdStill = false;
  function jagdAnzeige() {
    const j = S && S.merke && S.merke.jagd;
    if (!j || j.fertig) { ui.neben && ui.neben(null); jagd.zeige(null); return; }
    const st = JAGD[j.i]; jagd.zeige(st);
    ui.neben && ui.neben('🗺️ <b>Schnitzeljagd ' + (j.i + 1) + '/' + JAGD.length + '</b> · ' + st.raetsel + (j.tipp ? ' <i>(' + st.ort + ')</i>' : ''));
  }
  function jagdTick(dt) {
    jagd.tick(dt, camera);
    if (!S || !S.merke || !laeuft) return;
    if (!jagdInit) { jagdInit = true; jagdAnzeige(); }
    const j = S.merke.jagd, lina = (LEUTE.lina && LEUTE.lina.name) || 'Lina';
    if (!j) {   // Start: ab Kapitel 2, in freier Zeit, nicht während eines Botengangs oder Gesprächs
      jagdUhr += dt;
      if (jagdUhr < 45 || imGespraech || ui.ebeneArt() || foto || botengang.aktiv() || S.pult || !steuerung.frei || performance.now() < sperreBis + 15000 || performance.now() < schwerBis || ((SCHRITTE[S.schritt] || {}).kap || 1) < 2) return;   // nur in wirklich freier Zeit, nie zwischen zwei Szenen
      S.merke.jagd = { i: 0, zeit: 0, tipp: false, fertig: false };
      (S.merke.nachrichten = S.merke.nachrichten || []).push([lina, 'Ich hab Zettel im Dorf versteckt. Schnitzeljagd! 🗺️'], [lina, 'Hinweis 1: ' + JAGD[0].raetsel]);
      nachrichtenRein(); sichern(); jagdAnzeige(); return;
    }
    // Im Rot-Modus (Steuerpult an) verschwindet die Anzeige – sie kommt danach wieder
    const still = !!S.pult; if (still !== jagdStill) { jagdStill = still; if (still) ui.neben && ui.neben(null); else jagdAnzeige(); }
    if (j.fertig || imGespraech || still) return;
    j.zeit = (j.zeit || 0) + dt;
    if (!j.tipp && j.zeit > TIPP_NACH && !ui.ebeneArt()) { j.tipp = true; ui.toastLeise('<b>📱 ' + lina + '</b><span>Tipp: bei ' + JAGD[j.i].ort + '. Schau auf die Karte (M).</span>'); sichern(); jagdAnzeige(); }
    const p = steuerung.pos, r = jagdFund(j, p.x, p.z);
    if (!r) return;
    ton('pling'); vib(20);
    if (r.fertig) {
      (S.merke.nachrichten = S.merke.nachrichten || []).push([lina, '✅ Alle Zettel gefunden! Der Entdeckerhut ist für dich. 🧭']);
      nachrichtenRein(); herz('lina', 1); setTimeout(() => jetons(5, 'Schnitzeljagd'), 1800);
      ui.toast('<b>🧭 Schnitzeljagd geschafft!</b><span>Alle ' + JAGD.length + ' Zettel. ' + lina + ' freut sich.</span>', 'ly-t-ent'); ton('melodie2');
    } else ui.toast('<b>🗺️ Zettel gefunden! (' + j.i + '/' + JAGD.length + ')</b><span>' + r.naechste.raetsel + '</span>', 'ly-t-ent');
    sichern(); jagdAnzeige();
  }
  const pfuetzen = createPfuetzen({ scene, steuerung, tex: TEX_RUND, ton: (a) => ton(a), onPlatsch: () => {
    if (!S || !S.merke) return; S.merke.pfuetzen = (S.merke.pfuetzen || 0) + 1; vib(15);
    if (!S.merke.pfuetzenTipp) { S.merke.pfuetzenTipp = 1; sichern(); ui.toast('<b>💦 Platsch!</b><span>Nasse Schuhe gibt es im Spiel nicht. Nochmal!</span>', 'ly-t-ent'); }
  } });
  const staubMat = new THREE.PointsMaterial({ size: 0.03, map: TEX_RUND, color: 0xfff1d0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const staub = new THREE.Points(staubGeo, staubMat); staub.frustumCulled = false; staub.visible = false; scene.add(staub);
  let staubT = 0;
  // Lebendige Welt: Wer im Haus an einer Lehrkraft vorbeirennt, wird ermahnt – freundlich, mit Persönlichkeit, höchstens
  // alle 45 Sekunden (Systeme, die auf den Spieler reagieren, statt nur Kulisse zu sein).
  const GANG_SPRUCH = { hoffmann: ['Hé! Doucement! Das ist kein Sportfest.', 'Langsam! Ich hab noch Kaffee in der Hand.'], kaya: ['Hey, Tempo raus. Die Treppe läuft nicht weg.', 'Rennen im Gang? Dein Puls sagt danke.'],
    mesenberg: ['Langsam. Wer rennt, sieht nichts.'], rantini: ['Pas de course dans le couloir!', 'Rennen? Gerne. Draußen.'], weber: ['Nicht rennen! Ich hab hier gerade gewischt.'],
    kremer: ['Langsam, sonst landest du in der Suppe!'], sommer: ['Schöner Sprint! Aber bitte auf dem Platz.'], laurent: ['Chut! Und langsam. Beides.'] };
  let gangPause = 25;
  function gangRegel(dt) {
    gangPause -= dt;
    if (gangPause > 0 || !laeuft || !S || imGespraech || steuerung.brett || steuerung.tempo < 4.2) return;
    const p = steuerung.pos, r = welt.raumBei(p.x, p.z); if (!r || !/gang|halle/.test(r.id)) return;
    for (const [id, l] of Object.entries(leute)) {
      if (!GANG_SPRUCH[id] || !l.f.group.visible || Math.hypot(l.pos.x - p.x, l.pos.z - p.z) > 7) continue;
      const T = GANG_SPRUCH[id]; blase({ f: l.f, d: {} }, T[Math.floor(Math.random() * T.length)], 2800); gangPause = 45; return;
    }
  }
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
  // Deko je Monat (requisiten.js, plaetze mit saison): Kürbisse im Oktober, Weihnachten im Dezember, Winter bis Februar
  const DEKO_KAP = { herbst: [1, 2, 3], halloween: [], weihnacht: [4], winter: [4, 5, 6], fruehling: [], sommer: [7, 8, 9, 10] };   // Kalender der Storyline 7e (K3 November: Laub, K4 Dezember: Frost und Schnee)
  let dekoKap = -1;
  // Eisbahn auf dem Marktplatz im Winter (Kapitel 5–6): glattes Eis, Bande mit zwei Durchgängen (Weg vom Jugendhaus),
  // Schild, Lichterkette. Darauf rutscht man mit Schwung (steuerung.glatt); die Figur macht Schlittschuh-Bewegungen.
  const EIS = { x0: 41.6, x1: 55.8, z0: 114.2, z1: 124.6, tor0: 117.3, tor1: 120.3 };   // Norden frei lassen: Gang zu den Marktständen (Botengang)
  const eisbahn = new THREE.Group(); eisbahn.name = 'eisbahn'; eisbahn.visible = false; scene.add(eisbahn);
  const eisBande = [];
  {
    const eis = new THREE.Mesh(new THREE.PlaneGeometry(EIS.x1 - EIS.x0, EIS.z1 - EIS.z0), new THREE.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.18, metalness: 0, emissive: '#a9d4f0', emissiveIntensity: 0.35 }));
    eis.rotation.x = -Math.PI / 2; eis.position.set((EIS.x0 + EIS.x1) / 2, 0.065, (EIS.z0 + EIS.z1) / 2); eis.receiveShadow = true; eisbahn.add(eis);
    // Kratzspuren auf dem Eis (helle Bögen)
    const spur = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false });
    for (let i = 0; i < 9; i++) { const r = 1.5 + i * 0.55, b = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.03, 40, 1, i * 0.7, 1.6 + (i % 3) * 0.5), spur); b.rotation.x = -Math.PI / 2; b.position.set(48.7 + (i % 2 ? 1.2 : -1.1), 0.07, 119 + (i % 3 - 1) * 0.8); eisbahn.add(b); }
    const weiss = new THREE.MeshLambertMaterial({ color: '#f4f4f0' }), rot = new THREE.MeshLambertMaterial({ color: '#e0384f' });
    const brett = (x0, x1, z0, z1) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.45, z1 - z0), weiss); b.position.set((x0 + x1) / 2, 0.225, (z0 + z1) / 2); b.castShadow = true; eisbahn.add(b);
      const r = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.02, 0.05, z1 - z0 + 0.02), rot); r.position.set((x0 + x1) / 2, 0.45, (z0 + z1) / 2); eisbahn.add(r);
      eisBande.push({ x0, x1, z0, z1, y0: 0, y1: 0.45 });
    };
    const D = 0.08;
    brett(EIS.x0 - D, EIS.x1 + D, EIS.z0 - D, EIS.z0); brett(EIS.x0 - D, EIS.x1 + D, EIS.z1, EIS.z1 + D);
    for (const x of [EIS.x0 - D, EIS.x1]) { brett(x, x + D, EIS.z0, EIS.tor0); brett(x, x + D, EIS.tor1, EIS.z1); }
    // Schild über dem Eingang (Seite Jugendhaus) mit zwei Pfosten
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d');
    g.fillStyle = '#2f6db0'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116);
    g.fillStyle = '#ffffff'; g.font = 'bold 66px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❄ EISBAHN ❄', 256, 68);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const schildM = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
    schildM.position.set(EIS.x0 - 0.05, 2.35, (EIS.tor0 + EIS.tor1) / 2); schildM.rotation.y = -Math.PI / 2; eisbahn.add(schildM);
    const pfosten = new THREE.MeshLambertMaterial({ color: '#2b2f3a' });
    for (const z of [EIS.tor0, EIS.tor1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.65, 8), pfosten); p.position.set(EIS.x0 - 0.04, 1.32, z); eisbahn.add(p); }
    // Lichterkette an der langen Seite (bunte Kugeln, leuchten auch am Abend)
    // Lichterkette als eine Punktwolke (ein Zeichenaufruf statt 62 Kugeln)
    const farben = ['#ffd166', '#ff7ac8', '#7CFC9A', '#5ec8ff'], lp = [], lc = [], c = new THREE.Color();
    for (const z of [EIS.z0 - 0.04, EIS.z1 + 0.04]) for (let i = 0; i <= 30; i++) {
      lp.push(EIS.x0 + (i / 30) * (EIS.x1 - EIS.x0), 2.1 - Math.sin((i / 30) * Math.PI * 3) ** 2 * 0.3, z); c.set(farben[i % 4]); lc.push(c.r, c.g, c.b);
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
    eisbahn.add(new THREE.Points(lg, new THREE.PointsMaterial({ size: 0.16, map: TEX_RUND, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })));
    for (const x of [EIS.x0, (EIS.x0 + EIS.x1) / 2, EIS.x1]) for (const z of [EIS.z0 - 0.04, EIS.z1 + 0.04]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), pfosten); p.position.set(x, 1.1, z); eisbahn.add(p); }
  }
  steuerung.glatt = (x, z) => eisbahn.visible && x > EIS.x0 && x < EIS.x1 && z > EIS.z0 && z < EIS.z1;
  // Sommer (Kapitel 9–10): Eiswagen auf dem Marktplatz – weiß-rosa Wagen, Sonnenschirm, Schild, Eisbehälter unter Glas
  const eiswagen = new THREE.Group(); eiswagen.name = 'eiswagen'; eiswagen.visible = false; eiswagen.position.set(48, 0, 116.0); scene.add(eiswagen);
  {
    const weiss = new THREE.MeshLambertMaterial({ color: '#fbf7f0' }), rosa = new THREE.MeshLambertMaterial({ color: '#ff8fc0' }), dunkel = new THREE.MeshLambertMaterial({ color: '#2b2f3a' });
    const kiste = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 0.85), weiss); kiste.position.y = 0.62; kiste.castShadow = true; eiswagen.add(kiste);
    for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.85, 0.86), rosa); st.position.set(-0.68 + i * 0.34, 0.62, 0); eiswagen.add(st); }
    const glas = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.6), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.45, roughness: 0.05 })); glas.position.y = 1.13; eiswagen.add(glas);
    ['#ff8fb0', '#7a4a2a', '#9ed36a', '#fff27a', '#f4efe6', '#c58cff'].forEach((c, i) => { const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshLambertMaterial({ color: c })); k.scale.y = 0.6; k.position.set(-0.6 + i * 0.24, 1.08, 0); eiswagen.add(k); });
    for (const x of [-0.6, 0.6]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16), dunkel); r.rotation.x = Math.PI / 2; r.position.set(x, 0.2, 0.44); eiswagen.add(r); }
    const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), dunkel); stange.position.set(0.7, 1.2, -0.3); eiswagen.add(stange);
    const schirm = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.45, 12, 1, true), new THREE.MeshLambertMaterial({ color: '#ffd166', side: THREE.DoubleSide })); schirm.position.set(0.7, 2.45, -0.3); eiswagen.add(schirm);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d');
    g.fillStyle = '#ff8fc0'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = 'bold 60px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🍦 GLACE · EIS', 256, 66);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const sch = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.37), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sch.position.set(0, 0.62, 0.432); eiswagen.add(sch);
  }
  const eiswagenBox = { x0: 47.1, x1: 48.9, z0: 115.55, z1: 116.45, y0: 0, y1: 1.2 };
  const eisbahnZeigen = (an) => { eisbahn.visible = an; steuerung.extraBoxen = an ? eisBande : []; };
  const extraNeu = () => { steuerung.extraBoxen = [...(eisbahn.visible ? eisBande : []), ...(sommerAn ? [eiswagenBox] : []), ...(tuer104Zu ? [tuer104Box] : [])]; };
  // Kapitel 4: Saal 1.04 bekommt eine Tür mit Glasfenster (sonst sind Klassentüren offene Durchgänge). In der Pause am Montag
  // und während des Tests ist sie zu. Am Glas klebt von Montag bis Mittwoch ein gelber Zettel mit einem Loch, unten links, auf
  // Sitzhöhe (Spur). Gegenüber im Gang hängt das grüne Notausgang-Schild – es spiegelt sich im Türglas (Foto von 8:34, Kapitel 8).
  const TUER104 = { x0: -21.65, x1: -20.35, z: -18 };
  const tuer104 = new THREE.Group(); tuer104.position.set(TUER104.x0 + 0.02, 0, TUER104.z); scene.add(tuer104);
  let tuer104Zu = false, tuer104W = (Math.PI / 2) * 0.96;
  const tuer104Box = { x0: TUER104.x0, x1: TUER104.x1, z0: TUER104.z - 0.12, z1: TUER104.z + 0.12, y0: 0, y1: 2.4 };
  const zettel104 = (() => {
    const holz = new THREE.MeshLambertMaterial({ color: '#8a6a4a' }), B = 1.26, H = 2.4;
    for (const [a0, a1, y0, y1] of [[0, B, 0, 0.95], [0, B, 1.85, H], [0, 0.16, 0.95, 1.85], [0.66, B, 0.95, 1.85]]) {   // Türblatt um das Fenster
      const m = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, y1 - y0, 0.045), holz); m.position.set((a0 + a1) / 2, (y0 + y1) / 2, 0); tuer104.add(m);
    }
    const glas = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.02), new THREE.MeshLambertMaterial({ color: '#bfe3f2', transparent: true, opacity: 0.26, depthWrite: false }));
    glas.position.set(0.41, 1.4, 0); tuer104.add(glas);
    const griff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), new THREE.MeshLambertMaterial({ color: '#c9ced6' }));
    griff.position.set(1.1, 1.05, 0.05); tuer104.add(griff); const griff2 = griff.clone(); griff2.position.z = -0.05; tuer104.add(griff2);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    g.fillStyle = '#f5d442'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(0, 0, 64, 7);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(32, 37, 11, 0, Math.PI * 2); g.fill();
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const z = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5 }));
    z.position.set(0.25, 1.06, 0.034); z.visible = false; z.name = 'zettel104'; tuer104.add(z);
    return z;
  })();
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
  function tuer104Tick(dt) {
    const st = S && SCHRITTE[S.schritt], id = st && st.id, m = (S && S.merke) || {};
    const zu = id === 'k4_hof' || (id === 'k4_test' && !!m.k4TuerZu);
    if (zu !== tuer104Zu) { tuer104Zu = zu; extraNeu(); }
    tuer104W += ((zu ? 0 : (Math.PI / 2) * 0.96) - tuer104W) * Math.min(1, dt * 3); tuer104.rotation.y = tuer104W;
    zettel104.visible = !!st && st.kap === 4 && ['k4_morgen', 'k4_ampel', 'k4_hof', 'k4_test'].includes(id) && (!m.k4ZettelWeg || id === 'k4_test');   // abgerissen: Kenan klebt Mittwoch 8:31 neu
  }
  // Annexe News an der Pinnwand: jede Woche eine neue Ausgabe; Zoés Umfrage-Ergebnis mit deiner Antwort
  const KURZ_NOTIERT = { 1: 'Die Hallenuhr geht drei Minuten nach. Fernand arbeitet dran. Seit 1998.', 2: 'Coding-Club sucht Testpersonen. Informatik, mittwochs 13 Uhr.',
    3: 'Nach dem Sportfest fehlen zwei orange Hütchen. Hinweise an Fernand.', 4: 'Bonbon hat Geburtstag. Leckerli nur über die SePAS!', 5: 'Bandprobe: Noor und Gilles suchen immer noch einen Bass.',
    6: 'Lou bewertet jetzt auch Menschen. Bisher nur gute Noten.', 7: 'Paulo bringt Karotten. Fernand isst sie. Mittags im Hinterhof.', 8: 'Gerumpel im Informatikraum: Der Roboter sagt jetzt „HALLO MENSCH“.',
    9: 'Tiagos Spiel ist fast fertig. Version 0.9. Wer testet?', 10: 'Schulfest: Noor am Schlagzeug, Gilles singt. Erste Reihe freihalten!' };
  const ZEITUNG_TITEL = { 1: 'Willkommen, neue 7ème!', 2: 'Talenttag: Wer wackelt mit den Ohren?', 3: 'Sportfest: Alle sind angekommen', 4: 'Test-Woche: 5 Tipps gegen Stress',
    5: 'De Kleeschen kommt am 6.!', 6: 'Fuesend in der Aula', 7: 'Praktikum: Was wir gelernt haben', 8: 'Fake oder echt? 3 Fragen', 9: 'Schlaf-Spezial', 10: 'Letzte Ausgabe: Danke!' };
  const zeitung = (() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 680;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.set(-7.755, 1.75, -9.2); m.rotation.y = Math.PI / 2; scene.add(m);
    return { cv, tex };
  })();
  function zeitungNeu(kap) {
    const g = zeitung.cv.getContext('2d'), W = 512;
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, 680); g.fillStyle = '#e85d75'; g.fillRect(0, 0, W, 96);
    g.fillStyle = '#fff'; g.font = 'bold 54px system-ui'; g.textAlign = 'center'; g.fillText('ANNEXE NEWS', W / 2, 64);
    g.fillStyle = '#2b3a55'; g.font = '22px system-ui'; g.fillText('Ausgabe ' + kap + ' · ' + (MONAT[kap] || ''), W / 2, 130);
    const zeilen = (t, y, px, max = 22) => { g.font = px; const w = t.split(' '); let z = ''; for (const x of w) { if ((z + ' ' + x).trim().length > max) { g.fillText(z.trim(), W / 2, y); y += parseInt(px.match(/(\d+)px/)[1], 10) + 8; z = x; } else z += ' ' + x; } if (z.trim()) { g.fillText(z.trim(), W / 2, y); y += 40; } return y; };
    g.fillStyle = '#2b2b33'; let y = zeilen(ZEITUNG_TITEL[kap] || 'Neues aus der Annexe', 190, 'bold 38px system-ui', 20);
    g.fillStyle = '#c9ccd2'; g.fillRect(40, y, W - 80, 3); y += 50;
    const v = kap - 1, a = S && S.merke ? S.merke['zoe_' + v] : null;
    const U = { 1: ['Ein Wort für die Annexe?', ['Groß', 'Laut', 'Eigentlich okay'], [31, 44, 25]], 2: ['Gruppenchat oder Gruppenarbeit?', ['Gruppenchat', 'Gruppenarbeit', 'Beides'], [48, 21, 31]], 3: ['Sportfest: mitmachen?', ['Mitmachen', 'Zuschauen', 'Snacks verkaufen'], [52, 30, 18]],
      4: ['Handy pro Tag?', ['Unter zwei', 'Zwei bis vier', 'Mehr'], [17, 46, 37]], 5: ['Was zählt im Dezember?', ['Ferien', 'Geschenke', 'Leute treffen'], [44, 19, 37]], 6: ['Welchen Satz öfter hören?', ['„Gut gemacht.“', '„Ich hör dir zu.“', '„Pizza ist da.“'], [33, 29, 38]],
      7: ['Wo sitzt du in der Kantine?', ['Am Fenster', 'Bei meinen Leuten', 'Egal'], [24, 58, 18]], 8: ['Glaubst du, was online steht?', ['Fast nie', 'Manchmal', 'Kommt drauf an'], [21, 47, 32]], 9: ['Was hilft beim Einschlafen?', ['Musik', 'Mit wem reden', 'Nichts'], [41, 23, 36]] };
    if (U[v]) {
      g.fillStyle = '#e85d75'; g.font = 'bold 26px system-ui'; g.fillText('UMFRAGE DER LETZTEN WOCHE', W / 2, y); y += 40;
      g.fillStyle = '#2b3a55'; y = zeilen(U[v][0], y, '26px system-ui', 30) + 6;
      U[v][1].forEach((o, i) => { const p = U[v][2][i]; g.fillStyle = a === i ? '#e85d75' : '#9fb3c8'; g.fillRect(60, y - 22, (W - 220) * p / 60, 28); g.fillStyle = '#2b2b33'; g.textAlign = 'left'; g.font = (a === i ? 'bold ' : '') + '22px system-ui'; g.fillText(o + ' · ' + p + ' %' + (a === i ? '  ← du' : ''), 64, y + 34); g.textAlign = 'center'; y += 74; });
    } else { g.fillStyle = '#5b6472'; g.font = 'italic 24px system-ui'; g.fillText('Mach mit! Zoé fragt in der Halle.', W / 2, y + 20); }
    // Kurz notiert: Neues von den Stammgästen – manches reagiert auf das, was du getan hast
    const m = (S && S.merke) || {};
    const kurz = m.zurueckKap && (kap === m.zurueckKap || kap === m.zurueckKap + 1) ? 'Épicerie: Jemand kam zurück und hat bezahlt. Tante Lisette sagt: Respekt.'
      : m.sit_graffiti === 'kiesser' && kap > (m.sitKap_graffiti || 99) ? 'Neubau: Die große Wand bekommt Farbe. Ein 5ème zeichnet vor.'
      : (m.sit_witz === 'gefragt' || m.sit_witz === 'geholfen') && kap === (m.sitKap_witz || 0) + 1 ? 'Kantine: Paulo bringt seit zwanzig Jahren unser Gemüse. Obrigado, Paulo!'
      : m.romyMesenberg && kap === (m.sitKap_zaun || 0) + 1 ? 'Sport: Handys bleiben draußen. In der Umkleide filmt niemand. Nie.'
      : m.sit_halle && kap === (m.sitKap_halle || 0) + 1 ? 'Streit gefilmt? Nicht teilen. Melden. Die Redaktion.'
      : m.lenningGesagt && kap === (m.sitKap_video || 0) + 1 ? 'Der Account „annexe.memes“ ist weg. Danke an alle, die ihn gemeldet haben.'
      : m.vapeKuedes && kap === (m.sitKap_vape || 0) + 1 ? 'SePAS: Neue Sprechstunde „Weg vom Vape“. Anonym. Dienstags.'
      : m.sit_link && kap === (m.sitKap_link || 0) + 1 ? 'Gratis-Diamanten? Fake! Drei Fragen: Wer? Wohin? Wer hat was davon?'
      : m.sit_kiste && kap === (m.sitKap_kiste || 0) + 1 ? 'Coding-Club: Tiagos Spiel hat jetzt einen Knopf „Keine Kisten“.'
      : m.sit_wald && kap >= 5 && kap % 2 === 1 ? 'Forstverwaltung: Bitte keinen Müll an der Lichtung. Fernand dankt.'
      : (m.sit_laden === 'bezahlt' || m.sit_laden === 'gesagt') && kap === 6 ? 'Épicerie: Gummibärchen im Angebot. Bezahlt schmecken sie besser.'
      : m.huetchen >= 2 && kap >= 3 ? 'Beide Sportfest-Hütchen sind zurück! Fernand dankt der unbekannten Person.'
      : m.huetchen === 1 && kap >= 3 ? 'Ein Hütchen ist zurück. Eins ist noch auf der Flucht. Hinweise an Fernand.'
      : m.handyAbgegeben && kap >= 2 && kap % 2 === 0 ? 'Gefundenes Handy im Sekretariat abgegeben. Ehrlich ist cool.'
      : KURZ_NOTIERT[kap];
    if (kurz) {
      const yk = Math.max(y + 24, 575); g.textAlign = 'center';
      g.fillStyle = '#2b3a55'; g.fillRect(40, yk - 30, W - 80, 2); g.font = 'bold 20px system-ui'; g.fillText('KURZ NOTIERT', W / 2, yk);
      g.fillStyle = '#2b2b33'; zeilen(kurz, yk + 30, '20px system-ui', 40);
    }
    zeitung.tex.needsUpdate = true;
  }
  // Rot-Modus: leiser Herzschlag, solange die Anspannung auf Gelb oder Rot ist (schneller auf Rot)
  let herzT = 0;
  function herzTick(dt) { if (!S || !S.pult || !laeuft || document.hidden) return; const w = S.pult.w || 0; if (w < 4) { herzT = 0; return; } herzT -= dt; if (herzT <= 0) { herzT = w >= 7 ? 0.62 : 0.95; ton('herz'); } }
  function saisonTick(dt) {
    tuer104Tick(dt);
    const kap = (S && SCHRITTE[S.schritt] && SCHRITTE[S.schritt].kap) || 1;
    if (kap !== dekoKap && req.saison) { dekoKap = kap; try { if (natur && natur.saison) natur.saison((DEKO_KAP.winter || []).includes(kap) ? 'winter' : kap >= 2 && (DEKO_KAP.herbst || []).includes(kap) ? 'herbst' : ''); } catch (e) { /* nur Farbe */ } eisbahnZeigen((DEKO_KAP.winter || []).includes(kap)); try { winterKleidung((DEKO_KAP.winter || []).includes(kap)); } catch (e) { /* nur Kleidung */ } try { if (welt.winterBoden) welt.winterBoden((DEKO_KAP.winter || []).includes(kap)); } catch (e) { /* nur Boden */ } laubAn = (DEKO_KAP.herbst || []).includes(kap); fruehlingAn = (DEKO_KAP.fruehling || []).includes(kap); sommerAn = (DEKO_KAP.sommer || []).includes(kap); eiswagen.visible = sommerAn; extraNeu(); if (S && S.merke && S.merke.schneemannBau) schneemann.wiederherstellen(S.merke.schneemannBau); for (const [k, m] of Object.entries(req.saison)) m.visible = (DEKO_KAP[k] || []).includes(kap); try { zeitungNeu(kap); } catch (e) { /* Zeitung */ } }
    const art = kap === 2 || kap === 3 ? 'laub' : kap >= 4 && kap <= 6 ? 'schnee' : null, A = art && SAISON[art];
    const draussen = !welt.raumBei(steuerung.pos.x, steuerung.pos.z);
    const ziel = laeuft && A && draussen && !(sky.night > 0.5) && regenJetzt < 0.1 ? 0.9 : 0;
    saisonMat.opacity = draussen ? saisonMat.opacity + (ziel - saisonMat.opacity) * Math.min(1, dt * 1.2) : 0;
    saison.visible = saisonMat.opacity > 0.02; if (!saison.visible || !A) return;
    saisonMat.color.setHex(A.farbe); saisonMat.size = A.groesse * (art === 'laub' ? 1.4 : 1.1); const tx = art === 'laub' ? TEX_BLATT : TEX_RUND; if (saisonMat.map !== tx) { saisonMat.map = tx; saisonMat.alphaTest = art === 'laub' ? 0.4 : 0.05; saisonMat.needsUpdate = true; }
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
  // Foto-Bingo (Auftrag 20.11.: größer, spaßiger): neun Motive im Dorf. Was beim Knipsen gut im Bild ist (nah genug, nicht am Rand), zählt.
  const FOTO_MOTIVE = [['kirche', -70, 9, 70, '⛪ Kirchturm'], ['brunnen', 60, 1.4, 119, '⛲ Brunnen am Markt'], ['weiher', -55, 0.4, 105, '🦆 Weiher mit Enten'],
    ['skatepark', 92, 1.7, 73.4, '🔥 Skatepark-Schild'], ['baeckerei', 2, 3.5, 56.8, '🥐 Boulangerie'], ['jugendhaus', 30.2, 3.1, 118.8, '🎧 Jugendhaus'],
    ['linde', 2, 4, -33, '🌳 Alte Linde'], ['bonbon', null, 0.4, null, '🐕 Bonbon'], ['baustelle', 98, 3, 123.5, '🚧 Baustelle']];
  function fotoBingo() {
    const hab = S.merke.fotoBingo = S.merke.fotoBingo || [], v = new THREE.Vector3(), neu = [];
    for (const [id, x, y, z, name] of FOTO_MOTIVE) {
      if (hab.includes(id)) continue;
      if (id === 'bonbon') v.set(hund.pos.x, y, hund.pos.z); else v.set(x, y, z);
      const d = v.distanceTo(camera.position); if (d > 38) continue;
      v.project(camera); if (v.z > 1 || Math.abs(v.x) > 0.85 || Math.abs(v.y) > 0.85) continue;
      hab.push(id); neu.push(name);
    }
    if (!neu.length) return;
    ui.toast('<b>📸 Foto-Bingo: ' + neu.join(', ') + '</b><span>' + hab.length + ' von ' + FOTO_MOTIVE.length + ' Motiven</span>', 'ly-t-ent');
    if (hab.length === FOTO_MOTIVE.length) jetons(4, 'Foto-Bingo komplett');
  }
  const FOTO_FILTER = { warm: 'sepia(.22) saturate(1.25) hue-rotate(-8deg) brightness(1.04)', kalt: 'saturate(.9) hue-rotate(12deg) brightness(1.03) contrast(1.05)', sw: 'grayscale(1) contrast(1.18)', retro: 'sepia(.45) contrast(.9) saturate(1.35) brightness(1.06)' };
  ui.onFoto = () => {
    if (foto || !laeuft || imGespraech || ui.ebeneArt() || !spieler || steuerung.brett || steuerung.kameraAus) return;
    const canvas = rr.renderer.domElement;
    foto = { yaw: steuerung.cam.yaw + Math.PI, pitch: 0.18, dist: 3.2, dof: 0.35, filter: '' };   // von vorn auf die Figur
    input.setEnabled(false); steuerung.frei = false; steuerung.kameraAus = true;
    { const hab = S.merke.fotoBingo || [], fehlt = FOTO_MOTIVE.filter((m) => !hab.includes(m[0]));
      if (fehlt.length && (S.merke.fotos || 0) < 40) ui.toast('<b>📸 Foto-Bingo ' + hab.length + '/' + FOTO_MOTIVE.length + '</b><span>Noch gesucht: ' + fehlt.slice(0, 3).map((m) => m[4]).join(', ') + (fehlt.length > 3 ? ' …' : '') + '</span>'); }
    ui.fotoAuf({
      dreh: (dx, dy) => { foto.yaw -= dx * 0.006; foto.pitch = Math.max(-0.12, Math.min(1.25, foto.pitch + dy * 0.004)); },
      zoom: (d) => { foto.dist = Math.max(1.1, Math.min(9, foto.dist + d)); },
      extraPosen: emoteFrei().filter((d) => !['winken', 'jubeln', 'tanzen', 'zucken'].includes(d.wert)).map((d) => ({ p: 'p:' + d.wert, t: d.sy + ' ' + d.name })),   // verdiente Emotes als Foto-Pose
      pose: (a) => { if (a.startsWith('p:')) { steuerung.emote = null; steuerung.emoteBis = 0; spieler.pose && spieler.pose(a.slice(2), 1e5); return; }
        if (spieler.pose) spieler.pose(null); steuerung.emote = a === 'Idle' ? null : a; steuerung.emoteBis = performance.now() + 1e9; },
      filter: (f) => { foto.filter = f; canvas.style.filter = FOTO_FILTER[f] || ''; },
      dof: (v) => { foto.dof = v; },
      knips: () => {
        rr.render({ night: sky.night, time: loop.time, sun: sky.sunDir, sunColor: sky.colors && sky.colors.light });
        const c2 = document.createElement('canvas'); c2.width = canvas.width; c2.height = canvas.height;
        const x = c2.getContext('2d'); x.filter = FOTO_FILTER[foto.filter] || 'none'; x.drawImage(canvas, 0, 0); x.filter = 'none';
        const fs = Math.round(c2.height * 0.026); x.font = '800 ' + fs + 'px system-ui, sans-serif'; x.textAlign = 'right';
        x.fillStyle = 'rgba(0,0,0,.35)'; x.fillText('Annexe · 7P2', c2.width - fs * 1.1 + 1, c2.height - fs * 0.9 + 1);
        x.fillStyle = 'rgba(255,255,255,.88)'; x.fillText('Annexe · 7P2', c2.width - fs * 1.1, c2.height - fs * 0.9);
        try { const a = document.createElement('a'); a.download = 'annexe-foto-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.png'; a.href = c2.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); } catch (e) { /* manche Browser erlauben kein Speichern */ }
        ton('pling'); S.merke.fotos = (S.merke.fotos || 0) + 1; fotoBingo(); sichern();
      },
      zu: () => { canvas.style.filter = ''; steuerung.emote = null; if (spieler && spieler.pose) spieler.pose(null); steuerung.kameraAus = false; steuerung.frei = true; input.setEnabled(true); foto = null; rr.setDof(0); steuerung.kamera(0.016, true); },
    });
  };
  let laeuft = false, raumAlt = undefined, geheimT = 0, klangT = 1, bankT = 0, trommelT = 1;
  // Während eines Minispiels auf eigener Fläche (Bandprobe, Tischtennis, Freiwurf) ruht die 3D-Welt fast ganz:
  // sie ist ohnehin verdeckt, und der Takt im Spiel braucht die Rechenzeit.
  let ruheN = 0, titelT = 0;
  // ---------- Kapitel-Vorspann: Kamerafahrt über die Schule zur Tageszeit des ersten Schritts (ui.vorspann zeigt Titel) ----------
  const VORSPANN = {
    1: 'Neue Schule. Neue Leute. Und ein Account, der alles sieht.', 2: 'Eine Liste. Fünf Plätze. Und jemand, den du kennst, steht ganz oben.',
    3: 'Eine Neue. Ein Turnier. Und einer, der dauernd zur Uhr schaut.', 4: 'Frost. Die letzte Woche vor den Ferien. Ein Test. Und ein Foto von 8:34.',
    5: 'Januar. Alle glauben, du bist der Account. Eine prüft das.', 6: 'Sieben Sekunden Sprachnachricht. Und ein Video, das nicht deins ist.',
    7: 'Juni. Fünf Monate später. Wer ist geblieben?', 8: 'Ein Video von Mme Tidderich. Ihre Stimme. Ihr Gesicht. Nicht echt.',
    9: 'Juli. 4:12 Uhr. Eine Nachricht von Dario. „bitte“.', 10: 'Letzte Woche. Sommerfest. Freitag, 15:00. Alle Namen.',
  };
  let kino = null;   // { t, a0 } während des Vorspanns
  async function vorspann(st) {
    sky.time.setTimeOfDay(st.uhr);
    // Wohin die Kamera fährt: meist über die ganze Schule, in manchen Kapiteln zum Ort, um den es geht
    const ORT = { 7: { x: 16, z: -8, r: 52, h: 22 }, 9: { x: -20, z: 40, r: 46, h: 18 }, 10: { x: -32, z: 12, r: 52, h: 22 } };
    kino = { t: 0, a0: 0.55 * st.kap, ziel: ORT[st.kap] || { x: 0, z: -14, r: 92, h: 26 } };
    try { await ui.vorspann({ nr: st.kap, titel: KAPITEL[st.kap] || kapName(st.kap), zeile: VORSPANN[st.kap] || '', ort: MONAT[st.kap] || '' }); } finally { kino = null; }
  }
  function kinoKamera(dt) {
    kino.t += dt;
    const ruhig = ui.wenigBewegung, k = Math.min(1, kino.t / 6), e = k * k * (3 - 2 * k);   // weich ein- und ausfahren
    const z = kino.ziel, a = kino.a0 + (ruhig ? 0 : e * 0.32), r = (ruhig ? 0.76 : 1 - 0.33 * e) * z.r, h = ruhig ? z.h * 0.62 : z.h - z.h * 0.5 * e;
    camera.position.set(z.x + Math.sin(a) * r, h, z.z + 22 + Math.cos(a) * r);
    camera.lookAt(z.x, 6 + (ruhig ? 0 : 2 * (1 - e)), z.z);
  }
  // Wetter (AAA: Welt mit Stimmung): Regen an schweren Montagen (Kap. 5 nach dem Fake, Kap. 9 mit Dario). Kein Gewitter, keine Blitze.
  const REGEN = new Set(['k5_morgen', 'k5_saal', 'k5_skills', 'k9_dario', 'k9_skills']);
  let regenJetzt = 0;
  function regenTick(dt) {
    const st = S && SCHRITTE[S.schritt], ziel = laeuft && st && REGEN.has(st.id) && !S.fertig ? 1 : 0;
    regenJetzt += (ziel - regenJetzt) * Math.min(1, dt * 0.4);
    if (regenJetzt < 0.01) return;
    const drin = !!welt.raumBei(steuerung.pos.x, steuerung.pos.z);
    try { const u = sky.rain.material.uniforms; u.uAmt.value = drin ? 0 : regenJetzt * 1.9; sky.rain.visible = !drin; u.uCam.value.copy(camera.position); } catch (e) { /* kein Regen im Himmel */ }
    // trüber Himmel: weniger Sonne, weniger Füll-Licht (die Szene wird grauer, nicht dunkel)
    if (sky.sun && sky.sun.isLight) sky.sun.intensity *= 1 - 0.5 * regenJetzt;
    sky.hemi.intensity *= 1 - 0.15 * regenJetzt; fuellLicht.intensity *= 1 - 0.6 * regenJetzt;
  }
  // Schneefall: nur, wenn es in der Geschichte schneit (K4 Freitag, Schneeballschlacht) – drinnen nicht
  const SCHNEE = new Set(['k4_schnee']);
  let schneeJetzt = 0;
  function schneeTick(dt) {
    if (!sky.snow) return;
    const st = S && SCHRITTE[S.schritt], ziel = laeuft && st && SCHNEE.has(st.id) && !S.fertig ? 1 : 0;
    schneeJetzt += (ziel - schneeJetzt) * Math.min(1, dt * 0.5);
    if (schneeJetzt < 0.01) { sky.snow.visible = false; return; }
    const drin = !!welt.raumBei(steuerung.pos.x, steuerung.pos.z), u = sky.snow.material.uniforms;
    u.uAmt.value = drin ? 0 : schneeJetzt; sky.snow.visible = !drin; u.uTime.value = performance.now() / 1000; u.uCam.value.copy(camera.position);
  }
  const loop = createLoop({ render: () => { if (ui.ebeneArt && ui.ebeneArt() === 'kurs') return;   /* Kurs-Aktivität deckt alles ab: nichts zeichnen (Akku) */ if (ui.taktRuhe) { if (ui.ebeneArt && ui.ebeneArt() === 'szene') return; ui.taktRuhe = false; } if (ui.ebeneArt && ['spiel', 'szene', 'journal', 'handy', 'raus', 'ende', 'laden', 'skills', 'karte', 'kurs'].includes(ui.ebeneArt()) && (ruheN++ % 20)) return; rr.render({ night: sky.night, time: loop.time, sun: sky.sunDir, sunColor: sky.colors && sky.colors.light }); } });
  loop.add(() => input.beginFrame(), { order: -100, always: true });
  loop.add((dt) => {
    // Titelbild: langsame Kamerafahrt um die Schule (AAA: lebendiges Menü statt Standbild); bei „Weniger Bewegung“ fest
    if (!laeuft) { titelT += dt; const a = ui.wenigBewegung ? 0 : titelT * 0.02; camera.position.set(-36 * Math.cos(a) + 70 * Math.sin(a) * 0.5, 17 + Math.sin(titelT * 0.07) * 1.2 * (ui.wenigBewegung ? 0 : 1), 64 * Math.cos(a) + 30 * Math.sin(a)); camera.lookAt(0, 6, -10); return; }
    windZeit.value += dt; WOLKEN.value += dt; staubTick(dt); saisonTick(dt); gangRegel(dt); herzTick(dt);
    zufall.tick(dt, laeuft && S && !imGespraech && !ui.ebeneArt() && !steuerung.brett && !volley.aktiv() && !elfmeter.aktiv() && !dosen.aktiv() && !kickerAn && !hs.aktiv && !foto && !steuerung.kameraAus && !steuerung.sitzt && !probe);
    steuerung.update(dt);
    if (kino) kinoKamera(dt);
    // Schärfentiefe im Gespräch: scharf auf die Person im Bild, Hintergrund weich (wie Kino-Szenen)
    if (foto) {   // Fotomodus: Kamera kreist um die eigene Figur
      const p = steuerung.pos, cp = Math.cos(foto.pitch);
      camera.position.set(p.x - Math.sin(foto.yaw) * cp * foto.dist, Math.max(0.25, 1.15 + Math.sin(foto.pitch) * foto.dist), p.z - Math.cos(foto.yaw) * cp * foto.dist);
      camera.lookAt(p.x, 1.15 - Math.min(0.3, foto.dist * 0.04), p.z);
      rr.setDof(foto.dof, foto.dist);
    } else if (steuerung.fokus && imGespraech && !ui.wenigBewegung) { const fz = steuerung.gegenSchussIst ? steuerung.pos : steuerung.fokus; rr.setDof(0.7, Math.max(1.2, Math.hypot(camera.position.x - fz.x, camera.position.z - fz.z))); }
    else rr.setDof(0);
    hs.tick(dt);
    tt3d.tick(dt);
    if (korbSpiel) korbSpiel.tick(dt);
    if (skateTick) skateTick(dt);
    if (fahrt) fahrtTick(dt);
    if (volley.aktiv() && imGespraech) volley.beenden(); else if (laeuft && !ui.ebeneArt()) volley.tick(dt);
    if (elfmeter.aktiv() && imGespraech) elfmeter.beenden(); else if (laeuft && !ui.ebeneArt()) elfmeter.tick(dt);
    if (dosen.aktiv() && imGespraech) dosen.beenden(); else if (laeuft && !ui.ebeneArt()) dosen.tick(dt);
    if (laeuft && !ui.ebeneArt()) kicker3d.tick(dt);
    if (laeuft && !ui.ebeneArt() && !kicker3d.aktiv()) { const p = steuerung.pos; kicker3d.demoTick(dt, Math.hypot(p.x - 20.5, p.z - 117.2) < 9 && statisten.some((x) => x.d.kickerSeite && x.f.group.visible)); }
    if (laeuft && !ui.ebeneArt()) billard.tick(dt);
    if (laeuft && Math.hypot(steuerung.pos.x - 19, steuerung.pos.z - 119) < 14) rekordTafel();
    if (laeuft && !ui.ebeneArt() && !billard.aktiv()) { const p = steuerung.pos; billard.demoTick(dt, Math.hypot(p.x - 26, p.z - 115.2) < 9 && statisten.some((x) => x.d.billardSeite && x.f.group.visible)); }   // Gespräch beginnt: Runde endet; Menü offen: Pause
    verkehr.tick(dt, imGespraech || !laeuft);
    sticker.tick(dt, !!(laeuft && S && !imGespraech));
    buchstaben.tick(dt, !!(laeuft && S && !imGespraech && !ui.ebeneArt()));
    haustier.tick(dt, !!(laeuft && S && spieler && spieler.group.visible));
    schneemann.tick(dt, eisbahn.visible);
    laub.tick(dt, laubAn);
    pfuetzen.tick(dt, fruehlingAn || regenJetzt > 0.3);
    jagdTick(dt);
    if (tuete && performance.now() > tueteBis) { if (tuete.parent) tuete.parent.remove(tuete); tuete = null; }
    spur.tick(dt, !!(laeuft && S && spieler && spieler.group.visible && !imGespraech && !steuerung.kameraAus));
    if (blasen.length) blasenTick(dt);
    if (spieler && spieler.poseAktiv && steuerung.tempo > 1.2) spieler.pose(null);   // losgelaufen: Emote endet
    if (laeuft) { garderobePruefen(dt); herausforderungTick(dt); wochenaufgabenTick(dt); }
    if (laeuft && S && (pokalUhr -= dt) <= 0) { pokalUhr = 3; pokaleTick(); }
    if (laeuft && S && S.merke && steuerung.eis && !imGespraech) {   // Eisbahn: Meter zählen (Wochenaufgabe, Wollmütze), beim ersten Mal ein Tipp
      S.merke.eisMeter = (S.merke.eisMeter || 0) + steuerung.tempo * dt;
      if (!S.merke.eisTipp) { S.merke.eisTipp = 1; sichern(); ui.toast('<b>⛸️ Eisbahn!</b><span>Du rutschst mit Schwung. Lenken und Bremsen dauern länger.</span>', 'ly-t-ent'); }
    }
    botengang.tick(dt, { sichtbar: !!(laeuft && S && !imGespraech && !ui.ebeneArt() && !volley.aktiv() && !elfmeter.aktiv() && !kickerAn), faehrt: !!fahrt });
    if (laeuft && S && !kmGeladen && statisten.length) { kmGeladen = true; km.fortsetzen(); }
    km.tick(dt, { sichtbar: !!(laeuft && S && !imGespraech && !ui.ebeneArt() && !volley.aktiv() && !elfmeter.aktiv() && !kickerAn && !fahrt) });
    entenTick(dt, performance.now() / 1000);
    fahrerTick(dt, imGespraech || !laeuft);
    if (S && laeuft && !elfmeter.aktiv()) fussball.tick(dt);
    if (wegTick) wegTick();
    if (spieler) {
      // die eigene Figur schaut, wer spricht – oder zur nächsten Person vor ihr (nicht beim Skaten)
      spielerBlickV = spielerBlickV || new THREE.Vector3();
      let ziel = null;
      if (imGespraech && sprichtJetzt && leute[sprichtJetzt] && leute[sprichtJetzt].f.group.visible) ziel = leute[sprichtJetzt].pos;
      else if (imGespraech && gegenueber) ziel = gegenueber.pos;
      else if (!steuerung.brett) { let bd = 4.5; for (const x of Object.values(leute)) { if (!x.f.group.visible) continue; const dd = Math.hypot(x.pos.x - steuerung.pos.x, x.pos.z - steuerung.pos.z); if (dd < bd) { bd = dd; ziel = x.pos; } } }
      spieler.blick(ziel ? spielerBlickV.set(ziel.x, 1.5, ziel.z) : null);
      spieler.update(dt);
    }
    // Mitspielende in Minispielen (Volleyball, Elfmeter, Kicker, Billard) bewegen sich – Tischtennis macht das selbst
    if (!tt3d.aktiv()) for (const f of Object.values(ttFiguren)) if (f.group.parent) f.update(dt);
  }, { order: -50, always: true });
  loop.add((dt) => { if (freiLauf) freiTick(dt); });
  loop.add((dt, t) => {
    // Menschen: Bewegungen, zum Spieler drehen, Schilder nur nah
    const p = steuerung.pos;
    ausschnittNeu();
    weitsicht(weitListe ? Math.ceil(weitListe.length / 12) : 0);   // alle ~12 Bilder einmal ganz durch
    for (const x of Object.values(leute)) {
      if (!x.f.group.visible) continue;
      if (x.imSpiel) { x.f.update(dt); continue; }   // z. B. Ben beim H-O-R-S-E: Minispiel steuert Position und Blick
      if (imBild(x.f, x.pos)) x.f.update(dt);
      const d = Math.hypot(x.pos.x - p.x, x.pos.z - p.z);
      const zuMir = ((d < 2.6 && laeuft) || x === gegenueber) && x.haltung !== 'sitzt';
      // Wer dich mag, winkt kurz, wenn du zum ersten Mal in diesem Abschnitt näherkommst
      if (laeuft && !imGespraech && d < 6 && d > 2.5 && !x.gegruesst && x.haltung !== 'sitzt' && (S && (S.herz[x.id] || 0) >= 3)) {
        x.gegruesst = true; x.f.spiele('Wave', { einmal: true }); setTimeout(() => { if (x.f.aktion === 'Wave') x.f.spiele(x.haltung === 'redet' ? 'Interact' : 'Idle', { tempo: x.haltung === 'redet' ? 0.35 : 1 }); }, 2200);
      }
      // Blick: im Gespräch zur sprechenden Person (der Sprecher selbst zu dir), sonst zu dir, wenn du nah bist
      x.blickV = x.blickV || new THREE.Vector3();
      const sp2 = imGespraech && sprichtJetzt && leute[sprichtJetzt] && leute[sprichtJetzt] !== x ? leute[sprichtJetzt].pos : null;
      if (sp2 && Math.hypot(sp2.x - x.pos.x, sp2.z - x.pos.z) < 7) x.f.blick(x.blickV.set(sp2.x, 1.5, sp2.z));
      else if (d < 7 && (laeuft || x === gegenueber)) x.f.blick(x.blickV.set(p.x, 1.45 + (steuerung.sitzt ? -0.4 : 0), p.z));
      else x.f.blick(null);
      const will = zuMir ? Math.atan2(p.x - x.pos.x, p.z - x.pos.z) : x.basisYaw;
      let dd = will - x.yaw; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); x.yaw += dd * Math.min(1, dt * 5);
      x.f.group.rotation.y = x.yaw;
      x.schild.visible = d < 9 && laeuft && !imGespraech && camera.position.distanceTo(x.pos) > 4;   // ganz nah kein riesiges Schild
      x.schild.material.opacity = Math.max(0, Math.min(1, (9 - d) / 3));
    }
    statistenBewegen(dt);
    sprueche(dt);
    hund.tick(dt, Math.hypot(steuerung.pos.x - hund.pos.x, steuerung.pos.z - hund.pos.z) < 3.2);
    if (natur) natur.sicht(camera, !!welt.raumBei(camera.position.x, camera.position.z));
    // Requisiten-Zellen nach Entfernung: drinnen nur die Nähe (Wände verdecken den Rest), draußen bis 150 m
    if ((reqSichtTakt = (reqSichtTakt + 1) % 12) === 0 && req.mesh) {
      const drin = !!welt.raumBei(camera.position.x, camera.position.z), max = drin ? 45 : 150;
      for (const m of req.mesh.children) { const bs = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); m.visible = bs.center.distanceTo(camera.position) - bs.radius < max; }
    }
    tiere.update(dt, t, { night: sky.night || 0, onGerd: () => {
      if (!S || imGespraech) return;
      const n = S.merke.gerd = (S.merke.gerd || 0) + 1; sichern();
      const G = ['Gerd. Die Taube. Mit Partyhut. Niemand weiß, warum.', 'Gerd guckt dich an. Du guckst Gerd an. Gerd gewinnt.', 'Gerd fliegt nie weg. Gerd hat keine Angst. Vor nichts.', 'Gerd pickt an deinem Schuh. Ihr seid jetzt Freunde.', 'Gerd hat heute einen schlechten Tag. Man sieht es am Hut.', 'Lina hat Gerd schon 40-mal gezeichnet. Gerd weiß das.'];
      ui.toast('<b>🐦 Gerd</b><span>' + G[(n - 1) % G.length] + '</span>', 'ly-t-herz'); ton('pling');
    } });
    // Bank-Momente: neben jemandem sitzen, nichts sagen. Nach 9 Sekunden zählt das.
    if (laeuft && S && steuerung.sitzt && !imGespraech) {
      const nah = Object.values(leute).find((x) => x.f.group.visible && BANK[x.id] && Math.hypot(x.pos.x - p.x, x.pos.z - p.z) < 1.9);
      const kap = (SCHRITTE[S.schritt] || {}).kap || 1, key = nah ? 'bank_' + nah.id + '_' + kap : '';
      if (nah && !S.merke[key]) { bankT += dt; if (bankT > 9) { bankT = 0; S.merke[key] = true; S.herz[nah.id] = (S.herz[nah.id] || 0) + 1; sichern(); ui.toast('<b>Zusammen sitzen</b><span>' + BANK[nah.id] + '</span>', 'ly-t-ent'); } }
      else bankT = 0;
    } else bankT = 0;
    // Bus
    if (bus && busFaehrt) { bus.position.x += dt * 9; if (bus.position.x > 140) { bus.position.x = 300; busFaehrt = 0; } }
    // Marker
    const ziele = laeuft ? zielPunkte() : [];
    marker.forEach((m, i) => {
      const z = ziele[i]; m.visible = !!z && !imGespraech && (!z || Math.hypot(camera.position.x - z.x, camera.position.z - z.z) > 2.2);
      if (!z) return;
      m.position.set(z.x, 0.08, z.z);
      m.children[0].position.y = z.y + Math.sin(t * 3) * 0.1; m.children[0].rotation.y = t * 1.5;
      const r = m.getObjectByName('ring'); r.position.y = 0.02; r.scale.setScalar(1 + (t * 0.8 % 1) * 0.5); r.material.opacity = 0.5 * (1 - (t * 0.8 % 1));
      r.visible = !z.person;
    });
    if (ziele.length) { let dmin = Infinity; for (const z of ziele) dmin = Math.min(dmin, Math.hypot(z.x - p.x, z.z - p.z)); ui.dist(dmin > 4 ? dmin : null); } else ui.dist(null);
    laufZeit = steuerung.laeuft ? laufZeit + dt : Math.max(0, laufZeit - dt * 4);
    tippTick(dt);
    // Handschlag möglich? Nächste befreundete Person in Reichweite (nicht im Gespräch, nicht beim Skaten)
    { let best = null, bd = 2.3;
      if (laeuft && !imGespraech && !hs.aktiv && !foto && !steuerung.brett && !steuerung.sitzt && !ui.ebeneArt() && spieler && spieler.armOk)
        for (const x of Object.values(leute)) { if (!x.f.group.visible || !hsKannMit(x)) continue; const d = Math.hypot(x.pos.x - p.x, x.pos.z - p.z); if (d < bd) { bd = d; best = x; } }
      if (best !== hsPartner) { hsPartner = best; ui.hsKnopf && ui.hsKnopf(best ? LEUTE[best.id].name : null); } }
    ui.auftragRuhe && ui.auftragRuhe(laufZeit > 5 && !ui.einstellungen().vorlesen);
    // Richtungspfeil am Bildschirmrand, wenn das Ziel nicht im Bild ist (gegen Verlaufen)
    {
      let zn = null, dn = Infinity; for (const z of ziele) { const d = Math.hypot(z.x - p.x, z.z - p.z); if (d < dn) { dn = d; zn = z; } }
      let zeigen = false;
      if (zn && laeuft && !imGespraech && !ui.ebeneArt() && dn > 4) {
        zielV.set(zn.x, (zn.y || 1) + 0.5, zn.z).project(camera);
        let x = zielV.x, y = zielV.y; const hinten = zielV.z > 1;
        if (hinten) { x = -x; y = -y; if (Math.abs(x) < 0.05 && Math.abs(y) < 0.05) y = -1; }
        if (hinten || Math.abs(x) > 0.92 || Math.abs(y) > 0.92) {
          const m = Math.max(Math.abs(x), Math.abs(y)) || 1; x = x / m * 0.86; y = y / m * 0.8;
          zielPfeil.style.left = ((x + 1) * 50) + '%'; zielPfeil.style.top = ((1 - y) * 50) + '%';
          zielPfeil.style.transform = 'translate(-50%,-50%) rotate(' + Math.atan2(-y, x) + 'rad)';
          zeigen = true;
        }
      }
      zielPfeil.hidden = !zeigen;
    }
    if (!laeuft) return;
    // Raum
    const raum = welt.raumBei(p.x, p.z);
    const rid = raum ? raum.id : null;
    if (rid !== raumAlt) { if (raumAlt !== undefined) ui.raum(raum ? raum.name : 'Schulhof'); raumAlt = rid; raumHall(rid); }
    raumLicht.intensity += ((raum ? 1.15 : 0) - raumLicht.intensity) * Math.min(1, dt * 3);
    // Geräusche: draußen Wind und Vögel (am Tag), auf dem Hof Stimmen; drinnen leise, in der Kantine Geschirr. Kein Meer.
    // Stimmengewirr: je mehr Leute in der Nähe, desto lauter (Kantine, Gang, Hof in der Pause)
    let nah = 0; { const sp = steuerung.pos; for (const x of statisten) { if (x.weg) continue; const g = x.f.group.position; if (Math.abs(g.x - sp.x) < 14 && Math.abs(g.z - sp.z) < 14) nah++; } }
    const gewirr = Math.min(1, nah / 7) * (raum ? 1 : 0.6) * (sky.night > 0.5 ? 0.2 : 1);
    audio.setAmbience({ waves: 0, wind: regenJetzt > 0.05 ? (raum ? 0.12 : 0.85) * regenJetzt : (raum ? 0 : 0.35), birds: raum || regenJetzt > 0.3 ? 0 : 1, day: 1 - (sky.night || 0), night: raum ? 0 : (sky.night || 0), crowd: gewirr });
    audio.update();
    // Musik folgt dem Ort; im Gespräch werden Musik und Umgebung leiser (Ducking), damit man die Worte hört
    if (laeuft) musik.setRegion(raum ? (raum.id === 'jugendhaus' ? ['strand', 'markt', 'glimmer', 'leuchtturm'][(S && S.merke && S.merke.jugendhausMusik) || 0] : 'annexeDrinnen') : 'annexeHof');
    { const d = imGespraech ? 0.55 : 0; if (Math.abs(d - (audio._duck || 0)) > 0.01) { audio._duck = d; try { audio.setDucking(d); } catch (e) { /* alt */ } } }
    musik.update();
    klangT -= dt;
    if (klangT <= 0) {
      klangT = 0.7 + Math.random() * 0.9;
      if (!raum && p.z > -2 && p.z < 40 && Math.abs(p.x) < 46 && !(sky.night > 0.5)) audio.play('stimmen');
      else if (rid === 'kantine') audio.play('geschirr');
      else if (!raum && p.x < -54 && p.z < -8 && !(sky.night > 0.5) && Math.random() < 0.55) audio.play('vogel');   // Waldweg und Lichtung
      else if (rid === 'gang' && ((uhrJetzt >= 8.0 && uhrJetzt < 9.85) || (uhrJetzt >= 10.4 && uhrJetzt < 11.95) || (uhrJetzt >= 13.6 && uhrJetzt < 15.4)) && Math.random() < 0.6) audio.play('unterricht');
    }
    // Noor übt im Musikraum (Stammgast): leiser Rhythmus, im Flur des Neubaus noch zu hören
    trommelT -= dt;
    if (trommelT <= 0) { trommelT = 2.4 + (Math.random() < 0.35 ? 2.4 : 0); if ((rid === 'musik' || rid === 'neubauFlur') && !(sky.night > 0.5)) audio.play(rid === 'musik' ? 'trommel' : 'trommelLeise'); }
    // Ansprechen
    sitZonen(p);
    naechste = imGespraech || steuerung.brett ? null : wenNah();
    iaNah = !naechste && !imGespraech && !probe && !steuerung.brett ? ia.naechste(p) : null;
    if (!naechste && !iaNah && !imGespraech && !probe && !steuerung.brett) iaNah = zufall.naechste(p);
    if (!naechste && !iaNah && !imGespraech && !probe && !steuerung.brett && haustier.art && Math.hypot(p.x - haustier.pos.x, p.z - haustier.pos.z) < 1.3) { const t = gdDing(S.garderobe.an.tier); iaNah = { tu: 'tier', text: (t ? t.name.split('„')[1].replace('“', '') : 'Tier') + ' streicheln' }; }
    if (!naechste && !iaNah && !imGespraech && !probe && !steuerung.brett && Math.hypot(p.x - hund.pos.x, p.z - hund.pos.z) < 1.9) iaNah = { tu: 'hund', text: S.merke.hundFreund ? 'Bonbon streicheln' : 'Zu Bonbon gehen', x: hund.pos.x, z: hund.pos.z };
    if (!naechste && !iaNah && !imGespraech && !probe && !steuerung.brett) { const st = statistNah(p); if (st) { const sg = (st.d.stamm && STAMM.find((q) => q.id === st.d.stamm)) || (st.d.sitPerson && SIT_LEUTE[st.d.sitPerson]); iaNah = { tu: 'statist', text: sg && !sg.stumm ? 'Mit ' + sg.name.split(' ')[0] + ' reden' : 'Hallo sagen', st, x: st.p.x, z: st.p.z }; } }
    const imMinispiel = volley.aktiv() || elfmeter.aktiv() || dosen.aktiv() || kicker3d.aktiv() || billard.aktiv() || kickerAn;
    ui.hinweis(imMinispiel ? null : naechste ? 'Mit ' + naechste.def.name + ' reden' : iaNah ? iaNah.text : null);
    if (!imGespraech && !gesperrt() && (input.state.actionTap || input.state.action)) { if (naechste) rede(naechste.id); else if (iaNah) aktion(iaNah); }
    // Orte, die etwas auslösen
    const st = SCHRITTE[S.schritt];
    if (probe) probeSchritt(dt, p);
    if (!imGespraech && !startet && !steuerung.brett && st && !S.fertig && st.fertig.ort) {
      const o = welt.orte[st.fertig.ort];
      if (Math.hypot(o.x - p.x, o.z - p.z) < st.fertig.r) { gespraechDannWeiter(GESPRAECHE[st.fertig.gespraech]); }
    }
    // Entdeckungen
    geheimT -= dt;
    if (geheimT <= 0 && !imGespraech && !startet && Date.now() > ruheBis) {
      geheimT = 0.3;
      for (const g of GEHEIMNISSE) if (!S.entdeckt.includes(g.id) && Math.hypot(g.x - p.x, g.z - p.z) < g.r) {
        S.entdeckt.push(g.id); sichern();
        ui.toastLeise('<b>Entdeckt: ' + g.titel + '</b><span>' + g.text + '</span>', 'ly-t-ent'); try { audio.play('pickup'); } catch (e) { /* egal */ }
      }
    }
    ui.update();
  }, { order: -10, always: true });
  loop.add((dt, t) => { camera.updateMatrixWorld(); sky.update(dt, t, camera, steuerung.pos, veil); sky.cloudMat.emissiveIntensity = 0.62; fuellLicht.intensity = 0.95 * Math.max(0, Math.min(1, sky.sunDir.y * 3)); regenTick(dt); schneeTick(dt); veil.update(dt, t); }, { order: 0, always: true });   // Wolken heller: keine dunklen Unterseiten
  loop.add(() => input.endFrame(), { order: 100, always: true });
  loop.start();

  await schritt(0.8, 'Die Klasse kommt …');
  // alle Menschen schon beim Laden vorbereiten (sonst ruckelt es, wenn jemand zum ersten Mal auftaucht)
  for (const id of Object.keys(LEUTE)) { const x = await person(id); x.f.group.visible = false; }
  await statistenLaden();
  await schritt(0.9, 'Gleich klingelt es …');
  // Start
  // Für Lehrpersonen: im passenden Kapitel starten, zum Ort springen, Situation beginnt (Ergebnis zählt wie im Spiel)
  async function situationProbieren(w) {
    const id = w.situation, sz = SZENEN[id];
    S = neuerStand(w.name, w.figur);
    const passt = (x) => (x.kap || 1) >= sz.ab && (x.kap || 1) <= (sz.bis || 10) && (!sz.schritt || x.id === sz.schritt) && (!sz.zeit || ((x.uhr || 8) >= sz.zeit[0] && (x.uhr || 8) <= sz.zeit[1]));
    S.schritt = Math.max(0, SCHRITTE.findIndex(passt));
    S.merke['sitTeaser_' + id] = true; sichern();
    await los(false);
    for (let i = 0; i < 240 && (imGespraech || ui.ebeneArt()); i++) await new Promise((r) => setTimeout(r, 500));
    if (sz.start) steuerung.teleport(sz.start.x, sz.start.z, sz.start.yaw);
    sitSichtbarkeit();
    await new Promise((r) => setTimeout(r, 1500));
    if (!S.merke['sit_' + id]) sitStart(id);
  }
  async function los(neu, figur, name, abKap, module) {
    const frisch = !neu && !!(S && S.nurCodes);   // bisher nur Codes gespielt: Geschichte von vorn mit Einleitung, Jetons und Belohnungen bleiben
    if (frisch) { delete S.nurCodes; sichern(); }
    if (neu) { fotosLoeschen(platz); for (const k of Object.keys(FOTOS)) delete FOTOS[k]; S = neuerStand(name, figur); if (abKap > 1) S.schritt = Math.max(0, kapStart(abKap)); if (module) for (const [f, n] of Object.entries(module)) if (n >= 1) fachStand(f).modul = n; sichern(); }
    await spielerFigur(S.figur);
    if (!neu) fotosLaden(platz).then((f) => { for (const k of Object.keys(FOTOS)) delete FOTOS[k]; Object.assign(FOTOS, f); });   // Fotos dieses Spielstands zurück
    laeuft = true;
    if (S.fertig) {
      await starteSchritt(letzterHaupt(), false);
      steuerung.teleport(welt.orte.hof.x, welt.orte.hof.z, Math.PI);
      ui.auftrag({ kapitel: kapName(SCHRITTE[letzterHaupt()].kap), ...FREI });
      return;
    }
    // weiterspielen: an den Anfang des Schritts (mit Ort, ohne Einleitung). Steht man in einer Unterrichtsstunde, die jetzt
    // ausgeschaltet ist (alter Spielstand), geht es mit der nächsten Szene der Geschichte weiter.
    if (!neu && SCHRITTE[S.schritt] && SCHRITTE[S.schritt].neben && !imHauptweg(SCHRITTE[S.schritt])) { let j = S.schritt; while (j < SCHRITTE.length - 1 && !imHauptweg(SCHRITTE[j])) j++; S.schritt = j; S.schrittId = SCHRITTE[j].id; sichern(); }
    const st = SCHRITTE[S.schritt];
    const ort = welt.orte[(st.start && st.start.teleport) || (S.schritt ? 'halle' : 'busAnkunft')];
    const pause = !neu && !frisch && S.zuletzt ? Date.now() - S.zuletzt : 0;
    if (neu && abKap > 1) await vorspann(st);   // Einstieg über die Kapitelwahl: mit Vorspann
    if (neu && st && INHALT[st.kap || 1] && (st.kap || 1) !== 1) ui.toast('<b>ℹ️ In diesem Kapitel</b><span>' + INHALT[st.kap || 1] + ' Wenn es zu viel wird: ⏸ → Kurz raus.</span>');
    await starteSchritt(S.schritt, neu || frisch);
    if (!neu && !frisch && ort) steuerung.teleport(ort.x, ort.z, ort.yaw);
    // Länger nicht gespielt (Unterricht ist oft eine Woche später): kurzer Rückblick, wo man steht
    if (pause > 18 * 3600 * 1000 && st) {
      const tage = Math.round(pause / 86400000), kap = st.kap || 1;
      const freunde = besteFreunde().slice(0, 2).map((id) => LEUTE[id] && LEUTE[id].name).filter(Boolean);
      setTimeout(() => ui.bild('Was bisher geschah', 'Kapitel ' + kap + ' „' + (KAPITEL[kap] || '') + '“. ' + (freunde.length ? 'Dir nahe: ' + freunde.join(' und ') + '. ' : '') + 'Jetzt: ' + st.titel + ' – ' + st.ziel + (tage >= 2 ? ' (Du warst ' + tage + ' Tage weg.)' : ''), 7), 900);
    }
  }

  // Tests
  window.LYCEE = {
    get zustand() { return S; }, get schritt() { return SCHRITTE[S ? S.schritt : 0].id; }, get imGespraech() { return imGespraech; },
    welt, steuerung, leute, sky, camera, scene, req, ui, rr, km,
    ladePerson: (d) => ladePerson(veil, mitWinter(d)), winterKleidung, get gerd() { return tiere.gerdInfo; },   // Test: Figuren und Winterkleidung ansehen
    springe: async (i) => { await starteSchritt(typeof i === 'number' ? i : SCHRITTE.findIndex((s) => s.id === i), true); },
    sitProbe: (id) => situationProbieren({ situation: id, name: 'Sam', figur: 0 }),   // Test: Situation wie „Für Lehrpersonen“ starten
    freiZeit: (t) => { if (freiLauf) freiLauf.rest = Math.max(0.05, freiLauf.dauer - t); },   // Test: im freien Moment vorspulen
    get freiT() { return freiLauf ? freiLauf.dauer - freiLauf.rest : null; },
    foto: (z) => fotoAusWelt(z),   // Test: ein Foto aus der Welt (dataURL)
    bericht: () => kmApi.geschichteBericht(),   // Test: was die Lehrer-Ansicht bekommt
    teleport: (ort, yaw) => { const o = typeof ort === 'string' ? welt.orte[ort] : ort; steuerung.teleport(o.x, o.z, yaw !== undefined ? yaw : o.yaw); steuerung.kamera(0.016, true); weitsichtAlle(); },
    get weitsicht() { return { teile: weitListe ? weitListe.length : 0, aus: weitAus }; },
    rede, los, audio, SITZ, input, get spruch() { return { wer: !!spruchWer }; }, get naechste() { return naechste && naechste.id; },
    get probe() { return probe; }, set mutTempo(v) { mutTempo = v; },
    daten: { SCHRITTE, STATISTEN, LEUTE, BLAETTER, MATHE, LEKTIONEN, GESPRAECHE }, ia, aktion, botengang, buchstaben, dosen, haustier, spur, schneemann, laub, pfuetzen, pokale, gdPruefen: (dt = 5) => garderobePruefen(dt), jagd, jagdAnzeige, emote: (a, o) => emoteSpielen(a, o), anziehen: (id) => gleichAnziehen(id), umbau: async () => { const p = steuerung.pos.clone(), y = spieler.group.rotation.y; await spielerFigur(S.figur); spieler.group.position.copy(p); spieler.group.rotation.y = y; }, emoteFrei: () => emoteFrei().map((d) => d.wert), leuteAntworten, kicker3d, billard, garderobe: () => S && S.garderobe, get iaNah() { return iaNah && iaNah.tu; },
    hs, tt3d, zufall, fussball, volley, verkehr, elfmeter, sticker, fahrer, get fahrt() { return fahrt; }, get spieler() { return spieler; }, vorspann: (k) => vorspann(SCHRITTE.find((x) => (x.kap || 1) === k) || SCHRITTE[0]), gesteZu, handschlagMit, get statisten() { return statisten; }, musik,
  };

  onProgress(1, '');
  if (test && params.get('sit') && SZENEN[params.get('sit')]) { situationProbieren({ situation: params.get('sit'), name: 'Sam', figur: +(params.get('figur') || 0) }); return window.LYCEE; }   // Test: Situation direkt
  if (test && params.get('start')) { await los(true, +(params.get('figur') || 0), 'Sam'); return window.LYCEE; }
  const lehrer = () => ui.lehrer({ paket, bereinige,
    speichern: (b) => { speicherePaket(b); paket = b; },
    zuruecksetzen: () => { speicherePaket(null); paket = GRUNDPAKET; } });
  ui.speicherName = () => speicherName();
  ui.sitListe = Object.entries(SZENEN).map(([id, sz]) => ({ id, titel: sz.titel[0] + ' ' + sz.titel[1], ab: sz.ab }));
  const plaetze = () => [1, 2, 3].map((p) => { const s2 = lies(p); return s2 && s2.name ? { name: s2.name, kap: (SCHRITTE[s2.schritt] || {}).kap || 1, fertig: !!s2.fertig, zeit: s2.zeit || 0, nurCodes: !!s2.nurCodes } : null; });
  // Startmenü „🎟 Code eingeben“: Mission oder Training sofort, ohne die Geschichte zu starten. Danach zurück zum Startmenü.
  async function codeModus(w) {
    if (w.neu) { fotosLoeschen(platz); for (const k of Object.keys(FOTOS)) delete FOTOS[k]; S = neuerStand(w.name, w.figur); S.nurCodes = true; sichern(); }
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
    w = await ui.titel({ gespeichert: !!(S && S.name), figuren: FIGUREN, lehrer, platz, plaetze,
      wechsle: (p) => { platz = p; try { localStorage.setItem('lycee.platz', String(p)); } catch (e) { /* privat */ } S = neuStart(lies()); return !!(S && S.name); } });
    if (!w.code) break;
    await codeModus(w);
  }
  if (w.weiter) await los(false);
  else if (w.situation && SZENEN[w.situation]) await situationProbieren(w);   // Lehrperson: eine schwierige Situation direkt ausprobieren
  else await los(true, w.figur, w.name, w.kapitel, w.module);   // Lehrperson kann direkt in einem Kapitel starten
  return window.LYCEE;
}
