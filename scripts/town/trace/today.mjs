// Today's named streets as single lines: the pieces of osm.mjs joined end to end, straightened a little, in metres from the forum.
//   node scripts/town/trace/today.mjs <osm.json>   ->   scripts/town/trace/today.json   { note, streets: { name: [[width, x, z, x, z, …], …] } }
// The width is measured from house to house on both sides, the middle one of many places; 0 where there are not enough houses to tell.
// Lines © OpenStreetMap contributors, ODbL. streets.mjs takes from here what still runs where it ran.
import { readFileSync, writeFileSync } from 'node:fs';

const REACH = 2100, { names, houses } = JSON.parse(readFileSync(process.argv[2], 'utf8')), by = new Map();
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), long = (l) => l.reduce((s, p, i) => s + (i ? far(p, l[i - 1]) : 0), 0);
for (const { name, line } of names) if (name && line.length > 1) by.set(name, [...(by.get(name) ?? []), line]);

/** Joins what meets, the straightest way on first; what lies on a line already there is dropped. */
function joined(lines) {
  const left = lines.slice().sort((a, b) => long(b) - long(a)), out = [];
  while (left.length) {
    let line = left.shift().slice();
    for (let again = true; again;) {
      again = false; let best = null;
      for (const [i, l] of left.entries()) for (const end of [0, 1]) for (const turned of [0, 1]) {
        const it = turned ? [...l].reverse() : l, here = end ? line.at(-1) : line[0], prev = end ? line.at(-2) : line[1], [p, q] = [it[0], it[1]], d = far(here, p); if (d > 1.6) continue;
        const a = [here[0] - prev[0], here[1] - prev[1]], b = [q[0] - p[0], q[1] - p[1]], straight = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1); if (straight < -0.3) continue;
        if (!best || straight > best.straight) best = { i, end, it, straight };
      }
      if (best) { left.splice(best.i, 1); line = best.end ? [...line, ...best.it.slice(1)] : [...[...best.it].reverse().slice(0, -1), ...line]; again = true; }
    }
    out.push(line);
  }
  return out;
}
/** Douglas and Peucker. */
function plain(l, off = 0.7) {
  if (l.length < 3) return l; const [a, b] = [l[0], l.at(-1)], w = Math.hypot(b[0] - a[0], b[1] - a[1]); let at = 0, most = 0;
  for (let i = 1; i + 1 < l.length; i++) { const p = l[i], d = w < 1e-6 ? far(p, a) : Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / w; if (d > most) { most = d; at = i; } }
  return most < off ? [a, b] : [...plain(l.slice(0, at + 1), off).slice(0, -1), ...plain(l.slice(at), off)];
}
const CELL = 30, sides = new Map();
for (const h of houses) for (const [i, a] of h.entries()) {
  const b = h[(i + 1) % h.length]; if (far(a, b) < 0.3) continue;
  for (let u = Math.floor(Math.min(a[0], b[0]) / CELL); u <= Math.floor(Math.max(a[0], b[0]) / CELL); u++) for (let v = Math.floor(Math.min(a[1], b[1]) / CELL); v <= Math.floor(Math.max(a[1], b[1]) / CELL); v++) { const k = `${u}/${v}`, own = sides.get(k); if (own) own.push([a, b]); else sides.set(k, [[a, b]]); }
}
/** How far the first house is from a place that way, m. */
function free(x, z, dx, dz, most = 24) {
  let best = Infinity; const seen = new Set();
  for (let t = 0; t <= most; t += 6) { const k = `${Math.floor((x + dx * t) / CELL)}/${Math.floor((z + dz * t) / CELL)}`; if (seen.has(k)) continue; seen.add(k);
    for (const [a, b] of sides.get(k) ?? []) { const ex = b[0] - a[0], ez = b[1] - a[1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-6) continue; const s = ((a[0] - x) * ez - (a[1] - z) * ex) / q, u = ((a[0] - x) * dz - (a[1] - z) * dx) / q; if (s >= 0 && s < best && u >= 0 && u <= 1) best = s; } }
  return best <= most ? best : null;
}
function widthOf(l) {
  const all = []; let n = 0;
  for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], w = far(a, b), dx = (b[0] - a[0]) / w, dz = (b[1] - a[1]) / w; for (let t = Math.min(2, w / 2); t < w; t += 4) { const x = a[0] + dx * t, z = a[1] + dz * t, p = free(x, z, -dz, dx), q = free(x, z, dz, -dx); n++; if (p !== null && q !== null) all.push(p + q); } }
  if (all.length < 2 || all.length < n * 0.3) return 0;
  return Math.round(all.sort((p, q) => p - q)[Math.floor(all.length * 0.45)] * 2) / 2;
}
const streets = {};
for (const name of [...by.keys()].sort((a, b) => a.localeCompare(b, 'pt'))) {
  const lines = joined(by.get(name)).map((l) => plain(l)).filter((l) => long(l) > 6 && l.some((p) => Math.hypot(...p) < REACH)).sort((a, b) => long(b) - long(a));
  if (lines.length) streets[name] = lines.map((l) => [widthOf(l), ...l.flat().map((v) => Math.round(v * 10) / 10)]);
}
writeFileSync(new URL('today.json', import.meta.url), JSON.stringify({ note: 'Lines © OpenStreetMap contributors, ODbL, by way of OpenMapTiles; first the width from house to house, then x, z, x, z …, metres from the forum, x east, z south', streets }));
console.log(Object.keys(streets).length, 'names');
