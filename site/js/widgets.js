// Finds and starts the interactive pieces. data/widgets.json (made by tools/build.py) says which file each one lives in.
import { getJSON } from './util.js';

export async function widget(host, name, opts) {
  host.setAttribute('data-noswipe', '');
  host.style.minHeight = '180px';
  try {
    const [where] = (await getJSON('data/widgets.json'))[name];
    const m = await import(`./${where}`);
    m[name](host, opts || {});
  } catch (e) {
    console.error('widget', name, e);
    host.innerHTML = '<p class="w-err">This part did not load. Open the lesson once with internet and it will be saved.</p>';
  }
  host.style.minHeight = '';
}
export const allWidgets = () => getJSON('data/widgets.json');
