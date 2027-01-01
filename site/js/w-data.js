// Things to play with on the Data line.
import { kit, el, esc, clamp, fx, pct, big, range, mean, plane, rnd, dot, txt } from './kit.js';

// find the six problems in a small table
export function spot(host) {
  const k = kit(host, 'Find the dirty data', 'Six cells are wrong or suspicious. Tap them.');
  const H = ['name', 'city', 'age', 'joined'], R = [['Asha', 'Pune', '29', '2025-03-01'], ['Ravi', 'Delhi', '34', '2025-03-04'], ['Meera', 'delhi ', '31', '2025-03-09'], ['Ravi', 'Delhi', '34', '2025-03-04'], ['Kabir', '', '41', '2025-04-02'], ['Zoya', 'Pune', '230', '2025-04-11'], ['Dev', 'Mumbai', '−3', '2025-05-06'], ['Isha', 'Pune', '27', '2025-13-02']];
  const BAD = { '2.1': 'Small letter and a space at the end. For the computer, “delhi ” and “Delhi” are two different cities.', '3.0': 'The same Ravi, the same day, again. A double row counts twice.', '4.1': 'Empty. Is it unknown, or did the form break? Ask before you fill it.', '5.2': '230 years old? Probably 23, with one zero too many.', '6.2': 'Nobody is −3. Often a code for “unknown” hides in such numbers.', '7.3': 'There is no month 13. Day and month are swapped, or it is a typing error.' };
  const found = new Set(), t = k.add('<div style="background:var(--ground);border-radius:10px;overflow:hidden"></div>');
  const draw = msg => {
    t.innerHTML = `<table style="table-layout:fixed;font-size:14px"><tr>${H.map((h, i) => `<th style="${i === 3 ? 'width:32%' : i === 2 ? 'width:17%' : ''}">${h}</th>`).join('')}</tr>${R.map((r, i) => `<tr>${r.map((c, j) => `<td style="padding:0"><button data-c="${i}.${j}" style="width:100%;min-height:40px;padding:0 9px;${found.has(`${i}.${j}`) ? 'background:var(--c2s);font-weight:700' : ''}">${esc(c) || '&nbsp;'}</button></td>`).join('')}</tr>`).join('')}</table>`;
    k.out(`<b>${found.size} of 6</b> found. ${msg || ''}`);
  };
  t.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; let c = b.dataset.c; if (c[0] === '3') c = '3.0'; if (BAD[c]) { found.add(c); draw(BAD[c] + (found.size === 6 ? ' <b>All found!</b> This is half the work of a data scientist.' : '')); } else draw('That one looks fine.'); });
  draw();
}

export function onehot(host) {
  const k = kit(host, 'Turn cities into numbers', 'A model can only calculate. Compare two ways.'), C = ['Pune', 'Delhi', 'Mumbai', 'Goa'], who = [['Asha', 0], ['Ravi', 1], ['Kabir', 2], ['Meera', 0], ['Zoya', 3]]; let m = 0;
  const box = k.add('<div style="background:var(--ground);border-radius:10px;overflow:hidden"></div>');
  const draw = () => {
    box.innerHTML = `<table style="font-size:14.5px"><tr>${m ? '' : '<th>name</th>'}<th>city</th>${m ? C.map(c => `<th style="text-align:center">${c}</th>`).join('') : '<th>city code</th>'}</tr>${who.map(([n, c]) => `<tr>${m ? '' : `<td>${n}</td>`}<td>${C[c]}</td>${m ? C.map((_, j) => `<td style="text-align:center;font-weight:700;${j === c ? 'background:var(--c1s)' : 'color:var(--ink2);font-weight:500'}">${j === c ? 1 : 0}</td>`).join('') : `<td style="font-weight:700">${c}</td>`}</tr>`).join('')}</table>`;
    k.out(m ? '<b>One-hot:</b> one column per city, exactly one 1 in each row. No city is bigger than another. With 5,000 cities you would get 5,000 columns, so then we use other tricks.' : '<b>Just numbers:</b> short, but dangerous. The model now thinks Goa (3) is more than Delhi (1), and that Delhi lies between Pune and Mumbai. That is nonsense.');
  };
  k.choose(['Just numbers', 'One-hot'], 0, i => { m = i; draw(); }); draw();
}

export function scale(host) {
  const k = kit(host, 'Who is most like you?', 'Drag the orange dot: that is you. The line goes to the most similar customer.'), r = rnd(12), P = range(16).map(() => [22 + r() * 40, 20 + r() * 180]); let me = [30, 100], on = 0;
  const s = k.svg(330, 230), p = plane({ h: 230, x: [18, 66], y: [0, 215], l: 38, r: 10, t: 16, b: 30, xs: [20, 30, 40, 50, 60], ys: [0, 50, 100, 150, 200], xt: 'age', yt: 'income in thousands' });
  const draw = () => {
    const D = P.map(q => (on ? Math.hypot((q[0] - me[0]) / 12, (q[1] - me[1]) / 52) : Math.hypot(q[0] - me[0], (q[1] - me[1]) * 1000))), n = D.indexOf(Math.min(...D)), q = P[n];
    s.innerHTML = p.base + `<path d="M${p.X(me[0])} ${p.Y(me[1])}L${p.X(q[0])} ${p.Y(q[1])}" stroke="var(--ink)" stroke-width="2.500" stroke-dasharray="6 4"/>` + P.map((a, i) => dot(p.X(a[0]), p.Y(a[1]), 'var(--c1)', i === n ? 9 : 6)).join('') + `<circle cx="${p.X(me[0])}" cy="${p.Y(me[1])}" r="19" fill="var(--c2)" opacity=".17"/>` + dot(p.X(me[0]), p.Y(me[1]), 'var(--c2)', 9);
    k.out(`You: ${fx(me[0], 0)} years, ${fx(me[1], 0)},000. Most similar: <b>${fx(q[0], 0)} years, ${fx(q[1], 0)},000</b>.<br>${on ? 'Scaled: both count about the same.' : 'Not scaled: 1,000 rupees count a thousand times more than one year. Age is ignored.'}`);
  };
  k.drag(s, (x, y) => { me = [clamp(p.ix(x), 20, 64), clamp(p.iy(y), 8, 208)]; draw(); });
  k.choose(['Raw numbers', 'Scaled'], 0, i => { on = i; draw(); }); draw();
}

export function split(host) {
  const k = kit(host, 'Cut the data in two', '100 photos: the first 60 are cats (blue), the rest dogs (orange). The model learns from the left part and is tested on the right.'), s = k.svg(330, 128); let cut = 80, o = range(100);
  const draw = () => {
    s.innerHTML = o.map((v, i) => { const x = 14 + (i % 20) * 16, y = 18 + Math.floor(i / 20) * 23, c = v < 60 ? 'var(--c1)' : 'var(--c2)'; return i < cut ? dot(x, y, c, 6.5) : `<rect x="${x - 9}" y="${y - 10}" width="18" height="20" rx="4" fill="var(--ink)" opacity=".16"/>` + dot(x, y, c, 6.5); }).join('');
    const sh = a => a.filter(v => v < 60).length / (a.length || 1), a = sh(o.slice(0, cut)), b = sh(o.slice(cut)), off = Math.abs(a - b);
    k.out(`Learning part: ${cut} photos, <b>${pct(a)}</b> cats. Test part (grey boxes): ${100 - cut} photos, <b>${pct(b)}</b> cats.<br>${off > .3 ? 'Bad cut: the test is a different world. Shuffle first.' : 100 - cut < 10 ? 'The test is tiny, so its result will be mostly luck.' : cut < 50 ? 'The model gets little to learn from.' : 'A fair cut.'}`);
  };
  k.slider('Photos for learning', 40, 95, 5, 80, v => { cut = v; draw(); }, v => v + '%');
  k.buttons([['Shuffle', () => { for (let i = 99; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } draw(); }, 'pri'], ['Sorted again', () => { o = range(100); draw(); }]]); draw();
}

export function lazy(host) {
  const k = kit(host, 'The lazy model', '1,000 payments, 10 of them are fraud. Which model would you buy?');
  const M = [['Always says “fine”', 0, 0], ['Rings all the time', 10, 400], ['A real model', 8, 24]]; const box = k.add('<div class="bars"></div>');
  const show = i => {
    const [, tp, fp] = M[i], acc = (tp + 990 - fp) / 1000;
    box.innerHTML = [['Accuracy', acc, 'var(--c1)'], ['Frauds caught', tp / 10, 'var(--c2)'], ['Alarms that were right', tp + fp ? tp / (tp + fp) : 0, 'var(--c3)']].map(([n, v, c]) => `<div role="row"><span>${n}</span><i><u style="width:${Math.max(.8, v * 100)}%;background:${c}"></u></i><b>${pct(v, v > .9 && v < 1 ? 1 : 0)}</b></div>`).join('');
    k.out(['99% accuracy, and completely useless. It has never found a single fraud.', `It finds every fraud, but ${big(fp)} honest customers are angry.`, 'Less accuracy than the lazy one, yet the only one worth money. It finds 8 of 10 frauds, and only 24 honest customers get a wrong alarm.'][i]);
  };
  k.choose(M.map(m => m[0]), 0, show); show(0);
}
export { el, mean, txt };
