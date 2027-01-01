import type { Builder } from '../build.ts';
import { facade, front, v3, window, type Row, type Skin } from './modernParts.ts';
import { gabledHall, stack, track } from './worksHall.ts';

// The town's tram works in Rua da Alegria: shed for eleven cars, workshops and power house of 1910.
// Plan: sheet 16 of the coloured town plan of 1934, which draws every ridge, over the same plan in lines.
// Fronts, heights and the stack: an undated photograph of the first years (uc-14026, fig. 17), measured
// by the widths on the plan, good to about half a metre for the halls and three metres for the stack.
// The round foot of the stack is on the plan of 1934 too. Guesses: backs and flanks, the annex, the store.
//
// Frame: the south-western corner of the power house 0, x along its front, z out to the yard, floor 22.2.

const WHITE: Skin = { wall: 'white', trim: 'limeGrey', roof: 'tileOld' };
const BOARDS: Skin = { wall: 'limeOld', trim: 'limeGrey', roof: 'tileOld' };
const arched = (y: number, h: number, w: number, more: Partial<Row> = {}): Row => window(y, h, w, { rise: w * 0.8, frame: 0.2, ...more });
export const SHED = { x: [-15.1, -2.4], z: [-16.6, 28.4], eaves: 6.1, top: 10.6 } as const;
export const STACK = { x: 27, z: 13.3, top: 37, r: 1.6 } as const;

export const tramDepot: Builder = (kit, it, ground, detail) => {
  if (it.id === 'tram-depot-store') {
    // its own frame: middle of the end to the south
    gabledHall(kit, { x: [-5.15, 5.15], z: [-26.2, 0], eaves: 5.6, top: 7.9, front: [{ y: 0, t: 3.2, w: 1.5, back: 'door', frame: 0.2 }], dress: { n: 1 }, left: [window(2.6, 1.6, 0.6, { frame: 0.16, bars: [2, 3] })], sides: { step: 4.4 } }, WHITE, ground, detail);
    return;
  }
  // the shed: four arches to the yard, open; the cars go in on four tracks
  const { x: [x0, x1], z: [z0, z1], eaves: e, top } = SHED, w = x1 - x0, bay = w / 4, foot = -0.8;
  gabledHall(kit, { x: [x0, x1], z: [z0, z1], eaves: e, top, front: false, left: [window(3, 1.7, 0.7, { frame: 0.12, bars: [2, 3] })], right: [window(2.4, 2.2, 0.8, { frame: 0, bars: [3, 3] })], sides: { step: 4.5 } }, BOARDS, ground, detail);
  const arc = [7, 4, 2][detail], spring = 5.3, rise = 0.75, post = 0.13;
  const both = [1, -1] as const, m = (x0 + x1) / 2;
  kit.material = BOARDS.wall;
  for (const s of both) { const z = z1 - (s < 0 ? 0.15 : 0); kit.tri(v3(x0, e, z), v3(x1, e, z), v3(m, top, z), v3(0, 0, s)); }
  for (let i = 0; i < 4; i++) {
    const a = x0 + bay * i, b = a + bay;
    for (let j = 0; j < arc; j++) {
      const at = (t: number) => { const u = a + post + (bay - 2 * post) * t; return [u, spring + rise * Math.sin(Math.PI * t)] as const; }, p = at(j / arc), q = at((j + 1) / arc);
      for (const s of both) { const z = z1 - (s < 0 ? 0.15 : 0); kit.material = BOARDS.wall; kit.quad(v3(p[0], p[1], z), v3(q[0], q[1], z), v3(q[0], e, z), v3(p[0], e, z), v3(0, 0, s)); }
      kit.material = BOARDS.trim; kit.quad(v3(p[0], p[1], z1), v3(q[0], q[1], z1), v3(q[0], q[1], z1 - 0.15), v3(p[0], p[1], z1 - 0.15), v3(0, -1, 0));
    }
    for (const u of i === 3 ? [a, b] : [a]) {
      const c = Math.min(Math.max(u, x0 + post), x1 - post);
      kit.material = 'limeGrey';
      for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) { const o = v3(nx, 0, nz), t = v3(nz, 0, -nx), y0 = foot, k = (s: number, y: number) => v3(c + o.x * post + t.x * post * s, y, z1 - post + o.z * post + t.z * post * s); kit.quad(k(-1, y0), k(1, y0), k(1, e), k(-1, e), o); }
    }
  }
  // inside: walls, the floor of beaten earth, tie beams
  kit.material = 'timberPale';
  kit.quad(v3(x0 + 0.26, foot, z0), v3(x0 + 0.26, foot, z1 - 0.15), v3(x0 + 0.26, e, z1 - 0.15), v3(x0 + 0.26, e, z0), v3(1, 0, 0));
  kit.quad(v3(x1 - 0.26, foot, z0), v3(x1 - 0.26, foot, z1 - 0.15), v3(x1 - 0.26, e, z1 - 0.15), v3(x1 - 0.26, e, z0), v3(-1, 0, 0));
  kit.quad(v3(x0, foot, z0 + 0.1), v3(x1, foot, z0 + 0.1), v3(x1, e, z0 + 0.1), v3(x0, e, z0 + 0.1), v3(0, 0, 1));
  kit.tri(v3(x0, e, z0 + 0.1), v3(x1, e, z0 + 0.1), v3(m, top, z0 + 0.1), v3(0, 0, 1));
  kit.material = 'timberDark'; const k = (top - e) / (w / 2);
  kit.quad(v3(x0, e - 0.06, z0), v3(x0, e - 0.06, z1), v3(m, top - 0.06, z1), v3(m, top - 0.06, z0), v3(k, -1, 0)); kit.quad(v3(x1, e - 0.06, z0), v3(x1, e - 0.06, z1), v3(m, top - 0.06, z1), v3(m, top - 0.06, z0), v3(-k, -1, 0));
  if (detail === 0) for (let z = z1 - 5; z > z0 + 2; z -= 5) kit.beam(v3(x0, e, z), v3(x1, e, z), 0.18, 0.26, v3(0, 1, 0), [false, false]);
  if (detail < 2) {
    // posts on the long wall to the yard, as on the photograph
    kit.material = 'timberWorn';
    const r = facade(kit, x1, (z0 + z1) / 2, 1, 0), half = (z1 - z0) / 2;
    for (let i = 0; i <= 10; i++) { const u = -half + 0.1 + i * (2 * half - 0.2) / 10; r.block(u - 0.1, u + 0.1, -0.2, e - 0.1, 0, 0.08); }
  }

  // workshops and power house, three gables in a row
  const light = arched(1.4, 2.6, 0.85, { bars: [4, 5] }), blind = arched(1.4, 2.4, 0.72, { back: 'limeAsh' });
  gabledHall(kit, { x: [0, 9.6], z: [-18.1, 0], eaves: 5.5, top: 7.9, bays: [[blind], [arched(0.1, 3.4, 1.1, { back: 'door' })], [blind]], dress: { land: () => -1 }, right: false, left: [arched(1.5, 2.2, 0.7)], sides: { step: 4.5 }, free: [true, false], over: 0.2 }, WHITE, ground, detail);
  gabledHall(kit, { x: [9.6, 21.8], z: [-24.4, 0], eaves: 7.9, top: 11.7, bays: [[light], [arched(0.1, 3.9, 1.5, { bars: [6, 6] })], [light]], dress: { land: () => -1 }, free: [false, false], over: 0.2 }, WHITE, ground, detail);
  gabledHall(kit, { x: [21.8, 35.8], z: [-20.5, 0], eaves: 7.9, top: 11.4, front: [light], dress: { n: 4, land: () => -1, hide: (u) => u > -3.2 }, left: false, free: [false, true], over: 0.2 }, WHITE, ground, detail);
  if (detail < 2) for (const [x, y] of [[15.7, 9.5], [28.8, 9.4]] as const) { // an oval light in each of the two high gables
    const o = facade(kit, x, 0, 0, 1);
    for (const [m2, r2, d] of [['limeGrey', 0.75, 0.05], ['glass', 0.55, 0.08]] as const) { kit.material = m2; kit.fan(Array.from({ length: 12 }, (_, i) => o.at(Math.cos(i * Math.PI / 6) * r2 * 1.3, y + Math.sin(i * Math.PI / 6) * r2 * 0.8, d)), v3(0, 0, 1)); }
  }
  // the lantern over the small hall, a lean-to on the hill's side
  if (detail < 2) gabledHall(kit, { x: [5.6, 8.2], z: [-13, -4], eaves: 7.4, top: 8.1, over: 0.1 }, WHITE, () => 7.4, 2);
  kit.material = WHITE.roof; kit.quad(v3(35.8, 7.4, -17), v3(38.3, 6.3, -17), v3(38.3, 6.3, 0), v3(35.8, 7.4, 0), v3(0.4, 1, 0));
  front(facade(kit, 38.3, -8.5, 1, 0), -8.5, 8.5, -1, 6.3, [], WHITE, detail); front(facade(kit, 37.05, -17, 0, -1), -1.25, 1.25, -1, 6.3, [], WHITE, detail);
  kit.material = WHITE.wall; kit.tri(v3(35.8, 6.3, -17), v3(38.3, 6.3, -17), v3(35.8, 7.4, -17), v3(0, 0, -1));
  // (its end to the yard, seen over the annex)
  kit.quad(v3(35.8, -1, 0), v3(38.3, -1, 0), v3(38.3, 6.3, 0), v3(35.8, 6.3, 0), v3(0, 0, 1)); kit.tri(v3(35.8, 6.3, 0), v3(38.3, 6.3, 0), v3(35.8, 7.4, 0), v3(0, 0, 1));
  // the annex before the third gable: a hipped roof on the plan
  { const a = 25.9, b = 38.3, d = 7, y = 4.1, t = 6.1, land = { cellar: false, land: ground };
    front(facade(kit, (a + b) / 2, d, 0, 1), -(b - a) / 2, (b - a) / 2, -1, y, [window(1.4, 1.6, 0.6, { frame: 0.16, bars: [2, 3] })], WHITE, detail, { ...land, step: 3 });
    front(facade(kit, a, d / 2, -1, 0), -d / 2, d / 2, -1, y, [{ y: 0.05, t: 2.5, w: 0.65, back: 'door', frame: 0.16 }], WHITE, detail, { ...land, land: () => -1, n: 1 });
    front(facade(kit, b, d / 2, 1, 0), -d / 2, d / 2, -1, y, [], WHITE, detail);
    const o = 0.3, r0 = v3(a + 3, t, 3.4), r1 = v3(b - 3, t, 3.4), A = v3(a - o, y, d + o), B = v3(b + o, y, d + o), C = v3(b + o, y, 0), D = v3(a - o, y, 0);
    kit.material = WHITE.roof; kit.quad(A, B, r1, r0, v3(0, 1, 0.5)); kit.quad(C, D, r0, r1, v3(0, 1, -0.5)); kit.tri(D, A, r0, v3(-0.6, 1, 0)); kit.tri(B, C, r1, v3(0.6, 1, 0));
  }
  stack(kit, STACK.x, STACK.z, ground(STACK.x, STACK.z) - 0.5, STACK.top, STACK.r, detail);
  // four tracks out of the shed run together towards the river avenue; a siding passes the stack
  const g = (x: number, z: number) => ground(x, z);
  for (let i = 0; i < 4; i++) track(kit, [[x0 + bay * (i + 0.5), z1 - 6], [x0 + bay * (i + 0.5), z1 + 1], [-9.6 + i * 1.1, 46], [-12.2 + i * 0.25, 62]], g, detail);
  track(kit, [[26.6, 4 + 3.5], [21.5, 10], [16.9, 15.3], [16.7, 45.7], [10.3, 59.7]], g, detail);
};
export const TRAM_KINDS: Record<string, Builder> = { tramDepot };
