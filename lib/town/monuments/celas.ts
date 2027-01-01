import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { courtFaces, crossOn, facade, finial, footOf, front, highOf, ledge, portal, rim, shaped, steps, v3, window, within, wing, type Box, type Detail, type Facade, type Ground, type MeshKit, type Skin } from './modernParts.ts';
import type { Builder } from '../build.ts';

// celas: the nuns' house on the hill to the north-east. Its frame is that of its front: the middle of the wall at x -1, z 0, floor 120.7.
// Plan: the 1:100 survey (SIPA DES.00008213) laid on the laser survey of 2024, good to about half a metre; every height off the laser.
// Looks: photographs of about 1860-1954 and one from the air of our days. The cloister has one storey in all of them.
// Two of its wings, by the church, are of about 1300: twelve arches each on pairs of columns, with a pier and a way out half way.
// The other two are later, wide arches between piers. Guesses: the order of the wide arches, the back of the choir.

const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P3 = readonly [number, number, number];
type P2 = readonly [number, number];
export const CELAS = { front: 9.4, choir: [7.3, 10.1], chapter: 5.6, drum: 12.15, apex: 15.6, inner: 3.45, outer: 5.3, court: [-9.05, -19.8, 9, -2.35] as Box, cloister: [-12.7, -23.8, 12.7, 0] as Box } as const;
/** Where a part's own frame lies in the front's: its zero and its turn. */
const CHOIR = { ox: -32.5, oz: -7.9, deg: -5 }, CLOISTER = { ox: 12.75, oz: -23.85, deg: 28.06 }, PASSAGE = { ox: 9.8, oz: -8.1, deg: -36.9 }, DRUM = [4.2, -16.9] as const;

const own = (kit: MeshKit, ground: Ground, { ox, oz, deg }: typeof CHOIR, draw: (kit: MeshKit, ground: Ground) => void) => {
  const t = deg * Math.PI / 180, c = Math.cos(t), e = Math.sin(t);
  within(kit, { u: -(ox * c + oz * e), v: ox * e - oz * c, nx: e, nz: c, size: [1, 1, 1] }, ground, draw);
};
const plane = (kit: MeshKit, matter: string, p: readonly P3[], out: P3 = [0, 1, 0]) => { kit.material = matter; for (let i = 1; i + 1 < p.length; i++) kit.tri(v3(...p[0]), v3(...p[i]), v3(...p[i + 1]), v3(...out)); };
/** A block on a wall with its back to it as well. */
const solid = (f: Facade, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => { f.block(u0, u1, y0, y1, d0, d1); f.kit.quad(f.at(u0, y0, d0), f.at(u1, y0, d0), f.at(u1, y1, d0), f.at(u0, y1, d0), f.out.clone().negate()); };

export const celas: Builder = (kit, _it, ground, detail) => {
  entrance(kit, ground, detail); church(kit, ground, detail);
  own(kit, ground, CHOIR, (k, land) => choir(k, land, detail));
  own(kit, ground, CLOISTER, (k, land) => { chancel(k, land); cloister(k, land, detail); });
  own(kit, ground, PASSAGE, (k, land) => passage(k, land, detail));
};

function entrance(kit: MeshKit, ground: Ground, detail: Detail) {
  const E = CELAS.front, [L, M, R, B, S] = [-8.2, 1.2, 6.1, -11.3, -5.6], foot = footOf(ground, [L, B, R, 0]), f = facade(kit, 0, 0, 0, 1), T = detail === 2;
  const [g0, g1, y0, y1] = [-6.9, 5, 7.6, 8.95];
  kit.material = 'white'; f.panel(L, R, foot, y0, 0); f.panel(L, R, y1, E, 0); f.panel(L, g0, y0, y1, 0); f.panel(g1, R, y0, y1, 0);
  if (T) { kit.material = 'dark'; f.panel(g0, g1, y0, y1, 0); }
  else {
    // the open gallery of nine lights under the eaves
    kit.material = 'dark'; f.panel(g0, g1, y0, y1, -1); kit.quad(f.at(g0, y1, 0), f.at(g1, y1, 0), f.at(g1, y1, -1), f.at(g0, y1, -1), DOWN);
    kit.material = 'white'; kit.quad(f.at(g0, y0, 0), f.at(g1, y0, 0), f.at(g1, y0, -1), f.at(g0, y0, -1), UP);
    for (const [u, s] of [[g0, 1], [g1, -1]] as const) kit.quad(f.at(u, y0, 0), f.at(u, y0, -1), f.at(u, y1, -1), f.at(u, y1, 0), v3(s, 0, 0));
    kit.material = 'stone'; for (let i = 1; i < 9; i++) { const u = g0 + (g1 - g0) * i / 9; f.block(u - 0.12, u + 0.12, y0, y1, -0.3, 0); }
    f.block(g0 - 0.2, g1 + 0.2, y0 - 0.25, y0, 0, 0.18); f.block(g0 - 0.2, g1 + 0.2, y1, y1 + 0.15, 0, 0.1);
    portal(f, { u: -3.1, half: 1.45, top: 4, beam: 5, y0: 0.25, gable: 'peak' }, 'stone', detail);
    if (detail === 0) { for (const s of [-1, 1]) { const p = f.at(-3.1 + s * 2.35, 0, 0.35); finial(kit, p.x, p.z, 5, 1.1, detail); } crossOn(f, -3.1, 5.95, 0.6, 0.2, detail); }
    // the door beside it under a flat arch, the window over that, the slit on the left
    kit.material = 'stone'; f.block(1.25, 4.15, 0, 3.6, 0, 0.1); f.block(2, 3.5, 4.5, 6.35, 0, 0.08); f.block(-7.65, -6.95, 1.8, 3.6, 0, 0.08);
    kit.material = 'door'; f.fill({ u: 2.7, half: 1.15, y0: 0, spring: 2.85, rise: 0.3 }, 0.12, 5);
    kit.material = 'glass'; f.panel(2.25, 3.25, 4.75, 6.1, 0.1); f.panel(-7.48, -7.12, 2, 3.4, 0.1);
    kit.material = 'paving'; steps(f, -3.1, 1.9, 0.25, ground, detail);
  }
  kit.material = 'white';
  const l = facade(kit, L, B / 2, -1, 0), r = facade(kit, R, S / 2, 1, 0), n = facade(kit, (M + R) / 2, S, 0, -1), m = facade(kit, M, (B + S) / 2, 1, 0), b = facade(kit, (L + M) / 2, B, 0, -1);
  l.panel(B / 2, -B / 2, foot, E, 0); r.panel(S / 2, -S / 2, foot, E, 0); n.panel(-(R - M) / 2, (R - M) / 2, foot, E, 0); m.panel((B - S) / 2, (S - B) / 2, foot, E, 0); b.panel(-(M - L) / 2, (M - L) / 2, 6, E, 0);
  if (!T) { kit.material = 'stone'; ledge(f, L, R, E - 0.3, E, 0.2, detail); ledge(l, B / 2, -B / 2, E - 0.3, E, 0.2, detail); ledge(r, S / 2, -S / 2, E - 0.3, E, 0.2, detail); }
  // two roofs: over the hall to the bell wall, and across it over the right half of the front
  const o = 0.45, top = 11.2; kit.material = 'tile';
  steepRoof(kit, L - o, B, M + o, o, E, top, 'z', [0, (M - L) / 2 + o]); steepRoof(kit, -4, S - o, R + o, o, E, 10.45, 'x', [0, -S / 2 + o]);
  plane(kit, 'white', [[L, E, B], [M, E, B], [(L + M) / 2, top - 0.1, B]], [0, 0, -1]); plane(kit, 'white', [[-4, E, S - o], [-4, E, o], [-4, 10.45, S / 2]], [-1, 0, 0]);
  if (detail === 0) for (const q of [[L - o, B, M + o, o], [M + o, S - o, R + o, o]]) { kit.material = 'stone'; kit.quad(v3(q[0], E - 0.02, q[1]), v3(q[2], E - 0.02, q[1]), v3(q[2], E - 0.02, q[3]), v3(q[0], E - 0.02, q[3]), DOWN); }
  // the wall with the bell
  const g = facade(kit, -4.1, -11.4, 0, 1); kit.material = 'white'; shaped(g, 0, [[2.45, 6], [2.45, 13.25]], -1, 0, true); kit.quad(g.at(-2.45, 13.25, -1), g.at(2.45, 13.25, -1), g.at(2.45, 13.25, 0), g.at(-2.45, 13.25, 0), UP);
  shaped(g, 0, [[0.62, 13.25], [0.62, 14.35], [0, 15]], -0.8, -0.2, true);
  if (T) return;
  kit.material = 'stone'; shaped(g, 0, [[2.6, 13.2], [2.6, 13.42]], -1.12, 0.12, true); kit.quad(g.at(-2.6, 13.42, -1.12), g.at(2.6, 13.42, -1.12), g.at(2.6, 13.42, 0.12), g.at(-2.6, 13.42, 0.12), UP);
  kit.material = 'dark'; g.fill({ u: 0, half: 0.3, y0: 13.55, spring: 14.1, rise: 0.3 }, -0.17, 5); g.fill({ u: 0.5, half: 0.28, y0: 11.5, spring: 11.9, rise: 0.28 }, 0.03, 5);
  if (detail === 0) { const p = g.at(0, 0, -0.12); kit.material = 'bronze'; turned(kit, p.x, p.z, [[0.2, 13.62], [0.12, 13.85], [0.03, 14.05]], 7); }
  kit.material = 'stone'; for (const s of [-1, 1]) finial(kit, -4.1 + s * 2.1, -11.9, 13.42, 1.3, detail); crossOn(g, 0, 14.9, 0.85, -0.5, detail);
}

/** The round church, eight sides under one roof, with its props and the low rooms at its foot. */
function church(kit: MeshKit, ground: Ground, detail: Detail) {
  const [cx, cz] = DRUM, { drum: E, apex } = CELAS, a = 17.5 * Math.PI / 180, R = 6.55, foot = footOf(ground, [cx - 6, cz - 6, cx + 6, cz + 6]);
  kit.material = 'white'; turned(kit, cx, cz, [[R, foot], [R, E]], 8, a);
  kit.material = 'tile'; turned(kit, cx, cz, [[R + 0.45, E], [0, apex]], 8, a);
  if (detail < 2) {
    kit.material = 'stone'; turned(kit, cx, cz, [[R, E - 0.4], [R + 0.28, E - 0.2], [R + 0.45, E - 0.02]], 8, a);
    for (const [k, high] of [[0, 11.2], [1, 11.2], [7, 9.4]] as const) { // the props at its corners, the tops sloped
      const t = a + k * Math.PI / 4, f = facade(kit, cx + Math.cos(t) * R, cz + Math.sin(t) * R, Math.cos(t), Math.sin(t)), out = 1.1, w = 0.5;
      kit.material = 'limeOld'; f.block(-w, w, foot, high - 1, -0.6, out);
      kit.quad(f.at(-w, high - 1, out), f.at(w, high - 1, out), f.at(w, high, -0.3), f.at(-w, high, -0.3), UP);
      for (const s of [-1, 1]) kit.tri(f.at(s * w, high - 1, out), f.at(s * w, high - 1, -0.3), f.at(s * w, high, -0.3), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
    }
    for (const k of [0, 1, 7]) {
      const t = a + (k + 0.5) * Math.PI / 4, r = R * Math.cos(Math.PI / 8), f = facade(kit, cx + Math.cos(t) * r, cz + Math.sin(t) * r, Math.cos(t), Math.sin(t)), hole = { u: 0, half: 0.55, y0: 9.1, spring: 10.6, rise: 0.4 };
      kit.material = 'glass'; f.fill(hole, 0.04, 5); kit.material = 'stone'; f.surround(hole, 0.18, 0.1, detail === 0 ? 6 : 3); f.block(-0.8, 0.8, 8.9, 9.1, 0, 0.18);
    }
  }
  // the room by the front, a lean-to against the church
  const box: Box = [1.6, -12.4, 7.4, -5.4]; wing(kit, { box, eaves: 5.7, rise: 0, roof: 'none', skin: SKIN, rows: [], hide: 'b' }, ground, detail);
  plane(kit, 'tile', [[1.6, 7, -12.4], [7.75, 5.6, -12.4], [7.75, 5.6, -5.1], [1.6, 7, -5.1]]); plane(kit, 'white', [[1.6, 5.7, -5.4], [7.4, 5.7, -5.4], [1.6, 6.95, -5.4]], [0, 0, 1]);
}

/** The choir with the chapter house under the same roof, the north slope running on over it. Zero: the south-western corner. */
function choir(kit: MeshKit, ground: Ground, detail: Detail) {
  const [E, R] = CELAS.choir, L = 31, W = 10.2, K = 9.9, N = 19, X = 35.7, r = -5.4, mid = 7.85, low = CELAS.chapter, o = 0.45, foot = footOf(ground, [0, -N, X, 0]);
  const s = facade(kit, 0, 0, 0, 1), slit = [window(4.4, 1.7, 0.36, { rise: 0.36, bars: [2, 3], frame: 0.12 })];
  front(s, 0, 20, foot, E, slit, SKIN, detail, { n: 1, cellar: false }); front(s, 20, 24.4, foot, E, slit, SKIN, detail, { n: 1, cellar: false }); front(s, 24.4, L, foot, E, [], SKIN, detail, { cellar: false });
  plane(kit, 'white', [[0, foot, 0], [0, E, 0], [0, R, r], [0, mid, -W], [0, foot, -W]], [-1, 0, 0]);
  plane(kit, 'white', [[0, foot, -W], [K, foot, -W], [K, mid, -W], [0, mid, -W]], [0, 0, -1]); plane(kit, 'white', [[K, foot, -W], [K, mid, -W], [K, low, -N], [K, foot, -N]], [-1, 0, 0]);
  const n = facade(kit, (K + X) / 2, -N, 0, -1), h = (X - K) / 2;
  front(n, -h, h, foot, low, [window(2, 1.4, 0.45, { bars: [2, 2] })], SKIN, detail, { step: 6, cellar: false, land: ground });
  plane(kit, 'tile', [[0, E - 0.1, o], [L, E - 0.1, o], [L, R, r], [0, R, r]]); plane(kit, 'tile', [[0, R, r], [L + 0.9, R, r], [L + 0.9, mid, -W], [0, mid, -W]]); // on to the wall of the round church
  plane(kit, 'tile', [[0, mid, -W], [K, mid, -W], [K, mid - 0.18, -W - o], [0, mid - 0.18, -W - o]]); plane(kit, 'tile', [[K - 0.2, mid, -W], [X, mid, -W], [X, low - 0.1, -N - o], [K - 0.2, low - 0.1, -N - o]]);
  plane(kit, 'white', [[X, low, -N], [X, mid, -W], [X, foot, -W], [X, foot, -N]], [1, 0, 0]);
  plane(kit, 'white', [[L, foot, 0], [L, E, 0], [L, R, r], [L, mid, -W], [L, foot, -W]], [1, 0, 0]);
  if (detail === 2) return;
  kit.material = 'stone'; ledge(s, 0, 24.4, E - 0.35, E - 0.02, 0.25, detail); ledge(n, -h, h, low - 0.3, low - 0.02, 0.2, detail);
  // the west gable stands over the tiles
  const line: P2[] = [[o, E - 0.1], [r, R], [-W, mid], [-W - o, mid - 0.18]], up = 0.35;
  for (let i = 0; i + 1 < line.length; i++) {
    const [z0, a] = line[i], [z1, b] = line[i + 1];
    plane(kit, 'white', [[-0.06, a - 0.2, z0], [-0.06, b - 0.2, z1], [-0.06, b + up, z1], [-0.06, a + up, z0]], [-1, 0, 0]); plane(kit, 'white', [[0.35, a - 0.05, z0], [0.35, b - 0.05, z1], [0.35, b + up, z1], [0.35, a + up, z0]], [1, 0, 0]);
    plane(kit, 'white', [[-0.06, a + up, z0], [0.35, a + up, z0], [0.35, b + up, z1], [-0.06, b + up, z1]]);
  }
  for (const [[z, y], d] of [[line[0], 1], [line[3], -1]] as const) plane(kit, 'white', [[-0.06, y - 0.2, z], [0.35, y - 0.2, z], [0.35, y + up, z], [-0.06, y + up, z]], [0, 0, d]);
}

/** What stands between the round church and the cloister: the chancel and its side rooms under one slope down to the gallery. In the cloister's frame. */
function chancel(kit: MeshKit, ground: Ground) {
  const p: P2[] = [[-12.3, 0], [7, 0], [9.6, 1.3], [7.6, 5.3], [5.2, 9.2], [2.1, 10.9], [-4.9, 9.4], [-9.5, 8.5], [-12.3, 5.3]], y = (z: number) => 7.2 + 0.28 * z, foot = footOf(ground, [-12, 0, 9, 9]), mid = [-3, 4.5] as const;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    plane(kit, 'tile', [[mid[0], y(mid[1]), mid[1]], [a[0], y(a[1]), a[1]], [b[0], y(b[1]), b[1]]]);
    plane(kit, 'white', [[a[0], foot, a[1]], [b[0], foot, b[1]], [b[0], y(b[1]), b[1]], [a[0], y(a[1]), a[1]]], [b[1] - a[1], 0, a[0] - b[0]]);
  }
}

/** The way to the cloister along the foot of the chancel, a room at its end. */
function passage(kit: MeshKit, ground: Ground, detail: Detail) {
  const L = 12.8, W = 3.4, E = 4.3; wing(kit, { box: [0, -W, L, 0], eaves: E, rise: 0, roof: 'none', skin: SKIN, rows: [window(2.6, 0.8, 0.35)], step: 6, faces: { l: [], r: [], b: [] } }, ground, detail);
  plane(kit, 'tile', [[-0.2, E - 0.1, 0.35], [L, E - 0.1, 0.35], [L, 5.7, -W], [-0.2, 5.7, -W]]); plane(kit, 'white', [[0, E, 0], [0, E, -W], [0, 5.65, -W]], [-1, 0, 0]); plane(kit, 'white', [[0, E, -W], [L, E, -W], [L, 5.65, -W], [0, 5.65, -W]], [0, 0, -1]);
  wing(kit, { box: [L, -3.9, L + 4.4, 0.5], eaves: 4.6, rise: 1.1, skin: { ...SKIN, wall: 'limeOld' }, rows: [], over: 0.3 }, ground, detail);
}

/** The cloister: a blind wall outside, four galleries, all their roofs falling to the garden. */
function cloister(kit: MeshKit, ground: Ground, detail: Detail) {
  const { court: C, cloister: O, inner: I, outer: H } = CELAS, e = 0.55, floor = Math.min(0.35, highOf(ground, C)), eave: Box = [C[0] + e, C[1] + e, C[2] - e, C[3] - e], stone = 'stoneOld';
  wing(kit, { box: O, eaves: H, rise: 0, roof: 'none', skin: { ...SKIN, trim: 'white' }, rows: [] }, ground, detail);
  kit.material = 'tile'; rim(kit, O, eave, H, I); rim(kit, [O[0] - 0.25, O[1] - 0.25, O[2] + 0.25, O[3] + 0.25], O, H - 0.12, H);
  kit.material = 'paving'; rim(kit, O, C, floor + 0.05, floor + 0.05);
  kit.material = 'lawn'; kit.quad(v3(C[0], floor, C[1]), v3(C[2], floor, C[1]), v3(C[2], floor, C[3]), v3(C[0], floor, C[3]), UP);
  if (detail < 2) {
    for (const [i, { f, half }] of courtFaces(kit, O).entries()) { kit.material = 'white'; f.panel(-half, half, floor, H, 0); if (i > 1) { kit.material = 'azulejo'; f.panel(-half + 0.3, half - 0.3, floor, floor + 1.6, 0.03); } kit.material = 'door'; f.panel(half - 3.4, half - 2.2, floor, floor + 2.2, 0.06); }
    kit.material = 'timber'; rim(kit, O, eave, H - 0.12, I - 0.12, DOWN);
    for (const { f, half } of courtFaces(kit, eave)) f.panel(-half, half, I - 0.12, I, 0);
  }
  for (const [i, { f, half }] of courtFaces(kit, C).entries()) (i > 1 ? pairs : piers)(f, half, floor, stone, detail);
  // the basin in the garden, up four short stairs
  if (detail === 2) return;
  const [x, z] = [(C[0] + C[2]) / 2, (C[1] + C[3]) / 2], n = detail ? 8 : 16; kit.material = stone;
  turned(kit, x, z, [[2.5, floor - 0.5], [2.5, floor + 0.5], [0, floor + 0.5]], n); turned(kit, x, z, [[1, floor + 0.5], [1, floor + 0.95], [0.78, floor + 0.95], [0.78, floor + 0.7]], n);
  kit.material = 'water'; kit.fan(Array.from({ length: n }, (_, k) => v3(x + Math.cos(k / n * Math.PI * 2) * 0.8, floor + 0.8, z + Math.sin(k / n * Math.PI * 2) * 0.8)), UP);
  if (detail === 0) for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2, g = facade(kit, x + Math.cos(t) * 2.3, z + Math.sin(t) * 2.3, Math.cos(t), Math.sin(t)); kit.material = stone; for (let j = 0; j < 3; j++) g.block(-0.9, 0.9, floor - 0.2, floor + 0.48 - j * 0.16, 0, 0.6 + j * 0.45); }
}
const TOP = 3.4, THICK = 0.5;
/** The wall over the arches, both its sides. */
function over(f: Facade, half: number, base: number, floor: number, holes: { u: number; half: number; spring: number; rise: number }[], stone: string) {
  const { kit } = f, back = f.at(0, 0, -THICK), g = facade(kit, back.x, back.z, -f.out.x, -f.out.z), y1 = floor + TOP;
  kit.material = 'limeOld'; f.wall(-half, half, base, y1, holes.map((h) => ({ ...h, y0: base })), 8, { depth: THICK, reveal: stone }); kit.material = 'limeOld'; g.wall(-half - THICK, half + THICK, base, y1, holes.map((h) => ({ ...h, u: -h.u, y0: base })).reverse(), 8, { depth: 0.01, reveal: stone });
}
/** Of about 1300: six arches, a pier, the way out, five more arches; pairs of columns on a breast wall. */
function pairs(f: Facade, half: number, floor: number, stone: string, detail: Detail) {
  const { kit } = f, corner = 0.45, pier = 0.5, s = (2 * half - 2 * corner - pier) / 12, sill = floor + 0.85, spring = floor + 2.4, w = s / 2 - 0.2, start = (i: number) => -half + corner + i * s + (i >= 6 ? pier : 0);
  const holes = Array.from({ length: 12 }, (_, i) => ({ u: start(i) + s / 2, half: w, spring, rise: w }));
  if (detail) { kit.material = 'limeOld'; f.panel(-half, half, floor - 1, floor + TOP, 0); kit.material = 'dark'; if (detail === 2) f.panel(-half + 0.8, half - 0.8, sill, spring + 0.3, 0.06); else for (const h of holes) f.fill({ ...h, y0: sill }, 0.05, 4); return; }
  over(f, half, spring, floor, holes, stone);
  kit.material = 'limeOld'; const gate = start(6); // the breast wall is left out in the bay behind the pier
  solid(f, -half, gate - pier, floor - 1, sill, -THICK, 0); solid(f, gate + s, half, floor - 1, sill, -THICK, 0);
  kit.material = stone; solid(f, gate - pier, gate, floor - 1, spring, -THICK, 0.1); solid(f, gate + s - 0.17, gate + s + 0.17, sill, sill + 0.02, -THICK, 0);
  for (const u of [-half, half - corner]) solid(f, u, u + corner, sill, spring, -THICK, 0);
  for (let i = 1; i < 12; i++) {
    if (i === 6) continue;
    const u = start(i); solid(f, u - 0.17, u + 0.17, sill, sill + 0.12, -THICK, 0);
    for (const d of [-0.13, -0.37]) { const p = f.at(u, 0, d); turned(kit, p.x, p.z, [[0.13, sill + 0.12], [0.085, sill + 0.22], [0.085, spring - 0.62], [0.11, spring - 0.6], [0.16, spring - 0.22]], 7); }
    solid(f, u - 0.17, u + 0.17, spring - 0.3, spring - 0.2, -0.48, -0.02); solid(f, u - 0.23, u + 0.23, spring - 0.2, spring, -THICK - 0.03, 0.03);
  }
}
/** The later wings: three bays between piers, two wide arches on a column in each. */
function piers(f: Facade, half: number, floor: number, stone: string, detail: Detail) {
  const { kit } = f, corner = 0.45, pier = 0.85, s = (2 * half - 2 * corner - 2 * pier) / 6, sill = floor + 0.6, spring = floor + 2.15, w = Math.min(0.98, s / 2 - 0.16), start = (i: number) => -half + corner + i * s + Math.floor(i / 2) * pier;
  const holes = Array.from({ length: 6 }, (_, i) => ({ u: start(i) + s / 2, half: w, spring, rise: Math.min(w, 1) }));
  if (detail) { kit.material = 'limeOld'; f.panel(-half, half, floor - 1, floor + TOP, 0); kit.material = 'dark'; if (detail === 2) f.panel(-half + 0.8, half - 0.8, sill, spring + 0.6, 0.06); else for (const h of holes) f.fill({ ...h, y0: sill }, 0.05, 4); return; }
  over(f, half, spring, floor, holes, stone);
  kit.material = 'limeOld'; solid(f, -half, half, floor - 1, sill, -THICK, 0); kit.material = stone;
  for (const u of [-half, half - corner]) solid(f, u, u + corner, sill, spring, -THICK, 0);
  for (const i of [2, 4]) solid(f, start(i) - pier, start(i), floor - 1, floor + TOP - 0.25, -THICK, 0.35);
  for (const i of [1, 3, 5]) { const p = f.at(start(i), 0, -THICK / 2); turned(kit, p.x, p.z, [[0.2, sill], [0.2, sill + 0.1], [0.125, sill + 0.2], [0.11, spring - 0.35], [0.2, spring - 0.15]], 9); solid(f, start(i) - 0.22, start(i) + 0.22, spring - 0.16, spring, -THICK, 0); }
}
