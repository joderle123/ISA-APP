// Funkenreich: das Kurs-Paket (eigene Datei funken-kurse.js, wird erst beim ersten Kurs geladen).
// Enthält den Kurs-Rahmen und alle Kurse aus Annexe Junglinster (src/lycee/kurs, unverändert), die eigenen Kapitel
// des Funkenreichs (kurse-eigene.js), die Kurs-Grafik (kurs.css) und die Schrift Nunito.
// Meldet sich als window.FUNKEN_KURSPAKET = { createKurs, hat, info, bewerte } (siehe kursmaschine.js).
import { createKurs, KURSSPIELE } from '../lycee/kurs/index.js';
import { kompassSpiel } from '../lycee/kurs/kompass.js';
import { KOMPASS, KP_FARBEN } from '../lycee/kurs/kompass-daten.js';
import { PRUEFUNGEN } from '../lycee/kurs/pruefung-daten.js';
import { STATIONEN as FR1_STATIONEN } from '../lycee/kurs/fr1-daten.js';
import EIGENE from './kurse-eigene.js';
import KURS_CSS from '../lycee/kurs/kurs.css';
import NUNITO from '../ui/fonts/nunito-latin-wght-normal.woff2';

// eigene Kapitel wie die Kompass-Vertiefungen anmelden
for (const [code, d] of Object.entries(EIGENE)) {
  const f = KP_FARBEN[d.nr] || KP_FARBEN[1];
  KURSSPIELE[code] = { titel: d.titel, kicker: 'Funkenreich · ' + d.heft + ' · Kapitel ' + d.nr, a1: f[0], a2: f[1], runden: d.teile.map((t) => t.t),
    dauer: 'etwa ' + Math.max(10, d.teile.length * 3) + ' Minuten · ' + d.teile.length + ' Teile, dann Kapitel-Check und dein Blatt',
    spiel: kompassSpiel({ ...d, code, a1: f[0], a2: f[1], akzent: f[2] }) };
}

// Fortschritt eines Kurses aus seinem Stand: { a: 0–1, f: geschafft, et/etn: Etappen beim Prüfungs-Training }
const KAPITEL = { ...KOMPASS, ...EIGENE };
function bewerte(code, st) {
  const kp = KAPITEL[code];
  if (kp) {
    if (!st) return { a: 0, f: false };
    const n = kp.teile.length, g = kp.teile.filter((t) => st.teile && st.teile[t.id]).length;
    return { a: (g + (st.profil ? 1 : 0)) / (n + 1), f: !!st.profil };
  }
  const fr1 = code === 'TEST-FR1', P = PRUEFUNGEN[code];
  if (!fr1 && !P) return { a: 0, f: false };
  const ets = fr1 ? FR1_STATIONEN : P.etappen;
  const max = ets.reduce((s, e) => s + e.punkte, 0), ziel = fr1 ? 45 : P.ziel || Math.round(max * 0.75);
  if (!st) return { a: 0, f: false, et: 0, etn: ets.length };
  const schwelle = (e) => Math.ceil(e.punkte * 0.75 * 2) / 2;
  const geschafft = ets.filter((e) => { const w = (st.weg || {})[e.id]; return w && w.tn > 0 && w.bp >= schwelle(e); }).length;
  const bestanden = (st.proben || []).some((p) => p.s >= ziel);
  // angefangene Etappen zählen ein wenig (gelernt, geübt), damit der Balken sich bewegt
  const halb = ets.filter((e) => { const w = (st.weg || {})[e.id]; return w && !(w.tn > 0 && w.bp >= schwelle(e)) && (w.l || w.u); }).length;
  return { a: Math.min(1, (geschafft + halb * 0.3 + (bestanden ? 1 : 0)) / (ets.length + 1)), f: bestanden, et: geschafft, etn: ets.length };
}

// Grafik einmal einsetzen: Kurs-Fenster aus Annexe Junglinster + Grundregeln der Ebene im Funkenreich
(function stil() {
  if (document.getElementById('fk-kurs-stil')) return;
  const s = document.createElement('style'); s.id = 'fk-kurs-stil';
  s.textContent = '@font-face{font-family:"Nunito";font-style:normal;font-weight:200 1000;font-display:swap;src:url(' + NUNITO + ') format("woff2")}\n' +
    '.ly-ebene.fk-kursebene{position:fixed;inset:0;z-index:2147483000;display:grid;padding:0;background:#070a14;overscroll-behavior:contain;-webkit-text-size-adjust:100%}\n' +
    '.ly-ebene.fk-kursebene[hidden]{display:none}\n.fk-kursebene .ly-karte{position:relative}\n' + KURS_CSS +
    // Funkenreich auf dem Handy quer: Kerbe links/rechts frei lassen, Kopf und Aufgabe schmaler, damit mehr Platz für die Aufgabe bleibt
    '\n.fk-kursebene .kr-kopf,.fk-kursebene .kr-aufgabe{padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right))}' +
    '\n.fk-kursebene .kr-buehne{padding-left:max(18px,env(safe-area-inset-left));padding-right:max(18px,env(safe-area-inset-right))}' +
    '\n@media (max-height:500px){.fk-kursebene .kr-kopf{padding-top:max(5px,env(safe-area-inset-top));padding-bottom:5px;gap:8px}' +
    '.fk-kursebene .kr-rund{width:38px;height:38px;border-radius:12px;font-size:17px}.fk-kursebene .kr-rund.klein{width:32px;height:32px}' +
    '.fk-kursebene .kr-titel b{font-size:17px}.fk-kursebene .kr-titel small{font-size:11px}' +
    '.fk-kursebene .kr-aufgabe{padding-top:5px;padding-bottom:5px}.fk-kursebene .kr-aufgabe>span{font-size:17px}.fk-kursebene .kr-aufgabe p{font-size:15px}' +
    '.fk-kursebene .kr-buehne{padding-top:12px}.fk-kursebene .kr .kr-h2{font-size:23px}.fk-kursebene .kr-gross{font-size:40px}' +
    '.fk-kursebene .kr-hero{padding:20px 20px}.fk-kursebene .kr-hero .kr-emoji{font-size:44px;margin-bottom:6px}.fk-kursebene .kr-lead{font-size:17px}' +
    '.fk-kursebene .kp-gross-sy{font-size:64px}.fk-kursebene .kp-aussage{font-size:20px;padding:16px 18px}.fk-kursebene .kp-aussage.klein{font-size:17px;padding:14px}}';
  document.head.appendChild(s);
})();

window.FUNKEN_KURSPAKET = { createKurs, hat: (c) => !!KURSSPIELE[c], info: (c) => KURSSPIELE[c] || null, bewerte, codes: () => Object.keys(KURSSPIELE) };
