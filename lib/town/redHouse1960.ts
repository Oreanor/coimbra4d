import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { type MeshKit, v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { wallOf } from './castro479.ts';
import { balusters } from './bandeira540.ts';
import { arc, band, type Line } from './evenBand.ts';
import { w } from './flores483.ts';
import { balcony, fence, stairs } from './redHouse2026.ts';
import type { Wall } from './saragoca510.ts';

// The red house at the foot of the Escadas Monumentais (2230) as the slides arquin-24622 and 24623 of 1951-53 have it: its two walls to the stairs, which meet at a hollow angle. Measured on 24622 by rays
// from the camera, worked out from the corners of the house (287, 120.1; its four corners fall within 2 pixels of 4419), good to some 10 cm along the walls; heights from the eaves at 85.4 m.
// The plain cornice, the tiles in two rows over it, the pilasters with cream heads only, the pipes, the balcony on the side, the spikes and the chimney on the roof are read off the same slide, good to 0.2 m.
// The balcony in the angle, the steps with their landing and the fence are those of redHouse2026.ts (ticket 1317): the slide has the same six posts and the gate between the third and the fourth. Dossier: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md.
// Metres along each wall from its left end, heights over the sea.

export const RED = 48927218;
const LEFT = 6, RIGHT = 7, TRIM = 'slabHoney', WOOD = 'limeHoney', MAIN = 78.05, UPPER = 81.3;
type Opening = readonly [u: number, half: number, y0: number, y1: number, arched?: true];
/** From the lower row to the upper. (Between the openings of a window of three lights the wall wants 0.3 m: they are drawn a few centimetres narrower than they are.) */
export const OPENINGS: Record<6 | 7, readonly [readonly Opening[], readonly Opening[]]> = {
  6: [[[1.6, 0.22, 78.47, 80.66], [2.61, 0.45, 78.47, 81.2, true], [3.68, 0.23, 78.47, 80.66], [6.18, 0.52, MAIN, 80.5]], [[2.64, 0.5, 82.05, 83.94], [6.18, 0.5, UPPER, 83.94]]],
  7: [[[1.64, 0.52, MAIN, 80.5], [4.14, 0.23, 78.6, 80.6], [5.14, 0.44, 78.6, 81.2, true], [6.21, 0.24, 78.6, 80.6]], [[1.64, 0.5, UPPER, 83.94], [5.14, 0.5, 82.05, 83.94]]],
};
const known = (h: House) => h.seed === RED && h.outline?.length === 8 && h.outline[0][0] === 377.8 && h.outline[7][1] === 91.9;

/** The frieze of plaster under the eaves and the two rows of tiles over it, heights over the sea. */
export const EAVES = { frieze: 84.5, mould: 84.86, tiles: 85.02, top: 85.4 } as const;
/** The balcony on the side wall, before its middle window: from, to, out. */
export const SIDE = { from: 2.65, to: 5.55, out: 0.85, top: 82.12 } as const;
/** What stands on the roof: two spikes of fired clay and the broad white chimney behind the right end of the ridge. */
export const ROOF = { spikes: [[378.45, 86.75, 88.7], [381.6, 95.2, 88.3]], chimney: { at: [383.3, 94.4], half: [0.35, 0.55], foot: 86.4, top: 88.5 } } as const;

/** Jambs and head of plaster round an opening, or round a window of three lights as one; an arch goes over the middle one. */
function surround(kit: MeshKit, f: Wall, lights: readonly Opening[], detail: number, foot = lights[0][2]) {
  const t = 0.2, a = lights[0], z = lights.at(-1)!, arch = lights.find((o) => o[4]), head = a[3], left = a[0] - a[1], right = z[0] + z[1]; kit.material = TRIM;
  f.block(left - t, left, foot, head, 0, 0.07); f.block(right, right + t, foot, head, 0, 0.07);
  for (let i = 1; i < lights.length; i++) f.block(lights[i - 1][0] + lights[i - 1][1], lights[i][0] - lights[i][1], foot, head, 0, 0.07);
  if (!arch) { f.block(left - t, right + t, head, head + 0.26, 0, 0.07); f.block(left - t - 0.07, right + t + 0.07, head + 0.26, head + 0.34, 0, 0.14); }
  else {
    const [u, half, , top] = arch, spring = top - half, n = detail ? 8 : 18, r = half + 0.24;
    // over the side lights the same band runs into the ring of the arch
    for (const [p, q] of [[left - t, u - half], [u + half, right + t]] as const) { f.block(p, q, head, spring + 0.24, 0, 0.07); f.block(p < u ? p - 0.05 : p + 0.3, p < u ? q - 0.3 : q + 0.05, spring + 0.24, spring + 0.31, 0, 0.13); }
    band(kit, f, arc(u, spring, half - 0.01, Math.PI, 0, n), arc(u, spring, r, Math.PI, 0, n), 0, 0.08); band(kit, f, arc(u, spring, r, Math.PI - 0.25, 0.25, n), arc(u, spring, r + 0.07, Math.PI - 0.25, 0.25, n), 0, 0.14);
    // the glass of the half round and the fan of bars in it (the opening in the wall ends under it)
    const bow = arc(u, spring, half, Math.PI, 0, n); kit.material = 'glass'; band(kit, f, bow.map(([v]) => [v, spring - 0.01] as const), bow, 0, 0.02);
    if (!detail) { kit.material = WOOD; f.block(u - half, u + half, spring - 0.03, spring + 0.03, 0.02, 0.06); for (const k of [-1, 0, 1]) { const a = Math.PI / 2 + k * 0.75, c = Math.cos(a), s = Math.sin(a), e = 0.018; band(kit, f, [[u - e * s, spring + e * c], [u + c * half - e * s, spring + s * half + e * c]], [[u + e * s, spring - e * c], [u + c * half + e * s, spring + s * half - e * c]], 0.03, 0.06); } band(kit, f, arc(u, spring, half * 0.5, Math.PI, 0, 8), arc(u, spring, half * 0.5 + 0.036, Math.PI, 0, 8), 0.03, 0.06); }
    kit.material = TRIM;
  }
  const hangs = foot > UPPER + 0.1 || (foot < UPPER && foot > MAIN + 0.1); if (hangs) f.block(left - t - 0.05, right + t + 0.05, foot - 0.13, foot, 0, 0.13);
  // under the sill of the three lights hangs half a round of the same plaster
  if (arch && hangs && detail < 2) { const n = detail ? 6 : 14, rim: Line = arc(arch[0], foot - 0.13, 0.52, Math.PI, 2 * Math.PI, n); band(kit, f, rim, rim.map(([u]) => [u, foot - 0.13] as const), 0, 0.06); }
}
/** The lights of a window of three go together. */
const groups = (row: readonly Opening[]): Opening[][] => row.reduce<Opening[][]>((all, o) => { const last = all.at(-1), p = last?.at(-1); if (p && o[0] - o[1] - p[0] - p[1] < 0.5) last!.push(o); else all.push([o]); return all; }, []);

/** Frieze, moulding and the two rows of tile ends on a wall; `a` and `b` are 1 where it ends at an outer corner, so that the rows meet there. */
function eaves(kit: MeshKit, f: Wall, detail: number, a: 0 | 1, b: 0 | 1) {
  const run = (y0: number, y1: number, out: number) => f.block(-a * out, f.l + b * out, y0, y1, 0, out); kit.material = TRIM; run(EAVES.frieze, EAVES.mould, 0.07); run(EAVES.mould, EAVES.tiles, 0.16);
  const high = (EAVES.top - EAVES.tiles) / 2, rows = [[EAVES.tiles, 0.26], [EAVES.tiles + high, 0.4]] as const; kit.material = 'tile';
  for (const [i, [y, out]] of rows.entries()) { run(y + high * 0.55, y + high, out); if (detail) { if (detail < 2) run(y, y + high * 0.55, out - 0.06); continue; }
    kit.material = 'dark'; run(y, y + high * 0.55, out - 0.12); kit.material = 'tile'; for (let u = 0.11 + i * 0.11 - a * out; u < f.l + b * out - 0.06; u += 0.22) f.block(u - 0.06, u + 0.06, y, y + high * 0.55, 0, out); }
}
/** An upright box, or a spike when its top is so much narrower. */
function shaft(kit: MeshKit, [x, z]: readonly [number, number], hx: number, hz: number, y0: number, y1: number, top: number) {
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const, at = (k: number, y: number, m: number) => v3(x + ring[k % 4][0] * hx * m, y, z + ring[k % 4][1] * hz * m);
  for (let k = 0; k < 4; k++) kit.quad(at(k, y0, 1), at(k + 1, y0, 1), at(k + 1, y1, top), at(k, y1, top), v3((ring[k][0] + ring[(k + 1) % 4][0]) / 2, 0, (ring[k][1] + ring[(k + 1) % 4][1]) / 2));
  kit.quad(at(0, y1, top), at(1, y1, top), at(2, y1, top), at(3, y1, top), v3(0, 1, 0));
}
/** A flat strip up to a cream head at a corner, in the red of the wall, and the dark pipe beside it. */
function corner(kit: MeshKit, f: Wall, at: number, pipe: number, wall: string, foot: number) {
  kit.material = wall; f.block(at, at + 0.34, foot, EAVES.frieze - 0.36, 0, 0.06); kit.material = TRIM; f.block(at - 0.02, at + 0.36, EAVES.frieze - 0.36, EAVES.frieze, 0, 0.09);
  kit.material = 'timberDark'; f.block(pipe - 0.045, pipe + 0.045, foot, EAVES.mould, 0.02, 0.12);
}

/** The roof of today comes down a little lower on the right wall and presses the upper storey under it; its windows stood level with those on the left. */
const lift = (k: 6 | 7, i: number) => k === RIGHT && i ? 0.19 : 0;
export function redHouse1960(h: House, look: Look): Look {
  if (!known(h)) return look;
  const base = [0, 1].map((i) => h.floor + look.floors.slice(0, i).reduce((a, b) => a + b, 0)), { holes, opposite, front } = look, lattice = { diamondTransom: true } as Hole['bayDetail'];
  const rows = (k: 6 | 7, i: number, l: number, from = base[i]): Hole[] => OPENINGS[k][i].map(([u, half, y0, y1, arched]) => w(u - l / 2, half, y0 - from + lift(k, i), y1 - from - (arched ? half : 0) + lift(k, i), { frame: WOOD, own: true, sill: false, bayDetail: lattice, ...(y0 === MAIN ? { pane: 'door', colour: WOOD, glazed: true, fanlight: true, surveyedEntry: true, raisedEntry: true } : {}) }));
  const draw = (kit: MeshKit, detail: number) => {
    const o = h.outline!, walls = { 6: wallOf(kit, o, LEFT), 7: wallOf(kit, o, RIGHT) } as const, save = kit.material;
    for (const k of [6, 7] as const) {
      const f = walls[k]; if (detail < 2) for (const row of OPENINGS[k]) for (const g of groups(row)) surround(kit, f, g, detail);
      // the yellow base, and the window of the basement in it
      kit.material = 'mosaicStraw'; f.block(0, f.l, h.foot, 77.84, 0, 0.05); kit.material = TRIM; f.block(0, f.l, 77.84, 77.97, 0, 0.09);
      if (k === LEFT && detail < 2) { surround(kit, f, [[2.64, 0.48, 76.1, 77.1]], detail); kit.material = 'glass'; f.block(2.16, 3.12, 76.1, 77.1, 0.03, 0.06); kit.material = WOOD; for (const u of [2.16, 2.61, 3.06]) f.block(u, u + 0.06, 76.1, 77.1, 0.06, 0.08); for (const y of [76.1, 76.72, 77.04]) f.block(2.16, 3.12, y, y + 0.06, 0.06, 0.08); }
      corner(kit, f, k === LEFT ? 0 : f.l - 0.34, k === LEFT ? 0.52 : f.l - 0.66, look.wall, 77.97);
    }
    for (const [k, a, b] of [[0, 1, 1], [5, 1, 1], [LEFT, 1, 0], [RIGHT, 0, 1]] as const) eaves(kit, wallOf(kit, o, k), detail, a, b);
    // the balcony round the hollow angle, the landing with its steps and the fence stand today as on the slide
    balcony(kit, walls, detail); stairs(kit, h, walls, detail); fence(kit, h, detail);
    // the balcony on the side, of the same stone
    const s = wallOf(kit, o, 0), foot = UPPER - 0.1; kit.material = 'stoneAncaOld'; s.block(SIDE.from, SIDE.to, foot - 0.2, foot, 0, SIDE.out + 0.06);
    for (const u of [SIDE.from + 0.35, SIDE.to - 0.35]) s.block(u - 0.13, u + 0.13, foot - 0.55, foot - 0.2, 0, 0.4);
    for (const u of [SIDE.from, SIDE.to - 0.16]) s.block(u, u + 0.16, foot, SIDE.top, 0.02, SIDE.out); balusters(s, SIDE.from + 0.16, SIDE.to - 0.16, foot, SIDE.out - 0.12, detail, SIDE.top - foot, 0.26);
    // on the roof
    const box = (at: readonly [number, number], hx: number, hz: number, y0: number, y1: number, top = 1) => shaft(kit, at, hx, hz, y0, y1, top);
    if (detail < 2) { kit.material = 'terracotta'; for (const [x, z, y] of ROOF.spikes) { box([x, z], 0.13, 0.13, y - 0.2, y + 0.16); box([x, z], 0.06, 0.06, y + 0.16, y + 0.85, 0.2); } }
    kit.material = 'white'; const c = ROOF.chimney; box(c.at, c.half[0], c.half[1], c.foot, c.top); box(c.at, c.half[0] + 0.07, c.half[1] + 0.07, c.top, c.top + 0.1);
    kit.material = save;
  };
  // (the left wall has storeys of its own in today's record: its openings are given there; the middle window of the side wall keeps its door, the rail before it is the stone one)
  const noRail = (list: Hole[]) => list.map((o) => o.balcony ? { ...o, balcony: undefined, rail: undefined, bracketed: undefined } : o);
  return { ...look, balustrade: undefined, band: TRIM, corners: undefined, cornice: undefined, holes: (s, i, l) => s.edge === RIGHT && i < 2 ? rows(RIGHT, i, l) : s.edge === 0 ? noRail(holes(s, i, l)) : holes(s, i, l),
    opposite: opposite && ((s) => { const other = opposite(s); if (s.edge !== LEFT) return { ...other, look: { ...other.look, band: TRIM } }; const own = other.look, from = (i: number) => h.floor + other.offset + own.floors.slice(0, i).reduce((a, b) => a + b, 0); return { ...other, look: { ...own, balustrade: undefined, holes: (q, i, l) => i < 2 ? rows(LEFT, i, l, from(i)) : own.holes(q, i, l) } }; }),
    front: (f, heights, top, detail) => { front?.(f, heights, top, detail); draw(f.kit, detail); } };
}
