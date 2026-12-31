// 👑 Meisterrunden (31.12.2026): Wer in einer Runde drei Sterne hat, bekommt sie anders und schwerer noch einmal. Freiwillig, eigener Stand: M.krone = { runde: Sterne }.
// Die normalen Sterne (M.best) ändern sich dadurch nie. Keine Jetons.
export const meisterOffen = (M, id) => ((M.best || {})[id] || 0) >= 3;
export const kronen = (M) => Object.values((M && M.krone) || {}).filter((x) => x >= 3).length;
export const meisterWahl = (M, an) => (Object.values(M.best || {}).some((x) => x >= 3) ? '<div class="ms-wahl" role="group" aria-label="Schwierigkeit"><button type="button" data-ms="0" aria-pressed="' + !an + '">Normal</button><button type="button" data-ms="1" aria-pressed="' + an + '">👑 Meister</button></div>' : '');
// Knöpfe der Meisterrunden: arten = [[id, zeichen, titel, text]]
export const meisterKnoepfe = (M, arten, sterne) => arten.map(([id, sy, t, x]) => (meisterOffen(M, id) ? '<button type="button" class="ms-an" data-st="' + id + '"><span>' + sy + '</span><b>' + t + '</b><small>' + x + '</small>' + sterne((M.krone || {})[id] || 0) + '</button>' : '<button type="button" class="ms-zu" disabled><span>🔒</span><b>' + t + '</b><small>Erst drei Sterne in der normalen Runde</small></button>')).join('');
export const meisterEnde = (M, id, an) => (!an && meisterOffen(M, id) ? '<button type="button" class="ms-los" data-ms="1" data-st="' + id + '">👑 Meisterrunde</button>' : '');
export function meisterMerken(M, id, st) { M.krone = M.krone || {}; M.krone[id] = Math.max(M.krone[id] || 0, st); }
