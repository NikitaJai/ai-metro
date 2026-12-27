// Code inside lessons: step through a program, or change it and run it.
import { kit, el, esc } from './kit.js';
import { codeHTML } from './figures.js';
import { icon } from './util.js';

export function trace(host, { code, steps }) {
  const k = kit(host, 'Be the computer', 'Tap Next. The marked line runs next, and you see what the variables hold.');
  const box = k.add(`<div class="trc">${code.map((l, i) => `<div class="code" data-n="${i + 1}" style="border-radius:0">${codeHTML(l) || ' '}</div>`).join('')}</div>`);
  const vars = k.add('<div class="vars" aria-live="polite"></div>'), out = k.add('<pre class="out" hidden></pre>');
  let i = 0;
  const [back, next] = k.buttons([['Back', () => { i--; show(); }], ['Next', () => { i = i >= steps.length - 1 ? 0 : i + 1; show(); }, 'pri']]);
  next.style.flex = '1';
  const show = () => {
    const [n, v, o, fn] = steps[i], was = i ? steps[i - 1][1] : {}, end = i === steps.length - 1;
    box.querySelectorAll('div').forEach(d => d.classList.toggle('on', +d.dataset.n === n));
    vars.innerHTML = (fn ? `<span class="new"><b>inside</b> ${esc(fn)}()</span>` : '') + (Object.entries(v).map(([a, b]) => `<span class="${was[a] !== b ? 'new' : ''}"><b>${esc(a)} =</b> ${esc(b)}</span>`).join('') || (fn ? '' : `<span><b>${end ? 'finished' : 'no variables yet'}</b></span>`));
    out.hidden = !o; out.textContent = o ? 'Printed:\n' + o.trimEnd() : '';
    back.disabled = !i; next.textContent = end ? 'Again from the start' : i ? 'Next' : 'Next line';
    const on = box.querySelector('.on'); if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = 0;
  };
  show();
}

export function run(host, { code, sql, out }) {
  const k = kit(host, 'Change it and run it', sql ? 'Real SQL on a small shop database, on your phone.' : 'Real Python on your phone. Try other values, break it, fix it.');
  const ed = k.add('<div class="ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Your code"></textarea></div>'), T = ed.firstChild;
  T.value = code; const fit = () => { T.style.height = 'auto'; T.style.height = T.scrollHeight + 4 + 'px'; };
  T.addEventListener('input', fit); requestAnimationFrame(fit);
  T.addEventListener('beforeinput', e => { if (e.data && /[‘’“”]/.test(e.data)) { e.preventDefault(); T.setRangeText(e.data.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'), T.selectionStart, T.selectionEnd, 'end'); } });
  let busy = false;
  const [go] = k.buttons([[`${icon('play', 18)} Run`, async () => {
    const lab = await import('./lab.js');
    if (busy) { lab.stop(); return; }
    busy = true; T.blur(); go.textContent = 'Stop'; res.hidden = false; res.className = 'res'; res.textContent = 'Starting…';
    try {
      const src = T.value, need = [...(sql ? ['sqlite3'] : []), ...(/import numpy|from numpy/.test(src) ? ['numpy'] : []), ...(/import pandas|from pandas/.test(src) ? ['pandas'] : [])];
      const r = await lab.exec(sql ? { sql: 1, src, setup: SHOP, need } : { src, need }, s => { res.textContent = s + '…'; });
      res.className = 'res' + (r.err ? ' ko' : '');
      res.innerHTML = r.err ? `<pre>${esc(r.err)}</pre>` : r.cols?.length ? `<div class="scroll" style="margin:0;padding:0"><table><tr>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.rows.map(q => `<tr>${q.map(v => `<td>${v === null ? 'NULL' : esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>` : `<pre>${esc(r.out || 'It ran. Nothing was printed.')}</pre>`;
    } catch (e) { res.className = 'res ko'; res.textContent = /stopped/.test(e.message) ? 'Stopped.' : 'Python could not start. It needs internet the first time, about 10 MB. After that it works offline too.'; }
    busy = false; go.innerHTML = `${icon('play', 18)} Run`;
  }, 'pri'], ['Start again', () => { T.value = code; fit(); }]]);
  const res = k.add('<div class="res" hidden></div>'); res.style.background = 'var(--ground)';
  if (out) { res.hidden = false; res.innerHTML = `<small style="color:var(--ink2);font-weight:600">It prints</small><pre>${esc(out)}</pre>`; }
}
// the same small shop is used in the SQL lessons and in the code lab
export const SHOP = `
CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES (1,'Asha','Pune'),(2,'Ravi','Delhi'),(3,'Meera','Pune'),(4,'Kabir','Mumbai'),(5,'Zoya','Delhi');
CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, amount INTEGER, day TEXT);
INSERT INTO orders VALUES (1,1,'chai',20,'2026-01-03'),(2,1,'samosa',30,'2026-01-03'),(3,2,'coffee',60,'2026-01-04'),(4,3,'chai',20,'2026-01-05'),(5,2,'dosa',90,'2026-01-06'),(6,4,'coffee',60,'2026-01-06'),(7,1,'dosa',90,'2026-01-08'),(8,3,'samosa',30,'2026-01-09');
`;
export { el };
