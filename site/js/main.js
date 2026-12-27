// Starts the app: loads the course, draws the tabs, opens lessons, keeps the saved copy up to date.
import { $, $$, el, esc, icon, getJSON, toast, two, closeSheet, plural, moved } from './util.js';
import * as store from './store.js';
import * as audio from './audio.js';
import * as lesson from './lesson.js';
import { isOpen } from './shell.js';
import { bogie, platform, board } from './art.js';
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
    const v = l.code.toLowerCase();
    l.k = k; l.color = `var(--l-${v})`;
    if (l.code === 'JB') l.on = 'var(--on-jb)';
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
  const part = S.open?.l === at.id && S.open.c > 0, today = store.doneToday(), streak = store.streakNow();
  const hour = new Date().getHours(), icon1st = inSafari && !S.hello;
  const words = !now ? 'You have been at every station. Now keep your memory fresh with the daily ticket.'
    : !n && !part ? 'Hello, I am Bogie. I take you from zero to your first AI job, one short stop at a time. Ready?'
      : today >= S.goal ? 'Goal done for today. You can rest, or ride one more stop.'
        : part ? 'You stopped in the middle here. Shall we go on?'
          : streak > 2 && today === 0 ? `${streak} days in a row. One stop keeps it going.`
            : hour < 12 ? 'Good morning. One stop with your tea?' : hour > 20 ? 'One short stop before you sleep?' : 'Doors are open. Hop in.';
  page.innerHTML = `<section class="hero" data-code="${l.code}">${board({ code: l.code, num: at.n, title: at.t, sub: now ? (n || part ? 'Next station' : 'Your first station') : 'Last stop', prev: C.prev(at.id)?.t, next: C.next(at.id)?.t })}${platform({ sign: l.code + ' ' + at.n, mood: today >= S.goal ? 'yay' : 'happy', dark: l.on !== '#fff' })}</section>
    <div class="go"><button class="btn" data-open="${at.id}">${icon('play', 22)} ${!n && !part ? 'Start learning' : part ? 'Go on' : now ? 'Next station' : 'Ride it again'}</button></div>
    <div class="stats"><button data-tab="me"><b>${icon('flame', 21)}${streak}</b>${streak === 1 ? 'day in a row' : 'days in a row'}</button><button data-tab="me"><b>${icon('flag', 21)}${today}/${S.goal}</b>stations today</button><button data-tab="me"><b>${icon('map', 21)}${n}</b>of ${C.all.length} stations</button></div>
    <div class="say">${bogie({ size: 62, mood: today >= S.goal ? 'yay' : 'happy', sign: 'HI' })}${icon1st ? '<p>Put me on your Home Screen first. Then I open full screen, and your progress stays in one place.<span class="say-b"><button data-how>Show me how</button><button data-later>Not now</button></span></p>' : `<p>${esc(words)}</p>`}</div>
    <section class="sec" style="padding-bottom:12px"><h2>${plural(C.lines.length, 'line')}, one destination: your job</h2><p>Go in order if you are new. Every station is open, so jump wherever you like.</p></section>
    <ol class="lines">${C.lines.map(lineHTML).join('')}</ol>`;
  if (icon1st) { $('[data-how]', page).onclick = me.homeHelp; $('[data-later]', page).onclick = () => { S.hello = 1; store.save(true); drawMap(page); }; }
  if (openLine == null) openLine = l.code;
  $$('.ln', page).forEach(li => {
    if (li.dataset.code === openLine) openTrack(li);
    $('.ln-h', li).onclick = () => {
      const was = li.hasAttribute('data-open');
      $$('.ln[data-open]', page).forEach(x => { const above = x.getBoundingClientRect().top < li.getBoundingClientRect().top, h = $('.ln-b', x).offsetHeight; x.removeAttribute('data-open'); $('.ln-b', x).remove(); $('.ln-h', x).setAttribute('aria-expanded', false); if (above) scrollBy(0, -h); });
      openLine = was ? '' : li.dataset.code; if (!was) openTrack(li);
    };
  });
}
function lineHTML(l) {
  const S = store.get(), d = l.lessons.filter(x => S.done[x.id]).length;
  return `<li class="ln" data-code="${l.code}" style="--line:${l.color};--on:${l.on}"><button class="ln-h" aria-expanded="false">${icon(l.icon, 30)}<span><b>${esc(l.name)}</b><small>${esc(l.tag)}</small></span><em>${d === l.lessons.length ? icon('check', 24) : `${d}/${l.lessons.length}`}</em>${icon('down', 20, 'down')}</button></li>`;
}
// the stations of one line on a track that changes direction in 45 degree bends, as on metro maps
function openTrack(li) {
  const l = C.byCode[li.dataset.code], S = store.get(), now = C.now(), H = 70, xs = l.lessons.map((_, i) => [30, 30, 62, 62, 62, 30][(i + l.k) % 6]);
  const ex = xs[xs.length - 1]; xs.push(ex);
  let p = `M${xs[0]} ${H / 2}`;
  for (let i = 1; i < xs.length; i++) { const y0 = (i - .5) * H, y1 = (i + .5) * H, dx = Math.abs(xs[i] - xs[i - 1]), m = (y0 + y1) / 2; p += dx ? `L${xs[i - 1]} ${m - dx / 2}L${xs[i]} ${m + dx / 2}L${xs[i]} ${y1}` : `L${xs[i]} ${y1}`; }
  li.setAttribute('data-open', ''); $('.ln-h', li).setAttribute('aria-expanded', true);
  const b = el(`<div class="ln-b"><svg class="way" width="100" height="${xs.length * H}" aria-hidden="true"><path d="${p}" fill="none" stroke="var(--line)" stroke-width="7" stroke-linejoin="round"/></svg>
    ${l.lessons.map((x, i) => { const o = S.done[x.id], here = now === x; return `<button class="stop ${o ? 'ok' : ''} ${here ? 'here' : ''}" data-open="${x.id}">${here ? `<span style="position:absolute;left:${xs[i]}px;top:50%;width:0">${bogie({ size: 54, sign: 'YOU' })}</span>` : `<i style="left:${xs[i]}px">${o ? icon('check', 18) : x.n}</i>`}<span><b>${esc(x.t)}</b><small>${o ? `<span class="tiny-stars" aria-label="${o.s} of 3 stars">${[1, 2, 3].map(k => icon('star', 15, k <= o.s ? '' : 'off')).join('')}</span>` : `${x.min} min${x.w.length ? ' · something to play with' : ''}`}</small></span></button>`; }).join('')}
    <button class="stop exam ${S.passed[l.code] ? 'ok' : ''}" data-exam="${l.code}"><i style="left:${ex}px">${S.passed[l.code] ? icon('check', 15) : ''}</i><span><b>Line test</b><small>${S.passed[l.code] ? `Passed with ${S.passed[l.code]}%` : '10 questions, 80% to pass'}</small></span></button></div>`);
  li.append(b);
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
  const page = $('#page'), at = C.now() || C.all[C.all.length - 1];
  document.documentElement.style.setProperty('--line', at.line.color); document.documentElement.style.setProperty('--on', at.line.on);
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
  m.style.setProperty('--line', l.line.color);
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
export { two };
