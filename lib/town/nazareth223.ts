import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { wallOf } from './castro479.ts';
import { band, curve, type Line } from './evenBand.ts';

// The ground floor of the old pharmacy, Rua Ferreira Borges 135–139, plot 4689 (ticket 223): one frame of pale stone over three low arches, its hood running on from arch to arch,
// plain keystones over the shop windows and a carved one over the door. Measured on a square view of 14.09.2014 (Commons, Daniel Villafruela), 207 px to the metre by the width of the plot;
// the depth of the carving is from an oblique view of after 2020. Lettering and painted glass are left out. See dossiers/today/ferreira-borges/README.md.
export const NAZARETH = 195685408;
type Wall = ReturnType<typeof wallOf>;
const STONE = 'marble', BOARD = 'timberDark', WOOD = 'doorRed', GILT = 'gold';
/** The pavement under the ground floor, m: the heights below are over the pavement. */
const FOOT = -.12;
const SPRING = 2.99, RISE = .12, OPEN = [[.42, 1.594], [1.97, 3.116], [3.464, 4.58]] as const, EDGE = [.145, 1.782, 3.29, 4.797] as const, CROWN = [3.4, 3.4, 3.4] as const;
const AXIS = [1.007, 2.543, 4.022] as const;
/** The top of the stone: three low waves that meet over the piers. */
const hood = (u: number) => { const i = u < EDGE[1] ? 0 : u < EDGE[2] ? 1 : 2, d = (u - AXIS[i]) / (i === 1 ? .757 : .79); return CROWN[i] - .135 * d * d; };
const head = (i: number, u: number) => { const [a, b] = OPEN[i], d = (2 * u - a - b) / (b - a); return SPRING + RISE * (1 - d * d); };

// ---- the carved keystone ----------------------------------------------------------------------------------------------
// Drawn in the pixels of the enlarged photograph, 2070 to the metre: x from the axis, y down from the top of the stone. Heights of the relief are in the same unit.
const PX = 1 / 2070, TALL = 750;
const lerp = (t: readonly (readonly [number, number])[], y: number) => { let i = 0; while (i < t.length - 2 && y > t[i + 1][0]) i++; const [a, p] = t[i], [b, q] = t[i + 1]; return p + (q - p) * Math.min(1, Math.max(0, (y - a) / (b - a))); };
const mound = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => { const r = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; return r < 1 ? Math.sqrt(1 - r) : 0; };
const OUTER: [number, number][] = [[0, 355], [40, 375], [110, 325], [220, 290], [345, 258], [352, 232], [630, 192], [640, 200], [TALL, 186]];
const INNER: [number, number][] = [[0, 150], [130, 132], [250, 112], [345, 82]];
const BODY: [number, number][] = [[0, 215], [40, 255], [120, 285], [250, 275], [345, 245], [420, 215], [600, 150], [640, 165], [TALL, 160]];
/** Hanging blossoms, each a shallow cup whose lower lip stands out over the next: [x, y, radius, lift]. */
const BLOSSOM = [[-88, 210, 46, 2], [88, 210, 46, 2], [-82, 118, 50, 6], [82, 118, 50, 6], [-102, 36, 52, 10], [102, 36, 52, 10], [3, 272, 62, 14], [0, 166, 70, 22], [0, 58, 72, 30]] as const;
/** The leaf on either side of its stem: three broad soft lobes lying one over the next, [x, y, half length, half width], each pointing up and out. */
const LOBE = [[112, 452, 74, 34], [116, 534, 76, 34], [104, 608, 62, 28]] as const;
const relief = (x: number, y: number) => {
  const a = Math.abs(x), out = lerp(OUTER, y), body = lerp(BODY, y);
  if (y < 348) { // two draped bands, each of two soft ribs, and the blossoms hanging between them
    const q = lerp(INNER, y), t = (a - q) / (out - q);
    if (t > 0) return body + 24 + 52 * Math.sin(Math.PI * Math.min(1, t)) ** .5 - 30 * Math.exp(-(((t - .45) / .11) ** 2)) - (t > .88 ? (t - .88) * 600 : 0);
    return body - 40;
  }
  // the leaf: a stem that widens upwards and curls over, two lobes on each side, hollows between them
  let z = body - (a > out - 20 ? 0 : 34);
  const stem = 58 + Math.max(0, 470 - y) * .12;
  if (y < 640) z = Math.max(z, body - 22 + 62 * Math.sqrt(Math.max(0, 1 - (a / stem) ** 2)));
  let lobe = 0; for (const [cx, cy, rx, ry] of LOBE) { const p = (a - cx) * .6 - (y - cy) * .8, q = (a - cx) * .8 + (y - cy) * .6; lobe = Math.max(lobe, mound(p, q, 0, 0, rx, ry) ** 1.3 - .16 * Math.exp(-((q / 6) ** 2)) * mound(p, q, 0, 0, rx * .9, ry)); }
  z = Math.max(z, body - 26 + 52 * lobe);
  const tip = mound(x, y, 0, 366, 114, 58); if (tip) z = Math.max(z, body + 40 + 112 * tip - 46 * Math.exp(-(((a - 46) / 10) ** 2)));
  if (y > 632) z = body - 10 + 66 * Math.sqrt(Math.max(0, 1 - ((y - 692) / 64) ** 2)) + 40 * mound(a, y, 94, 660, 52, 46); // the roll at the foot and its two knobs
  return z;
};
/** The whole stone as one skin: its face by the relief, its sides back to the wall. */
const carved = (kit: MeshKit, f: Wall, u: number, top: number, detail: number) => {
  const nx = [44, 8][detail], ny = [54, 9][detail], pts: Vector3[] = [], index: number[] = [], out = new Vector3(f.n[0], 0, f.n[1]);
  const put = (x: number, y: number, z: number) => { const [a, b] = f.point(u + x * PX, z * PX); pts.push(new Vector3(a, top - y * PX, b)); };
  // (rows lie closer where the bands end over the leaf)
  for (let j = 0; j <= ny; j++) { const y = TALL * j / ny, w = lerp(OUTER, y); for (let i = -1; i <= nx + 1; i++) { const t = Math.min(nx, Math.max(0, i)) / nx * 2 - 1; put(w * t, y, i < 0 || i > nx ? 0 : Math.max(20, relief(w * t, y) - (Math.abs(t) > .999 ? 18 : 0))); } }
  const row = nx + 3, face = (a: number, b: number, c: number) => { const n = pts[b].clone().sub(pts[a]).cross(pts[c].clone().sub(pts[a])); index.push(...(n.dot(out) < 0 ? [a, c, b] : [a, b, c])); };
  for (let j = 0; j < ny; j++) for (let i = 1; i < row - 2; i++) { const a = j * row + i; if (i - 1 < nx / 2) { face(a, a + 1, a + row + 1); face(a, a + row + 1, a + row); } else { face(a, a + 1, a + row); face(a + 1, a + row + 1, a + row); } } // the seams run with the lobes, mirrored about the stem
  kit.smoothSurface(pts, new Uint16Array(index));
  // its sides, head and foot, flat, back into the wall
  const along = new Vector3(f.point(1)[0] - f.point(0)[0], 0, f.point(1)[1] - f.point(0)[1]), at = (j: number, i: number) => pts[j * row + i];
  for (let j = 0; j < ny; j++) { kit.quad(at(j, 0), at(j, 1), at(j + 1, 1), at(j + 1, 0), along.clone().negate()); kit.quad(at(j, row - 1), at(j, row - 2), at(j + 1, row - 2), at(j + 1, row - 1), along); }
  for (const [j, way] of [[0, 1], [ny, -1]] as const) for (let i = 1; i < row - 2; i++) { const back = (k: number) => { const t = (k - 1) / nx * 2 - 1, y = TALL * j / ny, [a, b] = f.point(u + lerp(OUTER, y) * t * PX, 0); return new Vector3(a, top - y * PX, b); }; kit.quad(at(j, i), at(j, i + 1), back(i + 1), back(i), new Vector3(0, way, 0)); }
};
/** The blossoms: round cups with a thick lip and a bud, each leaning out at its foot over the one below. */
const blossoms = (kit: MeshKit, f: Wall, u: number, top: number) => {
  const n = 20, put = (x: number, y: number, z: number) => { const [a, b] = f.point(u + x * PX, z * PX); return new Vector3(a, top - y * PX, b); }, out = new Vector3(f.n[0], 0, f.n[1]);
  for (const [cx, cy, r, lift] of BLOSSOM) {
    const base = lerp(BODY, cy) - 46 + lift * 1.5, LEAN = .42, big = Math.abs(cx) < 10;
    const ring = (k: number, z: number) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, e = k > .5 ? k * (.8 + .22 * Math.sqrt(Math.abs(Math.cos(2.5 * (t + Math.PI / 2))))) : k, y = Math.sin(t) * r * e; return put(cx + Math.cos(t) * r * e, cy + y, base + z * r + y * LEAN); });
    const rows = [ring(.94, .05), ring(1, .48), ring(.93, .66), ring(.74, .72), ring(.36, .58), ring(.25, big ? .78 : .57), ring(.02, big ? .86 : .56)];
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, t = (i + .5) / n * 2 * Math.PI, side = f.point(Math.cos(t), 0), o = f.point(0, 0); const w = [1, .9, .25, -.3, big ? .9 : 0, big ? .3 : 0][j];
      kit.quad(rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i], new Vector3((side[0] - o[0]) * w, -Math.sin(t) * w, (side[1] - o[1]) * w).add(out.clone().multiplyScalar(j ? .8 : .1))); }
  }
};
/** A plain keystone: a tapering block with a raised border under a moulded cap. */
const plainKey = (kit: MeshKit, f: Wall, u: number, top: number, detail: number) => {
  const t = (half0: number, half1: number, y0: number, y1: number, d0: number, d1: number) => band(kit, f, [[u - half0, y0], [u + half0, y0]], [[u - half1, y1], [u + half1, y1]], d0, d1);
  t(.155, .168, top - .035, top, 0, .17); if (detail > 1) { t(.09, .125, top - .305, top - .035, 0, .1); return; }
  t(.135, .155, top - .06, top - .035, 0, .145); t(.125, .135, top - .085, top - .06, 0, .12); t(.09, .12, top - .305, top - .085, 0, .085);
  if (!detail) { const w = (v: number) => .09 + .03 * (v - top + .305) / .22; for (const s of [-1, 1]) band(kit, f, [[u + s * w(top - .305), top - .305], [u + s * (w(top - .305) - .022), top - .305]], [[u + s * w(top - .085), top - .085], [u + s * (w(top - .085) - .022), top - .085]], 0, .1); t(.07, .072, top - .305, top - .28, 0, .1); t(.095, .097, top - .108, top - .085, 0, .1); }
};
/** Dark frames close behind the stone: two shop windows over panelled feet, a door of two leaves, a light in each arch. */
const joinery = (kit: MeshKit, f: Wall, y: (v: number) => number, detail: number) => {
  const n = [12, 6, 4][detail], on = (l: Line): Line => l.map(([u, v]) => [u, y(v)] as const), BACK = -.1, FACE = -.03;
  const bar = (a: number, b: number, v0: number, v1: number, at = FACE) => f.slab(a, b, y(v0), y(v1), BACK, at);
  for (const [i, [a, b]] of OPEN.entries()) {
    const door = i === 1, rail = 2.72, foot = door ? .09 : .93, m = (a + b) / 2;
    kit.material = 'glass'; band(kit, f, on(curve(a, b, n, () => rail)), on(curve(a, b, n, u => head(i, u))), BACK - .02, -.07); if (!door) f.slab(a, b, y(foot), y(rail), BACK - .02, -.07);
    kit.material = WOOD; bar(a, a + .05, .09, SPRING + .03); bar(b - .05, b, .09, SPRING + .03); bar(a, b, rail - .035, rail + .04, -.005); if (detail < 2) bar(a, b, rail + .04, rail + .06, .01);
    band(kit, f, on(curve(a, b, n, u => head(i, u) - .055)), on(curve(a, b, n, u => head(i, u) + .002)), BACK, FACE);
    if (!door) { bar(a, b, .09, foot, -.05); bar(a, b, foot - .03, foot + .03, .005); bar(a, b, .09, .17, -.015); }
    else { bar(a, b, .09, rail, -.075); bar(m - .012, m + .012, .09, rail, -.045); }
    if (detail) continue;
    // raised panels: a border, and a field standing out in its middle
    const raise = (p: number, q: number, v0: number, v1: number, at: number) => { kit.material = 'timberDark'; f.slab(p - .014, q + .014, y(v0 - .014), y(v1 + .014), at, at + .004); kit.material = WOOD; for (const [k, d] of [[0, .012], [.03, .026], [.075, .018]] as const) f.slab(p + k, q - k, y(v0 + k), y(v1 - k), at, at + d); };
    if (!door) for (const s of [-1, 1]) { const c = m + s * .255; raise(c - .17, c + .17, .25, .82, -.05); f.slab(c - .028, c + .028, y(.4), y(.67), -.04, -.012); }
    else { for (const s of [-1, 1]) for (const [v0, v1] of [[.25, 1.1], [1.2, 1.52], [1.62, 2.58]] as const) { const c = m + s * .262; raise(c - .175, c + .175, v0, v1, -.075); } kit.material = 'gold'; const [x, z] = f.point(m + .05, -.03); kit.box(x, z, y(1.13), y(1.17), .022, .022); }
  }
};
const frontage = (kit: MeshKit, f: Wall, floor: number, detail: number) => {
  const y = (v: number) => floor + FOOT + v, n = [14, 8, 4][detail], on = (l: Line): Line => l.map(([u, v]) => [u, y(v)] as const);
  kit.material = STONE;
  for (const [i, [a, b]] of OPEN.entries()) band(kit, f, on(curve(a, b, n, u => head(i, u))), on(curve(a, b, n, hood)), -.02, .045);
  const piers = [[EDGE[0], OPEN[0][0]], [OPEN[0][1], OPEN[1][0]], [OPEN[1][1], OPEN[2][0]], [OPEN[2][1], EDGE[3]]] as const;
  for (const [i, [a, b]] of piers.entries()) {
    const m = i === 1 ? EDGE[1] : i === 2 ? EDGE[2] : (a + b) / 2, l: Line = [[a, 0], [m, 0], [b, 0]];
    band(kit, f, on(l), on(l.map(([u]) => [u, hood(u)] as const)), -.02, .045); f.slab(a - (i ? 0 : .02), b + (i === 3 ? .02 : 0), y(-.1), y(.72), 0, .065);
  }
  // the hood: three mouldings, one under the other
  for (const [i] of OPEN.entries()) for (const [hi, lo, out] of ([[0, .042, .14], [.042, .078, .1], [.078, .105, .07]] as const).slice(0, detail > 1 ? 1 : 3)) { const a = EDGE[i] - (i ? 0 : .05), b = EDGE[i + 1] + (i === 2 ? .05 : 0), top = curve(a, b, n, u => hood(Math.min(EDGE[i + 1] - 1e-6, Math.max(EDGE[i], u)))); band(kit, f, on(top.map(([u, v]) => [u, v - (detail > 1 ? .1 : lo)] as const)), on(top.map(([u, v]) => [u, v - hi] as const)), 0, out); }
  f.slab(.05, 4.87, y(-.14), y(.09), 0, .17); // one step under all three
  for (const i of [0, 2]) plainKey(kit, f, AXIS[i], y(3.425), detail);
  if (detail < 2) { carved(kit, f, AXIS[1], y(3.454), detail); if (!detail) blossoms(kit, f, AXIS[1], y(3.454)); } else band(kit, f, [[AXIS[1] - .09, y(3.092)], [AXIS[1] + .09, y(3.092)]], [[AXIS[1] - .18, y(3.454)], [AXIS[1] + .18, y(3.454)]], 0, .14);
  joinery(kit, f, y, detail);
  // dark boards on the two inner piers, with a thin gilt line inside the edge; their painted words are not shown
  for (const [a, b] of [[1.62, 1.942], [3.14, 3.438]] as const) {
    kit.material = BOARD; f.slab(a, b, y(.75), y(3.0), .045, .075); if (detail) continue;
    kit.material = GILT; const p = a + .03, q = b - .03; for (const u of [p, q - .008]) f.slab(u, u + .008, y(.79), y(2.96), .07, .079); for (const v of [.79, 2.952]) f.slab(p, q, y(v), y(v + .008), .07, .079);
  }
};

export function nazareth223(h: House, look: Look): Look {
  const ring = h.outline; if (h.seed !== NAZARETH || !ring) return look;
  const { holes, front } = look;
  return { ...look, wall: 'teotonioPale', // pale cream on the photograph, next to the marble
    holes: (s, i, l) => { const was = holes(s, i, l); return s.edge !== 0 || i ? was : was.map((o, k): Hole => OPEN[k] ? { ...o, shopfront: undefined, ...(k === 1 ? { colour: WOOD, blind: true } : { pane: 'plain' as const, colour: WOOD }), u: (OPEN[k][0] + OPEN[k][1]) / 2 - l / 2, half: (OPEN[k][1] - OPEN[k][0]) / 2, y0: 0, y1: SPRING + FOOT, rise: RISE, own: true } : o); },
    front: (f, levels, top, detail, settled) => { front?.(f, levels, top, detail, settled); frontage(f.kit, wallOf(f.kit, ring, 0), levels[0], detail); } };
}
