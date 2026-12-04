// Annexe Junglinster – Mitspielerinnen und Mitspieler für die Pausenspiele (Tischtennis, Volleyball, Elfmeter, Kicker, Billard,
// Basketball). Keine Geschichte, keine Gespräche: nur Aussehen, Name und Spielstärke. Namen ausgedacht.
export const MITSPIELER = {
  ben: { hoehe: 1.76, name: 'Ben', modell: 'menschen', stil: 'Beach', haut: '#f1c7a2', haar: '#d9b36a', oben: '#ffd166', unten: '#4f88c8', schuhe: '#ffffff', farbe: '#d9a21b', staerke: 1.3 },
  jo: { hoehe: 1.71, kopf: 'cap', kopfFarbe: '#c0392b', name: 'Jo', modell: 'menschen', stil: 'Casual', haut: '#d8a982', haar: '#3a2a1c', oben: '#c0392b', unten: '#3a3f4b', schuhe: '#2b2b2b', farbe: '#c0392b', staerke: 1.5 },
  ayla: { hoehe: 1.64, name: 'Ayla', modell: 'frauen', stil: 'Punk', haut: '#c68e64', haar: '#2b1d14', oben: '#e85d75', unten: '#2b2b33', schuhe: '#2b2b2b', farbe: '#e85d75', staerke: 1.3 },
  dario: { hoehe: 1.77, frisur: 'stachel', name: 'Dario', modell: 'menschen', stil: 'Casual2', haut: '#e0b48c', haar: '#4a3020', oben: '#d9693f', unten: '#2d3748', schuhe: '#ffffff', farbe: '#d9693f', staerke: 1.2 },
  yusuf: { hoehe: 1.69, name: 'Yusuf', modell: 'menschen', stil: 'Casual', haut: '#9b6a45', haar: '#1b1410', oben: '#5fa0d0', unten: '#2d3748', schuhe: '#f2f2f2', farbe: '#5fa0d0', staerke: 1.0 },
  mila: { hoehe: 1.61, name: 'Mila', modell: 'frauen', stil: 'Casual', haut: '#8d5a3b', haar: '#1b1410', oben: '#2fb8a8', unten: '#3a3f4b', schuhe: '#f2f2f2', farbe: '#2fb8a8', staerke: 0.9 },
};
export const MITSPIELER_LISTE = Object.entries(MITSPIELER).map(([id, d]) => ({ id, name: d.name }));
