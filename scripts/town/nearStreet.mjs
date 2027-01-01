// The nearest street with a name today: for the houses no street list holds.
import { readFileSync } from 'node:fs';

const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const off = ([x, z], [a, b], [c, d]) => { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(a + dx * t - x, b + dz * t - z), t]; };

/** Nearest street with a name, and how far along it the house stands. */
export function streetOf(at, segs) {
  let best = Infinity, street = '?', along = 0;
  for (const [name, p, q, width, from, long] of segs) {
    const reach = best + width / 2; if (Math.min(p[0], q[0]) - at[0] > reach || at[0] - Math.max(p[0], q[0]) > reach || Math.min(p[1], q[1]) - at[1] > reach || at[1] - Math.max(p[1], q[1]) > reach) continue; // too far to matter
    const [d, t] = off(at, p, q); if (d - width / 2 < best) { best = d - width / 2; street = name; along = from + t * long; }
  }
  return { street, along, away: Math.max(0, best) };
}
export function namedStreets() {
  const names = new Map(), segs = []; for (const s of json('data/street-names.json').streets) if (s.now) for (const id of s.lines ?? []) names.set(id, s.now);
  for (const s of json('data/streets.json')) { if (!names.has(s.id) || (s.from ?? -Infinity) > 2026 || (s.to ?? Infinity) <= 2026) continue; let from = 0; for (let k = 1; k < s.line.length; k++) { const [p, q] = [s.line[k - 1], s.line[k]], long = Math.hypot(q[0] - p[0], q[1] - p[1]); segs.push([names.get(s.id), p, q, s.width ?? 4, from, long]); from += long; } }
  return segs;
}
