// The great cloister of Santa Clara a Nova: begun in 1704, finished by Carlos Mardel by 1760 (SIPA 2678).
// Plan: survey SIPA DES.00049286 (gaps1-177), seven arches a side, 6.44 m apart, piers 3.35 by 1.7 m, plinths 0.6 m out, a corner rounded off with a basin in it.
// Heights, the middle and the width of the court: laser of 2024.
// Look: Massiot (world-300), Conway (makers-373), Biel (books-25), Novais (makers-164, 166). Middle of the court is the middle of the model; +z is the church.
import { facade, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Monument } from '../city.ts';
import type { Builder } from '../build.ts';
import { rim, v3, wing, type Box, type Detail, type Facade, type Ground, type MeshKit } from './modernParts.ts';

/** Half the court along the church and across; the round of its corners; from one arch to the next. */
export const COURT = { a: 24.55, b: 24.65, cut: 2.85, pitch: 6.44, arches: 7, band: 6.5, cornice: 10.9, coping: 12.15 };
const { a: A, b: B, cut: CUT, pitch: P, band: BAND, cornice: CORNICE, coping: COPING } = COURT, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const BOX: Box = [-34.3, -32, 33.8, 32.25], PIER = 1.72, DEEP = 7.1, CEIL = 5.6, HALF = 1.53, END = 21.36, REAR = -0.08;
const LOW = [[0.4, 0.62], [0.3, 0.8], [0.265, 4.92], [0.39, 5.1], [0.39, 5.24]] as const, HIGH = [[0.27, BAND], [0.19, 6.84], [0.17, 9.72]] as const;

/** The side of a shaft that shows: `from` its middle outwards, `n` faces of the `of` round it. */
function shaft(f: Facade, u: number, d: number, profile: readonly (readonly [number, number])[], n: number, of: number) {
  const { kit, at } = f, a = (i: number) => (i - n / 2) / of * Math.PI * 2, p = (r: number, y: number, i: number) => at(u + Math.sin(a(i)) * r, y, d + Math.cos(a(i)) * r);
  for (let j = 0; j + 1 < profile.length; j++) for (let i = 0; i < n; i++) { const [[r, y], [q, t]] = [profile[j], profile[j + 1]], m = (a(i) + a(i + 1)) / 2; kit.quad(p(r, y, i), p(r, y, i + 1), p(q, t, i + 1), p(q, t, i), at(Math.sin(m), 0, Math.cos(m)).sub(at(0, 0, 0)).setY((r - q) / Math.max(0.01, t - y) * 0.5)); }
}
/** A vase on its stand over the cornice: a flat bowl with a point. */
function vase(kit: MeshKit, x: number, z: number, y: number, d: Detail) {
  kit.material = 'stoneOld'; const q = (r: number, t: number): [number, number] => [r, y + t];
  turned(kit, x, z, d ? [q(0.36, 0), q(0.3, 0.35)] : [q(0.5, 0), q(0.34, 0.34), q(0.36, 0.52)], 4, Math.PI / 4);
  turned(kit, x, z, d ? [q(0.12, 0.35), q(0.42, 0.75), q(0, 1.6)] : [q(0.14, 0.52), q(0.42, 0.88), q(0.13, 1.03), q(0, 1.72)], d ? 4 : 6, d ? Math.PI / 4 : 0, d ? 'open' : undefined);
}
/** The balustrade over the cornice from `a` to `b`, seen from the court and from the terrace. */
function parapet(f: Facade, a: number, b: number, d: Detail) {
  const { kit, at, out } = f, back = out.clone().negate(), D = REAR, slab = (y0: number, y1: number, t: number) => { f.panel(a, b, y0, y1, D + t); kit.quad(at(a, y0, D - t), at(b, y0, D - t), at(b, y1, D - t), at(a, y1, D - t), back); kit.quad(at(a, y1, D - t), at(b, y1, D - t), at(b, y1, D + t), at(a, y1, D + t), UP); };
  kit.material = 'stoneOld'; if (d) { slab(CORNICE, COPING, 0.12); return; }
  slab(CORNICE, 11.32, 0.2); slab(COPING - 0.16, COPING, 0.2); kit.quad(at(a, COPING - 0.16, D - 0.2), at(b, COPING - 0.16, D - 0.2), at(b, COPING - 0.16, D + 0.2), at(a, COPING - 0.16, D + 0.2), DOWN); const n = Math.max(2, Math.round((b - a) / 0.55));
  for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n, w = 0.13; for (const t of [0.06, -0.06]) kit.quad(at(u - w, 11.32, D + t), at(u + w, 11.32, D + t), at(u + w, COPING - 0.16, D + t), at(u - w, COPING - 0.16, D + t), t > 0 ? out : back); }
}
/** The bands of a face between the ends of its wall. */
function bands(f: Facade, s: number, d: Detail) {
  f.kit.material = 'stone'; f.block(-s, s, 5.24, 6.16, 0, 0.7); f.kit.material = 'stoneOld'; f.block(-s, s, 6.16, BAND, 0, 1.12);
  if (!d) { f.kit.material = 'stone'; f.block(-s, s, 9.94, 10.56, 0, 0.14, false); } f.kit.material = 'stoneOld'; f.block(-s, s, 10.56, CORNICE, 0, 0.5);
  f.kit.quad(f.at(-s, CORNICE, -0.4), f.at(s, CORNICE, -0.4), f.at(s, CORNICE, 0), f.at(-s, CORNICE, 0), UP);
}

function side(kit: MeshKit, f: Facade, half: number, d: Detail, glazed: boolean) {
  const s = half - CUT + 0.01, axes = Array.from({ length: 7 }, (_, i) => (i - 3) * P), piers = Array.from({ length: 6 }, (_, i) => (i - 2.5) * P), arch = (u: number) => ({ u, half: HALF, y0: 0, spring: 3.48, rise: HALF }), pane = (u: number) => ({ u, half: 0.65, y0: 6.6, spring: 9.3, rise: 0 }), blind = (u: number) => ({ u, half: 0.55, y0: 7, spring: 9.05, rise: 0.55 });
  if (d) { // from afar: flat walls, dark arches
    kit.material = 'stone'; f.panel(-s, s, -1, CORNICE, 0); kit.material = 'dark'; for (const u of d === 1 ? axes : axes.filter((_, i) => i % 2 === 1)) f.fill(d === 1 ? arch(u) : { ...arch(u), half: 2.6 }, 0.06, d === 1 ? 4 : 2);
    kit.material = glazed ? 'glass' : 'dark'; for (const u of axes) f.panel(u - 0.65, u + 0.65, 6.6, 9.3, 0.05); parapet(f, -s, s, d); if (d === 2) return;
    bands(f, s, d); kit.material = 'stoneOld'; for (const u of axes) f.block(u - 1.5, u + 1.5, BAND, 7.48, 0, 0.86, true, false);
    for (const u of piers) { kit.material = 'stoneOld'; f.panel(u - 1.53, u + 1.53, 0, 0.62, 0.62); for (const e of [-1.12, 1.12]) { shaft(f, u + e, 0.33, [[0.34, 0.6], [0.3, 5.24]], 3, 5); shaft(f, u + e, 0.34, [[0.22, BAND], [0.2, 9.94]], 2, 4); } kit.material = 'rough'; f.panel(u - 0.55, u + 0.55, 7, 9.5, 0.04); gable(f, u, d); const p = f.at(u, 0, REAR); vase(kit, p.x, p.z, COPING, d); }
    return;
  }
  kit.material = 'stone'; f.panel(-s, s, -1, 0, 0); f.wall(-s, s, 0, 5.24, axes.map(arch), 8, { depth: PIER, reveal: 'stone' });
  // the gallery behind: the inner side of its piers, its ceiling and its own wall
  const o = f.at(0, 0, -PIER), inner = facade(kit, o.x, o.z, -f.out.x, -f.out.z), far = half + DEEP, near = half + PIER;
  kit.material = 'stone'; inner.wall(-near, near, 0, CEIL, axes.map(arch), 8); kit.material = 'white'; kit.quad(f.at(-near, CEIL, -PIER), f.at(near, CEIL, -PIER), f.at(far, CEIL, -DEEP), f.at(-far, CEIL, -DEEP), DOWN); f.panel(-far, far, 0, CEIL, -DEEP);
  kit.material = 'door'; for (const u of [-2, 2]) f.panel(u * P - 0.6, u * P + 0.6, 0.04, 2.5, -DEEP + 0.05);
  kit.material = 'stoneOld'; for (const u of axes) { band(f, arch(u), 0.32, 0.1, 8, false, false); for (const e of [-1, 1]) { const a = u + e * HALF, b = a + e * 0.42, l = Math.min(a, b), r = Math.max(a, b); f.panel(l, r, 3.24, 3.48, 0.14); kit.quad(f.at(a, 3.24, 0), f.at(a, 3.24, 0.14), f.at(a, 3.48, 0.14), f.at(a, 3.48, 0), f.at(-e, 0, 0).sub(f.at(0, 0, 0))); kit.quad(f.at(l, 3.24, 0), f.at(r, 3.24, 0), f.at(r, 3.24, 0.14), f.at(l, 3.24, 0.14), DOWN); } }
  bands(f, s, d);
  for (const u of piers) {
    kit.material = 'stoneOld'; f.block(u - 1.53, u + 1.53, 0, 0.62, 0, 0.64); for (const e of [-1.12, 1.12]) shaft(f, u + e, 0.33, LOW, 4, 7);
    // a sunk panel with a shield between the columns
    f.panel(u - 0.62, u + 0.62, 0.95, 4.8, 0.03); kit.material = 'stone'; f.panel(u - 0.52, u + 0.52, 1.05, 4.7, 0.05); kit.material = 'stoneOld'; shield(f, u, 2.95);
  }
  for (const e of [-1, 1]) { kit.material = 'stoneOld'; f.block(e * END - 0.41, e * END + 0.41, 0, 0.62, 0, 0.64); shaft(f, e * END, 0.33, LOW, 4, 7); shaft(f, e * END, 0.34, HIGH, 4, 6); capital(f, e * END); }
  // upstairs: a window over every arch, a niche over every pier
  kit.material = 'stone'; f.wall(-s, s, BAND, CORNICE, axes.map(pane), 1, { depth: 0.35, reveal: 'stoneOld', back: glazed ? 'glass' : 'dark' });
  for (const u of axes) {
    kit.material = 'stoneOld'; for (const e of [-1, 1]) f.panel(u + (e < 0 ? -0.85 : 0.65), u + (e < 0 ? -0.65 : 0.85), BAND, 9.3, 0.04); f.panel(u - 0.95, u + 0.95, 9.3, 9.56, 0.1); kit.quad(f.at(u - 0.95, 9.3, 0), f.at(u + 0.95, 9.3, 0), f.at(u + 0.95, 9.3, 0.1), f.at(u - 0.95, 9.3, 0.1), DOWN);
    if (glazed) kit.material = 'white', f.panel(u - 0.03, u + 0.03, 6.6, 9.3, -0.32); if (glazed) for (const y of [7.5, 8.4]) f.panel(u - 0.65, u + 0.65, y - 0.025, y + 0.025, -0.32);
    // its balcony: solid corners, cut-through balusters between
    kit.material = 'stoneOld'; for (const e of [-1, 1]) {
      const o = u + e * 1.5, i = u + e * 1.36, c = u + e * 0.98, q = (x: number, y0: number, y1: number, d0: number, d1: number, way: number) => kit.quad(f.at(x, y0, d0), f.at(x, y0, d1), f.at(x, y1, d1), f.at(x, y1, d0), f.at(way, 0, 0).sub(f.at(0, 0, 0)));
      q(o, BAND, 7.36, 0, 0.92, e); q(i, BAND, 7.36, 0, 0.78, -e); q(c, 6.66, 7.36, 0.78, 0.92, -e); f.panel(Math.min(o, c), Math.max(o, c), BAND, 7.36, 0.92); q(o + e * 0.04, 7.36, 7.48, 0, 0.96, e);
      const l = Math.min(o + e * 0.04, i), r = Math.max(o + e * 0.04, i); kit.quad(f.at(l, 7.48, 0), f.at(r, 7.48, 0), f.at(r, 7.48, 0.74), f.at(l, 7.48, 0.74), UP);
    }
    f.panel(u - 1.54, u + 1.54, 7.36, 7.48, 0.96); for (const y of [7.48, 7.36]) kit.quad(f.at(u - 1.54, y, 0.74), f.at(u + 1.54, y, 0.74), f.at(u + 1.54, y, 0.96), f.at(u - 1.54, y, 0.96), y > 7.4 ? UP : DOWN);
    f.panel(u - 0.98, u + 0.98, BAND, 6.66, 0.9); for (let i = 0; i < 6; i++) { const c = u + (i - 2.5) * 0.34; f.panel(c - 0.085, c + 0.085, 6.66, 7.36, 0.88); }
  }
  for (const u of piers) {
    kit.material = 'rough'; f.fill(blind(u), 0.02, 6); kit.material = 'stoneOld'; band(f, blind(u), 0.17, 0.12, 6, true); for (const e of [-1.12, 1.12]) { shaft(f, u + e, 0.34, HIGH, 4, 6); capital(f, u + e); }
    kit.material = 'stone'; f.block(u - 1.45, u + 1.45, 9.94, 10.56, 0, 0.62, false); gable(f, u, d); const p = f.at(u, 0, REAR); vase(kit, p.x, p.z, COPING, d);
  }
  // the balustrade between solid pieces behind the gables
  const stops = [-s, ...piers.flatMap((u) => [u - 1.15, u + 1.15]), s]; for (let i = 0; i < stops.length; i += 2) parapet(f, stops[i], stops[i + 1], d); for (const u of piers) { const p = f.at(u, 0, REAR), x = Math.abs(f.out.x) > 0.5; kit.material = 'stoneOld'; kit.box(p.x, p.z, CORNICE, COPING, x ? 0.24 : 1.15, x ? 1.15 : 0.24); }
}
/** The moulded band round an arched opening: its face and the edge towards the opening, with `legs` down to the sill. */
function band(f: Facade, o: { u: number; half: number; y0: number; spring: number; rise: number }, w: number, d: number, n: number, legs: boolean, edge = true) {
  const { kit, at, out } = f, p = (i: number, g: number) => { const a = Math.PI * (1 - i / n); return [o.u + Math.cos(a) * (o.half + g), o.spring + Math.sin(a) * (o.rise + g)] as const; };
  for (let i = 0; i < n; i++) { const a = p(i, 0), b = p(i + 1, 0), c = p(i + 1, w), e = p(i, w); kit.quad(at(...a, d), at(...b, d), at(...c, d), at(...e, d), out); if (edge) kit.quad(at(...a, 0), at(...b, 0), at(...b, d), at(...a, d), at(o.u, o.spring - 1, 0).sub(at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0))); }
  if (legs) for (const e of [-1, 1]) { const a = o.u + e * o.half, b = a + e * w; f.panel(Math.min(a, b), Math.max(a, b), o.y0, o.spring, d); kit.quad(at(a, o.y0, 0), at(a, o.y0, d), at(a, o.spring, d), at(a, o.spring, 0), at(-e, 0, 0).sub(at(0, 0, 0))); }
}
/** The Ionic capital: a slab as wide as its two scrolls. */
const capital = (f: Facade, u: number) => f.block(u - 0.3, u + 0.3, 9.7, 9.94, 0, 0.62, false);
/** The flat oval of the shield on a pier. */
function shield(f: Facade, u: number, y: number) {
  const p = (i: number) => f.at(u + Math.sin(i / 8 * Math.PI * 2) * 0.33, y + Math.cos(i / 8 * Math.PI * 2) * 0.46, 0.09);
  for (let i = 1; i < 7; i++) f.kit.tri(p(0), p(i), p(i + 1), f.out);
}
/** The small gable over a niche, its cornice breaking forward over the two columns. */
function gable(f: Facade, u: number, d: Detail) {
  const { kit, at, out } = f, w = 1.72, y = 11.72, e = 0.95; kit.material = 'stoneOld'; f.block(u - w, u + w, 10.56, CORNICE, 0, e, false);
  kit.tri(at(u - w, CORNICE, e - 0.2), at(u + w, CORNICE, e - 0.2), at(u, y - 0.08, e - 0.2), out);
  for (const s of [-1, 1]) { const n = at(s * 0.8, 1.6, 0).sub(at(0, 0, 0)); kit.quad(at(u + s * (w + 0.05), CORNICE + 0.12, -0.2), at(u + s * (w + 0.05), CORNICE + 0.12, e), at(u, y + 0.1, e), at(u, y + 0.1, -0.2), n); if (!d) { kit.quad(at(u + s * (w + 0.05), CORNICE, e), at(u + s * (w + 0.05), CORNICE + 0.12, e), at(u, y + 0.1, e), at(u, y - 0.08, e), out); kit.quad(at(u + s * (w + 0.05), CORNICE, e), at(u, y - 0.08, e), at(u, y - 0.08, e - 0.2), at(u + s * (w + 0.05), CORNICE, e - 0.2), n.clone().negate()); } }
}
/** A rounded corner of the court: a niche with a basin under it, a framed panel over (the carving on it, a vase with leaves: for the sculptor). */
function corner(kit: MeshKit, sx: number, sz: number, d: Detail, tiled: boolean) {
  const n = d ? 2 : 5, cx = sx * (A - CUT), cz = sz * (B - CUT), way = (i: number) => { const a = i / n * Math.PI / 2; return v3(sx * Math.cos(a), 0, sz * Math.sin(a)); };
  /** A section [out from the wall, height], bottom to top, carried round the corner. */
  const sweep = (section: readonly (readonly [number, number])[], from = 0, to = n, back = false) => { for (let i = from; i < to; i++) for (let j = 0; j + 1 < section.length; j++) { const p = (k: number, [o, y]: readonly [number, number]) => way(k).multiplyScalar(CUT - o).add(v3(cx, y, cz)), [a, b] = [section[j], section[j + 1]], out = way(i + 0.5).multiplyScalar((back ? 1 : -1) * (b[1] - a[1])); out.y = (a[0] - b[0]) * (back ? -1 : 1); kit.quad(p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), out); } };
  if (d === 2) { kit.material = 'stone'; sweep([[0, -1], [0, COPING]]); sweep([[-0.2, 11.3], [-0.2, COPING]], 0, n, true); }
  else { kit.material = 'stone'; sweep([[0, -1], [0, 5.24], [0.7, 5.24], [0.7, 6.16]]); kit.material = 'stoneOld'; sweep([[0.7, 6.16], [1.12, 6.16], [1.12, BAND], [0, BAND]]);
  kit.material = 'stone'; sweep(d ? [[0, BAND], [0, 10.56]] : [[0, BAND], [0, 9.94], [0.14, 9.94], [0.14, 10.56]]); kit.material = 'stoneOld'; sweep([[d ? 0 : 0.14, 10.56], [0.5, 10.56], [0.5, CORNICE], [-0.4, CORNICE]]); }
  if (d === 1) { sweep([[REAR + 0.12, CORNICE], [REAR + 0.12, COPING], [REAR - 0.12, COPING]]); sweep([[REAR - 0.12, 11.3], [REAR - 0.12, COPING]], 0, n, true); }
  if (!d) {
    for (const [y, t] of [[CORNICE, 11.32], [COPING - 0.16, COPING]]) { sweep([[REAR, y], [REAR + 0.2, y], [REAR + 0.2, t], [REAR - 0.2, t]]); sweep([[REAR - 0.2, y], [REAR - 0.2, t]], 0, n, true); }
    for (let i = 0; i < 8; i++) { const w = way((i + 0.5) / 8 * n), f = facade(kit, cx + w.x * (CUT - REAR), cz + w.z * (CUT - REAR), -w.x, -w.z), g = facade(kit, cx + w.x * (CUT - REAR), cz + w.z * (CUT - REAR), w.x, w.z); f.panel(-0.13, 0.13, 11.32, COPING - 0.16, 0.06); g.panel(-0.13, 0.13, 11.32, COPING - 0.16, 0.06); }
  }
  // the terrace behind the round
  kit.material = tiled ? 'tile' : 'gravel'; for (let i = 0; i < n; i++) { const p = (k: number) => way(k).multiplyScalar(CUT + 0.2).add(v3(cx, 11.4, cz)); kit.tri(p(i), p(i + 1), v3(sx * (A + 0.2), 11.4, sz * (B + 0.2)), UP); } if (d === 2) return;
  const w = way(n / 2), f = facade(kit, cx + w.x * CUT, cz + w.z * CUT, -w.x, -w.z), niche = { u: 0, half: 0.6, y0: 1.5, spring: 3.35, rise: 0.6 };
  kit.material = 'rough'; f.fill(niche, 0.1, d ? 3 : 6); if (!d) {
    kit.material = 'stoneOld'; band(f, niche, 0.2, 0.22, 6, true); f.block(-0.2, 0.2, 4.1, 4.32, 0, 0.26); f.block(-0.8, 0.8, 1.3, 1.5, 0, 0.3); sweep([[0, 7.05], [0.09, 7.05], [0.09, 9.6], [0, 9.6]], 1, 4); kit.material = 'stone'; sweep([[0.11, 7.2], [0.11, 9.45]], 1, 4);
  }
  // the basin: a low half drum against the wall
  const m = d ? 4 : 6, rim = (r: number, y: number, i: number) => f.at(Math.cos(i / m * Math.PI) * r, y, 0.1 + Math.sin(i / m * Math.PI) * r * 0.85), body = d ? [[1.3, 0], [1.3, 0.86]] : [[1.42, 0], [1.42, 0.12], [1.22, 0.16], [1.22, 0.68], [1.36, 0.74], [1.36, 0.86], [1.14, 0.86]];
  kit.material = 'stoneOld'; for (let j = 0; j + 1 < body.length; j++) for (let i = 0; i < m; i++) { const [[r, y], [q, t]] = [body[j], body[j + 1]], a = (i + 0.5) / m * Math.PI, out = f.at(Math.cos(a), 0, Math.sin(a)).sub(f.at(0, 0, 0)).multiplyScalar(t - y); out.y = r - q; kit.quad(rim(r, y, i), rim(r, y, i + 1), rim(q, t, i + 1), rim(q, t, i), out); }
  kit.material = 'water'; for (let i = 0; i < m; i++) kit.tri(f.at(0, 0.84, 0), rim(d ? 1.3 : 1.15, d ? 0.86 : 0.84, i), rim(d ? 1.3 : 1.15, d ? 0.86 : 0.84, i + 1), UP);
  for (const x of [true, false]) { const p = x ? v3(sx * (A - REAR), 0, sz * END) : v3(sx * END, 0, sz * (B - REAR)); vase(kit, p.x, p.z, COPING, d); }
}
/** Eight beds round the middle, stone kerbs about them, as the plan has them. */
function garden(kit: MeshKit, d: Detail) {
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const flip of [true, false]) {
    const p = (u: number, v: number) => v3(a * (flip ? v : u), 0.4, b * (flip ? u : v)), ring = [p(1.75, 6.2), p(1.75, 20.4), p(16.9, 20.4), p(17.6, 19.7), p(3.6, 5.6)]; kit.material = 'green'; for (let i = 1; i < 4; i++) kit.tri(ring[0], ring[i], ring[i + 1], UP);
    if (d === 2) continue; kit.material = 'stoneOld'; const c = ring.reduce((s, q) => s.add(q), v3(0, 0, 0)).multiplyScalar(0.2); ring.forEach((q, i) => { const e = ring[(i + 1) % 5], out = v3(e.z - q.z, 0, q.x - e.x); if (out.dot(q.clone().sub(c)) < 0) out.negate(); out.normalize(); const m = out.clone().multiplyScalar(0.3), lo = (t: typeof q) => t.clone().setY(0); kit.quad(lo(q).add(m), lo(e).add(m), e.clone().add(m), q.clone().add(m), out); if (!d) kit.quad(q, e, e.clone().add(m), q.clone().add(m), UP); });
  }
}
/** The pillar in the middle: on the postcard of about 1895-1930 and ever after, not yet there when Biel took the court (books-25). The figure on it is for the sculptor. */
function pillar(kit: MeshKit, d: Detail) {
  kit.material = 'stoneOld'; if (d < 2) for (const [h, y0, y1] of [[2.75, 0, 0.36], [2.25, 0.36, 0.72], [1.68, 0.72, 1.08]]) kit.box(0, 0, y0, y1, h, h);
  const q = Math.SQRT2; kit.material = 'stone'; turned(kit, 0, 0, d === 2 ? [[1.3 * q, 0], [0.62 * q, 5.5], [0.4 * q, 10]] : [[1.05 * q, 1.08], [1.05 * q, 1.4], [0.92 * q, 1.52], [0.88 * q, 2.55], [0.98 * q, 2.62], [0.98 * q, 2.76], [0.68 * q, 2.86], [0.68 * q, 3.9], [0.6 * q, 4.05], [0.6 * q, 5.3], [0.8 * q, 5.42], [0.8 * q, 5.6], [0.58 * q, 5.66], [0.58 * q, 5.9], [0.4 * q, 6.25], [0.3 * q, 9.2], [0.44 * q, 9.36], [0.48 * q, 9.85], [0.36 * q, 10.1]], 4, Math.PI / 4);
  if (d) return; for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = facade(kit, nx * 0.68, nz * 0.68, nx, nz); kit.material = 'stoneOld'; band(f, { u: 0, half: 0.44, y0: 3, spring: 3.45, rise: 0.44 }, 0.16, 0.12, 6, true); }
}

export const claraCloister: Builder = (kit: MeshKit, _it: Monument, ground: Ground, d: Detail, year = 2026) => {
  const tiled = year < 1934, top = tiled ? 13.1 : 11.85;
  wing(kit, { box: BOX, eaves: top, rise: 0, roof: 'none', skin: { wall: 'white', trim: 'stone', roof: 'gravel' }, step: 5.9, rows: [] }, ground, d);
  for (const { f, half } of [[0, -B, 0, 1, A], [A, 0, -1, 0, B], [0, B, 0, -1, A], [-A, 0, 1, 0, B]].map(([x, z, nx, nz, half]) => ({ f: facade(kit, x, z, nx, nz), half }))) side(kit, f, half, d, year > 1920); // empty openings on Biel and Massiot, small panes on Novais
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) corner(kit, sx, sz, d, tiled);
  // over the galleries a tiled pent roof just above the balustrade on Biel's view (portugal-771), a bare terrace from the air by 1955-1975 (portugal-400) and on the laser; when it changed is not known
  kit.material = tiled ? 'tile' : 'gravel'; rim(kit, BOX, [-A - 0.2, -B - 0.2, A + 0.2, B + 0.2], top, 11.4);
  kit.material = 'paving'; const g = d ? 0 : DEEP - 0.02; kit.quad(v3(-A - g, 0.04, -B - g), v3(A + g, 0.04, -B - g), v3(A + g, 0.04, B + g), v3(-A - g, 0.04, B + g), UP);
  garden(kit, d); if (year > 1905) pillar(kit, d);
};
export const CLARA_CLOISTER_KINDS: Record<string, Builder> = { claraCloister };
