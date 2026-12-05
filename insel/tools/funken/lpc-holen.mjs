// Lädt LPC-Ebenen (Universal LPC Spritesheet Character Generator, raw.githubusercontent) in ../lpcdl/<ordner>/<anim>.png
// Aufruf: node holen.mjs   (Liste unten). Ebenen mit Farb-Varianten: <ordner>/<anim>/<variante>.png
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
const R = 'https://raw.githubusercontent.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/master/spritesheets/';
const ZIEL = join(dirname(new URL(import.meta.url).pathname), '..', '..', 'src', 'funken', 'lpc', 'figuren');
const ANIM = ['walk', 'slash', 'shoot', 'spellcast', 'thrust', 'hurt', 'idle', 'combat'];
// [ordner, variante|null]
const EBENEN = [
  ['body/bodies/male', null], ['body/bodies/female', null],
  ['head/heads/human/male', null], ['head/heads/human/female', null],
  ['hair/plain/adult', null], ['hair/bob/adult', null], ['hair/spiked/adult', null], ['hair/long/adult', null], ['hair/pixie/adult', null], ['hair/curly_short/adult', null], ['hair/messy1/adult', null], ['hair/parted/adult', null],
  ['hair/ponytail/adult/bg', null], ['hair/ponytail/adult/fg', null],
  ['torso/clothes/longsleeve/longsleeve/male', null], ['torso/clothes/longsleeve/longsleeve/female', null],
  ['torso/clothes/robe/female', null],
  ['torso/armour/plate/male', null], ['torso/armour/plate/female', null], ['torso/armour/leather/male', null], ['torso/armour/leather/female', null], ['torso/armour/legion/male', null], ['torso/armour/legion/female', null],
  ['legs/pants/male', null], ['legs/pants/thin', null],
  ['feet/boots/basic/male', null], ['feet/boots/basic/thin', null], ['feet/shoes/basic/male', null], ['feet/shoes/basic/thin', null],
  ['hat/helmet/barbuta/male', null], ['hat/helmet/barbuta/female', null], ['hat/cloth/hood/adult', null], ['hat/magic/wizard/base/adult', null],
  ['shield/crusader/bg', null], ['shield/crusader/fg/male', null], ['shield/crusader/fg/female', null],
  ['weapon/sword/arming/universal/fg', 'steel'], ['weapon/sword/arming/universal/bg', 'steel'],
  ['weapon/ranged/bow/normal/universal/foreground', 'medium'], ['weapon/ranged/bow/normal/universal/background', 'medium'],
  ['weapon/magic/simple/foreground', 'simple'], ['weapon/magic/simple/background', 'simple'],
  ['weapon/magic/gnarled/universal/foreground', 'medium'], ['weapon/magic/gnarled/universal/background', 'medium'],
];
let n = 0, fehl = [];
for (const [ordner, v] of EBENEN) {
  for (const a of ANIM) {
    const ziel = join(ZIEL, ordner, a + '.png');
    if (existsSync(ziel)) { n++; continue; }
    const versuche = v ? [ordner + '/' + a + '/' + v + '.png', ordner + '/' + a + '.png'] : [ordner + '/' + a + '.png'];
    let ok = false;
    for (const p of versuche) {
      const r = await fetch(R + p);
      if (r.ok) { mkdirSync(dirname(ziel), { recursive: true }); writeFileSync(ziel, Buffer.from(await r.arrayBuffer())); ok = true; n++; break; }
    }
    if (!ok) fehl.push(ordner + ':' + a);
  }
}
console.log(n, 'Dateien da ·', fehl.length, 'fehlen');
console.log(fehl.join(' '));
