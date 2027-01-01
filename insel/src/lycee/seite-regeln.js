// Regeln zu „Seitenlage“: Wer nicht reagiert und normal atmet, kommt auf die Seite. Wer nicht normal atmet, braucht Druck auf die Brust. Wer antwortet, bleibt liegen, wie es angenehm ist.
// Ablauf nach den gängigen Anleitungen (Rotes Kreuz, gesundheitsinformation.de): naher Arm, ferne Hand an die Wange, fernes Knie, zu sich drehen, Kopf zurück, Atmung weiter prüfen.
export const RUNDEN = {
  hand: { sy: '🤲', titel: 'Griff für Griff', text: 'Die Ringe zeigen, wo du anfasst.' },
  allein: { sy: '🙌', titel: 'Ohne Hinweise', text: 'Du weißt, was als Nächstes kommt.' },
  drei: { sy: '👀', titel: 'Drei Personen', text: 'Jede braucht etwas anderes. Schau genau hin.' },
};
export const ZEIT = 10, FREI = 0.34, NORMAL = [1.2, 5, 8.7], KAUM = [4.3];   // Sekunden prüfen · ab hier ist der Atemweg offen · Atemzüge in 10 Sekunden
// zustand: 'atmet' | 'kaum' (nicht normal) | 'wach'
export function neuerFall(zustand = 'atmet') { return { zustand, wach: 0, atem: 0, ruf: 0, kopf: 0, arm: 0, hand: 0, knie: 0, roll: 0, seiteMal: 0, nach: 0, klemmt: 0, zurueck: 0, druck: 0, falschDruck: 0, falschRoll: 0, fertig: '' }; }
export const frei = (F) => F.kopf >= FREI, liegt = (F) => F.roll > 0.85;
// Wie weit lässt sich der Körper drehen? Ein Arm an der Seite klemmt, ohne angewinkeltes Knie fehlt der Hebel
export const rollGrenze = (F) => (F.knie < 0.75 ? 0.24 : !F.arm ? 0.42 : 1);
export const hindernis = (F) => (F.knie < 0.75 ? 'knie' : !F.arm ? 'arm' : '');
// Atmung fertig geprüft: zählt nur mit offenem Atemweg. Gibt zurück, was zu hören war
export function geprueft(F) { if (!frei(F)) return 'eng'; if (liegt(F)) F.nach = 1; else F.atem = 1; return F.zustand === 'kaum' ? 'kaum' : 'normal'; }
export function drueckt(F) { if (F.zustand === 'kaum') { F.druck = 1; F.fertig = 'druck'; return true; } F.falschDruck = 1; return false; }
// Punkteliste am Ende: [id, geschafft]
export function liste(F) {
  if (F.zustand === 'wach') return [['wach', F.wach], ['bleiben', !F.falschRoll && !F.falschDruck]];
  if (F.zustand === 'kaum') return [['wach', F.wach], ['atem', F.atem], ['ruf', F.ruf], ['druck', F.druck]];
  return [['wach', F.wach], ['atem', F.atem], ['ruf', F.ruf], ['arm', F.arm && !F.klemmt], ['hand', F.hand], ['knie', F.knie > 0.75 && !F.zurueck], ['seite', liegt(F)], ['kopf', liegt(F) && frei(F)], ['nach', F.nach], ...(F.falschDruck ? [['nichtdruck', 0]] : [])];
}
export const richtig = (F) => { const l = Object.fromEntries(liste(F)); return !!(F.zustand === 'wach' ? l.wach && l.bleiben : F.zustand === 'kaum' ? l.druck && l.ruf : l.seite && l.kopf && l.ruf && !F.falschDruck); };
export function sterne(faelle) { if (faelle.length > 1) return faelle.filter(richtig).length; const F = faelle[0], fehlt = liste(F).filter((x) => !x[1]).length; return !fehlt ? 3 : richtig(F) && fehlt <= 2 ? 2 : liegt(F) ? 1 : 0; }
// Was kommt als Nächstes? (Runde „Griff für Griff“)
export const naechstes = (F) => (!F.wach ? 'wach' : !F.atem ? (frei(F) ? 'atem' : 'kopf') : !F.ruf ? 'ruf' : !F.arm ? 'arm' : !F.hand ? 'hand' : F.knie < 0.75 ? 'knie' : !liegt(F) ? 'seite' : !frei(F) ? 'kopf' : !F.nach ? 'atem' : 'fertig');
