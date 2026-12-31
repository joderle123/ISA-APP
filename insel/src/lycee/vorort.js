// Gemeinsamer Rahmen für Erledigungen am echten Ort (Apotheke, Bus): Zettel, Sprechblase zum Hören und Lesen, Satz aus Bausteinen, 3D-Bühne dahinter.
import { stimme } from './laden.js';
import { sprecher } from './sprechen.js';
export function vorOrt({ ui, name, sp, platz, ort, licht = [0.55, 0.25, 0.35, 1.95], zettel, tempo = 0.9, hoehe = 1.08, klang, mitte = '' }) {
  const k = ui.ebeneAuf(name, '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="bo-in bo-spiel p3-spiel be-spiel vo-spiel"></div>'), inn = k.querySelector('.bo-in'), q = (s) => inn.querySelector(s), P3 = platz.auf({ karte: k, ort, licht });
  inn.innerHTML = '<div class="be-zettel"><b>Dein Zettel</b><ul>' + zettel.map((z) => '<li>' + z + '</li>').join('') + '</ul></div><div class="bo-blase" hidden><div class="bo-text" role="status"></div><div class="bo-hilfe"><button type="button" data-a="hoer">🔊 Noch einmal</button><button type="button" data-a="lies">👁 Lesen</button></div></div><div class="p3-frei"></div>' + mitte + '<div class="be-unten"><div class="be-satz" aria-live="polite"></div><div class="be-chips"></div><button type="button" class="ly-primaer bo-gib" hidden></button></div>'; k.classList.add('spielt');
  const { sprich, still } = sprecher(sp, () => k.isConnected, tempo), kann = () => !!stimme(sp);
  const O = { k, inn, q, P3, text: '', lies: false, gelesen: 0, noch: 0, warte: false, laut: '', redet: () => {}, erg: null, still,
    blase() { q('.bo-blase').hidden = !O.text; q('.bo-text').innerHTML = O.lies ? '<span lang="' + sp + '">' + O.text + '</span>' : '<span class="bo-wellen" aria-label="Spricht"><i></i><i></i><i></i><i></i><i></i></span>'; q('[data-a="lies"]').hidden = O.lies; q('[data-a="hoer"]').hidden = !kann(); },
    spricht(danach) { const w = q('.bo-blase'); w.classList.add('spricht'); O.redet(true); sprich(O.text, hoehe, () => { w.classList.remove('spricht'); O.redet(false); if (danach) danach(); }); },
    sagt(t, danach) { O.text = t; O.lies = !kann(); O.blase(); O.spricht(danach); }, stumm() { still(); O.text = ''; O.blase(); O.redet(false); q('.bo-blase').classList.remove('spricht'); },
    // Ich spreche: der ganze Satz steht da, danach reagiert die andere Seite
    ich(t, danach) { O.warte = true; O.zeige({ satz: t, laut: true, chips: '' }); sprich(t, 0.95, () => { O.warte = false; danach(); }); },
    chip: (t, attr, kl = '') => '<button type="button" class="be-chip ' + kl + '" lang="' + sp + '" ' + attr + '>' + t + '</button>',
    // satz: Text (null = keine Zeile), luecke: es fehlt noch etwas, weg: letztes Wort löschbar, knopf: [Aufschrift, Kennung, aus?]
    zeige({ satz = null, luecke = false, weg = false, laut = false, chips = '', knopf = null }) { q('.be-satz').hidden = satz === null; q('.be-satz').innerHTML = satz === null ? '' : '<p class="be-ich' + (laut ? ' laut' : '') + '" lang="' + sp + '">' + satz + (luecke ? '<i class="be-luecke"></i>' : '') + '</p>' + (weg ? '<button type="button" class="be-weg" data-a="zurueck" aria-label="Letztes Wort weg">⌫</button>' : ''); q('.be-chips').innerHTML = chips; const b = q('.bo-gib'); b.hidden = !knopf; if (knopf) { b.textContent = knopf[0]; b.dataset.a = knopf[1]; b.disabled = !!knopf[2]; } inn.classList.toggle('ohnesatz', satz === null && !knopf); q('.be-unten').hidden = satz === null && !knopf && !chips; },
    klick(f) { k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.a === 'zu') return ui.ebeneZu(); if (d.a === 'hoer') { if (!O.warte && O.text) { O.noch++; O.spricht(); } return; } if (d.a === 'lies') { O.lies = true; O.gelesen++; return O.blase(); } if (O.warte || O.erg) return; klang.eins('tick'); f(d, b); }); },
    fertig(ende) { return new Promise((da) => { const w = setInterval(() => { if (k.isConnected) return; clearInterval(w); still(); klang.still(); ende(); P3.zu(); da(O.erg); }, 60); }); },
  }; O.blase(); return O;
}
