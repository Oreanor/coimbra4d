import type { Builder } from '../build.ts';
import { edge, facade, latin, turned, v3, type Facade } from './medievalKit.ts';
import { corbels, flight, hole, hood, orders, parapet, pierced, props, string, tiled, under, wing, type Hole, type P2 } from './medievalParts.ts';
import type { Detail, MeshKit } from '../build.ts';

// The church of São Cristóvão, pulled down in 1858-59. Plan and front off A. Mariz's plate for A. Filipe Simões, about 1870 (commons-74), the plan scaled
// to the volume's 16 x 29 m: inside that gives the 58 by 115 palms of the old descriptions. Heights by the front's own width, the forepart 6.6 m wide, over the
// ground before it. Its battlements had fallen when it was drawn; Simões and França (2015, p. 56) have them, and their shape here is the Old Cathedral's.
// x along the front, north at the left; z outward. Dossier: sites/coimbra-timeline/dossiers/sao-cristovao-church/README.md

const HALF = 7.55, FORE = 3.3, SET = -1.1, EAST = -22, CHAPELS = -26.3, WALK = 11.3, HIGH = 13, BUTT = 10.2, SILL = .55, WALL = 'stoneOld';
/** The buttresses of the long sides, their middles, and the bays between. */
const PROPS = [-21.49, -16.5, -11.7, -6.9], BAYS = [-19.25, -14.1, -9.3, -4.6];
/** The chancel's five sides, from the plan. */
const APSE: P2[] = [[-3.6, CHAPELS], [-2.75, -28.05], [-1, -29], [1, -29], [2.75, -28.05], [3.6, CHAPELS]];
const ANNEX = [-14.5, -22.4, -HALF, -10.6] as const; // the plan has -10.2: the house before it stands there

/** A wall's face with battlements over it. */
function crowned(f: Facade, a: number, b: number, y: number, detail: Detail) { f.kit.material = WALL; parapet(f, a, b, y, .35, detail, { w: .8, gap: .65, h: .85, thick: .5, peak: .3 }); }

function box(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, cap: number) {
  // a buttress that stands free on three sides, sloped off at its head
  const c = [v3(x0, y0, z1), v3(x1, y0, z1), v3(x1, y0, z0), v3(x0, y0, z0)], up = (p: typeof c[0], y: number) => v3(p.x, y, p.z), m = v3((x0 + x1) / 2, 0, (z0 + z1) / 2);
  for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; kit.quad(p, q, up(q, y1), up(p, y1), v3((p.x + q.x) / 2 - m.x, 0, (p.z + q.z) / 2 - m.z)); kit.tri(up(p, y1), up(q, y1), v3(m.x, y1 + cap, m.z), v3((p.x + q.x) / 2 - m.x, 1, (p.z + q.z) / 2 - m.z)); }
}

function front(kit: MeshKit, foot: number, late: boolean, detail: Detail) {
  const n = detail ? 5 : 12, back = facade(kit, 0, SET, 0, 1), f = facade(kit, 0, 0, 0, 1);
  for (const s of [-1, 1]) {
    const slits = [[...(late && s < 0 ? [hole(s * 4.7, .5, 3.7, 5.1, 0)] : [])], [hole(s * 4.7, .4, 7.9, 9.5)]];
    kit.material = WALL;
    pierced(back, s < 0 ? -HALF : FORE, s < 0 ? -FORE : HALF, foot, WALK, slits, detail, { back: 'dark', trim: 'stone', w: .12, depth: .35 });
    crowned(back, s < 0 ? -HALF : FORE, s < 0 ? -FORE : HALF, WALK, detail);
    kit.material = WALL; box(kit, s < 0 ? -8 : 6.4, -2.7, s < 0 ? -6.4 : 8, -.6, foot, BUTT, .45);
    facade(kit, s * FORE, SET / 2, s, 0).panel(SET / 2, -SET / 2, foot, WALK, 0);
  }
  // the forepart: a deep stepped door, a shelf on corbels, a great window over it
  const door: Hole = { u: 0, half: 2.47, y0: SILL, spring: 5.4, rise: 2.47 }, light: Hole = { u: 0, half: 1.12, y0: 9.5, spring: 11.6, rise: 1.12 };
  kit.material = WALL;
  if (detail) { f.panel(-FORE, FORE, foot, HIGH, 0); }
  else { f.wall(-FORE, FORE, foot, 9.2, [door], n); f.wall(-FORE, FORE, 9.2, HIGH, [light], n); }
  orders(f, door, 4, .3, .38, detail, { ring: 'stone', shade: WALL, shaft: 'stone', back: 'door', lintel: 4.1 });
  hood(f, door, .22, .14, detail, 'stone');
  orders(f, light, 2, .3, .2, detail, { ring: 'stone', shade: WALL, shaft: 'stone', back: 'dark' });
  hood(f, light, .16, .1, detail, 'stone');
  corbels(f, -FORE, FORE, 9.2, detail, { m: 'stone', step: .82, h: .55, d: .42, shelf: .3 });
  for (const s of [-1, 1]) string(f, s < 0 ? -FORE : 1.4, s < 0 ? -1.4 : FORE, 11.6, detail, { m: 'stone' });
  if (!detail) {
    // the lamb in its ring over the door, and the doorposts' plinths
    const d = -1.44, r = .52, q = Array.from({ length: 13 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]); kit.material = 'stoneDark';
    for (let i = 0; i < 12; i++) kit.quad(f.at(q[i][0] * r, 5.15 + q[i][1] * r, d), f.at(q[i + 1][0] * r, 5.15 + q[i + 1][1] * r, d), f.at(q[i + 1][0] * r * .8, 5.15 + q[i + 1][1] * r * .8, d), f.at(q[i][0] * r * .8, 5.15 + q[i][1] * r * .8, d), f.out);
  }
  crowned(f, -FORE, FORE, HIGH, detail);
  const deep = 2.2;
  for (const s of [-1, 1]) { const g = facade(kit, s * FORE, -deep / 2, s, 0); kit.material = WALL; g.panel(-deep / 2, deep / 2, WALK - .1, HIGH, 0); crowned(g, -deep / 2, deep / 2, HIGH, detail); }
  const g = facade(kit, 0, -deep, 0, -1); kit.material = WALL; g.panel(-FORE, FORE, WALK - .1, HIGH, 0); crowned(g, -FORE, FORE, HIGH, detail);
  kit.quad(v3(-FORE, HIGH, -deep), v3(FORE, HIGH, -deep), v3(FORE, HIGH, 0), v3(-FORE, HIGH, 0), v3(0, 1, 0));
}

export const saoCristovao: Builder = (kit, it, ground, detail) => {
  const late = it.id === 'sao-cristovao-1740', foot = under(ground, [-8, -29, 8, 0]), mid = (SET + EAST) / 2, half = (SET - EAST) / 2;
  front(kit, foot, late, detail);
  flight(facade(kit, 0, 0, 0, 1), 0, 1.9, SILL, ground, detail, { landing: .35 });
  for (const s of [-1, 1]) {
    const f = facade(kit, s * HALF, mid, s, 0), u = (z: number) => s > 0 ? mid - z : z - mid, inside = (z: number) => late && s < 0 && z < ANNEX[3] && z > ANNEX[1];
    const lights = BAYS.filter((z) => !inside(z) && !(ground(f.at(u(z), 0, .6).x, z) > 5)).map((z) => hole(u(z), .5, 5.9, 8.3)), side = s > 0 ? [hole(u(-14.6), 1.05, .1, 2.5)] : [];
    kit.material = WALL; pierced(f, -half, half, foot, WALK, [side, lights.sort((a, b) => a.u - b.u)], detail, { back: 'dark', trim: 'stone', w: .14, depth: .4 });
    if (side.length && !detail) { kit.material = 'door'; f.fill(side[0], -.3, 6); flight(f, side[0].u, .7, .1, ground, detail, { landing: .5 }); }
    crowned(f, -half, half, WALK, detail); kit.material = WALL;
    props(f, PROPS.filter((z) => !inside(z)).map(u), 1.02, .45, foot, BUTT, detail);
  }
  // the east wall over the chapels, the vaults under one low roof behind the battlements
  const b = facade(kit, 0, EAST, 0, -1); kit.material = WALL; b.panel(-HALF, HALF, foot, WALK, 0); crowned(b, -HALF, HALF, WALK, detail);
  tiled(kit, [-HALF + .5, EAST + .5, HALF - .5, SET - .5], WALK - .15, WALK + 1.35, 'z', detail, { over: 0, wall: WALL });
  // two chapels, round within and straight without; between them the chancel of five sides
  for (const s of [-1, 1]) wing(kit, s < 0 ? [-7.2, CHAPELS, -3.6, EAST + .1] : [3.6, CHAPELS, 7.2, EAST + .1], 6.6, 7.7, ground, detail, { wall: WALL, long: 'z', ends: ['hip', 'open'], faces: s < 0 ? 'lb' : 'rb', windows: 'b', rows: [[2.6, 4.2, .4]], bay: 4, foot, back: 'dark', arched: true, over: .3 });
  const top = 8.8, tip = v3(0, 10.6, CHAPELS), low = (p: P2, k = 1.1) => v3(p[0] * k, top - .04, CHAPELS + (p[1] - CHAPELS) * k - (p[1] < CHAPELS ? .1 : 0));
  for (let i = 0; i + 1 < APSE.length; i++) {
    const { f, half: h } = edge(kit, APSE[i], APSE[i + 1], [0, CHAPELS]); kit.material = WALL;
    pierced(f, -h, h, foot, top, detail < 2 && i % 2 === 0 ? [[hole(0, .5, 3.4, 5.8)]] : [], detail, { back: 'dark', trim: 'stone', w: .14, depth: .35 });
    corbels(f, -h, h, top - .24, detail, { step: .8 });
    kit.material = 'tile'; const p = low(APSE[i]), q = low(APSE[i + 1]); kit.tri(p, q, tip, v3((p.x + q.x) / 2, 1.5, (p.z + q.z) / 2 - CHAPELS));
    kit.material = WALL; kit.quad(p, q, v3(APSE[i + 1][0], top - .04, APSE[i + 1][1]), v3(APSE[i][0], top - .04, APSE[i][1]), v3(0, -1, 0));
    if (i && detail < 2) { const [x, z] = APSE[i]; kit.material = 'stone'; turned(kit, x, z, [[.24, foot], [.24, .5], [.17, .6], [.17, top - .5], [.26, top - .25]], detail ? 4 : 7); }
  }
  for (const s of [-1, 1]) {
    const m = (EAST + CHAPELS) / 2, h = (EAST - CHAPELS) / 2, f = facade(kit, s * 3.6, m, s, 0); kit.material = WALL; f.panel(-h, h, 6, top, 0); corbels(f, -h, h, top - .24, detail, { step: .8 });
    kit.material = 'tile'; kit.quad(v3(s * 3.96, top - .04, CHAPELS), v3(s * 3.96, top - .04, EAST), v3(0, 10.6, EAST), tip, v3(s, 2, 0));
    kit.material = WALL; kit.quad(v3(s * 3.96, top - .04, CHAPELS), v3(s * 3.96, top - .04, EAST), v3(s * 3.6, top - .04, EAST), v3(s * 3.6, top - .04, CHAPELS), v3(0, -1, 0));
  }
  if (!late) return;
  // the bays widened to the north and the sacristy, of the second quarter of the 18th century; a stone cross was set on the roof in those years
  wing(kit, [...ANNEX], 6.4, 8.3, ground, detail, { wall: 'white', long: 'z', ends: ['hip', 'hip'], faces: 'lbf', windows: 'lf', rows: [[3.1, 4.9, .9]], bay: 5.6 });
  if (detail < 2) { kit.material = 'stone'; latin(kit, 0, SET - .9, WALK + 1.3, 2.4, detail); }
};
export const CRISTOVAO_KINDS: Record<string, Builder> = { saoCristovao };
