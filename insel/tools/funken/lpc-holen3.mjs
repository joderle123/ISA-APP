// Etappe A: zusätzliche LPC-Ebenen. (1) „run“-Bewegung für alle vorhandenen Figuren-Ebenen, (2) Köpfe und Körper für
// menschenähnliche Monster (Kobold, Goblin, Ork, Skelett, Zombie, Gnoll mit Wolfskopf, Echsenmensch, Minotaurus) mit
// walk, slash, thrust, spellcast, hurt. Quelle: Universal LPC Spritesheet Character Generator (Lizenzen und Namen: DANK.md).
// Aufruf: node tools/funken/lpc-holen3.mjs
import { mkdirSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
const R = 'https://raw.githubusercontent.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/master/spritesheets/';
const ZIEL = join(dirname(new URL(import.meta.url).pathname), '..', '..', 'src', 'funken', 'lpc', 'figuren');
const VARIANTEN = ['steel', 'medium', 'simple', 'longsword', 'blue', 'dark', 'light', 'brown', 'iron', 'wood', 'green', 'grey', 'gray', 'white', 'black'];
async function hol(kandidaten, ziel) {
  if (existsSync(ziel)) return 'da';
  for (const p of kandidaten) { const r = await fetch(R + p); if (r.ok) { mkdirSync(dirname(ziel), { recursive: true }); writeFileSync(ziel, Buffer.from(await r.arrayBuffer())); return 'neu'; } }
  return null;
}
const ordner = []; const lauf = (d) => { for (const f of readdirSync(d)) { const q = join(d, f); if (statSync(q).isDirectory()) lauf(q); else if (f === 'walk.png') ordner.push(relative(ZIEL, d).replace(/\\/g, '/')); } };
lauf(ZIEL);
const fehl = []; let n = 0;
// (1) run für alle Ebenen
for (const o of ordner) {
  const teile = o.split('/'), farbe = teile[teile.length - 1], eltern = teile.slice(0, -1).join('/');
  const k = [o + '/run.png', ...VARIANTEN.map((v) => o + '/run/' + v + '.png'), eltern + '/run/' + farbe + '.png'];
  const r = await hol(k, join(ZIEL, o, 'run.png')); if (r) n++; else fehl.push(o + ':run');
}
// (2) Monster-Ebenen
const MONSTER = [
  'head/heads/goblin/adult', 'head/heads/orc/male', 'head/heads/wolf/male', 'head/heads/lizard/male', 'head/heads/minotaur/male', 'head/heads/troll/adult',
  'head/heads/skeleton/adult', 'head/heads/zombie/adult', 'body/bodies/skeleton', 'body/bodies/zombie', 'body/bodies/muscular', 'body/bodies/child',
  'weapon/blunt/club', 'weapon/polearm/spear/foreground', 'weapon/polearm/spear/background', 'weapon/blunt/mace', 'torso/clothes/sleeveless/sleeveless/male',
  'legs/pants/muscular', 'torso/armour/leather/muscular', 'torso/armour/plate/muscular',
];
for (const o of MONSTER) for (const a of ['walk', 'slash', 'thrust', 'spellcast', 'hurt', 'run', 'idle']) {
  const k = [o + '/' + a + '.png', ...VARIANTEN.map((v) => o + '/' + a + '/' + v + '.png')];
  const r = await hol(k, join(ZIEL, o, a + '.png')); if (r) n++; else fehl.push(o + ':' + a);
}
console.log(n, 'Dateien da oder neu ·', fehl.length, 'fehlen:\n' + fehl.join(' '));
