// The Me tab: stamps, days in a row, settings, and a copy of your progress to keep safe.
import { $, $$, el, esc, icon, today, dayDate, niceDate, sheet, closeSheet, toast, copyText, plural, setMute, sound, two } from './util.js';
import { bogie, stamp } from './art.js';
import * as store from './store.js';

let C = null, redraw = () => {};
export function init(c, r) { C = c; redraw = r; setMute(() => !store.get().set.snd); }

export function draw(p) {
  const S = store.get(), L = store.level(), t = today(), wk = [6, 5, 4, 3, 2, 1, 0].map(k => t - k), max = Math.max(40, ...wk.map(d => S.days[d] || 0)), n = Object.keys(S.done).filter(i => C.byId[i]).length, streak = store.streakNow();
  p.innerHTML = `<header class="top"><h1>Me</h1></header>
    <section class="sec" style="padding-top:6px"><div style="display:flex;gap:16px;align-items:center">${bogie({ size: 96, mood: streak ? 'yay' : 'happy', sign: 'LEVEL ' + L.n })}<div style="flex:1"><h2 style="font-size:24px">${esc(L.name)}</h2><div class="meter" style="margin:9px 0 6px"><i style="width:${Math.round(L.part * 100)}%"></i></div><p class="muted" style="font-size:15px">${S.pts.toLocaleString('en-IN')} points${L.next ? `, ${L.left.toLocaleString('en-IN')} more to ${esc(L.next)}` : ''}</p></div></div></section>
    <section class="sec"><h2>${streak ? `${plural(streak, 'day')} in a row` : 'This week'}</h2><div class="week">${wk.map(d => `<div class="${d === t ? 't' : ''}"><i><u style="height:${Math.round((S.days[d] || 0) / max * 100)}%"></u></i>${dayDate(d).toLocaleDateString('en-GB', { weekday: 'short' })}</div>`).join('')}</div><p style="margin-top:9px;font-size:15px">${S.streak.spare ? `You have ${plural(S.streak.spare, 'spare day')}. If you miss a day, it saves your row.` : 'Learn 7 days in a row to earn a spare day.'}${S.streak.best > 1 ? ` Best so far: ${S.streak.best} days.` : ''}</p></section>
    <section class="sec"><h2>Stamp book</h2><p>${n ? `${n} of ${C.all.length} stamps.` : 'Every station you finish gives you a stamp.'}</p>${C.lines.map(l => { const d = l.lessons.filter(x => S.done[x.id]).length; return `<details data-code="${l.code}" ${d && d < l.lessons.length ? 'open' : ''} style="--line:${l.color};--on:${l.on};border-top:1.5px solid var(--rule);margin-top:0"><summary class="mi" style="border:0;list-style:none;cursor:pointer"><span class="bul" style="flex:none;width:34px;height:34px">${icon(l.icon, 20)}</span><span>${esc(l.name)}</span><em style="font-style:normal;color:var(--ink2)">${d}/${l.lessons.length}</em></summary><div class="stamps"></div></details>`; }).join('')}</section>
    <section class="sec"><h2>Settings</h2>
      <p class="lab" style="color:var(--ink)">Look</p><div class="seg" data-set="theme">${[['auto', 'Like phone'], ['light', 'Light'], ['dark', 'Dark']].map(([v, x]) => `<button data-v="${v}" aria-pressed="${S.set.theme === v}">${x}</button>`).join('')}</div>
      <p class="lab" style="color:var(--ink)">Text size in lessons</p><div class="seg" data-set="size">${[[15, 'Small'], [17, 'Normal'], [19, 'Large'], [22, 'Huge']].map(([v, x]) => `<button data-v="${v}" aria-pressed="${S.set.size === v}">${x}</button>`).join('')}</div>
      <p class="lab" style="color:var(--ink)">Stations a day</p><div class="seg" data-set="goal">${[1, 2, 3, 5].map(v => `<button data-v="${v}" aria-pressed="${S.goal === v}">${v}</button>`).join('')}</div>
      <button class="sw" role="switch" aria-checked="${!!S.set.snd}" style="margin-top:12px"><span>Little sounds when you answer</span><i></i></button>
      <button class="mi" data-a="save">${icon('copy')}<span>Copy my progress<small>Keep it in Notes. You can bring it back on any phone.</small></span></button>
      <button class="mi" data-a="load">${icon('get')}<span>Bring my progress back</span></button>
      <button class="mi" data-a="home">${icon('share')}<span>Put AI Metro on the Home Screen</span></button>
      <button class="mi" data-a="about">${icon('ask')}<span>About this app</span></button>
      <button class="mi" data-a="reset">${icon('bin')}<span>Start again from zero</span></button></section>`;
  $$('details[data-code]', p).forEach(d => { const f = () => { if (!d.open || $('.stamps', d).childElementCount) return; const l = C.byCode[d.dataset.code]; $('.stamps', d).innerHTML = l.lessons.map(x => { const o = S.done[x.id]; return `<button data-open="${x.id}">${stamp({ code: l.code, num: x.n, title: x.t, ic: l.icon, color: l.color, date: o ? niceDate(o.d) : '', size: 104, rot: o ? (x.i * 37 % 23) - 11 : 0, empty: !o })}</button>`; }).join(''); }; d.addEventListener('toggle', f); f(); });
  $$('[data-set] button', p).forEach(b => { b.onclick = () => { const k = b.parentElement.dataset.set, v = k === 'theme' ? b.dataset.v : +b.dataset.v; if (k === 'goal') S.goal = v; else S.set[k] = v; store.save(true); window.applyTheme(S.set); $$('button', b.parentElement).forEach(z => z.setAttribute('aria-pressed', z === b)); }; });
  $('.sw', p).onclick = e => { S.set.snd = S.set.snd ? 0 : 1; store.save(true); e.currentTarget.setAttribute('aria-checked', !!S.set.snd); sound('yes'); };
  $$('[data-a]', p).forEach(b => { b.onclick = () => ACT[b.dataset.a](); });
}
const ACT = {
  async save() { const c = store.exportCode(); if (await copyText(c)) toast('Copied. Paste it into Notes.'); else sheet(`<h3>Your progress</h3><p>Hold the text, select all, copy.</p><textarea class="field" rows="6" readonly>${esc(c)}</textarea>`); },
  load() {
    const s = sheet('<h3>Bring progress back</h3><p>Paste the text you copied before. It replaces what is on this phone now.</p><textarea class="field" rows="5" placeholder="AIMETRO1…" aria-label="Your saved text" autocapitalize="off" autocorrect="off"></textarea><button class="btn wide" style="margin-top:12px">Bring it back</button>', { label: 'Bring progress back' });
    $('.btn', s).onclick = () => { if (store.importCode($('textarea', s).value)) { closeSheet(); window.applyTheme(store.get().set); redraw(); toast('Welcome back'); } else toast('This is not a complete AI Metro text.'); };
  },
  home() { sheet(`<h3>On your Home Screen</h3><div class="recap" style="--line:var(--ink);--on:var(--ground)"><ol><li>Open this page in Safari.</li><li>Tap the share button <span class="inl">${icon('share', 20)}</span>. If you do not see it, tap ⋯ next to the address, or hold your finger on the address, then tap <b>Share</b>.</li><li>Scroll down, tap <b>Add to Home Screen</b>, keep “Open as Web App” on, tap <b>Add</b>.</li></ol></div><p>From then on use the icon. It keeps its own progress. What you did in Safari stays in Safari, and Safari may forget it when you do not visit for a week.</p>`, { label: 'Home Screen' }); },
  about() { fetch('version.txt').then(r => r.text()).catch(() => '').then(v => sheet(`<h3>About AI Metro</h3><p>${C.all.length} short lessons on ${C.lines.length} lines, from “what is AI” to your first job. Written by Claude, an AI by Anthropic, and checked by other copies of Claude. AI can make mistakes: if something looks wrong, ask about it and look it up.</p><p>Your progress stays on this phone. The app has no accounts, no ads and no tracking.</p><p>The recorded voice is Kokoro, an open voice model. Python runs with Pyodide. Letters: Hammersmith One and Cabin.</p><p class="muted">Version ${esc(v.trim() || '–')}</p>`, { label: 'About' })); },
  reset() {
    const s = sheet('<h3>Start again from zero?</h3><p>All stamps, points and answers on this phone will be gone. This cannot be undone. Copy your progress first if you are not sure.</p><button class="btn wide" data-y style="background:var(--bad);color:var(--ground)">Yes, delete everything</button><button class="btn wide alt" data-n style="margin-top:9px">Keep my progress</button>', { label: 'Start again' });
    $('[data-n]', s).onclick = closeSheet; $('[data-y]', s).onclick = () => { store.reset(); closeSheet(); redraw(); scrollTo(0, 0); toast('A fresh start'); };
  },
};
export const homeHelp = () => ACT.home();
export { el, two };
