import { APRON_COURSES } from './altaWalk.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { Ground } from '../city.ts';
import { facade, footOf, ledge, pilaster, placeOf, portal, rail, shaped, steps, v3, window, wing, within, type Box, type Complex, type Detail, type MeshKit, type Part, type Row, type Skin } from './modernParts.ts';

// The bishops' palace over the forum's vaults, since 1913 the museum: three volumes of their own years in the forum's frame (its middle, looking
// west-south-west to the slope), off today's outline on the map. Heights are off Novais's photographs of the 1930s and the views from the tower.

export const FORUM_HILL: Complex = { at: [0, 0], turn: 252, floor: 88.9 };
/** Their fronts in that frame, for at, turn, size and floor in data/monuments.json. */
export const FORUM_PARTS = {
  bishopsPalace: { u: 22.3, v: -34.9, nx: 0, nz: -1, size: [44.6, 47.4, 13.4] },
  loggia: { u: 18.9, v: 9, nx: 0, nz: 1, size: [24.6, 4.4, 10.8] },
  /** with its lower storey down the slope before it */
  museum: { u: -10.5, v: 25, nx: 0, nz: 1, size: [22.8, 77.4, 10.2] },
} satisfies Record<string, Part>;
export const forumPlaces = () => Object.fromEntries(Object.entries(FORUM_PARTS).map(([id, part]) => [id, placeOf(FORUM_HILL, part)]));

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0);

/**
 * bishopsPalace: ranges on three sides of a court, open to the slope; the gate to the square is of the early 17th century. look.state 'old-church':
 * as it was until 1704, when the west front of the old São João closed the court on the east, where the range with the stair is now; '1945': with the
 * south front the state monuments service gave it (cutaway of 1973 and drawings of the 1940s: sites/coimbra-timeline/images/gaps1). What stood here
 * before 1592 is in forumHill.ts.
 */
export const bishopsPalace: Builder = (own, it, land, detail) => palace(own, land, detail, String(it.look?.state ?? ''));
const palace = (own: MeshKit, land: Ground, detail: Detail, state: string) => within(own, FORUM_PARTS.bishopsPalace, land, (kit, ground) => {
  const rows = [window(1.5, 1.2, 0.5), window(5.3, 2.1, 0.62, { rail: detail === 0 })], T = detail === 2, far = 3, at = { skin: WHITE, step: 4.2, rows, far, bands: [[8.3, 0.3, 0.1]] as const };
  // to the church and the square, with the gate's front; along the street; towards the north
  const church = state === 'old-church', late = state === '1945', south = late ? rows.map((r) => ({ ...r, rail: false })) : rows;
  if (!church) wing(kit, { ...at, box: [0, -34.9, 23.7, -24.4], eaves: 9.2, rise: 3, faces: { b: [] }, hide: 'l' }, ground, detail);
  wing(kit, { ...at, box: [church ? 23 : 23.4, -30.7, 37.5, -24.4], eaves: 9.2, rise: 2, along: 'x', faces: { r: [], l: [] }, leave: (face, u) => (face === 'b' ? Math.abs(u) < 2.4 : face === 'f' && u < 0) }, ground, detail);
  wing(kit, { ...at, box: [30.9, -27, 44.6, 12.5], eaves: 9.8, rise: 3.6, quoins: 0.8, faces: { f: south, b: south }, hide: late ? 'r' : '', leave: (face, u) => face === 'l' && u < -13.5 }, ground, detail);
  if (late) southFront(kit, ground, detail);
  wing(kit, { ...at, box: [0, church ? -24.4 : -34.9, 6.9, 9], eaves: 9.2, rise: 2, along: 'z', faces: { b: [] }, leave: (face, u) => face === 'r' && u > 11 }, ground, detail);
  kit.material = 'paving'; kit.quad(v3(6.8, 0.04, -24.5), v3(31, 0.04, -24.5), v3(31, 0.04, 4.7), v3(6.8, 0.04, 4.7), UP);
  // the court's fourth side: a wall over the slope
  const low = footOf(ground, [6.9, 4.2, 30.9, 4.7]), edge = facade(kit, 18.9, 4.7, 0, 1); kit.material = 'white'; edge.panel(-12.2, 12.2, low, 0.06, 0);
  const g = facade(kit, 30.45, -30.7, 0, -1), h = facade(kit, 28.2, -24.4, 0, 1);
  for (const [f, door] of [[g, 'door'], [h, 'iron']] as const) portal(f, { half: 1.5, top: 3.5, beam: 4.9, gable: 'none', door }, 'stone', detail);
  if (T) return;
  for (const f of [g, h]) { kit.material = 'stone'; shaped(f, 0, [[2.2, 4.9], [1.2, 5.5], [1, 6.4], [1.3, 6.5], [0, 7.3]], 0, 0.35); }
  steps(g, 0, 2.4, 0, ground, detail, { spread: !church, apron: church ? 0 : APRON_COURSES }); // (beside the old church they keep clear of the steps of its south door)
  if (church) return;
  // the stair to the upper floor in the corner, with its little porch
  const f = facade(kit, 6.9, -24.4, 0, 1), n = detail ? 4 : 14;
  for (let i = 0; i < n; i++) { kit.material = 'stone'; f.block(2.2 + i * 5.6 / n, 2.2 + (i + 1) * 5.6 / n, -0.5, 4.5 - i * 4.5 / n, 0, 1.5); }
  f.block(0, 2.3, -0.5, 4.5, 0, 2.2); kit.material = 'dark'; f.fill({ u: 1.1, half: 0.7, y0: 0, spring: 1.9, rise: 0.7 }, 2.24, 6);
  const p = f.at(1.1, 0, 1.1); kit.material = 'white'; turned(kit, p.x, p.z, [[1.15, 4.5], [1.15, 5.5]], 6); kit.material = 'stone'; if (!detail) for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; kit.box(p.x + Math.cos(a) * 1.05, p.z + Math.sin(a) * 1.05, 5.5, 7, 0.08, 0.08, [false, false]); }
  kit.material = 'tile'; turned(kit, p.x, p.z, [[1.6, 7], [0, 8.8]], 6);
});

/** The front to Rua Borges Carneiro as remade in 1945: five shallow arches with a window in each, seven doors above on one balcony that turns the corner. */
function southFront(kit: MeshKit, ground: Ground, detail: Detail) {
  const f = facade(kit, 44.6, -7.25, 1, 0), g = facade(kit, 37.75, 12.5, 0, 1), half = 19.75, foot = footOf(ground, [30.9, -27, 44.6, 12.5]), base = -1.1, arches = [-13.4, -6.9, -0.5, 6, 12.3], doors = [-18.2, -13.4, -6.9, -0.5, 6, 12.3, 18.1], top = 9.8, walk = 5.3, T = detail === 2;
  kit.material = 'rough'; f.panel(-half, half, foot, base, 0);
  kit.material = 'white'; if (detail) f.panel(-half, half, base, top, 0); else { f.wall(-half, half, base, 4.9, arches.map((u) => ({ u, half: 2.4, y0: -0.6, spring: 2.2, rise: 2.4 })), 12, { depth: 0.3, reveal: 'white', back: 'white' }); kit.material = 'white'; f.panel(-half, half, 4.9, top, 0); }
  if (detail === 1) { kit.material = 'plaster'; for (const u of arches) f.fill({ u, half: 2.4, y0: -0.6, spring: 2.2, rise: 2.4 }, 0.04, 6); }
  const pane = (u: number, w: number, y0: number, y1: number, d: number) => { if (!T) { kit.material = 'stone'; f.panel(u - w - 0.2, u + w + 0.2, y0 - 0.2, y1 + 0.2, d); } kit.material = 'glass'; f.panel(u - w, u + w, y0, y1, d + 0.05); if (detail) return; kit.material = 'white'; f.panel(u - 0.03, u + 0.03, y0, y1, d + 0.07); for (const k of [1, 2]) f.panel(u - w, u + w, y0 + (y1 - y0) * k / 3 - 0.03, y0 + (y1 - y0) * k / 3 + 0.03, d + 0.07); };
  for (const u of arches) pane(u, 0.8, 1.35, 2.95, detail ? 0.08 : -0.26);
  for (const u of doors) pane(u, 0.62, walk + 0.02, 7.5, 0.04);
  if (T) return;
  // (the balcony is shared with the west front)
  for (const [q, a, b] of [[f, -half, half + 0.9], [g, -6.85, 6.85]] as const) { const at = q === f && f.at(1, 0, 0).z < f.at(0, 0, 0).z ? [-b, -a] : [a, b]; kit.material = 'stone'; q.block(at[0], at[1], walk - 0.18, walk, 0, 0.9); rail(q, at[0], at[1], walk, 0.95, 0.84, 'iron', detail, false); }
  kit.material = 'stone'; ledge(f, -half, half, top - 0.42, top, 0.25, detail); if (detail === 0) for (const s of [-1, 1]) f.block(s > 0 ? half - 0.8 : -half, s > 0 ? half : -half + 0.8, foot, top - 0.4, 0, 0.06);
}

/** loggia: of the 1590s, for Bishop Afonso de Castelo Branco (given to Filippo Terzi): eight arches on columns, a colonnade over them, open both ways. */
export const loggia: Builder = (own, _it, land, detail) => within(own, FORUM_PARTS.loggia, land, (kit, ground) => {
  const box: Box = [6.6, 4.6, 31.2, 9], half = 12.3, n = 8, s = half * 2 / n, t1 = 5, e = 9, T = detail === 2, low = footOf(ground, box), west = facade(kit, 18.9, 9, 0, 1), east = facade(kit, 18.9, 4.6, 0, -1);
  for (const [f, foot] of [[west, low], [east, -0.8]] as const) {
    kit.material = f === west ? 'stoneOld' : 'white'; f.panel(-half, half, foot, 0.02, 0);
    if (f === west && !T) { kit.material = 'stone'; for (let i = 0; i <= n; i += 2) pilaster(f, Math.max(-half + 0.5, Math.min(half - 0.5, -half + i * s)), 0.5, low, 0, 0.35, detail); ledge(f, -half, half, -0.35, 0.02, 0.25, detail); }
    kit.material = 'stone';
    const holes = Array.from({ length: n }, (_, i) => ({ u: -half + (i + 0.5) * s, half: s / 2 - 0.24, y0: 0.04, spring: 2.95, rise: s / 2 - 0.24 }));
    if (T) { f.panel(-half, half, 0.02, e, 0); kit.material = 'dark'; f.panel(-half + 0.8, half - 0.8, 0.8, t1 - 0.8, 0.1); f.panel(-half + 0.8, half - 0.8, t1 + 0.9, e - 0.6, 0.1); continue; }
    f.wall(-half, half, 0.02, t1, holes, detail ? 4 : 9, { depth: 0.42, reveal: 'stone' });
    // the inside of this wall is seen through the arches over against it
    const back = f.out.clone().negate();
    for (const o of holes) { const a = o.u - s / 2, b = o.u + s / 2; for (const [p, q] of [[a, o.u - o.half], [o.u + o.half, b]]) kit.quad(f.at(p, 0.04, -0.42), f.at(q, 0.04, -0.42), f.at(q, t1, -0.42), f.at(p, t1, -0.42), back); const m = detail ? 3 : 7; for (let k = 0; k < m; k++) { const c = (j: number) => { const w = Math.PI * j / m; return [o.u - Math.cos(w) * o.half, o.spring + Math.sin(w) * o.half] as const; }, [x0, y0] = c(k), [x1, y1] = c(k + 1); kit.quad(f.at(x0, y0, -0.42), f.at(x1, y1, -0.42), f.at(x1, t1, -0.42), f.at(x0, t1, -0.42), back); } }
    // The river side stays railed. Access through a courtyard bay
    // is inferred. Keep both stone supports and their arch.
    if (f===east) {
      rail(f, -half, -s+.24, .04,.9,-.2,'stone',detail);
      rail(f, -.24, half, .04,.9,-.2,'stone',detail);
    } else rail(f, -half, half, 0.04, 0.9, -0.2, 'stone', detail);
    kit.material = 'stone'; ledge(f, -half, half, t1 - 0.35, t1, 0.25, detail);
    rail(f, -half, half, t1, 0.9, -0.2, 'iron', detail, false);
    // two posts to an arch, a beam under the eaves
    for (let i = 0; i <= n * 2; i++) { const u = Math.max(-half + 0.2, Math.min(half - 0.2, -half + i * s / 2)), p = f.at(u, 0, -0.22); kit.material = 'stone'; if (detail) kit.box(p.x, p.z, t1, e - 0.3, 0.14, 0.14, [false, false]); else turned(kit, p.x, p.z, [[0.2, t1], [0.2, t1 + 0.25], [0.14, t1 + 0.3], [0.12, e - 0.6], [0.2, e - 0.4]], 6); }
    kit.material = 'timber'; f.block(-half, half, e - 0.4, e, -0.42, 0.02);
  }
  kit.material = 'paving'; kit.quad(v3(6.6, 0.05, 4.6), v3(31.2, 0.05, 4.6), v3(31.2, 0.05, 9), v3(6.6, 0.05, 9), UP);
  kit.material = 'white'; for (const [x, q] of [[6.6, -1], [31.2, 1]]) for (const d of [q, -q]) kit.quad(v3(x, low, 4.6), v3(x, e, 4.6), v3(x, e, 9), v3(x, low, 9), v3(d, 0, 0));
  if (!T) { kit.material = 'timber'; for (const [y, d] of [[t1, 1], [t1 - 0.15, -1], [e - 0.1, -1]] as const) kit.quad(v3(6.6, y, 4.8), v3(31.2, y, 4.8), v3(31.2, y, 8.8), v3(6.6, y, 8.8), v3(0, d, 0)); }
  wing(kit, { box, eaves: e, rise: 1.7, skin: WHITE, hide: 'frbl', roof: 'gable' }, ground, detail);
});

/** museum: what was built on for it: Goncalo Byrne's pale block of 2004-12 down the slope beside the old palace. */
export const museum: Builder = (own, _it, land, detail) => within(own, FORUM_PARTS.museum, land, (kit, ground) => {
  const skin: Skin = { wall: 'marble', trim: 'marble', roof: 'gravel' }, wide: Row = { y: 1, t: 4.2, w: 2.6, frame: 0, bars: [4, 1] };
  wing(kit, { box: [-21.9, -52.4, 0.3, 11.8], eaves: 9.4, rise: 0, roof: 'flat', parapet: 0.8, skin, step: 7, cellar: false, faces: { f: [wide, { ...wide, y: 5.4, t: 8.4 }], l: [{ ...wide, only: (i) => i % 3 === 1 }], b: [{ ...wide, w: 1.6, t: 3.6 }], r: [] }, bands: [[4.7, 0.12, 0.05]] }, ground, detail);
  wing(kit, { box: [-20, 11.5, 0.9, 25], eaves: -3.6, rise: 0, roof: 'flat', parapet: 1, skin, step: 7, cellar: false, foot: footOf(ground, [-20, 11.5, 0.9, 25]), faces: { f: [{ ...wide, y: -7, t: -4.4 }], l: [], r: [], b: [] } }, ground, detail);
  if (detail < 2) { kit.material = 'marble'; for (const x of [-15, -6]) { const y = 10.2; kit.box(x, -30, y - 1, y + 1.6, 2.4, 4); kit.material = 'glass'; const f = facade(kit, x, -26, 0, 1); f.panel(-2, 2, y + 0.2, y + 1.3, 0.04); kit.material = 'marble'; } }
});
