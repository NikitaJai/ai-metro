// Things to play with on the Vision line. The filters, the pooling and the overlap are really calculated.
import { kit, clamp, fx, pct, range, sum, mean, rnd, gauss, txt, ink, mix } from './kit.js';

/* small grey pictures, 14 × 14, values 0 (black) to 255 (white) */
const ART = {
  House: ['..............', '......##......', '.....####.....', '....######....', '...########...', '..##########..', '.############.', '..#........#..', '..#..##....#..', '..#..##..#.#..', '..#..##....#..', '..#..##....#..', '..##########..', '..............'],
  Cat: ['..............', '..#........#..', '..##......##..', '..###....###..', '..##########..', '..##########..', '..##.####.##..', '..##.####.##..', '..##########..', '..####..####..', '...##.##.##...', '....######....', '..............', '..............'],
  Seven: ['..............', '..##########..', '..##########..', '.........##...', '........##....', '.......##.....', '......##......', '......##......', '.....##.......', '.....##.......', '....##........', '....##........', '..............', '..............'],
};
const pic = n => { const r = rnd(4); return ART[n].map(q => [...q].map(c => clamp(Math.round((c === '#' ? 215 : 34) + gauss(r) * 9), 0, 255))); };
const grey = v => { const x = clamp(Math.round(v), 0, 255); return `rgb(${x},${x},${x})`; };
const paint = (g, M, x, y, w, f) => { const n = M.length, c = w / M[0].length; M.forEach((r, j) => r.forEach((v, i) => { g.fillStyle = f(v); g.fillRect(x + i * c, y + j * c, c + .4, c + .4); })); return n; };

export function pixels(host) {
  const k = kit(host, 'A picture is a table of numbers', 'Tap a square to change it. 0 is black, 255 is white.'), n = 8, M = ['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'].map(r => [...r].map(c => (c === '#' ? 30 : 235))); let show = 1; const s = k.svg(328, 328);
  const draw = () => { s.innerHTML = M.map((r, j) => r.map((v, i) => `<rect x="${i * 41}" y="${j * 41}" width="40" height="40" fill="${grey(v)}"/>` + (show ? `<text x="${i * 41 + 20}" y="${j * 41 + 25}" text-anchor="middle" style="font-size:13px;font-weight:600;fill:${v > 120 ? '#000' : '#fff'}">${v}</text>` : '')).join('')).join(''); k.out(`64 numbers. A photo of 12 megapixels in colour has 12 million × 3 = <b>36 million</b>.`); };
  k.drag(s, (x, y, ph) => { if (ph !== 'down') return; const i = clamp(Math.floor(x / 41), 0, n - 1), j = clamp(Math.floor(y / 41), 0, n - 1); M[j][i] = M[j][i] > 120 ? 30 : 235; draw(); }); s.style.touchAction = 'pan-y'; k.choose(['With numbers', 'Only the picture'], 0, i => { show = 1 - i; draw(); }); draw();
}

export function conv(host) {
  const k = kit(host, 'Slide the filter', 'A small window of nine weights slides over the picture. Tap the left picture to move it.'), [g] = k.canvas(330, 184); const F = { 'Upright edges': [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], 'Flat edges': [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], 'All outlines': [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]], Blur: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], Nothing: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }; let P = pic('House'), f = 'Upright edges', at = [1, 7]; const W = 156, c = W / 14, d = W / 12;
  const out = (i, j) => sum(range(9).map(q => P[j + Math.floor(q / 3)][i + q % 3] * F[f][Math.floor(q / 3)][q % 3])) / (f === 'Blur' ? 9 : 1);
  const grid = k.add('<div style="display:grid;grid-template-columns:repeat(3,44px);gap:4px;margin:10px 0 0"></div>');
  const draw = () => {
    const I = ink(host), O = range(12).map(j => range(12).map(i => out(i, j))), m = f === 'Blur' || f === 'Nothing' ? 255 : Math.max(...O.flat().map(Math.abs)); g.clearRect(0, 0, 330, 184); g.fillStyle = I.ink2; g.font = '600 12px ui-rounded,-apple-system,system-ui,sans-serif'; g.fillText('picture', 9, 174); g.fillText('what the filter sees', 173, 174);
    paint(g, P, 4, 2, W, grey); paint(g, O, 172, 2, W, v => (f === 'Blur' || f === 'Nothing' ? grey(v) : v >= 0 ? mix(I.panel, I.c2, Math.min(1, v / m)) : mix(I.panel, I.c1, Math.min(1, -v / m)))); g.lineWidth = 3; g.strokeStyle = I.line; g.strokeRect(4 + at[0] * c, 2 + at[1] * c, 3 * c, 3 * c); g.strokeRect(172 + at[0] * d, 2 + at[1] * d, d, d);
    grid.innerHTML = F[f].flat().map(v => `<b style="display:grid;place-items:center;height:34px;border-radius:7px;background:var(--ground);font-size:16px">${fx(v, 0)}</b>`).join(''); const v = out(...at); k.out(`Nine pixels × nine weights, all added up${f === 'Blur' ? ', divided by 9' : ''}: <b>${fx(v, 0)}</b>. ${f === 'Blur' || f === 'Nothing' ? '' : Math.abs(v) < m * .25 ? 'Almost nothing here for this filter.' : v > 0 ? 'Strong! Here is what this filter looks for.' : 'Strongly negative: an edge too, but the other way round.'}`);
  };
  k.drag(k.host.querySelector('canvas'), (x, y) => { if (x > 164) return; at = [clamp(Math.floor((x - 4) / c) - 1, 0, 11), clamp(Math.floor((y - 2) / c) - 1, 0, 11)]; draw(); }); k.choose(Object.keys(F), 0, i => { f = Object.keys(F)[i]; draw(); }); k.choose(Object.keys(ART), 0, i => { P = pic(Object.keys(ART)[i]); draw(); }); draw(); k.theme(draw);
}

export function pool(host) {
  const k = kit(host, 'Make it smaller', 'Pooling keeps one number from each 2 × 2 block. Tap a block.'), s = k.svg(330, 170), M = [[1, 3, 0, 2], [5, 2, 1, 1], [0, 0, 8, 4], [2, 1, 3, 6]]; let mode = 0, b = [0, 0];
  const val = (i, j) => { const v = [M[j * 2][i * 2], M[j * 2][i * 2 + 1], M[j * 2 + 1][i * 2], M[j * 2 + 1][i * 2 + 1]]; return mode ? mean(v) : Math.max(...v); };
  const draw = () => { const cell = (x, y, v, on, w = 38) => `<rect x="${x}" y="${y}" width="${w - 2}" height="${w - 2}" rx="6" fill="${on ? 'var(--line)' : 'var(--panel)'}"/><text x="${x + w / 2 - 1}" y="${y + w / 2 + 5}" text-anchor="middle" style="font-size:16px;font-weight:700;fill:${on ? 'var(--on)' : 'var(--ink)'}">${fx(v, Number.isInteger(v) ? 0 : 2)}</text>`; s.innerHTML = M.map((r, j) => r.map((v, i) => cell(8 + i * 38, 8 + j * 38, v, Math.floor(i / 2) === b[0] && Math.floor(j / 2) === b[1])).join('')).join('') + '<path d="M176 84H206m-8 -7l8 7l-8 7" fill="none" stroke="var(--ink)" stroke-width="3"/>' + [0, 1].map(j => [0, 1].map(i => cell(222 + i * 50, 34 + j * 50, val(i, j), i === b[0] && j === b[1], 50)).join('')).join(''); k.out(`${mode ? 'Average' : 'Maximum'} of this block: <b>${fx(val(...b), Number.isInteger(val(...b)) ? 0 : 2)}</b>. From 16 numbers to 4. ${mode ? '' : 'The strongest hint survives. Where exactly it was no longer matters.'}`); };
  k.drag(s, (x, y) => { if (x < 160) { b = [clamp(Math.floor((x - 8) / 76), 0, 1), clamp(Math.floor((y - 8) / 76), 0, 1)]; draw(); } }); k.choose(['Max pooling', 'Average pooling'], 0, i => { mode = i; draw(); }); draw();
}

export function iou(host) {
  const k = kit(host, 'How well does the box fit?', 'The dashed box is the truth. Drag the solid box and cover the dog as well as you can.'), s = k.svg(330, 220), T = [120, 70, 130, 100]; let B = [40, 40, 130, 100], sz = 1;
  const draw = () => { const w = 130 * sz, h = 100 * sz, ix = Math.max(0, Math.min(B[0] + w, T[0] + T[2]) - Math.max(B[0], T[0])), iy = Math.max(0, Math.min(B[1] + h, T[1] + T[3]) - Math.max(B[1], T[1])), I = ix * iy, U = w * h + T[2] * T[3] - I, v = I / U;
    s.innerHTML = `<g fill="var(--axis)"><path d="M140 118c4 -14 18 -18 34 -17h38c10 0 14 -6 18 -16l5 3 6 -3 1 9 6 4c1 6 -4 9 -10 9l-5 13c-3 7 -5 10 -5 18v24h-9l-2 -24h-40l-4 24h-9l-3 -32c-8 -3 -14 -4 -18 -18z"/></g>` + (I ? `<rect x="${Math.max(B[0], T[0])}" y="${Math.max(B[1], T[1])}" width="${ix}" height="${iy}" fill="var(--c1)" opacity=".3"/>` : '') + `<rect x="${T[0]}" y="${T[1]}" width="${T[2]}" height="${T[3]}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 5"/><rect x="${B[0]}" y="${B[1]}" width="${w}" height="${h}" fill="none" stroke="${v > .5 ? 'var(--good)' : 'var(--c2)'}" stroke-width="4" rx="3"/>`;
    k.out(`Overlap ÷ total area = IoU <b>${fx(v, 2)}</b>. ${v > .9 ? 'Almost perfect.' : v >= .5 ? 'Counts as found (0.5 is the usual minimum).' : v > 0 ? 'Not enough. This counts as a miss.' : 'They do not even touch.'}`); };
  let off = [0, 0]; k.drag(s, (x, y, ph) => { if (ph === 'down') { const w = 130 * sz, h = 100 * sz; off = x > B[0] && x < B[0] + w && y > B[1] && y < B[1] + h ? [x - B[0], y - B[1]] : [w / 2, h / 2]; } B[0] = clamp(x - off[0], -20, 320 - 130 * sz + 20); B[1] = clamp(y - off[1], -10, 230 - 100 * sz); draw(); }); k.slider('Size of your box', .5, 1.6, .05, 1, v => { sz = v; draw(); }, v => pct(v)); draw();
}

export function segment(host) {
  const k = kit(host, 'Three ways to say “two dogs”', 'The same small photo, three kinds of answers.'), s = k.svg(330, 170), D = [[3, 4, 0], [11, 5, 1]], S = ['.....#', '#..###', '######', '.####.', '.#..#.'];
  const cell = (i, j) => { for (const [x, y, q] of D) { const c = S[j - y]?.[i - x]; if (c === '#') return q + 1; } return 0; };
  const show = m => { s.innerHTML = range(12).map(j => range(20).map(i => { const v = cell(i, j), sky = j < 5; const f = m === 0 ? (v ? 'var(--axis)' : sky ? 'var(--panel)' : 'var(--rule)') : m === 1 ? (v ? 'var(--c2)' : sky ? 'var(--c1s)' : 'var(--c3s)') : v === 1 ? 'var(--c2)' : v === 2 ? 'var(--c1)' : 'var(--panel)'; return `<rect x="${5 + i * 16}" y="${3 + j * 13.6}" width="15.400" height="13" fill="${f}"/>`; }).join('')).join('') + (m === 0 ? D.map(([x, y]) => `<rect x="${5 + x * 16 - 3}" y="${y * 13.6}" width="${6 * 16 + 5}" height="${5 * 13.6 + 6}" fill="none" stroke="var(--c2)" stroke-width="4"/>`).join('') : ''); k.out([`<b>Detection:</b> a box around each dog, and the word “dog”.`, `<b>Semantic segmentation:</b> every pixel gets a class: dog, grass or sky. But both dogs have the same colour.`, `<b>Instance segmentation:</b> the exact pixels of each dog, and each dog on its own. Grass and sky get no label.`][m]); };
  k.choose(['Boxes', 'Classes', 'Single dogs'], 0, show); show(0);
}

export function patches(host) {
  const k = kit(host, 'Cut the photo into words', 'A vision transformer cuts the picture into patches and reads them like the words of a sentence.'), [g] = k.canvas(330, 200); let n = 4, t = 0, P = pic('Cat'), run = null;
  const draw = () => { const I = ink(host), W = 168, e = t; g.clearRect(0, 0, 330, 200); const c = W / 14, N = n * n, q = W / n, rows = Math.ceil(N / Math.min(N, 8)), pw = Math.min(330 / Math.min(N, 8) - 4, 36); range(N).forEach(a => { const px = a % n, py = Math.floor(a / n), sx = 81 + px * q, sy = 14 + py * q, tx = (330 - Math.min(N, 8) * (pw + 4)) / 2 + (a % 8) * (pw + 4) + 2, ty = 100 - rows * (pw + 5) / 2 + Math.floor(a / 8) * (pw + 5), x = sx + (tx - sx) * e, y = sy + (ty - sy) * e, w = q + (pw - q) * e; g.save(); g.beginPath(); g.rect(x, y, w - 1, w - 1); g.clip(); const z = w / q; P.forEach((r, j) => r.forEach((v, i) => { const X = (i * c - px * q) * z + x, Y = (j * c - py * q) * z + y; if (X > x - c && X < x + w && Y > y - c && Y < y + w) { g.fillStyle = grey(v); g.fillRect(X, Y, c * z + .6, c * z + .6); } })); g.restore(); g.strokeStyle = I.line; g.lineWidth = 1.5; g.strokeRect(x, y, w - 1, w - 1); }); k.out(`<b>${N}</b> patches, so the “sentence” has ${N} words. A real model often cuts a photo of 224 × 224 pixels into 14 × 14 = 196 patches.`); };
  k.buttons([['Read it like a sentence', b => { run?.stop(); const to = t > .5 ? 0 : 1; b.textContent = to ? 'Back to the photo' : 'Read it like a sentence'; run = k.loop(dt => { t = clamp(t + (to ? dt : -dt) * 1.6, 0, 1); draw(); return t !== to; }); }, 'pri']]); k.slider('Patches per side', 2, 7, 1, 4, v => { n = v; draw(); }); draw(); k.theme(draw);
}
export { txt };
