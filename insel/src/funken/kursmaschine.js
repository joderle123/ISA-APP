// Funkenreich: die echte Kurs-Maschine hinter kurse.js – Kompass-Vertiefungen und Prüfungs-Trainings aus Annexe Junglinster
// (src/lycee/kurs, unverändert) im eigenen Vollbild-Fenster. Das große Kurs-Paket (funken-kurse.js, mit den französischen
// Hörtexten) wird erst beim ersten Öffnen geladen; danach hält es der Service Worker.
//
// Ein Thema im Lernbuch besteht aus 1–3 Kapiteln. Es ist gelernt, wenn jedes Kapitel ganz durch ist (alle Teile,
// Kapitel-Check, Blatt). Ein Fach-Modul ist geschafft, wenn der Probe-Test des Prüfungs-Trainings bestanden ist.
// Eigener Speicher (neuer Schlüssel): funken.kurse.v1. Aus Annexe Junglinster (lycee.stand) wird nur gelesen:
// was dort schon geschafft ist, zählt hier mit, und ein angefangener Kurs geht hier weiter.
//
//   const m = createKursmaschine({ ton, name, lohn, beimAuf, beimZu }); kurse.anbieter(m)
//   await m.starten(id)  id = Thema (gefuehle), Modul (mathe1) oder Kurs-Code (KP02-1) → 'fertig' | 'teil' | 'pause' | 'zu' | 'fehler'
//   m.istFertig(id) · m.fortschritt(id) (0–1) · m.kapitel(id) → [{ code, titel, kicker, a, f, annexe }] · m.offen()

const SCHLUESSEL = 'funken.kurse.v1';
export const PAKET_DATEI = 'funken-kurse.js';

// Thema → Kapitel. KP… = Kompass-Hefte #00–#08; FK-… = eigene Kapitel des Funkenreichs im selben Format (kurse-eigene.js)
export const THEMA_KURSE = {
  gefuehle: ['KP02-1', 'KP02-2'],
  ich: ['KP01-1', 'KP01-2'],
  gedanken: ['KP04-1', 'KP04-2', 'KP04-3'],
  wut: ['KP06-1', 'KP06-2'],
  stress: ['KP03-1', 'KP03-2', 'KP03-3'],
  grenzen: ['KP05-1', 'KP05-2'],
  empathie: ['KP02-4', 'KP05-4'],
  reden: ['KP02-3', 'KP00-3'],
  selbstwert: ['KP01-3', 'KP04-4'],
  akku: ['KP08-1', 'KP08-2', 'KP08-3'],
  mut: ['KP03-4', 'FK-MUT1'],
  vielfalt: ['KP00-1', 'KP00-2'],
  freundschaft: ['KP00-4', 'KP07-3'],
  streit: ['KP06-3', 'KP06-4'],
  mobbing: ['FK-MOB1', 'FK-MOB2'],
  netz: ['KP07-1', 'KP07-2', 'KP07-4'],
  gruppendruck: ['KP05-3'],
  zivilcourage: ['FK-MOB3'],
  zukunft: ['KP01-4', 'KP08-4'],
};
// Titel ohne das große Paket (Lernbuch, Lehrkräfte)
const HEFTE = {
  '00': ['Neu hier', 'Wer ist hier?', 'Wie wollen wir sein?', 'Wer hilft mir?', 'Wir als Klasse'],
  '01': ['Ich', 'Wer bin ich?', 'Was brauche ich?', 'Was kann ich?', 'Was ist mir wichtig?'],
  '02': ['Gefühle', 'Was fühle ich?', 'Wo spüre ich es?', 'Was mache ich damit?', 'Wie geht es den anderen?'],
  '03': ['Druck', 'Was stresst mich?', 'Was passiert bei Stress?', 'Plan statt Panik', 'Prüfung? Ich bin bereit'],
  '04': ['Gedanken', 'Was denke ich?', 'Gedanke, Gefühl, Handlung', 'Gedanken prüfen', 'Mein innerer Trainer'],
  '05': ['Grenzen', 'Meine Grenzen spüren', 'Nein sagen', 'Gruppendruck', 'Grenzen der anderen'],
  '06': ['Ärger', 'Wut verstehen', 'Stopp, bevor es knallt', 'Streit lösen', 'Wieder gut machen'],
  '07': ['Netz', 'Ich im Netz', 'Echt oder fake?', 'Miteinander im Netz', 'Sicher unterwegs'],
  '08': ['Akku', 'Schlaf', 'Bewegen und essen', 'Pausen und Handy', 'Kraft tanken'],
};
export const EIGENE_TITEL = { 'FK-MOB1': 'Was ist Mobbing?', 'FK-MOB2': 'Wenn es mich trifft', 'FK-MOB3': 'Hinschauen und handeln', 'FK-MUT1': 'Mut im Alltag' };
const MODUL_THEMEN = {
  de: ['Ich und die anderen', 'Stadt, Sport, Ideen', 'Andere Länder', 'Kaufen und Geld', 'Luxemburg entdecken', 'Arbeit und Beruf', 'Medien und Werbung', 'Konsum und Umwelt', 'Arbeitswelt'],
  ma: ['Zahlen, Rechnen, Größen', 'Dezimalzahlen, Geometrie', 'Fläche, Statistik', 'Brüche, Prozente', 'Negative Zahlen, Dreisatz', 'Vorzeichen, Terme', 'Gleichungen, Volumen', 'Potenzen, Brüche', 'Polynome, Pythagoras'],
  fr: ['Moi et mon école', 'Moi et les autres', 'Bien-être, vacances', 'Médias et stars', 'Hier et aujourd’hui', 'Nature et avenir', 'Voyages, émotions', 'Famille et santé', 'La vie culturelle'],
};
const FACH_KURZ = { deutsch: 'de', mathe: 'ma', francais: 'fr' };
const FACH_NAME = { de: 'Deutsch', ma: 'Mathe', fr: 'Français' };

// Modul-Id des Funkenreichs (mathe3) → Code des Prüfungs-Trainings (TEST-MA3)
export function modulKurs(id) {
  const m = /^(deutsch|mathe|francais)([1-9])$/.exec(id || '');
  return m ? 'TEST-' + FACH_KURZ[m[1]].toUpperCase() + m[2] : null;
}
export function kursTitel(code) {
  let m = /^KP(\d\d)-([1-4])$/.exec(code || '');
  if (m && HEFTE[m[1]]) return HEFTE[m[1]][+m[2]];
  if (EIGENE_TITEL[code]) return EIGENE_TITEL[code];
  m = /^TEST-(DE|MA|FR)([1-9])$/.exec(code || '');
  if (m) { const f = m[1].toLowerCase(); return FACH_NAME[f] + ' · Modul ' + m[2] + ': ' + MODUL_THEMEN[f][+m[2] - 1]; }
  return code || '';
}
export function kursKicker(code) {
  const m = /^KP(\d\d)-([1-4])$/.exec(code || '');
  if (m) return 'Kompass #' + m[1] + ' ' + HEFTE[m[1]][0] + ' · Kapitel ' + m[2];
  if (/^FK-MOB/.test(code)) return 'Funkenreich · Mobbing';
  if (/^FK-/.test(code)) return 'Funkenreich';
  if (/^TEST-/.test(code)) return 'Prüfungs-Training';
  return '';
}
// alle Kurs-Codes eines Eintrags (Thema, Modul oder Code)
export function kurseVon(id) {
  if (THEMA_KURSE[id]) return THEMA_KURSE[id].slice();
  const t = modulKurs(id); if (t) return [t];
  return /^(KP\d\d-[1-4]|FK-[A-Z]+\d|TEST-(DE|MA|FR)[1-9])$/.test(id || '') ? [id] : [];
}

function lies() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') d = {};
  d.merke = d.merke || {}; d.merke.km = d.merke.km || { frei: [], aktiv: null };
  d.merke.km.spiele = d.merke.km.spiele || {}; d.merke.km.gesehen = d.merke.km.gesehen || {};
  d.fk = d.fk || {}; d.log = d.log || {};
  return d;
}
// Stände aus Annexe Junglinster (nur lesen; aktiver Speicherplatz)
function annexeSpiele() {
  try {
    const p = +(localStorage.getItem('lycee.platz') || 1) || 1;
    const roh = localStorage.getItem(p === 1 ? 'lycee.stand' : 'lycee.stand.' + p); if (!roh) return {};
    const s = JSON.parse(roh); return (s && s.merke && s.merke.km && s.merke.km.spiele) || {};
  } catch (e) { return {}; }
}

export function createKursmaschine({ ton = null, name = () => '', lohn = () => {}, beimAuf = () => {}, beimZu = () => {}, paketUrl = PAKET_DATEI } = {}) {
  const D = lies();
  // in Annexe Junglinster ganz durchgespielte Kapitel zählen sofort, auch ohne Paket (Prüfungs-Trainings brauchen das Paket)
  { const an = annexeSpiele(); for (const c in an) if (/^(KP\d\d-[1-4]|FK-)/.test(c) && an[c] && an[c].profil && !(D.fk[c] && D.fk[c].f)) D.fk[c] = { a: 1, f: true, q: 'annexe' }; }
  let paket = null, ladend = null, kurs = null, ebene = null, offen = false, stimme = null;
  const sichern = () => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(D)); return true; } catch (e) { return false; } };
  const klang = { klick: 'klick', falsch: 'falsch', pling: 'richtig', summen: 'ruhe' };

  // Paket nachladen (eigene Datei neben funken.html)
  function laden() {
    if (paket) return Promise.resolve(paket);
    if (window.FUNKEN_KURSPAKET) { paket = window.FUNKEN_KURSPAKET; abgleich(); return Promise.resolve(paket); }
    if (ladend) return ladend;
    ladend = new Promise((ok, nein) => {
      const s = document.createElement('script'); s.src = paketUrl; s.async = true;
      s.onload = () => { if (window.FUNKEN_KURSPAKET) { paket = window.FUNKEN_KURSPAKET; abgleich(); ok(paket); } else { ladend = null; nein(new Error('Kurs-Paket leer')); } };
      s.onerror = () => { ladend = null; s.remove(); nein(new Error('Kurs-Paket nicht geladen')); };
      document.head.appendChild(s);
    });
    return ladend;
  }
  // jeden Kurs neu bewerten (eigener und Annexe-Stand; das Bessere zählt, Geschafftes bleibt geschafft)
  function eintragen(c, eigen, an) {
    const alt = D.fk[c] || {};
    const best = an && (an.f && !eigen.f || an.a > eigen.a) ? { ...an, q: 'annexe' } : eigen;
    D.fk[c] = { a: Math.round(Math.max(best.a, alt.f ? 1 : alt.a || 0) * 1000) / 1000, f: !!best.f || !!alt.f, q: best.q || (alt.f && !best.f ? alt.q : undefined), et: best.et, etn: best.etn };
  }
  function abgleich() {
    if (!paket) return;
    const an = annexeSpiele();
    for (const c of new Set([...Object.keys(D.merke.km.spiele), ...Object.keys(an)])) {
      if (paket.hat(c)) eintragen(c, paket.bewerte(c, D.merke.km.spiele[c]), an[c] ? paket.bewerte(c, an[c]) : null);
    }
    sichern();
  }

  // Fenster: dieselbe Ebene wie in Annexe Junglinster (.ly-ebene[data-art="kurs"]); im Vollbild im Vollbild-Element
  function ebeneHolen() {
    const wohin = document.fullscreenElement || document.webkitFullscreenElement || document.body;
    if (!ebene) {
      ebene = document.createElement('div'); ebene.className = 'ly-ebene fk-kursebene'; ebene.hidden = true;
      ebene.setAttribute('role', 'dialog'); ebene.setAttribute('aria-modal', 'true');
      // Tasten bleiben im Fenster (die Spiel-Steuerung hört auf window)
      ['keydown', 'keyup', 'keypress'].forEach((t) => ebene.addEventListener(t, (e) => e.stopPropagation()));
      ['pointerdown', 'touchstart', 'wheel'].forEach((t) => ebene.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    }
    if (ebene.parentNode !== wohin) wohin.appendChild(ebene);
    return ebene;
  }
  function vorlesen(t) {
    try {
      const ss = window.speechSynthesis; if (!ss || !t) return;
      ss.cancel();
      const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'de-DE'; u.rate = 0.98;
      if (!stimme) stimme = (ss.getVoices() || []).find((v) => /^de(-|_|$)/i.test(v.lang)) || null;
      if (stimme) u.voice = stimme;
      ss.speak(u);
    } catch (e) { /* ohne Stimme weiter */ }
  }
  const ui = {
    ebeneAuf(art, html) { const e = ebeneHolen(); e.hidden = false; e.dataset.art = art; e.innerHTML = '<div class="ly-karte ly-k-' + art + '">' + html + '</div>'; return e.firstChild; },
    ebeneZu() { if (!ebene) return; ebene.hidden = true; ebene.innerHTML = ''; ebene.dataset.art = ''; try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* egal */ } },
    vorlesen,
  };
  const zustand = () => { D.name = name() || ''; return D; };
  function kursHolen() {
    if (!kurs) kurs = paket.createKurs({
      ui, zustand, sichern,
      ton: (n) => { if (ton && klang[n]) ton.play(klang[n]); },
      vib: (n) => { try { if (navigator.vibrate) navigator.vibrate(n || 12); } catch (e) { /* egal */ } },
      api: { jetons: (n, w) => lohn(n, w) },
    });
    return kurs;
  }

  const eintrag = (c) => D.fk[c] || null;
  const naechsterKurs = (id) => { const l = kurseVon(id); return l.length ? l.find((c) => !(eintrag(c) && eintrag(c).f)) || l[0] : null; };
  const istFertig = (id) => { const l = kurseVon(id); return !!l.length && l.every((c) => eintrag(c) && eintrag(c).f); };
  const fortschritt = (id) => { const l = kurseVon(id); return l.length ? l.reduce((s, c) => s + (eintrag(c) ? (eintrag(c).f ? 1 : eintrag(c).a) : 0), 0) / l.length : 0; };
  const kapitel = (id) => kurseVon(id).map((c) => { const e = eintrag(c) || {};
    return { code: c, titel: kursTitel(c), kicker: kursKicker(c), a: e.f ? 1 : e.a || 0, f: !!e.f, annexe: e.q === 'annexe', et: e.et, etn: e.etn }; });

  async function starten(id, { code: genau = null } = {}) {
    if (offen) return 'zu';
    const code = genau || naechsterKurs(id); if (!code) return 'zu';
    const vorher = istFertig(id), vorherKurs = !!(eintrag(code) && eintrag(code).f);
    offen = true; beimAuf(code);
    let erg = 'zu';
    try {
      await laden();
      if (!paket.hat(code)) throw new Error('Kurs fehlt: ' + code);
      // angefangener Stand aus Annexe Junglinster: hier weiterspielen statt von vorn
      if (!D.merke.km.spiele[code]) { const an = annexeSpiele()[code]; if (an) { D.merke.km.spiele[code] = JSON.parse(JSON.stringify(an)); sichern(); } }
      erg = await kursHolen().starten(code, { fertig: (e) => { D.log[code] = { datum: e.datum, min: e.min, ja: e.skillJa, von: e.skillVon }; sichern(); } }) || 'zu';
    } catch (e) {
      ui.ebeneZu();
      if (!(e && /Kurs-Paket/.test(e.message))) { offen = false; beimZu(code, 'fehler'); throw e; }
      erg = 'fehler';
    }
    offen = false;
    if (paket && paket.hat(code)) { eintragen(code, paket.bewerte(code, D.merke.km.spiele[code]), null); sichern(); }
    const r = erg === 'fehler' ? 'fehler' : !vorher && istFertig(id) ? 'fertig' : !vorherKurs && eintrag(code) && eintrag(code).f ? 'teil' : erg === 'pause' ? 'pause' : 'zu';
    beimZu(code, r);
    return r;
  }

  // geschaffte Etappen in allen Prüfungs-Trainings zusammen (bestandener Probe-Test zählt alle Etappen des Moduls)
  const etappen = () => Object.keys(D.fk).filter((c) => /^TEST-/.test(c)).reduce((s, c) => s + (D.fk[c].f ? D.fk[c].etn || D.fk[c].et || 0 : D.fk[c].et || 0), 0);

  return { starten, istFertig, fortschritt, kapitel, etappen, laden, abgleich, naechsterKurs, offen: () => offen, titel: kursTitel, kicker: kursKicker, kurseVon, get _daten() { return D; } };
}
