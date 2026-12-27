import { type MeshKit, v3 } from './meshKit.ts';
import { archCurve, cornice, cross, facade, swept, turned, type Detail, type Facade, type Opening, type Plan, type Profile } from './parts.ts';

// What domed churches share: drums with a window in every face, arches standing out of a wall, domes with a ball and a cross.

const UP = v3(0, 1, 0);

/** An arch with its legs, `w` wide round the opening, solid from `d0` out to `d1`: the front, the outside and the inside. */
export function archBand(f: Facade, o: Opening, w: number, d0: number, d1: number, n: number, legs = true) {
  const { kit } = f, ring = (g: number) => archCurve(o.half + g, o.rise + g, n).map(([u, y]): [number, number] => [o.u + u, o.spring + y]);
  const a = ring(0), b = ring(w), mid = f.at(o.u, o.spring - 0.02, 0), quad = (p: [number, number], q: [number, number], sign: number) =>
    kit.quad(f.at(...p, d0), f.at(...q, d0), f.at(...q, d1), f.at(...p, d1), f.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0).sub(mid).multiplyScalar(sign));
  for (let i = 0; i + 1 < a.length; i++) {
    kit.quad(f.at(...a[i], d1), f.at(...a[i + 1], d1), f.at(...b[i + 1], d1), f.at(...b[i], d1), f.out);
    quad(b[i], b[i + 1], 1); quad(a[i], a[i + 1], -1);
  }
  if (legs) for (const s of [-1, 1]) f.block(Math.min(o.u + s * o.half, o.u + s * (o.half + w)), Math.max(o.u + s * o.half, o.u + s * (o.half + w)), o.y0, o.spring, d0, d1);
}

export type Pane = { half: number; sill: number; spring: number; rise?: number; /** every which face, and from which */ step?: number; from?: number; trim?: number; bars?: boolean };
export type DrumSkin = { wall: string; glass: string; trim: string };

/** The faces of an upright prism of `n` sides about (x, z), each from its own middle; `half` its half width. */
export function prism(kit: MeshKit, x: number, z: number, r: number, n: number, turn = 0) {
  const half = r * Math.sin(Math.PI / n), a = r * Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, k) => { const t = turn + k / n * Math.PI * 2; return { f: facade(kit, x + Math.cos(t) * a, z + Math.sin(t) * a, Math.cos(t), Math.sin(t)), half, k }; });
}

/** A tower of `n` faces from y0 to y1 with rows of arched windows, one to a face. */
export function drum(kit: MeshKit, x: number, z: number, r: number, n: number, y0: number, y1: number, rows: readonly Pane[], skin: DrumSkin, detail: Detail, turn = 0) {
  if (detail === 2) {
    kit.material = skin.wall;
    turned(kit, x, z, [[r, y0], [r, y1]], n, turn - Math.PI / n);
  }
  for (const { f, half, k } of prism(kit, x, z, r, n, turn)) {
    const panes = rows.filter((p) => (k - (p.from ?? 0) + n) % (p.step ?? 1) === 0);
    const openings = panes.map((p): Opening => ({ u: 0, half: p.half, y0: p.sill, spring: p.spring, rise: p.rise ?? p.half }));
    if (detail === 2) { kit.material = skin.glass; for (const o of openings) f.fill(o, 0.06, 4); continue; }
    let y = y0;
    openings.forEach((o, i) => {
      const next = i + 1 < openings.length ? (o.spring + o.rise + openings[i + 1].y0) / 2 : y1;
      kit.material = skin.wall;
      f.wall(-half, half, y, next, [o], detail === 0 ? 8 : 4, { depth: 0.3, reveal: skin.wall, back: skin.glass });
      y = next;
      if (detail) return;
      if (panes[i].trim) { kit.material = skin.trim; f.surround(o, panes[i].trim!, 0.12, 8); }
      if (panes[i].bars) { kit.material = skin.trim; f.block(-0.045, 0.045, o.y0, o.spring + o.rise * 0.9, -0.29, -0.2); f.block(-o.half, o.half, o.spring - 0.045, o.spring + 0.045, -0.29, -0.21); }
    });
    if (!openings.length) { kit.material = skin.wall; f.panel(-half, half, y0, y1, 0); }
  }
}

/** A ledge round a drum. */
export function ledge(kit: MeshKit, x: number, z: number, r: number, n: number, out: number, y0: number, y1: number, detail: Detail, turn = 0) {
  turned(kit, x, z, cornice(out, y0, y1, detail).map(([o, y]): [number, number] => [r + o, y]), n, turn - Math.PI / n);
}

/** A helmet of a dome, a little fuller than its drum and drawn up to a point, with a ball and a cross facing `turn`. */
export function helmet(kit: MeshKit, x: number, z: number, r: number, y0: number, y1: number, top: number, detail: Detail, m: { dome: string; cross: string }, turn = 0) {
  const h = y1 - y0, n = [24, 14, 8][detail];
  kit.material = m.dome;
  const shape: Profile = detail === 2 ? [[r, y0], [r * 0.86, y0 + h * 0.45], [r * 0.45, y0 + h * 0.84], [0, y1]]
    : [[r, y0], [r * 1.02, y0 + h * 0.13], [r * 0.985, y0 + h * 0.28], [r * 0.88, y0 + h * 0.46], [r * 0.7, y0 + h * 0.64], [r * 0.45, y0 + h * 0.8], [r * 0.2, y0 + h * 0.91], [r * 0.06, y1]];
  turned(kit, x, z, shape, n);
  kit.material = m.cross;
  const ball = Math.min(0.32, r * 0.09), foot = y1 - 0.05;
  if (detail < 2) turned(kit, x, z, [[ball * 0.4, foot], [ball, foot + ball], [ball * 0.7, foot + ball * 1.8], [0, foot + ball * 2.2]], 8);
  cross(kit, x, z, foot, top - foot, detail, turn);
}

/** A foot course under walls of a convex plan, and a cornice over them. */
export const course = (kit: MeshKit, plan: Plan, out: number, y0: number, y1: number) => swept(kit, plan, [[out, y0], [out, y1 - 0.25], [0.04, y1]], false);

/** Steps down from `top` out of a face, `rise` each, till they pass under `foot`; solid below. */
export function steps(f: Facade, half: number, top: number, foot: number, from: number, landing: number, run: number, rise: number, deep: number) {
  for (let y = top, d = landing; y > foot - rise + 1e-6; y -= rise, d += run) f.block(-half, half, deep, y, from, d);
}
/** The same steps as [depth from, depth to, top]. */
export function stepList(top: number, foot: number, from: number, landing: number, run: number, rise: number) {
  const out: [number, number, number][] = [];
  for (let y = top, a = from, d = landing; y > foot - rise + 1e-6; y -= rise, a = d, d += run) out.push([a, d, y]);
  return out;
}

export { UP };
