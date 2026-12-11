// Le luci vere delle nicchie (27/11/2026, Franco: «quella luce bianchina all'interno delle nicchie non mi convince» → «Facciamola con GPT allora»;
// poi: «monta la luce calda di GPT e dove non si vede bene fai magari delle piccole correzioni senza generare quella nebbiolina biancastra»).
// Dalla stanza di ChatGPT con le sei nicchie accese ricava:
//   stanza.jpg       la stessa foto con le sei nicchie spente (solo più scure dentro la sagoma della nicchia: niente veli, niente schiarite)
//   luce-<n>.png     per ogni nicchia, la sua parte della foto accesa con i bordi morbidi (la pagina la posa sopra la spenta, con l'opacità della luce)
// Uso: node luci-nicchie.js <foto accesa 941 x 1672> [--prova]   (dalla cartella piani/nicchie; --prova salva anche prova-maschere.png)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const IN = process.argv[2], PROVA = process.argv.includes('--prova');
if (!IN) { console.error('Uso: node luci-nicchie.js <foto accesa>'); process.exit(1); }
// M margine della toppa, SFUMA larghezza della sfumatura (px), SPENTA quanto resta della luce dentro una nicchia spenta,
// BASSO: la sagoma scende di 10 px per prendere anche la luce sul davanzale
const W = 941, H = 1672, M = 14, SFUMA = 9, SPENTA = 0.3, BASSO = 10;
const GUADAGNO = { '2023': 1.22 };   // la nicchia più fioca: la sua luce si moltiplica un poco (niente bianco aggiunto)
// le aperture, come in NICCHIE di index.html (centro x, y; larghezza, altezza)
const N = [['2023', 163, 722, 104, 140], ['2022', 312, 726, 114, 140], ['2021', 482, 735, 134, 122], ['2020', 642, 728, 116, 136], ['Visita', 795, 720, 100, 140], ['1893', 478, 903, 146, 134]];
const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', IN, '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e8 });
const acc = Buffer.from(raw), spe = Buffer.from(raw);
// distanza con segno dalla sagoma ad arco (rettangolo + semicerchio in alto): negativa dentro
function dist(px, py, x, y, w, h) {
  const r = w / 2, cy = y - h / 2 + r;
  if (py < cy) return Math.hypot(px - x, py - cy) - r;
  const dx = Math.abs(px - x) - r, dy = py - (y + h / 2 + BASSO);
  return Math.max(dx, dy) > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
}
const prova = PROVA ? Buffer.from(raw) : null;
const scrivi = (buf, w, h, fmt, out) => { const t = out + '.raw'; fs.writeFileSync(t, buf); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', fmt, '-s', w + 'x' + h, '-i', t, ...(out.endsWith('.jpg') ? ['-q:v', '3'] : []), out]); fs.unlinkSync(t); };
for (const [nome, x, y, w, h] of N) {
  const L = Math.round(x - w / 2 - M), T = Math.round(y - h / 2 - M), PW = Math.round(w + 2 * M), PH = Math.round(h + 2 * M + BASSO);
  const toppa = Buffer.alloc(PW * PH * 4);
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const X = L + i, Y = T + j, a = Math.min(1, Math.max(0, 0.5 - dist(X + 0.5, Y + 0.5, x, y, w, h) / SFUMA));
    const s = (Y * W + X) * 3, d = (j * PW + i) * 4;
    const gu = GUADAGNO[nome] || 1; toppa[d] = Math.min(255, acc[s] * gu); toppa[d + 1] = Math.min(255, acc[s + 1] * gu); toppa[d + 2] = Math.min(255, acc[s + 2] * gu); toppa[d + 3] = Math.round(a * 255);
    const k = 1 - a * (1 - SPENTA);
    for (let c = 0; c < 3; c++) spe[s + c] = Math.round(acc[s + c] * k);
    if (prova && a > 0 && a < 1) { prova[s] = 120; prova[s + 1] = 255; prova[s + 2] = 220; }
  }
  scrivi(toppa, PW, PH, 'rgba', `luce-${nome}.png`);
  console.log(`luce-${nome}.png  ${PW} x ${PH}  in ${L}, ${T}`);
}
scrivi(spe, W, H, 'rgb24', 'stanza.jpg');
if (prova) scrivi(prova, W, H, 'rgb24', path.join(require('os').tmpdir(), 'prova-maschere.png'));
console.log('stanza.jpg (spenta) fatta' + (prova ? '; maschere in ' + path.join(require('os').tmpdir(), 'prova-maschere.png') : ''));
