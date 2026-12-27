// The Listen tab: a player for the road, playlists by line, and saving recordings on the phone.
import { $, $$, el, esc, icon, mmss, sheet, closeSheet, toast, plural } from './util.js';
import { bogie } from './art.js';
import * as store from './store.js';
import * as audio from './audio.js';

let C = null, page = null, saved = new Set(), busy = null, held = false;
export function init(c) { C = c; audio.on(onAudio); }
const cur = () => audio.st.id || store.get().at?.id && C.byId[store.get().at.id] && store.get().at.id || C.now()?.id || C.all[0].id;

export function draw(p) {
  page = p;
  const lines = C.lines.map(l => {
    const sec = l.lessons.reduce((s, x) => s + audio.length(x.id), 0), h = l.lessons.filter(x => store.get().heard[x.id]).length;
    return `<details data-code="${l.code}" style="--line:${l.color};--on:${l.on}"><summary><span class="bul">${icon(l.icon, 22)}</span><span><b>${esc(l.name)}</b><small>${plural(l.lessons.length, 'lesson')}, ${Math.max(1, Math.round(sec / 60))} min${h ? `, ${h} heard` : ''}</small></span>${icon('down', 20, 'down')}</summary><div class="in"></div></details>`;
  }).join('');
  p.innerHTML = `<header class="top"><h1>Listen</h1><button class="ib" data-help aria-label="About the voice">${icon('ask')}</button></header><section class="player" aria-label="Player"></section>
    <section class="sec" style="padding-bottom:10px"><h2>All lessons</h2><p>Press play and put the phone in your pocket. When a lesson ends, the next one starts by itself.</p></section><div class="lst">${lines}</div>`;
  $$('details', p).forEach(d => d.addEventListener('toggle', () => { if (d.open) tracks(d); else $('.in', d).innerHTML = ''; }));
  $('[data-help]', p).onclick = help;
  player();
  audio.savedIds().then(s => { saved = s; $$('details[open]', p).forEach(tracks); });
}
function player() {
  const box = page && $('.player', page); if (!box) return;
  const s = audio.st, id = cur(), l = C.byId[id], S = store.get(), live = s.id === id, d = live ? s.d : audio.length(id), t = live ? s.t : (S.at?.id === id ? S.at.t : 0);
  box.style.setProperty('--line', l.line.color); box.style.setProperty('--on', l.line.on);
  box.innerHTML = `<div class="pl-t">${bogie({ size: 92, mood: live && s.on ? 'talk' : 'happy', sign: `${l.line.code} ${l.n}`, color: 'color-mix(in srgb,var(--line) 78%,#fff)', dark: l.line.on !== '#fff' })}<div><p>${esc(l.line.name)}, station ${l.n}</p><h2>${esc(l.t)}</h2></div></div>
    <input type="range" min="0" max="1000" value="${d ? t / d * 1000 : 0}" aria-label="Position"><p class="pl-tm"><span>${mmss(t)}</span><span>${mmss(d)}</span></p>
    <div class="pl-c"><button class="ib" data-a="prev" aria-label="Previous lesson">${icon('prevt', 28)}</button><button class="ib" data-a="b" aria-label="Back 15 seconds">${icon('skipb', 30)}</button><button class="ib main" data-a="play" aria-label="${s.on && live ? 'Pause' : 'Play'}">${icon(s.on && live ? 'pause' : 'play', 38)}</button><button class="ib" data-a="f" aria-label="Forward 15 seconds">${icon('skipf', 30)}</button><button class="ib" data-a="next" aria-label="Next lesson">${icon('nextt', 28)}</button></div>
    <div class="pl-x"><button data-a="rate">${S.set.rate}× speed</button><button data-a="sleep">${s.sleep ? `Stops in ${Math.max(1, Math.round((s.sleep - Date.now()) / 60e3))} min` : s.sleepEnd ? 'Stops after this one' : 'Sleep timer'}</button><button data-open="${id}">Read it</button></div>`;
  const r = $('input', box);
  r.oninput = () => { held = true; $('.pl-tm span', box).textContent = mmss(r.value / 1000 * d); };
  r.onchange = () => { held = false; if (audio.st.id === id) audio.seekTo(r.value / 1000); else audio.play(id, { auto: true, at: r.value / 1000 * d }); };
  const act = {
    play: () => { if (audio.st.id === id) audio.toggle(); else audio.play(id, { auto: true, at: t }); },
    b: () => audio.seekBy(-15), f: () => audio.seekBy(15),
    prev: () => { const n = C.prev(id); if (n) audio.play(n.id, { auto: true }); },
    next: () => { const n = C.next(id); if (n) audio.play(n.id, { auto: true }); },
    rate: () => { const R = [.8, 1, 1.15, 1.3, 1.5, 1.75], i = R.indexOf(S.set.rate); audio.setRate(R[(i + 1) % R.length]); player(); },
    sleep,
  };
  $$('[data-a]', box).forEach(b => { b.onclick = () => act[b.dataset.a](); });
}
function onAudio(s, what) {
  if (!page?.isConnected || !$('.player', page)) return;
  if (what === 'time' || what === 'unit') {
    if (held || s.id !== cur()) return;
    const b = $('.player', page); $('input', b).value = s.d ? s.t / s.d * 1000 : 0; const t = $$('.pl-tm span', b); t[0].textContent = mmss(s.t); t[1].textContent = mmss(s.d); return;
  }
  if (what === 'error') toast('The voice could not start. Check the internet, or save the lesson first.');
  if (what === 'index') { draw(page); return; }
  player(); $$('.tr', page).forEach(x => x.classList.toggle('now', x.dataset.id === s.id));
}
function tracks(d) {
  const l = C.byCode[d.dataset.code], S = store.get(), have = l.lessons.filter(x => audio.file(x.id)), kept = have.filter(x => saved.has(x.id)), mb = have.reduce((s, x) => s + (audio.file(x.id).s || 0), 0) / 1e6;
  const box = $('.in', d);
  box.innerHTML = `<div class="acts"><button class="btn small line" data-p>${icon('play', 18)} Play the line</button>${have.length ? `<button class="btn small alt" data-k>${busy === l.code ? 'Saving…' : kept.length === have.length ? `${icon('bin', 19)} Remove from phone` : `${icon('get', 19)} Save on phone, ${mb < 1 ? '1' : Math.round(mb)} MB`}</button>` : ''}</div>
    ${l.lessons.map(x => `<button class="tr ${audio.st.id === x.id ? 'now' : ''}" data-id="${x.id}"><span class="n" style="flex:none">${x.n}</span><span>${esc(x.t)}</span>${S.heard[x.id] ? icon('check', 18) : ''}${saved.has(x.id) ? icon('get', 18) : ''}<i>${mmss(audio.length(x.id))}</i></button>`).join('')}`;
  $('[data-p]', box).onclick = () => audio.play((l.lessons.find(x => !S.heard[x.id]) || l.lessons[0]).id, { auto: true });
  $$('.tr', box).forEach(b => { b.onclick = () => (audio.st.id === b.dataset.id ? audio.toggle() : audio.play(b.dataset.id, { auto: true })); });
  const k = $('[data-k]', box);
  if (k) k.onclick = async () => {
    if (busy) return;
    const ids = have.map(x => x.id);
    if (kept.length === have.length) { await audio.forget(ids); saved = await audio.savedIds(); tracks(d); toast('Removed from the phone'); return; }
    busy = l.code; k.textContent = `Saving 0 of ${ids.length}`;
    const bad = await audio.keep(ids, n => { k.textContent = `Saving ${n} of ${ids.length}`; });
    busy = null; saved = await audio.savedIds(); if (d.isConnected && d.open) tracks(d);
    toast(bad ? `${plural(bad, 'lesson')} could not be saved. Try again with good internet.` : 'Saved. You can listen without internet now.');
  };
}
function sleep() {
  const s = sheet(`<h3>Sleep timer</h3><div class="menu">${[[10, '10 minutes'], [20, '20 minutes'], [30, '30 minutes'], [60, '1 hour'], ['end', 'After this lesson'], [0, 'Off']].map(([v, t]) => `<button class="mi" data-v="${v}">${icon('moon')}<span>${t}</span></button>`).join('')}</div>`, { label: 'Sleep timer' });
  $$('[data-v]', s).forEach(b => { b.onclick = () => { const v = b.dataset.v; audio.sleepIn(v === 'end' ? 'end' : +v); closeSheet(); player(); }; });
}
function help() {
  const files = audio.anyFiles(), S = store.get(), v = audio.voices();
  const s = sheet(`<h3>The voice</h3><p>${files ? 'Lessons are read by a recorded computer voice. It should go on when the screen is locked. If it stops there, open the app again and press play.' : 'The recorded voice is not here yet, so your phone reads the lessons with its own voice. That voice may stop when the screen locks.'}</p>
    ${files ? `<p class="lab">Which voice</p><div class="seg"><button data-v="file" aria-pressed="${S.set.voice !== 'phone'}">Recorded</button><button data-v="phone" aria-pressed="${S.set.voice === 'phone'}">My phone's</button></div>` : ''}
    ${v.length ? `<p class="lab">Phone voice, used when there is no recording</p><select class="field">${v.slice(0, 14).map(x => `<option value="${esc(x.voiceURI)}" ${x.voiceURI === S.set.phoneVoice ? 'selected' : ''}>${esc(x.name)} (${esc(x.lang)})</option>`).join('')}</select>` : ''}
    <p class="lab">No internet on the way?</p><p>Open a line below and tap “Save on phone”. Saved lessons play anywhere.</p>
    ${files && /iPhone|iPad/.test(navigator.userAgent) ? '<p class="lab">No sound when you come back to the app?</p><p>iPhones with iOS 26.0 or 26.1 have a known fault with sound in Home Screen apps. An update repairs it: Settings, General, Software Update.</p>' : ''}`, { label: 'About the voice' });
  $$('.seg button', s).forEach(b => { b.onclick = () => { S.set.voice = b.dataset.v; store.save(); $$('.seg button', s).forEach(z => z.setAttribute('aria-pressed', z === b)); }; });
  const sel = $('select', s); if (sel) sel.onchange = () => { S.set.phoneVoice = sel.value; store.save(); };
}
export { el };
