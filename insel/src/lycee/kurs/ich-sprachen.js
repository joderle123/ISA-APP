// Wortlisten der Wort-Schere (ICH-2) für andere Sprachen: Hier wird Wort für Wort geschnitten, deshalb braucht jede
// Sprache eigene Streifen (Satzbau). Diese Datei wird nicht automatisch übersetzt (tools/i18n/texte.mjs: AUSLASSEN).
// Art: g = Giftwort, k = Sache (bleibt). Die Sätze „rest“ und die Wunsch-Karten kommen aus der Übersetzung.
export const ICH_SPRACHEN = {
  fr: {
    gift: ['toujours', 'jamais', 'typique', 'encore', 'tu es …', 'à cause de toi'],
    nie: 'JAMAIS',
    streifen: [
      [['Tu', 'k'], ['es', 'k'], ['TOUJOURS', 'g'], ['en', 'k'], ['retard,', 'k'], ['typique', 'g'], ['de toi !', 'g']],
      [['Tu', 'k'], ['n’écoutes', 'k'], ['JAMAIS', 'g'], ['quand', 'k'], ['je', 'k'], ['parle !', 'k']],
      [['À cause', 'g'], ['de toi,', 'g'], ['on', 'k'], ['va', 'k'], ['avoir', 'k'], ['une mauvaise', 'k'], ['note.', 'k']],
    ],
    kreis: [['TOUJOURS', true], ['chargeur', false], ['Typique de toi', true], ['prends', false]],
    yusuf: ['Vous', 'avez', 'de toute façon', 'un truc', 'contre', 'moi !'],
  },
  en: {
    gift: ['always', 'never', 'typical', 'again', 'you are …', 'because of you'],
    nie: 'NEVER',
    streifen: [
      [['You', 'k'], ['are', 'k'], ['ALWAYS', 'g'], ['late,', 'k'], ['typical', 'g'], ['you!', 'g']],
      [['You', 'k'], ['NEVER', 'g'], ['listen', 'k'], ['when', 'k'], ['I', 'k'], ['talk!', 'k']],
      [['Because', 'g'], ['of you', 'g'], ['we’re', 'k'], ['getting', 'k'], ['a bad', 'k'], ['mark.', 'k']],
    ],
    kreis: [['ALWAYS', true], ['charger', false], ['Typical you', true], ['take', false]],
    yusuf: ['You’ve', 'always', 'got', 'something', 'against', 'me!'],
  },
};
