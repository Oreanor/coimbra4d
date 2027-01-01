import type { Builder } from '../build.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, front, v3, window, type Detail, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The soap works of Augusto Luís Martha at Santa Clara as they stood about 1934.
// Plan: the town plan of 1934 in lines and De Gröer's plan of 1932-38, which draws
// the roofs. Six gabled sheds side by side, their ends on the eastern lane; a low
// range along the western street, which lies six metres higher; a yard of three
// corners between them. Heights: the ridge of the northern shed runs level from
// street to lane on an air photograph of 1955-75, good to about a metre.
// The southern wall, its small sashes three metres apart on two floors and the
// wide gate of the low part, is that of the photograph; the other windows are of
// the same kind by analogy. The gates on the lane and the date of the stack are guesses.
//
// Frame: x to the north along the lane, z out to the lane, floor 21.5.

type P = readonly [number, number];
type V = ReturnType<typeof v3>;
const SKIN: Skin = { wall: 'white', trim: 'limeSand', roof: 'tileOld' };
const RISE = 2.5, UP = v3(0, 1, 0);

/** Each shed: its two sides, where it ends behind on either side and under the ridge, its eaves. */
type Shed = { x: P; back: readonly [number, number, number]; eaves: number; from?: number; gate?: boolean };
export const SHEDS: readonly Shed[] = [
  { x: [35.8, 23.9], back: [-39.4, -42.1, -44.9], eaves: 8.1 },
  { x: [23.9, 11.9], back: [-44.9, -47.6, -50.4], eaves: 8.1, gate: true },
  { x: [11.9, 0], back: [-39.7, -39.7, -39.7], eaves: 8.1 },
  { x: [0, -11.9], back: [-39.2, -31.5, -25.2], eaves: 8.1, gate: true },
  { x: [-11.9, -23.9], back: [-25, -25, -25], eaves: 7.7 },
  { x: [-23.9, -35.6], back: [-25, -25, -25], eaves: 7.7 },
  // the western ends of the last two are lower
  { x: [-11.9, -23.9], back: [-36.9, -37.4, -37.8], eaves: 5.6, from: -25 },
  { x: [-23.9, -34], back: [-37.8, -38.2, -38.6], eaves: 5.6, from: -25 }
];
/** The low range along the western street. */
export const RANGE: readonly P[] = [[11.9, -39.7], [11.9, -50.4], [-10, -60.5], [-10.9, -52.3], [-31.6, -53.8], [-32.4, -43.6], [-15, -41.4], [0, -39.7]];
/** Its roof leans a little to the street: De Gröer leaves it as light as the slopes that look north and west. */
export const rangeTop = (z: number) => 9.4 + (z + 60.5) * 0.045;
export const STACK = { x: -27.4, z: -40.9, top: 20 } as const;

/** A wall from p to q as seen from outside, left to right. */
function wall(kit: MeshKit, p: P, q: P, y0: number, y1: number, rows: readonly Row[], detail: Detail, land: (x: number, z: number) => number, n?: number, hide?: (u: number, y: number) => boolean, step = 4.6) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (l < 0.3 || y1 - y0 < 0.1) return;
  const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -(q[1] - p[1]) / l, (q[0] - p[0]) / l);
  front(f, -l / 2, l / 2, y0, y1, rows, SKIN, detail, { step, land, cellar: false, ...(n ? { n } : {}), ...(hide ? { hide } : {}) });
  return f;
}
const pane = (y: number, h: number, w = 0.48) => window(y, h, w, { frame: 0.12, bars: [2, 4] });

/** The edge of a roof along a-b, seen from outside: the ends of the tiles and what is under them back to the wall, `over` behind. */
function verge(kit: MeshKit, a: V, b: V, out: V, over: number, t = 0.12) {
  const low = (p: V, k: number) => p.clone().addScaledVector(out, k).setY(p.y - t);
  kit.material = SKIN.roof; kit.quad(low(a, 0), low(b, 0), b, a, out);
  if (over > 0) { kit.material = SKIN.wall; kit.quad(low(a, 0), low(b, 0), low(b, -over), low(a, -over), v3(0, -1, 0)); }
}

/** A boiler's stack of brick, round and tapering, with a plain collar. */
function roundChimney(kit: MeshKit, x: number, z: number, foot: number, top: number, detail: Detail) {
  const n = [14, 9, 6][detail];
  kit.material = 'brick';
  turned(kit, x, z, [[1.15, foot], [1.15, foot + 2], [0.98, foot + 2.2], [0.62, top - 0.9], [0.78, top - 0.75], [0.78, top - 0.2], [0.66, top], [0.4, top]], n);
}

export const soapWorks: Builder = (kit, it, ground, detail) => {
  const low = (ps: readonly P[]) => Math.min(...ps.map(([x, z]) => ground(x, z))) - 1;
  for (const s of SHEDS) {
    const [a, b] = s.x, m = (a + b) / 2, z0 = s.from ?? 0, e = s.eaves, top = e + RISE, [za, zm, zb] = s.back;
    const foot = low([[a, z0], [b, z0], [a, za], [b, zb]]), tall = e > 7;
    const rows = tall ? [pane(0.8, 1.5), pane(4.9, 1.5)] : [pane(1.6, 1.5)];
    // the end on the lane, or that of the lower part over nothing: only where it shows
    if (z0 === 0) {
      const f = wall(kit, [b, 0], [a, 0], foot, e, rows, detail, ground, 3, s.gate ? (u, y) => Math.abs(u) < 2.4 && y < 4 : undefined)!;
      if (s.gate && detail < 2) { kit.material = 'limeSand'; f.panel(-1.85, 1.85, 0, 3.75, 0.05); kit.material = 'door'; f.panel(-1.6, 1.6, 0, 3.5, 0.08); }
      kit.material = SKIN.wall; kit.tri(v3(b, e, 0), v3(a, e, 0), v3(m, top, 0), v3(0, 0, 1));
      if (detail < 2) { kit.material = 'dark'; f.panel(-0.35, 0.35, e + 0.55, e + 1.35, 0.02); }
    }
    // behind, bent where the plan bends
    wall(kit, [a, za], [m, zm], foot, e, [], detail, ground); wall(kit, [m, zm], [b, zb], foot, e, [], detail, ground);
    kit.material = SKIN.wall;
    kit.tri(v3(a, e, za), v3(m, e, zm), v3(m, top, zm), v3(0, 0, -1)); kit.tri(v3(m, e, zm), v3(b, e, zb), v3(m, top, zm), v3(0, 0, -1));
    // the long sides: windows only on the two outer ones
    wall(kit, [a, z0], [a, za], foot, e, a > 35 ? rows : [], detail, ground, undefined, (u) => u > 0);
    const side = wall(kit, [b, zb], [b, z0], foot, e, b < -33 && tall ? rows : [], detail, ground, undefined, undefined, 3.1);
    if (side && b < -33 && !tall && detail < 2) {
      // two wide leaves of boards under a beam
      const u = 0.4, h = 1.75, sill = ground(b - 0.6, (z0 + zb) / 2) + 0.05, head = Math.min(e - 0.7, sill + 3.6);
      kit.material = 'timberDark'; side.panel(u - h, u + h, sill, head, 0.03);
      kit.material = 'limeSand'; side.block(u - h - 0.2, u + h + 0.2, head, head + 0.22, 0, 0.06);
      if (detail === 0) { kit.material = 'timber'; for (const x of [-h + 0.06, -0.05, 0.05, h - 0.06]) side.block(u + x - 0.05, u + x + 0.05, sill, head, 0.03, 0.07); for (const y of [0.35, 0.9]) side.block(u - h, u + h, sill + (head - sill) * y - 0.06, sill + (head - sill) * y + 0.06, 0.03, 0.07); }
    }
    // a thin string between the two floors of the southern wall
    if (side && b < -33 && tall && detail < 2) { kit.material = SKIN.wall; const l = Math.abs(z0 - zb) / 2; side.block(-l, l, 3.75, 3.87, 0, 0.04); }
    // two slopes of tiles, a little over the lane and the outer walls
    const o = z0 === 0 ? 0.25 : 0, ea = a > 35 ? 0.35 : 0, eb = b < -33 ? 0.35 : 0, k = RISE / ((a - b) / 2);
    kit.material = SKIN.roof;
    kit.quad(v3(m, top, z0 + o), v3(a + ea, e - ea * k, z0 + o), v3(a + ea, e - ea * k, za - 0.03), v3(m, top, zm - 0.03), v3(k, 1, 0));
    kit.quad(v3(m, top, z0 + o), v3(b - eb, e - eb * k, z0 + o), v3(b - eb, e - eb * k, zb - 0.03), v3(m, top, zm - 0.03), v3(-k, 1, 0));
    if (detail < 2) {
      const at = (x: number, z: number) => v3(x, top - Math.abs(x - m) * k, z), east = v3(0, 0, 1), west = v3(0, 0, -1), ends: [V, V, V, number][] = [];
      if (z0 === 0) ends.push([at(a + ea, o), at(m, o), east, o], [at(m, o), at(b - eb, o), east, o]); else ends.push([at(a, z0), at(m, z0), east, 0], [at(m, z0), at(b - eb, z0), east, 0]);
      ends.push([at(a + ea, za - 0.03), at(m, zm - 0.03), west, 0], [at(m, zm - 0.03), at(b - eb, zb - 0.03), west, 0]);
      if (ea) ends.push([at(a + ea, z0 + o), at(a + ea, za), v3(1, 0, 0), ea]);
      if (eb) ends.push([at(b - eb, z0 + o), at(b - eb, zb), v3(-1, 0, 0), eb]);
      for (const [p, q, out, over] of ends) verge(kit, p, q, out, over);
    }
    if (detail === 0) {
      kit.material = 'tile'; kit.beam(v3(m, top + 0.03, z0 + o), v3(m, top + 0.03, zm), 0.24, 0.12, UP, [true, true]);
      // small lights in the southern slope, as on the photograph
      const c = b + (a - b) * 0.27, y = e + (c - b) * k + 0.06, half = 0.5;
      kit.material = 'glass';
      for (const z of [z0 - 8, z0 - 17]) if (z > zm + 3 && z0 === 0) kit.quad(v3(c - half, y - half * k, z - 0.5), v3(c - half, y - half * k, z + 0.5), v3(c + half, y + half * k, z + 0.5), v3(c + half, y + half * k, z - 0.5), v3(-k, 1, 0));
    }
  }
  // the range on the western street
  RANGE.forEach((p, i) => {
    const q = RANGE[(i + 1) % RANGE.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), out = v3(-(q[1] - p[1]) / l, 0, (q[0] - p[0]) / l), foot = low([p, q]);
    const y = Math.min(rangeTop(p[1]), rangeTop(q[1])), street = i === 1 || i === 3, yard = i === 5 || i === 6;
    const at = Math.max(ground(...p), ground(...q));
    wall(kit, p, q, foot, y, street && y - at > 2 ? [pane(at + 0.75, 0.9)] : yard ? [pane(y - 2.6, 1.5)] : [], detail, ground);
    kit.material = SKIN.wall;
    const hi = rangeTop(p[1]) > rangeTop(q[1]) ? p : q;
    kit.tri(v3(p[0], y, p[1]), v3(q[0], y, q[1]), v3(hi[0], rangeTop(hi[1]), hi[1]), out);
    if (detail < 2 && i > 0 && i < 7) { const o = 0.15, [c, d] = [p, q].map(([x, z]) => v3(x + out.x * o, rangeTop(z) + 0.02, z + out.z * o)); verge(kit, c, d, out, o); kit.material = SKIN.roof; kit.quad(c, d, v3(q[0], d.y, q[1]), v3(p[0], c.y, p[1]), UP); }
  });
  kit.material = SKIN.roof;
  const plate = (ps: readonly P[]) => kit.fan(ps.map(([x, z]) => v3(x, rangeTop(z) + 0.02, z)), UP);
  const [r0, r1, r2, r3, r4, r5, r6, r7] = RANGE;
  plate([r0, r1, r2, r3, r7]); plate([r7, r3, r6]); plate([r6, r3, r4, r5]);
  roundChimney(kit, STACK.x, STACK.z, ground(STACK.x, STACK.z) - 0.5, STACK.top, detail);
};
