import { ringJets } from '../flow.ts';
import { surveyedGrade } from '../streetGrade.ts';
import { eased } from '../paving.ts';
import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { cornice, domeProfile, facade, ngon, rect, swept, turned, type Facade, type Opening, type Plan } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { Monument, Gate, P } from '../city.ts';
import { dressedGate, dressedWall, GREAT, type Dressed } from '../wallDress.ts';
import { chance, clamp, mix, pathOf } from '../walls.ts';

// The house of the surgeon Bissaya Barreto beside the arch of honour, its garden and its wall, and the prison's wall across the street.
// The outlines are OpenStreetMap's; the look is off photographs on Wikimedia Commons (2014-2025), the heights by the men, doors and cars on them.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), TAU = Math.PI * 2;
const WHITE = 'white', FRAME = 'limeCream', BASE = 'base', FOOT = 'limeDark';

/** Points of an entry's outline in the frame of its drawing. */
const local = (m: { at: P; turn: number }, line: readonly P[]): P[] => { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return line.map(([x, z]) => [(x - m.at[0]) * oz - (z - m.at[1]) * ox, (x - m.at[0]) * ox + (z - m.at[1]) * oz]); };
const poly = (f: Facade, pts: Plan, d: number, way = f.out) => { const l = pts.map(([u, y]) => f.at(u, y, d)); for (let i = 1; i + 1 < l.length; i++) f.kit.tri(l[0], l[i], l[i + 1], way); };

// ── the house ──────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** the main floor and the eaves over the garden, m */
const MAIN = 3.05, EAVES = 7.35;

/** A hipped roof over a box, its eaves `y`, its ridge along the longer side. */
function hip(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, y: number, pitch: number) {
  const w = x1 - x0, d = z1 - z0, h = Math.min(w, d) / 2, top = y + h * pitch, long = w >= d, [a, b] = long ? [v3(x0 + h, top, (z0 + z1) / 2), v3(x1 - h, top, (z0 + z1) / 2)] : [v3((x0 + x1) / 2, top, z0 + h), v3((x0 + x1) / 2, top, z1 - h)], c = [v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1)];
  kit.material = 'tile';
  if (long) { kit.quad(c[0], c[1], b, a, v3(0, 1, -1)); kit.quad(c[3], c[2], b, a, v3(0, 1, 1)); kit.tri(c[0], c[3], a, v3(-1, 1, 0)); kit.tri(c[1], c[2], b, v3(1, 1, 0)); }
  else { kit.quad(c[0], c[3], b, a, v3(-1, 1, 0)); kit.quad(c[1], c[2], b, a, v3(1, 1, 0)); kit.tri(c[0], c[1], a, v3(0, 1, -1)); kit.tri(c[3], c[2], b, v3(0, 1, 1)); }
}
const house: Builder = (kit, _m, land, detail) => {
  const W = 15.55, A = -7.65, U = 1.75, V = -4.2, N = -19.6, low = Math.min(...[[-W, N], [W, N], [W, 0], [U, 0], [-W, A], [0, 0]].map(([x, z]) => land(x, z))) - 1.2;
  const near = detail === 0;
  type Win = { u: number; w?: number; loggia?: number };
  /** One wall: rusticated base, white upper floor, windows in stone frames with their iron grilles. */
  const side = (x0: number, z0: number, x1: number, z1: number, wins: Win[], cellar: number[] = [], arch?: number) => {
    const l = Math.hypot(x1 - x0, z1 - z0), f = facade(kit, (x0 + x1) / 2, (z0 + z1) / 2, -(z1 - z0) / l, (x1 - x0) / l), h = l / 2, y0 = MAIN + 0.95, y1 = MAIN + 3.05;
    const up: Opening[] = wins.map((w) => w.loggia ? { u: w.u, half: w.loggia, y0: MAIN + 0.1, spring: MAIN + (w.loggia > 1.3 ? 3.3 : 2.4), rise: w.loggia > 1.3 ? 0 : w.loggia } : { u: w.u, half: (w.w ?? 1.15) / 2, y0, spring: y1, rise: 0 });
    // the base, a little stouter
    const g = near ? cellar.map((u): Opening => ({ u, half: 0.55, y0: 1.1, spring: 2.2, rise: 0 })) : [];
    if (arch !== undefined && detail < 2) g.push({ u: arch, half: 1.25, y0: low, spring: 1.1, rise: 1.25 });
    g.sort((a, b) => a.u - b.u);
    const b = facade(kit, (x0 + x1) / 2 + f.out.x * 0.18, (z0 + z1) / 2 + f.out.z * 0.18, f.out.x, f.out.z);
    kit.material = BASE; b.wall(-h - 0.18, h + 0.18, low, MAIN - 0.2, g, 8, { depth: 0.4, reveal: BASE, back: 'dark' });
    kit.material = FRAME; f.block(-h - 0.25, h + 0.25, MAIN - 0.2, MAIN, 0, 0.27);
    if (near) for (const o of g) if (o.half < 1) { kit.material = 'glass'; b.panel(o.u - 0.5, o.u + 0.5, o.y0, o.spring, -0.3); kit.material = 'iron'; for (let k = -3; k <= 3; k++) b.block(o.u + k * 0.17 - 0.012, o.u + k * 0.17 + 0.012, o.y0 - 0.1, o.spring + 0.2, 0.05, 0.08); b.block(o.u - 0.62, o.u + 0.62, o.y0, o.y0 + 0.03, 0.04, 0.08); b.block(o.u - 0.62, o.u + 0.62, o.spring, o.spring + 0.03, 0.04, 0.08); }
    kit.material = WHITE;
    if (detail === 2) { f.panel(-h, h, MAIN, EAVES, 0); kit.material = 'glass'; for (const o of up) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.04); return f; }
    f.wall(-h, h, MAIN, EAVES, up, 8, { depth: 0.18, reveal: FRAME, back: 'glass' });
    wins.forEach((w, i) => {
      const o = up[i];
      kit.material = FRAME;
      if (w.loggia) { // an open porch in the wall: its back wall white, balusters before it, two columns
        kit.material = 'limeSand'; f.fill(o, -0.1, 8); kit.material = 'timberDark'; f.panel(o.u - 0.5, o.u + 0.5, o.y0, o.y0 + 2.1, -0.06);
        kit.material = FRAME; for (const s of [-1, 1]) { const p = f.at(o.u + s * (o.half + 0.08), 0, 0.06); turned(kit, p.x, p.z, [[0.2, o.y0], [0.2, o.y0 + 0.9], [0.15, o.y0 + 0.95], [0.13, o.spring - 0.2], [0.2, o.spring - 0.1], [0.2, o.spring]], near ? 8 : 5); }
        if (o.rise) f.surround(o, 0.16, 0.08, 8, false);
        balusters(kit, f.at(o.u - o.half, o.y0, 0.1), f.at(o.u + o.half, o.y0, 0.1), near);
        return;
      }
      f.surround(o, 0.17, 0.07, 2); f.block(o.u - o.half - 0.24, o.u + o.half + 0.24, o.spring + 0.17, o.spring + 0.3, 0, 0.16); f.block(o.u - o.half - 0.22, o.u + o.half + 0.22, o.y0 - 0.14, o.y0, 0, 0.13);
      if (!near) return;
      kit.material = 'white'; f.block(o.u - 0.035, o.u + 0.035, o.y0, o.spring, -0.18, -0.12); for (const t of [0.33, 0.66]) f.block(o.u - o.half, o.u + o.half, mix(o.y0, o.spring, t) - 0.02, mix(o.y0, o.spring, t) + 0.02, -0.18, -0.13);
      kit.material = 'iron'; const n = Math.round(o.half * 2 / 0.16); for (let k = 0; k <= n; k++) f.block(o.u - o.half + o.half * 2 * k / n - 0.01, o.u - o.half + o.half * 2 * k / n + 0.01, o.y0 + 0.03, o.spring - 0.03, 0.01, 0.03); for (const y of [0.12, 1, 1.96]) f.block(o.u - o.half, o.u + o.half, o.y0 + y, o.y0 + y + 0.022, 0.005, 0.035);
    });
    return f;
  };
  // round the house, seen from outside from left to right
  const wing = side(-W, A, -1.83, A, [{ u: -5.35, loggia: 1.42 }, { u: 4.4 }], [-0.8], -5.3);
  const nook = side(-1.83, -7.64, U, V, [{ u: -1.65, w: 0.8 }, { u: 1.65, w: 0.8 }]);
  side(U, V, U, 0, [{ u: 0 }]); side(U, 0, W, 0, [{ u: -4.4 }, { u: 0.4, loggia: 1.1 }, { u: 4.6 }], [-3.4, 3.4]);
  side(W, 0, W, N, [{ u: -7 }, { u: -2.4 }, { u: 2.4 }, { u: 7 }], [-4.6, 4.6]); side(W, N, -W, N, [-12, -7.4, -2.6, 2.6, 7.4, 12].map((u) => ({ u })), [-5, 5]); side(-W, N, -W, A, [{ u: -3 }, { u: 2 }], [0]);
  // the cornice, the roofs
  for (const [x0, z0, x1, z1] of [[-W, N, U + 1, A], [U, N, W, 0]]) {
    kit.material = FRAME; swept(kit, rect(x0, z0, x1, z1), cornice(0.42, EAVES - 0.35, EAVES, detail), false);
    const e = 0.62; kit.material = 'tile'; if (detail < 2) swept(kit, rect(x0 - e, z0 - e, x1 + e, z1 + e), [[-0.25, EAVES - 0.02], [0, EAVES - 0.02], [0, EAVES + 0.1]], false);
    hip(kit, x0 - e, z0 - e, x1 + e, z1 + e, EAVES + 0.1, 0.42);
  }
  // the bay window on its brackets, with the eaves waving over it
  if (detail < 2) {
    const u = 0, y0 = MAIN - 0.05, pts: Plan = [[u - 2.05, 0], [u - 1.5, 0.75], [u - 0.6, 1.05], [u + 0.6, 1.05], [u + 1.5, 0.75], [u + 2.05, 0]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]], q = (p: readonly number[], y: number, e = 0) => wing.at(p[0] + e * Math.sign(p[0]) * 0.6, y, p[1] + e), out = wing.at(b[1] - a[1] === 0 ? 0 : -(b[1] - a[1]), 0, b[0] - a[0]).sub(wing.at(0, 0, 0)), glazed = i > 0 && i < 4;
      kit.material = FRAME; kit.quad(q(a, y0), q(b, y0), q(b, y0 + 0.95), q(a, y0 + 0.95), out); kit.quad(q(a, y0 + 2.85), q(b, y0 + 2.85), q(b, y0 + 3.3), q(a, y0 + 3.3), out);
      kit.material = glazed ? 'glass' : FRAME; kit.quad(q(a, y0 + 0.95), q(b, y0 + 0.95), q(b, y0 + 2.85), q(a, y0 + 2.85), out);
      if (glazed) { kit.material = FRAME; for (const p of [a, b]) kit.beam(q(p, y0 + 0.9, 0.03), q(p, y0 + 2.9, 0.03), 0.17, 0.12, out); if (near) { kit.material = 'iron'; for (let k = 1; k < 7; k++) { const p = [mix(a[0], b[0], k / 7), mix(a[1], b[1], k / 7)]; kit.beam(q(p, y0 + 0.95, 0.04), q(p, y0 + 2.85, 0.04), 0.022, 0.022, out); } } }
      kit.material = 'stoneOld'; kit.quad(q(a, y0 + 3.3), q(b, y0 + 3.3), q(b, y0 + 3.4, 0.18), q(a, y0 + 3.4, 0.18), out); kit.tri(q(a, y0 + 3.4, 0.18), q(b, y0 + 3.4, 0.18), wing.at(u, y0 + 3.65, 0), UP);
      kit.material = 'stoneOld'; kit.quad(q(a, y0 - 0.2, 0.1), q(b, y0 - 0.2, 0.1), q(b, y0, 0.1), q(a, y0, 0.1), out); kit.tri(q(a, y0 - 0.2, 0.1), q(b, y0 - 0.2, 0.1), wing.at(u, y0 - 0.2, 0), DOWN); kit.tri(q(a, y0, 0.1), q(b, y0, 0.1), wing.at(u, y0, 0), UP);
    }
    kit.material = FRAME; for (const k of [-1.2, 0, 1.2]) wing.block(u + k - 0.14, u + k + 0.14, y0 - 0.65, y0 - 0.2, 0.15, k ? 0.65 : 0.95);
    // the wave of the eaves: a gable with a round back before the roof
    const wave = Array.from({ length: 13 }, (_, i): [number, number] => { const x = i / 6 - 1; return [u + x * 3.3, EAVES - 0.2 + 1.15 * (0.5 + 0.5 * Math.cos(x * Math.PI))]; });
    for (let i = 0; i + 1 < wave.length; i++) {
      const [a, b] = [wave[i], wave[i + 1]], deep = (y: number) => -(y - EAVES + 0.3) / 0.42 - 0.6;
      kit.material = WHITE; wing.kit.quad(wing.at(a[0], EAVES - 0.4, 0.1), wing.at(b[0], EAVES - 0.4, 0.1), wing.at(b[0], b[1], 0.1), wing.at(a[0], a[1], 0.1), wing.out);
      kit.material = FRAME; kit.quad(wing.at(a[0], a[1] - 0.28, 0.44), wing.at(b[0], b[1] - 0.28, 0.44), wing.at(b[0], b[1], 0.5), wing.at(a[0], a[1], 0.5), wing.out); kit.quad(wing.at(a[0], a[1] - 0.28, 0.44), wing.at(b[0], b[1] - 0.28, 0.44), wing.at(b[0], b[1] - 0.34, 0.1), wing.at(a[0], a[1] - 0.34, 0.1), DOWN);
      kit.material = 'tile'; kit.quad(wing.at(a[0], a[1], 0.5), wing.at(b[0], b[1], 0.5), wing.at(b[0], b[1] + 0.12, 0.62), wing.at(a[0], a[1] + 0.12, 0.62), wing.out); kit.quad(wing.at(a[0], a[1] + 0.12, 0.62), wing.at(b[0], b[1] + 0.12, 0.62), wing.at(b[0], b[1] + 0.12, deep(b[1])), wing.at(a[0], a[1] + 0.12, deep(a[1])), UP);
    }
  }
  // the lantern over the hall: eight sides, oval windows, a tiled cap with its finial
  const cx = 4.2, cz = -9.2, R = 3.5, top = 11.3, turn = Math.PI / 8;
  kit.material = WHITE; swept(kit, ngon(cx, cz, R, 8, turn), [[0, EAVES], [0, top]], false);
  kit.material = FRAME; swept(kit, ngon(cx, cz, R, 8, turn), cornice(0.4, top - 0.45, top, detail), false);
  if (detail < 2) for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU + turn, r = R * Math.cos(Math.PI / 8), f = facade(kit, cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)), oval = (s: number): Plan => Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU) * 0.62 * s, 10 + Math.sin(i / 12 * TAU) * 0.5 * s]); kit.material = FRAME; poly(f, oval(1.35), 0.05); kit.material = 'glass'; poly(f, oval(1), 0.07); if (near) { kit.material = 'white'; for (const t of [-0.2, 0.2]) { f.block(t - 0.02, t + 0.02, 9.53, 10.47, 0.07, 0.1); f.block(-0.58, 0.58, 10 + t - 0.02, 10 + t + 0.02, 0.07, 0.1); } } }
  kit.material = 'tile'; turned(kit, cx, cz, [[R + 0.55, top], [R + 0.55, top + 0.1], [0.12, top + 1.95]], 8, turn);
  kit.material = FRAME; if (detail < 2) turned(kit, cx, cz, [[0.16, top + 1.85], [0.08, top + 2.05], [0.17, top + 2.2], [0, top + 2.5]], 6);
  for (const [x, z] of [[-3.4, -10.6], [8.6, -7.2]]) { kit.material = WHITE; swept(kit, rect(x - 0.4, z - 0.3, x + 0.4, z + 0.3), [[0, EAVES + 0.5], [0, 11.6], [0.12, 11.7], [0.12, 11.95]]); }
  if (detail === 2) return;
  // the porch in the corner, its stair
  const D = 2.7, H = 2.35, ground = (u: number, d: number) => { const p = nook.at(u, 0, d); return land(p.x, p.z); }, flat = (pts: Plan, y: number) => { const l = pts.map(([u, d]) => nook.at(u, y, d)); for (let i = 1; i + 1 < l.length; i++) kit.tri(l[0], l[i], l[i + 1], UP); }, stage: Plan = [[-H, 0], [-H, D - 0.9], [-1.1, D], [1.1, D], [H, D - 0.9], [H, 0]];
  const wall = (pts: Plan, y0: number, y1: number) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; kit.quad(nook.at(a[0], y0, a[1]), nook.at(b[0], y0, b[1]), nook.at(b[0], y1, b[1]), nook.at(a[0], y1, a[1]), nook.at(-(b[1] - a[1]), 0, b[0] - a[0]).sub(nook.at(0, 0, 0))); } };
  kit.material = BASE; wall(stage, low, MAIN); kit.material = 'stone'; flat(stage, MAIN + 0.01);
  balusters(kit, nook.at(-1.1, MAIN, D - 0.1), nook.at(1.1, MAIN, D - 0.1), near);
  kit.material = FRAME; for (const u of [-1.1, 1.1]) { const p = nook.at(u, 0, D - 0.15); swept(kit, ngon(p.x, p.z, 0.3, 4, Math.PI / 4), [[0, MAIN], [0, MAIN + 0.95]]); turned(kit, p.x, p.z, [[0.2, MAIN + 0.95], [0.16, MAIN + 1.1], [0.14, MAIN + 2.95], [0.22, MAIN + 3.1]], near ? 9 : 5); }
  const roof: Plan = [[-H - 0.3, 0], [-H - 0.3, D - 0.9], [-1.4, D + 0.3], [1.4, D + 0.3], [H + 0.3, D - 0.9], [H + 0.3, 0]], ry = MAIN + 3.1;
  kit.material = FRAME; wall(roof, ry, ry + 0.45); { const l = roof.map(([u, d]) => nook.at(u, ry, d)); for (let i = 1; i + 1 < l.length; i++) kit.tri(l[0], l[i], l[i + 1], DOWN); }
  kit.material = 'tile'; for (let i = 0; i + 1 < roof.length; i++) kit.tri(nook.at(roof[i][0] * 1.08, ry + 0.45, roof[i][1] + 0.2), nook.at(roof[i + 1][0] * 1.08, ry + 0.45, roof[i + 1][1] + 0.2), nook.at(0, ry + 1.75, 0), nook.at(0, 1, 1).sub(nook.at(0, 0, 0)));
  // the door, in its curved frame
  { const o: Opening = { u: 0, half: 0.65, y0: MAIN, spring: MAIN + 2.1, rise: 0.4 }; kit.material = 'timberDark'; nook.fill(o, 0.05, 8); kit.material = FRAME; nook.surround(o, 0.2, 0.12, 8); }
  // two flights going apart from the platform's sides and down to the front, then broad round steps
  const g = ground(0, D + 3.5), foot = g + 0.6, n = near ? 14 : 5;
  for (const s of [-1, 1]) {
    const line = (t: number, e: number): [number, number] => [s * (mix(1.75, 2.9, t) + e), mix(D - 0.45, D + 3.6, t)];
    for (let k = 0; k < n; k++) { const [t0, t1] = [k / n, (k + 1) / n], y = mix(MAIN, foot, t1), [a, b, c, d] = [line(t0, -0.65), line(t0, 0.65), line(t1, 0.65), line(t1, -0.65)]; kit.material = 'stone'; flat([a, b, c, d], y); wall(s < 0 ? [c, d] : [d, c], y - 1.2, y); kit.material = BASE; for (const [p, q, w] of [[a, d, -s], [b, c, s]] as const) kit.quad(nook.at(p[0], low, p[1]), nook.at(q[0], low, q[1]), nook.at(q[0], y, q[1]), nook.at(p[0], y, p[1]), nook.at(w, 0, 0).sub(nook.at(0, 0, 0))); }
    for (const e of [-0.68, 0.68]) { const [a, b] = [line(0, e), line(1, e)]; balusters(kit, nook.at(a[0], MAIN, a[1]), nook.at(b[0], foot, b[1]), near); kit.material = FRAME; const p = nook.at(b[0], 0, b[1]); turned(kit, p.x, p.z, [[0.22, g - 0.3], [0.22, foot + 0.8], [0.26, foot + 0.95], [0, foot + 1.05]], near ? 8 : 5); }
  }
  for (let k = 0; k < 4; k++) { const r = 3.9 + k * 0.42, y = foot - k * 0.15; kit.material = 'stone'; const arc: Plan = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12); return [Math.cos(a) * r, D + 2.6 + Math.sin(a) * r * 0.55]; }); wall(arc, y - 0.6, y); flat(arc, y); }
  // a shell of water on the wall between the flights
  kit.material = FRAME; nook.block(-0.45, 0.45, g + 0.6, MAIN - 0.35, D, D + 0.1); { const p = nook.at(0, 0, D + 0.3); turned(kit, p.x, p.z, [[0.14, g], [0.12, g + 0.7], [0.5, g + 1.05], [0.5, g + 1.12]], 8); }
  // the balustrade before the south wing
  { const y = Math.max(land(4, 2.4), land(15, 2.4)); kit.material = BASE; const f = facade(kit, 9.6, 2.6, 0, 1); f.block(-5.9, 5.9, low, y + 0.7, -2.4, 0); balusters(kit, f.at(-5.9, y + 0.7, -0.15), f.at(5.9, y + 0.7, -0.15), near); }
};
/** Turned balusters between two rails, a post at either end. */
function balusters(kit: MeshKit, a: V3, b: V3, near: boolean) {
  const keep = kit.material, l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.round(l / 0.3)), up = (p: V3, y: number) => v3(p.x, p.y + y, p.z);
  kit.material = FRAME;
  kit.beam(up(a, 0.86), up(b, 0.86), 0.24, 0.12, UP, [true, true]); kit.beam(up(a, 0.07), up(b, 0.07), 0.22, 0.14, UP, [true, true]);
  if (near) for (let k = 0; k <= n; k++) { const p = a.clone().lerp(b, k / n); turned(kit, p.x, p.z, [[0.05, p.y + 0.12], [0.085, p.y + 0.32], [0.04, p.y + 0.62], [0.07, p.y + 0.8]], 5); }
  else { const w = v3(-(b.z - a.z), 0, b.x - a.x); kit.quad(up(a, 0.1), up(b, 0.1), up(b, 0.8), up(a, 0.8), w); kit.quad(up(a, 0.1), up(b, 0.1), up(b, 0.8), up(a, 0.8), w.clone().negate()); }
  kit.material = keep;
}

// ── its wall along the street ──────────────────────────────────────────────────────────────────────────────────────────────

/** Along the wall from the arch of honour, m: the little door, the gate at the bend, the piers with their windows. */
const DOOR = 4.6, GATE = 48.6, PIERS = [11.7, 42.6, 55] as const, THICK = 0.45;
/** Its top and the top of its stone foot over the pavement, from place to place: between them it goes in an S. */
const RUN: readonly [s: number, top: number, foot: number][] = [[0, 2.3, 0.75], [6.2, 2.3, 0.75], [9.6, 3.75, 1.45], [14.2, 3.75, 1.45], [15.4, 3.15, 1.45], [35.5, 2.95, 1.1], [39.6, 3.85, 1.6], [57.4, 3.85, 1.6], [61, 2.75, 1], [122.3, 2.5, 0.8]];
const wallAt = (s: number) => { let i = 0; while (i < RUN.length - 2 && s > RUN[i + 1][0]) i++; const [a, b] = [RUN[i], RUN[i + 1]], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1), e = t * t * (3 - 2 * t); return { top: mix(a[1], b[1], e), foot: mix(a[2], b[2], e) }; };

const museumWall: Builder = (kit, m, land, detail) => {
  const line = local(m, (m.outline as P[]).slice(0, (m.outline as P[]).length / 2)), path = pathOf(line), units: [number, number][] = [[DOOR, 0.95], [GATE, 1.75], ...PIERS.map((s): [number, number] => [s, 1.35])];
  const at = (s: number, y: number, d: number) => { const p = path.spot(s); return v3(p.x + p.nx * d, y, p.z + p.nz * d); }, g = (s: number) => { const p = path.spot(s); return land(p.x + p.nx * 0.4, p.z + p.nz * 0.4); };
  const marks = [0, ...units.sort((a, b) => a[0] - b[0]).flatMap(([s, w]) => [s - w, s + w]), path.length];
  for (let i = 0; i < marks.length; i += 2) {
    const stone = marks[i] > 43 && marks[i + 1] < 54, rails = !!m.look?.rails && !stone, curvy = [2.4, 0.5][detail === 0 ? 1 : 0], cuts = path.cuts(marks[i], marks[i + 1], detail === 2 ? 6 : curvy).filter((s, k, all) => detail > 0 || !k || k === all.length - 1 || !(s > 15.8 && s < 35) && !(s > 61.5) || k % 4 === 0 || path.at.some((v) => Math.abs(v - s) < 0.01));
    for (let k = 0; k + 1 < cuts.length; k++) {
      const [a, b] = [cuts[k], cuts[k + 1]], full = [wallAt(a), wallAt(b)], [p, q] = rails ? full.map((o) => ({ top: o.foot + 0.12, foot: o.foot })) : full, [ga, gb] = [g(a), g(b)], out = at(a, 0, 1).sub(at(a, 0, 0)), T = THICK;
      kit.material = stone ? FRAME : WHITE; kit.quad(at(a, ga - 0.8, 0), at(b, gb - 0.8, 0), at(b, gb + q.top, 0), at(a, ga + p.top, 0), out); kit.quad(at(a, ga - 0.8, -T), at(b, gb - 0.8, -T), at(b, gb + q.top, -T), at(a, ga + p.top, -T), out.clone().negate());
      if (rails && detail < 2) { // (its first dress: iron between posts on the stone foot)
        kit.material = 'iron'; const n = detail ? 1 : Math.max(1, Math.round((b - a) / 0.17));
        for (const h of [0.12, 1.45]) kit.beam(at(a, ga + p.top + h, -T / 2), at(b, gb + q.top + h, -T / 2), 0.04, 0.05, UP);
        if (detail === 0) for (let j = 0; j < n; j++) { const e = mix(a, b, j / n), y = mix(ga + p.top, gb + q.top, j / n); kit.beam(at(e, y, -T / 2), at(e, y + 1.6, -T / 2), 0.02, 0.02, out, [false, true]); }
      }
      if (detail === 2) { kit.quad(at(a, ga + p.top, 0), at(b, gb + q.top, 0), at(b, gb + q.top, -T), at(a, ga + p.top, -T), UP); continue; }
      kit.material = FOOT; kit.quad(at(a, ga - 0.8, 0.08), at(b, gb - 0.8, 0.08), at(b, gb + q.foot, 0.08), at(a, ga + p.foot, 0.08), out); kit.quad(at(a, ga + p.foot, 0.08), at(b, gb + q.foot, 0.08), at(b, gb + q.foot, 0), at(a, ga + p.foot, 0), UP);
      kit.material = 'stoneOld'; for (const [d0, d1, y0, y1, w] of [[0.1, 0.1, -0.1, 0.05, out], [0.1, -T / 2, 0.05, 0.13, UP], [-T / 2, -T - 0.1, 0.13, 0.05, UP], [-T - 0.1, -T - 0.1, 0.05, -0.1, out.clone().negate()], [0.1, 0, -0.1, -0.1, DOWN], [-T - 0.1, -T, -0.1, -0.1, DOWN]] as const) kit.quad(at(a, ga + p.top + y0, d0), at(b, gb + q.top + y0, d0), at(b, gb + q.top + y1, d1), at(a, ga + p.top + y1, d1), w);
    }
  }
  for (const s of [0, path.length]) { const p = wallAt(s), y = g(s); kit.material = WHITE; kit.quad(at(s, y - 0.8, 0), at(s, y - 0.8, -THICK), at(s, y + p.top, -THICK), at(s, y + p.top, 0), at(s ? s : 0.5, 0, 0).sub(at(s ? s - 0.5 : 0, 0, 0)).multiplyScalar(s ? 1 : -1)); }
  for (const [s, w] of units) {
    const p = path.spot(s), l = Math.hypot(p.nx, p.nz), [nx, nz] = [p.nx / l, p.nz / l], e = 0.09, f = facade(kit, p.x + nx * e, p.z + nz * e, nx, nz), b = facade(kit, p.x - nx * (THICK + e), p.z - nz * (THICK + e), -nx, -nz), y = Math.min(g(s - w), g(s + w)), T = THICK + 2 * e, gate = s === GATE, door = s === DOOR;
    const top = gate ? 3.75 : door ? 2.75 : 3.8, o: Opening = gate ? { u: 0, half: 0.78, y0: g(s) + 0.04, spring: y + 2.75, rise: 0.42 } : door ? { u: 0, half: 0.48, y0: g(s) + 0.04, spring: y + 2.15, rise: 0 } : { u: 0, half: 0.55, y0: y + 1.65, spring: y + 3.05, rise: 0 };
    kit.material = FRAME;
    if (detail === 2) { swept(kit, [f.at(-w, 0, 0), f.at(w, 0, 0), f.at(w, 0, -T), f.at(-w, 0, -T)].map((q): [number, number] => [q.x, q.z]), [[0, y - 0.8], [0, y + top + 0.4]]); kit.material = 'iron'; f.fill({ ...o, y0: o.y0 }, 0.04, 4); continue; }
    f.wall(-w, w, y - 0.8, y + top, [o], 8, { depth: T }); b.wall(-w, w, y - 0.8, y + top, [o], 8);
    for (const k of [-1, 1]) kit.quad(f.at(k * w, y - 0.8, 0), f.at(k * w, y - 0.8, -T), f.at(k * w, y + top, -T), f.at(k * w, y + top, 0), f.at(k, 0, 0).sub(f.at(0, 0, 0)));
    for (const r of [f, b]) {
      kit.material = FRAME; r.surround(o, 0.15, 0.07, 8, !!door || gate);
      if (!gate && !door) { r.block(-0.7, -0.55, o.y0 - 0.1, o.spring, 0, 0.07); r.block(0.55, 0.7, o.y0 - 0.1, o.spring, 0, 0.07); r.block(-0.82, 0.82, o.y0 - 0.2, o.y0 - 0.06, 0, 0.12); r.block(-0.4, 0.4, o.y0 - 0.32, o.y0 - 0.2, 0, 0.09); kit.material = FOOT; r.panel(-w, w, y - 0.8, y + 1.3, 0.012); kit.material = FRAME; for (const k of [-1, 1]) r.block(k * (w - 0.14) - 0.14, k * (w - 0.14) + 0.14, y - 0.5, y + top, 0, 0.05); }
      else for (const k of [-1, 1]) { const c = o.half + (gate ? 0.55 : 0.3), h = gate ? 0.24 : 0.13; r.block(k * c - h, k * c + h, y - 0.5, y + 0.55, 0, 0.26); r.block(k * c - h * 0.8, k * c + h * 0.8, y + 0.55, y + top - 0.25, 0, 0.18); r.block(k * c - h, k * c + h, y + top - 0.25, y + top, 0, 0.26); }
      r.block(-w - 0.14, w + 0.14, y + top - 0.02, y + top + 0.12, 0, 0.2);
    }
    // the scrolled gable: two waves meeting under a shell
    const rise = gate ? 1.15 : door ? 0.62 : 0.72, n = detail ? 8 : 16, crown = Array.from({ length: n + 1 }, (_, i): [number, number] => { const x = i / n * 2 - 1, a = Math.abs(x); return [x * (w + 0.05), y + top + 0.12 + rise * (a > 0.62 ? 0.42 * (1 - (a - 0.62) / 0.38) ** 2 : 0.42 + 0.58 * Math.cos(a / 0.62 * Math.PI / 2))]; });
    for (let i = 0; i < n; i++) {
      const [q, r] = [crown[i], crown[i + 1]];
      kit.material = FRAME; for (const [c, d] of [[f, 0.02], [b, 0.02]] as const) { const m2 = c === f ? 1 : -1; kit.quad(c.at(m2 * q[0], y + top + 0.1, d), c.at(m2 * r[0], y + top + 0.1, d), c.at(m2 * r[0], r[1], d), c.at(m2 * q[0], q[1], d), c.out); }
      kit.material = 'stoneOld'; kit.quad(f.at(q[0], q[1], 0.16), f.at(r[0], r[1], 0.16), f.at(r[0], r[1], -T - 0.16), f.at(q[0], q[1], -T - 0.16), UP); for (const [c, m2] of [[f, 1], [b, -1]] as const) { kit.quad(c.at(m2 * q[0], q[1], 0.16), c.at(m2 * r[0], r[1], 0.16), c.at(m2 * r[0], r[1] - 0.13, 0.14), c.at(m2 * q[0], q[1] - 0.13, 0.14), c.out); kit.quad(c.at(m2 * q[0], q[1] - 0.13, 0.14), c.at(m2 * r[0], r[1] - 0.13, 0.14), c.at(m2 * r[0], r[1] - 0.16, 0), c.at(m2 * q[0], q[1] - 0.16, 0), DOWN); }
    }
    if (detail === 0) {
      const c = y + top + 0.12 + rise;
      kit.material = 'stoneOld'; { const q = f.at(0, 0, -T / 2); turned(kit, q.x, q.z, [[0.16, c - 0.05], [0.09, c + 0.06], [0.19, c + 0.2], [0.12, c + 0.36], [0, c + 0.5]], 7); }
      for (const [r, m2] of [[f, 1], [b, 1]] as const) { kit.material = 'stoneOld'; for (const k of [-1, 1]) poly(r, Array.from({ length: 9 }, (_, i): [number, number] => [m2 * k * w * 0.3 + Math.cos(i / 9 * TAU) * 0.15, c - rise * 0.32 + Math.sin(i / 9 * TAU) * 0.15]), 0.07); kit.material = FRAME; poly(r, Array.from({ length: 10 }, (_, i): [number, number] => [Math.cos(i / 10 * TAU) * 0.2, c - rise * 0.3 + Math.sin(i / 10 * TAU) * 0.25]), 0.09); }
    }
    // what closes it: iron leaves, a wooden door, a grille with its scrolls
    if (door) { kit.material = 'doorGreen'; f.fill(o, -0.2, 2); b.fill(o, -0.2, 2); if (detail === 0) for (let k = 0; k < 4; k++) f.block(-0.4, 0.4, o.y0 + 0.12 + k * 0.52, o.y0 + 0.52 + k * 0.52, -0.2, -0.17); continue; }
    kit.material = 'iron';
    const bars = detail ? 5 : gate ? 13 : 9, y0 = o.y0, y1 = o.spring + (gate ? 0.1 : 0);
    for (let k = 0; k <= bars; k++) { const u = -o.half + o.half * 2 * k / bars, h = gate ? o.spring + 0.42 * Math.sqrt(Math.max(0, 1 - (u / o.half) ** 2)) : y1; f.block(u - 0.013, u + 0.013, y0, h, -T / 2 - 0.013, -T / 2 + 0.013); b.block(-u - 0.013, -u + 0.013, y0, h, -T / 2 - 0.013, -T / 2 + 0.013); }
    for (const v of gate ? [0.06, 0.9, 1.7, 2.7] : [0.06, 0.45, 0.95, 1.34]) for (const r of [f, b]) r.block(-o.half, o.half, y0 + v, y0 + v + 0.035, -T / 2, -T / 2 + 0.03);
    if (detail === 0) { const rings: [number, number, number][] = gate ? [[-0.4, 1.3, 0.24], [0.4, 1.3, 0.24], [-0.4, 0.5, 0.24], [0.4, 0.5, 0.24], [-0.4, 2.2, 0.26], [0.4, 2.2, 0.26]] : [[-0.27, 0.7, 0.17], [0.27, 0.7, 0.17], [0, 1.15, 0.13]]; for (const [u, v, r] of rings) for (let k = 0; k < 10; k++) { const p = (i: number) => f.at(u + Math.cos(i / 10 * TAU) * r, y0 + v + Math.sin(i / 10 * TAU) * r, -T / 2 + 0.02); kit.beam(p(k), p(k + 1), 0.022, 0.03, f.out); } }
  }
};

// ── its garden: the little round temple, the fountain of the three graces ──────────────────────────────────────────────────

const garden: Builder = (kit, m, land, detail) => {
  const [t, f] = local(m, m.outline as P[]);
  { // six columns under a dome of stone
    const [x, z] = t, y = land(x, z), n = [16, 10, 6][detail];
    kit.material = 'stone'; turned(kit, x, z, [[2.1, y - 0.5], [2.1, y + 0.14], [1.85, y + 0.14], [1.85, y + 0.28]], n);
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU, [u, v] = [x + Math.cos(a) * 1.5, z + Math.sin(a) * 1.5]; turned(kit, u, v, detail ? [[0.13, y + 0.28], [0.11, y + 2.5]] : [[0.18, y + 0.28], [0.18, y + 0.36], [0.13, y + 0.42], [0.11, y + 2.34], [0.17, y + 2.42], [0.17, y + 2.5]], [8, 5, 4][detail]); }
    turned(kit, x, z, [[1.3, y + 2.5], [1.72, y + 2.5], [1.72, y + 2.78], [1.9, y + 2.84], [1.9, y + 2.96], ...domeProfile(1.62, y + 2.96, y + 3.85, 0.12, [6, 4, 2][detail])], n); kit.fan(ngon(x, z, 1.32, n).map(([a, b]) => v3(a, y + 2.51, b)), DOWN);
  }
  if (detail === 2) return;
  { // a lawn with its low hedge, a basin, three women of bronze under a shell
    const [x, z] = f, y = land(x, z), n = detail ? 8 : 14;
    kit.material = 'lawn'; turned(kit, x, z, [[2.7, y - 0.4], [2.7, y + 0.12], [0.5, y + 0.2]], n);
    kit.material = 'hedge'; turned(kit, x, z, [[3, y - 0.4], [3, y + 0.26], [2.7, y + 0.26], [2.7, y + 0.1]], n);
    kit.material = 'stoneOld'; turned(kit, x, z, [[1.05, y], [1.05, y + 0.45], [1.15, y + 0.5], [1.15, y + 0.62], [0.92, y + 0.62], [0.92, y + 0.45]], n); kit.material = 'water'; kit.fan(ngon(x, z, 0.93, n).map(([a, b]) => v3(a, y + 0.5, b)), UP);
    kit.material = 'stoneOld'; swept(kit, ngon(x, z, 0.32, 4), [[0, y + 0.4], [0, y + 0.95]]);
    kit.material = 'timberDark';
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.3, [u, v] = [x + Math.cos(a) * 0.17, z + Math.sin(a) * 0.17]; turned(kit, u, v, [[0.13, y + 0.95], [0.12, y + 1.4], [0.15, y + 1.72], [0.1, y + 1.95], [0.13, y + 2.18], [0.05, y + 2.3], [0.08, y + 2.38], [0.08, y + 2.48], [0, y + 2.56]], detail ? 5 : 8); }
    turned(kit, x, z, [[0.1, y + 2.4], [0.14, y + 2.62], [0.55, y + 2.85], [0.62, y + 2.95], [0.5, y + 2.92], [0, y + 2.85]], n);
    if (!detail) ringJets(kit, x, z, 3, [0.62, y + 2.945], [0.737, y + 0.5], 0.124);
  }
};

// ── the prison's wall along Rua de Tomar ───────────────────────────────────────────────────────────────────────────────────

/**
 * The prison's toothed wall goes on here (wallDress.ts); near the arch it is as broad as a walk. By the gate it stands 6.6 to 7 m over the pavement, the gate is 4.1 m wide and
 * 5.35 high, its teeth 0.57 m broad every 0.77: Street View of June 2026 with a woman before the gate for a measure, ±0.2 m. Where it meets the arch its height is that of the impost.
 */
const prisonWall: Builder = (kit, m, land, detail) => {
  const ring = local(m, m.outline as P[]), outer = ring.slice(0, ring.length / 2).filter((_, i) => i !== 2), face = 'soffit', teeth = { ...GREAT, wide: 0.57, pitch: 0.77 };
  const [gate] = local(m, [[522.4, 266.3]]), gates: Gate[] = [{ id: 'prison-arch-gate', at: gate, width: 4.1, height: 5.35, arch: 'round', rise: 0.66, shut: 'boards', stone: 'white' }];
  for (const [line, heights, thick, own] of [[outer.slice(0, 3), [5.6, 6.2, 6.8], 0.85, gates], [outer.slice(2), [6.8, m.size[2]], 3.4, []]] as [P[], number[], number, Gate[]][]) {
    const path = pathOf(line), off = (s: number, d: number): P => { const p = path.spot(s); return [p.x + p.nx * d, p.z + p.nz * d]; };
    const c: Dressed = { teeth, path, off, land: (s, d) => land(...off(s, d)), out: (s) => { const p = path.spot(s), l = Math.hypot(p.nx, p.nz); return v3(p.nx / l, 0, p.nz / l); }, wall: { line, heights, height: heights[0], thick, dress: 'teeth', face, gates: own } };
    dressedWall(kit, c, detail, -Infinity, Infinity);
    for (const g of own) dressedGate(kit, c, g, detail);
  }
};

// ── the street along the arches ────────────────────────────────────────────────────────────────────────────────────────────

/** Heights over the sea at the corners of a line (look.levels), told from the monument's floor; between them even. Without them: what the land gives. */
const levelled = (m: Monument) => (m.look?.levels ? String(m.look.levels).split(',').map((v) => Number(v) - (m.floor ?? 0)) : null);

/** The wall that holds the pavement over the lawn of Sao Bento: stubby square balusters under a heavy coping, one every 0.7 m, 0.95 m high in all
 * (panoramas FWt3rRdfEhg2nJsAo4Y3Gg and KnH6nHf4xz77ILeJKJ1RzA of September 2026, +-0.08 m). The street is on the left of its line. */
const terraceWall: Builder = (kit, m, land, detail) => {
  const ring = local(m, m.outline as P[]), line = ring.slice(0, ring.length / 2), path = pathOf(line), at = (s: number, y: number, d: number) => { const p = path.spot(s); return v3(p.x + p.nx * d, y, p.z + p.nz * d); }, g = (s: number, d: number) => { const p = path.spot(s); return land(p.x + p.nx * d, p.z + p.nz * d); };
  const levels = levelled(m), foot = (s: number) => {
    if (!levels || path.at.length !== levels.length) return Math.max(g(s, -0.7), g(s, 0));
    const next = path.at.findIndex((l) => l > s), i = next < 0 ? levels.length - 2 : Math.max(0, next - 1); return mix(levels[i], levels[i + 1], Math.min(1, Math.max(0, (s - path.at[i]) / (path.at[i + 1] - path.at[i]))));
  };
  const cuts = path.cuts(0, path.length, detail === 2 ? 12 : 3), base = cuts.map(foot), T = 0.42, SILL = 0.13, UNDER = 0.74, TOP = 0.95;
  for (let k = 0; k + 1 < cuts.length; k++) {
    const [a, b, ya, yb] = [cuts[k], cuts[k + 1], base[k], base[k + 1]], out = at(a, 0, 1).sub(at(a, 0, 0)), away = out.clone().negate();
    const face = (d: number, l0: number, l1: number, h0: number, h1: number, w: V3) => kit.quad(at(a, l0, d), at(b, l1, d), at(b, yb + h1, d), at(a, ya + h0, d), w), lid = (h: number, w: V3, more = 0) => kit.quad(at(a, ya + h, -more), at(b, yb + h, -more), at(b, yb + h, T + more), at(a, ya + h, T + more), w);
    kit.material = 'limeSmoke'; face(T, Math.min(ya, g(a, 1)) - 1, Math.min(yb, g(b, 1)) - 1, SILL, SILL, out);
    kit.material = 'stoneOld'; face(0, ya - 0.6, yb - 0.6, SILL, SILL, away); lid(SILL, UP); face(-0.06, ya + UNDER, yb + UNDER, TOP, TOP, away); face(T + 0.06, ya + UNDER, yb + UNDER, TOP, TOP, out); lid(TOP, UP, 0.06); lid(UNDER, DOWN, 0.06);
    if (detail) { kit.material = 'lichen'; face(T / 2 + 0.05, ya + SILL, yb + SILL, UNDER, UNDER, out); face(T / 2 - 0.05, ya + SILL, yb + SILL, UNDER, UNDER, away); continue; }
    const n = Math.max(1, Math.round((b - a) / 0.7));
    // (each a little narrower at its head)
    for (let j = 0; j < n; j++) {
      const s = mix(a, b, (j + 0.5) / n), y = mix(ya, yb, (j + 0.5) / n), q = (e: number, d: number, h: number) => at(s + e, y + h, T / 2 + d), [W, V, D] = [0.17, 0.14, 0.14];
      for (const d of [-1, 1]) kit.quad(q(-W, d * D, SILL), q(W, d * D, SILL), q(V, d * D, UNDER), q(-V, d * D, UNDER), d < 0 ? away : out);
      for (const e of [-1, 1]) kit.quad(q(e * W, -D, SILL), q(e * W, D, SILL), q(e * V, D, UNDER), q(e * V, -D, UNDER), at(s + e, 0, 0).sub(at(s, 0, 0)));
    }
  }
  // a square pier at the far end, and a long block where it ends by the path to the college
  kit.material = 'stoneOld';
  for (const [a, b, high] of [[0, 0.7, 1], [path.length - 1.4, path.length, 1.05]] as const) {
    const y = [foot(a), foot(b)], low = (s: number) => Math.min(foot(s), g(s, 1), g(s, -0.7)) - 0.5, [n, f] = [-0.12, T + 0.14], p = (s: number, d: number, h: number) => at(s, h, d), out = at(a, 0, 1).sub(at(a, 0, 0)), on = at(b, 0, 0).sub(at(a, 0, 0));
    for (const [d, w] of [[n, out.clone().negate()], [f, out]] as const) kit.quad(p(a, d, low(a)), p(b, d, low(b)), p(b, d, y[1] + high), p(a, d, y[0] + high), w);
    for (const [s, i, w] of [[a, 0, on.clone().negate()], [b, 1, on]] as const) kit.quad(p(s, n, low(s)), p(s, f, low(s)), p(s, f, y[i] + high), p(s, n, y[i] + high), w);
    kit.quad(p(a, n, y[0] + high), p(b, n, y[1] + high), p(b, f, y[1] + high), p(a, f, y[0] + high), UP);
  }
};
/** Black iron posts with a gilt band: one at every corner of the line at its height there (look.levels); in the slices built before ticket 1326 along the kerb, every so many metres (look.step). */
const kerbPosts: Builder = (kit, m, land, detail) => {
  if (detail === 2) return;
  const ring = local(m, m.outline as P[]), line = ring.slice(0, ring.length / 2), levels = levelled(m), k = detail ? 4 : 8;
  const along = () => { const path = pathOf(eased(line, 8, true)), step = Number(m.look?.step ?? 2.7); return Array.from({ length: Math.floor(path.length / step) + 1 }, (_, i) => { const { x, z } = path.spot(i * step); return [x, m.floor != null ? surveyedGrade(34.57 + i * step * 0.99) + 0.21 - m.floor : land(x, z), z]; }); };
  for (const [x, y, z] of levels ? line.map(([x, z], i) => [x, levels[i], z]) : along()) {
    kit.material = 'iron';
    if (detail) { turned(kit, x, z, [[0.08, y - 0.2], [0.08, y + 0.8], [0.11, y + 0.82], [0.11, y + 0.9], [0, y + 0.9]], k); continue; }
    // a plain round post with a ring and a flat cap, 0.9 m high, and the gilt arms of the town on the side of the roadway (panoramas SRIJneliSlInBtJ8pnQIvg, 2hFfbdugcCM9c6JnU-9mcw)
    turned(kit, x, z, [[0.083, y - 0.2], [0.083, y + 0.76], [0.1, y + 0.775], [0.1, y + 0.795], [0.085, y + 0.81], [0.11, y + 0.84], [0.11, y + 0.88], [0.085, y + 0.905], [0, y + 0.91]], k);
    const row = levels ? line : null, i = row ? row.findIndex(([a, b]) => a === x && b === z) : -1; if (!row || i < 0) continue;
    const p = row[Math.max(0, i - 1)], q = row[Math.min(row.length - 1, i + 1)], face = Math.atan2(-(q[0] - p[0]), q[1] - p[1]), ARMS = [[-0.8, 0.72, 0.58], [-0.27, 0.72, 0.47], [0.27, 0.72, 0.47], [0.8, 0.72, 0.58]];
    kit.material = 'gold';
    for (let j = 0; j < 3; j++) { const [a, b] = [ARMS[j], ARMS[j + 1]], spot = (t: number, h: number) => v3(x + Math.cos(face + t) * 0.09, y + h, z + Math.sin(face + t) * 0.09), mid = face + (a[0] + b[0]) / 2; kit.quad(spot(a[0], a[2]), spot(b[0], b[2]), spot(b[0], b[1]), spot(a[0], a[1]), v3(Math.cos(mid), 0, Math.sin(mid))); }
  }
};

export const BISSAYA_KINDS: Record<string, Builder> = { bissayaHouse: house, bissayaWall: museumWall, bissayaGarden: garden, prisonStreetWall: prisonWall, terraceWall, kerbPosts };
