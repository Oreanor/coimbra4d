import { COURT, UPPER } from './palaceLevels.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Ground } from '../city.ts';
import { facade, footOf, front, ledge, portal, rail, v3, window, type Detail, type Facade, type MeshKit, type Skin } from './modernParts.ts';

// The court of the bishops' palace, in the forum's frame (modernPalace.ts). Off three photographs with their cameras worked out: portugal-516 of 1935 (the
// south-western stair), arquin-26378 of 1952 (the north-eastern one and the far wall), portugal-446 of 1963 (the northern wall, the fountain); the laser survey
// of 2024 has the block behind the south-western stair and the heights of its flight. See sites/coimbra-timeline/dossiers/year-1960/museum-and-roofs.md.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** The far wall, the northern and the southern one of the court, the block that comes out of the southern range beside the loggia. */
export const COURT_WALLS = { far: -24.4, north: 6.9, south: 30.9, loggia: 4.7, block: 29.7, blockEnd: -4.4 } as const;
type Stair = { at: readonly [number, number]; out: 1 | -1; /** along the wall: the landing, the foot of the flight */ land: number; foot: number; wide: number; treads: number; /** the lower edge of its side at `s` metres from the end wall, where it is open */ arch: { from: number; to: number; y: (s: number) => number }; column: number; eaves: number; top: number };
const bow = (mid: number, half: number, spring: number, rise: number) => (s: number) => spring + rise * Math.sqrt(Math.max(0, 1 - ((s - mid) / half) ** 2));
/** Both have a landing in a corner of the court under a porch on one column, a flight down along the wall. */
export const COURT_STAIRS = {
  northEast: { at: [6.9, -24.4], out: 1, land: 2.25, foot: 8.9, wide: 2.05, treads: 22, arch: { from: 0.85, to: 3.3, y: bow(2.075, 1.225, 2.975, 1.225) }, column: 8.4, eaves: 8.75, top: 10.7 },
  southWest: { at: [29.7, 4.7], out: -1, land: 2.8, foot: 11.2, wide: 1.9, treads: 24, arch: { from: 0, to: 5.1, y: bow(0.2, 4.9, COURT, 3.85) }, column: 8.1, eaves: 8.45, top: 10.5 },
} satisfies Record<string, Stair>;

function stair(kit: MeshKit, o: Stair, detail: Detail) {
  const f = facade(kit, o.at[0], o.at[1], o.out, 0), rise = (UPPER - COURT) / o.treads, run = (o.foot - o.land) / o.treads, w = o.wide, { from, to, y: bend } = o.arch;
  const step = (s: number) => (s <= o.land ? UPPER : Math.max(COURT, UPPER - Math.ceil((s - o.land) / run - 1e-6) * rise));
  const open = (s: number) => s >= from && s <= to, low = (s: number) => (open(s) ? bend(s) : COURT - 0.5), far = detail === 2;
  // the steps and the landing: slabs of stone over a white side
  const n = far ? 2 : detail ? 8 : o.treads; kit.material = 'stone';
  f.block(-o.land, 0, UPPER - 0.3, UPPER, 0, w + 0.06);
  for (let i = 0; i < n; i++) { const a = o.land + (o.foot - o.land) * i / n, b = o.land + (o.foot - o.land) * (i + 1) / n, y = UPPER - (i + 1) * (UPPER - COURT - rise) / n; f.block(-b, -a, y - Math.max(0.24, (UPPER - COURT) / n + 0.02), y, 0, w + 0.04); }
  const cuts = [...new Set([0, from, to, o.land, o.foot, ...Array.from({ length: far ? 0 : detail ? 12 : 40 }, (_, i) => from + (to - from) * (i + 0.5) / (detail ? 12 : 40)), ...(far ? [] : Array.from({ length: n + 1 }, (_, i) => o.land + (o.foot - o.land) * i / n))])].filter((s) => s >= 0 && s <= o.foot).sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i], b = cuts[i + 1]; if (b - a < 1e-4) continue;
    const m = (a + b) / 2, inside = open(m), ya = inside ? bend(a) : low(m), yb = inside ? bend(b) : low(m), top = Math.max(step(m) - 0.15, ya, yb);
    kit.material = 'white'; kit.quad(f.at(-b, yb, w), f.at(-a, ya, w), f.at(-a, top, w), f.at(-b, top, w), f.out);
    if (inside) kit.quad(f.at(-b, yb, 0), f.at(-a, ya, 0), f.at(-a, ya, w), f.at(-b, yb, w), DOWN);
  }
  kit.material = 'white'; for (const [s, away] of [[to, 1], [from, -1]] as const) if (s > 0 && bend(s) > COURT + 0.1) { const n1 = f.at(away, 0, 0).sub(f.at(0, 0, 0)); kit.quad(f.at(-s, COURT, 0), f.at(-s, COURT, w), f.at(-s, bend(s), w), f.at(-s, bend(s), 0), n1); }
  { const n1 = f.at(-1, 0, 0).sub(f.at(0, 0, 0)); const e = 0.03 - o.foot; kit.quad(f.at(e, COURT - 0.5, 0), f.at(e, COURT - 0.5, w), f.at(e, COURT + rise * 0.5, w), f.at(e, COURT + rise * 0.5, 0), n1); }
  // the porch: balusters of stone round the landing, a column at its free corner, a beam, a steep roof
  const post = f.at(0.16 - o.land, 0, w - 0.13);
  if (!far) {
    rail(f, -o.land + 0.3, 0, UPPER, 0.93, w - 0.13, 'stone', detail); kit.material = 'stone';
    f.block(-o.land, -o.land + 0.34, UPPER, UPPER + 1, w - 0.3, w + 0.04);
    if (detail) kit.box(post.x, post.z, UPPER + 1, o.column, 0.12, 0.12, [false, false]);
    else turned(kit, post.x, post.z, [[0.17, UPPER + 1], [0.17, UPPER + 1.08], [0.13, UPPER + 1.16], [0.11, o.column - 0.28], [0.2, o.column]], 14);
  }
  if (!far) { kit.material = 'stone'; f.block(-o.land, 0, o.column, o.eaves, w - 0.26, w); f.block(-o.land, -o.land + 0.26, o.column, o.eaves, 0, w); }
  const e = 0.42, c = [[-o.land - e, 0], [-o.land - e, w + e], [0, w + e], [0, 0]].map(([u, d]) => f.at(u, o.eaves, d)), apex = f.at(-o.land / 2 - 0.15, o.top, w / 2 + 0.1);
  kit.material = 'tile'; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], out = a.clone().add(b).multiplyScalar(0.5).sub(apex); out.y = Math.hypot(out.x, out.z) * 0.9; kit.tri(a, b, apex, out); }
  if (!far) { kit.material = 'timber'; kit.quad(c[0], c[1], c[2], c[3], DOWN); }
  if (detail) return;
  // an iron rail down the free side
  kit.material = 'iron'; const q = (s: number, y: number, d: number) => f.at(-s, y, d), line = (s: number) => UPPER - (s - o.land) / run * rise, s1 = o.foot - run * 2;
  for (const [h, t] of [[0.9, 0.045]] as const) for (const d of [w - 0.1, w - 0.06]) kit.quad(q(s1, line(s1) + h, d), q(o.land, line(o.land) + h, d), q(o.land, line(o.land) + h + t, d), q(s1, line(s1) + h + t, d), d > w - 0.08 ? f.out : f.out.clone().negate());
  for (let i = 0; i <= 11; i++) { const s = o.land + 0.1 + (s1 - o.land - 0.1) * i / 11; f.block(-s - 0.015, -s + 0.015, step(s), line(s) + 0.92, w - 0.095, w - 0.065); }
}

/** A wall with windows where the photographs have them: the stretch round each is centred on it, the rest is plain. */
function openings(f: Facade, a: number, b: number, foot: number, top: number, at: readonly { u: number; rows: readonly ReturnType<typeof window>[]; half?: number }[], detail: Detail) {
  if (detail === 2) { front(f, a, b, foot, top, [], WHITE, detail, { cellar: false }); return; } // (from afar the court is plain)
  let last = a; const plain = (to: number) => { if (to - last > 0.01) front(f, last, to, foot, top, [], WHITE, detail, { cellar: false }); last = to; };
  for (const { u, rows, half = 1.2 } of [...at].sort((p, q) => p.u - q.u)) { plain(u - half); front(f, u - half, u + half, foot, top, rows, WHITE, detail, { n: 1, cellar: false }); last = u + half; }
  plain(b);
  if (detail < 2) { kitStone(f, a, b, top, detail); }
}
const kitStone = (f: Facade, a: number, b: number, top: number, detail: Detail) => { f.kit.material = 'stone'; ledge(f, a, b, top - 0.42, top, 0.25, detail); };
/** A plain door in a stone frame. */
function doorway(f: Facade, u: number, half: number, y0: number, top: number, matter: string, detail: Detail) {
  if (detail === 2) return; f.kit.material = 'stone'; f.panel(u - half - 0.18, u + half + 0.18, y0, top + 0.2, 0.03); f.kit.material = matter; f.panel(u - half, u + half, y0, top, 0.05);
}
const low = (w = 0.55) => window(3.75, 1.25, w, { bars: [4, 5] });

/** The far and the northern wall, the block by the loggia, both stairs, the small house at the foot of the southern one. `tiles`: the panels the museum put up. */
export function courtWalls(kit: MeshKit, ground: Ground, detail: Detail, tiles: boolean) {
  const W = COURT_WALLS, foot = COURT - 0.6, fine = { bars: [4, 5] } as const, high = window(UPPER + 0.03, 2.1, 0.62, { rail: detail === 0, ...fine }), T = detail === 2;
  // far wall: u is x
  const far = facade(kit, 0, W.far, 0, 1); openings(far, W.north, 23.7, foot, 9.6, [10.6, 14.45, 18.3, 22.1].map((u) => ({ u, rows: [low(0.5), high], half: 1.5 })), detail);
  doorway(far, 8, 0.6, UPPER, 7.9, 'timberDark', detail);
  if (!T) { portal(far, { u: 12.55, half: 0.85, y0: COURT, top: 3.7, beam: 3.95, gable: 'none', columns: 0, out: 0.12, door: 'iron' }, 'stone', detail); }
  // northern wall: u is -z
  const north = facade(kit, W.north, 0, 1, 0), sash = window(5.32, 1.68, 0.55, fine), down = window(1.93, 1.52, 0.55, { bars: [4, 5] });
  openings(north, -W.loggia, -W.far, foot, 9.6, [{ u: -1.6, rows: [down, sash] }, { u: 1.4, rows: [down, sash] }, { u: 5.6, rows: [{ ...high, t: 7.38 }], half: 1.5 }, { u: 10.3, rows: [down, sash] }, { u: 14.2, rows: [down, sash] }, { u: 17.5, rows: [window(5.3, 1.7, 0.5, fine)] }, { u: 19.9, rows: [window(5.7, 1.15, 0.38, { bars: [4, 4] })], half: 1.1 }], detail);
  doorway(north, 5.7, 0.8, COURT, 3.3, 'timberDark', detail);
  // the block: its wall behind the stair (u is z), its end towards the church, the wall at the end of the loggia
  const wide = { foot: footOf(ground, [W.block, W.blockEnd, W.south, W.loggia]), skin: WHITE }, block = facade(kit, W.block, 0, -1, 0), end = facade(kit, W.block, W.blockEnd, 0, -1), corner = facade(kit, 0, W.loggia, 0, -1);
  openings(block, W.blockEnd, W.loggia, wide.foot, 9.5, [{ u: -1.2, rows: [window(6.35, 1.4, 0.6, fine)] }, { u: 3.35, rows: [window(7.2, 0.95, 0.42, { bars: [2, 2] })], half: 1.1 }], detail);
  front(end, -(W.south + 0.4 - W.block), 0, wide.foot, 9.5, [], WHITE, detail, { cellar: false }); if (!T) kitStone(end, W.block - W.south - 0.4, 0, 9.5, detail);
  // (its eaves are drawn out under the slope of the southern range)
  kit.material = 'tile'; { const x0 = W.block - 0.45, x1 = 37.75, z0 = W.blockEnd - 0.4, z1 = W.loggia + 0.3, y0 = 9.33, y1 = 13.05; kit.quad(v3(x0, y0, z1), v3(x0, y0, z0), v3(x1, y1, z0), v3(x1, y1, z1), v3(-0.4, 1, 0)); kit.material = 'white'; kit.tri(v3(W.block, 9.5, W.blockEnd), v3(x1, 9.5, W.blockEnd), v3(x1, 12.98, W.blockEnd), v3(0, 0, -1)); if (!detail) { kit.material = 'timber'; kit.quad(v3(x0, y0 - 0.03, z0), v3(W.block, y0 - 0.03, z0), v3(W.block, y0 - 0.03, z1), v3(x0, y0 - 0.03, z1), DOWN); } }
  openings(corner, -W.block, -26.3, wide.foot, 9.8, [{ u: -27.7, rows: [window(3.85, 1.05, 0.38, { bars: [4, 5] })], half: 1 }], detail);
  doorway(corner, -29.05, 0.5, UPPER, 7.53, 'timberDark', detail); doorway(corner, -27.85, 0.46, COURT, 2.98, 'timberDark', detail);
  if (!T) { kit.material = 'dark'; for (const u of [-2.85, 0.45]) { const p = block.at(u, 7.6, 0.03); for (let i = 0; i < 10; i++) { const r = (k: number) => block.at(u + 0.17 * Math.cos(k * Math.PI / 5), 7.6 + 0.17 * Math.sin(k * Math.PI / 5), 0.03); kit.tri(p, r(i), r(i + 1), block.out); } } }
  for (const s of [COURT_STAIRS.northEast, COURT_STAIRS.southWest]) stair(kit, s, detail);
  // the arch under the north-eastern landing is a cellar behind a grille
  { const o = COURT_STAIRS.northEast, f = facade(kit, o.at[0], o.at[1], 1, 0); if (!T) { kit.material = 'dark'; f.fill({ u: -2.075, half: 1.225, y0: COURT, spring: 2.975, rise: 1.225 }, o.wide - 0.35, detail ? 6 : 14); if (!detail) { // a border of pebbles round it
      kit.material = 'stoneOld'; const d = o.wide + 0.015, p = (t: number, r: number) => f.at(-2.075 + Math.cos(t) * r, 2.975 + Math.sin(t) * r, d); for (let i = 0; i < 16; i++) kit.quad(p(Math.PI * i / 16, 1.225), p(Math.PI * i / 16, 1.39), p(Math.PI * (i + 1) / 16, 1.39), p(Math.PI * (i + 1) / 16, 1.225), f.out); for (const t of [-1, 1]) f.panel(-2.075 + (t > 0 ? 1.225 : -1.39), -2.075 + (t > 0 ? 1.39 : -1.225), COURT, 2.975, d); }
    if (!detail) { kit.material = 'iron'; for (let i = 1; i < 12; i++) { const u = -3.3 + 2.45 * i / 12; f.panel(u - 0.02, u + 0.02, COURT, o.arch.y(-u) - 0.02, o.wide - 0.3); } } } }
  // the small house by the foot of the other: a door, a niche over it, a steep roof with a pedestal (its figure with a shield is left for the sculptor)
  { const x0 = W.block, x1 = W.south + 0.1, z0 = -6.25, z1 = W.blockEnd, y = 5.1, box = [x0, z0, x1, z1] as const, f = facade(kit, (x0 + x1) / 2, z0, 0, -1), g = facade(kit, x0, (z0 + z1) / 2, -1, 0), h = (x1 - x0) / 2, k = (z1 - z0) / 2;
    kit.material = 'white'; f.panel(-h, h, foot, y, 0); g.panel(-k, k, foot, y, 0);
    doorway(f, 0, 0.36, COURT, 3.05, 'timberDark', detail); if (!detail) { kit.material = 'stone'; f.surround({ u: 0, half: 0.24, y0: 3.75, spring: 4.45, rise: 0.24 }, 0.1, 0.05, 8); } if (!T) { kit.material = 'plaster'; f.fill({ u: 0, half: 0.24, y0: 3.75, spring: 4.45, rise: 0.24 }, 0.02, 8); }
    const mx = (box[0] + box[2]) / 2, mz = (z0 + z1) / 2, e = 0.16, t = 0.32, lo = [v3(x0 - e, y, z0 - e), v3(x1, y, z0 - e), v3(x1, y, z1), v3(x0 - e, y, z1)], hi = [v3(mx - t, 5.85, mz - t), v3(mx + t, 5.85, mz - t), v3(mx + t, 5.85, mz + t), v3(mx - t, 5.85, mz + t)];
    kit.material = 'tile'; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, out = lo[i].clone().add(lo[j]).multiplyScalar(0.5).sub(v3(mx, y, mz)); out.y = 1; kit.quad(lo[i], lo[j], hi[j], hi[i], out); }
    if (!T) { kit.material = 'stoneOld'; kit.box(mx, mz, 5.8, 6.45, 0.34, 0.34); kit.box(mx, mz, 6.45, 6.58, 0.44, 0.44); } }
  if (tiles && !T) { kit.material = 'azulejo'; for (const [f, spans, y0, y1] of [[far, [[9.7, 18.1], [18.5, 20.9]], 7.95, 9.15], [north, [[-3.5, 14.85], [15.2, 21.35]], 7.5, 9]] as const) for (const [a, b] of spans) f.panel(a, b, y0, y1, 0.03); }
}

/** Where the fountain stands. The cameras of 1935 and 1952 have its middle at (20.1, -9.6) and (20, -7.9): one place within their error in depth, here the mean. */
export const FOUNTAIN = [20, -8.8] as const;
/** The basin is ten swelling lobes with a rib in each joint and a rim that dips there (gaps2-75, its near side unrolled: joints 30 to 43 degrees apart; portugal-516 of 1935). */
const LOBES = 10;
function basin(kit: MeshKit, x: number, z: number, y: number, detail: Detail) {
  const m = detail ? 2 : 6, n = LOBES * m, turn = (k: number) => (k / n + 0.016) * 2 * Math.PI, swell = (k: number) => Math.sin(Math.PI * ((k % m) / m));
  const p = (k: number, [r, h, b = 1]: readonly [number, number, number?]) => v3(x + Math.cos(turn(k)) * (r + b * 0.06 * swell(k)), y + h + (h > 0.7 ? 0.03 * swell(k) : 0), z + Math.sin(turn(k)) * (r + b * 0.06 * swell(k)));
  const line: readonly (readonly [number, number, number?])[] = [[1.54, 0.15], [1.54, 0.24], [1.46, 0.29], [1.44, 0.7], [1.48, 0.73], [1.48, 0.79], [1.2, 0.79, 0], [1.2, 0.5, 0]];
  for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i]; for (let k = 0; k < n; k++) { const mid = (turn(k) + turn(k + 1)) / 2, up = b[1] - a[1], flat = a[0] - b[0]; kit.quad(p(k, a), p(k + 1, a), p(k + 1, b), p(k, b), v3(Math.cos(mid) * up, flat, Math.sin(mid) * up)); } }
  if (!detail) for (let j = 0; j < LOBES; j++) turned(kit, x + Math.cos(turn(j * m)) * 1.45, z + Math.sin(turn(j * m)) * 1.45, [[0.11, y + 0.15], [0.11, y + 0.24], [0.05, y + 0.32], [0.045, y + 0.74]], 8, 0, 'open');
}
/** The basin with a bowl on a stem. Round it the museum had oval beds until the works of the 1940s, then four cut off round it (slide of 1952; by 1963 the whole court was a lawn). In 1935 its lowest ring was a second step, later the grass came up to it. The masks, the leaves of the urn and the carving are left for the sculptor. */
export function garden(kit: MeshKit, detail: Detail, beds: 'oval' | 'cut' | undefined) {
  const [x, z] = FOUNTAIN, early = beds === 'oval', y = COURT + (early ? 0.09 : 0);
  kit.material = 'stoneOld';
  if (detail === 2) kit.box(x, z, COURT, y + 0.8, 1.5, 1.5); else {
    const round = detail ? 12 : 40, stem = detail ? 6 : 18, wet = y + 0.66;
    turned(kit, x, z, [[2.25, COURT], [2.25, y + 0.03], [1.95, y + 0.03], [1.95, y + 0.15], [1.4, y + 0.15]], round, 0, 'open'); basin(kit, x, z, y, detail);
    turned(kit, x, z, detail ? [[0.24, y + 0.6], [0.16, y + 1], [0.24, y + 1.3], [0.16, y + 1.45], [0.18, y + 1.86]]
      : [[0.3, y + 0.55], [0.3, y + 0.84], [0.25, y + 0.87], [0.25, y + 0.93], [0.16, y + 0.98], [0.17, y + 1.06], [0.23, y + 1.16], [0.24, y + 1.3], [0.24, y + 1.38], [0.17, y + 1.41], [0.16, y + 1.45], [0.16, y + 1.72], [0.2, y + 1.75], [0.2, y + 1.86]], stem, 0, 'open');
    turned(kit, x, z, detail ? [[0.18, y + 1.86], [0.65, y + 2.08], [0.65, y + 2.12], [0.1, y + 2.06]]
      : [[0.2, y + 1.86], [0.38, y + 1.89], [0.54, y + 1.97], [0.62, y + 2.06], [0.65, y + 2.07], [0.65, y + 2.12], [0.59, y + 2.12], [0.5, y + 2.04], [0.1, y + 2.02]], detail ? 10 : 32, 0, 'open');
    turned(kit, x, z, detail ? [[0.14, y + 2.06], [0.13, y + 2.3], [0.22, y + 2.6], [0.08, y + 2.9], [0.16, y + 3.25], [0.12, y + 3.5]]
      : [[0.18, y + 2.02], [0.18, y + 2.12], [0.13, y + 2.16], [0.12, y + 2.3], [0.15, y + 2.43], [0.22, y + 2.53], [0.23, y + 2.65], [0.17, y + 2.69], [0.16, y + 2.73], [0.1, y + 2.82], [0.07, y + 2.91], [0.12, y + 2.94], [0.06, y + 2.98], [0.09, y + 3.06], [0.15, y + 3.2], [0.17, y + 3.31], [0.12, y + 3.41], [0.15, y + 3.5]], stem);
    kit.material = 'water'; for (const [r, h] of [[1.2, wet], [0.55, y + 2.08]] as const) for (let i = 0; i < round; i++) { const p = (k: number) => v3(x + Math.cos(k * 2 * Math.PI / round) * r, h, z + Math.sin(k * 2 * Math.PI / round) * r); kit.tri(v3(x, h, z), p(i), p(i + 1), UP); }
  }
  if (!beds) return;
  const fan = (r: ReturnType<typeof v3>[]) => { for (let i = 1; i < r.length - 1; i++) kit.tri(r[0], r[i], r[i + 1], UP); }, lay = (bed: (e: number, h: number) => ReturnType<typeof v3>[]) => { if (!detail) { kit.material = 'kerb'; fan(bed(0, y + 0.05)); } kit.material = 'lawn'; fan(bed(detail ? 0 : 0.14, y + 0.08)); };
  if (beds === 'oval') { const m = detail === 2 ? 6 : detail ? 8 : 24; for (const [cx, cz, a, b] of [[24, -2.2, 2, 1.7], [16.4, -1.6, 2.6, 1.6], [24.6, -13.6, 2, 2.6], [15.6, -14, 2.6, 2.4], [11, -4.5, 1.5, 2.4]]) lay((e, h) => Array.from({ length: m }, (_, i) => v3(cx + Math.cos(i * 2 * Math.PI / m) * (a - e), h, cz + Math.sin(i * 2 * Math.PI / m) * (b - e)))); return; }
  for (const [s, across] of [[-1, 9.6], [1, 5.6]] as const) for (const [q, along] of [[-1, 11.6], [1, 11]] as const) lay((e, h) => [[1.3 + e, along - e], [across - e, along - e], [across - e, 1.3 + e], ...Array.from({ length: detail ? 2 : 7 }, (_, i, n = detail ? 1 : 6) => { const r = 4.2 + e, t = Math.asin((1.3 + e) / r), g = t + (Math.PI / 2 - 2 * t) * i / n; return [r * Math.cos(g), r * Math.sin(g)]; })].map(([a, b]) => v3(x + s * a, h, z + q * b)));
}
/** The well of the court with its iron arch: on the photographs before the works of the 1940s only. */
export const WELL = [26.9, 1.6] as const;
export function well(kit: MeshKit, detail: Detail) {
  if (detail === 2) return; const [x, z] = WELL, y = COURT, f = facade(kit, x, z, 0, -1); kit.material = 'stoneOld'; kit.box(x, z, y, y + 0.85, 0.62, 0.5);
  kit.material = 'dark'; kit.quad(v3(x - 0.4, y + 0.86, z - 0.3), v3(x + 0.4, y + 0.86, z - 0.3), v3(x + 0.4, y + 0.86, z + 0.3), v3(x - 0.4, y + 0.86, z + 0.3), UP);
  kit.material = 'iron'; for (const s of [-1, 1]) f.block(s * 0.55 - 0.03, s * 0.55 + 0.03, y + 0.85, y + 1.7, -0.03, 0.03);
  const m = detail ? 5 : 12, p = (i: number, r: number, d: number) => f.at(-Math.cos(Math.PI * i / m) * r, y + 1.7 + Math.sin(Math.PI * i / m) * r, d);
  for (let i = 0; i < m; i++) for (const d of [-0.03, 0.03]) kit.quad(p(i, 0.52, d), p(i + 1, 0.52, d), p(i + 1, 0.58, d), p(i, 0.58, d), d > 0 ? f.out : f.out.clone().negate());
  f.block(-0.02, 0.02, y + 2.28, y + 2.9, -0.02, 0.02); f.block(-0.14, 0.14, y + 2.66, y + 2.7, -0.02, 0.02);
}
