import type { Builder } from '../build.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, footOf, steps, v3, type Detail, type Facade } from './modernParts.ts';

// The University's press on Rua da Ilha (Elsden, 1773 on): one flat front, four roofs round a small court, a slanting end against the cloister of Sé Velha.
// Front: Elsden's two elevations with their scale of palms (coimbra-39, portugal-176) for the openings, photographs of 2025 (commons, instituto-de-coimbra)
// for what was built. Plan: the reconstructions of 1868 and 1945 in the UNESCO dossier, book 5a, PDF 180-182, and today's outline. Roof: the municipal
// orthophotos of 2021 and 2024 and the laser survey of 2024. x along the front from its door, z outward, heights over the street before the door.
// Dossier: sites/coimbra-timeline/dossiers/university-press/README.md

type P3 = readonly [number, number, number];
const WALL = 'white', TRIM = 'stone', EAVE = 11.72, LEFT = -15.7, RIGHT = 16.85, AXES = [-14.1, -11.28, -8.46, -5.64, -2.82, 0, 2.82, 5.64, 8.46, 11.28, 14.1];
const LOW = { half: .7, y0: 1.75, y1: 4.2 }, HIGH = { half: .66, y0: 7, y1: 8.9 }, OVAL = { y: 10.35, a: .62, b: .42 };
/** The walls, from the left end of the front round by the right: x, z, top of the wall. */
export const PRESS_WALLS: readonly P3[] = [[LEFT, 0, EAVE], [RIGHT, 0, EAVE], [RIGHT, -12.5, EAVE], [18.3, -12.5, EAVE], [18.3, -17.75, EAVE], [13.2, -17.75, 14.32], [7.7, -17.75, 14.32], [-.2, -18.75, 14.8], [-6.7, -19.95, 12.05], [-8, -19.5, EAVE], [-19.6, -2.9, EAVE]];
/** The stairs beside the court took its left end between the plans of 1868 and 1945. */
const courtLeft = (year: number) => year < 1900 ? -4.6 : 1.4;

type Hole = { u: number; half: number; y0: number; y1: number };
function storey(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], detail: Detail) {
  const { kit } = f; kit.material = WALL;
  if (y1 <= y0) return;
  if (detail || !holes.length) f.panel(u0, u1, y0, y1, 0);
  else f.wall(u0, u1, y0, y1, holes.map((o) => ({ u: o.u, half: o.half, y0: o.y0, spring: o.y1, rise: 0 })), 1, { depth: .22, reveal: TRIM });
  for (const o of holes) {
    const l = o.u - o.half, r = o.u + o.half, d = detail ? .06 : -.2;
    kit.material = 'glass'; f.panel(l, r, o.y0, o.y1, d);
    if (detail === 2) continue;
    kit.material = TRIM;
    for (const [a, b, p, q] of [[l - .24, l, o.y0, o.y1], [r, r + .24, o.y0, o.y1], [l - .24, r + .24, o.y1, o.y1 + .24], [l - .24, r + .24, o.y0 - .24, o.y0]]) f.block(a, b, p, q, 0, .05);
    if (detail) continue;
    kit.material = 'white';
    const n = o.y1 - o.y0 > 2 ? 4 : 3;
    for (const u of [l + .04, o.u, r - .04]) f.panel(u - .04, u + .04, o.y0, o.y1, d + .02);
    for (let i = 0; i <= n; i++) { const y = o.y0 + .03 + (o.y1 - o.y0 - .06) * i / n; f.panel(l, r, y - .03, y + .03, d + .02); }
  }
}

function oval(f: Facade, u: number, detail: Detail) {
  const n = detail ? 8 : 16, { kit } = f, at = (k: number, g: number, d: number) => { const a = k / n * Math.PI * 2; return f.at(u + Math.cos(a) * (OVAL.a + g), OVAL.y + Math.sin(a) * (OVAL.b + g), d); };
  const disc = (g: number, d: number, matter: string) => { kit.material = matter; for (let k = 0; k < n; k++) kit.tri(f.at(u, OVAL.y, d), at(k, g, d), at(k + 1, g, d), f.out); };
  if (detail < 2) disc(.2, .04, TRIM);
  disc(0, .055, 'dark');
}

function door(f: Facade, detail: Detail) {
  const { kit } = f;
  kit.material = 'timberDark'; f.panel(-1, 1, .3, 4, .06);
  if (detail === 2) return;
  kit.material = TRIM;
  for (const s of [-1, 1]) f.block(Math.min(s * 1, s * 1.42), Math.max(s * 1, s * 1.42), 0, 4, 0, .22);
  f.block(-1.42, 1.42, 4, 4.75, 0, .22); f.block(-1.75, 1.75, 4.75, 4.95, 0, .5);
  // the plain pediment: a sunk field between three mouldings
  kit.tri(f.at(-1.6, 4.95, .24), f.at(1.6, 4.95, .24), f.at(0, 5.75, .24), f.out);
  for (const s of [-1, 1]) {
    const a = [s * 1.8, 4.95] as const, b = [0, 5.8] as const, t = .2, q = (d: number, k: number) => [f.at(a[0], a[1] + k, d), f.at(b[0], b[1] + k, d)] as const;
    const [p0, p1] = q(.5, 0), [p2, p3] = q(.5, t), [p4, p5] = q(0, t), [p6, p7] = q(.24, 0);
    kit.quad(p0, p1, p3, p2, f.out); kit.quad(p2, p3, p5, p4, v3(0, 1, 0)); kit.quad(p6, p7, p1, p0, v3(0, -1, 0));
    kit.quad(f.at(a[0], a[1], 0), p0, p2, p4, f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  if (detail) return;
  kit.material = 'timber'; for (const s of [-1, 1]) for (const y of [.55, 1.45, 2.35]) f.panel(s * .5 - .3, s * .5 + .3, y, y + .7, .08);
  kit.material = 'glass'; f.panel(-.9, .9, 3.35, 3.9, .09);
}

const universityPress: Builder = (kit, _it, ground, detail, year) => {
  const xs = PRESS_WALLS.map((p) => p[0]), zs = PRESS_WALLS.map((p) => p[1]), foot = footOf(ground, [Math.min(...xs), Math.min(...zs), Math.max(...xs), 0]) - .3;
  const urns = year < 1900, L = courtLeft(year);
  const front = facade(kit, 0, 0, 0, 1), at = (list: readonly number[], o: { half: number; y0: number; y1: number }): Hole[] => list.map((u) => ({ u, ...o }));
  storey(front, LEFT, RIGHT, foot, 5.8, at(AXES.filter((u) => u), LOW), detail);
  storey(front, LEFT, RIGHT, 5.8, EAVE, at(AXES, HIGH), detail);
  for (const u of AXES) oval(front, u, detail);
  door(front, detail);
  if (detail < 2) {
    kit.material = TRIM;
    front.block(LEFT, -1.42, foot, .75, 0, .06); front.block(1.42, RIGHT, foot, .95, 0, .06);
    front.block(RIGHT - 1.25, RIGHT, foot, 11.3, 0, .14); front.block(RIGHT - 1.4, RIGHT, foot, 1.25, 0, .24);
    if (urns) { front.block(LEFT, LEFT + 1.1, foot, 11.3, 0, .14); front.block(LEFT + 1.1, RIGHT - 1.25, 5.72, 5.9, 0, .05); }
    steps(front, 0, 1.9, .3, ground, detail);
  }
  // the other walls, each up to its roof
  for (let i = 1; i < PRESS_WALLS.length; i++) {
    const [ax, az, ah] = PRESS_WALLS[i], [bx, bz, bh] = PRESS_WALLS[(i + 1) % PRESS_WALLS.length], len = Math.hypot(bx - ax, bz - az), f = facade(kit, (ax + bx) / 2, (az + bz) / 2, (az - bz) / len, (bx - ax) / len), h = len / 2;
    // two pairs of windows look out over the garden of Santa Rita
    const holes = i === 1 ? at([-(-9 + 6.25), -(-11 + 6.25)], { half: .5, y0: 7, y1: 8.9 }) : i === 3 ? at([-(-14 + 15.12), -(-15.9 + 15.12)], { half: .5, y0: 7, y1: 8.9 }) : [];
    const low = Math.min(ah, bh); storey(f, -h, h, foot, low, holes, detail);
    if (ah !== bh) { kit.material = WALL; const a = f.at(-h, low, 0), b = f.at(h, low, 0); kit.tri(a, b, ah > bh ? f.at(-h, ah, 0) : f.at(h, bh, 0), f.out); }
    if (detail < 2 && ah === EAVE && bh === EAVE) { kit.material = TRIM; f.block(-h, h, 11.32, EAVE - .05, 0, .14); }
    if (i === 1 && detail < 2) { kit.material = TRIM; f.block(-h, -h + .7, foot, 11.3, 0, .14); }
  }
  // the court and the shaft by the cloister, down to the ground
  const inner = (x0: number, z0: number, x1: number, z1: number, holes: Hole[]) => { const len = Math.hypot(x1 - x0, z1 - z0); storey(facade(kit, (x0 + x1) / 2, (z0 + z1) / 2, (z0 - z1) / len, (x1 - x0) / len), -len / 2, len / 2, -.3, 11.8, holes, detail ? 2 : 0); };
  const c0 = L + .7, c1 = 9.1, k = (c0 + c1) / 2, lights = [8.1, 5.3, 2.5, -.3, -3.1].filter((x) => x - .7 > c0), two = (s: number) => lights.flatMap((x) => at([(x - k) * s], { half: .5, y0: 1.75, y1: 4 }).concat(at([(x - k) * s], { half: .5, y0: 7, y1: 8.9 })));
  const pair = (h: Hole[]) => h.filter((o) => o.y0 > 5), under = (h: Hole[]) => h.filter((o) => o.y0 < 5);
  for (const [x0, z0, x1, z1, s] of [[c1, -8.9, c0, -8.9, -1], [c0, -12, c1, -12, 1]] as const) {
    const f = facade(kit, k, z0, 0, x1 > x0 ? 1 : -1), h = (c1 - c0) / 2, all = two(s);
    storey(f, -h, h, -.3, 5.8, under(all), detail); storey(f, -h, h, 5.8, 11.8, pair(all), detail);
  }
  inner(c0, -8.9, c0, -12, []); inner(c1, -12, c1, -8.9, []);
  const well: readonly P3[] = [[-8.5, -6.3, 12.72], [-12.4, -6.3, 12.5], [-8.5, -12, 12.1]];
  kit.material = WALL;
  for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { const [a, b, o] = [well[i], well[j], well[3 - i - j]], m = v3(o[0] - a[0], 0, o[1] - a[1]); kit.quad(v3(a[0], -.3, a[1]), v3(b[0], -.3, b[1]), v3(b[0], b[2], b[1]), v3(a[0], a[2], a[1]), i === 2 ? v3(-1, 0, 0) : i ? v3(1, 0, .7) : m.setX(0)); }
  // paved a hand over the highest ground in it
  const level = (list: readonly (readonly number[])[]) => Math.max(...list.map(([x, z]) => ground(x, z))) + .12, a0 = level([[c0, -8.9], [c1, -8.9], [c1, -12], [c0, -12], [k, -10.4]]), a1 = level([[-8.5, -6.3], [-12.4, -6.3], [-8.5, -12], [-9.6, -8]]);
  kit.material = 'cobbles'; kit.quad(v3(c0, a0, -8.9), v3(c1, a0, -8.9), v3(c1, a0, -12), v3(c0, a0, -12), v3(0, 1, 0)); kit.tri(v3(-8.5, a1, -6.3), v3(-12.4, a1, -6.3), v3(-8.5, a1, -12), v3(0, 1, 0));

  // the roof: x, z, height of every corner; the first of a face sees all the others
  const ez = urns && detail < 2 ? -.4 : .42, R1: P3 = [-14, -4.2, 13.55], R2: P3 = [13.1, -4.3, 13.6], R3: P3 = [13.1, -16.2, 13.6], E1: P3 = [-15.9, ez, EAVE], E2: P3 = [17.3, ez, EAVE], E3: P3 = [17.3, -12.1, EAVE], E4: P3 = [18.75, -12.1, EAVE], E5: P3 = [18.75, -17.9, EAVE];
  const T: P3 = [13.2, -17.9, 14.4], K: P3 = [7.7, -17.9, 14.4], M: P3 = [-.2, -18.9, 14.87], E8: P3 = [-6.8, -20.3, 12.05], E9: P3 = [-8.2, -19.95, EAVE], E10: P3 = [-20.15, -2.9, EAVE], S1: P3 = [-16, -7, 12.9], S2: P3 = [-8.2, -18.6, 12.9], G2: P3 = [-14.6, -6, 12.8];
  const V1: P3 = [16.7, -12.8, 12], V2: P3 = [9.8, -12.8, 12], V3: P3 = [9.8, -8, 12], G1: P3 = [-8.2, -8, 12], N0: P3 = [-7.4, -12.8, 12], N1: P3 = [-7.4, -16.6, 13.4], [W1, W2, W3] = well, H1: P3 = [-6.4, -10.4, 13.1], H2: P3 = [Math.max(L - 1.9, -6.35), -10.4, 13.1], Q1: P3 = [L, -8, 12], Q2: P3 = [L, -12.8, 12];
  const o = [[L + .85, -9.05, 11.78], [8.95, -9.05, 11.78], [8.95, -11.85, 11.78], [L + .85, -11.85, 11.78]] as const, p = ([x, z, y]: P3) => v3(x, y, z);
  kit.material = 'tile';
  for (const [a, ...rest] of [[R1, E1, E2, R2], [R2, E2, E3, V1, R3], [R2, R3, V2, V3], [R2, V3, Q1, G1, W1, W2, G2, R1], [S2, S1, E10, E9], [S2, N1, N0, W3, W2, G2, S1], [R1, E10, E1], [R1, G2, S1, E10], [H1, G1, Q1, H2], [H1, H2, Q2, N0], [H1, N0, W3, G1], [G1, W3, W1], [H2, Q1, Q2],
    [Q1, V3, o[1], o[0]], [V3, V2, o[2], o[1]], [V2, Q2, o[3], o[2]], [Q2, Q1, o[0], o[3]], [R3, V1, E3, E4, T, K, M, N1, N0, V2], [T, E4, E5], [N1, M, E8, S2], [S2, E8, E9]] as P3[][])
    for (let i = 0; i + 1 < rest.length; i++) kit.tri(p(a), p(rest[i]), p(rest[i + 1]), v3(0, 1, 0));
  for (const [a, b] of [[E5, T], [T, K], [K, M], [M, E8], [E8, E9]]) kit.quad(v3(a[0], a[2] - .4, a[1]), v3(b[0], b[2] - .4, b[1]), p(b), p(a), v3(0, 0, -1));
  if (detail === 2) return;
  // the edge of the tiles and what shows of them from below
  const edge = [E1, E2, E3, E4, E5], back = [E9, E10, E1], near = [[LEFT, 0], [RIGHT, 0], [RIGHT, -12.5], [18.3, -12.5], [18.3, -17.75]], behind = [[-8, -19.5], [-19.6, -2.9], [LEFT, 0]];
  for (const [line, wall] of [[edge, near], [back, behind]] as const) for (let i = urns && line === edge ? 1 : 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], out = v3(a[1] - b[1], 0, b[0] - a[0]).normalize(), low = (q: P3) => v3(q[0], q[2] - .12, q[1]), w = (j: number) => v3(wall[j][0], EAVE - .12, wall[j][1]);
    kit.material = 'tile'; kit.quad(low(a), low(b), p(b), p(a), out); kit.material = TRIM; kit.quad(w(i), w(i + 1), low(b), low(a), v3(0, -1, 0));
  }
  kit.material = TRIM; front.block(LEFT, RIGHT, 11.32, EAVE - .05, 0, urns ? .34 : .14);
  if (urns) {
    front.block(LEFT, RIGHT, EAVE - .05, 12.55, -.4, 0); front.block(LEFT, RIGHT, 12.55, 12.68, -.45, .06);
    kit.quad(front.at(LEFT, 12.55, -.45), front.at(RIGHT, 12.55, -.45), front.at(RIGHT, 12.68, -.45), front.at(LEFT, 12.68, -.45), v3(0, 0, -1));
    kit.quad(front.at(LEFT, EAVE - .1, -.4), front.at(RIGHT, EAVE - .1, -.4), front.at(RIGHT, 12.55, -.4), front.at(LEFT, 12.55, -.4), v3(0, 0, -1));
    const urn = (x: number, s: number) => { kit.material = TRIM; turned(kit, x, -.2, ([[.2, 0], [.2, .12], [.08, .2], [.1, .32], [.27, .55], [.26, .7], [.1, .85], [.07, .95], [.1, 1.02], [0, 1.12]] as const).map(([r, y]) => [r * s, 12.68 + y * s]), detail ? 5 : 10); };
    for (let i = 0; i < 10; i++) urn((AXES[i] + AXES[i + 1]) / 2, .85);
    urn(LEFT + .45, 1.35); urn(RIGHT - .5, 1.35);
  } else {
    // one broad chimney by the eaves of the front
    kit.material = WALL; const c = facade(kit, -3.5, -.85, 0, 1); c.block(-.85, .85, 11.9, 14.7, -.75, 0); c.panel(-.85, .85, 11.9, 14.7, 0);
    kit.quad(c.at(-.85, 11.9, -.75), c.at(.85, 11.9, -.75), c.at(.85, 14.7, -.75), c.at(-.85, 14.7, -.75), v3(0, 0, -1));
    kit.material = 'tile'; c.block(-.95, .95, 14.7, 14.95, -.85, .1);
  }
};
export const PRESS_KINDS: Record<string, Builder> = { universityPress };
