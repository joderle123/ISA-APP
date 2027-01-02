// „Post!“: Briefe einordnen, eine Rechnung überweisen, einen Brief verschicken. Reine Rechnung, keine Anzeige.
export const RUNDEN = {
  stapel: { sy: '📬', titel: 'Der Stapel', text: 'Aufreißen, lesen, an den richtigen Ort legen.' },
  zahlen: { sy: '💶', titel: 'Die Rechnung', text: 'Vom Papier ins Handy, ohne Fehler.' },
  senden: { sy: '✉️', titel: 'Abschicken', text: 'Unterschreiben, falten, frankieren.' },
};
export const ORTE = ['zahlen', 'termin', 'ordner', 'weg'];
// richtig: wohin · wichtig: Folge, wenn es anderswo landet · umschlag: wie er von außen aussieht
export const BRIEFE = [
  { id: 'handy', ort: 'zahlen', aussen: 'amt' }, { id: 'zahn', ort: 'termin', aussen: 'weiss' }, { id: 'vertrag', ort: 'ordner', aussen: 'amt' },
  { id: 'angebot', ort: 'weg', aussen: 'rot' }, { id: 'zusage', ort: 'termin', aussen: 'bunt' }, { id: 'pizza', ort: 'weg', aussen: 'bunt' }, { id: 'garantie', ort: 'ordner', aussen: 'weiss' },
];
export const mischen = (l, z = Math.random) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// gelegt: { id: ort }. Fristen gehalten · Belege wiedergefunden · nicht hereingelegt
export const punkteStapel = (g) => [g.handy === 'zahlen' && g.zahn === 'termin' && g.zusage === 'termin', g.vertrag === 'ordner' && g.garantie === 'ordner', g.angebot !== 'zahlen' && g.pizza !== 'zahlen'];
// IBAN mit echter Prüfziffer, aber erfundener Bank (000): gehört niemandem
const mod97 = (s) => { let r = 0; for (const c of s) r = (r * 10 + +c) % 97; return r; };
export const ibanGut = (ziffern) => /^\d{18}$/.test(ziffern) && mod97(ziffern.slice(2) + '2130' + ziffern.slice(0, 2)) === 1;
export function neueRechnung(z = Math.random) {
  let konto = '000'; for (let i = 0; i < 13; i++) konto += Math.floor(z() * 10); const pz = String(98 - mod97(konto + '213000')).padStart(2, '0');
  const [netto, steuer, summe] = [['24,79', '4,21', '29,00'], ['30,00', '5,10', '35,10'], ['40,00', '6,80', '46,80']][Math.floor(z() * 3)], nr = String(20000000 + Math.floor(z() * 9999999)), kunde = String(5000 + Math.floor(z() * 4999));
  return { iban: pz + konto, netto, steuer, summe, nr, kunde };
}
export const gruppen = (z) => ('LU' + z).replace(/(.{4})/g, '$1 ').trim();
export const betrag = (t) => { const n = parseFloat(String(t).replace(',', '.')); return Number.isFinite(n) ? Math.round(n * 100) : 0; };
export const punkteZahlen = (F, e) => [e.fehlIban <= 1, betrag(e.betrag) === betrag(F.summe), e.mitteilung === F.nr];
// Umschlag von vorn: u von links, v von oben (0…1)
export const marke = (p) => !!p && p.u > 0.7 && p.v < 0.45, an = (p) => !!p && p.v > 0.42 && p.u > 0.3, von = (p) => !!p && p.u < 0.5 && p.v < 0.42;
export const wohin = (l) => (!l.marke ? 'ohne' : !marke(l.marke) ? 'marke' : !l.an || (l.von && !von(l.von) && l.von.v >= l.an.v - 0.05) || (l.von && l.an.v < 0.42 && l.von.v > l.an.v) ? 'zurueck' : an(l.an) ? 'da' : 'zurueck');
export const punkteSenden = (s) => [s.datum && s.unterschrift, wohin(s.lage) === 'da' && von(s.lage.von), s.foto];
export const sterne = (p) => Math.max(1, p.filter(Boolean).length);
