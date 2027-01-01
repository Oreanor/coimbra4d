import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, Tower } from './city.ts';
import { topOf, type Dressed } from './wallDress.ts';

// The watch posts on the walls of the prison (sites/coimbra-timeline/dossiers/prison.md, ticket 1062). Their sizes: rays from the panoramas of June and
// September 2026, ±0.3 m; the sides that are turned to the yards are seen only from the air and are guesses.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type Face = ReturnType<typeof facade>;
/** A post's own axes: `u` along the wall, `d` out of its outer face. */
type Frame = { kit: MeshKit; at: (u: number, y: number, d: number) => V3; face: (side: 0 | 1 | 2 | 3, b: Plan) => { f: Face; half: number }; low: (b: Plan) => number };
/** u0, u1, back, front */
type Plan = readonly [number, number, number, number];

function frameOf(kit: MeshKit, x: number, z: number, o: V3, ground: Ground): Frame {
  const at = (u: number, y: number, d: number) => v3(x + o.z * u + o.x * d, y, z - o.x * u + o.z * d), side = v3(o.z, 0, -o.x);
  return {
    kit, at,
    // 0 the street, 1 the end where u grows, 2 the yard, 3 the other end
    face: (k, [u0, u1, d0, d1]) => {
      const m = k === 0 ? at((u0 + u1) / 2, 0, d1) : k === 2 ? at((u0 + u1) / 2, 0, d0) : at(k === 1 ? u1 : u0, 0, (d0 + d1) / 2), n = k === 0 ? o : k === 2 ? o.clone().negate() : side.clone().multiplyScalar(k === 1 ? 1 : -1);
      return { f: facade(kit, m.x, m.z, n.x, n.z), half: (k % 2 ? d1 - d0 : u1 - u0) / 2 };
    },
    low: ([u0, u1, d0, d1]) => Math.min(...[[u0, d0], [u1, d0], [u0, d1], [u1, d1]].map(([u, d]) => { const p = at(u, 0, d); return ground(p.x, p.z); })) - 0.8,
  };
}
const level = ({ kit, at }: Frame, [u0, u1, d0, d1]: Plan, y: number, out = UP) => kit.quad(at(u0, y, d0), at(u1, y, d0), at(u1, y, d1), at(u0, y, d1), out);
/** Four walls of plaster: that to the street begins at `front`, the others at `foot`. */
function shaft(r: Frame, b: Plan, front: number, foot: number, top: number, wall: string) {
  r.kit.material = wall;
  // what stands before the face of the wall ends with that to the street
  const d = front > foot ? Math.max(b[2], Math.min(b[3], -0.2)) : b[3], fore: Plan = [b[0], b[1], d, b[3]], rest: Plan = [b[0], b[1], b[2], d];
  for (const [k, q, y] of [[0, b, front], [2, b, foot], [1, rest, foot], [3, rest, foot], [1, fore, front], [3, fore, front]] as const) { const { f, half } = r.face(k, q); if (half > 0.01) f.panel(-half, half, y, top, 0); }
  if (d < b[3]) r.kit.quad(r.at(b[0], foot, d), r.at(b[1], foot, d), r.at(b[1], front, d), r.at(b[0], front, d), r.at(0, 0, 1).sub(r.at(0, 0, 0)));
}
/** A slab of concrete for a roof. */
function slab(r: Frame, [u0, u1, d0, d1]: Plan, over: number, y: number, thick = 0.22) {
  const b: Plan = [u0 - over, u1 + over, d0 - over, d1 + over];
  r.kit.material = 'concrete';
  for (const k of [0, 1, 2, 3] as const) { const { f, half } = r.face(k, b); f.panel(-half, half, y, y + thick, 0); }
  level(r, b, y + thick); level(r, b, y, DOWN);
}
/** A window in an iron frame that leans out towards its head, closed at its sides. */
function leaning(kit: MeshKit, f: Face, u: number, half: number, y0: number, y1: number, lean: number, detail: Detail) {
  // far off it is a pane on the wall
  const a = 0.03, b = a + (detail === 2 ? 0 : lean), p = (s: number, y: number, e = 0) => f.at(u + s, y, a + (b - a) * (y - y0) / (y1 - y0) + e), out = f.at(0, 0, 1).sub(f.at(0, 0, 0)), way = f.at(1, 0, 0).sub(f.at(0, 0, 0));
  kit.material = 'glass';
  kit.quad(p(-half, y0), p(half, y0), p(half, y1), p(-half, y1), v3(out.x, -0.1, out.z));
  if (detail === 2) return;
  for (const k of [-1, 1]) kit.quad(f.at(u + k * half, y0, 0), p(k * half, y0), p(k * half, y1), f.at(u + k * half, y1, 0), way.clone().multiplyScalar(k));
  kit.material = 'bronze';
  kit.quad(f.at(u - half, y1, 0), f.at(u + half, y1, 0), p(half, y1), p(-half, y1), UP);
  kit.quad(f.at(u - half, y0, 0), f.at(u + half, y0, 0), p(half, y0), p(-half, y0), DOWN);
  const bar = (s0: number, h0: number, s1: number, h1: number, w = 0.07) => kit.beam(p(s0, h0, 0.02), p(s1, h1, 0.02), w, w, out);
  for (const y of [y0 + 0.03, y1 - 0.03]) bar(-half, y, half, y);
  if (detail) return;
  for (const s of [-half, half]) bar(s, y0, s, y1);
  // three panes, the middle one parted by a leaf that opens
  const t = half / 3, m = y0 + (y1 - y0) * 0.42;
  for (const s of [-t, t]) bar(s, y0, s, y1, 0.05);
  for (const y of [m, m + (y1 - y0) * 0.34]) bar(-t, y, t, y, 0.05);
}
/** White, a slab for its roof, a wide window to the street and one at each side. `sill`, `roof`: over the sea. */
function cabin(r: Frame, b: Plan, front: number, foot: number, sill: number, roof: number, detail: Detail, sides: readonly (0 | 1 | 2 | 3)[], lean: number, over: number) {
  shaft(r, b, front, foot, roof, 'white');
  if (front > foot) level(r, b, front, DOWN);
  for (const k of sides) { const { f, half } = r.face(k, b), w = Math.min(half - 0.12, 1.3); leaning(r.kit, f, 0, w, sill, roof - 0.08, lean, detail); }
  slab(r, b, over, roof);
}
/** The round turret at a corner of the inner wall: on the plan of 1898, as it was seen until June 2020. */
function turret(r: Frame, size: number, top: number, up: number, year: number, detail: Detail) {
  const R = size / 2, n = [16, 10, 6][detail], ring = (q: number, y: number) => Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * (i + 0.5) / n; return r.at(Math.cos(a) * q, y, Math.sin(a) * q); }), hub = (y: number) => r.at(0, y, 0), { kit } = r;
  const wall = year >= 1945 ? 'white' : 'plaster', foot = r.low([-R, R, -R, R]), sleeve = (q0: number, y0: number, q1: number, y1: number) => {
    const a = ring(q0, y0), b = ring(q1, y1);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, out = a[i].clone().add(a[j]).multiplyScalar(0.5).sub(hub(y0)); if (q0 > q1 + 0.01) out.y += 1; else if (q1 > q0 + 0.01) out.y -= 1; kit.quad(a[i], a[j], b[j], b[i], out); }
  };
  kit.material = wall; sleeve(R - 0.25, foot, R - 0.25, top - 0.55); sleeve(R - 0.25, top - 0.55, R, top - 0.1); sleeve(R, top - 0.1, R, top + up - 0.15);
  kit.material = 'concrete'; sleeve(R + 0.12, top + up - 0.15, R + 0.12, top + up); kit.fan(ring(R + 0.12, top + up), UP); kit.fan(ring(R + 0.12, top + up - 0.15), DOWN);
  if (detail === 2) return;
  // a window in every other side
  kit.material = 'glass';
  const a = ring(R + 0.02, top + up - 0.95), b = ring(R + 0.02, top + up - 0.3);
  for (let i = 0; i < n; i += detail ? 1 : 2) { const j = (i + 1) % n, out = a[i].clone().add(a[j]).multiplyScalar(0.5).sub(hub(top + up - 0.95)); kit.quad(a[i], a[j], b[j], b[i], out); }
}
/** Of light panels on a plastered foot, with a sheet roof that falls towards the yard. */
function booth(r: Frame, size: number, up: number, wall: number, detail: Detail) {
  const { kit, at } = r, h = size / 2, out = 0.4, rear = -2.3, b: Plan = [-h, h, rear, out], p: Plan = [-h + 0.08, h - 0.08, -0.9, 0.03], y0 = wall + 0.95, sill = wall + 2.55, head = wall + 3.6, high = wall + up, drop = 0.45, foot = r.low(b);
  const roofAt = (d: number) => high - drop * (out - d) / (out - rear);
  shaft(r, p, wall - 0.5, wall - 0.5, y0, 'limeOld'); level(r, p, wall - 0.5, DOWN);
  kit.material = 'white';
  for (const k of [0, 2] as const) { const { f, half } = r.face(k, b); f.panel(-half, half, k ? foot : y0, roofAt(k ? rear : out), 0); }
  // its sides go down to the walk only behind the wall
  for (const k of [-1, 1]) { const u = k * h, n = at(k, 0, 0).sub(at(0, 0, 0)); kit.quad(at(u, y0, out), at(u, y0, -0.9), at(u, roofAt(-0.9), -0.9), at(u, roofAt(out), out), n); kit.quad(at(u, foot, -0.9), at(u, foot, rear), at(u, roofAt(rear), rear), at(u, roofAt(-0.9), -0.9), n); }
  kit.quad(at(-h, foot, -0.9), at(h, foot, -0.9), at(h, y0, -0.9), at(-h, y0, -0.9), at(0, 0, 1).sub(at(0, 0, 0)));
  level(r, [-h, h, -0.9, out], y0, DOWN);
  // the roof
  const e = [-h - 0.4, h + 0.4] as const, d1 = out + 0.55, d0 = rear - 0.15, t = 0.12, q = (u: number, d: number, more: number) => at(u, roofAt(d) + more, d);
  kit.material = 'concrete';
  kit.quad(q(e[0], d0, t), q(e[1], d0, t), q(e[1], d1, t), q(e[0], d1, t), UP); kit.quad(q(e[0], d0, 0), q(e[1], d0, 0), q(e[1], d1, 0), q(e[0], d1, 0), DOWN);
  for (const [d, s] of [[d1, 1], [d0, -1]] as const) kit.quad(q(e[0], d, 0), q(e[1], d, 0), q(e[1], d, t), q(e[0], d, t), at(0, 0, s).sub(at(0, 0, 0)));
  for (const [u, s] of [[e[0], -1], [e[1], 1]] as const) kit.quad(q(u, d0, 0), q(u, d1, 0), q(u, d1, t), q(u, d0, t), at(s, 0, 0).sub(at(0, 0, 0)));
  // two panes on each side
  for (const k of [0, 1, 2, 3] as const) {
    const { f, half } = r.face(k, b), top = Math.min(head, roofAt(rear) - 0.12), w = half - 0.1;
    kit.material = 'glass'; f.panel(-w, w, sill, top, 0.02);
    if (detail === 2) continue;
    kit.material = 'white'; f.block(-0.05, 0.05, sill, top, 0.02, 0.05);
    if (detail) continue;
    kit.material = 'concrete'; f.block(-half, half, sill - 0.06, sill, 0, 0.04); f.panel(-0.012, 0.012, y0 + 0.05, sill - 0.06, 0.01);
  }
}

/** A watch post of the kind its tower names, where it stands on a dressed wall; `up`: how high its roof is over the wall's top. */
export function watchPost(kit: MeshKit, c: Dressed, t: Tower, ground: Ground, detail: Detail, year: number) {
  const { s, away } = c.path.nearest(t.at), panels = c.wall.dress === 'panels', T = c.wall.thick, wall = panels ? c.land(s, 0) + c.wall.height : topOf(c)(s), h = t.size / 2, roof = wall + t.up;
  // at a corner the axes are those of the length that goes on from there
  const corner = t.post === 'twin' ? s + 1 : s, o = c.out(corner), [x, z] = c.off(s, 0), r = frameOf(kit, x, z, o, ground);
  if (t.post === 'turret') { const q = c.out(s), [a, b] = c.off(s, -0.45); return turret(frameOf(kit, a, b, q, ground), t.size, wall, t.up, year, detail); }
  if (t.post === 'booth') return booth(r, t.size, t.up, wall, detail);
  if (t.post === 'twin') {
    // the outer corner of the upper one stands over the wall's own corner
    const back = c.out(Math.max(0, s - 1)), k = back.x * o.z - back.z * o.x < 0 ? -1 : 1, plan = (a: number, w: number): Plan => k > 0 ? [a - w, a, a - w, a] : [-a, w - a, a - w, a];
    const low = plan(-0.7, t.size + 0.5), high = plan(0.35, t.size);
    cabin(r, low, r.low(low), r.low(low), wall + 0.9, wall + 2.5, detail, [0, 1, 2, 3], 0, 0.7);
    return cabin(r, high, wall + 0.85, wall + 0.85, roof - 1.45, roof, detail, [0, 1, 2, 3], 0, 0.7);
  }
  const beside = away > c.wall.thick + 0.5, front = beside ? -T - 0.03 : 0.12, b: Plan = [-h, h, front - t.size, front], foot = r.low(b);
  cabin(r, b, beside ? foot : panels ? c.land(s, 0) + 1.45 : wall - 1.05, foot, roof - (panels ? 1.65 : 1.9), roof, detail, beside ? [1, 2, 3] : [0, 1, 3], 0.25, 0.5);
}
