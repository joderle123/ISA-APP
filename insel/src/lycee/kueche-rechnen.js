// Rezepte und Rechnen für „Nach Rezept“ (kueche.js). Mengen für 4 Personen. e: g, ml oder st (Stück).
export const ZUTAT = { mehl: ['Mehl', 'g', '#f4ecd8', 'pulver'], milch: ['Milch', 'ml', '#fbfaf5', 'krug'], butter: ['Butter', 'g', '#f7d667', 'wuerfel'], eier: ['Eier', 'st', '#f2c9a0', 'ei'], wasser: ['Wasser', 'ml', '#8ccbee', 'krug'], oel: ['Olivenöl', 'ml', '#c9b53a', 'krug'], salz: ['Salz', 'g', '#ffffff', 'pulver'], kartoffeln: ['Kartoffeln', 'g', '#dcb66c', 'wuerfel'], zwiebeln: ['Zwiebeln', 'st', '#c98bb8', 'ei'], nudeln: ['Nudeln', 'g', '#f1cf6b', 'wuerfel'], tomaten: ['Passierte Tomaten', 'ml', '#d9402e', 'krug'], joghurt: ['Joghurt', 'g', '#fdf6f2', 'krug'], bananen: ['Bananen', 'st', '#ffd84d', 'ei'], beeren: ['Beeren', 'g', '#7a3fa0', 'wuerfel'], reis: ['Reis', 'g', '#f7f3e6', 'pulver'], erbsen: ['Erbsen', 'g', '#6fb344', 'wuerfel'], karotten: ['Karotten', 'st', '#ee8a2d', 'ei'] };
export const REZEPTE = [
  { id: 'crepes', sy: '🥞', t: 'Crêpes', z: [['mehl', 250], ['milch', 500], ['eier', 4], ['butter', 50]], so: ['Alles glatt rühren und 30 Minuten ruhen lassen.', 'Wenig Teig in die heiße Pfanne, schwenken.', 'Wenden, sobald der Rand braun wird.'] },
  { id: 'nudeln', sy: '🍝', t: 'Nudeln mit Tomatensoße', z: [['nudeln', 400], ['tomaten', 500], ['zwiebeln', 2], ['oel', 30]], so: ['Zwiebeln klein schneiden, im Öl glasig braten.', 'Tomaten dazu, 15 Minuten leise köcheln lassen, salzen.', 'Nudeln nach Packung kochen, abgießen, mischen.'] },
  { id: 'smoothie', sy: '🫐', t: 'Beeren-Smoothie', z: [['joghurt', 400], ['milch', 200], ['bananen', 2], ['beeren', 300]], so: ['Bananen schälen und in Stücke brechen.', 'Alles in den Mixer, Deckel fest zu.', 'Eine Minute mixen und gleich trinken.'] },
  { id: 'kniddelen', sy: '🥣', t: 'Kniddelen', z: [['mehl', 500], ['milch', 250], ['eier', 4], ['salz', 10]], so: ['Alles zu einem zähen Teig rühren.', 'Mit zwei Löffeln kleine Klöße ins kochende Salzwasser geben.', 'Herausnehmen, sobald sie oben schwimmen.'] },
  { id: 'kichelcher', sy: '🥔', t: 'Gromperekichelcher', z: [['kartoffeln', 1000], ['mehl', 60], ['eier', 4], ['zwiebeln', 2]], so: ['Kartoffeln reiben und fest ausdrücken.', 'Mit Zwiebeln, Eiern und Mehl mischen, würzen.', 'Flach in heißem Öl braten, auf Küchenpapier legen.'] },
  { id: 'reis', sy: '🍚', t: 'Gemüsereis', z: [['reis', 240], ['wasser', 480], ['karotten', 4], ['erbsen', 160]], so: ['Reis und Wasser aufkochen, dann Deckel drauf und kleinste Hitze.', 'Nach 10 Minuten Karottenscheiben und Erbsen dazu.', 'Nach 18 Minuten vom Herd, kurz stehen lassen.'] },
];
export const zahl = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');
// Menge schreiben: normal oder „umgerechnet“ (kg, l, dl, cl)
export function schreibe(n, e, um = 0) { if (e === 'st') return zahl(n) + ''; if (!um) return zahl(n) + ' ' + e; return e === 'g' ? zahl(n / 1000) + ' kg' : um === 1 ? zahl(n / 1000) + ' l' : um === 2 ? zahl(n / 100) + ' dl' : zahl(n / 10) + ' cl'; }
export function kochauftrag(art, zufall = Math.random, vorher = '') {   // { rezept, personen, z: [{ id, menge, basis, um }] }
  const eins = (l) => l[Math.floor(zufall() * l.length)], r = eins(REZEPTE.filter((x) => x.id !== vorher)), personen = art === 'personen' || art === 'eilig' ? eins([2, 6, 8, 10, 12].filter((p) => r.z.every(([id, n]) => ZUTAT[id][1] !== 'st' || Number.isInteger(n * p / 4)))) : 4;
  return { rezept: r, personen, z: r.z.map(([id, n]) => ({ id, basis: n, menge: n * personen / 4, um: art === 'masse' && ZUTAT[id][1] !== 'st' ? (ZUTAT[id][1] === 'g' ? 1 : 1 + Math.floor(zufall() * 3)) : 0 })) };
}
export function guete(ist, soll, e) { const d = Math.abs(ist - soll); if (e === 'st') return d < 0.01 ? 3 : 0; const p = d / soll; return p <= 0.03 || d <= 1 ? 3 : p <= 0.08 || d <= 2 ? 2 : p <= 0.15 ? 1 : 0; }
// Beim Halten: erst langsam, dann gleichmäßig. v = Menge pro Sekunde
export const dazu = (v, s) => v * (s < 0.4 ? s * s / 0.8 : s - 0.2);
