import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Facade } from '../../src/world3d/landmarks/parts.ts';
import { box, side } from './canoFronts.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { openGround } from './voltaFronts.ts';

// Avenida Fernão de Magalhães, from Rua Padre Estevão Cabral to the car showroom, 2026 (ticket 532): openings and relief of the blocks whose volumes are in
// scripts/town/magalhaes532.mjs. Street View of March 2022, June and September 2026, sizes from the views, +-0.3 m. Dossier: dossiers/today/magalhaes-532
type Hole = ReturnType<Look['holes']>[number];
/** One wall of one tier. Heights are absolute, `u` goes from its left corner, `d` out of it. */
type Wall = { f: Facade; kit: MeshKit; l: number; id: number; /** storeys of this tier */ from: number; to: number; y: (i: number) => number; top: number; foot: number; detail: number; h: House;
  put: (finish: string, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => void };
type Block = { /** the openings before those against a neighbour are left out */ all?: (edge: number, i: number, l: number) => Hole[]; holes: (edge: number, i: number, l: number) => Hole[]; skin?: (w: Wall) => void };

/** `n` equal openings side by side over the wall, `gap` between them. */
const ribbon = (l: number, pitch: number, gap: number, y0: number, y1: number, pane: Hole['pane'] = 'plain', edge = 0, more: Partial<Hole> = {}): Hole[] => {
  const n = Math.max(1, Math.round((l - 2 * edge) / pitch)), p = (l - 2 * edge) / n;
  return p - gap < .3 ? [] : Array.from({ length: n }, (_, i) => ({ u: edge + p * (i + .5) - l / 2, half: (p - gap) / 2, y0, y1, pane, ...(pane === 'plain' || pane === 'dark' ? { own: true } : {}), ...more }));
};
const bays = (l: number, pitch: number) => { const n = Math.max(1, Math.round(l / pitch)); return Array.from({ length: n + 1 }, (_, i) => l * i / n); };
const storeys = (w: Wall, from = w.from) => Array.from({ length: Math.max(0, w.to - from) }, (_, i) => from + i);

/** The row over the gallery: posts of dark stone, a ribbon of panes between two bands of concrete, over them open balconies between thin fins. */
const row = (rear: number, panel: readonly string[]): Block => ({
  holes(edge, i, l) {
    if (edge === 0) return i === 0 ? ribbon(l, 3.45, .5, .3, 2.95) : i === 1 ? ribbon(l, 1.73, .16, .85, 3.2) :
      bays(l, 3.4).slice(1).flatMap((b, k, all) => { const p = all[0], c = b - p / 2 - l / 2, s = k % 2 ? -1 : 1; return [{ u: c - s * p * .24, half: .42, y0: .04, y1: 2.3, pane: 'door', colour: 'doorGreen' }, { u: c + s * p * .16, half: p * .2, y0: .9, y1: 2.3, pane: 'plain' }] as Hole[]; });
    if (edge !== rear) return [];
    return i === 0 ? [] : i === 1 ? ribbon(l, 2.4, .5, .9, 2.4) : ribbon(l, 2.4, .7, .95, 2.35).filter((_, k) => k % 2 === 0);
  },
  skin(w) {
    const { l, id, put, y, top, detail } = w;
    if (id === 0 && !w.from) {
      const deck = y(2);
      for (const u of bays(l, 3.45)) put('graniteDark', Math.max(0, u - .28), Math.min(l, u + .28), w.foot - .2, y(1) - .4, 0, .12);
      put('limeSmoke', 0, l, y(1) - .5, y(1) + .7, 0, .3); put('limeGrey', 0, l, deck - .75, deck + .55, 0, .32);
      if (detail > 1) return;
      for (const u of bays(l, 1.73)) put('white', Math.max(0, u - .08), Math.min(l, u + .08), y(1) + .7, deck - .75, 0, .2);
      if (!detail) for (const u of bays(l, .86).slice(0, -1)) put('limeTan', u + .2, u + .62, deck - .98, deck - .75, 0, .22);
    } else if (id === 0) {
      for (const i of storeys(w)) { put('limeGrey', 0, l, y(i) - .16, y(i) + .04, 0, 1.15); put('limeGrey', 0, l, y(i) + .04, y(i) + .42, 1.05, 1.15); if (detail < 2) { put('iron', 0, l, y(i) + .96, y(i) + 1, 1.08, 1.12); put('iron', 0, l, y(i) + .7, y(i) + .73, 1.08, 1.12); } }
      for (const u of bays(l, 3.4)) put('limeSmoke', Math.max(0, u - .07), Math.min(l, u + .07), y(2), top, 0, 1.15);
      put('limeGrey', 0, l, top - .14, top + .1, 0, 1.3); edge(w, 1.2);
    } else if (id === rear && w.from) {
      const us = bays(l, 2.4), high = (i: number) => (y(i + 1) || top);
      for (const i of storeys(w)) {
        put('limeAsh', 0, l, y(i) - .12, y(i) + .3, 0, .14);
        if (detail > 1) continue;
        for (let k = 1; k < us.length; k += 2) if (us[k + 1]) put(panel[(k >> 1) % panel.length], us[k] + .1, us[k + 1] - .1, y(i) + .3, high(i) - .12, 0, .05);
        if (!detail && panel[0] === 'azulejoUmber') for (let k = 1; k < us.length - 1; k += 2) for (let t = y(i) + .5; t < high(i) - .3; t += .3) put('limeDark', us[k] + .1, us[k + 1] - .1, t, t + .08, .05, .1);
      }
      for (const u of us) put('limeAsh', Math.max(0, u - .07), Math.min(l, u + .07), y(2), top, 0, .16);
      put('limeAsh', 0, l, top - .2, top + .1, 0, .2); edge(w, .1);
    }
  },
});
/** A thin rail round the roof. */
function edge(w: Wall, d: number) { if (w.detail) return; for (const t of [.55, .95]) w.put('lead', 0, w.l, w.top + t, w.top + t + .04, d - .04, d); for (const u of bays(w.l, 2.4)) w.put('lead', Math.max(0, u - .02), Math.min(w.l, u + .02), w.top, w.top + .97, d - .04, d); }

/** A half round light in the plane `d` of a white block. */
function lunette(w: Wall, u: number, y: number, r: number, d: number) {
  const { kit, f, l } = w, n = w.detail ? 5 : 10, at = (i: number, k: number) => f.at(u - l / 2 + Math.cos(Math.PI * i / n) * r * k, y + Math.sin(Math.PI * i / n) * r * k, d);
  kit.material = 'glass';
  for (let i = 0; i < n; i++) kit.tri(f.at(u - l / 2, y, d), at(i, 1), at(i + 1, 1), f.out);
  if (w.detail) return;
  kit.material = 'iron'; for (let i = 0; i < n; i++) kit.beam(at(i, 1), at(i + 1, 1), .06, .05, f.out);
  w.put('iron', u - .03, u + .03, y, y + r, d - .01, d + .03);
}
/** A white slab half a metre out with an arched opening through it, `r` its half width and `crown` its highest point. */
function archway(w: Wall, a: number, b: number, y0: number, y1: number, c: number, r: number, crown: number) {
  const { kit, f, l, put } = w, n = w.detail ? 6 : 12, d = .5, spring = crown - r, at = (x: number, y: number, e = d) => f.at(c - l / 2 + x, y, e), arc = (k: number) => [-Math.cos(Math.PI * k / n) * r, spring + Math.sin(Math.PI * k / n) * r] as const;
  put('white', a, c - r, y0, y1, 0, d); put('white', c + r, b, y0, y1, 0, d);
  kit.material = 'white';
  for (let k = 0; k < n; k++) { const [x0, h0] = arc(k), [x1, h1] = arc(k + 1); kit.quad(at(x0, h0), at(x1, h1), at(x1, y1), at(x0, y1), f.out); kit.quad(at(x0, h0), at(x1, h1), at(x1, h1, 0), at(x0, h0, 0), v3(0, -1, 0)); }
  kit.quad(at(-r, y1), at(r, y1), at(r, y1, 0), at(-r, y1, 0), v3(0, 1, 0));
}
const CORES: Record<number, readonly number[]> = { 0: [8, 32.5] };
/** No. 22 behind, by the view from the garden of March 2022: how high the sills stand over each floor from the third up. */
const SILLS = [0, 0, 1.3, 1.22, 1.14, 1.06, 1];
/** Its stair heads on the back of the avenue wing, their small lights and the wide windows between. */
const STAIRS = [13, 36.55], WIDE = [5.25, 21.05, 28.8, 44.5];
/** Its piers along Rua João Machado, by the views of September 2026: five bays of glass with round bars, two white bays with an arched light, three of plain glass, the way through to the garden. */
const EAST = [.3, 5, 9.8, 14.6, 18.3, 21.9, 25.5, 29.1, 32.6, 36.5, 40.6, 44.3, 48.3, 52.3, 59.5];
/** The way through: along the garden wall, along the street wall. */
const WAY = { garden: [1.86, 8], street: [52.65, 59.15] } as const;
const span = (l: number, a: number, b: number, y0: number, y1: number, pane: Hole['pane'] = 'plain', more: Partial<Hole> = {}): Hole => ({ u: (a + b) / 2 - l / 2, half: (b - a) / 2, y0, y1, pane, own: true, ...more });
function gardenHoles(id: number, i: number, l: number): Hole[] {
  const y0 = SILLS[i] ?? .8;
  if (id === 5 || id === 6) return i < 5 ? [] : ribbon(l, 1.8, .14, y0, y0 + 1.6);
  if (id === 8) {
    if (!i) return Array.from({ length: 13 }, (_, k) => span(l, 1.15 + 3.7 * k, 4.35 + 3.7 * k, .25, 3.35)).filter((o) => o.u + o.half < l / 2 - .2);
    if (i === 1) return ([[.5, 10.5], [15.4, 24.6], [25.4, 34.2], [38.9, 44.2], [44.9, 50]] as const).flatMap(([a, b]) => { const n = Math.round((b - a) / 1.85), p = (b - a) / n; return Array.from({ length: n }, (_, k) => span(l, a + p * k + .05, a + p * (k + 1) - .05, .15, 3.25)); });
    return [...WIDE.flatMap((c) => [span(l, c - 1.97, c - .17, y0, y0 + 1.5), span(l, c + .17, c + 1.97, y0, y0 + 1.5)]), ...STAIRS.flatMap((c) => [span(l, c - 3.8, c - 2.4, y0, y0 + 1.5), span(l, c + 2.4, c + 3.8, y0, y0 + 1.5)])].sort((a, b) => a.u - b.u);
  }
  if (id !== 4) return [];
  const way = span(l, ...WAY.garden, 0, 3.3, 'dark', { through: true });
  if (!i) return [{ ...way, y1: 3.9 }, span(l, 9.4, 10.8, .1, 2.5, 'door', { colour: 'white' }), span(l, 24.4, 25.7, .2, 2.9, 'dark'), span(l, 26.2, 27.4, 1.6, 2.9), span(l, 28.8, 30.8, .2, 2.8), span(l, 32.4, 36.2, .4, 2.7), span(l, 38.3, 39.4, 1.7, 2.9), span(l, 40.5, 41.6, 1.7, 2.9)];
  if (i === 1) return [way, ...[9.6, 13.6, 17.5].map((a) => span(l, a, a + 1.1, 1.3, 2.7)), ...Array.from({ length: 6 }, (_, k) => span(l, 24.5 + 4.03 * k, 27.93 + 4.03 * k, 1, 3.2))];
  return [...[[.05, 2.02], [28, 2.005]].flatMap(([a, p]) => Array.from({ length: 10 }, (_, k) => span(l, a + p * k, a + p * (k + 1) - .46, y0, y0 + 1.6))), ...(i > 4 ? [span(l, 48.7, 50.9, y0, y0 + 1.6)] : [])];
}
/** A round light cut off below its middle, `low` of it kept there. */
function moon(w: Wall, u: number, y: number, r: number, low: number, d: number, finish = 'glass') {
  const { kit, f, l } = w, n = w.detail ? 6 : 14, t = Math.asin(low / r), at = (i: number) => { const a = -t + (Math.PI + 2 * t) * i / n; return f.at(u - l / 2 + Math.cos(a) * r, y + Math.sin(a) * r, d); };
  kit.material = finish; for (let i = 0; i < n; i++) kit.tri(f.at(u - l / 2, y, d), at(i), at(i + 1), f.out);
  kit.tri(f.at(u - l / 2, y, d), at(n), at(0), f.out);
  if (w.detail) return;
  kit.material = 'iron'; for (let i = 0; i < n; i++) kit.beam(at(i), at(i + 1), .06, .05, f.out);
  w.put('iron', u - .03, u + .03, y - low, y + r, d - .01, d + .03);
}
/** A wall of dark green glass between two heights. */
function curtain(w: Wall, a: number, b: number, y0: number, y1: number) {
  w.put('glass', a, b, y0, y1, 0, .05);
  if (w.detail > 1) return;
  const n = Math.max(1, Math.round((b - a) / 1.15)), m = Math.max(1, Math.round((y1 - y0) / 1.6));
  for (let k = 0; k < m; k++) if (k % 2 === 0) w.put('doorGreen', a, b, y0 + (y1 - y0) * k / m, y0 + (y1 - y0) * (k + .8) / m, .05, .07);
  if (!w.detail) for (let k = 0; k <= n; k++) { const u = a + (b - a) * k / n; w.put('ironGreen', Math.max(a, u - .03), Math.min(b, u + .03), y0, y1, .05, .11); }
}
/** The way through under the far wing: high by the garden, lower past its first six metres. */
function wayThrough(w: Wall) {
  const { kit, h, y } = w, ring = h.outline!, on = (k: number, u: number): P => { const [a, b] = [ring[k], ring[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l]; };
  const [a, b] = WAY.garden.map((u) => on(4, u)), [d, c] = WAY.street.map((u) => on(2, u)), low = y(1) - .17, high = y(2) - .2, t = .22, mix = (p: P, q: P): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const e = mix(a, c), g = mix(b, d), at = (p: P, v: number) => v3(p[0], v, p[1]), foot = w.foot - .6, over = v3(b[0] - a[0], 0, b[1] - a[1]), down = v3(0, -1, 0);
  kit.material = 'limeAsh';
  for (const [p, q, head, out] of [[a, e, high, over], [e, c, low, over], [b, g, high, over.clone().negate()], [g, d, low, over.clone().negate()]] as const) kit.quad(at(p, foot), at(q, foot), at(q, head), at(p, head), out);
  kit.quad(at(a, high), at(b, high), at(g, high), at(e, high), down); kit.quad(at(e, low), at(g, low), at(d, low), at(c, low), down);
  kit.material = 'white'; kit.quad(at(e, low), at(g, low), at(g, high), at(e, high), v3(a[0] - e[0], 0, a[1] - e[1]));
}
function garden(w: Wall) {
  const { l, id, put, y, top, detail, kit, f, from, foot } = w, sill = (i: number) => y(i) + SILLS[i];
  if (id === 5 || id === 6) { if (!from) curtain(w, 0, l, foot - .2, y(2)); else if (from === 2) curtain(w, 0, l, y(2), y(5)); else edge(w, .1); return; }
  if (!from) {
    if (id === 4) {
      wayThrough(w); curtain(w, 48.7, l, foot - .2, y(2)); put('sheetGrey', 8.5, 11.8, y(0) + 3.3, y(0) + 3.42, 0, 1.3);
      for (let k = 0; k < 7; k++) { const u = 24.25 + 4.03 * k; put('white', u - .25, u + .25, foot - .2, y(2), 0, .3); if (k > 5) continue;
        put('doorGreen', u + .25, u + 3.78, y(1) - .3, y(1) + 1, 0, .07); if (detail) continue;
        const c = u + 2.015, n = 10, ring = (i: number) => f.at(c - l / 2 + Math.cos(Math.PI * i / n) * 1.4, y(1) + 1 + Math.sin(Math.PI * i / n) * 1.4, .03);
        kit.material = 'iron'; for (let i = 0; i < n; i++) kit.beam(ring(i), ring(i + 1), .1, .07, f.out); put('iron', c - .04, c + .04, y(1) + 1, y(1) + 3.2, -.02, .05); }
    } else if (id === 8) { // the terrace over the shops
      for (let k = 0; k < 14; k++) put('white', .9 + 3.7 * k - .2, Math.min(l, .9 + 3.7 * k + .2), foot - .2, y(1) - .3, 0, .2);
      put('ironGreen', 1.1, l - .5, y(0) + 2.6, y(0) + 3.4, 0, .05); put('limeSmoke', 0, l, y(1) - .4, y(1) + 1, 0, .25);
      if (!detail) for (const t of [1.2, 1.4]) put('lead', 0, l, y(1) + t, y(1) + t + .04, .02, .06);
    }
    return;
  }
  if (from !== 2 || (id !== 4 && id !== 8)) return;
  const high = id === 4 ? 1.6 : 1.5, rails = (a: number, b: number) => { for (const i of storeys(w)) put('iron', a, b, sill(i) + .3, sill(i) + .34, .08, .12); };
  if (id === 4) {
    for (const [a, b] of [[0, 20.5], [27.2, 48.25]]) {
      put('white', a, b, y(2) + .1, sill(2) - .08, 0, .14); put('white', a, b, sill(6) + high + .08, top + .4, 0, .14);
      for (const i of [2, 3, 4, 5]) put('white', a, b, sill(i) + high + .08, sill(i + 1) - .08, 0, .14);
      if (detail < 2) for (const i of storeys(w)) for (const o of gardenHoles(4, i, l)) { const u = o.u + o.half + l / 2; if (u > a && u + .46 < b + .3) put('sheetGrey', u, u + .46, sill(i) - .02, sill(i) + high, 0, .03); }
      if (!detail) rails(a, b);
    }
    // the stair tower: a white slab with one long rounded opening from the third storey to the seventh
    const c = 23.8, r = 1.8, d = .5, head = 47.4, n = detail ? 6 : 14, base = y(2) + .35, lo = sill(2) + high, hi = sill(6);
    for (const i of storeys(w)) { put('glass', c - r, c + r, sill(i), sill(i) + high, 0, .03); if (detail < 2) put('sheetGrey', c - .14, c + .14, sill(i), sill(i) + high, .03, .08); if (!detail) put('iron', c - r, c + r, sill(i) + .3, sill(i) + .34, .2, .24); }
    put('white', 20.5, c - r, base, head, -.3, d); put('white', c + r, 27.2, base, head, -.3, d);
    for (const i of [2, 3, 4, 5]) put('white', c - r, c + r, sill(i) + high, sill(i + 1), 0, d);
    put('white', c - r, c + r, hi + high + .02, head, -.3, .04);
    const arc = (k: number) => { const x = -r + 2 * r * k / n; return [x, high * Math.sqrt(Math.max(0, 1 - (x / r) ** 2))] as const; }, at = (x: number, v: number, e = d) => f.at(c - l / 2 + x, v, e);
    kit.material = 'white';
    for (let k = 0; k < n; k++) { const [x0, h0] = arc(k), [x1, h1] = arc(k + 1);
      kit.quad(at(x0, base), at(x1, base), at(x1, lo - h1), at(x0, lo - h0), f.out); kit.quad(at(x0, hi + h0), at(x1, hi + h1), at(x1, head), at(x0, head), f.out);
      kit.quad(at(x0, lo - h0), at(x1, lo - h1), at(x1, lo - h1, .03), at(x0, lo - h0, .03), v3(0, 1, 0)); kit.quad(at(x0, hi + h0), at(x1, hi + h1), at(x1, hi + h1, .03), at(x0, hi + h0, .03), v3(0, -1, 0)); }
    kit.quad(at(-r, head), at(r, head), at(r, head, 0), at(-r, head, 0), v3(0, 1, 0)); kit.quad(at(-r, base), at(r, base), at(r, base, 0), at(-r, base, 0), v3(0, -1, 0));
    curtain(w, 48.25, l, y(2), y(5));
  } else {
    for (const c of STAIRS) {
      put('white', c - 2.15, c + 2.15, y(2) + .35, top + .5, -.3, .4); put('white', c - 2.15, c + 2.15, y(1), y(2) + .35, -.1, .2);
      for (const i of storeys(w)) moon(w, c, sill(i) + .42, 1, .4, .42);
      for (const s of [-.9, .9]) moon(w, c + s, y(1) + 2.9, .58, 0, .22, 'ironGreen');
    }
    put('ironGreen', .5, 10.5, y(1) + 1.8, y(1) + 3.25, .1, .15); for (const [a, b] of [[15.4, 24.6], [25.4, 34.2], [38.9, 44.2], [44.9, 50]]) put('ironGreen', a, b, y(1) + 1.8, y(1) + 3.25, .1, .15);
    if (detail < 2) for (const i of storeys(w)) for (const c of WIDE) { put('sheetGrey', c - .17, c + .17, sill(i), sill(i) + high, 0, .05); if (!detail) put('iron', c - 2.05, c + 2.05, sill(i) + .2, sill(i) + .25, .1, .15); }
  }
  edge(w, .1);
}
/** The hotel over the street behind: blue glass in a white frame each side of a blue stair tower; the old balconies go on before it. */
function hotel(w: Wall) {
  const { l, put, y, top, detail } = w, lo = y(2) + .9, hi = y(7) - .2;
  for (const i of storeys(w)) put('white', 0, 11.9, y(i) - .2, y(i) + .85, 0, 1.1);
  for (const [a, b] of [[11.9, 12.4], [30.9, 32.5], [38, 39.5], [l - .3, l]]) put('white', a, b, y(2), hi, 0, .4);
  for (const [a, b] of [[11.9, 32.5], [38, l]]) { put('white', a, b, hi, top + 1.5, -.3, .4); put('white', a, b, y(2), lo, 0, .4); }
  put('cobalt', 32.5, 38, y(2), 47.6, -.3, .2);
  const rows = 9, p = (hi - lo) / rows;
  for (const [a, b, d, from] of [[12.4, 30.9, .1, 0], [39.5, l - .3, .1, 0], [33.4, 37.1, .22, 0]] as const) {
    put('glass', a, b, lo, hi, 0, d + .02);
    for (let k = from; k < rows; k += 2) put('cobalt', a, b, lo + p * k, lo + p * (k + .9), d + .02, d + .04);
    if (detail > 1) continue;
    for (let k = 1; k < rows; k++) put('iron', a, b, lo + p * k - .03, lo + p * k + .03, d + .02, d + .07);
    if (!detail) { const n = Math.round((b - a) / 1.24); for (let k = 1; k < n; k++) { const u = a + (b - a) * k / n; put('iron', u - .025, u + .025, lo, hi, d + .02, d + .07); } }
  }
}
/** No. 22 to the avenue: leaning white piers and green glass with round bars below; over the deck green glazed bays beside white stair towers with half round lights, white balconies between. */
const portela: Block = {
  holes(id, i, l) {
    if (id > 3) return gardenHoles(id, i, l);
    if (id === 2 && i < 2) return i ? [] : [span(l, ...WAY.street, 0, 3.9, 'dark', { through: true })]; // the glass of this wall is laid on by the skin: a low stall stands before it
    if (id === 0 || id === 1 || id === 2) {
      if (i < 2) return ribbon(l, 5.4, .8, i ? 1.15 : .3, i ? 3 : 3.3);
      if (i < 5 && (id === 1 && l < 25 || id === 0 && l > 60)) return ribbon(l, 3.3, 1.1, .9, 2.3).filter((o) => { const u = o.u + l / 2; return id === 1 ? u > 21 : u < l - 21 && !CORES[0].some((c) => Math.abs(u - c) < 6.2); }); // behind the white block with the round windows
      if (id === 1 || i > 6) return ribbon(l, 1.75, .14, .9, 2.35);
      return ribbon(l, 3.3, 1.1, .9, 2.3).filter((o) => id === 2 ? o.u + o.half + l / 2 < 11.8 : !(CORES[id] ?? []).some((c) => Math.abs(o.u + l / 2 - c) < 6.2));
    }
    return [];
  },
  skin(w) {
    const { l, id, put, y, top, detail, kit, f } = w;
    if (id > 3) garden(w);
    if (id > 2 || id < 0) return;
    if (!w.from) {
      const deck = y(2), us = id === 2 ? EAST : bays(l, 5.4);
      put('limeAsh', 0, id === 2 ? 14.3 : l, deck - 1, deck + .75, 0, .7);
      if (id === 2) { put('white', 14.3, l, deck - .9, deck + 1.3, 0, .7); put('glassFrost', 14.3, l, deck + 1.3, deck + 1.9, .62, .65); for (const [k, u] of EAST.entries()) { const v = EAST[k + 1]; if (!v) break; if (k < 13) put('glass', u + .3, v - .3, y(0) + .3, y(0) + 3.3, 0, .03); if (k < 8 || k > 9) put('glass', u + .3, v - .3, y(1) + (k === 13 ? .3 : 1.1), deck - .9, 0, .03); } }
      for (const [k, u] of us.entries()) {
        put('white', Math.max(0, u - .32), Math.min(l, u + .32), w.foot - .2, deck - .9, 0, .55);
        const v = us[k + 1]; if (!v) continue;
        const c = (u + v) / 2;
        if (id === 2 && k > 7) {
          if (k < 10) { put('white', u + .3, v - .3, y(1) - .3, deck - .9, 0, .5); put('glass', c - .9, c + .9, y(1) + .5, y(1) + 1.5, .5, .52); lunette(w, c, y(1) + 1.5, .9, .52); }
          else if (k < 13) put('sheetGrey', u + .3, v - .3, y(1) - .3, y(1) + .2, 0, .08);
          else if (!detail) { kit.material = 'iron'; const n = 6, at = (i: number) => f.at(u + .4 + (v - u - .8) * i / n - l / 2, i % 2 ? deck - 1 : y(1) + .35, .1); for (let i = 0; i < n; i++) kit.beam(at(i), at(i + 1), .1, .1, f.out); }
          continue;
        }
        const arched = id === 0 && k % 5 === 2;
        if (arched) archway(w, u + .3, v - .3, y(1) - .3, deck - .9, c, 1.15, deck - 1.35);
        put('doorGreen', arched ? c - 1.15 : u + .32, arched ? c + 1.15 : v - .32, y(1) - .35, y(1) + 1.1, 0, .06);
        if (detail) continue;
        kit.material = 'iron'; const n = 16, r = .95, at = (i: number) => f.at(c - l / 2 + Math.cos(2 * Math.PI * i / n) * r, y(1) + 2.05 + Math.sin(2 * Math.PI * i / n) * r, .02);
        for (let i = 0; i < n; i++) kit.beam(at(i), at(i + 1), .09, .06, f.out);
        put('iron', c - .04, c + .04, y(1) + 1.1, y(1) + 3, -.02, .05);
      }
      return;
    }
    if (id === 2 && w.from === 2) { hotel(w); return; }
    const cores = w.from === 2 ? CORES[id] ?? [] : [];
    for (const c of cores) {
      put('white', c - 2.2, c + 2.2, w.y(2) - .5, top + 2.8 - (w.top > 50 ? 9 : 0), 0, 1.5);
      for (const i of [2, 3, 4, 5, 6]) lunette(w, c, y(i) + .9, 1, 1.52);
      for (const s of [-1, 1]) {
        const a = c + s * 3.9 - 1.7, b = a + 3.4, high = y(7) || top;
        put('glass', a, b, y(2) - .3, high + .6, 0, 1.2);
        if (detail > 1) continue;
        for (let u = a; u <= b + .01; u += 3.4 / 4) put('doorGreen', u - .05, u + .05, y(2) - .3, high + .6, 1.2, 1.27);
        for (let t = y(2) - .3; t < high + .6; t += 1.06) { put('doorGreen', a, b, t, t + .09, 1.2, 1.26); }
        for (const i of [2, 3, 4, 5, 6]) put('shutter', a, b, y(i) - .3, y(i) + .7, 1.2, 1.24);
      }
    }
    let from = 0;
    for (const c of [...cores, l + 5.6]) { const a = from, b = Math.min(l, c - 5.6); if (b - a > .5) for (const i of storeys(w)) { put('white', a, b, y(i) - .2, y(i) + .85, 0, 1.1); } from = c + 5.6; }
    // at the corner a white block with one round window to each street, green glass beside it
    if (w.from === 2 && (id === 1 && l < 25 || id === 0 && l > 60)) {
      const [a, b] = id ? [0, 11] : [l - 11, l], [p, q] = id ? [11, l - .2] : [l - 20.5, l - 11];
      put('white', a, b, y(2) - .6, y(5) + .9, 0, 1.6); put('glass', p, q, y(2) - .3, y(5) + .6, 0, 1.2);
      if (detail < 2) { for (const u of bays(q - p, 1.6)) put('doorGreen', p + Math.min(u, q - p - .08), p + Math.min(u, q - p - .08) + .08, y(2) - .3, y(5) + .6, 1.2, 1.27); for (const i of [2, 3, 4, 5]) put('shutter', p, q, y(i) - .3, y(i) + .6, 1.2, 1.24); }
      for (const c of [(a + b) / 2]) {
        const n = detail ? 10 : 24, r = 2.3, m = (y(2) + y(5)) / 2 + .3, at = (i: number, d: number) => f.at(c - l / 2 + Math.cos(2 * Math.PI * i / n) * r, m + Math.sin(2 * Math.PI * i / n) * r, d);
        kit.material = 'glass'; for (let i = 0; i < n; i++) kit.tri(f.at(c - l / 2, m, 1.62), at(i, 1.62), at(i + 1, 1.62), f.out);
        put('white', c - r - .1, c + r + .1, m - .55, m + .3, 1.6, 2.1);
        if (!detail) for (const u of [-1.2, 0, 1.2]) put('iron', c + u - .04, c + u + .04, m - 1.9, m + 1.9, 1.6, 1.66);
      }
    }
    if (w.to < 10 || w.from === 7) edge(w, .1);
  },
};

/** No. 145: a white wing on columns, one long band of panes behind level louvres. */
const health: Block = {
  holes: (id, i, l) => id === 0 && i === 0 ? ribbon(l, 3.38, .55, .3, 3.2, 'dark') : id === 0 && i === 1 ? ribbon(l, 1.69, .35, 1.1, 2.6) :
    id === 2 && i === 0 ? [{ u: 0, half: 1.6, y0: .05, y1: 2.6, pane: 'plain' }] : id === 0 ? l < 14 ? [{ u: 7.8 - l / 2, half: .8, y0: .9, y1: 2.1, pane: 'plain' }] : i === 3 ? [] : [{ u: l * .3, half: 2.6, y0: .9, y1: 2, pane: 'plain', own: true }] : id === 4 && i > 1 ? ribbon(l, 3.6, 2.2, .9, 2.2) : [],
  skin(w) {
    const { l, id, put, y, detail } = w;
    if (w.from) { put('limeOld', 0, l, w.top - .1, w.top + .35, -.2, .06); return; }
    if (id === 0) {
      put('limeOld', 0, l, y(2) - .1, y(2) + .5, -.2, .05);
      if (detail < 2) for (let t = y(1) + 1.05; t < y(1) + 2.7; t += .4) put('sheetGrey', .3, l - .3, t, t + .1, .1, .2);
      if (!detail) for (const u of bays(l, 6.8).slice(1, -1)) put('lead', u - .05, u + .05, w.foot, y(2) + .2, .05, .15);
    }
    // the low porch over the way in stands between the wing and the row
    if (id === 2) { put('limeOld', 0, l, y(1) - .2, y(1) + .75, 0, 7.4); }
  },
};
/** No. 156: open parapets of concrete with a dark red line under each, panes and red wall behind them. */
const offices: Block = {
  holes: (id, i, l) => i === 0 ? id === 3 ? [] : ribbon(l, 3.8, .5, .3, 3.1) : id === 3 && i < 4 ? [] : i === 8 ? [] : ribbon(l, 1.9, .35, 1.05, 2.5, 'plain', .3),
  skin(w) {
    const { l, id, put, y, top } = w;
    if (w.from) return;
    for (const i of storeys(w, id === 3 ? 4 : 1)) { put('limeSmoke', -.9, l + .9, y(i) - .1, y(i) + .95, .8, .95); put('limeSmoke', 0, l, y(i) - .1, y(i) + .05, 0, .8); put('wine', -.8, l + .8, y(i) - .32, y(i) - .1, .55, .85); }
    put('limeSmoke', -.9, l + .9, top - .25, top + .55, .8, .95); put('limeSmoke', 0, l, top - .25, top - .1, 0, .8);
    if (id < 2) for (const u of bays(l, 7.6)) put('limeDark', Math.max(0, u - .3), Math.min(l, u + .3), w.foot - .2, y(1), 0, .25);
  },
};
/** Nos. 725 and 412: shops behind dark posts, two ribbons of panes. No. 412 has grey louvres tilted out over them. */
const twins = (louvres: boolean): Block => ({
  holes: (id, i, l) => id !== 0 && id !== (louvres ? 2 : 4) ? [] : i === 0 ? id ? [] : ribbon(l, 3.3, .5, .3, 2.9) : ribbon(l, 1.72, .14, .95, 2.45, 'plain', id ? .5 : .2),
  skin({ l, id, put, y, top, foot, detail, kit, f }) {
    if (id !== 0) return;
    for (const u of bays(l, 3.3)) put('graniteDark', Math.max(0, u - .25), Math.min(l, u + .25), foot - .2, y(1) - .35, 0, .12);
    put('limeOld', 0, l, y(1) - .45, y(1) + .85, 0, .14); put('limeOld', 0, l, top - .7, top + .5, -.2, .14);
    if (detail > 1) return;
    for (const i of [1, 2]) put('iron', 0, l, y(i) + 1.12, y(i) + 1.16, .1, .14);
    if (!louvres) return;
    for (const i of [1, 2]) for (const u of bays(l, 3.4).slice(0, -1)) {
      const v = u + l / (bays(l, 3.4).length - 1), n = detail ? 3 : 7; kit.material = 'sheetGrey';
      for (let j = 0; j < n; j++) { const t = j / (n - 1), d = .95 - .8 * t, h = y(i) + 2.35 + .6 * t; kit.beam(f.at(u + .15 - l / 2, h, d), f.at(v - .15 - l / 2, h, d), .1, .03, v3(0, 1, 0)); }
    }
    for (const u of bays(l, 3.4)) put('white', Math.max(0, u - .05), Math.min(l, u + .05), y(1) - .3, top + .1, .14, .26);
  },
});
/** No. 415: concrete ribs from the pavement to the roof, panes between them. */
const ribs: Block = {
  holes: (id, i, l) => id === 0 ? i === 0 ? ribbon(l, 4.9, .6, .3, 3) : ribbon(l, 2.45, .5, .8, 2.6) : id === 4 ? i ? ribbon(l, 3.2, 1.7, .9, 2.3) : [] : [],
  skin({ l, id, put, y, top, foot, from, to, detail }) {
    if (id !== 0) return;
    for (const [k, u] of bays(l, 2.45).entries()) if (from || k % 2 === 0) put('limeGrey', Math.max(0, u - .16), Math.min(l, u + .16), from ? y(from) : foot - .2, top + .5, 0, .75); else put('limeGrey', u - .16, u + .16, y(1), top + .5, 0, .75);
    for (let i = Math.max(1, from); i < to; i++) put('graniteDark', 0, l, y(i) - .3, y(i) + .7, 0, detail ? .06 : .08);
    put('limeGrey', 0, l, top - .2, top + .5, -.2, .3);
  },
};
/** No. 1041: red brick with small paired windows over two storeys of glass behind leaning concrete props. */
const brick: Block = {
  holes: (id, i, l) => id === 3 ? [] : i < 2 ? id === 0 ? ribbon(l, 4, .7, i ? .3 : .31, i ? 2.7 : 3.1) : i ? ribbon(l, 4, 2.6, .9, 2.2) : [] :
    ribbon(l, id === 1 ? 4.3 : 3.45, .1, .8, 2).flatMap((o) => [-.62, .62].map((d) => ({ ...o, u: o.u + d, half: .48, pane: 'casement' as const }))),
  skin({ l, id, put, y, foot, detail, kit, f }) {
    if (id === 0) {
      put('limeGrey', 0, l, y(2) - .75, y(2) + .15, 0, .7); put('limeGrey', 0, l, y(1) - .2, y(1) + .25, 0, .15);
      kit.material = 'limeGrey';
      for (const u of bays(l, 4)) { const c = Math.min(l - .2, Math.max(.2, u)) - l / 2; kit.beam(f.at(c, foot - .1, .15), f.at(c, y(2) - .4, .6), .4, .3, f.out); }
    }
    if (id !== 3 && detail < 2) for (let i = 3; i < 8; i++) put('limeGrey', 0, l, y(i) - .08, y(i) + .06, 0, .05);
  },
};
/** Nos. 212, 215 and 219: three towers of tan panels with a pale yellow band at every floor, balconies sunk in the middle of the ends. */
/** Where a lower house stands against a wall: from, to along it, storeys covered. */
type Against = Record<number, readonly [number, number, number]>;
const tower = (against: Against): Block => { const shut = (id: number, i: number, a: number, b: number) => { const v = against[id]; return !!v && i < v[2] && b > v[0] - .2 && a < v[1] + .2; };
  return {
  holes(id, i, l) { return this.all!(id, i, l).filter((o) => !shut(id, i, o.u + l / 2 - o.half, o.u + l / 2 + o.half)); },
  all(id, i, l) {
    if (l < 1.6) return [];
    if (i === 0) return l > 6 ? ribbon(l, 4, .6, .3, 3) : [];
    if (l > 20) return ribbon(l, 3.3, 2.1, .95, 2.25, 'casement').map((o, k) => k % 4 === 1 ? { ...o, half: .85, y0: .06, pane: 'loggia' as const } : o);
    return l > 6 ? [{ u: 0, half: Math.min(2, l / 4), y0: .06, y1: 2.35, pane: 'loggia' }] : l > 3 ? [{ u: 0, half: .6, y0: .95, y1: 2.25, pane: 'casement' }] : [];
  },
  skin({ l, id, put, y, top, to, detail }) {
    for (let i = 1; i < to; i++) {
      put('limeButter', 0, l, y(i) - .32, y(i) + .3, 0, .1);
      if (detail > 1) continue;
      if (l > 20) { for (const [k, o] of ribbon(l, 3.3, 2.1, 1, 2).entries()) if (k % 4 === 1) { const c = o.u + l / 2; if (shut(id, i, c - 1.5, c + 1.5)) continue; put('limeButter', c - 1.5, c + 1.5, y(i) - .15, y(i), 0, .95); put('limeButter', c - 1.5, c + 1.5, y(i), y(i) + .95, .85, .95); } }
      else if (l > 6 && !shut(id, i, 0, l)) put('limeButter', l / 2 - 2.2, l / 2 + 2.2, y(i), y(i) + .95, 0, .1);
    }
    put('limeButter', 0, l, top - .4, top + .75, -.15, .1);
  },
}; };
/** No. 390: white bands and two ribbons of panes over shops, its sides blind. */
const corner: Block = {
  holes: (id, i, l) => id === 0 ? i === 0 ? ribbon(l, 4, .6, .3, 3) : ribbon(l, 1.85, .2, 1, 2.6, 'plain', .5) : id === 4 && i ? ribbon(l, 3.4, 1.8, 1, 2.4) : [],
  skin({ l, id, put, y, top }) {
    if (id !== 0) return;
    put('white', 0, l, y(1) - .5, y(1) + .9, 0, .12); put('white', 0, l, y(2) - .75, y(2) + .9, 0, .12); put('white', 0, l, top - .85, top + .6, -.2, .12);
  },
};

type Span = readonly [a: number, b: number, y0: number, y1: number, pane?: Hole['pane']];
const cuts = (l: number, spans: readonly Span[], more: Partial<Hole> = {}): Hole[] => spans.map(([a, b, y0, y1, pane = 'casement']) => ({ u: (a + b) / 2 - l / 2, half: (b - a) / 2, y0, y1, pane, own: true, ...more }));
/** No. 33. `u` of the middle of a stepped gable on each street wall; the avenue bends inside its gable, so edge 3 begins with the rest of it. */
const GABLE: Record<number, number> = { 0: 17.3, 2: 30.3, 3: 30.3 - 34.42, 5: 20 };
const HALF = 16, NARROW = 12;
const half = (id: number) => id === 2 || id === 3 ? HALF : NARROW;
/** The plain bays beside the gable, from and to. */
const wings = (id: number, l: number): [number, number][] => { const c = GABLE[id], h = half(id), out: [number, number][] = []; for (const [a, b] of [[0, c - h], [c + h, l]]) if (b - a > 4) { const n = Math.max(1, Math.round((b - a) / 13)); for (let i = 0; i < n; i++) out.push([a + (b - a) * i / n, a + (b - a) * (i + 1) / n]); } return out; };
const showroom: Block = {
  holes(id, i, l) {
    if (id === 1 || id === 4) return cuts(l, [[.3, l - .3, i ? .75 : .3, i ? 2.7 : 6.1, i ? 'casement' : 'plain']]);
    const c = GABLE[id]; if (c === undefined) return [];
    const k = half(id) / HALF, own: Span[] = [[-2.9, 2.9, i ? .9 : .3, i ? 4.4 : 6.6], [-11.4 - 2, -11.4 + 2, i ? .9 : .3, i ? 4.2 : 6.4], [11.4 - 2, 11.4 + 2, i ? .9 : .3, i ? 4.2 : 6.4]];
    const gable = own.map(([a, b, y0, y1]): Span => [c + a * k, c + b * k, y0, y1, i ? 'casement' : 'plain']).filter(([a, b]) => a > .2 && b < l - .2);
    const plain = wings(id, l).flatMap(([a, b]): Span[] => { const n = i ? 5 : 4, p = (b - a - 2.4) / n; return Array.from({ length: n }, (_, j) => [a + 1.2 + p * j + (i ? .25 : .12), a + 1.2 + p * (j + 1) - (i ? .25 : .12), i ? .7 : .3, i ? 2.7 : 6.1, i ? 'casement' : 'plain']); });
    return cuts(l, [...gable, ...plain].sort((a, b) => a[0] - b[0]));
  },
  skin({ l, id, put, y, top, foot, detail }) {
    if (id === 6) return;
    const grey = 'panelPale';
    put(grey, 0, l, top - .9, top - .55, 0, .28); put(grey, 0, l, top - .55, top + .9, -.3, .42); put(grey, 0, l, top + .9, top + 1.05, -.35, .5);
    const c = GABLE[id]; if (c === undefined) return;
    const h = half(id), k = h / HALF, on = (a: number, b: number, y0: number, y1: number, d0: number, d1: number, finish = grey) => { const p = Math.max(0, c + a * k), q = Math.min(l, c + b * k); if (q - p > .05) put(finish, p, q, y0, y1, d0, d1); };
    // three steps up to the middle, a cornice under them, pilasters in pairs between the openings
    on(-HALF, HALF, top - .4, top + 2, -.5, .45); on(-HALF, HALF, top + 1.35, top + 1.6, .45, .65); on(-10.5, 10.5, top + 2, top + 3, -.5, .35); on(-4.6, 4.6, top - .6, top + 5, -.5, .65); on(-3.2, 3.2, top + .6, top + 4.4, .65, .7, 'limeHotel');
    for (const [a, b] of [[-HALF, -13.6], [-9.2, -3.1], [3.1, 9.2], [13.6, HALF]]) on(a, b, foot - .2, top - .4, 0, .25);
    if (detail < 2) for (const s of [-1, 1]) for (const u of [4.6, 6.8, 14.8]) on(s * u - .7, s * u + .7, foot + 2, top - .9, .25, .42);
    for (const [a, b] of wings(id, l)) {
      for (const u of [a, b]) put(grey, Math.max(0, u - .45), Math.min(l, u + .45), foot - .2, top - .9, 0, .2);
      if (detail < 2) for (let j = 1; j < 4; j++) put('graniteDark', a + 1.2 + (b - a - 2.4) * j / 4 - .12, a + 1.2 + (b - a - 2.4) * j / 4 + .12, foot, y(0) + 6.1, 0, .12);
    }
  },
};

/** A plain white breast of a balcony or a slab before the wall. */
const balcony = (w: Wall, a: number, b: number, i: number, out = .9) => { w.put('white', a, b, w.y(i) - .15, w.y(i) + .75, out - .12, out); w.put('white', a, b, w.y(i) - .15, w.y(i), 0, out); for (const u of [a, b - .12]) w.put('white', u, u + .12, w.y(i), w.y(i) + .75, 0, out - .12); };
/** The round corner of a house: posts from the first balcony to a ring over the roof, round balconies between. `ring`: the height of its top, `back`: how far its middle stands behind the wall. */
function drum(w: Wall, r: number, ring: number, back: number) {
  const { kit, f } = w, n = w.detail ? 8 : 16, m = f.at(0, 0, -back), up = v3(0, 1, 0);
  const at = (i: number, k: number, y: number) => f.at(Math.cos(Math.PI * i / n) * k, y, -back + Math.sin(Math.PI * i / n) * k), out = (i: number) => at(i + .5, 1, 0).sub(m).setY(0);
  const band = (finish: string, k0: number, k1: number, y0: number, y1: number) => {
    kit.material = finish;
    for (let i = 0; i < n; i++) {
      kit.quad(at(i + 1, k1, y0), at(i, k1, y0), at(i, k1, y1), at(i + 1, k1, y1), out(i)); kit.quad(at(i, k0, y0), at(i + 1, k0, y0), at(i + 1, k0, y1), at(i, k0, y1), out(i).negate());
      kit.quad(at(i, k0, y1), at(i, k1, y1), at(i + 1, k1, y1), at(i + 1, k0, y1), up); kit.quad(at(i, k0, y0), at(i, k1, y0), at(i + 1, k1, y0), at(i + 1, k0, y0), up.clone().negate());
    }
  };
  // the two flat ends of each half ring, behind the walls
  const ends = (k0: number, k1: number, y0: number, y1: number) => { for (const i of [0, n]) { const back = f.at(0, 0, -1).sub(f.at(0, 0, 0)), q = [at(i, k0, y0), at(i, k1, y0), at(i, k1, y1), at(i, k0, y1)] as const; if (i) kit.quad(q[0], q[3], q[2], q[1], back); else kit.quad(...q, back); } };
  for (const i of [1, 2]) { ends(.1, r, w.y(i) - .18, w.y(i)); ends(r - .14, r, w.y(i), w.y(i) + .8); }
  ends(.1, r - .15, ring - .3, ring);
  for (const i of [1, 2]) { band('white', .1, r, w.y(i) - .18, w.y(i)); band('white', r - .14, r, w.y(i), w.y(i) + .8); }
  band('white', .1, r - .15, ring - .3, ring);
  kit.material = 'white';
  for (const i of [n * .12, n * .37, n * .63, n * .88]) kit.beam(at(i, r - .4, w.y(1)), at(i, r - .4, ring - .3), .3, .3, out(i));
}
/** Nos. 1327 and 931: windows with white sills, balconies with plain white breasts, round corners. */
const roundPink: Block = {
  holes: (id, i, l) => id === 1 ? i === 0 ? cuts(l, [[.6, 2.7, .2, 3.1, 'plain'], [3.3, 5.6, .6, 3.1, 'plain'], [6.2, 8.4, .6, 3.1, 'plain'], [9, 12.2, .2, 3.1, 'plain'], [13.6, 15.2, .1, 2.9, 'door']], { colour: 'timberWorn' })
      : cuts(l, [[.7, 1.8, .1, 2.4, 'plain'], [3.2, 4.6, .95, 2.4], [6, 7.4, .95, 2.4], [8.6, 10, .95, 2.4], [11.4, 13.5, .1, 2.4], [14.5, 15.8, .95, 2.4]])
    : id === 0 || id === 11 ? l < 1.2 ? [] : cuts(l, [[.2, l - .2, i ? .1 : .2, i ? 2.4 : 3.1, i ? 'casement' : 'plain']])
    : id === 10 ? i ? cuts(l, [[1.2, 2.5, .95, 2.4], [4, 5.3, .95, 2.4], [7.4, 8.8, .1, 2.4]]) : cuts(l, [[1.2, 3.4, .6, 3.1, 'plain'], [4.2, 6.4, .6, 3.1, 'plain'], [7, 9.6, .6, 3.1, 'plain']]) : [],
  skin(w) {
    const { l, id, put, y, top } = w;
    if (id === 1 || id === 10) {
      put('graniteDark', 0, l, w.foot - .2, w.foot + .35, 0, .06); put('pink', 0, l, top - .3, top + .75, -.25, .4); put('white', 0, l, top + .75, top + .87, -.3, .48);
      if (!w.detail) for (const i of [1, 2]) for (const u of id === 1 ? [3.9, 6.7, 9.3, 15.15] : [1.85, 4.65]) put('white', u - .85, u + .85, y(i) + .8, y(i) + .95, 0, .18);
    }
    if (id === 1) { for (const i of [1, 2]) balcony(w, 10.6, 14.2, i); for (const u of [10.9, 13.6]) put('white', u - .2, u + .3, y(1), top + 1.2, 0, .5); put('white', 10.4, 14.3, top + 1, top + 1.2, -.4, .7); put('pink', 13.9, 16, top + .8, top + 1.9, -1.6, 0); }
    if (id === 0) drum(w, 2.75, top + 1.6, 1.3);
  },
};
/** A painted band that stops at the openings it meets, so that it does not run over doors and panes. */
function clear(w: Wall, block: Block, finish: string, y0: number, y1: number) {
  const cut = storeys(w, 0).flatMap((i) => block.holes(w.id, i, w.l).map((o) => ({ a: o.u + w.l / 2 - o.half - .06, b: o.u + w.l / 2 + o.half + .06, y0: w.y(i) + o.y0 - .06, y1: w.y(i) + o.y1 + .06 }))).filter((o) => o.y1 > y0 && o.y0 < y1);
  const at = [0, w.l, ...cut.flatMap((o) => [o.a, o.b])].filter((u) => u >= 0 && u <= w.l).sort((p, q) => p - q);
  for (let k = 0; k + 1 < at.length; k++) {
    const m = (at[k] + at[k + 1]) / 2, here = cut.filter((o) => o.a < m && o.b > m).sort((p, q) => p.y0 - q.y0); let from = y0;
    for (const o of here) { if (o.y0 - from > .02) w.put(finish, at[k], at[k + 1], from, o.y0, 0, .05); from = Math.max(from, o.y1); }
    if (y1 - from > .02) w.put(finish, at[k], at[k + 1], from, y1, 0, .05);
  }
}
const roundYellow: Block = {
  holes: (id, i, l) => id === 0 ? i === 0 ? cuts(l, [[.5, 2, .1, 2.5, 'dark'], [2.7, 5.1, .1, 2.5, 'dark'], [6.2, 7.8, .5, 2.6, 'plain'], [8.6, 10, .5, 2.6, 'plain'], [11, 14.9, .2, 2.9, 'plain']])
      : cuts(l, [[.6, 1.9, .95, 2.4], [3.6, 5.2, .1, 2.4], [6.2, 7.4, .95, 2.4], [8.1, 9.4, .95, 2.4], [11, 12.9, .1, 2.4]])
    : id === 1 || id === 2 ? l < 1.2 ? [] : cuts(l, [[.55, l - .55, i ? .1 : .2, i ? 2.4 : 2.9, i ? 'casement' : 'plain']])
    : id === 3 ? i ? cuts(l, [[1.2, 2.5, .95, 2.4], [4, 5.4, .95, 2.4], [7.4, 9.4, .7, 2.4]]) : cuts(l, [[.8, 2.2, .7, 2.7, 'plain'], [3.2, 4.9, .1, 2.6, 'door'], [6.7, 9.2, .6, 2.8, 'plain'], [10.4, 12.9, .5, 2.8, 'plain']], { colour: 'sheetGrey' }) : [],
  skin(w) {
    const { l, id, put, y, top } = w;
    if (id === 0 || id === 3) {
      const b = id === 3 ? Math.min(l, 10.2) : l;
      clear(w, roundYellow, 'pink', w.foot - .2, w.foot + .7); clear(w, roundYellow, 'pink', y(1) - 1.1, y(1) + .7); put('limeButter', 0, b, y(2) + .15, y(2) + .35, 0, .12); put('limeButter', 0, b, top - .3, top + .6, -.25, .4); put('limeTan', 0, b, top + .6, top + .74, -.3, .48);
      if (!w.detail) for (const i of [1, 2]) for (const u of id === 0 ? [1.25, 6.8, 8.75] : [1.85, 4.7]) put('white', u - .8, u + .8, y(i) + .82, y(i) + .95, 0, .16);
    }
    if (id === 0) { for (const i of [1, 2]) { balcony(w, 2.8, 6, i); balcony(w, 10, 14.4, i); } for (const u of [2.8, 9.9]) put('limeTan', u, u + 4.2, top + .55, top + 1.05, -.6, .5); }
    if (id === 1) drum(w, 2.6, top + 1.5, 1.3);
  },
};
/** No. 494, a store of two storeys. To Rua do Arnado (edge 3): three bays, gates on the sides and a tall door in the middle, boarded windows over them,
 *  the middle bay of cement carried up into an attic with a round opening. To the avenue and over the hoarding two small windows in stone frames each. Off Street View of June and September 2026. */
const STORE = { bays: [[.95, 3.2], [6.03, 7.72], [10.62, 12.86]], over: [[1.03, 3.13], [5.78, 7.84], [10.55, 12.86]], middle: [4.45, 9.2], attic: [4, 10], eye: [7.02, 32.78, .62, 1.15] } as const;
const SMALL: Record<number, readonly (readonly [number, number])[]> = { 0: [[5.05, 6.3], [23.75, 24.95]], 1: [[5, 6.25], [8.4, 9.6]] };
const old: Block = {
  holes: (id, i, l) => id === 3 ? cuts(l, (i ? STORE.over : STORE.bays).map(([a, b]) => i ? [a, b, 1, 3.4, 'dark'] : [a, b, 0, 3.7, 'dark']), i ? {} : { surveyedEntry: true, raisedEntry: true }) : i === 1 && SMALL[id] ? cuts(l, SMALL[id].map(([a, b]) => [a, b, 1.65, 3.85])) : [],
  skin({ f, kit, l, id, put, y, top, detail }) {
    if (id !== 3) {
      put('stone', 0, .45, y(0) - .8, top - .1, 0, .05); put('stone', l - .45, l, y(0) - .8, top - .1, 0, .05); put('stone', 0, l, top - .3, top - .05, 0, .16);
      for (const [a, b] of SMALL[id] ?? []) { const s = y(1) + 1.65, t = y(1) + 3.85; for (const [p, q, v, w] of [[a - .2, a, s, t], [b, b + .2, s, t], [a - .2, b + .2, t, t + .22], [a - .25, b + .25, s - .2, s]]) put('stone', p, q, v, w, 0, .06); }
      return;
    }
    const low = y(0) - .8, [m0, m1] = STORE.middle, [a0, a1] = STORE.attic, [eu, ey, r, R] = STORE.eye;
    for (const [a, b] of [[0, .72], [3.42, 5.83], [7.92, 10.4], [13.08, l]]) put('limeGrey', a, b, low, y(0) + .75, 0, .035);
    for (const [a, b] of [[-.06, .4], [l - .4, l + .06]]) put('limeFaint', a, b, y(0) + .75, top - .7, 0, .04);
    // gates of green boards under a light, with a rose frame; the middle door is glazed above
    for (const [k, [a, b]] of STORE.bays.entries()) {
      const s = y(0), side = k !== 1;
      put('limeOlive', a, b, low + .6, s + (side ? 2.6 : 2.05), -.2, -.13); put('glass', a, b, s + (side ? 2.9 : 2.05), s + 3.7, -.2, -.15); if (side) put('limeBlush', a, b, s + 2.6, s + 2.92, -.2, .02);
      for (const e of [a - .2, b]) put(side ? 'limeBlush' : 'limeFaint', e, e + .2, low + .6, s + 3.9, 0, .05); put(side ? 'limeBlush' : 'limeFaint', a, b, s + 3.7, s + 3.9, 0, .05);
      const n = side ? 4 : 2; for (let i = 1; i < n; i++) put('limeOlive', a + (b - a) * i / n - .03, a + (b - a) * i / n + .03, s + (side ? 2.92 : 2.05), s + 3.7, -.15, -.11);
      if (!detail) for (let u = a + .16; u < b - .05; u += .16) put('iron', u - .006, u + .006, low + .6, s + (side ? 2.6 : 2.05), -.13, -.126);
    }
    // windows shut with dark sheets
    for (const [a, b] of STORE.over) { const s = y(1) + 1, t = y(1) + 3.4; put('slateDark', a, b, s, t, -.16, -.1); for (const e of [a - .18, b]) put('limeFaint', e, e + .18, s - .18, t + .18, 0, .05); put('limeFaint', a, b, t, t + .18, 0, .05); put('limeFaint', a, b, s - .18, s, 0, .07);
      if (!detail) for (let i = 1; i < 4; i++) put('iron', a + (b - a) * i / 4 - .012, a + (b - a) * i / 4 + .012, s, t, -.1, -.092); }
    put('limeFaint', 0, m0, y(1) - .5, y(1) - .38, 0, .06); put('limeFaint', m1, l, y(1) - .5, y(1) - .38, 0, .06);
    // the middle bay
    for (const [a, b] of [[m0, m0 + 1.1], [m1 - 1.1, m1]]) put('limeGrey', a, b, low, top, 0, .1); put('limeGrey', m0 + 1.1, m1 - 1.1, y(1) + 3.6, top, 0, .06);
    for (const [a, b] of [[-.1, m0], [m1, l + .1]]) { put('limeFaint', a, b, top - .34, top - .05, 0, .3); put('limeFaint', a, b, top - .5, top - .34, 0, .15); }
    const back = -.32, face = .06, head = 32.55;
    for (const [a, b] of [[a0, eu - R + .01], [eu + R - .01, a1]]) { put('limeGrey', a, b, top - .1, head, back, face); put('limeGrey', a - .06, b + .06, head, head + .16, back - .06, face + .08); }
    put('limeGrey', a0, a1, top - .1, ey - R + .02, back, face);
    // the ring of the round opening, the wall under it filled in
    const n = detail > 1 ? 10 : 24, q = (i: number, v: number, d: number) => { const w = Math.PI * 2 * i / n; return f.at(eu - l / 2 + Math.cos(w) * v, ey + Math.sin(w) * v, d); }, fwd = f.at(0, 0, 1).sub(f.at(0, 0, 0)), bwd = fwd.clone().negate(), mid = f.at(eu - l / 2, ey, 0); kit.material = 'limeGrey';
    for (let i = 0; i < n; i++) {
      const [c, e] = [q(i, R, face + .06), q(i + 1, R, face + .06)], way = c.clone().add(e).multiplyScalar(.5).sub(mid).setComponent(1, (c.y + e.y) / 2 - ey);
      kit.quad(q(i, r, face + .06), c, e, q(i + 1, r, face + .06), fwd); kit.quad(q(i, r, back), q(i, R, back), q(i + 1, R, back), q(i + 1, r, back), bwd);
      kit.quad(c, e, q(i + 1, R, back), q(i, R, back), way); kit.quad(q(i, r, face + .06), q(i + 1, r, face + .06), q(i + 1, r, back), q(i, r, back), way.clone().negate());
      if (i >= n / 2) for (const [d, to] of [[face, fwd], [back, bwd]] as const) { const g = q(i, R - .01, d), h = q(i + 1, R - .01, d), foot = ey - R; kit.quad(v3(g.x, foot, g.z), v3(h.x, foot, h.z), h, g, to); }
    }
  },
};
const blind: Block = { holes: () => [] };
/** No. 3334: the low end of No. 931 with a door and a shop window to Rua Dr. Manuel Rodrigues. */
const annexe: Block = { holes: (id, i, l) => id === 3 && l > 8 ? cuts(l, [[1, 2.5, .1, 2.9, 'door'], [3.4, 7, .3, 3, 'plain']], { colour: 'white' }) : [] };

const BLOCKS: Record<number, Block> = {
  387264623: row(3, ['azulejoUmber']), 1104534841: row(2, ['orange', 'orange', 'orange', 'ochre']), 833149305: row(2, ['red', 'yellow']), 2805133: row(2, ['white']), 1034069598: row(2, ['white']), 1097132653: row(2, ['white']),
  1200891526: portela, 1283411012: health, 1750202367: offices, 1957553160: twins(true), 1932858818: twins(false), 1944314370: ribs, 500738100: brick,
  2031133570: tower({ 0: [0, 16.6, 4], 8: [0, 9, 3], 9: [0, 9, 3], 10: [0, 17.2, 4], 18: [0, 9, 4], 19: [0, 9, 4] }), 1026181016: tower({ 0: [0, 16.6, 4], 10: [23.4, 41, 4], 18: [0, 9, 4], 19: [0, 9, 4] }), 
  219832259: tower({ 0: [23.2, 41, 4], 1: [0, 9, 3], 2: [0, 9, 4], 10: [23.4, 41, 4], 11: [0, 9, 4], 12: [0, 9, 4] }),
  1428783706: corner, 869734332: showroom, 437652574: roundPink, 1046453070: roundYellow, 1955683508: old, 648510231: blind, 233431578: blind, 1909151127: annexe, 1787411189: blind, 256920654: blind,
};

/** Stair heads, lifts and sheets on the flat roofs, by the laser of 2024 and the orthophotograph: wall of the plan, from and to along it, from and to behind it, foot and top, finish. */
type Head = readonly [edge: number, u0: number, u1: number, d0: number, d1: number, y0: number, y1: number, finish: string];
const HEADS: Record<number, readonly Head[]> = {
  1200891526: [[0, 5.2, 10.7, 9.9, 21, 44.4, 47.4, 'limeAsh'], [0, 29.2, 34.9, 9.9, 20.6, 44.4, 47.3, 'limeAsh'], [0, 56, 64.5, 11.5, 19.5, 53.2, 56.2, 'limeAsh'], [2, 30, 39.2, 6.6, 28.2, 44.4, 47.5, 'limeGrey']],
  // three towers: the two halves of each have roofs of their own, white sheets, red sheets or felt
  1026181016: [[0, 20.4, 40, .8, 18.4, 44.4, 44.7, 'white'], [0, .2, 13.2, 3.6, 13.2, 44.4, 47.4, 'limeTan'], [0, 23, 39.8, 6, 17.6, 44.4, 47.5, 'white']],
  219832259: [[0, .4, 39.8, .8, 18.4, 44.4, 44.7, 'white'], [0, .2, 13.3, 5.4, 13.1, 44.4, 47.8, 'white'], [0, .2, 4.4, 13.1, 16.8, 44.4, 47.1, 'white'], [0, 26.2, 40.2, 5.5, 13.1, 44.4, 47.7, 'white']],
  2031133570: [[0, .4, 20.3, .8, 18, 44.4, 44.7, 'red'], [0, .2, 13.1, 6, 13.3, 44.4, 47.5, 'limeTan'], [0, 26, 39.9, 5.9, 12.8, 44.4, 47.3, 'limeTan']],
  1944314370: [[0, 8.6, 17.8, 5.2, 9.8, 37, 48.6, 'limeSmoke']],
  1932858818: [[0, 11.6, 16.2, 7.9, 14.2, 30.9, 34, 'limeOld']],
  500738100: [[0, 6.5, 15, 2.6, 11, 44.6, 47.2, 'limeGrey']],
  1046453070: [[0, 6, 13.3, 11.2, 15.3, 31, 33.7, 'limeOld']],
  437652574: [[0, 15.9, 18.3, 5.5, 9, 33, 37.5, 'limeOld']],
  // the deck of the last house of the row is glazed in
  1097132653: [[0, .15, 11.95, 3.1, 11.5, 28.4, 30.5, 'glass'], [0, .1, 12, 3, 11.5, 30.5, 30.9, 'white'], [0, .1, .3, 3, 11.5, 28.4, 30.5, 'white'], ...[3.05, 6, 8.95, 11.8].map((u): Head => [0, u - .05, u + .05, 3, 3.1, 28.4, 30.5, 'white'])],
};
/** No. 412: an eight sided lantern of glass over the stairs. */
const LANTERN = { seed: 1957553160, u: 11.6, d: 13.3, r: 2.7, foot: 31.1, eave: 32.5, tip: 34.2 };
function lantern(kit: MeshKit, f: Facade, l: number, { u, d, r, foot, eave, tip }: typeof LANTERN) {
  const at = (i: number, y: number) => f.at(u - l / 2 + Math.cos(Math.PI * (i + .5) / 4) * r, y, -d + Math.sin(Math.PI * (i + .5) / 4) * r), m = f.at(u - l / 2, tip, -d);
  for (let i = 0; i < 8; i++) {
    const a = at(i, eave), b = at(i + 1, eave), out = a.clone().add(b).multiplyScalar(.5).sub(m).setY(0);
    kit.material = 'limeAsh'; kit.quad(at(i, foot), at(i + 1, foot), b, a, out);
    kit.material = 'glass'; kit.tri(a, b, m, out.clone().setY(3)); kit.material = 'white'; kit.beam(a, m, .08, .08, v3(0, 1, 0));
  }
}

export function magalhaes532Front(h: House, look: Look): Look {
  const block = BLOCKS[h.seed], ring = h.outline, weights = h.front?.storeyWeights;
  if (!block || !ring || h.front?.from !== 2026 || !weights || !h.front.profile?.eaves) return look;
  const scale = (h.front.profile.eaves - h.floor) / weights.reduce((s, v) => s + v, 0), at = [h.floor];
  for (const w of weights) at.push(at.at(-1)! + w * scale);
  const tiers = h.front.tiers ?? [{ first: 0, plan: undefined, cut: undefined }];
  const [p, q] = ring, l0 = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l0, uz = (q[1] - p[1]) / l0;
  const paint: NonNullable<Look['front']> = (f, levels, top, detail) => {
    look.front?.(f, levels, top, detail);
    const { kit } = f, { material } = kit, first = at.findIndex((v) => Math.abs(v - levels[0]) < .4), j = tiers.findIndex((t) => t.first === first);
    if (j === 0) {
      for (const [k, u0, u1, d0, d1, y0, y1, finish] of HEADS[h.seed] ?? []) { const { f: g, l } = side(kit, [ring[k], ring[(k + 1) % ring.length]]); kit.material = finish; box(g, u0 - l / 2, u1 - l / 2, y0, y1, -d1, -d0); }
      if (h.seed === LANTERN.seed) { const { f: g, l } = side(kit, [p, q]); lantern(kit, g, l, LANTERN); }
    }
    if (block.skin && j >= 0 && !tiers[j].cut) {
      const plan = tiers[j].plan, to = tiers.slice(j + 1).find((t) => !t.cut)?.first ?? weights.length;
      const walls: (readonly [P, P, number])[] = plan
        ? plan.map(([u, d, id], k) => { const n = plan[(k + 1) % plan.length], w = (a: number, b: number): P => [p[0] + ux * a + uz * b, p[1] + uz * a - ux * b]; return [w(u, d), w(n[0], n[1]), id]; })
        : ring.map((a, k) => [a, ring[(k + 1) % ring.length], k]);
      for (const [a, b, id] of walls) {
        const { f: g, l } = side(kit, [a, b]);
        block.skin({ f: g, kit, l, id, from: first, to, y: (i) => at[i], top: at[to], foot: h.foot ?? h.floor, detail, h,
          put: (finish, u0, u1, y0, y1, d0, d1) => { if (u1 - u0 < .01) return; kit.material = finish; box(g, u0 - l / 2, u1 - l / 2, y0, y1, d0, d1); } });
      }
    }
    kit.material = material;
  };
  // the tiles of No. 494 stop on both sides of its attic
  if (h.seed === 1955683508 && look.openEaves) look = { ...look, openEaves: { ...look.openEaves, free: [...look.openEaves.free.filter(([k]) => k !== 3), [3, 0, STORE.middle[0]], [3, STORE.middle[1], Math.hypot(ring[0][0] - ring[3][0], ring[0][1] - ring[3][1])]] } };
  return { ...openGround(h, look, ring.map((_, i) => i)), holes: (s, i, l) => block.holes(s.edge ?? (s.first ? 0 : -1), i, l), front: paint };
}
