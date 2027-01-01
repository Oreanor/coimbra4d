import type { Builder } from '../build.ts';
import { crossOn, facade, finial, footOf, front, ledge, pilaster, v3, window, wing, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The chapel of the lay Franciscans at the south side of the convent's church (SIPA 4251): nave, chancel, the box of the high altar, each
// narrower than the last. x runs north along the front towards the church, z out of it; x = 0 is the joint of nave and chancel.
// Outline and roofs off the survey of 2024; openings off world-208, books-24 and portugal-400.
export const CHAPEL = { eaves: 11.05, ridge: 13.45, chancelRidge: 12.85, streetDoor: 1828 } as const;
const white: Skin = { wall: 'white', trim: 'stoneOld', roof: 'tile' }, C = CHAPEL, NAVE = 13.6, DEEP = 11.4, CH = { x: -6.4, z0: -9.9, z1: -1.1 } as const, up = v3(0, 1, 0);
const tall: Row = { y: 6.6, t: 9.2, w: 0.78, rise: 0.78, frame: 0.24, bars: [3, 5], deep: true };

/** A wall whose one or two openings stand where they are. */
function wall(k: MeshKit, [x, z, nz]: readonly [number, number, 1 | -1], u0: number, u1: number, foot: number, at: readonly number[], d: Detail) {
  const f = facade(k, x, z, 0, nz); let u = u0;
  for (const c of at) { k.material = 'white'; f.panel(u, c - 1.3, foot, C.eaves, 0); front(f, c - 1.3, c + 1.3, foot, C.eaves, [tall], white, d, { n: 1, cellar: false }); u = c + 1.3; }
  k.material = 'white'; f.panel(u, u1, foot, C.eaves, 0);
  k.material = 'stoneOld';
  if (d < 2) { ledge(f, u0, u1, C.eaves - 0.5, C.eaves, 0.3, d); f.block(u0, u1, foot, Math.max(foot + 0.2, 0.55), 0, 0.07); }
  return f;
}
/** Two slopes and, where `hip` is set, a third at the low end. */
function roof(k: MeshKit, x0: number, x1: number, z0: number, z1: number, ridge: number, hip: number) {
  const e = 0.35, c = (z0 + z1) / 2, y = C.eaves, a = x0 - (hip ? e : 0), top = x0 + hip;
  k.material = 'tile';
  for (const [z, s] of [[z1 + e, 1], [z0 - e, -1]] as const) k.quad(v3(a, y, z), v3(x1, y, z), v3(x1, ridge, c), v3(top, ridge, c), v3(0, 1, s));
  if (hip) k.tri(v3(a, y, z0 - e), v3(a, y, z1 + e), v3(top, ridge, c), v3(-1, 1, 0));
  k.material = 'stoneOld';
  for (const [z, s] of [[z1, 1], [z0, -1]] as const) k.quad(v3(a, y - 0.02, z), v3(x1, y - 0.02, z), v3(x1, y - 0.02, z + s * e), v3(a, y - 0.02, z + s * e), v3(0, -1, 0));
  if (hip) k.quad(v3(x0, y - 0.02, z0 - e), v3(x0, y - 0.02, z1 + e), v3(a, y - 0.02, z1 + e), v3(a, y - 0.02, z0 - e), v3(0, -1, 0));
}
/** An end wall up into the gable. */
function gable(k: MeshKit, x: number, n: 1 | -1, z0: number, z1: number, foot: number, ridge: number) {
  k.material = 'white'; k.fan([v3(x, foot, z0), v3(x, foot, z1), v3(x, C.eaves, z1), v3(x, ridge, (z0 + z1) / 2), v3(x, C.eaves, z0)], v3(n, 0, 0));
}

export const franciscoChapel: Builder = (k, _it, ground: Ground, d, year = 2026) => {
  const foot = footOf(ground, [-7.6, -DEEP, NAVE, 0]), doorU = 6.9;
  const f = wall(k, [0, 0, 1], 0, NAVE, foot, [3.9, 9.9], d);
  wall(k, [0, -DEEP, -1], -NAVE, 0, foot, [-9.9, -3.9], d);
  gable(k, NAVE, 1, -DEEP, 0, foot, C.ridge); gable(k, 0, -1, -DEEP, 0, foot, C.ridge);
  roof(k, 0, NAVE, -DEEP, 0, C.ridge, 0);
  wall(k, [0, CH.z1, 1], CH.x, 0, foot, [-3.3], d);
  wall(k, [0, CH.z0, -1], 0, -CH.x, foot, [3.3], d);
  k.material = 'white'; facade(k, CH.x, (CH.z0 + CH.z1) / 2, -1, 0).panel(-(CH.z1 - CH.z0) / 2, (CH.z1 - CH.z0) / 2, foot, C.eaves, 0);
  roof(k, CH.x, 0, CH.z0, CH.z1, C.chancelRidge, 3.4);
  wing(k, { box: [CH.x - 1.1, -8.9, CH.x + 0.02, -2.1], eaves: 7.7, rise: 1.5, roof: 'gable', along: 'x', skin: white, rows: [], hide: 'r', cellar: false }, ground, d);
  if (d < 2) {
    // The coping of the wall between nave and chancel, its cross, and the pinnacles on the corners.
    // from further off a pier is a plain block: its sides close the corner
    const corner = (f: ReturnType<typeof facade>, u: number, half: number) => d ? f.block(u - half, u + half, foot, C.eaves - 0.5, 0, 0.18) : pilaster(f, u, half, foot, C.eaves - 0.5, 0.18, d);
    const mid = -DEEP / 2;
    k.material = 'stoneOld';
    for (const s of [-1, 1]) k.beam(v3(0, C.eaves + 0.2, mid + s * (DEEP / 2 + 0.2)), v3(0, C.ridge + 0.25, mid), 0.5, 0.3, up, [true, true]);
    crossOn(facade(k, 0, mid, 0, 1), 0, C.ridge + 0.3, 1.2, 0, d);
    corner(f, 0.45, 0.45); corner(f, NAVE - 0.45, 0.45);
    const c = facade(k, 0, CH.z1, 0, 1); corner(c, CH.x + 0.42, 0.42);
    const s = facade(k, CH.x, (CH.z0 + CH.z1) / 2, -1, 0), h = (CH.z1 - CH.z0) / 2;
    k.material = 'stoneOld'; ledge(s, -h, h, C.eaves - 0.5, C.eaves, 0.3, d); for (const e of [-1, 1]) corner(s, e * (h - 0.42), 0.42);
    for (const [x, z] of [[0.45, -0.1], [0.45, 0.1 - DEEP], [CH.x + 0.4, CH.z1 - 0.3], [CH.x + 0.4, CH.z0 + 0.3]]) finial(k, x, z, C.eaves, 1.7, d);
  }
  if (year < C.streetDoor) return; // until then the way in was through the friars' church
  const door = { u: doorU, half: 0.85, y0: 0, spring: 2.6, rise: 0.45 };
  k.material = 'door';
  if (d === 2) { f.panel(doorU - 0.85, doorU + 0.85, 0, 2.9, 0.06); return; }
  f.fill(door, 0.05, d ? 4 : 8); k.material = 'stoneOld'; f.surround(door, 0.24, 0.16, d ? 4 : 8);
  for (const s of [-1, 1]) { const at = (u: number, y: number) => f.at(doorU + s * u, y, 0.2); k.beam(at(1.35, 3.45), at(0.45, 4.15), 0.35, 0.24, v3(0, 0, 1), [true, true]); }
  f.block(doorU - 1.4, doorU + 1.4, 3.25, 3.5, 0, 0.3); f.block(doorU - 0.38, doorU + 0.38, 3.5, 4.3, 0, 0.16);
  // Five half-round steps (SIPA).
  const low = ground(doorU, 3.2), n = 5, rise = Math.max(0.1, -low / n);
  k.material = 'stone';
  for (let i = 0; i < n; i++) {
    const r = 1.35 + 0.36 * i, y = -i * rise, m = d ? 6 : 14, p = (j: number, h: number) => { const a = Math.PI * j / m; return v3(doorU + Math.cos(a) * r, h, Math.sin(a) * r); };
    k.fan([...Array.from({ length: m + 1 }, (_, j) => p(j, y))], up);
    for (let j = 0; j < m; j++) { const a = Math.PI * (j + 0.5) / m, base = i === n - 1 ? low - 0.5 : y - rise; k.quad(p(j, base), p(j + 1, base), p(j + 1, y), p(j, y), v3(Math.cos(a), 0, Math.sin(a))); }
  }
};

export const FRANCISCO_CHAPEL_KINDS: Record<string, Builder> = { franciscoChapel };
