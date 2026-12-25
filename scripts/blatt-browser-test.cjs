// Setzt der Browser die Arbeitsblätter genauso wie das Prüfskript? (Satz-Ausgleich aus satz.json gilt für beide.)
// Lädt in der gebauten Toolbox (dist/index.html) eine Stichprobe von Blättern als PDF herunter (Deutsch und Französisch) und dazu alle
// Modulhefte und vergleicht Seitenzahl und Text je Seite mit den Fassungen aus Node.
//   npm run blaetter:modulheft && npm run build && node scripts/blatt-browser-test.cjs [anzahl=16]
const { execFileSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
let chromium
try { ({ chromium } = require('playwright')) } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')) }
const ROOT = path.join(__dirname, '..')
const DATEI = 'file://' + path.join(ROOT, 'dist', 'index.html')
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'blatt-'))
const text = (f) => JSON.parse(execFileSync('python3', ['-c', 'import json,sys,pymupdf;print(json.dumps(["".join(p.get_text().split()) for p in pymupdf.open(sys.argv[1])]))', f], { maxBuffer: 1e8 }).toString())
let fehler = 0
const pruefe = (gut, was) => { console.log((gut ? '✓ ' : '✗ ') + was); if (!gut) fehler++ }

;(async () => {
  const b = await chromium.launch()
  const seite = async () => { const p = await (await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => pruefe(false, 'pageerror ' + e.message)); return p }
  let p = await seite()
  await p.goto(DATEI + '#blaetter')
  await p.waitForSelector('#blaetter article.bl-karte')
  // Modulhefte
  for (const [bereich, muster] of [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ['Mathe', `Mathe_Modul-${n}_Heft`]), ...[1, 2, 3].map((n) => ['Deutsch', `Deutsch_Modul-${n}_Heft`])]) {
    if (muster.includes('-1_')) {
      await p.locator('button', { hasText: new RegExp('^' + bereich) }).first().click()
      await p.waitForTimeout(800)
    }
    const nr = Number(muster.match(/Modul-(\d)/)[1]) - 1
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 120000 }), p.locator('#blaetter button', { hasText: 'Heft (PDF)' }).nth(nr).click()])
    const f = path.join(T, muster + '.pdf')
    await d.saveAs(f)
    const node = path.join(ROOT, 'tmp/modulheft', muster + '.pdf')
    pruefe(d.suggestedFilename() === muster + '.pdf' && fs.existsSync(node) && JSON.stringify(text(f)) === JSON.stringify(text(node)), `${d.suggestedFilename()}: ${text(f).length} Seiten wie aus Node`)
  }
  // Stichprobe
  const satz = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/blatt/pdf/satz.json'), 'utf8'))
  const ids = Object.keys(satz).filter((k) => k.endsWith('|fr') && !k.startsWith('ff') && !k.startsWith('a7')).map((k) => k.split('|')[0])
  const n = Number(process.argv[2] ?? 16)
  const wahl = Array.from({ length: n }, (_, i) => ids[Math.floor(((i + 0.5) * ids.length) / n)])
  execFileSync('npx', ['tsx', '--tsconfig', 'tsconfig.scripts.json', 'scripts/blatt-render.tsx', T, ...wahl, '--fr'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] })
  await p.context().close()
  p = await seite()
  for (const id of wahl) {
    await p.goto('about:blank')
    await p.goto(DATEI + '#blatt=' + id)
    const offen = await p.waitForSelector('dialog[open]', { timeout: 8000 }).catch(() => null)
    if (!offen) { console.log('· ' + id + ': nur im Kurs, übersprungen'); continue }
    for (const s of ['DE', 'FR']) {
      await p.locator('dialog[open] button', { hasText: new RegExp(`^${s}$`) }).first().click()
      const [d] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.locator('dialog[open] button', { hasText: s === 'DE' ? 'Arbeitsblatt (PDF)' : /\(PDF\)/ }).first().click()])
      const f = path.join(T, `b_${id}_${s}.pdf`)
      await d.saveAs(f)
      const node = path.join(T, fs.readdirSync(T).find((x) => x.endsWith(`_${id}${s === 'FR' ? '_fr' : ''}.pdf`) && !x.startsWith('b_')))
      const [x, y] = [text(f), text(node)]
      pruefe(x.every((t, i) => t === y[i]), `${id} ${s}: ${x.length} Seiten, gleicher Umbruch`)
    }
  }
  await b.close()
  fs.rmSync(T, { recursive: true })
  console.log(fehler ? `${fehler} Fehler` : 'alles gleich')
  process.exit(fehler ? 1 : 0)
})()
