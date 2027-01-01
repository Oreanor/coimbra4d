// Houses that stand on the town's wall: `housed` of data/walls.json is the year from which they do. Along Rua das Fangas (Rua Fernandes Tomás)
// the book of 1532 has ten lengths of the wall and its towers "taken into their houses", and the back rooms of a top floor were longer
// by the wall's thickness (Trindade 2002, appendix 2, nos 148-159; 2004, p. 149; Alarcão 2022, p. 163). Gardens lay below it still
// (Hoefnagel about 1570), and Baldi drew the bare wall with windows over it in 1669. So a house goes to the wall's outer face and no farther.
import { wallTops } from '../../lib/town/walls.ts';
import { drawnGround } from './ground.mjs';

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
    const face = w.thick / 2 - BACK, far = ring.map((p) => out(p, w.line) - face);
    if (!far.some((d) => d > 0.05) || !far.some((d) => d < -2)) continue;
    const kept = []; let real = true;
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length], [f, g] = [far[i], far[(i + 1) % ring.length]];
      if (f <= 0) kept.push(p);
      if (f <= 0 === g <= 0) return;
      // (the line bends: the crossing is found by halving)
      let [a, b] = f <= 0 ? [p, q] : [q, p];
      for (let n = 0; n < 24; n++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (out(m, w.line) <= face) a = m; else b = m; }
      // (past the wall's ends its line goes on in thought only)
      if (Math.abs(near(a, w.line).away - face) > 0.05) real = false;
      kept.push(a.map((v) => Math.round(v * 100) / 100));
    });
    const clean = kept.filter((p, i) => { const q = kept[(i + 1) % kept.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3; });
    if (real && clean.length > 2) return clean;
  }
  return null;
}

/** After the houses are set: no walk and no teeth on the wall under them (`under`), and no window of theirs behind its stones (`onWall`). */
export function onWalls(town, ground) {
  const walls = housedIn(town.walls, town.year); if (!walls.length) return town;
  const drawn = drawnGround(ground);
  for (const w of walls) {
    const face = w.thick / 2 - BACK, backs = [];
    for (const h of town.houses) h.outline?.forEach((p, edge) => {
      const q = h.outline[(edge + 1) % h.outline.length], ends = [p, q].map((v) => near(v, w.line)), long = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (long > 0.8 && [p, q].every((v) => Math.abs(out(v, w.line) - face) < 0.4)) backs.push({ h, edge, long, a: Math.min(ends[0].s, ends[1].s), b: Math.max(ends[0].s, ends[1].s) });
    });
    const under = [];
    for (const { a, b } of [...backs].sort((p, q) => p.a - q.a)) { const last = under.at(-1); if (last && a - last[1] < 2.5) last[1] = Math.max(last[1], b); else under.push([a, b]); }
    w.under = under.map((it) => it.map((v) => Math.round(v * 100) / 100));
    const top = wallTops(w, drawn, town.year);
    for (const { h, edge, long, a, b } of backs) h.onWall = [...h.onWall ?? [], { edge, start: 0, end: Math.round(long * 100) / 100, top: Math.round(top(a, b) * 100) / 100, below: true }];
  }
  return town;
}
