// Zusätzliche LPC-Ebenen: Waffen-Stufen (Übergrößen-Hiebe), Kleidung für Leute der Akademie.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
const R = 'https://raw.githubusercontent.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/master/spritesheets/';
const ZIEL = join(dirname(new URL(import.meta.url).pathname), '..', '..', 'src', 'funken', 'lpc', 'figuren');
const ANIM = ['walk', 'slash', 'shoot', 'spellcast', 'thrust', 'hurt', 'idle'];
async function hol(kand, ziel) {
  if (existsSync(ziel)) return true;
  for (const p of kand) { const r = await fetch(R + p); if (r.ok) { mkdirSync(dirname(ziel), { recursive: true }); writeFileSync(ziel, Buffer.from(await r.arrayBuffer())); return true; } }
  return false;
}
const fehl = []; let n = 0;
// normale Ebenen mit Variante: [ordner, variante]
const NORMAL = [
  ['weapon/sword/longsword', 'longsword'], ['weapon/sword/longsword/universal_behind', 'longsword'],
  ['weapon/sword/glowsword', 'blue'], ['weapon/sword/glowsword/universal_behind', 'blue'],
  ['weapon/ranged/bow/recurve/universal/foreground', 'medium'], ['weapon/ranged/bow/recurve/universal/background', 'medium'],
  ['weapon/ranged/bow/great/universal/foreground', 'dark'], ['weapon/ranged/bow/great/universal/background', 'dark'],
  ['torso/clothes/tunic/female', 'blue'], ['torso/clothes/vest/male', 'brown'], ['torso/aprons/apron/male', 'leather'],
  ['torso/clothes/robe/female', 'black'], ['torso/clothes/robe/female', 'red'],
];
for (const [o, v] of NORMAL) for (const a of ANIM) { const z = join(ZIEL, o, v === 'black' || v === 'red' ? v : '', a + '.png'); if (await hol([o + '/' + a + '/' + v + '.png', o + '/' + a + '.png'], z)) n++; else fehl.push(o + ':' + a); }
// Übergrößen (128er-Rahmen): [ordner, variante, name]
const GROSS = [
  ['weapon/sword/arming/attack_backslash/fg', 'steel', 'backslash128'], ['weapon/sword/arming/attack_backslash/bg', 'steel', 'backslash128'],
  ['weapon/sword/arming/attack_halfslash/fg', 'steel', 'halfslash128'], ['weapon/sword/arming/attack_halfslash/bg', 'steel', 'halfslash128'],
  ['weapon/sword/longsword/attack_slash', 'longsword', 'slash128'], ['weapon/sword/longsword/attack_slash/behind', 'longsword', 'slash128'],
  ['weapon/sword/longsword/attack_slash_reverse', 'longsword', 'backslash128'], ['weapon/sword/longsword/attack_slash_reverse/behind', 'longsword', 'backslash128'],
  ['weapon/sword/longsword/attack_thrust', 'longsword', 'thrust128'], ['weapon/sword/longsword/attack_thrust/behind', 'longsword', 'thrust128'],
  ['weapon/sword/glowsword/attack_slash', 'blue', 'slash128'], ['weapon/sword/glowsword/attack_slash/behind', 'blue', 'slash128'],
  ['weapon/ranged/bow/recurve/walk/foreground', 'medium', 'walk128'], ['weapon/ranged/bow/recurve/walk/background', 'medium', 'walk128'],
  ['weapon/ranged/bow/great/walk/foreground', 'dark', 'walk128'], ['weapon/ranged/bow/great/walk/background', 'dark', 'walk128'],
  ['weapon/magic/gnarled/thrust/foreground', 'medium', 'thrust128'], ['weapon/magic/gnarled/thrust/background', 'medium', 'thrust128'],
];
for (const [o, v, name] of GROSS) { if (await hol([o + '/' + v + '.png', o + '/' + name.replace('128', '') + '/' + v + '.png'], join(ZIEL, o, name + '.png'))) n++; else fehl.push(o + ':' + name); }
console.log(n, 'neu/da ·', fehl.length, 'fehlen:', fehl.join(' '));
