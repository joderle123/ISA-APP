// Annexe Junglinster – der Schul-Pass: Abzeichen für Lernen und Pause (Umbau 3.12.2026: keine Story-Abzeichen mehr).
// Jedes Abzeichen prüft nur den Spielstand (S) – keine neuen Zähler nötig. Gesperrte zeigen einen Hinweis statt des Titels.
const m = (S) => S.merke || {};
export const ABZEICHEN = [
  // Pause und offene Welt
  { id: 'korb3', sy: '🏀', t: 'Korbjäger', hinweis: '3 von 5 Freiwürfen am Hof', test: (S) => (m(S).korbRekord || 0) >= 3 },
  { id: 'dreier', sy: '🎯', t: 'Von draußen', hinweis: '2 Dreier in einer Runde', test: (S) => (m(S).dreierRekord || 0) >= 2 },
  { id: 'skate', sy: '🛹', t: 'Skate-Ecke', hinweis: '5 Punkte auf dem Brett', test: (S) => (m(S).skateRekord || 0) >= 5 },
  { id: 'tt', sy: '🏓', t: 'Tischtennis-Ass', hinweis: '5 Bälle zurückspielen', test: (S) => (m(S).ttRekord || 0) >= 5 },
  { id: 'lesen', sy: '📚', t: 'Leseratte', hinweis: '3 Hefte in der Lese-Ecke lesen', test: (S) => (m(S).gelesen || []).length >= 3 },
  { id: 'snack', sy: '🍫', t: 'Snack-Profi', hinweis: 'Der Automat kennt dich', test: (S) => (m(S).automat || 0) >= 3 },
  { id: 'kevin', sy: '🌵', t: 'Kevins Albtraum', hinweis: 'Gieß weiter. Auch wenn Kevin böse guckt.', test: (S) => (m(S).gegossen || 0) > 3 },
  { id: 'pinn', sy: '📌', t: 'Gut informiert', hinweis: 'Das Brett in der Halle dreimal öffnen', test: (S) => (m(S).pinnwand || 0) >= 3 },
  { id: 'winken', sy: '🙋', t: 'Winke-Welle', hinweis: 'Auf dem Hof winken (Smiley-Knopf). Zehnmal winkt jemand zurück.', test: (S) => (m(S).gewunken || 0) >= 10 },
  { id: 'tt11', sy: '🏓', t: 'Bis elf', hinweis: 'Ein Tischtennis-Spiel bis 11 gewinnen', test: (S) => (m(S).ttSiege || 0) >= 1 },
  { id: 'skateGold', sy: '🛹', t: 'Gold am Board', hinweis: 'Skate-Session mit 45 Punkten', test: (S) => (m(S).skateMedaille || 0) >= 3 },
  { id: 'foto', sy: '📷', t: 'Fotograf:in', hinweis: 'Im Fotomodus (📷) ein Bild speichern', test: (S) => (m(S).fotos || 0) >= 1 },
  // Lernen (Umbau 3.12.2026: das Spiel ist ein Lernort)
  { id: 'blatt1', sy: '📝', t: 'Angefangen', hinweis: 'Ein Arbeitsblatt am eigenen Platz bearbeiten', test: (S) => (m(S).lernen || 0) >= 1 },
  { id: 'lern10', sy: '📚', t: 'Dranbleiben', hinweis: '10× lernen (Blatt oder Lektion)', test: (S) => (m(S).lernen || 0) >= 10 },
  { id: 'probe1', sy: '🏆', t: 'Boss besiegt', hinweis: 'Einen Probe-Test im Prüfungs-Training schaffen', test: (S) => Object.entries((m(S).km && m(S).km.fertig) || {}).some(([c, e]) => /^TEST-/.test(c) && e && e.spiel && e.spiel.belohnt) },
  { id: 'kompass1', sy: '🧭', t: 'Kompass', hinweis: 'Ein Kompass-Kapitel in der Aula vertiefen', test: (S) => Object.keys((m(S).km && m(S).km.fertig) || {}).some((c) => /^KP/.test(c)) },
  { id: 'kompass9', sy: '🗺️', t: 'Weit gekommen', hinweis: '9 Kompass-Kapitel vertiefen', test: (S) => Object.keys((m(S).km && m(S).km.fertig) || {}).filter((c) => /^KP/.test(c)).length >= 9 },
  // Bauen und gestalten (25.12.2026)
  { id: 'bruecke1', sy: '🌉', t: 'Hält!', hinweis: 'Im Atelier eine Brücke bauen, die den Test aushält', test: (S) => Object.keys((m(S).bruecke || {}).st || {}).length >= 1 },
  { id: 'bruecke6', sy: '🚚', t: 'Statik verstanden', hinweis: 'Alle 6 Brücken im Atelier', test: (S) => Object.keys((m(S).bruecke || {}).st || {}).length >= 6 },
  { id: 'robo4', sy: '🤖', t: 'Lieferdienst', hinweis: '4 Lager im Informatikraum lösen', test: (S) => Object.keys((m(S).robo || {}).st || {}).length >= 4 },
  { id: 'muster1', sy: '🎨', t: 'Ausgestellt', hinweis: 'Im Kunstraum ein Muster aufhängen', test: (S) => ((m(S).muster || {}).bilder || []).length >= 1 },
  { id: 'beet1', sy: '🌱', t: 'Erste Ernte', hinweis: 'Im Gewächshaus säen, lernen, ernten', test: (S) => Object.keys((m(S).beet || {}).ernte || {}).length >= 1 },
  { id: 'beet6', sy: '🌈', t: 'Alle Sorten', hinweis: 'Jede der 6 Pflanzen einmal ernten', test: (S) => Object.keys((m(S).beet || {}).ernte || {}).length >= 6 },
  { id: 'ansage3', sy: '🧱', t: 'Klar gesagt', hinweis: 'Im SePAS-Raum 3 Pläne fehlerfrei nachbauen', test: (S) => ((m(S).ansage || {}).perfekt || 0) >= 3 },
  { id: 'herz75', sy: '❤️', t: 'Ruhige Hände', hinweis: 'In der Sporthalle beim Herzdruck 75 % im grünen Bereich', test: (S) => ((m(S).herz || {}).best || {}).druck >= 75 || ((m(S).herz || {}).best || {}).atem >= 75 },
  { id: 'fahrt3', sy: '🚌', t: 'Immer pünktlich', hinweis: 'An der Haltestelle drei Fahrarten mit 3 Sternen', test: (S) => Object.values((m(S).fahrt || {}).best || {}).filter((x) => x === 3).length >= 3 },
  { id: 'kueche4', sy: '🥞', t: 'Vier Gerichte', hinweis: 'In der Kantine vier Gerichte nach Rezept', test: (S) => (((m(S).kueche || {}).gerichte) || []).length >= 4 },
  { id: 'kasse10', sy: '💶', t: 'Schnelle Kasse', hinweis: 'In der großen Pause 10 Leute richtig bedienen', test: (S) => ((m(S).kasse || {}).eilig || 0) >= 10 },
  { id: 'falle2', sy: '🕵️', t: 'Scharfer Blick', hinweis: 'Im Informatikraum: Nachrichten und Adressen mit 3 Sternen', test: (S) => ((m(S).falle || {}).best || {}).fall === 3 && ((m(S).falle || {}).best || {}).adresse === 3 },
  { id: 'monat3', sy: '🐷', t: 'Gut eingeteilt', hinweis: 'Sekretariat: „Mein Monat“ mit 3 Sternen schaffen', test: (S) => ['taschen', 'lehre', 'wohnung'].some((l) => ((m(S).monat || {}).best || {})[l] === 3) },
  { id: 'posten3', sy: '🧭', t: 'Pfadfinder', hinweis: 'Postenlauf auf dem Hof: alle vier Strecken schaffen', test: (S) => Object.keys((m(S).posten || {}).best || {}).length >= 4 },
  { id: 'strom9', sy: '⚡', t: 'Unter Strom', hinweis: 'Atelier: alle neun Stromkreise zum Laufen bringen', test: (S) => ['lampe', 'schalter', 'presse', 'hell', 'klingel', 'flur', 'nacht', 'treppe', 'meister'].every((l) => ((m(S).strom || {}).best || {})[l] > 0) },
  { id: 'zimmer3', sy: '📐', t: 'Raumplaner', hinweis: 'Kunstraum: alle drei Zimmer im Zimmerplan passend einrichten', test: (S) => ['klein', 'schmal', 'studio'].every((l) => ((m(S).zimmer || {}).best || {})[l] > 0) },
  { id: 'brems3', sy: '🚗', t: 'Rechtzeitig gestoppt', hinweis: 'Vor der Schule: alle drei Aufgaben im Bremspunkt mit 3 Sternen', test: (S) => ['stopp', 'reicht', 'tempo'].every((l) => ((m(S).brems || {}).best || {})[l] === 3) },
  { id: 'waesche3', sy: '🧺', t: 'Kein rosa T-Shirt', hinweis: 'In der Sporthalle: Waschtag und Zeichen lesen mit 3 Sternen', test: (S) => ['tag', 'zeichen'].every((l) => ((m(S).waesche || {}).best || {})[l] === 3) },
  { id: 'rad3', sy: '🚲', t: 'Selbst repariert', hinweis: 'Im Atelier: alle drei Aufgaben der Radwerkstatt mit 3 Sternen', test: (S) => ['platt', 'check', 'gang'].every((l) => ((m(S).rad || {}).best || {})[l] === 3) },
  { id: 'laden3', sy: '🥐', t: 'Voilà!', hinweis: 'Boulangerie: in einer Sprache alle drei Schichten mit 3 Sternen', test: (S) => ['fr', 'en', 'de'].some((l) => ['ruhig', 'betrieb', 'andrang'].every((a) => ((m(S).laden || {}).best || {})[l + ':' + a] === 3)) },
  { id: 'notruf3', sy: '☎️', t: 'Gut gemeldet', hinweis: 'Eingangshalle: alle drei Übungen am roten Telefon mit 3 Sternen', test: (S) => ['anruf', 'sort', 'zeit'].every((l) => ((m(S).notruf || {}).best || {})[l] === 3) },
  { id: 'band3', sy: '♻️', t: 'Sauber getrennt', hinweis: 'Kantine: alle drei Stufen am Fließband mit 3 Sternen', test: (S) => ['ruhig', 'band', 'profi'].every((l) => ((m(S).band || {}).best || {})[l] === 3) },
  { id: 'bau3', sy: '🔧', t: 'Hält bombenfest', hinweis: 'Atelier: Hocker, Regal und Schreibtisch mit 3 Sternen', test: (S) => ['hocker', 'regal', 'tisch'].every((l) => ((m(S).bau || {}).best || {})[l] === 3) },
  { id: 'augen3', sy: '📏', t: 'Messgenau', hinweis: 'Saal 1.06: Augenmaß ohne Hilfe mit 3 Sternen', test: (S) => ((m(S).augen || {}).best || {}).genau === 3 },
  { id: 'tresor8', sy: '🔐', t: 'Tresorknacker', hinweis: 'Im CDI 8 Fundstücke aus dem Tresor holen', test: (S) => ((m(S).tresor || {}).fund || []).length >= 8 },
  { id: 'welt3', sy: '🌍', t: 'Weltkenner', hinweis: 'Am Globus in 3 Themen 10 Sterne holen', test: (S) => Object.values((m(S).globus || {}).best || {}).filter((n) => n >= 10).length >= 3 },
  { id: 'lux3', sy: '🗺️', t: 'Landeskenner', hinweis: 'Lesesaal: bei „Kennst du Luxemburg?“ Städte, Orte und Flüsse mit 3 Sternen', test: (S) => ['stadt', 'ort', 'fluss'].every((l) => ((m(S).lux || {}).best || {})[l] === 3) },
  { id: 'hof3', sy: '🏗️', t: 'Hof-Ausbau', hinweis: '3 Dinge in den Hof bauen (Bautafel)', test: (S) => (m(S).hofbau || []).length >= 3 },
];

// Neue Abzeichen finden (gibt die neu verdienten zurück und merkt sie im Spielstand)
export function neuePassAbzeichen(S) {
  S.pass = S.pass || [];
  const neu = ABZEICHEN.filter((a) => !S.pass.includes(a.id) && (() => { try { return a.test(S); } catch (e) { return false; } })());
  neu.forEach((a) => S.pass.push(a.id));
  return neu;
}
