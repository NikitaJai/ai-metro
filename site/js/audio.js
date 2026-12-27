// The voice. Lessons play from a recorded file (works with the screen locked); where there is none yet,
// or without internet, the phone's own voice reads the same words.
import { getJSON, plain, clamp } from './util.js';
import * as store from './store.js';

export const st = { id: null, on: false, load: false, u: 0, t: 0, d: 0, kind: 'file', auto: false, sleep: 0, sleepEnd: false };
const subs = new Set();
export const on = f => { subs.add(f); return () => subs.delete(f); };
const emit = what => subs.forEach(f => f(st, what));

let C = null, idx = {}, les = null, token = 0, words = [];
const A = new Audio();
A.preload = 'auto';

export async function init(course) {
  C = course;
  try { const r = await fetch('audio/index.json', { cache: 'no-cache' }); if (r.ok) idx = await r.json(); } catch { /* no recordings yet */ }
  emit('index');
}
export const file = id => idx[id];
export const url = id => `audio/${id}.mp3?${idx[id]?.h || ''}`;
export const anyFiles = () => Object.keys(idx).length > 0;
export const length = id => idx[id]?.d || (C?.byId[id] ? C.byId[id].min * 40 : 0);

/* ---- the words for the phone's own voice ---- */
const SAY = [[/→/g, ' gives '], [/×/g, ' times '], [/÷/g, ' divided by '], [/≈/g, ' is about '], [/≥/g, ' at least '], [/≤/g, ' at most '], [/ŷ/g, 'y hat'], [/²/g, ' squared'], [/³/g, ' cubed'], [/√/g, ' the square root of '], [/₹\s?([\d,.]+)/g, '$1 rupees'], [/(\d)\s?ms\b/g, '$1 milliseconds'], [/\s−\s/g, ' minus '], [/−(\d)/g, 'minus $1'], [/\bk-means\b/gi, 'k means'], [/\be\.g\./g, 'for example'], [/_/g, ' ']];
const spoken = s => SAY.reduce((a, [r, w]) => a.replace(r, w), plain(s));
function unitText(l, [c, b, j]) {
  const card = l.cards[c];
  if (b < 0) return card.h;
  const x = card.b[b];
  if (x.k === 'iv') return j === 0 ? 'Interview question. ' + x.q : x.a[j - 1];
  return Array.isArray(x.x) ? x.x[j] : x.x;
}
const NICE = [[/premium/i, 9], [/enhanced/i, 7], [/\b(ava|zoe|evan|nathan|joelle|noelle)\b/i, 5], [/samantha/i, 4], [/\b(daniel|karen|moira|serena|rishi)\b/i, 2]];
export function voices() {
  const v = (window.speechSynthesis?.getVoices() || []).filter(x => /^en/i.test(x.lang));
  const odd = /albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|superstar|ralph|reed|rocko|sandy|shelley|trinoids|whisper|zarvox/i;
  const score = x => NICE.reduce((s, [r, p]) => s + (r.test(x.name) ? p : 0), /en[-_]US/i.test(x.lang) ? 1 : 0);
  return v.filter(x => !odd.test(x.name)).sort((a, b) => score(b) - score(a));
}
const myVoice = () => { const v = voices(), w = store.get().set.phoneVoice; return v.find(x => x.voiceURI === w) || v[0]; };

/* ---- playing ---- */
const peek = {};
export async function lessonData(id) {
  const line = C.byId[id].line, d = await getJSON(`data/${line.code.toLowerCase()}.json`);
  for (const l of d.lessons) peek[l.id] = l;
  return peek[id];
}
const useFile = id => idx[id] && store.get().set.voice !== 'phone' && (!peek[id] || !peek[id].vh || peek[id].vh === idx[id].h);

export function play(id, { card = null, auto = false, at = 0 } = {}) {
  stopNow(); const mine = ++token;
  Object.assign(st, { id, on: true, load: true, u: 0, t: at, d: length(id), auto });
  les = peek[id] || null;
  if (useFile(id)) {
    st.kind = 'file';
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* old iOS */ }
    const m = idx[id].m || [];
    let start = at;
    if (card != null && les) { const k = les.u.findIndex(x => x[0] >= card); if (k > 0) start = m[k] || 0; st.u = Math.max(0, k); }
    A.src = url(id); A.playbackRate = A.defaultPlaybackRate = store.get().set.rate;
    A._from = start;
    A.play().catch(e => { if (mine === token && e.name !== 'AbortError') fail(id, card, auto); });
  } else phone(id, card, auto, mine);
  if (!les) lessonData(id).then(l => { if (mine === token) { les = l; emit('unit'); } }).catch(() => {});
  meta(); emit('start');
}
// The recording could not be loaded (no internet, not saved on the phone): read it with the phone's voice.
function fail(id, card, auto) {
  if (!window.speechSynthesis) { st.on = st.load = false; emit('error'); return; }
  phone(id, card, auto, token);
}
async function phone(id, card, auto, mine) {
  st.kind = 'phone';
  const syn = window.speechSynthesis;
  if (!syn) { st.on = st.load = false; emit('error'); return; }
  try { syn.cancel(); if (!les) syn.speak(Object.assign(new SpeechSynthesisUtterance(' '), { volume: 0 })); } catch { /* first tap unlocks the voice */ }
  if (!les) les = await lessonData(id);
  if (mine !== token) return;
  words = les.u.map(u => unitText(les, u));
  const total = words.join(' ').split(' ').length;
  st.d = total / 2.6; st.load = false;
  const k = card != null ? Math.max(0, les.u.findIndex(x => x[0] >= card)) : st.u;
  say(k, mine);
}
let utter = null;
function say(k, mine) {
  if (mine !== token) return;
  if (k >= words.length) { ended(); return; }
  st.u = k; st.t = words.slice(0, k).join(' ').split(' ').filter(Boolean).length / 2.6; emit('unit');
  utter = new SpeechSynthesisUtterance(spoken(words[k]));
  const v = myVoice(); if (v) { utter.voice = v; utter.lang = v.lang; } else utter.lang = 'en-US';
  utter.rate = clamp(store.get().set.rate, .6, 1.8);
  const next = () => { if (mine === token && st.on) say(k + 1, mine); };
  utter.onend = next;
  utter.onerror = e => { if (mine !== token || e.error === 'canceled' || e.error === 'interrupted') return; st.on = false; emit('error'); };
  speechSynthesis.speak(utter);
}
function stopNow() {
  token++; st.on = false; st.load = false;
  A.pause();
  try { window.speechSynthesis?.cancel(); } catch { /* none */ }
}
export function pause() {
  if (!st.on) return;
  st.on = false;
  if (st.kind === 'file') A.pause(); else { token++; speechSynthesis.cancel(); }
  remember(); emit('pause');
}
export function resume() {
  if (!st.id) return;
  if (st.kind === 'file' && A.src) { st.on = true; A.play().catch(() => fail(st.id, null, st.auto)); emit('start'); }
  else { const mine = ++token; st.on = true; emit('start'); if (words.length) say(st.u, mine); else phone(st.id, null, st.auto, mine); }
}
export const toggle = () => (st.on ? pause() : resume());
export function close() { stopNow(); st.id = null; les = null; words = []; emit('close'); }
export function seekBy(s) {
  if (!st.id) return;
  if (st.kind === 'file') { A.currentTime = clamp(A.currentTime + s, 0, (A.duration || st.d) - .2); tick(); }
  else toUnit(clamp(st.u + Math.sign(s), 0, words.length - 1));
}
export function seekTo(part) {
  if (st.kind === 'file') { A.currentTime = part * (A.duration || st.d); tick(); } else toUnit(Math.floor(part * words.length));
}
function toUnit(k) {
  if (st.kind === 'file') { A.currentTime = idx[st.id].m?.[k] || 0; tick(); return; }
  const mine = ++token, was = st.on; speechSynthesis.cancel(); st.u = k; emit('unit');
  if (was) { st.on = true; setTimeout(() => say(k, mine), 60); }
}
export function toCard(c) { if (!les) return; const k = les.u.findIndex(x => x[0] >= c); if (k >= 0) toUnit(k); }
export function setRate(r) {
  store.get().set.rate = r; store.save(); A.playbackRate = A.defaultPlaybackRate = r;
  if (st.kind === 'phone' && st.on) toUnit(st.u);
  emit('rate');
}
export function sleepIn(min) { st.sleepEnd = min === 'end'; st.sleep = typeof min === 'number' && min > 0 ? Date.now() + min * 60e3 : 0; emit('sleep'); }
export const unit = () => les?.u[st.u] || null;

function tick() {
  if (st.kind !== 'file' || !st.id) return;
  st.t = A.currentTime; if (A.duration && isFinite(A.duration)) st.d = A.duration;
  const m = idx[st.id]?.m || [];
  let k = st.u; while (k + 1 < m.length && m[k + 1] <= st.t + .12) k++; while (k > 0 && m[k] > st.t + .12) k--;
  if (k !== st.u) { st.u = k; emit('unit'); } else emit('time');
  if (st.sleep && Date.now() > st.sleep) { st.sleep = 0; pause(); }
}
A.addEventListener('loadedmetadata', () => { if (A._from) { A.currentTime = A._from; A._from = 0; } });
A.addEventListener('playing', () => { st.load = false; st.on = true; emit('start'); });
A.addEventListener('waiting', () => { st.load = true; emit('time'); });
A.addEventListener('timeupdate', () => { st.load = false; tick(); });
A.addEventListener('pause', () => { if (st.kind === 'file' && st.on && !A.ended && A.paused && A.readyState > 2) { st.on = false; remember(); emit('pause'); } });
A.addEventListener('ended', () => ended());

function remember() { if (st.id) { store.get().at = { id: st.id, t: st.kind === 'file' ? A.currentTime : 0 }; store.save(); } }
function ended() {
  const id = st.id; store.get().heard[id] = 1; store.save();
  st.on = false; st.t = st.d;
  if (st.sleepEnd) { st.sleepEnd = false; emit('end'); return; }
  const nx = st.auto && C.next(id);
  if (nx) play(nx.id, { auto: true }); else emit('end');
}

/* ---- lock screen ---- */
function meta() {
  if (!('mediaSession' in navigator) || !C) return;
  const l = C.byId[st.id], M = navigator.mediaSession;
  try {
    M.metadata = new MediaMetadata({ title: l.t, artist: `${l.line.name} line, station ${l.n}`, album: 'AI Metro', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    const set = (a, f) => { try { M.setActionHandler(a, f); } catch { /* not offered here */ } };
    set('play', resume); set('pause', pause);
    set('seekbackward', () => seekBy(-15)); set('seekforward', () => seekBy(15));
    set('nexttrack', () => { const n = C.next(st.id); if (n) play(n.id, { auto: st.auto }); });
    set('previoustrack', () => { if (st.t > 6 || !C.prev(st.id)) seekTo(0); else play(C.prev(st.id).id, { auto: st.auto }); });
  } catch { /* fine without */ }
}

/* ---- keeping recordings on the phone ---- */
const BOX = 'aimetro-audio';
export async function savedIds() {
  try { const c = await caches.open(BOX), k = await c.keys(); return new Set(k.map(r => decodeURIComponent(new URL(r.url).pathname.split('/').pop().replace('.mp3', '')))); } catch { return new Set(); }
}
export async function keep(ids, onStep) {
  const c = await caches.open(BOX); let n = 0, bad = 0;
  const todo = ids.filter(id => idx[id]);
  const work = async () => {
    while (todo.length) {
      const id = todo.shift(), u = url(id);
      try {
        if (!await c.match(u)) {
          const r = await fetch(u, { cache: 'reload' });
          if (!r.ok || r.status !== 200) throw new Error(r.status);
          for (const k of await c.keys()) if (new URL(k.url).pathname.endsWith(`/${id}.mp3`)) await c.delete(k);
          await c.put(u, r);
        }
      } catch { bad++; }
      onStep?.(++n, bad);
    }
  };
  try { await navigator.storage?.persist?.(); } catch { /* fine */ }
  await Promise.all([work(), work(), work()]);
  return bad;
}
export async function forget(ids) {
  const c = await caches.open(BOX), s = new Set(ids);
  for (const k of await c.keys()) if (s.has(decodeURIComponent(new URL(k.url).pathname.split('/').pop().replace('.mp3', '')))) await c.delete(k);
}
