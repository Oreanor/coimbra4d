import type { Builder } from '../build.ts';
import { UP, v3 } from './medievalKit.ts';
import { shield } from './cruzCarving.ts';
import { facade } from './medievalKit.ts';
import { bellGable, flight, hole, hood, orders, pierced, tiled, under, type Box, type Hole } from './medievalParts.ts';

// The chapel of the Holy Spirit in the valley below the Olivais, 1372 to about 1912.
//   TOLD: a plain, poor chapel, two shields side by side over its door, a spring rising inside (Gasco, Castro 1867, Vasconcelos 1932: 'portal brasonado', a doorway with arms).
//   MEASURED: the place, the axis, the nave of 15 m, the narrower east part with its corners cut, under one ridge: the roof of the house it was made into (laser survey of 2024).
//     A man who lived there says the main walls are the chapel's and that part of a stone arch is left.
//   GUESSED: that the east part is the old chancel; the height, the pointed door of one plain order, the windows, the bell, the lime. No picture is known. The shields are left smooth.
// The frame: the door looks west, up the lane, z = 0 is its wall; x runs south, uphill; y = 0 is the sill.
// Everything: sites/coimbra-timeline/dossiers/ermida-do-espirito-santo.md

export const ERMIDA = { at: [2019.12, -1212.89], turn: 259, floor: 111.6, size: [8, 22.7, 6.4] } as const;
const EAVES = 5;
/** The nave's length. The chancel: its middle to the north of the nave's, half its breadth, where its corners are cut, half its end wall. */
export const NAVE = 15, CHANCEL = { x: -0.2, half: 3.2, cut: 20, end: 1.7 } as const;

const espiritoErmida: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, W = w / 2, body: Box = [-W, -NAVE, W, 0], foot = under(ground, [-W, -d, W, 0]), wall = year >= 1700 ? 'white' : 'limeWarm', late = year >= 1600;
  const front = facade(kit, 0, 0, 0, 1), door = hole(0, 1.9, 0, 3.05, 1.35), slit = (u: number): Hole => hole(u, late ? 0.6 : 0.32, 3.2, 4.3, late ? 0 : 0.2);
  kit.material = wall;
  // the doorway: one plain arch of stone
  if (detail === 0) front.wall(-W, W, foot, EAVES, [door], 10); else front.panel(-W, W, foot, EAVES, 0);
  orders(front, door, 1, 0.24, 0.03, detail, { ring: 'stoneOld', shade: 'stoneDark', shaft: null, back: 'door' });
  hood(front, door, 0.36, 0.04, detail, 'stoneOld', true);
  kit.material = wall;
  // the hill stands against the south side; that wall has its windows high
  pierced(facade(kit, W, -NAVE / 2, 1, 0), -NAVE / 2, NAVE / 2, foot, EAVES, [[slit(-3.4), slit(3.4)]], detail);
  pierced(facade(kit, -W, -NAVE / 2, -1, 0), -NAVE / 2, NAVE / 2, foot, EAVES, [[slit(-3.4), slit(3.4)]], detail);
  facade(kit, 0, -NAVE, 0, -1).panel(-W, W, foot, EAVES, 0);
  tiled(kit, body, EAVES, h, 'z', detail, { wall, tile: 'tileOld', over: 0.3 });
  // the chancel under the same ridge, its slopes as steep: its eaves lie the higher the narrower it is
  const { x: cx, half, cut, end } = CHANCEL, steep = (h - EAVES) / W, eaves = h - half * steep, plan = [[-half, -NAVE], [-half, -cut], [-end, -d], [end, -d], [half, -cut], [half, -NAVE]] as const;
  const wide = plan.map(([x, z], i) => [x + Math.sign(x) * (i === 2 || i === 3 ? 0.12 : 0.3), z - (i === 2 || i === 3 ? 0.3 : i === 1 || i === 4 ? 0.12 : 0)] as const), low = eaves - 0.3 * steep;
  const top = (z: number) => v3(cx, h - 0.02, z), peak = top(-cut + 0.4);
  for (let i = 0; i < 5; i++) {
    const [p, q] = [plan[i], plan[i + 1]], [a, b] = [wide[i], wide[i + 1]], n = v3(-(q[1] - p[1]), 0, q[0] - p[0]).normalize(), out = n.clone().negate(), long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (out.x * (p[0] + q[0]) + out.z * (p[1] + q[1] + NAVE + cut) < 0) out.negate();
    kit.material = wall;
    pierced(facade(kit, cx + (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, out.x, out.z), -long / 2, long / 2, foot, eaves, i === 0 || i === 4 ? [[slit(0)]] : [], detail);
    // (it starts half a metre under the end of the nave's roof)
    const A = v3(cx + a[0], low, i === 0 ? -NAVE + 0.5 : a[1]), B = v3(cx + b[0], low, i === 4 ? -NAVE + 0.5 : b[1]), lift = v3(0, 0.14, 0), A2 = A.clone().add(lift), B2 = B.clone().add(lift);
    kit.material = 'tileOld';
    if (i === 0) kit.quad(A2, B2, peak, top(-NAVE + 0.5), UP); else if (i === 4) kit.quad(A2, B2, top(-NAVE + 0.5), peak, UP); else kit.tri(A2, B2, peak, UP);
    if (detail < 2) { kit.quad(A, B, B2, A2, out); kit.material = wall; kit.quad(A, B, v3(cx + q[0], low, q[1]), v3(cx + p[0], low, p[1]), v3(0, -1, 0)); }
  }
  if (detail < 2) {
    // the arms of the king and of the queen, side by side
    for (const s of [-1, 1]) {
      kit.material = 'stoneOld'; front.block(s * 0.5 - 0.4, s * 0.5 + 0.4, 3.45, 4.5, 0, 0.06);
      if (!detail) { kit.material = 'stone'; shield(front, s * 0.5, 4.38, 0.6, 0.78, 0.06, 0.15); }
    }
    kit.material = 'stoneOld'; for (const s of [-1, 1]) front.block(Math.min(s * W, s * (W - 0.45)), Math.max(s * W, s * (W - 0.45)), foot, EAVES - 0.16, 0, 0.05);
    flight(front, 0, 1.15, 0, ground, detail);
  }
  kit.material = wall; bellGable(facade(kit, 0, 0.13, 0, 1), 0, 1.3, h - 0.28, 1.35, detail);
};

export const ERMIDA_KINDS: Record<string, Builder> = { espiritoErmida };
