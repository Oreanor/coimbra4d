// Houses that stand on the town's wall: `housed` of data/walls.json is the year from which they do. Along Rua das Fangas (Rua Fernandes Tomás)
// the book of 1532 has ten lengths of the wall and its towers "taken into their houses", and the back rooms of a top floor were longer
// by the wall's thickness (Trindade 2002, appendix 2, nos 148-159; 2004, p. 149; Alarcão 2022, p. 163). Gardens lay below it still
// (Hoefnagel about 1570), and Baldi drew the bare wall with windows over it in 1669. So a house goes to the wall's outer face and no farther.
import { wallTops } from '../../lib/town/walls.ts';
import { drawnGround } from './ground.mjs';
import { inside } from './outlines.mjs';

/** how far behind the wall's outer face the back of a house rises, m: a guess, enough to keep the two faces apart */
const BACK = 0.25;
const near = (p, line) => {
  let best = null, s = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (l * l)));
    const away = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
    if (!best || away < best.away) best = { away, s: s + l * t, hand: Math.sign((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) };
    s += l;
  }
  return best;
};
/** How far a place lies out of the wall's line, m; the town (the forum is at 0, 0) is on the inner side. */
const out = (p, line) => { const it = near(p, line); return it.hand === near([0, 0], line).hand ? -it.away : it.away; };
export const housedIn = (walls, year) => walls.filter((w) => w.housed && year >= w.housed);

/** An outline without what lies beyond the outer face of a wall it stands on; null: it crosses none from the inside. */
export function endAtWall(ring, walls) {
  for (const w of walls) {
    const face = w.thick / 2 - BACK, cut = endAt(ring, w, face); if (!cut) continue;
    // (the wall bends and the back is straight: where it would come out of the stones it stands farther in)
    let over = 0;
    cut.forEach((p, i) => {
      const q = cut[(i + 1) % cut.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if ([p, q].some((v) => Math.abs(out(v, w.line) - face) > 0.1)) return;
      for (let t = 0.25; t < l; t += 0.25) over = Math.max(over, out([p[0] + (q[0] - p[0]) * t / l, p[1] + (q[1] - p[1]) * t / l], w.line) - face);
    });
    return over > 0.02 ? endAt(ring, w, face - over) ?? cut : cut;
  }
  return null;
}
function endAt(ring, w, face) {
  const far = ring.map((p) => out(p, w.line) - face);
  if (!far.some((d) => d > 0.05) || !far.some((d) => d < -2)) return null;
  const kept = []; let real = true;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], [f, g] = [far[i], far[(i + 1) % ring.length]];
    if (f <= 0) kept.push(p);
    if (f <= 0 === g <= 0) return;
    // (the line bends: the crossing is found by halving)
    let [a, b] = f <= 0 ? [p, q] : [q, p];
    for (let n = 0; n < 24; n++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (out(m, w.line) <= face) a = m; else b = m; }
    // (past the wall's ends its line goes on in thought only)
    if (Math.abs(near(a, w.line).away - Math.abs(face)) > 0.05) real = false;
    kept.push(a.map((v) => Math.round(v * 100) / 100));
  });
  const clean = kept.filter((p, i) => { const q = kept[(i + 1) % kept.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3; });
  return real && clean.length > 2 ? clean : null;
}

/** Does an outline go through a wall with houses on it and come out beyond its outer face? What endAtWall() cannot cut then (at a gate, where the wall ends) has no place there. */
export const acrossWall = (ring, walls) => walls.some((w) => {
  if (!ring.some((p) => out(p, w.line) > w.thick / 2)) return false;
  let long = 0;
  for (let i = 1; i < w.line.length; i++) {
    const [a, b] = [w.line[i - 1], w.line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l * 8);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; if (inside(ring, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) long += l / n; }
  }
  return long >= 0.5;
});

/** The corners of a house in the order lib/town/houses.ts numbers its sides by: the front is side 0 (outlineOf there). */
const corners = (h) => {
  if (h.outline) return h.outline;
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u, v) => [h.at[0] - oz * u - ox * v, h.at[1] + ox * u - oz * v];
  return [at(h.w / 2, 0), at(-h.w / 2, 0), at(-h.w / 2, h.d), at(h.w / 2, h.d)];
};

/** After the houses are set: no walk and no teeth on the wall under them (`under`), and no window of theirs behind its stones (`onWall`). */
export function onWalls(town, ground) {
  const walls = housedIn(town.walls, town.year); if (!walls.length) return town;
  const drawn = drawnGround(ground);
  for (const w of walls) {
    const face = w.thick / 2 - BACK, backs = [];
    for (const h of town.houses) corners(h).forEach((p, edge, ring) => {
      const q = ring[(edge + 1) % ring.length], ends = [p, q].map((v) => near(v, w.line)), long = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (long > 0.8 && [p, q].every((v) => { const d = out(v, w.line); return d < face + 0.4 && d > 0.3 - w.thick / 2; })) backs.push({ h, edge, long, a: Math.min(ends[0].s, ends[1].s), b: Math.max(ends[0].s, ends[1].s) });
    });
    const under = [];
    for (const { a, b } of [...backs].sort((p, q) => p.a - q.a)) { const last = under.at(-1); if (last && a - last[1] < 2.5) last[1] = Math.max(last[1], b); else under.push([a, b]); }
    w.under = under.map((it) => it.map((v) => Math.round(v * 100) / 100));
    const top = wallTops(w, drawn, town.year);
    for (const { h, edge, long, a, b } of backs) h.onWall = [...h.onWall ?? [], { edge, start: 0, end: Math.round(long * 100) / 100, top: Math.round(top(a, b) * 100) / 100, below: true }];
  }
  return town;
}
