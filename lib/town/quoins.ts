import { merlonRow } from '../../src/world3d/landmarks/fortParts.ts';
import type { MeshKit, V3 } from '../../src/world3d/landmarks/meshKit.ts';

// Corner stones with a body: each stands a little out of the wall and has worn edges, so the sun draws every one of them. Only for the squares near the eye.

/** One squared stone on a face, `u0`…`u1` along it and `y0`…`y1` up; `proud`: how far it stands out, m; `at(u, y, d)`: a point of the face, d out of it. */
export function block(kit: MeshKit, at: (u: number, y: number, d: number) => V3, out: V3, u0: number, u1: number, y0: number, y1: number, proud: number, worn = 0.03) {
  const o = at(0, 0, 0), side = (u: number, y: number) => at(u, y, 0.02).sub(o), a = u0 + worn, b = u1 - worn, c = y0 + worn, e = y1 - worn;
  kit.quad(at(a, c, proud), at(b, c, proud), at(b, e, proud), at(a, e, proud), out);
  kit.quad(at(u0, y0, 0), at(u1, y0, 0), at(b, c, proud), at(a, c, proud), side(0, -1));
  kit.quad(at(u0, y1, 0), at(u1, y1, 0), at(b, e, proud), at(a, e, proud), side(0, 1));
  kit.quad(at(u0, y0, 0), at(u0, y1, 0), at(a, e, proud), at(a, c, proud), side(-1, 0));
  kit.quad(at(u1, y0, 0), at(u1, y1, 0), at(b, e, proud), at(b, c, proud), side(1, 0));
}

/** One stone of an arch: `a`…`b` along the opening, `c`, `d` round the outside; worn at the two joints. */
export function wedge(kit: MeshKit, at: (u: number, y: number, d: number) => V3, out: V3, a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[], proud: number, worn = 0.025) {
  const mix = (p: readonly number[], q: readonly number[]): [number, number] => { const t = Math.min(0.3, worn / Math.max(0.01, Math.hypot(q[0] - p[0], q[1] - p[1]))); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  const e = mix(a, b), f = mix(b, a), g = mix(c, d), h = mix(d, c), low = proud - worn, o = at(0, 0, 0), on = (p: readonly number[], y: number) => at(p[0], p[1], y);
  kit.quad(on(e, proud), on(f, proud), on(g, proud), on(h, proud), out);
  // Return both edges along the bevels as well as the flat stone face.
  const side = (p: readonly number[], q: readonly number[], r: readonly number[], s: readonly number[]) => {
    const normal = at(s[1]-p[1],p[0]-s[0],0).sub(o);
    kit.quad(on(p,0),on(q,0),on(q,proud),on(p,low),normal);
    kit.quad(on(q,0),on(r,0),on(r,proud),on(q,proud),normal);
    kit.quad(on(r,0),on(s,0),on(s,low),on(r,proud),normal);
  };
  side(a,e,f,b);
  side(c,g,h,d);
  kit.quad(on(a, low), on(e, proud), on(h, proud), on(d, low), at(a[0] - b[0], a[1] - b[1], 0.1).sub(o));
  kit.quad(on(f, proud), on(b, low), on(c, low), on(g, proud), at(b[0] - a[0], b[1] - a[1], 0.1).sub(o));
}

const chance = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/**
 * The teeth of the town's wall, no two quite alike, the same ones in every year: 0.77 m wide, one every 1.35 m, off the survey of about 1775 of the wall by the Estrela (MNMC 2934,
 * its scale of palmos; good to 0.1 m). There they stand 0.55 m high; before the 14th century they were taller and narrower (Anjinho 2008, p. 133), how much is a guess. `worn`: the share of them broken.
 */
export function teeth(kit: MeshKit, p: readonly [number, number], q: readonly [number, number], out: V3, crest: number, thick: number, detail: number, year: number, worn: number) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]), pitch = detail ? 2.7 : 1.35, n = Math.max(1, Math.round(long / pitch)), high = year < 1400 ? 0.85 : 0.55;
  for (let k = 0; k < n; k++) {
    const at = (f: number): [number, number] => [p[0] + (q[0] - p[0]) * f / n, p[1] + (q[1] - p[1]) * f / n], a = at(k), b = at(k + 1), one = chance(Math.round(a[0] * 10), Math.round(a[1] * 10)), other = chance(Math.round(b[0] * 10), Math.round(a[1] * 10) + 3);
    if (one <= worn * 0.65 && worn) continue;
    merlonRow(kit, a, b, out, () => crest, high * (one < worn ? 0.45 : 0.9 + other * 0.16), (detail ? 1.54 : 0.77) * (0.9 + other * 0.2), pitch, thick, null, year < 1100 && !detail);
  }
}
