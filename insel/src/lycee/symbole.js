// Gezeichnete Symbole für die Knöpfe im Spiel: eine Strichstärke, eine Farbe (currentColor), scharf in jeder Größe.
const P = {
  lernen: '<path d="M12 6.6C10.3 5.2 7.9 4.6 4.2 4.6v13.2c3.7 0 6.1.6 7.8 2 1.7-1.4 4.1-2 7.8-2V4.6c-3.7 0-6.1.6-7.8 2z"/><path d="M12 6.6v13.2"/>',
  sport: '<circle cx="12" cy="12" r="8.7"/><path d="M12 3.3v17.4M3.3 12h17.4M5.9 5.8c3.3 3.4 3.3 9 0 12.4M18.1 5.8c-3.3 3.4-3.3 9 0 12.4"/>',
  hof: '<path d="M4 20V11h5v9M9.500 20V6h5v14M15 20v-6h5v6M3 20.500h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  kleidung: '<path d="M8.6 4 3.3 7l2 4.2 2-.9V20h9.4v-9.7l2 .9 2-4.2L15.4 4c-.6 1.7-1.8 2.6-3.4 2.6S9.2 5.7 8.6 4z"/>',
  fahrt: '<path d="M2.6 9.4c1 1.9 2.2 2.6 4.2 2.6h10.4c2 0 3.2-.7 4.2-2.6"/><circle cx="7.6" cy="16" r="2"/><circle cx="16.4" cy="16" r="2"/><path d="M7.6 12v2M16.4 12v2"/>',
  foto: '<path d="M4.8 7.6h2.9l1.5-2.4h5.6l1.5 2.4h2.9c.9 0 1.6.7 1.6 1.6v8.2c0 .9-.7 1.6-1.6 1.6H4.8c-.9 0-1.6-.7-1.6-1.6V9.2c0-.9.7-1.6 1.6-1.6z"/><circle cx="12" cy="13" r="3.5"/>',
  pause: '<path d="M8.7 5.6v12.8M15.3 5.6v12.8" stroke-width="3"/>',
  jahr: '<rect x="4" y="5.4" width="16" height="14.6" rx="2.2"/><path d="M4 10h16M8.4 3.4v3.8M15.6 3.4v3.8"/><path d="m9.2 15 2 2 3.7-3.8"/>',
  voll: '<path d="M9 4.2H4.2V9M15 4.2h4.8V9M9 19.8H4.2V15M15 19.8h4.8V15"/>',
  mehr: '<g fill="currentColor" stroke="none"><rect x="4.2" y="4.2" width="6.6" height="6.6" rx="1.9"/><rect x="13.2" y="4.2" width="6.6" height="6.6" rx="1.9"/><rect x="4.2" y="13.2" width="6.6" height="6.6" rx="1.9"/><rect x="13.2" y="13.2" width="6.6" height="6.6" rx="1.9"/></g>',
  karte: '<path d="m3.6 6.4 5.6-2.2 5.6 2.2 5.6-2.2v13.4l-5.6 2.2-5.6-2.2-5.6 2.2z"/><path d="M9.2 4.2v13.4M14.8 6.4v13.4"/>',
  ton: '<path d="M4 9.6v4.8h3.2l4.4 3.7V5.9L7.2 9.6z"/><path d="M15 9.2c1.5 1.6 1.5 4 0 5.6M17.7 6.7c3 3.1 3 7.5 0 10.6"/>',
  gruss: '<circle cx="12" cy="12" r="8.7"/><path d="M8.3 14c.8 1.5 2.1 2.3 3.7 2.3s2.9-.8 3.7-2.3"/><path d="M9 9.5v.6M15 9.5v.6" stroke-width="2.6"/>',
};
export const symbol = (n) => '<svg class="ly-sy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
