// Zwickmühlen-Ecken (25.12.2026): Brücke von den einzelnen iPads zurück in die Klasse. Ein Gerät an der Tafel, etwa 10 Minuten.
// Dieselbe Zwickmühle wie im Kapitel: Jeder geht in eine Ecke, dann kommt die Wechsel-Frage, dann zeigt das Bild, wer sich bewegt hat.
// Es werden nur Zahlen angetippt und nichts gespeichert. Es gibt keine richtige Antwort und keine Punkte.
import { esc } from '../kurs/rahmen.js';
import { KOMPASS_HEFTE } from '../kurs/kompass-daten.js';
import { ZWICK } from '../kurs/zwick-daten.js';

const BU = ['A', 'B', 'C', 'D'], FARBE = ['#3f8be0', '#e8883a', '#3fae72', '#9a6be0'];

export async function zwickEcken(G, { stand, sichern }) {
  let h = KOMPASS_HEFTE.some((x) => x[0] === stand.heft) ? stand.heft : '00';
  for (;;) {
    G.werte({});
    G.seite('<div class="kq ze"><h2 class="kq-f">Zwickmühlen-Ecken</h2><p class="kq-hin">Für die Tafel. Jede Ecke im Raum steht für eine Antwort. Es gibt keine richtige.</p>' +
      '<div class="kq-zeile"><b>Thema</b><select class="kq-heft">' + KOMPASS_HEFTE.map(([k, t]) => '<option value="' + k + '"' + (k === h ? ' selected' : '') + '>#' + k + ' ' + esc(t) + '</option>').join('') + '</select></div><div class="ze-wahl"></div>' +
      '<div class="tr-zwei"><button type="button" class="tr-btn" data-w="weg">Zurück</button></div></div>');
    const liste = () => { const da = stand.da || {}; G.feld.querySelector('.ze-wahl').innerHTML = [1, 2, 3, 4].map((n) => { const c = 'KP' + h + '-' + n, z = ZWICK[c]; return z ? '<button type="button" data-w="' + c + '"><small>Kapitel ' + n + (da[c] ? ' · ✓' : '') + '</small><b>' + esc(z.kurz) + '</b></button>' : ''; }).join(''); };
    const s = G.feld.querySelector('select'); s.onchange = () => { h = stand.heft = s.value; sichern(); liste(); }; liste();
    const c = await G.wahl(); if (c === 'weg') return true;
    await eine(G, ZWICK[c]); (stand.da = stand.da || {})[c] = 1; sichern();
  }
}

async function eine(G, z) {
  const ant = z.o.map((o) => o[0]).concat('Ich habe eine andere Idee.');
  // Zählen: auf die Ecke tippen = eine Person mehr, − = eine weniger
  const zaehlen = async (start, oben, knopf) => {
    const n = start.slice();
    G.seite('<div class="kq ze">' + oben + '<div class="ze-ecken">' + ant.map((a, i) => '<div style="--e:' + FARBE[i] + '"><button type="button" class="ze-ecke" data-w="+' + i + '"><i>' + BU[i] + '</i><span>' + esc(a) + '</span><strong>' + n[i] + '</strong></button><button type="button" class="ze-minus" data-w="-' + i + '" aria-label="weniger">−</button></div>').join('') + '</div>' +
      '<div class="kq-unten"><button type="button" class="tr-btn haupt" data-w="los">' + knopf + '</button></div></div>');
    for (;;) { const w = await G.wahl(); if (w === 'los') return n; const i = Number(w[1]); n[i] = Math.max(0, Math.min(40, n[i] + (w[0] === '+' ? 1 : -1))); G.feld.querySelectorAll('.ze-ecke strong')[i].textContent = n[i]; }
  };
  const sit = '<p class="kq-kopf">' + esc(z.kurz) + '</p><h2 class="kq-f">' + esc(z.text) + '</h2>';
  const vor = await zaehlen([0, 0, 0, 0], sit + '<p class="kq-hin">Erst still entscheiden. Dann geht jeder in seine Ecke und sagt einen Satz: <b>Warum stehe ich hier?</b><br>Eine Person tippt für jeden auf die Ecke.</p>', 'Wechsel-Frage');
  const nach = await zaehlen(vor, '<p class="kq-kopf">' + esc(z.kurz) + '</p><h2 class="kq-f ze-wenn">' + esc(z.wechsel) + '</h2><p class="kq-hin">Wer jetzt anders denkt, wechselt die Ecke. Passt die Zahlen an.</p>', 'Vergleichen');
  const max = Math.max(1, ...vor, ...nach), summe = nach.reduce((a, b) => a + b, 0), weg = Math.ceil(vor.reduce((a, v, i) => a + Math.abs(v - nach[i]), 0) / 2);
  const balken = (v, art) => '<div class="ze-b ' + art + '"><i style="width:' + Math.round(v / max * 100) + '%"></i><em>' + v + '</em></div>';
  G.ton('fertig');
  G.seite('<div class="kq ze"><p class="kq-kopf">' + esc(z.kurz) + '</p><h2 class="kq-f">' + (weg ? 'Die Ecken haben sich verändert.' : 'Alle Ecken sind gleich geblieben.') + '</h2>' +
    (summe ? '<div class="ze-tab"><div class="ze-leg"><span class="vor">vorher</span><span class="nach">nach der Wechsel-Frage</span></div>' : '<div class="ze-tab">') + ant.map((a, i) => '<div class="ze-z" style="--e:' + FARBE[i] + '"><i>' + BU[i] + '</i><div><b>' + esc(a) + '</b>' + (z.o[i] ? '<small>Was es kostet: ' + esc(z.o[i][1]) + '</small>' : '') + '</div>' + (summe ? '<div class="ze-bs">' + balken(vor[i], 'vor') + balken(nach[i], 'nach') + '</div>' : '') + '</div>').join('') + '</div>' +
    '<div class="ze-werte"><span>' + z.w[0].map(esc).join(' ') + '</span><b>oder</b><span>' + z.w[1].map(esc).join(' ') + '</span></div>' +
    '<ol class="ze-fragen"><li>' + (weg ? 'Wer hat gewechselt? Was hat dich umgestimmt?' : 'Was müsste passieren, damit du wechselst?') + '</li><li>Was war dir wichtiger?</li><li>Wie könnte man beides schützen?</li></ol>' +
    '<div class="kq-unten"><button type="button" class="tr-btn haupt" data-w="fertig">Fertig</button></div></div>');
  await G.wahl();
}
