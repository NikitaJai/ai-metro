// The Practice tab: the daily ticket (questions that come back at the right time), line tests, flash cards, mistakes, interviews, toys.
import { $, $$, el, esc, rich, icon, shuffle, getJSON, getting, moved, today, sound, tap, plural, toast } from './util.js';
import { openShell, btn } from './shell.js';
import { mount } from './exercise.js';
import { bogie } from './art.js';
import { verdict, askSheet } from './lesson.js';
import { widget } from './widgets.js';
import * as store from './store.js';
import * as lab from './lab.js';

let C = null;
export function init(c) { C = c; lab.init(c); }
// question keys: "lesson.card" from lessons, "t:Name" words, "i:lesson" interview questions, "b:n" question bank
const isQ = k => !/^[tib]:/.test(k) && C.byId[k.slice(0, k.lastIndexOf('.'))];
const due = () => store.dueKeys(k => isQ(k) || k[0] === 't');
export async function question(key) {
  const p = key.lastIndexOf('.'), id = key.slice(0, p), l = C.byId[id]; if (!l) return null;
  const d = await getJSON(`data/${l.line.code.toLowerCase()}.json`), x = d.lessons.find(a => a.id === id)?.cards[+key.slice(p + 1)]?.x;
  return x ? { x, l, key } : null;
}
const lines = L => Promise.all(L.map(l => getJSON(`data/${l.code.toLowerCase()}.json`)));       // all at once, not one after the other
async function allOf(lessons) {
  const out = []; await lines([...new Set(lessons.map(l => l.line))]);
  for (const line of new Set(lessons.map(l => l.line))) {
    const d = await getJSON(`data/${line.code.toLowerCase()}.json`);
    for (const l of lessons) if (l.line === line) d.lessons[l.n - 1].cards.forEach((c, i) => { if (c.x) out.push({ x: c.x, l, key: `${l.id}.${i}` }); });
  }
  return out;
}

/* ---- the tab ---- */
export function draw(p) {
  const S = store.get(), n = due().length, wrong = Object.keys(S.q).filter(k => isQ(k) && S.q[k][3] > 0 && S.q[k][0] < 3).length;
  const done = Object.keys(S.done).length, labs = Object.keys(S.lab).length, iv = Object.keys(S.q).filter(k => /^[ib]:/.test(k) && S.q[k][0] > 0).length;
  const words = C.terms.filter(t => S.done[t[2]]).length, used = S.ticket === today();
  p.innerHTML = `<header class="top"><h1>Practice</h1></header>
    <section class="ticket"><div class="t-in"><div><h2>Daily ticket</h2><p>${!done ? 'Finish your first station. From tomorrow, its questions come back here so you never forget them.' : n ? `${plural(n, 'question')} ready. They come back just before you would forget them.` : used ? 'Done for today. Come back tomorrow.' : 'Nothing is due today. You can still mix some old questions.'}</p></div>${bogie({ size: 78, mood: n ? 'think' : 'happy', sign: 'QUIZ', color: 'color-mix(in srgb,var(--line) 78%,#fff)' })}</div>
      ${done ? `<button class="btn wide" data-go="ticket">${n ? 'Punch the ticket' : 'Mix old questions'}</button>` : `<button class="btn wide" data-open="${C.now()?.id || C.all[0].id}">Go to the first station</button>`}</section>
    <div class="rows" style="margin-top:14px">
      ${row('iv', 'mic', 'Interview room', 'Real questions, answers you can learn to say', iv ? `${iv} tried` : '')}
      ${row('lab', 'code', 'Code lab', 'Write Python and SQL here on the phone', lab.count() ? `${labs}/${lab.count()}` : '')}
      ${row('cards', 'cards', 'Word cards', 'Flip through the words you have met', words ? String(words) : '')}
      ${row('tests', 'test', 'Line tests', '10 questions, 80% to pass, one stamp', `${Object.keys(S.passed).length}/${C.lines.length}`)}
      ${row('wrong', 'redo', 'My mistakes', 'Questions that went wrong, once more', wrong ? String(wrong) : '')}
      ${row('toys', 'toy', 'Toy box', 'Everything you can play with, in one place', '')}
    </div>`;
  $$('[data-go]', p).forEach(b => { b.onclick = () => ({ ticket, iv: () => rooms(), lab: () => lab.open(), cards, tests, wrong: mistakes, toys })[b.dataset.go](); });
}
const row = (id, ic, t, s, n) => `<button class="rw" data-go="${id}"><span class="sq">${icon(ic)}</span><span><b>${t}</b><small>${s}</small></span><em>${n}</em>${icon('next', 18)}</button>`;

/* ---- a run of questions, used by the ticket, the tests and the mistakes ---- */
export function run({ title, items, exam = false, onEnd, line }) {
  if (!items.length) { toast('No questions here yet. Finish a station first.'); return; }
  const l = line || items[0].l?.line, sh = openShell({ label: title, color: l.color, on: l.on });
  let i = 0, right = 0; const bad = [];
  const step = () => {
    sh.progress(i / items.length);
    if (i >= items.length) { end(); return; }
    const it = items[i], h = el(`<div class="ex"><p class="again">${esc(it.l ? it.l.t : 'Word')}</p></div>`);
    sh.page(h, 1); sh.footer(el(`<p class="foot-hint" style="padding:12px 0">Question ${i + 1} of ${items.length}</p>`));
    mount(h, it.x, ok => {
      store.grade(it.key, ok ? 1 : 0); if (ok) { right++; store.points(2); } else bad.push(it);
      i++; sh.footer(verdict(ok, it.x.e, step, i >= items.length ? 'See the result' : 'Next'));
    });
  };
  const end = () => {
    store.active(); const p = Math.round(right / items.length * 100), good = p >= 80; onEnd?.(p, good); sound(good ? 'done' : 'tap'); tap(); sh.progress(1);
    const les = [...new Set(bad.map(b => b.l).filter(Boolean))].slice(0, 4);
    sh.page(el(`<div class="end"><div style="display:grid;place-items:center;padding:12px 0 4px">${bogie({ size: 150, mood: good ? 'yay' : 'think', sign: p + '%' })}</div><h2>${exam ? (good ? 'Passed!' : 'Not yet, and that is fine') : good ? 'Ticket punched' : 'Good training'}</h2><p class="end-t">${right} of ${items.length} right.${exam && !good ? ' You need 80%. Look at these stations again, then take the test once more.' : ''}</p>${les.length ? `<div class="menu" style="text-align:left;margin-top:14px">${les.map(x => `<button class="mi" data-l="${x.id}">${icon('redo')}<span>${esc(x.t)}<small>${esc(x.line.name)}</small></span></button>`).join('')}</div>` : ''}</div>`), 1);
    $$('[data-l]', sh.body).forEach(b => { b.onclick = () => dispatchEvent(new CustomEvent('go', { detail: { lesson: b.dataset.l } })); });
    const f = el('<div class="col"></div>'); if (exam && !good) f.append(btn('Try the test again', () => { sh.close(); setTimeout(() => exam_(line), 60); }, 'wide alt')); f.append(btn('Done', () => sh.close(), 'wide')); sh.footer(f);
    dispatchEvent(new CustomEvent('progress'));
  };
  step();
}
const wordQ = t => { const o = shuffle(C.terms.filter(z => z[0] !== t[0])).slice(0, 3); return { key: 't:' + t[0], l: C.byId[t[2]], x: { k: 'mc', q: `Which word fits? “${t[1]}”`, o: [t[0], ...o.map(z => z[0])], a: 0, e: `**${t[0]}**: ${t[1]}` } }; };
async function ticket() {
  const S = store.get(); let keys = shuffle(due()).slice(0, 12), real = keys.length;
  const items = await getting((async () => {
    if (keys.length < 8) { const done = C.all.filter(l => S.done[l.id]); const more = shuffle((await allOf(done)).map(q => q.key).filter(k => !keys.includes(k))); keys = keys.concat(more.slice(0, (real ? 8 : 10) - keys.length)); }
    return (await Promise.all(keys.map(k => (k[0] === 't' && k[1] === ':' ? (t => t && wordQ(t))(C.terms.find(t => t[0] === k.slice(2))) : question(k))))).filter(Boolean);
  })());
  if (!items) return;
  run({ title: 'Daily ticket', items, onEnd: () => { S.ticket = today(); store.points(10); } });
}
async function mistakes() {
  const S = store.get(), k = Object.keys(S.q).filter(x => isQ(x) && S.q[x][3] > 0 && S.q[x][0] < 3).sort((a, b) => S.q[a][0] - S.q[b][0]).slice(0, 12);
  if (!k.length) { toast('No open mistakes. Lovely.'); return; }
  const items = await getting(Promise.all(k.map(question)));
  if (items) run({ title: 'My mistakes', items: items.filter(Boolean) });
}
async function exam_(l) {
  // every station gets a turn before any station gets a second question
  const all = await getting(allOf(l.lessons)); if (!all) return;
  const q = shuffle(all), seen = {}, sorted = q.map(x => { seen[x.l.id] = (seen[x.l.id] || 0) + 1; return [seen[x.l.id], x]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  run({ title: `${l.name}: line test`, items: shuffle(sorted.slice(0, 10)), exam: true, line: l, onEnd: (p, good) => { const S = store.get(); if (good) { if (!S.passed[l.code]) store.points(50); S.passed[l.code] = Math.max(p, S.passed[l.code] || 0); store.save(true); } } });
}
export const exam = code => exam_(C.byCode[code]);
function tests() {
  const S = store.get(), sh = openShell({ label: 'Line tests', color: 'var(--ink)', on: 'var(--ground)', track: false });
  sh.page(el(`<div><h2>Line tests</h2><p>Ten questions from one line. 80% passes. You can take a test before the lessons too: if you pass, you may skip ahead.</p><div class="menu">${C.lines.map(l => `<button class="mi" data-c="${l.code}" style="--line:${l.color};--on:${l.on}"><span class="bul" style="flex:none">${icon(l.icon, 22)}</span><span>${esc(l.name)}<small>${S.passed[l.code] ? `Passed with ${S.passed[l.code]}%` : `${l.lessons.length} stations`}</small></span>${S.passed[l.code] ? icon('check') : icon('next', 18)}</button>`).join('')}</div></div>`), 0);
  $$('[data-c]', sh.body).forEach(b => { b.onclick = () => exam(b.dataset.c); });
}

/* ---- word cards ---- */
function cards() {
  const S = store.get(), met = C.terms.filter(t => S.done[t[2]]), pool = met.length ? met : C.terms.filter(t => C.byId[t[2]]?.line.k === 0);
  const sorted = shuffle(pool).sort((a, b) => (S.q['t:' + a[0]]?.[1] || 0) - (S.q['t:' + b[0]]?.[1] || 0)).slice(0, 15);
  deck('Word cards', sorted.map(t => ({ key: 't:' + t[0], q: t[0], a: [t[1]], l: C.byId[t[2]] })), 'What does it mean?');
}
function deck(title, items, ask) {
  if (!items.length) { toast('No cards here yet.'); return; }
  const l0 = items[0].l?.line || C.lines[C.lines.length - 1], sh = openShell({ label: title, color: l0.color, on: l0.on }); let i = 0, good = 0;
  const step = () => {
    sh.progress(i / items.length);
    if (i >= items.length) {
      store.active(); store.points(5); sound('done');
      sh.page(el(`<div class="end"><div style="display:grid;place-items:center;padding:14px 0">${bogie({ size: 140, mood: 'yay', sign: `${good}/${items.length}` })}</div><h2>${good === items.length ? 'All known' : 'Round done'}</h2><p class="end-t">You knew ${good} of ${items.length}. The others come back sooner.</p></div>`), 1);
      sh.footer(btn('Done', () => sh.close(), 'wide')); dispatchEvent(new CustomEvent('progress')); return;
    }
    const it = items[i], c = el(`<div><div class="flip" style="${it.l ? `--line:${it.l.line.color}` : ''}"><p class="muted">${esc(it.tag || it.l?.line.name || '')}</p><h2 style="${it.q.length > 60 ? 'font-size:1.35em!important' : ''}">${rich(it.q)}</h2><p class="muted" data-ask>${esc(ask)}</p><div data-ans hidden style="text-align:left">${it.a.map(x => `<p style="margin-top:.6em">${rich(x)}</p>`).join('')}</div></div></div>`);
    sh.page(c, 1);
    const show = () => {
      $('[data-ans]', c).hidden = false; $('[data-ask]', c).remove(); tap();
      const k = el('<div class="know"></div>'), rate = v => () => { store.grade(it.key, v); if (v === 1) { good++; store.points(2); } i++; step(); };
      k.append(btn('Not yet', rate(0), 'alt'), btn('Half', rate(.5), 'alt'), btn('Knew it', rate(1))); sh.footer(k);
      if (it.more) { const m = btn('Practise this with Claude', () => askSheet(it.q, title), 'wide ghost'); $('.flip', c).after(m); }
    };
    sh.footer(btn('Show the answer', show, 'wide')); sh.onNext = null;
  };
  step();
}

/* ---- the interview room ---- */
export async function bank() {
  const out = []; await Promise.all([lines(C.lines), getJSON('data/bank.json').catch(() => {})]);
  for (const l of C.lines) {
    const d = await getJSON(`data/${l.code.toLowerCase()}.json`);
    d.lessons.forEach((x, n) => x.cards.forEach(c => c.b?.forEach(b => { if (b.k === 'iv') out.push({ key: `i:${x.id}`, q: b.q, a: b.a, l: l.lessons[n], tag: l.name, more: true }); })));
  }
  try { (await getJSON('data/bank.json')).forEach(g => g.q.forEach(([q, ...a], i) => out.push({ key: `b:${g.id}.${i}`, q, a, tag: g.t, g: g.id, more: true }))); } catch { /* no extra questions */ }
  return out;
}
export async function rooms() {
  const all = await getting(bank()), S = store.get(); if (!all) return;
  const sh = openShell({ label: 'Interview room', color: 'var(--ink)', on: 'var(--ground)', track: false });
  const groups = [...new Map(all.filter(x => x.g).map(x => [x.g, x.tag]))], known = a => a.filter(x => (S.q[x.key]?.[0] || 0) >= 1).length;
  const m = (id, t, a, ic, col) => (a.length ? `<button class="mi" data-id="${id}" ${col ? `style="${col}"` : ''}><span class="bul" style="flex:none">${icon(ic, 21)}</span><span>${esc(t)}<small>${plural(a.length, 'question')}, ${known(a)} known</small></span>${icon('next', 18)}</button>` : '');
  sh.page(el(`<div><div class="tip">${bogie({ size: 74, mood: 'talk', sign: 'ROOM' })}<p>Say your answer out loud first, as if someone is sitting in front of you. Then look at the good answer.</p></div>
    <button class="btn wide" data-id="mix" style="margin-bottom:8px">Mixed interview, 8 questions</button>
    <h2 style="font-size:1.25em;margin-top:20px">For every job</h2><div class="menu">${groups.map(([g, t]) => m('g:' + g, t, all.filter(x => x.g === g), 'mic', '--line:var(--ink);--on:var(--ground)')).join('')}</div>
    <h2 style="font-size:1.25em;margin-top:26px">By line</h2><div class="menu">${C.lines.map(l => m('l:' + l.code, l.name, all.filter(x => x.l?.line === l), l.icon, `--line:${l.color};--on:${l.on}`)).join('')}</div></div>`), 0);
  $$('[data-id]', sh.body).forEach(b => {
    b.onclick = () => {
      const [k, v] = b.dataset.id.split(':'), done = all.filter(x => !x.l || S.done[x.l.id]);
      const set = k === 'mix' ? shuffle(done.length >= 8 ? done : all).slice(0, 8) : k === 'g' ? all.filter(x => x.g === v) : all.filter(x => x.l?.line.code === v);
      const later = x => S.q[x.key]?.[1] || 0;
      deck(k === 'mix' ? 'Mixed interview' : b.querySelector('span:nth-of-type(2)').firstChild.textContent, k === 'mix' ? set : [...set].sort((a, c) => later(a) - later(c)).slice(0, 12), 'Say your answer out loud, then look.');
    };
  });
}

/* ---- the toy box ---- */
async function toys() {
  const N = await getting(getJSON('data/widgets.json')); if (!N) return;
  const sh = openShell({ label: 'Toy box', color: 'var(--ink)', on: 'var(--ground)', track: false }), S = store.get();
  const L = C.lines.map(l => [l, l.lessons.flatMap(x => [...new Set(x.w)].map(w => [w, x]))]).filter(x => x[1].length), seen = new Set();
  const list = el(`<div><h2>Toy box</h2><p>Play first, read later. Every toy shows one idea.</p>${L.map(([l, ws]) => `<h3 style="display:flex;align-items:center;gap:10px;margin:22px 0 4px;font-size:1.15em;--line:${l.color};--on:${l.on}"><span class="bul" style="width:32px;height:32px">${icon(l.icon, 18)}</span>${esc(l.name)}</h3><div class="menu">${ws.filter(([w]) => !seen.has(w) && seen.add(w)).map(([w, x]) => `<button class="mi" data-w="${w}" data-l="${x.id}"><span>${esc(N[w]?.[1] || x.t)}<small>${esc(x.t)}</small></span>${S.done[x.id] ? icon('check', 20) : ''}${icon('next', 18)}</button>`).join('')}</div>`).join('')}</div>`);
  const home = () => { sh.page(list, -1); sh.footer(btn('Back', () => sh.close(), 'wide alt')); };
  home(); sh.foot.replaceChildren(); let y = 0;
  $$('[data-w]', list).forEach(b => {
    b.onclick = () => {
      y = sh.body.scrollTop; const l = C.byId[b.dataset.l];
      sh.root.style.setProperty('--line', l.line.color); sh.root.style.setProperty('--on', l.line.on);
      getting(getJSON(`data/${l.line.code.toLowerCase()}.json`)).then(d => {
        if (!d || sh.dead) return;
        const o = d.lessons[l.n - 1].cards.flatMap(c => c.b || []).find(k => k.k === 'w' && k.n === b.dataset.w)?.o;
        const h = el(`<div><section class="w"></section></div>`); sh.page(h, 1); widget($('.w', h), b.dataset.w, o);
      });
      const r = el('<div class="row"></div>'); r.append(btn('Toy box', () => { moved(); sh.page(list, -1); sh.foot.replaceChildren(); sh.body.scrollTop = y; }, 'alt'), btn('Go to the lesson', () => dispatchEvent(new CustomEvent('go', { detail: { lesson: l.id } })))); sh.footer(r);
    };
  });
}
