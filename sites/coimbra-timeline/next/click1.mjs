// Click on the bell tower of Santa Cruz and see its story open. argv: name of the picture
import { connect, sleep } from './cdp.mjs';
const c = await connect(), lng = -8.42799, lat = 40.21173;
await c.ev(`window.__coimbra.eye.go({ id: 'x', at: [${lng - 0.0009}, ${lat - 0.0007}], height: 40, heading: 45, tilt: -4 })`); await sleep(3000);
const p = JSON.parse(await c.ev(`(() => { const m = window.__coimbra.map, s = m.signs.find((q) => q.id === 'santa-cruz-tower'), q = s && m.project(s.at, s.top - 14); return JSON.stringify(q ? { x: q.x, y: q.y, pick: m.pick(q.x, q.y)?.id ?? null } : { signs: m.signs.length }); })()`)); console.log(p);
if (p.x) { for (const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1, pointerType: 'mouse' }); await sleep(900); }
console.log(await c.ev(`[...document.querySelectorAll('aside')].map((a) => a.innerText.slice(0, 700)).join('\\n----\\n')`)); await c.shot('shots/click1.jpg'); console.log(c.errors.slice(0, 3)); c.close();
