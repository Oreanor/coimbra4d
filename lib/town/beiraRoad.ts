import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { Ground, P, Street } from './city.ts';
import type { GroundCut } from './groundCut.ts';
import { liftOf } from './paving.ts';

// Estrada da Beira under the rock, 2026 (ticket 1356). By the laser of 2024 the road is level across to 0.2 m, with the rock 5 to 9 m high right beside the pavement on the east
// and a drop on the side of the river. The land is drawn in triangles of 14.6 m, which cut the foot of the rock off: the road leaned up to 4 m on to the slope. So the road is laid
// at the heights of the laser, the land is left out from it to where the slope is met again, and the rock between is built. The low wall at its foot is on the panorama of September
// 2026 (hLqfAGLv_GMMyUmlpoLoCA; looked at only), its height there +-0.15 m. Older snapshots keep the drawn slope: no source for the heights of the road then.
// Dossier: dossiers/today/estrada-da-beira/rock-1356.md.
export const WAY = 'estrada-da-beira', SINCE = 2026;
/** The middle of the road here as it stands in data/streets.json, and how far along the road its first point is. */
export const LINE: readonly P[] = [[335.3, 1005.4], [318.5, 983.5], [308.9, 968.9], [202.2, 754.1]];
const START = 1253.4;
/** Metres along the road, its height over the sea, and how much higher the laser found the rock 8, 9, 10, 12, 14 and 17 m from the middle (gaps under the bushes are filled from beside). */
const ROWS: readonly (readonly number[])[] = [
  [1254, 41.62, 5.1, 5.1, 5.1, 5.2, 4.5, 4.6], [1260, 41.38, 5.1, 5.4, 5.9, 5.4, 5.6, 5.7], [1266, 41.08, 5.0, 5.9, 7.6, 7.9, 6.8, 7.2], [1272, 40.78, 5.4, 6.4, 7.4, 8.4, 8.5, 8.4],
  [1278, 40.53, 3.6, 3.6, 6.6, 8.6, 9.3, 9.7], [1284, 40.26, 0.4, 3.8, 6.2, 9.0, 10.9, 11.1], [1290, 39.98, 0.4, 0.4, 0.4, 9.6, 11.4, 11.9], [1296, 39.67, 0.3, 0.4, 0.4, 6.2, 7.4, 10.5],
  [1302, 39.41, 0.2, 0.3, 0.5, 2.2, 7.4, 10.1], [1308, 39.05, 0.3, 0.4, 0.6, 1.7, 7.3, 10.3], [1314, 38.75, 0.3, 0.3, 0.7, 7.0, 7.6, 10.1], [1320, 38.42, 0.4, 0.4, 1.3, 7.2, 8.0, 10.3],
  [1326, 38.14, 0.5, 0.7, 0.8, 7.4, 8.0, 10.9], [1332, 37.80, 2.2, 3.2, 3.0, 9.3, 9.4, 10.9], [1338, 37.49, 3.9, 5.4, 6.0, 8.6, 12.9, 14.9], [1344, 37.23, 5.4, 6.8, 8.1, 11.2, 12.6, 16.1],
  [1350, 36.94, 5.0, 8.0, 9.8, 11.4, 13.2, 15.9], [1356, 36.59, 6.8, 8.5, 9.4, 11.3, 13.2, 15.3], [1362, 36.31, 2.6, 8.4, 9.1, 10.4, 13.9, 15.5], [1368, 36.03, 2.7, 9.3, 9.6, 11.5, 14.3, 15.6],
  [1374, 35.70, 7.2, 8.9, 10.5, 12.4, 14.6, 15.7], [1380, 35.36, 1.9, 7.3, 9.9, 12.1, 13.7, 15.7], [1386, 35.12, 2.4, 3.1, 4.2, 8.3, 11.0, 15.0], [1392, 34.82, 2.3, 2.6, 3.1, 8.6, 10.2, 13.9],
  [1398, 34.46, 1.9, 2.6, 3.9, 6.3, 8.6, 12.1], [1404, 34.16, 3.7, 4.7, 5.7, 7.7, 9.8, 12.8], [1410, 33.89, 4.3, 5.7, 6.6, 8.3, 10.1, 12.7], [1416, 33.60, 3.0, 4.1, 5.2, 7.5, 9.8, 13.2],
  [1422, 33.29, 3.3, 4.4, 5.5, 7.7, 9.9, 13.2], [1428, 32.95, 7.5, 9.2, 9.2, 10.6, 11.9, 13.1], [1434, 32.69, 8.8, 10.2, 10.5, 11.3, 12.1, 13.5], [1440, 32.35, 5.7, 7.1, 8.9, 11.3, 12.7, 13.9],
  [1446, 32.06, 6.1, 6.1, 7.4, 10.1, 12.8, 13.3], [1452, 31.78, 7.5, 8.6, 9.8, 12.1, 12.8, 13.6], [1458, 31.52, 3.4, 4.6, 5.8, 8.1, 10.5, 12.6], [1464, 31.22, 6.5, 7.4, 8.2, 9.1, 10.5, 11.6],
  [1470, 30.90, 6.3, 6.6, 7.7, 8.4, 9.4, 9.9], [1476, 30.58, 4.7, 5.8, 6.0, 6.7, 7.6, 8.9], [1482, 30.30, 4.9, 5.7, 6.1, 7.0, 7.9, 8.7], [1488, 29.98, 6.5, 6.0, 6.3, 7.4, 7.9, 8.6],
  [1494, 29.62, 6.4, 7.1, 7.3, 7.7, 8.3, 9.1], [1500, 29.32, 6.6, 7.0, 7.5, 7.6, 6.9, 7.6], [1506, 29.05, 7.1, 7.1, 7.3, 7.1, 6.2, 7.9], [1512, 28.69, 3.0, 3.0, 4.3, 6.9, 7.4, 8.2],
  [1518, 28.41, 4.7, 4.7, 4.7, 4.7, 4.7, 4.7], [1524, 28.00, 2.6, 2.8, 2.9, 3.1, 3.3, 3.5], [1530, 27.69, 0.5, 0.8, 0.9, 1.4, 1.8, 2.2],
];
const OUT = [8, 9, 10, 12, 14, 17], unit = (t: number) => Math.min(1, Math.max(0, t));
/** The level of the road and the rock begin and end here; from there they come to the drawn land within FADE. */
const FROM = 1266, TO = 1514, FADE = 12;
/** The streets are drawn so much over the land they are given (liftOf in paving.ts). */
const LAID = 0.1;
/** The bay beside the road where cars stand: the rock begins 3 m further off there. */
const BAY = [1287, 1328] as const;
const EDGE = 7.45, FAR = 17, WALL = 0.6;

const legs = LINE.slice(1).map((b, i) => { const a = LINE[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, l, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P, s: START + LINE.slice(1, i + 1).reduce((m, p, k) => m + Math.hypot(p[0] - LINE[k][0], p[1] - LINE[k][1]), 0) }; });
/** A place so far along the road and so far from its middle, the rock on the positive side. Between two legs the direction turns within 3 m. */
export function beiraAt(s: number, u: number): P {
  let i = legs.length - 1; while (i > 0 && s < legs[i].s) i--;
  const g = legs[i], k = s - g.s, x = g.a[0] + g.t[0] * k, z = g.a[1] + g.t[1] * k;
  const near = k < 3 && i ? [legs[i - 1], 0.5 - k / 6] as const : g.l - k < 3 && legs[i + 1] ? [legs[i + 1], 0.5 - (g.l - k) / 6] as const : null;
  const t = near ? [g.t[0] + (near[0].t[0] - g.t[0]) * near[1], g.t[1] + (near[0].t[1] - g.t[1]) * near[1]] : g.t, l = Math.hypot(t[0], t[1]);
  return [x - t[1] / l * u, z + t[0] / l * u];
}
/** How far along the road a place is, and how far from its middle. */
export function beiraOf(x: number, z: number): P {
  let best: P = [0, 1e9];
  for (const g of legs) {
    const dx = x - g.a[0], dz = z - g.a[1], along = dx * g.t[0] + dz * g.t[1], k = Math.min(g.l, Math.max(0, along)), ex = dx - g.t[0] * k, ez = dz - g.t[1] * k, d = Math.hypot(ex, ez);
    if (d < Math.abs(best[1])) best = [g.s + k, d * (Math.sign(ez * g.t[0] - ex * g.t[1]) || 1)];
  }
  return best;
}
const rowAt = (s: number, k: number) => { const i = Math.min(ROWS.length - 1, Math.max(1, ROWS.findIndex((r) => r[0] > s))), a = ROWS[i - 1], b = ROWS[i]; return a[k] + (b[k] - a[k]) * unit((s - a[0]) / (b[0] - a[0])); };
export const roadAt = (s: number) => rowAt(s, 1);
/** How much higher than the road the laser found the rock there. */
function rockAt(s: number, u: number) { const i = Math.min(OUT.length - 1, Math.max(1, OUT.findIndex((o) => o >= u))), t = unit((u - OUT[i - 1]) / (OUT[i] - OUT[i - 1])); return rowAt(s, i + 1) * (1 - t) + rowAt(s, i + 2) * t; }
const chance = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const share = (s: number) => unit((s - FROM) / FADE) * unit((TO - s) / FADE);

const BEDS = new WeakMap<Ground, Ground>();
/** The land this road is laid on. */
export function beiraBed(ground: Ground, year: number, way: string): Ground {
  if (year < SINCE || way !== WAY) return ground;
  const known = BEDS.get(ground); if (known) return known;
  const bed: Ground = (x, z, use) => {
    if (use || x < 195 || x > 345 || z < 745 || z > 1015) return ground(x, z, use);
    const [s, u] = beiraOf(x, z), k = share(s) * unit((11.5 - Math.abs(u)) / 2);
    return k ? ground(x, z) * (1 - k) + (roadAt(s) - LAID) * k : ground(x, z);
  };
  BEDS.set(ground, bed); return bed;
}

/** From the edge on the side of the river to where the rock meets the slope. */
const strip = (a: number, b: number): GroundCut['ring'] => [beiraAt(a, -7.3), beiraAt(b, -7.3), beiraAt(b, FAR - 0.3), beiraAt(a, FAR - 0.3)];
export const beiraCuts: readonly GroundCut[] = [[FROM, 1281], [1280.9, 1298.5], [1298.4, TO]].map(([a, b]) => ({ from: SINCE, to: 9999, above: 20, ring: strip(a, b) }));

/** The rock beside the road, the low wall at its foot, and the bay. `ground`: the land the road is laid on (beiraBed). */
export function beiraRock(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number) {
  if (year < SINCE || way.id !== WAY) return;
  const save = kit.material, up = liftOf(way, detail), step = [2, 4, 6][detail], sky = v3(0, 1, 0), stops: number[] = [];
  for (let s = FROM; s < TO; s += step) stops.push(s); stops.push(TO);
  const put = (s: number, u: number, y: number): V3 => { const [x, z] = beiraAt(s, u); return v3(x, y, z); };
  // The top edge stands over the highest land between two stops and turns down into it, so that no light comes through where the drawn triangles dip or swell.
  const rows = stops.map((s) => {
    const k = share(s), road = (u: number) => { const [x, z] = beiraAt(s, u); return ground(x, z) + up; }, brow = [-1, -0.5, 0, 0.5, 1].map((t) => { const [x, z] = beiraAt(Math.min(TO, Math.max(FROM, s + t * step)), FAR); return ground(x, z); }), top = Math.max(...brow) + 0.1;
    const bay = unit((s - BAY[0]) / 3) * unit((BAY[1] - s) / 3), reach = Math.max(0, top - road(EDGE));
    // the drawn slope is lower than the real one: the rock climbs as the laser has it, but no higher than where it has to meet the slope
    const crag = (u: number, most: number) => { const rough = detail > 1 ? 0 : (chance(Math.round(s), Math.round(u * 3)) - 0.5) * 0.9 + Math.sin(s * 0.61 - u) * 0.22; return Math.max(0.1, Math.min(rockAt(s, u), reach * most) + rough * k); };
    const foot = road(EDGE), out = (u: number, far: number) => u + (far - u) * bay, land = (u: number, y: number) => { const [x, z] = beiraAt(s, u); return ground(x, z) * (1 - k) + y * k; };
    return { s, bay, foot, points: [
      put(s, EDGE, foot + 0.14), put(s, out(EDGE + 0.3, 9), foot + 0.14 + (WALL - 0.12) * (1 - bay)), put(s, out(8.5, 10.3), land(out(8.5, 10.3), foot + 0.2 + 0.6 * (1 - bay))),
      put(s, out(9.2, 11), land(out(9.2, 11), foot + Math.max(0.5, crag(out(9.2, 11), 0.55)))), put(s, out(10.3, 12), land(out(10.3, 12), foot + Math.max(0.8, crag(out(10.3, 12), 0.78)))),
      put(s, 13.6, land(13.6, foot + Math.max(1, crag(13.6, 0.92)))), put(s, FAR, top), put(s, FAR + 0.35, Math.min(...brow) - 0.3)] };
  });
  const finish = ['concrete', 'earth', 'rubbleDark', 'rubbleDark', 'rubbleDark', 'moss', 'moss'];
  rows.slice(1).forEach((b, i) => {
    const a = rows[i];
    for (let j = 0; j + 1 < a.points.length; j++) {
      kit.material = j === 0 && a.bay > 0.5 ? 'paving' : j === 1 && a.bay > 0.5 ? 'paving' : finish[j];
      if (j < 2 || detail > 1) { kit.quad(a.points[j], b.points[j], b.points[j + 1], a.points[j + 1], sky); continue; }
      // bushes in patches, more of them the higher up; each facet cut across one way or the other
      const [p, q, r, t] = [a.points[j], b.points[j], b.points[j + 1], a.points[j + 1]], turn = chance(i, j) > 0.5, green = (k: number) => chance(Math.floor(i / 2 + j * 0.7), j + 9) * 0.6 + chance(i, j * 2 + k) * 0.4 < 0.14 + j * 0.1 ? 'moss' : finish[j];
      kit.material = green(0); if (turn) kit.tri(p, q, r, sky); else kit.tri(p, q, t, sky);
      kit.material = green(1); if (turn) kit.tri(p, r, t, sky); else kit.tri(q, r, t, sky);
    }
    // the low wall at the edge of the pavement
    if (a.bay < 0.5 && b.bay < 0.5) {
      kit.material = 'concrete'; const head = (r: typeof a, u: number) => put(r.s, u, r.foot + 0.14 + WALL), low = (r: typeof a, u: number) => put(r.s, u, r.foot - 0.3), [x0, z0] = beiraAt(a.s, 0), [x1, z1] = beiraAt(a.s, -1), side = v3(x1 - x0, 0, z1 - z0);
      kit.quad(low(a, EDGE), low(b, EDGE), head(b, EDGE), head(a, EDGE), side); kit.quad(head(a, EDGE), head(b, EDGE), head(b, EDGE + 0.28), head(a, EDGE + 0.28), sky);
      kit.quad(low(a, EDGE + 0.28), low(b, EDGE + 0.28), head(b, EDGE + 0.28), head(a, EDGE + 0.28), side.clone().negate());
    }
  });
  kit.material = save;
}
