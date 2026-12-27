// The code lab: small Python, NumPy and SQL exercises that run on the phone itself.
import { $, $$, el, esc, rich, icon, getJSON, sound, tap, toast, plural } from './util.js';
import { openShell, btn } from './shell.js';
import { codeHTML } from './figures.js';
import { bogie } from './art.js';
import { askSheet } from './lesson.js';
import * as store from './store.js';

let C = null, L = null, total = 0, W = null, n = 0, warm = false;
const wait = {};
export function init(c) { C = c; getJSON('data/lab.json').then(d => { L = d; total = d.reduce((s, g) => s + g.x.length, 0); }).catch(() => {}); }
export const count = () => total;

function worker() {
  if (W) return W;
  W = new Worker('js/pyworker.js', { type: 'module' });
  W.onmessage = ({ data: d }) => { const w = wait[d.id]; if (!w) return; if (d.step) { if (d.step === 'run') { warm = true; w.running(); } else w.step(d.step); return; } delete wait[d.id]; clearTimeout(w.t); if (d.done) w.ok(d.done); else w.no(new Error(d.fail)); };
  W.onerror = e => { for (const k in wait) { wait[k].no(new Error(e.message || 'worker')); delete wait[k]; } W = null; };
  return W;
}
export function stop() { if (W) { W.terminate(); W = null; warm = false; } for (const k in wait) { clearTimeout(wait[k].t); wait[k].no(new Error('stopped')); delete wait[k]; } }
export function exec(job, step = () => {}) {
  return new Promise((ok, no) => {
    const id = ++n; step(warm ? 'Running' : 'Starting Python. The first time takes a little longer');
    wait[id] = { ok, no, step, running() { step('Running'); wait[id].t = setTimeout(() => { stop(); }, 20000); } };
    worker().postMessage({ id, ...job });
  });
}

export function open(gid) {
  const sh = openShell({ label: 'Code lab', color: 'var(--l-py)', on: '#fff', track: false }), S = store.get();
  if (!L) { sh.page(el(`<div class="wait">${bogie({ size: 100, mood: 'oops', sign: 'LAB' })}<p>The exercises did not load. Open the app once with internet.</p></div>`), 0); return; }
  sh.page(el(`<div><h2>Code lab</h2><p>Read the task, write a few lines, press Run. The checks tell you at once if it works.</p>
    <button class="btn wide alt" data-free style="margin-bottom:10px">${icon('code')} Free page, write anything</button>
    ${L.map(g => { const d = g.x.filter(x => S.lab[x.id]).length; return `<details ${g.id === gid || (!gid && d < g.x.length && L.findIndex(z => z.x.some(x => !S.lab[x.id])) === L.indexOf(g)) ? 'open' : ''} style="border-top:1.5px solid var(--rule)"><summary class="mi" style="border:0;cursor:pointer;list-style:none"><span>${esc(g.t)}<small>${esc(g.s)}</small></span><em style="font-style:normal;color:var(--ink2)">${d}/${g.x.length}</em></summary><div class="menu" style="padding-bottom:10px">${g.x.map(x => `<button class="mi" data-x="${x.id}"><i class="bul" style="width:30px;height:30px;${S.lab[x.id] ? '' : 'background:var(--panel);color:var(--ink2)'};font-style:normal">${S.lab[x.id] ? icon('check', 18) : icon('code', 16)}</i><span style="font-weight:400">${esc(x.t)}</span></button>`).join('')}</div></details>`; }).join('')}</div>`), 0);
  $$('[data-x]', sh.body).forEach(b => { b.onclick = () => task(b.dataset.x); });
  $('[data-free]', sh.body).onclick = () => task(null);
}
const FREE = { id: 'free', t: 'Free page', q: 'Write any Python you like. NumPy and pandas work too: just import them.', code: 'name = "Bogie"\nfor stop in range(1, 4):\n    print(name, "reaches station", stop)\n', tests: [], free: true };
export function task(id) {
  const g = L?.find(z => z.x.some(x => x.id === id)), x = g ? g.x.find(z => z.id === id) : FREE, S = store.get(), sql = g?.sql, sh = openShell({ label: x.t, color: 'var(--l-py)', on: '#fff', track: false, onClose: () => { if (Object.keys(wait).length) stop(); } });
  S.code ||= {};
  const keys = sql ? ['SELECT ', 'FROM ', 'WHERE ', 'GROUP BY ', 'ORDER BY ', 'JOIN ', ' ON ', '(', ')', ',', '*', "'", '='] : ['⇥', '(', ')', '[', ']', ':', '=', '"', "'", '_', '{', '}', '+', '-', '*', '/', '<', '>', '.', ',', '#'];
  const box = el(`<div><h2>${esc(x.t)}</h2><div class="prose">${x.q.split('\n').map(p => `<p>${rich(p)}</p>`).join('')}</div>
    ${x.data ? `<details style="margin-top:.8em"><summary style="font-weight:700;min-height:36px;cursor:pointer">See the tables</summary>${x.data.map(t => `<p class="fig-t" style="margin-top:8px">${esc(t.n)}</p><div class="fig" style="margin-top:0"><div class="scroll"><table><tr>${t.c.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${t.r.map(r => `<tr>${r.map(v => `<td>${v === null ? 'NULL' : esc(v)}</td>`).join('')}</tr>`).join('')}</table></div></div>`).join('')}</details>` : ''}
    <div class="ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Your code"></textarea></div><div class="keys" data-noswipe>${keys.map(k => `<button data-k="${esc(k)}">${esc(k.trim() || k)}</button>`).join('')}</div>
    <div class="row" style="display:flex;gap:8px"><button class="btn line" data-run style="flex:1">${icon('play', 20)} Run</button>${x.hint ? '<button class="btn alt" data-hint>Hint</button>' : ''}<button class="btn alt" data-reset aria-label="Start again">${icon('redo', 20)}</button></div><div data-res aria-live="polite"></div></div>`);
  sh.page(box, 1);
  const T = $('textarea', box), R = $('[data-res]', box); T.value = S.code[x.id] ?? x.code ?? '';
  const fit = () => { T.style.height = 'auto'; T.style.height = Math.min(460, Math.max(170, T.scrollHeight + 4)) + 'px'; }; fit();
  T.oninput = () => { S.code[x.id] = T.value; store.save(); fit(); };
  const put = s => { const a = T.selectionStart, b = T.selectionEnd; T.setRangeText(s, a, b, 'end'); T.dispatchEvent(new Event('input')); };
  T.onkeydown = e => {
    if (e.key === 'Tab') { e.preventDefault(); put('    '); }
    if (e.key === 'Enter' && !sql) { const a = T.selectionStart, line = T.value.slice(0, a).split('\n').pop(), pad = /^\s*/.exec(line)[0] + (/:\s*(#.*)?$/.test(line) ? '    ' : ''); if (pad) { e.preventDefault(); put('\n' + pad); } }
  };
  // iPhones type curly quotes; Python only understands straight ones
  T.addEventListener('beforeinput', e => { if (e.data && /[‘’“”]/.test(e.data)) { e.preventDefault(); put(e.data.replace(/[‘’]/g, "'").replace(/[“”]/g, '"')); } });
  $$('[data-k]', box).forEach(b => { b.addEventListener('pointerdown', e => e.preventDefault()); b.onclick = () => { T.focus({ preventScroll: true }); put(b.dataset.k === '⇥' ? '    ' : b.dataset.k); }; });
  $('[data-reset]', box).onclick = () => { T.value = x.code || ''; T.oninput(); R.innerHTML = ''; };
  let hint = 0;
  if (x.hint) $('[data-hint]', box).onclick = () => {
    hint++; const last = hint > 1;
    R.innerHTML = `<div class="tip" style="margin-top:12px">${bogie({ size: 50, mood: 'think', sign: 'HINT' })}<p>${rich(x.hint)}</p></div>${last ? `<div class="codebox"><pre class="code"><code>${codeHTML(x.sol, sql ? 'sql' : 'py')}</code></pre></div>` : ''}`; $('[data-hint]', box).textContent = last ? 'Hint' : 'Solution';
  };
  $('[data-run]', box).onclick = async e => {
    const b = e.currentTarget; if (b.dataset.on) { stop(); return; }
    T.blur(); tap(); b.dataset.on = 1; b.innerHTML = `${icon('pause', 20)} Stop`;
    const show = s => { R.innerHTML = `<div class="tip" style="margin-top:12px">${bogie({ size: 50, mood: 'think', sign: '…' })}<p>${esc(s)}…</p></div>`; };
    const src = T.value, need = [...new Set([...(g?.need || []), ...(sql ? ['sqlite3'] : []), .../\bimport numpy|from numpy/.test(src) ? ['numpy'] : [], .../\bimport pandas|from pandas/.test(src) ? ['pandas'] : []])];
    try {
      const r = await exec(sql ? { sql: 1, src, setup: x.setup, want: x.sol, ordered: x.ordered, need } : { src, tests: x.tests, setup: x.setup, need }, show);
      const all = r.tests.length && r.tests.every(t => t[1]) && !r.err, first = all && !S.lab[x.id];
      const table = r.cols?.length ? `<div class="scroll" style="margin:0;padding:0"><table><tr>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.rows.map(q => `<tr>${q.map(v => `<td>${v === null ? 'NULL' : esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>` : '';
      R.innerHTML = `<div class="res ${all ? 'ok' : r.err || r.tests.some(t => !t[1]) ? 'ko' : ''}">${r.err ? `<pre>${esc(r.err)}</pre>` : table || (r.out ? `<pre>${esc(r.out)}</pre>` : '<p class="muted">It ran. Nothing was printed.</p>')}${r.tests.length ? `<ul class="tests">${r.tests.map(t => `<li><span class="${t[1] ? 'y' : 'n'}">${icon(t[1] ? 'check' : 'cross', 19)}</span><span>${rich(t[0])}${t[2] ? ` <span class="muted">(${esc(t[2])})</span>` : ''}</span></li>`).join('')}</ul>` : ''}</div>`;
      if (all) {
        sound('yes'); if (first) { S.lab[x.id] = 1; store.points(15); store.active(); store.save(true); }
        const i = g.x.indexOf(x), nx = g.x[i + 1]; R.append(el(`<div class="tip" style="margin-top:12px">${bogie({ size: 60, mood: 'yay', sign: first ? '+15' : 'YES' })}<p>${rich(x.after || 'All checks passed. Clean work.')}</p></div>`));
        R.append(btn(nx ? `Next: ${esc(nx.t)}` : 'Back to the lab', () => (nx ? task(nx.id) : open(g.id)), 'wide'));
      } else { if (r.tests.length || r.err) sound('no'); if (r.err) R.append(btn(`${icon('ask', 19)} Ask Claude about this error`, () => askSheet(`this ${sql ? 'SQL' : 'Python'} error: ${r.err}. My code: ${src.slice(0, 900)}`, x.t), 'wide ghost')); }
      R.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } catch (er) {
      R.innerHTML = `<div class="res ko">${/stopped/.test(er.message) ? '<p>Stopped. If you did not stop it, the program ran for more than 20 seconds. Is there a loop that never ends?</p>' : `<p>Python could not start. It needs internet the first time, about 10 MB. After that it also works offline.</p><p class="muted" style="font-size:13px">${esc(er.message)}</p>`}</div>`;
    }
    delete b.dataset.on; b.innerHTML = `${icon('play', 20)} Run`;
  };
  if (!x.free) sh.footer(btn('All exercises', () => open(g.id), 'wide ghost'));
}
export { toast, plural };
