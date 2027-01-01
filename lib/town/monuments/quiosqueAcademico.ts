import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, Monument, P } from '../city.ts';
import { facade, v3, type Facade, type MeshKit } from './modernParts.ts';

// The newspaper kiosk by the gatehouse at the head of the Escadas Monumentais (Quiosque Académico). Two photographs of the 1940s show it in dark boards with a
// fretted crest (salatinas, and the thesis of Murta, 2014, PDF 147), one of 2024 and the street views of 2015 and 2026 in black and white, shut, with a lean-to.
// Its size comes from the three cameras worked out together; what is a guess and why: sites/coimbra-timeline/dossiers/year-1960/kiosk.md. No papers, names or signs.

type V = ReturnType<typeof v3>;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** Half its front, its depth, the sill, the wall's top, the ridge, half the ridge, m. The front is at z = 0, the body behind it. */
const H = 1.435, D = 1.4, SILL = 0.83, TOP = 1.98, RIDGE = 2.86, HALF = 0.66, MID = -D / 2;
/** How far the eaves come out: little in the 1940s, more since the sheets were renewed. */
const over = (old: boolean) => old ? 0.08 : 0.2;
/** The posts between the three bays and at the corners; the head of the openings. */
const POST = 0.46, CORNER = H - 0.16, HEAD = 1.76;
/** The gable over the middle bay: the triangle within its boards is one and the same in all the photographs (half its foot, its height); the boards about it were
 * a narrow dark moulding and are broad and white today, up into the crest. */
const FIELD = 0.45, PEAK = 0.75, board = (old: boolean) => old ? 0.045 : 0.1;
/** The step of the corrugated sheet and how deep its waves are. */
const WAVE = 0.1, DEEP = 0.014;

const both = (kit: MeshKit, a: V, b: V, c: V, d: V, out: V) => { kit.quad(a, b, c, d, out); kit.quad(a, b, c, d, out.clone().negate()); };
/** A face drawn from its corners, its front where `out` looks. */
const sunk = (f: Facade, u: number, y: number, r: number, d: number, n: number) => { for (let i = 0; i < n; i++) { const p = (k: number) => f.at(u + r * Math.cos(k / n * 2 * Math.PI), y + r * Math.sin(k / n * 2 * Math.PI), d); f.kit.tri(f.at(u, y, d), p(i), p(i + 1), f.out); } };

/** One slope of corrugated sheet: along its eaves from -e to e, up to a ridge of half `top`, `run` in and `rise` up. */
function slope(f: Facade, e: number, top: number, run: number, rise: number, y: number, detail: Detail) {
  const { kit, at, out } = f, l = Math.hypot(run, rise), n = out.clone().multiplyScalar(rise / l).add(v3(0, run / l, 0)), high = (s: number) => Math.abs(s) <= top ? 1 : (e - Math.abs(s)) / (e - top), p = (s: number, t: number, w = 0) => at(s, y + rise * t, -run * t).add(n.clone().multiplyScalar(w));
  if (detail) { if (top) kit.quad(p(-e, 0), p(e, 0), p(top, 1), p(-top, 1), n); else kit.tri(p(-e, 0), p(e, 0), p(0, 1), n); return; }
  const m = Math.round(e / WAVE) * 2, step = e / m * 2;
  for (let i = 0; i < m; i++) { const a = -e + i * step, b = a + step, [wa, wb] = i % 2 ? [DEEP, 0] : [0, DEEP]; kit.quad(p(a, 0, wa), p(b, 0, wb), p(b, high(b), wb), p(a, high(a), wa), n.clone().add(at(1, 0, 0).sub(at(0, 0, 0)).multiplyScalar((wa - wb) / step))); }
}
/** A fretted strip standing on a line from a to b: a low band with cut diamonds on it; `up` says where they point, `out` where its face looks. */
function fret(kit: MeshKit, a: V, b: V, up: V, out: V, n: number, band: number, tooth: number) {
  const go = b.clone().sub(a), p = (t: number, h: number) => a.clone().add(go.clone().multiplyScalar(t)).add(up.clone().multiplyScalar(h));
  both(kit, p(0, 0), p(1, 0), p(1, band), p(0, band), out);
  for (let i = 0; i < n; i++) { const c = (i + 0.5) / n, w = 0.4 / n; both(kit, p(c - w * 0.45, band), p(c + w * 0.45, band), p(c + w, band + tooth * 0.5), p(c - w, band + tooth * 0.5), out); both(kit, p(c - w, band + tooth * 0.5), p(c + w, band + tooth * 0.5), p(c + w * 0.08, band + tooth), p(c - w * 0.08, band + tooth), out); }
}
const spike = (kit: MeshKit, x: number, z: number, y: number, h: number) => turned(kit, x, z, [[0.022, y], [0.014, y + h - 0.07], [0.034, y + h - 0.045], [0.034, y + h - 0.02], [0, y + h]], 5);

/** The roof with the gable over the middle bay: four slopes of sheet, lead on the hips, the crest along the ridge. */
function roof(kit: MeshKit, old: boolean, detail: Detail) {
  const e = H + over(old), run = D / 2 + over(old), FACE = over(old) + 0.06, rise = RIDGE - TOP, sheet = old ? 'lead' : 'sheetTar', trim = 'ironWhite';
  const sides = [facade(kit, 0, MID + run, 0, 1), facade(kit, e, MID, 1, 0), facade(kit, 0, MID - run, 0, -1), facade(kit, -e, MID, -1, 0)];
  kit.material = sheet;
  sides.forEach((f, i) => i % 2 ? slope(f, run, 0, e - HALF, rise, TOP, detail) : slope(f, e, HALF, run, rise, TOP, detail));
  const p = (x: number, z: number, y = TOP) => v3(x, y, z);
  kit.quad(p(-e, MID + run), p(e, MID + run), p(e, MID - run), p(-e, MID - run), DOWN);
  const g = facade(kit, 0, FACE, 0, 1), half = Math.atan2(FIELD, PEAK), inner = FIELD, peak = TOP + PEAK, GABLE = FIELD + board(old) / Math.cos(half), APEX = peak + board(old) / Math.sin(half);
  // its own little roof runs back to the ridge
  for (const s of [-1, 1]) kit.tri(p(s * GABLE, FACE), p(0, FACE, APEX), p(0, MID, RIDGE), v3(s * (APEX - TOP), GABLE, 0));
  if (detail === 2) { kit.material = trim; kit.tri(g.at(-GABLE, TOP, 0), g.at(GABLE, TOP, 0), g.at(0, APEX, 0), g.out); return; }
  kit.material = old ? 'shutter' : 'timberWorn'; kit.tri(g.at(-inner, TOP, -0.03), g.at(inner, TOP, -0.03), g.at(0, peak, -0.03), g.out);
  kit.material = old ? 'shutter' : trim;
  for (const s of [-1, 1]) kit.quad(g.at(s * inner, TOP, 0), g.at(s * GABLE, TOP, 0), g.at(0, APEX, 0), g.at(0, peak, 0), g.out);
  kit.material = trim; fret(kit, p(-HALF, MID, RIDGE - 0.01), p(HALF, MID, RIDGE - 0.01), UP, v3(0, 0, 1), detail ? 5 : 11, 0.07, 0.11);
  if (detail) return;
  // a strip of lead on each hip and along the ridge
  kit.material = sheet;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) for (const k of [-1, 1]) {
    const a = p(sx * e, MID + sz * run, TOP + 0.045), b = p(sx * HALF, MID, RIDGE + 0.045), w = k < 0 ? v3(-sx * 0.09, -0.035, 0) : v3(0, -0.035, -sz * 0.09), out = k < 0 ? v3(0, run, sz * rise) : v3(sx * rise, e - HALF, 0);
    kit.quad(a, b, b.clone().add(w), a.clone().add(w), out);
  }
  // the boards of the gable: a dark bead within, the fretted edge without, over the sheet
  kit.material = old ? 'doorGreen' : 'dark';
  const k = 0.026 / Math.cos(half), q = 0.026 / Math.sin(half);
  for (const s of [-1, 1]) kit.quad(g.at(s * (inner - k), TOP, 0.012), g.at(s * inner, TOP, 0.012), g.at(0, peak, 0.012), g.at(0, peak - q, 0.012), g.out);
  kit.material = trim;
  for (const s of [-1, 1]) fret(kit, g.at(s * (GABLE - 0.012), TOP, 0.005), g.at(0, APEX - 0.018, 0.005), v3(s * Math.cos(half), Math.sin(half), 0), v3(0, 0, 1), 9, 0.036, 0.075);
  for (const s of [-1, 1]) spike(kit, s * (HALF - 0.01), MID, RIDGE, old ? 0.42 : 0.31);
  if (old) {
    spike(kit, 0, FACE - 0.02, APEX - 0.02, 0.6);
    // the crest over the eaves, before the gable and round the sides, on a pale drip board
    for (const [i, f] of sides.entries()) { const l = i % 2 ? run : e; kit.material = trim; f.block(-l, l, TOP - 0.055, TOP + 0.015, -0.03, 0.02); for (const [a, b] of i ? [[-l, l]] : [[-l, -GABLE - 0.06], [GABLE + 0.06, l]]) fret(kit, f.at(a, TOP, 0.012), f.at(b, TOP, 0.012), UP, f.out, Math.round((b - a) / 0.115), 0.035, 0.085); }
    // a boss of rings in the gable, a small one under it and a bent bar
    const y = TOP + 0.35;
    for (const [r, d, m] of [[0.105, 0, trim], [0.083, 0.008, 'shutter'], [0.036, 0.016, trim]] as const) { kit.material = m; sunk(g, 0, y, r, d - 0.02, 14); }
    kit.material = 'dark'; sunk(g, 0, y - 0.17, 0.058, -0.02, 10);
    kit.material = trim; for (let i = 0; i < 6; i++) { const arc = (j: number): [number, number] => [-0.222 + j * 0.074, TOP + 0.02 + 0.03 * Math.sin(j / 6 * Math.PI)], [u0, y0] = arc(i), [u1, y1] = arc(i + 1); kit.quad(g.at(u0, y0, -0.02), g.at(u1, y1, -0.02), g.at(u1, y1 + 0.018, -0.02), g.at(u0, y0 + 0.018, -0.02), g.out); }
  } else {
    // (the students' badge: only its white lozenge, without the letters)
    // (the field behind it is white above and bare wood below, a tarred board runs along the eaves)
    const y = TOP + 0.33, r = 0.19, w = FIELD * (1 - 0.33 / PEAK); kit.tri(g.at(-w, y, -0.026), g.at(w, y, -0.026), g.at(0, peak, -0.026), g.out);
    kit.material = sheet; for (const [i, f] of sides.entries()) { const l = i % 2 ? run : e; f.block(-l, l, TOP - 0.045, TOP + 0.016, -0.03, 0.015); }
    kit.material = trim; const loz = (s: number, d: number) => kit.quad(g.at(-s, y, d), g.at(0, y - s, d), g.at(s, y, d), g.at(0, y + s, d), g.out);
    loz(r, -0.02); kit.material = 'dark'; loz(r - 0.035, -0.012); kit.material = trim; loz(r - 0.06, -0.004); kit.material = 'dark'; kit.tri(g.at(-r + 0.05, y, 0.004), g.at(0, y - r + 0.05, 0.004), g.at(r - 0.05, y, 0.004), g.out);
  }
}

/** Upright boards over a stretch of wall, a finger's gap between them. */
function boards(f: Facade, u0: number, u1: number, y0: number, y1: number, n: number, d = 0.014) { const w = (u1 - u0) / n; for (let i = 0; i < n; i++) f.block(u0 + i * w + 0.006, u0 + (i + 1) * w - 0.006, y0, y1, 0, d, true, false); }

/** The body: a front of three bays over a counter, the ends and the back of boards. */
function body(kit: MeshKit, old: boolean, low: number, detail: Detail) {
  const wood = old ? 'shutter' : 'dark', pale = old ? 'shutter' : 'limeOld', f = facade(kit, 0, 0, 0, 1), ends = [facade(kit, H, MID, 1, 0), facade(kit, 0, -D, 0, -1), facade(kit, -H, MID, -1, 0)];
  kit.material = pale; f.panel(-H, H, low, TOP, 0);
  kit.material = wood; ends.forEach((g, i) => g.panel(i === 1 ? -H : MID, i === 1 ? H : -MID, low, TOP, 0));
  if (detail === 2) return;
  const bays = [[-CORNER, -POST - 0.06], [-POST + 0.06, POST - 0.06], [POST + 0.06, CORNER]] as const;
  kit.material = 'dark'; for (const [a, b] of bays) f.panel(a, b, SILL + 0.03, HEAD, detail ? 0.012 : 0.004);
  if (detail) return;
  if (old) {
    kit.material = wood;
    for (const u of [-H + 0.08, -POST, POST, H - 0.08]) f.block(u - (Math.abs(u) > 1 ? 0.08 : 0.06), u + (Math.abs(u) > 1 ? 0.08 : 0.06), low, TOP - 0.05, 0, 0.045, true, false);
    for (const [a, b] of bays) boards(f, a, b, 0.1, SILL - 0.05, 4);
    f.block(-H - 0.02, H + 0.02, SILL - 0.05, SILL + 0.03, 0, 0.075); f.block(-H, H, 0, 0.1, 0, 0.035); f.block(-H, H, HEAD, HEAD + 0.05, 0, 0.055);
    // the counter of the middle bay; empty shelves to the left, a casement of four panes to the right
    f.block(-POST + 0.06, POST - 0.06, SILL + 0.03, SILL + 0.06, 0, 0.17);
    kit.material = 'timber'; for (const y of [1.12, 1.4]) f.block(bays[0][0], bays[0][1], y, y + 0.025, 0, 0.035);
    const [a, b] = bays[2], m = (a + b) / 2; kit.material = 'glass'; f.panel(a, b, SILL + 0.03, HEAD, 0.012); kit.material = wood;
    for (const u of [a + 0.025, m, b - 0.025]) f.block(u - 0.025, u + 0.025, SILL + 0.03, HEAD, 0, 0.04); for (const y of [SILL + 0.055, 1.31, HEAD - 0.025]) f.block(a, b, y - 0.02, y + 0.02, 0, 0.034);
    // two low arched lights over the middle bay, brackets in the upper corners of the others
    kit.material = 'glass'; for (const u of [-0.2, 0.2]) { const r = 0.155, y = HEAD + 0.07; for (let i = 0; i < 6; i++) { const q = (k: number) => f.at(u - r * Math.cos(k / 6 * Math.PI), y + 0.085 * Math.sin(k / 6 * Math.PI), 0.01); kit.tri(f.at(u, y, 0.01), q(i + 1), q(i), f.out); } }
    kit.material = wood; for (const [l, r] of [bays[0], bays[2]]) for (const [u, s] of [[l, 1], [r, -1]]) kit.tri(f.at(u, HEAD, 0.05), f.at(u + s * 0.17, HEAD, 0.05), f.at(u, HEAD - 0.17, 0.05), f.out);
  } else {
    // whitewashed below, shut with black boards between white posts
    kit.material = pale; for (const u of [-H + 0.08, -POST, POST, H - 0.08]) f.block(u - (Math.abs(u) > 1 ? 0.08 : 0.06), u + (Math.abs(u) > 1 ? 0.08 : 0.06), SILL, TOP, 0, 0.03, true, false);
    f.block(-H, H, SILL - 0.02, SILL + 0.03, 0, 0.05); f.block(-H, H, HEAD, TOP, 0, 0.026);
  }
  kit.material = wood;
  ends.forEach((g, i) => {
    const w = i === 1 ? H : -MID, n = i === 1 ? 12 : 5, door = i === 0 && !old;
    if (!door) boards(g, -w + 0.08, w - 0.08, 0.1, SILL - 0.05, n);
    if (i) boards(g, -w + 0.08, w - 0.08, SILL + 0.03, HEAD, n);
    // the right end, seen aslant: a bay like those of the front, closed with a plain board, brackets in its corners; today a narrow pale door in black jambs
    else if (old) { for (const [a, b] of [[-w + 0.08, -w + 0.2], [w - 0.2, w - 0.08]]) g.block(a, b, SILL + 0.03, HEAD, 0, 0.03, true, false); g.block(-w + 0.08, w - 0.08, HEAD, HEAD + 0.05, 0, 0.035); for (const s of [-1, 1]) kit.tri(g.at(s * (w - 0.2), HEAD, 0.028), g.at(s * (w - 0.37), HEAD, 0.028), g.at(s * (w - 0.2), HEAD - 0.17, 0.028), g.out); }
    else { kit.material = pale; g.panel(-0.34, 0.1, 0.07, 1.6, 0.006); kit.material = wood; for (const [a, b] of [[-0.43, -0.34], [0.1, 0.19]]) g.block(a, b, 0.07, 1.68, 0, 0.05); g.block(-0.34, 0.1, 1.6, 1.68, 0, 0.05); }
    for (const s of [-1, 1]) g.block(s < 0 ? -w : w - 0.08, s < 0 ? -w + 0.08 : w, low, TOP - 0.03, 0, 0.035, true, false); for (const [a, b] of door ? [[-w, -0.43], [0.19, w]] : [[-w, w]]) g.block(a, b, SILL - 0.05, SILL + 0.03, 0, 0.045);
  });
}

/** What came to it later: a canopy of grey sheet over the front, the lean-to of black boards between it and the gatehouse. */
function later(kit: MeshKit, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), c0 = -H - 0.16, c1 = H + 0.2, n = detail ? 1 : 30, w = (c1 - c0) / n;
  kit.material = 'lead';
  for (let i = 0; i < n; i++) { const a = c0 + i * w, b = a + w, [p, q] = detail ? [0, 0] : i % 2 ? [0.024, 0] : [0, 0.024]; both(kit, f.at(a, 1.77 + p, 0.47), f.at(b, 1.77 + q, 0.47), f.at(b, TOP - 0.04 + q, 0), f.at(a, TOP - 0.04 + p, 0), v3((p - q) / w, 0.9, 0.35)); }
  // the lean-to: from the kiosk's corner to the corner of the gatehouse
  const plan: [number, number][] = [[-H + 0.14, 0.06], [-3.06, 0.5], [-2.55, -0.72], [-H + 0.02, -1.1]], low = -0.3, tops = [1.87, 1.82, 1.87, 1.9];
  kit.material = 'timberDark';
  plan.forEach(([x, z], i) => { const j = (i + 1) % 4, [u, v] = plan[j]; if (i === 3) return; kit.quad(v3(x, low, z), v3(u, low, v), v3(u, tops[j], v), v3(x, tops[i], z), v3(z - v, 0, u - x).multiplyScalar((z - v) * (x + 2.2) + (u - x) * (z + 0.3) > 0 ? 1 : -1)); });
  kit.material = 'cobalt'; const lid = ([[-H - 0.13, 0.27], [-3.1, 0.64], [-2.55, -0.76], [-H - 0.02, -1.14]] as const).map(([x, z], i) => v3(x, tops[i] + 0.02, z)); kit.quad(lid[0], lid[1], lid[2], lid[3], UP); kit.quad(lid[0], lid[1], lid[2], lid[3], DOWN);
  if (detail === 2) return;
  const ends = facade(kit, (plan[0][0] + plan[1][0]) / 2, (plan[0][1] + plan[1][1]) / 2, 0.262, 0.965), half = Math.hypot(plan[0][0] - plan[1][0], plan[0][1] - plan[1][1]) / 2;
  if (!detail) { kit.material = 'dark'; for (const u of [-half + 0.03, -0.25, 0.42, half - 0.03]) ends.block(u - 0.022, u + 0.022, low, 1.76, 0, 0.022, true, false); kit.material = 'cobalt'; ends.block(-half, half, 1.73, 1.82, 0.02, 0.05); }
}

/**
 * The level ground it stands on, between the gatehouse, the stairs and the garden, in the town's metres with the height over the kiosk's foot. The laser survey has
 * it flat at 97.3 as far as the garden; the map's coarse land falls away there by two metres, so it is built: flat round the kiosk, then down to the head of the stairs.
 */
const FLAT: P3[] = [[277.3, 96.9, 0], [278.2, 95.2, 0], [284.3, 95.2, 0], [284.5, 100.3, 0], [283.1, 100.3, 0], [276.3, 98.9, 0]];
const FALL: P3[] = [[276.3, 98.9, 0], [283.1, 100.3, 0], [283.1, 103.3, -0.42], [280.7, 101.95, -0.42], [274.55, 102.6, -0.26]];
/** The low stone bench along the garden, off the photographs of 2024 and 2026 and the orthophotograph. */
const BENCH: P3[] = [[283.8, 95.2, 0.5], [284.3, 95.2, 0.5], [284.5, 100.3, 0.5], [283.1, 100.3, 0.5]];
type P3 = readonly [number, number, number];
export const TERRACE: P[] = [...FLAT.slice(0, 5), FALL[2], FALL[3], FALL[4], FLAT[5]].map(([x, z]) => [x, z]);

function terrace(kit: MeshKit, it: Monument, ground: Ground, detail: Detail) {
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), own = ([x, z, y]: P3) => { const u = x - it.at[0], w = z - it.at[1]; return v3(oz * u - ox * w, y, ox * u + oz * w); };
  const skirt = (ring: readonly P3[], i: number, foot?: number) => { const p = own(ring[i]), q = own(ring[(i + 1) % ring.length]), down = (v: V) => v3(v.x, foot ?? Math.min(ground(v.x, v.z), v.y) - 0.4, v.z); kit.quad(down(p), down(q), q, p, v3(q.z - p.z, 0, p.x - q.x)); };
  const top = (ring: readonly P3[], ...tris: number[][]) => { const p = ring.map(own); for (const [i, j, k] of tris) kit.tri(p[i], p[j], p[k], UP); };
  kit.material = 'slabPale'; top(FLAT, [0, 1, 5], [1, 4, 5], [1, 2, 4], [2, 3, 4]); top(FALL, [0, 1, 3], [1, 2, 3], [0, 3, 4]);
  kit.material = 'stone'; for (const i of [0, 1, 2, 3, 5]) skirt(FLAT, i); for (const i of [1, 2, 3, 4]) skirt(FALL, i);
  if (detail === 2) return;
  top(BENCH, [0, 1, 2], [0, 2, 3]); for (let i = 0; i < 4; i++) skirt(BENCH, i, -0.05);
}

const academicKiosk: Builder = (kit, it, ground, detail) => {
  const old = it.look?.state !== 'shut', low = -0.3;
  terrace(kit, it, ground, detail);
  if (detail < 2) { kit.material = old ? 'stone' : 'concrete'; const s = old ? 0.16 : 0.3; kit.box(0, (s - D - 0.06) / 2, low, 0.07, H + 0.07, (s + D + 0.06) / 2); }
  body(kit, old, low, detail); roof(kit, old, detail); if (!old) later(kit, detail);
};
export const ACADEMIC_KIOSK_KINDS: Record<string, Builder> = { academicKiosk };
