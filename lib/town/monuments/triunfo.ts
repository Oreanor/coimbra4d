import { thick } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, front, round, shaped, v3, type Detail, type Dress, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The Triunfo works between Rua dos Oleiros and the railway as they stood before the fire of 8 December 1938.
// Plan: the town plan of 1934 in lines (Calmeiro 2015, vol. 2, PDF 95). It leaves white the footprint of the tall
// block (TALL); the postcard and the vertical air photograph alta-316 show that block there.
// West and south sides: the postcard "Fachadas Poente e Sul" (Ferreira 2012, fig. 11). Its heights come from a floor
// taken as four metres. The great arch on the street: the photograph of the fire (fig. 15), the place along the street is a guess.
// Guesses: heights and windows of the halls behind, of the eastern houses and of the sheds. All letters are left off.
//
// Frame: metres of the town from the south-western corner of the mill, x east, z south; floor 19, the foot of the mill by the rails. The street behind lies two metres higher (RISE).

type P = readonly [number, number];
type Quad = readonly [P, P, P, P];
const O: P = [-642, -99], at = (...p: P[]): P[] => p.map(([x, z]) => [x - O[0], z - O[1]]);
const four = (a: P, b: P, c: P, d: P) => at(a, b, c, d) as unknown as Quad;
const SKIN: Skin = { wall: 'white', trim: 'limeGrey', roof: 'tileOld' }, YARD: Skin = { ...SKIN, wall: 'limeOld' }, UP = v3(0, 1, 0);

/** Corners in turn: west, south, east, north ends of a south side first. */
export const TALL = four([-625, -106], [-597.5, -117.5], [-601, -127], [-628.5, -117]);
const MILL = at([-656, -114.5], [-645.2, -102.5], [-638.6, -100.3], [-625, -106], [-628.5, -117], [-631, -124.5]);
const MILL_ROOF = four([-656, -114.5], [-642, -99.4], [-625, -106], [-631, -124.5]);
const STREET = four([-640, -135], [-606, -142.3], [-611, -172.3], [-648, -166]), EAST = four([-606, -142.3], [-591, -145.7], [-596, -175], [-611, -172.3]);
const HALL = four([-690, -153], [-656, -114.5], [-644, -125], [-674.5, -161.3]), HALL_WALL = at([-648, -166], [-687, -159.2], [-689.6, -157], [-690, -153], [-656, -114.5]);
const FLAT = [at([-674.5, -161.3], [-644, -125], [-640, -135]), at([-674.5, -161.3], [-640, -135], [-648, -166]), at([-644, -125], [-631, -124.5], [-640, -135]), at([-644, -125], [-656, -114.5], [-631, -124.5]), at([-690, -153], [-674.5, -161.3], [-687, -159.2], [-689.6, -157])];
const HOUSES = [four([-597, -118], [-581.5, -124], [-588.5, -143], [-603.5, -136.5]), four([-581.5, -124], [-569, -129], [-576.5, -148.5], [-588.5, -143])];
const SHEDS = [four([-607, -105.5], [-594, -110.5], [-595.8, -115.2], [-608.8, -110.2]), four([-585.6, -114.4], [-566.6, -121.8], [-568.8, -128], [-588.5, -120.5]), four([-621, -120], [-610.5, -124], [-613, -131], [-623.5, -127.2])];
/** The loading shed along the rails: its edge by the track, north to south, and how deep it is. */
export const SHED = { line: at([-694.1, -149.8], [-646.2, -95.7]) as unknown as readonly [P, P], deep: 5.4, top: 6.4, open: 2.9, pairs: 8, gable: 4 } as const;
const RISE = 2;
export const HIGH = { hall: 6.2, mill: 10.8, tall: 14.2, ridge: 17 } as const;

const pane = (y: number, h: number, more: Partial<Row> = {}): Row => ({ y, t: y + h, w: 0.52, rise: 0.22, frame: 0.15, bars: [2, 4], ...more });
const LOW = pane(2.6, 2.4), MID = pane(6.7, 2.3), UPPER = pane(10.6, 2.1);

function run(kit: MeshKit, p: P, q: P) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { l, f: facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -(q[1] - p[1]) / l, (q[0] - p[0]) / l) }; }
/** Four slopes over a crooked rectangle, the ridge along its first side. */
function hipped(kit: MeshKit, c: Quad, eaves: number, top: number, over: number, detail: Detail, roof = SKIN.roof) {
  const m = [0, 1].map((k) => c.reduce((s, p) => s + p[k], 0) / 4), e = c.map(([x, z]) => { const l = Math.hypot(x - m[0], z - m[1]); return v3(x + (x - m[0]) / l * over * 1.4, eaves, z + (z - m[1]) / l * over * 1.4); });
  const a = e[3].clone().lerp(e[0], 0.5), b = e[1].clone().lerp(e[2], 0.5), l = a.distanceTo(b), half = Math.min(l * 0.42, (e[0].distanceTo(e[3]) + e[1].distanceTo(e[2])) / 4);
  const r0 = a.clone().lerp(b, half / l).setY(top), r1 = b.clone().lerp(a, half / l).setY(top);
  kit.material = roof;
  kit.tri(e[0], e[1], r1, UP); kit.tri(e[0], r1, r0, UP); kit.tri(e[1], e[2], r1, UP); kit.tri(e[2], e[3], r0, UP); kit.tri(e[2], r0, r1, UP); kit.tri(e[3], e[0], r0, UP);
  if (over) { kit.material = SKIN.trim; kit.quad(e[0], e[1], e[2], e[3], v3(0, -1, 0)); }
  if (detail === 0) { kit.material = 'tile'; for (const [p, q] of [[r0, r1], [e[0], r0], [e[3], r0], [e[1], r1], [e[2], r1]]) kit.beam(p, q, 0.24, 0.12, UP, [true, true]); }
  return { e, r0, r1 };
}

export const triunfo: Builder = (kit, it, ground, detail) => {
  void it;
  const low = (p: P, q: P) => Math.min(0, ground(...p), ground(...q)) - 0.8;
  const wall = (p: P, q: P, y1: number, rows: readonly Row[], o: Dress = {}, skin = SKIN, y0 = low(p, q)) => { const { f, l } = run(kit, p, q); front(f, -l / 2, l / 2, y0, y1, rows, skin, detail, { step: 3, cellar: false, ...o }); return { f, l: l / 2 }; };
  const crest = (r: ReturnType<typeof wall>, y: number, rail: number) => {
    if (detail === 2) { if (rail) { kit.material = SKIN.wall; thick(r.f, -r.l, r.l, y, y + rail, -0.3, 0); } return; }
    kit.material = SKIN.trim; thick(r.f, -r.l - 0.2, r.l + 0.2, y - 0.3, y - 0.1, 0, 0.18); thick(r.f, -r.l - 0.35, r.l + 0.35, y - 0.1, y + 0.08, 0, 0.36);
    if (rail) { kit.material = SKIN.wall; thick(r.f, -r.l, r.l, y, y + rail, -0.3, 0); kit.material = SKIN.trim; thick(r.f, -r.l, r.l, y + rail, y + rail + 0.1, -0.34, 0.06); }
  };
  const lift = (rows: readonly Row[]) => rows.map((o) => ({ ...o, y: o.y + RISE, t: o.t + RISE }));
  const block = (c: Quad, y: number, top: number, sides: readonly (readonly Row[])[], skin = SKIN, over = 0.3) => { sides = sides.map(lift); c.forEach((p, i) => wall(p, c[(i + 1) % 4], y, sides[i], {}, skin)); return hipped(kit, c, y, top, over, detail, skin.roof); };

  // The mill: two floors on a tall base, a cut corner, a parapet
  MILL.forEach((p, i) => {
    const q = MILL[(i + 1) % MILL.length], sides: readonly (readonly Row[])[] = [[MID], [pane(6.7, 2.3, { w: 0.85 })], [LOW, MID], [], [LOW, MID], [MID]];
    const r = wall(p, q, HIGH.mill, sides[i], i === 0 ? { n: 4 } : i === 1 ? { n: 1 } : i === 2 ? { n: 5 } : {});
    crest(r, HIGH.mill, 0.9);
    if (i < 3 && detail < 2) { kit.material = SKIN.trim; for (const u of [-r.l + 0.25, r.l - 0.25]) r.f.block(u - 0.25, u + 0.25, 1.8, HIGH.mill - 0.3, 0, 0.09); r.f.block(-r.l, r.l, 1.6, 1.8, 0, 0.1); }
  });
  kit.material = 'slate'; for (let i = 1; i + 1 < MILL.length; i++) kit.tri(v3(MILL[0][0], HIGH.mill + 0.03, MILL[0][1]), v3(MILL[i][0], HIGH.mill + 0.03, MILL[i][1]), v3(MILL[i + 1][0], HIGH.mill + 0.03, MILL[i + 1][1]), UP); // the gutter behind the parapet
  hipped(kit, MILL_ROOF, HIGH.mill + 0.05, 13.3, -0.3, detail);

  // The tall block in the same line, one floor more
  TALL.forEach((p, i) => { const r = wall(p, TALL[(i + 1) % 4], HIGH.tall, i === 3 ? [UPPER] : [LOW, MID, UPPER], i === 0 ? { n: 11 } : i === 3 ? { n: 3 } : {}); crest(r, HIGH.tall, i === 0 ? 0.7 : 0); if (i === 0 && detail < 2) { kit.material = SKIN.trim; r.f.block(-r.l, r.l, 1.6, 1.8, 0, 0.1); } });
  hipped(kit, TALL, HIGH.tall + 0.08, HIGH.ridge, 0, detail);

  // The long hall behind the loading shed, flat roofs in the corner behind it
  HALL_WALL.slice(1).forEach((q, i) => { const p = HALL_WALL[i], r = wall(p, q, HIGH.hall, i === 0 ? [pane(2.6, 2.4)] : [], i === 0 ? { step: 3.4 } : {}); if (i < 3) crest(r, HIGH.hall, 0.5); });
  { const [p, q] = at([-631, -124.5], [-640, -135]); wall(p, q, HIGH.hall, []); } // to the yard, a guess
  hipped(kit, HALL, HIGH.hall, 10.2, 0, detail);
  kit.material = 'slate'; for (const t of FLAT) for (let i = 1; i + 1 < t.length; i++) kit.tri(v3(t[0][0], HIGH.hall, t[0][1]), v3(t[i][0], HIGH.hall, t[i][1]), v3(t[i + 1][0], HIGH.hall, t[i + 1][1]), UP);

  // The block on the street: three floors, a great arch under a round gable at one end
  const [s0, s1, s2, s3] = STREET, s = 9 / Math.hypot(s3[0] - s2[0], s3[1] - s2[1]), cut: P = [s2[0] + (s3[0] - s2[0]) * s, s2[1] + (s3[1] - s2[1]) * s], E3 = 13.4 + RISE, all = lift([pane(1.6, 2.4), pane(5.6, 2.4), pane(9.7, 2.1, { rise: 0.5 })]);
  wall(s0, s1, E3, all); wall(s1, s2, E3, [all[2]]); crest(wall(cut, s3, E3, all), E3, 0.5); wall(s3, s0, E3, [all[1], all[2]]);
  const arch = wall(s2, cut, E3, [{ y: 1.6 + RISE, t: 8 + RISE, w: 2.7, rise: 2.7, frame: 0.35, bars: [6, 7] }], { n: 1 });
  kit.material = SKIN.wall; shaped(arch.f, 0, round(4.3, E3, 2), -0.3, 0.12); crest(arch, E3 - 0.6, 0);
  const roof = hipped(kit, STREET, E3 + 0.02, 16.4 + RISE, 0, detail);
  if (detail === 0) { // the rows of small lights that the air photograph shows as dots
    kit.material = 'glass'; const n = roof.r1.clone().sub(roof.e[0]).cross(roof.e[1].clone().sub(roof.e[0])).normalize(); if (n.y < 0) n.negate();
    for (const v of [0.25, 0.5, 0.75]) for (let i = 0; i < 5; i++) { const w = (i + 0.5) / 5, c = roof.e[0].clone().lerp(roof.r1, v).lerp(roof.e[1].clone().lerp(roof.r1, v), w).addScaledVector(n, 0.06), a = roof.e[1].clone().sub(roof.e[0]).normalize().multiplyScalar(0.4), b = n.clone().cross(a).normalize().multiplyScalar(0.5); kit.quad(c.clone().sub(a).sub(b), c.clone().add(a).sub(b), c.clone().add(a).add(b), c.clone().sub(a).add(b), UP); }
  }
  const two = [pane(1.4, 2.2), pane(5.4, 2)];
  block(EAST, 8.8 + RISE, 11.6 + RISE, [two, two, two, []]);
  for (const c of HOUSES) block(c, 7.4 + RISE, 10.4 + RISE, [two.map((r) => ({ ...r, y: r.y - 0.4, t: r.t - 0.7 })), [], [], []].map((r, i) => i % 2 ? [] : r), YARD);
  for (const c of SHEDS) block(c, 4.1, 5.4, [[], [], [], []], YARD, 0.25);

  // The loading shed: wide and narrow bays by turns, framed panels over them, left empty
  const { line, deep, top, open, pairs } = SHED, { f, l } = run(kit, ...line), L = l / 2, w = l / pairs, foot = low(...line), pier = 0.8, narrow = 1.9;
  kit.material = 'slate'; kit.quad(f.at(-L, top - 0.5, -deep), f.at(L, top - 0.5, -deep), f.at(L, top - 0.5, -0.3), f.at(-L, top - 0.5, -0.3), UP);
  kit.material = 'concrete'; kit.quad(f.at(-L, 0.12, -deep), f.at(L, 0.12, -deep), f.at(L, 0.12, 0), f.at(-L, 0.12, 0), UP); f.panel(-L, L, foot, 0.12, 0);
  kit.material = SKIN.wall; thick(f, -L, L, open, top, -0.35, 0);
  kit.quad(f.at(-L, open + 0.4, -deep), f.at(L, open + 0.4, -deep), f.at(L, open + 0.4, -0.35), f.at(-L, open + 0.4, -0.35), v3(0, -1, 0));
  for (const u of [-L, L]) thick(f, u < 0 ? u : u - 0.35, u < 0 ? u + 0.35 : u, u < 0 ? foot : open, top, -deep, 0);
  for (let i = 0; i < pairs; i++) {
    const u = L - i * w, a = u - pier, b = a - (w - 2 * pier - narrow), c = b - pier; // from the south
    kit.material = SKIN.wall; thick(f, a, u, foot, open, -0.7, 0); thick(f, c, b, foot, open, -0.7, 0);
    if (detail === 2) continue;
    kit.material = SKIN.trim;
    for (const [p, q] of [[b + 0.35, a - 0.35], [c - narrow + 0.25, c - 0.25]]) { for (const y of [3.7, 4.75]) f.block(p, q, y, y + 0.12, 0, 0.06); for (const x of [p, q - 0.12]) f.block(x, x + 0.12, 3.82, 4.75, 0, 0.06); }
  }
  kit.material = SKIN.trim; if (detail < 2) { f.block(-L, L, 5.35, 5.5, 0, 0.14); thick(f, -L - 0.1, L + 0.1, top, top + 0.12, -0.4, 0.1); }
  const g = L - (SHED.gable - 0.5) * w; kit.material = SKIN.wall; thick(f, g - 7, g + 7, top, top + 0.6, -0.3, 0);
  shaped(f, g, [[3, top + 0.6], [3, top + 1.2], [2.1, top + 1.5], [1.3, top + 2.3], [0.7, top + 2.4], [0.5, top + 2.9], [0, top + 3]], -0.3, 0.1);
};
export const TRIUNFO_KINDS: Record<string, Builder> = { triunfo };
