import { onFloor } from './sameFloor.ts';
import type { Detail } from './build.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { borgesGallery } from './borgesGalleries.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// 5939, the red gable that divides Rua Ferreira Borges from the steps of São
// Bartolomeu. library .../commons/rua-ferreira-borges, 25.08.2025: 2025-08-01
// (from the north) and 2025-08-02-sao-bartolomeu (the arches close by).
const NORTH = 3, STREET = 2, SKIN = .17, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const isCorner = (h: House) => h.seed === 1649159905 && onFloor(h,23.7) && !h.front && !h.streetWalls &&
  h.outline?.length === 4 && h.outline[0][0] === -299.5 && h.outline[3][0] === -291.7 && h.lidar?.compound?.slopes.length === 2;

/** The openings of the north end are drawn below at their photographed heights. */
// cellar, shop, three floors to the cornice and the one under the eaves: four rows of lights over the shop on both streets
// (the shop lies at 25.5 m, as on the photograph, wherever the ground by the steps is laid: ticket 1070)
const BAYS = [-2.5, -.84, .84, 2.5];
const SHOP = 25.5, floorsOf = (h: House) => [SHOP - h.floor, 3.25, 3.1, 3, 2.7];
export const cornerLook = (h: House, look: Look): Look => isCorner(h)
  ? { ...look, floors: [...floorsOf(h), look.floors.reduce((a, b) => a + b, 0) - floorsOf(h).reduce((a, b) => a + b, 0)], holes: (s, i, l) => {
    const row = s.edge === NORTH ? [] : look.holes(s, i, l);
    // Rua Ferreira Borges: arched lights, iron on the first upper floor only, square ones under the eaves
    if (s.edge !== STREET || i === 0) return row;
    // four bays, a door at the south end below: the street view of April 2014 and the procession of about 1960 (portugal-970)
    if (i === 1) return row.length < 2 ? row : BAYS.map((u, k) => ({ ...row[k ? 1 : 0], u, half: k ? .6 : .5, y1: 2.15, rise: .42, board: undefined, awning: undefined }));
    const four = row.length && !row.some((o) => o.own) ? BAYS.map((u, k) => ({ ...row[0], u, half: .52, balcony: i === 2 && !k ? 'iron' as const : undefined, rail: i === 2 && !k ? [.1 - l / 2, l / 2 - .1] as const : undefined })) : row;
    return four.map((o) => o.own ? o : i === 2 ? { ...o, y1: 2.15, rise: .3 } :
      { ...o, balcony: undefined, rail: undefined, fullGuard: undefined, pane: 'casement', half: .5, y0: .75, y1: i === 5 ? 2.35 : 1.9, rise: i === 5 ? 0 : .28 });
  } } : look;

export function cornerGable(kit: MeshKit, h: House, detail: Detail) {
  if (!isCorner(h) || detail === 2) return;
  const saved = kit.material, ring = h.outline!, a = ring[NORTH], b = ring[0], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / l, -(b[0] - a[0]) / l);
  // keep the normal away from the plot
  const c: P = [ring.reduce((s, p) => s + p[0], 0) / 4, ring.reduce((s, p) => s + p[1], 0) / 4];
  let g = f.out.x * (c[0] - a[0]) + f.out.z * (c[1] - a[1]) > 0
    ? facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -f.out.x, -f.out.z) : f;
  const { x: ox, z: oz } = g.out;
  g = facade(kit, (a[0] + b[0]) / 2 + ox * SKIN, (a[1] + b[1]) / 2 + oz * SKIN, ox, oz);
  const roof = (u: number) => { const p = g.at(u, 0, 0); return Math.min(...h.lidar!.compound!.slopes.map(([x, z, y]) => y + x * (p.x - ring[0][0]) + z * (p.z - ring[0][1]))); };
  const n = 12, half = l / 2, at = (k: number) => (k / n - .5) * l;
  const band = 37.55, sill = 28.75;
  kit.material = 'brickRed';
  for (let k = 0; k < n; k++) { const [u, v] = [at(k), at(k + 1)]; kit.quad(g.at(u, h.foot, .03), g.at(v, h.foot, .03), g.at(v, roof(v) - .04, .03), g.at(u, roof(u) - .04, .03), g.out); }
  for (const s of [-1, 1]) g.block(s * (half - .1) - .1, s * (half - .1) + .1, h.foot, sill, -SKIN, .04);
  kit.material = 'white';
  for (const s of [-1, 1]) g.block(s * (half - .2) - .22, s * (half - .2) + .22, sill, roof(s * half) - .1, -SKIN, .06);
  g.block(-half - .06, half + .06, band - .16, band + .16, .02, .24);
  // the same cornice and the course over the shops along Rua Ferreira Borges
  { const p = ring[STREET], q = ring[NORTH], len = Math.hypot(q[0] - p[0], q[1] - p[1]); let e = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (q[1] - p[1]) / len, -(q[0] - p[0]) / len);
    if (e.out.x < 0) e = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -e.out.x, -e.out.z);
    e.block(-len / 2, len / 2, band - .16, band + .16, .02, .24); }
  g.block(-half - .04, half + .04, sill - .1, sill + .06, .02, .16);
  const window = (u: number, y: number, w: number, high: number, rows: number, columns: number) => {
    kit.material = 'white'; g.block(u - w - .2, u + w + .2, y - .2, y + high + .22, .02, .08);
    kit.material = 'timberDark'; g.panel(u - w - .04, u + w + .04, y - .04, y + high + .04, .084);
    kit.material = 'glass'; g.panel(u - w, u + w, y, y + high, .088);
    if (detail) return;
    kit.material = 'white';
    for (const s of [-1, 1]) g.block(u + s * w - .03, u + s * w + .03, y, y + high, .088, .11);
    for (let i = 1; i < columns; i++) { const x = u - w + 2 * w * i / columns; g.block(x - .02, x + .02, y, y + high, .088, .11); }
    for (let i = 0; i <= rows; i++) { const v = y + high * i / rows; g.block(u - w, u + w, v - .018, v + .018, .088, .108); }
  };
  for (const u of [-half * .43, half * .43]) {
    for (const y of [29.55, 32.65, 35.55]) window(u, y, .46, 1.42, 3, 2);
    window(u, 38.45, .46, 1.65, 4, 4);
  }
  window(0, 41.2, .38, .78, 2, 2);
  // the light under the ridge has a pointed head
  const point = (r: number, y: number, d: number) => kit.tri(g.at(-r, y, d), g.at(r, y, d), g.at(0, y + r * .95, d), g.out);
  kit.material = 'white'; point(.58, 42.2, .08);
  kit.material = 'glass'; point(.34, 42.06, .09);
  // three shop windows under arched stone heads
  const ground = 25.55;
  for (const u of [-half * .58, 0, half * .58]) {
    const arch = (r: number, rise: number): [number, number][] => Array.from({ length: 13 }, (_, k) => { const t = Math.PI * k / 12; return [u - r * Math.cos(t), 27.65 + rise * Math.sin(t)]; });
    kit.material = 'white';
    const outer = arch(.82, .74);
    g.block(u - .82, u + .82, ground - .1, 27.65, .02, .1);
    for (let k = 1; k < outer.length - 1; k++) kit.tri(g.at(...outer[0], .1), g.at(...outer[k], .1), g.at(...outer[k + 1], .1), g.out);
    for (let k = 0; k < outer.length - 1; k++) kit.quad(g.at(...outer[k], .1), g.at(...outer[k + 1], .1), g.at(...outer[k + 1], .02), g.at(...outer[k], .02));
    kit.material = 'glass'; g.panel(u - .6, u + .6, ground + .3, 27.62, .106);
    const inner = arch(.6, .5);
    for (let k = 1; k < inner.length - 1; k++) kit.tri(g.at(inner[0][0], 27.62, .106), g.at(...inner[k], .106), g.at(...inner[k + 1], .106), g.out);
    kit.material = 'white'; g.block(u - .1, u + .1, 28.12, 28.45, .1, .15);
  }
  // a dark board with a cut edge runs under the deep eaves of the gable
  const deep = .55, m = detail ? 8 : 40;
  for (let k = 0; k < m; k++) {
    const u = (k / m - .5) * (l + .8), v = ((k + 1) / m - .5) * (l + .8), y0 = roof(u) + .06, y1 = roof(v) + .06;
    kit.material = 'tile'; kit.quad(g.at(u, y0 + .05, -.1), g.at(v, y1 + .05, -.1), g.at(v, y1 + .05, deep), g.at(u, y0 + .05, deep), UP);
    kit.material = 'white'; kit.quad(g.at(u, y0 - .02, 0), g.at(v, y1 - .02, 0), g.at(v, y1 - .02, deep), g.at(u, y0 - .02, deep), DOWN);
    kit.material = 'timberDark'; kit.quad(g.at(u, y0 - .16, deep), g.at(v, y1 - .16, deep), g.at(v, y1 + .05, deep), g.at(u, y0 + .05, deep), g.out);
    if (!detail) kit.tri(g.at(u, y0 - .16, deep), g.at((u + v) / 2, (y0 + y1) / 2 - .34, deep), g.at(v, y1 - .16, deep), g.out);
  }
  kit.material = saved;
}

/** 6841 (house-1407843994): boarded eaves on timber posts over the top balcony, with a cut edge as at the corner above. */
export function openEaves(kit: MeshKit, h: House, detail: Detail) {
  borgesGallery(kit, h, detail);
  if (h.seed !== 1407843994 || !onFloor(h,25.7) || h.front || h.streetWalls || h.lidar?.eaves !== 41.75 || detail === 2) return;
  const saved = kit.material, [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), out = 1.05, y = h.lidar.eaves - .12, half = l / 2 - .05;
  let f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / l, -(b[0] - a[0]) / l);
  if (f.out.x < 0) f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -f.out.x, -f.out.z);
  const low = y - .3;
  kit.material = 'tile'; kit.quad(f.at(-half, y + .1, 0), f.at(half, y + .1, 0), f.at(half, low + .1, out), f.at(-half, low + .1, out), UP);
  kit.material = 'white'; kit.quad(f.at(-half, y, 0), f.at(half, y, 0), f.at(half, low, out), f.at(-half, low, out), DOWN);
  kit.material = 'oxblood'; f.block(-half, half, low - .06, low + .1, out - .04, out);
  if (!detail) {
    const m = 24;
    for (let k = 0; k < m; k++) { const u = -half + 2 * half * k / m, v = u + 2 * half / m; kit.tri(f.at(u, low - .06, out), f.at((u + v) / 2, low - .22, out), f.at(v, low - .06, out), f.out); }
    for (const u of [-half + .12, half - .12]) f.block(u - .05, u + .05, y - 2.75, low, .62, .72);
  }
  kit.material = saved;
}
