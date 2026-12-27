// Goes through the years with the keys of the page itself, and takes the same views in each. argv: first key, last key
import { connect, sleep } from './cdp.mjs';
const c = await connect(), [a, b] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 9)];
await c.send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
for (let k = a; k <= b; k++) {
  const t = Date.now();
  await c.ev(`window.__was = window.__coimbra?.map; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit${k}', key: '${k}' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Digit${k}' })); 1`); await sleep(400);
  try { await c.until(`window.__coimbra && window.__coimbra.map.placeShare() >= 1`, 110000, 'year ' + k); } catch (e) { console.log(String(e), await c.ev(`(() => { const m = window.__coimbra?.map; return m ? m.placeShare() + ' ' + m.townError + ' ' + m.farError : 'no map'; })()`)); continue; }
  const loaded = Date.now() - t;
  // (the page reloads when anyone saves a file, and then stands in another year)
  const right = () => c.ev(`[...document.querySelector('[aria-current=date]').parentElement.children].indexOf(document.querySelector('[aria-current=date]')) === ${k - 1}`);
  if (!await right()) { console.log('Error: another year stands there, not', k); continue; }
  await c.ev(`(() => { document.getElementById('bare')?.remove(); const s = document.createElement('style'); s.id = 'bare'; s.textContent = 'main > button, main > aside, main > nav, main > div:not(:first-child) { display: none !important }'; document.head.append(s); return 1; })()`);
  for (const [n, v] of [['o', [-8.43393, 40.2046, 110, 48, -9]], ['u', [-8.42688, 40.2050, 70, 6, -4]]]) { await c.ev(`window.__coimbra.eye.go({ id: 'x', at: [${v[0]}, ${v[1]}], height: ${v[2]}, heading: ${v[3]}, tilt: ${v[4]} })`); await sleep(2200); await c.shot(`shots/y${k}${n}.jpg`); }
  if (!await right()) { console.log('Error: the year changed under the camera', k); continue; }
  console.log(k, await c.ev(`JSON.stringify({ year: document.querySelector('[aria-current=date]')?.innerText, signs: window.__coimbra.map.signs.length, troubles: [...(window.__coimbra.map.town?.troubles ?? [])].slice(0, 5), triangles: window.__coimbra.map.renderer.info.render.triangles, calls: window.__coimbra.map.renderer.info.render.calls, heap: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6) })`), 'loaded in', (loaded / 1000).toFixed(1), 's');
}
await c.ev(`document.getElementById('bare')?.remove(); 1`); await c.send('Emulation.clearDeviceMetricsOverride'); console.log(c.errors.slice(0, 4)); c.close();
