// Small helpers used everywhere: text, dates, icons, sounds, sheets.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// **bold**, *italic* and `code` in lesson text. Everything else stays plain text.
// Code is put aside first, so that a star in COUNT(*) or 2 ** 3 stays a star.
const styled = (s, code, b, em) => {
  const c = [];
  return s.replace(/`([^`]+)`/g, (_, x) => `\u0001${c.push(x) - 1}\u0001`)
    .replace(/\*\*(.+?)\*\*/g, b).replace(/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g, em)
    .replace(/\u0001(\d+)\u0001/g, (_, i) => code(c[i]));
};
export const rich = s => styled(esc(s), x => `<code>${x}</code>`, '<b>$1</b>', '$1<em>$2</em>').replace(/[\u2070-\u209f\u1d2c-\u1d6a\u1dbb]+/g, '<i class="sg">$&</i>');
export const plain = s => styled(String(s), x => x, '$1', '$1$2');

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const shuffle = (a, rnd = Math.random) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
// Local day number: the same for the whole day where the person is.
export const dayOf = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const today = () => dayOf(new Date());
export const dayDate = n => { const u = new Date(n * 864e5); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };
export const niceDate = n => dayDate(n).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const plural = (n, w, p) => `${n} ${n === 1 ? w : p || w + 's'}`;
export const two = n => String(n).padStart(2, '0');
// the three tones of a colour family, for a style attribute: strong, paper, middle
export const tone = v => `--line:var(--l-${v});--tint:var(--t-${v});--mid:var(--m-${v})`;

/* ---- icons: 24 px, drawn with one 2 px line ---- */
const I = {
  map: '<path d="M12 21.500S4.500 15.300 4.500 9.800a7.500 7.500 0 0 1 15 0c0 5.500-7.500 11.700-7.500 11.700z"/><path d="M12 13.800c-3.600-2.200-3.800-4.400-2.700-5.500.9-.9 2.200-.6 2.700.5.500-1.100 1.800-1.400 2.700-.5 1.100 1.100.9 3.300-2.700 5.500z" fill="currentColor" stroke="none"/>',
  listen: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="2"/><rect x="16.500" y="14" width="4.5" height="6.5" rx="2"/>',
  practice: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M12 15.300c-4-2.400-4.200-4.900-3-6.100 1-1 2.500-.7 3 .6.500-1.300 2-1.600 3-.6 1.200 1.200 1 3.700-3 6.100z" fill="currentColor" stroke="none"/>',
  job: '<path d="M8 9.500V8a4 4 0 0 1 8 0v1.500"/><path d="M5.700 9.500h12.600a1.500 1.500 0 0 1 1.500 1.300l1.100 8a1.700 1.700 0 0 1-1.700 1.900H4.800a1.700 1.700 0 0 1-1.700-1.900l1.100-8a1.500 1.500 0 0 1 1.500-1.300z"/><path d="M12 17.800c-2.900-1.800-3-3.500-2.200-4.400.7-.7 1.800-.5 2.200.4.400-.9 1.500-1.100 2.200-.4.800.9.700 2.600-2.200 4.400z" fill="currentColor" stroke="none"/>',
  me: '<circle cx="12" cy="13.800" r="7.300"/><path d="M9.300 15.600c1.500 1.700 3.900 1.700 5.400 0M9.700 12.300v.1M14.300 12.300v.1"/><path d="M11 5.200L7.300 2.900v4.600zM13 5.200l3.700-2.300v4.600z" fill="currentColor" stroke-width="1.400"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  next: '<path d="M9.500 5l7 7-7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  play: '<path d="M8 5.200v13.600a.8.8 0 0 0 1.200.7l10.600-6.800a.8.8 0 0 0 0-1.400L9.200 4.500a.8.8 0 0 0-1.200.7z" fill="currentColor"/>',
  pause: '<rect x="6.500" y="5" width="3.600" height="14" rx="1" fill="currentColor"/><rect x="13.900" y="5" width="3.600" height="14" rx="1" fill="currentColor"/>',
  skipb: '<path d="M5 12a7.500 7.500 0 1 0 2.600-5.700"/><path d="M8.200 2.800L7.400 6.500l3.700.8"/>',
  skipf: '<path d="M19 12a7.500 7.500 0 1 1-2.600-5.700"/><path d="M15.800 2.800l.8 3.700-3.700.8"/>',
  prevt: '<path d="M18 6v12l-9-6zM6 6v12" fill="currentColor"/>',
  nextt: '<path d="M6 6v12l9-6zM18 6v12" fill="currentColor"/>',
  check: '<path d="M5 12.500l4.500 4.500L19.500 7"/>',
  cross: '<path d="M7 7l10 10M17 7L7 17"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
  flame: '<path d="M12 3c1 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2.300 1.200-3.600 2.300-4.700.4 1.500 1 2.200 1.800 2.600C10.500 8.500 10.500 5.500 12 3z"/>',
  more: '<circle cx="5.500" cy="12" r="1.500" fill="currentColor"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/><circle cx="18.500" cy="12" r="1.500" fill="currentColor"/>',
  get: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/>',
  bin: '<path d="M5 7h14M9.500 7V5h5v2M7 7l1 12.500h8L17 7M10.300 10.500v5.500M13.700 10.500v5.500"/>',
  moon: '<path d="M19.500 14A8 8 0 0 1 10 4.500a8 8 0 1 0 9.500 9.500z"/>',
  ask: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4.500 4V16H6a2 2 0 0 1-2-2z"/><path d="M10 8.500a2 2 0 1 1 2.500 2c-.4.200-.5.500-.5 1"/><path d="M12 13.500v.1"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>',
  redo: '<path d="M4.500 12a7.500 7.500 0 1 1 2.300 5.400M4.500 12V7M4.500 12h5"/>',
  share: '<path d="M12 3v12M8 6.500L12 3l4 3.500M6 11H5v9.500h14V11h-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  flag: '<path d="M6 21V4M6 5c4-2.500 8 2.500 13 0v9c-5 2.500-9-2.500-13 0"/>',
};
export const icon = (n, s = 24, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

/* ---- sound and touch ---- */
let ac = null, muted = () => false;
export const setMute = f => { muted = f; };
export function sound(name) {
  if (muted()) return;
  try {
    // "ambient" keeps the phone's silent switch and the person's own music in charge
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'ambient';
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const tunes = { yes: [[660, 0, .11], [880, .1, .2]], no: [[230, 0, .16], [196, .13, .22]], tap: [[520, 0, .04]], done: [[523, 0, .16], [659, .15, .16], [784, .3, .16], [1047, .45, .4]], doors: [[784, 0, .22], [622, .22, .34]] };
    for (const [f, at, len] of tunes[name] || []) {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = name === 'no' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(name === 'tap' ? .05 : .13, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + len);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
    }
  } catch { /* no sound is fine */ }
}
// iPhones give a light tap when a switch flips; other phones have vibrate().
export function tap() {
  try {
    if (navigator.vibrate) { navigator.vibrate(10); return; }
    const l = el('<label style="position:fixed;left:-99px;opacity:0" aria-hidden="true"><input type="checkbox" switch tabindex="-1"></label>');
    document.body.append(l); l.click(); l.remove();
  } catch { /* fine without */ }
}

/* ---- toast and bottom sheet ---- */
let toastT;
export function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}
let sheetBack = null;
export function sheet(html, { onClose, label = 'Panel' } = {}) {
  const s = $('#sheet');
  s.innerHTML = `<div class="shade" data-x></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1"><button class="grab" data-x aria-label="Close"></button><div class="sheet-in">${html}</div></div>`;
  s.hidden = false; sheetBack = { focus: document.activeElement, onClose };
  requestAnimationFrame(() => s.classList.add('on'));
  $$('[data-x]', s).forEach(b => { b.onclick = closeSheet; });
  $('.sheet', s).focus({ preventScroll: true });
  return $('.sheet-in', s);
}
export function closeSheet() {
  const s = $('#sheet');
  if (s.hidden) return false;
  s.classList.remove('on');
  const b = sheetBack; sheetBack = null;
  setTimeout(() => { if (!s.classList.contains('on')) { s.hidden = true; s.innerHTML = ''; } }, calm() ? 0 : 220);
  b?.onClose?.(); b?.focus?.focus?.({ preventScroll: true });
  return true;
}

export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* older way below */ }
  try {
    const a = el('<textarea style="position:fixed;top:0;left:0;opacity:0;font-size:16px"></textarea>');
    a.value = t; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok;
  } catch { return false; }
}

const cache = {}, coming = {};
export async function getJSON(path) { return cache[path] || (coming[path] ||= ask(path).finally(() => { delete coming[path]; })); }
// Short gaps in the signal are normal on the way, and some requests simply hang: give up and ask again, three times in all.
async function ask(path) {
  for (let i = 1; ; i++) {
    const stop = new AbortController(); let t = setTimeout(() => stop.abort(), 10000);
    try {
      const r = await fetch(path, { signal: stop.signal }); if (!r.ok) throw new Error(`${path}: ${r.status}`);
      clearTimeout(t); t = setTimeout(() => stop.abort(), 45000);
      return (cache[path] = await r.json());
    } catch (e) {
      if (i === 3) throw e;
      await new Promise(ok => setTimeout(ok, 700 * i));
    } finally { clearTimeout(t); }
  }
}
// Something may have to come from the internet first: say so when it takes a moment, and when it fails.
// Whoever opens something else in the meantime (moved) is not pulled back: the late answer is null then.
let turn = 0, saying = false;
export function moved() { turn++; if (saying) { saying = false; $('#toast').classList.remove('on'); } }
export async function getting(work) {
  moved(); const mine = turn, t = setTimeout(() => { if (mine === turn) { saying = true; toast('Opening…', 90000); } }, 400);
  try { const x = await work; if (mine !== turn) return null; moved(); return x; } catch {
    if (mine === turn) { saying = false; toast('This needs the internet the first time. Please try again.', 5000); } return null;
  } finally { clearTimeout(t); }
}
