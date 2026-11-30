// SCHIFF-7 „Gedanken parken“ – REAL TALK #03, Stunde 4 „Kopfkino“. Auftrag 29.11.2026.
// Die Stunde: Wegdrücken macht Gedanken stärker (blauer Elefant). Mia um zwei Uhr nachts. Drei Wege aus dem Kopfkino:
// den Kopf beschäftigen, den Gedanken parken (Parkschein), mit jemandem reden. Kopf-Zirkel gegen die Uhr. Das Spiel macht daraus:
//   1 Der blaue Elefant – eine Minute NICHT an ihn denken. Jedes Mal, wenn er auftaucht: tippen.
//   2 Der Kopf-Zirkel – drei Mini-Spiele gegen die Uhr (Zahlen-Jagd rückwärts, Blau-Jagd, 100 minus 3). Hatte das Kopfkino Platz?
//   3 Mias Nacht – Mia kann nicht schlafen. Hilf ihr, bevor die Uhr 1:00 zeigt. Dann schreibst du deinen eigenen Parkschein.
// Fakten: Wegner et al. 1987 (JPSP) – wer einen Gedanken unterdrücken soll, denkt ihn öfter.
//         Scullin et al. 2018 (Journal of Experimental Psychology: General) – 5 Minuten To-do-Liste vor dem Schlafen: schneller eingeschlafen.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H, HILFE_NUMMERN } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'SCHIFF-7';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
export const NACHT = [
  { id: 'handy', t: 'Aufs Handy schauen – nur kurz', sy: '📱', min: 40, schlaf: -10, weg: 'falle', text: 'Aus „nur kurz“ werden 40 Minuten. Das Licht und die Nachrichten machen den Kopf wieder wach.' },
  { id: 'wegdruecken', t: 'Ganz fest NICHT dran denken', sy: '🙅', min: 30, schlaf: -5, weg: 'falle', text: 'Wie beim Elefanten: Je mehr Mia es wegdrückt, desto öfter kommt der Gedanke zurück.' },
  { id: 'gruebeln', t: 'Alles nochmal durchgehen', sy: '🔁', min: 30, schlaf: -10, weg: 'falle', text: 'Mia geht das Gespräch zum zehnten Mal durch. Es wird nicht besser – nur später.' },
  { id: 'rueckwaerts', t: 'Von 100 rückwärts in Dreierschritten', sy: '🔢', min: 10, schlaf: 35, weg: 'beschaeftigen', text: 'Der Kopf ist voll beschäftigt. Für das Kopfkino ist kein Platz.' },
  { id: 'parkschein', t: 'Einen Parkschein schreiben', sy: '🅿️', min: 10, schlaf: 40, weg: 'parken', text: 'Was dreht, steht jetzt auf dem Zettel. Der Kopf muss es nicht mehr festhalten.' },
  { id: 'reden', t: 'Morgen früh mit ihrer Schwester reden – das beschließen', sy: '🗣', min: 5, schlaf: 25, weg: 'reden', text: 'Ein Plan für morgen nimmt Druck raus. Jetzt muss Mia nichts mehr lösen.' },
];
const FRAGEN_GRUPPE = ['Was dreht bei Leuten in eurem Alter nachts am meisten – Schule, Streit, Chat?', 'Bei welcher Kopf-Runde war kein Platz mehr für andere Gedanken?', 'Was kann bis morgen warten – und was nicht?'];

export function schiffSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const platzFrage = async (el, name) => {
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<h3 class="kt-frage">Hattest du bei „' + esc(name) + '“ Platz für andere Gedanken?</h3><div class="kr-raster sc-platz">' + [['ja', 'ja, viel'], ['kaum', 'kaum'], ['nein', 'nein, gar nicht']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div>');
    R.aufgabe('Tipp ehrlich: Hattest du dabei Platz für andere Gedanken?');
    el.querySelector('.sc-platz').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return (await R.warte(el, '.sc-platz [data-w]')).w;
  };

  // ---------- Teil 1: Der blaue Elefant ----------
  async function elefant() {
    R.hilfe('Eine Minute lang: Denk NICHT an einen blauen Elefanten. Jedes Mal, wenn er doch in deinem Kopf auftaucht, tippst du den Elefanten.');
    await R.einmal('elefant', { emoji: '🐘', titel: 'Der blaue Elefant', punkte: ['Gleich läuft eine Minute.', 'Deine Aufgabe: Denk NICHT an einen blauen Elefanten.', 'Jedes Mal, wenn er doch auftaucht: Tipp auf den Elefanten. Ehrlich!'] });
    const el = R.seite('<span class="kr-kicker">Teil 1 · Der blaue Elefant</span><h2 class="kr-h2" data-vor>Denk jetzt nicht an einen blauen Elefanten.</h2>' +
      '<div class="sc-ele"><button type="button" class="sc-ele-knopf" data-ele disabled>🐘<b>0</b><small>Striche</small></button></div><div class="at-uhr"><i></i></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="los">▶ Los – eine Minute</button></div>', { schmal: true, aufgabe: 'Tipp „Los“. Dann: Denk NICHT an einen blauen Elefanten. Taucht er auf – tipp ihn an.' });
    await R.warte(el, '[data-w="los"]');
    el.querySelector('.tk-knoepfe').innerHTML = '';
    let n = 0; const k = el.querySelector('[data-ele]'); k.disabled = false;
    const tipp = () => { n++; k.querySelector('b').textContent = n; k.classList.remove('schlag'); void k.offsetWidth; k.classList.add('schlag'); R.ton('klick'); };
    k.addEventListener('click', tipp);
    const d = 60000 * schnell(), u = el.querySelector('.at-uhr i'); requestAnimationFrame(() => requestAnimationFrame(() => { u.style.transition = 'width ' + d / 1000 + 's linear'; u.style.width = '0%'; }));
    R.aufgabe('Nicht an den Elefanten denken! Taucht er auf: tippen.');
    await R.pause(d);
    k.removeEventListener('click', tipp); k.disabled = true; R.ton('pling');
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis"><b>' + n + (n === 1 ? ' Strich.' : ' Striche.') + '</b> ' + (n === 0 ? 'Respekt – das schafft fast niemand. Oder hast du geschummelt? 😉' : 'Fast allen geht es so. Wer einen Gedanken wegdrücken will, holt ihn genau dadurch zurück.') + '</div>' +
      R.fakt('In einem berühmten Versuch sollten Leute fünf Minuten lang nicht an einen weißen Bären denken. Sie dachten im Schnitt mehr als einmal pro Minute an ihn – und danach sogar öfter als andere.', 'Wegner et al., 1987, Journal of Personality and Social Psychology') +
      '<div class="kr-hinweis gut"><b>Darum gibt es drei bessere Wege:</b> 🧩 den Kopf beschäftigen · 🅿️ den Gedanken parken · 🗣 mit jemandem reden.</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies, was das zeigt. Dann tipp „Weiter“.');
    await R.warte(el, '[data-w="ok"]');
    return { striche: n };
  }

  // ---------- Teil 2: Der Kopf-Zirkel ----------
  async function zirkel() {
    R.hilfe('Drei Runden gegen die Uhr. Danach sagst du jedes Mal: Hattest du Platz für andere Gedanken?');
    await R.einmal('zirkel', { emoji: '🧩', titel: 'Der Kopf-Zirkel', punkte: ['Drei schnelle Runden: Zahlen-Jagd, Blau-Jagd, 100 minus 3.', 'Es geht nicht um Punkte. Es geht um eine Frage:', 'Wenn der Kopf voll beschäftigt ist – hat das Kopfkino dann Pause?'] });
    const erg = {};
    // 1 Zahlen-Jagd: 20 bis 1 rückwärts tippen
    {
      const zahlen = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Kopf-Zirkel · 1 von 3 · Zahlen-Jagd</span><span class="qz-punkte sc-zeit">0,0 s</span></div><h2 class="kr-h2" data-vor>Tipp die Zahlen rückwärts: 20, 19, 18 … bis 1.</h2>' +
        '<div class="sc-raster">' + zahlen.map((z) => '<button type="button" class="sc-z" data-z="' + z + '">' + z + '</button>').join('') + '</div><p class="kr-leise sc-naechst">Nächste: <b>20</b></p><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp die Zahlen rückwärts: zuerst 20, dann 19, dann 18 … bis 1. So schnell du kannst.' });
      let soll = 20, fehler = 0; const t0 = performance.now();
      const uhr = setInterval(() => { el.querySelector('.sc-zeit').textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100);
      await new Promise((ok, nein) => {
        R.warte(el, '[data-w="nie"]').catch((e) => { clearInterval(uhr); nein(e); });
        el.addEventListener('click', (e) => { const b = e.target.closest('.sc-z:not([disabled])'); if (!b) return; if (+b.dataset.z === soll) { b.disabled = true; b.classList.add('weg'); soll--; R.ton('klick'); el.querySelector('.sc-naechst b').textContent = soll || '✓'; if (!soll) ok(); } else { fehler++; b.classList.add('kr-wackelt'); setTimeout(() => b.classList.remove('kr-wackelt'), 400); R.ton('falsch'); } });
      });
      clearInterval(uhr);
      const sek = Math.round((performance.now() - t0) / 100) / 10;
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>' + String(sek).replace('.', ',') + ' Sekunden</b>' + (fehler ? ', ' + fehler + '× daneben' : ', ohne Fehler') + '.</div>';
      erg.jagd = { sek, fehler, platz: await platzFrage(el, 'Zahlen-Jagd') };
    }
    // 2 Blau-Jagd: blaue Dinge im Zimmer zählen
    {
      const FORMEN = ['●', '■', '▲', '◆', '★', '⬟'], FARBEN = ['#3e7bfa', '#ff5d73', '#ffd166', '#3ddc97', '#b48cff', '#ff9f43'];
      const nBlau = 5 + Math.floor(Math.random() * 5);   // 5–9 blaue, jedes Mal anders
      const dinge = Array.from({ length: 34 }, (_, i) => ({ f: FORMEN[Math.floor(Math.random() * FORMEN.length)], c: i < nBlau ? FARBEN[0] : FARBEN[1 + Math.floor(Math.random() * (FARBEN.length - 1))], x: 4 + Math.random() * 88, y: 6 + Math.random() * 82, s: 18 + Math.random() * 22 })).sort(() => Math.random() - 0.5);
      const blau = dinge.filter((d) => d.c === '#3e7bfa').length, versatz = Math.floor(Math.random() * 9);   // richtige Zahl nicht immer in der Mitte
      const el = R.seite('<span class="kr-kicker">Teil 2 · Kopf-Zirkel · 2 von 3 · Blau-Jagd</span><h2 class="kr-h2" data-vor>Zähl alle blauen Dinge. 20 Sekunden.</h2>' +
        '<div class="sc-bild">' + dinge.map((d) => '<span' + (d.c === '#3e7bfa' ? ' class="b"' : '') + ' style="left:' + d.x + '%;top:' + d.y + '%;color:' + d.c + ';font-size:' + d.s + 'px">' + d.f + '</span>').join('') + '</div><div class="at-uhr"><i></i></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Zähl im Kopf alle blauen Dinge im Bild. Nach 20 Sekunden fragt das Spiel nach deiner Zahl.' });
      const d = 20000 * schnell(), u = el.querySelector('.at-uhr i'); requestAnimationFrame(() => requestAnimationFrame(() => { u.style.transition = 'width ' + d / 1000 + 's linear'; u.style.width = '0%'; }));
      await R.pause(d);
      el.querySelector('.sc-bild').classList.add('zu');
      el.querySelector('.tk-rueck').innerHTML = '<h3 class="kt-frage">Wie viele blaue Dinge?</h3><div class="sc-zahlen">' + Array.from({ length: 9 }, (_, i) => blau - versatz + i).filter((x) => x >= 0).map((x) => '<button type="button" class="kr-chip" data-b="' + x + '">' + x + '</button>').join('') + '</div>';
      R.aufgabe('Tipp, wie viele blaue Dinge du gezählt hast.');
      const tipp = +(await R.warte(el, '.sc-zahlen [data-b]')).knopf.dataset.b;
      el.querySelector('.sc-bild').classList.remove('zu'); el.querySelector('.sc-bild').classList.add('aufloesung');
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (Math.abs(tipp - blau) <= 1 ? 'gut' : '') + '">Es waren <b>' + blau + '</b>. Du hattest ' + tipp + '. ' + (tipp === blau ? 'Genau!' : Math.abs(tipp - blau) <= 1 ? 'Fast genau.' : 'Gar nicht so leicht.') + '</div>';
      erg.blau = { tipp, blau, platz: await platzFrage(el, 'Blau-Jagd') };
    }
    // 3 100 minus 3
    {
      const el = R.seite('<span class="kr-kicker">Teil 2 · Kopf-Zirkel · 3 von 3 · Wie Mia</span><h2 class="kr-h2" data-vor>Von 100 rückwärts in Dreierschritten – bis 70.</h2><p class="kr-lead" data-vor>100, 97, … Tipp jedes Mal die richtige nächste Zahl.</p>' +
        '<div class="sc-kette"><b>100</b></div><div class="sc-wahl"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Rechne immer minus 3 und tipp die richtige nächste Zahl. Von 100 bis 70.' });
      let z = 100, fehler = 0;
      while (z > 70) {
        const r = z - 3, opt = [r, r + 1, r - 1, r - 2].sort(() => Math.random() - 0.5);
        el.querySelector('.sc-wahl').innerHTML = opt.map((o) => '<button type="button" class="kr-chip" data-m="' + o + '">' + o + '</button>').join('');
        const w = +(await R.warte(el, '.sc-wahl [data-m]')).knopf.dataset.m;
        if (w === r) { z = r; el.querySelector('.sc-kette').insertAdjacentHTML('beforeend', '<b>' + z + '</b>'); R.ton('klick'); }
        else { fehler++; R.ton('falsch'); el.querySelector('.sc-wahl').classList.add('kr-wackelt'); setTimeout(() => el.querySelector('.sc-wahl') && el.querySelector('.sc-wahl').classList.remove('kr-wackelt'), 400); }
      }
      el.querySelector('.sc-wahl').innerHTML = '';
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>Bei 70 angekommen</b>' + (fehler ? ' – ' + fehler + '× verrechnet. Macht nichts: Weiterzählen ist der Trick.' : ' – ohne Fehler.') + '</div>';
      erg.minus3 = { fehler, platz: await platzFrage(el, '100 minus 3') };
    }
    const voll = ['jagd', 'blau', 'minus3'].filter((k) => erg[k].platz !== 'ja').length;
    const el = R.seite('<span class="kr-kicker">Teil 2 · Kopf-Zirkel · Auswertung</span><h2 class="kr-h2" data-vor>Bei ' + voll + ' von 3 Runden war kaum Platz für anderes.</h2>' +
      '<p class="kr-lead" data-vor>Genau das ist der Trick: Ein voll beschäftigter Kopf hat keinen Platz für das Kopfkino. Das klappt auch nachts im Bett – ohne Handy.</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Lies die Auswertung. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { ...erg, voll };
  }

  // ---------- Teil 3: Mias Nacht und dein Parkschein ----------
  async function nacht() {
    R.hilfe('Mia kann nicht schlafen. Wähl, was sie tut. Jede Wahl kostet Zeit. Füll den Schlaf-Balken, bevor die Uhr 1:00 zeigt.');
    await R.einmal('mia', { emoji: '🌙', titel: 'Mias Nacht', punkte: ['Es ist 23:30. Mia liegt im Bett. Morgen hat sie ein schwieriges Gespräch mit ihrer Schwester.', 'Wähl, was Mia tut. Jede Wahl kostet Zeit.', 'Ziel: Der Schlaf-Balken ist voll, bevor die Uhr 1:00 zeigt.'] });
    let min = 23 * 60 + 30, schlaf = 15; const wahl = [];
    const uhr = () => { const m = min % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
    const el = R.seite('<span class="kr-kicker">Teil 3 · Mias Nacht</span><div class="sc-zimmer"><div class="sc-uhr">' + uhr() + '</div><div class="sc-mia">🛏<small>„Was, wenn sie wieder schreit? Was sag ich dann? Und wenn …“</small></div><div class="sc-schlaf"><small>Schlaf</small><div><i style="width:' + schlaf + '%"></i></div></div></div>' +
      '<h3 class="kt-frage">Was tut Mia?</h3><div class="kr-raster sc-nacht">' + NACHT.map((n) => '<button type="button" class="kr-wahl" data-w="' + n.id + '"><span class="sy">' + n.sy + '</span><b>' + esc(n.t) + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wähl, was Mia tut. Ziel: Schlaf-Balken voll, bevor es 1:00 ist.' });
    while (schlaf < 100 && min < 25 * 60) {
      const id = (await R.warte(el, '.sc-nacht [data-w]:not([disabled])')).w;
      const n = NACHT.find((x) => x.id === id); wahl.push(id);
      min += n.min; schlaf = Math.max(0, Math.min(100, schlaf + n.schlaf));
      const b = el.querySelector('.sc-nacht [data-w="' + id + '"]'); b.disabled = true; b.classList.add(n.weg === 'falle' ? 'falle' : 'gewaehlt');
      el.querySelector('.sc-uhr').textContent = uhr(); el.querySelector('.sc-uhr').classList.toggle('spaet', min >= 24 * 60 + 30);
      el.querySelector('.sc-schlaf i').style.width = schlaf + '%';
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (n.weg === 'falle' ? 'schlecht' : 'gut') + '">' + n.sy + ' ' + esc(n.text) + ' <small>(' + (n.weg === 'falle' ? 'kostet ' : 'dauert ') + n.min + ' Min.)</small></div>';
      R.ton(n.weg === 'falle' ? 'falsch' : 'pling');
      if (schlaf < 100 && min < 25 * 60) R.aufgabe('Es ist ' + uhr() + '. Was tut Mia jetzt?');
    }
    const geschafft = schlaf >= 100 && min <= 25 * 60;
    el.querySelectorAll('.sc-nacht .kr-wahl').forEach((b) => { b.disabled = true; });
    el.querySelector('.sc-mia').innerHTML = geschafft ? '😴<small>Mia schläft. Um ' + uhr() + '.</small>' : '😩<small>1:00. Mia ist immer noch wach.</small>';
    el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (geschafft ? 'gut' : '') + '">' + (geschafft ? '✓ <b>Mia schläft um ' + uhr() + ' – vor 1:00.</b> ' : '<b>Mia ist um 1:00 noch wach.</b> Die Fallen (Handy, Wegdrücken, Grübeln) kosten viel Zeit und bringen keinen Schlaf. ') + 'Was am besten gewirkt hat: Kopf beschäftigen, Gedanken parken, ein Plan fürs Reden.</div>' +
      R.fakt('Wer vor dem Schlafen fünf Minuten lang aufschreibt, was morgen zu tun ist, schläft schneller ein – in einem Schlaflabor im Schnitt etwa neun Minuten schneller.', 'Scullin et al., 2018, Journal of Experimental Psychology: General'));
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Mein Parkschein ➜</button>';
    R.aufgabe('Lies, wie Mias Nacht ausgeht. Dann tipp „Mein Parkschein“.');
    R.ton(geschafft ? 'melodie2' : 'klick');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    // Parkschein
    const P = stand.park = stand.park || { was: '', wann: '', wer: '' };
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Dein Parkschein</span><h2 class="kr-h2" data-vor>Was auf dem Zettel steht, muss der Kopf nachts nicht festhalten.</h2>' +
      '<div class="sc-ticket"><div class="sc-ticket-kopf">🅿️ PARKSCHEIN · Gedanken</div>' +
      '<label>Was dreht?<input type="text" class="kr-feld" data-p="was" maxlength="60" placeholder="Ein Stichwort reicht – Mias Gedanke oder deiner" value="' + esc(P.was) + '"></label>' +
      '<label>Wann kümmere ich mich darum?<div class="kr-chips sc-wann">' + ['morgen früh', 'morgen in der Pause', 'morgen nach der Schule', 'am Wochenende'].map((w) => '<button type="button" class="kr-chip ' + (P.wann === w ? 'an' : '') + '" data-wann="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</div></label>' +
      '<label>Wer kann helfen?<input type="text" class="kr-feld" data-p="wer" maxlength="40" placeholder="z. B. meine Schwester, Herr Kuedes, ein Freund" value="' + esc(P.wer) + '"></label></div>' +
      '<p class="kr-leise">🔒 Dein Parkschein ist nur für dich. Die Lehrperson sieht nur, <i>dass</i> du einen geschrieben hast – nicht, was draufsteht.</p><p class="kr-leise">Was nicht bis morgen warten kann, gehört zu einem Menschen – ' + HILFE_NUMMERN.filter((h) => h[0] === '116 111' || h[0] === '112').map((h) => '<b>' + h[0] + '</b>').join(' oder ') + '.</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Geparkt ➜</button></div>', { schmal: true, aufgabe: 'Füll deinen Parkschein aus: was dreht, wann du dich darum kümmerst, wer helfen kann. Dann „Geparkt“.' });
    el2.addEventListener('keydown', (e) => e.stopPropagation());
    el2.addEventListener('input', (e) => { const t = e.target.closest('[data-p]'); if (t) { P[t.dataset.p] = t.value; sichern(); } });
    el2.addEventListener('click', (e) => { const b = e.target.closest('[data-wann]'); if (!b) return; P.wann = b.dataset.wann; el2.querySelectorAll('[data-wann]').forEach((x) => x.classList.toggle('an', x === b)); R.ton('klick'); sichern(); });
    await R.warte(el2, '[data-w="ok"]');
    return { wahl, geschafft, uhr: uhr(), park: !!(P.was.trim() && P.wann) };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const e = (T().elefant || {}).erg, z = (T().zirkel || {}).erg, n = (T().nacht || {}).erg;
    return [
      { t: '🐘 Elefant gezählt', ja: !!e, x: e ? e.striche + ' Striche in einer Minute' : '' },
      { t: '🧩 Kopf-Zirkel gespielt', ja: !!z, x: z ? 'bei ' + z.voll + ' von 3 Runden kein Platz fürs Kopfkino – ehrlich gesagt' : '' },
      { t: '🅿️ Geparkt', ja: !!n && n.geschafft && n.park, x: n ? (n.geschafft ? 'Mia schläft um ' + n.uhr : 'Mia noch wach') + (n.park ? ', Parkschein geschrieben' : '') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: { wann: true } };
    await fragenSeite(R, { kicker: 'Mein Kopfkino', titel: 'Zum Schluss', a, fragen: [
      { id: 'wann', titel: 'Wann dreht dein Kopf am meisten?', art: 'chips', optionen: [{ w: 'bett', t: 'abends im Bett' }, { w: 'schule', t: 'in der Schule' }, { w: 'streit', t: 'nach Streit' }, { w: 'pruefung', t: 'vor Prüfungen' }, { w: 'nie', t: 'fast nie' }] },
      { id: 'zuerst', titel: 'Was probierst du dann zuerst?', art: 'chips', optionen: [{ w: 'zaehlen', t: '🔢 rückwärts zählen' }, { w: 'park', t: '🅿️ Parkschein schreiben' }, { w: 'reden', t: '🗣 mit jemandem reden' }, { w: 'blau', t: '🔵 blaue Dinge zählen' }] },
    ], knopf: 'Mein Parkschein ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Parkschein', datei: 'Mein-Parkschein', qrText: qrText(), text: 'Heute Abend neben das Bett legen. Mit drei leeren Parkscheinen für die nächsten Nächte.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'wann', titel: 'Mein Kopf dreht am meisten', wert: ok(a.wann) ? ({ bett: 'abends im Bett', schule: 'in der Schule', streit: 'nach Streit', pruefung: 'vor Prüfungen', nie: 'fast nie' })[a.wann] : '' },
      { id: 'zuerst', titel: 'Dann probiere ich zuerst', wert: ok(a.zuerst) ? ({ zaehlen: 'rückwärts zählen', park: 'Parkschein schreiben', reden: 'mit jemandem reden', blau: 'blaue Dinge zählen' })[a.zuerst] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Parkschein', unter: 'REAL TALK #03 · Stunde 4 · Kopfkino', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7cc7ff', a2: '#5a6cff' });
    const L0 = 70, B = BLATT_B - 140, P = stand.park || {};
    const ticket = (x, y, w, h, voll) => {
      c.fillStyle = '#fffbe6'; rund(c, x, y, w, h, 18); c.fill(); c.strokeStyle = '#1d2233'; c.lineWidth = 3; rund(c, x, y, w, h, 18); c.stroke();
      c.fillStyle = '#3e7bfa'; rund(c, x, y, w, 60, 18); c.fill(); c.fillRect(x, y + 30, w, 30);
      schrift(c, 26, 1000, '#ffffff'); c.fillText('🅿️ PARKSCHEIN · Gedanken', x + 22, y + 41);
      const zeilen = [['Was dreht?', voll ? P.was : ''], ['Wann kümmere ich mich darum?', voll ? P.wann : ''], ['Wer kann helfen?', voll ? P.wer : '']];
      zeilen.forEach(([t, v], i) => { const yy = y + 100 + i * ((h - 120) / 3); schrift(c, 17, 900, '#8a90a2'); c.fillText(t.toUpperCase(), x + 22, yy); c.strokeStyle = '#c9cede'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 22, yy + 42); c.lineTo(x + w - 22, yy + 42); c.stroke(); if (v) { schrift(c, 26, 800, '#1d2233'); umbruch(c, v, x + 22, yy + 34, w - 44, 30, 1); } });
    };
    ticket(L0, 240, B, 380, true);
    let y = 660;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 32, B, 30, 1) + 12; });
    y += 10;
    schrift(c, 18, 800, '#8a90a2'); c.fillText('✂ Leere Parkscheine für die nächsten Nächte', L0, y); y += 20;
    const w2 = (B - 40) / 3;
    for (let i = 0; i < 3; i++) ticket(L0 + i * (w2 + 20), y, w2, 330, false);
    y += 370;
    schrift(c, 20, 800, '#1d2233'); umbruch(c, 'Was nicht bis morgen warten kann, gehört zu einem Menschen: 116 111 (Kinder- und Jugendtelefon) · im Notfall 112.', L0, Math.min(y, BLATT_H - 90), B, 28, 2);
    fuss(c, 'Annexe Junglinster · REAL TALK #03 · Kopf beschäftigen, parken, reden · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const P = stand.park || {}; const { liste } = felder(); return ['MEIN PARKSCHEIN' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Was dreht: ' + (P.was || ''), 'Wann: ' + (P.wann || ''), 'Wer hilft: ' + (P.wer || ''), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const e = (T().elefant || {}).erg, z = (T().zirkel || {}).erg, n = (T().nacht || {}).erg, P = stand.park || {};
    const ab = abzeichen(), { liste } = felder();
    const PL = { ja: 'viel Platz', kaum: 'kaum Platz', nein: 'kein Platz' };
    const lehrer = [
      ['Blauer Elefant', e ? e.striche + ' Striche in einer Minute' : '–'],
      ['Kopf-Zirkel', z ? 'Zahlen-Jagd ' + String(z.jagd.sek).replace('.', ',') + ' s (' + PL[z.jagd.platz] + ') · Blau ' + z.blau.tipp + '/' + z.blau.blau + ' (' + PL[z.blau.platz] + ') · 100−3 (' + PL[z.minus3.platz] + ')' : '–'],
      ['Mias Nacht', n ? n.wahl.map((x) => NACHT.find((q) => q.id === x).t).join(' → ') + ' · ' + (n.geschafft ? 'schläft um ' + n.uhr : 'um 1:00 noch wach') : '–'],
      ['Parkschein', P.was ? 'ausgefüllt (Inhalt bleibt privat)' + (P.wann ? ' · kümmert sich ' + P.wann : '') : 'nicht ausgefüllt'],
      ['Probiert zuerst', ((liste.find((x) => x.id === 'zuerst') || {}).zeigen && liste.find((x) => x.id === 'zuerst').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: [['Parkschein:', P.was ? 'geschrieben 🔒' : ''], ...liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert])], fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🌙', kicker: 'REAL TALK #03 · Stunde 4 · Kopfkino', titel: 'Gedanken parken', text: 'Wegdrücken macht Gedanken stärker. Du testest es am blauen Elefanten, beschäftigst deinen Kopf gegen die Uhr – und bringst Mia vor 1:00 zum Schlafen.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '⛵ Papierschiff-Hut verdient' : 'alle drei = Papierschiff-Hut'); } },
      teile: [
        { id: 'elefant', t: 'Der blaue Elefant', sy: '🐘', x: 'Eine Minute NICHT an ihn denken.', lauf: elefant, marke: (e) => e.striche + ' Striche' },
        { id: 'zirkel', t: 'Der Kopf-Zirkel', sy: '🧩', x: 'Drei Runden gegen die Uhr.', lauf: zirkel, marke: (e) => e.voll + '/3 voll' },
        { id: 'nacht', t: 'Mias Nacht', sy: '🌙', x: 'Bring Mia vor 1:00 zum Schlafen – dann dein Parkschein.', lauf: nacht, marke: (e) => (e.geschafft ? '😴 ' + e.uhr : 'noch wach') },
      ],
      schluss: { sy: '📄', t: 'Mein Parkschein', x: 'Zwei kurze Fragen, dann dein Parkschein zum Mitnehmen.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
