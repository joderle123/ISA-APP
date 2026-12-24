// Vier Schlösser (24.12.2026): Escape-Game ohne Geschichte für 2 bis 4 Personen, jede Person mit eigenem iPad.
// Alle geben dieselbe vierstellige Zahl ein; daraus entstehen auf jedem Gerät dieselben Schlösser (kein Netz nötig).
// Bei jedem Schloss sieht eine Person das Schloss, die anderen nur je einen Teil der Hinweise. Reden ist der einzige Weg:
// 1 genau erklären · 2 nachfragen und Regeln zusammensetzen · 3 sich einigen (Muss oder Wunsch?) · 4 bei der Sache bleiben.
// Vorher ein Tipp („Was wird für euch am schwersten?“), nachher der Vergleich mit den gemessenen Zeiten.
import { esc } from '../kurs/rahmen.js';

const NAMEN = ['Genau erklären', 'Genau nachfragen', 'Sich einigen', 'Bei der Sache bleiben'];
const zufallAus = (s) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- Schloss 1: drei Zeichen in der richtigen Reihenfolge ----------
const teile = (P) => { const s = new Set(), k = (a, b) => (a < b ? a + '-' + b : b + '-' + a); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], mx = (a % 3 + b % 3) / 2, my = (Math.floor(a / 3) + Math.floor(b / 3)) / 2; if (Number.isInteger(mx) && Number.isInteger(my)) { const m = my * 3 + mx; s.add(k(a, m)); s.add(k(m, b)); } else s.add(k(a, b)); } return [...s].sort().join(' '); };
function zeichenSchloss(r, st) {
  const lang = st === 1 ? 4 : 5, neu = () => { const p = [0, 1, 2, 3, 4, 5, 6, 7, 8]; for (let i = 8; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p.slice(0, lang); };
  const alle = [], da = new Set(), dazu = (p) => { const t = teile(p); if (da.has(t) || t.split(' ').length < lang - 1) return false; da.add(t); alle.push(p); return true; };
  const ziele = []; while (ziele.length < 3) { const p = neu(); if (dazu(p)) ziele.push(p); }
  const je = st === 1 ? 0 : st === 2 ? 2 : 3;   // ähnliche Zeichen: ein Punkt ist anders
  for (const z of ziele) for (let k = 0, v = 0; k < je && v < 200; v++) { const p = z.slice(), i = Math.floor(r() * lang), n = Math.floor(r() * 9); if (p.includes(n)) continue; p[i] = n; if (dazu(p)) k++; }
  const soll = st === 3 ? 12 : 9; while (alle.length < soll) dazu(neu());
  const ord = alle.map((p, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), wo = (p) => ord.indexOf(alle.indexOf(p));
  return { zeichen: ord.map((i) => alle[i]), loesung: ziele.map(wo), stuecke: ziele.map((z, i) => ({ nr: i + 1, z })) };
}
const zeichenBild = (p) => { const P = p.map((i) => [16 + (i % 3) * 34, 16 + Math.floor(i / 3) * 34]); return '<svg viewBox="0 0 100 100" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => '<circle cx="' + (16 + (i % 3) * 34) + '" cy="' + (16 + Math.floor(i / 3) * 34) + '" r="3.2" class="p"/>').join('') + '<polyline points="' + P.map((q) => q.join(',')).join(' ') + '"/></svg>'; };

// ---------- Schloss 2: Schalter nach drei Regeln stellen ----------
const FARBEN = [['Rot', '#e2574c'], ['Blau', '#4a90e0'], ['Gelb', '#f0c23c']];
const FORM = ['●', '▲', '★'];
const OBEN = ['Rote Schalter: nach oben.', 'Blaue Schalter: nach oben.', 'Gelbe Schalter: nach oben.'], UNTEN = ['Rote Schalter: nach unten.', 'Blaue Schalter: nach unten.', 'Gelbe Schalter: nach unten.'];
const UMGEKEHRT = ['Schalter mit einem Kreis stehen genau umgekehrt, als ihre Farbe es sagt.', 'Schalter mit einem Dreieck stehen genau umgekehrt, als ihre Farbe es sagt.', 'Schalter mit einem Stern stehen genau umgekehrt, als ihre Farbe es sagt.'];
const RAND = [['Der Schalter ganz links steht unten. Das gilt immer, egal was die anderen Regeln sagen.', 'Der Schalter ganz links steht oben. Das gilt immer, egal was die anderen Regeln sagen.'], ['Der Schalter ganz rechts steht unten. Das gilt immer, egal was die anderen Regeln sagen.', 'Der Schalter ganz rechts steht oben. Das gilt immer, egal was die anderen Regeln sagen.']];
function schalterSchloss(r, st) {
  const n = 4 + st;
  for (;;) {
    const S = Array.from({ length: n }, () => [Math.floor(r() * 3), Math.floor(r() * 3)]), oben = [r() < 0.5, r() < 0.5, r() < 0.5], um = Math.floor(r() * 3), seite = r() < 0.5 ? 0 : 1, wert = r() < 0.5 ? 1 : 0;
    if (new Set(oben).size < 2 || new Set(S.map((x) => x[0])).size < 3) continue;
    const rechne = (a, b) => S.map(([f, z], i) => { let v = oben[f]; if (a && z === um) v = !v; if (b && i === (seite ? n - 1 : 0)) v = !!wert; return v; });
    const L = rechne(1, 1), gleich = (x) => x.every((v, i) => v === L[i]); if (gleich(rechne(0, 1)) || gleich(rechne(1, 0)) || S.filter((x) => x[1] === um).length > n - 2) continue;
    const start = L.map((v, i) => (i % 2 ? v : !v));
    return { schalter: S, start, loesung: L, stuecke: [{ zeilen: [0, 1, 2].map((f) => (oben[f] ? OBEN : UNTEN)[f]) }, { zeilen: [UMGEKEHRT[um]] }, { zeilen: [RAND[seite][wert]] }] };
  }
}

// ---------- Schloss 3: einen Plan finden, der für alle geht ----------
// Aktivität: [Zeichen, Name, Sport, draußen]
const AKT = [['🎬', 'Kino', 0, 0], ['🎳', 'Bowling', 1, 0], ['🏀', 'Basketball im Park', 1, 1], ['🍦', 'Eis essen im Park', 0, 1], ['🎲', 'Spieleabend', 0, 0], ['🏊', 'Hallenbad', 1, 0], ['🍕', 'Pizza backen', 0, 0], ['🥾', 'Wanderung', 1, 1]];
const TAG = ['Freitag', 'Samstag', 'Sonntag'], ENDE = [18, 19, 20, 21, 22], PREIS = [0, 3, 5, 8, 12];
const M_TAG = ['Am Freitag kannst du nicht. Deine Oma feiert Geburtstag.', 'Am Samstag kannst du nicht. Du hilfst beim Umzug.', 'Am Sonntag kannst du nicht. Ihr bekommt Besuch.'];
const M_ENDE = { 19: 'Um 19 Uhr muss Schluss sein. Dann fährt dein letzter Bus.', 20: 'Um 20 Uhr muss Schluss sein. Dann holt dich dein Vater ab.' };
const M_PREIS = { 3: 'Du hast nur 3 Euro dabei.', 5: 'Du hast nur 5 Euro dabei.' };
const M_SPORT = 'Kein Sport. Dein Knie ist verletzt.', M_DRAUSSEN = 'Nichts draußen. Du bist erkältet.';
const WUNSCH = ['Am liebsten gehst du ins Kino.', 'Am liebsten gehst du bowlen.', 'Am liebsten spielst du Basketball.', 'Am liebsten isst du Eis.', 'Am liebsten machst du einen Spieleabend.', 'Am liebsten gehst du schwimmen.', 'Am liebsten backst du Pizza.', 'Am liebsten gehst du wandern.'];
function planSchloss(r, st) {
  const N = st === 1 ? 8 : 12, w = (n) => Math.floor(r() * n);
  for (;;) {
    const t = w(3), e = r() < 0.5 ? 19 : 20, p = r() < 0.5 ? 3 : 5;
    let muss = [[M_TAG[t], (o) => o.tag !== t], [M_ENDE[e], (o) => o.ende <= e], [M_PREIS[p], (o) => o.preis <= p], [M_SPORT, (o) => !AKT[o.akt][2]], [M_DRAUSSEN, (o) => !AKT[o.akt][3]]];
    muss.splice(w(5), 1); for (let i = 3; i > 0; i--) { const j = w(i + 1); [muss[i], muss[j]] = [muss[j], muss[i]]; }
    const O = Array.from({ length: N }, (_, i) => ({ akt: i < 8 ? i : w(8), tag: w(3), ende: ENDE[w(5)], preis: PREIS[w(5)] })), geht = (o, ohne = -1) => muss.every((m, i) => i === ohne || m[1](o));
    if (O.filter((o) => geht(o)).length !== 1 || [0, 1, 2, 3].some((i) => O.filter((o) => geht(o, i)).length < 2)) continue;
    if (new Set(O.map((o) => o.akt + '/' + o.tag + '/' + o.ende)).size < N) continue;
    const ziel = O.find((o) => geht(o)); for (let i = N - 1; i > 0; i--) { const j = w(i + 1); [O[i], O[j]] = [O[j], O[i]]; }
    const wuensche = [0, 1, 2, 3].map(() => { let k; do k = w(8); while (k === ziel.akt); return WUNSCH[k]; });
    return { plaene: O, loesung: O.indexOf(ziel), geht: O.map((o) => geht(o)), muss: muss.map((m) => m[0]), wuensche };
  }
}

// ---------- Schloss 4: nur die Zahlen einer Farbe zählen, alles andere lenkt ab ----------
const S_FORM = [['●', 'Kreis'], ['▲', 'Dreieck'], ['■', 'Quadrat']];
const ZAEHLT = ['Nur rote Zahlen zählen.', 'Nur blaue Zahlen zählen.', 'Nur gelbe Zahlen zählen.'];
function zahlenSchloss(r, st) {
  const w = (n) => Math.floor(r() * n), ord = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = w(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
  const stuecke = [0, 1, 2].map((form) => { const f = w(3), n = 7 + st, a = 1 + w(3), b = a + 2 + w(n - a - 2), folge = Array.from({ length: n }, (_, i) => [w(10), i === a || i === b ? f : (f + 1 + w(2)) % 3]); return { form, f, folge, zahl: '' + folge[a][0] + folge[b][0] }; });
  return { ord, stuecke, loesung: ord.map((i) => stuecke[i].zahl).join('') };
}

// Alle vier Schlösser aus der gemeinsamen Zahl: 1. Ziffer = Personen (2–4), 2. Ziffer = Stufe (1–3)
export function schloesser(code) {
  const c = String(code), n = Number(c[0]), st = Number(c[1]); if (!/^[2-4][1-3]\d\d$/.test(c)) return null;
  const r = zufallAus(Number(c) + 77); for (let i = 0; i < 5; i++) r();
  const S = [zeichenSchloss(r, st), schalterSchloss(r, st), planSchloss(r, st), zahlenSchloss(r, st)];
  S.forEach((s, k) => { s.wer = k % n; s.schluessel = String(10 + Math.floor(r() * 90)); });
  return { n, st, S };
}
// Welche Teile sieht Platz p (0 …) bei Schloss k? Plan-Schloss: vier Bedingungen reihum an alle, sonst drei Teile an die Helfenden
export function teileFuer(D, k, p) {
  const s = D.S[k], ab = (p - s.wer + D.n) % D.n; if (k === 2) return s.muss.map((_, i) => i).filter((i) => i % D.n === ab);
  return ab === 0 ? [] : [0, 1, 2].filter((i) => i % (D.n - 1) === ab - 1);
}

const zeitText = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const FRAGEN = ['Wann hat dir jemand richtig gut zugehört? Woran hast du das gemerkt?', 'Bei welchem Schloss habt ihr durcheinandergeredet? Was hat dann geholfen?', 'Wer hat etwas gewusst und erst spät gesagt? Was hätte es leichter gemacht?', 'Wer hat bei euch entschieden, wie es weitergeht? War das gut so?'];
const STOER = ['💬 3 neue Nachrichten', '🔋 Akku bei 15 Prozent', '▶️ Neues Video für dich', '👋 Jemand hat dich markiert', '🎁 Heute im Angebot', '📸 Neue Story'];

export async function vierSchloesser(G, { stand, sichern }) {
  let vor = null;
  for (;;) {
    G.werte({});
    G.seite('<div class="tr-start vs-start"><div class="tr-sy">🔐</div><h2>Vier Schlösser</h2><p>Für 2 bis 4 Personen. <b>Jede Person braucht ein eigenes iPad.</b> Alle sehen etwas anderes. Ihr öffnet die Schlösser nur, wenn ihr miteinander redet.</p><p class="tr-tipp">Setzt euch so, dass niemand das iPad der anderen sieht.</p><div class="tr-knoepfe"><button type="button" class="tr-btn haupt" data-w="neu">Neue Runde anlegen</button><button type="button" class="tr-btn" data-w="mit">Mit Zahl mitmachen</button></div></div>', 'mitte');
    const a = await G.wahl(); let code = '', platz = 0;
    if (a === 'neu') {
      let n = vor ? vor.n : 3, st = vor ? vor.st : 1;
      const mal = () => G.seite('<div class="tr-start vs-start"><h2>Wie viele seid ihr?</h2><div class="vs-wahl">' + [2, 3, 4].map((i) => '<button type="button" data-w="n' + i + '" class="' + (i === n ? 'an' : '') + '">' + i + '</button>').join('') + '</div><h2>Wie schwer?</h2><div class="vs-wahl">' + ['Leicht', 'Mittel', 'Schwer'].map((t, i) => '<button type="button" data-w="s' + (i + 1) + '" class="' + (i + 1 === st ? 'an' : '') + '">' + t + '</button>').join('') + '</div><button type="button" class="tr-btn haupt" data-w="ok">Weiter</button></div>', 'mitte');
      for (;;) { mal(); const w = await G.wahl(); if (w === 'ok') break; if (w[0] === 'n') n = Number(w[1]); else st = Number(w[1]); }
      code = '' + n + st + String(Math.floor(Math.random() * 100)).padStart(2, '0');
      G.seite('<div class="tr-start vs-start"><span class="tr-klein">Eure Zahl</span><div class="vs-code">' + code.split('').map((z) => '<i>' + z + '</i>').join('') + '</div><p>Die anderen tippen auf <b>Mit Zahl mitmachen</b> und geben diese Zahl ein.</p><p>Du bist <b>Platz 1</b>.</p><button type="button" class="tr-btn haupt" data-w="ok">Alle sind dabei</button></div>', 'mitte'); await G.wahl();
    } else {
      code = await ziffern(G, 4, 'Welche Zahl steht auf Platz 1?', (c) => !!schloesser(c), 'Diese Zahl gibt es nicht. Schaut noch einmal nach.');
      const n = Number(code[0]);
      G.seite('<div class="tr-start vs-start"><h2>Welcher Platz bist du?</h2><p>Jede Person nimmt einen anderen Platz.</p><div class="vs-wahl">' + Array.from({ length: n - 1 }, (_, i) => '<button type="button" data-w="' + (i + 1) + '">' + (i + 2) + '</button>').join('') + '</div></div>', 'mitte');
      platz = Number(await G.wahl());
    }
    const D = schloesser(code); vor = D;
    G.seite('<div class="tr-start vs-start"><span class="tr-klein">Dein Tipp, nur für dich</span><h2>Was wird für eure Gruppe am schwersten?</h2><div class="vs-tipp">' + NAMEN.map((t, i) => '<button type="button" data-w="' + i + '"><em>' + (i + 1) + '</em>' + t + '</button>').join('') + '</div></div>', 'mitte');
    const tipp = Number(await G.wahl());
    G.seite('<div class="tr-start vs-start"><h2>Bereit?</h2><p>Zählt zusammen: drei, zwei, eins. Dann tippen alle gleichzeitig.</p><button type="button" class="tr-btn haupt gross" data-w="los">Los</button></div>', 'mitte'); await G.wahl();

    const dauer = []; let zeit = 0, k = 0, fehler = 0, tipps = 0; const uhr = G.je((dt) => { zeit += dt; const z = zeitText(zeit); if (z !== uhr.z) { uhr.z = z; G.werte({ Schloss: (k + 1) + ' / 4', Zeit: z }); } });
    for (k = 0; k < 4; k++) {
      uhr.z = ''; const t0 = zeit, s = D.S[k], ich = s.wer === platz; G.zeig({ code, platz, k, ich, s });
      if (ich) {
        const e = await [zeichenAuf, schalterAuf, planAuf, zahlenAuf][k](G, s, D, platz); fehler += e.fehler; tipps += e.tipps; G.ton('fertig'); G.vib(40);
        dauer.push(zeit - t0);
        G.seite('<div class="tr-start vs-start"><div class="tr-sy">🔓</div><h2>Schloss ' + (k + 1) + ' ist offen</h2><p>Sag den anderen diese Zahl:</p><div class="vs-code gruen">' + s.schluessel.split('').map((z) => '<i>' + z + '</i>').join('') + '</div><button type="button" class="tr-btn haupt" data-w="ok">' + (k < 3 ? 'Weiter' : 'Zum Ergebnis') + '</button></div>', 'mitte'); await G.wahl();
      } else { await helfen(G, D, k, platz); dauer.push(zeit - t0); G.ton('gut'); }
    }
    uhr();
    const M = stand, kl = D.n + '-' + D.st, alt = (M.best = M.best || {})[kl]; M.n = (M.n || 0) + 1; if (!alt || zeit < alt) M.best[kl] = Math.round(zeit); sichern();
    const max = Math.max(...dauer), schwer = dauer.indexOf(max);
    G.werte({ Zeit: zeitText(zeit) });
    G.seite('<div class="tr-start vs-start vs-ende"><h2>Alle vier offen in ' + zeitText(zeit) + '</h2>' + (alt && zeit < alt ? '<span class="tr-klein">Neue Bestzeit für diese Gruppe</span>' : '') +
      '<div class="vs-balken">' + dauer.map((d, i) => '<div class="' + (i === schwer ? 'max' : '') + '"><span>' + NAMEN[i] + (i === tipp ? ' <u>dein Tipp</u>' : '') + '</span><b><i style="width:' + Math.max(6, d / max * 100) + '%"></i></b><em>' + zeitText(d) + '</em></div>').join('') + '</div>' +
      '<p>' + (schwer === tipp ? 'Dein Tipp hat gestimmt: Dafür habt ihr am längsten gebraucht.' : 'Am längsten habt ihr für etwas anderes gebraucht, als du gedacht hast.') + '</p>' +
      '<div class="vs-frage"><small>Lies diese Frage deiner Gruppe vor</small><b>' + FRAGEN[platz] + '</b></div><div class="tr-knoepfe"><button type="button" class="tr-btn" data-w="wechsel">Noch eine Frage</button><button type="button" class="tr-btn haupt" data-w="nochmal">Neue Runde</button></div></div>', 'mitte');
    G.zeig({ ende: true, zeit, dauer, fehler, tipps });
    if ((await G.wahl()) === 'wechsel') {
      G.seite('<div class="tr-start vs-start"><h2>Was ist euch lieber?</h2><div class="kq-ant"><div><i>A</i><span>Eine Person sagt, wo es langgeht. Ihr seid schnell fertig.</span></div><div><i>B</i><span>Alle reden mit. Es dauert länger.</span></div></div><div class="kq-wechsel"><small>Redet darüber</small><b>Wann würdet ihr euch für das andere entscheiden?</b></div><button type="button" class="tr-btn haupt" data-w="nochmal">Neue Runde</button></div>', 'mitte'); await G.wahl();
    }
  }
}

// Zifferntasten: gibt die richtige Zahl zurück
async function ziffern(G, n, frage, pruefe, falsch, ueber = null) {
  const el = ueber || G.seite('<div class="vs-pad-seite"></div>', 'mitte').firstElementChild; let c = '';
  const mal = (m = '') => { el.innerHTML = '<div class="vs-pad"><b>' + frage + '</b><div class="vs-code klein">' + Array.from({ length: n }, (_, i) => '<i>' + (c[i] || '') + '</i>').join('') + '</div><p>' + m + '</p><div class="vs-tasten">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'z', 0, 'x'].map((t) => '<button type="button" data-w="t' + t + '"' + (t === 'z' ? ' aria-label="Löschen"' : t === 'x' ? (ueber ? ' aria-label="Schließen"' : ' style="visibility:hidden" disabled') : '') + '>' + (t === 'z' ? '⌫' : t === 'x' ? '✕' : t) + '</button>').join('') + '</div></div>'; };
  mal();
  for (;;) { const w = (await G.wahl(el)).slice(1); if (w === 'x') return null; if (w === 'z') c = c.slice(0, -1); else if (c.length < n) c += w; if (c.length === n) { if (pruefe(c)) return c; G.ton('schlecht'); c = ''; mal(falsch); } else mal(); }
}

// ---------- Die Person am Schloss ----------
const kopf = (t, x) => '<div class="vs-kopf"><h2>' + t + '</h2><p>' + x + '</p></div>';
// Falsch: kurz warten und reden statt durchprobieren
async function zuFrueh(G, el) { G.ton('schlecht'); G.vib(60); const d = document.createElement('div'); d.className = 'vs-warte'; el.appendChild(d); for (let i = 5; i > 0; i--) { d.innerHTML = '<b>Noch zu</b><span>Redet noch einmal miteinander.</span><em>' + i + '</em>'; await G.schlaf(1000); } d.remove(); }
const TIPP_AB = 60;
function tippKnopf(G, el, tu) { let t = 0, n = 0; const b = el.querySelector('[data-w="tipp"]'); b.disabled = true; const aus = G.je((dt) => { t += dt; if (t > TIPP_AB && b.disabled && n < 3) { b.disabled = false; } }); return { nimm: () => { n++; t = 0; b.disabled = true; tu(n); }, aus, get n() { return n; } }; }
const FUSS = '<div class="vs-fuss"><button type="button" class="tr-btn" data-w="tipp">💡 Tipp</button><button type="button" class="tr-btn haupt" data-w="pruef">Aufschließen</button></div>';

async function zeichenAuf(G, s) {
  let wahl = [], fehler = 0; const weg = new Set();
  const el = G.seite('<div class="vs">' + kopf('Welche drei Zeichen, in welcher Reihenfolge?', 'Die anderen sehen je ein Zeichen. Lass es dir beschreiben.') + '<div class="vs-zeichen n' + s.zeichen.length + '">' + s.zeichen.map((z, i) => '<button type="button" data-w="' + i + '">' + zeichenBild(z) + '<em></em></button>').join('') + '</div>' + FUSS + '</div>', 'rollt');
  const mal = () => { s.zeichen.forEach((_, i) => { const b = el.querySelector('[data-w="' + i + '"]'), p = wahl.indexOf(i); b.classList.toggle('an', p >= 0); b.disabled = weg.has(i); b.querySelector('em').textContent = p >= 0 ? p + 1 : ''; }); el.querySelector('[data-w="pruef"]').disabled = wahl.length < 3; };
  const T = tippKnopf(G, el, () => { const f = s.zeichen.map((_, i) => i).filter((i) => !s.loesung.includes(i) && !weg.has(i)).slice(0, 2); f.forEach((i) => weg.add(i)); wahl = wahl.filter((i) => !weg.has(i)); }); mal();
  for (;;) { const w = await G.wahl(el); if (w === 'tipp') T.nimm(); else if (w === 'pruef') { if (wahl.join() === s.loesung.join()) break; fehler++; wahl = []; mal(); await zuFrueh(G, el); } else { const i = Number(w); if (wahl.includes(i)) wahl = wahl.filter((x) => x !== i); else if (wahl.length < 3) wahl.push(i); } mal(); }
  T.aus(); return { fehler, tipps: T.n };
}
async function schalterAuf(G, s) {
  let v = s.start.slice(), fehler = 0; const fest = new Set();
  const el = G.seite('<div class="vs">' + kopf('Stell die Schalter richtig', 'Die anderen kennen die Regeln, sehen aber deine Schalter nicht. Fragt so lange nach, bis alles klar ist.') + '<div class="vs-schalter">' + s.schalter.map(([f, z], i) => '<button type="button" data-w="' + i + '" style="--s:' + FARBEN[f][1] + '"><small>' + FORM[z] + '</small><i></i><span>' + FARBEN[f][0] + '</span></button>').join('') + '</div>' + FUSS + '</div>', 'rollt');
  const mal = () => s.schalter.forEach((_, i) => { const b = el.querySelector('[data-w="' + i + '"]'); b.classList.toggle('an', v[i]); b.classList.toggle('fest', fest.has(i)); b.setAttribute('aria-pressed', v[i]); });
  const T = tippKnopf(G, el, () => { const i = v.findIndex((x, j) => x !== s.loesung[j] && !fest.has(j)); const j = i >= 0 ? i : s.loesung.findIndex((_, q) => !fest.has(q)); v[j] = s.loesung[j]; fest.add(j); }); mal();
  for (;;) { const w = await G.wahl(el); if (w === 'tipp') T.nimm(); else if (w === 'pruef') { if (v.every((x, i) => x === s.loesung[i])) break; fehler++; await zuFrueh(G, el); } else if (!fest.has(Number(w))) v[Number(w)] = !v[Number(w)]; mal(); }
  T.aus(); return { fehler, tipps: T.n };
}
const mussHtml = (s, teile, platz) => '<div class="vs-muss">' + teile.map((i) => '<div><small>Das muss sein</small><b>' + s.muss[i] + '</b></div>').join('') + '<div class="wunsch"><small>Nur ein Wunsch</small><b>' + s.wuensche[platz] + '</b></div></div>';
async function planAuf(G, s, D, platz) {
  let an = -1, fehler = 0; const weg = new Set();
  const el = G.seite('<div class="vs">' + kopf('Findet den einen Plan, der für alle geht', 'Nur du siehst die Pläne. Alle haben etwas, das sein muss, und einen Wunsch. Fragt nach dem Grund.') + mussHtml(s, teileFuer(D, 2, platz), platz) + '<div class="vs-plaene">' + s.plaene.map((o, i) => '<button type="button" data-w="' + i + '"><span>' + AKT[o.akt][0] + '</span><b>' + AKT[o.akt][1] + '</b><small>' + TAG[o.tag] + ' · bis ' + o.ende + ' Uhr · ' + o.preis + '\u00a0€' + '</small></button>').join('') + '</div>' + FUSS + '</div>', 'rollt');
  const mal = () => { s.plaene.forEach((_, i) => { const b = el.querySelector('[data-w="' + i + '"]'); b.classList.toggle('an', an === i); b.classList.toggle('weg', weg.has(i)); }); el.querySelector('[data-w="pruef"]').disabled = an < 0; };
  const T = tippKnopf(G, el, () => { s.geht.map((g, i) => i).filter((i) => !s.geht[i] && !weg.has(i)).slice(0, 3).forEach((i) => weg.add(i)); if (weg.has(an)) an = -1; }); mal();
  for (;;) { const w = await G.wahl(el); if (w === 'tipp') T.nimm(); else if (w === 'pruef') { if (an === s.loesung) break; fehler++; an = -1; mal(); await zuFrueh(G, el); } else if (!weg.has(Number(w))) an = Number(w); mal(); }
  T.aus(); return { fehler, tipps: T.n };
}
async function zahlenAuf(G, s) {
  let c = '', fehler = 0, fest = 0;
  const el = G.seite('<div class="vs">' + kopf('Sechs Ziffern öffnen das letzte Schloss', 'Zu jeder Form gehören zwei Ziffern. Die anderen finden sie heraus.') + '<div class="vs-sechs"></div><div class="vs-tasten breit">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((t) => '<button type="button" data-w="z' + t + '">' + t + '</button>').join('') + '<button type="button" data-w="weg" aria-label="Löschen">⌫</button></div>' + FUSS + '</div>', 'rollt');
  const mal = () => { el.querySelector('.vs-sechs').innerHTML = s.ord.map((f, i) => '<div><span>' + S_FORM[f][0] + '</span><i>' + (c[i * 2] || '') + '</i><i>' + (c[i * 2 + 1] || '') + '</i></div>').join(''); el.querySelector('[data-w="pruef"]').disabled = c.length < 6; };
  const T = tippKnopf(G, el, (n) => { fest = n; c = s.loesung.slice(0, fest); }); mal();
  for (;;) { const w = await G.wahl(el); if (w === 'tipp') T.nimm(); else if (w === 'weg') c = c.slice(0, Math.max(fest, c.length - 1)); else if (w === 'pruef') { if (c === s.loesung) break; fehler++; c = s.loesung.slice(0, fest); mal(); await zuFrueh(G, el); } else if (c.length < 6) c += w[1]; mal(); }
  T.aus(); return { fehler, tipps: T.n };
}

// ---------- Die Personen mit den Hinweisen ----------
async function helfen(G, D, k, platz) {
  const s = D.S[k], T = teileFuer(D, k, platz), an = 'Platz ' + (s.wer + 1);
  const TEXT = [['Beschreib dein Zeichen', 'Nur mit Worten, ohne zu zeigen. Frag nach, ob es angekommen ist.'], ['Du kennst nicht alle Regeln', 'Lies deine Regel vor. Klärt zusammen, welche Regel zuerst kommt.'], ['Ein Plan für alle', 'Sag, was für dich sein muss und warum. Trenn es von deinem Wunsch.'], ['Finde deine zwei Ziffern', 'Merk sie dir in der richtigen Reihenfolge. Lass dich nicht ablenken.']][k];
  let innen = '';
  if (k === 0) innen = '<div class="vs-meine">' + T.map((i) => '<div><small>Zeichen ' + (i + 1) + '</small>' + zeichenBild(s.stuecke[i].z) + '</div>').join('') + '</div>';
  if (k === 1) innen = '<div class="vs-regeln">' + T.map((i) => '<div>' + s.stuecke[i].zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>').join('') + '</div>';
  if (k === 2) innen = mussHtml(s, T, platz);
  if (k === 3) innen = '<div class="vs-stroeme">' + T.map((i) => { const q = s.stuecke[i]; return '<div data-strom="' + i + '"><span>' + S_FORM[q.form][0] + ' ' + S_FORM[q.form][1] + '</span><b class="vs-ziffer"></b><p>' + ZAEHLT[q.f] + '</p></div>'; }).join('') + '</div>';
  const el = G.seite('<div class="vs hilft">' + kopf(TEXT[0], TEXT[1]) + innen + '<div class="vs-fuss"><span>Am Schloss: <b>' + an + '</b></span><button type="button" class="tr-btn haupt" data-w="zahl">🔓 Zahl eingeben</button></div></div>', 'rollt'); let aus = () => {};
  if (k === 3) {
    const takt = [1.5, 1.2, 0.95][D.st - 1], st = T.map((i) => ({ q: s.stuecke[i], b: el.querySelector('[data-strom="' + i + '"] .vs-ziffer'), t: takt * i * 0.37, i: -2 })); let stoer = 3;
    aus = G.je((dt) => {
      for (const x of st) { x.t += dt; if (x.t < takt) continue; x.t = 0; x.i++; if (x.i >= x.q.folge.length) x.i = -2; const f = x.q.folge[x.i]; x.b.textContent = f ? f[0] : ''; x.b.style.background = f ? FARBEN[f[1]][1] : 'transparent'; x.b.dataset.f = f ? FARBEN[f[1]][0] : '–'; x.b.classList.remove('neu'); void x.b.offsetWidth; x.b.classList.add('neu'); }
      if ((stoer -= dt) < 0) { stoer = [6, 4, 2.8][D.st - 1]; const d = document.createElement('div'); d.className = 'vs-stoer'; d.textContent = STOER[Math.floor(Math.random() * STOER.length)]; el.appendChild(d); setTimeout(() => d.remove(), 2200); }
    });
  }
  for (;;) {
    await G.wahl(el.querySelector('.vs-fuss')); const d = document.createElement('div'); d.className = 'vs-ueber'; el.appendChild(d);
    const c = await ziffern(G, 2, 'Welche Zahl zeigt ' + an + '?', (x) => x === s.schluessel, 'Das ist nicht die Zahl. Fragt noch einmal nach.', d); d.remove(); if (c) break;
  }
  aus();
}
