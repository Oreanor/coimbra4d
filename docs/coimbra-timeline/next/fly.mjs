// Frame times while the scene turns and is flown over, 1920x1080, as the page draws them. argv: seconds a leg (3)
import { connect, sleep } from './cdp.mjs';
const c = await connect(), T = Number(process.argv[2] ?? 3) * 1000, all = [];
await c.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
// name, from [lng, lat, height, heading, tilt] to the same
const LEGS = [['turn on the hill, afoot', [-8.4265, 40.2076, 1.7, 0, -4], [-8.4265, 40.2076, 1.7, 200, -4]], ['walk along the bank', [-8.4345, 40.2085, 1.7, 160, -6], [-8.4338, 40.2068, 1.7, 160, -6]],
  ['low over the river', [-8.4400, 40.2030, 25, 60, -6], [-8.4320, 40.2068, 25, 40, -8]], ['turn over the town', [-8.4300, 40.2050, 120, 0, -20], [-8.4300, 40.2050, 120, 240, -20]], ['far flight', [-8.4390, 40.1990, 300, 30, -18], [-8.4230, 40.2130, 300, 60, -22]]];
for (const [name, a, b] of LEGS) {
  await c.ev(`window.__coimbra.eye.go({ id: 'x', at: [${a[0]}, ${a[1]}], height: ${a[2]}, heading: ${a[3]}, tilt: ${a[4]} })`); await sleep(1200);
  const list = JSON.parse(await c.ev(`new Promise((done) => { const e = window.__coimbra.eye, a = ${JSON.stringify(a)}, b = ${JSON.stringify(b)}, list = []; let last = performance.now(); const start = last;
    const f = (now) => { list.push(now - last); last = now; const k = Math.min(1, (now - start) / ${T}), m = (i) => a[i] + (b[i] - a[i]) * k; e.go({ id: 'x', at: [m(0), m(1)], height: m(2), heading: (m(3) + 360) % 360, tilt: m(4) }); if (k < 1) requestAnimationFrame(f); else done(JSON.stringify(list.slice(2))); }; requestAnimationFrame(f); })`));
  const s = list.slice().sort((x, y) => x - y), q = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1); all.push(...list);
  console.log(name.padEnd(26), 'median', q(0.5), 'p95', q(0.95), 'p99', q(0.99), 'worst', s.at(-1).toFixed(1), 'over 34 ms', (100 * s.filter((v) => v > 34).length / s.length).toFixed(1) + '%', 'calls', await c.ev('window.__coimbra.map.renderer.info.render.calls'), 'triangles', await c.ev('window.__coimbra.map.renderer.info.render.triangles'));
}
console.log('fps over all', (1000 * all.length / all.reduce((x, y) => x + y, 0)).toFixed(1)); console.log(c.errors.slice(0, 3)); await c.send('Emulation.clearDeviceMetricsOverride'); c.close();
