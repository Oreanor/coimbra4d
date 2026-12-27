// The ends of the streets, set right before the town is built: one that stands out a little beyond the way it joins is drawn back to it, one that stops a step short is led up to it.
import { endsAmiss, waysOf } from './check.mjs';

/** what is mended by itself, m; anything more is a mistake in the line, to be mended in data/streets.json */
const MOST = 3;
export function joined(streets, year) {
  const { gaps, stubs } = endsAmiss(waysOf(streets, year)), lines = new Map();
  const of = (id) => { if (!lines.has(id)) lines.set(id, streets.find((s) => s.id === id).line.map((p) => [...p])); return lines.get(id); }, round = (p) => p.map((v) => Math.round(v * 10) / 10);
  const ending = (line, [x, z]) => Math.hypot(line[0][0] - x, line[0][1] - z) < Math.hypot(line.at(-1)[0] - x, line.at(-1)[1] - z) ? [0, 1] : [line.length - 1, line.length - 2];
  for (const { id, off, at } of stubs) if (off < MOST) {
    const line = of(id), [e, b] = ending(line, at), dx = line[b][0] - line[e][0], dz = line[b][1] - line[e][1], long = Math.hypot(dx, dz), by = off + 0.1;
    if (long > by + 1) line[e] = round([line[e][0] + dx * by / long, line[e][1] + dz * by / long]);
  }
  for (const { id, off, at, to } of gaps) if (off < MOST) { const line = of(id), [e] = ending(line, at); if (e) line.push(round(to)); else line.unshift(round(to)); }
  return streets.map((s) => (lines.has(s.id) ? { ...s, line: lines.get(s.id) } : s));
}
