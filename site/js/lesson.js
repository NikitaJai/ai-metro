// One lesson: cards, pictures, things to play with, exercises, and the voice that can read along.
import { $, $$, el, rich, esc, icon, sleep, sound, tap, today, niceDate, sheet, closeSheet, toast, copyText, calm, plural } from './util.js';
import { openShell, btn } from './shell.js';
import { figure, codeHTML } from './figures.js';
import { mount } from './exercise.js';
import { bogie, board, stamp } from './art.js';
import * as store from './store.js';
import * as audio from './audio.js';
import { widget } from './widgets.js';

let C = null, me = null, termRe = null, termBy = {};
export function init(course) {
  C = course;
  const names = C.terms.map(t => t[0]).filter(n => n.length > 2).sort((a, b) => b.length - a.length);
  C.terms.forEach(t => { termBy[t[0].toLowerCase()] = t; });
  if (names.length) termRe = new RegExp(`(?<![\\w-])(${names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?:s)?(?![\\w-])`, 'i');
  audio.on(onVoice);
}

/* ---- text blocks ---- */
export function blockHTML(b, u, c, n, nextSay) {
  const at = (j = -1) => `data-u="${c}.${n}.${j}"${nextSay ? ` data-say="${c}.${n + 1}.-1"` : ''}`;
  switch (b.k) {
    case 'p': return `<p ${at()}>${rich(b.x)}</p>`;
    case 'ul': return `<ul>${b.x.map((x, j) => `<li ${at(j)}>${rich(x)}</li>`).join('')}</ul>`;
    case 'tip': return `<aside class="tip" ${at()}>${bogie({ size: 50, sign: 'TIP' })}<p>${rich(b.x)}</p></aside>`;
    case 'fig': return `<div ${at()}>${figure(b)}</div>`;
    case 'code': return `<div class="codebox" ${at()}><pre class="code"><code>${codeHTML(b.x, b.l)}</code></pre>${b.out ? `<pre class="out"><code>${esc(b.out)}</code></pre>` : ''}</div>`;
    case 'recap': return `<div class="recap"><div class="recap-h">${bogie({ size: 74, mood: 'yay', sign: 'RECAP' })}<h2>Remember</h2></div><ol>${b.x.map((x, j) => `<li ${at(j)}>${rich(x)}</li>`).join('')}</ol></div>`;
    case 'iv': return `<div class="iv"><p class="iv-l">In an interview</p><h2 ${at(0)}>${rich(b.q)}</h2><button class="btn alt" data-show>Show a good answer</button><div class="iv-a" hidden>${b.a.map((x, j) => `<p ${at(j + 1)}>${rich(x)}</p>`).join('')}</div></div>`;
    default: return '';
  }
}
export function cardNode(card, c) {
  const d = document.createElement('div');
  if (card.h) d.append(el(`<h2 data-u="${c}.-1.-1">${rich(card.h)}</h2>`));
  card.b.forEach((b, n) => {
    if (b.k === 'w') { const h = el(`<section class="w" data-w="${b.n}"></section>`); d.append(h); widget(h, b.n, b.o); return; }
    const html = blockHTML(b, null, c, n, card.b[n + 1]?.k === 'say');
    if (html) d.append(el(html));
  });
  $$('[data-show]', d).forEach(b => { b.onclick = () => { b.nextElementSibling.hidden = false; b.remove(); }; });
  return d;
}

/* ---- words from earlier stations get a dotted line; a tap explains them ---- */
function linkTerms(node, meta, seen) {
  if (!termRe) return;
  let left = 3;
  for (const p of $$('p[data-u],li[data-u]', node)) {
    if (!left) break;
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let t;
    while ((t = w.nextNode())) {
      if (t.parentElement.closest('code,b,button,.fx')) continue;
      const m = termRe.exec(t.data); if (!m) continue;
      const k = (termBy[m[0].toLowerCase()] ? m[0] : m[1]).toLowerCase(), T = termBy[k];
      const home = T && C.byId[T[2]];
      if (!home || home.i >= meta.i || seen.has(k)) continue;
      seen.add(k); left--;
      const r = t.splitText(m.index); r.splitText(m[0].length);
      const b = el(`<button class="term">${esc(m[0])}</button>`); r.replaceWith(b);
      b.onclick = () => explain(T);
      break;
    }
  }
}
export function explain(T) {
  const home = C.byId[T[2]];
  const s = sheet(`<h3>${esc(T[0])}</h3><p>${rich(T[1])}</p>${home ? `<button class="btn alt" data-go>Go to station ${home.line.code} ${home.n}: ${esc(home.t)}</button>` : ''}`, { label: T[0] });
  $('[data-go]', s)?.addEventListener('click', () => { closeSheet(); open(home.id); });
}

/* ---- opening and moving ---- */
export async function open(id, { card = null, listen = false } = {}) {
  const meta = C.byId[id]; if (!meta) return;
  const sh = openShell({ label: meta.t, css: meta.line.css, hash: id, more: menu, onClose: () => { if (me?.id === id) { const x = me; me = null; if (audio.st.id === id && !audio.st.auto) { audio.pause(); audio.close(); } void x; } } });
  sh.page(el(`<div class="wait">${bogie({ size: 90, mood: 'think', sign: '…' })}</div>`), 0);
  let les;
  try { les = await audio.lessonData(id); } catch {
    if (!sh.dead) sh.page(el(`<div class="wait">${bogie({ size: 110, mood: 'oops', sign: 'OOPS' })}<h2>This station didn't open</h2><p>There is no internet and this lesson isn't on your phone yet. Open the app once with internet and it is saved for later.</p></div>`), 0);
    return;
  }
  if (sh.dead) return;
  const pages = les.cards.map((c, n) => (c.x ? { t: 'x', x: c.x, c: n, key: `${id}.${n}` } : { t: 'c', card: c, c: n }));
  pages.push({ t: 'done' });
  me = { id, meta, les, sh, pages, i: 0, right: 0, wrong: 0, seen: new Set(), follow: false };
  const o = store.get().open;
  if (card == null && o?.l === id && o.c > 0) card = o.c;
  if (card != null) { const k = pages.findIndex(p => p.c === card); if (k > 0) me.i = k; }
  sh.onNext = sw => { if (!me || me.sh !== sh) return; const p = me.pages[me.i]; if (p.t === 'x' && !p.done) return; if (sw && p.t === 'done') return; go(1); };
  sh.onBack = () => { if (me?.sh === sh && me.i > 0) go(-1); };
  draw(0);
  if (listen) startVoice();
}
function go(d, quiet) {
  const i = me.i + d;
  if (i < 0 || i >= me.pages.length) return;
  me.i = i; draw(d);
  if (!quiet) me.follow = false;
}
function draw(dir) {
  const p = me.pages[me.i], sh = me.sh, last = me.pages.length - 1;
  sh.progress(me.i / last);
  if (p.t === 'c') {
    const n = cardNode(p.card, p.c);
    if (me.i === 0) n.prepend(el(`<div class="arrivebox">${board({ code: me.meta.line.code, num: me.meta.n, of: me.meta.line.lessons.length, line: me.meta.line.name, title: me.meta.t, sub: me.meta.goal, prev: C.prev(me.id)?.t, next: C.next(me.id)?.t })}</div>`));
    linkTerms(n, me.meta, me.seen);
    sh.page(n, dir);
    store.get().open = { l: me.id, c: p.c }; store.save();
    foot(me.i + 1 === last ? 'Finish' : 'Next');
    paint();
  } else if (p.t === 'x') {
    const h = el(`<div class="ex">${p.again ? '<p class="again">Once more, you know this now</p>' : ''}</div>`);
    sh.page(h, dir); foot(null);
    if (p.done) p.done = false;
    mount(h, p.x, ok => answered(p, ok));
  } else done();
}
function foot(next) {
  const row = el('<div class="row"></div>');
  const v = el(`<button class="ib big" data-voice aria-label="Listen">${icon(audio.st.on && audio.st.id === me.id ? 'pause' : 'listen', 26)}</button>`);
  v.onclick = startVoice; row.append(v);
  if (next) row.append(btn(next, () => go(1), 'wide')); else row.append(el('<p class="foot-hint">Pick your answer</p>'));
  me.sh.footer(row);
}
const YES = ['Right!', 'Exactly.', 'Yes!', 'You got it.', 'Correct.', 'Nice one.'], NO = ['Not quite.', 'Almost.', 'Not this time.', 'Good try.'];
export function verdict(ok, text, onNext, label = 'Next') {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const f = el(`<div class="fb ${ok ? 'ok' : 'ko'}" role="status">${bogie({ size: 64, mood: ok ? 'yay' : 'oops', sign: ok ? 'YES' : 'HMM' })}<div><h3>${icon(ok ? 'check' : 'cross', 20)} ${pick(ok ? YES : NO)}</h3><p>${rich(text || '')}</p></div></div>`);
  f.append(btn(label, onNext, 'wide'));
  return f;
}
function answered(p, ok) {
  p.done = true;
  if (!p.again) {
    store.grade(p.key, ok ? 1 : 0);
    if (ok) { me.right++; store.points(2); } else me.wrong++;
  }
  if (!ok) { // comes back once more before the lesson ends
    let k = me.pages.findIndex((q, i) => i > me.i && (q.t === 'done' || (q.t === 'c' && q.card.b.some(b => b.k === 'recap' || b.k === 'iv'))));
    me.pages.splice(k, 0, { t: 'x', x: p.x, c: p.c, key: p.key, again: true });
  }
  me.sh.footer(verdict(ok, p.x.e, () => go(1)));
}

/* ---- the end of a lesson: the stamp ---- */
function done() {
  const { meta, right, wrong } = me, all = right + wrong, stars = all === 0 ? 1 : right === all ? 3 : right / all >= .6 ? 2 : 1;
  const first = store.finish(me.id, stars), nx = C.next(me.id), S = store.get();
  if (audio.st.id === me.id && !audio.st.on) audio.close();
  const l = meta.line, left = l.lessons.filter(x => !S.done[x.id]).length, rot = (meta.i * 37 % 23) - 11;
  const n = el(`<div class="end"><div class="end-top"><div class="stampwrap">${stamp({ code: l.code, num: meta.n, title: meta.t, css: l.css, date: niceDate(today()), size: 190, rot })}</div>
    <div class="end-train">${bogie({ size: 104, mood: 'yay', sign: `${l.code} ${meta.n}` })}</div></div>
    <h2>${first ? 'Station stamped' : 'Visited again'}</h2>
    <p class="stars" aria-label="${stars} of 3 stars">${[1, 2, 3].map(k => `<span class="${k <= stars ? 'on' : ''}">${icon('star', 34)}</span>`).join('')}</p>
    <p class="end-t">${all ? `${right} of ${all} right the first time. ` : ''}+${first ? 20 + right * 2 : 6 + right * 2} points.${left ? ` ${plural(left, 'station')} left on this line.` : ' You finished this line!'}</p></div>`);
  me.sh.page(n, 1); me.sh.progress(1); sound('done'); tap();
  const f = el('<div class="col"></div>');
  if (!left && !S.passed[l.code]) f.append(btn('Take the line test', () => dispatchEvent(new CustomEvent('go', { detail: { exam: l.code } })), 'wide'));
  if (nx) f.append(btn(`Next: ${esc(nx.t)}`, () => open(nx.id), `wide ${!left && !S.passed[l.code] ? 'alt' : ''}`));
  f.append(btn('Back to the map', () => me.sh.close(), 'wide ghost'));
  me.sh.footer(f);
  dispatchEvent(new CustomEvent('progress'));
}

/* ---- reading along ---- */
function startVoice() {
  if (!me) return;
  if (audio.st.id === me.id && audio.st.on) { audio.pause(); return; }
  me.follow = true;
  const p = me.pages[me.i], c = p.t === 'c' ? p.c : null;
  if (audio.st.id === me.id && !audio.st.auto && audio.unit()?.[0] === c) { audio.resume(); return; }
  const from = c != null ? c : me.pages.slice(me.i).find(q => q.t === 'c')?.c ?? 0;
  audio.play(me.id, { card: from });
}
function onVoice(s, what) {
  if (!me || s.id !== me.id) { if (me) { const b = $('[data-voice]', me.sh.root); if (b && what !== 'time') b.innerHTML = icon('listen', 26); } return; }
  const b = $('[data-voice]', me.sh.root);
  if (b && what !== 'time') { b.innerHTML = icon(s.on ? 'pause' : 'listen', 26); b.classList.toggle('live', s.on); b.setAttribute('aria-label', s.on ? 'Pause the voice' : 'Listen'); }
  if (what === 'unit' || what === 'start') {
    const u = audio.unit();
    if (u && me.follow) {
      const k = me.pages.findIndex(p => p.t === 'c' && p.c === u[0]);
      if (k >= 0 && k !== me.i) { const d = Math.sign(k - me.i); me.i = k; draw(d); me.follow = true; }
    }
    paint();
  } else if (what === 'end') {
    paint(true);
    const k = me.pages.findIndex(p => p.t === 'x' && !p.done);
    if (me.follow && k >= 0) { toast('That was the whole lesson. Now try it yourself.'); me.i = k; draw(1); }
  } else if (what === 'error') { toast('This phone has no voice for this right now.'); if (b) b.innerHTML = icon('listen', 26); }
  else if (what === 'close' || what === 'pause') paint(what === 'close');
}
function paint(off) {
  if (!me) return;
  $$('.speaking', me.sh.body).forEach(x => x.classList.remove('speaking'));
  const u = audio.st.id === me.id && audio.unit(); if (off || !u) return;
  const k = u.slice(0, 3).join('.'), e = $(`[data-u="${k}"],[data-say="${k}"]`, me.sh.body);
  if (!e) return;
  const box = e.closest('.iv-a'); if (box?.hidden) { box.hidden = false; box.previousElementSibling?.remove(); }
  e.classList.add('speaking');
  if (audio.st.on) { const r = e.getBoundingClientRect(), v = me.sh.body.getBoundingClientRect(); if (r.bottom > v.bottom - 12 || r.top < v.top) e.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); }
}

/* ---- the ⋯ menu: ask Claude, text size, jump ---- */
export function askLinks(topic, line) {
  const about = `"${topic}" (${line})`;
  return [
    ['Explain it even simpler', `I am learning AI from the basics. Please explain ${about} in very simple English, as if I am new to it, with one everyday example from India. Keep it short. Then ask me one question to check that I understood.`],
    ['Quiz me on it', `Please quiz me on ${about}. Ask 5 questions, one at a time, from easy to hard. Wait for my answer each time, tell me kindly what was right or wrong, and explain in very simple English.`],
    ['Practise it as an interview', `Act as a friendly interviewer for an AI or machine learning job. Interview me on ${about}. Ask one question at a time and wait for my answer. After each answer give me a score out of 10, what was missing, and a better answer in simple English.`],
    ['Show me it in code', `Please show me ${about} in short, simple Python code with comments, then explain it line by line in very simple English, and give me one small exercise to try myself.`],
  ];
}
export function askSheet(topic, line) {
  const L = askLinks(topic, line);
  const s = sheet(`<h3>Ask Claude</h3><p>Opens Claude with the question ready. It is copied too, so you can paste it if the box is empty.</p><div class="menu">${L.map(([t, q], i) => `<a class="mi" data-i="${i}" href="https://claude.ai/new?q=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">${icon('ask')}<span>${esc(t)}</span></a>`).join('')}</div>`, { label: 'Ask Claude' });
  $$('.mi', s).forEach(a => a.addEventListener('click', () => { copyText(L[+a.dataset.i][1]).then(ok => ok && toast('Question copied')); }));
}
function menu() {
  const S = store.get(), heads = me.pages.map((p, i) => (p.t === 'c' && p.card.h ? [i, p.card.h] : null)).filter(Boolean);
  const s = sheet(`<h3>${esc(me.meta.t)}</h3><div class="menu"><button class="mi" data-ask>${icon('ask')}<span>Ask Claude about this</span></button></div>
    <p class="lab">Text size</p><div class="seg" data-size>${[[15, 'Small'], [17, 'Normal'], [19, 'Large'], [22, 'Huge']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${S.set.size === v}">${t}</button>`).join('')}</div>
    <p class="lab">Voice speed</p><div class="seg" data-rate>${[.8, 1, 1.15, 1.3, 1.5].map(v => `<button data-v="${v}" aria-pressed="${S.set.rate === v}">${v}×</button>`).join('')}</div>
    ${heads.length ? `<p class="lab">Jump to</p><div class="menu">${heads.map(([i, h]) => `<button class="mi" data-i="${i}">${icon('next')}<span>${rich(h)}</span></button>`).join('')}</div>` : ''}`, { label: 'Lesson menu' });
  $('[data-ask]', s).onclick = () => askSheet(me.meta.t, me.meta.line.name);
  $$('[data-size] button', s).forEach(b => { b.onclick = () => { S.set.size = +b.dataset.v; store.save(); applyTheme(S.set); $$('[data-size] button', s).forEach(z => z.setAttribute('aria-pressed', z === b)); }; });
  $$('[data-rate] button', s).forEach(b => { b.onclick = () => { audio.setRate(+b.dataset.v); $$('[data-rate] button', s).forEach(z => z.setAttribute('aria-pressed', z === b)); }; });
  $$('[data-i]', s).forEach(b => { b.onclick = () => { closeSheet(); const d = +b.dataset.i - me.i; if (d) { me.i += d; draw(Math.sign(d)); me.follow = false; } }; });
}
export { sleep };
