// Things to play with on the Maths line.
import { kit, el, clamp, fx, pct, big, range, sum, mean, plane, arrow, txt, gauss, rnd, dot as pt } from './kit.js';

const grid = (p, a, b) => range(b - a + 1).map(i => `<path d="M${p.X(a + i)} ${p.Y(p.lo)}V${p.Y(p.hi)}M${p.X(p.xl)} ${p.Y(a + i)}H${p.X(p.xh)}" stroke="var(--rule)"/>`).join('');
const flat = (n = 5, h = 260) => { const p = plane({ w: 330, h, x: [-n * 330 / h, n * 330 / h], y: [-n, n], l: 0, r: 0, t: 0, b: 0 }); p.lo = -n; p.hi = n; p.xl = -n * 1.4; p.xh = n * 1.4; return p; };
const axes = p => `<path d="M0 ${p.Y(0)}H330M${p.X(0)} 0V${p.h}" stroke="var(--axis)" stroke-width="1.5"/>`;

export function vector(host) {
  const k = kit(host, 'Drag the arrow', 'A vector is just a list of numbers. Here: how far right, how far up.'), p = flat(5), s = k.svg(330, 260); let v = [3, 2];
  const draw = () => {
    const [x, y] = v, X = p.X(x), Y = p.Y(y);
    s.innerHTML = grid(p, -7, 7) + axes(p) + `<path d="M${p.X(0)} ${p.Y(0)}H${X}V${Y}" fill="none" stroke="var(--c2)" stroke-width="2" stroke-dasharray="5 4"/>` + arrow(p.X(0), p.Y(0), X, Y, 'var(--c1)', 5) + `<circle cx="${X}" cy="${Y}" r="20" fill="var(--c1)" opacity=".16"/>`
      + `<text class="k" x="${(p.X(0) + X) / 2}" y="${p.Y(0) + (y >= 0 ? 17 : -8)}" text-anchor="middle">${fx(x, 1)}</text><text class="k" x="${X + (x >= 0 ? 9 : -9)}" y="${(p.Y(0) + Y) / 2 + 4}" text-anchor="${x >= 0 ? 'start' : 'end'}">${fx(y, 1)}</text>`;
    k.out(`Vector: <b>[${fx(x, 1)}, ${fx(y, 1)}]</b><br>Length: √(${x < 0 ? `(${fx(x, 1)})` : fx(x, 1)}² + ${y < 0 ? `(${fx(y, 1)})` : fx(y, 1)}²) = <b>${fx(Math.hypot(x, y), 2)}</b>`);
  };
  k.drag(s, (x, y) => { v = [clamp(Math.round(p.ix(x) * 2) / 2, -6, 6), clamp(Math.round(p.iy(y) * 2) / 2, -4.5, 4.5)]; draw(); }); draw();
}

export function dot(host) {
  const k = kit(host, 'Do they point the same way?', 'Drag either arrow. Watch the number turn from plus to minus.'), p = flat(4.4), s = k.svg(330, 260), v = [[3, 1], [1, 3]]; let on = 0;
  const draw = () => {
    const [a, b] = v, d = a[0] * b[0] + a[1] * b[1], c = d / ((Math.hypot(...a) * Math.hypot(...b)) || 1);
    s.innerHTML = grid(p, -7, 7) + axes(p) + arrow(p.X(0), p.Y(0), p.X(a[0]), p.Y(a[1]), 'var(--c1)', 5) + arrow(p.X(0), p.Y(0), p.X(b[0]), p.Y(b[1]), 'var(--c2)', 5) + v.map((q, i) => `<circle cx="${p.X(q[0])}" cy="${p.Y(q[1])}" r="19" fill="var(--c${i + 1})" opacity=".15"/><text class="k" x="${p.X(q[0] * 1.17)}" y="${p.Y(q[1] * 1.17) + 4}" text-anchor="middle" style="font-size:16px">${'ab'[i]}</text>`).join('');
    k.out(`a · b = ${fx(a[0], 1)} × ${fx(b[0], 1)} + ${fx(a[1], 1)} × ${fx(b[1], 1)} = <b>${fx(d, 1)}</b><br>Cosine similarity: <b>${fx(c, 2)}</b>, ${c > .95 ? 'almost the same direction' : c > .15 ? 'partly the same direction' : c > -.15 ? 'nothing in common (about a right angle)' : c > -.95 ? 'partly opposite' : 'almost exactly opposite'}`);
  };
  k.drag(s, (x, y, ph) => { const q = [p.ix(x), p.iy(y)]; if (ph === 'down') on = Math.hypot(q[0] - v[0][0], q[1] - v[0][1]) < Math.hypot(q[0] - v[1][0], q[1] - v[1][1]) ? 0 : 1; v[on] = q.map((z, i) => clamp(Math.round(z * 2) / 2, i ? -4 : -5, i ? 4 : 5)); if (!v[on][0] && !v[on][1]) v[on] = [.5, 0]; draw(); }); draw();
}

export function matrix(host) {
  const k = kit(host, 'A matrix moves space', 'Four numbers move every point of the house at once.'), p = flat(3.6), s = k.svg(330, 260);
  const H = [[-1, -1], [1, -1], [1, .5], [0, 1.6], [-1, .5]], D = [[.1, -1], [.6, -1], [.6, 0], [.1, 0]]; let m = [1, 0, 0, 1], cur = [1, 0, 0, 1];
  const P = [['Start', [1, 0, 0, 1]], ['Stretch', [1.8, 0, 0, 1]], ['Turn', [.5, -.87, .87, .5]], ['Mirror', [-1, 0, 0, 1]], ['Lean', [1, .9, 0, 1]], ['Squash flat', [1, 1, .5, .5]]];
  const f = ([x, y]) => [cur[0] * x + cur[1] * y, cur[2] * x + cur[3] * y], poly = (a, st) => `<path d="M${a.map(q => { const [x, y] = f(q); return p.X(x).toFixed(1) + ' ' + p.Y(y).toFixed(1); }).join('L')}z" ${st}/>`;
  const draw = () => {
    const g = range(9).map(i => { const a = i - 4; const l = (u, w) => { const [x1, y1] = f(u), [x2, y2] = f(w); return `M${p.X(x1).toFixed(1)} ${p.Y(y1).toFixed(1)}L${p.X(x2).toFixed(1)} ${p.Y(y2).toFixed(1)}`; }; return l([a, -4], [a, 4]) + l([-4, a], [4, a]); }).join('');
    s.innerHTML = axes(p) + `<path d="${g}" stroke="var(--c1)" stroke-opacity=".28"/>` + poly(H, 'fill="var(--c1)" fill-opacity=".3" stroke="var(--c1)" stroke-width="3" stroke-linejoin="round"') + poly(D, 'fill="var(--c2)"');
    const det = m[0] * m[3] - m[1] * m[2];
    k.out(`<span style="display:inline-grid;grid-template-columns:auto auto;gap:0 16px;border-inline:2.5px solid var(--ink);border-radius:7px;padding:1px 11px;vertical-align:middle;margin-right:12px;text-align:right"><b>${fx(m[0], 2)}</b><b>${fx(m[1], 2)}</b><b>${fx(m[2], 2)}</b><b>${fx(m[3], 2)}</b></span>${Math.abs(det) < .01 ? 'Everything falls onto one line. This cannot be undone.' : `The area becomes ${fx(Math.abs(det), 1)} times as big${det < 0 ? ', and it is mirrored' : ''}.`}`);
  };
  k.choose(P.map(q => q[0]), 0, i => { m = P[i][1]; k.loop(() => { let far = 0; cur = cur.map((v, j) => { const d = m[j] - v; far += Math.abs(d); return v + d * .16; }); if (far < .01) cur = [...m]; draw(); return far >= .01; }); }); draw();
}

export function func(host) {
  const k = kit(host, 'A machine for numbers', 'One number goes in, one comes out. Move the input.'); let i = 0, x = 2;
  const F = [['Line', 'y = 2x + 1', v => 2 * v + 1, [-2, 10]], ['Square', 'y = x²', v => v * v, [-2, 18]], ['Exponential', 'y = 2ˣ', v => 2 ** v, [-2, 18]], ['Log', 'y = log₂(x)', v => Math.log2(Math.max(v, .02)), [-4, 3]]];
  k.choose(F.map(f => f[0]), 0, n => { i = n; draw(); }); const s = k.svg(330, 220);
  const sl = k.slider('Input x', 0, 4, .1, 2, v => { x = v; draw(); }, v => fx(v, 1));
  const draw = () => {
    const [n, t, f, y] = F[i], p = plane({ h: 220, x: [-.3, 4.2], y, l: 10, r: 10, t: 10, b: 20 }), v = f(x);
    s.innerHTML = `<path d="M${p.X(0)} 0V220M0 ${p.Y(0)}H330" stroke="var(--axis)"/>` + `<path d="${p.path(f, 90, i === 3 ? .06 : -.3)}" fill="none" stroke="var(--c1)" stroke-width="3"/><path d="M${p.X(x)} ${p.Y(0)}V${p.Y(v)}H${p.X(0)}" fill="none" stroke="var(--c2)" stroke-width="2" stroke-dasharray="5 4"/>` + pt(p.X(x), p.Y(v), 'var(--c2)', 8) + txt(p.X(0) + 9, 24, t, 'start', 'class="k" style="font-size:16px"');
    k.out(`In: <b>${fx(x, 1)}</b>, out: <b>${x === 0 && i === 3 ? 'minus infinity' : fx(v, 2)}</b>. ${['Every step to the right adds the same amount: 2.', 'It gets steeper and steeper.', 'It doubles with every step. Viruses and rumours grow like this.', 'It asks: 2 to the power of what gives x? It grows slower and slower.'][i]}`);
  };
  draw(); void sl;
}

export function slope(host) {
  const k = kit(host, 'How steep is it here?', 'Drag the point along the hill. The orange line shows the slope at that place.'), s = k.svg(330, 230), f = x => 4 + 2.4 * Math.sin(x * .9) + .25 * x, g = x => 2.4 * .9 * Math.cos(x * .9) + .25, p = plane({ h: 230, x: [0, 8], y: [0, 9], l: 8, r: 8, t: 8, b: 14 }); let x = 1;
  const draw = () => {
    const m = g(x), y = f(x), L = 1.5 / Math.hypot(1, m * .72);
    s.innerHTML = p.base + `<path d="${p.path(f)}" fill="none" stroke="var(--c1)" stroke-width="3.500"/><path d="M${p.X(x - L)} ${p.Y(y - L * m)}L${p.X(x + L)} ${p.Y(y + L * m)}" stroke="var(--c2)" stroke-width="4.500" stroke-linecap="round"/><circle cx="${p.X(x)}" cy="${p.Y(y)}" r="19" fill="var(--c2)" opacity=".16"/>` + pt(p.X(x), p.Y(y), 'var(--c2)', 8);
    k.out(`Slope: <b>${fx(m, 2)}</b>. ${Math.abs(m) < .12 ? 'Flat. You are on a top or in a valley.' : m > 0 ? 'Going up: a bit more x gives more y.' : 'Going down: a bit more x gives less y.'}<br><span class="muted">One small step of 0.1 to the right changes the height by about ${fx(m * .1, 2)}.</span>`);
  };
  k.drag(s, a => { x = clamp(p.ix(a), .15, 7.85); draw(); }); draw();
}

export function gradient(host) {
  const k = kit(host, 'Which way is down?', 'You look at a valley from above, like on a hiking map. Tap anywhere. The arrow shows the way down.'), s = k.svg(330, 250), f = (x, y) => x * x + 2.2 * y * y, p = plane({ h: 250, x: [-4, 4], y: [-3, 3], l: 0, r: 0, t: 0, b: 0 }); let q = [2.5, 1.6];
  const rings = [.6, 1.4, 2.3, 3.3, 4.4, 5.6].map((r, i) => `<ellipse cx="165" cy="125" rx="${r * 330 / 8}" ry="${r / Math.sqrt(2.2) * 250 / 6}" fill="${i ? 'none' : 'var(--c1)'}" fill-opacity=".2" stroke="var(--c1)" stroke-opacity="${.95 - i * .13}" stroke-width="2"/>`).join('');
  const draw = () => {
    const [x, y] = q, a = 2 * x, b = 4.4 * y;
    s.innerHTML = rings + txt(165, 129, 'lowest point', 'middle', 'class="k" style="font-size:11px"') + arrow(p.X(x), p.Y(y), p.X(x - a * .24), p.Y(y - b * .24), 'var(--c2)', 5) + pt(p.X(x), p.Y(y), 'var(--c2)', 8);
    k.out(`Height: <b>${fx(f(x, y), 1)}</b>. Slope to the right: <b>${fx(a, 1)}</b>, slope upwards: <b>${fx(b, 1)}</b><br>Gradient = [${fx(a, 1)}, ${fx(b, 1)}]. It points uphill, so we walk the other way.`);
  };
  const step = () => { q = [q[0] - .1 * 2 * q[0], q[1] - .1 * 4.4 * q[1]]; draw(); };
  k.drag(s, (x, y) => { q = [p.ix(x), p.iy(y)].map((v, i) => clamp(v, i ? -2.8 : -3.8, i ? 2.8 : 3.8)); draw(); }); k.buttons([['One step down', step, 'pri'], ['Ten steps', () => { let n = 0; const t = setInterval(() => { step(); if (++n > 9 || !host.isConnected) clearInterval(t); }, 110); }]]); draw();
}

export function coin(host) {
  const k = kit(host, 'Flip a coin', 'Chance is wild in the short run and calm in the long run.'), s = k.svg(330, 190); let n = 0, h = 0, tr = [];
  const p = plane({ h: 190, x: [0, 1], y: [0, 1], l: 40, t: 12, b: 20, ys: [[0, '0%'], [.5, '50%'], [1, '100%']] });
  const draw = () => {
    const X = i => p.X(Math.log10(i + 1) / Math.log10(Math.max(20, tr.length + 1))), st = Math.max(1, Math.floor(tr.length / 400));
    const pts = tr.map((v, i) => [i, v]).filter(([i]) => i % st === 0 || i < 100 || i === tr.length - 1).map(([i, v]) => `${X(i + 1).toFixed(1)} ${p.Y(v).toFixed(1)}`);
    s.innerHTML = p.base + `<path d="M${p.X(0)} ${p.Y(.5)}H320" stroke="var(--ink2)" stroke-width="1.500" stroke-dasharray="6 4"/>` + (pts.length ? `<path d="M${pts.join('L')}" fill="none" stroke="var(--c1)" stroke-width="2.500" stroke-linejoin="round"/>` + pt(X(tr.length), p.Y(tr[tr.length - 1]), 'var(--c1)', 6) : '') + txt(320, 186, 'number of flips →', 'end');
    k.out(n ? `<b>${big(h)}</b> heads in <b>${big(n)}</b> flip${n === 1 ? '' : 's'}: <b>${pct(h / n, 1)}</b>. ${n < 30 ? 'Still jumping around.' : n < 1000 ? 'It settles down.' : 'Very close to 50%. This is the law of large numbers.'}` : 'Tap a button to flip.');
  };
  const flip = m => { for (let i = 0; i < m; i++) { n++; if (Math.random() < .5) h++; if (tr.length < 200000) tr.push(h / n); } draw(); };
  k.buttons([['1 flip', () => flip(1)], ['10', () => flip(10)], ['100', () => flip(100)], ['10,000', () => flip(10000)], ['Reset', () => { n = h = 0; tr = []; draw(); }]]); draw();
}

export function bayes(host) {
  const k = kit(host, 'You test positive. Are you ill?', 'Each square is one of 1,000 people. Only the coloured ones test positive.'), [g, c] = k.canvas(330, 210); let base = 1, hit = 90, fa = 9;
  const W = 40, draw = () => {
    const s = getComputedStyle(host), v = n => s.getPropertyValue(n).trim(), ill = Math.round(base * 10), tp = Math.round(ill * hit / 100), fp = Math.round((1000 - ill) * fa / 100);
    g.clearRect(0, 0, 330, 210);
    for (let i = 0; i < 1000; i++) { const x = i % W, y = Math.floor(i / W); g.fillStyle = i < tp ? v('--c2') : i < ill ? v('--ink') : i < ill + fp ? v('--c1') : v('--rule'); g.fillRect(6 + x * 7.98, 5 + y * 8.05, 6.4, 6.4); }
    const all = tp + fp, q = all ? tp / all : 0;
    k.out(`<span style="color:var(--c2)">■</span> ill and positive: <b>${tp}</b> &nbsp; <span style="color:var(--c1)">■</span> healthy but positive: <b>${fp}</b> &nbsp; <span style="color:var(--ink)">■</span> ill but missed: <b>${ill - tp}</b><br>Of the ${all} people who test positive, only <b>${pct(q)}</b> are really ill.`);
  };
  k.slider('How common is the illness?', .5, 30, .5, 1, v => { base = v; draw(); }, v => fx(v, 1) + '%'); k.slider('Test finds ill people', 50, 100, 1, 90, v => { hit = v; draw(); }, v => v + '%'); k.slider('False alarm for healthy people', 0, 30, 1, 9, v => { fa = v; draw(); }, v => v + '%'); draw(); k.theme(draw); void c;
}

export function normal(host) {
  const k = kit(host, 'The bell curve', 'Move the middle and the width. The dark part always holds about 68% of all people.'), s = k.svg(330, 200), p = plane({ h: 200, x: [130, 200], y: [0, .115], l: 8, r: 8, t: 10, b: 24, xs: [140, 150, 160, 170, 180, 190] }); let m = 165, d = 7;
  const draw = () => {
    const f = x => Math.exp(-((x - m) ** 2) / (2 * d * d)) / (d * 2.5066), area = (a, b, o) => `<path d="${p.path(f, 70, a, b)}L${p.X(b)} ${p.Y(0)}L${p.X(a)} ${p.Y(0)}z" fill="var(--c1)" opacity="${o}"/>`;
    s.innerHTML = area(130, 200, .13) + area(Math.max(130, m - 2 * d), Math.min(200, m + 2 * d), .22) + area(m - d, m + d, .5) + p.base + `<path d="${p.path(f, 120)}" fill="none" stroke="var(--c1)" stroke-width="3"/><path d="M${p.X(m)} ${p.Y(0)}V${p.Y(f(m))}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/>`;
    k.out(`Heights in a town, in cm. About <b>68%</b> are between ${fx(m - d, 0)} and ${fx(m + d, 0)}, about <b>95%</b> between ${fx(m - 2 * d, 0)} and ${fx(m + 2 * d, 0)}.`);
  };
  k.slider('Mean (the middle)', 150, 180, 1, 165, v => { m = v; draw(); }, v => v + ' cm'); k.slider('Standard deviation (the width)', 3.500, 12, .5, 7, v => { d = v; draw(); }, v => fx(v, 1) + ' cm'); draw();
}

export function sampling(host) {
  const k = kit(host, 'Ask some, know all', 'Incomes in a city: many small, few huge. We ask some people and take the average, again and again.'), s = k.svg(330, 230); let n = 5, M = []; const r = rnd(7), one = () => -Math.log(1 - r()) * 30 + 5, TRUE = 35;
  const p = plane({ h: 230, x: [0, 90], y: [0, 1], l: 8, r: 8, t: 76, b: 24, xs: [0, 20, 40, 60, 80], grid: false });
  const draw = () => {
    const bins = range(45).map(() => 0); M.forEach(v => { bins[clamp(Math.floor(v / 2), 0, 44)]++; }); const mx = Math.max(6, ...bins);
    s.innerHTML = `<path d="${'M' + range(80).map(i => `${p.X(i * 90 / 79).toFixed(1)} ${(66 - 52 * (i * 90 / 79 < 5 ? 0 : Math.exp(-(i * 90 / 79 - 5) / 30))).toFixed(1)}`).join('L')}L${p.X(90)} 66L8 66z" fill="var(--c3)" opacity=".35"/>` + txt(322, 18, 'all people', 'end') + `<path d="M8 66H322" stroke="var(--axis)"/>` + p.base + bins.map((b, i) => (b ? `<rect x="${p.X(i * 2) + .5}" y="${p.Y(b / mx * .96)}" width="${p.X(2) - p.X(0) - 1}" height="${p.Y(0) - p.Y(b / mx * .96)}" fill="var(--c1)" rx="1.500"/>` : '')).join('') + `<path d="M${p.X(TRUE)} 14V${p.Y(0)}" stroke="var(--c2)" stroke-width="2.500" stroke-dasharray="6 4"/>` + txt(322, 92, `averages of ${n} people`, 'end') + txt(p.X(TRUE) + 7, 22, 'true average 35', 'start');
    const sd = M.length > 1 ? Math.sqrt(mean(M.map(v => (v - mean(M)) ** 2))) : 0;
    k.out(M.length && M.length < 20 ? `The last average was <b>${fx(M[M.length - 1], 1)}</b>, the truth is 35. Ask a few more times, or 200 times at once.` : M.length ? `${M.length} averages, most of them within <b>±${fx(2 * sd, 0)}</b> of the truth. ${n < 10 ? 'Small groups jump around a lot.' : n < 60 ? 'Bigger groups agree more.' : 'Big groups are almost always right, and the shape is a bell.'}` : 'Choose how many people you ask, then tap the button.');
  };
  k.slider('People asked each time', 0, 4, 1, 1, v => { n = [2, 5, 20, 80, 300][v]; M = []; draw(); }, v => [2, 5, 20, 80, 300][v]);
  k.buttons([['Ask once', () => { M.push(mean(range(n).map(one))); draw(); }], ['Ask 200 times', () => { for (let i = 0; i < 200; i++) M.push(mean(range(n).map(one))); draw(); }, 'pri'], ['Clear', () => { M = []; draw(); }]]); draw();
}

export function pvalue(host) {
  const k = kit(host, 'Luck or not?', 'Your friend throws heads 9 times out of 10. We let a fair coin try the same, many times.'), s = k.svg(330, 200); let see = 9, B = range(11).map(() => 0);
  const p = plane({ h: 200, x: [-.6, 10.600], y: [0, 1], l: 8, r: 8, t: 12, b: 34, xs: range(11), grid: false });
  const draw = () => {
    const n = sum(B), mx = Math.max(5, ...B), ext = sum(B.filter((_, i) => i >= see));
    s.innerHTML = p.base + B.map((b, i) => `<rect x="${p.X(i - .42)}" y="${p.Y(b / mx * .95)}" width="${p.X(.84) - p.X(0)}" height="${p.Y(0) - p.Y(b / mx * .95)}" rx="3" fill="${i >= see ? 'var(--c2)' : 'var(--c1)'}"/>`).join('') + txt(165, 196, 'heads in 10 throws of a fair coin');
    k.out(n ? `${big(n)} fair coins. <b>${big(ext)}</b> of them had ${see} or more heads: <b>${pct(ext / n, 1)}</b>.<br>${ext / n < .05 ? 'That is rare. A fair coin hardly explains it, so we doubt the coin.' : 'That happens quite often with a fair coin. No proof of anything.'}` : 'If the coin were fair, how often would we see something this strange?');
  };
  k.slider('Heads your friend got', 5, 10, 1, 9, v => { see = v; draw(); }, v => v + ' of 10'); const go = m => { for (let i = 0; i < m; i++) B[sum(range(10).map(() => (Math.random() < .5 ? 1 : 0)))]++; draw(); };
  k.buttons([['Try 100 fair coins', () => go(100), 'pri'], ['5,000', () => go(5000)], ['Clear', () => { B = range(11).map(() => 0); draw(); }]]); draw();
}

export function entropy(host) {
  const k = kit(host, 'How surprised will you be?', 'Set the chance of rain. Entropy measures how uncertain the weather is.'), s = k.svg(330, 200), H = q => (q <= 0 || q >= 1 ? 0 : -(q * Math.log2(q) + (1 - q) * Math.log2(1 - q))), p = plane({ h: 200, x: [0, 1], y: [0, 1.1], l: 34, r: 10, t: 14, b: 32, xs: [[0, '0%'], [.5, '50%'], [1, '100%']], ys: [[0, '0'], [.5, '0.5'], [1, '1 bit']] }); let q = .5;
  const draw = () => {
    s.innerHTML = p.base + `<path d="${p.path(H)}" fill="none" stroke="var(--c1)" stroke-width="3"/><path d="M${p.X(q)} ${p.Y(0)}V${p.Y(H(q))}" stroke="var(--c2)" stroke-width="2" stroke-dasharray="5 4"/>` + pt(p.X(q), p.Y(H(q)), 'var(--c2)', 8) + txt(182, 197, 'chance of rain');
    const u = v => (v <= 0 ? '' : fx(-Math.log2(v), 1));
    k.out(`Entropy: <b>${fx(H(q), 2)} bits</b>. ${q === 0 || q === 1 ? 'No doubt at all, no surprise.' : `If it rains, your surprise is ${u(q)} bits. If it stays dry, ${u(1 - q)} bits.`} ${Math.abs(q - .5) < .06 ? 'Fifty-fifty is the most uncertain.' : ''}`);
  };
  k.slider('Chance of rain', 0, 1, .01, .5, v => { q = v; draw(); }, v => pct(v)); draw();
}

export function xent(host) {
  const k = kit(host, 'The price of being wrong', 'The photo shows a cat. How sure is the model that it is a cat?'), s = k.svg(330, 210), p = plane({ h: 210, x: [0, 1], y: [0, 5], l: 30, r: 10, t: 14, b: 32, xs: [[0, '0%'], [.5, '50%'], [1, '100%']], ys: [0, 1, 2, 3, 4, 5], yt: 'loss' }); let q = .7;
  const draw = () => {
    const L = -Math.log(Math.max(q, .007));
    s.innerHTML = p.base + `<path d="${p.path(v => -Math.log(Math.max(v, .0067)), 160, .0067)}" fill="none" stroke="var(--c1)" stroke-width="3"/><path d="M${p.X(q)} ${p.Y(0)}V${p.Y(L)}" stroke="var(--c2)" stroke-width="2" stroke-dasharray="5 4"/>` + pt(p.X(q), p.Y(L), 'var(--c2)', 8) + txt(182, 207, 'chance the model gave to “cat”');
    k.out(`Loss = −ln(${fx(q, 2)}) = <b>${fx(L, 2)}</b>. ${q > .9 ? 'Sure and right: almost no loss.' : q > .5 ? 'Right, but not very sure.' : q > .15 ? 'It leans to the wrong answer. That costs.' : 'Sure and wrong. This is what hurts most.'}`);
  };
  k.slider('Model says “cat” with', .01, 1, .01, .7, v => { q = v; draw(); }, v => pct(v)); draw();
}
export { el, gauss };
