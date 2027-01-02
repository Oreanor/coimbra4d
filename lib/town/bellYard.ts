import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';
import type { GroundCut } from './groundCut.ts';

// The yard behind the foot of the old bell tower and the lane south of the long low range 1848802801 (№397), 2026 (ticket 1428).
// The land of the app lies in triangles of 14.6 m: here it ran up to 2.3 m over the yard, hid the west end of the range, and fell 4 to 6 m under the yard to the north.
// The yard is laid by the laser of 2024 and the land is left out over it. The end of the range, the gate and the cobbles: Street View, June 2020, _E6bDVetYokuC559f_beLg.
// GUESSED: what the yard north of the range is paved with, and the wall at its eastern edge. Metres from the forum, heights over the sea. Dossier: today/rua-do-norte/397-yard.md.
export const BELL_RANGE = 1848802801;
export const isBellRange = (h: Pick<House, 'seed' | 'outline'>, year: number) => year === 2026 && h.seed === BELL_RANGE && h.outline?.length === 4;

/** Heights of the yard by the laser (levels.json has the same), and of the lane on to where the land of the app has it right. */
const LEVELS: readonly (readonly [number, number, number])[] = [[-122, 96, 89.8], [-116, 95, 89.8], [-111, 95, 89.55], [-105, 95, 89.35], [-98, 94, 89.3], [-93.5, 96, 89.2], [-119, 102, 89.6], [-111, 101, 89.5],
  [-102, 101, 89.3], [-94, 101, 89.2], [-90, 102, 89.35], [-116, 107, 89.6], [-108, 106, 89.6], [-98, 106, 89.6], [-90, 106, 89.6], [-116, 113, 89.8], [-111, 117, 89.8], [-105, 117, 90.2], [-99, 117, 90.5], [-93, 117, 90.8],
  [-87, 117, 91.1], [-116, 120, 89.6], [-111, 122, 89.8], [-105, 122, 90.05], [-99, 122, 90.4], [-93, 122, 90.75], [-87, 121, 91.1], [-122, 124, 89.5], [-116, 127, 89.5], [-122, 131, 89.45], [-116, 132, 89.4], [-120, 135, 89.4], [-115.4, 137.5, 89.3], [-115, 139.5, 89.2], [-116.5, 141, 89.1], [-113, 141, 89.1], [-116, 143.5, 88.95], [-113, 144.5, 89]];
export const bellLevel = (x: number, z: number) => { let sum = 0, all = 0; for (const [a, b, y] of LEVELS) { const w = 1 / ((x - a) ** 2 + (z - b) ** 2 + .5) ** 2; sum += w * y; all += w; } return sum / all; };

type Quad = readonly [P, P, P, P];
/** The paving in pieces: from the open side of the tower foot southwards, then the lane up to the wall of the palace, and the yard behind the range. */
const COURT: readonly Quad[] = [
  [[-120.5, 102.5], [-109.2, 96], [-109.9, 103], [-118.9, 104.6]], [[-118.9, 104.6], [-109.9, 103], [-110.6, 108.35], [-118.2, 108.35]], [[-118.2, 108.35], [-110.6, 108.35], [-110.2, 112.6], [-116.9, 112.6]],
  [[-116.9, 112.6], [-110.2, 112.6], [-109.7, 116.6], [-116.8, 116]], [[-116.8, 116], [-109.7, 116.6], [-109.5, 121.5], [-121.3, 121.5]], [[-121.3, 121.5], [-109.5, 121.5], [-109.3, 125.5], [-124.7, 125.5]],
  [[-124.7, 125.5], [-109.3, 125.5], [-109.2, 129.7], [-124.75, 129.7]], [[-124.75, 129.7], [-112.3, 129.7], [-111.3, 133], [-124.8, 133]], [[-124.8, 133], [-111.3, 133], [-110.5, 138], [-115.6, 138]],
];
const LANE: readonly Quad[] = [[[-109.7, 116.4], [-100, 114.97], [-100, 127.85], [-109.2, 129.7]], [[-100, 114.97], [-90, 113.5], [-90, 125.8], [-100, 127.85]], [[-90, 113.5], [-83.5, 112.54], [-83.5, 124.5], [-90, 125.8]]];
const BACK: readonly Quad[] = [
  [[-111.8, 91.4], [-104.5, 91.7], [-104.5, 96.3], [-109.05, 96.3]], [[-109.05, 96.3], [-104.5, 96.3], [-104.5, 107.5], [-110.6, 108.35]], [[-104.5, 91.7], [-98.5, 90.1], [-98.5, 106.7], [-104.5, 107.5]],
  [[-98.5, 90.1], [-94.2, 88.9], [-94.2, 106.1], [-98.5, 106.7]], [[-94.2, 88.9], [-91.6, 92.5], [-91.6, 105.7], [-94.2, 106.1]], [[-91.6, 98.5], [-88.2, 100], [-88.2, 105.2], [-91.6, 105.7]],
];
/** The drive between the white wing and the corner of the palace, asphalt from here on (air photograph of 2025), and the patch of grass behind it. */
const DRIVE: readonly Quad[] = [[[-116, 137.9], [-112.2, 137.9], [-111.3, 141], [-117.5, 141]], [[-117.5, 141], [-111.3, 141], [-110.4, 144.5], [-119.3, 144.5]]];
const GREEN: readonly Quad[] = [[[-117, 144.5], [-110.4, 144.5], [-109.4, 148.3], [-117, 148.3]]];
/** East of x = -90 the lane comes back to the land of the app, which fits the laser to 0.4 m from x = -84 on; so does the drive from z = 141 to 144 on its western half.
 * Towards the palace the land stands 1.4 m over the laser: there the grass takes up the difference, from z = 144.5 to 147.5. */
const merge = (x: number, z: number) => { const c = (t: number) => Math.min(1, Math.max(0, t)); return z > 110 && x > -90 ? c((x + 90) / 6.5) : z > 141 ? c((z - 141) / 3 - c((x + 116.4) / 1.4) * 7 / 6) : 0; };
const level = (x: number, z: number, land?: number | null) => { const y = bellLevel(x, z) + .02, t = merge(x, z); return t && land != null ? y + (land + .04 - y) * t : y; };
/** The slope outside the parapet: at each z the place by the wall with its height and the place where the land of the app goes on. The laser has 82.5 to 88 m there, the land of the app up to 90.9 m, over the parapet.
 * GUESSED: how it falls between the two, under the trees. */
const BANK: readonly (readonly [z: number, x: number, y: number, out: number, low: number])[] = [[110, -117.7, 88.9, -122.5, 85.8], [111.5, -117.23, 88.5, -123, 86.1], [112.6, -116.9, 88.3, -123.2, 86.4], [116, -116.8, 87.6, -124, 87.2], [121.5, -121.3, 88, -126.5, 87.7], [125.5, -124.7, 88.5, -128, 87.6]];
const bankQuads = BANK.slice(1).map((q, i): Quad => { const p = BANK[i]; return [[p[3], p[0]], [p[1], p[0]], [q[1], q[0]], [q[3], q[0]]]; });
const bank = (x: number, z: number, land?: (x: number, z: number) => number) => { const i = Math.min(BANK.length - 2, Math.max(0, BANK.findIndex(r => r[0] >= z) - 1)), [p, q] = [BANK[i], BANK[i + 1]], t = (z - p[0]) / (q[0] - p[0]), mix = (k: 1 | 2 | 3) => p[k] + (q[k] - p[k]) * t;
  const low = (r: typeof p) => land?.(r[3], r[0]) ?? r[4], s = Math.min(1, Math.max(0, (mix(1) - x) / (mix(1) - mix(3))));
  if (land && x < mix(3) + .01) return land(x, z) - .12;
  return mix(2) * (1 - s) + (low(p) + (low(q) - low(p)) * t) * s; };
/** What a walker stands on. */
export const bellFloors = () => [...[...COURT, ...LANE, ...BACK, ...DRIVE, ...GREEN].map(q => ({ ring: q.map(p => [...p] as P), height: 89.8, replace: true, slope: (x: number, z: number, land?: number | null) => level(x, z, land) })),
  ...bankQuads.map(q => ({ ring: q.map(p => [...p] as P), height: 87, replace: true, slope: (x: number, z: number) => bank(x, z) }))];

export const bellCuts: readonly GroundCut[] = [
  { from: 2026, to: 9999, above: 89.1, ring: [[-118.6, 100], [-110.3, 100], [-109.3, 129.6], [-117.1, 116]] },
  { from: 2026, to: 9999, above: 89.1, ring: [[-116.9, 116], [-109.3, 129.6], [-112, 131], [-124.7, 125.5]] },
  { from: 2026, to: 9999, above: 89, ring: [[-124.7, 125.5], [-112, 130.5], [-110.7, 137.9], [-115.7, 137.9]] },
  { from: 2026, to: 9999, above: 88.6, ring: [[-115.9, 137.9], [-112.3, 137.9], [-110.5, 144.5], [-118.5, 144.5]] },
  { from: 2026, to: 9999, above: 88.7, ring: [[-116.9, 144.5], [-110.5, 144.5], [-109.6, 147.7], [-116.9, 147.7]] },
  { from: 2026, to: 9999, above: 89.6, ring: [[-110.6, 112], [-99.9, 112], [-99.9, 127.7], [-110.2, 129.6]] },
  { from: 2026, to: 9999, above: 90.05, ring: [[-100, 112], [-89.9, 112], [-89.9, 125.6], [-100, 127.7]] },
  { from: 2026, to: 9999, above: 90.3, ring: [[-90, 112], [-83.6, 110.5], [-83.6, 124.3], [-90, 125.6]] },
  { from: 2026, to: 9999, above: 88.9, ring: [[-110.8, 99], [-90.7, 99], [-88.4, 106.6], [-110.8, 109.6]] },
  ...bankQuads.map(ring => ({ from: 2026, to: 9999, above: 85.5, ring })),
];
/** The low wall between the lane and the small terrace before the white wing, and the gate from its pillar to the range. */
export const LOW_WALL: readonly P[] = [[-119.2, 119], [-118.7, 120.9], [-117.8, 124.3], [-117.4, 126.3], [-117, 128.9], [-116.3, 136.9]];
/** The middle of the western wall where the yard bends, as in data/walls.json. */
export const PARAPET: readonly P[] = [[-118.9, 104.6], [-117.6, 111.5], [-116.9, 112.6], [-116.8, 116], [-118.1, 118], [-121.3, 121.5], [-124.7, 125.5]];
const GATE: readonly [P, P] = [[-116.35, 112.75], [-110.15, 113.55]];

const UP = new Vector3(0, 1, 0), v = (x: number, y: number, z: number) => new Vector3(x, y, z);
export function bellYard(kit: MeshKit, detail: number, ground?: (x: number, z: number) => number) {
  const top = (x: number, z: number) => level(x, z, ground?.(x, z));
  const lay = (finish: string, quads: readonly Quad[], up = top, over = .05) => {
    kit.material = finish;
    for (const q of quads) {
      // (a little over the edge, so that no crack opens where two pieces are divided otherwise)
      const mid = [0, 1].map(k => q.reduce((sum, p) => sum + p[k], 0) / 4), [a, b, c, d] = q.map(([x, z]): P => [x + Math.sign(x - mid[0]) * over, z + Math.sign(z - mid[1]) * over]);
      const far = (p: P, q: P) => Math.hypot(q[0] - p[0], q[1] - p[1]), step = detail === 2 ? 30 : detail ? 5 : 2.6, n = Math.ceil(Math.max(far(a, b), far(d, c)) / step), m = Math.ceil(Math.max(far(a, d), far(b, c)) / step);
      const at = (i: number, j: number) => { const s = i / n, t = j / m, mix = (k: 0 | 1) => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t, x = mix(0), z = mix(1); return v(x, up(x, z) - (finish === 'earth' ? .015 : 0), z); };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) kit.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), UP);
    }
  };
  lay('cobbles', [...COURT, ...LANE]); lay('earth', BACK); lay('asphalt', DRIVE); lay('lawn', GREEN); lay('lawn', bankQuads, (x, z) => bank(x, z, ground), 0);
  kit.material = 'lawn'; for (let i = 1; i < BANK.length; i++) { const [a, b] = [BANK[i - 1], BANK[i]], n = detail === 2 ? 1 : 3, at = (t: number, d: number) => { const x = a[3] + (b[3] - a[3]) * t, z = a[0] + (b[0] - a[0]) * t; return v(x - d, (ground?.(x - d, z) ?? a[4] + (b[4] - a[4]) * t) - (d ? .12 : .02), z); };
    for (let k = 0; k < n; k++) kit.quad(at(k / n, .5), at(k / n, 0), at((k + 1) / n, 0), at((k + 1) / n, .5), UP); }
  // the parapet is a record and stands on the land of the app, which runs over the yard here: its body below, from the slope outside up into it
  const across = PARAPET.slice(1).map((q, i): P => { const p = PARAPET[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  const mitre = PARAPET.map((_, i): P => { const a = across[Math.max(0, i - 1)], b = across[Math.min(across.length - 1, i)], k = .285 * 2 / ((a[0] + b[0]) ** 2 + (a[1] + b[1]) ** 2); return [(a[0] + b[0]) * k, (a[1] + b[1]) * k]; });
  kit.material = 'rough'; for (let i = 1; i < PARAPET.length; i++) for (const k of [1, -1]) { const at = (j: number, y: number) => v(PARAPET[j][0] + mitre[j][0] * k, y, PARAPET[j][1] + mitre[j][1] * k), n = across[i - 1]; kit.quad(at(i - 1, 85), at(i, 85), at(i, 90.44), at(i - 1, 90.44), v(n[0] * k, 0, n[1] * k));
    if (k > 0) { const far = (j: number) => v(PARAPET[j][0] - mitre[j][0], 90.44, PARAPET[j][1] - mitre[j][1]); kit.quad(at(i - 1, 90.44), at(i, 90.44), far(i), far(i - 1), UP); } }
  for (const [j, k] of [[0, -1], [PARAPET.length - 1, 1]]) { const n = across[Math.min(j, across.length - 1)], at = (side: number, y: number) => v(PARAPET[j][0] + mitre[j][0] * side, y, PARAPET[j][1] + mitre[j][1] * side); kit.quad(at(-1, 85), at(1, 85), at(1, 90.44), at(-1, 90.44), v(n[1] * k, 0, -n[0] * k)); }
  // the edge of the yard over the low court to the east; its walls to the north and the west are records (se-velha-tower-yard-*)
  const skirt = (finish: string, line: readonly P[], foot: number, parapet: number) => { kit.material = finish; for (let i = 1; i < line.length; i++) { const [p, q] = [line[i - 1], line[i]], out = v(q[1] - p[1], 0, p[0] - q[0]);
    for (const s of [1, -1]) kit.quad(v(p[0], foot, p[1]), v(q[0], foot, q[1]), v(q[0], top(...q) + parapet, q[1]), v(p[0], top(...p) + parapet, p[1]), out.clone().multiplyScalar(s)); } };
  skirt('stoneOld', [[-94.2, 88.9], [-91.6, 92.5], [-91.6, 98.5], [-88.2, 100], [-88.2, 105.2]], 85, .45);

  // the west end of the range: corners of stone, a cornice that runs on along the lane
  const A: P = [-110.7, 108.3], B: P = [-109.8, 116.5], C: P = [-41.8, 106.5], along = (p: P, q: P, out: 1 | -1) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, nx = -uz * out, nz = ux * out;
    const at = (u: number, d: number, y: number) => v(p[0] + ux * u + nx * d, y, p[1] + uz * u + nz * d);
    return (finish: string, u0: number, u1: number, y0: number, y1: number, d: number) => { kit.material = finish; const o = v(nx, 0, nz), e = v(ux, 0, uz), w = e.clone().negate();
      kit.quad(at(u0, d, y0), at(u1, d, y0), at(u1, d, y1), at(u0, d, y1), o); kit.quad(at(u0, -.05, y0), at(u1, -.05, y0), at(u1, -.05, y1), at(u0, -.05, y1), o.clone().negate()); kit.quad(at(u0, -.05, y0), at(u0, d, y0), at(u0, d, y1), at(u0, -.05, y1), w); kit.quad(at(u1, -.05, y0), at(u1, d, y0), at(u1, d, y1), at(u1, -.05, y1), e);
      kit.quad(at(u0, -.05, y1), at(u1, -.05, y1), at(u1, d, y1), at(u0, d, y1), UP); kit.quad(at(u0, -.05, y0), at(u1, -.05, y0), at(u1, d, y0), at(u0, d, y0), UP.clone().negate()); }; };
  const west = along(A, B, 1), south = along(B, C, 1), l = Math.hypot(B[0] - A[0], B[1] - A[1]);
  west('limeSmoke', -.2, l + .2, 93.06, 93.22, .14); west('limeSmoke', -.26, l + .26, 93.22, 93.36, .24); south('limeSmoke', -.2, 10.2, 93.06, 93.22, .14); south('limeSmoke', -.26, 10.2, 93.22, 93.36, .24); south('limeSmoke', 10.2, 23.7, 93.6, 93.81, .2);
  west('limeSand', 0, .55, 89.5, 93.06, .04); west('limeSand', l - .55, l + .04, 89.5, 93.06, .04); south('limeSand', -.04, .55, 89.5, 93.06, .04);

  /** a bar of masonry or iron over the line p–q: from u0 to u1, y0 to y1 over the line `foot`, t to both sides */
  const beam = (p: P, q: P, foot: (u: number) => number) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, at = (u: number, y: number, d: number) => v(p[0] + ux * u - uz * d, foot(u) + y, p[1] + uz * u + ux * d), o = v(-uz, 0, ux), e = v(ux, 0, uz);
    return { l, bar: (u0: number, u1: number, y0: number, y1: number, t: number) => {
      for (const k of [1, -1]) kit.quad(at(u0, y0, k * t), at(u1, y0, k * t), at(u1, y1, k * t), at(u0, y1, k * t), o.clone().multiplyScalar(k));
      kit.quad(at(u0, y0, -t), at(u0, y0, t), at(u0, y1, t), at(u0, y1, -t), e.clone().negate()); kit.quad(at(u1, y0, -t), at(u1, y0, t), at(u1, y1, t), at(u1, y1, -t), e); kit.quad(at(u0, y1, -t), at(u1, y1, -t), at(u1, y1, t), at(u0, y1, t), UP); } }; };
  for (let i = 1; i < LOW_WALL.length; i++) { const [p, q] = [LOW_WALL[i - 1], LOW_WALL[i]], m = beam(p, q, u => { const t = u / Math.hypot(q[0] - p[0], q[1] - p[1]); return top(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); });
    kit.material = 'rough'; m.bar(-.05, m.l + .05, -.4, .34, .19); kit.material = 'stoneOld'; m.bar(-.05, m.l + .05, .34, .45, .22); }
  const pillar = beam([-116.75, 112.35], [-116.75, 112.95], () => 89.8); kit.material = 'rough'; pillar.bar(0, .5, -.5, 1.65, .25); kit.material = 'stoneOld'; pillar.bar(-.05, .55, 1.65, 1.78, .3);
  if (detail === 2) return;

  // the gate of bars from its pillar to the end of the range, and two bollards before it
  const gate = beam(...GATE, () => 89.82), bars = detail ? 15 : 44; kit.material = 'iron';
  for (const h of [.12, 1.45, 2.2]) gate.bar(0, gate.l, h, h + .05, .02);
  for (const u of [.05, gate.l * .38, gate.l * .68, gate.l - .05]) gate.bar(u - .045, u + .045, -.1, 2.5, .045);
  for (let i = 0; i < bars; i++) { const u = gate.l * (i + .5) / bars; gate.bar(u - .012, u + .012, .1, 2.42, .012); }
  kit.material = 'stoneOld'; for (const [x, z] of [[-114.7, 114.6], [-110.55, 114.4]]) { const n = detail ? 6 : 10, ring = (r: number, y: number) => Array.from({ length: n }, (_, i) => v(x + r * Math.cos(i / n * 2 * Math.PI), top(x, z) + y, z + r * Math.sin(i / n * 2 * Math.PI))); kit.loft(ring(.16, -.1), ring(.15, .68)); kit.loft(ring(.15, .68), ring(.08, .76), [false, true]); }
  // the iron rail on the kerb of the small terrace, over the court below
  const rail = beam([-124.72, 125.85], [-124.84, 132.45], u => 89.79 - .05 * u / 6.6), posts = 5, thin = detail ? 14 : 46; kit.material = 'iron';
  for (const h of [.08, .86]) rail.bar(0, rail.l, h, h + .04, .018);
  for (let i = 0; i <= posts; i++) { const u = .03 + (rail.l - .06) * i / posts; rail.bar(u - .025, u + .025, 0, .92, .025); }
  for (let i = 0; i < thin; i++) { const u = rail.l * (i + .5) / thin; rail.bar(u - .009, u + .009, .1, .88, .009); }
}
