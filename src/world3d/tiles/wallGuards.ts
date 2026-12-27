// The guard of a raised street stops at a house standing in its shoulder. Under a tall house it
// is out of sight, but over a roof hardly higher than the road it would run on across the tiles.

import type { BuildingBlock } from './footbridge.ts';
import { within } from './footbridgeLandings.ts';
import { PARAPET, type Parapet } from './parapets.ts';
import type { RoadPoint } from './roadNetwork.ts';

/** A piece of guard this short (m) is not worth keeping, nor cutting out. */
const SCRAP = 0.3;

type End = Parapet['a'];
const mixPoint = (p: RoadPoint, q: RoadPoint, t: number): RoadPoint => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mixEnd = (a: End, b: End, t: number): End => ({
  p: mixPoint(a.p, b.p, t), inner: mixPoint(a.inner, b.inner, t), h: a.h + (b.h - a.h) * t,
  foot: a.foot && b.foot && [a.foot[0] + (b.foot[0] - a.foot[0]) * t, a.foot[1] + (b.foot[1] - a.foot[1]) * t],
});

/**
 * The guards without what would stick out of a roof. `hidden` gets each piece taken out, with a
 * patch of the place where the house has to stand: without the house the guard belongs there.
 */
export function guardsOffRoofs(walls: Parapet[], blocksNear: (x0: number, z0: number, x1: number, z1: number) => Iterable<BuildingBlock>,
  groundAt: (x: number, z: number) => number, toMerc: number, hidden: (piece: Parapet, site: RoadPoint[], h: number) => void): Parapet[] {
  const roofs = new Map<BuildingBlock, number>();
  const roofOf = (block: BuildingBlock) => {
    let roof = roofs.get(block);
    if (roof === undefined) roofs.set(block, roof = Math.max(...block.rings[0].map(p => groundAt(...p))) + block.top);
    return roof;
  };
  return walls.flatMap(wall => {
    const { a, b } = wall, [ax, az] = a.p, dx = b.p[0] - ax, dz = b.p[1] - az, length = Math.hypot(dx, dz) / toMerc;
    const low = Math.min(a.h, b.h), high = Math.max(a.h, b.h);
    const blocks = [...blocksNear(Math.min(ax, b.p[0]), Math.min(az, b.p[1]), Math.max(ax, b.p[0]), Math.max(az, b.p[1]))]
      .filter(block => block.solid && roofOf(block) > low && roofOf(block) < high + PARAPET);
    if (!blocks.length) return [wall];
    const cuts = [0, 1];
    for (const block of blocks) {
      for (const ring of block.rings) ring.forEach(([ux, uz], i) => {
        const [vx, vz] = ring[(i + 1) % ring.length], ex = vx - ux, ez = vz - uz, det = dx * ez - dz * ex;
        if (Math.abs(det) < 1e-12) return;
        const t = ((ux - ax) * ez - (uz - az) * ex) / det, v = ((ux - ax) * dz - (uz - az) * dx) / det;
        if (t > 0 && t < 1 && v >= 0 && v <= 1) cuts.push(t);
      });
      // On a slope the guard comes up through the roof, and farther on the road itself.
      for (const top of [PARAPET, 0]) {
        const t = (roofOf(block) - top - a.h) / (b.h - a.h || 1);
        if (t > 0 && t < 1) cuts.push(t);
      }
    }
    cuts.sort((p, q) => p - q);
    const kept: Parapet[] = [];
    let from = 0;
    const keep = (to: number) => {
      if ((to - from) * length > SCRAP) kept.push(from === 0 && to === 1 ? wall : { ...wall, a: mixEnd(a, b, from), b: mixEnd(a, b, to) });
    };
    for (let i = 1; i < cuts.length; i++) {
      const s = cuts[i - 1], e = cuts[i], t = (s + e) / 2, { p, inner, h } = mixEnd(a, b, t);
      if ((e - s) * length <= SCRAP || !blocks.some(block => roofOf(block) > h && roofOf(block) < h + PARAPET && within(block.rings, ...p))) continue;
      const step = Math.min(0.2, (e - s) * length / 4) / length;
      keep(s);
      const q = mixEnd(a, b, t - step).p, r = mixEnd(a, b, t + step).p;
      // (a patch is looked up in one sense of rotation: the guard has the road on either hand)
      const turn = (r[0] - q[0]) * (inner[1] - q[1]) - (r[1] - q[1]) * (inner[0] - q[0]);
      hidden({ ...wall, a: mixEnd(a, b, s), b: mixEnd(a, b, e) }, turn > 0 ? [q, r, inner] : [r, q, inner], h);
      from = e;
    }
    keep(1);
    return kept;
  });
}
