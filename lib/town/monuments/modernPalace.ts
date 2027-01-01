import { APRON_COURSES } from './altaWalk.ts';
import { COURT, LOGGIA_BACKED, LOGGIA_BAYS, LOGGIA_MID, LOGGIA_X, LOGGIA_Z, loggiaShut, UPPER } from './palaceLevels.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { courtWalls, garden, well } from './palaceCourt.ts';
import type { Builder } from '../build.ts';
import type { Ground } from '../city.ts';
import { facade, footOf, front, ledge, pilaster, placeOf, portal, rail, shaped, steps, v3, window, wing, within, type Box, type Complex, type Detail, type MeshKit, type Part, type Skin } from './modernParts.ts';

// The bishops' palace over the forum's vaults, since 1913 the museum: three volumes of their own years in the forum's frame (its middle, looking
// west-south-west to the slope), off today's outline on the map. Eaves and ridges are off the laser survey of 2024, the storeys off the elevation of the
// slope side drawn in 1971 and the slides of 1952 (sites/coimbra-timeline/dossiers/year-1960/museum-and-roofs.md): the court lies a metre over the
// floors dug up, level with the walk of the loggia, and its lower windows stand over a man's head.

export const FORUM_HILL: Complex = { at: [0, 0], turn: 252, floor: 88.9 };
/** Their fronts in that frame, for at, turn, size and floor in data/monuments.json. */
export const FORUM_PARTS = {
  bishopsPalace: { u: 22.3, v: -34.9, nx: 0, nz: -1, size: [44.6, 47.4, 13.4] },
  loggia: { u: LOGGIA_MID, v: LOGGIA_Z[1], nx: 0, nz: 1, size: [25.2, 4.8, 10.9] },
  /** with its lower storey down the slope before it */
  museum: { u: -10.5, v: 25, nx: 0, nz: 1, size: [22.8, 77.4, 18.6] },
} satisfies Record<string, Part>;
/** The first museum laid out the court: panels of old tiles on its walls, the fountain of the 1670s in the middle, beds round it, oval ones and a well with an iron arch until the works of the 1940s. Until the works of 2004. */
export const courtGarden = (year: number) => ({ tiles: year >= 1913 && year < 2004, beds: year < 1913 || year >= 2004 ? undefined : year < 1945 ? 'oval' as const : 'cut' as const, fountain: year >= 1913, well: year >= 1913 && year < 1945 });
export const forumPlaces = () => Object.fromEntries(Object.entries(FORUM_PARTS).map(([id, part]) => [id, placeOf(FORUM_HILL, part)]));

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0);

/**
 * bishopsPalace: ranges on three sides of a court, open to the slope; the gate to the square is of the early 17th century. look.state 'old-church':
 * as it was until 1704, when the west front of the old São João closed the court on the east, where the range with the stair is now; '1945': with the
 * south front the state monuments service gave it (cutaway of 1973 and drawings of the 1940s: sites/coimbra-timeline/images/gaps1). What stood here
 * before 1592 is in forumHill.ts.
 */
export const bishopsPalace: Builder = (own, it, land, detail, year) => palace(own, land, detail, String(it.look?.state ?? ''), year);
const palace = (own: MeshKit, land: Ground, detail: Detail, state: string, year: number) => within(own, FORUM_PARTS.bishopsPalace, land, (kit, ground) => {
  const rows = [window(3.75, 1.25, 0.55, { bars: [4, 5] }), window(UPPER + 0.03, 2.1, 0.62, { rail: detail === 0 })], T = detail === 2, far = 3, at = { skin: WHITE, step: 4.2, rows, far };
  // to the church and the square, with the gate's front; along the street; towards the north
  const church = state === 'old-church', late = state === '1945', south = late ? rows.map((r) => ({ ...r, rail: false })) : rows;
  if (!church) wing(kit, { ...at, box: [0, -34.9, 23.7, -24.4], eaves: 9.6, rise: 3.2, faces: { b: [] }, hide: 'lf' }, ground, detail);
  wing(kit, { ...at, box: [church ? 23 : 23.4, -30.7, 37.5, -24.4], eaves: 9.6, rise: 1.6, along: 'x', faces: { r: [], l: [] }, leave: (face, u) => (face === 'b' ? Math.abs(u) < 2.4 : face === 'f' && u < 0) }, ground, detail);
  wing(kit, { ...at, box: [30.9, -27, 44.6, 12.46], eaves: 9.8, rise: 3.2, faces: { b: south }, hide: late ? 'rf' : 'f', leave: (face, u) => face === 'l' && (u < -13.5 || (!church && u > 0.4)) }, ground, detail);
  // its western end is broader: 4.5 m of it stand beside the loggia, under a lower ridge of their own (laser survey of 2024)
  { const foot = footOf(ground, [26.3, 4.7, 44.6, 12.5]);
    wing(kit, { box: [26.3, 4.7, 39, 12.5], eaves: 9.8, rise: 1.75, skin: WHITE, along: 'x', hide: 'frbl', foot }, ground, detail);
    for (const [f, a, b, panes] of [[facade(kit, 26.3, 11, -1, 0), -1.5, 1.5, []], ...(church ? [[facade(kit, 28.65, 4.7, 0, -1), -2.25, 2.25, rows] as const] : []), ...(late ? [] : [[facade(kit, 35.5, 12.5, 0, 1), -9.1, 9.1, rows] as const])] as const) { front(f, a, b, foot, 9.8, panes, WHITE, detail, { step: 6.2, land: ground }); if (!T) { kit.material = 'stone'; ledge(f, a, b, 9.38, 9.8, 0.25, detail); } }
  }
  if (late) southFront(kit, ground, detail);
  { const z0 = church ? -24.4 : -34.9, mid = (z0 + 4.7) / 2;
    wing(kit, { ...at, box: [0, z0, 6.9, 4.7], eaves: 9.6, rise: 1.7, along: 'z', hide: church ? 'f' : 'fr', faces: { b: [] }, leave: (face, u) => face === 'r' && u > mid + 23.95 }, ground, detail);
    // its end behind the shut end of the loggia, so that the range is closed without it
    const end = facade(kit, 3.45, 4.65, 0, 1); kit.material = 'white'; end.panel(-3.45, 3.45, footOf(ground, [0, 4.2, 6.9, 4.7]), 9.6, 0);
    // its roof runs on over the end of the loggia
    wing(kit, { box: [0, -8, 6.9, 9.5], eaves: 9.6, rise: 1.7, skin: WHITE, along: 'z', hide: 'frbl' }, ground, detail); }
  kit.material = 'paving'; kit.quad(v3(6.8, COURT, -24.5), v3(31, COURT, -24.5), v3(31, COURT, 4.7), v3(6.8, COURT, 4.7), UP);
  // the court's fourth side: a wall over the slope
  const low = footOf(ground, [6.9, 4.2, 30.9, 4.7]), edge = facade(kit, 18.9, 4.7, 0, 1); kit.material = 'white'; edge.panel(-12.2, 12.2, low, COURT, 0);
  const then = courtGarden(year); if (!church) courtWalls(kit, ground, detail, then.tiles); if (then.fountain) garden(kit, detail, then.beds); if (then.well) well(kit, detail);
  const g = facade(kit, 30.45, -30.7, 0, -1), h = facade(kit, 28.2, -24.4, 0, 1);
  for (const [f, door, up] of [[g, 'door', 0], [h, 'iron', 0.6]] as const) portal(f, { half: 1.5, y0: f === h ? COURT : 0, top: 3.5 + up, beam: 4.9 + up, gable: 'none', door }, 'stone', detail);
  if (T) return;
  for (const [f, up] of [[g, 0], [h, 0.6]] as const) { kit.material = 'stone'; shaped(f, 0, [[2.2, 4.9 + up], [1.2, 5.5 + up], [1, 6.4 + up], [1.3, 6.5 + up], [0, 7.3 + up]], 0, 0.35); }
  steps(g, 0, 2.4, 0, ground, detail, { spread: !church, apron: church ? 0 : APRON_COURSES }); // (beside the old church they keep clear of the steps of its south door)
});

/** The fronts to Rua Borges Carneiro and to the slope as remade in 1945, white to the corners (gaps1-44, 45): shallow arches with a window in each, doors above on one balcony that turns the corner. Heights and the three bays of the slope side by the elevation of 1971. */
function southFront(kit: MeshKit, ground: Ground, detail: Detail) {
  const f = facade(kit, 44.6, -7.25, 1, 0), g = facade(kit, 35.5, 12.5, 0, 1), foot = footOf(ground, [30.9, -27, 44.6, 12.5]), base = -1.1, top = 9.8, walk = UPPER, T = detail === 2;
  const pane = (q: typeof f, u: number, w: number, y0: number, y1: number, d: number) => { if (!T) { kit.material = 'stone'; q.panel(u - w - 0.2, u + w + 0.2, y0 - 0.2, y1 + 0.2, d); } kit.material = 'glass'; q.panel(u - w, u + w, y0, y1, d + 0.05); if (detail) return; kit.material = 'white'; q.panel(u - 0.03, u + 0.03, y0, y1, d + 0.07); for (const k of [1, 2]) q.panel(u - w, u + w, y0 + (y1 - y0) * k / 3 - 0.03, y0 + (y1 - y0) * k / 3 + 0.03, d + 0.07); };
  for (const [q, half, wide, arches, doors] of [[f, 19.75, 2.4, [-13.4, -6.9, -0.5, 6, 12.3], [-18.2, -13.4, -6.9, -0.5, 6, 12.3, 18.1]], [g, 9.1, 2.1, [-6.1, -0.6, 4.7], [-6.1, -0.7, 7]]] as const) {
    const holes = arches.map((u) => ({ u, half: wide, y0: 0, spring: 4.9 - wide, rise: wide }));
    kit.material = 'rough'; q.panel(-half, half, foot, base, 0);
    kit.material = 'white'; if (detail) q.panel(-half, half, base, top, 0); else { q.wall(-half, half, base, 5.2, holes, 12, { depth: 0.3, reveal: 'white', back: 'white' }); kit.material = 'white'; q.panel(-half, half, 5.2, top, 0); }
    if (detail === 1) { kit.material = 'plaster'; for (const o of holes) q.fill(o, 0.04, 6); }
    for (const u of arches) pane(q, u, q === f ? 0.8 : 0.6, 1.85, 3.45, detail ? 0.08 : -0.26);
    for (const u of doors) pane(q, u, 0.62, walk + 0.02, 7.9, 0.04);
    if (T) continue;
    const [a, b] = q === f ? [-half, half + 0.9] : [-half, half], at = q === f && f.at(1, 0, 0).z < f.at(0, 0, 0).z ? [-b, -a] : [a, b]; kit.material = 'stone'; q.block(at[0], at[1], walk - 0.18, walk, 0, 0.9); rail(q, at[0], at[1], walk, 0.95, 0.84, 'iron', detail, false);
    kit.material = 'stone'; ledge(q, -half, half, top - 0.42, top, 0.25, detail);
  }
}

/**
 * loggia: of the 1590s, for Bishop Afonso de Castelo Branco (given to Filippo Terzi): nine arches on round columns, over each arch one bay of a gallery whose
 * columns stand on stone blocks with iron between. The end of the northern range stands behind the first two bays; on the elevation of 1971, as on every older
 * photograph, they are walled up below towards the slope too; they are open again today (Freitas 2015 I, p. 381). GUESSED: that they were open at first, and the year they were closed (before 1886). Open to the court without a rail; towards the
 * slope balusters of stone until 1949, iron since (photographs of the works: Freitas 2015 II, figs. 307-308).
 */
export const loggia: Builder = (own, _it, land, detail, year) => within(own, FORUM_PARTS.loggia, land, (kit, ground) => {
  const [X0, X1] = LOGGIA_X, [Z0, Z1] = LOGGIA_Z, n = LOGGIA_BAYS, mid = (X0 + X1) / 2, half = (X1 - X0) / 2, s = 2 * half / n, box: Box = [X0, Z0, X1, Z1], spring = 4, r = s / 2 - 0.25, t1 = UPPER, e = 9.6, T = detail === 2, shut = loggiaShut(year), low = footOf(ground, box), west = facade(kit, mid, Z1, 0, 1), east = facade(kit, mid, Z0, 0, -1);
  for (const [f, foot] of [[west, low], [east, -0.8]] as const) {
    const S = f === west ? 1 : -1, blind = S > 0 ? shut : LOGGIA_BACKED, open = n - blind, bays = Array.from({ length: open }, (_, i) => -half + (i + (S > 0 ? blind : 0) + 0.5) * s), [a, b] = S > 0 ? [-half + blind * s, half] : [-half, half - blind * s], back = f.out.clone().negate();
    kit.material = f === west ? 'stoneOld' : 'stone'; f.panel(-half, half, foot, COURT, 0);
    if (S > 0 && shut) { kit.material = 'white'; f.panel(-half, a, COURT, t1, 0); }
    // the end of the range behind the first bays, seen through them from the slope
    if (S < 0) { kit.material = 'white'; kit.quad(f.at(b, COURT, -0.02), f.at(half, COURT, -0.02), f.at(half, e, -0.02), f.at(b, e, -0.02), back); f.panel(b, half, COURT, e, -0.01); }
    if (T) { kit.material = 'stone'; f.panel(a, b, COURT, t1, 0); f.panel(S > 0 ? -half : a, S > 0 ? half : b, t1, e, 0); kit.material = 'dark'; f.panel(a + 0.6, b - 0.6, COURT + 0.9, t1 - 0.8, 0.1); f.panel(a + 0.8, b - 0.8, t1 + 0.9, e - 0.6, 0.1); continue; }
    if (f === west) { kit.material = 'stone'; for (let i = 0; i <= n; i += 2) pilaster(f, Math.max(-half + 0.5, Math.min(half - 0.5, -half + i * s)), 0.5, low, COURT - 0.35, 0.35, detail); ledge(f, -half, half, COURT - 0.35, COURT, 0.25, detail); }
    // the arches, their wall 0.5 m thick with both its sides
    const holes = bays.map((u) => ({ u, half: r, y0: spring, spring, rise: r })), m = detail ? 4 : 9;
    kit.material = 'stone'; f.wall(a, b, spring, t1, holes, m, { depth: 0.42, reveal: 'stone', jambs: false });
    for (const o of holes) {
      for (const [p, q] of [[o.u - s / 2, o.u - r], [o.u + r, o.u + s / 2]]) kit.quad(f.at(p, spring, -0.42), f.at(q, spring, -0.42), f.at(q, t1, -0.42), f.at(p, t1, -0.42), back);
      const c = (j: number) => { const w = Math.PI * j / m; return [o.u - Math.cos(w) * r, spring + Math.sin(w) * r] as const; };
      for (let k = 0; k < m; k++) { const [x0, y0] = c(k), [x1, y1] = c(k + 1); kit.quad(f.at(x0, y0, -0.42), f.at(x1, y1, -0.42), f.at(x1, t1, -0.42), f.at(x0, t1, -0.42), back); }
    }
    // a column under each pier, a tall block over its capital
    for (let i = 0; i <= open; i++) {
      const u = a + i * s, inner = Math.max(a + 0.27, Math.min(b - 0.27, u)), p = f.at(inner, 0, -0.21); kit.material = 'stone';
      kit.box(p.x, p.z, spring - 0.42, spring, 0.27, 0.22, [false, true]);
      if (detail) kit.box(p.x, p.z, COURT, spring - 0.42, 0.16, 0.16, [false, false]); else turned(kit, p.x, p.z, [[0.3, COURT], [0.3, COURT + 0.1], [0.22, COURT + 0.22], [0.19, COURT + 0.3], [0.16, spring - 0.68], [0.24, spring - 0.42]], 20);
      if (!detail && i > 0 && i < open) for (let k = 0; k < 8; k++) { const q = (j: number) => f.at(u + Math.cos(j * Math.PI / 4) * 0.2, spring + 0.92 + Math.sin(j * Math.PI / 4) * 0.2, 0.03); kit.tri(f.at(u, spring + 0.92, 0.05), q(k), q(k + 1), f.out); }
    }
    if (f === west) rail(f, a + 0.2, b - 0.2, COURT, 0.95, -0.2, year < 1949 ? 'stone' : 'iron', detail, year < 1949);
    const [c0, c1] = S > 0 ? [-half, half] : [a, b], all = S > 0 ? n : open;
    kit.material = 'stone'; ledge(f, c0, c1, t1 - 0.28, t1, 0.25, detail);
    rail(f, c0, c1, t1, 0.9, -0.2, 'iron', detail, false);
    for (let i = 0; i <= all; i++) {
      const u = Math.max(c0 + 0.3, Math.min(c1 - 0.3, c0 + i * s)), p = f.at(u, 0, -0.22); kit.material = 'stone'; { const c = f.at(Math.max(c0 + 0.66, Math.min(c1 - 0.66, c0 + i * s)), 0, -0.22); kit.box(c.x, c.z, t1, t1 + 0.95, 0.66, 0.2, [false, true]); }
      if (detail) kit.box(p.x, p.z, t1 + 0.95, e - 0.4, 0.13, 0.13, [false, false]); else turned(kit, p.x, p.z, [[0.19, t1 + 0.95], [0.19, t1 + 1.05], [0.14, t1 + 1.12], [0.12, e - 0.65], [0.2, e - 0.4]], 16);
    }
    kit.material = 'timber'; f.block(c0, c1, e - 0.4, e, -0.42, 0.02);
  }
  const slab = (y: number, up: number, x = X0) => kit.quad(v3(x, y, Z0), v3(X1, y, Z0), v3(X1, y, Z1), v3(x, y, Z1), v3(0, up, 0)), inner = X0 + shut * s;
  kit.material = 'paving'; slab(COURT + 0.01, 1);
  kit.material = 'white'; for (const x of [X0, X1]) for (const d of [1, -1]) kit.quad(v3(x, low, Z0), v3(x, e, Z0), v3(x, e, Z1), v3(x, low, Z1), v3(d, 0, 0));
  if (shut) kit.quad(v3(inner, COURT, Z0), v3(inner, t1, Z0), v3(inner, t1, Z1), v3(inner, COURT, Z1), v3(1, 0, 0));
  if (!T) {
    // the way into the northern block at the end of the walk, in a carved frame
    portal(facade(kit, inner + 0.02, 7.1, 1, 0), { half: 0.62, y0: COURT, top: COURT + 2.3, beam: COURT + 2.75, gable: 'none', columns: 0, out: 0.12 }, 'stone', detail);
    kit.material = 'timber'; slab(t1, 1); slab(t1 - 0.15, -1); slab(e - 0.1, -1);
  }
  // (its ridge runs on into the roof of the southern block)
  wing(kit, { box: [X0, Z0, X1 + 3.2, Z1], eaves: e, rise: 1.3, skin: WHITE, hide: 'frbl', roof: 'gable' }, ground, detail);
});

/** museum: Gonçalo Byrne's wing of 2004-12 on the slope beside the old palace. */
export { museumWing as museum } from './museumWing.ts';
