// Lernen – eigenständige Lern-App (Auftrag 5.12.2026): Kompass (sozial-emotionales Lernen, 16 Themen in 5 Bereichen) und
// Fächer (Prüfungs-Trainings Deutsch, Mathe, Français, Module 1–9). Die Kurse selbst sind die aus Annexe Junglinster
// (src/lycee/kurs, Kurs-Fenster mit Mini-Spielen, Kapitel-Check und Blatt). Man darf frei wählen und vorarbeiten.
// Speicher: lernen.stand.v1 (eigener Schlüssel). Aus Annexe Junglinster (lycee.stand) wird nur gelesen: Geschafftes zählt mit,
// ein dort angefangener Kurs geht hier weiter. Test-Schnittstelle: window.LERNEN.
import { createKurs, KURSSPIELE } from '../lycee/kurs/index.js';
import { KOMPASS, KOMPASS_HEFTE, KOMPASS_BEREICHE, kpCode } from '../lycee/kurs/kompass-daten.js';
import { PRUEFUNGEN, PT_FAECHER, ptCode } from '../lycee/kurs/pruefung-daten.js';
import { STATIONEN as FR1_STATIONEN } from '../lycee/kurs/fr1-daten.js';

const SCHLUESSEL = 'lernen.stand.v1';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Darum geht es: ein Satz je Thema (Themen-Seite), einfach und sachlich
const HEFT_TEXT = {
  '00': 'Du lernst die Klasse kennen, ihr findet gemeinsame Regeln, und du weißt, wer dir an der Schule hilft.',
  '01': 'Du findest heraus, wer du bist, was du brauchst, was du kannst und was dir wichtig ist.',
  '02': 'Du lernst Gefühle zu erkennen, im Körper zu spüren und gut mit ihnen umzugehen – auch bei anderen.',
  '03': 'Du erkennst, was dich stresst, was dabei im Körper passiert, und machst einen Plan für Prüfungen.',
  '04': 'Du merkst, wie Gedanken deine Gefühle und dein Handeln steuern, und lernst, Gedanken zu prüfen.',
  '05': 'Du spürst deine Grenzen, übst Nein zu sagen und lernst, die Grenzen der anderen zu achten.',
  '06': 'Du verstehst deine Wut, stoppst rechtzeitig, löst Streit und machst Dinge wieder gut.',
  '07': 'Du bist sicher im Netz unterwegs: Fakes erkennen, fair schreiben, deine Daten schützen.',
  '08': 'Du lernst, was dir Kraft gibt: Schlaf, Bewegung, Essen, Pausen und weniger Handy.',
  '09': 'Du erfährst, was eine gute Freundschaft ausmacht, wie man Freunde findet und Streit klärt.',
  '10': 'Du erkennst Mobbing, weißt, wie du dir Hilfe holst, und wie du anderen sicher helfen kannst.',
  '11': 'Du lernst deine Stärken kennen, wirst mutiger, gehst freundlicher mit Fehlern um und schaust kritisch auf Bilder im Netz.',
  '12': 'Du lernst, Ablenkungen zu stoppen, eins nach dem anderen zu machen und dranzubleiben.',
  '13': 'Du erkennst Vorurteile, versetzt dich in andere hinein und redest respektvoll, auch bei Streit.',
  '14': 'Du lernst, Risiken einzuschätzen: Mutproben, Rauchen, Vapen, Alkohol, Gaming und Glücksspiel.',
  '15': 'Du findest heraus, was du gut kannst, setzt dir Ziele und entdeckst Berufe, die zu dir passen.',
};
const HEFT_SY = { '00': '👋', '01': '🪞', '02': '🎭', '03': '🌡️', '04': '💭', '05': '✋', '06': '🌋', '07': '📱', '08': '🔋', '09': '🤝', '10': '🛡️', '11': '⭐', '12': '🎯', '13': '🌍', '14': '🚦', '15': '🧭' };
const BEREICH_FARBE = { ich: ['#a99cff', '#6f63e0'], steuern: ['#5fd6b8', '#14a585'], andere: ['#ffc15a', '#f08c1a'], miteinander: ['#ff8fb0', '#e0507a'], entscheiden: ['#7cc8ff', '#2f7fbf'] };
const FACH_FARBE = { de: ['#ffb35c', '#e0731a'], ma: ['#5ec8ff', '#2a7fd6'], fr: ['#7fd4b0', '#1f9e74'] };

// ---------- Speicher ----------
function lies() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') d = {};
  d.name = d.name || ''; d.merke = d.merke || {}; d.merke.km = d.merke.km || { frei: [], aktiv: null };
  d.merke.km.spiele = d.merke.km.spiele || {}; d.merke.km.gesehen = d.merke.km.gesehen || {}; d.merke.km.fertig = d.merke.km.fertig || {};
  d.zuletzt = d.zuletzt || null; d.tage = d.tage || [];
  return d;
}
const D = lies();
const sichern = () => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(D)); return true; } catch (e) { return false; } };
function annexeSpiele() {
  try {
    const p = +(localStorage.getItem('lycee.platz') || 1) || 1;
    const s = JSON.parse(localStorage.getItem(p === 1 ? 'lycee.stand' : 'lycee.stand.' + p) || 'null');
    return (s && s.merke && s.merke.km && s.merke.km.spiele) || {};
  } catch (e) { return {}; }
}

// ---------- Fortschritt eines Kurses: { a: 0–1, f: geschafft, et, etn } ----------
function bewerte(code, st) {
  const kp = KOMPASS[code];
  if (kp) {
    if (!st) return { a: 0, f: false };
    const n = kp.teile.length, g = kp.teile.filter((t) => st.teile && st.teile[t.id]).length;
    return { a: Math.min(1, (g + (st.profil ? 1 : 0)) / (n + 1)), f: !!st.profil };
  }
  const fr1 = code === 'TEST-FR1', P = PRUEFUNGEN[code];
  if (!fr1 && !P) return { a: 0, f: false };
  const ets = fr1 ? FR1_STATIONEN : P.etappen;
  const max = ets.reduce((s, e) => s + e.punkte, 0), ziel = fr1 ? 45 : P.ziel || Math.round(max * 0.75);
  if (!st) return { a: 0, f: false, et: 0, etn: ets.length };
  const schwelle = (e) => Math.ceil(e.punkte * 0.75 * 2) / 2;
  const w = (e) => (st.weg || {})[e.id];
  const geschafft = ets.filter((e) => w(e) && w(e).tn > 0 && w(e).bp >= schwelle(e)).length;
  const halb = ets.filter((e) => w(e) && !(w(e).tn > 0 && w(e).bp >= schwelle(e)) && (w(e).l || w(e).u)).length;
  const bestanden = (st.proben || []).some((p) => p.s >= ziel);
  return { a: Math.min(1, (geschafft + halb * 0.3 + (bestanden ? 1 : 0)) / (ets.length + 1)), f: bestanden, et: geschafft, etn: ets.length };
}
let ANNEXE = annexeSpiele();
function stand(code) {
  const e = bewerte(code, D.merke.km.spiele[code]), a = ANNEXE[code] ? bewerte(code, ANNEXE[code]) : null;
  if (a && (a.f && !e.f || a.a > e.a)) return { ...a, annexe: true };
  return e;
}

// ---------- Klang (kurz, leise) und Vorlesen ----------
let ac = null;
function ton(n) {
  try {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); }
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime, toene = { klick: [[900, 0, 0.04]], pling: [[784, 0, 0.12], [1175, 0.1, 0.18]], falsch: [[330, 0, 0.18]], summen: [[523, 0, 0.3], [784, 0.12, 0.4]], melodie2: [[659, 0, 0.12], [880, 0.1, 0.12], [1319, 0.2, 0.3]] }[n];
    if (!toene) return;
    for (const [f, ab, d] of toene) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + ab); g.gain.linearRampToValueAtTime(0.12, t + ab + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + ab + d);
      o.connect(g); g.connect(ac.destination); o.start(t + ab); o.stop(t + ab + d + 0.05);
    }
  } catch (e) { /* ohne Ton */ }
}
let stimme = null;
function vorlesen(t) {
  try {
    const ss = window.speechSynthesis; if (!ss || !t) return;
    ss.cancel();
    const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'de-DE'; u.rate = 0.97;
    if (!stimme) stimme = (ss.getVoices() || []).find((v) => /^de(-|_|$)/i.test(v.lang)) || null;
    if (stimme) u.voice = stimme;
    ss.speak(u);
  } catch (e) { /* ohne Stimme */ }
}

// ---------- Kurs-Fenster (Ebene wie in Annexe Junglinster) ----------
const ebene = document.createElement('div'); ebene.className = 'ly-ebene'; ebene.hidden = true; document.body.appendChild(ebene);
const ui = {
  ebeneAuf(art, html) { ebene.hidden = false; ebene.dataset.art = art; ebene.innerHTML = '<div class="ly-karte ly-k-' + art + '">' + html + '</div>'; document.body.classList.add('im-kurs'); return ebene.firstChild; },
  ebeneZu() { ebene.hidden = true; ebene.innerHTML = ''; ebene.dataset.art = ''; document.body.classList.remove('im-kurs'); try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* egal */ } },
  vorlesen,
};
const kurs = createKurs({ ui, ton, vib: (n) => { try { if (navigator.vibrate) navigator.vibrate(n || 12); } catch (e) { /* egal */ } }, zustand: () => D, sichern, api: {} });
let laeuft = false;
async function starten(code) {
  if (laeuft || !KURSSPIELE[code]) return null;
  laeuft = true;
  if (!D.merke.km.spiele[code] && ANNEXE[code]) { D.merke.km.spiele[code] = JSON.parse(JSON.stringify(ANNEXE[code])); }
  D.zuletzt = code;
  const heute = new Date().toISOString().slice(0, 10); if (!D.tage.includes(heute)) D.tage.push(heute);
  sichern();
  let erg = 'zu';
  try { erg = await kurs.starten(code, { fertig: (e) => { D.merke.km.fertig[code] = e; sichern(); } }) || 'zu'; }
  finally { laeuft = false; sichern(); zeigen(); }
  return erg;
}

// ---------- Oberfläche ----------
const wurzel = document.getElementById('app');
let ansicht = { tab: 'kompass', heft: null };
try { const t = localStorage.getItem('lernen.tab'); if (t === 'faecher' || t === 'kompass') ansicht.tab = t; } catch (e) { /* egal */ }
const balken = (a, farbe) => '<span class="lb"><i style="width:' + Math.round(a * 100) + '%;background:' + farbe + '"></i></span>';
const heftStand = (h) => { const kap = KOMPASS_HEFTE.find((x) => x[0] === h)[2]; const s = kap.map((_, i) => stand(kpCode(h, i + 1))); return { n: s.filter((x) => x.f).length, von: kap.length, a: s.reduce((x, y) => x + (y.f ? 1 : y.a), 0) / kap.length }; };
const titelVon = (code) => { const k = KURSSPIELE[code]; return k ? k.titel : code; };

function kopf() {
  const tage = D.tage.length;
  return '<header class="kopf"><div class="marke"><span>🧭</span><div><b>Lernen</b><small>Kompass und Fächer</small></div></div>' +
    '<div class="wer">' + (D.name ? '<b>' + esc(D.name) + '</b>' : '') + (tage ? '<small>' + tage + (tage === 1 ? ' Lerntag' : ' Lerntage') + '</small>' : '') + '<button class="rund" data-a="uebersicht" aria-label="Mein Fortschritt">📋</button><button class="rund" data-a="name" aria-label="Name ändern">✎</button></div></header>' +
    '<nav class="reiter"><button data-a="tab" data-t="kompass" class="' + (ansicht.tab === 'kompass' ? 'an' : '') + '">🧭 Kompass</button><button data-a="tab" data-t="faecher" class="' + (ansicht.tab === 'faecher' ? 'an' : '') + '">📚 Fächer</button></nav>';
}
// Vorschlag für den nächsten Schritt (weniger Entscheiden, wenn man unsicher ist): Lernpfad aus tools/kompass/AUFBAU.md
const LERNPFAD = ['02', '01', '04', '03', '06', '08', '12', '05', '00', '09', '10', '11', '13', '07', '14', '15'];
function vorschlag() {
  for (const h of LERNPFAD) { const H = KOMPASS_HEFTE.find((x) => x[0] === h); if (!H) continue;
    for (let i = 0; i < H[2].length; i++) { const c = kpCode(h, i + 1); if (KOMPASS[c] && !stand(c).f) return c; } }
  return null;
}
function weiterKarte(nurKompass) {
  let c = D.zuletzt, vor = false;
  if (!c || !KURSSPIELE[c] || stand(c).f || (nurKompass && !KOMPASS[c])) { if (!nurKompass) return ''; c = vorschlag(); vor = true; }
  if (!c || !KURSSPIELE[c]) return '';
  const s = stand(c), k = KURSSPIELE[c];
  return '<button class="weiter" data-a="start" data-c="' + esc(c) + '"><span class="sy">▶</span><div><small>' + (vor ? 'Vorschlag für dich' : 'Weiter, wo du warst') + '</small><b>' + esc(k.titel) + '</b><em>' + esc(k.kicker) + '</em>' + balken(s.f ? 1 : s.a, '#fff') + '</div></button>';
}
function kompassHtml() {
  if (ansicht.heft) return heftHtml(ansicht.heft);
  const alle = KOMPASS_HEFTE.map(([h]) => h), fertig = alle.filter((h) => heftStand(h).n === 4).length;
  return '<p class="intro">Kompass hilft dir, dich und andere besser zu verstehen. Jedes Thema hat 4 Kapitel. Ein Kapitel dauert etwa 15 Minuten. Du kannst nach jedem Teil aufhören – dein Stand bleibt. Guter Start: <b>Gefühle</b>.</p>' +
    weiterKarte(true) +
    KOMPASS_BEREICHE.map((B) => { const f = BEREICH_FARBE[B.id];
      return '<section class="bereich" style="--a1:' + f[0] + ';--a2:' + f[1] + '"><h2>' + B.sy + ' ' + esc(B.name) + '</h2><p>' + esc(B.text) + '</p><div class="raster">' +
        B.hefte.map((h) => { const H = KOMPASS_HEFTE.find((x) => x[0] === h), s = heftStand(h), da = H[2].some((_, i) => KOMPASS[kpCode(h, i + 1)]);
          return '<button class="thema' + (da ? '' : ' bald') + '" data-a="heft" data-h="' + h + '"' + (da ? '' : ' disabled') + '><span class="sy">' + (HEFT_SY[h] || '🧭') + '</span><b>' + esc(H[1]) + '</b><small>' + (da ? s.n + ' von 4 Kapiteln' : 'kommt bald') + '</small>' + balken(s.a, f[1]) + '</button>'; }).join('') +
        '</div></section>'; }).join('') +
    '<p class="leise">' + fertig + ' von ' + alle.length + ' Themen ganz geschafft.</p>';
}
function heftHtml(h) {
  const H = KOMPASS_HEFTE.find((x) => x[0] === h), B = KOMPASS_BEREICHE.find((b) => b.hefte.includes(h)) || KOMPASS_BEREICHE[0], f = BEREICH_FARBE[B.id];
  return '<section class="heft" style="--a1:' + f[0] + ';--a2:' + f[1] + '"><button class="zurueck" data-a="heft" data-h="">← Alle Themen</button>' +
    '<div class="heft-kopf"><span class="sy">' + (HEFT_SY[h] || '🧭') + '</span><div><small>Kompass #' + h + ' · ' + esc(B.name) + '</small><h2>' + esc(H[1]) + '</h2></div></div>' +
    (HEFT_TEXT[h] ? '<p class="heft-text">' + esc(HEFT_TEXT[h]) + ' Am besten der Reihe nach.</p>' : '') +
    '<ol class="kapitel">' + H[2].map((titel, i) => { const c = kpCode(h, i + 1), d = KOMPASS[c], s = stand(c);
      if (!d) return '<li class="bald"><span class="nr">' + (i + 1) + '</span><div><b>' + esc(titel) + '</b><small>kommt bald</small></div></li>';
      return '<li><button data-a="start" data-c="' + c + '"><span class="nr' + (s.f ? ' f' : '') + '">' + (s.f ? '✓' : i + 1) + '</span><div><b>' + esc(d.titel) + '</b><small>' + esc(d.frage) + '</small>' +
        (s.f ? '<em class="gut">geschafft' + (s.annexe ? ' (in Annexe Junglinster)' : '') + ' · nochmal spielen</em>' : s.a > 0 ? '<em>angefangen · weiter</em>' + balken(s.a, f[1]) : '<em>' + esc(KURSSPIELE[c] ? KURSSPIELE[c].dauer.split(' · ')[0] : '') + '</em>') + '</div><span class="los">▶</span></button></li>'; }).join('') + '</ol></section>';
}
function faecherHtml() {
  return '<p class="intro">Hier trainierst du für die Tests in Deutsch, Mathe und Français. Jedes Modul hat Etappen: erst <b>Lernen</b>, dann <b>Üben</b>, dann <b>wie im Test</b>. Am Ende kommt der Probe-Test. Du darfst jedes Modul öffnen – auch zum Vorarbeiten.</p>' +
    weiterKarte() +
    PT_FAECHER.map(([f, name, themen]) => { const F = FACH_FARBE[f];
      return '<section class="bereich" style="--a1:' + F[0] + ';--a2:' + F[1] + '"><h2>' + esc(name) + '</h2><div class="raster module">' +
        themen.map((th, i) => { const c = ptCode(f, i + 1), da = !!KURSSPIELE[c], s = da ? stand(c) : { a: 0, f: false };
          return '<button class="modul' + (s.f ? ' fertig' : '') + '" data-a="start" data-c="' + c + '"' + (da ? '' : ' disabled') + '><span class="nr">' + (s.f ? '✓' : 'Modul ' + (i + 1)) + '</span><b>' + esc(th) + '</b><small>' +
            (!da ? 'kommt bald' : s.f ? 'Probe-Test bestanden' + (s.annexe ? ' (Annexe)' : '') : s.etn ? (s.et || 0) + ' von ' + s.etn + ' Etappen' : 'noch nicht begonnen') + '</small>' + balken(s.f ? 1 : s.a, F[1]) + '</button>'; }).join('') +
        '</div></section>'; }).join('');
}
function zeigen() {
  ANNEXE = annexeSpiele();
  wurzel.innerHTML = kopf() + '<main class="inhalt">' + (ansicht.tab === 'faecher' ? faecherHtml() : kompassHtml()) + '</main>' +
    '<footer class="fuss">Wenn dich etwas belastet: Rede mit deiner Klassenlehrerin, deinem Klassenlehrer oder dem SePAS. Kinder- und Jugendtelefon <b>116 111</b> (anonym, kostenlos).</footer>';
}
// Mein Fortschritt: alles Geschaffte auf einen Blick (zum Zeigen für die Lehrperson). Nichts verlässt das Gerät.
function uebersicht() {
  const datum = (s) => { try { return new Date(s).toLocaleDateString('de-LU'); } catch (e) { return ''; } };
  const kp = KOMPASS_HEFTE.flatMap(([h, name, kap]) => kap.map((t, i) => { const c = kpCode(h, i + 1), s = KOMPASS[c] ? stand(c) : null, e = D.merke.km.fertig[c];
    return s && (s.f || s.a > 0) ? '<tr><td>#' + h + ' ' + esc(name) + '</td><td>' + esc(t) + '</td><td>' + (s.f ? '✓ fertig' + (e ? ' · ' + datum(e.datum) + (e.min ? ' · ' + e.min + ' Min.' : '') + (e.skillVon ? ' · ⭐ ' + e.skillJa + '/' + e.skillVon : '') : s.annexe ? ' (Annexe)' : '') : 'angefangen') + '</td></tr>' : ''; })).join('');
  const pt = PT_FAECHER.flatMap(([f, name, themen]) => themen.map((th, i) => { const c = ptCode(f, i + 1), s = KURSSPIELE[c] ? stand(c) : null;
    return s && (s.f || s.a > 0) ? '<tr><td>' + esc(name) + ' ' + (i + 1) + '</td><td>' + esc(th) + '</td><td>' + (s.f ? '✓ Probe-Test bestanden' : (s.et || 0) + ' von ' + s.etn + ' Etappen') + '</td></tr>' : ''; })).join('');
  const k = ui.ebeneAuf('name', '<div class="namekarte breit"><span class="sy">📋</span><h2>Mein Fortschritt' + (D.name ? ' · ' + esc(D.name) : '') + '</h2><p>' + D.tage.length + (D.tage.length === 1 ? ' Lerntag' : ' Lerntage') + '. Zeig diese Seite deiner Lehrperson.</p>' +
    '<h3>🧭 Kompass</h3>' + (kp ? '<table class="tab">' + kp + '</table>' : '<p class="leise">Noch kein Kapitel begonnen.</p>') +
    '<h3>📚 Fächer</h3>' + (pt ? '<table class="tab">' + pt + '</table>' : '<p class="leise">Noch kein Modul begonnen.</p>') +
    '<div class="knoepfe"><button data-n="ok" class="haupt">Schließen</button></div></div>');
  k.querySelector('[data-n="ok"]').onclick = () => ui.ebeneZu();
}
function nameFragen(erstesMal) {
  const k = ui.ebeneAuf('name', '<div class="namekarte"><span class="sy">🧭</span><h2>' + (erstesMal ? 'Willkommen!' : 'Dein Name') + '</h2><p>Wie heißt du? Nur der Vorname. Er steht auf deinen Blättern und bleibt auf diesem Gerät.</p>' +
    '<input type="text" maxlength="24" autocomplete="off" value="' + esc(D.name) + '" aria-label="Vorname"><div class="knoepfe"><button data-n="ok" class="haupt">Los geht’s</button>' + (erstesMal ? '<button data-n="ohne">Ohne Namen</button>' : '') + '</div></div>');
  const inp = k.querySelector('input'); setTimeout(() => inp.focus(), 50);
  const fertig = (mit) => { if (mit) D.name = inp.value.trim().slice(0, 24); D.namegefragt = true; sichern(); ui.ebeneZu(); zeigen(); };
  k.querySelector('[data-n="ok"]').onclick = () => fertig(true);
  const ohne = k.querySelector('[data-n="ohne"]'); if (ohne) ohne.onclick = () => fertig(false);
  inp.onkeydown = (e) => { if (e.key === 'Enter') fertig(true); };
}
wurzel.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === 'tab') { ansicht = { tab: b.dataset.t, heft: null }; try { localStorage.setItem('lernen.tab', ansicht.tab); } catch (x) { /* egal */ } ton('klick'); zeigen(); window.scrollTo(0, 0); }
  else if (a === 'heft') { ansicht.heft = b.dataset.h || null; ton('klick'); zeigen(); window.scrollTo(0, 0); }
  else if (a === 'start') { ton('klick'); starten(b.dataset.c); }
  else if (a === 'name') nameFragen(false);
  else if (a === 'uebersicht') uebersicht();
});
zeigen();
if (!D.namegefragt && !/[?&]test\b/.test(location.search)) nameFragen(true);

window.LERNEN = { D, stand, starten, zeigen, offen: () => laeuft, kurs, bewerte, codes: () => Object.keys(KURSSPIELE) };
