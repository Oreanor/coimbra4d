import { ShapeUtils, Vector2 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { CompoundRoof, House, HouseFront, P, RoofPlane } from './city.ts';
import { inset, plan, rise, turned, type Line } from './surveyKit.ts';

// Rua do Arnado and what stands between it, the river and the station yard, 2026 (ticket 542). Street panoramas of June 2026,
// orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-do-arnado/README.md

/** First corner, number of corners. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  1118684890: [-780.6, -443, 4], 864134020: [-772.9, -447.6, 4], 93381667: [-764.2, -452.2, 4], 1412442329: [-756.4, -456.3, 4],
  2078863634: [-747.8, -460.8, 4], 1910344336: [-739.6, -465.8, 6], 1179674840: [-798.4, -477.2, 4], 1716777596: [-751, -490.5, 4],
  530867875: [-734.6, -451.2, 6], 1863625450: [-786.5, -420.7, 6], 924919789: [-781.5, -297.6, 0], 89862251: [-767.4, -350.5, 4],
  1841005321: [-884.1, -476.8, 4], 1921402947: [-721.8, -324.5, 4], 1820919615: [-774.2, -490.5, 4],
};
const PRESS = 530867875, RESIDENCE = 1863625450, REAR = 1179674840, EAST = 1910344336, SHED = 1716777596, YARD = 1820919615;
const LONG = 924919789, WHITE = 89862251, KIOSK = 1841005321, FLAT = 1921402947;

/** Openings across a workshop front: middle in metres from its left end, width, sill and head over the pavement. `gate` has metal leaves. */
type Gap = { u: number; w: number; y0: number; y1: number; gate?: boolean; arch?: number };
type Bay = { wall: string; trim: string; plinth: string; leaf: string; gaps: Gap[]; roof?: number; pipe?: boolean; board?: boolean;
  /** Ribbed sheet up to the head of the gate, no lights over it. */ solid?: boolean };
const win = (u: number, w = 1.35): Gap => ({ u, w, y0: 1, y1: 3.75 }), gate = (u: number, w: number, arch?: number): Gap => ({ u, w, y0: .06, y1: 3.75, gate: true, arch });
const BAYS: Record<number, Bay> = {
  1118684890: { wall: 'limeDark', trim: 'limeDark', plinth: 'limeDark', leaf: 'shutter', roof: 9.3, solid: true, gaps: [win(2.1), gate(6.65, 3)] },
  864134020: { wall: 'limeDark', trim: 'limeDark', plinth: 'limeDark', leaf: 'limeSmoke', roof: 9.3, solid: true, gaps: [gate(2.05, 3.7), win(5.55), win(8.2)] },
  93381667: { wall: 'limeGrey', trim: 'azulejoBlue', plinth: 'azulejoBlue', leaf: 'shutter', gaps: [win(1.65), gate(4.4, 3.1), win(7.2)] },
  1412442329: { wall: 'limeOld', trim: 'ironGreen', plinth: 'ironGreen', leaf: 'lead', pipe: true, board: true, gaps: [gate(3.1, 2.6), gate(6.85, 2.5)] },
  2078863634: { wall: 'limeOld', trim: 'ironGreen', plinth: 'ironGreen', leaf: 'lead', pipe: true, board: true, gaps: [win(1.75), gate(4.75, 3.4), win(7.6)] },
};
/** The last plot holds two workshops and the end of the two-storey house beside them. */
const OLIVE: Bay = { wall: 'tileGlazed', trim: 'limeSmoke', plinth: 'limeSand', leaf: 'limeSmoke', board: true, gaps: [win(1.8, 2), gate(4.8, 3.2), win(7.6, 1.8)] };
const CREAM: Bay = { wall: 'limeOld', trim: 'limeSmoke', plinth: 'limeOld', leaf: 'rust', gaps: [{ ...gate(1.75, 1.75) }, gate(4.95, 2.3, .55), { ...gate(8, 1.6) }] };
/** Over the pavement: moulding, gutter between two gables, top of a gable. */
const BAND = 4.6, VALLEY = 5.15, APEX = 7.55, PARTY = 4.75;

const surveyed = (h: House) => {
  const p = PLOTS[h.seed], r = h.outline;
  return p && r && (!p[2] || r.length === p[2]) && r[0][0] === p[0] && r[0][1] === p[1] ? r : null;
};
const middle = (r: P[]): P => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
const long = ([a, b]: Line) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** 1900, behind the workshops: a shed under two ridges that has lost its roof, m over the sea. The walls off the laser of 2024; without a roof on
 * the air photos of 2021, 2024 and 2025 (ticket 1087). No photograph has its walls from the ground: they are left blind. */
const SHELL = { floor: 21.3, eaves: 26.4, apex: 29, side: 26.1 };
export const isArnadoRuin = (h: House) => !!surveyed(h) && h.front?.from === 2026 && (!!BAYS[h.seed] || h.seed === EAST || h.seed === REAR || h.seed === YARD);
/** 4066 keeps tiles over a part of its yard only: no fitted roof may close it again. */
export const isArnadoShell = (h: Pick<House, 'seed'>) => h.seed === REAR;
/** Upper and lower lights of the press, metres from its east end; the three in the middle stand apart from the rest. */
const PRESS_BAYS = [2.7, 6.5, 10.6, 16.3, 20.5, 24.7, 31.1, 35.4, 39.6];
const pressRing = (r: P[]): P[] => { const { at, l } = plan(r); return [r[0], r[1], at(l, 15.9), at(17, 15.9), at(17, 52.6), at(0, 52.6)]; };

export function arnadoPlot(h: House): House {
  const r = surveyed(h);
  if (!r || h.front || h.streetWalls || h.lidar?.compound) return h;
  const c = middle(r), edge = (i: number): Line => [r[i], r[(i + 1) % r.length]];
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], groups: number[][], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups, ...more } });
  const blank: HouseFront = { from: 2026, bare: true, ground: '-', rows: [], roof: 'eaves', sides: Object.fromEntries(r.map((_, i) => [i, { ground: '-', rows: [] }])) };
  if (BAYS[h.seed] || h.seed === REAR || h.seed === EAST) {
    const y = h.seed === REAR ? 21 : h.floor, l = long(edge(0)), k = (APEX - VALLEY) / (l / 2), { pitch } = plan(r);
    return { ...h, floors: 1, front: blank, lidar: h.seed === EAST ? { eaves: y + VALLEY, ridge: y + APEX } : roof(y + VALLEY, y + APEX, [pitch(y + VALLEY, 0, k), pitch(y + VALLEY + k * l, 0, -k)], [[0, 1]]) };
  }
  if (h.seed === YARD) return { ...h, floors: 1, front: blank, lidar: { eaves: SHELL.eaves, ridge: SHELL.apex } };
  switch (h.seed) {
    // One sheet that climbs from the yard to the back walls of the workshops.
    case SHED: return { ...h, floors: 1, floor: 19.4, front: { ...blank, wall: 'limeSmoke', band: 'limeSmoke' }, lidar: roof(22.3, 25.8, [rise(r[0], edge(1), c, 22.3, .25)], [[0]], { finish: 'gravel' }) };
    // Coimbra Editora: a wing along the street and one along the lane, the yard behind is a building site.
    case PRESS: {
      const ring = pressRing(r), { pitch } = plan(r), west = pitch(39.24, 0, -.527);
      return { ...h, outline: ring, floors: 2, front: { from: 2026, bare: true, wall: 'white', band: 'white', plinth: 'white', ground: '-', rows: ['-'], roof: 'eaves', sides: Object.fromEntries(ring.map((_, i) => [i, { ground: '-', rows: ['-'] }])) },
        lidar: roof(30, 34.4, [pitch(30.31, .539), pitch(38.72, -.543), pitch(29.76, 0, .524), west], [[0, 1, 2], [0, 2, 3]], {
          // Grey sheets on the yard side of the lane wing
          caps: [{ ring: turned([plan(r).at(8.95, 8.6), plan(r).at(8.95, 52.5), plan(r).at(16.95, 52.5), plan(r).at(16.95, 15.9)]), plane: [west[0], west[1], west[2] + .06], finish: 'slate' }] }) };
    }
    // White, two storeys on a raised base, a deep rusty edge round the roof.
    case RESIDENCE: {
      const ring = inset(r, r.map(() => 1)), bare = { ground: '-', rows: ['-'] }; // (the street side and its west end are drawn in arnadoTrim)
      return { ...h, outline: ring, floors: 2, front: { from: 2026, bare: true, wall: 'white', band: 'white', plinth: 'white', frame: 'timberWorn', pane: 'casement', roof: 'eaves', raisedBase: 1, ground: '-', rows: ['-'], sides: { 1: bare } } };
    }
    // Four strips of white sheet with a sunk middle.
    case WHITE: {
      const up = r.map((_, i) => rise(r[0], edge(i), c, 24.02, .33)), down = r.map((_, i) => rise(r[0], edge(i), c, 26.66, -.33));
      return { ...h, lidar: roof(24, 25.4, [...up, ...down, [0, 0, 24.05]], [...r.map((_, i) => [0, 1, 2, 3, 4 + i]), [0, 1, 2, 3, 8]], { finish: 'white' }) };
    }
    case LONG: { const { pitch } = plan(r); return { ...h, lidar: roof(25.7, 29.5, [pitch(26.83, .38), pitch(32.455, -.39)], [[0, 1]], { finish: 'slate' }) }; }
    // No house of three storeys: a flat-roofed hut in the park.
    case KIOSK: {
      const { box } = plan(r), b = box(5, 10.7, 1, 6.5);
      return { ...h, outline: b, at: [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2], w: long([b[0], b[1]]), d: long([b[1], b[2]]), floors: 1, floor: 21.5, foot: 21.3, lidar: { eaves: 24.35, ridge: 24.35, compound: { finish: 'gravel', slopes: [[0, 0, 24.35]], groups: [[0]] } },
        front: { ...blank, sides: Object.fromEntries(b.map((_, i) => [i, { ground: '-', rows: [] }])), wall: 'limeSmoke', band: 'limeSmoke' } };
    }
    case FLAT: { const e: Line = [[-727.3, -333.1], [-721.8, -324.5]]; return { ...h, lidar: roof(24.75, 25.13, [rise(r[0], e, c, 25.12, -.034)], [[0]], { finish: 'red' }) }; }
  }
  return h;
}

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type Face = ReturnType<typeof facade>;

/** One upright wall with its holes cut through, seen from both sides. */
function cut(kit: MeshKit, f: Face, shape: [number, number][], holes: [number, number][][], thick: number, material: string) {
  const loops = [shape, ...holes].map(l => l.map(([u, y]) => new Vector2(u, y))), all = loops.flat(), faces = ShapeUtils.triangulateShape(loops[0], loops.slice(1)), back = f.out.clone().negate();
  kit.material = material;
  for (const [a, b, c] of faces) {
    kit.tri(f.at(all[a].x, all[a].y, 0), f.at(all[b].x, all[b].y, 0), f.at(all[c].x, all[c].y, 0), f.out);
    kit.tri(f.at(all[a].x, all[a].y, -thick), f.at(all[b].x, all[b].y, -thick), f.at(all[c].x, all[c].y, -thick), back);
  }
  loops.forEach((loop, n) => {
    const turn = ShapeUtils.area(loop) > 0 ? 1 : -1, s = n ? -turn : turn;
    loop.forEach((p, i) => {
      const q = loop[(i + 1) % loop.length], du = (q.y - p.y) * s, dy = (p.x - q.x) * s, o = f.at(du, dy, 0).sub(f.at(0, 0, 0));
      kit.quad(f.at(p.x, p.y, 0), f.at(q.x, q.y, 0), f.at(q.x, q.y, -thick), f.at(p.x, p.y, -thick), o);
    });
  });
}
const round = (u: number, y: number, r: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => [u + r * Math.cos(i * 2 * Math.PI / n), y + r * Math.sin(i * 2 * Math.PI / n)]);
const gable = (u0: number, u1: number, y0: number, base: number, apex = APEX): [number, number][] => [[u0, y0], [u1, y0], [u1, base + VALLEY], [(u0 + u1) / 2, base + apex], [u0, base + VALLEY]];

/** The front of one workshop: gable with a round light, gates, barred windows, painted verge and plinth. */
function front(kit: MeshKit, f: Face, u0: number, u1: number, base: number, foot: number, bay: Bay, detail: Detail) {
  const m = (u0 + u1) / 2, T = .4, eye = base + 6.05;
  const hole = (g: Gap): [number, number][] => {
    const a = u0 + g.u - g.w / 2, b = u0 + g.u + g.w / 2, lo = base + g.y0, hi = base + g.y1;
    if (!g.arch) return [[a, lo], [b, lo], [b, hi], [a, hi]];
    return [[a, lo], [b, lo], ...Array.from({ length: 7 }, (_, i): [number, number] => { const t = i / 6; return [b + (a - b) * t, hi - g.arch! + g.arch! * Math.sin(Math.PI * t)]; })];
  };
  cut(kit, f, gable(u0, u1, foot, base), [...bay.gaps.map(hole), round(m, eye, .42, detail === 2 ? 6 : 12)], T, bay.wall);
  if (detail === 2) return;
  kit.material = bay.trim;
  // Verge along both slopes, moulding under the gable, ring of the round light
  for (const s of [-1, 1]) {
    const a = s < 0 ? u0 : u1, p = (u: number, y: number, d: number) => f.at(u, base + y, d);
    kit.quad(p(a, VALLEY - .24, .05), p(m, APEX - .24, .05), p(m, APEX + .05, .05), p(a, VALLEY + .05, .05), f.out);
    kit.quad(p(a, VALLEY + .05, .05), p(m, APEX + .05, .05), p(m, APEX + .05, -T), p(a, VALLEY + .05, -T), UP);
    kit.quad(p(a, VALLEY - .24, .05), p(m, APEX - .24, .05), p(m, APEX - .24, 0), p(a, VALLEY - .24, 0), DOWN);
  }
  f.block(u0, u1, base + BAND, base + BAND + .16, 0, .09);
  const ring = round(m, eye, .42, 12), rim = round(m, eye, .58, 12);
  ring.forEach((p, i) => { const j = (i + 1) % 12; kit.quad(f.at(...p, .04), f.at(...ring[j], .04), f.at(...rim[j], .04), f.at(...rim[i], .04), f.out); });
  // Plinth between the openings that reach the ground
  kit.material = bay.plinth;
  let from = u0;
  for (const g of bay.gaps.filter(g => g.gate)) { f.block(from, u0 + g.u - g.w / 2, foot, base + .8, 0, .03); from = u0 + g.u + g.w / 2; }
  if (u1 - from > .05) f.block(from, u1, foot, base + .8, 0, .03);
  if (bay.pipe) { kit.material = bay.trim; f.block(u0 + .1, u0 + .22, foot, base + VALLEY - .2, 0, .13); }
  // The empty board over the gates
  if (bay.board) { kit.material = 'limeSand'; f.block(m - 2.4, m + 2.4, base + 3.98, base + 4.42, 0, .07); }
  for (const g of bay.gaps) {
    const a = u0 + g.u - g.w / 2, b = u0 + g.u + g.w / 2, lo = base + g.y0, hi = base + g.y1, d = -.2;
    kit.material = 'stoneOld';
    for (const [p, q] of [[a - .14, a], [b, b + .14]]) f.block(p, q, lo, hi, 0, .035);
    if (!g.arch) f.block(a - .14, b + .14, hi, hi + .16, 0, .035);
    if (!g.gate) f.block(a - .14, b + .14, lo - .12, lo, 0, .06);
    // Leaves below, a grid without glass above
    const shut = g.gate && bay.solid, end = hi - (g.arch ?? 0), top = shut ? end : lo + (hi - lo) * (g.gate ? .68 : .42);
    kit.material = bay.leaf; f.block(a, b, lo, top, d - .03, d); f.panel(a, b, lo, top, d);
    kit.quad(f.at(b, lo, d - .03), f.at(a, lo, d - .03), f.at(a, top, d - .03), f.at(b, top, d - .03), f.out.clone().negate());
    if (shut) { if (detail === 0) for (let i = 1, k = Math.round(g.w / .22); i < k; i++) { const u = a + (b - a) * i / k; f.block(u - .03, u + .03, lo, top, d, d + .03); } continue; }
    kit.material = 'iron';
    const n = Math.max(3, Math.round(g.w / (detail ? .8 : .42))), rows = detail ? 1 : g.gate ? 3 : 4;
    for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; f.block(u - .015, u + .015, top, end, d - .03, d); }
    for (let i = 1; i <= rows; i++) { const y = top + (end - top) * i / rows; f.block(a, b, y - .03, y, d - .03, d); }
    if (detail === 0 && g.gate) for (let i = 1; i < 4; i++) { const u = a + (b - a) * i / 4; f.block(u - .02, u + .02, lo, top, d, d + .02); }
  }
}

/** Two tiled slopes from `d0` to `d1` metres behind the street wall, with their undersides. */
function tiles(kit: MeshKit, f: Face, u0: number, u1: number, base: number, d0: number, d1: number) {
  const m = (u0 + u1) / 2;
  for (const a of [u0, u1]) {
    const q = (dy: number) => [f.at(a, base + VALLEY + .1 + dy, -d0), f.at(m, base + APEX + .1 + dy, -d0), f.at(m, base + APEX + .1 + dy, -d1), f.at(a, base + VALLEY + .1 + dy, -d1)] as const;
    kit.material = 'tile'; kit.quad(...q(0), UP);
    kit.material = 'timberWorn'; kit.quad(...q(-.14), DOWN);
    const [t, o, p, s] = q(0), [t1, o1, p1, s1] = q(-.14); kit.quad(s, p, p1, s1, f.out.clone().negate()); kit.quad(t, o, o1, t1, f.out); kit.quad(t, s, s1, t1, t.clone().sub(o).setY(0));
  }
}

/** The workshops: fronts on Rua do Arnado, bare party walls and what is left of the roofs. */
export function arnadoRuin(kit: MeshKit, h: House, detail: Detail) {
  const r = surveyed(h)!, save = kit.material, foot = h.foot - .6, base = h.seed === REAR ? 21 : h.floor;
  const wall = (i: number) => { const [x, z] = r[i], [u, v] = r[(i + 1) % r.length], l = Math.hypot(u - x, v - z); return { l, f: facade(kit, x, z, (z - v) / l, (u - x) / l) }; };
  const { l, f } = wall(0);
  const level = (u0: number, u1: number, d0: number, d1: number, y: number, m: string) => { kit.material = m; kit.quad(f.at(u0, y, -d0), f.at(u1, y, -d0), f.at(u1, y, -d1), f.at(u0, y, -d1), UP); };
  /** Party wall along the depth of the plot, its top stepped where the roof has gone. */
  const party = (u: number, d0: number, d1: number, top: number, m = 'limeSmoke') => { kit.material = m; f.block(u - .16, u + .16, foot, top, -d1, -d0); kit.quad(f.at(u - .16, foot, -d1), f.at(u + .16, foot, -d1), f.at(u + .16, top, -d1), f.at(u - .16, top, -d1), f.out.clone().negate()); };
  const rear = (u0: number, u1: number, d: number, apex = APEX) => { const s = facade(kit, f.at(0, 0, -d).x, f.at(0, 0, -d).z, f.out.x, f.out.z); cut(kit, s, gable(u0, u1, foot, base, apex), [], .3, 'limeSmoke'); };
  if (h.seed === YARD) {
    const { floor, eaves, apex, side } = SHELL, T = .35, D = (wall(1).l + wall(3).l) / 2, low = h.foot - 1.5, s = facade(kit, f.at(0, 0, -D + T).x, f.at(0, 0, -D + T).z, f.out.x, f.out.z);
    for (const face of [f, s]) cut(kit, face, [[0, low], [l, low], [l, eaves], [l * .75, apex], [l / 2, eaves], [l / 4, apex], [0, eaves]], [], T, 'limeSmoke');
    for (const u of [T / 2, l - T / 2]) f.block(u - T / 2, u + T / 2, low, side, -D + T, -T);
    level(T, l - T, T, D - T, floor, 'rubbleDark');
    // A pale bare patch in the middle; the fallen tiles and beams lie in the corner towards the shed
    const sheet = (m: string, ring: readonly (readonly [number, number, number])[], [cu, cd, cy]: readonly [number, number, number]) => {
      kit.material = m; ring.forEach(([u, d, y], i) => { const [q, e, w] = ring[(i + 1) % ring.length]; kit.tri(f.at(u, floor + y, -d), f.at(q, floor + w, -e), f.at(cu, floor + cy, -cd), UP); });
    };
    sheet('gravel', [[3.2, 8.9, .03], [5.2, 6.4, .03], [9.4, 4.1, .03], [12.2, 5, .03], [14.6, 6.6, .03], [12.6, 9.3, .03], [7.6, 9.9, .03]], [9, 7.2, .05]);
    sheet('tileOld', [[T, T, .25], [8.6, T, .02], [9.2, 2.6, .02], [6.4, 4.9, .02], [3.4, 6.6, .02], [2.4, 9.6, .02], [T, 10.2, .05]], [2.6, 2.9, .5]);
    if (detail === 0) {
      kit.material = 'timberWorn';
      for (const [u, d, q, e] of [[1.1, 4.6, 5.6, 2], [1.5, 1.6, 6.9, 3.1], [2.6, 5.6, 4.3, 1.1]] as const) {
        const a = f.at(u, floor + .42, -d), b = f.at(q, floor + .34, -e), len = Math.hypot(b.x - a.x, b.z - a.z), beam = facade(kit, a.x, a.z, -(b.z - a.z) / len, (b.x - a.x) / len);
        beam.block(0, len, floor + .3, floor + .52, -.09, .09);
      }
    }
  } else if (h.seed === REAR) {
    // Behind the first workshop: walls all round, tiles only over the part next to it. The plot is taken from its south wall.
    const s = facade(kit, r[1][0], r[1][1], (r[1][1] - r[2][1]) / long([r[1], r[2]]), (r[2][0] - r[1][0]) / long([r[1], r[2]])), L = long([r[1], r[2]]), D = long([r[0], r[1]]);
    kit.material = 'limeSmoke';
    for (const u of [.16, L - .16]) { s.block(u - .16, u + .16, foot, base + PARTY + .3, -D, 0); kit.quad(s.at(u - .16, foot, -D), s.at(u + .16, foot, -D), s.at(u + .16, base + PARTY + .3, -D), s.at(u - .16, base + PARTY + .3, -D), s.out.clone().negate()); }
    const b = facade(kit, s.at(0, 0, -D + .3).x, s.at(0, 0, -D + .3).z, s.out.x, s.out.z);
    cut(kit, b, gable(0, L, foot, base), [], .3, 'limeSmoke');
    tiles(kit, s, 0, L, base, 0, 5);
    kit.material = 'rubbleDark'; kit.quad(s.at(0, h.foot + .3, 0), s.at(L, h.foot + .3, 0), s.at(L, h.foot + .3, -D), s.at(0, h.foot + .3, -D), UP);
  } else if (h.seed === EAST) {
    const a = 9.75, b = 19.05, d = wall(1).l, D = wall(5).l;
    front(kit, f, 0, a, base, foot, OLIVE, detail); front(kit, f, a, b, base, foot, CREAM, detail);
    party(.16, 15, D - .3, base + PARTY - .1); party(a, .4, D - .3, base + PARTY + .4, 'limeOld');
    rear(0, a - .16, D - .3); rear(a, b, d - .3, 6.2);
    level(0, a, .3, D, h.foot + .3, 'rubbleDark'); level(a, b, .3, d, h.foot + .3, 'rubbleDark'); level(a + 1.2, b - 1, 4.5, 12.5, h.foot + .55, 'concrete');
    // The end of the white two-storey house next door
    const top = 31.3, over = 31.95;
    kit.material = 'limeOld'; f.panel(b, l, foot, top, 0);
    const side = [f.at(b, foot, 0), f.at(b, foot, -d), f.at(b, top, -d), f.at(b, top, 0)] as const; kit.quad(...side, f.at(-1, 0, 0).sub(f.at(0, 0, 0)));
    kit.quad(f.at(b, foot, -d), f.at(l, foot, -d), f.at(l, over, -d), f.at(b, top, -d), f.out.clone().negate());
    kit.tri(f.at(b, top, 0), f.at(l, top, 0), f.at(l, over, 0), f.out);
    kit.quad(f.at(l, foot, 0), f.at(l, foot, -d), f.at(l, over, -d), f.at(l, over, 0), f.at(1, 0, 0).sub(f.at(0, 0, 0)));
    kit.material = 'tile'; kit.quad(f.at(b - .3, top - .02, .3), f.at(l, over + .08, .3), f.at(l, over + .08, -d), f.at(b - .3, top - .02, -d), UP);
    kit.quad(f.at(b - .3, top - .14, .3), f.at(l, over - .04, .3), f.at(l, over - .04, -d), f.at(b - .3, top - .14, -d), DOWN);
    for (const [z, out] of [[.3, f.out], [-d, f.out.clone().negate()]] as const) kit.quad(f.at(b - .3, top - .02, z), f.at(l, over + .08, z), f.at(l, over - .04, z), f.at(b - .3, top - .14, z), out);
    kit.quad(f.at(b - .3, top - .02, .3), f.at(b - .3, top - .02, -d), f.at(b - .3, top - .14, -d), f.at(b - .3, top - .14, .3), f.at(-1, 0, 0).sub(f.at(0, 0, 0)));
    if (detail < 2) for (const [y0, y1] of [[25.95, 28.1], [23.6, 24.3]]) {
      kit.material = 'stoneOld'; f.block(b + .75, b + 2.75, y0 - .14, y1 + .14, 0, .04); kit.material = 'dark'; f.panel(b + .9, b + 2.6, y0, y1, .05);
      kit.material = 'timberWorn'; for (const u of [.9, 1.75, 2.6]) f.block(b + u - .03, b + u + .03, y0, y1, .04, .07);
    }
    if (detail < 2) { kit.material = 'limeSmoke'; f.block(b, l, base + BAND, base + BAND + .16, 0, .09); f.block(b, l, top - .35, top - .15, 0, .09); }
  } else {
    const bay = BAYS[h.seed], D = (wall(1).l + wall(3).l) / 2;
    front(kit, f, 0, l, base, foot, bay, detail);
    party(.16, .4, D - .3, base + PARTY);
    // The wall towards the last plot stands only at the back
    if (h.seed === 2078863634) party(l - .16, 17, D - .3, base + PARTY);
    rear(0, l, D - .3);
    if (bay.roof) tiles(kit, f, 0, l, base, .1, bay.roof);
    level(0, l, .3, D, h.foot + .3, 'rubbleDark');
  }
  kit.material = save;
}

/** The stack of the residence: metres along the street wall, behind it, top. */
const STACK = [10.5, 2.5, 31.9];

/** Tripled steel lights of the press between stone posts; the rusty edge of the residence. */
export function arnadoTrim(kit: MeshKit, h: House, detail: Detail) {
  if (h.front?.from !== 2026 || (h.seed !== PRESS && h.seed !== RESIDENCE) || !h.outline) return;
  const r = h.outline, save = kit.material;
  const wall = (i: number) => { const [x, z] = r[i], [u, v] = r[(i + 1) % r.length], l = Math.hypot(u - x, v - z); return { l, f: facade(kit, x, z, (z - v) / l, (u - x) / l) }; };
  /** A band round the wall with its own back, for the eye that looks over the roof. */
  const band = (f: Face, u0: number, u1: number, y0: number, y1: number, deep: number) => { f.block(u0, u1, y0, y1, 0, deep); kit.quad(f.at(u0, y0, 0), f.at(u1, y0, 0), f.at(u1, y1, 0), f.at(u0, y1, 0), f.out.clone().negate()); };
  if (h.seed === RESIDENCE) {
    kit.material = 'rust';
    r.forEach((_, i) => { const { l, f } = wall(i); band(f, -1, l + 1, 28.35, 28.95, 1); kit.material = 'tile'; for (const way of [UP, DOWN]) kit.quad(f.at(-1, 28.97, 1), f.at(l + 1, 28.97, 1), f.at(l, 29.4, 0), f.at(0, 29.4, 0), way); kit.material = 'rust'; });
    if (detail < 2) {
      const pane = (f: Face, u: number, w: number, y0: number, y1: number, blind = false) => {
        kit.material = 'timberWorn'; f.block(u - w / 2 - .05, u + w / 2 + .05, y0 - .1, y0, 0, .08); f.block(u - w / 2, u + w / 2, y0, y1, 0, .03);
        kit.material = blind ? 'limeSmoke' : 'glass'; f.panel(u - w / 2 + .05, u + w / 2 - .05, y0 + .05, y1 - .05, .04);
        if (w > .8 && !blind) { kit.material = 'timberWorn'; f.block(u - .03, u + .03, y0, y1, .03, .07); }
      };
      const shut = (f: Face, u: number, w: number, y1: number) => { kit.material = 'limeSmoke'; f.panel(u - w / 2, u + w / 2, 22.5, y1, .012); };
      const street = wall(0).f, west = wall(1).f;
      pane(street, 5.2, 1.15, 26.05, 27.25, true); pane(street, 7.7, .42, 26.65, 27.25); pane(street, 9.5, 1.15, 26.05, 27.25, true); pane(street, 12.56, .42, 26.65, 27.25); pane(street, 14.95, 1.17, 26.05, 27.25);
      for (const [u, w] of [[2.95, 1.16], [5.2, 1.16], [7.3, 1.2], [9.45, 1.2], [12.8, 1.2], [14.1, .83], [15.55, .5]]) shut(street, u, w, 23.75);
      pane(west, 4, .4, 26.6, 27.2); shut(west, 4, .45, 23.6);
      kit.material = 'white'; street.block(8.3, 8.42, 21.4, 28.35, 0, .12);
    }
    // White stack with a slab on top, behind the street slope
    { const { f } = wall(0), box = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => { f.block(u0, u1, y0, y1, d0, d1); kit.quad(f.at(u1, y0, d0), f.at(u0, y0, d0), f.at(u0, y1, d0), f.at(u1, y1, d0), f.out.clone().negate()); };
      kit.material = 'white'; box(STACK[0] - .5, STACK[0] + .5, 29.3, STACK[2], -STACK[1] - .35, -STACK[1] + .35); kit.material = 'limeSmoke'; box(STACK[0] - .6, STACK[0] + .6, STACK[2] + .12, STACK[2] + .24, -STACK[1] - .45, -STACK[1] + .45); }
    kit.material = save; return;
  }
  const lights = (f: Face, u: number, w: number, y0: number, y1: number) => {
    const a = u - w / 2, b = u + w / 2, s = .16, open = (w - 2 * s) / 3;
    kit.material = 'limeWarm'; f.block(a - .18, b + .18, y1, y1 + .16, 0, .09); f.block(a - .18, b + .18, y0 - .16, y0, 0, .12);
    for (const p of [a - .14, a + open, b - open - s, b]) f.block(p, p + (p === a - .14 || p === b ? .14 : s), y0, y1, 0, .07);
    kit.material = 'glass'; for (let i = 0; i < 3; i++) f.panel(a + i * (open + s), a + i * (open + s) + open, y0, y1, .012);
    if (detail) return;
    kit.material = 'ironGreen';
    for (let i = 0; i < 3; i++) { const p = a + i * (open + s); for (const q of [p, p + open - .04]) f.block(q, q + .04, y0, y1, .01, .04); for (let k = 0; k <= 4; k++) { const y = y0 + (y1 - y0 - .04) * k / 4; f.block(p, p + open, y, y + .04, .01, .04); } }
  };
  const base = 21.1, both = (f: Face, u: number, w: number) => { lights(f, u, w, base + 2.2, base + 4.15); lights(f, u, w, base + 5.55, base + 7.65); };
  const pier = (f: Face, u: number) => { if (detail < 2) { kit.material = 'white'; f.block(u - .22, u + .22, h.foot - .3, 29.75, 0, .1); } };
  const street = wall(0);
  PRESS_BAYS.forEach((u, i) => {
    const w = 2.5;
    if (i === 4) {
      lights(street.f, u, w, base + 5.55, base + 7.65);
      // The door, its head level with the windows: green leaves with a grid of glass above
      kit.material = 'limeWarm'; street.f.block(u - 1.3, u + 1.3, base - .1, base + 4.31, 0, .07); kit.material = 'doorGreen'; street.f.panel(u - 1.1, u + 1.1, base, base + 4.15, .08);
      if (detail < 2) {
        kit.material = 'glass'; street.f.panel(u - 1, u + 1, base + 3.05, base + 4.05, .09);
        kit.material = 'doorGreen'; for (let k = 1; k < 8; k++) { const at = u - 1 + k * .25, t = k === 4 ? .05 : .02; street.f.block(at - t, at + t, base + 3.05, base + 4.05, .09, .12); } street.f.block(u - 1, u + 1, base + 3.52, base + 3.57, .09, .12);
      }
    } else both(street.f, u, w);
    if (i && i !== 4 && i !== 5) pier(street.f, (PRESS_BAYS[i - 1] + u) / 2);
  });
  // The lane, the same step; the two sides of the yard repeat it by analogy
  for (const [edge, n] of [[5, 12], [3, 9], [2, 6]]) { const { l, f } = wall(edge); for (let i = 0; i < n; i++) { both(f, l * (i + .5) / n, 2.5); if (i && edge === 5) pier(f, l * i / n); } }
  const west = wall(1).f; lights(west, 12.2, 2, base + 5.55, base + 7.65);
  kit.material = 'limeSmoke'; for (const i of [0, 5]) { const { l, f } = wall(i); band(f, 0, l, 29.72, 29.95, .22); }
  kit.material = save;
}
