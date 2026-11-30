// SCROLL-1 „Wer scrollt wen?“ – REAL TALK #07, Stunde 1. Auftrag 29.11.2026.
// Die Stunde: Wer entscheidet, wann du aufhörst – du oder die App? Sami will nur kurz nachschauen (23:10 bis 1:40). Eine
// Gratis-App verdient Geld, wenn du länger bleibst. Tricks: der nächste Clip startet von selbst, Benachrichtigungen,
// Serien. Aussagen mit Münzen. Der Ping-Turm: mit Ping, ohne Ping, Handy in der Schachtel. Wenn-dann-Plan. Das Spiel:
//   1 Samis Abend – ein echter Feed. Du willst um 23:20 aufhören. Die App hat andere Pläne. Welche Tricks hast du gesehen?
//   2 Stimmt das? – acht Aussagen über Apps und Feeds, mit den Münzen der anderen.
//   3 Der Ping-Turm – drei Durchgänge Türme bauen: ohne Ping, mit Ping, Handy in der Schachtel. Dann dein Wenn-dann.
// Fakten: Stothart, Mitchum & Yehnert 2015 (J. of Experimental Psychology: HPP) – schon eine Benachrichtigung, die man
// nicht anschaut, stört die Aufmerksamkeit. Gollwitzer & Sheeran 2006 – Wenn-dann-Pläne helfen beim Umsetzen.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'SCROLL-1';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
const CLIPS = [['🐱', 'Katze gegen Gurke'], ['🏀', 'Trickwurf von der Tribüne'], ['🎮', 'Level in 40 Sekunden'], ['😂', 'Prank im Supermarkt'], ['🛹', 'Kickflip in Zeitlupe'], ['🍕', 'Pizza mit 100 Käsesorten'], ['🐶', 'Hund lernt Skateboard'], ['🎤', 'Battle-Rap in der Schule'], ['⚽', 'Fallrückzieher-Fail'], ['🧪', 'Experiment geht schief']];
export const TRICKS = [['auto', 'Der nächste Clip startet von selbst', true], ['endlos', 'Der Feed hat kein Ende', true], ['ping', 'Eine Benachrichtigung lockt zurück', true], ['serie', '„Deine Serie endet!“', true], ['wirklich', '„Wirklich gehen? Du verpasst was!“', true], ['dunkel', 'Der Bildschirm wird dunkler, damit ich müde werde', false]];
export const AUSSAGEN = [
  { t: 'Was ich in einer privaten Gruppe schicke, bleibt privat.', w: false, x: 'Jeder kann einen Screenshot machen und weiterschicken.' },
  { t: 'Mein Feed sieht aus wie der meiner Freunde.', w: false, x: 'Jeder Feed ist anders. Die App zeigt dir, was dich am längsten hält.' },
  { t: 'Die App verdient Geld, wenn ich länger bleibe.', w: true, x: 'Gratis-Apps verdienen mit Werbung. Je länger du bleibst, desto mehr Werbung sehen sie dir an.' },
  { t: 'Der nächste Clip startet von selbst, damit ich nicht aufhöre.', w: true, x: 'Genau. Aufhören braucht dann eine Entscheidung – weitermachen nicht.' },
  { t: 'Der Algorithmus zeigt mir nur, was mir guttut.', w: false, x: 'Er zeigt, was dich hält. Das kann auch Ärger, Neid oder Angst sein.' },
  { t: 'Die meisten Fotos im Netz sind beim ersten Versuch entstanden.', w: false, x: 'Oft sind es viele Versuche, mit Filter und Auswahl.' },
  { t: 'Benachrichtigungen kann man ausschalten.', w: true, x: 'Ja – in den Einstellungen, für jede App einzeln.' },
  { t: 'Wer sich viel vergleicht, fühlt sich oft schlechter.', w: true, x: 'Wer sich ständig mit perfekten Bildern vergleicht, fühlt sich oft schlechter.', fakt: true },
];
const NPC = ['Lea', 'Malik', 'Tom', 'Ben'];
const NPC_M = [[true, false, true, false], [false, true, false, false], [true, true, false, true], [true, true, true, false], [false, true, false, false], [false, false, true, false], [true, true, false, true], [true, true, true, true]];
export const WENN = [['22', 'es 22 Uhr ist'], ['bett', 'ich ins Bett gehe'], ['haus', 'ich Hausaufgaben mache'], ['lang', 'mir langweilig ist']];
export const DANN = [['flur', 'liegt das Handy im Flur'], ['aus', 'schalte ich die Benachrichtigungen aus'], ['wecker', 'stelle ich einen Wecker auf 15 Minuten'], ['schachtel', 'lege ich es in eine Schachtel']];
const FRAGEN_GRUPPE = ['Wann sagt ihr „nur kurz“ – und wie lange wird es wirklich?', 'Was hat der Ping mit eurem Turm gemacht?', 'Wo liegt euer Handy, wenn ihr etwas schaffen wollt?'];

export function scrollSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };
  const uhr = (min) => { const h = (23 + Math.floor((10 + min) / 60)) % 24, m = (10 + min) % 60; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };

  // ---------- Teil 1: Samis Abend ----------
  async function abend() {
    R.hilfe('Du bist Sami. Es ist 23:10. Du willst um 23:20 aufhören. Tipp „Handy weg“, wenn du aufhören willst. Schau genau, was die App macht.');
    await R.einmal('feed', { emoji: '📱', titel: 'Samis Abend', punkte: ['Du bist Sami. 23:10 Uhr. „Nur kurz nachschauen.“', 'Dein Ziel: Um 23:20 legst du das Handy weg. Jeder Clip kostet etwa 5 Minuten.', 'Tipp „Handy weg“, sobald du aufhören willst.', 'Achte darauf, was die App macht, damit du bleibst.'] });
    const el = R.seite('<span class="kr-kicker">Teil 1 · Samis Abend</span><div class="scr-handy"><div class="scr-kopf"><span class="scr-uhr">23:10</span><span class="scr-serie">🔥 41</span></div><div class="scr-clip"></div><div class="scr-ping" hidden></div><div class="scr-auto"><i></i><small>Nächster Clip in 3 …</small></div><div class="scr-frage"></div></div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weg">📵 Handy weg</button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Du willst um 23:20 aufhören. Tipp „Handy weg“, wenn du aufhören willst.' });
    let min = 0, nr = 0, weg = false, gesehen = new Set(['auto', 'endlos']), versuche = 0;
    const clip = el.querySelector('.scr-clip'), auto = el.querySelector('.scr-auto i'), ping = el.querySelector('.scr-ping');
    const zeigen = () => { const [sy, t] = CLIPS[nr % CLIPS.length]; clip.innerHTML = '<span>' + sy + '</span><b>' + esc(t) + '</b><small>❤ ' + (1200 + nr * 377) + ' · 💬 ' + (80 + nr * 13) + '</small>'; clip.classList.remove('neu'); void clip.offsetWidth; clip.classList.add('neu'); el.querySelector('.scr-uhr').textContent = uhr(min); };
    zeigen();
    const takt = 2600 * schnell();
    const wegKlick = () => new Promise((ok) => { el.querySelector('[data-w="weg"]').addEventListener('click', () => ok('weg'), { once: true }); });
    while (!weg && min < 150) {
      auto.style.transition = 'none'; auto.style.width = '100%'; void auto.offsetWidth; auto.style.transition = 'width ' + (takt / 1000) + 's linear'; auto.style.width = '0%';
      const r = await Promise.race([wegKlick(), R.pause(takt).then(() => 'weiter')]);
      if (r === 'weg') {
        versuche++;
        // Die App will dich halten
        const fallen = [['serie', '🔥 Deine Serie (41 Tage) endet um Mitternacht! Noch einen Clip schauen?'], ['wirklich', 'Wirklich gehen? Du verpasst die besten Clips von heute!'], ['ping', '🔔 Malik hat ein neues Video gepostet.']];
        const f = fallen[Math.min(versuche - 1, 2)];
        gesehen.add(f[0]);
        el.querySelector('.scr-frage').innerHTML = '<div class="scr-falle"><p>' + esc(f[1]) + '</p><div class="kr-knoepfe"><button type="button" class="kr-btn" data-w="bleiben">Na gut, noch einer</button><button type="button" class="kr-btn haupt" data-w="wirklich">Nein. Handy weg.</button></div></div>';
        R.ton('pling');
        R.aufgabe('Die App will dich halten. Tipp im Handy, was du machst.');
        el.querySelector('[data-w="weg"]').disabled = true;
        const a = (await R.warte(el, '.scr-falle [data-w]')).w;
        el.querySelector('.scr-frage').innerHTML = '';
        el.querySelector('[data-w="weg"]').disabled = false;
        R.aufgabe('Du willst um 23:20 aufhören. Tipp „Handy weg“, wenn du aufhören willst.');
        if (a === 'wirklich') { weg = true; break; }
      }
      nr++; min += 5;
      if (nr === 3) { ping.hidden = false; ping.textContent = '🔔 3 neue Likes auf dein Bild'; gesehen.add('ping'); R.ton('klick'); setTimeout(() => { ping.hidden = true; }, 1400); }
      zeigen();
      if (min >= 150) break;
    }
    el.querySelector('[data-w="weg"]').disabled = true;
    const zu = min > 10;
    el.querySelector('.scr-handy').classList.add('aus');
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (zu ? 'schlecht' : 'gut') + '">📵 Handy weg um <b>' + uhr(min) + '</b>. ' + (nr + 1) + ' Clips. ' + (min >= 150 ? 'So wie bei Sami: 1:40 Uhr, Augen brennen, null Erinnerung.' : zu ? 'Geplant war 23:20.' : '✓ Geschafft – fast pünktlich.') + ' <b>Aufhören braucht jedes Mal eine Entscheidung. Weitermachen nicht.</b></div>' +
      '<h3 class="kt-frage">Welche Tricks hat die App benutzt? Tipp alle an, die du gesehen hast.</h3><div class="kr-chips scr-tricks">' + TRICKS.map(([w, t]) => '<button type="button" class="kr-chip" data-k="' + w + '">' + esc(t) + '</button>').join('') + '</div><div class="scr-trueck"></div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button>';
    R.aufgabe('Tipp alle Tricks an, die die App benutzt hat. Dann tipp „Prüfen“.');
    el.querySelector('.scr-tricks').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el, '[data-w="check"]');
    let gefunden = 0, falsch = 0;
    el.querySelectorAll('.scr-tricks [data-k]').forEach((b) => { const tr = TRICKS.find((x) => x[0] === b.dataset.k), echt = tr[2], soll = echt && gesehen.has(tr[0]), an = b.classList.contains('an'); b.disabled = true; b.classList.add(an ? (soll ? 'richtig' : echt ? 'auch' : 'falsch') : (soll ? 'auch' : 'aus')); if (an && soll) gefunden++; if (an && !echt) falsch++; });   // gezählt wird nur, was bei dir wirklich vorkam
    const von = TRICKS.filter((x) => x[2] && gesehen.has(x[0])).length;
    el.querySelector('.scr-trueck').innerHTML = '<div class="kr-hinweis ' + (gefunden >= von - 1 && !falsch ? 'gut' : '') + '"><b>' + gefunden + ' von ' + von + ' Tricks gefunden, die bei dir vorkamen.</b>' + (von < 5 ? ' (Du bist früh raus – manche Tricks hast du gar nicht gesehen. Stark.)' : '') + ' Autoplay, endloser Feed, Benachrichtigung, Serie und „Wirklich gehen?“ – alle sind gebaut, damit du bleibst. Den dunkleren Bildschirm gibt es nicht. <b>Es liegt nicht an dir. Die App ist so gebaut.</b></div>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.ton(gefunden >= 4 ? 'pling' : 'klick');
    await weiter(el, 'Weiter ➜');
    return { min, clips: nr + 1, versuche, gefunden, falsch, von, uhr: uhr(min) };
  }

  // ---------- Teil 2: Stimmt das? ----------
  async function aussagen() {
    R.hilfe('Acht Aussagen über Apps und Feeds. Leg deine Münze auf „stimmt“ oder „stimmt nicht“. Dann siehst du die anderen und die Auflösung.');
    await R.einmal('muenze', { emoji: '🪙', titel: 'Stimmt das?', punkte: ['Acht Aussagen über Apps und Feeds.', 'Leg deine Münze: stimmt oder stimmt nicht.', 'Dann siehst du die Münzen von Lea, Malik, Tom und Ben – und was wirklich stimmt.'] });
    let richtig = 0;
    for (let i = 0; i < AUSSAGEN.length; i++) {
      const a = AUSSAGEN[i];
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Stimmt das? · ' + (i + 1) + ' von 8</span><span class="qz-punkte">' + richtig + ' richtig</span></div><div class="scr-aussage"><p>' + esc(a.t) + '</p></div>' +
        '<div class="kr-raster scr-sw"><button type="button" class="kr-wahl" data-w="ja"><span class="sy">✅</span><b>stimmt</b></button><button type="button" class="kr-wahl" data-w="nein"><span class="sy">❌</span><b>stimmt nicht</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Stimmt die Aussage? Leg deine Münze.' });
      const w = (await R.warte(el, '.scr-sw [data-w]')).w, ok = (w === 'ja') === a.w;
      if (ok) richtig++;
      el.querySelectorAll('.scr-sw .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      const ja = NPC_M[i].filter(Boolean).length + (w === 'ja' ? 1 : 0);
      el.querySelector('.tk-rueck').innerHTML = '<div class="scr-muenzen"><div><small>stimmt</small><b>' + '🪙'.repeat(ja) + '</b></div><div><small>stimmt nicht</small><b>' + '🪙'.repeat(5 - ja) + '</b></div></div>' +
        '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ ' : '✗ ') + '<b>' + (a.w ? 'Stimmt.' : 'Stimmt nicht.') + '</b> ' + esc(a.x) + '</div>' +
        (a.fakt ? R.fakt('Wer auf sozialen Netzwerken vor allem Leute sieht, die scheinbar besser dran sind, hat danach im Schnitt ein schlechteres Selbstwertgefühl. Vergleichen nach oben zieht runter.', 'Vogel et al., 2014, Psychology of Popular Media Culture') : '');
      R.ton(ok ? 'pling' : 'falsch');
      await weiter(el, i < 7 ? 'Nächste Aussage ➜' : 'Weiter ➜');
    }
    return { richtig };
  }

  // ---------- Teil 3: Der Ping-Turm ----------
  async function turm() {
    R.hilfe('Du baust einen Turm: Tipp so schnell du kannst auf „Becher drauf“. Drei Durchgänge: ohne Ping, mit Ping, Handy in der Schachtel.');
    await R.einmal('turm', { emoji: '🗼', titel: 'Der Ping-Turm', punkte: ['Tipp so schnell du kannst auf „Becher drauf“. Jeder Tipp ist ein Becher.', 'Durchgang 1: ohne Handy. Durchgang 2: Das Handy pingt – tipp den Ping weg, bevor du weiterbaust.', 'Durchgang 3: Das Handy liegt in der Schachtel.', 'Jeder Durchgang dauert 15 Sekunden.'] });
    const DG = [['ohne', 'ohne Handy'], ['ping', 'mit Ping'], ['schachtel', 'Handy in der Schachtel']];
    const becher = {};
    for (const [id, t] of DG) {
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 3 · Der Ping-Turm · ' + esc(t) + '</span><span class="qz-punkte scr-zeit">15 s</span></div>' +
        '<div class="scr-turmfeld"><div class="scr-turm"></div>' + (id === 'schachtel' ? '<div class="scr-box">📦<small>Handy</small></div>' : '') + '<div class="scr-pingbox" hidden><button type="button" class="kr-btn" data-p>🔔 Ping! Wegtippen</button></div></div>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="turmstart">▶ Los</button><button type="button" class="kr-btn haupt scr-drauf" data-b hidden>🥤 Becher drauf</button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp „Los“. Dann tipp so schnell du kannst „Becher drauf“.' + (id === 'ping' ? ' Wenn es pingt: erst den Ping wegtippen.' : '') });
      await R.warte(el, '[data-w="turmstart"]');
      el.querySelector('[data-w="turmstart"]').remove();
      const drauf = el.querySelector('[data-b]'); drauf.hidden = false;
      R.aufgabe(id === 'ping' ? 'Bau! Wenn es pingt, tipp den Ping weg – vorher geht nichts.' : 'Bau! Tipp so schnell du kannst „Becher drauf“.');
      let n = 0, pingOffen = false, laeuft = true;
      const turmEl = el.querySelector('.scr-turm'), pbox = el.querySelector('.scr-pingbox');
      drauf.addEventListener('click', () => { if (!laeuft) return; if (pingOffen) { R.meldung('Erst den Ping wegtippen!'); R.ton('falsch'); return; } n++; turmEl.insertAdjacentHTML('beforeend', '<i style="--r:' + ((n % 3) - 1) * 2 + 'deg"></i>'); R.ton('klick'); });
      pbox.querySelector('[data-p]').addEventListener('click', () => { pingOffen = false; pbox.hidden = true; drauf.disabled = false; R.ton('klack'); });
      const dauer = 15000 * schnell(), t0 = performance.now();
      const pings = id === 'ping' ? [0.15, 0.35, 0.55, 0.75].map((f) => setTimeout(() => { if (!laeuft) return; pingOffen = true; drauf.disabled = true; pbox.hidden = false; R.ton('pling'); R.vib(50); }, dauer * f)) : [];
      const zeit = el.querySelector('.scr-zeit');
      const iv = setInterval(() => { zeit.textContent = Math.max(0, Math.ceil((dauer - (performance.now() - t0)) / 1000 / schnell())) + ' s'; }, 200);
      await R.pause(dauer);
      laeuft = false; clearInterval(iv); pings.forEach(clearTimeout); drauf.disabled = true; pbox.hidden = true; zeit.textContent = '0 s';
      becher[id] = n;
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">🥤 <b>' + n + ' Becher</b> ' + esc(t) + '.</div>';
      R.ton('melodie2');
      await weiter(el, id !== 'schachtel' ? 'Nächster Durchgang ➜' : 'Vergleichen ➜');
    }
    const max = Math.max(1, becher.ohne, becher.ping, becher.schachtel);
    const el = R.seite('<span class="kr-kicker">Teil 3 · Wann war der Turm am höchsten?</span><div class="scr-vgl">' + DG.map(([id, t]) => '<div><i style="height:' + Math.round(becher[id] / max * 150 + 8) + 'px"></i><b>' + becher[id] + '</b><small>' + esc(t) + '</small></div>').join('') + '</div>' +
      '<p class="kr-lead">' + (becher.ping < Math.max(becher.ohne, becher.schachtel) ? 'Mit Ping war dein Turm niedriger.' : 'Spannend – bei dir war der Ping-Turm nicht niedriger. Bei den meisten schon.') + ' <b>Jeder Ping holt dich raus – und zurück ins Bauen dauert.</b></p>' +
      R.fakt('In einem Versuch lösten Leute eine Aufgabe, bei der man aufpassen muss. Schon wenn ihr Handy eine Benachrichtigung bekam, die sie gar nicht anschauten, machten sie deutlich mehr Fehler.', 'Stothart, Mitchum & Yehnert, 2015, Journal of Experimental Psychology: Human Perception and Performance') +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Mein Wenn-dann ➜</button></div>', { schmal: true, aufgabe: 'Vergleich deine drei Türme. Dann tipp „Mein Wenn-dann“.' });
    R.ton('pling');
    await R.warte(el, '[data-w="ok"]');
    // Wenn-dann
    const plan = stand.plan = stand.plan || {};
    const el2 = R.seite('<span class="kr-kicker">Teil 3 · Mein Wenn-dann</span><h2 class="kr-h2">Für deinen schwierigsten Moment</h2><p class="kr-lead">„Ich höre einfach früher auf“ klappt fast nie. Ein <b>Wenn-dann-Plan</b> klappt viel öfter. Bau deinen.</p>' +
      '<h3 class="kt-frage">Wenn …</h3><div class="kr-chips" data-teil="wenn">' + WENN.map(([w, t]) => '<button type="button" class="kr-chip' + (plan.wenn === w ? ' an' : '') + '" data-v="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<h3 class="kt-frage">… dann …</h3><div class="kr-chips" data-teil="dann">' + DANN.map(([w, t]) => '<button type="button" class="kr-chip' + (plan.dann === w ? ' an' : '') + '" data-v="' + w + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="scr-plan"></div>' + R.fakt('Wer sich vornimmt „Wenn X passiert, dann mache ich Y“, setzt sein Ziel viel häufiger um als jemand, der sich nur „Ich will …“ vornimmt.', 'Gollwitzer & Sheeran, 2006, Advances in Experimental Social Psychology') +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Plan speichern ✓</button></div>', { schmal: true, aufgabe: 'Tipp ein „Wenn“ und ein „Dann“. Dann tipp „Plan speichern“.' });
    const zeig = () => { const w = WENN.find((x) => x[0] === plan.wenn), d = DANN.find((x) => x[0] === plan.dann); el2.querySelector('.scr-plan').innerHTML = w || d ? '<div class="ich-neu scr-plankarte"><small>Mein Plan</small><p>Wenn ' + esc(w ? w[1] : '…') + ', dann ' + esc(d ? d[1] : '…') + '.</p></div>' : ''; el2.querySelector('[data-w="ok"]').disabled = !(w && d); };
    zeig();
    el2.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const teil = b.closest('[data-teil]'); teil.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('an', x === b)); plan[teil.dataset.teil] = b.dataset.v; R.ton('klick'); zeig(); });
    await R.warte(el2, '[data-w="ok"]');
    sichern();
    return { becher, plan: { ...plan } };
  }

  // ---------- Abschluss ----------
  const planText = (p) => { const w = WENN.find((x) => x[0] === (p || {}).wenn), d = DANN.find((x) => x[0] === (p || {}).dann); return w && d ? 'Wenn ' + w[1] + ', dann ' + d[1] + '.' : ''; };
  function abzeichen() {
    const a = (T().abend || {}).erg, s = (T().aussagen || {}).erg, t = (T().turm || {}).erg;
    return [
      { t: '🕵️ Tricks entlarvt', ja: !!a && a.gefunden >= (a.von || 5) - 1 && !a.falsch, x: a ? a.gefunden + ' von ' + (a.von || 5) + ' Tricks' : '' },
      { t: '🧠 Feed-Check', ja: !!s && s.richtig >= 6, x: s ? s.richtig + ' von 8 Aussagen' : '' },
      { t: '🗼 Wenn-dann', ja: !!t && !!planText(t.plan), x: t ? 'Türme ' + t.becher.ohne + ' / ' + t.becher.ping + ' / ' + t.becher.schachtel : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Wer scrollt wen?', titel: 'Zum Schluss', a, fragen: [
      { id: 'morgen', titel: 'Wann greifst du morgens zuerst zum Handy?', art: 'chips', optionen: [{ w: 'bett', t: 'noch im Bett' }, { w: 'fruehstueck', t: 'beim Frühstück' }, { w: 'weg', t: 'auf dem Weg' }, { w: 'spaeter', t: 'später' }], privat: true },
      { id: 'wer', titel: 'Wer entscheidet, wann du aufhörst?', art: 'chips', optionen: [{ w: 'ich', t: 'ich' }, { w: 'app', t: 'die App' }, { w: 'mal', t: 'mal so, mal so' }] },
      { id: 'trick', titel: 'Welcher Trick erwischt dich am ehesten?', art: 'chips', optionen: TRICKS.filter((x) => x[2]).map(([w, t]) => ({ w, t })) },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Wer scrollt wen?', datei: 'Wer-scrollt-wen', qrText: qrText(), text: 'Fünf Tricks – und dein Wenn-dann-Plan für sieben Tage.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'morgen', titel: 'Morgens zuerst zum Handy', wert: ok(a.morgen) ? ({ bett: 'noch im Bett', fruehstueck: 'beim Frühstück', weg: 'auf dem Weg', spaeter: 'später' })[a.morgen] : '' },
      { id: 'wer', titel: 'Wer entscheidet, wann ich aufhöre', wert: ok(a.wer) ? ({ ich: 'ich', app: 'die App', mal: 'mal so, mal so' })[a.wer] : '' },
      { id: 'trick', titel: 'Dieser Trick erwischt mich', wert: ok(a.trick) ? (TRICKS.find((x) => x[0] === a.trick) || [, a.trick])[1] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Wer scrollt wen?', unter: 'REAL TALK #07 · Stunde 1 · Tricks der Apps', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7cc7ff', a2: '#c39bff' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('FÜNF TRICKS, DAMIT DU BLEIBST', L0, y); y += 24;
    TRICKS.filter((x) => x[2]).forEach(([, t], i) => { const xx = L0 + (i % 2) * (B / 2 + 10), yy = y + Math.floor(i / 2) * 64; c.fillStyle = '#eef3ff'; rund(c, xx, yy, B / 2 - 10, 54, 14); c.fill(); schrift(c, 21, 800, '#1d2233'); c.fillText((i + 1) + '  ' + t, xx + 18, yy + 35); });
    y += 3 * 64 + 20;
    schrift(c, 22, 700, '#4a5068'); y = umbruch(c, 'Gratis-Apps verdienen mit deiner Zeit: Je länger du bleibst, desto mehr Werbung siehst du. Es liegt nicht an dir – die App ist so gebaut.', L0, y + 10, B, 30, 3) + 30;
    const t = (T().turm || {}).erg, plan = planText(t && t.plan);
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 300, 24); c.fill();
    schrift(c, 22, 900, '#7cc7ff'); c.fillText('MEIN WENN-DANN', L0 + 28, y + 50);
    schrift(c, 36, 1000, '#ffffff'); umbruch(c, plan || 'Wenn …, dann …', L0 + 28, y + 106, B - 56, 44, 2);
    const tw = (B - 56 - 6 * 12) / 7;
    ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].forEach((d, i) => { const xx = L0 + 28 + i * (tw + 12); c.strokeStyle = '#ffffff'; c.lineWidth = 3; rund(c, xx, y + 196, tw, 70, 12); c.stroke(); schrift(c, 18, 900, '#ffffff'); c.fillText(d, xx + 12, y + 222); });
    y += 340;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    if (t && y < BLATT_H - 160) { schrift(c, 17, 900, '#8a90a2'); c.fillText('MEIN PING-TURM', L0, y); schrift(c, 24, 800, '#1d2233'); c.fillText('ohne Handy ' + t.becher.ohne + ' · mit Ping ' + t.becher.ping + ' · in der Schachtel ' + t.becher.schachtel + ' Becher', L0, y + 34); }
    fuss(c, 'Annexe Junglinster · REAL TALK #07 · Wer scrollt wen? · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); const t = (T().turm || {}).erg; return ['WER SCROLLT WEN?' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Tricks: Autoplay, endloser Feed, Benachrichtigung, Serie, „Wirklich gehen?“', planText(t && t.plan) ? 'Mein Plan: ' + planText(t.plan) : '', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].filter(Boolean).join('\n').slice(0, 1200); }
  function eintragSichern() {
    const a = (T().abend || {}).erg, s = (T().aussagen || {}).erg, t = (T().turm || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Samis Abend', a ? 'Handy weg um ' + a.uhr + ' (Ziel 23:20) · ' + a.clips + ' Clips' : '–'],
      ['Tricks erkannt', a ? a.gefunden + ' von 5' + (a.falsch ? ' · ' + a.falsch + ' falsch' : '') : '–'],
      ['Aussagen', s ? s.richtig + ' von 8 richtig' : '–'],
      ['Ping-Turm (Becher)', t ? 'ohne ' + t.becher.ohne + ' · Ping ' + t.becher.ping + ' · Schachtel ' + t.becher.schachtel : '–'],
      ['Wenn-dann-Plan', t ? planText(t.plan) || '–' : '–'],
      ['Wer entscheidet?', ((liste.find((x) => x.id === 'wer') || {}).zeigen && liste.find((x) => x.id === 'wer').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '📱', kicker: 'REAL TALK #07 · Stunde 1 · Wer entscheidet, wann du aufhörst?', titel: 'Wer scrollt wen?', text: 'Du bist Sami und willst um 23:20 aufhören. Die App hat andere Pläne. Du entlarvst ihre Tricks, prüfst acht Aussagen, baust den Ping-Turm – und schreibst deinen Wenn-dann-Plan.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '👟 Sneaker „Offline“ verdient' : 'alle drei = Sneaker „Offline“'); } },
      teile: [
        { id: 'abend', t: 'Samis Abend', sy: '🌙', x: '„Nur kurz nachschauen.“ Schaffst du 23:20?', lauf: abend, marke: (e) => e.uhr },
        { id: 'aussagen', t: 'Stimmt das?', sy: '🪙', x: 'Acht Aussagen über Apps und Feeds.', lauf: aussagen, marke: (e) => e.richtig + '/8' },
        { id: 'turm', t: 'Der Ping-Turm', sy: '🗼', x: 'Drei Türme – und dein Wenn-dann.', lauf: turm, marke: (e) => e.becher.ohne + '/' + e.becher.ping + '/' + e.becher.schachtel },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
