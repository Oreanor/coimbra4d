import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, Street } from '../city.ts';
import { courseOf, liftOf } from '../paving.ts';
import { streetGrade } from '../streetGrade.ts';
import { alongWay } from './alongWay.ts';
import { v3 } from './modernParts.ts';
import { EDGES, pavementAt } from './vieira1960.ts';
import { shrub } from './youngPlants.ts';

// What stood on both sides of Rua Padre António Vieira on the card delcampe-1307604158 of 25 November 1956: on the side of the valley a low wall of concrete with upright ribs and a pale
// coping, in bays between piers of brick, each bay level and the next one lower, with an iron railing of pointed bars on it; on the other side the tall retaining wall of the Jesuits' garden.
// The camera was worked out from the kerb, the house below and the lantern of the prison: 1.6 m over the pavement at 166 m from the foot of the street, the kerb within 6 px. Measured there:
// three bays, the heights, the top of the wall from 60 to 135 m. A guess: the bays beyond those, both ends, and the bank behind the wall, which the land of the map does not have.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/fences.md.

/** Where the piers stand along the street, m from its foot; the last is the upper end. */
export const PIERS: number[] = (() => { const seen = [132, 137.7, 142.6, 148, 154.8], down = 12, up = 6; return [...Array.from({ length: down }, (_, i) => 66 + 5.5 * i), ...seen, ...Array.from({ length: up }, (_, i) => 154.8 + 6 * (i + 1))]; })();
/** The fence, m: the wall over the pavement at the upper end of a bay, its coping, its thickness, the piers and the points of the bars over the pavement beside them. */
export const FENCE = { wall: 0.8, cope: 0.12, thick: 0.2, pier: 2.3, points: 2.35, bar: 0.13 };
/** The garden's wall: how high its top lies over the sea, by metres from the foot of the street. */
export const TOP: readonly (readonly [number, number])[] = [[24, 73.6], [60, 75.4], [94, 76.1], [117, 76.5], [135, 77], [160, 77.9], [192, 78.9]];
export const topAt = (s: number) => { let i = 0; while (i + 2 < TOP.length && s > TOP[i + 1][0]) i++; const [a, b] = [TOP[i], TOP[i + 1]], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
/** Bushes hang over the fence here. */
const BUSHES = [116.5, 118.8, 121, 123.3, 125.6, 128, 130.2];

/** `road`: as for its edges, the street as the town has it. */
export function vieiraFence1960(kit: MeshKit, road: Street, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const way = courseOf(road), half = road.width / 2, lift = liftOf(road, detail), grade = streetGrade(road, ground, half), UP = v3(0, 1, 0);
  const spot = (s: number, u: number) => { const p = way.spot(s); return { x: p.x + p.nx * u, z: p.z + p.nz * u, p }; };
  const level = (s: number, side: 1 | -1) => { const e = spot(s, side * half); return Math.max(grade(s, side * half, e.x, e.z), ground(e.x, e.z) - 0.04) + lift; };
  const { at, face, flat, pier: post } = alongWay(kit, (s) => way.spot(s));
  const edge = (s: number) => half + pavementAt(s) + 0.02, walk = (s: number) => level(s, 1) + EDGES.high;

  // ── the fence on the side of the valley ──
  const { wall, cope, thick, pier, points, bar } = FENCE;
  for (let i = 0; i + 1 < PIERS.length; i++) {
    const [low, high] = [PIERS[i], PIERS[i + 1]], top = walk(high) + wall, flatTop = () => top, n = detail ? 2 : Math.max(2, Math.round((high - low) / 0.3));
    for (let j = 0; j < n; j++) {
      const [a, b] = [low + (high - low) * j / n, low + (high - low) * (j + 1) / n], foot = (s: number) => walk(s) - 0.5, groove = detail ? b : b - 0.05;
      kit.material = 'concrete'; face(a, groove, edge, foot, flatTop, -1);
      // (the back of the groove goes on behind the ribs: seen along the street one looks past its edge)
      if (!detail) { kit.material = 'stoneDark'; face(a, b, (s) => edge(s) + 0.05, foot, flatTop, -1); }
    }
    kit.material = 'concrete'; face(low, high, (s) => edge(s) + thick, (s) => walk(s) - 1.2, flatTop, 1);
    // the coping, pale and a hand broader than the wall
    const [o, q] = [(s: number) => edge(s) - 0.05, (s: number) => edge(s) + thick + 0.05], lid = () => top + cope;
    kit.material = 'plaster'; face(low, high, o, flatTop, lid, -1); face(low, high, q, flatTop, lid, 1); flat(low, high, o, q, lid);
    // the railing: two rails, a bar each 13 cm with a point over the upper one, and stays on the garden's side
    const mid = (s: number) => edge(s) + thick / 2, peak = walk(high) + points, rail = peak - 0.28; kit.material = 'iron';
    const [e0, e1] = [low + 0.3, high - 0.3], out = way.spot((low + high) / 2), across = v3(out.nx, 0, out.nz);
    for (const y of [top + cope + 0.12, rail]) kit.beam(at(e0, mid(e0), y), at(e1, mid(e1), y), 0.05, 0.03, UP);
    const bars = detail ? Math.round((e1 - e0) / 0.6) : Math.round((e1 - e0) / bar);
    for (let j = 0; j <= bars; j++) { const s = e0 + (e1 - e0) * j / bars, w = detail ? 0.035 : 0.018, x0 = at(s, mid(s), top + cope), x1 = at(s, mid(s), peak); kit.beam(x0, x1, w, w, across); }
    if (!detail) for (let s = e0 + 0.7; s < e1; s += 1.3) { kit.beam(at(s, mid(s) + 0.03, top + cope), at(s, mid(s) + 0.03, rail - 0.2), 0.05, 0.05, across); kit.beam(at(s, mid(s) + 0.03, top + cope + 0.75), at(s, mid(s) + 0.55, top - 0.1), 0.035, 0.035, v3(out.tx, 0, out.tz)); }
  }
  // the piers of brick, a course broader at the head
  for (const s of PIERS) {
    const y = walk(s), u = edge(s) + thick / 2; kit.material = 'brickRed';
    post(s, u, 0.25, y - 0.6, y + pier - (detail ? 0 : 0.24), !!detail); if (!detail) post(s, u, 0.29, y + pier - 0.24, y + pier, true, true);
  }
  for (const s of BUSHES) { const q = spot(s, edge(s) + 0.3); shrub(kit, q.x, walk(s) - 0.1, q.z, 1.9 + 0.3 * Math.sin(s * 3), 0.95, detail); }

  // ── the wall of the garden and the bank it holds up ──
  const U = half + EDGES.earth, [s0, s1] = [TOP[0][0], TOP[TOP.length - 1][0]], n = Math.ceil((s1 - s0) / (detail ? 8 : 1)), crest = (s: number) => Math.max(topAt(s), level(s, -1) + 0.6);
  const rows = [U + 0.35, U + 3, U + 6.5, U + 10, U + 13.5], bank = (s: number, u: number) => { const q = spot(s, -u), land = ground(q.x, q.z), e = spot(s, -rows[rows.length - 1]), t = (u - rows[0]) / (rows[rows.length - 1] - rows[0]); return Math.max(land + 0.05, (crest(s) - 0.1) * (1 - t) + (ground(e.x, e.z) + 0.05) * t); };
  for (let i = 0; i < n; i++) {
    const [a, b] = [s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n], foot = (s: number) => level(s, -1) - 0.5, groove = detail ? b : b - 0.05;
    kit.material = 'concrete'; face(a, groove, () => -U, foot, crest, 1);
    if (!detail) { kit.material = 'stoneDark'; face(a, b, () => -U - 0.04, foot, crest, 1); }
    kit.material = 'concrete'; flat(a, b, () => -U - 0.4, () => -U, crest); face(a, b, () => -U - 0.4, (s) => crest(s) - 0.6, crest, -1);
    kit.material = 'lawn';
    for (let j = 0; j + 1 < rows.length; j++) kit.quad(at(a, -rows[j], bank(a, rows[j])), at(b, -rows[j], bank(b, rows[j])), at(b, -rows[j + 1], bank(b, rows[j + 1])), at(a, -rows[j + 1], bank(a, rows[j + 1])), UP);
  }
  // both ends of the wall, and of the bank behind it
  for (const [s, k] of [[s0, -1], [s1, 1]] as const) {
    const p = way.spot(s), out = v3(p.tx * k, 0, p.tz * k), low = (u: number) => { const q = spot(s, -u); return ground(q.x, q.z) - 0.4; };
    kit.material = 'concrete'; kit.quad(at(s, -U, level(s, -1) - 0.5), at(s, -U - 0.4, level(s, -1) - 0.5), at(s, -U - 0.4, crest(s)), at(s, -U, crest(s)), out);
    for (let j = 0; j + 1 < rows.length; j++) kit.quad(at(s, -rows[j], low(rows[j])), at(s, -rows[j + 1], low(rows[j + 1])), at(s, -rows[j + 1], bank(s, rows[j + 1])), at(s, -rows[j], bank(s, rows[j])), out);
  }
}
