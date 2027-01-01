import type { Builder } from '../build.ts';
import type { Monument, P } from '../city.ts';
import { facade, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// The house over the head of the old church of Santa Justa, on Terreiro da Erva, till it was taken down to its vaults.
// Plan, roof and heights: the measured survey of its remains (2005, gaps1-665), laid on the outline of today's map at its two northern corners, good to
// some 0.4 m. Alvaro Eliseu's painting of 1932 (portugal-233) has the same front with the arch, the same two windows and the same long slope, and besides
// them the great flue at the arch, of which the survey shows only the foot. Dossier: sites/coimbra-timeline/dossiers/terreiro-da-erva-house/README.md

type P2 = readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), WALL = 'white';
/** Metres of the town from the survey's sheet, in pixels of its 1300 px copy: the plan of the ground floor; the plan of the roof stands 884 px to the right. */
const town = (x: number, y: number): P => [-422.2 + (x - 163) / 19.6, -335.4 + (y - 55) / 19.6];
const at = (x: number, y: number) => town(85 + x * .28158, 40 + y * .28158);
/** Corners of the walls, round from the north-west: the front with the arch, the step, the low rooms to the south, the street. */
const PLAN = {
  nw: at(260, 120), step: at(225, 447), out: at(172, 435), sw: at(145, 795), low: at(100, 1030), joint: at(237, 1062), se: at(470, 1168),
  mid: at(622, 960), se2: at(840, 652), bend: at(715, 575), ne: at(772, 185), inner: at(362, 802),
};
export const ERVA_OUTLINE: P[] = [PLAN.nw, PLAN.step, PLAN.out, PLAN.sw, PLAN.low, PLAN.joint, PLAN.se, PLAN.mid, PLAN.se2, PLAN.bend, PLAN.ne];
const EAVES = 6.55, RIDGE = 8.27, CREST = 2.36, LOW = 7.58;
/** The slope of the front's top edge to the right of the ridge, `u` metres from the north corner. */
const slope = (u: number) => u < CREST ? EAVES + (RIDGE - EAVES) * u / CREST : RIDGE - (u - CREST) * .238;

type Hole = { u: number; half: number; y0: number; y1: number; stone?: number; bars?: readonly [number, number]; back?: string };
/** A square window or a door: a hole near by, a pane laid on farther off. */
function holes(f: Facade, u0: number, u1: number, y0: number, y1: number, list: readonly Hole[], detail: Detail) {
  const { kit } = f;
  kit.material = WALL;
  if (detail) f.panel(u0, u1, y0, y1, 0);
  else f.wall(u0, u1, y0, y1, list.map((o) => ({ u: o.u, half: o.half, y0: o.y0, spring: o.y1, rise: 0 })), 1, { depth: .16, reveal: WALL });
  for (const o of list) {
    const d = detail ? .06 : -.15, [l, r] = [o.u - o.half, o.u + o.half];
    kit.material = o.back ?? 'glass'; f.panel(l, r, o.y0, o.y1, d);
    if (detail) continue;
    if (o.stone) {
      kit.material = 'stone';
      for (const [a, b, p, q] of [[l - o.stone, l, o.y0, o.y1], [r, r + o.stone, o.y0, o.y1], [l - o.stone, r + o.stone, o.y1, o.y1 + o.stone], ...(o.y0 > .3 ? [[l - o.stone, r + o.stone, o.y0 - o.stone, o.y0]] : [])]) f.panel(a, b, p, q, .03);
    }
    if (!o.bars) continue;
    kit.material = 'shutter';
    const [nx, ny] = o.bars, e = d + .015;
    for (let i = 0; i <= nx; i++) { const u = l + (r - l) * i / nx, w = i % nx ? .02 : .05; f.panel(Math.max(l, u - w), Math.min(r, u + w), o.y0, o.y1, e); }
    for (let i = 0; i <= ny; i++) { const y = o.y0 + (o.y1 - o.y0) * i / ny, w = i % ny ? .02 : .05; f.panel(l, r, Math.max(o.y0, y - w), Math.min(o.y1, y + w), e); }
  }
}

const ervaHouse: Builder = (kit: MeshKit, it: Monument, ground, detail) => {
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  const own = ([x, z]: readonly [number, number]): P2 => { const dx = x - it.at[0], dz = z - it.at[1]; return [dx * oz - dz * ox, dx * ox + dz * oz]; };
  const c = Object.fromEntries(Object.entries(PLAN).map(([k, p]) => [k, own(p)])) as Record<keyof typeof PLAN, P2>;
  const roof = (x: number, y: number, h: number) => { const [u, w] = own(town(x, y)); return v3(u, h, w); };
  const foot = Math.min(0, ...Object.values(c).map(([x, z]) => ground(x, z))) - 1;
  /** The face from `p` to `q`, left to right as seen from outside. */
  const face = (p: P2, q: P2) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { f: facade(kit, p[0], p[1], -(q[1] - p[1]) / l, (q[0] - p[0]) / l), l }; };
  /** The wall over its level top: a fan under the line of the roof. */
  const gable = (f: Facade, y: number, u0: number, u1: number, line: readonly P2[]) => { kit.material = WALL; kit.fan([f.at(u0, y, 0), f.at(u1, y, 0), ...line.map(([u, h]) => f.at(u, h, 0))], f.out); };

  // the front to the square: the arch of the church, closed behind, and two windows over it
  const west = face(c.nw, c.step), f = west.f, n = detail === 0 ? 14 : 6, arch = { u: 2.645, half: 2.06, y0: 0, spring: .74, rise: 2.38 }, end = west.l;
  kit.material = WALL;
  if (foot < 0) f.panel(0, end, foot, 0, 0);
  f.wall(0, end, 0, 4.4, [arch], n, { depth: .45, reveal: 'stone', back: WALL });
  if (detail < 2) { kit.material = 'stone'; f.surround({ ...arch, half: arch.half - .2, rise: arch.rise - .2 }, .2, .05, n); }
  kit.material = 'timberDark'; f.fill({ u: 1.84, half: .68, y0: 0, spring: 1.45, rise: .68 }, -.42, detail === 0 ? 8 : 3);
  kit.material = 'shutter'; f.panel(1.2, 2.48, 0, 1.42, -.39);
  holes(f, 0, end, 4.4, EAVES, [{ u: 1.19, half: .3, y0: 5.04, y1: 6.07, bars: [2, 2] }, { u: 2.77, half: .2, y0: 5.14, y1: 5.8 }], detail);
  gable(f, EAVES, 0, end, [[end, slope(end)], [CREST, RIDGE]]);
  // the wall steps out to the south of the arch
  const step = face(c.step, c.out), south = face(c.out, c.sw), deep = step.l;
  kit.material = WALL;
  step.f.panel(0, deep, foot, slope(end), 0);
  const last = slope(end + south.l);
  south.f.panel(0, south.l, foot, 2.8, 0);
  holes(south.f, 0, south.l, 2.8, last, [{ u: 3.2, half: .17, y0: 3.05, y1: 3.5 }], detail); // the painting has it, the survey no longer
  kit.material = WALL;
  kit.tri(south.f.at(0, last, 0), south.f.at(south.l, last, 0), south.f.at(0, slope(end), 0), f.out);

  // the great flue on the front: narrow over the roof, below the windows it spreads like a bell and dies away on the back of the arch (painting);
  // to the right its foot rises in a curve from the arch to the corner of the step (survey)
  const d = deep - .04, NECK = 4.6, put = (u: number, y: number, w: number) => f.at(u, y, w), cheek = (p: P2, q: P2, dp: number, dq: number, lean: number) => kit.quad(put(...p, 0), put(...q, 0), put(...q, dq), put(...p, dp), put(lean, 0, 0).sub(put(0, 0, 0)));
  kit.quad(put(3.12, NECK, d), put(4.42, NECK, d), put(4.3, 8.45, d), put(3.2, 8.45, d), f.out);
  cheek([3.12, NECK], [3.2, 8.45], d, d, -1); cheek([4.42, NECK], [4.3, 8.45], d, d, 1);
  const R = (arch.half ** 2 + arch.rise ** 2) / (2 * arch.half), cu = arch.u + arch.half - R, round = [8, 4, 2][detail], rows = [6, 3, 1][detail];
  const spread: P2[] = [];
  for (let i = 0; i <= round; i++) { const t = (76 - 49.3 * i / round) * Math.PI / 180; spread.push([cu + R * Math.cos(t), arch.spring + R * Math.sin(t)]); }
  if (detail < 2) spread.push([4.56, 2.42]); spread.push([end, 3.06]);
  const m = spread.length - 1, bend = (a: number, b: number, c2: number, t: number) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c2;
  const skin = (k: number, r: number): [P2, number] => { const [bu, by] = spread[k], tu = 3.12 + 1.3 * k / m, t = r / rows; return [[bend(tu, tu, bu, t), bend(NECK, by + .4 * (NECK - by), by, t)], bend(d, d, .05, t)]; };
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < m; k++) { const [a, da] = skin(k, r + 1), [b, db] = skin(k + 1, r + 1), [p, dp] = skin(k + 1, r), [q, dq] = skin(k, r); kit.quad(put(...a, da), put(...b, db), put(...p, dp), put(...q, dq), f.out); }
    for (const [k, lean] of [[0, -1], [m, 1]] as const) { const [p, dp] = skin(k, r + 1), [q, dq] = skin(k, r); cheek(p, q, dp, dq, lean); }
  }
  // over the roof it has a back too
  kit.quad(f.at(3.2, 7.6, 0), f.at(4.3, 7.6, 0), f.at(4.3, 8.45, 0), f.at(3.2, 8.45, 0), f.out.clone().negate());
  kit.material = 'tile';
  const tip = f.at(3.75, 8.8, d / 2), rim = [f.at(3.1, 8.42, -.08), f.at(4.4, 8.42, -.08), f.at(4.4, 8.42, d + .08), f.at(3.1, 8.42, d + .08)];
  for (const [i, p] of rim.entries()) { const q = rim[(i + 1) % 4]; kit.tri(p, q, tip, p.clone().add(q).multiplyScalar(.5).sub(f.at(3.75, 8.3, d / 2))); }

  // north: a blind wall, the upper floor standing out over it
  const north = face(c.ne, c.nw);
  kit.material = WALL;
  north.f.panel(0, north.l, foot, EAVES, 0);
  north.f.block(.3, north.l - .12, 3.86, EAVES - .1, 0, .66);

  // the street behind
  const east = face(c.bend, c.ne), wing = face(c.se2, c.bend);
  kit.material = WALL; east.f.panel(0, east.l, foot, 2, 0); wing.f.panel(0, wing.l, foot, 0, 0);
  holes(east.f, 0, east.l, 2, 3.6, [{ u: east.l - 2.7, half: .32, y0: 2.2, y1: 2.92 }], detail);
  holes(east.f, 0, east.l, 3.6, EAVES, [{ u: east.l - 4.19, half: .47, y0: 5.1, y1: 6.2, stone: .18, bars: [4, 4] }, { u: east.l - 1.55, half: .5, y0: 5.1, y1: 6.2, stone: .18, bars: [4, 4] }], detail);
  const door = Math.min(1.06, wing.l / 2);
  holes(wing.f, 0, wing.l, 0, 2.5, [{ u: door, half: .5, y0: 0, y1: 1.86, stone: .14, back: 'timber' }], detail);
  holes(wing.f, 0, wing.l, 2.5, 4.8, [{ u: door + .2, half: .48, y0: 3.12, y1: 4.18, bars: [2, 3] }], detail);
  holes(wing.f, 0, wing.l, 4.8, EAVES, [{ u: door + .2, half: .5, y0: 5.36, y1: 6.45, bars: [2, 3] }], detail);
  const party = face(c.mid, c.se2);
  kit.material = WALL; party.f.panel(0, party.l, foot, EAVES, 0);
  gable(party.f, EAVES, 0, party.l, [[party.l * .654, LOW]]);
  // over the low rooms
  const back = face(c.sw, c.inner), slant = face(c.inner, c.mid);
  holes(back.f, 0, back.l, 2, last, [{ u: 2.17, half: .84, y0: 5.42, y1: 6.2, bars: [4, 1] }], detail);
  holes(slant.f, 0, slant.l, 3.2, last, [{ u: .95, half: .37, y0: 5.4, y1: 6.1, bars: [2, 1] }], detail);

  // the low rooms: a lean-to on the square, a taller one behind it
  const lean = face(c.sw, c.low), side = face(c.low, c.joint), tall = face(c.joint, c.se), over = face(c.inner, c.joint), rear = face(c.se, c.mid);
  kit.material = WALL; lean.f.panel(0, lean.l, foot, 0, 0); side.f.panel(0, side.l, foot, 2.36, 0); tall.f.panel(0, tall.l, foot, 0, 0); rear.f.panel(0, rear.l, foot, 5.7, 0);
  holes(lean.f, 0, lean.l, 0, 2.36, [{ u: 1.6, half: .41, y0: 0, y1: 1.87, stone: .13, back: 'timber' }], detail);
  gable(side.f, 2.36, 0, side.l, [[side.l, 3.3]]);
  holes(tall.f, 0, tall.l, 0, 4.47, [{ u: 1.3, half: .4, y0: .8, y1: 1.9, bars: [4, 5] }], detail);
  gable(tall.f, 4.47, 0, tall.l, [[tall.l, 5.7]]);
  holes(over.f, 0, over.l, 3.2, 4.47, [{ u: 1.58, half: .36, y0: 3.55, y1: 4.3, bars: [2, 1] }], detail);

  // roofs; an eave has its edge and its soffit
  const plane = (points: readonly ReturnType<typeof v3>[]) => { kit.material = 'tile'; for (let i = 1; i + 1 < points.length; i++) kit.tri(points[0], points[i], points[i + 1], UP); };
  const eave = (p: ReturnType<typeof v3>, q: ReturnType<typeof v3>, i: P2, j: P2) => {
    const lower = (r: ReturnType<typeof v3>) => v3(r.x, r.y - .12, r.z), mid = p.clone().add(q).multiplyScalar(.5), out = v3(mid.x - (i[0] + j[0]) / 2, 0, mid.z - (i[1] + j[1]) / 2);
    kit.material = 'tile'; kit.quad(p, q, lower(q), lower(p), out);
    kit.material = 'timber'; kit.quad(lower(p), lower(q), v3(j[0], q.y - .1, j[1]), v3(i[0], p.y - .1, i[1]), DOWN);
  };
  const edge = (g: Facade, u: number, h: number, o = .3) => g.at(u, h + .04, o);
  const crest = roof(223, 130, RIDGE + .04), knee = roof(213, 187, LOW + .04), tail = roof(305, 250, LOW + .04);
  const w0 = edge(f, CREST, RIDGE), nw = edge(f, -.98, EAVES - .12), ne = roof(313, 78, EAVES - .08), se = roof(296, 197, EAVES), e2 = roof(327, 215, EAVES);
  const k1 = edge(f, end, slope(end)), k2 = edge(south.f, 0, slope(end)), k3 = edge(south.f, south.l + .3, last - .06), k4 = roof(188, 280, last), k5 = roof(262, 317, last);
  plane([nw, ne, crest, w0]);
  plane([ne, se, knee, crest]);
  plane([crest, w0, k1, k2, k3, k4, knee]);
  plane([knee, se, e2, tail]); plane([knee, tail, k5, k4]);
  const crown = f.at(CREST, 0, 0), top: P2 = [crown.x, crown.z];
  eave(nw, w0, c.nw, top); eave(w0, k1, top, c.step); eave(k2, k3, c.out, c.sw);
  eave(nw, ne, c.nw, c.ne); eave(ne, se, c.ne, c.bend); eave(se, e2, c.bend, c.se2); eave(k3, k4, c.sw, c.inner); eave(k4, k5, c.inner, c.mid);
  const l1 = edge(lean.f, 0, 2.3, .25), l2 = edge(lean.f, lean.l, 2.3, .25), l3 = edge(side.f, side.l, 3.3, .1), l4 = v3(c.inner[0], 3.34, c.inner[1]);
  plane([l1, l2, l3, l4]); eave(l1, l2, c.sw, c.low);
  const t1 = edge(over.f, 0, 4.42, .2), t2 = edge(over.f, over.l, 4.42, .2), t3 = edge(tall.f, tall.l, 5.7, .1), t4 = v3(c.mid[0], 5.74, c.mid[1]);
  plane([t1, t2, t3, t4]); eave(t1, t2, c.inner, c.joint);

  // the wide chimney on the long slope, with a row of vents under its lid
  const box = [[137, 180], [148.5, 178.5], [152, 206], [140.5, 207.5]].map(([x, y]) => own(town(x, y)));
  kit.material = 'limeOld';
  for (const [i, p] of box.entries()) {
    const q = box[(i + 1) % 4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], mid = [(box[0][0] + box[2][0]) / 2, (box[0][1] + box[2][1]) / 2], out = v3(m[0] - mid[0], 0, m[1] - mid[1]).normalize();
    kit.quad(v3(p[0], 6.6, p[1]), v3(q[0], 6.6, q[1]), v3(q[0], 8.32, q[1]), v3(p[0], 8.32, p[1]), out);
    const wide = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (detail || wide < 1) continue;
    kit.material = 'timberDark';
    for (let v = 0; v < 5; v++) {
      const s = (t: number, y: number) => v3(p[0] + (q[0] - p[0]) * t + out.x * .02, y, p[1] + (q[1] - p[1]) * t + out.z * .02), t = .14 + v * .18;
      kit.quad(s(t - .045, 7.95), s(t + .045, 7.95), s(t + .045, 8.15), s(t - .045, 8.15), out);
    }
    kit.material = 'limeOld';
  }
  kit.material = 'tile';
  kit.quad(...(box.map(([x, z]) => v3(x, 8.33, z)) as [ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>]), UP);
};

export const ERVA_KINDS: Record<string, Builder> = { ervaHouse };
