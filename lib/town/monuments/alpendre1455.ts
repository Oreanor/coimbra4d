import type { Builder } from '../build.ts';
import { boxFaces, v3 } from './medievalKit.ts';
import { flat, hole, leanTo, pierced, under, type Box } from './medievalParts.ts';

/**
 * The town's shed on the Praça, let in 1455 with the room made in it: sites/coimbra-timeline/dossiers/praca-shops-1139/README.md. The deed gives "a wall of stone and lime with posts on it",
 * running straight up to the houses of the late Martim Afonso, a street on another side, the square before it, and no right to build farther out than the house beside it. In the room lived the
 * barber Álvaro Fernandes. The frame looks east to the square, that neighbour is at −x, the street at +x. Sizes, the roof of one slope and where the room is are guesses.
 */
const WALL = 0.95, LOW = 2.5, ROOM = 2.5, WAY = 1.5, THICK = 0.21, EAVES = LOW + 0.22, OVER = 0.4, SIDE = 0.16;
/** So far its wall and its roof run on into the wall of the neighbour, m. */
const LEAN = 0.1;
export const alpendre1455: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], foot = under(ground, b), L = b[0], R = b[2], front = -d + ROOM, UP = v3(0, 1, 0), rise = (z: number) => EAVES + (h - EAVES) * -z / d, top = (z: number) => rise(z) - 0.03;
  // the room behind: rough walls, a door and a window to the shed
  kit.material = 'rough';
  for (const [i, { f, half }] of boxFaces(kit, L, -d, R, front).entries()) {
    if (i === 0) {
      const light = hole(-0.95, 0.5, 1.15, 1.75, 0), door = hole(0.75, 0.96, 0, 1.95, 0);
      pierced(f, -half, half, foot, top(front), [[light, door]], detail, { depth: 0.2, reveal: 'rough', back: detail > 1 ? 'timberWorn' : 'dark' });
      // a door of boards and a shutter, both on two ledges
      if (detail < 2) for (const [o, n] of [[light, 3], [door, 5]] as const) {
        const a = o.u - o.half, each = 2 * o.half / n, high = o.spring;
        kit.material = 'timberWorn'; for (let k = 0; k < n; k++) f.block(a + k * each + 0.006, a + (k + 1) * each - 0.006, o.y0 + 0.015, high - 0.01, -0.17, -0.13);
        kit.material = 'timber'; for (const t of [0.16, 0.8]) { const y = o.y0 + (high - o.y0) * t; f.block(a + 0.03, a + 2 * o.half - 0.03, y, y + 0.09, -0.13, -0.1); }
      }
      kit.material = 'rough'; continue;
    }
    f.panel(-half, half, foot, i === 2 ? top(-d) : top(front), 0);
    if (i !== 2) { const x = i === 1 ? R : L; kit.tri(v3(x, top(front), front), v3(x, top(front), -d), v3(x, top(-d), -d), v3(i === 1 ? 1 : -1, 0, 0)); }
  }
  // trodden earth between the walls
  kit.material = 'earth'; flat(kit, [L, front, R, 0], 0);
  // the wall of stone and lime: across the front from the neighbour's house, and along the street; the way in is by the corner between them
  const coped = (x: number, z: number, hx: number, hz: number) => { kit.material = 'rough'; kit.box(x, z, foot, WALL - 0.1, hx, hz, [false, true]); kit.material = 'slabWorn'; kit.box(x, z, WALL - 0.1, WALL, hx + 0.03, hz + 0.03, [true, true]); };
  const end = R - WAY - 0.3, side = R - THICK;
  coped(side, front / 2 - 0.03, THICK, -front / 2 + 0.03); coped((L - LEAN + end) / 2, -THICK, (end - L + LEAN) / 2, THICK);
  // posts on it; a plate over the front, another along the street
  kit.material = 'timber';
  const post = (x: number, z: number, high: number) => kit.box(x, z, WALL, high, 0.085, 0.085, [false, false]);
  for (const x of [L + 0.12, (L + end) / 2 - 0.06, end - 0.12, side]) post(x, -THICK, LOW);
  post(side, front / 2, rise(front / 2) - 0.12);
  kit.box(0, -THICK, LOW, LOW + 0.18, w / 2, 0.1, [true, true]);
  if (detail < 2) {
    kit.beam(v3(side, LOW + 0.09, -THICK), v3(side, rise(front) - 0.17, front), 0.16, 0.16, UP);
    if (!detail) for (let i = 1; i <= 5; i++) { const x = L + w * i / 6; kit.beam(v3(x, rise(0) - 0.14, 0), v3(x, rise(front) - 0.14, front), 0.1, 0.12, UP); }
  }
  // tiles on boards, out over the front and over the street
  const roof: Box = [L - LEAN, -d, R + SIDE, 0], z1 = OVER;
  leanTo(kit, roof, 'f', EAVES, h, detail, { over: OVER, wall: 'timber', tile: 'tileOld', ends: false });
  kit.material = 'timber';
  for (const [x, n] of [[roof[0], -1], [roof[2], 1]] as const) kit.quad(v3(x, rise(z1), z1), v3(x, h, -d), v3(x, h - 0.09, -d), v3(x, rise(z1) - 0.09, z1), v3(n, 0, 0));
  kit.quad(v3(roof[0], rise(0) - 0.09, 0), v3(roof[2], rise(0) - 0.09, 0), v3(roof[2], h - 0.09, -d), v3(roof[0], h - 0.09, -d), v3(0, -1, 0));
  kit.quad(v3(roof[0], h, -d), v3(roof[2], h, -d), v3(roof[2], h - 0.09, -d), v3(roof[0], h - 0.09, -d), v3(0, 0, -1));
};
