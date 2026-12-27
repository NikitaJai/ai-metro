// Everything the app remembers. It lives only on this phone.
import { today, clamp } from './util.js';

const KEY = 'aimetro.v1';
const fresh = () => ({
  v: 1, start: today(), hello: 0, role: 'ai', goal: 2,
  done: {},                 // lesson id -> {d: day, s: stars, n: times}
  open: null,               // {l: lesson id, c: card} to go on where you stopped
  q: {},                    // question key -> [box, due day, right, wrong]
  pts: 0, days: {},         // day -> points
  streak: { n: 0, last: 0, spare: 1, best: 0 },
  lab: {}, proj: {}, passed: {}, badges: {},
  heard: {}, set: { theme: 'auto', size: 17, rate: 1, snd: 1, voice: 'file' },
});

let S;
export function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
  const f = fresh();
  if (!S || typeof S !== 'object' || !S.v) S = f;
  for (const k in f) if (S[k] === undefined || S[k] === null && k !== 'open') S[k] = f[k];
  S.set = { ...f.set, ...S.set }; S.streak = { ...f.streak, ...S.streak };
  return S;
}
load();
export const get = () => S;
let t = 0;
export function save(now) {
  clearTimeout(t);
  const go = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* full or private mode */ } };
  if (now) go(); else t = setTimeout(go, 150);
}
addEventListener('pagehide', () => save(true));
addEventListener('visibilitychange', () => { if (document.hidden) save(true); });

/* ---- points and the streak ---- */
export function points(n) {
  const d = today();
  S.pts += n; S.days[d] = (S.days[d] || 0) + n; save();
}
export function active() {
  const d = today(), k = S.streak;
  if (k.last === d) return false;
  if (k.last === d - 1) k.n++;
  else if (k.last === d - 2 && k.spare > 0) { k.spare--; k.n++; }
  else k.n = 1;
  k.last = d; k.best = Math.max(k.best || 0, k.n);
  if (k.n % 7 === 0) k.spare = Math.min(2, k.spare + 1);
  save(); return true;
}
export function streakNow() {
  const gap = today() - S.streak.last;
  return gap <= 1 || (gap === 2 && S.streak.spare > 0) ? S.streak.n : 0;
}
export const doneToday = () => Object.values(S.done).filter(x => x.last === today() || x.d === today()).length;

const LEVELS = [[0, 'Passenger'], [150, 'Commuter'], [500, 'Regular'], [1200, 'Guide'], [2400, 'Conductor'], [4200, 'Driver'], [6500, 'Controller'], [9500, 'Engineer'], [13000, 'Chief engineer']];
export function level() {
  let i = 0; while (i < LEVELS.length - 1 && S.pts >= LEVELS[i + 1][0]) i++;
  const a = LEVELS[i][0], b = LEVELS[i + 1]?.[0];
  return { n: i + 1, name: LEVELS[i][1], part: b ? (S.pts - a) / (b - a) : 1, next: LEVELS[i + 1]?.[1], left: b ? b - S.pts : 0 };
}

/* ---- questions come back after 1, 3, 7, 16 and 35 days, sooner when they were wrong ---- */
const GAP = [0, 1, 3, 7, 16, 35, 80];
export function grade(key, ok) {           // ok: 1 knew it, .5 half, 0 no
  const c = S.q[key] || [0, 0, 0, 0], early = c[1] > today() && c[0] > 0;
  if (ok === 1) { if (!early) c[0] = clamp(c[0] + 1, 1, 6); c[2]++; }
  else if (ok === .5) c[0] = clamp(c[0], 1, 2);
  else { c[0] = 0; c[3]++; }
  if (!early || ok !== 1) c[1] = today() + GAP[c[0]];
  S.q[key] = c; save(); return c;
}
export const known = key => (S.q[key]?.[0] || 0) >= 3;
export const dueKeys = test => Object.keys(S.q).filter(k => S.q[k][1] <= today() && (!test || test(k)));

/* ---- lessons ---- */
export function finish(id, stars) {
  const first = !S.done[id], o = S.done[id] || { d: today(), s: 0, n: 0 };
  o.s = Math.max(o.s, stars); o.n++; o.last = today(); S.done[id] = o;
  if (S.open?.l === id) S.open = null;
  points(first ? 20 : 6); active(); save(true); return first;
}

/* ---- backup ---- */
export const exportCode = () => { save(true); return 'AIMETRO1.' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); };
export function importCode(code) {
  const m = /AIMETRO1\.([A-Za-z0-9+/=]+)/.exec(code || '');
  if (!m) return false;
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if (!d || d.v !== 1 || typeof d.done !== 'object') return false;
    localStorage.setItem(KEY, JSON.stringify(d)); load(); return true;
  } catch { return false; }
}
export function reset() { S = fresh(); save(true); }
