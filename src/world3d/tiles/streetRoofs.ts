// A street that is raised only to meet a bridge is out of sight inside a house it runs into: the
// house stays. Where it comes up through the roof there is nothing to hide it, and a car following
// it would drive down into the attic: such a house gives way, like one in the path of a bridge.

import { within } from './footbridgeLandings.ts';
import type { RoadDeck, RoadPoint } from './roadNetwork.ts';

/** The road has to be this far (m) under the roof, and over it, to come through and not to skim it. */
const CLEAR = 0.3;
/** Between two looks at the height of the road (m). */
const STEP = 2;

/** Whether a house with these walls and the roof at this height has one of the streets coming out of its roof. */
export function throughRoofs(decks: Iterable<Pick<RoadDeck, 'pts' | 'h'>>, toMerc: number) {
  const axes = [...decks].map(({ pts, h }) => ({
    pts, h, minX: Math.min(...pts.map(p => p[0])), maxX: Math.max(...pts.map(p => p[0])),
    minZ: Math.min(...pts.map(p => p[1])), maxZ: Math.max(...pts.map(p => p[1])), low: Math.min(...h), high: Math.max(...h),
  }));
  return (rings: RoadPoint[][], roof: number) => {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [x, z] of rings[0]) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    return axes.some(axis => {
      if (axis.minX > maxX || axis.maxX < minX || axis.minZ > maxZ || axis.maxZ < minZ
        || axis.low > roof - CLEAR || axis.high < roof + CLEAR) return false;
      let under = false, over = false;
      for (let i = 1; i < axis.pts.length; i++) {
        const [ax, az] = axis.pts[i - 1], [bx, bz] = axis.pts[i];
        if (Math.min(ax, bx) > maxX || Math.max(ax, bx) < minX || Math.min(az, bz) > maxZ || Math.max(az, bz) < minZ) continue;
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (STEP * toMerc)));
        for (let j = 0; j <= n; j++) {
          const t = j / n;
          if (!within(rings, ax + (bx - ax) * t, az + (bz - az) * t)) continue;
          const h = axis.h[i - 1] + (axis.h[i] - axis.h[i - 1]) * t;
          under ||= h < roof - CLEAR;
          over ||= h > roof + CLEAR;
          if (under && over) return true;
        }
      }
      return false;
    });
  };
}
