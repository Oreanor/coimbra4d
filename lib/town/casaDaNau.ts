import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { CompoundRoof, House, P } from './city.ts';
import { archAt, rim } from './glazing.ts';
import { compoundFaces, elevation, roofHeight, wallProfile } from './roofPlanes.ts';

/**
 * Casa da Nau, about 1530, on the wedge between Rua Joaquim António de Aguiar (west) and Rua das Esteirinhas (east). The prow and
 * the east wall are off photographs of the 20th century and the painting of 1934, the west wall off photographs of 2025,
 * the roof off the laser of 2024; the wall to the little square is a guess. Five rows of openings to Aguiar, three storeys to the square. Dossier: sites/coimbra-timeline/dossiers/casa-da-nau/README.md
 */
const SEED = 533677696;
export const isCasaDaNau = (h: House, year: number) => h.seed === SEED && h.outline?.length === 6 && h.outline[0][0] === -237.9 && year >= 1530;

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const V: P[] = [[-237.9, 156.7], [-242, 174.5], [-235.2, 175.4], [-232, 174.5], [-229.7, 165.3], [-234.3, 153]];
const SLOPES: CompoundRoof['slopes'] = [[.6068, .1438, 64.31], [-.5448, -.1459, 69.66], [-.0779, .4283, 64.42], [-.5803, .3079, 66.19]];
const GROUPS = [[0, 1, 2, 3]];
const FOOT = 47.9, DECK = 61.1, RAIL = 62.2;

const along = (a: P, b: P, d: number): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
/** The face from `a` to `b`, left to right as seen from outside, measured from `a`. */
function face(kit: MeshKit, a: P, b: P) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { l, f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l) };
}
/** The ring with every edge moved out by its own overhang. */
function widened(ring: P[], out: number[]): P[] {
  const line = ring.map((a, i) => { const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return [nx, nz, nx * a[0] + nz * a[1] + out[i]]; });
  return ring.map((_, i) => { const [a, b, c] = line[(i + ring.length - 1) % ring.length], [d, e, f] = line[i], k = a * e - b * d; return [(c * e - b * f) / k, (a * f - c * d) / k]; });
}

type Kind = 'sash' | 'door' | 'twin' | 'arch' | 'low';
type Hole = { u: number; w: number; y0: number; y1: number; kind?: Kind };

export function casaDaNau(kit: MeshKit, h: House, year: number, detail: Detail) {
  // Sashes came late to these houses; before them boards stand half open over a dark room.
  const glazed = year >= 1750, WALL = year === 2026 ? 'limeSand' : 'limeFaint', STONE = 'stoneOld', n = detail === 0 ? 10 : 6;
  const opening = ({ u, w, y0, y1, kind }: Hole, l: number): Opening => { const rise = kind === 'arch' ? w / 2 : 0; return { u: u - l / 2, half: w / 2, y0, spring: y1 - rise, rise }; };
  const dress = (f: Facade, o: Opening, kind: Kind) => {
    const { u, half, y0, spring, rise } = o, D = -.2;
    kit.material = STONE;
    f.surround(o, .15, .035, n);
    if (kind !== 'door' && kind !== 'low') f.block(u - half - .22, u + half + .22, y0 - .13, y0, 0, .1);
    if (kind === 'twin') { f.block(u - .06, u + .06, y0 + .12, spring - .14, -.12, 0); for (const y of [y0, spring - .14]) f.block(u - .1, u + .1, y, y + .14, -.14, .02); }
    if (detail > 0) return;
    if (kind === 'door' || kind === 'low') { kit.material = 'timberDark'; for (let i = 1; i < 5; i++) f.block(u - half + i * half * .4 - .012, u - half + i * half * .4 + .012, y0, spring, D, D + .02); return; }
    if (!glazed) { kit.material = 'timberWorn'; for (const s of [-1, 1]) f.block(u + s * half * .74 - half * .24, u + s * half * .74 + half * .24, y0, spring, D, D + .05); return; }
    const bar = (a: number, b: number, c: number, d: number, out = .04) => f.block(a, b, c, d, D, D + out), mid = (y0 + spring + rise) / 2;
    kit.material = 'white';
    for (const s of [-1, 1]) bar(u + s * (half - .035) - .035, u + s * (half - .035) + .035, y0, spring, .07);
    bar(u - half, u + half, y0, y0 + .07, .07); bar(u - half, u + half, mid - .035, mid + .035, .07);
    if (rise) rim(f, o, n, .07, D + .07); else bar(u - half, u + half, spring - .07, spring, .07);
    for (const s of [-1, 1]) { const at = u + s * half / 3; bar(at - .013, at + .013, y0, archAt(o, n, at)); } // up to the arch as it is drawn
    for (const t of [.25, .75]) { const y = y0 + (spring + rise - y0) * t; if (y < spring) bar(u - half, u + half, y - .013, y + .013); }
  };
  const wall = (f: Facade, l: number, y0: number, y1: number, holes: Hole[], skin = WALL) => {
    const list = holes.map((h): [Opening, Kind] => [opening(h, l), h.kind ?? 'sash']).sort((a, b) => a[0].u - b[0].u);
    const back = (kind: Kind) => kind === 'door' || kind === 'low' ? 'door' : glazed ? 'glass' : 'dark';
    kit.material = skin;
    if (detail === 2) { f.panel(-l / 2, l / 2, y0, y1, 0); for (const [o, kind] of list) { kit.material = back(kind); f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise * .7, .03); } return; }
    f.wall(-l / 2, l / 2, y0, y1, list.map(([o]) => o), n, { depth: .2, reveal: STONE });
    for (const [o, kind] of list) { kit.material = back(kind); f.fill(o, -.2, n); dress(f, o, kind); }
  };
  /** From a level line up to the measured roof. */
  const crown = (a: P, b: P, y: number) => {
    const { f, l } = face(kit, a, b), line = wallProfile(SLOPES, V[0], a, b, GROUPS);
    kit.material = WALL;
    for (let i = 1; i < line.length; i++) { const [s, p] = line[i - 1], [t, q] = line[i]; kit.quad(f.at((s - .5) * l, y, 0), f.at((t - .5) * l, y, 0), f.at((t - .5) * l, q, 0), f.at((s - .5) * l, p, 0), f.out); }
  };

  // ---- the prow: a narrow corner limed like the walls, the face with the windows, a narrow return to Aguiar
  const tip = along(V[5], V[4], .45), a = along(V[5], V[0], .45), c = along(V[0], V[5], .75), d = along(V[0], V[1], .75), chain = [tip, a, c, d];
  const tiers: [number, number, Hole[], Hole[]][] = [
    [FOOT, 54.65, [{ u: 2.3, w: .95, y0: 50.72, y1: 52.55, kind: 'low' }], [{ u: .55, w: .4, y0: 53.3, y1: 54.15 }]],
    [54.65, 57.6, [{ u: 1.75, w: 1.05, y0: 55.45, y1: 56.75 }], [{ u: .55, w: .42, y0: 55.5, y1: 56.7 }]],
    [57.6, DECK, [{ u: 1.75, w: 1.15, y0: 58.9, y1: 60.4 }], [{ u: .55, w: .42, y0: 59, y1: 60.3 }]],
  ];
  for (const [y0, y1, front, turn] of tiers) for (const [i, holes] of [[0, []], [1, front], [2, turn]] as [number, Hole[]][]) {
    const s = face(kit, chain[i], chain[i + 1]); wall(s.f, s.l, y0, y1, holes);
  }
  /** A stone moulding drawn round the prow, closed at both ends. */
  const moulding = (y0: number, y1: number, out: number, skin = STONE) => {
    const rim = widened([...chain, V[3]], [out, out, out, 0, 0]);
    // the first and last corners run straight on along their walls
    const e = along(V[5], V[4], .45 + .02), g = along(V[0], V[1], .75 + .02), nearEast = face(kit, V[4], V[5]).f.out, nearWest = face(kit, V[0], V[1]).f.out;
    const outer: P[] = [[e[0] + nearEast.x * out, e[1] + nearEast.z * out], rim[1], rim[2], [g[0] + nearWest.x * out, g[1] + nearWest.z * out]], inner: P[] = [e, a, c, g];
    kit.material = skin;
    for (let i = 0; i < 3; i++) {
      const [p, q, r, s] = [outer[i], outer[i + 1], inner[i + 1], inner[i]], at = (k: P, y: number) => v3(k[0], y, k[1]), f = face(kit, p, q).f;
      kit.quad(at(p, y0), at(q, y0), at(q, y1), at(p, y1), f.out); kit.quad(at(p, y1), at(q, y1), at(r, y1), at(s, y1), UP); kit.quad(at(p, y0), at(q, y0), at(r, y0), at(s, y0), DOWN);
      if (i === 0) kit.quad(at(p, y0), at(s, y0), at(s, y1), at(p, y1), nearEast.clone().set(-f.out.z, 0, f.out.x).negate());
      if (i === 2) kit.quad(at(q, y0), at(r, y0), at(r, y1), at(q, y1), nearEast.clone().set(-f.out.z, 0, f.out.x));
    }
  };
  for (const [y0, y1, out] of [[54.55, 54.8, .16], [57, 57.2, .13], [58, 58.17, .1], [60.72, 60.95, .16]] as const) moulding(y0, y1, detail === 2 ? out * .7 : out);

  // ---- the veranda over it: a three-cornered floor behind a parapet, one column at the tip
  const E1 = along(V[5], V[4], 2.05), W1 = along(V[5], V[0], 4.35), top = (p: P, y: number) => v3(p[0], y, p[1]);
  kit.material = STONE;
  kit.fan([V[5], W1, E1].map((p) => top(p, DECK + .02)), UP);
  kit.fan([V[5], W1, E1].map((p) => top(p, 60.97)), DOWN); kit.fan([W1, V[0], d].map((p) => top(p, DECK)), DOWN);
  {
    // the wall of the room behind, with its arched door
    const s = face(kit, E1, W1);
    { const g = face(kit, W1, V[0]); kit.material = WALL; g.f.panel(-g.l / 2, g.l / 2, DECK, 63.5, 0); crown(W1, V[0], 63.5); }
    wall(s.f, s.l, DECK, 62.98, [{ u: s.l * .52, w: .95, y0: DECK + .02, y1: 62.85, kind: 'arch' }]); crown(E1, W1, 62.98);
    // the parapet bulges a hand's breadth over the walls below
    const out = widened([V[5], W1, E1], [.12, 0, .12]), inner = widened([V[5], W1, E1], [-.1, 0, -.1]);
    for (const [i, j] of [[2, 0], [0, 1]]) {
      const p = out[i], q = out[j], r = inner[j], t = inner[i], f = face(kit, p, q).f;
      kit.material = WALL; kit.quad(top(p, 60.95), top(q, 60.95), top(q, RAIL - .1), top(p, RAIL - .1), f.out); kit.quad(top(t, DECK), top(r, DECK), top(r, RAIL - .1), top(t, RAIL - .1), f.out.clone().negate());
      kit.material = STONE; kit.quad(top(p, 60.95), top(q, 60.95), top(r, 60.95), top(t, 60.95), DOWN);
      const o = face(kit, p, q); if (detail < 2) { o.f.block(-o.l / 2, o.l / 2, RAIL - .1, RAIL, -.24, .04); o.f.block(-o.l / 2, o.l / 2, 61.2, 61.32, 0, .05); } else kit.quad(top(p, RAIL - .1), top(q, RAIL - .1), top(r, RAIL - .1), top(t, RAIL - .1), UP);
    }
    for (const [p, q] of [[out[1], inner[1]], [inner[2], out[2]]]) { kit.material = WALL; const f = face(kit, p, q); kit.quad(top(p, 60.95), top(q, 60.95), top(q, RAIL), top(p, RAIL), f.f.out); kit.quad(top(p, 60.95), top(q, 60.95), top(q, RAIL), top(p, RAIL), f.f.out.clone().negate()); }
    // column, plates and the little roof with its ridge running back from the tip
    const mid: P = [(E1[0] + W1[0]) / 2, (E1[1] + W1[1]) / 2], foot = along(V[5], mid, .22), nose = along(V[5], mid, -.45), h0 = 63.05, ridge = 63.72;
    const cx = foot[0], cz = foot[1];
    kit.material = STONE; kit.box(cx, cz, RAIL, RAIL + .12, .13, .13);
    kit.box(cx, cz, RAIL + .12, 63.3, .075, .075); kit.box(cx, cz, 63.3, 63.46, .13, .13);
    const wide = along(E1, W1, -.45), far = along(W1, E1, -.12), back = along(mid, V[5], -.35);
    for (const [low, sign] of [[wide, 1], [far, -1]] as const) {
      const lead: P = [low[0], low[1]], ring = [top(nose, ridge - .02), top(lead, h0 - (sign > 0 ? .1 : 0)), top(back, ridge + .12)];
      kit.material = 'tileOld'; kit.fan(ring, UP);
      kit.material = 'timberWorn'; kit.fan(ring.map((p) => p.clone().setY(p.y - .1)), DOWN);
      kit.material = 'tileOld'; const e = ring[1].clone().sub(ring[0]), side = v3(-e.z, 0, e.x).multiplyScalar(sign > 0 ? 1 : -1);
      for (const k of [1, -1]) kit.quad(ring[0], ring[1], ring[1].clone().setY(ring[1].y - .1), ring[0].clone().setY(ring[0].y - .1), side.clone().multiplyScalar(k));
      if (detail < 2) { kit.material = 'timberWorn'; kit.beam(v3(cx, 63.5, cz), v3(lead[0], h0 - .16, lead[1]), .1, .13, UP, [true, true]); }
    }
  }

  // ---- east wall: almost blank below, an arched light, the stone oriel and the jettied end of the upper floor
  {
    const { f, l } = face(kit, V[4], tip), u = (t: number) => l + .45 - t; // t is counted from the tip
    wall(f, l, FOOT, DECK, [{ u: u(7), w: 1.05, y0: 58.55, y1: 60 }]);
    const s = face(kit, V[4], E1), m = (t: number) => s.l + 2.05 - t;
    wall(s.f, s.l, DECK, 62.98, [{ u: m(2.85), w: .7, y0: 61.25, y1: 62.75, kind: 'arch' }]); crown(V[4], E1, 62.98);
    /** A room standing out from the wall between t0 and t1. */
    const bay = (t0: number, t1: number, deep: number, y0: number, y1: number, hole: Hole, skin: string) => {
      const at = (t: number, k: number): P => { const p = along(V[5], V[4], t); return [p[0] + s.f.out.x * k, p[1] + s.f.out.z * k]; };
      const q = face(kit, at(t1, deep), at(t0, deep)); wall(q.f, q.l, y0, y1, [hole], skin);
      kit.material = skin;
      for (const [p, r] of [[at(t0, deep), at(t0, 0)], [at(t1, 0), at(t1, deep)]]) { const g = face(kit, p, r); g.f.panel(-g.l / 2, g.l / 2, y0, y1, 0); }
      kit.quad(...([[t0, 0], [t1, 0], [t1, deep], [t0, deep]].map(([t, k]) => top(at(t, k), y0)) as [ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>]), DOWN);
      return at;
    };
    const at = bay(3.5, 5.4, .6, 61.55, 63.85, { u: .95, w: 1, y0: 62.05, y1: 63.3 }, STONE);
    kit.material = STONE;
    // its corbel tapers to a point, its own hipped roof runs into the main one
    for (const [k0, k1, y] of [[.62, .5, 61.37], [.5, .34, 61.2], [.34, .16, 61.02]] as const) { const g = face(kit, at(5.4 - (.6 - k0) * 1.1, 0), at(3.5 + (.6 - k0) * 1.1, 0)); g.f.block(-g.l / 2, g.l / 2, y, y + .18, 0, k0); if (k1 === .16 && detail < 2) g.f.block(-.22, .22, y - .28, y, 0, .2); }
    if (detail < 2) { const g = face(kit, at(5.4, .6), at(3.5, .6)); g.f.block(-g.l / 2 - .06, g.l / 2 + .06, 63.62, 63.85, -.6, .08); }
    const eave = [at(3.3, .85), at(5.6, .85)], root = [at(3.3, -.5), at(5.6, -.5)], peak = at(4.45, -.1);
    kit.material = 'tileOld';
    kit.tri(top(eave[1], 63.88), top(eave[0], 63.88), top(peak, 64.55), UP); kit.tri(top(eave[0], 63.88), top(root[0], 63.88), top(peak, 64.55), UP); kit.tri(top(root[1], 63.88), top(eave[1], 63.88), top(peak, 64.55), UP);
    kit.fan([root[0], eave[0], eave[1], root[1]].map((p) => top(p, 63.85)), DOWN);
    const end = bay(10.4, 13.5, .42, 60.7, 63.72, { u: .95, w: 1.05, y0: 62, y1: 63.4 }, WALL);
    const lid = [end(10.2, -.25), end(10.2, .62), end(13.75, .62), end(13.75, -.25)], y = [64.12, 63.72, 63.72, 64.12];
    for (const [skin, drop, way] of [['tileOld', 0, UP], ['timberWorn', .1, DOWN]] as const) { kit.material = skin; kit.fan(lid.map((p, i) => top(p, y[i] - drop)), way); }
    kit.material = 'tileOld'; for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) kit.quad(top(lid[i], y[i] - .1), top(lid[j], y[j] - .1), top(lid[j], y[j]), top(lid[i], y[i]), v3(-(lid[i][1] - lid[j][1]), 0, lid[i][0] - lid[j][0]));
  }

  // ---- west wall to Aguiar, off photographs of August 2025: five rows; two flat stone bays join the windows of two floors
  {
    const { f, l } = face(kit, d, V[1]);
    wall(f, l, FOOT, 52.3, [{ u: 2.8, w: .85, y0: 50.05, y1: 51.95, kind: 'door' }, { u: 5, w: 1, y0: 49.8, y1: 51.8, kind: 'door' }, { u: 9.4, w: 1.5, y0: 49.52, y1: 51.82, kind: 'door' },
      { u: 13.2, w: 1, y0: 49.37, y1: 51.37, kind: 'door' }, { u: 15.4, w: 1.05, y0: 49.55, y1: 50.65 }]);
    wall(f, l, 52.3, 54.65, [{ u: 5.3, w: .95, y0: 52.8, y1: 54.05 }, { u: 9.5, w: 1, y0: 52.8, y1: 54.05 }, { u: 15.3, w: 1.05, y0: 52.8, y1: 54.05 }]);
    const BAYS = [5.9, 10.5], half = 1.15, deep = .26;
    wall(f, l, 54.65, 57.8, [{ u: 15.3, w: 1, y0: 55.2, y1: 56.75 }]);
    wall(f, l, 57.8, DECK, [{ u: 15.3, w: 1, y0: 58.6, y1: 59.75 }]);
    // over the second floor of the end column a hood, bent a little
    if (detail < 2) { kit.material = STONE; f.surround({ u: 15.3 - l / 2, half: .72, y0: 57, spring: 57.1, rise: .16 }, .13, .16, n, false); }
    for (const at of BAYS) {
      const along0 = (u: number): P => { const q = f.at(u - l / 2, 0, deep); return [q.x, q.z]; }, g = face(kit, along0(at - half), along0(at + half));
      wall(g.f, g.l, 54.8, 57.6, [{ u: half, w: 1.45, y0: 55.45, y1: 56.75, kind: 'twin' }], STONE); wall(g.f, g.l, 57.6, 60.72, [{ u: half, w: 1.3, y0: 58.9, y1: 60.3 }], STONE);
      kit.material = STONE;
      for (const k of [-1, 1]) { const u = at - l / 2 + k * half; kit.quad(f.at(u, 54.8, 0), f.at(u, 54.8, deep), f.at(u, 60.72, deep), f.at(u, 60.72, 0), f.at(k, 0, 0).sub(f.at(0, 0, 0))); }
      for (const [y0, y1, o] of [[54.55, 54.8, .4], [57, 57.2, .36], [58, 58.17, .33], [60.72, 60.95, .4]] as const) f.block(at - l / 2 - half - .1, at - l / 2 + half + .1, y0, y1, 0, o);
    }
    kit.material = STONE; f.block(-l / 2, l / 2, 54.55, 54.8, 0, .14); f.block(-l / 2, l / 2, 60.72, 60.95, 0, .14);
    const s = face(kit, V[0], V[1]);
    wall(s.f, s.l, DECK, 63.5, [6.3, 11.1, 16.05].map((u) => ({ u, w: .95, y0: 62.05, y1: 63.1 }))); crown(V[0], V[1], 63.5);
    // the foot in rough grey plaster falls with the street, broken by the doors
    kit.material = 'stoneDark';
    for (const [u0, u1] of [[0, 2.2], [3.4, 4.35], [5.65, 8.5], [10.3, 12.55], [13.85, l]]) {
      const y = (u: number) => 51.05 - .108 * u, [p, q] = [u0 - l / 2, u1 - l / 2];
      kit.quad(f.at(p, FOOT, .05), f.at(q, FOOT, .05), f.at(q, y(u1), .05), f.at(p, y(u0), .05), f.out); kit.quad(f.at(p, y(u0), .05), f.at(q, y(u1), .05), f.at(q, y(u1), 0), f.at(p, y(u0), 0), UP);
    }
    // under the eaves a scratched frieze, stone brackets, a cornice and the spouts like small cannon
    s.f.block(-s.l / 2, s.l / 2, 63.72, 63.92, 0, .34);
    if (detail < 2) {
      kit.material = 'limeTan'; s.f.block(-s.l / 2, s.l / 2, 63.2, 63.5, 0, .02);
      kit.material = STONE; const count = detail ? 9 : 18;
      for (let i = 0; i < count; i++) { const u = -s.l / 2 + .3 + (s.l - .6) * i / (count - 1); s.f.block(u - .09, u + .09, 63.5, 63.72, 0, .28); }
      for (let i = 0; i < 5; i++) { const u = -s.l / 2 + 1.2 + (s.l - 2.4) * i / 4; kit.beam(s.f.at(u, 63.83, .2), s.f.at(u, 63.76, .95), .13, .13, UP, [true, true]); if (!detail) kit.beam(s.f.at(u, 63.775, .82), s.f.at(u, 63.76, .97), .18, .18, UP, [true, true]); }
    }
  }

  // ---- the little square: a door and plain windows, not seen on any picture; then the shared walls
  {
    const { f, l } = face(kit, V[3], V[4]);
    wall(f, l, FOOT, 57.1, [{ u: 3.2, w: 1.1, y0: 53.15, y1: 55.4, kind: 'door' }, { u: 6.6, w: .9, y0: 54.3, y1: 55.5 }]);
    wall(f, l, 57.1, 60.7, [{ u: 3.2, w: 1, y0: 58.5, y1: 59.95 }, { u: 6.6, w: 1, y0: 58.5, y1: 59.95 }]);
    wall(f, l, 60.7, 63.6, [{ u: 3.2, w: 1, y0: 61.7, y1: 63.05 }, { u: 6.6, w: 1, y0: 61.7, y1: 63.05 }]); crown(V[3], V[4], 63.6);
    for (const [p, q] of [[V[1], V[2]], [V[2], V[3]]]) { const g = face(kit, p, q); kit.material = WALL; g.f.panel(-g.l / 2, g.l / 2, FOOT, 63.6, 0); crown(p, q, 63.6); }
  }

  // ---- a dark plinth climbs with Rua das Esteirinhas
  {
    const { f, l } = face(kit, V[4], tip), y = (u: number) => 51.95 + (53.95 - 51.95) * Math.min(1, Math.max(0, (l / 2 - u) / (l * .8))), cut = [-l / 2, -l * .1, l * .2, l / 2], o = .14;
    kit.material = 'stoneDark';
    for (let i = 0; i < 3; i++) { const [p, q] = [cut[i], cut[i + 1]]; kit.quad(f.at(p, FOOT, o), f.at(q, FOOT, o), f.at(q, y(q), o), f.at(p, y(p), o), f.out); kit.quad(f.at(p, y(p), o), f.at(q, y(q), o), f.at(q, y(q) + .08, 0), f.at(p, y(p) + .08, 0), UP); }
    for (const [u, k] of [[-l / 2, -1], [l / 2, 1]]) { const v = f.at(k, 0, 0).sub(f.at(0, 0, 0)); kit.quad(f.at(u, FOOT, 0), f.at(u, FOOT, o), f.at(u, y(u), o), f.at(u, y(u) + .08, 0), v); }
  }

  // ---- the measured roof, open over the veranda
  const plan: P[] = [V[0], V[1], V[2], V[3], V[4], E1, W1], ring = widened(plan, [.45, 0, 0, .4, .35, .12, .4]), o = ring[0];
  const slopes = SLOPES.map(([x, z, y]): [number, number, number] => [x, z, elevation([x, z, y], V[0], o)]);
  for (const { plane, outline } of compoundFaces(ring, { slopes, groups: GROUPS })) {
    const at = outline.map((p) => top(p, elevation(plane, o, p)));
    kit.material = 'tileOld'; kit.fan(at, UP);
    kit.material = 'timberWorn'; kit.fan(at.map((p) => p.clone().setY(p.y - .1)), DOWN);
  }
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length], line = wallProfile(slopes, o, p, q, GROUPS), g = face(kit, p, q);
    kit.material = 'tileOld';
    for (let k = 1; k < line.length; k++) { const [s, x] = line[k - 1], [t, y] = line[k], u = (s - .5) * g.l, v = (t - .5) * g.l; kit.quad(g.f.at(u, x - .1, 0), g.f.at(v, y - .1, 0), g.f.at(v, y, 0), g.f.at(u, x, 0), g.f.out); }
  }
  // a broad stack behind the veranda on the earliest photograph, gone on the painting of 1934
  if (year >= 1750 && year < 1930) { kit.material = 'rough'; kit.box(-235.6, 159, 63.5, 66.85, .6, .4); kit.material = STONE; kit.box(-235.6, 159, 66.85, 67, .68, .48); }
  if (year === 2026 && detail < 2) {
    kit.material = 'glassRoof';
    for (const { corner: [x, z], across, up } of h.front?.profile?.measured?.roof.panels ?? []) {
      const p: P[] = [[x, z], [x + across[0], z + across[1]], [x + across[0] + up[0], z + across[1] + up[1]], [x + up[0], z + up[1]]];
      kit.fan(p.map((q) => top(q, roofHeight(SLOPES, V[0], q, GROUPS) + .04)), UP);
    }
  }
}
