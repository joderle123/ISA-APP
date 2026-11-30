// KALT-30 „Das Notfall-Set“ – REAL TALK #03, Stunde 3 „Reiz gegen Reiz“. Auftrag 29.11.2026.
// Die Stunde: Wenn innen alles dreht, holt ein starker Reiz den Kopf zurück ins Jetzt – Kälte, Duft, Saures, etwas in der Hand.
// Stark: ja. Schädlich: nie. Amira und das kalte Wasser, das Sinnes-Labor mit fünf Plätzen, das eigene Set für die Tasche.
//   1 Der Wirbel – Amiras Gedanken drehen sich immer schneller. Wähl, was sie tut: Was bremst den Wirbel, was dreht ihn auf?
//   2 Stark, aber nicht schädlich – zehn Dinge: Bringt es runter, macht es wach – oder schadet es?
//   3 Das Sinnes-Labor – fünf Plätze in echt, mit dem, was du gerade hast. Dann packst du dein Notfall-Set.
// Fakt: Tauchreflex – kaltes Wasser im Gesicht lässt das Herz langsamer schlagen (Godek & Freeman, StatPearls).
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H, sortieren, HILFE_NUMMERN } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'KALT-30';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
export const WIRBEL_WAHL = [
  { id: 'wasser', t: 'Handgelenke 30 Sekunden unter eiskaltes Wasser', sy: '💧', d: -30, gut: true },
  { id: 'fliesen', t: 'Die Fliesen im Bad zählen', sy: '🔢', d: -15, gut: true },
  { id: 'cousine', t: 'Ihre Cousine anrufen', sy: '📞', d: -20, gut: true },
  { id: 'tuer', t: 'Die Tür knallen', sy: '🚪', d: 10, gut: false },
  { id: 'handy', t: 'Das Handy an die Wand werfen', sy: '📱', d: 20, gut: false },
  { id: 'chat', t: 'Im Chat weiterstreiten', sy: '💬', d: 15, gut: false },
  { id: 'kissen', t: 'In ein Kissen boxen', sy: '🥊', d: 5, gut: false, warum: 'Fühlt sich kurz gut an. Aber „Dampf ablassen“ macht Wut eher größer – der Kopf bleibt beim Streit.' },
  { id: 'musik', t: 'Ganz laute Musik aufdrehen', sy: '🔊', d: -5, gut: true, warum: 'Ein bisschen. Laute Musik lenkt ab – aber sie macht eher wach als ruhig.' },
];
export const DINGE = [
  ['kaltes Wasser ins Gesicht', ['runter', 'wach']], ['ein saures Bonbon', ['wach', 'runter']], ['ruhige Musik', 'runter'], ['mit der Faust gegen die Wand', 'schadet'], ['ein Duft, den du magst', 'runter'],
  ['laute Musik mit Bass', 'wach'], ['ein Eiswürfel in der Hand', 'runter'], ['drei Energy-Drinks', 'schadet'], ['zehn Hampelmänner', 'wach'], ['an einer Vape ziehen', 'schadet'],
];
export const PLAETZE = [
  { id: 'riechen', t: 'Riechen', sy: '👃', aufgabe: 'Riech an etwas in deiner Nähe: Seife, Pulli, ein Stift, Tee, eine Orange. Nichts auf die Haut.', ohne: 'Stell dir deinen Lieblingsduft vor – so genau wie möglich.' },
  { id: 'kaelte', t: 'Kälte', sy: '🧊', aufgabe: 'Halt die Hände unter kaltes Wasser – oder leg sie auf etwas Kaltes: Fenster, Metall, eine kalte Flasche. Höchstens 30 Sekunden.', ohne: 'Leg die Hand auf den kühlsten Gegenstand, den du findest.' },
  { id: 'tasten', t: 'Tasten', sy: '✋', aufgabe: 'Augen zu. Nimm etwas aus deiner Tasche. Warm oder kalt? Glatt oder rau? Schwer oder leicht?', ohne: 'Fahr mit den Fingern über deinen Ärmel und den Tisch. Was ist anders?' },
  { id: 'hoeren', t: 'Hören', sy: '🎧', aufgabe: 'Kopfhörer auf: 30 Sekunden ein Lied, das du magst. Bringt es dich runter – oder lädt es dich auf?', ohne: 'Augen zu und 30 Sekunden nur hören: Wie viele Geräusche zählst du?' },
  { id: 'schmecken', t: 'Schmecken', sy: '🍋', aufgabe: 'Wenn du hast und darfst: ein Bonbon, Kaugummi oder ein Schluck kaltes Wasser. Achte nur auf den Geschmack.', ohne: 'Trink einen Schluck Wasser – ganz langsam.' },
];
// welcher Sinn aus dem Labor zu welchem Ding passt (⭐ = hat bei dir gewirkt)
const SINN = { duft: 'riechen', bonbon: 'schmecken', kaugummi: 'schmecken', stein: 'tasten', knete: 'tasten', gummi: 'tasten', kopfhoerer: 'hoeren' };
export const SET = [
  { id: 'duft', t: 'Duftstreifen', sy: '🌿' }, { id: 'bonbon', t: 'saures Bonbon', sy: '🍬' }, { id: 'stein', t: 'glatter Stein', sy: '🪨' }, { id: 'knete', t: 'Knetball', sy: '🟣' },
  { id: 'kopfhoerer', t: 'Kopfhörer', sy: '🎧' }, { id: 'gummi', t: 'Haargummi zum Schnipsen', sy: '➰' }, { id: 'kaugummi', t: 'Kaugummi', sy: '🫧' }, { id: 'zettel', t: 'Zettel mit meinem Satz', sy: '📝' },
];
const FRAGEN_GRUPPE = ['Was macht ihr, wenn innen alles dreht – und was davon hilft wirklich?', 'Was beruhigt die einen – und nervt die anderen?', 'Was fehlt euch öfter: runterkommen oder wach werden?'];

export function kaltSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Der Wirbel ----------
  async function wirbel() {
    R.hilfe('Amiras Gedanken drehen sich. Wähl, was sie tut. Gute Wahl = der Wirbel wird langsamer. Schlechte Wahl = er dreht schneller.');
    await R.einmal('wirbel', { emoji: '🌀', titel: 'Der Wirbel', punkte: ['Amira sitzt nach einem Streit auf der Bettkante. Von außen ruhig – innen 85.', 'Ihre Gedanken drehen sich immer schneller.', 'Wähl dreimal, was sie tut. Schau, was mit dem Wirbel passiert.'] });
    let z = 85; const wahl = [];
    const GED = ['Die hasst mich jetzt.', 'Ich hab alles kaputt gemacht.', 'Morgen wissen es alle.', 'Warum sag ich immer so was?', 'Nie wieder rede ich mit ihr.', 'Alle sind gegen mich.'];
    const html = () => '<div class="kl-wirbel" style="--tempo:' + Math.max(1.2, (110 - z) / 12).toFixed(2) + 's"><div class="kl-dreh">' + GED.map((g, i) => '<span style="--i:' + i + '">' + esc(g) + '</span>').join('') + '</div><b>' + z + '</b></div>';
    const el = R.seite('<span class="kr-kicker">Teil 1 · Der Wirbel</span><div class="gz-fall"><span class="sy">🛏</span><p data-vor>Nach dem Streit sitzt Amira auf der Bettkante. Von außen sieht sie ruhig aus. Innen: 85. Die Gedanken drehen sich, immer schneller.</p></div>' +
      '<div class="kl-buehne">' + html() + '</div><h3 class="kt-frage kl-frage">Was tut Amira? (1 von 3)</h3><div class="kr-raster kl-wahl">' + WIRBEL_WAHL.map((w) => '<button type="button" class="kr-wahl" data-w="' + w.id + '"><span class="sy">' + w.sy + '</span><b>' + esc(w.t) + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wähl, was Amira tut. Schau, ob der Wirbel langsamer oder schneller wird.' });
    for (let r = 0; r < 3; r++) {
      const id = (await R.warte(el, '.kl-wahl [data-w]:not(.gewaehlt)')).w;
      const w = WIRBEL_WAHL.find((x) => x.id === id); wahl.push(id);
      z = Math.max(20, Math.min(100, z + w.d));
      el.querySelector('.kl-buehne').innerHTML = html();
      el.querySelector('.kl-wahl [data-w="' + id + '"]').classList.add('gewaehlt'); el.querySelector('.kl-wahl [data-w="' + id + '"]').disabled = true;
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (w.gut ? 'gut' : 'schlecht') + '">' + (w.gut ? '✓ <b>Der Wirbel wird langsamer.</b> ' + (w.warum ? w.warum : id === 'wasser' ? 'Kälte ist stark – und ungefährlich. Sie holt den Kopf ins Jetzt.' : id === 'fliesen' ? 'Zählen gibt dem Kopf etwas Einfaches zu tun.' : 'Reden mit jemandem, der zuhört, bremst stark.') : '✗ <b>Der Wirbel dreht schneller.</b> ' + (w.warum ? w.warum : id === 'handy' ? 'Stark – aber es schadet. Und danach ist das Handy kaputt.' : id === 'tuer' ? 'Kurz fühlt es sich gut an. Dann dreht es weiter.' : 'Jede neue Nachricht ist neuer Treibstoff.')) + '</div>';
      el.querySelector('.kl-frage').textContent = r < 2 ? 'Was tut Amira? (' + (r + 2) + ' von 3)' : 'Amira ist bei ' + z + '.';
      R.ton(w.gut ? 'pling' : 'falsch'); if (!w.gut) R.vib(50);
      if (r < 2) R.aufgabe('Wähl, was Amira als Nächstes tut (' + (r + 2) + ' von 3).');
    }
    el.querySelectorAll('.kl-wahl .kr-wahl').forEach((b) => { b.disabled = true; });
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (z < 50 ? 'gut' : '') + '">' + (z < 50 ? '<b>Amira ist bei ' + z + '.</b> Der Kopf ist wieder da. Jetzt kann sie überlegen, was sie morgen sagt.' : '<b>Amira ist noch bei ' + z + '.</b> In echt hat sie kaltes Wasser, Fliesen zählen und ihre Cousine gewählt – und kam runter.') + '</div>' +
      R.fakt('Kaltes Wasser im Gesicht oder an den Handgelenken löst den Tauchreflex aus: Das Herz schlägt langsamer, der Körper fährt runter. Das ist ein eingebauter Notschalter.', 'Godek & Freeman, „Physiology, Diving Reflex“, StatPearls'));
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies, wo Amira gelandet ist. Dann tipp „Weiter“.');
    R.ton(z < 50 ? 'melodie2' : 'klick');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { wahl, ende: z, gut: wahl.filter((x) => WIRBEL_WAHL.find((w) => w.id === x).gut).length };
  }

  // ---------- Teil 2: Stark, aber nicht schädlich ----------
  async function sortierSpiel() {
    R.hilfe('Leg jedes Ding in den passenden Eimer: Bringt es runter, macht es wach – oder schadet es? Erst antippen, dann den Eimer antippen. Oder ziehen.');
    await R.einmal('eimer3', { emoji: '🪣', titel: 'Runter, wach oder schadet?', punkte: ['Unten liegen zehn Dinge.', 'Tipp ein Ding an. Dann tipp den Eimer, in den es gehört. Du kannst auch ziehen.', 'Wenn alle zehn liegen: „Prüfen“.'] });
    const werte = {};
    const EIM = [['runter', '🫧 bringt runter'], ['wach', '⚡ macht wach'], ['schadet', '⛔ schadet']];
    const el = R.seite('<span class="kr-kicker">Teil 2 · Stark, aber nicht schädlich</span><h2 class="kr-h2" data-vor>Stark: ja. Schädlich: nie.</h2><p class="kr-lead" data-vor>Leg jedes Ding in den passenden Eimer.</p>' +
      '<div class="kr-eimer-reihe">' + EIM.map(([id, t]) => '<div class="kr-eimer" data-eimer="' + id + '"><h4>' + t + '</h4><div class="kr-stapel"></div></div>').join('') + '</div>' +
      '<div class="kr-stapel" data-start>' + DINGE.map(([t], i) => '<button type="button" class="kr-ding" data-ding="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen" disabled>Prüfen</button></div>', { schmal: true, aufgabe: 'Tipp ein Ding an, dann den Eimer, in den es gehört. Wenn alle zehn liegen: „Prüfen“.' });
    sortieren(el, { werte, aenderung: () => { el.querySelector('[data-w="pruefen"]').disabled = DINGE.some((_, i) => !werte[i]); } });
    await R.warte(el, '[data-w="pruefen"]');
    let richtig = 0;
    el.querySelectorAll('.kr-ding').forEach((b) => { const i = +b.dataset.ding, ok = [].concat(DINGE[i][1]).includes(werte[i]); if (ok) richtig++; b.classList.add(ok ? 'richtig' : 'falsch'); b.disabled = true; if (!ok) b.insertAdjacentHTML('beforeend', ' → ' + [].concat(DINGE[i][1]).join(' / ')); });
    const schadFalsch = DINGE.filter(([, z], i) => [].concat(z).includes('schadet') && werte[i] !== 'schadet').length;
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= 8 ? 'gut' : '') + '"><b>' + richtig + ' von 10 richtig.</b> ' + (schadFalsch ? 'Wichtig: Was schadet, ist nie eine Bremse – auch wenn es kurz „stark“ wirkt. ' : 'Du trennst stark und schädlich sauber. ') + 'Manches geht auch in zwei Eimer – kaltes Wasser macht runter <i>und</i> wach.</div>' +
      '<p class="kr-leise">Wenn du dir selbst wehtust, um Druck loszuwerden: Sag es jemandem, dem du vertraust. ' + HILFE_NUMMERN.filter((h) => h[0] === '116 111').map((h) => '<b>' + h[0] + '</b> – ' + h[1]).join('') + '</p>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Schau dir die Auflösung an. Dann tipp „Weiter“.');
    R.ton(richtig >= 8 ? 'melodie2' : 'pling');
    await R.warte(el, '[data-w="ok"]');
    return { richtig, schadFalsch };
  }

  // ---------- Teil 3: Das Sinnes-Labor und dein Set ----------
  async function labor() {
    R.hilfe('Fünf Plätze. An jedem probierst du 30 Sekunden etwas mit dem, was du gerade hast. Dann sagst du: beruhigt, macht wach oder nervt.');
    await R.einmal('sinneslabor', { emoji: '🧪', titel: 'Das Sinnes-Labor', punkte: ['Fünf Plätze: Riechen, Kälte, Tasten, Hören, Schmecken.', 'An jedem Platz probierst du in echt etwas aus – 30 Sekunden, mit dem, was du gerade hast.', 'Dann tippst du: beruhigt, macht wach oder nervt.', 'Alles ist freiwillig. Geht gerade nicht? Tipp „Kann ich gerade nicht“.'] });
    const L = stand.labor = stand.labor || {};
    for (const p of PLAETZE) {
      if (L[p.id]) continue;
      const el = R.seite('<span class="kr-kicker">Teil 3 · Sinnes-Labor · Platz ' + (PLAETZE.indexOf(p) + 1) + ' von 5</span><div class="kr-hero kr-mitte"><div class="kl-platz">' + p.sy + '</div><h2 class="kr-h2">' + esc(p.t) + '</h2><p class="kr-lead" data-vor>' + esc(p.aufgabe) + '</p><p class="kr-leise">Geht das gerade nicht? ' + esc(p.ohne) + '</p></div>' +
        '<div class="at-uhr"><i></i></div><div class="kr-knoepfe kr-mitte tk-knoepfe" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="los">▶ 30 Sekunden ausprobieren</button><button type="button" class="kr-btn" data-w="nicht">Kann ich gerade nicht</button></div>' +
        '<div class="tk-rueck"></div>', { schmal: true, aufgabe: 'Lies, was du ausprobieren sollst. Tipp „30 Sekunden ausprobieren“ – und mach es in echt.' });
      const { w } = await R.warte(el, '[data-w]');
      let urteil = 'nicht';
      if (w === 'los') {
        el.querySelector('.tk-knoepfe').innerHTML = '';
        const d = 30000 * schnell(), u = el.querySelector('.at-uhr i'); requestAnimationFrame(() => requestAnimationFrame(() => { u.style.transition = 'width ' + d / 1000 + 's linear'; u.style.width = '0%'; }));
        R.aufgabe('Probier es jetzt aus. Achte nur darauf: Was passiert in deinem Kopf?');
        await R.pause(d); R.ton('pling');
        el.querySelector('.tk-rueck').innerHTML = '<h3 class="kt-frage">Und? Was hat es mit dir gemacht?</h3><div class="kr-raster kl-urteil">' + [['beruhigt', '🫧', 'beruhigt'], ['wach', '⚡', 'macht wach'], ['nervt', '😖', 'nervt'], ['nichts', '😐', 'nichts gemerkt']].map(([v, sy, t]) => '<button type="button" class="kr-wahl" data-w="' + v + '"><span class="sy">' + sy + '</span><b>' + t + '</b></button>').join('') + '</div>';
        R.aufgabe('Tipp, was es mit dir gemacht hat.');
        urteil = (await R.warte(el, '.kl-urteil [data-w]')).w;
      }
      L[p.id] = urteil; sichern();
    }
    // Münze und Set
    const wirkt = PLAETZE.filter((p) => L[p.id] === 'beruhigt' || L[p.id] === 'wach');
    const S = stand.set = stand.set || { dinge: [], eigen: '' };
    const el = R.seite('<span class="kr-kicker">Teil 3 · Dein Notfall-Set</span><h2 class="kr-h2" data-vor>Pack dein Set für die Tasche.</h2><p class="kr-lead" data-vor>Nur, was bei dir gewirkt hat' + (wirkt.length ? ': ' + wirkt.map((p) => p.sy + ' ' + p.t).join(', ') : '') + '. ⭐ heißt: passt zu dem, was bei dir gewirkt hat. Zwei bis fünf Dinge.</p>' +
      '<div class="kl-set"><div class="kl-dose"><b>🧰 Mein Set</b><div class="kl-drin"></div></div><div class="kr-chips kl-dinge">' + SET.map((d) => '<button type="button" class="kr-chip ' + (S.dinge.includes(d.id) ? 'an' : '') + '" data-d="' + d.id + '">' + (wirkt.some((p) => p.id === SINN[d.id]) ? '⭐ ' : '') + d.sy + ' ' + esc(d.t) + '</button>').join('') + '</div></div>' +
      '<input type="text" class="kr-feld kl-eigen" maxlength="30" placeholder="Etwas anderes? (z. B. Foto von meinem Hund)" value="' + esc(S.eigen) + '" style="min-height:50px;margin-top:10px">' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Mein Set ist gepackt ➜</button></div>', { schmal: true, aufgabe: 'Tipp zwei bis fünf Dinge an, die in dein Set kommen. Dann „Mein Set ist gepackt“.' });
    const zeigen = () => {
      el.querySelector('.kl-drin').innerHTML = [...S.dinge.map((id) => SET.find((d) => d.id === id)).map((d) => '<span>' + d.sy + '<small>' + esc(d.t) + '</small></span>'), ...(S.eigen.trim() ? ['<span>⭐<small>' + esc(S.eigen.trim()) + '</small></span>'] : [])].join('') || '<em>noch leer</em>';
      const n = S.dinge.length + (S.eigen.trim() ? 1 : 0); el.querySelector('[data-w="ok"]').disabled = n < 2;
    };
    zeigen();
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('input', (e) => { if (e.target.matches('.kl-eigen')) { S.eigen = e.target.value; zeigen(); sichern(); } });
    el.addEventListener('click', (e) => { const b = e.target.closest('.kl-dinge [data-d]'); if (!b) return; const id = b.dataset.d; if (S.dinge.includes(id)) S.dinge = S.dinge.filter((x) => x !== id); else if (S.dinge.length < 5) S.dinge.push(id); else { R.meldung('Höchstens fünf.'); return; } b.classList.toggle('an', S.dinge.includes(id)); R.ton('klack'); zeigen(); sichern(); });
    await R.warte(el, '[data-w="ok"]');
    return { labor: { ...L }, getestet: PLAETZE.filter((p) => L[p.id] !== 'nicht').length, wirkt: wirkt.map((p) => p.id), set: [...S.dinge], eigen: S.eigen };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const w = (T().wirbel || {}).erg, s = (T().sortier || {}).erg, l = (T().labor || {}).erg;
    return [
      { t: '🌀 Wirbel gebremst', ja: !!w && w.gut === 3, x: w ? w.gut + ' von 3 guten Wahlen, Amira bei ' + w.ende : '' },
      { t: '🧊 Stark, nicht schädlich', ja: !!s && s.richtig >= 8 && !s.schadFalsch, x: s ? s.richtig + ' von 10 richtig' : '' },
      { t: '🧰 Set gepackt', ja: !!l && l.getestet >= 3 && (l.set.length + (l.eigen ? 1 : 0)) >= 2, x: l ? l.getestet + ' Plätze getestet, ' + (l.set.length + (l.eigen ? 1 : 0)) + ' Dinge im Set' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Mein Notfall-Set', titel: 'Zum Schluss', a, fragen: [
      { id: 'fehlt', titel: 'Was fehlt dir öfter?', art: 'chips', optionen: [{ w: 'runter', t: 'runterkommen' }, { w: 'wach', t: 'wach werden' }, { w: 'beides', t: 'beides' }] },
      { id: 'wann', titel: 'Wann holst du dein Set raus?', art: 'chips', optionen: [{ w: 'gelb', t: 'bei Gelb, bevor es kippt' }, { w: 'test', t: 'vor einem Test' }, { w: 'abends', t: 'abends, wenn der Kopf dreht' }, { w: 'streit', t: 'nach einem Streit' }] },
      { id: 'satz', titel: 'Ein Satz für deinen Zettel im Set', art: 'feld', platz: 'Zum Beispiel: Das geht vorbei. Erst atmen, dann reden.' },
    ], knopf: 'Meine Set-Karte ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Notfall-Set', datei: 'Mein-Notfall-Set', qrText: qrText(), text: 'Die Karte ausschneiden und ins Set legen – oder in die Handyhülle.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'fehlt', titel: 'Mir fehlt öfter', wert: ok(a.fehlt) ? ({ runter: 'runterkommen', wach: 'wach werden', beides: 'beides' })[a.fehlt] : '' },
      { id: 'wann', titel: 'Ich hole mein Set raus', wert: ok(a.wann) ? ({ gelb: 'bei Gelb, bevor es kippt', test: 'vor einem Test', abends: 'abends, wenn der Kopf dreht', streit: 'nach einem Streit' })[a.wann] : '' },
      { id: 'satz', titel: 'Mein Satz', wert: ok(a.satz) ? a.satz : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Notfall-Set', unter: 'REAL TALK #03 · Stunde 3 · Reiz gegen Reiz', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7cc7ff', a2: '#b48cff' });
    const L0 = 70, B = BLATT_B - 140, S = stand.set || { dinge: [], eigen: '' }, Lb = stand.labor || {};
    let y = 250;
    // Sinnes-Labor-Tabelle
    schrift(c, 21, 900, '#6a4fd8'); c.fillText('MEIN SINNES-LABOR', L0, y); y += 24;
    const UR = { beruhigt: '🫧 beruhigt', wach: '⚡ macht wach', nervt: '😖 nervt', nichts: '😐 nichts', nicht: '– nicht getestet' };
    PLAETZE.forEach((p, i) => { const yy = y + i * 56; c.fillStyle = i % 2 ? '#f6f4ff' : '#ece8ff'; rund(c, L0, yy, B, 50, 12); c.fill(); schrift(c, 24, 900, '#1d2233'); c.fillText(p.sy + ' ' + p.t, L0 + 20, yy + 34); schrift(c, 24, 800, '#4a5068'); c.fillText(UR[Lb[p.id]] || '–', L0 + 360, yy + 34); });
    y += PLAETZE.length * 56 + 40;
    // Schneide-Karte
    const kx = L0 + 40, kw = B - 80, kh = 520;
    c.setLineDash([16, 12]); c.strokeStyle = '#8a90a2'; c.lineWidth = 3; rund(c, kx, y, kw, kh, 30); c.stroke(); c.setLineDash([]);
    schrift(c, 18, 800, '#8a90a2'); c.fillText('✂ ausschneiden und ins Set legen', kx + 10, y - 12);
    c.fillStyle = '#1d2233'; rund(c, kx + 20, y + 20, kw - 40, kh - 40, 24); c.fill();
    schrift(c, 30, 1000, '#7cc7ff'); c.fillText('🧰 MEIN NOTFALL-SET', kx + 50, y + 80);
    const dinge = [...S.dinge.map((id) => SET.find((d) => d.id === id)).map((d) => d.sy + ' ' + d.t), ...(S.eigen && S.eigen.trim() ? ['⭐ ' + S.eigen.trim()] : [])];
    schrift(c, 28, 800, '#ffffff'); dinge.slice(0, 6).forEach((d, i) => c.fillText(d, kx + 50 + (i % 2) * ((kw - 100) / 2), y + 140 + Math.floor(i / 2) * 48));
    const { liste } = felder(); const satz = liste.find((f) => f.id === 'satz'), wann = liste.find((f) => f.id === 'wann');
    let yk = y + 140 + Math.ceil(Math.min(6, dinge.length) / 2) * 48 + 20;
    if (wann && wann.zeigen) { schrift(c, 20, 900, '#ffd166'); c.fillText('RAUSHOLEN: ' + wann.wert.toUpperCase(), kx + 50, yk); yk += 44; }
    if (satz && satz.zeigen) { schrift(c, 32, 900, '#ffffff'); umbruch(c, '„' + satz.wert + '“', kx + 50, yk + 10, kw - 100, 40, 3); }
    schrift(c, 18, 800, 'rgba(255,255,255,.6)'); c.fillText('Stark: ja. Schädlich: nie. · 116 111 – Kinder- und Jugendtelefon', kx + 50, y + kh - 50);
    y += kh + 40;
    const f = liste.find((x) => x.id === 'fehlt');
    if (f && f.zeigen && y < BLATT_H - 120) { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 24, 800, '#1d2233'); umbruch(c, f.wert, L0, y + 32, B, 30, 1); }
    fuss(c, 'Annexe Junglinster · REAL TALK #03 · Reiz gegen Reiz · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const S = stand.set || { dinge: [] }; const { liste } = felder(); return ['MEIN NOTFALL-SET' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Im Set: ' + [...S.dinge.map((id) => SET.find((d) => d.id === id).t), S.eigen].filter(Boolean).join(', '), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const w = (T().wirbel || {}).erg, s = (T().sortier || {}).erg, l = (T().labor || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Der Wirbel', w ? w.wahl.map((x) => WIRBEL_WAHL.find((q) => q.id === x).t).join(' → ') + ' (Ende: ' + w.ende + ')' : '–'],
      ['Runter/wach/schadet', s ? s.richtig + ' von 10' + (s.schadFalsch ? ' · ' + s.schadFalsch + '× „schadet“ nicht erkannt' : '') : '–'],
      ['Sinnes-Labor', l ? PLAETZE.map((p) => p.t + ': ' + ({ beruhigt: 'beruhigt', wach: 'wach', nervt: 'nervt', nichts: 'nichts', nicht: '–' })[l.labor[p.id]]).join(' · ') : '–'],
      ['Notfall-Set', l ? [...l.set.map((id) => SET.find((d) => d.id === id).t), l.eigen].filter(Boolean).join(', ') : '–'],
      ['Wann raus', ((liste.find((x) => x.id === 'wann') || {}).zeigen && liste.find((x) => x.id === 'wann').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: [['Im Set:', l ? [...l.set.map((id) => SET.find((d) => d.id === id).t), l.eigen].filter(Boolean).join(', ') : ''], ...liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert])], fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🧊', kicker: 'REAL TALK #03 · Stunde 3 · Reiz gegen Reiz', titel: 'Das Notfall-Set', text: 'Wenn innen alles dreht, holt ein starker Reiz den Kopf zurück. Du bremst Amiras Gedanken-Wirbel, trennst stark von schädlich – und testest fünf Sinne in echt für dein eigenes Set.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🧰 Notfall-Täschchen verdient' : 'alle drei = Notfall-Täschchen'); } },
      teile: [
        { id: 'wirbel', t: 'Der Wirbel', sy: '🌀', x: 'Amiras Gedanken drehen sich. Was bremst?', lauf: wirbel, marke: (e) => 'Amira bei ' + e.ende },
        { id: 'sortier', t: 'Stark, nicht schädlich', sy: '🪣', x: 'Zehn Dinge: runter, wach oder schadet?', lauf: sortierSpiel, marke: (e) => e.richtig + '/10' },
        { id: 'labor', t: 'Sinnes-Labor und Set', sy: '🧰', x: 'Fünf Sinne in echt – dann dein Set packen.', lauf: labor, marke: (e) => e.getestet + ' Sinne getestet' },
      ],
      schluss: { sy: '📄', t: 'Meine Set-Karte', x: 'Drei kurze Fragen, dann die Karte zum Ausschneiden.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
