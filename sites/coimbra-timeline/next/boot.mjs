// Launch (once) my own Chrome and open the page; says how long the land took. argv: query
import { launch, connect, sleep } from './cdp.mjs';
let up = true; try { await fetch('http://127.0.0.1:9341/json'); } catch { up = false; launch(); }
const t0 = Date.now(), c = await connect(); console.log('connected', Date.now() - t0); const t = Date.now();
await c.send('Page.navigate', { url: 'http://localhost:3100/' + (process.argv[2] ?? '') });
console.log('navigated', Date.now() - t); await sleep(1500);
let last = '';
while (Date.now() - t < 70000) {
  const s = await c.ev(`(() => { const m = window.__coimbra?.map; return m ? JSON.stringify([m.placeShare().toFixed(3), m.world.tiles.size, m.renderer.info.render.frame]) : 'no map ' + document.readyState; })()`).catch((e) => String(e));
  if (s !== last) console.log(((Date.now() - t) / 1000).toFixed(1), last = s);
  if (s.startsWith('["1.000')) break;
  await sleep(1000);
}
console.log('errors', c.errors.slice(0, 6)); c.close();
