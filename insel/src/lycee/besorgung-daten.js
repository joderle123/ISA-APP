// Erledigungen: Bestellen in drei Sprachen. Diese Datei wird NICHT übersetzt (tools/i18n/texte.mjs), die Sätze sind der Lernstoff.
import { WAREN } from './laden-daten.js';
import { busPlan, apothekePlan, coiffeurPlan } from './vorort-daten.js';
import { wegPlan } from './weg-daten.js';
// Waren aus Kundensicht, Reihenfolge = Platz in der Auslage; Preise in Cent (erfunden)
export const PREIS = { croissant: 130, choco: 150, petit: 60, baguette: 140, tarte: 240, fromage: 340, jambon: 360, pomme: 50, jus: 250, eau: 110 };
export const THEKE = Object.keys(PREIS), ESSEN = ['croissant', 'choco', 'petit', 'baguette', 'tarte', 'fromage', 'jambon', 'pomme'], TRINKEN = ['jus', 'eau'];
const ZAHL = { fr: ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'], en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], de: ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'] };
const ZEHN = { fr: ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'], en: ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], de: ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'] };
export function wort(n, sp) {
  if (n < 20) return ZAHL[sp][n]; const z = Math.floor(n / 10), e = n % 10;
  if (sp === 'de') return e ? ZAHL.de[e] + 'und' + ZEHN.de[z] : ZEHN.de[z];
  if (sp === 'en') return ZEHN.en[z] + (e ? '-' + ZAHL.en[e] : '');
  if (z === 7 || z === 9) return ZEHN.fr[z] + (n === 71 ? ' et onze' : '-' + ZAHL.fr[10 + e]); if (n === 80) return 'quatre-vingts';
  return ZEHN.fr[z] + (e === 1 && z < 7 ? ' et un' : e ? '-' + ZAHL.fr[e] : '');
}
export function betrag(c, sp) {
  const e = Math.floor(c / 100), r = c % 100, E = { fr: e === 1 ? ' euro' : ' euros', en: e === 1 ? ' euro' : ' euros', de: ' Euro' }[sp];
  if (!e) return wort(r, sp) + { fr: ' centimes', en: ' cents', de: ' Cent' }[sp];
  return wort(e, sp) + E + (r ? ' ' + wort(r, sp) : '');
}
export const artikel = (id, sp) => WAREN[id][sp][0].split(' ')[0];
export const nomen = (id, n, sp) => (n === 1 ? WAREN[id][sp][0].slice(artikel(id, sp).length + 1) : WAREN[id][sp][1]);
export const EINS = { fr: ['un', 'une'], en: ['a', 'an'], de: ['ein', 'eine', 'einen'] };
export const menge = (id, n, sp) => (n === 1 ? WAREN[id][sp][0] : ZAHL[sp][n] + ' ' + WAREN[id][sp][1]);
export const UND = { fr: 'et', en: 'and', de: 'und' };
// Bausteine: Verben der ersten Bestellung (das letzte klingt fordernd), danach kürzere Anfänge
export const S = {
  fr: { gruss: 'Bonjour', bitte: 's’il vous plaît', verben: ['je voudrais', 'je vais prendre', 'je veux'], mehr: ['Et aussi', 'Je voudrais encore'], alles: 'C’est tout, merci.', frage: 'Bonjour ! Vous désirez ?', nurGruss: 'Bonjour !', gut: 'Très bien.', nochwas: 'Et avec ceci ?', sonst: (w) => 'Désolée, il n’y a plus de ' + w + ' aujourd’hui.', ort: 'C’est pour manger sur place ou à emporter ?', hier: 'Sur place.', mit: 'À emporter, s’il vous plaît.', summe: (t) => 'Alors, ça fait ' + t + ', s’il vous plaît.', knapp: (t) => 'Il manque encore ' + t + '.', passt: 'Merci, c’est parfait.', rueck: 'Merci. Et voici votre monnaie.', weniger: 'Pardon, un de moins, s’il vous plaît.', tschuess: 'Merci, au revoir !', ende: 'Merci, bonne journée !', fehlt: 'Excusez-moi, il manque', ja: 'Ah oui, pardon ! Voilà.', nein: 'Regardez avec moi : tout y est.', wie: 'Pardon, vous pouvez répéter ?', leer: 'Vous ne prenez rien ?' },
  en: { gruss: 'Hello', bitte: 'please', verben: ['I’d like', 'I’ll have', 'I want'], mehr: ['And also', 'I’d also like'], alles: 'That’s all, thanks.', frage: 'Hello! What can I get you?', nurGruss: 'Hello!', gut: 'Very good.', nochwas: 'Anything else?', sonst: (w) => 'Sorry, we’ve run out of ' + w + ' today.', ort: 'Is that to eat in or to take away?', hier: 'To eat in.', mit: 'To take away, please.', summe: (t) => 'So, that’s ' + t + ', please.', knapp: (t) => 'I still need another ' + t + '.', passt: 'Thank you, that’s perfect.', rueck: 'Thank you. And here’s your change.', weniger: 'Sorry, one less of these, please.', tschuess: 'Thank you, goodbye!', ende: 'Thank you, have a nice day!', fehlt: 'Excuse me, I’m missing', ja: 'Oh yes, sorry! Here you are.', nein: 'Let’s look together: it’s all there.', wie: 'Sorry, could you say that again?', leer: 'You don’t want anything?' },
  de: { gruss: 'Guten Tag', bitte: 'bitte', verben: ['ich hätte gern', 'ich nehme', 'ich will'], mehr: ['Und noch', 'Ich hätte noch gern'], alles: 'Das ist alles, danke.', frage: 'Guten Tag! Was darf es sein?', nurGruss: 'Guten Tag!', gut: 'Sehr gern.', nochwas: 'Sonst noch etwas?', sonst: (w) => 'Tut mir leid, ' + w + ' sind heute schon aus.', ort: 'Zum Hieressen oder zum Mitnehmen?', hier: 'Zum Hieressen.', mit: 'Zum Mitnehmen, bitte.', summe: (t) => 'Das macht dann ' + t + ', bitte.', knapp: (t) => 'Es fehlen noch ' + t + '.', passt: 'Danke, das passt genau.', rueck: 'Danke. Und hier ist Ihr Wechselgeld.', weniger: 'Entschuldigung, davon bitte eins weniger.', tschuess: 'Danke, auf Wiedersehen!', ende: 'Danke, schönen Tag noch!', fehlt: 'Entschuldigung, es fehlt', ja: 'Oh ja, Entschuldigung! Bitte schön.', nein: 'Schauen wir zusammen: Es ist alles da.', wie: 'Entschuldigung, wie bitte?', leer: 'Sie nehmen nichts?' },
};
// Sinn der Sätze für die Wortliste am Ende: Schlüssel → Feld in S
export const LERN = ['verben', 'nochwas', 'ort', 'mit', 'fehlt', 'alles'];
const gross = (t) => t[0].toUpperCase() + t.slice(1);
// Satz aus Bausteinen: { gruss, verb (Text), mehr (Text), posten: [{ art, n, id }], bitte }
export function satz(b, sp) {
  const teile = b.posten.map((p) => (p.n === 1 ? p.art : ZAHL[sp][p.n]) + (p.id ? ' ' + nomen(p.id, p.n, sp) : ''));
  let t = ''; if (b.gruss) t = S[sp].gruss + ', '; const v = b.verb || b.mehr || ''; t += b.gruss ? v : gross(v || ' ').trim(); if (teile.length) t += ' ' + teile.join(' ' + UND[sp] + ' ') + (b.und ? ' ' + UND[sp] : ''); if (b.bitte) t += ', ' + S[sp].bitte; return t.trim();
}
export const summe = (korb) => Object.entries(korb).reduce((a, [id, n]) => a + PREIS[id] * n, 0);
export const GELD = [2000, 1000, 500, 200, 100, 50, 20, 10];
export const wenigste = (c) => { const l = []; for (const g of GELD) while (c >= g) { l.push(g); c -= g; } return l; };
const eins = (l, z) => l[Math.floor(z() * l.length)], mische = (l, z) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// Zettel: art 'liste' { soll } mit Ersatz { fuer, statt } oder art 'frei' { essen, trinken, budget, herzhaft }
export function zettel(id, z = Math.random) {
  if (id === 'b4') return anrufPlan(z); if (id === 'b5') return formularPlan(z); if (id === 'b6') return busPlan(z); if (id === 'b7') return apothekePlan(z); if (id === 'b8') return coiffeurPlan(z); if (id === 'b9') return wegPlan(z);
  if (id === 'b1') { const a = eins(['croissant', 'choco'], z), b = eins(['baguette', 'petit', 'eau'], z); return { id, art: 'liste', soll: { [a]: 3 + Math.floor(z() * 3), [b]: 1 + Math.floor(z() * 2) }, geld: [1000, 500, 200, 100, 100, 50, 20, 20, 10], panne: null }; }
  if (id === 'b2') { const paar = eins([['choco', 'croissant'], ['baguette', 'petit'], ['fromage', 'baguette']], z), rest = mische(['pomme', 'eau', 'jus', 'jambon'], z).slice(0, 2), n = 2 + Math.floor(z() * 2); return { id, art: 'liste', soll: { [paar[0]]: n, [rest[0]]: 2 + Math.floor(z() * 2), [rest[1]]: 1 }, aus: paar[0], statt: paar[1], geld: [2000, 1000, 500, 200, 100, 50, 20, 20, 10], panne: eins(['geld', 'ware'], z) }; }
  return { id, art: 'frei', essen: 6, trinken: 2, herzhaft: 2, budget: 1500, geld: [1000, 500, 200, 200, 100, 50, 20, 20, 10], panne: eins(['geld', 'ware', null], z) };
}
const zahl = (korb, ids) => ids.reduce((a, id) => a + (korb[id] || 0), 0);
export function erfuellt(a, korb) {
  if (a.art === 'frei') return zahl(korb, ESSEN) === a.essen && zahl(korb, TRINKEN) === a.trinken && (korb.fromage || 0) >= a.herzhaft && !korb.jambon && summe(korb) <= a.budget;
  const soll = { ...a.soll }; if (a.aus) { const n = soll[a.aus]; delete soll[a.aus]; soll[a.statt] = (soll[a.statt] || 0) + n; } return THEKE.every((id) => (soll[id] || 0) === (korb[id] || 0));
}
// Was an der Theke schiefgeht: eine Ware fehlt oder eine Münze vom Rückgeld
export function panne(a, korb, rueck) {
  const muenzen = rueck.filter((g) => g <= 200 && g >= 50), viele = Object.keys(korb).filter((id) => korb[id] > 1); if (!a.panne) return null;
  if (a.panne === 'geld' && muenzen.length) return { art: 'geld', wert: muenzen[0] }; if (viele.length) return { art: 'ware', id: viele[0] }; return muenzen.length ? { art: 'geld', wert: muenzen[0] } : null;
}

// ---------- Anruf in der Praxis ----------
export const TAGE = { fr: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], de: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'] };
export function uhr(m, sp) {   // Minuten seit Mitternacht → gesprochene Uhrzeit
  const h = Math.floor(m / 60), r = m % 60; if (sp === 'fr') return wort(h, 'fr') + ' heures' + (r ? ' ' + wort(r, 'fr') : ''); if (sp === 'de') return wort(h, 'de') + ' Uhr' + (r ? ' ' + wort(r, 'de') : '');
  return wort(h > 12 ? h - 12 : h, 'en') + (r ? ' ' + wort(r, 'en') : ' o’clock') + (h < 12 ? ' in the morning' : ' in the afternoon');
}
export const tagUm = (t, sp) => TAGE[sp][t[0]] + { fr: ' à ', en: ' at ', de: ' um ' }[sp] + uhr(t[1], sp);
export const A = {
  fr: { hallo: 'Cabinet dentaire des Collines, bonjour !', wunsch: ['Bonjour, je voudrais prendre un rendez-vous.', 'Bonjour, je voudrais annuler mon rendez-vous.', 'Bonjour, vous êtes ouverts aujourd’hui ?'], verwirrt: ['Je ne trouve aucun rendez-vous. Vous voulez en prendre un ?', 'Oui, jusqu’à dix-huit heures. Vous voulez un rendez-vous ?'], ja: 'Oui, s’il vous plaît.', warum: 'D’accord. C’est pour un contrôle, ou vous avez mal ?', grund: { kontrolle: 'C’est pour un contrôle.', weh: 'J’ai mal à une dent.' }, da: { kontrolle: 'Très bien.', weh: 'Je comprends, on fait vite.' }, angebot: ['J’ai une place #. Ça vous convient ?', 'Alors, #, c’est possible ?', 'Sinon, #. Ça va ?', 'Il me reste encore #.'], passt: 'Oui, ça me convient.', nicht: 'Non, désolé, là je ne peux pas.', nichts: 'Je n’ai plus de place cette semaine. Rappelez lundi, s’il vous plaît.', wieder: 'Je répète : #. C’est bien ça ?', genau: 'Oui, c’est ça. Merci !', falsch: 'Non, c’est #.', ah: 'Pardon, vous avez raison : #. À bientôt !', bis: 'Parfait. À bientôt !', noch: 'Pardon, vous pouvez répéter ?' },
  en: { hallo: 'Hills Dental Practice, good morning!', wunsch: ['Hello, I’d like to make an appointment.', 'Hello, I’d like to cancel my appointment.', 'Hello, are you open today?'], verwirrt: ['I can’t find an appointment. Would you like to make one?', 'Yes, until six o’clock. Would you like an appointment?'], ja: 'Yes, please.', warum: 'All right. Is it for a check-up, or are you in pain?', grund: { kontrolle: 'It’s for a check-up.', weh: 'I’ve got toothache.' }, da: { kontrolle: 'Very good.', weh: 'I see, we’ll be quick.' }, angebot: ['I have a slot on #. Does that suit you?', 'How about #?', 'Otherwise, #. Is that all right?', 'I’ve still got #.'], passt: 'Yes, that suits me.', nicht: 'No, sorry, I can’t make it then.', nichts: 'I have nothing left this week. Please call again on Monday.', wieder: 'Let me repeat: #. Is that right?', genau: 'Yes, that’s right. Thank you!', falsch: 'No, it’s #.', ah: 'Sorry, you’re right: #. See you soon!', bis: 'Perfect. See you soon!', noch: 'Sorry, could you repeat that?' },
  de: { hallo: 'Zahnarztpraxis des Collines, guten Tag!', wunsch: ['Guten Tag, ich möchte einen Termin machen.', 'Guten Tag, ich möchte meinen Termin absagen.', 'Guten Tag, haben Sie heute offen?'], verwirrt: ['Ich finde keinen Termin. Möchten Sie einen machen?', 'Ja, bis achtzehn Uhr. Möchten Sie einen Termin?'], ja: 'Ja, bitte.', warum: 'Gut. Ist es zur Kontrolle oder haben Sie Schmerzen?', grund: { kontrolle: 'Es ist zur Kontrolle.', weh: 'Mir tut ein Zahn weh.' }, da: { kontrolle: 'Sehr gut.', weh: 'Verstehe, wir machen schnell.' }, angebot: ['Ich habe etwas frei am #. Passt Ihnen das?', 'Wie wäre es am #?', 'Sonst am #. Geht das?', 'Ich hätte noch am # etwas.'], passt: 'Ja, das passt.', nicht: 'Nein, da kann ich leider nicht.', nichts: 'Diese Woche habe ich nichts mehr. Rufen Sie bitte am Montag wieder an.', wieder: 'Ich wiederhole: #. Stimmt das?', genau: 'Ja, genau. Danke!', falsch: 'Nein, es ist #.', ah: 'Entschuldigung, Sie haben recht: #. Bis bald!', bis: 'Sehr gut. Bis bald!', noch: 'Entschuldigung, können Sie das wiederholen?' },
};
// Meine Woche: [Tag, von, bis, Kennung]. Der Weg zur Praxis dauert 20 Minuten, der Termin 30.
export const WEG = 20, DAUER = 30;
export const frei = (belegt, [tag, m]) => !belegt.some(([t, v, b]) => t === tag && m - WEG < b && m + DAUER + WEG > v);
export function anrufPlan(z = Math.random) {
  const belegt = [0, 1, 2, 3, 4].map((t) => [t, 480, t === 2 ? 720 : 850, 'schule']), extra = mische([0, 1, 3, 4], z); belegt.push([extra[0], 990, 1080, 'training'], [extra[1], 870, 930, 'foerder']); if (z() < 0.5) belegt.push([2, 780, 840, 'essen']);
  const alle = []; for (let t = 0; t < 5; t++) for (let m = 540; m <= 1050; m += 30) alle.push([t, m]); const ja = mische(alle.filter((x) => x[1] >= 780 && frei(belegt, x)), z), nein = mische(alle.filter((x) => x[1] >= 810 && !frei(belegt, x)), z), n = 1 + Math.floor(z() * 2), a = nein.slice(0, n).concat([ja[0]], nein.slice(n, n + 1), [ja[1]]).slice(0, 4);
  return { id: 'b4', art: 'anruf', belegt, grund: z() < 0.5 ? 'kontrolle' : 'weh', angebote: a, dreher: z() < 0.6 ? (z() < 0.5 ? 'tag' : 'zeit') : null };
}
export const verdreht = (t, art) => (art === 'tag' ? [(t[0] + 1) % 5, t[1]] : [t[0], t[1] + (t[1] >= 960 ? -60 : 60)]);
// ---------- Formular im Sekretariat ----------
// Erfundene Personen. Feld: [Kennung, Pflicht]; frei = freiwillig, nie = gehört in kein Formular
export const PERSONEN = [
  { name: 'Weber', vorname: 'Sam', geb: '14.03.2011', strasse: '8, rue du Moulin', plz: 'L-6112', ort: 'Junglinster', land: 'Luxembourg' }, { name: 'Da Costa', vorname: 'Lou', geb: '02.11.2010', strasse: '25, rue des Jardins', plz: 'L-6830', ort: 'Berbourg', land: 'Portugal' }, { name: 'Haas', vorname: 'Kim', geb: '27.06.2011', strasse: '3, route de Trèves', plz: 'L-6793', ort: 'Grevenmacher', land: 'Allemagne' }, { name: 'Moreau', vorname: 'Alix', geb: '09.12.2009', strasse: '41, rue de la Gare', plz: 'L-7535', ort: 'Mersch', land: 'France' }];
export const FELD = {
  fr: { titel: 'Demande de certificat de scolarité', name: 'Nom', vorname: 'Prénom', geb: 'Date de naissance', strasse: 'Rue et numéro', plz: 'Code postal', ort: 'Localité', land: 'Nationalité (facultatif)', zweck: 'Motif de la demande', datum: 'Fait le', unter: 'Signature', zwecke: { sport: 'Inscription au club de sport', bus: 'Carte de bus', bourse: 'Bourse' } },
  en: { titel: 'Request for a school certificate', name: 'Surname', vorname: 'First name', geb: 'Date of birth', strasse: 'Street and number', plz: 'Postcode', ort: 'Town', land: 'Nationality (optional)', zweck: 'Reason for request', datum: 'Date', unter: 'Signature', zwecke: { sport: 'Joining a sports club', bus: 'Bus card', bourse: 'Grant' } },
  de: { titel: 'Antrag auf Schulbescheinigung', name: 'Nachname', vorname: 'Vorname', geb: 'Geburtsdatum', strasse: 'Straße und Hausnummer', plz: 'Postleitzahl', ort: 'Ort', land: 'Staatsangehörigkeit (freiwillig)', zweck: 'Zweck', datum: 'Datum', unter: 'Unterschrift', zwecke: { sport: 'Anmeldung im Sportverein', bus: 'Buskarte', bourse: 'Beihilfe' } },
};
export const FELDER = ['name', 'vorname', 'geb', 'strasse', 'plz', 'ort', 'land', 'zweck', 'datum', 'unter'], FREIWILLIG = ['land'];
export const formularPlan = (z = Math.random) => ({ id: 'b5', art: 'formular', p: Math.floor(z() * PERSONEN.length), zweck: eins(['sport', 'bus', 'bourse'], z) });
export const SAGT = { fr: ['Regardez, ici il y a une erreur.', 'Merci. Le certificat est prêt demain matin.'], en: ['Look, there’s a mistake here.', 'Thank you. The certificate will be ready tomorrow morning.'], de: ['Schauen Sie, hier stimmt etwas nicht.', 'Danke. Die Bescheinigung ist morgen früh fertig.'] };
export const BON = { fr: ['Total', 'Reçu', 'Rendu'], en: ['Total', 'Cash', 'Change'], de: ['Summe', 'Gegeben', 'Zurück'] };
