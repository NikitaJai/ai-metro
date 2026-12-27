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
export const rich = s => styled(esc(s), x => `<code>${x}</code>`, '<b>$1</b>', '$1<em>$2</em>');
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

/* ---- icons: 24 px, drawn with one 2 px line ---- */
const I = {
  map: '<path d="M5 3v9a4 4 0 0 0 4 4h6a4 4 0 0 1 4 4v1"/><circle cx="5" cy="5" r="2.4" fill="var(--ground)"/><circle cx="12" cy="16" r="2.4" fill="var(--ground)"/><circle cx="19" cy="20" r="2.4" fill="var(--ground)"/>',
  listen: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="2"/><rect x="16.500" y="14" width="4.5" height="6.5" rx="2"/>',
  practice: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v2.500M14 11v2M14 15.500V18"/>',
  job: '<rect x="3" y="7.500" width="18" height="12" rx="2"/><path d="M8.500 7.500V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.500M3 12.500h18M12 11.500v2.500"/>',
  me: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.200"/><path d="M12 3v3.800M12 17.200V21M3 12h3.800M17.200 12H21"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M14.500 5l-7 7 7 7"/>',
  next: '<path d="M9.500 5l7 7-7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  play: '<path d="M8 5.200v13.600a.8.8 0 0 0 1.200.7l10.600-6.800a.8.8 0 0 0 0-1.400L9.200 4.500a.8.8 0 0 0-1.200.7z" fill="currentColor"/>',
  pause: '<rect x="6.500" y="5" width="3.600" height="14" rx="1" fill="currentColor"/><rect x="13.900" y="5" width="3.600" height="14" rx="1" fill="currentColor"/>',
  skipb: '<path d="M5 12a7.500 7.500 0 1 0 2.600-5.700"/><path d="M8.200 2.800L7.400 6.500l3.700.8"/>',
  skipf: '<path d="M19 12a7.500 7.500 0 1 1-2.600-5.700"/><path d="M15.800 2.800l.8 3.700-3.700.8"/>',
  prevt: '<path d="M18 6v12l-9-6zM6 6v12" fill="currentColor"/>',
  nextt: '<path d="M6 6v12l9-6zM18 6v12" fill="currentColor"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>',
  check: '<path d="M5 12.500l4.500 4.500L19.500 7"/>',
  cross: '<path d="M7 7l10 10M17 7L7 17"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
  flame: '<path d="M12 3c1 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2.300 1.200-3.600 2.300-4.700.4 1.500 1 2.200 1.800 2.600C10.500 8.500 10.500 5.500 12 3z"/>',
  bolt: '<path d="M13 3L5.500 13.500H11L10 21l8-11h-5.500z"/>',
  more: '<circle cx="5.500" cy="12" r="1.500" fill="currentColor"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/><circle cx="18.500" cy="12" r="1.500" fill="currentColor"/>',
  get: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/>',
  bin: '<path d="M5 7h14M9.500 7V5h5v2M7 7l1 12.500h8L17 7M10.300 10.500v5.500M13.700 10.500v5.500"/>',
  moon: '<path d="M19.500 14A8 8 0 0 1 10 4.500a8 8 0 1 0 9.500 9.500z"/>',
  ask: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4.500 4V16H6a2 2 0 0 1-2-2z"/><path d="M10 8.500a2 2 0 1 1 2.500 2c-.4.200-.5.500-.5 1"/><path d="M12 13.500v.1"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>',
  cards: '<rect x="7" y="4" width="13" height="16" rx="2"/><path d="M4 7v11a2 2 0 0 0 2 2"/>',
  toy: '<path d="M4 8h10M18 8h2M4 16h2M10 16h10"/><circle cx="16" cy="8" r="2.300"/><circle cx="8" cy="16" r="2.300"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  test: '<path d="M6 3.500h9l3.500 3.500v13.500H6zM9 11.500l2 2 4-4M9 17h6"/>',
  redo: '<path d="M4.500 12a7.500 7.500 0 1 1 2.300 5.400M4.500 12V7M4.500 12h5"/>',
  share: '<path d="M12 3v12M8 6.500L12 3l4 3.500M6 11H5v9.500h14V11h-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  /* one for each line */
  flag: '<path d="M6 21V4M6 5c4-2.500 8 2.500 13 0v9c-5 2.500-9-2.500-13 0"/>',
  python: '<path d="M12 3.500H9.500a2.500 2.500 0 0 0-2.500 2.500v3h6.500M12 20.500h2.500a2.500 2.500 0 0 0 2.500-2.500v-3h-6.500"/><path d="M7 9H5.500A2.500 2.500 0 0 0 3 11.500v1A2.500 2.500 0 0 0 5.500 15H7v-1.500a2 2 0 0 1 2-2h6a2 2 0 0 0 2-2V6a2.500 2.500 0 0 0-2.500-2.500H12M17 9h1.500a2.500 2.500 0 0 1 2.500 2.500v1a2.500 2.500 0 0 1-2.500 2.500H17"/>',
  maths: '<path d="M4 20L20 4M4 20h16M4 20V4"/><path d="M12 20a8 8 0 0 0-2.300-5.700"/>',
  table: '<rect x="3.500" y="4.500" width="17" height="15" rx="1.500"/><path d="M3.500 9.500h17M3.500 14.500h17M9.500 9.500v10M15 9.500v10"/>',
  fit: '<path d="M4 4v16h16"/><path d="M6 17L19 7"/><circle cx="9" cy="12" r="1.200" fill="currentColor"/><circle cx="12" cy="15" r="1.200" fill="currentColor"/><circle cx="15" cy="8" r="1.200" fill="currentColor"/>',
  tree: '<circle cx="12" cy="5" r="2.200"/><circle cx="6.500" cy="12" r="2.200"/><circle cx="17.500" cy="12" r="2.200"/><circle cx="4" cy="19.500" r="1.700"/><circle cx="9.500" cy="19.500" r="1.700"/><path d="M10.600 6.800L7.900 10.200M13.400 6.800l2.700 3.400M5.700 14.100l-1.100 3.700M7.500 14.100l1.300 3.800"/>',
  net: '<circle cx="5" cy="7" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="12" cy="4.500" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19.500" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 7l3-1.800M7 7.500l3.200 3.200M7 17l3 1.800M7 16.500l3.200-3.200M14 5.500l3.700 5M14 12h3M14 18.500l3.700-5"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  speech: '<path d="M4 5h16v11h-8l-4.500 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  arrows: '<path d="M5 19C5 10 19 14 19 5M5 5c0 9 14 5 14 14"/><circle cx="5" cy="4.500" r="1.500"/><circle cx="19" cy="4.500" r="1.500"/><circle cx="5" cy="19.500" r="1.500"/><circle cx="19" cy="19.500" r="1.500"/>',
  book: '<path d="M12 6.500C10 4.500 6.500 4 3.500 4.500v14c3-.5 6.500 0 8.500 2 2-2 5.500-2.500 8.500-2v-14c-3-.5-6.500 0-8.500 2zM12 6.500v14"/>',
  tools: '<path d="M14.500 6.500a4 4 0 0 1 5-3.500l-2.500 2.500.5 2 2 .5L22 5.500a4 4 0 0 1-5.500 4.700L8 18.700a2.300 2.300 0 0 1-3.300-3.300L13.200 7"/>',
  brush: '<path d="M20 4c-5 2-9 6-10.500 9.500l2 2C15 14 18 9 20 4z"/><path d="M8.500 14c-2.500 0-3.500 2-3.500 3.500S4 20 3 20.300c3 1.200 8.500.500 8-3.800"/>',
  joy: '<rect x="4" y="15" width="16" height="5.500" rx="2"/><path d="M12 15V8.500"/><circle cx="12" cy="6" r="2.700"/>',
  server: '<rect x="4" y="4" width="16" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="16" height="6.500" rx="1.500"/><path d="M7.500 7.200v.1M7.500 16.700v.1M11 7.200h6M11 16.700h6"/>',
  plan: '<rect x="3.500" y="3.500" width="6" height="6" rx="1"/><rect x="14.500" y="3.500" width="6" height="6" rx="1"/><rect x="9" y="14.500" width="6" height="6" rx="1"/><path d="M6.500 9.500v2.500h11V9.500M12 12v2.500"/>',
  loop: '<path d="M4.500 12a7.500 7.500 0 0 1 13-5M19.500 12a7.500 7.500 0 0 1-13 5"/><path d="M17.500 3v4h-4M6.500 21v-4h4"/>',
  shield: '<path d="M12 3l7.500 2.500v6c0 4.500-3 7.800-7.500 9.500-4.500-1.700-7.500-5-7.500-9.500v-6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  scope: '<path d="M4 14.500l12-7 2.500 4.300-12 7zM16 7.500l2.200-1.300 2.500 4.300-2.200 1.300M10 16.500L7.500 21M11.500 15.700l3 5.300"/>',
};
export const icon = (n, s = 24, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;
export const hasIcon = n => n in I;

/* the round station sign: line letters above, station number below */
export const ring = (code, n, cls = '') => `<span class="ring ${cls}" aria-hidden="true"><b>${esc(code)}</b>${n == null ? '' : `<i>${two(n)}</i>`}</span>`;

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
