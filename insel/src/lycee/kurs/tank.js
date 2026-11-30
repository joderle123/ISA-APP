// TANK-6 „Reserve“ – REAL TALK #01, Stunde 1 „Leerer Tank“ (Auftrag 29.11.2026, Konzept vom Nutzer bestätigt).
// Was Papier nicht kann, macht das Spiel: Zeit vergeht, Folgen kommen später (🧾 Rechnung), Anzeigen sind versteckt,
// „ruhig bleiben“ ist gesperrt, solange der Tank leer ist. Vier Runden:
//   1 Montag – kalter Einstieg um 10:15 (du hast Ben angeschrien) → Rückspulen: Auslöser oder Ursache? → Montag nochmal, 2 Tanks
//   2 Dienstag – alle sechs Tanks, Fake-Karten mit Rechnung, dieselbe Karte um 17 Uhr echt und um 21:30 Fake
//   3 Mittwoch – Anzeigen aus: Signale der Figur lesen, 🔍 Tank-Check kostet eine Minute; am Ende den richtigen Tank wählen
//   4 Mein Tag – zwei Wenn-dann-Pläne bauen, den eigenen Tag zusammenstellen (privat), Pläne greifen oder sind „zu groß“
// Danach „Mein Tank-Check“ (ehrlich, jede Frage mit „Möchte ich nicht sagen“) und das Blatt „Mein Tank-Profil“.
// Sterne je Runde (3), Tankwart-Kappe nur mit allen 12. Kein Ranking. Lehrer-Ansicht: Muster statt Privates.
import { esc, frageHtml, binde, beantwortet, NEIN, sortieren, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, blattZeigen, BLATT_B } from './rahmen.js';
import { figurSvg } from './figur.js';
import { MAX, TANKS, T, SCHNELL, FAKT, MO_RUECK, RUECK_ANTWORT, TAGE, PLAN_SIGNALE, PLAN_TANKSTELLEN, MEIN_TAG, TAG_LAGEN, SORT_DINGE, EIMER, MINUTEN, MERKT, SIGNALE_ICH, FRAGEN_GRUPPE } from './tank-daten.js';

const CODE = 'TANK-6';
const RUNDEN = [
  { id: 'mo', t: 'Montag, 10:15', sy: '💥', x: 'Du hast Ben angeschrien. Spul zurück: Wo hat es angefangen?' },
  { id: 'di', t: 'Dienstag', sy: '🧾', x: 'Alle sechs Tanks. Fake-Karten wirken sofort – die Rechnung kommt später.' },
  { id: 'mi', t: 'Mittwoch', sy: '🙈', x: 'Anzeigen aus. Lies die Signale. Ein Tank-Check kostet eine Minute.' },
  { id: 'tag', t: 'Mein Tag', sy: '🛠', x: 'Bau zwei Pläne und teste sie an deinem eigenen Tag.' },
];
const minuten = (u) => { const [h, m] = String(u).split(':').map(Number); return h * 60 + (m || 0); };
const nachUhr = (u) => { const m = minuten(u); return m < 5 * 60 ? m + 24 * 60 : m; };   // 2:30 nachts gehört zum Vortag
const klemm = (v) => Math.max(0, Math.min(MAX, v));
const text = (x, L) => (typeof x === 'function' ? x(L) : x);
const sterneHtml = (n, max = 3) => '<span class="kr-sterne">' + Array.from({ length: max }, (_, i) => '<i class="' + (i < n ? 'an' : '') + '">⭐</i>').join('') + '</span>';
const plus = (n) => (n > 0 ? '+' + n : String(n));
const tankName = (id) => (T[id] ? T[id].t : '');

export function tankSpiel({ R, stand, look, sichern, fertig }) {
  stand.runden = stand.runden || {};
  stand.benutzt = stand.benutzt || [];
  stand.t0 = stand.t0 || Date.now();
  const sp = (x) => { sichern(); return x; };

  // ===================== Anzeigen =====================
  function tanksHtml(L, { werte = L.anzeige } = {}) {
    const ids = L.tag.sichtbar === 'alle' || L.tag.sichtbar === 'versteckt' ? TANKS.map((t) => t.id) : L.tag.sichtbar;
    const zu = L.tag.sichtbar === 'versteckt' && !L.check;
    return '<div class="tk-tanks' + (ids.length <= 2 ? ' zwei' : '') + '">' + ids.map((id) => {
      const t = T[id], v = werte[id];
      return '<div class="tk-tank' + (zu ? ' versteckt' : '') + (!zu && v <= 1 ? ' leer' : !zu && v <= 3 ? ' mittel' : '') + '" data-t="' + id + '" style="--f:' + t.farbe + '">' +
        '<span class="sy">' + t.sy + '</span><div class="rohr">' + Array.from({ length: MAX }, () => '<s></s>').join('') + '<i style="height:' + (v / MAX * 100) + '%"></i>' + (zu ? '<u>?</u>' : '') + '<em></em></div><b>' + t.kurz + '</b></div>';
    }).join('') + '</div>';
  }
  // nach dem Zeichnen: Füllstand auf den neuen Wert, Unterschied als „+2 / −3“
  function tanksAnimieren(el, L) {
    const zu = L.tag.sichtbar === 'versteckt' && !L.check;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.querySelectorAll('.tk-tank').forEach((x) => {
        const id = x.dataset.t, alt = L.anzeige[id], neu = L.w[id];
        x.querySelector('.rohr > i').style.height = (neu / MAX * 100) + '%';
        if (!zu) { x.classList.toggle('leer', neu <= 1); x.classList.toggle('mittel', neu > 1 && neu <= 3); }
        if (neu !== alt && !zu) { const d = x.querySelector('em'); d.textContent = plus(neu - alt); d.className = neu > alt ? 'hoch' : 'runter'; setTimeout(() => { d.className = ''; }, 1500); }
      });
      L.anzeige = { ...L.w };
    }));
  }
  const tiefster = (L) => TANKS.map((t) => t.id).filter((id) => L.tag.sichtbar === 'alle' || L.tag.sichtbar === 'versteckt' || L.tag.sichtbar.includes(id)).sort((a, b) => L.w[a] - L.w[b])[0];
  function gefuehl(L) {
    const id = tiefster(L), v = L.w[id];
    if (v <= 1) return { gef: id === 'koerper' && L.w.koerper <= 1 && minuten(L.uhr) < 9 * 60 ? 'muede' : T[id].gef, sag: T[id].sag, tank: id };
    if (v <= 2) return { gef: T[id].gef, sag: L.tag.sichtbar === 'versteckt' ? T[id].sag : '', tank: id };
    return { gef: TANKS.every((t) => L.w[t.id] >= 4) ? 'froh' : 'ok', sag: '', tank: null };
  }
  function figurHtml(L, { gef, sprech, laut = false, wack = false } = {}) {
    const g = gef ? { gef, sag: sprech } : gefuehl(L);
    const sag = sprech !== undefined ? sprech : g.sag;
    return '<div class="tk-figur">' + figurSvg(look, g.gef, { px: 168, wackeln: wack }) + (sag ? '<div class="kr-sprech' + (laut ? ' laut' : '') + '">' + esc(sag) + '</div>' : '') + '</div>';
  }
  function tagHtml(L, inhalt, fig = {}) {
    const idx = L.tag.abschnitte.indexOf(L.abschnitt);
    return '<div class="tk-tag"><div class="tk-leiste"><div class="tk-uhr"><b>' + esc(L.uhr) + '</b><small>' + esc(L.tagname || L.tag.name) + '</small></div>' +
      '<div class="tk-punkte">' + L.tag.abschnitte.map((_, i) => '<i class="' + (i < idx || idx < 0 ? 'f' : i === idx ? 'j' : '') + '"></i>').join('') + '</div>' +
      (L.tag.sichtbar === 'versteckt' ? '<div class="tk-checks" title="Tank-Checks">🔍 ' + L.checks + '</div>' : '') + '</div>' +
      '<div class="tk-buehne">' + figurHtml(L, fig) + tanksHtml(L) + '</div>' +
      '<div class="tk-inhalt">' + inhalt + '</div></div>';
  }
  // Teile einer Seite neu zeichnen, ohne dass die ganze Seite neu einblendet
  function auffrischen(el, L, teile = {}, fig = {}) {
    const f = el.querySelector('.tk-figur'); if (f) f.outerHTML = figurHtml(L, fig);
    const t = el.querySelector('.tk-tanks'); if (t) t.outerHTML = tanksHtml(L);
    const c = el.querySelector('.tk-checks'); if (c) c.textContent = '🔍 ' + L.checks;
    for (const [sel, html] of Object.entries(teile)) { const x = el.querySelector(sel); if (x) x.innerHTML = html; }
    tanksAnimieren(el, L);
  }
  const ereignisHtml = (L, e) => !e ? '' : '<div class="tk-ereignis"><span class="sy">' + e.sy + '</span><div><small>' + esc(L.uhr) + '</small><p data-vor>' + esc(text(e.t, L)) + '</p></div></div>';
  const faktHtml = (k) => (k && FAKT[k] ? R.fakt(FAKT[k][0], FAKT[k][1]) : '');

  // ===================== Wirkung, Rechnung =====================
  function wirke(L, wirkt = {}) { for (const [k, n] of Object.entries(wirkt)) L.w[k] = klemm(L.w[k] + n); }
  function protokoll(L, eintrag) { L.log.push({ uhr: L.uhr, ...eintrag }); }
  async function rechnungen(L) {
    const faellig = L.offen.filter((r) => r.um !== 'morgen' && nachUhr(r.um) <= nachUhr(L.uhr));
    for (const r of faellig) {
      L.offen.splice(L.offen.indexOf(r), 1);
      wirke(L, r.wirkt);
      protokoll(L, { art: 'rechnung', sy: '🧾', t: r.t, wirkt: r.wirkt, von: r.von });
      L.bezahlt.push({ karte: r.von, uhr: L.uhr, t: r.t, wirkt: r.wirkt });
      if (r.nach) L.offen.push({ ...r.nach, von: r.von });
      const el = R.seite(tagHtml(L, '<div class="tk-rechnung"><div class="kopf">🧾 Rechnung <small>für ' + esc(r.vonT) + ' um ' + esc(r.vonUhr) + '</small></div><p data-vor>' + esc(r.t) + '</p>' +
        '<div class="posten">' + Object.entries(r.wirkt).map(([k, n]) => '<span>' + T[k].sy + ' ' + esc(T[k].t) + ' <b>' + plus(n) + '</b></span>').join('') + '</div></div>' + faktHtml(r.fakt) +
        '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Weiter</button></div>'), { aufgabe: 'Das ist die Rechnung für deine Fake-Karte: Jetzt wird etwas von deinen Tanks abgezogen. Lies sie, dann tipp „Weiter“.' });
      R.ton('falsch'); R.vib(60);
      tanksAnimieren(el, L);
      await R.warte(el);
    }
  }

  // ===================== Abschnitt: Tanken =====================
  async function tanken(L, a) {
    let rest = a.zeit == null ? 99 : a.zeit;
    const gewaehlt = new Set();
    const signal = gefuehl(L), signalW = { ...L.w };   // was gerade fehlt (für Mittwoch: Treffer oder daneben; bei Gleichstand zählt jeder leerste Tank)
    const zeigeZiel = !!L.tag.zielZeigen;
    const karteHtml = (k, i) => {
      const zuWenig = a.zeit != null && k.min > rest && !gewaehlt.has(i);
      const braucht = k.braucht && L.w[k.braucht.tank] < k.braucht.ab;
      const cls = ['kr-wahl', gewaehlt.has(i) ? 'gewaehlt' : '', braucht ? 'zu' : ''].join(' ');
      const ziel = zeigeZiel ? Object.keys(k.wirkt).map((x) => T[x].sy).join(' ') : '';
      return '<button type="button" class="' + cls + '" data-w="' + i + '" data-id="' + k.id + '"' + (zuWenig || (gewaehlt.has(i)) ? ' disabled' : '') +
        (braucht ? ' data-zu-text="' + esc('🔒 Zu unsicher dafür. Erst {t} tanken.'.replace('{t}', tankName(k.braucht.tank))) + '"' : '') + '>' +
        (a.zeit != null ? '<span class="preis">⏱ ' + k.min + ' Min</span>' : '') + '<span class="sy">' + k.sy + '</span><b>' + esc(k.t) + '</b>' +
        (ziel ? '<small>füllt ' + ziel + '</small>' : '') + (braucht ? '<small>🔒 braucht ' + esc(tankName(k.braucht.tank)) + '</small>' : '') + '</button>';
    };
    const kopfHtml = () => '<h3>' + esc(a.titel || 'Was tankst du?') + '</h3>' + (a.zeit != null ? '<span class="tk-zeit">⏱ ' + Math.max(0, rest) + ' Min übrig</span>' : '');
    const knoepfe = (fertigJa = false) => fertigJa ? '<button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>' :
      a.einmal ? '' : '<button type="button" class="kr-btn' + (gewaehlt.size && (a.zeit == null || rest <= 0) ? ' haupt' : '') + '" data-w="weiter">' + (gewaehlt.size ? 'Weiter ➜' : 'Nichts davon ➜') + '</button>' +
      (L.tag.sichtbar === 'versteckt' && !L.check ? '<button type="button" class="kr-btn" data-w="check"' + (a.zeit != null && rest < 1 ? ' disabled' : '') + '>🔍 Tank-Check (1 Min)</button>' : '');
    const el = R.seite(tagHtml(L, ereignisHtml(L, a.ereignis) + (L.ereignisFakt ? faktHtml(L.ereignisFakt) : '') + '<div class="tk-wahlkopf">' + kopfHtml() + '</div>' +
      '<div class="kr-raster">' + a.karten.map(karteHtml).join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe">' + knoepfe() + '</div>'), { aufgabe: a.einmal ? 'Was machst du? Tipp auf eine Karte.' :
      L.tag.sichtbar === 'versteckt' ? 'Die Tanks sind versteckt. Schau auf Gesicht und Satz deiner Figur: Was fehlt ihr? Dann tipp auf eine Karte. Fertig? „Weiter“.' :
      'Schau: Welcher Tank ist fast leer? Tipp auf Karten, um zu tanken – jede kostet Minuten (⏱). Fertig? „Weiter“.' });
    tanksAnimieren(el, L);
    const neu = (rueck, fertigJa = false) => auffrischen(el, L, { '.tk-wahlkopf': kopfHtml(), '.kr-raster': a.karten.map(karteHtml).join(''), '.tk-rueck': rueck, '.tk-knoepfe': knoepfe(fertigJa) });
    for (;;) {
      const { w } = await R.warte(el);
      if (w === 'weiter') break;
      if (w === 'check') { L.checks++; L.check = true; if (a.zeit != null) rest = Math.max(0, rest - 1); R.ton('klack'); neu(el.querySelector('.tk-rueck').innerHTML); continue; }
      const k = a.karten[+w]; gewaehlt.add(+w); rest -= a.zeit != null ? k.min : 0;
      wirke(L, k.wirkt);
      if (k.morgen) for (const [t, n] of Object.entries(k.morgen)) L.morgen[t] = (L.morgen[t] || 0) + n;
      protokoll(L, { art: 'karte', sy: k.sy, t: k.t, wirkt: k.wirkt, id: k.id, fake: !!k.fake });
      if (k.echt && !stand.benutzt.includes(k.id)) stand.benutzt.push(k.id);
      let rueck = '';
      if (k.fake) {
        L.fakes.push(k.id);
        const r = k.fake.rechnung;
        if (r.um === 'morgen') { L.morgenRechnung.push({ ...r, von: k.id, vonT: k.t }); for (const [t, n] of Object.entries(r.wirkt)) L.morgen[t] = (L.morgen[t] || 0) + n; }
        else L.offen.push({ ...r, von: k.id, vonT: k.t, vonUhr: L.uhr });
        rueck = '<div class="kr-hinweis"><b>⚡ ' + esc(k.fake.sofort) + '</b> <span class="kr-leise">🧾 Die Rechnung kommt noch.</span></div>';
        R.ton('pling');
      } else if (k.falsch) { rueck = '<div class="kr-hinweis schlecht">' + esc(k.falsch) + '</div>'; R.ton('klick'); }
      else if (k.danach) { rueck = '<div class="kr-hinweis' + (k.echt ? ' gut' : '') + '">' + esc(k.danach) + '</div>'; R.ton(k.echt ? 'pling' : 'klick'); }
      else R.ton('pling');
      if (k.fakt && !L.fakteGezeigt.has(k.fakt)) { L.fakteGezeigt.add(k.fakt); rueck += faktHtml(k.fakt); }
      if (k.fake && k.fake.rechnung.um === 'morgen' && k.fake.rechnung.fakt && !L.fakteGezeigt.has(k.fake.rechnung.fakt)) { L.fakteGezeigt.add(k.fake.rechnung.fakt); rueck += faktHtml(k.fake.rechnung.fakt); }
      // dieselbe Karte, andere Uhrzeit (Dienstag): um 17 Uhr echt, um 21:30 Fake
      if (k.id === 'zocken21' && L.log.some((x) => x.id === 'zocken17')) rueck += '<div class="kr-hinweis">🎮 <b>Gleiche Karte wie um 17 Uhr.</b> Um 17 Uhr echt – jetzt Fake. Nicht das Zocken ist das Problem, sondern die Uhrzeit.</div>';
      // Mittwoch: Treffer oder daneben? (nur die erste Karte zählt)
      if (L.tag.sichtbar === 'versteckt' && signal.tank && k.ziel && L.zaehltSignal !== L.abschnitt) {
        L.zaehltSignal = L.abschnitt; L.signale++;
        const gleichLeer = k.ziel === signal.tank || (k.ziel in signalW && signalW[k.ziel] === signalW[signal.tank]);
        const treffer = gleichLeer && !k.fake;
        if (treffer) L.treffer++;
        rueck = '<div class="kr-hinweis ' + (treffer ? 'gut' : 'schlecht') + '">' + (treffer ? '🎯 Treffer: ' + esc(T[k.ziel].t) + ' war leer.' : gleichLeer ? '🎯 Richtiger Tank – aber eine Fake-Karte.' : '❌ Daneben: Leer war ' + esc(T[signal.tank].t) + '.') + '</div>' + rueck;
      }
      if (a.einmal) { neu(rueck, true); R.aufgabe('Lies, was passiert. Dann tipp „Weiter“.'); el.querySelectorAll('.kr-wahl').forEach((b) => { b.disabled = true; }); await R.warte(el, '[data-w="weiter"]'); break; }
      neu(rueck + (a.zeit != null && rest <= 0 ? '<p class="kr-leise" style="margin-top:8px">⏱ Zeit ist um.</p>' : ''));
    }
    L.check = false;
  }

  // ===================== Abschnitt: Konflikt =====================
  async function konflikt(L, a) {
    const tank = a.tankDynamisch ? tiefster(L) : a.tank;
    L.konfliktTank = tank;
    let getankt = 0;
    const versuche = [];
    const mischen = (x) => x.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    const schnell = a.tankenWahl ? mischen([tank, ...mischen(TANKS.map((t) => t.id).filter((x) => x !== tank)).slice(0, 2)]) : [];
    const offen = () => L.w[tank] >= a.ab;
    const karten = () => {
      const tankenFrei = a.tankenWahl ? getankt < 2 : !!a.tanken && getankt < 1;
      return '<button type="button" class="kr-wahl laut" data-w="laut"><span class="sy">🗯</span><b>' + esc(a.laut.t) + '</b><small>rutscht von selbst raus</small></button>' +
        '<button type="button" class="kr-wahl' + (offen() ? '' : ' zu') + '" data-w="ruhig" data-zu-text="' + esc('🔒 Ruhig geht gerade nicht. Der Tank ist zu leer. Erst tanken.') + '"><span class="sy">🙂</span><b>' + esc(a.ruhig.t) + '</b><small>' + (offen() ? 'ruhig bleiben' : '🔒 Tank zu leer') + '</small></button>' +
        (!offen() && a.tankenWahl && tankenFrei ? schnell.map((id) => '<button type="button" class="kr-wahl tanken" data-w="t:' + id + '"' + (versuche.includes(id) ? ' disabled' : '') + '><span class="preis">⏱ 1 Min</span><span class="sy">' + SCHNELL[id].sy + '</span><b>Erst tanken: ' + esc(SCHNELL[id].t) + '</b><small>aber welcher Tank ist leer?</small></button>').join('') : '') +
        (!offen() && !a.tankenWahl && tankenFrei ? '<button type="button" class="kr-wahl tanken" data-w="tanken"><span class="preis">⏱ ' + a.tanken.min + ' Min</span><span class="sy">' + a.tanken.sy + '</span><b>' + esc(a.tanken.t) + '</b><small>erst tanken, dann reden</small></button>' : '') +
        (!offen() && !tankenFrei ? '<button type="button" class="kr-wahl" data-w="weg"><span class="sy">🚶</span><b>' + esc(a.weg.t) + '</b><small>erst weg, später reden</small></button>' : '');
    };
    R.ton(a.ereignis.ton || 'klatsch'); R.vib(40);
    const start = !offen() ? '<div class="kr-hinweis schlecht">🔒 <b>Ruhig bleiben ist gesperrt.</b> ' + (L.tag.sichtbar === 'versteckt' ? 'Ein Tank ist fast leer. Welcher? Schau auf deine Figur.' : 'Dein ' + esc(tankName(tank)) + '-Tank ist fast leer.') + '</div>' : '';
    const el = R.seite(tagHtml(L, ereignisHtml(L, a.ereignis) + '<div class="tk-wahlkopf"><h3>Was sagst du?</h3></div><div class="kr-raster">' + karten() + '</div><div class="tk-rueck">' + start + '</div><div class="kr-knoepfe tk-knoepfe"></div>'), { aufgabe: offen() ? 'Wie reagierst du? Tipp auf eine Karte.' : a.tankenWahl ? '„Ruhig“ ist gesperrt 🔒. Welcher Tank ist leer? Schau auf deine Figur – und tipp auf die passende „Erst tanken“-Karte.' : '„Ruhig“ ist gesperrt 🔒. Tipp zuerst auf „Erst tanken“ – dann geht ruhig.' });
    tanksAnimieren(el, L);
    let w;
    for (;;) {
      ({ w } = await R.warte(el));
      if (w !== 'tanken' && !w.startsWith('t:')) break;
      getankt++;
      const id = w === 'tanken' ? tank : w.slice(2);
      if (w === 'tanken') wirke(L, a.tanken.wirkt); else { versuche.push(id); wirke(L, { [id]: id === tank ? 2 : 1 }); if (id === tank) L.treffer++; L.signale++; }
      protokoll(L, { art: 'karte', sy: '⛽', t: w === 'tanken' ? a.tanken.t : 'Erst tanken: ' + SCHNELL[id].t, wirkt: {} });
      L.ersttanken++;
      R.ton(offen() ? 'pling' : 'klick');
      R.aufgabe(offen() ? 'Jetzt ist „ruhig“ frei. Tipp auf eine Antwort.' : 'Noch gesperrt. ' + (a.tankenWahl ? 'Schau auf deine Figur: Welcher Tank ist leer?' : 'Tipp auf „Kurz weggehen“ oder eine andere Karte.'));
      auffrischen(el, L, { '.kr-raster': karten(), '.tk-rueck': offen() ? '<div class="kr-hinweis gut">🔓 <b>Frei.</b> Jetzt geht ruhig.</div>' : '<div class="kr-hinweis schlecht">' + (w === 'tanken' ? 'Noch zu leer. Ruhig geht immer noch nicht.' : 'Falscher Tank. Ruhig geht immer noch nicht.' + (getankt >= 2 ? ' Dann: erst weg, später reden.' : ' Schau auf die Figur.')) + '</div>' });
    }
    const r = w === 'laut' ? a.laut : w === 'ruhig' ? a.ruhig : a.weg;
    protokoll(L, { art: w === 'laut' ? 'ausraster' : 'konflikt', sy: w === 'laut' ? '🗯' : w === 'ruhig' ? '🙂' : '🚶', t: r.t, tank });
    if (w === 'laut') L.ausraster.push({ uhr: L.uhr, tank, ersttanken: getankt });
    el.querySelectorAll('.kr-wahl').forEach((b) => { b.disabled = true; if (b.dataset.w === w) b.classList.add('gewaehlt'); });
    auffrischen(el, L, { '.tk-rueck': '<div class="kr-hinweis ' + (w === 'laut' ? 'schlecht' : 'gut') + '"><b>' + esc(r.folge) + '</b></div>' + (w === 'laut' ? '<p class="kr-lead" style="margin-top:10px">Passiert. Jetzt spulst du zurück: Wo hat es angefangen?</p>' : ''),
      '.tk-knoepfe': '<button type="button" class="kr-btn haupt" data-w="ok">' + (w === 'laut' ? '⏪ Zurückspulen' : 'Weiter ➜') + '</button>' },
      w === 'laut' ? { gef: 'wuetend', sprech: r.t.replace(/[„“]/g, ''), laut: true, wack: true } : { gef: 'ok', sprech: '' });
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    R.aufgabe(w === 'laut' ? 'Lies, was passiert ist. Dann tipp „Zurückspulen“.' : 'Lies, was passiert. Dann tipp „Weiter“.');
    R.ton(w === 'laut' ? 'herz' : 'pling'); if (w === 'laut') R.vib([60, 40, 60]);
    await R.warte(el, '[data-w="ok"]');
    if (w === 'laut') await rueckspulen(L, tank);
  }

  // Rückspulen: Liste neu → alt, antippen. Montag fest (MO_RUECK), sonst aus dem eigenen Tag.
  async function zeitleiste(liste, { kopf, richtig, falsch, schluss = '' }) {
    let fehl = 0, erst = null;
    const zeile = (x, i, aus) => '<button type="button" class="tk-moment ' + (x.geloest ? x.art : '') + '" data-w="' + i + '"' + (aus ? ' disabled' : '') + '><time>' + esc(x.uhr) + '</time><span>' + x.sy + '</span><b>' + esc(x.t) + '</b></button>';
    const el = R.seite('<span class="kr-kicker">⏪ Rückspulen</span><h2 class="kr-h2">Wo hat es angefangen?</h2>' + kopf + '<div class="tk-zeitleiste">' + liste.map((x, i) => zeile(x, i)).join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, klasse: 'tk-spulen', aufgabe: 'Oben ist jetzt, unten ist früher. Tipp auf den Moment, an dem dein Tank leer wurde – nicht auf den Streit selbst.' });
    R.ton('rueck');
    for (;;) {
      const { w } = await R.warte(el, '.tk-moment');
      const x = liste[+w]; x.geloest = true; if (erst == null) erst = x.art;
      const gut = x.art === 'ursache';
      el.querySelector('.tk-zeitleiste').innerHTML = liste.map((y, i) => zeile(y, i, gut)).join('');
      el.querySelector('.tk-rueck').innerHTML = gut ? richtig(x) : '<div class="kr-hinweis schlecht" data-vor>' + falsch(x) + '</div>';
      if (gut) break;
      fehl++; R.ton('rueck');
    }
    R.ton('pling');
    el.querySelector('.tk-knoepfe').innerHTML = schluss || '<button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>';
    R.aufgabe('Gefunden! Lies die Erklärung. Dann tipp den Knopf ganz unten.');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '.tk-knoepfe [data-w]');
    return { fehl, erst };
  }
  async function rueckspulen(L, tank) {
    const vorher = L.log.filter((x) => x.art !== 'ausraster' && x.art !== 'konflikt' && !(x.art === 'karte' && x.sy === '⛽'));
    const liste = [{ uhr: L.uhr, sy: '💥', t: text(L.abschnitt.ereignis.t, L), art: 'ausloeser' },
      ...vorher.slice().reverse().map((x) => ({ uhr: x.uhr, sy: x.sy, t: x.t, art: (x.wirkt && x.wirkt[tank] < 0) || (x.fake && x.wirkt && x.wirkt[tank] > 0) ? 'ursache' : 'nein' }))];
    if (L.start[tank] <= 2 || !liste.some((x) => x.art === 'ursache')) liste.push({ uhr: 'vorher', sy: '🌙', t: 'Der Tank war schon vor dem Tag niedrig.', art: 'ursache' });
    const erg = await zeitleiste(liste, {
      kopf: '<p class="kr-lead" data-vor>Leer war dein Tank <b>' + esc(T[tank].sy + ' ' + T[tank].t) + '</b>. Tipp auf den Moment, an dem er runterging.</p>',
      richtig: (x) => '<div class="kr-hinweis gut" data-vor>⭐ <b>Da.</b> ' + (x.uhr === 'vorher' ? 'Der Tank war schon vor dem Tag leer.' : x.t.length < 60 ? '„' + esc(x.t) + '“ um ' + esc(x.uhr) + ' – da ging dein ' + esc(T[tank].t) + '-Tank runter.' : 'Um ' + esc(x.uhr) + ' ging dein ' + esc(T[tank].t) + '-Tank runter.') + ' Der Streit war nur der Auslöser.</div>',
      falsch: (x) => x.art === 'ausloeser' ? esc(RUECK_ANTWORT.ausloeser) : 'Hier ist mit ' + esc(T[tank].t) + ' nichts passiert. Weiter suchen.',
    });
    L.rueck.push({ tank, fehl: erg.fehl, ausloeserZuerst: erg.erst === 'ausloeser' });
  }

  // ===================== ein Tag =====================
  async function tagSpielen(id, start) {
    const tag = TAGE[id];
    const L = { tag, w: { ...start }, anzeige: { ...start }, start: { ...start }, uhr: '', log: [], offen: [], bezahlt: [], fakes: [], ausraster: [], morgen: {}, morgenRechnung: [], rueck: [], checks: 0, treffer: 0, signale: 0, ersttanken: 0, fakteGezeigt: new Set() };
    R.hilfe(tag.hilfe);
    for (const a of tag.abschnitte) {
      L.abschnitt = a; L.uhr = a.uhr; L.tagname = a.tagname || ''; L.ereignisFakt = null;
      await rechnungen(L);
      if (a.ereignis) {
        if (a.ereignis.wirkt) { wirke(L, a.ereignis.wirkt); protokoll(L, { art: 'ereignis', sy: a.ereignis.sy, t: text(a.ereignis.t, L), wirkt: a.ereignis.wirkt }); if (a.ereignis.ton) R.ton(a.ereignis.ton); else R.ton('falsch'); }
        else if (a.ereignis.ton && a.art !== 'konflikt') R.ton(a.ereignis.ton);
        if (a.ereignis.fakt && !L.fakteGezeigt.has(a.ereignis.fakt)) { L.fakteGezeigt.add(a.ereignis.fakt); L.ereignisFakt = a.ereignis.fakt; }
      }
      if (a.art === 'tanken') await tanken(L, a);
      else if (a.art === 'konflikt') await konflikt(L, a);
      else {   // nur ein Moment
        const el = R.seite(tagHtml(L, ereignisHtml(L, a.ereignis) + '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>'), { aufgabe: 'Schau auf deine Tanks: Was hat sich verändert? Dann tipp „Weiter“.' });
        tanksAnimieren(el, L);
        await R.warte(el);
      }
    }
    L.uhr = '22:30'; L.abschnitt = null;
    await rechnungen(L);
    return L;
  }

  // ===================== Runde 1: Montag =====================
  async function rundeMontag() {
    R.fortschritt(0); R.hilfe('Erst spulst du zurück: Tipp auf den Moment, an dem alles angefangen hat. Dann spielst du den Montag noch mal und kannst eingreifen.');
    // kalter Einstieg
    let el = R.seite('<div class="tk-kalt"><div class="tk-figur gross">' + figurSvg(look, 'wuetend', { px: 220, wackeln: true }) + '<div class="kr-sprech laut">Boah, pass doch auf!</div></div>' +
      '<div><span class="kr-kicker">Montag · 10:15 · Flur</span><h2 class="kr-h2" data-vor>Ben hat dich angerempelt. Du hast ihn angeschrien. Vor allen.</h2>' +
      '<p class="kr-lead" data-vor>Ben: „Was ist denn mit dir los?“ Gute Frage.</p><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">⏪ Zurückspulen</button></div></div></div>', { aufgabe: 'Lies, was passiert ist. Dann tipp „Zurückspulen“ – du suchst, wo es angefangen hat.' });
    R.ton('herz'); R.vib([60, 40, 60]);
    await R.warte(el);
    // Rückspulen
    await R.einmal('spulen', { emoji: '⏪', titel: 'Zurückspulen', punkte: ['Die Liste zeigt deinen Tag rückwärts: oben jetzt, unten früher.', 'Der Streit ist nur der <b>Auslöser</b> – der letzte Tropfen.', 'Such die <b>Ursache</b>: den Moment, an dem es wirklich angefangen hat. Tipp ihn an.'] });
    const liste = MO_RUECK.map((x) => ({ ...x }));
    const { fehl, erst } = await zeitleiste(liste, {
      kopf: '<p class="kr-lead" data-vor>Tipp auf den Moment, an dem es wirklich angefangen hat.</p>',
      richtig: () => '<div class="kr-hinweis gut" data-vor>⭐ ' + esc(RUECK_ANTWORT.ursache) + '</div>' + R.fakt(FAKT.schlaf[0], FAKT.schlaf[1]) +
        '<div class="tk-merk"><div><span>💥</span><b>Auslöser</b><p>der letzte Tropfen: Ben rempelt.</p></div><div><span>' + T.koerper.sy + '</span><b>Ursache</b><p>warum der Tank leer war: 2:30 Uhr.</p></div></div>' +
        '<p class="kr-lead" style="margin-top:14px" data-vor>Spiel den Montag noch mal – ab Sonntagabend. Diesmal siehst du zwei Tanks und kannst eingreifen.</p>',
      falsch: (x) => esc(RUECK_ANTWORT[x.art]),
      schluss: '<button type="button" class="kr-btn haupt" data-w="los">Montag nochmal ➜</button>',
    });
    // Montag nochmal
    await R.einmal('tanks', { emoji: '⛽', titel: 'So funktionieren die Tanks', punkte: ['Rechts siehst du deine Tanks. Voll = gut. Rot blinkend = fast leer.', 'Unten liegen Karten. Jede Karte füllt einen Tank – und kostet Zeit (⏱ Minuten).', 'Du hast nur so viele Minuten, wie oben steht. Bist du fertig, tipp „Weiter“.', 'Kommt ein Streit und ein Tank ist fast leer, ist „ruhig bleiben“ gesperrt 🔒. Dann: erst tanken.'] });
    const L = await tagSpielen('mo', TAGE.mo.start);
    const morgens = (L.log.find((x) => x.id === 'eine') ? 1 : L.log.find((x) => x.id === 'scroll') ? 3 : 5);
    const st = [
      { t: 'Ursache gefunden', ja: fehl <= 2, x: fehl <= 2 ? 'Zurückgespult bis 2:30.' : 'Gefunden – nach ' + (fehl + 1) + ' Versuchen.' },
      { t: 'Die Ursache verhindert', ja: morgens >= 3, x: morgens >= 3 ? 'Mit vollerem Körper-Tank aufgewacht.' : 'Wieder bis 2:30 gezockt.' },
      { t: 'Bei Ben ruhig geblieben', ja: !L.ausraster.length, x: L.ausraster.length ? 'Wieder laut geworden.' : L.ersttanken ? 'Erst getankt, dann ruhig.' : 'Tank war voll genug.' },
    ];
    return { L, sterne: st, daten: { rueckFehl: fehl, rueckErst: erst, nacht: (L.log.find((x) => ['eine', 'scroll', 'schlaf'].includes(x.id)) || {}).id, ausraster: L.ausraster.length, ersttanken: L.ersttanken, ayla: (L.log.find((x) => ['zuhoeren', 'rache', 'schweigen'].includes(x.id)) || {}).id } };
  }

  // ===================== Runde 2 und 3 =====================
  async function rundeTag(id) {
    R.fortschritt(id === 'di' ? 1 : 2);
    const tag = TAGE[id];
    const start = { ...tag.start };
    if (id === 'mi') { const m = (stand.runden.di && stand.runden.di.daten.morgen) || {}; for (const [k, n] of Object.entries(m)) start[k] = klemm(start[k] + n); }
    const intro = id === 'di'
      ? '<p class="kr-lead" data-vor>Jetzt siehst du alle sechs Tanks. Manche Karten wirken sofort – und schicken später eine 🧾 Rechnung. Achtung: Nicht jede Karte füllt den Tank, der gerade leer ist.</p>'
      : '<p class="kr-lead" data-vor>Heute sind die Anzeigen aus. Wie im echten Leben. Lies deine Figur: Gesicht und Satz zeigen, was fehlt. 🔍 Tank-Check zeigt alles – kostet aber eine Minute.</p>' +
        (stand.runden.di ? '<div class="kr-hinweis">' + (start.koerper <= 1 ? '🌙 Dienstagabend hast du lange gezockt oder gescrollt. Das merkst du jetzt.' : start.koerper >= 5 ? '🌙 Dienstagabend Handy raus: Du startest ausgeschlafen.' : '🌙 Die Nacht war okay.') + '</div>' : '');
    const el = R.seite('<div class="kr-hero"><span class="kr-emoji">' + RUNDEN[tag.nr - 1].sy + '</span><span class="kr-kicker">Runde ' + tag.nr + '</span><h2 class="kr-h2">' + esc(tag.titel) + '</h2>' + intro +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">Starten</button></div></div>', { schmal: true, aufgabe: 'Lies kurz, was heute anders ist. Dann tipp „Starten“.' });
    await R.warte(el);
    if (id === 'di') await R.einmal('fake', { emoji: '🧾', titel: 'Fake-Karten', punkte: ['Manche Karten sind <b>Fake</b>: Sie füllen sofort viel ⚡.', 'Später kommt eine 🧾 <b>Rechnung</b>. Dann wird wieder etwas abgezogen – oft mehr, als du bekommen hast.', 'Und nicht jede Karte füllt den Tank, der gerade leer ist. Schau genau hin.'] });
    if (id === 'mi') await R.einmal('versteckt', { emoji: '🙈', titel: 'Anzeigen aus', punkte: ['Heute siehst du die Tanks nicht – wie im echten Leben.', 'Schau auf deine Figur: Gesicht und Satz zeigen, was fehlt. Zum Beispiel „Kopf tut weh“ = Körper.', '🔍 Tank-Check zeigt alle Tanks. Er kostet aber 1 Minute.', 'Sterne gibt es, wenn du oft den richtigen Tank triffst.'] });
    const L = await tagSpielen(id, start);
    let st;
    if (id === 'di') st = [
      { t: 'Kein Ausraster', ja: !L.ausraster.length, x: L.ausraster.length ? 'Laut geworden bei: ' + L.ausraster.map((a) => tankName(a.tank)).join(', ') : 'Den ganzen Tag ruhig.' },
      { t: 'Höchstens eine Fake-Karte', ja: L.fakes.length <= 1, x: L.fakes.length + (L.fakes.length === 1 ? ' Fake-Karte, ' : ' Fake-Karten, ') + L.bezahlt.length + (L.bezahlt.length === 1 ? ' Rechnung bezahlt.' : ' Rechnungen bezahlt.') },
      { t: 'Abends echt getankt', ja: L.log.some((x) => x.id === 'raus'), x: L.log.some((x) => x.id === 'raus') ? 'Handy raus. Mittwoch startet voller.' : 'Der Abend kostet dich den Mittwoch.' },
    ];
    else st = [
      { t: 'Signale gelesen', ja: L.treffer >= 3, x: L.treffer + ' von ' + L.signale + ' Mal den richtigen Tank erkannt.' },
      { t: 'Ohne viel nachzuschauen', ja: L.checks <= 2, x: L.checks + ' Tank-Check' + (L.checks === 1 ? '' : 's') + '.' },
      { t: 'Kein Ausraster', ja: !L.ausraster.length, x: L.ausraster.length ? 'Bei Ayla laut geworden.' : 'Bei Ayla ruhig geblieben.' },
    ];
    return { L, sterne: st, daten: { fakes: L.fakes, bezahlt: L.bezahlt.map((b) => ({ karte: b.karte, t: b.t, wirkt: b.wirkt })), morgen: L.morgen, ausraster: L.ausraster.map((a) => a.tank), ersttanken: L.ersttanken, treffer: L.treffer, signale: L.signale, checks: L.checks, rueck: L.rueck, abend: (L.log.find((x) => ['zocken21', 'scroll21', 'raus'].includes(x.id)) || {}).id, zocken17: L.log.some((x) => x.id === 'zocken17') } };
  }

  // ===================== Runde 4: Mein Tag =====================
  const tankstelleVon = (w, eigene) => PLAN_TANKSTELLEN.find((x) => x.w === w) || (w === 'eigen' ? eigene : null) || alleBenutzt().find((x) => x.w === w);
  function alleBenutzt() {
    const karten = Object.values(TAGE).flatMap((t) => t.abschnitte.flatMap((a) => a.karten || []));
    return stand.benutzt.map((id) => karten.find((k) => k.id === id)).filter((k) => k && k.echt && !k.abend).map((k) => {
      const tank = Object.entries(k.wirkt).sort((a, b) => b[1] - a[1])[0];
      return { w: 'k:' + k.id, sy: k.sy, t: k.t.replace(/^Erst tanken: /, ''), tank: tank ? tank[0] : 'koerper', min: k.min || 5, ausSpiel: true };
    });
  }
  function planPruefen(p) {
    const s = PLAN_SIGNALE.find((x) => x.w === p.signal), ts = p.tankstelle && tankstelleVon(p.tankstelle, p.eigen);
    if (!s || !ts) return { fertig: false };
    const passt = s.tank === ts.tank, klein = (ts.min || 0) <= 10;
    return { fertig: true, passt, klein, s, ts };
  }
  async function rundeMeinTag() {
    R.fortschritt(3);
    R.hilfe('Ein Plan geht so: „Wenn ich merke, dass …, dann tanke ich so: …“. Er muss zum Tank passen und klein sein – höchstens zehn Minuten. Danach stellst du deinen eigenen Tag zusammen und testest die Pläne daran.');
    const D = stand.runden.tag ? JSON.parse(JSON.stringify(stand.runden.tag.daten || {})) : {};
    D.plaene = D.plaene && D.plaene.length === 2 ? D.plaene : [{}, {}];
    D.tag = D.tag || {};
    const auswahl = [...alleBenutzt(), ...PLAN_TANKSTELLEN];
    const planHtml = (p, i) => {
      const c = planPruefen(p), e = p.eigen || {};
      return '<section class="kr-frage tk-plan" data-plan="' + i + '"><h3>Plan ' + (i + 1) + '</h3>' +
        '<p class="tk-wenn">Wenn ich merke, dass …</p><div class="kr-chips">' + PLAN_SIGNALE.map((x) => '<button type="button" class="kr-chip ' + (p.signal === x.w ? 'an' : '') + '" data-ps="' + x.w + '">' + esc(x.t) + '</button>').join('') + '</div>' +
        '<p class="tk-wenn">… dann tanke ich so:</p><div class="kr-chips">' + auswahl.map((t) => '<button type="button" class="kr-chip ' + (p.tankstelle === t.w ? 'an' : '') + '" data-pt="' + t.w + '">' + t.sy + ' ' + esc(t.t) + (t.ausSpiel ? ' <small>· aus dem Spiel</small>' : '') + '</button>').join('') +
        '<button type="button" class="kr-chip ' + (p.tankstelle === 'eigen' ? 'an' : '') + '" data-pt="eigen">✍️ Eigene …</button></div>' +
        (p.tankstelle === 'eigen' ? '<textarea class="kr-feld" data-pe="' + i + '" rows="2" maxlength="80" placeholder="Was genau?" style="min-height:56px">' + esc(e.t || '') + '</textarea>' +
          '<p class="kr-leise" style="margin-top:8px">Welchen Tank füllt das?</p><div class="kr-chips">' + TANKS.map((t) => '<button type="button" class="kr-chip ' + (e.tank === t.id ? 'an' : '') + '" data-pet="' + t.id + '">' + t.sy + ' ' + esc(t.t) + '</button>').join('') + '</div>' +
          '<p class="kr-leise" style="margin-top:8px">Wie lange dauert es?</p><div class="kr-stufen">' + [1, 5, 10, 30, 60, 120].map((m) => '<button type="button" class="' + (e.min === m ? 'an' : '') + '" data-pem="' + m + '">' + (m < 60 ? m : m / 60) + '<small>' + (m < 60 ? 'Min' : 'Std') + '</small></button>').join('') + '</div>' : '') +
        (c.fertig ? '<div class="tk-pruef"><span class="' + (c.passt ? 'ja' : 'nein') + '">' + (c.passt ? '✓ Passt: beides ' + esc(T[c.s.tank].t) + '.' : '⚠️ „' + esc(c.s.t) + '“ heißt oft: ' + esc(T[c.s.tank].t) + ' leer. Das hier füllt ' + esc(T[c.ts.tank].t) + '. Wenn das bei dir so ist: okay.') + '</span>' +
          '<span class="' + (c.klein ? 'ja' : 'nein') + '">' + (c.klein ? '✓ Klein genug für jeden Tag.' : '⚠️ Zu groß für einen normalen Tag (' + c.ts.min + ' Min). Was ist die 10-Minuten-Version?') + '</span></div>' : '') + '</section>';
    };
    await R.einmal('plan', { emoji: '🛠', titel: 'Ein Plan, der von selbst anspringt', punkte: ['Ein Plan hat zwei Teile: „Wenn ich merke, dass …“ und „… dann tanke ich so“.', 'Wähl zuerst ein Warnsignal. Dann eine Tankstelle.', 'Gut ist ein Plan, wenn er zum leeren Tank passt und klein ist – höchstens 10 Minuten.'] });
    for (;;) {
      // 1) Werkstatt
      const okPlaene = () => D.plaene.every((p) => planPruefen(p).fertig);
      let el = R.seite('<span class="kr-kicker">Runde 4 · Mein Tag</span><h2 class="kr-h2">Deine zwei Pläne</h2><p class="kr-lead" data-vor>Wissen reicht nicht. Was hilft, ist ein Plan, der von selbst anspringt: Wenn ich merke, dass … – dann tanke ich so. Klein. Höchstens zehn Minuten.</p>' +
        D.plaene.map(planHtml).join('') +
        '<div class="kr-zeile" style="margin-top:12px"><span class="kr-leise">Deine Pläne aufs Blatt?</span><span class="kr-privat" data-privat="plaene"><button type="button" data-p="0" class="' + (D.planPrivat ? '' : 'an') + '">👥 für die Gruppe</button><button type="button" data-p="1" class="' + (D.planPrivat ? 'an' : '') + '">🔒 nur für mich</button></span></div>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter"' + (okPlaene() ? '' : ' disabled') + '>Weiter: dein Tag ➜</button></div>', { schmal: true });
      R.aufgabe('Bau zwei Pläne. Bei jedem Plan: 1. Tipp, woran du merkst, dass dein Tank leer wird. 2. Tipp, was du dann machst. Dann „Weiter: dein Tag“.');
      el.addEventListener('input', (e) => { const t = e.target.closest('[data-pe]'); if (t) D.plaene[+t.dataset.pe].eigen.t = t.value; });
      el.addEventListener('keydown', (e) => e.stopPropagation());
      for (;;) {
        const { knopf: b } = await R.warte(el, 'button');
        if (b.dataset.w === 'weiter') break;
        const box = b.closest('[data-privat]');
        if (box) { D.planPrivat = b.dataset.p === '1'; box.querySelectorAll('button').forEach((x) => x.classList.toggle('an', x === b)); continue; }
        const sec = b.closest('[data-plan]'); if (!sec) continue;
        const i = +sec.dataset.plan, p = D.plaene[i];
        if (b.dataset.ps) p.signal = p.signal === b.dataset.ps ? null : b.dataset.ps;
        else if (b.dataset.pt) { p.tankstelle = b.dataset.pt; if (b.dataset.pt === 'eigen') p.eigen = p.eigen || { t: '', tank: null, min: null, w: 'eigen', sy: '✍️' }; }
        else if (b.dataset.pet) p.eigen.tank = b.dataset.pet;
        else if (b.dataset.pem) p.eigen.min = +b.dataset.pem;
        sec.outerHTML = planHtml(p, i);
        el.querySelector('[data-w="weiter"]').disabled = !okPlaene();
      }
      for (const p of D.plaene) if (p.tankstelle === 'eigen' && p.eigen) p.eigen.t = (p.eigen.t || '').trim() || 'Meine eigene Tankstelle';
      // 2) Mein Tag (privat)
      const tagFertig = () => MEIN_TAG.every((z) => D.tag[z.id]);
      el = R.seite('<span class="kr-kicker">🔒 Nur für dich</span><h2 class="kr-h2">Dein normaler Schultag</h2><p class="kr-lead" data-vor>Wie geht es dir meistens zu diesen Zeiten? Das sieht niemand. Dann testen wir deine Pläne daran.</p>' +
        MEIN_TAG.map((z) => '<section class="kr-frage" data-zeit="' + z.id + '"><h3>' + z.sy + ' ' + esc(z.t) + ' <small class="kr-leise">· ' + z.zeit + ' Min frei</small></h3><div class="kr-chips">' + TAG_LAGEN.map((l) => '<button type="button" class="kr-chip ' + (D.tag[z.id] === l.w ? 'an' : '') + '" data-l="' + l.w + '">' + l.sy + ' ' + esc(l.t) + '</button>').join('') + '</div></section>').join('') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn" data-w="zurueck">← Pläne ändern</button><button type="button" class="kr-btn haupt" data-w="test"' + (tagFertig() ? '' : ' disabled') + '>▶ Testlauf</button></div>', { schmal: true });
      R.aufgabe('Tipp für jede Tageszeit, wie es dir meistens geht. Dann „Testlauf“.');
      let w;
      for (;;) {
        const { knopf: b } = await R.warte(el, 'button');
        if (b.dataset.w) { w = b.dataset.w; break; }
        const sec = b.closest('[data-zeit]'); if (!sec) continue;
        D.tag[sec.dataset.zeit] = b.dataset.l;
        sec.querySelectorAll('[data-l]').forEach((x) => x.classList.toggle('an', x === b));
        el.querySelector('[data-w="test"]').disabled = !tagFertig();
      }
      if (w === 'zurueck') continue;
      // 3) Testlauf
      const erg = MEIN_TAG.map((z) => {
        const l = TAG_LAGEN.find((x) => x.w === D.tag[z.id]);
        if (!l.tank) return { z, l, art: 'ok', t: 'Alles okay. Nichts zu tun.' };
        const p = D.plaene.find((q) => { const c = planPruefen(q); return c.fertig && c.s.tank === l.tank; });
        if (!p) return { z, l, art: 'kein', t: 'Kein Plan für ' + T[l.tank].t + '. Der Tank bleibt leer.' };
        const c = planPruefen(p);
        if (c.ts.min > z.zeit) return { z, l, art: 'gross', t: '„' + c.ts.t + '“: Zu groß, geht ' + (z.zeit <= 1 ? 'im Unterricht' : 'jetzt') + ' nicht. (' + c.ts.min + ' Min, frei: ' + z.zeit + ' Min)' };
        return { z, l, art: 'greift', t: 'Dein Plan greift: ' + c.ts.sy + ' ' + c.ts.t + ' (' + c.ts.min + ' Min).' };
      });
      el = R.seite('<span class="kr-kicker">▶ Testlauf</span><h2 class="kr-h2">Dein Tag mit deinen Plänen</h2><ol class="tk-test">' + erg.map((x, i) => '<li class="' + x.art + '" style="animation-delay:' + (i * 0.45) + 's"><span class="z">' + x.z.sy + ' ' + esc(x.z.t) + '</span><span class="l">' + x.l.sy + ' ' + esc(x.l.t) + '</span><b>' + (x.art === 'greift' ? '⚡ ' : x.art === 'gross' ? '📏 ' : x.art === 'kein' ? '∅ ' : '') + esc(x.t) + '</b></li>').join('') + '</ol>' +
        (erg.some((x) => x.art === 'gross') ? '<div class="kr-hinweis">📏 Ein Plan ist zu groß für den Moment. Mach ihn kleiner – die 10-Minuten-Version.</div>' : '') +
        (erg.some((x) => x.art === 'kein') ? '<div class="kr-hinweis">∅ Für einen Moment hast du keinen Plan. Vielleicht ist genau das dein nächster Plan.</div>' : '') +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn" data-w="zurueck">← Pläne ändern</button><button type="button" class="kr-btn haupt" data-w="fertig">Fertig ➜</button></div>', { schmal: true });
      R.ton('trommel');
      R.aufgabe('Schau, ob deine Pläne greifen: ⚡ klappt · 📏 zu groß · ∅ kein Plan. Dann „Fertig“ – oder „Pläne ändern“.');
      ({ w } = await R.warte(el));
      if (w === 'zurueck') continue;
      D.test = erg.map((x) => ({ zeit: x.z.id, art: x.art }));
      break;
    }
    const pr = D.plaene.map(planPruefen);
    const greift = D.test.filter((x) => x.art === 'greift').length;
    return { sterne: [
      { t: 'Zwei Pläne gebaut', ja: pr.every((c) => c.fertig), x: 'Wenn … dann … – zweimal.' },
      { t: 'Pläne passen genau', ja: pr.every((c) => c.passt && c.klein), x: pr.every((c) => c.passt && c.klein) ? 'Richtiger Tank, klein genug.' : pr.some((c) => !c.klein) ? 'Ein Plan ist noch zu groß.' : 'Ein Plan füllt einen anderen Tank als den, der leer ist.' },
      { t: 'Ein Plan greift an deinem Tag', ja: greift >= 1, x: greift ? greift + ' Mal gegriffen.' : 'Noch kein Plan hat gegriffen.' },
    ], daten: D };
  }

  // ===================== Ende einer Runde =====================
  async function rundenEnde(rid, erg) {
    const n = erg.sterne.filter((s) => s.ja).length;
    const alt = stand.runden[rid];
    const besser = !alt || n >= (alt.sterne || 0);
    if (besser) stand.runden[rid] = { sterne: n, liste: erg.sterne.map((s) => [s.t, s.ja]), daten: erg.daten, datum: new Date().toISOString() };
    else stand.runden[rid].nochmal = (stand.runden[rid].nochmal || 0) + 1;
    sichern();
    const L = erg.L;
    const rechnungListe = L && L.bezahlt.length ? '<h3 style="margin-top:16px">🧾 Bezahlte Rechnungen</h3><ul class="kr-liste">' + L.bezahlt.map((b) => '<li class="nein"><span>🧾</span><div><b>' + esc(b.t) + '</b><br><small class="kr-leise">' + Object.entries(b.wirkt).map(([k, v]) => T[k].t + ' ' + plus(v)).join(' · ') + '</small></div></li>').join('') +
      (L.morgenRechnung.length ? L.morgenRechnung.map((b) => '<li class="nein"><span>🌙</span><div><b>' + esc(b.t) + '</b><br><small class="kr-leise">kommt morgen · ' + Object.entries(b.wirkt).map(([k, v]) => T[k].t + ' ' + plus(v)).join(' · ') + '</small></div></li>').join('') : '') + '</ul>' : '';
    const el = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">' + esc(RUNDEN.find((r) => r.id === rid).t) + ' geschafft</span><h2 class="kr-h2">' + ['Noch nicht.', 'Ein Anfang.', 'Stark.', 'Volle Tanks.'][n] + '</h2>' + sterneHtml(n) + '</div>' +
      '<ul class="kr-liste">' + erg.sterne.map((s) => '<li class="' + (s.ja ? 'ja' : 'nein') + '"><span>' + (s.ja ? '⭐' : '☆') + '</span><div><b>' + esc(s.t) + '</b><br><small class="kr-leise">' + esc(s.x) + '</small></div></li>').join('') + '</ul>' + rechnungListe +
      (!besser ? '<p class="kr-leise" style="margin-top:10px">Dein bestes Ergebnis bleibt: ' + alt.sterne + ' Sterne.</p>' : '') +
      '<div class="kr-knoepfe kr-mitte"><button type="button" class="kr-btn" data-w="nochmal">↺ Runde nochmal</button><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>', { schmal: true });
    R.ton(n >= 2 ? 'melodie2' : 'pling');
    R.aufgabe('Das sind deine Sterne. Tipp „Weiter“ – oder „Runde nochmal“, um mehr Sterne zu holen.');
    const { w } = await R.warte(el);
    return w;
  }

  // ===================== Mein Tank-Check (ehrlich) =====================
  async function tankCheck() {
    R.fortschritt(4);
    R.hilfe('Jetzt geht es um dich, nicht um die Figur. Es gibt kein Richtig oder Falsch. Bei jeder Frage kannst du „Möchte ich nicht sagen“ tippen. Und du entscheidest, was aufs Blatt kommt: 👥 für die Gruppe oder 🔒 nur für mich.');
    const a = stand.check = stand.check || { __privat: { merkt: true, schuld: true, ernstwer: true, festtank: true, woche: true, leer: true, signal: true } };
    await R.einmal('privat', { emoji: '🔒', titel: 'Jetzt geht es um dich', punkte: ['Es gibt kein Richtig und kein Falsch. Antworte ehrlich – oder tipp „Möchte ich nicht sagen“.', 'Bei jeder Frage gibt es zwei Knöpfe: 👥 für die Gruppe und 🔒 nur für mich.', '👥: Die Antwort kommt auf dein Blatt. Das Blatt kann die Gruppe sehen.', '🔒: Die Antwort bleibt nur bei dir. Sie steht nicht auf dem Blatt.'] });
    a.woche = a.woche || {};
    // Seite 1: deine Woche
    const regler = () => '<div class="tk-regler">' + TANKS.map((t) => { const v = a.woche[t.id]; return '<div class="tk-r" data-rt="' + t.id + '" style="--f:' + t.farbe + '"><span class="sy">' + t.sy + '</span><div class="rohr">' + Array.from({ length: MAX }, (_, i) => '<button type="button" data-rv="' + (MAX - i) + '" class="' + (v != null && v >= MAX - i ? 'an' : '') + '" aria-label="' + esc(t.t) + ' ' + (MAX - i) + '"></button>').join('') + '<button type="button" data-rv="0" class="null ' + (v === 0 ? 'an' : '') + '">leer</button></div><b>' + t.kurz + '</b></div>'; }).join('') + '</div>';
    let el;
    const seite1 = () => {
      el = R.seite('<span class="kr-kicker">Mein Tank-Check · 1 von 3</span><h2 class="kr-h2">Deine Woche</h2><p class="kr-lead" data-vor>Nicht die Figur – du. Ehrlich, nicht schön.</p>' +
        '<section class="kr-frage" data-frage="woche"><div class="kr-zeile"><h3>Wie voll waren deine Tanks diese Woche?</h3>' + privatKnopf('woche') + '</div><p class="kr-leise">Tipp in jedem Tank auf die Höhe. Ganz unten: leer.</p>' + regler() +
        '<div class="kr-chips" data-gruppe="woche_nein" data-mehr="0"><button type="button" class="kr-chip nein ' + (a.woche_nein === NEIN ? 'an' : '') + '" data-v="' + NEIN + '">Möchte ich nicht sagen</button></div></section>' +
        frageHtml({ id: 'leer', titel: 'Welcher Tank ist bei dir am häufigsten leer?', art: 'chips', optionen: TANKS.map((t) => ({ w: t.id, t: t.t, sy: t.sy })) }, a) +
        frageHtml({ id: 'signal', titel: 'Woran merkst du das zuerst – bei dir?', text: 'Mehrere gehen.', art: 'chips', mehr: true, optionen: SIGNALE_ICH, eigen: 'Oder in deinen Worten …' }, a) +
        frageHtml({ id: 'merkt', titel: 'Wer merkt es zuerst, wenn dein Tank leer ist?', art: 'chips', optionen: MERKT }, a) +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>', { schmal: true });
      R.aufgabe('Tipp in jeden Tank: Wie voll war er bei dir diese Woche? Ganz unten = leer. Dann beantworte die Fragen darunter.');
      binde(el, a, () => sichern());
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-rv]'); if (!b) return; const id = b.closest('[data-rt]').dataset.rt; a.woche[id] = +b.dataset.rv; a.woche_nein = null; R.ton('klick');
        b.closest('.rohr').querySelectorAll('[data-rv]').forEach((x) => x.classList.toggle('an', +x.dataset.rv === 0 ? a.woche[id] === 0 : +x.dataset.rv <= a.woche[id] && a.woche[id] > 0));
        const nb = el.querySelector('[data-gruppe="woche_nein"] button'); if (nb) nb.classList.remove('an'); sichern(); });
    };
    seite1(); await R.warte(el, '[data-w="weiter"]');
    // Seite 2: deine Tankstellen
    a.sort = a.sort || {}; a.min = a.min || {};
    el = R.seite('<span class="kr-kicker">Mein Tank-Check · 2 von 3</span><h2 class="kr-h2">Deine Tankstellen</h2><p class="kr-lead" data-vor>Zieh jede Karte in einen Eimer – oder tipp sie an und dann den Eimer. Was nicht zu dir passt, bleibt liegen.</p>' +
      '<div class="kr-stapel" data-start>' + SORT_DINGE.filter((d) => !a.sort[d.id]).map(dingHtml).join('') + '</div>' +
      '<div class="kr-eimer-reihe">' + EIMER.map((e) => '<div class="kr-eimer" data-eimer="' + e.id + '"><h4>' + e.sy + ' ' + esc(e.t) + '</h4><div class="kr-stapel">' + SORT_DINGE.filter((d) => a.sort[d.id] === e.id).map(dingHtml).join('') + '</div></div>').join('') + '</div>' +
      '<p class="kr-leise" style="margin-top:10px">' + privatKnopf('sort') + '</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>', { schmal: true });
    R.aufgabe('Zieh jede Karte in einen Eimer. Oder: erst die Karte antippen, dann den Eimer. Was nicht zu dir passt, bleibt liegen.');
    sortieren(el, { werte: a.sort, aenderung: () => sichern() });
    binde(el, a, () => sichern());
    await R.warte(el, '[data-w="weiter"]');
    const sortiert = SORT_DINGE.filter((d) => a.sort[d.id] === 'echt' || a.sort[d.id] === 'fake' || a.sort[d.id] === 'kommt');
    el = R.seite('<span class="kr-kicker">Mein Tank-Check · 2 von 3</span><h2 class="kr-h2">Wie viel Zeit am Tag?</h2><p class="kr-lead" data-vor>Schätz ehrlich. An einem normalen Schultag.</p>' +
      (sortiert.length ? sortiert.map((d) => '<section class="kr-frage tk-min"><div class="kr-zeile"><h3>' + d.sy + ' ' + esc(d.t) + ' <small class="kr-leise">· ' + EIMER.find((e) => e.id === a.sort[d.id]).sy + '</small></h3></div><div class="kr-stufen" data-gruppe="min_' + d.id + '" data-mehr="0">' + MINUTEN.map((m) => '<button type="button" class="' + (a['min_' + d.id] === m.w ? 'an' : '') + '" data-v="' + m.w + '">' + m.t + (m.s ? '<small>' + m.s + '</small>' : '') + '</button>').join('') + '</div></section>').join('') : '<p class="kr-hinweis">Du hast nichts einsortiert. Auch okay.</p>') +
      frageHtml({ id: 'fakeehrlich', titel: 'Welche deiner Tankstellen ist eigentlich Fake – auch wenn du sie magst?', art: 'feld', platz: 'Zum Beispiel: Scrollen im Bett. Ich mag es, aber …' }, a) +
      frageHtml({ id: 'fehlen', titel: 'Was würde dir fehlen, wenn du sie weglässt?', art: 'feld', platz: 'Ehrlich: Was gibt sie dir?' }, a) +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Tipp bei jeder Karte: Wie viel Zeit am Tag? Dann die zwei Fragen unten.' });
    binde(el, a, () => sichern());
    await R.warte(el, '[data-w="weiter"]');
    // Seite 3: ehrlich
    el = R.seite('<span class="kr-kicker">Mein Tank-Check · 3 von 3</span><h2 class="kr-h2">Drei ehrliche Fragen</h2><p class="kr-lead" data-vor>Die sind schwerer. Du kannst sie überspringen.</p>' +
      frageHtml({ id: 'schuld', titel: 'Wie oft hast du diese Woche andere beschuldigt, obwohl eigentlich dein Tank leer war?', art: 'stufen', optionen: [{ w: '0', t: 'nie' }, { w: '1', t: '1×' }, { w: '2', t: '2×' }, { w: '3', t: '3×' }, { w: '4', t: '4×' }, { w: '5', t: 'öfter' }] }, a) +
      frageHtml({ id: 'ernstwer', titel: 'Gibt es jemanden, der deinen Tank „Ernst genommen“ füllt?', art: 'chips', optionen: [{ w: 'eine', t: 'Ja, eine Person' }, { w: 'mehrere', t: 'Ja, mehrere' }, { w: 'kaum', t: 'Nicht wirklich' }], nach: '<textarea class="kr-feld" data-feld="ernstrolle" rows="1" maxlength="80" placeholder="Was für eine Person? Ohne Namen – z. B. Trainer, Freundin, Lehrerin" style="min-height:52px">' + esc(a.ernstrolle || '') + '</textarea>' }, a) +
      frageHtml({ id: 'festtank', titel: 'Welcher Tank ist leer, weil du daran gerade nichts ändern kannst?', art: 'chips', optionen: TANKS.map((t) => ({ w: t.id, t: t.t, sy: t.sy })).concat([{ w: 'keiner', t: 'Gerade keiner' }]) }, a) +
      frageHtml({ id: 'trotzdem', titel: 'Was kannst du trotzdem tun – auch nur ein bisschen?', art: 'feld', platz: 'Eine kleine Sache reicht.' }, a) +
      '<div class="tk-hilfe-platz"></div><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Mein Tank-Profil ➜</button></div>', { schmal: true, aufgabe: 'Drei schwere Fragen. Du kannst jede überspringen („Möchte ich nicht sagen“). Dann „Mein Tank-Profil“.' });
    const hilfeZeigen = () => {
      const w = a.woche || {}, leer = TANKS.filter((t) => w[t.id] != null && w[t.id] <= 1).length;
      const schwer = leer >= 3 || (a.ernstwer === 'kaum' && (w.ernst != null && w.ernst <= 1)) || (a.festtank && T[a.festtank] && w[a.festtank] === 0);
      el.querySelector('.tk-hilfe-platz').innerHTML = schwer ? '<div class="kr-hinweis tk-sanft"><b>Danke, dass du so ehrlich bist.</b> Wenn es dir länger so geht, musst du das nicht allein tragen. Rede mit deiner Klassenlehrerin oder deinem Klassenlehrer, mit Herrn Kuedes (SePAS) – oder ruf an: <b>116 111</b> (anonym und kostenlos).</div>' : '';
    };
    binde(el, a, () => { sichern(); hilfeZeigen(); });
    hilfeZeigen();
    await R.warte(el, '[data-w="weiter"]');
    sichern();
    return a;
  }
  const dingHtml = (d) => '<span class="kr-ding" data-ding="' + d.id + '">' + d.sy + ' ' + esc(d.t) + '</span>';
  const privatKnopf = (id) => { const a = stand.check || {}; const p = !!(a.__privat || {})[id]; return '<span class="kr-privat" data-privat="' + id + '"><button type="button" data-p="0" class="' + (p ? '' : 'an') + '">👥 für die Gruppe</button><button type="button" data-p="1" class="' + (p ? 'an' : '') + '">🔒 nur für mich</button></span>'; };

  // ===================== Mein Tank-Profil (A4) =====================
  const minText = (w) => { const m = MINUTEN.find((x) => x.w === w); return !m ? '' : m.w === '0' ? 'gerade nie' : m.t + ' ' + (m.s || '') + ' am Tag'; };
  function profilDaten() {
    const a = stand.check || {}, p = a.__privat || {}, gruppe = (id) => !p[id];
    const ok = (v) => beantwortet(v) && v !== NEIN;
    const name = (w, liste) => (liste.find((x) => x.w === w) || {}).t || '';
    const echt = SORT_DINGE.filter((d) => a.sort && a.sort[d.id] === 'echt').sort((x, y) => (+a['min_' + y.id] || 0) - (+a['min_' + x.id] || 0));
    const fake = SORT_DINGE.filter((d) => a.sort && a.sort[d.id] === 'fake');
    const plaene = ((stand.runden.tag || {}).daten || {}).plaene || [];
    const planText = (q) => { const c = planPruefen(q); return c.fertig ? 'Wenn ich merke, dass ' + c.s.t + ', dann: ' + c.ts.t + '.' : ''; };
    const leerster = ok(a.leer) ? a.leer : a.woche ? TANKS.map((t) => t.id).filter((id) => a.woche[id] != null).sort((x, y) => a.woche[x] - a.woche[y])[0] : null;
    const felder = [
      { id: 'woche', titel: 'Meine Woche', wert: a.woche_nein === NEIN ? null : a.woche, zeigen: gruppe('woche') && a.woche_nein !== NEIN && Object.keys(a.woche || {}).length > 0 },
      { id: 'leer', titel: 'Am häufigsten leer', wert: ok(a.leer) ? T[a.leer].sy + ' ' + T[a.leer].t : '', zeigen: gruppe('leer') && ok(a.leer) },
      { id: 'signal', titel: 'Mein Warnsignal', wert: [...(Array.isArray(a.signal) ? a.signal.map((w) => name(w, SIGNALE_ICH)) : []), a.signal_eigen || ''].filter(Boolean).join(', '), zeigen: gruppe('signal') && (ok(a.signal) || !!a.signal_eigen) && a.signal !== NEIN },
      { id: 'merkt', titel: 'Wer es zuerst merkt', wert: ok(a.merkt) ? name(a.merkt, MERKT) : '', zeigen: gruppe('merkt') && ok(a.merkt) },
      { id: 'sort', titel: 'Füllt mich wirklich auf', wert: echt.slice(0, 3).map((d) => d.sy + ' ' + d.t + (a['min_' + d.id] ? ' (' + minText(a['min_' + d.id]) + ')' : '')).join(' · '), zeigen: gruppe('sort') && echt.length > 0 },
      { id: 'sortFake', titel: 'Fake bei mir', wert: fake.map((d) => d.sy + ' ' + d.t + (a['min_' + d.id] ? ' (' + minText(a['min_' + d.id]) + ')' : '')).join(' · '), zeigen: gruppe('sort') && fake.length > 0 },
      { id: 'fakeehrlich', titel: 'Ehrlich: eigentlich Fake, obwohl ich es mag', wert: ok(a.fakeehrlich) ? a.fakeehrlich : '', zeigen: gruppe('fakeehrlich') && ok(a.fakeehrlich) },
      { id: 'fehlen', titel: 'Das würde mir fehlen', wert: ok(a.fehlen) ? a.fehlen : '', zeigen: gruppe('fehlen') && ok(a.fehlen) },
      { id: 'schuld', titel: 'Andere beschuldigt, obwohl mein Tank leer war', wert: ok(a.schuld) ? (a.schuld === '0' ? 'nie' : a.schuld === '5' ? 'öfter als 4×' : a.schuld + '× diese Woche') : '', zeigen: gruppe('schuld') && ok(a.schuld) },
      { id: 'ernstwer', titel: 'Jemand, der „Ernst genommen“ füllt', wert: ok(a.ernstwer) ? ({ eine: 'Ja, eine Person', mehrere: 'Ja, mehrere', kaum: 'Nicht wirklich' })[a.ernstwer] + (a.ernstrolle ? ' – ' + a.ernstrolle : '') : '', zeigen: gruppe('ernstwer') && ok(a.ernstwer) },
      { id: 'festtank', titel: 'Leer, weil ich gerade nichts ändern kann', wert: ok(a.festtank) ? (T[a.festtank] ? T[a.festtank].t : 'Gerade keiner') : '', zeigen: gruppe('festtank') && ok(a.festtank) },
      { id: 'trotzdem', titel: 'Was ich trotzdem tun kann', wert: ok(a.trotzdem) ? a.trotzdem : '', zeigen: gruppe('trotzdem') && ok(a.trotzdem) },
      { id: 'plaene', titel: 'Meine Pläne', wert: plaene.map(planText).filter(Boolean), zeigen: !((stand.runden.tag || {}).daten || {}).planPrivat && plaene.some((q) => planPruefen(q).fertig) },
    ];
    const privatAnzahl = felder.filter((f) => !f.zeigen && (f.id === 'woche' ? Object.keys(a.woche || {}).length : f.id === 'plaene' ? plaene.length : beantwortet(f.wert))).length;
    return { a, felder, leerster, privatAnzahl };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu(), { felder, leerster } = profilDaten(), F = Object.fromEntries(felder.map((f) => [f.id, f]));
    const name = (R.spielerName || '').trim(), datum = new Date().toLocaleDateString('de-LU');
    kopfband(c, { titel: 'Mein Tank-Profil', unter: 'REAL TALK #01 · Stunde 1 · Leerer Tank', rechts: [name || ' ', datum], a1: '#ffb35c', a2: '#ff6f61' });
    const L = 70, B = BLATT_B - 140, halb = (B - 40) / 2, R2 = L + halb + 40;
    let y = 248;
    const titel = (t) => { schrift(c, 21, 900, '#d4512d'); c.fillText(t.toUpperCase(), L, y); y += 22; };
    const linie = () => { c.strokeStyle = '#e6e8ef'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, y); c.lineTo(L + B, y); c.stroke(); y += 34; };
    // ein Feld: kleine Überschrift, Text (max. 2 Zeilen); private Felder brauchen keinen Platz
    const feld = (x, breite, f, yy) => { if (!f || !f.zeigen) return yy; schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), x, yy); schrift(c, 23, 800, '#1d2233'); return umbruch(c, f.wert, x, yy + 30, breite, 30, 2) + 12; };
    const paar = (a, b) => { const yl = feld(L, halb, a, y), yr = feld(R2, halb, b, y); y = Math.max(yl, yr); };
    // Tanks der Woche
    titel('Meine Woche');
    const w = F.woche.zeigen ? F.woche.wert : null, bw = (B - 5 * 22) / 6, h = 124;
    TANKS.forEach((t, i) => {
      const x = L + i * (bw + 22), top = y;
      c.fillStyle = '#f1f3f8'; rund(c, x, top, bw, h, 18); c.fill();
      if (w && w[t.id] != null) { const v = w[t.id] / MAX; c.save(); rund(c, x, top, bw, h, 18); c.clip(); c.fillStyle = t.farbe; c.globalAlpha = 0.85; c.fillRect(x, top + h * (1 - v), bw, h * v); c.restore(); }
      c.textAlign = 'center'; schrift(c, 36, 400); c.fillText(t.sy, x + bw / 2, top + 50);
      schrift(c, 28, 900, '#1d2233'); c.fillText(w && w[t.id] != null ? w[t.id] + '/6' : '—', x + bw / 2, top + h - 18);
      schrift(c, 19, 800, '#3b4257'); c.fillText(t.t, x + bw / 2, top + h + 28); c.textAlign = 'left';
    });
    y += h + 86;
    if (!w) { schrift(c, 18, 700, '#8a90a2'); c.fillText('🔒 nur für mich oder nicht ausgefüllt', L, y - 14); y += 10; }
    paar(F.leer, F.signal); paar(F.merkt, F.schuld);
    linie();
    titel('Meine Tankstellen'); y += 8;
    paar(F.sort, F.sortFake); paar(F.fakeehrlich, F.fehlen); paar(F.ernstwer, F.festtank);
    y = feld(L, B, F.trotzdem, y);
    linie();
    // Pläne
    titel('Meine Pläne'); y += 4;
    const plaene = F.plaene.zeigen ? F.plaene.wert : [];
    [0, 1].forEach((i) => {
      const x = L + i * (halb + 40), t = plaene[i] || '';
      c.fillStyle = '#fff4ea'; rund(c, x, y, halb, 118, 20); c.fill(); c.strokeStyle = '#ffc9a3'; c.lineWidth = 2; rund(c, x, y, halb, 118, 20); c.stroke();
      schrift(c, 18, 900, '#d4512d'); c.fillText('PLAN ' + (i + 1), x + 22, y + 32);
      if (t) { schrift(c, 22, 800, '#1d2233'); umbruch(c, t, x + 22, y + 64, halb - 44, 29, 2); } else { schrift(c, 20, 700, '#b0b5c3'); c.fillText(F.plaene.zeigen ? 'Wenn ich merke, dass … dann …' : '🔒 nur für mich', x + 22, y + 68); }
    });
    y += 150;
    // unten zwei Spalten: diese Woche | für die Gruppe
    const yUnten = y;
    schrift(c, 21, 900, '#d4512d'); c.fillText('DIESE WOCHE', L, y); c.fillText('FÜR DIE GRUPPE', R2, y);
    schrift(c, 22, 800, '#1d2233');
    let yl = umbruch(c, 'Füll deinen leersten Tank' + (leerster && F.leer.zeigen ? ' (' + T[leerster].t + ')' : '') + ' auf – dreimal. Ein Kreuz pro Mal.', L, y + 34, halb, 30, 3) + 8;
    for (let i = 0; i < 3; i++) { const x = L + i * 118; c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, x, yl, 92, 92, 18); c.stroke(); schrift(c, 22, 900, '#b0b5c3'); c.fillText(String(i + 1), x + 39, yl + 56); }
    let yr = y + 34; schrift(c, 21, 700, '#1d2233');
    ['Welche Tankstelle von jemand anderem probierst du diese Woche aus?', 'Welche Fake-Tankstelle ist bei euch am verlockendsten – und was kostet sie?'].forEach((q, i) => { yr = umbruch(c, (i + 1) + '. ' + q, R2, yr, halb, 29, 3) + 8; });
    void yUnten;
    const st = Object.values(stand.runden).reduce((s2, r) => s2 + (r.sterne || 0), 0);
    fuss(c, 'Annexe Junglinster · REAL TALK · im Spiel ' + st + '/12 Sterne · Antworten „nur für mich“ stehen nicht hier · Reden hilft: 116 111');
    return cv;
  }
  function qrText() {
    const { felder } = profilDaten();
    return ['MEIN TANK-PROFIL' + (R.spielerName ? ' · ' + R.spielerName : '') + ' · ' + new Date().toLocaleDateString('de-LU'),
      ...felder.filter((f) => f.zeigen).map((f) => f.id === 'woche' ? 'Woche: ' + TANKS.map((t) => t.t + ' ' + (f.wert[t.id] != null ? f.wert[t.id] + '/6' : '–')).join(', ') : f.titel + ': ' + (Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert)),
    ].join('\n').slice(0, 1200);
  }

  // ===================== Übersicht und Ablauf =====================
  const summe = () => RUNDEN.reduce((s, r) => s + ((stand.runden[r.id] || {}).sterne || 0), 0);
  async function uebersicht() {
    R.fortschritt(RUNDEN.findIndex((r) => !stand.runden[r.id]));
    R.hilfe('Vier Runden. Nach jeder kannst du aufhören – dein Stand bleibt. Jede Runde kannst du nochmal spielen. Mit allen 12 Sternen gibt es die Tankwart-Kappe.');
    const frei = (i) => i === 0 || !!stand.runden[RUNDEN[i - 1].id];
    const alleRunden = RUNDEN.every((r) => stand.runden[r.id]);
    const el = R.seite('<div class="kr-hero"><span class="kr-emoji">⛽</span><span class="kr-kicker">REAL TALK #01 · Leerer Tank</span><div class="kr-gross">Reserve</div>' +
      '<p class="kr-lead" style="margin-top:10px" data-vor>Drei Schultage. Sechs Tanks. Du entscheidest, womit du tankst – und merkst, was es kostet.</p>' +
      '<p class="kr-leise" style="margin-top:8px">⭐ ' + summe() + ' / 12 · ' + (summe() >= 12 ? '🧢 Tankwart-Kappe verdient' : 'Tankwart-Kappe ab 12 Sternen') + '</p></div>' +
      '<div class="kr-raster zwei tk-runden" style="margin-top:16px">' + RUNDEN.map((r, i) => {
        const s = stand.runden[r.id];
        return '<button type="button" class="kr-wahl' + (frei(i) ? '' : ' zu') + '" data-w="' + r.id + '" data-zu-text="Erst die Runde davor."><span class="preis">' + (s ? '⭐'.repeat(s.sterne) + '☆'.repeat(3 - s.sterne) : 'Runde ' + (i + 1)) + '</span><span class="sy">' + r.sy + '</span><b>' + esc(r.t) + '</b><small>' + esc(r.x) + '</small></button>';
      }).join('') +
      '<button type="button" class="kr-wahl tk-check-karte' + (alleRunden ? '' : ' zu') + '" data-w="check" data-zu-text="Erst alle vier Runden."><span class="preis">' + (stand.check && stand.profil ? '✓ fertig' : '≈ 8 Min') + '</span><span class="sy">🪞</span><b>Mein Tank-Check</b><small>Jetzt du: deine Tanks, deine Tankstellen, drei ehrliche Fragen. Danach dein Blatt zum Drucken.</small></button>' +
      (stand.profil ? '<button type="button" class="kr-wahl" data-w="blatt"><span class="sy">📄</span><b>Mein Tank-Profil</b><small>Nochmal ansehen, teilen, drucken.</small></button>' : '') +
      '</div>', { schmal: false, aufgabe: alleRunden ? 'Alle Runden gespielt. Tipp auf „Mein Tank-Check“ – oder spiel eine Runde nochmal für mehr Sterne.' : 'Tipp auf die nächste Runde. Nach jeder Runde kannst du aufhören – dein Stand bleibt gespeichert.' });
    const { w } = await R.warte(el);
    return w;
  }
  async function rundeSpielen(id) {
    for (;;) {
      const erg = id === 'mo' ? await rundeMontag() : id === 'tag' ? await rundeMeinTag() : await rundeTag(id);
      const w = await rundenEnde(id, erg);
      if (w !== 'nochmal') return;
    }
  }
  async function abschliessen() {
    await tankCheck();
    const cv = await blattMalen();
    const { privatAnzahl } = profilDaten();
    stand.profil = { datum: new Date().toISOString() }; sichern();
    const neu = !stand.fertig;
    stand.fertig = true;
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Tank-Profil', datei: 'Mein-Tank-Profil', qrText: qrText(), text: 'Dein Blatt für die Gruppe. Nur was du „für die Gruppe“ markiert hast.', privatAnzahl, weiter: 'Fertig ➜' });
    return neu;
  }
  function eintragSichern() {
    const r = stand.runden, mo = (r.mo || {}).daten || {}, di = (r.di || {}).daten || {}, mi = (r.mi || {}).daten || {}, tg = (r.tag || {}).daten || {};
    const kartenT = (id) => { for (const t of Object.values(TAGE)) for (const a of t.abschnitte) for (const k of a.karten || []) if (k.id === id) return k.t; return id; };
    const aus = [...(di.ausraster || []), ...(mi.ausraster || [])];
    const ausJe = TANKS.map((t) => [t.t, aus.filter((x) => x === t.id).length + (t.id === 'koerper' && mo.ausraster ? mo.ausraster : 0)]).filter((x) => x[1]);
    const fakeAlle = [...(di.fakes || []), ...(mi.fakes || [])];
    const zaehl = {}; fakeAlle.forEach((f) => { zaehl[f] = (zaehl[f] || 0) + 1; });
    const lieb = Object.entries(zaehl).sort((a, b) => b[1] - a[1])[0];
    const kosten = (id) => [...(di.bezahlt || []), ...(mi.bezahlt || [])].filter((b) => b.karte === id).map((b) => Object.entries(b.wirkt).map(([k, v]) => T[k].t + ' ' + plus(v)).join(', ')).join('; ');
    const pr = (tg.plaene || []).map(planPruefen);
    const { felder } = profilDaten();
    const lehrer = [
      ['Rückspulen (Montag)', mo.rueckErst === 'ausloeser' ? 'zuerst den Auslöser getippt (Ben), dann die Ursache gefunden' : mo.rueckFehl === 0 ? 'gleich die Ursache gefunden (2:30)' : 'Ursache nach ' + ((mo.rueckFehl || 0) + 1) + ' Versuchen gefunden'],
      ['Sonntagnacht im zweiten Versuch', ({ eine: 'wieder bis 2:30 gezockt', scroll: 'noch gescrollt', schlaf: 'geschlafen' })[mo.nacht] || '–'],
      ['Ausraster im Spiel', aus.length + (mo.ausraster || 0) ? (aus.length + (mo.ausraster || 0)) + ' (' + ausJe.map(([n, k]) => n + ' ' + k).join(', ') + ')' : 'keiner'],
      ['„Erst tanken“ benutzt', ((mo.ersttanken || 0) + (di.ersttanken || 0) + (mi.ersttanken || 0)) + ' Mal'],
      ['Fake-Karten', fakeAlle.length ? fakeAlle.length + ' – am häufigsten: ' + kartenT(lieb[0]) + (kosten(lieb[0]) ? ' (Rechnung: ' + kosten(lieb[0]) + ')' : '') : 'keine'],
      ['Dienstagabend', ({ zocken21: 'bis 1 Uhr gezockt', scroll21: 'noch gescrollt', raus: 'Handy raus' })[di.abend] || '–'],
      ['Mittwoch ohne Anzeigen', (mi.treffer || 0) + ' von ' + (mi.signale || 0) + ' Signalen richtig gelesen, ' + (mi.checks || 0) + ' Tank-Checks'],
      ['Pläne', pr.filter((c) => c.fertig).length + ' gebaut, ' + pr.filter((c) => c.passt && c.klein).length + ' passen genau' + (tg.test ? ', im Test ' + tg.test.filter((x) => x.art === 'greift').length + '× gegriffen' : '')],
    ];
    const blatt = felder.filter((f) => f.zeigen && f.id !== 'woche').map((f) => [f.titel + ':', Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert]);
    const woche = felder.find((f) => f.id === 'woche');
    if (woche.zeigen) blatt.unshift(['Woche:', TANKS.map((t) => t.t + ' ' + (woche.wert[t.id] != null ? woche.wert[t.id] + '/6' : '–')).join(', ')]);
    const eintrag = { code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: RUNDEN.map((x) => [x.t, (r[x.id] || {}).sterne || 0, 3]), lehrer, blatt, fragen: FRAGEN_GRUPPE, belohnt: summe() >= 12 },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: summe(), skillVon: 12, entscheidungen: [], momente: [], notizen: [], skalen: [] };
    fertig(eintrag);
  }

  async function lauf() {
    for (;;) {
      const w = await uebersicht();
      if (['mo', 'di', 'mi', 'tag'].includes(w)) { await rundeSpielen(w); if (stand.fertig) eintragSichern(); continue; }
      if (w === 'check') { const neu = await abschliessen(); if (neu) return 'fertig'; continue; }
      if (w === 'blatt') { const cv = await blattMalen(); const { privatAnzahl } = profilDaten(); await blattZeigen(R, { cv, titel: 'Mein Tank-Profil', datei: 'Mein-Tank-Profil', qrText: qrText(), privatAnzahl, weiter: '← Zurück' }); continue; }
    }
  }
  return { lauf, profilDaten, blattMalen, eintragSichern, summe };
}
