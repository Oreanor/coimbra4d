import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../../src/world3d/landmarks/parts.ts';

// A turned urn that burns. Read off Bonney's front view of Via Latina of 1940 (world-309), 294 px to a metre.
// [radius, height over the ring round its stem], in metres; each length begins on the ring where the last one ended.
const FOOT: [number, number][] = [[.21, -.62], [.21, -.5], [.15, -.44], [.12, -.32], [.115, -.18], [.13, -.07], [.17, -.045]];
const CUP: [number, number][] = [[.17, -.045], [.184, -.028], [.184, -.01], [.176, .03], [.15, .045], [.156, .09], [.172, .18], [.205, .28], [.25, .37], [.283, .425]];
const BELLY: [number, number][] = [[.283, .425], [.298, .425], [.322, .465], [.333, .515], [.325, .57], [.292, .63], [.235, .68], [.18, .715], [.165, .722]];
const LIP: [number, number][] = [[.165, .722], [.165, .745], [.172, .785], [.205, .825], [.246, .85], [.255, .872], [.246, .893], [.2, .9], [.001, .9]];
/** How high the ring round the stem stands over `y`, the ground of the urn. */
const RING = .62;

/** One turned length, smooth round and along; its ends are hard edges. */
function turnedSmooth(kit: MeshKit, x: number, z: number, y: number, k: number, profile: [number, number][], n: number) {
  const points: V3[] = [], faces: number[] = [];
  for (const [r, h] of profile) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; points.push(v3(x + Math.cos(a) * r * k, y + (h + RING) * k, z + Math.sin(a) * r * k)); }
  for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n;
    faces.push(a, c, b, b, c, d);
  }
  kit.smoothSurface(points, new Uint16Array(faces));
}

/** A tongue of fire: a leaf with a keel, wide below its middle, that sways to its point. */
function tongue(kit: MeshKit, x: number, z: number, y: number, a: number, r: number, h: number, w: number, sway: number) {
  const out = v3(Math.cos(a), 0, Math.sin(a)), side = v3(-Math.sin(a), 0, Math.cos(a)), points: V3[] = [], faces: number[] = [], rows = 6, n = 6;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, half = w * (Math.sin(Math.PI * (.2 + .8 * t)) ** .8 * (1 - .35 * t) + .02), bend = sway * Math.sin(t * 5.2) * t, lean = r + .05 * Math.sin(t * Math.PI) - r * .55 * t * t;
    for (let i = 0; i < n; i++) { const o = i / n * Math.PI * 2, u = Math.sin(o) * half + bend, d = lean + Math.cos(o) * half * .55; points.push(v3(x + out.x * d + side.x * u, y + h * t, z + out.z * d + side.z * u)); }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + (i + 1) % n; faces.push(p, q, p + n, q, q + n, p + n); }
  kit.smoothSurface(points, new Uint16Array(faces));
}

/** The urn with its flames, `y` the ground it stands on, `k` its scale; as it was carved it is 2.1 m high. */
export function flameUrn(kit: MeshKit, x: number, z: number, y: number, detail: Detail, k = 1) {
  if (detail === 2) return;
  const n = detail ? 8 : 36;
  if (detail) { turnedSmooth(kit, x, z, y, k, [[.2, -.62], [.12, -.3], [.18, 0], [.16, .1], [.333, .5], [.17, .74], [.25, .87], [.16, .95], [.08, 1.2], [.01, 1.5]], n); return; }
  for (const part of [FOOT, CUP, BELLY, LIP]) turnedSmooth(kit, x, z, y, k, part, n);
  const top = y + (RING + .885) * k;
  for (let i = 0; i < 11; i++) tongue(kit, x, z, top, i / 11 * Math.PI * 2 + .2, .165 * k, (.24 + .07 * Math.sin(i * 2.4)) * k, .042 * k, (i % 2 ? 1 : -1) * .02 * k);
  for (let i = 0; i < 6; i++) tongue(kit, x, z, top, i / 6 * Math.PI * 2, .085 * k, (.4 + .05 * Math.sin(i * 1.9)) * k, .045 * k, (i % 2 ? -1 : 1) * .026 * k);
  tongue(kit, x, z, top, .6, .015 * k, .62 * k, .055 * k, .045 * k);
}
