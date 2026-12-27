// The seven kinds of exercises. Each draws itself into host and calls done(right) exactly once.
import { $, $$, el, rich, esc, icon, shuffle, sound, tap } from './util.js';

const mark = (b, ok) => { b.classList.add(ok ? 'yes' : 'no'); b.append(el(icon(ok ? 'check' : 'cross', 22))); };
const hit = ok => { sound(ok ? 'yes' : 'no'); tap(); };
const fmt = v => (Math.abs(v) >= 1000 ? v.toLocaleString('en-US') : String(+v.toFixed(3))).replace('-', '−');
const shake = b => { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); };

const KIND = {
  mc(h, x, done) {
    const o = shuffle(x.o.map((t, i) => [t, i]));
    h.append(el(`<div class="opts">${o.map(([t, i]) => `<button class="opt" data-i="${i}"><span>${rich(t)}</span></button>`).join('')}</div>`));
    $$('.opt', h).forEach(b => {
      b.onclick = () => {
        const ok = +b.dataset.i === x.a;
        $$('.opt', h).forEach(z => { z.disabled = true; if (+z.dataset.i === x.a) mark(z, true); else if (z === b) mark(z, false); else z.classList.add('off'); });
        hit(ok); done(ok);
      };
    });
  },
  tf(h, x, done) {
    h.append(el('<div class="opts two"><button class="opt" data-i="1"><span>True</span></button><button class="opt" data-i="0"><span>False</span></button></div>'));
    $$('.opt', h).forEach(b => {
      b.onclick = () => {
        const ok = +b.dataset.i === x.a;
        $$('.opt', h).forEach(z => { z.disabled = true; if (+z.dataset.i === x.a) mark(z, true); else if (z === b) mark(z, false); });
        hit(ok); done(ok);
      };
    });
  },
  fill(h, x, done) {
    $('.q', h).innerHTML = rich(x.q).replace('____', '<span class="blank">&nbsp;</span>');
    const o = shuffle(x.o.map((t, i) => [t, i]));
    h.append(el(`<div class="opts chips">${o.map(([t, i]) => `<button class="opt" data-i="${i}"><span>${rich(t)}</span></button>`).join('')}</div>`));
    $$('.opt', h).forEach(b => {
      b.onclick = () => {
        const ok = +b.dataset.i === x.a, bl = $('.blank', h);
        bl.textContent = x.o[x.a]; bl.classList.add(ok ? 'yes' : 'no');
        $$('.opt', h).forEach(z => { z.disabled = true; if (+z.dataset.i === x.a) mark(z, true); else if (z === b) mark(z, false); else z.classList.add('off'); });
        hit(ok); done(ok);
      };
    });
  },
  // A number to work out: the slider for the big way, − and + for the last step.
  num(h, x, done) {
    const way = x.max - x.min, steps = Math.round(way / x.step), put = v => +v.toFixed(6);
    // Exact where that is easy to set. One step of room on long scales, and more where the question says "about".
    const room = Math.max(steps > 50 ? Math.max(x.step, way * .01) : 0, /\b(about|roughly)\b/i.test(x.q) ? Math.abs(x.a) * .15 : 0) + x.step * .01;
    // It starts somewhere, but never on or next to an answer that counts.
    const far = Array.from({ length: steps + 1 }, (_, i) => put(x.min + i * x.step)).filter(v => Math.abs(v - x.a) > Math.max(room, way * .15)), at0 = far[Math.floor(Math.random() * far.length)] ?? x.min;
    const g = el(`<div class="guess"><p class="gv"><b>${fmt(at0)}</b> ${esc(x.u || '')}</p><div class="gl"><button aria-label="A little less">−</button><input type="range" min="${x.min}" max="${x.max}" step="${x.step}" value="${at0}" aria-label="Your answer"><button aria-label="A little more">+</button></div><p class="ends"><span>${fmt(x.min)}</span><span>${fmt(x.max)}</span></p><button class="btn">Check my answer</button></div>`);
    h.append(g);
    const r = $('input', g), v = $('.gv b', g), pm = $$('.gl button', g), show = () => { v.textContent = fmt(+r.value); };
    r.oninput = show;
    pm.forEach((b, i) => { b.onclick = () => { r.value = put(Math.min(x.max, Math.max(x.min, +r.value + (i ? 1 : -1) * x.step))); tap(); show(); }; });
    $('.btn', g).onclick = () => {
      const off = Math.abs(+r.value - x.a), ok = off <= room;
      r.disabled = true; pm.forEach(b => { b.disabled = true; }); $('.btn', g).remove();
      const at = (x.a - x.min) / way * 100;
      $('.gl', g).after(el(`<div class="truth"><div style="--at:${at}%"><i></i><p style="${at > 60 ? 'text-align:right' : ''}">The answer: <b>${fmt(x.a)}</b> ${esc(x.u || '')}</p></div></div>`)); $('.ends', g).remove();
      hit(ok); done(ok);
    };
  },
  sort(h, x, done) {
    const items = shuffle(x.i); let k = 0, bad = 0;
    const g = el(`<div class="sorter" data-noswipe><div class="now"><p></p><small></small></div><div class="bins n${x.b.length}">${x.b.map((b, i) => `<button class="bin" data-i="${i}"><b>${rich(b)}</b><ul></ul></button>`).join('')}</div></div>`);
    h.append(g);
    const now = $('.now', g), bins = $$('.bin', g);
    const show = () => { $('p', now).innerHTML = rich(items[k][0]); $('small', now).textContent = `${k + 1} of ${items.length}. Tap where it belongs.`; now.classList.remove('pop'); void now.offsetWidth; now.classList.add('pop'); };
    bins.forEach(b => {
      b.onclick = () => {
        if (k >= items.length) return;
        const right = items[k][1], ok = +b.dataset.i === right, li = el(`<li class="${ok ? '' : 'moved'}">${rich(items[k][0])}</li>`);
        if (!ok) { bad++; shake(b); sound('no'); } else sound('tap');
        tap(); $('ul', bins[right]).append(li); k++;
        if (k < items.length) show();
        else { now.innerHTML = `<p>${bad ? `${items.length - bad} of ${items.length} right` : 'All in the right place'}</p>`; bins.forEach(z => { z.disabled = true; }); const good = bad <= Math.floor(items.length / 5); sound(good ? 'yes' : 'no'); done(good); }
      };
    });
    show();
  },
  order(h, x, done) {
    let k = 0, bad = 0; const o = shuffle(x.i);
    if (o.every((v, i) => v === x.i[i])) o.reverse();
    const g = el(`<div class="orderer" data-noswipe><ol></ol><div class="opts">${o.map(t => `<button class="opt"><span>${rich(t)}</span></button>`).join('')}</div></div>`);
    h.append(el('<p class="hint">Tap them in the right order.</p>'), g);
    $$('.opt', g).forEach((b, j) => {
      b.onclick = () => {
        if (o[j] !== x.i[k]) { bad++; shake(b); sound('no'); tap(); return; }
        sound('tap'); tap(); $('ol', g).append(el(`<li>${rich(o[j])}</li>`)); b.remove(); k++;
        if (k === x.i.length) { const good = bad <= 1; sound(good ? 'yes' : 'no'); done(good); }
      };
    });
  },
  match(h, x, done) {
    const L = shuffle(x.p.map((p, i) => [p[0], i])), R = shuffle(x.p.map((p, i) => [p[1], i])); let a = null, b = null, n = 0, bad = 0;
    const g = el(`<div class="matcher" data-noswipe><div>${L.map(([t, i]) => `<button class="opt" data-s="a" data-i="${i}"><span>${rich(t)}</span></button>`).join('')}</div><div>${R.map(([t, i]) => `<button class="opt" data-s="b" data-i="${i}"><span>${rich(t)}</span></button>`).join('')}</div></div>`);
    h.append(el('<p class="hint">Tap one on the left, then its partner on the right.</p>'), g);
    $$('.opt', g).forEach(z => {
      z.onclick = () => {
        const s = z.dataset.s;
        if (s === 'a') { a?.classList.remove('pick'); a = z; } else { b?.classList.remove('pick'); b = z; }
        z.classList.add('pick');
        if (!a || !b) return;
        const p = a, q = b; a = b = null; p.classList.remove('pick'); q.classList.remove('pick');
        if (p.dataset.i === q.dataset.i) { n++; for (const y of [p, q]) { y.disabled = true; y.classList.add('pair'); y.dataset.n = n; } sound('tap'); tap(); if (n === x.p.length) { const good = bad <= 1; sound(good ? 'yes' : 'no'); done(good); } }
        else { bad++; shake(p); shake(q); sound('no'); tap(); }
      };
    });
  },
};

export function mount(host, x, done) {
  host.append(el(`<h2 class="q">${rich(x.q)}</h2>`));
  let once = false;
  KIND[x.k](host, x, ok => { if (!once) { once = true; done(ok); } });
}
