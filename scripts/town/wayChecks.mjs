import { courseOf, pavingOf, roomOf } from '../../lib/town/paving.ts';
import { footOf } from './widths.mjs';

/** a gap: how near an end comes to another way without reaching it, m; how far one may stand out beyond it */
const GAP = 14,
  OUT = 0.6;
const inside = (ring, x, z) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};
const boxOf = (line, by = 0) => {
  let a = Infinity,
    b = Infinity,
    c = -Infinity,
    d = -Infinity;
  for (const [x, z] of line) {
    a = Math.min(a, x);
    b = Math.min(b, z);
    c = Math.max(c, x);
    d = Math.max(d, z);
  }
  return [a - by, b - by, c + by, d + by];
};
const holds = (b, x, z, by = 0) => x > b[0] - by && x < b[2] + by && z > b[1] - by && z < b[3] + by;
const offRing = (ring, x, z) => {
  let least = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[j], ring[i]],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    least = Math.min(least, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z));
  }
  return least;
};

/** m from a place to a way's edge; below 0: that deep inside it */
const offWay = (w, x, z) =>
  w.square ? offRing(w.line, x, z) * (inside(w.line, x, z) ? -1 : 1) : w.path.nearest([x, z]).away - w.half;
export function waysOf(streets, year) {
  return streets
    .filter((s) => s.line.length > 1)
    .map((s) => {
      const square = s.kind === 'square',
        half = s.width / 2,
        side = pavingOf(s, year).side ?? 0;
      return {
        id: s.id,
        kind: s.kind,
        square,
        room: side ? null : roomOf(s),
        line: s.line,
        path: square ? null : courseOf(s),
        half,
        road: half - side,
        box: boxOf(s.line, square ? 0 : half),
      };
    });
}

/** Ends that nearly meet something, and ends that stand out beyond what they meet. */
export function endsAmiss(ways) {
  const gaps = [],
    stubs = [];
  for (const w of ways)
    if (!w.square && !w.path.loop && w.kind !== 'bridge')
      for (const k of [-1, 1]) {
        const s = k > 0 ? w.path.length : 0,
          e = w.path.spot(s),
          others = ways.filter((o) => o !== w && holds(o.box, e.x, e.z, GAP + w.half));
        const on = others.filter((o) => offWay(o, e.x, e.z) < w.half * 0.5);
        if (!on.length) {
          // straight on, or to its side: what would it have joined
          const near = others
            .map((o) => ({ o, off: offWay(o, e.x, e.z) }))
            .filter(({ o }) => o.kind !== 'bridge')
            .sort((a, b) => a.off - b.off)[0];
          if (near && near.off < GAP) {
            const [d, ahead] = [
              near.off + 1,
              offWay(near.o, e.x + e.tx * k * (near.off + 1), e.z + e.tz * k * (near.off + 1)),
            ];
            if (ahead < d * 0.45) {
              const c = near.o.path && near.o.path.spot(near.o.path.nearest([e.x, e.z]).s);
              gaps.push({
                id: w.id,
                other: near.o.id,
                off: near.off,
                at: [e.x, e.z],
                to: c ? [c.x, c.z] : [e.x + e.tx * k * (near.off + 0.5), e.z + e.tz * k * (near.off + 0.5)],
              });
            }
          }
          continue;
        }
        // it comes over another way and ends a little beyond
        if (on.some((o) => offWay(o, e.x, e.z) < 0)) {
          const tip = [e.x + e.tx * k * w.road, e.z + e.tz * k * w.road],
            out = Math.min(
              ...on.map((o) => (o.square ? offWay(o, ...tip) : offWay(o, ...tip) - (w.road - w.half))),
            );
          const back = w.path.spot(s - k * Math.min(w.path.length, w.half + 12)),
            over = on.filter((o) => offWay(o, back.x, back.z) > 0);
          if (out > OUT && over.length && on.every((o) => o.square || o.half >= w.half))
            stubs.push({ id: w.id, other: over[0].id, off: out, at: [e.x, e.z] });
        }
      }
  return { gaps, stubs };
}

/** Whether a place lies past a way's end: there is no roadway there, and a house may close the view. */
const beyond = (w, s, p, x, z) =>
  !w.path.loop &&
  (s < 0.01
    ? (x - p.x) * p.tx + (z - p.z) * p.tz < -0.05
    : s > w.path.length - 0.01 && (x - p.x) * p.tx + (z - p.z) * p.tz > 0.05);
/** Houses with more than `deep` metres of a wall on a roadway. */
export function onRoads(houses, ways, deep = 0.4) {
  const found = [],
    cell = 40,
    grid = new Map();
  for (const w of ways)
    if (w.kind !== 'bridge' && w.kind !== 'square' && w.kind !== 'steps')
      for (let i = Math.floor(w.box[0] / cell); i <= w.box[2] / cell; i++)
        for (let j = Math.floor(w.box[1] / cell); j <= w.box[3] / cell; j++) {
          const k = `${i}/${j}`;
          if (!grid.has(k)) grid.set(k, []);
          grid.get(k).push(w);
        }
  for (const h of houses) {
    const ring = footOf(h),
      worst = { off: 0 };
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]],
        n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
      for (let j = 0; j < n; j++) {
        const x = a[0] + ((b[0] - a[0]) * j) / n,
          z = a[1] + ((b[1] - a[1]) * j) / n;
        for (const w of grid.get(`${Math.floor(x / cell)}/${Math.floor(z / cell)}`) ?? [])
          if (holds(w.box, x, z)) {
            const near = w.path.nearest([x, z]),
              r = w.room?.(near.s),
              p = w.path.spot(near.s);
            if (beyond(w, near.s, p, x, z)) continue;
            const off = r
              ? Math.abs((x - p.x) * p.nx + (z - p.z) * p.nz - r.mid) - w.road * r.share
              : near.away - w.road;
            if (off < worst.off) Object.assign(worst, { off, id: w.id, at: [x, z] });
          }
      }
    }
    if (worst.off < -deep) found.push({ house: h, id: worst.id, off: -worst.off, at: worst.at });
  }
  return found.sort((a, b) => b.off - a.off);
}
