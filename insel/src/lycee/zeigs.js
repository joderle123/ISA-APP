// 🎭 „Zeig’s mir!“ in der Kantine (25.12.2026): zwei oder drei Teams an einem Gerät. Eine Person sieht das Wort und erklärt, spielt vor oder zeichnet; das Team rät.
// Lernsinn: Wortschatz in drei Sprachen, genau beschreiben, Gefühle zeigen und erkennen. Bewegung statt Stillsitzen. Keine Jetons.
// Spielstand: S.merke.zeigs = { runden, best (Wörter in einer Runde) }
import * as THREE from 'three';
import { THEMA, karten } from './zeigs-worte.js';
const FARBE = ['#2f7de0', '#e0384f', '#e08a00'], SEK = 60, OHNE = 6;
const mische = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// Kartenstapel auf dem Tisch
const bild = (f, zeichen) => { const c = document.createElement('canvas'); c.width = 170; c.height = 250; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 170, 250); x.fillStyle = f; x.fillRect(12, 12, 146, 226); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(85, 125, 58, 0, 7); x.fill(); x.font = '70px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(zeichen, 85, 130); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export function zeigsKarten(scene, x, y, z) {
  const g = new THREE.Group(), rand = new THREE.MeshStandardMaterial({ color: '#f4efe4', roughness: 0.7 }), lege = (f, zeichen, dx, dy, dz, r, h) => { const o = new THREE.MeshStandardMaterial({ map: bild(f, zeichen), roughness: 0.6 }), m = new THREE.Mesh(new THREE.BoxGeometry(0.17, h, 0.25), [rand, rand, o, rand, rand, rand]); m.position.set(dx, dy + h / 2, dz); m.rotation.y = r; m.castShadow = true; g.add(m); };
  lege('#2f7de0', '🎭', 0, 0, 0, 0.12, 0.06); lege('#e0384f', '✏️', 0.23, 0, 0.06, -0.35, 0.006); lege('#e08a00', '💬', -0.22, 0, 0.05, 0.4, 0.006);
  g.position.set(x, y, z); g.name = 'zeigs-karten'; scene.add(g); return g;
}

export function zeigsSpiel({ ui, zustand, sichern, ton, vib = () => {} }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.zeigs = S.merke.zeigs || { runden: 0, best: 0 }, TEAM = ['Team Blau', 'Team Rot', 'Team Gelb'], ART = { e: ['🗣️', 'Erklären', 'Sag das Wort nicht.'], m: ['🎭', 'Vormachen', 'Ohne zu sprechen.'], z: ['✏️', 'Zeichnen', 'Merk dir das Wort. Dann zeichnest du für alle.'] };
    const sp = (document.documentElement.lang || 'de').slice(0, 2), wort = (w) => w[sp] || w.de, andere = (w) => ['de', 'fr', 'en'].filter((x) => x !== (w[sp] ? sp : 'de')).map((x) => '<span><i>' + x.toUpperCase() + '</i>' + w[x] + '</span>').join('');
    const k = ui.ebeneAuf('zeigs', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="zg-in"></div>'), inn = k.querySelector('.zg-in');
    let themen = new Set(['alltag']), teams = 2, uhr = true, stapel = [], punkte = [], dran = 0, zug = 0, karte = null, art = 'e', rest = 0, bis = 0, liste = [], modus = 'menue', zeichnet = false, tak = 0, letzte = -1;
    const knopf = (a, t, kl = '') => '<button type="button" data-a="' + a + '" class="' + kl + '">' + t + '</button>';
    function menue() { modus = 'menue'; k.style.setProperty('--f', '#2f7de0');
      inn.innerHTML = '<h2>🎭 Zeig’s mir!</h2><p>Erklären, vormachen oder zeichnen. Dein Team rät. Am besten ab vier Personen.</p><b class="zg-t">Themen</b><div class="zg-themen">' + THEMA.map(([id, sy, n]) => '<button type="button" data-th="' + id + '" class="' + (themen.has(id) ? 'an' : '') + '" aria-pressed="' + themen.has(id) + '"><span>' + sy + '</span>' + n + '</button>').join('') + '</div>' +
        '<div class="zg-zeile"><b class="zg-t">Teams</b><div>' + [2, 3].map((n) => '<button type="button" data-n="' + n + '" class="' + (teams === n ? 'an' : '') + '">' + n + '</button>').join('') + '</div><b class="zg-t">Uhr</b><div>' + '<button type="button" data-u="1" class="' + (uhr ? 'an' : '') + '">60 Sekunden</button><button type="button" data-u="0" class="' + (uhr ? '' : 'an') + '">Ohne Uhr: 6 Wörter</button></div></div>' + knopf('los', 'Erste Runde starten', 'zg-los'); }
    const stand = () => '<div class="zg-stand">' + punkte.map((p, i) => '<span style="--f:' + FARBE[i] + '" class="' + (i === dran ? 'an' : '') + '">' + TEAM[i] + ' <b>' + p + '</b></span>').join('') + '</div>';
    function bereit() { modus = 'bereit'; zeichnet = false; k.style.setProperty('--f', FARBE[dran]); inn.innerHTML = stand() + '<div class="zg-bereit"><h2>' + TEAM[dran] + ' ist dran</h2><p>Eine Person nimmt das Gerät und stellt sich vor ihr Team. Nur sie schaut auf den Bildschirm.</p>' + knopf('auf', 'Ich bin bereit', 'zg-los') + '</div>'; }
    function neu() { if (!stapel.length) stapel = mische([...themen].flatMap(karten)); karte = stapel.pop(); const a = karte.art, n = Math.floor(Math.random() * a.length); art = a[n]; zeichnet = false; zeig(); }
    const kopf = () => '<div class="zg-kopf"><span class="zg-uhr">' + (uhr ? '<i></i><b>' + Math.ceil(rest) + '</b>' : '<b>' + (liste.length + 1) + ' / ' + OHNE + '</b>') + '</span><span class="zg-ok">✓ ' + liste.filter((x) => x[1]).length + '</span></div>';
    function zeig() {
      const [sy, n, t] = ART[art];
      if (zeichnet) { inn.innerHTML = kopf() + '<div class="zg-blatt"><canvas aria-label="Zeichenblatt"></canvas><button type="button" data-a="weg" aria-label="Alles löschen">🗑️</button></div><div class="zg-kn">' + knopf('nein', 'Nächstes Wort') + knopf('ja', '✓ Erraten', 'zg-los') + '</div>'; malen(); return; }
      inn.innerHTML = kopf() + '<div class="zg-karte"><div class="zg-art"><span>' + sy + '</span><b>' + n + '</b><small>' + t + '</small></div><h2>' + wort(karte) + '</h2><div class="zg-spr">' + andere(karte) + '</div></div><div class="zg-kn">' + (art === 'z' ? knopf('nein', 'Nächstes Wort') + knopf('mal', '✏️ Gemerkt: zeichnen', 'zg-los') : knopf('nein', 'Nächstes Wort') + knopf('ja', '✓ Erraten', 'zg-los')) + '</div>';
    }
    function malen() { const cv = inn.querySelector('canvas'), c = cv.getContext('2d'), r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1f2a44'; c.lineWidth = 6 * d; let an = null;
      const o = (e) => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.left) * cv.width / q.width, (e.clientY - q.top) * cv.height / q.height]; };
      cv.onpointerdown = (e) => { e.preventDefault(); if (an !== null) return; an = e.pointerId; if (cv.setPointerCapture) cv.setPointerCapture(an); const p = o(e); c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + 0.1, p[1]); c.stroke(); cv.__p = p; }; cv.onpointermove = (e) => { if (e.pointerId !== an) return; const p = o(e); c.beginPath(); c.moveTo(...cv.__p); c.lineTo(...p); c.stroke(); cv.__p = p; }; cv.onpointerup = cv.onpointercancel = (e) => { if (e.pointerId === an) an = null; }; }
    function werte(ja) { liste.push([karte, ja]); if (ja) { punkte[dran]++; ton('pling'); vib(12); } else ton('klick'); if (!uhr && liste.length >= OHNE) rundeEnde(); else neu(); }
    function rundeEnde() {
      modus = 'ende'; clearInterval(tak); if (uhr && karte && !liste.some((x) => x[0] === karte)) liste.push([karte, false]); const n = liste.filter((x) => x[1]).length; M.best = Math.max(M.best || 0, n); sichern(); ton('melodie2'); vib(25); const letzterZug = zug + 1 >= teams * 2;
      inn.innerHTML = stand() + '<h2>' + (n === 1 ? '1 Wort erraten' : n + ' Wörter erraten') + '</h2><ul class="zg-liste">' + liste.map(([w, ja]) => '<li class="' + (ja ? 'ja' : '') + '"><i>' + (ja ? '✓' : '–') + '</i><b>' + wort(w) + '</b><span>' + ['de', 'fr', 'en'].filter((x) => x !== (w[sp] ? sp : 'de')).map((x) => w[x]).join(' · ') + '</span></li>').join('') + '</ul>' + knopf('weiter', letzterZug ? 'Ergebnis' : 'Nächstes Team', 'zg-los'); }
    function schluss() { modus = 'schluss'; M.runden = (M.runden || 0) + 1; sichern(); const m = Math.max(...punkte), g = punkte.map((p, i) => (p === m ? i : -1)).filter((i) => i >= 0); dran = g.length === 1 ? g[0] : -1; k.style.setProperty('--f', g.length === 1 ? FARBE[g[0]] : '#3fa66b'); ui.konfetti(70);
      inn.innerHTML = stand() + '<div class="zg-bereit"><h2>' + (g.length > 1 ? 'Gleich viele Punkte!' : '🏆 ' + TEAM[g[0]] + ' gewinnt') + '</h2><p>Zusammen habt ihr ' + punkte.reduce((a, b) => a + b, 0) + ' Wörter erraten.</p><div class="zg-kn">' + knopf('menue', 'Andere Themen') + knopf('los', 'Nochmal', 'zg-los') + '</div></div>'; }
    function start() { punkte = Array(teams).fill(0); dran = 0; zug = 0; stapel = mische([...themen].flatMap(karten)); bereit(); }
    function takt() { if (!k.isConnected) { clearInterval(tak); return; } if (modus !== 'karte' || !uhr) return; rest = Math.max(0, (bis - performance.now()) / 1000); const b = inn.querySelector('.zg-uhr b'), i = inn.querySelector('.zg-uhr i'), s = Math.ceil(rest); if (b) b.textContent = s; if (i) i.style.transform = 'scaleX(' + (rest / SEK).toFixed(3) + ')'; if (s <= 5 && s !== letzte && s > 0) { letzte = s; ton('klick'); } if (rest <= 0) rundeEnde(); }
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, a = d.a;
      if (a === 'zu') ui.ebeneZu(); else if (d.th) { if (themen.has(d.th)) { if (themen.size > 1) themen.delete(d.th); } else themen.add(d.th); menue(); } else if (d.n) { teams = +d.n; menue(); } else if (d.u) { uhr = d.u === '1'; menue(); }
      else if (a === 'los') start(); else if (a === 'menue') menue(); else if (a === 'auf') { modus = 'karte'; liste = []; rest = SEK; letzte = -1; bis = performance.now() + SEK * 1000; clearInterval(tak); tak = setInterval(takt, 100); neu(); }
      else if (a === 'mal') { zeichnet = true; zeig(); } else if (a === 'weg') zeig(); else if (a === 'ja' && modus === 'karte') werte(true); else if (a === 'nein' && modus === 'karte') werte(false); else if (a === 'weiter') { zug++; if (zug >= teams * 2) schluss(); else { dran = zug % teams; bereit(); } } });
    const wache = setInterval(() => { if (k.isConnected) return; clearInterval(wache); clearInterval(tak); sichern(); fertig(M); }, 150); menue(); k.__zg = { get karte() { return karte; }, get art() { return art; }, get modus() { return modus; }, ende: () => { bis = performance.now(); }, mehr: () => { bis += 9e5; }, setArt: (x) => { art = x; zeichnet = false; zeig(); } };
  });
}
