import * as THREE from 'three';
import { facade, MeshKit, v3, type Detail, type Facade, type Ground } from './modernParts.ts';

// What the great buildings of our day in the east of the town share (Alma, the halls, the stadium): walls of any outline, walls of glass in a frame,
// level pieces of any shape, bars, railings, flights of steps. All in a building's own frame: +x right, +z out of the front, y over its floor.

export type P2 = readonly [number, number];
export const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const area = (r: readonly P2[]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
/** A ring going round so that its walls look out: along the front (z largest) from left to right. */
export const wound = (r: readonly P2[]): P2[] => area(r) > 0 ? [...r].reverse() : [...r];
/** Points of an arc round (cx, cz), angles in degrees from +x towards +z. */
export const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
/** The ring drawn in by `m` all round (corners not too sharp). */
export function drawnIn(r: readonly P2[], m: number): P2[] {
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], n = (s: P2, t: P2): P2 => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]) || 1; return [(t[1] - s[1]) / l, -(t[0] - s[0]) / l]; };
    const [u, v] = [n(a, p), n(p, b)], k = m / Math.max(0.4, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
}
/** A piece of any outline seen from above (or below), level or by a height for each place. */
export function sheet(kit: MeshKit, ring: readonly P2[], height: number | ((x: number, z: number) => number), out = UP, holes: readonly (readonly P2[])[] = []) {
  const y = typeof height === 'number' ? () => height : height, flat = (r: readonly P2[]) => r.map(([x, z]) => new THREE.Vector2(x, z)), all = [...ring, ...holes.flat()];
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat(ring), holes.map(flat))) { const [p, q, r] = [all[a], all[b], all[c]].map(([x, z]) => v3(x, y(x, z), z)); kit.tri(p, q, r, out); }
}
/** The face over one side of a ring that is `wound`: u from -half to half, left to right. */
export function sideOf(kit: MeshKit, p: P2, q: P2) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { f: facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -(q[1] - p[1]) / l, (q[0] - p[0]) / l), half: l / 2 }; }
/** A band standing on a line, looking to its left hand's outside (`back`: to the other side). */
export function band(kit: MeshKit, line: readonly P2[], y0: number | ((p: P2) => number), y1: number | ((p: P2) => number), back = false, closed = false) {
  const h = (y: typeof y0, p: P2) => typeof y === 'number' ? y : y(p), s = back ? -1 : 1;
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) { const p = line[i], q = line[(i + 1) % line.length]; kit.quad(v3(p[0], h(y0, p), p[1]), v3(q[0], h(y0, q), q[1]), v3(q[0], h(y1, q), q[1]), v3(p[0], h(y1, p), p[1]), v3(-(q[1] - p[1]) * s, 0, (q[0] - p[0]) * s)); }
}
/** A round (or n-cornered) bar from one place to another. */
export function bar(kit: MeshKit, a: THREE.Vector3, b: THREE.Vector3, r: number, n = 5) {
  const along = b.clone().sub(a).normalize(), u = v3(along.y, -along.x, 0); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize();
  const w = along.clone().cross(u), ring = (p: THREE.Vector3) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * Math.PI * 2; return p.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); });
  kit.loft(ring(a), ring(b));
}
/** The lowest ground along a ring, a metre down: where walls end. */
export function under(ground: Ground, ring: readonly P2[]) {
  let low = 0; for (const [i, p] of ring.entries()) { const q = ring[(i + 1) % ring.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 8)); for (let k = 0; k < n; k++) low = Math.min(low, ground(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n)); }
  return low - 1;
}

export type Mass = {
  ring: readonly P2[]; /** where its walls begin, all alike or by the middle of a side */ foot: number | ((x: number, z: number) => number); top: number; wall: string; roof: string; /** the coping, and the frame of what is set in the walls */ trim?: string;
  /** the wall over the roof */ parapet?: number;
  /** m between the joints of its panels: across, up */ joints?: readonly [number, number];
  /** what a side is, if not a plain wall: said by drawing it and giving true */ side?: (f: Facade, half: number, foot: number) => boolean | void;
};
/** A volume of any outline with a flat roof behind a low wall. */
export function mass(kit: MeshKit, o: Mass, detail: Detail) {
  const ring = wound(o.ring), n = ring.length, high = o.parapet ?? 0.8, trim = o.trim ?? o.wall;
  for (let i = 0; i < n; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % n]], { f, half } = sideOf(kit, p, q), foot = typeof o.foot === 'number' ? o.foot : o.foot((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); if (half < 0.02 || foot >= o.top) continue;
    kit.material = o.wall;
    if (o.side?.(f, half, foot)) continue;
    kit.material = o.wall; f.panel(-half, half, foot, o.top, 0);
    if (detail === 0 && o.joints) joints(f, -half, half, Math.max(foot, -7), o.top - 0.3, o.joints, trim);
  }
  kit.material = o.roof;
  if (detail > 0 || high < 0.05) { sheet(kit, ring, o.top); return; }
  const inner = drawnIn(ring, 0.35); sheet(kit, inner, o.top - high);
  kit.material = o.wall; band(kit, inner, o.top - high, o.top, true, true);
  kit.material = trim; for (let i = 0; i < n; i++) { const j = (i + 1) % n; kit.quad(v3(ring[i][0], o.top, ring[i][1]), v3(ring[j][0], o.top, ring[j][1]), v3(inner[j][0], o.top, inner[j][1]), v3(inner[i][0], o.top, inner[i][1]), UP); }
}
/** The joints between the panels of a wall: thin dark lines, near by only. */
export function joints(f: Facade, u0: number, u1: number, y0: number, y1: number, [across, up]: readonly [number, number], matter: string) {
  f.kit.material = matter; const n = Math.max(1, Math.round((u1 - u0) / across)), m = Math.max(1, Math.round((y1 - y0) / up));
  for (let i = 1; i < n; i++) { const u = u0 + (u1 - u0) * i / n; f.panel(u - 0.025, u + 0.025, y0, y1, 0.025); }
  for (let i = 1; i < m; i++) { const y = y0 + (y1 - y0) * i / m; f.panel(u0, u1, y - 0.025, y + 0.025, 0.025); }
}
export type Panes = { /** m of a pane across and up */ pane: readonly [number, number]; frame?: string; glass?: string; /** how far the glass lies back, and how far the top leans out over the foot */ back?: number; lean?: number; /** a rim round it, m */ rim?: number };
/** A wall of glass from u0 to u1, y0 to y1 in a net of thin bars. */
export function glazed(f: Facade, u0: number, u1: number, y0: number, y1: number, o: Panes, detail: Detail) {
  const { kit, at, out } = f, d0 = -(o.back ?? 0), lean = o.lean ?? 0, d = (y: number) => d0 + lean * (y - y0) / (y1 - y0), q = (a: number, b: number, c: number, e: number, t: number) => kit.quad(at(a, c, d(c) + t), at(b, c, d(c) + t), at(b, e, d(e) + t), at(a, e, d(e) + t), out);
  kit.material = o.glass ?? 'glass'; q(u0, u1, y0, y1, 0);
  if (detail === 2) return;
  const k = detail ? 3 : 1, n = Math.max(1, Math.round((u1 - u0) / o.pane[0] / k)), m = Math.max(1, Math.round((y1 - y0) / o.pane[1] / (detail ? 2 : 1))), w = detail ? 0.07 : 0.045;
  kit.material = o.frame ?? 'ironWhite';
  for (let i = o.rim ? 0 : 1; i < n + (o.rim ? 1 : 0); i++) { const u = u0 + (u1 - u0) * i / n; q(Math.max(u0, u - w), Math.min(u1, u + w), y0, y1, 0.06); }
  for (let i = 1; i < m; i++) { const y = y0 + (y1 - y0) * i / m; q(u0, u1, y - w, y + w, 0.07); }
}
/** Two leaves of glass in a frame, from y0 up. */
export function glassDoor(f: Facade, u: number, half: number, y0: number, high: number, d: number, detail: Detail, frame = 'ironWhite') {
  const { kit } = f; if (detail === 2) return;
  kit.material = frame; f.block(u - half - 0.1, u + half + 0.1, y0, y0 + high + 0.12, d - 0.3, d + 0.08);
  kit.material = 'glass'; for (const s of [-1, 1]) f.panel(u + (s < 0 ? -half : 0.04), u + (s < 0 ? -0.04 : half), y0 + 0.08, y0 + high, d + 0.11);
  if (detail === 0) { kit.material = 'iron'; for (const s of [-1, 1]) f.panel(u + s * 0.12 - 0.02, u + s * 0.12 + 0.02, y0 + 0.8, y0 + 1.4, d + 0.14); }
}
/** A railing of steel along a line: posts and rails, or panes between posts; `y`: the walk at each of its points. */
export function railing(kit: MeshKit, line: readonly THREE.Vector3[], detail: Detail, o: { high?: number; glass?: boolean; rails?: number; matter?: string; post?: number } = {}) {
  if (detail === 2) return; const high = o.high ?? 1.05, up = v3(0, high, 0);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = a.distanceTo(b), side = v3(-(b.z - a.z), 0, b.x - a.x), both = (matter: string, h0: number, h1: number) => { kit.material = matter; for (const s of [1, -1]) kit.quad(a.clone().setY(a.y + h0), b.clone().setY(b.y + h0), b.clone().setY(b.y + h1), a.clone().setY(a.y + h1), side.clone().multiplyScalar(s)); };
    if (l < 0.05) continue;
    const steel = o.matter ?? 'lead';
    if (o.glass) both('glassClear', 0.12, high - 0.06);
    both(steel, high - 0.06, high);
    if (detail === 1) { if (!o.glass) both(steel, high * 0.45, high * 0.45 + 0.05); continue; }
    if (!o.glass) for (let k = 1; k <= (o.rails ?? 4); k++) { const h = (high - 0.06) * k / ((o.rails ?? 4) + 1); both(steel, h, h + 0.025); }
    kit.material = steel; const n = Math.max(1, Math.round(l / (o.post ?? 1.6)));
    for (let k = 0; k <= n; k++) { const p = a.clone().lerp(b, k / n); bar(kit, p, p.clone().add(up), 0.03, 4); }
  }
}
/** A straight flight between two landings, `wide`, on two steel strings; steps from below to above. */
export function flight(kit: MeshKit, a: THREE.Vector3, b: THREE.Vector3, wide: number, detail: Detail, matter = 'lead', rails = true) {
  if (detail === 2) return;
  const n = detail ? 5 : Math.max(2, Math.round(Math.abs(b.y - a.y) / 0.17)), flat = v3(b.x - a.x, 0, b.z - a.z), l = flat.length(), dir = flat.clone().divideScalar(l), side = v3(-dir.z, 0, dir.x).multiplyScalar(wide / 2), at = (t: number, y: number, s: number) => v3(a.x + flat.x * t + side.x * s, y, a.z + flat.z * t + side.z * s), rise = (b.y - a.y) / n;
  kit.material = matter;
  for (let i = 0; i < n; i++) { const y = a.y + rise * (i + 1), [t0, t1] = [i / n, (i + 1) / n]; kit.quad(at(t0, y, -1), at(t0, y, 1), at(t1, y, 1), at(t1, y, -1), UP); kit.quad(at(t0, y - rise, -1), at(t0, y - rise, 1), at(t0, y, 1), at(t0, y, -1), dir.clone().multiplyScalar(-Math.sign(rise))); }
  // its underside and its two cheeks
  const low = 0.42; kit.quad(at(0, a.y - low, -1), at(0, a.y - low, 1), at(1, b.y - low, 1), at(1, b.y - low, -1), v3(dir.x * rise, -1, dir.z * rise).setY(-1));
  for (const s of [-1, 1]) for (const t of [1, -1]) kit.quad(at(0, a.y - low, s), at(1, b.y - low, s), at(1, b.y + 0.12, s), at(0, a.y + 0.12, s), side.clone().multiplyScalar(s * t));
  if (rails) for (const s of [-1, 1]) railing(kit, [at(0, a.y, s), at(1, b.y, s)], detail, { matter, rails: 3 });
}
/** A plate of a given thickness: its top, its edge, its underside. */
export function plate(kit: MeshKit, ring: readonly P2[], top: number, thick: number, o: { top: string; edge: string; under?: string }, detail: Detail) {
  const r = wound(ring); kit.material = o.top; sheet(kit, r, top); kit.material = o.edge; band(kit, r, top - thick, top, false, true); if (detail < 2) { kit.material = o.under ?? o.edge; sheet(kit, r, top - thick, DOWN); }
}
