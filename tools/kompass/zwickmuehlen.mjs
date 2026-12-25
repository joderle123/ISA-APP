// Extra-Seite „Zwickmühlen-Ecken“ für die Hefte ohne eigene Dilemma-Übung (Vorbild: #01 Übung 4.2, Rückmeldung vom 8.12.2026):
// bei jeder Wahl verliert man etwas, zwei Werte stehen gegeneinander, die Wechsel-Frage steht nur im Lehrerheft.
// Texte FR/EN: i18n/_gemeinsam.*.json. Kein D-Vorschlag im Heft: D ist immer die eigene Idee.
import { esc, ueb, meta, aktion, ankreuzen, mat, mseite, lablauf, lsag, lbox, mcode } from './basis.mjs';

export const ZWICKMUEHLEN = {
  '00': [
    { kurz: 'Allein in der Pause', t: 'Jemand Neues sitzt allein auf der Bank. Deine Freunde warten auf dich. Sie wollen etwas Privates besprechen.', o: ['Ich setze mich zu der neuen Person.', 'Ich gehe zu meinen Freunden.', 'Ich nehme die neue Person einfach mit.'], w: [['🤝', 'Freundschaft'], ['🚪', 'niemand allein']], wechsel: 'Und wenn einer deiner Freunde gerade großen Ärger zu Hause hat?' },
    { kurz: 'Was im Klassenrat war', t: 'Abgemacht ist: Was im Klassenrat gesagt wird, bleibt in der Klasse. Dein bester Freund aus der Nachbarklasse fragt: „Habt ihr über mich geredet?“ Es stimmt.', o: ['Ich sage Ja und nicht mehr.', 'Ich sage: „Darüber rede ich nicht.“', 'Ich erzähle ihm alles.'], w: [['📜', 'die Abmachung'], ['🤝', 'Freundschaft']], wechsel: 'Und wenn er sich deswegen seit Tagen Sorgen macht?' },
    { kurz: 'Die Abstimmung', t: 'Die Klasse stimmt über den Ausflug ab. Alle wollen klettern. Nur du hast Höhenangst.', o: ['Ich stimme mit und sage nichts.', 'Ich sage es vor allen.', 'Ich sage es nur der Lehrerin.'], w: [['👥', 'dazugehören'], ['🗣️', 'ehrlich sein']], wechsel: 'Und wenn noch jemand Angst hat und sich nicht traut, es zu sagen?' },
  ],
  '02': [
    { kurz: 'Das Geschenk', t: 'Deine Oma schenkt dir einen Pullover. Du findest ihn schrecklich. Sie fragt: „Gefällt er dir?“', o: ['Ich sage: „Ja, sehr!“', 'Ich sage: „Danke, dass du an mich denkst.“', 'Ich sage, dass er mir nicht gefällt.'], w: [['🗣️', 'ehrlich sein'], ['💛', 'nicht verletzen']], wechsel: 'Und wenn sie dir jetzt jedes Jahr so einen schenkt?' },
    { kurz: '„Lass mich“', t: 'Dein Freund hat Tränen in den Augen. Du fragst, was los ist. Er sagt: „Nichts. Lass mich.“', o: ['Ich lasse ihn in Ruhe.', 'Ich bleibe da und sage nichts.', 'Ich erzähle es jemandem, der helfen kann.'], w: [['🚪', 'sein Wunsch'], ['🤝', 'für ihn da sein']], wechsel: 'Und wenn es schon der dritte Tag ist?' },
    { kurz: 'Gewonnen', t: 'Du gewinnst den Wettbewerb. Deine Freundin wird Letzte und ist traurig. Alle wollen mit dir feiern.', o: ['Ich feiere mit allen.', 'Ich gehe zuerst zu ihr.', 'Ich zeige meine Freude nicht.'], w: [['🎉', 'meine Freude'], ['💛', 'Mitgefühl']], wechsel: 'Und wenn sie letztes Jahr gewonnen und laut gefeiert hat?' },
  ],
  '03': [
    { kurz: 'Die Fotos vom Test', t: 'Morgen ist der wichtigste Test im Jahr. Jemand schickt dir Fotos von den Aufgaben.', o: ['Ich schaue sie an.', 'Ich lösche sie und sage nichts.', 'Ich sage es der Lehrerin.'], w: [['🏆', 'eine gute Note'], ['⚖️', 'Fairness']], wechsel: 'Und wenn schon die halbe Klasse die Aufgaben kennt?' },
    { kurz: 'Spiel oder Prüfung', t: 'Am Samstag spielt dein Team das Halbfinale. Am Montag ist die Prüfung, und du bist noch lange nicht fertig.', o: ['Ich spiele und lerne nur am Sonntag.', 'Ich sage dem Team ab.', 'Ich spiele nur die erste Halbzeit.'], w: [['👥', 'mein Team'], ['🎯', 'mein Ziel']], wechsel: 'Und wenn das Team ohne dich nicht antreten kann?' },
    { kurz: 'Noch mehr Nachhilfe', t: 'Deine Eltern wollen, dass du noch einen Kurs machst. Du bist schon jeden Abend müde.', o: ['Ich mache ihn, ihnen zuliebe.', 'Ich sage Nein.', 'Ich sage Ja und gehe manchmal nicht hin.'], w: [['👪', 'meine Eltern'], ['🔋', 'meine Kraft']], wechsel: 'Und wenn deine Eltern extra mehr arbeiten, um den Kurs zu bezahlen?' },
  ],
  '04': [
    { kurz: 'Nur „ok“', t: 'Deine beste Freundin antwortet seit gestern nur noch „ok“. Du denkst: Sie ist sauer auf mich.', o: ['Ich frage sie direkt.', 'Ich warte ab.', 'Ich frage eine andere Freundin, was los ist.'], w: [['💡', 'Klarheit'], ['⏳', 'ihr Zeit lassen']], wechsel: 'Und wenn du sie letzte Woche schon dreimal gefragt hast?' },
    { kurz: 'Der Song', t: 'Dein Freund zeigt dir stolz seinen Song. Du denkst: Das klingt nicht gut. Morgen will er ihn vor der ganzen Schule singen.', o: ['Ich sage ihm, was ich denke.', 'Ich sage nur, was gut ist.', 'Ich sage: „Frag noch jemand anderen.“'], w: [['🗣️', 'Ehrlichkeit'], ['💪', 'Mut machen']], wechsel: 'Und wenn der Auftritt in zehn Minuten ist?' },
    { kurz: 'Die Hauptrolle', t: 'Im Theater ist die Hauptrolle frei. Dein Kopf sagt: Du blamierst dich. Dein Freund sagt: Mach das!', o: ['Ich melde mich für die Hauptrolle.', 'Ich nehme eine kleine Rolle.', 'Ich warte bis nächstes Jahr.'], w: [['🦁', 'Mut'], ['🛡️', 'Sicherheit']], wechsel: 'Und wenn das Stück ausfällt, weil sich sonst niemand meldet?' },
  ],
  '05': [
    { kurz: 'Der Anruf', t: 'Deine Freundin hat Liebeskummer. Sie will heute Abend mit dir telefonieren. Du bist todmüde.', o: ['Ich telefoniere mit ihr.', 'Ich sage: „Heute nicht.“', 'Ich gehe nicht ans Handy.'], w: [['🛑', 'meine Grenze'], ['🤝', 'für sie da sein']], wechsel: 'Und wenn sie gestern und vorgestern auch schon angerufen hat?' },
    { kurz: 'Der Spitzname', t: 'Alle nennen Ben „Professor“. Er lacht immer mit. Einmal hast du gesehen, dass er danach ganz still war.', o: ['Ich sage nur noch Ben.', 'Ich frage ihn, wenn wir allein sind.', 'Ich sage es den anderen.'], w: [['😄', 'der Spaß der Gruppe'], ['🛑', 'seine Grenze']], wechsel: 'Und wenn Ben sagt: „Misch dich nicht ein“?' },
    { kurz: 'Das Tablet', t: 'Dein kleiner Bruder schließt sich jeden Abend mit dem Tablet ein. Deine Eltern bitten dich, heimlich nachzusehen, was er macht.', o: ['Ich sehe heimlich nach.', 'Ich sage: „Das mache ich nicht.“', 'Ich sage meinem Bruder Bescheid.'], w: [['🛡️', 'seine Sicherheit'], ['🔒', 'seine Privatsphäre']], wechsel: 'Und wenn er nachts mit einer fremden Person schreibt?' },
  ],
  '08': [
    { kurz: 'Noch ein Spiel', t: 'Es ist 23 Uhr. Dein Team braucht dich online noch für ein Spiel. Morgen hast du in der ersten Stunde einen Test.', o: ['Ich spiele mit.', 'Ich gehe schlafen.', 'Ich schreibe, dass mein Internet kaputt ist.'], w: [['👥', 'mein Team'], ['😴', 'mein Schlaf']], wechsel: 'Und wenn ihr ohne dich aus dem Turnier fliegt?' },
    { kurz: 'Tag 300', t: 'Ein Freund und du schickt euch seit 300 Tagen jeden Tag ein Foto. Jetzt wolltest du eine Woche Handy-Pause machen.', o: ['Ich mache die Pause.', 'Ich schicke nur das Foto, sonst nichts.', 'Ich verschiebe die Pause.'], w: [['🔋', 'meine Pause'], ['🤝', 'Freundschaft']], wechsel: 'Und wenn es deinem Freund gerade gar nicht gut geht?' },
    { kurz: 'Zu volle Woche', t: 'Training und Band, dazu die Schule: Du bist jeden Abend leer. Beim Training sind deine Freunde. Musik machst du am liebsten.', o: ['Ich höre mit dem Training auf.', 'Ich höre mit der Band auf.', 'Ich mache alles weiter.'], w: [['👥', 'meine Freunde'], ['🎵', 'was ich am liebsten mache']], wechsel: 'Und wenn es nur noch bis zu den Ferien so voll ist?' },
  ],
  '12': [
    { kurz: 'Der Sitzplatz', t: 'Neben deinem besten Freund lernst du schlecht. Die Lehrerin fragt, ob du dich umsetzen willst.', o: ['Ich setze mich um.', 'Ich bleibe sitzen.', 'Ich sage: „Entscheiden Sie das.“'], w: [['📚', 'besser lernen'], ['🤝', 'Freundschaft']], wechsel: 'Und wenn dein Freund ohne dich gar nicht mehr mitkommt?' },
    { kurz: 'Zum dritten Mal', t: 'Du bist endlich konzentriert. Deine Tischnachbarin bittet dich zum dritten Mal um Hilfe.', o: ['Ich helfe ihr.', 'Ich sage: „Jetzt nicht.“', 'Ich tue so, als hätte ich nichts gehört.'], w: [['🎯', 'mein Fokus'], ['🤝', 'helfen']], wechsel: 'Und wenn sie dir gestern zwei Stunden lang geholfen hat?' },
    { kurz: 'Der Aufsatz', t: 'Morgen musst du einen Aufsatz abgeben. Eine KI schreibt ihn in einer Minute. Allein brauchst du den ganzen Abend.', o: ['Die KI schreibt ihn.', 'Ich schreibe ihn selbst.', 'Die KI schreibt, und ich ändere ein paar Sätze.'], w: [['⏱️', 'meine Zeit'], ['🧠', 'es selbst können']], wechsel: 'Und wenn du an dem Abend auf deine kleine Schwester aufpassen musst?' },
  ],
};

export const ZWICK_MATERIAL = ['zwick', 'Schilder Zwickmühlen-Ecken A–D', 'Extra', 'zwick', 4, 'in vier Ecken des Raums hängen'];

export const ZWICK_CSS = `
.dilemmas { display: grid; gap: 2.5mm; flex: none; }
.dil { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.4mm 3.5mm; display: grid; gap: 1.5mm; }
.dil-t { font-weight: 700; font-size: 10.5pt; display: flex; gap: 2.5mm; align-items: flex-start; } .dil-t .kurz { color: var(--k); }
.dil-t .n { background: var(--k); color: #fff; width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; flex: none; }
.dil-o { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm 4mm; font-size: 9.8pt; } .dil-o span { display: flex; align-items: center; gap: 1.5mm; }
.dil-o i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; } .dil-o b { color: var(--k); font-family: 'Bricolage'; }
.dil-u { display: flex; flex-wrap: wrap; align-items: center; gap: 1mm 2mm; font-size: 9pt; } .dil-u .lab { font-weight: 700; color: var(--k); } .dil-u .oder { color: var(--leise); } .dil-u .sp { flex: 1; }
.dil-u .wchip { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2.2mm .2mm 1.2mm; display: inline-flex; gap: 1mm; align-items: center; font-weight: 700; } .dil-u .wchip .e { font-family: 'Noto Color Emoji'; font-size: 10pt; }
.dil-u .wf { display: inline-flex; gap: 1.6mm; white-space: nowrap; margin-left: auto; } .dil-u .kr { display: inline-flex; gap: 1.2mm; align-items: center; } .dil-u i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
.eigenz { border: 0.5mm dashed var(--k); border-radius: 4mm; padding: 3mm 4mm; flex: 1; display: flex; flex-direction: column; gap: 1mm; min-height: 44mm; } .eigenz h3 { color: var(--k); font-size: 12pt; }
.eigenz .z { flex: 1; display: flex; align-items: flex-end; gap: 2mm; font-size: 10pt; font-weight: 700; min-height: 7.5mm; } .eigenz .z i { flex: 1; border-bottom: 0.3mm solid var(--linie); }
`;

// Heftseite (letzte Seite im Heft). merke = merk('zwick') des Hefts, code = M-Nummer der Schilder
export function zwickSeite(nr, seite, merke, code) {
  const D = ZWICKMUEHLEN[nr];
  return seite(4, `${merke}
    ${ueb('Extra', 'Zwickmühlen-Ecken', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    ${aktion('raum', `So geht es ${mat(code)}`, ['Lest eine Zwickmühle. In jeder Ecke hängt ein Buchstabe: A, B, C oder D (eigene Idee).', 'Erst still entscheiden. Dann geht jeder in seine Ecke und sagt einen Satz: Warum stehe ich hier?', 'Eure Lehrerin oder euer Lehrer stellt eine <b>Wechsel-Frage</b>. Wer jetzt anders denkt, wechselt die Ecke.'])}
    <div class="dilemmas">${D.map((d, i) => `<div class="dil"><div class="dil-t"><span class="n">${i + 1}</span><span><b class="kurz">${esc(d.kurz)}.</b> ${esc(d.t)}</span></div>
      <div class="dil-o">${[...d.o, 'eigene Idee'].map((o, j) => `<span><i></i><b>${'ABCD'[j]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="dil-u"><span class="lab">Mir war wichtiger:</span>${d.w.map(([e, w]) => `<span class="wchip"><span class="e">${e}</span>${esc(w)}</span>`).join('<span class="oder">oder</span>')}<span class="sp"></span><span class="wf"><span class="lab">Wechsel-Frage:</span><span class="kr"><i></i> Ich bleibe.</span><span class="kr"><i></i> Ich wechsle.</span></span></div></div>`).join('')}</div>
    ${ankreuzen('Am schwersten war für mich:', ['1', '2', '3'])}
    <div class="eigenz"><h3>Erfindet eure eigene Zwickmühle</h3><div class="z"><span>Was passiert?</span><i></i></div><div class="z"><i></i></div><div class="z"><span>Wichtig ist</span><i></i><span>und auch</span><i></i></div><div class="z"><span>Unsere Wechsel-Frage: Und wenn</span><i></i><span>?</span></div></div>
  `);
}

// Zwei Blätter mit den Ecken A–D
export function zwickBlaetter(info, mi) {
  const ecke = (x) => `<div style="background:#fbe3ea"><h1 style="font-size:150pt;line-height:1;color:#b23157">${x}</h1><p>${x === 'D' ? 'Ich habe eine andere Idee.' : 'Ecke ' + x}</p></div>`;
  return [['A', 'B'], ['C', 'D']].map((l, i) => mseite(mi.kap, mi.code, `${mi.titel} ${i + 1}/2`, info, `<div class="schild2">${l.map(ecke).join('')}</div>`));
}

// Lehrerheft-Seite: Ablauf, Wechsel-Fragen, iPad
export function zwickLehrer(nr, lseite, heftSeite, code) {
  const D = ZWICKMUEHLEN[nr];
  return lseite(4, `<div class="l-band"><span class="nr">✦</span><div><h1>Extra: Zwickmühlen-Ecken</h1><span class="unter">für eine freie halbe Stunde oder zum Abschluss des Hefts</span></div><span class="info">20 Min<br>Heft S. ${heftSeite}</span></div>
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen merken, dass bei einer Entscheidung zwei gute Dinge gegeneinander stehen können. Sie begründen ihre Wahl und prüfen sie, wenn sich ein Detail ändert.</p>
    ${lablauf([
      ['0–2', `<b>Schilder aufhängen</b> (${mcode(code)}). Zu dritt spielen Sie mit.`, ''],
      ['2–14', `<b>Zwei bis drei Zwickmühlen.</b> Eine Minute still ankreuzen, dann in die Ecke gehen. Jede Ecke sagt einen Satz. Danach lesen Sie die Wechsel-Frage vor. ${lsag('Was verlierst du bei deiner Wahl?')}`, `S. ${heftSeite}`],
      ['14–20', `<b>Eigene Zwickmühle.</b> Zu zweit oder zu dritt erfinden. Eine Gruppe liest vor, die anderen gehen in die Ecken. ${lsag('Ist wirklich beides wichtig? Dann ist es eine Zwickmühle.')}`, `S. ${heftSeite}`],
    ])}
    ${lbox('Wechsel-Fragen (nur Sie lesen sie vor)', `<ol class="l-liste wechsel">${D.map((d) => `<li><b>${esc(d.kurz)}:</b> <i>${esc(d.wechsel)}</i></li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Gut nachfragen', ['Warum ist dir das wichtiger?', 'Wer sieht es in derselben Ecke anders?', 'Was müsste passieren, damit du wechselst?'])}${lbox('Darauf achten', ['Keine Ecke ist richtig. Zeigen Sie Ihre eigene Meinung erst am Schluss oder gar nicht.', 'Wer allein in einer Ecke steht, darf zuerst reden, muss aber nicht. Niemand unterbricht.', 'Es geht um die Zwickmühle, nicht um echte Fälle aus der Klasse.'], 'warn')}</div>
    ${IPAD_BOX}`);
}

// Kasten „Am iPad“ für jedes Lehrerheft (außer #06, dort eine ganze Seite)
export const IPAD_BOX = lbox('Am iPad: zu jedem Kapitel ein Spiel', ['Nach dem Kapitel-Check etwa 15 Minuten, oder als Start in die nächste Stunde: im Spiel „Annexe Junglinster“ das Fenster 🎟 öffnen, dann „Kompass“ und das Kapitel antippen. Ein Code ist nicht nötig.', 'Im Spiel kommen neue Beispiele, keine Wiederholung. Eine Zahl oder ein Ergebnis daraus kommt in den Streifen „Jetzt am iPad“ im Kapitel-Check.', 'Brücke zurück in die Klasse: an der Tafel die „Zwickmühlen-Ecken“ öffnen (10 Minuten). Alle haben dieselbe Zwickmühle schon allein entschieden. Jetzt geht jeder in seine Ecke und sagt einen Satz dazu.', 'Ohne iPad bleibt der Streifen frei. Die Stunde ist auch so vollständig.'], 'leise');
