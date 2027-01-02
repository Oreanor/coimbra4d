import { ripple } from '../flow.ts';
// Aeminium: the forum, a town house, baths, a warehouse, tombs by the road, the square arch that stood by Belcouce.
//
// THE FORUM is that of Claudius and Nero as Alarcão, Carvalho and Silva restore it with the architects P. André and P. Barrelas
// (O Forum de Aeminium, 2009; Zephyrus 80, 2017, figs. 12-18), measured by me off Barrelas's drawings in R. C. da Silva, O Museu
// Nacional Machado de Castro, vol. 2 (2015), figs. 207-221, to about 0.1 m.
//   DUG UP: both storeys of galleries under it, the foot of the west front (1.5 m thick) with its slits, the fountain, the west portico
//   1.2 m below the square, the footings of the basilica with its apse, the walls of the big room on the south; two rooms of the yard.
//   RESTORED from them: two storeys of eleven arches in the west, a portico of two storeys round three sides of the square (bits of Ionic
//   capitals of two sizes), the heights (about 29 m in the west). "Merely conjectural" for the authors themselves: the north, east and
//   south fronts (Silva vol. 1, p. 321). The big room on the south: a curia, or a shrine of the emperors (Zephyrus 80, p. 142).
//   GUESSED here: plaster and its colours, floors, what the statues are and where; all the yard but its two rooms; the stumps of the ruin.
// Pages are the printed ones; in the PDF of vol. 1 they come five later.
//
// Its volumes for data/monuments.json, all on the site "forum" (its middle by today's outline of the museum, to about 1 m):
//   id              kind            look                 from  to    at           turn  size                floor  trust     model
//   forum-platform  romanForum      state: 'platform'    50    -     [-9, 16]     252   [63.7, 35.2, 1]     88.9   known     fine
//   forum           romanForum      -                    50    500   [-9, 16]     252   [62.2, 34.5, 16.6]  88.9   restored  fine
//   forum-yard      romanForumYard  -                    50    500   [23.8, 5.3]  252   [62, 27.5, 6.5]     88.1   guess     rough
//   forum-late      lateForum       -                    600   800   [-9, 16]     252   [62.2, 34.5, 6.14]  88.9   guess     rough
//   forum-ruin      romanForum      state: 'ruin'        800   1090  [-9, 16]     252   [62.2, 34.5, 1.6]   88.9   guess     rough
// The platform with its galleries stands to this day under the museum; its west front fell or was taken down between 1578 and 1585 (Silva vol. 1,
// p. 58), and it is drawn so from then on. Rubble of the forum filled the galleries perhaps from the first half of the 5th century (p. 48), its fountain
// was given up after the early 6th (pp. 101, 150): hence 500. In the late 11th the place was called Mirleos, it may be from "admirable ruin", when
// only the galleries were left (p. 38, n. 20). Not standing any more in any of our years: the smaller forum of Augustus.

import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade, swept, turned, type Facade, type Opening, type Plan } from '../../../src/world3d/landmarks/parts.ts';
import type { Ground } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import { forumDice as dice, AXIS, BACK_GAP, BAY, COURT_COLUMNS, WEST_PIERS, XS, ZE, ZW, PORTICO_LEVEL as LOW, ruinApproach, ruinTreads } from './forumPlan.ts';

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);


/** A box with only the faces named: f to z+, b to z-, r to x+, l to x-, t, d. */
export function crate(kit: MeshKit, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, faces = 'fbrlt') {
  const p = v3;
  for (const f of faces) {
    if (f === 'f') kit.quad(p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), v3(0, 0, 1));
    else if (f === 'b') kit.quad(p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0), v3(0, 0, -1));
    else if (f === 'r') kit.quad(p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0), v3(1, 0, 0));
    else if (f === 'l') kit.quad(p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), v3(-1, 0, 0));
    else if (f === 't') kit.quad(p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1), UP);
    else kit.quad(p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), DOWN);
  }
}
const floor = (kit: MeshKit, material: string, x0: number, x1: number, z0: number, z1: number, y: number) => { kit.material = material; crate(kit, x0, x1, y, y, z0, z1, 't'); };
const box = (x0: number, z0: number, x1: number, z1: number): Plan => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** The lowest land round a box, and a metre more: where its walls start. */
export function footOf(ground: Ground, x0: number, x1: number, z0: number, z1: number) {
  let low = Infinity;
  for (let i = 0; i <= 8; i++) for (const [x, z] of [[x0 + (x1 - x0) * i / 8, z0], [x0 + (x1 - x0) * i / 8, z1], [x0, z0 + (z1 - z0) * i / 8], [x1, z0 + (z1 - z0) * i / 8]]) low = Math.min(low, ground(x, z));
  return Math.min(-0.3, low) - 1;
}
/** The four faces of a box looking out, or (a court) in: `out(u from the middle)`; f, r, b, l in turn. */
export const sides = (kit: MeshKit, x0: number, x1: number, z0: number, z1: number, into = false) => {
  const s = into ? -1 : 1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  return [{ f: facade(kit, mx, into ? z0 : z1, 0, 1), half: hx }, { f: facade(kit, into ? x0 : x1, mz, 1, 0), half: hz }, { f: facade(kit, mx, into ? z1 : z0, 0, -1), half: hx }, { f: facade(kit, into ? x1 : x0, mz, -1, 0), half: hz }].map((it) => ({ ...it, s }));
};

/** A free column with its base and a square block for a capital, in the material set. */
function pillar(kit: MeshKit, x: number, z: number, y0: number, y1: number, r: number, detail: Detail, bell = false) {
  if (detail) { crate(kit, x - r, x + r, y0, y1, z - r, z + r, 'fbrl'); return; }
  const c = y1 - r * (bell ? 0.35 : 0.5), a = r * 1.3, slim = r < 0.22;
  turned(kit, x, z, [[r * 1.32, y0], ...(slim ? [] : [[r * 1.28, y0 + r * 0.5]] as [number, number][]), [r, y0 + r * 0.7], ...(bell ? [[r * 0.86, y1 - r * 2.2], [r * 1.25, c]] as [number, number][] : [[r * 0.86, c]] as [number, number][])], slim ? 6 : bell ? 10 : 8, 0, 'open');
  crate(kit, x - a, x + a, c, y1, z - a * (bell ? 1 : 0.85), z + a * (bell ? 1 : 0.85), 'fbrld');
}
/** Its pedestal: a block under a flat cap. */
function pedestal(kit: MeshKit, x: number, z: number, y0: number, y1: number, h: number, detail: Detail) {
  crate(kit, x - h, x + h, y0, y1, z - h, z + h, 'fbrlt');
  if (detail === 0) crate(kit, x - h * 1.18, x + h * 1.18, y1 - 0.14, y1, z - h * 1.18, z + h * 1.18, 'fbrltd');
}
/** A flat strip of an upright on a face, its ends left open. */
function post(f: Facade, u: number, r: number, y0: number, y1: number, d: number) {
  f.panel(u - r, u + r, y0, y1, d);
  for (const s of [-1, 1]) f.kit.quad(f.at(u + s * r, y0, 0), f.at(u + s * r, y0, d), f.at(u + s * r, y1, d), f.at(u + s * r, y1, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
}
/** Half a column on its pedestal against a face, from `y0` to `y1`, and the piece of the beam that steps forward over it, to `y2`. */
function halfColumn(f: Facade, u: number, y0: number, base: number, y1: number, y2: number, r: number, detail: Detail) {
  const { kit, at } = f, n = 4;
  if (detail > 0) { post(f, u, r, y0, y1, r * 0.9); return; }
  f.block(u - r * 1.75, u + r * 1.75, y0, base - 0.13, 0, r * 1.7); f.block(u - r * 2.05, u + r * 2.05, base - 0.13, base, 0, r * 1.95);
  const c = y1 - 0.24, ring = (y: number, k: number) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return at(u - Math.cos(a) * r * k, y, Math.sin(a) * r * k); });
  const rings = [ring(base, 1.35), ring(base + r, 1.25), ring(base + r * 1.2, 1), ring(c, 0.86)];
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) kit.quad(rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], rings[j + 1][i], at(-Math.cos(Math.PI * (i + 0.5) / n), 0, Math.sin(Math.PI * (i + 0.5) / n)).sub(at(0, 0, 0)));
  f.block(u - r * 1.4, u + r * 1.4, c, y1, 0, r * 1.25);
  f.block(u - r * 1.15, u + r * 1.15, y1, y2, 0, r * 1.25);
}
/** A door shut in its stone frame, on a face. */
export function door(f: Facade, u: number, half: number, y0: number, h: number, detail: Detail, frame = 'stone', leaf = 'door') {
  const { kit } = f, keep = kit.material;
  kit.material = leaf; f.panel(u - half, u + half, y0, y0 + h, 0.03);
  if (detail === 0) {
    kit.material = frame;
    f.block(u - half - 0.2, u - half, y0, y0 + h, 0, 0.1); f.block(u + half, u + half + 0.2, y0, y0 + h, 0, 0.1); f.block(u - half - 0.28, u + half + 0.28, y0 + h, y0 + h + 0.24, 0, 0.15);
    kit.material = 'dark'; f.panel(u - 0.02, u + 0.02, y0, y0 + h, 0.035);
  }
  kit.material = keep;
}
/** Steps down out of a wall at `z` (towards z+): the top one at `y1`, the last riser stands on `y0`. */
function flight(kit: MeshKit, x0: number, x1: number, z: number, y0: number, y1: number, n: number, tread: number, detail: Detail) {
  if (detail > 0) { kit.quad(v3(x0, y1, z), v3(x1, y1, z), v3(x1, y0, z + n * tread), v3(x0, y0, z + n * tread), v3(0, 1, 1)); return; }
  for (let i = 0; i < n; i++) crate(kit, x0, x1, y0, y1 - (y1 - y0) * i / n, z + i * tread, z + (i + 1) * tread, 'frlt');
}
/** A roof all round a court: from the outer eaves up to a ridge and down to the court's, each an oblong of its own. */
export function ringRoof(kit: MeshKit, outer: Plan, ridge: Plan, inner: Plan, yo: number, yr: number, yi: number, detail: Detail, under = 'timber') {
  const roof = kit.material, at = (p: readonly number[], y: number) => v3(p[0], y, p[1]);
  for (const [a, b, ya, yb] of [[outer, ridge, yo, yr], [inner, ridge, yi, yr]] as const) for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, up = detail < 2 && 0.16;
    kit.material = roof; kit.quad(at(a[i], ya), at(a[j], ya), at(b[j], yb), at(b[i], yb), UP);
    if (up) { kit.material = under; kit.quad(at(a[i], ya - up), at(a[j], ya - up), at(b[j], yb - up), at(b[i], yb - up), DOWN); const s = a === outer ? 1 : -1, m = (k: 0 | 1) => (outer[0][k] + outer[2][k]) / 2; kit.quad(at(a[i], ya - up), at(a[j], ya - up), at(a[j], ya), at(a[i], ya), v3(((a[i][0] + a[j][0]) / 2 - m(0)) * s, 0, ((a[i][1] + a[j][1]) / 2 - m(1)) * s)); }
  }
  kit.material = roof;
}
/** A gabled roof over a box with its own eaves and undersides; the ridge along x or z. */
export function gable(kit: MeshKit, x0: number, x1: number, z0: number, z1: number, eaves: number, ridge: number, along: 'x' | 'z', over: number, wall: string, detail: Detail) {
  const roof = kit.material, X = along === 'x', a = X ? z0 : x0, b = X ? z1 : x1, m = (a + b) / 2, k = (ridge - eaves) / (b - m), s0 = (X ? x0 : z0), s1 = (X ? x1 : z1), end = over * 0.6;
  const p = (across: number, y: number, s: number) => X ? v3(s, y, across) : v3(across, y, s);
  for (const s of [-1, 1]) {
    const e = s < 0 ? a : b, low = eaves - k * over;
    kit.material = roof; kit.quad(p(e + s * over, low, s0 - end), p(e + s * over, low, s1 + end), p(m, ridge, s1 + end), p(m, ridge, s0 - end), UP);
    if (detail < 2) { kit.material = 'timber'; kit.quad(p(e + s * over, low - 0.14, s0 - end), p(e + s * over, low - 0.14, s1 + end), p(m, ridge - 0.14, s1 + end), p(m, ridge - 0.14, s0 - end), DOWN); kit.material = roof; kit.quad(p(e + s * over, low - 0.14, s0 - end), p(e + s * over, low - 0.14, s1 + end), p(e + s * over, low, s1 + end), p(e + s * over, low, s0 - end), p(s, 0, 0)); for (const [t, d] of [[s0 - end, -1], [s1 + end, 1]]) kit.quad(p(e + s * over, low - 0.14, t), p(e + s * over, low, t), p(m, ridge, t), p(m, ridge - 0.14, t), p(0, 0, d)); }
    kit.material = wall; kit.tri(p(a, eaves, s < 0 ? s0 : s1), p(b, eaves, s < 0 ? s0 : s1), p(m, ridge - 0.05, s < 0 ? s0 : s1), p(0, 0, s));
  }
  kit.material = roof;
}

// ── the forum ───────────────────────────────────────────────────────────────────────────────────────────────────────────
// x: along the west front, north on the left; z: 0 at the wall of its arches, the building runs back to -34.5. y: 0 = 88.9 m.

const W = 31.1, D = 34.5, T = 0.85, TOP = 16.6;
/** the twelve half columns of the west front; the square's own columns stand in line with them */
const ARCH = AXIS.slice(0, 11).map(x => x + BAY / 2);
/** floors: of the west portico, of the basilica, of the upper storey; the heads of the two orders; the ceiling over the upper one */
const NAVE = -0.25, UPPER = 7, HEAD = [5.76, 11.7], CEIL = [6.4, 12.3];
/** the colonnades: west, east (z), south (x), and the columns on the short side, as on the front of the basilica */
const SHORT = [-10.4, -15, -19.6, -24.1];
/** the rooms' walls: north and south ends of the porticoes, the basilica's front */
const XN = -23.5, XR = 23.2, XB = -14.35;
/** the hole in the roof and the height of its eaves; the rain falls into the sunk middle of the square */
const HOLE = [-13.6, 13.6, -24.1, -10.4] as const, EAVES = 13.45, RIDGE = 16.15;
/** what the platform stands on: its upper stage ends 4.1 m down */
const STAGE = -4.1;

const within = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), part = (v: number, a: number, b: number) => within((v - a) / (b - a), 0, 1);
/** the lane along its north side: from its foot to its head, 32 steps up in two flights (Silva 2015, fig. 207) */
const LANE = { x: -37.5, low: -8.5, rise: 8.5 / 32, flights: [[-6.05, -10.3, 15], [-12.3, -17.05, 17]], end: -36.5 } as const;

/**
 * How the land lies round the forum by the drawings (Silva 2015, figs. 207, 214-220), in its frame: m over its floor, and how far that holds (1 there, 0 from
 * 12 m off). For whoever shapes the relief: the little square level at 76.4 m for 20 m and up to 80.4 at both corners, the lane on the north, the
 * street on the south, the yard behind. It only has to be right where it is seen: under the building it leads from one to the other.
 */
export function forumLand(x: number, z: number): [number, number] {
  const u = within(x, LANE.x, 38.5), w = within(z, -62, 14), hold = 1 - part(Math.hypot(x - u, z - w), 0, 12), a = Math.abs(u);
  if (w > -8 && a < 31.5) return [-12.5 + part(a, 9.9, 31.8) * 4, hold];
  if (w < -35.2 && a < 31.3) return [-1.05, hold];
  // (a little under the steps, whose walls hide it: the relief is too coarse to follow them)
  const lane = LANE.low + 7.6 * part(w, -8.5, -18) + 0.78 * part(w, -18, -25), south = LANE.low + 7.9 * part(w, 0, -35.1);
  return [Math.min(a < 31.5 ? -1.1 : 0, lane + (south - lane) * part(u, -22, 22)), hold];
}

/** The platform with two storeys of galleries in it: bare walls of two stages, slits in the west. It has outlived the forum by fifteen centuries. */
function forumPlatform(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const foot = Math.min(footOf(ground, -32, 32, -35, 1.4), -13), n = detail === 0 ? 6 : 2, X = W + 0.45, back = -D - 0.56;
  if (year >= 1585) {
    // the front gone, a wall of its stones set 4 m farther in to bear the loggia (done by 1592; its line off Silva 2015, fig. 135)
    const line: Plan = [[-X, 0], [-12.6, 0], [-12.6, -2.6], [12.4, -2.6], [12.4, 0], [X, 0], [X, back], [-X, back]];
    for (const [i, [x, z]] of line.entries()) { const [u, w] = line[(i + 1) % line.length]; kit.material = i > 0 && i < 4 ? 'rough' : 'stoneOld'; kit.quad(v3(x, foot, z), v3(u, foot, w), v3(u, 0, w), v3(x, 0, z), v3(z - w, 0, u - x)); }
    floor(kit, 'paving', -X, X, back, -2.6, 0); floor(kit, 'paving', -X, -12.6, -2.6, 0, 0); floor(kit, 'paving', 12.4, X, -2.6, 0, 0);
    return;
  }
  for (const [out, front, behind, y0, y1] of [[0.45, 1.2, 0.56, STAGE, 0], [0.75, 1.4, 0.7, foot, STAGE]]) for (const [i, { f, half }] of sides(kit, -W - out, W + out, -D - behind, front).entries()) {
    const slits: Opening[] = [];
    kit.material = 'plaster';
    if (i === 0 && detail < 2) for (let k = -5; k <= 5; k++) {
      const outer = Math.abs(k) > 3, u = Math.abs(k) === 5 ? Math.sign(k) * 21.25 : k * BAY;
      if (y1 === 0) slits.push({ u, half: outer ? 0.34 : 0.25, y0: STAGE + 0.02, spring: outer ? -3 : -3.12, rise: outer ? 0.12 : 0.25 });
      else if (!outer) slits.push({ u, half: 0.34, y0: -7.8, spring: -6.95, rise: 0.34 });
    }
    // the ways into the lower gallery, at both ends of the west front
    if (y1 !== 0 && i % 2 && detail < 2) slits.push({ u: i === 1 ? -half + 3.5 : half - 3.5, half: 0.8, y0: -8.4, spring: -6.3, rise: 0.6 });
    if (slits.length) f.wall(-half, half, y0, y1, slits, n, { depth: i ? 0.6 : 0.8, reveal: 'stone', back: i ? 'door' : 'dark' }); else f.panel(-half, half, y0, y1, 0);
    if (detail < 2 && i !== 2) { kit.material = 'stone'; f.block(-half - 0.08, half + 0.08, y1 - 0.22, y1, 0, 0.08); if (y1 !== 0) f.block(-half - 0.06, half + 0.06, -8.62, -8.45, 0, 0.06); }
  }
  kit.material = 'stone'; crate(kit, -W - 0.75, W + 0.75, STAGE, STAGE, -D - 0.7, 1.4, 't');
  if (year >= 1090) { floor(kit, 'paving', -X, X, back, 1.2, 0); return; }
  // under the floors of the forum and of its ruin, which hide it, its top lies lower: the west portico is sunk into it
  for (const [a, b, c, d] of [[-X, X, 0, 1.2], [-X, X, back, -D], [-X, -W, -D, 0], [W, X, -D, 0]]) crate(kit, a, b, 0, 0, c, d, 't');
  if (detail < 2) { for (const { f, half } of sides(kit, -W, W, -D, 0, true)) f.panel(-half, half, -1.6, 0, 0); floor(kit, 'concrete', -W, W, -D, 0, -1.6); }
}

/**
 * What stands on the platform has a plain front of its own down to the ground, just inside the platform's: so it looks finished where the platform is not
 * given beside it. The slits are painted on it, over against the real ones.
 */
function forumRoots(kit: MeshKit, ground: Ground, detail: Detail) {
  const foot = Math.min(footOf(ground, -32, 32, -35, 1.4), -13), X = W + 0.2;
  kit.material = 'stone'; if (detail < 2) for (const [a, b, c, d] of [[-X, X, 0, 0.9], [-X, X, -D - 0.3, -D], [-X, -W, -D, 0], [W, X, -D, 0]]) crate(kit, a, b, -0.03, -0.03, c, d, 't');
  for (const [i, { f, half }] of sides(kit, -X, X, -D - 0.3, 0.9).entries()) {
    kit.material = 'plaster'; f.panel(-half, half, foot, -0.03, 0);
    if (detail === 2) continue;
    kit.material = 'dark';
    if (i === 0) for (let k = -5; k <= 5; k++) { const u = Math.abs(k) === 5 ? Math.sign(k) * 21.25 : k * BAY; f.fill({ u, half: 0.4, y0: STAGE - 0.1, spring: -3, rise: 0.2 }, 0.02, 3); if (Math.abs(k) < 4) f.fill({ u, half: 0.42, y0: -7.9, spring: -6.95, rise: 0.42 }, 0.02, 3); }
    kit.material = 'stone'; for (const y of [STAGE, -8.45]) f.panel(-half, half, y - 0.2, y, 0.03);
  }
}

/** The lane on the north, 6 m wide: up from the little square by two flights of steps, then level along the wall. */
export function forumLane(kit: MeshKit, ground: Ground, detail: Detail) {
  const x0 = LANE.x, x1 = -W - 0.2, wall = footOf(ground, x0 - 0.45, x1, LANE.end, LANE.flights[0][0]), mid = LANE.low + 15 * LANE.rise, [[a, b], [c, d]] = LANE.flights;
  for (const [z0, z1, y0, y1, n] of [[a, b, LANE.low, mid, 15], [b, c, mid, mid, 0], [c, d, mid, -0.03, 17], [d, LANE.end, -0.03, -0.03, 0]]) {
    kit.material = n ? 'stoneOld' : 'paving';
    const at = (i: number) => z0 + (z1 - z0) * i / (n - 1), up = (i: number) => y0 + (y1 - y0) * i / n;
    if (n && !detail) for (let i = 0; i < n; i++) crate(kit, x0, x1, up(i), up(i + 1), at(i + 1), at(i), i < n - 1 ? 'ft' : 'f');
    else kit.quad(v3(x0, y0, z0), v3(x1, y0, z0), v3(x1, y1, z1), v3(x0, y1, z1), UP);
    // on its outer side a wall down to the ground, breast-high over the lane where the land falls away beyond it
    const h = ground(x0 - 1.5, (z0 + z1) / 2) < (y0 + y1) / 2 - 0.6 ? 0.95 : 0.15, o = x0 - 0.45;
    kit.material = 'plaster';
    for (const [x, s] of [[o, -1], [x0, 1]]) kit.quad(v3(x, wall, z0), v3(x, wall, z1), v3(x, y1 + h, z1), v3(x, y0 + h, z0), v3(s, 0, 0));
    crate(kit, o, x0, wall, y0 + h, z0, z0, 'f'); crate(kit, o, x0, wall, y1 + h, z1, z1, 'b');
    kit.material = 'stone'; kit.quad(v3(o, y0 + h, z0), v3(x0, y0 + h, z0), v3(x0, y1 + h, z1), v3(o, y1 + h, z1), UP);
  }
  kit.material = 'plaster'; crate(kit, x0, x1, wall, -0.03, LANE.end, LANE.end, 'b'); crate(kit, x0, x1, wall, LANE.low, a, a, 'f');
}

/**
 * The fountain at the foot of the west front, a vault of 1.92 m over a square basin fed by a spring under the galleries (Silva vol. 1, pp. 100-101,
 * figs. 142 and 219). The basin's floor lies 0.9 m below the paving; the land has no hole in it, so the water is drawn at the brim.
 */
// Silva I pp.100–101, II fig.142. The narrow gallery is a second,
// recessed opening. Its lower part is under water or late fill.
export function springFeed(kit: MeshKit, detail: Detail, late: boolean) {
  const f = facade(kit, -8.3, 4.76 - 1.92, 0, 1);
  const lip = -12.86, o = { u: 0, half: 0.3, y0: lip, spring: lip + 1.16, rise: 0.3 };
  kit.material = late ? 'stoneOld' : 'dressed';
  f.wall(-0.96, 0.96, -13.4, -10.73, [o], detail ? 4 : 8, { depth: 0.66, back: 'dark', reveal: 'stoneDark' });
  if (!detail) {
    kit.material = 'stoneDark';
    f.surround(o, 0.12, 0.025, 8);
    if (!late) f.block(-0.14, 0.14, -12.24, -12.13, -0.07, 0.26);
  }
}

// Fig. 53, photo 311. Narrow lights below broad relieving arches.
// The middle cell steps back under the stair. The two end heads were
// reworked. Their dates and the amount choked with soil are uncertain.
export function porticoLights(kit: MeshKit, detail: Detail, year: number) {
  if (detail === 2) return;
  const f = facade(kit, 0, -4.85, 0, 1);
  for (const [i, u] of ARCH.slice(2, 9).entries()) {
    if (i === 3 && year === 100) continue; // mouth hidden by the stair
    const end = i === 0 || i === 6;
    const o = { u, half: 0.27, y0: year === 100 ? LOW : year === 650 ? -1.11 : -0.92, spring: -0.78, rise: end ? 0.23 : 0.12 };
    kit.material = 'dark';
    f.fill(o, 0.035, 5);
    if (detail || end && year > 100) continue;
    kit.material = year === 100 ? 'dressed' : 'stoneOld';
    for (let k = 0; k < 11; k++) {
      const p = (t: number, r: number) => f.at(u + r * Math.cos(t), -1.58 + r * Math.sin(t), 0.022);
      const a = 0.47 + k * 0.2, b = a + 0.19;
      kit.quad(p(a, 0.96), p(a, 1.42), p(b, 1.42), p(b, 0.96), f.out);
    }
  }
  kit.material = 'stone';
}

function forumFountain(kit: MeshKit, ground: Ground, detail: Detail) {
  const x = -8.24, half = 1.62, front = 4.76, low = Math.min(footOf(ground, x - half, x + half, 1.4, front), -14), f = facade(kit, x, front, 0, 1), arch: Opening = { u: -0.06, half: 0.96, y0: -12.3, spring: -11.85, rise: 0.96 };
  kit.material = 'stone';
  f.wall(-half, half, low, -10.16, [arch], detail === 0 ? 8 : 4, { depth: 1.92 });
  springFeed(kit, detail, false);
  kit.material = 'stone';
  crate(kit, x - half, x + half, low, -10.16, 0, front, 'lrt');
  if (detail === 0) { f.surround(arch, 0.28, 0.05, 8); f.block(-half - 0.1, half + 0.1, -10.42, -10.16, 0, 0.12); f.block(-1.3, 1.3, low, -12.28, 0, 0.35); }
  kit.material = 'water'; crate(kit, x - 1.02, x + 0.9, -12.27, -12.27, front - 1.92, front, 't');
  if (!detail) ripple(kit, v3(x, -12.27, front - 1.6), 0.84);
}

/** One storey of the west front: eleven arches between half columns, or (elsewhere) the half columns alone. */
function order(f: Facade, axes: readonly number[], storey: 0 | 1, detail: Detail) {
  const { kit } = f, y0 = storey ? 6.86 : 0, base = storey ? 7.95 : 1.07;
  kit.material = 'stone';
  for (const u of axes) halfColumn(f, u, y0, base, HEAD[storey] - (storey ? 0.1 : 0), storey ? 12.2 : 6.45, 0.29, detail);
}
function forumArches(kit: MeshKit, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), g = facade(kit, 0, -T, 0, -1), n = [8, 4, 2][detail];
  for (const s of [0, 1] as const) {
    const arches = ARCH.map((u): Opening => ({ u, half: 1.47, y0: s ? 7.95 : 0, spring: s ? 9.95 : 3.63, rise: 1.47 })), y0 = s ? 6.4 : 0, y1 = s ? 12.3 : 6.4;
    kit.material = 'white';
    if (detail === 2) { f.panel(-W, W, y0, y1, 0); kit.material = 'dark'; for (const a of arches) f.fill(a, 0.04, 3); if (!s) { kit.material = 'white'; g.panel(-XR, -XN, LOW, 12.3, 0); } continue; }
    f.wall(-W, W, y0, y1, arches, n, { depth: T, reveal: 'stone' });
    kit.material = 'white'; g.wall(-XR, -XN, s ? UPPER : LOW, y1, arches, n);
    if (detail === 0) for (const a of arches) {
      kit.material = 'stone'; f.surround(a, 0.33, 0.09, n);
      for (const k of [-1, 1]) f.block(a.u + k * 1.62 - 0.24, a.u + k * 1.62 + 0.24, a.spring - 0.05, a.spring + 0.24, 0, 0.16);
      f.block(a.u - 0.2, a.u + 0.2, a.spring + 1.42, HEAD[s], 0, 0.17);
    }
  }
}
/** What the porticoes have for a rail: low stone lattices between the pedestals. */
function lattice(kit: MeshKit, a: readonly [number, number], b: readonly [number, number], y: number, h: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, at = (t: number, v: number, d: number) => v3(a[0] + ux * t - uz * d, y + v, a[1] + uz * t + ux * d);
  const n = 2, w = 0.07;
  for (const d of [0.05, -0.05]) {
    const out = v3(-uz * d, 0, ux * d);
    for (const [v0, v1] of [[0, 0.1], [h - 0.12, h]]) kit.quad(at(0, v0, d), at(l, v0, d), at(l, v1, d), at(0, v1, d), out);
    for (let i = 0; i < n; i++) for (const [p, q] of [[0.1, h - 0.12], [h - 0.12, 0.1]]) { const t0 = l * i / n, t1 = l * (i + 1) / n; const e = d / 4; kit.quad(at(t0, p, e), at(t0 + w, p, e), at(t1, q, e), at(t1 - w, q, e), out); }
  }
  for (const [v, n] of [[h, UP], [h - 0.12, DOWN], [0.1, UP]] as const) kit.quad(at(0, v, 0.05), at(l, v, 0.05), at(l, v, -0.05), at(0, v, -0.05), n);
}

/** The square within: its porticoes on three sides, two storeys of them, and what stands under them. */
function forumSquare(kit: MeshKit, detail: Detail) {
  const [hx0, hx1, hz0, hz1] = HOLE, mz = -17.25;
  // floors; the middle is sunk, the west portico lies lower than the rest
  const [sx0, sx1] = [-10.3, 14.36];
  floor(kit, 'paving', sx0, sx1, hz0, hz1, -0.2); floor(kit, 'paving', XB, sx0, ZE, -4.85, 0); floor(kit, 'paving', sx1, XS, ZE, -4.85, 0); floor(kit, 'paving', sx0, sx1, ZE, hz0, 0); floor(kit, 'paving', sx0, sx1, hz1, -4.85, 0);
  kit.material = 'stone'; for (const { f, half } of sides(kit, sx0, sx1, hz0, hz1, true)) f.panel(-half, half, -0.2, 0, 0);
  floor(kit, 'rose', XN, XR, -D + T, ZE, 0); floor(kit, 'rose', XS, XR, ZE, -4.85, 0); floor(kit, 'rose', XN, XR, -4.85, -T, LOW);
  kit.material = 'stone'; crate(kit, XB, XR, LOW, 0, -4.85, -4.85, 'f'); crate(kit, AXIS[0], AXIS[11], 0, 0, -T, 0, 't');
  for (const [x0, x1] of [[-23.4, -15], [-1.5, 1.5], [15.1, 18], [19.6, 22.7]]) flight(kit, x0, x1, -4.85, LOW, 0, x0 === -1.5 ? 4 : 5, 0.3, detail);
  porticoLights(kit, detail, 100);
  // the walls round the porticoes
  const E = facade(kit, 0, -D + T, 0, 1), S = facade(kit, XR, mz, -1, 0), Nw = facade(kit, XN, -2.85, 1, 0), Ne = facade(kit, XN, -31.65, 1, 0);
  for (const s of [0, 1]) {
    const y0 = s ? UPPER : 0, y1 = CEIL[s];
    kit.material = 'white';
    if (s) E.panel(XN, XR, y0, y1, 0); else E.wall(XN, XR, y0, y1, [{ u: 0, half: 1.02, y0: 0, spring: 4.1, rise: 0 }], 1);
    S.panel(-16.4, 16.4, s ? y0 : LOW, y1, 0); Nw.panel(-2, 2, s ? y0 : LOW, y1, 0); Ne.panel(-2, 2.55, y0, y1, 0);
    if (detail) continue;
    // a red foot to the walls, as in the houses of Conimbriga
    kit.material = 'red';
    E.panel(XN, -1.3, y0, y0 + 1.05, 0.02); E.panel(1.3, XR, y0, y0 + 1.05, 0.02); S.panel(-11.9, 16.4, y0, y0 + 1.05, 0.02); Nw.panel(-2, 2, s ? y0 : LOW, (s ? y0 : LOW) + 1.05, 0.02);
    // blind windows of the back wall, one to a bay (Silva 2015, fig. 210)
    for (let k = 2; k < 10; k++) if (s || Math.abs(ARCH[k]) > 1) { const u = ARCH[k]; kit.material = 'stone'; E.block(u - 1, u + 1, y0 + 1.05, y0 + (s ? 3.1 : 4.15), 0, 0.09); kit.material = 'ochre'; E.panel(u - 0.78, u + 0.78, y0 + 1.2, y0 + (s ? 2.9 : 3.95), 0.1); }
    // doors: the big room of the south in the middle, the stairs to its sides
    for (const [z, h, y] of [[-17.3, 2.7, y0], [-26.5, 2.7, y0], [-10.4, 2.7, y0], [-2.8, 2.7, s ? y0 : LOW]]) door(S, z - mz, z === -17.3 ? 0.85 : 0.6, y, h, 0);
    door(Nw, 0, 0.6, s ? y0 : LOW, 2.7, 0); door(Ne, 0, 0.6, y0, 2.7, 0);
  }
  if (detail === 0) { kit.material = 'stone'; for (const k of [-1, 1]) E.block(k * 1.15 - 0.13, k * 1.15 + 0.13, 0, 4.1, 0, 0.1); E.block(-1.4, 1.4, 4.1, 4.4, 0, 0.15); }
  if (detail === 2) { kit.material = 'stone'; for (const { f, half } of sides(kit, XB, XS, ZE, ZW, true)) { f.panel(-half, half, 5.76, 7.5, 0); f.panel(-half, half, 11.7, 12.8, 0); } return; }
  // columns, their beams, the floors they carry
  const spots: [number, number][] = [...AXIS.slice(3, 10).flatMap((x): [number, number][] => [[x, ZW], [x, ZE]]), ...SHORT.map((z): [number, number] => [XS, z])];
  for (const s of [0, 1]) {
    const y0 = s ? UPPER : 0, base = y0 + (s ? 0.92 : 1.07), top = HEAD[s], y1 = s ? 12.8 : UPPER, r = s ? 0.24 : 0.28;
    kit.material = 'stone';
    if (detail < 2) for (const [x, z] of spots) { if (detail === 0) pedestal(kit, x, z, y0, base, 0.42, detail); pillar(kit, x, z, detail === 0 ? base : y0, top, r, detail); }
    for (const z of [ZW, ZE]) { crate(kit, XS - 0.45, XS + 0.45, y0, top, z - 0.45, z + 0.45, 'fbrl'); const o = z === ZW ? 1 : -1; crate(kit, -15.05, XB + 0.3, s || o < 0 ? y0 : LOW, s ? CEIL[1] : top, Math.min(z - o * 0.4, z + o * 0.62), Math.max(z - o * 0.4, z + o * 0.62), 'fbrl'); }
    // beams with a ledge towards the square
    const [i0, i1] = [0.34, s ? 0.2 : 0.34];
    crate(kit, XB, XS + i0, top, y1, ZW - i0, ZW + i0, 'fbd'); crate(kit, XB, XS + i0, top, y1, ZE - i0, ZE + i0, 'fbd'); crate(kit, XS - i0, XS + i0, top, y1, ZE, ZW, 'rld');
    // At the gallery floor the tops of the lower beams are exposed beside the paving.
    // The long beams cover the two corners, so the cross beam stops at their edges.
    if (!s) {
      for (const z of [ZW, ZE]) floor(kit, 'stone', XB, XS + i0, z - i0, z + i0, UPPER);
      floor(kit, 'stone', XS - i0, XS + i0, ZE + i0, ZW - i0, UPPER);
    }
    if (detail === 0) { const c = y1 - 0.5, e = 0.3 + i1 * 0.3; crate(kit, XB, XS - i0, c, c + 0.32, ZW - i0 - e, ZW - i0, 'btd'); crate(kit, XB, XS - i0, c, c + 0.32, ZE + i0, ZE + i0 + e, 'ftd'); crate(kit, XS - i0 - e, XS - i0, c, c + 0.32, ZE + i0, ZW - i0, 'ltd'); }
    for (const [x0, x1, z0, z1] of [[XN, XR, ZW + i0, -T], [XS + i0, XR, ZE - i0, ZW + i0], [XN, XR, -D + T, ZE - i0], [XN, XB, ZE - i0, ZE + 0.25]]) {
      kit.material = 'timber'; crate(kit, x0, x1, CEIL[s], CEIL[s], z0, z1, 'd');
      if (!s) floor(kit, 'rose', x0, x1, z0, z1, UPPER);
    }
    if (detail) continue;
    kit.material = 'stone';
    const rail = (list: [number, number][], y: number, h: number, skip = -1) => { for (let i = 0; i + 1 < list.length; i++) if (i !== skip) { const [a, b] = [list[i], list[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 0.45 / l; lattice(kit, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k], y, h); } };
    const row = (z: number) => [-14.4, ...AXIS.slice(3, 10), XS].map((x): [number, number] => [x, z]);
    if (s) { rail(row(ZW), y0, 0.92); rail(row(ZE), y0, 0.92); rail([ZW, ...SHORT, ZE].map((z): [number, number] => [XS, z]), y0, 0.92); } else rail(row(ZW).slice(0, 8), y0, 1.05, 3);
  }
  // the attic: posts over the columns carry the rafters out to the hole
  if (detail === 0) {
    kit.material = 'timber';
    const beam = (x: number, z: number, tx: number, tz: number) => { crate(kit, x - 0.14, x + 0.14, 12.8, 14.4, z - 0.14, z + 0.14, 'fbrl'); kit.beam(v3(x, 14.45, z), v3(tx, EAVES - 0.28, tz), 0.2, 0.26, UP); crate(kit, tx - 0.1, tx + 0.1, EAVES - 0.42, EAVES - 0.14, tz - 0.1, tz + 0.1, z === tz ? 'l' : z === ZW ? 'b' : 'f'); };
    for (const x of AXIS.slice(3, 9)) { beam(x, ZW, x, hz1); beam(x, ZE, x, hz0); }
    for (const z of SHORT) beam(XS, z, hx1, z);
  }
}

/** A robed statue of few faces but with a person's outline, one arm held out; `turn` as in the sculptures of the engine: 0 looks to +z, a quarter turn to +x. */
function robed(kit: MeshKit, x: number, z: number, y: number, h: number, turn: number) {
  const rings = [[0, 0.15, 0.12], [0.05, 0.17, 0.135], [0.5, 0.155, 0.12], [0.63, 0.135, 0.1], [0.8, 0.2, 0.1], [0.848, 0.062, 0.058], [0.9, 0.06, 0.074], [0.965, 0.05, 0.062], [1, 0.012, 0.014]], n = 7, c = Math.cos(turn), s = Math.sin(turn);
  const at = (u: number, t: number, w: number) => v3(x + (u * c + w * s) * h, y + t * h, z + (w * c - u * s) * h), p = (i: number, k: number) => { const [t, a, b] = rings[i], q = 2 * Math.PI * (k + 0.5) / n; return at(Math.sin(q) * a, t, Math.cos(q) * b); };
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) { const q = 2 * Math.PI * (k + 1) / n; kit.quad(p(i, k), p(i, k + 1), p(i + 1, k + 1), p(i + 1, k), at(Math.sin(q), 0, Math.cos(q)).sub(at(0, 0, 0))); }
  kit.beam(at(-0.17, 0.77, 0.02), at(-0.19, 0.6, 0.1), 0.085 * h, 0.085 * h, UP); kit.beam(at(-0.19, 0.6, 0.09), at(-0.15, 0.62, 0.27), 0.07 * h, 0.07 * h, UP, [false, true]);
}

/** The basilica on the north: its front of five doors, tall columns behind, an apse in the far wall. */
function forumBasilica(kit: MeshKit, detail: Detail) {
  if (detail === 2) { kit.material = 'white'; facade(kit, XB, -17.25, 1, 0).panel(-11.85, 11.85, 0, 12.3, 0); return; }
  const F = facade(kit, XB, -17.25, 1, 0), back = facade(kit, XB - 0.35, -17.25, -1, 0), u = (z: number) => -(z + 17.25), ends = [ZE, ...[...SHORT].reverse(), ZW];
  const doors = ends.slice(1).map((z, i): Opening => ({ u: u((z + ends[i]) / 2), half: 1.05, y0: 0, spring: 4, rise: 0 })).sort((a, b) => a.u - b.u);
  kit.material = 'white'; F.wall(-11.85, 11.85, 0, 5.76, doors, 1, { depth: 0.35, reveal: 'stone' });
  kit.material = 'stone';
  crate(kit, XB - 0.4, XB + 0.05, 5.76, 7.9, ZE + 0.3, ZW - 0.3, 'rltd'); F.block(-11.85, 11.85, 6.4, 6.85, 0, 0.55);
  for (const z of SHORT) {
    if (detail === 0) { F.block(u(z) - 0.6, u(z) + 0.6, 0, 1.07, 0, 0.5); F.block(u(z) - 0.46, u(z) + 0.46, 5.15, 5.76, 0, 0.42); F.block(u(z) - 0.42, u(z) + 0.42, 6.86, 7.95, 0, 0.42); }
    F.block(u(z) - 0.36, u(z) + 0.36, detail ? 0 : 1.07, detail ? 5.76 : 5.15, 0, 0.3);
  }
  if (detail === 0) for (const d of doors) { F.surround(d, 0.2, 0.1, 1); kit.material = 'door'; for (const s of [-1, 1]) { const x = XB - 0.36, z = -17.25 - d.u + s * 1.05; crate(kit, x - 1, x, 0, 4, z - 0.04, z + 0.04, 'fbl'); } kit.material = 'stone'; }
  // its long walls: towards the west portico with two doors up five steps, towards the east one blind
  const w = facade(kit, -18.95, -4.85, 0, 1), e = facade(kit, -18.95, -29.67, 0, -1), iw = facade(kit, -19, -5.63, 0, -1), ie = facade(kit, -19, -28.85, 0, 1);
  kit.material = 'white'; w.panel(-4.55, 4.75, LOW, 12.3, 0); e.panel(-4.75, 4.55, 0, 12.3, 0); iw.panel(-4.65, 4.4, NAVE, 12.3, 0); ie.panel(-4.4, 4.65, NAVE, 12.3, 0);
  if (detail === 0) for (const x of [-21.2, -16.3]) door(w, x + 18.95, 0.58, 0, 2.7, 0);
  floor(kit, 'marble', -23.4, XB - 0.35, -28.85, -5.63, NAVE); floor(kit, 'marble', -24.4, -23.4, -21.55, -13.05, NAVE);
  kit.material = 'white'; back.wall(-11.6, 11.6, NAVE, 5.76, doors.map((d) => ({ ...d, u: -d.u })).reverse(), 1);
  const N = facade(kit, -23.4, -17.3, 1, 0), n = detail === 0 ? 10 : 5, H = 4.25;
  N.wall(-11.67, 11.55, NAVE, 12.3, [{ u: 0, half: H, y0: NAVE, spring: 8.9, rise: 0 }], 1, { depth: 1, reveal: 'stone' });
  // the apse: a wall and a quarter of a dome
  const A = facade(kit, -24.4, -17.3, 1, 0), at = (i: number, t: number) => { const a = Math.PI * i / n, c = Math.cos(t); return v3(-24.4 - Math.sin(a) * 3.7 * c, 6.5 + Math.sin(t) * 3.8, -17.3 + Math.cos(a) * H * c); }, mid = v3(-24.4, 4, -17.3);
  kit.material = 'white'; A.wall(-H, H, 6.5, 10.4, [{ u: 0, half: H, y0: 6.5, spring: 6.5, rise: 3.8 }], 6); // the dome's own three chords a side, or light comes in between
  for (let i = 0; i < n; i++) {
    const a = at(i, 0), b = at(i + 1, 0), low = (p: typeof a) => v3(p.x, NAVE, p.z), into = v3(mid.x - a.x, 0, mid.z - (a.z + b.z) / 2);
    kit.material = 'red'; kit.quad(low(a), low(b), b, a, into);
    kit.material = 'ochre'; for (let j = 0; j < 3; j++) { const t0 = Math.PI / 6 * j, t1 = t0 + Math.PI / 6; kit.quad(at(i, t0), at(i + 1, t0), at(i + 1, t1), at(i, t1), v3(into.x, -4 * j - 1, into.z)); }
    kit.material = 'marble'; kit.tri(v3(-24.4, NAVE, -17.3), low(a), low(b), UP);
  }
  kit.material = 'stone';
  for (const z of SHORT) for (const [x, top] of [[-18.76, 10.3], [-23.4, 8.9]]) { crate(kit, x - 0.78, x + 0.78, NAVE, 0.75, z - 0.78, z + 0.78, 'fbrlt'); pillar(kit, x, z, 0.75, top, 0.5, detail, true); }
  crate(kit, -19.25, -18.27, 10.3, 12.3, -28.85, -5.63, 'rld');
  N.block(-11.6, 11.5, 8.9, 10.2, 0, 0.22);
  kit.material = 'timber'; crate(kit, -23.4, -18.27, 12.3, 12.3, -28.85, -5.63, 'd');
  // portraits of the emperors' house were found below (Livia, Agrippina, Nero made over into Vespasian): that they stood here is a guess
  if (detail === 0) for (const k of [-2, -1, 0, 1, 2]) { const a = Math.PI / 2 + k * 0.56, x = -24.4 - Math.sin(a) * 2.9, z = -17.3 + Math.cos(a) * 3.4; kit.material = 'stone'; crate(kit, x - 0.4, x + 0.4, NAVE, 1.3, z - 0.4, z + 0.4, 'fbrlt'); kit.material = 'marble'; robed(kit, x, z, 1.3, k ? 1.95 : 2.4, Math.atan2(-24.4 - x + 1.5, -17.3 - z)); }
}

/** The tiled roof: from the parapets inwards to the hole over the square; a second slope, unseen from the street, over the rooms at both ends. */
function forumRoof(kit: MeshKit, detail: Detail) {
  const [x0, x1, z0, z1] = HOLE, X = 23.55, Z0 = -D + T, Z1 = -T, G = W - T, p = v3;
  const hole = [p(x0, EAVES, z1), p(x1, EAVES, z1), p(x1, EAVES, z0), p(x0, EAVES, z0)], ridge = [p(-X, RIDGE, Z1), p(X, RIDGE, Z1), p(X, RIDGE, Z0), p(-X, RIDGE, Z0)];
  kit.material = 'tile';
  for (let i = 0; i < 4; i++) kit.quad(hole[i], hole[(i + 1) % 4], ridge[(i + 1) % 4], ridge[i], UP);
  for (const s of [-1, 1]) kit.quad(p(s * X, RIDGE, Z0), p(s * X, RIDGE, Z1), p(s * G, 14.5, Z1), p(s * G, 14.5, Z0), UP);
  if (detail < 2) {
    const low = (q: typeof hole[0], d = 0.16) => p(q.x, q.y - d, q.z);
    kit.material = 'timber'; for (let i = 0; i < 4; i++) kit.quad(low(hole[i]), low(hole[(i + 1) % 4]), low(ridge[(i + 1) % 4]), low(ridge[i]), DOWN);
    for (const s of [-1, 1]) kit.quad(low(p(s * X, RIDGE, Z0)), low(p(s * X, RIDGE, Z1)), low(p(s * G, 14.5, Z1)), low(p(s * G, 14.5, Z0)), DOWN);
    kit.material = 'tile'; for (const { f, half } of sides(kit, x0, x1, z0, z1, true)) f.panel(-half, half, EAVES - 0.18, EAVES + 0.03, 0);
    if (detail === 0) for (const s of [-1, 1]) kit.beam(p(s * X, RIDGE + 0.04, Z0), p(s * X, RIDGE + 0.04, Z1), 0.36, 0.2, UP);
  }
  // the parapet behind which it lies
  kit.material = 'white'; for (const { f, half } of sides(kit, -G, G, Z0, Z1, true)) f.panel(-half, half, 12.3, TOP, 0);
  kit.material = 'stone';
  for (const [a, b, c, d] of [[-W, W, Z1, 0], [-W, W, -D, Z0], [-W, -G, Z0, Z1], [G, W, Z0, Z1]]) crate(kit, a, b, TOP, TOP, c, d, 't');
}

/**
 * The place before the bishops came. By the late 11th century nothing stood any more of the main floor, only the galleries (Silva 2015, vol. 1, p. 38,
 * n. 20, after Alarcão et al. 2009, p. 39); so here are stumps and no walls, and which of them and how high is a guess. The west portico still lies
 * open, 1.2 m down: it was filled up to the level of the square in the 11th century, it seems after 1064 (pp. 48, 324).
 */
function forumRuin(kit: MeshKit, ground: Ground, detail: Detail) {
  const y = -0.06, low = LOW, g = facade(kit, 0, 0, 0, 1), n = [1, 2, 9][detail], stump = (seed: number, most: number) => 0.2 + dice(seed) * most;
  forumRoots(kit, ground, detail);
  porticoLights(kit, detail, 1000);
  floor(kit, 'earth', -W, W, -D, -4.85, y); floor(kit, 'earth', -W, XN, -4.85, 0, y); floor(kit, 'earth', XR, W, -4.85, 0, y); floor(kit, 'earth', XN, XR, -4.85, 0, low);
  kit.material = 'stoneOld'; crate(kit, XN, XR, low, y, -4.85, -4.85, 'f'); crate(kit, XN, XN, low, y, -4.85, 0, 'r'); crate(kit, XR, XR, low, y, -4.85, 0, 'l'); crate(kit, XN, XR, low, -0.03, -0.01, -0.01, 'b');
  for (const { box: [l, t, r, b], level } of ruinApproach) {
    // At distance keep every tread and riser. The buried tail widens under Rua do Loureiro.
    crate(kit, l, r, -3.65, level, t, b, detail < 2 ? 'fbrlt' : 'bt');
  }
  if (detail === 2) {
    const { box: [left, , right, start], level } = ruinApproach[0];
    const { box: [l, end, r], level: bottom } = ruinApproach.at(-1)!;
    for (const [x, u, sign] of [[left, l, -1], [right, r, 1]]) {
      kit.quad(v3(x, level, start), v3(u, bottom, end), v3(u, -3.65, end), v3(x, -3.65, start), v3(sign, 0, 0));
    }
  }
  for (const {a,b,level} of ruinTreads) crate(kit,-1.45,1.45,low,level,a,b,'flrt');
  // the piers of the arcade, and the pedestals of its half columns
  for (const [k, u] of AXIS.entries()) {
    const h = Math.min(stump(k, 1.3), WEST_PIERS[k] * 0.8);
    crate(kit, u - 0.61, u + 0.61, low, h, -T, 0, 'fbrlt');
    if (detail < 2 && dice(k + 40) > 0.5) g.block(u - 0.46, u + 0.46, -0.03, Math.min(1.07, h), 0, 0.49);
  }
  kit.material = 'rough';
  for (let k = 0; k < 9; k += n) { const z = -2 - k * 3.6, end = Math.max(-D, z - 3.6 * n); crate(kit, -W, -W + 0.9, -0.1, stump(k + 9, 1.1), end, z, 'fbrlt'); crate(kit, W - 0.9, W, -0.1, stump(k + 23, 1.3), end, z, 'fbrlt'); }
  // The break at the back is already present in 650, at every detail level.
  for (const [start, end] of [[-W, BACK_GAP[0]], [BACK_GAP[1], W]]) {
    for (let k = 0; k < 7; k += n) {
      const x = start + k * (end - start) / 7;
      crate(kit, x, Math.min(end, x + (end - start) * n / 7), -0.1, stump(k + (start < 0 ? 60 : 68), 1.1), -D, -D + 0.85, 'fbrlt');
    }
  }
  if (detail) return;
  // of the walls within hardly more than their lines: the basilica's front, the big room's
  // Leave the approach to the taipa store clear in the south wing.
  for (const [i, [x, z, end]] of [[XB - 0.62, -30.5, -24.5], [XB - 0.62, -22.5, -18.5],
    [XB - 0.62, -12.5, -6.5], [XR, -28.5, -24.5], [XR, -10.5, -6.5]].entries()) {
    crate(kit, x, x + 0.6, -0.1, 0.12 + dice(i + 109) * 0.4, z, end, 'fbrlt');
  }
  kit.material = 'stoneOld';
  for (const [i, { x, z, height }] of COURT_COLUMNS.entries()) {
    if (!height || dice(i + 5) <= 0.5) continue;
    const h = Math.min(height * 0.75, 0.3 + dice(i * 3 + 80));
    turned(kit, x, z, [[0.36, -0.1], [0.28, 0.2], [0.27, h], [0.01, h]], 7);
  }
}

/** look.state: none: the building of the 1st century on its platform, with the fountain and the steps beside it; 'platform' (or 'podium'): what bears it; 'ruin'. */
const romanForum: Builder = (kit, it, ground, detail, year) => {
  const state = it.look?.state;
  if (state === 'platform' || state === 'podium') { forumPlatform(kit, ground, detail, year); return; }
  if (state === 'ruin') { forumRuin(kit, ground, detail); return; }
  forumRoots(kit, ground, detail);
  if (detail < 2) { forumLane(kit, ground, detail); forumFountain(kit, ground, detail); }
  forumArches(kit, detail);
  // the other three fronts, and the storey over the arches
  const [w, s, e, n] = sides(kit, -W, W, -D, 0);
  kit.material = 'white';
  w.f.panel(-W, W, 12.3, TOP, 0); s.f.panel(-s.half, s.half, 0, TOP, 0); n.f.panel(-n.half, n.half, 0, TOP, 0); e.f.panel(-W, W, 6, TOP, 0);
  e.f.wall(-W, W, 0, 6, [{ u: 0, half: 1.02, y0: 0, spring: 4.1, rise: 0 }], 1, { depth: T, reveal: 'stone' });
  kit.material = 'stone';
  for (const [y0, y1, out] of [[5.76, 6.86, 0.42], [11.65, 12.62, 0.42], [15.95, TOP, 0.36]]) swept(kit, box(-W, -D, W, 0), detail === 2 ? [[0, y0], [out, y1], [0, y1]] : [[0, y0], [0.07, y0 + 0.02], [0.1, y0 + (y1 - y0) * 0.5], [out, y1 - 0.24], [out, y1], [0, y1]], false);
  if (detail < 2) {
    order(w.f, AXIS, 0, detail); order(w.f, AXIS, 1, detail); order(e.f, AXIS.slice(1, 11), 0, detail); order(e.f, AXIS.slice(1, 11), 1, detail);
    for (const [f, list] of [[w.f, AXIS], [e.f, AXIS.slice(1, 11)]] as const) for (const u of list) { post(f, u, 0.25, 12.62, 15.97, 0.12); if (detail === 0) f.block(u - 0.36, u + 0.36, 12.62, 13, 0, 0.2); }
    // the sill of the upper arches runs through between the pedestals
    w.f.block(-22.6, 22.6, 7.82, 7.97, 0, 0.14);
    // blind windows in threes in the middle of the short sides (the authors' own guess)
    for (const { f } of [s, n]) for (const y of [1.5, 8.4]) for (const u of [-BAY, 0, BAY]) { const o = { u, half: 0.6, y0: y, spring: y + 2.6, rise: 0 }; if (detail === 0) { f.surround(o, 0.2, 0.09, 1); f.block(u - 0.9, u + 0.9, y - 0.2, y, 0, 0.14); } kit.material = 'ochre'; f.panel(u - 0.6, u + 0.6, y, y + 2.6, 0.02); kit.material = 'stone'; }
    // four steps up to the door from the yard, 0.8 m lower
    const d = e.f; for (let i = 0; i < 4; i++) d.block(-1.7, 1.7, -1.4, -0.2 * i, i ? 0.95 + 0.35 * i : 0.3, 1.3 + 0.35 * i);
    if (detail === 0) { for (const k of [-1, 1]) d.block(k * 1.17 - 0.15, k * 1.17 + 0.15, 0, 4.1, 0, 0.12); d.block(-1.5, 1.5, 4.1, 4.45, 0, 0.2);
      // the small door by the south-east corner, down to the big room's cellar (fig. 207)
      door(d, -28.94, 0.8, 0, 2.5, 0); kit.material = 'stoneOld'; for (let i = 0; i < 4; i++) crate(kit, 28.1 - 0.4 * i, i ? 28.5 - 0.4 * i : 29.8, -1.4, -0.2 * i, -36.2, -35, 'blrt'); }
  }
  forumSquare(kit, detail);
  forumBasilica(kit, detail);
  forumRoof(kit, detail);
};

/**
 * The forum's eastern yard: with it the forum was a square of about 62 m (Silva 2015, vol. 1, pp. 76-80; fig. 96). DUG UP: two rooms in its
 * north-east, 4.1 and 4.3 m wide, 7.8 m apart, floors of red mortar at 88.96 m (fig. 105), in the south wall of one the sill of a wide door. How the rest
 * was laid out is "completely open" for the author: shops behind a portico on the north and south, or a garden; a stair down from the cardo on
 * the east, where the rock stands at 89-91 m. GUESSED: all but those two rooms; the south side is the north one mirrored.
 * Drawn in the forum's own direction from its back wall (z = 0) to the wall towards the cardo (z = -27.5); y = 0 is the yard itself, 88.1 m,
 * rooms and porticoes lie 0.8 m higher, level with the forum.
 */
const romanForumYard: Builder = (kit, it, ground, detail) => {
  const X = 31, IN = 30.4, SHOP = 24.6, EDGE = 21.4, EAVE = 20.9, END = -3.3, EAST = -27.5, WALL = EAST + 0.6, up = 0.8, top = 6.5, low = 3.9, foot = footOf(ground, -X, X, EAST, 0);
  const roof = (x: number) => 3.55 + (x - EAVE) * 0.262, sill = within(ground(0, EAST - 1) + 0.1, 0, 2.2), crown = sill + 4.1, gate: Opening = { u: 0, half: 1.5, y0: sill, spring: sill + 3.1, rise: 0 };
  // the wall to the cardo, higher where the roofs lean on it, with the gate in its middle
  const f = facade(kit, 0, EAST, 0, -1), g = facade(kit, 0, WALL, 0, 1);
  for (const s of [-1, 1]) {
    kit.material = 'plaster';
    for (const [z, y, n] of [[EAST, foot, -1], [WALL, 0, 1]]) { const out = v3(0, 0, n); kit.quad(v3(s * EAVE, y, z), v3(s * X, y, z), v3(s * X, top, z), v3(s * EAVE, low, z), out); kit.quad(v3(s * 2.6, y, z), v3(s * EAVE, y, z), v3(s * EAVE, low, z), v3(s * 2.6, low, z), out); }
    kit.material = 'stone'; kit.quad(v3(s * EAVE, low, EAST), v3(s * X, top, EAST), v3(s * X, top, WALL), v3(s * EAVE, low, WALL), UP); crate(kit, Math.min(s * 2.6, s * EAVE), Math.max(s * 2.6, s * EAVE), low, low, EAST, WALL, 't');
  }
  kit.material = 'plaster'; f.wall(-2.6, 2.6, foot, crown, [gate], 1, { depth: 0.6, reveal: 'stone' }); g.wall(-2.6, 2.6, 0, crown, [gate], 1);
  kit.material = 'stone'; crate(kit, -2.6, 2.6, low, crown, EAST, WALL, 'lrt');
  if (detail === 0) for (const h of [f, g]) { h.block(-2.75, 2.75, crown - 0.4, crown, 0, 0.25); for (const k of [-1, 1]) h.block(k * 1.95 - 0.3, k * 1.95 + 0.3, sill, crown - 0.4, 0, 0.14); }
  // the stair down from it
  const steps = Math.round(sill / 0.2), head = WALL + 1, end = head + Math.max(0, steps - 1) * 0.34;
  kit.material = 'stoneOld';
  if (steps && !detail) for (let i = 0; i < steps; i++) crate(kit, -2.6, 2.6, 0, sill * (1 - i / steps), i ? head + (i - 1) * 0.34 : WALL, head + i * 0.34, 'flrt');
  else if (steps) { kit.quad(v3(-2.6, sill, WALL), v3(2.6, sill, WALL), v3(2.6, 0, end), v3(-2.6, 0, end), v3(0, 1, 1)); for (const s of [-1, 1]) kit.tri(v3(s * 2.6, 0, WALL), v3(s * 2.6, 0, end), v3(s * 2.6, sill, WALL), v3(s, 0, 0)); }
  // the yard: earth, and a paved way from the gate to the door of the building on the west
  floor(kit, 'paving', -2.6, 2.6, WALL, 0, 0); for (const s of [-1, 1]) for (const [a, b, z0, z1] of [[2.6, EDGE - 0.6, WALL, END], [2.6, IN, END, 0]]) floor(kit, 'earth', Math.min(s * a, s * b), Math.max(s * a, s * b), z0, z1, 0);
  kit.material = 'plaster'; crate(kit, -X, X, foot, 0, 0, 0, 'f');
  for (const s of [1, -1]) {
    /** a box measured from the middle of the yard outwards; i: the face to the middle, o: away from it */
    const slab = (a: number, b: number, y0: number, y1: number, z0: number, z1: number, faces: string) => crate(kit, Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, z0, z1, [...faces].map((c) => c === 'i' ? (s > 0 ? 'l' : 'r') : c === 'o' ? (s > 0 ? 'r' : 'l') : c).join(''));
    // (0.3 m into the wall of the building on the platform)
    kit.material = 'plaster'; slab(X, X, foot, top, EAST, 0.3, 'o'); slab(IN, IN, 0, top, WALL, 0.3, 'i'); slab(IN, X, foot, top, EAST, 0.3, 'f');
    kit.material = 'stone'; slab(IN, X, top, top, EAST, 0.3, 't');
    // the shops and, between the two that were dug up, an open hall
    const shop = facade(kit, s * SHOP, 0, -s, 0), wide = (z: number, half: number, h: number): Opening => ({ u: s * z, half, y0: up, spring: up + h, rise: 0 }), H = roof(SHOP) - 0.05;
    for (const [z0, z1, list] of [[-8.3, END, [wide(-5.95, 1.1, 2.7)]], [-16.7, -8.3, [wide(-12.5, 3.4, 3)]], [WALL, -16.7, [wide(-19.15, 1.2, 2.7), wide(-24.45, 1.2, 2.7)]]] as const) { kit.material = 'white'; shop.wall(Math.min(s * z0, s * z1), Math.max(s * z0, s * z1), up, H, [...list].sort((a, b) => a.u - b.u), 1, { depth: 0.35, reveal: 'stone', back: list[0].half > 2 ? undefined : 'dark' }); }
    kit.material = 'white'; for (const [z, n] of [[-8.6, -1], [-16.4, 1]]) kit.quad(v3(s * SHOP, up, z), v3(s * IN, up, z), v3(s * IN, roof(IN), z), v3(s * SHOP, roof(SHOP), z), v3(0, 0, n));
    kit.material = 'plaster'; kit.quad(v3(s * SHOP, 0, END), v3(s * IN, 0, END), v3(s * IN, roof(IN), END), v3(s * SHOP, roof(SHOP), END), v3(0, 0, 1));
    kit.material = 'rose'; slab(EDGE, IN, up, up, WALL, END, 't');
    kit.material = 'stone';
    if (detail === 2) slab(EDGE - 0.6, SHOP, 0, up, WALL, END, 'if'); else for (let i = 0; i < 3; i++) slab(EDGE - 0.3 * i, i ? EDGE - 0.3 * (i - 1) : SHOP, 0, up * (1 - i / 3), WALL, END, i ? 'ift' : 'if');
    kit.material = 'tile'; const e = END + 0.3, w = IN + 0.1, back = EAST + 0.3, slope = (d: number) => [v3(s * EAVE, roof(EAVE) - d, e), v3(s * EAVE, roof(EAVE) - d, back), v3(s * w, roof(w) - d, back), v3(s * w, roof(w) - d, e)] as const;
    kit.quad(...slope(0), UP);
    if (detail === 2) continue;
    const [a, b, , c] = slope(0), [a1, b1, , c1] = slope(0.14);
    kit.quad(a1, b1, b, a, v3(-s, 0, 0)); kit.quad(a1, c1, c, a, v3(0, 0, 1)); kit.material = 'timber'; kit.quad(...slope(0.14), DOWN);
    slab(EDGE + 0.15, EDGE + 0.55, 3.25, 3.64, WALL, END, 'iofd');
    kit.material = 'white'; for (let i = 0; i < 9; i++) pillar(kit, s * (EDGE + 0.35), END - 0.35 - i * 2.82, up, 3.25, 0.2, detail);
    for (const z of [-11.35, -13.65]) pillar(kit, s * (SHOP + 0.2), z, up, up + 3, 0.18, detail);
  }
};

// ── the plainer ones: all guesses by their kind, but for the arcade ────────────────────────────────────────────────────────

/** A small window high in a wall, as Roman houses had to the street. */
export const slot = (f: Facade, u: number, y: number, half: number, h: number, detail: Detail, pane = 'dark') => {
  const { kit } = f, keep = kit.material;
  kit.material = pane; f.panel(u - half, u + half, y, y + h, 0.02);
  if (detail === 0) { kit.material = 'stone'; f.block(u - half - 0.12, u + half + 0.12, y - 0.14, y, 0, 0.08); f.block(u - half - 0.12, u + half + 0.12, y + h, y + h + 0.12, 0, 0.06); }
  kit.material = keep;
};
const COATS = ['white', 'plaster', 'white', 'ochre', 'rose'];

/**
 * A town house round a court with columns. look.shops: rooms open to the street on both sides of the door; look.floors: 2 has windows above.
 * (Of the one dug under the Pátio das Escolas, 1st-2nd century, a mosaic floor, a hall and a piece of its baths were found: Pimentel,
 * A Morada da Sabedoria, 2005, on the trench of 2000. Its outline is not known; the shape here is the common one of Conimbriga.)
 */
const romanDomus: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, foot = footOf(ground, -X, X, -d, 0), luck = Math.round(it.at[0] * 7 + it.at[1] * 13), floors = Number(it.look?.floors ?? 1), coat = String(it.look?.wall ?? COATS[Math.floor(dice(luck) * COATS.length)]);
  const a = Math.min(6.5, w * 0.27, d * 0.27), porch = Math.min(2.1, (Math.min(w, d) - 2 * a) * 0.24), k = 0.4, eaves = h - k * a / 2, over = 0.45, low = h - k * (a / 2 + porch + 0.3);
  const faces = sides(kit, -X, X, -d, 0), [front] = faces;
  kit.material = coat; for (const { f, half } of faces) f.panel(-half, half, foot, eaves, 0);
  kit.material = 'tile';
  ringRoof(kit, box(-X - over, -d - over, X + over, over), box(-X + a / 2, -d + a / 2, X - a / 2, -a / 2), box(-X + a + porch + 0.3, -d + a + porch + 0.3, X - a - porch - 0.3, -a - porch - 0.3), eaves - k * over, h, low, detail);
  // the court
  const court = sides(kit, -X + a, X - a, -d + a, -a, true), px = X - a - porch, pz0 = -d + a + porch, pz1 = -a - porch;
  kit.material = 'white'; for (const { f, half } of court) f.panel(-half, half, -0.1, eaves, 0);
  floor(kit, 'rose', -X + a, X - a, -d + a, -a, 0.02); floor(kit, 'earth', -px, px, pz0, pz1, 0.06);
  if (detail === 2) { kit.material = 'dark'; front.f.panel(-0.8, 0.8, 0, 2.6, 0.03); return; }
  if (detail === 0) for (const { f, half } of court) { kit.material = 'red'; f.panel(-half, half, 0, 1, 0.02); door(f, 0, 0.6, 0, 2.2, 1); if (half > 3.4) for (const u of [-half * 0.6, half * 0.6]) door(f, u, 0.5, 0, 2.1, 1, 'stone', 'dark'); }
  kit.material = 'white';
  const nx = Math.max(1, Math.round(px * 2 / 2.7)), nz = Math.max(1, Math.round((pz1 - pz0) / 2.7)), spots: [number, number][] = [];
  for (let i = 0; i <= nx; i++) spots.push([-px + px * 2 * i / nx, pz0], [-px + px * 2 * i / nx, pz1]);
  for (let i = 1; i < nz; i++) spots.push([-px, pz0 + (pz1 - pz0) * i / nz], [px, pz0 + (pz1 - pz0) * i / nz]);
  for (const [x, z] of spots) pillar(kit, x, z, 0.02, low - 0.1, 0.17, detail);
  // a pool in the garden
  const bx = px * 0.45, bz = (pz1 - pz0) * 0.24, mz = (pz0 + pz1) / 2;
  if (px > 1.6) { kit.material = 'stone'; crate(kit, -bx, bx, 0, 0.34, mz - bz, mz + bz, 'fbrlt'); floor(kit, 'water', -bx + 0.25, bx - 0.25, mz - bz + 0.25, mz + bz - 0.25, 0.36); if (detail === 0) { kit.material = 'hedge'; for (const s of [-1, 1]) for (const t of [-1, 1]) crate(kit, s > 0 ? bx + 0.25 : -px + 0.5, s > 0 ? px - 0.5 : -bx - 0.25, 0, 0.5, t > 0 ? mz + bz * 0.3 : pz0 + 0.5, t > 0 ? pz1 - 0.5 : mz - bz * 0.3, 'fbrlt'); } }
  // the street front: a red foot, the door between two posts, high small windows
  const f = front.f, shops = it.look?.shops === true || it.look?.shops === undefined && dice(luck + 3) > 0.55;
  if (detail === 0) for (const { f: g, half } of faces) { kit.material = 'red'; g.panel(-half, half, foot, 1.15, 0.02); }
  door(f, 0, 0.85, 0, 2.75, detail);
  kit.material = 'stone';
  for (const s of [-1, 1]) f.block(s * 1.3 - 0.2, s * 1.3 + 0.2, 0, 3.05, 0, 0.14); f.block(-1.7, 1.7, 3.05, 3.35, 0, 0.26);
  if (detail === 0) f.block(-1.35, 1.35, foot, 0, 0, 0.5);
  const room = X - 2;
  if (room > 1.6) for (const s of [-1, 1]) {
    const m = s * (2 + room / 2), half = Math.min(1.35, room / 2 - 0.3);
    if (shops) { kit.material = 'dark'; f.panel(m - half, m + half, 0, 2.5, 0.03); kit.material = 'timber'; f.panel(m - half, m - half * 0.3, 0, 2.5, 0.06); f.block(m - half - 0.1, m + half + 0.1, 2.5, 2.7, 0, 0.12); if (detail === 0) { kit.material = 'stone'; f.block(m - half * 0.3, m + half, foot, 0.85, 0, 0.3); } }
    else for (const u of room > 4 ? [m - room * 0.24, m + room * 0.24] : [m]) slot(f, u, 2.3, 0.32, 0.6, detail);
    if (floors > 1) for (const u of room > 4 ? [m - room * 0.24, m + room * 0.24] : [m]) slot(f, u, 3.9, 0.35, 0.95, detail);
  }
  if (floors > 1) slot(f, 0, 3.9, 0.35, 0.95, detail);
  for (const { f: g, half } of faces.slice(1)) for (let u = -half + 3; u < half - 2; u += 5.2) slot(g, u, floors > 1 ? 3.9 : 2.5, 0.3, 0.6, detail);
};

/** A half-round vault over a box, tiled on its back; along x or z. */
function vault(kit: MeshKit, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, along: 'x' | 'z', wall: string, detail: Detail) {
  const n = [10, 6, 3][detail], X = along === 'x', a = X ? z0 : x0, b = X ? z1 : x1, m = (a + b) / 2, r = (b - a) / 2 + 0.25, p = (t: number, s: number) => { const c = m - Math.cos(t) * r, v = y + Math.sin(t) * rise; return X ? v3(s, v, c) : v3(c, v, s); };
  const [s0, s1] = X ? [x0, x1] : [z0, z1];
  for (let i = 0; i < n; i++) {
    const t0 = Math.PI * i / n, t1 = Math.PI * (i + 1) / n, c = -Math.cos((t0 + t1) / 2), v = Math.sin((t0 + t1) / 2);
    kit.material = 'tile'; kit.quad(p(t0, s0 - 0.2), p(t1, s0 - 0.2), p(t1, s1 + 0.2), p(t0, s1 + 0.2), X ? v3(0, v, c) : v3(c, v, 0));
    kit.material = wall; for (const [s, o] of [[s0 - 0.2, -1], [s1 + 0.2, 1]]) kit.tri(p(t0, s), p(t1, s), X ? v3(s, y, m) : v3(m, y, s), X ? v3(o, 0, 0) : v3(0, 0, o));
  }
}
/** A half-round room out of a wall at (x, z), bulging towards x+ (dir 1) or x- (dir -1), under half a cone of tiles. */
function bulge(kit: MeshKit, x: number, z: number, r: number, dir: number, y0: number, y1: number, top: number, wall: string, detail: Detail) {
  const n = [9, 6, 3][detail], p = (i: number, k: number, y: number) => { const a = Math.PI * i / n - Math.PI / 2; return v3(x + dir * Math.cos(a) * r * k, y, z + Math.sin(a) * r * k); };
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (i + 0.5) / n - Math.PI / 2, o = v3(dir * Math.cos(a), 0, Math.sin(a));
    kit.material = wall; kit.quad(p(i, 1, y0), p(i + 1, 1, y0), p(i + 1, 1, y1), p(i, 1, y1), o);
    kit.material = 'tile'; kit.tri(p(i, 1.07, y1 - 0.05), p(i + 1, 1.07, y1 - 0.05), v3(x, top, z), v3(o.x, 1, o.z));
    if (detail === 0 && i % 2) { const q = (t: number, y: number) => { const g = p(i, 1.004, y).lerp(p(i + 1, 1.004, y), t); return g; }; kit.material = 'glass'; kit.quad(q(0.2, y1 * 0.45), q(0.8, y1 * 0.45), q(0.8, y1 * 0.82), q(0.2, y1 * 0.82), o); }
  }
}

/** Baths of a small town: a porch, a cold hall under a gable, warm and hot ones under vaults with an apse to the sun, a round sweating room, the furnace behind. */
const romanBaths: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, foot = footOf(ground, -X, X, -d, 0), wall = 'plaster';
  const hall = (x0: number, x1: number, z0: number, z1: number, y: number, material = wall) => { kit.material = material; crate(kit, x0, x1, foot, y, z0, z1, 'fbrl'); };
  // cold
  const a = -X + w * 0.4, z1 = -3.2, z0 = -d * 0.62, eA = h * 0.72;
  hall(-X, a, z0, z1, eA); kit.material = 'tile'; gable(kit, -X, a, z0, z1, eA, h, 'z', 0.5, wall, detail);
  const A = facade(kit, (a - X) / 2, z1, 0, 1), L = facade(kit, -X, (z0 + z1) / 2, -1, 0), o: Opening = { u: 0, half: w * 0.085, y0: h * 0.42, spring: h * 0.56, rise: w * 0.085 };
  kit.material = 'glass'; for (const f of [A]) { f.fill({ ...o }, 0.03, [8, 5, 2][detail]); if (detail === 0) { kit.material = 'stone'; f.surround(o, 0.25, 0.1, 8); f.block(-0.06, 0.06, o.y0, o.spring + o.rise, 0, 0.07); kit.material = 'glass'; } }
  if (detail < 2) for (const u of [-0.28, 0, 0.28]) { const q: Opening = { u: u * (z1 - z0), half: 0.6, y0: h * 0.36, spring: h * 0.52, rise: 0.6 }; kit.material = 'glass'; L.fill(q, 0.03, 5); if (detail === 0) { kit.material = 'stone'; L.surround(q, 0.18, 0.08, 5); } }
  // warm, hot
  // (the apse is part of the plot: the halls end where it begins)
  const mid = -d * 0.46, zc = -d + 1, apse = (mid - zc) * 0.36, b = X - apse * 1.07, eB = h * 0.5;
  hall(a, b, mid, z1, eB); vault(kit, a, b, mid, z1, eB, (z1 - mid) * 0.36, 'x', wall, detail);
  const c = -X + w * 0.5, eC = h * 0.56;
  hall(c, b, zc, mid, eC); vault(kit, c, b, zc, mid, eC, (mid - zc) * 0.38, 'x', wall, detail);
  bulge(kit, b, (zc + mid) / 2, apse, 1, foot, eC * 0.92, eC + 1.2, wall, detail);
  if (detail < 2) { const B = facade(kit, (a + b) / 2, z1, 0, 1), C = facade(kit, (c + b) / 2, zc, 0, -1); for (const u of [-0.3, 0, 0.3]) { slot(B, u * (b - a), eB * 0.5, 0.6, 1.1, detail, 'glass'); slot(C, u * (b - c), eC * 0.45, 0.6, 1.5, detail, 'glass'); } }
  // the round room under a low dome with its eye
  const r = w * 0.105, rx = (a + c) / 2 - r * 0.4, rz = z0 - r * 0.55;
  kit.material = wall; turned(kit, rx, rz, [[r, foot], [r, eB]], [16, 9, 6][detail]);
  kit.material = 'concrete'; turned(kit, rx, rz, detail < 2 ? [[r * 1.05, eB - 0.05], [r * 0.95, eB + r * 0.3], [r * 0.7, eB + r * 0.58], [r * 0.22, eB + r * 0.72]] : [[r, eB], [r * 0.3, eB + r * 0.7]], [16, 9, 6][detail]);
  // furnace: soot and a stub of a chimney
  hall(-X + w * 0.14, rx - r * 0.5, -d + 0.4, z0, h * 0.34, 'rough'); kit.material = 'tileOld';
  { const x0 = -X + w * 0.14 - 0.3, x1 = rx - r * 0.5 + 0.3, s = h * 0.34; kit.quad(v3(x0, s - 0.1, -d), v3(x1, s - 0.1, -d), v3(x1, s + 1.3, z0), v3(x0, s + 1.3, z0), v3(0, 1, -0.4)); kit.material = 'rough'; for (const [x, k] of [[x0 + 0.3, -1], [x1 - 0.3, 1]]) kit.tri(v3(x, s, -d + 0.4), v3(x, s, z0), v3(x, s + 1.25, z0), v3(k, 0, 0)); if (detail < 2) { kit.material = 'brick'; crate(kit, x0 + 1, x0 + 1.9, s, h * 0.78, z0 - 1.6, z0 - 0.7, 'fbrlt'); } }
  // the porch
  const n = Math.max(4, Math.round((X + b) / 2.8)), top = Math.min(3.3, h * 0.42);
  kit.material = 'tile'; kit.quad(v3(-X - 0.3, top, 0.3), v3(b + 0.3, top, 0.3), v3(b + 0.3, top + 1.1, z1), v3(-X - 0.3, top + 1.1, z1), UP);
  if (detail < 2) { kit.material = 'timber'; kit.quad(v3(-X - 0.3, top - 0.16, 0.3), v3(b + 0.3, top - 0.16, 0.3), v3(b + 0.3, top + 0.94, z1), v3(-X - 0.3, top + 0.94, z1), DOWN); crate(kit, -X - 0.3, b + 0.3, top - 0.2, top, 0.1, 0.3, 'fbrl'); for (const [x, k] of [[-X - 0.3, -1], [b + 0.3, 1]]) kit.quad(v3(x, top - 0.16, 0.3), v3(x, top, 0.3), v3(x, top + 1.1, z1), v3(x, top + 0.94, z1), v3(k, 0, 0)); }
  kit.material = 'stone'; crate(kit, -X - 0.3, b + 0.3, foot, 0, z1, 0.4, 'frlt');
  kit.material = 'white'; if (detail < 2) for (let i = 0; i <= n; i++) pillar(kit, -X + 0.2 + (X + b - 0.4) * i / n, 0, 0, top - 0.2, 0.2, detail);
  door(A, 0, 0.8, 0, 2.5, detail);
};

/** A store for grain, oil and wine by the quay: thick rough walls with buttresses, slits for air, two long roofs, a platform to unload on. */
const romanWarehouse: Builder = (kit, it, ground, detail) => {
  const [plot, d, h] = it.size, w = plot - 1.2, X = w / 2, B = -d + 0.6, F = -2.4, foot = footOf(ground, -X, X, -d, 0), naves = Math.max(1, Math.round(w / 9)), wide = w / naves, rise = Math.min(wide * 0.23, h * 0.35), eaves = h - rise, up = 0.9;
  kit.material = 'rough'; crate(kit, -X, X, foot, eaves, B, F, 'fbrl');
  for (let i = 0; i < naves; i++) { kit.material = 'tile'; gable(kit, -X + wide * i, -X + wide * (i + 1), B, F, eaves, h, 'z', naves > 1 ? 0.12 : 0.4, 'rough', detail); }
  if (detail === 2) return;
  const faces = sides(kit, -X, X, B, F);
  for (const [k, { f, half }] of faces.entries()) {
    if (k === 0) continue;
    const n = Math.max(2, Math.round(half * 2 / 4));
    for (let i = 0; i <= n; i++) { const u = -half + 0.35 + (half * 2 - 0.7) * i / n; kit.material = 'stoneOld'; f.block(u - 0.35, u + 0.35, foot, eaves - 0.9, 0, 0.6); if (i < n) { kit.material = 'dark'; const m = u + (half - 0.35) / n; f.panel(m - 0.12, m + 0.12, eaves - 1.6, eaves - 0.7, 0.02); if (detail === 0) f.panel(m - 0.1, m + 0.1, 0.35, 0.8, 0.02); } }
  }
  const [{ f }] = faces;
  for (let i = 0; i < naves; i++) { const u = -X + wide * (i + 0.5); door(f, u, 1.25, up, 2.7, detail); kit.material = 'dark'; f.panel(u - 0.2, u + 0.2, eaves - 0.2, eaves + 0.6, 0.02); }
  // the platform and its ramp, jars and sacks waiting
  kit.material = 'stoneOld'; crate(kit, -X, X - 3.2, foot, up, F, 0, 'frlt');
  { const e = ground(X, F / 2) + 0.03, m = X - 3.2; kit.quad(v3(m, up, F), v3(m, up, 0), v3(X, e, 0), v3(X, e, F), v3(0.2, 1, 0)); kit.quad(v3(m, foot, 0), v3(X, foot, 0), v3(X, e, 0), v3(m, up, 0), v3(0, 0, 1)); kit.quad(v3(X, foot, F), v3(X, foot, 0), v3(X, e, 0), v3(X, e, F), v3(1, 0, 0)); }
  if (detail === 0) for (let i = 0; i < 9; i++) { const x = -X + 1 + dice(i + 5) * (w - 6), z = F + 0.7 + dice(i + 31) * 1.1; if (Array.from({ length: naves }, (_, n) => Math.abs(x + X - wide * (n + 0.5))).some((v) => v < 1.6)) continue; kit.material = 'orange'; turned(kit, x, z, [[0.12, up], [0.24, up + 0.35], [0.22, up + 0.7], [0.09, up + 0.9], [0.12, up + 1.05]], 6); }
};

/**
 * Tombs outside the town: slabs, altars, the barrel tombs of Lusitania (cupae), a small house for urns, one with a gable and columns. look.state 'aeminium':
 * only what its own gravestones speak of (Redentor 2016, Conimbriga 55, pp. 66-68): altars, cupae, boxes for ashes, slabs, one large tomb of blocks, in plots within low
 * walls. The big square pillars among them are of the 2nd century, later than the year shown.
 */
const romanTombs: Builder = (kit, it, ground, detail) => {
  const own = it.look?.state === 'aeminium', [w, d, h] = it.size, luck = Math.round(it.at[0] * 3 + it.at[1] * 11), mats = ['stone', 'stoneOld', 'white', 'stoneDark'];
  for (let x = -w / 2 + 1.2, i = 0; x < w / 2 - 1; i++) {
    const r = dice(luck + i * 5), kind = own ? (i === 3 ? 'house' : r < 0.25 ? 'slab' : r < 0.45 ? 'altar' : r < 0.7 ? 'cupa' : 'box') : i === 2 ? 'temple' : i === 5 ? 'house' : r < 0.3 ? 'slab' : r < 0.55 ? 'altar' : r < 0.85 ? 'cupa' : 'drum', wide = { temple: 4.4, house: 4.6, slab: 1.2, altar: 1.9, cupa: 2.4, drum: 4.6, box: 1.5 }[kind];
    if (x + wide > w / 2 + 0.5) break;
    const m = x + wide / 2, back = kind === 'slab' ? 1 + dice(luck + i * 7) * Math.min(3, d * 0.4) : wide * 0.5 + 0.4 + dice(luck + i * 7) * 0.8, z = -back, half = wide / 2, g = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => ground(m + a * half, z + b * half)))), y = ground(m, z), low = g - 0.6;
    x += wide + 0.6 + dice(luck + i * 9) * 1.6;
    kit.material = mats[Math.floor(dice(luck + i * 11) * mats.length)];
    if (kind === 'slab') { const t = y + 1.1 + dice(luck + i) * 0.7; crate(kit, m - 0.36, m + 0.36, low, t, z - 0.1, z + 0.1, 'fbrlt'); if (detail === 0) for (const s of [-1, 1]) facade(kit, m, z, 0, s).fill({ u: 0, half: 0.36, y0: t, spring: t, rise: 0.3 }, 0.1, 5); }
    else if (kind === 'box' && detail === 2) crate(kit, m - 0.5, m + 0.5, low, y + 0.9, z - 0.4, z + 0.4, 'fbrlt');
    else if (kind === 'box') { crate(kit, m - 0.6, m + 0.6, low, y + 0.35, z - 0.5, z + 0.5, 'fbrlt'); crate(kit, m - 0.42, m + 0.42, y + 0.35, y + 0.85, z - 0.3, z + 0.3, 'fbrl'); crate(kit, m - 0.48, m + 0.48, y + 0.85, y + 1, z - 0.36, z + 0.36, 'fbrltd'); }
    else if (kind === 'altar' && detail === 2) crate(kit, m - 0.7, m + 0.7, low, y + 2.1, z - 0.65, z + 0.65, 'fbrlt');
    else if (kind === 'altar') { crate(kit, m - 0.85, m + 0.85, low, y + 0.3, z - 0.85, z + 0.85, 'fbrlt'); crate(kit, m - 0.55, m + 0.55, y + 0.3, y + 1.9, z - 0.5, z + 0.5, 'fbrl'); crate(kit, m - 0.7, m + 0.7, y + 1.9, y + 2.12, z - 0.65, z + 0.65, 'fbrltd'); if (detail === 0) for (const s of [-1, 1]) crate(kit, m + s * 0.5 - 0.14, m + s * 0.5 + 0.14, y + 2.12, y + 2.36, z - 0.6, z + 0.6, 'fbrlt'); }
    else if (kind === 'cupa') { crate(kit, m - 1.1, m + 1.1, low, y + 0.45, z - 0.65, z + 0.65, 'fbrlt'); const n = [8, 4, 2][detail], p = (k: number, s: number) => { const a = Math.PI * k / n; return v3(m + s, y + 0.45 + Math.sin(a) * 0.65, z - Math.cos(a) * 0.55); }; for (let k = 0; k < n; k++) { kit.quad(p(k, -0.95), p(k + 1, -0.95), p(k + 1, 0.95), p(k, 0.95), v3(0, Math.sin(Math.PI * (k + 0.5) / n), -Math.cos(Math.PI * (k + 0.5) / n))); for (const s of [-0.95, 0.95]) kit.tri(p(k, s), p(k + 1, s), v3(m + s, y + 0.45, z), v3(s, 0, 0)); } }
    else if (kind === 'drum' && detail === 2) { turned(kit, m, z, [[2.3, low], [2.3, y + 2]], 6); kit.material = 'hedge'; turned(kit, m, z, [[2.3, y + 2], [0, y + 3.3]], 6); }
    else if (kind === 'drum') { turned(kit, m, z, [[2.2, low], [2.2, y + 1.7], [2.35, y + 1.75], [2.35, y + 2]], detail ? 10 : 18); kit.material = 'hedge'; turned(kit, m, z, [[2.1, y + 2], [1.4, y + 2.9], [0, y + 3.3]], detail ? 10 : 18); }
    else {
      const temple = kind === 'temple', H = Math.min(h, temple ? 5.6 : 3.8), e = y + H - 1.1, base = y + (temple ? 1.1 : 0.2), zf = z + half - (temple ? 1.3 : 0);
      crate(kit, m - half, m + half, low, base, z - half, z + half, 'fbrlt');
      kit.material = temple ? 'white' : 'plaster'; crate(kit, m - half + 0.2, m + half - 0.2, base, e, z - half + 0.2, zf - 0.2, 'fbrl');
      kit.material = 'tile'; gable(kit, m - half + 0.2, m + half - 0.2, z - half + 0.2, z + half - 0.2, e, y + H, 'z', 0.25, temple ? 'white' : 'plaster', detail);
      door(facade(kit, m, zf - 0.2, 0, 1), 0, 0.45, base, 1.8, detail);
      if (temple && detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) pillar(kit, m + s * (half - 0.5), z + half - 0.4, base, e - 0.28, 0.2, detail, true); crate(kit, m - half + 0.2, m + half - 0.2, e - 0.28, e, z + half - 0.65, z + half - 0.18, 'fbrld'); }
    }
  }
  // the plots' low walls, open in front by a gap each
  if (own) {
    const parts = detail === 2 ? 1 : 3, n = Math.max(1, Math.round(w / 13)), t = 0.4, wall = (x0: number, x1: number, z0: number, z1: number) => { const g = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => ground(x, z)); kit.material = 'rough'; crate(kit, x0, x1, Math.min(...g) - 0.6, Math.max(...g) + 0.75, z0, z1, 'fbrlt'); };
    for (let k = 0; k <= n; k++) { const x = -w / 2 + (w - t) * k / n; for (let j = 0; j < parts; j++) wall(x, x + t, -d + d * j / parts, -d + d * (j + 1) / parts); }
    if (detail === 2) wall(-w / 2, w / 2, -d, -d + t); else for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) { const a = -w / 2 + t + (w - t) * (k + j / 3) / n, e = -w / 2 + (w - t) * (k + (j + 1) / 3) / n + (j < 2 ? t : 0); wall(a, e, -d, -d + t); if (j !== 1) wall(a, e, -t, 0); }
  }
};

/**
 * The Roman arch by the gate of Belcouce. Mascarenhas (1636) and Coelho Gasco (1666) saw a square arch open to its four sides, like the
 * four-sided arch of Rome in Boissard's Topographia: four arches on four columns; two columns still stood with one arch between them, the
 * third was built into the town wall, the fourth had been taken away to clear the way to the bridge (Anjinho 2008, pp. 153-158). Its
 * size and its upper part are guesses. (Hoefnagel's view of about 1566 draws three columns in a row; Alarcão, Coimbra 2022, p. 155,
 * holds that for fancy.) look.state 'ruin' (from 500 on; the third column at the right behind) or 'whole'. size: across, deep, high.
 */
const romanArch: Builder = (kit, it, ground, detail, year) => {
  const [w, deep, h] = it.size, ruin = (it.look?.state ?? (year >= 500 ? 'ruin' : 'whole')) === 'ruin', body = ruin ? 'stoneOld' : 'stone', t = 1.3, X = w / 2 - t / 2, Z = [-t / 2, -deep + t / 2], spring = h * (ruin ? 0.56 : 0.5), low = spring + X - t * 0.5, top = low + 0.75, r = 0.5;
  // the terrace reaches past the columns and its walls lean out, so its foot is sought under its own corners
  const foot = Math.min(...[-w / 2 - 1.8, w / 2 + 1.8].flatMap((x) => [1.8, -deep - 1.8].map((z) => ground(x, z)))) - 2;
  const column = (x: number, z: number) => {
    kit.material = body;
    if (detail === 2) { crate(kit, x - 0.75, x + 0.75, foot, 1.5, z - 0.75, z + 0.75, 'fbrl'); crate(kit, x - r * 1.2, x + r * 1.2, 1.5, spring, z - r * 1.2, z + r * 1.2, 'fbrl'); return; }
    crate(kit, x - 0.95, x + 0.95, foot, 0.3, z - 0.95, z + 0.95); crate(kit, x - 0.75, x + 0.75, 0.3, 1.5, z - 0.75, z + 0.75, detail ? 'fbrlt' : 'fbrl');
    if (detail === 0) crate(kit, x - 0.83, x + 0.83, 1.32, 1.5, z - 0.83, z + 0.83, 'fbrltd');
    turned(kit, x, z, [[r * 1.35, 1.5], [r * 1.35, 1.64], [r * 1.12, 1.78], [r, 1.86], [r * 0.88, spring - 1.15], [r * 1.05, spring - 1], [r * 1.3, spring - 0.5]].filter((_, i) => detail === 0 || i === 0 || i === 3 || i > 5) as [number, number][], detail === 0 ? 10 : 6, 0, 'open');
    crate(kit, x - t / 2 - 0.06, x + t / 2 + 0.06, spring - 0.5, spring, z - t / 2 - 0.06, z + t / 2 + 0.06, 'fbrltd');
  };
  /** one side with its arch, between two columns; both its faces, its ends and its top */
  const side = (x: number, z: number, nx: number, nz: number, half: number) => {
    const way: Opening = { u: 0, half: half - t, y0: spring, spring, rise: half - t };
    for (const s of [1, -1]) {
      const f = facade(kit, x + nx * s * t / 2, z + nz * s * t / 2, nx * s, nz * s); kit.material = body;
      if (detail === 2) { f.panel(-half, half, spring + way.rise * 0.6, top, 0); f.panel(-half, -half + t, spring, top, 0); f.panel(half - t, half, spring, top, 0); } else f.wall(-half, half, spring, top, [way], [9, 5][detail], s > 0 ? { depth: t, reveal: body } : {});
      if (detail === 0) f.surround(way, 0.42, 0.09, 9);
    }
    kit.quad(...([[-half, 1], [half, 1], [half, -1], [-half, -1]] as const).map(([u, s]) => v3(x - nz * u + nx * s * t / 2, top, z + nx * u + nz * s * t / 2)) as [V, V, V, V], UP);
    for (const s of [-1, 1]) { const f = facade(kit, x - nz * s * half, z + nx * s * half, -nz * s, nx * s); f.panel(-t / 2, t / 2, spring, top, 0); }
  };
  type V = ReturnType<typeof v3>;
  // it stands on the hill’s edge: under all four one paved terrace, its walls leaning in where the slope lays them bare
  kit.material = ruin ? 'rough' : 'stoneOld'; swept(kit, box(-w / 2 - 0.5, -deep - 0.5, w / 2 + 0.5, 0.5), [[Math.min(1.2, (-foot - 1) * 0.12), foot], [0, detail ? 0.12 : -0.35]], detail > 0);
  if (!detail) { kit.material = 'stoneOld'; swept(kit, box(-w / 2 - 0.5, -deep - 0.5, w / 2 + 0.5, 0.5), [[0.1, -0.35], [0.1, 0.12]]); }
  if (ruin) {
    // two columns and the arch between them towards the river; the third, by the wall
    for (const [x, z] of [[-X, Z[0]], [X, Z[0]], [X, Z[1]]]) column(x, z);
    side(0, Z[0], 0, 1, w / 2);
    kit.material = body;
    const n = 7, step = w / n;
    for (let i = 0; i < n; i++) { const up = 0.12 + dice(i + 900) * h * 0.12 * (i === 0 || i === n - 1 ? 0.3 : 1), a = -w / 2 + i * step + 0.05; crate(kit, a, a + step - 0.1, top - 0.02, top + up, -t + dice(i + 40) * 0.25, -dice(i + 70) * 0.2); }
    crate(kit, X - t / 2, X + t / 2, spring - 0.02, spring + 0.9, Z[1] - t / 2, Z[1] + t / 2); crate(kit, X - t / 2 + 0.1, X + t / 2 - 0.1, spring + 0.88, spring + 1.5, Z[1] - t / 2, Z[1] + t * 0.2);
    return;
  }
  for (const x of [-X, X]) for (const z of Z) column(x, z);
  side(0, Z[0], 0, 1, w / 2); side(0, Z[1], 0, 1, w / 2); side(-X, -deep / 2, 1, 0, deep / 2); side(X, -deep / 2, 1, 0, deep / 2);
  // its frieze and ledge, a plain upper storey with a niche to each side
  const all = box(-w / 2, -deep, w / 2, 0), into = box(-w / 2 + 0.35, -deep + 0.35, w / 2 - 0.35, -0.35);
  kit.material = 'marble'; swept(kit, all, detail === 2 ? [[0, top], [0.25, top + 0.75]] : [[0, top - 0.05], [0.08, top + 0.02], [0.02, top + 0.12], [0.02, top + 0.5], [0.3, top + 0.68], [0.3, top + 0.82]]);
  kit.material = body; swept(kit, into, [[0, top + 0.8], [0, h - 0.3]]);
  if (detail < 2) for (const [f, half] of [[facade(kit, 0, -0.35, 0, 1), w / 2], [facade(kit, 0, -deep + 0.35, 0, -1), w / 2], [facade(kit, -w / 2 + 0.35, -deep / 2, -1, 0), deep / 2], [facade(kit, w / 2 - 0.35, -deep / 2, 1, 0), deep / 2]] as const) { const y = top + 0.95, up = h - 0.45; if (up - y < 0.6) continue; kit.material = 'stoneDark'; for (const k of [-0.5, 0.5]) f.fill({ u: k * half, half: 0.35, y0: y, spring: up - 0.35, rise: 0.35 }, 0.04, 6); }
  kit.material = 'marble'; swept(kit, into, [[0, h - 0.32], [0.16, h - 0.18], [0.16, h]]);
};

export const ROMAN: Record<string, Builder> = { romanForum, romanForumYard, romanDomus, romanBaths, romanArch, romanTombs, romanWarehouse };
