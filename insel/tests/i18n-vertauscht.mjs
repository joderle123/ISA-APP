// Findet vertauschte Übersetzungen: englische Sätze in der französischen Liste und umgekehrt (kam am 31.12.2026 einmal vor).
import { readFileSync } from 'node:fs';
const lies = (l) => JSON.parse(readFileSync(new URL('../tools/i18n/' + l + '-extra.json', import.meta.url))), rein = (t) => String(t).replace(/<[^>]*>/g, ' '), zahl = (t, r) => (t.match(r) || []).length;
const EN = /\b(the|you|your|with|this|that|have|what|from|it’s|don’t|are|of)\b/gi, FR = /\b(le|les|des|une|est|dans|pour|avec|tu|ton|ta|et|qui|que|il)\b/gi; let rot = 0;
for (const [l, soll, fremd] of [['fr', FR, EN], ['en', EN, FR]]) for (const [k, v] of Object.entries(lies(l))) { const t = rein(v); if (zahl(t, fremd) >= 2 && !zahl(t, soll) && zahl(rein(k), fremd) < 2) { rot++; console.log('✗ ' + l + ': ' + rein(k).trim().slice(0, 70) + ' → ' + t.trim().slice(0, 90)); } }
console.log(rot ? rot + ' verdächtig' : '✓ keine vertauschten Übersetzungen'); process.exit(rot ? 1 : 0);
