import { DOWN, UP, boxFaces, facade, turned, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { flat, hole, pierced, type Box, type Hole, type P2 } from './medievalParts.ts';
import { along, archivolt, battlement, bead, beads, capital, face, hoop, merlon, ragged, roll, shaft, stones, type Stones } from './seVelhaParts.ts';
import { upright } from '../glazing.ts';
import type { Detail } from '../build.ts';

// The west front of the old cathedral: two corner turrets, a bay on each side, the porch with the stepped door and the great window.
// MEASURED: dossiers/se-velha-brief.md, section 4 (sheets of 1962, a survey thesis, photographs of 2026 with worked-out cameras).
// GUESSED: which two of the eight shafts were left in 1873; the pattern of single blocks at the edge of the mended places.

/** Half the porch; where the bays and the turrets begin and end; the line all their tops keep. */
export const PORCH = 3.37, BAY = 8.15, EDGE = 10.7, BACK = -2.4, TOP = 18.1, BEHIND = -4.25;
export const mirror = (path: readonly P2[]): P2[] => path.map(([x, z]): P2 => [-x, z]).reverse();
/** The moulding at the foot of the walls, its top at `y`, and the thicker foot under it. */
export const plinth = (y: number, foot: number, more: readonly P2[] = []): P2[] => [...(more.length ? more : [[0.12, foot]] as P2[]), [0.12, y - 0.2], [0.05, y - 0.15], [0.04, y - 0.12], [0.07, y - 0.08], [0.05, y - 0.02], [0, y]];
const IMPOST: P2[] = [[0, 3.75], [0.05, 3.8], [0.12, 3.89], [0.19, 3.93], [0.2, 4.05], [0, 4.06]];
const STRING: P2[] = [[0, 8.85], [0.08, 8.95], [0.18, 9.03], [0.18, 9.1], [0, 9.12]];
/** The jambs step in, and so do their imposts, which stand out over the shafts; the south side, from the leaf outwards. */
const JAMB: P2[] = [[1.25, -2.42], [1.25, -1.97], [1.64, -1.97], [1.64, -1.5], [2.02, -1.5], [2.02, -0.92], [2.39, -0.92], [2.39, 0]];
const OVER: P2[] = [[1.25, -2.42], [1.25, -1.97], [1.42, -1.97], [1.42, -1.74], [1.8, -1.74], [1.8, -0.98], [2.08, -0.98], [2.08, -0.7], [2.39, -0.7], [2.39, 0], [PORCH, 0], [PORCH, BACK]];
const SHAFTS: P2[] = [[2.15, -0.77], [1.87, -1.05], [1.87, -1.34], [1.49, -1.82]];
/** What the shafts stand on and what lies over them: x0, x1, z0, z1. */
const SEATS = [[1.98, 2.39, -0.92, -0.6], [1.7, 2.02, -1.5, -0.88], [1.32, 1.64, -1.97, -1.65]] as const;
const CENTRE = 4.4;
const DOOR: P2[] = [[2.9, 0], [2.9, 0.025], [2.66, 0.025], [2.62, 0], [2.62, -0.08], [2.56, -0.12], [2.49, -0.2], ...roll(2.37, -0.3, 0.115), [2.28, -0.5], ...roll(2.25, -0.58, 0.04, 3), [2.18, -0.66], [2.15, -0.72], ...roll(2.05, -0.8, 0.09), [1.98, -0.95], [1.96, -1.14], ...roll(1.82, -1.25, 0.09), [1.74, -1.42], [1.58, -1.5], [1.56, -1.66], ...roll(1.44, -1.75, 0.08), [1.35, -1.86], [1.31, -1.97], [1.25, -2], [1.2, -2.06], [1.2, -2.42]];
const LIGHT_JAMB: P2[] = [[0.93, -1.6], [0.93, -1.17], [1.47, -1.17], [1.47, -0.9], [1.84, -0.9], [1.84, -0.59], [2.22, -0.59], [2.22, -0.27], [2.55, -0.27], [2.55, 0]];
const LIGHT_OVER: P2[] = [[0.93, -1.6], [0.93, -1.2], [1.26, -1.2], [1.26, -0.98], [1.63, -0.98], [1.63, -0.71], [2.01, -0.71], [2.01, -0.4], [2.33, -0.4], [2.33, -0.08], [2.55, -0.08], [2.55, 0], [PORCH, 0], [PORCH, BACK]];
const LIGHT_SHAFTS: P2[] = [[2.4, -0.15], [2.08, -0.47], [1.7, -0.78], [1.33, -1.05]];
const LIGHT_SEATS = [[2.3, 2.55, -0.27, -0.05], [1.98, 2.22, -0.59, -0.37], [1.6, 1.84, -0.9, -0.68], [1.23, 1.47, -1.17, -0.95]] as const;
const LIGHT: P2[] = [[2.78, 0], [2.78, 0.04], [2.7, 0.075], [2.62, 0.04], [2.6, 0.04], [2.52, 0.075], [2.46, 0.03], [2.46, -0.06], ...roll(2.38, -0.15, 0.09), [2.29, -0.3], [2.18, -0.34], ...roll(2.05, -0.45, 0.09), [1.96, -0.6], [1.8, -0.64], ...roll(1.65, -0.75, 0.09), [1.56, -0.9], [1.42, -0.94], ...roll(1.28, -1.05, 0.08), [1.16, -1.12], [0.93, -1.14], [0.93, -1.6]];

/** The west front and the turrets; `foot`: how deep the walls go. */
export function westFront(kit: MeshKit, foot: number, detail: Detail, year: number) {
  const m = stones(year), bells = year >= 1839 && year < 1933, porch = facade(kit, 0, 0, 0, 1);
  for (const s of [-1, 1]) { bay(kit, s, foot, m, detail, year); turret(kit, s, foot, m, detail); }
  // the porch's cheeks
  for (const s of [-1, 1]) { const f = facade(kit, s * PORCH, BACK / 2, s, 0), h = -BACK / 2; kit.material = m.wall; f.panel(-h, h, foot, 14.4, 0); if (detail < 2) ragged(f, -h, h, 14.4, 15.8, m.wall, m.high); kit.material = m.high; f.panel(-h, h, detail < 2 ? 15.8 : 14.4, TOP, 0); }
  kit.material = m.wall;
  if (detail === 2) {
    porch.panel(-PORCH, PORCH, foot, TOP, 0); kit.material = 'stoneDark'; porch.fill({ u: 0, half: 2.5, y0: 0, spring: CENTRE, rise: 2.5 }, 0.05, 4); porch.fill({ u: 0, half: 2.4, y0: 9.15, spring: 12.6, rise: 2.4 }, 0.05, 4);
    kit.material = 'dark'; porch.panel(-1.1, 1.1, 0, 4.6, 0.1); kit.material = 'glass'; porch.panel(-0.9, 0.9, 9.2, 13, 0.1);
  } else {
    const n = detail ? 6 : 16, door: Hole = { u: 0, half: 2.9, y0: 4.05, spring: CENTRE, rise: 2.9 }, light: Hole = { u: 0, half: 2.78, y0: 12.2, spring: 12.6, rise: 2.78 };
    porch.panel(-2.39, 2.39, foot, 0, 0); for (const s of [-1, 1]) { porch.panel(Math.min(s * 2.39, s * PORCH), Math.max(s * 2.39, s * PORCH), foot, 4.05, 0); porch.panel(Math.min(s * 2.55, s * PORCH), Math.max(s * 2.55, s * PORCH), 9.15, 12.2, 0); }
    porch.wall(-PORCH, PORCH, 4.05, 7.9, [door], n); porch.panel(-PORCH, PORCH, 7.9, 9.15, 0); porch.wall(-PORCH, PORCH, 12.2, 15.6, [light], n); ragged(porch, -PORCH, PORCH, 15.6, 16.6, m.wall, m.high); kit.material = m.high; porch.panel(-PORCH, PORCH, 16.6, TOP, 0);
    if (detail) far(kit, porch, m); else { doorway(kit, porch, m, year); window(kit, porch, m, year); cornice(kit, porch, m); }
    if (year >= 1840 && year < 1900) lattice(porch, 2.55, 9.17, 0.9, 0.42, detail);
  }
  // flat tops of stone slabs; behind them the wall that stands over the nave's roof
  kit.material = year >= 1950 ? 'lead' : 'paving'; well(kit, m.high);
  kit.material = m.high; facade(kit, 0, BEHIND, 0, -1).panel(-EDGE, EDGE, 16.8, 17.4, 0);
  const front = facade(kit, 0, BACK, 0, 1);
  if (detail === 2) { for (const s of [-1, 1]) { battlement(front, Math.min(s * PORCH, s * BAY), Math.max(s * PORCH, s * BAY), TOP); battlement(facade(kit, 0, -1.7, 0, 1), Math.min(s * BAY, s * EDGE), Math.max(s * BAY, s * EDGE), TOP); } if (!bells) battlement(porch, -PORCH, PORCH, TOP); }
  else for (const s of [-1, 1]) {
    for (const x of [4.2, 5.2, 6.2, 7.3]) merlon(front, s * x, TOP, detail); for (const x of [8.4, 9.4, 10.45]) merlon(front, s * x, TOP, detail, 0.7);
    const g = facade(kit, s * EDGE, 0, s, 0); for (const z of [-2.6, -3.4, -4]) merlon(g, -s * z, TOP, detail);
    if (!bells) { const c = facade(kit, s * PORCH, 0, s, 0); for (const z of [-1.1, -2.1]) merlon(c, -s * z, TOP, detail); }
  }
  if (!bells) { if (detail < 2) for (const x of [-3.13, -2.1, -1.05, 0, 1.05, 2.1, 3.13]) merlon(porch, x, TOP, detail); } else belfry(kit, detail);
}

/** The slabs behind the front lie 0.7 under its top (17.4, the survey of 2024): the walls' tops of 0.45 round them, their inner faces. The nave's roof looks in from the back. */
function well(kit: MeshKit, stone: string) {
  const t = 0.45, slab = 17.4, line: P2[] = [[EDGE, BEHIND], [EDGE, -1.7], [BAY, -1.7], [BAY, BACK], [PORCH, BACK], [PORCH, 0]], inner: P2[] = [[EDGE - t, BEHIND], [EDGE - t, -1.7 - t], [BAY - t, -1.7 - t], [BAY - t, BACK - t], [PORCH - t, BACK - t], [PORCH - t, -t]];
  const a = [...line, ...mirror(line)], b = [...inner, ...mirror(inner)];
  flat(kit, [t - EDGE, BEHIND, EDGE - t, BACK - t], slab); flat(kit, [t - PORCH, BACK - t, PORCH - t, -t], slab); for (const s of [-1, 1]) flat(kit, [Math.min(s * (BAY - t), s * (EDGE - t)), BACK - t, Math.max(s * (BAY - t), s * (EDGE - t)), -1.7 - t], slab);
  kit.material = stone; for (const s of [-1, 1]) facade(kit, s * (EDGE - t / 2), BEHIND, 0, -1).panel(-t / 2, t / 2, slab, TOP, 0);
  for (let i = 0; i + 1 < a.length; i++) {
    const p = (q: P2, y: number) => v3(q[0], y, q[1]), [u, v] = [b[i], b[i + 1]];
    kit.quad(p(a[i], TOP), p(a[i + 1], TOP), p(v, TOP), p(u, TOP), UP);
    kit.quad(p(u, slab), p(v, slab), p(v, TOP), p(u, TOP), v3(u[1] - v[1], 0, v[0] - u[0]));
  }
}
/** One bay beside the porch: a slit in its splay (from the 1690s to 1901 a great barred window), over a string a twin window between two blind arches. */
function bay(kit: MeshKit, s: number, foot: number, m: Stones, detail: Detail, year: number) {
  const f = facade(kit, 0, BACK, 0, 1), [u0, u1] = s < 0 ? [-BAY, -PORCH] : [PORCH, BAY], at = (x: number) => s * (x + (s > 0 ? 0.13 : 0)), mid = at(5.8), P = s < 0 ? 0.2 : 0.55, wide = year >= 1690 && year < 1900, lights = [at(6.16), at(5.4)].sort((a, b) => a - b), blind = [at(7.42), at(4.1)].sort((a, b) => a - b);
  kit.material = m.wall;
  if (detail === 2) { f.panel(u0, u1, foot, TOP, 0); kit.material = 'dark'; if (wide) f.panel(mid - 1.05, mid + 1.05, 2.8, 7, 0.05); f.panel(Math.min(...lights) - 0.3, Math.max(...lights) + 0.3, 9.4, 11.9, 0.05); return; }
  kit.material = m.foot; f.panel(u0, u1, foot, P, 0); kit.material = m.wall;
  const low = wide ? hole(mid, 2.2, 2.75, 7.3) : hole(mid, 0.65, 4.1, 6.55);
  if (detail === 1) {
    f.panel(u0, u1, P, 12.8, 0); kit.material = wide ? 'glass' : 'stoneDark'; f.fill(low, 0.04, 6); if (!wide) { kit.material = 'dark'; f.panel(mid - 0.1, mid + 0.1, 4.3, 6.2, 0.07); }
    kit.material = 'stoneDark'; for (const u of blind) f.fill(hole(u, 0.84, 9.12, 12.25), 0.03, 4); kit.material = 'glass'; for (const u of lights) f.fill(hole(u, 0.51, 9.4, 12.05), 0.05, 4);
  } else {
    f.wall(u0, u1, P, 9.12, [low], 8, wide ? {} : { depth: 0.32, reveal: m.mend, back: m.mend }); kit.material = m.mend;
    if (wide) { kit.material = 'white'; f.surround(low, 0.2, 0.05, 10); grille(f, mid, m); }
    else {
      kit.material = 'dark'; f.fill(hole(mid, 0.14, 4.35, 6.1), -0.29, 3);
      // (the pale stones let in round it in 1901: their edge goes in and out with the courses)
      if (year >= 1901) { kit.material = m.mend; f.surround(low, 0.1, 0.02, 8); const rows = 14, h = 4.7 / rows; for (let i = 0; i < rows; i++) { const y = 2.6 + i * h, top = Math.max(0, i - 8) / 5, e = (k: number) => 1.5 - top * 0.9 - (Math.abs(Math.sin((i + k * 7 + s * 3) * 31.7)) * 0.35), hit = y + h > 4.1 && y < 6.66 ? 0.42 : 0; if (hit) { f.panel(mid - e(1), mid - hit, y, y + h, 0.02); f.panel(mid + hit, mid + e(2), y, y + h, 0.02); } else f.panel(mid - e(1), mid + e(2), y, y + h, 0.02); } }
    }
    // the row on the string
    const cut = [u0, (blind[0] + lights[0]) / 2 + 0.05, (blind[1] + lights[1]) / 2 - 0.05, u1]; kit.material = m.wall;
    f.wall(cut[0], cut[1], 9.12, 12.8, [hole(blind[0], 0.84, 9.12, 12.25)], 8, { depth: 0.3, reveal: m.wall, back: m.wall }); kit.material = m.wall; f.wall(cut[1], cut[2], 9.12, 12.8, lights.map((u) => hole(u, 0.51, 9.4, 12.05)), 6, { depth: 0.35, reveal: m.wall, back: 'glass' }); kit.material = m.wall; f.wall(cut[2], cut[3], 9.12, 12.8, [hole(blind[1], 0.84, 9.12, 12.25)], 8, { depth: 0.3, reveal: m.wall, back: m.wall });
    kit.material = m.trim; for (const u of blind) archivolt(f, u, 11.83, [[0.66, 0], [0.66, 0.05], [0.56, 0.08], [0.48, 0.04], [0.42, 0.04], [0.42, 0]], 8, 11.78); for (const u of lights) archivolt(f, u, 11.795, [[0.38, 0], [0.38, 0.05], [0.31, 0.07], [0.255, 0.04], [0.255, 0]], 6, 11.78);
    for (const x of [8.0, 6.8, 5.78, 4.73, 3.55]) { const u = s * (x + (s > 0 && x < 8 ? 0.13 : 0)), p = f.at(u, 0, 0.06); shaft(kit, p.x, p.z, 0.085, 9.12, 9.4, 11.2, 11.6); f.block(Math.max(u0, u - 0.24), Math.min(u1, u + 0.24), 11.6, 11.78, 0, 0.23); }
  }
  ragged(f, u0, u1, 12.8, 14.2, m.wall, m.high); kit.material = m.high; f.panel(u0, u1, 14.2, TOP, 0);
  kit.material = m.trim; along(kit, s < 0 ? [[u0, BACK], [u1, BACK], [-PORCH, 0]] : [[PORCH, 0], [u0, BACK], [u1, BACK]], STRING);
}

/** A corner turret: a solid shaft of wall, a step further out than the nave and the bays. */
function turret(kit: MeshKit, s: number, foot: number, m: Stones, detail: Detail) {
  const north: P2[] = [[-9.95, BEHIND], [-EDGE, BEHIND], [-EDGE, -1.7], [-BAY, -1.7], [-BAY, BACK]], path = s < 0 ? north : mirror(north), P = s < 0 ? 0.2 : 0.55;
  for (let i = 0; i + 1 < path.length; i++) {
    const { f, half } = face(kit, path[i], path[i + 1]); if (detail === 2) { kit.material = m.wall; f.panel(-half, half, foot, 13.6, 0); kit.material = m.high; f.panel(-half, half, 13.6, TOP, 0); continue; }
    kit.material = m.foot; f.panel(-half, half, foot, P, 0); kit.material = m.wall;
    // two slits light the stair in the southern one
    pierced(f, -half, half, P, 13.2, s > 0 && f.out.x > 0.5 ? [[hole(0.2, 0.2, 3.1, 4.1, 0)], [hole(0.2, 0.2, 5.7, 6.9, 0)]] : [], detail, { depth: 0.3, back: 'dark', reveal: m.wall });
    const high = f.out.x > 0.5 ? m.wall : m.high; ragged(f, -half, half, 13.2, 14.8, m.wall, high); kit.material = high; f.panel(-half, half, 14.8, TOP, 0);
  }
  if (detail === 2) return;
  kit.material = m.foot; const deep: P2[] = s < 0 && foot < -3.5 ? [[0.22, foot], [0.22, -3.2], [0.12, -3.1]] : [], end: P2 = [-PORCH, BACK]; along(kit, s < 0 ? path : path, plinth(P, foot, deep), false); along(kit, s < 0 ? [path[4], end] : [[PORCH, BACK], path[0]], plinth(P, foot), false);
}

/** The door and the window as they look from a street away: a funnel each. */
function far(kit: MeshKit, porch: Facade, m: Stones) {
  for (const [half, r, y0, foot, yc, inner, deep, back] of [[2.39, 2.9, 0, 4.05, CENTRE, 1.2, -2, 'timberDark'], [2.55, 2.78, 9.15, 12.2, 12.6, 0.93, -1.4, 'glass']] as const) {
    kit.material = m.trim; for (const path of [[[inner, deep], [half, 0]], [[-half, 0], [-inner, deep]]] as P2[][]) along(kit, path, [[0, y0], [0, foot]], false); archivolt(porch, 0, yc, [[r, 0], [inner, deep]], 6, foot); kit.quad(v3(-half, y0, 0), v3(half, y0, 0), v3(inner, y0, deep), v3(-inner, y0, deep), UP);
    // the arch springs wider than the jambs stand: the ledge between the two
    for (const s of [-1, 1]) kit.tri(v3(s * half, foot, 0), v3(s * r, foot, 0), v3(s * inner, foot, deep), UP);
    kit.material = back; porch.fill({ u: 0, half: inner, y0, spring: yc, rise: inner }, deep, 6);
  }
  kit.material = 'dark'; porch.panel(-0.93, 0.93, 0, 3.2, -1.95); kit.material = m.high; porch.block(-PORCH - 0.03, PORCH + 0.03, 8.4, 9.17, 0, 0.42);
}

/** What stands before an arch's jamb: the seats of its shafts, seen from below. */
const seats = (kit: MeshKit, list: readonly (readonly [number, number, number, number])[], y: number, up: typeof UP) => { for (const s of [-1, 1]) for (const [a, b, c, d] of list) flat(kit, [Math.min(s * a, s * b), c, Math.max(s * a, s * b), d], y, up); };

/** The outer band of the door's arch, carved all over with vine: a chain of low facets, so that it reads as cut stone and not as a plain ring; since 1898 a few blocks of it and of the roll within are new and pale. */
function vine(f: Facade, m: Stones, year: number) {
  const { kit } = f, n = 34, p = (a: number, r: number, d: number) => f.at(Math.cos(a) * r, CENTRE + Math.sin(a) * r, d), D = 0.028, mended = (k: number) => year >= 1898 && [6, 15, 16, 25].includes(k);
  for (let k = 0; k < n; k++) { const a = Math.PI * (k + 0.06) / n, b = Math.PI * (k + 0.94) / n, c = (a + b) / 2, q = [p(a, 2.77, D), p(c, 2.68, D), p(b, 2.77, D), p(c, 2.87, D)], tip = p(c, 2.775, D + 0.024); kit.material = mended(k) ? m.mend : m.trim; for (let j = 0; j < 4; j++) kit.tri(q[j], q[(j + 1) % 4], tip, q[j].clone().add(q[(j + 1) % 4]).multiplyScalar(0.5).sub(tip).addScaledVector(f.out, 0.14)); }
  if (year < 1898) return; kit.material = m.mend; const S = roll(2.37, -0.3, 0.119);
  for (const [a, b] of [[0.3, 0.62], [0.95, 1.12], [1.5, 1.85], [2.3, 2.45], [2.7, 2.95]]) for (let i = 0; i < 2; i++) { const [s, e] = [a + (b - a) * i / 2, a + (b - a) * (i + 1) / 2]; for (let j = 0; j + 1 < S.length; j++) { const c = (s + e) / 2, nr = S[j + 1][1] - S[j][1]; kit.quad(p(s, ...S[j]), p(e, ...S[j]), p(e, ...S[j + 1]), p(s, ...S[j + 1]), f.at(Math.cos(c) * nr, Math.sin(c) * nr, S[j][0] - S[j + 1][0]).sub(f.at(0, 0, 0))); } }
  kit.material = m.trim;
}
/** The northern jamb in 1873: the dressed stone fallen out from the socle to the capitals, the core of the wall laid bare; it stands out below and falls back above (Laurent's photograph of 1869). */
function rubble(kit: MeshKit) {
  const N = 9, R = 11, n: P2 = [0.903, 0.429], any = (i: number, j: number) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5) % 1 - 0.5; kit.material = 'rubbleSe';
  const p = (i: number, j: number) => { const t = i / N, y = j / R, edge = i === 0 || i === N ? 0 : 1, o = edge * ((y < 0.55 ? 0.3 - y * 0.35 : 0.13 - (y - 0.55) * 0.9) + any(i, j) * 0.15), u = Math.min(1, Math.max(0, t + edge * any(j, i + 5) * 0.06)); return v3(-2.39 + 1.14 * u + n[0] * o, y * 3.78 + (j === 0 || j === R ? 0 : any(i + 9, j) * 0.14), -2.4 * u + n[1] * o); };
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const [a, b, c, d] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], o = v3(n[0], 0, n[1]); if ((i + j) % 2) { kit.tri(a, b, c, o); kit.tri(a, c, d, o); } else { kit.tri(a, b, d, o); kit.tri(b, c, d, o); } }
}

/** The door: four orders of shafts, five rolls and rows of balls in its arch. In 1873 the northern jamb was bare rubble and two of the eight shafts were left; renewed in 1898. */
function doorway(kit: MeshKit, f: Facade, m: Stones, year: number) {
  const ruin = year >= 1800 && year < 1898, fresh = year >= 1898 ? 'stoneSeNew' : m.trim;
  for (const s of [-1, 1]) {
    const side = (p: readonly P2[]) => s > 0 ? [...p] : mirror(p), raw = ruin && s < 0; if (raw) rubble(kit); kit.material = raw ? 'rubbleSe' : m.trim;
    along(kit, side(JAMB), [[0, 0], [0, 3.8]], false); kit.material = m.trim; along(kit, side(OVER), IMPOST, false);
    if (!raw) for (const [a, b, c, d] of SEATS) f.block(Math.min(s * a, s * b), Math.max(s * a, s * b), 0, 0.5, c, d);
    SHAFTS.forEach(([x, z], i) => { if (!ruin || (s > 0 && (i === 1 || i === 2))) shaft(kit, s * x, z, 0.105, 0.5, 0.75, 3.4, 3.76, { net: 16, stone: fresh, caps: m.trim }); else if (s > 0 || i < 2) capital(kit, s * x, z, 0.105, 3.4, 3.76); });
    // the thin rolls on the edges between the shafts
    if (!raw) for (const [x, z] of [[2.02, -0.92], [1.64, -1.5], [1.25, -1.97]]) turned(kit, s * x, z, [[0.05, 0.5], [0.05, 3.76]], 5);
    // the carved pilaster: its face to the street and its side to the door
    if (!raw) {
      kit.material = fresh; const g = facade(kit, s * 2.39, -0.31, -s, 0), rows = s < 0 ? 8 : 4, h = 2.65 / rows;
      for (const [q, u, w] of [[f, s * 2.53, 0.13], [g, 0, 0.27]] as const) { q.block(u - w - 0.01, u + w + 0.01, 0.5, 0.75, 0, 0.035); q.block(u - w - 0.01, u + w + 0.01, 3.4, 3.75, 0, 0.035); for (let k = 0; k < rows * 2; k++) { const y = 0.75 + (k + 0.5) * h / 2, tip = q.at(u, y, 0.022), e = h / 4 - 0.01, c = [q.at(u - w, y, 0.004), q.at(u, y - e, 0.004), q.at(u + w, y, 0.004), q.at(u, y + e, 0.004)]; for (let j = 0; j < 4; j++) kit.tri(c[j], c[(j + 1) % 4], tip, q.out); } }
    }
  }
  kit.material = m.trim; seats(kit, SEATS, 3.76, DOWN);
  archivolt(f, 0, CENTRE, DOOR, 16, 4.05); vine(f, m, year); beads(f, 0, CENTRE, 2.5, -0.15, 0.045); beads(f, 0, CENTRE, 2.14, -0.66, 0.04); beads(f, 0, CENTRE, 1.93, -1.1, 0.04); beads(f, 0, CENTRE, 1.55, -1.6, 0.04);
  kit.material = 'stoneSeStep'; flat(kit, [-2.39, -2.45, 2.39, 0], 0);
  // the leaves, studded; by day a wicket stands open into the dark
  kit.material = 'timberDark'; f.fill({ u: 0, half: 1.27, y0: 0, spring: CENTRE, rise: 1.27 }, -2.4, 12);
  for (const s of [-1, 1]) { archivolt(f, s * 0.6, 4.55, [[0.42, -2.4], [0.42, -2.35], [0.35, -2.35], [0.35, -2.4]], 6, 3.95); if (!ruin) f.block(s * 0.6 - 0.36, s * 0.6 + 0.36, 3.42, 3.84, -2.4, -2.36); if (ruin) for (const y of [0.3, 1.2, 2.1, 3]) f.block(s * 0.6 - 0.42, s * 0.6 + 0.42, y, y + 0.7, -2.4, -2.36); }
  kit.material = 'dark'; if (ruin) f.panel(-0.015, 0.015, 0, 5.4, -2.35); else { f.panel(-0.93, 0.93, 0, 3.2, -2.36); kit.material = 'timberDark'; f.block(-1.2, 1.2, 3.2, 3.32, -2.4, -2.33); }
}

/** The great window over it, shallower; its inner arches are eaten away by the weather. */
function window(kit: MeshKit, f: Facade, m: Stones, year: number) {
  kit.material = m.trim;
  for (const s of [-1, 1]) { const side = (p: readonly P2[]) => s > 0 ? [...p] : mirror(p); along(kit, side(LIGHT_JAMB), [[0, 9.15], [0, 12.02]], false); along(kit, side(LIGHT_OVER), [[0, 12], [0.05, 12.03], [0.12, 12.09], [0.18, 12.12], [0.18, 12.2], [0, 12.21]], false); for (const [x, z] of LIGHT_SHAFTS) shaft(kit, s * x, z, 0.095, 9.15, 9.35, 11.65, 12.01); }
  seats(kit, LIGHT_SEATS, 12.01, DOWN); flat(kit, [-2.55, -1.62, 2.55, 0], 9.16);
  const edge = LIGHT.findIndex(([r]) => r < 2.3), old = year >= 1700;
  archivolt(f, 0, 12.6, LIGHT, 18, 12.2, old ? (i, j) => j > edge && j < LIGHT.length - 3 ? Math.abs(Math.sin((i * 5 + (j >> 3) * 11) * 7.3)) * 0.05 : 0 : undefined);
  for (const [r, d] of [[2.22, -0.3], [1.87, -0.6], [1.49, -0.9]]) beads(f, 0, 12.6, r, d, 0.04, 0.36);
  kit.material = 'glass'; f.fill({ u: 0, half: 0.96, y0: 9.15, spring: 12.6, rise: 0.96 }, -1.58, 12); kit.material = 'iron'; const d = -1.55, bar = (a: number, b: number, c: number, e: number) => f.panel(a, b, c, e, d);
  if (year >= 1900) { // leaded glass with a wheel of six petals
    hoop(f, 0, 12.55, 0.78, 0.03, d, 14, d - 0.03); hoop(f, 0, 12.55, 0.3, 0.025, d, 8, d - 0.03); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; hoop(f, Math.cos(a) * 0.54, 12.55 + Math.sin(a) * 0.54, 0.21, 0.02, d, 6, d - 0.03); }
    for (const y of [9.9, 10.65, 11.4]) bar(-0.93, 0.93, y, y + 0.03); for (const u of [-0.31, 0.31]) bar(u - 0.012, u + 0.012, 9.15, 11.85);
  } else { for (let k = -2; k <= 2; k++) upright(f, { u: 0, half: 0.96, spring: 12.6, rise: 0.96 }, 12, k * 0.31 - 0.015, k * 0.31 + 0.015, 9.15, d); for (let y = 9.5; y < 13.3; y += 0.36) { const w = y < 12.6 ? 0.93 : Math.sqrt(Math.max(0, 0.86 - (y - 12.6) ** 2)); bar(-w, w, y, y + 0.03); } if (year >= 1840) { kit.material = 'timber'; f.panel(-0.93, 0.93, 9.15, 10, -1.53); } }
}

/** The ledge under the great window: ten small arches on eleven corbels of beasts and leaves. */
function cornice(kit: MeshKit, f: Facade, m: Stones) {
  const STEP = 0.655, out = 0.28, g = facade(kit, 0, out, 0, 1), end = PORCH + 0.03, holes = Array.from({ length: 10 }, (_, i): Hole => ({ u: (i - 4.5) * STEP, half: 0.21, y0: 8.4, spring: 8.44, rise: 0.21 }));
  kit.material = m.trim; g.wall(-end, end, 8.4, 8.86, holes, 6, { depth: out, reveal: m.wall });
  for (let i = 0; i <= 10; i++) { const a = i ? holes[i - 1].u + 0.21 : -end, b = i < 10 ? holes[i].u - 0.21 : end; kit.quad(v3(a, 8.4, 0), v3(b, 8.4, 0), v3(b, 8.4, out), v3(a, 8.4, out), DOWN); }
  for (const s of [-1, 1]) kit.quad(v3(s * end, 8.4, 0), v3(s * end, 8.4, out), v3(s * end, 8.86, out), v3(s * end, 8.86, 0), v3(s, 0, 0));
  for (let i = 0; i <= 10; i++) { // a leafy stem below, a head above
    const u = (i - 5) * STEP, P = (w: number, y: number, d: number) => [f.at(u - w, y, 0), f.at(u - w, y, d), f.at(u + w, y, d), f.at(u + w, y, 0)], R = [P(0.05, 7.9, 0.03), P(0.08, 8.1, 0.1), P(0.06, 8.15, 0.09), P(0.105, 8.22, 0.23), P(0.105, 8.4, 0.27)];
    for (let k = 0; k + 1 < R.length; k++) for (const [a, b, o] of [[0, 1, v3(-1, 0, 0)], [1, 2, v3(0, -0.2, 1)], [2, 3, v3(1, 0, 0)]] as const) kit.quad(R[k][a], R[k][b], R[k + 1][b], R[k + 1][a], o);
  }
  // little bosses for the vine scroll between the arches
  for (let i = 0; i <= 10; i++) bead(g, Math.max(-end + 0.08, Math.min(end - 0.08, (i - 5) * STEP)), 8.72, 0, 0.07, 4);
  kit.material = m.high; along(kit, [[-end, 0], [end, 0]], [[out - 0.02, 8.86], [0.3, 8.92], [0.38, 9.02], [0.45, 9.05], [0.45, 9.15], [0, 9.18]]);
}

/** The four bells the parish hung over the door in 1839, in a battlemented box of small stone as wide as the porch; gone in 1933. */
function belfry(kit: MeshKit, detail: Detail) {
  const b: Box = [-PORCH, BACK, PORCH, 0], y1 = 21.6;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    const list = i === 0 ? [hole(-1.45, 1.2, 18.7, 21.3), hole(1.45, 1.2, 18.7, 21.3)] : i === 2 ? [] : [hole(0, 1.2, 18.7, 21.3)]; kit.material = 'rubbleSe';
    if (detail === 2) { f.panel(-half, half, TOP, y1, 0); kit.material = 'dark'; for (const q of list) f.panel(q.u - 0.6, q.u + 0.6, 18.9, 21, 0.05); kit.material = 'rubbleSe'; battlement(f, -half, half, y1); continue; }
    pierced(f, -half, half, TOP, y1, [list], detail, { depth: 0.55, trim: 'stone', w: 0.14, back: 'dark', reveal: 'rubbleSe' }); kit.material = 'rubbleSe';
    for (const u of i === 0 ? [-3.13, -2.1, -1.05, 0, 1.05, 2.1, 3.13] : i === 2 ? [-2.6, -1.3, 0, 1.3, 2.6] : [-0.6, 0.35]) merlon(f, u, y1, detail);
    if (detail === 0) for (const q of list) { const p = f.at(q.u, 0, -0.32); kit.material = 'iron'; turned(kit, p.x, p.z, [[0.35, 19.5], [0.27, 19.75], [0.2, 20.15], [0.06, 20.3]], 8); kit.material = 'timber'; f.block(q.u - 0.6, q.u + 0.6, 20.3, 20.5, -0.42, -0.22); }
  }
  kit.material = 'paving'; flat(kit, b, y1);
}

/** A great window of the 1690s: jambs and sill that slant in to a lesser opening 0.6 m deep, there an iron grille of six bars up and eighteen across (2.6 m is its width with the white frame: measured on Laurent's photograph of 1869). */
function grille(f: Facade, m: number, stone: Stones) {
  const { kit } = f, D = -0.6, W = 1.1, w = 0.66, Y = 6.2, y0 = 2.75, y1 = 3.25, o = f.at(0, 0, 0), side = f.at(1, 0, 0).sub(o); kit.material = stone.wall;
  archivolt(f, m, Y, [[W, 0], [w, D]], 8); for (const s of [-1, 1]) kit.quad(f.at(m + s * W, y0, 0), f.at(m + s * w, y1, D), f.at(m + s * w, Y, D), f.at(m + s * W, Y, 0), side.clone().multiplyScalar(-s).add(f.out)); kit.quad(f.at(m - W, y0, 0), f.at(m + W, y0, 0), f.at(m + w, y1, D), f.at(m - w, y1, D), UP);
  kit.material = 'glass'; f.fill({ u: m, half: w + 0.02, y0: y1 - 0.02, spring: Y, rise: w + 0.02 }, D, 8); kit.material = 'lead';
  for (let k = 0; k < 6; k++) { const u = (k - 2.5) * 0.23; f.panel(m + u - 0.015, m + u + 0.015, y1, Y + Math.sqrt(w * w - u * u), D + 0.05); }
  for (let i = 0; i < 18; i++) { const y = y1 + 0.1 + i * 0.195, h = y < Y ? w : Math.sqrt(Math.max(0.01, w * w - (y - Y) ** 2)); f.panel(m - h, m + h, y - 0.015, y + 0.015, D + 0.07); }
  kit.material = 'timber'; for (const y of [4.95, Y]) f.block(m - w, m + w, y - 0.05, y + 0.05, D, D + 0.04);
}

/** An openwork parapet of slanting bars between two rails, `half` to each side, its foot at `y`, `d` before the wall: before the great window about 1840-1900. */
function lattice(f: Facade, half: number, y: number, high: number, d: number, detail: Detail) {
  const { kit } = f; kit.material = 'white';
  if (detail) { f.block(-half, half, y, y + high, d - 0.12, d); return; }
  f.block(-half, half, y, y + 0.12, d - 0.12, d); f.block(-half, half, y + high - 0.12, y + high, d - 0.12, d); for (const s of [-1, 1]) f.block(s * half - 0.09, s * half + 0.09, y, y + high, d - 0.13, d + 0.01);
  const n = 11, w = half * 2 / n, t = 0.07, back = f.out.clone().negate();
  for (let k = 0; k < n; k++) for (const [a, b] of [[0, 1], [1, 0]]) { const [p, q] = [-half + (k + a) * w, -half + (k + b) * w]; for (const [e, out] of [[d - 0.02, f.out], [d - 0.1, back]] as const) kit.quad(f.at(p - t, y + 0.1, e), f.at(p + t, y + 0.1, e), f.at(q + t, y + high - 0.1, e), f.at(q - t, y + high - 0.1, e), out); }
}
