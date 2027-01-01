// Starts the app: loads the course, draws the tabs, opens lessons, keeps the saved copy up to date.
import { $, $$, esc, icon, getJSON, toast, tone, closeSheet, plural, moved } from './util.js';
import * as store from './store.js';
import * as audio from './audio.js';
import * as lesson from './lesson.js';
import { isOpen } from './shell.js';
import { bogie, platform, bowSVG, dood } from './art.js';
import * as listen from './listen.js';
import * as practice from './practice.js';
import * as job from './job.js';
import * as me from './me.js';

export let C = null;
const TABS = [['map', 'Map', 'map'], ['listen', 'Listen', 'listen'], ['practice', 'Practice', 'practice'], ['job', 'Job', 'job'], ['me', 'Me', 'me']];
let tab = 'map', openLine = null;
const scrolls = {};

function course(d) {
  const all = [], byId = {};
  d.lines.forEach((l, k) => {
    l.k = k; l.css = tone(l.code.toLowerCase());
    l.lessons.forEach((x, i) => { Object.assign(x, { line: l, n: i + 1, i: all.length }); all.push(x); byId[x.id] = x; });
  });
  const c = { ...d, all, byId, byCode: Object.fromEntries(d.lines.map(l => [l.code, l])), next: id => all[byId[id].i + 1], prev: id => all[byId[id].i - 1] };
  // where to go next: the first station not done yet, counted from the last one finished
  c.now = () => {
    const D = store.get().done, o = store.get().open;
    if (o && byId[o.l] && !D[o.l]) return byId[o.l];
    let last = -1, day = -1;
    for (const id in D) if (byId[id] && (D[id].last || 0) >= day && (D[id].last > day || byId[id].i > last)) { last = byId[id].i; day = D[id].last || 0; }
    return all.slice(last + 1).find(x => !D[x.id]) || all.find(x => !D[x.id]) || null;
  };
  return c;
}

/* ---- the map ---- */
// In Safari on a phone: the app on the Home Screen keeps its own progress, so the icon should come first.
const inSafari = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
function drawMap(page) {
  const S = store.get(), now = C.now(), n = Object.keys(S.done).filter(id => C.byId[id]).length, at = now || C.all[C.all.length - 1], l = at.line;
  const part = S.open?.l === at.id && S.open.c > 0, today = store.doneToday(), streak = store.streakNow(), mood = today >= S.goal ? 'yay' : 'happy';
  const hour = new Date().getHours(), icon1st = inSafari && !S.hello;
  const words = !now ? 'You have been at every station. Now keep your memory fresh with the daily ticket.'
    : !n && !part ? 'Hello, I am Bogie. I take you from zero to your first AI job, one short stop at a time. Ready?'
      : today >= S.goal ? 'Goal done for today. You can rest, or ride one more stop.'
        : part ? 'You stopped in the middle here. Shall we go on?'
          : streak > 2 && today === 0 ? `${streak} days in a row. One stop keeps it going.`
            : hour < 12 ? 'Good morning. One stop with your tea?' : hour > 20 ? 'One short stop before you sleep?' : 'Doors are open. Hop in.';
  page.innerHTML = `<header class="top"><h1>AI Metro</h1></header>
    <div class="herow">${bowSVG()}<section class="hero" style="${l.css}" data-code="${l.code}"><p class="kick">${now ? (n || part ? 'Next station' : 'Your first station') : 'Last stop'}</p><h2>${esc(at.t)}</h2><p>${esc(l.name)}, ${at.n} of ${l.lessons.length}</p><div class="stagew">${platform({ sign: `${l.code} ${at.n}`, mood })}</div></section></div>
    <div class="go"><button class="btn" data-open="${at.id}">${icon('play', 22)} ${!n && !part ? 'Start learning' : part ? 'Go on' : now ? 'Next station' : 'Ride it again'}</button></div>
    <div class="stats"><button data-tab="me"><b>${icon('flame', 21)}${streak}</b>${streak === 1 ? 'day in a row' : 'days in a row'}</button><button data-tab="me"><b>${icon('flag', 21)}${today}/${S.goal}</b>stations today</button><button data-tab="me"><b>${icon('map', 21)}${n}</b>of ${C.all.length} stations</button></div>
    <div class="say">${bogie({ size: 62, mood, sign: 'HI' })}${icon1st ? '<p>Put me on your Home Screen first. Then I open full screen, and your progress stays in one place.<span class="say-b"><button data-how>Show me how</button><button data-later>Not now</button></span></p>' : `<p>${esc(words)}</p>`}</div>
    <section class="sec"><h2>${plural(C.lines.length, 'line')}, one destination: your job</h2><p>Go in order if you are new. Every station is open, so jump wherever you like.</p></section>
    <div class="lines"></div>`;
  if (icon1st) { $('[data-how]', page).onclick = me.homeHelp; $('[data-later]', page).onclick = () => { S.hello = 1; store.save(true); drawMap(page); }; }
  if (openLine == null) openLine = l.code;
  const box = $('.lines', page); drawLines(box);
  box.onclick = e => {
    const b = e.target.closest('[data-line]'); if (!b) return;
    const code = b.dataset.line, y = b.getBoundingClientRect().top; openLine = openLine === code ? '' : code; drawLines(box);
    const x = $(`[data-line=${code}]`, box); scrollBy(0, x.getBoundingClientRect().top - Math.min(y, 90)); x.focus({ preventScroll: true });
  };
}
/* The lines are a board of pins in two columns, read from left to right. The open line unfolds between them, the job is always the last pin. */
function drawLines(box) {
  const L = C.lines, end = L.length - 1, k = L.findIndex(l => l.code === openLine);
  box.innerHTML = k < 0 ? pins(L.slice(0, end), 'Small steps, big dreams') + pin(L[end], 'wide')
    : pins(L.slice(0, k), 'One stop a day') + trackHTML(L[k]) + pins(L.slice(k + 1, end), 'Small steps, big dreams') + (k < end ? pin(L[end], 'wide') : '');
}
const doneOn = l => l.lessons.filter(x => store.get().done[x.id]).length;
function pin(l, cls) {
  const d = doneOn(l), all = l.lessons.length;
  return `<button class="pin p${l.k % 4} ${cls}" data-line="${l.code}" style="${l.css}" aria-expanded="false"><span class="pin-art"><i class="pin-n">${d === all ? icon('check', 15) : l.k + 1}</i>${dood(l.code, cls === 'tall' ? 88 : 74)}</span><span class="pin-text"><b>${esc(l.name)}</b><small>${esc(l.tag)}</small><span class="pr"><i><u style="width:${d / all * 100}%"></u></i>${d}/${all}</span></span></button>`;
}
function pins(list, words) {
  if (!list.length) return '';
  const col = ['', '']; list.forEach((l, i) => { col[i % 2] += pin(l, (i + (i >> 1)) % 2 ? '' : 'tall'); });
  if (list.length % 2) col[1] += `<div class="pin note"><p>${words}</p><i></i></div>`;
  return `<div class="pins"><div>${col[0]}</div><div>${col[1]}</div></div>`;
}
// the stations of one line on a ribbon with white stitches; the part you have done is darker
function trackHTML(l) {
  const S = store.get(), now = C.now(), d = doneOn(l), all = l.lessons.length, H = 72, xs = l.lessons.map((_, i) => [32, 32, 62, 62, 62, 32][(i + l.k) % 6]); xs.push(xs[all - 1]);
  const way = l.lessons.map((x, i) => { const y = (i + .5) * H; return [!!S.done[x.id], `<path d="M${xs[i]} ${y}C${xs[i]} ${y + H * .55} ${xs[i + 1]} ${y + H * .45} ${xs[i + 1]} ${y + H}"/>`]; });
  const ok = `<svg viewBox="3.800 5.300 16.400 14.700"><path d="M12 19.500C4 14.500 3.500 9.500 6 7c2-2 4.800-1.300 6 1.200C13.200 5.700 16 5 18 7c2.500 2.500 2 7.500-6 12.500z" fill="var(--line)"/></svg>${icon('check', 17)}`;
  return `<section class="ln" style="${l.css};--h:${H}px"><button class="ln-h" data-line="${l.code}" aria-expanded="true">${dood(l.code, 52)}<span><b>${esc(l.name)}</b><small>${esc(l.tag)}</small></span><em>${d}/${all}</em>${icon('down', 20)}</button>
    <div class="ln-b"><svg class="way" width="100" height="${xs.length * H}" fill="none" stroke-linecap="round" aria-hidden="true"><g stroke="var(--mid)" stroke-width="9">${way.map(w => w[1]).join('')}</g><g stroke="var(--line)" stroke-width="9">${way.map(w => (w[0] ? w[1] : '')).join('')}</g><g stroke="var(--panel)" stroke-width="1.600" stroke-dasharray="5 6">${way.map(w => w[1]).join('')}</g></svg>
    ${l.lessons.map((x, i) => { const o = S.done[x.id], here = now === x; return `<button class="stop ${o ? 'ok' : ''} ${here ? 'here' : ''}" data-open="${x.id}">${here ? `<span style="position:absolute;left:${xs[i]}px;top:50%;width:0">${bogie({ size: 54, sign: 'YOU' })}</span>` : `<i style="left:${xs[i]}px">${o ? ok : x.n}</i>`}<span><b>${esc(x.t)}</b><small>${o ? `<span class="tiny-stars" aria-label="${o.s} of 3 stars">${[1, 2, 3].map(k => icon('star', 15, k <= o.s ? '' : 'off')).join('')}</span>` : `${x.min} min${x.w.length ? ' · something to play with' : ''}`}</small></span></button>`; }).join('')}
    <button class="stop exam ${S.passed[l.code] ? 'ok' : ''}" data-exam="${l.code}"><i style="left:${xs[all]}px">${dood('tests', 44)}</i><span><b>Line test</b><small>${S.passed[l.code] ? `Passed with ${S.passed[l.code]}%` : '10 questions, 80% to pass'}</small></span></button></div></section>`;
}

/* ---- tabs ---- */
function bar() {
  const b = $('#bar');
  b.innerHTML = TABS.map(([id, t, ic]) => `<button data-tab="${id}">${icon(ic, 25)}${t}</button>`).join('');
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tab],[data-open],[data-exam],[data-listen]'); if (!t || t.closest('#lesson') && !t.dataset.tab) return;
    if (t.dataset.tab) { closeSheet(); show(t.dataset.tab, true); }
    else if (t.dataset.open && t.tagName === 'BUTTON') { closeSheet(); lesson.open(t.dataset.open); }
    else if (t.dataset.exam) practice.exam(t.dataset.exam);
    else if (t.dataset.listen) { audio.play(t.dataset.listen, { auto: true }); }
  });
}
export function show(id, tapped) {
  if (tapped) moved();
  const same = id === tab && $('#page').childElementCount > 0;
  if (tapped && same) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (!same) scrolls[tab] = scrollY;
  tab = id;
  const page = $('#page');
  $$('#bar button').forEach(b => { if (b.dataset.tab === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  ({ map: drawMap, listen: listen.draw, practice: practice.draw, job: job.draw, me: me.draw })[id](page);
  mini();
  if (tapped) { history.replaceState(null, '', '#' + id); scrollTo(0, scrolls[id] || 0); page.focus({ preventScroll: true }); }
}
const redraw = () => { const y = scrollY; show(tab); scrollTo(0, y); };

/* ---- the small player above the tabs ---- */
function mini() {
  const m = $('#mini'), s = audio.st, on = !!s.id && tab !== 'listen';
  document.body.classList.toggle('has-mini', on); m.hidden = !on; if (!on) return;
  const l = C.byId[s.id];
  m.style.cssText = `${l.line.css};--p:${s.d ? s.t / s.d * 100 : 0}%`;
  m.innerHTML = `<button data-tab="listen"><b>${esc(l.t)}</b><small>${esc(l.line.name)} line</small></button><button class="ib" data-t aria-label="${s.on ? 'Pause' : 'Play'}">${icon(s.on ? 'pause' : 'play', 26)}</button><button class="ib" data-x aria-label="Close the player">${icon('close', 22)}</button>`;
  $('[data-t]', m).onclick = e => { e.stopPropagation(); audio.toggle(); };
  $('[data-x]', m).onclick = e => { e.stopPropagation(); audio.close(); };
}

/* ---- new versions ---- */
async function worker() {
  if (!('serviceWorker' in navigator) || !/^https:|^http:\/\/(localhost|127\.)/.test(location.href)) return;
  try {
    const had = !!navigator.serviceWorker.controller, r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    let done = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || done) return; done = true; if (!isOpen() && !audio.st.on) location.reload(); else toast('A new version is ready. It opens next time.'); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r?.update().catch(() => {}); });
  } catch (e) { console.warn('no offline copy', e); }
}

async function start() {
  try { C = course(await getJSON('data/index.json')); } catch {
    $('#page').innerHTML = `<div class="wait">${bogie({ size: 120, mood: 'oops', sign: 'OOPS' })}<h2>The doors did not open</h2><p>Please check the internet and try again.</p><button class="btn" onclick="location.reload()">Try again</button></div>`; return;
  }
  lesson.init(C); practice.init(C); listen.init(C); job.init(C); me.init(C, redraw);
  bar();
  audio.on((s, what) => {
    if (what === 'time' || what === 'unit') { $('#mini').style.setProperty('--p', (s.d ? s.t / s.d * 100 : 0) + '%'); return; }
    mini();
    if (what === 'slow') toast('The internet is slow here, so your phone reads this one with its own voice.', 6000);
    if (what === 'deaf') toast('This phone does not play the recording, so it reads with its own voice. An iPhone update may help.', 7000);
  });
  audio.init(C);
  addEventListener('progress', redraw); addEventListener('closed', redraw);
  addEventListener('go', e => { if (e.detail.exam) practice.exam(e.detail.exam); if (e.detail.lesson) lesson.open(e.detail.lesson); if (e.detail.tab) show(e.detail.tab, true); });
  const h = decodeURIComponent(location.hash.slice(1)), t = TABS.find(x => x[0] === h);
  history.replaceState(null, '', t ? '#' + h : location.pathname);
  show(t ? h : 'map');
  if (C.byId[h]) lesson.open(h);
  worker();
}
start();
