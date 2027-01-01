import type { Builder } from '../build.ts';
import { facade, footOf, paved, v3, type Box, type Detail, type MeshKit } from './modernParts.ts';

/**
 * joseTerrace: the concrete terrace round Sao Jose with the rooms of the parish centre under it, its stairs to Rua Combatentes and the low walls of the square.
 * Drawn in the frame of the church (the same `at`, `turn` and `floor`). Dossier: sites/coimbra-timeline/dossiers/sao-jose/README.md, ticket 489.
 *   KNOWN: every edge and height by the laser of 2024, to about 0.2 m; doors, windows and the stairs by Street View of June and September 2026, along the wall to about 0.5 m.
 *   GUESSED: how deep the entrance under the canopy goes; the wall of the east part on Rua Julio Dinis is plain because no picture shows all of it.
 */
type P2 = readonly [number, number];
/** An opening in a wall: along it, up it, and what stands in it. */
type Hole = { u0: number; u1: number; y0: number; y1: number; fill: 'glass' | 'door' | 'iron' };
export type JoseFloor = { ring: P2[]; y: number };

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const DECK = -0.2, RIM = 0.2, NORTH = 27.2, SOUTH = 24.3, HEAD = -7.6, STAIR0 = -21.5, STAIR1 = -25.5, END = -59.5, STREET = -70.4, YARD_END = -70.05, YARD_SIDE = 12.75;
/** the floor of the bed and the walk before the terrace rises a little towards it */
const bed = (z: number) => -0.62 + (12 - z) * 0.018;
/** the wall that holds the green towards both streets */
const CURVE: readonly P2[] = [[14.8, 16.6], [18.3, 16], [20.3, 15.1], [22.3, 13.9], [23.9, 12.3], [25.2, 10.2], [26.1, 8], [26.8, 5.5], [27, 3]];
const rect = ([x0, z0, x1, z1]: Box): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const TOP: Box = [11.4, STAIR0, NORTH, HEAD], NECK: Box = [11.4, STAIR1, 19, STAIR0];
const REST: readonly P2[] = [[11.4, STAIR1], [SOUTH, STAIR1], [SOUTH, END], [13.2, END], [13.2, -55.5], [11.4, -51]];
/** flat roofs of the rooms on Rua Julio Dinis: the box, its top, the height of its parapet to the street */
const ROOFS: readonly { box: Box; top: number }[] = [
  { box: [3.3, YARD_END, YARD_SIDE, -62.2], top: -0.45 }, { box: [7.2, -62.2, 13.2, -59.6], top: -0.45 }, { box: [9.2, -59.6, 13.2, -57.6], top: -0.45 },
  { box: [-9.2, STREET, 3.3, -57.4], top: -1.1 }, { box: [-22.8, STREET, -9.2, -59.2], top: -0.35 },
];
const CANOPY: readonly Box[] = [[YARD_SIDE, -65.2, 21.5, END], [YARD_SIDE, -67.4, 20.5, -65.2]];
/** Flights of the stairs: down from the deck to the west, then twice along the wall to the south. */
const treads: { box: Box; y: number }[] = [];
for (let i = 1; i <= 8; i++) treads.push({ box: [19 + (i - 1) * 0.25, STAIR1, 19 + i * 0.25, STAIR0], y: DECK - i * 0.1625 });
treads.push({ box: [21, STAIR1, NORTH, STAIR0], y: -1.5 }, { box: [SOUTH, -28.3, 27, STAIR1], y: -1.6 });
for (let i = 1; i <= 6; i++) treads.push({ box: [SOUTH, -28.3 - i * 0.32, 27, -28.3 - (i - 1) * 0.32], y: -1.6 - i * 0.158 });
treads.push({ box: [SOUTH, -32.4, 27, -30.22], y: -2.55 });
for (let i = 1; i <= 5; i++) treads.push({ box: [SOUTH, -32.4 - i * 0.36, 27, -32.4 - (i - 1) * 0.36], y: -2.55 - i * 0.158 });

/** the edge of the green to the west at a place along it */
const edge = (z: number) => { if (z <= 3) return NORTH; const k = Math.max(1, CURVE.findIndex((p) => p[1] <= z)), [p, q] = [CURVE[k - 1], CURVE[k]]; return p[0] + (q[0] - p[0]) * (p[1] - z) / (p[1] - q[1]); };
/** Everything one walks on, for solids.ts: the green and its walk in strips because they slope. */
export const JOSE_FLOORS: readonly JoseFloor[] = [
  { ring: rect(TOP), y: DECK }, { ring: rect(NECK), y: DECK }, { ring: [...REST], y: DECK },
  ...treads.map((t) => ({ ring: rect(t.box), y: t.y })), ...ROOFS.map((r) => ({ ring: rect(r.box), y: r.top })), ...CANOPY.map((b) => ({ ring: rect(b), y: -0.4 })),
  ...Array.from({ length: 15 }, (_, i) => { const z = HEAD + i * 1.5; return { ring: rect([15, z, edge(z + 1.5) - 0.15, z + 1.5]), y: bed(z + 0.75) }; }),
];

/** A wall with square openings cut into it, the filling set back. */
function cut(kit: MeshKit, f: ReturnType<typeof facade>, a: number, b: number, foot: number, top: number, holes: readonly Hole[], detail: Detail) {
  const u0 = Math.min(a, b), u1 = Math.max(a, b), own = [...holes].sort((p, q) => p.u0 - q.u0), D = 0.22;
  kit.material = 'concrete';
  if (detail === 2) { f.panel(u0, u1, foot, top, 0); return; }
  let from = u0;
  for (const h of own) {
    kit.material = 'concrete'; f.panel(from, h.u0, foot, top, 0); f.panel(h.u0, h.u1, h.y1, top, 0); if (h.y0 > foot + 0.05) f.panel(h.u0, h.u1, foot, h.y0, 0);
    from = h.u1;
    kit.quad(f.at(h.u0, h.y1, 0), f.at(h.u1, h.y1, 0), f.at(h.u1, h.y1, -D), f.at(h.u0, h.y1, -D), DOWN);
    kit.quad(f.at(h.u0, h.y0, 0), f.at(h.u1, h.y0, 0), f.at(h.u1, h.y0, -D), f.at(h.u0, h.y0, -D), UP);
    const side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
    for (const [u, s] of [[h.u0, 1], [h.u1, -1]] as const) kit.quad(f.at(u, h.y0, 0), f.at(u, h.y1, 0), f.at(u, h.y1, -D), f.at(u, h.y0, -D), side.clone().multiplyScalar(s));
    kit.material = h.fill; f.panel(h.u0, h.u1, h.y0, h.y1, -D);
    if (detail === 0 && h.fill !== 'iron') { // pale metal frames, a window in one or two lights, a door in two leaves
      kit.material = 'white'; const w = 0.05, n = h.u1 - h.u0 > 1.2 ? 2 : 1;
      for (let i = 0; i <= n; i++) { const u = h.u0 + w + (h.u1 - h.u0 - 2 * w) * i / n; f.panel(u - w, u + w, h.y0, h.y1, -D + 0.03); }
      f.panel(h.u0, h.u1, h.y0, h.y0 + 2 * w, -D + 0.03); f.panel(h.u0, h.u1, h.y1 - 2 * w, h.y1, -D + 0.03);
    }
    if (detail === 0 && h.fill === 'iron') { kit.material = 'settsDark'; for (let u = h.u0 + 0.12; u < h.u1; u += 0.16) f.panel(u - 0.03, u + 0.03, h.y0, h.y1, -D + 0.03); }
  }
  kit.material = 'concrete'; f.panel(from, u1, foot, top, 0);
  if (detail) return;
  // the joints between the slabs that face it
  kit.material = 'settsDark';
  const n = Math.max(1, Math.round((u1 - u0) / 1.5)), free = (u: number) => own.every((h) => u < h.u0 - 0.05 || u > h.u1 + 0.05);
  for (let i = 1; i < n; i++) { const u = u0 + (u1 - u0) * i / n; if (free(u)) f.panel(u - 0.012, u + 0.012, foot, top, 0.006); }
  for (let y = top - 1.15; y > foot + 0.6; y -= 1.15) {
    let s = u0; for (const h of own) if (y > h.y0 - 0.03 && y < h.y1 + 0.03) { f.panel(s, h.u0, y - 0.012, y + 0.012, 0.006); s = h.u1; }
    f.panel(s, u1, y - 0.012, y + 0.012, 0.006);
  }
}
/** A low wall along a line, level on top. */
function low(kit: MeshKit, line: readonly P2[], top: number | readonly number[], foot: number, thick = 0.3) {
  const y = (i: number) => typeof top === 'number' ? top : top[i];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), px = -(b[1] - a[1]) / l * thick / 2, pz = (b[0] - a[0]) / l * thick / 2;
    kit.material = 'concrete';
    for (const s of [-1, 1]) kit.quad(v3(a[0] + s * px, foot, a[1] + s * pz), v3(b[0] + s * px, foot, b[1] + s * pz), v3(b[0] + s * px, y(i + 1), b[1] + s * pz), v3(a[0] + s * px, y(i), a[1] + s * pz), v3(s * px, 0, s * pz));
    kit.quad(v3(a[0] - px, y(i), a[1] - pz), v3(b[0] - px, y(i + 1), b[1] - pz), v3(b[0] + px, y(i + 1), b[1] + pz), v3(a[0] + px, y(i), a[1] + pz), UP);
    for (const [p, h, s] of [[a, y(i), -1], [b, y(i + 1), 1]] as const) if ((s < 0 && i === 0) || (s > 0 && i + 2 === line.length))
      kit.quad(v3(p[0] - px, foot, p[1] - pz), v3(p[0] + px, foot, p[1] + pz), v3(p[0] + px, h, p[1] + pz), v3(p[0] - px, h, p[1] - pz), v3((b[0] - a[0]) / l * s, 0, (b[1] - a[1]) / l * s));
  }
}

export const joseTerrace: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, far = detail === 2;
  const flat = (ring: readonly P2[], y: (z: number) => number, matter: string) => {
    kit.material = matter; for (let i = 1; i + 1 < ring.length; i++) kit.tri(v3(ring[0][0], y(ring[0][1]), ring[0][1]), v3(ring[i][0], y(ring[i][1]), ring[i][1]), v3(ring[i + 1][0], y(ring[i + 1][1]), ring[i + 1][1]), UP);
  };
  const box = (b: Box, y0: number, y1: number, matter = 'concrete') => { kit.material = matter; kit.box((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, y0, y1, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2, [true, true]); };
  const street = (x: number, z: number) => ground(x, z), foot = (b: Box) => footOf(ground, b) - 0.6;
  /** openings by their place along the wall: z for the walls to the west, x for the one to the south */
  const west = (z0: number, z1: number, y0: number, y1: number, fill: Hole['fill'] = 'glass'): Hole => ({ u0: -Math.max(z0, z1), u1: -Math.min(z0, z1), y0, y1, fill });
  const south = (x0: number, x1: number, y0: number, y1: number, fill: Hole['fill']): Hole => ({ u0: -Math.max(x0, x1), u1: -Math.min(x0, x1), y0, y1, fill });

  // the deck
  for (const ring of [rect(TOP), rect(NECK), REST]) flat(ring, () => DECK, 'concrete');

  // the wall to Rua Combatentes: the part with the way in, then the part set back behind the stairs
  const n0 = foot([NORTH, STAIR0, NORTH + 1, 3]), a = facade(kit, NORTH, 0, 1, 0), sill = Math.max(street(NORTH + 0.4, -15.8), -2.9);
  cut(kit, a, -3, -STAIR0, n0, RIM, [west(-8.2, -9.6, -2, -1.25), west(-12.2, -13, -2, -1.25), west(-15, -16.7, sill, -0.65), west(-17.7, -19.6, -2, -1.25)], detail);
  const s0 = foot([SOUTH, END, SOUTH + 1, STAIR1]), b = facade(kit, SOUTH, 0, 1, 0);
  cut(kit, b, -STAIR1, -END, s0, RIM, [-33.7, -36.6, -39.4, -42.4, -45.5, -48.6].map((z) => west(z - 0.45, z + 0.45, -1.9, -1)), detail);
  kit.material = 'concrete'; if (!far) for (const z of [-52.8, -56.7]) b.block(-z - 0.8, -z + 0.8, -2.5, -1.3, 0, 0.55);
  kit.material = 'concrete'; facade(kit, 0, END - 0.1, 0, -1).panel(-SOUTH, -13, foot([13, END - 2, SOUTH, END]), RIM, 0);
  // the rims: low walls round the deck and over the stairs
  low(kit, [[NORTH - 0.15, 3], [NORTH - 0.15, STAIR0 + 0.15]], RIM, -0.75); low(kit, [[17.2, HEAD], [NORTH - 0.15, HEAD]], RIM, -0.8);
  low(kit, [[21.2, STAIR0 + 0.15], [NORTH, STAIR0 + 0.15]], RIM, -2.2); low(kit, [[21.2, STAIR1 - 0.15], [SOUTH, STAIR1 - 0.15]], RIM, -2.2); low(kit, [[SOUTH - 0.15, STAIR1 - 0.3], [SOUTH - 0.15, END]], RIM, DECK - 0.1); low(kit, [[SOUTH, END + 0.05], [13.2, END + 0.05]], RIM, DECK - 0.4);
  if (!far) for (const [z, s] of [[STAIR0, -1], [STAIR1, 1]] as const) { kit.material = 'concrete'; const f = facade(kit, 0, z, 0, s); f.panel(Math.min(s * 19, s * 21.2), Math.max(s * 19, s * 21.2), -1.7, DECK, 0); }

  // the stairs
  const low0 = footOf(ground, [SOUTH, -35, 27.6, STAIR0]) - 0.4;
  if (far) { box([21, STAIR1, NORTH, STAIR0], low0, -1.5); box([SOUTH, -32.4, 27, STAIR1], low0, -2.1); }
  else for (const t of treads) { kit.material = 'concrete'; const [x0, z0, x1, z1] = t.box; kit.box((x0 + x1) / 2, (z0 + z1) / 2, low0, t.y, (x1 - x0) / 2, (z1 - z0) / 2, [false, true]); }
  low(kit, [[27.3, STAIR0], [27.3, -28.2], [27.3, -29.6], [27.3, -32.6], [27.3, -34.4], [27.3, -35.2]], [-0.95, -0.95, -1.85, -1.85, -2.75, -2.75], low0, 0.6);
  if (near) { // a handrail of iron along the wall
    const rail: readonly (readonly [number, number])[] = [[-26, -0.7], [-28.3, -0.7], [-30.2, -1.65], [-32.4, -1.65], [-34.4, -2.5]]; kit.material = 'iron';
    for (let i = 0; i + 1 < rail.length; i++) { const [[z0, y0], [z1, y1]] = [rail[i], rail[i + 1]], q = (z: number, y: number, d: number) => v3(SOUTH + 0.1 + d, y, z);
      kit.quad(q(z0, y0, 0), q(z1, y1, 0), q(z1, y1 - 0.05, 0), q(z0, y0 - 0.05, 0), v3(1, 0, 0)); kit.quad(q(z0, y0, -0.05), q(z1, y1, -0.05), q(z1, y1, 0), q(z0, y0, 0), UP); }
  }

  // the green and the walk before it, and the walls of the square
  if (!far) for (let i = 0, z = HEAD; z < 14.9; i++, z += 1.5) {
    const z1 = Math.min(15, z + 1.5), walk = (w: number) => w < 7 ? 18.9 : 18.9 - (w - 7) * 0.55, lay = (x0: number, x1: number, x2: number, x3: number, m: string) => { kit.material = m; kit.quad(v3(x0, bed(z), z), v3(x1, bed(z), z), v3(x2, bed(z1), z1), v3(x3, bed(z1), z1), UP); };
    lay(15, walk(z), walk(z1), 15, 'paving'); lay(walk(z), edge(z) - 0.1, edge(z1) - 0.1, walk(z1), 'lawn');
  }
  if (!far) { // the square before the doors: slabs in a grid of darker bands
    paved(kit, [-12.4, 1.2, 11, 16.3], ground, 'concrete', detail, { over: 0.05, step: 3 });
    if (near) for (let x = -12.4; x < 11.1; x += 2.34) paved(kit, [x - 0.12, 4.2, x + 0.12, 16.3], ground, 'paving', detail, { over: 0.065, step: 3 });
    if (near) for (let z = 4.2; z < 16; z += 2.4) paved(kit, [-12.4, z - 0.12, 11, z + 0.12], ground, 'paving', detail, { over: 0.07, step: 3 });
  }
  const f0 = foot([14, -1, 28, 17]);
  low(kit, CURVE, 0.05, f0); low(kit, [[2.5, 16.5], [11.5, 16.5]], 0.05, f0); low(kit, [[-11.5, 16.6], [-3.5, 16.6]], 0.1, f0); low(kit, [[-34, 16.75], [-11.5, 16.75]], 0.72, -1.4);

  // the rooms on Rua Julio Dinis
  const base = foot([-23, STREET - 1.5, 21.5, -58]);
  for (const { box: r, top } of ROOFS) { box(r[1] < -70 ? [r[0], r[1] + 0.3, r[2], r[3]] : r, base, top); if (r[1] < -70) flat(rect([r[0], r[1], r[2], r[1] + 0.3]), () => top, 'concrete'); }
  const c = facade(kit, 0, STREET - 0.02, 0, -1), door = Math.max(base + 0.6, street(10.6, STREET - 0.3)), yard = street(-5.4, STREET - 0.3);
  cut(kit, facade(kit, 0, YARD_END - 0.02, 0, -1), -YARD_SIDE, -3.3, base, 0.05, [south(9.5, 11.7, door, door + 2.3, 'door')], detail);
  cut(kit, c, -3.3, 9.2, base, 0, [south(-6.8, -4.1, yard, -1.4, 'iron')], detail); cut(kit, c, 9.2, 22.8, base, -0.2, [], detail);
  kit.material = 'concrete'; if (!far) c.block(0.8, 2.9, -1.65, -1.2, 0, 0.5);
  low(kit, [[YARD_SIDE - 0.13, -62], [YARD_SIDE - 0.13, YARD_END + 0.13], [3.3, YARD_END + 0.13]], 0.05, -0.6, 0.25); low(kit, [[3.3, STREET + 0.13], [-9.2, STREET + 0.13]], 0, -1.3, 0.25);
  cut(kit, facade(kit, YARD_SIDE + 0.02, 0, 1, 0), 65, -YARD_END, base, 0.05, [], detail);

  // the way in under its canopy, open to the west and to the corner
  if (far) for (const r of CANOPY) box(r, base, -0.4);
  else {
    for (const r of CANOPY) box(r, -1.25, -0.4);
    box([YARD_SIDE, -65, 20.4, END], base, -1.2); // the hall behind the glass
    const g = facade(kit, 20.42, 0, 1, 0), y = Math.max(base + 0.6, street(20.8, -62)); kit.material = 'glass'; g.panel(60.2, 64.6, y, -1.25, 0.02);
    kit.material = 'white'; if (near) { for (let i = 0; i <= 4; i++) { const u = 60.2 + i * 1.1; g.panel(u - 0.05, u + 0.05, y, -1.25, 0.05); } for (const h of [y + 0.05, y + 2.1]) g.panel(60.2, 64.6, h - 0.05, h + 0.05, 0.05); }
    const h = facade(kit, 0, -65.02, 0, -1); kit.material = 'glass'; h.panel(-18.9, -17.6, y + 0.5, -1.25, 0.02);
    for (const [x, z] of [[21.2, -59.9], [21.2, -64.9], [20.2, -67.1]]) box([x - 0.25, z - 0.25, x + 0.25, z + 0.25], base, -1.2);
  }
};
export const JOSE_TERRACE_KINDS = { joseTerrace };
