import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import type { Builder } from '../build.ts';
import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { mould, multipartCast } from './bronze.ts';
import { medicineCast } from './medicineCast.ts';
import { medicineReliefs } from './medicineReliefs.ts';
import { boxFaces, courtFaces, facade, flatTop, footOf, front, ledge, rim, steps, v3, wing, MeshKit as Kit, type Box, type Detail, type Facade, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

/**
 * The Faculty of Medicine, 1951-56 (Lucinio Guia da Cruz): four ranges round a court, a block higher than the rest at the south-east corner,
 * and a range to the north-east that ends in a square pavilion on the Largo da Feira. All of it stands on the air views of about 1955-75.
 * Plan and roofs: outline 7 of today's map and the laser survey of 2024. The front on the Rua Larga: the survey of 1966 in Vilas Boas 2010.
 * The other fronts: Street View 2014-26 (dossiers/medicine-faculty-brief.md). Heights are over a floor of 100 m.
 * Windows, string, niches of the stairs: off that survey (11.7 px to a metre); their depths and the axes of the Rua de São João: off a photograph of
 * about 1960-75 (portugal-109) whose camera is solved to 5 cm, and off Street View of September 2026: five axes from the passage to the corner.
 * By analogy: the windows to the court and of the round building in it.
 */
const SKIN: Skin = { wall: 'marble', trim: 'marble', roof: 'tile' }, EAVES = 19.2, TOP = 19.35;
const MAIN: Box = [-45.3, -81, 53.9, 0], COURT: Box = [-25.5, -65, 33.2, -20.2], BLOCK: Box = [44.6, -29.5, 53.9, 0];
/** The ridge of the four ranges, and the feet of its slopes to the streets. */
const RIDGE: Box = [-35.4, -72.5, 42.5, -10], FEET: Box = [-43.5, -79.2, 52.1, -1.8], CREST = 22.9;
/** The north-east range has an axis of its own, 3.7 degrees off. */
const TURN = 0.0639, WING: Box = [-16.4, -29.4, 0, 0], PAVILION: Box = [-23.6, -53.1, 0, -29.4];
/** The glass of the windows is 1.94 m wide in a surround of 35 cm; those of the top row stand in recesses on the string. */
const HALF = 0.97, RIM = 0.35, STRING = [13.8, 14.28] as const, LIP = 18.75;
const row = (y: number, t: number, more: Partial<Row> = {}): Row => ({ y, t, w: HALF, bars: [3, 2], frame: 0.14, ...more });
const ROWS = [row(1.8, 3.95), row(6.13, 8.27), row(10.46, 12.63), row(14.82, 17.53)], LOW = row(-1.9, 0.25);
/** The way into the court: the sixth axis from the corner of the Rua Larga. */
const AXIS = -9.43, STEP = 3.64, SIDE = [AXIS - 16.5 * STEP, AXIS + STEP / 2] as const, PASSAGE = [AXIS - 5.5 * STEP, AXIS - 4.5 * STEP] as const;

type Sort = 'frame' | 'recess' | 'plain' | 'hole';
/** Close by: a wall from a to b with openings on the axes `us`. A 'frame' stands a hand before the wall and slants in to the glass; a 'recess' goes straight in and starts at the string; a 'plain' one has no surround, a 'hole' no glass either. */
function pierced(f: Facade, a: number, b: number, y0: number, y1: number, us: readonly number[], rows: readonly { r: Row; sort: Sort }[], ground?: Ground) {
  const { kit } = f, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), back = side.clone().negate();
  const wall = (p: number, q: number, y: number, t: number) => { if (q > p + 1e-4 && t > y + 1e-4) { kit.material = SKIN.wall; f.panel(p, q, y, t, 0); } };
  let y = y0;
  for (const { r, sort } of rows) {
    const bare = sort === 'hole' || sort === 'plain', e = bare ? 0 : RIM, w = r.w + e, low = sort === 'recess' ? STRING[1] : r.y - e, high = sort === 'recess' ? r.t : r.t + e, d = sort === 'frame' ? -0.14 : bare ? -0.35 : -0.4, out = sort === 'frame' ? 0.07 : 0;
    const open = us.filter((u) => { if (!ground) return true; const land = (q: number) => { const p = f.at(q, 0, 0.6); return ground(p.x, p.z); }; return Math.max(land(u - r.w), land(u + r.w)) < r.y + 0.03; });
    wall(a, b, y, low); let from = a;
    for (const u of open) {
      const [p, q, i, j] = [u - w, u + w, u - r.w, u + r.w];
      wall(from, p, low, high); from = q; kit.material = SKIN.wall;
      const ring = (x0: number, z0: number, x1: number, z1: number, d0: number, X0: number, Z0: number, X1: number, Z1: number, d1: number, inward: number) => {
        kit.quad(f.at(x0, z0, d0), f.at(x0, z1, d0), f.at(X0, Z1, d1), f.at(X0, Z0, d1), inward > 0 ? side : back); kit.quad(f.at(x1, z0, d0), f.at(x1, z1, d0), f.at(X1, Z1, d1), f.at(X1, Z0, d1), inward > 0 ? back : side);
        kit.quad(f.at(x0, z0, d0), f.at(x1, z0, d0), f.at(X1, Z0, d1), f.at(X0, Z0, d1), inward > 0 ? UP : DOWN); kit.quad(f.at(x0, z1, d0), f.at(x1, z1, d0), f.at(X1, Z1, d1), f.at(X0, Z1, d1), inward > 0 ? DOWN : UP);
      };
      if (out) ring(p, low, q, high, 0, p, low, q, high, out, -1);
      if (sort === 'frame') ring(p, low, q, high, out, i, r.y, j, r.t, d, 1); else ring(p, low, q, high, 0, p, low, q, high, d, 1);
      // the back of a recess is one piece, the glass stands a finger before it
      const g = sort === 'recess' ? d + 0.02 : d; if (sort === 'recess') f.panel(p, q, low, high, d);
      kit.material = sort === 'hole' ? 'dark' : 'glass'; f.panel(i, j, r.y, r.t, g);
      if (sort === 'hole') continue;
      const [across, up] = r.bars ?? [3, 2]; kit.material = 'white';
      for (let k = 1; k < across; k++) f.panel(i + (j - i) * k / across - 0.03, i + (j - i) * k / across + 0.03, r.y, r.t, g + 0.02);
      for (let k = 1; k < up; k++) f.panel(i, j, r.y + (r.t - r.y) * k / up - 0.045, r.y + (r.t - r.y) * k / up + 0.045, g + 0.025);
    }
    wall(from, b, low, high); y = high;
  }
  wall(a, b, y, y1);
}

/** A stretch of wall with its windows on `n` axes. */
const bays = (f: Facade, a: number, b: number, foot: number, n: number, ground: Ground, detail: Detail, rows: readonly Row[] = ROWS, top = EAVES, plain = false) =>
  detail === 0 && !plain ? pierced(f, a, b, foot, top, Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n), rows.map((r) => ({ r, sort: r.y > STRING[1] ? 'recess' : r.y < 0.5 ? 'plain' : 'frame' })), ground) :
  front(f, a, b, foot, top, detail === 2 && plain ? [] : plain ? rows.map((r) => ({ ...r, bars: [3, 1] as [number, number] })) : rows, SKIN, detail, { n, cellar: false, lite: plain || detail > 0, far: n > 10 ? 2 : 1, land: ground });
const blank = (f: Facade, a: number, b: number, y0: number, y1: number, d = 0) => { f.kit.material = SKIN.wall; f.panel(a, b, y0, y1, d); };
/** The line under the top row and the slab of the cornice. */
function lines(f: Facade, a: number, b: number, detail: Detail, over = true) {
  if (detail === 2) return;
  f.kit.material = SKIN.trim; f.block(a, b, ...STRING, 0, 0.3);
  if (over) ledge(f, a - 0.7, b + 0.7, LIP, TOP, 0.7, detail);
}
/** A plain opening laid on the wall: glass and its bars. */
function pane(f: Facade, u: number, w: number, y: number, t: number, detail: Detail, across = 2, up = 1, d = 0.05) {
  if (detail === 2 && t - y < 3) return;
  const { kit } = f;
  if (detail < 2) { kit.material = SKIN.trim; f.panel(u - w - 0.12, u + w + 0.12, y - 0.14, t + 0.1, d - 0.02); }
  kit.material = 'glass'; f.panel(u - w, u + w, y, t, d);
  if (detail) return;
  kit.material = 'white';
  for (let i = 1; i < across; i++) f.panel(u - w + 2 * w * i / across - 0.035, u - w + 2 * w * i / across + 0.035, y, t, d + 0.03);
  for (let i = 1; i < up; i++) f.panel(u - w, u + w, y + (t - y) * i / up - 0.035, y + (t - y) * i / up + 0.035, d + 0.03);
}
function door(f: Facade, u: number, w: number, y: number, t: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f; kit.material = 'door'; f.panel(u - w, u + w, y, t, 0.06);
  kit.material = SKIN.trim; for (const s of [-1, 1]) f.block(u + s * (w + 0.3) - 0.3, u + s * (w + 0.3) + 0.3, y, t + 0.3, 0, 0.25);
  f.block(u - w - 0.9, u + w + 0.9, t + 0.3, t + 0.75, 0, 0.7);
}

/** A stair of the front on the Rua Larga: a niche with slanting sides from the ground to under the string, in it one tall light over the door, and a second niche over the string. `sill`: of the light, `floor`: of the door, both after the survey. */
const NICHE = { mouth: 3.26, lip: 0.35, throat: 1.84, slant: 0.75, light: 1.55, deep: 1.05, top: 13.1, high: 17.53 } as const;
const STAIRS = [{ u: -32.17, sill: 4.35, up: 8, floor: -0.36, head: 3.3 }, { u: 40.16, sill: 5.15, up: 7, floor: 0.46, head: 3.97 }] as const;
function niche(f: Facade, u: number, y0: number, y1: number, floor: boolean) {
  const { kit } = f, N = NICHE, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), line = [[N.mouth, 0], [N.mouth, N.lip], [N.throat, N.slant], [N.light, N.slant], [N.light, N.deep]] as const;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, d], [b, e]] = [line[i], line[i + 1]]; kit.material = SKIN.wall;
    for (const s of [-1, 1]) { const out = side.clone().multiplyScalar(-s * Math.max(0.01, e - d)).add(f.out.clone().multiplyScalar(a - b)); kit.quad(f.at(u + s * a, y0, -d), f.at(u + s * b, y0, -e), f.at(u + s * b, y1, -e), f.at(u + s * a, y1, -d), out); }
    if (e === d) continue;
    kit.quad(f.at(u - a, y1, -d), f.at(u + a, y1, -d), f.at(u + b, y1, -e), f.at(u - b, y1, -e), DOWN);
    if (floor) { kit.material = SKIN.trim; kit.quad(f.at(u - a, y0, -d), f.at(u + a, y0, -d), f.at(u + b, y0, -e), f.at(u - b, y0, -e), UP); }
  }
}

/** The front on the Rua Larga: seventeen axes between two stairs. */
function larga(kit: MeshKit, foot: number, ground: Ground, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), a = -26.66, b = 34.65, N = NICHE;
  bays(f, a, b, foot, 17, ground, detail);
  for (const [p, q, u] of [[MAIN[0], a, STAIRS[0].u], [b, 45.25, STAIRS[1].u]] as const) {
    if (detail) { blank(f, p, q, foot, EAVES); if (detail === 1) portraits(kit, f, u < 0 ? 0 : 1, u, detail); continue; }
    blank(f, p, u - N.mouth, foot, EAVES); blank(f, u + N.mouth, q, foot, EAVES); blank(f, u - N.mouth, u + N.mouth, N.top, STRING[1]); blank(f, u - N.mouth, u + N.mouth, N.high, EAVES);
    niche(f, u, foot, N.top, false); niche(f, u, STRING[1], N.high, true);
    portraits(kit, f, u < 0 ? 0 : 1, u, detail);
  }
  for (const { u, sill, up, floor, head } of STAIRS) {
    const d = detail ? 0.06 : 0.05 - N.deep, low = Math.max(floor, ground(u, 1) + 0.1);
    pane(f, u, N.light - 0.13, sill + 0.14, N.top - 0.1, detail, 4, up, d); pane(f, u, N.light - 0.13, 14.7, N.high - 0.1, detail, 4, 2, d);
    if (detail === 2) continue;
    if (!detail) { blank(f, u - N.light, u + N.light, foot, sill, -N.deep); blank(f, u - N.light, u + N.light, N.top - 0.2, N.top, -N.deep); blank(f, u - N.light, u + N.light, STRING[1], 14.6, -N.deep); blank(f, u - N.light, u + N.light, N.high - 0.02, N.high, -N.deep); }
    const [back, fore] = detail ? [0, 0.3] : [-N.deep, -0.3];
    kit.material = 'door'; f.panel(u - 1.6, u + 1.6, low, head, back + (detail ? 0.06 : 0.35));
    kit.material = SKIN.trim; for (const s of [-1, 1]) { f.block(u + s * 1.93 - 0.33, u + s * 1.93 + 0.33, foot, head, back, fore); f.block(u + s * 4.5 - 0.3, u + s * 4.5 + 0.3, foot, STRING[0], 0, 0.34); }
    f.block(u - 2.26, u + 2.26, head, head + 0.6, back, fore);
    kit.material = 'paving'; f.panel(u - 1.6, u + 1.6, foot, low, fore); kit.quad(f.at(u - 1.6, low, fore), f.at(u + 1.6, low, fore), f.at(u + 1.6, low, back), f.at(u - 1.6, low, back), v3(0, 1, 0));
    steps(f, u, 2.2, low, ground, detail, { landing: 0.7 });
  }
  if (detail === 2) return;
  kit.material = SKIN.trim; f.block(-37.5, 45.25, ...STRING, 0, 0.7); ledge(f, MAIN[0] - 0.7, BLOCK[0], LIP, TOP, 0.7, detail);
}

/** The Rua de São João falls to the north, and a fifth row of windows comes out under the four. */
/** From the plan of the north-east range to that of the whole house. */
const slant = ({ x, y, z }: V3) => { const c = Math.sqrt(1 - TURN * TURN); return v3(MAIN[2] - 0.1 + x * c + z * TURN, y, -80.7 - x * TURN + z * c); };
const group = multipartCast(medicineCast), moulds = new Map<string, ReturnType<typeof mould>>();
/** A relief on a wall: `at` the middle of it, `right` the way to the viewer's right. Nothing of it far off. */
function relief(kit: MeshKit, id: string, at: V3, right: V3, detail: Detail, material: string) {
  const cast = medicineReliefs[id][detail]; if (!cast) return;
  const key = id + detail; if (!moulds.has(key)) moulds.set(key, mould(cast));
  const { vertices, indices } = moulds.get(key)!, up = v3(0, 1, 0), out = right.clone().cross(up), p = vertices.map((q) => at.clone().addScaledVector(right, q.x).addScaledVector(up, q.y).addScaledVector(out, q.z));
  kit.material = material;
  if (!detail) kit.smoothSurface(p, indices); else for (let i = 0; i < indices.length; i += 3) kit.tri(p[indices[i]], p[indices[i + 1]], p[indices[i + 2]]);
}
/** Physicians on both slanting sides of a stair's niche, from the top down. Those of the east stair are seen in Street View 2026; the west one has the same reliefs behind trees, its order is ours. */
const PORTRAITS = [[['four', 'six', 'five'], ['three', 'one', 'two']], [['one', 'two', 'three'], ['four', 'five', 'six']]] as const, LEVELS = [[11.6, 8.75, 5.9], [11.75, 9.05, 6.35]] as const;
function portraits(kit: MeshKit, f: Facade, stair: 0 | 1, u: number, detail: Detail) {
  const { mouth, throat, lip, slant } = NICHE, side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
  [-1, 1].forEach((s, k) => LEVELS[stair].forEach((y, i) => relief(kit, PORTRAITS[stair][k][i], f.at(u + s * (mouth + throat) / 2, y, detail ? 0.02 : -(lip + slant) / 2),
    detail ? side : side.clone().multiplyScalar(mouth - throat).addScaledVector(f.out, s * (slant - lip)).normalize(), detail, 'carvedAncaPale')));
}
/** The door to the Rua dos Estudos: two green leaves of bronze with nine lights each, beside them strips of small reliefs (nwn5SiTtpuvfjuuL3bnlFg). */
function gate(f: Facade, u: number, low: number, detail: Detail) {
  const { kit } = f, high = low + 3.3, right = f.at(1, 0, 0).sub(f.at(0, 0, 0));
  kit.material = 'bronzeWarm'; f.panel(u - 1.35, u + 1.35, low, high, 0.075);
  for (const s of [-1, 1]) {
    kit.material = 'doorGreen'; f.block(u + s * 0.45 - 0.43, u + s * 0.45 + 0.43, low + 0.06, high - 0.04, 0.075, 0.11);
    for (let i = 0; i < 11; i++) {
      const y = low + 0.3 + i * 0.268, a = u + s * 0.46 - 0.33, b = u + s * 0.46 + 0.33;
      if (!detail) { kit.material = 'bronzeWarmWorn'; f.panel(a - 0.018, b + 0.018, y - 0.018, y + 0.228, 0.113); } kit.material = 'glass'; f.panel(a, b, y, y + 0.21, 0.118);
    }
    if (detail) continue;
    kit.material = 'bronzeWarmWorn'; f.block(u + s * 0.08 - 0.02, u + s * 0.08 + 0.02, low + 1.35, low + 1.43, 0.11, 0.19);
    for (let i = 0; i < 6; i++) relief(kit, `door${s > 0 ? [4, 3, 2, 1, 0, 7][i] : [5, 6, 7, 8, 9, 0][i]}`, f.at(u + s * 1.12, low + 0.32 + i * 0.53, 0.07), right, detail, 'bronzeWarmWorn');
  }
}
/** The slabs in the porch of the pavilion, one in each side bay: a man in a cap with a staff and a jar, and a figure with flying hair (LxkyCHcJwTwXzq86xN4w5Q). What the fence hides, under the hips, is ours. */
const SLABS = [[-4.7, 'woman'], [4.7, 'man']] as const, INNER = -2.6;
function slabs(kit: MeshKit) {
  const p = facade(kit, PAVILION[0], (PAVILION[1] + PAVILION[3]) / 2, -1, 0), at = (u: number, y: number) => slant(p.at(u, y, INNER + 0.04));
  for (const [u, who] of SLABS) relief(kit, who, at(u, 1.22), at(u + 1, 0).sub(at(u, 0)), 0, 'carvedAncaPale');
}
/** Medicine with Hippocrates and Galen, by Leopoldo de Almeida, set up in 1956: places off the plaster of 1955 (makers-112) and portugal-109, dossiers/medicine-group.md. */
function sculpture(kit: MeshKit, f: Facade, foot: number, detail: Detail) {
  const U = -3.87, FEET = 2; // the middle of the plinth, and the soles of the two men
  kit.material = SKIN.wall; f.block(U - 1.85, U + 1.85, foot, FEET - 0.3, 0, 1.32);
  kit.material = 'stoneAncaOld'; f.block(U - 1.73, U + 1.73, FEET - 0.3, FEET, 0, 1.24); f.block(U - 0.645, U + 0.645, FEET, FEET + 0.45, 0, 1.3);
  group(kit, v3(MAIN[0], FEET, U), detail, 'carvedAncaPale');
}

function west(kit: MeshKit, foot: number, ground: Ground, detail: Detail) {
  const f = facade(kit, MAIN[0], 0, -1, 0), [z0, z1] = PASSAGE; // (u is z)
  const [far, near] = SIDE, [z3, z4] = [AXIS - 2.5 * STEP, near], short = row(-1.25, 0.25);
  blank(f, MAIN[1], far, foot, EAVES);
  if (detail === 2) bays(f, far, near, foot, 17, ground, detail);
  else { bays(f, far, z0, foot, 11, ground, detail, [LOW, ...ROWS]); bays(f, z0, z1, 1.1, 1, ground, detail); bays(f, z1, z3, foot, 2, ground, detail, [short, ...ROWS]); bays(f, z3, z4, foot, 3, ground, detail); }
  // small lights in the bare corner over the sculpture, three to a row
  if (detail) blank(f, near, 0, foot, EAVES);
  else { const us = [-4.85, -3.9, -2.95]; blank(f, near, -5.6, foot, EAVES); blank(f, -2.2, 0, foot, EAVES); pierced(f, -5.6, -2.2, foot, EAVES, us, Array.from({ length: 11 }, (_, i) => ({ r: row(6.07 + i * 1.13, 6.67 + i * 1.13, { w: 0.41 }), sort: 'hole' as const }))); }
  lines(f, MAIN[1], near, detail, false); if (detail < 2) ledge(f, MAIN[1] - 0.7, 0.7, LIP, TOP, 0.7, detail);
  sculpture(kit, f, foot, detail);
  if (detail === 2) return;
  // the stair at the lower corner: slats of stone over a gate
  for (const y of [-1.8, 2.4, 6.6, 10.8]) {
    kit.material = 'glass'; f.panel(-76.4, -73.2, y, y + 2.4, 0.03);
    kit.material = SKIN.trim; for (let i = 0; i < 4; i++) f.block(-76.5, -73.1, y + i * 0.72, y + 0.2 + i * 0.72, 0, 0.28);
  }
  const low = ground(MAIN[0] - 1, -74.8); if (low < -5) door(f, -74.8, 0.95, low + 0.1, Math.min(low + 3.3, -3.4), detail);
  kit.material = SKIN.trim; f.block(MAIN[1] - 0.25, -30, -2.55, -2.2, 0, 0.25); f.block(far, -0.02, 0.62, 0.78, 0, 0.1);
  kit.material = 'stoneOld'; f.panel(MAIN[1], -76.1, foot, -2.55, 0.1); f.panel(-73.5, -30, foot, -2.55, 0.1);
}
/** The way into the court under the west range. */
function passage(kit: MeshKit, foot: number, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const [z0, z1] = PASSAGE, a = z0 + 0.35, b = z1 - 0.35, x0 = MAIN[0], x1 = COURT[0], g0 = Math.min(0, ground(x0 - 1, -25.9)), g1 = Math.min(0, ground(x1 + 2, -25.9)), top = Math.max(0.5, g0 + 2.6);
  for (const f of [facade(kit, x0, 0, -1, 0), facade(kit, x1, 0, 1, 0)]) { const s = Math.sign(f.at(1, 0, 0).z) , c = (p: number, q: number) => [Math.min(s * p, s * q), Math.max(s * p, s * q)] as const; blank(f, ...c(z0, a), foot, 1.1); blank(f, ...c(b, z1), foot, 1.1); blank(f, ...c(a, b), top, 1.1); }
  kit.material = SKIN.wall;
  kit.quad(v3(x0, foot, a), v3(x1, foot, a), v3(x1, top, a), v3(x0, top, a), v3(0, 0, 1)); kit.quad(v3(x0, foot, b), v3(x1, foot, b), v3(x1, top, b), v3(x0, top, b), v3(0, 0, -1));
  kit.quad(v3(x0, top, a), v3(x1, top, a), v3(x1, top, b), v3(x0, top, b), v3(0, -1, 0));
  kit.material = 'paving'; kit.quad(v3(x0, g0 + 0.04, a), v3(x1, g1 + 0.04, a), v3(x1, g1 + 0.04, b), v3(x0, g0 + 0.04, b), v3(0, 1, 0));
}

function north(kit: MeshKit, foot: number, ground: Ground, detail: Detail) {
  const f = facade(kit, 0, MAIN[1], 0, -1), end = -38.2; // (u is -x)
  bays(f, -33, 45.3, foot, 21, ground, detail); blank(f, end, -33, foot, EAVES); lines(f, end, 45.3, detail);
  // the stair in the corner: wide lights between the floors, a door
  for (const y of [4.6, 8.9]) pane(f, -35.3, 1.7, y, y + 2.4, detail, 3, 3); pane(f, -35.3, 1.7, 14.9, 17.4, detail, 3, 3);
  const low = Math.min(0, ground(35.3, MAIN[1] - 1)); door(f, -35.3, 1.1, low + 0.1, low + 2.9, detail);
  if (detail < 2) { kit.material = SKIN.trim; f.block(30, 45.5, -2.55, -2.2, 0, 0.25); kit.material = 'stoneOld'; f.block(30, 45.4, foot, -2.55, 0, 0.1); }
}

function east(kit: MeshKit, foot: number, ground: Ground, detail: Detail) {
  const f = facade(kit, MAIN[2], 0, 1, 0), low = Math.max(0, ground(MAIN[2] + 1, -71.8)); // (u is -z)
  bays(f, 29.5, 69.9, foot, 11, ground, detail); bays(f, 69.9, 73.7, foot, 1, ground, detail, ROWS.slice(1)); bays(f, 73.7, 80.7, foot, 2, ground, detail);
  if (detail === 2) door(f, 71.8, 1.35, low + 0.1, low + 3.4, detail); else { door(f, 71.8, 1.35, low + 0.1, low + 3.4, detail); gate(f, 71.8, low + 0.1, detail); } lines(f, 29.5, 80.7, detail);
}

/** The block at the corner of the Praça de Dom Dinis, a storey over the rest; the gallery to the Physics was meant to begin here. */
function block(kit: MeshKit, foot: number, detail: Detail) {
  const [x0, z0, x1] = BLOCK, high = 23.75, s = facade(kit, 0, 0, 0, 1), e = facade(kit, x1, 0, 1, 0), b = facade(kit, 0, z0, 0, -1), w = facade(kit, x0, 0, -1, 0);
  blank(s, 45.25, x1, foot, high); blank(s, x0, 45.25, EAVES, high); blank(e, 0, 29.5, foot, high); blank(b, -x1, -x0, 18, high); blank(w, z0, 0, 18, high);
  // three lights as tall as the wall, three columns of low windows, a stair
  for (const u of [3.4, 7.3, 11.2]) pane(e, u, 1.15, 2.2, 18.2, detail, 3, 12);
  for (const y of [2, 6.6, 11, 15.4]) for (const u of [16.5, 19.9, 23.2]) pane(e, u, 1.1, y, y + 1.35, detail, 3, 1);
  if (detail < 2) {
    kit.material = SKIN.wall; e.block(24.9, 29.5, foot, high, 0, 0.25); for (const x of [45.25, x1 - 1.65]) s.block(x, x + 1.65, foot, high - 0.4, 0, 0.18);
    for (const y of [2, 6, 10.2, 14.6, 20.2]) for (const u of [25.8, 26.7, 27.6, 28.5]) pane(e, u, 0.26, y, y + 1.3, detail, 1, 1, 0.3);
    kit.material = SKIN.trim; s.block(45.25, x1, 18.9, 19.2, 0, 0.24); e.block(0, 29.5, 18.9, 19.2, 0, 0.32);
    for (const u of [1.4, 5.35, 9.25, 13.2]) e.block(u - 0.5, u + 0.5, foot, 18.9, 0, 0.25);
    ledge(s, x0 - 0.5, x1 + 0.5, high - 0.3, high + 0.02, 0.5, detail); ledge(e, -0.5, 30, high - 0.3, high + 0.02, 0.5, detail); ledge(b, -x1 - 0.5, 0.5 - x0, high - 0.3, high + 0.02, 0.5, detail); ledge(w, z0 - 0.5, 0.5, high - 0.3, high + 0.02, 0.5, detail);
  }
  flatTop(kit, BLOCK, high, 0.65, SKIN, detail);
  if (detail < 2) { kit.material = 'tile'; const m = (x0 + x1) / 2, a = x0 + 0.9, c = x1 - 0.9; for (const [q, n] of [[a, -1], [c, 1]]) kit.quad(v3(q, high - 0.6, z0 + 0.9), v3(m, high, z0 + 0.9), v3(m, high, -0.9), v3(q, high - 0.6, -0.9), v3(n * 0.1, 1, 0)); }
}

/** The four ranges: even slopes to the streets, to the court two that are cut short over a terrace. */
function roofs(kit: MeshKit, detail: Detail) {
  const [a, n, b, s] = RIDGE, fall = 0.5, W = -27.4, S = -17.7, N = -68.1, E = 40.7, up = v3(0, 1, 0);
  kit.material = 'gravel'; const [m0, m1, m2, m3] = MAIN, [f0, f1, f2, f3] = FEET, join = 38.5; // to the north the gutter ends under the roof of the wing
  for (const [p, q, P, Q] of [[[m0, m3], [m2, m3], [f0, f3], [f2, f3]], [[m2, m3], [m2, m1], [f2, f3], [f2, f1]], [[m0, m1], [m0, m3], [f0, f1], [f0, f3]], [[join, m1], [m0, m1], [join, f1], [f0, f1]]]) kit.quad(v3(p[0], TOP, p[1]), v3(q[0], TOP, q[1]), v3(Q[0], 19, Q[1]), v3(P[0], 19, P[1]), up);
  kit.material = 'tile'; rim(kit, FEET, RIDGE, 19, CREST);
  // each slope to the court falls from its own ridge alone; `far` measures how far a point is from it
  const poly = (far: (x: number, z: number) => number, ...p: [number, number][]) => { const at = ([x, z]: [number, number]) => v3(x, CREST - fall * far(x, z), z); for (let i = 1; i + 1 < p.length; i++) kit.tri(at(p[0]), at(p[i]), at(p[i + 1]), up); };
  const de = b - E, dn = N - n, ds = s - S, dw = W - a;
  poly((_, z) => s - z, [a, s], [b, s], [E, s - de], [E, S], [a + ds, S]); poly((x) => x - a, [a, n], [a, s], [a + ds, S], [W, S], [W, N], [a + dn, N]);
  poly((_, z) => z - n, [a, n], [b, n], [E, n + de], [E, N], [a + dn, N]); poly((x) => b - x, [b, n], [b, s], [E, s - de], [E, n + de]);
  // where the slopes stop, walls down to the terrace; a parapet round the court
  const deck = 18.45, wall = (p: [number, number], q: [number, number], far: number, out: [number, number]) => { const top = CREST - fall * far; kit.quad(v3(p[0], deck, p[1]), v3(q[0], deck, q[1]), v3(q[0], top, q[1]), v3(p[0], top, p[1]), v3(out[0], 0, out[1])); };
  kit.material = SKIN.wall;
  wall([a + dn, N], [E, N], dn, [0, 1]); wall([E, n + de], [E, s - de], de, [-1, 0]); wall([W, S], [E, S], ds, [0, -1]); wall([W, N], [W, S], dw, [1, 0]);
  const [c0, d0, c1, d1] = COURT, t = 0.35, high = 19.7;
  if (detail === 2) { kit.material = 'gravel'; rim(kit, [W, N, E, S], COURT, deck, high); return; }
  kit.material = 'gravel'; rim(kit, [W, N, E, S], COURT, deck, deck);
  kit.material = SKIN.trim; const O: Box = [c0 - t, d0 - t, c1 + t, d1 + t]; rim(kit, O, COURT, high, high);
  for (const { f, half } of boxFaces(kit, ...O)) f.panel(-half, half, deck, high, 0);
  // a stair head across the east range
  wing(kit, { box: [35.6, -44.4, 43.6, -36.6], eaves: 21.4, rise: 1.7, along: 'x', roof: 'gable', skin: SKIN, foot: deck, over: 0.15 }, () => 0, detail);
}

/** The court: windows on every floor, a round building against the east range, its flat roof below the rest. */
function court(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const floor = Math.min(0, ground(0, -40)), foot = floor - 1, rows = [LOW, ...ROWS], [c0, d0, c1, d1] = COURT, [z0, z1] = PASSAGE, land = () => floor;
  for (const { f, half } of courtFaces(kit, COURT)) {
    if (detail === 2) { blank(f, -half, half, foot, 19.7); continue; }
    if (f.out.x > 0.5) { const own = facade(kit, c0, 0, 1, 0); bays(own, -z0, -d0, foot, 10, land, detail, rows, EAVES, true); bays(own, -z1, -z0, 1.1, 1, land, detail, ROWS, EAVES, true); bays(own, -d1, -z1, foot, 1, land, detail, rows, EAVES, true); }
    else bays(f, -half, half, foot, Math.round(half * 2 / 3.7), land, detail, rows, EAVES, true);
    blank(f, -half, half, EAVES, 19.7);
  }
  kit.material = 'paving'; kit.quad(v3(c0, floor + 0.04, d0), v3(c1, floor + 0.04, d0), v3(c1, floor + 0.04, d1), v3(c0, floor + 0.04, d1), v3(0, 1, 0));
  const sides = 6, m = -42, r = 8, x = 28.6, top = 15.75, line: [number, number][] = [[c1, m - r], ...Array.from({ length: sides + 1 }, (_, i): [number, number] => { const q = Math.PI * i / sides; return [x - r * Math.sin(q), m - r * Math.cos(q)]; }), [c1, m + r]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[1] - q[1]) / l, (q[0] - p[0]) / l);
    bays(f, -l / 2, l / 2, foot, 1, land, detail, rows.slice(0, 4), top, true); if (detail < 2) { kit.material = SKIN.trim; f.block(-l / 2, l / 2, top - 0.3, top + 0.05, 0, 0.15); }
  }
  kit.material = year === 2026 ? 'white' : 'gravel'; for (let i = 1; i + 1 < line.length; i++) kit.tri(v3(line[0][0], top, line[0][1]), v3(line[i][0], top, line[i][1]), v3(line[i + 1][0], top, line[i + 1][1]), v3(0, 1, 0));
  if (year === 2026 && detail < 2) { const plant: Box = [33.7, -64.5, 36.2, -35.4]; for (const { f, half } of boxFaces(kit, ...plant)) { kit.material = 'concrete'; f.panel(-half, half, 18.45, 21.35, 0); } kit.quad(v3(plant[0], 21.35, plant[1]), v3(plant[2], 21.35, plant[1]), v3(plant[2], 21.35, plant[3]), v3(plant[0], 21.35, plant[3]), v3(0, 1, 0)); }
}

/** The range to the north-east and the pavilion, in their own frame: its origin is the end of the east front, x towards the street, z back to the court. */
function range(kit: MeshKit, ground: Ground, detail: Detail) {
  const [w0, back] = WING, foot = Math.min(footOf(ground, WING), footOf(ground, PAVILION)), e = facade(kit, 0, 0, 1, 0), w = facade(kit, w0, 0, -1, 0), T = detail === 2;
  bays(e, -0.4, -back, foot, 8, ground, detail); lines(e, 0, -back, detail, false); bays(w, back, 0.6, foot, 8, ground, detail); lines(w, back, 0.6, detail, false);
  if (!T) for (const f of [e, w]) ledge(f, ...(f === e ? [0, -back] : [back, 0.2]) as [number, number], LIP, TOP, 0.7, detail);
  // its roof: two slopes with a raised middle, a step up on either side; it runs on into the roof of the main ranges
  const end = -30.9, on = 7.8, up = v3(0, 1, 0), line: [number, number][] = [[-15.2, 18.9], [-11.4, 20.75], [-11.4, 21.6], [-8.2, 22.75], [-5.6, 21.85], [-5.6, 20.6], [-2, 18.85]];
  const strip = (x0: number, y0: number, x1: number, y1: number, to = v3(0, 1, 0), zb = on) => kit.quad(v3(x0, y0, end), v3(x1, y1, end), v3(x1, y1, zb), v3(x0, y0, zb), to);
  kit.material = 'gravel'; strip(w0, TOP, -15.2, 18.9, up, 0.6); strip(-2, 18.85, 0, TOP, up, 2.4);
  for (let i = 0; i + 1 < line.length; i++) {
    const [[x0, y0], [x1, y1]] = [line[i], line[i + 1]], sheer = x0 === x1;
    kit.material = sheer ? SKIN.wall : 'tile'; strip(x0, y0, x1, y1, sheer ? v3(x0 < -8 ? -1 : 1, 0, 0) : up);
    if (!sheer) { kit.material = SKIN.wall; kit.quad(v3(x0, 18.4, on), v3(x1, 18.4, on), v3(x1, y1, on), v3(x0, y0, on), v3(0, 0, 1)); }
  }

  // two raised parts on the ridge, on the photographs since about 1960: one by the pavilion; one where the range meets the main roofs, a hipped cross with a terrace out to the cornice
  const raised = (b: Box, top: number, along: 'x' | 'z', hip: number, faces: string) => {
    kit.material = SKIN.wall; boxFaces(kit, ...b).forEach(({ f, half }, i) => { if (faces.includes('frbl'[i])) f.panel(-half, half, 18.8, 21.9, 0); });
    kit.material = 'tile'; steepRoof(kit, ...b, 21.9, top, along, [hip, hip]);
  };
  const deck: Box = [-8.3, 3.3, -1.2, 11.3], high0 = 22.85;
  kit.material = 'gravel'; kit.quad(v3(deck[0], high0, deck[1]), v3(deck[2], high0, deck[1]), v3(deck[2], high0, deck[3]), v3(deck[0], high0, deck[3]), up);
  for (const [i, { f, half }] of boxFaces(kit, ...deck).entries()) {
    if (i === 3 && !T) continue;
    blank(f, -half, half, 18.8, high0); if (T || i !== 1) continue;
    for (const u of [-2.2, -0.3, 1.65]) pane(f, u, 0.85, 19.75, 21.3, detail, 2, 1);
    kit.material = 'white'; for (const u of [-3.15, -1.25, 0.68, 2.6]) f.block(u - 0.13, u + 0.13, 19.6, 21.45, 0, 0.12);
  }
  if (T) { kit.material = 'tile'; kit.quad(v3(-10.3, 22.6, -29.4), v3(-2.2, 22.6, -29.4), v3(-2.2, 22.6, -17), v3(-10.3, 22.6, -17), up); blank(facade(kit, -2.2, -23.2, 1, 0), -6.2, 6.2, 18.8, 22.6); blank(facade(kit, -6.25, -17, 0, 1), -4.05, 4.05, 18.8, 22.6); }
  else {
    raised([-10.3, -29.4, -2.2, -17], 23.5, 'z', 4, 'fr'); raised([-12.6, -1, -7.4, 15.5], 23.2, 'z', 2.6, 'fbl');
    raised([-11.3, -0.95, -3.7, 3.4], 22.75, 'x', 2.1, 'rb'); raised([-11.3, 11.2, -4.6, 15.45], 22.8, 'x', 2.1, 'fr');
    kit.material = SKIN.wall; kit.box(-4, 10.6, high0, 23.9, 0.5, 0.5, [false, true]);
  }

  // the pavilion: broad corners, four axes between them to the street and to the north; to the square three wide lights over a porch
  const [x0, z0, x1, z1] = PAVILION, half = (x1 - x0) / 2, deep = (z1 - z0) / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, edge = 5.1;
  for (const [f, h] of [[facade(kit, cx, z0, 0, -1), half], [facade(kit, x1, cz, 1, 0), deep]] as const) {
    bays(f, -h, edge - h, foot, 1, ground, detail); bays(f, edge - h, h - edge, foot, 4, ground, detail); bays(f, h - edge, h, foot, 1, ground, detail);
    if (!T) { kit.material = SKIN.wall; for (const s of [-1, 1]) for (const u of [h - 0.6, h - edge + 0.55]) f.block(s * u - 0.55, s * u + 0.55, foot, LIP, 0, 0.2); kit.material = SKIN.trim; f.block(edge - h, h - edge, 1.2, 1.5, 0, 0.2); ledge(f, -h - 0.7, h + 0.7, LIP, TOP, 0.7, detail); }
  }
  const s = facade(kit, 0, z1, 0, 1), p = facade(kit, x0, cz, -1, 0), low = Math.min(0, ground(x0 - 1, cz)), roof = 4;
  blank(s, x0, w0, foot, EAVES); blank(p, -deep, -7.2, foot, EAVES); blank(p, 7.2, deep, foot, EAVES); blank(p, -7.2, 7.2, roof, EAVES);
  for (const y of [6.2, 10.5, 14.9]) for (const u of [-4.7, 0, 4.7]) pane(p, u, 1.75, y, y + 2.6, detail, 4, 2);
  if (!T) ledge(p, -deep - 0.7, deep + 0.7, LIP, TOP, 0.7, detail);
  if (!T) ledge(s, x0 - 0.7, w0, LIP, TOP, 0.7, detail);
  kit.material = SKIN.wall; const inner = INNER; p.panel(-7.2, 7.2, foot, roof, inner);
  for (const q of [-1, 1]) { const A = p.at(q * 7.2, foot, 0), B = p.at(q * 7.2, foot, inner), C = p.at(q * 7.2, roof, inner), D = p.at(q * 7.2, roof, 0); kit.quad(A, B, C, D, v3(0, 0, -q * Math.sign(p.at(1, 0, 0).z - p.at(0, 0, 0).z))); }
  kit.quad(p.at(-7.2, roof, 0), p.at(7.2, roof, 0), p.at(7.2, roof, inner), p.at(-7.2, roof, inner), v3(0, -1, 0));
  kit.material = 'paving'; kit.quad(p.at(-7.2, low + 0.15, 0), p.at(7.2, low + 0.15, 0), p.at(7.2, low + 0.15, inner), p.at(-7.2, low + 0.15, inner), up); p.panel(-7.2, 7.2, foot, low + 0.15, 0);
  kit.material = 'door'; p.panel(-1.3, 1.3, low + 0.15, 3.1, inner + 0.05); if (!T) { kit.material = 'stoneAncaOld'; for (const [u] of SLABS) p.block(u - 1.18, u + 1.18, -0.4, 3.2, inner, inner + 0.05); }
  if (!T) { kit.material = SKIN.trim; for (const u of [-7, -2.4, 2.4, 7]) p.block(u - 0.4, u + 0.4, foot, roof, -0.8, 0.1); p.block(-7.9, 7.9, roof, roof + 0.75, 0, 1); }
  // its upper stage, set back behind the cornice, under a low tent
  const a: Box = [x0 + 1.8, z0 + 1.8, x1 - 1.8, z1 - 1.5], high = 24.2, tent: Box = [a[0] + 0.9, a[1] + 0.9, a[2] - 0.9, a[3] - 0.9];
  kit.material = 'gravel'; rim(kit, PAVILION, a, TOP, TOP);
  for (const { f, half: h } of boxFaces(kit, ...a)) { blank(f, -h, h, 19, high); if (!T) ledge(f, -h - 0.35, h + 0.35, high - 0.3, high, 0.35, detail); if (f.out.x < -0.5) for (const u of [-4.7, 0, 4.7]) pane(f, u, 1.75, 21.2, 22.4, detail, 4, 1); }
  kit.material = SKIN.trim; rim(kit, a, tent, high, 23.7);
  kit.material = 'tile'; const peak = v3((tent[0] + tent[2]) / 2, 26.2, (tent[1] + tent[3]) / 2), k = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => v3(tent[i], 23.7, tent[j]));
  k.forEach((q, i) => kit.tri(q, k[(i + 1) % 4], peak, up));
}

/** Draws in the frame of the north-east range. */
function aslant(kit: MeshKit, ground: Ground, draw: (own: MeshKit, land: Ground) => void) {
  const own = new Kit(), X = (x: number, z: number) => slant(v3(x, 0, z)).x, Z = (x: number, z: number) => slant(v3(x, 0, z)).z;
  draw(own, (x, z) => ground(X(x, z), Z(x, z)));
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), at = (i: number) => v3(X(p.getX(i), p.getZ(i)), p.getY(i), Z(p.getX(i), p.getZ(i)));
    kit.material = matter; for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
  }
}

export const medicineFaculty: Builder = (kit, _it, ground, detail, year) => {
  const foot = footOf(ground, MAIN);
  larga(kit, foot, ground, detail); west(kit, foot, ground, detail); passage(kit, foot, ground, detail); north(kit, foot, ground, detail); east(kit, foot, ground, detail); block(kit, foot, detail);
  court(kit, ground, detail, year); roofs(kit, detail);
  aslant(kit, ground, (own, land) => range(own, land, detail)); if (!detail) slabs(kit);
};
