import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { facade, rail, v3 } from './modernParts.ts';

// The river wall from the station to the Arnado, as the general plan of the new station has it (Boletim da CP 54, 1933, p. 226), with two paved
// ways down to the water and two flights of steps. The plan, laid on the outline of the station, has the wall within 3 m of the edge of the
// bank of today (laser survey of 2024). On the lower way an arrow points down the river. Its crown: the line, the yard and the streets round it were filled up to it (p. 224), 20.9 to 21.0 m over the sea, and
// before the front of the station it comes down to the avenue, 20.2. The washerwomen of 1950 (portugal-944) stand on the way down by the station,
// seen down the river: cobbles that run out into the water, no wall on their outer side, and at the lower end the wall of the quay stands across.
// How the steps looked, and the iron rail, is a guess after the landing place by the iron bridge (riverRamp.ts).
//
// Metres in the frame of the station (coimbraA.ts): x towards the Largo das Ameias, z out of its front, so that the wall runs down the river with
// z falling. Heights are over the sea.

export const STATION = { at: [-533.9, 39.4] as P, turn: 136.9 };
const A = STATION.turn * Math.PI / 180, UP = v3(0, 1, 0);
/** A place of that frame, metres from the forum. */
export const onMap = ([x, z]: P): P => [STATION.at[0] - x * Math.cos(A) + z * Math.sin(A), STATION.at[1] - x * Math.sin(A) - z * Math.cos(A)];

export const QUAY = {
  /** the edge over the water; it begins where the older quay of the avenue ends (data/walls.json, quay-ameias-1888) */
  face: [[-38.8, 17.9], [-40.5, -9], [-38, -70], [-14.3, -296], [1, -434], [7, -434.6], [13.5, -474]] as P[],
  /** over the avenue at the front of the station, and from the platforms on */
  crown: { street: 20.2, line: 21, from: -9, to: -80 }, landing: 14.95,
  /** from its head at the level of the quay to its foot by the water of a summer about 1934, 15.0 and 14.4 m over the sea (dossiers/mondego-level.md), then level as far as `end`; the plan has each foot some metres nearer */
  ramps: [{ head: -9, foot: -63, end: -69.5, wide: 7.7, low: 14.85 }, { head: -268, foot: -329.5, end: -330, wide: 6, low: 14.9 }],
  /** both flights go away from one landing on the quay */
  steps: { top: [-168, -170], foot: [-157, -182], end: [-155, -184], wide: 2.8 },
} as const;
const { landing: LOW } = QUAY, BED = 12.2;
/** The height of the edge of the quay at a place along it. */
export const crownAt = (z: number) => { const { street, line, from, to } = QUAY.crown; return street + (line - street) * Math.min(1, Math.max(0, (z - from) / (to - from))); };
/** How wide a strip behind the wall this draws. The land has a height every 7 m only and turns an upright bank into a slope of some 10 m: that lies hidden under the strip. */
const STRIP = 11;

/** Where the wall stands at a place along it. */
export const faceAt = (z: number) => {
  const f = QUAY.face; let i = 1; while (i < f.length - 1 && z < f[i][1]) i++;
  const [[a, b], [c, d]] = [f[i - 1], f[i]]; return a + (c - a) * (z - b) / (d - b);
};
const rampOf = (z: number) => QUAY.ramps.find((r) => z < r.head && z > r.end);
const onSteps = (z: number) => z < QUAY.steps.end[0] && z > QUAY.steps.end[1] && !(z < QUAY.steps.top[0] && z > QUAY.steps.top[1]);
/** How far the edge of the quay lies behind the line of its wall. */
export const setBack = (z: number) => rampOf(z)?.wide ?? (onSteps(z) ? QUAY.steps.wide : 0);
/** The height of the paving of a way down. */
export const rampLevel = (r: { head: number; foot: number; low: number }, z: number) => { const top = crownAt(r.head); return top - (top - r.low) * Math.min(1, Math.max(0, (r.head - z) / (r.head - r.foot))); };

export const quayCuts: GroundCut[] = QUAY.face.slice(1).flatMap((q, i) => {
  const p = QUAY.face[i], d = STRIP - 0.5;
  // (not at the step of the wall near its lower end, which is half a metre long)
  return p[1] - q[1] < 1 ? [] : { from: 1931, to: 1955, above: -1e4, ring: [onMap(p), onMap(q), onMap([q[0] + d, q[1]]), onMap([p[0] + d, p[1]])] };
});

export const stationQuay: Builder = (kit, it, ground, detail) => {
  const F = it.floor ?? 0, at = (x: number, h: number, z: number) => v3(x, h - F, z), RIVER = v3(-1, 0, 0), LAND = v3(1, 0, 0);
  const flat = (matter: string, z0: number, z1: number, x0: number, x1: number, h0: number, h1 = h0) => { kit.material = matter; kit.quad(at(faceAt(z0) + x0, h0, z0), at(faceAt(z1) + x0, h1, z1), at(faceAt(z1) + x1, h1, z1), at(faceAt(z0) + x1, h0, z0), UP); };
  /** An upright wall along the river `x` behind its line, its top from h to k over the bed; seen from the river, with a coping. */
  const wall = (z0: number, z1: number, x: number, h: number, k: number) => {
    const p = (z: number, d: number, y: number) => at(faceAt(z) + x + d, y, z), T = 0.5;
    kit.material = 'rubbleGrey'; kit.quad(p(z0, 0, BED), p(z1, 0, BED), p(z1, 0, k - 0.3), p(z0, 0, h - 0.3), RIVER);
    kit.material = 'stone'; kit.quad(p(z0, -0.1, h - 0.3), p(z1, -0.1, k - 0.3), p(z1, -0.1, k), p(z0, -0.1, h), RIVER); kit.quad(p(z0, -0.1, h), p(z1, -0.1, k), p(z1, T, k), p(z0, T, h), UP);
    if (detail === 0) kit.quad(p(z0, -0.1, h - 0.3), p(z1, -0.1, k - 0.3), p(z1, 0, k - 0.3), p(z0, 0, h - 0.3), v3(0, -1, 0));
  };
  /** A wall across, from the line of the quay to `x` behind it, facing up or down the river. */
  const across = (z: number, x0: number, x1: number, h: number, way: 1 | -1, k = h) => { kit.material = 'rubbleGrey'; const f = faceAt(z); kit.quad(at(f + x0, BED, z), at(f + x1, BED, z), at(f + x1, k, z), at(f + x0, h, z), v3(0, 0, way)); };
  const railing = (z0: number, z1: number, x: number) => {
    if (detail === 2 || z1 < QUAY.crown.to) return; // (along the goods yard no photograph shows one)
    const [a, b]: P[] = [[faceAt(z1) + x, z1], [faceAt(z0) + x, z0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l);
    rail(f, -l / 2, l / 2, (crownAt(z0) + crownAt(z1)) / 2 - F, 0.95, -0.25, 'iron', detail, false);
  };

  /** the far edge of the strip: as high as the land there */
  const farAt = (z: number) => Math.min(crownAt(z) + 0.4, Math.max(crownAt(z) - 1.5, F + ground(faceAt(z) + STRIP, z) + 0.03));

  // the wall and the strip of the quay behind it, broken where either turns
  const { steps } = QUAY, marks = [...new Set([...QUAY.face.map((p) => p[1]), QUAY.crown.to, ...QUAY.ramps.flatMap((r) => [r.head, r.foot, r.end]), ...steps.top, ...steps.end])].sort((a, b) => b - a), step = [12, 24, 1e3][detail];
  for (let i = 1; i < marks.length; i++) {
    const n = Math.max(1, Math.round((marks[i - 1] - marks[i]) / step)), back = setBack((marks[i - 1] + marks[i]) / 2), ramp = rampOf((marks[i - 1] + marks[i]) / 2);
    for (let k = 0; k < n; k++) {
      const [z0, z1] = [k, k + 1].map((j) => marks[i - 1] + (marks[i] - marks[i - 1]) * j / n);
      const c0 = crownAt(z0), c1 = crownAt(z1); wall(z0, z1, back, c0, c1); railing(z0, z1, back);
      // (its far edge comes down to the land there, and a little into it)
      const far = [farAt(z0), farAt(z1)], p = (z: number, d: number, h: number) => at(faceAt(z) + d, h, z);
      // Both sides of a return must meet at the same crown before sloping down to the land.
      // Taper the extra level paving over at most 3 m, even on the coarsest mesh.
      kit.material = 'earth';
      const edge = back + 0.5;
      const start = k === 0 && i > 1 ? Math.max(back, setBack((marks[i - 2] + z0) / 2)) + 0.5 : edge;
      const end = k === n - 1 && i + 1 < marks.length ? Math.max(back, setBack((z1 + marks[i + 1]) / 2)) + 0.5 : edge;
      const taper = Math.min(3, (z0 - z1) / 2);
      const sections = [[z0, start], ...(start > edge ? [[z0 - taper, edge]] : []),
        ...(end > edge ? [[z1 + taper, edge]] : []), [z1, end]];
      const landAt = (z: number) => p(z, STRIP, far[0] + (far[1] - far[0]) * (z0 - z) / (z0 - z1));
      for (let j = 1; j < sections.length; j++) {
        const [a, u] = sections[j - 1], [b, v] = sections[j];
        if (a === b) continue;
        const left = p(a, u, crownAt(a)), right = p(b, v, crownAt(b));
        if (u > edge) kit.tri(p(a, edge, crownAt(a)), right, left, UP);
        if (v > edge) kit.tri(left, p(b, edge, crownAt(b)), right, UP);
        kit.quad(left, right, landAt(b), landAt(a), UP);
      }
      kit.quad(p(z0, STRIP, far[0] - 1), p(z1, STRIP, far[1] - 1), p(z1, STRIP, far[1]), p(z0, STRIP, far[0]), LAND);
      if (!ramp) continue;
      const [h, l] = [z0, z1].map((z) => rampLevel(ramp, z));
      flat('cobbles', z0, z1, 0.5, back, h, l); wall(z0, z1, 0, h, l);
    }
  }
  // both ends of it, down into the land
  for (const [z, way] of [[QUAY.face[0][1], 1], [QUAY.face.at(-1)![1], -1]] as const) across(z, 0, STRIP, crownAt(z), way, farAt(z));
  // The return ends at the wall face. The coping projects another 10 cm over the river.
  const closeReturn = (z: number, width: number, way: 1 | -1) => {
    const h = crownAt(z), x = faceAt(z);
    across(z, 0, width + 0.5, h, way);
    kit.material = 'stone';
    kit.quad(at(x - 0.1, h - 0.3, z), at(x, h - 0.3, z), at(x, h, z), at(x - 0.1, h, z), v3(0, 0, way));
  };
  for (const r of QUAY.ramps) closeReturn(r.end, r.wide, 1);
  // two flights away from the landing between them
  const CROWN = crownAt(steps.top[0]);
  flat('stone', steps.top[0], steps.top[1], 0.5, steps.wide + 0.5, CROWN + 0.01);
  for (const k of [0, 1] as const) {
    const top = steps.top[k], foot = steps.foot[k], end = steps.end[k], N = [32, 11, 1][detail], way = k ? -1 : 1, W = steps.wide, drop = CROWN - LOW;
    for (let i = 0; i < N; i++) {
      const [z0, z1] = [i, i + 1].map((j) => top + (foot - top) * j / N), h = CROWN - drop * (detail === 2 ? i : i + 1) / N, l = CROWN - drop * (i + 1) / N;
      flat('stone', z0, z1, 0, W, h, l);
      kit.material = 'rubbleGrey'; kit.quad(at(faceAt(z0), BED, z0), at(faceAt(z1), BED, z1), at(faceAt(z1), l, z1), at(faceAt(z0), h, z0), RIVER);
      if (detail < 2) { kit.material = 'stoneOld'; kit.quad(at(faceAt(z0), h, z0), at(faceAt(z0) + W, h, z0), at(faceAt(z0) + W, h + drop / N, z0), at(faceAt(z0), h + drop / N, z0), v3(0, 0, way)); }
    }
    flat('stone', foot, end, 0, W, LOW);
    kit.material = 'rubbleGrey'; kit.quad(at(faceAt(foot), BED, foot), at(faceAt(end), BED, end), at(faceAt(end), LOW, end), at(faceAt(foot), LOW, foot), RIVER);
    closeReturn(end, W, way > 0 ? -1 : 1);
  }
};
export const STATION_QUAY_KINDS = { stationQuay };
