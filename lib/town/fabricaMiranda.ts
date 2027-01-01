import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House, P } from './city.ts';

/**
 * Fábrica Miranda at Porto da Pedra (1900-01): grain mill and pasta works on the river, now offices.
 * River front and south-east gable: three photographs of 2025 (library/coimbra/photos/blog/commons-fabrica-miranda-*.jpg). Their camera was recovered from
 * the corners of the outline and the laser roof of 2024, and the heights read off through it; the old photograph gives the same ones.
 * The roof and the gable of 1934 follow the old photograph: steeper, and half a metre higher at the ridge.
 * Shape, ground-floor openings of the other sides, engine house and steps: plan of 17 July 1900 and an undated old photograph (Gaspar 2013, PDF 117 and 119).
 * Upper windows of the unseen sides, and the height and roof of the engine house, are assumed. Metres above the sea throughout.
 * Dossier: sites/coimbra-timeline/dossiers/today/fabrica-miranda-367/README.md
 */
const SEED = 472683829;
export const isFabricaMiranda = (h: House, year: number) => h.seed === SEED && h.outline?.length === 6 && h.outline[0][0] === -1101.2 && year >= 1901;

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const FLOOR = 20.55, FIRST = 25.05, CORNICE = 29.3, TOP = 29.98;
/** The roof of today by the laser, and the steeper one of the old photograph with its eaves right over the low windows (camera of that photograph, 0.25 m). */
type Roof = { EAVES: number; RIDGE: number };
const NOW: Roof = { EAVES: 31.97, RIDGE: 34.4 }, THEN: Roof = { EAVES: 31.2, RIDGE: 34.9 };
/** The ground round the mill by the laser. Where the relief lies lower, a plain stone footing shows down to it. */
const GROUND = 19.2;
/** The small gable of the river front: its half width, its eaves and top, and how far its shoulders sweep out. */
const PEAK = { half: .69, eave: 32.4, apex: 33.05, reach: 1.42 };
/** River axes, from the photograph: the fourth, the middle and the twelfth are tall and stand wider apart. */
const HALVES = [4.12, 7.7, 11.29, 15.38, 19.44, 23.05, 26.68], TALL = [-15.38, 0, 15.38];
const RIVER = [...HALVES.map((u) => -u).reverse(), 0, ...HALVES];

type Kind = 'window' | 'french' | 'door' | 'attic' | 'gable' | 'low';
type Hole = { u: number; kind: Kind; y0?: number; y1?: number };
const SIZE: Record<Kind, [half: number, y0: number, y1: number]> = {
  window: [.5, 26.25, 28.4], low: [.5, 21.65, 23.6], french: [.5, 25.2, 28.4], door: [.55, FLOOR, 23.6], attic: [.38, 30.28, 31], gable: [.5, 29.4, 32.5],
};
const opening = ({ u, kind, y0, y1 }: Hole): Opening => ({ u, half: SIZE[kind][0], y0: y0 ?? SIZE[kind][1], spring: y1 ?? SIZE[kind][2], rise: 0 });
const row = (kind: Kind, us: readonly number[], doors: readonly number[] = []): Hole[] => us.map((u) => ({ u, kind: doors.includes(u) ? 'door' : kind }));

export function fabricaMiranda(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  const ring = h.outline!, foot = Math.min(h.foot, 16) - .8, then = year < 1980, top = then ? THEN : NOW;
  const face = (i: number) => {
    const a = ring[i], b = ring[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { l, f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l) };
  };
  const land = (f: Facade, u: number, d = .6) => { const p = f.at(u, 0, d); return ground?.(p.x, p.z) ?? h.foot; };
  const river = face(0), gable = face(1), back = face(2), inner = face(3), end = face(4), north = face(5);
  // the window of the middle stands on the cornice and goes up into the small gable
  wall(kit, river.f, river.l, foot, top, row('low', RIVER, TALL), RIVER.map((u) => ({ u, kind: TALL.includes(u) ? 'french' : 'window' })),
    RIVER.map((u) => u ? { u, kind: 'attic' } : { u, kind: 'gable', y0: TOP + .12, y1: 32.06 }), detail, false, true, ring[0]);
  wall(kit, gable.f, gable.l, foot, top, row('low', [-4.2, 0, 4.2], [0]), row('french', [-4.2, 0, 4.2]), [{ u: 0, kind: 'gable' }], detail, true);
  // the yard side has the axes and the doors of the river side; the engine house covers the last of its ground floor
  const yard = RIVER.map((u) => 28.8 - u - back.l / 2).filter((u) => Math.abs(u) < back.l / 2 - 1).reverse(), gates = [15.38, 0].map((u) => 28.8 - u - back.l / 2);
  wall(kit, back.f, back.l, foot, top, row('low', yard.filter((u) => !then || u < back.l / 2 - HOUSE - .8), gates), row('window', yard), row('attic', yard), detail);
  const wing = [-5.8, -2.5, .8, 4.2, 7.5];
  wall(kit, inner.f, inner.l, foot, top, row('low', then ? [2.4, 5.05, 7.6] : [-5.8, -2.5, 2.4, 5.05, 7.6], [5.05]), row('window', wing), row('attic', wing), detail);
  wall(kit, end.f, end.l, foot, top, row('low', [-4.4, 0, 4.4], [0]), row('window', [-4.4, 0, 4.4]), [], detail, true);
  const land5 = [-15.2, -11.7, -8.25, -4.85, -1.4, 2.05, 6.1, 10.1, 14.4];
  wall(kit, north.f, north.l, foot, top, row('low', land5), row('window', land5), row('attic', land5), detail, false, false, ring[0]);
  // the footing down to a relief that lies lower than the real ground
  kit.material = 'stoneOld';
  for (const { f, l } of [river, gable, back, inner, end, north]) if (Math.min(...[-.45, 0, .45].map((k) => land(f, k * l, .3))) < GROUND - .1) f.block(-l / 2 - .1, l / 2 + .1, foot, GROUND, 0, .1);

  if (detail < 2) {
    // grey-blue fields between the low windows of the top floor, as painted today; the bays beside the middle are left white
    kit.material = 'blue';
    if (!then) for (const s of [-1, 1]) for (let i = 0; i + 1 < HALVES.length; i++) { const [a, b] = [s * (HALVES[i] + .58), s * (HALVES[i + 1] - .58)]; river.f.panel(Math.min(a, b), Math.max(a, b), TOP, 31.25, .015); }
    if (then) pediment(kit, gable.f, gable.l / 2);
  }
  for (const [f, u] of [[river.f, -15.38], [river.f, 15.38], [end.f, 0], [inner.f, 5.05], ...gates.map((u) => [back.f, u])] as [Facade, number][]) sill(kit, f, u);
  // the plan of 1900 has no steps on the river side: carts were loaded at the doors
  if (then) { sill(kit, river.f, 0); steps(kit, gable.f, land(gable.f, 0, 3), 1.7, 1.3, .37, detail); }
  else { perron(kit, river.f, (u) => land(river.f, u, .7), detail); steps(kit, gable.f, land(gable.f, 0, 2.4), 1.3, 1, .32, detail); }
  roof(kit, ring, river.f, top, detail);
  if (then) { engineHouse(kit, back.f, back.l, foot, (u, d) => land(back.f, u, d), detail); chimney(kit, river.f); }
}

/** One side: three rows of openings, corner strips, the big cornice under the top floor, and a gable above if it has one. */
function wall(kit: MeshKit, f: Facade, l: number, foot: number, { EAVES, RIDGE }: Roof, ground: Hole[], first: Hole[], attic: Hole[], detail: Detail, gabled = false, peaked = false, corner?: P) {
  const e = l / 2, slope = (RIDGE - EAVES) / e, tall = attic.some((h) => h.kind === 'gable') && (peaked || gabled), crown = peaked ? PEAK.eave : 32.8;
  for (const [holes, y0, y1] of [[ground, foot, FIRST - .3], [first, FIRST - .3, CORNICE], [attic, CORNICE, EAVES - .03]] as const) {
    const o = holes.map(opening), g = PEAK.half;
    // the window under a gable reaches above the eaves, so its strip of wall goes on up in one plane
    for (const [a, b, top] of tall && holes === attic ? [[-e, -g, y1], [-g, g, crown], [g, e, y1]] : [[-e, e, y1]]) {
      const own = o.filter((w) => w.u > a && w.u < b); kit.material = 'white';
      if (detail < 2) { f.wall(a, b, y0, top, own, 1, { depth: .24, reveal: 'stoneOld', back: 'glass' }); continue; }
      f.panel(a, b, y0, top, 0); kit.material = 'glass'; for (const w of own) f.panel(w.u - w.half, w.u + w.half, w.y0, w.spring, .03);
    }
    if (detail === 2) continue;
    o.forEach((w, i) => dress(kit, f, w, holes[i].kind, detail));
  }
  kit.material = 'white';
  if (gabled && !tall) kit.tri(f.at(-e, EAVES - .03, 0), f.at(e, EAVES - .03, 0), f.at(0, RIDGE - .03, 0), f.out);
  if (gabled && tall) {
    const g = PEAK.half, y = RIDGE - .03 - g * slope; kit.quad(f.at(-g, crown, 0), f.at(g, crown, 0), f.at(g, y, 0), f.at(-g, y, 0), f.out); kit.tri(f.at(-g, y, 0), f.at(g, y, 0), f.at(0, RIDGE - .03, 0), f.out);
    for (const s of [-1, 1]) kit.tri(f.at(s * e, EAVES - .03, 0), f.at(s * g, EAVES - .03, 0), f.at(s * g, y, 0), f.out);
  }
  if (detail < 2) { kit.material = 'stoneOld'; for (const s of [-1, 1]) f.block(Math.min(s * e, s * (e - .32)), Math.max(s * e, s * (e - .32)), foot, CORNICE, 0, .05); }
  // it runs along the long sides and only turns the corner on the gables
  const meets = (u: number) => { const p = f.at(u, 0, 0); return !!corner && Math.hypot(p.x - corner[0], p.z - corner[1]) < .1; };
  for (const [y0, y1, d, stone] of [[CORNICE, CORNICE + .24, .14], [CORNICE + .24, TOP - .16, .3], [TOP - .16, TOP, .45, 'stoneOld']] as [number, number, number, string?][])
    for (const [a, b] of gabled ? [[-e - d, -e + 1.35], [e - 1.35, e + d]] : [[meets(-e) ? -e - d : -e, meets(e) ? e + d : e]]) { kit.material = stone ?? 'white'; f.block(a, b, y0, y1, 0, d); }
}

/** Stone frame and white joinery; a tall window of the first floor has a low iron guard before its boarded foot. */
function dress(kit: MeshKit, f: Facade, o: Opening, kind: Kind, detail: Detail) {
  const { u, half, y0, spring } = o, door = kind === 'door', tall = door || kind === 'french';
  kit.material = 'stoneOld'; f.surround(o, kind === 'attic' ? .12 : .17, .05, 1);
  if (!tall) f.block(u - half - .2, u + half + .2, y0 - .13, y0, 0, .1);
  if (detail > 0) return;
  kit.material = 'white';
  const bar = (a: number, b: number, c: number, d: number, z = -.17) => f.block(a, b, c, d, -.24, z);
  for (const s of [-1, 1]) bar(u + s * (half - .035) - .035, u + s * (half - .035) + .035, y0, spring);
  bar(u - half, u + half, spring - .07, spring); bar(u - half, u + half, y0, y0 + .08);
  bar(u - .045, u + .045, y0, spring, -.16);
  if (kind === 'attic') return;
  const lift = spring - .62; bar(u - half, u + half, lift - .04, lift + .04, -.16);
  const from = tall ? y0 + .95 : y0;
  if (tall) f.block(u - half, u + half, y0, from, -.24, -.18);
  for (const t of [1 / 3, 2 / 3]) { const y = from + (lift - from) * t; bar(u - half, u + half, y - .018, y + .018, -.2); }
  if (kind !== 'french') return;
  kit.material = 'iron';
  for (const y of [y0 + .1, y0 + .98]) f.block(u - half, u + half, y, y + .04, -.08, -.03);
  for (let i = 1; i < 8; i++) f.block(u - half + i * .125 - .011, u - half + i * .125 + .011, y0 + .14, y0 + .98, -.066, -.044, false, false);
}

function sill(kit: MeshKit, f: Facade, u: number) { kit.material = 'stoneOld'; f.block(u - .75, u + .75, FLOOR - .16, FLOOR, 0, .16); }

/** The gable of the old photograph: a string over the ground floor and a pediment, its raking line above the window and its base line broken by it. */
function pediment(kit: MeshKit, f: Facade, e: number) {
  kit.material = 'white'; f.block(-e, e, 24.55, 24.75, 0, .06);
  const base = 30.62, thick = .2, d = .08, k = (THEN.RIDGE - THEN.EAVES) / e, line = (u: number) => THEN.RIDGE - .82 - u * k, out = (line(0) - base) / k, inn = (line(0) - thick - base - thick) / k;
  kit.material = 'stoneOld';
  for (const s of [-1, 1]) {
    f.block(Math.min(s * 1.45, s * out), Math.max(s * 1.45, s * out), base, base + thick, 0, d);
    const q = (u: number, y: number, z: number) => f.at(s * u, y, z);
    kit.quad(q(0, line(0) - thick, d), q(inn, line(inn) - thick, d), q(inn + thick / k, line(inn) - thick, d), q(0, line(0), d), f.out);
    kit.quad(q(0, line(0), 0), q(out, base, 0), q(out, base, d), q(0, line(0), d), UP); kit.quad(q(0, line(0) - thick, 0), q(inn, line(inn) - thick, 0), q(inn, line(inn) - thick, d), q(0, line(0) - thick, d), DOWN);
  }
}

/** Steps on three sides of a landing before a door, down to the ground that is there. */
function steps(kit: MeshKit, f: Facade, land: number, half: number, deep: number, tread: number, detail: Detail) {
  const n = Math.min(12, Math.round((FLOOR - land) / .17)); if (n < 1) return;
  kit.material = 'stoneOld';
  if (detail === 2) { f.block(-half, half, land - .3, FLOOR, 0, deep); return; }
  for (let i = 0; i < n; i++) f.block(-half - i * tread, half + i * tread, i === n - 1 ? land - .4 : FLOOR - (i + 1) * .17 - .02, FLOOR - i * .17, 0, deep + i * tread);
}

/** The landing of the middle door today, with a flight along the wall on its left and an iron rail (photograph e7ab534). */
function perron(kit: MeshKit, f: Facade, land: (u: number) => number, detail: Detail) {
  const deep = 1.35, half = 1.05, run = .3, rise = .17, low = land(-half - 2.5), n = Math.max(1, Math.min(18, Math.round((FLOOR - low) / rise) - 1)), foot = low - .5;
  kit.material = 'stoneOld'; f.block(-half, half, foot, FLOOR, 0, deep);
  if (detail === 2) return;
  for (let i = 0; i < n; i++) f.block(-half - (i + 1) * run, -half - i * run, foot, FLOOR - (i + 1) * rise, 0, deep);
  if (detail > 0) return;
  kit.material = 'iron'; const d = deep - .06, end = -half - n * run, top = .92, bar = .02;
  const post = (u: number, y: number) => f.block(u - bar, u + bar, y, y + top, d - bar, d + bar), v = (u: number, y: number, z = 0) => f.at(u, y, d + z);
  for (const u of [-half + .06, 0, half - .06]) post(u, FLOOR);
  for (let i = 2; i <= n; i += 3) post(-half - (i - .5) * run, FLOOR - i * rise);
  f.block(-half, half, FLOOR + top - .02, FLOOR + top + .03, d - bar, d + bar);
  for (const h of [top, top / 2]) kit.beam(v(-half + .06, FLOOR + h), v(end + run / 2, FLOOR - n * rise + h), .045, .045, f.out, [true, true]);
}

/** Two tiled wings: hipped where they meet, gabled at both ends, and the small gable in the middle of the river front. */
function roof(kit: MeshKit, ring: readonly P[], river: Facade, { EAVES, RIDGE }: Roof, detail: Detail) {
  const D = Math.hypot(ring[2][0] - ring[1][0], ring[2][1] - ring[1][1]), W = Math.hypot(ring[4][0] - ring[5][0], ring[4][1] - ring[5][1]);
  const [o, e] = ring, S = Math.hypot(e[0] - o[0], e[1] - o[1]), sx = (e[0] - o[0]) / S, sz = (e[1] - o[1]) / S, last = ring[5];
  const L = Math.hypot(last[0] - o[0], last[1] - o[1]), dx = (last[0] - o[0]) / L, dz = (last[1] - o[1]) / L;
  // both gable walls stand a little askew to the long sides: `s1` and `d1` are measured from the wall itself
  const skew = ring[2][0] - e[0], skewZ = ring[2][1] - e[1], turn = ring[4][0] - last[0], turnZ = ring[4][1] - last[1];
  const at = (s: number, d: number, y: number) => {
    let x = o[0] + sx * s + dx * d, z = o[1] + sz * s + dz * d;
    if (s > S) { const k = d / D; x = e[0] + skew * k + sx * (s - S); z = e[1] + skewZ * k + sz * (s - S); }
    if (d > L) { const k = s / W; x = last[0] + turn * k + dx * (d - L); z = last[1] + turnZ * k + dz * (d - L); }
    return v3(x, y, z);
  };
  const over = .45, verge = .3, r = D / 2, q = W / 2, y = EAVES - over * (RIDGE - EAVES) / r, s1 = S + verge, d1 = L + verge, T = .13;
  const corner = at(-over, -over, y), knot = at(q, r, RIDGE);
  // the eaves over the yard keep to its two walls, which do not run quite parallel to the outer ones
  const [toBack, toEnd] = [ring[2], ring[4]].map(([x, z]) => v3(x - ring[3][0], 0, z - ring[3][1]).normalize()), valley = v3(ring[3][0], y, ring[3][1]).addScaledVector(toBack.clone().add(toEnd), over / toBack.clone().cross(toEnd).length());
  // the eaves of the river side stop at the shoulders of the small gable
  const c0 = S / 2 - PEAK.reach, c1 = S / 2 + PEAK.reach;
  // and behind its window they begin only past the glass
  const m0 = S / 2 - PEAK.half, m1 = S / 2 + PEAK.half, in0 = .3, yIn = EAVES + in0 * (RIDGE - EAVES) / r;
  kit.material = 'tile'; for (const [a, b, d, h] of [[c0, m0, 0, EAVES], [m0, m1, in0, yIn], [m1, c1, 0, EAVES]]) kit.quad(at(a, d, h), at(b, d, h), at(b, r, RIDGE), at(a, r, RIDGE), UP);
  for (const [s, k] of [[c0, 1], [c1, -1]]) kit.quad(at(s, -over, y - T), at(s, 0, y - T), at(s, 0, EAVES), at(s, -over, y), v3(k * sx, 0, k * sz));
  const slopes = [
    [corner, at(c0, -over, y), at(c0, r, RIDGE), knot], [at(c1, -over, y), at(s1, -over, y), at(s1, r, RIDGE), at(c1, r, RIDGE)], [at(-over, d1, y), corner, knot, at(q, d1, RIDGE)],
    [at(s1, D + over, y), valley, knot, at(s1, r, RIDGE)], [valley, at(W + over, d1, y), at(q, d1, RIDGE), knot],
  ];
  for (const [a, b, c, d] of slopes) {
    kit.material = 'tile'; kit.quad(a, b, c, d, UP);
    const drop = (p: typeof a) => p.clone().setY(p.y - T), out = b.clone().sub(a).cross(UP);
    // edge of the tiles, seen from outside, and the plaster soffit below it
    const away = a.clone().add(b).sub(c).sub(d).setY(0); kit.quad(drop(a), drop(b), b, a, out.dot(away) > 0 ? out : out.negate());
    kit.material = 'white'; const inward = b.clone().sub(a).cross(UP).setY(0).normalize(); inward.multiplyScalar(inward.dot(away) > 0 ? -over : over); kit.quad(drop(a), drop(b), drop(b).add(inward), drop(a).add(inward), DOWN);
  }
  kit.material = 'tile';
  for (const [a, b, to] of [[at(s1, -over, y), at(s1, r, RIDGE), v3(sx, 0, sz)], [at(s1, r, RIDGE), at(s1, D + over, y), v3(sx, 0, sz)], [at(-over, d1, y), at(q, d1, RIDGE), v3(dx, 0, dz)], [at(q, d1, RIDGE), at(W + over, d1, y), v3(dx, 0, dz)]] as const) {
    const [p, q] = [a, b].map((v) => v.clone().setY(v.y - T)), [m, n] = [p, q].map((v) => v.clone().addScaledVector(to, -verge - .02));
    kit.material = 'tile'; kit.quad(p, q, b, a, to); kit.material = 'white'; kit.quad(p, q, n, m, DOWN);
    // the box of the eaves is closed under the verge
    const [f, g] = p.y < q.y ? [p, q] : [q, p], in1 = g.clone().sub(f).setY(0).normalize(), e0 = f.clone().addScaledVector(in1, over), e1 = e0.clone().setY(EAVES - T), wallward = v3(...to.toArray()).multiplyScalar(-verge - .02);
    kit.tri(f, e0, e1, to); kit.quad(e0, e1, e1.clone().add(wallward), e0.clone().add(wallward), in1);
  }

  // the small gable: its top, the shoulders that sweep down to the eaves in the plane of the wall, its cheeks and its own two slopes
  const { half, eave, apex, reach: wide } = PEAK, into = (v: number) => -Math.max(0, (v - EAVES) / (RIDGE - EAVES) * r), pitch = (apex - eave) / half, high = 32.3;
  const sweep = (detail === 2 ? [0, 1] : [0, .2, .4, .6, .8, 1]).map((t) => [half + (wide - half) * t, EAVES + .02 + (high - EAVES - .02) * (1 - t) ** 1.7]);
  kit.material = 'white'; kit.tri(river.at(-half, eave, 0), river.at(half, eave, 0), river.at(0, apex, 0), river.out);
  for (const s of [-1, 1]) {
    const side = river.at(s, 0, 0).sub(river.at(0, 0, 0)), k = s * (half + .13), foot = eave - .13 * pitch, q = (u: number, y: number, d: number) => river.at(u, y, d);
    kit.material = 'white'; kit.tri(q(s * half, EAVES, 0), q(s * half, eave, 0), q(s * half, eave, into(eave)), side);
    for (let i = 0; i + 1 < sweep.length; i++) {
      const [[a, y0], [b, y1]] = [sweep[i], sweep[i + 1]], low = EAVES - .03;
      kit.material = 'white'; kit.quad(q(s * a, low, 0), q(s * b, low, 0), q(s * b, y1, 0), q(s * a, y0, 0), river.out);
      kit.material = 'stoneOld'; kit.quad(q(s * a, y0, .05), q(s * b, y1, .05), q(s * b, y1, into(y1)), q(s * a, y0, into(y0)), UP);
      if (detail === 0) kit.quad(q(s * a, y0 - .06, .05), q(s * b, y1 - .06, .05), q(s * b, y1, .05), q(s * a, y0, .05), river.out), kit.quad(q(s * a, y0 - .06, 0), q(s * b, y1 - .06, 0), q(s * b, y1 - .06, .05), q(s * a, y0 - .06, .05), DOWN);
    }
    kit.material = 'tile'; kit.quad(q(k, foot + .08, .2), q(0, apex + .08, .2), q(0, apex + .08, into(apex + .08)), q(k, foot + .08, into(foot + .08)), UP);
    if (detail === 2) continue;
    kit.material = 'stoneOld'; kit.quad(q(k, foot - .05, .2), q(0, apex - .05, .2), q(0, apex + .08, .2), q(k, foot + .08, .2), river.out);
    kit.quad(q(k, foot - .05, .2), q(0, apex - .05, .2), q(0, apex - .05, 0), q(k, foot - .05, 0), DOWN); kit.quad(q(k, foot - .05, 0), q(s * half, eave - .05, 0), q(s * half, eave - .05, into(eave)), q(k, foot - .05, into(eave)), DOWN);
    kit.quad(q(k, foot - .05, .2), q(k, foot + .08, .2), q(k, foot + .08, into(foot + .08)), q(k, foot - .05, into(foot + .08)), side);
  }
}

/** length of the engine house along the mill, m */
const HOUSE = 13.1;
/** Engine and boiler house in the inner corner, on the plan of 1900 and gone today: 13.1 by 10.75 m, one storey under the sills of the mill. */
function engineHouse(kit: MeshKit, back: Facade, l: number, foot: number, land: (u: number, d: number) => number, detail: Detail) {
  const u1 = l / 2, u0 = u1 - HOUSE, deep = 10.75, floor = Math.max(GROUND, land((u0 + u1) / 2, deep + .5)), eave = floor + 3.5, high = Math.min(FIRST + .9, eave + 3.2);
  const o = back.at(u0, 0, deep / 2), n = back.at(-1, 0, 0).sub(back.at(0, 0, 0)), side = facade(kit, o.x, o.z, n.x, n.z), c = back.at((u0 + u1) / 2, 0, deep), front = facade(kit, c.x, c.z, back.out.x, back.out.z);
  for (const [f, half, holes] of [[side, deep / 2, [-2.2, 2.15].map((u): Opening => ({ u, half: .5, y0: floor + 1.1, spring: floor + 2.8, rise: 0 }))],
    [front, HOUSE / 2, [-2.85, 3.85].map((u): Opening => ({ u, half: 1.1, y0: floor + .05, spring: floor + 2.9, rise: 0 }))]] as const) {
    kit.material = 'white';
    if (detail === 2) { f.panel(-half, half, foot, eave, 0); continue; }
    f.wall(-half, half, foot, eave, holes, 1, { depth: .22, reveal: 'stoneOld', back: f === front ? 'timber' : 'glass' });
    for (const w of holes) {
      if (f === side) { dress(kit, f, w, 'window', detail); continue; }
      kit.material = 'stoneOld'; f.surround(w, .17, .05, 1);
      // two leaves of boards
      if (detail === 0) { kit.material = 'timberDark'; for (const x of [-.98, -.5, 0, .5, .98]) f.block(w.u + x - .04, w.u + x + .04, w.y0, w.spring, -.22, -.18); for (const y of [.35, 1.5, 2.6]) f.block(w.u - 1.06, w.u + 1.06, w.y0 + y - .06, w.y0 + y + .06, -.22, -.19); }
    }
  }
  // a lean-to against the mill, its eaves over the front and the free side
  const y = (d: number) => high + (eave - high) * d / deep, a = u0 - .25, z = deep + .4, T = .1;
  kit.material = 'white'; kit.tri(back.at(u0, eave, deep), back.at(u0, eave, 0), back.at(u0, high, 0), n);
  kit.material = 'tile'; kit.quad(back.at(a, y(z), z), back.at(u1, y(z), z), back.at(u1, high, 0), back.at(a, high, 0), UP);
  kit.quad(back.at(a, y(z) - T, z), back.at(u1, y(z) - T, z), back.at(u1, y(z), z), back.at(a, y(z), z), back.out); kit.quad(back.at(a, high - T, 0), back.at(a, y(z) - T, z), back.at(a, y(z), z), back.at(a, high, 0), n);
  kit.material = 'white'; kit.quad(back.at(a, y(z) - T, z), back.at(u1, y(z) - T, z), back.at(u1, eave - T, deep), back.at(a, eave - T, deep), DOWN); kit.quad(back.at(a, high - T, 0), back.at(a, y(z) - T, z), back.at(u0, y(z) - T, z), back.at(u0, high - T, 0), DOWN);
}

/** A stack near the eaves of the river side, on the old photograph. Its line of sight leaves its place along the front open to some four metres. */
function chimney(kit: MeshKit, f: Facade) {
  const u = -9.5, d = -1.35, c = f.at(u, 0, d), g = facade(kit, c.x, c.z, -f.out.x, -f.out.z), w = .42;
  for (const [mat, e, y0, y1] of [['white', w, 31.3, 35.3], ['stoneOld', w + .1, 35.3, 35.48]] as const) { kit.material = mat; f.block(u - e, u + e, y0, y1, d, d + e); g.block(-e, e, y0, y1, 0, e); }
}
