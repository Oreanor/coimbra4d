import type { Builder } from '../build.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, footOf, highOf, v3, wing, type Box, type Detail, type Skin } from './modernParts.ts';

// Hardy Hislop's gasworks of 1856 between São Tomás and the lane that is now Rua João Machado, and the tram shed of 1928 across that lane.
// Works: the project of 1854 (gaps1-247), Castro's guide of 1867, the view of 1862-68 (coimbra-550), Costa's plan of 1893 (coimbra-27) laid by the
// cloister of São Tomás. Shed: a photograph of the thirties (commons-5). x along the front, z outward. Dossier: sites/coimbra-timeline/dossiers/gasworks.md

const HALF = 16, DEEP = 8.3, END = 6.4;
/** The round tank: its middle and how far its rim lies from it. */
export const TANK = { x: 1.9, z: -31.3, r: 9 }, STACK = 31.68;
/** The north pavilion runs back twice as far as the rest on the view of 1862-68 (the project of 1854 has 16.4 m); the south one is hidden there. */
export const NORTH_END: Box = [HALF - END, -15, HALF, 0];
export const HALL: Box = [-HALF, -DEEP, HALF, 0], LODGE: Box = [-12, -18.8, -6.8, -14.2];
const SKIN: Skin = { wall: 'brickRed', trim: 'stone', roof: 'tile' };

/** The strip of a gable between its triangle and the tiles, which lie higher over the wall than at the eaves. */
export function underTiles(at: (t: number, y: number) => ReturnType<typeof v3>, out: ReturnType<typeof v3>, half: number, eaves: number, rise: number, over: number, quad: (a: ReturnType<typeof v3>, b: ReturnType<typeof v3>, c: ReturnType<typeof v3>, d: ReturnType<typeof v3>, out: ReturnType<typeof v3>) => void) {
  const lift = rise * over / (half + over);
  for (const s of [-1, 1]) quad(at(s * half, eaves), at(s * half, eaves + lift), at(0, eaves + rise), at(0, eaves + rise - lift * 0.1), out);
}

const gasworks: Builder = (kit, _it, ground, detail) => {
  const foot = footOf(ground, HALL) - 0.3, T = detail === 2, n = detail ? 4 : 8;
  // two end pavilions with their gables to the street, each with a door and a window under round heads
  for (const s of [-1, 1]) {
    const box: Box = s < 0 ? [-HALF, -DEEP, -HALF + END, 0] : NORTH_END, x = (box[0] + box[2]) / 2;
    wing(kit, { box, eaves: 5, rise: 1.7, roof: 'gable', along: 'z', over: 0.35, skin: SKIN, hide: s < 0 ? 'f' : 'fr', rows: [], foot }, ground, detail);
    const f = facade(kit, x, 0, 0, 1), y = Math.max(0, ground(x + s * 1.5, 0)), holes = [{ u: s * 1.55, half: 0.75, y0: y, spring: 2.5, rise: 0.75 }, { u: -s * 1.55, half: 0.7, y0: 1.2, spring: 2.55, rise: 0.7 }].sort((a, b) => a.u - b.u);
    kit.material = SKIN.wall;
    if (detail) f.panel(-END / 2, END / 2, foot, 5, 0); else f.wall(-END / 2, END / 2, foot, 5, holes, n, { depth: 0.3, reveal: 'stone' });
    for (const o of holes) { kit.material = o.half > 0.72 ? 'doorGreen' : 'glass'; f.fill(o, detail ? 0.05 : -0.28, n); if (T) continue; kit.material = 'stone'; f.surround(o, 0.24, 0.08, n); if (!detail && o.half < 0.72) { kit.material = 'white'; f.panel(o.u - 0.04, o.u + 0.04, o.y0, o.spring + o.rise, -0.26); for (const h of [1.65, 2.1, 2.55]) f.panel(o.u - 0.7, o.u + 0.7, h - 0.03, h + 0.03, -0.26); } }
    kit.material = SKIN.wall; for (const [w, q] of [[0, 1], [box[1], -1]]) underTiles((t, y) => v3(x + t, y, w), v3(0, 0, q), END / 2, 5, 1.7, 0.35, kit.quad.bind(kit));
    if (!T) { kit.material = 'stone'; f.block(-END / 2, END / 2, 4.65, 5, 0, 0.18); }
  }
  // the side towards the lane: three plain windows, nearer to one another away from the street
  const [, back] = NORTH_END, lane = facade(kit, HALF, back / 2, 1, 0), panes = [-4.8, -9.9, -12.6].map((z) => ({ u: back / 2 - z, half: 0.5, y0: 2.1, spring: 3.6, rise: 0 }));
  kit.material = SKIN.wall;
  if (detail) lane.panel(back / 2, -back / 2, foot, 5, 0); else lane.wall(back / 2, -back / 2, foot, 5, panes, 1, { depth: 0.3, reveal: 'stone' });
  for (const o of panes) {
    kit.material = 'glass'; lane.fill(o, detail ? 0.05 : -0.28, 1); if (T) continue;
    kit.material = 'stone'; lane.surround(o, 0.16, 0.06, 1);
    if (!detail) { kit.material = 'white'; lane.panel(o.u - 0.03, o.u + 0.03, o.y0, o.spring, -0.26); lane.panel(o.u - o.half, o.u + o.half, 2.82, 2.88, -0.26); }
  }
  if (!T) { kit.material = 'stone'; lane.block(back / 2, -back / 2, 4.8, 5, 0, 0.14); }
  // the hall of the ovens between them, set back a little: a blind front, a raised iron vent along the ridge
  const inner = HALF - END;
  wing(kit, { box: [-inner, -DEEP + 0.4, inner, -0.7], eaves: 5.6, rise: 1.9, roof: 'gable', along: 'x', over: 0.35, skin: SKIN, hide: '', rows: [], faces: { b: [{ y: 0, t: 2.7, w: 1.3, rise: 0.6, back: 'dark', frame: 0.2 }] }, step: 4.8, foot }, ground, detail);
  kit.material = SKIN.wall; for (const s of [-1, 1]) underTiles((t, y) => v3(s * inner, y, -(DEEP + 0.3) / 2 + t), v3(s, 0, 0), (DEEP - 1.1) / 2, 5.6, 1.9, 0.35, kit.quad.bind(kit));
  if (!T) { kit.material = 'stone'; for (const s of [-1, 1]) facade(kit, 0, -0.7, 0, 1).block(s < 0 ? -inner : 1.5, s < 0 ? -1.5 : inner, 5.2, 5.55, 0, 0.2); }
  if (!T) wing(kit, { box: [-6, -5.45, 6, -3.15], eaves: 8.05, rise: 0.5, roof: 'gable', along: 'x', over: 0.25, skin: { wall: 'iron', trim: 'iron', roof: 'slate' }, rows: [], foot: 6.7 }, ground, 1);
  // the square chimney before the middle of the front
  const z = -0.05, level = (y: number) => 1.02 - (y - 6.5) / (STACK - 6.5) * 0.3, side = (a: number, b: number, y0: number, y1: number) => {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    c.forEach(([x, w], i) => { const [p, q] = c[(i + 1) % 4]; kit.quad(v3(x * a, y0, z + w * a), v3(p * a, y0, z + q * a), v3(p * b, y1, z + q * b), v3(x * b, y1, z + w * b), v3(x + p, 0, w + q)); });
    kit.quad(...c.map(([x, w]) => v3(x * b, y1, z + w * b)) as [ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>], v3(0, 1, 0));
  };
  kit.material = SKIN.wall; side(1.4, 1.4, foot, 6.1); side(level(6.5), level(STACK - 1), 6.1, STACK - 1);
  kit.material = 'stone'; side(1.55, 1.55, 6.1, 6.5); side(0.9, 0.95, STACK - 1.05, STACK);
  if (!T) { kit.material = 'iron'; for (let y = 9; y < STACK - 2; y += 3.4) { const r = level(y) + 0.03; side(r, r, y, y + 0.1); } }
  kit.material = 'dark'; kit.quad(v3(-0.5, STACK + 0.01, z - 0.5), v3(0.5, STACK + 0.01, z - 0.5), v3(0.5, STACK + 0.01, z + 0.5), v3(-0.5, STACK + 0.01, z + 0.5), v3(0, 1, 0));
  // the round tank of cut stone, the iron holder half risen in it, six columns on the rim
  const around: Box = [TANK.x - TANK.r, TANK.z - TANK.r, TANK.x + TANK.r, TANK.z + TANK.r], g = ground(TANK.x, TANK.z), m = [36, 20, 10][detail], R = TANK.r;
  kit.material = 'stone'; turned(kit, TANK.x, TANK.z, [[R, footOf(ground, around) - 0.3], [R, g + 1.2], [R + 0.1, g + 1.25], [R + 0.1, g + 1.5], [R - 0.8, g + 1.5], [R - 0.8, g + 1.2]], m, 0, 'open');
  kit.material = 'water'; turned(kit, TANK.x, TANK.z, [[R - 0.75, g + 1.18], [0, g + 1.2]], m, 0, 'open');
  kit.material = 'iron'; turned(kit, TANK.x, TANK.z, [[R - 1.1, g + 1.1], [R - 1.1, g + 3.4], [R - 1.2, g + 3.5], [R * 0.5, g + 3.95], [0, g + 4.1]], m, 0, 'open');
  for (let i = 0; i < 6; i++) {
    const a = (i + 0.5) * Math.PI / 3, x = TANK.x + Math.cos(a) * (R - 0.35), w = TANK.z + Math.sin(a) * (R - 0.35);
    turned(kit, x, w, [[0.3, g + 1.5], [0.3, g + 1.8], [0.17, g + 2], [0.13, g + 5.7], [0.27, g + 5.9], [0.27, g + 6.05]], detail ? 5 : 10);
    if (!detail) turned(kit, x, w, [[0.1, g + 6.05], [0.24, g + 6.25], [0.24, g + 6.45], [0, g + 6.65]], 8);
  }
  // the little white house of the yard, and an open shed behind the ovens
  wing(kit, { box: LODGE, eaves: 3.1, rise: 1, skin: { wall: 'white', trim: 'stone', roof: 'tile' }, rows: [{ y: 1, t: 2.2, w: 0.45, frame: 0.12 }], step: 2.5 }, ground, detail);
  if (!T) { kit.material = 'iron'; turned(kit, LODGE[2] - 0.5, LODGE[1] + 0.7, [[0.16, 2.9], [0.16, 7.6], [0.24, 7.65], [0.24, 7.9]], 6); }
};

/** Two wide timber sheds side by side, open to the yard, three tracks in each. */
const tramShed: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, span = w / 2, floor = highOf(ground, [-span, -d, span, 3], 1.5) + 0.06, eaves = floor + 5.85, rise = 3.2, foot = footOf(ground, [-span, -d, span, 3]) - 0.3, front = facade(kit, 0, 0, 0, 1);
  for (const s of [-1, 1]) {
    const x = s * span / 2, f = facade(kit, x, 0, 0, 1), over = 0.55, r = eaves + rise;
    // tiles over boards; the gable of upright boards goes down to the head of the opening
    const slope = [[-span / 2 - (s < 0 ? over : 0), eaves - (s < 0 ? over * rise / (span / 2) : 0)], [0, r], [span / 2 + (s > 0 ? over : 0), eaves - (s > 0 ? over * rise / (span / 2) : 0)]];
    for (const i of [0, 1]) {
      const [a, b] = [slope[i], slope[i + 1]], o = v3(i ? 1 : -1, 2, 0);
      kit.material = 'tile'; kit.quad(v3(x + a[0], a[1] + 0.16, over), v3(x + b[0], b[1] + 0.16, over), v3(x + b[0], b[1] + 0.16, -d - 0.3), v3(x + a[0], a[1] + 0.16, -d - 0.3), o);
      kit.material = 'timberDark'; kit.quad(v3(x + a[0], a[1], over), v3(x + b[0], b[1], over), v3(x + b[0], b[1], -d - 0.3), v3(x + a[0], a[1], -d - 0.3), o.clone().negate());
      for (const [z, q] of [[over, 1], [-d - 0.3, -1]] as const) kit.quad(v3(x + a[0], a[1] - 0.1, z), v3(x + b[0], b[1] - 0.1, z), v3(x + b[0], b[1] + 0.2, z), v3(x + a[0], a[1] + 0.2, z), v3(0, 0, q));
    }
    kit.material = 'timber'; f.panel(-span / 2, span / 2, eaves - 0.35, eaves, 0); kit.tri(f.at(-span / 2, eaves, 0), f.at(span / 2, eaves, 0), f.at(0, r, 0), f.out);
    if (detail < 2) kit.tri(f.at(-span / 2, eaves, -0.08), f.at(span / 2, eaves, -0.08), f.at(0, r, -0.08), v3(0, 0, -1)), kit.quad(f.at(-span / 2, eaves - 0.35, -0.08), f.at(span / 2, eaves - 0.35, -0.08), f.at(span / 2, eaves, -0.08), f.at(-span / 2, eaves, -0.08), v3(0, 0, -1));
    if (!detail) { kit.material = 'timberDark'; for (let u = -span / 2 + 0.6; u < span / 2; u += 0.6) f.panel(u - 0.02, u + 0.02, eaves - 0.35, r - Math.abs(u) * rise / (span / 2) - 0.1, 0.015); }
    // plastered walls behind and at the outer side, seen from within as well
    kit.material = 'plaster';
    const back = facade(kit, x, -d, 0, -1); back.panel(-span / 2, span / 2, foot, eaves, 0); kit.tri(back.at(-span / 2, eaves, 0), back.at(span / 2, eaves, 0), back.at(0, r, 0), back.out);
    const outer = facade(kit, s * span, -d / 2, s, 0); outer.panel(-d / 2, d / 2, foot, eaves, 0);
    { kit.quad(v3(s * (span - 0.3), foot, 0), v3(s * (span - 0.3), foot, -d + 0.3), v3(s * (span - 0.3), eaves, -d + 0.3), v3(s * (span - 0.3), eaves, 0), v3(-s, 0, 0)); front.panel(s < 0 ? -span : span - 0.3, s < 0 ? -span + 0.3 : span, foot, eaves - 0.35, 0);
      const q = facade(kit, x, -d + 0.3, 0, 1); q.panel(-span / 2, span / 2, foot, eaves, 0); kit.tri(q.at(-span / 2, eaves, 0), q.at(span / 2, eaves, 0), q.at(0, r, 0), q.out); }
    // the edge of the tiles along the side, and the heads of the walls
    kit.material = 'timberDark'; const e = slope[s < 0 ? 0 : 1 + 1]; kit.quad(v3(x + e[0], e[1] - 0.1, over), v3(x + e[0], e[1] - 0.1, -d - 0.3), v3(x + e[0], e[1] + 0.2, -d - 0.3), v3(x + e[0], e[1] + 0.2, over), v3(s, 0, 0));
  }
  kit.material = 'plaster'; for (let z = -0.25; z > -d + 1; z -= detail === 2 ? d : 6.5) kit.box(0, z, foot, eaves, 0.22, 0.22);
  kit.material = 'concrete'; kit.quad(v3(-span, floor, 3), v3(span, floor, 3), v3(span, floor, -d), v3(-span, floor, -d), v3(0, 1, 0)); front.panel(-span, span, foot, floor, 3);
  for (const s of [-1, 1]) kit.quad(v3(s * span, foot, 3), v3(s * span, foot, 0), v3(s * span, floor, 0), v3(s * span, floor, 3), v3(s, 0, 0));
  if (detail) return;
  kit.material = 'iron'; for (const s of [-1, 1]) for (const t of [-1, 0, 1]) for (const e of [-0.5, 0.5]) { const x = s * span / 2 + t * span * 0.29 + e; kit.quad(v3(x - 0.035, floor + 0.02, 3), v3(x + 0.035, floor + 0.02, 3), v3(x + 0.035, floor + 0.02, -d + 1), v3(x - 0.035, floor + 0.02, -d + 1), v3(0, 1, 0)); }
};
export const GAS_KINDS: Record<string, Builder> = { gasworks, tramShed };
