import type { Builder, Detail } from '../build.ts';
import { turned, type Profile } from '../../../src/world3d/landmarks/parts.ts';
import { facade, MeshKit, v3, type Ground } from './modernParts.ts';

// The lime kiln of Santa Clara, Casa do Forno: a round chamber of large cut blocks that narrows upwards to a dome with an open eye, under a heap of stones and earth, with a way in through the heap.
//   KNOWN: the round room, its blocks laid in courses and its one round-arched door, which stand as the ground floor of a house (SIPA IPA.00002709); a kiln on the nuns' land in 1694 (a deed).
//   BY THE KIND: the dome, its eye, the heap and the covered way in: the sheet gives them for such kilns, they are gone here.
//   GUESSED: every size, the way the door looks, that the kiln looked the same before it was rebuilt in 1648.
// Here z runs out of the door down the slope, x along the slope, y over the sill.
// Everything: sites/coimbra-timeline/dossiers/forno-da-cal.md
export const FORNO = { at: [-1039.4, 1013.8], turn: 319, floor: 92.65, size: [12.8, 14.6, 5.8] } as const;
const C = -8.2, FOOT = 6.3, KERB = 0.65, SHOULDER = 2.75, UP = v3(0, 1, 0);

/** The heap: a low ring of stones, then earth up to the shoulder of the dome. */
function heap(kit: MeshKit, ground: Ground, detail: Detail) {
  const n = [32, 18, 10][detail], rows = [5, 3, 2][detail], land = (x: number, z: number) => ground(x, z);
  const at = (k: number, i: number) => { const a = k * 2 * Math.PI / n, t = i / rows, r = FOOT - 0.12 + (SHOULDER - 0.2 - FOOT + 0.12) * t, x = Math.sin(a) * r, z = C + Math.cos(a) * r, g = land(Math.sin(a) * FOOT, C + Math.cos(a) * FOOT) + KERB; return v3(x, g + (4.35 - g) * Math.sin(t * Math.PI / 2) ** 1.15, z); };
  for (let k = 0; k < n; k++) {
    const a = (k + 0.5) * 2 * Math.PI / n, out = v3(Math.sin(a), 0, Math.cos(a)), foot = (j: number, r: number, up: number) => { const b = j * 2 * Math.PI / n, x = Math.sin(b) * r, z = C + Math.cos(b) * r; return v3(x, land(Math.sin(b) * FOOT, C + Math.cos(b) * FOOT) + up, z); };
    kit.material = 'rubbleDark'; kit.quad(foot(k, FOOT, -1), foot(k + 1, FOOT, -1), foot(k + 1, FOOT, KERB), foot(k, FOOT, KERB), out); kit.quad(foot(k, FOOT, KERB), foot(k + 1, FOOT, KERB), foot(k + 1, FOOT - 0.3, KERB + 0.02), foot(k, FOOT - 0.3, KERB + 0.02), UP);
    kit.material = 'earth'; for (let i = 0; i < rows; i++) kit.quad(at(k, i), at(k + 1, i), at(k + 1, i + 1), at(k, i + 1), out.clone().add(UP));
  }
}

/** The dome over the heap, course by course, and the eye the smoke left by. */
function dome(kit: MeshKit, detail: Detail) {
  const n = [24, 14, 8][detail], m = [6, 4, 2][detail], eye = 0.5, low = 4, high = 5.55, step = detail ? 0 : 0.045, line: Profile = [];
  for (let i = 0; i <= m; i++) { const t = i / m, r = eye + 0.3 + (SHOULDER - eye - 0.3) * Math.cos(t * Math.PI / 2) ** 0.8, y = low + (high - low) * Math.sin(t * Math.PI / 2); if (i && step) line.push([r + step, y]); line.push([r, y]); }
  line.push([eye + 0.3, high + 0.14], [eye, high + 0.14], [eye, high - 0.5]);
  kit.material = 'stoneOld'; turned(kit, 0, C, line, n, 0, 'open');
  kit.material = 'dark'; for (let k = 0; k < n; k++) { const p = (j: number) => v3(Math.cos(j * 2 * Math.PI / n) * eye, high - 0.5, C + Math.sin(j * 2 * Math.PI / n) * eye); kit.tri(v3(0, high - 0.5, C), p(k), p(k + 1), UP); }
}

/** The way in: two walls and a vault under the heap, its mouth of cut stone. */
function passage(kit: MeshKit, ground: Ground, detail: Detail) {
  const half = 1.45, front = -0.45, back = -5.9, n = [12, 8, 4][detail], door = { u: 0, half: 0.68, y0: 0, spring: 1.2, rise: 0.68 }, top = (z: number) => 2.45 + (front - z) * 0.3, foot = Math.min(ground(-half, front), ground(half, front), 0) - 0.8;
  const f = facade(kit, 0, front, 0, 1); kit.material = 'stoneOld'; f.wall(-half, half, foot, top(front), [door], n, { depth: 1.2, reveal: 'rubbleGrey', back: 'dark' });
  if (detail < 2) { kit.material = 'dressed'; f.surround(door, 0.3, 0.05, n); kit.material = 'stoneOld'; f.block(-half - 0.06, half + 0.06, top(front) - 0.02, top(front) + 0.16, -0.35, 0.07); }
  for (const s of [-1, 1]) { const x = s * half; kit.material = 'rubbleDark'; kit.quad(v3(x, foot, front), v3(x, foot, back), v3(x, top(back), back), v3(x, top(front), front), v3(s, 0, 0)); }
  kit.material = 'earth'; kit.quad(v3(-half, top(front), front), v3(half, top(front), front), v3(half, top(back), back), v3(-half, top(back), back), UP);
  // the beaten floor in the mouth and before it, laid on the land
  const m = [6, 3, 1][detail], z0 = front - 1.2, z1 = 1.9, g = (x: number, z: number) => Math.max(0.02, ground(x, z) + 0.06), wide = (z: number) => z <= front ? door.half : 1 + (z - front) * 0.25; kit.material = 'pathEarth';
  for (let i = 0; i < m; i++) { const a = z0 + (front - z0) * i / m, b = z0 + (front - z0) * (i + 1) / m, c = front + (z1 - front) * i / m, e = front + (z1 - front) * (i + 1) / m; for (const [p, q] of [[a, b], [c, e]]) { const u = p < front - 0.01 ? door.half : wide(p + 1e-6), w = q <= front + 0.01 ? door.half : wide(q); kit.quad(v3(-u, g(-u, p), p), v3(u, g(u, p), p), v3(w, g(w, q), q), v3(-w, g(-w, q), q), UP); } }
}

const kiln: Builder = (kit, _it, ground, detail) => { heap(kit, ground, detail); dome(kit, detail); passage(kit, ground, detail); };
export const FORNO_DA_CAL_KINDS = { limeKiln: kiln };
