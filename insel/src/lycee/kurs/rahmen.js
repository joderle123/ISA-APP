// Annexe Junglinster – Rahmen für die REAL-TALK-Aktivitäten (Auftrag 29.11.2026: „echte Spiele statt Welt-Dialoge“).
// Jede Stunde aus dem Heft bekommt die Form, die sie braucht (Simulation, Quiz, Gestalten …). Gemeinsam ist nur der Rahmen:
// eigenes Vollbild-Fenster (dunkel, kräftige Schrift), Kopf mit Fortschritt, Vorlesen und Hilfe (immer mit 116 111),
// Bausteine für den ehrlichen Teil (Chips, Stufen, Felder, „für die Gruppe / nur für mich“), und am Ende ein fertiges
// A4-Blatt: als PDF oder Bild teilen (AirDrop), drucken oder als QR-Code (Text) zeigen. Private Felder kommen nie aufs Blatt.
// Ablauf in einer Aktivität: const R = rahmen.oeffne({...}); const el = R.seite(html); const { w } = await R.warte(el);
// Schließen (✕) bricht das Warten mit R.ZU ab – die Aktivität fängt das oben ab und hat ihren Stand schon gespeichert.
import { qrSvg } from './qr.js';

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const HILFE_NUMMERN = [
  ['116 111', 'Kinder- und Jugendtelefon. Anonym und kostenlos.'],
  ['112', 'Notruf, wenn jemand in Gefahr ist.'],
  ['113', 'Polizei.'],
  ['8002 1234', 'BEE SECURE Helpline: Hilfe bei Problemen im Netz.'],
];
const ZU = { zu: true, toString: () => 'Kurs-Fenster geschlossen' };
// Aus einem Teil zurück zur Auswahl (z. B. Übungs-Karte in TEST-FR1): bricht das Warten ab, das Fenster bleibt offen
const ZURUECK = { zurueck: true, toString: () => 'Zurück zur Auswahl' };

export function createKursRahmen({ ui, ton = () => {}, vib = () => {}, zustand, sichern }) {
  let R = null;

  function oeffne({ code, kicker, titel, a1 = '#ff9f43', a2 = '#ff5e62', runden = [], hilfe = '', onZu }) {
    if (R) R.schliessen(true);
    const k = ui.ebeneAuf('kurs', '<div class="kr" style="--a1:' + a1 + ';--a2:' + a2 + '">' +
      '<header class="kr-kopf"><button type="button" class="kr-rund" data-k="zu" aria-label="Schließen">✕</button>' +
      '<div class="kr-titel"><small>' + esc(kicker) + '</small><b>' + esc(titel) + '</b></div>' +
      '<div class="kr-fort">' + runden.map((r) => '<i title="' + esc(r) + '"></i>').join('') + '</div>' +
      '<button type="button" class="kr-rund" data-k="vor" aria-label="Vorlesen">🔊</button><button type="button" class="kr-rund" data-k="hilfe" aria-label="Hilfe">?</button></header>' +
      '<div class="kr-aufgabe" hidden><span>👉</span><p></p><button type="button" class="kr-rund klein" data-k="avor" aria-label="Aufgabe vorlesen">🔊</button></div>' +
      '<main class="kr-buehne"></main></div>');
    const wurzel = k.querySelector('.kr'), buehne = k.querySelector('.kr-buehne'), aufgabeEl = k.querySelector('.kr-aufgabe');
    const warten = new Set();
    let hilfeText = hilfe, meldUhr = 0;
    const eigen = {
      ZU, ZURUECK, code, wurzel, buehne, esc, sichern: () => sichern(),
      // Steht hier ein Text (z. B. „Zur Übungs-Auswahl“), bietet ✕ zuerst diesen Weg an statt nur „Pausieren“
      zurueckZu: '',
      vorleser: null,
      abbrechen() { for (const w of warten) w.nein(ZURUECK); warten.clear(); eigen.ueberZu(); },
      ton: (n) => ton(n), vib: (n) => vib(n),
      // eine neue Seite auf die Bühne (mit Einblenden), nach oben scrollen
      // aufgabe: ein klarer Satz, was jetzt zu tun ist – steht immer sichtbar über der Seite
      seite(html, { schmal = false, klasse = '', aufgabe = '' } = {}) {
        eigen.aufgabe(aufgabe);
        buehne.innerHTML = '<div class="kr-seite' + (schmal ? ' schmal' : '') + (klasse ? ' ' + klasse : '') + '">' + html + '</div>';
        buehne.scrollTop = 0;
        return buehne.firstChild;
      },
      // auf einen Knopf mit data-w warten → { w, knopf }
      warte(el, sel = '[data-w]') {
        return new Promise((ok, nein) => {
          const fertig = { nein };
          warten.add(fertig);
          const fn = (e) => {
            const b = e.target.closest(sel); if (!b || !el.contains(b) || b.disabled || b.classList.contains('zu')) {
              if (b && b.classList.contains('zu') && b.dataset.zuText) eigen.meldung(b.dataset.zuText);
              return;
            }
            el.removeEventListener('click', fn); warten.delete(fertig);
            ton('klick'); ok({ w: b.dataset.w, knopf: b });
          };
          el.addEventListener('click', fn);
        });
      },
      // kurze Pause, die beim Schließen abbricht
      pause(ms) { return new Promise((ok, nein) => { const f = { nein }; warten.add(f); setTimeout(() => { warten.delete(f); ok(); }, ms); }); },
      aufgabe(t) { aufgabeEl.hidden = !t; aufgabeEl.querySelector('p').innerHTML = t ? '<b>Deine Aufgabe:</b> ' + t : ''; },
      // Neues Spielprinzip: beim ersten Mal kurz erklären (Schritte), danach nie wieder (über alle Aktivitäten)
      async einmal(id, { titel, punkte, emoji = '💡' }) {
        const S = zustand(); S.merke.km = S.merke.km || { frei: [], aktiv: null };
        const g = (S.merke.km.gesehen = S.merke.km.gesehen || {});
        if (g[id]) return;
        await new Promise((ok, nein) => {
          const f = { nein }; warten.add(f);
          const u = eigen.ueber('<div class="kr-einmal"><span class="sy">' + emoji + '</span><h3>' + esc(titel) + '</h3><ol>' + punkte.map((x) => '<li>' + x + '</li>').join('') + '</ol>' +
            '<div class="kr-knoepfe"><button type="button" class="kr-btn" data-e="vor">🔊 Vorlesen</button><button type="button" class="kr-btn haupt" data-e="ok">Verstanden</button></div></div>');
          u.querySelector('[data-e="vor"]').onclick = () => { if (ui.vorlesen) ui.vorlesen(titel + '. ' + [...u.querySelectorAll('li')].map((x) => x.textContent).join('. ')); };
          u.querySelector('[data-e="ok"]').onclick = () => { warten.delete(f); eigen.ueberZu(); ok(); };
        });
        g[id] = 1; sichern();
      },
      fortschritt(i) { wurzel.querySelectorAll('.kr-fort i').forEach((x, j) => { x.className = j < i ? 'fertig' : j === i ? 'jetzt' : ''; }); },
      hilfe(t) { hilfeText = t || ''; },
      meldung(t, ms = 2600) {
        const alt = wurzel.querySelector('.kr-meldung'); if (alt) alt.remove();
        const m = document.createElement('div'); m.className = 'kr-meldung'; m.innerHTML = t; wurzel.appendChild(m);
        clearTimeout(meldUhr); meldUhr = setTimeout(() => m.remove(), ms);
      },
      vorlesen(t) {
        const sicht = (x) => !x.disabled && !x.closest('[hidden]');
        const haupt = [...buehne.querySelectorAll('[data-vor], .kr-hinweis')].map((x) => x.textContent.trim()).filter(Boolean);
        const wahl = [...buehne.querySelectorAll('.kr-wahl')].filter(sicht).map((x) => (x.querySelector('b') || x).textContent.trim()).filter(Boolean);
        const text = t || (haupt.length ? haupt.join('. ') + (wahl.length ? '. Du kannst wählen: ' + wahl.join('. Oder: ') : '') :
          [...buehne.querySelectorAll('h2, .kr-lead, .kr-wahl b, .kr-fakt p')].map((x) => x.textContent.trim()).join('. '));
        const auf = !t && !aufgabeEl.hidden ? aufgabeEl.querySelector('p').textContent + '. ' : '';
        if (ui.vorlesen) ui.vorlesen((auf + text).replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ''));
      },
      // Überlagerung im Fenster (Hilfe, Bestätigen, QR)
      ueber(html) {
        eigen.ueberZu();
        const u = document.createElement('div'); u.className = 'kr-ueber'; u.innerHTML = '<div>' + html + '</div>'; wurzel.appendChild(u);
        u.addEventListener('click', (e) => { if ((e.target === u && !u.querySelector('.kr-einmal')) || e.target.closest('[data-u="zu"]')) eigen.ueberZu(); });
        return u.firstChild;
      },
      ueberZu() { const u = wurzel.querySelector('.kr-ueber'); if (u) u.remove(); },
      frage(titel, text, ja = 'Ja', nein = 'Zurück') {
        return new Promise((ok) => {
          const u = eigen.ueber('<h3>' + esc(titel) + '</h3><p class="kr-leise">' + esc(text) + '</p><div class="kr-knoepfe"><button type="button" class="kr-btn" data-f="0">' + esc(nein) + '</button><button type="button" class="kr-btn haupt" data-f="1">' + esc(ja) + '</button></div>');
          u.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { eigen.ueberZu(); ok(b.dataset.f === '1'); }; });
        });
      },
      hilfeZeigen() {
        eigen.ueber('<h3>❔ So geht’s</h3>' + (hilfeText ? '<p class="kr-lead" style="font-size:17px">' + hilfeText + '</p>' : '') +
          '<h3 style="margin-top:18px">💬 Wenn dich etwas belastet</h3><p class="kr-leise">Rede mit deiner Klassenlehrerin oder deinem Klassenlehrer, mit Herrn Kuedes (SePAS) oder ruf an:</p>' +
          '<div class="kr-hilfe-nr">' + HILFE_NUMMERN.map(([n, t]) => '<div><b>' + n + '</b><span>' + esc(t) + '</span></div>').join('') + '</div>' +
          '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-u="zu">Weiter</button></div>');
      },
      // Fakt im Moment der Folge: ein Satz, 🔊 und ⓘ (Quelle)
      fakt(text, quelle = '') {
        return '<div class="kr-fakt"><span>💡</span><p>' + text + (quelle ? '<span class="q">Quelle: ' + esc(quelle) + '</span>' : '') + '</p>' +
          '<button type="button" data-fv aria-label="Vorlesen">🔊</button>' + (quelle ? '<button type="button" data-fq aria-label="Quelle">ⓘ</button>' : '') + '</div>';
      },
      schliessen(still = false) {
        for (const w of warten) w.nein(ZU);
        warten.clear(); clearTimeout(meldUhr);
        if (R === eigen) R = null;
        if (!still) { ui.ebeneZu(); if (onZu) onZu(); }
      },
    };
    wurzel.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k === 'zu' && eigen.zurueckZu) {
        const u = eigen.ueber('<h3>Aufhören?</h3><p class="kr-leise">Dein Stand ist gespeichert.</p><div class="kr-knoepfe kr-knoepfe-senk"><button type="button" class="kr-btn haupt" data-z="aus">← ' + esc(eigen.zurueckZu) + '</button><button type="button" class="kr-btn" data-z="zu">Ganz schließen</button><button type="button" class="kr-btn" data-z="weiter">Weiterüben</button></div>');
        u.querySelectorAll('[data-z]').forEach((x) => { x.onclick = () => { eigen.ueberZu(); if (x.dataset.z === 'aus') eigen.abbrechen(); else if (x.dataset.z === 'zu') eigen.schliessen(); }; });
      } else if (b.dataset.k === 'zu') { eigen.frage('Pausieren?', 'Dein Stand bleibt gespeichert. Du kannst später genau hier weitermachen.', 'Pausieren', 'Weiterspielen').then((ja) => { if (ja) eigen.schliessen(); }); }
      else if (b.dataset.k === 'vor') { if (eigen.vorleser) eigen.vorleser(); else eigen.vorlesen(); }   // Aktivität kann eigenes Vorlesen setzen (TEST-FR1: Französisch)
      else if (b.dataset.k === 'avor') { if (ui.vorlesen) ui.vorlesen(aufgabeEl.querySelector('p').textContent); }
      else if (b.dataset.k === 'hilfe') eigen.hilfeZeigen();
      else if (b.hasAttribute('data-fq')) b.closest('.kr-fakt').classList.toggle('offen');
      else if (b.hasAttribute('data-fv')) { const p = b.closest('.kr-fakt').querySelector('p').cloneNode(true); const q = p.querySelector('.q'); if (q) q.remove(); eigen.vorlesen(p.textContent); }
    });
    k.addEventListener('keydown', (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); if (wurzel.querySelector('.kr-ueber')) eigen.ueberZu(); else wurzel.querySelector('[data-k="zu"]').click(); } });
    R = eigen;
    return eigen;
  }

  // Speicher je Aktivität (S.merke.km.spiele[code]) – neuer Schlüssel, alte bleiben unberührt
  function speicher(code) {
    const S = zustand(); S.merke.km = S.merke.km || { frei: [], aktiv: null };
    const sp = (S.merke.km.spiele = S.merke.km.spiele || {});
    return (sp[code] = sp[code] || {});
  }
  return { oeffne, speicher, sichern: () => sichern(), offen: () => !!R, get aktuell() { return R; }, ZU, ZURUECK };
}

// ---------- Bausteine für den ehrlichen Teil: alles mit „Möchte ich nicht sagen“, jede Antwort „für die Gruppe / nur für mich“ ----------
export const NEIN = '__nein';
export function privatHtml(id, privat) {
  return '<span class="kr-privat" data-privat="' + id + '"><button type="button" data-p="0" class="' + (privat ? '' : 'an') + '">👥 für die Gruppe</button><button type="button" data-p="1" class="' + (privat ? 'an' : '') + '">🔒 nur für mich</button></span>';
}
// eine Frage: { id, titel, text?, art: 'chips'|'stufen'|'feld'|'tank', optionen?, mehr?, platz?, privat? (Standard), nein = true }
export function frageHtml(f, a) {
  const wert = a[f.id], privat = (a.__privat || {})[f.id] ?? !!f.privat, nein = f.nein !== false;
  let innen = '';
  if (f.art === 'chips' || f.art === 'stufen') {
    const an = (w) => (Array.isArray(wert) ? wert.includes(w) : wert === w);
    innen = '<div class="' + (f.art === 'stufen' ? 'kr-stufen' : 'kr-chips') + '" data-gruppe="' + f.id + '" data-mehr="' + (f.mehr ? 1 : 0) + '">' +
      f.optionen.map((o) => '<button type="button" class="' + (f.art === 'stufen' ? '' : 'kr-chip ') + (an(o.w) ? 'an' : '') + '" data-v="' + esc(o.w) + '">' + (o.sy ? '<span>' + o.sy + '</span>' : '') + (f.art === 'stufen' ? esc(o.t) + (o.s ? '<small>' + esc(o.s) + '</small>' : '') : esc(o.t)) + '</button>').join('') +
      (nein ? '<button type="button" class="kr-chip nein ' + (wert === NEIN ? 'an' : '') + '" data-v="' + NEIN + '">Möchte ich nicht sagen</button>' : '') + '</div>';
    if (f.eigen) innen += '<textarea class="kr-feld" data-feld="' + f.id + '_eigen" rows="2" maxlength="160" placeholder="' + esc(f.eigen) + '" style="min-height:56px">' + esc(a[f.id + '_eigen'] || '') + '</textarea>';
  } else if (f.art === 'feld') {
    innen = '<textarea class="kr-feld" data-feld="' + f.id + '" rows="3" maxlength="' + (f.max || 280) + '" placeholder="' + esc(f.platz || '') + '"' + (wert === NEIN ? ' disabled' : '') + '>' + esc(wert && wert !== NEIN ? wert : '') + '</textarea>' +
      (nein ? '<div class="kr-chips" data-gruppe="' + f.id + '" data-mehr="0" data-feldnein="1"><button type="button" class="kr-chip nein ' + (wert === NEIN ? 'an' : '') + '" data-v="' + NEIN + '">Möchte ich nicht sagen</button></div>' : '');
  }
  return '<section class="kr-frage" data-frage="' + f.id + '"><div class="kr-zeile"><h3>' + f.titel + '</h3>' + (f.ohnePrivat ? '' : privatHtml(f.id, privat)) + '</div>' +
    (f.text ? '<p class="kr-leise">' + f.text + '</p>' : '') + innen + (f.nach || '') + '</section>';
}
// Eingaben binden: schreibt in a (Antworten) und a.__privat; aenderung() nach jeder Änderung
export function binde(el, a, aenderung = () => {}) {
  a.__privat = a.__privat || {};
  el.addEventListener('click', (e) => {
    const p = e.target.closest('[data-privat] button');
    if (p) { const box = p.parentElement; box.querySelectorAll('button').forEach((b) => b.classList.toggle('an', b === p)); a.__privat[box.dataset.privat] = p.dataset.p === '1'; aenderung(box.dataset.privat); return; }
    const b = e.target.closest('[data-gruppe] button'); if (!b) return;
    const g = b.parentElement, id = g.dataset.gruppe, v = b.dataset.v, mehr = g.dataset.mehr === '1';
    if (g.dataset.feldnein) {   // „Möchte ich nicht sagen“ unter einem Textfeld
      const t = el.querySelector('[data-feld="' + id + '"]'); const an = a[id] !== NEIN;
      a[id] = an ? NEIN : (t ? t.value : ''); b.classList.toggle('an', an); if (t) t.disabled = an;
    } else if (v === NEIN) { a[id] = a[id] === NEIN ? (mehr ? [] : null) : NEIN; }
    else if (mehr) { const alt = Array.isArray(a[id]) ? a[id] : []; a[id] = alt.includes(v) ? alt.filter((x) => x !== v) : alt.concat(v); }
    else a[id] = a[id] === v ? null : v;
    if (!g.dataset.feldnein) g.querySelectorAll('button').forEach((x) => { const w = x.dataset.v; x.classList.toggle('an', Array.isArray(a[id]) ? a[id].includes(w) : a[id] === w); });
    aenderung(id);
  });
  el.addEventListener('input', (e) => { const t = e.target.closest('[data-feld]'); if (!t) return; a[t.dataset.feld] = t.value; aenderung(t.dataset.feld); });
  el.addEventListener('keydown', (e) => e.stopPropagation());
}
export const beantwortet = (v) => v != null && v !== '' && !(Array.isArray(v) && !v.length);

// ---------- Sortieren: Dinge in Eimer ziehen (oder antippen, dann Eimer antippen) ----------
export function sortieren(el, { werte, aenderung = () => {} }) {
  let gewaehlt = null, zieh = null;
  const legen = (ding, eimer) => {
    const ziel = eimer ? eimer.querySelector('.kr-stapel') : el.querySelector('.kr-stapel[data-start]');
    ziel.appendChild(ding); werte[ding.dataset.ding] = eimer ? eimer.dataset.eimer : null;
    ding.classList.remove('gewaehlt'); gewaehlt = null; aenderung(ding.dataset.ding);
  };
  el.querySelectorAll('.kr-ding').forEach((d) => {
    d.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const r = d.getBoundingClientRect();
      zieh = { d, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, los: false, id: e.pointerId, geist: null };
      try { d.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
    });
    d.addEventListener('pointermove', (e) => {
      if (!zieh || zieh.d !== d) return;
      if (!zieh.los && Math.hypot(e.clientX - zieh.x0, e.clientY - zieh.y0) > 8) {
        zieh.los = true; const g = d.cloneNode(true); g.classList.add('zieht'); g.style.width = d.offsetWidth + 'px'; (el.closest('.kr') || document.body).appendChild(g); zieh.geist = g; d.style.opacity = '.3';
      }
      if (zieh.los) {
        zieh.geist.style.left = (e.clientX - zieh.dx) + 'px'; zieh.geist.style.top = (e.clientY - zieh.dy) + 'px';
        const unter = document.elementFromPoint(e.clientX, e.clientY); const eim = unter && unter.closest('.kr-eimer');
        el.querySelectorAll('.kr-eimer').forEach((x) => x.classList.toggle('ziel', x === eim));
      }
    });
    const ende = (e) => {
      if (!zieh || zieh.d !== d) return;
      const z = zieh; zieh = null; d.style.opacity = '';
      el.querySelectorAll('.kr-eimer').forEach((x) => x.classList.remove('ziel'));
      if (z.geist) {
        z.geist.remove();
        const unter = document.elementFromPoint(e.clientX, e.clientY); const eim = unter && unter.closest('.kr-eimer');
        if (eim && el.contains(eim)) { legen(d, eim); vibKurz(); } else if (unter && unter.closest('.kr-stapel[data-start]')) legen(d, null);
      } else {   // Tippen: auswählen
        if (gewaehlt === d) { d.classList.remove('gewaehlt'); gewaehlt = null; return; }
        if (gewaehlt) gewaehlt.classList.remove('gewaehlt');
        gewaehlt = d; d.classList.add('gewaehlt');
      }
    };
    d.addEventListener('pointerup', ende); d.addEventListener('pointercancel', (e) => { if (zieh && zieh.geist) zieh.geist.remove(); zieh = null; d.style.opacity = ''; });
  });
  el.querySelectorAll('.kr-eimer').forEach((eim) => eim.addEventListener('click', (e) => { if (gewaehlt && !e.target.closest('.kr-ding')) legen(gewaehlt, eim); }));
  const start = el.querySelector('.kr-stapel[data-start]'); if (start) start.addEventListener('click', (e) => { if (gewaehlt && !e.target.closest('.kr-ding')) legen(gewaehlt, null); });
  function vibKurz() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { /* egal */ } }
}

// ---------- A4-Blatt: auf Canvas zeichnen (sicher auf iPad), dann PDF/Bild/Drucken/QR ----------
export const BLATT_B = 1240, BLATT_H = 1754;   // A4 bei 150 dpi
export async function schriftBereit() {
  try { await Promise.all(['400 30px Nunito', '700 30px Nunito', '900 30px Nunito'].map((f) => document.fonts.load(f))); } catch (e) { /* Ersatzschrift */ }
}
export function blattNeu() {
  const cv = document.createElement('canvas'); cv.width = BLATT_B; cv.height = BLATT_H;
  const c = cv.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, BLATT_B, BLATT_H); c.textBaseline = 'alphabetic';
  return { cv, c };
}
export const schrift = (c, groesse, dicke = 700, farbe = '#1d2233') => { c.font = dicke + ' ' + groesse + 'px Nunito, system-ui, sans-serif'; c.fillStyle = farbe; };
export function rund(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// Text umbrechen; gibt das neue y zurück. max = höchstens so viele Zeilen (letzte mit …)
export function umbruch(c, text, x, y, breite, zeile, max = 99) {
  const woerter = String(text || '').split(/\s+/).filter(Boolean); let z = '', n = 0;
  for (let i = 0; i < woerter.length; i++) {
    const probe = z ? z + ' ' + woerter[i] : woerter[i];
    if (c.measureText(probe).width > breite && z) {
      n++; if (n >= max) { let r = z; while (c.measureText(r + ' …').width > breite && r.length) r = r.slice(0, -1); c.fillText(r + ' …', x, y); return y + zeile; }
      c.fillText(z, x, y); y += zeile; z = woerter[i];
    } else z = probe;
  }
  if (z) { c.fillText(z, x, y); y += zeile; }
  return y;
}
export function kopfband(c, { titel, unter, rechts, a1, a2 }) {
  const g = c.createLinearGradient(0, 0, BLATT_B, 0); g.addColorStop(0, a1); g.addColorStop(1, a2);
  c.fillStyle = g; c.fillRect(0, 0, BLATT_B, 190);
  schrift(c, 26, 900, 'rgba(26,15,8,.75)'); c.fillText(unter.toUpperCase(), 70, 72);
  schrift(c, 72, 900, '#1a0f08'); c.fillText(titel, 66, 150);
  if (rechts) { schrift(c, 26, 800, 'rgba(26,15,8,.8)'); c.textAlign = 'right'; rechts.forEach((t, i) => c.fillText(t, BLATT_B - 70, 72 + i * 36)); c.textAlign = 'left'; }
}
export function fuss(c, text) { schrift(c, 20, 700, '#8a90a2'); c.fillText(text, 70, BLATT_H - 40); }

// PDF (eine A4-Seite) aus dem Canvas: JPEG eingebettet – klein genug für AirDrop, druckt sauber
export function alsPdf(cv) {
  const url = cv.toDataURL('image/jpeg', 0.9), bin = atob(url.split(',')[1]), jpg = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i);
  const enc = new TextEncoder(), teile = [], ofs = []; let laenge = 0;
  const dazu = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; teile.push(b); laenge += b.length; };
  const obj = (n, s) => { ofs[n] = laenge; dazu(n + ' 0 obj\n' + s + '\nendobj\n'); };
  dazu('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  ofs[4] = laenge; dazu('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n'); dazu(jpg); dazu('\nendstream\nendobj\n');
  const inhalt = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  obj(5, '<< /Length ' + inhalt.length + ' >>\nstream\n' + inhalt + '\nendstream');
  const xref = laenge;
  dazu('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map((n) => String(ofs[n]).padStart(10, '0') + ' 00000 n \n').join(''));
  dazu('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
  return new Blob(teile, { type: 'application/pdf' });
}
const alsPng = (cv) => new Promise((ok) => cv.toBlob((b) => ok(b), 'image/png'));

// Vorschau mit allen Wegen nach draußen. Teilen braucht eine frische Berührung: Dateien werden vorher fertig gemacht.
export async function blattZeigen(R, { cv, titel, datei, qrText, text = '', weiter = 'Fertig', privatAnzahl = 0 }) {
  const png = await alsPng(cv); let pdf = null; try { pdf = alsPdf(cv); } catch (e) { pdf = null; }
  const name = datei.replace(/[^\w-]+/g, '-');
  const fPdf = pdf ? new File([pdf], name + '.pdf', { type: 'application/pdf' }) : null, fPng = new File([png], name + '.png', { type: 'image/png' });
  const bild = URL.createObjectURL(png);
  const kannTeilen = (f) => { try { return !!(f && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } };
  const el = R.seite('<span class="kr-kicker">Dein Blatt</span><h2 class="kr-h2">' + esc(titel) + '</h2>' + (text ? '<p class="kr-lead" style="margin-bottom:14px">' + text + '</p>' : '') +
    '<div class="kr-blatt"><img alt="' + esc(titel) + '" src="' + bild + '"><div class="kr-knoepfe">' +
    '<button type="button" class="kr-btn haupt" data-b="pdf">📤 Teilen als PDF (AirDrop)</button>' +
    '<button type="button" class="kr-btn" data-b="png">🖼 Als Bild teilen</button>' +
    '<button type="button" class="kr-btn" data-b="druck">🖨 Drucken</button>' +
    (qrText ? '<button type="button" class="kr-btn" data-b="qr">▣ QR-Code zeigen</button>' : '') +
    '<p class="kr-leise">' + (privatAnzahl ? '🔒 ' + privatAnzahl + (privatAnzahl === 1 ? ' Antwort ist „nur für mich“ und steht' : ' Antworten sind „nur für mich“ und stehen') + ' nicht auf dem Blatt. ' : '') + 'Das Blatt bleibt auch unter 🎟 → Meine Resümees.</p>' +
    '<button type="button" class="kr-btn" data-w="fertig">' + esc(weiter) + '</button></div></div>', { aufgabe: 'Schick dein Blatt an die Lehrperson („Teilen als PDF“), druck es – oder tipp „' + esc(weiter.replace(/[➜←]/g, '').trim()) + '“.' });
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    const art = b.dataset.b;
    if (art === 'pdf' || art === 'png') {
      const f = art === 'pdf' ? fPdf || fPng : fPng;
      if (kannTeilen(f)) { try { await navigator.share({ files: [f], title: titel }); } catch (x) { /* abgebrochen */ } return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      R.meldung('<b>Gespeichert</b> · ' + esc(f.name));
    } else if (art === 'druck') {
      const d = document.createElement('div'); d.className = 'kr-druck'; d.innerHTML = '<img alt="" src="' + bild + '">'; document.body.appendChild(d);
      const weg = () => setTimeout(() => d.remove(), 600);
      const img = d.firstChild;
      const los = () => { try { window.print(); } catch (x) { R.meldung('Drucken geht hier nicht. Nimm „Teilen als PDF“ und dann „Drucken“.'); } weg(); };
      if (img.complete) los(); else img.onload = los;
    } else if (art === 'qr') {
      const svg = qrSvg(qrText, { px: 300 });
      R.ueber('<h3>▣ Deine Antworten als QR-Code</h3><p class="kr-leise">Die Lehrperson scannt ihn mit der Handy-Kamera. Dann erscheint dein Text. Nur Antworten „für die Gruppe“.</p>' +
        (svg ? '<div class="kr-qr">' + svg + '</div>' : '<p class="kr-hinweis">Zu viel Text für einen QR-Code. Nimm „Teilen als PDF“.</p>') + '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-u="zu">Fertig</button></div>');
    }
  });
  await R.warte(el, '[data-w]');
  setTimeout(() => URL.revokeObjectURL(bild), 1000);
}

// ---------- Resümee einer Aktivität für „Meine Resümees“ und die Lehrer-Ansicht (kursmission.js) ----------
// Eintrag: { code, art: 'spiel', titel, skill, heft, nr, datum, min, spiel: { sterne: [[Runde, n, max]], lehrer: [[Label, Wert]], fragen: [..], blatt: [[Titel, Wert]] } }
export function spielResuemeeHtml(e, { name = '', lehrer = false } = {}) {
  const s = e.spiel || {}, d = new Date(e.datum);
  const st = (s.sterne || []), summe = st.reduce((a, x) => a + x[1], 0), max = st.reduce((a, x) => a + x[2], 0);
  return '<div class="km-res"><div class="km-res-kopf"><span class="km-kicker">' + esc(e.reihe || 'REAL TALK #' + e.heft + ' · Stunde ' + e.nr) + (name ? ' · ' + esc(name) : '') + '</span><h2>' + esc(e.titel) + '</h2>' +
    '<p class="km-skill">Skill: <b>' + esc(e.skill) + '</b> · ' + d.toLocaleDateString('de-LU') + ' · ' + e.min + ' Min.' + (max ? ' · ⭐ ' + summe + '/' + max : '') + '</p></div>' +
    (st.length ? '<section><h3>Runden</h3><ul class="km-mom">' + st.map(([r, n, m]) => '<li>' + esc(r) + ' <b>' + '★'.repeat(n) + '☆'.repeat(Math.max(0, m - n)) + '</b></li>').join('') + '</ul></section>' : '') +
    ((s.lehrer || []).length ? '<section><h3>' + (lehrer ? 'Was im Spiel passiert ist' : 'Was du im Spiel gemacht hast') + '</h3><ul class="km-mom">' + s.lehrer.map(([k, v]) => '<li>' + esc(k) + ': <b>' + esc(v) + '</b></li>').join('') + '</ul></section>' : '') +
    ((s.blatt || []).length ? '<section><h3>Vom Blatt (nur „für die Gruppe“)</h3><ul class="km-mom">' + s.blatt.map(([k, v]) => '<li>' + esc(k) + ' <i>' + esc(v) + '</i></li>').join('') + '</ul></section>' : '') +
    ((s.fragen || []).length ? '<section class="km-gruppe"><h3>💬 ' + esc(s.fragenTitel || 'Fragen für die Gruppe') + '</h3><ol class="km-ent">' + s.fragen.map((f) => '<li>' + esc(f) + '</li>').join('') + '</ol></section>' : '') + '</div>';
}
export function spielText(e, name = '') {
  const s = e.spiel || {}, st = s.sterne || [];
  return [(e.reihe ? e.reihe + ' – „' + e.titel + '“' : 'REAL TALK – „' + e.titel + '“ (#' + e.heft + ', Stunde ' + e.nr + ')') + (name ? ' · ' + name : ''),
    'Skill: ' + e.skill + ' · ' + new Date(e.datum).toLocaleDateString('de-LU') + ' · ' + e.min + ' Min.',
    ...st.map(([r, n, m]) => r + ': ' + n + '/' + m + ' Sterne'),
    ...(s.lehrer || []).map(([k, v]) => k + ': ' + v),
    ...((s.blatt || []).length ? ['Vom Blatt:', ...s.blatt.map(([k, v]) => '· ' + k + ' ' + v)] : []),
    ...((s.fragen || []).length ? [(s.fragenTitel || 'Fragen für die Gruppe') + ':', ...s.fragen.map((f, i) => (i + 1) + '. ' + f)] : []),
  ].join('\n');
}

// ---------- Blatt mit automatischem Fluss: Abschnitte, Felder halb oder ganz breit, Kästchen, Unterschrift ----------
// spec: { titel, unter, rechts: [..], a1, a2, abschnitte: [{ titel, felder: [{ titel, wert: Text | [Zeilen], breit?, leer? }] }],
//         kaesten?: { text, n }, fragen?: [..], unterschrift?: true, fuss }
export async function blattAuto(spec) {
  await schriftBereit();
  const { cv, c } = blattNeu();
  kopfband(c, { titel: spec.titel, unter: spec.unter, rechts: spec.rechts || [], a1: spec.a1, a2: spec.a2 });
  const L = 70, B = BLATT_B - 140, halb = (B - 40) / 2;
  let y = 250;
  const akzent = spec.akzent || '#d4512d';
  const feldHoehe = (f, breite) => { schrift(c, 22, 800); const zeilen = Array.isArray(f.wert) ? f.wert : [f.wert]; let h = 30; zeilen.forEach((z) => { h += zeilenZahl(c, String(z || ''), breite) * 30; }); return h + 14; };
  const feld = (x, breite, f, yy) => {
    schrift(c, 16, 900, '#8a90a2'); c.fillText(String(f.titel).toUpperCase(), x, yy);
    let y2 = yy + 30;
    const zeilen = Array.isArray(f.wert) ? f.wert : [f.wert];
    if (f.leer || !zeilen.filter(Boolean).length) { c.strokeStyle = '#d9dce6'; c.lineWidth = 2; for (let i = 0; i < (f.linien || 1); i++) { c.beginPath(); c.moveTo(x, y2 + 6); c.lineTo(x + breite, y2 + 6); c.stroke(); y2 += 34; } return y2 + 6; }
    schrift(c, 22, 800, '#1d2233');
    zeilen.forEach((z) => { y2 = umbruch(c, (zeilen.length > 1 ? '• ' : '') + z, x, y2, breite, 30, 4); });
    return y2 + 12;
  };
  for (const ab of spec.abschnitte) {
    if (y > BLATT_H - 260) break;
    schrift(c, 21, 900, akzent); c.fillText(ab.titel.toUpperCase(), L, y); y += 34;
    let i = 0;
    while (i < ab.felder.length) {
      const f = ab.felder[i], g = ab.felder[i + 1];
      if (f.breit || !g || g.breit) { y = feld(L, B, f, y); i++; }
      else { const y1 = feld(L, halb, f, y), y2 = feld(L + halb + 40, halb, g, y); y = Math.max(y1, y2); i += 2; }
      void feldHoehe;
    }
    c.strokeStyle = '#e6e8ef'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, y); c.lineTo(L + B, y); c.stroke(); y += 34;
  }
  if (spec.kaesten || spec.fragen) {
    const yA = y;
    if (spec.kaesten) {
      schrift(c, 21, 900, akzent); c.fillText('DIESE WOCHE', L, y);
      schrift(c, 22, 800, '#1d2233'); let yl = umbruch(c, spec.kaesten.text, L, y + 34, spec.fragen ? halb : B, 30, 3) + 8;
      for (let k = 0; k < (spec.kaesten.n || 3); k++) { const x = L + k * 118; c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, x, yl, 92, 92, 18); c.stroke(); schrift(c, 22, 900, '#b0b5c3'); c.fillText(String(k + 1), x + 39, yl + 56); }
      y = yl + 110;
    }
    if (spec.fragen) {
      const x = spec.kaesten ? L + halb + 40 : L, br = spec.kaesten ? halb : B;
      let yr = yA; schrift(c, 21, 900, akzent); c.fillText('FÜR DIE GRUPPE', x, yr); yr += 34; schrift(c, 21, 700, '#1d2233');
      spec.fragen.forEach((q, i) => { yr = umbruch(c, (i + 1) + '. ' + q, x, yr, br, 29, 3) + 8; });
      y = Math.max(y, yr + 10);
    }
  }
  if (spec.unterschrift && y < BLATT_H - 150) {
    y = Math.max(y + 20, BLATT_H - 170);
    c.strokeStyle = '#1d2233'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, y); c.lineTo(L + halb, y); c.moveTo(L + halb + 40, y); c.lineTo(L + B, y); c.stroke();
    schrift(c, 17, 800, '#8a90a2'); c.fillText('UNTERSCHRIFT', L, y + 26); c.fillText('DATUM', L + halb + 40, y + 26);
  }
  fuss(c, spec.fuss || 'Annexe Junglinster · REAL TALK · Antworten „nur für mich“ stehen nicht hier · Reden hilft: 116 111');
  return cv;
}
export function zeilenZahl(c, text, breite) {
  const w = String(text || '').split(/\s+/).filter(Boolean); let z = '', n = w.length ? 1 : 0;
  for (const x of w) { const p = z ? z + ' ' + x : x; if (c.measureText(p).width > breite && z) { n++; z = x; } else z = p; }
  return n;
}
