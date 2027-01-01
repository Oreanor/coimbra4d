import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, turned, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { House, P } from './city.ts';
import { ARCH, backAt, CEILING, CORREIOS, COURT, GATE, PASSAGE, passageY, RING, spot } from './correiosLevels.ts';

/**
 * The house of the Correios-Mores, Rua Fernandes Tomás 53-59: made over by Francisco Zuzarte from 1701, his arms of 1723 over the gate.
 * Fronts: photographs of 2025 (Threeohsix) and the city's inventory sheet of 2003-07. Roof and court: laser of 2024.
 * The arms are a plain shield here. Dossier: sites/coimbra-timeline/dossiers/today/correios-mores-380/README.md
 */
export const isCorreiosMores = (h: House, year: number) => h.seed === CORREIOS && h.outline?.length === 4 && h.outline[0][0] === -248 && year >= 1701;
/** The inventory calls the top storey a later addition: the old eaves run on under it. Its year is not known; 1850 is a guess. */
export const ATTIC = 1850;

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** Top of the last level band of the two rear walls before the attic was put on: the long rear slope comes down lower than the front eaves. */
const OLD_REAR = 51;
const FOOT = 39.6, FIRST = 45.1, OLD_EAVES = 51.95, EAVES = 54.95, PITCH = .45, MIDDLE = 4, OVER = .4;

type Kind = 'door' | 'shop' | 'sash' | 'small' | 'french' | 'attic' | 'gate' | 'arch';
type Hole = readonly [u: number, kind: Kind, y0: number, y1: number, half: number];

export function correiosMores(kit: MeshKit, h: House, year: number, detail: Detail) {
  const tall = year >= ATTIC, now = year >= 1950, eaves = tall ? EAVES : OLD_EAVES, wall = 'white', trim = 'stone', n = detail ? 4 : 8;
  const run = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { l, f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l) }; };
  const open = ([u, kind, y0, y1, half]: Hole, l: number): Opening => { const rise = kind === 'arch' ? half : kind === 'shop' ? .4 : 0; return { u: u - l / 2, half, y0, spring: y1 - rise, rise }; };
  const band = (f: Facade, l: number, y0: number, y1: number, holes: Hole[]) => {
    const list = holes.map((o) => open(o, l)); kit.material = wall;
    if (detail === 2) {
      const cut = holes.map((o, i) => [o, list[i]] as const).filter(([o]) => o[1] === 'gate' || o[1] === 'arch').map(([, o]) => o);
      f.wall(-l / 2, l / 2, y0, y1, cut, 4); holes.forEach(([, kind], i) => { if (kind === 'gate' || kind === 'arch') return; const o = list[i]; kit.material = kind === 'door' ? 'doorGreen' : 'glass'; f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise * .6, .03); }); return;
    }
    // walls with a way through have no pane behind it, so they are drawn stretch by stretch
    let from = -l / 2;
    holes.forEach((o, i) => { const to = i + 1 < holes.length ? (list[i].u + list[i].half + list[i + 1].u - list[i + 1].half) / 2 : l / 2, through = o[1] === 'gate' || o[1] === 'arch';
      kit.material = wall; f.wall(from, to, y0, y1, [list[i]], n, { depth: through ? .45 : .22, reveal: o[1] === 'arch' ? wall : trim, back: through ? undefined : 'glass' }); from = to; dress(kit, f, list[i], o[1], trim, now, detail); });
    if (!holes.length) { kit.material = wall; f.panel(-l / 2, l / 2, y0, y1, 0); }
  };

  // The street front, from the gable wall of the next house to Beco das Cruzes
  const front = run(RING[0], RING[1]), side = run(RING[1], RING[2]), back = run(RING[2], RING[3]), party = run(RING[3], RING[0]), axes = [10.4, 14.6];
  band(front.f, front.l, FOOT, FIRST + .75, [now ? [1.35, 'shop', 41.05, 43.75, .8] : [1.35, 'door', 41.05, 43.3, .6], [3.4, 'door', 41.05, 43.3, .48], [GATE.s, 'gate', 40.7, 45.6, GATE.half], [9, 'door', 41.45, 43.95, .62], [12.5, 'door', 41.6, 43.95, .7]]);
  band(front.f, front.l, FIRST + .75, 48.3, [[.95, 'sash', 46.05, 47.75, .5], [2.75, 'sash', 46.05, 47.75, .5], ...axes.map((u): Hole => [u, 'sash', 46.3, 47.95, .62])]);
  band(front.f, front.l, 48.3, OLD_EAVES, [[.95, 'small', 49.5, 50.7, .48], [2.75, 'small', 49.5, 50.7, .48], ...[6.3, ...axes].map((u): Hole => [u, 'french', 48.6, 50.95, .55])]);
  if (tall) band(front.f, front.l, OLD_EAVES, EAVES, [6.3, ...axes].map((u): Hole => [u, 'attic', 52.75, 54.05, .45]));
  if (detail < 2) {
    for (const u of axes) { kit.material = trim; front.f.block(u - front.l / 2 - .85, u - front.l / 2 + .85, 45.4, 46.15, 0, .05); }
    gate(kit, front.f, GATE.s - front.l / 2, year, detail);
  }
  // Beco das Cruzes climbs along the south end
  band(side.f, side.l, FOOT, FIRST + .75, []);
  band(side.f, side.l, FIRST + .75, 48.7, [2, 5].map((u): Hole => [u, 'sash', 46.3, 48, .5]));
  band(side.f, side.l, 48.7, OLD_EAVES, [2, 5].map((u): Hole => [u, 'small', 49.6, 51.2, .5]));
  if (tall) band(side.f, side.l, OLD_EAVES, EAVES, [2, 5].map((u): Hole => [u, 'attic', 52.75, 54.05, .45]));
  // To the court: the arch of the passage and the door of n.o 55 beside it; the rest stands against the house in the lane
  const door: Hole = [15.4, 'door', 44.1, 46.6, .6];
  band(back.f, back.l, FOOT, 48.3, [[ARCH.d, 'arch', 42.9, 47.3, ARCH.half], door]);
  band(back.f, back.l, 48.3, tall ? OLD_EAVES : OLD_REAR, [[12.25, 'small', 49.1, 50.6, .5], [15.4, 'small', 49.1, 50.6, .5]]);
  band(party.f, party.l, FOOT, tall ? OLD_EAVES : OLD_REAR, []);
  if (tall) { band(back.f, back.l, OLD_EAVES, 54, [[12.25, 'attic', 52.4, 53.6, .42], [15.4, 'attic', 52.4, 53.6, .42]]); band(party.f, party.l, OLD_EAVES, 54, []); }

  passage(kit, detail);
  if (tall) {
    // the line of the old eaves, still with its course of tiles
    const f = front.f, l = front.l / 2; kit.material = trim; f.block(-l, l, OLD_EAVES - .32, OLD_EAVES - .08, 0, .2);
    kit.material = 'tile'; kit.quad(f.at(-l, OLD_EAVES - .06, .42), f.at(l, OLD_EAVES - .06, .42), f.at(l, OLD_EAVES + .12, 0), f.at(-l, OLD_EAVES + .12, 0), UP); f.panel(-l, l, OLD_EAVES - .1, OLD_EAVES - .06, .42);
    kit.quad(f.at(-l, OLD_EAVES - .1, .2), f.at(l, OLD_EAVES - .1, .2), f.at(l, OLD_EAVES - .1, .42), f.at(-l, OLD_EAVES - .1, .42), DOWN);
  }
  roof(kit, eaves, tall ? 54 : OLD_REAR, wall);
  court(kit, year, detail);
}

/** Frame, leaves and glazing of an opening. */
function dress(kit: MeshKit, f: Facade, o: Opening, kind: Kind, trim: string, now: boolean, detail: Detail) {
  const n = detail === 0 ? 8 : 4, { u, half, y0, spring, rise } = o; kit.material = trim;
  if (kind === 'gate') return;
  if (kind === 'arch') { if (!detail) for (const s of [-1, 1]) f.block(u + s * (half + .22) - .22, u + s * (half + .22) + .22, spring - .2, spring, 0, .1); return; }
  f.surround(o, kind === 'attic' ? .12 : .17, .05, n);
  if (kind !== 'door' && kind !== 'shop' && kind !== 'french') f.block(u - half - .2, u + half + .2, y0 - .13, y0, 0, .1);
  if (kind === 'french' || kind === 'door' && half > .6) { f.block(u - half - .24, u + half + .24, spring + .2, spring + .3, 0, .14); f.block(u - half - .34, u + half + .34, spring + .3, spring + .42, 0, .26); }
  if (kind === 'french') {
    f.block(u - half - .32, u + half + .32, y0 - .24, y0 - .02, 0, .5);
    kit.material = 'iron'; const w = half + .28, bars = detail ? 5 : 11;
    for (const y of [y0 + .1, y0 + .92]) { f.block(u - w, u + w, y, y + .04, .43, .47); for (const s of [-1, 1]) f.block(u + s * (w - .02) - .02, u + s * (w - .02) + .02, y, y + .04, 0, .47); }
    for (let i = 0; i <= bars; i++) { const v = u - w + 2 * w * i / bars; f.block(v - .013, v + .013, y0, y0 + .94, .435, .465); if (!detail) f.block(v - .026, v + .026, y0 + .5, y0 + .55, .422, .478); }
  }
  if (kind === 'door') { kit.material = now ? 'doorGreen' : 'door'; f.block(u - half, u + half, y0, spring, -.22, -.15); if (!detail) for (const s of [-1, 1]) for (const [a, b] of [[.15, .9], [1.05, 2.05]]) f.block(u + s * half / 2 - half * .33, u + s * half / 2 + half * .33, y0 + a, y0 + b, -.15, -.11); return; }
  if (detail) return;
  const bar = (a: number, b: number, c: number, d: number) => f.block(a, b, c, d, -.22, -.15);
  kit.material = kind === 'shop' ? 'doorGreen' : 'white';
  for (const s of [-1, 1]) bar(u + s * (half - .03) - .03, u + s * (half - .03) + .03, y0, spring); bar(u - half, u + half, y0, y0 + .06);
  if (kind === 'shop') { bar(u - half, u + half, spring - .1, spring); return; }
  bar(u - half, u + half, spring - .06, spring);
  // sashes on the first floor, two leaves above
  if (kind === 'sash') { const m = (y0 + spring) / 2; bar(u - half, u + half, m - .03, m + .03); for (const k of [-1, 1]) bar(u + k * half / 3 - .014, u + k * half / 3 + .014, y0, spring); for (const y of [(y0 + m) / 2, (m + spring) / 2]) bar(u - half, u + half, y - .014, y + .014); }
  else { bar(u - .035, u + .035, y0, spring); const m = kind === 'french' ? spring - .45 : (y0 + spring) / 2; bar(u - half, u + half, m - .02, m + .02); }
}

/** Two free columns with swelling rings, a round lintel, a cornice broken by the arms. */
function gate(kit: MeshKit, f: Facade, u: number, year: number, detail: Detail) {
  const sides = detail ? 6 : 12; kit.material = 'stoneOld';
  for (const s of [-1, 1]) {
    const p = f.at(u + s * (GATE.half + .3), 0, .22);
    turned(kit, p.x, p.z, [[.42, 40.4], [.42, 41.35], [.34, 41.45], [.36, 41.75], [.3, 41.85], [.27, 43.05], [.38, 43.15], [.4, 43.35], [.38, 43.55], [.27, 43.65], [.25, 45.25], [.35, 45.35], [.35, 45.6]], sides);
  }
  const wide = GATE.half + .62;
  f.block(u - wide, u + wide, 45.6, 46, 0, .5); f.block(u - wide - .05, u + wide + .05, 45.7, 45.9, 0, .56);
  for (const s of [-1, 1]) { const a = u + s * .5, b = u + s * (wide + .1), lo = Math.min(a, b), hi = Math.max(a, b); f.block(lo, hi, 46, 46.25, 0, .3); f.block(lo - .04, hi + .04, 46.25, 46.4, 0, .5); f.block(lo - .1, hi + .1, 46.4, 46.55, 0, .62); }
  kit.material = trimOf(year);
  // the arms of 1723, a plain shield under a helmet's place
  const shape: [number, number][] = [[-.42, 47.45], [.42, 47.45], [.45, 46.85], [.3, 46.35], [0, 46.1], [-.3, 46.35], [-.45, 46.85]], ring = (d: number) => shape.map(([x, y]) => f.at(u + x, y, d)), face = ring(.24), root = ring(0);
  kit.fan(face, f.out); face.forEach((p, i) => { const j = (i + 1) % face.length, mid = p.clone().add(face[j]).multiplyScalar(.5).sub(f.at(u, 46.9, .24)); kit.quad(p, face[j], root[j], root[i], mid); });
  f.block(u - .26, u + .26, 47.45, 47.95, 0, .2); f.block(u - .5, u + .5, 47.4, 47.5, 0, .28);
  if (year < 1900 || detail) return;
  // the iron leaves of today, swung back against the walls of the passage
  kit.material = 'iron';
  for (const [a, b] of [[PASSAGE[0], PASSAGE[3]], [PASSAGE[1], PASSAGE[2]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, m: P = [(PASSAGE[0][0] + PASSAGE[1][0]) / 2 - a[0], (PASSAGE[0][1] + PASSAGE[1][1]) / 2 - a[1]], k = .09 / Math.hypot(...m), q = (t: number, y: number) => v3(a[0] + dx * t + m[0] * k, y, a[1] + dz * t + m[1] * k), inward = v3(m[0], 0, m[1]);
    for (let i = 0; i <= 9; i++) kit.beam(q(.5 + i * .14, 41.4), q(.5 + i * .14, 45.5), .025, .025, inward, [true, true]);
    for (const y of [41.45, 43.3, 45.45]) kit.beam(q(.48, y), q(1.78, y), .05, .03, inward, [true, true]);
  }
}
const trimOf = (year: number) => year < 1850 ? 'stone' : 'stoneOld';

/** Walls, boarded ceiling and climbing pavement of the way through. */
function passage(kit: MeshKit, detail: Detail) {
  const at = ([x, z]: readonly number[], y: number) => v3(x, y, z), [a, b, c, d] = PASSAGE, mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m = mid(mid(a, b), mid(c, d));
  for (const [p, q] of [[a, d], [b, c]] as const) { kit.material = 'plaster'; const w = mid(p, q); kit.quad(at(p, FOOT), at(q, FOOT), at(q, CEILING), at(p, CEILING), v3(m[0] - w[0], 0, m[1] - w[1])); }
  // over the lintel and over the arch the end walls show inside
  kit.material = 'plaster'; kit.quad(at(spot(GATE.s - GATE.half, .45), 45.6), at(spot(GATE.s + GATE.half, .45), 45.6), at(spot(GATE.s + GATE.half, .45), CEILING), at(spot(GATE.s - GATE.half, .45), CEILING), v3(.98, 0, .21));
  const n = detail ? 4 : 8, back = (u: number, y: number) => { const p = backAt(ARCH.d + u); return v3(p[0] - .425, y, p[1] - .149); }, spring = 47.3 - ARCH.half;
  for (let i = 0; i < n; i++) { const p = (k: number): [number, number] => { const g = Math.PI * k / n; return [-Math.cos(g) * ARCH.half, spring + Math.sin(g) * ARCH.half]; }, [u, y] = p(i), [w, z] = p(i + 1); kit.quad(back(u, y), back(w, z), back(w, CEILING), back(u, CEILING), v3(-.94, 0, -.33)); }
  kit.material = 'wine'; kit.quad(at(a, CEILING), at(b, CEILING), at(c, CEILING), at(d, CEILING), DOWN);
  kit.material = 'setts'; kit.quad(at(a, passageY(0)), at(b, passageY(0)), at(c, passageY(1)), at(d, passageY(1)), UP);
  kit.material = 'stoneOld'; kit.quad(at(a, 40.4), at(b, 40.4), at(b, passageY(0)), at(a, passageY(0)), v3(-1, 0, -.2));
}

/** Hipped at both ends; the ridge stands `MIDDLE` metres in from the street. */
function roof(kit: MeshKit, eaves: number, walls: number, wall: string) {
  const top = eaves + MIDDLE * PITCH, l = 16.79, k = PITCH, north = .48, south = 18.15, b = (s: number) => 9.01 - (s - north) * .122;
  const p = (s: number, t: number, y: number) => { const [x, z] = spot(s, t); return v3(x, y, z); }, back = (s: number) => top - (b(s) - MIDDLE) * k;
  const r0 = p(3.3, MIDDLE, top), r1 = p(14.5, MIDDLE, top), low = OVER * k;
  // eaves line, a hand beyond the walls
  const NW = p(-.02, -OVER, eaves - low), SW = p(l + OVER, -OVER, eaves - low), SE = p(south + OVER, b(south) + OVER, back(south) - low), NE = p(north - .05, b(north) + OVER, back(north) - low);
  kit.material = 'tile'; kit.quad(NW, SW, r1, r0, UP); kit.tri(SW, SE, r1, UP); kit.quad(SE, NE, r0, r1, UP); kit.tri(NE, NW, r0, UP);
  const at = ([x, z]: P, y: number) => v3(x, y, z), edge = [NW, SW, SE, NE], fall = NW.clone().sub(NE).cross(r0.clone().sub(NE));
  // the north hip has hardly any eaves: there the walls end under its slope, not at the height of the long ones
  const under = ([x, z]: P, y: number) => Math.min(y, NE.y - (fall.x * (x - NE.x) + fall.z * (z - NE.z)) / fall.y);
  const inner = [at(RING[0], under(RING[0], eaves) - .02), at(RING[1], eaves - .02), at(RING[2], back(south) - .02), at(RING[3], under(RING[3], back(north)) - .02)], c = v3(-246, 0, 107);
  edge.forEach((a, i) => { const j = (i + 1) % 4, q = edge[j], out = a.clone().add(q).multiplyScalar(.5).sub(c).setY(0), d = (v: Vector3) => v.clone().setY(v.y - .12);
    kit.material = 'tile'; kit.quad(a, q, d(q), d(a), out); kit.material = 'stone'; kit.quad(d(a), d(q), at(RING[j], d(q).y), at(RING[i], d(a).y), DOWN);
    // what is left of the wall between its last level band and the slope
    kit.material = wall; const y = i > 1 ? walls : eaves - .3; kit.quad(at(RING[i], y), at(RING[j], y), inner[j], inner[i], out); });
}

/** Pavement and landing of the court, what closes it on the east, and the doors and windows of the wing on its north side. */
function court(kit: MeshKit, year: number, detail: Detail) {
  const [nw, ne, bend, se, sw] = COURT, at = ([x, z]: P, y: number) => v3(x, y, z), now = year >= 1950, floor = [43.75, 43.95, 43.95, 43.9, passageY(1)];
  kit.material = 'setts'; const pts = COURT.map((p, i) => at(p, floor[i])), arch = at(PASSAGE[3], passageY(1));
  for (const [i, j] of [[1, 2], [2, 3], [3, 4]]) kit.tri(pts[0], pts[i], pts[j], UP); kit.tri(pts[0], pts[4], arch, UP);
  const face = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { l, f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l) }; };
  // the paved landing before the door of n.o 55, behind a low wall
  const step = face(PASSAGE[3], nw), land = 44.08, L = step.l / 2; kit.material = 'plaster'; step.f.block(-L + .15, L - .1, 43, land, 0, 1.5); step.f.block(-L + .15, L - .9, land, land + .4, 1.32, 1.5); step.f.block(-L + .15, -L + .33, land, land + .4, 0, 1.4);
  const east = face(ne, bend), low = face(bend, se); kit.material = 'white'; east.f.panel(-east.l / 2, east.l / 2, 42.5, 54.4, .02); kit.material = 'yellow'; low.f.panel(-low.l / 2, low.l / 2, 42.5, 52.1, .02);
  // the east end of the house on the south: white here too, not in the paint of its street plinth
  const south = face(se, sw); kit.material = 'plaster'; south.f.panel(-south.l / 2, -south.l / 2 + 3.2, 42.5, 47.1, .07);
  if (detail === 2) return;
  const wing = face(nw, ne), rail = now ? 'rust' : 'iron', leaf = now ? 'doorRed' : 'door';
  const light = (f: Facade, u: number, y0: number, y1: number, half: number, kind: 'door' | 'window' | 'balcony', leaf = 'glass') => {
    kit.material = 'stone'; for (const s of [-1, 1]) f.block(u + s * (half + .09) - .09, u + s * (half + .09) + .09, y0, y1, 0, .1); f.block(u - half - .18, u + half + .18, y1, y1 + .18, 0, .1); if (kind === 'window') f.block(u - half - .18, u + half + .18, y0 - .15, y0, 0, .13);
    kit.material = leaf; f.panel(u - half, u + half, y0, y1, .03);
    if (kind === 'balcony') { kit.material = 'stone'; f.block(u - half - .3, u + half + .3, y0 - .18, y0, 0, .5); kit.material = rail; for (const y of [y0 + .08, y0 + .88]) f.block(u - half - .28, u + half + .28, y, y + .05, .43, .48); for (const s of [-1, 1]) f.block(u + s * (half + .26) - .02, u + s * (half + .26) + .02, y0 + .88, y0 + .93, 0, .48); const m = detail ? 4 : 9; for (let i = 0; i <= m; i++) { const v = u - half - .26 + (2 * half + .52) * i / m; f.block(v - .018, v + .018, y0, y0 + .9, .44, .47); } }
    if (detail) return; kit.material = kind === 'door' ? 'stoneOld' : 'white';
    if (kind === 'door') { kit.material = leaf; for (const s of [-1, 1]) for (const [a, b] of [[.15, .9], [1.05, 1.95]]) f.block(u + s * half / 2 - half * .32, u + s * half / 2 + half * .32, y0 + a, y0 + b, .03, .06); return; }
    f.block(u - .035, u + .035, y0, y1, .03, .07); for (const s of [-1, 1]) f.block(u + s * (half - .03) - .03, u + s * (half - .03) + .03, y0, y1, .03, .07); f.block(u - half, u + half, y1 - .5, y1 - .45, .03, .07);
  };
  const w = wing.l / 2;
  for (const [s, half] of [[2.1, .5], [4.2, .55], [6.7, .45], [9.4, .42], [11, .4]]) light(wing.f, s - w, 43.95, 46.35, half, 'door', s < 3 && now ? 'doorGreen' : leaf);
  for (const [s, half] of [[1.5, .6], [4.2, .5], [6.7, .45], [8.2, .4], [9.5, .4], [11, .4]]) light(wing.f, s - w, 47.3, 48.8, half, 'window');
  for (const [s, half] of [[1.5, .55], [4.2, .5], [6.7, .45], [9.2, .42]]) light(wing.f, s - w, 50.3, 52.6, half, 'balcony'); light(wing.f, 10.9 - w, 51.2, 52.6, .3, 'window');
  light(east.f, 0, 50.3, 52.6, .45, 'balcony');
  // the round windows of the inner corner
  for (const { f, y } of [{ f: east.f, y: 48.9 }, { f: low.f, y: 48.9 }]) { const eye = (r: number, i: number, d: number) => f.at(r * Math.cos(i * Math.PI / 8), y + r * .85 * Math.sin(i * Math.PI / 8), d); for (let i = 0; i < 16; i++) { kit.material = 'stone'; kit.quad(eye(.28, i, .06), eye(.28, i + 1, .06), eye(.42, i + 1, .06), eye(.42, i, .06), f.out); kit.material = 'dark'; kit.tri(f.at(0, y, .05), eye(.29, i, .05), eye(.29, i + 1, .05), f.out); } }
}
