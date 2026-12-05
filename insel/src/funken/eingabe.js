// Funkenreich: Eingabe. Tastatur, virtueller Stick (erscheint, wo der Finger links aufsetzt), Knöpfe rechts, Maus-Klick
// in die Welt = Angriff in diese Richtung. Schreibt nur in S.eingabe.
import { S } from './spiel.js';

export function richteEingabeEin({ leinwand, stickFeld, stickBasis, stickKnopf, welt, tasten }) {
  const E = S.eingabe, unten = new Set();
  const achsen = () => {
    if (stick.id !== null) return;
    let x = 0, y = 0;
    if (unten.has('KeyA') || unten.has('ArrowLeft')) x -= 1;
    if (unten.has('KeyD') || unten.has('ArrowRight')) x += 1;
    if (unten.has('KeyW') || unten.has('ArrowUp')) y -= 1;
    if (unten.has('KeyS') || unten.has('ArrowDown')) y += 1;
    const l = Math.hypot(x, y) || 1; E.mx = x / l; E.my = y / l;
  };
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const c = e.code;
    if (tasten && tasten(c, e)) { e.preventDefault(); return; }
    if (S.panel || S.kursOffen) return;
    if (/^(Arrow|Key[WASD])/.test(c)) { unten.add(c); achsen(); e.preventDefault(); }
    else if (c === 'Space' || c === 'KeyJ') { E.angriff = true; E.zielX = null; e.preventDefault(); }
    else if (e.repeat) return;
    else if (c === 'KeyK') E.f1 = 1;
    else if (c === 'KeyL') E.f2 = 1;
    else if (c === 'ShiftLeft' || c === 'ShiftRight') E.ausweichen = 1;
    else if (c === 'KeyQ') E.trank = 1;
    else if (c === 'KeyE') E.benutzen = 1;
  });
  window.addEventListener('keyup', (e) => {
    const c = e.code; unten.delete(c); achsen();
    if (c === 'Space' || c === 'KeyJ') E.angriff = false;
  });
  window.addEventListener('blur', () => { unten.clear(); achsen(); E.angriff = false; });

  // Stick
  const stick = { id: null, x: 0, y: 0 };
  const R = () => Math.max(40, Math.min(70, window.innerHeight * 0.08));
  stickFeld.addEventListener('pointerdown', (e) => {
    if (S.panel || S.kursOffen) return;
    if (e.pointerType === 'mouse') { mausAngriff(e); return; }
    if (stick.id !== null || e.clientX > window.innerWidth * 0.58) return;
    stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY;
    try { stickFeld.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
    stickBasis.style.display = 'block'; stickBasis.style.left = e.clientX + 'px'; stickBasis.style.top = e.clientY + 'px';
    stickKnopf.style.transform = 'translate(-50%,-50%)';
    e.preventDefault();
  });
  stickFeld.addEventListener('pointermove', (e) => {
    if (e.pointerId === stick.id) {
      let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = Math.hypot(dx, dy), r = R();
      if (d > r) { dx = dx / d * r; dy = dy / d * r; }
      const st = Math.min(1, d / r);
      E.mx = st > 0.18 ? dx / r : 0; E.my = st > 0.18 ? dy / r : 0;
      stickKnopf.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    } else if (e.pointerType === 'mouse' && E.angriff && E.zielX != null) { const w = welt(e.clientX, e.clientY); E.zielX = w.x; E.zielY = w.y; }
  });
  const loslassen = (e) => {
    if (e.pointerId === stick.id) { stick.id = null; E.mx = 0; E.my = 0; stickBasis.style.display = 'none'; achsen(); }
    if (e.pointerType === 'mouse') { E.angriff = false; E.zielX = null; }
  };
  stickFeld.addEventListener('pointerup', loslassen); stickFeld.addEventListener('pointercancel', loslassen);
  function mausAngriff(e) { if (e.button !== 0) return; const w = welt(e.clientX, e.clientY); E.zielX = w.x; E.zielY = w.y; E.angriff = true; }

  // Knöpfe: data-taste="angriff|f1|f2|ausweichen|trank|benutzen"
  return function knopf(el, name) {
    const an = (e) => { e.preventDefault(); e.stopPropagation(); if (S.panel || S.kursOffen) return; if (name === 'angriff') { E.angriff = true; E.zielX = null; } else E[name] = 1; el.classList.add('gedrueckt'); };
    const aus = (e) => { if (name === 'angriff') E.angriff = false; el.classList.remove('gedrueckt'); };
    el.addEventListener('pointerdown', an); el.addEventListener('pointerup', aus); el.addEventListener('pointercancel', aus); el.addEventListener('pointerleave', aus);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };
}
