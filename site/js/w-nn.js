// Things to play with on the Neural networks line. Everything here is really calculated, nothing is faked.
import { kit, el, clamp, fx, pct, range, sum, mean, plane, rnd, gauss, dot, sq, txt, arrow, softmax, ink, mix } from './kit.js';

const A = 'var(--c1)', B = 'var(--c2)', C = 'var(--c3)';
const sig = z => 1 / (1 + Math.exp(-z));

export function neuron(host) {
  const k = kit(host, 'Shall we go to the party?', 'Three questions go in, one answer comes out. Tap the questions, then change how much each one counts.'), s = k.svg(330, 190), Q = ['Friends come', 'Good food', 'I am tired'], x = [1, 1, 0], w = [3, 2, -4]; let b = -2;
  const on = k.buttons(Q.map((q, i) => [q, () => { x[i] = 1 - x[i]; draw(); }]));
  const draw = () => {
    const z = sum(x.map((v, i) => v * w[i])) + b, p = sig(z); on.forEach((e, i) => { e.classList.toggle('on', !!x[i]); e.setAttribute('aria-pressed', !!x[i]); });
    s.innerHTML = Q.map((q, i) => { const y = 32 + i * 63; return `<path d="M62 ${y}L176 95" stroke="${w[i] < 0 ? B : A}" stroke-width="${1.5 + Math.abs(w[i]) * 2.2}" opacity="${x[i] ? 1 : .22}" stroke-linecap="round"/><circle cx="40" cy="${y}" r="22" fill="${x[i] ? 'var(--ink)' : 'var(--ground)'}" stroke="var(--ink)" stroke-width="2.500"/><text x="40" y="${y + 6}" text-anchor="middle" style="font-size:17px;font-weight:700;fill:${x[i] ? 'var(--ground)' : 'var(--ink)'}">${x[i]}</text>` + txt(104, y + (i === 0 ? -1 : i === 1 ? -9 : 15), '× ' + fx(w[i], 0), 'middle', 'class="k"'); }).join('')
      + `<path d="M222 95H262" stroke="var(--ink)" stroke-width="4"/><circle cx="196" cy="95" r="34" fill="var(--line)"/><text x="196" y="102" text-anchor="middle" style="font-size:20px;font-weight:700;fill:var(--on)">${fx(z, 0)}</text><circle cx="291" cy="95" r="31" fill="${p > .5 ? 'var(--good)' : 'var(--panel)'}" stroke="var(--ink)" stroke-width="2.500"/><text x="291" y="101" text-anchor="middle" style="font-size:16px;font-weight:700;fill:${p > .5 ? 'var(--ground)' : 'var(--ink)'}">${pct(p)}</text>` + txt(196, 150, 'sum + bias') + txt(291, 150, p > .5 ? 'go!' : 'stay home', 'middle', 'class="k"');
    k.out(`${x.map((v, i) => `${v}×${fx(w[i], 0)}`).join(' + ').replace(/\+ (\d)×−/g, '− $1×')} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = <b>${fx(z, 0)}</b>. The activation turns it into <b>${pct(p)}</b>.`);
  };
  Q.forEach((q, i) => k.slider('Weight: ' + q, -5, 5, 1, w[i], v => { w[i] = v; draw(); })); k.slider('Bias (how lazy are you?)', -6, 3, 1, b, v => { b = v; draw(); }); draw();
}

export function activation(host) {
  const k = kit(host, 'The bend in the neuron', 'Move z. See what comes out, and how steep the curve is there. Learning needs that slope.'), s = k.svg(330, 200), F = [['ReLU', z => Math.max(0, z), z => (z > 0 ? 1 : 0), 'Zero for negative numbers, unchanged for positive ones. Fast, and the slope is a full 1. The usual choice in hidden layers.'], ['Sigmoid', sig, z => sig(z) * (1 - sig(z)), 'Between 0 and 1. At the ends the slope is almost zero, so learning stops there. Good for a final yes or no.'], ['Tanh', Math.tanh, z => 1 - Math.tanh(z) ** 2, 'Like sigmoid, but from −1 to 1 and centred at zero.'], ['GELU', z => z * phi(z), z => phi(z) + z * Math.exp(-z * z / 2) / 2.5066, 'A soft ReLU. Used in many transformers.'], ['None', z => z, () => 1, 'A straight line. Then a hundred layers can do no more than one.']]; let n = 0, z = 1.2;
  const phi = v => { const t = 1 / (1 + .3275911 * Math.abs(v) / Math.SQRT2), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-v * v / 2); return .5 * (1 + Math.sign(v) * e); };
  const draw = () => { const [, f, d, t] = F[n], p = plane({ h: 200, x: [-4, 4], y: n === 1 ? [-.25, 1.25] : n === 2 ? [-1.4, 1.4] : [-1.4, 4], l: 26, r: 8, t: 10, b: 22, xs: [-4, -2, 0, 2, 4], ys: n === 1 ? [0, .5, 1] : n === 2 ? [-1, 0, 1] : [0, 2, 4] }), y = f(z), m = d(z), u = .9; s.innerHTML = p.base + `<path d="${p.path(f, 160)}" fill="none" stroke="${A}" stroke-width="4"/><path d="M${p.X(z - u)} ${p.Y(y - u * m)}L${p.X(z + u)} ${p.Y(y + u * m)}" stroke="${B}" stroke-width="4" stroke-linecap="round"/>` + dot(p.X(z), p.Y(y), 'var(--ink)', 7); k.out(`In: <b>${fx(z, 1)}</b>. Out: <b>${fx(y, 2)}</b>. Slope: <b>${fx(m, 2)}</b>.<br>${t}`); };
  k.slider('z', -4, 4, .1, z, v => { z = v; draw(); }); k.choose(F.map(f => f[0]), 0, i => { n = i; draw(); }); draw();
}

export function bends(host) {
  const k = kit(host, 'One neuron, one bend', 'Each ReLU neuron adds one bend. With enough of them, a few straight pieces can follow any curve.'), s = k.svg(330, 200), T = x => 5 + 2.6 * Math.sin(x * .95) + 1.1 * Math.sin(x * 2.3 + 1), p = plane({ h: 200, x: [0, 10], y: [0, 10], l: 6, r: 6, t: 6, b: 10, grid: false }), X = range(121).map(i => i / 12); let n = 2;
  const fit = n => { const K = range(n).map(i => i * 10 / n), F = X.map(x => [1, ...K.map(t => Math.max(0, x - t))]), m = n + 1, M = range(m).map(i => [...range(m).map(j => sum(F.map(f => f[i] * f[j])) + (i === j ? 1e-6 : 0)), sum(F.map((f, q) => f[i] * T(X[q])))]); for (let c = 0; c < m; c++) { let b = c; for (let r = c + 1; r < m; r++) if (Math.abs(M[r][c]) > Math.abs(M[b][c])) b = r; [M[c], M[b]] = [M[b], M[c]]; for (let r = 0; r < m; r++) if (r !== c) { const q = M[r][c] / M[c][c]; for (let j = c; j <= m; j++) M[r][j] -= q * M[c][j]; } } const w = M.map((r, i) => r[m] / r[i]); return [K, x => w[0] + sum(K.map((t, i) => w[i + 1] * Math.max(0, x - t)))]; };
  const draw = () => { const [K, f] = fit(n), e = Math.sqrt(mean(X.map(x => (f(x) - T(x)) ** 2))); s.innerHTML = `<path d="${p.path(T, 120)}" fill="none" stroke="var(--axis)" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="${p.path(f, 200)}" fill="none" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>` + K.slice(1).map(t => dot(p.X(t), p.Y(f(t)), B, 5.5)).join(''); k.out(`<b>${n}</b> neuron${n > 1 ? 's' : ''}, average miss <b>${fx(e, 2)}</b>. ${e > 1 ? 'Too few bends for this wave.' : e > .3 ? 'It starts to follow.' : 'Very close.'} Every orange dot is one neuron switching on. The first one switches on at the left edge.`); };
  k.slider('Neurons in the hidden layer', 1, 14, 1, n, v => { n = v; draw(); }); draw();
}

export function forward(host) {
  const k = kit(host, 'Send numbers through', 'Tap “Next” and follow the numbers from left to right.'), s = k.svg(330, 200), x = [1, 2], W = [[2, -1], [1, 1]], b = [1, -1], v = [3, -1], c = 1; let t = 0;
  const P = [[36, 50], [36, 150], [165, 50], [165, 150], [294, 100]], node = (i, on, a, col) => `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="25" fill="${on ? col : 'var(--panel)'}" stroke="var(--ink)" stroke-width="2.500"/><text x="${P[i][0]}" y="${P[i][1] + 7}" text-anchor="middle" style="font-size:19px;font-weight:700;fill:${on ? (col === 'var(--ink)' ? 'var(--ground)' : 'var(--on)') : 'var(--ink2)'}">${on ? a : '?'}</text>`;
  const N = a => fx(a, 0), neg = a => (a < 0 ? `(${N(a)})` : N(a));
  const draw = () => {
    const z = W.map((r, i) => r[0] * x[0] + r[1] * x[1] + b[i]), h = z.map(q => Math.max(0, q)), y = v[0] * h[0] + v[1] * h[1] + c;
    const E = [[0, 2, W[0][0], 1], [1, 2, W[0][1], 1], [0, 3, W[1][0], 2], [1, 3, W[1][1], 2], [2, 4, v[0], 3], [3, 4, v[1], 3]];
    s.innerHTML = E.map(([f, g, w, st]) => { const [x1, y1] = P[f], [x2, y2] = P[g], u = f === 0 && g === 3 || f === 1 && g === 2 ? .27 : .5; return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${t === st ? (w < 0 ? B : A) : 'var(--axis)'}" stroke-width="${t === st ? 4 : 2}"/><rect x="${x1 + (x2 - x1) * u - 14}" y="${y1 + (y2 - y1) * u - 11}" width="28" height="20" rx="5" fill="var(--ground)"/>` + txt(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + 4, '×' + N(w), 'middle', 'class="k"'); }).join('') + node(0, 1, N(x[0]), 'var(--ink)') + node(1, 1, N(x[1]), 'var(--ink)') + node(2, t > 0, N(h[0]), 'var(--line)') + node(3, t > 1, N(h[1]), 'var(--line)') + node(4, t > 2, N(y), 'var(--line)') + txt(36, 194, 'input') + txt(165, 194, 'hidden (ReLU)') + txt(294, 194, 'output');
    const line = i => `${N(W[i][0])}×${neg(x[0])} + ${neg(W[i][1])}×${neg(x[1])} ${b[i] < 0 ? '−' : '+'} ${Math.abs(b[i])} = ${N(z[i])}${z[i] < 0 ? ', and ReLU makes it <b>0</b>' : ', so <b>' + N(h[i]) + '</b>'}`;
    k.out(['Two numbers go in. Nothing is calculated yet.', 'Upper neuron: ' + line(0), 'Lower neuron: ' + line(1), `Output: 3×${N(h[0])} + (−1)×${N(h[1])} + 1 = <b>${N(y)}</b>. Done: that was a forward pass.`][t]);
  };
  k.buttons([['Next', () => { t = (t + 1) % 4; draw(); }, 'pri']]); k.slider('Input 1', -3, 3, 1, 1, q => { x[0] = q; draw(); }); k.slider('Input 2', -3, 3, 1, 2, q => { x[1] = q; draw(); }); draw();
}

export function scores(host) {
  const k = kit(host, 'From scores to chances', 'The network gives each animal a raw score. Softmax turns the scores into chances that add up to 100%.'), N = ['Cat', 'Dog', 'Bird'], z = [2, 1, -1], box = k.add('<div class="bars"></div>'); let y = 0;
  const draw = () => { const p = softmax(z), l = -Math.log(p[y]); box.innerHTML = N.map((n, i) => `<div><span>${n}${i === y ? ' ✓' : ''}</span><i><u style="width:${p[i] * 100}%;background:${i === y ? 'var(--good)' : A}"></u></i><b>${pct(p[i])}</b></div>`).join(''); k.out(`The photo shows a <b>${N[y].toLowerCase()}</b>. Loss = −ln(${fx(p[y], 2)}) = <b>${fx(l, 2)}</b>. ${l < .2 ? 'Sure and right: almost no loss.' : l > 2.5 ? 'Sure and wrong: a big punishment.' : 'It could be more certain.'}`); };
  N.forEach((n, i) => k.slider('Score: ' + n, -4, 6, .1, z[i], v => { z[i] = v; draw(); })); k.add('<p class="wh" style="margin:14px 0 0">What is really on the photo?</p>'); k.choose(N, 0, i => { y = i; draw(); }); draw();
}

export function backprop(host) {
  const k = kit(host, 'Who is to blame?', 'The guess is w × 2 + b, the truth is 5. First forwards, then the blame walks backwards.'), s = k.svg(330, 204); let w = 3, b = 1, t = 0, n = 0; const X = 2, Y = 5, lr = .05;
  const bx = [52, 128, 204, 280], T = ['× 2', '+ b', '− 5', 'x²'];
  const draw = () => {
    const z = w * X, a = z + b, e = a - Y, L = e * e, g = [2 * e * X, 2 * e, 2 * e], F = [z, a, e, L], f = v => fx(v, Number.isInteger(+v.toFixed(3)) ? 0 : 2);
    const back = [[3, 'from 1'], [2, f(2 * e)], [1, f(2 * e)], [0, f(2 * e)]];
    s.innerHTML = bx.map((x, i) => `<rect x="${x - 22}" y="66" width="44" height="38" rx="9" fill="${t > i ? 'var(--line)' : 'var(--panel)'}" stroke="var(--ink)" stroke-width="2.500"/><text x="${x}" y="91" text-anchor="middle" style="font-size:16px;font-weight:700;fill:${t > i ? 'var(--on)' : 'var(--ink)'}">${T[i]}</text>` + (i < 3 ? `<path d="M${x + 23} 85H${bx[i + 1] - 24}" stroke="var(--ink)" stroke-width="3"/>` : '') + (t > i ? `<text x="${x + (i < 3 ? 38 : 0)}" y="${i < 3 ? 60 : 52}" text-anchor="middle" style="font-size:16px;font-weight:700;fill:var(--ink)">${i === 3 ? 'loss ' : ''}${f(F[i])}</text>` : '')).join('')
      + [[bx[0], 'w', w, 7, g[0]], [bx[1], 'b', b, 6, g[1]]].map(([x, nme, v, st, gr]) => `<path d="M${x} 138V106" stroke="var(--ink)" stroke-width="3"/><circle cx="${x}" cy="154" r="19" fill="var(--ground)" stroke="var(--ink)" stroke-width="2.500"/><text x="${x}" y="159" text-anchor="middle" style="font-size:14px;font-weight:700;fill:var(--ink)">${f(v)}</text>` + txt(x - 28, 159, nme, 'middle', 'class="k"') + (t >= st ? `<text x="${x}" y="194" text-anchor="middle" style="font-size:15px;font-weight:700;fill:var(--ink)">blame ${f(gr)}</text>` : '')).join('')
      + (t >= 5 ? [2, 1].map(i => t >= 7 - i || i === 2 ? `<g><path d="M${bx[i + 1] - 26} 112H${bx[i] + 28}" stroke="${B}" stroke-width="4"/><path d="M${bx[i] + 22} 112l9 -6v12z" fill="${B}"/><text x="${(bx[i] + bx[i + 1]) / 2}" y="132" text-anchor="middle" style="font-size:15px;font-weight:700;fill:var(--ink)">${f(2 * e)}</text></g>` : '').join('') : '');
    k.out([`w = ${f(w)}, b = ${f(b)}, input 2. Start forwards.`, `${f(w)} × 2 = <b>${f(z)}</b>`, `${f(z)} + ${f(b)} = <b>${f(a)}</b>. That is the guess.`, `${f(a)} − 5 = <b>${f(e)}</b>. That is the error.`, `${f(e)}² = <b>${f(L)}</b>. That is the loss. Now backwards.`, `If the error grows a little, the loss grows <b>2 × ${f(e)} = ${f(2 * e)}</b> times as much. Subtracting 5 passes that on unchanged.`, `b is only added. So its blame is the same: <b>${f(g[1])}</b>`, `w was multiplied by 2. So its blame is ${f(2 * e)} × 2 = <b>${f(g[0])}</b>. This is the chain rule.`, ''][t] || `Update: w = ${f(w)} and b = ${f(b)}.`);
    bt[0].textContent = t < 4 ? 'Forward' : t < 7 ? 'Backward' : 'Update w and b';
  };
  const step = () => { if (t < 7) t++; else { const e = w * X + b - Y; w -= lr * 2 * e * X; b -= lr * 2 * e; n++; t = 4; draw(); k.out(`w and b moved a little against their blame (learning rate 0.05). New loss: <b>${fx((w * X + b - Y) ** 2, 4).replace(/0+$/, '').replace(/\.$/, '')}</b>. Before: ${fx(e * e, 4).replace(/0+$/, '').replace(/\.$/, '')}. Backwards again.`); return; } draw(); };
  const bt = k.buttons([['Forward', step, 'pri'], ['Start again', () => { w = 3; b = 1; t = n = 0; draw(); }]]); draw();
}

/* ---- a small real network, trained in the page ---- */
export class Net {
  constructor(size, act = 'tanh', r = Math.random) { this.size = size; this.act = act; this.t = 0; this.L = size.slice(1).map((n, l) => { const m = size[l], q = Math.sqrt((act === 'relu' ? 2 : 1) / m); return { w: range(n).map(() => range(m).map(() => gauss(r) * q)), b: range(n).map(() => 0), mw: range(n).map(() => new Float64Array(m)), vw: range(n).map(() => new Float64Array(m)), mb: new Float64Array(n), vb: new Float64Array(n) }; }); }
  f(z) { return this.act === 'relu' ? (z > 0 ? z : 0) : this.act === 'none' ? z : Math.tanh(z); }
  d(a) { return this.act === 'relu' ? (a > 0 ? 1 : 0) : this.act === 'none' ? 1 : 1 - a * a; }
  run(x) { const O = [x]; this.L.forEach((q, l) => { const p = O[l], last = l === this.L.length - 1; O.push(q.w.map((r, j) => { let z = q.b[j]; for (let i = 0; i < r.length; i++) z += r[i] * p[i]; return last ? sig(z) : this.f(z); })); }); return O; }
  p(x) { const O = this.run(x); return O[O.length - 1][0]; }
  train(P, lr) {
    const G = this.L.map(q => ({ w: q.w.map(r => new Float64Array(r.length)), b: new Float64Array(q.b.length) })); let loss = 0; this.t++;
    for (const [x, y] of P) { const O = this.run(x), p = O[O.length - 1][0]; loss -= y ? Math.log(p + 1e-9) : Math.log(1 - p + 1e-9); let D = [p - y]; for (let l = this.L.length - 1; l >= 0; l--) { const q = this.L[l], I = O[l], N = new Array(I.length).fill(0); for (let j = 0; j < D.length; j++) { G[l].b[j] += D[j]; for (let i = 0; i < I.length; i++) { G[l].w[j][i] += D[j] * I[i]; N[i] += D[j] * q.w[j][i]; } } D = l ? N.map((v, i) => v * this.d(I[i])) : N; } }
    const n = P.length, c1 = 1 - .9 ** this.t, c2 = 1 - .999 ** this.t, up = (w, m, v, i, g) => { m[i] = .9 * m[i] + .1 * g; v[i] = .999 * v[i] + .001 * g * g; w[i] -= lr * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8); };
    this.L.forEach((q, l) => { for (let j = 0; j < q.b.length; j++) { up(q.b, q.mb, q.vb, j, G[l].b[j] / n); for (let i = 0; i < q.w[j].length; i++) up(q.w[j], q.mw[j], q.vw[j], i, G[l].w[j][i] / n); } }); return loss / n;
  }
}
const SETS = {
  Ring: r => { const i = r() < .5, a = r() * 6.283, d = i ? r() * .36 : .62 + r() * .3; return [[Math.cos(a) * d, Math.sin(a) * d], +i]; },
  Corners: r => { const x = (r() * .82 + .09) * (r() < .5 ? 1 : -1), y = (r() * .82 + .09) * (r() < .5 ? 1 : -1); return [[x, y], +(x * y > 0)]; },
  Moons: r => { const i = r() < .5, a = r() * Math.PI; return [i ? [-.25 + Math.cos(a) * .58 + gauss(r) * .05, -.18 + Math.sin(a) * .62 + gauss(r) * .05] : [.25 - Math.cos(a) * .58 + gauss(r) * .05, .18 - Math.sin(a) * .62 + gauss(r) * .05], +i]; },
  Spiral: r => { const i = r() < .5, t = r() * .92 + .08, a = t * 6.6 + (i ? Math.PI : 0); return [[Math.cos(a) * t * .92 + gauss(r) * .015, Math.sin(a) * t * .92 + gauss(r) * .015], +i]; },
};
export function playground(host) {
  const k = kit(host, 'Train your own network', 'A real network learns to separate blue from orange, right here on your phone. Pick a puzzle and press Start.'), [g, c] = k.canvas(330, 250); c.style.touchAction = 'pan-y';
  let set = 'Ring', layers = 1, width = 3, act = 'tanh', net, P, run = null, loss = 0, ep = 0; const gx = 44, gy = 33;
  const reset = () => { run?.stop(); run = null; net = new Net([2, ...range(layers).map(() => width), 1], act); ep = 0; loss = 0; draw(); if (bt) bt[0].textContent = 'Start'; };
  const data = () => { const r = rnd(set.length * 7 + 1); P = range(set === 'Spiral' ? 150 : 110).map(() => SETS[set](r)); };
  const draw = () => {
    const I = ink(host); for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const p = net.p([(i + .5) / gx * 2.64 - 1.32, 1 - (j + .5) / gy * 2]); g.fillStyle = mix(I.c1s, I.c2s, clamp((p - .5) * 1.6 + .5, 0, 1)); g.fillRect(i * 330 / gx, j * 250 / gy, 330 / gx + .6, 250 / gy + .6); }
    P.forEach(([[x, y], t]) => { const X = (x + 1.32) / 2.64 * 330, Y = (1 - y) / 2 * 250; g.fillStyle = t ? I.c2 : I.c1; g.strokeStyle = I.ground; g.lineWidth = 1.5; g.beginPath(); if (t) g.rect(X - 4, Y - 4, 8, 8); else g.arc(X, Y, 4.5, 0, 7); g.fill(); g.stroke(); });
    const ok = mean(P.map(([x, y]) => +((net.p(x) > .5 ? 1 : 0) === y))), w = sum(net.L.map(q => q.b.length * (q.w[0].length + 1)));
    k.out(ep ? `Round <b>${ep}</b>, loss <b>${fx(loss, 2)}</b>, right <b>${pct(ok)}</b>, ${w} parameters.<br>${ok > .985 ? 'Solved!' : ep > 1500 && ok < .93 ? (act === 'none' ? 'Without a bend it can only draw a straight line.' : 'It is stuck. Give it more neurons or another layer, or a new start.') : 'Learning …'}` : `${w} parameters, not trained yet. ${ok > .4 && ok < .6 ? 'It is guessing.' : 'It knows nothing yet.'}`);
    return ok;
  };
  let bt = null; bt = k.buttons([['Start', b => { if (run?.live) { run.stop(); run = null; b.textContent = 'Go on'; return; } b.textContent = 'Pause'; let still = 0; run = k.loop(() => { for (let i = 0; i < 6; i++) { loss = net.train(P, .035); ep++; } const ok = draw(); still = ok > .995 ? still + 1 : 0; if (still > 40 || ep > 6000) { b.textContent = 'Go on'; run = null; return false; } return true; }); }, 'pri'], ['New random start', () => reset()]]);
  k.choose(Object.keys(SETS), 0, i => { set = Object.keys(SETS)[i]; data(); reset(); });
  k.slider('Hidden layers', 0, 3, 1, layers, v => { layers = v; reset(); }); k.slider('Neurons per layer', 1, 8, 1, width, v => { width = v; reset(); });
  k.choose(['Tanh', 'ReLU', 'No activation'], 0, i => { act = ['tanh', 'relu', 'none'][i]; reset(); }); data(); reset(); k.theme(draw);
}

export function race(host) {
  const k = kit(host, 'Race to the valley', 'The valley is long and narrow. Who gets to the middle first?'), s = k.svg(330, 200), X = x => 165 + x * 17, Y = y => 100 - y * 30, grd = ([x, y]) => [.04 * x, 2.4 * y], f = ([x, y]) => .02 * x * x + 1.2 * y * y;
  const R = { 'Plain SGD': [B, () => { let q = [-8.6, 2.7]; return () => { const g = grd(q); q = [q[0] - .7 * g[0], q[1] - .7 * g[1]]; return q; }; }], Momentum: [C, () => { let q = [-8.6, 2.7], v = [0, 0]; return () => { const g = grd(q); v = [.86 * v[0] - .3 * g[0], .86 * v[1] - .3 * g[1]]; q = [q[0] + v[0], q[1] + v[1]]; return q; }; }], Adam: ['var(--ink)', () => { let q = [-8.6, 2.7], m = [0, 0], v = [0, 0], t = 0; return () => { t++; const g = grd(q); q = q.map((a, i) => { m[i] = .8 * m[i] + .2 * g[i]; v[i] = .95 * v[i] + .05 * g[i] * g[i]; return a - .62 * (m[i] / (1 - .8 ** t)) / (Math.sqrt(v[i] / (1 - .95 ** t)) + 1e-8); }); return q; }; }] }; let run = null, T, on = { 'Plain SGD': 1, Momentum: 1, Adam: 1 };
  const base = [9, 7, 5, 3.2, 1.6].map((r, i) => `<ellipse cx="165" cy="100" rx="${r * 17}" ry="${r * 7}" fill="${i ? 'none' : 'var(--panel)'}" stroke="var(--c1)" stroke-opacity="${.25 + i * .14}" stroke-width="1.500"/>`).join('') + '<circle cx="165" cy="100" r="5" fill="var(--c1)"/>';
  const draw = n => { s.innerHTML = base + Object.entries(R).filter(([a]) => on[a]).map(([a, [c]]) => { const q = T[a].slice(0, n + 1), e = q[q.length - 1]; return `<path d="M${q.map(z => `${X(z[0]).toFixed(1)} ${Y(z[1]).toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="2.500" stroke-linejoin="round"/>` + dot(X(e[0]), Y(e[1]), c, 6.5); }).join(''); };
  const go = () => { run?.stop(); T = {}; Object.entries(R).forEach(([a, [, m]]) => { const st = m(); T[a] = [[-8.6, 2.7]]; for (let i = 0; i < 90; i++) T[a].push(st()); }); let u = 0; const at = a => { let i = 90; while (i > 0 && f(T[a][i]) < .03) i--; return i + 1; }; run = k.loop(dt => { u += dt * 16; draw(Math.min(90, Math.floor(u))); if (u > 91) { k.out(Object.keys(R).map(a => `${a}: <b>${at(a) > 90 ? 'more than 90' : at(a)}</b> steps`).join('<br>') + '<br>Momentum rolls on like a ball. Adam gives every direction its own step size.'); return false; } return true; }); k.out('<span style="color:var(--c2)">■</span> Plain SGD &nbsp; <span style="color:var(--c3)">■</span> Momentum &nbsp; <span style="color:var(--ink)">■</span> Adam'); };
  k.buttons([['Start the race', go, 'pri']]); T = { 'Plain SGD': [[-8.6, 2.7]], Momentum: [[-8.6, 2.7]], Adam: [[-8.6, 2.7]] }; draw(0); k.out('<span style="color:var(--c2)">■</span> Plain SGD &nbsp; <span style="color:var(--c3)">■</span> Momentum &nbsp; <span style="color:var(--ink)">■</span> Adam');
}

export function vanish(host, o = {}) {
  const k = kit(host, o.skip ? 'Build a shortcut' : 'How much blame arrives?', o.skip ? 'The learning signal starts at the last layer and walks back to layer 1. Switch the shortcuts on and off.' : 'The learning signal starts at the last layer (right) and walks back to layer 1. Each bar is one layer. From one mark at the side to the next it is a factor of 10,000.'), s = k.svg(330, 190); let D = o.skip ? 24 : 12, act = o.skip ? 2 : 0, gain = 1, skip = 0;
  const F = [[sig, z => sig(z) * (1 - sig(z))], [Math.tanh, z => 1 - Math.tanh(z) ** 2], [z => Math.max(0, z), z => (z > 0 ? 1 : 0)]];
  const calc = () => { const r = rnd(5), n = 24, [f, d] = F[act], q = gain * Math.sqrt((act === 2 && !o.skip ? 2 : act === 2 ? 1.1 : 1) / n), c = skip ? 1 / Math.sqrt(D) * 1.6 : 1; let x = range(n).map(() => gauss(r)); const W = [], Z = []; for (let l = 0; l < D; l++) { const w = range(n).map(() => range(n).map(() => gauss(r) * q)), z = w.map(a => sum(a.map((v, i) => v * x[i]))); W.push(w); Z.push(z); x = z.map((v, i) => c * f(v) + (skip ? x[i] : 0)); } let g = range(n).map(() => gauss(r)); const G = []; for (let l = D - 1; l >= 0; l--) { const e = g.map((v, i) => v * d(Z[l][i]) * c); g = range(n).map(i => sum(W[l].map((a, j) => a[i] * e[j])) + (skip ? g[i] : 0)); G.unshift(Math.sqrt(mean(g.map(v => v * v)))); } const top = G[D - 1]; return G.map(v => v / top); };
  const draw = () => { const G = calc(), lo = -9, hi = 5, Y = v => 160 - (clamp(Math.log10(v + 1e-30), lo, hi) - lo) / (hi - lo) * 150, w = 296 / D, one = Y(1), v = G[0]; s.innerHTML = `<path d="M30 ${one}H328" stroke="var(--axis)" stroke-dasharray="4 4"/>` + txt(25, one + 4, '1', 'end') + txt(25, Y(1e-4) + 4, '10⁻⁴', 'end') + txt(25, Y(1e-8) + 4, '10⁻⁸', 'end') + txt(25, Y(1e4) + 4, '10⁴', 'end') + G.map((g, i) => { const y = Y(g); return `<rect x="${31 + i * w}" y="${y}" width="${Math.max(3, w - 2)}" height="${160 - y}" rx="2" fill="${g < 1e-3 || g > 1e3 ? B : A}"/>`; }).join('') + txt(31, 178, 'layer 1', 'start') + txt(327, 178, 'layer ' + D, 'end'); k.out(`Layer 1 gets <b>${v < .001 || v > 9999 ? v.toExponential(0).replace('e+', ' × 10^').replace('e-', ' × 10^−').replace(/\^(−?\d+)/, '<sup>$1</sup>') : fx(v, v < .1 ? 3 : 1)}</b> of the signal of layer ${D}. ${v < 1e-3 ? '<b>Vanished.</b> The first layers learn nothing.' : v > 1e3 ? '<b>Exploded.</b> The weights jump wildly.' : 'Healthy: all layers can learn.'}`); };
  if (o.skip) k.choose(['Without shortcuts', 'With shortcuts'], 0, i => { skip = i; draw(); }); else k.choose(['Sigmoid', 'Tanh', 'ReLU'], 0, i => { act = i; draw(); });
  k.slider('Number of layers', 2, o.skip ? 60 : 30, 1, D, v => { D = v; draw(); }); if (!o.skip) k.choose(['Start weights too small', 'Good start', 'Too big'], 1, i => { gain = [.5, 1, 2.2][i]; draw(); }); draw();
}

export function norm(host) {
  const k = kit(host, 'Who is averaged with whom?', 'Four examples (rows) with six numbers each. Normalising makes the marked numbers have average 0 and spread 1.'), s = k.svg(330, 176), r = rnd(9), M = [1, 4, .6, 2].map(q => range(6).map(j => Math.round((gauss(r) * 2 + j - 2) * q))); let mode = 0, n = 0, done = false;
  const grp = () => (mode ? M[n % 4] : M.map(q => q[n % 6])), nz = v => { const m = mean(v), d = Math.sqrt(mean(v.map(x => (x - m) ** 2))) || 1; return [m, d, v.map(x => (x - m) / d)]; };
  const draw = () => { const g = grp(), [m, d, z] = nz(g); s.innerHTML = M.map((q, i) => txt(8, 34 + i * 42, 'row ' + (i + 1), 'start') + q.map((v, j) => { const on = mode ? i === n % 4 : j === n % 6; return `<rect x="${52 + j * 46}" y="${9 + i * 42}" width="42" height="38" rx="7" fill="${on ? 'var(--line)' : 'var(--panel)'}"/><text x="${73 + j * 46}" y="${33 + i * 42}" text-anchor="middle" style="font-size:15px;font-weight:700;fill:${on ? 'var(--on)' : 'var(--ink2)'}">${on && done ? fx(z[mode ? j : i], 1) : fx(v, 0)}</text>`; }).join('')).join(''); k.out(done ? `Now this group has average 0 and spread 1.` : `This group: average <b>${fx(m, 1)}</b>, spread <b>${fx(d, 1)}</b>. ${mode ? '<b>Layer norm</b> works inside one row. The other examples do not matter, so it also works with a single one.' : '<b>Batch norm</b> works down one column. It needs the other rows of the batch.'}`); };
  k.choose(['Batch norm', 'Layer norm'], 0, i => { mode = i; done = false; draw(); }); k.buttons([['Normalise', () => { done = true; draw(); }, 'pri'], ['Next group', () => { n++; done = false; draw(); }]]); draw();
}

export function dropout(host) {
  const k = kit(host, 'Send some neurons home', 'In training, a random part of the neurons is switched off for each batch.'), s = k.svg(330, 200), L = [3, 6, 6, 2]; let p = .4, use = 0, off = {};
  const roll = () => { off = {}; [1, 2].forEach(l => range(L[l]).forEach(i => { if (Math.random() < p) off[l + '-' + i] = 1; })); };
  const at = (l, i) => [34 + l * 87, 100 + (i - (L[l] - 1) / 2) * (l === 1 || l === 2 ? 32 : 44)];
  const draw = () => { const dead = (l, i) => !use && off[l + '-' + i]; let h = ''; for (let l = 0; l < 3; l++) range(L[l]).forEach(i => range(L[l + 1]).forEach(j => { if (dead(l, i) || dead(l + 1, j)) return; const [a, b] = at(l, i), [c, d] = at(l + 1, j); h += `<path d="M${a} ${b}L${c} ${d}" stroke="var(--axis)" stroke-width="1.300"/>`; })); L.forEach((n, l) => range(n).forEach(i => { const [x, y] = at(l, i), q = dead(l, i); h += `<circle cx="${x}" cy="${y}" r="12" fill="${q ? 'var(--ground)' : 'var(--line)'}" stroke="${q ? 'var(--axis)' : 'var(--ground)'}" stroke-width="2" ${q ? 'stroke-dasharray="3 3"' : ''}/>` + (q ? `<path d="M${x - 5} ${y - 5}l10 10m0 -10l-10 10" stroke="var(--axis)" stroke-width="2"/>` : ''); })); s.innerHTML = h; const m = Object.keys(off).length; k.out(use ? '<b>In use:</b> everybody works. Dropout is only for training. Forgetting to switch it off is a classic bug.' : `<b>${m} of 12</b> are at home for this batch. The others must manage without them, so nobody becomes irreplaceable.`); };
  k.buttons([['Next batch', () => { use = 0; c.set(0); roll(); draw(); }, 'pri']]); const c = k.choose(['Training', 'In use'], 0, i => { use = i; draw(); }); k.slider('Share that stays home', 0, .8, .1, p, v => { p = v; roll(); draw(); }, v => pct(v)); roll(); draw();
}

export function schedule(host) {
  const k = kit(host, 'When to take small steps', 'Top: the learning rate over time. Bottom: the loss, averaged over 60 real little trainings with noisy steps.'), s = k.svg(330, 236), N = 240, S = [['Constant', () => 1, 'It gets close and then dances around the goal, because the steps stay big.'], ['Step', t => (t < .5 ? 1 : t < .8 ? .2 : .04), 'Simple: every now and then, divide the rate by five. The loss drops each time.'], ['Cosine', t => .5 + .5 * Math.cos(Math.PI * t), 'Falls smoothly from full speed to almost zero. Very popular.'], ['Warm-up + cosine', t => (t < .08 ? t / .08 : .5 + .5 * Math.cos(Math.PI * (t - .08) / .92)), 'First a few careful steps, then full speed, then slowly to a stop. The usual choice for transformers.']];
  const sim = f => { const r = rnd(77), W = range(60).map(() => 6 * (r() < .5 ? 1 : -1)), L = []; for (let i = 0; i < N; i++) { L.push(mean(W.map(w => w * w))); const a = .12 * f(i / N); W.forEach((w, j) => { W[j] = w - a * (w + gauss(r) * 3.2); }); } return L; };
  const draw = n => { const f = S[n][1], L = sim(f), X = i => 8 + i / N * 314, Y = v => 96 + (Math.log10(40) - Math.log10(clamp(v, .01, 40))) / (Math.log10(40) + 2) * 122, a = mean(L.slice(-8)); s.innerHTML = `<path d="M8 76H322" stroke="var(--axis)"/><path d="M${range(N + 1).map(i => `${X(i).toFixed(1)} ${(76 - f(Math.min(.9999, i / N)) * 58).toFixed(1)}`).join('L')}" fill="none" stroke="${B}" stroke-width="3.500"/><path d="M8 226H322" stroke="var(--axis)"/><path d="M${L.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${A}" stroke-width="3"/>` + txt(322, 14, 'learning rate', 'end', 'class="k"') + txt(322, 108, 'loss (lower is better)', 'end', 'class="k"'); k.out(`Loss at the end: <b>${fx(a, 3)}</b>. ${S[n][2]}`); };
  k.choose(S.map(x => x[0]), 0, draw); draw(0);
}

export function gpu(host) {
  const k = kit(host, '96 small sums', 'Each square is one multiplication. A processor (CPU) has a few fast workers, a graphics card (GPU) has thousands of slower ones.'), s = k.svg(330, 196); let run = null, t = 0;
  const cells = (x0, n) => range(96).map(i => `<rect x="${x0 + (i % 8) * 18}" y="${26 + Math.floor(i / 8) * 13}" width="16" height="11" rx="2.500" fill="${i < n ? 'var(--line)' : 'var(--rule)'}"/>`).join('');
  const draw = () => { const a = Math.min(96, Math.floor(t * 4) * 4), b = t >= 1.5 ? 96 : 0; s.innerHTML = txt(10, 16, 'CPU: 4 at a time', 'start', 'class="k"') + cells(10, a) + txt(178, 16, 'GPU: all together', 'start', 'class="k"') + cells(178, b); k.out(a >= 96 ? 'GPU: 1 round. CPU: 24 rounds. A matrix multiplication is millions of such small sums, and none has to wait for another.' : t ? `Time ${fx(t, 1)} s …` : 'Press Start.'); return a < 96; };
  k.buttons([['Start', () => { run?.stop(); t = 0; run = k.loop(dt => { t += dt; return draw(); }); }, 'pri']]); draw();
}
export { arrow, sq };
