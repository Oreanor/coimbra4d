import { facade, swept, turned, UP, v3, type Facade, type MeshKit, type Plan } from './medievalKit.ts';
import { flat, hole, pierced, string, tiled, type Hole } from './medievalParts.ts';
import { footOf, rail, steps, walling, type Detail, type Ground } from './modernParts.ts';
import type { Builder } from '../build.ts';

// The Teatro Avenida, opened in 1892 as the Teatro-Circo do Príncipe Real, pulled down about 1990; by Hans Dickel.
//   KNOWN: its plan, off the reconstruction by Luís Soares Carneiro (Teatros Portugueses de Raiz Italiana, 2002; printed small in M. M. Almeida 2016, p. 26 of the file): the front in three
//   blocks, the hall 24 m across, the stage 18 by 11.5 m inside, the dressing rooms west of it, the yards with their gates; it fits the plot of today's shopping centre, whose front and slanting
//   east side are still those of that plan. Its front, the round wall and the lantern: a postcard of 1908-12 (images/coimbra, coimbra-158) and a photograph of the 1890s (coimbra-164).
//   RESTORED: the heights, off the postcard, whose camera was found by the plan (some 4 pixels off over 40 readings): good to some 0.3 m for the front, 0.5 m for the lantern, 1 m for the stage.
//   GUESSED: all that no picture shows: the sides and the back of the stage, the dressing rooms' windows and roof, the shed in the east yard, the colour of the roofs. The canopy over the doors
//   hangs there on the card Passaporte of about 1937-47 (delcampe-301352413), of glass with a scalloped edge then; about 1962 it has a plain white board and two posts at the kerb (slides by
//   Ernst Kers). Drawn from 1937 on, in its later shape; its measures are off the card, whose camera was found by the windows: 10.5 m wide, 2.9 m deep, 4.25 m high at the wall and 3.6 m before.
// Own frame: x = 0 the axis, z = 0 the front of the two wings and of the yard walls (the middle block stands 0.9 m before it), y = 0 the sill of the doors.

const MID = 6.9, OUT = 0.9, WING = 15.85, DEEP = -7.9, R = 12.3, HALL = -17.4, STAGE = -25.5, BACK = -42.5, SIDE = 9.8, EAVES = 9.5, TOP = 13.4, LAMP = 2.95;
const STOREY = 4.56, TERRACE = 5.49, WEST = -23.4;
/** The east side of the plot slants outwards. */
const east = (z: number) => 20.6 - 0.172 * z;
const door = (u: number): Hole => hole(u, 1.66, 0, 3.47), light = (u: number): Hole => hole(u, 1.06, 0.95, 3.13), square = (u: number, w: number, y0: number, top: number): Hole => hole(u, w, y0, top, 0);

/** The wooden leaves of a door in its opening, up to the springing. */
const leaves = (f: Facade, o: Hole, detail: Detail) => { if (detail === 2) return; f.kit.material = 'door'; f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, detail ? 0.06 : -0.3); if (!detail) { f.kit.material = 'dark'; f.panel(o.u - 0.02, o.u + 0.02, o.y0, o.spring, -0.29); if (o.rise) { f.kit.material = 'white'; f.panel(o.u - o.half, o.u + o.half, o.spring - 0.05, o.spring + 0.05, -0.28); } } };
/** White bars across a pane. */
const bars = (f: Facade, o: Hole) => { f.kit.material = 'white'; const top = o.spring + o.rise, d = -0.3; f.panel(o.u - 0.035, o.u + 0.035, o.y0, top, d); for (const y of [o.spring, (o.y0 + o.spring) / 2]) f.panel(o.u - o.half, o.u + o.half, y - 0.035, y + 0.035, d); f.panel(o.u - o.half, o.u + o.half, o.y0, o.y0 + 0.35, d); };

/** The ground storey of a front: courses of painted stone over a plinth, arched openings, the plain frieze and the cornice that runs along all three blocks. */
function base(f: Facade, half: number, foot: number, doors: readonly Hole[], windows: readonly Hole[], detail: Detail, rusticated = true) {
  const { kit } = f, all = [...doors, ...windows].sort((a, b) => a.u - b.u);
  kit.material = 'limeSand'; pierced(f, -half, half, foot, 3.89, [all], detail, { depth: 0.35, back: 'glass', reveal: 'stoneOld', trim: 'stone', w: 0.2 });
  kit.material = 'white'; f.panel(-half, half, 3.89, detail === 2 ? STOREY : 4.27, 0);
  for (const o of doors) leaves(f, o, detail);
  if (detail === 2) return;
  kit.material = 'stone';
  let from = -half; for (const o of [...doors].sort((a, b) => a.u - b.u)) { f.block(from, o.u - o.half - 0.2, foot, 0.92, 0, 0.09); from = o.u + o.half + 0.2; } f.block(from, half, foot, 0.92, 0, 0.09);
  f.block(-half, half, 4.27, 4.4, 0, 0.16); f.block(-half, half, 4.4, STOREY, 0, 0.32);
  if (detail) return;
  for (const o of windows) bars(f, o);
  for (const o of all) { kit.material = 'stone'; const t = o.spring + o.rise; f.block(o.u - 0.15, o.u + 0.15, t - 0.04, t + 0.34, 0, 0.14); }
  if (!rusticated) return;
  // the band at the springing and the joints between the courses, broken by the openings
  const between = (y0: number, y1: number, m: string, d: number) => { kit.material = m; let a = -half; for (const o of all) { const e = o.half + 0.2, l = o.u - e, r = o.u + e; if (y0 >= o.y0 && y0 < o.spring + o.rise + 0.2) { if (l > a) f.panel(a, l, y0, y1, d); a = r; } } if (half > a) f.panel(a, half, y0, y1, d); };
  for (let y = 1.3; y < 3.8; y += 0.4) between(y, y + 0.035, 'limeTan', 0.012);
  between(2.56, 2.68, 'stone', 0.06);
}

/** A parapet of balusters between two solid ends. */
function parapet(f: Facade, half: number, y: number, top: number, end: number, detail: Detail) {
  if (detail === 2) { f.kit.material = 'stone'; f.panel(-half, half, y, top, 0); f.kit.quad(f.at(-half, y, -0.4), f.at(half, y, -0.4), f.at(half, top, -0.4), f.at(-half, top, -0.4), f.out.clone().negate()); f.kit.quad(f.at(-half, top, 0), f.at(half, top, 0), f.at(half, top, -0.4), f.at(-half, top, -0.4), UP); return; }
  rail(f, -half + end, half - end, y, top - y, -0.2, 'stone', detail);
  f.kit.material = 'stone'; for (const s of [-1, 1]) { const a = s * half, b = s * (half - end); f.block(Math.min(a, b), Math.max(a, b), y, top + 0.05, -0.4, 0); f.kit.quad(f.at(a, y, -0.4), f.at(b, y, -0.4), f.at(b, top + 0.05, -0.4), f.at(a, top + 0.05, -0.4), f.out.clone().negate()); }
}

/** The canopy before the doors as it was about 1962. (Its posts stood at the kerb under the front corners; the pavement of the model is a metre narrower, so they stand a little back.) */
function canopy(kit: MeshKit, ground: Ground, detail: Detail) {
  const half = 5.25, deep = 2.9, back = 4.25, front = 3.66, z1 = OUT + deep;
  kit.material = 'lead'; kit.quad(v3(-half, front + 0.1, z1), v3(half, front + 0.1, z1), v3(half, back, OUT), v3(-half, back, OUT), UP);
  kit.material = 'limeSmoke'; kit.quad(v3(-half, front - 0.1, z1), v3(half, front - 0.1, z1), v3(half, back - 0.2, OUT), v3(-half, back - 0.2, OUT), v3(0, -1, 0));
  // the board along the front and both sides
  kit.material = 'white'; kit.beam(v3(-half, front - 0.02, z1), v3(half, front - 0.02, z1), 0.1, 0.36, UP, [true, true]);
  for (const s of [-1, 1]) {
    const x = s * half;
    for (const k of [0, 1]) { const at = x - s * k * 0.1; kit.quad(v3(at, front - 0.2, z1), v3(at, back - 0.3, OUT), v3(at, back + 0.06, OUT), v3(at, front + 0.16, z1), v3(k ? -s : s, 0, 0)); }
    kit.quad(v3(x, front + 0.16, z1), v3(x, back + 0.06, OUT), v3(x - s * 0.1, back + 0.06, OUT), v3(x - s * 0.1, front + 0.16, z1), UP);
  }
  if (detail === 2) return;
  for (const s of [-1, 1]) { const x = s * (half - 0.25), z = OUT + 1.6, y = ground(x, z), top = front - 0.16 + (back - front) * (deep - 1.6) / deep; kit.material = 'limeOld'; turned(kit, x, z, detail ? [[0.08, y - 0.3], [0.07, top]] : [[0.14, y - 0.3], [0.14, y + 0.18], [0.075, y + 0.26], [0.065, top - 0.24], [0.11, top - 0.12], [0.11, top]], detail ? 4 : 10); }
  if (!detail) { kit.material = 'iron'; for (let x = -half + 1.05; x < half - 0.5; x += 1.05) kit.beam(v3(x, back - 0.24, OUT), v3(x, front - 0.14, z1), 0.05, 0.07, UP, [false, false]); }
}

function middle(kit: MeshKit, ground: Ground, detail: Detail) {
  const foot = footOf(ground, [-MID, DEEP, MID, OUT + 2]), f = facade(kit, 0, OUT, 0, 1), long = OUT + 6.95, mz = OUT - long / 2;
  base(f, MID, foot, [door(-1.35), door(1.35)], [light(-3.95), light(3.95)], detail);
  // the upper floor: four windows, the two in the middle down to the balcony; courses of stone at the corners
  const up = [square(-3.95, 1.02, 5.5, 7.43), square(-1.35, 1.02, STOREY, 7.43), square(1.35, 1.02, STOREY, 7.43), square(3.95, 1.02, 5.5, 7.43)];
  kit.material = 'white'; pierced(f, -MID, MID, 4.27, 8.53, [up], detail, { depth: 0.35, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.16 });
  for (const s of [-1, 1]) {
    const g = facade(kit, s * MID, mz, s, 0), h = long / 2, u = s * (mz + 0.87);
    kit.material = 'limeSand'; g.panel(s > 0 ? -h : h - OUT, s > 0 ? -h + OUT : h, foot, 4.27, 0);
    kit.material = 'white'; const o = hole(u, 1.05, STOREY, 7.34); pierced(g, -h, h, 4.27, 8.53, [[o]], detail, { depth: 0.35, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.18 });
    if (!detail) bars(g, o);
    parapet(g, h, 8.95, 9.98, 0.9, detail);
    if (detail < 2) { kit.material = 'limeSand'; f.block(Math.min(s * 5.3, s * MID), Math.max(s * 5.3, s * MID), 5.4, 7.6, 0, 0.05); const a = s > 0 ? -h : h - 0.75; g.block(a, a + 0.75, 5.4, 7.6, 0, 0.05); }
  }
  // cornice all round, the roof behind the parapet
  const plan: Plan = [[-MID, OUT - long], [MID, OUT - long], [MID, OUT], [-MID, OUT]];
  kit.material = 'stone'; swept(kit, plan, detail === 2 ? [[0, 8.5], [0.5, 8.75], [0.5, 8.95], [0, 8.95]] : [[0, 8.45], [0.12, 8.5], [0.16, 8.62], [0.5, 8.72], [0.55, 8.93], [0, 8.95]]);
  parapet(f, MID, 8.95, 9.98, 1.45, detail);
  tiled(kit, [-MID + 0.45, OUT - long, MID - 0.45, OUT - 0.45], 9, 9.95, 'x', detail, { over: 0, ends: ['gable', 'gable'] });
  if (detail === 2) return;
  string(f, -MID, MID, 5.3, detail, { h: 0.1, d: 0.07, m: 'stone' });
  kit.material = 'stone'; for (const o of up) { f.block(o.u - 0.8, o.u + 0.8, 7.82, 7.96, 0, 0.26); }
  // the balcony on its brackets
  f.block(-2.75, 2.75, 4.34, 4.6, 0, 0.95);
  rail(f, -2.2, 2.2, 4.6, 0.75, 0.8, 'stone', detail); kit.material = 'stone';
  for (const s of [-1, 1]) { f.block(s * 2.45 - 0.28, s * 2.45 + 0.28, 4.6, 5.38, 0, 0.92); f.block(s * 2.45 - 0.16, s * 2.45 + 0.16, 3.65, 4.34, 0, 0.5); }
  kit.material = 'stoneOld'; f.block(-0.3, 0.3, 3.2, 4.34, 0, 0.42);
  kit.material = 'stone'; steps(f, 0, 2.5, 0, ground, detail, { landing: 0.45, run: 0.26, spread: false });
  if (detail) return;
  for (const o of [up[0], up[3]]) bars(f, o); for (const o of [up[1], up[2]]) bars(f, o);
  kit.material = 'stone'; for (let u = -MID + 0.1; u < MID; u += 0.32) f.block(u, u + 0.15, 8.3, 8.45, 0, 0.12);
  // the flagpole, and the two iron lamps by the doors
  kit.material = 'timber'; kit.beam(f.at(-0.1, 4.7, 0.75), f.at(-1.1, 9.5, 1.9), 0.09, 0.09, v3(1, 0, 0), [true, true]);
  for (const s of [-1, 1]) { kit.material = 'iron'; kit.beam(f.at(s * 2.62, 2.45, 0), f.at(s * 2.62, 2.8, 0.9), 0.05, 0.05, v3(1, 0, 0), [true, true]); kit.material = 'glass'; kit.box(s * 2.62, OUT + 0.9, 2.6, 3.05, 0.13, 0.13); }
}

function wings(kit: MeshKit, ground: Ground, detail: Detail) {
  const half = (WING - MID) / 2, mx = (WING + MID) / 2, mz = DEEP / 2;
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? MID : -WING, x1 = s > 0 ? WING : -MID, foot = footOf(ground, [x0, DEEP, x1, 1]), f = facade(kit, s * mx, 0, 0, 1), g = facade(kit, s * WING, mz, s, 0), b = facade(kit, s * mx, DEEP, 0, -1);
    base(f, half, foot, [door(0)], [light(-2.65), light(2.65)], detail);
    base(g, -mz, foot, s < 0 ? [{ ...door(0), half: 0.6 }] : [], s < 0 ? [light(2.3)] : [light(-1.9), light(1.9)], detail, false);
    base(b, half, foot, [], detail === 2 ? [] : [light(s * 2)], detail, false);
    for (const [e, h] of [[f, half], [g, -mz], [b, half]] as const) parapet(e, h, STOREY, TERRACE, 0.45, detail);
    kit.material = 'paving'; flat(kit, [x0, DEEP, x1, 0], STOREY + 0.02);
    if (detail === 2) continue;
    if (s > 0) { kit.material = 'stone'; steps(f, 0, 1.05, 0, ground, detail, { landing: 0.35, run: 0.28, spread: false }); }
    else { rail(f, -0.8, 0.8, 0, 0.95, -0.05, 'iron', detail, false); kit.material = 'stone'; steps(g, 0, 0.8, 0, ground, detail, { landing: 0.4, run: 0.28, spread: false }); }
  }
}

/** The round of the hall, from east by the front to west; the back of the middle block cuts it off. */
const ROUND: Plan = Array.from({ length: 13 }, (_, k): [number, number] => { const a = k * Math.PI / 12; return [Math.cos(a) * R, Math.min(-6.95, HALL + Math.sin(a) * R)]; });

function hall(kit: MeshKit, ground: Ground, detail: Detail) {
  const foot = footOf(ground, [-R, STAGE, R, HALL + R]), line: Plan = [[R, STAGE], ...ROUND, [-R, STAGE]], step = detail === 2 ? 2 : 1;
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: [number, number] = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l], f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, n[0], n[1]);
    // behind the middle block nothing of it is to be seen but its top
    const hidden = i > 4 && i < 9, wide = l > 4, us = wide ? [-1.6, 1.6] : [0], rows: Hole[][] = hidden || detail === 2 ? [] : [us.map((u) => square(u, 1.1, 0.5, 2.8)), us.map((u) => hole(u, 1.15, 5.7, 7.95))];
    kit.material = 'white'; pierced(f, -l / 2, l / 2, hidden ? 4 : foot, EAVES - 0.1, rows, detail, { depth: 0.3, back: 'glass', reveal: 'stone' });
    if (!detail) for (const r of rows) for (const o of r) bars(f, o);
    if (detail < 2 && !hidden) { string(f, -l / 2, l / 2, 4.5, detail, { h: 0.16, d: 0.1, m: 'stone' }); string(f, -l / 2, l / 2, 8.2, detail, { h: 0.12, d: 0.08, m: 'stone' }); }
  }
  if (detail < 2) line.forEach(([x, z], i) => {
    if (i === 0 || i === line.length - 1 || (i > 5 && i < 9)) return;
    const a = (i - 1) * Math.PI / 12, f = facade(kit, x, z, Math.cos(a), Math.sin(a));
    kit.material = 'white'; f.block(-0.36, 0.36, foot, 8.75, -0.15, 0.4); kit.material = 'stone'; f.block(-0.43, 0.43, 8.75, 8.92, -0.15, 0.5); f.block(-0.4, 0.4, 8.92, EAVES, -0.15, 0.55);
  });
  kit.material = 'stone'; swept(kit, [...line], detail === 2 ? [[0, 9.1], [0.45, EAVES]] : [[0, 9.05], [0.14, 9.1], [0.18, 9.25], [0.42, 9.32], [0.45, EAVES]], false);
  // the roof: flat slopes of sheet up to the lantern, one to a side of it; behind it the ridge runs on to the stage
  const e = 0.62, low = (k: number) => { const a = k * Math.PI / 12; return v3(Math.cos(a) * (R + e), EAVES, Math.min(-6.95, HALL + Math.sin(a) * (R + e))); }, high = (k: number) => { const a = k * Math.PI / 12; return v3(Math.cos(a) * LAMP, TOP, HALL + Math.sin(a) * LAMP); };
  kit.material = 'lead';
  for (let k = 0; k < 12; k += step) { const m = (k + step / 2) * Math.PI / 12; kit.quad(low(k), low(k + step), high(k + step), high(k), v3(Math.cos(m) * 0.35, 1, Math.sin(m) * 0.35)); }
  for (const s of [-1, 1]) kit.quad(v3(s * (R + e), EAVES, HALL), v3(s * (R + e), EAVES, STAGE), v3(s * LAMP, TOP, STAGE), v3(s * LAMP, TOP, HALL), v3(s * 0.4, 1, 0));
  flat(kit, [-LAMP, STAGE, LAMP, HALL], TOP);
  // the cornice stands out from the cut-off side towards the middle block
  flat(kit, [-6.6, -6.95, 6.6, -6.5], EAVES);
  if (!detail) for (let k = 0; k <= 12; k += 2) kit.beam(low(k), high(k), 0.12, 0.1, UP);
  // the lantern, twelve sides of glass
  const N = 12, t = Math.PI / 12, c = (r: number, k: number, y: number) => { const a = t + k * 2 * t; return v3(Math.cos(a) * r, y, HALL + Math.sin(a) * r); };
  kit.material = 'white'; turned(kit, 0, HALL, [[LAMP, TOP - 0.7], [LAMP, TOP + 0.35]], N, t);
  kit.material = 'glass'; turned(kit, 0, HALL, [[LAMP - 0.06, TOP + 0.35], [LAMP - 0.06, 15.1]], N, t);
  kit.material = 'lead'; turned(kit, 0, HALL, detail === 2 ? [[LAMP, 15.1], [3.3, 15.2], [0, 16.8]] : [[LAMP, 15.1], [3.3, 15.12], [3.32, 15.26], [0.1, 16.75], [0.08, 17.2], [0, 17.25]], N, t);
  if (detail === 2) return;
  kit.material = 'white';
  for (let k = 0; k < N; k++) {
    kit.beam(c(LAMP, k, TOP + 0.3), c(LAMP, k, 15.12), 0.12, 0.12, v3(Math.cos(t + k * 2 * t), 0, Math.sin(t + k * 2 * t)));
    if (detail) continue;
    const a = c(LAMP - 0.03, k, 0), b = c(LAMP - 0.03, k + 1, 0), out = v3(a.x + b.x, 0, a.z + b.z - 2 * HALL), on = (q: number, y: number) => v3(a.x + (b.x - a.x) * q, y, a.z + (b.z - a.z) * q);
    for (const q of [1 / 3, 2 / 3]) kit.quad(on(q - 0.015, TOP + 0.35), on(q + 0.015, TOP + 0.35), on(q + 0.015, 15.1), on(q - 0.015, 15.1), out);
    kit.quad(on(0, 14.38), on(1, 14.38), on(1, 14.44), on(0, 14.44), out);
  }
}

/** The stage house, higher than the dome; the dressing rooms west of it. */
function behind(kit: MeshKit, ground: Ground, detail: Detail) {
  const foot = footOf(ground, [-SIDE, BACK, SIDE, STAGE]), long = STAGE - BACK, mz = (STAGE + BACK) / 2, vents = [-5, 0, 5].map((u) => square(u, 0.8, 10.6, 11.7));
  for (const s of [-1, 1]) { const g = facade(kit, s * SIDE, mz, s, 0); kit.material = 'white'; pierced(g, -long / 2, long / 2, foot, 14.2, detail === 2 ? [] : [vents], detail, { depth: 0.25, back: 'dark', reveal: 'stone' }); }
  const f = facade(kit, 0, STAGE, 0, 1), b = facade(kit, 0, BACK, 0, -1);
  kit.material = 'white'; f.panel(-SIDE, SIDE, EAVES - 1, 14.2, 0); b.panel(-SIDE, SIDE, foot, 14.2, 0);
  // the hall is wider than the stage: its back beside it, up to the slope of the roof
  for (const s of [-1, 1]) { const e = R + 0.62, y = EAVES + (TOP - EAVES) * (e - SIDE) / (e - LAMP); kit.quad(v3(s * SIDE, foot, STAGE), v3(s * R, foot, STAGE), v3(s * R, EAVES, STAGE), v3(s * SIDE, EAVES, STAGE), v3(0, 0, -1)); kit.tri(v3(s * SIDE, EAVES, STAGE), v3(s * e, EAVES, STAGE), v3(s * SIDE, y, STAGE), v3(0, 0, -1)); }
  tiled(kit, [-SIDE, BACK, SIDE, STAGE], 14.2, 18, 'z', detail, { over: 0.45 });
  const r = [WEST + 0.2, -35, -SIDE, -22.4] as const, low = footOf(ground, r), mx = (r[0] + r[2]) / 2, h = (r[2] - r[0]) / 2, free = (-R - r[0]) / 2, w = facade(kit, (r[0] - R) / 2, r[3], 0, 1);
  kit.material = 'white';
  pierced(w, -free, free, low, 7.4, detail === 2 ? [] : [0.6, 4.6].map((y, i) => [-3.6, -1.2, 1.2, 3.6].map((u) => square(u, i ? 0.8 : 1, y, y + (i ? 1.5 : 2)))), detail, { depth: 0.25, back: 'glass', reveal: 'stone' });
  facade(kit, r[0], (r[1] + r[3]) / 2, -1, 0).panel(-(r[3] - r[1]) / 2, (r[3] - r[1]) / 2, low, 7.4, 0); facade(kit, mx, r[1], 0, -1).panel(-h, h, low, 7.4, 0);
  tiled(kit, r, 7.4, 9.7, 'x', detail, { over: 0.35, ends: ['hip', 'open'] });
}

/** The yards at both sides: their walls, the gates on the avenue, the shed along the slanting wall. */
function yards(kit: MeshKit, ground: Ground, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), o = { high: 2.5, cope: 'stone' };
  walling(kit, [WEST, 0], [WEST, -22.4], 0.4, ground, 'limeGrey', detail, o); walling(kit, [east(0), 0], [east(-20), -20], 0.4, ground, 'limeGrey', detail, o);
  for (const [a, g0, g1, b] of [[WEST, -20.3, -18, -WING], [WING, 16.7, 19, east(0)]]) {
    for (const [p, q] of [[a, g0], [g1, b]]) if (q - p > 0.9) walling(kit, [p, -0.2], [q, -0.2], 0.4, ground, 'limeGrey', detail, { ...o, high: 1.1 });
    const y = ground((g0 + g1) / 2, 0);
    if (detail === 2) continue;
    for (const x of [g0, g1]) { kit.material = 'stone'; kit.box(x, -0.2, y - 1, y + 0.75, 0.46, 0.42); kit.box(x, -0.2, y + 0.75, y + 2.95, 0.32, 0.3); kit.box(x, -0.2, y + 2.95, y + 3.1, 0.44, 0.42); kit.box(x, -0.2, y + 3.1, y + 3.4, 0.34, 0.32); }
    rail(f, g0 + 0.32, g1 - 0.32, y + 0.05, 2.75, -0.2, 'iron', detail, false);
    if (!detail) { kit.material = 'iron'; f.panel(g0 + 0.32, g1 - 0.32, y + 0.05, y + 0.9, -0.19); }
    for (const [p, q] of [[a, g0 - 0.46], [g1 + 0.46, b]]) if (q - p > 0.9) rail(f, p, q, ground((p + q) / 2, 0) + 1.1, 1.7, -0.2, 'iron', detail, false);
  }
  const z0 = -22.8, z1 = -5.6, x = 19.8, foot = footOf(ground, [x, z0, east(z0), z1]), lo = ground(x, -14) + 2.5, hi = lo + 0.8, front = facade(kit, x, (z0 + z1) / 2, -1, 0), h = (z1 - z0) / 2;
  kit.material = 'white'; pierced(front, -h, h, foot, lo, detail === 2 ? [] : [[-5.6, 0, 5.6].map((u) => square(u, 1.2, lo - 2.4, lo - 0.4))], detail, { depth: 0.15, back: 'door', reveal: 'stone' });
  for (const [z, s] of [[z0, -1], [z1, 1]]) kit.quad(v3(x, foot, z), v3(east(z) - 0.2, foot, z), v3(east(z) - 0.2, hi, z), v3(x, lo, z), v3(0, 0, s));
  kit.quad(v3(east(z0) - 0.2, foot, z0), v3(east(z1) - 0.2, foot, z1), v3(east(z1) - 0.2, hi, z1), v3(east(z0) - 0.2, hi, z0), v3(1, 0, 0));
  kit.material = 'tile'; kit.quad(v3(x - 0.3, lo - 0.05, z0), v3(x - 0.3, lo - 0.05, z1), v3(east(z1), hi, z1), v3(east(z0), hi, z0), UP);
}

/** circusTheatre. size: the front with its two wings, the depth from it to the back of the stage, up to the parapet; `at` is the middle of the wings' front, on the line of the avenue. */
const circusTheatre: Builder = (kit, _, ground, detail, year) => { middle(kit, ground, detail); if (year >= 1937) canopy(kit, ground, detail); wings(kit, ground, detail); hall(kit, ground, detail); behind(kit, ground, detail); yards(kit, ground, detail); };

export const AVENIDA_KINDS: Record<string, Builder> = { circusTheatre };
