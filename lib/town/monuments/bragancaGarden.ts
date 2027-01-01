import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { bedOf, drape } from '../draped.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The garden before the first Hotel Bragança, by the new station: a wall of rubble along the street as high as a man's chest, a stone pier at its corner, then a low wall with an iron railing towards the
// square, a gate between two tall pillars with urns. Line: the town plan of 1934, 1:1000 (J. Baptista Lopes, in the lines of M. R. Calmeiro, 2015, vol. 2, PDF 95). Heights: a card of after 1931
// (library/coimbra/photos/restosdecoleccao/hotel-braganca/c1931-1950-…), its camera worked out on 24 points of the hotel (1.8 px): the bend of the wall falls on the plan's to 0.1 m, the pier to 0.5 m.
// The second pillar, the far part of the railing and the leaf of the gate: a photograph of 1910-25 from nearly the same place, tied to the first by the pier and the other pillar.
// A guess: what the wall is laid of under its render, and that the gate of 1910-25 was still there. The plants are in data/greens.json, the hotel in lib/town/navarro1934.ts.
// Dossier: sites/coimbra-timeline/dossiers/1934/hotel-braganca-garden.md. In the town's metres.

/** The floor of the hotel over the sea; all heights of the photographs were measured from it. */
export const FLOOR = 21.2;
/** The line of the plan, its outer side: from the far corner of the hotel's front along the street to the bend, to the pier, and along the square to the house in the east. */
export const LINE: readonly P[] = [[-542.5, -19], [-519.5, 5.3], [-512.4, 21.7], [-497.85, 15.17]];
/** The corner of the hotel the wall comes back to. */
export const HOUSE: P = [-540.01, -20.87];
/** Along the square from the pier: the middles of the two pillars of the gate, m. */
export const PILLARS = [5.8, 8.9] as const;
/** Heights over the hotel's floor: top of the wall, of the pier, of the plinth and of the points of the railing; cap of a pillar; its urn. */
export const TOP = { wall: 0.2, pier: 0.28, plinth: -0.6, points: 0.48, base: -0.86, cap: 1.29, urn: 2.24 };
/** The leaf of the gate: how long, and the way it stands open. */
export const LEAF = { long: 2.45, to: [-0.726, -0.688] as P, high: 1.15 };
/** The post of wires that leans by the fence: foot, head over the floor, and where the head stands. */
export const POST = { foot: [-509.45, 21.25] as P, head: [-510.65, 21.5] as P, top: 5.45 };
/** Soil of the garden, and the walk from the steps of the hotel to the gate. */
export const SOIL: P[] = [[-539.9, -20.75], [-542.2, -18.95], [-519.35, 5.15], [-512.2, 21.4], [-498, 15.05], [-501.15, 8.1], [-504.45, 8.8], [-509.57, -3.25], [-512.9, -10], [-516.65, -19.2], [-520.3, -17.6], [-513.3, -9.6], [-522.58, -1.33]];
export const WALK: P[] = [[-516.95, -5.9], [-514.95, -4.45], [-510.2, 1.5], [-505.8, 8.9], [-503.55, 14], [-504.4, 18], [-507, 19.15], [-505.95, 14.3], [-508.2, 9.9], [-512.4, 3.1], [-518, -3.4], [-519.2, -3.9]];
/** The strip between the hotel and the wall, bare and trodden on the photograph of 1948-55; that it was so before is a guess. */
export const STRIP: P[] = [[-541.85, -19.05], [-540.1, -20.6], [-524.2, -2.85], [-522.95, 0.7]];
const UP = v3(0, 1, 0), THICK = 0.42;

type Spot = (p: P) => readonly [x: number, z: number];
/** A stretch of a line: along it, and into the garden. */
const stretch = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { l, e, n: [e[1], -e[0]] as P, at: (s: number, d: number): P => [a[0] + e[0] * s + e[1] * d, a[1] + e[1] * s - e[0] * d] }; };
/** Where a line set `d` into the garden bends. */
const bend = (i: number, d: number): P => {
  const p = LINE[i], one = i ? stretch(LINE[i - 1], p).n : undefined, two = i + 1 < LINE.length ? stretch(p, LINE[i + 1]).n : undefined, m = one && two ? [one[0] + two[0], one[1] + two[1]] : (one ?? two)!, k = one && two ? 2 / (m[0] * m[0] + m[1] * m[1]) : 1;
  return [p[0] + m[0] * k * d, p[1] + m[1] * k * d];
};

/** The garden: soil, walk, walls, railing, gate. */
export const bragancaGarden: Builder = (kit, it, ground, detail) => {
  // (the entry is turned by 180°: its axes run as the town's)
  const floor = FLOOR - (it.floor ?? 0), own: Spot = ([x, z]) => [x - it.at[0], z - it.at[1]], land = (p: P) => ground(...own(p)), at = (p: P, h: number) => { const [x, z] = own(p); return v3(x, h, z); };
  const y = bedOf(ground, 0.05, 2), lay = (ring: readonly P[], up: number) => drape(kit, ring.map((p) => [...own(p)] as P), (x, z) => y(x, z) + up, detail === 2 ? 6 : 2, it.at[0], it.at[1]);
  kit.material = 'lawn'; lay(SOIL, 0); kit.material = 'pathSand'; lay(WALK, 0.035); lay(STRIP, 0.035);

  /** A wall between two lines, from the land to a level top. */
  const wall = (a: P, b: P, a1: P, b1: P, top: number, foot?: number) => {
    const low = (p: P) => foot ?? land(p) - 0.35, o = v3(a[0] - a1[0], 0, a[1] - a1[1]);
    kit.quad(at(a, low(a)), at(b, low(b)), at(b, top), at(a, top), o); kit.quad(at(a1, low(a1)), at(b1, low(b1)), at(b1, top), at(a1, top), o.clone().negate()); kit.quad(at(a, top), at(b, top), at(b1, top), at(a1, top), UP);
  };
  const end = (a: P, a1: P, b: P, top: number, foot?: number) => kit.quad(at(a, foot ?? land(a) - 0.35), at(a1, foot ?? land(a1) - 0.35), at(a1, top), at(a, top), v3(a[0] - b[0], 0, a[1] - b[1]));

  // ── along the street: rubble, a flat coping of stone a hand broader ──
  const high = floor + TOP.wall, cope = 0.11, back = stretch(HOUSE, LINE[0]);
  const runs: [P, P, P, P][] = [[bend(0, 0), bend(1, 0), bend(0, THICK), bend(1, THICK)], [bend(1, 0), bend(2, 0), bend(1, THICK), bend(2, THICK)]];
  kit.material = 'rubbleGrey'; for (const r of runs) wall(...r, high - cope);
  wall(back.at(0, 0), back.at(back.l, 0), back.at(0, THICK), back.at(back.l, THICK), high - cope);
  kit.material = 'stoneOld';
  const lid = (i: number, d: number) => bend(i, d), under = high - cope;
  for (const i of [0, 1]) { const q = [lid(i, -0.06), lid(i + 1, -0.06), lid(i, THICK + 0.06), lid(i + 1, THICK + 0.06)] as const; wall(...q, high, under); if (!detail) kit.quad(at(q[0], under), at(q[1], under), at(runs[i][1], under), at(runs[i][0], under), v3(0, -1, 0)); }
  { const q = [back.at(0, -0.06), back.at(back.l + 0.03, -0.06), back.at(0, THICK + 0.06), back.at(back.l - 0.1, THICK + 0.06)] as const; wall(...q, high + 0.004, under); end(q[1], q[3], q[0], high + 0.004, under); }

  // ── along the square ──
  const f = stretch(LINE[2], LINE[3]), block = (s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, lidOn = true) => {
    const c = [f.at(s0, d0), f.at(s1, d0), f.at(s1, d1), f.at(s0, d1)]; for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], m = f.at((s0 + s1) / 2, (d0 + d1) / 2); kit.quad(at(p, y0), at(q, y0), at(q, y1), at(p, y1), v3((p[0] + q[0]) / 2 - m[0], 0, (p[1] + q[1]) / 2 - m[1])); }
    if (lidOn) kit.fan(c.map((p) => at(p, y1)), UP);
  };
  const low = (s: number) => land(f.at(s, 0)) - 0.35;
  // the pier of dressed stone that ends the wall
  kit.material = 'stoneOld'; block(-0.42, 0.3, -0.05, 0.62, low(0), floor + TOP.pier);
  const spans: [number, number][] = [[0.3, PILLARS[0] - 0.26], [PILLARS[1] + 0.26, f.l]], top = floor + TOP.plinth, slab = 0.16;
  for (const [a, b] of spans) {
    kit.material = 'rubbleGrey'; block(a, b, 0.02, 0.36, low((a + b) / 2), top - slab, false);
    kit.material = 'stoneAncaOld'; block(a, b, -0.05, 0.43, top - slab, top); if (!detail) kit.quad(at(f.at(a, -0.05), top - slab), at(f.at(b, -0.05), top - slab), at(f.at(b, 0.02), top - slab), at(f.at(a, 0.02), top - slab), v3(0, -1, 0));
    railing(kit, (s, h) => at(f.at(s, 0.19), h), a, b, top, floor + TOP.points, v3(f.n[0], 0, f.n[1]), detail);
  }
  // the pillars: a base, the shaft, a cap of two steps, an urn with its flame
  for (const s of PILLARS) {
    const r = (h: number, y0: number, y1: number) => block(s - h, s + h, 0.19 - h, 0.19 + h, y0, y1);
    kit.material = 'stoneAncaOld'; r(0.31, low(s), floor + TOP.base); r(0.26, floor + TOP.base, floor + 1.06); r(0.31, floor + 1.06, floor + 1.17); r(0.37, floor + 1.17, floor + TOP.cap);
    const [x, z] = own(f.at(s, 0.19)), h = floor + TOP.cap, n = detail === 2 ? 5 : detail ? 7 : 14;
    turned(kit, x, z, detail === 2 ? [[0.17, h], [0.2, h + 0.5], [0, h + 0.95]] : [[0.19, h], [0.17, h + 0.06], [0.08, h + 0.1], [0.16, h + 0.17], [0.17, h + 0.24], [0.09, h + 0.33], [0.15, h + 0.4], [0.24, h + 0.52], [0.23, h + 0.58], [0.11, h + 0.64], [0.13, h + 0.7], [0.09, h + 0.82], [0, h + 0.95]], n);
  }
  if (detail === 2) return;
  // the leaf of the gate, hung on the farther pillar and open into the garden
  const hinge = f.at(PILLARS[1] - 0.3, 0.3), g = (s: number): P => [hinge[0] + LEAF.to[0] * s, hinge[1] + LEAF.to[1] * s], foot = Math.max(land(g(0)), land(g(LEAF.long))) + 0.12, side = v3(-LEAF.to[1], 0, LEAF.to[0]);
  kit.material = 'iron'; for (const s of [0, LEAF.long]) kit.beam(at(g(s), foot), at(g(s), foot + LEAF.high), 0.045, 0.045, side, [true, true]);
  for (const h of [0.03, 0.42, LEAF.high - 0.18]) kit.beam(at(g(0), foot + h), at(g(LEAF.long), foot + h), 0.03, 0.04, UP);
  const bars = detail ? 7 : 20; for (let i = 1; i < bars; i++) kit.beam(at(g(LEAF.long * i / bars), foot), at(g(LEAF.long * i / bars), foot + LEAF.high), 0.016, 0.016, side);
  // the post of wires, aslant as on the card
  const p = own(POST.foot), q = own(POST.head), ring = (c: readonly [number, number], h: number, r: number) => Array.from({ length: detail ? 4 : 8 }, (_, i) => { const a = i / (detail ? 4 : 8) * Math.PI * 2; return v3(c[0] + Math.cos(a) * r, h, c[1] + Math.sin(a) * r); });
  kit.material = 'timberWorn'; kit.loft(ring(p, land(POST.foot) - 0.3, 0.14), ring(q, floor + POST.top, 0.1), [false, true]);
};

/** Iron bars with points, two rails through them; `at`: along the fence and up. */
function railing(kit: MeshKit, at: (s: number, h: number) => ReturnType<typeof v3>, a: number, b: number, low: number, high: number, out: ReturnType<typeof v3>, detail: Detail) {
  kit.material = 'iron'; for (const h of [low + 0.1, high - 0.26]) kit.beam(at(a, h), at(b, h), detail ? 0.04 : 0.03, 0.04, UP);
  if (detail === 2) return;
  const n = Math.round((b - a) / (detail ? 0.5 : 0.15));
  for (let i = 1; i < n; i++) {
    const s = a + (b - a) * i / n; kit.beam(at(s, low), at(s, high - 0.1), detail ? 0.03 : 0.018, 0.018, out);
    if (!detail) { kit.tri(at(s - 0.024, high - 0.1), at(s + 0.024, high - 0.1), at(s, high), out); kit.tri(at(s - 0.024, high - 0.1), at(s + 0.024, high - 0.1), at(s, high), out.clone().negate()); }
  }
}

export const BRAGANCA_GARDEN_KINDS: Record<string, Builder> = { bragancaGarden };
