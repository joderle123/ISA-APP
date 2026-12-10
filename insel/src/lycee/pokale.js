// Pokal-Regal im Pausenraum der Kantine (Westwand neben der Rekord-Tafel): fünfzehn Plätze (drei Reihen), jeder Champion-Titel stellt einen goldenen Pokal auf.
// Noch nicht geschafft = graue Silhouette mit Schild, wie man ihn bekommt. Nur Spielstand, keine Zufälle.
import * as THREE from 'three';

const m = (S) => S.merke || {};
export const POKALE = [
  { id: 'kicker', name: 'Kicker-Champion', wie: '3 Leute im Kicker schlagen', test: (S) => (m(S).kickerBesiegt || []).length >= 3 },
  { id: 'billard', name: 'Billard-Profi', wie: '3 Leute im Billard schlagen', test: (S) => (m(S).billardBesiegt || []).length >= 3 },
  { id: 'kevin', name: 'Kevin-Legende', wie: '500 Punkte bei Kevin rennt', test: (S) => (m(S).kevinRekord || 0) >= 500 },
  { id: 'tanz', name: 'Tanz-Star', wie: '3 Sterne auf der Tanzfläche', test: (S) => (m(S).tanzSterne || 0) >= 3 },
  { id: 'elfmeter', name: 'Elfmeter-Ass', wie: '4 von 5 Elfmetern', test: (S) => (m(S).elfmeterRekord || 0) >= 4 },
  { id: 'korb', name: 'Korbjäger:in', wie: '5 Freiwürfe in einer Runde', test: (S) => (m(S).korbRekord || 0) >= 5 },
  { id: 'tt', name: 'Tischtennis-Ass', wie: 'Ein Spiel bis 11 gewinnen', test: (S) => (m(S).ttSiege || 0) >= 1 },
  { id: 'volley', name: 'Volley-Profi', wie: '10 Ballwechsel im Volleyball', test: (S) => (m(S).volleyRekord || 0) >= 10 },
  { id: 'tore', name: 'Torjäger:in', wie: '10 Tore auf dem Stade', test: (S) => (m(S).tore || 0) >= 10 },
  { id: 'schnee', name: 'Schnee-Künstler:in', wie: 'Im Winter einen Schneemann bauen', test: (S) => (m(S).schneemann || 0) >= 1 },
  { id: 'downhill', name: 'Downhill-Champion', wie: 'Ein Skate-Rennen gewinnen', test: (S) => (m(S).skateCupSiege || 0) >= 1 },
  { id: 'gipfel', name: 'Gipfel-Legende', wie: 'Gold auf der Gipfel-Piste', test: (S) => (m(S).snowCupMedaille || 0) >= 3 },
  { id: 'basket', name: 'Basketball-Star', wie: 'Ein 5 gegen 5 gewinnen', test: (S) => (m(S).basket5Siege || 0) >= 1 },
  { id: 'darts', name: 'Darts-Profi', wie: 'Ein Darts-Spiel gewinnen', test: (S) => (m(S).dartsSiege || 0) >= 1 },
  { id: 'flow', name: 'Flow-Meister:in', wie: '10-mal FLOW im Rennen', test: (S) => (m(S).rennFlows || 0) >= 10 },
];
export const pokaleVon = (S) => POKALE.filter((p) => { try { return p.test(S); } catch (e) { return false; } }).map((p) => p.id);

export function createPokale({ scene, x = 8.16, z0 = 121.7, z1 = 126.3 }) {
  const gold = new THREE.MeshStandardMaterial({ color: '#f5cf55', metalness: 0.6, roughness: 0.25, emissive: '#7a5600', emissiveIntensity: 0.55 });
  const grau = new THREE.MeshLambertMaterial({ color: '#b9b2a6', transparent: true, opacity: 0.55 });
  const holz = new THREE.MeshLambertMaterial({ color: '#8a5a3a' }), sockel = new THREE.MeshLambertMaterial({ color: '#2b2f3a' });
  const g = new THREE.Group(); g.name = 'pokale'; scene.add(g);
  for (const y of [1.1, 1.68, 2.26]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, z1 - z0 + 0.2), holz); b.position.set(x + 0.13, y, (z0 + z1) / 2); g.add(b); }
  // Schild über dem Regal
  { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d');
    c.fillStyle = '#2d4a3a'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#ffd166'; c.font = 'bold 54px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🏆 POKALE', 256, 50);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.26), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); s.position.set(x + 0.02, 2.82, (z0 + z1) / 2); s.rotation.y = Math.PI / 2; g.add(s); }
  // Pokal-Form: Sockel, Fuß, Kelch (gedrehte Kurve), zwei Henkel
  const kelchGeo = new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.03, 0.02], [0.012, 0.05], [0.012, 0.09], [0.05, 0.12], [0.075, 0.2], [0.08, 0.27], [0.07, 0.27]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
  const henkelGeo = new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI);
  const plaetze = POKALE.map((p, i) => {
    const reihe = Math.floor(i / 5), k = i % 5, zz = z0 + 0.25 + k * ((z1 - z0 - 0.5) / 4), y = [1.12, 1.7, 2.28][reihe];
    const pg = new THREE.Group(); pg.position.set(x + 0.14, y, zz); pg.scale.setScalar(1.2);
    const so = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.1), sockel); so.position.y = 0.045; pg.add(so);
    const ke = new THREE.Mesh(kelchGeo, grau); ke.position.y = 0.07; pg.add(ke);
    const h = []; for (const sz of [-1, 1]) { const he = new THREE.Mesh(henkelGeo, grau); he.position.set(0, 0.27, sz * 0.075); he.rotation.set(0, Math.PI / 2, sz < 0 ? Math.PI / 2 : -Math.PI / 2); pg.add(he); h.push(he); }
    // Namensschild vorn
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const schild = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); schild.position.set(0.131, -0.05, 0); schild.rotation.y = Math.PI / 2; pg.add(schild);
    g.add(pg);
    return { p, ke, h, c, t, an: null };
  });
  function schreibe(pl, an) {
    const c = pl.c; c.fillStyle = an ? '#2b2f3a' : '#e9e4da'; c.fillRect(0, 0, 256, 64);
    c.fillStyle = an ? '#ffd166' : '#5d6573'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 26px system-ui, sans-serif'; c.fillText(an ? pl.p.name : '?', 128, 22);
    c.font = '18px system-ui, sans-serif'; c.fillText(an ? '★' : pl.p.wie, 128, 48, 244);
    pl.t.needsUpdate = true;
  }
  // gibt neu hinzugekommene Pokale zurück (für eine Meldung)
  function aktualisiere(S) {
    const neu = [];
    for (const pl of plaetze) {
      let an = false; try { an = !!pl.p.test(S); } catch (e) { /* */ }
      if (an === pl.an) continue;
      if (pl.an === false && an) neu.push(pl.p);
      pl.an = an; pl.ke.material = an ? gold : grau; for (const h of pl.h) h.material = an ? gold : grau; schreibe(pl, an);
    }
    return neu;
  }
  return { aktualisiere, gruppe: g, get anzahl() { return plaetze.filter((p) => p.an).length; } };
}
