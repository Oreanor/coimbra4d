import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { v3, type MeshKit } from './modernParts.ts';

// Largo da Feira before the New Cathedral in the 1870s: young trees in crates of slats, and the stalls of the market: sheets of canvas on poles, trestle tables, bare posts. All of it stands on one
// photograph taken from an upper window of the college of Lóios (alta-218, the same as alta-81; Ramires collection, 1873-78). Its camera was worked out on 23 points of the cathedral's front (1.5 px) and
// its rays laid on the land of 1873: the corner of the church falls within 0.1 m, so places are good to some 0.3 m near the church and 0.5 m by the stalls. The canvases' heights are off their shadows.
// The trees themselves are in data/greens.json, the gas lamps in cities/coimbra/lamps.ts. No goods, people or baskets. Dossier: sites/coimbra-timeline/dossiers/era-details-1873.md, ticket 445.

/** The cathedral's frame (data/monuments.json, se-nova): right along its front and out from it, m. */
const AT: P = [100.1, -27.5], OX = Math.sin(167.5 * Math.PI / 180), OZ = -Math.cos(167.5 * Math.PI / 180);
export const townOf = ([u, d]: P): P => [AT[0] + OZ * u + OX * d, AT[1] - OX * u + OZ * d];
/** Crates round the young trees: where, half their side, how high. That of the third is hidden by women who sit before it. */
export const CRATES: readonly { at: P; half: number; tall: number }[] = [
  { at: [-8.5, 23.6], half: 0.32, tall: 1.68 }, { at: [-7.2, 31.9], half: 0.36, tall: 1.61 }, { at: [17.4, 30], half: 0.33, tall: 1.65 },
  { at: [16, 22.6], half: 0.33, tall: 1.71 }, { at: [18.9, 36.6], half: 0.31, tall: 1.5 }, { at: [20.5, 43.8], half: 0.4, tall: 1.69 },
];
/** Sheets of canvas: their four corners and how high each hangs, m over the ground; `one`: on a single pole in the middle. */
type Sheet = { corners: readonly (readonly [u: number, d: number, high: number])[]; of: 'white' | 'limeCream' | 'timberWorn'; pole?: P; flap?: boolean; /** on a frame of leaning poles: their feet, and where they meet */ legs?: readonly P[]; apex?: readonly [u: number, d: number, high: number] };
export const SHEETS: readonly Sheet[] = [
  { corners: [[3.35, 48, 1.75], [5.6, 47.8, 1.75], [4.6, 44.8, 2.7], [2.5, 45.4, 2.7]], of: 'white', flap: true },
  { corners: [[0.4, 48.7, 1.85], [1.8, 48.2, 1.85], [1.5, 44.6, 2.35], [-0.5, 44.7, 2.35]], of: 'white', flap: true },
  { corners: [[-4.3, 43, 1.8], [-1.9, 42.8, 1.85], [-1.6, 40.8, 2.05], [-5.2, 41.1, 1.95]], of: 'white', pole: [-2.9, 41.95] },
  { corners: [[13.8, 48.4, 1.35], [16.5, 49.4, 1.35], [16.6, 42.5, 2.4], [13.7, 41.7, 2.4]], of: 'white' },
  { corners: [[-4.2, 53.6, 1.8], [0.8, 52.3, 1.8], [-2.4, 48.5, 2.2], [-4.8, 49.4, 2.2]], of: 'limeCream' },
  { corners: [[16.4, 43.9, 2.05], [19.7, 43.5, 2.05], [19.6, 41.9, 2.3], [16.3, 42.1, 2.3]], of: 'timberWorn' },
];
/** Trestle tables: from one end to the other. */
export const TABLES: readonly (readonly [P, P])[] = [[[6.8, 44.8], [8.6, 44.1]], [[8.3, 40.5], [12.3, 39.7]], [[16.3, 42.7], [18, 42.4]], [[3.1, 46.7], [5, 46.4]], [[0, 46.8], [1.5, 46.6]]];
/** Bare posts of stalls not yet hung. */
export const POSTS: readonly { at: P; tall: number }[] = [{ at: [5.8, 40.8], tall: 2.3 }, { at: [7.6, 39.7], tall: 2.4 }, { at: [12.3, 38.6], tall: 2.25 }, { at: [14.1, 37], tall: 2.2 }];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

// The two stalls before Santa Cruz on a stereo view of the 1870s (makers-39, L. L. no. 67; coimbra-241 is of the same day or near it): a sheet over a frame of leaning poles, trestle tables. Its camera was
// worked out on the corners of both towers (15 px of 6790), which puts the railing of the pit within 0.5 m and the stalls within a metre. GUESS: the third leg of each frame, behind the traders.
const CRUZ: P = [-277.58, -202.3], CX = Math.sin(261.25 * Math.PI / 180), CZ = -Math.cos(261.25 * Math.PI / 180);
export const cruzTownOf = ([x, z]: P): P => [CRUZ[0] + CZ * x + CX * z, CRUZ[1] - CX * x + CZ * z];
export const CRUZ_STALLS = {
  sheets: [
    { corners: [[-12.9, 15, 2.2], [-11.3, 16.3, 1.95], [-7.9, 14.9, 2.25], [-9, 13.4, 2.45]], of: 'white', legs: [[-11.8, 14.8], [-9.3, 16.5], [-9.6, 13.7]], apex: [-10.3, 15, 2.2] },
    { corners: [[-8.3, 14, 2.35], [-7.2, 15.5, 2.25], [-2.9, 13.9, 2.5], [-4.2, 11.6, 2.75]], of: 'timberWorn', legs: [[-5.75, 10.3], [-7, 16.5], [-4, 13.4]], apex: [-5.6, 13.7, 2.4] },
  ] as readonly Sheet[],
  tables: [[[-10.4, 14.4], [-9.1, 15.4]], [[-12.6, 14.9], [-11.6, 14.2]], [[-7.7, 14.6], [-6.6, 15.5]]] as readonly (readonly [P, P])[],
};
type Stalls = { sheets: readonly Sheet[]; tables: readonly (readonly [P, P])[]; posts?: readonly { at: P; tall: number }[] };

/** A market's own frame in the town (an entry turned by 180° has its axes run as the town's) and the land there. */
function frame(it: Parameters<Builder>[1], ground: Ground, town: (p: P) => P) {
  const own = (p: P): P => { const [x, z] = town(p); return [x - it.at[0], z - it.at[1]]; };
  return { floor: (p: P) => ground(...own(p)), at: (p: P, h: number) => { const [x, z] = own(p); return v3(x, h, z); } };
}
/** Sheets of canvas on their poles, trestle tables and bare posts. */
function stalls(kit: MeshKit, { floor, at }: ReturnType<typeof frame>, { sheets, tables, posts = [] }: Stalls, detail: Detail) {
  for (const { corners, of, pole, flap, legs, apex } of sheets) {
    const ys = corners.map(([u, d]) => floor([u, d])), n = detail ? 1 : 5, sag = detail ? 0 : 0.14;
    const spot = (s: number, t: number) => { const mix = (k: 0 | 1 | 2) => { const v = (i: number) => k === 2 ? corners[i][2] + ys[i] : corners[i][k]; return (v(0) * (1 - s) + v(1) * s) * (1 - t) + (v(3) * (1 - s) + v(2) * s) * t; }; return at([mix(0), mix(1)], mix(2) - sag * Math.sin(Math.PI * s) * (0.35 + Math.sin(Math.PI * t))); };
    kit.material = of;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = spot(i / n, j / n), b = spot((i + 1) / n, j / n), c = spot((i + 1) / n, (j + 1) / n), d = spot(i / n, (j + 1) / n); for (const w of [UP, DOWN]) { kit.tri(a, b, c, w); kit.tri(a, c, d, w); } }
    if (detail === 2) continue;
    if (flap) for (let i = 0; i < n; i++) { const a = spot(i / n, 0), b = spot((i + 1) / n, 0), h = (s: number) => 0.12 + 0.2 * Math.sin(Math.PI * s), c = b.clone(), d = a.clone(), o = at([corners[0][0], corners[0][1]], 0).sub(at([corners[3][0], corners[3][1]], 0)); c.y -= h((i + 1) / n); d.y -= h(i / n); for (const k of [1, -1]) kit.quad(a, b, c, d, o.clone().multiplyScalar(k)); }
    kit.material = 'timberWorn';
    if (pole) { const y = floor(pole); kit.beam(at(pole, y - 0.1), at(pole, y + 1.95), 0.07, 0.07, v3(1, 0, 0)); }
    else if (legs && apex) for (const p of legs) { const q: P = [apex[0], apex[1]], y = floor(p); kit.beam(at(p, y - 0.1), at(q, floor(q) + apex[2] - 0.08), 0.07, 0.07, v3(1, 0, 0)); }
    else corners.forEach(([u, d, h], i) => kit.beam(at([u, d], ys[i] - 0.1), at([u, d], ys[i] + h + 0.06), 0.06, 0.06, v3(1, 0, 0)));
  }
  if (detail === 2) return;
  kit.material = 'timberWorn';
  for (const { at: p, tall } of posts) { const y = floor(p); kit.beam(at(p, y - 0.1), at(p, y + tall), 0.06, 0.06, v3(1, 0, 0)); }
  for (const [a, b] of tables) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], y = Math.max(floor(a), floor(b)) + 0.74, on = (s: number, w: number): P => [a[0] + e[0] * s - e[1] * w, a[1] + e[1] * s + e[0] * w];
    kit.beam(at(a, y), at(b, y), 0.62, 0.05, UP);
    if (!detail) for (const s of [0.25, l - 0.25]) for (const w of [-0.24, 0.24]) { const p = on(s, w); kit.beam(at(p, floor(p) - 0.05), at(on(s, w * 0.8), y), 0.06, 0.06, v3(1, 0, 0)); }
  }
}

const feiraSquare: Builder = (kit: MeshKit, it, ground: Ground, detail: Detail) => {
  const here = frame(it, ground, townOf), { floor, at } = here;
  if (detail < 2) for (const { at: c, half: r, tall } of CRATES) {
    const y = floor(c), q = (i: number, k = 1): P => [c[0] + [-1, 1, 1, -1][i % 4] * r * k, c[1] + [-1, -1, 1, 1][i % 4] * r * k], out = (i: number) => at([c[0] + [0, 1, 0, -1][i], c[1] + [-1, 0, 1, 0][i]], 0).sub(at(c, 0));
    const slat = (a: number, b: number) => { for (let i = 0; i < 4; i++) for (const k of [1, 0.94]) kit.quad(at(q(i, k), a), at(q(i + 1, k), a), at(q(i + 1, k), b), at(q(i, k), b), out(i).multiplyScalar(k === 1 ? 1 : -1)); };
    kit.material = 'timberWorn';
    if (detail) { slat(y - 0.05, y + tall); continue; }
    for (let i = 0; i < 4; i++) kit.beam(at(q(i), y - 0.1), at(q(i), y + tall + 0.06), 0.06, 0.06, v3(1, 0, 0));
    const n = 9; for (let i = 0; i < n; i++) { const a = y + 0.06 + (tall - 0.1) * i / n; slat(a, a + (tall - 0.1) / n * 0.6); }
  }
  stalls(kit, here, { sheets: SHEETS, tables: TABLES, posts: POSTS }, detail);
};
const cruzStalls: Builder = (kit: MeshKit, it, ground: Ground, detail: Detail) => stalls(kit, frame(it, ground, cruzTownOf), CRUZ_STALLS, detail);
export const FEIRA_SQUARE_KINDS: Record<string, Builder> = { feiraSquare, cruzStalls };
