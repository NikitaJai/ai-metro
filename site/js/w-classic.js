// Things to play with on the Classic ML line.
import { kit, el, clamp, fx, pct, range, sum, mean, plane, rnd, gauss, dot, sq, txt, softmax } from './kit.js';

const A = 'var(--c1)', B = 'var(--c2)', D3 = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--l-ml)', 'var(--l-cv)', 'var(--l-nn)'];
const two = (() => { const r = rnd(33), P = []; for (let i = 0; i < 34; i++) { const c = i % 2; P.push([clamp((c ? 6.4 : 3.5) + gauss(r) * 1.45, .4, 9.6), clamp((c ? 6.1 : 3.9) + gauss(r) * 1.5, .4, 9.6), c]); } return P; })();
const field = (p, f, nx = 33, ny = 23) => { let g = ''; const w = 10 / nx, h = 10 / ny; for (let j = 0; j < ny; j++) { let from = 0, last = null; for (let i = 0; i <= nx; i++) { const v = i < nx ? f((i + .5) * w, (j + .5) * h) : null; if (v !== last) { if (last != null) g += `<rect x="${p.X(from * w).toFixed(1)}" y="${p.Y((j + 1) * h).toFixed(1)}" width="${(p.X(i * w) - p.X(from * w) + .3).toFixed(1)}" height="${(p.Y(0) - p.Y(h) + .3).toFixed(1)}" fill="${v2c(last)}"/>`; from = i; last = v; } } } return g; };
const v2c = v => (v === 0 ? 'var(--c1s)' : v === 1 ? 'var(--c2s)' : `color-mix(in srgb,var(--c2s) ${Math.round(v * 100)}%,var(--c1s))`);
const pts = (p, P = two, r = 5.5) => P.map(q => (q[2] ? sq : dot)(p.X(q[0]), p.Y(q[1]), q[2] ? B : A, r)).join('');
const box = (h = 230) => plane({ h, x: [0, 10], y: [0, 10], l: 0, r: 0, t: 0, b: 0, grid: false });

export function knn(host) {
  const k = kit(host, 'Ask the neighbours', 'Tap anywhere to put a new point. Its nearest neighbours vote.'), s = k.svg(330, 230), p = box(); let n = 3, q = [5, 5.2];
  const near = (x, y) => two.map(t => [(t[0] - x) ** 2 + (t[1] - y) ** 2, t]).sort((a, b) => a[0] - b[0]).slice(0, n).map(z => z[1]), say = (x, y) => (sum(near(x, y).map(t => t[2])) * 2 > n ? 1 : 0); let bg = '';
  const draw = () => {
    const N = near(...q), v = sum(N.map(t => t[2]));
    s.innerHTML = bg + N.map(t => `<path d="M${p.X(q[0])} ${p.Y(q[1])}L${p.X(t[0])} ${p.Y(t[1])}" stroke="var(--ink)" stroke-width="2"/>`).join('') + pts(p) + `<circle cx="${p.X(q[0])}" cy="${p.Y(q[1])}" r="9" fill="var(--ground)" stroke="var(--ink)" stroke-width="4"/>`;
    k.out(`Votes: <b>${n - v}</b> blue, <b>${v}</b> orange. The new point becomes <b>${v * 2 > n ? 'orange' : 'blue'}</b>.<br>${n === 1 ? 'With one neighbour, every odd point gets its own little island. That is overfitting.' : n > 20 ? 'So many voters that small groups are ignored. The border gets very simple.' : 'A few neighbours make a calm border.'}`);
  };
  const all = () => { bg = field(p, say); draw(); };
  k.drag(s, (x, y) => { q = [clamp(p.ix(x), .2, 9.8), clamp(p.iy(y), .2, 9.8)]; draw(); }); k.slider('Neighbours who vote (k)', 1, 31, 2, 3, v => { n = v; all(); }); all();
}

export function nb(host) {
  const k = kit(host, 'Spam or not, word by word', 'Tap words to write a message. Every word pushes the chance up or down.');
  const W = [['free', .3, .03], ['win', .22, .02], ['offer', .25, .05], ['click', .28, .04], ['meeting', .01, .16], ['mum', .005, .09], ['tomorrow', .03, .14], ['thanks', .02, .12]], on = new Set([0]); const s = k.svg(330, 168);
  const b = k.buttons(W.map(([w], i) => [w, () => { on.has(i) ? on.delete(i) : on.add(i); draw(); }]));
  const draw = () => {
    b.forEach((x, i) => { x.classList.toggle('on', on.has(i)); x.setAttribute('aria-pressed', on.has(i)); });
    let l = Math.log(.4 / .6); const steps = [['start: 40% of all mail is spam', .4]]; on.forEach(i => { l += Math.log(W[i][1] / W[i][2]); steps.push([W[i][0], 1 / (1 + Math.exp(-l))]); });
    const S = steps.slice(-6), last = steps[steps.length - 1][1];
    s.innerHTML = '<path d="M207 4V164" stroke="var(--axis)" stroke-dasharray="4 4"/>' + S.map(([w, v], i) => { const y = 8 + i * 27; return txt(8, y + 14, i === 0 && steps.length <= 6 ? 'start (40% is spam)' : '+ ' + w, 'start', 'class="k"') + `<rect x="130" y="${y}" width="154" height="18" rx="4" fill="var(--rule)"/><rect x="130" y="${y}" width="${Math.max(3, v * 154)}" height="18" rx="4" fill="${v > .5 ? B : A}"/>` + txt(326, y + 14, pct(v), 'end', 'class="k"'); }).join('');
    k.out(`Chance of spam: <b>${pct(last, last > .99 || last < .01 ? 1 : 0)}</b>. ${on.size ? `The model multiplies how often each word appears in spam and in normal mail, as if the words had nothing to do with each other.` : 'No words yet, so it only knows that 40% of all mail is spam.'}`);
  }; draw();
}

/* ---- decision trees (CART with Gini), used by tree and forest ---- */
function grow(P, d, r = null) {
  const n = P.length, o = sum(P.map(p => p[2])), v = n ? o / n : .5; if (!d || !o || o === n || n < 3) return { v, n };
  let best = null; const F = r ? [r() < .5 ? 0 : 1] : [0, 1];
  for (const f of F) { const S = [...P].sort((a, b) => a[f] - b[f]); let l = 0; for (let i = 1; i < n; i++) { l += S[i - 1][2]; if (S[i][f] === S[i - 1][f]) continue; const a = l / i, b = (o - l) / (n - i), g = (i * 2 * a * (1 - a) + (n - i) * 2 * b * (1 - b)) / n; if (!best || g < best.g - 1e-9) best = { g, f, t: (S[i][f] + S[i - 1][f]) / 2 }; } }
  if (!best) return { v, n };
  return { v, n, f: best.f, t: best.t, a: grow(P.filter(p => p[best.f] < best.t), d - 1, r), b: grow(P.filter(p => p[best.f] >= best.t), d - 1, r) };
}
const ask = (T, x, y) => { while (T.f != null) T = (T.f ? y : x) < T.t ? T.a : T.b; return T.v; };
export function tree(host) {
  const k = kit(host, '20 questions', 'Will the customer cancel (orange)? The tree cuts the picture with one question after the other.'), s = k.svg(330, 230), p = box(); let d = 1;
  const draw = () => {
    const T = grow(two, d), leaves = t => (t.f == null ? 1 : leaves(t.a) + leaves(t.b)), ok = two.filter(q => (ask(T, q[0], q[1]) > .5 ? 1 : 0) === q[2]).length, L = [];
    const cut = (t, x0, x1, y0, y1, lv) => { if (t.f == null) return; const w = Math.max(1.200, 4.500 - lv); if (t.f) { L.push(`<path d="M${p.X(x0)} ${p.Y(t.t)}H${p.X(x1)}" stroke="var(--ink)" stroke-width="${w}"/>`); cut(t.a, x0, x1, y0, t.t, lv + 1); cut(t.b, x0, x1, t.t, y1, lv + 1); } else { L.push(`<path d="M${p.X(t.t)} ${p.Y(y0)}V${p.Y(y1)}" stroke="var(--ink)" stroke-width="${w}"/>`); cut(t.a, x0, t.t, y0, y1, lv + 1); cut(t.b, t.t, x1, y0, y1, lv + 1); } };
    cut(T, 0, 10, 0, 10, 0); s.innerHTML = field(p, (x, y) => (ask(T, x, y) > .5 ? 1 : 0), 66, 46) + L.join('') + pts(p) + txt(326, 226, 'complaints →', 'end') + txt(5, 13, '↑ days since last login', 'start');
    k.out(`First question: “${T.f ? 'days since last login' : 'complaints'} under ${fx(T.t, 1)}?”<br><b>${leaves(T)}</b> areas, <b>${ok} of ${two.length}</b> training points right. ${ok === two.length ? 'Every single point is right, also the odd ones: it learned by heart.' : d < 2 ? 'One question is a start.' : 'Each area has a clear majority.'}`);
  };
  k.slider('Questions in a row (depth)', 1, 8, 1, 1, v => { d = v; draw(); }); draw();
}
export function forest(host) {
  const k = kit(host, 'One tree or a forest?', 'Each tree sees a random part of the data. The colour shows how many of them vote orange.'), s = k.svg(330, 230), p = box(), r = rnd(8), F = range(60).map(() => grow(range(two.length).map(() => two[Math.floor(r() * two.length)]), 7, r)); let n = 1;
  const draw = () => { const T = F.slice(0, n), v = (x, y) => Math.round(mean(T.map(t => (ask(t, x, y) > .5 ? 1 : 0))) * 10) / 10; s.innerHTML = field(p, v, 44, 31) + pts(p); k.out(n < 3 ? 'One deep tree: hard edges and strange islands. Another sample would give another picture.' : n < 15 ? 'The edges get softer. Single mistakes are outvoted.' : `${n} trees vote. The border is calm, and pale areas honestly say: not sure.`); };
  k.slider('Number of trees', 1, 60, 1, 1, v => { n = v; draw(); }); draw();
}

export function boost(host) {
  const k = kit(host, 'Fix what is left', 'Each new small tree looks only at the remaining error and repairs a part of it.'), s = k.svg(330, 220), p = plane({ h: 220, x: [0, 10], y: [0, 10], l: 10, r: 10, t: 8, b: 14, grid: false }), r = rnd(3); let n = 0;
  const P = range(26).map(i => { const x = .3 + i * .377; return [x, 5 + 2.8 * Math.sin(x * .8) + gauss(r) * .45]; }), m = mean(P.map(q => q[1])), S = [];
  { const res = P.map(q => q[1] - m); for (let t = 0; t < 60; t++) { let b = null; for (let i = 1; i < P.length; i++) { const l = mean(res.slice(0, i)), h = mean(res.slice(i)), e = sum(res.map((v, j) => (v - (j < i ? l : h)) ** 2)); if (!b || e < b.e) b = { e, t: (P[i][0] + P[i - 1][0]) / 2, l: l * .4, h: h * .4 }; } S.push(b); P.forEach((q, j) => { res[j] -= q[0] < b.t ? b.l : b.h; }); } }
  const f = x => m + sum(S.slice(0, n).map(b => (x < b.t ? b.l : b.h)));
  const draw = () => {
    const e = Math.sqrt(mean(P.map(q => (q[1] - f(q[0])) ** 2)));
    s.innerHTML = p.base + P.map(q => `<path d="M${p.X(q[0])} ${p.Y(q[1])}V${p.Y(f(q[0]))}" stroke="${B}" stroke-width="2" opacity=".7"/>`).join('') + `<path d="${p.path(f, 330)}" fill="none" stroke="${A}" stroke-width="3.500"/>` + P.map(q => dot(p.X(q[0]), p.Y(q[1]), 'var(--ink)', 4.5)).join('');
    k.out(`${n ? `${n} small tree${n > 1 ? 's' : ''}` : 'Start: just the average'}. Error left: <b>${fx(e, 2)}</b>. ${n === 0 ? 'The orange lines are what is still wrong.' : n < 6 ? 'Rough steps in the right direction.' : n < 30 ? 'Every tree repairs a bit more.' : 'Careful: from here it starts to copy the noise too.'}`);
  };
  const sl = k.slider('Number of trees', 0, 60, 1, 0, v => { n = v; draw(); }); k.buttons([['Add one tree', () => { n = Math.min(60, n + 1); sl.v = n; draw(); }, 'pri']]); draw();
}

export function margin(host) {
  const k = kit(host, 'Build the widest street', 'Turn and move the road between the two groups. No house may stand on the street.'), s = k.svg(330, 230), p = box(); let a = 20, c = 0;
  const P = [[1.5, 6.8, 0], [2.4, 8.4, 0], [3.2, 6.2, 0], [1.2, 4.2, 0], [4.3, 8.8, 0], [2.6, 4.9, 0], [4.6, 7.1, 0], [6.3, 1.4, 1], [7.2, 3.6, 1], [8.4, 2.2, 1], [5.4, 2.6, 1], [8.9, 5.1, 1], [7.6, 5, 1], [6.1, 3.9, 1]].map(([x, y, z]) => [x * 1.43, y, z]);
  const at = (an, co) => { const t = an * Math.PI / 180, n = [-Math.sin(t), Math.cos(t)], D = P.map(q => ((q[0] - 7.15) * n[0] + (q[1] - 5) * n[1] - co) * (q[2] ? -1 : 1)); return { n, D, m: Math.min(...D) }; };
  let best = [0, 0, -9]; for (let i = -20; i <= 80; i++) for (let j = -30; j <= 30; j++) { const m = at(i, j / 10).m; if (m > best[2]) best = [i, j / 10, m]; }
  const draw = () => {
    const { n, D, m } = at(a, c), X = v => v / 14.3 * 330, Y = p.Y, line = (o, st) => { const x0 = 7.15 + n[0] * (c + o), y0 = 5 + n[1] * (c + o), d = [n[1], -n[0]]; return `<path d="M${X(x0 - d[0] * 20)} ${Y(y0 - d[1] * 20)}L${X(x0 + d[0] * 20)} ${Y(y0 + d[1] * 20)}" ${st}/>`; };
    s.innerHTML = '<g clip-path="inset(0)">' + (m > 0 ? line(0, `stroke="var(--c3)" stroke-opacity=".28" stroke-width="${2 * m * 23}"`) + line(m, 'stroke="var(--c3)" stroke-width="1.500" stroke-dasharray="5 4"') + line(-m, 'stroke="var(--c3)" stroke-width="1.500" stroke-dasharray="5 4"') : '') + line(0, 'stroke="var(--ink)" stroke-width="3.500"') + P.map((q, i) => (m > 0 && D[i] < m + .12 ? `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="12" fill="none" stroke="var(--ink)" stroke-width="2.500"/>` : '') + (q[2] ? sq : dot)(X(q[0]), Y(q[1]), q[2] ? B : A, 6.5)).join('') + '</g>';
    k.out(m <= 0 ? '<b>Not separated.</b> A house is on the wrong side.' : `Street width: <b>${fx(2 * m, 1)}</b>. ${m > best[2] * .97 ? 'The widest possible! The circled points hold it. They are the support vectors.' : 'It works, but a wider one is possible. Wide means safe for new points.'}`);
  };
  const x = k.slider('Turn', -20, 80, 1, a, v => { a = v; draw(); }, v => v + '°'), y = k.slider('Move', -3, 3, .1, c, v => { c = v; draw(); }, v => fx(v, 1)); k.buttons([['Show the widest', () => { [a, c] = best; x.v = a; y.v = c; draw(); }]]); draw();
}

export function kmeans(host) {
  const k = kit(host, 'Find the groups', 'Nobody told the machine what the groups are. Tap the button and watch.'), s = k.svg(330, 240), p = box(240); let K = 3, P, M, L, step, it;
  const cost = (P, M) => sum(P.map(q => Math.min(...M.map(m => (m[0] - q[0]) ** 2 + (m[1] - q[1]) ** 2)))), best = () => { let b = 1e9; for (let t = 0; t < 12; t++) { let m = range(K).map(() => P[Math.floor(Math.random() * P.length)].slice()); for (let i = 0; i < 12; i++) { const g = P.map(q => { const d = m.map(z => (z[0] - q[0]) ** 2 + (z[1] - q[1]) ** 2); return d.indexOf(Math.min(...d)); }); m = m.map((z, j) => { const Q = P.filter((_, u) => g[u] === j); return Q.length ? [mean(Q.map(q => q[0])), mean(Q.map(q => q[1]))] : z; }); } b = Math.min(b, cost(P, m)); } return b; };
  const start = () => { const r = Math.random, c = [[2.2, 7.4], [7.6, 7.8], [5.2, 2.2]]; P = range(54).map(i => { const q = c[i % 3]; return [clamp(q[0] + gauss() * .95, .3, 9.7), clamp(q[1] + gauss() * .95, .3, 9.7)]; }); M = range(K).map(() => [1 + r() * 8, 1 + r() * 8]); L = P.map(() => -1); step = 0; it = 0; draw('The big crosses start at random places.'); };
  const near = q => { const d = M.map(m => (m[0] - q[0]) ** 2 + (m[1] - q[1]) ** 2); return d.indexOf(Math.min(...d)); };
  const draw = t => { s.innerHTML = P.map((q, i) => (L[i] >= 0 ? `<path d="M${p.X(q[0])} ${p.Y(q[1])}L${p.X(M[L[i]][0])} ${p.Y(M[L[i]][1])}" stroke="${D3[L[i]]}" stroke-opacity=".28" stroke-width="1.500"/>` : '')).join('') + P.map((q, i) => dot(p.X(q[0]), p.Y(q[1]), L[i] < 0 ? 'var(--axis)' : D3[L[i]], 5)).join('') + M.map((m, i) => `<g transform="translate(${p.X(m[0])} ${p.Y(m[1])})"><circle r="12" fill="${D3[i]}" stroke="var(--ink)" stroke-width="3"/><path d="M-5 0H5M0-5V5" stroke="#fff" stroke-width="3"/></g>`).join(''); k.out(t); };
  const next = () => { if (!step) { const N = P.map(near), ch = N.filter((v, i) => v !== L[i]).length; L = N; step = 1; it++; draw(ch ? `<b>Step 1: choose.</b> Every point goes to its nearest cross. ${ch} points changed.` : `<b>Done</b> after ${it} rounds: nothing changes any more.${cost(P, M) > 1.25 * best() ? ' But this was an unlucky start: a better grouping exists. Tap “New start”.' : ''}`); return ch; } M = M.map((m, i) => { const Q = P.filter((_, j) => L[j] === i); return Q.length ? [mean(Q.map(q => q[0])), mean(Q.map(q => q[1]))] : m; }); step = 0; draw('<b>Step 2: move.</b> Every cross walks to the middle of its points.'); return 1; };
  k.buttons([['Next step', next, 'pri'], ['Run to the end', () => { let t = 0; k.loop(dt => { t += dt; if (t < .4) return true; t = 0; return next() !== 0; }); }], ['New start', () => start()]]);
  k.slider('Number of groups (k)', 2, 5, 1, 3, v => { K = v; start(); }); start();
}

export function dbscan(host) {
  const k = kit(host, 'Groups of any shape', 'Points that stand close together become one group. Lonely points are noise (grey).'), s = k.svg(330, 230), p = box(), r = rnd(6); let eps = 1.1, how = 1;
  const P = [...range(44).map(i => { const a = i / 44 * Math.PI; return [3.9 + Math.cos(a) * 2.7 + gauss(r) * .17, 4.6 + Math.sin(a) * 3.3 + gauss(r) * .2]; }), ...range(44).map(i => { const a = i / 44 * Math.PI; return [6.2 - Math.cos(a) * 2.7 + gauss(r) * .17, 5.4 - Math.sin(a) * 3.3 + gauss(r) * .2]; }), [.7, 9], [9.4, 9.2], [.8, 1], [9.1, .9], [5.1, 9.6]], d = (a, b) => Math.hypot((a[0] - b[0]) * 1.43, a[1] - b[1]);
  const db = () => { const L = P.map(() => -1), N = P.map(q => P.map((_, j) => j).filter(j => d(q, P[j]) < eps)); let c = -1; P.forEach((_, i) => { if (L[i] >= 0 || N[i].length < 4) return; c++; const st = [i]; L[i] = c; while (st.length) { const u = st.pop(); if (N[u].length < 4) continue; N[u].forEach(j => { if (L[j] < 0) { L[j] = c; st.push(j); } }); } }); return [L, c + 1]; };
  const km = () => { let M = [[3, 7], [7, 3]], L; for (let i = 0; i < 20; i++) { L = P.map(q => (d(q, M[0]) < d(q, M[1]) ? 0 : 1)); M = M.map((m, g) => [mean(P.filter((_, j) => L[j] === g).map(q => q[0])), mean(P.filter((_, j) => L[j] === g).map(q => q[1]))]); } return [L, 2]; };
  const draw = () => { const [L, n] = how ? db() : km(), z = L.filter(v => v < 0).length; s.innerHTML = P.map((q, i) => dot(p.X(q[0]), p.Y(q[1]), L[i] < 0 ? 'var(--axis)' : D3[L[i] % 6], 6)).join(''); k.out(!how ? 'k-means cuts straight through the two moons. It only knows round groups, and it forces the lonely points into one.' : `<b>${n}</b> group${n === 1 ? '' : 's'}, <b>${z}</b> noise points. ${n === 2 && z < 9 ? 'Two moons, found by density. The lonely ones stay out.' : n > 2 || z > 30 ? 'The distance is too small: the moons fall apart.' : 'The distance is too large: everything melts together.'}`); };
  k.choose(['k-means', 'DBSCAN'], 1, i => { how = i; draw(); }); k.slider('How close is “close”?', .25, 2.4, .05, 1.1, v => { eps = v; draw(); }, v => fx(v, 2)); draw();
}

export function pca(host) {
  const k = kit(host, 'Take the best photo', 'Turn the line. Every point falls onto it. How much of the spread survives?'), s = k.svg(330, 240), r = rnd(11); let a = 100;
  const P = range(40).map(() => { const u = gauss(r) * 2.5, v = gauss(r) * .62, t = .55; return [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]; }), mx = mean(P.map(q => q[0])), my = mean(P.map(q => q[1])), Q = P.map(q => [q[0] - mx, q[1] - my]), tot = sum(Q.map(q => q[0] ** 2 + q[1] ** 2)), kept = g => { const t = g * Math.PI / 180; return sum(Q.map(q => (q[0] * Math.cos(t) + q[1] * Math.sin(t)) ** 2)) / tot; }; let best = 0; for (let g = 0; g < 180; g++) if (kept(g) > kept(best)) best = g;
  const draw = () => {
    const t = a * Math.PI / 180, c = [Math.cos(t), Math.sin(t)], X = v => 165 + v * 24, Y = v => 120 - v * 24, v = kept(a);
    s.innerHTML = `<path d="M${X(-c[0] * 8)} ${Y(-c[1] * 8)}L${X(c[0] * 8)} ${Y(c[1] * 8)}" stroke="var(--ink)" stroke-width="3"/>` + Q.map(q => { const l = q[0] * c[0] + q[1] * c[1]; return `<path d="M${X(q[0])} ${Y(q[1])}L${X(l * c[0])} ${Y(l * c[1])}" stroke="var(--axis)" stroke-width="1.200"/>` + dot(X(q[0]), Y(q[1]), A, 5) + dot(X(l * c[0]), Y(l * c[1]), B, 4); }).join('');
    k.out(`This direction keeps <b>${pct(v)}</b> of the spread. ${v > kept(best) - .01 ? 'The best one! It is called the first principal component.' : v < .2 ? 'Everything is squashed together. Bad photo.' : 'There is a better one.'}`);
  };
  const sl = k.slider('Direction', 0, 179, 1, a, v => { a = v; draw(); }, v => v + '°'); k.buttons([['Show the best', () => { a = best; sl.v = a; draw(); }]]); draw();
}

export function anomaly(host) {
  const k = kit(host, 'What is not normal?', 'Payments of one shop, day by day. Four days are really fraud (squares).'), s = k.svg(330, 190), r = rnd(19), BAD = { 9: 86, 23: 82, 37: 9, 49: 74 }, V = range(60).map(i => BAD[i] ?? 44 + gauss(r) * 9.5), p = plane({ h: 190, x: [-1, 60], y: [0, 100], l: 8, r: 8, t: 10, b: 20, xt: 'days' }), m = mean(V.filter((_, i) => !(i in BAD))), sd = 9.5; let z = 3;
  const draw = () => {
    const F = V.map(v => Math.abs(v - m) > z * sd), ok = Object.keys(BAD).filter(i => F[i]).length, fa = F.filter((f, i) => f && !(i in BAD)).length;
    s.innerHTML = `<rect x="8" y="${p.Y(m + z * sd)}" width="314" height="${p.Y(m - z * sd) - p.Y(m + z * sd)}" fill="var(--c1s)"/>` + p.base + V.map((v, i) => (F[i] ? `<circle cx="${p.X(i)}" cy="${p.Y(v)}" r="10" fill="none" stroke="var(--bad)" stroke-width="2.500"/>` : '') + (i in BAD ? sq(p.X(i), p.Y(v), B, 5) : dot(p.X(i), p.Y(v), A, 4.5))).join('');
    k.out(`Alarm outside of ${fx(z, 1)} standard deviations: <b>${ok} of 4</b> frauds found, <b>${fa}</b> false alarm${fa === 1 ? '' : 's'}. ${z < 2 ? 'You will annoy honest customers.' : ok < 4 ? 'Calm, but you start to miss things.' : 'A good balance here.'}`);
  };
  k.slider('How strange must it be?', 1, 5, .1, 3, v => { z = v; draw(); }, v => fx(v, 1) + ' sd'); draw();
}

export function recsys(host) {
  const k = kit(host, 'What should you watch?', 'Give stars to the first four films. The system looks for people with your taste.'), F = ['Space war', 'Robot city', 'Love in Goa', 'Wedding week', 'Star thieves', 'Monsoon kiss'], U = [['Asha', [5, 4, 1, 1, 5, 2]], ['Ravi', [4, 5, 2, 1, 4, 1]], ['Meera', [1, 2, 5, 4, 1, 5]], ['Zoya', [2, 1, 4, 5, 2, 4]]], me = [5, 0, 0, 1];
  const box = k.add('<div style="background:var(--ground);border-radius:10px;padding:4px 10px"></div>'), res = k.add('<div class="bars" style="margin-top:10px"></div>');
  const draw = () => {
    box.innerHTML = range(4).map(i => `<div style="display:flex;align-items:center;gap:8px;border-bottom:${i < 3 ? '1.5px solid var(--rule)' : 0}"><span style="flex:1;font-weight:600">${F[i]}</span>${range(5).map(s => `<button data-f="${i}" data-s="${s + 1}" aria-label="${s + 1} stars for ${F[i]}" style="width:31px;height:44px;text-align:center;font-size:23px;line-height:44px;color:${me[i] > s ? 'var(--accent)' : 'var(--ink2)'}">${me[i] > s ? '★' : '☆'}</button>`).join('')}</div>`).join('');
    const R = me.map((v, i) => [v, i]).filter(q => q[0]), sim = U.map(([n, r]) => { const a = R.map(q => q[0] - 3), b = R.map(q => r[q[1]] - 3), d = Math.hypot(...a) * Math.hypot(...b); return d ? sum(a.map((v, i) => v * b[i])) / d : 0; }), w = softmax(sim, .35), P = [4, 5].map(f => sum(U.map((u, i) => u[1][f] * w[i])));
    res.innerHTML = [4, 5].map((f, i) => `<div><span>${F[f]}</span><i><u style="width:${P[i] * 20}%;background:${i ? B : A}"></u></i><b>${fx(P[i], 1)} ★</b></div>`).join('');
    const t = sim.indexOf(Math.max(...sim)); k.out(R.length ? `Most like you: <b>${U[t][0]}</b> (similarity ${fx(sim[t], 2)}). So we show you <b>${F[P[0] >= P[1] ? 4 : 5]}</b> first.` : 'No stars yet: we know nothing about you. This is the cold start problem.');
  };
  box.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; const f = +b.dataset.f, v = +b.dataset.s; me[f] = me[f] === v ? 0 : v; draw(); }); draw();
}

export function forecast(host) {
  const k = kit(host, 'Ice cream next year', 'Three years of sales. Pick a method and compare its forecast (orange) with what really happened (dashed).'), s = k.svg(330, 210), r = rnd(5), V = range(48).map(i => 30 + i * .62 + 16 * Math.sin((i - 3) / 12 * 2 * Math.PI) + gauss(r) * 2.6), p = plane({ h: 210, x: [0, 47], y: [0, 86], l: 8, r: 8, t: 12, b: 22, xs: [[0, 'year 1'], [12, 'year 2'], [24, 'year 3'], [36, 'year 4']] });
  const past = V.slice(0, 36), gr = (mean(past.slice(24)) - mean(past.slice(0, 12))) / 24, M = [['Same as last month', () => past[35], 'It just repeats the last value. Always try this first: it is the baseline.'], ['Average of 6 months', () => mean(past.slice(-6)), 'Smooth, but it knows nothing about summer.'], ['Same month last year', i => past[24 + i], 'It knows the seasons, but not that the shop is growing.'], ['Season + growth', i => mean([0, 1, 2].map(y => past[y * 12 + i] + gr * (3 - y) * 12)), 'Trend and season together. This is what good forecasting tools do.']];
  const show = n => { const f = range(12).map(M[n][1]), L = (a, o) => a.map((v, i) => `${p.X(i + o).toFixed(1)} ${p.Y(v).toFixed(1)}`).join('L'), e = mean(f.map((v, i) => Math.abs(v - V[36 + i]))); s.innerHTML = `<rect x="${p.X(35.5)}" y="0" width="${322 - p.X(35.5)}" height="188" fill="var(--c2s)" opacity=".55"/>` + p.base + `<path d="M${L(past, 0)}" fill="none" stroke="${A}" stroke-width="2.500"/><path d="M${L(V.slice(35), 35)}" fill="none" stroke="var(--ink2)" stroke-width="2" stroke-dasharray="5 4"/><path d="M${L(f, 36)}" fill="none" stroke="${B}" stroke-width="3.500"/>`; k.out(`Average miss: <b>${fx(e, 1)}</b> boxes a month.<br>${M[n][2]}`); };
  k.choose(M.map(m => m[0]), 0, show); show(0);
}

export function pickmodel(host) {
  const k = kit(host, 'Which model first?', 'Answer three questions, as you would in a real project.'), Q = [['What is your data?', ['Table', 'Images', 'Text']], ['What do you want?', ['A number', 'A class', 'Groups, no labels']], ['What matters more?', ['Best score', 'Easy to explain']]], a = [0, 1, 0], box = k.add('<div></div>');
  const say = () => { const [d, w, m] = a; if (d === 1) return w === 2 ? ['Embeddings + k-means', 'Turn each picture into a vector with a ready-made network, then cluster the vectors.'] : ['A pre-trained CNN or vision transformer, fine-tuned', m ? 'Add a heat map (Grad-CAM) that shows where the network looked.' : 'Hardly anyone trains from zero. A few hundred pictures per class can be enough.']; if (d === 2) return w === 2 ? ['Text embeddings + clustering', 'Then let an LLM give each group a name.'] : m ? ['TF-IDF + logistic regression', 'You can read which words count. Fast, cheap and surprisingly strong.'] : ['A fine-tuned small transformer or an LLM with a good prompt', 'Try the prompt first. Fine-tune when you have enough examples or need it cheap and fast.']; if (w === 2) return ['k-means, then DBSCAN', 'Scale the columns first. Look at the groups with a person who knows the customers.']; if (m) return w ? ['Logistic regression, or a small tree', 'Every weight can be explained to a customer or a judge.'] : ['Linear regression', 'Each weight says how much the answer changes.']; return ['Gradient boosting (XGBoost, LightGBM)', 'Still very hard to beat on tables. Start with logistic or linear regression as a baseline.']; };
  const draw = () => { box.innerHTML = Q.map(([q, o], i) => `<p style="font-weight:700;margin:${i ? 12 : 0}px 0 6px">${q}</p><div class="bt" style="margin:0">${o.map((t, j) => `<button data-q="${i}" data-o="${j}" class="${a[i] === j ? 'on' : ''}" aria-pressed="${a[i] === j}">${t}</button>`).join('')}</div>`).join(''); const [t, w] = say(); k.out(`Start with: <b>${t}</b><br>${w}`); };
  box.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { a[+b.dataset.q] = +b.dataset.o; draw(); } }); draw();
}
/* a real, small t-SNE: 48 points from 8 dimensions, about 350 steps */
export function tsne(host) {
  const k = kit(host, 'Friends pull, strangers push', '48 points with 8 numbers each, from four groups. Watch how a flat map appears.'), s = k.svg(330, 250), r = rnd(12), n = 48; let per = 12, run = null;
  const C = range(4).map(() => range(8).map(() => gauss(r) * 2.3)), S = [.35, 1, .5, .8], G = range(n).map(i => i % 4), H = G.map(g => C[g].map(v => v + gauss(r) * S[g])), D = H.map(a => H.map(b => sum(a.map((v, i) => (v - b[i]) ** 2))));
  const probs = () => { const P = D.map((d, i) => { let lo = 0, hi = 1e4, b = 1, p; for (let t = 0; t < 40; t++) { p = d.map((v, j) => (j === i ? 0 : Math.exp(-v * b))); const z = sum(p) || 1e-12; p = p.map(v => v / z); const h = Math.exp(-sum(p.map(v => (v > 1e-12 ? v * Math.log(v) : 0)))); if (h > per) { lo = b; b = hi > 9e3 ? b * 2 : (b + hi) / 2; } else { hi = b; b = (b + lo) / 2; } } return p; }); return P.map((p, i) => p.map((v, j) => Math.max((v + P[j][i]) / (2 * n), 1e-9))); };
  const mark = (g, x, y) => (g === 0 ? dot(x, y, D3[0], 6) : g === 1 ? sq(x, y, D3[1], 5.5) : g === 2 ? `<path d="M${x} ${y - 7}L${x + 7} ${y + 5.5}H${x - 7}z" fill="${D3[2]}" stroke="var(--ground)" stroke-width="1.500"/>` : `<path d="M${x} ${y - 7.5}L${x + 7} ${y}L${x} ${y + 7.5}L${x - 7} ${y}z" fill="${D3[3]}" stroke="var(--ground)" stroke-width="1.500"/>`);
  const show = Y => { const m = Math.max(4, ...Y.flat().map(Math.abs)) * 1.12; s.innerHTML = Y.map((y, i) => mark(G[i], 165 + y[0] / m * 160, 125 + y[1] / m * 120)).join(''); };
  const go = () => {
    run?.stop(); const P = probs(), Y = range(n).map(() => [gauss() * .6, gauss() * .6]), V = range(n).map(() => [0, 0]); let it = 0;
    run = k.loop(() => { for (let q = 0; q < 3; q++) { it++; const ex = it < 70 ? 4 : 1, W = Y.map((a, i) => Y.map((b, j) => (i === j ? 0 : 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)))), Z = sum(W.map(sum)); Y.forEach((a, i) => { let gx = 0, gy = 0; for (let j = 0; j < n; j++) if (j !== i) { const f = (ex * P[i][j] - W[i][j] / Z) * W[i][j]; gx += f * (a[0] - Y[j][0]); gy += f * (a[1] - Y[j][1]); } const mo = it < 100 ? .5 : .8; V[i][0] = mo * V[i][0] - 28 * gx; V[i][1] = mo * V[i][1] - 28 * gy; }); Y.forEach((a, i) => { a[0] += V[i][0]; a[1] += V[i][1]; }); const cx = mean(Y.map(a => a[0])), cy = mean(Y.map(a => a[1])); Y.forEach(a => { a[0] -= cx; a[1] -= cy; }); }
      show(Y); k.out(it < 360 ? `Step ${it} of 360` : `Done. ${per < 5 ? 'With so few friends per point, the groups break into crumbs that mean nothing.' : 'Four islands. In truth the round group is three times tighter than the square one. The map does not show that reliably. Make it again and compare.'}`); return it < 360; });
  };
  k.slider('Friends per point (perplexity)', 2, 15, 1, per, v => { per = v; }); k.buttons([['Make the map', go, 'pri']]); show(range(n).map(() => [gauss(r), gauss(r)])); k.out('A random cloud. Shapes show the four real groups, the method does not know them.');
}
export { el };
