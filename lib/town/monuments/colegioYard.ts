import type { Builder } from '../build.ts';
import { facade, ledge, v3, type Ground, type MeshKit } from './modernParts.ts';

/*
 * The yard before the college of Rainha Santa Isabel (ticket 382), in the college's own frame: +x south along its front, +z out to the west, heights over its floor.
 * Levels and edges: the laser survey of 2024, to about 0.2 m; what is pale and what is asphalt: the air photograph of 2025; the white wall with its swelling top: the old photograph coimbra-211.
 * GUESSED: how high the parapet over the retaining wall is, and what that wall is faced with.
 */
type P = readonly [number, number];
const UP = v3(0, 1, 0);

/** The edge over the lane below: along the front, then round to the south. */
export const YARD_EDGE: readonly P[] = [[-19, 6.2], [-12, 6.2], [-5, 6.2], [2, 6.3], [9, 6.3], [16, 6.3], [22, 6.3], [26, 6.3], [30, 5.7], [33, 4.6], [36, 2.9], [39, 0.6], [41.2, -2.2], [44, -4.6], [48, -7.4], [52, -9], [57, -10.6]];
/** The yard's level at a place: nearly flat, and from the steps to the north tower a ramp down to the street. */
export function yardLevel(u: number, z: number) {
  const line: readonly P[] = [[-34, -1.5], [-26, -1.62], [-20, -1.55], [-18, -1.38], [-14, -0.92], [-10, -0.5], [-6, -0.14], [-2, -0.03], [14, 0.02], [24, -0.15], [40, -0.27], [57, -0.45]];
  let i = 0; while (i + 2 < line.length && u > line[i + 1][0]) i++;
  const [[a, p], [b, q]] = [line[i], line[i + 1]], t = Math.max(0, Math.min(1, (u - a) / (b - a)));
  return p + (q - p) * t - Math.max(0, Math.min(6.5, z)) * (u < -18 ? 0.045 : 0.025);
}
/** The far edge of the yard at `u`. */
const edgeAt = (u: number) => { const e = YARD_EDGE; if (u <= e[0][0]) return 6.2; let i = 0; while (i + 2 < e.length && u > e[i + 1][0]) i++; const [[a, p], [b, q]] = [e[i], e[i + 1]]; return p + (q - p) * (u - a) / (b - a); };

/** A wall along a line, its outer side down into the land, its inner from the yard up to a parapet with a coping. */
function retaining(kit: MeshKit, line: readonly P[], ground: Ground, high: number, thick: number, far: boolean) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, p], [b, q]] = [line[i], line[i + 1]], l = Math.hypot(b - a, q - p), [nx, nz] = [-(q - p) / l, (b - a) / l], out = v3(nx, 0, nz), into = v3(-nx, 0, -nz), at = (u: number, z: number, y: number, d: number) => v3(u + nx * d, y, z + nz * d);
    const [ya, yb] = [yardLevel(a, p), yardLevel(b, q)], [fa, fb] = [[a, p], [b, q]].map(([u, z]) => Math.min(ground(u + nx, z + nz), ground(u, z)) - 0.8);
    kit.material = 'concrete'; kit.quad(at(a, p, fa, 0), at(b, q, fb, 0), at(b, q, yb + high, 0), at(a, p, ya + high, 0), out);
    kit.quad(at(a, p, ya - 0.05, -thick), at(b, q, yb - 0.05, -thick), at(b, q, yb + high, -thick), at(a, p, ya + high, -thick), into);
    if (far) { kit.quad(at(a, p, ya + high, 0), at(b, q, yb + high, 0), at(b, q, yb + high, -thick), at(a, p, ya + high, -thick), UP); continue; }
    // the coping a little over both faces
    const c = 0.05, h = 0.1; kit.material = 'stone';
    kit.quad(at(a, p, ya + high + h, c), at(b, q, yb + high + h, c), at(b, q, yb + high + h, -thick - c), at(a, p, ya + high + h, -thick - c), UP);
    for (const [d, n] of [[c, out], [-thick - c, into]] as const) kit.quad(at(a, p, ya + high, d), at(b, q, yb + high, d), at(b, q, yb + high + h, d), at(a, p, ya + high + h, d), n);
  }
}

const colegioRainhaYard: Builder = (kit, _it, ground, detail) => {
  const FRONT = -5.75, MID = -4.3, IN = 21.45, OUT = 30.55, TOP = 0.5, WALL = -0.2, END = -5.2;
  // the yard itself: strips across it, each from the building (or from the white wall) out to the edge; on the north it runs out on the ground
  const near = (u: number) => u < END ? u < -IN ? 0 : WALL : u < OUT ? u > IN ? 0 : Math.abs(u) < 3.85 ? MID : FRONT : -14;
  const cuts = [-37, -33, -29, -25, -IN, -19, -16, -13, -10, -7.5, END, -3.85, 0, 3.85, 8, 14, IN, 26, OUT, 33, 36, 39, 41.2, 44, 48, 52, 57], sides = detail === 2 ? [0, 1] : [0, 0.34, 0.67, 1];
  kit.material = 'asphalt';
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]], m = (a + b) / 2, z0 = near(m), y = (u: number, z: number, t: number) => { const h = yardLevel(u, z), low = ground(u, z) + 0.02; return u < -36 || u < -19.5 && t > 0.99 ? low : u < -32 ? (h + Math.max(h, low)) / 2 : h; };
    // (every strip has its points at the front line and at the same parts of the way to the edge, or hair cracks open between two)
    const split = z0 < 0 && Math.min(edgeAt(a), edgeAt(b)) > 0.5, rows = split ? [-1, ...sides] : sides;
    for (let k = 0; k + 1 < rows.length; k++) {
      const [s, t] = [rows[k], rows[k + 1]], far = (u: number) => u < -19.5 ? 9.5 : edgeAt(u), z = (u: number, w: number) => w < 0 ? z0 : split ? far(u) * w : z0 + (far(u) - z0) * w;
      kit.quad(v3(a, y(a, z(a, s), s), z(a, s)), v3(b, y(b, z(b, s), s), z(b, s)), v3(b, y(b, z(b, t), t), z(b, t)), v3(a, y(a, z(a, t), t), z(a, t)), UP);
    }
  }
  // its edge behind, over the slope south of the building
  kit.material = 'concrete'; kit.quad(v3(OUT, ground(OUT, -14) - 0.5, -14), v3(57, ground(57, -14) - 0.5, -14), v3(57, yardLevel(57, 0), -14), v3(OUT, yardLevel(OUT, 0), -14), v3(0, 0, -1));
  kit.quad(v3(57, ground(57, -14) - 0.5, -14), v3(57, ground(57, -10.6) - 0.5, -10.6), v3(57, yardLevel(57, 0), -10.6), v3(57, yardLevel(57, 0), -14), v3(1, 0, 0));
  retaining(kit, YARD_EDGE, ground, 0.9, 0.3, detail === 2);
  { const [u, z] = YARD_EDGE[0], y = yardLevel(u, z); kit.material = 'concrete'; kit.quad(v3(u, ground(u, z) - 0.8, z - 0.3), v3(u, ground(u, z) - 0.8, z), v3(u, y + 0.9, z), v3(u, y + 0.9, z - 0.3), v3(-1, 0, 0)); }

  // pale paving: along the south arcade, and round the steps of the middle
  kit.material = 'slabPale';
  const pale = (u: number, z: number) => yardLevel(u, z) + 0.03 + Math.max(0, -z - 2) * 0.04;
  for (const [a, b] of [[3.85, 10], [10, 16], [16, IN]] as const) kit.quad(v3(a, pale(a, FRONT), FRONT), v3(b, pale(b, FRONT), FRONT), v3(b, pale(b, -1.1), -1.1), v3(a, pale(a, -1.1), -1.1), UP);
  const C = 0.5, R = 5, n = detail === 2 ? 5 : 14, arc = Array.from({ length: n + 1 }, (_, i): P => { const t = Math.PI * i / n; return [C - R * Math.cos(t), -2.6 + R * Math.sin(t)]; }), ring: P[] = [[C - R, MID], ...arc, [C + R, MID]];
  for (let i = 0; i + 1 < ring.length; i++) kit.tri(v3(C, pale(C, -2.6) + 0.01, -2.6), v3(ring[i][0], pale(...ring[i]) + 0.01, ring[i][1]), v3(ring[i + 1][0], pale(...ring[i + 1]) + 0.01, ring[i + 1][1]), UP);

  // the platform before the north arcade; at its end by the steps it slopes down to the yard
  kit.material = 'paving'; kit.quad(v3(-IN, TOP, FRONT), v3(END, TOP, FRONT), v3(END, TOP, WALL - 0.3), v3(-IN, TOP, WALL - 0.3), UP);
  const T = -2.3, foot = yardLevel(-4, WALL) + 0.05;
  kit.quad(v3(END, TOP, FRONT), v3(-3.85, TOP - 0.05, FRONT), v3(-3.85, TOP - 0.05, T), v3(END, TOP, T), UP); kit.quad(v3(END, TOP, T), v3(-3.3, TOP - 0.08, T), v3(-3.3, foot, WALL), v3(END, foot, WALL), UP); kit.quad(v3(-3.85, TOP - 0.05, MID), v3(-3.3, TOP - 0.08, MID), v3(-3.3, TOP - 0.08, T), v3(-3.85, TOP - 0.05, T), UP);
  kit.material = 'concrete'; kit.quad(v3(-3.3, -0.3, MID), v3(-3.3, -0.3, WALL), v3(-3.3, foot, WALL), v3(-3.3, TOP - 0.08, T), v3(1, 0, 0)); kit.tri(v3(-3.3, -0.3, MID), v3(-3.3, TOP - 0.08, T), v3(-3.3, TOP - 0.08, MID), v3(1, 0, 0));

  // the white wall on its edge, swelling up three times
  const f = facade(kit, 0, WALL, 0, 1), thick = 0.34, low = (u: number) => yardLevel(u, WALL) - 0.25, head = (u: number) => 0.84 + Math.max(0, ...[-17.9, -13.5, -8.2].map(c => { const t = Math.abs(u - c) / 1.65; return t < 1 ? 0.34 * Math.cos(t * Math.PI / 2) ** 0.7 : 0; })), steps = detail === 2 ? 1 : detail === 1 ? 4 : 10;
  const us = [-IN, ...[-17.9, -13.5, -8.2].flatMap(c => Array.from({ length: steps + 1 }, (_, i) => c - 1.65 + 3.3 * i / steps)), END];
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]], at = f.at;
    kit.material = 'concrete'; kit.quad(at(a, low(a), 0), at(b, low(b), 0), at(b, 0.1, 0), at(a, 0.1, 0), f.out);
    kit.material = 'white'; kit.quad(at(a, 0.1, 0.05), at(b, 0.1, 0.05), at(b, head(b), 0.05), at(a, head(a), 0.05), f.out); kit.quad(at(a, head(a), 0.05), at(b, head(b), 0.05), at(b, head(b), -thick), at(a, head(a), -thick), v3(head(a) - head(b), b - a, 0));
    kit.quad(at(a, TOP - 0.02, -thick), at(b, TOP - 0.02, -thick), at(b, head(b), -thick), at(a, head(a), -thick), f.out.clone().negate()); if (detail < 2) { kit.quad(at(a, 0.1, 0), at(b, 0.1, 0), at(b, 0.1, 0.05), at(a, 0.1, 0.05), v3(0, -1, 0)); }
  }
  const e = facade(kit, END, 0, 1, 0), [p, q] = [-(WALL + 0.05), -(WALL - thick)];
  kit.material = 'white'; e.panel(p, q, -0.3, head(END), 0); kit.material = 'concrete'; e.panel(q, -T, -0.3, TOP, 0); // (the cheek of the slope)
  if (detail === 0) { kit.material = 'stone'; ledge(e, q, -T, TOP - 0.08, TOP + 0.02, 0.05, detail); }
};

export const COLEGIO_YARD_KINDS: Record<string, Builder> = { colegioRainhaYard };
