import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';

// The covered stage on the Praça da Canção by the bridge of Santa Clara, 2026 (№8478, ticket 1428): a flat roof of steel on eight posts over a low slab, open all round.
// The map has its outline as a house, and it was drawn as a block of flats. Roof: 1456 points of the laser of 2024 in one plane, 0.03 m off it; the ground goes on under it, no wall.
// Posts and trusses: Street View 2xYTXf5qIgYquGXHRNRaUg from the Avenida João das Regras, the posts to about 0.5 m. GUESSED: the size of the slab and the members of the trusses.
// The land of the app lies at 20.1 m here, half a metre over the laser: the slab is set over it.
// s runs along the south-western side, t to the north-east, metres from the western corner. Dossier: today/avenida-joao-das-regras/README.md.
const SEED = 97507675, O: P = [-475.8, 542], U: P = [.6357, .7719], V: P = [.7809, -.6247];
export const isCancaoStage = (h: Pick<House, 'seed' | 'outline'>, year: number) => year === 2026 && h.seed === SEED && h.outline?.length === 4;
export const STAGE = { s0: -.1, s1: 24.4, t0: -.3, t1: 32.7, slab: 20.27, land: 19.4, under: 32.2 } as const;
const roofAt = (s: number, t: number) => 33.93 + .0397 * s - .0022 * t, place = (s: number, t: number): P => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
const POSTS: readonly P[] = [1.5, 20.5].flatMap(s => [2.5, 6.8, 24.6, 28.9].map((t): P => [s, t])), HALF = .22;
const square = (s: number, t: number, r: number): P[] => [place(s - r, t - r), place(s + r, t - r), place(s + r, t + r), place(s - r, t + r)];
export const stageSolids = () => ({ posts: POSTS.map(([s, t]) => square(s, t, HALF)), roof: [place(STAGE.s0, STAGE.t0), place(STAGE.s1, STAGE.t0), place(STAGE.s1, STAGE.t1), place(STAGE.s0, STAGE.t1)],
  slab: [place(3, 8), place(19.5, 8), place(19.5, 23.5), place(3, 23.5)] });

export function cancaoStage(kit: MeshKit, detail: number) {
  const UP = new Vector3(0, 1, 0), DOWN = new Vector3(0, -1, 0), { s0, s1, t0, t1, slab, land } = STAGE, at = (s: number, t: number, y: number) => { const [x, z] = place(s, t); return new Vector3(x, y, z); };
  const along = new Vector3(U[0], 0, U[1]), across = new Vector3(V[0], 0, V[1]);
  /** a bar from one place to another, its top given at both ends; `w` broad, `h` high */
  const bar = (a: P, b: P, ya: number, yb: number, w: number, h: number) => { const q = new Vector3((b[0] - a[0]) * U[0] + (b[1] - a[1]) * V[0], 0, (b[0] - a[0]) * U[1] + (b[1] - a[1]) * V[1]).normalize(), m = new Vector3(-q.z, 0, q.x).multiplyScalar(w / 2), A = at(...a, ya), B = at(...b, yb), low = (p: Vector3) => p.clone().setY(p.y - h);
    for (const k of [1, -1]) { const o = m.clone().multiplyScalar(k), p = A.clone().add(o), r = B.clone().add(o); kit.quad(low(p), low(r), r, p, o); }
    kit.quad(low(A.clone().add(m)), low(B.clone().add(m)), low(B.clone().sub(m)), low(A.clone().sub(m)), DOWN); kit.quad(A.clone().add(m), B.clone().add(m), B.clone().sub(m), A.clone().sub(m), UP); };
  const rim: P[] = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]], out = [across.clone().negate(), along, across, along.clone().negate()];
  // the roof, its deep edge and the sheet seen from below
  kit.material = 'sheetGrey'; kit.quad(...(rim.map(([s, t]) => at(s, t, roofAt(s, t))) as [Vector3, Vector3, Vector3, Vector3]), UP);
  kit.material = 'limeAsh'; kit.quad(...(rim.map(([s, t]) => at(s, t, roofAt(s, t) - .3)) as [Vector3, Vector3, Vector3, Vector3]), DOWN);
  kit.material = 'sheetGrey'; rim.forEach((p, i) => { const q = rim[(i + 1) % 4]; for (const k of [1, -1]) kit.quad(at(...p, roofAt(...p) - .85), at(...q, roofAt(...q) - .85), at(...q, roofAt(...q)), at(...p, roofAt(...p)), out[i].clone().multiplyScalar(k)); });
  // eight posts of steel, in pairs at both ends
  kit.material = 'slabGrey'; for (const [s, t] of POSTS) { const c = square(s, t, HALF), n = [across.clone().negate(), along, across, along.clone().negate()], top = roofAt(s, t) - .3; c.forEach((p, i) => { const q = c[(i + 1) % 4]; kit.quad(new Vector3(p[0], land - .6, p[1]), new Vector3(q[0], land - .6, q[1]), new Vector3(q[0], top, q[1]), new Vector3(p[0], top, p[1]), n[i]); }); }
  // the slab on the ground
  const { slab: pad } = stageSolids(), ring = (y: number) => pad.map(([x, z]) => new Vector3(x, y, z)); kit.material = 'concrete'; kit.loft(ring(land - .5), ring(slab), [true, true]);
  if (detail === 2) return;
  // trusses over the posts from side to side and two along; lighter ones between
  const truss = (a: P, b: P, deep: number, fields: number) => { const mix = (i: number): P => [a[0] + (b[0] - a[0]) * i / fields, a[1] + (b[1] - a[1]) * i / fields], top = (p: P) => roofAt(...p) - .32; bar(a, b, top(a), top(b), .16, .16); bar(a, b, top(a) - deep, top(b) - deep, .16, .16);
    for (let i = 0; i < fields; i++) { const p = mix(i), q = mix(i + 1); if (i) bar([p[0] - .04, p[1]], [p[0] + .04, p[1]], top(p), top(p), .08, deep); const up = i % 2; bar(p, q, top(p) - (up ? 0 : deep), top(q) - (up ? deep : 0), .07, .07); } };
  kit.material = 'slabGrey'; const n = detail ? 6 : 12; for (const t of [2.5, 6.8, 15.7, 24.6, 28.9]) truss([s0 + .3, t], [s1 - .3, t], 1.25, n); for (const s of [1.5, 20.5]) truss([s, t0 + .3], [s, t1 - .3], 1.25, n + 4);
  if (!detail) for (let s = 4.2; s < 20; s += 2.7) bar([s, t0 + .1], [s, t1 - .1], roofAt(s, t0) - .3, roofAt(s, t1) - .3, .1, .14);
}
