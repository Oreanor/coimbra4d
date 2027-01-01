import { PARTED, partedFrom } from './maioSquare.ts';
import { SITE } from './cruzClosePlan.ts';
import { projectFlows, ripple } from '../flow.ts';
import { frameOf, type Builder, type Detail, type MeshKit } from '../build.ts';
import type { Ground } from '../city.ts';
import { roll, type P2 } from './cruzCarving.ts';
import { ORIGIN, swept, turned, UP, v3, facade } from './cruzKit.ts';

// The ground before the door of Santa Cruz in its three states (sites/coimbra-timeline/dossiers/santa-cruz-brief.md, part 10): flags level with
// the door until the square was raised in 1858; then a pit cut into the raised square, with a railing, posts and steps down; since 1997 the
// paved hollow of F. Távora. The land under it is coarse: where it still lies higher than the stones were, the stones lie on it.

type Land = (x: number, z: number) => number;
/** Slabs over a grid of places, lying at `y`. */
function slabs(kit: MeshKit, at: (i: number, j: number) => P2, nx: number, nz: number, y: Land, matter: (i: number, j: number) => string) {
  const p = (i: number, j: number) => { const [x, z] = at(i, j); return v3(x, y(x, z), z); };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { kit.material = matter(i, j); kit.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), UP); }
}
/** how far the stones lie over the coarse land: over the surface of the square that is drawn on it */
const LIE = 0.17;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Since 1997: pale slabs with darker bands fanning out from the front, two low steps bowed forward, side walls, all falling away from the door. */
function hollow(kit: MeshKit, land: Land, detail: Detail) {
  const near = detail === 0, top: Land = (x, z) => { const want = z < 7.6 ? mix(-0.13, -0.22, z / 7.6) : z < 8.4 ? -0.36 : -0.48; return Math.max(want, land(x, z) + LIE); };
  const left = (z: number) => mix(-9.75, -11.3, Math.min(1, Math.max(0, (z + 1.1) / 9.6))), right = (z: number) => mix(9.75, 11.9, Math.min(1, Math.max(0, (z + 1.1) / 11.1)));
  const front = (x: number) => 7.6 + (Math.abs(x) < 4.5 ? 1.4 : Math.abs(x) < 5.6 ? 1.4 * (5.6 - Math.abs(x)) / 1.1 : 0), bands = near ? 12 : 6, nx = bands * 2, nz = near ? 6 : 2, us = Array.from({ length: nx + 1 }, (_, i) => i === nx ? 1 : (Math.floor(i / 2) + (i % 2 ? 0.84 : 0)) / bands);
  const x = (i: number, z: number) => mix(left(z), right(z), us[i]);
  slabs(kit, (i, j) => { const f = front(x(i, 7)), z = mix(-0.6, f, j / nz); return [x(i, z), z]; }, nx, nz, top, (i) => i % 2 ? 'concrete' : 'setts');
  // the two steps across it, and the floor beyond, out to the square
  for (let i = 0; i < nx; i++) for (const [a, b, h] of [[0, 0.55, 0.14], [0.55, 1.1, 0.28]]) {
    const [f0, f1] = [front(x(i, 7)), front(x(i + 1, 7))], X = (k: number, z: number) => x(i + k, z), y = (q: number, z: number, d: number) => Math.max(-0.22 - d, land(q, z) + LIE - (d - 0.14) * 0.2);
    kit.material = i % 2 ? 'concrete' : 'setts';
    const p = (k: number, d: number, deep: number, less = 0) => { const z = (k ? f1 : f0) + d, q = X(k, z); return v3(q, y(q, z, deep) - less, z); };
    kit.quad(p(0, a, h - 0.14, 0.14), p(1, a, h - 0.14, 0.14), p(1, a, h - 0.14), p(0, a, h - 0.14), v3(0, 0, 1));
    kit.quad(p(0, a, h), p(1, a, h), p(1, b, h), p(0, b, h), UP);
  }
  slabs(kit, (i, j) => { const z = mix(front(x(i, 7)) + 1.1, 12, j / 2); return [x(i, z), z]; }, nx, 2, top, (i) => i % 2 ? 'concrete' : 'setts');
  // a border along the portal, and the side walls, level with the pavements above
  kit.material = 'marble'; for (const [a, b] of [[-9.2, -6.7], [6.7, 9.2]]) kit.quad(v3(a, top(a, 0.3) + 0.02, 0), v3(b, top(b, 0.3) + 0.02, 0), v3(b, top(b, 0.3) + 0.02, 0.5), v3(a, top(a, 0.3) + 0.02, 0.5), UP);
  for (const [a, b, y] of [[[-9.8, -1.1], [-11.3, 8.5], 1.3], [[9.8, -1.1], [11.9, 10], 1.6]] as const) {
    const s = Math.sign(a[0]), plan: P2[] = [[a[0], a[1]], [b[0], b[1]], [b[0] + s * 0.35, b[1]], [a[0] + s * 0.35, a[1]]]; kit.material = 'marble'; swept(kit, plan, [[0, -1.2], [0, y - 0.1], [0.03, y - 0.1], [0.03, y]]);
  }
}
/** The round pool on the axis of the door, 22 m out (by one plan; good to a metre). */
function pool(kit: MeshKit, land: Land, detail: Detail) {
  const n = [32, 16, 8][detail], y = Math.max(...[0, 1, 2, 3].map((k) => land(Math.cos(k * 1.57) * 4, 22 + Math.sin(k * 1.57) * 4))) + 0.06;
  kit.material = 'setts'; turned(kit, 0, 22, [[4.2, y - 1], [4.2, y + 0.12], [3.1, y + 0.13], [3.1, y + 0.4], [3.14, y + 0.42], [3.14, y + 0.5], [2.7, y + 0.5], [2.7, y + 0.2]].slice(0, detail === 2 ? 5 : 8) as P2[], n);
  kit.material = 'water'; kit.fan(Array.from({ length: n }, (_, k) => v3(Math.cos(k / n * Math.PI * 2) * 2.71, y + 0.36, 22 + Math.sin(k / n * Math.PI * 2) * 2.71)), UP);
  if (!detail) ripple(kit, v3(0, y + 0.36, 22), 2.45);
}

/** 1858 to 1993: an oval pit before the door in the raised square, a railing on its kerb, posts with vases, steps down in the middle and by both towers. */
function pit(kit: MeshKit, land: Land, detail: Detail, year: number) {
  const near = detail === 0, floor: Land = (x, z) => Math.max(-0.14, land(x, z) + LIE), EDGE: P2[] = [[9.7, -0.1], [9.1, 2.2], [8.1, 4.1], [6.5, 5.5], [4.4, 6.0], [1.9, 6.17], [-0.2, 6.2], [-2.3, 6.17], [-4.4, 6.0], [-6.5, 5.5], [-8.1, 4.1], [-9.1, 2.2], [-9.7, -0.1]];
  /** the raised square at the edge: 1.1 over the sill, or where its land is now */
  const rim: Land = (x, z) => Math.min(1.75, Math.max(0.95, land(x, z) + LIE, land(x * 1.12, z * 1.12 + 0.3) + LIE)), far = EDGE.map(([x, z]): P2 => [x * 1.24, z < 0 ? z : z * 1.2 + 0.7]);
  // its floor, flags; the pavement round it
  slabs(kit, (i, j) => { const [x, z] = EDGE[i], t = j / 4; return [x * mix(0.62, 1, t), mix(-0.6, z, t)]; }, EDGE.length - 1, 4, floor, () => 'paving');
  for (let i = 0; i < EDGE.length - 1; i++) {
    const [a, b, c, d] = [EDGE[i], EDGE[i + 1], far[i + 1], far[i]], y = (p: P2) => rim(...p), mid = v3(-(a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2);
    kit.material = 'paving'; kit.quad(v3(a[0], y(a), a[1]), v3(b[0], y(b), b[1]), v3(c[0], Math.max(land(...c) + LIE, y(b) - 0.12), c[1]), v3(d[0], Math.max(land(...d) + LIE, y(a) - 0.12), d[1]), UP);
    kit.material = 'stoneOld'; kit.quad(v3(d[0], land(...d) - 0.3, d[1]), v3(c[0], land(...c) - 0.3, c[1]), v3(c[0], Math.max(land(...c) + LIE, y(b) - 0.12), c[1]), v3(d[0], Math.max(land(...d) + LIE, y(a) - 0.12), d[1]), mid.clone().negate());
    const gate = i === 0 || i === 11 || i === 5 || i === 6;
    if (i !== 5 && i !== 6) kit.quad(v3(a[0], -0.4, a[1]), v3(b[0], -0.4, b[1]), v3(b[0], y(b), b[1]), v3(a[0], y(a), a[1]), mid);
    if (!gate) rail(kit, a, b, y(a), y(b), detail);
  }
  // its two ends, at the front's wall
  for (const i of [0, EDGE.length - 1]) { const a = EDGE[i], d = far[i], y = rim(...a); kit.material = 'stoneOld'; kit.quad(v3(a[0], -0.4, a[1]), v3(d[0], -0.4, d[1]), v3(d[0], Math.max(land(...d) + LIE, y - 0.12), d[1]), v3(a[0], y, a[1]), v3(0, 0, -1)); }
  // the flight in the middle: seven steps as flat half rings going down towards the door
  // Concentric half ellipses pinched every tread to zero at both ends.
  // Keep the full width between the posts and bow the nosings instead.
  const steps = near ? 7 : 3, k = near ? 8 : detail === 1 ? 4 : 2;
  const edge = (j: number, t: number): P2 => {
    const u = 2 * j / k - 1;
    return [-0.2 + u * (2.1 + t * 0.22), 6.2 - 0.03 * u * u - t * (2.45 - 0.34 * u * u)];
  };
  const top = Math.max(...[-2.3, -0.2, 1.9].map(x => rim(x, 6.2)));
  const bottom = Math.max(...Array.from({ length: k + 1 }, (_, j) => floor(...edge(j, 1))));
  const height = (i: number) => mix(top, bottom, i / (steps + 1));
  kit.material = 'stoneOld';
  for (let i = 0; i < steps; i++) {
    const point = (j: number, row: number, h: number) => { const [x, z] = edge(j, row / steps); return v3(x, h, z); };
    const h = height(i + 1);
    for (let j = 0; j < k; j++) {
      const a = point(j, i, h), b = point(j + 1, i, h);
      kit.quad(a, b, point(j + 1, i + 1, h), point(j, i + 1, h), UP);
      kit.quad(a, b, point(j + 1, i, height(i)), point(j, i, height(i)), v3(0, 0, -1));
      if (i === steps - 1) kit.quad(point(j, steps, h), point(j + 1, steps, h), point(j + 1, steps, -0.35), point(j, steps, -0.35), v3(0, 0, -1));
    }
    for (const j of [0, k]) kit.quad(point(j, i, h), point(j, i + 1, h), point(j, i + 1, -0.35), point(j, i, -0.35), v3(j ? 1 : -1, 0, 0));
  }
  // by the towers: seven steps in from the side
  for (const s of [-1, 1]) for (let i = 0; i < steps; i++) { const run = 2.45 / steps, q = rim(s * 9.4, 1), y = Math.max(q - (q + 0.14) * (i + 1) / (steps + 1), land(s * (9.3 - (i + 0.5) * run), 1) + 0.12 - i * 0.004), x = (d: number, z: number) => s * ((z > 1 ? 9.12 : 9.68) - d * (z > 1 ? 0.8 : 1)), [a, b] = [i * run, (i + 1) * run]; kit.quad(v3(x(a, -0.1), y, 0.02), v3(x(a, 2.2), y, 2.2), v3(x(b, 2.2), y, 2.2 - b * 0.1), v3(x(b, -0.1), y, 0.02), UP); kit.quad(v3(x(b, -0.1), y - 0.35, 0.02), v3(x(b, 2.2), y - 0.35, 2.2 - b * 0.1), v3(x(b, 2.2), y, 2.2 - b * 0.1), v3(x(b, -0.1), y, 0.02), v3(-s, 0, 0)); kit.quad(v3(x(a, 2.2), y - 0.35, 2.2), v3(x(b, 2.2), y - 0.35, 2.2 - b * 0.1), v3(x(b, 2.2), y, 2.2 - b * 0.1), v3(x(a, 2.2), y, 2.2), v3(0, 0, 1)); }
  // posts of stone with their vases, and the gates with fans of scrollwork standing open
  for (const [x, z] of [[-2.3, 6.17], [1.9, 6.17], [9.1, 2.2], [-9.1, 2.2], [9.6, -0.35], [-9.6, -0.35]]) {
    const y = rim(x, z) - 0.05; kit.material = 'stoneOld';
    if (detail === 2) { kit.box(x, z, y - 0.5, y + 1.9, 0.25, 0.25); continue; }
    swept(kit, [[x - 0.24, z - 0.24], [x + 0.24, z - 0.24], [x + 0.24, z + 0.24], [x - 0.24, z + 0.24]], near ? [[0.05, y - 1.2], [0.05, y + 0.22], [0, y + 0.28], [0, y + 1.2], [0.05, y + 1.26], [0.07, y + 1.36], [-0.06, y + 1.42]] : [[0.02, y - 1.2], [0.02, y + 1.25], [0.07, y + 1.38]]);
    turned(kit, x, z, near ? [[0.1, y + 1.4], [0.07, y + 1.5], [0.2, y + 1.68], [0.23, y + 1.8], [0.15, y + 1.9], [0.05, y + 1.98], [0.08, y + 2.06], [0, y + 2.14]] : [[0.1, y + 1.4], [0.22, y + 1.75], [0, y + 2.1]], near ? 8 : 5);
  }
  if (near) for (const [x, z, dx, dz] of [[-2.3, 6.17, -0.35, -1.5], [1.9, 6.17, 0.35, -1.5], [9.1, 2.2, -1.5, -0.3], [-9.1, 2.2, 1.5, -0.3]]) {
    const y = rim(x, z), l = Math.hypot(dx, dz), f = facade(kit, x + dx * 0.55, z + dz * 0.55, -dz / l, dx / l), w = l * 0.42; kit.material = 'iron';
    for (const h of [0.08, 0.6, 1.1]) kit.beam(f.at(-w, y + h, 0), f.at(w, y + h, 0), 0.035, 0.035, UP);
    for (let i = 0; i <= 8; i++) {
      const u = -w + i * w / 4;
      kit.beam(f.at(u, y + 0.08, 0), f.at(u, y + (i === 0 || i === 8 ? 1.12 : 0.6), 0), 0.02, 0.02, f.out);
    }
    // Terminate each spoke on the head rail, including the two outer ones.
    for (let i = -2; i <= 2; i++) kit.beam(f.at(0, y + 0.6, 0), f.at(i * w * 0.45, y + 1.1, 0), 0.025, 0.02, f.out);
    roll(f, [[-w, y + 1.12], [-w * 0.4, y + 1.3], [0, y + 1.48], [w * 0.4, y + 1.3], [w, y + 1.12]], 0.05, -0.02, 0.03);
  }
  // Keep the globe lamp on the church side of the double tram tracks.
  if (year > 1900 && !(year >= PARTED[0] && year <= PARTED[1]) && detail < 2) { const y = land(4, 9.5) - 0.19; kit.material = 'iron'; turned(kit, 4, 9.5, [[0.2, y], [0.2, y + 0.4], [0.09, y + 0.6], [0.06, y + 3.4], [0.12, y + 3.5]], near ? 8 : 5); kit.material = 'white'; turned(kit, 4, 9.5, [[0.08, y + 3.5], [0.21, y + 3.62], [0.23, y + 3.76], [0.16, y + 3.92], [0, y + 3.98]], near ? 10 : 6); }
}
/** Plain round bars on a kerb, one rail low and one on top. */
function rail(kit: MeshKit, a: P2, b: P2, ya: number, yb: number, detail: Detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = detail === 0 ? Math.round(l / 0.14) : Math.round(l / 0.6), p = (t: number, h: number) => v3(mix(a[0], b[0], t), mix(ya, yb, t) + h, mix(a[1], b[1], t)), nz = v3((b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l);
  kit.material = 'stoneOld'; kit.beam(p(0, 0.08), p(1, 0.08), 0.3, 0.3, UP); if (detail === 2) return;
  kit.material = 'iron'; for (const h of [0.42, 1.36]) kit.beam(p(0, h), p(1, h), 0.05, 0.045, UP);
  for (let i = 0; i <= n; i++) { const q = p(i / n, 0.2), r = p(i / n, 1.36); for (const s of [-1, 1]) kit.quad(q.clone().addScaledVector(nz, 0.011 * s).setY(q.y), q.clone().add(v3(nz.z * 0.013, 0, -nz.x * 0.013)), r.clone().add(v3(nz.z * 0.013, 0, -nz.x * 0.013)), r.clone().addScaledVector(nz, 0.011 * s), nz.clone().multiplyScalar(s).add(v3(nz.z, 0, -nz.x))); for (const s of [-1, 1]) kit.quad(q.clone().addScaledVector(nz, 0.011 * s), q.clone().add(v3(-nz.z * 0.013, 0, nz.x * 0.013)), r.clone().add(v3(-nz.z * 0.013, 0, nz.x * 0.013)), r.clone().addScaledVector(nz, 0.011 * s), nz.clone().multiplyScalar(s).add(v3(-nz.z, 0, nz.x))); }
}
/**
 * About 1780-1858: iron bars between posts of stone with urns, from the gallery of the monastery past both churches and back to the wall of São João, the flags going on before the gallery
 * (Magne 1796, coimbra-1; alta-364). The line is that of the flags; about twelve posts are on the drawing, 2.8 m apart. Heights by the doors, good to 0.2 m; the open end by the
 * gallery is a guess: the drawing is cut there, and has no gate before the church.
 */
const NORTH_END = -21;
function fence(kit: MeshKit, land: Land, detail: Detail) {
  // (under the gallery the coarse square comes up to 0.12 m higher than the flags would lie: there the flags lie over it)
  const lie: Land = (x, z) => Math.max(-0.14, land(x, z) + LIE + 0.15 * Math.min(1, Math.max(0, (-9.8 - x) / 1.2))), n = [14, 5, 2][detail], m = [10, 4, 1][detail], at = (i: number, j: number): P2 => [mix(NORTH_END, -9.8, i / n), mix(-4.3, 5.2, j / m)];
  slabs(kit, at, n, m, lie, () => 'paving');
  const side = (a: P2, b: P2, out: ReturnType<typeof v3>) => kit.quad(v3(a[0], land(...a) - 0.45, a[1]), v3(b[0], land(...b) - 0.45, b[1]), v3(b[0], lie(...b), b[1]), v3(a[0], lie(...a), a[1]), out);
  kit.material = 'stoneOld'; for (let i = 0; i < n; i++) side(at(i, m), at(i + 1, m), v3(0, 0, 1)); side(at(0, 0), at(0, m), v3(-1, 0, 0));
  const run: P2[] = [[NORTH_END + 0.2, 5.02], [20.22, 5.02], [20.22, -2.7]], posts: P2[] = [];
  for (let k = 0; k < 2; k++) { const [a, b] = [run[k], run[k + 1]], count = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.8); for (let i = k ? 1 : 0; i <= count; i++) posts.push([mix(a[0], b[0], i / count), mix(a[1], b[1], i / count)]); }
  for (const [i, [x, z]] of posts.entries()) {
    const y = lie(x, z); kit.material = 'stoneOld';
    if (detail === 2) { if (i % 3 === 0) kit.box(x, z, y - 0.1, y + 1.3, 0.14, 0.14); } else {
      kit.box(x, z, y - 0.1, y + 0.2, 0.17, 0.17);
      turned(kit, x, z, detail ? [[0.12, y + 0.2], [0.17, y + 0.5], [0.08, y + 0.98], [0.15, y + 1.2], [0, y + 1.5]] : [[0.13, y + 0.2], [0.09, y + 0.27], [0.18, y + 0.45], [0.16, y + 0.6], [0.08, y + 0.82], [0.08, y + 0.95], [0.14, y + 1], [0.14, y + 1.06], [0.06, y + 1.1], [0.15, y + 1.24], [0.13, y + 1.34], [0.05, y + 1.42], [0, y + 1.54]], detail ? 5 : 8);
    }
    const q = posts[i + 1]; if (!q) continue;
    const l = Math.hypot(q[0] - x, q[1] - z), to = lie(...q), p = (t: number, h: number) => v3(mix(x, q[0], t), mix(y, to, t) + h, mix(z, q[1], t)), nz = v3((q[1] - z) / l, 0, -(q[0] - x) / l);
    kit.material = 'iron'; for (const h of detail === 2 ? [1] : [0.14, 1]) kit.beam(p(0, h), p(1, h), 0.045, 0.045, UP);
    const bars = [Math.round(l / 0.2), Math.round(l / 0.6), 0][detail]; for (let j = 1; j < bars; j++) kit.beam(p(j / bars, 0.14), p(j / bars, 1), 0.024, 0.024, nz);
  }
}
/** Until 1858: flags before the church and São João, level with both doors. */
function flags(kit: MeshKit, land: Land, detail: Detail, year: number) {
  if (year >= 1770) fence(kit, land, detail);
  const n = [20, 10, 4][detail], y: Land = (x, z) => Math.max(-0.14, land(x, z) + LIE), at = (i: number, t: number): P2 => [mix(-9.8, 20.4, i / n), mix(i / n > 0.63 ? -2.9 : -0.6, 5.2, t)];
  slabs(kit, (i, j) => at(i, j / (detail ? 2 : 5)), n, detail ? 2 : 5, y, () => 'paving');
  const edge = (a: P2, b: P2, out: ReturnType<typeof v3>) => kit.quad(v3(a[0], land(...a) - 0.45, a[1]), v3(b[0], land(...b) - 0.45, b[1]), v3(b[0], y(...b), b[1]), v3(a[0], y(...a), a[1]), out);
  kit.material = 'stoneOld'; for (let i = 0; i < n; i++) { edge(at(i, 1), at(i + 1, 1), v3(0, 0, 1)); edge(at(i, 0), at(i + 1, 0), v3(0, 0, -1)); } edge(at(0, 0), at(0, 1), v3(-1, 0, 0)); edge(at(n, 0), at(n, 1), v3(1, 0, 0));
}

/** (the land is taken at its highest within a step, so that none of it comes up through a slab) */
export function cruzForecourt(kit: MeshKit, own: Land, detail: Detail, year: number) { const land: Land = (x, z) => Math.max(own(x, z), own(x + 0.8, z), own(x - 0.8, z), own(x, z + 0.8), own(x, z - 0.8)); if (year < 1858) flags(kit, land, detail, year); else if (year < 1993) pit(kit, land, detail, year); else hollow(kit, land, detail); }
/** The kit and the land in the church's own frame, for an entry that stands anywhere about it: what is drawn stays where it was measured, wherever the entry's middle is. */
export function churchFrame(own: MeshKit, it: Parameters<Builder>[1], ground: Ground) {
  const floor = it.floor ?? SITE.sill, move = frameOf(it.at, it.turn, floor).invert().multiply(frameOf(SITE.at, SITE.turn, floor)), draw = own.tri.bind(own), o = v3(ORIGIN.x, SITE.sill - floor, ORIGIN.z);
  const kit = Object.create(own) as MeshKit; Object.defineProperty(kit, 'material', { get: () => own.material, set: (m: string) => { own.material = m; } });
  const put = (p: ReturnType<typeof v3>) => p.clone().add(o).applyMatrix4(move);
  projectFlows(kit, own, put);
  kit.tri = (p, q, r, out) => draw(put(p), put(q), put(r), out?.clone().transformDirection(move));
  const land: Land = (x, z) => { const p = v3(x + ORIGIN.x, 0, z + ORIGIN.z).applyMatrix4(move); return ground(p.x, p.z) + floor - SITE.sill; };
  return { kit, land };
}
/** The ground before the church; look.part 'pool': the round pool alone. */
export const santaCruzForecourt: Builder = (own, it, ground, detail, year) => { const { kit, land } = churchFrame(own, it, partedFrom(it, ground, year)); if (it.look?.part === 'pool') pool(kit, land, detail); else cruzForecourt(kit, land, detail, year); };
