// Shop (Auftrag #186): Teile für Jetons kaufen. Jetons gibt es fürs Lernen, für Missionen und Aufgaben (belohnungen.js).
// Faire Regeln: keine Zufallskisten, keine Angebote auf Zeit, nichts läuft ab, nichts geht verloren. Preise stehen offen da.
// Manche Teile gibt es erst ab einem Fortschritt (Kapitel der Geschichte, REAL TALK-Missionen, Lernen) – „Ziel statt Glück“.
// Jedes Teil wird ein Garderobe-Teil (garderobe.js) und erscheint dort, sobald es gekauft ist.
//   ab: { kap } früher Kapitel der Geschichte (seit Dez. 2026 immer frei) · { km } geschaffte Trainings/Kompass-Kapitel · { lernen } Arbeitsblätter/Lektionen · { level } Level

export const SHOP = [
  // Kopf
  { id: 'shop_k_alu', art: 'kopf', wert: 'krone', farbe: '#c9ccd3', sy: '👑', name: 'Krone aus Alufolie', preis: 6, ab: { kap: 1 }, satz: 'Glänzt. Knistert. Königlich.' },
  { id: 'shop_k_bommel', art: 'kopf', wert: 'muetze', farbe: '#9b5cf7', sy: '🧶', name: 'Mütze „Aubergine“', preis: 5, ab: { kap: 1 }, satz: 'Lila. Warm. Leicht albern.' },
  { id: 'shop_k_pizza', art: 'kopf', wert: 'bucket', farbe: '#ff5d3a', sy: '🍕', name: 'Fischerhut „Pizza“', preis: 7, ab: { kap: 1 }, satz: 'Riecht nicht nach Pizza. Leider.' },
  { id: 'shop_k_tiger', art: 'kopf', wert: 'ohren', farbe: '#ff9f1c', sy: '🐯', name: 'Tigerohren', preis: 8, ab: { kap: 1 }, satz: 'Brüllen ist freiwillig.' },
  { id: 'shop_k_dino', art: 'kopf', wert: 'dino', farbe: '#ff7ac8', sy: '🦖', name: 'Dino-Kapuze „Bubblegum“', preis: 10, ab: { kap: 2 }, satz: 'Pinker T-Rex. Sehr gefährlich. Für Kaugummi.' },
  { id: 'shop_k_einhorn', art: 'kopf', wert: 'einhorn', farbe: '#39ff14', sy: '🦄', name: 'Einhorn „Neon“', preis: 12, ab: { kap: 3 }, satz: 'Leuchtet fast im Dunkeln. Fast.' },
  { id: 'shop_k_goldohr', art: 'kopf', wert: 'kopfhoerer', farbe: '#ffd166', sy: '🎧', name: 'Kopfhörer „Goldohr“', preis: 12, ab: { lernen: 5 }, satz: 'Für Leute, die zuhören können.' },
  { id: 'shop_k_propeller', art: 'kopf', wert: 'propeller', farbe: '#ffd166', sy: '🚁', name: 'Goldene Propellermütze', preis: 14, ab: { km: 3 }, satz: 'Hebt nicht ab. Aber die Stimmung.' },
  // Brille
  { id: 'shop_b_nerd', art: 'brille', wert: null, farbe: '#1b1f27', sy: '👓', name: 'Nerd-Brille', preis: 4, ab: { kap: 1 }, satz: 'Plus 10 auf Besserwissen.' },
  { id: 'shop_b_stern', art: 'brille', wert: 'stern', farbe: '#5ec8ff', sy: '⭐', name: 'Sternbrille „Himmel“', preis: 8, ab: { kap: 2 }, satz: 'Du siehst Sterne. Absichtlich.' },
  { id: 'shop_b_herz', art: 'brille', wert: 'herz', farbe: '#ffd166', sy: '💛', name: 'Herzbrille „Gold“', preis: 9, ab: { kap: 2 }, satz: 'Alles sieht ein bisschen netter aus.' },
  { id: 'shop_b_ski', art: 'brille', wert: 'sport', farbe: '#39ff14', sy: '🥽', name: 'Skibrille „Neon“', preis: 10, ab: { km: 2 }, satz: 'Auch ohne Schnee. Gerade ohne Schnee.' },
  // Hals
  { id: 'shop_h_schal_rot', art: 'hals', wert: 'schal', farbe: '#e0384f', sy: '🧣', name: 'Schal „Hüttenzauber“', preis: 6, ab: { kap: 1 }, satz: 'Rot mit Streifen. Kuschelig.' },
  { id: 'shop_h_fliege', art: 'hals', wert: 'fliege', farbe: '#d6452f', sy: '🎀', name: 'Fliege „Gala“', preis: 7, ab: { kap: 1 }, satz: 'Für den Pausenhof-Ball.' },
  { id: 'shop_h_schal_blau', art: 'hals', wert: 'schal', farbe: '#3f7fff', sy: '🧣', name: 'Schal „Eisblau“', preis: 6, ab: { kap: 2 }, satz: 'Blau. Cool. Wörtlich.' },
  { id: 'shop_h_fliege_blau', art: 'hals', wert: 'fliege', farbe: '#5ec8ff', sy: '🎀', name: 'Fliege „Himmelblau“', preis: 7, ab: { kap: 3 }, satz: 'Schick wie beim Zeugnis.' },
  { id: 'shop_h_kette', art: 'hals', wert: 'kette', farbe: '#ffd166', sy: '📿', name: 'Goldkette (aus Plastik)', preis: 15, ab: { km: 3 }, satz: 'Schwer. Golden. Plastik. Pssst.' },
  // Hüfte
  { id: 'shop_u_rot', art: 'huefte', wert: 'unterhose', farbe: '#d6452f', sy: '🩲', name: 'Unterhose über der Hose', preis: 12, ab: { kap: 2 }, satz: 'Wie echte Superhelden. Sehr mutig.' },
  { id: 'shop_u_blau', art: 'huefte', wert: 'unterhose', farbe: '#3f7fff', sy: '🩲', name: 'Unterhose „Blau mit Absicht“', preis: 12, ab: { km: 4 }, satz: 'Ja. Mit Absicht.' },
  // Oberteil
  { id: 'shop_o_pizza', art: 'oben', wert: '#ff7a3a', sy: '🍕', name: 'Hoodie „Pizza“', preis: 8, ab: { kap: 1 }, satz: 'Orange wie die Kruste.' },
  { id: 'shop_o_flamingo', art: 'oben', wert: '#ff8fb8', sy: '🦩', name: 'Shirt „Flamingo“', preis: 7, ab: { kap: 2 }, satz: 'Auf einem Bein stehen: optional.' },
  { id: 'shop_o_tarn', art: 'oben', wert: '#556b2f', sy: '🌿', name: 'Jacke „Tarnung“', preis: 9, ab: { kap: 3 }, satz: 'Siehst du mich? Eben.' },
  { id: 'shop_o_matrix', art: 'oben', wert: '#0f3d1e', sy: '💻', name: 'Hoodie „Code“', preis: 10, ab: { lernen: 8 }, satz: 'Für alle, die gern tüfteln.' },
  { id: 'shop_o_weltall', art: 'oben', wert: '#141a3a', sy: '🪐', name: 'Jacke „Weltall“', preis: 12, ab: { km: 5 }, satz: 'Dunkel wie die Nacht über Junglinster.' },
  // Schuhe
  { id: 'shop_s_pfuetze', art: 'schuhe', wert: '#5ec8ff', sy: '💧', name: 'Sneaker „Pfütze“', preis: 6, ab: { kap: 1 }, satz: 'Wasserblau. Nicht wasserdicht.' },
  { id: 'shop_s_lila', art: 'schuhe', wert: '#9b5cf7', sy: '💜', name: 'Sneaker „Lila Laune“', preis: 6, ab: { kap: 2 }, satz: 'Gute Laune an den Füßen.' },
  { id: 'shop_s_silber', art: 'schuhe', wert: '#c0c4cc', sy: '🥈', name: 'Sneaker „Silberpfeil“', preis: 10, ab: { km: 3 }, satz: 'Glänzen beim Rennen.' },
  // Haarfarbe
  { id: 'shop_hr_watte', art: 'haar', wert: '#ff9ecb', sy: '🍬', name: 'Haare „Zuckerwatte“', preis: 8, ab: { kap: 2 }, satz: 'Süß. Klebt nicht.' },
  { id: 'shop_hr_banane', art: 'haar', wert: '#ffd23f', sy: '🍌', name: 'Haare „Banane“', preis: 8, ab: { km: 2 }, satz: 'Gelb. Sehr gelb.' },
  { id: 'shop_hr_ozean', art: 'haar', wert: '#2ec4b6', sy: '🌊', name: 'Haare „Ozean“', preis: 8, ab: { kap: 3 }, satz: 'Wie Meer. Ohne Salz.' },
  // Rücken
  { id: 'shop_r_teddy', art: 'ruecken', wert: 'teddy', farbe: '#3f7fff', sy: '🧸', name: 'Teddy „Blaubär“', preis: 10, ab: { kap: 2 }, satz: 'Schaut über deine Schulter. Nett.' },
  { id: 'shop_r_umhang', art: 'ruecken', wert: 'umhang', farbe: '#d6452f', sy: '🦸', name: 'Superhelden-Umhang', preis: 14, ab: { kap: 2 }, satz: 'Pflicht: dramatisch in die Ferne gucken.' },
  { id: 'shop_r_zauber', art: 'ruecken', wert: 'umhang', farbe: '#6b3fa0', sy: '🪄', name: 'Umhang „Zauber“', preis: 14, ab: { km: 4 }, satz: 'Zaubern kannst du schon: Lernen.' },
  { id: 'shop_r_rakete', art: 'ruecken', wert: 'rakete', farbe: '#ffd166', sy: '🚀', name: 'Rakete „Goldstück“', preis: 16, ab: { km: 6 }, satz: 'Countdown läuft. Seit Jahren.' },
  { id: 'shop_r_jetpack', art: 'ruecken', wert: 'jetpack', farbe: '#5ec8ff', sy: '🧑‍🚀', name: 'Jetpack (fliegt nicht)', preis: 18, ab: { km: 5 }, satz: 'Fliegt nicht. Sieht aber so aus.' },
  { id: 'shop_r_fluegel', art: 'ruecken', wert: 'fluegel', farbe: '#ffd166', sy: '🪶', name: 'Goldene Flügel', preis: 20, ab: { kap: 4 }, satz: 'Für alle, die über sich hinauswachsen.' },
  // Haustier
  { id: 'shop_t_hamster', art: 'tier', wert: 'hamster', farbe: '#ff9ecb', sy: '🐹', name: 'Hamster „Zuckerwatte“', preis: 12, ab: { kap: 2 }, satz: 'Rosa. Rund. Rennt.' },
  { id: 'shop_t_katze', art: 'tier', wert: 'kaetzchen', farbe: '#2b2b33', sy: '🐈‍⬛', name: 'Kätzchen „Mitternacht“', preis: 12, ab: { kap: 3 }, satz: 'Bringt kein Pech. Nur Schnurren.' },
  { id: 'shop_t_igel', art: 'tier', wert: 'igel', farbe: '#5ec8ff', sy: '🦔', name: 'Igel „Blaubeere“', preis: 12, ab: { kap: 4 }, satz: 'Stachlig. Aber sehr lieb.' },
  { id: 'shop_t_ratte', art: 'tier', wert: 'ratte', farbe: '#ffd166', sy: '🐀', name: 'Goldene Ratte „Bling“', preis: 16, ab: { km: 4 }, satz: 'Die schickste Ratte der Schule.' },
  { id: 'shop_t_kroete', art: 'tier', wert: 'schildkroete', farbe: '#ff7ac8', sy: '🐢', name: 'Schildkröte „Flamingo“', preis: 14, ab: { km: 6 }, satz: 'Langsam. Aber pink.' },
  // Brett & Trotti
  { id: 'shop_f_pizza', art: 'fahrt', ziel: 'deck', wert: '#ff7a3a', sy: '🛹', name: 'Brett „Pizza“', preis: 8, ab: { kap: 1 }, satz: 'Mit extra Käse. Gemalt.' },
  { id: 'shop_f_trotti', art: 'fahrt', ziel: 'trotti', wert: '#ff7ac8', sy: '🛴', name: 'Trottinette „Bubblegum“', preis: 8, ab: { kap: 2 }, satz: 'Pink und schnell.' },
  { id: 'shop_f_galaxie', art: 'fahrt', ziel: 'deck', wert: '#3b2a7a', sy: '🌌', name: 'Brett „Galaxie“', preis: 10, ab: { kap: 3 }, satz: 'Fährt durchs halbe Universum. Also bis zum Bäcker.' },
  { id: 'shop_f_gold', art: 'fahrt', ziel: 'deck', wert: '#e8b923', sy: '✨', name: 'Goldenes Skateboard', preis: 25, ab: { km: 8 }, satz: 'Für echte Legenden. Verdient, nicht gekauft.' },
  // Spur
  { id: 'shop_sp_blasen', art: 'spur', wert: 'blasen', sy: '🧼', name: 'Spur „Seifenblasen“', preis: 10, ab: { kap: 1 }, satz: 'Plopp. Plopp. Plopp.' },
  { id: 'shop_sp_konfetti', art: 'spur', wert: 'konfetti', sy: '🎊', name: 'Spur „Konfetti“', preis: 12, ab: { kap: 2 }, satz: 'Jeder Schritt eine kleine Party.' },
  { id: 'shop_sp_noten', art: 'spur', wert: 'noten', sy: '🎶', name: 'Spur „Musik“', preis: 12, ab: { lernen: 5 }, satz: 'Du läufst im Takt.' },
];

// Stand eines Teils für den Spielstand S. ctx: { kap, km, lernen, level } (in spiel.js berechnet)
export function shopSperre(teil, ctx) {
  const a = teil.ab || {};
  if (a.kap && (ctx.kap || 1) < a.kap) return { text: 'ab Kapitel ' + a.kap, fort: [ctx.kap || 1, a.kap] };
  if (a.km && (ctx.km || 0) < a.km) return { text: 'nach ' + a.km + ' Trainings oder Kompass-Kapiteln', fort: [ctx.km || 0, a.km] };
  if (a.lernen && (ctx.lernen || 0) < a.lernen) return { text: 'nach ' + a.lernen + '× Lernen', fort: [ctx.lernen || 0, a.lernen] };
  if (a.level && (ctx.level || 1) < a.level) return { text: 'ab Level ' + a.level, fort: [ctx.level || 1, a.level] };
  return null;
}
