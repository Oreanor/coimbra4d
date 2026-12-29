// PICTURES DRAWN (not the page's ticks: PlaceMap's Pace draws at every tick or at every other one, so requestAnimationFrame says 55 while 27 are drawn) on a bus ride through the streets and of a flight round a monument, 1920x1080. argv: year (2026), seconds a leg (12), 'whole' to hold the full sharpness (else the page lowers its drawing scale when slow; the scale is written beside the frames). The page must already show that year with its town.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { connect, sleep } from './cdp.mjs';
const APP = 'C:/work/coimbra', { toLngLat } = await import(pathToFileURL(`${APP}/scripts/town/ground.mjs`).href);
const YEAR = Number(process.argv[2] ?? 2026), T = Number(process.argv[3] ?? 12) * 1000, read = (n) => { const d = JSON.parse(readFileSync(`${APP}/data/${n}.json`, 'utf8')); return Array.isArray(d) ? d : d[n]; };
const stands = (r) => (r.from ?? -9999) <= YEAR && (r.to == null || r.to > YEAR), streets = read('streets').filter(stands), monuments = read('monuments').filter(stands);
const SPEED = 8; // m/s: a town bus
const way = (word) => streets.find((s) => s.id.includes(word))?.line.map((p) => p.slice(0, 2));
/** A point and a heading every tenth of a second along a line, at the bus's speed, looking 12 m ahead. */
const ride = (line) => { const at = (d) => { for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === line.length - 1) { const k = Math.min(1, d / l); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } d -= l; } }, out = [];
  for (let t = 0; t <= T; t += 100) { const p = at(t / 1000 * SPEED), q = at(t / 1000 * SPEED + 12); out.push([...toLngLat(p), 2.6, Math.atan2(q[0] - p[0], -(q[1] - p[1])) * 180 / Math.PI, 2]); } return out; };
/** Once round a building, 45 m off its middle, 14 m up. */
const round = (m) => { const a = m.turn * Math.PI / 180, x = m.at[0] - Math.sin(a) * m.size[1] / 2, z = m.at[1] + Math.cos(a) * m.size[1] / 2, off = Math.hypot(m.size[0], m.size[1]) / 2 + 25, out = [];
  for (let t = 0; t <= T; t += 100) { const w = t / T * 2 * Math.PI, p = [x + Math.sin(w) * off, z - Math.cos(w) * off]; out.push([...toLngLat(p), 14, (w * 180 / Math.PI + 180) % 360, -4]); } return out; };
const legs = [['bus: Rua da Sofia', way('rua-da-sofia')], ['bus: Couraca de Lisboa', way('couraca-de-lisboa')], ['bus: Avenida Navarro', way('emidio-navarro')]].filter((l) => l[1]).map(([n, l]) => [n, ride(l)]);
for (const id of ['se-velha', 'santa-cruz', 'santa-cruz-first', 'forum']) { const m = monuments.find((q) => q.id === id); if (m) legs.push([`round: ${id}`, round(m)]); }
const c = await connect(), all = [];
await c.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
const KEEP = process.argv[4] === 'whole';
if (KEEP) await c.ev(`(() => { const m = window.__coimbra.map, p = m.pace; Object.defineProperty(p, 'least', { value: 1 }); Object.defineProperty(p, 'scale', { get: () => 1, set: () => {} }); m.renderScale = 1; return 1; })()`);
await c.ev(`(() => { const p = window.__coimbra.map.pace; if (!p.counted) { const was = p.drawn.bind(p); p.drawn = (t) => { (window.__drawn ??= []).push(performance.now()); was(t); }; p.counted = true; } return 1; })()`);
for (const [name, path] of legs) {
  await c.ev(`window.__coimbra.eye.go({ id: 'x', at: [${path[0][0]}, ${path[0][1]}], height: ${path[0][2]}, heading: ${path[0][3]}, tilt: ${path[0][4]} })`); await sleep(2500);
  const [ticks, sharp, steps, drawn] = JSON.parse(await c.ev(`new Promise((done) => { const e = window.__coimbra.eye, p = ${JSON.stringify(path)}, list = [], sharp = [], steps = []; window.__drawn = []; let last = performance.now(); const start = last;
    const f = (now) => { list.push(now - last); sharp.push(window.__coimbra.map.renderScale); steps.push(window.__coimbra.map.pace.steps); last = now; const s = Math.min(p.length - 1.001, (now - start) / 100), i = Math.max(0, Math.floor(s)), k = s - i, a = p[i], b = p[i + 1], turn = ((b[3] - a[3] + 540) % 360) - 180;
      e.go({ id: 'x', at: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], height: a[2], heading: (a[3] + turn * k + 360) % 360, tilt: a[4] }); if (now - start < ${T}) requestAnimationFrame(f); else done(JSON.stringify([list, sharp, steps, window.__drawn])); }; requestAnimationFrame(f); })`));
  if (drawn.length < 5) { console.log(name, 'NOT MEASURED: the page was loaded anew meanwhile (somebody saved a file)'); process.exit(3); }
  const list = drawn.map((v, i) => v - (drawn[i - 1] ?? v)), s = list.slice(1).sort((x, y) => x - y), q = (k) => s[Math.min(s.length - 1, Math.floor(s.length * k))].toFixed(1); all.push(...s);
  console.log(name.padEnd(26), 'pictures/s', (1000 * s.length / s.reduce((x, y) => x + y, 0)).toFixed(0), 'median', q(0.5), 'p95', q(0.95), 'p99', q(0.99), 'worst', s.at(-1).toFixed(1), 'over 40 ms', (100 * s.filter((v) => v > 40).length / s.length).toFixed(1) + '%', 'sharpness', (sharp.reduce((x, y) => x + y, 0) / sharp.length).toFixed(2), 'lowest', Math.min(...sharp).toFixed(2), 'every', (steps.reduce((x, y) => x + y, 0) / steps.length).toFixed(1), 'ticks of', (ticks.reduce((x, y) => x + y, 0) / ticks.length).toFixed(1), 'ms');
  await c.shot(`shots/ride-${name.replace(/\W+/g, '-')}.jpg`);
}
console.log('pictures a second over all', (1000 * all.length / all.reduce((x, y) => x + y, 0)).toFixed(1)); console.log(c.errors.slice(0, 3)); await c.send('Emulation.clearDeviceMetricsOverride'); c.close();
