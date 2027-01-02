// Lycée-Simulator – Oberfläche: Auftrag oben links, Raumname, Hinweis „E – reden“, Gespräche mit Auswahl, Stärken-Abzeichen,
// Bingo-Karte, Journal (Tab), Titelbild mit Figur und Name, Kapitel-Ende, Freiwurf-Spiel. Alles im DOM über der 3D-Ansicht.
// Bedienung: Maus/Tastatur (E, Enter, Leertaste = weiter; 1–3 = Antwort) und Finger (Joystick links, Knopf rechts).
import { TE_NR, stufeKurz, stufeName, testCode } from './stufen.js';
import { BAER_SVG } from './anhaenger.js';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

import { symbol } from './symbole.js';
import { kartenSvg } from './karte.js';
import { nachtkarten } from './nacht.js';
import { SPORTBILD } from './sportbilder.js';
export function createUI({ root, input, speech }) {
  const hud = el('div', 'ly-hud'); root.appendChild(hud);
  // Kino-Balken im Gespräch (oben/unten, schmal) – mehr Film, weniger Menü
  hud.appendChild(el('div', 'ly-kino ly-kino-o')); hud.appendChild(el('div', 'ly-kino ly-kino-u'));
  // Blende zwischen zwei Szenen: kurz schwarz, Zeitkarte („Dienstag · 10:24 · Kunst“), dann wieder auf
  const blende = el('div', 'ly-blende'); blende.innerHTML = '<div class="ly-blende-t"></div>'; root.appendChild(blende);
  const auftrag = el('div', 'ly-auftrag', ''); hud.appendChild(auftrag);
  const raum = el('div', 'ly-raum'); hud.appendChild(raum);
  const uhr = el('button', 'ly-uhr hud-interactive'); uhr.type = 'button'; uhr.title = 'Tageszeit wechseln'; uhr.setAttribute('aria-label', 'Tageszeit wechseln'); hud.appendChild(uhr); uhr.onclick = () => { if (ebene.hidden && !dialogOffen) ui.onUhr && ui.onUhr(); };
  const hinweis = el('button', 'ly-hinweis'); hinweis.type = 'button'; hinweis.hidden = true; hud.appendChild(hinweis);
  const toastBox = el('div', 'ly-toasts'); hud.appendChild(toastBox);
  const bingo = el('div', 'ly-bingo hud-interactive'); bingo.hidden = true; hud.appendChild(bingo);
// Leiste oben rechts: fünf Knöpfe, was man selten braucht, liegt unter „Mehr“
  const kn = (k, sy, titel, name, text, zusatz = '') => '<button type="button" data-k="' + k + '" title="' + titel + '" aria-label="' + name + '"' + (k === 'vollbild' ? ' hidden' : '') + '>' + symbol(sy) + (text ? '<b>' + text + '</b>' : '') + zusatz + '</button>';
  const knoepfe = el('div', 'ly-knoepfe',
    kn('mission', 'lernen', 'Lernen: Prüfungs-Training, Kompass, Codes', 'Lernen') + kn('sport', 'sport', 'Spiele: jedes Spiel von überall starten', 'Spiele') +
    kn('fahrt', 'fahrt', 'Fahren: R = Skateboard, T = Trottinette', 'Fahren') + kn('raus', 'pause', 'Kurz raus (P)', 'Kurz raus') +
    kn('mehr', 'mehr', 'Mehr', 'Mehr', '', '<i class="ly-badge" hidden></i>') +
    '<div class="ly-mehr">' + kn('garderobe', 'kleidung', 'Garderobe (G)', 'Garderobe', 'Garderobe', '<i class="ly-badge" hidden></i>') + kn('journal', 'jahr', 'Mein Jahr (Tab)', 'Mein Jahr', 'Mein Jahr') +
    kn('hof', 'hof', 'Unser Hof: mit Jetons ausbauen', 'Unser Hof', 'Unser Hof') +
    kn('foto', 'foto', 'Fotomodus (C)', 'Fotomodus', 'Fotomodus') + kn('vollbild', 'voll', 'Vollbild', 'Vollbild', 'Vollbild') + '</div>');
  const mehrKn = knoepfe.querySelector('[data-k="mehr"]'); mehrKn.setAttribute('aria-expanded', 'false');
  const mehr = (an) => { knoepfe.classList.toggle('offen', an); mehrKn.setAttribute('aria-expanded', String(an)); };
  mehrKn.onclick = () => mehr(!knoepfe.classList.contains('offen'));
  document.addEventListener('pointerdown', (e) => { if (knoepfe.classList.contains('offen') && !(e.target.closest && e.target.closest('[data-k="mehr"], .ly-mehr'))) mehr(false); }, true);
  knoepfe.querySelector('.ly-mehr').addEventListener('click', () => mehr(false));
  hud.appendChild(knoepfe);
  const mutEl = el('div', 'ly-mut'); mutEl.hidden = true; hud.appendChild(mutEl);   // Anspannung während einer Mutprobe
  const anzEl = el('div', 'ly-anz'); anzEl.hidden = true; hud.appendChild(anzEl);
  const pultEl = el('div', 'ly-pult'); pultEl.hidden = true; hud.appendChild(pultEl);   // Steuerpult: welches Gefühl sitzt am Steuer (0–10)
  const handyKarte = el('div', 'ly-handykarte'); handyKarte.hidden = true; root.appendChild(handyKarte);   // Handy, das jemand hinhält (echtes Foto aus der Welt)   // Dauer-Anzeige einer Woche (Anspannung, Akku, Mut)
  const skateEl = el('div', 'ly-skate'); skateEl.hidden = true; hud.appendChild(skateEl);   // Skate-Session: Zeit, Punkte, Trick
  const skateKn = el('div', 'ly-skate-knoepfe hud-interactive'); skateKn.hidden = true; hud.appendChild(skateKn);
  const dialog = el('div', 'ly-dialog hud-interactive'); dialog.hidden = true; root.appendChild(dialog);
  const ebene = el('div', 'ly-ebene hud-interactive'); ebene.hidden = true; root.appendChild(ebene);
  // Touch: Joystick-Bild und Aktionsknopf
  const stick = el('div', 'ly-stick', '<span></span>'); hud.appendChild(stick);
  const akt = el('button', 'ly-akt', 'E'); akt.type = 'button'; akt.setAttribute('aria-label', 'Reden / weiter'); hud.appendChild(akt);
  const sprKn = el('button', 'ly-spr hud-interactive', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6.5 11.5L12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'); sprKn.type = 'button'; sprKn.setAttribute('aria-label', 'Springen'); hud.appendChild(sprKn);
  sprKn.addEventListener('pointerdown', (e) => { e.preventDefault(); input.press('jump'); }); for (const t of ['pointerup', 'pointerleave', 'pointercancel']) sprKn.addEventListener(t, () => input.release('jump'));
  const emoKn = el('button', 'ly-emo hud-interactive', symbol('gruss')); emoKn.type = 'button'; emoKn.title = 'Emotes (X)'; emoKn.setAttribute('aria-label', 'Emotes'); hud.appendChild(emoKn);
  emoKn.onclick = () => { if (ebene.hidden && !dialogOffen) ui.onEmote && ui.onEmote(); };
  let dialogOffen = false, weiterFn = null, wahlFn = null, wahlReihe = [];
  const ui = { dialogOffen: () => dialogOffen || !ebene.hidden, onJournal: null, onAktion: null, onRaus: null };

  // ---------- Auftrag, Raum, Uhr, Hinweis, Toasts ----------
  let letztesZiel = '', auftragSeit = 0;
  ui.blende = (text) => new Promise((ok) => { blende.querySelector('.ly-blende-t').textContent = text || ''; blende.classList.add('an'); setTimeout(ok, 280); });
  // Kapitel-Vorspann (Kino): Balken oben und unten, Kapitelnummer, Titel, ein Satz – die Kamera fährt dazu über die Schule.
  // Läuft ~5,5 s, E / Enter / Leertaste / Klick überspringt. HUD ist solange aus.
  ui.vorspann = ({ nr, titel, zeile, ort }) => new Promise((ok) => {
    const v = el('div', 'ly-vorspann hud-interactive', '<i class="ly-vs-balken o"></i><i class="ly-vs-balken u"></i><div class="ly-vs-text"><span>' + (ort ? esc(ort) + ' · ' : '') + 'Kapitel ' + esc(nr) + '</span><b>' + esc(titel) + '</b><em>' + esc(zeile || '') + '</em></div><small>E · weiter</small>');
    root.appendChild(v); root.classList.add('ly-kino');
    requestAnimationFrame(() => v.classList.add('an'));
    let aus = false;
    const fertig = () => { if (aus) return; aus = true; document.removeEventListener('keydown', taste, true); v.classList.remove('an'); v.classList.add('weg'); root.classList.remove('ly-kino'); setTimeout(() => v.remove(), 600); ok(); };
    const taste = (e) => { if (['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); fertig(); } };
    document.addEventListener('keydown', taste, true); v.onclick = fertig;
    setTimeout(fertig, 5600);
  });
  // Dauer-Anzeige über eine ganze Woche (Kapitel): bleibt sichtbar, auch im Gespräch. a = { art: 'anspannung'|'akku'|'mut', wert } | null
  let anzAlt = null;
  ui.anzeige = (a) => {
    if (!a) { anzEl.hidden = true; anzAlt = null; return; }
    const ART = { anspannung: ['Anspannung', (w) => (w < 30 ? '#3fa66b' : w < 70 ? '#e9a23b' : '#d6452f')], akku: ['Akku', (w) => (w > 60 ? '#3fa66b' : w > 25 ? '#e9a23b' : '#d6452f')], mut: ['Mut', () => '#4f88c8'] };
    const [titel, farbe] = ART[a.art] || ART.anspannung;
    const w = Math.max(0, Math.min(100, Math.round(a.wert)));
    if (anzEl.hidden || anzEl.dataset.art !== a.art) { anzEl.innerHTML = '<small>' + esc(titel) + '</small><div class="ly-anz-rohr"><i></i></div><b></b><em></em>'; anzEl.dataset.art = a.art; }
    anzEl.hidden = false;
    const i = anzEl.querySelector('i'), b = anzEl.querySelector('b'), em = anzEl.querySelector('em');
    i.style.height = w + '%'; i.style.background = farbe(w); b.textContent = w + (a.art === 'akku' ? ' %' : '');
    anzEl.setAttribute('aria-label', titel + ': ' + w);
    if (anzAlt && anzAlt.art === a.art && w !== anzAlt.w) { em.textContent = (w > anzAlt.w ? '+' : '−') + Math.abs(w - anzAlt.w); anzEl.classList.remove('puls'); void anzEl.offsetWidth; anzEl.classList.add('puls'); }
    anzAlt = { art: a.art, w };
  };
  // Steuerpult (Baustein 3): p = { g: 'Scham', w: 0–10 } | null. Grün bis 3, Gelb 4–6, Rot ab 7 (dann sind ruhige Antworten zu).
  let pultAlt = null;
  // Anspannung ohne Zahl (Rot-Modus): Ein roter Rand pulsiert wie ein Herzschlag, auf Rot wackelt der Text leicht und die
  // ruhigen Antworten verschwimmen. Gelb: leiser oranger Rand. Grün: nichts. (pultEl bleibt für alte Teile, wird nicht mehr gezeigt.)
  const rotRand = el('div', 'ly-rotrand'); rotRand.setAttribute('aria-hidden', 'true'); document.body.appendChild(rotRand);
  ui.pult = (p) => {
    pultEl.hidden = true;
    if (!p) { rotRand.className = 'ly-rotrand'; document.body.classList.remove('ly-puls-gelb', 'ly-puls-rot'); pultAlt = null; return; }
    const w = Math.max(0, Math.min(10, Math.round(p.w))), zone = w >= 7 ? 'rot' : w >= 4 ? 'gelb' : 'gruen';
    rotRand.className = 'ly-rotrand an ' + zone; rotRand.style.setProperty('--st', (w / 10).toFixed(2));
    document.body.classList.toggle('ly-puls-gelb', zone === 'gelb'); document.body.classList.toggle('ly-puls-rot', zone === 'rot');
    if (pultAlt != null && w > pultAlt) { rotRand.classList.remove('hoch'); void rotRand.offsetWidth; rotRand.classList.add('hoch'); }
    pultAlt = w;
  };
  ui.pultZone = () => (document.body.classList.contains('ly-puls-rot') ? 'rot' : document.body.classList.contains('ly-puls-gelb') ? 'gelb' : 'gruen');
  // Kurz atmen, mitten in der Szene: Halten = einatmen (mind. 1,5 s), loslassen = lang ausatmen (mind. 2,5 s). n Atemzüge.
  ui.atemKurz = (n = 2) => new Promise((ok) => {
    const k = el('div', 'ly-atemkurz hud-interactive'); document.body.appendChild(k);
    k.innerHTML = '<button type="button" class="ly-ak-kreis"><b>Halten</b></button><p>Halten = einatmen. Loslassen = lang ausatmen.</p><div class="ly-ak-n"></div>';
    const kreis = k.querySelector('.ly-ak-kreis'), lbl = kreis.querySelector('b'), nEl = k.querySelector('.ly-ak-n');
    let gut = 0, ein = 0, aus = 0, fertig = false, tm = 0;
    const zeig = () => { nEl.textContent = '●'.repeat(gut) + '○'.repeat(Math.max(0, n - gut)); };
    const ende = () => { if (fertig) return; fertig = true; clearTimeout(tm); document.removeEventListener('keydown', ab, true); document.removeEventListener('keyup', auf, true); k.classList.add('weg'); setTimeout(() => k.remove(), 300); ok(); };
    let gezaehlt = true;   // ein Atemzug zählt genau einmal – auch wenn der Zeitgeber auf langsamen Geräten spät dran ist
    const zaehlen = () => { if (gezaehlt) return; gezaehlt = true; clearTimeout(tm); kreis.classList.remove('aus'); gut++; zeig(); if (gut >= n) ende(); else lbl.textContent = 'Und wieder halten'; };
    const runter = () => {
      if (fertig || ein) return; const j = performance.now();
      if (aus && j - aus < 2500) { lbl.textContent = 'Länger ausatmen …'; return; }
      if (aus) zaehlen(); if (fertig) return;
      ein = j; aus = 0; clearTimeout(tm); kreis.classList.add('ein'); lbl.textContent = 'Einatmen …';
    };
    const hoch = () => {
      if (fertig || !ein) return; const d = performance.now() - ein; ein = 0; kreis.classList.remove('ein');
      if (d < 1500) { lbl.textContent = 'Länger halten'; return; }
      aus = performance.now(); gezaehlt = false; lbl.textContent = 'Ausatmen … lang'; kreis.classList.add('aus');
      tm = setTimeout(zaehlen, 2500);
    };
    kreis.addEventListener('pointerdown', (e) => { e.preventDefault(); runter(); }); kreis.addEventListener('pointerup', hoch); kreis.addEventListener('pointerleave', hoch);
    const ab = (e) => { if (['Space', 'KeyE', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) runter(); } };
    const auf = (e) => { if (['Space', 'KeyE', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); hoch(); } };
    document.addEventListener('keydown', ab, true); document.addEventListener('keyup', auf, true);
    zeig();
  });
  // Handy, das jemand hinhält (Baustein 4): echtes Foto aus der Spielwelt, Text, Umfrage mit Stimmen, die live steigen.
  // h = { wer, bild (dataURL), text, umfrage: { a, b, pa (Prozent a), stimmen, live } } | null
  let handyUhr = 0;
  // Zähler anhalten (z. B. wenn jemand „Löscht das.“ schreibt und andere mitziehen): Zahl bleibt, ● live verschwindet
  ui.zaehlerStopp = () => { clearInterval(handyUhr); const em = handyKarte.querySelector('.ly-hk-zaehler em'); if (em) em.remove(); };
  ui.handyBild = (h) => {
    clearInterval(handyUhr);
    if (!h) { handyKarte.hidden = true; handyKarte.innerHTML = ''; return; }
    const u = h.umfrage, zl = h.zaehler;
    // h.chat: [{ wer, t, pin }] – Nachrichten statt Foto · h.zaehler: { start, wort, live } – Reaktionen, die mitlaufen
    const chat = Array.isArray(h.chat) && h.chat.length ? '<div class="ly-hk-chat">' + h.chat.map((c) => '<p' + (c.pin ? ' class="pin"' : c.ich ? ' class="ich"' : '') + '>' + (c.wer ? '<b>' + esc(c.wer) + '</b>' : '') + esc(c.t || '') + '</p>').join('') + '</div>' : '';
    handyKarte.innerHTML = '<div class="ly-hk-kopf"><b>' + esc(h.wer || '') + '</b><span>' + esc(h.wann || 'gerade eben') + '</span></div>' + chat +
      ((chat || (h.text && !h.fotoErwartet)) && !h.bild ? '' : h.bild ? (h.streifen || h.kreis || h.gruen ? '<span class="ly-hk-bildrahmen"><img alt="' + esc(h.alt || 'Foto') + '" src="' + h.bild + '">' + (h.streifen ? '<i class="ly-hk-streifen"></i>' : '') +
        (h.kreis ? '<i class="ly-hk-kreis" style="left:' + (+h.kreis.x || 50) + '%;top:' + (+h.kreis.y || 45) + '%;--r:' + (+h.kreis.r || 18) + '%"></i>' : '') + (h.gruen ? '<i class="ly-hk-gruen"></i>' : '') + '</span>' : '<img alt="' + esc(h.alt || 'Foto') + '" src="' + h.bild + '">') : '<div class="ly-hk-leer">📷</div>') +
      (h.text ? '<div class="ly-hk-text">' + esc(h.text) + '</div>' : '') +
      (zl ? '<div class="ly-hk-zaehler">' + (zl.live ? '<em>● live</em> ' : '') + '<b>' + (+zl.start || 0) + '</b> ' + esc(zl.wort || 'Reaktionen') + '</div>' : '') +
      (u ? '<div class="ly-hk-umfrage"><div class="ly-hk-bar a"><i></i><span>' + esc(u.a) + ' <b></b></span></div><div class="ly-hk-bar b"><i></i><span>' + esc(u.b) + ' <b></b></span></div><small>' + (u.live ? '<em>● live</em> ' : '') + '<span class="n"></span> Stimmen</small></div>' : '');
    handyKarte.hidden = false;
    if (zl && zl.live) { let z = +zl.start || 0; const b = handyKarte.querySelector('.ly-hk-zaehler b'); handyUhr = setInterval(() => { z += 1 + Math.floor(Math.random() * 3); if (b) b.textContent = z; }, 900); }
    if (!u) return;
    let n = u.stimmen || 20, pa = u.pa || 50;
    const zeig = () => { const qa = Math.round(pa), qb = 100 - qa;
      handyKarte.querySelector('.a i').style.width = qa + '%'; handyKarte.querySelector('.a b').textContent = u.inStimmen ? Math.round(n * qa / 100) : qa + ' %';
      handyKarte.querySelector('.b i').style.width = qb + '%'; handyKarte.querySelector('.b b').textContent = u.inStimmen ? n - Math.round(n * qa / 100) : qb + ' %';
      handyKarte.querySelector('.n').textContent = n; };
    zeig();
    if (u.live) handyUhr = setInterval(() => { n += 1 + (Math.random() < 0.4 ? 1 : 0); pa = Math.max(5, Math.min(95, pa + (Math.random() - 0.35) * 1.6)); zeig(); }, 1400);
  };
  // Freier Moment (Baustein 1): Uhr und Fäden oben in der Mitte. f = { titel, rest, faeden: [{ label, besucht, vorbei }] } | null
  const freiEl = el('div', 'ly-frei'); freiEl.hidden = true; hud.appendChild(freiEl);
  ui.freiUhr = (f) => {
    if (!f) { freiEl.hidden = true; return; }
    const r = Math.max(0, Math.ceil(f.rest)), mm = Math.floor(r / 60), ss = String(r % 60).padStart(2, '0');
    freiEl.hidden = false; freiEl.classList.toggle('knapp', r <= 30);
    freiEl.innerHTML = '<div class="ly-frei-kopf"><b>' + esc(f.titel) + '</b><span>' + mm + ':' + ss + '</span></div><ul>' +
      f.faeden.map((x) => '<li class="' + (x.besucht ? 'ja' : x.vorbei ? 'weg' : '') + '">' + (x.besucht ? '✓ ' : x.vorbei ? '– ' : '• ') + esc(x.label) + '</li>').join('') + '</ul>';
  };
  // Hinschauen (Baustein 2): unten eine Leiste, die 3D-Welt bleibt sichtbar. Man hat nur wenige Blicke (def.blicke) – man sieht nicht alles.
  // def = { titel, text, blicke, personen: [{ wer, name, signale: [{ wo: 'Gesicht'|'Hände'|'Haltung'|'Umgebung', t, key }] }] }
  // cb.fokus(wer): Kamera auf die Person. Rückgabe { gesehen: [keys], texte: [{ wer, t }], uebrig }
  ui.blickSzene = (def, cb = {}) => new Promise((ok) => {
    const k = el('div', 'ly-blick hud-interactive'); root.appendChild(k); root.classList.add('ly-im-blick');
    let blicke = def.blicke || 3, aktiv = null; const gesehen = [], texte = [], offen = {};
    const fertig = () => { k.remove(); root.classList.remove('ly-im-blick'); document.removeEventListener('keydown', taste, true); ok({ gesehen, texte, uebrig: blicke }); };
    const taste = (e) => { if (e.code === 'Enter' && blicke <= 0) { e.preventDefault(); fertig(); } };
    document.addEventListener('keydown', taste, true);
    const zeichne = () => {
      const p = aktiv && def.personen.find((x) => x.wer === aktiv);
      k.innerHTML = '<div class="ly-bl-kopf"><span>👁 Hinschauen' + (def.titel ? ' · ' + esc(def.titel) : '') + '</span><b class="ly-bl-rest">' + '●'.repeat(blicke) + '○'.repeat(Math.max(0, (def.blicke || 3) - blicke)) + ' <small>' + blicke + (blicke === 1 ? ' Blick' : ' Blicke') + ' übrig</small></b></div>' +
        (def.text ? '<p class="ly-bl-text">' + esc(def.text) + '</p>' : '') +
        '<div class="ly-bl-leute">' + def.personen.map((x) => '<button type="button" class="ly-btn' + (x.wer === aktiv ? ' an' : '') + '" data-p="' + esc(x.wer) + '">' + esc(x.name) + '</button>').join('') + '</div>' +
        (p ? '<div class="ly-bl-wo">' + p.signale.map((sg, i) => { const id = p.wer + ':' + i, auf = offen[id];
          return auf ? '<div class="ly-bl-sig"><small>' + esc(sg.wo) + '</small>' + esc(sg.t) + '</div>' : '<button type="button" class="ly-btn" data-s="' + i + '"' + (blicke <= 0 ? ' disabled' : '') + '>Schau auf: ' + esc(sg.wo) + '</button>'; }).join('') + '</div>' :
          '<p class="ly-bl-tipp">Wähl eine Person. Die Kamera geht nah heran.</p>') +
        '<div class="ly-bl-fuss"><button type="button" class="ly-btn ly-primaer" data-a="fertig"' + (gesehen.length + texte.length ? '' : ' disabled') + '>' + (blicke > 0 ? 'Genug gesehen' : 'Weiter') + '</button></div>';
      k.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { aktiv = b.dataset.p; if (cb.fokus) cb.fokus(aktiv); zeichne(); }; });
      k.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => {
        if (blicke <= 0) return; const sg = p.signale[+b.dataset.s]; offen[p.wer + ':' + b.dataset.s] = true; blicke--;
        texte.push({ wer: p.wer, t: sg.t }); if (sg.key) gesehen.push(sg.key);
        if (cb.vorlesen) cb.vorlesen(sg.t); zeichne(); }; });
      k.querySelector('[data-a="fertig"]').onclick = () => { if (gesehen.length + texte.length) fertig(); };
    };
    zeichne();
  });
  // Tank-Blick (Gesamtkonzept K2, Werkzeug „Sechs Tanks“): nach dem Hinschauen sechs Anzeigen. Welcher Tank ist bei dieser Person leer?
  // Man tippt EINEN (oder „keiner“). Es gibt kein Richtig/Falsch auf dem Schirm – was man vermutet, öffnet danach passende oder unpassende Wege.
  // def = { wer, name, leer } → Promise<'koerper'|…|'keiner'>
  const TANK_LISTE = [['koerper', 'Körper', '🍎', 'Schlaf, Essen, Bewegung'], ['sicherheit', 'Sicherheit', '🛡️', 'wissen, was passiert'], ['dazu', 'Dazugehören', '🤝', 'Leute, bei denen man richtig ist'],
    ['ernst', 'Ernst genommen', '👂', 'jemand hört wirklich zu'], ['selbst', 'Selbst entscheiden', '🧭', 'über sich bestimmen'], ['spass', 'Spaß und Neues', '🎉', 'lachen, ausprobieren']];
  ui.TANK_LISTE = TANK_LISTE;
  ui.tankBlick = (def) => new Promise((ok) => {
    const k = el('div', 'ly-blick ly-tankblick hud-interactive'); root.appendChild(k); root.classList.add('ly-im-blick');
    let tipp = null;
    const fertig = () => { k.remove(); root.classList.remove('ly-im-blick'); document.removeEventListener('keydown', taste, true); ok(tipp); };
    const waehle = (id) => { if (tipp) return; tipp = id; zeichne(); };
    const taste = (e) => {
      const m = /^Digit([1-7])$/.exec(e.code);
      if (m && !tipp) { e.preventDefault(); e.stopPropagation(); waehle(m[1] === '7' ? 'keiner' : TANK_LISTE[+m[1] - 1][0]); }
      else if ((e.code === 'Enter' || e.code === 'KeyE') && tipp) { e.preventDefault(); e.stopPropagation(); fertig(); }
    };
    document.addEventListener('keydown', taste, true);
    const zeichne = () => {
      const t = tipp && TANK_LISTE.find((x) => x[0] === tipp);
      k.innerHTML = '<div class="ly-bl-kopf"><span>⛽ Tank-Blick · ' + esc(def.name) + '</span><b class="ly-bl-rest"><small>' + (tipp ? 'Deine Vermutung' : 'Welcher Tank ist gerade leer? Tipp einen.') + '</small></b></div>' +
        '<div class="ly-tb-tanks">' + TANK_LISTE.map(([id, n, sy, info]) => '<button type="button" class="ly-tb-tank' + (tipp === id ? ' an' : tipp ? ' aus' : '') + '" data-t="' + id + '"' + (tipp ? ' disabled' : '') + '>' +
          '<i><em></em></i><b>' + sy + '</b><span>' + esc(n) + '</span><small>' + esc(info) + '</small></button>').join('') + '</div>' +
        '<div class="ly-bl-fuss">' + (tipp
          ? '<p class="ly-bl-text ly-tb-satz">' + (t ? esc(def.name) + ': ' + t[2] + ' ' + esc(t[1]) + ' ist leer. Das glaubst du.' : 'Bei ' + esc(def.name) + ' ist gerade keiner leer. Das glaubst du.') + '</p><button type="button" class="ly-btn ly-primaer" data-a="w">Weiter</button>'
          : '<button type="button" class="ly-btn" data-t="keiner">Keiner ist leer</button>') + '</div>';
      k.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => waehle(b.dataset.t); });
      const w = k.querySelector('[data-a="w"]'); if (w) w.onclick = fertig;
    };
    zeichne();
  });
  // Tank-Anzeige: eine Anzeige steigt oder fällt sichtbar (oben rechts). Fake-Tankstelle: schnell rauf, noch schneller runter.
  // def = { wer: 'Ben', tank: 'spass', verlauf: [35, 95, 15], fake } → Promise (wenn die Kurve durch ist)
  ui.tankKurve = (def) => new Promise((ok) => {
    const t = TANK_LISTE.find((x) => x[0] === def.tank) || TANK_LISTE[0], V = def.verlauf || [20, 60];
    const k = el('div', 'ly-tankkurve', '<div class="ly-tk-kopf">⛽ ' + esc(def.wer) + '</div><div class="ly-tk-glas"><i></i><b>' + t[2] + '</b></div><div class="ly-tk-name">' + esc(t[1]) + '</div><div class="ly-tk-pfeil"></div>');
    root.appendChild(k); requestAnimationFrame(() => k.classList.add('an'));
    const f = k.querySelector('i'), pfeil = k.querySelector('.ly-tk-pfeil');
    const setze = (v, ms) => { f.style.transition = 'height ' + ms + 'ms ease-in-out, background ' + ms + 'ms'; f.style.height = Math.max(3, v) + '%'; f.style.background = v < 25 ? '#d6452f' : v < 60 ? '#e9a23b' : '#3fa66b'; };
    setze(V[0], 0);
    let i = 0;
    const weiter = () => {
      i++;
      if (i >= V.length) { setTimeout(() => { k.classList.remove('an'); setTimeout(() => { k.remove(); ok(); }, 380); }, 1100); return; }
      const runter = V[i] < V[i - 1], ms = def.fake ? (runter ? 450 : 900) : 1500;
      pfeil.textContent = runter ? '↓' : '↑'; pfeil.className = 'ly-tk-pfeil ' + (runter ? 'runter' : 'rauf');
      setze(V[i], ms); setTimeout(weiter, ms + 260);
    };
    setTimeout(weiter, 420);
  });
  ui.blendeAus = (ms = 650) => new Promise((ok) => setTimeout(() => { blende.classList.remove('an'); ok(); }, ms));
  // Fotomodus (wie in großen Spielen): HUD weg, Kamera frei um die eigene Figur, Pose, Filter, Unschärfe, Bild speichern
  ui.fotoAn = () => root.classList.contains('ly-foto-an');
  ui.fotoAuf = (cb) => {
    root.classList.add('ly-foto-an');
    const f = el('div', 'ly-foto hud-interactive', '<div class="ly-foto-raster" hidden></div><div class="ly-foto-blitz"></div>' +
      '<p class="ly-foto-tipp">Ziehen = Kamera drehen · Mausrad oder − / + = näher, weiter</p>' +
      '<div class="ly-foto-leiste">' +
      '<div class="ly-foto-reihe"><span>Pose</span><button type="button" data-p="Idle" class="an">🙂 Stehen</button><button type="button" data-p="Wave">👋 Winken</button><button type="button" data-p="Interact">💬 Reden</button><button type="button" data-p="Idle_Neutral">🤔 Schauen</button><button type="button" data-p="Jubeln">🎉 Jubeln</button><button type="button" data-p="Tanzen">🕺 Tanzen</button>' + (cb.extraPosen || []).map((x) => '<button type="button" data-p="' + esc(x.p) + '">' + esc(x.t) + '</button>').join('') + '</div>' +
      '<div class="ly-foto-reihe"><span>Filter</span><button type="button" data-f="" class="an">Normal</button><button type="button" data-f="warm">Warm</button><button type="button" data-f="kalt">Kühl</button><button type="button" data-f="sw">S/W</button><button type="button" data-f="retro">Retro</button></div>' +
      (cb.lichter ? '<div class="ly-foto-reihe"><span>Licht</span>' + cb.lichter.map((x) => '<button type="button" data-l="' + x.k + '" class="' + (cb.licht === x.k ? 'an' : '') + '">' + esc(x.t) + '</button>').join('') + '</div>' : '') +
      '<div class="ly-foto-reihe"><span>Unschärfe</span><input type="range" min="0" max="100" value="35" data-dof aria-label="Unschärfe im Hintergrund"><button type="button" data-z="-1" aria-label="näher">−</button><button type="button" data-z="1" aria-label="weiter weg">+</button><button type="button" data-a="raster">▦ Raster</button></div>' +
      '<div class="ly-foto-reihe ly-foto-ende"><button type="button" data-a="zu">Fertig</button><button type="button" data-a="knips" class="ly-foto-knips">📷 Foto speichern</button></div>' +
      '</div>');
    root.appendChild(f);
    const leiste = f.querySelector('.ly-foto-leiste');
    let zieh = null;
    f.addEventListener('pointerdown', (e) => { if (leiste.contains(e.target)) return; zieh = { x: e.clientX, y: e.clientY }; f.setPointerCapture(e.pointerId); });
    f.addEventListener('pointermove', (e) => { if (!zieh) return; cb.dreh(e.clientX - zieh.x, e.clientY - zieh.y); zieh = { x: e.clientX, y: e.clientY }; });
    f.addEventListener('pointerup', () => { zieh = null; });
    f.addEventListener('wheel', (e) => { e.preventDefault(); cb.zoom(Math.sign(e.deltaY) * 0.35); }, { passive: false });
    const wahl = (sel, b) => { f.querySelectorAll(sel).forEach((x) => x.classList.toggle('an', x === b)); };
    f.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { wahl('[data-p]', b); cb.pose(b.dataset.p); }; });
    f.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { wahl('[data-f]', b); cb.filter(b.dataset.f); }; });
    f.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { wahl('[data-l]', b); cb.setzeLicht(b.dataset.l); }; });
    f.querySelectorAll('[data-z]').forEach((b) => { b.onclick = () => cb.zoom(+b.dataset.z * 0.5); });
    const dof = f.querySelector('[data-dof]'); dof.addEventListener('keydown', (e) => e.stopPropagation()); dof.oninput = () => cb.dof(+dof.value / 100);
    f.querySelector('[data-a="raster"]').onclick = (e) => { const r = f.querySelector('.ly-foto-raster'); r.hidden = !r.hidden; e.currentTarget.classList.toggle('an', !r.hidden); };
    f.querySelector('[data-a="knips"]').onclick = () => { leiste.style.visibility = 'hidden'; requestAnimationFrame(() => { cb.knips(); leiste.style.visibility = ''; const b = f.querySelector('.ly-foto-blitz'); b.classList.remove('an'); void b.offsetWidth; b.classList.add('an'); }); };
    const zu = () => { document.removeEventListener('keydown', taste, true); f.remove(); root.classList.remove('ly-foto-an'); cb.zu(); };
    const taste = (e) => { if (e.code === 'Escape' || e.code === 'KeyC') { e.preventDefault(); e.stopPropagation(); zu(); } else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); f.querySelector('[data-a="knips"]').click(); } };
    document.addEventListener('keydown', taste, true);
    f.querySelector('[data-a="zu"]').onclick = zu;
    return zu;
  };
  ui.auftrag = ({ kapitel, titel, ziel, dist, ort = false } = {}) => {   // ort: Raum-Hinweis (kein Auftrag, kein Haken beim Wechsel)
    if (!titel) { auftrag.hidden = true; return; }
    const erledigt = !ort && letztesZiel && ziel && ziel !== letztesZiel && !auftrag.hidden;
    auftrag.hidden = false; auftrag.classList.remove('ruhe'); auftrag.classList.toggle('ort', !!ort); auftragSeit = performance.now();
    auftrag.innerHTML = '<div class="ly-a-kap">' + esc(kapitel) + ' <button type="button" class="ly-a-vor" aria-label="Ziel vorlesen">' + symbol('ton') + '</button>' + (ui.onKarte ? '<button type="button" class="ly-a-vor ly-a-karte" aria-label="Karte">' + symbol('karte') + '</button>' : '') + '</div><div class="ly-a-titel">' + esc(titel) + '</div>' +
      (erledigt ? '<div class="ly-a-alt" aria-hidden="true"><span class="ly-a-haken">✓</span>' + esc(letztesZiel) + '</div>' : '') +
      '<div class="ly-a-ziel' + (erledigt ? ' neu' : '') + (ort ? ' ort' : '') + '">' + (ort ? '' : '<span class="ly-a-punkt"></span>') + esc(ziel) +
      (dist != null ? ' <span class="ly-a-dist">' + Math.round(dist) + ' m</span>' : '') + '</div>';
    if (erledigt) { const alt = auftrag.querySelector('.ly-a-alt'); setTimeout(() => alt && alt.remove(), ui.wenigBewegung ? 0 : 1500); }
    auftrag.querySelector('.ly-a-vor').onclick = (e) => { e.stopPropagation(); vorlesen(titel + '. ' + ziel); };
    const kk = auftrag.querySelector('.ly-a-karte'); if (kk) kk.onclick = (e) => { e.stopPropagation(); ui.onKarte(); };
    if (ui.autoVorlesen && !ort && ziel && ziel !== letztesZiel) vorlesen(ziel);
    letztesZiel = ziel;
    if (nebenHtml) auftrag.insertAdjacentHTML('beforeend', '<div class="ly-a-neben">' + nebenHtml + '</div>');
  };
  // Nebenauftrag (z. B. Schnitzeljagd): eine Zeile unter dem Hauptauftrag, bleibt beim Wechsel des Auftrags stehen
  let nebenHtml = '';
  ui.neben = (html) => { nebenHtml = html || ''; const alt = auftrag.querySelector('.ly-a-neben'); if (alt) alt.remove(); if (nebenHtml) auftrag.insertAdjacentHTML('beforeend', '<div class="ly-a-neben">' + nebenHtml + '</div>'); };
  ui.dist = (d) => { const s = auftrag.querySelector('.ly-a-dist'); const z = auftrag.querySelector('.ly-a-ziel'); if (!z) return; if (d == null) { if (s) s.remove(); return; } if (s) s.textContent = Math.round(d) + ' m'; else z.insertAdjacentHTML('beforeend', ' <span class="ly-a-dist">' + Math.round(d) + ' m</span>'); };
  // Beim Laufen schrumpft die Ziel-Box auf eine Zeile (Welt vorne), beim Stehenbleiben kommt sie zurück
  ui.auftragPuls = () => { auftrag.classList.remove('puls'); void auftrag.offsetWidth; auftrag.classList.add('puls'); setTimeout(() => auftrag.classList.remove('puls'), 4200); };
  auftrag.addEventListener('click', () => { auftragSeit = performance.now(); auftrag.classList.remove('ruhe'); });   // Namen antippen: Erklärung noch einmal
  ui.auftragRuhe = (an) => { if (auftrag.classList.contains('ort')) an = performance.now() - auftragSeit > 6000; if (auftrag.classList.contains('ruhe') !== !!an) auftrag.classList.toggle('ruhe', !!an); };
  let raumT = 0;
  ui.raum = (name) => { raum.textContent = name; raum.classList.remove('an'); void raum.offsetWidth; raum.classList.add('an'); clearTimeout(raumT); raumT = setTimeout(() => raum.classList.remove('an'), 2600); };
  ui.uhr = (h, tag) => { const hh = Math.floor(h), mm = Math.floor((h - hh) * 60); uhr.textContent = (tag ? tag.slice(0, 2) + ' ' : '') + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
  // Tätigkeitswort für den runden Knopf (Finger): letztes Wort auf „-en“ („Spind öffnen“ → „Öffnen“), sonst das erste
  const verb = (t) => { const w = String(t).replace(/\(.*?\)/g, '').trim().split(/\s+/); const v = [...w].reverse().find((x) => /en$/.test(x)) || w[0] || 'Los'; return v.charAt(0).toUpperCase() + v.slice(1); };
  ui.hinweis = (t) => { if (!t) { hinweis.hidden = true; akt.textContent = ''; akt.classList.remove('ly-akt-wort'); akt.classList.add('ly-akt-leer'); return; } akt.classList.remove('ly-akt-leer'); hinweis.hidden = false; hinweis.innerHTML = '<kbd>E</kbd>' + esc(t); akt.textContent = verb(t); akt.classList.add('ly-akt-wort'); };
  hinweis.addEventListener('click', () => ui.onAktion && ui.onAktion());
  // Handschlag-Knopf (erscheint neben „E“, wenn eine befreundete Person nah ist)
  const hsKn = el('button', 'ly-hs-knopf hud-interactive'); hsKn.type = 'button'; hsKn.hidden = true; hud.appendChild(hsKn);
  hsKn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); ui.onHandschlag && ui.onHandschlag(); });
  ui.hsKnopf = (name) => { if (!name) { hsKn.hidden = true; return; } hsKn.hidden = false; hsKn.innerHTML = '<span>🤝</span><small><kbd>G</kbd> Handschlag</small>'; hsKn.title = 'Handschlag mit ' + name + ' (G)'; };
  // Kleines „✓ gespeichert“ unten rechts (blendet sich selbst aus, liest niemand vor)
  const speicherZeichen = el('div', 'ly-gespeichert', '✓ gespeichert'); speicherZeichen.setAttribute('aria-hidden', 'true'); root.appendChild(speicherZeichen);
  ui.gespeichert = () => { speicherZeichen.classList.remove('an'); void speicherZeichen.offsetWidth; speicherZeichen.classList.add('an'); };
  // Nebenbei-Meldungen (Handy, Aufgaben, Abzeichen …) warten, solange ein Gespräch, eine Szene oder ein Schritt läuft.
  // Erst nach ~4 s Ruhe kommen sie – eine nach der anderen. ui.beschaeftigt setzt spiel.js.
  const leiseQ = []; let leiseFrei = 0, leiseT = null;
  ui.beschaeftigt = () => false;
  // Beginnt ein Gespräch, gehen sichtbare Nebenbei-Meldungen sofort weg (sie stören nicht beim Lesen)
  ui.leiseWeg = () => { toastBox.querySelectorAll('.ly-t-leise:not(.fest)').forEach((x) => { x.classList.add('weg'); setTimeout(() => x.remove(), 600); }); };
  ui.toastLeise = (t, art = '') => {
    leiseQ.push([t, art, performance.now()]);
    if (leiseT) return;
    leiseT = setInterval(() => {
      let b = false; try { b = !!ui.beschaeftigt() || !ebene.hidden || !!root.querySelector('.ly-schritte'); } catch (e) { b = false; }
      const jetzt = performance.now();
      if (b) { leiseFrei = jetzt + 4000; return; }
      if (jetzt < leiseFrei) return;
      let n = leiseQ.shift(); while (n && jetzt - n[2] > 25000) n = leiseQ.shift();   // Veraltetes nicht mehr zeigen (z. B. „Spind 117“ mitten in einer schweren Szene)
      if (n) { ui.toast(n[0], (n[1] ? n[1] + " " : "") + "ly-t-leise"); leiseFrei = jetzt + 2600; }
      if (!leiseQ.length) { clearInterval(leiseT); leiseT = null; }
    }, 400);
  };
  // Konfetti bei Erfolgen (gelbe Meldungen, nicht die leisen) – höchstens alle 3 s, nie bei „weniger Bewegung“
  let konfettiBis = 0;
  const wenigBewegung = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  ui.konfetti = (n = 46) => {
    const jetzt = performance.now(); if (wenigBewegung || jetzt < konfettiBis) return; konfettiBis = jetzt + 3000;
    const box = document.createElement('div'); box.className = 'ly-konfetti'; box.setAttribute('aria-hidden', 'true');
    const F = ['#ff4d6d', '#ffd166', '#69db7c', '#4dabf7', '#b197fc', '#ffa94d'];
    for (let i = 0; i < n; i++) { const k = document.createElement('i'); k.style.left = (Math.random() * 100).toFixed(1) + '%'; k.style.background = F[i % F.length];
      k.style.setProperty('--dx', ((Math.random() - 0.5) * 160).toFixed(0) + 'px'); k.style.setProperty('--rot', ((Math.random() - 0.5) * 1440).toFixed(0) + 'deg');
      k.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's'; k.style.animationDuration = (1.6 + Math.random() * 1.1).toFixed(2) + 's'; if (i % 3 === 0) k.style.borderRadius = '50%'; box.appendChild(k); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 3400);
  };
  ui.toast = (t, art = '') => {
    const x = el('div', 'ly-toast ' + art, t); toastBox.appendChild(x);
    if (/\bly-t-ent\b/.test(art) && !/ly-t-leise/.test(art)) { ui.konfetti(); if (ui.onErfolg) setTimeout(() => { try { ui.onErfolg(); } catch (e) { /* egal */ } }, 350); }
    const ms = Math.min(9000, 2600 + x.textContent.length * 45);   // Länge bestimmt die Zeit; Antippen hält fest
    let tw = setTimeout(() => x.classList.add('weg'), ms), tr = setTimeout(() => x.remove(), ms + 600);
    x.addEventListener('click', () => { clearTimeout(tw); clearTimeout(tr); x.classList.toggle('fest'); if (!x.classList.contains('fest')) { x.classList.add('weg'); setTimeout(() => x.remove(), 600); } });
  };
  // „Mein Jahr“: Rückblick als bunte Karten (wie ein Jahres-Rückblick in Apps) – nur Spielstand, nichts Persönliches
  ui.meinJahr = ({ titel, unter, karten, pass = [], geuebt = [] }) => new Promise((ok) => {
    // „Fürs echte Leben“ in Sätzen: je Bereich, was schon geschafft ist, die ersten vier offen sichtbar
    const punkte = (l) => '<ul>' + l.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>', n = geuebt.reduce((a, g) => a + g.da.length, 0);
    const uebt = geuebt.length ? '<h3 class="ly-jahr-h">' + esc('Das hast du geübt') + ' <span>' + n + ' / ' + geuebt.reduce((a, g) => a + g.von, 0) + '</span></h3><p class="ly-sport-info">' + 'Hier sammelt sich, was du in den Alltagsspielen in allen Runden geschafft hast.' + '</p><div class="jg-gitter">' + geuebt.map((g) => '<div class="' + (g.da.length ? 'da' : '') + '"><div class="jg-kopf"><span aria-hidden="true">' + g.sy + '</span><b>' + esc(g.name) + '</b><em>' + g.da.length + ' / ' + g.von + '</em></div><i><u style="width:' + Math.round(100 * g.da.length / g.von) + '%"></u></i>' + (g.da.length ? punkte(g.da.slice(0, 4)) + (g.da.length > 4 ? '<details><summary>' + esc('{n} weitere'.replace('{n}', g.da.length - 4)) + '</summary>' + punkte(g.da.slice(4)) + '</details>' : '') : g.offen.length ? '' : '<small>' + esc('Noch nichts geübt') + '</small>') + (g.offen.length ? '<small>' + esc('Angefangen:') + ' ' + esc(g.offen[0]) + '</small>' : '') + '</div>').join('') + '</div>' : '';
    const k = ebeneAuf('jahr', '<button type="button" class="ly-zu" data-a="w" aria-label="Schließen">✕</button><div class="ly-t-kicker">' + esc(unter) + '</div><h2>' + esc(titel) + '</h2><div class="ly-jahr">' +
      karten.map((x, i) => '<div class="ly-jahr-k" style="--f:' + esc(x.farbe || '#2f6db0') + ';animation-delay:' + (i * 0.06).toFixed(2) + 's"><span class="ly-jahr-sy">' + x.sy + '</span><small>' + esc(x.titel) + '</small><b>' + esc(x.wert) + '</b>' + (x.text ? '<i>' + esc(x.text) + '</i>' : '') + '</div>').join('') +
      '</div>' + uebt + (pass.length ? '<h3 class="ly-jahr-h">🏅 Abzeichen ' + pass.filter((x) => x.hat).length + ' von ' + pass.length + '</h3><ul class="ly-pass">' + pass.map((x) => '<li class="' + (x.hat ? 'hat' : '') + '"><i>' + x.sy + '</i><b>' + esc(x.t) + '</b><small>' + esc(x.hinweis) + '</small></li>').join('') + '</ul>' : ''));
    beimZu = ok;
    k.querySelector('[data-a="w"]').onclick = () => ebeneZu();
  });
  // Belohnungs-Karte (Garderobe): springt groß auf, Strahlen dahinter, „Gleich anziehen“ oder „Später“ – geht nach 7 s von selbst
  ui.belohnung = ({ sy, name, art = '', knopf = 'Gleich anziehen', onKnopf = null }) => {
    const x = el('div', 'ly-beloh', '<div class="ly-beloh-strahlen"></div><div class="ly-beloh-karte"><small>Neu freigeschaltet' + (art ? ' · ' + esc(art) : '') + '</small><div class="ly-beloh-sy">' + sy + '</div><b>' + esc(name) + '</b>' +
      '<div class="ly-beloh-kn">' + (onKnopf ? '<button type="button" class="ly-beloh-an">' + esc(knopf) + '</button>' : '') + '<button type="button" class="ly-beloh-zu">' + (onKnopf ? 'Später' : 'Super!') + '</button></div></div>');
    hud.appendChild(x);
    const zu = () => { if (x.classList.contains('weg')) return; x.classList.add('weg'); setTimeout(() => x.remove(), 500); };
    const t = setTimeout(zu, 7000);
    const an = x.querySelector('.ly-beloh-an'); if (an) an.onclick = () => { clearTimeout(t); zu(); onKnopf(); };
    x.querySelector('.ly-beloh-zu').onclick = () => { clearTimeout(t); zu(); };
  };
  ui.staerke = (s) => ui.toast('<b>Stärke: ' + esc(s.name) + '</b><span>' + esc(s.text) + '</span>', 'ly-t-staerke');
  ui.herz = (name, n) => ui.toast((n > 0 ? '♥ ' : '') + esc(name) + (n > 0 ? ' mag dich ein bisschen mehr' : ' findet das nicht so gut'), n > 0 ? 'ly-t-herz' : 'ly-t-kalt');

  // ---------- Einstellungen (nur auf diesem Gerät): Textgröße, Vorlesen, weniger Bewegung, Linkshänder, ruhig, Lautstärke ----------
  const EINST = 'lycee.einstellungen';
  const STANDARD = { text: 'normal', vorlesen: true, bewegung: false, links: false, ruhig: false, leicht: false, vib: true, laut: 0.8, musik: 0.7, effekte: 0.9, umgebung: 0.8, tempo: 1, kontrast: false, lesbar: false, zeitlos: false, grafik: 'auto', licht: 'tag', risiko: true, unterricht: false };
  let einst = { ...STANDARD };
  try { einst = { ...STANDARD, ...JSON.parse(localStorage.getItem(EINST) || '{}') }; } catch (e) { /* egal */ }
  function wendeEinst() {
    root.classList.toggle('ly-text-gross', einst.text === 'gross');
    root.classList.toggle('ly-text-sehrgross', einst.text === 'sehrgross');
    root.classList.toggle('ly-wenig-bewegung', !!einst.bewegung);
    root.classList.toggle('ly-linkshaendig', !!einst.links);
    root.classList.toggle('ly-kontrast', !!einst.kontrast);
    root.classList.toggle('ly-lesbar', !!einst.lesbar);
    ui.zeitlos = !!einst.zeitlos;
    ui.autoVorlesen = !!einst.vorlesen; ui.wenigBewegung = !!einst.bewegung; if (ui.onWenigBewegung) ui.onWenigBewegung(ui.wenigBewegung); ui.ruhig = !!einst.ruhig; ui.leicht = !!einst.leicht; ui.vibration = einst.vib !== false;
    if (input && input.state) input.state.linkshaendig = !!einst.links;
    if (ui.onEinstellungen) ui.onEinstellungen(einst);
  }
  ui.einstellungen = () => einst;
  ui.lichtMerken = (a) => { einst.licht = a; try { localStorage.setItem(EINST, JSON.stringify(einst)); } catch (e) { /* privat */ } };
  ui.wendeEinst = wendeEinst;
  function einstSpeichern() { try { localStorage.setItem(EINST, JSON.stringify(einst)); } catch (e) { /* privat */ } wendeEinst(); }
  const einstPanel = (zurueck, scrollY = 0) => {
    const AN = { t: 'an' }, AUS = { t: 'aus' };   // als Anzeige-Text (t:), damit die Übersetzung greift
    const an = (b) => (b ? AN.t : AUS.t);
    const schalter = (liste) => liste.map(([k2, t]) => '<div><span>' + t + '</span><button type="button" data-b="' + k2 + '" class="' + (einst[k2] ? 'an' : '') + '">' + an(einst[k2]) + '</button></div>').join('');
    const regler = (k2, t, min = 0, max = 1) => '<label><span>' + t + '</span><input type="range" min="' + min + '" max="' + max + '" step="0.05" data-v="' + k2 + '" value="' + einst[k2] + '"></label>';
    const k = ebeneAuf('raus', '<div class="ly-t-kicker">Einstellungen</div><h2>So, wie es dir passt.</h2><div class="ly-einst">' +
      '<h3 class="ly-einst-h">📖 Lesen und Hören</h3>' +
      '<div><span>Textgröße</span>' + ['normal', 'gross', 'sehrgross'].map((t) => '<button type="button" data-t="' + t + '" class="' + (einst.text === t ? 'an' : '') + '">' + { normal: 'A', gross: 'A+', sehrgross: 'A++' }[t] + '</button>').join('') + '</div>' +
      schalter([['vorlesen', 'Texte vorlesen'], ['lesbar', 'Gut lesbare Schrift'], ['kontrast', 'Hoher Kontrast']]) + regler('tempo', 'Vorlese-Tempo', 0.6, 1.4) +
      '<h3 class="ly-einst-h">🕹️ Bewegung und Steuerung</h3>' +
      schalter([['bewegung', 'Weniger Bewegung'], ['zeitlos', 'Ohne Zeitdruck'], ['leicht', 'Minispiele leichter'], ['links', 'Linkshändig (Joystick rechts)'], ['vib', 'Vibration (Handy)'], ['ruhig', 'Ruhiger Modus (keine Durchsagen)']]) +
      '<h3 class="ly-einst-h">🔊 Ton</h3>' + regler('laut', 'Lautstärke') + regler('musik', 'Musik') + regler('effekte', 'Geräusche') + regler('umgebung', 'Umgebung') +
      '<h3 class="ly-einst-h">🖥️ Grafik</h3>' +
      '<div class="ly-einst-grafik">' + [['auto', 'Auto'], ['low', 'Akku sparen'], ['medium', 'Mittel'], ['high', 'Schön']].map(([g, t]) => '<button type="button" data-g="' + g + '" class="' + (einst.grafik === g ? 'an' : '') + '">' + t + '</button>').join('') + '</div>' +
      '<h3 class="ly-einst-h">🌇 Tageszeit</h3><div class="ly-einst-grafik">' + [['tag', '☀️ Vormittag'], ['gold', '🌇 Goldene Stunde'], ['abend', '🏮 Abend'], ['nacht', '🌙 Nacht']].map(([g, t]) => '<button type="button" data-licht="' + g + '" class="' + (einst.licht === g ? 'an' : '') + '">' + t + '</button>').join('') + '</div>' +
      '</div><div class="ly-t-knoepfe"><button type="button" class="ly-btn ly-primaer" data-a="w">Fertig</button><button type="button" class="ly-btn" data-a="code">Sicherungscode</button><button type="button" class="ly-btn" data-a="ueber">Über das Spiel</button></div>');
    k.querySelector('[data-a="code"]').onclick = () => sicherung(() => einstPanel(zurueck));
    k.querySelector('[data-a="ueber"]').onclick = () => {
      const k2 = ebeneAuf('raus', '<div class="ly-t-kicker">Über das Spiel</div><h2>Annexe Junglinster</h2>' +
        '<p class="ly-leer"><b>Datenschutz:</b> Alles bleibt auf diesem Gerät. Kein Konto, keine Werbung, nichts geht ins Internet. ' +
        'Vorlesen nutzt die Stimme deines Geräts.</p>' +
        '<p class="ly-leer"><b>Alle Personen sind erfunden.</b> Ähnlichkeiten mit echten Menschen sind Zufall.</p>' +
        '<p class="ly-leer"><b>3D-Modelle:</b> Quaternius (Figuren), Kenney (Bäume, Bänke, Stadt), KayKit (Möbel) – alle CC0 (gemeinfrei). ' +
        '<b>3D-Technik:</b> three.js (MIT-Lizenz). <b>Französische Stimme</b> (Prüfungs-Training): Piper „fr_FR-siwis-medium“, Daten SIWIS (Universität Edinburgh), CC BY 4.0.</p>' +
        '<p class="ly-leer"><b>Echte Hilfe:</b> 116 111 (Kanner- a Jugendtelefon) · BEE SECURE 8002 1234 · Notruf 112.</p>' +
        '<button type="button" class="ly-btn ly-primaer" data-a="w">Zurück</button>');
      k2.querySelector('[data-a="w"]').onclick = () => einstPanel(zurueck);
    };
    k.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { einst.text = b.dataset.t; einstSpeichern(); einstPanel(zurueck, k.scrollTop); }; });
    k.querySelectorAll('[data-b]').forEach((b) => { b.onclick = () => { einst[b.dataset.b] = !einst[b.dataset.b]; einstSpeichern(); einstPanel(zurueck, k.scrollTop); }; });
    k.querySelectorAll('[data-licht]').forEach((b) => { b.onclick = () => { ui.lichtMerken(b.dataset.licht); if (ui.onLicht) ui.onLicht(einst.licht); einstPanel(zurueck, k.scrollTop); }; });
    k.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => { einst.grafik = b.dataset.g; einstSpeichern(); einstPanel(zurueck, k.scrollTop); }; });
    k.querySelectorAll('[data-v]').forEach((r) => { r.addEventListener('keydown', (e) => e.stopPropagation()); r.oninput = () => { einst[r.dataset.v] = +r.value; einstSpeichern(); }; });
    k.querySelector('[data-a="w"]').onclick = zurueck;
    if (scrollY) k.scrollTop = scrollY;
  };

  // Sicherungscode: der ganze Spielstand als Text (zum Aufschreiben/Kopieren) – und zurück. Nichts geht ins Netz.
  const sicherung = (zurueck) => {
    let code = '';
    try { const roh = localStorage.getItem(ui.speicherName ? ui.speicherName() : 'lycee.stand') || ''; code = roh ? 'AJ1.' + btoa(unescape(encodeURIComponent(roh))) : ''; } catch (e) { code = ''; }
    const k = ebeneAuf('raus', '<div class="ly-t-kicker">Sicherungscode</div><h2>Dein Spielstand als Code</h2><p class="ly-leer">Kopieren und gut aufheben. Auf einem anderen Gerät hier einfügen.</p>' +
      '<textarea class="ly-sagt-text" rows="4" readonly>' + esc(code || '(noch kein Spielstand)') + '</textarea>' +
      '<p class="ly-leer">Code einfügen (ersetzt den Spielstand auf diesem Gerät):</p><textarea class="ly-sagt-text" rows="3" data-ein></textarea>' +
      '<div class="ly-t-knoepfe"><button type="button" class="ly-btn" data-a="kopie">Kopieren</button><button type="button" class="ly-btn" data-a="laden">Code einlösen</button><button type="button" class="ly-btn ly-primaer" data-a="w">Zurück</button></div><p class="ly-leer" data-meld></p>');
    const ein = k.querySelector('[data-ein]'); ein.addEventListener('keydown', (e) => e.stopPropagation());
    k.querySelector('[data-a="kopie"]').onclick = async (e) => { try { await navigator.clipboard.writeText(code); e.target.textContent = 'Kopiert ✓'; } catch (x) { k.querySelector('textarea').select(); } };
    k.querySelector('[data-a="laden"]').onclick = () => {
      const meld = k.querySelector('[data-meld]');
      try {
        const t = ein.value.trim(); if (!t.startsWith('AJ1.')) throw new Error('form');
        const roh = decodeURIComponent(escape(atob(t.slice(4)))); const st = JSON.parse(roh);
        if (!st || typeof st.name !== 'string' || typeof st.schritt !== 'number') throw new Error('inhalt');
        const sn = ui.speicherName ? ui.speicherName() : 'lycee.stand';
        try { const alt = localStorage.getItem(sn); if (alt) localStorage.setItem(sn + '.vorher', alt); } catch (x) { /* egal */ }
        localStorage.setItem(sn, roh);
        meld.textContent = 'Geladen. Das Spiel startet neu …'; setTimeout(() => location.reload(), 900);
      } catch (e) { meld.textContent = 'Der Code passt nicht. Ganz kopiert?'; }
    };
    k.querySelector('[data-a="w"]').onclick = zurueck;
  };

  // ---------- „Sagt keiner so“: Sätze, die falsch klingen, nur auf diesem Gerät merken (ohne Spielernamen) ----------
  const SAGT = 'lycee.sagtkeiner';
  const sagtListe = () => { try { return JSON.parse(localStorage.getItem(SAGT) || '[]'); } catch (e) { return []; } };
  function sagtKeiner(wer, text) {
    const l = sagtListe(); const t = ui.ohneName ? ui.ohneName(text) : text;
    if (!l.some((x) => x.wer === wer && x.text === t)) l.push({ wer, text: t });
    try { localStorage.setItem(SAGT, JSON.stringify(l.slice(-200))); } catch (e) { /* privat: egal */ }
  }
  ui.sagtKeinerListe = sagtListe;

  // ---------- Gespräch ----------
  // zeile: { wer, farbe, text } → wartet auf „weiter“
  // Gesprächsverlauf (wie in großen Rollenspielen): die letzten 60 Zeilen, nachlesbar unter „Kurz raus“ → „Was wurde gesagt?“
  const VERLAUF = [];
  ui.sprich = ({ wer = '', farbe = '#2b3a55', text = '' }) => new Promise((ok) => {
    if (text) { VERLAUF.push({ wer, farbe, text }); if (VERLAUF.length > 60) VERLAUF.shift(); }
    dialogOffen = true; dialog.hidden = false; root.classList.add('ly-im-dialog');
    dialog.className = 'ly-dialog hud-interactive' + (wer ? '' : ' ly-erz');
    dialog.innerHTML = (wer ? '<div class="ly-d-wer" style="--f:' + esc(farbe) + '">' + esc(wer) + '</div>' : '') +
      '<div class="ly-d-text">' + (ui.wenigBewegung ? esc(text) : esc(text).split(' ').map((w, i) => '<span class="ly-w" style="--i:' + Math.min(i, 30) + '">' + w + '</span>').join(' ')) + '</div><div class="ly-d-fuss"><button type="button" class="ly-d-vor" aria-label="Vorlesen" title="Vorlesen">🔊</button>' + (wer ? '<button type="button" class="ly-d-sagt" title="Dieser Satz klingt falsch? Merken (bleibt auf diesem Gerät, ohne Namen).">Sagt keiner so</button>' : '') + '<button type="button" class="ly-d-weiter">Weiter <kbd>E</kbd></button></div>';
    let fertig = false;
    weiterFn = () => { if (fertig) return; fertig = true; weiterFn = null; ok(); };
    dialog.querySelector('.ly-d-weiter').onclick = () => weiterFn && weiterFn();
    dialog.querySelector('.ly-d-vor').onclick = (e) => { e.stopPropagation(); vorlesen(text); };
    const sk = dialog.querySelector('.ly-d-sagt');
    if (sk) sk.onclick = (e) => { e.stopPropagation(); sagtKeiner(wer, text); sk.textContent = 'Gemerkt ✓'; sk.disabled = true; };
    if (ui.autoVorlesen) vorlesen(text);
  });
  // optionen: [text] → Index
  ui.waehle = (optionen, frage = '', opts = {}) => new Promise((ok) => {   // opts.fest: Reihenfolge nicht mischen (Menüs, Gefühle)
    dialogOffen = true; dialog.hidden = false; root.classList.add('ly-im-dialog'); dialog.className = 'ly-dialog hud-interactive ly-wahl';
    // Damit niemand vergisst, worauf er antwortet: der zuletzt gesagte Satz bleibt klein über den Antworten stehen
    const zuletzt = (!frage || opts.kontext) && VERLAUF.length ? VERLAUF[VERLAUF.length - 1] : null;
    const kontext = zuletzt ? '<div class="ly-d-kontext">' + (zuletzt.wer ? '<b style="--f:' + esc(zuletzt.farbe) + '">' + esc(zuletzt.wer) + '</b> ' : '') + esc(zuletzt.text) + '</div>' : '';
    dialog.innerHTML = (frage ? (opts.kontext ? kontext : '') + '<div class="ly-d-text">' + esc(frage) + '</div>' : (zuletzt ? '<div class="ly-d-kontext">' + (zuletzt.wer ? '<b style="--f:' + esc(zuletzt.farbe) + '">' + esc(zuletzt.wer) + '</b> ' : '') + esc(zuletzt.text) + '</div>' : '') + '<div class="ly-d-frage">Was machst du?</div>') +
      '<div class="ly-d-optionen"></div>';
    // gemischte Reihenfolge: die „vernünftige“ Antwort steht nicht immer oben (Jugend-Kritik). data-i = Platz in den Daten.
    wahlReihe = optionen.map((o, i) => i);
    if (!ui.festeReihenfolge && !opts.fest) for (let i = wahlReihe.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = wahlReihe[i]; wahlReihe[i] = wahlReihe[j]; wahlReihe[j] = t; }
    // opts.gesperrt: { i: Grund } (Steuerpult auf Rot) · opts.tags: { i: Hinweis } (z. B. „Weil du hingeschaut hast.“) · opts.extra: [{ id, t }] → { extra: id }
    const zu = opts.gesperrt || {}, tg = opts.tags || {};
    // Rot: die Hilfe (✋/🫁) steht auf dem Platz der gesperrten Antwort – so bleiben es höchstens vier Knöpfe; die Antwort bleibt klein sichtbar (🔒)
    const rest = (opts.extra || []).slice(), ersatz = {};
    for (const i of wahlReihe) if (zu[i] && rest.length) ersatz[i] = rest.shift();
    dialog.querySelector('.ly-d-optionen').innerHTML = wahlReihe.map((i, pos) => ersatz[i] ? '<button type="button" class="hilfe" data-x="' + esc(ersatz[i].id) + '"><kbd>' + (pos + 1) + '</kbd><span>' + esc(ersatz[i].t) + '<small class="ly-d-sperre">🔒 ' + esc(optionen[i]) + ' – geht gleich wieder</small></span></button>' : '<button type="button" data-i="' + i + '"' + (zu[i] ? ' class="zu" aria-disabled="true"' : '') + '><kbd>' + (pos + 1) + '</kbd><span>' + esc(optionen[i]) +
      (zu[i] ? '<small class="ly-d-sperre">' + (/stopp?/i.test(zu[i]) ? '✋ ' : '🫁 ') + esc(zu[i]) + '</small>' : tg[i] ? '<small class="ly-d-neu' + (/^📎/.test(tg[i]) ? ' beweis' : '') + '">' + (/^📎/.test(tg[i]) ? '' : '👁 ') + esc(tg[i]) + '</small>' : '') + '</span></button>').join('') +
      (rest.length ? '<div class="ly-d-extra">' + rest.map((x) => '<button type="button" class="ly-btn" data-x="' + esc(x.id) + '">' + esc(x.t) + '</button>').join('') + '</div>' : '');
    wahlFn = (i) => { if (i < 0 || i >= optionen.length) return; if (zu[i]) { if (ersatz[i]) { wahlFn = null; ok({ extra: ersatz[i].id }); } return; } wahlFn = null; ok(i); };
    dialog.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => wahlFn && wahlFn(+b.dataset.i); });
    dialog.querySelectorAll('[data-x]').forEach((b) => { b.onclick = () => { if (!wahlFn) return; wahlFn = null; ok({ extra: b.dataset.x }); }; });
    const b0 = dialog.querySelector('[data-i]'); if (b0) setTimeout(() => { try { b0.focus({ preventScroll: true }); } catch (e) { /* egal */ } }, 30);
  });
  ui.dialogVerstecken = (an) => { dialog.style.visibility = an ? 'hidden' : ''; };   // während „Kurz raus“ in einer Situation
  ui.dialogZu = () => { dialogOffen = false; dialog.hidden = true; root.classList.remove('ly-im-dialog'); weiterFn = null; wahlFn = null; if (speech) speech.cancel(); };
  function vorlesen(t) { if (speech && speech.available) speech.speak(t, { interrupt: true }); }
  ui.vorlesen = (t) => vorlesen(t);

  // Tasten: im Gespräch E/Enter/Leertaste = weiter, 1–3 = Antwort; sonst Tab = Journal
  document.addEventListener('keydown', (e) => {
    const art = ebene.hidden ? '' : ebene.dataset.art;
    if (art && e.code === 'Escape') { if (art === 'journal' || art === 'jahr') { ebeneZu(); e.preventDefault(); } else if (art === 'raus' && ui.rausZu) { ui.rausZu(); e.preventDefault(); } return; }
    if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;   // Tippen in Feldern (Name, Lehrpersonen-Editor)
    if (art === 'lehrer') return;
    if (art === 'raus') return;   // „Kurz raus“ mitten in einer Situation: das Gespräch dahinter wartet
    if (e.code === 'Tab') { e.preventDefault(); if (ebene.hidden && !dialogOffen) ui.onJournal && ui.onJournal(); else if (ebene.dataset.art === 'journal' || ebene.dataset.art === 'jahr') ebeneZu(); return; }
    if (e.code === 'KeyP' && ebene.hidden && (!dialogOffen || ui.pauseImDialog)) { e.preventDefault(); ui.onRaus && ui.onRaus(); return; }
    // Escape: erst schauen, ob ein Minispiel (Kicker, Billard, Tischtennis …) die Taste zum Beenden benutzt hat – sonst „Kurz raus“
    if (e.code === 'Escape' && ebene.hidden && (!dialogOffen || ui.pauseImDialog)) { setTimeout(() => { if (!e.defaultPrevented && ebene.hidden && (!dialogOffen || ui.pauseImDialog)) ui.onRaus && ui.onRaus(); }, 0); return; }
    if (e.code === 'KeyM' && !dialogOffen && (ebene.hidden || ebene.dataset.art === 'karte')) { e.preventDefault(); if (ebene.dataset.art === 'karte') ebeneZu(); else ui.onKarte && ui.onKarte(); return; }
    if (art === 'karte' && e.code === 'Escape') { e.preventDefault(); ebeneZu(); return; }
    if (e.code === 'KeyC' && ebene.hidden && !dialogOffen && !ui.fotoAn()) { e.preventDefault(); ui.onFoto && ui.onFoto(); return; }
    if ((e.code === 'KeyR' || e.code === 'KeyT') && ebene.hidden && !dialogOffen && !ui.fotoAn()) { e.preventDefault(); ui.onFahrt && ui.onFahrt(e.code === 'KeyR' ? 'brett' : 'trotti'); return; }
    if (e.code === 'KeyB' && ebene.hidden && !dialogOffen) { ui.onKlingel && ui.onKlingel(); return; }
    if (e.code === 'KeyG' && ebene.hidden && !dialogOffen && !ui.fotoAn()) { e.preventDefault(); ui.onGarderobe && ui.onGarderobe(); return; }
    if (!dialogOffen) return;
    // Taste hier verbrauchen: sonst sieht die Spielsteuerung dasselbe E und startet gleich das nächste Gespräch
    if (wahlFn && /^Digit[1-5]$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); const i = wahlReihe[+e.code.slice(5) - 1]; if (i !== undefined) wahlFn(i); return; }
    if (weiterFn && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopPropagation(); weiterFn(); }
    else if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); }
  }, true);
  dialog.addEventListener('click', (e) => { if (weiterFn && !e.target.closest('button')) weiterFn(); });
  akt.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (weiterFn) weiterFn(); else if (ui.onAktion) ui.onAktion(); });
  knoepfe.querySelector('[data-k="mission"]').onclick = () => { if (ebene.hidden && !dialogOffen) ui.onMission && ui.onMission(); else if (ebene.dataset.art === 'km') ebeneZu(); };
  // Zähler für neue Nachrichten am Handy-Knopf
  knoepfe.querySelector('[data-k="sport"]').onclick = () => { if (ebene.hidden && !dialogOffen) ui.onSport && ui.onSport(); else if (ebene.dataset.art === 'sport') ebeneZu(); };
  // Sport-Menü (10.12.2026): jedes Sportspiel von überall starten. liste: [{ sy, t, x, start }] → Promise mit dem gewählten Eintrag oder null
  // Spielbericht nach Mannschaftsspielen (10.12.2026): großes Ergebnis, Spielnote 1–10 wie in Sportspielen, Werte, „Spieler·in des Spiels“
  ui.spielbericht = (o) => new Promise((ok) => {
    const note = Math.max(1, Math.min(10, o.note || 6));
    let n1 = note.toFixed(1); if (document.documentElement.lang !== 'en') n1 = n1.replace('.', ',');
    const stufe = note >= 8.5 ? 'top' : note >= 7 ? 'gut' : note >= 5.5 ? 'ok' : 'schwach';
    const satz = { top: 'Weltklasse!', gut: 'Starke Leistung', ok: 'Solide', schwach: 'Da geht noch mehr' }[stufe];
    const art = o.sieg ? 'sieg' : o.remis ? 'remis' : 'nl';
    let neu = null; try { neu = ui.onBericht ? ui.onBericht(note, o) : null; } catch (e) { neu = null; }
    const k = ebeneAuf('bericht', '<div class="ly-ber-kopf ' + art + '"><small>' + esc(o.titel) + '</small><b>' + (o.sieg ? 'SIEG' : o.remis ? 'UNENTSCHIEDEN' : 'NIEDERLAGE') + '</b>' +
      '<div class="ly-ber-stand"><span>' + esc(o.links) + '</span><strong>' + o.a + ' : ' + o.b + '</strong><span>' + esc(o.rechts) + '</span></div></div>' +
      '<div class="ly-ber-note ' + stufe + '"><i>' + n1 + '</i><div><b>Deine Spielnote</b><span>' + (o.mvp ? '⭐ Spieler·in des Spiels' : satz) + '</span>' + (o.rekord ? '<small>🏆 ' + esc(o.rekord) + '</small>' : '') + (neu && neu.best ? '<small>🏅 Neue Bestnote!</small>' : '') + '</div></div>' +
      '<div class="ly-ber-werte">' + (o.werte || []).map(([t, w]) => '<div><b>' + esc(String(w)) + '</b><small>' + esc(t) + '</small></div>').join('') + '</div>' +
      '<div class="ly-t-knoepfe"><button type="button" class="ly-btn ly-primaer" data-a="ok">Weiter</button></div>');
    if (o.sieg) { ui.konfetti(70); if (ui.onErfolg) setTimeout(() => { try { ui.onErfolg(); } catch (e) { /* egal */ } }, 350); }
    const fertig = () => { ebeneZu(); ok(); };
    k.querySelector('[data-a="ok"]').onclick = fertig;
  });
  ui.sportMenu = (liste, o = {}) => new Promise((ok) => {
    const c = o.challenge;   // Sport-Challenge des Tages: { sy, text, erledigt, rest, anzahl }
    const ch = c ? '<div class="ly-sport-ch' + (c.erledigt ? ' ok' : '') + '"><span class="sy">' + (c.erledigt ? '✅' : '🏅') + '</span><div><b>Sport-Challenge heute</b><span>' + esc(c.sy + ' ' + c.text) + '</span></div><i>' + (c.erledigt ? 'Geschafft!' : c.rest > 1 ? 'Noch ' + c.rest : '') + (c.anzahl ? '<small>' + c.anzahl + ' insgesamt</small>' : '') + '</i></div>' : '';
    const r = o.rang, pz = r && r.naechster ? Math.round(100 * (r.siege - r.von) / Math.max(1, r.bis - r.von)) : 100;
    const rang = r ? '<div class="ly-sport-rang"><span class="sy">' + r.sy + '</span><div><b>' + esc(r.name) + '</b><i><u style="width:' + pz + '%"></u></i><small>' + r.siege + ' Siege' + (r.naechster ? ' · nächster Rang: ' + r.nsy + ' ' + esc(r.naechster) + ' (' + r.bis + ')' : ' · höchster Rang!') + '</small></div></div>' : '';
    const GB = (o.leben && o.leben.gebiete) || [], LEBENSSPIELE = GB.flatMap((g) => g.spiele);
    const SPORTART = [['Auf dem Platz', ['streetball', 'basket5', 'fussball5', 'volley', 'korb', 'elfmeter', 'tischtennis', 'ballrunde']], ['Tempo und Tricks', ['downhill', 'snow', 'skate', 'eisSlalom']]], PAUSE = [['Pausenraum', ['kicker', 'billard', 'darts', 'tanzen']], ['Kurz und schnell', ['bodenweg', 'fangen', 'schnee']]], KNOBELN = [['Köpfchen', ['lux', 'globus', 'tresor', 'bruecke', 'computer']], ['Bauen und gestalten', ['keyboard', 'muster']]], GRUPPE = [['Für die Gruppe', ['zeigs', 'ansage', 'turnier', 'klasse']]];
    // Belohnungsweg der Alltagsspiele: Stufen mit Teil, nächste Stufe hervorgehoben
    const stufen = (L) => { const n = L.stufen.find((d) => d.sterne > L.sterne), ab = Math.max(0, Math.min(L.stufen.length - 5, (n ? L.stufen.indexOf(n) : L.stufen.length) - 2)); return '<div class="ly-weg">' + L.stufen.slice(ab, ab + 5).map((d, j) => { const i = j + ab, von = i ? L.stufen[i - 1].sterne : 0, p = Math.max(0, Math.min(1, (L.sterne - von) / (d.sterne - von))); return '<div class="' + (p === 1 ? 'da' : d === n ? 'jetzt' : '') + '"><i><u style="width:' + Math.round(p * 100) + '%"></u></i><span aria-hidden="true">' + d.sy + '</span><b>' + esc(d.name) + '</b><small>' + (p === 1 ? 'In deiner Garderobe' : '⭐ ' + d.sterne) + '</small></div>'; }).join('') + '</div>'; };
    const id = (x) => (x.e && x.e.tu) || x.spezial, zu = (x) => /^🔒/.test(x.x || '');
    const kachel = (x) => { const b = SPORTBILD[id(x)]; return '<button type="button" data-i="' + liste.indexOf(x) + '" class="' + (x.ch ? 'ch ' : '') + (zu(x) ? 'zu ' : '') + (b ? '' : 'ohne') + '"' + (b ? ' style="background-image:url(' + b + ')"' : '') + '>' + (b ? '' : '<span class="sy">' + x.sy + '</span>') + '<span class="t"><b>' + esc(x.t) + '</b><small>' + esc(x.x || '') + '</small></span>' + (x.rek ? '<em>' + esc(x.rek) + '</em>' : '') + '</button>'; };
    // Bereich: Name, was man dort tut, Fortschritt und das Teil, das es nur hier gibt
    const bereich = (g, l) => { const [n, v] = g.stand, da = n >= v; return '<div class="al-ber' + (da ? ' da' : '') + '"><span class="sy" aria-hidden="true">' + g.sy + '</span><div><b>' + esc(g.name) + '</b><small>' + esc(g.satz) + '</small></div><i><u style="width:' + Math.round(100 * n / v) + '%"></u></i><em>' + n + ' / ' + v + '</em><span class="al-teil"><span aria-hidden="true">' + g.teil.sy + '</span>' + (da ? '✓ ' : '') + esc(g.teil.name) + '</span></div><div class="ly-sport">' + l.map(kachel).join('') + '</div>'; };
    // Meisterstücke: wirklich schwere Leistungen im Sport, je ein Teil
    const stuecke = () => (o.schwer ? '<h3>Meisterstücke im Sport <span class="ly-sport-sum">🏅 ' + o.mantel[0] + ' / ' + o.schwer.length + '</span></h3><p class="ly-sport-info">Sehr schwer, und nur bei normaler Schwierigkeit. Dafür gibt es Teile, die du sonst nirgends bekommst. Ab ' + o.mantel[1] + ' Meisterstücken: ' + o.mantel[2].sy + ' ' + esc(o.mantel[2].name) + '.</p><div class="al-ms">' + o.schwer.map((x) => '<button type="button" data-ms="' + x.tu + '" class="' + (x.da ? 'da' : '') + '"><span aria-hidden="true">' + x.teil.sy + '</span><b>' + esc(x.teil.name) + '</b><small>' + (x.da ? '✓ In deiner Garderobe' : esc(x.was)) + '</small></button>').join('') + '</div>' : '');
    // „Für dich“: oben „Heute“ (drei Dinge aus drei Bereichen), darunter höchstens vier angefangene Spiele
    const finde = (u) => u.map((i) => liste.find((x) => id(x) === i)).filter(Boolean), gr = (G) => G.map(([t, ids]) => { const l = finde(ids); return l.length ? '<h3>' + t + '</h3><div class="ly-sport">' + l.map(kachel).join('') + '</div>' : ''; }).join('');
    const teil = (x) => { const m = /^⭐ (\d+)\/(\d+)/.exec(x.rek || ''); return m ? +m[1] / +m[2] : 0; }, lern = [...GB.map((g) => g.spiele), KNOBELN[0][1]];
    const weiter = finde(lern.flat()).filter((x) => teil(x) > 0 && teil(x) < 1 && !(o.heute || []).some((h) => h.id === id(x))).sort((a, b) => teil(b) - teil(a)).slice(0, 4);
    const H = (o.heute || []).map((h) => ({ ...h, x: liste.find((x) => id(x) === h.id) })).filter((h) => h.x), hn = H.filter((h) => h.ok).length;
    const heute = H.length ? '<h3>Heute <span class="ly-sport-sum">' + hn + ' / ' + H.length + '</span></h3><p class="ly-sport-info">' + (hn === H.length ? 'Alles geschafft. Morgen gibt es drei neue Dinge.' : 'Drei Dinge aus drei Bereichen. In jedem einen neuen Stern holen: 2 Jetons.') + '</p><div class="ly-sport sm-heute">' + H.map((h) => '<div class="' + (h.ok ? 'ok' : '') + '"><small><span aria-hidden="true">' + h.sy + '</span> ' + esc(h.name) + '<i>' + (h.ok ? '✓' : '') + '</i></small>' + kachel(h.x) + '</div>').join('') + '</div>' : '';
    const reihe = (t, l) => (l.length ? '<h3>' + t + '</h3><div class="ly-sport">' + l.map(kachel).join('') + '</div>' : '');
    const dich = () => heute + reihe('Weitermachen', weiter) + (ch ? '<div class="ly-sport-oben eins">' + ch + '</div>' : '') + (GB.length ? '<h3>Fürs echte Leben <span class="ly-sport-sum">⭐ ' + o.leben.sterne + '</span></h3><p class="ly-sport-info">Neue Aufgabe geschafft: 1 Jeton. Mit drei Sternen: noch einer. Ist ein Bereich fertig, bekommst du sein Teil.</p>' + stufen(o.leben) : '');
    const SEITEN = [['du', '✨', 'Für dich', dich()], ...GB.map((g) => [g.id, g.sy, g.name, bereich(g, finde(g.spiele)), g.stand]), ['sport', '🏀', 'Sport', '<div class="ly-sport-oben eins">' + rang + '</div>' + gr(SPORTART) + stuecke()], ['pause', '🎱', 'Pausenraum', gr(PAUSE)], ['knobel', '🧩', 'Knobeln', gr(KNOBELN)], ['gruppe', '👥', 'Für die Gruppe', gr(GRUPPE)]];
    const k = ebeneAuf('sport', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="ly-sport-kopf"><h2>Spiele</h2><button type="button" class="ly-btn" data-a="zufall">🎲 Überrasch mich</button><button type="button" class="ly-btn ly-btn-karte" data-a="karte">🃏 Meine Spielerkarte</button></div>' +
      '<div class="sm-nav" role="tablist">' + SEITEN.map(([i, sy, t, , st]) => '<button type="button" role="tab" data-tab="' + i + '"><span aria-hidden="true">' + sy + '</span><b>' + esc(t) + '</b>' + (st ? '<i><u style="width:' + Math.round(100 * st[0] / st[1]) + '%"></u></i>' : '') + '</button>').join('') + '</div>' +
      '<div class="sm-in">' + SEITEN.map(([i, , , h]) => '<section data-seite="' + i + '" hidden>' + h + '</section>').join('') + '</div>');
    const zeig = (i) => { if (!SEITEN.some((x) => x[0] === i)) i = 'du'; ui.spielTab = i; k.querySelectorAll('[data-seite]').forEach((q) => { q.hidden = q.dataset.seite !== i; }); k.querySelectorAll('[data-tab]').forEach((b) => { const an = b.dataset.tab === i; b.setAttribute('aria-selected', an); if (an) { const n = b.parentNode; if (n.scrollWidth > n.clientWidth) n.scrollLeft = b.offsetLeft - n.clientWidth / 2 + b.offsetWidth / 2; else n.scrollTop = b.offsetTop - n.clientHeight / 2 + b.offsetHeight / 2; } }); k.querySelector('.sm-in').scrollTop = 0; };
    k.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => zeig(b.dataset.tab); }); zeig(ui.spielTab || 'du');
    k.querySelectorAll('[data-ms]').forEach((b) => { b.onclick = () => fertig(liste.find((x) => id(x) === b.dataset.ms)); });
    const fertig = (w) => { ebeneZu(); ok(w); };
    k.querySelector('[data-a="karte"]').onclick = () => fertig({ karte: true });
    // 🎲 Überrasch mich: zuerst etwas, das noch nie gespielt wurde, dann etwas mit offenen Sternen
    k.querySelector('[data-a="zufall"]').onclick = () => { const l = [LEBENSSPIELE, SPORTART[0][1], KNOBELN[0][1], KNOBELN[1][1], PAUSE[1][1]].flat().map((i) => liste.find((x) => id(x) === i)).filter((x) => x && !zu(x) && id(x) !== ui.zuletztSpiel), neu = l.filter((x) => !x.rek), offen = l.filter((x) => { const m = /^⭐ (\d+)\/(\d+)$/.exec(x.rek || ''); return m && +m[1] < +m[2]; }), topf = neu.length ? neu : offen.length ? offen : l, w = topf[Math.floor(Math.random() * topf.length)]; if (w) { ui.zuletztSpiel = id(w); fertig(w); } };
    k.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => fertig(liste[+b.dataset.i]); });
    k.querySelector('[data-a="zu"]').onclick = () => fertig(null);
  });
  // 🃏 Spielerkarte: Gesamtwertung, Rolle, sechs Werte mit Balken, Kennzahlen, Tipp zum schwächsten Wert
  ui.spielerkarte = (o) => new Promise((ok) => {
    const k = ebeneAuf('spielerkarte', '<div class="ly-sk ' + o.stufe + '"><div class="ly-sk-glanz"></div>' +
      '<div class="ly-sk-kopf"><div class="ly-sk-ovr"><b>' + o.ovr + '</b><small>Gesamt</small></div><div class="ly-sk-wer"><span class="sy">' + o.rang.sy + '</span><b>' + esc(o.name) + '</b><small>' + esc(o.rang.name) + ' · ' + esc(o.rolle) + '</small></div></div>' +
      '<div class="ly-sk-werte">' + o.werte.map((x) => '<div><span>' + x.sy + '</span><b>' + esc(x.name) + '</b><i><u style="width:' + Math.round(((x.wert - 40) / 59) * 100) + '%"></u></i><strong>' + x.wert + '</strong></div>').join('') + '</div>' +
      '<div class="ly-sk-extra">' + o.extra.map((x) => '<div><b>' + x[0] + ' ' + esc(String(x[1])) + '</b><small>' + esc(x[2]) + '</small></div>').join('') + '</div></div>' +
      (o.platz ? '<p class="ly-sk-platz">' + (o.platz === 1 ? '🥇 Platz 1 in der Klasse!' : '🏆 Platz ' + o.platz + ' von ' + o.von + ' in der Klasse') + (o.vor ? '<small>Vor dir: ' + esc(o.vor.name) + ' (' + o.vor.ovr + ')</small>' : '') + '</p>' : '') +
      '<p class="ly-sk-tipp">💡 ' + esc(o.tipp) + '</p><div class="ly-t-knoepfe"><button type="button" class="ly-btn" data-a="ok">Weiter</button></div>');
    beimZu = () => ok();
    k.querySelector('[data-a="ok"]').onclick = () => ebeneZu();
  });
  knoepfe.querySelector('[data-k="garderobe"]').onclick = () => { if (ebene.hidden && !dialogOffen) ui.onGarderobe && ui.onGarderobe(); };
  ui.garderobeNeu = (n) => { knoepfe.querySelectorAll('[data-k="garderobe"] .ly-badge, [data-k="mehr"] .ly-badge').forEach((b) => { b.hidden = !n; b.textContent = n > 9 ? '9+' : String(n || ''); }); };
  ui.handyNeu = (n) => { const b = knoepfe.querySelector('[data-k="handy"] .ly-badge'); if (!b) return; b.hidden = !n; b.textContent = n > 9 ? '9+' : String(n || ''); };
  knoepfe.querySelector('[data-k="hof"]').onclick = () => { if (ebene.hidden && !dialogOffen) ui.onHof && ui.onHof(); };
  knoepfe.querySelector('[data-k="foto"]').onclick = () => { if (ebene.hidden && !dialogOffen) ui.onFoto && ui.onFoto(); };
  knoepfe.querySelector('[data-k="fahrt"]').onclick = () => { if (ebene.hidden && !dialogOffen) ui.onFahrt && ui.onFahrt(null); };   // tippen: Brett → Trottinette → absteigen
  knoepfe.querySelector('[data-k="raus"]').onclick = () => { if (ebene.hidden && (!dialogOffen || ui.pauseImDialog)) ui.onRaus && ui.onRaus(); else if (ebene.dataset.art === 'raus' && ui.rausZu) ui.rausZu(); };
  knoepfe.querySelector('[data-k="journal"]').onclick = () => { if (ebene.hidden) ui.onJournal && ui.onJournal(); else ebeneZu(); };
  // Vollbild (iPad im Browser): nur zeigen, wenn der Browser es kann und das Spiel nicht schon als App vom Home-Bildschirm läuft
  { const d = document, w = window, html = d.documentElement, vb = knoepfe.querySelector('[data-k="vollbild"]');
    const an = () => d.fullscreenElement || d.webkitFullscreenElement;
    const app = (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) || w.navigator.standalone === true;
    if (vb && !app && (html.requestFullscreen || html.webkitRequestFullscreen)) {
      vb.hidden = false;
      vb.onclick = () => { try { if (an()) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const p = (html.requestFullscreen || html.webkitRequestFullscreen).call(html); if (p && p.catch) p.catch(() => {}); } } catch (e) { /* nicht erlaubt */ } };
    } }

  // ---------- Bingo-Karte ----------
  ui.bingo = (felder) => {
    if (!felder) { bingo.hidden = true; return; }
    bingo.hidden = false;
    bingo.innerHTML = '<div class="ly-b-kopf">Klassen-Bingo · Finde jemanden, der …</div><div class="ly-b-feld">' +
      felder.map((f) => '<div class="' + (f.wer ? 'ok' : '') + '"><span>' + esc(f.text) + '</span><b>' + (f.wer ? '✓ ' + esc(f.wer) : '?') + '</b></div>').join('') + '</div>';
  };

  // ---------- Ebenen (Journal, Titel, Ende, Spiele) ----------
  let beimZu = null;   // wird beim Schließen der Ebene aufgerufen (Tab, Esc, ✕), damit wartende Fenster sich lösen
  // Ein Eingabefeld (oder die Tastatur am iPad) kann die ganze Seite verschieben. Danach sitzt alles wieder oben links.
  const tippt = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  const gerade = () => { for (const e of [root, document.body, document.documentElement]) if (e.scrollTop || e.scrollLeft) { e.scrollTop = 0; e.scrollLeft = 0; } if (window.scrollX || window.scrollY) window.scrollTo(0, 0); };
  document.addEventListener('scroll', (e) => { const t = e.target; if ((t === document || t === root || t === document.body) && !tippt()) gerade(); }, true);
  document.addEventListener('focusout', () => setTimeout(() => { if (!tippt()) gerade(); }, 60));
  function ebeneAuf(art, html) { beimZu = null; gerade(); root.dataset.ebene = art; ebene.hidden = false; ebene.dataset.art = art; ebene.innerHTML = '<div class="ly-karte ly-k-' + art + '">' + html + '</div>'; return ebene.firstChild; }
  // Fenster lösen sich weich auf: Ein Abbild bleibt für einen Wimpernschlag stehen. Nicht über 3D-Bühnen (dort überblendet schnitt.js) und nicht, wenn gleich das nächste Fenster kommt.
  const AUSBLENDEN = !/[?&]test/.test(location.search) || /[?&]ausblenden/.test(location.search);
  function ausblenden() {
    if (!AUSBLENDEN || ebene.hidden || ui.wenigBewegung || ebene.classList.contains('p3') || !ebene.animate || ebene.querySelector('canvas, video, iframe')) return;
    const b = ebene.cloneNode(true), alt = ebene.firstElementChild, neu = b.firstElementChild, roll = alt ? alt.scrollTop : 0; b.className += ' ly-geht'; b.setAttribute('aria-hidden', 'true'); b.inert = true; b.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); ebene.after(b); if (neu) neu.scrollTop = roll;
    const fort = () => b.remove(); queueMicrotask(() => { if (!ebene.hidden) fort(); }); if (neu) neu.animate([{ transform: 'none' }, { transform: 'translateY(8px) scale(.975)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' });
    b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-out', fill: 'forwards' }).onfinish = fort; setTimeout(fort, 400);
  }
  function ebeneZu() { gerade(); ausblenden(); ebene.hidden = true; root.dataset.ebene = ''; ebene.innerHTML = ''; ebene.dataset.art = ''; const f = beimZu; beimZu = null; if (f) f(); }
  ui.ebeneZu = ebeneZu; nachtkarten(ebene, (n) => { if (ui.onSterne) ui.onSterne(n); });
  ui.ebeneAuf = ebeneAuf;
  ui.ebeneArt = () => (ebene.hidden ? '' : ebene.dataset.art || '');
  // Zu zweit an einem iPad: kurze Karte zwischen den Zügen („Jetzt Mia. Alex schaut weg.“). warteMs: Knopf erst nach dieser Zeit
  ui.partnerKarte = ({ titel, text, knopf = 'Weiter', warteMs = 0 }) => new Promise((ok) => {
    const k = ebeneAuf('partner', '<div class="ly-t-kicker">👥 Zu zweit</div><h2>' + esc(titel) + '</h2><p class="ly-partner-text">' + esc(text).replace(/\n/g, '<br>') + '</p>' +
      '<div class="ly-t-knoepfe"><button type="button" class="ly-btn ly-primaer" data-a="w"' + (warteMs ? ' disabled' : '') + '>' + esc(knopf) + '</button></div>');
    const b = k.querySelector('[data-a="w"]');
    if (warteMs) { let rest = Math.ceil(warteMs / 1000); const alt = b.textContent; b.textContent = alt + ' (' + rest + ')';
      const iv = setInterval(() => { rest--; if (rest <= 0) { clearInterval(iv); b.disabled = false; b.textContent = alt; } else b.textContent = alt + ' (' + rest + ')'; }, 1000); }
    b.onclick = () => { if (b.disabled) return; ebeneZu(); ok(); };
  });

  // Menschen im Journal: Freundschaft als Balken (0–100) mit Stufe, Typ, Hobby und Gründen; oben dein Freundeskreis und Profil
  const menschenListe = (leute) => '<ul class="ly-j-leute ly-j-freunde">' + leute.map((l) => '<li><span class="ly-j-name" style="--f:' + esc(l.farbe) + '">' + esc(l.name) + (l.typ ? ' <em>' + esc(l.typ) + '</em>' : '') + '</span>' +
    (l.punkte != null ? '<span class="ly-fr-balken" title="' + l.punkte + ' von 100"><i style="width:' + l.punkte + '%"></i></span><b class="ly-fr-stufe">' + esc(l.stufe) + '</b>' : '<span class="ly-herzen" aria-label="' + l.herz + ' von 5">' + '♥'.repeat(Math.max(0, Math.min(5, l.herz))) + '<i>' + '♥'.repeat(5 - Math.max(0, Math.min(5, l.herz))) + '</i></span>') +
    '<small>' + [l.hobby ? 'Hobby: ' + esc(l.hobby) : '', l.mag ? 'Mag: ' + esc(l.mag) : '', l.gruende ? esc(l.gruende) : '', l.notiz ? 'Gespräche: ' + esc(l.notiz) : ''].filter(Boolean).join('<br>') + '</small></li>').join('') + '</ul>';
  const freundesKreis = (f) => !f ? '' : '<div class="ly-fr-kreis"><b>Dein Freundeskreis</b>' +
    (f.beste.length ? '<p>' + f.beste.map((b) => '<span class="ly-j-name" style="--f:' + esc(b.farbe) + '">' + esc(b.name) + '</span> ' + esc(b.stufe)).join(' · ') + '</p>' : '<p>Noch niemand über „Kumpel“. Reden, helfen, zusammen spielen – das zählt.</p>') +
    (f.profil.length ? '<p>Du verstehst dich vor allem mit Leuten, die <b>' + f.profil.map(esc).join('</b>, <b>') + '</b> sind.</p>' : '') +
    (f.unbekannt ? '<p class="ly-leer">' + f.unbekannt + ' aus der Klasse kennst du noch nicht.</p>' : '') + '</div>';
  ui.journal = ({ name, stundenplan, module = null, regeln = [], leute, freunde = null, staerken, geheimnisse, gesamt, lernkarten = [], leiter = null, zaehler = [], pass = [], heft = [], erinnerungen = [], stamm = [], muster = [] }) => {
    const k = ebeneAuf('journal', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><h2>Journal von ' + esc(name) + '</h2>' +
      '<div class="ly-j-reiter"><button type="button" data-r="leute" class="an">Menschen</button><button type="button" data-r="heft">📒 Skills-Heft ' + heft.length + '</button><button type="button" data-r="erinnern">💭 Erinnerungen ' + erinnerungen.length + '</button><button type="button" data-r="stamm">⭐ Stammgäste ' + stamm.filter((x) => x.kennt).length + '/' + stamm.length + '</button><button type="button" data-r="staerken">Stärken</button><button type="button" data-r="plan">Stundenplan</button><button type="button" data-r="ent">Entdeckt ' + geheimnisse.length + '/' + gesamt + '</button><button type="button" data-r="pass">🏅 Pass ' + pass.filter((x) => x.hat).length + '/' + pass.length + '</button>' + (leiter ? '<button type="button" data-r="leiter">Meine Liste</button>' : '') + '</div><div class="ly-j-inhalt"></div>');
    const inhalt = k.querySelector('.ly-j-inhalt');
    const zeige = (r) => {
      k.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('an', b.dataset.r === r));
      if (r === 'leute') inhalt.innerHTML = freundesKreis(freunde) + (leute.length ? menschenListe(leute) : '<p class="ly-leer">Noch niemanden kennengelernt.</p>') + (zaehler.length ? '<ul class="ly-j-zaehler">' + zaehler.map((z) => '<li><span>' + esc(z.t) + '</span><b>' + esc(z.w) + '</b></li>').join('') + '</ul>' : '');
      if (r === 'staerken') inhalt.innerHTML = staerken.length ? '<ul class="ly-j-staerken">' + staerken.map((s) => '<li><b>' + esc(s.name) + (s.n > 1 ? ' <span>×' + s.n + '</span>' : '') + '</b><small>' + esc(s.text) + '</small></li>').join('') + '</ul>' : '<p class="ly-leer">Stärken erscheinen hier, sobald du sie zeigst.</p>';
      if (r === 'plan') inhalt.innerHTML = stundenplan ? '<table class="ly-plan"><tr><th></th><th>Mo</th><th>Di</th><th>Mi</th></tr><tr><td>8:00</td><td>Klassenstunde<br><small>Mme Tidderich</small></td><td>Sport<br><small>Frau Sommer</small></td><td>Français<br><small>Mme Sabli</small></td></tr><tr><td>9:00</td><td>Deutsch<br><small>Mme Nouvelle</small></td><td>Mathe<br><small>Mme Lenning</small></td><td>Skills<br><small>Herr Kuedes</small></td></tr><tr><td>10:15</td><td>Mathe<br><small>Mme Lenning</small></td><td>Kunst<br><small>Mme Kiesser</small></td><td>Atelier</td></tr><tr><td>13:30</td><td>Projekt</td><td>Englisch</td><td>–</td></tr></table><p class="ly-leer">Saal 1.04 · Klassenlehrerin Mme Tidderich</p>' +
        (module ? '<p class="ly-leer">Du lernst: Deutsch ' + stufeKurz(module.deutsch) + ' · Mathe ' + stufeKurz(module.mathe) + ' · Français ' + stufeKurz(module.francais) + ' (ändern am eigenen Platz)</p>' : '') +
        (regeln.length ? '<h3>📌 Klassenregeln der 7P2</h3><ul class="ly-j-staerken">' + regeln.map((r) => '<li><b>' + esc(r) + '</b></li>').join('') + '</ul>' : '') + (lernkarten.length ? '<h3>Gelernt</h3><ul class="ly-j-staerken">' + lernkarten.map((l) => '<li><b>' + esc(l) + '</b></li>').join('') + '</ul>' : '') : '<p class="ly-leer">Den Stundenplan gibt es im Sekretariat.</p>';
      if (r === 'leiter' && leiter) inhalt.innerHTML = '<ol class="ly-leiter">' + leiter.stufen.slice().reverse().map((l) => '<li class="' + (l.status || '') + '"><b>' + esc(l.t) + '</b><small>' + esc(l.notiz || '') + '</small></li>').join('') + '</ol><p class="ly-leer">Oben das Schwerste. ✓ = geschafft, ◐ = probiert. Probiert zählt.</p>';
      if (r === 'pass') inhalt.innerHTML = '<ul class="ly-pass">' + pass.map((x) => '<li class="' + (x.hat ? 'hat' : '') + '"><i>' + (x.hat ? x.sy : '❔') + '</i><b>' + esc(x.hat ? x.t : '???') + '</b><small>' + esc(x.hinweis) + '</small></li>').join('') + '</ul>';
      if (r === 'stamm') inhalt.innerHTML = '<p class="ly-leer">Leute, die immer da sind. Jede Woche haben sie etwas Neues. Schau vorbei.</p><ul class="ly-j-stamm">' + stamm.map((x) => '<li style="--f:' + esc(x.farbe) + '"' + (x.kennt ? '' : ' class="neu"') + '><b>' + esc(x.kennt ? x.name : '???') + '</b> <small>' + esc(x.ort) + '</small><span>' + (x.kennt ? esc(x.text) : 'Noch nicht getroffen.') + '</span><i>' + '●'.repeat(x.besuche) + '○'.repeat(Math.max(0, 10 - x.besuche)) + '</i></li>').join('') + '</ul>';
      if (r === 'erinnern') inhalt.innerHTML = (muster.length ? '<section class="ly-j-muster"><h3>Was dir auffällt</h3><ul>' + muster.map((x) => '<li>' + esc(x.t) + '</li>').join('') + '</ul><small>Nur Beobachtungen. Keine Noten.</small></section>' : '') + (erinnerungen.length ? '<p class="ly-leer">Was du getan hast, bleibt hängen. Das hier haben andere später zu dir gesagt.</p><ul class="ly-j-erinnern">' + erinnerungen.slice().reverse().map((e) => '<li style="--f:' + esc(e.farbe) + '"><b>' + esc(e.wer) + '</b> <small>Kapitel ' + esc(e.kap) + '</small><span>„' + esc(e.text) + '“</span></li>').join('') + '</ul>' : '<p class="ly-leer">Noch leer. Was du tust, merken sich die anderen. Manchmal sagen sie es dir später.</p>');
      if (r === 'heft') inhalt.innerHTML = heft.length ? '<div class="sr-heft">' + heft.map((m) => '<section class="sr-merk"><span>Kapitel ' + esc(m.kap) + '</span><h3>' + esc(m.titel) + '</h3><ul>' + m.punkte.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></section>').join('') + '</div>' : '<p class="ly-leer">Noch leer. Nach jeder Skills-Stunde kommt hier eine Merkkarte hinein.</p>';
      if (r === 'ent') inhalt.innerHTML = geheimnisse.length ? '<ul class="ly-j-staerken">' + geheimnisse.map((g) => '<li><b>' + esc(g.titel) + '</b><small>' + esc(g.text) + '</small></li>').join('') + '</ul>' : '<p class="ly-leer">Schau dich um! Im Lycée gibt es einiges zu entdecken.</p>';
    };
    k.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => zeige(b.dataset.r); });
    k.querySelector('.ly-zu').onclick = ebeneZu;
    zeige('leute');
  };

  // Sprachwahl (Auftrag 30.11.2026): jede Sprache ist eine eigene Datei, der Spielstand ist derselbe (gleicher Speicher)
  const SPRACHE = typeof __LYCEE_SPRACHE__ === 'string' ? __LYCEE_SPRACHE__ : 'de';
  const FERTIG = ['fr', 'en'];   // Sprachen, deren Datei schon online ist (sonst führt der Link ins Leere)
  const SPRACHEN = [['de', /*!*/'Deutsch', 'lycee.html'], ['fr', /*!*/'Français', 'lycee-fr.html'], ['en', /*!*/'English', 'lycee-en.html']].filter(([c]) => c === 'de' || c === SPRACHE || FERTIG.includes(c));
  const sprachWahl = () => SPRACHEN.length < 2 ? '' : '<p class="ly-t-sprache">' + SPRACHEN.map(([c, n, f]) => (c === SPRACHE ? '<b>' + n + '</b>' : '<a href="' + f + '" lang="' + c + '">' + n + '</a>')).join('') + '</p>';
  // Titelbild: Weiter / Neu, Figur und Name wählen
  ui.titel = ({ gespeichert, figuren, lehrer, platz = 1, plaetze = null, wechsle = null, buehne = null }) => new Promise((ok) => {
   const platzInfo = () => (plaetze ? plaetze()[platz - 1] : null) || {};
   const platzName = () => platzInfo().name || 'deinen Spielstand';
   const zeigeTitel = () => {
    if (buehne) buehne.ab();
    const k = ebeneAuf('titel', '<div class="ly-t-kicker">Lernen und Pause in der Annexe</div><h1 class="ly-t-name">Annexe<br><span>Junglinster</span></h1>' +
      '<p class="ly-t-sub">Prüfungs-Training, Kompass und Arbeitsblätter – und in der Pause Sport, Bauen und Musik.</p>' +
      (plaetze ? '<div class="ly-t-plaetze">' + plaetze().map((x, i) => '<button type="button" data-p="' + (i + 1) + '" class="' + (i + 1 === platz ? 'an' : '') + '"><b>' + (i + 1) + '</b><span>' + (x ? esc(x.name) + ' · ' + (x.jetons || 0) + ' Jetons' : 'Frei') + '</span></button>').join('') + '</div>' : '') +
      '<div class="ly-t-knoepfe">' +
      (gespeichert ? '<button type="button" class="ly-btn ly-primaer" data-a="weiter">In die Schule</button><button type="button" class="ly-btn" data-a="neu">Neu anfangen</button>' : '<button type="button" class="ly-btn ly-primaer" data-a="neu">Los geht’s</button>') +
      '</div>' +
      // Sofort ein Training oder Kompass-Kapitel starten – ohne in die Schule zu gehen (Jetons landen im Spielstand dieses Platzes)
      '<div class="ly-t-code"><button type="button" class="ly-btn" data-a="code">🎟 Code eingeben</button><small>' + (gespeichert ? 'Training oder Kompass direkt, ohne in die Schule zu gehen. Jetons gehen an <b>' + esc(platzName()) + '</b>.' : 'Training oder Kompass direkt, ohne in die Schule zu gehen. Du brauchst nur einen Namen.') + '</small></div>' +
      '<button type="button" class="ly-link" data-a="einst">⚙ Einstellungen (Textgröße, Vorlesen)</button>' +
      (lehrer ? '<button type="button" class="ly-link" data-a="lehrer">Für Lehrpersonen: eigene Aufgaben</button>' : '') + sprachWahl());
    k.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { platz = +b.dataset.p; gespeichert = wechsle(platz); zeigeTitel(); }; });
    k.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => {
      if (b.dataset.a === 'weiter') { ebeneZu(); ok({ weiter: true }); return; }
      if (b.dataset.a === 'lehrer') { lehrer().then(zeigeTitel); return; }
      if (b.dataset.a === 'einst') { einstPanel(zeigeTitel); return; }
      if (b.dataset.a === 'code') {
        if (gespeichert) { ebeneZu(); ok({ code: true }); return; }
        if (buehne) { buehne.auf(); buehne.waehle(0); }
        const k4 = ebeneAuf('wer', '<h2>Kurz anmelden</h2><p class="ly-leer">Deine Jetons und Belohnungen brauchen einen Spielstand.</p>' +
          '<div class="ly-w-figuren">' + figuren.map((f, i) => '<button type="button" data-f="' + i + '" class="' + (i === 0 ? 'an' : '') + '"><span class="ly-w-bild" style="--o:' + f.oben + ';--h:' + f.haut + ';--r:' + f.haar + '"><i></i></span>' + esc(f.titel) + '</button>').join('') + '</div>' +
          '<label class="ly-w-name">Dein Name im Spiel<input maxlength="16" value="" placeholder="z. B. Sam" autocomplete="off"></label><p class="ly-leer">Du kannst einen ausgedachten Namen nehmen.</p>' +
          '<div class="ly-t-knoepfe"><button type="button" class="ly-btn" data-x="zurueck">Zurück</button><button type="button" class="ly-btn ly-primaer" data-x="ok">Weiter zum Code</button></div>');
        let f4 = 0;
        k4.querySelectorAll('[data-f]').forEach((x) => { x.onclick = () => { f4 = +x.dataset.f; k4.querySelectorAll('[data-f]').forEach((y) => y.classList.toggle('an', y === x)); if (buehne) buehne.waehle(f4); }; });
        const i4 = k4.querySelector('input');
        k4.querySelector('[data-x="zurueck"]').onclick = zeigeTitel;
        k4.querySelector('[data-x="ok"]').onclick = () => { const name = i4.value.replace(/[<>]/g, '').trim().slice(0, 16) || 'Sam'; ebeneZu(); ok({ code: true, neu: true, figur: f4, name }); };
        i4.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') k4.querySelector('[data-x="ok"]').click(); });
        setTimeout(() => i4.focus(), 80);
        return;
      }
      // Belegter Platz: erst nachfragen (auf geteilten Tablets löscht sonst ein Kind den Stand eines anderen)
      const belegt = plaetze ? plaetze()[platz - 1] : null;
      if (b.dataset.a === 'neu' && belegt && !b.dataset.ok) {
        const k3 = ebeneAuf('titel', '<h2>Platz ' + platz + ' ist belegt</h2><p>Spielstand von <b>' + esc(belegt.name) + '</b> (' + (belegt.jetons || 0) + ' Jetons) wird gelöscht.</p>' +
          '<div class="ly-t-knoepfe"><button type="button" class="ly-btn" data-x="nein">Abbrechen</button><button type="button" class="ly-btn ly-primaer" data-x="ja">Ja, neu anfangen</button></div>');
        k3.querySelector('[data-x="nein"]').onclick = zeigeTitel;
        k3.querySelector('[data-x="ja"]').onclick = () => { b.dataset.ok = '1'; b.onclick(); };
        return;
      }
      // Figur und Name
      if (buehne) { buehne.auf(); buehne.waehle(0); }
      const k2 = ebeneAuf('wer', '<button type="button" class="ly-link ly-w-zurueck" data-a="zurueck">‹ Zurück</button><h2>Wer bist du?</h2><div class="ly-w-figuren">' + figuren.map((f, i) => '<button type="button" data-f="' + i + '" class="' + (i === 0 ? 'an' : '') + '"><span class="ly-w-bild" style="--o:' + f.oben + ';--h:' + f.haut + ';--r:' + f.haar + '"><i></i></span>' + esc(f.titel) + '</button>').join('') + '</div>' +
        '<label class="ly-w-name">Dein Name im Spiel<input maxlength="16" value="Sam" autocomplete="off"></label><p class="ly-leer">Du kannst einen ausgedachten Namen nehmen.</p>' +
        // Stufe beim Start: Module (Voie de préparation) oder Technique 7e/6e/5e (Auftrag 25.12.2026)
        // Modul-Anzeige beim Start (Rückmeldung der Schüler 24.11.): Die Fachstunden im Spiel kommen aus dem eigenen Modul.
        '<div class="ly-w-module"><b>Wo lernst du?</b><div class="ly-w-weg"><button type="button" data-weg="mo" class="an"><b>Module</b><small>Voie de préparation · 1 bis 9</small></button><button type="button" data-weg="te"><b>Technique</b><small>7e, 6e oder 5e</small></button></div>' +
        '<small>Nicht sicher? Frag deine Lehrperson. Ändern geht später an deinem Platz in Saal 1.04.</small>' +
        '<div class="ly-w-mreihe ly-w-te" hidden><span>Klasse</span>' + TE_NR.map((n, i) => '<button type="button" data-te="' + n + '" class="' + (i ? '' : 'an') + '">' + stufeKurz(n) + '</button>').join('') + '</div><div class="ly-w-mo">' +
        [['deutsch', 'Deutsch', 9], ['mathe', 'Mathe', 9], ['francais', 'Français', 9]].map(([id, n, max]) => '<div class="ly-w-mreihe" data-m="' + id + '"><span>' + n + '</span>' + Array.from({ length: max }, (_, i) => '<button type="button" data-n="' + (i + 1) + '" class="' + (i ? '' : 'an') + '" aria-label="' + n + ' Modul ' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div>').join('') + '</div></div>' +
        '<button type="button" class="ly-btn ly-primaer" data-a="start">Starten</button>');
      let wahl = 0;
      const nimm = (i) => { wahl = i; k2.querySelectorAll('[data-f]').forEach((y) => y.classList.toggle('an', +y.dataset.f === i)); if (buehne) buehne.waehle(i); };
      k2.querySelectorAll('[data-f]').forEach((x) => { x.onclick = () => nimm(+x.dataset.f); });
      k2.querySelector('[data-a="zurueck"]').onclick = zeigeTitel;
      ebene.onpointerdown = (e) => { if (ebene.dataset.art !== 'wer' || e.target !== ebene || !buehne) return; const i = buehne.beiX(e.clientX / innerWidth); if (i >= 0) nimm(i); };   // Figur direkt antippen
      const module = { deutsch: 1, mathe: 1, francais: 1 };
      let weg = 'mo', te = TE_NR[0];
      k2.querySelectorAll('[data-weg]').forEach((x) => { x.onclick = () => { weg = x.dataset.weg; k2.querySelectorAll('[data-weg]').forEach((y) => y.classList.toggle('an', y === x)); k2.querySelector('.ly-w-te').hidden = weg !== 'te'; k2.querySelector('.ly-w-mo').hidden = weg !== 'mo'; }; });
      k2.querySelectorAll('[data-te]').forEach((x) => { x.onclick = () => { te = +x.dataset.te; k2.querySelectorAll('[data-te]').forEach((y) => y.classList.toggle('an', y === x)); }; });
      k2.querySelectorAll('.ly-w-mo .ly-w-mreihe').forEach((r) => r.querySelectorAll('[data-n]').forEach((x) => { x.onclick = () => { module[r.dataset.m] = +x.dataset.n; r.querySelectorAll('[data-n]').forEach((y) => y.classList.toggle('an', y === x)); }; }));
      const inp = k2.querySelector('input');
      k2.querySelector('[data-a="start"]').onclick = () => { const name = inp.value.replace(/[<>]/g, '').trim().slice(0, 16) || 'Sam'; ebeneZu(); ok({ neu: true, figur: wahl, name, module: weg === 'te' ? { deutsch: te, mathe: te, francais: te } : module }); };
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') k2.querySelector('[data-a="start"]').click(); });
    }; });
   };
   try { if (!localStorage.getItem(EINST)) einstSpeichern(); } catch (e) { /* privat */ }
   zeigeTitel();   // auch beim ersten Mal: zuerst das Titelbild, die Einstellungen stehen dort als Knopf
  });

  ui.ende = ({ leute, freunde = null, brief = null, staerken, entdeckt, gesamt, kap = 1, ueberschrift = 'Geschafft', weiter = '', vorschau = '', frage = '', chronik = [], kern = [], bilder = [] }) => new Promise((ok) => {
    const konfetti = ui.wenigBewegung ? '' : '<div class="ly-konfetti" aria-hidden="true">' + Array.from({ length: 24 }, (_, n) => '<i style="left:' + ((n * 41) % 100) + '%;--d:' + (n % 6) * 0.18 + 's;--f:' + ['#e9734a', '#2fb8a8', '#f2b134', '#5fa0d0', '#e85d75', '#8a7bc8'][n % 6] + ';--r:' + (n * 37 % 360) + 'deg"></i>').join('') + '</div>';
    const k = ebeneAuf('ende', konfetti + '<div class="ly-e-stempel">Kapitel ' + kap + ' ✓</div><h2>' + esc(ueberschrift) + '</h2>' +
      // Rückblick in Bildern: echte Bilder aus dem eigenen Spiel – Grundlage fürs Gespräch mit der Lehrperson
      (bilder.length ? '<div class="ly-e-bilder"><h3>Rückblick in Bildern</h3><div class="ly-e-bild-reihe">' + bilder.map((b, n) => '<figure class="ly-e-bild' + (b.auch ? ' ly-e-auch' : '') + '"><img src="' + esc(b.url) + '" alt="' + esc(b.titel) + '"><figcaption><b>' + (n + 1) + ' · ' + esc(b.titel) + '</b>' + (b.text ? '<small>' + esc(b.text) + '</small>' : '') + '</figcaption></figure>').join('') + '</div></div>' : '') +
      // Schwache Leser: höchstens sechs Kernzeilen, der Rest aufklappbar
      (chronik.length ? (() => { const k = kern.length && kern.length < chronik.length ? kern : chronik, rest = k === chronik ? [] : chronik.filter((t) => !kern.includes(t));
        return '<div class="ly-e-chronik"><h3>' + (kap === 1 ? 'Dein Montag' : 'Deine Woche') + ' – was du entschieden hast</h3><ul>' + k.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
          (rest.length ? '<details class="ly-e-mehr"><summary>Alle Sätze (' + chronik.length + ')</summary><ul>' + rest.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></details>' : '') + '</div>'; })() : '') +
      (brief ? '<div class="ly-e-brief"><span class="ly-j-name" style="--f:' + esc(brief.farbe) + '">' + esc(brief.von) + '</span> schreibt dir: „' + esc(brief.text) + '“</div>' : '') + freundesKreis(freunde) + '<div class="ly-e-spalten"><section><h3>Menschen</h3><ul class="ly-j-leute">' + leute.map((l) => '<li><span class="ly-j-name" style="--f:' + esc(l.farbe) + '">' + esc(l.name) + '</span><span class="ly-herzen">' + '♥'.repeat(Math.max(0, Math.min(5, l.herz))) + '<i>' + '♥'.repeat(5 - Math.max(0, Math.min(5, l.herz))) + '</i></span></li>').join('') + '</ul></section>' +
      '<section><h3>Deine Stärken heute</h3><ul class="ly-j-staerken">' + (staerken.length ? staerken.map((s) => '<li><b>' + esc(s.name) + '</b><small>' + esc(s.text) + '</small></li>').join('') : '<li><small>Heute nix Besonderes. Passiert.</small></li>') + '</ul>' +
      '<p class="ly-leer">Entdeckt: ' + entdeckt + ' von ' + gesamt + ' Orten</p></section></div>' +
      (weiter ? '' : '<p class="ly-e-weiter">Das nächste Kapitel kommt bald.</p>') + (frage ? '<div class="ly-e-frage"><b>💭 Zum Nachdenken – oder fürs Gespräch in der Klasse</b><span>' + esc(frage) + '</span></div>' : '') +
      // Eine Zeile Halt am Ende jedes Kapitels: das Spiel erzählt Schweres – echte Hilfe gibt es echt
      '<p class="ly-e-hilfe">Ist dir so etwas echt passiert? SePAS in der Schule · Kanner- a Jugendtelefon 116 111 (gratis, anonym) · Online: BEE SECURE 8002 1234</p>' + (vorschau ? '<div class="ly-e-vorschau"><b>Nächstes Mal</b><span>' + esc(vorschau) + '</span></div>' : '') + '<div class="ly-t-knoepfe">' +
      (weiter ? '<button type="button" class="ly-btn ly-primaer" data-a="weiter">' + esc(weiter) + '</button>' : '<button type="button" class="ly-btn ly-primaer" data-a="frei">Weiter herumlaufen</button>') +
      '<button type="button" class="ly-btn" data-a="neu">Kapitel nochmal spielen</button></div>');
    k.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { ebeneZu(); ok(b.dataset.a); }; });
  });

  // Freiwurf: Kraft-Balken pendelt, im grünen Bereich drücken. 5 Würfe.
  // Freiwürfe wie in einem Basketball-Spiel: Finger auf den Ball, halten (Wurf-Messer füllt sich), nach oben wischen
  // und loslassen. Richtung des Wischens = Ziel, Loslassen im grünen Streifen = perfekter Wurf („grün“ → Swish).
  // Tastatur: E / Leertaste halten und loslassen (gerade nach vorn). Rückgabe: Treffer von 5.
  // Basketball: modus 'frei' (5 Freiwürfe), 'dreier' (5 Dreier, grüner Streifen schmaler), 'horse' (H-O-R-S-E gegen eine Figur).
  // Rückgabe: Treffer (Zahl); bei 'horse' zusätzlich ui.letzteRunde = { sieg, ich, er }.
  ui.freiwurf = ({ modus = 'frei', gegner = 'Ben' } = {}) => new Promise((ok) => {
    const HORSE = modus === 'horse', DREIER = modus === 'dreier', MAX = HORSE ? 10 : 5;
    const titel = HORSE ? 'H-O-R-S-E gegen ' + esc(gegner) : DREIER ? 'Dreier' : 'Freiwürfe';
    const k = ebeneAuf('spiel', '<h2>' + titel + '</h2><p class="ly-leer">Finger auf den Ball · halten · nach oben wischen · loslassen, wenn der Balken im <b style="color:#3fa66b">grünen Streifen</b> ist.</p>' +
      '<canvas width="520" height="420" class="ly-bb"></canvas><div class="ly-fw-stand"></div>');
    const cv = k.querySelector('canvas'), x = cv.getContext('2d'), stand = k.querySelector('.ly-fw-stand');
    const W = 520, H = 420, KORB = { x: 260, y: 118, r: 26 }, BALL0 = { x: 260, y: 372 };
    const GRUEN = DREIER ? [0.83, 0.89] : [0.8, 0.9];
    let zug = 'ich', ichRein = false, buchI = 0, buchE = 0, erTreffer = 0;
    let wurf = 0, treffer = 0, serie = 0, fertig = false, halten = null, fliegt = null, meldung = '', mT = 0, mF = '#fff', netz = 0, last = performance.now();
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    const meter = (now) => { if (!halten) return 0; const u = (now - halten.t0) / 1000 / 0.95; return u <= 1 ? u : Math.max(0, 1 - (u - 1) * 2.2); };   // füllt sich, fällt danach schnell
    const start = (p) => { if (fliegt || fertig || halten || zug !== 'ich' || wurf >= MAX) return; halten = { t0: performance.now(), x0: p.x, y0: p.y, x: p.x, y: p.y }; };
    const los = () => {
      if (!halten) return;
      const now = performance.now(), m = meter(now);
      const dx = halten.x - halten.x0, dy = halten.y0 - halten.y, lang = Math.hypot(dx, dy);
      const ziel = lang > 25 ? Math.max(-1, Math.min(1, dx / Math.max(60, dy))) : 0;   // Wisch-Richtung; ohne Wischen: gerade
      halten = null; wurf++;
      const zeit = m >= GRUEN[0] && m <= GRUEN[1] ? 0 : m < GRUEN[0] ? (m - GRUEN[0]) : (m - GRUEN[1]);   // <0 zu früh, >0 zu spät
      const fehler = (Math.abs(zeit) * 2.2 + Math.abs(ziel) * 1.1) * (DREIER ? 1.25 : 1);
      let art;
      if (fehler < 0.06) art = 'swish'; else if (fehler < 0.22) art = Math.random() < 0.62 - fehler ? 'ring-rein' : 'ring-raus'; else if (fehler < 0.45) art = 'ring-raus'; else art = 'daneben';
      const rein = art === 'swish' || art === 'ring-rein';
      if (rein) { treffer++; serie++; } else serie = 0;
      ichRein = rein;
      fliegt = { u: 0, wer: 'ich', art, ziel, kurz: zeit < -0.25, lang: zeit > 0.2, rein, tipp: zeit < 0 ? 'Zu früh losgelassen' : zeit > 0 ? 'Zu spät losgelassen' : Math.abs(ziel) > 0.2 ? (ziel < 0 ? 'Zu weit links' : 'Zu weit rechts') : '' };
    };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); start(pos(e)); });
    cv.addEventListener('pointermove', (e) => { if (halten) { const p = pos(e); halten.x = p.x; halten.y = p.y; } });
    cv.addEventListener('pointerup', (e) => { e.preventDefault(); los(); });
    cv.addEventListener('pointercancel', () => { halten = null; });
    const runter = (e) => { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) start({ x: BALL0.x, y: BALL0.y }); } };
    const hoch = (e) => { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); los(); } };
    document.addEventListener('keydown', runter, true); document.addEventListener('keyup', hoch, true);
    const WORT = 'HORSE';
    const zeige = () => { stand.textContent = HORSE ? 'Runde ' + Math.min(MAX, wurf + (zug === 'ich' && !fliegt ? 1 : 0)) + ' · Du: ' + (WORT.slice(0, buchI) || '–') + ' · ' + gegner + ': ' + (WORT.slice(0, buchE) || '–')
      : 'Wurf ' + Math.min(MAX, wurf + (fliegt ? 0 : 1)) + ' von ' + MAX + ' · Treffer: ' + treffer + (serie >= 2 ? ' · Serie ' + serie + ' 🔥' : ''); };
    const gegnerWurf = () => {
      const r = Math.random(), art = r < 0.34 ? 'swish' : r < 0.55 ? 'ring-rein' : r < 0.8 ? 'ring-raus' : 'daneben';
      const rein = art === 'swish' || art === 'ring-rein'; if (rein) erTreffer++;
      fliegt = { u: 0, wer: 'gegner', art, ziel: (Math.random() - 0.5) * (rein ? 0.1 : 0.5), rein, tipp: '' };
    };
    const ende = () => { fertig = true; setTimeout(() => { document.removeEventListener('keydown', runter, true); document.removeEventListener('keyup', hoch, true); ebeneZu(); if (HORSE) ui.letzteRunde = { sieg: buchE > buchI, ich: buchI, er: buchE }; ok(treffer); }, HORSE ? 1800 : 900); };
    // Zeichnen: Blick von hinten auf den Korb (Feld in Perspektive)
    const feld = () => {
      const g = x.createLinearGradient(0, 160, 0, H); g.addColorStop(0, '#c9874f'); g.addColorStop(1, '#e0a066'); x.fillStyle = '#2b3245'; x.fillRect(0, 0, W, 170); x.fillStyle = '#9a6a45'; x.fillRect(0, 170, W, H - 170);
      x.fillStyle = '#39415a'; for (let i = 0; i < 9; i++) x.fillRect(i * 62, 120 + (i % 2) * 6, 40, 50);   // Zuschauer-Schatten
      x.fillStyle = g; x.beginPath(); x.moveTo(0, H); x.lineTo(W, H); x.lineTo(W * 0.78, 170); x.lineTo(W * 0.22, 170); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(W * 0.34, 170); x.lineTo(W * 0.24, H); x.moveTo(W * 0.66, 170); x.lineTo(W * 0.76, H); x.stroke();   // Zone
      if (DREIER) { x.beginPath(); x.ellipse(W / 2, 175, 230, 205, 0, 0.12, Math.PI - 0.12); x.stroke(); }   // Dreierlinie
      else { x.beginPath(); x.ellipse(W / 2, 330, 92, 26, 0, 0, Math.PI * 2); x.stroke();   // Freiwurf-Kreis
        x.beginPath(); x.moveTo(W * 0.27, 330); x.lineTo(W * 0.73, 330); x.stroke(); }
      // Brett, Korb, Netz
      x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(KORB.x - 64, 42, 128, 80); x.strokeStyle = '#d6452f'; x.lineWidth = 3; x.strokeRect(KORB.x - 64, 42, 128, 80); x.strokeRect(KORB.x - 22, 78, 44, 32);
      x.fillStyle = '#9aa3ad'; x.fillRect(KORB.x - 4, 122, 8, 50);
    };
    const korbVorn = () => {
      x.strokeStyle = '#e9573a'; x.lineWidth = 4; x.beginPath(); x.ellipse(KORB.x, KORB.y, KORB.r, 7, 0, 0, Math.PI); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1.5; const s = netz > 0 ? Math.sin(netz * 20) * 3 * netz : 0;
      for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(KORB.x + i * 6, KORB.y + 4); x.lineTo(KORB.x + i * 3.2 + s, KORB.y + 30 + netz * 6); x.stroke(); }
      x.beginPath(); x.moveTo(KORB.x - 22, KORB.y + 14); x.lineTo(KORB.x + 22, KORB.y + 14); x.moveTo(KORB.x - 15, KORB.y + 24); x.lineTo(KORB.x + 15, KORB.y + 24); x.stroke();
    };
    const korbHinten = () => { x.strokeStyle = '#c4442c'; x.lineWidth = 4; x.beginPath(); x.ellipse(KORB.x, KORB.y, KORB.r, 7, 0, Math.PI, Math.PI * 2); x.stroke(); };
    const ball = (bx, by, r, dreh = 0) => {
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(bx, Math.max(by + r * 0.9, 180), r * 0.9, r * 0.25, 0, 0, 7); if (by > 170) x.fill();
      const g = x.createRadialGradient(bx - r * 0.35, by - r * 0.35, r * 0.2, bx, by, r); g.addColorStop(0, '#f3a25a'); g.addColorStop(1, '#c75f1e');
      x.fillStyle = g; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill();
      x.strokeStyle = '#5a2a0e'; x.lineWidth = Math.max(1, r * 0.09); x.beginPath(); x.arc(bx, by, r, 0, 7); x.stroke();
      x.beginPath(); x.ellipse(bx, by, r * Math.abs(Math.cos(dreh)), r, 0, 0, 7); x.moveTo(bx - r, by); x.lineTo(bx + r, by); x.stroke();
    };
    const draw = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      x.clearRect(0, 0, W, H); feld(); korbHinten();
      let vorn = true;
      if (fliegt) {
        const f = fliegt; if (!f.t0) f.t0 = now; f.u = Math.min(1.6, (now - f.t0) / 1000 * (f.wer === 'gegner' ? 1.25 : 1.05));   // nach Uhrzeit, nicht nach Bildern: auch auf langsamen Geräten gleich schnell
        const u = Math.min(1, f.u), zielX = KORB.x + f.ziel * 90 + (f.art === 'ring-raus' ? (f.ziel >= 0 ? 10 : -10) : 0);
        const endY = f.kurz ? KORB.y + 40 : f.lang ? KORB.y - 30 : KORB.y;
        let bx = BALL0.x + (zielX - BALL0.x) * u, by = BALL0.y + (endY - BALL0.y) * u - Math.sin(u * Math.PI) * 190;
        const r = 26 - u * 15;
        if (f.u > 1) {   // nach dem Korb
          const v = f.u - 1;
          if (f.rein) { bx = zielX; by = KORB.y + v * 160; vorn = false; if (!f.netz) { f.netz = 1; netz = 1; } }
          else if (f.art === 'ring-raus') { bx = zielX + (f.ziel >= 0 ? 1 : -1) * v * 140; by = KORB.y - Math.sin(v * 5) * 30 + v * 120; }
          else { bx = zielX + f.ziel * v * 40; by = endY + v * 220; }
        }
        if (f.u > 1 && !f.gemeldet) {
          f.gemeldet = true;
          meldung = f.art === 'swish' ? 'SWISH! 💚' : f.art === 'ring-rein' ? 'Drin! (über den Ring)' : f.art === 'ring-raus' ? 'Ring … raus.' : 'Daneben';
          if (f.wer === 'gegner') meldung = gegner + ': ' + (f.rein ? 'drin.' : 'daneben.');
          if (!f.rein && f.tipp) meldung += ' · ' + f.tipp;
          mF = f.art === 'swish' ? '#3fa66b' : f.rein ? '#f2b134' : '#ffffff'; mT = 1.6; zeige();
        }
        if (vorn) { korbVorn(); ball(bx, by, Math.max(9, r), u * 9); } else { ball(bx, by, 11, u * 9); korbVorn(); }
        if (f.u >= 1.6) {
          fliegt = null;
          if (!HORSE) { zeige(); if (wurf >= MAX) ende(); }
          else if (f.wer === 'ich') { zug = 'gegner'; zeige(); setTimeout(() => { if (!fertig) gegnerWurf(); }, 450); }
          else {
            if (ichRein && !f.rein) buchE++; else if (!ichRein && f.rein) buchI++;
            zug = 'ich'; zeige();
            if (buchI >= 5 || buchE >= 5 || wurf >= MAX) { meldung = buchE > buchI ? 'Gewonnen! 🏆' : buchI > buchE ? gegner + ' gewinnt.' : 'Unentschieden.'; mF = '#f2b134'; mT = 2; ende(); }
          }
        }
      } else {
        korbVorn();
        const lift = halten ? Math.min(14, (now - halten.t0) / 40) : 0;
        if (HORSE && zug === 'gegner') { x.fillStyle = 'rgba(255,255,255,.9)'; x.font = 'bold 16px system-ui'; x.textAlign = 'center'; x.fillText(gegner + ' ist dran …', W / 2, H - 10); }
        ball(BALL0.x + (halten ? Math.max(-30, Math.min(30, (halten.x - halten.x0) * 0.2)) : 0), BALL0.y - lift, 26);
        // Wurf-Messer rechts neben dem Ball
        const m = meter(now), mx = BALL0.x + 52, my = BALL0.y - 70;
        x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(mx, my, 14, 90);
        x.fillStyle = '#3fa66b'; x.fillRect(mx, my + (1 - GRUEN[1]) * 90, 14, (GRUEN[1] - GRUEN[0]) * 90);
        x.fillStyle = m >= GRUEN[0] && m <= GRUEN[1] ? '#7CFC9A' : '#ffffff'; x.fillRect(mx - 3, my + (1 - m) * 90 - 2, 20, 4);
        if (halten) { x.strokeStyle = 'rgba(255,255,255,.6)'; x.setLineDash([6, 6]); x.lineWidth = 2; x.beginPath(); x.moveTo(halten.x0, halten.y0); x.lineTo(halten.x, halten.y); x.stroke(); x.setLineDash([]); }
        else if (!fertig) { x.fillStyle = 'rgba(255,255,255,.85)'; x.font = 'bold 14px system-ui'; x.textAlign = 'center'; x.fillText('Ball halten und nach oben wischen', W / 2, H - 8); }
      }
      netz = Math.max(0, netz - dt * 1.4);
      if (mT > 0) { mT -= dt; x.save(); x.translate(W / 2, 205); x.rotate(-0.05); x.font = '900 30px system-ui'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#1b1d26'; x.strokeText(meldung, 0, 0); x.fillStyle = mF; x.fillText(meldung, 0, 0); x.restore(); }
      cv.dataset.bereit = !fliegt && !halten && !fertig && zug === 'ich' ? '1' : ''; cv.dataset.wurf = wurf; cv.dataset.zustand = zug + '|' + (fliegt ? fliegt.wer + ':' + fliegt.u.toFixed(2) : '-') + '|' + (halten ? 'h' : '') + '|' + Math.round(now);
      if (!fertig || mT > 0) requestAnimationFrame(draw);
    };
    zeige(); requestAnimationFrame(draw);
  });

  ui.tischtennis = ({ gegner = '' } = {}) => new Promise((ok) => {
    const k = ebeneAuf('spiel', '<h2>Tischtennis' + (gegner ? ' mit ' + esc(gegner) : '') + '</h2><p class="ly-leer">Tippe (oder <kbd>E</kbd>), wenn der Ball im hellen Feld vor deinem Schläger ist.</p>' +
      '<canvas width="520" height="300"></canvas><div class="ly-fw-stand"></div><button type="button" class="ly-btn ly-primaer ly-fw-wurf">Schlagen</button>');
    const cv = k.querySelector('canvas'), x = cv.getContext('2d'), stand = k.querySelector('.ly-fw-stand'), btn = k.querySelector('.ly-fw-wurf');
    const ZONE = [34, 104];
    let bx = 470, by = 150, vx = -260, vy = 60, ballwechsel = 0, best = 0, baelle = 3, pause = 0.8, fertig = false, last = performance.now(), meldung = '', mT = 0, schlag = 0;
    const zeige = () => { stand.textContent = 'Ballwechsel: ' + ballwechsel + ' · Bester: ' + best + ' · Bälle: ' + '●'.repeat(baelle) + '○'.repeat(3 - baelle); };
    const neu = () => { bx = 470; by = 90 + Math.random() * 120; vx = -260; vy = (Math.random() - 0.5) * 140; ballwechsel = 0; pause = 0.9; };
    const fehler = (t) => { meldung = t; mT = 1.2; baelle--; zeige(); if (baelle <= 0) { fertig = true; setTimeout(() => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(best); }, 900); } else neu(); };
    const draw = (now) => {
      const dt = Math.min(0.25, (now - last) / 1000); last = now;   // Echtzeit, auch auf langsamen Geräten
      if (!fertig && pause <= 0) {
        bx += vx * dt; by += vy * dt;
        if (by < 40 || by > 260) { vy = -vy; by = Math.max(40, Math.min(260, by)); }
        if (vx > 0 && bx > 478) { vx = -Math.abs(vx); vy = (Math.random() - 0.5) * 220; }   // das Gegenüber spielt zurück
        if (vx < 0 && bx < 22) fehler('Vorbei!');
      } else pause -= dt;
      schlag = Math.max(0, schlag - dt * 4); mT -= dt;
      x.clearRect(0, 0, 520, 300);
      x.fillStyle = '#2f6b57'; x.fillRect(20, 30, 480, 240); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.strokeRect(20, 30, 480, 240);
      x.beginPath(); x.moveTo(20, 150); x.lineTo(500, 150); x.lineWidth = 1.5; x.stroke();
      x.fillStyle = '#2b2b33'; x.fillRect(258, 22, 4, 256);   // Netz
      x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(ZONE[0], 30, ZONE[1] - ZONE[0], 240);
      const py = Math.max(60, Math.min(240, by));
      x.fillStyle = '#d9523c'; x.beginPath(); x.ellipse(28 + schlag * 14, py, 9, 26, 0, 0, 7); x.fill();      // dein Schläger
      x.fillStyle = '#2f6db0'; x.beginPath(); x.ellipse(492, Math.max(60, Math.min(240, by)), 9, 26, 0, 0, 7); x.fill();
      x.fillStyle = '#fff6e0'; x.beginPath(); x.arc(bx, by, 8, 0, 7); x.fill();
      if (mT > 0) { x.fillStyle = '#ffffff'; x.font = 'bold 30px system-ui'; x.textAlign = 'center'; x.fillText(meldung, 260, 160); }
      if (!fertig || mT > 0) requestAnimationFrame(draw);
    };
    const schlagen = () => {
      if (fertig || pause > 0) return;
      schlag = 1;
      if (vx < 0 && bx >= ZONE[0] && bx <= ZONE[1]) {
        ballwechsel++; best = Math.max(best, ballwechsel);
        vx = Math.min(900, Math.abs(vx) * 1.07); vy = (by - 150) * 1.6 + (Math.random() - 0.5) * 80;
        meldung = ballwechsel % 5 === 0 ? ballwechsel + '!' : ''; mT = meldung ? 0.8 : 0; zeige();
      } else if (vx < 0 && bx > ZONE[1] && bx < 200) fehler('Zu früh!');
    };
    const taste = (e) => { if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); schlagen(); } };
    btn.onclick = schlagen; cv.onpointerdown = schlagen;
    document.addEventListener('keydown', taste, true);
    zeige(); requestAnimationFrame(draw);
  });

  // Bandprobe (Musikraum): Ayla spielt Bass, du trommelst. Drei Spuren – Kick, Snare, Becken. Noten fallen,
  // tippen, wenn sie auf der Linie sind (Tasten 1/2/3, A/S/D, Pfeile; E = Snare). Ton mit WebAudio, ohne Dateien.
  // Bewertet wird nur gegen dich selbst. Rückgabe: { treffer, gesamt, combo }
  ui.bandprobe = () => new Promise((ok) => {
    const SP = [{ n: 'Kick', f: '#e9734a', w: 'BUMM' }, { n: 'Snare', f: '#4f88c8', w: 'TSCHAK' }, { n: 'Becken', f: '#e9c46a', w: 'TSSS' }];
    const k = ebeneAuf('spiel', '<h2>Bandprobe mit Ayla</h2><p class="ly-leer">Tippe die Spur, wenn der Punkt auf der Linie ist. <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> oder <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>.</p>' +
      '<canvas width="520" height="330"></canvas><div class="ly-fw-stand"></div><div class="ly-bp-knoepfe">' + SP.map((x, i) => '<button type="button" class="ly-btn" data-sp="' + i + '" style="--f:' + x.f + '">' + x.n + '</button>').join('') + '</div>' +
      '<button type="button" class="ly-link" data-a="stopp">Aufhören</button>');
    const cv = k.querySelector('canvas'), x = cv.getContext('2d'), stand = k.querySelector('.ly-fw-stand');
    let ctx = null; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ctx = null; }
    // Zeit über die normale Uhr (läuft immer); Töne werden in die Ton-Uhr umgerechnet
    const jetzt = () => performance.now() / 1000;
    const tAud = (t) => (ctx ? ctx.currentTime + Math.max(0, t - jetzt()) : 0);
    const BPM = 96, B = 60 / BPM, TAKTE = 14, LINIE = 270, VOR = 1.6;   // VOR: so viele Sekunden sieht man eine Note kommen
    // Muster je Takt (8 Achtel): Teil A nur Bass+Snare, Teil B mit Becken, Teil C kleine Wirbel
    const noten = [];
    for (let t = 0; t < TAKTE; t++) {
      const teil = t < 4 ? 'A' : t < 9 ? 'B' : t < 12 ? 'C' : 'B';
      for (let a = 0; a < 8; a++) {
        const zeit = (t * 8 + a) * B / 2;
        if (a === 0 || a === 4 || (teil !== 'A' && a === 5 && t % 2)) noten.push({ zeit, sp: 0 });
        if (a === 2 || a === 6) noten.push({ zeit, sp: 1 });
        if (teil === 'C' && a === 7) noten.push({ zeit, sp: 1 });
        if (teil !== 'A' && (a === 1 || a === 3 || (teil === 'C' && a === 5))) noten.push({ zeit, sp: 2 });
      }
    }
    noten.forEach((n) => { n.st = null; });
    const ENDE = TAKTE * 4 * B + 1.2;
    let start = jetzt() + 1.8, treffer = 0, combo = 0, best = 0, fertig = false, meldung = '', mT = 0, mF = '#fff', blitz = [0, 0, 0];
    // Ton: Ayla am Bass (eigenes kleines Motiv), dazu deine Trommeln
    const ton = (f, t, d, typ, v) => { if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.05); };
    const rausch = (t, d, v, hp) => { if (!ctx) return; const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const q = ctx.createBufferSource(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = hp; q.buffer = b; g.gain.value = v; q.connect(fl); fl.connect(g); g.connect(ctx.destination); q.start(t); };
    const trommel = (sp, t = ctx ? ctx.currentTime : 0) => { if (sp === 0) { ton(110, t, 0.18, 'sine', 0.6); ton(55, t, 0.25, 'sine', 0.5); } else if (sp === 1) { rausch(t, 0.14, 0.35, 900); ton(190, t, 0.08, 'triangle', 0.2); } else rausch(t, 0.06, 0.18, 6000); };
    const BASS = [55, 55, 65.4, 73.4, 49, 49, 58.3, 65.4];   // Aylas Motiv (A, A, C, D | G, G, Bb, C)
    if (ctx) for (let t = 0; t < TAKTE; t++) for (let a = 0; a < 4; a++) { const f = BASS[(t % 2) * 4 + a]; ton(f, tAud(start + (t * 4 + a) * B), B * 0.9, 'sawtooth', 0.09); ton(f * 2, tAud(start + (t * 4 + a) * B), B * 0.6, 'triangle', 0.05); }
    if (ctx) for (let i = 0; i < 4; i++) rausch(tAud(start - 1.6 + i * 0.4), 0.04, 0.25, 4000);   // Einzählen: tick tick tick tick
    const zeige = () => { stand.textContent = 'Treffer: ' + treffer + ' von ' + noten.length + ' · Serie: ' + combo + ' · beste Serie: ' + best; };
    const schluss = () => {
      if (fertig) return; fertig = true;
      document.removeEventListener('keydown', taste, true);
      setTimeout(() => { try { ctx && ctx.close(); } catch (e) { /* egal */ } ebeneZu(); ok({ treffer, gesamt: noten.length, combo: best }); }, 700);
    };
    const schlag = (sp) => {
      if (fertig) return;
      trommel(sp); blitz[sp] = 1;
      const t = jetzt() - start;
      let n = null, dbest = 0.22;
      for (const q of noten) if (q.sp === sp && !q.st) { const d = Math.abs(q.zeit - t); if (d < dbest) { dbest = d; n = q; } }
      if (n) { n.st = dbest < 0.09 ? 'sauber' : 'ok'; treffer++; combo++; best = Math.max(best, combo); meldung = SP[sp].w + (n.st === 'sauber' ? '!' : ''); mF = SP[sp].f; mT = 0.5; }
      else { combo = 0; }
      zeige();
    };
    const taste = (e) => {
      const m = { Digit1: 0, KeyA: 0, ArrowLeft: 0, Digit2: 1, KeyS: 1, ArrowDown: 1, KeyE: 1, Space: 1, Digit3: 2, KeyD: 2, ArrowRight: 2 }[e.code];
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); schluss(); return; }
      if (m === undefined) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) schlag(m);
    };
    document.addEventListener('keydown', taste, true);
    k.querySelectorAll('[data-sp]').forEach((b) => { b.onpointerdown = (e) => { e.preventDefault(); schlag(+b.dataset.sp); }; });
    cv.onpointerdown = (e) => { const r = cv.getBoundingClientRect(); schlag(Math.max(0, Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3)))); };
    k.querySelector('[data-a="stopp"]').onclick = schluss;
    const BR = 520 / 3;
    const draw = () => {
      const t = jetzt() - start;
      x.clearRect(0, 0, 520, 330);
      x.fillStyle = '#23262f'; x.fillRect(0, 0, 520, 330);
      for (let i = 0; i < 3; i++) {
        x.fillStyle = i % 2 ? '#2a2e39' : '#262a34'; x.fillRect(i * BR, 0, BR, 330);
        if (blitz[i] > 0) { x.fillStyle = 'rgba(255,255,255,' + (blitz[i] * 0.18) + ')'; x.fillRect(i * BR, 0, BR, 330); blitz[i] = Math.max(0, blitz[i] - 0.08); }
        x.fillStyle = SP[i].f; x.globalAlpha = 0.9; x.beginPath(); x.arc(i * BR + BR / 2, LINIE, 24, 0, 7); x.lineWidth = 4; x.strokeStyle = SP[i].f; x.stroke(); x.globalAlpha = 1;
        x.fillStyle = '#ffffff99'; x.font = 'bold 13px system-ui'; x.textAlign = 'center'; x.fillText(SP[i].n, i * BR + BR / 2, 318);
      }
      x.fillStyle = '#ffffff55'; x.fillRect(0, LINIE - 1, 520, 2);
      for (const n of noten) {
        const d = n.zeit - t;
        if (!n.st && d < -0.22) { n.st = 'weg'; combo = 0; zeige(); }
        if (n.st || d > VOR || d < -0.3) continue;
        const y = LINIE - d / VOR * (LINIE + 20);
        x.fillStyle = SP[n.sp].f; x.beginPath(); x.arc(n.sp * BR + BR / 2, y, 17, 0, 7); x.fill();
        x.strokeStyle = '#1b1d26'; x.lineWidth = 3; x.stroke();
      }
      if (t < 0) { x.fillStyle = '#fff'; x.font = 'bold 34px system-ui'; x.textAlign = 'center'; x.fillText(String(Math.min(4, Math.ceil(-t / 0.4))), 260, 150); }
      if (mT > 0) { x.save(); x.translate(260, 120); x.rotate(-0.08); x.font = '900 40px system-ui'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#1b1d26'; x.strokeText(meldung, 0, 0); x.fillStyle = mF; x.fillText(meldung, 0, 0); x.restore(); mT -= 0.016; }
      if (combo >= 8) { x.fillStyle = '#ffd166'; x.font = 'bold 16px system-ui'; x.textAlign = 'left'; x.fillText('Serie ' + combo, 12, 24); }
      if (t > ENDE) { schluss(); return; }
      if (!fertig) requestAnimationFrame(draw);
    };
    if (/[?&]test/.test(location.search)) window.__band = { start: () => start, noten };   // nur für Tests
    zeige(); requestAnimationFrame(draw);
  });

  // Handy: Klassenchat. Nachrichten kommen nacheinander („… tippt“), mit Reaktionen und „gelesen von N“.
  // n: { wer, text, bild?, reakt?: '😂 4', system?: true } · opts: { titel, gelesen, tempo } · E/Knopf = Handy weg (zeigt sofort alles)
  ui.handy = (nachrichten, opts = {}) => new Promise((ok) => {
    const titel = opts.titel || '7P2 Klasse 💬';
    const k = ebeneAuf('handy', '<div class="ly-h-kopf">' + esc(titel) + '<small>' + (opts.mitglieder ? esc(opts.mitglieder) + ' Mitglieder' : 'online') + '</small></div><div class="ly-h-verlauf" aria-live="polite"></div>' +
      '<div class="ly-h-tippt" hidden></div>' + (opts.antworten && opts.antworten.length ? '<div class="ly-h-antw"><div class="ly-h-antw-t">✍️ Du kannst noch schreiben</div>' + opts.antworten.map((x, j) => '<button type="button" data-antw="' + j + '"><b>An ' + esc(x.an) + '</b><span>„' + esc(x.text) + '“</span></button>').join('') + '</div>' : '') +
      '<button type="button" class="ly-btn ly-primaer" data-a="weg">Handy weg <kbd>E</kbd></button>');
    const verlauf = k.querySelector('.ly-h-verlauf'), tippt = k.querySelector('.ly-h-tippt');
    const msg = (n) => n.system ? '<div class="ly-h-sys">' + esc(n.text) + '</div>'
      : '<div class="ly-h-msg' + (n.ich ? ' ich' : '') + '"><b>' + esc(n.wer) + '</b>' + (n.bild ? '<div class="ly-h-bild" aria-label="Foto">📷 Foto</div>' : '') + '<span>' + esc(n.text) + '</span>' + (n.reakt ? '<i class="ly-h-reakt">' + esc(n.reakt) + '</i>' : '') + '</div>';
    let i = 0, zu = false, timer = null;
    const fuss = () => { if (opts.gelesen) verlauf.insertAdjacentHTML('beforeend', '<div class="ly-h-gelesen">Gelesen von ' + esc(String(opts.gelesen)) + '</div>'); };
    const alles = () => { clearTimeout(timer); tippt.hidden = true; while (i < nachrichten.length) verlauf.insertAdjacentHTML('beforeend', msg(nachrichten[i++])); if (!verlauf.querySelector('.ly-h-gelesen')) fuss(); };
    const naechste = () => {
      if (zu) return;
      if (i >= nachrichten.length) { tippt.hidden = true; fuss(); return; }
      const n = nachrichten[i];
      if (!n.system && n.wer) { tippt.hidden = false; tippt.textContent = n.wer + ' tippt …'; }
      timer = setTimeout(() => { if (zu) return; tippt.hidden = true; verlauf.insertAdjacentHTML('beforeend', msg(n)); i++; verlauf.scrollTop = verlauf.scrollHeight; timer = setTimeout(naechste, 600 * (opts.tempo || 1)); }, (n.system ? 700 : 900 + Math.min(2200, (n.text || '').length * 45)) * (opts.tempo || 1));   // langsamer: Rückmeldung der Schüler (zu schnell zum Lesen)
    };
    // Erster Druck zeigt den Rest (damit niemand Story-Nachrichten verpasst), zweiter Druck legt das Handy weg
    const fertig = () => {
      if (i < nachrichten.length) { zu = true; alles(); verlauf.scrollTop = verlauf.scrollHeight; k.querySelector('[data-a="weg"]').innerHTML = 'Fertig gelesen <kbd>E</kbd>'; return; }
      zu = true; alles(); document.removeEventListener('keydown', taste, true); ebeneZu(); ok();
    };
    const taste = (e) => { if (!ebene.contains(k)) { document.removeEventListener('keydown', taste, true); return; } if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); fertig(); } };
    document.addEventListener('keydown', taste, true);
    k.querySelector('[data-a="weg"]').onclick = fertig;
    k.querySelectorAll('[data-antw]').forEach((b) => { b.onclick = () => { zu = true; clearTimeout(timer); document.removeEventListener('keydown', taste, true); ebeneZu(); ok({ antwort: +b.dataset.antw }); }; });
    if (ui.wenigBewegung || opts.sofort) { alles(); setTimeout(() => { verlauf.scrollTop = verlauf.scrollHeight; }, 30); } else naechste();
  });

  // Einlösen bei einer Figur: Liste mit Preis; Besitz ist markiert. Rückgabe: gewähltes Ding oder null
  ui.laden = ({ wer, dinge, besitz, jetons }) => new Promise((ok) => {
    const k = ebeneAuf('laden', '<div class="ly-t-kicker">Bei ' + esc(wer) + '</div><h2>Du hast ' + jetons + ' Jeton' + (jetons === 1 ? '' : 's') + '</h2><div class="ly-d-optionen">' +
      dinge.map((d, i) => { const hab = besitz.includes(d.id), geht = !hab && d.preis <= jetons;
        return '<button type="button" data-l="' + i + '"' + (geht ? '' : ' disabled') + '><kbd>' + (hab ? '✓' : d.preis) + '</kbd><span>' + esc(d.name) + (hab ? ' · hast du' : geht ? '' : ' · später') + '</span></button>'; }).join('') +
      '<button type="button" data-l="-1"><kbd>✕</kbd><span>Nichts. Ich spar.</span></button></div>');
    const taste = (e) => { if (e.code === 'KeyE' || e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); fertig(null); } };
    const fertig = (d) => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(d); };
    document.addEventListener('keydown', taste, true);
    k.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => fertig(+b.dataset.l >= 0 ? dinge[+b.dataset.l] : null); });
  });

  // Spind 117: eigener Ort. Zeigt Sticker, Lampe, Decks, Songs. Rückgabe: angeklicktes Ding (Song abspielen, Deck/Lampe wählen) oder null
  ui.spind = ({ dinge, lampe, deck, jetons, gesamt, lernkarten, anhaenger = null }) => new Promise((ok) => {
    const nach = (art) => dinge.filter((d) => d.art === art);
    const st = nach('sticker'), so = nach('song'), de = nach('deck'), la = nach('lampe'), an = nach('anhaenger');
    const k = ebeneAuf('spind', '<div class="ly-spind" style="--lampe:' + esc(lampe || '#fff4d6') + '"><div class="ly-t-kicker">Spind 117</div>' +
      '<h2>Deins.</h2><div class="ly-spind-tuer">' + (st.length ? st.map((d) => '<span class="ly-sticker" title="' + esc(d.name) + '">' + d.wert + '</span>').join('') : '<small>Noch keine Sticker. Lina hat welche.</small>') + '</div>' +
      '<p class="ly-leer">Jetons: <b>' + jetons + '</b> · insgesamt verdient: ' + gesamt + ' · Lernkarten: ' + lernkarten + '</p>' +
      '<div class="ly-d-optionen">' +
      an.map((d) => '<button type="button" data-d="' + esc(d.id) + '" class="ly-spind-baer">' + BAER_SVG + '<span>' + esc(d.name) + (d.wert === anhaenger ? ' · hängt an dir ✓' : ' · anhängen') + '</span></button>').join('') +
      so.map((d) => '<button type="button" data-d="' + esc(d.id) + '"><kbd>♪</kbd><span>' + esc(d.name) + '</span></button>').join('') +
      de.map((d) => '<button type="button" data-d="' + esc(d.id) + '"><kbd style="background:' + esc(d.wert) + '"></kbd><span>' + esc(d.name) + (d.wert === deck ? ' · aufs Brett ✓' : ' · aufs Brett') + '</span></button>').join('') +
      la.map((d) => '<button type="button" data-d="' + esc(d.id) + '"><kbd style="background:' + esc(d.wert) + '"></kbd><span>' + esc(d.name) + (d.wert === lampe ? ' · an ✓' : ' · anmachen') + '</span></button>').join('') +
      '<button type="button" data-d="spiegel"><kbd>🪞</kbd><span>Spiegel: Aussehen ändern</span></button>' +
      '<button type="button" data-d="garderobe"><kbd>👕</kbd><span>Garderobe: Belohnungen anziehen</span></button>' +
      '<button type="button" data-d=""><kbd>✕</kbd><span>Zumachen</span></button></div>' +
      (dinge.length ? '' : '<p class="ly-leer">Turnbeutel, Mathebuch, eine sehr alte Banane. Jetons kriegst du am Platz. Tauschen bei Kenan, Lina, Ayla und Chiara.</p>') + '</div>');
    const fertig = (d) => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(d); };
    const taste = (e) => { if (e.code === 'KeyE' || e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); fertig(null); } };
    document.addEventListener('keydown', taste, true);
    k.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => fertig(b.dataset.d === 'spiegel' || b.dataset.d === 'garderobe' ? { art: b.dataset.d } : (dinge.find((d) => d.id === b.dataset.d) || null)); });
  });

  // Editor (Spiegel im Spind): Hautton, Haare, Frisur, Kopfbedeckung (auch Kopftuch), Brille, Oberteil. Rückgabe: Aussehen oder null
  ui.editor = ({ aussehen }) => new Promise((ok) => {
    const a = { haut: aussehen.haut, haar: aussehen.haar, frisur: aussehen.frisur || null, kopf: aussehen.kopf || null, kopfFarbe: aussehen.kopfFarbe || null, brille: aussehen.brille || null, oben: aussehen.oben };
    const HAUT = ['#f6d7bd', '#eec09a', '#d8a982', '#c68e64', '#9b6a45', '#7a4e32', '#5a3826'];
    const HAAR = ['#1b1410', '#3a2a1c', '#6b4e3a', '#a0522d', '#d9b36a', '#c9c9c9', '#3f5fbf', '#c0392b'];
    const OBEN = ['#2f4f45', '#d9693f', '#e9c46a', '#4f88c8', '#9b7bc8', '#e85d75', '#3a3f4b', '#f2f2f2'];
    const FRISUR = [[null, 'Kurz'], ['locken', 'Locken'], ['bob', 'Bob'], ['dutt', 'Dutt'], ['flechtzoepfe', 'Zöpfe'], ['stachel', 'Stacheln'], ['lang', 'Lang'], ['kopftuch', 'Kopftuch']];
    const KOPF = [[null, 'Nichts'], ['cap', 'Cap'], ['muetze', 'Mütze'], ['stirnband', 'Stirnband']];
    const farben = (name, liste, wert) => '<div class="ly-ed-reihe"><span>' + name + '</span>' + liste.map((c) => '<button type="button" class="ly-ed-farbe' + (c === wert ? ' an' : '') + '" data-f="' + name + '" data-w="' + c + '" style="background:' + c + '" aria-label="' + name + ' ' + c + '"></button>').join('') + '</div>';
    const wahl = (name, liste, wert) => '<div class="ly-ed-reihe"><span>' + name + '</span>' + liste.map(([w, t]) => '<button type="button" class="ly-ed-wort' + (w === wert ? ' an' : '') + '" data-f="' + name + '" data-w="' + (w || '') + '">' + t + '</button>').join('') + '</div>';
    const zeig = () => {
      const k = ebeneAuf('editor', '<div class="ly-t-kicker">Spiegel</div><h2>So siehst du aus.</h2><div class="ly-ed">' +
        farben('Haut', HAUT, a.haut) + farben('Haare', HAAR, a.haar) + wahl('Frisur', FRISUR, a.frisur) + wahl('Kopf', KOPF, a.kopf) +
        wahl('Brille', [[null, 'Keine'], ['#2b2b33', 'Schwarz'], ['#b5651d', 'Horn'], ['#c0392b', 'Rot']], a.brille) + farben('Oberteil', OBEN, a.oben) +
        '</div><div class="ly-t-knoepfe"><button type="button" class="ly-btn ly-primaer" data-a="ok">Passt so</button><button type="button" class="ly-btn" data-a="nein">Doch nicht</button></div>');
      const feld = { Haut: 'haut', Haare: 'haar', Frisur: 'frisur', Kopf: 'kopf', Brille: 'brille', Oberteil: 'oben' };
      k.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { a[feld[b.dataset.f]] = b.dataset.w || null; if (a.frisur === 'kopftuch') a.kopf = null; zeig(); }; });
      k.querySelector('[data-a="ok"]').onclick = () => { ebeneZu(); ok({ ...a, kopfFarbe: a.kopf ? a.oben : null }); };
      k.querySelector('[data-a="nein"]').onclick = () => { ebeneZu(); ok(null); };
    };
    zeig();
  });

  // Garderobe (garderobe.js): Belohnungen anziehen. Reiter je Art; gesperrte Teile zeigen, wie man sie bekommt.
  // wahl(id) → neue Liste (an/aus umgeschaltet). Offen, bis „Fertig“ (oder G / Escape).
  // Garderobe mit Shop (Reiter „🛒 Shop“, Auftrag #186): Shop-Teile kosten Jetons. Kaufen nur mit zweitem Tippen (kein Versehen);
  // gesperrte Teile zeigen, ab wann es sie gibt. Gekauftes gehört einem für immer.
  ui.garderobe = ({ arten, liste, wahl, start = null, stufe = null, woche = null, jetons = () => 0 }) => new Promise((ok) => {
    const reiterAlle = [['shop', '🛒 Shop'], ...arten];
    let reiter = start || (liste.find((x) => x.neu) || {}).art || arten[0][0], daten = liste, frage = null, letzter = null;
    // Reihenfolge beim Öffnen: angezogen, neu, verdient, dann was am nächsten dran ist. Danach fest, damit beim Antippen nichts wandert.
    const rang = new Map(liste.map((x, i) => [x.id, (x.an ? 0 : x.neu ? 1 : x.hab ? 2 : 4 - (x.fort && x.fort[1] ? Math.min(0.99, x.fort[0] / x.fort[1]) : 0)) * 1e4 + i]));
    const zu = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(); };
    const taste = (e) => { if (e.code === 'Escape' || e.code === 'KeyG') { e.preventDefault(); e.stopPropagation(); zu(); } };
    document.addEventListener('keydown', taste, true);
    const fortBalken = (x) => (x.fort && x.fort[0] ? '<i class="ly-gd-fort" title="' + x.fort[0] + ' von ' + x.fort[1] + '"><i style="width:' + Math.round((x.fort[0] / x.fort[1]) * 100) + '%"></i></i>' : '');
    const karte = (x, j) => {
      if (x.preis && !x.hab) {   // Shop-Teil, noch nicht gekauft
        const fehlt = x.preis - j, gefragt = frage === x.id;
        const unten = x.sperre ? '🔒 ' + esc(x.sperre) + (x.fort ? ' · ' + x.fort[0] + '/' + x.fort[1] : '') : gefragt ? (fehlt > 0 ? '💰 ' + x.preis + ' · dir fehlen ' + fehlt + ' – Jetons gibt es fürs Lernen' : '👉 Nochmal tippen: kaufen für 💰 ' + x.preis) : fehlt > 0 ? '💰 ' + x.preis + ' · dir fehlen ' + fehlt : '💰 ' + x.preis + ' · antippen = kaufen';
        return '<button type="button" class="ly-gd-ding shop' + (x.sperre ? ' zu' : '') + (gefragt ? ' frage' : '') + (!x.sperre && fehlt > 0 ? ' teuer' : '') + '" data-id="' + esc(x.id) + '"' + (x.sperre ? ' disabled' : '') + '>' +
          '<span class="ly-gd-sy' + (x.sperre ? ' gesperrt' : '') + '">' + x.sy + '</span><b>' + esc(x.name) + '</b>' + (x.sperre ? fortBalken(x) : '') + '<small>' + unten + '</small>' + (gefragt && x.satz ? '<em>„' + esc(x.satz) + '“</em>' : '') + '</button>';
      }
      return '<button type="button" class="ly-gd-ding' + (x.hab ? '' : ' zu') + (x.an ? ' an' : '') + '" data-id="' + esc(x.id) + '"' + (x.hab ? '' : ' disabled') + '>' +
        '<span class="ly-gd-sy' + (x.hab ? '' : ' gesperrt') + '">' + (x.sy || '🔒') + '</span><b>' + esc(x.name) + '</b>' + fortBalken(x) + '<small>' + (x.hab ? (x.art === 'emote' ? (x.neu ? 'NEU · antippen = zeigen' : 'Antippen = zeigen') : x.an ? '✔ An' : (x.neu ? 'NEU · antippen' : 'Antippen = anziehen')) : esc(x.hinweis) + (x.fort && x.fort[0] && x.fort[1] <= 10 ? ' · ' + x.fort[0] + '/' + x.fort[1] : x.fort && x.fort[0] ? ' · ' + Math.round((x.fort[0] / x.fort[1]) * 100) + ' %' : '')) + '</small></button>';
    };
    const zeig = () => {
      const hab = daten.filter((x) => x.hab).length, j = jetons();
      const lv = stufe ? '<div class="ly-gd-level"><b>⭐ Level ' + stufe.level + '</b><span class="ly-gd-balken"><i style="width:' + Math.round(stufe.anteil * 100) + '%"></i></span><small>' + (stufe.naechste == null ? 'Höchstes Level erreicht!' : 'Noch ' + stufe.fehlt + ' Jetons bis Level ' + (stufe.level + 1) + (stufe.preis ? ' · dann: ' + esc(stufe.preis) : '') + ' · Jetons gibt es für Lernen und Aufgaben') + (stufe.pokale != null ? ' · 🏆 ' + stufe.pokale + ' von 10 Pokalen' : '') + '</small></div>' : '';
      const wo = woche && woche.length ? '<div class="ly-gd-woche"><b>📅 Wochenaufgaben</b>' + woche.map((a) => '<span class="' + (a.fertig ? 'ok' : '') + '">' + (a.fertig ? '✅' : a.sy) + ' ' + esc(a.text) + ' <i>' + a.ist + '/' + a.soll + '</i></span>').join('') + '</div>' : '';
      const imShop = reiter === 'shop';
      const shopListe = daten.filter((x) => x.preis).map((x, i) => ({ x, i, rang: x.hab ? 3 : x.sperre ? 2 : x.preis <= j ? 0 : 1 })).sort((a, b) => a.rang - b.rang || a.x.preis - b.x.preis || a.i - b.i).map((o) => o.x);
      const sichtbar = imShop ? shopListe : daten.filter((x) => x.art === reiter).sort((a, b) => (rang.get(a.id) ?? 9e9) - (rang.get(b.id) ?? 9e9)), alt = ebene.querySelector('.ly-gd-gitter'), stand = alt && letzter === reiter ? [alt.scrollTop, ebene.firstChild.scrollTop] : [0, 0];
      const k = ebeneAuf('garderobe', '<div class="ly-t-kicker">Garderobe · ' + hab + ' von ' + daten.length + ' freigeschaltet</div><h2>Dein Style <span class="ly-gd-jetons" title="Jetons gibt es fürs Lernen, für Missionen und Aufgaben">💰 ' + j + ' Jetons</span></h2>' + lv + wo +
        '<div class="ly-gd-reiter">' + reiterAlle.map(([a, t]) => '<button type="button" class="ly-ed-wort' + (a === reiter ? ' an' : '') + '" data-r="' + a + '">' + t + (daten.some((x) => x.art === a && x.neu) ? ' •' : '') + '</button>').join('') + '</div>' +
        (imShop ? '<p class="ly-gd-shopinfo">Hier kaufst du mit deinen Jetons. Faire Regeln: keine Zufallskisten, keine Angebote auf Zeit – was du kaufst, bleibt für immer. Manche Teile gibt es erst später in der Geschichte.</p>' : '') +
        '<div class="ly-gd-gitter">' + sichtbar.map((x) => karte(x, j)).join('') + '</div>' +
        '<p class="ly-leer">' + (imShop ? 'Gekauftes findest du auch in seinem Reiter (z. B. 🧣 Hals). ' : 'Alles hier verdienst du dir, durch Lernen und durch Spielen. Kein Zufall, kein echtes Geld. ') + '← → dreht die Ansicht.</p>' +
        '<div class="ly-t-knoepfe"><button type="button" class="ly-btn" data-a="zufall" title="Nur aus deinen Teilen">🎲 Zufalls-Look</button><button type="button" class="ly-btn ly-primaer" data-a="ok">Fertig <kbd>G</kbd></button></div>');
      letzter = reiter; k.querySelector('.ly-gd-gitter').scrollTop = stand[0]; k.scrollTop = stand[1]; { const r = k.querySelector('.ly-gd-reiter'), a = r.querySelector('.an'); if (a && r.scrollWidth > r.clientWidth) r.scrollLeft = a.getBoundingClientRect().left - r.getBoundingClientRect().left - r.clientWidth / 2 + a.offsetWidth / 2; }
      k.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { reiter = b.dataset.r; frage = null; zeig(); }; });
      k.querySelectorAll('[data-id]').forEach((b) => { b.onclick = async () => {
        const x = daten.find((y) => y.id === b.dataset.id);
        if (x && x.preis && !x.hab) {   // Shop: erstes Tippen fragt, zweites kauft
          if (x.sperre) return;
          if (frage !== x.id) { frage = x.id; zeig(); return; }
          if (x.preis > jetons()) { frage = null; zeig(); return; }
          frage = null; daten = (await wahl('__kauf:' + x.id)) || daten; zeig(); return;
        }
        frage = null; daten = (await wahl(b.dataset.id)) || daten; zeig(); }; });
      k.querySelector('[data-a="ok"]').onclick = zu;
      k.querySelector('[data-a="zufall"]').onclick = async () => { frage = null; daten = (await wahl('__zufall')) || daten; zeig(); };
    };
    zeig();
  });

  // Emote-Rad (wie in großen Spielen): alle verdienten Emotes im Kreis. Ziffern 1–9/0, Klick oder Tippen wählt; X / Escape schließt.
  // liste: [{ wert, sy, name }] (nur freigeschaltete), offen: wie viele noch zu verdienen sind. → Promise mit wert oder null
  ui.emoteRad = ({ liste, offen = 0 }) => new Promise((ok) => {
    const n = liste.length, R = Math.round(Math.min(n > 10 ? 128 : n > 6 ? 112 : 92, (Math.min(innerWidth, innerHeight) - 100) / 2));
    const k = ebeneAuf('emote', '<div class="ly-emo-rad" style="--r:' + R + 'px">' + liste.map((x, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      return '<button type="button" data-i="' + i + '" style="left:calc(50% + ' + (Math.cos(a) * R).toFixed(1) + 'px);top:calc(50% + ' + (Math.sin(a) * R).toFixed(1) + 'px)" title="' + esc(x.name) + '"><span>' + x.sy + '</span>' + (i < 10 ? '<kbd>' + ((i + 1) % 10) + '</kbd>' : '') + '</button>';
    }).join('') + '<div class="ly-emo-mitte"><b>Emote wählen</b><small>' + (offen ? '🔒 ' + offen + ' weitere zum Verdienen – in der Garderobe 👕' : 'Alle Emotes verdient! 🏆') + '</small></div></div>');
    k.classList.add('ly-emo-ebene');
    const mitte = k.querySelector('.ly-emo-mitte b');
    let fertig = false;
    const zu = (w) => { if (fertig) return; fertig = true; document.removeEventListener('keydown', taste, true); ebeneZu(); ok(w); };
    const taste = (e) => {
      if (e.code === 'Escape' || e.code === 'KeyX') { e.preventDefault(); e.stopPropagation(); zu(null); return; }
      const m = /^Digit(\d)$/.exec(e.code); if (m) { e.preventDefault(); e.stopPropagation(); const i = (+m[1] + 9) % 10; if (liste[i]) zu(liste[i].wert); }
    };
    document.addEventListener('keydown', taste, true);
    k.querySelectorAll('[data-i]').forEach((b) => {
      const x = liste[+b.dataset.i];
      b.onmouseenter = b.onfocus = () => { mitte.textContent = x.name; };
      b.onclick = () => zu(x.wert);
    });
    k.addEventListener('click', (e) => { if (e.target === k || e.target.classList.contains('ly-emo-rad')) zu(null); });
  });

  // Atmen gegen Aufregung: Kreis wird groß (einatmen, 4 s) und klein (ausatmen, 4 s), drei Mal. Nichts kann schiefgehen.
  ui.atem = () => new Promise((ok) => {
    const k = ebeneAuf('atem', '<h2>Ruhig atmen</h2><div class="ly-atem"><div class="ly-atem-kreis"></div><div class="ly-atem-text">Bereit?</div></div><p class="ly-leer ly-atem-zahl">Atme mit dem Kreis.</p><button type="button" class="ly-btn" data-a="weiter" hidden>Weiter <kbd>E</kbd></button>');
    const kreis = k.querySelector('.ly-atem-kreis'), text = k.querySelector('.ly-atem-text'), zahl = k.querySelector('.ly-atem-zahl'), btn = k.querySelector('[data-a="weiter"]');
    let runde = 0, fertig = false;
    const fertigMachen = () => { if (fertig) return; fertig = true; document.removeEventListener('keydown', taste, true); ebeneZu(); ok(); };
    const taste = (e) => { if (!btn.hidden && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopPropagation(); fertigMachen(); } };
    document.addEventListener('keydown', taste, true);
    btn.onclick = fertigMachen;
    const schritt = () => {
      if (fertig) return;
      if (runde >= 3) { text.textContent = 'Gut so.'; zahl.textContent = 'Dein Herz ist ruhiger.'; btn.hidden = false; return; }
      kreis.className = 'ly-atem-kreis ein'; text.textContent = 'Einatmen …'; zahl.textContent = 'Runde ' + (runde + 1) + ' von 3';
      setTimeout(() => { if (fertig) return; kreis.className = 'ly-atem-kreis aus'; text.textContent = 'Ausatmen …'; setTimeout(() => { runde++; schritt(); }, ui.atemMs || 4000); }, ui.atemMs || 4000);
    };
    setTimeout(schritt, 600);
  });

  // Ich-Botschaft bauen: drei Teile; ein Vorwurf wird freundlich zurückgegeben (Tipp), dann neu wählen
  ui.ichBotschaft = (thema) => new Promise((ok) => {
    const k = ebeneAuf('ich', '<div class="ly-t-kicker">Klartext</div><h2>' + esc(thema.thema) + '</h2><div class="ly-ich-satz"></div><div class="ly-ich-teil"></div>');
    const satzEl = k.querySelector('.ly-ich-satz'), teilEl = k.querySelector('.ly-ich-teil');
    const gewaehlt = [];
    const zeige = (i, tipp) => {
      satzEl.innerHTML = gewaehlt.map((g) => '<span>' + esc(g) + '</span>').join(' ') || '<span class="ly-leer">Dein Satz entsteht hier.</span>';
      if (i >= thema.teile.length) {
        const satz = gewaehlt.join(' ');
        teilEl.innerHTML = '<p class="ly-ich-gut">Okay. Jetzt musst du es nur noch sagen.</p><button type="button" class="ly-btn ly-primaer" data-a="sagen">Laut sagen <kbd>E</kbd></button>';
        const sag = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(satz); };
        const taste = (e) => { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); sag(); } };
        document.addEventListener('keydown', taste, true);
        teilEl.querySelector('[data-a]').onclick = sag;
        return;
      }
      const t = thema.teile[i];
      teilEl.innerHTML = '<div class="ly-d-frage">' + esc(t.start) + '</div>' + (tipp ? '<p class="ly-ich-tipp">💡 ' + esc(tipp) + '</p>' : '') +
        '<div class="ly-d-optionen">' + t.optionen.map((o, j) => '<button type="button" data-j="' + j + '"><kbd>' + (j + 1) + '</kbd><span>' + esc(o.t) + '</span></button>').join('') + '</div>';
      const waehle = (j) => {
        const o = t.optionen[j]; if (!o) return;
        document.removeEventListener('keydown', taste, true);
        if (!o.gut) { zeige(i, o.tipp); return; }
        gewaehlt.push(i === 0 ? 'Ich fühle mich ' + o.t + ',' : i === 1 ? 'wenn ' + o.t : 'Ich fände gut, ' + o.t);
        zeige(i + 1);
      };
      const taste = (e) => { if (/^Digit[1-4]$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); waehle(+e.code.slice(5) - 1); } };
      document.addEventListener('keydown', taste, true);
      teilEl.querySelectorAll('[data-j]').forEach((b) => { b.onclick = () => waehle(+b.dataset.j); });
    };
    zeige(0);
  });

  // Messen und sägen: Bleistift wandert am Zollstock hin und her; bei 30 cm E drücken (oder tippen). Ergebnis: Abweichung in cm.
  ui.saege = () => new Promise((ok) => {
    const k = ebeneAuf('saege', '<h2>Messen: 30 cm</h2><p class="ly-leer">Drück <kbd>E</kbd> (oder tippe), wenn der Bleistift genau bei 30 steht.</p>' +
      '<canvas width="560" height="220"></canvas><div class="ly-fw-stand">Ganz ruhig. Erst messen, dann sägen.</div><button type="button" class="ly-btn ly-primaer" data-a="mark">Anzeichnen</button>');
    const cv = k.querySelector('canvas'), x = cv.getContext('2d'), stand = k.querySelector('.ly-fw-stand'), btn = k.querySelector('[data-a="mark"]');
    const L = 40, X0 = 40, BREIT = 480, cm = (c) => X0 + c / L * BREIT;
    let t = 0, last = performance.now(), wert = null, fertig = false, saegeT = 0;
    const pos = () => 20 + Math.sin(t * 1.15) * 18;   // 2 … 38 cm
    const draw = (now) => {
      if (fertig) return;
      const dt = Math.min(0.25, (now - last) / 1000); last = now; t += dt;
      x.clearRect(0, 0, 560, 220);
      x.fillStyle = '#d4a373'; x.fillRect(X0, 90, BREIT, 70);   // Brett
      x.fillStyle = '#c08a5a'; for (let i = 0; i < 6; i++) x.fillRect(X0, 98 + i * 11, BREIT, 2);
      x.fillStyle = '#ffd166'; x.fillRect(X0, 50, BREIT, 30);   // Zollstock
      x.fillStyle = '#2b3a55'; x.font = 'bold 12px system-ui'; x.textAlign = 'center';
      for (let c = 0; c <= L; c++) { const px = cm(c); x.fillRect(px, 50, 1, c % 5 ? 8 : 14); if (c % 10 === 0) x.fillText(String(c), px, 76); }
      x.fillStyle = 'rgba(63,166,107,.25)'; x.fillRect(cm(29), 84, cm(31) - cm(29), 82);
      const p = wert == null ? pos() : wert;
      x.fillStyle = '#c0392b'; x.beginPath(); x.moveTo(cm(p), 86); x.lineTo(cm(p) - 7, 70); x.lineTo(cm(p) + 7, 70); x.fill();
      x.fillRect(cm(p) - 4, 20, 8, 50);
      if (wert != null) {
        x.strokeStyle = '#2b3a55'; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(cm(wert), 90); x.lineTo(cm(wert), 160); x.stroke(); x.setLineDash([]);
        saegeT += dt;
        x.fillStyle = '#8d96a3'; x.fillRect(cm(wert) - 2, 160 - Math.min(70, saegeT * 90), 4, 70);   // Sägeblatt
        if (saegeT > 1.1 && !fertig) { fertig = true; setTimeout(() => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(Math.round(Math.abs(wert - 30))); }, 600); }
      }
      requestAnimationFrame(draw);
    };
    const markieren = () => {
      if (wert != null) return;
      wert = Math.round(pos() * 2) / 2;
      const a = Math.abs(wert - 30);
      stand.textContent = 'Angezeichnet bei ' + String(wert).replace('.', ',') + ' cm' + (a <= 1 ? ' – genau!' : '') + '. Jetzt wird gesägt …';
      btn.hidden = true;
    };
    const taste = (e) => { if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); markieren(); } };
    document.addEventListener('keydown', taste, true);
    btn.onclick = markieren; cv.onpointerdown = markieren;
    requestAnimationFrame(draw);
  });

  // Lernmoment (Phase 2): Aufgaben nacheinander. Falsch → Erklärung, neuer Versuch. pflicht: erst weiter, wenn richtig;
  // sonst nach zwei Fehlversuchen die Lösung zeigen. Ergebnis: { geloest: [ids], richtigErsterVersuch }
  ui.quiz = (aufgaben, { titel = 'Lernzeit', pflicht = false } = {}) => new Promise((ok) => {
    const geloest = []; let erster = 0, i = 0;
    const k = ebeneAuf('quiz', '<div class="ly-t-kicker">' + esc(titel) + '</div><div class="ly-q-fort"></div><div class="ly-q-inhalt"></div>');
    const fort = k.querySelector('.ly-q-fort'), inhalt = k.querySelector('.ly-q-inhalt');
    let taste = null;
    const setzeTaste = (fn) => { if (taste) document.removeEventListener('keydown', taste, true); taste = fn; if (fn) document.addEventListener('keydown', fn, true); };
    const ende = () => { setzeTaste(null); ebeneZu(); ok({ geloest, richtigErsterVersuch: erster }); };
    const zeige = () => {
      if (i >= aufgaben.length) {
        fort.textContent = '';
        inhalt.innerHTML = '<h2>Geschafft!</h2><p class="ly-ich-gut">' + geloest.length + ' von ' + aufgaben.length + ' Aufgaben gelöst.</p><button type="button" class="ly-btn ly-primaer" data-a="ende">Weiter <kbd>E</kbd></button>';
        inhalt.querySelector('[data-a]').onclick = ende;
        setzeTaste((e) => { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); ende(); } });
        return;
      }
      const a = aufgaben[i]; let fehler = 0;
      fort.textContent = 'Aufgabe ' + (i + 1) + ' von ' + aufgaben.length + ' · ' + a.fach;
      const frage = (hinweis) => {
        inhalt.innerHTML = '<h2 class="ly-q-frage">' + esc(a.frage) + '</h2>' + (hinweis ? '<p class="ly-ich-tipp">💡 ' + esc(hinweis) + '</p>' : '') +
          '<div class="ly-d-optionen">' + a.antworten.map((t, j) => '<button type="button" data-j="' + j + '"><kbd>' + (j + 1) + '</kbd><span>' + esc(t) + '</span></button>').join('') + '</div>';
        const antwort = (j) => {
          if (j < 0 || j >= a.antworten.length) return;
          if (j === a.richtig) {
            if (!fehler) erster++;
            geloest.push(a.id);
            weiter('<p class="ly-ich-gut">✓ Richtig!</p>' + (a.erklaerung ? '<p>' + esc(a.erklaerung) + '</p>' : ''));
            return;
          }
          fehler++;
          if (fehler >= 2 && !pflicht) { weiter('<p class="ly-q-loesung">Die Lösung ist: <b>' + esc(a.antworten[a.richtig]) + '</b></p>' + (a.erklaerung ? '<p>' + esc(a.erklaerung) + '</p>' : '')); return; }
          frage(fehler === 1 ? 'Noch nicht. Schau nochmal genau hin.' + (a.erklaerung && fehler >= 1 && pflicht ? '' : '') : (a.erklaerung || 'Probier eine andere Antwort.'));
        };
        inhalt.querySelectorAll('[data-j]').forEach((b) => { b.onclick = () => antwort(+b.dataset.j); });
        setzeTaste((e) => { if (/^Digit[1-4]$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); antwort(+e.code.slice(5) - 1); } });
      };
      const weiter = (html) => {
        inhalt.innerHTML = '<h2 class="ly-q-frage">' + esc(a.frage) + '</h2>' + html + '<button type="button" class="ly-btn ly-primaer" data-a="w">Weiter <kbd>E</kbd></button>';
        const w = () => { i++; zeige(); };
        inhalt.querySelector('[data-a]').onclick = w;
        setzeTaste((e) => { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); w(); } });
      };
      frage('');
    };
    zeige();
  });

  // Editor für Lehrpersonen: Aufgabenpaket anlegen, ändern, als Datei speichern oder laden
  ui.lehrer = ({ paket, speichern, zuruecksetzen, bereinige }) => new Promise((ok) => {
    let p = JSON.parse(JSON.stringify(paket)); if (!p.eigen) { p = { v: 1, titel: 'Meine Aufgaben', pflicht: false, eigen: true, aufgaben: p.aufgaben.slice() }; }
    let bearbeite = -1;
    const k = ebeneAuf('lehrer', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><div class="ly-t-kicker">Für Lehrpersonen</div><h2>Aufgaben aus dem Unterricht</h2>' +
      '<p class="ly-leer">Die Aufgaben kommen an der Lernstation im CDI (Mme Laurent) und in Lernmomenten der Geschichte. Nur Aufgaben – keine Namen, keine Daten. Gespeichert auf diesem Gerät; mit „Als Datei speichern“ auf andere Geräte bringen.</p>' +
      '<div class="ly-l-kopf"><label>Titel <input data-f="titel" maxlength="60"></label><label class="ly-l-pflicht"><input type="checkbox" data-f="pflicht"> Geschichte geht erst weiter, wenn die Aufgaben richtig gelöst sind</label></div>' +
      '<ol class="ly-l-liste"></ol><div class="ly-l-form"></div>' +
      '<div class="ly-t-knoepfe ly-l-knoepfe"><button type="button" class="ly-btn ly-primaer" data-a="speichern">Speichern</button><button type="button" class="ly-btn" data-a="export">Als Datei speichern</button>' +
      '<label class="ly-btn ly-l-datei">Datei laden<input type="file" accept=".json,application/json" hidden></label><button type="button" class="ly-btn" data-a="beispiel">Beispiel-Aufgaben</button></div><p class="ly-l-meldung" role="status"></p>');
    const $ = (s2) => k.querySelector(s2), meldung = (t) => { $('.ly-l-meldung').textContent = t; };
    $('[data-f="titel"]').value = p.titel; $('[data-f="pflicht"]').checked = !!p.pflicht;
    const liste = () => {
      $('.ly-l-liste').innerHTML = p.aufgaben.map((a, i) => '<li><span><b>' + esc(a.fach) + '</b> · ' + esc(a.frage) + '<small>✓ ' + esc(a.antworten[a.richtig]) + '</small></span>' +
        '<button type="button" class="ly-link" data-e="' + i + '">Ändern</button><button type="button" class="ly-link" data-d="' + i + '">Löschen</button></li>').join('') || '<li class="ly-leer">Noch keine Aufgaben.</li>';
      k.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => { bearbeite = +b.dataset.e; formular(); }; });
      k.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { p.aufgaben.splice(+b.dataset.d, 1); bearbeite = -1; liste(); formular(); }; });
    };
    const formular = () => {
      const a = bearbeite >= 0 ? p.aufgaben[bearbeite] : { fach: 'Mathe', frage: '', antworten: ['', '', ''], richtig: 0, erklaerung: '' };
      const ant = [0, 1, 2, 3].map((j) => a.antworten[j] || '');
      $('.ly-l-form').innerHTML = '<h3>' + (bearbeite >= 0 ? 'Aufgabe ändern' : 'Neue Aufgabe') + '</h3>' +
        '<label>Fach <input data-f="fach" maxlength="30" value="' + esc(a.fach) + '"></label>' +
        '<label>Frage <textarea data-f="frage" maxlength="220" rows="2">' + esc(a.frage) + '</textarea></label>' +
        ant.map((t, j) => '<label class="ly-l-ant"><input type="radio" name="ly-richtig" value="' + j + '"' + (a.richtig === j ? ' checked' : '') + ' aria-label="Antwort ' + (j + 1) + ' ist richtig"><input data-f="a' + j + '" maxlength="90" placeholder="Antwort ' + (j + 1) + (j > 1 ? ' (frei lassen = keine)' : '') + '" value="' + esc(t) + '"></label>').join('') +
        '<p class="ly-leer">Den Punkt vor die richtige Antwort setzen.</p>' +
        '<label>Erklärung (kommt nach der Antwort) <textarea data-f="erklaerung" maxlength="260" rows="2">' + esc(a.erklaerung) + '</textarea></label>' +
        '<button type="button" class="ly-btn" data-a="aufnehmen">' + (bearbeite >= 0 ? 'Änderung übernehmen' : 'Aufgabe hinzufügen') + '</button>';
      $('[data-a="aufnehmen"]').onclick = () => {
        const roh = [0, 1, 2, 3].map((j) => $('[data-f="a' + j + '"]').value.trim());
        const r = +((k.querySelector('input[name="ly-richtig"]:checked') || {}).value || 0);
        if (!roh[r]) { meldung('Die richtige Antwort darf nicht leer sein.'); return; }
        const antworten = [], richtigText = roh[r];
        roh.forEach((t) => { if (t) antworten.push(t); });
        const neu = { id: bearbeite >= 0 ? p.aufgaben[bearbeite].id : 'l' + Date.now().toString(36), fach: $('[data-f="fach"]').value.trim() || 'Unterricht', frage: $('[data-f="frage"]').value.trim(), antworten, richtig: antworten.indexOf(richtigText), erklaerung: $('[data-f="erklaerung"]').value.trim() };
        if (!neu.frage || antworten.length < 2) { meldung('Bitte eine Frage und mindestens zwei Antworten eintragen.'); return; }
        if (bearbeite >= 0) p.aufgaben[bearbeite] = neu; else p.aufgaben.push(neu);
        bearbeite = -1; meldung('Aufgabe übernommen. „Speichern“ nicht vergessen.'); liste(); formular();
      };
    };
    const holen = () => { p.titel = $('[data-f="titel"]').value.trim() || 'Meine Aufgaben'; p.pflicht = $('[data-f="pflicht"]').checked; return bereinige(p); };
    $('[data-a="speichern"]').onclick = () => { const b = holen(); if (!b) { meldung('Es braucht mindestens eine vollständige Aufgabe.'); return; } speichern(b); meldung('Gespeichert: ' + b.aufgaben.length + ' Aufgaben.'); };
    $('[data-a="export"]').onclick = () => {
      const b = holen(); if (!b) { meldung('Es braucht mindestens eine vollständige Aufgabe.'); return; }
      const url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 1)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = 'lycee-aufgaben.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    };
    k.querySelector('.ly-l-datei input').onchange = (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      if (f.size > 200000) { meldung('Die Datei ist zu groß.'); return; }
      f.text().then((t) => { let b = null; try { b = bereinige(JSON.parse(t)); } catch (x) { b = null; }
        if (!b) { meldung('Diese Datei enthält keine Aufgaben für das Spiel.'); return; }
        p = b; $('[data-f="titel"]').value = p.titel; $('[data-f="pflicht"]').checked = p.pflicht; bearbeite = -1; liste(); formular(); meldung('Geladen: ' + p.aufgaben.length + ' Aufgaben. „Speichern“ übernimmt sie.'); });
    };
    $('[data-a="beispiel"]').onclick = () => { zuruecksetzen(); p = JSON.parse(JSON.stringify(paket.eigen ? paket : paket)); meldung('Beispiel-Aufgaben wieder aktiv. Eigene Aufgaben auf diesem Gerät gelöscht.'); ebeneZu(); ok(); };
    $('.ly-zu').onclick = () => { ebeneZu(); ok(); };
    liste(); formular();
  });

  // Reihenfolge-Spiel (z. B. Streit schlichten): Schritte in eine gute Reihenfolge bringen. Falsch → freundlicher Tipp.
  ui.reihenfolge = (def) => new Promise((ok) => {
    const ord = def.schritte.map((s2, i) => i); for (let i = ord.length - 1; i > 0; i--) { const j = (i * 7 + 3) % (i + 1); const t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
    const k = ebeneAuf('reihe', '<div class="ly-t-kicker">' + esc(def.titel) + '</div><h2>' + esc(def.frage) + '</h2><ol class="ly-r-fertig"></ol><p class="ly-ich-tipp" hidden></p><div class="ly-d-optionen"></div>');
    let n = 0;
    const liste = k.querySelector('.ly-r-fertig'), tipp = k.querySelector('.ly-ich-tipp'), opt = k.querySelector('.ly-d-optionen');
    const zeige = () => {
      opt.innerHTML = ord.filter((i) => i >= n).map((i, j) => '<button type="button" data-k="' + i + '"><kbd>' + (j + 1) + '</kbd><span>' + esc(def.schritte[i].t) + '</span></button>').join('');
      opt.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => waehle(+b.dataset.k); });
    };
    const fertig = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(); };
    const waehle = (i) => {
      if (n >= def.schritte.length) return;
      if (i !== n) { tipp.hidden = false; tipp.textContent = '💡 ' + (def.schritte[i].tipp || 'Probier einen anderen Schritt zuerst.'); return; }
      tipp.hidden = true; liste.insertAdjacentHTML('beforeend', '<li>' + esc(def.schritte[i].t) + '</li>'); n++;
      if (n >= def.schritte.length) { opt.innerHTML = '<p class="ly-ich-gut">So klappt es.</p><button type="button" class="ly-btn ly-primaer" data-a="w">Weiter <kbd>E</kbd></button>'; opt.querySelector('[data-a]').onclick = fertig; return; }
      zeige();
    };
    const taste = (e) => {
      if (n >= def.schritte.length) { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); fertig(); } return; }
      if (/^Digit[1-4]$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); const b = opt.querySelectorAll('[data-k]')[+e.code.slice(5) - 1]; if (b) waehle(+b.dataset.k); }
    };
    document.addEventListener('keydown', taste, true);
    zeige();
  });

  // ---------- Kapitel 6: kleine Schritte ----------
  // Skala 1–5 („Wie stark ist es gerade?“): kein Richtig oder Falsch, nur ein kurzer Blick nach innen
  ui.skala = ({ kicker = 'Kurzer Check', frage, links = 'ganz ruhig', rechts = 'sehr stark' }) => new Promise((ok) => {
    const k = ebeneAuf('skala', '<div class="ly-t-kicker">' + esc(kicker) + '</div><h2>' + esc(frage) + '</h2><div class="ly-skala">' +
      [1, 2, 3, 4, 5].map((n) => '<button type="button" data-s="' + n + '" style="--n:' + n + '"><kbd>' + n + '</kbd></button>').join('') +
      '</div><div class="ly-skala-ende"><span>' + esc(links) + '</span><span>' + esc(rechts) + '</span></div>');
    const fertig = (n) => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(n); };
    const taste = (e) => { if (/^Digit[1-5]$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); fertig(+e.code.slice(5)); } };
    document.addEventListener('keydown', taste, true);
    k.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => fertig(+b.dataset.s); });
  });

  // Eigene Reihenfolge (Mutleiter): leichtestes zuerst antippen. Es gibt keine richtige Reihenfolge.
  ui.sortieren = ({ titel, frage, teile }) => new Promise((ok) => {
    const k = ebeneAuf('sort', '<div class="ly-t-kicker">' + esc(titel) + '</div><h2>' + esc(frage) + '</h2><ol class="ly-r-fertig"></ol><div class="ly-d-optionen"></div>');
    const liste = k.querySelector('.ly-r-fertig'), opt = k.querySelector('.ly-d-optionen'), gewaehlt = [];
    const fertig = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(gewaehlt.slice()); };
    const rest = () => teile.filter((t) => !gewaehlt.includes(t.id));
    const zeige = () => {
      liste.innerHTML = gewaehlt.map((id, i) => '<li>' + (i === 0 ? '<b>Unten:</b> ' : '') + esc(teile.find((t) => t.id === id).t) + '</li>').join('');
      if (!rest().length) { opt.innerHTML = '<p class="ly-ich-gut">Deine Liste. Oben das Härteste.</p><button type="button" class="ly-btn ly-primaer" data-a="w">Weiter <kbd>E</kbd></button>'; opt.querySelector('[data-a]').onclick = fertig; return; }
      opt.innerHTML = rest().map((t, j) => '<button type="button" data-k="' + esc(t.id) + '"><kbd>' + (j + 1) + '</kbd><span>' + esc(t.t) + '</span></button>').join('');
      opt.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { gewaehlt.push(b.dataset.k); zeige(); }; });
    };
    const taste = (e) => {
      if (!rest().length) { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); fertig(); } return; }
      if (/^Digit[1-5]$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); const t = rest()[+e.code.slice(5) - 1]; if (t) { gewaehlt.push(t.id); zeige(); } }
    };
    document.addEventListener('keydown', taste, true);
    zeige();
  });

  // Skate-Session: oben Zeit, Punkte und der letzte Trick; unten rechts große Knöpfe „Sprung“ und „Absteigen“ (Tablet)
  let skateWeg = null, skateEinheit = null;
  // Große Ansage im Bild (Trick, Tor, Treffer) – derselbe Look wie in den Sportspielen
  let ansageEl = null, ansageT = 0;
  ui.ansage = (text, farbe = '#fff', sek = 1.1) => {
    if (!ansageEl || !ansageEl.isConnected) { ansageEl = document.createElement('div'); ansageEl.className = 'sb-msg ly-ansage'; skateEl.parentNode.appendChild(ansageEl); }
    clearTimeout(ansageT); ansageEl.textContent = text || ''; if (!text) return; ansageEl.style.color = farbe; ansageEl.classList.remove('neu'); void ansageEl.offsetWidth; ansageEl.classList.add('neu'); ansageT = setTimeout(() => { if (ansageEl) ansageEl.textContent = ''; }, sek * 1000);
  };
  // Ergebnis-Karte nach einem kurzen Spiel: { titel, sterne 0–3, gross, einheit, rekord, werte: [[Text, Wert]] } → true = „Nochmal“
  ui.ergebnis = (o) => new Promise((ok) => {
    const d = document.createElement('div'); d.className = 'ly-ergebnis';
    d.innerHTML = '<div class="tz-ende"><small>' + esc(o.titel) + '</small>' + (o.sterne != null ? '<div class="tz-sterne">' + [1, 2, 3].map((i) => '<span class="' + (i <= o.sterne ? 'an' : '') + '" style="animation-delay:' + (i * 0.22) + 's">★</span>').join('') + '</div>' : '') +
      '<b class="tz-gross">' + esc(String(o.gross)) + '</b><span class="tz-unter">' + (o.rekord ? '🏆 Neuer Rekord!' : esc(o.einheit || 'Punkte')) + '</span><div class="tz-werte">' + (o.werte || []).map(([t, w]) => '<div><b>' + esc(String(w)) + '</b><small>' + esc(t) + '</small></div>').join('') + '</div>' +
      '<div class="tz-knoepfe"><button type="button" data-k="nochmal">Nochmal</button><button type="button" class="haupt" data-k="zu">Weiter</button></div></div>';
    document.body.appendChild(d); input.setEnabled(false); const t0 = performance.now(); if (o.rekord || o.sterne === 3) ui.konfetti(60);
    const zu = (n) => { document.removeEventListener('keydown', taste, true); d.remove(); input.setEnabled(true); ok(n); };
    const taste = (e) => { if (['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 > 700 && !e.repeat) zu(false); } };
    document.addEventListener('keydown', taste, true); d.querySelector('[data-k="zu"]').onclick = () => zu(false); d.querySelector('[data-k="nochmal"]').onclick = () => zu(true);
  });
  ui.skate = (z) => {
    skateEl.parentNode.classList.toggle('ly-minispiel', !!z);   // Auftragsbox ausblenden, solange man skatet (Handy: sonst überdeckt)
    if (!z) { skateEl.hidden = true; skateKn.hidden = true; skateEl.innerHTML = ''; skateKn.innerHTML = ''; skateWeg = null; skateEinheit = null; return; }
    if (skateEl.hidden) {
      skateEl.hidden = false; skateKn.hidden = false;
      skateEl.innerHTML = '<div class="ly-skate-kopf">Skate-Session</div><div class="ly-skate-werte"><span data-s="zeit"></span><b data-s="punkte"></b><span data-s="combo"></span></div><div class="ly-skate-ziel" data-s="ziel"></div><div class="ly-skate-bal" data-s="bal" hidden><i></i></div><div class="ly-skate-trick" data-s="trick">Sprung halten = höher · in der Luft 1/2/3 = Trick</div>';
      skateKn.innerHTML = '<div class="ly-skate-tricks"><button type="button" data-t="kickflip">Kickflip<kbd>1</kbd></button><button type="button" data-t="shove">Shove-it<kbd>2</kbd></button><button type="button" data-t="dreh">180<kbd>3</kbd></button></div><button type="button" data-s="sprung">Sprung<kbd>Leertaste halten</kbd></button><button type="button" data-s="weg">Absteigen<kbd>E</kbd></button>';
      skateKn.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (ui.onSkateTrick) ui.onSkateTrick(b.dataset.t); }));
      const sp = skateKn.querySelector('[data-s="sprung"]');
      sp.addEventListener('pointerdown', (e) => { e.preventDefault(); input.press('jump'); });
      for (const t of ['pointerup', 'pointerleave', 'pointercancel']) sp.addEventListener(t, () => input.release('jump'));
      skateKn.querySelector('[data-s="weg"]').onclick = () => { if (skateWeg) skateWeg(); };
      const hb = document.createElement('button'); hb.type = 'button'; hb.dataset.s = 'hilfe'; hb.className = 'ly-skate-hilfe'; hb.hidden = true;
      hb.onclick = () => { if (ui.onSkateHilfe) ui.onSkateHilfe(); }; skateKn.appendChild(hb);
    }
    if (z.hilfe !== undefined) { const hb = skateKn.querySelector('[data-s="hilfe"]'); if (hb) { hb.hidden = z.hilfe === null; hb.textContent = z.hilfe ? 'Hilfe: an' : 'Profi'; hb.classList.toggle('an', !!z.hilfe); } }
    if (z.weg) skateWeg = z.weg;
    if (z.kopf) skateEl.querySelector('.ly-skate-kopf').textContent = z.kopf;
    if (z.ohneTricks !== undefined) { const t = skateKn.querySelector('.ly-skate-tricks'); if (t) t.hidden = !!z.ohneTricks; }
    if (z.minispiel !== undefined) {   // Minispiel statt Fahrt: kein „Sprung“, und „Absteigen“ heißt „Aufhören“
      const sp = skateKn.querySelector('[data-s="sprung"]'), wg = skateKn.querySelector('[data-s="weg"]');
      if (sp) { sp.hidden = z.minispiel === true; if (typeof z.minispiel === 'string') { const b = sp.querySelector('b') || sp.firstChild; if (b) b.textContent = z.minispiel; const kb = sp.querySelector('kbd'); if (kb && !/\(/.test(z.minispiel)) kb.textContent = 'Leertaste'; } } if (wg && z.minispiel) { const b = wg.querySelector('b') || wg; if (!wg.dataset.alt) wg.dataset.alt = wg.innerHTML; wg.innerHTML = 'Aufhören'; } else if (wg && wg.dataset.alt) { wg.innerHTML = wg.dataset.alt; delete wg.dataset.alt; }
    }
    if (z.tacho != null) skateEl.querySelector('[data-s="zeit"]').textContent = z.tacho + ' km/h';
    if (z.rest != null) skateEl.querySelector('[data-s="zeit"]').textContent = '⏱ ' + Math.max(0, Math.ceil(z.rest)) + ' s';
    if (z.einheit) skateEinheit = z.einheit;
    if (z.punkte != null) skateEl.querySelector('[data-s="punkte"]').textContent = z.punkte + ' ' + (skateEinheit ? skateEinheit[z.punkte === 1 ? 0 : 1] : (z.punkte === 1 ? 'Punkt' : 'Punkte'));
    if (z.combo != null) skateEl.querySelector('[data-s="combo"]').textContent = z.combo > 1 ? '×' + z.combo : '';
    if (z.ziel != null) skateEl.querySelector('[data-s="ziel"]').textContent = z.ziel;
    if (z.bal !== undefined) { const b = skateEl.querySelector('[data-s="bal"]'); b.hidden = z.bal === null; if (z.bal !== null) { b.querySelector('i').style.left = (50 + Math.max(-1, Math.min(1, z.bal)) * 46) + '%'; b.classList.toggle('kritisch', Math.abs(z.bal) > 0.7); } }
    if (z.gross) ui.ansage(z.gross, z.farbe);
    if (z.trick) { const t = skateEl.querySelector('[data-s="trick"]'); t.textContent = z.trick; t.classList.remove('neu'); void t.offsetWidth; t.classList.add('neu'); }
  };

  // Anspannung live (oben in der Mitte): Zahl, Balken und Verlauf. Sie steigt erst und fällt dann – wenn man bleibt.
  ui.mut = (m) => {
    if (!m) { mutEl.hidden = true; mutEl.innerHTML = ''; return; }
    mutEl.hidden = false;
    const v = m.verlauf || [], n = Math.max(2, v.length);
    const pkt = v.map((w, i) => (i / (n - 1) * 120).toFixed(1) + ',' + (34 - w / 10 * 32).toFixed(1)).join(' ');
    mutEl.innerHTML = '<div class="ly-mut-kopf">' + esc(m.titel) + '</div>' +
      '<div class="ly-mut-zeile"><span class="ly-mut-wort">Anspannung</span><b>' + Math.round(m.wert) + '</b><span class="ly-mut-bar"><i style="width:' + Math.round(m.wert * 10) + '%"></i></span></div>' +
      '<svg class="ly-mut-kurve" viewBox="0 0 120 36" aria-hidden="true"><polyline points="' + pkt + '"/></svg>' +
      '<div class="ly-mut-fuss">' + esc(m.hinweis || '') + (m.rest > 0 ? ' · noch ' + m.rest + ' s' : '') + '</div>';
  };

  // „Kurz raus“: Das Spiel wartet. Atmen, 5-4-3-2-1 oder einfach zurück. Jederzeit, außer mitten im Gespräch.
  const LEXIKON = [
    ['Story', 'Bilder oder Videos, die nach 24 Stunden verschwinden. Screenshots davon bleiben aber.'],
    ['Screenshot', 'Ein Foto vom Bildschirm. Gut als Beweis. Nicht gut, um andere bloßzustellen.'],
    ['Fake', 'Etwas Gefälschtes: ein Bild, ein Chat, ein Konto. Erst prüfen: Wer? Woher? Wem schadet es?'],
    ['KI-Fake', 'Ein Bild, Video oder eine Stimme, die ein Computer erfunden hat. Oft sieht man es nicht.'],
    ['Serie', 'Wenn zwei Leute jeden Tag etwas schicken, zählt die App die Tage. Eine Zahl ist keine Freundschaft.'],
    ['Lesebestätigung', '„Gesehen 21:04“: nur gelesen. Heißt nicht, dass jemand dich nicht mag.'],
    ['Anonyme Fragen', 'Man sieht nicht, wer fragt. Gemeine Fragen darf man löschen und melden.'],
    ['Stummschalten', 'Der Chat bleibt, aber er klingelt nicht mehr. Ruhe, ohne jemanden zu blockieren.'],
    ['Blockieren', 'Die Person kann dir nicht mehr schreiben. Erlaubt, wenn dir etwas nicht guttut.'],
    ['Melden', 'Der App sagen, dass etwas gegen die Regeln ist. Die Person erfährt nicht, wer gemeldet hat.'],
    ['SePAS', 'Das Team in der Schule für Sorgen und Fragen: Herr Kuedes, Herr Mesenberg. Die Tür ist offen.'],
    ['Ich-Botschaft', '„Ich fühle mich …, wenn …“ statt „Du bist …“. Sagt, was los ist, ohne anzugreifen.'],
    ['Stopp', 'Ein klares Nein. Gilt immer. Ruhig und klar kommt es am besten an.'],
    ['Wenn-dann-Plan', '„Wenn das passiert, dann mache ich das.“ So klappen kleine Vorhaben viel öfter.'],
    ['Bodyscan', 'Von den Füßen bis zum Kopf spüren, wie es dem Körper geht. Hilft, ruhig zu werden.'],
    ['Drei Dinge suchen', 'Drei Dinge anschauen, die einfach da sind. Wer mag, macht weiter: 5 sehen, 4 spüren, 3 hören, 2 riechen, 1 Atemzug (5-4-3-2-1). Holt dich ins Hier zurück.'],
    ['Cringe', 'Jugendwort: peinlich, zum Fremdschämen.'],
    ['Lowkey', 'Jugendwort: ein bisschen, heimlich, „eigentlich schon“.'],
    ['116 111', 'Kanner- a Jugendtelefon. Anonym und gratis. Echt, nicht im Spiel.'],
    ['BEE SECURE 8002 1234', 'Hilfe bei Problemen im Internet. Gratis. Echt, nicht im Spiel.'],
  ];
  // Karte (AAA: Orientierung): alle Räume mit Namen, die eigene Position mit Blickrichtung, das Ziel als Stern
  ui.karte = ({ raeume, ich, ziele = [], titel = '', marken = [], hin = null, winter = false, eis = false }) => {   // hin(id): Raum antippen = dorthin
    const k = ebeneAuf('karte', '<button type="button" class="ly-zu" data-a="w" aria-label="Schließen">✕</button><h2>' + esc(titel || 'Wo bin ich?') + '<small>' + (hin ? 'Tipp auf einen Ort, und du bist da.' : '➤ Du · ★ Dein Ziel · Taste M oder Esc schließt die Karte.') + '</small></h2>' +
      '<div class="k-feld">' + kartenSvg({ raeume, ich, ziele, marken, hin, winter, eis }) + '</div>' +
      '<div class="k-legende"><span class="k-l">Lernen</span><span class="k-k">Kompass</span><span class="k-p">Pause</span><span class="k-s">Sport</span></div>');
    const feld = k.querySelector('.k-feld'); feld.scrollLeft = (ich.x + 107) / 174 * feld.scrollWidth - feld.clientWidth / 2;   // Handy hochkant: Karte ist breiter als das Bild, mit der eigenen Position in der Mitte
    if (hin) k.querySelectorAll('[data-hin]').forEach((b) => { b.addEventListener('click', () => hin(b.dataset.hin)); b.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); hin(b.dataset.hin); } }); });
    k.querySelector('[data-a="w"]').onclick = ebeneZu;
  };
  // Erklärung am Anfang (Auftrag 8.12.2026): Lektionen, Kompass, Jetons und was man damit macht – sechs Karten, überspringbar.
  // Kommt beim ersten Start und jederzeit über ⏸ „So funktioniert das Spiel“.
  ui.einfuehrung = () => new Promise((ok) => {
    const touch = (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
    const K = [
      ['👋', 'Willkommen in der Annexe', 'Das ist deine Schule als Spiel. Du läufst frei herum, lernst in deinem Tempo und hast Pause, wann du willst.',
        touch ? ['Linke Hälfte: Finger ziehen = laufen', 'Rechte Hälfte: wischen = umschauen', 'Großer Knopf unten rechts = Dinge benutzen'] : ['W A S D oder Pfeile = laufen', 'Maus ziehen = umschauen', 'E = Dinge benutzen']],
      ['📚', 'Lernen bringt Jetons', 'In Saal 1.04 und 1.06 lernst du am eigenen Platz und übst an der Tafel für den Modultest (Deutsch, Mathe, Français).',
        ['Lektion fertig = Jetons', 'Prüfungs-Training: Lernen → Üben → Wie im Test', 'Deine Lehrperson sieht, was du geschafft hast']],
      ['🧭', 'Kompass in der Aula', 'Vor der Bühne spielst du die Kompass-Kapitel: über dich, Gefühle, Freunde, Stress und mehr. Kurze Spiele statt langer Texte.',
        ['Code von der Tafel eintippen (Buch oben rechts) oder in der Aula wählen', 'Am Ende: Kapitel-Check und dein Blatt', 'Auch Kompass bringt Jetons']],
      ['💰', 'Was du mit Jetons machst', 'Jetons gibt es fürs Lernen und für die Aufgaben bei „Fürs echte Leben“. Damit kaufst du im Shop an deinem Spind Kappen, Schuhe, Outfits und sogar ein Haustier.',
        ['Mehr Jetons = höheres Level, neue Sachen werden frei', 'Im Sport-Menü: Snowboard und Schneeballschlacht freischalten', 'Sport bringt keine Jetons. Für richtig schwere Meisterstücke gibt es aber Teile, die sonst niemand hat']],
      ['⚽', 'Pause: Sport und Spiele', 'Im Hof, auf dem Stade und in der Kantine gibt es Basketball, Fußball, Elfmeter, Skaten, Tischtennis, Kicker, Billard und Darts.',
        ['Ball oben rechts: jedes Spiel von überall starten', 'Brett oben rechts: Skateboard oder Trottinette fahren', '🏅 Jeden Tag eine Sport-Challenge, Sport-Rang von Rookie bis Ikone', '🏆 Pausen-Turnier, 🔥 Rivale des Tages und 🃏 Spielerkarte im Sport-Menü']],
      ['🎯', 'Dein erstes Ziel', 'Geh zum Brett in der Halle (links). Dort steht, was deine Lehrperson für dich vorbereitet hat.',
        ['📌 Brett: Auftrag, Mein Jahr, Wo ist was?', 'Pause-Zeichen oben rechts: durchatmen, Hilfe, diese Erklärung', 'Oben unter „Mehr“: Mein Jahr mit allem, was du geschafft hast']],
    ];
    let i = 0, zu = false;
    const fertig = () => { if (zu) return; zu = true; document.removeEventListener('keydown', taste, true); ebeneZu(); ok(); };
    const zeig = () => {
      const [sy, titel, text, punkte] = K[i];
      const k = ebeneAuf('einf', '<div class="ly-einf"><div class="ly-einf-punkte">' + K.map((_, j) => '<i class="' + (j === i ? 'an' : j < i ? 'war' : '') + '"></i>').join('') + '</div>' +
        '<div class="ly-einf-sy">' + sy + '</div><h2>' + esc(titel) + '</h2><p>' + esc(text) + '</p><ul>' + punkte.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
        '<div class="ly-t-knoepfe">' + (i > 0 ? '<button type="button" class="ly-btn" data-e="zur">Zurück</button>' : '<button type="button" class="ly-btn" data-e="weg">Überspringen</button>') +
        '<button type="button" class="ly-btn ly-primaer" data-e="vor">' + (i < K.length - 1 ? 'Weiter' : 'Los geht’s') + '</button></div></div>');
      k.querySelector('[data-e="vor"]').onclick = () => { if (i < K.length - 1) { i++; zeig(); } else fertig(); };
      const z = k.querySelector('[data-e="zur"]'); if (z) z.onclick = () => { i--; zeig(); };
      const w = k.querySelector('[data-e="weg"]'); if (w) w.onclick = fertig;
    };
    const taste = (e) => { if (ebene.hidden || ebene.dataset.art !== 'einf') { if (!zu) { zu = true; document.removeEventListener('keydown', taste, true); ok(); } return; }   // von außen geschlossen: Tasten freigeben
      if (e.code === 'Enter' || e.code === 'KeyE' || e.code === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); if (i < K.length - 1) { i++; zeig(); } else fertig(); } else if (e.code === 'ArrowLeft' && i > 0) { e.preventDefault(); e.stopPropagation(); i--; zeig(); } else if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); fertig(); } };
    document.addEventListener('keydown', taste, true);
    zeig();
  });
  ui.kurzRaus = () => new Promise((ok) => {
    // Drei Dinge suchen = der Anfang von 5-4-3-2-1 (Heft #00: 5 sehen, 4 spüren, 3 hören, 2 riechen). Nach den drei Dingen darf man aufhören.
    const SINNE = ['Such drei Dinge, die du siehst. Etwas Buntes. Etwas Graues. Ein Schild.', 'Noch zwei mehr. Dann sind es fünf.', 'Spür 4 Dinge: Füße am Boden, Stuhl, Ärmel, deine Hände.', 'Hör hin. 3 Geräusche, ganz egal welche.', 'Riech 2 Dinge. Oder such 2 Farben, die dir gefallen.', 'Ein Atemzug. Ganz langsam aus.'];
    let zu = false;
    const ende = () => { if (zu) return; zu = true; ui.rausZu = null; ebeneZu(); ok(); };
    ui.rausZu = ende;
    const start = () => {
      const kl = (w, z, t) => '<button type="button" data-w="' + w + '"><kbd>' + z + '</kbd><span>' + t + '</span></button>';
      const k = ebeneAuf('raus', '<div class="ly-t-kicker">Kurz raus</div><h2>Kurze Pause.</h2><p class="ly-leer">Was hilft dir gerade?</p><div class="ly-d-optionen ly-pause-gross">' +
        kl('atem', '◯', 'Atmen mit dem Kreis') + kl('sinne', '🖐', 'Drei Dinge suchen') + (ui.bodyscanFrei && ui.bodyscanFrei() ? kl('scan', '🧍', 'Bodyscan: Füße bis Kopf') : '') +
        '</div><button type="button" class="ly-btn ly-primaer ly-pause-zu" data-w="zu">Zurück ins Spiel</button><div class="ly-d-optionen ly-pause-klein">' +
        kl('ziel', '📍', 'Was soll ich gerade tun?') + kl('fest', '↺', 'Ich stecke fest') + (ui.onKarte ? kl('karte', '🗺️', 'Karte') : '') + kl('einf', '❔', 'So funktioniert das Spiel') +
        kl('lexikon', '📖', 'Was bedeutet …?') + kl('einst', '⚙', 'Einstellungen') + (VERLAUF.length ? kl('verlauf', '💬', 'Was wurde gesagt?') : '') + (sagtListe().length ? kl('sagt', '4', '„Sagt keiner so“ – ' + sagtListe().length + ' Sätze') : '') +
        kl('hilfe', '🆘', 'Hilfe holen (echt, nicht im Spiel)') + '</div>');
      k.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => wahl(b.dataset.w); });
      // Die Ziffern auf den Knöpfen funktionieren auch wirklich (vorher nur Dekoration)
      const ziffer = (e) => { if (!ebene.contains(k)) { document.removeEventListener('keydown', ziffer, true); return; }
        const w = { Digit1: 'atem', Digit2: 'sinne', Digit3: 'zu', Digit4: 'sagt' }[e.code]; if (w && k.querySelector('[data-w="' + w + '"]')) { e.preventDefault(); e.stopPropagation(); document.removeEventListener('keydown', ziffer, true); wahl(w); } };
      document.addEventListener('keydown', ziffer, true);
    };
    const sinne = (i) => {
      if (i >= SINNE.length) { start(); return; }
      const k = ebeneAuf('raus', '<div class="ly-t-kicker">' + (i === 0 ? '🖐 Drei Dinge suchen' : '5-4-3-2-1 · alle Sinne') + '</div><h2>' + esc(SINNE[i]) + '</h2><p class="ly-leer">Lass dir Zeit. Das Spiel läuft nicht weg.</p>' +
        (i === 0 ? '<button type="button" class="ly-btn ly-primaer" data-a="ok">Geht wieder</button><button type="button" class="ly-btn" data-a="w">Weiter: alle Sinne</button>' : '<button type="button" class="ly-btn ly-primaer" data-a="w">Weiter</button>'));
      k.querySelector('[data-a="w"]').onclick = () => sinne(i + 1);
      const okB = k.querySelector('[data-a="ok"]'); if (okB) okB.onclick = () => start();
    };
    // Bodyscan (aus Kap. 9): geführt, Schritt für Schritt – freigeschaltet, sobald man ihn in der Aula gemacht hat.
    const SCAN = ['Füße. Spür den Boden. Drück die Zehen kurz rein. Loslassen.', 'Beine. Schwer oder leicht? Beides ist okay.', 'Bauch. Eine Hand drauf. Er hebt sich beim Einatmen.',
      'Schultern. Hoch zu den Ohren … und fallen lassen.', 'Hände. Faust machen. Ganz fest. Und auf.', 'Gesicht. Kiefer locker. Stirn glatt.', 'Einmal ganz. Langsam ausatmen. Du bist hier.'];
    const scan = (i) => {
      if (i >= SCAN.length) { start(); return; }
      const k = ebeneAuf('raus', '<div class="ly-t-kicker">Bodyscan · ' + (i + 1) + ' von ' + SCAN.length + '</div><h2>' + esc(SCAN[i]) + '</h2><p class="ly-leer">Augen zu, wenn du magst. Kein Zeitdruck.</p><button type="button" class="ly-btn ly-primaer" data-a="w">Weiter</button>');
      if (ui.autoVorlesen) vorlesen(SCAN[i]);
      k.querySelector('[data-a]').onclick = () => scan(i + 1);
    };
    const wahl = async (w) => {
      if (w === 'atem') { await ui.atem(); if (!zu) start(); }
      else if (w === 'scan') scan(0);
      else if (w === 'einf') { await ui.einfuehrung(); if (!zu) start(); }
      else if (w === 'karte') { ende(); ui.onKarte && ui.onKarte(); }
      else if (w === 'garderobe') { ende(); ui.onGarderobe && ui.onGarderobe(); }
      else if (w === 'training') { ende(); ui.onTraining(); }
      else if (w === 'jahr') { ende(); ui.onMeinJahr && ui.onMeinJahr(); }
      else if (w === 'verlauf') {
        const zeilen = VERLAUF.slice(-30).map((z) => '<p class="ly-vl-z">' + (z.wer ? '<b style="color:' + esc(z.farbe) + '">' + esc(z.wer) + '</b> ' : '<i>') + esc(z.text) + (z.wer ? '' : '</i>') + '</p>').join('');
        const k = ebeneAuf('raus', '<div class="ly-t-kicker">Was wurde gesagt?</div><h2>Die letzten Sätze</h2><div class="ly-vl">' + zeilen + '</div><button type="button" class="ly-btn ly-primaer" data-a="w">Zurück</button>');
        const box = k.querySelector('.ly-vl'); box.scrollTop = box.scrollHeight;
        k.querySelector('[data-a="w"]').onclick = start;
      }
      else if (w === 'lexikon') {
        const k = ebeneAuf('raus', '<div class="ly-t-kicker">Was bedeutet …?</div><h2>Wörter aus dem Spiel</h2><dl class="ly-lex">' +
          LEXIKON.map(([a, b]) => '<dt>' + esc(a) + '</dt><dd>' + esc(b) + '</dd>').join('') + '</dl><button type="button" class="ly-btn ly-primaer" data-a="w">Zurück</button>');
        k.querySelector('[data-a="w"]').onclick = start;
      }
      else if (w === 'sinne') sinne(0);
      else if (w === 'einst') einstPanel(start);
      else if (w === 'ziel') {
        const z = (ui.zielJetzt && ui.zielJetzt()) || { titel: 'Freie Zeit', ziel: 'Schau dich um. Rede mit Leuten.' };
        const k = ebeneAuf('raus', '<div class="ly-t-kicker">Was soll ich gerade tun?</div><h2>' + esc(z.titel) + '</h2><p class="ly-leer">' + esc(z.ziel) + '</p><p class="ly-leer">Tipp: Der gelbe Pfeil und das Zeichen über einer Person zeigen dir den Weg.</p><button type="button" class="ly-btn ly-primaer" data-a="w">Zurück</button>');
        k.querySelector('[data-a="w"]').onclick = start;
      }
      else if (w === 'hilfe') {
        const k = ebeneAuf('raus', '<div class="ly-t-kicker">Hilfe holen</div><h2>Wenn dich etwas wirklich belastet</h2>' +
          '<p class="ly-leer">Du musst das nicht allein schaffen. Im echten Leben kannst du mit jemandem reden:</p>' +
          '<ul class="ly-hilfe"><li><b>Eine Person in der Schule</b> – eine Lehrkraft, jemand vom SePAS oder dein Tutor.</li>' +
          '<li><b>116 111</b> – Kanner- a Jugendtelefon. Anonym und gratis.</li>' +
          '<li><b>8002 1234</b> – BEE SECURE Helpline: bei Problemen im Internet.</li>' +
          '<li><b>112</b> – Notruf, wenn jemand in Gefahr ist.</li></ul>' +
          '<button type="button" class="ly-btn ly-primaer" data-a="w">Zurück</button>');
        k.querySelector('[data-a="w"]').onclick = start;
      }
      else if (w === 'fest') { ende(); if (ui.onFest) ui.onFest(); }
      else if (w === 'sagt') {
        const l = sagtListe(); const text = l.map((x) => '[' + x.wer + ', ' + x.text + ']').join('\n');
        const k = ebeneAuf('raus', '<div class="ly-t-kicker">Sagt keiner so</div><h2>' + l.length + ' Sätze klingen falsch</h2><p class="ly-leer">Nur auf diesem Gerät. Ohne Namen. Kopieren und an die Lehrperson geben.</p>' +
          '<textarea class="ly-sagt-text" readonly rows="8">' + esc(text) + '</textarea><div class="ly-t-knoepfe"><button type="button" class="ly-btn ly-primaer" data-a="kopie">Kopieren</button><button type="button" class="ly-btn" data-a="leeren">Liste leeren</button><button type="button" class="ly-btn" data-a="w">Zurück</button></div>');
        k.querySelector('[data-a="kopie"]').onclick = async (e) => { const ta = k.querySelector('textarea'); ta.select(); try { await navigator.clipboard.writeText(text); } catch (x) { try { document.execCommand('copy'); } catch (y) { /* egal */ } } e.target.textContent = 'Kopiert ✓'; };
        k.querySelector('[data-a="leeren"]').onclick = () => { try { localStorage.removeItem(SAGT); } catch (x) { /* egal */ } start(); };
        k.querySelector('[data-a="w"]').onclick = start;
      }
      else ende();
    };
    start();
  });

  // Wochenrückblick: vorher und nachher, ohne Bewertung
  ui.woche = (eintraege) => new Promise((ok) => {
    const balken = (n, max) => '<span class="ly-w-bar"><i style="width:' + Math.round(n / max * 100) + '%"></i></span>';
    const k = ebeneAuf('woche', '<div class="ly-t-kicker">Deine Woche</div><h2>Vorher und nachher</h2>' + (eintraege.length ? '<ul class="ly-woche">' + eintraege.map((e) =>
      '<li><b>' + esc(e.titel) + '</b><div><small>vorher</small>' + balken(e.vorher, 5) + '<em>' + e.vorher + '</em></div><div><small>nachher</small>' + balken(e.nachher, 5) + '<em>' + e.nachher + '</em></div><small class="ly-w-notiz">' + esc(e.notiz || '') + '</small></li>').join('') + '</ul>' : '<p class="ly-leer">Diese Woche gab es keine Stufe. Auch okay.</p>') +
      '<button type="button" class="ly-btn ly-primaer" data-a="w">Weiter <kbd>E</kbd></button>');
    const fertig = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(); };
    const taste = (e) => { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); fertig(); } };
    document.addEventListener('keydown', taste, true);
    k.querySelector('[data-a]').onclick = fertig;
  });

  // ---------- Arbeitsblatt am eigenen Platz (Aufgaben aus den Kernkompetenz-Blättern der Toolbox) ----------
  // Wahl: welches Blatt? (mit Fortschritt) – eigene Aufgaben der Lehrperson zuerst
  ui.blattWahl = ({ blaetter, stand = {}, lehrer = null, faecher = [], fach = 'mathe' }) => new Promise((ok) => {
    const k = ebeneAuf('blattwahl', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><div class="ly-t-kicker">Dein Platz</div><h2>Was machst du?</h2><div class="ly-bw-liste"></div>');
    const liste = k.querySelector('.ly-bw-liste');
    const knopf = (wert, titel, unter, fertig) => '<button type="button" data-b="' + esc(wert) + '"><b>' + esc(titel) + '</b><small>' + esc(unter) + '</small>' + (fertig ? '<i class="' + (fertig.richtig === fertig.gesamt ? 'voll' : '') + '">' + fertig.richtig + '/' + fertig.gesamt + '</i>' : '') + '</button>';
    let f = faecher.find((x) => x.id === fach) || faecher[0], modul = f ? f.modul : 1;
    const zeige = () => {
      let h = '';
      if (lehrer) h += '<h3 class="ly-bw-h">Von deiner Lehrperson</h3>' + knopf('lehrer', lehrer.titel, 'Aufgaben aus dem Unterricht', null);
      if (f) {
        const m = f.module.find((x) => x.nr === modul) || f.module[0];
        h += '<div class="ly-bw-faecher">' + faecher.map((x) => '<button type="button" data-fach="' + x.id + '" class="' + (x === f ? 'an' : '') + '">' + esc(x.name) + '</button>').join('') + '</div>' +
          '<h3 class="ly-bw-h">' + esc(f.name) + ' – in welchem Modul bist du?</h3><div class="ly-bw-module">' + f.module.map((x) => (x.nr === TE_NR[0] ? '<span class="ly-bw-te">Technique</span>' : '') + '<button type="button" data-m="' + x.nr + '" class="' + (x.nr === m.nr ? 'an' : '') + '">' + stufeKurz(x.nr) + '</button>').join('') + '</div>' +
          '<p class="ly-bw-ziel"><b>' + esc(stufeName(m.nr)) + ': ' + esc(m.titel) + '</b>' + (m.ziele.length ? ' · ' + esc(m.ziele.join(' · ')) : '') + '</p>' +
          (testCode(f.id, m.nr) ? knopf('test:' + f.id + ':' + m.nr, '📚 Prüfungs-Training', 'Lernen, üben, Probe-Test. 10 Minuten am Tag reichen.', null) : '') +
          ((f.lektionen || []).find((x) => x.nr === m.nr) ? '<h3 class="ly-bw-h">Unterricht – Lektionen</h3>' + (f.lektionen.find((x) => x.nr === m.nr).lektionen.map((l, i) => { const st = (f.lstand || {})[l.id];
            return knopf('lektion:' + f.id + ':' + m.nr + ':' + l.id, 'Lektion ' + (i + 1) + ': ' + l.titel, l.ziel, st ? { richtig: st.richtig, gesamt: st.gesamt } : null); }).join('')) + '<h3 class="ly-bw-h">Training</h3>' : m.blaetter.length ? '<h3 class="ly-bw-h">Kurze Blätter</h3>' : '') +
          m.blaetter.map((b) => knopf(f.id + ':' + m.nr + ':' + b.id, b.titel, f.id === 'mathe' ? 'Mit Erklärung · neue Zahlen bei jedem Mal' : 'Mit Erklärung · neue Aufgaben bei jedem Mal', (f.stand || {})[b.id])).join('');
      }
      h += '<h3 class="ly-bw-h">Kernkompetenzen (Toolbox)</h3>' + blaetter.map((b) => knopf(b.id, b.modul + ' · ' + b.titel, b.aufgaben.length + ' Aufgaben', stand[b.id])).join('');
      h += knopf('nix', 'Nur sitzen', 'Kurz durchatmen. Niemand will was.', null);
      liste.innerHTML = h;
      liste.querySelectorAll('[data-b]').forEach((b) => { b.onclick = () => fertig(b.dataset.b); });
      liste.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { modul = +b.dataset.m; zeige(); }; });
      liste.querySelectorAll('[data-fach]').forEach((b) => { b.onclick = () => { f = faecher.find((x) => x.id === b.dataset.fach); modul = f.modul; zeige(); }; });
    };
    const fertig = (w) => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(w === 'nix' ? 'nix' : w + (w.startsWith('mathe:') ? '' : '')); };
    const taste = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); fertig('nix'); } };
    document.addEventListener('keydown', taste, true);
    k.querySelector('.ly-zu').onclick = () => fertig('nix');
    zeige();
  });

  // ---------- Lernformen im Unterricht (am eigenen Platz). Alle geben { fehler } zurück; Fehler sind erlaubt, es geht weiter. ----------
  const mische = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lernKopf = (kicker, titel, hilfe) => '<div class="ly-t-kicker">' + esc(kicker) + '</div><h2>' + esc(titel) + '</h2>' + (hilfe ? '<p class="ly-leer">' + esc(hilfe) + '</p>' : '');
  const weiterKnopf = '<button type="button" class="ly-btn ly-primaer" data-a="w">Weiter <kbd>E</kbd></button>';
  const mitWeiter = (k, zu) => { const t = (e) => { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); document.removeEventListener('keydown', t, true); zu(); } }; document.addEventListener('keydown', t, true); k.querySelector('[data-a="w"]').onclick = () => { document.removeEventListener('keydown', t, true); zu(); }; };

  // Satzbau-Puzzle: Wörter in die richtige Reihenfolge tippen (Satzstellung sichtbar machen)
  ui.satzbau = ({ titel = 'Satzbau', saetze }) => new Promise((ok) => {
    const k = ebeneAuf('lern', lernKopf(titel, 'Tippe die Wörter in der richtigen Reihenfolge.', '') + '<div class="ly-sb-satz"></div><div class="ly-sb-teile"></div><p class="ly-ich-tipp" hidden></p><div class="ly-sb-fuss"></div>');
    let nr = 0, pos = 0, fehler = 0, teile = [];
    const satz = k.querySelector('.ly-sb-satz'), box = k.querySelector('.ly-sb-teile'), tipp = k.querySelector('.ly-ich-tipp'), fuss = k.querySelector('.ly-sb-fuss');
    const zeige = () => {
      const s = saetze[nr]; pos = 0; tipp.hidden = true; fuss.innerHTML = '<small>Satz ' + (nr + 1) + ' von ' + saetze.length + '</small>';
      satz.innerHTML = s.woerter.map(() => '<span class="ly-sb-luecke"></span>').join('');
      teile = mische(s.woerter.map((w, i) => ({ w, i })));
      box.innerHTML = teile.map((t, j) => '<button type="button" data-j="' + j + '">' + esc(t.w) + '</button>').join('');
      box.querySelectorAll('[data-j]').forEach((b) => { b.onclick = () => tippe(+b.dataset.j, b); });
    };
    const tippe = (j, b) => {
      const s = saetze[nr], t = teile[j];
      if (s.woerter[pos] !== t.w) { fehler++; b.classList.remove('falsch'); void b.offsetWidth; b.classList.add('falsch'); tipp.hidden = false; tipp.textContent = '💡 ' + (s.tipp || 'Welches Wort kommt jetzt?'); return; }
      satz.children[pos].textContent = t.w; satz.children[pos].classList.add('gut'); b.disabled = true; pos++; tipp.hidden = true;
      if (pos === s.woerter.length) {
        nr++;
        if (nr < saetze.length) { fuss.innerHTML = '<p class="ly-ich-gut">✓ Richtig!</p>'; setTimeout(zeige, 800); }
        else { fuss.innerHTML = '<p class="ly-ich-gut">✓ Alle Sätze gebaut.</p>' + weiterKnopf; mitWeiter(k, () => { ebeneZu(); ok({ fehler }); }); }
      }
    };
    zeige();
  });

  // Paare finden: links antippen, dann das passende rechts
  ui.paare = ({ titel = 'Paare finden', frage = 'Was gehört zusammen?', paare }) => new Promise((ok) => {
    const rechts = mische(paare.map((p, i) => i));
    const k = ebeneAuf('lern', lernKopf(titel, frage, 'Erst links tippen, dann rechts.') + '<div class="ly-pa"><div class="ly-pa-sp">' + paare.map((p, i) => '<button type="button" data-l="' + i + '"' + ([...p[0]].length <= 3 ? ' class="symbol"' : '') + '>' + esc(p[0]) + '</button>').join('') +
      '</div><div class="ly-pa-sp">' + rechts.map((i) => '<button type="button" data-r="' + i + '">' + esc(paare[i][1]) + '</button>').join('') + '</div></div><div class="ly-sb-fuss"></div>');
    let links = null, fertig = 0, fehler = 0;
    k.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { if (b.disabled) return; k.querySelectorAll('[data-l]').forEach((x) => x.classList.remove('an')); b.classList.add('an'); links = +b.dataset.l; }; });
    k.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => {
      if (links == null || b.disabled) return;
      const lb = k.querySelector('[data-l="' + links + '"]');
      if (+b.dataset.r === links) { b.disabled = lb.disabled = true; b.classList.add('gut'); lb.classList.add('gut'); lb.classList.remove('an'); links = null; fertig++;
        if (fertig === paare.length) { k.querySelector('.ly-sb-fuss').innerHTML = '<p class="ly-ich-gut">✓ Alle Paare gefunden.</p>' + weiterKnopf; mitWeiter(k, () => { ebeneZu(); ok({ fehler }); }); } }
      else { fehler++; b.classList.remove('falsch'); void b.offsetWidth; b.classList.add('falsch'); }
    }; });
  });

  // Hörübung: der Satz wird vorgelesen (🔊, nochmal möglich); ohne Sprachausgabe steht er da. Dann die Frage beantworten.
  ui.hoeren = ({ titel = 'Hören', items }) => new Promise((ok) => {
    const k = ebeneAuf('lern', lernKopf(titel, 'Hör gut zu.', '') + '<div class="ly-ho"><button type="button" class="ly-ho-play" data-a="play">🔊 Anhören</button><p class="ly-ho-text" hidden></p><h3 class="ly-ho-frage"></h3><div class="ly-d-optionen"></div></div><div class="ly-sb-fuss"></div>');
    let nr = 0, fehler = 0, versucht = false;
    const kannSprechen = !!(speech && speech.available);
    const sag = () => { const it = items[nr]; if (!it) return; if (kannSprechen) speech.speak(it.sagen, { interrupt: true }); else { const t = k.querySelector('.ly-ho-text'); t.hidden = false; t.textContent = '„' + it.sagen + '“'; } };
    const zeige = () => {
      const it = items[nr]; versucht = false;
      k.querySelector('.ly-ho-text').hidden = true; k.querySelector('.ly-ho-frage').textContent = it.frage;
      k.querySelector('.ly-sb-fuss').innerHTML = '<small>' + (nr + 1) + ' von ' + items.length + (kannSprechen ? '' : ' · ohne Ton: lies den Satz') + '</small>';
      const opt = k.querySelector('.ly-d-optionen'), reihe = mische(it.optionen.map((o, i) => i));
      opt.innerHTML = reihe.map((i, p) => '<button type="button" data-i="' + i + '"><kbd>' + (p + 1) + '</kbd><span>' + esc(it.optionen[i]) + '</span></button>').join('');
      opt.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => antwort(+b.dataset.i, b); });
      setTimeout(sag, 350);
    };
    const antwort = (i, b) => {
      const it = items[nr];
      if (i !== it.richtig) { fehler++; versucht = true; b.classList.add('falsch'); b.disabled = true; const t = k.querySelector('.ly-ho-text'); t.hidden = false; t.textContent = '„' + it.sagen + '“'; return; }
      b.classList.add('gut'); nr++;
      if (nr < items.length) setTimeout(zeige, 700);
      else { k.querySelector('.ly-sb-fuss').innerHTML = '<p class="ly-ich-gut">✓ Gut zugehört.</p>' + weiterKnopf; mitWeiter(k, () => { if (speech) speech.cancel(); ebeneZu(); ok({ fehler }); }); }
    };
    k.querySelector('[data-a="play"]').onclick = sag;
    zeige();
  });

  // Uhr lesen: analoge Uhr, die passende Uhrzeit in Worten wählen
  ui.uhrspiel = ({ titel = 'Uhr lesen', items }) => new Promise((ok) => {
    const k = ebeneAuf('lern', lernKopf(titel, 'Wie spät ist es?', '') + '<div class="ly-uh"><svg viewBox="-110 -110 220 220" class="ly-uh-uhr"></svg><div class="ly-d-optionen"></div></div><div class="ly-sb-fuss"></div>');
    let nr = 0, fehler = 0;
    const zeichne = (zeit) => {
      const [h, m] = zeit.split(':').map(Number), aw = (m / 60) * 360, hw = ((h % 12) / 12) * 360 + m / 2;
      const zeiger = (w, l, d, f) => { const r = (w - 90) * Math.PI / 180; return '<line x1="0" y1="0" x2="' + (Math.cos(r) * l).toFixed(1) + '" y2="' + (Math.sin(r) * l).toFixed(1) + '" stroke="' + f + '" stroke-width="' + d + '" stroke-linecap="round"/>'; };
      let striche = ''; for (let i = 0; i < 60; i++) { const r = i * 6 * Math.PI / 180, a = i % 5 ? 92 : 84; striche += '<line x1="' + (Math.cos(r) * a).toFixed(1) + '" y1="' + (Math.sin(r) * a).toFixed(1) + '" x2="' + (Math.cos(r) * 98).toFixed(1) + '" y2="' + (Math.sin(r) * 98).toFixed(1) + '" stroke="#2b3a55" stroke-width="' + (i % 5 ? 1.5 : 4) + '"/>'; }
      let zahlen = ''; for (let i = 1; i <= 12; i++) { const r = (i * 30 - 90) * Math.PI / 180; zahlen += '<text x="' + (Math.cos(r) * 70).toFixed(1) + '" y="' + (Math.sin(r) * 70 + 7).toFixed(1) + '" text-anchor="middle" font-size="19" font-weight="800" fill="#2b3a55">' + i + '</text>'; }
      k.querySelector('.ly-uh-uhr').innerHTML = '<circle r="104" fill="#fffaf0" stroke="#2b3a55" stroke-width="6"/>' + striche + zahlen + zeiger(hw, 50, 9, '#2b3a55') + zeiger(aw, 80, 5, '#d9523c') + '<circle r="7" fill="#2b3a55"/>';
    };
    const zeige = () => {
      const it = items[nr]; zeichne(it.zeit);
      k.querySelector('.ly-sb-fuss').innerHTML = '<small>Uhr ' + (nr + 1) + ' von ' + items.length + (it.hinweis ? ' · ' + esc(it.hinweis) : '') + '</small>';
      const opt = k.querySelector('.ly-d-optionen'), reihe = mische(it.optionen.map((o, i) => i));
      opt.innerHTML = reihe.map((i, p) => '<button type="button" data-i="' + i + '"><kbd>' + (p + 1) + '</kbd><span>' + esc(it.optionen[i]) + '</span></button>').join('');
      opt.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { if (+b.dataset.i !== it.richtig) { fehler++; b.classList.add('falsch'); b.disabled = true; return; } b.classList.add('gut'); nr++;
        if (nr < items.length) setTimeout(zeige, 650); else { k.querySelector('.ly-sb-fuss').innerHTML = '<p class="ly-ich-gut">✓ Alle Uhren gelesen.</p>' + weiterKnopf; mitWeiter(k, () => { ebeneZu(); ok({ fehler }); }); } }; });
    };
    zeige();
  });

  // Groß oder klein: die Wörter antippen, die man großschreibt (Nomen, Namen, Satzanfang), dann prüfen
  ui.grossKlein = ({ titel = 'Groß oder klein?', saetze }) => new Promise((ok) => {
    const k = ebeneAuf('lern', lernKopf(titel, 'Tippe alle Wörter an, die man großschreibt.', 'Nomen (der/die/das passt davor), Namen und der Satzanfang.') + '<div class="ly-gk"></div><div class="ly-sb-fuss"></div>');
    let nr = 0, fehler = 0;
    const zeige = () => {
      const s = saetze[nr], box = k.querySelector('.ly-gk');
      box.innerHTML = s.woerter.map((w, i) => '<button type="button" data-i="' + i + '">' + esc(w.toLowerCase()) + '</button>').join(' ');
      box.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => b.classList.toggle('an'); });
      k.querySelector('.ly-sb-fuss').innerHTML = '<small>Satz ' + (nr + 1) + ' von ' + saetze.length + '</small> <button type="button" class="ly-btn ly-primaer" data-a="p">Prüfen</button>';
      k.querySelector('[data-a="p"]').onclick = pruefe;
    };
    const pruefe = () => {
      const s = saetze[nr], box = k.querySelector('.ly-gk'); let ok2 = true;
      box.querySelectorAll('[data-i]').forEach((b) => { const w = s.woerter[+b.dataset.i], gross = w[0] !== w[0].toLowerCase(), an = b.classList.contains('an');
        if (gross !== an) { ok2 = false; b.classList.add('falsch'); } else b.classList.remove('falsch'); });
      if (!ok2) { fehler++; return; }
      box.querySelectorAll('[data-i]').forEach((b) => { b.textContent = s.woerter[+b.dataset.i]; b.classList.add('gut'); b.disabled = true; });
      nr++;
      if (nr < saetze.length) { k.querySelector('.ly-sb-fuss').innerHTML = '<p class="ly-ich-gut">✓ Richtig!</p>'; setTimeout(zeige, 900); }
      else { k.querySelector('.ly-sb-fuss').innerHTML = '<p class="ly-ich-gut">✓ Alles richtig geschrieben.</p>' + weiterKnopf; mitWeiter(k, () => { ebeneZu(); ok({ fehler }); }); }
    };
    zeige();
  });

  // Tafelkarte im Unterricht: Ziel und Regel der Lektion, „Verstanden“ (E/Enter)
  ui.merke = ({ titel, punkte = [], ziel = '', fach = '' }) => new Promise((ok) => {
    const k = ebeneAuf('merke', '<div class="ly-mk-tafel"><div class="ly-mk-fach">' + esc(fach) + '</div>' + (ziel ? '<p class="ly-mk-ziel">Mein Ziel: ' + esc(ziel) + '</p>' : '') +
      '<h2>' + esc(titel) + '</h2><ul>' + punkte.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div><button type="button" class="ly-btn ly-primaer" data-a="ok">Verstanden <kbd>E</kbd></button>');
    const zu = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok(); };
    const taste = (e) => { if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); zu(); } };
    document.addEventListener('keydown', taste, true);
    k.querySelector('[data-a="ok"]').onclick = zu;
  });

  // Das Blatt: Papier, Kopfzeile, Merkkasten, Aufgaben mit Lücken (Zahlenfeld) oder Zeichen (< = >). Prüfen → richtig ist
  // grün und bleibt, falsch darf man nochmal. Keine Noten.
  ui.arbeitsblatt = ({ blatt, name = '', datum = '', neu = false }) => new Promise((ok) => {
    const aufg = blatt.aufgaben;
    const zeile = (a, i) => {
      if (a.wahl) return '<li data-i="' + i + '"><span class="ly-ab-nr">' + (i + 1) + '</span><span class="ly-ab-t">' + esc(a.t).replace('◻', '<span class="ly-ab-zeichen" data-z="">' + (a.wahl.includes('?') ? '…' : '?') + '</span>') + '</span><span class="ly-ab-wahl">' + a.wahl.map((w) => '<button type="button" data-w="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</span><span class="ly-ab-ok"></span></li>';
      let n = 0;
      const t = esc(a.t).replace(/_{2,}/g, () => '<input type="text" inputmode="' + (a.a.every((x) => /^[\d,]+$/.test(x)) ? 'decimal' : 'text') + '" autocapitalize="off" autocomplete="off" data-l="' + (n++) + '" aria-label="Lücke">');
      return '<li data-i="' + i + '"><span class="ly-ab-nr">' + (i + 1) + '</span><span class="ly-ab-t">' + t + '</span><span class="ly-ab-ok"></span>' + (a.tipp ? '<small class="ly-ab-tipp" hidden>💡 ' + esc(a.tipp) + '</small>' : '') + '</li>';
    };
    const fragen = []; aufg.forEach((a) => { if (a.frage && !fragen.includes(a.frage)) fragen.push(a.frage); });
    const k = ebeneAuf('blatt', '<div class="ly-ab-papier"><div class="ly-ab-kopf"><span>Annexe Junglinster · ' + esc(blatt.modul) + '</span><span>Name: <u>' + esc(name) + '</u></span><span>' + esc(datum) + '</span></div>' +
      '<h2>' + esc(blatt.titel) + '</h2><p class="ly-ab-unter">' + esc(blatt.untertitel || '') + '</p>' +
      (blatt.erkl ? '<details class="ly-ab-erkl" open><summary>So geht\'s</summary><p class="ly-ab-idee">' + esc(blatt.erkl.idee) + '</p><ol>' + blatt.erkl.schritte.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol><p class="ly-ab-bsp"><b>Beispiel:</b> ' + esc(blatt.erkl.beispiel) + '</p></details>' : '') +
      (blatt.info && blatt.info.length ? '<div class="ly-ab-merke"><b>Merke</b>' + blatt.info.map((p) => '<span>' + esc(p) + '</span>').join('') + '</div>' : '') +
      (fragen.length ? '<p class="ly-ab-frage">' + esc(fragen.join(' · ')) + '</p>' : '') +
      '<ol class="ly-ab-liste">' + aufg.map(zeile).join('') + '</ol>' +
      '<div class="ly-ab-fuss"><span class="ly-ab-stand"></span><button type="button" class="ly-btn" data-a="weg">Weglegen</button>' + (neu ? '<button type="button" class="ly-btn" data-a="neu">' + (/^Math/.test(blatt.modul || '') ? 'Neue Zahlen' : 'Neue Aufgaben') + '</button>' : '') + '<button type="button" class="ly-btn ly-primaer" data-a="pruefen">Prüfen</button></div></div>');
    const stand = k.querySelector('.ly-ab-stand');
    k.querySelectorAll('.ly-ab-wahl').forEach((w) => w.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { const z = w.parentNode.querySelector('.ly-ab-zeichen'); z.textContent = b.dataset.w; z.dataset.z = b.dataset.w; w.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('an', x === b)); }; }));
    const norm = (v) => { const t = String(v || '').trim().replace(/\s/g, '').replace(/^[−–]/, '-'); return (/^-?\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t).replace('.', ','); };   // 45.000 = 45000
    const gleich = (v, soll) => { const a = norm(v), b = norm(soll); if (a === b) return true; const x = parseFloat(a.replace(',', '.')), y = parseFloat(b.replace(',', '.')); return a !== '' && /^-?[\d,]+$/.test(a) && !isNaN(x) && x === y; };
    let richtig = 0;
    const pruefen = () => {
      richtig = 0;
      aufg.forEach((a, i) => {
        const li = k.querySelector('li[data-i="' + i + '"]'), okEl = li.querySelector('.ly-ab-ok');
        let gut;
        if (a.wahl) gut = li.querySelector('.ly-ab-zeichen').dataset.z === a.a;
        else { const f = [...li.querySelectorAll('input')]; gut = f.length === a.a.length && f.every((x, j) => gleich(x.value, a.a[j])); if (gut) f.forEach((x) => { x.readOnly = true; }); }
        li.classList.toggle('gut', gut); li.classList.toggle('nochmal', !gut);
        okEl.textContent = gut ? '✓' : '·';
        const tp = li.querySelector('.ly-ab-tipp'); if (tp) tp.hidden = gut;
        if (gut) richtig++;
      });
      stand.textContent = richtig + ' von ' + aufg.length + (richtig === aufg.length ? ' – alles richtig!' : ' – die anderen nochmal?');
      if (richtig === aufg.length) k.querySelector('[data-a="pruefen"]').textContent = 'Fertig';
    };
    const ende = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok({ richtig, gesamt: aufg.length }); };
    const taste = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); ende(); } };
    document.addEventListener('keydown', taste, true);
    k.querySelector('[data-a="weg"]').onclick = ende;
    const nb = k.querySelector('[data-a="neu"]'); if (nb) nb.onclick = () => { document.removeEventListener('keydown', taste, true); ebeneZu(); ok({ richtig, gesamt: aufg.length, neu: true }); };
    k.querySelector('[data-a="pruefen"]').onclick = () => { if (richtig === aufg.length && k.querySelector('[data-a="pruefen"]').textContent === 'Fertig') ende(); else pruefen(); };
    const f0 = k.querySelector('input'); if (f0) setTimeout(() => { try { f0.focus({ preventScroll: true }); } catch (e) { /* egal */ } }, 60);
  });

  // Tagesrückblick beim Tageswechsel: wer dir näher oder ferner ist (statt sofortiger Herzen nach jeder Antwort)
  ui.rueckblick = (titel, untertitel, eintraege) => new Promise((ok) => {
    const k = ebeneAuf('bild', '<h2>' + esc(titel) + '</h2><p>' + esc(untertitel) + '</p>' + (eintraege.length ? '<div class="ly-t-kicker">Was hängen bleibt</div><ul class="ly-rb">' +
      eintraege.map((e) => '<li><span class="ly-j-name" style="--f:' + esc(e.farbe) + '">' + esc(e.name) + '</span><b class="' + (e.n > 0 ? 'auf' : 'ab') + '">' + (e.n > 0 ? (e.n > 1 ? 'mag dich mehr' : 'mag dich ein bisschen mehr') : (e.n < -1 ? 'ist sauer auf dich' : 'ist etwas kühler')) + '</b></li>').join('') + '</ul>' : ''));
    // Kein Auto-Schließen mehr, wenn es etwas zu lesen gibt (schwache Leser): Weiter-Knopf, Einträge nacheinander
    let zu = false; const fertig = () => { if (zu) return; zu = true; document.removeEventListener('keydown', taste, true); if (ebene.contains(k)) ebeneZu(); ok(); };
    const taste = (e) => { if (!ebene.contains(k)) { document.removeEventListener('keydown', taste, true); return; } if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); fertig(); } };
    if (eintraege.length) {
      k.querySelectorAll('.ly-rb li').forEach((li, n) => { li.style.animation = 'sz-kartein .35s ease-out ' + (0.3 + n * 0.3) + 's both'; });
      k.insertAdjacentHTML('beforeend', '<button type="button" class="ly-btn ly-primaer" data-a="w">Weiter <kbd>E</kbd></button>');
      k.querySelector('[data-a="w"]').onclick = fertig; document.addEventListener('keydown', taste, true);
    } else { k.onclick = fertig; setTimeout(fertig, 2400); }
  });

  // Plakat-Arbeit: kurzes Zwischenbild
  ui.bild = (titel, text, sek = 2.4) => new Promise((ok) => {
    const k = ebeneAuf('bild', '<h2>' + esc(titel) + '</h2><p>' + esc(text) + '</p>');
    const dauer = Math.max(sek, (String(titel) + ' ' + String(text)).split(/\s+/).length * 0.42) * 1000;   // Lesezeit nach Wortzahl
    let fertig = false; const zu = () => { if (fertig) return; fertig = true; if (ebene.contains(k)) ebeneZu(); ok(); };
    k.onclick = zu; setTimeout(zu, dauer);
  });

  // Joystick-Bild (Touch)
  ui.update = () => {
    const js = input.state.joystick;
    stick.classList.toggle('an', !!js.active);
    if (js.active) { stick.style.left = js.x + 'px'; stick.style.top = js.y + 'px'; stick.firstChild.style.transform = 'translate(' + (js.kx || 0) + 'px,' + (js.ky || 0) + 'px)'; }
    root.classList.toggle('ly-touch', input.state.lastDevice === 'touch');
  };
  return ui;
}
