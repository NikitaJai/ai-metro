// Finds and starts the interactive pieces. data/widgets.json (made by tools/build.py) says which file each one lives in.
import { $, getJSON } from './util.js';

// Some browsers remember a file that failed, so the second try asks for it under a slightly different name.
async function load(file, n) {
  const ask = k => import(`./${file}${k ? `?again=${k}` : ''}`);
  try { return await ask(n); } catch { await new Promise(ok => setTimeout(ok, 700)); return ask(n + 100); }
}

export async function widget(host, name, opts, again = 0) {
  host.setAttribute('data-noswipe', '');
  host.style.minHeight = '180px';
  try {
    const [where] = (await getJSON('data/widgets.json'))[name];
    const m = await load(where, again);
    m[name](host, opts || {});
  } catch (e) {
    console.error('widget', name, e);
    host.innerHTML = '<p class="w-err">This part did not load. It needs internet the first time.</p><button class="btn alt small">Try again</button>';
    $('button', host).onclick = () => { host.innerHTML = ''; widget(host, name, opts, again + 1); };
  }
  host.style.minHeight = '';
}
export const allWidgets = () => getJSON('data/widgets.json');
