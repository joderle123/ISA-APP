// Kompass: feste Gesichter zu den (erfundenen) Namen in Beispielen und Fragen. Bilder aus der eigenen Spielgrafik (25.12.2026).
// Wer in Kapitel 1 vorkommt, sieht in Kapitel 60 gleich aus – das hilft beim Mitlesen.
import ayla from '../bilder/leute/ayla.webp';
import aylin from '../bilder/leute/aylin.webp';
import ben from '../bilder/leute/ben.webp';
import bilal from '../bilder/leute/bilal.webp';
import clara from '../bilder/leute/clara.webp';
import dario from '../bilder/leute/dario.webp';
import elif from '../bilder/leute/elif.webp';
import emma from '../bilder/leute/emma.webp';
import finn from '../bilder/leute/finn.webp';
import ilyas from '../bilder/leute/ilyas.webp';
import ines from '../bilder/leute/ines.webp';
import jana from '../bilder/leute/jana.webp';
import jonas from '../bilder/leute/jonas.webp';
import kai from '../bilder/leute/kai.webp';
import kim from '../bilder/leute/kim.webp';
import lara from '../bilder/leute/lara.webp';
import lea from '../bilder/leute/lea.webp';
import lena from '../bilder/leute/lena.webp';
import leo from '../bilder/leute/leo.webp';
import leon from '../bilder/leute/leon.webp';
import lina from '../bilder/leute/lina.webp';
import luca from '../bilder/leute/luca.webp';
import malik from '../bilder/leute/malik.webp';
import mateo from '../bilder/leute/mateo.webp';
import max from '../bilder/leute/max.webp';
import mia from '../bilder/leute/mia.webp';
import mila from '../bilder/leute/mila.webp';
import nina from '../bilder/leute/nina.webp';
import noah from '../bilder/leute/noah.webp';
import nora from '../bilder/leute/nora.webp';
import paul from '../bilder/leute/paul.webp';
import sam from '../bilder/leute/sam.webp';
import sami from '../bilder/leute/sami.webp';
import sara from '../bilder/leute/sara.webp';
import sofia from '../bilder/leute/sofia.webp';
import tiago from '../bilder/leute/tiago.webp';
import tim from '../bilder/leute/tim.webp';
import tom from '../bilder/leute/tom.webp';
import yanis from '../bilder/leute/yanis.webp';
const LEUTE = { Ayla: ayla, Aylin: aylin, Ben: ben, Bilal: bilal, Clara: clara, Dario: dario, Elif: elif, Emma: emma, Finn: finn, Ilyas: ilyas, 'Inès': ines, Jana: jana, Jonas: jonas, Kai: kai, Kim: kim, Lara: lara, Lea: lea, Lena: lena, Leo: leo, Leon: leon, Lina: lina, Luca: luca, Malik: malik, Mateo: mateo, Max: max, Mia: mia, Mila: mila, Nina: nina, Noah: noah, Nora: nora, Paul: paul, Sam: sam, Sami: sami, Sara: sara, Sofia: sofia, Tiago: tiago, Tim: tim, Tom: tom, Yanis: yanis };
const SUCHE = new RegExp('(^|[^A-Za-zÀ-ÿ])(' + Object.keys(LEUTE).join('|') + ')s?(?![A-Za-zÀ-ÿ])', 'g');
export function leuteIn(text, max = 3) {
  const l = []; let m; SUCHE.lastIndex = 0; const t = String(text || '').replace(/<[^>]*>/g, ' ');
  while ((m = SUCHE.exec(t)) && l.length < max) if (!l.includes(m[2])) l.push(m[2]);
  return l;
}
export function leuteHtml(text, max = 3, klasse = '') {
  const l = leuteIn(text, max); if (!l.length) return '';
  return '<div class="kp-leute ' + klasse + '" aria-hidden="true">' + l.map((n) => '<figure><img src="' + LEUTE[n] + '" alt=""><figcaption>' + n + '</figcaption></figure>').join('') + '</div>';
}
