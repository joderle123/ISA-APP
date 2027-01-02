// Garderobe: Belohnungen zum Anziehen und ein Haustier, das mitläuft (Auftrag 20.11.: „Rewards … Skins, Schuhe, Kappen,
// Brillen, ein Haustier … damit sie Motivation haben – so in etwa wie bei Fortnite“).
// Alles wird durch Nebenaufgaben VERDIENT: keine Zufallskisten, kein Geld, nichts auf Zeit, nichts geht verloren.
// Gesperrte Dinge zeigen, wie man sie bekommt (Ziel statt Glück). Jedes Teil prüft nur den Spielstand.
const m = (S) => S.merke || {};
const ruhe3 = (S) => Object.values((m(S).ruhe || {}).best || {}).filter((n) => n >= 3).length;
const baby3 = (S) => Object.values((m(S).baby || {}).best || {}).filter((n) => n >= 3).length;
const fokus3 = (S) => Object.values((m(S).fokus || {}).best || {}).filter((n) => n >= 3).length;
const wunde3 = (S) => Object.values((m(S).wunde || {}).best || {}).filter((n) => n >= 3).length;
const schlaf3 = (S) => Object.values((m(S).schlaf || {}).best || {}).filter((n) => n >= 3).length;
const sauber3 = (S) => Object.values((m(S).sauber || {}).best || {}).filter((n) => n >= 3).length;
const gesicht3 = (S) => Object.values((m(S).gesicht || {}).best || {}).filter((n) => n >= 3).length;
const morgen3 = (S) => Object.values((m(S).morgen || {}).best || {}).filter((n) => n >= 3).length;
const ohr3 = (S) => Object.values((m(S).ohr || {}).best || {}).filter((n) => n >= 3).length;
const palast3 = (S) => Object.values((m(S).palast || {}).best || {}).filter((n) => n >= 3).length;
const maler3 = (S) => Object.values((m(S).maler || {}).best || {}).filter((n) => n >= 3).length;
const feed3 = (S) => Object.values((m(S).feed || {}).best || {}).filter((n) => n >= 3).length;
const kanu3 = (S) => Object.values((m(S).kanu || {}).best || {}).filter((n) => n >= 3).length;
const beruf3 = (S) => Object.values((m(S).beruf || {}).best || {}).filter((n) => n >= 3).length;
const rohr3 = (S) => Object.values((m(S).rohr || {}).best || {}).filter((n) => n >= 3).length;
const koch3 = (S) => Object.values((m(S).koch || {}).best || {}).filter((n) => n >= 3).length;
const markt3 = (S) => Object.values((m(S).markt || {}).best || {}).filter((n) => n >= 3).length;
const knips3 = (S) => Object.values((m(S).knips || {}).best || {}).filter((n) => n >= 3).length;
const radweg3 = (S) => Object.values((m(S).radweg || {}).best || {}).filter((n) => n >= 3).length;
const tischrunde3 = (S) => Object.values((m(S).tischrunde || {}).best || {}).filter((n) => n >= 3).length;
const brief3 = (S) => Object.values((m(S).brief || {}).best || {}).filter((n) => n >= 3).length;
const knack3 = (S) => Object.values((m(S).knack || {}).best || {}).filter((n) => n >= 3).length;
const vortrag3 = (S) => Object.values((m(S).vortrag || {}).best || {}).filter((n) => n >= 3).length;
const regal3 = (S) => Object.values((m(S).regal || {}).best || {}).filter((n) => n >= 3).length;
const hund3 = (S) => Object.values((m(S).hundtreff || {}).best || {}).filter((n) => n >= 3).length;
const service3 = (S) => Object.values((m(S).service || {}).best || {}).filter((n) => n >= 3).length;
const hemd3 = (S) => Object.values((m(S).hemd || {}).best || {}).filter((n) => n >= 3).length;
const umzug3 = (S) => Object.values((m(S).umzug || {}).best || {}).filter((n) => n >= 3).length;
const flug3 = (S) => Object.values((m(S).flug || {}).best || {}).filter((n) => n >= 3).length;
const seite3 = (S) => Object.values((m(S).seitenlage || {}).best || {}).filter((n) => n >= 3).length;
const geld3 = (S) => Object.values((m(S).bancomat || {}).best || {}).filter((n) => n >= 3).length;
const feuer3 = (S) => Object.values((m(S).feuer || {}).best || {}).filter((n) => n >= 3).length;
const gespr3 = (S) => Object.values((m(S).gespraech || {}).best || {}).filter((n) => n >= 3).length;
const wohn3 = (S) => Object.values((m(S).wohnung || {}).best || {}).filter((n) => n >= 3).length;
import { pokaleVon } from './pokale.js';
import { GEBIETE, MEISTERSTUECKE, MANTEL, MANTEL_AB, gebietStand, gebietFertig, schwerZahl } from './alltag.js';
import { lebenSterne } from './leben-sterne.js';
const pokale = (S) => pokaleVon(S).length;
// Sport-Rang (wie im Sport-Menü, spiel.js): alle Siege gegen Spielfiguren zusammen
const SIEG_KEYS = ['turnierSiege', 'kickerSiege', 'ttSiege', 'billardSiege', 'dartsSiege', 'basket5Siege', 'fussball5Siege', 'volleySiege', 'streetballSiege', 'horseSiege', 'skateCupSiege', 'snowCupSiege'];
const sportSiege = (S) => SIEG_KEYS.reduce((a, k) => a + (m(S)[k] || 0), 0);
// Lern-Ziele (Umbau 3.12.2026: Jetons und Teile gibt es fürs Lernen – Trainings, Kompass, Lektionen, Arbeitsblätter)
const kmF = (S) => (m(S).km && m(S).km.fertig) || {};
const ptBesiegt = (S) => Object.entries(kmF(S)).filter(([c, e]) => /^TEST-/.test(c) && e && e.spiel && e.spiel.belohnt).length;
const kpZahl = (S) => Object.keys(kmF(S)).filter((c) => /^KP/.test(c)).length;
const lektionen = (S) => Object.keys(S.lektionen || {}).length;
const faecher = (S) => ['DE', 'MA', 'FR'].filter((f) => Object.keys(kmF(S)).some((c) => c.indexOf('TEST-' + f) === 0)).length;
const lernen = (S) => m(S).lernen || 0;

export const ARTEN = [['kopf', '🧢 Kopf'], ['haar', '💇 Haarfarbe'], ['brille', '🕶️ Brille'], ['oben', '👕 Oberteil'], ['schuhe', '👟 Schuhe'], ['fahrt', '🛹 Brett & Trotti'], ['tier', '🐾 Haustier'], ['ruecken', '🎒 Rücken'], ['hals', '🧣 Hals'], ['huefte', '🩲 Hüfte'], ['spur', '✨ Spur'], ['emote', '🙌 Emotes']];

export const GARDEROBE = [
  // Kopf
  { id: 'k_start', art: 'kopf', wert: 'cap', farbe: '#2fb8a8', sy: '🧢', name: 'Cap „Annexe 7P2“', hinweis: 'Geschenk zum Schulstart', test: () => true },
  { id: 'k_beanie', art: 'kopf', wert: 'muetze', farbe: '#2b2f4a', sy: '🧶', name: 'Skate-Beanie', hinweis: 'Im Tischkicker gewinnen', test: (S) => (m(S).kickerSiege || 0) >= 1 },
  { id: 'k_bucket', art: 'kopf', wert: 'bucket', farbe: '#e9c46a', sy: '👒', name: 'Fischerhut „Foto“', hinweis: 'Im Fotomodus 5 Fotos machen', test: (S) => (m(S).fotos || 0) >= 5 },
  { id: 'k_meinekh', art: 'kopf', wert: 'kopfhoerer', farbe: '#15b8a6', sy: '🎧', name: 'Deine Kopfhörer', hinweis: '🧍 Wie du wirkst: bei allen vier Menschen geschafft', test: (S) => (((m(S).auftritt || {}).leute || {}).kopf || []).length >= 4 },
  { id: 'k_kopfhoerer', art: 'kopf', wert: 'kopfhoerer', farbe: '#ff7ac8', sy: '🎧', name: 'Kopfhörer „Bass“', hinweis: 'Tanzfläche: 2000 Punkte', test: (S) => (m(S).tanzRekord || 0) >= 2000 },
  { id: 'k_propeller', art: 'kopf', wert: 'propeller', farbe: '#5ec8ff', sy: '🚁', name: 'Propellermütze', hinweis: 'Skate-Ecke: 25 Punkte', test: (S) => (m(S).skateRekord || 0) >= 25 },
  { id: 'k_cap_gold', art: 'kopf', wert: 'cap', farbe: '#ffd166', sy: '🧢', name: 'Goldene Cap', hinweis: '20× lernen (Arbeitsblatt oder Lektion)', test: (S) => lernen(S) >= 20 },
  { id: 'k_billard', art: 'kopf', wert: 'cap', farbe: '#151515', sy: '🎱', name: 'Cap „8-Ball“', hinweis: 'Im Billard einmal gewinnen', test: (S) => (m(S).billardSiege || 0) >= 1 },
  { id: 'k_bommel', art: 'kopf', wert: 'muetze', farbe: '#e0384f', sy: '⛸️', name: 'Wollmütze „Winter“', hinweis: 'Kompass: 3 Kapitel vertiefen', test: (S) => kpZahl(S) >= 3 },
  { id: 'k_sommerhut', art: 'kopf', wert: 'bucket', farbe: '#ff9ecb', sy: '🍦', name: 'Sommerhut „Tutti Frutti“', hinweis: 'Prüfungs-Training: 2 Probe-Tests geschafft', test: (S) => ptBesiegt(S) >= 2 },
  { id: 'k_ohren', art: 'kopf', wert: 'ohren', farbe: '#ff7ac8', sy: '🐱', name: 'Katzenohren', hinweis: 'Dein Haustier 20× streicheln', test: (S) => (m(S).tierStreicheln || 0) >= 20 },
  { id: 'k_dino', art: 'kopf', wert: 'dino', farbe: '#4caf50', sy: '🦖', name: 'Dino-Kapuze', hinweis: 'Fußball auf dem Stade: 10 Tore', test: (S) => (m(S).tore || 0) >= 10 },
  { id: 'k_einhorn', art: 'kopf', wert: 'einhorn', farbe: '#b197fc', sy: '🦄', name: 'Einhorn-Haarreif', hinweis: 'Prüfungs-Training: 5 Probe-Tests geschafft', test: (S) => ptBesiegt(S) >= 5 },
  { id: 'k_entdecker', art: 'kopf', wert: 'bucket', farbe: '#c8a26a', sy: '🧭', name: 'Entdeckerhut', hinweis: 'Kompass: 8 Kapitel vertiefen', test: (S) => kpZahl(S) >= 8 },
  { id: 'k_krone', art: 'kopf', wert: 'krone', farbe: '#ffd23f', sy: '👑', name: 'Krone „Lern-Legende“', hinweis: '50× lernen (Arbeitsblatt oder Lektion)', test: (S) => lernen(S) >= 50 },
  // Brillen
  { id: 'r_umzug', art: 'ruecken', wert: 'rucksack', farbe: '#e8622c', sy: '🎒', name: 'Umzugsrucksack', hinweis: '🔑 Wohnung übernehmen: in allen drei Runden kein Mangel übersehen', test: (S) => wohn3(S) >= 3 },
  { id: 'b_fahr', art: 'brille', wert: 'sport', farbe: '#f2c230', sy: '🥽', name: 'Fahrerbrille', hinweis: '🚘 Fahrschule: Prüfungsfahrt bestehen', test: (S) => !!(m(S).fuehrer || {}).praxis },
  { id: 'b_sonne', art: 'brille', wert: 'sonne', farbe: '#1b1f27', sy: '🕶️', name: 'Sonnenbrille', hinweis: 'Lektionen: 3 geschafft', test: (S) => lektionen(S) >= 3 },
  { id: 'b_herz', art: 'brille', wert: 'herz', farbe: '#e85d75', sy: '💗', name: 'Herzbrille', hinweis: 'Kompass: 5 Kapitel vertiefen', test: (S) => kpZahl(S) >= 5 },
  { id: 'b_sport', art: 'brille', wert: 'sport', farbe: '#ff9f1c', sy: '🥽', name: 'Sportbrille', hinweis: 'Elfmeter: 4 von 5 Toren', test: (S) => (m(S).elfmeterRekord || 0) >= 4 },
  { id: 'b_stern', art: 'brille', wert: 'stern', farbe: '#b197fc', sy: '⭐', name: 'Sternbrille', hinweis: 'Kevin rennt: 300 Punkte', test: (S) => (m(S).kevinRekord || 0) >= 300 },
  // Oberteile (Skins)
  { id: 'o_jugendhaus', art: 'oben', wert: '#2fb8a8', sy: '🟩', name: 'Hoodie „Pausenraum“', hinweis: 'Im Pausenraum 3-mal Kicker oder Tanz', test: (S) => (m(S).kicker || 0) + (m(S).tanz || 0) >= 3 },
  { id: 'o_neon', art: 'oben', wert: '#39ff14', sy: '⚡', name: 'Shirt „Neon“', hinweis: 'Prüfungs-Training: 3 Probe-Tests geschafft', test: (S) => ptBesiegt(S) >= 3 },
  { id: 'o_galaxie', art: 'oben', wert: '#4b2f8a', sy: '🌌', name: 'Hoodie „Galaxie“', hinweis: 'Kompass: 15 Kapitel vertiefen', test: (S) => kpZahl(S) >= 15 },
  { id: 'o_trikot', art: 'oben', wert: '#c0392b', sy: '⚽', name: 'Trikot „Stade Annexe“', hinweis: 'Volleyball: 10 Ballwechsel', test: (S) => (m(S).volleyRekord || 0) >= 10 },
  { id: 'o_gold', art: 'oben', wert: '#e0b43c', sy: '🏆', name: 'Jacke „Gold“', hinweis: 'Prüfungs-Training: 4 Probe-Tests geschafft', test: (S) => ptBesiegt(S) >= 4 },
  { id: 'o_kicker', art: 'oben', wert: '#1f4fa8', sy: '🏆', name: 'Trikot „Kicker-Champion“', hinweis: 'Im Kicker 3 verschiedene Leute schlagen', test: (S) => (m(S).kickerBesiegt || []).length >= 3 },
  { id: 'o_billard', art: 'oben', wert: '#151515', sy: '🎱', name: 'Weste „Billard-Profi“', hinweis: 'Im Billard 3 verschiedene Leute schlagen', test: (S) => (m(S).billardBesiegt || []).length >= 3 },
  { id: 'o_kaktus', art: 'oben', wert: '#3f9a4a', sy: '🌵', name: 'Shirt „Kevin der Kaktus“', hinweis: 'Spielautomat: 500 Punkte bei Kevin rennt', test: (S) => (m(S).kevinRekord || 0) >= 500 },
  { id: 'o_ruhe', art: 'oben', wert: '#2f8f7a', sy: '🖐️', name: 'Pulli „Ruhepuls“', hinweis: '🖐️ Ruhige Hand: in allen drei Runden 3 Sterne', test: (S) => ruhe3(S) >= 3 },
  { id: 'o_baby', art: 'oben', wert: '#3f9f8d', sy: '👶', name: 'Hoodie „Gute Nacht“', hinweis: '👶 Babysitten: in allen drei Runden 3 Sterne', test: (S) => baby3(S) >= 3 },
  { id: 'o_fokus', art: 'oben', wert: '#3b6fb0', sy: '📌', name: 'Pulli „Im Tunnel“', hinweis: '📌 Dranbleiben: in allen drei Runden 3 Sterne', test: (S) => fokus3(S) >= 3 },
  { id: 'o_wunde', art: 'oben', wert: '#2f9a62', sy: '🩹', name: 'Shirt „Erste Hilfe“', hinweis: '🩹 Kleine Verletzung: in allen drei Runden 3 Sterne', test: (S) => wunde3(S) >= 3 },
  { id: 'o_schlaf', art: 'oben', wert: '#33406b', sy: '🌙', name: 'Pulli „Ausgeschlafen“', hinweis: '🌙 Abend bis Morgen: in allen drei Runden 3 Sterne', test: (S) => schlaf3(S) >= 3 },
  { id: 'o_sauber', art: 'oben', wert: '#1fb38e', sy: '🫧', name: 'Shirt „Frisch“', hinweis: '🫧 Frisch: in allen drei Runden 3 Sterne', test: (S) => sauber3(S) >= 3 },
  { id: 'o_gesicht', art: 'oben', wert: '#c2405a', sy: '😮', name: 'Shirt „Mienenspiel“', hinweis: '😮 Mienenspiel: in allen drei Runden 3 Sterne', test: (S) => gesicht3(S) >= 3 },
  { id: 'o_morgen', art: 'oben', wert: '#e0912c', sy: '⏰', name: 'Shirt „Früh dran“', hinweis: '⏰ Bus um 7:32: in allen drei Runden 3 Sterne', test: (S) => morgen3(S) >= 3 },
  { id: 'o_ohr', art: 'oben', wert: '#2f6fd0', sy: '👂', name: 'Shirt „Ganz Ohr“', hinweis: '👂 Zuhören: in allen drei Runden 3 Sterne', test: (S) => ohr3(S) >= 3 },
  { id: 'o_palast', art: 'oben', wert: '#7a4fd0', sy: '🧠', name: 'Shirt „Kopfkino“', hinweis: '🧠 Gedächtnisweg: in allen drei Runden 3 Sterne', test: (S) => palast3(S) >= 3 },
  { id: 'o_maler', art: 'oben', wert: '#2f8f83', sy: '🖌️', name: 'Shirt „Farbklecks“', hinweis: '🖌️ Wand streichen: in allen drei Runden 3 Sterne', test: (S) => maler3(S) >= 3 },
  { id: 'o_feed', art: 'oben', wert: '#33478f', sy: '📱', name: 'Shirt „Flugmodus“', hinweis: '📱 Feed-Maschine: in allen drei Runden 3 Sterne', test: (S) => feed3(S) >= 3 },
  { id: 'o_kanu', art: 'oben', wert: '#c8402f', sy: '🛶', name: 'Shirt „Im Takt“', hinweis: '🛶 Kanu auf der Sauer: in allen drei Runden 3 Sterne', test: (S) => kanu3(S) >= 3 },
  { id: 'o_beruf', art: 'oben', wert: '#26456e', sy: '🧰', name: 'Shirt „Feierabend“', hinweis: '🧰 Ein Tag im Beruf: in allen drei Berufen 3 Sterne', test: (S) => beruf3(S) >= 3 },
  { id: 'o_rohr', art: 'oben', wert: '#2f74c8', sy: '🚰', name: 'Shirt „Haupthahn“', hinweis: '🚰 Wasser!: in allen drei Runden 3 Sterne', test: (S) => rohr3(S) >= 3 },
  { id: 'o_koch', art: 'oben', wert: '#d9693f', sy: '🍳', name: 'Shirt „Bissfest“', hinweis: '🍳 Am Herd: in allen drei Runden 3 Sterne', test: (S) => koch3(S) >= 3 },
  { id: 'o_markt', art: 'oben', wert: '#2f8f6a', sy: '🛒', name: 'Shirt „Durchblick“', hinweis: '🛒 Im Supermarkt: in allen drei Runden 3 Sterne', test: (S) => markt3(S) >= 3 },
  { id: 'o_knips', art: 'oben', wert: '#d98b45', sy: '📸', name: 'Shirt „Blickwinkel“', hinweis: '📸 Gutes Bild: in allen drei Runden 3 Sterne', test: (S) => knips3(S) >= 3 },
  { id: 'o_radweg', art: 'oben', wert: '#2f8f86', sy: '🚲', name: 'Shirt „Freie Bahn“', hinweis: '🚲 Mit dem Rad: in allen drei Runden 3 Sterne', test: (S) => radweg3(S) >= 3 },
  { id: 'o_tischrunde', art: 'oben', wert: '#8a6bbd', sy: '💬', name: 'Shirt „Alle dran“', hinweis: '💬 Am runden Tisch: in allen drei Runden 3 Sterne', test: (S) => tischrunde3(S) >= 3 },
  { id: 'o_brief', art: 'oben', wert: '#f0c02e', sy: '📬', name: 'Shirt „Erledigt“', hinweis: '📬 Post!: in allen drei Runden 3 Sterne', test: (S) => brief3(S) >= 3 },
  { id: 'o_knack', art: 'oben', wert: '#2f62b8', sy: '🔐', name: 'Shirt „Tresor“', hinweis: '🔐 Geknackt!: in allen drei Runden 3 Sterne', test: (S) => knack3(S) >= 3 },
  { id: 'o_vortrag', art: 'oben', wert: '#7a3e9d', sy: '🎤', name: 'Hemd „Bühne“', hinweis: '🎤 Vor der Klasse: in allen drei Runden 3 Sterne', test: (S) => vortrag3(S) >= 3 },
  { id: 'o_regal', art: 'oben', wert: '#1f8a70', sy: '🛠️', name: 'Arbeitsjacke „Werkstatt“', hinweis: '🛠️ Regal an die Wand: in allen drei Runden 3 Sterne', test: (S) => regal3(S) >= 3 },
  { id: 'o_hund', art: 'oben', wert: '#8f5c30', sy: '🐕', name: 'Jacke „Fellnase“', hinweis: '🐕 Fremder Hund: in allen drei Runden 3 Sterne', test: (S) => hund3(S) >= 3 },
  { id: 'o_service', art: 'oben', wert: '#23304d', sy: '🍹', name: 'Weste „Service“', hinweis: '🍹 Probetag im Service: in allen drei Runden 3 Sterne', test: (S) => service3(S) >= 3 },
  { id: 'o_hemd', art: 'oben', wert: '#b9d3f2', sy: '👔', name: 'Hemd „Erster Eindruck“', hinweis: '👔 Ausgehfertig: in allen drei Runden 3 Sterne', test: (S) => hemd3(S) >= 3 },
  { id: 'o_umzug', art: 'oben', wert: '#e2703a', sy: '📦', name: 'Jacke „Umzug“', hinweis: '📦 Umzug: in allen drei Runden 3 Sterne', test: (S) => umzug3(S) >= 3 },
  { id: 'o_pilot', art: 'oben', wert: '#e8b93a', sy: '✈️', name: 'Jacke „Cockpit“', hinweis: '✈️ Flughafen: in allen drei Runden 3 Sterne', test: (S) => flug3(S) >= 3 },
  { id: 'o_ersthilfe', art: 'oben', wert: '#1f8f6d', sy: '⛑️', name: 'Jacke „Ersthilfe“', hinweis: '⛑️ Seitenlage: in allen drei Runden 3 Sterne', test: (S) => seite3(S) >= 3 },
  { id: 'o_nachtblau', art: 'oben', wert: '#1c2c54', sy: '🧥', name: 'Jacke „Nachtblau“', hinweis: '🏧 Geldautomat: in allen drei Runden 3 Sterne', test: (S) => geld3(S) >= 3 },
  { id: 'o_einsatz', art: 'oben', wert: '#b3261e', sy: '🧥', name: 'Einsatzjacke', hinweis: '🔥 Feuer!: in allen drei Lagen 3 Sterne', test: (S) => feuer3(S) >= 3 },
  { id: 'o_arbeit', art: 'oben', wert: '#24507a', sy: '🧥', name: 'Arbeitsjacke', hinweis: '💼 Das Gespräch: in allen drei Betrieben 3 Sterne', test: (S) => gespr3(S) >= 3 },
  // Schuhe
  { id: 's_rot', art: 'schuhe', wert: '#d6452f', sy: '👟', name: 'Sneaker „Feuer“', hinweis: '8× lernen (Arbeitsblatt oder Lektion)', test: (S) => lernen(S) >= 8 },
  { id: 's_neon', art: 'schuhe', wert: '#39ff14', sy: '💚', name: 'Sneaker „Neon“', hinweis: 'Tanzfläche: 3 Sterne', test: (S) => (m(S).tanzSterne || 0) >= 3 },
  { id: 's_weiss', art: 'schuhe', wert: '#f4f4f0', sy: '🤍', name: 'Sneaker „Weiß“', hinweis: 'Das erste Kompass-Kapitel vertiefen', test: (S) => kpZahl(S) >= 1 },
  { id: 's_gold', art: 'schuhe', wert: '#ffd166', sy: '✨', name: 'Sneaker „Gold“', hinweis: 'Im Fotomodus 20 Fotos machen', test: (S) => (m(S).fotos || 0) >= 20 },
  // Brett und Trottinette (Farbe beim nächsten Aufsteigen)
  { id: 'f_neon', art: 'fahrt', ziel: 'deck', wert: '#ff3fa4', sy: '🛹', name: 'Brett „Neon“', hinweis: 'Lektionen: 2 geschafft', test: (S) => lektionen(S) >= 2 },
  { id: 'f_lila', art: 'fahrt', ziel: 'deck', wert: '#8e5cf7', sy: '🛹', name: 'Brett „Lila“', hinweis: 'Skate-Ecke: 20 Punkte', test: (S) => (m(S).skateRekord || 0) >= 20 },
  { id: 'f_orange', art: 'fahrt', ziel: 'trotti', wert: '#ff9f1c', sy: '🛴', name: 'Trottinette „Orange“', hinweis: 'Lektionen: 8 geschafft', test: (S) => lektionen(S) >= 8 },
  { id: 'f_feuer', art: 'fahrt', ziel: 'deck', wert: '#e8432b', sy: '🔥', name: 'Brett „Feuer“', hinweis: 'Lektionen: 5 geschafft', test: (S) => lektionen(S) >= 5 },
  { id: 'f_trotti_mint', art: 'fahrt', ziel: 'trotti', wert: '#7fd4b0', sy: '🛴', name: 'Trottinette „Minze“', hinweis: 'Die erste Lektion schaffen', test: (S) => lektionen(S) >= 1 },
  // Haustiere (laufen mit)
  { id: 't_ratte', art: 'tier', wert: 'ratte', farbe: '#9a9a9e', sy: '🐀', name: 'Ratte „Krümel“', hinweis: 'Im Pausenraum 2-mal Tischkicker spielen', test: (S) => (m(S).kicker || 0) >= 2 },
  { id: 't_frettchen', art: 'tier', wert: 'frettchen', farbe: '#d9c3a0', sy: '🦡', name: 'Frettchen „Flitzer“', hinweis: 'Kompass: 2 Kapitel vertiefen', test: (S) => kpZahl(S) >= 2 },
  { id: 't_igel', art: 'tier', wert: 'igel', farbe: '#7a5a3a', sy: '🦔', name: 'Igel „Stachel“', hinweis: 'Lese-Ecke: 3 Hefte lesen', test: (S) => (m(S).gelesen || []).length >= 3 },
  { id: 't_hamster', art: 'tier', wert: 'hamster', farbe: '#e8b070', sy: '🐹', name: 'Hamster „Pommes“', hinweis: 'Prüfungs-Training: den ersten Probe-Test schaffen', test: (S) => ptBesiegt(S) >= 1 },
  { id: 't_schildkroete', art: 'tier', wert: 'schildkroete', farbe: '#5f8a4a', sy: '🐢', name: 'Schildkröte „Turbo“', hinweis: 'Prüfungs-Training in allen 3 Fächern', test: (S) => faecher(S) >= 3 },
  { id: 't_wiesel', art: 'tier', wert: 'wiesel', farbe: '#a0673a', sy: '🦦', name: 'Wiesel „Blitz“', hinweis: '30× lernen (Arbeitsblatt oder Lektion)', test: (S) => lernen(S) >= 30 },
  { id: 't_eichhoernchen', art: 'tier', wert: 'eichhoernchen', farbe: '#c0602a', sy: '🐿️', name: 'Eichhörnchen „Nussi“', hinweis: 'Im Herbst 5× in den Laubhaufen springen', test: (S) => (m(S).laub || 0) >= 5 },
  { id: 't_kaetzchen', art: 'tier', wert: 'kaetzchen', farbe: '#e9a23b', sy: '🐱', name: 'Kätzchen „Mimi“', hinweis: 'Hund Bonbon 5× besuchen', test: (S) => (m(S).hundBesuche || 0) >= 5 },
  // Haarfarbe (über die eigene Frisur): Pokale, Jahreszeiten-Spiele
  { id: 'h_pink', art: 'haar', wert: '#ff6fb5', sy: '💗', name: 'Haare „Pink“', hinweis: '2 Pokale im Regal des Pausenraums', test: (S) => pokale(S) >= 2 },
  { id: 'h_blau', art: 'haar', wert: '#3f7fff', sy: '💙', name: 'Haare „Blau“', hinweis: '4 Pokale im Regal des Pausenraums', test: (S) => pokale(S) >= 4 },
  { id: 'h_gruen', art: 'haar', wert: '#35c27a', sy: '💚', name: 'Haare „Grün“', hinweis: 'Im Herbst 10× in den Laubhaufen', test: (S) => (m(S).laub || 0) >= 10 },
  { id: 'h_lila', art: 'haar', wert: '#9b5cf7', sy: '💜', name: 'Haare „Lila“', hinweis: 'Kompass: 12 Kapitel vertiefen', test: (S) => kpZahl(S) >= 12 },
  { id: 'h_platin', art: 'haar', wert: '#efe6cf', sy: '🤍', name: 'Haare „Platin“', hinweis: 'Im Winter einen Schneemann bauen', test: (S) => (m(S).schneemann || 0) >= 1 },
  { id: 'h_feuer', art: 'haar', wert: '#e2462e', sy: '❤️‍🔥', name: 'Haare „Feuerrot“', hinweis: '7 Pokale im Regal des Pausenraums', test: (S) => pokale(S) >= 7 },
  // Spur (spur.js): erscheint beim Rennen, Fahren und Rutschen
  { id: 'sp_funken', art: 'spur', wert: 'funken', sy: '✨', name: 'Spur „Funken“', hinweis: '15× lernen (Arbeitsblatt oder Lektion)', test: (S) => lernen(S) >= 15 },
  { id: 'sp_herzen', art: 'spur', wert: 'herzen', sy: '💖', name: 'Spur „Herzen“', hinweis: 'Dein Haustier 10× streicheln', test: (S) => (m(S).tierStreicheln || 0) >= 10 },
  { id: 'sp_sterne', art: 'spur', wert: 'sterne', sy: '⭐', name: 'Spur „Sterne“', hinweis: 'Kompass: 4 Kapitel vertiefen', test: (S) => kpZahl(S) >= 4 },
  { id: 'sp_schnee', art: 'spur', wert: 'schnee', sy: '❄️', name: 'Spur „Schneeflocken“', hinweis: 'Prüfungs-Training: 6 Probe-Tests geschafft', test: (S) => ptBesiegt(S) >= 6 },
  { id: 'sp_regenbogen', art: 'spur', wert: 'regenbogen', sy: '🌈', name: 'Spur „Regenbogen“', hinweis: '10× lernen (Arbeitsblatt oder Lektion)', test: (S) => (m(S).lernen || 0) >= 10 },
  { id: 'sp_flammen', art: 'spur', wert: 'flammen', sy: '🔥', name: 'Spur „Flammen“', hinweis: 'Sport-Rang „Profi“: 15 Siege', test: (S) => sportSiege(S) >= 15 },
  { id: 'sp_blitze', art: 'spur', wert: 'blitze', sy: '⚡', name: 'Spur „Blitze“', hinweis: 'Sport-Rang „Star“: 25 Siege', test: (S) => sportSiege(S) >= 25 },
  { id: 'sp_kronen', art: 'spur', wert: 'kronen', sy: '👑', name: 'Spur „Kronen“', hinweis: 'Gewinne ein Pausen-Turnier (⚽-Menü)', test: (S) => (m(S).turnierSiege || 0) >= 1 },
  { id: 'sp_diamant', art: 'spur', wert: 'diamant', sy: '💎', name: 'Spur „Diamanten“', hinweis: 'Sport-Rang „Ikone“: 60 Siege', test: (S) => sportSiege(S) >= 60 },
  // Rücken (ruecken.js): Rucksäcke und mehr, am Rücken der Figur
  { id: 'r_schul', art: 'ruecken', wert: 'rucksack', farbe: '#2fb8a8', sy: '🎒', name: 'Rucksack „Annexe“', hinweis: 'Geschenk zum Schulstart', test: () => true },
  { id: 'r_teddy', art: 'ruecken', wert: 'teddy', farbe: '#e85d75', sy: '🧸', name: 'Teddy im Rucksack', hinweis: 'Kompass: 20 Kapitel vertiefen', test: (S) => kpZahl(S) >= 20 },
  { id: 'r_gitarre', art: 'ruecken', wert: 'gitarre', farbe: '#1d1f24', sy: '🎸', name: 'Gitarrenkoffer', hinweis: 'Im Pausenraum 3× die Musik wechseln', test: (S) => (m(S).musikGewechselt || 0) >= 3 },
  { id: 'r_skate', art: 'ruecken', wert: 'skate', farbe: '#ff3fa4', sy: '🛹', name: 'Brett auf dem Rücken', hinweis: 'Skate-Ecke: 15 Punkte', test: (S) => (m(S).skateRekord || 0) >= 15 },
  { id: 'r_panzer', art: 'ruecken', wert: 'panzer', farbe: '#5f8a4a', sy: '🐢', name: 'Schildkrötenpanzer', hinweis: 'Tischtennis 3-mal gewinnen', test: (S) => (m(S).ttSiege || 0) >= 3 },
  { id: 'r_rakete', art: 'ruecken', wert: 'rakete', farbe: '#d6452f', sy: '🚀', name: 'Spielzeug-Rakete', hinweis: 'Kevin rennt: 1000 Punkte', test: (S) => (m(S).kevinRekord || 0) >= 1000 },
  { id: 'r_fluegel', art: 'ruecken', wert: 'fluegel', farbe: '#f7f4ee', sy: '🪶', name: 'Flügel', hinweis: 'Prüfungs-Training: 8 Probe-Tests geschafft', test: (S) => ptBesiegt(S) >= 8 },
  // Emotes (Emote-Rad, Taste X oder Knopf 🙌): kurze Gesten und Tänze. Vier gibt es von Anfang an, der Rest wird verdient.
  { id: 'e_winken', art: 'emote', wert: 'winken', sy: '👋', name: 'Winken', hinweis: 'Von Anfang an (auch Taste H)', test: () => true },
  { id: 'e_jubeln', art: 'emote', wert: 'jubeln', sy: '🎉', name: 'Jubeln', hinweis: 'Von Anfang an (auch Taste J)', test: () => true },
  { id: 'e_tanzen', art: 'emote', wert: 'tanzen', sy: '🕺', name: 'Tanzen', hinweis: 'Von Anfang an (auch Taste K)', test: () => true },
  { id: 'e_zucken', art: 'emote', wert: 'zucken', sy: '🤷', name: 'Schulterzucken', hinweis: 'Von Anfang an', test: () => true },
  { id: 'e_daumen', art: 'emote', wert: 'daumen', sy: '👍', name: 'Daumen hoch', hinweis: '5 Leuten zuwinken (Smiley-Knopf)', test: (S) => (m(S).gewunken || 0) >= 5 },
  { id: 'e_klatschen', art: 'emote', wert: 'klatschen', sy: '👏', name: 'Klatschen', hinweis: 'Das erste Arbeitsblatt bearbeiten', test: (S) => lernen(S) >= 1 },
  { id: 'e_denken', art: 'emote', wert: 'denken', sy: '🤔', name: 'Nachdenken', hinweis: '5× lernen (Arbeitsblatt oder Lektion)', test: (S) => (m(S).lernen || 0) >= 5 },
  { id: 'e_herz', art: 'emote', wert: 'herz', sy: '💞', name: 'Herz-Hände', hinweis: 'Kompass: 6 Kapitel vertiefen', test: (S) => kpZahl(S) >= 6 },
  { id: 'e_sieger', art: 'emote', wert: 'sieger', sy: '🙌', name: 'Sieger-Pose', hinweis: 'Einen Pokal im Pausenraum gewinnen', test: (S) => pokale(S) >= 1 },
  { id: 'e_facepalm', art: 'emote', wert: 'facepalm', sy: '🤦', name: 'Facepalm', hinweis: 'Kevin rennt: 100 Punkte', test: (S) => (m(S).kevinRekord || 0) >= 100 },
  { id: 'e_verbeugen', art: 'emote', wert: 'verbeugen', sy: '🙇', name: 'Verbeugung', hinweis: 'Tischtennis einmal gewinnen', test: (S) => (m(S).ttSiege || 0) >= 1 },
  { id: 'e_roboter', art: 'emote', wert: 'roboter', sy: '🤖', name: 'Roboter-Tanz', hinweis: 'Tanzfläche: 1000 Punkte', test: (S) => (m(S).tanzRekord || 0) >= 1000 },
  { id: 'e_gitarre', art: 'emote', wert: 'gitarre', sy: '🎸', name: 'Luftgitarre', hinweis: 'Im Pausenraum die Musik wechseln', test: (S) => (m(S).musikGewechselt || 0) >= 1 },
  { id: 'e_winken2', art: 'emote', wert: 'winken2', sy: '🙋', name: 'Beide Arme winken', hinweis: '5 verschiedene Emotes zeigen', test: (S) => (m(S).emoteArten || []).length >= 5 },
];

// Level (wie ein Pass – aber kostenlos, ohne Zeitlimit): zählt ALLE je verdienten Jetons, auch fürs Lernen (Arbeitsblätter,
// Lektionen). Jedes zweite Level bringt ein Teil für die Garderobe.
export const LEVEL_AB = [0, 4, 9, 15, 22, 30, 39, 49, 60, 72, 85, 99, 114, 130, 147];
export function levelVon(gesamt = 0) {
  let l = 1; while (l < LEVEL_AB.length && gesamt >= LEVEL_AB[l]) l++;
  const naechste = LEVEL_AB[l] ?? null;
  return { level: l, max: LEVEL_AB.length, naechste, fehlt: naechste == null ? 0 : naechste - gesamt, anteil: naechste == null ? 1 : (gesamt - LEVEL_AB[l - 1]) / (naechste - LEVEL_AB[l - 1]) };
}
const lv = (S) => levelVon(S.jetonsGesamt || 0).level;
// Teile der früheren REAL-TALK-Missionen (alt: nur sichtbar, wer sie schon hat) und von TEST-FR1 – fest, nicht zufällig
import KURS from './kurs-missionen.json';
for (const [heft, liste] of Object.entries(KURS.hefte)) for (const [i, k] of liste.entries()) {
  GARDEROBE.push({ id: 'km_' + k.code, ...k.item, name: k.belohnung, alt: !k.reihe, hinweis: k.reihe ? k.titel + ' – Probe-Test ab 45 Punkten (' + k.reihe + ')' : 'Mission „' + k.titel + '“ (REAL TALK #' + heft + ', Stunde ' + (i + 1) + ')',
    test: (S) => { const e = S.merke && S.merke.km && S.merke.km.fertig && S.merke.km.fertig[k.code]; return !!e && (!e.spiel || !!e.spiel.belohnt); } });   // Aktivitäten (kurs/): erst mit allen Sternen
}
// Kompass-Vertiefungen (kurs/kompass-daten.js): je Kapitel ein Teil, mit allen Sternen
import { KOMPASS } from './kurs/kompass-daten.js';
for (const [code, d] of Object.entries(KOMPASS)) {
  GARDEROBE.push({ id: 'km_' + code, ...d.belohnung[1], name: d.belohnung[0], hinweis: 'Kompass #' + d.heft + ' · Kapitel ' + d.nr + ' „' + d.titel + '“ mit allen Sternen',
    test: (S) => { const e = S.merke && S.merke.km && S.merke.km.fertig && S.merke.km.fertig[code]; return !!e && !!(e.spiel && e.spiel.belohnt); } });
}
// Prüfungs-Trainings (kurs/pruefung-daten.js): je Modul ein Teil, wenn der Probe-Test besiegt ist (ab 45 von 60)
import { PRUEFUNGEN } from './kurs/pruefung-daten.js';
for (const [code, d] of Object.entries(PRUEFUNGEN)) {
  GARDEROBE.push({ id: 'km_' + code, ...d.belohnung[1], name: d.belohnung[0], hinweis: ({ de: 'Deutsch', ma: 'Mathe', fr: 'Français' })[d.fach] + ' · Prüfungs-Training Modul ' + d.nr + ' – Probe-Test ab 45 Punkten',
    test: (S) => { const e = S.merke && S.merke.km && S.merke.km.fertig && S.merke.km.fertig[code]; return !!e && !!(e.spiel && e.spiel.belohnt); } });
}
GARDEROBE.push(
  { id: 'l_brett_gold', art: 'fahrt', ziel: 'deck', wert: '#ffd166', sy: '✨', name: 'Brett „Gold“', hinweis: 'Level 11', level: 11, test: (S) => lv(S) >= 11 },
  { id: 'l_trotti_eis', art: 'fahrt', ziel: 'trotti', wert: '#9fe3ff', sy: '❄️', name: 'Trottinette „Eisblau“', hinweis: 'Level 14', level: 14, test: (S) => lv(S) >= 14 },
  { id: 'l_cap_rot', art: 'kopf', wert: 'cap', farbe: '#d6452f', sy: '🧢', name: 'Cap „Rot“', hinweis: 'Level 2', level: 2, test: (S) => lv(S) >= 2 },
  { id: 'l_retro', art: 'brille', wert: null, farbe: '#b5651d', sy: '👓', name: 'Retro-Brille', hinweis: 'Level 3', level: 3, test: (S) => lv(S) >= 3 },
  { id: 'l_schwarz', art: 'schuhe', wert: '#2b2b33', sy: '🖤', name: 'Sneaker „Schwarz“', hinweis: 'Level 4', level: 4, test: (S) => lv(S) >= 4 },
  { id: 'l_navy', art: 'oben', wert: '#2b3a55', sy: '🔵', name: 'Hoodie „Navy“', hinweis: 'Level 5', level: 5, test: (S) => lv(S) >= 5 },
  { id: 'l_bandana', art: 'kopf', wert: 'bandana', farbe: '#e85d75', sy: '🎀', name: 'Bandana', hinweis: 'Level 6', level: 6, test: (S) => lv(S) >= 6 },
  { id: 'l_pink', art: 'schuhe', wert: '#ff7ac8', sy: '💗', name: 'Sneaker „Pink“', hinweis: 'Level 7', level: 7, test: (S) => lv(S) >= 7 },
  { id: 'l_minze', art: 'oben', wert: '#7fd4b0', sy: '🌿', name: 'Hoodie „Minze“', hinweis: 'Level 8', level: 8, test: (S) => lv(S) >= 8 },
  // Fürs echte Leben: Sterne aus den Alltagsspielen (leben-sterne.js)
  { id: 'e_rucksack', art: 'ruecken', wert: 'rucksack', farbe: '#ff8c42', sy: '🎒', name: 'Rucksack „Alltagsprofi“', hinweis: '10 Sterne bei „Fürs echte Leben“', sterne: 10, test: (S) => lebenSterne(m(S)) >= 10 },
  { id: 'e_pinguin', art: 'tier', wert: 'pinguin', farbe: '#27344d', sy: '🐧', name: 'Pinguin „Frack“', hinweis: '25 Sterne bei „Fürs echte Leben“', sterne: 25, test: (S) => lebenSterne(m(S)) >= 25 },
  { id: 'e_sneaker', art: 'schuhe', wert: '#19c2d1', sy: '👟', name: 'Sneaker „Lagune“', hinweis: '45 Sterne bei „Fürs echte Leben“', sterne: 45, test: (S) => lebenSterne(m(S)) >= 45 },
  { id: 'e_fuchs', art: 'tier', wert: 'fuchs', farbe: '#e8743b', sy: '🦊', name: 'Fuchs „Funke“', hinweis: '75 Sterne bei „Fürs echte Leben“', sterne: 75, test: (S) => lebenSterne(m(S)) >= 75 },
  { id: 'e_fluegel', art: 'ruecken', wert: 'fluegel', farbe: '#5fe0c0', sy: '🪶', name: 'Flügel „Nordlicht“', hinweis: '120 Sterne bei „Fürs echte Leben“', sterne: 120, test: (S) => lebenSterne(m(S)) >= 120 },
  { id: 'e_violett', art: 'schuhe', wert: '#8a5cf0', sy: '👟', name: 'Sneaker „Violett“', hinweis: '180 Sterne bei „Fürs echte Leben“', sterne: 180, test: (S) => lebenSterne(m(S)) >= 180 },
  { id: 'e_studio', art: 'kopf', wert: 'kopfhoerer', farbe: '#f4f4f0', sy: '🎧', name: 'Kopfhörer „Studio“', hinweis: '260 Sterne bei „Fürs echte Leben“', sterne: 260, test: (S) => lebenSterne(m(S)) >= 260 },
  { id: 'e_schneeigel', art: 'tier', wert: 'igel', farbe: '#e9ecf2', sy: '🦔', name: 'Igel „Schnee“', hinweis: '350 Sterne bei „Fürs echte Leben“', sterne: 350, test: (S) => lebenSterne(m(S)) >= 350 },
  { id: 'e_rakete', art: 'ruecken', wert: 'rakete', farbe: '#ffd166', sy: '🚀', name: 'Rakete „Startklar“', hinweis: '450 Sterne bei „Fürs echte Leben“', sterne: 450, test: (S) => lebenSterne(m(S)) >= 450 },
  { id: 'l_vogel', art: 'tier', wert: 'wellensittich', farbe: '#7CFC9A', sy: '🦜', name: 'Wellensittich „Pieps“', hinweis: 'Level 9', level: 9, test: (S) => lv(S) >= 9 },
  { id: 'l_stirnband', art: 'kopf', wert: 'stirnband', farbe: '#ffd166', sy: '🏅', name: 'Stirnband „Gold“', hinweis: 'Level 10', level: 10, test: (S) => lv(S) >= 10 },
  { id: 'l_sunset', art: 'oben', wert: '#ff8c42', sy: '🌅', name: 'Jacke „Sonnenuntergang“', hinweis: 'Level 12', level: 12, test: (S) => lv(S) >= 12 },
  { id: 'l_goldbrille', art: 'brille', wert: 'sonne', farbe: '#ffd166', sy: '😎', name: 'Goldene Sonnenbrille', hinweis: 'Level 13', level: 13, test: (S) => lv(S) >= 13 },
  { id: 'l_krone', art: 'kopf', wert: 'krone', farbe: '#b197fc', sy: '👑', name: 'Krone „Level 15“', hinweis: 'Level 15 (höchstes)', level: 15, test: (S) => lv(S) >= 15 },
);

// Bereiche „Fürs echte Leben“ und Meisterstücke im Sport (alltag.js): Teile, die es nur dafür gibt
for (const g of GEBIETE) GARDEROBE.push({ ...g.teil, hinweis: 'Fürs echte Leben: alles in „' + g.name + '“ einmal geschafft', test: (S) => gebietFertig(m(S), g) });
for (const x of MEISTERSTUECKE) GARDEROBE.push({ id: 'ms_' + x.id, ...x.teil, hinweis: '🏅 Meisterstück · ' + x.was, test: (S) => !!(m(S).schwer || {})[x.id] });
GARDEROBE.push({ id: 'ms_mantel', ...MANTEL, hinweis: '🏅 6 Meisterstücke im Sport', test: (S) => schwerZahl(m(S)) >= MANTEL_AB });

// Shop (shop.js): gekaufte Teile gehören einem für immer – sie liegen in S.besitz (wie die Dinge von Kenan, Lina, Ayla …).
import { SHOP } from './shop.js';
for (const t of SHOP) GARDEROBE.push({ ...t, hinweis: '🛒 Shop · ' + t.preis + ' Jetons', test: (S) => (S.besitz || []).includes(t.id) });

// Fortschritt für gesperrte Teile („3/5“) wie bei großen Spielen: [ist, soll]. Nur zählbare Ziele – Zeitrennen
// und Einmal-Dinge (Igel, Schneemann, Trottinette-Rennen) haben keinen Balken.
const anz = (v) => (Array.isArray(v) ? v.length : typeof v === 'string' ? v.length : +v || 0);
const Zf = (feld, soll) => (S) => [anz(m(S)[feld]), soll];
const FORT = {
  k_entdecker: (S) => [kpZahl(S), 8], k_ohren: Zf('tierStreicheln', 20), k_dino: Zf('tore', 10), k_einhorn: (S) => [ptBesiegt(S), 5],
  r_umzug: (S) => [wohn3(S), 3], o_arbeit: (S) => [gespr3(S), 3], o_ruhe: (S) => [ruhe3(S), 3], o_baby: (S) => [baby3(S), 3], o_fokus: (S) => [fokus3(S), 3], o_wunde: (S) => [wunde3(S), 3], o_schlaf: (S) => [schlaf3(S), 3], o_sauber: (S) => [sauber3(S), 3], o_gesicht: (S) => [gesicht3(S), 3], o_morgen: (S) => [morgen3(S), 3], o_ohr: (S) => [ohr3(S), 3], o_palast: (S) => [palast3(S), 3], o_maler: (S) => [maler3(S), 3], o_feed: (S) => [feed3(S), 3], o_kanu: (S) => [kanu3(S), 3], o_beruf: (S) => [beruf3(S), 3], o_rohr: (S) => [rohr3(S), 3], o_koch: (S) => [koch3(S), 3], o_markt: (S) => [markt3(S), 3], o_knips: (S) => [knips3(S), 3], o_radweg: (S) => [radweg3(S), 3], o_tischrunde: (S) => [tischrunde3(S), 3], o_brief: (S) => [brief3(S), 3], o_knack: (S) => [knack3(S), 3], o_vortrag: (S) => [vortrag3(S), 3], o_regal: (S) => [regal3(S), 3], o_hund: (S) => [hund3(S), 3], o_service: (S) => [service3(S), 3], o_hemd: (S) => [hemd3(S), 3], o_umzug: (S) => [umzug3(S), 3], o_pilot: (S) => [flug3(S), 3], o_ersthilfe: (S) => [seite3(S), 3], o_nachtblau: (S) => [geld3(S), 3], o_einsatz: (S) => [feuer3(S), 3],
  b_fahr: (S) => [(m(S).fuehrer || {}).praxis ? 1 : 0, 1],
  k_meinekh: (S) => [(((m(S).auftritt || {}).leute || {}).kopf || []).length, 4], k_beanie: Zf('kickerSiege', 1), k_bucket: Zf('fotos', 5), k_kopfhoerer: Zf('tanzRekord', 2000), k_propeller: Zf('skateRekord', 25), k_cap_gold: (S) => [lernen(S), 20], k_billard: Zf('billardSiege', 1), k_bommel: (S) => [kpZahl(S), 3], k_sommerhut: (S) => [ptBesiegt(S), 2], k_krone: (S) => [lernen(S), 50],
  b_sonne: (S) => [lektionen(S), 3], b_herz: (S) => [kpZahl(S), 5], b_sport: Zf('elfmeterRekord', 4), b_stern: Zf('kevinRekord', 300),
  o_jugendhaus: (S) => [(m(S).kicker || 0) + (m(S).tanz || 0), 3], o_galaxie: (S) => [kpZahl(S), 15], o_trikot: Zf('volleyRekord', 10), o_gold: (S) => [ptBesiegt(S), 4], o_kicker: Zf('kickerBesiegt', 3), o_billard: Zf('billardBesiegt', 3), o_kaktus: Zf('kevinRekord', 500),
  s_rot: (S) => [lernen(S), 8], s_neon: Zf('tanzSterne', 3), s_weiss: (S) => [kpZahl(S), 1], s_gold: Zf('fotos', 20),
  f_neon: (S) => [lektionen(S), 2], f_lila: Zf('skateRekord', 20), f_orange: (S) => [lektionen(S), 8],
  t_wiesel: (S) => [lernen(S), 30], t_eichhoernchen: Zf('laub', 5), t_kaetzchen: Zf('hundBesuche', 5),
  t_ratte: Zf('kicker', 2), t_frettchen: (S) => [kpZahl(S), 2], t_hamster: (S) => [ptBesiegt(S), 1],
  h_pink: (S) => [pokale(S), 2], h_blau: (S) => [pokale(S), 4], h_gruen: Zf('laub', 10), h_lila: (S) => [kpZahl(S), 12], h_feuer: (S) => [pokale(S), 7],
  sp_funken: (S) => [lernen(S), 15], sp_herzen: Zf('tierStreicheln', 10), sp_sterne: (S) => [kpZahl(S), 4], sp_schnee: (S) => [ptBesiegt(S), 6], sp_regenbogen: Zf('lernen', 10),
  r_teddy: (S) => [kpZahl(S), 20], r_gitarre: Zf('musikGewechselt', 3), r_skate: Zf('skateRekord', 15), r_panzer: Zf('ttSiege', 3), r_rakete: Zf('kevinRekord', 1000), r_fluegel: (S) => [ptBesiegt(S), 8],
  e_daumen: Zf('gewunken', 5), e_klatschen: (S) => [lernen(S), 1], e_denken: Zf('lernen', 5), e_herz: (S) => [kpZahl(S), 6], e_sieger: (S) => [pokale(S), 1], e_facepalm: Zf('kevinRekord', 100), e_verbeugen: Zf('ttSiege', 1), e_roboter: Zf('tanzRekord', 1000), e_gitarre: Zf('musikGewechselt', 1), e_winken2: Zf('emoteArten', 5),
};
for (const g of GEBIETE) FORT[g.teil.id] = (S) => gebietStand(m(S), g);
FORT.ms_mantel = (S) => [schwerZahl(m(S)), MANTEL_AB];
for (const g of GARDEROBE) if (g.level) FORT[g.id] = (S) => [S.jetonsGesamt || 0, LEVEL_AB[g.level - 1]];
export function fortschritt(id, S) {
  const f = FORT[id]; if (!f) return null;
  try { const [ist, soll] = f(S); return [Math.max(0, Math.min(Math.floor(ist), soll)), soll]; } catch (e) { return null; }
}

export const freigeschaltet = (S) => GARDEROBE.filter((g) => { try { return g.test(S); } catch (e) { return false; } }).map((g) => g.id);
