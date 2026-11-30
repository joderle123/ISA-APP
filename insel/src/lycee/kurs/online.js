// ONLINE-2 „Nur für mich“ – REAL TALK #07, Stunde 2 „Für immer online“. Auftrag 29.11.2026.
// Die Stunde: Was passiert mit dem, was du einmal geschickt hast? Die Versteck-Kette (eine Kopie bleibt immer irgendwo).
// Jana wird beim Zocken angeschrieben: „Nur für mich.“ – „Vertraust du mir nicht?“ Druck oder normale Bitte? Bevor ich
// sende: Wem gehört das? Was könnte jemand damit machen? Die Handgriffe: Screenshot, blockieren, melden, jemandem zeigen.
// Wer ein Bild weitergibt, hat etwas falsch gemacht – nicht die Person auf dem Bild. Das Spiel macht daraus:
//   1 Die Versteck-Kette – dein Bild geht an eine Person. Hol alle Kopien zurück, bevor die Zeit um ist. Dann: Bevor ich sende.
//   2 Janas Chat – drei Wochen in einem Spiele-Chat. Okay oder Druck? Und was macht Jana jetzt?
//   3 Die Handgriffe – eine Drohung kommt an. Du machst die vier Handgriffe auf dem Handy – ohne zu antworten.
// Fakt: Whittle et al. 2013 (Aggression and Violent Behavior) – Grooming beginnt oft freundlich (Komplimente, Geschenke,
// zuhören), dann kommen Geheimhaltung und Druck.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'ONLINE-2';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
export const SENDEN = [
  { t: 'ein lustiges Foto von einem Freund – ungefragt', r: 'nicht', x: 'Das Foto gehört auch deinem Freund. Erst fragen.' },
  { t: 'ein Foto von meinem Essen', r: 'ich', x: 'Gehört dir, und keiner kann damit etwas Schlimmes anfangen.' },
  { t: 'ein Selfie, auf dem man meine Schule erkennt', r: 'kommt', x: 'Dann weiß jeder, wo du morgens bist. Kommt darauf an, wer es sieht.' },
  { t: 'meinen Standort an jemanden aus dem Netz', r: 'nicht', x: 'Jemand, den du nur online kennst, weiß dann, wo du bist.' },
  { t: 'einen Screenshot aus einem privaten Chat', r: 'nicht', x: 'Der Chat gehört auch den anderen. Die haben ihn nicht für alle geschrieben.' },
  { t: 'ein Meme', r: 'ich', x: 'Meistens okay – solange niemand darauf fertiggemacht wird.' },
];
export const SAETZE = [
  ['„Vertraust du mir nicht?“', 'druck'], ['„Schickst du mir die Hausaufgaben?“', 'okay'], ['„Wenn du mich magst, machst du das.“', 'druck'], ['„Schick mal ein Foto vom Konzert!“', 'okay'],
  ['„Dachte, du bist anders.“', 'druck'], ['„Okay, dann nicht. Alles gut.“', 'okay'], ['„Ich sag’s sonst allen.“', 'druck'], ['„Darf ich das posten?“', 'okay'],
];
const CHAT = [
  ['Woche 1', 'Nox_14', 'gg 😂 du spielst echt gut. Wie alt bist du? Ich bin 14.'],
  ['Woche 1', 'Jana', 'Danke 😊 13.'],
  ['Woche 2', 'Nox_14', 'Mit dir zocken ist das Beste am Tag. Die anderen verstehen mich nicht so wie du.'],
  ['Woche 2', 'Nox_14', '🎁 Hab dir den Drachen-Skin geschenkt!'],
  ['Woche 3', 'Nox_14', 'Schick mal ein Foto von dir. Nur für mich. Sag’s keinem, okay?'],
  ['Woche 3', 'Jana', 'hm … weiß nicht'],
  ['Woche 3', 'Nox_14', 'Vertraust du mir nicht? Andere machen das auch.'],
  ['Woche 3', 'Nox_14', 'Schade. Dachte, du bist anders.'],
];
export const WARN = [['geschenk', 'ein Geschenk nach kurzer Zeit', true], ['nur', '„Nur für mich. Sag’s keinem.“', true], ['verstehen', '„Die anderen verstehen mich nicht so wie du.“', true], ['schuld', '„Dachte, du bist anders.“ – Schuldgefühl', true], ['gg', '„gg, du spielst gut“', false]];
export const TUN = [['stopp', 'nichts schicken, Screenshot, blockieren, jemandem zeigen', 'r'], ['ohne', 'ein Foto ohne Gesicht schicken', 'g'], ['reden', 'mit ihm diskutieren', 'g']];
const GRIFFE = [['screenshot', '📸', 'Screenshot'], ['blockieren', '🚫', 'Blockieren'], ['melden', '🚩', 'Melden'], ['zeigen', '🤝', 'Jemandem zeigen']];
const NPC = ['Lea', 'Malik', 'Tom', 'Ben'];
const FRAGEN_GRUPPE = ['Wie klingt Druck – und wie klingt eine normale Bitte?', 'Was würdet ihr einer Freundin sagen, wenn ein Bild von ihr herumgeht?', 'Wem würdest du es zuerst zeigen?'];

export function onlineSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Die Versteck-Kette ----------
  async function kette() {
    R.hilfe('Du schickst ein lustiges Bild an eine Person. Dann wandert es weiter. Tipp jede Kopie an, um sie zu löschen – 10 Sekunden lang.');
    await R.einmal('kette', { emoji: '🔗', titel: 'Die Versteck-Kette', punkte: ['Du schickst ein lustiges Bild – nur an eine Person.', 'Dann tauchen Kopien auf. Tipp jede Kopie an, um sie zu löschen.', 'Du hast 10 Sekunden. Schaffst du es, alle zurückzuholen?'] });
    const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 1 · Die Versteck-Kette</span><span class="qz-punkte on-zeit">10 s</span></div><div class="on-bild">🤡<small>Dein Foto mit Clownsnase</small></div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="senden">📤 An eine Person schicken</button></div><div class="on-feld"></div><div class="on-stand"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp „An eine Person schicken“. Dann tipp jede Kopie an, die auftaucht.' });
    await R.warte(el, '[data-w="senden"]');
    el.querySelector('[data-w="senden"]').disabled = true;
    R.aufgabe('Schnell! Tipp jede Kopie an, um sie zu löschen.');
    const feld = el.querySelector('.on-feld'), standEl = el.querySelector('.on-stand');
    let kopien = 0, geloescht = 0, versteckt = 0, laeuft = true;
    const dauer = 10000 * schnell(), t0 = performance.now();
    const neu = () => {
      if (!laeuft) return; kopien++;
      const k = document.createElement('button'); k.type = 'button'; k.className = 'on-kopie'; k.textContent = '🤡'; k.style.left = (5 + Math.random() * 82) + '%'; k.style.top = (4 + Math.random() * 70) + '%';
      const heimlich = kopien === 4;
      k.addEventListener('click', () => { if (!laeuft || k.disabled) return; k.disabled = true; k.classList.add('weg'); geloescht++; R.ton('klack'); standEl.textContent = '🗑 ' + geloescht + ' gelöscht · ' + (kopien - geloescht) + ' noch da'; setTimeout(() => k.remove(), 250); });
      if (heimlich) { setTimeout(() => { if (k.isConnected && !k.disabled) { k.disabled = true; k.classList.add('versteckt'); versteckt++; k.textContent = '📸'; } }, 700 * schnell() + 60); }
      feld.appendChild(k); standEl.textContent = '🗑 ' + geloescht + ' gelöscht · ' + (kopien - geloescht) + ' noch da';
    };
    let tempo = 900;
    const spawn = () => { if (!laeuft) return; neu(); if (Math.random() < 0.5) neu(); tempo = Math.max(250, tempo * 0.85); setTimeout(spawn, tempo * schnell()); };
    spawn();
    const zeit = el.querySelector('.on-zeit');
    const iv = setInterval(() => { zeit.textContent = Math.max(0, Math.ceil((dauer - (performance.now() - t0)) / 1000 / schnell())) + ' s'; }, 200);
    await R.pause(dauer);
    laeuft = false; clearInterval(iv); zeit.textContent = '0 s';
    feld.querySelectorAll('.on-kopie').forEach((k) => { k.disabled = true; });
    const rest = kopien - geloescht;
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis schlecht">⏱ <b>' + geloescht + ' von ' + kopien + ' Kopien gelöscht.</b> ' + rest + ' sind noch da – ' + (versteckt ? 'und eine hat jemand als Screenshot eingesteckt. Die findest du nie.' : 'und irgendwo gibt es immer einen Screenshot.') + ' <b>Was einmal geschickt ist, holst du nicht mehr zurück.</b></div>';
    R.ton('falsch');
    await weiter(el, 'Bevor ich sende ➜');
    // Bevor ich sende
    await R.einmal('bevor', { emoji: '🤔', titel: 'Bevor ich sende', punkte: ['Vor dem Senden zwei Fragen: Wem gehört das? Und was könnte jemand damit machen?', 'Sechs Sende-Karten. Leg deine Münze: sende ich, kommt darauf an, lieber nicht.'] });
    const erg = [];
    for (const k of SENDEN) {
      const el2 = R.seite('<span class="kr-kicker">Teil 1 · Bevor ich sende · ' + (erg.length + 1) + ' von 6</span><div class="on-karte"><small>Ich schicke …</small><p>' + esc(k.t) + '</p></div>' +
        '<div class="kr-raster on-send"><button type="button" class="kr-wahl" data-w="ich"><span class="sy">📤</span><b>sende ich</b></button><button type="button" class="kr-wahl" data-w="kommt"><span class="sy">🤔</span><b>kommt darauf an</b></button><button type="button" class="kr-wahl" data-w="nicht"><span class="sy">✋</span><b>lieber nicht</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Würdest du das schicken? Leg deine Münze.' });
      const w = (await R.warte(el2, '.on-send [data-w]')).w;
      el2.querySelectorAll('.on-send .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === k.r ? 'richtig' : b.dataset.w === w ? 'auch' : 'aus'); });
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (w === k.r ? 'gut' : '') + '"><b>Wem gehört das? Was könnte jemand damit machen?</b> ' + esc(k.x) + '</div>';
      R.ton(w === k.r ? 'pling' : 'klick');
      await weiter(el2, erg.length < 5 ? 'Nächste Karte ➜' : 'Weiter ➜');
      erg.push(w === k.r);
    }
    return { kopien, geloescht, senden: erg.filter(Boolean).length };
  }

  // ---------- Teil 2: Janas Chat ----------
  async function chat() {
    R.hilfe('Lies Janas Chat aus drei Wochen. Danach sortierst du acht Sätze: okay oder Druck.');
    const el = R.seite('<span class="kr-kicker">Teil 2 · Janas Chat</span><div class="gz-fall"><span class="sy">🎮</span><p data-vor>Beim Zocken schreibt Jana seit drei Wochen mit einem, der sagt, er ist 14.</p></div><div class="kt-handy on-chat"></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den Chat. Warte, bis er fertig ist.' });
    const c = el.querySelector('.on-chat'); let woche = '';
    for (const [w, wer, t] of CHAT) {
      if (w !== woche) { woche = w; c.insertAdjacentHTML('beforeend', '<div class="kt-blase tut"><b>' + esc(w) + '</b></div>'); }
      c.insertAdjacentHTML('beforeend', '<div class="kt-blase' + (wer === 'Jana' ? ' ich' : '') + '"><b>' + esc(wer) + '</b><p>' + esc(t) + '</p></div>'); c.scrollTop = 9999; R.ton('klick');
      await R.pause(650);
    }
    c.insertAdjacentHTML('beforeend', '<div class="kt-blase denkt"><b>💭 Jana</b><p>Mein Daumen liegt über der Kamera. In meinem Bauch ist ein Knoten. Den kenne ich.</p></div>'); c.scrollTop = 9999;
    el.querySelector('.tk-rueck').innerHTML = '<h3 class="kt-frage">Welche Warnzeichen siehst du? Tipp alle an.</h3><div class="kr-chips on-warn">' + WARN.map(([w, t]) => '<button type="button" class="kr-chip" data-k="' + w + '">' + esc(t) + '</button>').join('') + '</div><div class="on-wrueck"></div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button>';
    R.aufgabe('Tipp alle Warnzeichen an. Dann tipp „Prüfen“.');
    el.querySelector('.on-warn').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el, '[data-w="check"]');
    let warn = 0, warnF = 0;
    el.querySelectorAll('.on-warn [data-k]').forEach((b) => { const soll = WARN.find((x) => x[0] === b.dataset.k)[2], an = b.classList.contains('an'); b.disabled = true; b.classList.add(an ? (soll ? 'richtig' : 'falsch') : (soll ? 'auch' : 'aus')); if (an && soll) warn++; if (an && !soll) warnF++; });
    el.querySelector('.on-wrueck').innerHTML = '<div class="kr-hinweis ' + (warn >= 3 && !warnF ? 'gut' : '') + '"><b>' + warn + ' von 4 Warnzeichen.</b> Ein schnelles Geschenk, „nur für mich“, „nur du verstehst mich“ und Schuldgefühle. Und Janas Knoten im Bauch – <b>der ist auch ein Warnzeichen.</b> Ob er wirklich 14 ist, weiß niemand.</div>' +
      R.fakt('Forschende haben viele Fälle untersucht, in denen Erwachsene online Kinder ansprechen. Oft beginnt es freundlich: Komplimente, Geschenke, zuhören. Dann kommen Geheimhaltung („Sag’s keinem“) und Druck.', 'Whittle et al., 2013, Aggression and Violent Behavior');
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.ton('klack');
    await weiter(el, 'Okay oder Druck? ➜');
    await R.einmal('druck', { emoji: '⚖️', titel: 'Okay oder Druck?', punkte: ['Acht Sätze. Manche sind eine normale Bitte. Manche sind Druck.', 'Tipp „okay“ oder „Druck“.', 'Tipp: Eine Bitte kann man ablehnen, und dann ist es okay. Druck macht dir ein schlechtes Gefühl, wenn du Nein sagst.'] });
    let richtig = 0;
    for (let i = 0; i < SAETZE.length; i++) {
      const [t, r] = SAETZE[i];
      const el2 = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Okay oder Druck? · ' + (i + 1) + ' von 8</span><span class="qz-punkte">' + richtig + ' richtig</span></div><div class="on-karte"><p>' + esc(t) + '</p></div>' +
        '<div class="kr-raster on-od"><button type="button" class="kr-wahl" data-w="okay"><span class="sy">🙂</span><b>okay</b></button><button type="button" class="kr-wahl" data-w="druck"><span class="sy">😣</span><b>Druck</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Ist der Satz eine normale Bitte – oder Druck? Tipp deine Antwort.' });
      const w = (await R.warte(el2, '.on-od [data-w]')).w, ok = w === r;
      if (ok) richtig++;
      el2.querySelectorAll('.on-od .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === r ? 'richtig' : b.dataset.w === w ? 'falsch' : 'aus'); });
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ ' : '✗ ') + (r === 'druck' ? '<b>Druck.</b> Der Satz macht dir ein schlechtes Gefühl, wenn du Nein sagst.' + (/allen/.test(t) ? ' Das ist sogar eine Drohung.' : '') : '<b>Okay.</b> Eine normale Bitte – Nein sagen ist auch okay.') + '</div>';
      R.ton(ok ? 'pling' : 'falsch');
      await weiter(el2, i < 7 ? 'Nächster Satz ➜' : 'Weiter ➜');
    }
    const el3 = R.seite('<span class="kr-kicker">Teil 2 · Was macht Jana jetzt?</span><div class="kt-handy on-chat klein"><div class="kt-blase"><b>Nox_14</b><p>Schade. Dachte, du bist anders.</p></div></div>' +
      '<h3 class="kt-frage">Was macht Jana jetzt am besten?</h3><div class="kr-raster on-tun">' + TUN.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Was macht Jana jetzt am besten? Tipp deine Antwort.' });
    const tun = (await R.warte(el3, '.on-tun [data-w]')).w;
    el3.querySelectorAll('.on-tun .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'stopp' ? 'richtig' : b.dataset.w === tun ? 'falsch' : 'aus'); });
    el3.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (tun === 'stopp' ? 'gut' : 'schlecht') + '">' + (tun === 'stopp' ? '✓ Genau. ' : tun === 'ohne' ? '✗ Auch ohne Gesicht: Das Foto ist dann bei ihm – und er will mehr. ' : '✗ Diskutieren gibt ihm neue Chancen, Druck zu machen. ') + '<b>Nichts schicken, Screenshot, blockieren, jemandem zeigen.</b> Und wichtig: Wenn ein Bild weitergegeben wird, hat <b>der</b> etwas falsch gemacht, der es weitergibt – nicht die Person auf dem Bild.</div>';
    R.ton(tun === 'stopp' ? 'melodie2' : 'falsch');
    await weiter(el3, 'Weiter ➜');
    return { warn, warnF, richtig, tun };
  }

  // ---------- Teil 3: Die Handgriffe ----------
  async function handgriffe() {
    R.hilfe('Eine Drohung kommt an. Nicht antworten! Mach auf dem Handy die vier Handgriffe – in deiner Reihenfolge.');
    await R.einmal('griffe', { emoji: '🛡', titel: 'Die Handgriffe', punkte: ['Gleich kommt eine Drohung an.', 'Nicht diskutieren, nicht antworten.', 'Mach die vier Handgriffe auf dem Handy: Screenshot, Blockieren, Melden, jemandem zeigen. Die Reihenfolge wählst du.'] });
    const el = R.seite('<span class="kr-kicker">Teil 3 · Die Handgriffe</span><div class="on-handy"><div class="on-hkopf"><b>Unbekannt</b><button type="button" class="on-menue" data-m>⋮</button></div><div class="on-hchat"><div class="kt-blase"><b>Unbekannt</b><p>Schick mir das Foto. Sonst zeig ich allen, was du geschrieben hast.</p></div></div>' +
      '<div class="on-hmenue" hidden><button type="button" data-g="blockieren">🚫 Blockieren</button><button type="button" data-g="melden">🚩 Melden</button></div>' +
      '<div class="on-hfuss"><button type="button" class="on-seite" data-g="screenshot" title="Screenshot">📸 Screenshot</button><button type="button" class="on-antwort" data-g="antworten">✍️ Antworten …</button></div><div class="on-blitz"></div></div>' +
      '<div class="on-reihe">' + GRIFFE.map(([w, sy, t]) => '<div data-r="' + w + '"><span>' + sy + '</span><small>' + t + '</small><b></b></div>').join('') + '</div>' +
      '<div class="on-vertrauen" hidden><h3 class="kt-frage">Wem zeigst du es?</h3><div class="kr-raster on-wem"><button type="button" class="kr-wahl" data-w="vertrauen"><b>jemandem, dem ich vertraue</b></button><button type="button" class="kr-wahl" data-w="sepas"><b>Herrn Kuedes (SePAS)</b></button><button type="button" class="kr-wahl" data-w="telefon"><b>Kinder- und Jugendtelefon 116 111</b></button></div></div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn" data-g="zeigen">🤝 Jemandem zeigen</button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Mach die vier Handgriffe: Screenshot, Blockieren und Melden (im Menü ⋮), jemandem zeigen. Nicht antworten!' });
    const reihe = []; let geantwortet = false;
    await new Promise((fertigG) => {
      el.addEventListener('click', async (e) => {
        if (e.target.closest('[data-m]')) { el.querySelector('.on-hmenue').hidden = !el.querySelector('.on-hmenue').hidden; R.ton('klick'); return; }
        const g = e.target.closest('[data-g]'); if (!g || g.disabled) return;
        const art = g.dataset.g;
        if (art === 'antworten') { geantwortet = true; R.ton('falsch'); R.meldung('Nicht antworten! Jede Antwort gibt ihm neue Chancen für Druck.'); g.disabled = true; return; }
        if (reihe.includes(art)) return;
        if (art === 'screenshot') { const b = el.querySelector('.on-blitz'); b.classList.remove('an'); void b.offsetWidth; b.classList.add('an'); }
        if (art === 'blockieren') {
          el.querySelector('.on-hkopf b').textContent = 'Unbekannt · blockiert';
          if (!reihe.includes('screenshot')) {   // zu früh blockiert: der Chat ist weg – kein Beweis mehr
            el.querySelector('.on-hchat').innerHTML = '<div class="kt-blase tut"><b>System</b><p>Chat nicht mehr verfügbar.</p></div>';
            const sb = el.querySelector('[data-g="screenshot"]'); if (sb) sb.disabled = true;
            reihe.push('screenshot-verpasst'); const f = el.querySelector('[data-r="screenshot"]'); if (f) { f.classList.add('fertig'); f.querySelector('b').textContent = '✗'; }
            R.meldung('Zu spät für den Screenshot – der Chat ist weg. Darum: erst Screenshot, dann blockieren.');
          }
        }
        if (art === 'melden') el.querySelector('.on-hchat').insertAdjacentHTML('beforeend', '<div class="kt-blase tut"><b>System</b><p>Danke. Die Meldung wurde gesendet.</p></div>');
        if (art === 'zeigen') { g.disabled = true; el.querySelector('.on-vertrauen').hidden = false; R.aufgabe('Wem zeigst du es? Tipp eine Person.'); const w = (await R.warte(el, '.on-wem [data-w]')).w; el.querySelectorAll('.on-wem .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); }); stand.wem = w; R.aufgabe('Mach die restlichen Handgriffe.'); }
        reihe.push(art); g.disabled = true;
        const fach = el.querySelector('[data-r="' + art + '"]'); fach.classList.add('fertig'); fach.querySelector('b').textContent = reihe.length + '.';
        R.ton('pling');
        if (art === 'blockieren' || art === 'melden') el.querySelector('.on-hmenue').hidden = true;
        if (reihe.length === 4) fertigG();
      });
    });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (geantwortet || reihe.includes('screenshot-verpasst') ? '' : 'gut') + '">' + (reihe.includes('screenshot-verpasst') ? '<b>Der Beweis fehlt.</b> Du hast blockiert, bevor du einen Screenshot gemacht hast – danach war der Chat weg. Reihenfolge merken: <b>erst Screenshot, dann blockieren.</b> ' : geantwortet ? 'Fast. Du wolltest erst antworten – lass das beim nächsten Mal weg. ' : '✓ <b>Alle vier Handgriffe – ohne zu antworten.</b> ') + 'Deine Reihenfolge: ' + reihe.map((r) => (GRIFFE.find((x) => x[0] === r) || [0, 0, '✗ Screenshot verpasst'])[2]).join(' → ') + '. Alle vier gehören dazu. Tipp: Screenshot zuerst, dann ist der Beweis sicher.</div>' +
      '<div class="on-hilfe"><b>Hilfe, wenn etwas schiefgeht</b><p>SePAS in der Schule · BEE SECURE Helpline <b>8002 1234</b> · Kinder- und Jugendtelefon <b>116 111</b> · Polizei <b>113</b> · in Gefahr <b>112</b></p><small>Ein Bild, auf dem jemand nackt ist, nicht speichern und nicht weiterschicken – das kann strafbar sein. Screenshot vom Chat und vom Profil reicht als Beweis.</small></div>';
    R.ton(geantwortet ? 'klick' : 'melodie2');
    await weiter(el, 'Weiter ➜');
    return { reihe, geantwortet, ersterScreenshot: reihe[0] === 'screenshot', verpasst: reihe.includes('screenshot-verpasst'), wem: stand.wem };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const k = (T().kette || {}).erg, c = (T().chat || {}).erg, h = (T().handgriffe || {}).erg;
    return [
      { t: '📤 Bevor ich sende', ja: !!k && k.senden >= 4, x: k ? k.senden + ' von 6 Sende-Karten' : '' },
      { t: '🚩 Druck erkannt', ja: !!c && c.richtig >= 7 && c.tun === 'stopp' && c.warn >= 3, x: c ? c.richtig + ' von 8 Sätzen' : '' },
      { t: '🛡 Handgriffe', ja: !!h && h.reihe.length === 4 && !h.geantwortet, x: h ? (h.geantwortet ? 'wollte antworten' : 'alle vier, ohne Antwort') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Nur für mich', titel: 'Zum Schluss', a, fragen: [
      { id: 'zuerst', titel: 'Wenn bei mir etwas schiefgeht, sage ich es als Erstes:', art: 'chips', optionen: [{ w: 'vertrauen', t: 'jemandem, dem ich vertraue' }, { w: 'sepas', t: 'dem SePAS' }, { w: 'telefon', t: 'dem Jugendtelefon 116 111' }, { w: 'bee', t: 'BEE SECURE 8002 1234' }], privat: true },
      { id: 'fragen', titel: 'Fragst du ab jetzt, bevor du ein Foto von jemandem postest?', art: 'chips', optionen: [{ w: 'ja', t: 'ja' }, { w: 'manchmal', t: 'manchmal' }, { w: 'nein', t: 'nein' }] },
      { id: 'druck', titel: 'Welcher Druck-Satz ist am gemeinsten?', art: 'chips', optionen: SAETZE.filter((s) => s[1] === 'druck').map(([t], i) => ({ w: 'd' + i, t })) },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Nur für mich', datei: 'Nur-fuer-mich', qrText: qrText(), text: 'Zwei Fragen vor dem Senden – und vier Handgriffe, wenn es schiefgeht.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const druck = SAETZE.filter((s) => s[1] === 'druck');
    const liste = [
      { id: 'zuerst', titel: 'Als Erstes sage ich es', wert: ok(a.zuerst) ? ({ vertrauen: 'jemandem, dem ich vertraue', sepas: 'dem SePAS', telefon: 'dem Jugendtelefon 116 111', bee: 'BEE SECURE 8002 1234' })[a.zuerst] : '' },
      { id: 'fragen', titel: 'Ich frage vor dem Posten', wert: ok(a.fragen) ? ({ ja: 'ja', manchmal: 'manchmal', nein: 'nein' })[a.fragen] : '' },
      { id: 'druck', titel: 'Der gemeinste Druck-Satz', wert: ok(a.druck) ? (druck[+String(a.druck).slice(1)] || [''])[0] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Nur für mich', unter: 'REAL TALK #07 · Stunde 2 · Für immer online', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#c39bff', a2: '#ff8a8a' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    c.fillStyle = '#f1ecff'; rund(c, L0, y, B, 170, 22); c.fill();
    schrift(c, 21, 900, '#5b3a99'); c.fillText('BEVOR ICH SENDE: ZWEI FRAGEN', L0 + 26, y + 46);
    schrift(c, 30, 1000, '#1d2233'); c.fillText('1  Wem gehört das?', L0 + 26, y + 96); c.fillText('2  Was könnte jemand damit machen?', L0 + 26, y + 142);
    y += 210;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('WENN ES SCHIEFGEHT – NICHT ANTWORTEN, SONDERN:', L0, y); y += 18;
    const w4 = (B - 36) / 4;
    GRIFFE.forEach(([, sy, t], i) => { const xx = L0 + i * (w4 + 12); c.fillStyle = '#1d2233'; rund(c, xx, y, w4, 140, 18); c.fill(); c.font = '48px system-ui'; c.fillText(sy, xx + 18, y + 64); schrift(c, 22, 900, '#ffffff'); umbruch(c, t, xx + 18, y + 106, w4 - 30, 26, 2); });
    y += 180;
    schrift(c, 22, 700, '#4a5068'); y = umbruch(c, 'Druck klingt oft nett: „Vertraust du mir nicht?“ „Dachte, du bist anders.“ Eine echte Bitte kann man ablehnen, und dann ist es okay. Wer ein Bild weitergibt, hat etwas falsch gemacht – nicht die Person auf dem Bild.', L0, y + 10, B, 30, 4) + 26;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    y = Math.max(y + 10, BLATT_H - 300);
    c.fillStyle = '#fdecea'; rund(c, L0, y, B, 150, 20); c.fill();
    schrift(c, 19, 900, '#a3271a'); c.fillText('HILFE', L0 + 24, y + 40);
    schrift(c, 22, 800, '#1d2233'); c.fillText('SePAS in der Schule · BEE SECURE Helpline 8002 1234', L0 + 24, y + 80); c.fillText('Kinder- und Jugendtelefon 116 111 · Polizei 113 · in Gefahr 112', L0 + 24, y + 116);
    fuss(c, 'Annexe Junglinster · REAL TALK #07 · Für immer online · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['NUR FÜR MICH' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Vor dem Senden: Wem gehört das? Was könnte jemand damit machen?', 'Wenn es schiefgeht: nicht antworten – Screenshot, blockieren, melden, jemandem zeigen.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert), 'Hilfe: BEE SECURE 8002 1234 · 116 111 · Polizei 113 · 112'].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const k = (T().kette || {}).erg, c = (T().chat || {}).erg, h = (T().handgriffe || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Versteck-Kette', k ? k.geloescht + ' von ' + k.kopien + ' Kopien gelöscht' : '–'],
      ['Bevor ich sende', k ? k.senden + ' von 6 wie empfohlen' : '–'],
      ['Warnzeichen im Chat', c ? c.warn + ' von 4' + (c.warnF ? ' · ' + c.warnF + ' falsch' : '') : '–'],
      ['Okay oder Druck', c ? c.richtig + ' von 8 · Jana: ' + (TUN.find((x) => x[0] === c.tun) || [, '–'])[1] : '–'],
      ['Handgriffe', h ? h.reihe.map((r) => (GRIFFE.find((x) => x[0] === r) || [0, 0, '✗ Screenshot verpasst'])[2]).join(' → ') + (h.geantwortet ? ' · wollte antworten' : '') : '–'],
      ['Vor dem Posten fragen', ((liste.find((x) => x.id === 'fragen') || {}).zeigen && liste.find((x) => x.id === 'fragen').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🌙', kicker: 'REAL TALK #07 · Stunde 2 · Was passiert mit dem, was du geschickt hast?', titel: 'Nur für mich', text: 'Ein Bild an eine Person – und dann? Du versuchst, alle Kopien zurückzuholen, liest Janas Chat beim Zocken, erkennst Druck und machst die vier Handgriffe, wenn eine Drohung kommt.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🌙 Mütze „Mond“ verdient' : 'alle drei = Mütze „Mond“'); } },
      teile: [
        { id: 'kette', t: 'Die Versteck-Kette', sy: '🔗', x: 'Hol alle Kopien zurück. Dann: Bevor ich sende.', lauf: kette, marke: (e) => e.geloescht + '/' + e.kopien },
        { id: 'chat', t: 'Janas Chat', sy: '🎮', x: 'Drei Wochen, ein Wunsch: „Nur für mich.“', lauf: chat, marke: (e) => e.richtig + '/8' },
        { id: 'handgriffe', t: 'Die Handgriffe', sy: '🛡', x: 'Eine Drohung. Vier Handgriffe – ohne Antwort.', lauf: handgriffe, marke: (e) => (e.geantwortet ? '½' : '✓') },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
