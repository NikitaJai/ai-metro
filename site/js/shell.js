// The full-screen page used by lessons, practice, interviews and the code lab: a header with the track, a body, a footer.
import { $, el, icon, esc, closeSheet, moved, $$ } from './util.js';

let cur = null, scrollWas = 0;
export const isOpen = () => !!cur;

export function openShell({ label, color, on = '#fff', hash = '', onClose, more, track = true }) {
  moved();
  if (cur) shut(cur, true);
  else { scrollWas = scrollY; history.pushState({ over: 1 }, '', hash ? '#' + hash : location.hash || '#open'); }
  if (hash && location.hash !== '#' + hash) history.replaceState({ over: 1 }, '', '#' + hash);
  const L = $('#lesson');
  L.style.setProperty('--line', color); L.style.setProperty('--on', on);
  L.innerHTML = `<header class="lh"><button class="ib" data-close aria-label="Close">${icon('close')}</button>
    ${track ? '<div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i><span class="cab"></span></div>' : `<p class="lh-t">${esc(label)}</p>`}
    ${more ? `<button class="ib" data-more aria-label="More">${icon('more')}</button>` : '<span class="ib"></span>'}</header>
    <main class="lb" tabindex="-1" aria-label="${esc(label)}"></main><footer class="lf"></footer>`;
  L.hidden = false; document.body.classList.add('over'); $('#tabs').inert = true;
  const s = {
    root: L, body: $('.lb', L), foot: $('.lf', L), onClose, dead: false,
    progress(p) { const t = $('.track', L); if (!t) return; t.style.setProperty('--p', Math.round(p * 1000) / 10 + '%'); t.setAttribute('aria-valuenow', Math.round(p * 100)); },
    // draws a new page; dir 1 = came from the right, -1 = from the left
    page(node, dir = 1) { const w = el(`<div class="pg ${dir > 0 ? 'inr' : dir < 0 ? 'inl' : ''}"></div>`); w.append(node); s.body.replaceChildren(w); s.body.scrollTop = 0; return w; },
    footer(...n) { s.foot.replaceChildren(...n); },
    close() { if (cur === s) history.back(); },
  };
  cur = s;
  $('[data-close]', L).onclick = () => s.close();
  if (more) $('[data-more]', L).onclick = more;
  swipe(s); s.body.focus({ preventScroll: true });
  return s;
}
function shut(s, keep) {
  s.dead = true; cur = null; s.onClose?.();
  if (keep) return;
  const L = $('#lesson'); L.hidden = true; L.innerHTML = '';
  document.body.classList.remove('over'); $('#tabs').inert = false; scrollTo(0, scrollWas);
}
addEventListener('popstate', () => {
  closeSheet(); moved();
  if (cur) { shut(cur); dispatchEvent(new CustomEvent('closed')); }
});

function swipe(s) {
  let x = 0, y = 0, t = 0, ok = false;
  s.body.addEventListener('touchstart', e => { const p = e.touches[0]; x = p.clientX; y = p.clientY; t = Date.now(); ok = e.touches.length === 1 && x > 28 && !e.target.closest('[data-noswipe],input,canvas,.scroll,pre,textarea,.w'); }, { passive: true });
  s.body.addEventListener('touchend', e => {
    if (!ok) return; const p = e.changedTouches[0], dx = p.clientX - x, dy = p.clientY - y;
    if (Math.abs(dx) > 64 && Math.abs(dy) < 44 && Date.now() - t < 600) (dx < 0 ? s.onNext : s.onBack)?.(true);
  }, { passive: true });
}
addEventListener('keydown', e => {
  if (!cur || e.target.closest?.('textarea,input[type=text],input[type=search]')) return;
  if (e.key === 'Escape') { if (!closeSheet()) cur.close(); }
  else if (e.key === 'ArrowRight' && !e.target.closest?.('input,canvas')) cur.onNext?.(true);
  else if (e.key === 'ArrowLeft' && !e.target.closest?.('input,canvas')) cur.onBack?.(true);
});
export const btn = (t, f, cls = '') => { const b = el(`<button class="btn ${cls}">${t}</button>`); b.onclick = f; return b; };
export { $$ };
