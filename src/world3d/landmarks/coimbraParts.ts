import { steepRoof } from './gothic.ts';
import { v3, type MeshKit } from './meshKit.ts';
import { boxFaces, facade, swept, turned, type Detail, type Facade, type Plan } from './parts.ts';
import type { Range } from './santaCruzPlan.ts';
import { dress, ledge, type Row } from './wingParts.ts';

// What the landmarks of Coimbra share: plastered ranges under tiled roofs, plain stone crosses, statues on brackets,
// paving that follows the ground.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
export type Coat = { wall: string; trim: string; roof: string };
const PLAIN: Coat = { wall: 'plaster', trim: 'trim', roof: 'tile' };

/** A stone cross on its foot, `h` tall, its arms along x (turned `a`). */
export function latin(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail, a = 0) {
  const c = Math.cos(a), s = Math.sin(a), w = h * 0.09, n = v3(-s, 0, c);
  kit.beam(v3(x, y, z), v3(x, y + h, z), w, w, n, [false, true]);
  kit.beam(v3(x - c * h * 0.27, y + h * 0.66, z - s * h * 0.27), v3(x + c * h * 0.27, y + h * 0.66, z + s * h * 0.27), w, w, n, [true, true]);
  if (detail === 0 && h > 1.5) for (const [u, t] of [[-0.27, 0.66], [0.27, 0.66], [0, 1]]) turned(kit, x + c * h * u, z + s * h * u, [[0, y + h * t - w], [w * 0.95, y + h * t], [0, y + h * t + w]], 4);
}

/** A saint in a long robe, `h` tall: skirts, broad shoulders, a bowed head. */
export function robed(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail) {
  if (detail === 0) turned(kit, x, z, [[h * 0.17, y], [h * 0.125, y + h * 0.42], [h * 0.165, y + h * 0.66], [h * 0.14, y + h * 0.79], [h * 0.075, y + h * 0.82], [h * 0.092, y + h * 0.9], [0, y + h]], 7);
  else if (detail === 1) turned(kit, x, z, [[h * 0.16, y], [h * 0.15, y + h * 0.76], [0, y + h]], 4);
}

/** A saint on a bracket under a little spired canopy, standing `d` out of a wall at (u, y). */
export function tabernacle(f: Facade, u: number, y: number, h: number, d: number, detail: Detail, tip = h * 0.62) {
  if (detail === 2) return;
  const { kit } = f, p = f.at(u, 0, d), w = h * 0.2, body = kit.material;
  kit.material = 'trim';
  if (detail === 0) turned(kit, p.x, p.z, [[w * 0.15, y - h * 0.42], [w * 1.05, y - h * 0.1], [w * 1.05, y]], 6);
  robed(kit, p.x, p.z, y, h, detail);
  const t = y + h * 1.1;
  if (detail === 0) turned(kit, p.x, p.z, [[w * 0.7, t], [w * 1.25, t + 0.02], [w * 1.25, t + h * 0.16], [w * 0.75, t + h * 0.2], [0, t + h * 0.2 + tip]], 6);
  else turned(kit, p.x, p.z, [[w, t], [0, t + tip]], 3);
  kit.material = body;
}

/** A range of plastered walls under a tiled roof, `Range` as in the plan; `leaves`: its windows without glass (Row.leaves). */
export function range(kit: MeshKit, r: Range, detail: Detail, m: Coat = PLAIN, cross = true, leaves?: string) {
  const [x0, z0, x1, z1] = r.box, { eaves, ridge, ends = ['hip', 'hip'], hide = '', dress: dressed = 'frbl', rows = [], bay = 4 } = r;
  const alongX = r.along ? r.along === 'x' : x1 - x0 >= z1 - z0, span = alongX ? z1 - z0 : x1 - x0, e = 0.5;
  kit.lift = r.lift;
  const faces = boxFaces(kit, x0, z0, x1, z1), names = 'frbl';
  for (const [i, { f, half }] of faces.entries()) {
    const name = names[i];
    if (hide.includes(name)) continue;
    kit.material = m.wall;
    f.panel(-half, half, -3, eaves, 0);
    if (dressed.includes(name)) dress(f, -half + 0.6, half - 0.6, { step: bay, rows: rows.map(([y, t, w]): Row => ({ y, t, half: w, cross, leaves })) }, detail, [], m.trim);
    kit.material = m.trim;
    ledge(f, -half, half, eaves - 0.45, eaves, 0.3, detail, false);
    if (detail === 0) for (const s of [-1, 1]) f.block(s > 0 ? half - 0.55 : -half, s > 0 ? half : -half + 0.55, -3, eaves - 0.45, 0, 0.07);
  }
  kit.material = m.roof;
  const [a, b] = ends, hip = span / 2 + e, over = (k: string) => k === 'open' ? 0 : k === 'gable' ? 0.25 : e;
  const box = alongX ? [x0 - over(a), z0 - e, x1 + over(b), z1 + e] as const : [x0 - e, z0 - over(a), x1 + e, z1 + over(b)] as const;
  const drop = (ridge - eaves) * e / hip, low = eaves - drop * 0.4;
  const [p, q] = steepRoof(kit, ...box, low, ridge, alongX ? 'x' : 'z', [a === 'hip' ? hip : 0, b === 'hip' ? hip : 0]);
  // the pale row of ridge tiles
  if (detail === 0) { kit.material = m.trim; kit.beam(p.clone().addScaledVector(UP, 0.03), q.clone().addScaledVector(UP, 0.03), 0.34, 0.22, UP, [true, true]); }
  if (detail < 2) {
    // under the eaves
    kit.material = m.trim;
    const [X0, Z0, X1, Z1] = box;
    if (alongX) for (const [u, w] of [[Z0, z0], [z1, Z1]]) kit.quad(v3(X0, low, u), v3(X1, low, u), v3(X1, low, w), v3(X0, low, w), DOWN);
    else for (const [u, w] of [[X0, x0], [x1, X1]]) kit.quad(v3(u, low, Z0), v3(u, low, Z1), v3(w, low, Z1), v3(w, low, Z0), DOWN);
  }
  kit.material = m.wall;
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  for (const [k, sign] of [[a, -1], [b, 1]] as const) {
    if (k === 'hip') continue;
    const at = alongX ? (sign < 0 ? x0 : x1) : (sign < 0 ? z0 : z1);
    if (alongX) kit.fan([v3(at, eaves - 0.02, z0), v3(at, eaves - 0.02, z1), v3(at, ridge - 0.05, mz)], v3(sign, 0, 0));
    else kit.fan([v3(x0, eaves - 0.02, at), v3(x1, eaves - 0.02, at), v3(mx, ridge - 0.05, at)], v3(0, 0, sign));
  }
}

/** Paving over a box in squares of about `step` metres, `y` over the ground it follows. */
export function paving(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, ground: (x: number, z: number) => number, y = 0.12, step = 5) {
  const keep = kit.lift, nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step));
  kit.lift = ground;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, c = z0 + (z1 - z0) * j / nz, d = z0 + (z1 - z0) * (j + 1) / nz;
    kit.quad(v3(a, y, c), v3(b, y, c), v3(b, y, d), v3(a, y, d), UP);
  }
  kit.lift = keep;
}

/** A flat shape between two lines on a face ([u, y] each), standing `d` out of it, with its edges. */
export function mould(f: Facade, inner: Plan, outer: Plan, d: number, detail: Detail, from = 0) {
  const { kit, at, out } = f;
  for (let i = 0; i < inner.length - 1; i++) {
    const [a, b, c, e] = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    kit.quad(at(...a, d), at(...b, d), at(...c, d), at(...e, d), out);
    if (detail === 2) continue;
    const away = at((c[0] + e[0]) / 2, (c[1] + e[1]) / 2, 0).sub(at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0));
    kit.quad(at(...e, from), at(...c, from), at(...c, d), at(...e, d), away);
    if (detail === 0) kit.quad(at(...a, from), at(...b, from), at(...b, d), at(...a, d), away.clone().negate());
  }
}

/** The arches of a cloister's side along a wall from `a` to `b`, `a` on the left as seen from the court. */
export function side(kit: MeshKit, a: [number, number], b: [number, number]) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len;
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz, dx), half: len / 2 };
}
/** The four sides of an open court, each looking into it. */
export const courtSides = (kit: MeshKit, x0: number, z0: number, x1: number, z1: number) =>
  [side(kit, [x0, z0], [x1, z0]), side(kit, [x1, z0], [x1, z1]), side(kit, [x1, z1], [x0, z1]), side(kit, [x0, z1], [x0, z0])];
/** A lean-to roof all round a court: its eaves `over` out into the court at `y0`, up to `y1` at the outer box. */
export function courtRoof(kit: MeshKit, court: readonly [number, number, number, number], outer: readonly [number, number, number, number], y0: number, y1: number, over: number, skip = '') {
  const [x0, z0, x1, z1] = [court[0] + over, court[1] + over, court[2] - over, court[3] - over], [X0, Z0, X1, Z1] = outer;
  const i = [v3(x0, y0, z0), v3(x1, y0, z0), v3(x1, y0, z1), v3(x0, y0, z1)], o = [v3(X0, y1, Z0), v3(X1, y1, Z0), v3(X1, y1, Z1), v3(X0, y1, Z1)];
  const out = [v3(0, 1, 0.3), v3(-0.3, 1, 0), v3(0, 1, -0.3), v3(0.3, 1, 0)];
  for (let k = 0; k < 4; k++) if (!skip.includes(String(k))) kit.quad(i[k], i[(k + 1) % 4], o[(k + 1) % 4], o[k], out[k]);
}

/** A round basin with a stem and a bowl. */
export function basin(kit: MeshKit, x: number, z: number, r: number, h: number, detail: Detail, stem = 1.6) {
  const n = [8, 8, 6][detail];
  kit.material = 'trim';
  turned(kit, x, z, [[r, -1.5], [r, h - 0.15], [r + 0.12, h - 0.1], [r + 0.12, h], [r - 0.25, h]], n, Math.PI / n);
  kit.material = 'water';
  kit.fan(Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return v3(x + Math.cos(a) * (r - 0.2), h + 0.04, z + Math.sin(a) * (r - 0.2)); }), UP);
  if (detail === 2) return;
  kit.material = 'trim';
  turned(kit, x, z, [[0.22, h], [0.16, h + stem * 0.7], [r * 0.42, h + stem * 0.92], [r * 0.45, h + stem], [0.14, h + stem], [0.1, h + stem * 1.4], [0, h + stem * 1.6]], n);
}
