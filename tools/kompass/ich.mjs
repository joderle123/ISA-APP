// KOMPASS #01 „Ich“ – Fassung 4 (Kapitel 1 nach zweitem Feedback; Fassung 3: weniger schreiben, jede Übung eine Aktivität): Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde: 1 Wer bin ich? · 2 Was brauche ich? · 3 Was kann ich? · 4 Was ist mir wichtig?
//   node tools/kompass/ich.mjs [<zielordner>]        (Standard: offline/kompass)
// Stil, Bausteine und Ausgabe: basis.mjs. Figuren: peeps-ich.json (Open Peeps, CC0), erzeugt mit peeps-export.tsx.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, I, ic, meta, zeilen, frage, wissen, ueb, check, kasten, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, ausgeben } from './basis.mjs';
import { GEFUEHLE, BEDUERFNISSE, FAMILIEN, VIDEOS, DIES_DAS, KLASSE_HILFT, ENERGIE_BILDER, ENERGIERAEUBER, TRICKS, GEF_LEISTE, BED_LEISTE, SITUATIONEN_23, VORWUERFE, TREPPE, FUENF_ECKEN, HILFEN, IDEEN_GRUPPEN, MARKER, WIND_SAETZE, BINGO, WOHLFUEHLORT } from './ich-daten.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-ich.json');
const KAP = kapitel({
  1: ['Wer bin ich?', 'Identität und Persönlichkeit'],
  2: ['Was brauche ich?', 'Bedürfnisse und Energie'],
  3: ['Was kann ich?', 'Stärken'],
  4: ['Was ist mir wichtig?', 'Werte und Ziele'],
});
const { seite, opener, deckel, fuss, zuruecksetzen } = rahmen({ nr: '01', thema: 'Ich', KAP, peep });

// Nur in diesem Heft
const ICH_CSS = `
.mol-oben { display: grid; grid-template-columns: 76mm 1fr; gap: 5mm; align-items: center; flex: none; }
.mol-bsp { background: var(--sanft); border-radius: 3.5mm; padding: 2mm 3mm; }
.mol-bsp .lab { font-size: 8.5pt; color: var(--leise); font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
`;

// ---------------------------------------------------------------- Grafiken
function molekuel(n, rx, ry, ri, rc, b, h, beschriftung) {
  const cx = b / 2, cy = h / 2, gross = b > 150;
  const pos = Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  let s = `<svg viewBox="0 0 ${b} ${h}" width="100%" height="100%">`;
  for (const [x, y] of pos) s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#cbc6f5" stroke-width="${gross ? 0.8 : 0.6}"/>`;
  pos.forEach(([x, y], i) => {
    const t = beschriftung ? beschriftung[i] : null;
    s += `<circle cx="${x}" cy="${y}" r="${ri}" fill="${t && t[1] ? '#cbc6f5' : '#fff'}" stroke="#5a4fcf" stroke-width="${gross ? 0.7 : 0.5}"/>`;
    if (t) t[0].split('|').forEach((z, j, all) => (s += `<text x="${x}" y="${y + (j - (all.length - 1) / 2) * 4 + 1.2}" text-anchor="middle" font-family="Atkinson" font-size="3.3" fill="#1b2233">${esc(z)}</text>`));
    if (t && t[2]) s += `<text x="${x + ri * 0.55}" y="${y - ri * 0.62}" font-family="Noto Color Emoji" font-size="4.6">${t[2]}</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${rc}" fill="#eceafc" stroke="#5a4fcf" stroke-width="${gross ? 1 : 0.7}"/><text x="${cx}" y="${cy - rc + (gross ? 7 : 5)}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 4.6 : 3.4}" fill="#5a4fcf">ICH</text>`;
  if (beschriftung) s += `<text x="${cx}" y="${cy + 2.6}" text-anchor="middle" font-family="Atkinson" font-weight="700" font-size="4" fill="#1b2233">Malik</text>`;
  return s + '</svg>';
}

function energiekurve() {
  const x0 = 17, x1 = 178, y0 = 5, y1 = 52, uhr = [7, 9, 11, 13, 15, 17, 19, 21, 23];
  const xs = (i) => x0 + (i * (x1 - x0)) / (uhr.length - 1);
  let g = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${(y1 - y0) / 2}" fill="#eefaf6"/><rect x="${x0}" y="${(y0 + y1) / 2}" width="${x1 - x0}" height="${(y1 - y0) / 2}" fill="#f7f8fa"/>`;
  for (let i = 0; i < uhr.length; i++) g += `<line x1="${xs(i)}" y1="${y0}" x2="${xs(i)}" y2="${y1}" stroke="#dfe5e1" stroke-width="0.3"/><text x="${xs(i)}" y="${y1 + 5}" font-size="3.4" text-anchor="middle" fill="#5b6474" font-family="Atkinson">${uhr[i]} Uhr</text>`;
  for (const [y, t] of [[y0 + 2, 'viel'], [(y0 + y1) / 2 + 1, 'mittel'], [y1, 'wenig']]) g += `<text x="${x0 - 2}" y="${y}" font-size="3.4" text-anchor="end" fill="#5b6474" font-family="Atkinson">${t}</text>`;
  return `<svg viewBox="0 0 184 60" width="100%" style="height:60mm;flex:none">${g}<line x1="${x0}" y1="${(y0 + y1) / 2}" x2="${x1}" y2="${(y0 + y1) / 2}" stroke="#a6dfd1" stroke-width="0.4" stroke-dasharray="1.5 1.5"/>
    <line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#0e8a73" stroke-width="0.6"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#0e8a73" stroke-width="0.6"/></svg>`;
}

function placematSvg(gross) {
  const w = 100, m = 30, sw = gross ? 0.5 : 1;
  const fs = gross ? 3.2 : 7;
  const lab = gross ? ['Feld 1', 'Feld 2', 'Feld 3', 'Feld 4'] : ['1', '2', '3', '4'];
  const t = (x, y, txt, rot) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#0e8a73"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${txt}</text>`;
  return `<svg viewBox="0 0 ${w} ${w}" width="100%" height="100%"><rect x="1" y="1" width="${w - 2}" height="${w - 2}" rx="3" fill="#fff" stroke="#0e8a73" stroke-width="${sw}"/>
    <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${w - 2 * m}" rx="2" fill="#dcf2ec" stroke="#0e8a73" stroke-width="${sw}"/>
    ${[[1, 1, m, m], [w - 1, 1, w - m, m], [w - 1, w - 1, w - m, w - m], [1, w - 1, m, w - m]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#0e8a73" stroke-width="${sw}"/>`).join('')}
    ${t(50, gross ? 8 : 18, lab[0])}${t(gross ? 92 : 86, 50, lab[1], 90)}${t(50, gross ? 95 : 88, lab[2])}${t(gross ? 8 : 14, 50, lab[3], -90)}
    <text x="50" y="${gross ? 35 : 52}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 3.4 : 6}" fill="#0e8a73">${gross ? 'Mitte: unsere Top 5' : 'Mitte'}</text></svg>`;
}

function radar() {
  const c = [62, 60], R = 38, fam = Object.values(FAMILIEN), n = fam.length;
  const pt = (i, r) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
  let s = `<svg viewBox="0 0 124 116" width="100%" height="100%">`;
  for (let k = 5; k >= 1; k--) s += `<polygon points="${fam.map((_, i) => pt(i, (R * k) / 5).join(',')).join(' ')}" fill="${k % 2 ? '#f3faf8' : '#ffffff'}" stroke="#a6dfd1" stroke-width="0.4"/>`;
  fam.forEach((f, i) => {
    const [x, y] = pt(i, R); s += `<line x1="${c[0]}" y1="${c[1]}" x2="${x}" y2="${y}" stroke="${f.farbe}" stroke-width="0.7"/>`;
    for (let k = 1; k <= 5; k++) { const [px, py] = pt(i, (R * k) / 5); s += `<circle cx="${px}" cy="${py}" r="1.1" fill="#fff" stroke="${f.farbe}" stroke-width="0.45"/>`; }
    const [lx, ly] = pt(i, R + 9); s += `<text x="${lx}" y="${ly + 1.4}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.2" fill="${f.farbe}">${esc(f.t)}</text>`;
  });
  for (let k = 1; k <= 5; k++) { const [px, py] = pt(0, (R * k) / 5); s += `<text x="${px + 2.4}" y="${py + 1.2}" font-family="Atkinson" font-size="2.8" fill="#5b6474">${k}</text>`; }
  return s + '</svg>';
}

function heft() {
  zuruecksetzen();
  const s = [];
  // Umschlag
  s.push(deckel('Wer bin ich? Was brauche ich? Was kann ich? Was ist mir wichtig?', [['u-lina', 78], ['u-yusuf', 82], ['u-nele', 60], ['u-jana', 80], ['u-finn', 80], ['u-sami', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Du bist mehr als dein Name, deine Noten oder das, was andere über dich denken. In diesem Kapitel findest du heraus, wie du tickst, zu welchen Gruppen du gehörst, ob du eher laut oder eher leise bist und was dir in der Klasse hilft.', [
    ['1.1', 'Dies oder das?', meta(['uhr', '12 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Ich bin viele: Molekül, Wind und Bingo', meta(['uhr', '32 Min'], ['stift', 'zeichnen'], ['raum', 'Raum'])],
    ['1.3', 'Eher laut, eher leise? Mit Reise an den Wohlfühlort', meta(['uhr', '27 Min'], ['raum', 'Raum'], ['allein', 'Test'])],
    ['1.4', 'Das Klassen-Experiment: laut gegen leise', meta(['uhr', '22 Min'], ['klasse', 'Klasse'])],
  ], 'Was macht mich zu mir?', 'k1-kopf'));

  const pill = ([e, t]) => `<span class="pill"><span class="e">${e}</span>${esc(t)}</span>`;
  s.push(seite(1, `
    ${ueb('1.1', 'Dies oder das?', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <div class="teil"><b>1</b> Kreis in jeder Zeile ein, was eher zu dir passt. Nicht lange überlegen!</div>
    <table class="dd"><thead><tr><th></th><th></th><th></th><th></th><th class="tipp">Treffer</th></tr></thead><tbody>
      ${DIES_DAS.map(([a, b], i) => `<tr><td class="n">${i + 1}</td><td>${pill(a)}</td><td class="oder">oder</td><td>${pill(b)}</td><td class="tipp"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="zwei" style="grid-template-columns:1fr 50mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('paar')} <b>2</b> Partner-Raten</p>
        <ol class="schritte"><li>Dein Partner sieht dein Heft nicht. Er rät Zeile für Zeile laut, was du eingekreist hast.</li><li>Stimmt der Tipp, machst du ein Häkchen in die Spalte „Treffer“.</li><li>Zählt die Treffer. Dann tauscht ihr.</li></ol></div>
      <div class="treffer"><span>Treffer</span><i></i><span>von 15</span></div>
    </div>
    ${wissen('Andere sehen manches an dir, was du selbst nicht siehst. Und manches weißt nur du. Beides gehört zu dir.')}
  `));

  const bsp = [['große|Schwester', true, '⭐🏠'], ['Fußball', false, '❤️'], ['Portu-|giesisch', false, '🏠'], ['Luxem-|burgisch', false, '🏫'], ['Gaming', false, '❤️'], ['Rap', false, '']];
  s.push(seite(1, `
    ${ueb('1.2', 'Ich bin viele: mein Identitätsmolekül', meta(['uhr', '12 Min'], ['stift', 'zeichnen']))}
    <div class="mol-oben">
      <div class="mol-bsp"><div class="lab">So sieht das Molekül von Malik aus</div><div style="height:50mm">${molekuel(6, 42, 26, 10.5, 12, 120, 84, bsp)}</div></div>
      <div style="display:grid;gap:2mm"><p>Du bist nicht nur eine Sache. Du gehörst zu vielen Gruppen, und alle zusammen machen dich aus.</p>
        <ol class="schritte"><li>In die Mitte: dein Name oder ein kleines Bild von dir.</li><li>In jeden Kreis: eine Gruppe, zu der du gehörst, und ein kleines Zeichen dazu. <b>Du entscheidest, was du einträgst.</b></li><li>Dann setzt du die Zeichen unten an deine Kreise.</li></ol></div>
    </div>
    <div class="ideen"><span class="lab">Ideen:</span>${IDEEN_GRUPPEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}<span>… oder eigene</span></div>
    <div class="marker">${MARKER.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div style="flex:1 1 auto;min-height:0;display:flex">${molekuel(8, 66, 52, 18, 23, 184, 158)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Der große Wind weht für alle, die …', meta(['uhr', '10 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <div class="zwei" style="grid-template-columns:1fr 64mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} So geht das Spiel</p>
        <ol class="schritte"><li>Ihr sitzt im Stuhlkreis. Es gibt einen Stuhl weniger als Spieler.</li><li>Wer in der Mitte steht, sagt: <b>„Der große Wind weht für alle, die …“</b> und etwas, das für ihn selbst stimmt.</li><li>Alle, für die es auch stimmt, stehen auf und suchen schnell einen neuen Platz. Nicht den Platz direkt daneben!</li><li>Wer keinen Platz findet, ist jetzt in der Mitte.</li></ol></div>
      <div class="sprecher" style="justify-content:center">${peep('k1-gruppe-a', 52)}<div class="blase" style="margin-bottom:26mm">Der große Wind weht für alle, die Geschwister haben!</div></div>
    </div>
    <div class="regel">${ic('schloss')} <span><b>Regeln:</b> Nur Sätze über dich selbst. Nur Sätze, die niemanden bloßstellen. Wer nicht aufstehen will, bleibt sitzen.</span></div>
    <div class="teil"><b>!</b> Dir fällt nichts ein? Nimm einen dieser Sätze.</div>
    <div class="wind">${WIND_SAETZE.map((x) => `<span>… ${esc(x)}</span>`).join('')}</div>
    ${wissen('Bei diesem Spiel siehst du schnell: Mit vielen in der Klasse hast du mehr gemeinsam, als du denkst. Und manches hast du nur mit wenigen gemeinsam. Beides ist gut.')}
    <div class="ankreuzen"><b>Wie oft bist du aufgestanden?</b><span><i></i> 0–2</span><span><i></i> 3–5</span><span><i></i> mehr als 5</span></div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Menschen-Bingo', meta(['uhr', '10 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <div class="zwei" style="grid-template-columns:1fr 46mm;align-items:center">
      <ol class="schritte"><li>Geh durch die Klasse und frag die anderen: „Sprichst du mehr als zwei Sprachen?“</li><li>Wenn jemand Ja sagt, schreibt er seinen Namen in das Feld.</li><li>Jeder Name darf höchstens zweimal auf deinem Blatt stehen.</li><li>Vier Felder in einer Reihe, Spalte oder Diagonale? Ruf <b>„Bingo!“</b> Dann spielst du weiter, bis alle Felder voll sind.</li></ol>
      ${peep('k1-laut', 46)}
    </div>
    <div class="bingo">${BINGO.map(([e, t]) => `<div><span class="e">${e}</span><span class="t">… ${esc(t)}</span><span class="name">Name:</span></div>`).join('')}</div>
    <div class="ankreuzen"><b>Mein Ergebnis:</b><span><i></i> Bingo!</span><span><i></i> volles Blatt</span><span>Mit wem hast du am meisten gemeinsam?</span><span class="zeile-kurz"></span></div>
  `));

  const aussagen = ['Nach einem langen Tag will ich vor allem meine Ruhe.', 'In einer neuen Gruppe rede ich schnell mit.', 'Ich denke lieber erst nach, bevor ich etwas sage.', 'Wenn es laut und voll ist, bekomme ich gute Laune.', 'Am Wochenende bin ich am liebsten mit vielen Leuten unterwegs.'];
  const test = [
    ['Nach einem langen Schultag …', 'will ich Leute treffen.', 'will ich meine Ruhe.'],
    ['In einer neuen Gruppe …', 'rede ich schnell mit.', 'schaue ich erst mal zu.'],
    ['Wenn ich nachdenke, …', 'rede ich dabei laut.', 'denke ich erst still nach.'],
    ['Am Wochenende …', 'bin ich mit vielen unterwegs.', 'treffe ich lieber ein, zwei Leute.'],
    ['Bei Gruppenarbeiten …', 'rede und präsentiere ich gern.', 'schreibe oder plane ich lieber.'],
    ['Mit Freunden …', 'telefoniere ich lieber.', 'schreibe ich lieber.'],
    ['Eine laute Party …', 'gibt mir Energie.', 'macht mich nach einer Weile müde.'],
    ['Etwas Neues lernen …', 'probiere ich gleich mit anderen aus.', 'übe ich lieber erst allein.'],
    ['In der Pause …', 'bin ich mitten in der Gruppe.', 'bin ich gern mit einer Person.'],
    ['Wenn ich Stress habe, …', 'rede ich mit jemandem darüber.', 'ziehe ich mich erst zurück.'],
  ];
  s.push(seite(1, `
    ${ueb('1.3', 'Eher laut, eher leise?', meta(['uhr', '30 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="ll-kopf">${peep('k1-leise', 30)}<div class="ll-balken"><span>eher leise</span><span>eher laut</span></div>${peep('k1-laut', 36)}</div>
    <div class="teil"><b>1</b> Aufstellung im Raum. Danach machst du ein Kreuz, wo du gestanden hast.</div>
    <div class="skala">${aussagen.map((a) => `<div class="aussage">${esc(a)}</div><div class="reihe"><i></i><i></i><i></i><i></i><i></i></div>`).join('')}<div class="ende-lab"><span>stimmt gar nicht</span><span>stimmt genau</span></div></div>
    <div class="teil"><b>2</b> Dein Selbsttest: Kreuz bei jeder Zeile A oder B an.</div>
    <table class="test">${test.map(([st, a, b], i) => `<tr><td class="n">${i + 1}</td><td class="st">${esc(st)}</td><td><span class="opt"><i></i><b>A</b> ${esc(a)}</span></td><td><span class="opt"><i></i><b>B</b> ${esc(b)}</span></td></tr>`).join('')}</table>
    <div class="zaehlen">${ic('stift')} <span>Zähl, wie oft du <b>A</b> angekreuzt hast:</span><i></i><span>Auf der nächsten Seite steht, was das heißt.</span></div>
  `));

  const zahlen = (von, bis, bg, fg) => `<div class="zz" style="background:${bg};color:${fg}">${Array.from({ length: bis - von + 1 }, (_, i) => `<span>${von + i}</span>`).join('')}</div>`;
  const typ = (t, bg, fg, z2) => `<div class="typ" style="background:${bg};color:${fg}"><h4>${t}</h4><dl>${z2.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`;
  s.push(seite(1, `
    <div class="teil"><b>3</b> Dein Ergebnis: Such deine Zahl. Darunter steht, was zu dir passen könnte.</div>
    <div class="typen">
      <div class="spalte">${zahlen(0, 3, KAP[1].z, KAP[1].f)}${typ('Eher leise', KAP[1].z, '#1b2233', [['Energie holst du dir', 'allein oder mit wenigen Leuten, in Ruhe.'], ['Deine Stärken', 'zuhören, nachdenken, genau arbeiten.'], ['Manchmal schwer', 'vor vielen reden, laute Pausen.'], ['Was dir hilft', 'Zeit zum Nachdenken, bevor du antwortest.']])}</div>
      <div class="spalte">${zahlen(4, 6, KAP[1].m, KAP[1].f)}${typ('In der Mitte', KAP[1].m, '#1b2233', [['Energie holst du dir', 'mal mit anderen, mal allein.'], ['Deine Stärken', 'du verstehst beide Seiten und passt dich an.'], ['Manchmal schwer', 'zu merken, was du gerade brauchst.'], ['Was dir hilft', 'dich zu fragen: Brauche ich jetzt Leute oder Ruhe?']])}</div>
      <div class="spalte">${zahlen(7, 10, KAP[1].f, '#ffffff')}${typ('Eher laut', KAP[1].f, '#ffffff', [['Energie holst du dir', 'mit anderen, wenn etwas los ist.'], ['Deine Stärken', 'Schwung, schnell Kontakt, mutig reden.'], ['Manchmal schwer', 'warten, still arbeiten, andere ausreden lassen.'], ['Was dir hilft', 'Pausen mit Bewegung, Aufgaben mit Reden.']])}</div>
    </div>
    <div class="ankreuzen"><b>Stimmt das für dich?</b><span><i></i> ja</span><span><i></i> ein bisschen</span><span><i></i> nein</span></div>
    ${wissen('Fachleute nennen das <b>Introversion</b> (eher leise) und <b>Extraversion</b> (eher laut). Es ist ein Teil deiner Persönlichkeit, kein Fehler und keine Note. Die meisten Menschen liegen irgendwo in der Mitte.')}
    <div class="reise">${ic('herz')} <span><b>4 Reise an deinen Wohlfühlort.</b> Deine Lehrerin oder dein Lehrer liest eine kurze Reise vor. Du schließt die Augen oder schaust auf einen Punkt am Boden und stellst dir einen Ort vor, an dem du dich richtig wohlfühlst. Danach zeichnest du ihn.</span></div>
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne deinen Wohlfühlort.</b> Mit allem, was dazugehört: Wer ist da? Was hörst du? Was machst du?</span></div></div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Das Klassen-Experiment: laut gegen leise', meta(['uhr', '12 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Wer kommt in der Klasse zu Wort? Das testet ihr jetzt mit einem Experiment in zwei Runden. Die Aufgabe ist beide Male gleich: <b>Sammelt so viele Ideen wie möglich.</b></p>
    <div class="vorhersage"><b>Deine Vorhersage:</b> In welcher Runde gibt es mehr Ideen?<span><i></i> laut</span><span><i></i> still</span><span><i></i> gleich viele</span></div>
    <div class="runden">
      <div class="runde laut"><span class="rn">Runde 1</span><h3>🔊 Laut</h3><p>Alle rufen ihre Ideen in den Raum. Eure Lehrerin oder euer Lehrer schreibt an die Tafel, was er versteht. 2 Minuten.</p><p class="auf">Aufgabe: Was kann man alles mit einer Büroklammer machen?</p></div>
      <div class="runde still"><span class="rn">Runde 2</span><h3>🤫 Still</h3><p>Jeder schreibt still eigene Ideen auf Zettel, eine Idee pro Zettel. Dann klebt ihr alle Zettel an die Tafel. 2 Minuten.</p><p class="auf">Aufgabe: Was kann man alles mit einem leeren Karton machen?</p></div>
    </div>
    <div class="teil"><b>!</b> Zählt zusammen und tragt ein.</div>
    <table class="ergebnis"><thead><tr><th></th><th>Wie viele Ideen?</th><th>Von wie vielen Personen?</th><th>Wie viele waren von mir?</th><th>So hat es sich angefühlt</th></tr></thead>
      <tbody>${['🔊 Runde laut', '🤫 Runde still'].map((r) => `<tr><td class="r">${r}</td><td><i></i></td><td><i></i></td><td><i></i></td><td class="gs">😀 😐 🙁</td></tr>`).join('')}</tbody></table>
    <div class="ankreuzen"><b>In welcher Runde hast du mehr beigetragen?</b><span><i></i> laut</span><span><i></i> still</span><span><i></i> gleich</span></div>
    <div class="ankreuzen"><b>War deine Vorhersage richtig?</b><span><i></i> ja</span><span><i></i> nein</span></div>
    ${wissen('In lauten Runden reden oft nur wenige, und viele Ideen gehen verloren. Wenn alle erst still schreiben, kommen meistens mehr Ideen von mehr Leuten. Beides hat seinen Platz: Laut macht Schwung, still lässt alle zu Wort kommen.')}
    <div class="zwei" style="grid-template-columns:1fr 1fr;align-items:end;flex:1">
      <div class="sprecher" style="justify-content:center">${peep('k1-leise', 42)}<div class="blase" style="margin-bottom:24mm">In der stillen Runde hatte ich vier Ideen!</div></div>
      <div class="sprecher" style="justify-content:center">${peep('k1-laut', 48)}<div class="blase" style="margin-bottom:28mm">Und in der lauten war ich am lautesten.</div></div></div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Was hilft mir in der Klasse?', meta(['uhr', '8 Min'], ['allein', 'allein'], ['klasse', 'Klasse']))}
    <div class="teil"><b>1</b> Nach dem Experiment: Kreuz die drei Sätze an, die dir am meisten helfen.</div>
    <div class="hilft">${KLASSE_HILFT.map(([e, t], i) => `<div><span class="n">${i + 1}</span><i></i><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('klasse')} <b>2</b> Punkte kleben</p><p>Auf dem Klassenplakat stehen dieselben zwölf Sätze. Jeder klebt drei Punkte zu seinen drei Kreuzen. Die drei Sätze mit den meisten Punkten werden eure <b>Klassen-Abmachung</b>.</p></div>
    <div class="abmachung"><b>Unsere Klassen-Abmachung: Nummer</b><i></i><i></i><i></i></div>
    <div style="flex:1"></div>
    ${check(['Ich habe heute etwas Neues über mich erfahren.', 'Ich weiß, ob ich eher laut oder eher leise bin.', 'Ich habe etwas Neues über andere in der Klasse erfahren.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Jeder Mensch braucht Dinge, damit es ihm gut geht: Schlaf und Essen, aber auch Freunde, Ruhe, Anerkennung oder das Gefühl, selbst entscheiden zu dürfen. Wer weiß, was er braucht, kann besser für sich sorgen und sagen, was ihm fehlt.', [
    ['2.1', 'Was Menschen brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Meine Energie', meta(['uhr', '35 Min'], ['allein', 'allein'], ['raum', 'Raum'], ['paar', 'zu zweit'])],
    ['2.3', 'Was steckt hinter dem Gefühl?', meta(['uhr', '35 Min'], ['klasse', 'Klasse'], ['paar', 'zu zweit'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
  ], 'Was brauche ich, damit es mir gut geht?', 'k2-kopf'));

  const fams = Object.values(FAMILIEN);
  s.push(seite(2, `
    ${ueb('2.1', 'Was Menschen brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <div class="placemat-zeile"><div style="height:48mm">${placematSvg(false)}</div>
      <div style="display:grid;gap:2.5mm"><p style="font:700 14pt/1.2 Bricolage">Was braucht ein Mensch in unserem Alter, damit es ihm gut geht?</p>
      <ol class="schritte"><li>Ihr sitzt zu viert um ein großes Blatt. Jeder schreibt still in sein Feld.</li><li>Lest reihum vor, was ihr geschrieben habt.</li><li>Einigt euch auf die fünf wichtigsten Dinge und schreibt sie in die Mitte.</li></ol></div></div>
    <div class="zwei">${frage('Meine Ideen', 5, 8)}${frage('Unsere Top 5 aus der Mitte', 5, 8)}</div>
    <div class="teil"><b>!</b> Fünf Familien von Bedürfnissen</div>
    <p>An der Tafel ordnet ihr die Top 5 aller Gruppen diesen fünf Familien zu.</p>
    <div class="familien">${fams.map((f) => `<div class="fam" style="background:${f.zart}"><span class="e">${f.e}</span><h4 style="color:${f.farbe}">${esc(f.t)}</h4><span>${esc(f.bsp)}</span></div>`).join('')}</div>
    ${wissen('Ob in Luxemburg, Brasilien oder Japan: Alle Menschen haben dieselben Grundbedürfnisse. Verschieden ist, <b>wie</b> wir sie erfüllen. Die eine findet Ruhe beim Lesen, der andere beim Zocken.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Meine Energie', meta(['uhr', '35 Min'], ['allein', 'allein'], ['raum', 'Raum'], ['paar', 'zu zweit']))}
    <div class="kurven-kopf"><div style="display:grid;gap:1.5mm"><div class="teil"><b>1</b> Deine Energiekurve von gestern</div><p class="lead">Wann hattest du viel Energie, wann wenig? Zeichne eine Linie durch den Tag.</p></div>
      <div style="display:flex;gap:1mm;align-items:flex-end">${peep('k2-muede', 24)}${peep('k2-wach', 24)}</div></div>
    ${energiekurve()}
    <div class="teil"><b>2</b> Was gibt dir Energie, was kostet dich Energie?</div>
    <p>Mal bei jedem Bild einen Kreis aus: <b style="color:#0e8a73">grün +</b> = gibt mir Energie, <b style="color:#d4446c">rot −</b> = kostet mich Energie. Beides geht auch.</p>
    <div class="ebilder">${ENERGIE_BILDER.map(([e, t]) => `<div><span class="e">${e}</span><span class="t">${esc(t)}</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div>`).join('')}<div class="leer"><span class="t">eigenes:</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div><div class="leer"><span class="t">eigenes:</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div></div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} <b>3</b> Energie-Barometer im Raum</p><p>Eure Lehrerin oder euer Lehrer nennt Dinge wie „zwei Stunden zocken“ oder „Sport“. Stell dich auf die Linie: an das eine Ende, wenn es dir Energie gibt, an das andere, wenn es dich Energie kostet. Schau, wo die anderen stehen.</p></div>
  `));

  s.push(seite(2, `
    <div class="teil"><b>4</b> Energieräuber: ändern oder aushalten?</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Zu zweit mit den Energieräuber-Karten</p>
      <ol class="schritte"><li>Legt die Matte mit den zwei Kreisen vor euch.</li><li>Nehmt eine Karte nach der anderen: Kann man das ändern? Dann kommt sie in den inneren Kreis. Kann man es nicht ändern? Dann in den äußeren.</li><li>Sucht für zwei Karten im inneren Kreis einen Trick. Die Liste unten hilft.</li></ol></div>
    <div class="zwei" style="grid-template-columns:78mm 1fr;align-items:center">
      <div style="height:76mm">${einflussSvg(false)}</div>
      <div style="display:grid;gap:2mm"><p><b>Und bei dir?</b> Schreib deine zwei größten Energieräuber in den Kreis, in den sie gehören. Ein, zwei Wörter reichen.</p>
        <p class="klein">Bei Dingen im äußeren Kreis hilft oft: mit jemandem darüber reden und gut für dich sorgen.</p></div>
    </div>
    <div class="teil"><b>5</b> Mein Trick für diese Woche: Kreuz einen an.</div>
    <div class="tricks">${TRICKS.map(([e, t]) => `<span><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne deine größte Kraftquelle.</b> Eine Person, ein Ort, eine Sache: Was gibt dir am meisten Kraft?</span></div></div>
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Was steckt hinter dem Gefühl?', meta(['uhr', '35 Min'], ['klasse', 'Klasse'], ['paar', 'zu zweit']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} <b>1</b> Gefühle-Pantomime</p><p>Wer dran ist, zieht eine Gefühlskarte und spielt das Gefühl ohne Worte. Die Klasse rät das genaue Wort. „Sauer“ reicht nicht: Ist es genervt oder wütend?</p></div>
    <div class="teil"><b>2</b> Was fühlst du, was brauchst du?</div>
    <p>Gefühle sind Botschaften. Hinter einem Gefühl steckt fast immer ein Bedürfnis. Lies jede Situation und such dir ein Gefühl (Zahl) und ein Bedürfnis (Buchstabe) aus. Arbeitet zu zweit.</p>
    <div class="leiste">${GEF_LEISTE.map(([e, t], i) => `<span><b>${i + 1}</b><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="leiste bed">${BED_LEISTE.map(([e, t], i) => `<span><b>${String.fromCharCode(65 + i)}</b><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="sit">${SITUATIONEN_23.map((t, i) => `<div><span class="n">${i + 1}</span><span class="t">${esc(t)}</span>${kasten('Gefühl', 11)}${kasten('Bedürfnis', 11)}</div>`).join('')}</div>
    ${wissen('Es gibt nicht nur eine richtige Antwort. Zwei Menschen können in derselben Situation ganz verschiedene Gefühle haben. Vergleicht mit einem anderen Paar: Wo seid ihr verschieden?')}
  `));

  s.push(seite(2, `
    <div class="teil"><b>3</b> Sag es anders: die Ich-Satz-Treppe</div>
    <p class="lead">Wenn uns etwas fehlt, sagen wir oft einen Vorwurf: „Nie hört mir jemand zu!“ Das macht andere wütend. Mit der Ich-Satz-Treppe sagst du dasselbe so, dass man dich versteht.</p>
    <div class="treppe">${TREPPE.map(([e, t, anfang, bsp], i) => `<div class="stufe" style="margin-top:${(3 - i) * 13}mm;background:${['#2f7fbf', '#d4446c', '#5a4fcf', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="anf">${esc(anfang)}</span><span class="bsp">${esc(bsp)}</span></div>`).join('')}</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('gruppe')} In der Gruppe, auf dem Boden</p>
      <ol class="schritte"><li>Legt die vier Treppen-Blätter in einer Reihe auf den Boden.</li><li>Zieht eine Vorwurf-Karte.</li><li>Eine Person geht die Treppe Schritt für Schritt hoch und sagt bei jeder Stufe einen Teil des Satzes. Bei Stufe 2 und 3 liegen Gefühls- und Bedürfniskarten als Hilfe.</li><li>Die Gruppe hilft, wenn jemand nicht weiterweiß. Dann ist die oder der Nächste dran.</li></ol></div>
    <div class="vorwuerfe"><span class="lab">Auf den Vorwurf-Karten steht zum Beispiel:</span>${VORWUERFE.slice(0, 6).map((v) => `<span>„${esc(v)}“</span>`).join('')}</div>
    <div class="ankreuzen"><b>Ich bin die Treppe gegangen:</b><span><i></i> ja</span><span><i></i> noch nicht</span></div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} <b>1</b> Fünf Ecken</p><p>In fünf Ecken des Raums hängt je eine Familie. Hör die Situation und geh in die Ecke, die für dich passt. Manchmal passen zwei Ecken. Dann erklärt euch, warum.</p>
      <div class="ecken">${fams.map((f) => `<span style="background:${f.zart};color:${f.farbe}"><span class="e">${f.e}</span>${esc(f.t)}</span>`).join('')}</div></div>
    <div class="teil"><b>2</b> Mein Kompass</div>
    <div class="kompass-zeile"><div style="height:72mm">${radar()}</div>
      <div style="display:grid;gap:2mm"><p>Wie gut waren deine Bedürfnisse in den letzten zwei Wochen erfüllt? Mach auf jeder Linie einen Punkt: <b>1</b> = gar nicht, <b>5</b> = sehr gut. Verbinde dann die Punkte.</p><p class="klein">${ic('schloss')} Dein Kompass ist nur für dich.</p></div></div>
    <div class="teil"><b>3</b> Das hilft mir, wenn mir etwas fehlt: Kreuz an, so viel du willst.</div>
    <div class="tricks">${HILFEN.map(([e, t]) => `<span><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div style="flex:1"></div>
    ${check(['Ich weiß, was mir Energie gibt.', 'Ich kann sagen, was hinter einem Gefühl steckt.', 'Ich weiß, was mir hilft, wenn mir etwas fehlt.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function einflussSvg(gross) {
  const fs = gross ? 4.2 : 5;
  return `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#eef1f5" stroke="#9aa2b1" stroke-width="${gross ? 0.4 : 0.6}"/>
    <circle cx="50" cy="50" r="29" fill="#dcf2ec" stroke="#0e8a73" stroke-width="${gross ? 0.5 : 0.8}"/>
    <text x="50" y="${gross ? 9 : 11}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#5b6474">Kann ich nicht ändern</text>
    <text x="50" y="${gross ? 29 : 31}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#0e8a73">Kann ich ändern</text></svg>`;
}


function karten() {
  const b = [];
  const raster = (titel, rechts, k) => `<section class="bogen"><div class="bogen-kopf"><b>${titel}</b><span>${rechts}</span></div><div class="raster">${k.join('')}</div></section>`;
  const karte = (set, farbe, zart, rechts, x, kl = '') => `<div class="karte ${kl}"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>${rechts}</span></div>${x.e ? `<div class="e">${x.e}</div>` : ''}<div class="w">${esc(x.w)}</div>${x.s ? `<div class="s">${esc(x.s)}</div>` : ''}</div>`;
  const leer = (set, farbe, zart) => `<div class="karte leer"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>eigene Karte</span></div><div class="w">Schreib dein eigenes Wort</div></div>`;
  // Kapitel 1
  b.push(`<section class="pm"><h1 style="color:#5a4fcf">Was hilft uns in der Klasse?</h1><p class="hinweis">Klassenplakat für Übung 1.4 · auf A3 vergrößern · jeder klebt drei Punkte</p>
    ${KLASSE_HILFT.map(([e, t], i) => `<div class="plakat-zeile"><span class="n">${i + 1}</span><span class="e">${e}</span><span>${esc(t)}</span><span></span></div>`).join('')}</section>`);
  // Kapitel 2
  b.push(`<section class="pm"><h1 style="color:#0e8a73">Was braucht ein Mensch in unserem Alter, damit es ihm gut geht?</h1><p class="hinweis">Placemat für Übung 2.1 · auf A3 vergrößern · eins pro Vierergruppe</p><div style="flex:1;display:flex;justify-content:center;align-items:center;min-height:0"><div style="width:184mm;height:184mm">${placematSvg(true)}</div></div></section>`);
  b.push(raster('Energieräuber-Karten', 'Übung 2.2 · 1 Satz pro Paar', ENERGIERAEUBER.map(([e, w]) => karte('Energieräuber', '#b23157', '#fbe3ea', 'Übung 2.2', { e, w }))));
  b.push(`<section class="pm"><h1 style="color:#0e8a73">Ändern oder aushalten?</h1><p class="hinweis">Matte für Übung 2.2 · auf A3 vergrößern · eine pro Paar</p><div style="flex:1;display:flex;justify-content:center;align-items:center;min-height:0"><div style="width:186mm;height:186mm">${einflussSvg(true)}</div></div></section>`);
  const angenehm = (f) => f === 'gelb' || f === 'gruen';
  const gef = GEFUEHLE.map((g) => karte('Gefühl', angenehm(g.f) ? '#a35f00' : '#3d4f7a', angenehm(g.f) ? '#fdf0d8' : '#e3e8f3', angenehm(g.f) ? 'angenehm' : 'unangenehm', g));
  b.push(raster('Gefühlskarten 1/2', 'Übung 2.3 · Pantomime und Treppe · 1 Satz pro Gruppe', gef.slice(0, 12)));
  b.push(raster('Gefühlskarten 2/2', 'Übung 2.3', gef.slice(12)));
  const bed = BEDUERFNISSE.map((x) => { const f = FAMILIEN[x.fam]; return karte('Bedürfnis', f.farbe, f.zart, f.t, x); });
  b.push(raster('Bedürfniskarten 1/2', 'Übung 2.3 · Treppe, Stufe 3 · 1 Satz pro Gruppe', bed.slice(0, 12)));
  b.push(raster('Bedürfniskarten 2/2', 'Übung 2.3 · leere Karten für eigene Wörter', bed.slice(12).concat(Array(4).fill(leer('Bedürfnis', '#1f2b4d', '#eef1f6')))));
  b.push(raster('Vorwurf-Karten', 'Übung 2.3 · Ich-Satz-Treppe · 1 Satz pro Gruppe', VORWUERFE.map((w) => karte('Vorwurf', '#b23157', '#fbe3ea', 'Übung 2.3', { w: '„' + w + '“' }, 'vw')).concat(Array(4).fill(leer('Vorwurf', '#b23157', '#fbe3ea')))));
  const tf = ['#2f7fbf', '#d4446c', '#5a4fcf', '#0e8a73'];
  TREPPE.forEach(([e, t, anf, bsp], i) => b.push(`<section class="boden"><span class="sn" style="background:${tf[i]}">${i + 1}</span><span class="e">${e}</span><h1 style="color:${tf[i]}">${esc(t)}</h1><span class="anf">${esc(anf)}</span><span class="bsp">Beispiel: ${esc(bsp)}</span><p class="bsp" style="font-size:9pt">Ich-Satz-Treppe · Bodenblatt ${i + 1} von 4 · Übung 2.3</p></section>`));
  Object.values(FAMILIEN).forEach((f) => b.push(`<section class="ecke" style="background:${f.zart}"><span class="e">${f.e}</span><h1 style="color:${f.farbe}">${esc(f.t)}</h1><p>${esc(f.bsp)}</p><p style="font-size:9pt;color:#5b6474">Fünf Ecken · Übung 2.4</p></section>`));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const video = (k) => videoBox(VIDEOS[k]);

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #01 · für Lehrpersonen · Fassung 4</div><h1>Ich · Kapitel 1 und 2</h1>
    <p>Vier Kapitel, je eine Doppelstunde. Jede Übung ist eine Aktivität mit klaren Schritten: aufstellen, Karten legen, raten, Punkte kleben, eine Treppe gehen. Im Heft wird fast nur angekreuzt, eingekreist, ausgemalt oder gezeichnet. Geredet wird zu zweit oder in kleinen Gruppen, nie in offenen Runden ohne Struktur.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Wer bin ich?</b><br>Dies oder das? mit Partner-Raten · Identitätsmolekül mit Zeichen · Der große Wind weht · Menschen-Bingo · Eher laut, eher leise? (Aufstellung, Selbsttest, Ergebnis) · Reise an den Wohlfühlort und Zeichnung · Klassen-Experiment laut gegen leise · Klassen-Abmachung per Punkten</div>
    <div ${kap(2)}><b>2 · Was brauche ich?</b><br>Placemat und fünf Familien · Energiekurve, Energie-Bilder ausmalen, Energie-Barometer im Raum · Energieräuber sortieren: ändern oder aushalten? · Gefühle-Pantomime, Situationen mit Zahl und Buchstabe · Ich-Satz-Treppe auf dem Boden · Fünf Ecken und Bedürfnis-Kompass</div>
    <div ${kap(3)}><b>3 · Was kann ich?</b><br><span class="leise">folgt nach Ihrem Feedback</span></div>
    <div ${kap(4)}><b>4 · Was ist mir wichtig?</b><br><span class="leise">folgt nach Ihrem Feedback</span></div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Alles ist freiwillig, „Möchte ich nicht sagen“ ist immer eine gute Antwort. Die Hefte werden nicht eingesammelt und nicht bewertet; der Bedürfnis-Kompass ist nur für den Schüler. Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, was Sie nicht halten können, nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Wer bin ich? <span>Doppelstunde · Heft S. 2–10</span></h2>
  <p><b>Ziel:</b> Die Schüler entdecken, wie sie ticken und zu welchen Gruppen sie gehören, finden heraus, ob sie eher laut oder eher leise sind, und erleben in einem Experiment, warum beide Seiten Raum brauchen. Viele kurze Phasen mit Bewegung halten die Aufmerksamkeit.</p>
  <h3>Material</h3><ul><li>Heft S. 2–10, Buntstifte</li><li>Stuhlkreis mit einem Stuhl weniger als Spieler, Kreppband für eine Linie auf dem Boden (ca. 5 m)</li><li>Zettel oder Haftnotizen für das Experiment (ca. 5 pro Schüler)</li><li>Klassenplakat „Was hilft uns in der Klasse?“ (Kopiervorlage S. 1, auf A3) und Klebepunkte, 3 pro Schüler</li><li>Ihr eigenes Identitätsmolekül auf einem Blatt (als Beispiel)</li></ul>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–3</td><td><b>Einstieg.</b> Kapitelseite S. 2, die große Frage vorlesen. Drei Regeln an die Tafel: Du entscheidest, was du erzählst. Wir lachen über Witze, nicht über Menschen. Was hier erzählt wird, bleibt im Raum.</td><td class="mat">Heft S. 2</td></tr>
    <tr><td class="zeit">3–15</td><td><b>1.1 Dies oder das?</b> 3 Minuten einkreisen, dann Partner-Raten mit Treffern; danach tauschen. Zum Schluss per Handzeichen: „Wer hatte mehr als 10 Treffer?“
      <span class="sag">„Wo lag dein Partner daneben? Andere sehen nicht alles von uns.“</span></td><td class="mat">Heft S. 3</td></tr>
    <tr><td class="zeit">15–27</td><td><b>1.2 Ich bin viele.</b> Ihr eigenes Molekül zeigen (1 Minute), mit den Zeichen ⭐ 🏠 🏫 ❤️. Dann zeichnen die Schüler ihr Molekül (S. 4): Gruppen und kleine Zeichen in die Kreise, danach die vier Zeichen an die Kreise setzen.</td><td class="mat">Heft S. 4</td></tr>
    <tr><td class="zeit">27–37</td><td><b>Der große Wind weht für alle, die …</b> Stuhlkreis, ein Stuhl fehlt. Sie beginnen in der Mitte. Wer keinen Platz findet, macht den nächsten Satz; Satz-Ideen stehen auf S. 5. Nach 6–8 Runden aufhören, solange es noch Spaß macht.
      <span class="sag">„Nur Sätze über dich selbst, nichts, was jemanden bloßstellt.“</span></td><td class="mat">Stuhlkreis, Heft S. 5</td></tr>
    <tr><td class="zeit">37–47</td><td><b>Menschen-Bingo.</b> Alle gehen mit dem Heft herum und fragen; Namen in die Felder, jeder Name höchstens zweimal. Wer vier in einer Reihe hat, ruft „Bingo!“ und spielt weiter. Nach 8 Minuten stoppen: Wer hat Bingo, wer ein volles Blatt? Ein, zwei überraschende Gemeinsamkeiten erzählen lassen.</td><td class="mat">Heft S. 6</td></tr>
    <tr><td class="zeit">47–62</td><td><b>1.3 Eher laut, eher leise?</b> 6 Minuten Aufstellung auf der Linie mit den fünf Aussagen, danach ankreuzen. 6 Minuten Selbsttest, A zählen. 3 Minuten S. 8: Zahl suchen, Feld lesen, „Stimmt das?“ ankreuzen.
      <span class="sag">„Leise ist nicht schüchtern, laut ist nicht nervig. Der Test ist keine Note, er zeigt nur eine Richtung.“</span></td><td class="mat">Kreppband, Heft S. 7–8</td></tr>
    <tr><td class="zeit">62–74</td><td><b>Achtsamkeit: Reise an den Wohlfühlort.</b> Licht etwas dämpfen, Sie lesen die Fantasiereise unten langsam vor (ca. 3 Minuten). Danach zeichnen die Schüler still ihren Wohlfühlort (S. 8), gern mit leiser Musik.</td><td class="mat">Text unten, Heft S. 8</td></tr>
    <tr><td class="zeit">74–86</td><td><b>1.4 Das Klassen-Experiment.</b> Runde 1 laut (2 Minuten): alle rufen Ideen zur Büroklammer, Sie schreiben an die Tafel, was Sie verstehen, und machen pro Sprecher einen Strich. Runde 2 still (2 Minuten): jeder schreibt Ideen zum leeren Karton auf Zettel, eine Idee pro Zettel, alle Zettel an die Tafel. Gemeinsam zählen und in die Tabelle (S. 9) eintragen. Fragen: „In welcher Runde gab es mehr Ideen? Von wie vielen Leuten?“</td><td class="mat">Tafel, Zettel, Heft S. 9</td></tr>
    <tr><td class="zeit">86–96</td><td><b>Was hilft mir in der Klasse?</b> 2 Minuten ankreuzen (S. 10), 5 Minuten Punkte kleben, 3 Minuten: die drei Sätze mit den meisten Punkten werden die Klassen-Abmachung. Das Plakat bleibt hängen.</td><td class="mat">Klassenplakat A3, Klebepunkte</td></tr>
    <tr><td class="zeit">96–100</td><td><b>Kapitel-Check.</b> Gesichter einkreisen, dann eine Daumen-Runde. Niemand muss etwas sagen.</td><td class="mat">Heft S. 10</td></tr>
  </tbody></table>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Menschen-Bingo oder der große Wind, nicht beides; das andere als Einstieg in Kapitel 2. Den Wohlfühlort zu Hause fertig zeichnen. <b>Wenn die Klasse sehr unruhig ist:</b> den großen Wind früh beenden und direkt zum Bingo; das Experiment funktioniert gerade in unruhigen Klassen gut, weil die laute Runde den Unterschied sichtbar macht.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim großen Wind berühren manche Sätze Herkunft oder Ausgrenzung: vorher klar sagen, dass niemand aufstehen muss, und Sätze stoppen, die jemanden bloßstellen. Bei der Fantasiereise dürfen alle die Augen offen lassen; wer keinen Wohlfühlort findet, darf sich einen ausdenken. Der Selbsttest ist eine Unterrichtsübung, kein geprüfter Fragebogen.</div>
  <div class="box"><b>Fantasiereise „Mein Wohlfühlort“ zum Vorlesen</b> <span class="leise">(langsam, bei … 4–5 Sekunden Pause)</span><br>${WOHLFUEHLORT.map((z) => esc(z)).join('<br>')}</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Dies oder das? und Menschen-Bingo: Selbstbild und Fremdbild nach dem Johari-Fenster (Joseph Luft und Harry Ingham); Bingo und „Der große Wind weht“ sind bewährte Kennenlern- und Bewegungsspiele. · Identitätsmolekül: Anti-Bias-Ansatz (Louise Derman-Sparks; in Deutschland u. a. Anti-Bias-Werkstatt). · Eher laut, eher leise: Extraversion aus dem Big-Five-Modell, als Tendenz, nicht als Typ. · Wohlfühlort: Fantasiereise aus der Entspannungspädagogik, als kurze Achtsamkeitsübung. · Klassen-Experiment: In Gruppen bringt stilles Aufschreiben meist mehr Ideen als lautes Sammeln, weil beim Reden immer nur einer dran ist (Michael Diehl und Wolfgang Stroebe, 1987; Brainwriting). · Klassen-Abmachung: Punktabfrage.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${video('bigfive')}${video('cain')}${video('antibias')}${video('identitaet')}</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Was brauche ich? <span>Doppelstunde · Heft S. 11–17</span></h2>
  <p><b>Ziel:</b> Die Schüler lernen die fünf Familien von Bedürfnissen kennen, finden ihre Kraftquellen und Energieräuber, verbinden Gefühle mit Bedürfnissen und üben, ein Bedürfnis ohne Vorwurf zu sagen.</p>
  <h3>Material</h3><ul><li>Heft S. 11–17, grüne und rote Stifte</li><li>Placemat (Kartenbogen S. 2, A3) für jede Vierergruppe; an der Tafel fünf Spalten: Körper, Sicherheit, Miteinander, Ich selbst, Freude</li><li>Energieräuber-Karten und Matte „Ändern oder aushalten?“ (Kartenbogen S. 3–4), 1 Satz pro Paar</li><li>Gefühls- und Bedürfniskarten (S. 5–8), Vorwurf-Karten (S. 9), vier Bodenblätter der Ich-Satz-Treppe (S. 10–13), je 1 Satz pro Gruppe</li><li>Fünf Ecken-Plakate (S. 14–18) in die Ecken des Raums</li></ul>
  <table><thead><tr><th>Zeit</th><th>Was passiert</th><th>Material</th></tr></thead><tbody>
    <tr><td class="zeit">0–15</td><td><b>2.1 Was Menschen brauchen.</b> Vierergruppen mit Placemat: 3 Minuten still schreiben, 3 Minuten reihum vorlesen, 4 Minuten auf die Top 5 einigen. Dann sammeln Sie die Top 5 an der Tafel in den fünf Spalten (5 Minuten).
      <span class="sag">„Alle Menschen brauchen dasselbe. Verschieden ist, wie wir es bekommen.“</span></td><td class="mat">Placemats A3, Tafel</td></tr>
    <tr><td class="zeit">15–35</td><td><b>2.2 Meine Energie.</b> 5 Minuten Energiekurve von gestern. 6 Minuten Energie-Bilder ausmalen (grün +, rot −). 9 Minuten Energie-Barometer: Linie im Raum, Sie nennen 6–8 Dinge aus den Bildern (z. B. „zwei Stunden zocken“, „Sport“, „Streit zu Hause“, „Social Media“), alle stellen sich auf; zwei, drei Schüler sagen, warum sie da stehen.
      <span class="sag">„Zocken kann für den einen Kraft geben und den anderen leer machen. Es gibt kein Richtig.“</span></td><td class="mat">Heft S. 12–13, Kreppband</td></tr>
    <tr><td class="zeit">35–50</td><td><b>2.2 Energieräuber: ändern oder aushalten?</b> Paare sortieren die 12 Karten auf der Matte (8 Minuten) und suchen für zwei Karten im inneren Kreis einen Trick. Dann jeder allein: eigene zwei Energieräuber in den Kreis schreiben, einen Trick ankreuzen (5 Minuten). Kraftquelle zeichnen, wenn Zeit bleibt.</td><td class="mat">Energieräuber-Karten, Matten, Heft S. 14</td></tr>
    <tr><td class="zeit">50–70</td><td><b>2.3 Gefühle-Pantomime und Situationen.</b> 8 Minuten Pantomime: Freiwillige ziehen eine Gefühlskarte und spielen; die Klasse rät das genaue Wort. Dann zu zweit S. 15: zu jeder Situation eine Zahl (Gefühl) und einen Buchstaben (Bedürfnis) wählen (8 Minuten). 4 Minuten: zwei Paare vergleichen.
      <span class="sag">„Es gibt nicht nur eine richtige Antwort. Was würdest du fühlen?“</span></td><td class="mat">Gefühlskarten, Heft S. 15</td></tr>
    <tr><td class="zeit">70–85</td><td><b>2.3 Ich-Satz-Treppe.</b> Zuerst gehen Sie selbst einmal die Treppe mit dem Beispiel von S. 16 vor (2 Minuten). Dann Gruppen zu viert mit je einem Satz Bodenblätter: Vorwurf-Karte ziehen, eine Person geht die vier Stufen und spricht, die Gruppe hilft mit den Gefühls- und Bedürfniskarten, die bei Stufe 2 und 3 liegen. Jeder einmal.</td><td class="mat">Bodenblätter, Vorwurf-, Gefühls- und Bedürfniskarten</td></tr>
    <tr><td class="zeit">85–97</td><td><b>2.4 Fünf Ecken und Kompass.</b> 6 Minuten Fünf Ecken mit 4–5 Situationen aus der Liste unten; wo zwei Ecken passen, kurz fragen, warum. Dann 6 Minuten allein: Kompass ausfüllen und ankreuzen, was hilft.</td><td class="mat">5 Ecken-Plakate, Heft S. 17</td></tr>
    <tr><td class="zeit">97–100</td><td><b>Kapitel-Check.</b> Gesichter einkreisen, Daumen-Runde.</td><td class="mat">Heft S. 17</td></tr>
  </tbody></table>
  <h3>Situationen für die fünf Ecken</h3>
  <ol class="saetze">${FUENF_ECKEN.map(([t, e]) => `<li>${esc(t)} <span class="leise">(${esc(e)})</span></li>`).join('')}</ol>
  <div class="box" ${kap(2)}><b>Varianten.</b> Wenig Zeit: Energieräuber-Sortieren als Partnerarbeit in der nächsten Stunde, Kraftquelle zu Hause zeichnen. Bei sehr stillen Gruppen gehen Sie bei der Treppe als Erste mit und lassen die Schüler nur einzelne Stufen sprechen.</div>
  <div class="box warn"><b>Darauf achten.</b> Der Bedürfnis-Kompass kann zeigen, dass bei jemandem viel fehlt (z. B. Sicherheit, Miteinander). Er ist nur für den Schüler; gehen Sie herum und sprechen Sie auffällige Fälle nach der Stunde in Ruhe an. Bei den Fünf Ecken nur Situationen nehmen, die nicht auf einen Schüler der Klasse zeigen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Die fünf Familien verbinden die drei Grundbedürfnisse der Selbstbestimmungstheorie (Edward Deci und Richard Ryan: Autonomie, Kompetenz, Zugehörigkeit) mit körperlichen Bedürfnissen, Sicherheit und Freude (vgl. Klaus Grawe, Abraham Maslow). · Kraftquellen und Energieräuber: Ressourcenorientierung (Salutogenese, Aaron Antonovsky). · Ändern oder aushalten: Einfluss- und Sorgenkreis (Stephen Covey). · Gefühl → Bedürfnis und Ich-Satz-Treppe: Gewaltfreie Kommunikation (Marshall B. Rosenberg); die Bodenblätter folgen dem GFK-„Tanzparkett“ (Bridget Belgrave, Gina Lawrie). · Placemat, Energie-Barometer (Positionslinie), Fünf Ecken: kooperative und bewegte Methoden.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${video('sdt')}${video('resilienz')}${video('gfk')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-01-Ich-Heft', 'Kompass #01 Ich · Heft', HEFT_CSS + ICH_CSS, heft()],
  ['Kompass-01-Ich-Karten', 'Kompass #01 Ich · Karten', KARTEN_CSS, karten()],
  ['Kompass-01-Ich-Lehrer', 'Kompass #01 Ich · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #01 · Ich · für Lehrpersonen')],
]);
