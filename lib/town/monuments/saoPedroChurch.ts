import type { Builder } from '../build.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, finial, footOf, ledge, pilaster, steps, v3, type Box, type Detail, type Facade, type Ground, type MeshKit } from './modernParts.ts';
import { latin } from './medievalKit.ts';
import { pyramid, tiled } from './medievalParts.ts';

// The church of São Pedro as it stood from the rebuilding of about 1780 until 1943-44. The front is measured off the stereo pair of 1905 (portugal-841, 840)
// and the view of 1925-43 (gaps1-354); the flank, the left tower, the crossing and its lantern off the view of 1885-1900 (gaps1-661), the forecourt off Rosmaninho 2006, p. 126. The width is the plan's
// (portugal-591), the heights follow from it, good to about .7 m. x along the front from the middle of its door, z outward, heights over the sill.
// Dossier: sites/coimbra-timeline/dossiers/sao-pedro-church/README.md

const HALF = 7, INNER = 2.94, OUTER = 3.83, STRING = 5.8, CORNICE = 11.3, DEEP = 3.9, WALL = 'white', TRIM = 'stone';
const TOWER = 13.3, RIGHT = [10.4, 9.7] as const, EAVES = 8.3, RIDGE = 12.2, NAVE = -19, CROSS = -26.5, END = -31;
const OVALS = [-6, -9.7, -13.4, -17.1] as const;
/** The gable's right half from the cornice up: the foot of the volute, its curl, the shoulder, the peak. */
const GABLE: readonly (readonly [number, number])[] = [[4.05, CORNICE], [3.72, 11.55], [3.3, 11.8], [3.02, 12.2], [2.85, 12.62], [2.4, 12.8], [2.4, 12.95], [0, 14.1]];

type Opening = { u: number; half: number; y0: number; spring: number; rise: number };
const DOOR: Opening = { u: 0, half: .95, y0: 0, spring: 3.35, rise: .95 }, HIGH: Opening = { u: 0, half: .85, y0: 6.1, spring: 10, rise: .4 };
const LOW = [-4.75, 4.75].map((u): Opening => ({ u, half: .6, y0: 1.8, spring: 3.75, rise: .6 })), SMALL = [-5, 5].map((u): Opening => ({ u, half: .24, y0: 6.95, spring: 8, rise: 0 }));

function light(f: Facade, o: Opening, detail: Detail, bars: readonly [number, number] | null, matter = 'glass') {
  const { kit } = f, n = detail ? 3 : 8, top = o.spring + o.rise;
  if (detail < 2) { kit.material = TRIM; f.surround(o, .2, .1, n); }
  kit.material = matter; f.fill(o, detail ? .06 : -.28, n);
  if (detail || !bars) return;
  kit.material = 'white';
  for (let i = 1; i < bars[0]; i++) { const u = o.half * (2 * i / bars[0] - 1), y = o.spring + o.rise * Math.sqrt(Math.max(0, 1 - (u / o.half) ** 2)); f.panel(o.u + u - .025, o.u + u + .025, o.y0, Math.min(top, y), -.25); }
  for (let i = 1; i < bars[1]; i++) { const y = o.y0 + (o.spring - o.y0) * i / (bars[1] - 1); f.panel(o.u - o.half, o.u + o.half, y - .025, y + .025, -.25); }
}

/** A stone band along a broken line, standing out before the wall and carried over it. */
function band(f: Facade, line: readonly (readonly [number, number])[], thick: number, d0: number, d1: number) {
  const { kit, at, out } = f, o = at(0, 0, 0);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (ny < 0 || (Math.abs(ny) < .01 && nx * (a[0] + b[0]) < 0)) { nx = -nx; ny = -ny; }
    const p = (q: readonly [number, number], t: number, d: number) => at(q[0] + nx * t, q[1] + ny * t, d), up = at(nx, ny, 0).sub(o);
    kit.quad(p(a, 0, d1), p(b, 0, d1), p(b, thick, d1), p(a, thick, d1), out);
    kit.quad(p(a, thick, d0), p(b, thick, d0), p(b, thick, d1), p(a, thick, d1), up);
    kit.quad(p(a, 0, d0), p(b, 0, d0), p(b, 0, d1), p(a, 0, d1), up.clone().negate());
    kit.quad(p(a, 0, d0), p(b, 0, d0), p(b, thick, d0), p(a, thick, d0), out.clone().negate());
  }
}
const both = (half: readonly (readonly [number, number])[]) => [...half.map(([u, y]) => [-u, y] as const), ...[...half].reverse().slice(1)];

function gable(kit: MeshKit, f: Facade, detail: Detail) {
  const line = detail === 2 ? [GABLE[0], GABLE[5], GABLE[7]] : GABLE;
  kit.material = WALL;
  for (const [d, n] of [[0, f.out], [-.7, f.out.clone().negate()]] as const) for (let i = 0; i + 1 < line.length; i++) {
    const [a, y0] = line[i], [b, y1] = line[i + 1]; kit.quad(f.at(-a, y0, d), f.at(a, y0, d), f.at(b, y1, d), f.at(-b, y1, d), n);
  }
  kit.material = TRIM; band(f, both(line), .22, -.75, .32);
  if (detail === 2) return;
  for (const s of [-1, 1]) {
    // the pilaster's own piece of cornice, and the curl of the volute
    f.block(s < 0 ? -OUTER - .3 : INNER - .3, s < 0 ? -INNER + .3 : OUTER + .3, CORNICE - .3, CORNICE, 0, .5);
    const n = detail ? 5 : 9, r = .33, c = [s * 2.95, 12.6] as const, ring = Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i * 2 * Math.PI / n), c[1] + r * Math.sin(i * 2 * Math.PI / n)] as const);
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]];
      kit.tri(f.at(...c, .44), f.at(...a, .44), f.at(...b, .44), f.out);
      kit.quad(f.at(...a, -.4), f.at(...b, -.4), f.at(...b, .44), f.at(...a, .44), f.at(m[0], m[1], 0).sub(f.at(0, 0, 0)));
    }
  }
  f.block(-.38, .38, 14.2, 14.55, -.5, .28); latin(kit, 0, -.1, 14.55, 2, detail);
  if (detail) return;
  // the papal arms: a shield, the tiara over it, a scroll at each side
  const shield = [[0, 12.12], [.3, 12.3], [.36, 12.72], [.3, 12.85]] as const;
  for (let i = 0; i + 1 < shield.length; i++) { const [a, p] = shield[i], [b, q] = shield[i + 1]; kit.quad(f.at(-a, p, .16), f.at(a, p, .16), f.at(b, q, .16), f.at(-b, q, .16), f.out); for (const s of [-1, 1]) kit.quad(f.at(s * a, p, 0), f.at(s * a, p, .16), f.at(s * b, q, .16), f.at(s * b, q, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0))); }
  turned(kit, 0, .1, [[.2, 12.85], [.23, 13.05], [.15, 13.25], [0, 13.38]], 6);
  for (const s of [-1, 1]) band(f, [[s * .36, 12.75], [s * .58, 12.6], [s * .55, 12.3], [s * .4, 12.2]], .08, 0, .12);
}

function portalOf(kit: MeshKit, f: Facade, detail: Detail) {
  kit.material = TRIM;
  f.block(-2.05, 2.05, 4.85, STRING, 0, detail ? .5 : .55); f.block(-2.35, 2.35, STRING, 6.05, 0, 1.05);
  if (detail === 2) return;
  for (const s of [-1, 1]) {
    f.block(s * 1.62 - .4, s * 1.62 + .4, 0, .75, 0, .85);
    turned(kit, s * 1.62, .48, [[.32, .75], [.27, .95], [.25, 4.5], [.35, 4.7], [.35, 4.85]], detail ? 5 : 10);
    f.block(s * 1.66 - .32, s * 1.66 + .32, 6.05, 7.2, .35, .98); f.block(s * 1.66 - .39, s * 1.66 + .39, 7.2, 7.34, .28, 1.04);
    finial(kit, s * 1.66, .66, 7.34, 1.2, detail, true);
  }
  f.block(-1.34, 1.34, 6.05, 6.5, .78, .96);
  // over the window a gable of three stones, open below, with a tall keystone
  band(f, [[-1.55, 11.12], [0, 12]], .17, 0, .42); band(f, [[0, 12], [1.55, 11.12]], .17, 0, .42);
  for (const s of [-1, 1]) f.block(s < 0 ? -1.55 : .62, s < 0 ? -.62 : 1.55, 10.98, 11.12, 0, .36);
  f.block(-.17, .17, 10.45, 11.6, 0, .28);
  if (!detail) for (let i = -5; i <= 5; i++) f.block(i * .42 - .08, i * .42 + .08, 5.68, STRING, .55, .95);
}

function flank(kit: MeshKit, s: 1 | -1, foot: number, detail: Detail) {
  const mid = (NAVE - DEEP) / 2, half = (-DEEP - NAVE) / 2, f = facade(kit, s * HALF, mid, s, 0), u = (z: number) => f.at(1, 0, 0).z > f.at(0, 0, 0).z ? z - mid : mid - z;
  kit.material = WALL; f.panel(-half, half, foot, EAVES, 0);
  if (detail === 2) return;
  // eight-sided lights in stone frames
  const ring = (z: number, a: number, b: number, d: number) => Array.from({ length: 8 }, (_, i) => { const t = (i + .5) * Math.PI / 4; return f.at(u(z) + a * Math.cos(t), 5.2 + b * Math.sin(t), d); });
  for (const z of OVALS) {
    const inner = ring(z, .5, .66, .1), outer = ring(z, .7, .86, .1), wall = ring(z, .7, .86, 0), glass = ring(z, .5, .66, .03), mid = f.at(u(z), 5.2, .03);
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8; kit.material = 'glass'; kit.tri(mid, glass[i], glass[k], f.out);
      kit.material = TRIM; kit.quad(inner[i], inner[k], outer[k], outer[i], f.out);
      if (!detail) { const out = outer[i].clone().add(outer[k]).multiplyScalar(.5).sub(f.at(u(z), 5.2, .1)); kit.quad(wall[i], wall[k], outer[k], outer[i], out); kit.quad(glass[i], glass[k], inner[k], inner[i], out.negate()); }
    }
  }
  if (s < 0) { const o = { u: u(OVALS[3]), half: .55, y0: 0, spring: 2.6, rise: 0 }; kit.material = 'door'; f.panel(o.u - .55, o.u + .55, 0, 2.6, .05); kit.material = TRIM; f.surround(o, .2, .12, 1); f.block(o.u - .85, o.u + .85, 2.8, 2.98, 0, .4); }
  kit.material = TRIM; ledge(f, -half, half, EAVES - .25, EAVES, .25, detail);
}

function box(kit: MeshKit, [x0, z0, x1, z1]: Box, y0: number, y1: number, sides: string) {
  const X = (x0 + x1) / 2, Z = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2;
  for (const [n, x, z, a, b, h] of [['l', x0, Z, -1, 0, d], ['r', x1, Z, 1, 0, d], ['f', X, z1, 0, 1, w], ['b', X, z0, 0, -1, w]] as const) if (sides.includes(n)) facade(kit, x, z, a, b).panel(-h, h, y0, y1, 0);
}

/** The small forecourt on its high wall over the street: a low parapet round it, and steps set aslant at the corner of the lane. */
function forecourt(kit: MeshKit, ground: Ground, foot: number, detail: Detail) {
  const edge = [[-HALF, 0], [-HALF, 2.4], [-3.3, 5], [HALF + .4, 5], [HALF + .4, 0]] as const, y = -.12, low = Math.min(foot, ...edge.map(([x, z]) => ground(x, z) - 1), ground(HALF + .4, 5) - 1);
  kit.material = 'paving';
  for (let i = 0; i < 3; i++) kit.tri(v3(edge[0][0], y, edge[0][1]), v3(edge[i + 1][0], y, edge[i + 1][1]), v3(edge[i + 2][0], y, edge[i + 2][1]), v3(0, 1, 0));
  for (let i = 0; i < 4; i++) {
    const [a, b] = [edge[i], edge[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz);
    kit.material = WALL; f.panel(-l / 2, l / 2, low, y, 0);
    if (i === 1) { kit.material = TRIM; steps(f, 0, 1.55, y, ground, detail, { landing: .05, spread: false }); continue; }
    if (detail === 2) continue;
    const inside = (u0: number, u1: number, y0: number, y1: number, d: number) => kit.quad(f.at(u0, y0, d), f.at(u1, y0, d), f.at(u1, y1, d), f.at(u0, y1, d), f.out.clone().negate());
    kit.material = WALL; f.block(-l / 2, l / 2, y - .1, .45, -.28, 0); inside(-l / 2, l / 2, y - .1, .45, -.28);
    kit.material = TRIM; f.block(-l / 2 - .03, l / 2 + .03, .45, .56, -.32, .05); inside(-l / 2 - .03, l / 2 + .03, .45, .56, -.32);
  }
}

export const saoPedroChurch: Builder = (kit, _it, ground, detail) => {
  const foot = Math.min(footOf(ground, [-HALF, END, HALF, 0]), -.3), f = facade(kit, 0, 0, 0, 1), n = detail ? 3 : 8;
  // the front: the string course parts two rows of openings; the left bay goes on as a tower, the right one stops under a slope
  kit.material = WALL; f.panel(-HALF, HALF, foot, 0, 0);
  if (detail) { f.panel(-HALF, HALF, 0, STRING, 0); f.panel(-HALF, HALF, STRING, RIGHT[1], 0); }
  else { f.wall(-HALF, HALF, 0, STRING, [LOW[0], DOOR, LOW[1]], n, { depth: .3 }); for (const [a, b, y, o] of [[-HALF, -OUTER, RIGHT[1], SMALL[0]], [-OUTER, OUTER, 10.45, HIGH], [OUTER, HALF, RIGHT[1], SMALL[1]]] as const) f.wall(a, b, STRING, y, [o], n, { depth: .3 }); }
  f.panel(-HALF, -OUTER, RIGHT[1], TOWER, 0); f.panel(-OUTER, -INNER, CORNICE, TOWER, 0); f.panel(-OUTER, OUTER, detail ? RIGHT[1] : 10.45, CORNICE, 0);
  // the middle of the front is .7 m thick where it rises over the roofs behind it
  box(kit, [-OUTER, -.7, OUTER, 0], RIGHT[1], CORNICE, 'lrb');
  kit.quad(v3(-4.05, CORNICE, -.7), v3(4.05, CORNICE, -.7), v3(4.05, CORNICE, 0), v3(-4.05, CORNICE, 0), v3(0, -1, 0));
  gable(kit, f, detail); portalOf(kit, f, detail);
  if (!detail) { kit.material = TRIM; f.block(-1.15, 1.15, -.3, .01, -.4, .3); }
  if (detail < 2) {
    light(f, DOOR, detail, null, 'door'); light(f, HIGH, detail, [4, 7]);
    for (const o of LOW) light(f, o, detail, [4, 5]); for (const o of SMALL) light(f, o, detail, null, 'dark');
    kit.material = TRIM;
    for (const s of [-1, 1]) {
      const m = s * (INNER + OUTER) / 2, w = (OUTER - INNER) / 2; f.block(m - w - .1, m + w + .1, foot, .8, 0, .42); pilaster(f, m, w, .8, 10.3, .22, detail); f.block(m - w, m + w, 10.3, CORNICE - .3, 0, .26);
      const c = s * (HALF - .45); f.block(c - .45, c + .45, foot, s < 0 ? TOWER - .3 : RIGHT[1] - .1, 0, .1); f.block(c - .5, c + .5, foot, .7, 0, .2);
      ledge(f, s < 0 ? -HALF : OUTER, s < 0 ? -OUTER : HALF, STRING - .12, STRING + .06, .12, detail);
    }
    f.block(-HALF, -OUTER, TOWER - .22, TOWER, 0, .22);
  }
  forecourt(kit, ground, foot, detail);
  // the two bases of towers
  const left: Box = [-HALF, -DEEP, -INNER, 0], right: Box = [INNER, -DEEP, HALF, 0];
  kit.material = WALL; box(kit, left, foot, TOWER, 'l'); box(kit, left, EAVES, TOWER, 'rb'); box(kit, right, foot, RIGHT[1], 'r'); box(kit, right, EAVES, RIGHT[1], 'b');
  for (const [z, d] of [[-.02, 1], [-DEEP, -1]] as const) kit.tri(v3(HALF, RIGHT[1], z), v3(INNER, RIGHT[1], z), v3(INNER, RIGHT[0], z), v3(0, 0, d));
  if (detail < 2) { const g = facade(kit, -HALF, -DEEP / 2, -1, 0); for (const [y0, y1] of [[2, 3], [6.95, 8]]) light(g, { u: 0, half: .24, y0, spring: y1, rise: 0 }, 1, null, 'dark'); kit.material = TRIM; g.block(-DEEP / 2, DEEP / 2, TOWER - .22, TOWER, 0, .22); }
  kit.material = 'tile'; pyramid(kit, left, TOWER, TOWER + 1.35, .4, detail, 'tile');
  kit.quad(v3(INNER, RIGHT[0] + .1, .15), v3(HALF + .3, RIGHT[1] + .05, .15), v3(HALF + .3, RIGHT[1] + .05, -DEEP - .2), v3(INNER, RIGHT[0] + .1, -DEEP - .2), v3(0, 1, 0));
  // the nave and its aisles under one roof
  for (const s of [-1, 1] as const) flank(kit, s, foot, detail);
  tiled(kit, [-HALF, NAVE, HALF, -DEEP], EAVES, RIDGE, 'z', detail, { ends: ['open', 'open'], wall: WALL });
  tiled(kit, [-INNER, -DEEP - .3, INNER, -.7], RIDGE - (RIDGE - EAVES) * INNER / HALF, RIDGE, 'z', detail, { ends: ['open', 'open'], wall: WALL, over: .02 });
  // the crossing: a higher block, a low drum of eight sides, a lantern
  const X = 0, Z = (NAVE + CROSS) / 2;
  kit.material = WALL; box(kit, [-HALF, CROSS, HALF, NAVE], foot, 11, 'lr'); box(kit, [-HALF, CROSS, HALF, NAVE], foot + 4, 11, 'fb');
  tiled(kit, [-HALF, CROSS, HALF, NAVE], 11, 12.9, 'x', detail, { wall: WALL, ends: ['hip', 'hip'] });
  kit.material = WALL; turned(kit, X, Z, [[4.2, 11.2], [4.2, 13.4]], 8, Math.PI / 8);
  kit.material = 'tile'; turned(kit, X, Z, [[4.75, 13.35], [.95, 15.2]], 8, Math.PI / 8);
  if (!detail) { kit.material = TRIM; turned(kit, X, Z, [[4.25, 13.15], [4.55, 13.35]], 8, Math.PI / 8); }
  kit.material = WALL; turned(kit, X, Z, [[.95, 15], [.95, 17.3]], 8, Math.PI / 8);
  kit.material = TRIM; turned(kit, X, Z, [[1.2, 17.3], [1.2, 17.45], [.9, 17.95], [.35, 18.35], [0, 18.4]], 8, Math.PI / 8);
  if (detail < 2) { kit.material = 'glass'; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, g = facade(kit, X + Math.sin(a) * .88, Z + Math.cos(a) * .88, Math.sin(a), Math.cos(a)); g.panel(-.2, .2, 15.7, 16.9, .03); } kit.material = TRIM; finial(kit, X, Z, 18.3, 1.9, detail); }
  // the old straight-ended chancel between two shorter chapels
  kit.material = WALL; box(kit, [-3.6, END, 3.6, CROSS], foot, 8, 'lrb'); tiled(kit, [-3.6, END, 3.6, CROSS], 8, 9.8, 'z', detail, { wall: WALL, ends: ['hip', 'open'] });
  for (const s of [-1, 1]) {
    const b: Box = s < 0 ? [-HALF, CROSS - 2.6, -3.6, CROSS] : [3.6, CROSS - 2.6, HALF, CROSS]; kit.material = WALL; box(kit, b, foot, 5.6, s < 0 ? 'lb' : 'rb');
    const w = s * HALF, e = s * (HALF + .3), back = CROSS - 2.6; kit.tri(v3(w, 5.6, back), v3(w, 5.6, CROSS), v3(w, 6.7, CROSS), v3(s, 0, 0));
    kit.material = 'tile'; kit.quad(v3(s * 3.6, 5.5, back - .3), v3(e, 5.5, back - .3), v3(e, 6.65, CROSS), v3(s * 3.6, 6.65, CROSS), v3(0, -1, .4));
    kit.material = 'tile'; kit.quad(v3(b[0] - (s < 0 ? .3 : 0), 5.55, b[1] - .3), v3(b[2] + (s > 0 ? .3 : 0), 5.55, b[1] - .3), v3(b[2] + (s > 0 ? .3 : 0), 6.7, CROSS), v3(b[0] - (s < 0 ? .3 : 0), 6.7, CROSS), v3(0, 1, -.4));
  }
};
