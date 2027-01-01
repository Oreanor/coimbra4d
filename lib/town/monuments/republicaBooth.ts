import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import { facade, v3, type Facade, type MeshKit } from './modernParts.ts';

// The wooden booth at the head of Avenida Sá da Bandeira, by Praça da República: dark red boards on a foot of plastered brick, a band of green glass, a fretted valance under
// the eaves, a hipped roof of ribbed sheet. One photograph (P005 of the library); its camera is solved by the gate of the Sereia garden behind it, the place is checked on a
// panorama of 2014. The two sides it does not show repeat the two it shows. Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md. No papers or writing.

/** Half its front and half its depth; the front looks down the avenue. */
export const W = 1.12, D = 0.71;
/** The brick foot, the sill of the boards, the rail under the glass, the soffit, the top of the gutter, the ridge, half the ridge, how far the eaves come out, m. */
export const BASE = 0.17, SILL = 1.13, RAIL = 2.48, SOFFIT = 2.98, GUTTER = 3.12, RIDGE = 3.86, HALF = 0.25, EAVES = 0.34;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), FOOT = 0.06, POST = 0.045;
const WOOD = 'doorMaroon', SHEET = 'bronzeWorn', GLASS = 'ironGreen', LACE = 'slabPale';

type Side = { f: Facade; half: number; /** the posts between the bays */ posts: readonly number[] };

/** One slope of the roof, its ribs a hand apart: foot from -e to e, head of half `top`. */
function slope(f: Facade, e: number, top: number, run: number, detail: Detail) {
  const { kit, at, out } = f, rise = RIDGE - GUTTER, n = out.clone().multiplyScalar(rise).add(v3(0, run, 0)).normalize(), p = (s: number, t: number, w = 0) => at(s, GUTTER + rise * t, -run * t).add(n.clone().multiplyScalar(w));
  kit.material = SHEET; if (top) kit.quad(p(-e, 0), p(e, 0), p(top, 1), p(-top, 1), n); else kit.tri(p(-e, 0), p(e, 0), p(0, 1), n);
  if (detail) return;
  const m = Math.round(e / 0.16);
  for (let i = -m + 1; i < m; i++) { const s = i / m * e, high = Math.abs(s) <= top ? 1 : (e - Math.abs(s)) / (e - top), w = 0.016; if (high < 0.06) continue; for (const k of [-1, 1]) kit.quad(p(s + k * w, 0, 0.001), p(s, 0, 0.022), p(s, high, 0.022), p(s + k * w, high, 0.001), n); }
}

/** The valance: a narrow board and under it drops, one by one. */
function lace(f: Facade, half: number, d: number, detail: Detail) {
  const { kit, at, out } = f, both = (...q: [number, number][]) => { const c = q.map(([u, y]) => at(u, y, d)); for (const o of [out, out.clone().negate()]) if (c.length === 4) kit.quad(c[0], c[1], c[2], c[3], o); else kit.tri(c[0], c[1], c[2], o); };
  kit.material = LACE; both([-half, SOFFIT - 0.035], [half, SOFFIT - 0.035], [half, SOFFIT + 0.02], [-half, SOFFIT + 0.02]); if (detail) return;
  const n = Math.round(half * 2 / 0.085), w = half * 2 / n;
  for (let i = 0; i < n; i++) { const u = -half + (i + 0.5) * w, y = SOFFIT - 0.035; both([u - w * 0.34, y], [u + w * 0.34, y], [u + w * 0.16, y - 0.035], [u - w * 0.16, y - 0.035]); both([u - w * 0.16, y - 0.035], [u + w * 0.16, y - 0.035], [u, y - 0.085]); }
}

/** One side: boards in three bays, a shut hatch in the middle one, the glass over them. */
function wall({ f, half, posts }: Side, detail: Detail) {
  const { kit } = f, edge = [-half + 0.1, ...posts.flatMap((u) => [u - POST, u + POST]), half - 0.1], bays = [0, 2, 4].map((i) => [edge[i], edge[i + 1]] as const);
  kit.material = WOOD; f.panel(-half, half, SILL, SOFFIT, 0); if (detail === 2) return;
  kit.material = GLASS; for (const [a, b] of bays) f.panel(a, b, RAIL + 0.07, SOFFIT - 0.05, detail ? 0.012 : 0.004);
  if (detail) return;
  kit.material = WOOD;
  for (const [a, b] of [[-half, -half + 0.1], ...posts.map((u) => [u - POST, u + POST]), [half - 0.1, half]]) { f.block(a, b, SILL, SOFFIT, 0, 0.035, true, false); f.block(a - 0.015, b + 0.015, RAIL - 0.03, RAIL + 0.09, 0, 0.055); }
  f.block(-half, half, RAIL, RAIL + 0.06, 0, 0.045); f.block(-half - 0.02, half + 0.02, SILL - 0.02, SILL + 0.05, 0, 0.07); f.block(-half, half, SOFFIT - 0.05, SOFFIT, 0, 0.03);
  // the boards lie across; the hatch is a frame with one sunk field
  for (const [i, [a, b]] of bays.entries()) {
    if (i !== 1) { const n = 5, h = (RAIL - SILL - 0.05) / n; for (let j = 0; j < n; j++) f.block(a, b, SILL + 0.05 + j * h + 0.01, SILL + 0.05 + (j + 1) * h - 0.01, 0, 0.022, false, true); continue; }
    for (const [p, q] of [[a, a + 0.07], [b - 0.07, b]]) f.block(p, q, SILL + 0.08, RAIL - 0.03, 0, 0.042, true, false); for (const [p, q] of [[SILL + 0.08, SILL + 0.16], [SILL + 0.66, SILL + 0.73], [RAIL - 0.12, RAIL - 0.03]]) f.block(a, b, p, q, 0, 0.038); f.block(a - 0.02, b + 0.02, SILL + 0.05, SILL + 0.08, 0, 0.075);
  }
}

const republicaBooth: Builder = (kit: MeshKit, _monument, ground, detail) => {
  const side = (x: number, z: number, nx: number, nz: number, more = 0) => facade(kit, x + nx * more, z + nz * more, nx, nz);
  const plan = [[0, D, 0, 1, W], [W, 0, 1, 0, D], [0, -D, 0, -1, W], [-W, 0, -1, 0, D]] as const, lowest = Math.min(0, ...[-W, W].flatMap((x) => [-D, D].map((z) => ground(x, z)))) - 0.15;
  for (const [x, z, nx, nz, half] of plan) {
    const posts = half === W ? [-0.34, 0.34] : [-0.3, 0.3], foot = side(x, z, nx, nz, FOOT), low = side(x, z, nx, nz, FOOT + 0.02);
    wall({ f: side(x, z, nx, nz), half, posts }, detail);
    kit.material = 'terracottaBrown'; foot.panel(-half - FOOT, half + FOOT, BASE, SILL, 0); kit.material = 'stoneSeFoot'; low.panel(-half - FOOT - 0.02, half + FOOT + 0.02, lowest, BASE, 0);
    const eaves = side(x, z, nx, nz, EAVES), e = half + EAVES; kit.material = WOOD; eaves.panel(-e, e, SOFFIT, GUTTER, 0);
    slope(eaves, e, half === W ? HALF : 0, half === W ? D + EAVES : W + EAVES - HALF, detail); lace(eaves, e - 0.01, 0.006, detail);
    if (!detail) { kit.material = WOOD; eaves.block(-e, e, GUTTER - 0.03, GUTTER + 0.015, 0, 0.03); eaves.block(-e, e, SOFFIT + 0.03, SOFFIT + 0.055, 0, 0.018); }
  }
  const box = (w: number, d: number, y: number, up: 1 | -1) => kit.quad(v3(-w, y, -d), v3(w, y, -d), v3(w, y, d), v3(-w, y, d), up > 0 ? UP : DOWN);
  kit.material = 'stoneSeFoot'; box(W + FOOT + 0.02, D + FOOT + 0.02, BASE, 1); kit.material = WOOD; box(W + FOOT, D + FOOT, SILL, 1); box(W + EAVES, D + EAVES, SOFFIT, -1);
  // pale setts round its foot, a pace wide, as the land lies
  if (detail < 2) { const a = W + 1, b = D + 1, n = 4, p = (i: number, j: number) => { const x = -a + 2 * a * i / n, z = -b + 2 * b * j / n; return v3(x, ground(x, z) + 0.05, z); }; kit.material = 'setts'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) kit.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), UP); }
  if (detail) return;
  // a turned pin at each corner of the eaves, above it and below; brackets; the rain pipe down the left back corner
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (W + EAVES - 0.02), z = sz * (D + EAVES - 0.02); kit.material = WOOD;
    turned(kit, x, z, [[0, SOFFIT - 0.17], [0.022, SOFFIT - 0.11], [0.014, SOFFIT - 0.07], [0.03, SOFFIT - 0.03], [0.03, GUTTER + 0.03], [0.016, GUTTER + 0.07], [0.024, GUTTER + 0.1], [0, GUTTER + 0.24]], 6);
    for (const [ax, az] of [[sx, 0], [0, sz]]) { const o = (out: number, y: number, k: number) => v3(sx * W + ax * out + (ax ? 0 : -sx * 0.05 + k * 0.02), y, sz * D + az * out + (az ? 0 : -sz * 0.05 + k * 0.02)); for (const k of [-1, 1]) kit.tri(o(0.03, SOFFIT, k), o(0.26, SOFFIT, k), o(0.03, RAIL + 0.1, k), v3(ax ? 0 : k, 0, ax ? k : 0)); kit.quad(o(0.26, SOFFIT, -1), o(0.26, SOFFIT, 1), o(0.03, RAIL + 0.1, 1), o(0.03, RAIL + 0.1, -1), v3(ax, -0.5, az)); }
  }
  kit.material = 'sheetTar'; turned(kit, -W - 0.09, -D - 0.09, [[0.035, lowest], [0.035, SOFFIT - 0.02]], 7);
};

export const REPUBLICA_BOOTH_KINDS: Record<string, Builder> = { republicaBooth };
