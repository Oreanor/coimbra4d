import { turned, type Profile } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { bedOf, drape } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { behindWalls, BENCHES, CARPET, HEDGES, HUT, INNER, KIOSK, LAMPS, LAWNS, OVAL, PALM, PALM_LAWN, PEDESTALS, POND, QUAY_BEDS, QUAY_BENCHES, QUAY_KERB, QUAY_LAMPS, ROSETTE, ROUND } from './cityParkPlan.ts';
import { facade, v3, type MeshKit } from './modernParts.ts';

// The city park between Avenida Navarro and the river as it was about 1934: its lawns, hedges, beds of flowers, pond, lamps and kiosk. What stood where is off
// the plan (cityParkPlan.ts); how it looked off portugal-864 (a flood of the thirties), portugal-560 and commons-203. Its walks are the square
// 'parque-da-cidade-1926' and '-1954' of data/streets.json, its trees are in data/greens.json. The entry's frame is turned so that its axes are those of the town.

const UP = v3(0, 1, 0), WALKS = { id: 'parque-da-cidade-1926', kind: 'square', width: 0, line: [], from: 1926, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
const QUAY_WALKS = { ...WALKS, id: 'jardim-navarro-1888' };
type Y = (x: number, z: number) => number;
export const round = ([x, z]: P, r: number, n: number, turn = 0): P[] => Array.from({ length: n }, (_, i) => { const a = turn + i / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const outward = (ring: readonly P[]) => ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;

/** The sides of a slab with this outline, `deep` down from its top. */
export function skirt(kit: MeshKit, ring: readonly P[], y: Y, deep: number, step: number) {
  const k = outward(ring);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / step)), out = v3((b[1] - a[1]) * k, 0, -(b[0] - a[0]) * k);
    for (let j = 0; j < n; j++) { const [p, q] = [j / n, (j + 1) / n].map((t): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), [u, w] = [y(...p), y(...q)]; kit.quad(v3(p[0], u - deep, p[1]), v3(q[0], w - deep, q[1]), v3(q[0], w, q[1]), v3(p[0], u, p[1]), out); }
  }
}
/** A clipped hedge or a rim of stone along a line: `half` its breadth, `h` over the ground. */
export function wallOf(kit: MeshKit, line: readonly P[], y: Y, half: number, h: number, closed = false) {
  const n = line.length, at = (i: number) => line[(i + n) % n], edge = line.map((p, i) => {
    const a = closed || i ? at(i - 1) : p, b = closed || i < n - 1 ? at(i + 1) : p, d = [[p[0] - a[0], p[1] - a[1]], [b[0] - p[0], b[1] - p[1]]].map(([x, z]) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; });
    const x = d[0][0] + d[1][0], z = d[0][1] + d[1][1], l = Math.hypot(x, z) || 1, m = half / Math.max(0.5, l / (closed || (i && i < n - 1) ? 2 : 1)), o = [-z / l * m, x / l * m], g = y(...p);
    return [v3(p[0] - o[0], g, p[1] - o[1]), v3(p[0] + o[0], g, p[1] + o[1])];
  });
  const up = (p: ReturnType<typeof v3>, d: number) => v3(p.x, p.y + d, p.z);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b] = edge[i], [c, d] = edge[(i + 1) % n], out = b.clone().sub(a).setY(0);
    kit.quad(up(a, h), up(c, h), up(d, h), up(b, h), UP); kit.quad(up(b, -0.3), up(d, -0.3), up(d, h), up(b, h), out); kit.quad(up(a, -0.3), up(c, -0.3), up(c, h), up(a, h), out.clone().negate());
  }
  if (!closed) for (const [e, o] of [[0, 1], [n - 1, n - 2]]) { const [a, b] = edge[e]; kit.quad(up(a, -0.3), up(b, -0.3), up(b, h), up(a, h), v3(line[e][0] - line[o][0], 0, line[e][1] - line[o][1])); }
}

/** A carpet of flowers on a low mound: a ring of hedge, wings of pale strokes, and the shield with its bars (with `arms`, those of the town: the postcards delcampe-2515687205, 2654186981, 1503859666) in the middle, head away from (`c`, `s`). */
function carpet(kit: MeshKit, [x, z]: P, long: number, wide: number, way: number, y: Y, detail: Detail, arms = false) {
  const c = Math.cos(way), s = Math.sin(way), N = detail ? 14 : 36, rise = 0.42, rim = Array.from({ length: 24 }, (_, i) => { const a = i / 12 * Math.PI, [u, v] = [Math.cos(a), Math.sin(a)]; return [u, v, y(x + c * u * long - s * v * wide, z + s * u * long + c * v * wide)]; });
  // (one plane over the lawn at its edge: a mound that bent with the land would let the grass through)
  const [mean, du, dv] = [0, 1, 2].map((k) => rim.reduce((sum, p) => sum + p[2] * (k ? p[k - 1] * 2 : 1), 0) / rim.length), lift = Math.max(y(x, z) - mean - rise + 0.1, ...rim.map(([u, v, h]) => h - mean - du * u - dv * v)), base = (u: number, v: number) => mean + du * u + dv * v + lift;
  const top = (u: number, v: number) => base(u, v) + rise * (1 - Math.min(1, u * u + v * v)), at = (u: number, v: number, over = 0) => v3(x + c * u * long - s * v * wide, top(u, v) + over, z + s * u * long + c * v * wide);
  const ring = (r0: number, r1: number, over: number, a0 = 0, a1 = Math.PI * 2, n = N) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => a0 + (a1 - a0) * k / n), p = (r: number, t: number) => at(r * Math.cos(t), r * Math.sin(t), over); if (r0 > 0) kit.quad(p(r0, a), p(r1, a), p(r1, b), p(r0, b), UP); else kit.tri(p(0, 0), p(r1, a), p(r1, b), UP); } };
  kit.material = 'hedge'; ring(0.55, 1, 0.02); ring(0, 0.55, 0.02);
  if (detail === 2) return;
  // the hedge at its edge
  const hedge = Array.from({ length: N }, (_, i): P => { const a = i / N * Math.PI * 2, p = at(Math.cos(a), Math.sin(a)); return [p.x, p.z]; }); wallOf(kit, hedge, (px, pz) => base((c * (px - x) + s * (pz - z)) / long, (c * (pz - z) - s * (px - x)) / wide), 0.16, 0.24, true);
  kit.material = 'leaf'; ring(0.84, 0.9, 0.04); ring(0.56, 0.61, 0.045, 0.42 * Math.PI, 1.58 * Math.PI, N / 2); ring(0.56, 0.61, 0.045, -0.36 * Math.PI, 0.36 * Math.PI, N / 2);
  if (detail) return;
  // strokes in the wings
  for (const k of [-1, 1]) for (let i = 0; i < 11; i++) { const a = k * (0.32 + i * 0.036) * Math.PI, w = 0.012; const p = (r: number, d: number) => at(r * Math.cos(a + d), r * Math.sin(a + d), 0.05); kit.quad(p(0.64, -w), p(0.8, -w * 0.8), p(0.8, w * 0.8), p(0.64, w), UP); }
  // the shield: a straight head, a round foot; five bars across it
  const half = 0.36, foot = Array.from({ length: 11 }, (_, i): P => { const a = Math.PI * (i / 10 - 0.5); return [0.02 + 0.36 * Math.cos(a), half * Math.sin(a)]; }), shield: P[] = [[-0.34, -half], ...foot, [-0.34, half]];
  const inner = shield.map(([u, v]): P => [u * 0.84 + 0.002, v * 0.84]);
  if (arms) {
    // the arms of the town in flowers, in few large patches: seen from its foot, `r` to the right and `t` up
    const spot = (r: number, t: number, over: number) => at(-t, -r, over), patch = (pts: readonly P[], over = 0.065) => kit.fan(pts.map(([r, t]) => spot(r, t, over)), UP);
    const stroke = (pts: readonly P[], w: readonly number[]) => { const e = pts.map(([r, t], i) => { const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = (w[i] ?? w[w.length - 1]) / 2, n = [-(b[1] - a[1]) / l * h, (b[0] - a[0]) / l * h]; return [[r + n[0], t + n[1]], [r - n[0], t - n[1]]] as const; }); for (let i = 0; i + 1 < e.length; i++) patch([e[i][0], e[i][1], e[i + 1][1], e[i + 1][0]].map(([r, t]): P => [r, t])); };
    kit.material = 'red'; ring(0.62, 0.82, 0.035); for (let i = 0; i < inner.length; i++) kit.tri(at(0, 0, 0.058), at(...inner[i], 0.058), at(...inner[(i + 1) % inner.length], 0.058), UP);
    kit.material = 'limePrimrose'; for (let i = 0; i < shield.length; i++) { const j = (i + 1) % shield.length; kit.quad(at(...shield[i], 0.06), at(...shield[j], 0.06), at(...inner[j], 0.06), at(...inner[i], 0.06), UP); }
    // the cup, the lion on the right of it, the star under the shield
    patch([[-0.1, 0.03], [0.1, 0.03], [0.05, -0.08], [-0.05, -0.08]]); patch([[-0.018, -0.08], [0.018, -0.08], [0.018, -0.17], [-0.018, -0.17]]); patch([[-0.018, -0.17], [0.018, -0.17], [0.07, -0.23], [-0.07, -0.23]]);
    stroke([[0.13, -0.2], [0.17, -0.08], [0.2, 0.04], [0.17, 0.12], [0.12, 0.13]], [0.04, 0.07, 0.07, 0.08, 0.05]); stroke([[0.17, -0.09], [0.24, -0.06], [0.25, 0.03], [0.28, 0.09]], [0.03, 0.025]); stroke([[0.18, 0.04], [0.12, 0.07]], [0.04]);
    for (let i = 0; i < 6; i++) { const a = Math.PI * (i / 3 + 0.5), q = (t: number, l: number): P => [l * Math.cos(t), -0.7 + l * Math.sin(t)]; patch([[0, -0.7], q(a - Math.PI / 6, 0.06), q(a, 0.13), q(a + Math.PI / 6, 0.06)], 0.06); }
    // the dragon on the left, the lady in the cup, the heads with crowns
    kit.material = 'leaf'; stroke([[-0.08, -0.2], [-0.16, -0.21], [-0.2, -0.13], [-0.15, -0.05], [-0.19, 0.04], [-0.17, 0.11], [-0.11, 0.12]], [0.025, 0.05, 0.07, 0.08, 0.07, 0.06, 0.05]); patch([[-0.17, 0.02], [-0.19, -0.06], [-0.28, 0.06]]);
    kit.material = 'white'; patch([[-0.045, 0.035], [0.045, 0.035], [0.025, 0.13], [-0.025, 0.13]]); patch([[-0.022, 0.135], [0.022, 0.135], [0.026, 0.18], [-0.026, 0.18]]);
    for (const q of [-0.19, 0, 0.19]) patch([[q - 0.045, 0.2], [q + 0.045, 0.2], [q + 0.06, 0.265], [q - 0.06, 0.265]]);
    return;
  }
  kit.material = 'rose'; for (let i = 0; i < shield.length; i++) { const j = (i + 1) % shield.length; kit.quad(at(...shield[i], 0.055), at(...shield[j], 0.055), at(...inner[j], 0.055), at(...inner[i], 0.055), UP); }
  for (let i = 0; i < 5; i++) { const v = (i - 2) * 0.115, end = 0.02 + 0.3 * Math.sqrt(Math.max(0, 1 - (v / 0.32) ** 2)), w = 0.026; kit.material = i % 2 ? 'leaf' : 'brickRed'; kit.quad(at(-0.27, v - w, 0.06), at(end - 0.03, v - w, 0.06), at(end - 0.03, v + w, 0.06), at(-0.27, v + w, 0.06), UP); }
}
/** The other round bed: a ring of twelve small round ones and a clipped bush in the middle. */
function rosette(kit: MeshKit, [x, z]: P, y: Y, detail: Detail) {
  const g = y(x, z), disc = (p: P, r: number, h: number, n: number) => { const low = Math.max(...round(p, r, 6).map((q) => y(...q))); turned(kit, p[0], p[1], [[r, low - 0.3], [r * 0.96, low + h * 0.6], [r * 0.5, low + h]], n); };
  kit.material = 'hedge'; wallOf(kit, round([x, z], 5, detail ? 12 : 30), y, 0.16, 0.24, true);
  if (detail === 2) return;
  for (const [i, p] of round([x, z], 7.7, 12, 0.2).entries()) { kit.material = i % 2 ? 'rose' : 'leaf'; disc(p, 0.95, 0.22, detail ? 5 : 10); }
  kit.material = 'brickRed'; disc([x, z], 3.2, 0.24, detail ? 8 : 20); kit.material = 'leaf'; disc([x, z], 2.1, 0.34, detail ? 8 : 20);
  kit.material = 'hedge'; turned(kit, x, z, [[0.7, g + 0.2], [0.95, g + 0.9], [0.75, g + 1.6], [0.1, g + 2]], detail ? 5 : 10);
}
/** A lamp of about 3 m: a slim post on a thicker foot, a globe of milk glass (portugal-864, commons-203). */
function lamp(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  kit.material = 'concrete'; turned(kit, x, z, detail ? [[0.07, y - 0.2], [0.05, y + 2.75]] : [[0.13, y - 0.2], [0.13, y + 0.5], [0.075, y + 0.62], [0.055, y + 2.62], [0.12, y + 2.75]], detail ? 3 : 6);
  kit.material = 'white'; turned(kit, x, z, detail ? [[0.05, y + 2.75], [0.24, y + 2.98], [0, y + 3.22]] : [[0.1, y + 2.75], [0.22, y + 2.86], [0.26, y + 3], [0.19, y + 3.17], [0, y + 3.26]], detail ? 4 : 8);
}
/** A bench of slats on two iron frames. */
export function bench(kit: MeshKit, [x, z, nx, nz]: readonly [number, number, number, number], y: number) {
  // (a bench stands free, so each bar has its back too)
  const f = facade(kit, x, z, nx, nz), g = facade(kit, x, z, -nx, -nz), bar = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => { f.block(u0, u1, y + y0, y + y1, d0, d1); g.panel(-u1, -u0, y + y0, y + y1, -d0); };
  kit.material = 'iron'; for (const u of [-0.72, 0.72]) { bar(u - 0.03, u + 0.03, -0.1, 0.42, -0.24, 0.22); bar(u - 0.03, u + 0.03, 0.42, 0.84, -0.3, -0.24); }
  kit.material = 'timber'; bar(-0.95, 0.95, 0.42, 0.46, -0.22, 0); bar(-0.95, 0.95, 0.42, 0.46, 0.03, 0.25); for (const h of [0.55, 0.72]) bar(-0.95, 0.95, h, h + 0.12, -0.24, -0.2);
}
/** The palm's box: a square of dressed stone with a cornice and a dark recess in each side. */
function palmBox(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  const H = 1.2, turn = Math.atan2(-0.8, -0.6);
  for (let k = 0; k < 4; k++) {
    const a = turn + k * Math.PI / 2, f = facade(kit, x + Math.cos(a) * H, z + Math.sin(a) * H, Math.cos(a), Math.sin(a));
    kit.material = 'stone'; f.panel(-H, H, y - 0.2, y + 1.15, 0);
    if (detail === 2) continue;
    f.block(-H - 0.12, H + 0.12, y + 1.0, y + 1.18, 0, 0.12); f.block(-H - 0.06, H + 0.06, y - 0.2, y + 0.16, 0, 0.06);
    if (!detail) { kit.material = 'dark'; f.panel(-0.42, 0.42, y + 0.34, y + 0.86, 0.01); }
  }
  kit.material = 'bedEarth'; kit.fan(round([x, z], H * Math.SQRT2, 4, turn + Math.PI / 4).map(([u, v]) => v3(u, y + 1.14, v)), UP);
}
/**
 * The eight-sided kiosk: a foot of stone, a drum with a wide window over a counter in every other side, a broad eave, a bell of a roof with a ball.
 * Only its outline is known (the plans of 1926 and 1934); its shape is taken from the kiosk that stood on Largo das Ameias (delcampe-1698937063), its colours are a guess.
 */
function kiosk(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  const R = 2.45, T = Math.PI / 8, n = 8, a0 = R * Math.cos(T), half = R * Math.sin(T), top = 3.05;
  for (let k = 0; k < n; k++) {
    const a = k * Math.PI / 4, f = facade(kit, x + Math.cos(a) * a0, z + Math.sin(a) * a0, Math.cos(a), Math.sin(a)), door = k === 6;
    kit.material = 'white'; f.panel(-half, half, y - 0.4, y + top, 0);
    if (detail === 2) continue;
    kit.material = 'stone'; f.block(-half - 0.03, half + 0.03, y - 0.4, y + 0.38, 0, 0.07);
    const u = half - 0.24, lo = door ? 0.38 : 1.1, hi = 2.55;
    kit.material = door ? 'doorGreen' : 'glass'; f.panel(-u, u, y + lo, y + hi, 0.02);
    if (detail) continue;
    kit.material = 'doorGreen';
    for (const e of [-u, u]) f.block(e - 0.05, e + 0.05, y + lo, y + hi, 0, 0.05); f.block(-u, u, y + hi, y + hi + 0.1, 0, 0.06);
    if (door) { kit.material = 'glass'; f.panel(-u + 0.16, u - 0.16, y + 1.5, y + hi - 0.14, 0.035); }
    else { f.block(-u - 0.08, u + 0.08, y + lo - 0.08, y + lo, 0, 0.26); f.block(-0.025, 0.025, y + lo, y + hi, 0, 0.05); f.panel(-u, u, y + 2.1, y + 2.15, 0.045); f.block(-u, u, y + 0.5, y + 0.96, 0, 0.03); }
    // a pilaster on the corner
    kit.material = 'white'; f.block(half - 0.12, half + 0.02, y + 0.38, y + top - 0.2, 0, 0.05); f.block(-half - 0.02, -half + 0.12, y + 0.38, y + top - 0.2, 0, 0.05);
  }
  const roof: Profile = [[3.25, y + 3.0], [3.27, y + 3.08], [2.2, y + 3.42], [2.05, y + 3.5], [2.05, y + 3.68], [2.14, y + 3.72], [1.98, y + 4.18], [1.6, y + 4.66], [1.02, y + 5.02], [0.42, y + 5.24], [0.2, y + 5.42]];
  kit.material = 'lead'; turned(kit, x, z, detail ? roof.filter((_, i) => i % 2 === 1) : roof, n, T);
  if (detail === 2) return;
  kit.material = 'timber'; const eave = detail ? roof[1] : roof[0]; kit.fan(round([x, z], eave[0], n, T).map(([u, v]) => v3(u, eave[1], v)), v3(0, -1, 0));
  if (detail) return;
  kit.material = 'doorGreen'; for (const [i, a] of round([x, z], 3.23, n, T).entries()) { const b = round([x, z], 3.23, n, T)[(i + 1) % n], m = [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z]; kit.quad(v3(a[0], y + 2.84, a[1]), v3(b[0], y + 2.84, b[1]), v3(b[0], y + 3.04, b[1]), v3(a[0], y + 3.04, a[1]), v3(m[0], 0, m[1])); }
  kit.material = 'iron'; turned(kit, x, z, [[0.05, y + 5.4], [0.05, y + 5.6], [0.13, y + 5.7], [0.13, y + 5.8], [0.03, y + 5.9], [0, y + 6.3]], 6);
}
/** The small building of 4 m beside the waterworks, gone when the bandstand came: only its outline is known. */
function hut(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  const a = 63 * Math.PI / 180, H = 2, top = 2.7;
  for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2, f = facade(kit, x + Math.cos(b) * H, z + Math.sin(b) * H, Math.cos(b), Math.sin(b)); kit.material = 'plaster'; f.panel(-H, H, y - 0.4, y + top, 0); if (detail === 2) continue; if (!k) { kit.material = 'door'; f.panel(-0.45, 0.45, y, y + 2.05, 0.02); } else if (k !== 2) { kit.material = 'glass'; f.panel(-0.4, 0.4, y + 1.1, y + 2, 0.02); } }
  kit.material = 'tile'; const q = round([x, z], (H + 0.3) * Math.SQRT2, 4, a + Math.PI / 4).map(([u, v]) => v3(u, y + top - 0.08, v)), tip = v3(x, y + top + 1, z);
  for (let i = 0; i < 4; i++) kit.tri(q[i], q[(i + 1) % 4], tip, q[i].clone().add(q[(i + 1) % 4]).multiplyScalar(0.5).sub(v3(x, y, z)));
  kit.material = 'timber'; kit.quad(q[0], q[1], q[2], q[3], v3(0, -1, 0));
}

const gardenCityPark: Builder = (kit, it, ground, detail, year) => {
  // (look.part: the lawns; without it all that stands on them and between them)
  const [x0, z0] = it.at, own = <T extends readonly number[]>([x, z, ...rest]: T) => [x - x0, z - z0, ...rest] as unknown as T, c = [4, 8, 20][detail];
  // (the cells of the walks' grid lie in the town's metres)
  const walks: Y = bedOf(ground, liftOf(WALKS, detail), c, undefined, (x, z) => behindWalls(x + x0, z + z0)), over = [0.08, 0.14, 0.34][detail], lawn: Y = (x, z) => walks(x, z) + over;
  if (it.look?.part === 'lawns') {
    // (far off a lawn is its bare outline, with every other corner)
    const lay = (ring: readonly P[]) => { drape(kit, ring, lawn, detail === 2 ? 400 : c, x0, z0); if (!detail) skirt(kit, ring, lawn, over + 0.15, 4); };
    kit.material = 'lawn';
    // (the oval beds by Portagem gave way to the square of 1954: coimbra-46; the last of them, past the edge of that plan, is a guess)
    for (const [name, ring] of Object.entries(LAWNS)) if (year >= 1954 && /^O\d/.test(name)) continue; else if (detail < 2) lay(ring.map(own)); else if (ring.length > 9) lay(ring.filter((_, i) => i % 2 === 0).map(own));
    for (const [p, r, n] of [[CARPET, ROUND, 36], [ROSETTE, ROUND, 36], [PALM, PALM_LAWN, 24]] as const) lay(round(own(p), r, detail ? n / (detail * 3) : n));
    return;
  }
  carpet(kit, own(CARPET), 8.8, 8.8, Math.atan2(48.8, 36.7), lawn, detail, year >= 1954); carpet(kit, own(OVAL.at), OVAL.long, OVAL.wide, OVAL.way + Math.PI, lawn, detail); rosette(kit, own(ROSETTE), lawn, detail);
  const basin = POND.map(own), level = Math.max(...basin.map((p) => lawn(...p)));
  kit.material = 'water'; kit.fan(basin.map(([x, z]) => v3(x, level + 0.06, z)), UP);
  palmBox(kit, own(PALM), lawn(...own(PALM)), detail); kiosk(kit, own(KIOSK), walks(...own(KIOSK)), detail); if (year < 1935) hut(kit, own(HUT), walks(...own(HUT)), detail);
  if (detail === 2) return;
  kit.material = 'stone'; wallOf(kit, basin, () => level, 0.22, 0.2, true);
  kit.material = 'hedge';
  for (const line of HEDGES) wallOf(kit, line.map(own), lawn, 0.42, 1); for (const ring of INNER) wallOf(kit, ring.map(own), lawn, 0.25, 0.45, true);
  for (const p of LAMPS) { const q = own(p); lamp(kit, q, walks(...q), detail); }
  if (detail) return;
  for (const line of HEDGES) { const [x, z] = own(line[0]), y = lawn(x, z); kit.material = 'hedge'; turned(kit, x, z, [[0.62, y + 0.9], [0.66, y + 1.1], [0.1, y + 2.7]], 8); }
  for (const b of BENCHES) { const q = own(b); bench(kit, q, walks(q[0], q[1])); }
  for (const p of PEDESTALS) {
    const q = own(p), y = walks(...q); kit.material = 'stone'; turned(kit, ...q, [[0.72, y - 0.2], [0.72, y + 0.7], [0.82, y + 0.74], [0.82, y + 0.88]], 4, 0.14);
    kit.material = 'leaf'; for (let i = 0; i < 9; i++) { const a = i * 0.698, l = i % 2 ? 0.5 : 0.72, s = v3(-Math.sin(a) * 0.09, 0, Math.cos(a) * 0.09), o = v3(q[0], y + 0.86, q[1]), tip = v3(q[0] + Math.cos(a) * l, y + (i % 2 ? 1.62 : 1.4), q[1] + Math.sin(a) * l); kit.tri(o.clone().add(s), o.clone().sub(s), tip, UP); kit.tri(o.clone().add(s), o.clone().sub(s), tip, v3(0, -1, 0)); }
  }
};
/**
 * The garden round the bandstand while it stood on the quay: six beds of grass inside clipped hedges, a kerb towards the avenue, lamps and benches by the river.
 * The hedges and the kerb are seen on commons-102 (1924), the lamps with globes on gaps1-535.
 */
const gardenQuay: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, own = <T extends readonly number[]>([x, z, ...rest]: T) => [x - x0, z - z0, ...rest] as unknown as T, c = [4, 8, 20][detail];
  const walks: Y = bedOf(ground, liftOf(QUAY_WALKS, detail), c, undefined, (x, z) => behindWalls(x + x0, z + z0)), over = [0.08, 0.14, 0.34][detail], lawn: Y = (x, z) => walks(x, z) + over;
  for (const bed of QUAY_BEDS) {
    const ring = bed.map(own); kit.material = 'lawn'; drape(kit, ring, lawn, c, x0, z0); if (detail < 2) skirt(kit, ring, lawn, over + 0.15, detail ? 12 : 4);
    // (the hedge stands on the edge of the bed, in lengths that go with the land)
    const steps = ring.flatMap((p, i): P[] => { const q = ring[(i + 1) % ring.length], n = detail ? 1 : Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4)); return Array.from({ length: n }, (_, k): P => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
    kit.material = 'hedge'; wallOf(kit, steps, lawn, 0.38, 0.85, true);
  }
  if (detail === 2) return;
  kit.material = 'stone'; wallOf(kit, QUAY_KERB.flatMap((p, i): P[] => { const q = QUAY_KERB[i + 1]; if (!q) return [p]; const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (detail ? 16 : 5))); return Array.from({ length: n }, (_, k): P => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }).map(own), walks, 0.15, 0.13);
  for (const p of QUAY_LAMPS) { const q = own(p); lamp(kit, q, walks(...q), detail); }
  if (!detail) for (const b of QUAY_BENCHES) { const q = own(b); bench(kit, q, walks(q[0], q[1])); }
};
export const CITY_PARK_KINDS: Record<string, Builder> = { gardenCityPark, gardenQuay };
