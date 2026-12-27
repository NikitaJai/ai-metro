// Things to play with on the First models line.
import { kit, el, clamp, fx, pct, big, range, sum, mean, plane, rnd, gauss, dot, sq, txt } from './kit.js';

const flats = (() => { const r = rnd(4); return range(11).map(i => { const x = 1.2 + i * .72; return [x, clamp(1.1 + .78 * x + gauss(r) * .75, .4, 9.4)]; }); })();

// a line through points: turn the knobs yourself, or let gradient descent do it. squares: show the squared errors
export function fitline(host, { squares = false } = {}) {
  const k = kit(host, squares ? 'Make the squares small' : 'Find the best line', squares ? 'Each square is one squared error. Big misses make huge squares.' : 'Each dot is a flat that was sold. Turn the two knobs until the line fits.'), s = k.svg(330, 240); let w = .1, b = 6, run = null;
  const p = plane({ h: 240, x: [0, 10], y: [0, 10], l: 30, r: 8, t: 16, b: 30, xs: [[2, '20'], [4, '40'], [6, '60'], [8, '80'], [10, '100']], ys: [[2, '20'], [4, '40'], [6, '60'], [8, '80']], xt: '', yt: 'price in lakh' });
  const mse = () => mean(flats.map(([x, y]) => (w * x + b - y) ** 2)) * 100, mx = mean(flats.map(q => q[0])), my = mean(flats.map(q => q[1])), W = sum(flats.map(q => (q[0] - mx) * (q[1] - my))) / sum(flats.map(q => (q[0] - mx) ** 2)), B = my - W * mx;
  const draw = () => {
    const e = flats.map(([x, y]) => { const g = w * x + b, a = p.Y(y), c = p.Y(g), h = Math.abs(a - c); return squares ? `<rect x="${g > y ? p.X(x) - h : p.X(x)}" y="${Math.min(a, c)}" width="${h}" height="${h}" fill="var(--c2)" fill-opacity=".22" stroke="var(--c2)"/>` : `<path d="M${p.X(x)} ${a}V${c}" stroke="var(--c2)" stroke-width="2.500"/>`; }).join('');
    s.innerHTML = `<g clip-path="inset(0)">${p.base + e}<path d="M${p.X(0)} ${p.Y(b)}L${p.X(10)} ${p.Y(w * 10 + b)}" stroke="var(--c1)" stroke-width="3.500"/>${flats.map(q => dot(p.X(q[0]), p.Y(q[1]), 'var(--ink)', 5.5)).join('')}</g>` + txt(176, 237, 'size in square metres');
    const m = mse(), best = mean(flats.map(([x, y]) => (W * x + B - y) ** 2)) * 100;
    k.out(`price = <b>${fx(w, 2)}</b> × size ${b < 0 ? '−' : '+'} <b>${fx(Math.abs(b * 10), 0)}</b><br>Average squared error: <b>${fx(m, 0)}</b>. ${m < best * 1.06 ? 'You found it. No line does better.' : m < best * 1.8 ? 'Close! A little more.' : m < best * 6 ? 'Getting there.' : 'Far off. Look at the orange parts.'}`);
  };
  const a = k.slider('Steepness (weight)', -.5, 2, .02, w, v => { stop(); w = v; draw(); }, v => fx(v, 2)), c = k.slider('Start height (bias)', -2, 9, .1, b, v => { stop(); b = v; draw(); }, v => fx(v * 10, 0));
  const stop = () => { run?.stop(); run = null; };
  k.buttons([['Let the machine learn', () => { stop(); let n = 0; run = k.loop(() => { for (let i = 0; i < 3; i++) { const E = flats.map(([x, y]) => w * x + b - y); w -= .022 * 2 * mean(E.map((q, j) => q * flats[j][0])); b -= .022 * 2 * mean(E) * 2; } a.v = w; c.v = b; draw(); return ++n < 420; }); }, 'pri'], ['Bad line again', () => { stop(); w = .1; b = 6; a.v = w; c.v = b; draw(); }]]); draw();
}

// a ball rolls down the loss curve; hard: two valleys
export function descent(host, { hard = false } = {}) {
  const k = kit(host, hard ? 'Two valleys' : 'Roll to the bottom', hard ? 'Tap the hill to put the ball somewhere. Does it always find the deepest valley?' : 'The curve is the error. One step = look at the slope, move against it. Choose the step size.'), s = k.svg(330, 210);
  const f = hard ? x => .055 * x ** 4 - .62 * x * x + .28 * x + 3 : x => .5 * x * x + .4, g = hard ? x => .22 * x ** 3 - 1.24 * x + .28 : x => x, p = plane({ h: 210, x: [-4, 4], y: [0, hard ? 6 : 8.8], l: 10, r: 10, t: 14, b: 22, yt: 'error' });
  let x = hard ? 3.7 : -3.4, lr = .3, tr = [x], run = null;
  const draw = () => {
    const y = Math.min(f(x), 40), out = Math.abs(x) > 4.05;
    s.innerHTML = p.base + `<path d="${p.path(f)}" fill="none" stroke="var(--c1)" stroke-width="3.500"/>` + (tr.length > 1 ? `<path d="M${tr.slice(-26).map(q => `${p.X(clamp(q, -4.3, 4.3)).toFixed(1)} ${Math.max(6, p.Y(f(q))).toFixed(1)}`).join('L')}" fill="none" stroke="var(--c2)" stroke-width="1.800" stroke-dasharray="4 3"/>` : '') + tr.slice(-26, -1).map(q => `<circle cx="${p.X(clamp(q, -4.3, 4.3))}" cy="${Math.max(6, p.Y(f(q)))}" r="3.500" fill="var(--c2)" opacity=".55"/>`).join('') + dot(p.X(clamp(x, -4.2, 4.2)), Math.max(10, p.Y(y)), 'var(--c2)', 10) + txt(320, 206, 'weight →', 'end');
    const n = tr.length - 1, done = Math.abs(g(x)) < .03;
    k.out(out ? `Step ${n}: it jumped out of the picture. The steps are <b>too big</b>, the error explodes.` : hard ? `Error <b>${fx(f(x), 2)}</b> after ${n} steps. ${done ? (x < 0 ? 'The deepest valley. Well done.' : 'Stuck in the smaller valley. It is flat here, so the ball stays.') : 'Rolling.'}` : `Error <b>${fx(f(x), 2)}</b> after ${n} steps. ${done ? `Arrived.${lr < .1 ? ' But that took long.' : ''}` : lr < .06 ? 'Tiny steps. Safe, but slow.' : lr > 1.95 ? 'It jumps from side to side.' : 'Going down.'}`);
  };
  const step = () => { if (Math.abs(x) > 30) return; x -= lr * g(x); tr.push(x); draw(); };
  k.drag(s, (a, _, ph) => { if (ph === 'down' || ph === 'move') { run?.stop(); x = clamp(p.ix(a), -3.9, 3.9); tr = [x]; draw(); } });
  k.slider('Learning rate (step size)', .02, hard ? .6 : 2.2, .02, .3, v => { lr = v; draw(); }, v => fx(v, 2));
  k.buttons([['One step', () => { run?.stop(); step(); }, 'pri'], ['20 steps', () => { run?.stop(); let t = 0, n = 0; run = k.loop(dt => { t += dt; if (t > .11) { t = 0; step(); n++; } return n < 20; }); }], ['Back up', () => { run?.stop(); x = hard ? 3.7 : -3.4; tr = [x]; draw(); }]]); draw();
}

export function batches(host) {
  const k = kit(host, 'All, one or a handful?', 'How many examples do we look at before each step? See the way down from above.'), s = k.svg(330, 230), p = plane({ h: 230, x: [-4, 4], y: [-2.8, 2.8], l: 0, r: 0, t: 0, b: 0 }); let m = 2, run = null;
  const O = [['All 10,000', 0, 10000], ['One', 2.6, 1], ['32 (mini-batch)', .55, 32]], S = [[-3.5, 2.2]]; let tr = [...S], seen = 0;
  const rings = [.5, 1.2, 2, 2.9, 3.9, 5].map((r, i) => `<ellipse cx="165" cy="115" rx="${r * 41.2}" ry="${r * 41 / 1.5}" fill="${i ? 'none' : 'var(--c1)'}" fill-opacity=".25" stroke="var(--c1)" stroke-opacity="${.9 - i * .13}" stroke-width="1.800"/>`).join('');
  const draw = () => {
    const q = tr[tr.length - 1]; s.innerHTML = rings + `<path d="M${tr.map(a => `${p.X(a[0]).toFixed(1)} ${p.Y(a[1]).toFixed(1)}`).join('L')}" fill="none" stroke="var(--c2)" stroke-width="2.500" stroke-linejoin="round"/>` + dot(p.X(q[0]), p.Y(q[1]), 'var(--c2)', 8);
    k.out(`Steps: <b>${tr.length - 1}</b>. Examples looked at: <b>${big(seen)}</b>.<br>${['Straight and calm, but every single step needs all the data.', 'Very cheap steps, but it staggers around and never sits still.', 'A little shaky, cheap, and it fits well on a GPU. This is what everyone uses.'][m]}`);
  };
  const go = () => { run?.stop(); tr = [...S]; seen = 0; let t = 0; run = k.loop(dt => { t += dt; if (t < .05) return true; t = 0; const [x, y] = tr[tr.length - 1], n = O[m][1]; tr.push([clamp(x - .13 * (x + gauss() * n), -4, 4), clamp(y - .13 * (1.6 * y + gauss() * n), -2.8, 2.8)]); seen += O[m][2]; draw(); return tr.length < 42; }); };
  k.choose(O.map(o => o[0]), 2, i => { m = i; go(); }); k.buttons([['Go down again', go, 'pri']]); draw();
}

export function sigmoid(host) {
  const k = kit(host, 'Pass or fail?', 'Each dot is a student: hours of study, and passed (top) or failed (bottom). The curve is the chance to pass.'), s = k.svg(330, 220), p = plane({ h: 220, x: [0, 10], y: [-.06, 1.06], l: 40, r: 10, t: 14, b: 30, ys: [[0, '0%'], [.5, '50%'], [1, '100%']], xs: [0, 2, 4, 6, 8, 10] }); let w = .5, c = 7.5;
  const D = [[.6, 0], [1.4, 0], [2, 0], [2.8, 0], [3.3, 0], [3.9, 1], [4.4, 0], [4.9, 1], [5.4, 0], [5.9, 1], [6.6, 1], [7.3, 1], [8.2, 1], [9.2, 1]], f = x => 1 / (1 + Math.exp(-w * (x - c)));
  const draw = () => {
    const L = mean(D.map(([x, y]) => -Math.log(Math.max(1e-6, y ? f(x) : 1 - f(x))))), ok = D.filter(([x, y]) => (f(x) > .5) === !!y).length;
    s.innerHTML = `<rect x="${p.X(clamp(c, 0, 10))}" y="14" width="${p.X(10) - p.X(clamp(c, 0, 10))}" height="176" fill="var(--c1s)"/>` + p.base + `<path d="M${p.X(0)} ${p.Y(.5)}H320" stroke="var(--ink2)" stroke-dasharray="6 4" stroke-width="1.500"/><path d="${p.path(f)}" fill="none" stroke="var(--c1)" stroke-width="3.500"/>` + D.map(([x, y]) => (y ? sq(p.X(x), p.Y(1), 'var(--c1)', 6) : dot(p.X(x), p.Y(0), 'var(--c2)', 6.5))).join('') + txt(180, 217, 'hours of study');
    k.out(`Right for <b>${ok} of ${D.length}</b> students, loss <b>${fx(L, 2)}</b>. Blue area: the model says “pass”.<br>${L < .4 ? 'Very good. The curve is steep where the students are mixed.' : w > 3 ? 'Very steep means very sure. For the mixed students in the middle that is too sure.' : 'Move the middle to where failing turns into passing.'}`);
  };
  const a = k.slider('Middle (where it is 50%)', 0, 10, .1, c, v => { c = v; draw(); }, v => fx(v, 1) + ' h'), b = k.slider('Steepness (weight)', .1, 5, .1, w, v => { w = v; draw(); }, v => fx(v, 1));
  k.buttons([['Let the machine learn', () => { let n = 0; k.loop(() => { for (let i = 0; i < 6; i++) { let gw = 0, gc = 0; D.forEach(([x, y]) => { const e = f(x) - y; gw += e * (x - c); gc -= e * w; }); w = clamp(w - .02 * gw, .1, 5); c = clamp(c - .12 * gc, 0, 10); } a.v = c; b.v = w; draw(); return ++n < 160; }); }, 'pri']]); draw();
}

/* ---- polynomials: least squares with an optional penalty, in a basis that stays stable ---- */
const basis = (x, d) => { const u = x / 5 - 1, T = [1, u]; for (let i = 2; i <= d; i++) T.push(2 * u * T[i - 1] - T[i - 2]); return T.slice(0, d + 1); };
function fit(D, d, lam) {
  const n = d + 1, A = range(n).map(() => new Array(n + 1).fill(0));
  D.forEach(([x, y]) => { const t = basis(x, d); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += t[i] * t[j]; A[i][n] += t[i] * y; } });
  for (let i = 0; i < n; i++) A[i][i] += (i ? lam * (1 + i * i * .12) : 0) + 1e-9;
  for (let i = 0; i < n; i++) { let q = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[q][i])) q = r; [A[i], A[q]] = [A[q], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } }
  return A.map((r, i) => r[n] / r[i]);
}
const wave = x => 5 + 2.6 * Math.sin(x * .75 - .6) + .18 * x, pts = (seed, n, from = .35, to = 9.65) => { const r = rnd(seed); return range(n).map(i => { const x = from + (to - from) * (i + r() * .7) / (n - .3); return [x, wave(x) + gauss(r) * .72]; }); };
const TR = pts(21, 11), TE = pts(5, 9, .8, 9.3), rmse = (D, f) => Math.sqrt(mean(D.map(([x, y]) => (f(x) - y) ** 2)));

export function overfit(host, { shrink = false } = {}) {
  const k = kit(host, shrink ? 'Pull the curve back' : 'From too simple to too clever', shrink ? 'A very bendy model. The penalty makes big weights expensive.' : 'Blue dots: for learning. Orange squares: new data, the model never sees them.'), s = k.svg(330, 230), p = plane({ h: 230, x: [0, 10], y: [0, 10], l: 10, r: 10, t: 10, b: 14 }); let d = shrink ? 10 : 1, lam = 0;
  const bars = shrink ? k.add('<svg class="stage" viewBox="0 0 330 62" style="margin-top:8px" role="img" aria-label="Size of the weights"></svg>') : null;
  const draw = () => {
    const c = fit(TR, d, lam), f = x => sum(basis(x, d).map((t, i) => t * c[i])), a = rmse(TR, f), b = rmse(TE, f);
    s.innerHTML = `<g clip-path="inset(0)">${p.base}<path d="${p.path(f, 200, .1, 9.9)}" fill="none" stroke="var(--ink)" stroke-width="3"/>${TR.map(q => dot(p.X(q[0]), p.Y(q[1]), 'var(--c1)', 6.5)).join('') + TE.map(q => sq(p.X(q[0]), p.Y(q[1]), 'var(--c2)', 5.5)).join('')}</g>`;
    if (bars) bars.innerHTML = txt(6, 13, 'size of the weights', 'start') + `<path d="M6 58H324" stroke="var(--axis)"/>` + c.slice(1).map((v, i) => { const h = Math.min(42, Math.abs(v) * 8); return `<rect x="${10 + i * 32}" y="${58 - h}" width="24" height="${h}" rx="3" fill="var(--c3)"/>`; }).join('');
    const say = shrink ? (!lam ? 'No penalty: wild curve, big weights.' : lam < 2 ? 'Smaller weights, calmer curve, better on new data.' : 'Too much: the model is afraid to say anything.') : d < 3 ? 'Too simple. It misses the pattern. This is <b>underfitting</b>.' : d < 7 ? 'It follows the pattern and ignores the noise. Good.' : d < 10 ? 'Better on the blue dots, but not on the new data. It starts to learn the noise.' : 'It touches every blue dot and goes crazy in between. On new data it is bad. This is <b>overfitting</b>.';
    k.nums({ 'error on learned data': fx(a, 2), 'error on new data': b > 99 ? '99+' : fx(b, 2) }); k.out(say);
  };
  if (shrink) k.slider('Penalty (λ)', 0, 60, 1, 0, v => { lam = v ? 10 ** (-3.500 + v * .085) : 0; draw(); }, v => (v ? fx(10 ** (-3.500 + v * .085), v < 12 ? 4 : v < 30 ? 3 : v < 42 ? 2 : 1) : '0')); else k.slider('How bendy the model may be', 1, 10, 1, 1, v => { d = v; draw(); });
  draw();
}

export function bullseye(host) {
  const k = kit(host, 'Four archers', 'Every arrow is one model, trained on a different sample of the data. The middle is the truth.'), s = k.svg(330, 230); let b = 1, v = 0, D = [];
  const shoot = () => { D = range(12).map(() => [165 + b * 44 + gauss() * (v ? 27 : 7), 112 - b * 34 + gauss() * (v ? 27 : 7)]); draw(); };
  const draw = () => {
    s.innerHTML = [100, 76, 52, 28].map((r, i) => `<circle cx="165" cy="115" r="${r}" fill="color-mix(in srgb,var(--c1) ${12 + i * 14}%,var(--ground))" stroke="var(--ground)" stroke-width="2"/>`).join('') + '<circle cx="165" cy="115" r="7" fill="var(--ground)"/>' + D.map(q => dot(q[0], q[1], 'var(--c2)', 6)).join('');
    k.out([['<b>Low bias, low variance.</b> What we want: right on average, and stable.', '<b>Low bias, high variance.</b> Right on average, but every sample gives another answer. Typical for a very deep tree. More data or averaging helps.'], ['<b>High bias, low variance.</b> Always the same mistake. The model is too simple. More data will not help, a better model will.', '<b>High bias, high variance.</b> Wrong and unstable. Check the data and start again.']][b][v]);
  };
  k.choose(['Aims well', 'Aims wrong (bias)'], 1, i => { b = 1 - (i === 0 ? 1 : 0); shoot(); }); k.choose(['Steady hand', 'Shaky hand (variance)'], 0, i => { v = i; shoot(); }); shoot();
}

/* ---- scores of a classifier: two overlapping hills ---- */
const Phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), q = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; };
export function confusion(host) {
  const k = kit(host, 'Where do you ring the alarm?', '1,000 scans, 100 of them ill (orange). The model gives each a score. Everything right of the line is called ill.'), s = k.svg(330, 180), p = plane({ h: 180, x: [0, 1], y: [0, 1.08], l: 10, r: 10, t: 16, b: 24, xs: [[0, '0'], [.5, 'score 0.5'], [1, '1']] }); let t = .5;
  const g = (x, m, d) => Math.exp(-((x - m) ** 2) / (2 * d * d)), H = [.32, .13], I = [.64, .14];
  const grid = k.add('<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:9px"></div>');
  const draw = () => {
    const tp = Math.round(100 * (1 - Phi((t - I[0]) / I[1]))), fp = Math.round(900 * (1 - Phi((t - H[0]) / H[1]))), fn = 100 - tp, tn = 900 - fp, P = tp + fp ? tp / (tp + fp) : 1, R = tp / 100, F = P + R ? 2 * P * R / (P + R) : 0;
    const area = (m, d, h, a, z, c, o) => `<path d="${p.path(x => h * g(x, m, d), 60, a, z)}L${p.X(z)} ${p.Y(0)}L${p.X(a)} ${p.Y(0)}z" fill="${c}" opacity="${o}"/>`;
    s.innerHTML = area(...H, 1, 0, 1, 'var(--c1)', .25) + area(...I, .62, 0, 1, 'var(--c2)', .25) + area(...H, 1, t, 1, 'var(--c1)', .5) + area(...I, .62, t, 1, 'var(--c2)', .65) + p.base + `<path d="M${p.X(t)} 12V${p.Y(0)}" stroke="var(--ink)" stroke-width="3"/>` + txt(p.X(H[0]), 12, 'healthy', 'middle', 'class="k"') + txt(p.X(I[0]) + 26, p.Y(.66), 'ill', 'middle', 'class="k"');
    grid.innerHTML = [['Ill, found', tp, 'var(--good-s)'], ['Ill, missed', fn, 'var(--bad-s)'], ['Healthy, false alarm', fp, 'var(--bad-s)'], ['Healthy, left alone', tn, 'var(--good-s)']].map(([n, v, c]) => `<div style="background:${c};border-radius:9px;padding:6px 10px;line-height:1.2;font-size:.88em"><b style="font:650 1.5em/1.1 var(--sign);display:block">${v}</b>${n}</div>`).join('');
    k.nums({ 'Precision: alarms that are right': pct(P), 'Recall: ill people found': pct(R), 'F1: both together': pct(F) });
  };
  k.slider('Alarm line (threshold)', .1, .95, .01, .5, v => { t = v; draw(); }, v => fx(v, 2)); draw();
}
export function roc(host) {
  const k = kit(host, 'The ROC curve', 'Every point of the curve is one alarm line. Better models push it into the top left corner.'), s = k.svg(330, 250), p = plane({ w: 330, h: 250, x: [0, 1], y: [0, 1], l: 52, r: 40, t: 16, b: 34, xs: [[0, '0%'], [.5, '50%'], [1, '100%']], ys: [[0, '0%'], [.5, '50%'], [1, '100%']] }); let q = 1.5, t = .5;
  const R = z => [1 - Phi(z), 1 - Phi(z - q)];
  const draw = () => {
    const c = range(121).map(i => R(6 - i * .1)), auc = Phi(q / Math.SQRT2), [x, y] = R(3 - t * 4.5);
    s.innerHTML = p.base + `<path d="M${c.map(a => `${p.X(a[0]).toFixed(1)} ${p.Y(a[1]).toFixed(1)}`).join('L')}L${p.X(1)} ${p.Y(0)}L${p.X(0)} ${p.Y(0)}z" fill="var(--c1)" opacity=".15"/><path d="M${p.X(0)} ${p.Y(0)}L${p.X(1)} ${p.Y(1)}" stroke="var(--ink2)" stroke-width="1.500" stroke-dasharray="6 4"/><path d="M${c.map(a => `${p.X(a[0]).toFixed(1)} ${p.Y(a[1]).toFixed(1)}`).join('L')}" fill="none" stroke="var(--c1)" stroke-width="3.500"/>` + dot(p.X(x), p.Y(y), 'var(--c2)', 9) + txt(171, 247, 'false alarms') + txt(52, 11, 'ill people found', 'start') + txt(p.X(.66), p.Y(.56) + 12, 'guessing', 'start');
    k.out(`AUC (area under the curve): <b>${fx(auc, 2)}</b>. ${auc < .55 ? 'As good as flipping a coin.' : auc < .75 ? 'Weak, but better than luck.' : auc < .9 ? 'Useful.' : 'Very good. Check if the data leaks the answer.'}<br>At the orange point: finds <b>${pct(y)}</b> of the ill, with false alarms for <b>${pct(x)}</b> of the healthy.`);
  };
  k.slider('How good is the model?', 0, 3.5, .1, 1.5, v => { q = v; draw(); }, () => ''); k.slider('Alarm line: strict to generous', 0, 1, .02, .5, v => { t = v; draw(); }, () => ''); draw();
}

export function errors(host) {
  const k = kit(host, 'One crazy mistake', 'Five delivery times were predicted. Four are off by about 2 minutes. Make the last one worse.'), E = [2, -1, 3, -2]; let last = 2; const s = k.svg(330, 150);
  const draw = () => {
    const a = [...E, last], mae = mean(a.map(Math.abs)), r = Math.sqrt(mean(a.map(v => v * v)));
    s.innerHTML = '<path d="M150 6V144" stroke="var(--axis)"/>' + a.map((v, i) => { const y = 12 + i * 27, w = Math.abs(v) * 2.6; return `<rect x="${v < 0 ? 150 - w : 150}" y="${y}" width="${w}" height="18" rx="3" fill="${i === 4 ? 'var(--c2)' : 'var(--c1)'}"/>` + txt(8, y + 14, 'order ' + (i + 1), 'start') + txt(v < 0 ? 144 - w : 156 + w, y + 14, fx(Math.abs(v), 0) + ' min', v < 0 ? 'end' : 'start', 'class="k"'); }).join('');
    k.nums({ 'MAE: average miss': fx(mae, 1), 'RMSE: punishes big misses': fx(r, 1) }); k.out(last > 6 ? 'RMSE jumps, MAE stays calm. If one very late order loses a customer, use RMSE. If it is only a rare accident, MAE is fairer.' : 'Both are about the same as long as no error is extreme.');
  };
  k.slider('Error of the last order', 0, 50, 1, 2, v => { last = v; draw(); }, v => v + ' min'); draw();
}

export function kfold(host) {
  const k = kit(host, 'Everybody gets tested', 'Five parts. Each part is the test once, the other four are for learning.'), s = k.svg(330, 196), SC = [.81, .76, .84, .79, .8]; let n = 0;
  const draw = () => {
    s.innerHTML = range(5).map(r => range(5).map(c => { const t = r === c, on = r < n; return `<rect x="${62 + c * 41}" y="${22 + r * 33}" width="37" height="25" rx="5" fill="${!on ? 'var(--rule)' : t ? 'var(--c2)' : 'var(--c1)'}" opacity="${on ? 1 : .6}"/>${on && t ? `<text x="${80.5 + c * 41}" y="${39 + r * 33}" text-anchor="middle" style="fill:#14171c;font-weight:700">test</text>` : ''}`; }).join('') + txt(8, 39 + r * 33, 'round ' + (r + 1), 'start') + (r < n ? txt(322, 39 + r * 33, pct(SC[r]), 'end', 'class="k" style="font-size:14px"') : '')).join('') + txt(322, 13, 'score', 'end');
    const m = mean(SC.slice(0, n)); k.out(n ? `Average so far: <b>${pct(m, 1)}</b>${n > 1 ? `, between ${pct(Math.min(...SC.slice(0, n)))} and ${pct(Math.max(...SC.slice(0, n)))}` : ''}. ${n === 5 ? 'One lucky or unlucky split cannot fool you any more.' : ''}` : 'Tap the button to train the first model.');
  };
  k.buttons([['Next round', () => { n = n >= 5 ? 0 : n + 1; draw(); }, 'pri']]); draw();
}
export { el };
