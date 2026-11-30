// FAKE-3 „Die Schlagzeile“ – REAL TALK #07, Stunde 3 „Echt oder fake?“. Auftrag 29.11.2026.
// Die Stunde: Woran merkst du, dass etwas nicht stimmt? Tom und das Bild vom Lehrer (eine zweite Quelle: der Lehrer ist
// auf Klassenfahrt). Fakes wollen ein Gefühl, KI kann fälschen, zwei Fragen: Wer sagt das? Wer berichtet noch darüber?
// Der Zwei-Minuten-Check. Der Schlagzeilen-Check mit Daumen und Fingern (wie sicher?). Die Fake-Fabrik. Das Spiel:
//   1 Das Bild im Klassenchat – drei Sekunden: teilen oder bremsen? Dann drei Spuren prüfen und ein Urteil fällen.
//   2 Der Schlagzeilen-Check – acht Schlagzeilen: Warnzeichen ja oder nein, und wie sicher bist du (1 bis 3 Finger)?
//   3 Die Fake-Fabrik – bau selbst eine Fake-Schlagzeile mit Warnzeichen. Merkst du, wie schnell das geht?
// Fakten: Vosoughi, Roy & Aral 2018 (Science) – falsche Nachrichten verbreiten sich schneller und weiter als wahre.
//         Pennycook et al. 2021 (Nature) – wer kurz an „Stimmt das?“ denkt, teilt danach weniger Falsches.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'FAKE-3';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
export const SPUREN = [
  { id: 'wer', sy: '👤', t: 'Wer hat es zuerst gepostet?', x: 'Ein Konto „news_echt_24“. Gestern erstellt. 0 Freunde, 3 Beiträge – alle mit „SKANDAL“.', zeigt: 'fake' },
  { id: 'woanders', sy: '🏫', t: 'Steht es woanders?', x: 'Auf der Seite der Schule: „Die 7b ist mit Herrn Laurent bis Freitag auf Klassenfahrt in den Ardennen.“ Das Bild soll von heute sein – aus dem Klassenzimmer.', zeigt: 'fake' },
  { id: 'bild', sy: '🔍', t: 'Das Bild genau ansehen', x: 'Die Uhr an der Wand hat keine Zeiger. Eine Hand hat sechs Finger. So etwas passiert oft bei Bildern, die eine KI gemacht hat.', zeigt: 'fake' },
];
export const SCHLAGZEILEN = [
  ['SCHOCK!!! Schule ab Montag VERBOTEN – teilt das, bevor es gelöscht wird!!!', true, 'Großbuchstaben, !!!, „teilt das, bevor es gelöscht wird“ – und keine Quelle.'],
  ['Die Stadt sperrt die Brücke ab Montag für zwei Wochen. Quelle: Stadtverwaltung.', false, 'Ruhiger Ton und eine Quelle, die man prüfen kann.'],
  ['Ein Arzt verrät: Dieses Getränk macht dich in drei Tagen schlau.', true, 'Ein Wunder in drei Tagen – und „ein Arzt“ ohne Namen. Zu schön, um wahr zu sein.'],
  ['Eine Uni hat 2000 Jugendliche befragt: Wer länger schläft, lernt leichter. Die Studie ist verlinkt.', false, 'Man kann die Studie selbst nachlesen.'],
  ['Nur heute: Gratis-Handy für die ersten 100, die diesen Link teilen.', true, '„Nur heute“, gratis und „teilen“ – so locken Betrüger.'],
  ['Der Wetterdienst warnt vor Gewitter am Abend.', false, 'Eine bekannte Stelle, ein ruhiger Satz.'],
  ['Mein Cousin kennt einen bei der Polizei: Ab morgen Schulbus nur noch mit Ausweis!!!', true, '„Einer kennt einen“ ist keine Quelle. Dazu !!!.'],
  ['Ab nächster Woche gibt es in der Kantine täglich ein vegetarisches Essen, sagt die Schulleitung.', false, 'Die Schulleitung kann man fragen.'],
];
export const BAUTEILE = [['gross', 'GROSSBUCHSTABEN und !!!', true], ['teilen', '„Teilt das, bevor es gelöscht wird!“', true], ['insider', '„Ein Insider verrät …“', true], ['angst', 'etwas, das Angst macht', true], ['quelle', '„Quelle: Seite der Gemeinde“', false]];
const THEMEN = [['kantine', 'Kantine', 'In der Kantine gibt es ab Montag nur noch Spinat'], ['bus', 'Bus', 'Der Schulbus fährt ab morgen nicht mehr'], ['wetter', 'Wetter', 'Morgen kommt ein Sturm über das Dorf']];
const NPC = ['Lea', 'Malik', 'Tom', 'Ben'];
const FRAGEN_GRUPPE = ['Was habt ihr zuletzt gesehen, das zu krass war, um wahr zu sein?', 'Welches Gefühl bringt euch am schnellsten zum Teilen?', 'Bei welcher Schlagzeile wart ihr sicher – und lagt falsch?'];

export function fakeSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Das Bild im Klassenchat ----------
  async function bild() {
    R.hilfe('Ein Bild kommt im Klassenchat an. Du hast drei Sekunden: teilen oder bremsen? Dann prüfst du drei Spuren.');
    await R.einmal('daumen', { emoji: '👍', titel: 'Der Daumen ist schneller als der Kopf', punkte: ['Gleich kommt ein Bild im Klassenchat an. Alle lachen schon.', 'Du hast drei Sekunden: teilen – oder bremsen?', 'Wer nichts tippt, … schaut einfach weiter.'] });
    const el = R.seite('<span class="kr-kicker">Teil 1 · Das Bild im Klassenchat</span><div class="kt-handy fk-chat"><div class="kt-blase"><b>Malik</b><p>📷 [Bild: Herr Laurent schläft am Pult, Mund offen]</p></div><div class="kt-blase"><b>Malik</b><p>HAHAHA Laurent pennt in der 7b 😂😂 TEILT DAS bevor er es löschen lässt!!!</p></div><div class="kt-blase"><b>Ben</b><p>😂😂😂</p></div></div>' +
      '<div class="an-timer"><i></i><b>3</b></div><div class="kr-raster fk-daumen"><button type="button" class="kr-wahl" data-w="teilen"><span class="sy">↪️</span><b>Teilen</b></button><button type="button" class="kr-wahl" data-w="bremsen"><span class="sy">✋</span><b>Bremsen</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Drei Sekunden! Teilen oder bremsen?' });
    const bar = el.querySelector('.an-timer i'), zahl = el.querySelector('.an-timer b'), dauer = 3000 * schnell();
    bar.style.transition = 'width ' + (dauer / 1000) + 's linear'; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '0%'; }));
    let s = 3; const iv = setInterval(() => { s--; if (s > 0) { zahl.textContent = s; R.ton('klick'); } }, dauer / 3);
    const d = await Promise.race([R.warte(el, '.fk-daumen [data-w]').then((x) => x.w), R.pause(dauer).then(() => null)]);
    clearInterval(iv); zahl.textContent = d ? '✓' : '0';
    el.querySelectorAll('.fk-daumen .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === d); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (d === 'bremsen' ? 'gut' : d === 'teilen' ? 'schlecht' : '') + '">' + (d === 'bremsen' ? '✓ Gebremst. Jetzt prüfst du.' : d === 'teilen' ? 'Geteilt – in drei Sekunden. So geht es den meisten: Ein Bild, das lustig oder wütend macht, ist schneller als der Kopf.' : 'Nichts getippt. Immerhin nicht geteilt.') + ' Tom hat es anders gemacht: Er hat <b>drei Spuren</b> geprüft.</div>' +
      R.fakt('Forschende haben über 100.000 Meldungen auf einer Kurznachrichten-Plattform untersucht. Falsche Nachrichten verbreiteten sich schneller und weiter als wahre – vor allem, weil sie überraschen und starke Gefühle machen.', 'Vosoughi, Roy & Aral, 2018, Science');
    R.ton(d === 'bremsen' ? 'pling' : 'klack');
    await weiter(el, 'Spuren prüfen 🔎');
    await R.einmal('spuren', { emoji: '🔎', titel: 'Drei Spuren, ein Urteil', punkte: ['Tipp jede Spur an, um sie zu prüfen.', 'Wenn du alle drei kennst, fällst du dein Urteil: echt, fake oder unklar.'] });
    const geprueft = new Set();
    const el2 = R.seite('<span class="kr-kicker">Teil 1 · Drei Spuren</span><div class="fk-akte"><div class="fk-foto">📷<small>Herr Laurent schläft am Pult – angeblich heute, 7b</small></div></div>' +
      '<div class="fk-spuren">' + SPUREN.map((p) => '<button type="button" class="fk-spur" data-s="' + p.id + '"><span>' + p.sy + '</span><b>' + esc(p.t) + '</b><p hidden>' + esc(p.x) + '</p></button>').join('') + '</div>' +
      '<div class="fk-urteil" hidden><h3 class="kt-frage">Dein Urteil:</h3><div class="kr-raster fk-u"><button type="button" class="kr-wahl" data-w="echt"><span class="sy">✅</span><b>echt</b></button><button type="button" class="kr-wahl" data-w="fake"><span class="sy">🚫</span><b>fake</b></button><button type="button" class="kr-wahl" data-w="unklar"><span class="sy">❓</span><b>unklar</b></button></div></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp alle drei Spuren an. Dann fällst du dein Urteil.' });
    el2.querySelector('.fk-spuren').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b || geprueft.has(b.dataset.s)) return; geprueft.add(b.dataset.s); b.classList.add('offen'); b.querySelector('p').hidden = false; R.ton('pling'); if (geprueft.size === 3) { el2.querySelector('.fk-urteil').hidden = false; R.aufgabe('Alle Spuren geprüft. Fäll dein Urteil: echt, fake oder unklar?'); el2.querySelector('.fk-urteil').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
    const u = (await R.warte(el2, '.fk-u [data-w]')).w;
    el2.querySelectorAll('.fk-u .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'fake' ? 'richtig' : b.dataset.w === u ? (u === 'unklar' ? 'auch' : 'falsch') : 'aus'); });
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (u === 'fake' ? 'gut' : '') + '">' + (u === 'fake' ? '✓ <b>Fake.</b> ' : u === 'unklar' ? 'Unklar ist besser als teilen. Hier zeigen aber alle drei Spuren: <b>fake.</b> ' : '✗ Alle drei Spuren zeigen: <b>fake.</b> ') + 'Am stärksten ist die <b>zweite Quelle</b>: Herr Laurent ist gar nicht da. Am Bild allein sieht man es nicht immer – KI-Bilder werden immer besser.</div>';
    R.ton(u === 'fake' ? 'melodie2' : 'klack');
    await weiter(el2, 'Weiter ➜');
    return { daumen: d, urteil: u };
  }

  // ---------- Teil 2: Der Schlagzeilen-Check ----------
  async function check() {
    R.hilfe('Acht Schlagzeilen. Tipp: Warnzeichen ja oder nein? Dann: Wie sicher bist du – 1, 2 oder 3 Finger? Wer sehr sicher ist und falsch liegt, verliert mehr.');
    await R.einmal('check', { emoji: '📰', titel: 'Der Schlagzeilen-Check', punkte: ['Acht Schlagzeilen. Hat sie Warnzeichen – oder nicht?', 'Warnzeichen: GROSSBUCHSTABEN und !!! · macht wütend oder Angst · keine echte Quelle · „sofort teilen“ · Zeitdruck · zu krass.', 'Dann zeigst du, wie sicher du bist: 1, 2 oder 3 Finger.', 'Richtig: + so viele Punkte wie Finger. Falsch: − so viele Punkte. Sicher sein lohnt sich nur, wenn du wirklich sicher bist.'] });
    let punkte = 0, richtig = 0, sicherFalsch = 0;
    for (let i = 0; i < SCHLAGZEILEN.length; i++) {
      const [t, warn, grund] = SCHLAGZEILEN[i];
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Schlagzeilen-Check · ' + (i + 1) + ' von ' + SCHLAGZEILEN.length + '</span><span class="qz-punkte">' + punkte + ' Punkte</span></div><div class="fk-zeile"><p>' + esc(t) + '</p></div>' +
        '<div class="kr-raster fk-wz"><button type="button" class="kr-wahl" data-w="ja"><span class="sy">👎</span><b>Warnzeichen</b></button><button type="button" class="kr-wahl" data-w="nein"><span class="sy">👍</span><b>keine Warnzeichen</b></button></div>' +
        '<div class="fk-sicher" hidden><h3 class="kt-frage">Wie sicher bist du?</h3><div class="kr-raster fk-finger">' + [1, 2, 3].map((n) => '<button type="button" class="kr-wahl" data-w="' + n + '"><b>' + n + ' ' + (n === 1 ? 'Finger · weiß nicht genau' : n === 2 ? 'Finger · ziemlich sicher' : 'Finger · ganz sicher') + '</b></button>').join('') + '</div></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Hat die Schlagzeile Warnzeichen? Tipp deine Antwort. Dann: Wie sicher bist du?' });
      const w = (await R.warte(el, '.fk-wz [data-w]')).w;
      el.querySelectorAll('.fk-wz .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      el.querySelector('.fk-sicher').hidden = false; R.aufgabe('Wie sicher bist du? Tipp 1, 2 oder 3 Finger.');
      const f = +(await R.warte(el, '.fk-finger [data-w]')).w;
      el.querySelectorAll('.fk-finger .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', +b.dataset.w === f); });
      const ok = (w === 'ja') === warn;
      if (ok) { richtig++; punkte += f; } else { punkte -= f; if (f === 3) sicherFalsch++; }
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ +' + f : '✗ −' + f) + ' · <b>' + (warn ? 'Warnzeichen.' : 'Keine Warnzeichen.') + '</b> ' + (grund || (warn ? 'Zu krass, keine echte Quelle.' : 'Es gibt eine Quelle, die man prüfen kann.')) + '</div>';
      el.querySelector('.qz-punkte').textContent = punkte + ' Punkte';
      R.ton(ok ? 'pling' : 'falsch');
      await weiter(el, i < SCHLAGZEILEN.length - 1 ? 'Nächste Schlagzeile ➜' : 'Ergebnis ➜');
    }
    const el = R.seite('<span class="kr-kicker">Teil 2 · Ergebnis</span><div class="fk-ergebnis"><b>' + richtig + ' von ' + SCHLAGZEILEN.length + '</b><small>richtig · ' + punkte + ' Punkte</small></div>' +
      '<p class="kr-lead">' + (sicherFalsch ? 'Du warst ' + sicherFalsch + '× ganz sicher – und lagst falsch. Das passiert allen. <b>Genau darum prüft man.</b>' : 'Du warst nie ganz sicher und falsch. Stark.') + '</p>' +
      R.fakt('In einem großen Versuch sollten Leute vor dem Teilen nur kurz bewerten, ob eine einzelne Meldung stimmt. Danach teilten sie deutlich weniger falsche Meldungen. Eine Sekunde „Stimmt das?“ hilft.', 'Pennycook et al., 2021, Nature') +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Lies dein Ergebnis. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { richtig, punkte, sicherFalsch };
  }

  // ---------- Teil 3: Die Fake-Fabrik ----------
  async function fabrik() {
    R.hilfe('Du baust selbst eine Fake-Schlagzeile: Wähl ein Thema und mindestens zwei Warnzeichen. Dann schaut die Gruppe, ob sie sie erkennt.');
    await R.einmal('fabrik', { emoji: '🏭', titel: 'Die Fake-Fabrik', punkte: ['Du baust selbst eine Fake-Schlagzeile – über die Kantine, den Bus oder das Wetter.', 'Tipp ein Thema und mindestens zwei Warnzeichen an.', 'Keine echten Personen, keine echten Namen.', 'Die Uhr läuft mit: Wie lange brauchst du?'] });
    const t0 = performance.now();
    const gew = { thema: null, teile: new Set() };
    const el = R.seite('<span class="kr-kicker">Teil 3 · Die Fake-Fabrik</span><h3 class="kt-frage">1 · Thema</h3><div class="kr-chips fk-thema">' + THEMEN.map(([w, t]) => '<button type="button" class="kr-chip" data-t="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<h3 class="kt-frage">2 · Warnzeichen (mindestens zwei)</h3><div class="kr-chips fk-teile">' + BAUTEILE.map(([w, t]) => '<button type="button" class="kr-chip" data-b="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="fk-vorschau"><small>Deine Schlagzeile</small><p>…</p></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="fertig" disabled>Veröffentlichen (nur im Spiel) ➜</button></div>', { schmal: true, aufgabe: 'Tipp ein Thema und mindestens zwei Warnzeichen. Dann tipp „Veröffentlichen“.' });
    const text = () => { const th = THEMEN.find((x) => x[0] === gew.thema); if (!th) return '…'; let s = th[2]; if (gew.teile.has('insider')) s = 'Ein Insider verrät: ' + s; if (gew.teile.has('angst')) s += ' – und keiner warnt euch'; if (gew.teile.has('gross')) s = s.toUpperCase() + '!!!'; else s += '.'; if (gew.teile.has('teilen')) s += ' Teilt das, bevor es gelöscht wird!'; if (gew.teile.has('quelle')) s += ' Quelle: Seite der Gemeinde.'; return s; };
    const zeig = () => { el.querySelector('.fk-vorschau p').textContent = text(); const warn = [...gew.teile].filter((b) => BAUTEILE.find((x) => x[0] === b)[2]).length; el.querySelector('[data-w="fertig"]').disabled = !(gew.thema && warn >= 2); };
    el.addEventListener('click', (e) => { const t = e.target.closest('[data-t]'), b = e.target.closest('[data-b]'); if (t) { gew.thema = t.dataset.t; el.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('an', x === t)); R.ton('klick'); zeig(); } if (b) { const w = b.dataset.b; if (gew.teile.has(w)) gew.teile.delete(w); else gew.teile.add(w); b.classList.toggle('an', gew.teile.has(w)); R.ton('klick'); zeig(); } });
    await R.warte(el, '[data-w="fertig"]');
    const sek = Math.max(1, Math.round((performance.now() - t0) / 1000));
    el.querySelectorAll('[data-t],[data-b]').forEach((x) => { x.disabled = true; });
    const warn = [...gew.teile].filter((b) => BAUTEILE.find((x) => x[0] === b)[2]);
    const erkannt = Math.min(4, warn.length + 1);   // mehr Warnzeichen = leichter zu erkennen; ein ruhiges Fake rutscht durch
    el.querySelector('.tk-rueck').innerHTML = '<div class="fk-npc">' + NPC.map((p, i) => '<div><small>' + p + '</small><b>' + (i >= erkannt ? '🤔 „Könnte stimmen …“' : '🚩 ' + esc(({ gross: 'GROSS und !!!', teilen: '„Teilt das!“', insider: '„Insider“?', angst: 'macht Angst', quelle: 'Quelle?' })[warn[i % warn.length]] || 'Warnzeichen')) + '</b></div>').join('') + '</div>' +
      '<div class="kr-hinweis">⏱ Du hast <b>' + sek + (sek === 1 ? ' Sekunde' : ' Sekunden') + '</b> gebraucht. ' + (erkannt >= 4 ? 'Alle vier haben dein Fake erkannt – es hatte viele Warnzeichen.' : erkannt === 1 ? 'Nur eine Person hat dein Fake erkannt. Es hatte kaum Warnzeichen – <b>gute Fakes klingen ruhig.</b>' : erkannt + ' von 4 haben dein Fake erkannt.') + ' <b>Ein Fake ist in Sekunden gebaut. Prüfen dauert länger.</b> ' + (gew.teile.has('quelle') ? 'Spannend: Mit einer erfundenen Quelle wirkt es echter. Darum: Quelle selbst nachschauen.' : '') + '</div>' +
      '<h3 class="kt-frage">Das Fake landet in deinem Chat. Was machst du zuerst?</h3><div class="kr-raster fk-zuerst"><button type="button" class="kr-wahl" data-w="bremsen"><b>bremsen – und eine zweite Quelle suchen</b></button><button type="button" class="kr-wahl" data-w="teilen"><b>teilen, ist ja lustig</b></button></div><div class="fk-zrueck"></div>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.ton('klack'); R.aufgabe('Das Fake kommt in deinem Chat an. Was machst du zuerst?');
    const z = (await R.warte(el, '.fk-zuerst [data-w]')).w;
    el.querySelectorAll('.fk-zuerst .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'bremsen' ? 'richtig' : b.dataset.w === z ? 'falsch' : 'aus'); });
    el.querySelector('.fk-zrueck').innerHTML = '<div class="kr-hinweis ' + (z === 'bremsen' ? 'gut' : 'schlecht') + '">' + (z === 'bremsen' ? '✓ ' : '') + '<b>Erst bremsen, dann zwei Fragen:</b> Wer sagt das? Wer berichtet noch darüber? Wenn du keine zweite Quelle findest: Finger weg.</div>';
    R.ton(z === 'bremsen' ? 'melodie2' : 'falsch');
    await weiter(el, 'Weiter ➜');
    return { warn: warn.length, sek, zuerst: z, quelle: gew.teile.has('quelle'), schlagzeile: text() };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const b = (T().bild || {}).erg, c = (T().check || {}).erg, f = (T().fabrik || {}).erg;
    return [
      { t: '🔎 Spurensuche', ja: !!b && b.urteil === 'fake' && b.daumen !== 'teilen', x: b ? (b.daumen === 'teilen' ? 'erst geteilt' : 'gebremst') + ' · Urteil ' + b.urteil : '' },
      { t: '🎯 Treffsicher', ja: !!c && c.richtig >= SCHLAGZEILEN.length - 1 && c.punkte > 10, x: c ? c.richtig + ' von ' + SCHLAGZEILEN.length + ' · ' + c.punkte + ' Punkte' : '' },
      { t: '🏭 Fake-Fabrik', ja: !!f && f.warn >= 2 && f.zuerst === 'bremsen', x: f ? f.warn + ' Warnzeichen in ' + f.sek + ' s' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Die Schlagzeile', titel: 'Zum Schluss', a, fragen: [
      { id: 'sofort', titel: 'Erkennst du ein gefälschtes Bild sofort?', art: 'chips', optionen: [{ w: 'ja', t: 'ja' }, { w: 'meistens', t: 'meistens' }, { w: 'nein', t: 'nein – darum prüfe ich die Quelle' }] },
      { id: 'geteilt', titel: 'Hast du schon mal etwas geteilt, das nicht stimmte?', art: 'chips', optionen: [{ w: 'ja', t: 'ja' }, { w: 'nein', t: 'nein' }, { w: 'weiss', t: 'weiß nicht' }], privat: true },
      { id: 'gefuehl', titel: 'Welches Gefühl bringt dich am schnellsten zum Teilen?', art: 'chips', optionen: [{ w: 'lachen', t: 'lachen' }, { w: 'wut', t: 'Wut' }, { w: 'angst', t: 'Angst' }, { w: 'staunen', t: 'Staunen' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Die Schlagzeile', datei: 'Die-Schlagzeile', qrText: qrText(), text: 'Sechs Warnzeichen, zwei Fragen – erst bremsen, dann teilen.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'sofort', titel: 'Gefälschte Bilder erkenne ich sofort', wert: ok(a.sofort) ? ({ ja: 'ja', meistens: 'meistens', nein: 'nein – darum prüfe ich die Quelle' })[a.sofort] : '' },
      { id: 'geteilt', titel: 'Schon mal Falsches geteilt', wert: ok(a.geteilt) ? ({ ja: 'ja', nein: 'nein', weiss: 'weiß nicht' })[a.geteilt] : '' },
      { id: 'gefuehl', titel: 'Dieses Gefühl lässt mich schnell teilen', wert: ok(a.gefuehl) ? ({ lachen: 'lachen', wut: 'Wut', angst: 'Angst', staunen: 'Staunen' })[a.gefuehl] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Die Schlagzeile', unter: 'REAL TALK #07 · Stunde 3 · Echt oder fake?', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#ff6b6b' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('SECHS WARNZEICHEN', L0, y); y += 20;
    [['🔠', 'GROSSBUCHSTABEN und !!!'], ['😱', 'macht wütend oder Angst'], ['❔', 'keine echte Quelle'], ['↪️', '„sofort teilen“'], ['⏰', 'Zeitdruck: „nur heute“'], ['🤯', 'klingt zu krass']].forEach(([sy, t], i) => { const xx = L0 + (i % 3) * ((B + 20) / 3), yy = y + Math.floor(i / 3) * 96; c.fillStyle = '#fff3d6'; rund(c, xx, yy, (B - 40) / 3, 84, 16); c.fill(); c.font = '36px system-ui'; c.fillText(sy, xx + 14, yy + 54); schrift(c, 20, 800, '#1d2233'); umbruch(c, t, xx + 66, yy + 38, (B - 40) / 3 - 80, 24, 2); });
    y += 210;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 220, 24); c.fill();
    schrift(c, 22, 900, '#ffd166'); c.fillText('ERST BREMSEN. DANN ZWEI FRAGEN:', L0 + 28, y + 50);
    schrift(c, 34, 1000, '#ffffff'); c.fillText('1  Wer sagt das?', L0 + 28, y + 110); c.fillText('2  Wer berichtet noch darüber?', L0 + 28, y + 162);
    schrift(c, 18, 800, 'rgba(255,255,255,.7)'); c.fillText('Keine zweite Quelle? Finger weg.', L0 + 28, y + 200);
    y += 270;
    const f = (T().fabrik || {}).erg, ch = (T().check || {}).erg;
    if (f) { schrift(c, 17, 900, '#8a90a2'); c.fillText('MEIN FAKE AUS DER FAKE-FABRIK (NUR IM SPIEL)', L0, y); c.save(); c.fillStyle = '#fdecea'; rund(c, L0, y + 14, B, 110, 16); c.fill(); schrift(c, 22, 900, '#a3271a'); umbruch(c, f.schlagzeile, L0 + 20, y + 52, B - 40, 28, 3); c.restore(); y += 150; }
    if (ch) { schrift(c, 22, 800, '#1d2233'); c.fillText('Schlagzeilen-Check: ' + ch.richtig + ' von ' + SCHLAGZEILEN.length + ' richtig.', L0, y); y += 40; }
    const { liste } = felder();
    liste.filter((x) => x.zeigen).forEach((x) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(x.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, x.wert, L0, y + 34, B, 32, 2) + 14; });
    if (y < BLATT_H - 200) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Bevor ich etwas Krasses teile, zähle ich bis drei und suche eine zweite Quelle.', L0, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #07 · Echt oder fake? · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['DIE SCHLAGZEILE' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Warnzeichen: GROSS und !!!, Wut/Angst, keine Quelle, „teilen“, Zeitdruck, zu krass.', 'Erst bremsen. Wer sagt das? Wer berichtet noch darüber?', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const b = (T().bild || {}).erg, c = (T().check || {}).erg, f = (T().fabrik || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Drei Sekunden', b ? ({ teilen: 'geteilt', bremsen: 'gebremst' })[b.daumen] || 'nichts getippt' : '–'],
      ['Urteil nach drei Spuren', b ? b.urteil : '–'],
      ['Schlagzeilen-Check', c ? c.richtig + ' von ' + SCHLAGZEILEN.length + ' · ' + c.punkte + ' Punkte' + (c.sicherFalsch ? ' · ' + c.sicherFalsch + '× ganz sicher und falsch' : '') : '–'],
      ['Fake-Fabrik', f ? f.warn + ' Warnzeichen · ' + f.sek + ' s' + (f.quelle ? ' · mit erfundener Quelle' : '') : '–'],
      ['Fake im Chat', f ? (f.zuerst === 'bremsen' ? 'bremst und prüft' : 'teilt') : '–'],
      ['Erkennt Fakes sofort?', ((liste.find((x) => x.id === 'sofort') || {}).zeigen && liste.find((x) => x.id === 'sofort').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '📰', kicker: 'REAL TALK #07 · Stunde 3 · Woran merkst du, dass etwas nicht stimmt?', titel: 'Die Schlagzeile', text: 'Ein Bild im Klassenchat, alle lachen. Du prüfst drei Spuren, checkst zwölf Schlagzeilen mit Daumen und Fingern – und baust in der Fake-Fabrik selbst ein Fake.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🕶 Brille „Faktencheck“ verdient' : 'alle drei = Brille „Faktencheck“'); } },
      teile: [
        { id: 'bild', t: 'Das Bild im Klassenchat', sy: '📷', x: 'Drei Sekunden, drei Spuren, ein Urteil.', lauf: bild, marke: (e) => e.urteil },
        { id: 'check', t: 'Der Schlagzeilen-Check', sy: '📰', x: 'Acht Schlagzeilen. Wie sicher bist du?', lauf: check, marke: (e) => e.richtig + '/' + SCHLAGZEILEN.length },
        { id: 'fabrik', t: 'Die Fake-Fabrik', sy: '🏭', x: 'Bau selbst ein Fake. Wie lange dauert es?', lauf: fabrik, marke: (e) => e.sek + ' s' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
