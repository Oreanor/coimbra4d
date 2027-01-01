import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { House, HouseFront, P } from './city.ts';

// The left bank by Avenida Inês de Castro, 2026 (ticket 527): the boat sheds of the Parque Verde, boarded all over, each with a level
// ridge that runs askew, so that the eaves climb from one end to the other; the covered way and the white shed of the school; the
// closed building by the road. Panoramas of June 2014 and 2026, orthophoto of 2025, DGT heights of 2024.
// What was seen from where: sites/coimbra-timeline/dossiers/today/avenida-ines-de-castro/README.md

/** One roof. `a`–`b`: its long wall, `d`: the corner across from `a`. `ridge`: metres from that wall at both ends. */
type Shed = { a: P; b: P; d: P; ridge: [number, number]; top: number; k: number;
  /** Lanterns on the roof: along, across, top. */ lights: [number, number, number][];
  /** On the wall a–b (0) or the one across (1): from, to, sill, head; no head: open up to the eaves. */ holes?: [0 | 1, number, number, number, number?][];
  /** Boarded gates on the wall across: from, to. */ gates?: [number, number][] };
const SHEDS: Record<number, Shed[]> = {
  1608456004: [{ a: [-248.4, 1078.8], b: [-227.4, 1070.1], d: [-251.6, 1071.5], ridge: [2.75, 5], top: 27.8, k: .575, lights: [[2.5, 4.1, 28.45], [12.2, 2.8, 28.2], [16.8, 5.3, 28.25]], gates: [[3.6, 5.2], [10.6, 20]] }],
  413419172: [{ a: [-262.1, 1050.5], b: [-242.9, 1039.6], d: [-266.6, 1044.1], ridge: [2.75, 5], top: 27.7, k: .575, lights: [[1.5, 4.2, 28.4], [11.3, 2.8, 28.3], [16.3, 5.4, 28.25]],
    holes: [[0, 3.9, 5.1, 21.9, 24.2], [0, 7.4, 8.55, 24.2], [0, 13.2, 14.2, 20.7, 23.1], [0, 16.9, 18.4, 23.3]] }],
  22870912: [{ a: [-285.3, 1007.2], b: [-266.2, 996.3], d: [-289.9, 1000.8], ridge: [2.75, 5], top: 27.6, k: .55, lights: [[2, 4.1, 28.1], [12, 2.8, 28.1], [16.9, 5.7, 28.2]] }],
  198240770: [{ a: [-294.5, 994.4], b: [-275.3, 983.5], d: [-289.9, 1000.8], ridge: [5.25, 3], top: 27.6, k: .55, lights: [[2, 3.8, 28.1], [11.3, 5.2, 28.25], [16.5, 2.8, 28.1]], holes: [[0, 3.6, 5.2, 21, 22.9]] }],
  1355288632: [
    { a: [-259.3, 1011.8], b: [-279.9, 1020], d: [-255.65, 1018.6], ridge: [2.75, 5.25], top: 27.6, k: .55, lights: [[5.5, 2.4, 28.2], [10.7, 5, 28.1], [20.3, 3.5, 28.3]] },
    { a: [-255.65, 1018.6], b: [-276.45, 1027.05], d: [-252, 1025.4], ridge: [3, 5.25], top: 27.6, k: .525, lights: [[5.4, 2.6, 28.2], [10.4, 5.1, 28.25], [21, 3.9, 28.1]] }],
};
const WALK = 658704587, WHITE = 1997954881, CLOSED = 792099929;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, [number, number, number]> = {
  1608456004: [-248.4, 1078.8, 4], 413419172: [-262.1, 1050.5, 4], 22870912: [-285.3, 1007.2, 4], 198240770: [-275.3, 983.5, 4], 1355288632: [-252, 1025.4, 4],
  [WALK]: [-458.6, 1111.6, 6], [WHITE]: [-384.8, 1062.8, 4], [CLOSED]: [-377.5, 884.5, 6],
};
const known = (h: House) => { const p = PLOTS[h.seed], r = h.outline; return !!p && r?.length === p[2] && r[0][0] === p[0] && r[0][1] === p[1]; };
export const isRiverShed = (h: House) => known(h) && (!!SHEDS[h.seed] || h.seed === WALK);

/** The two of them that keep the common drawing of a house. */
export function riverPlot(h: House): House {
  if (!known(h) || h.front || h.streetWalls || (h.seed !== WHITE && h.seed !== CLOSED)) return h;
  const wall = h.seed === WHITE ? 'white' : 'limeOld';
  const front: HouseFront = { from: 2026, bare: true, wall, band: wall, plinth: wall, ground: '-', rows: [], roof: h.seed === WHITE ? 'eaves' : 'flat', sides: Object.fromEntries(h.outline!.map((_, i) => [i, { ground: '-', rows: [] }])) };
  const planes = h.lidar?.planes;
  return { ...h, floors: 1, front, lidar: h.seed === WHITE && h.lidar && planes ? { eaves: h.lidar.eaves, ridge: h.lidar.ridge, compound: { slopes: planes, groups: [planes.map((_, i) => i)], finish: 'white' } } : h.lidar };
}

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const along = (kit: MeshKit, [x, z]: P, [u, v]: P) => { const l = Math.hypot(u - x, v - z); return { l, f: facade(kit, x, z, (z - v) / l, (u - x) / l) }; };

function shed(kit: MeshKit, s: Shed, foot: number, detail: Detail) {
  const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), W = Math.hypot(s.d[0] - s.a[0], s.d[1] - s.a[1]);
  const spot = (u: number, v: number): P => [s.a[0] + (s.b[0] - s.a[0]) * u / L + (s.d[0] - s.a[0]) * v / W, s.a[1] + (s.b[1] - s.a[1]) * u / L + (s.d[1] - s.a[1]) * v / W];
  const at = (u: number, v: number, y: number) => { const [x, z] = spot(u, v); return v3(x, y, z); };
  const crest = (u: number) => s.ridge[0] + (s.ridge[1] - s.ridge[0]) * u / L, roof = (u: number, v: number) => s.top - s.k * Math.abs(v - crest(u));
  const out = (u: number, v: number) => at(u, v, 0).sub(at(L / 2, W / 2, 0)).setY(0);
  // Walls: the boards go on over the roof without eaves or gutter
  kit.material = 'timberWorn';
  for (const v of [0, W]) kit.quad(at(0, v, foot), at(L, v, foot), at(L, v, roof(L, v)), at(0, v, roof(0, v)), out(L / 2, v));
  for (const u of [0, L]) { const m = crest(u); kit.quad(at(u, 0, foot), at(u, W, foot), at(u, W, roof(u, W)), at(u, 0, roof(u, 0)), out(u, W / 2)); kit.tri(at(u, 0, roof(u, 0)), at(u, W, roof(u, W)), at(u, m, s.top), out(u, W / 2)); }
  kit.material = 'sheetGrey';
  for (const v of [0, W]) kit.quad(at(0, v, roof(0, v)), at(L, v, roof(L, v)), at(L, crest(L), s.top), at(0, crest(0), s.top), UP);
  // Lanterns: a boarded box with one glazed side
  for (const [u, v, y] of s.lights) {
    const r = .8, ring = [[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]] as const, low = Math.min(...ring.map(([p, q]) => roof(p, Math.min(W, Math.max(0, q))))) - .1;
    const lit = v < crest(u) ? 0 : 2;
    ring.forEach(([p, q], i) => {
      const [p1, q1] = ring[(i + 1) % 4], o = at((p + p1) / 2, (q + q1) / 2, 0).sub(at(u, v, 0));
      kit.material = 'timberWorn'; kit.quad(at(p, q, low), at(p1, q1, low), at(p1, q1, y), at(p, q, y), o);
      if (i !== lit || detail === 2) return;
      const n = o.clone().normalize().multiplyScalar(.03), g = (a: number, h: number) => at(p + (p1 - p) * a, q + (q1 - q) * a, h).add(n), sill = Math.max(...[[p, q], [p1, q1]].map(([a, b]) => roof(a, b))) + .12;
      if (y - sill > .25) { kit.material = 'glass'; kit.quad(g(.09, sill), g(.91, sill), g(.91, y - .1), g(.09, y - .1), o); }
    });
    kit.material = 'sheetGrey'; kit.quad(...ring.map(([p, q]) => at(p, q, y)) as [ReturnType<typeof at>, ReturnType<typeof at>, ReturnType<typeof at>, ReturnType<typeof at>], UP);
  }
  if (detail === 2) return;
  const face = (side: 0 | 1) => { const v = side ? W : 0, w = along(kit, spot(0, v), spot(L, v)), o = out(L / 2, v); return w.f.out.dot(o) > 0 ? { f: w.f, n: (u: number) => u, eave: (u: number) => roof(u, v) } : { f: along(kit, spot(L, v), spot(0, v)).f, n: (u: number) => L - u, eave: (u: number) => roof(u, v) }; };
  for (const [side, u0, u1, y0, y1] of s.holes ?? []) {
    const { f, n, eave } = face(side), [a, b] = [n(u0), n(u1)].sort((p, q) => p - q), ha = y1 ?? eave(n(a)), hb = y1 ?? eave(n(b));
    // (a thin metal frame, as the panorama of 2014 shows it from the lane)
    kit.material = 'lead';
    for (const [p, h] of [[a, ha], [b, hb]]) f.block(p - .025, p + .025, y0, h, 0, .05);
    f.block(a, b, y0 - .03, y0, 0, .05); if (y1) f.block(a, b, y1, y1 + .03, 0, .05);
    kit.material = 'glass'; kit.quad(f.at(a, y0, .04), f.at(b, y0, .04), f.at(b, hb, .04), f.at(a, ha, .04), f.out);
    // (one that breaks the eaves goes on up the roof)
    if (!y1) { const v = side ? W : 0, w = side ? W - .7 : .7, p = (u: number, q: number) => at(u, q, roof(u, q) + .05); kit.quad(p(u0, v), p(u1, v), p(u1, w), p(u0, w), UP); }
  }
  for (const [u0, u1] of s.gates ?? []) {
    const { f, n } = face(1), [a, b] = [n(u0), n(u1)].sort((p, q) => p - q), leaves = Math.max(1, Math.round((b - a) / 1.6));
    kit.material = 'dark'; f.panel(a, b, foot, foot + 2.9, .02);
    kit.material = 'timberDark'; for (let i = 0; i < leaves; i++) f.block(a + (b - a) * i / leaves + .03, a + (b - a) * (i + 1) / leaves - .03, foot, foot + 2.85, .02, .06);
  }
  if (detail) return;
  // Slanting joints of the boards on the long walls, between the openings
  kit.material = 'dark';
  for (const side of [0, 1] as const) {
    const { f, n, eave } = face(side), busy = [...(s.holes ?? []).filter(h => h[0] === side).map(([, a, b, y0, y1]) => [a - .1, b + .1, y0 - .1, y1 ?? 99]), ...(side ? s.gates ?? [] : []).map(([a, b]) => [a, b, 0, foot + 2.95])];
    for (let c = foot + .5; c < 26 + .6 * L; c += .55) {
      let from: number | null = null;
      for (let u = 0; u <= L + 1e-6; u += .1) {
        const y = c - .6 * u, free = u < L - .05 && y > foot && y < eave(u) - .05 && !busy.some(([a, b, lo, hi]) => u > a && u < b && y > lo && y < hi);
        if (free) from ??= u;
        else if (from !== null) { const p = n(from), q = n(u - .1), yp = c - .6 * from, yq = c - .6 * (u - .1); if (u - from > .3) kit.quad(f.at(p, yp - .015, .012), f.at(q, yq - .015, .012), f.at(q, yq + .015, .012), f.at(p, yp + .015, .012), f.out); from = null; }
      }
    }
  }
}

/** The covered way of the school: a level roof on posts, open on both sides; the last 48 m lean on the building. */
function walk(kit: MeshKit, h: House, detail: Detail) {
  const r = h.outline!, top = 27.35, y = top - .35, [w, e] = [r[0], r[1]], l = Math.hypot(e[0] - w[0], e[1] - w[1]), u: P = [(e[0] - w[0]) / l, (e[1] - w[1]) / l], n: P = [u[1], -u[0]];
  const p = (s: number, d: number, q: number) => v3(w[0] + u[0] * s + n[0] * d, q, w[1] + u[1] * s + n[1] * d);
  const deep = (s: number) => s < 18.5 ? 3.4 : 2.45;
  kit.material = 'limeOld';
  for (const [a, b] of [[0, 18.5], [18.5, l]]) {
    const d = deep(a), c = [p(a, 0, top), p(b, 0, top), p(b, d, top), p(a, d, top)] as const, o = c.map(q => q.clone().setY(y)) as unknown as typeof c;
    kit.quad(...c, UP); kit.quad(...o, DOWN);
    c.forEach((q, i) => { const j = (i + 1) % 4; kit.quad(o[i], o[j], c[j], q, q.clone().add(c[j]).multiplyScalar(.5).sub(p((a + b) / 2, d / 2, top)).setY(0)); });
  }
  for (let s = .6; s < l; s += detail === 2 ? 11.1 : 3.7) for (const d of s < 18 ? [.25, 3.1] : [.25]) kit.beam(p(s, d, h.foot - .3), p(s, d, y), .22, .22, v3(u[0], 0, u[1]));
}

export function riverSheds(kit: MeshKit, h: House, detail: Detail) {
  const save = kit.material;
  if (h.seed === WALK) walk(kit, h, detail); else for (const s of SHEDS[h.seed]) shed(kit, s, h.foot - .6, detail);
  kit.material = save;
}

/** The walled-up shopfront and the one door of the building by the road; a wide door in the gable of the white shed. */
export function riverTrim(kit: MeshKit, h: House, detail: Detail) {
  if (detail === 2 || !known(h) || (h.seed !== CLOSED && h.seed !== WHITE) || h.front?.from !== 2026) return;
  const r = h.outline!, save = kit.material, i = h.seed === CLOSED ? 5 : 1, { f, l } = along(kit, r[i], r[(i + 1) % r.length]), y = h.floor;
  if (h.seed === CLOSED) {
    kit.material = 'limeGrey'; f.panel(l * .38, l * .81, h.foot - .2, y + 3, .04);
    kit.material = 'white'; f.panel(l * .855, l * .93, h.foot, y + 2.1, .05); f.block(0, l, 26.42, 26.62, 0, .06);
  } else { kit.material = 'limeSmoke'; f.panel(l / 2 - 1.5, l / 2 + 1.5, h.foot, y + 2.6, .05); }
  kit.material = save;
}
