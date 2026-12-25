// Maße, Schriften und feste Texte der Arbeitsblätter.
import { Font } from '@react-pdf/renderer'
import type { Layout, Sprache } from '../typen'
import { trennung } from '../../lib/trennung'

Font.registerHyphenationCallback(trennung)

/** Namen der angemeldeten Schriften (Font.register) */
const NAME = { kind: 'CDSE Kinderschrift', jugend: 'CDSE Inter', titel: 'CDSE Manrope', lesen: 'CDSE Atkinson', kopf: 'CDSE Lexend' }
/** Mathe-Zeichen, die die Hauptschriften nicht haben (√ α β γ ⊥ ∥ ∟ ℤ ℚ ≥, Hochzahlen ⁰–⁹): ein kleiner Auszug aus DejaVu Sans
 *  springt pro Zeichen ein (react-pdf: fontFamily als Liste). Darum ist jede Schrift unten eine Liste [Hauptschrift, Zeichen]. */
export const SCHRIFT_ZEICHEN = 'CDSE Zeichen'
const mitZeichen = (name: string): string[] => [name, SCHRIFT_ZEICHEN]

export const SCHRIFT = {
  kind: mitZeichen(NAME.kind),
  jugend: mitZeichen(NAME.jugend),
  titel: mitZeichen(NAME.titel),
  /** Fließtext der Jugend-Blätter (C4–ES): Atkinson Hyperlegible – für schwache Leser und Leserinnen gemacht (I/l/1, b/d klar
   *  unterscheidbar), dieselbe Schrift wie in den Modulheften. Lehrerseiten und Skills-Kurs bleiben in Inter. */
  lesen: mitZeichen(NAME.lesen),
  /** Blatt-Titel (alle Stufen): Lexend, wie die Überschriften der Modulhefte. */
  kopf: mitZeichen(NAME.kopf),
}

let registriert = false

/**
 * Schriften anmelden (SIL Open Font License 1.1). `quelle` liefert für einen
 * Dateinamen die Adresse: im Browser eine eingebettete data:-URL, im
 * Node-Skript den Dateipfad.
 */
export function registriereSchriften(quelle: (datei: string) => string): void {
  if (registriert) return
  registriert = true
  Font.register({
    family: NAME.kind,
    fonts: [
      { src: quelle('Kinderschrift-Regular.ttf'), fontWeight: 400 },
      { src: quelle('Kinderschrift-Bold.ttf'), fontWeight: 700 },
    ],
  })
  Font.register({
    family: NAME.jugend,
    fonts: [
      { src: quelle('Inter-Regular.ttf'), fontWeight: 400 },
      { src: quelle('Inter-SemiBold.ttf'), fontWeight: 600 },
      { src: quelle('Inter-SemiBold.ttf'), fontWeight: 700 },
    ],
  })
  Font.register({
    family: NAME.lesen,
    fonts: [
      { src: quelle('Atkinson-Regular.ttf'), fontWeight: 400 },
      { src: quelle('Atkinson-Bold.ttf'), fontWeight: 600 },
      { src: quelle('Atkinson-Bold.ttf'), fontWeight: 700 },
    ],
  })
  Font.register({
    family: NAME.kopf,
    fonts: [
      { src: quelle('Lexend-SemiBold.ttf'), fontWeight: 600 },
      { src: quelle('Lexend-Bold.ttf'), fontWeight: 700 },
      { src: quelle('Lexend-Bold.ttf'), fontWeight: 800 },
    ],
  })
  Font.register({
    family: SCHRIFT_ZEICHEN,
    fonts: [
      { src: quelle('Zeichen-Regular.ttf'), fontWeight: 400 },
      { src: quelle('Zeichen-Bold.ttf'), fontWeight: 600 },
      { src: quelle('Zeichen-Bold.ttf'), fontWeight: 700 },
      { src: quelle('Zeichen-Bold.ttf'), fontWeight: 800 },
    ],
  })
  Font.register({
    family: NAME.titel,
    fonts: [
      { src: quelle('Manrope-Bold.ttf'), fontWeight: 700 },
      { src: quelle('Manrope-ExtraBold.ttf'), fontWeight: 800 },
    ],
  })
}

export interface Masse {
  layout: Layout
  schrift: string[]
  fett: 600 | 700
  basis: number
  klein: number
  titel: number
  untertitel: number
  /** Abstand der Schreiblinien */
  zeile: number
  /** Abstand zwischen Bausteinen */
  abstand: number
  /** Durchmesser der Aufgabennummer */
  nummer: number
  lh: number
  /** Größe von Kästchen/Kreisen zum Ankreuzen */
  kaestchen: number
  /** Satz-Ausgleich (satz.ts): Faktor für große Zeichnungen und feste Höhen; ohne Angabe 1 */
  bild?: number
  /** Satz-Ausgleich: Grundhöhe für Kästen, Felder und Tabellenzeilen (wächst weiter als die Schreibzeile); ohne Angabe `zeile` */
  kasten?: number
  /** Satz-Ausgleich: zusätzlicher Abstand vor jedem Baustein in pt */
  luft?: number
  /** Satz-Ausgleich: zusätzlicher Abstand vor dem Rückblick am Ende – er steht dann unten auf der Seite */
  rest?: number
}

export const MASSE: Record<Layout, Masse> = {
  bild: { layout: 'bild', schrift: SCHRIFT.kind, fett: 700, basis: 15, klein: 11, titel: 27, untertitel: 13, zeile: 36, abstand: 16, nummer: 24, lh: 1.3, kaestchen: 17 },
  gross: { layout: 'gross', schrift: SCHRIFT.kind, fett: 700, basis: 14, klein: 10, titel: 25, untertitel: 13, zeile: 32, abstand: 14, nummer: 22, lh: 1.34, kaestchen: 15 },
  mittel: { layout: 'mittel', schrift: SCHRIFT.kind, fett: 700, basis: 12, klein: 9.4, titel: 22, untertitel: 11.6, zeile: 26, abstand: 12, nummer: 19, lh: 1.4, kaestchen: 12.5 },
  // Toolbox-Umbau 21.11.: Atkinson Hyperlegible statt Inter, Grundschrift 10,2 → 10,6 pt, Kleinschrift 8,5 → 9 pt (8,5 war für die Zielgruppe zu klein).
  jugend: { layout: 'jugend', schrift: SCHRIFT.lesen, fett: 700, basis: 10.5, klein: 9, titel: 21, untertitel: 10.8, zeile: 23, abstand: 11, nummer: 17, lh: 1.4, kaestchen: 10.5 },
}

/** Skills-Kurs, Look „spiel“: größere Schrift und mehr Luft als das Jugend-Layout – weniger Text je Seite, alles gut lesbar. */
export const SPIEL_MASSE: Masse = { ...MASSE.jugend, schrift: SCHRIFT.jugend, fett: 600, basis: 11.4, klein: 9.2, titel: 28, untertitel: 11.8, zeile: 27, abstand: 13, nummer: 22, lh: 1.42, kaestchen: 12.5 }

/** Lehrerseite: immer sachlich gesetzt. */
export const LEHRER_MASSE: Masse = { ...MASSE.jugend, schrift: SCHRIFT.jugend, fett: 600, lh: 1.46, basis: 9.6, klein: 8.2, titel: 18, untertitel: 10 }

export const SEITE = { rand: 40, oben: 30, unten: 46 }

type Texte = Record<
  | 'name'
  | 'datum'
  | 'arbeitsblatt'
  | 'lehrer'
  | 'ziel'
  | 'ablauf'
  | 'hintergrund'
  | 'differenzierung'
  | 'leichter'
  | 'schwerer'
  | 'impulse'
  | 'tipps'
  | 'achtung'
  | 'material'
  | 'quellen'
  | 'eldib'
  | 'stufe'
  | 'sozialform'
  | 'dauer'
  | 'einzeln'
  | 'gruppe'
  | 'klasse'
  | 'anleitung'
  | 'seite'
  | 'rueckblick'
  | 'wenn'
  | 'dann'
  | 'beispiel'
  | 'zeichnen'
  | 'datumUnterschrift'
  | 'tipp'
  | 'wissen'
  | 'merke'
  | 'hilfe'
  | 'notfall'
  | 'vertrauen'
  | 'telefon'
  | 'ich'
  | 'meinZiel'
  | 'leicht'
  | 'mittel'
  | 'schwer'
  | 'loesungen'
  | 'summe'
  | 'stufen'
  | 'meinZeichen'
  | 'schneidenWort'
  | 'faltenWort'
  | 'klebenWort'
  | 'start'
  | 'spielziel'
  | 'wuerfeln'
  | 'ende'
  | 'buchVon'
  | 'finde'
  | 'erwachsene'
  | 'niveauStern'
  | 'niveauEinstieg',
  string
>

export const TEXTE: Record<Sprache, Texte> = {
  de: {
    name: 'Name',
    datum: 'Datum',
    arbeitsblatt: 'Arbeitsblatt',
    lehrer: 'Für die Lehrperson',
    ziel: 'Ziel',
    ablauf: 'Ablauf',
    hintergrund: 'Fachlicher Hintergrund',
    differenzierung: 'Differenzierung',
    leichter: 'Leichter',
    schwerer: 'Anspruchsvoller',
    impulse: 'Gesprächsimpulse',
    tipps: 'Aus der Praxis',
    achtung: 'Achtung',
    material: 'Material',
    quellen: 'Quellen',
    eldib: 'ELDiB-Ziele',
    stufe: 'Stufe',
    sozialform: 'Sozialform',
    dauer: 'Dauer',
    einzeln: 'Einzeln',
    gruppe: 'Kleingruppe',
    klasse: 'Klasse',
    anleitung: 'Für Erwachsene',
    seite: 'Seite',
    rueckblick: 'So war das Blatt für mich:',
    wenn: 'Wenn …',
    dann: '… dann',
    beispiel: 'Beispiel',
    zeichnen: 'Zeichne hier.',
    datumUnterschrift: 'Datum',
    tipp: 'Tipp',
    wissen: 'Gut zu wissen',
    merke: 'Merke',
    hilfe: 'Hier bekommst du Hilfe',
    notfall: 'Hilfe – rund um die Uhr oder anonym',
    vertrauen: 'Meine Vertrauensperson',
    telefon: 'Telefon',
    ich: 'Ich',
    meinZiel: 'Mein Ziel',
    leicht: 'leicht',
    mittel: 'geht so',
    schwer: 'schwer',
    loesungen: 'Lösungen',
    summe: 'Summe',
    stufen: 'Punkte an den Aufgaben: 1 = Basis, 2 = Kern, 3 = Plus',
    meinZeichen: 'Mein Zeichen',
    schneidenWort: 'schneiden',
    faltenWort: 'falten',
    klebenWort: 'kleben',
    start: 'Start',
    spielziel: 'Ziel',
    wuerfeln: 'Würfeln und gehen',
    ende: 'Ende',
    buchVon: 'Das Buch von',
    finde: 'Finde',
    erwachsene: 'Erwachsene schneiden',
    niveauStern: 'Stern-Aufgabe: für ältere oder schnellere Kinder',
    niveauEinstieg: 'Einstieg: die einfachste Aufgabe – für alle',
  },
  fr: {
    name: 'Nom',
    datum: 'Date',
    arbeitsblatt: 'Fiche',
    lehrer: 'Pour l’équipe pédagogique',
    ziel: 'Objectif',
    ablauf: 'Déroulement',
    hintergrund: 'Repères théoriques',
    differenzierung: 'Différenciation',
    leichter: 'Plus simple',
    schwerer: 'Plus exigeant',
    impulse: 'Pistes pour l’échange',
    tipps: 'Conseils pratiques',
    achtung: 'Attention',
    material: 'Matériel',
    quellen: 'Sources',
    eldib: 'Objectifs ELDiB',
    stufe: 'Niveau',
    sozialform: 'Organisation',
    dauer: 'Durée',
    einzeln: 'Individuel',
    gruppe: 'Petit groupe',
    klasse: 'Classe',
    anleitung: 'Pour l’adulte',
    seite: 'Page',
    rueckblick: 'Cette fiche, pour moi, c’était :',
    wenn: 'Si …',
    dann: '… alors',
    beispiel: 'Exemple',
    zeichnen: 'Dessine ici.',
    datumUnterschrift: 'Date',
    tipp: 'Astuce',
    wissen: 'Bon à savoir',
    merke: 'À retenir',
    hilfe: 'Où trouver de l’aide',
    notfall: 'De l’aide – jour et nuit ou anonyme',
    vertrauen: 'Ma personne de confiance',
    telefon: 'Téléphone',
    ich: 'Moi',
    meinZiel: 'Mon objectif',
    leicht: 'facile',
    mittel: 'moyen',
    schwer: 'difficile',
    loesungen: 'Solutions',
    summe: 'Total',
    stufen: 'Points à côté des exercices : 1 = base, 2 = standard, 3 = approfondissement',
    meinZeichen: 'Mon symbole',
    schneidenWort: 'découper',
    faltenWort: 'plier',
    klebenWort: 'coller',
    start: 'Départ',
    spielziel: 'Arrivée',
    wuerfeln: 'Lancer le dé et avancer',
    ende: 'Fin',
    buchVon: 'Le livre de',
    finde: 'Trouve',
    erwachsene: 'Découpe par un adulte',
    niveauStern: 'Tâche étoile : pour les enfants plus grands ou plus rapides',
    niveauEinstieg: 'Entrée : la tâche la plus simple – pour tous',
  },
}

const NBSP = String.fromCharCode(160)
const NNBSP = String.fromCharCode(0x202f)

const EINHEIT = /(\d) (?=(?:(?:[kcdm]|da|h)?m[²³]?|[km]?g|[cdmh]?l|t|€|ct|Cent|%|°C|°|Min\.?|min|s|h|Uhr)(?![\p{L}\d]))/gu

/** Feinsatz: Gedankenstriche, Auslassungspunkte; im Französischen die
 *  geschützten Leerzeichen vor : ; ! ? und in « » – auch wenn im Text keins
 *  steht („Exemple:“ → „Exemple :“). Uhrzeiten und Adressen bleiben unberührt. */
export function typo(text: string, sprache: Sprache): string {
  let t = text.replace(/ - /g, ' – ').replace(/\.\.\./g, '…')
  // Hilfe-Nummern nie über zwei Zeilen brechen
  t = t.replace(/\b(116 111|8002 1234)\b/g, (z) => z.replace(' ', NBSP))
  // Zahl und Einheit bleiben zusammen („2,5 cm“, „8 €“, „10 Min.“)
  t = t.replace(EINHEIT, '$1' + NBSP)
  if (sprache === 'fr') {
    t = t
      .replace(/\s+:/g, NBSP + ':')
      .replace(/([^\s\d:/(\u00A0\u202F]):(?=\s|$)/g, '$1' + NBSP + ':')
      .replace(/\s+([;!?])/g, NNBSP + '$1')
      .replace(/([^\s\u00A0\u202F;!?(«])([;!?]+)(?=\s|$|»|\))/g, '$1' + NNBSP + '$2')
      .replace(/«\s*/g, '«' + NBSP)
      .replace(/\s*»/g, NBSP + '»')
  }
  return t
}

/** Dauer auf der Lehrerseite: im Französischen die üblichen Wörter übersetzen. */
export function dauerText(dauer: string, sprache: Sprache): string {
  if (sprache !== 'fr') return dauer
  const W: [RegExp, string][] = [
    [/\bMin\./g, 'min'], [/\bMinuten\b/g, 'minutes'], [/\bStd\./g, 'h'],
    [/\bzweimal täglich\b/g, 'deux fois par jour'], [/\btäglich\b/g, 'chaque jour'], [/\bwöchentlich\b/g, 'chaque semaine'],
    [/\bpro Woche\b/g, 'par semaine'], [/\beine Woche\b/g, 'une semaine'], [/\b1–2 Wochen\b/g, '1 à 2 semaines'],
    [/\b(\d+) Wochen\b/g, '$1 semaines'], [/\b1 Woche\b/g, '1 semaine'], [/\bWoche\b/g, 'semaine'],
    [/\bje Eintrag\b/g, 'par entrée'], [/\bje Einheit\b/g, 'par séance'], [/\bje Sitzung\b/g, 'par séance'], [/\bje Spiel\b/g, 'par jeu'], [/\bverteilt auf zwei Termine\b/g, 'en deux fois'],
    [/\bverteilt über die Einheit\b/g, 'réparties sur la séance'], [/\bdanach eine Woche\b/g, 'puis une semaine'], [/\b(\d+) Termine zu\b/g, '$1 séances de'],
    [/\b(\d+) Tage\b/g, '$1 jours'], [/\b1 Tag\b/g, '1 jour'], [/\bje\b/g, 'chaque fois'], [/\bnach Bedarf\b/g, 'selon les besoins'], [/\bnach der Beruhigung\b/g, 'après le retour au calme'],
    [/\bVorbereitung\b/g, 'Préparation'], [/\bGespräch\b/g, 'entretien'], [/\bEinführung\b/g, 'Introduction'], [/\bPlanung\b/g, 'Planification'],
    [/\bAuswertung\b/g, 'bilan'], [/Übungszeit/g, 'temps d’entraînement'], [/\bTagebuch\b/g, 'de journal'], [/\bBeobachtung\b/g, 'd’observation'],
    [/\bPlan\b/g, 'de plan'], [/\bdanach\b/g, 'ensuite'], [/\bdann\b/g, 'puis'], [/;/g, ' ;'],
  ]
  return typo(W.reduce((s, [re, neu]) => s.replace(re, neu), dauer), 'fr')
}
