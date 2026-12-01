// QR-Codes der Hörtexte als Druckbögen (Annexe-Junglinster, Ordner qr/).
// Je Heft eine Seite mit allen QR-Codes zum Ausdrucken, Ausschneiden und Überkleben – z. B. für ältere Hefte,
// deren QR-Codes noch auf die alte Adresse zeigen. Die Codes führen zur Abspiel-Seite h/ (gleicher Zweig, Ordner h/).
//   node tools/hefte/qr-bogen.mjs [<annexe-ordner>]     (Standard: ../annexe-junglinster)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const qrcode = require('qrcode-generator')

const HIER = dirname(fileURLToPath(import.meta.url))
const ANNEXE = process.argv[2] || join(HIER, '..', '..', '..', 'annexe-junglinster')
const BASIS = 'https://joderle123.github.io/Annexe-Junglinster/h/'   // wie HOER_BASIS in tools/hefte/heft.tsx
const SPUREN = join(ANNEXE, 'h', 'spuren'), ZIEL = join(ANNEXE, 'qr')
mkdirSync(ZIEL, { recursive: true })

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const qr = (t) => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) }   // 2 Felder Rand: lässt sich nach dem Ausschneiden noch gut scannen
const module = JSON.parse(readFileSync(join(SPUREN, 'index.json'), 'utf8')).module
const hefte = module.map((m) => JSON.parse(readFileSync(join(SPUREN, m + '.json'), 'utf8')))
const gruppe = (m) => (/^de\d/.test(m) ? 'Deutsch – Modulhefte' : /^fr\d/.test(m) ? 'Français – cahiers de module' : 'Toolbox – Arbeitsblätter / fiches')
const name = (h) => (h.sprache === 'fr' ? h.titel.fr : h.titel.de) || h.titel.de
const kurz = (h) => (/^de\d/.test(h.modul) ? 'Deutsch · Modul ' + h.modul.slice(2) : /^fr\d/.test(h.modul) ? 'Français · Module ' + h.modul.slice(2) : 'Toolbox · ' + (h.sprache === 'fr' ? 'FR' : 'DE'))

const CSS = `
  :root { --f: #6d4bc4; --zart: #f0ebfb; --l: #1f7a99; --lzart: #e7f4f8; --tinte: #1b2233; --leise: #5a6376; --rand: #dde2e9; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #fff; color: var(--tinte); font: 16px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 900px; margin: 0 auto; padding: 24px 16px 48px; }
  h1 { font-size: clamp(24px, 5vw, 32px); line-height: 1.15; margin: 4px 0 6px; }
  .kicker { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--f); }
  .leise { color: var(--leise); }
  .hinweis { background: var(--zart); border-radius: 14px; padding: 12px 16px; margin: 14px 0 18px; }
  .knopf { display: inline-block; background: var(--f); color: #fff; font-weight: 700; border: 0; border-radius: 12px; padding: 10px 18px; font-size: 16px; cursor: pointer; text-decoration: none; }
  .bogen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 16px; }
  .k { border: 1.5px dashed #b9bfca; border-radius: 10px; padding: 8px; display: grid; grid-template-columns: 26mm 1fr; gap: 8px; align-items: center; break-inside: avoid; min-height: 34mm; }
  .k svg { width: 26mm; height: 26mm; display: block; }
  .k b { display: block; font-size: 12.5px; line-height: 1.25; }
  .k .c { display: inline-block; margin-top: 4px; font: 700 11px ui-monospace, Menlo, monospace; color: var(--f); background: var(--zart); border-radius: 6px; padding: 1px 6px; }
  .k.lesen .c { color: var(--l); background: var(--lzart); }
  .k small { display: block; color: var(--leise); font-size: 11px; margin-top: 2px; }
  ul.liste { list-style: none; padding: 0; margin: 8px 0 22px; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }
  ul.liste a { display: block; border: 1px solid var(--rand); border-radius: 12px; padding: 10px 12px; text-decoration: none; color: inherit; }
  ul.liste a:hover { border-color: var(--f); }
  ul.liste small { color: var(--leise); }
  h2 { font-size: 18px; margin: 18px 0 4px; }
  @media (max-width: 640px) { .bogen { grid-template-columns: repeat(2, 1fr); } }
  @page { size: A4; margin: 10mm; }
  @media print { main { max-width: none; padding: 0; } .nicht-drucken { display: none !important; } .bogen { grid-template-columns: repeat(3, 1fr); gap: 4mm; margin: 0; } }
`
const seite = (titel, inhalt) => `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titel)}</title>
<meta name="robots" content="noindex">
<style>${CSS}</style>
</head>
<body>
<main>
${inhalt}
</main>
</body>
</html>
`

let alle = 0
for (const h of hefte) {
  const spuren = Object.entries(h.spuren).sort(([a, x], [b, y]) => (x.lektion || 0) - (y.lektion || 0) || a.localeCompare(b))
  alle += spuren.length
  const karten = spuren.map(([code, s]) => `<div class="k ${s.art === 'lesen' ? 'lesen' : 'hoeren'}">${qr(BASIS + '?' + code)}<div><b>${esc(s.titel)}</b><small>${s.art === 'lesen' ? '📖 Lesen' : '🎧 Hören'}${s.lektion ? ' · Lektion ' + s.lektion : ''}</small><span class="c">${esc(code)}</span></div></div>`).join('\n')
  writeFileSync(join(ZIEL, h.modul + '.html'), seite('QR · ' + kurz(h), `<div class="kicker">QR-Codes · ${esc(kurz(h))}</div>
<h1>${esc(name(h))}</h1>
<p class="leise">${spuren.length} Hörtexte · jeder Code öffnet die Abspiel-Seite (Ordner <code>h/</code>).</p>
<div class="hinweis nicht-drucken">Ausdrucken (A4), ausschneiden und auf den alten QR-Code im Heft kleben. Der Code unter dem Titel (z. B. <code>${esc(spuren[0] ? spuren[0][0] : '')}</code>) steht auch im Heft – so findet man die richtige Stelle.
<p style="margin:10px 0 0"><button class="knopf" onclick="print()">🖨 Drucken</button> <a href="./" style="margin-left:10px">← Alle Hefte</a></p></div>
<div class="bogen">
${karten}
</div>`))
}

const gruppen = [...new Set(hefte.map((h) => gruppe(h.modul)))]
const liste = gruppen.map((g) => `<h2>${esc(g)}</h2><ul class="liste">${hefte.filter((h) => gruppe(h.modul) === g).map((h) => `<li><a href="${h.modul}.html"><b>${esc(kurz(h))}</b><br>${esc(name(h))}<br><small>${Object.keys(h.spuren).length} QR-Codes</small></a></li>`).join('')}</ul>`).join('\n')
writeFileSync(join(ZIEL, 'index.html'), seite('QR-Codes der Hörtexte', `<div class="kicker">Annexe Junglinster · Hörtexte</div>
<h1>QR-Codes der Hörtexte</h1>
<p class="leise">Alle QR-Codes der Modulhefte (Deutsch, Français) und der Toolbox-Blätter, je Heft ein Druckbogen. ${alle} Codes.</p>
<div class="hinweis">Die neuen Hefte haben diese Codes schon. <b>Ältere Ausdrucke</b> zeigen noch auf die alte Adresse: den Bogen des Hefts drucken, ausschneiden und über den alten Code kleben. Die Abspiel-Seite liegt im Ordner <code>h/</code>, gleicher Zweig.</div>
${liste}`))
console.log(hefte.length + ' Bögen, ' + alle + ' QR-Codes → ' + ZIEL)
