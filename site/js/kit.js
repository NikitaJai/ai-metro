// The toolkit for the things to play with: pictures, sliders, buttons, dragging, animation that stops by itself.
import { el, esc, clamp, tap } from './util.js';

export { el, esc, clamp, tap };
export const rnd = seed => () => { seed |= 0; seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const gauss = (r = Math.random) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const fx = (v, n = 2) => { const s = (+v).toFixed(n); return (/^-0(\.0+)?$/.test(s) ? s.slice(1) : s).replace('-', '−'); };
export const pct = (v, n = 0) => fx(v * 100, n) + '%';
export const big = v => Math.round(v).toLocaleString('en-US');
export const sum = a => a.reduce((x, y) => x + y, 0);
export const mean = a => sum(a) / (a.length || 1);
export const range = n => Array.from({ length: n }, (_, i) => i);
export const softmax = (z, T = 1) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), s = sum(e); return e.map(v => v / s); };

/* colours for canvas drawings, read from the page so that dark mode works */
export function ink(host) {
  const s = getComputedStyle(host), g = n => s.getPropertyValue('--' + n).trim();
  return { ground: g('ground'), panel: g('panel'), ink: g('ink'), ink2: g('ink2'), rule: g('rule'), axis: g('axis'), c1: g('c1'), c2: g('c2'), c3: g('c3'), c1s: g('c1s'), c2s: g('c2s'), line: g('line') };
}
export const rgb = c => { const m = /^#(..)(..)(..)/.exec(c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c); return m ? m.slice(1).map(x => parseInt(x, 16)) : [128, 128, 128]; };
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`; };

export function kit(host, title, help) {
  host.innerHTML = '';
  if (title) host.append(el(`<h3>${esc(title)}</h3>`));
  if (help) host.append(el(`<p class="wh">${help}</p>`));
  let o = null, nb = null, ctl = null;
  const k = {
    host,
    add(n) { const e = typeof n === 'string' ? el(n) : n; host.append(e); ctl = null; return e; },
    // a drawing with its own units; fill it with s.innerHTML
    svg(w, h, label = '') { return k.add(`<svg class="stage" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label || title || '')}"></svg>`); },
    canvas(w, h, label = '') {
      const c = k.add(`<canvas role="img" aria-label="${esc(label || title || '')}" style="aspect-ratio:${w}/${h}"></canvas>`), d = Math.min(3, devicePixelRatio || 1);
      c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); return [g, c];
    },
    slider(label, min, max, step, value, on, fmt = v => fx(v, step < .1 ? 2 : step < 1 ? 1 : 0)) {
      if (!ctl) { ctl = el('<div class="ctl"></div>'); host.append(ctl); }
      const l = el(`<label><span>${label}</span><b></b><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`), i = l.querySelector('input'), b = l.querySelector('b');
      const show = () => { b.innerHTML = fmt(+i.value); };
      i.addEventListener('input', () => { show(); on(+i.value); }); show(); ctl.append(l);
      return { el: l, get v() { return +i.value; }, set v(x) { i.value = x; show(); }, name(t) { l.firstChild.textContent = t; } };
    },
    // buttons: [[words, what happens, 'pri'?], ...]
    buttons(list) {
      const r = el('<div class="bt"></div>'), a = list.map(([t, f, c]) => { const b = el(`<button class="${c || ''}">${t}</button>`); b.addEventListener('click', () => { tap(); f(b); }); r.append(b); return b; });
      host.append(r); ctl = null; return a;
    },
    // one of several, like a radio button
    choose(list, i, on) {
      const a = k.buttons(list.map((t, n) => [t, () => { set(n); on(n); }]));
      const set = n => a.forEach((b, j) => { b.classList.toggle('on', j === n); b.setAttribute('aria-pressed', j === n); }); set(i);
      return { set, a };
    },
    out(html) { if (!o) { o = el('<p class="o" aria-live="polite"></p>'); host.append(o); } o.innerHTML = html; return o; },
    nums(obj) {
      if (!nb) { nb = el('<div class="nums"></div>'); host.append(nb); ctl = null; }
      const e = Object.entries(obj);
      if (nb.children.length !== e.length) nb.innerHTML = e.map(() => '<div><b></b><span></span></div>').join('');
      e.forEach(([t, v], i) => { nb.children[i].firstChild.innerHTML = v; nb.children[i].lastChild.innerHTML = t; });
    },
    // f(x, y, 'down'|'move'|'up', event), in the units of the drawing
    drag(s, f) {
      s.classList.add('drag');
      const at = e => { const r = s.getBoundingClientRect(), v = s.viewBox?.baseVal; return [(e.clientX - r.left) / r.width * (v?.width || s.clientWidth || r.width), (e.clientY - r.top) / r.height * (v?.height || s.clientHeight || r.height)]; };
      let on = false;
      s.addEventListener('pointerdown', e => { on = true; try { s.setPointerCapture(e.pointerId); } catch { /* fine */ } f(...at(e), 'down', e); e.preventDefault(); });
      s.addEventListener('pointermove', e => { if (on) f(...at(e), 'move', e); });
      const up = e => { if (on) { on = false; f(...at(e), 'up', e); } };
      s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    },
    // calls f(seconds since last time) again and again while the piece is on the page; f returns false to stop
    loop(f) {
      let last = performance.now(), live = true;
      const go = t => { if (!live || !host.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (f(dt) !== false) requestAnimationFrame(go); else live = false; };
      requestAnimationFrame(go);
      return { stop() { live = false; }, get live() { return live; } };
    },
    // draws again when the phone changes between light and dark
    theme(f) { const m = new MutationObserver(() => { if (!host.isConnected) m.disconnect(); else f(); }); m.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); },
  };
  return k;
}

/* a plain chart ground: scales plus the grid, for svg drawings */
export function plane({ w = 330, h = 220, x = [0, 10], y = [0, 10], l = 30, r = 10, t = 12, b = 28, xt = '', yt = '', xs = [], ys = [], grid = true }) {
  const X = v => l + (v - x[0]) / (x[1] - x[0]) * (w - l - r), Y = v => h - b - (v - y[0]) / (y[1] - y[0]) * (h - t - b);
  const base = ys.map(v => { const [a, n] = Array.isArray(v) ? v : [v, v]; return `${grid ? `<path d="M${l} ${Y(a)}H${w - r}" stroke="var(--rule)"/>` : ''}<text x="${l - 6}" y="${Y(a) + 4}" text-anchor="end">${n}</text>`; }).join('')
    + xs.map(v => { const [a, n] = Array.isArray(v) ? v : [v, v]; const at = X(a), long = String(n).length > 2, end = at > w - 15 && long, st = at < 16 && long; return `<text x="${end ? w - 2 : st ? 2 : at}" y="${h - b + 15}" text-anchor="${end ? 'end' : st ? 'start' : 'middle'}">${n}</text>`; }).join('')
    + `<path d="M${l} ${h - b}H${w - r}" stroke="var(--axis)"/>`
    + (xt ? `<text x="${w - r}" y="${h - (xs.length ? 4 : 9)}" text-anchor="end">${xt} →</text>` : '') + (yt ? `<text x="${l}" y="${t - 1}">↑ ${yt}</text>` : '');
  return { X, Y, base, w, h, ix: p => x[0] + (p - l) / (w - l - r) * (x[1] - x[0]), iy: p => y[0] + (h - b - p) / (h - t - b) * (y[1] - y[0]),
    path(f, n = 90, a = x[0], z = x[1]) { return 'M' + range(n + 1).map(i => { const u = a + (z - a) * i / n; return `${X(u).toFixed(1)} ${clamp(Y(f(u)), -40, h + 40).toFixed(1)}`; }).join('L'); } };
}
export const dot = (x, y, c, r = 6, more = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" stroke="var(--ground)" stroke-width="2" ${more}/>`;
export const sq = (x, y, c, r = 6, more = '') => `<rect x="${(x - r).toFixed(1)}" y="${(y - r).toFixed(1)}" width="${2 * r}" height="${2 * r}" rx="2" fill="${c}" stroke="var(--ground)" stroke-width="2" ${more}/>`;
export const txt = (x, y, t, a = 'middle', more = '') => `<text x="${x}" y="${y}" text-anchor="${a}" ${more}>${t}</text>`;
export const arrow = (x1, y1, x2, y2, c, w = 4) => { const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), h = Math.min(13, L * .5), p = (d, s) => `${(x2 - h * Math.cos(a) + d * s * Math.sin(a)).toFixed(1)} ${(y2 - h * Math.sin(a) - d * s * Math.cos(a)).toFixed(1)}`; return `<path d="M${x1} ${y1}L${(x2 - h * .8 * Math.cos(a)).toFixed(1)} ${(y2 - h * .8 * Math.sin(a)).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${p(1, h * .55)}L${p(-1, h * .55)}z" fill="${c}"/>`; };
