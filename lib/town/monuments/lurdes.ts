import { figure, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { DOWN, UP, band, bar, drawnIn, joints, railing, sheet, wound, type P2 } from './eastParts.ts';
import { facade, v3, type Detail, type Ground, type MeshKit } from './modernParts.ts';

// The church of Nossa Senhora de Lurdes at Montes Claros (Flavio Barbini and Maria João Silva, built 2003-2011): three wings of white walls and red brick round a yard
// open to the south, a bell tower on its edge. x runs west, z to the street; the floor of the yard is 0.
//   KNOWN: the plans of its three floors and the front to the street, eight photographs of 2011-2013 (J. Monteiro, dissertation, Coimbra 2013, pp. 58-68); heights of roof, yard,
//     tower, terraces and ramps: laser survey of 2024 (DGT); what the photographs show was measured on them with the plan as a rule, good to 0.1-0.2 m.
//     The cross on the wall to the street: the drawing has it at the far west end, the photograph shows its post by the way in; so it was built there.
//   GUESS: the arms of that cross (leaves hide them), what lies under the yard behind its glass, the wall between the two flights of the long ramp, the shrine on the terrace below
//     its roof.

const W = 29.1, E = -29.1, TOP = 8.65, ROOF = 8.2, SOUTH = -30.06, END = -40.24;
/** the faces to the yard: of the church's roof, the rooms over the passage, the east wing; the wall of the church behind its porch */
const PORCH = 0.85, ROOMS = -9.2, WING = -19.45, NAVE = 6.1;
/** the wall over the passage, its foot to the street; the passage's own ceiling */
const WALL = -3.96, OVER = 3.45, LOW = 2.6;
/** the way through the east wing: its two sides and its head */
const GAP: P2 = [-29.95, -32.63], HEAD = 6.05;
/** the bays: middles of the piers along the passage, and along the east wing */
const BAYS = [0.98, -4.15, -9.27, -14.4, WING], SIDE = [ROOMS, -14.33, -19.45, -24.55, -29.9];
const BRICK = 'brickRed', WOOD = 'plywood', BLIND = 'lead';
type Way = 'N' | 'S' | 'W' | 'E';

/** The face of a wall by the way it looks; `u` is told by x or z itself: see `at`. */
const looking = (kit: MeshKit, way: Way, plane: number) => {
  const f = way === 'N' ? facade(kit, 0, plane, 0, 1) : way === 'S' ? facade(kit, 0, plane, 0, -1) : way === 'W' ? facade(kit, plane, 0, 1, 0) : facade(kit, plane, 0, -1, 0), s = way === 'S' || way === 'W' ? -1 : 1;
  return { f, s };
};
/** A flat piece of a wall, from a to b in x (N, S) or z (W, E). */
function face(kit: MeshKit, m: string, way: Way, plane: number, a: number, b: number, y0: number, y1: number, d = 0) {
  const { f, s } = looking(kit, way, plane); kit.material = m; f.panel(Math.min(a * s, b * s), Math.max(a * s, b * s), y0, y1, d);
}
type Hole = { a: number; b: number; y0: number; y1: number };
/** The same with square holes in a row, `depth` deep, and what closes them. */
function pierced(kit: MeshKit, m: string, way: Way, plane: number, a: number, b: number, y0: number, y1: number, holes: readonly Hole[], depth: number, back?: string, reveal = m) {
  const { f, s } = looking(kit, way, plane); kit.material = m;
  const list = holes.map((h) => ({ u: (h.a + h.b) / 2 * s, half: Math.abs(h.b - h.a) / 2, y0: h.y0, spring: h.y1, rise: 0 })).sort((p, q) => p.u - q.u);
  f.wall(Math.min(a * s, b * s), Math.max(a * s, b * s), y0, y1, list, 1, { depth, reveal, back });
}
function level(kit: MeshKit, m: string, x0: number, x1: number, z0: number, z1: number, y: number, down = false) {
  kit.material = m; kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), down ? DOWN : UP);
}
/** A box by its corners; `open`: without the ends that stand against something. */
function block(kit: MeshKit, m: string, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, caps: [boolean, boolean] = [true, true]) {
  kit.material = m; kit.box((x0 + x1) / 2, (z0 + z1) / 2, y0, y1, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, caps);
}
/** A blind of level slats let down in an opening: near by its shadows between the slats, a post, its coping. */
function blind(kit: MeshKit, way: Way, plane: number, a: number, b: number, y0: number, y1: number, posts: readonly number[], detail: Detail) {
  if (detail) return; const step = 0.17;
  for (let y = y0 + step; y < y1 - 0.05; y += step) face(kit, 'limeDark', way, plane, a, b, y - 0.018, y + 0.018, 0.02);
  for (const p of posts) face(kit, 'iron', way, plane, p - 0.035, p + 0.035, y0, y1, 0.045);
}

export const LURDES_KINDS: Record<string, Builder> = {
  lurdesChurch(kit, _it, ground, detail) {
    const near = detail === 0, far = detail === 2, deep = (x: number, z: number) => ground(x, z) - 1;
    const down = (pts: readonly P2[], most = 0) => Math.min(most, ...pts.map(([x, z]) => ground(x, z))) - 1;

    // ── the roof over all three wings, flat behind a low wall with a grey coping ─────────
    const ring: P2[] = [[E, 0], [W, 0], [W, SOUTH], [PORCH, SOUTH], [PORCH, ROOMS], [WING, ROOMS], [WING, END], [E, END]];
    const well: P2[] = [[27.2, -9.4], [28.6, -9.4], [28.6, -24.45], [27.2, -24.45]];
    if (far) { kit.material = 'concrete'; sheet(kit, ring, TOP); }
    else {
      const outer = wound(ring), inner = drawnIn(outer, 0.35);
      kit.material = 'concrete'; sheet(kit, inner, ROOF, UP, [well]);
      kit.material = 'white'; band(kit, inner, ROOF, TOP, true, true);
      kit.material = 'lead'; for (let i = 0; i < outer.length; i++) { const j = (i + 1) % outer.length; kit.quad(v3(outer[i][0], TOP, outer[i][1]), v3(outer[j][0], TOP, outer[j][1]), v3(inner[j][0], TOP, inner[j][1]), v3(inner[i][0], TOP, inner[i][1]), UP); }
      // the well of light between the altar's wall and the brick
      level(kit, 'lead', 28.6, 28.76, -24.45, -9.4, TOP); block(kit, 'white', 26.95, 27.2, -24.45, -9.4, ROOF, TOP);
      // the frame of rooflights over the altar
      for (const [x0, x1, z0, z1] of [[9.6, 23.7, -10.2, -9.8], [9.6, 23.7, -23.9, -23.5], [9.6, 10, -23.5, -10.2], [23.3, 23.7, -23.5, -10.2]]) block(kit, 'ironWhite', x0, x1, z0, z1, ROOF, ROOF + 0.4);
    }

    // ── to the street: a deep porch under the edge of the roof, all the length of the house ──
    face(kit, 'white', 'N', 0, E + 0.14, W - 0.14, 7.55, TOP);
    level(kit, 'white', E, W, WALL, 0, 7.55, true);
    pierced(kit, 'white', 'N', WALL, -28.6, 28.6, OVER, 7.55, [{ a: -28.6, b: -27.1, y0: 5.15, y1: 5.7 }], 0.3, 'dark');
    face(kit, 'white', 'W', -28.6, 0, WALL, 2, 7.55); face(kit, 'white', 'E', 28.6, 0, WALL, 0, 7.55);
    face(kit, WOOD, 'N', WALL, -27.1, WING, 0, OVER);
    // the joint of the two houses, from the roof's edge to the wood
    if (near) { face(kit, 'limeDark', 'N', 0, -19.62, -19.59, 7.55, TOP, 0.012); face(kit, 'limeDark', 'N', WALL, -19.62, -19.59, OVER, 7.55, 0.012); }
    face(kit, 'glass', 'N', WALL, -28.6, -27.1, 0, OVER); if (!far) { for (const x of [-28.55, -27.85, -27.15]) face(kit, 'iron', 'N', WALL, x - 0.04, x + 0.04, 0, OVER, 0.05); face(kit, 'iron', 'N', WALL, -28.6, -27.1, 2.3, 2.38, 0.05); }
    if (!far) { kit.material = 'white'; turned(kit, -28.35, -0.75, [[0.21, -0.1], [0.21, 7.55]], near ? 14 : 6); }

    // the passage through to the yard: five bays between walls, the floor of the rooms over it
    level(kit, 'white', WING, NAVE, -5.5, WALL, OVER, true); face(kit, 'white', 'N', -5.5, WING, NAVE, LOW, OVER); level(kit, 'white', WING, NAVE, ROOMS, -5.5, LOW, true);
    for (const x of BAYS.slice(0, 4)) {
      for (const [w, p] of [['W', x + 0.225], ['E', x - 0.225]] as const) { face(kit, 'white', w, p, ROOMS, -5.5, 0, LOW); face(kit, 'white', w, p, -5.5, WALL, 0, OVER); }
      face(kit, 'white', 'N', WALL, x - 0.225, x + 0.225, 0, OVER); face(kit, 'white', 'S', ROOMS, x - 0.225, x + 0.225, 0, LOW);
    }
    face(kit, 'white', 'W', WING, ROOMS, -5.5, 0, LOW); face(kit, 'white', 'W', WING, -5.5, WALL, 0, OVER);
    face(kit, 'white', 'S', ROOMS, 5.9, NAVE, 0, LOW); face(kit, 'white', 'E', 5.9, ROOMS, WALL, 0, OVER); face(kit, 'white', 'N', WALL, 5.9, 8.8, 0, OVER);

    // the low rooms of the sacristy behind a wall of blocks, the cross at the way in
    const foot = down([[6, 0], [17, 0], [W, 0]]);
    face(kit, 'limeOld', 'N', -0.55, 5.9, 28.1, foot, OVER); level(kit, 'lead', 5.9, 28.1, -1.05, -0.55, OVER); level(kit, 'concrete', 8.6, 28.6, WALL, -1.05, OVER - 0.1);
    face(kit, 'limeOld', 'E', 5.9, -1.05, -0.55, foot, OVER); face(kit, 'limeOld', 'S', -1.05, 5.9, 8.6, 0, OVER); face(kit, 'white', 'E', 8.6, WALL, -1.05, 0, OVER);
    face(kit, 'glass', 'N', -0.75, 28.1, 28.6, 0, OVER); face(kit, 'white', 'N', -0.75, 28.1, 28.6, foot, 0); face(kit, 'white', 'E', 28.6, -0.75, 0, foot, 0); face(kit, 'limeOld', 'W', 28.1, -0.75, -0.55, foot, OVER);
    if (!far) {
      face(kit, WOOD, 'E', 8.6, -2.1, -1.1, 0, 2.3, 0.03);
      const { f } = looking(kit, 'N', -0.55);
      if (near) {
        kit.material = 'limeGrey'; const rows = 6, high = OVER / rows, wide = 22.2 / 21;
        for (let j = 0; j < rows; j++) { if (j) f.panel(5.9, 28.1, high * j - 0.012, high * j + 0.012, 0.012); for (let i = j % 2 ? 0.5 : 1; i < 21; i++) f.panel(5.9 + wide * i - 0.012, 5.9 + wide * i + 0.012, high * j, high * (j + 1), 0.012); }
        face(kit, 'iron', 'E', 8.6, -3.35, -2.5, 1, 1.75, 0.04); for (const z of [-3.12, -2.73]) face(kit, 'ironWhite', 'E', 8.6, z - 0.14, z + 0.14, 1.12, 1.6, 0.05);
      }
      kit.material = 'iron'; f.block(8.85, 8.99, 0.3, 2.85, 0.02, 0.13); f.block(8, 9.84, 1.94, 2.06, 0.02, 0.12);
    }

    // ── the east side: brick hung over a band of glass and a low white wall; the way through; the priest's house ────
    const ramp = down([[E, 0], [E, -10], [E, -19.7]]), pit = down([[E, -20], [-27, -26], [E, -32]], -3.4), south = down([[E, END], [WING, END], [WING, -34], [E, -34]], -3.4);
    face(kit, BRICK, 'E', E, 0, GAP[0], 2, TOP); face(kit, BRICK, 'E', E, GAP[0], GAP[1], HEAD, TOP); face(kit, BRICK, 'E', E, GAP[1], END, south, TOP);
    level(kit, BRICK, E, -28.6, WALL, 0, 2, true); level(kit, 'white', E, -28.96, GAP[0], WALL, 2, true); face(kit, 'glass', 'N', WALL, -28.96, -28.6, 0, 2); face(kit, 'white', 'N', GAP[0], E, -28.96, 0.2, 2);
    face(kit, BRICK, 'N', 0, E, E + 0.14, 2, TOP); face(kit, 'white', 'N', 0, E + 0.14, -28.6, 2, 7.55);
    face(kit, 'glass', 'E', -28.96, WALL, GAP[0], 0.95, 2); level(kit, 'lead', E, -28.85, GAP[0], 0.2, 0.95);
    face(kit, 'white', 'E', E, 0.2, -19.7, ramp, 0.95); face(kit, 'white', 'E', E, -19.7, GAP[0], -1.3, 0.95); face(kit, 'white', 'E', E, GAP[0], GAP[1], -1.3, -0.29); face(kit, 'white', 'W', -28.85, WALL, 0.2, 0, 0.95); face(kit, 'white', 'N', 0.2, E, -28.85, ramp, 0.95);
    if (!far) {
      for (let z = -4.05, k = 0; z > GAP[0]; z -= near ? 1.62 : 5.18, k++) face(kit, 'iron', 'E', -28.96, z - 0.03, z + 0.03, 0.95, 2, 0.05);
      // the cellar doors under it
      level(kit, 'white', E, -27, GAP[1], -19.7, -1.3, true); face(kit, 'white', 'E', -27, GAP[1], -19.7, pit, -1.3); face(kit, WOOD, 'E', -27, -23.3, -20, pit, -1.3, 0.03); face(kit, 'white', 'S', -19.7, E, -27, pit, -1.3); face(kit, 'white', 'N', GAP[1], E, -27, pit, -1.3);
    } else face(kit, 'white', 'E', -28.9, GAP[1], -19.7, pit, -1.3);

    // the way through between wing and house: open at both ends, a stair to the rooms above
    const [n, s] = GAP;
    face(kit, 'white', 'S', n, E, WING, 0, HEAD); face(kit, 'white', 'N', s, E, WING, 0, HEAD); level(kit, 'white', E, WING, s, n, HEAD, true);
    level(kit, 'paving', E, WING, s, n, 0);
    if (!far) {
      level(kit, 'paving', E, -27.1, s, n, 3.8); level(kit, 'paving', -27.1, -25.1, -31.35, n, 3.8); level(kit, 'white', E, -27.1, s, n, 3.47, true); level(kit, 'white', -27.1, -25.1, -31.35, n, 3.47, true); face(kit, 'white', 'W', -25.1, -31.35, n, 3.47, 3.8); face(kit, 'white', 'W', -27.1, s, -31.35, 3.47, 3.8); face(kit, 'white', 'S', -31.35, -27.1, -25.1, 3.47, 3.8);
      const steps = near ? 22 : 6, x = (k: number) => -20.7 - 6.4 * k / steps;
      for (let k = 0; k < steps; k++) { const y = 3.8 * (k + 1) / steps; level(kit, 'limeTan', x(k + 1), x(k), s, -31.4, y); face(kit, 'limeTan', 'W', x(k), s, -31.4, 3.8 * k / steps, y); }
      kit.material = 'white'; const up = 3.8 / steps; for (const t of [0, 0.12]) kit.quad(v3(-20.7, 0, -31.4 + t), v3(-27.1, 0, -31.4 + t), v3(-27.1, 3.8, -31.4 + t), v3(-20.7, up + 0.02, -31.4 + t), v3(0, 0, t ? 1 : -1)); kit.quad(v3(-20.7, up + 0.02, -31.4), v3(-27.1, 3.82, -31.4), v3(-27.1, 3.82, -31.28), v3(-20.7, up + 0.02, -31.28), UP); face(kit, 'white', 'W', -20.7, -31.4, -31.28, 0, up + 0.02);
      face(kit, 'white', 'E', -27.1, s, -31.4, 0, 3.47);
      railing(kit, [v3(-20.7, 0.17, -31.42), v3(-27.1, 3.8, -31.42)], detail, { rails: 3 });
      block(kit, BLIND, E, E + 0.12, s, n, 3.8, 4.83); block(kit, BLIND, E, E + 0.12, s, n, -0.29, 0.77);
    }
    face(kit, 'white', 'E', E, s, n, 3.47, 3.8, 0.01);
    block(kit, 'white', WING - 0.25, WING, s, n, 2.55, 3.85); face(kit, 'white', 'W', WING, s, n, HEAD, TOP);

    // the house: brick to the south with a deep balcony, white to the yard
    if (far) { face(kit, BRICK, 'S', END, E, WING, south, TOP); face(kit, 'dark', 'S', END, -26.3, -20.25, -2.06, 2.5, 0.05); }
    else {
      pierced(kit, BRICK, 'S', END, E, WING, 3.4, TOP, [{ a: -26.2, b: -23.1, y0: 4.4, y1: 5.3 }], 0.3, 'glass', 'white');
      pierced(kit, BRICK, 'S', END, E, WING, south, 3.4, [{ a: -26.3, b: -20.25, y0: -2.06, y1: 2.5 }], 1.3, 'glass', 'white');
      block(kit, 'white', -26.3, -20.25, END - 0.02, END + 1.25, -1.1, -0.95); block(kit, 'white', -26.3, -20.25, END - 0.02, END + 0.13, -0.95, -0.2);
      for (const u of near ? [-24.8, -23.28, -21.76] : [-23.28]) { face(kit, 'iron', 'S', END + 1.3, u - 0.04, u + 0.04, -0.95, 2.5, 0.05); face(kit, 'iron', 'S', END + 1.3, u - 0.04, u + 0.04, -2.06, -1.1, 0.05); }
      if (near) { face(kit, BLIND, 'S', END + 0.3, -26.2, -24.1, 4.4, 5.3, 0.04); }
    }
    face(kit, BRICK, 'S', SOUTH, PORCH, W, 0, TOP);
    if (far) face(kit, 'white', 'W', WING, s, END, south, TOP);
    else {
      pierced(kit, 'white', 'W', WING, s, END + 0.14, 4, TOP, [{ a: -38.45, b: -35.4, y0: 4.8, y1: 5.55 }], 0.22, BLIND); pierced(kit, 'white', 'W', WING, s, END + 0.14, 0, 4, [{ a: -35.05, b: -34, y0: 0.85, y1: 2.25 }], 0.22, BLIND); pierced(kit, 'white', 'W', WING, s, END + 0.14, south, 0, [{ a: -35.05, b: -34, y0: -2.4, y1: -1.2 }], 0.22, 'glass');
      blind(kit, 'W', WING - 0.22, -38.45, -35.4, 4.8, 5.55, [], detail); blind(kit, 'W', WING - 0.22, -35.05, -34, 0.85, 2.25, [], detail);
      face(kit, BRICK, 'W', WING, END + 0.14, END, south, TOP);
    }

    // ── the yard's three sides ────────────────────────────────────
    // the rooms over the passage, blinds down in four long windows; before the church's porch the wall is blank
    const upper = BAYS.slice(1).map((x, i) => ({ a: i === 3 ? WING + 0.3 : x + 0.22, b: i ? BAYS[i] - 0.22 : 0.8, y0: 5, y1: 6.5 }));
    const wing = SIDE.slice(1).map((z, i) => ({ a: z + 0.22, b: SIDE[i] - (i ? 0.22 : 0.4), y0: 5, y1: 6.5 })), doors = wing.map((h) => ({ ...h, y0: 0, y1: 2.55 }));
    if (far) {
      face(kit, 'white', 'S', ROOMS, WING, PORCH, LOW, TOP); face(kit, 'white', 'S', ROOMS, PORCH, NAVE, LOW, 7.95); face(kit, 'white', 'W', WING, n, ROOMS, 0, TOP);
      for (const h of upper) face(kit, BLIND, 'S', ROOMS, h.a, h.b, h.y0, h.y1, 0.05); for (const h of [...wing, ...doors]) face(kit, BLIND, 'W', WING, h.a, h.b, h.y0, h.y1, 0.05);
    } else {
      pierced(kit, 'white', 'S', ROOMS, WING, PORCH, LOW, TOP, upper, 0.16, BLIND); face(kit, 'white', 'S', ROOMS, PORCH, NAVE, LOW, 7.95);
      pierced(kit, 'white', 'W', WING, n, ROOMS, 4, TOP, wing, 0.16, BLIND); pierced(kit, 'white', 'W', WING, n, ROOMS, 0, 4, doors, 0.16, BLIND);
      for (const h of upper) blind(kit, 'S', ROOMS + 0.16, h.a, h.b, h.y0, h.y1, [h.b - (h.b - h.a) * 0.33], detail);
      for (const h of wing) blind(kit, 'W', WING - 0.16, h.a, h.b, h.y0, h.y1, [h.b - (h.b - h.a) * 0.4], detail);
      for (const [i, h] of doors.entries()) {
        const m = (h.a + h.b) / 2;
        // the bar and the way in stand open behind glass: the first bay, half of the last
        if (i === 0 || i === 3) { const [a, b] = i ? [m, h.b] : [h.a, h.b]; face(kit, 'glass', 'W', WING - 0.16, a, b, 0, 2.55, 0.03); if (near) { for (let k = 0, c = i ? 2 : 4; k <= c; k++) { const z = a + (b - a) * k / c; face(kit, 'iron', 'W', WING - 0.16, z - 0.04, z + 0.04, 0, 2.55, 0.06); } if (i) blind(kit, 'W', WING - 0.16, h.a, m, 0, 2.55, [], detail); } }
        else blind(kit, 'W', WING - 0.16, h.a, h.b, 0, 2.55, [m], detail);
      }
      // two spouts for the roof's water
      for (const x of [-4.1, -14.5]) { block(kit, 'lead', x - 0.13, x + 0.13, ROOMS - 0.85, ROOMS, 8, 8.05); for (const t of [-1, 1]) block(kit, 'lead', x + t * 0.13 - 0.015, x + t * 0.13 + 0.015, ROOMS - 0.85, ROOMS, 8.05, 8.18); }
    }
    level(kit, 'paving', WING - 0.2, WING, n, ROOMS, 0);
    // the church: a porch as deep as a bay under the roof's edge, three beams, great doors of wood
    face(kit, 'white', 'E', PORCH, SOUTH + 0.14, ROOMS, 6.5, TOP);
    face(kit, 'white', 'E', PORCH, SOUTH + 0.14, -29.55, 0, 6.5); face(kit, BRICK, 'E', PORCH, SOUTH, SOUTH + 0.14, 0, TOP);
    face(kit, 'white', 'N', -29.55, PORCH, NAVE, 0, 7.9); level(kit, 'white', PORCH + 0.3, NAVE, -29.55, ROOMS, 7.9, true); level(kit, 'white', PORCH, PORCH + 0.3, -29.55, ROOMS, 6.5, true); face(kit, 'white', 'W', PORCH + 0.3, -29.55, ROOMS, 6.5, 7.9);
    if (!far) for (const z of [-14.33, -19.45, -24.5]) block(kit, 'white', PORCH + 0.3, NAVE, z - 0.25, z + 0.25, 6.55, 7.9, [true, false]);
    const doorway = { a: -24.75, b: ROOMS, y0: 0, y1: LOW };
    if (far) { face(kit, 'white', 'E', NAVE, -29.55, ROOMS, 0, 7.9); face(kit, WOOD, 'E', NAVE, doorway.a, doorway.b, 0, LOW, 0.05); }
    else {
      const leaves = [-24.75, -22, -19.4, -14.6, -11.9, ROOMS];
      face(kit, 'white', 'E', NAVE, -29.55, ROOMS, LOW, 7.9); face(kit, 'white', 'E', NAVE, -29.55, doorway.a, 0, LOW); face(kit, 'iron', 'E', NAVE, doorway.a, doorway.b, LOW - 0.09, LOW, 0.03);
      for (const [i, z] of leaves.slice(1).entries()) if (i !== 2) face(kit, WOOD, 'E', NAVE, leaves[i], z, 0, LOW - 0.09);
      // the middle pair stands open
      face(kit, WOOD, 'E', 7.5, leaves[2], leaves[3], 0, LOW); face(kit, WOOD, 'N', leaves[2], NAVE, 7.5, 0, LOW); face(kit, WOOD, 'S', leaves[3], NAVE, 7.5, 0, LOW); level(kit, 'white', NAVE, 7.5, leaves[2], leaves[3], LOW - 0.09, true); level(kit, 'paving', NAVE, 7.5, leaves[2], leaves[3], 0);
      if (near) { for (const z of [leaves[1], leaves[4]]) face(kit, 'door', 'E', NAVE, z - 0.02, z + 0.02, 0, LOW - 0.09, 0.015); for (const z of [-18.2, -17, -15.8]) face(kit, 'door', 'E', 7.5, z - 0.02, z + 0.02, 0, LOW - 0.09, 0.015); }
    }
    yard(kit, detail);

    // ── the south edge of the yard: a low wall, under it a walk before the great hall ─────
    const terrace = down([[5, -34], [-7, -34], [WING, -34]], -3.5);
    face(kit, 'white', 'S', -33.1, WING, 6, -0.6, 0.78); face(kit, 'white', 'N', -32.75, WING, 5.9, 0, 0.78); level(kit, 'white', WING, 5.9, -33.1, -32.75, 0.78); level(kit, 'concrete', WING, 6, -33.1, -29.7, -0.6, true);
    // The glazing and its bars both stop at the terrace slab.
    face(kit, 'concrete', 'S', -29.7, WING, 6, terrace, -3.42);
    face(kit, far ? 'dark' : 'glass', 'S', -29.7, WING, 6, -3.42, -0.6); face(kit, 'white', 'W', WING, -33.1, -29.7, terrace, -0.6); face(kit, 'white', 'E', 6, -33.1, -29.7, terrace, -0.6);
    level(kit, 'concrete', WING, 6, -34.6, -29.7, -3.42); face(kit, 'concrete', 'S', -34.6, WING, 6, terrace, -3.42);
    if (!far) { for (const x of [-14.4, -9.27, -4.15, 0.98]) block(kit, 'white', x - 0.25, x + 0.25, -30, -29.7, -3.42, -0.6, [false, false]); const { f } = looking(kit, 'S', -29.7); kit.material = 'iron'; if (near) for (let u = -5; u < 19; u += 1.28) f.panel(u - 0.03, u + 0.03, -3.42, -0.6, 0.05); }

    longRamp(kit, ground, detail);
    west(kit, ground, detail);
    tower(kit, deep(7.4, -37.5), detail);
    around(kit, ground, detail);
  },
};

/** The yard's floor: slabs under the porch and along the edge, between them small white stones with a frame of crosses drawn in dark ones; four tubs with olive trees. */
function yard(kit: MeshKit, detail: Detail) {
  level(kit, 'paving', WING, NAVE, ROOMS, 0, 0); face(kit, 'paving', 'N', 0, E, 5.9, -1.6, 0); level(kit, 'paving', E, WING, WALL, 0, 0); level(kit, 'paving', 5.9, 8.8, WALL, 0, 0);
  level(kit, 'paving', 0.65, 6.1, -33, ROOMS, 0); level(kit, 'paving', WING, 0.65, -33, -30, 0); level(kit, 'setts', WING, 0.65, -30, ROOMS, 0);
  if (detail === 2) return;
  const line = (x0: number, z0: number, x1: number, z1: number, w: number, y: number) => { const l = Math.hypot(x1 - x0, z1 - z0), a = (z1 - z0) / l * w / 2, b = -(x1 - x0) / l * w / 2; kit.quad(v3(x0 + a, y, z0 + b), v3(x1 + a, y, z1 + b), v3(x1 - a, y, z1 - b), v3(x0 - a, y, z0 - b), UP); };
  kit.material = 'settsDark';
  const frame = (x0: number, x1: number, z0: number, z1: number) => { line(x0, z0, x1, z0, 0.15, 0.02); line(x1, z0, x1, z1, 0.15, 0.02); line(x1, z1, x0, z1, 0.15, 0.02); line(x0, z1, x0, z0, 0.15, 0.02); };
  // a belt of 18 squares, 6 by 5, between two frames: in each a cross with knobs in a lozenge
  const X0 = -18.95, X1 = -1.1, Z0 = -26.75, Z1 = -12.7, w = (X1 - X0) / 6, h = (Z1 - Z0) / 5; frame(X0, X1, Z0, Z1); frame(X0 + w, X1 - w, Z0 + h, Z1 - h); line(0.65, -30, 0.65, ROOMS, 0.2, 0.02); line(WING, -30, 0.65, -30, 0.2, 0.02);
  if (detail === 0) {
    const spot = (x: number, z: number, r: number, y: number) => kit.quad(v3(x - r, y, z), v3(x, y, z - r), v3(x + r, y, z), v3(x, y, z + r), UP), dot = (x: number, z: number, r: number, y: number) => kit.quad(v3(x - r, y, z - r), v3(x + r, y, z - r), v3(x + r, y, z + r), v3(x - r, y, z + r), UP);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if (i === 0 || i === 5 || j === 0 || j === 4) {
      const x = X0 + w * (i + 0.5), z = Z0 + h * (j + 0.5), a = w / 2 - 0.05, b = h / 2 - 0.05, arm = 1.02;
      kit.material = 'settsDark'; line(x - arm, z, x + arm, z, 0.15, 0.026); line(x, z - arm, x, z + arm, 0.15, 0.03);
      for (const t of [-1, 1]) { spot(x + t * arm, z, 0.17, 0.028); spot(x, z + t * arm, 0.17, 0.032); }
      for (const t of [-1, 1]) for (const q of [-1, 1]) line(x + t * a, z, x, z + q * b, 0.07, 0.022);
      kit.material = 'setts'; spot(x, z, 0.1, 0.036);
      // four little squares together in the corners between the lozenges
      kit.material = 'settsDark'; for (const t of [-1, 1]) for (const q of [-1, 1]) { const u = x + t * (a - 0.36), v = z + q * (b - 0.36); dot(u, v - 0.13, 0.055, 0.02); dot(u, v + 0.13, 0.055, 0.02); }
    }
    kit.material = 'settsDark'; for (let x = WING + 0.6; x < 0.5; x += 0.95) spot(x, -29.72, 0.11, 0.02); for (let z = -28.8; z < ROOMS - 0.4; z += 0.95) spot(0.36, z, 0.11, 0.02);
    level(kit, 'iron', -9.35, -8.45, -20.85, -19.95, 0.03);
  }
  for (const [i, [x, z, s]] of ([[-5, -22.7, -1], [-15.05, -22.8, -1], [-4.9, -16.55, 1], [-15, -16.6, 1]] as const).entries()) tub(kit, x, z, s, i, detail);
}

/** A white tub as tall as a man's shoulder, grown together with a second one: that one is hollow, open outwards from top to bottom (`s`: to the street or away from it), with a seat in it. An olive tree in the first. */
function tub(kit: MeshKit, x: number, z: number, s: number, i: number, detail: Detail) {
  const H = 1.6, D = 0.3, C = 0.22, SEAT = 0.42, near = detail === 0, half = near ? 7 : 3, prof: readonly P2[] = near ? [[0.47, 0], [0.496, SEAT], [0.55, H - 0.27], [0.6, H - 0.27], [0.62, H]] : [[0.47, 0], [0.62, H]];
  const p = (zc: number, d: number, a: number, r: number, y: number) => v3(x + Math.sin(a) * r, y, zc + d * Math.cos(a) * r), mid = (d: number, a: number) => v3(Math.sin(a), 0.08, d * Math.cos(a));
  kit.material = 'limeOld';
  /** one side of a tub's round wall, from the angle `from` to where the two meet */
  const round = (zc: number, d: number, from: (r: number) => number) => {
    for (const t of [-1, 1]) for (let j = 0; j + 1 < prof.length; j++) for (let k = 0; k < half; k++) {
      const [[r0, y0], [r1, y1]] = [prof[j], prof[j + 1]], a = (r: number, q: number) => t * (from(r) + (Math.PI - Math.acos(D / r) - from(r)) * q / half), c = a((r0 + r1) / 2, k + 0.5);
      kit.quad(p(zc, d, a(r0, k), r0, y0), p(zc, d, a(r0, k + 1), r0, y0), p(zc, d, a(r1, k + 1), r1, y1), p(zc, d, a(r1, k), r1, y1), y0 === y1 ? DOWN : mid(d, c));
    }
  };
  const back = z - s * D, front = z + s * D, thick = 0.075, n = near ? 12 : 5;
  round(back, -s, () => 0); round(front, s, (r) => Math.acos(C / r));
  // the hollow, its rim, the two edges of the opening, the seat
  const inner = (y: number) => 0.47 + 0.15 * y / H - thick, ring = (y: number, k: number) => { const r = inner(y), a = Math.acos(C / r); return p(front, s, a + (2 * Math.PI - 2 * a) * k / n, r, y); }, rim = (k: number) => { const a = Math.acos(C / 0.62); return p(front, s, a + (2 * Math.PI - 2 * a) * k / n, 0.62, H); };
  for (let k = 0; k < n; k++) { const c = ring(1, k).add(ring(1, k + 1)).multiplyScalar(0.5); kit.quad(ring(SEAT, k), ring(SEAT, k + 1), ring(H, k + 1), ring(H, k), v3(x - c.x, 0, front - c.z)); kit.quad(ring(H, k), ring(H, k + 1), rim(k + 1), rim(k), UP); }
  const plane = front + s * C, wide = (y: number) => Math.sqrt((0.47 + 0.15 * y / H) ** 2 - C * C), hollow = (y: number) => Math.sqrt(inner(y) ** 2 - C * C), out = v3(0, 0, s);
  for (const t of [-1, 1]) kit.quad(v3(x + t * hollow(SEAT), SEAT, plane), v3(x + t * wide(SEAT), SEAT, plane), v3(x + t * wide(H), H, plane), v3(x + t * hollow(H), H, plane), out);
  kit.quad(v3(x - wide(0), 0, plane), v3(x + wide(0), 0, plane), v3(x + wide(SEAT), SEAT, plane), v3(x - wide(SEAT), SEAT, plane), out);
  kit.fan(Array.from({ length: n + 1 }, (_, k) => ring(SEAT, k)), UP);
  // the rim of the first and the earth in it
  const m = near ? 14 : 6, arc = (r: number, k: number) => { const a = Math.PI - Math.acos(D / 0.62); return p(back, -s, -a + 2 * a * k / m, r, H); }; for (let k = 0; k < m; k++) kit.quad(arc(0.54, k), arc(0.54, k + 1), arc(0.62, k + 1), arc(0.62, k), UP);
  level(kit, 'bedEarth', x - 0.5, x + 0.5, back - s * 0.5, back + s * 0.22, H - 0.02);
  // the tree: a thin crooked stem, a loose head of small grey-green leaves
  const high = [1.95, 2, 1.5, 1.6][i], at = (u: number, v: number, y: number) => v3(x + u, H + y, back + v), R = 0.36 * high;
  kit.material = 'timberPale'; bar(kit, at(0, 0, -0.05), at(0.05, 0.03, high * 0.36), 0.04, 5); for (const [u, v] of [[0.26, 0.1], [-0.22, 0.16], [0.02, -0.27]]) bar(kit, at(0.05, 0.03, high * 0.34), at(u, v, high * 0.7), 0.022, 4);
  kit.material = 'lawn';
  for (let k = 0, c = near ? 30 : 6; k < c; k++) {
    const t = k * 2.4 + i, up = (k + 0.5) / c * 2 - 1, q = R * Math.sqrt(1 - up * up) * (0.6 + 0.4 * ((k * 0.618 + i * 0.3) % 1)), r = (near ? 0.17 : 0.4) * (0.75 + 0.5 * ((k * 0.73) % 1)), o = at(Math.cos(t) * q, Math.sin(t) * q, high * (0.66 + 0.32 * up));
    const e = Array.from({ length: 4 }, (_, j) => v3(o.x + Math.cos(t + j * 1.571) * r, o.y + (j % 2 ? 0.07 : -0.06), o.z + Math.sin(t + j * 1.571) * r)), top = v3(o.x + r * 0.3, o.y + r * 0.95, o.z), low = v3(o.x, o.y - r * 0.8, o.z + r * 0.2);
    for (let j = 0; j < 4; j++) { const b = e[j], d = e[(j + 1) % 4], g = b.clone().add(d).multiplyScalar(0.5).sub(o); kit.tri(b, d, top, g.clone().setY(r * 0.5)); kit.tri(b, d, low, g.clone().setY(-r * 0.5)); }
  }
}

/** The long ramp in two flights from the yard down to the lower ground, between high white walls: from the west a tower of a wall. */
function longRamp(kit: MeshKit, ground: Ground, detail: Detail) {
  const w = 35.5, e = 6, n = -31.25, s = -34.85, top = 0.9, t = 0.25, land = -1.6, end = -3.35, low = Math.min(...[[w, n], [w, s], [20, s], [8, s], [W, n]].map(([x, z]) => ground(x, z)), -4.4) - 1;
  if (detail === 2) { block(kit, 'white', e, w, s, n, low, top, [false, true]); return; }
  // the wall to the brick, with the way in under the landing
  pierced(kit, 'white', 'N', n, e, w, low, top, [{ a: 29.3, b: 32.2, y0: low, y1: -2 }], 2.6, 'limeDark', 'limeSmoke');
  face(kit, 'concrete', 'W', w, s, n, low, top); face(kit, 'concrete', 'S', s, e, w, low, top);
  if (detail === 0) { const { f } = looking(kit, 'W', w); joints(f, -n, -s, -6.5, top - 0.2, [1.75, 1.05], 'limeTan'); const g = looking(kit, 'S', s).f; joints(g, -w, -8.8, -6.5, top - 0.2, [2.4, 1.05], 'limeTan'); }
  face(kit, 'white', 'S', n - t, e, W, end - 0.4, top); face(kit, 'white', 'S', n - t, W, w - t, land - 0.05, top); face(kit, 'white', 'N', s + t, e, w - t, end - 0.4, top); face(kit, 'white', 'E', w - t, s + t, n - t, land, top);
  for (const [z0, z1] of [[n - t, n], [s, s + t]]) { level(kit, 'white', e, w, z0, z1, top); face(kit, 'white', 'E', e, z0, z1, low, top); } level(kit, 'white', w - t, w, s + t, n - t, top);
  block(kit, 'white', e, W, -33.03, -32.83, end - 0.4, top);
  const slope = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => { kit.material = 'concrete'; kit.quad(v3(x0, y0, z0), v3(x1, y1, z0), v3(x1, y1, z1), v3(x0, y0, z1), UP); };
  slope(e, W, 0, land, -32.83, n - t); slope(W, w - t, land, land, s + t, n - t); slope(e, W, end, land, s + t, -33.03);
  face(kit, 'white', 'E', e, -32.83, n - t, low, 0); face(kit, 'concrete', 'E', e, s + t, -33.03, low, end);
  // the covered way along the brick, to the chapels for the dead
  level(kit, 'concrete', e, 28.8, n, SOUTH, -1.84); level(kit, 'concrete', e, 28.8, n, SOUTH, -2.04, true); face(kit, 'concrete', 'W', 28.8, n, SOUTH, -2.04, -1.84); face(kit, 'limeDark', 'W', e, n, SOUTH, low, -1.84); face(kit, 'white', 'W', e, n, SOUTH, -1.84, 0);
  for (const [a, b] of [[20.8, 23.6], [11.5, 14.3]]) face(kit, 'glass', 'S', SOUTH, a, b, -4.2, -2.1, 0.03);
}

/** The west side: brick round a deep opening, in it the white wall behind the altar with light over it; before it a terrace with the old shrine; the way in to the chapels for the dead. */
function west(kit: MeshKit, ground: Ground, detail: Detail) {
  const far = detail === 2, near = detail === 0, n = -9.4, s = -24.45, court = Math.min(-4.35, ground(W, -21), ground(W, -27), ground(W, SOUTH)) - 1, high = Math.min(-0.75, ground(W, 0), ground(W, n)) - 1, HI = 6.5;
  face(kit, BRICK, 'W', W, n, 0, high, TOP); face(kit, BRICK, 'W', W, SOUTH, s, court, TOP); face(kit, BRICK, 'W', W, s, n, HI, TOP); face(kit, BRICK, 'S', SOUTH, 6, W, court, 0);
  face(kit, BRICK, 'N', 0, W - 0.14, W, high, TOP); face(kit, 'white', 'N', 0, 28.6, W - 0.14, high, 7.55);
  if (far) { face(kit, 'white', 'W', 27.6, s, n, court, HI); level(kit, 'white', 27.6, W, s, n, HI, true); face(kit, 'white', 'S', n, 27.6, W, court, HI); face(kit, 'white', 'N', s, 27.6, W, court, HI); }
  else {
    level(kit, 'white', 28.6, W, s, n, HI, true); face(kit, 'white', 'E', 28.6, s, n, HI, TOP);
    face(kit, 'white', 'W', 27.2, s, n, court, 6.55); level(kit, 'white', 26.95, 27.2, s, n, 6.55); face(kit, 'glass', 'W', 26.95, s, n, 6.55, 7.9); face(kit, 'white', 'W', 27.2, s, n, 7.9, TOP);
    level(kit, 'white', 26.95, 27.2, s, n, 7.9, true);
    for (const z of near ? [-11.8, -14.33, -16.9, -19.45, -22] : [-14.33, -19.45]) face(kit, 'iron', 'W', 26.95, z - 0.05, z + 0.05, 6.55, 7.9, 0.04);
    // beams tie the brick to the wall; tall glass at both ends lights the font and the chapel
    kit.material = 'white'; for (const z of [-14.33, -19.45]) kit.beam(v3(27.2, 6.95, z), v3(28.6, 7.2, z), 0.3, 0.6, UP);
    for (const [z, way] of [[n, 'S'], [s, 'N']] as const) { const y = way === 'S' ? -0.75 : court; face(kit, 'white', way, z, 26.95, 27.2, 6.55, ROOF); face(kit, 'white', way, z, 28.6, W, court, HI); pierced(kit, 'white', way, z, 27.2, 28.6, court, ROOF, [{ a: 27.32, b: 28.45, y0: Math.max(y, -0.7), y1: HI - 0.1 }], 0.2, 'glass'); }
    // the way in: a lintel of dark sheets, glass, a dark wall
    block(kit, 'iron', 27.2, 27.95, s, -20.05, -1.4, -0.72); face(kit, 'glass', 'W', 27.6, -22.05, -20.2, court, -1.4); face(kit, 'iron', 'W', 27.75, s, -22.05, court, -1.4); face(kit, 'iron', 'N', -22.05, 27.2, 27.75, court, -1.4); face(kit, 'glass', 'N', -20.2, 27.2, 27.6, court, -1.4);
    if (near) { for (const z of [-20.2, -21.12, -22.02]) face(kit, 'lead', 'W', 27.6, z - 0.03, z + 0.03, court, -1.4, 0.05); for (let k = 1; k < 6; k++) { const z = -20.05 + (s + 20.05) * k / 6; bar(kit, v3(27.93, -1.2, z), v3(27.22, 0.35, z), 0.018, 4); } }
  }
  // the terrace: the ground as high as the street, held by a white wall that hides the stair beside it
  const x = 35.1, z = -18.5, up = -0.75, top = 0.65, low = Math.min(ground(x, z), ground(x, -9), ground(x, 0), -4.3) - 1;
  level(kit, 'gravel', W, x - 0.25, z + 0.25, 0, up); face(kit, 'white', 'W', x, z, 0, low, top); face(kit, 'white', 'S', z, W, x, low, top); face(kit, 'white', 'E', x - 0.25, z + 0.25, 0, up, top); face(kit, 'white', 'N', z + 0.25, W, x - 0.25, up, top);
  level(kit, 'white', x - 0.25, x, z, 0, top); level(kit, 'white', W, x - 0.25, z, z + 0.25, top); face(kit, 'white', 'N', 0, x - 0.25, x, low, top); face(kit, 'gravel', 'N', 0, W, x - 0.25, low, up); face(kit, 'white', 'E', W, z, z + 0.25, up, top); face(kit, 'white', 'E', W, z, n, low, up);
  if (far) return;
  const c = near ? 20 : 5, at = (k: number) => -12 - 7.2 * k / c;
  level(kit, 'stone', 27.2, W, -12, n, up); for (let k = 0; k < c; k++) { const y = up - (k + 1) * 3.6 / c; level(kit, 'stone', 27.2, 28.95, at(k + 1), at(k), y); face(kit, 'stone', 'S', at(k), 27.2, 28.95, y, y + 3.6 / c); }
  shrine(kit, 32.1, -14.3, up, detail);
}

/** The old image of Our Lady under a little roof of tiles on four posts. */
function shrine(kit: MeshKit, x: number, z: number, y: number, detail: Detail) {
  const eaves = y + 2.75, r = 1.05, apex = v3(x, eaves + 0.75, z), q = ([[-r, -r], [r, -r], [r, r], [-r, r]] as const).map(([a, b]) => v3(x + a, eaves, z + b));
  block(kit, 'stone', x - 0.95, x + 0.95, z - 0.95, z + 0.95, y, y + 0.15);
  for (const a of [-0.7, 0.7]) for (const b of [-0.7, 0.7]) block(kit, 'white', x + a - 0.1, x + a + 0.1, z + b - 0.1, z + b + 0.1, y + 0.15, eaves - 0.16, [false, false]);
  block(kit, 'white', x - 0.86, x + 0.86, z - 0.86, z + 0.86, eaves - 0.18, eaves - 0.01);
  for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4]; kit.material = 'tile'; kit.tri(a, b, apex, a.clone().add(b).multiplyScalar(0.5).sub(v3(x, 0, z)).setY(1)); }
  kit.material = 'tile'; kit.quad(q[0], q[1], q[2], q[3], DOWN);
  block(kit, 'stone', x - 0.28, x + 0.28, z - 0.28, z + 0.28, y + 0.15, y + 1.05);
  if (detail === 0) { kit.material = 'limeOld'; figure(kit, x, z, y + 1.05, 1.1, detail); }
}

/** The bell tower: a slab of a tower on a foot of bare concrete, open right through under its top; an arm to the south makes a cross of it. */
function tower(kit: MeshKit, low: number, detail: Detail) {
  const x0 = NAVE, x1 = 8.72, z0 = END, z1 = -34.85, top = 24.6, foot = 1.08, a = 6.38, b = 8.4, y0 = 16.55, y1 = 23.85, far = detail === 2;
  for (const w of ['E', 'W'] as const) { face(kit, 'concrete', w, w === 'E' ? x0 : x1, z0, z1, low, foot); face(kit, 'white', w, w === 'E' ? x0 : x1, z0, z1, foot, top); }
  for (const w of ['N', 'S'] as const) { const p = w === 'N' ? z1 : z0; face(kit, 'concrete', w, p, x0, x1, low, foot); if (far) { face(kit, 'white', w, p, x0, x1, foot, top); face(kit, 'limeTan', w, p, a, b, y0, y1, 0.05); } else pierced(kit, 'white', w, p, x0, x1, foot, top, [{ a, b, y0, y1 }], (z1 - z0) / 2); }
  level(kit, 'lead', x0, x1, z0, z1, top); block(kit, 'white', x0, x1, z0 - 1.06, z0, 15.1, 16.45);
  if (far) return;
  face(kit, 'lead', 'E', x0, -36.5, -35.3, -2.3, -1.1, 0.03);
  if (detail === 0) {
    for (const [w, p, u0, u1] of [['E', x0, z0, z1], ['W', x1, z0, z1], ['N', z1, x0, x1], ['S', z0, x0, x1]] as const) face(kit, 'limeDark', w, p, u0, u1, foot - 0.03, foot + 0.03, 0.012);
    // the pipe in the corner, two loudspeakers in place of bells
    kit.material = 'ironWhite'; bar(kit, v3(b - 0.12, y0, z1 - 0.5), v3(b - 0.12, y1, z1 - 0.5), 0.05, 6); kit.material = 'iron'; bar(kit, v3(a + 0.02, 18.3, z1 - 0.9), v3(a + 0.55, 18.75, z1 - 0.9), 0.03, 4); block(kit, 'iron', a, a + 0.32, z1 - 1.1, z1 - 0.7, 18, 18.35); block(kit, 'iron', a, a + 0.3, z1 - 1.05, z1 - 0.75, 17.2, 17.45);
  }
}

/** The drives beside it, their middles by the laser: [z, height] from the street down. */
const EAST: readonly P2[] = [[1.6, -0.1], [-2, -0.2], [-4, -0.5], [-8, -1.15], [-12, -2], [-16, -2.8], [-20, -3.38], [-34, -3.38]];
const WEST: readonly P2[] = [[1.6, -0.71], [0, -0.78], [-4, -1.4], [-8, -2.25], [-12, -3], [-16, -3.75], [-20, -4.38], [-31.2, -4.4]];
/** The street before the porch, level across, falling to the west: [x, height]; it ends at a wall over Rua Trindade Coelho. */
const STREET: readonly P2[] = [[-38, -0.06], [-10, -0.2], [14, -0.44], [41, -0.76]];
const street = (x: number) => { let k = 1; while (k < STREET.length - 1 && x > STREET[k][0]) k++; const [[a, h], [b, g]] = [STREET[k - 1], STREET[k]]; return h + (g - h) * (x - a) / (b - a); };
/** The ways round it: the pavement and the place for cars before the porch, the drives down on both sides, the court they come to in the west. */
function around(kit: MeshKit, ground: Ground, detail: Detail) {
  const near = detail === 0;
  const drive = (x0: number, x1: number, way: readonly P2[], wall: 'W' | 'E') => {
    for (let k = 0; k + 1 < way.length; k++) {
      const [[z1, h1], [z0, y0]] = [way[k], way[k + 1]], up = (x: number) => z1 === 1.6 ? street(x) : h1, y1 = up(wall === 'W' ? x1 : x0); // it leaves the street without a step
      kit.material = 'asphalt'; kit.quad(v3(x0, y0, z0), v3(x1, y0, z0), v3(x1, up(x1), z1), v3(x0, up(x0), z1), UP);
      const x = wall === 'W' ? x1 : x0, foot = Math.min(y0, y1, ground(x, z0), ground(x, z1)) - 0.8; kit.material = 'concrete'; kit.quad(v3(x, foot, z0), v3(x, foot, z1), v3(x, y1, z1), v3(x, y0, z0), v3(wall === 'W' ? 1 : -1, 0, 0));
    }
    const [z, y] = way[way.length - 1]; face(kit, 'concrete', 'S', z, x0, x1, Math.min(y, ground(x0, z), ground(x1, z)) - 0.8, y);
  };
  drive(-38, E, EAST, 'E'); level(kit, 'asphalt', E, -27, GAP[1], -19.7, -3.38); drive(35.1, 42.4, WEST.slice(0, 7), 'W'); drive(W, 42.4, WEST.slice(6), 'W');
  // the pavement at the foot of the brick in the west, a step along the porch where the street has fallen a little
  level(kit, 'paving', W, 30.9, -31.2, -18.5, -4.26); face(kit, 'stone', 'W', 30.9, -31.2, -18.5, -4.5, -4.26);
  // the court between the kerb and the drive, up to the terrace's wall
  kit.material = 'asphalt'; kit.quad(v3(30.9, -4.38, -20), v3(35.1, -4.38, -20), v3(35.1, -4.144, -18.5), v3(30.9, -4.38, -18.5), UP);
  level(kit, 'stone', -12, 15.1, 0, 0.36, -0.2); face(kit, 'stone', 'N', 0.36, -12, 15.1, -1.4, -0.2);
  for (let k = 0; k + 1 < STREET.length; k++) {
    const [[a, h], [b, g]] = [STREET[k], STREET[k + 1]], flat = (m: string, x0: number, x1: number, z0: number, z1: number, over: number) => { kit.material = m; kit.quad(v3(x0, street(x0) + over, z0), v3(x1, street(x1) + over, z0), v3(x1, street(x1) + over, z1), v3(x0, street(x0) + over, z1), UP); };
    flat('asphalt', a, b, 1.6, 17, 0); flat('paving', Math.max(a, E), Math.min(b, 35.1), 0, 1.6, 0.1); kit.material = 'stone'; kit.quad(v3(Math.max(a, E), street(Math.max(a, E)) - 0.1, 1.6), v3(Math.min(b, 35.1), street(Math.min(b, 35.1)) - 0.1, 1.6), v3(Math.min(b, 35.1), street(Math.min(b, 35.1)) + 0.1, 1.6), v3(Math.max(a, E), street(Math.max(a, E)) + 0.1, 1.6), v3(0, 0, 1));
    const foot = Math.min(h, g, ground(a, 17), ground(b, 17)) - 0.8; kit.material = 'concrete'; kit.quad(v3(a, foot, 17), v3(b, foot, 17), v3(b, g, 17), v3(a, h, 17), v3(0, 0, 1));
  }
  face(kit, 'concrete', 'W', 41, 1.6, 17, Math.min(ground(41, 2), ground(41, 10), ground(41, 17)) - 0.8, -0.76); face(kit, 'concrete', 'E', -38, 1.6, 17, Math.min(-0.1, ground(-38, 2), ground(-38, 17)) - 0.8, -0.06);

  if (detail === 2) return;
  // the place for cars (the photograph from the north-east): islands with kerbs, a row of young silk trees, white lines
  const isle = (ring: readonly P2[], m: string, high = 0.16) => { const r = wound(ring), y = Math.max(...r.map(([x]) => street(x))) + high; kit.material = m; sheet(kit, r, y); kit.material = 'stone'; band(kit, r, y - high - 0.4, y, false, true); return y; };
  isle([[-28.1, 4.5], [-23.1, 6.4], [-26.9, 9.8], [-27.9, 9.1]], 'concrete'); isle([[-26.6, 5.7], [-23.9, 6.5], [-25.3, 8.1], [-26.8, 7.2]], 'bedEarth', 0.2);
  for (let x = -23.1; x < 27; x += 12.525) isle([[x, 6.3], [x + 12.525, 6.3], [x + 12.525, 7], [x, 7]], 'stone', 0.13); for (const x of [-10.4, 5.2, 19.6]) isle([[x, 7], [x + 2.9, 7], [x + 2.9, 9], [x, 9]], 'bedEarth', 0.18);
  for (const [k, [x, z]] of ([[-25.4, 7.1], [-19.4, 6.65], [-14, 6.65], [-8.9, 7.9], [-2.6, 6.65], [6.7, 7.9], [13.4, 6.65], [21.1, 7.9]] as const).entries()) silkTree(kit, x, street(x) + 0.15, z, k, detail);
  if (!near) return;
  const white = (x0: number, z0: number, x1: number, z1: number, w = 0.12) => { const l = Math.hypot(x1 - x0, z1 - z0), a = (z1 - z0) / l * w / 2, b = -(x1 - x0) / l * w / 2, q = (x: number, z: number) => v3(x, street(x) + 0.012, z); kit.material = 'ironWhite'; kit.quad(q(x0 + a, z0 + b), q(x1 + a, z1 + b), q(x1 - a, z1 - b), q(x0 - a, z0 - b), UP); };
  for (const [from, to] of [[-20.6, -11], [-7.4, 5], [8.2, 19.4], [22.6, 27.1]]) for (let x = from; x < to; x += 2.45) white(x, 7.05, x - 1.1, 11.4);
  for (const x of [-22.3, 4.2]) { white(x, 13.9, x + 3.6, 13.3, 0.16); const [u, v] = [x + 3.5, 13.32], q = (a: number, b: number) => v3(u + a, street(u + a) + 0.016, v + b); kit.tri(q(0.05, -0.5), q(0.15, 0.45), q(1.5, -0.25), UP); }
}

/** A young silk tree (Albizia) held up by stakes: a thin stem, an open flat crown of hanging leaves with pink flowers on it. */
function silkTree(kit: MeshKit, x: number, y: number, z: number, i: number, detail: Detail) {
  const near = detail === 0, high = [3.9, 3.6, 3.5, 3.4, 3.9, 3.6, 3.8, 3.5][i], R = 1.45, at = (u: number, h: number, v: number) => v3(x + u, y + h, z + v);
  kit.material = 'timberPale'; bar(kit, at(0, -0.2, 0), at(0.1, high * 0.52, 0.05), 0.055, near ? 5 : 3);
  const arms = near ? 5 : 3; for (let k = 0; k < arms; k++) { const t = k * 2 * Math.PI / arms + i; bar(kit, at(0.1, high * 0.5, 0.05), at(Math.cos(t) * R * 0.6, high * 0.84, Math.sin(t) * R * 0.6), 0.03, near ? 4 : 3); }
  if (near) { kit.material = 'timber'; for (let k = 0; k < 3; k++) { const t = k * 2.09 + i; bar(kit, at(Math.cos(t) * 0.24, -0.2, Math.sin(t) * 0.24), at(Math.cos(t) * 0.2, 1.35, Math.sin(t) * 0.2), 0.035, 4); } }
  for (let k = 0, c = near ? 26 : 7; k < c; k++) {
    const t = k * 2.4 + i, q = R * Math.sqrt((k + 0.5) / c), r = (near ? 0.34 : 0.62) * (0.8 + 0.4 * ((k * 0.73) % 1)), o = at(Math.cos(t) * q, high * (0.94 - 0.16 * (q / R) ** 2 - 0.05 * ((k * 0.37) % 1)), Math.sin(t) * q);
    kit.material = 'lawn'; const top = v3(o.x, o.y + r * 0.35, o.z), e = Array.from({ length: 5 }, (_, j) => v3(o.x + Math.cos(t + j * 1.257) * r, o.y - r * (0.3 + 0.5 * ((j * 0.62 + k * 0.4) % 1)), o.z + Math.sin(t + j * 1.257) * r));
    for (let j = 0; j < 5; j++) { const b = e[j], d = e[(j + 1) % 5], g = b.clone().add(d).multiplyScalar(0.5).sub(o); kit.tri(b, d, top, g.clone().setY(r)); kit.tri(b, d, top, g.clone().setY(r).negate()); }
    if (near && k % 3 === 0) { kit.material = 'rose'; const f = at(o.x - x + 0.1, o.y - y + r * 0.42, o.z - z); kit.tri(f.clone().add(v3(-0.09, 0, 0.05)), f.clone().add(v3(0.09, 0, 0.05)), f.clone().add(v3(0, 0.1, -0.03)), v3(0, 0.6, 1)); kit.tri(f.clone().add(v3(-0.09, 0, 0.05)), f.clone().add(v3(0.09, 0, 0.05)), f.clone().add(v3(0, 0.1, -0.03)), v3(0, -0.6, -1)); }
  }
}
