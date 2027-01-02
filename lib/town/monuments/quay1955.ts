import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { facade, rail, v3 } from './modernParts.ts';
import { moved, TOWN, type Station } from './riverQuay.ts';

// The river wall of the Avenida Navarro as it was from the bridge of 1954 to the works of 2020, tickets 435 and 1173: a wall of stone under
// a walk, a fence of bars between stone posts, two lamps with a globe, two long flights down to the river.
// The wall: the old one that still stands, by the laser survey of 2024 (TOWN of riverQuay.ts); north of x -501, where a new one took its
// place, the town plan of 1960. Both plans of 1960 (coimbra-46, Gonçalves 2010 fig. 32) have the same edge within 2 m. The walk, the fence
// and the lamps: postcard Hilda 241 (delcampe-1265799188), its camera worked out from the masts of the tram. The flights are only on the
// plan: how steep they were and how deep they went is a guess. Dossier: sites/coimbra-timeline/dossiers/year-1960/quay.md

/** From the old station up the river to the bridge: x, z, the top of the wall, the ground eleven metres behind it. The first six tops are a guess. */
export const EDGE: readonly Station[] = [
  [-573.4, 60.9, 20.9, 20.7], [-564.7, 71.8, 20.95, 20.75], [-555, 82.6, 21, 20.8], [-540.9, 98.2, 21.2, 20.95], [-527.3, 113.8, 21.5, 21.1], [-513.2, 128.5, 21.75, 21.3],
  ...TOWN.slice(0, 8),
];
/** How far behind the wall the kerb of its walk runs, m. */
export const WALK = 4.4;
/** The corner of the wall both flights are measured from, and along it from there: where each begins at the top and ends by the river, m. */
export const FLIGHTS = { corner: 8, down: [6.2, 26.9], up: [3.6, 25.9], wide: 2.6, top: 22.25, foot: 16.1, /** in three lengths */ steps: 36 } as const;
/** The posts of the fence stand so far from one another, one of them `FIRST` from that corner; the lamps too: metres from it up the river. */
export const POSTS = 5.3, FIRST = -2.9, LAMPS = [-26.6, 15.5] as const;
const FROM = 1955, TO = 2021, BED = 13.2, /** just under the river, which falls from 15.85 m by the bridge to 15.4 by the station (dossiers/mondego-level.md) */ shallow = (x: number) => 15.6 - 0.45 * Math.min(1, Math.max(0, (-368 - x) / 205)), /** the land is laid level ten metres out (scripts/old/levels.json), and its mesh comes down after that */ BEFORE = 25, COPING = 0.3, FENCE = 1;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ahead = (a: readonly number[], b: readonly number[]): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

/** How far behind the wall a place lies (before it: less than nothing), the top of the wall there, and the way from it to the town. */
export function behind(x: number, z: number) {
  let best = Infinity, top = 0, far = 0, inland: P = [0, 0];
  for (let i = 1; i < EDGE.length; i++) {
    const [a, b] = [EDGE[i - 1], EDGE[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [ux, uz] = ahead(a, b), t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / l)), away = Math.hypot(x - mix(a[0], b[0], t), z - mix(a[1], b[1], t));
    if (away < best) { best = away; top = mix(a[2], b[2], t); far = away * Math.sign((x - a[0]) * uz - (z - a[1]) * ux || 1); inland = [uz, -ux]; }
  }
  return { far, top, inland };
}

/** The wide mesh of the land makes a slope of an upright bank: it is left out before the wall, a little behind it. */
export const quay1955Cuts: GroundCut[] = ([[0, 2], [2, 6], [6, 9], [9, 13]] as const).map(([i, k]) => {
  const [a, b] = [EDGE[i], EDGE[k]], [ux, uz] = ahead(a, b), p = (q: Station, u: number, d: number): P => [q[0] + ux * u - uz * d, q[1] + uz * u + ux * d];
  return { from: FROM, to: TO, above: -1e4, ring: [p(a, 0, -2.2), p(b, 0.5, -2.2), p(b, 0.5, BEFORE), p(a, 0, BEFORE)] };
});

const quay1955: Builder = (kit, it, _ground, detail) => {
  const [X, Z] = it.at, F = it.floor ?? 0, at = ([x, z]: readonly number[], h: number) => v3(x - X, h - F, z - Z);
  type V = ReturnType<typeof v3>;
  const quad = (matter: string, a: V, b: V, c: V, d: V, n: P | V) => { kit.material = matter; kit.quad(a, b, c, d, 'x' in n ? n : v3(n[0], 0, n[1])); };
  const last = EDGE.length - 1;
  // the bed of the river, where the land is left out
  for (const [i, { ring }] of quay1955Cuts.entries()) { const [a, b, c, d] = ring.map((p) => at(p, shallow(p[0]) - i * 0.002)); quad('bedEarth', a, b, c, d, UP); }
  for (let i = 1; i <= last; i++) {
    const [a, b] = [EDGE[i - 1], EDGE[i]], [ux, uz] = ahead(a, b), n: P = [-uz, ux], p = (k: number, d: number) => moved(EDGE, k, d), h = (k: number) => EDGE[k][2];
    quad('stoneOld', at(p(i - 1, 0), BED), at(p(i, 0), BED), at(p(i, 0), h(i) - COPING), at(p(i - 1, 0), h(i - 1) - COPING), n);
    quad('stone', at(p(i - 1, 0.08), h(i - 1) - COPING), at(p(i, 0.08), h(i) - COPING), at(p(i, 0.08), h(i)), at(p(i - 1, 0.08), h(i - 1)), n);
    quad('stone', at(p(i - 1, 0.08), h(i - 1)), at(p(i, 0.08), h(i)), at(p(i, -0.6), h(i)), at(p(i - 1, -0.6), h(i - 1)), UP);
    if (detail < 2) quad('stone', at(p(i - 1, 0.08), h(i - 1) - COPING), at(p(i, 0.08), h(i) - COPING), at(p(i, 0), h(i) - COPING), at(p(i - 1, 0), h(i - 1) - COPING), DOWN);
    // its back, lower than the walk, so that nothing is seen through under it
    quad('stoneOld', at(p(i - 1, -0.6), BED), at(p(i, -0.6), BED), at(p(i, -0.6), h(i)), at(p(i - 1, -0.6), h(i - 1)), [-n[0], -n[1]]);
  }
  for (const [k, e] of [[0, -1], [last, 1]] as const) { const [ux, uz] = ahead(EDGE[k ? k - 1 : 0], EDGE[k ? k : 1]); quad('stoneOld', at(moved(EDGE, k, 0), BED), at(moved(EDGE, k, -0.6), BED), at(moved(EDGE, k, -0.6), EDGE[k][2]), at(moved(EDGE, k, 0), EDGE[k][2]), [ux * e, uz * e]); }

  // ---- the two flights, each along its own length of the wall, from a platform round the corner
  const { corner, down, up, wide, top, foot } = FLIGHTS, c = EDGE[corner], ways = [[ahead(c, EDGE[corner - 1]), 1, down], [ahead(c, EDGE[corner + 1]), -1, up]] as const;
  for (const [[ux, uz], hand, [from, to]] of ways) {
    const out: P = [uz * -hand * -1, ux * hand * -1], L = (u: number, d: number, h: number) => at([c[0] + ux * u + out[0] * d, c[1] + uz * u + out[1] * d], h);
    const block = (u0: number, u1: number, y: number) => { quad('stone', L(u0, 0, y), L(u1, 0, y), L(u1, wide, y), L(u0, wide, y), UP); quad('stoneOld', L(u0, wide, BED), L(u1, wide, BED), L(u1, wide, y), L(u0, wide, y), out); };
    // (at the corner the wall turns a little, and the platforms of both lengths lie one in the other)
    block(-0.4, from, top);
    const each = (to - from - 6) / 3, steps = detail === 2 ? 1 : detail ? 4 : FLIGHTS.steps / 3;
    for (let f = 0; f < 3; f++) {
      const u0 = from + f * (each + 3), h0 = mix(top, foot, f / 3), h1 = mix(top, foot, (f + 1) / 3);
      for (let i = 0; i < steps; i++) { const [a, b] = [u0 + each * i / steps, u0 + each * (i + 1) / steps], [y, over] = [mix(h0, h1, (i + 1) / steps), mix(h0, h1, i / steps)]; block(a, b, y); quad('stoneDark', L(a, 0, y), L(a, wide, y), L(a, wide, over), L(a, 0, over), [ux, uz]); }
      if (f < 2) block(u0 + each, u0 + each + 3, h1);
    }
    quad('stoneOld', L(to, 0, BED), L(to, wide, BED), L(to, wide, foot), L(to, 0, foot), [ux, uz]);
  }
  if (detail === 2) return;

  // ---- the fence: bars between posts of stone; and the lamps behind it
  const runs: number[] = [0]; for (let i = 1; i <= last; i++) { const [p, q] = [moved(EDGE, i - 1, -0.3), moved(EDGE, i, -0.3)]; runs.push(runs[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const spot = (s: number, d: number) => { let i = 1; while (i < last && s > runs[i]) i++; const t = (s - runs[i - 1]) / (runs[i] - runs[i - 1]), [p, q] = [moved(EDGE, i - 1, d), moved(EDGE, i, d)]; return { p: [mix(p[0], q[0], t), mix(p[1], q[1], t)] as P, y: mix(EDGE[i - 1][2], EDGE[i][2], t) - F, way: ahead(EDGE[i - 1], EDGE[i]) }; };
  const zero = runs[corner], marks = [0, runs[last]]; for (let s = zero + FIRST - Math.floor((zero + FIRST) / POSTS) * POSTS; s < runs[last]; s += POSTS) if (s > 1.5 && s < runs[last] - 1.5) marks.push(s);
  marks.sort((a, b) => a - b);
  for (const [i, s] of marks.entries()) {
    const { p, y, way: [ux, uz] } = spot(Math.min(Math.max(s, 0.3), runs[last] - 0.3), -0.3), f = facade(kit, p[0] - X, p[1] - Z, -uz, ux), b = facade(kit, p[0] - X, p[1] - Z, uz, -ux);
    kit.material = 'stoneDark'; if (detail) { f.panel(-0.19, 0.19, y, y + FENCE + 0.12, 0.19); b.panel(-0.19, 0.19, y, y + FENCE + 0.12, 0.19); } else { f.block(-0.19, 0.19, y, y + FENCE + 0.12, 0, 0.19); b.block(-0.19, 0.19, y, y + FENCE + 0.12, 0, 0.19); }
    if (!i) continue;
    // (a length with a bend of the wall in it is straight all the same)
    const q = spot(marks[i - 1], -0.3), r = spot(s, -0.3), half = Math.hypot(r.p[0] - q.p[0], r.p[1] - q.p[1]) / 2, [vx, vz] = ahead(q.p, r.p), g = facade(kit, (q.p[0] + r.p[0]) / 2 - X, (q.p[1] + r.p[1]) / 2 - Z, -vz, vx);
    rail(g, -half + 0.19, half - 0.19, Math.min(q.y, r.y), FENCE, 0, 'iron', detail, false);
  }
  for (const s of LAMPS) {
    const { p: [x, z], y } = spot(zero + s, -0.75), n = detail ? 5 : 10;
    kit.material = 'white'; turned(kit, x - X, z - Z, detail ? [[0.13, y], [0.06, y + 0.7], [0.05, y + 4.05]] : [[0.2, y], [0.2, y + 0.12], [0.12, y + 0.2], [0.11, y + 0.62], [0.065, y + 0.72], [0.05, y + 3.95], [0.11, y + 4.05]], n);
    kit.material = 'limeSmoke'; turned(kit, x - X, z - Z, detail ? [[0.1, y + 4.05], [0.24, y + 4.3], [0, y + 4.55]] : [[0.1, y + 4.05], [0.2, y + 4.13], [0.25, y + 4.3], [0.2, y + 4.47], [0.1, y + 4.54], [0, y + 4.56]], n);
  }
};
export const QUAY_1955_KINDS: Record<string, Builder> = { quay1955 };
