// The Job tab: which job, what to learn for it, a weekly plan, projects to build, and the way to the offer.
import { $, $$, el, esc, rich, icon, getJSON, sheet, closeSheet, plural, toast } from './util.js';
import { openShell, btn } from './shell.js';
import { bogie } from './art.js';
import { codeHTML } from './figures.js';
import { askSheet } from './lesson.js';
import * as store from './store.js';
import * as practice from './practice.js';

let C = null, D = null;
export function init(c) { C = c; getJSON('data/job.json').then(d => { D = d; }).catch(() => {}); }
const role = () => D.roles.find(r => r.id === store.get().role) || D.roles[0];

// how ready: lessons on the lines this job needs count 60%, projects 25%, interview answers 15%
export function ready(r = role()) {
  const S = store.get(); let a = 0, b = 0;
  for (const [code, w] of Object.entries(r.lines)) { const l = C.byCode[code]; if (!l) continue; b += w; a += w * l.lessons.filter(x => S.done[x.id]).length / l.lessons.length; }
  const pj = Math.min(1, D.projects.filter(p => p.steps.every((_, i) => S.proj[p.id]?.[i])).length / 3), iv = Math.min(1, Object.keys(S.q).filter(k => /^[ib]:/.test(k) && S.q[k][0] >= 1).length / 60);
  return { all: Math.round((a / b * .6 + pj * .25 + iv * .15) * 100), les: a / b, pj, iv };
}
export function draw(p) {
  if (!D) { getJSON('data/job.json').then(d => { D = d; if (p.isConnected) draw(p); }).catch(() => { p.innerHTML = '<p class="loading">This page needs internet the first time.</p>'; }); p.innerHTML = '<p class="loading">Opening…</p>'; return; }
  const S = store.get(), r = role(), R = ready(r), L = Object.entries(r.lines).filter(([c]) => C.byCode[c]).sort((a, b) => b[1] - a[1]);
  p.innerHTML = `<header class="top"><h1>Your job</h1></header>
    <section class="sec" style="padding-top:8px"><button class="mi" data-role style="background:var(--panel);border-radius:14px;padding:12px 14px;border:0">${bogie({ size: 66, sign: 'JOB' })}<span>${esc(r.name)}<small>${esc(r.short)}</small></span><b>Change</b></button>
      <div style="display:flex;align-items:baseline;justify-content:space-between;margin:20px 0 8px"><h2 class="h2" style="margin:0">Ready for interviews</h2><b style="font:650 26px/1 var(--sign)">${R.all}%</b></div><div class="meter"><i style="width:${R.all}%"></i></div>
      <p style="margin-top:9px;font-size:15px">Lessons ${Math.round(R.les * 100)}%, projects ${Math.round(R.pj * 100)}%, interview answers ${Math.round(R.iv * 100)}%. ${R.all >= 70 ? 'Start applying now, do not wait for 100%.' : 'From about 70%, start applying.'}</p></section>
    <div class="rows" style="margin-top:12px">
      ${row('plan', 'plan', 'My weekly plan', `${plural(S.goal, 'station')} a day, see when you arrive`)}
      ${row('projects', 'tools', 'Projects to build', `${D.projects.filter(x => x.steps.every((_, i) => S.proj[x.id]?.[i])).length} of ${D.projects.length} finished, 3 are enough to apply`)}
      ${row('room', 'mic', 'Interview room', 'Questions with good answers')}
      ${row('kit', 'share', 'Resume, profile, messages', 'Texts to copy and fill in')}
      ${row('words', 'book', 'All words', `${C.terms.length} words, explained in one line`)}</div>
    <section class="sec"><h2>Lines this job needs most</h2></section><div class="rows">${L.map(([c, w]) => { const l = C.byCode[c], d = l.lessons.filter(x => S.done[x.id]).length, nx = l.lessons.find(x => !S.done[x.id]) || l.lessons[0]; return `<button class="rw" data-open="${nx.id}" style="--line:${l.color};--on:${l.on}"><span class="bul">${icon(l.icon, 22)}</span><span><b>${esc(l.name)}</b><small>${w >= 3 ? 'Asked almost always' : w === 2 ? 'Often asked' : 'Good to know'}</small></span><em>${d}/${l.lessons.length}</em>${icon('next', 18)}</button>`; }).join('')}</div>`;
  $('[data-role]', p).onclick = () => pick(p);
  $$('[data-go]', p).forEach(b => { b.onclick = () => ({ plan, projects, room: () => practice.rooms(), kit, words })[b.dataset.go](); });
}
const row = (id, ic, t, s) => `<button class="rw" data-go="${id}"><span class="sq">${icon(ic)}</span><span><b>${t}</b><small>${s}</small></span>${icon('next', 18)}</button>`;
function pick(p) {
  const S = store.get(), s = sheet(`<h3>Which job?</h3><p>Pick one to start. The basics are the same for all, and you can change it any time.</p><div class="menu">${D.roles.map(r => `<button class="mi" data-r="${r.id}"><span>${esc(r.name)}<small>${esc(r.day)}</small></span>${r.id === S.role ? icon('check') : ''}</button>`).join('')}</div>`, { label: 'Which job' });
  $$('[data-r]', s).forEach(b => { b.onclick = () => { S.role = b.dataset.r; store.save(true); closeSheet(); draw(p); }; });
}
const paper = (label, node) => { const sh = openShell({ label, color: 'var(--ink)', on: 'var(--ground)', track: false }); sh.page(node, 0); return sh; };

/* ---- the plan: the lines in order, with dates ---- */
function plan() {
  const S = store.get(), r = role(), sh = paper('My weekly plan', el('<div></div>'));
  const show = () => {
    const core = C.lines.filter(l => (r.lines[l.code] || 0) >= 2 || ['ST', 'PY', 'JB'].includes(l.code)), rest = C.lines.filter(l => !core.includes(l)); let day = 0;
    const rows = core.map(l => { const left = l.lessons.filter(x => !S.done[x.id]).length, a = day; day += left / S.goal; return { l, left, a, b: day }; });
    const date = d => new Date(Date.now() + d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: d > 200 ? 'numeric' : undefined });
    const n = el(`<div><h2>My plan</h2><p>For: <b>${esc(r.name)}</b>. How many stations a day fit your life? One station takes about 7 minutes.</p><div class="seg" style="margin-bottom:16px">${[1, 2, 3, 5].map(g => `<button data-g="${g}" aria-pressed="${S.goal === g}">${g}</button>`).join('')}</div>
      <div class="tip">${bogie({ size: 70, sign: 'PLAN' })}<p>At this speed you finish the important lines around <b>${date(day)}</b>. Start one project after the First models line, not at the end.</p></div>
      <ol class="tml" style="--line:var(--ink)">${rows.map(x => `<li><b style="font-size:.95em">${x.left ? date(x.a) : 'done'}</b><span><b style="font-weight:600">${esc(x.l.name)}</b><br><span class="muted">${x.left ? `${plural(x.left, 'station')} left` : 'all stations visited'}</span></span></li>`).join('')}<li><b style="font-size:.95em">${date(day)}</b><span><b style="font-weight:600">Apply, every weekday</b><br><span class="muted">2 good applications a day beat 50 quick ones</span></span></li></ol>
      ${rest.length ? `<p style="margin-top:18px" class="muted">Later, or when a job advert asks for it: ${rest.map(l => esc(l.name)).join(', ')}.</p>` : ''}
      <h2 style="font-size:1.25em;margin-top:24px">A good study day</h2><ul>${D.day.map(x => `<li>${rich(x)}</li>`).join('')}</ul></div>`);
    sh.page(n, 0); $$('[data-g]', n).forEach(b => { b.onclick = () => { S.goal = +b.dataset.g; store.save(true); show(); }; });
  };
  show();
}

/* ---- projects ---- */
function projects() {
  const S = store.get(), r = role();
  const sorted = [...D.projects].sort((a, b) => (b.for.includes(r.id) ? 1 : 0) - (a.for.includes(r.id) ? 1 : 0));
  const n = el(`<div><h2>Projects to build</h2><p>Projects are your proof. Three finished ones, on GitHub with a clear README and something people can click, are worth more than ten half ones.</p><div class="menu">${sorted.map(p => { const d = p.steps.filter((_, i) => S.proj[p.id]?.[i]).length; return `<button class="mi" data-p="${p.id}"><span>${esc(p.t)}<small>${esc(p.s)}${p.for.includes(r.id) ? '. <b>Good for your job</b>' : ''}</small></span><em style="font-style:normal;color:var(--ink2)">${d === p.steps.length ? icon('check') : `${d}/${p.steps.length}`}</em></button>`; }).join('')}</div>
    <div class="tip" style="margin-top:16px">${bogie({ size: 60, sign: 'TIP' })}<p>Do the building on a computer. Google Colab and Kaggle give you a free notebook in the browser, with a GPU for some hours a week.</p></div></div>`);
  const sh = paper('Projects', n); $$('[data-p]', n).forEach(b => { b.onclick = () => project(b.dataset.p, sh); });
}
function project(id) {
  const S = store.get(), p = D.projects.find(x => x.id === id); S.proj[id] ||= {};
  const n = el(`<div><h2>${esc(p.t)}</h2><p>${rich(p.what)}</p><div class="fig"><dl class="kv"><dt>Shows</dt><dd>${rich(p.shows)}</dd><dt>Tools</dt><dd>${rich(p.tools)}</dd><dt>Data</dt><dd>${rich(p.data)}</dd><dt>Time</dt><dd>${esc(p.time)}</dd></dl></div>
    <h2 style="font-size:1.25em">Steps</h2><div>${p.steps.map((s, i) => `<button class="ck ${S.proj[id][i] ? 'on' : ''}" data-i="${i}" role="checkbox" aria-checked="${!!S.proj[id][i]}"><i>${icon('check', 18)}</i><span>${rich(s)}</span></button>`).join('')}</div>
    ${p.code ? `<h2 style="font-size:1.25em;margin-top:22px">To get you started</h2><div class="codebox"><pre class="code"><code>${codeHTML(p.code)}</code></pre></div>` : ''}
    <h2 style="font-size:1.25em;margin-top:22px">On your resume</h2><p style="border-left:5px solid var(--l-jb);padding-left:14px">${rich(p.cv)}</p>
    <h2 style="font-size:1.25em;margin-top:22px">They will ask</h2><ul>${p.ask.map(x => `<li>${rich(x)}</li>`).join('')}</ul></div>`);
  const sh = paper(p.t, n);
  $$('.ck', n).forEach(b => { b.onclick = () => { const i = b.dataset.i, on = !S.proj[id][i]; if (on) { S.proj[id][i] = 1; store.points(10); store.active(); } else delete S.proj[id][i]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); store.save(true); if (p.steps.every((_, k) => S.proj[id][k])) toast('Project finished. Put it on your resume today.'); }; });
  const row = el('<div class="row"></div>'); row.append(btn('All projects', () => projects(), 'alt'), btn('Ask Claude', () => askSheet(`my portfolio project "${p.t}": ${p.s}`, 'project'))); sh.footer(row);
}

/* ---- texts to copy ---- */
function kit() {
  const n = el(`<div><h2>Texts to copy</h2><p>Change every part in [brackets]. Short and true beats long and loud.</p>${D.texts.map((t, i) => `<details style="border-top:1.5px solid var(--rule)"><summary class="mi" style="border:0;list-style:none;cursor:pointer"><span>${esc(t.t)}<small>${esc(t.s)}</small></span>${icon('down', 18)}</summary><div class="fig" style="white-space:pre-wrap;line-height:1.45">${esc(t.x)}</div><button class="btn small alt" data-c="${i}" style="margin-bottom:14px">${icon('copy', 19)} Copy</button></details>`).join('')}</div>`);
  paper('Resume, profile, messages', n);
  $$('[data-c]', n).forEach(b => { b.onclick = async () => { const { copyText } = await import('./util.js'); toast(await copyText(D.texts[+b.dataset.c].x) ? 'Copied' : 'Could not copy. Hold the text to select it.'); }; });
}

/* ---- all words ---- */
export function words() {
  const n = el(`<div><h2>All words</h2><input class="field" type="search" placeholder="Search, for example: recall" aria-label="Search a word" autocapitalize="off" autocorrect="off"><div data-l style="margin-top:8px"></div></div>`), L = $('[data-l]', n);
  const show = q => { const k = q.trim().toLowerCase(), a = C.terms.filter(t => !k || t[0].toLowerCase().includes(k) || (k.length > 3 && t[1].toLowerCase().includes(k))).sort((x, y) => (k ? (y[0].toLowerCase().startsWith(k) ? 1 : 0) - (x[0].toLowerCase().startsWith(k) ? 1 : 0) : 0)); L.innerHTML = a.length ? a.map(t => `<button class="mi" data-t="${esc(t[2])}" style="align-items:flex-start"><span>${esc(t[0])}<small style="font-size:15.5px;color:var(--ink)">${rich(t[1])}</small></span></button>`).join('') : '<p class="muted" style="padding:20px 0">No word like that yet.</p>'; };
  show(''); $('input', n).oninput = e => show(e.target.value);
  L.onclick = e => { const b = e.target.closest('[data-t]'); if (b) dispatchEvent(new CustomEvent('go', { detail: { lesson: b.dataset.t } })); };
  paper('All words', n);
}
