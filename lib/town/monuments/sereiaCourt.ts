import { facade, v3, type Detail, type MeshKit } from './modernParts.ts';
import { post, urn } from './sereiaParts.ts';

/**
 * The ball court of the Sereia garden: a middle walk between two low walls one can sit on, a walk on either side, benches along the trees with tiles on their backs.
 *   KNOWN: its floor is one plane by the LiDAR of 2024, no more than some 2 cm off anywhere; the walls, their posts and urns: a print of 1895-1920, photographs of
 *   2007. The tiles are of 1749 (the date is on one of them): oblong cushions of feigned marble, straps and rosettes between them, blue on white (Azulejaria de
 *   fabrico coimbrão 2014, III, p. 318), drawn after a colour view of 1960-70. On the old prints they are as light as plaster.
 * Heights from the platform before the falls, z from the falls to the gate. See dossiers/sereia-sculpture.md.
 */
export const WALLS = 70.8;
const FLAT = 84, GATE = 88.8;
/** The floor of the court. */
export const level = (u: number, z: number) => { const y = -0.744 - 0.0056 * Math.min(z, FLAT) - 0.0047 * u, t = Math.max(0, (z - FLAT) / (GATE - FLAT)); return y + (-1.4 - y) * t; };

/** A straight wall along the court, [from, to] in z: its body and the slab on it, which stands out a little. */
function wall(kit: MeshKit, u: number, half: number, up: number, [from, to]: readonly [number, number], body: string, slab: string, thick = 0.09, over = 0.035) {
  const box = (w: number, y0: number, y1: number, o: number) => {
    const q = (k: number, z: number, h: number) => v3(u + k * w, level(u, z) + h, z), [a, b] = [from - o, to + o];
    for (const k of [-1, 1]) kit.quad(q(k, a, y0), q(k, b, y0), q(k, b, y1), q(k, a, y1), v3(k, 0, 0));
    kit.quad(q(-1, a, y1), q(1, a, y1), q(1, b, y1), q(-1, b, y1), v3(0, 1, 0)); if (y0 > 0) kit.quad(q(-1, a, y0), q(1, a, y0), q(1, b, y0), q(-1, b, y0), v3(0, -1, 0));
    for (const [z, w1] of [[a, -1], [b, 1]] as const) kit.quad(q(-1, z, y0), q(1, z, y0), q(1, z, y1), q(-1, z, y1), v3(0, 0, w1));
  };
  kit.material = body; box(half, -0.6, up - thick, 0); kit.material = slab; box(half + over, up - thick, up, over);
}

/** The tiles on the back of a bench, one length of their pattern after another: a long cushion, a strap, a short cushion, a strap. */
function tiles(kit: MeshKit, s: number, from: number, to: number, detail: Detail) {
  const X = 9.745, LOW = 0.57, HIGH = 1.07, mid = (LOW + HIGH) / 2, at = (z: number, h: number, d: number) => v3(s * (X - d), level(s * 9.6, z) + h, z), way = v3(-s, 0, 0);
  const plate = (pts: readonly (readonly [number, number])[], d: number, matter: string) => { kit.material = matter; kit.fan(pts.map(([z, h]) => at(z, h, d)), way); }, oblong = (z0: number, z1: number, h0: number, h1: number, cut: number) => { const c = Math.min(cut, (z1 - z0) * 0.34); return [[z0 + c, h0], [z1 - c, h0], [z1, h0 + c], [z1, h1 - c], [z1 - c, h1], [z0 + c, h1], [z0, h1 - c], [z0, h0 + c]] as const; };
  plate([[from, LOW], [to, LOW], [to, HIGH], [from, HIGH]], 0, detail ? 'azulejoSky' : 'limeSky'); if (detail) return;
  const n = Math.round((to - from) / 1.2), step = (to - from) / n;
  for (let i = 0; i < n; i++) {
    const z = from + i * step, k = step / 1.2, cushion = (a: number, b: number, light: string) => { plate(oblong(z + a * k, z + b * k, LOW + 0.055, HIGH - 0.035, 0.07), 0.003, 'limeIce'); plate(oblong(z + (a + 0.022) * k, z + (b - 0.022) * k, LOW + 0.077, HIGH - 0.057, 0.062), 0.006, 'limeSlate'); plate(oblong(z + (a + 0.034) * k, z + (b - 0.034) * k, LOW + 0.089, HIGH - 0.069, 0.058), 0.009, 'white'); plate(oblong(z + (a + 0.062) * k, z + (b - 0.062) * k, LOW + 0.117, HIGH - 0.097, 0.05), 0.012, light); };
    cushion(0.04, 0.76, i % 3 ? 'limeSky' : 'azulejoSky'); cushion(0.9, 1.1, i % 2 ? 'limeSky' : 'azulejoSky');
    for (const c of [0.83, 1.17]) {
      const u = z + c * k, flower = (h: number) => { plate(Array.from({ length: 8 }, (_, j) => [u + Math.cos(j * Math.PI / 4) * 0.045, h + Math.sin(j * Math.PI / 4) * 0.045] as const), 0.014, 'limeIce'); plate(Array.from({ length: 6 }, (_, j) => [u + Math.cos(j * Math.PI / 3) * 0.018, h + Math.sin(j * Math.PI / 3) * 0.018] as const), 0.016, 'limeCobalt'); };
      flower(LOW + 0.06); flower(HIGH - 0.05);
      plate([[u - 0.1, mid], [u - 0.03, mid - 0.055], [u + 0.03, mid - 0.055], [u + 0.1, mid], [u + 0.03, mid + 0.055], [u - 0.03, mid + 0.055]], 0.015, 'limeIce'); plate([[u - 0.035, mid], [u, mid - 0.03], [u + 0.035, mid], [u, mid + 0.03]], 0.017, 'limeCobalt');
    }
  }
}

/** The court, `from` the last step before the platform. */
export function court(kit: MeshKit, ground: (x: number, z: number) => number, from: number, detail: Detail) {
  kit.material = 'pathSand'; const zs = [from - 0.3, ...[36, 54, FLAT, GATE].filter((z) => detail < 2 || z >= FLAT)], UP = v3(0, 1, 0);
  for (let i = 1; i < zs.length; i++) { const [a, b] = [zs[i - 1], zs[i]], q = (u: number, z: number) => v3(u, level(u, z), z); kit.quad(q(-9.7, a), q(9.7, a), q(9.7, b), q(-9.7, b), UP); }
  { const g = facade(kit, 0, GATE, 0, 1); kit.material = 'stoneOld'; for (const s of [-1, 1]) g.panel(Math.min(s * 4.1, s * 9.7), Math.max(s * 4.1, s * 9.7), Math.min(-1.5, ground(s * 7, GATE + 0.5)) - 0.1, -1.4, 0); }
  for (const s of [-1, 1]) {
    wall(kit, s * 2.1, 0.165, 0.42, [22.7, WALLS], 'stone', 'stoneOld', 0.1, 0.045);
    wall(kit, s * 9.6, 0.2, 0.56, [from, WALLS], 'stone', 'stoneOld', 0.1); wall(kit, s * 9.9, 0.15, 1.16, [from, WALLS], 'white', 'stoneOld', 0.08, 0.03);
    wall(kit, s * 9.6, 0.18, 0.64, [WALLS, FLAT], 'stone', 'stoneOld'); if (detail === 2) continue;
    tiles(kit, s, from + 0.05, WALLS - 0.05, detail);
    for (const [u, z] of [[2.1, 22.7], [2.1, WALLS], [9.55, from + 0.3]] as const) { const y = level(s * u, z); post(kit, s * u, z, y, detail); urn(kit, s * u, z, y + 1, 1.18, detail, 'stone', 1.18); }
  }
}
