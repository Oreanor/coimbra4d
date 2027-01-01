import type { House } from './city.ts';
import type { Front, wallOf } from './castro479.ts';

type Wall = ReturnType<typeof wallOf>;

// Avenida Sá da Bandeira, 2026: the foot of the fronts. Their heights were tied to the laser and written down over the floor each house then had, on land that lay up to two metres over
// the pavement. The land follows the laser now (ticket 1099, scripts/town/bandeiraGround.mjs) and the floors went down with it: what was measured stays where
// it was, and doors, shop windows and the plinth reach down to the pavement, as they do in the views.

/** The floor from which the heights of each front were written down. */
const MEASURED: Record<number, number> = {
  1217985486: 40.73, 1344385466: 41.56, 1587380716: 44.6, 608855377: 42.44, 899635791: 44.46, 1312427605: 44.75, 2101250898: 46.03, 1480082598: 47.46,
  208642568: 48.81, 1546334709: 49.87, 2143203937: 50.92, 1006544851: 51.49, 1315342117: 52.75, 1345066673: 53.83, 2023913993: 54.39, 37962306: 55.4,
  1527816753: 56.72, 364499035: 56.98, 2134586642: 57.11, 969286049: 58.32, 753869993: 59.36, 1678914604: 59.7, 382535953: 61.64, 353272931: 53.11,
  484510057: 54.61, 1738431212: 55.7, 1378608836: 56.07, 97884677: 57.07, 1090653671: 57.37, 2025942872: 57.85, 705471544: 58.52, 1959686817: 59.92,
  2014895330: 60.49, 1433147829: 52.05, 1329660723: 50.76, 1877440001: 50.79, 742133898: 50.11, 1826940394: 49.23, 751300676: 49.21, 1275177901: 48.42,
  1529678451: 47.28, 1339042419: 43.09, 921333939: 42.82, 1996703973: 42.43, 1484034153: 42.02,
};
/** What begins no higher over the old floor stood on the land and was cut by it. */
const FOOT = .35;

/** How far the land stands over the floor at a place along a wall, as it was baked with the house. */
const landAt = (h: House, wall: number, u: number): number => {
  const ring = h.outline, side = h.land?.[wall], next = h.land?.[(wall + 1) % (h.land?.length ?? 1)];
  if (!ring || side == null || next == null) return 0;
  const a = ring[wall], b = ring[(wall + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [0, 1].map(j => ring.reduce((t, p) => t + p[j], 0) / ring.length);
  // a front is measured from its left end as seen from the street, whichever way the outline runs
  const inside = (c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]) > 0, t = Math.min(1, Math.max(0, inside ? u / l : 1 - u / l));
  const all = [side, typeof next === 'number' ? next : next[0]].flat(), at = t * (all.length - 1), k = Math.min(all.length - 2, Math.floor(at));
  return all[k] + (all[k + 1] - all[k]) * (at - k);
};

export const seated = (h: House, front: Front | undefined): Front | undefined => {
  const by = (MEASURED[h.seed] ?? h.floor) - h.floor;
  if (!front || Math.abs(by) < .03) return front;
  const { draw } = front, rows: Front['rows'] = Object.fromEntries(Object.entries(front.rows).map(([wall, storeys]) => [wall, storeys.map((row, i) => i ? row : row?.map(o => {
    // (where the pavement climbs along the front its upper end stays above the floor: the opening ends there and not under the ground;
    // a surveyed door that the land comes over is lifted whole on to its pavement by the engine)
    const land = landAt(h, +wall, o.u), lifted = o.surveyedEntry && land > o.y0 + .45;
    const y0 = lifted ? o.y0 : o.y0 >= FOOT ? o.y0 + by : Math.max(o.y0, Math.min(o.y0 + by, land - .2));
    return { ...o, y0, y1: lifted ? o.y1 : o.y1 + by, ...(o.y0 < .3 && y0 >= .3 && o.pane !== 'shop' && { raisedEntry: true }) };
  }))]));
  return { ...front, rows, floors: front.floors.map((v, i) => i ? v : v + by), draw: draw && (x => {
    const y = x.y + by, low = (v: number) => v < y + .03 ? v - by : v;
    draw({ ...x, y, levels: x.levels.map((v, i) => i ? v : y), side: (k): Wall => {
      const f = x.side(k);
      return { ...f, block: (a, b, c, ...more) => f.block(a, b, low(c), ...more), slab: (a, b, c, ...more) => f.slab(a, b, low(c), ...more), panel: (a, b, c, ...more) => f.panel(a, b, low(c), ...more) };
    } });
  }) };
};
