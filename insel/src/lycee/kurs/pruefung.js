// Prüfungs-Training für jedes Modul (Auftrag 2.12.2026: „die 3 Hauptfächer in der Qualität der Französisch-Prüfung“).
// Dieselbe Lern-Mechanik wie TEST-FR1 (fr1.js), aber datengetrieben: Die Inhalte stehen je Modul in pt-<fach><nr>.js.
//   • Der Weg zum Test: Etappen = Teile des Tests, jede mit ① Lernen (Regel für Regel, gleich ausprobieren) → ② Üben → ③ Wie im Test
//   • Lernkarten mit Kästen 0–3: richtig → +1 (Kasten 3 „sicher“ erst an einem anderen Tag), falsch → −1 und kommt gleich wieder
//   • Erst erkennen (antippen), dann bauen oder rechnen, dann selbst schreiben wie im Test (die Karte entscheidet über ihre Form)
//   • Bosskampf: der ganze Probe-Test, Teil für Teil mit Pause; Prognose „Wenn heute Test wäre“; Minispiel „Blitz“ mit Rekord
//   • Jetons nur für echtes Lernen; Lernblatt (A4); Resümee für die Lehrperson
// Modul-Daten (siehe pt-ma1.js, pt-de1.js): { code, fach: 'de'|'ma'|'fr', nr, titel, thema, a1, a2, sprache, tasten?, etappen: [E], lernblatt, fragen, belohnung }
//   E = { id, t, sy, farbe, ex, punkte, imTest: [[Consigne, deutsch?]], regeln: [{ t, kurz, html(), aufgaben: [kartenIds | 'karte@thema'] }],
//         karten: { id: { t, gen(stufe) → Aufgabe } }, test(): [[kartenId, Punkte]], spiel?: { t, sy, was, karten: [ids] } }
//   Schreib-Etappe: E.schreiben = { felder: [{ id, frage, vor, nach, beispiele, muss? }], consigne } (Text bauen, lernen, frei schreiben)
//   Aufgabe = { typ: 'wahl'|'tippen'|'kacheln', frage, optionen?, richtig?, mehrfach?, loesungen?, muster?, kacheln?, folge?, warum,
//               bild?, text?, vor?, nach?, zahl?, gross?, breit?, hoer?, consigne? }
import { esc, schriftBereit, blattNeu, schrift, umbruch, kopfband, fuss, blattZeigen, BLATT_B } from './rahmen.js';
import { sprich as frSprich, tonStopp as frStopp } from './fr1.js';
import { zufall, mischen, pruefe, aehnlich, normT, stufeText } from './pruefung-hilfe.js';
import { bossBild, duellHtml, bossReaktion } from './boss.js';

const tagHeute = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmt = (x) => String(x).replace('.', ',');
export const FAECHER = { de: { name: 'Deutsch', sy: '📘', test: 'DER TEST', modul: 'Modul' }, ma: { name: 'Mathe', sy: '📐', test: 'DER TEST', modul: 'Modul' }, fr: { name: 'Français', sy: '📗', test: 'LE TEST', modul: 'Module' } };

// Vorlesen: Französisch mit den Aufnahmen bzw. fr-FR (fr1.js), Deutsch mit der besten deutschen Gerätestimme
let token = { aus: true };
function deStimme(t) {
  try {
    const s = window.speechSynthesis; if (!s || !window.SpeechSynthesisUtterance || !String(t).trim()) return;
    token.aus = true; s.cancel(); token = { aus: false };
    const vs = (s.getVoices() || []).filter((x) => /^de[-_]/i.test(x.lang || ''));
    const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'de-DE'; u.rate = 0.9;
    const v = vs.find((x) => /^de[-_]DE/i.test(x.lang) && x.localService) || vs[0]; if (v) u.voice = v;
    s.speak(u);
  } catch (e) { /* ohne Ton weiter */ }
}
function stopp() { try { frStopp(); token.aus = true; if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* egal */ } }

// Wo man das Gelernte in der Annexe gleich brauchen kann: [Aktion, Symbol, Name, wofür]
const G = { band: ['band', '♻️', 'Am Fließband', 'Abfall in die richtige Tonne sortieren'], bau: ['bau', '🔧', 'Aufbauen', 'Eine Anleitung ohne Worte verstehen und danach bauen'], notruf: ['notruf', '☎️', '112', 'Am Telefon klar sagen, was passiert ist'], augen: ['augen', '📏', 'Augenmaß', 'Mengen, Längen und Winkel nach Gefühl treffen'], kasse: ['kasse', '🛒', 'An der Kasse', 'Rückgeld geben und im Kopf überschlagen'], fahrt: ['fahrt', '🚌', 'Abfahrt!', 'Mit Uhrzeiten und Minuten pünktlich ankommen'], kueche: ['kueche', '🥣', 'Nach Rezept', 'Abwiegen, abmessen und auf mehr Personen umrechnen'], posten: ['posten', '🧭', 'Postenlauf', 'Mit Karte, Gradzahl und Metern Posten finden'], zimmer: ['zimmer', '📐', 'Zimmerplan', 'Mit cm und m² ein Zimmer einrichten'], monat: ['monat', '🐷', 'Mein Monat', 'Mit Geld einen ganzen Monat auskommen'], laden: ['laden', '🥐', 'Boulangerie', 'Hinter der Theke Bestellungen verstehen'], muster: ['muster', '🎨', 'Muster', 'Symmetrie zeichnen und aufhängen'] };
const AUSPROBIEREN = { 'DE1:zeit': G.fahrt, 'DE4:kaufen': G.kasse, 'DE6:passiv': G.kueche, 'DE6E:passiv': G.kueche, 'DE6:praktikum': G.notruf, 'DE8:passiv': G.band, 'DE9:passiv': G.bau, 'DE9:sicher': G.notruf, 'MA7E:dreieck': G.augen, 'MA2:brueche': G.augen, 'MA4:dreieck': G.augen, 'MA5:kreis': G.augen, 'MA8:prozent': G.augen, 'FR2:repas': G.laden, 'FR7E:verbes': G.laden, 'FR8:repas': G.laden, 'FR8:achat': G.laden, 'DE3:hoeflich': G.laden, 'MA5E:winkel5': G.posten, 'MA1:kopf': G.kasse, 'MA1:groessen': G.fahrt, 'MA1:figuren': G.muster, 'MA2:dezimal': G.kasse, 'MA2:rechnen': G.kasse, 'MA2:groessen': G.kueche, 'MA2:winkel': G.augen, 'MA3:malGeteilt': G.kueche, 'MA3:flaeche': G.zimmer, 'MA4:bruch': G.kueche, 'MA4:prozent': G.monat, 'MA5:proportional': G.kueche, 'MA5:dreisatz': G.kueche, 'MA5:vierecke': G.zimmer, 'MA7:konto': G.monat, 'MA7:zinsen': G.monat, 'MA7:einheiten': G.kueche, 'MA8:bruchteil': G.kueche, 'MA9:geraden': G.muster, 'MA6E:prozent3': G.monat, 'MA6E:dreisatz': G.kueche, 'MA6E:einheiten': G.kueche };

export function pruefungSpiel(def) {
  const ET = def.etappen, ETAPPE = Object.fromEntries(ET.map((e) => [e.id, e])), REIHE = ET.map((e) => e.id);
  const MAX = ET.reduce((a, e) => a + e.punkte, 0), ZIEL = def.ziel || Math.round(MAX * 0.75);
  const F = FAECHER[def.fach], SPR = def.sprache || 'de';
  const KARTEN = ET.flatMap((e) => (e.schreiben ? [{ id: e.id + ':luecke', st: e.id, t: 'Dein Text mit Lücken' }, { id: e.id + ':blind', st: e.id, t: 'Dein Text aus dem Kopf' }]
    : Object.entries(e.karten).map(([k, v]) => ({ id: e.id + ':' + k, st: e.id, t: v.t }))));
  const KARTE = Object.fromEntries(KARTEN.map((k) => [k.id, k]));
  const TASTEN = def.tasten || (SPR === 'fr' ? ['é', 'è', 'ê', 'à', 'ç', 'â', 'ô', '’'] : def.fach === 'ma' ? [] : ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü']);
  const gegner = F.test + ' · ' + stufeText(def, F.modul);
  const hoer = (t) => '<button type="button" class="pf-hoer" data-hoer="' + esc(String(t).replace(/<[^>]+>/g, '')) + '" aria-label="Anhören">🔊</button>';
  const sprich = (t) => (SPR === 'fr' ? frSprich(t) : deStimme(t));

  return function spiel({ R, stand, sichern, fertig, jetons = () => {} }) {
    stand.k = stand.k || {}; stand.tage = stand.tage || []; stand.min = stand.min || 0; stand.proben = stand.proben || []; stand.fehler = stand.fehler || {};
    stand.rek = stand.rek || {}; stand.text = stand.text || {}; stand.anz = stand.anz || 0; stand.richtig = stand.richtig || 0; stand.weg = stand.weg || {};
    const sitzungT0 = Date.now();
    const probier = (st) => { const a = AUSPROBIEREN[def.code.replace('TEST-', '') + ':' + st]; return a && window.__lyAusprobieren ? '<div class="pf-bonus"><button type="button" class="kr-wahl" data-w="annexe:' + a[0] + '"><span class="sy">' + a[1] + '</span><b>In der Annexe ausprobieren: ' + a[2] + '</b><small>' + a[3] + '</small></button></div>' : ''; };
    const box = (id) => (stand.k[id] ? stand.k[id].b : 0);
    const W = (st) => (stand.weg[st] = stand.weg[st] || { l: 0, u: 0, tn: 0, bp: 0, letzt: '' });
    const schwelle = (st) => Math.ceil(ETAPPE[st].punkte * 0.75 * 2) / 2;
    const geschafft = (st) => W(st).tn > 0 && W(st).bp >= schwelle(st);
    const textFelder = (E) => E.schreiben.felder.filter((f) => stand.text[E.id + ':' + f.id]);
    const anteil = (st) => {
      const E = ETAPPE[st], ks = KARTEN.filter((k) => k.st === st), b = ks.reduce((a, k) => a + box(k.id), 0) / (ks.length * 3);
      return E.schreiben ? 0.5 * textFelder(E).length / E.schreiben.felder.length + 0.5 * b : b;
    };
    const sterne = (st) => { const a = anteil(st); return a >= 0.95 ? 3 : a >= 0.6 ? 2 : a >= 0.3 ? 1 : 0; };
    const prognose = () => Math.round(ET.reduce((a, e) => a + e.punkte * anteil(e.id), 0));
    const test = () => { try { return /[?&]test\b/.test(location.search); } catch (e) { return false; } };
    const loesungZeigen = (x) => { if (test()) window.__pf = x; };

    function lernen(id, ok, eingabe = '', richtig = '') {
      const k = (stand.k[id] = stand.k[id] || { b: 0, r: 0, f: 0 }); const tag = tagHeute();
      if (ok === 'hilfe') { k.t = tag; return; }
      if (ok) { k.r++; if (k.b < 2) { k.b++; if (k.b === 2) k.t2 = tag; } else if (k.b === 2 && k.t2 !== tag) k.b = 3; }
      else {
        k.f++; k.b = Math.max(0, k.b - 1); k.t2 = k.b >= 2 ? tag : null;
        if (eingabe) { const f = (stand.fehler[id] = stand.fehler[id] || []); f.push([String(eingabe).slice(0, 40), String(richtig).slice(0, 40)]); stand.fehler[id] = f.slice(-4); }
      }
      k.t = tag; stand.anz++; if (ok) stand.richtig++;
      if (!stand.tage.includes(tag)) stand.tage.push(tag);
      sichern();
    }

    // ---------- Aufgaben ----------
    const textSatz = (E, f) => f.vor + (f.vor && !/[’'-]$/.test(f.vor) ? ' ' : '') + (stand.text[E.id + ':' + f.id] || '…') + (f.nach == null ? '.' : f.nach);
    // thema (nur ① Lernen): Regel-Aufgabe „karte@thema“ → gen(b, thema) wählt nur Beispiele, die schon erklärt sind
    function aufgabeFuer(id, stufe = null, thema) {
      const k = KARTE[id]; if (!k) return null;
      const E = ETAPPE[k.st], b = stufe != null ? stufe : box(id);
      if (E.schreiben) {
        const fertigeF = textFelder(E); if (!fertigeF.length) return null;
        const f = zufall(fertigeF), satz = textSatz(E, f), eigen = stand.text[E.id + ':' + f.id];
        if (id.endsWith(':luecke')) return { karte: id, st: k.st, typ: 'tippen', frage: esc(f.frage), vor: f.vor, nach: f.nach == null ? '.' : f.nach, loesungen: [eigen], muster: satz, breit: true, warum: 'Dein Satz: <b>' + esc(satz) + '</b>' };
        return { karte: id, st: k.st, typ: 'tippen', frage: '<b>' + esc(f.frage) + '</b><br><small class="pf-de">Schreib deinen Satz aus dem Kopf.</small>', loesungen: [satz], muster: satz, aehnlich: 0.85, breit: true, warum: 'Dein Satz: <b>' + esc(satz) + '</b>' };
      }
      const kid = id.slice(k.st.length + 1), A = E.karten[kid].gen(b, thema);
      return A ? { ...A, karte: id, st: k.st } : null;
    }
    // Freier Satz im Test: passt er zur Frage? (Großbuchstabe, ganzer Satz, Pflicht-Muster)
    function freiPruefen(antwort, f) {
      const a = String(antwort || '').trim(), woerter = a.split(/\s+/).filter(Boolean).length;
      if (woerter < 2) return { erg: 'falsch' };
      const muss = f.muss ? new RegExp(f.muss, 'i').test(a) : true, gross = /^[A-ZÄÖÜÀ-Ý0-9]/.test(a);
      if (muss && gross && woerter >= 3) return { erg: 'ok' };
      return { erg: 'fast', grund: !muss ? 'Dein Satz passt nicht ganz zur Frage. Zum Beispiel: <b>' + esc(f.vor + ' ' + (f.beispiele || [''])[0] + (f.nach == null ? '.' : f.nach)) + '</b>' : !gross ? 'Ein Satz beginnt mit einem Großbuchstaben.' : 'Schreib einen ganzen Satz.' };
    }

    // ---------- eine Aufgabe zeigen und auswerten ----------
    const aufgabeText = (A) => ({ wahl: A.mehrfach ? 'Tipp alle passenden an, dann „Prüfen“.' : 'Tipp die richtige Antwort an.', tippen: 'Schreib die Antwort ins Feld, dann „Prüfen“.', kacheln: 'Tipp die Kacheln der Reihe nach an, dann „Prüfen“.' }[A.typ] || '');
    async function stelle(A, { kopf = '', pruefung = false, nach = null } = {}) {
      const E = ETAPPE[A.st], frageT = String(A.frage).replace(/<[^>]+>/g, '').trim();
      let c = A.consigne || (pruefung && E && E.imTest ? E.imTest[0] : null);
      if (c && SPR !== 'fr' && (!pruefung || frageT.startsWith(c[0].replace(/[.?!]$/, '')))) c = null;   // Deutsch/Mathe: Aufgabe nur im Test zeigen und nie doppelt
      const consigne = c ? '<p class="pf-consigne"><span class="pf-c-k">' + (SPR === 'fr' ? 'Consigne' : 'Aufgabe') + '</span><span class="pf-c-fr">' + esc(c[0]) + '</span>' + (c[1] ? '<small class="pf-de">' + esc(c[1]) + '</small>' : '') + '</p>' : '';
      let eingabe = '';
      if (A.typ === 'wahl') eingabe = '<div class="pf-optionen' + (A.optionen.length > 4 ? ' viele' : '') + '">' + A.optionen.map((o) => '<button type="button" class="pf-opt" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' + (A.mehrfach ? '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button></div>' : '');
      else if (A.typ === 'tippen') eingabe = '<div class="pf-tipp' + (A.breit ? ' breit' : '') + '">' + (A.vor ? '<span>' + esc(A.vor) + '</span>' : '') +
        '<input class="pf-ein" type="text" ' + (A.zahl && !(A.loesungen || []).some((l) => /[-−/]/.test(String(l))) ? 'inputmode="decimal" ' : '') + 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Antwort">' + (A.nach ? '<span>' + esc(A.nach) + '</span>' : '') + '</div>' +
        (TASTEN.length && !A.zahl ? '<div class="pf-akzente">' + TASTEN.map((a) => '<button type="button" data-a="' + a + '">' + a + '</button>').join('') + '</div>' : '') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button>' + (pruefung ? '' : '<button type="button" class="kr-btn" data-w="tipp">💡 Tipp</button>') + '</div>';
      else if (A.typ === 'kacheln') eingabe = '<div class="pf-zeile" aria-label="Deine Antwort"></div><div class="pf-kacheln">' + A.kacheln.map((t, i) => '<button type="button" class="pf-kachel" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button><button type="button" class="kr-btn" data-w="leer">↺ Neu</button></div>';
      const el = R.seite(kopf + consigne + '<div class="pf-aufgabe" style="--st:' + (E ? E.farbe : '#5ec8ff') + '">' + (A.text ? A.text : '') + (A.bild ? '<div class="pf-bild">' + A.bild + '</div>' : '') +
        '<div class="pf-frage" data-vor>' + A.frage + (A.hoer ? ' ' + hoer(A.hoer) : '') + '</div>' + eingabe + '<div class="pf-rueck"></div></div>', { schmal: true, klasse: 'pf-spiel', aufgabe: (c && c[1] && SPR === 'fr' ? esc(c[1]) + ' ' : '') + aufgabeText(A) });
      const rueck = el.querySelector('.pf-rueck');
      let erg = 'falsch', antwort = '', hilfe = false;
      loesungZeigen({ typ: A.typ, loesung: A.typ === 'wahl' ? A.richtig : A.typ === 'kacheln' ? A.folge : (A.loesungen || [])[0] });
      if (A.typ === 'wahl' && !A.mehrfach) {
        const { knopf } = await R.warte(el, '.pf-opt');
        antwort = knopf.dataset.o; const r = [].concat(A.richtig).map(String); erg = r.includes(antwort) ? 'ok' : 'falsch';
        el.querySelectorAll('.pf-opt').forEach((b) => { b.disabled = true; const ok = r.includes(b.dataset.o); b.classList.toggle('richtig', ok); b.classList.toggle('falsch', b === knopf && !ok); });
      } else if (A.typ === 'wahl') {
        const an = new Set(), soll = new Set([].concat(A.richtig).map(String));
        el.addEventListener('click', (e) => { const b = e.target.closest('.pf-opt'); if (!b || b.disabled) return; R.ton('klick'); if (an.has(b.dataset.o)) an.delete(b.dataset.o); else an.add(b.dataset.o); b.classList.toggle('an', an.has(b.dataset.o)); });
        for (;;) { await R.warte(el, '[data-w="pruefen"]'); if (an.size) break; R.meldung('Tipp zuerst mindestens eine Antwort an.'); }
        antwort = [...an].join(', '); erg = an.size === soll.size && [...an].every((x) => soll.has(x)) ? 'ok' : 'falsch';
        el.querySelectorAll('.pf-opt').forEach((b) => { b.disabled = true; const s = soll.has(b.dataset.o); b.classList.toggle('richtig', s); b.classList.toggle('falsch', b.classList.contains('an') && !s); });
        el.querySelector('[data-w="pruefen"]').remove();
      } else if (A.typ === 'tippen') {
        const inp = el.querySelector('.pf-ein'); setTimeout(() => { try { inp.focus(); } catch (e) { /* egal */ } }, 60);
        inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); const p = el.querySelector('[data-w="pruefen"]'); if (p) p.click(); } });
        const ak = el.querySelector('.pf-akzente');
        if (ak) ak.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const s = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, s) + b.dataset.a + inp.value.slice(inp.selectionEnd ?? s); inp.focus(); try { inp.setSelectionRange(s + 1, s + 1); } catch (x) { /* egal */ } });
        for (;;) {
          const { w } = await R.warte(el, '[data-w]');
          if (w === 'tipp') { hilfe = true; const m = String(A.muster || A.loesungen[0]); inp.placeholder = m.slice(0, Math.max(1, Math.ceil(m.length / 3))) + '…'; R.meldung('Der Anfang steht jetzt grau im Feld.'); continue; }
          if (!inp.value.trim()) { R.meldung('Schreib zuerst deine Antwort ins Feld.'); continue; }
          break;
        }
        antwort = inp.value;
        let pr = pruefe(antwort, A.loesungen, { zahl: A.zahl, gross: A.gross, sprache: SPR });
        if (pr.erg === 'falsch' && A.aehnlich && A.loesungen.some((l) => aehnlich(l, antwort) >= A.aehnlich)) pr = { erg: 'fast', grund: 'Fast wie dein Satz: <b>' + esc(A.muster) + '</b>' };
        if (pr.erg === 'falsch' && A.frei) pr = freiPruefen(antwort, A.frei);
        erg = pr.erg; A.grund = pr.grund;
        inp.disabled = true; inp.classList.add(erg === 'falsch' ? 'falsch' : 'richtig');
        if (ak) ak.hidden = true; el.querySelector('.kr-knoepfe').remove();
      } else if (A.typ === 'kacheln') {
        const zeile = el.querySelector('.pf-zeile'), gewaehlt = [];
        const zeichne = () => { zeile.innerHTML = gewaehlt.length ? gewaehlt.map((i, j) => '<button type="button" class="pf-kachel drin" data-z="' + j + '">' + esc(A.kacheln[i]) + '</button>').join('') : '<span class="pf-platz">Tipp die Kacheln unten an …</span>'; el.querySelectorAll('.pf-kacheln .pf-kachel').forEach((b) => b.classList.toggle('weg', gewaehlt.includes(+b.dataset.k))); };
        zeichne();
        el.addEventListener('click', (e) => { const b = e.target.closest('.pf-kachel'); if (!b || b.disabled) return; R.ton('klick'); if (b.dataset.z != null) gewaehlt.splice(+b.dataset.z, 1); else if (!gewaehlt.includes(+b.dataset.k)) gewaehlt.push(+b.dataset.k); zeichne(); });
        for (;;) { const { w } = await R.warte(el, '[data-w]'); if (w === 'leer') { gewaehlt.length = 0; zeichne(); continue; } if (!gewaehlt.length) { R.meldung('Tipp zuerst Kacheln an.'); continue; } break; }
        antwort = gewaehlt.map((i) => A.kacheln[i]).join(' ');
        const ls = A.loesungen || [A.folge.join(' ')];
        erg = ls.map(normT).includes(normT(antwort)) ? 'ok' : 'falsch';
        el.querySelectorAll('.pf-kachel').forEach((b) => { b.disabled = true; }); zeile.classList.add(erg === 'ok' ? 'richtig' : 'falsch');
        el.querySelector('.kr-knoepfe').remove();
      }
      if (hilfe && erg !== 'falsch') erg = 'hilfe';
      const muster = String(A.muster != null ? A.muster : A.typ === 'wahl' ? [].concat(A.richtig).join(', ') : A.typ === 'kacheln' ? (A.loesungen || [A.folge.join(' ')])[0] : (A.loesungen || [''])[0]);
      if (nach) nach(erg, el, el.querySelector('.pf-opt.richtig, .pf-ein.richtig, .pf-zeile.richtig'));
      if (!pruefung) {
        const kopfT = erg === 'ok' ? zufall(SPR === 'fr' ? ['✓ Richtig!', '✓ Parfait !', '✓ Bien joué !', '✓ Genau!'] : ['✓ Richtig!', '✓ Genau!', '✓ Super!', '✓ Stark!']) : erg === 'fast' ? '≈ Fast!' : erg === 'hilfe' ? '✓ Richtig – mit Tipp.' : '✗ Noch nicht.';
        rueck.innerHTML = '<div class="kr-hinweis ' + (erg === 'falsch' ? 'schlecht' : 'gut') + '" data-vor><b>' + kopfT + '</b> ' + (erg === 'fast' && A.grund ? A.grund + ' ' : '') +
          (erg === 'falsch' ? 'Richtig ist: <b>' + esc(muster) + (A.zahl && A.nach ? ' ' + esc(A.nach) : '') + '</b><br>' + (A.grund ? A.grund + ' ' : '') + (A.warum || '') : erg === 'ok' && box(A.karte) >= 2 ? '' : (A.warum ? '<span class="pf-leise">' + A.warum + '</span>' : '')) + '</div>';
        R.ton(erg === 'falsch' ? 'falsch' : 'pling'); if (erg === 'falsch') R.vib(40);
        if (erg === 'falsch' && A.typ === 'tippen' && !A.zahl) {   // einmal richtig abschreiben – so bleibt es hängen
          rueck.insertAdjacentHTML('beforeend', '<div class="pf-ab"><p>✍️ Schreib es einmal richtig ab:</p><div class="pf-tipp' + (A.breit ? ' breit' : '') + '">' + (A.vor ? '<span>' + esc(A.vor) + '</span>' : '') + '<input class="pf-ein pf-ab-ein" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Abschreiben">' + (A.nach ? '<span>' + esc(A.nach) + '</span>' : '') + '</div></div>' +
            '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>');
          const ab = rueck.querySelector('.pf-ab-ein'); setTimeout(() => { try { ab.focus(); } catch (e) { /* egal */ } }, 60);
          const soll = A.typ === 'tippen' && A.vor && String(muster).startsWith(A.vor) ? String(muster).slice(A.vor.length).trim().replace(/[.!?]$/, '') : muster;
          loesungZeigen({ typ: 'abschreiben', loesung: soll });
          ab.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); rueck.querySelector('[data-w="weiter"]').click(); } });
          for (let v = 0; ; v++) {
            await R.warte(rueck, '[data-w="weiter"]');
            const ohne = (x) => String(x).replace(/\s+/g, '').replace(/−/g, '-').toLowerCase();
            if (pruefe(ab.value, [soll], { sprache: SPR }).erg !== 'falsch' || ohne(ab.value) === ohne(soll) || v >= 2) break;
            R.meldung('Noch nicht ganz gleich. Schau genau: <b>' + esc(soll) + '</b>'); ab.classList.add('kr-wackelt'); setTimeout(() => ab.classList.remove('kr-wackelt'), 500);
          }
        } else {
          rueck.insertAdjacentHTML('beforeend', '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>' + (A.hoerNach ? hoer(A.hoerNach) : '') + '</div>');
          rueck.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          await R.warte(rueck, '[data-w="weiter"]');
        }
      }
      return { erg, antwort, muster };
    }

    // ---------- Bausteine der Seiten ----------
    const merkenHtml = (st) => { const E = ETAPPE[st], m = E.schreiben ? E.schreiben.merken || [] : E.regeln.map((r) => r.kurz); return m.length ? '<div class="pf-merken"><h3>🧠 Das merkst du dir</h3><ul>' + m.map((t) => '<li>' + t + '</li>').join('') + '</ul></div>' : ''; };
    const fehlerHtml = (Fs, titel = 'Das war noch nicht richtig – so geht es:') => (Fs.length ? '<div class="pf-fehler"><h3>' + titel + '</h3><ul>' + Fs.slice(0, 10).map((f) => '<li><span>' + (f.t ? esc(f.t) + ': ' : '') + (f.a != null ? 'du: „' + esc(f.a || '(leer)') + '“' : '') + '</span><b>' + esc(f.r) + '</b>' + (f.w ? '<small>' + f.w + '</small>' : '') + '</li>').join('') + '</ul></div>' : '');
    const SCHRITT = { lernen: ['①', '📖', 'Lernen'], ueben: ['②', '✏️', 'Üben'], test: ['③', '📝', 'Wie im Test'] };
    function schrittWas(art, st) {
      const E = ETAPPE[st], ab = 'Ab ' + fmt(schwelle(st)) + ' von ' + E.punkte + ' Punkten ist die Etappe geschafft.';
      if (E.schreiben) return { lernen: 'Erst die Erklärung, dann baust du deinen eigenen Text – Satz für Satz.', ueben: 'Deinen Text lernen: erst mit Lücken, dann ganz aus dem Kopf.', test: 'Den Text frei schreiben – wie im Test. ' + ab }[art];
      return { lernen: E.regeln.length + ' Regeln, jede mit Beispiel. Nach jeder Regel probierst du es gleich aus.', ueben: '8 Aufgaben gemischt, mit Tipp und Erklärung. Was falsch war, kommt wieder.', test: 'Wie im echten Test: ohne Hilfe, mit Punkten. ' + ab }[art];
    }
    const wdhFaellig = () => { const h = tagHeute(); return stand.wdhTag !== h && stand.tage.some((t) => t !== h) && REIHE.some((st) => W(st).u > 0); };
    function schrittVon(st) {
      const w = W(st);
      if (!w.l) return 'lernen';
      if (!w.u) return 'ueben';
      if (geschafft(st) || (w.tn >= 2 && w.letzt === 't')) return null;
      return w.letzt === 't' ? 'ueben' : 'test';
    }
    function naechster() {
      if (wdhFaellig()) return { art: 'wdh' };
      for (const st of REIHE) { const a = schrittVon(st); if (a) return { art: a, st }; }
      if (!stand.proben.some((p) => p.s >= ZIEL)) return { art: 'probe' };
      return { art: 'wdh' };
    }
    function naechsterText(n) {
      if (n.art === 'wdh') return { sy: '🔁', t: 'Aufwärmen: kurz wiederholen', was: '6 Aufgaben aus deinen Etappen – damit nichts verloren geht. Etwa 3 Minuten.', farbe: '#5ec8ff' };
      if (n.art === 'probe') return stand.probe ? { sy: '🏁', t: 'Probe-Test – weitermachen', was: 'Teil ' + (stand.probe.teil + 1) + ' von ' + REIHE.length + '. Deine Punkte sind gespeichert.', farbe: '#ff5d73' }
        : { sy: '🏁', t: 'Probe-Test – der ganze Test', was: 'Alle Teile wie im echten Test, ' + MAX + ' Punkte. Zwischen den Teilen kannst du Pause machen.', farbe: '#ff5d73' };
      const E = ETAPPE[n.st], [nr, sy, name] = SCHRITT[n.art];
      return { sy: E.sy, t: 'Etappe ' + (REIHE.indexOf(n.st) + 1) + ' · ' + E.t, schritt: nr + ' ' + sy + ' ' + name, was: schrittWas(n.art, n.st), farbe: E.farbe };
    }
    function serie() { let n = 0; const d = new Date(), set = new Set(stand.tage); for (let i = 0; i < 60; i++) { const x = new Date(d); x.setDate(d.getDate() - i); const s = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); if (set.has(s)) n++; else if (i > 0) break; } return n; }
    function fortschrittKopf() {
      const n = naechster();
      R.wurzel.querySelectorAll('.kr-fort i').forEach((x, j) => { const st = REIHE[j]; x.className = st ? (geschafft(st) ? 'fertig' : n.st === st ? 'jetzt' : '') : (stand.proben.some((p) => p.s >= ZIEL) ? 'fertig' : n.art === 'probe' ? 'jetzt' : ''); });
    }
    async function schrittEnde({ kicker = '', titel = '', inhalt = '', st = '' }) {
      fortschrittKopf();
      const nt = naechsterText(naechster()), min = Math.round((Date.now() - sitzungT0) / 60000);
      const el = R.seite('<div class="kr-mitte pf-ende">' + (kicker ? '<span class="kr-kicker">' + esc(kicker) + '</span>' : '') + (titel ? '<h2 class="kr-h2">' + titel + '</h2>' : '') + inhalt + (st ? probier(st) : '') +
        '<div class="pf-next klein" style="--st:' + nt.farbe + '"><span class="kr-kicker">Als Nächstes</span><p><b>' + nt.sy + ' ' + esc(nt.t) + (nt.schritt ? ' · ' + nt.schritt : '') + '</b><small>' + esc(nt.was) + '</small></p></div>' +
        (min >= 20 ? '<p class="kr-leise">Du lernst schon ' + min + ' Minuten. Eine Pause ist auch Lernen – morgen geht es genau hier weiter.</p>' : '') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button><button type="button" class="kr-btn" data-w="uebersicht">Zur Übersicht</button></div></div>',
        { schmal: true, aufgabe: '„Weiter“ startet den nächsten Schritt – oder geh zur Übersicht.' });
      const { w } = await R.warte(el, '[data-w]');
      return w === 'weiter' || w.startsWith('annexe:') ? w : null;
    }

    // ---------- Übersicht ----------
    async function karte() {
      fortschrittKopf();
      const prog = prognose(), beste = stand.proben.reduce((a, p) => Math.max(a, p.s), 0), sr = serie(), hp = Math.max(0, MAX - prog);
      const n = naechster(), nt = naechsterText(n), geuebt = REIHE.some((st) => W(st).u > 0 || W(st).tn > 0);
      const zeile = (st, i) => {
        const E = ETAPPE[st], w = W(st), ok = geschafft(st), jetzt = n.st === st;
        const stat = ok ? '✓ ' + fmt(w.bp) + ' / ' + E.punkte : jetzt ? '▶ jetzt' : w.tn ? fmt(w.bp) + ' / ' + E.punkte : w.l ? 'begonnen' : '';
        return '<button type="button" class="pf-ez' + (ok ? ' fertig' : '') + (jetzt ? ' jetzt' : '') + '" data-w="et:' + st + '" style="--st:' + E.farbe + '"><span class="pf-ez-nr">' + (i + 1) + '</span><span class="pf-ez-sy">' + E.sy + '</span>' +
          '<span class="pf-ez-t"><b>' + esc(E.t) + '</b><small>' + esc(E.ex) + ' · ' + E.punkte + ' Punkte im Test</small></span>' +
          '<span class="pf-ez-r"><span class="pf-ez-s">' + [w.l, w.u, ok].map((x, j) => '<i class="' + (x ? 'ok' : '') + '" title="' + SCHRITT[['lernen', 'ueben', 'test'][j]][2] + '">' + (j + 1) + '</i>').join('') + '</span><span class="pf-ez-st">' + stat + '</span></span></button>';
      };
      const el = R.seite('<div class="pf-boss klein"><div class="pf-boss-kopf"><span class="pf-boss-fig">' + bossBild(def) + '</span><div><span class="kr-kicker">Dein Gegner</span><h2>' + esc(gegner) + '</h2><p>' + esc(def.thema) + ' · ' + MAX + ' Punkte</p></div>' +
        '<div class="pf-serie"><b>🔥 ' + sr + '</b><small>' + (sr === 1 ? 'Tag' : 'Tage') + ' in Folge</small></div></div>' +
        '<div class="pf-hp"><i style="width:' + Math.round(hp / MAX * 100) + '%"></i><span>❤️ ' + hp + ' / ' + MAX + ' PV</span></div>' +
        '<p class="pf-prog">Wenn heute Test wäre: <b>ca. ' + prog + ' / ' + MAX + '</b>' + (stand.prog0 != null && prog > stand.prog0 ? ' <span class="pf-plus">▲ +' + (prog - stand.prog0) + ' seit dem Start</span>' : '') + (beste ? ' · Probe-Test: <b>' + fmt(beste) + '</b>' : '') + '</p></div>' +
        '<div class="pf-next" style="--st:' + nt.farbe + '"><span class="kr-kicker">Als Nächstes</span><div class="pf-next-in"><span class="pf-next-sy">' + nt.sy + '</span><div><b>' + esc(nt.t) + '</b>' + (nt.schritt ? '<span class="pf-chip">' + nt.schritt + '</span>' : '') + '<small>' + esc(nt.was) + '</small></div></div>' +
        '<button type="button" class="kr-btn haupt pf-los" data-w="weiter">▶ Los geht’s</button></div>' +
        '<h3 class="pf-weg-t">🗺 Dein Weg zum Test <small>' + REIHE.length + ' Etappen = die Teile des Tests · jede mit ① Lernen ② Üben ③ Wie im Test</small></h3><div class="pf-weg">' + REIHE.map(zeile).join('') +
        '<button type="button" class="pf-ez boss' + (n.art === 'probe' ? ' jetzt' : '') + (beste >= ZIEL ? ' fertig' : '') + '" data-w="probe" style="--st:#ff5d73"><span class="pf-ez-nr">🏁</span><span class="pf-ez-sy">👾</span><span class="pf-ez-t"><b>Probe-Test</b><small>Der ganze Test · ' + MAX + ' Punkte · ab ' + ZIEL + ' besiegt</small></span><span class="pf-ez-r"><span class="pf-ez-st">' + (beste ? 'beste: ' + fmt(beste) : '') + '</span></span></button></div>' +
        '<div class="kr-knoepfe pf-fuss">' + (geuebt ? '<button type="button" class="kr-btn" data-w="wdh">🔁 Wiederholen</button>' : '') + '<button type="button" class="kr-btn" data-w="blatt">📄 Lernblatt</button><button type="button" class="kr-btn" data-w="tricks">🧠 So lernst du hier</button></div>',
        { aufgabe: 'Tipp „Los geht’s“ – die App zeigt dir immer den nächsten Schritt.' });
      const { w } = await R.warte(el, '[data-w]');
      return w;
    }

    // ---------- Etappe ----------
    async function etappe(st) {
      fortschrittKopf();
      const E = ETAPPE[st], i = REIHE.indexOf(st), w = W(st), ok = geschafft(st), empf = schrittVon(st);
      const karten = KARTEN.filter((k) => k.st === st), sicher = karten.filter((k) => box(k.id) === 3).length;
      const zeile = (art, erledigt, status) => { const [, sy, name] = SCHRITT[art]; return '<button type="button" class="pf-sz' + (erledigt ? ' ok' : '') + (art === empf ? ' jetzt' : '') + '" data-w="' + art + ':' + st + '"><span class="pf-sz-nr">' + (['lernen', 'ueben', 'test'].indexOf(art) + 1) + '</span><span class="pf-sz-t"><b>' + sy + ' ' + name + '</b><small>' + esc(schrittWas(art, st)) + '</small></span><span class="pf-sz-st">' + status + '</span></button>'; };
      const el = R.seite('<span class="kr-kicker">Etappe ' + (i + 1) + ' von ' + REIHE.length + ' · ' + esc(E.ex) + ' · ' + E.punkte + ' Punkte im Test</span>' +
        '<h2 class="kr-h2">' + E.sy + ' ' + esc(E.t) + (ok ? ' <span class="pf-chip gut">✓ geschafft</span>' : '') + '</h2>' +
        '<div class="pf-imtest"><span class="pf-tb-k">📝 So steht es im Test</span>' + E.imTest.map(([c, de]) => '<p class="pf-tb-c">' + esc(c) + '</p>' + (de ? '<small>' + esc(de) + '</small>' : '')).join('') + '</div>' +
        '<div class="pf-schritte-z" style="--st:' + E.farbe + '">' + zeile('lernen', w.l, w.l ? '✓' : '') + zeile('ueben', w.u, w.u ? '✓ ' + w.u + '×' : '') +
        zeile('test', ok, w.tn ? (ok ? '✓ ' : 'beste: ') + fmt(w.bp) + ' / ' + E.punkte : '') + '</div>' +
        (E.spiel ? '<div class="pf-bonus"><button type="button" class="kr-wahl" data-w="spiel:' + st + '"><span class="sy">' + E.spiel.sy + '</span><b>Bonus-Spiel: ' + esc(E.spiel.t) + '</b><small>' + esc(E.spiel.was) + (stand.rek[st] ? ' · Highscore: ' + stand.rek[st] : '') + '</small></button></div>' : '') +
        probier(st) + (!E.schreiben ? '<details class="pf-kannst"><summary>Was du schon kannst: ' + sicher + ' von ' + karten.length + ' sicher</summary><div class="pf-karten">' + karten.map((k) => '<span class="b' + box(k.id) + '">' + esc(k.t) + '</span>').join('') + '</div><p class="kr-leise">Grau = neu · gelb = einmal richtig · hellgrün = fast sicher · grün = sicher (an zwei Tagen richtig)</p></details>' : '') +
        '<div class="kr-knoepfe pf-fuss">' + (E.schreiben ? (textFelder(E).length ? '<button type="button" class="kr-btn" data-w="text:' + st + '">📄 Mein Text</button>' : '') : '<button type="button" class="kr-btn" data-w="blick:' + st + '">📄 Alles auf einen Blick</button>') + '<button type="button" class="kr-btn" data-w="zurueck">← Zur Übersicht</button></div>',
        { schmal: true, aufgabe: empf ? 'Tipp den leuchtenden Schritt – oder wähl selbst einen.' : 'Geschafft! Du kannst alles nochmal machen – oder zurück zur Übersicht.' });
      const { w: x } = await R.warte(el, '[data-w]');
      if (x === 'zurueck') return null;
      if (x.startsWith('blick:')) { await blick(st); return 'et:' + st; }
      return x;
    }
    async function blick(st) {
      const E = ETAPPE[st];
      const el = R.seite('<span class="kr-kicker">' + E.sy + ' ' + esc(E.t) + ' · Alles auf einen Blick</span>' + E.regeln.map((r) => '<h3 class="pt-h3">' + r.t + '</h3>' + r.html()).join('') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Zurück ➜</button></div>', { schmal: true, aufgabe: 'Lies alles in Ruhe. Mit 🔊 hörst du die Beispiele.' });
      await R.warte(el, '[data-w="ok"]');
    }

    // ---------- ① Lernen ----------
    async function lektion(st) {
      const E = ETAPPE[st];
      if (E.schreiben) {
        const el = R.seite('<span class="kr-kicker">' + E.sy + ' ' + esc(E.t) + ' · ① Lernen</span>' + E.regeln.map((r) => '<h2 class="kr-h2">' + r.t + '</h2>' + r.html()).join('') +
          '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Los – Text bauen ➜</button></div>', { schmal: true, aufgabe: 'Lies, wie der Text aufgebaut ist. Dann baust du deinen eigenen.' });
        await R.warte(el, '[data-w="ok"]');
        await textBauen(st);
      } else {
        const L = E.regeln;
        // Weiter, wo du warst: nach einer Pause nicht wieder bei Regel 1 anfangen (W.li = Zahl der fertigen Regeln)
        let von = 0;
        if (W(st).li > 0 && W(st).li < L.length) {
          const el = R.seite('<span class="kr-kicker">' + E.sy + ' ' + esc(E.t) + ' · ① Lernen</span><h2 class="kr-h2">Weiter, wo du warst?</h2>' +
            '<p class="kr-lead">Du hast schon <b>' + W(st).li + ' von ' + L.length + '</b> Regeln gelernt. Als Nächstes kommt: <b>' + L[W(st).li].t + '</b></p>' +
            '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter bei Regel ' + (W(st).li + 1) + ' ➜</button><button type="button" class="kr-btn" data-w="vorn">Von vorn</button></div>', { schmal: true, aufgabe: 'Mach weiter oder fang die Regeln von vorn an.' });
          const { w } = await R.warte(el, '[data-w]');
          von = w === 'vorn' ? 0 : W(st).li;
        }
        for (let i = von; i < L.length; i++) {
          const b = L[i], punkte = '<span class="pf-punkte">' + L.map((_, j) => '<i class="' + (j < i ? 'f' : j === i ? 'j' : '') + '"></i>').join('') + '</span>';
          const el = R.seite('<div class="pf-runde"><span class="kr-kicker">' + E.sy + ' ' + esc(E.t) + ' · ① Lernen · Regel ' + (i + 1) + ' von ' + L.length + '</span>' + punkte + '</div><h2 class="kr-h2">' + b.t + '</h2>' + b.html() +
            '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Verstanden – ausprobieren ➜</button></div>', { schmal: true, aufgabe: 'Lies die Regel' + (SPR === 'fr' ? ' (🔊 zum Anhören)' : '') + '. Dann „Verstanden“.' });
          await R.warte(el, '[data-w="ok"]');
          const ids = [].concat(typeof b.aufgaben === 'function' ? b.aufgaben() : b.aufgaben).map((k) => st + ':' + k), n0 = ids.length;
          for (let j = 0; j < ids.length; j++) {
            const [kid, thema] = ids[j].split('@'), A = aufgabeFuer(kid, null, thema); if (!A) continue;
            const kopf = '<div class="pf-runde"><span class="kr-kicker">① Lernen · Regel ' + (i + 1) + ': ' + b.t + ' · Aufgabe ' + (j + 1) + ' / ' + ids.length + '</span></div>';
            const r = await stelle(A, { kopf });
            lernen(kid, r.erg === 'hilfe' ? 'hilfe' : r.erg !== 'falsch', r.antwort, r.muster);
            if (r.erg === 'falsch' && ids.length < n0 + 2) ids.push(ids[j]);
          }
          W(st).li = i + 1; sichern();
        }
      }
      if (!W(st).l) jetons(2, 'Regeln gelernt');
      W(st).l = 1; delete W(st).li; sichern(); eintrag(); R.ton('melodie2');
      return schrittEnde({ kicker: E.sy + ' ' + E.t + ' · ① Lernen', titel: E.schreiben ? '✍️ Schritt 1 geschafft: Dein Text steht!' : '📖 Schritt 1 geschafft: alle Regeln gelernt!', inhalt: merkenHtml(st) });
    }

    // ---------- Text bauen (Schreib-Etappe) ----------
    async function textBauen(st) {
      const E = ETAPPE[st], FL = E.schreiben.felder;
      for (let i = 0; i < FL.length; i++) {
        const f = FL[i], key = st + ':' + f.id;
        const el = R.seite('<span class="kr-kicker">Mein Text · Satz ' + (i + 1) + ' von ' + FL.length + '</span><h2 class="kr-h2">' + esc(f.frage) + '</h2>' +
          '<div class="pf-tipp breit">' + (f.vor ? '<span>' + esc(f.vor) + '</span>' : '') + '<input class="pf-ein" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="' + esc(stand.text[key] || '') + '" aria-label="Dein Satz"><span>' + esc(f.nach == null ? '.' : f.nach) + '</span></div>' +
          (TASTEN.length ? '<div class="pf-akzente">' + TASTEN.map((a) => '<button type="button" data-a="' + a + '">' + a + '</button>').join('') + '</div>' : '') +
          (f.beispiele && f.beispiele.length ? '<p class="kr-leise">Ideen – tipp eine an oder schreib selbst:</p><div class="kr-chips">' + f.beispiele.map((b) => '<button type="button" class="kr-chip" data-b="' + esc(b) + '">' + esc(b) + '</button>').join('') + '</div>' : '') +
          (f.hilfe ? '<p class="pf-tipp-l">💡 ' + f.hilfe + '</p>' : '') +
          '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Ergänze den Satz mit deinen eigenen Wörtern. Dann „Weiter“.' });
        const inp = el.querySelector('.pf-ein');
        loesungZeigen({ typ: 'textbau', loesung: (f.beispiele || ['…'])[0] });
        el.addEventListener('click', (e) => {
          const b = e.target.closest('[data-b]'); if (b) { inp.value = b.dataset.b; R.ton('klick'); return; }
          const a = e.target.closest('[data-a]'); if (a) { const s = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, s) + a.dataset.a + inp.value.slice(inp.selectionEnd ?? s); inp.focus(); }
        });
        inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); el.querySelector('[data-w="weiter"]').click(); } });
        for (;;) { await R.warte(el, '[data-w="weiter"]'); if (inp.value.trim()) break; R.meldung('Schreib zuerst etwas – oder tipp eine Idee an.'); }
        stand.text[key] = inp.value.trim().replace(/[.!?]+$/, ''); sichern();
      }
      return meinText(st, true);
    }
    async function meinText(st, neu = false) {
      const E = ETAPPE[st], saetze = E.schreiben.felder.filter((f) => stand.text[st + ':' + f.id]).map((f) => textSatz(E, f));
      const el = R.seite('<span class="kr-kicker">' + E.sy + ' Mein Text</span><h2 class="kr-h2">' + (neu ? '🎉 Dein Text steht.' : 'Dein Text') + '</h2><div class="pf-meintext">' + saetze.map((s) => '<p>' + esc(s) + '</p>').join('') + '</div>' +
        (SPR === 'fr' ? '<div class="kr-knoepfe">' + hoer(saetze.join(' ')) + '</div>' : '') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>' + (neu ? '' : '<button type="button" class="kr-btn" data-w="neu">✏️ Neu bauen</button>') + '</div>', { schmal: true, aufgabe: 'Lies deinen Text einmal laut. Dann „Weiter“.' });
      const { w } = await R.warte(el, '[data-w]');
      if (w === 'neu') return textBauen(st);
      return neu ? null : 'et:' + st;
    }

    // ---------- ② Üben (und 🔁 Wiederholen) ----------
    function warteschlange(station, n) {
      const kandidat = (k) => !ETAPPE[k.st].schreiben || textFelder(ETAPPE[k.st]).length > 0;
      const sortiert = (ks) => mischen(ks).sort((a, b) => box(a.id) - box(b.id));
      if (station) {
        const ks = sortiert(KARTEN.filter((k) => k.st === station && kandidat(k)));
        const out = []; while (out.length < n && ks.length) out.push(...ks.slice(0, n - out.length));
        return mischen(out).map((k) => k.id);
      }
      const geuebt = REIHE.filter((st) => W(st).u > 0 || W(st).tn > 0);
      const ks = KARTEN.filter((k) => geuebt.includes(k.st) && kandidat(k) && stand.k[k.id]);
      return mischen([...sortiert(ks.filter((k) => box(k.id) < 3)), ...mischen(ks.filter((k) => box(k.id) === 3))].slice(0, n)).map((k) => k.id);
    }
    async function training({ station = null, n = 8, wdh = false } = {}) {
      const t0 = Date.now(), vorher = prognose(), sterneVor = Object.fromEntries(REIHE.map((s) => [s, sterne(s)]));
      if (stand.prog0 == null) stand.prog0 = vorher;
      if (station && ETAPPE[station].schreiben && !textFelder(ETAPPE[station]).length) await textBauen(station);
      const liste = warteschlange(station, n), nochmal = {}, fehlerHeute = [], E = station && ETAPPE[station];
      if (!liste.length) { R.meldung('Hier gibt es noch nichts zu wiederholen. Fang mit Etappe 1 an.'); return null; }
      const name = E ? E.sy + ' ' + esc(E.t) + ' · ② Üben' : '🔁 Wiederholen';
      let richtig = 0, combo = 0, maxCombo = 0, gezaehlt = 0, leben = liste.length; const lebenMax = liste.length, ruhig = !!document.querySelector('.ly-wenig-bewegung') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      for (let i = 0; i < liste.length; i++) {
        const id = liste[i], A = aufgabeFuer(id); if (!A) continue;
        const kopf = '<div class="pf-runde"><span class="kr-kicker">' + name + ' · ' + (i + 1) + ' / ' + liste.length + '</span><span class="pf-punkte">' + liste.map((_, j) => '<i class="' + (j < i ? 'f' : j === i ? 'j' : '') + '"></i>').join('') + '</span>' + (combo >= 2 ? '<span class="pf-combo">🔥 ' + combo + 'er-Combo</span>' : '') + '</div>';
        const nach = (erg, el, von) => { if (erg === 'falsch') bossReaktion(el, 'lacht'); else { leben = Math.max(0, leben - 1); bossReaktion(el, 'hit', { text: combo >= 2 ? '🔥 −1' : '−1', hp: leben, max: lebenMax, von, ruhig }); } };
        const r = await stelle(A, { kopf: duellHtml(def, leben, lebenMax, kopf), nach }), ok = r.erg !== 'falsch';
        lernen(id, r.erg === 'hilfe' ? 'hilfe' : ok, r.antwort, r.muster); gezaehlt++;
        if (ok) { richtig++; combo++; maxCombo = Math.max(maxCombo, combo); if (combo === 5 || combo === 10) R.meldung('🔥 <b>' + combo + ' richtig hintereinander!</b>'); }
        else { combo = 0; fehlerHeute.push({ t: KARTE[id].t, a: r.antwort, r: r.muster, w: A.warum }); nochmal[id] = (nochmal[id] || 0) + 1; if (nochmal[id] <= 2 && liste.length < n + 6) liste.splice(Math.min(liste.length, i + 3), 0, id); }
      }
      stand.min += Math.max(1, Math.round((Date.now() - t0) / 60000));
      if (station) { const w = W(station); w.u = (w.u || 0) + 1; w.letzt = 'u'; }
      if (wdh) stand.wdhTag = tagHeute();
      const nachher = prognose(), neuSterne = REIHE.filter((s) => sterne(s) > sterneVor[s]);
      const j = Math.min(6, Math.floor(richtig / 2)) + neuSterne.reduce((a, s) => a + 2 * (sterne(s) - sterneVor[s]), 0);
      if (j) jetons(j, F.name + '-Training');
      sichern(); eintrag(); R.ton(nachher > vorher ? 'melodie2' : 'pling');
      return schrittEnde({ kicker: E ? E.sy + ' ' + E.t + ' · ② Üben' : '🔁 Wiederholen', titel: 'Runde geschafft',
        inhalt: '<div class="pf-boss-buehne">' + bossBild(def, leben <= 0 ? 'ko' : '') + '</div><div class="pf-gross">' + richtig + ' / ' + gezaehlt + '</div><p class="kr-lead">richtig' + (maxCombo >= 3 ? ' · beste Combo: 🔥 ' + maxCombo : '') + '</p>' +
          '<p class="pf-prog">Wenn heute Test wäre: <b>ca. ' + nachher + ' / ' + MAX + '</b>' + (nachher > vorher ? ' <span class="pf-plus">▲ +' + (nachher - vorher) + '</span>' : '') + '</p>' +
          (neuSterne.length ? '<p class="pf-neu">⭐ Neuer Stern: ' + neuSterne.map((s) => ETAPPE[s].sy + ' ' + esc(ETAPPE[s].t)).join(' · ') + '</p>' : '') + (j ? '<p class="pf-neu">💰 +' + j + ' Jetons für den Shop</p>' : '') +
          (fehlerHeute.length ? fehlerHtml(fehlerHeute, 'Das übst du nochmal – es kommt wieder:') : '<p class="pf-neu">Keine Fehler. Stark!</p>') });
    }

    // ---------- Die Teile des Tests (für „③ Wie im Test“ und den Probe-Test) ----------
    function teilFuer(st, Fs) {
      const E = ETAPPE[st];
      const punkt = (x, max, id, richtig, A) => {
        const ok = x.erg === 'ok' || x.erg === 'hilfe';
        if (id && KARTE[id]) lernen(id, x.erg !== 'falsch', x.antwort, richtig);
        if (!ok) Fs.push({ t: id && KARTE[id] ? KARTE[id].t : '', a: x.antwort, r: richtig + (x.erg === 'fast' ? ' (halber Punkt)' : ''), w: (x.erg === 'fast' && A.grund ? A.grund + ' ' : '') + (A.warum || '') });
        return ok ? max : x.erg === 'fast' ? max / 2 : 0;
      };
      if (E.schreiben) {
        const FL = E.schreiben.felder, je = E.punkte / FL.length;
        return [E.ex + ' · ' + E.t, E.punkte, async (kopf) => {
          let pkt = 0;
          for (const f of FL) {
            const eigen = stand.text[st + ':' + f.id], satz = eigen ? textSatz(E, f) : f.vor + ' ' + (f.beispiele || ['…'])[0] + (f.nach == null ? '.' : f.nach);
            const A = { st, typ: 'tippen', consigne: E.schreiben.consigne || E.imTest[0], frage: '<b>' + esc(f.frage) + '</b><br><small class="pf-de">Schreib einen ganzen Satz.</small>', loesungen: [satz], muster: satz, aehnlich: 0.8, frei: f, breit: true, warum: 'Zum Beispiel: <b>' + esc(satz) + '</b>' };
            pkt += punkt(await stelle(A, { kopf, pruefung: true }), je, null, satz, A);
          }
          return pkt;
        }];
      }
      return [E.ex + ' · ' + E.t, E.punkte, async (kopf) => {
        let pkt = 0;
        for (const [kid, p] of E.test()) {
          const id = st + ':' + kid, A = aufgabeFuer(id, 3); if (!A) continue;
          const r = await stelle(A, { kopf, pruefung: true });
          pkt += punkt(r, p, id, r.muster, A);
        }
        return pkt;
      }];
    }

    // ---------- ③ Wie im Test ----------
    async function etappenTest(st) {
      const E = ETAPPE[st], i = REIHE.indexOf(st), schw = schwelle(st);
      const el = R.seite('<span class="kr-kicker">' + E.sy + ' ' + esc(E.t) + ' · ③ Wie im Test</span><h2 class="kr-h2">📝 ' + esc(E.ex) + ' – genau wie im Test</h2>' +
        '<ul class="pf-regelliste"><li>Die gleichen Aufgaben wie im Test – mit neuen Zahlen und Sätzen.</li><li>Keine Tipps und keine Lösungen zwischendurch.</li><li>Am Ende siehst du deine Punkte und was falsch war – mit Erklärung.</li><li>Ab <b>' + fmt(schw) + ' von ' + E.punkte + ' Punkten</b> ist die Etappe geschafft.</li></ul>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">Los ➜</button><button type="button" class="kr-btn" data-w="ueben">Lieber noch üben</button></div>', { schmal: true, aufgabe: 'Tipp „Los“, wenn du bereit bist.' });
      const { w: x } = await R.warte(el, '[data-w]');
      if (x !== 'los') return 'ueben:' + st;
      if (E.schreiben && !textFelder(E).length) await textBauen(st);
      const Fs = [], [name, max, f] = teilFuer(st, Fs);
      const pkt = Math.round((await f('<div class="pf-runde"><span class="kr-kicker">' + E.sy + ' ' + esc(E.t) + ' · ③ Wie im Test · ' + max + ' Punkte</span></div>')) * 2) / 2;
      const w = W(st), vorher = geschafft(st);
      w.tn = (w.tn || 0) + 1; w.letzt = 't'; w.bp = Math.max(w.bp || 0, pkt); w.lp = pkt; sichern();
      const jetzt = pkt >= schw;
      if (geschafft(st) && !vorher) jetons(3, 'Etappe geschafft');
      eintrag(); R.ton(jetzt ? 'melodie2' : 'pling');
      return schrittEnde({ kicker: name, titel: jetzt ? '🎉 Etappe ' + (i + 1) + ' geschafft!' : 'Fast – noch nicht ganz',
        inhalt: '<div class="pf-gross">' + fmt(pkt) + ' / ' + max + '</div><p class="kr-lead">' + (jetzt ? 'Das würde im Test so klappen.' : 'Ab ' + fmt(schw) + ' Punkten ist die Etappe geschafft. ' + (w.tn >= 2 ? 'Du kannst trotzdem weitergehen – deine Fehler kommen beim Wiederholen wieder.' : 'Üb jetzt deine Fehler – dann klappt es beim nächsten Mal.')) + '</p>' +
          (E.schreiben ? '<p class="kr-leise">Den Text bewertet die App nur ungefähr. Deine Lehrperson sieht ihn genauer an.</p>' : fehlerHtml(Fs)) + merkenHtml(st), st: jetzt ? st : '' });
    }

    // ---------- Bosskampf: der ganze Probe-Test ----------
    async function probe() {
      if (!stand.probe) {
        const el = R.seite('<div class="pf-boss gross"><div class="pf-boss-kopf"><span class="pf-boss-fig">' + bossBild(def) + '</span><div><span class="kr-kicker">Bosskampf</span><h2>Probe-Test – der ganze Test</h2><p>Alle ' + REIHE.length + ' Teile, ' + MAX + ' Punkte, neue Aufgaben.</p></div></div>' +
          '<ul class="pf-regelliste"><li>Keine Tipps, keine Lösungen zwischendurch – wie im Test.</li><li>Nach jedem Teil siehst du deine Punkte und deine Fehler – mit Erklärung.</li><li>Du kannst nach jedem Teil Pause machen und später weiter.</li><li>Ab <b>' + ZIEL + ' Punkten</b> ist der Boss besiegt' + (def.belohnung ? ': ' + esc(def.belohnung[0]) + ' für die Garderobe.' : '.') + '</li></ul>' +
          '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">⚔️ Bosskampf starten</button><button type="button" class="kr-btn" data-w="zurueck">← Lieber noch üben</button></div></div>', { schmal: true, aufgabe: 'Starte den Probe-Test – oder üb noch.' });
        const { w } = await R.warte(el, '[data-w]'); if (w !== 'los') return null;
        stand.probe = { teil: 0, p: [], t0: Date.now() }; sichern();
      }
      const P = stand.probe;
      while (P.teil < REIHE.length) {
        const st = REIHE[P.teil], Fs = [], [name, max, f] = teilFuer(st, Fs);
        if (ETAPPE[st].schreiben && !textFelder(ETAPPE[st]).length) await textBauen(st);
        const rest = MAX - P.p.reduce((a, x) => a + x, 0);
        const pkt = Math.round((await f('<div class="pf-runde"><span class="kr-kicker">⚔️ Probe-Test · ' + esc(name) + ' · ' + max + ' Punkte</span><span class="pf-hp mini"><i style="width:' + Math.round(Math.max(0, rest) / MAX * 100) + '%"></i></span></div>')) * 2) / 2;
        P.p[P.teil] = pkt; P.teil++; sichern();
        const sum = P.p.reduce((a, x) => a + x, 0);
        R.ton(pkt >= max * 0.75 ? 'melodie2' : 'pling');
        const el = R.seite('<div class="kr-mitte"><span class="kr-kicker">' + esc(name) + '</span><div class="pf-boss-buehne">' + bossBild(def, MAX - sum <= 0 ? 'ko' : pkt > 0 ? 'hit' : 'lacht') + '<b class="pf-schaden an">−' + fmt(pkt) + '</b></div><div class="pf-gross klein">' + fmt(pkt) + ' / ' + max + '</div><p class="kr-lead">' + (pkt >= max * 0.9 ? '💥 Volltreffer!' : pkt >= max * 0.6 ? '💥 Treffer!' : 'Der Boss hält noch. Weiter!') + '</p>' +
          '<div class="pf-hp gross"><i style="width:' + Math.round(Math.max(0, MAX - sum) / MAX * 100) + '%"></i><span>❤️ ' + fmt(Math.max(0, MAX - sum)) + ' PV übrig · du hast ' + fmt(sum) + ' Punkte</span></div>' +
          (ETAPPE[st].schreiben ? '<p class="kr-leise">Den Text bewertet die App nur ungefähr. Deine Lehrperson sieht ihn genauer an.</p>' : '') + fehlerHtml(Fs, 'Richtig wäre:') +
          '<div class="kr-knoepfe">' + (P.teil < REIHE.length ? '<button type="button" class="kr-btn haupt" data-w="weiter">Weiter: ' + esc(ETAPPE[REIHE[P.teil]].t) + ' ➜</button><button type="button" class="kr-btn" data-w="pause">⏸ Pause – später weiter</button>' : '<button type="button" class="kr-btn haupt" data-w="weiter">Zum Ergebnis ➜</button>') + '</div></div>', { schmal: true, aufgabe: 'Schau dir deine Punkte und Fehler an. Dann weiter – oder Pause.' });
        const { w } = await R.warte(el, '[data-w]');
        if (w === 'pause') { eintrag(); return null; }
      }
      const sum = Math.round(P.p.reduce((a, x) => a + x, 0) * 2) / 2, besiegt = sum >= ZIEL, warBesiegt = stand.proben.some((x) => x.s >= ZIEL);
      stand.proben.push({ datum: new Date().toISOString(), p: P.p.slice(), s: sum, min: Math.max(1, Math.round((Date.now() - (P.t0 || Date.now())) / 60000)) });
      stand.probe = null; sichern();
      jetons(5 + (besiegt && !warBesiegt ? 10 : 0), besiegt ? 'Boss besiegt!' : 'Probe-Test');
      eintrag(); R.ton(besiegt ? 'melodie2' : 'pling');
      const schwach = REIHE.filter((st, i) => P.p[i] < ETAPPE[st].punkte * 0.75).map((st) => ETAPPE[st].sy + ' ' + ETAPPE[st].t);
      const el = R.seite('<div class="kr-mitte"><span class="kr-kicker">Probe-Test · Ergebnis</span>' + (besiegt ? '<div class="pf-boss-buehne sieg">' + bossBild(def, 'ko') + '<span class="pf-krone">👑</span></div><h2 class="kr-h2">Boss besiegt!</h2>' : '<div class="pf-boss-buehne">' + bossBild(def, 'hit') + '</div><h2 class="kr-h2">Der Boss lebt noch – aber er wackelt.</h2>') +
        '<div class="pf-deckblatt">' + REIHE.map((st, i) => '<div class="' + (P.p[i] < ETAPPE[st].punkte * 0.75 ? 'schwach' : '') + '"><small>' + esc(ETAPPE[st].ex + ' ' + ETAPPE[st].t) + '</small><b>' + fmt(P.p[i]) + ' / ' + ETAPPE[st].punkte + '</b></div>').join('') + '<div class="total"><small>TOTAL</small><b>' + fmt(sum) + ' / ' + MAX + '</b></div></div>' +
        '<p class="kr-lead">' + (besiegt ? 'Mit diesem Ergebnis kannst du ruhig in den Test gehen.' + (def.belohnung ? ' ' + esc(def.belohnung[0]) + ' wartet in der Garderobe.' : '') : 'Ab ' + ZIEL + ' ist der Boss besiegt.') + '</p>' +
        (schwach.length ? '<p class="pf-neu">Hier holst du noch Punkte: ' + schwach.map(esc).join(' · ') + '</p><p class="kr-leise">In der Übersicht: Etappe antippen ➜ ② Üben und ③ Wie im Test.</p>' : '') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Zur Übersicht ➜</button></div></div>', { schmal: true, aufgabe: 'Schau dein Ergebnis an. Dann „Zur Übersicht“.' });
      await R.warte(el, '[data-w]');
      return null;
    }

    // ---------- Minispiel: Blitz (60 Sekunden, Antwort antippen, Combo) ----------
    async function blitz(st) {
      const E = ETAPPE[st], S = E.spiel, DAUER = test() ? 6000 : 60000, ids = S.karten.map((k) => st + ':' + k);
      const el = R.seite('<span class="kr-kicker">Minispiel · ' + esc(S.t) + '</span><h2 class="kr-h2">' + S.sy + ' 60 Sekunden. So viele wie möglich.</h2><p class="kr-lead">' + esc(S.was) + ' Jede richtige in Folge macht mehr Punkte (Combo ×2, ×3 …). Ein Fehler – Combo weg.</p>' +
        '<div class="pf-blitz-kopf"><span class="pf-blitz-zeit">60</span><span class="pf-blitz-punkte">0</span><span class="pf-blitz-combo"></span></div><div class="pf-blitz-bar"><i></i></div>' +
        '<div class="pf-blitz-frage"></div><div class="pf-blitz-blasen"></div><p class="kr-leise">' + (stand.rek[st] ? 'Highscore: ' + stand.rek[st] : 'Noch kein Highscore') + '</p>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">Los! ' + S.sy + '</button></div>', { schmal: true, aufgabe: 'Tipp „Los!“. Dann tipp immer die richtige Antwort.' });
      await R.warte(el, '[data-w="los"]');
      el.querySelector('.kr-knoepfe').remove();
      const t0 = performance.now(); let punkte = 0, combo = 0, beste = 0, richtig = 0, falsch = 0;
      const zeitEl = el.querySelector('.pf-blitz-zeit'), bar = el.querySelector('.pf-blitz-bar i');
      let ende; const zeitAus = new Promise((ok) => { ende = setTimeout(() => ok('aus'), DAUER); });
      const uhr = setInterval(() => { const rest = Math.max(0, DAUER - (performance.now() - t0)); zeitEl.textContent = Math.ceil(rest / 1000); bar.style.width = (rest / DAUER * 100) + '%'; }, 100);
      try {
        for (;;) {
          const id = zufall(ids), A = aufgabeFuer(id, 0); if (!A || A.typ !== 'wahl' || A.mehrfach) continue;
          const r = [].concat(A.richtig).map(String);
          el.querySelector('.pf-blitz-frage').innerHTML = (A.bild ? '<div class="pf-bild klein">' + A.bild + '</div>' : '') + A.frage;
          el.querySelector('.pf-blitz-blasen').innerHTML = A.optionen.map((o, i) => '<button type="button" class="pf-blase" data-b="' + esc(o) + '" style="--i:' + i + '">' + esc(o) + '</button>').join('');
          loesungZeigen({ typ: 'blitz', loesung: r[0] });
          const wt = R.warte(el, '[data-b]'); wt.catch(() => {});
          const x = await Promise.race([wt, zeitAus]);
          if (x === 'aus') break;
          const ok = r.includes(x.knopf.dataset.b);
          if (ok) { combo++; beste = Math.max(beste, combo); richtig++; punkte += 10 * Math.min(5, 1 + Math.floor(combo / 3)); R.ton('pling'); x.knopf.classList.add('richtig'); }
          else { combo = 0; falsch++; R.ton('falsch'); R.vib(30); x.knopf.classList.add('falsch'); el.querySelector('.pf-blitz-frage').insertAdjacentHTML('beforeend', ' <span class="pf-blitz-loes">→ ' + esc(r[0]) + '</span>'); }
          lernen(id, ok, x.knopf.dataset.b, r[0]);
          el.querySelector('.pf-blitz-punkte').textContent = punkte; el.querySelector('.pf-blitz-combo').textContent = combo >= 3 ? '🔥 ×' + Math.min(5, 1 + Math.floor(combo / 3)) : '';
          await R.pause(ok ? 220 : 900);
        }
      } finally { clearInterval(uhr); clearTimeout(ende); }
      const rekord = punkte > (stand.rek[st] || 0); if (rekord) stand.rek[st] = punkte; sichern();
      if (richtig >= 15) jetons(Math.min(3, Math.floor(richtig / 15)), S.t);
      R.ton(rekord ? 'melodie2' : 'pling');
      const el2 = R.seite('<div class="kr-mitte"><span class="kr-kicker">' + esc(S.t) + '</span><div class="pf-gross">' + punkte + '</div><p class="kr-lead">' + (rekord ? '🏆 Neuer Highscore!' : 'Highscore: ' + stand.rek[st]) + ' · ' + richtig + ' richtig, ' + falsch + ' falsch · beste Combo ' + beste + '</p>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="nochmal">↺ Nochmal</button><button type="button" class="kr-btn" data-w="ok">Zurück</button></div></div>', { schmal: true, aufgabe: 'Nochmal – oder zurück.' });
      const { w } = await R.warte(el2, '[data-w]');
      if (w === 'nochmal') return blitz(st);
    }

    // ---------- Lernblatt (A4) ----------
    async function lernblatt() {
      await schriftBereit();
      const { cv, c } = blattNeu();
      kopfband(c, { titel: def.blattTitel || 'Mein Lernblatt', unter: F.name + ' · ' + stufeText(def, F.modul) + ' · Prüfungs-Training', rechts: [def.code], a1: def.a1, a2: def.a2 });
      schrift(c, 22, 800, '#5b6472'); umbruch(c, def.thema, 70, 228, BLATT_B - 140, 28, 1);
      const L = 70, B = BLATT_B - 140, halb = (B - 40) / 2; let y = 280;
      const abschnitt = (titel, zeilen, x, yy) => {
        schrift(c, 21, 900, '#3a6fd8'); c.fillText(String(titel).toUpperCase(), x, yy); yy += 32;
        for (const z of zeilen) { schrift(c, 19, 700, '#1d2233'); yy = umbruch(c, String(z).replace(/<[^>]+>/g, ''), x, yy, halb, 27, 4); }
        return yy + 18;
      };
      const teile = def.lernblatt || ET.filter((e) => !e.schreiben).map((e) => [e.t, e.regeln.map((r) => r.kurz)]);
      let yl = y, yr = y;
      for (const [t, z] of teile) { if (yl <= yr) yl = abschnitt(t, z, L, yl); else yr = abschnitt(t, z, L + halb + 40, yr); if (Math.max(yl, yr) > 1560) break; }
      y = Math.max(yl, yr);
      const textE = ET.find((e) => e.schreiben);
      if (textE && textFelder(textE).length && y < 1500) {
        c.strokeStyle = '#e6e8ef'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, y); c.lineTo(L + B, y); c.stroke(); y += 36;
        schrift(c, 21, 900, '#2f8a5a'); c.fillText('MEIN TEXT', L, y); y += 32; schrift(c, 20, 700, '#1d2233');
        y = umbruch(c, textE.schreiben.felder.filter((f) => stand.text[textE.id + ':' + f.id]).map((f) => textSatz(textE, f)).join(' '), L, y, B, 29, 8) + 18;
      }
      // Meine Fehler – so geht es richtig (die letzten Fehler je Lernkarte, höchstens 8)
      const fk = KARTEN.filter((k) => stand.fehler[k.id] && stand.fehler[k.id].length && box(k.id) < 3).slice(0, 8);
      if (fk.length && y < 1420) {
        c.strokeStyle = '#e6e8ef'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, y); c.lineTo(L + B, y); c.stroke(); y += 36;
        schrift(c, 21, 900, '#c2410c'); c.fillText(SPR === 'fr' ? 'MES ERREURS – SO GEHT ES RICHTIG' : 'MEINE FEHLER – SO GEHT ES RICHTIG', L, y); y += 32;
        for (const k of fk) {
          if (y > 1640) break;
          const [du, ri] = stand.fehler[k.id][stand.fehler[k.id].length - 1];
          schrift(c, 18, 800, '#1d2233'); c.fillText(k.t + ':', L, y);
          const w = c.measureText(k.t + ': ').width; schrift(c, 18, 700, '#8a90a2'); c.fillText('du: ' + du, L + w, y);
          const w2 = c.measureText('du: ' + du + '   ').width; schrift(c, 18, 900, '#2f8a5a'); c.fillText('→ ' + ri, L + w + w2, y); y += 28;
        }
      }
      fuss(c, 'Annexe Junglinster · Prüfungs-Training ' + F.name + ' ' + stufeText(def, F.modul) + ' · Code ' + def.code + ' · 10 Minuten am Tag reichen');
      await blattZeigen(R, { cv, titel: (def.blattTitel || 'Mein Lernblatt') + ' – ' + F.name + ' ' + (def.klasse || def.nr), datei: 'lernblatt-' + def.code.toLowerCase(), text: 'Zum Lernen: aufhängen, ins Heft legen, vor dem Test lesen.', weiter: 'Zur Übersicht' });
    }

    async function tricks() {
      const el = R.seite('<span class="kr-kicker">Lern-Tricks</span><h2 class="kr-h2">🧠 Lernen ist kein Talent. Es ist ein Trick.</h2>' +
        '<ol class="pf-schritte"><li><b>Kurz und oft.</b> 10 Minuten jeden Tag bringen mehr als 2 Stunden am Abend vor dem Test.</li><li><b>Dich abfragen statt lesen.</b> Lesen fühlt sich gut an, bleibt aber kaum hängen. Selbst antworten – auch falsch – bleibt hängen.</li><li><b>Fehler sind Futter.</b> Was falsch war, kommt hier wieder, bis es sitzt.</li><li><b>Schlaf dazwischen.</b> Eine Karte ist erst „sicher“, wenn du sie an zwei verschiedenen Tagen richtig hattest.</li><li><b>Wie im Test üben.</b> Schritt ③ ist genau wie der Test – dann ist der echte Test nicht mehr fremd.</li></ol>' +
        R.fakt('Wer sich selbst abfragt, behält deutlich mehr als jemand, der den Stoff nur noch einmal liest – und Wiederholen mit Pausen dazwischen wirkt stärker als alles auf einmal.', 'Dunlosky et al. 2013, Psychological Science in the Public Interest') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Verstanden ➜</button></div>', { schmal: true, aufgabe: 'Lies die Tricks. Dann „Verstanden“.' });
      await R.warte(el, '[data-w]');
    }

    // ---------- Resümee für die Lehrperson ----------
    function eintrag() {
      const prog = prognose(), pr = stand.proben, letzte = pr[pr.length - 1];
      const schwach = KARTEN.filter((k) => stand.k[k.id] && stand.k[k.id].f > 0).sort((a, b) => (stand.k[b.id].f - stand.k[b.id].r * 0.3) - (stand.k[a.id].f - stand.k[a.id].r * 0.3)).slice(0, 4);
      const sicher = REIHE.filter((s) => sterne(s) >= 2).map((s) => ETAPPE[s].t);
      const textE = ET.find((e) => e.schreiben);
      const lehrer = [
        ['Geübt', stand.tage.length + (stand.tage.length === 1 ? ' Tag' : ' Tage') + ' · ' + stand.min + ' Min. · ' + stand.anz + ' Aufgaben (' + (stand.anz ? Math.round(stand.richtig / stand.anz * 100) : 0) + ' % richtig)'],
        ['Lernweg', REIHE.map((x, i) => (i + 1) + ' ' + ETAPPE[x].t + ': ' + (geschafft(x) ? '✓ ' + fmt(W(x).bp) + '/' + ETAPPE[x].punkte : W(x).tn ? fmt(W(x).bp) + '/' + ETAPPE[x].punkte : W(x).u ? 'geübt' : W(x).l ? 'gelernt' : '–')).join(' · ')],
        ['Prognose für den Test', 'ca. ' + prog + ' / ' + MAX + (stand.prog0 != null ? ' (beim Start ' + stand.prog0 + ')' : '')],
        ['Probe-Test', letzte ? pr.map((x) => fmt(x.s) + '/' + MAX + ' am ' + new Date(x.datum).toLocaleDateString('de-LU')).join(' · ') + ' · zuletzt: ' + letzte.p.map((x, i) => ETAPPE[REIHE[i]].ex + ' ' + fmt(x)).join(' · ') : 'noch nicht'],
        ['Schon gut', sicher.length ? sicher.join(', ') : '– noch nichts mit ⭐⭐'],
        ['Übt noch', schwach.length ? schwach.map((k) => k.t + (stand.fehler[k.id] && stand.fehler[k.id].length ? ' (z. B. „' + stand.fehler[k.id][stand.fehler[k.id].length - 1][0] + '“ statt „' + stand.fehler[k.id][stand.fehler[k.id].length - 1][1] + '“)' : '')).join(' · ') : '–'],
      ];
      if (textE) lehrer.push(['Eigener Text', textFelder(textE).length ? textFelder(textE).map((f) => textSatz(textE, f)).join(' ') : 'noch nicht gebaut']);
      const rek = REIHE.filter((s) => stand.rek[s]).map((s) => ETAPPE[s].spiel.t + ' ' + stand.rek[s]);
      if (rek.length) lehrer.push(['Rekorde', rek.join(' · ')]);
      const st = REIHE.map((s) => [ETAPPE[s].sy + ' ' + ETAPPE[s].t + ' (' + ETAPPE[s].ex + ')', sterne(s), 3]);
      fertig({ code: def.code, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, stand.min),
        spiel: { sterne: st, lehrer, blatt: [], fragenTitel: 'Fürs Gespräch mit der Lehrperson', fragen: def.fragen || ['Was ging heute schon leichter als beim ersten Mal?', 'Welcher Teil des Tests macht dir noch Sorgen – und was übst du dafür morgen?'], belohnt: pr.some((x) => x.s >= ZIEL) },
        frage: (def.fragen || ['Was ging heute schon leichter als beim ersten Mal?'])[0], satz: '', skillJa: st.filter((x) => x[1] >= 2).length, skillVon: st.length, entscheidungen: [], momente: [], notizen: [], skalen: [] });
    }

    // ---------- Ablauf ----------
    async function lauf() {
      R.wurzel.addEventListener('click', (e) => { const b = e.target.closest('[data-hoer]'); if (b) { e.stopPropagation(); sprich(b.dataset.hoer); } }, true);
      if (SPR === 'fr') R.vorleser = () => { const b = [...R.buehne.querySelectorAll('.pf-hoer')].find((x) => !x.closest('[hidden]')); if (b) sprich(b.dataset.hoer); else R.vorlesen(); };
      R.hilfe('Dein Weg zum ' + F.name + '-Test (' + stufeText(def, F.modul) + '): ' + REIHE.length + ' Etappen – die Teile des Tests. Jede Etappe hat drei Schritte: ① Lernen (Regel für Regel, mit Beispielen), ② Üben (mit Tipp und Erklärung) und ③ Wie im Test (ohne Hilfe, mit Punkten). Der große Knopf „Los geht’s“ zeigt immer den nächsten Schritt. Am Ende wartet der Probe-Test.');
      await R.einmal('pt-weg', { emoji: '🗺', titel: 'Dein Weg zum Test', punkte: ['Dein Weg hat <b>Etappen</b> – genau die Teile des Tests.', 'Jede Etappe hat drei Schritte: <b>① Lernen</b> · <b>② Üben</b> · <b>③ Wie im Test</b>.', 'Was falsch war, kommt wieder – bis es sitzt. Am Ende kämpfst du gegen den Boss: den ganzen <b>Probe-Test</b>.'] });
      const teil = async (fn) => {
        R.zurueckZu = 'Zur Übersicht';
        try { return await fn(); } catch (e) { if (e !== R.ZURUECK) throw e; stopp(); sichern(); return null; } finally { R.zurueckZu = ''; }
      };
      async function tue(w) {
        if (w === 'weiter') { const n = naechster(); w = n.st ? n.art + ':' + n.st : n.art; }
        const [a, x] = String(w).split(':');
        if (a === 'et') return etappe(x);
        if (a === 'lernen') return lektion(x);
        if (a === 'ueben') return training({ station: x, n: ETAPPE[x].schreiben ? 6 : 8 });
        if (a === 'test') return etappenTest(x);
        if (a === 'wdh') return training({ wdh: true, n: 6 });
        if (a === 'probe') return probe();
        if (a === 'spiel') { await blitz(x); return 'et:' + x; }
        if (a === 'text') return meinText(x);
        if (a === 'blatt') { await lernblatt(); return null; }
        if (a === 'annexe') { sichern(); window.__ladenSp = SPR; if (window.__lyAusprobieren) window.__lyAusprobieren(x); setTimeout(() => R.schliessen(), 0); return R.warte(R.seite('<div></div>'), '[data-nie]'); }
        if (a === 'tricks') { await tricks(); return null; }
        return null;
      }
      try { let w = null; for (;;) { if (!w) w = await karte(); w = await teil(() => tue(w)); } } finally { stopp(); }
    }
    return { lauf, _test: { aufgabeFuer, prognose, naechster, KARTEN, lernen } };
  };
}
