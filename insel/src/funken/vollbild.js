// Funkenreich: Vollbild und echte Bildschirmhöhe. requestFullscreen / webkitRequestFullscreen am Dokument, wo es geht
// (Computer, Android, iPad). Auf dem iPhone gibt es kein Vollbild im Browser: einmal ein kurzer Hinweis auf „Zum Home-Bildschirm“.
// Die Höhe kommt aus window.innerHeight (100vh ist auf dem Handy oft zu hoch), als CSS-Variable --vh.
const d = document, el = d.documentElement;
export const vollbildMoeglich = () => !!(el.requestFullscreen || el.webkitRequestFullscreen) && (d.fullscreenEnabled !== false || d.webkitFullscreenEnabled);
export const istVollbild = () => !!(d.fullscreenElement || d.webkitFullscreenElement) || (window.navigator && window.navigator.standalone) || (window.matchMedia && window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches);
export function vollbildUmschalten() {
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return false; }
    const f = el.requestFullscreen || el.webkitRequestFullscreen; const r = f.call(el, { navigationUI: 'hide' });
    if (r && r.then) r.then(() => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* egal */ } }).catch(() => {});
    return true;
  } catch (e) { return false; }
}
export const istIphone = () => /iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
// iPhone: Hinweis einmal zeigen (localStorage kann fehlen, dann einmal je Sitzung)
export function iphoneHinweisNoetig() {
  if (!istIphone() || istVollbild() || vollbildMoeglich()) return false;
  try { if (localStorage.getItem('funken.vollbildHinweis')) return false; localStorage.setItem('funken.vollbildHinweis', '1'); } catch (e) { if (window.__frHinweis) return false; window.__frHinweis = 1; }
  return true;
}
export function hoeheBeobachten(beiAenderung) {
  const setze = () => { el.style.setProperty('--vh', window.innerHeight + 'px'); if (beiAenderung) beiAenderung(); };
  setze();
  window.addEventListener('resize', setze); window.addEventListener('orientationchange', () => setTimeout(setze, 120));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', setze);
  d.addEventListener('fullscreenchange', setze); d.addEventListener('webkitfullscreenchange', setze);
}
