// Things to play with on the Start line.
import { kit, el, esc, dot, sq, txt, clamp, fx, range, sum, mean, plane } from './kit.js';

// AI, ML, DL, GenAI: circles inside circles
export function nest(host) {
  const k = kit(host, 'Tap a circle', 'Each circle sits inside a bigger one.');
  const I = [
    ['AI', 'Any machine that does something that seems smart. A chess program with fixed rules counts too.', 'Google Maps finding a route'],
    ['Machine learning', 'AI that learns from examples instead of fixed rules.', 'A bank model that spots strange payments'],
    ['Deep learning', 'Machine learning with big neural networks that have many layers.', 'Your phone unlocking when it sees your face'],
    ['Generative AI', 'Deep learning that makes new text, pictures, sound or code.', 'ChatGPT or Claude writing an email'],
  ];
  const s = k.svg(330, 300, 'Four circles, one inside the other: AI, machine learning, deep learning, generative AI');
  const R = [[165, 150, 146], [165, 172, 118], [165, 196, 88], [165, 222, 56]], F = ['22%', '42%', '66%', '100%'];
  const show = n => {
    s.innerHTML = R.map(([x, y, r], i) => `<g data-i="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${r}" fill="color-mix(in srgb,var(--c1) ${F[i]},var(--ground))" stroke="${i === n ? 'var(--ink)' : 'var(--ground)'}" stroke-width="${i === n ? 4 : 2}"/><text class="k" x="${x}" y="${y - r + (i === 3 ? 60 : 23)}" text-anchor="middle" style="font-size:15px;${i > 1 ? 'fill:#fff' : ''}">${I[i][0]}</text></g>`).join('');
    k.out(`<b>${I[n][0]}.</b> ${I[n][1]}<br><span class="muted">Example: ${I[n][2]}.</span>`);
  };
  s.addEventListener('click', e => { const g = e.target.closest('[data-i]'); if (g) show(+g.dataset.i); });
  show(0);
}

// fixed rules against learning from examples, on spam messages
export function rules(host) {
  const k = kit(host, 'Rules or learning?', 'Switch on rules to catch spam. Watch which messages slip through or get blocked by mistake.');
  const M = [
    ['You won a FREE iPhone, click now', 1], ['Free for lunch today?', 0], ['Your parcel is waiting, pay ₹20 at this link', 1], ['Mum: call me when you win your match!', 0],
    ['F.R.E.E recharge for you', 1], ['Here is the link to our photos', 0], ['Bank: your account closes today, send OTP', 1], ['Your OTP is 4821. Do not share it', 0],
  ];
  const RULE = [['has “free”', t => /free/i.test(t)], ['has “win/won”', t => /\bw[io]n/i.test(t)], ['has “link/click”', t => /link|click/i.test(t)], ['has “OTP”', t => /otp/i.test(t)]];
  const on = new Set(), list = k.add('<div style="display:grid;gap:6px"></div>');
  const b = k.buttons([...RULE.map(([n], i) => [n, () => { on.has(i) ? on.delete(i) : on.add(i); ml = false; draw(); }]), ['Let it learn', () => { ml = !ml; on.clear(); draw(); }, '']]);
  let ml = false;
  const draw = () => {
    let miss = 0, bad = 0;
    list.innerHTML = M.map(([t, spam]) => { const c = ml ? !!spam : [...on].some(i => RULE[i][1](t)), ok = c === !!spam; if (!ok) spam ? miss++ : bad++; return `<div style="display:flex;gap:9px;align-items:center;background:var(--ground);border-radius:9px;padding:7px 10px;font-size:.92em;line-height:1.25;${c ? 'opacity:.62;text-decoration:line-through' : ''}"><span style="flex:1">${esc(t)}</span><b style="font-size:.86em;color:${ok ? 'var(--good)' : 'var(--bad)'};white-space:nowrap">${ok ? (spam ? 'caught' : 'fine') : spam ? 'missed' : 'wrongly blocked'}</b></div>`; }).join('');
    b.forEach((x, i) => { const y = i < 4 ? on.has(i) : ml; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); });
    k.out(ml ? 'The model has seen thousands of marked messages. It weighs <b>all words together</b>, so “free for lunch” passes and “F.R.E.E recharge” does not. In real life it still makes some mistakes.' : on.size ? `<b>${miss}</b> spam missed, <b>${bad}</b> good message${bad === 1 ? '' : 's'} blocked. ${miss + bad ? 'Every new rule fixes one thing and breaks another.' : 'Perfect? Try to find it with rules alone.'}` : 'No rules yet: all spam gets through.');
  };
  draw();
}

// teach a tiny model: mango or lemon, from weight and sweetness
export function teach(host) {
  const k = kit(host, 'Teach a machine', 'Pick a fruit, then tap the chart to give examples. The colours show what the machine would now say.');
  let cls = 0; const D = [], p = plane({ w: 330, h: 240, x: [0, 100], y: [0, 100], l: 14, b: 24, t: 20, xt: 'heavier', yt: 'sweeter', grid: false });
  k.choose(['Mango', 'Lemon'], 0, i => { cls = i; });
  const s = k.svg(330, 240, 'Chart of fruit by weight and sweetness');
  const N = 22;
  const say = (x, y) => { // the three nearest examples decide
    const d = D.map(q => [(q[0] - x) ** 2 + (q[1] - y) ** 2, q[2]]).sort((a, b) => a[0] - b[0]).slice(0, 3); return d.length ? mean(d.map(z => z[1])) : .5;
  };
  const draw = () => {
    const both = new Set(D.map(d => d[2])).size > 1; let g = '';
    if (both) for (const i of range(N)) for (const j of range(16)) { const x = (i + .5) / N * 100, y = (j + .5) / 16 * 100, v = say(x, y); g += `<rect x="${p.X(i / N * 100).toFixed(1)}" y="${p.Y((j + 1) / 16 * 100).toFixed(1)}" width="${(306 / N + .5).toFixed(1)}" height="${(196 / 16 + .5).toFixed(1)}" fill="${v > .5 ? 'var(--c1s)' : 'var(--c2s)'}"/>`; }
    s.innerHTML = g + p.base + D.map(([x, y, c]) => (c ? sq : dot)(p.X(x), p.Y(y), c ? 'var(--c1)' : 'var(--c2)', 7)).join('');
    const n = [0, 1].map(c => D.filter(d => d[2] === c).length);
    k.out(!D.length ? 'Mangoes are heavier and sweeter. Lemons are light and sour. Tap a few of each.' : !both ? `${D.length} example${D.length > 1 ? 's' : ''}. Now give it the other fruit too. With one kind only, it cannot learn a difference.` : `Learned from <b>${n[0]}</b> mango${n[0] === 1 ? '' : 'es'} and <b>${n[1]}</b> lemon${n[1] === 1 ? '' : 's'}. Orange area: it says mango. Blue area: it says lemon. ${D.length > 7 ? 'You wrote no rule at all. The examples did it.' : 'Add more and watch the border move.'}`);
  };
  k.drag(s, (x, y, ph) => { if (ph !== 'down') return; D.push([clamp(p.ix(x), 2, 98), clamp(p.iy(y), 2, 98), cls]); if (D.length > 40) D.shift(); draw(); });
  k.buttons([['Give me examples', () => { D.length = 0; [[70, 78], [80, 66], [62, 88], [74, 90], [88, 80]].forEach(a => D.push([...a, 0])); [[24, 20], [34, 12], [18, 34], [38, 28], [28, 42]].forEach(a => D.push([...a, 1])); draw(); }], ['A strange lemon', () => { D.push([76, 74, 1]); draw(); }], ['Clear', () => { D.length = 0; draw(); }]]);
  draw();
}
export { el, txt, fx, sum };
