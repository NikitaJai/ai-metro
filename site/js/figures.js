// The pictures inside lessons, drawn from the short !lines in the lesson files.
import { esc, rich } from './util.js';

const num = x => (Math.abs(x) >= 1000 ? x.toLocaleString('en-US') : String(x));

const F = {
  flow({ d }) {
    const h = !document.documentElement.classList.contains('bigtext') && d.length <= 4 && d.every(x => x.length <= 12) && d.join('').length <= 34;
    return `<ol class="flow ${h ? 'h' : 'v'}">${d.map(x => `<li><span>${rich(x)}</span></li>`).join('')}</ol>`;
  },
  loop({ d }) {
    return `<div class="loop"><ol class="flow v">${d.map(x => `<li><span>${rich(x)}</span></li>`).join('')}</ol><div class="ret" aria-label="and back to the start"><svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M12 1L2 7l10 6z" fill="currentColor"/></svg><b>again</b></div></div>`;
  },
  bars({ t, d, max, u = '' }) {
    const m = max || Math.max(...d.map(x => x[1]));
    return `${t ? `<p class="fig-t">${rich(t)}</p>` : ''}<div class="bars" role="table">${d.map(([a, v]) => `<div role="row"><span role="cell">${rich(a)}</span><i role="presentation"><u style="width:${Math.max(1.2, v / m * 100)}%"></u></i><b role="cell">${num(v)}${esc(u)}</b></div>`).join('')}</div>`;
  },
  vs({ d }) {
    return `<div class="vs">${d.map(([t, xs]) => `<div><h4>${rich(t)}</h4><ul>${xs.map(x => `<li>${rich(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  },
  table({ d }) {
    return `<div class="scroll"><table><thead><tr>${d[0].map(x => `<th>${rich(x)}</th>`).join('')}</tr></thead><tbody>${d.slice(1).map(r => `<tr>${r.map(x => `<td>${rich(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  },
  formula({ x, d }) {
    return `<p class="fx ${x.length > 34 ? 's' : ''}">${rich(x)}</p>${d.length ? `<dl class="fx-l">${d.map(([a, b]) => `<div><dt>${rich(a)}</dt><dd>${rich(b)}</dd></div>`).join('')}</dl>` : ''}`;
  },
  stack({ d }) {
    return `<ol class="stk">${d.map(([a, b]) => `<li><b>${rich(a)}</b>${b ? `<span>${rich(b)}</span>` : ''}</li>`).join('')}</ol>`;
  },
  nest({ d }) {
    const rec = i => { if (i >= d.length) return ''; const [a, ...b] = d[i].split(':'); return `<div class="nst n${i}"><p><b>${rich(a.trim())}</b>${b.length ? ` ${rich(b.join(':').trim())}` : ''}</p>${rec(i + 1)}</div>`; };
    return rec(0);
  },
  time({ d }) {
    return `<ol class="tml">${d.map(([a, b]) => `<li><b>${rich(a)}</b><span>${rich(b)}</span></li>`).join('')}</ol>`;
  },
  grid({ d, t }) {
    const v = d.flat().map(Number), ok = v.every(x => !Number.isNaN(x)), m = ok ? Math.max(...v.map(Math.abs)) || 1 : 1;
    return `<div class="mat" style="--n:${d[0].length}">${d.flat().map(c => { const k = ok ? Math.round(Math.abs(+c) / m * 78) : 0; return `<span ${ok ? `style="--k:${k}%" class="${k > 48 ? 'hi' : ''}"` : ''}>${esc(c)}</span>`; }).join('')}</div>${t ? `<p class="fig-t c">${rich(t)}</p>` : ''}`;
  },
  net({ d, t }) {
    const W = 320, H = 190, X = i => 34 + i * (W - 68) / Math.max(1, d.length - 1), Y = (n, j) => H / 2 + (j - (n - 1) / 2) * Math.min(38, (H - 30) / n);
    let s = '';
    d.forEach((n, i) => { if (i) for (let a = 0; a < d[i - 1]; a++) for (let b = 0; b < n; b++) s += `<path d="M${X(i - 1)} ${Y(d[i - 1], a)}L${X(i)} ${Y(n, b)}"/>`; });
    let c = '';
    d.forEach((n, i) => { for (let j = 0; j < n; j++) c += `<circle cx="${X(i)}" cy="${Y(n, j)}" r="10" fill="${i === 0 ? 'var(--c1)' : i === d.length - 1 ? 'var(--c2)' : 'var(--c3)'}"/>`; });
    return `<svg class="plt" viewBox="0 0 ${W} ${H}" role="img" aria-label="A network with layers of ${d.join(', ')} neurons"><g stroke="var(--ink2)" stroke-opacity=".4" stroke-width="1.200">${s}</g><g stroke="var(--panel)" stroke-width="2.500">${c}</g></svg>${t ? `<p class="fig-t c">${rich(t)}</p>` : ''}`;
  },
  chat({ d }) {
    return `<div class="chat">${d.map(([w, x]) => { const me = /^(you|user)$/i.test(w); return `<div class="${me ? 'me' : 'it'}"><small>${esc(w)}</small><p>${rich(x)}</p></div>`; }).join('')}</div>`;
  },
  big({ x, t }) { return `<p class="big">${rich(x)}</p><p class="fig-t c">${rich(t)}</p>`; },
  plot({ n, t }) { return (P[n] ? plot(P[n]) : `<p>${esc(n)}?</p>`) + (t ? `<p class="fig-t c">${rich(t)}</p>` : ''); },
};

/* ---- line drawings of well-known curves ---- */
const seq = (a, b, k = 60) => Array.from({ length: k + 1 }, (_, i) => a + (b - a) * i / k);
const sig = x => 1 / (1 + Math.exp(-x));
const P = {
  sigmoid: { x: [-6, 6], y: [0, 1], xt: 'input', yl: [[0, '0'], [.5, '0.5'], [1, '1']], c: [{ f: sig }] },
  tanh: { x: [-4, 4], y: [-1, 1], xt: 'input', yl: [[-1, '−1'], [0, '0'], [1, '1']], c: [{ f: Math.tanh }] },
  relu: { x: [-4, 4], y: [0, 4], xt: 'input', yl: [[0, '0'], [2, '2'], [4, '4']], c: [{ f: x => Math.max(0, x) }] },
  bell: { x: [-3.4, 3.4], y: [0, 1.05], area: 1, xl: [[-2, '−2 sd'], [-1, '−1 sd'], [0, 'mean'], [1, '+1 sd'], [2, '+2 sd']], c: [{ f: x => Math.exp(-x * x / 2) }] },
  loss: { x: [0, 10], y: [0, 1], xt: 'training time', yt: 'loss', c: [{ f: x => .08 + .86 * Math.exp(-x * .55) + .012 * Math.sin(x * 9) * Math.exp(-x * .2) }] },
  overfit: { x: [0, 10], y: [0, 1], xt: 'training time', yt: 'error', c: [{ f: x => .05 + .85 * Math.exp(-x * .42), n: 'training' }, { f: x => .16 + .78 * Math.exp(-x * .6) + .0062 * Math.max(0, x - 3.2) ** 2, n: 'new data' }], v: [[5, 'stop here']] },
  bias: { x: [0, 10], y: [0, 1], xt: 'model complexity', yt: 'error', c: [{ f: x => .9 * Math.exp(-x * .45), n: 'bias' }, { f: x => .02 + .0085 * x * x, n: 'variance' }, { f: x => .06 + .9 * Math.exp(-x * .45) + .0085 * x * x, n: 'total' }] },
  rates: { x: [0, 10], y: [0, 1], xt: 'steps', yt: 'loss', c: [{ f: x => .95 - .035 * x, n: 'too small' }, { f: x => .06 + .88 * Math.exp(-x * .6), n: 'just right' }, { f: x => Math.min(.99, .5 + .06 * x + .1 * Math.sin(x * 3)), n: 'too big' }] },
  power: { x: [0, 10], y: [0, 1], xt: 'more data, parameters and compute', yt: 'loss', c: [{ f: x => .16 + .76 * (1 + x) ** -.62 }] },
  explog: { x: [0, 4], y: [0, 8], xt: 'input', c: [{ f: x => Math.exp(x * .75) - .4, n: 'exponential' }, { f: x => Math.max(0, Math.log(x + .05) * 1.4 + 1.6), n: 'log' }] },
  roc: { x: [0, 1], y: [0, 1], xt: 'false alarms', yt: 'caught', yl: [[0, '0'], [1, '1']], xl: [[1, '1']], c: [{ f: x => x ** .22, n: 'good model' }, { f: x => x, n: 'guessing', dash: 1 }] },
  cosine: { x: [0, 10], y: [0, 1.05], xt: 'training time', yt: 'learning rate', c: [{ f: x => x < 1 ? x : .5 + .5 * Math.cos((x - 1) / 9 * Math.PI) }] },
  epsilon: { x: [0, 10], y: [0, 1.05], xt: 'games played', yt: 'share of random moves', c: [{ f: x => .05 + .95 * Math.exp(-x * .42) }] },
  season: { x: [0, 12], y: [0, 1], xt: 'months', yt: 'sales', c: [{ f: x => .22 + .042 * x + .13 * Math.sin(x * 2.1) }] },
  tail: { x: [0, 10], y: [0, 1.05], xt: 'items, most popular first', yt: 'sales', area: 1, c: [{ f: x => (1 + x) ** -1.25 }] },
  hype: { x: [0, 10], y: [0, 1], xt: 'servers busy', yt: 'waiting time', c: [{ f: x => Math.min(.99, .05 / (1.05 - x / 10)) }] },
};
function plot(p) {
  const W = 330, H = 200, l = p.yl ? 34 : 24, r = 12, t = 14, b = 34;
  const X = v => l + (v - p.x[0]) / (p.x[1] - p.x[0]) * (W - l - r), Y = v => H - b - (v - p.y[0]) / (p.y[1] - p.y[0]) * (H - t - b);
  const col = ['var(--c1)', 'var(--c2)', 'var(--c3)'];
  let s = `<path d="M${l} ${Y(Math.max(p.y[0], Math.min(0, p.y[1])))}H${W - r}" stroke="var(--axis)"/>`;
  for (const [v, x] of p.yl || []) s += `<path d="M${l} ${Y(v)}H${W - r}" stroke="var(--rule)"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${x}</text>`;
  for (const [v, x] of p.xl || []) s += `<text x="${X(v)}" y="${H - b + 16}" text-anchor="middle">${x}</text>`;
  for (const [v, x] of p.v || []) s += `<path d="M${X(v)} ${t}V${H - b}" stroke="var(--ink2)" stroke-width="1.500" stroke-dasharray="6 4"/><text x="${X(v) + 6}" y="${t + 10}">${x}</text>`;
  p.c.forEach((c, i) => {
    const pts = seq(p.x[0], p.x[1], 120).map(x => `${X(x).toFixed(1)} ${Y(Math.max(p.y[0], Math.min(p.y[1], c.f(x)))).toFixed(1)}`);
    if (p.area) s += `<path d="M${pts.join('L')}L${X(p.x[1])} ${Y(p.y[0])}L${X(p.x[0])} ${Y(p.y[0])}z" fill="${col[i]}" opacity=".14"/>`;
    s += `<path d="M${pts.join('L')}" fill="none" stroke="${c.dash ? 'var(--ink2)' : col[i]}" stroke-width="${c.dash ? 1.5 : 2.6}" ${c.dash ? 'stroke-dasharray="6 4"' : ''} stroke-linejoin="round"/>`;
  });
  if (p.xt) s += `<text x="${(l + W - r) / 2}" y="${H - 5}" text-anchor="middle">${p.xt} →</text>`;
  if (p.yt) s += `<text x="${l + 2}" y="${t - 3}">↑ ${p.yt}</text>`;
  const leg = p.c.filter(c => c.n).length > 1 ? `<p class="leg">${p.c.map((c, i) => `<span><i style="background:${c.dash ? 'var(--ink2)' : col[i]}"></i>${c.n}</span>`).join('')}</p>` : '';
  return `<svg class="plt" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc((p.yt || '') + ' ' + (p.xt || ''))}">${s}</svg>${leg}`;
}

/* ---- code with a little colour ---- */
const KW = { py: /\b(def|return|if|elif|else|for|while|in|not|and|or|import|from|as|class|with|try|except|raise|lambda|None|True|False|yield|async|await|pass|break|continue|is)\b/, sql: /\b(SELECT|FROM|WHERE|GROUP|BY|ORDER|HAVING|JOIN|LEFT|RIGHT|INNER|ON|AS|COUNT|SUM|AVG|MIN|MAX|DISTINCT|LIMIT|AND|OR|NOT|IN|OVER|PARTITION|DESC|ASC|CREATE|TABLE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|INDEX|CASE|WHEN|THEN|ELSE|END|WITH|NULL|IS|LIKE|BETWEEN|UNION|PRIMARY|KEY|REFERENCES|INTEGER|TEXT|REAL|RANK|ROW_NUMBER|LAG|BEGIN|COMMIT|ROLLBACK)\b/i };
export function codeHTML(src, lang = 'py') {
  const kw = KW[lang] || (lang === 'sh' ? /\b(git|docker|pip|cd|python|uvicorn|curl)\b/ : /$^/);
  const com = lang === 'sql' ? '--[^\\n]*' : '#[^\\n]*';
  const re = new RegExp(`(${lang === 'json' ? '$^' : com})|("""[\\s\\S]*?"""|f?"(?:[^"\\\\\\n]|\\\\.)*"|f?'(?:[^'\\\\\\n]|\\\\.)*')|(\\b\\d+(?:\\.\\d+)?(?:e-?\\d+)?\\b)|([A-Za-z_][A-Za-z_0-9]*)`, 'g');
  let out = '', at = 0;
  for (const m of src.matchAll(re)) {
    out += esc(src.slice(at, m.index)); at = m.index + m[0].length;
    const c = m[1] ? 'cm' : m[2] ? 'st' : m[3] ? 'nu' : kw.test(m[4]) && kw.exec(m[4])[0].length === m[4].length ? 'kw' : src[at] === '(' ? 'fn' : '';
    out += c ? `<i class="${c}">${esc(m[0])}</i>` : esc(m[0]);
  }
  return out + esc(src.slice(at));
}

export const figure = b => `<figure class="fig f-${b.f}">${(F[b.f] || (() => ''))(b)}</figure>`;
