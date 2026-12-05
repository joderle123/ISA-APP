// Funkenreich: baut das Kurs-Paket (src/funken/kurspaket.js → <ziel>/funken-kurse.js), eine eigene Datei neben funken.html.
// Wird von build-funken.mjs aufgerufen; allein: node tools/funken/kurspaket-bau.mjs [Zielordner, Standard dist]
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export async function baueKurspaket(ziel = join(ROOT, 'dist')) {
  const r = await build({
    entryPoints: [join(ROOT, 'src/funken/kurspaket.js')],
    bundle: true, format: 'iife', minify: !process.env.UNMIN, target: ['es2019', 'safari14.1'], write: false, legalComments: 'none',
    loader: { '.css': 'text', '.woff2': 'dataurl' },
    logLevel: 'warning',
  });
  mkdirSync(ziel, { recursive: true });
  const datei = join(ziel, 'funken-kurse.js');
  writeFileSync(datei, r.outputFiles[0].text);
  return { datei, mb: Buffer.byteLength(r.outputFiles[0].text) / 1048576 };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { datei, mb } = await baueKurspaket(process.argv[2] ? resolve(process.argv[2]) : undefined);
  console.log(datei.replace(ROOT + '/', ''), mb.toFixed(1) + ' MB');
}
