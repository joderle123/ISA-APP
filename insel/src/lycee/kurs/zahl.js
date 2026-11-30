// ZAHL-100 „Das Thermometer“ – REAL TALK #03, Stunde 1 „Die Zahl“. Auftrag 29.11.2026.
// Die Stunde: Druck kann man messen – 0 bis 100. Grün bis 29, Gelb 30–69, Rot ab 70. Druck sammelt sich über den Tag,
// und ein kleiner Satz reicht, wenn man schon bei 70 ist (Finn und der Tisch). Das Spiel macht daraus:
//   1 Der Zonen-Check – acht Sätze: Grün, Gelb oder Rot? („Ganz still“ ist oft Gelb.)
//   2 Der Druck-Tag – zwei Runden mit dem Thermometer: erst nur Glück, dann mit drei Minus-Karten auf der Hand.
//   3 Finns Tag – zurückspulen: Wo war der billigste Moment, etwas zu tun?
// Fakten: Arnsten 2009 (Nature Reviews Neuroscience) – bei starkem Stress arbeitet der planende Teil des Gehirns schlechter.
//         Swami et al. 2022 (PLOS ONE) – hungrig sind Menschen im Alltag deutlich gereizter.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'ZAHL-100';
const zone = (z) => (z >= 70 ? 'rot' : z >= 30 ? 'gelb' : 'gruen');
const ZONE = { gruen: { t: 'Grün', farbe: '#3ddc97' }, gelb: { t: 'Gelb', farbe: '#ffd166' }, rot: { t: 'Rot', farbe: '#ff5d73' } };
export const ZONEN_CHECK = [
  { t: 'Ich kann noch Witze machen.', z: 'gruen' },
  { t: 'Ich höre nicht mehr, was jemand sagt.', z: 'rot' },
  { t: 'Ich werde ganz still.', z: 'gelb', warum: 'Viele denken: still = ruhig. Oft ist „ganz still“ aber Gelb – innen kocht es schon.' },
  { t: 'Ich kann noch fragen: „Was meinst du damit?“', z: 'gruen' },
  { t: 'Ich schreie, bevor ich nachdenke.', z: 'rot' },
  { t: 'Mein Kiefer ist hart, die Hände sind Fäuste.', z: 'gelb', warum: 'Der Körper meldet: Achtung, gleich Rot. Genau jetzt ist der beste Moment für deinen Plan.' },
];
// Der Tag als fester Kartenstapel (damit Runde 2 fair vergleichbar ist)
export const TAG = [
  { t: 'Kaum geschlafen', sy: '😴', d: 20 }, { t: 'Kein Frühstück', sy: '🍽', d: 10 }, { t: 'Bus verpasst', sy: '🚌', d: 10 },
  { t: 'Jemand lacht über dein Foto', sy: '📸', d: 20 }, { t: 'Schlechte Note zurück', sy: '📝', d: 20 }, { t: '„Handy weg.“', sy: '📵', d: 10 },
];
export const MINUS = [
  { id: 'essen', t: 'Gut gegessen', sy: '🥪', d: -10 }, { id: 'draussen', t: 'Fünf Minuten draußen gehen', sy: '🌳', d: -20 }, { id: 'musik', t: 'Musik auf dem Weg', sy: '🎧', d: -10 },
  { id: 'atmen', t: 'Drei Mal lang ausatmen', sy: '🌬', d: -10 }, { id: 'reden', t: 'Kurz mit jemandem reden', sy: '🗣', d: -20 }, { id: 'wasser', t: 'Kaltes Wasser über die Hände', sy: '💧', d: -10 },
];
const FINN = [
  { id: 'nacht', uhr: 'Nacht', t: 'Finn hat kaum geschlafen.', d: 20, tat: { t: 'früher ins Bett, Handy aus dem Zimmer', d: -15 } },
  { id: 'morgen', uhr: 'Morgen', t: 'Kein Frühstück. Nur ein Energy-Drink.', d: 15, tat: { t: 'etwas essen und Bescheid sagen: „Heute ist schwer.“', d: -25 } },
  { id: 'pause', uhr: '10-Uhr-Pause', t: 'Jemand macht einen Witz über seine Schuhe.', d: 10, tat: { t: 'fünf Minuten raus an die frische Luft', d: -20 } },
  { id: 'sechs', uhr: '6. Stunde', t: (z) => 'Laut, heiß, Mathe. ' + (z >= 55 ? 'Finn ist schon ganz oben bei Gelb.' : z >= 30 ? 'Finn ist bei Gelb – aber er hat noch Luft.' : 'Finn bleibt ruhig.'), d: 10, tat: { t: 'Hand heben: „Darf ich kurz raus?“ – „Gleich.“', d: -5 } },
  { id: 'handy', uhr: '2 Sekunden', t: (z) => '„Handy weg.“ Der Lehrer greift danach. ' + (z >= 70 ? 'Der Tisch liegt auf der Seite.' : 'Finn ärgert sich – aber der Tisch bleibt stehen.'), d: 15, tat: null },
];
const FRAGEN_GRUPPE = ['Kennt ihr Tage, an denen schon morgens alles schiefgeht – und dann reicht ein kleiner Satz?', 'Woran merken andere bei euch, dass ihr bei Gelb seid?', 'Wann habt ihr eure Minus-Karten gespielt – früh oder kurz vor Rot?'];

export function zahlSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const thermo = (z, klein = false) => '<div class="za-thermo' + (klein ? ' klein' : '') + '"><div class="za-skala"><i style="height:' + Math.min(100, z) + '%;background:' + ZONE[zone(z)].farbe + '"></i><span class="za-marke m30"></span><span class="za-marke m70"></span></div><b style="color:' + ZONE[zone(z)].farbe + '">' + z + '</b><small>' + ZONE[zone(z)].t + '</small></div>';

  // ---------- Teil 1: Der Zonen-Check ----------
  async function check() {
    R.hilfe('Lies den Satz. In welcher Zone ist jemand, der das sagt oder tut? Grün = alles okay, Gelb = es wird eng, Rot = der Kopf schaltet fast ab.');
    await R.einmal('thermometer', { emoji: '🌡', titel: 'Das Thermometer', punkte: ['Druck kann man messen – mit einer Zahl von 0 bis 100.', 'Grün (0–29): Du kannst noch denken, fragen, Witze machen.', 'Gelb (30–69): Es wird eng. Du merkst Signale.', 'Rot (ab 70): Der Kopf schaltet fast ab. Jetzt ist es zu spät für Pläne.'] });
    const erg = [];
    for (const f of ZONEN_CHECK) {
      const el = R.seite('<span class="kr-kicker">Teil 1 · Der Zonen-Check · ' + (erg.length + 1) + ' von ' + ZONEN_CHECK.length + '</span><div class="gz-fall"><span class="sy">💬</span><p data-vor>„' + esc(f.t) + '“</p></div>' +
        '<div class="za-zonen">' + Object.entries(ZONE).map(([id, z]) => '<button type="button" class="za-zone" data-z="' + id + '" style="--zf:' + z.farbe + '"><b>' + z.t + '</b><small>' + (id === 'gruen' ? '0–29' : id === 'gelb' ? '30–69' : 'ab 70') + '</small></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'In welcher Zone ist jemand, der das sagt? Tipp Grün, Gelb oder Rot.' });
      const w = (await R.warte(el, '.za-zone')).knopf.dataset.z;
      const ok = w === f.z;
      el.querySelectorAll('.za-zone').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.z === f.z ? 'richtig' : b.dataset.z === w ? 'falsch' : 'aus'); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ <b>Richtig.</b> ' : '✗ <b>Eher ' + ZONE[f.z].t + '.</b> ') + esc(f.warum || '') + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < ZONEN_CHECK.length - 1 ? 'Nächster Satz ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Lies die Auflösung. Dann tipp „' + (erg.length < ZONEN_CHECK.length - 1 ? 'Nächster Satz' : 'Weiter') + '“.');
      R.ton(ok ? 'pling' : 'falsch');
      await R.warte(el, '[data-w="ok"]');
      erg.push({ t: f.t, w, ok });
    }
    return { erg, richtig: erg.filter((x) => x.ok).length };
  }

  // ---------- Teil 2: Der Druck-Tag ----------
  async function tag() {
    R.hilfe('Zieh die Karten des Tages. Plus-Karten treiben dein Thermometer hoch. In Runde 2 hast du Minus-Karten auf der Hand – spiel sie, bevor du bei Rot bist.');
    await R.einmal('drucktag', { emoji: '🃏', titel: 'Der Druck-Tag', punkte: ['Du startest bei 20. Jede Karte ist ein Moment aus deinem Schultag.', 'Plus-Karten treiben den Druck hoch. Bei 70 oder mehr bist du bei Rot: Das gibt einen Strich – und du fällst auf 60 zurück.', 'Runde 1: nur ziehen. Runde 2: Du wählst drei Minus-Karten und entscheidest, wann du sie spielst.', 'Tipp: Unter 0 geht es nicht. Wer zu früh spielt, verschenkt Karten.'] });
    const runden = [];
    for (const r of [1, 2]) {
      let z = 20, rot = 0, i = 0; const gespielt = [];
      let hand = r === 2 ? null : [];
      if (r === 2) {
        // Hand wählen: drei Minus-Karten
        const elH = R.seite('<span class="kr-kicker">Teil 2 · Der Druck-Tag · Runde 2 · mit Plan</span><h2 class="kr-h2" data-vor>Wähl drei Minus-Karten für deine Hand.</h2><p class="kr-lead" data-vor>Runde 1 hattest du ' + runden[0].rot + '× Rot. Jetzt kannst du gegensteuern.</p>' +
          '<div class="za-hand wahl">' + MINUS.map((m) => '<button type="button" class="za-karte minus" data-m="' + m.id + '"><span>' + m.sy + '</span><b>' + esc(m.t) + '</b><em>' + m.d + '</em></button>').join('') + '</div>' +
          '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los" disabled>Mit diesen drei los ➜</button></div>', { schmal: true, aufgabe: 'Tipp drei Minus-Karten an, die du im Laufe des Tages spielen willst. Dann „Mit diesen drei los“.' });
        const sel = new Set();
        elH.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; const id = b.dataset.m; if (sel.has(id)) sel.delete(id); else if (sel.size < 3) sel.add(id); else { R.meldung('Höchstens drei.'); return; } b.classList.toggle('an', sel.has(id)); elH.querySelector('[data-w="los"]').disabled = sel.size !== 3; R.ton('klick'); });
        await R.warte(elH, '[data-w="los"]');
        hand = MINUS.filter((m) => sel.has(m.id));
      }
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Der Druck-Tag · Runde ' + r + (r === 1 ? ' · Glück' : ' · mit Plan') + '</span><span class="qz-punkte za-rot">🟥 ' + rot + '</span></div>' +
        '<div class="za-tisch"><div class="za-links">' + thermo(z) + '</div><div class="za-rechts"><div class="za-stapel"><div class="za-karte zu">🂠<b>' + (TAG.length - i) + ' Karten</b></div><div class="za-aktuell"></div></div>' +
        (r === 2 ? '<h3 class="kt-frage">Deine Hand</h3><div class="za-hand">' + hand.map((m) => '<button type="button" class="za-karte minus" data-spiel="' + m.id + '"><span>' + m.sy + '</span><b>' + esc(m.t) + '</b><em>' + m.d + '</em></button>').join('') + '</div>' : '') +
        '</div></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ziehen">🃏 Karte ziehen</button></div>', { schmal: true, aufgabe: r === 1 ? 'Tipp „Karte ziehen“, bis der Tag vorbei ist. Schau, was mit dem Thermometer passiert.' : 'Zieh Karten. Wenn du willst, spiel vorher eine Minus-Karte aus deiner Hand (antippen). Ziel: nie Rot.' });
      const zeigen = () => { el.querySelector('.za-links').innerHTML = thermo(z); el.querySelector('.za-rot').textContent = '🟥 ' + rot; el.querySelector('.za-stapel .zu b').textContent = (TAG.length - i) + ' Karten'; };
      for (;;) {
        const { w, knopf } = await R.warte(el, '[data-w="ziehen"], [data-spiel]');
        if (knopf.dataset.spiel) {
          const m = hand.find((x) => x.id === knopf.dataset.spiel); knopf.disabled = true; knopf.classList.add('gespielt');
          gespielt.push({ id: m.id, bei: z }); z = Math.max(0, z + m.d); zeigen(); R.ton('pling');
          el.querySelector('.za-aktuell').innerHTML = '<div class="za-karte minus offen"><span>' + m.sy + '</span><b>' + esc(m.t) + '</b><em>' + m.d + '</em></div>';
          el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>' + esc(m.t) + ': jetzt ' + z + '.</b> ' + (zone(z) === 'gruen' ? 'Zurück bei Grün.' : 'Mehr Luft bis Rot.') + '</div>';
          continue;
        }
        void w;
        const k = TAG[i++]; z += k.d;
        el.querySelector('.za-aktuell').innerHTML = '<div class="za-karte plus offen"><span>' + k.sy + '</span><b>' + esc(k.t) + '</b><em>+' + k.d + '</em></div>';
        R.ton(k.d >= 20 ? 'falsch' : 'klack');
        if (z >= 70) { rot++; zeigen(); el.querySelector('.za-tisch').classList.add('kr-wackelt', 'za-alarm'); R.vib([60, 40, 60]); el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis schlecht">🟥 <b>ROT bei ' + z + '!</b> Der Kopf schaltet fast ab. Alle atmen dreimal lang aus – zurück auf 60.</div>'; await R.pause(900); el.querySelector('.za-tisch').classList.remove('kr-wackelt', 'za-alarm'); z = 60; }
        else el.querySelector('.tk-rueck').innerHTML = zone(z) === 'gelb' && z >= 40 ? '<div class="kr-hinweis">⚠️ <b>' + z + ' – Gelb.</b> ' + (z >= 50 ? 'Noch eine große Karte, und es ist Rot.' : 'Es wird enger.') + (r === 2 && hand.some((m) => !gespielt.find((g) => g.id === m.id)) ? ' Jetzt wäre ein guter Moment für eine Minus-Karte.' : '') + '</div>' : '';
        zeigen();
        if (i >= TAG.length) break;
      }
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (r === 1 ? 'Runde 2 – mit Plan ➜' : 'Auswertung ➜') + '</button>';
      el.querySelectorAll('[data-spiel]').forEach((b) => { b.disabled = true; });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (rot ? 'schlecht' : 'gut') + '"><b>Der Tag ist vorbei: ' + rot + '× Rot.</b> ' + (r === 1 ? 'Nur Glück – und kein Plan. Gleich nochmal, diesmal mit Minus-Karten.' : rot ? 'Schau, wann du die Minus-Karten gespielt hast.' : 'Kein einziges Mal Rot. So geht ein Tag mit Plan.') + '</div>' +
        (r === 1 ? R.fakt('Druck sammelt sich: Wer schlecht geschlafen und nichts gegessen hat, startet schon höher. In einer Studie mit einer Tagebuch-App waren Menschen hungrig deutlich gereizter und wütender.', 'Swami et al., 2022, PLOS ONE') : '');
      R.aufgabe('Lies das Ergebnis. Dann tipp „' + (r === 1 ? 'Runde 2 – mit Plan' : 'Auswertung') + '“.');
      R.ton(rot ? 'falsch' : 'melodie2');
      await R.warte(el, '[data-w="ok"]');
      runden.push({ rot, gespielt });
    }
    // Auswertung
    const g = runden[1].gespielt, frueh = g.filter((x) => x.bei >= 30 && x.bei < 70).length, ohneRot = runden[1].rot === 0;   // frueh = bei Gelb (30–69) gespielt
    const el = R.seite('<span class="kr-kicker">Teil 2 · Auswertung</span><h2 class="kr-h2" data-vor>Runde 1: ' + runden[0].rot + '× Rot. Runde 2: ' + runden[1].rot + '× Rot.</h2>' +
      '<p class="kr-lead" data-vor>' + (g.length ? 'Du hast deine Minus-Karten gespielt bei: ' + g.map((x) => x.bei).join(', ') + '.' : 'Du hast keine Minus-Karte gespielt.') + '</p>' +
      '<div class="kr-hinweis ' + (frueh >= 2 || ohneRot ? 'gut' : '') + '">' + (frueh >= 2 ? '✓ <b>Bei Gelb gespielt.</b> Wer schon bei Gelb gegensteuert, kommt selten bei Rot an.' : ohneRot ? '✓ <b>Kein Rot in Runde 2.</b> Dein Plan hat gehalten.' : '<b>Tipp:</b> Spiel Minus-Karten schon bei Gelb – nicht erst kurz vor Rot. Bei Rot klappt kaum noch ein Plan.') + '</div>' +
      R.fakt('Bei starkem Stress arbeitet der vordere Teil des Gehirns schlechter – genau der, der plant und bremst. Darum klappen Pläne bei Rot kaum noch. Man muss vorher handeln.', 'Arnsten, 2009, Nature Reviews Neuroscience') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Vergleich die beiden Runden. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { rot1: runden[0].rot, rot2: runden[1].rot, gespielt: g, frueh };
  }

  // ---------- Teil 3: Finns Tag ----------
  async function finn() {
    R.hilfe('Finns Tag endet mit einem umgeworfenen Tisch. Spul zurück: Tipp einen Moment und schau, was eine kleine Tat dort ändert.');
    let z = 10; const verlauf = FINN.map((f) => { z += f.d; return z; });
    const zeile = (zahlen, tatBei = null) => FINN.map((f, i) => '<div class="za-finn' + (zahlen[i] >= 70 ? ' rot' : '') + (tatBei === f.id ? ' tat' : '') + '" data-f="' + f.id + '"><small>' + esc(f.uhr) + '</small><p>' + esc(tatBei === f.id ? '⏪ Neu: ' + f.tat.t : typeof f.t === 'function' ? f.t(zahlen[i]) : f.t) + '</p>' + thermo(Math.min(100, zahlen[i]), true) + '</div>').join('');
    const el = R.seite('<span class="kr-kicker">Teil 3 · Finns Tag</span><h2 class="kr-h2" data-vor>Finn sagt: „Ich wollte das gar nicht.“</h2><p class="kr-lead" data-vor>Ein Tag, fünf Momente. Schau, wie die Zahl steigt.</p>' +
      '<div class="za-finns">' + zeile(verlauf) + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">⏪ Zurückspulen</button></div>', { schmal: true, aufgabe: 'Schau Finns Tag an: Die Zahl steigt bis Rot. Dann tipp „Zurückspulen“.' });
    R.ton('falsch');
    await R.warte(el, '[data-w="ok"]');
    el.querySelector('.tk-rueck').innerHTML = '<h3 class="kt-frage">Wo hätte Finn am leichtesten etwas tun können? Tipp einen Moment.</h3>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    el.querySelectorAll('.za-finn').forEach((b) => { if (FINN.find((f) => f.id === b.dataset.f).tat) b.classList.add('waehlbar'); });
    R.aufgabe('Tipp einen Moment in Finns Tag, an dem er etwas tun könnte.');
    const versuche = [];
    let knopf = (await R.warte(el, '.za-finn.waehlbar')).knopf;
    for (;;) {
      const f = FINN.find((x) => x.id === knopf.dataset.f), idx = FINN.indexOf(f);
      let z2 = 10; const neu = FINN.map((x, i) => { z2 += x.d; if (i === idx) z2 += f.tat.d; return z2; });
      const tisch = neu[neu.length - 1] >= 70;
      el.querySelector('.za-finns').innerHTML = zeile(neu, f.id);
      el.querySelectorAll('.za-finn').forEach((b) => { if (FINN.find((q) => q.id === b.dataset.f).tat) b.classList.add('waehlbar'); });
      versuche.push({ id: f.id, tisch });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (tisch ? 'schlecht' : 'gut') + '"><b>' + esc(f.uhr) + ': ' + esc(f.tat.t) + '</b> (' + String(f.tat.d).replace('-', '−') + '). ' + (tisch ? 'Am Ende ist Finn trotzdem bei ' + neu[neu.length - 1] + ' – der Tisch fliegt. Zu spät oder zu wenig.' : 'Am Ende ist Finn bei ' + neu[neu.length - 1] + '. Er ärgert sich über „Handy weg“ – aber der Tisch bleibt stehen.') + '</div>' +
        (versuche.length < 2 && !tisch ? '<p class="kr-leise">Probier ruhig noch einen anderen Moment.</p>' : '');
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="fertig">Weiter ➜</button>';
      R.aufgabe('Tipp einen anderen Moment zum Vergleichen – oder „Weiter“.');
      R.ton(tisch ? 'falsch' : 'melodie2');
      const naechst = await Promise.race([R.warte(el, '[data-w="fertig"]').then(() => 'fertig'), R.warte(el, '.za-finn.waehlbar').then((x) => x)]);
      if (naechst === 'fertig') break;
      knopf = naechst.knopf;   // anderer Moment: gleich auswerten
    }
    const gut = versuche.some((v) => !v.tisch && (v.id === 'morgen' || v.id === 'nacht' || v.id === 'pause'));
    return { versuche, gut, frueh: versuche.filter((v) => !v.tisch).map((v) => v.id) };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const c = (T().check || {}).erg, t = (T().tag || {}).erg, f = (T().finn || {}).erg;
    return [
      { t: '🌡 Zonen-Kenner', ja: !!c && c.richtig >= 5, x: c ? c.richtig + ' von ' + c.erg.length + ' Zonen richtig' : '' },
      { t: '🃏 Ohne Rot', ja: !!t && t.rot2 === 0, x: t ? 'Runde 2: ' + t.rot2 + '× Rot' : '' },
      { t: '⏪ Früh gehandelt', ja: !!f && f.gut, x: f ? (f.gut ? 'Finns Tisch bleibt stehen' : 'zu spät gehandelt') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: { jetzt: true } };
    await fragenSeite(R, { kicker: 'Mein Thermometer', titel: 'Zum Schluss', a, fragen: [
      { id: 'jetzt', titel: 'Wie hoch ist dein Druck gerade (0–100)?', art: 'chips', optionen: [10, 20, 30, 40, 50, 60, 70, 80, 90].map((n) => ({ w: String(n), t: String(n) })) },
      { id: 'gelb', titel: 'Woran merken andere, dass du bei Gelb bist?', art: 'feld', platz: 'Zum Beispiel: Ich antworte nur noch kurz …' },
      { id: 'plus', titel: 'Deine eigene Plus-Karte: Was treibt deinen Druck hoch?', art: 'feld', platz: '+ …' },
      { id: 'minus', titel: 'Deine eigene Minus-Karte: Was bringt ihn runter?', art: 'feld', platz: '− …' },
    ], knopf: 'Mein Thermometer ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Thermometer', datei: 'Mein-Thermometer', qrText: qrText(), text: 'Deine Zonen, deine Karten – zum Aufhängen.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'jetzt', titel: 'Mein Druck heute', wert: ok(a.jetzt) ? a.jetzt + ' von 100' : '' },
      { id: 'gelb', titel: 'Bei Gelb merkt man es daran', wert: ok(a.gelb) ? a.gelb : '' },
      { id: 'plus', titel: 'Meine Plus-Karte', wert: ok(a.plus) ? a.plus : '' },
      { id: 'minus', titel: 'Meine Minus-Karte', wert: ok(a.minus) ? a.minus : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Thermometer', unter: 'REAL TALK #03 · Stunde 1 · Die Zahl', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#3ddc97', a2: '#ff5d73' });
    const L = 70, B = BLATT_B - 140;
    // großes Thermometer links
    const tx = L + 30, ty = 250, th = 900, tw = 90;
    [[0, 30, '#3ddc97', 'GRÜN 0–29', 'Ich kann noch denken, fragen, Witze machen.'], [30, 70, '#ffd166', 'GELB 30–69', 'Es wird eng. Jetzt meinen Plan!'], [70, 100, '#ff5d73', 'ROT ab 70', 'Der Kopf schaltet fast ab. Erst runter, dann reden.']].forEach(([a, b, f, t, x]) => {
      const y0 = ty + th - (b / 100) * th, h = ((b - a) / 100) * th;
      c.fillStyle = f; rund(c, tx, y0, tw, h, a === 0 || b === 100 ? 30 : 0); c.fill();
      schrift(c, 26, 900, '#1d2233'); c.fillText(t, tx + tw + 40, y0 + 44);
      schrift(c, 22, 700, '#4a5068'); umbruch(c, x, tx + tw + 40, y0 + 80, 420, 28, 3);
    });
    c.fillStyle = '#ff5d73'; c.beginPath(); c.arc(tx + tw / 2, ty + th + 50, 70, 0, Math.PI * 2); c.fill();
    const a = stand.check || {}, p = a.__privat || {};
    if (beantwortet(a.jetzt) && a.jetzt !== NEIN && !p.jetzt) { const yy = ty + th - (+a.jetzt / 100) * th; c.strokeStyle = '#1d2233'; c.lineWidth = 6; c.beginPath(); c.moveTo(tx - 20, yy); c.lineTo(tx + tw + 20, yy); c.stroke(); schrift(c, 22, 900, '#1d2233'); c.textAlign = 'right'; c.fillText('heute ' + a.jetzt, tx - 26, yy + 8); c.textAlign = 'left'; }
    // rechts: Karten und Antworten
    let y = 260; const rx = tx + tw + 520, rw = BLATT_B - rx - 70;
    const { liste } = felder();
    liste.filter((f) => f.zeigen && f.id !== 'jetzt').forEach((f) => {
      const farbe = f.id === 'plus' ? '#ff5d73' : f.id === 'minus' ? '#3ddc97' : '#ffd166';
      c.fillStyle = farbe; rund(c, rx, y, rw, 190, 22); c.fill();
      schrift(c, 18, 900, '#1a0f08'); c.fillText(f.titel.toUpperCase(), rx + 22, y + 40);
      schrift(c, 26, 800, '#1a0f08'); umbruch(c, f.wert, rx + 22, y + 82, rw - 44, 32, 3);
      y += 220;
    });
    const t = (T().tag || {}).erg;
    if (t) { schrift(c, 18, 900, '#8a90a2'); c.fillText('IM SPIEL', rx, y + 20); schrift(c, 22, 800, '#1d2233'); y = umbruch(c, 'Ohne Plan ' + t.rot1 + '× Rot, mit Plan ' + t.rot2 + '× Rot.', rx, y + 54, rw, 28, 3); }
    let yb = ty + th + 170;
    schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L, yb);
    schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Ich schaue morgens einmal auf meine Zahl. Bei Gelb spiele ich eine Minus-Karte – nicht erst bei Rot.', L, yb + 34, B - 140, 30, 2);
    c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L + B - 100, yb + 6, 90, 70, 16); c.stroke();
    fuss(c, 'Annexe Junglinster · REAL TALK #03 · Druck sammelt sich – darum vorher handeln · „nur für mich“ steht nicht hier');
    void yb;
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['MEIN THERMOMETER' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Grün 0–29 · Gelb 30–69 · Rot ab 70', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const ch = (T().check || {}).erg, t = (T().tag || {}).erg, f = (T().finn || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Zonen-Check', ch ? ch.richtig + ' von ' + ch.erg.length + ' · „ganz still“ = ' + ZONE[(ch.erg.find((x) => x.t.includes('still')) || {}).w || 'gelb'].t : '–'],
      ['Druck-Tag', t ? 'ohne Plan ' + t.rot1 + '× Rot, mit Plan ' + t.rot2 + '× Rot' : '–'],
      ['Minus-Karten gespielt bei', t && t.gespielt.length ? t.gespielt.map((g) => (MINUS.find((m) => m.id === g.id) || {}).t + ' (' + g.bei + ')').join(' · ') : '–'],
      ['Finns Tag', f ? f.versuche.map((v) => FINN.find((q) => q.id === v.id).uhr + (v.tisch ? ' ✗' : ' ✓')).join(' · ') : '–'],
      ['Eigene Karten', [liste.find((x) => x.id === 'plus'), liste.find((x) => x.id === 'minus')].filter((x) => x && x.zeigen).map((x) => (x.id === 'plus' ? '+ ' : '− ') + x.wert).join(' · ') || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🌡', kicker: 'REAL TALK #03 · Stunde 1 · Die Zahl', titel: 'Das Thermometer', text: 'Druck kann man messen – von 0 bis 100. Du lernst die drei Zonen, spielst einen ganzen Druck-Tag mit Karten und spulst Finns Tag zurück.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '👟 Sneaker „Thermometer“ verdient' : 'alle drei = Sneaker „Thermometer“'); } },
      teile: [
        { id: 'check', t: 'Der Zonen-Check', sy: '🌡', x: 'Sechs Sätze: Grün, Gelb oder Rot?', lauf: check, marke: (e) => e.richtig + '/' + e.erg.length },
        { id: 'tag', t: 'Der Druck-Tag', sy: '🃏', x: 'Zwei Runden: erst Glück, dann mit Plan.', lauf: tag, marke: (e) => e.rot2 + '× Rot mit Plan' },
        { id: 'finn', t: 'Finns Tag', sy: '⏪', x: 'Wo war der billigste Moment?', lauf: finn, marke: (e) => (e.gut ? 'Tisch bleibt stehen' : 'gespielt') },
      ],
      schluss: { sy: '📄', t: 'Mein Thermometer', x: 'Vier kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
