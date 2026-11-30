// EULE-1 „Hai oder Eule“ – REAL TALK #06, Stunde 1 „Streit in Zeitlupe“. Auftrag 29.11.2026.
// Die Stunde: Wie streitest du – und wo kippt ein Streit? Über die Linie (beide gewinnen, wenn sie die Seiten tauschen).
// Fünf Tiere (Hai drückt durch, Schildkröte zieht sich zurück, Chamäleon gibt nach, Fuchs handelt, Eule sucht etwas für
// beide). Finn und Lina und das Plakat in Zeitlupe: Wo hätte man stoppen können? Je früher, desto billiger. Das Spiel:
//   1 Über die Linie – 30 Sekunden. Bring Malik auf deine Seite. Gibt es einen Weg, bei dem beide gewinnen?
//   2 Fünf Tiere – sieben Sätze im Quiz: Welches Tier spricht? Dann dein Tier-Mix (nur für dich).
//   3 Streit in Zeitlupe – das Plakat Bild für Bild. Tiere legen, Stopp-Karte setzen, Eulen-Satz wählen, neues Ende.
// Fakten: Thomas & Kilmann 1974 – das Modell der fünf Konflikt-Stile, auf dem die Tiere beruhen.
//         Glasl 1980 – Streit eskaliert in Stufen; früh können die Beteiligten ihn noch selbst lösen.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite, quiz } from './bausteine.js';

const CODE = 'EULE-1';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
export const TIERE = [['hai', '🦈', 'Hai', 'drückt durch'], ['kroete', '🐢', 'Schildkröte', 'zieht sich zurück'], ['chamae', '🦎', 'Chamäleon', 'gibt nach'], ['fuchs', '🦊', 'Fuchs', 'handelt: halbe-halbe'], ['eule', '🦉', 'Eule', 'sucht etwas für beide']];
export const LINIE = [
  { w: 'drohen', t: '„Komm rüber, sonst …!“', a: 'Malik verschränkt die Arme: „Sonst was? Ich bleib hier.“', sek: 6 },
  { w: 'ueberreden', t: '„Auf meiner Seite ist es viel schöner.“', a: 'Malik grinst: „Nee. Komm DU doch rüber.“', sek: 6 },
  { w: 'handeln', t: '„Ich geb dir meinen Snack, wenn du kommst.“', a: 'Malik: „Und dann hab ich verloren? Nee.“', sek: 6 },
  { w: 'fragen', t: '„Was willst du eigentlich?“', a: 'Malik: „Na, dass DU auf MEINER Seite stehst.“', sek: 4, tipp: true },
  { w: 'tauschen', t: '„Wir tauschen einfach die Seiten. Dann gewinnen wir beide.“', a: 'Malik: „… Moment. Stimmt!“ Ihr geht gleichzeitig los.', sek: 3, sieg: true },
];
const SAETZE_QUIZ = [
  { t: '„So wird es gemacht. Punkt.“', r: 'hai' },
  { t: '„Mir egal. Ich geh jetzt.“', r: 'kroete' },
  { t: '„Hauptsache, kein Streit. Machen wir es halt so wie du willst.“', r: 'chamae' },
  { t: '„Du die Hälfte, ich die Hälfte.“', r: 'fuchs' },
  { t: '„Was ist dir daran wichtig?“', r: 'eule' },
  { t: '„Wenn du nicht mitmachst, sag ich es allen.“', r: 'hai' },
  { t: '„Beides aufs Plakat? Deine Idee oben, meine unten?“', r: 'eule' },
];
export const PLAKAT = [
  { w: 'Woche 1', wer: 'Lina', t: '„Können wir nicht die Fotos groß machen?“', tier: 'eule', preis: 1 },
  { w: 'Woche 1', wer: 'Finn', t: '„Nee, so ist besser.“', tier: 'hai', preis: 1 },
  { w: 'Woche 2', wer: 'Lina', t: '„Können wir nicht noch Farbe …?“', tier: 'eule', preis: 2 },
  { w: 'Woche 2', wer: 'Finn', t: '„Nee. Vertrau mir.“', tier: 'hai', preis: 3 },
  { w: 'Woche 3', wer: 'Lina', t: '„Können wir nicht …?“', tier: 'eule', preis: 4 },
  { w: 'Woche 3', wer: 'Finn', t: '„Nee, so ist besser.“ – Lina: „Mach halt.“', tier: 'chamae', preis: 5 },
  { w: 'Abgabe', wer: 'Finn', t: '„Wo ist dein Teil?“', tier: 'hai', preis: 7 },
  { w: 'Abgabe', wer: 'Lina', t: 'lächelt: „Hab ich vergessen.“', tier: 'kroete', preis: 8 },
];
export const EULENSAETZE = [['wichtig', '„Was ist dir daran wichtig?“', 'finn'], ['beides', '„Beides aufs Plakat?“', 'beide'], ['teilen', '„Du machst das eine, ich das andere?“', 'beide'], ['sauer', '„Ich bin sauer. Kurz Pause.“', 'lina'], ['zuerst', '„Sag du zuerst.“', 'finn'], ['okay', '„Was wäre für dich okay?“', 'finn']];
// Im Film hängt der Satz davon ab, wer spricht: Lina will die Fotos groß, Finn die Überschrift.
const SATZ_IM_FILM = { teilen: { Lina: '„Du die Überschrift, ich die Bilder?“', Finn: '„Ich die Überschrift, du die Bilder?“' } };
const satzFuer = (w, wer) => (SATZ_IM_FILM[w] && SATZ_IM_FILM[w][wer]) || (EULENSAETZE.find((x) => x[0] === w) || [, ''])[1];
// Antwort der anderen Person auf den Eulen-Satz (Lina antwortet Finn, Finn antwortet Lina)
const ANTWORT = {
  Lina: { wichtig: '„Die Fotos. Die hab ich selbst gemacht.“', beides: '„Hm … wenn die Fotos groß sind – okay.“', teilen: '„Deal. Dann mach ich die Fotos richtig groß.“', sauer: '„… Okay. Fünf Minuten. Dann reden wir.“', zuerst: '„Ich will, dass meine Fotos drauf sind.“', okay: '„Wenn meine Fotos drauf sind, ist alles okay.“' },
  Finn: { wichtig: '„Dass man es von Weitem lesen kann. Darum die große Überschrift.“', beides: '„Hm … wenn die Überschrift groß bleibt – okay.“', teilen: '„Deal. Dann mach ich die Überschrift richtig groß.“', sauer: '„… Okay. Fünf Minuten. Dann reden wir.“', zuerst: '„Ich will eine große Überschrift. Die liest man von Weitem.“', okay: '„Wenn die Überschrift groß bleibt, ist alles okay.“' },
};
const NPC_STOPP = { Lea: 1, Malik: 3, Tom: 6, Ben: 1 };
const FRAGEN_GRUPPE = ['Was macht ihr öfter: durchdrücken oder nachgeben – und was kommt danach?', 'Warum hat Lina beim ersten Mal nicht gestoppt?', 'Muss man einen Streit gewinnen?'];
const tier = (id) => TIERE.find((t) => t[0] === id);

export function euleSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Über die Linie ----------
  async function linie() {
    R.hilfe('Du und Malik steht an einer Linie. Du gewinnst, wenn Malik in 30 Sekunden auf deiner Seite steht. Tipp, was du sagst. Du darfst mehrere Sätze probieren.');
    await R.einmal('linie', { emoji: '↔️', titel: 'Über die Linie', punkte: ['Du und Malik steht euch an einer Linie gegenüber.', 'Du gewinnst, wenn Malik in 30 Sekunden auf deiner Seite steht. Malik hat denselben Auftrag.', 'Tipp, was du sagst. Jeder Satz kostet Zeit. Du darfst mehrere probieren.', 'Nur mit Worten. Kein Anfassen.'] });
    const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 1 · Über die Linie</span><span class="qz-punkte eu-uhr">⏱ 30 s</span></div>' +
      '<div class="eu-feld"><div class="eu-seite du"><span class="eu-fig" data-f="du">🙂</span><small>deine Seite</small></div><div class="eu-strich"></div><div class="eu-seite malik"><span class="eu-fig" data-f="malik">😎</span><small>Maliks Seite</small></div></div>' +
      '<div class="kt-handy eu-chat"><div class="kt-blase"><b>Malik</b><p>„Komm rüber. Ich gewinne.“</p></div></div>' +
      '<div class="kr-raster eu-saetze">' + LINIE.map((l) => '<button type="button" class="kr-wahl" data-w="' + l.w + '"' + (l.sieg ? ' hidden' : '') + '><b>' + esc(l.t) + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp, was du zu Malik sagst. Ziel: Malik auf deiner Seite. 30 Sekunden.' });
    let rest = 30, sieg = false; const versucht = [];
    const uhr = el.querySelector('.eu-uhr');
    const iv = setInterval(() => { rest = Math.max(0, rest - 1); uhr.textContent = '⏱ ' + rest + ' s'; if (rest <= 5 && rest > 0) R.ton('klick'); }, 1000 * schnell());
    const chat = el.querySelector('.eu-chat');
    while (rest > 0 && !sieg) {
      const w = await Promise.race([R.warte(el, '.eu-saetze [data-w]').then((x) => x.w), new Promise((ok) => { const c = setInterval(() => { if (rest <= 0 || !el.isConnected) { clearInterval(c); ok(null); } }, 100); })]);
      if (!w) break;
      const l = LINIE.find((x) => x.w === w);
      versucht.push(w);
      el.querySelector('.eu-saetze [data-w="' + w + '"]').disabled = true;
      rest = Math.max(0, rest - l.sek); uhr.textContent = '⏱ ' + rest + ' s';
      chat.insertAdjacentHTML('beforeend', '<div class="kt-blase ich"><b>Du</b><p>' + esc(l.t) + '</p></div><div class="kt-blase"><b>Malik</b><p>' + esc(l.a.replace(/^Malik: /, '')) + '</p></div>'); chat.scrollTop = 9999;
      R.ton(l.sieg ? 'melodie2' : 'klack');
      if (l.sieg) { sieg = true; el.querySelector('.eu-feld').classList.add('getauscht'); }
      else if (l.tipp) { R.meldung('Spannend: Malik will genau dasselbe wie du. Dir fällt etwas Neues ein …'); const t = el.querySelector('.eu-saetze [data-w="tauschen"]'); if (t) { t.hidden = false; t.classList.add('neu'); } }   // die Lösung erst, wenn man gefragt hat
    }
    clearInterval(iv);
    el.querySelectorAll('.eu-saetze .kr-wahl').forEach((b) => { b.disabled = true; if (b.dataset.w === 'tauschen') { b.hidden = false; b.classList.add('richtig'); } });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (sieg ? 'gut' : '') + '">' + (sieg ? '✓ <b>Beide gewonnen!</b> Ihr tauscht die Seiten – jeder steht auf der Seite des anderen.' : '⏱ <b>Zeit um.</b> Es gab einen Weg, bei dem beide gewinnen: <b>die Seiten tauschen.</b>') + ' Die meisten denken: Einer gewinnt, einer verliert. <b>Oft stimmt das nicht.</b> Das ist der Trick der Eule.</div>';
    await weiter(el, 'Weiter ➜');
    return { sieg, versucht, rest };
  }

  // ---------- Teil 2: Fünf Tiere ----------
  async function tiere() {
    R.hilfe('Fünf Tiere, fünf Arten zu streiten. Im Quiz hörst du einen Satz – tipp das Tier, das ihn sagt.');
    const el = R.seite('<span class="kr-kicker">Teil 2 · Fünf Tiere</span><h2 class="kr-h2" data-vor>Jeder hat alle fünf in sich – nur verschieden viel.</h2>' +
      '<div class="eu-tiere">' + TIERE.map(([, sy, n, x]) => '<div><span>' + sy + '</span><b>' + n + '</b><small>' + x + '</small></div>').join('') + '</div>' +
      R.fakt('Die fünf Tiere beruhen auf einem Modell von Kenneth Thomas und Ralph Kilmann. Kein Stil ist immer falsch: Nachgeben ist klug, wenn dir die Sache egal ist. Durchdrücken, wenn es eilt und gefährlich ist. Für Streit unter Freunden passt die Eule am häufigsten.', 'Thomas & Kilmann, 1974, Thomas-Kilmann Conflict Mode Instrument') +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Zum Quiz ⚡</button></div>', { schmal: true, aufgabe: 'Schau dir die fünf Tiere an. Dann tipp „Zum Quiz“.' });
    await R.warte(el, '[data-w="ok"]');
    const fragen = SAETZE_QUIZ.map((q, i) => { const andere = TIERE.filter((t) => t[0] !== q.r).map((t) => t[0]); const drei = [andere[i % 4], andere[(i + 1) % 4], andere[(i + 2) % 4]]; const opts = [q.r, ...drei].sort((a, b) => TIERE.findIndex((t) => t[0] === a) - TIERE.findIndex((t) => t[0] === b)); return { t: q.t, sy: '💬', antworten: opts.map((o) => tier(o)[1] + ' ' + tier(o)[2]), richtig: opts.indexOf(q.r), fakt: tier(q.r)[2] + ': ' + tier(q.r)[3] + '.' }; });
    const q = await quiz(R, { kicker: 'Teil 2 · Welches Tier spricht?', titel: 'Welches Tier spricht?', intro: 'Sieben Sätze. Tipp das Tier, das so redet.', fragen, zeit: 12 });
    // Tier-Mix, nur für mich
    const mix = stand.mix = stand.mix || {};
    const el2 = R.seite('<span class="kr-kicker">Teil 2 · Mein Tier-Mix · nur für dich</span><h2 class="kr-h2">Wie viel davon steckt in dir?</h2><p class="kr-lead">Schieb jeden Regler. 🔒 Das sieht niemand – es kommt nicht aufs Blatt.</p>' +
      '<div class="eu-mix">' + TIERE.map(([id, sy, n]) => '<label><span>' + sy + ' ' + n + '</span><input type="range" min="0" max="4" step="1" value="' + (mix[id] ?? 2) + '" data-t="' + id + '"><em>' + ['gar nicht', 'wenig', 'mittel', 'viel', 'sehr viel'][mix[id] ?? 2] + '</em></label>').join('') + '</div>' +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Schieb jeden Regler: Wie viel steckt von dem Tier in dir? Nur für dich. Dann „Weiter“.' });
    el2.querySelectorAll('input[data-t]').forEach((r) => { mix[r.dataset.t] = +r.value; r.addEventListener('input', () => { mix[r.dataset.t] = +r.value; r.nextElementSibling.textContent = ['gar nicht', 'wenig', 'mittel', 'viel', 'sehr viel'][+r.value]; }); });
    await R.warte(el2, '[data-w="ok"]');
    sichern();
    return { richtig: q.richtig, von: q.von, punkte: q.punkte };
  }

  // ---------- Teil 3: Streit in Zeitlupe ----------
  function film(markiert, stopp, extra = '') {
    return '<div class="eu-film">' + PLAKAT.map((p, i) => '<button type="button" class="eu-bild' + (stopp === i ? ' stopp' : '') + '" data-i="' + i + '"><small>' + esc(p.w) + ' · ' + esc(p.wer) + '</small><p>' + esc(p.t) + '</p>' + (markiert[i] ? '<span class="eu-tier">' + tier(markiert[i])[1] + '</span>' : '') + (stopp === i ? '<span class="eu-stopp">STOPP</span>' : '') + '<i class="eu-preis" style="width:' + (p.preis / 8 * 100) + '%"></i></button>').join('') + '</div>' + extra;
  }
  async function zeitlupe() {
    R.hilfe('Die Plakat-Geschichte in acht Bildern. Erst legst du zwei Tiere, dann deine Stopp-Karte, dann einen Eulen-Satz.');
    await R.einmal('zeitlupe', { emoji: '⏸', titel: 'Streit in Zeitlupe', punkte: ['Finn und Lina machen drei Wochen lang zusammen ein Plakat. Acht Bilder.', 'Schritt 1: Welches Tier spricht? Du legst zwei Tiere.', 'Schritt 2: Setz deine Stopp-Karte dorthin, wo du den Streit gestoppt hättest.', 'Der rote Balken zeigt, wie viel Wut sich schon gesammelt hat: Je früher, desto billiger.'] });
    const markiert = {};
    // Schritt 1: zwei Tiere legen
    for (const [i, frage] of [[1, 'Finn sagt in Woche 1: „Nee, so ist besser.“ Welches Tier ist das?'], [5, 'Lina sagt in Woche 3: „Mach halt.“ Welches Tier ist das?']]) {
      const el = R.seite('<span class="kr-kicker">Teil 3 · Streit in Zeitlupe · Tiere legen</span>' + film(markiert, null) + '<h3 class="kt-frage">' + esc(frage) + '</h3>' +
        '<div class="kr-raster eu-wahl">' + TIERE.map(([id, sy, n]) => '<button type="button" class="kr-wahl" data-w="' + id + '"><span class="sy">' + sy + '</span><b>' + n + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: frage.replace(' Welches Tier ist das?', '') + ' – tipp das passende Tier.' });
      el.querySelector('.eu-bild[data-i="' + i + '"]').classList.add('fokus');
      const w = (await R.warte(el, '.eu-wahl [data-w]')).w, soll = PLAKAT[i].tier;
      el.querySelectorAll('.eu-wahl .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === soll ? 'richtig' : b.dataset.w === w ? 'falsch' : 'aus'); });
      markiert[i] = soll;
      el.querySelector('.eu-film').outerHTML = film(markiert, null);
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (w === soll ? 'gut' : '') + '">' + (w === soll ? '✓ ' : '') + (i === 1 ? '🦈 <b>Hai:</b> Finn drückt seine Idee durch.' : '🦎 <b>Chamäleon:</b> Lina gibt nach – und sammelt dabei Wut.') + '</div>';
      R.ton(w === soll ? 'pling' : 'klack');
      await weiter(el, 'Weiter ➜');
      stand.tierOk = (stand.tierOk || 0) + (w === soll ? 1 : 0);
    }
    const el0 = R.seite('<span class="kr-kicker">Teil 3 · Welches Tier fehlt?</span>' + film(markiert, null) + '<h3 class="kt-frage">Welches Tier fehlt in der ganzen Geschichte?</h3>' +
      '<div class="kr-raster eu-fehlt">' + TIERE.map(([id, sy, n]) => '<button type="button" class="kr-wahl" data-w="' + id + '"><span class="sy">' + sy + '</span><b>' + n + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Welches Tier fehlt? Tipp es an.' });
    const fehlt = (await R.warte(el0, '.eu-fehlt [data-w]')).w;
    el0.querySelectorAll('.eu-fehlt .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'eule' ? 'richtig' : b.dataset.w === fehlt ? 'falsch' : 'aus'); });
    el0.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (fehlt === 'eule' ? 'gut' : '') + '">' + (fehlt === 'eule' ? '✓ ' : '') + '<b>Die Eule fehlt.</b> Lina fragt zwar dreimal – aber niemand fragt: „Was ist dir daran wichtig?“ Am Ende sind beide wütend. Finn laut, Lina leise – seit drei Wochen.</div>';
    R.ton(fehlt === 'eule' ? 'pling' : 'klack');
    await weiter(el0, 'Stopp-Karte setzen ✋');
    // Schritt 2: Stopp-Karte
    const el = R.seite('<span class="kr-kicker">Teil 3 · Deine Stopp-Karte</span>' + film(markiert, null) + '<p class="kr-lead">Tipp das Bild, bei dem <b>du</b> den Streit gestoppt hättest. Der rote Balken zeigt: Wie viel Wut hat sich schon gesammelt?</p><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp das Bild, bei dem du den Streit gestoppt hättest.' });
    const stopp = +(await R.warte(el, '.eu-bild')).knopf.dataset.i;
    return await stoppUndEule(markiert, stopp);
  }
  async function stoppUndEule(markiert, stoppRoh) {
    const stopp = Number.isFinite(stoppRoh) && stoppRoh >= 0 && stoppRoh < 8 ? stoppRoh : 0;
    const p = PLAKAT[stopp];
    const npc = Object.entries(NPC_STOPP).map(([n, i]) => '<span class="eu-npcstopp" style="left:' + ((i + 0.5) / 8 * 100) + '%">' + n + '</span>').join('');
    const el = R.seite('<span class="kr-kicker">Teil 3 · Dein Stopp: ' + esc(p.w) + '</span>' + film(markiert, stopp, '<div class="eu-npcreihe">' + npc + '</div>') +
      '<div class="kr-hinweis">Hier liegen auch die Stopp-Karten von Lea, Malik, Tom und Ben. <b>' + (stopp <= 2 ? 'Früh gestoppt – billig. Noch ist kaum Wut da.' : stopp <= 5 ? 'Mittendrin – es hat sich schon Wut gesammelt.' : 'Spät – jetzt ist der Streit teuer. Beide sind wütend.') + '</b></div>' +
      '<h3 class="kt-frage">Was hätte ' + esc(p.wer) + ' hier sagen können? Wähl einen Eulen-Satz.</h3><div class="kr-raster eu-eule">' + EULENSAETZE.map(([w]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(satzFuer(w, p.wer)) + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wähl einen Eulen-Satz: Was hätte ' + p.wer + ' an dieser Stelle sagen können?' });
    R.ton('klack');
    const w = (await R.warte(el, '.eu-eule [data-w]')).w;
    const e = EULENSAETZE.find((x) => x[0] === w);
    const passt = e[2] === 'beide' || e[2] === p.wer.toLowerCase();
    el.querySelectorAll('.eu-eule .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
    const ende = stopp <= 5
      ? [[p.wer, satzFuer(w, p.wer)], [p.wer === 'Finn' ? 'Lina' : 'Finn', ANTWORT[p.wer === 'Finn' ? 'Lina' : 'Finn'][w] || '„Okay … was wäre dir wichtig?“'], ['', 'Sie teilen auf: Finn die Überschrift, Lina die Bilder.'], ['Abgabe', 'Das Plakat ist fertig. Keiner tobt.']]
      : [[p.wer, satzFuer(w, p.wer)], ['', 'Das hilft noch ein bisschen. Aber drei Wochen Wut gehen nicht mit einem Satz weg.'], ['Abgabe', 'Linas Teil fehlt trotzdem. Beide reden danach.']];
    el.querySelector('.tk-rueck').innerHTML = (passt ? '' : '<div class="kr-hinweis">Der Satz passt besser zu ' + (e[2] === 'finn' ? 'Finn' : 'Lina') + ' – aber jeder Eulen-Satz hilft.</div>') + '<div class="eu-neu"><b>🎬 Neues Ende</b>' + ende.map(([k, t]) => '<p>' + (k ? '<small>' + esc(k) + '</small> ' : '') + esc(t) + '</p>').join('') + '</div>' +
      R.fakt('Der Konfliktforscher Friedrich Glasl beschreibt neun Stufen, wie ein Streit eskaliert. Auf den ersten Stufen können die Beteiligten ihn noch selbst lösen. Weiter oben braucht es meistens Hilfe von außen.', 'Glasl, 1980, Konfliktmanagement');
    R.ton(stopp <= 5 ? 'melodie2' : 'klick');
    await weiter(el, 'Weiter ➜');
    return { stopp, eule: w, passt, tierOk: stand.tierOk || 0, eulefehlt: true };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const l = (T().linie || {}).erg, t = (T().tiere || {}).erg, z = (T().zeitlupe || {}).erg;
    return [
      { t: '↔️ Beide gewonnen', ja: !!l && l.sieg, x: l ? (l.sieg ? 'Seiten getauscht, ' + l.rest + ' s übrig' : 'Zeit um') : '' },
      { t: '🦉 Tiere erkannt', ja: !!t && t.richtig >= 5 && !!z && z.tierOk >= 1, x: t ? t.richtig + ' von ' + t.von + ' im Quiz' : '' },
      { t: '⏸ Früh gestoppt', ja: !!z && z.stopp <= 2, x: z ? 'Stopp bei Bild ' + (z.stopp + 1) + ' von 8' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Hai oder Eule', titel: 'Zum Schluss', a, fragen: [
      { id: 'frueh', titel: 'Wie früh stoppst du einen Streit?', art: 'chips', optionen: [{ w: 'spaet', t: 'eher spät' }, { w: 'mittel', t: 'mal so, mal so' }, { w: 'frueh', t: 'eher früh' }], privat: true },
      { id: 'gewinnen', titel: 'Muss man einen Streit gewinnen?', art: 'chips', optionen: [{ w: 'ja', t: 'ja' }, { w: 'nein', t: 'nein' }, { w: 'kommt', t: 'kommt darauf an' }] },
      { id: 'satz', titel: 'Mein Eulen-Satz für den nächsten Streit:', art: 'chips', optionen: EULENSAETZE.map(([w, t]) => ({ w, t })) },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Hai oder Eule', datei: 'Hai-oder-Eule', qrText: qrText(), text: 'Fünf Tiere, ein Streit in Zeitlupe – und dein Eulen-Satz.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'frueh', titel: 'Ich stoppe einen Streit', wert: ok(a.frueh) ? ({ spaet: 'eher spät', mittel: 'mal so, mal so', frueh: 'eher früh' })[a.frueh] : '' },
      { id: 'gewinnen', titel: 'Muss man einen Streit gewinnen?', wert: ok(a.gewinnen) ? ({ ja: 'ja', nein: 'nein', kommt: 'kommt darauf an' })[a.gewinnen] : '' },
      { id: 'satz', titel: 'Mein Eulen-Satz', wert: ok(a.satz) ? (EULENSAETZE.find((x) => x[0] === a.satz) || [, a.satz])[1] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Hai oder Eule', unter: 'REAL TALK #06 · Stunde 1 · Streit in Zeitlupe', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#8fd16a', a2: '#ffd166' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('FÜNF ARTEN ZU STREITEN', L0, y); y += 20;
    const w5 = (B - 48) / 5;
    TIERE.forEach(([id, sy, n, x], i) => { const xx = L0 + i * (w5 + 12); c.fillStyle = id === 'eule' ? '#fff3d6' : '#f1f3f8'; rund(c, xx, y, w5, 190, 20); c.fill(); if (id === 'eule') { c.strokeStyle = '#e0a800'; c.lineWidth = 4; rund(c, xx, y, w5, 190, 20); c.stroke(); } c.font = '52px system-ui'; c.fillText(sy, xx + 16, y + 66); schrift(c, 22, 1000, '#1d2233'); c.fillText(n, xx + 16, y + 108); schrift(c, 17, 700, '#4a5068'); umbruch(c, x, xx + 16, y + 136, w5 - 28, 22, 2); });
    y += 240;
    // Zeitlupe: Preis-Balken
    schrift(c, 18, 900, '#8a90a2'); c.fillText('JE FRÜHER, DESTO BILLIGER', L0, y); y += 18;
    const z = (T().zeitlupe || {}).erg;
    PLAKAT.forEach((p, i) => { const bw = (B - 7 * 10) / 8, xx = L0 + i * (bw + 10), h = 30 + p.preis * 16; c.fillStyle = z && z.stopp === i ? '#1d2233' : '#f0b7a8'; rund(c, xx, y + 170 - h, bw, h, 8); c.fill(); schrift(c, 15, 800, '#4a5068'); c.fillText(p.w.replace('Woche ', 'W'), xx + 4, y + 196); });
    if (z) { const bw = (B - 70) / 8; schrift(c, 18, 900, '#1d2233'); c.fillText('✋ mein Stopp', L0 + z.stopp * (bw + 10), y + 224); }
    y += 270;
    const { liste } = felder();
    const satz = liste.find((f) => f.id === 'satz' && f.zeigen);
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 170, 24); c.fill();
    schrift(c, 21, 900, '#ffd166'); c.fillText('🦉 MEIN EULEN-SATZ', L0 + 28, y + 50);
    schrift(c, 44, 1000, '#ffffff'); umbruch(c, satz ? satz.wert : '„Was ist dir daran wichtig?“', L0 + 28, y + 116, B - 56, 50, 2);
    y += 220;
    liste.filter((f) => f.zeigen && f.id !== 'satz').forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    if (y < BLATT_H - 200) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Beim nächsten kleinen Streit frage ich einmal: „Was ist dir daran wichtig?“ – bevor es teuer wird.', L0, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #06 · Hai, Schildkröte, Chamäleon, Fuchs, Eule · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['HAI ODER EULE' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Hai drückt durch · Schildkröte zieht sich zurück · Chamäleon gibt nach · Fuchs handelt · Eule sucht etwas für beide.', 'Je früher, desto billiger.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const l = (T().linie || {}).erg, t = (T().tiere || {}).erg, z = (T().zeitlupe || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Über die Linie', l ? (l.sieg ? 'Seiten getauscht' : 'nicht gelöst') + ' · probiert: ' + l.versucht.join(', ') : '–'],
      ['Tier-Quiz', t ? t.richtig + ' von ' + t.von + ' · ' + t.punkte + ' Punkte' : '–'],
      ['Plakat: Tiere gelegt', z ? z.tierOk + ' von 2 richtig' : '–'],
      ['Stopp-Karte', z ? 'Bild ' + (z.stopp + 1) + ' von 8 (' + PLAKAT[z.stopp].w + ', ' + PLAKAT[z.stopp].wer + ')' : '–'],
      ['Eulen-Satz im Spiel', z ? (EULENSAETZE.find((x) => x[0] === z.eule) || [, '–'])[1] : '–'],
      ['Streit gewinnen?', ((liste.find((x) => x.id === 'gewinnen') || {}).zeigen && liste.find((x) => x.id === 'gewinnen').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🦉', kicker: 'REAL TALK #06 · Stunde 1 · Wo kippt ein Streit?', titel: 'Hai oder Eule', text: 'Kann bei einem Streit jeder gewinnen? Du probierst es an der Linie, erkennst fünf Tiere und schaust dir einen Streit in Zeitlupe an: Wo wäre der billigste Stopp?',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🦉 Eulen-Hoodie verdient' : 'alle drei = Eulen-Hoodie'); } },
      teile: [
        { id: 'linie', t: 'Über die Linie', sy: '↔️', x: '30 Sekunden: Bring Malik auf deine Seite.', lauf: linie, marke: (e) => (e.sieg ? '✓' : '⏱') },
        { id: 'tiere', t: 'Fünf Tiere', sy: '🦈', x: 'Welches Tier spricht? Quiz und dein Tier-Mix.', lauf: tiere, marke: (e) => e.richtig + '/' + e.von },
        { id: 'zeitlupe', t: 'Streit in Zeitlupe', sy: '⏸', x: 'Finn, Lina und das Plakat. Wo stoppst du?', lauf: zeitlupe, marke: (e) => 'Bild ' + (e.stopp + 1) },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
