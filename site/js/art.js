// Drawings: Bogie the little metro train, the platform scene, station stamps.
import { esc, icon, two } from './util.js';

let n = 0;
/* Bogie. mood: happy, think, yay, oops, wow, sleep, talk. sign: the words on the destination board. */
export function bogie({ mood = 'happy', sign = 'AI', size = 120, color = 'var(--line)', dark = false, cls = '' } = {}) {
  const id = 'bg' + (++n), face = dark ? '#fff' : '#14171c';
  const eye = (x, dx, dy, r = 6.5) => `<g class="eye"><ellipse cx="${x}" cy="76" rx="13" ry="15" fill="#fff"/><circle cx="${x + dx}" cy="${76 + dy}" r="${r}" fill="#14171c"/><circle cx="${x + dx + 2.2}" cy="${76 + dy - 2.6}" r="2.200" fill="#fff"/></g>`;
  const arc = (x, up) => `<path d="M${x - 12} ${up ? 82 : 74}q12 ${up ? -17 : 14} 24 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
  const eyes = {
    happy: eye(58, 2, 2) + eye(102, -2, 2),
    talk: eye(58, 2, 2) + eye(102, -2, 2),
    think: eye(58, 4.5, -5.5) + eye(102, 4.5, -5.5),
    wow: eye(58, 0, 0, 5) + eye(102, 0, 0, 5),
    oops: eye(58, 2, 3) + eye(102, -2, 3) + '<path d="M45 60l20-7M115 60l-20-7" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>',
    yay: arc(58, true) + arc(102, true),
    sleep: arc(58, false) + arc(102, false),
  }[mood];
  const mouth = {
    happy: `<path d="M64 113q16 15 32 0" fill="none" stroke="${face}" stroke-width="5" stroke-linecap="round"/>`,
    talk: `<ellipse class="talk" cx="80" cy="118" rx="11" ry="7.500" fill="${face}"/>`,
    think: `<path d="M72 118q9-4 18-1" fill="none" stroke="${face}" stroke-width="5" stroke-linecap="round"/>`,
    wow: `<ellipse cx="80" cy="119" rx="7.500" ry="9" fill="${face}"/>`,
    oops: `<path d="M64 120q8-9 16 0t16 0" fill="none" stroke="${face}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    yay: `<path d="M61 110h38q-3 20-19 20t-19-20z" fill="${face}" stroke="${face}" stroke-width="4" stroke-linejoin="round"/><path d="M70 126q10-8 20 0-10 6-20 0z" fill="#ff8f8f"/>`,
    sleep: `<path d="M73 118q7 4 14 0" fill="none" stroke="${face}" stroke-width="5" stroke-linecap="round"/>`,
  }[mood];
  return `<svg class="bogie ${mood} ${cls}" width="${size}" height="${size * 1.06}" viewBox="0 0 160 170" role="img" aria-label="Bogie the train">
<defs><clipPath id="${id}"><path d="M14 52a40 40 0 0 1 40-40h52a40 40 0 0 1 40 40v78a18 18 0 0 1-18 18H32a18 18 0 0 1-18-18z"/></clipPath><clipPath id="${id}w"><rect x="28" y="50" width="104" height="52" rx="18"/></clipPath></defs>
<ellipse cx="80" cy="160" rx="62" ry="6" fill="#14171c" opacity=".16"/>
<rect x="56" y="4" width="48" height="12" rx="5" fill="#3a424d"/>
<g class="body"><g clip-path="url(#${id})"><rect x="14" y="12" width="132" height="136" fill="${color}"/><path d="M122 0h30v160h-30z" fill="#14171c" opacity=".14"/><path d="M14 0h9v160h-9z" fill="#fff" opacity=".28"/><path d="M14 134h132v14H14z" fill="#14171c" opacity=".12"/></g>
<rect x="44" y="21" width="72" height="21" rx="6" fill="#14171c"/><text x="80" y="37" text-anchor="middle" font-family="Digits,Hammersmith,sans-serif" font-weight="650" font-size="${sign.length > 6 ? 11 : 15}" fill="#fff">${esc(sign)}</text>
<rect x="28" y="50" width="104" height="52" rx="18" fill="#1a2733"/><g clip-path="url(#${id}w)"><path d="M96 40h16L82 112H66zM118 40h6L94 112h-6z" fill="#fff" opacity=".07"/></g>
${eyes}<ellipse cx="42" cy="118" rx="9" ry="5.500" fill="#fff" opacity=".34"/><ellipse cx="118" cy="118" rx="9" ry="5.500" fill="#fff" opacity=".34"/>${mouth}
<circle cx="33" cy="135" r="7.500" fill="#fff3bf"/><circle cx="127" cy="135" r="7.500" fill="#fff3bf"/></g>
<rect x="26" y="146" width="108" height="11" rx="5" fill="#2a313a"/>
${mood === 'sleep' ? `<g fill="var(--ink2)" font-family="Digits,Hammersmith,sans-serif" font-weight="650"><text x="138" y="40" font-size="17">z</text><text x="149" y="24" font-size="13">z</text></g>` : ''}
${mood === 'think' ? '<g fill="var(--ink2)"><circle cx="146" cy="30" r="3.500"/><circle cx="153" cy="19" r="5"/></g>' : ''}</svg>`;
}

/* The platform: Bogie arriving in the tunnel, platforms left and right. The station sign is laid over it as text. */
export function platform({ sign = 'AI', mood = 'happy', dark = false } = {}) {
  const tiles = [];
  for (let y = 40; y < 236; y += 28) tiles.push(`<path d="M0 ${y}H480"/>`);
  for (let r = 0, y = 12; y < 236; y += 28, r++) for (let x = r % 2 ? 22 : 0; x <= 480; x += 44) tiles.push(`<path d="M${x} ${y}v28"/>`);
  return `<svg class="scene" viewBox="45 0 390 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<rect width="480" height="330" fill="var(--line)"/>
<g stroke="#fff" stroke-opacity=".13" stroke-width="2" fill="none">${tiles.join('')}</g>
<rect y="196" width="480" height="40" fill="#14171c" opacity=".13"/>
<rect width="480" height="13" fill="#14171c" opacity=".22"/>
<path d="M136 330V206a104 104 0 0 1 208 0v124z" fill="#14171c" opacity=".28"/>
<path d="M146 330V208a94 94 0 0 1 188 0v122z" fill="#1c232b"/>
<path d="M166 330V212a74 74 0 0 1 148 0v118z" fill="#141a20"/>
<path d="M190 330V216a50 50 0 0 1 100 0v114z" fill="#0d1115"/>
<path d="M176 330l40-70h48l40 70z" fill="#232b34"/>
<g stroke="#77818e" stroke-width="4"><path d="M196 330l30-70M284 330l-30-70"/></g><g stroke="#3a444f" stroke-width="5"><path d="M190 318h100M200 298h80M210 280h60"/></g>
<path d="M45 330V242h84l30 88z" fill="var(--floor)"/><path d="M435 330V242h-84l-30 88z" fill="var(--floor)"/>
<path d="M129 242l30 88h-15l-29-88zM351 242l-30 88h15l29-88z" fill="#ffcf33"/>
<path d="M45 242h84l2 6H45zM435 242h-84l-2 6h86z" fill="#14171c" opacity=".16"/>
</svg><div class="arrive">${bogie({ mood, sign, size: 148, dark })}</div>`;
}

/* The stamp you collect at every station. */
export function stamp({ code, num, title, ic, color, date, size = 120, rot = 0, empty = false }) {
  const id = 'st' + (++n), col = empty ? 'var(--rule)' : color, long = title.length > 26;
  return `<svg class="stamp ${empty ? 'empty' : ''}" width="${size}" height="${size}" viewBox="0 0 140 140" style="--r:${rot}deg" role="img" aria-label="${empty ? 'Not visited yet: ' : 'Stamp: '}${esc(title)}">
<defs><path id="${id}" d="M70 121a51 51 0 1 1 .1 0"/></defs>
<g fill="none" stroke="${col}"><circle cx="70" cy="70" r="65" stroke-width="4"/><circle cx="70" cy="70" r="40" stroke-width="2.500"/></g>
<text fill="${col}" font-family="Digits,Hammersmith,sans-serif" font-weight="650" font-size="${long ? 11.5 : 13.5}" letter-spacing=".4"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(title)}</textPath></text>
<g transform="translate(55 38)" style="color:${col}">${icon(ic, 30)}</g>
<text x="70" y="86" text-anchor="middle" fill="${col}" font-family="Digits,Hammersmith,sans-serif" font-weight="650" font-size="17">${esc(code)} ${two(num)}</text>
<text x="70" y="100" text-anchor="middle" fill="${col}" font-family="Cabin,sans-serif" font-weight="600" font-size="11">${esc(date || '')}</text></svg>`;
}

/* A white enamel station sign with the coloured band and the neighbours. */
export function board({ code, num, title, sub, prev, next, tag = 'h1' }) {
  const size = title.length > 34 ? 20 : title.length > 22 ? 23 : 27;
  return `<div class="board"><div class="board-in"><span class="ring" aria-hidden="true"><b>${esc(code)}</b><i>${two(num)}</i></span><div><${tag} style="font-size:${size}px">${esc(title)}</${tag}>${sub ? `<p>${esc(sub)}</p>` : ''}</div></div>
<div class="board-band"><span>${prev ? '‹ ' + esc(prev) : ''}</span><span>${next ? esc(next) + ' ›' : ''}</span></div></div>`;
}
