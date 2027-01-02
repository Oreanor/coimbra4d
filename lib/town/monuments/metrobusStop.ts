import type { Builder } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { v3, type MeshKit } from './modernParts.ts';

// A stop of the Metrobus: a low platform of pale stone with a kerb, a yellow strip for the blind along the side of the buses, and a shelter: a flat roof, a shut cabinet of taupe sheet under it and panes of
// glass to either side. Measured on "República": its northern platform on panoramas of May 2025 (KtsBiK3bonrdGdmlHCoSpQ, rllnep3VFGQ6-ZOsQMCLtg, mbb7gTAE-9cTM3ltd8JGgg), the one by the theatre of June 2026
// (F_Fzz81p9IruHlDTAMnpfg, the glass not in yet). Roof 9.8 x 2.2 m, cabinet 3.65 x 1.05 m in its middle, good to 0.3 m. Both shelters stand by the bearings of their corners
// from two and three places, to 0.5 m along the platform. The railing and the round end of small stones: September 2026 (wGUpuG5ayYKQxnHtzAZj1Q), to 1 m. The glass is drawn by its edges alone: one sees
// through it. No signs, no screens. Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1334.

/** The middle line from `a` to `b`, the buses on its right hand going so (x east, z south); `roof`: where the shelter begins; `inset`: how far its roof keeps from the edge by the street; `tip`: so far from `a` it is a pavement of small stones yet; `way`: the street it lies on; `nose`: the edge of an island of small stones beyond `b`, from the side of the buses round to the other (m past `b`, across); `rail`: a railing along the edge by the street, from and to. */
export type Stop = { a: P; b: P; half: number; roof: number; inset: number; tip: number; way: string; nose?: [number, number][]; rail?: [number, number] };
export const STOPS: Record<string, Stop> = {
  'republica-stop-north': { a: [478.5, -87.65], b: [525.2, -85.05], half: 1.55, roof: 27, inset: 0.15, tip: 18.5, way: 'praca-da-republica-faixa', rail: [39.4, 45.3],
    nose: [[0, 1.55], [1.3, 1.35], [2.7, 1.05], [3.9, 0.65], [4.7, 0.1], [5, -0.5], [4.9, -1.05], [4.5, -1.45], [3.9, -1.55], [0, -1.55]] },
  'republica-stop-theatre': { a: [462.15, -41.45], b: [439.65, -58.65], half: 1.57, roof: 11.9, inset: 0.4, tip: 0, way: 'avenida-sa-da-bandeira-sul' },
};
/** Over the road: the platform and the pavement before it; how long the slope between them is. */
export const LEVEL = { high: 0.28, low: 0.13, ramp: 4 } as const;
export const ROOF = { long: 9.8, deep: 2.2, soffit: 2.45, thick: 0.32 } as const;
/** The cabinet: how far from the beginning of the roof, its length, how far from the roof's back edge, its depth. */
export const CABINET = { from: 3.07, long: 3.65, back: 0.08, deep: 1.05 } as const;
const UP = v3(0, 1, 0), EDGE = 0.3, FRONT = 0.45, BLIND = 0.4, SHEET = 'ribAsh', DARK = 'sheetGrey';

/** Where a place along the stop and across it (+ to the buses) lies in the town. */
export const onStop = ({ a, b }: Stop, s: number, u: number): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * s - z * u, a[1] + z * s + x * u]; };
export const lengthOf = ({ a, b }: Stop) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** How high the platform stands over the road at a place along it. */
export const levelAt = (stop: Stop, s: number) => LEVEL.low + (LEVEL.high - LEVEL.low) * Math.max(0, Math.min(1, (s - stop.tip) / LEVEL.ramp, (lengthOf(stop) - s) / LEVEL.ramp));

const metrobusStop: Builder = (kit, it, ground, detail) => {
  const stop = STOPS[it.id], [x0, z0] = it.at, L = lengthOf(stop), { half, tip } = stop, c = [4, 8, 20][detail], town: Ground = (x, z) => ground(x - x0, z - z0); // (turned by 180°: its own axes run as the town's)
  const road = drapedTop(bedOf(town, liftOf({ id: stop.way, kind: 'street' } as Parameters<typeof liftOf>[0], detail), c), c), lift = [0, 0.03, 0.2][detail];
  const at = (s: number, u: number, y: number) => { const [x, z] = onStop(stop, s, u); return v3(x - x0, y, z - z0); }, top = (s: number, u: number) => road(...onStop(stop, s, u)) + levelAt(stop, s) + lift, dir = (s: number, u: number) => at(s, u, 0).sub(at(0, 0, 0));
  // the platform, strip by strip
  const cuts = [...new Set([0, tip, tip + LEVEL.ramp, L - LEVEL.ramp, L])].sort((p, q) => p - q), step = [3, 8, 30][detail];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [from, to] = [cuts[i], cuts[i + 1]], n = Math.max(1, Math.ceil((to - from) / step)), stones = to <= tip;
    const strips: [number, number, string][] = detail === 2 ? [[-half, half, 'concrete']] : stones ? [[-half, -half + 0.2, 'kerb'], [-half + 0.2, half - 0.2, 'setts'], [half - 0.2, half, 'kerb']]
      : [[-half, -half + EDGE, 'kerb'], [-half + EDGE, half - FRONT - BLIND, 'concrete'], [half - FRONT - BLIND, half - FRONT, 'ochre'], [half - FRONT, half, 'kerb']];
    for (let k = 0; k < n; k++) {
      const [s, t] = [from + (to - from) * k / n, from + (to - from) * (k + 1) / n], p = (q: number, u: number, e = 0) => at(q, u, top(q, u) + e);
      for (const [u, v, of] of strips) { kit.material = of as MeshKit['material']; kit.quad(p(s, u), p(t, u), p(t, v), p(s, v), UP); }
      kit.material = detail === 2 ? 'concrete' : 'kerb'; for (const u of [-half, half]) kit.quad(p(s, u, -0.6), p(t, u, -0.6), p(t, u), p(s, u), dir(0, u));
    }
  }
  kit.material = detail === 2 ? 'concrete' : 'kerb'; for (const s of [0, L]) kit.quad(at(s, -half, top(s, -half) - 0.6), at(s, half, top(s, half) - 0.6), at(s, half, top(s, half)), at(s, -half, top(s, -half)), dir(s ? 1 : -1, 0));
  // the island beyond the end: small stones within a kerb
  if (stop.nose) {
    const ring = stop.nose, low = (s: number, u: number, e = 0) => at(L + s, u, road(...onStop(stop, L + s, u)) + LEVEL.low + lift + e), within = ring.map(([s, u]): P => { const k = 1 - 0.2 / Math.max(0.6, Math.hypot(s - 1.5, u)); return s ? [1.5 + (s - 1.5) * k, u * k] : [0, u - Math.sign(u) * 0.2]; });
    for (let i = 0; i + 1 < ring.length; i++) {
      const [p, q, v, w] = [ring[i], ring[i + 1], within[i], within[i + 1]];
      kit.material = detail === 2 ? 'concrete' : 'kerb'; kit.quad(low(...p), low(...q), low(...w), low(...v), UP); kit.quad(low(...p, -0.6), low(...q, -0.6), low(...q), low(...p), dir(p[1] - q[1], q[0] - p[0]));
      kit.material = detail === 2 ? 'concrete' : 'setts'; kit.tri(low(...v), low(...w), low(1.5, 0), UP);
    }
    kit.tri(low(...within[0]), low(...within.at(-1)!), low(1.5, 0), UP);
  }
  // the railing between people waiting and the cars: a bar at the head and one at the foot, close set slats
  if (stop.rail && detail < 2) {
    const [from, to] = stop.rail, u = -half + 0.15, p = (s: number, e: number) => at(s, u, top(s, u) + e), n = detail ? 2 : Math.round((to - from) / 0.12); kit.material = 'iron';
    kit.beam(p(from, 0.88), p(to, 0.88), 0.05, 0.04, UP); if (!detail) kit.beam(p(from, 0.1), p(to, 0.1), 0.04, 0.03, UP);
    for (let i = 0; i <= n; i++) { const s = from + (to - from) * i / n, post = i % 12 === 0 || i === n || detail; kit.beam(p(s, post ? -0.05 : 0.1), p(s, 0.88), post ? 0.05 : 0.014, post ? 0.05 : 0.04, dir(1, 0)); }
  }
  // the shelter
  const r = stop.roof, back = -half + stop.inset, soffit = top(r + ROOF.long / 2, 0) + ROOF.soffit, foot = (s: number, u: number) => top(s, u) - 0.05;
  const box = (s0: number, s1: number, u0: number, u1: number, y0: number | null, y1: number, of: string, caps = true) => {
    kit.material = of as MeshKit['material']; const low = (s: number, u: number) => y0 ?? foot(s, u);
    for (const [u, o] of [[u0, -1], [u1, 1]]) kit.quad(at(s0, u, low(s0, u)), at(s1, u, low(s1, u)), at(s1, u, y1), at(s0, u, y1), dir(0, o));
    for (const [s, o] of [[s0, -1], [s1, 1]]) kit.quad(at(s, u0, low(s, u0)), at(s, u1, low(s, u1)), at(s, u1, y1), at(s, u0, y1), dir(o, 0));
    if (caps) { kit.quad(at(s0, u0, y1), at(s1, u0, y1), at(s1, u1, y1), at(s0, u1, y1), UP); if (y0 !== null) kit.quad(at(s0, u0, y0), at(s1, u0, y0), at(s1, u1, y0), at(s0, u1, y0), v3(0, -1, 0)); }
  };
  const end = r + ROOF.long, front = back + ROOF.deep, c0 = r + CABINET.from, c1 = c0 + CABINET.long, w0 = back + CABINET.back, w1 = w0 + CABINET.deep;
  if (detail) box(r, end, back, front, soffit, soffit + ROOF.thick, SHEET);
  else { box(r, end, back, front, soffit, soffit + 0.05, SHEET); box(r + 0.09, end - 0.09, back + 0.09, front - 0.09, soffit + 0.05, soffit + 0.11, DARK, false); box(r, end, back, front, soffit + 0.11, soffit + ROOF.thick, SHEET); }
  box(c0, c1, w0, w1, null, soffit, SHEET, false);
  if (detail) return;
  // the cabinet: a louvre under the roof, at the ends another at the foot, and the joints of its doors
  kit.material = DARK;
  const face = (long: boolean, side: number) => {
    const q = (k: number, y: number) => long ? at(k, side > 0 ? w1 + 0.006 : w0 - 0.006, y) : at(side > 0 ? c1 + 0.006 : c0 - 0.006, k, y), out = long ? dir(0, side) : dir(side, 0), [k0, k1] = long ? [c0 + 0.1, c1 - 0.1] : [w0 + 0.1, w1 - 0.1];
    const bar = (a: number, b: number, y0: number, y1: number) => kit.quad(q(a, y0), q(b, y0), q(b, y1), q(a, y1), out);
    for (let i = 0; i < 5; i++) bar(k0, k1, soffit - 0.34 + i * 0.065, soffit - 0.315 + i * 0.065);
    const low = Math.max(top(c0, w0), top(c1, w0)) + 0.06;
    if (!long) for (let i = 0; i < 5; i++) bar(k0, k1, low + i * 0.065, low + 0.025 + i * 0.065);
    else for (let i = 0; i < 4; i++) { const k = k0 + (k1 - k0) * i / 3; bar(k - 0.008, k + 0.008, low, soffit - 0.36); }
  };
  for (const side of [-1, 1]) { face(true, side); face(false, side); }
  // the panes along the back: posts where they meet, a bar at the foot and one at the head
  for (const [p, q, n] of [[r + 0.12, c0, 3], [c1, end - 0.12, 3]]) {
    for (let i = 0; i <= n; i++) { const s = p + (q - p) * i / n; if (Math.abs(s - c0) > 0.01 && Math.abs(s - c1) > 0.01) box(s - 0.015, s + 0.015, w0, w0 + 0.03, null, soffit, 'ironPale', false); }
    const line = (s: number, e: number) => at(s, w0 + 0.015, top(s, w0) + e); kit.material = 'ironPale';
    kit.beam(line(p, 0.1), line(q, 0.1), 0.03, 0.05, UP); kit.beam(at(p, w0 + 0.015, soffit - 0.04), at(q, w0 + 0.015, soffit - 0.04), 0.03, 0.05, UP);
  }
};
export const METROBUS_STOP_KINDS: Record<string, Builder> = { metrobusStop };
