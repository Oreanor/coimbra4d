import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// The houses south of Rua Borges Carneiro in 1934 and 1960: chimneys, the gable and the windows of the big roof (ticket 1314).
// Places and heights off Bonney's negative of 1940 and a postcard of the 1940s, both cameras worked out; where both show a stack its place is good to 0.3 m.
// See dossiers/year-1960/museum-slope.md. Heights are over the sea, places in metres of the town.
export const FRONT = 1525291817, MIDDLE = 378681492, BIG = 2013709813, BEHIND = 302491255, LOW = 634961655, BACK = 1548500741, NEAR = 1119010070;
type Stack = { at: P; /** the long way of its plan */ way: P; half: number; thick: number; from: number; to: number; /** wider at the foot, m each side */ taper?: number; /** mouths on the long and on the short sides */ mouths: [number, number]; head: 'tile' | 'flat' | 'open'; paint?: string; top?: string };
const NS: P = [0, 1], EW: P = [1, 0];
export const STACKS: Record<number, readonly Stack[]> = {
  // broad, leaning in, a row of mouths under a roof of tiles in two steps
  [FRONT]: [{ at: [-34.52, 32.3], way: NS, half: .5, thick: .2, from: 82.3, to: 84.98, taper: .12, mouths: [6, 1], head: 'tile', paint: 'limeOld' }],
  // one on a breast before the south wall; two under one flat slab at the end of the ridge
  [MIDDLE]: [
    { at: [-27.6, 32], way: EW, half: .52, thick: .42, from: 77.2, to: 86.42, mouths: [4, 1], head: 'open' },
    { at: [-22.4, 29.2], way: NS, half: .3, thick: .22, from: 84.6, to: 86.72, mouths: [1, 1], head: 'open' },
    { at: [-22.4, 30.15], way: NS, half: .3, thick: .22, from: 84.6, to: 86.72, mouths: [2, 1], head: 'open' },
  ],
  // tall and dark with a white head, against the wall of no 7651; a thin white one behind it. Only the negative shows the two: how far back they stand is off the walls they can stand on
  [LOW]: [
    { at: [-20.92, 30.6], way: EW, half: .46, thick: .31, from: 77, to: 88.45, mouths: [4, 1], head: 'open', paint: 'stoneOld', top: 'white' },
  ],
  [BACK]: [
    { at: [-18.7, 28.75], way: NS, half: .22, thick: .2, from: 87, to: 89.35, mouths: [1, 1], head: 'open' },
  ],
  // a white pillar under tiles and a broad low one by it, nearest to the camera (the negative only)
  [NEAR]: [
    { at: [-57.45, 62.9], way: EW, half: .36, thick: .28, from: 84, to: 90.62, mouths: [0, 0], head: 'tile' },
    { at: [-56.3, 62.1], way: EW, half: .34, thick: .25, from: 88.5, to: 90.55, mouths: [4, 1], head: 'tile' },
  ],
  // broad, over the ridge of the big roof, a row of mouths under tiles (the negative only)
  [BEHIND]: [{ at: [-24.15, 40.35], way: EW, half: .85, thick: .27, from: 86.5, to: 89.95, mouths: [6, 1], head: 'tile', paint: 'limeOld' }],
};
function stack(kit: MeshKit, s: Stack, detail: number) {
  const [dx, dz] = s.way, UP = v3(0, 1, 0);
  const ring = (y: number, more: number) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => { const u = a * (s.half + more), n = b * (s.thick + more); return v3(s.at[0] + dx * u - dz * n, y, s.at[1] + dz * u + dx * n); });
  const box = (y0: number, y1: number, low: number, high: number) => { const p = ring(y0, low), q = ring(y1, high);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, m = p[i].clone().add(p[j]).multiplyScalar(.5); kit.quad(p[i], p[j], q[j], q[i], v3(m.x - s.at[0], 0, m.z - s.at[1]).normalize()); }
    kit.quad(q[0], q[1], q[2], q[3], UP); kit.quad(p[0], p[1], p[2], p[3], v3(0, -1, 0)); };
  const head = s.to - .55; kit.material = s.paint ?? 'white'; box(s.from, head, s.taper ?? 0, 0); kit.material = s.top ?? s.paint ?? 'white'; box(head, s.to, .012, .012);
  if (s.head === 'tile') { kit.material = 'tile'; box(s.to, s.to + .1, .1, .07); kit.material = s.paint ?? 'white'; box(s.to + .1, s.to + .2, 0, 0); kit.material = 'tile'; box(s.to + .2, s.to + .38, .07, -.08); }
  if (detail) return;
  kit.material = 'dark';
  const r = ring(s.to, .024);
  for (let k = 0; k < 4; k++) { const a = r[k], b = r[(k + 1) % 4], n = s.mouths[k % 2], l = a.distanceTo(b), e = b.clone().sub(a).divideScalar(l), out = a.clone().add(b).multiplyScalar(.5).sub(v3(s.at[0], s.to, s.at[1])).normalize();
    for (let i = 0; i < n; i++) { const m = a.clone().addScaledVector(e, l * (i + .5) / n), w = Math.min(.07, l / n * .3), at = (t: number, y: number) => m.clone().addScaledVector(e, t).addScaledVector(UP, y);
      kit.quad(at(-w, -.42), at(w, -.42), at(w, -.14), at(-w, -.14), out); } }
}
/** A three-cornered vent high in a gable. */
function vent(kit: MeshKit, [x, z]: P, y: number, out: P) {
  const p = (u: number, v: number) => v3(x + out[0] * .03 - out[1] * u, y + v, z + out[1] * .03 + out[0] * u); kit.material = 'dark'; kit.tri(p(-.17, -.16), p(.17, -.16), p(0, .2), v3(out[0], 0, out[1]));
}
const then = (h: House, year: number) => h.drawnAs || year === 1934 || year === 1960;
/** The chimneys and the vents of a gable: once for the whole house, however many roofs it has. */
export function museumSlopeTrim(kit: MeshKit, h: House, year: number, detail: number) {
  const { seed } = h; if (!then(h, year) || detail === 2 || !h.outline || !STACKS[seed] && seed !== BIG) return;
  const save = kit.material;
  for (const s of STACKS[seed] ?? []) stack(kit, s, detail);
  // the slab over the two white stacks
  if (seed === MIDDLE) { kit.material = 'stoneOld'; const [a, b, c, d] = [[-22.78, 28.72], [-22.02, 28.72], [-22.02, 30.62], [-22.78, 30.62]] as P[], y0 = 86.72, y1 = 86.84, q = [a, b, c, d], v = ([x, z]: P, y: number) => v3(x, y, z);
    for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4]; kit.quad(v(p, y0), v(r, y0), v(r, y1), v(p, y1), v3((p[0] + r[0]) / 2 + 22.4, 0, (p[1] + r[1]) / 2 - 29.67).normalize()); }
    kit.quad(v(a, y1), v(b, y1), v(c, y1), v(d, y1), v3(0, 1, 0)); kit.quad(v(a, y0), v(b, y0), v(c, y0), v(d, y0), v3(0, -1, 0)); if (!detail) vent(kit, [-28.6, 26.2], 85.9, [-1, 0]); }
  if (seed === BIG && !detail) for (const u of [2.45, 3.81]) vent(kit, [-41.8 + u * .3005, 49 + u * .9538], 89.26, [-.9538, .3005]);
  kit.material = save;
}

/** The storeys of the big roof: four broad sashes to the south and two in the wing under the eaves, [metres from the left end, half width, foot, head], off the negative. The rows below are on no picture. */
const SPLIT = 84.7;
export const BIG_WINDOWS: Record<number, [number, number, number, number][]> = {
  0: [1.25, 5.15, 9.3, 12.3].map((u): [number, number, number, number] => [u, .58, 85.35, 87.25]), 1: [[4.25, .52, 86.45, 87.88], [6.9, .52, 86.45, 87.88]],
};
export const museumSlope = (h: House, look: Look, year: number): Look => {
  // (most of these houses take their survey of today into both years and are drawn by its rules: data/same-fronts.json)
  if (!then(h, year) || !STACKS[h.seed] && h.seed !== BIG) return look;
  if (!h.outline) return look;
  const to: Look = { ...look, chimneys: 0 };
  const all = look.floors.reduce((a, b) => a + b, 0), low = SPLIT - h.floor;
  if (h.seed !== BIG || all < low + 2.5) return to;
  const holes = look.holes, sash = { pane: 'casement', grid: [2, 3], frame: 'white' } as const;
  return { ...to, cornice: undefined, belts: undefined, floors: [low, all - low], holes: (s, i, l) => {
    const own = BIG_WINDOWS[s.edge ?? -1];
    if (s.edge === 7 && i) return []; // (the gable is blind)
    const old = holes(s, i, l); if (!own) return old;
    // (the row below stands under the one that is known, the door under the second window: a guess)
    if (!i) { const door = old.find((o) => o.pane === 'door'), light = old.find((o) => o.pane !== 'door'); return own.flatMap(([u], k) => { const o = s.edge === 0 && k === 1 && door || light; return o ? [{ ...o, u: u - l / 2 }] : []; }); }
    return own.map(([u, half, y0, y1]) => ({ ...sash, u: u - l / 2, half, y0: y0 - SPLIT, y1: y1 - SPLIT, sill: false }));
  } };
};
