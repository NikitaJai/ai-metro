// Drawings: Bogie the little metro train with a bow, the flower arch, the station badges and stamps.
import { esc } from './util.js';
import { dood, heart, scallop } from './doodles.js';

let n = 0;
const PLUM = '#5a2b42';
/* The ribbon bow: on Bogie's head and on top of a card. */
export const bow = (c = ['#f48fb0', '#d9668d', '#f9adc4']) => `<g fill="${c[0]}" stroke="${c[1]}" stroke-width="1.600" stroke-linejoin="round"><path d="M34 24 24 46l7-3 4 5 5-22z"/><path d="M42 24l10 22-7-3-4 5-5-22z"/><path d="M35 20C27 6 11 1 5 6s-3 24 3 28 20-3 27-11z"/><path d="M41 20C49 6 65 1 71 6s3 24-3 28-20-3-27-11z"/></g><g fill="none" stroke="${c[1]}" stroke-width="1.500" stroke-linecap="round"><path d="M31 20c-6-4-12-5-17-4M31 24c-5 1-10 3-13 6M45 20c6-4 12-5 17-4M45 24c5 1 10 3 13 6"/></g><rect x="31.500" y="14" width="13" height="15" rx="5.500" fill="${c[2]}" stroke="${c[1]}" stroke-width="1.600"/>`;
export const bowSVG = (w = 76, cls = 'bow') => `<svg class="${cls}" width="${w}" viewBox="0 0 76 49" aria-hidden="true">${bow()}</svg>`;

/* Bogie. mood: happy, think, yay, oops, wow, sleep, talk. sign: the words on the destination board. */
export function bogie({ mood = 'happy', sign = 'AI', size = 120, color = 'var(--mid)', cls = '' } = {}) {
  const id = 'bg' + (++n);
  const lash = (x, s) => `<path d="M${x + s * 11} 66l${s * 5}-4M${x + s * 13} 72l${s * 6}-1.500" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`;
  const eye = (x, dx, dy, r = 7) => `<g class="eye"><ellipse cx="${x}" cy="78" rx="13" ry="15" fill="#fff"/><circle cx="${x + dx}" cy="${78 + dy}" r="${r}" fill="${PLUM}"/><circle cx="${x + dx + 2.4}" cy="${78 + dy - 2.8}" r="2.400" fill="#fff"/><circle cx="${x + dx - 2.4}" cy="${78 + dy + 2.6}" r="1.200" fill="#fff" opacity=".8"/></g>${lash(x, x < 80 ? -1 : 1)}`;
  const arc = (x, up) => `<path d="M${x - 12} ${up ? 84 : 76}q12 ${up ? -17 : 14} 24 0" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round"/>${up ? '' : `<path d="M${x - 8} 82l-3 5M${x} 85v5M${x + 8} 82l3 5" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`}`;
  const eyes = {
    happy: eye(58, 2, 2) + eye(102, -2, 2),
    talk: eye(58, 2, 2) + eye(102, -2, 2),
    think: eye(58, 4, -5) + eye(102, 4, -5),
    wow: eye(58, 0, 0, 5.500) + eye(102, 0, 0, 5.500),
    oops: eye(58, 2, 3) + eye(102, -2, 3),
    yay: arc(58, true) + arc(102, true),
    sleep: arc(58, false) + arc(102, false),
  }[mood];
  const mouth = {
    happy: `<path d="M68 116q12 12 24 0" fill="none" stroke="${PLUM}" stroke-width="4.200" stroke-linecap="round"/>`,
    talk: `<ellipse class="talk" cx="80" cy="120" rx="9" ry="7" fill="${PLUM}"/>`,
    think: `<path d="M73 120q8-4 15-1" fill="none" stroke="${PLUM}" stroke-width="4.200" stroke-linecap="round"/>`,
    wow: `<ellipse cx="80" cy="121" rx="6.500" ry="7.500" fill="${PLUM}"/>`,
    oops: `<path d="M67 122q6.500-7 13 0t13 0" fill="none" stroke="${PLUM}" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/>`,
    yay: `<path d="M64 113h32q-2.500 17-16 17t-16-17z" fill="${PLUM}" stroke="${PLUM}" stroke-width="3.500" stroke-linejoin="round"/><path d="M71.500 126q8.500-7 17 0-8.500 5-17 0z" fill="#ff9fb6"/>`,
    sleep: `<path d="M74 120q6 3.500 12 0" fill="none" stroke="${PLUM}" stroke-width="4.200" stroke-linecap="round"/>`,
  }[mood];
  const long = sign.length > 6;
  return `<svg class="bogie ${mood} ${cls}" width="${size}" height="${Math.round(size * 1.175)}" viewBox="0 -21 160 188" role="img" aria-label="Bogie the train">
<defs><clipPath id="${id}"><path d="M14 54a42 42 0 0 1 42-42h48a42 42 0 0 1 42 42v74a22 22 0 0 1-22 22H36a22 22 0 0 1-22-22z"/></clipPath><clipPath id="${id}w"><rect x="28" y="53" width="104" height="50" rx="20"/></clipPath></defs>
<ellipse cx="80" cy="161" rx="60" ry="5" fill="${PLUM}" opacity=".13"/><rect x="28" y="146" width="104" height="12" rx="6" fill="#a87289"/>
<g class="body"><g clip-path="url(#${id})"><rect x="14" y="12" width="132" height="140" fill="${color}"/><path d="M126 0h26v160h-26z" fill="${PLUM}" opacity=".07"/><path d="M14 0h9v160h-9z" fill="#fff" opacity=".42"/><path d="M14 135h132v17H14z" fill="#fff" opacity=".36"/></g>
<rect x="43" y="27" width="74" height="20" rx="8" fill="#fffdfd"/><text x="80" y="42" text-anchor="middle" font-family="ui-rounded,'SF Pro Rounded',system-ui,sans-serif" font-weight="800" font-size="${long ? 11 : 14.500}" fill="${PLUM}">${esc(sign)}</text>
<rect x="28" y="53" width="104" height="50" rx="20" fill="${PLUM}"/><g clip-path="url(#${id}w)"><path d="M96 42h16L82 114H66zM118 42h6L94 114h-6z" fill="#fff" opacity=".08"/></g>
${eyes}<ellipse cx="43" cy="118" rx="10" ry="6.500" fill="#ff7fa3" opacity=".5"/><ellipse cx="117" cy="118" rx="10" ry="6.500" fill="#ff7fa3" opacity=".5"/>${mouth}
<g fill="#fff3c4">${heart(35, 138, 15, 'lamp')}${heart(125, 138, 15, 'lamp')}</g>
<g transform="translate(80 3) scale(.92) translate(-38 -22)">${bow(['#ee7ba3', '#bf4775', '#f8a9c3'])}</g></g>
${mood === 'sleep' ? '<g fill="var(--ink2)" font-family="ui-rounded,system-ui,sans-serif" font-weight="800"><text x="138" y="26" font-size="17">z</text><text x="149" y="10" font-size="13">z</text></g>' : ''}
${mood === 'think' ? '<g fill="var(--mid)"><circle cx="146" cy="20" r="3.500"/><circle cx="153" cy="8" r="5"/></g>' : ''}</svg>`;
}
/* Bogie very small: he drives along the track at the top of a lesson. */
export const cab = () => `<svg class="cab" width="30" height="33" viewBox="0 0 30 33" aria-hidden="true"><path d="M3 16.500a8 8 0 0 1 8-8h8a8 8 0 0 1 8 8v9a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" fill="var(--mid)" stroke="var(--line)" stroke-width="1.500"/><rect x="6.300" y="13.500" width="17.400" height="8.600" rx="4" fill="${PLUM}"/><circle cx="11.300" cy="17.800" r="1.900" fill="#fff"/><circle cx="18.700" cy="17.800" r="1.900" fill="#fff"/><path d="M12.800 25.300q2.200 1.800 4.400 0" fill="none" stroke="${PLUM}" stroke-width="1.300" stroke-linecap="round"/><g transform="translate(15 7) scale(.24) translate(-38 -22)">${bow(['#ee7ba3', '#bf4775', '#f8a9c3'])}</g></svg>`;

/* ---- the platform: a flower arch, the sky behind it, and the track Bogie comes along ---- */
const petal = (x, y, r, c, turn = 0, mid = '#ffd987') => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${(r / 10).toFixed(2)})"><g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5.800" rx="4.500" ry="5" transform="rotate(${a})"/>`).join('')}</g><circle r="3.200" fill="${mid}"/></g>`;
const rose = (x, y, r, c, d) => `<g transform="translate(${x} ${y}) scale(${(r / 10).toFixed(2)})"><path d="${scallop(0, 0, 9, 7)}" fill="${c}"/><path d="M-5.500 1.500a5.600 5.600 0 0 0 11 0M-3.600-3.400A5 5 0 0 1 5.200-1M-1.900 1.200a2.400 2.400 0 1 0 1-3" fill="none" stroke="${d}" stroke-width="1.500" stroke-linecap="round"/></g>`;
const leaf = (x, y, r, a, c) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${(r / 10).toFixed(2)})" d="M0 0C3-6 10-7 15-3 11 3 5 4 0 0z" fill="${c}"/>`;
let archOnce = '';
export function arch() {
  if (archOnce) return archOnce;
  let s = 7; const r = () => ((s = s * 16807 % 2147483647) / 2147483647), R = 96, cx = 195, top = 112, foot = 232, leg = foot - top, all = leg * 2 + Math.PI * R;
  // a point on the arch, u from 0 (left foot) to 1 (right foot), and the way it leans
  const at = u => { const d = u * all; if (d < leg) return [cx - R, foot - d, -90]; if (d > all - leg) return [cx + R, top + (d - (all - leg)), 90]; const a = (d - leg) / R; return [cx - R * Math.cos(a), top - R * Math.sin(a), a * 180 / Math.PI - 90]; };
  let L = '', F = '';
  for (let i = 0; i <= 58; i++) { const [x, y, t] = at(i / 58), o = i % 2 ? 1 : -1; L += leaf((x + (r() - .5) * 6).toFixed(1), (y + (r() - .5) * 6).toFixed(1), 9 + r() * 5, (t + o * (38 + r() * 40) + (r() > .5 ? 180 : 0)).toFixed(0), ['#a9d0b2', '#bfe0c5', '#8fc09c'][i % 3]); }
  const big = [['#f49ab6', '#d96a90'], ['#ffc4d4', '#e98bab'], ['#ffd2b8', '#e79f78'], ['#fff6f4', '#eab4c3'], ['#dccbf7', '#ac90dc']], small = ['#ffb3c8', '#fff', '#ffd9b8', '#e4d7fa', '#f78fb0'];
  for (let i = 0; i <= 42; i++) {
    const [x, y] = at(i / 42), e = 1 + .32 * Math.abs(i / 21 - 1), jx = x + (r() - .5) * 13, jy = y + (r() - .5) * 11;
    F += i % 2 ? petal(jx.toFixed(1), jy.toFixed(1), (6.5 + r() * 2.5) * e, small[(i >> 1) % 5], r() * 72 | 0, (i >> 1) % 5 === 1 ? '#f6a4bd' : '#ffd987') : rose(jx.toFixed(1), jy.toFixed(1), (9.5 + r() * 3) * e, ...big[(i >> 1) % 5]);
  }
  const cloud = (x, y, k, o) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0a9 9 0 0 1 3-17 14 14 0 0 1 26-3 11 11 0 0 1 15 8 6.500 6.500 0 0 1 1 12z" fill="#fff" opacity="${o}"/>`;
  return (archOnce = `<svg class="scene" viewBox="0 0 390 262" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3d6fb"/><stop offset=".45" stop-color="#ffd4e2"/><stop offset=".8" stop-color="#ffe7d3"/></linearGradient><clipPath id="gate"><path d="M99 262V${top}a96 96 0 0 1 192 0v150z"/></clipPath></defs>
<g clip-path="url(#gate)"><rect x="99" y="16" width="192" height="246" fill="url(#sky)"/><circle cx="195" cy="118" r="40" fill="#fff3d9" opacity=".85"/><circle cx="195" cy="118" r="56" fill="#fff3d9" opacity=".3"/>${cloud(110, 100, 1, .85)}${cloud(232, 78, .9, .8)}${cloud(212, 150, .7, .7)}
<path d="M99 196c30-20 54-16 80 0s60 10 112-14v80H99z" fill="#f7c3d2"/><path d="M99 214c40-14 70-10 100 0s60 4 92-10v58H99z" fill="#cfe5d2"/><path d="M186 205h18l98 58H88z" fill="#fdeaef"/><g stroke="#efcfd9" stroke-width="4.500" stroke-linecap="round"><path d="M176 220h38M160 234h70M141 250h108"/></g><g stroke="#d29bb0" stroke-width="3.500" stroke-linecap="round"><path d="M188 206l-46 58M202 206l46 58"/></g></g>
<path d="M99 262V${top}a96 96 0 0 1 192 0v150" fill="none" stroke="#fffdfd" stroke-width="9"/>
<path d="M0 232h108v30H0zM390 232H282v30h108z" fill="#fffafa"/><path d="M0 232h108M390 232H282" stroke="#f3b6c8" stroke-width="5"/><path d="M4 241h104M386 241H282" stroke="#f9dbe3" stroke-width="3" stroke-dasharray="7 7"/>
${L}${F}</svg>`);
}
export const platform = ({ sign = 'AI', mood = 'happy' } = {}) => `${arch()}<div class="arrive">${bogie({ mood, sign, size: 138 })}</div>`;

/* A round biscuit badge with the drawing of the line in the middle. */
export const badge = (code, size = 64) => `<span class="bdg" style="width:${size}px;height:${size}px" aria-hidden="true"><svg width="${size}" height="${size}" viewBox="0 0 64 64"><path d="${scallop(32, 32, 28.5, 14)}" fill="var(--panel)"/><circle cx="32" cy="32" r="24.500" fill="none" stroke="var(--mid)" stroke-width="1.600" stroke-dasharray="1 4.500" stroke-linecap="round"/></svg>${dood(code, Math.round(size * .56))}</span>`;

/* The stamp you collect at every station. */
export function stamp({ code, num, title, css = '', date, size = 120, rot = 0, empty = false }) {
  const id = 'st' + (++n), long = title.length > 26, ink = empty ? 'var(--axis)' : 'var(--line)', word = empty ? 'var(--ink2)' : 'color-mix(in srgb,var(--line) 70%,var(--ink))';
  return `<svg class="stamp ${empty ? 'empty' : ''}" width="${size}" height="${size}" viewBox="0 0 140 140" style="${css};--r:${rot}deg" role="img" aria-label="${empty ? 'Not visited yet: ' : 'Stamp: '}${esc(title)}">
<defs><path id="${id}" d="M70 119.500a49.500 49.500 0 1 1 .1 0"/></defs>
<path d="${scallop(70, 70, 63.5, 24)}" fill="${empty ? 'none' : 'var(--tint)'}" stroke="${ink}" stroke-width="${empty ? 1.800 : 2.200}" ${empty ? 'stroke-dasharray="4 5"' : ''}/><circle cx="70" cy="70" r="40" fill="${empty ? 'none' : 'var(--panel)'}" stroke="${ink}" stroke-width="1.500" ${empty ? 'stroke-dasharray="3 5"' : 'stroke-dasharray="1 4.500" stroke-linecap="round"'}/>
<g fill="${word}" font-family="ui-rounded,'SF Pro Rounded',system-ui,sans-serif" font-weight="700" text-anchor="middle"><text font-size="${long ? 10.500 : 12.500}" letter-spacing=".3"><textPath href="#${id}" startOffset="50%">${esc(title)}</textPath></text>
<text x="70" y="${date ? 87 : 91}" font-size="13">${esc(code)} ${num}</text>${date ? `<text x="70" y="100" font-size="10" font-weight="600">${esc(date)}</text>` : ''}</g>
<g transform="translate(${date ? '52 38' : '51 40'})" style="color:${ink}">${dood(code, date ? 36 : 38)}</g></svg>`;
}

/* The sign on the first page of a lesson: the badge, the name, and the neighbours. */
export function board({ code, num, of, line, title, sub, prev, next, tag = 'h1' }) {
  const size = title.length > 34 ? 21 : title.length > 22 ? 24 : 28;
  return `<div class="board"><div class="board-in">${badge(code, 70)}<div><p class="kick">${esc(line)}, ${num} of ${of}</p><${tag} style="font-size:${size}px">${esc(title)}</${tag}>${sub ? `<p>${esc(sub)}</p>` : ''}</div></div>
<div class="board-band"><span>${prev ? '‹ ' + esc(prev) : ''}</span><span>${next ? esc(next) + ' ›' : ''}</span></div></div>`;
}
export { dood };
