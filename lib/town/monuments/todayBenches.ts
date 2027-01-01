import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { v3, type MeshKit } from './modernParts.ts';

// Benches of today seen close on street panoramas: green slats on cast iron at the head of Rua Ferreira Borges (April 2014, places off the map of 2026), and old slabs of
// limestone on two carved feet round Praça da República (2025 and June 2026, places by bearing and the height of the camera, to about 1.5 m).
// Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1306. What other benches the map knows wait for a picture of them.

/** Each bench: its middle in the town and where its front looks, degrees from the north. */
type Seat = readonly [x: number, z: number, front: number];
export const SLATS: readonly Seat[] = [[-291.8, 46.1, 115], [-292.2, 48.4, 115]];
export const SLABS: readonly Seat[] = [[543.3, -32.8, 98], [498.1, -15.9, 190], [499.8, -78.5, 10]];
/** Red planks on dark legs along the walk of Parque Manuel Braga, seen from over the river (flight of 2026, YeG-fXj0oyE-0177, its camera worked out) and from the avenue (panorama of June 2026). The first two are
 * on both, the bearings of the panorama meet the frame within a metre; the third and the fourth are half behind trees. Places to about 1 m, a length of 1.8-2.1 m. The first and the last look to the river, that the others do so too is a guess. */
export const PLANKS: readonly Seat[] = [[-235.7, 382.2, 240.7], [-221.3, 389.2, 240.7], [-229.1, 374, 240.7], [-217.3, 404.1, 240.7], [-212.7, 425.5, 240.7]];
const UP = v3(0, 1, 0), LONG = 0.95;

/** What is drawn in the bench's own measure: along it, up, and out to the front. */
type At = (u: number, y: number, d: number) => ReturnType<typeof v3>;

/** A bar between two points of the outline, as long as from u0 to u1 and so thick. */
function bar(kit: MeshKit, at: At, u0: number, u1: number, [d0, y0]: P, [d1, y1]: P, thick: number) {
  const l = Math.hypot(d1 - d0, y1 - y0), ny = (d1 - d0) / l * thick / 2, nd = -(y1 - y0) / l * thick / 2, ring: P[] = [[d0 + nd, y0 + ny], [d1 + nd, y1 + ny], [d1 - nd, y1 - ny], [d0 - nd, y0 - ny]], o = at(0, 0, 0), out = (d: number, y: number) => at(0, y, d).sub(o);
  for (let i = 0; i < 4; i++) { const [a, b] = [ring[i], ring[(i + 1) % 4]], m: P = [(a[0] + b[0] - d0 - d1) / 2, (a[1] + b[1] - y0 - y1) / 2]; kit.quad(at(u0, a[1], a[0]), at(u1, a[1], a[0]), at(u1, b[1], b[0]), at(u0, b[1], b[0]), out(m[0], m[1])); }
  for (const u of [u0, u1]) kit.quad(...(ring.map(([d, y]) => at(u, y, d)) as [ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>]), at(u === u1 ? 1 : -1, 0, 0).sub(o));
}

/** The outline of the seat and the back, from the front edge up to the rolled top. */
const LINE: readonly P[] = [[0.27, 0.4], [0.25, 0.43], [0.16, 0.435], [0.065, 0.42], [-0.03, 0.405], [-0.12, 0.4], [-0.19, 0.47], [-0.225, 0.56], [-0.26, 0.65], [-0.295, 0.74], [-0.34, 0.82], [-0.39, 0.83]];
function slats(kit: MeshKit, at: At, detail: Detail) {
  kit.material = 'ironGreen';
  if (detail) { bar(kit, at, -LONG, LONG, [0.26, 0.42], [-0.13, 0.4], 0.03); bar(kit, at, -LONG, LONG, [-0.17, 0.44], [-0.35, 0.83], 0.03); }
  else for (let i = 1; i < LINE.length; i++) { const [a, b] = [LINE[i - 1], LINE[i]], k = 0.09, f = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; bar(kit, at, -LONG, LONG, f(k), f(1 - k), 0.024); }
  // two frames: a splayed leg before and behind, joined by a bow under the seat, and a rib behind the back
  kit.material = 'iron';
  for (const u of [-0.72, 0.72]) for (const [a, b] of (detail ? [[[0.2, 0.4], [0.24, -0.05]], [[-0.12, 0.38], [-0.3, -0.05]]] : [[[0.2, 0.41], [0.13, 0.22]], [[0.13, 0.22], [0.2, 0.06]], [[0.2, 0.06], [0.29, 0]], [[-0.1, 0.38], [-0.13, 0.22]], [[-0.13, 0.22], [-0.24, 0.06]], [[-0.24, 0.06], [-0.34, 0]], [[0.13, 0.22], [0, 0.29]], [[0, 0.29], [-0.13, 0.22]], [[0.24, 0.4], [-0.12, 0.375]], [[-0.13, 0.375], [-0.215, 0.5]], [[-0.215, 0.5], [-0.355, 0.8]]]) as [P, P][]) bar(kit, at, u - 0.02, u + 0.02, a, b, 0.035);
}

/** Three planks to sit on and two behind, all painted red. */
function planks(kit: MeshKit, at: At, detail: Detail) {
  kit.material = 'limeScarlet';
  const rows: readonly (readonly [P, P])[] = detail ? [[[0.25, 0.42], [-0.17, 0.4]], [[-0.21, 0.47], [-0.31, 0.8]]] : [[[0.25, 0.42], [0.13, 0.415]], [[0.1, 0.412], [-0.02, 0.405]], [[-0.05, 0.403], [-0.17, 0.4]], [[-0.21, 0.48], [-0.255, 0.62]], [[-0.265, 0.66], [-0.31, 0.8]]];
  for (const [a, b] of rows) bar(kit, at, -LONG, LONG, a, b, 0.035);
  kit.material = 'iron';
  for (const u of [-0.7, 0.7]) for (const [a, b] of [[[0.2, 0.4], [0.24, -0.05]], [[-0.15, 0.38], [-0.24, -0.05]], [[-0.15, 0.38], [-0.33, 0.78]]] as [P, P][]) bar(kit, at, u - 0.02, u + 0.02, a, b, 0.04);
}

/** A slab with a rounded edge on two feet that swell out towards it. */
function slab(kit: MeshKit, at: At, detail: Detail) {
  const o = at(0, 0, 0), dir = (u: number, y: number, d: number) => at(u, y, d).sub(o), L = 1.02, D = 0.27;
  const box = (u0: number, u1: number, y0: number, y1: number, low: number, high: number, grow = 0) => {
    const a = (u: number, y: number, k: number): ReturnType<typeof v3> => at(u + (y === y1 ? Math.sign(u - (u0 + u1) / 2) * grow : 0), y, k * (y === y1 ? high : low));
    for (const k of [-1, 1]) kit.quad(a(u0, y0, k), a(u1, y0, k), a(u1, y1, k), a(u0, y1, k), dir(0, 0, k));
    for (const u of [u0, u1]) kit.quad(a(u, y0, -1), a(u, y0, 1), a(u, y1, 1), a(u, y1, -1), dir(u === u1 ? 1 : -1, 0, 0));
  };
  const lid = (u: number, y: number, d: number, out = UP) => kit.quad(at(-u, y, -d), at(u, y, -d), at(u, y, d), at(-u, y, d), out);
  kit.material = 'stoneOld';
  box(-L, L, 0.3, 0.44, D, D); box(-L, L, 0.44, 0.46, D, D - 0.02, -0.02); lid(L - 0.02, 0.46, D - 0.02); lid(L, 0.3, D, v3(0, -1, 0));
  for (const s of [-1, 1]) { const m = s * 0.6; if (detail) { box(m - 0.25, m + 0.25, -0.1, 0.3, 0.19, 0.22); continue; } box(m - 0.24, m + 0.24, -0.1, 0.06, 0.21, 0.2); box(m - 0.22, m + 0.22, 0.06, 0.2, 0.16, 0.18); box(m - 0.22, m + 0.22, 0.2, 0.3, 0.18, 0.24, 0.05); }
}

const set = (seats: readonly Seat[], draw: (kit: MeshKit, at: At, detail: Detail) => void): Builder => (kit, it, ground, detail) => {
  const a = (it.turn ?? 0) * Math.PI / 180, [ox, oz] = [Math.sin(a), -Math.cos(a)];
  for (const [x, z, front] of seats) {
    // (from the town into the monument's own measure: frameOf in build.ts the other way round)
    const dx = x - it.at[0], dz = z - it.at[1], X = dx * oz - dz * ox, Z = dx * ox + dz * oz, t = (front - (it.turn ?? 0)) * Math.PI / 180, [fx, fz] = [Math.sin(-t), Math.cos(t)], [lx, lz] = [fz, -fx], y = ground(X, Z) + 0.05;
    draw(kit, (u, h, d) => v3(X + lx * u + fx * d, y + h, Z + lz * u + fz * d), detail);
  }
};

export const TODAY_BENCH_KINDS: Record<string, Builder> = { slatBenches: set(SLATS, slats), slabBenches: set(SLABS, slab), plankBenches: set(PLANKS, planks) };
