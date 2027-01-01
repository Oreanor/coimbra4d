import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { P } from './city.ts';
import { wallOf } from './castro479.ts';
import { arc, band, curve, level } from './evenBand.ts';

// The two corners at the Arcos do Jardim end of Rua Alexandre Herculano, ticket 1201: the round bay of nº 2185 and the tiled cap of nº 1977. Both stand today as on the slides arquin-24624 and 24625 of 1951-53;
// the plan of the houses draws the bay as two straight walls. Its circle goes through the three corners of that plan and meets both neighbouring walls square, 2.55 m. The heights are off slide 24625, by the cornice
// at 91.2 m, good to 0.1 m; the order of the parts off the Street View of June 2026. Carving is left as plain swellings. Dossier: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md.

type Wall = ReturnType<typeof wallOf>;
export type Paint = { wall: string; trim: string; door: string };
const RAD = Math.PI / 180;
/** Degrees in the plan from the x axis towards z: the bay begins at the western wall and ends at the eastern one. */
export const BAY = { centre: [483.75, 218.22] as P, r: 2.6, from: 116.8, to: -0.4, door: 67, top: 91.2 } as const;
/** Half breadths and heights over the sea of the door and of the window of two lights under one arch. */
export const DOOR = { half: 0.6, foot: 81.83, spring: 84.94 } as const, PAIR = { half: 0.74, foot: 87.57, spring: 89.33, light: 0.29, apart: 0.37 } as const;

const spot = (deg: number, r: number): P => [BAY.centre[0] + r * Math.cos(deg * RAD), BAY.centre[1] + r * Math.sin(deg * RAD)];
/** A flat stretch across the bay, `half` to either side; it is set where its ends touch the round wall. */
function chord(kit: MeshKit, deg: number, half: number): Wall { const a = Math.asin(half / BAY.r) / RAD; return wallOf(kit, [spot(deg + a, BAY.r), spot(deg - a, BAY.r), spot(deg, 0.5)], 0); }

export function roundBay(kit: MeshKit, detail: number, paint: Paint) {
  const save = kit.material, step = detail > 1 ? 15 : detail ? 9 : 4.5, v = ([x, z]: P, y: number) => new Vector3(x, y, z), up = new Vector3(0, 1, 0), down = new Vector3(0, -1, 0);
  /** A piece of a ring from one angle to another, `out` beyond the wall at its foot and at its top. */
  const ring = (a: number, b: number, y0: number, y1: number, out = 0, high = out) => {
    const n = Math.max(1, Math.ceil((a - b) / step)), lo = BAY.r + out, hi = BAY.r + high;
    for (let k = 0; k < n; k++) {
      const p = a + (b - a) * k / n, q = a + (b - a) * (k + 1) / n, m = (p + q) / 2, face = new Vector3(Math.cos(m * RAD), 0, Math.sin(m * RAD));
      kit.quad(v(spot(p, lo), y0), v(spot(q, lo), y0), v(spot(q, hi), y1), v(spot(p, hi), y1), face);
      if (out || high) { kit.quad(v(spot(p, BAY.r - 0.3), y1), v(spot(q, BAY.r - 0.3), y1), v(spot(q, hi), y1), v(spot(p, hi), y1), up); kit.quad(v(spot(p, BAY.r - 0.02), y0), v(spot(q, BAY.r - 0.02), y0), v(spot(q, lo), y0), v(spot(p, lo), y0), down); }
    }
    if (out || high) for (const [e, s] of [[a, 1], [b, -1]] as const) kit.quad(v(spot(e, BAY.r - 0.3), y0), v(spot(e, lo), y0), v(spot(e, hi), y1), v(spot(e, BAY.r - 0.3), y1), new Vector3(-Math.sin(e * RAD) * s, 0, Math.cos(e * RAD) * s));
  };
  const { from, to, door } = BAY, span = (half: number) => Math.asin(half / BAY.r) / RAD, d = span(DOOR.half), w = span(PAIR.half), all = (y0: number, y1: number, out = 0, high = out) => ring(from, to, y0, y1, out, high);
  const beside = (gap: number, y0: number, y1: number, out = 0) => { ring(from, door + gap, y0, y1, out); ring(door - gap, to, y0, y1, out); };
  const doorTop = DOOR.spring + DOOR.half, pairTop = PAIR.spring + PAIR.half;
  kit.material = paint.wall; ring(from, to, 79.5, DOOR.foot); beside(d, DOOR.foot, doorTop); all(doorTop, PAIR.foot); beside(w, PAIR.foot, pairTop); all(pairTop, BAY.top);
  // the foot, and the step before the door
  kit.material = paint.trim; beside(d + 3, 79.5, 82.1, 0.1); beside(d + 3, 82.1, 82.25, 0.16); ring(door + d + 6, door - d - 6, 79.5, DOOR.foot - 0.02, 0.42); ring(door + d + 11, door - d - 11, 79.5, DOOR.foot - 0.2, 0.75);
  // entablature over the door, the breast under the window, the cornice
  all(85.72, 85.85, 0.08); all(86.4, 86.52, 0.16); all(86.52, 86.66, 0.3); all(87.4, PAIR.foot, 0.13); all(90.2, 90.33, 0.1); all(90.78, 90.95, 0.18, 0.28); all(90.95, BAY.top, 0.4);
  // the door and the two lights, set back in the wall
  const f = chord(kit, door, DOOR.half), n = detail ? 6 : 14, mid = f.l / 2, turn = detail > 1;
  const reveal = (g: Wall, y0: number, y1: number, deep: number) => { kit.material = paint.trim; g.slab(0, 0.06, y0, y1, -deep, 0.01); g.slab(g.l - 0.06, g.l, y0, y1, -deep, 0.01); };
  const crown = (g: Wall, half: number, spring: number, top: number) => { const bow = arc(g.l / 2, spring, half, Math.PI, 0, n); kit.material = paint.wall; band(kit, g, bow, level(bow, top + 0.01), -0.2, 0); };
  crown(f, DOOR.half - 0.02, DOOR.spring, doorTop); reveal(f, DOOR.foot, DOOR.spring, 0.22);
  kit.material = paint.door; f.panel(0.04, f.l - 0.04, DOOR.foot, DOOR.spring, -0.2); kit.material = 'dark'; f.panel(0.02, f.l - 0.02, DOOR.spring, doorTop, -0.2);
  if (!turn) {
    kit.material = paint.door; f.block(0.04, f.l - 0.04, DOOR.spring - 0.06, DOOR.spring + 0.05, -0.2, -0.13); f.block(mid - 0.03, mid + 0.03, DOOR.foot, DOOR.spring, -0.2, -0.16);
    for (const s of [-1, 1]) for (const [y0, y1] of [[0.25, 0.9], [1.1, 2.0], [2.2, 2.95]] as const) { const u = mid + s * 0.26; f.block(u - 0.16, u + 0.16, DOOR.foot + y0, DOOR.foot + y1, -0.2, -0.175); }
    kit.material = 'iron'; for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { const c = Math.sin(a), s = Math.cos(a), e = 0.014, r = DOOR.half - 0.03; band(kit, f, [[mid - e * s, DOOR.spring + 0.05 - e * c], [mid + c * r - e * s, DOOR.spring + s * r + e * c]], [[mid + e * s, DOOR.spring + 0.05 + e * c], [mid + c * r + e * s, DOOR.spring + s * r - e * c]], -0.19, -0.165); }
    // the ring of stones round the arch and its key
    kit.material = paint.trim; band(kit, f, arc(mid, DOOR.spring, DOOR.half, Math.PI, 0, n), arc(mid, DOOR.spring, DOOR.half + 0.17, Math.PI, 0, n), -0.02, 0.1);
    for (const s of [-1, 1]) f.block(mid + s * (DOOR.half + 0.085) - 0.085, mid + s * (DOOR.half + 0.085) + 0.085, DOOR.foot, DOOR.spring, -0.06, 0.1); f.block(mid - 0.1, mid + 0.1, doorTop - 0.04, doorTop + 0.2, 0, 0.17);
  }
  const g = chord(kit, door, PAIR.half), c = g.l / 2, R = PAIR.half - 0.03; crown(g, R, PAIR.spring, pairTop); reveal(g, PAIR.foot, PAIR.spring, 0.2);
  kit.material = 'glass'; g.panel(0.02, g.l - 0.02, PAIR.foot, pairTop, -0.19);
  const light = (u: number) => { for (const s of [-1, 1]) { const x = u - c - s * PAIR.apart; if (Math.abs(x) < PAIR.light) return PAIR.spring + Math.sqrt(PAIR.light ** 2 - x * x); } return PAIR.spring - 0.08; }, bow = (u: number) => PAIR.spring + Math.sqrt(Math.max(0.0001, R * R - (u - c) ** 2)), m = detail ? 12 : 32;
  kit.material = paint.trim; band(kit, g, curve(c - R, c + R, m, (u) => Math.min(light(u), bow(u) - 0.01)), curve(c - R, c + R, m, bow), -0.15, -0.05);
  g.slab(c - 0.09, c + 0.09, PAIR.foot, PAIR.spring, -0.16, -0.03); for (const s of [-1, 1]) g.slab(c + s * (R - 0.02) - 0.05, c + s * (R - 0.02) + 0.05, PAIR.foot, PAIR.spring, -0.16, -0.04);
  if (!turn) {
    band(kit, g, arc(c, PAIR.spring, PAIR.half, Math.PI, 0, n), arc(c, PAIR.spring, PAIR.half + 0.14, Math.PI, 0, n), -0.02, 0.09); for (const u of [c - 0.14, c - R - 0.03, c + R - 0.21]) g.slab(u, u + 0.24, PAIR.spring - 0.12, PAIR.spring, -0.16, 0);
    // the eye over the two lights
    kit.material = 'dark'; band(kit, g, arc(c, PAIR.spring + 0.45, 0.115, Math.PI, 2 * Math.PI, 10), arc(c, PAIR.spring + 0.45, 0.115, Math.PI, 0, 10), -0.06, -0.04);
    kit.material = 'white'; for (const s of [-1, 1]) { const u = c + s * PAIR.apart; for (const x of [u - PAIR.light, u + PAIR.light - 0.05]) g.block(x, x + 0.05, PAIR.foot, PAIR.spring, -0.19, -0.16); for (const y of [PAIR.foot, PAIR.spring - 0.06]) g.block(u - PAIR.light, u + PAIR.light, y, y + 0.06, -0.19, -0.155); }
  }
  if (!turn) {
    // pilasters at the ends and on both sides of the openings, with plain swellings for their heads
    for (const at of [from - 4, door + 31, door - 31, to + 4]) for (const [y0, y1] of [[82.25, 85.72], [PAIR.foot, 90.2]] as const) { kit.material = paint.trim; ring(at + 3.6, at - 3.6, y0, y1, 0.07); ring(at + 4.4, at - 4.4, y1 - 0.34, y1, 0.09, 0.16); ring(at + 4.4, at - 4.4, y0, y0 + 0.16, 0.11); kit.material = paint.wall; if (!detail) ring(at + 1.8, at - 1.8, y0 + 0.3, y1 - 0.5, 0.1); }
    // swags in the friezes
    kit.material = paint.trim; if (!detail) for (const [y, drop] of [[86.3, 0.3], [90.7, 0.25]] as const) for (let k = 0; k < 6; k++) { const a = from - 10 - k * (from - to - 20) / 5, s = chord(kit, a, 0.34), x = s.l / 2, low = curve(x - 0.3, x + 0.3, 8, (u) => y - drop * (1 - ((u - x) / 0.3) ** 2)); band(kit, s, low, low.map(([u, h]) => [u, h + 0.1] as const), 0, 0.07); }
    // turned balusters in the breast under both lights
    for (const s of [-1, 1]) { const u = c + s * PAIR.apart; kit.material = 'dark'; g.panel(u - 0.3, u + 0.3, 86.8, 87.36, 0.065 - 0.04); kit.material = paint.trim; for (let k = 0; k < 4; k++) { const x = u - 0.225 + k * 0.15; g.block(x - 0.04, x + 0.04, 86.78, 87.38, 0.02, 0.1); if (!detail) g.block(x - 0.055, x + 0.055, 86.92, 87.1, 0.02, 0.115); } }
  }
  // the balustrade round the top: a foot, a rail, piers and turned balusters between them
  kit.material = paint.trim; all(BAY.top, 91.4, 0.16); all(92.16, 92.3, 0.16); const piers = [from - 3, from - 31, (from + to) / 2, to + 31, to + 3];
  for (const at of piers) ring(at + 3.4, at - 3.4, 91.4, 92.16, 0.12);
  if (turn) ring(from, to, 91.4, 92.16, 0.02); else for (let k = 1; k < piers.length; k++) { const a = piers[k - 1] - 3.4, b = piers[k] + 3.4, count = 4; for (let i = 0; i < count; i++) { const p = spot(a + (b - a) * (i + 0.5) / count, BAY.r - 0.02), r = detail ? 4 : 8, q = (r0: number, r1: number, y0: number, y1: number) => { const one = (s: number, y: number) => Array.from({ length: r }, (_, j) => new Vector3(p[0] + s * Math.cos(j * 2 * Math.PI / r), y, p[1] + s * Math.sin(j * 2 * Math.PI / r))); kit.loft(one(r0, y0), one(r1, y1)); }; q(0.05, 0.09, 91.4, 91.64); q(0.09, 0.045, 91.64, 91.9); q(0.045, 0.07, 91.9, 92.16); } }
  // the floor behind it
  kit.material = 'lead'; const deg = Array.from({ length: 13 }, (_, k) => from + (to - from) * k / 12); kit.fan([v(BAY.centre, 91.24), ...deg.map((a) => v(spot(a, BAY.r), 91.24))], up);
  kit.material = save;
}

/** The cap of nº 1977: four sides of scale tiles over a square as broad as the cut corner, bent to a point; it rises straight from the cornice. Metres along the corner wall, behind it, over the sea. */
export const CAP = { at: 1.93, half: 1.93, foot: 92.75, top: 95.95, eye: { y: 93.5, r: 0.44 } } as const;
/** Half the breadth of the cap at a share of its height: fuller than a parabola, as the slide has its outline. */
export const capHalf = (t: number) => CAP.half * Math.max(0, 1 - t ** 1.5) ** 0.55;
export function tiledCap(kit: MeshKit, f: Wall, detail: number, frame: string) {
  const save = kit.material, n = detail > 1 ? 4 : detail ? 7 : 17, high = CAP.top - CAP.foot, middle = -CAP.half + 0.06, side: P[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]], out: P[] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const at = (k: number, half: number, y: number) => { const [x, z] = f.point(CAP.at + side[k % 4][0] * half, middle + side[k % 4][1] * half); return new Vector3(x, y, z); }, zero = f.point(0), way = (u: number, d: number) => { const [x, z] = f.point(u, d); return new Vector3(x - zero[0], 0, z - zero[1]); };
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, y0 = CAP.foot + high * t0, y1 = CAP.foot + high * t1, lip = detail ? 0 : 0.035, a = capHalf(t0) + lip, b = Math.max(0.03, capHalf(t1));
    for (let k = 0; k < 4; k++) {
      const normal = way(...out[k]).add(new Vector3(0, (a - b) / (y1 - y0), 0)); kit.material = 'tile'; kit.quad(at(k, a, y0), at(k + 1, a, y0), at(k + 1, b, y1), at(k, b, y1), normal);
      if (lip) { kit.material = 'terracottaBrown'; kit.quad(at(k, a - lip, y0), at(k + 1, a - lip, y0), at(k + 1, a, y0), at(k, a, y0), new Vector3(0, -1, 0)); }
      if (!detail) { kit.material = 'terracotta'; kit.beam(at(k, a, y0), at(k, b, y1), 0.15, 0.1, way(...side[k]).add(new Vector3(0, 0.4, 0))); }
    }
  }
  const { y, r } = CAP.eye, m = detail ? 8 : 22, u = CAP.at; kit.material = 'glass'; band(kit, f, arc(u, y, r, Math.PI, 2 * Math.PI, m), arc(u, y, r, Math.PI, 0, m), -0.5, 0.02);
  kit.material = frame; band(kit, f, arc(u, y, r, 0, 2 * Math.PI, 2 * m), arc(u, y, r + 0.13, 0, 2 * Math.PI, 2 * m), -0.5, 0.1);
  if (detail < 2) { kit.material = 'white'; f.block(u - 0.03, u + 0.03, y - r, y + r, 0.02, 0.06); f.block(u - r, u + r, y - 0.03, y + 0.03, 0.02, 0.06); kit.material = 'terracotta'; const [x, z] = f.point(u, middle); kit.box(x, z, CAP.top - 0.05, CAP.top + 0.3, 0.06, 0.06); }
  kit.material = save;
}
