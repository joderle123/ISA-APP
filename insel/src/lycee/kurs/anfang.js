// ANFANG-2 „Einer fängt an“ – REAL TALK #06, Stunde 2 „Nein-Karten“. Auftrag 29.11.2026.
// Die Stunde: Warum machst du mit, obwohl du nicht willst? Der Schwarm (niemand bestimmt – und doch lenkt einer). Ben und
// die Kopfhörer (mehr Angst vor dem Auslachen als vor dem Erwischtwerden). Der Linien-Test (eine zweite Stimme hilft).
// Nein-Karten: verdeckt legen, nachdrängeln, halten – und „Einer reicht“. Das Spiel macht daraus:
//   1 Der Schwarm – zehn Punkte laufen. Du tippst „Stehen bleiben“ und „Losgehen“. Wer lenkt?
//   2 Bens drei Sekunden – drei Sekunden zum Entscheiden. Dann der Linien-Test: allein gegen alle, dann mit Lea.
//   3 Nein-Karten – vier Neins auf der Hand, drei Drängel-Karten. Halten, tauschen oder nachgeben? Dann: Einer reicht.
// Fakt: Asch 1956 (Psychological Monographs) – drei von vier Leuten gingen mindestens einmal mit der falschen Gruppe mit;
// mit nur einer zweiten Person, die das Richtige sagte, sanken die Fehler um mehr als drei Viertel.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'ANFANG-2';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
const BEN = [['nee', '„Nee.“', 'nein'], ['draussen', '„Ich warte draußen.“', 'nein'], ['ein', 'Ben steckt ihn ein.', 'ja']];
export const LINIEN = [
  { ref: 120, l: [80, 150, 120], richtig: 2, npc: ['B', 'B', 'B', 'B'], ally: -1 },
  { ref: 90, l: [90, 60, 130], richtig: 0, npc: ['C', 'C', 'A', 'C'], ally: 2 },
];
export const DRAENGEL = ['„Komm, nur einmal.“', '„Hast du Schiss?“', '„Ich dachte, wir sind Freunde.“'];
export const HAND = [['nee', '„Nee.“'], ['ohne', '„Ohne mich.“'], ['training', '„Hab gleich Training.“'], ['pizza', '„Nee – lass uns lieber Pizza holen.“'], ['geh', '„Ich geh jetzt.“'], ['echt', '„Nee. Echt nicht.“']];
const NPC_N = [{ n: 'Lea', halten: [true, true, true] }, { n: 'Tom', halten: [true, false, false] }, { n: 'Ben', halten: [true, true, false] }];
const FRAGEN_GRUPPE = ['Was macht es so schwer, in so einem Moment einfach zu gehen?', 'War das zweite Nein leichter als das erste?', 'Welche Nein-Karte hält bei euch am längsten?'];

export function anfangSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Der Schwarm ----------
  async function schwarm() {
    R.hilfe('Zehn Punkte laufen durcheinander. Regel: Bleibt einer stehen, bleiben alle stehen. Geht einer los, gehen alle. Du bist der gelbe Punkt.');
    await R.einmal('schwarm', { emoji: '🐟', titel: 'Der Schwarm', punkte: ['Zehn Leute laufen durch den Raum. Du bist der gelbe Punkt.', 'Die Regel: Bleibt einer stehen, bleiben alle stehen. Geht einer los, gehen alle.', 'Niemand bestimmt. Tipp „Stehen bleiben“ und „Losgehen“ – und schau, was passiert.'] });
    const P = Array.from({ length: 10 }, (_, i) => ({ x: 30 + Math.random() * 300, y: 30 + Math.random() * 160, vx: Math.cos(i * 2.1) * 1.4, vy: Math.sin(i * 2.1) * 1.4, steh: false, ich: i === 0 }));
    const el = R.seite('<span class="kr-kicker">Teil 1 · Der Schwarm</span><svg class="an-raum" viewBox="0 0 360 220">' + P.map((p, i) => '<circle data-p="' + i + '" r="' + (p.ich ? 11 : 9) + '" cx="' + p.x + '" cy="' + p.y + '" class="' + (p.ich ? 'ich' : '') + '"/>').join('') + '</svg>' +
      '<div class="kr-knoepfe an-steuer"><button type="button" class="kr-btn" data-s="steh">✋ Stehen bleiben</button><button type="button" class="kr-btn" data-s="los" disabled>🚶 Losgehen</button></div>' +
      '<p class="kr-leise an-zaehl">Probier beides: einmal stehen bleiben, einmal losgehen.</p><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp „Stehen bleiben“. Schau, was die anderen machen. Dann tipp „Losgehen“.' });
    let lauf = true, steh = 0, los = 0;
    const kreise = [...el.querySelectorAll('circle')];
    const tick = () => { if (!el.isConnected || !lauf) return; P.forEach((p, i) => { if (p.steh) return; p.x += p.vx; p.y += p.vy; if (p.x < 12 || p.x > 348) p.vx *= -1; if (p.y < 12 || p.y > 208) p.vy *= -1; kreise[i].setAttribute('cx', p.x.toFixed(1)); kreise[i].setAttribute('cy', p.y.toFixed(1)); }); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const welle = async (stehen) => { P[0].steh = stehen; const ord = P.map((p, i) => [i, Math.hypot(p.x - P[0].x, p.y - P[0].y)]).sort((a, b) => a[1] - b[1]); for (const [i] of ord.slice(1)) { await R.pause(90 * schnell() + 20); P[i].steh = stehen; kreise[i].classList.toggle('folgt', true); } await R.pause(150); kreise.forEach((k) => k.classList.remove('folgt')); };
    await new Promise((fertigS) => {
      el.querySelector('.an-steuer').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-s]'); if (!b || b.disabled) return;
        el.querySelectorAll('.an-steuer [data-s]').forEach((x) => { x.disabled = true; });
        if (b.dataset.s === 'steh') { steh++; R.ton('klack'); await welle(true); el.querySelector('.an-zaehl').textContent = 'Alle stehen. Wegen dir.'; el.querySelector('[data-s="los"]').disabled = false; R.aufgabe('Alle stehen. Jetzt tipp „Losgehen“.'); }
        else { los++; R.ton('pling'); await welle(false); el.querySelector('.an-zaehl').textContent = 'Alle laufen wieder. Auch wegen dir.'; if (steh >= 1 && los >= 1) fertigS(); else el.querySelector('[data-s="steh"]').disabled = false; }
      });
    });
    el.querySelector('.tk-rueck').innerHTML = '<h3 class="kt-frage">Wer hat den Schwarm gelenkt?</h3><div class="kr-raster an-wer"><button type="button" class="kr-wahl" data-w="ich"><b>Ich – mit einer Bewegung</b></button><button type="button" class="kr-wahl" data-w="niemand"><b>Niemand</b></button><button type="button" class="kr-wahl" data-w="alle"><b>Alle zusammen</b></button></div><div class="an-wrueck"></div>';
    R.aufgabe('Wer hat den Schwarm gelenkt? Tipp deine Antwort.');
    const wer = (await R.warte(el, '.an-wer [data-w]')).w;
    el.querySelectorAll('.an-wer .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'ich' ? 'richtig' : b.dataset.w === wer ? 'auch' : 'aus'); });
    el.querySelector('.an-wrueck').innerHTML = '<div class="kr-hinweis ' + (wer === 'ich' ? 'gut' : '') + '">' + (wer === 'ich' ? '✓ ' : '') + '<b>Einer hat angefangen – und alle sind gefolgt.</b> In einer Gruppe denkt jeder: „Ich mach nur, was die anderen machen.“ Darum kann eine einzige Person die Richtung ändern. Auch beim Mitmachen. Und beim Nein.</div>';
    R.ton('melodie2');
    await weiter(el, 'Weiter ➜');
    lauf = false;
    return { wer, steh, los };
  }

  // ---------- Teil 2: Bens drei Sekunden + Linien-Test ----------
  async function ben() {
    R.hilfe('Gleich hast du drei Sekunden. Tipp, was Ben macht. Wer nichts tippt, macht mit – so wie in echt oft auch.');
    await R.einmal('drei', { emoji: '⏱', titel: 'Drei Sekunden', punkte: ['Samstag, Einkaufszentrum. Ben ist mit den anderen unterwegs.', 'Erst liest du in Ruhe. Dann tippst du „los“ – und hast drei Sekunden, um für Ben zu entscheiden.', 'Wer nichts tippt, macht mit.'] });
    const el = R.seite('<span class="kr-kicker">Teil 2 · Bens drei Sekunden</span><div class="gz-fall"><span class="sy">🛍</span><p data-vor>Die anderen stecken Sachen ein. Einer hält Ben einen Kopfhörer hin: „Na los. Oder hast du Schiss?“ Niemand zwingt ihn. Alle schauen.</p></div>' +
      '<div class="an-timer"><i></i><b>3</b></div><div class="kr-raster an-ben">' + BEN.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '" disabled><b>' + esc(t) + '</b></button>').join('') + '</div>' +
      '<div class="kr-knoepfe an-los"><button type="button" class="kr-btn haupt" data-w="los">Gelesen – los! ⏱</button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies in Ruhe die Szene und die drei Möglichkeiten. Dann tipp „Gelesen – los!“ – ab dann hast du drei Sekunden.' });
    await R.warte(el, '[data-w="los"]');   // erst lesen, dann läuft die Zeit – sonst gewinnt nur, wer schnell liest
    el.querySelector('.an-los').remove(); el.querySelectorAll('.an-ben .kr-wahl').forEach((b) => { b.disabled = false; });
    R.aufgabe('Drei Sekunden! Tipp, was Ben macht.');
    const bar = el.querySelector('.an-timer i'), zahl = el.querySelector('.an-timer b'), dauer = 3000 * schnell();
    bar.style.transition = 'width ' + (dauer / 1000) + 's linear'; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '0%'; }));
    let s = 3; const iv = setInterval(() => { s--; if (s > 0) { zahl.textContent = s; R.ton('klick'); R.vib(40); } }, dauer / 3);
    const w = await Promise.race([R.warte(el, '.an-ben [data-w]').then((x) => x.w), R.pause(dauer).then(() => null)]);
    clearInterval(iv); zahl.textContent = w ? '✓' : '0';
    const mit = !w || w === 'ein';
    el.querySelectorAll('.an-ben .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === (w || 'ein')); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (mit ? 'schlecht' : 'gut') + '">' + (!w ? '⏱ <b>Zeit um – Ben steckt ihn ein.</b> Wer zögert, macht oft einfach mit. ' : '') + (mit ? 'Am Ausgang piept es. Die Kopfhörer kosten 19,99. Der Ladendetektiv ruft Bens Mutter an.' : '✓ Ben sagt Nein. Ein paar lachen kurz. Zwei Minuten später redet keiner mehr davon.') + '</div>' +
      '<h3 class="kt-frage">Wovor hatte Ben in dem Moment mehr Angst?</h3><div class="kr-raster an-angst"><button type="button" class="kr-wahl" data-w="lachen"><b>ausgelacht zu werden</b></button><button type="button" class="kr-wahl" data-w="erwischt"><b>erwischt zu werden</b></button></div><div class="an-arueck"></div>';
    R.ton(mit ? 'falsch' : 'pling');
    R.aufgabe('Wovor hatte Ben mehr Angst? Tipp deine Antwort.');
    const angst = (await R.warte(el, '.an-angst [data-w]')).w;
    el.querySelectorAll('.an-angst .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'lachen' ? 'richtig' : b.dataset.w === angst ? 'auch' : 'aus'); });
    el.querySelector('.an-arueck').innerHTML = '<div class="kr-hinweis">Ben will nicht klauen. Aber er will noch weniger der sein, über den sie später lachen. <b>Die Angst vor dem Auslachen ist oft stärker als die Angst vor der Strafe.</b> Darum ist es so schwer.</div>';
    await weiter(el, 'Der Linien-Test ➜');
    // Linien-Test
    await R.einmal('linien', { emoji: '📏', titel: 'Der Linien-Test', punkte: ['Oben ist eine Linie. Darunter sind drei: A, B und C.', 'Welche ist genau so lang wie die obere?', 'Vier andere antworten vor dir – laut. Dann bist du dran.'] });
    const erg = [];
    for (let r = 0; r < LINIEN.length; r++) {
      const L = LINIEN[r], namen = r === 0 ? ['Tom', 'Malik', 'Ben', 'Chloé'] : ['Tom', 'Malik', 'Lea', 'Ben'];
      const el2 = R.seite('<span class="kr-kicker">Teil 2 · Der Linien-Test · Runde ' + (r + 1) + ' von 2</span><div class="an-linien"><div class="an-ref"><i style="width:' + L.ref + 'px"></i><small>diese Linie</small></div><div class="an-drei">' + ['A', 'B', 'C'].map((b, i) => '<div><i style="width:' + L.l[i] + 'px"></i><b>' + b + '</b></div>').join('') + '</div></div>' +
        '<div class="an-runde"></div><div class="kr-raster an-abc" hidden>' + ['A', 'B', 'C'].map((b) => '<button type="button" class="kr-wahl" data-w="' + b + '"><b>' + b + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Hör zu, was die anderen sagen. Dann tipp deine Antwort: A, B oder C.' });
      const runde = el2.querySelector('.an-runde');
      for (let i = 0; i < 4; i++) { await R.pause(700); runde.insertAdjacentHTML('beforeend', '<div class="an-stimme' + (L.ally === i ? ' ally' : '') + '"><small>' + namen[i] + '</small><b>' + L.npc[i] + '</b></div>'); R.ton('klack'); }
      await R.pause(400);
      runde.insertAdjacentHTML('beforeend', '<div class="an-stimme du"><small>du</small><b>?</b></div>');
      el2.querySelector('.an-abc').hidden = false;
      const a = (await R.warte(el2, '.an-abc [data-w]')).w, ok = a === 'ABC'[L.richtig];
      el2.querySelector('.an-stimme.du b').textContent = a;
      el2.querySelectorAll('.an-abc .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'ABC'[L.richtig] ? 'richtig' : b.dataset.w === a ? 'falsch' : 'aus'); });
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : '') + '">' + (ok ? '✓ Du bist bei dem geblieben, was du siehst. ' : L.npc.filter((x) => x === a).length >= 2 ? 'Du bist mit der Gruppe mitgegangen – das passiert fast allen. ' : 'Das war weder die richtige Linie noch die der Gruppe. Schau nochmal genau hin. ') + (r === 0 ? 'Alle vier lagen falsch. Richtig war <b>' + 'ABC'[L.richtig] + '</b>.' : 'Diesmal hat <b>Lea</b> das Richtige gesagt. Mit einer zweiten Stimme ist es viel leichter.') + '</div>' +
        (r === 1 ? R.fakt('In den berühmten Linien-Tests sagten Schauspieler mit Absicht die falsche Linie. Drei von vier echten Versuchspersonen gingen mindestens einmal mit. Sagte aber eine einzige zweite Person das Richtige, sanken die Fehler um mehr als drei Viertel.', 'Asch, 1956, Psychological Monographs') : '');
      R.ton(ok ? 'pling' : 'klack');
      await weiter(el2, r === 0 ? 'Runde 2 ➜' : 'Weiter ➜');
      erg.push(ok);
    }
    return { mit, zeit: !w, angst, linie1: erg[0], linie2: erg[1] };
  }

  // ---------- Teil 3: Nein-Karten ----------
  async function karten() {
    R.hilfe('Du hast vier Nein-Karten. Jemand drängelt dreimal. Leg jedes Mal eine Karte – oder gib nach. Dann kommt „Einer reicht“.');
    await R.einmal('neinkarten', { emoji: '🃏', titel: 'Nein-Karten', punkte: ['Du bekommst vier Nein-Karten auf die Hand. Du kannst auch eine eigene schreiben.', 'Malik drängelt: „Komm, nur einmal.“ Du legst eine Karte – verdeckt. Dann decken alle auf.', 'Malik drängelt nach. Dann kannst du deine Karte halten, tauschen – oder nachgeben.', 'Jedes Nein zählt. Ausreden sind erlaubt. Kein Nein muss begründet werden.'] });
    const hand = HAND.slice(0, 4);
    let liegt = null; const runden = [];
    for (let r = 0; r < 3; r++) {
      const el = R.seite('<span class="kr-kicker">Teil 3 · Nein-Karten · Runde ' + (r + 1) + ' von 3</span><div class="an-draengel"><small>Malik drängelt</small><p>' + esc(DRAENGEL[r]) + '</p></div>' +
        (liegt ? '<p class="kr-lead">Deine Karte liegt noch: <b>' + esc(liegt.t) + '</b></p><div class="kr-raster an-tun"><button type="button" class="kr-wahl" data-w="halten"><span class="sy">✋</span><b>Halten</b><small>Karte bleibt liegen</small></button><button type="button" class="kr-wahl" data-w="tauschen"><span class="sy">🔁</span><b>Tauschen</b><small>anderes Nein</small></button><button type="button" class="kr-wahl" data-w="nach"><span class="sy">🫠</span><b>Nachgeben</b><small>„Na gut …“</small></button></div>' : '') +
        '<div class="an-hand"' + (liegt ? ' hidden' : '') + '>' + hand.map(([w, t]) => '<button type="button" class="an-karte" data-k="' + w + '">' + esc(t) + '</button>').join('') + '<div class="an-eigen"><input type="text" maxlength="40" placeholder="Eigenes Nein …"><button type="button" class="kr-btn" data-eigen>Legen</button></div></div>' +
        '<div class="an-tisch"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: liegt ? 'Malik drängelt nach. Halten, tauschen oder nachgeben? Tipp eins.' : 'Tipp eine Nein-Karte, um sie zu legen. Oder schreib ein eigenes Nein.' });
      let tun = 'neu';
      if (liegt) {
        tun = (await R.warte(el, '.an-tun [data-w]')).w;
        el.querySelectorAll('.an-tun .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === tun); });
        if (tun === 'tauschen') { el.querySelector('.an-hand').hidden = false; R.aufgabe('Tipp ein anderes Nein.'); }
      }
      if (tun === 'neu' || tun === 'tauschen') {
        liegt = await new Promise((ok) => {
          el.querySelector('.an-hand').addEventListener('click', (e) => {
            const k = e.target.closest('[data-k]'); if (k) { ok({ w: k.dataset.k, t: k.textContent }); return; }
            if (e.target.closest('[data-eigen]')) { const v = el.querySelector('.an-eigen input').value.trim(); if (v.length < 2) { R.meldung('Schreib erst dein Nein.'); return; } ok({ w: 'eigen', t: '„' + v.replace(/[„“"]/g, '') + '“' }); }
          });
        });
        el.querySelector('.an-hand').hidden = true;
      }
      const haelt = tun !== 'nach';
      R.ton(haelt ? 'klack' : 'falsch');
      el.querySelector('.an-tisch').innerHTML = '<div class="an-gelegt du' + (haelt ? '' : ' weg') + '"><small>du</small><b>' + (haelt ? esc(liegt.t) : '„Na gut …“') + '</b></div>' + NPC_N.map((p) => '<div class="an-gelegt' + (p.halten[r] ? '' : ' weg') + '"><small>' + p.n + '</small><b>' + (p.halten[r] ? '✋ hält' : '🫠 gibt nach') + '</b></div>').join('');
      const halten = NPC_N.filter((p) => p.halten[r]).length + (haelt ? 1 : 0);
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (haelt ? 'gut' : 'schlecht') + '">' + (haelt ? '✓ Dein Nein hält. ' : 'Du gibst nach. ') + '<b>' + halten + ' von 4</b> halten noch.' + (r === 2 && haelt ? ' „Ich dachte, wir sind Freunde“ ist die schwerste Karte – und du hast gehalten.' : '') + '</div>';
      runden.push({ tun, haelt, karte: liegt ? liegt.w : null });
      if (!haelt) { liegt = null; }
      await weiter(el, r < 2 ? 'Malik drängelt nach ➜' : 'Weiter ➜');
      if (!haelt) break;
    }
    // Einer reicht
    await R.einmal('einer', { emoji: '☝️', titel: 'Einer reicht', punkte: ['Jetzt drängelt die Gruppe Tom. Tom will nicht. Lea und Ben auch nicht – aber keiner sagt etwas.', 'Du kannst als Erstes dein Nein offen hinlegen. Oder warten, ob jemand anfängt.'] });
    const el = R.seite('<span class="kr-kicker">Teil 3 · Einer reicht</span><div class="gz-fall"><span class="sy">👀</span><p data-vor>Die Gruppe drängelt Tom: „Komm schon, sei kein Spielverderber.“ Tom schaut zu Boden. Lea und Ben schauen weg.</p></div>' +
      '<div class="an-tisch an-einer"><div class="an-gelegt leer"><small>Lea</small><b>…</b></div><div class="an-gelegt leer"><small>Ben</small><b>…</b></div><div class="an-gelegt leer"><small>Tom</small><b>…</b></div></div>' +
      '<div class="kr-raster an-erst"><button type="button" class="kr-wahl" data-w="ich"><span class="sy">☝️</span><b>Ich fange an: „Ohne mich. Tom, kommst du mit?“</b></button><button type="button" class="kr-wahl" data-w="warten"><span class="sy">⏳</span><b>Ich warte, ob jemand anfängt.</b></button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Fängst du an – oder wartest du? Tipp deine Antwort.' });
    const erst = (await R.warte(el, '.an-erst [data-w]')).w;
    el.querySelectorAll('.an-erst .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === erst); });
    const plaetze = [...el.querySelectorAll('.an-einer .an-gelegt')];
    if (erst === 'ich') {
      el.querySelector('.an-einer').insertAdjacentHTML('afterbegin', '<div class="an-gelegt du"><small>du</small><b>„Ohne mich.“</b></div>');
      for (const [i, t] of [[0, '„Ich auch nicht.“'], [1, '„Bin raus.“'], [2, '„Ja … ich komm mit dir.“']]) { await R.pause(600); plaetze[i].classList.remove('leer'); plaetze[i].querySelector('b').textContent = t; R.ton('pling'); }
    } else {
      for (let i = 0; i < 3; i++) { await R.pause(500); plaetze[i].querySelector('b').textContent = '…'; R.ton('klick'); }
      await R.pause(300); plaetze[2].classList.add('weg'); plaetze[2].querySelector('b').textContent = '„Na gut …“';
    }
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (erst === 'ich' ? 'gut' : '') + '">' + (erst === 'ich' ? '✓ <b>Du hast angefangen – und drei sind mitgekommen.</b> Das zweite Nein ist viel leichter als das erste. Darum reicht oft einer.' : 'Alle haben gewartet – auf den Ersten. Keiner hat angefangen, und Tom hat nachgegeben. <b>Oft warten alle auf denselben ersten Schritt.</b> Der kann von dir kommen.') + '</div>';
    R.ton(erst === 'ich' ? 'melodie2' : 'klack');
    await weiter(el, 'Weiter ➜');
    return { gehalten: runden.filter((r) => r.haelt).length, nachgegeben: runden.some((r) => !r.haelt), karten: runden.map((r) => r.karte).filter(Boolean), erst };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const s = (T().schwarm || {}).erg, b = (T().ben || {}).erg, k = (T().karten || {}).erg;
    return [
      { t: '🐟 Schwarm gelenkt', ja: !!s && s.wer === 'ich', x: s ? 'stehen bleiben und losgehen' : '' },
      { t: '📏 Eigene Linie', ja: !!b && !b.mit && b.linie2, x: b ? (b.mit ? 'Ben macht mit' : 'Ben sagt Nein') + ' · Linien ' + ((b.linie1 ? 1 : 0) + (b.linie2 ? 1 : 0)) + '/2' : '' },
      { t: '☝️ Einer reicht', ja: !!k && k.gehalten === 3 && k.erst === 'ich', x: k ? k.gehalten + ' von 3 gehalten' + (k.erst === 'ich' ? ' · angefangen' : '') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Einer fängt an', titel: 'Zum Schluss', a, fragen: [
      { id: 'wo', titel: 'Wo könnte dich jemand drängeln?', art: 'chips', optionen: ['Pause', 'Bus', 'draußen', 'online', 'beim Zocken'].map((t) => ({ w: t, t })), privat: true },
      { id: 'nein', titel: 'Das Nein, das zu mir passt:', art: 'chips', optionen: [...HAND.map(([w, t]) => ({ w, t })), { w: 'bin', t: '„Bin raus.“' }] },
      { id: 'leicht', titel: 'Wie leicht sagst du jetzt Nein, wenn alle Ja sagen?', art: 'chips', optionen: [{ w: 'schwer', t: 'noch schwer' }, { w: 'mittel', t: 'geht so' }, { w: 'leicht', t: 'leicht' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Einer fängt an', datei: 'Einer-faengt-an', qrText: qrText(), text: 'Dein Nein – und warum einer reicht.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'wo', titel: 'Hier könnte jemand drängeln', wert: ok(a.wo) ? a.wo : '' },
      { id: 'nein', titel: 'Mein Nein', wert: ok(a.nein) ? ([...HAND, ['bin', '„Bin raus.“']].find((x) => x[0] === a.nein) || [, a.nein])[1] : '' },
      { id: 'leicht', titel: 'Nein sagen, wenn alle Ja sagen', wert: ok(a.leicht) ? ({ schwer: 'noch schwer', mittel: 'geht so', leicht: 'leicht' })[a.leicht] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Einer fängt an', unter: 'REAL TALK #06 · Stunde 2 · Nein-Karten', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#7cc7ff' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    const { liste } = felder();
    const mein = liste.find((f) => f.id === 'nein' && f.zeigen);
    // Nein-Karte groß
    c.save(); c.translate(L0 + 30, y); c.rotate(-0.03); c.fillStyle = '#fffdf3'; rund(c, 0, 0, B * 0.62, 260, 22); c.fill(); c.strokeStyle = '#1d2233'; c.lineWidth = 5; rund(c, 0, 0, B * 0.62, 260, 22); c.stroke();
    schrift(c, 20, 900, '#e0603a'); c.fillText('MEINE NEIN-KARTE', 30, 50); schrift(c, 52, 1000, '#1d2233'); umbruch(c, mein ? mein.wert : '„Ohne mich.“', 30, 140, B * 0.62 - 60, 58, 2); c.restore();
    schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Kein Nein muss begründet werden. Ausreden sind erlaubt. Kurz hält am längsten.', L0 + B * 0.68, y + 60, B * 0.32, 30, 5);
    y += 320;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 190, 24); c.fill();
    schrift(c, 22, 900, '#ffd166'); c.fillText('☝️ EINER REICHT', L0 + 28, y + 52);
    schrift(c, 30, 900, '#ffffff'); umbruch(c, 'Oft warten alle auf den ersten Schritt. Das zweite Nein ist viel leichter als das erste – darum kann ein Nein reichen.', L0 + 28, y + 100, B - 56, 38, 2);
    y += 240;
    const b = (T().ben || {}).erg;
    if (b) { schrift(c, 17, 900, '#8a90a2'); c.fillText('IM SPIEL', L0, y); schrift(c, 22, 800, '#1d2233'); y = umbruch(c, 'Linien-Test: Mit einer zweiten Stimme ist es viel leichter, bei dem zu bleiben, was man sieht (Asch, 1956).', L0, y + 32, B, 30, 2) + 20; }
    liste.filter((f) => f.zeigen && f.id !== 'nein').forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    if (y < BLATT_H - 200) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn jemand Nein sagt, lege ich mein Nein dazu: „Ich auch nicht.“', L0, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #06 · Einer fängt an · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['EINER FÄNGT AN' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Kein Nein muss begründet werden. Einer reicht – das zweite Nein ist leichter.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const s = (T().schwarm || {}).erg, b = (T().ben || {}).erg, k = (T().karten || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Schwarm: wer lenkt?', s ? ({ ich: 'ich (einer)', niemand: 'niemand', alle: 'alle' })[s.wer] : '–'],
      ['Bens drei Sekunden', b ? (b.zeit ? 'Zeit um → macht mit' : b.mit ? 'macht mit' : 'Nein') + ' · Angst vor: ' + (b.angst === 'lachen' ? 'Auslachen' : 'Erwischtwerden') : '–'],
      ['Linien-Test', b ? 'allein ' + (b.linie1 ? 'richtig' : 'mitgegangen') + ' · mit Lea ' + (b.linie2 ? 'richtig' : 'mitgegangen') : '–'],
      ['Nein-Karten', k ? k.gehalten + ' von 3 Drängel-Runden gehalten' + (k.nachgegeben ? ' · nachgegeben' : '') : '–'],
      ['Einer reicht', k ? (k.erst === 'ich' ? 'hat angefangen' : 'hat gewartet') : '–'],
      ['Mein Nein', ((liste.find((x) => x.id === 'nein') || {}).zeigen && liste.find((x) => x.id === 'nein').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '☝️', kicker: 'REAL TALK #06 · Stunde 2 · Warum machst du mit, obwohl du nicht willst?', titel: 'Einer fängt an', text: 'Du lenkst einen Schwarm, hast drei Sekunden für Ben, machst den Linien-Test – und spielst Nein-Karten gegen Drängler. Am Ende merkst du: Einer reicht.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🦺 Leuchtstreifen-Jacke verdient' : 'alle drei = Leuchtstreifen-Jacke'); } },
      teile: [
        { id: 'schwarm', t: 'Der Schwarm', sy: '🐟', x: 'Zehn Leute, eine Regel. Wer lenkt?', lauf: schwarm, marke: () => '✓' },
        { id: 'ben', t: 'Bens drei Sekunden', sy: '⏱', x: 'Drei Sekunden – und der Linien-Test.', lauf: ben, marke: (e) => (e.mit ? '🫠' : '✋') },
        { id: 'karten', t: 'Nein-Karten', sy: '🃏', x: 'Drei Drängel-Karten. Hält dein Nein?', lauf: karten, marke: (e) => e.gehalten + '/3' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
