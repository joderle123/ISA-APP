// Apotheke und Bus: Sätze in drei Sprachen. Diese Datei wird NICHT übersetzt (tools/i18n/texte.mjs), die Sätze sind der Lernstoff.
// Alles erfunden: keine echten Medikamente, keine echte Linie. Nur harmlose Mittel (Pastillen, Pflaster, Augentropfen mit Salzwasser, Gel).

const eins = (l, z) => l[Math.floor(z() * l.length)];
const gross = (t) => t[0].toUpperCase() + t.slice(1);

// ---------- Apotheke ----------
// Beschwerde: Körperteil, Verb (weh/juckt), Mittel, möglicher Stoff in der Packung, Nachfrage mit zwei Antworten (die erste stimmt)
export const LEIDEN = { hals: { verb: 'weh', stoff: 'honig', mengen: [1, 2] }, fuss: { verb: 'weh', stoff: 'latex', mengen: [1] }, augen: { verb: 'weh', stoff: 'kamille', mengen: [1, 2] }, arm: { verb: 'juckt', stoff: 'lavendel', mengen: [1] } };
export const TEILE = ['hals', 'fuss', 'augen', 'arm'], STOFFE = ['honig', 'latex', 'kamille', 'lavendel'];
// Satzbau: Reihenfolge der Bausteine je Sprache. fr: j’ai mal + à la + gorge · en: my + throat + hurts · de: mir tut + der + Hals (weh)
export const BAU = {
  fr: { folge: ['verb', 'art', 'teil'], verb: { weh: 'j’ai mal', juckt: 'ça me gratte' }, arten: ['à la', 'au', 'aux'], teil: { hals: ['à la', 'gorge'], fuss: ['au', 'pied'], augen: ['aux', 'yeux'], arm: ['au', 'bras'] } },
  en: { folge: ['teil', 'verb'], verbForm: { hals: 'hurts', fuss: 'hurts', augen: 'hurt', arm: 'itches' }, verben: ['hurts', 'hurt', 'itches'], teil: { hals: ['', 'my throat'], fuss: ['', 'my foot'], augen: ['', 'my eyes'], arm: ['', 'my arm'] } },
  de: { folge: ['verb', 'art', 'teil'], verben: ['mir tut', 'mir tun', 'mich juckt'], verbForm: { hals: 'mir tut', fuss: 'mir tut', augen: 'mir tun', arm: 'mich juckt' }, arten: ['der', 'die', 'das'], teil: { hals: ['der', 'Hals'], fuss: ['der', 'Fuß'], augen: ['die', 'Augen'], arm: ['der', 'Arm'] } },
};
export const verbFuer = (sp, t) => (sp === 'fr' ? BAU.fr.verb[LEIDEN[t].verb] : BAU[sp].verbForm[t]), verben = (sp) => (sp === 'fr' ? Object.values(BAU.fr.verb) : BAU[sp].verben);
const hinten = (sp, v) => (sp === 'de' && v !== 'mich juckt' ? ' weh' : '');
export function leidSatz(b, sp) {   // b: { gruss, verb, art, teil }
  const w = BAU[sp].folge.map((f) => (f === 'teil' ? b.teil && BAU[sp].teil[b.teil][1] : b[f])).filter(Boolean), fertig = BAU[sp].folge.every((f) => b[f]);
  let t = w.join(' '); if (fertig) t += hinten(sp, b.verb); return b.gruss ? P[sp].gruss + ', ' + t : gross(t || ' ').trim();
}
export const leidRichtig = (t, sp) => leidSatz({ verb: verbFuer(sp, t), art: BAU[sp].teil[t][0], teil: t }, sp) + '.';
export const P = {
  fr: { gruss: 'Bonjour', frage: 'Bonjour ! Je peux vous aider ?', nurGruss: 'Bonjour !', wo: 'Pardon, c’est où, exactement ?', aha: (t) => 'D’accord. ' + t.replace(/^J’ai/, 'Vous avez').replace(/^Ça me/, 'Ça vous'),
    mehr: { hals: ['Vous toussez aussi ?', 'Non, juste mal quand j’avale.', 'Oui, je tousse beaucoup.'], fuss: ['C’est une ampoule, ou vous avez fait une chute ?', 'C’est une ampoule.', 'J’ai fait une chute.'], augen: ['Ils sont secs, ou ils coulent ?', 'Ils sont secs.', 'Ils coulent.'], arm: ['C’est une piqûre ?', 'Oui, une piqûre de moustique.', 'Non, je ne sais pas.'] },
    seit: 'Depuis quand ?', seitdem: ['Depuis hier.', 'Depuis trois jours.', 'Depuis une semaine.'], allergie: 'Vous avez une allergie ?', keine: 'Non, aucune.', gegen: { honig: 'Oui, au miel.', latex: 'Oui, au latex.', kamille: 'Oui, à la camomille.', lavendel: 'Oui, à la lavande.' },
    hier: 'Voilà. Regardez bien la boîte.', passt: 'C’est bon, je la prends.', drin: { honig: 'Excusez-moi, il y a du miel dedans.', latex: 'Excusez-moi, il y a du latex dedans.', kamille: 'Excusez-moi, il y a de la camomille dedans.', lavendel: 'Excusez-moi, il y a de la lavande dedans.' }, alter: 'Excusez-moi, c’est pour les adultes.', ja: 'Ah oui, bien vu ! Voilà une autre boîte.', nein: 'Regardez avec moi : cette boîte est bonne pour vous.',
    mittel: { hals: 'Pastilles pour la gorge', fuss: 'Pansements ampoules', augen: 'Gouttes pour les yeux', arm: 'Gel apaisant' }, zutat: { hals: ['sucre', 'menthe', 'citron'], fuss: ['coton', 'colle douce'], augen: ['eau', 'sel'], arm: ['eau', 'aloe vera'] }, stoff: { honig: 'miel', latex: 'latex', kamille: 'camomille', lavendel: 'lavande' }, inhalt: 'Composition', ab: (n) => 'Dès ' + n + ' ans', erw: 'Adultes',
    dosis: { hals: ['une pastille', 'deux pastilles'], fuss: ['un pansement'], augen: ['une goutte dans chaque œil', 'deux gouttes dans chaque œil'], arm: ['une fine couche de gel'] }, nimm: { hals: 'Vous prenez', fuss: 'Vous mettez', augen: 'Vous mettez', arm: 'Vous mettez' }, wann: { mms: 'trois fois par jour : le matin, à midi et le soir', ms: 'deux fois par jour : le matin et le soir', s: 'une fois par jour, le soir', mn: 'deux fois par jour : le matin et avant de dormir', n: 'une fois par jour, avant de dormir' }, tage: { 3: 'Pas plus de trois jours.', 5: 'Pas plus de cinq jours.', 7: 'Pas plus de sept jours.' }, danach: 'Si ça ne va pas mieux, allez voir un médecin.',
    noch: 'Pardon, vous pouvez répéter ?', tschuess: 'Merci, au revoir !', ende: 'Merci, et bon rétablissement !' },
  en: { gruss: 'Hello', frage: 'Hello! Can I help you?', nurGruss: 'Hello!', wo: 'Sorry, where exactly is it?', aha: (t) => 'I see. ' + t.replace(/^My/, 'Your'),
    mehr: { hals: ['Are you coughing too?', 'No, it only hurts when I swallow.', 'Yes, I’m coughing a lot.'], fuss: ['Did you fall, or is it a blister?', 'It’s a blister.', 'I fell.'], augen: ['Are they dry or watery?', 'They’re dry.', 'They’re watery.'], arm: ['Is it an insect bite?', 'Yes, a mosquito bite.', 'No, I don’t know.'] },
    seit: 'Since when?', seitdem: ['Since yesterday.', 'For three days.', 'For a week.'], allergie: 'Do you have any allergies?', keine: 'No, none.', gegen: { honig: 'Yes, to honey.', latex: 'Yes, to latex.', kamille: 'Yes, to camomile.', lavendel: 'Yes, to lavender.' },
    hier: 'Here you are. Take a good look at the box.', passt: 'That’s fine, I’ll take it.', drin: { honig: 'Excuse me, there’s honey in it.', latex: 'Excuse me, there’s latex in it.', kamille: 'Excuse me, there’s camomile in it.', lavendel: 'Excuse me, there’s lavender in it.' }, alter: 'Excuse me, this is for adults.', ja: 'Oh yes, well spotted! Here’s another box.', nein: 'Let’s look together: this box is fine for you.',
    mittel: { hals: 'Throat lozenges', fuss: 'Blister plasters', augen: 'Eye drops', arm: 'Soothing gel' }, zutat: { hals: ['sugar', 'mint', 'lemon'], fuss: ['cotton', 'gentle glue'], augen: ['water', 'salt'], arm: ['water', 'aloe vera'] }, stoff: { honig: 'honey', latex: 'latex', kamille: 'camomile', lavendel: 'lavender' }, inhalt: 'Ingredients', ab: (n) => 'From age ' + n, erw: 'Adults only',
    dosis: { hals: ['one lozenge', 'two lozenges'], fuss: ['one plaster'], augen: ['one drop in each eye', 'two drops in each eye'], arm: ['a thin layer of gel'] }, nimm: { hals: 'You take', fuss: 'You put on', augen: 'You put', arm: 'You put on' }, wann: { mms: 'three times a day: in the morning, at noon and in the evening', ms: 'twice a day: in the morning and in the evening', s: 'once a day, in the evening', mn: 'twice a day: in the morning and at bedtime', n: 'once a day, at bedtime' }, tage: { 3: 'No more than three days.', 5: 'No more than five days.', 7: 'No more than seven days.' }, danach: 'If it doesn’t get better, see a doctor.',
    noch: 'Sorry, could you repeat that?', tschuess: 'Thank you, goodbye!', ende: 'Thank you, and get well soon!' },
  de: { gruss: 'Guten Tag', frage: 'Guten Tag! Kann ich Ihnen helfen?', nurGruss: 'Guten Tag!', wo: 'Entschuldigung, wo genau ist es?', aha: (t) => 'Verstehe. ' + t.replace(/^Mir/, 'Ihnen').replace(/^Mich/, 'Sie'),
    mehr: { hals: ['Husten Sie auch?', 'Nein, es tut nur beim Schlucken weh.', 'Ja, ich huste viel.'], fuss: ['Sind Sie gestürzt oder ist es eine Blase?', 'Es ist eine Blase.', 'Ich bin gestürzt.'], augen: ['Sind sie trocken oder tränen sie?', 'Sie sind trocken.', 'Sie tränen.'], arm: ['Ist es ein Stich?', 'Ja, ein Mückenstich.', 'Nein, ich weiß es nicht.'] },
    seit: 'Seit wann?', seitdem: ['Seit gestern.', 'Seit drei Tagen.', 'Seit einer Woche.'], allergie: 'Haben Sie eine Allergie?', keine: 'Nein, keine.', gegen: { honig: 'Ja, gegen Honig.', latex: 'Ja, gegen Latex.', kamille: 'Ja, gegen Kamille.', lavendel: 'Ja, gegen Lavendel.' },
    hier: 'Bitte schön. Schauen Sie sich die Packung gut an.', passt: 'Das passt, die nehme ich.', drin: { honig: 'Entschuldigung, da ist Honig drin.', latex: 'Entschuldigung, da ist Latex drin.', kamille: 'Entschuldigung, da ist Kamille drin.', lavendel: 'Entschuldigung, da ist Lavendel drin.' }, alter: 'Entschuldigung, die ist für Erwachsene.', ja: 'Oh ja, gut gesehen! Hier ist eine andere Packung.', nein: 'Schauen wir zusammen: Diese Packung ist gut für Sie.',
    mittel: { hals: 'Halspastillen', fuss: 'Blasenpflaster', augen: 'Augentropfen', arm: 'Kühlgel' }, zutat: { hals: ['Zucker', 'Minze', 'Zitrone'], fuss: ['Baumwolle', 'sanfter Kleber'], augen: ['Wasser', 'Salz'], arm: ['Wasser', 'Aloe vera'] }, stoff: { honig: 'Honig', latex: 'Latex', kamille: 'Kamille', lavendel: 'Lavendel' }, inhalt: 'Inhalt', ab: (n) => 'Ab ' + n + ' Jahren', erw: 'Nur Erwachsene',
    dosis: { hals: ['eine Pastille', 'zwei Pastillen'], fuss: ['ein Pflaster'], augen: ['einen Tropfen in jedes Auge', 'zwei Tropfen in jedes Auge'], arm: ['eine dünne Schicht Gel'] }, nimm: { hals: 'Sie nehmen', fuss: 'Sie kleben', augen: 'Sie geben', arm: 'Sie streichen' }, wann: { mms: 'dreimal am Tag: morgens, mittags und abends', ms: 'zweimal am Tag: morgens und abends', s: 'einmal am Tag, abends', mn: 'zweimal am Tag: morgens und vor dem Schlafen', n: 'einmal am Tag, vor dem Schlafen' }, tage: { 3: 'Nicht länger als drei Tage.', 5: 'Nicht länger als fünf Tage.', 7: 'Nicht länger als sieben Tage.' }, danach: 'Wenn es nicht besser wird, gehen Sie zum Arzt.',
    noch: 'Entschuldigung, können Sie das wiederholen?', tschuess: 'Danke, auf Wiedersehen!', ende: 'Danke, und gute Besserung!' },
};
export const RASTER = { mms: [1, 1, 1, 0], ms: [1, 0, 1, 0], s: [0, 0, 1, 0], mn: [1, 0, 0, 1], n: [0, 0, 0, 1] };   // morgens, mittags, abends, vor dem Schlafen
export function apothekePlan(z = Math.random) {
  const leid = eins(TEILE, z), d = LEIDEN[leid], allergie = z() < 0.7 ? (z() < 0.75 ? d.stoff : eins(STOFFE, z)) : null, panne = allergie === d.stoff ? 'stoff' : z() < 0.55 ? 'alter' : null;
  return { id: 'b7', art: 'apotheke', leid, seit: Math.floor(z() * 2), alter: 13 + Math.floor(z() * 3), allergie, panne, menge: eins(d.mengen, z), wann: eins(leid === 'augen' || leid === 'hals' ? ['mms', 'ms', 'mn'] : ['ms', 's', 'mn', 'n'], z), tage: eins([3, 5, 7], z) };
}
export const einnahme = (a, sp) => { const T = P[sp]; return T.nimm[a.leid] + ' ' + T.dosis[a.leid][a.menge - 1] + ', ' + T.wann[a.wann] + '. ' + T.tage[a.tage]; };
export const einnahmeSoll = (a) => RASTER[a.wann].map((x) => x * a.menge);

// ---------- Bus ----------
// Halte: [Artikelform „nach“, Name] je Sprache; Netz: zwei Richtungen ab Schule mit Minuten
export const HALT = {
  schule: { fr: ['à l’', 'École'], en: ['to the', 'School'], de: ['zur', 'Schule'] }, kirche: { fr: ['à l’', 'Église'], en: ['to the', 'Church'], de: ['zur', 'Kirche'] }, rathaus: { fr: ['à la', 'Mairie'], en: ['to the', 'Town hall'], de: ['zum', 'Rathaus'] }, bad: { fr: ['à la', 'Piscine'], en: ['to the', 'Swimming pool'], de: ['zum', 'Schwimmbad'] }, markt: { fr: ['au', 'Marché'], en: ['to the', 'Market'], de: ['zum', 'Markt'] }, bahnhof: { fr: ['à la', 'Gare'], en: ['to the', 'Station'], de: ['zum', 'Bahnhof'] },
  wald: { fr: ['à la', 'Forêt'], en: ['to the', 'Forest'], de: ['zum', 'Wald'] }, burg: { fr: ['au', 'Château'], en: ['to the', 'Castle'], de: ['zur', 'Burg'] }, stadion: { fr: ['au', 'Stade'], en: ['to the', 'Stadium'], de: ['zum', 'Stadion'] }, see: { fr: ['au', 'Lac'], en: ['to the', 'Lake'], de: ['zum', 'See'] }, klinik: { fr: ['à l’', 'Hôpital'], en: ['to the', 'Hospital'], de: ['zum', 'Krankenhaus'] },
};
export const NACH = { fr: ['à la', 'au', 'à l’'], en: ['to the'], de: ['zum', 'zur'] };
export const RICHTUNG = [{ h: ['schule', 'kirche', 'rathaus', 'markt', 'bad', 'bahnhof'], m: [0, 4, 7, 11, 15, 19] }, { h: ['schule', 'wald', 'stadion', 'klinik', 'burg', 'see'], m: [0, 5, 9, 12, 17, 22] }];
export const nachHalt = (h, sp) => { const [a, n] = HALT[h][sp], w = sp === 'de' ? n : n.toLowerCase(); return a + (a.endsWith('’') ? '' : ' ') + w; };
export const V = {
  fr: { gruss: 'Bonjour', frage: 'Bonjour !', verb: ['vous allez', 'je veux aller'], ende: '?', ja: 'Oui, montez !', falsch: 'Ah non, je vais dans l’autre sens. Prenez le bus en face.', zu: (h, w, vor) => 'Oui, mais aujourd’hui, l’arrêt ' + h + ' est fermé. Descendez un arrêt ' + (vor ? 'avant' : 'après') + ' : ' + w + '.', danke: 'D’accord, merci !', nochmal: 'Pardon, vous pouvez répéter ?', wie: (t) => gross(t) + ' ? ', naechster: 'Prochain arrêt', stop: 'Arrêt demandé', endhalt: 'Terminus. Tout le monde descend.', linie: 'Ligne', kopf: ['Lundi–vendredi', 'Samedi', 'Dimanche'] },
  en: { gruss: 'Hello', frage: 'Hello!', verb: ['do you go', 'I want to go'], ende: '?', ja: 'Yes, get on!', falsch: 'Oh no, I’m going the other way. Take the bus across the road.', zu: (h, w, vor) => 'Yes, but the stop ' + h + ' is closed today. Get off one stop ' + (vor ? 'earlier' : 'later') + ': ' + w + '.', danke: 'All right, thank you!', nochmal: 'Sorry, could you repeat that?', wie: (t) => gross(t) + '? ', naechster: 'Next stop', stop: 'Stop requested', endhalt: 'This is the last stop. Please get off the bus.', linie: 'Line', kopf: ['Monday–Friday', 'Saturday', 'Sunday'] },
  de: { gruss: 'Guten Tag', frage: 'Guten Tag!', verb: ['fahren Sie', 'ich will'], ende: '?', ja: 'Ja, steigen Sie ein!', falsch: 'Oh nein, ich fahre in die andere Richtung. Nehmen Sie den Bus gegenüber.', zu: (h, w, vor) => 'Ja, aber die Haltestelle ' + h + ' ist heute gesperrt. Steigen Sie eine Haltestelle ' + (vor ? 'vorher' : 'später') + ' aus: ' + w + '.', danke: 'Gut, danke!', nochmal: 'Entschuldigung, können Sie das wiederholen?', wie: (t) => gross(t) + '? ', naechster: 'Nächster Halt', stop: 'Wagen hält', endhalt: 'Endstation. Bitte alle aussteigen.', linie: 'Linie', kopf: ['Montag–Freitag', 'Samstag', 'Sonntag'] },
};
export const nachSatz = (b, sp) => { const T = V[sp], n = b.ziel ? (sp === 'de' ? HALT[b.ziel].de[1] : HALT[b.ziel][sp][1].toLowerCase()) : ''; let t = b.verb || ''; if (b.nach) t += ' ' + b.nach; if (n) t += (b.nach.endsWith('’') ? '' : ' ') + n; t = b.gruss ? T.gruss + (t ? ', ' + t : ', ') : gross(t || ' ').trim(); if (n) t += b.verb === T.verb[0] ? (sp === 'fr' ? ' ?' : '?') : '.'; return t; };
// Fahrplan: je Tagesart (0 Mo–Fr, 1 Sa, 2 So) die Abfahrten ab Schule, Stunden 12–17
export function fahrplan(r, tagart, versatz) { const o = []; for (let h = 12; h <= 17; h++) for (const m of tagart === 0 ? [[2, 22, 42], [12, 32, 52]][r] : tagart === 1 ? [[14, 44], [6, 36]][r] : [[38], [21]][r]) o.push(h * 60 + (m + versatz) % 60); return o.sort((a, b) => a - b); }
export function busPlan(z = Math.random) {
  for (let v = 0; v < 300; v++) {
    const r = z() < 0.5 ? 0 : 1, i = 2 + Math.floor(z() * 3), tag = eins([0, 1, 2, 3, 4, 5, 5, 6], z), tagart = tag < 5 ? 0 : tag === 5 ? 1 : 2, versatz = Math.floor(z() * 5), fuss = 5 + Math.floor(z() * 4), um = 840 + Math.floor(z() * 7) * 30, zu = z() < 0.6 ? (z() < 0.5 ? 'vor' : 'nach') : null, fahrt = RICHTUNG[r].m[i], ok = fahrplan(r, tagart, versatz).filter((t) => t + fahrt + fuss <= um);
    if (!ok.length) continue; const warten = um - (ok[ok.length - 1] + fahrt + fuss); if (warten > 45) continue;
    return { id: 'b6', art: 'bus', r, ziel: RICHTUNG[r].h[i], tag, tagart, versatz, fuss, um, zu, grund: eins(['sport', 'zahn', 'freunde'], z) };
  }
  return null;
}
export const aussteigen = (a) => { const h = RICHTUNG[a.r].h, i = h.indexOf(a.ziel); return h[i + (a.zu === 'vor' ? -1 : a.zu === 'nach' ? 1 : 0)]; };   // wo man wirklich aussteigt
// Ankunft in Minuten: Abfahrt, Ausstieg am Halt x; jeder Halt daneben kostet 6 Minuten zu Fuß mehr, die Umleitung selbst nur 2
export function ankunft(a, ab, x) { const R = RICHTUNG[a.r], i = R.h.indexOf(x), s = R.h.indexOf(aussteigen(a)); return ab + R.m[i] + a.fuss + Math.abs(i - s) * 6; }

