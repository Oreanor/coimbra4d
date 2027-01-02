// Santa Justa, the new church of 1710-24 (SIPA 1022). Widths and heights are of the laser survey of July 2024 (LO-174361), the order of
// the front of a postcard of about 1910 (delcampe-391126360) and a colour view of 1965-94 (gaps1-664). Dossier: monuments/santa-justa.
// Heights are over 34.30 m, z outward from the plot's front, x to the right as one faces the door. The church itself takes 18 m of the
// plot's 24.9: the rest, on the right, is the sacristy and, since 1946, the house of the Capuchins.
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { facade, latin, swept, turned, UP, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { hole, leanTo, pierced, tiled, under, type Box } from './medievalParts.ts';

const C = -3.42, HALF = 8.95, FRONT = 1.5, BACK = -3.7, SILL = 0.72;
/** The top of the main cornice, of the upper one, of the plaster domes. */
const MAIN = 14.15, TOP = 19.2;
/** From the middle of the front: the outer piers, the inner ones. */
const OUTER: readonly [number, number] = [7.65, HALF], INNER: readonly [number, number] = [3.75, 5.05];
const NAVE_END = -26.7, CHANCEL_END = -38, STORE_END = -41.2;

type Pt = [number, number];
/** A flat stone shape set on the front: its face, and near by the edge all round it. Points clockwise from the lower left. */
function plate(f: Facade, line: readonly Pt[], d0: number, d1: number, middle: Pt, edge: boolean) {
  const { kit } = f;
  line.forEach((a, i) => {
    const b = line[(i + 1) % line.length];
    kit.tri(f.at(...middle, d1), f.at(...a, d1), f.at(...b, d1), f.out);
    if (edge) kit.quad(f.at(...a, d0), f.at(...b, d0), f.at(...b, d1), f.at(...a, d1), f.at(a[1] - b[1], b[0] - a[0], 0).sub(f.at(0, 0, 0)));
  });
}
/** A small gable over an opening, with its moulded edges. */
function pediment(f: Facade, u: number, half: number, y: number, rise: number, d: number, detail: Detail) {
  plate(f, [[u - half, y], [u, y + rise], [u + half, y]], 0, d * 0.6, [u, y + rise * 0.35], false);
  if (detail === 2) return;
  f.block(u - half - 0.08, u + half + 0.08, y - 0.16, y, 0, d);
  for (const s of [-1, 1]) plate(f, s < 0
    ? [[u - half - 0.08, y], [u, y + rise + 0.05], [u, y + rise - 0.14], [u - half + 0.22, y]]
    : [[u, y + rise - 0.14], [u, y + rise + 0.05], [u + half + 0.08, y], [u + half - 0.22, y]], 0, d, [u + s * half * 0.5, y + rise * 0.47], detail === 0);
}
/** A round-headed niche: dark in its depth, a plain figure of stone in it near by. */
function niche(f: Facade, u: number, y: number, w: number, h: number, detail: Detail) {
  const { kit } = f, o = hole(u, w, y, y + h);
  kit.material = 'stoneDark'; f.fill(o, 0.03, detail ? 4 : 8);
  if (detail) return;
  kit.material = 'stone'; f.surround(o, 0.12, 0.1, 8); f.block(u - w / 2 - 0.14, u + w / 2 + 0.14, y - 0.14, y, 0, 0.3);
  const p = f.at(u, 0, 0.12), t = h * 0.8;
  kit.material = 'limeAsh';
  turned(kit, p.x, p.z, [[t * 0.15, y], [t * 0.12, y + t * 0.45], [t * 0.15, y + t * 0.7], [t * 0.11, y + t * 0.78], [t * 0.04, y + t * 0.83], [t * 0.07, y + t * 0.9], [0, y + t]], 8);
}
function balconet(f: Facade, u: number, half: number, y: number) {
  const { kit } = f;
  kit.material = 'stone'; f.block(u - half, u + half, y - 0.16, y, 0, 0.42);
  kit.material = 'iron';
  f.block(u - half + 0.04, u + half - 0.04, y + 0.86, y + 0.91, 0.33, 0.38);
  for (let k = 0; k <= 8; k++) { const x = u - half + 0.07 + (2 * half - 0.14) * k / 8; f.block(x - 0.014, x + 0.014, y, y + 0.86, 0.34, 0.368, false, false); }
  for (const s of [-1, 1]) f.block(u + s * (half - 0.06) - 0.02, u + s * (half - 0.06) + 0.02, y + 0.86, y + 0.91, 0, 0.36);
}
/** Glazing bars of a tall window set back in its reveal. */
function bars(f: Facade, u: number, w: number, y0: number, y1: number, columns: number, rows: number, back: number) {
  f.kit.material = 'oxblood';
  for (let i = 0; i <= columns; i++) { const x = u - w / 2 + w * i / columns; f.block(x - 0.04, x + 0.04, y0, y1, back, back + 0.06, false, false); }
  for (let i = 0; i <= rows; i++) { const y = y0 + (y1 - y0) * i / rows; f.block(u - w / 2, u + w / 2, y - 0.035, y + 0.035, back, back + 0.05); }
}
/** A stone spike with a ball, on its die. */
function spike(kit: MeshKit, x: number, z: number, y: number, detail: Detail) {
  kit.material = 'stone';
  if (detail === 2) { turned(kit, x, z, [[0.34, y], [0, y + 2.7]], 4, Math.PI / 4); return; }
  swept(kit, [[x - 0.36, z - 0.36], [x + 0.36, z - 0.36], [x + 0.36, z + 0.36], [x - 0.36, z + 0.36]], [[0, y], [0, y + 0.5], [0.07, y + 0.5], [0.07, y + 0.62]]);
  turned(kit, x, z, [[0.38, y + 0.62], [0.3, y + 0.78], [0.08, y + 2.35]], 4, Math.PI / 4);
  turned(kit, x, z, detail ? [[0.08, y + 2.35], [0.17, y + 2.52], [0, y + 2.7]] : [[0.07, y + 2.33], [0.15, y + 2.42], [0.18, y + 2.53], [0.13, y + 2.65], [0, y + 2.72]], detail ? 5 : 8);
}

/** The altarpiece of the 1500s over the door: three bays in two tiers under a gable. */
function altarpiece(f: Facade, detail: Detail) {
  const { kit } = f, y0 = 6.55, mid = 8.6, y1 = 10.45;
  if (detail === 2) { kit.material = 'stoneDark'; f.panel(-1.6, 1.6, y0 + 0.3, y1 - 0.2, 0.05); return; }
  kit.material = 'stone'; f.block(-1.95, 1.95, y0, y1 + 0.55, 0, 0.16);
  for (const s of [-1, 1]) f.block(s * 1.78 - 0.17, s * 1.78 + 0.17, y0, y1, 0.16, 0.34);
  f.block(-1.95, 1.95, mid - 0.1, mid + 0.12, 0.16, 0.4); f.block(-2.05, 2.05, y1, y1 + 0.18, 0.16, 0.38); f.block(-2.12, 2.12, y1 + 0.42, y1 + 0.58, 0.16, 0.5);
  pediment(f, 0, 1.75, y1 + 0.62, 1.2, 0.4, detail);
  for (const u of [-1.03, 0, 1.03]) {
    kit.material = 'stoneDark';
    const low = u ? hole(u, 0.62, y0 + 0.35, mid - 0.3) : hole(u, 0.86, y0 + 0.3, mid - 0.25, 0);
    f.fill(low, 0.18, detail ? 3 : 8); f.panel(u - 0.33, u + 0.33, mid + 0.4, y1 - 0.2, 0.18);
    if (detail) continue;
    const p = f.at(u, 0, 0.27); kit.material = 'limeAsh';
    for (const [y, t] of [[y0 + 0.35, 1.2], [mid + 0.4, 1.05]]) turned(kit, p.x, p.z, [[t * 0.15, y], [t * 0.12, y + t * 0.45], [t * 0.15, y + t * 0.7], [t * 0.11, y + t * 0.78], [t * 0.04, y + t * 0.83], [t * 0.07, y + t * 0.9], [0, y + t]], 7);
  }
  kit.material = 'stone';
  for (const u of [-0.52, 0.52]) {
    f.block(u - 0.09, u + 0.09, y0, mid - 0.1, 0.16, 0.3);
    const p = f.at(u, 0, 0.3); turned(kit, p.x, p.z, [[0.1, mid + 0.12], [0.075, mid + 0.3], [0.07, y1 - 0.25], [0.12, y1]], detail ? 4 : 8);
  }
}

function door(f: Facade, detail: Detail) {
  const { kit } = f, head = 4.45;
  kit.material = 'doorRed'; f.panel(-1.12, 1.12, SILL, head, detail ? 0.06 : -0.3);
  if (detail === 2) return;
  if (!detail) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) f.block(s * 0.56 - 0.38, s * 0.56 + 0.38, SILL + 0.2 + i * 0.9, SILL + 0.88 + i * 0.9, -0.3, -0.24);
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    f.block(s * 1.32 - 0.2, s * 1.32 + 0.2, SILL, head + 0.2, 0, 0.18);
    f.block(s * 1.78 - 0.26, s * 1.78 + 0.26, SILL, 5.45, 0, 0.36); f.block(s * 2.27 - 0.22, s * 2.27 + 0.22, SILL, 5.45, 0, 0.24);
    if (!detail) { f.block(s * 2 - 0.55, s * 2 + 0.55, SILL, SILL + 0.7, 0, 0.44); f.block(s * 2 - 0.55, s * 2 + 0.55, 5.2, 5.45, 0, 0.44); }
  }
  f.block(-1.52, 1.52, head, head + 0.24, 0, 0.22);
  f.block(-2.55, 2.55, 5.45, 5.95, 0, 0.36); f.block(-2.8, 2.8, 5.95, 6.12, 0, 0.55); f.block(-2.95, 2.95, 6.3, 6.5, 0, 0.75);
  if (!detail) for (let k = 0; k < 22; k++) { const u = -2.73 + k * 0.26; f.block(u - 0.07, u + 0.07, 6.12, 6.3, 0, 0.5); } else f.block(-2.75, 2.75, 6.12, 6.3, 0, 0.45);
  f.block(-2.7, 2.7, 0.3, SILL, 0, 0.75);
}

/** The flagged court before the door, its wall over the lane, the stair cut into it and the many-sided steps at its foot (survey: court at
 *  0.6 out to 10.4 m, the stair from 5.8 on, 4 m wide). In 1777 the houses of the lane still come up to it on the left. */
function court(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const top = 0.6, edge = 10.4, cut = 5.8, a = -5.9, b = -1.9, left = year < 1800 ? -6.2 : -12.6, right = 7.4, far = 12.3;
  const slab = (x0: number, z0: number, x1: number, z1: number, sides: readonly ('f' | 'l' | 'r')[]) => {
    const low = under(ground, [x0, z0, x1, z1]), w = (x1 - x0) / 2, d = (z1 - z0) / 2;
    kit.material = 'limeGrey';
    for (const s of sides) s === 'f' ? facade(kit, x0 + w, z1, 0, 1).panel(-w, w, low, top, 0) : facade(kit, s === 'l' ? x0 : x1, z0 + d, s === 'l' ? -1 : 1, 0).panel(-d, d, low, top, 0);
    kit.material = 'stone'; kit.quad(v3(x0, top, z0), v3(x1, top, z0), v3(x1, top, z1), v3(x0, top, z1), UP);
  };
  slab(left, FRONT, far, cut, ['l', 'r', 'f']);
  slab(left, cut, a, edge, detail === 2 ? ['f', 'l'] : ['f', 'l', 'r']); slab(b, cut, right, edge, detail === 2 ? ['f', 'r'] : ['f', 'l', 'r']);
  const run = 0.3, rise = 0.18, count = Math.round((edge - cut) / run), foot = top - rise * count, m = (a + b) / 2;
  kit.material = 'stone';
  if (detail === 2) { kit.quad(v3(a, top, cut), v3(b, top, cut), v3(b, foot, edge), v3(a, foot, edge), UP); return; }
  const k = detail ? 3 : 1, f = facade(kit, m, 0, 0, 1);
  for (let i = 0; i < count; i += k) f.block(a - m, b - m, foot - 0.5, top - rise * (i + k), cut, cut + run * (i + k));
  // half of an octagon round the foot of the stair, step under step down to the lane
  for (let i = 0; i < 24; i += k) {
    const y = foot - rise * i, out = 0.9 + 0.27 * (i + k - 1), w = 2 + 0.27 * (i + k - 1) * (year < 1800 ? 0.3 : 1), c = Math.min(out, w) * (year < 1800 ? 0.2 : 0.42);
    swept(kit, [[m - w, edge - 0.05], [m + w, edge - 0.05], [m + w, edge + out - c], [m + w - c, edge + out], [m - w + c, edge + out], [m - w, edge + out - c]], [[0, y - rise * k - 0.02], [0, y]]);
    if (y - rise * k < Math.min(ground(m - w, edge + out), ground(m + w, edge + out), ground(m, edge + out))) break;
  }
  // stone posts with an iron rail between them
  const rail = (x0: number, z0: number, x1: number, z1: number, posts: number) => {
    for (let i = 0; i <= posts; i++) {
      const x = x0 + (x1 - x0) * i / posts, z = z0 + (z1 - z0) * i / posts;
      kit.material = 'stone'; swept(kit, [[x - 0.13, z - 0.13], [x + 0.13, z - 0.13], [x + 0.13, z + 0.13], [x - 0.13, z + 0.13]], [[0, top], [0, top + 1.05]], false);
      turned(kit, x, z, [[0.24, top + 1.05], [0.24, top + 1.12], [0, top + 1.3]], 4, Math.PI / 4);
    }
    if (detail) return;
    kit.material = 'iron';
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.16);
    for (const y of [top + 0.12, top + 0.92]) kit.beam(v3(x0, y, z0), v3(x1, y, z1), 0.035, 0.035, UP);
    for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; kit.beam(v3(x, top + 0.12, z), v3(x, top + 0.92, z), 0.02, 0.02, v3(0, 0, 1)); }
  };
  const e = edge - 0.18;
  if (left < a - 1) { rail(left + 0.18, e, a - 0.18, e, 3); rail(a - 0.18, cut, a - 0.18, e, 2); }
  rail(b + 0.18, e, right - 0.18, e, 4); rail(b + 0.18, cut, b + 0.18, e, 2);
  rail(right - 0.18, e, right - 0.18, cut - 0.18, 2); rail(right - 0.18, cut - 0.18, far - 0.18, cut - 0.18, 3); rail(far - 0.18, cut - 0.18, far - 0.18, FRONT, 2);
}

/** The shaped gable between the towers, with the signs of the Passion in an oval and the cross over it. */
function crest(kit: MeshKit, f: Facade, detail: Detail) {
  const y = TOP;
  // half of its outline from the foot of the scroll up to the shelf
  const side: Pt[] = detail === 2 ? [[2.6, y], [1.25, y + 1.6], [1.15, y + 3]] : [
    [2.75, y], [2.86, y + 0.3], [2.74, y + 0.58], [2.45, y + 0.66], [2.24, y + 0.5], [2.02, y + 0.55], [1.86, y + 0.85], [1.8, y + 1.25],
    [1.62, y + 1.6], [1.38, y + 1.78], [1.3, y + 2.1], [1.34, y + 2.45], [1.24, y + 2.72], [1.12, y + 2.98]];
  const line: Pt[] = [...side.map(([u, h]): Pt => [-u, h]), ...[...side].reverse()];
  kit.material = 'limeAsh';
  plate(f, line, -0.5, 0, [0, y + 1.2], detail < 2);
  const rear = facade(kit, C, f.at(0, 0, -0.5).z, 0, -1);
  plate(rear, line, 0, 0, [0, y + 1.2], false);
  if (detail < 2) {
    f.block(-1.5, 1.5, y + 2.98, y + 3.2, -0.62, 0.16);
    rear.panel(-1.5, 1.5, y + 2.98, y + 3.2, 0.12);
    for (const [g, d] of [[f, 0], [rear, 0]] as const) plate(g, [[-1.3, y + 3.2], [-0.95, y + 3.55], [-0.4, y + 3.85], [0.4, y + 3.85], [0.95, y + 3.55], [1.3, y + 3.2]], -0.25, d, [0, y + 3.45], g === f);
    const oval = (a: number, b: number, n: number): Pt[] => Array.from({ length: n }, (_, k) => { const t = -k / n * Math.PI * 2; return [a * Math.cos(t), y + 1.6 + b * Math.sin(t)]; });
    const n = detail ? 8 : 20;
    plate(f, oval(0.72, 0.95, n), 0, 0.12, [0, y + 1.6], !detail);
    kit.material = 'limeGrey'; plate(f, oval(0.52, 0.74, n), 0.12, 0.13, [0, y + 1.6], false);
    if (!detail) {
      kit.material = 'stoneDark'; f.block(-0.05, 0.05, y + 1.05, y + 2.15, 0.13, 0.19); f.block(-0.28, 0.28, y + 1.72, y + 1.82, 0.13, 0.19);
      kit.material = 'stone';
      for (const s of [-1, 1]) { const p = f.at(s * 2.55, 0, -0.25); turned(kit, p.x, p.z, [[0.12, y + 0.64], [0.23, y + 0.8], [0.23, y + 0.95], [0, y + 1.12]], 8); }
    }
  }
  const p = f.at(0, 0, -0.25);
  kit.material = 'stone'; turned(kit, p.x, p.z, [[0.42, y + (detail === 2 ? 2.9 : 3.8)], [0.26, y + 4.2], [0.2, y + 4.6]], detail === 2 ? 4 : 8, Math.PI / 4);
  latin(kit, p.x, p.z, y + 4.55, 2.4, detail);
}

export const santaJusta: Builder = (kit, it, ground, detail, year) => {
  const x0 = C - HALF, x1 = C + HALF, t = OUTER[1] - INNER[0], plot: Box = [x0, NAVE_END, x1, FRONT], foot = under(ground, plot);
  const f = facade(kit, C, FRONT, 0, 1), glass = { back: 'glass', trim: 'stone', w: 0.2, depth: 0.32 };

  // the front between its giant piers: plastered towers, the middle of bare stone
  for (const s of [-1, 1]) {
    const u = s * 6.35, a = s < 0 ? -OUTER[0] : INNER[1], b = s < 0 ? -INNER[1] : OUTER[0];
    kit.material = 'white'; pierced(f, a, b, foot, MAIN - 0.75, [[hole(u, 1.45, 7.9, 10.75, 0)]], detail, glass);
    if (detail === 2) continue;
    kit.material = 'stone';
    pediment(f, u, 1.02, 11.05, 0.72, 0.32, detail); f.block(u - 0.36, u + 0.36, 2, 4.2, 0, 0.09);
    niche(f, u, 11.98, 0.56, 1.05, detail);
    if (!detail) { bars(f, u, 1.45, 7.9, 10.75, 2, 4, -0.31); balconet(f, u, 1.02, 7.9); }
  }
  kit.material = 'stone';
  pierced(f, -INNER[0], INNER[0], foot, MAIN - 0.75, [
    detail === 0 ? [hole(-3.12, 0.86, 2.2, 5.45, 0), { u: 0, half: 1.12, y0: SILL, spring: 4.45, rise: 0 }, hole(3.12, 0.86, 2.2, 5.45, 0)] : [hole(-3.12, 0.86, 2.2, 5.45, 0), hole(3.12, 0.86, 2.2, 5.45, 0)],
    [hole(-2.86, 1.28, 7.9, 10.75, 0), hole(2.86, 1.28, 7.9, 10.75, 0)]], detail, { ...glass, w: 0.14 });
  door(f, detail); altarpiece(f, detail); court(kit, ground, detail, year);
  for (const s of [-1, 1]) {
    kit.material = 'stone';
    for (const [a, b] of [OUTER, INNER]) f.block(s < 0 ? -b : a, s < 0 ? -a : b, foot, MAIN - 0.7, 0, 0.28, false, false);
    if (detail === 2) continue;
    pediment(f, s * 2.86, 0.76, 11.05, 0.6, 0.3, detail); niche(f, s * 2.86, 11.86, 0.52, 1, detail);
    if (!detail) {
      bars(f, s * 2.86, 1.28, 7.9, 10.75, 2, 4, -0.31); bars(f, s * 3.12, 0.86, 2.2, 5.45, 1, 4, -0.31); balconet(f, s * 2.86, 0.78, 7.9);
      kit.material = 'stone';
      for (const [a, b] of [OUTER, INNER]) for (const [y0, y1, d] of [[SILL - 0.4, 1.75, 0.38], [MAIN - 1.15, MAIN - 0.95, 0.36]]) f.block(s < 0 ? -b - 0.08 : a - 0.08, s < 0 ? -a + 0.08 : b + 0.08, y0, y1, 0, d);
    }
  }
  if (!detail) { kit.material = 'stone'; for (const s of [-1, 1]) f.block(s < 0 ? -OUTER[0] : INNER[1], s < 0 ? -INNER[1] : OUTER[0], foot, 1.65, 0, 0.12); }

  // the towers: their free sides down to the ground, the cornice round both and the passage between them
  const block: [number, number][] = [[x0, BACK], [x1, BACK], [x1, FRONT], [x0, FRONT]], ledge = (o: number, y0: number, y1: number): [number, number][] =>
    detail === 2 ? [[o * 0.6, y0], [o, y1]] : [[0, y0], [o * 0.35, y0 + 0.08], [o * 0.4, y1 - 0.42], [o * 0.85, y1 - 0.28], [o, y1 - 0.2], [o, y1]];
  for (const s of [-1, 1]) {
    const g = facade(kit, s < 0 ? x0 : x1, (FRONT + BACK) / 2, s, 0), half = (FRONT - BACK) / 2;
    kit.material = 'white'; g.panel(-half, half, foot, MAIN - 0.7, 0);
    if (detail < 2) { kit.material = 'stone'; const e = s < 0 ? half : -half; g.block(Math.min(e, e - Math.sign(e) * 1.1), Math.max(e, e - Math.sign(e) * 1.1), foot, MAIN - 0.7, 0, 0.28); }
  }
  kit.material = 'stone'; swept(kit, block, ledge(0.55, MAIN - 0.75, MAIN));
  const rearOf = (z: number) => facade(kit, C, z, 0, -1);

  const bell = (u: number, w: number, y: number, top: number) => hole(u, w, y, top), wall = TOP - 0.55;
  for (const s of [-1, 1]) {
    const outX = s < 0 ? x0 : x1, inX = C + s * INNER[0], mx = (outX + inX) / 2, u = mx - C, half = t / 2, depth = (FRONT - BACK) / 2, mz = (FRONT + BACK) / 2;
    const open = { back: 'dark', trim: 'stone', w: 0.18, depth: 0.55 };
    // The north tower has two openings, the south one three, the last of them small and to the east (SIPA).
    const sides: [Facade, number, ReturnType<typeof hole>[]][] = [
      [facade(kit, mx, FRONT, 0, 1), half, [bell(0, 1.15, 15.15, 17.95)]],
      [facade(kit, outX, mz, s, 0), depth, [bell(0, 1.15, 15.15, 17.95)]],
      [facade(kit, mx, BACK, 0, -1), half, s > 0 ? [bell(0, 0.8, 15.6, 17.4)] : []],
      [facade(kit, inX, mz, -s, 0), depth, []]];
    for (const [i, [g, h, row]] of sides.entries()) {
      kit.material = 'white';
      // small arches, but the outline of the towers: eight sides near by
      if (!detail && row.length) { g.wall(-h, h, MAIN, wall, row, 8, { depth: open.depth, reveal: 'stoneDark', back: 'dark' }); kit.material = 'stone'; g.surround(row[0], open.w, 0.08, 8); }
      else if (detail < 2 || i !== 3) pierced(g, -h, h, i === 3 ? 16.5 : MAIN, wall, row.length ? [row] : [], detail, open);
      if (detail === 2 || i === 3) continue;
      kit.material = 'limeAsh';
      for (const e of [-1, 1]) g.block(e < 0 ? -h : h - 0.62, e < 0 ? -h + 0.62 : h, MAIN, wall, 0, 0.14);
      if (!detail && row.length) g.block(-0.78, 0.78, row[0].y0 - 0.16, row[0].y0, 0, 0.26);
      if (!detail && row.length && s > 0 && i < 2) { const p = g.at(0, 0, -0.35); kit.material = 'bronze'; turned(kit, p.x, p.z, [[0.42, 15.75], [0.33, 15.95], [0.24, 16.5], [0.1, 16.68]], 10); }
    }
    kit.material = 'stone'; swept(kit, [[Math.min(outX, inX), BACK], [Math.max(outX, inX), BACK], [Math.max(outX, inX), FRONT], [Math.min(outX, inX), FRONT]], ledge(0.36, wall, TOP));
    // a low dome of plastered masonry inside the four spikes
    const r = 2.12, n = detail ? 4 : 8, pointed = (k: number): Pt => { const a = Math.acos(0.3) * k / n; return [(r + 0.9) * Math.cos(a) - 0.9 + 0.12 * k / n, TOP + 0.15 + 2.35 * Math.sin(a) / Math.sin(Math.acos(0.3))]; };
    kit.material = 'limeGrey';
    turned(kit, C + u, mz, detail === 2 ? [[r, TOP], [r * 0.72, TOP + 1.3], [0, TOP + 2.7]] : [[r, TOP], ...Array.from({ length: n + 1 }, (_, k) => pointed(k))], [24, 12, 5][detail]);
    if (detail < 2) { kit.material = 'stone'; turned(kit, C + u, mz, [[0.4, TOP + 2.38], [0.4, TOP + 2.52], [0.17, TOP + 2.6], [0.13, TOP + 2.95], [0.27, TOP + 3.12], [0.27, TOP + 3.26], [0.1, TOP + 3.42], [0.16, TOP + 3.6], [0.04, TOP + 3.78], [0, TOP + 4.25]], detail ? 5 : 8); }
    for (const [px, pz] of [[outX - s * 0.5, FRONT - 0.5], [inX + s * 0.5, FRONT - 0.5], [outX - s * 0.5, BACK + 0.5], [inX + s * 0.5, BACK + 0.5]]) if (detail < 2 || (pz > 0 && Math.abs(px - outX) < 1)) spike(kit, px, pz, TOP, detail);
  }
  // the passage between them: three square-headed windows, the shaped gable over its cornice
  kit.material = 'white';
  const three = [hole(-2.22, 1.2, 14.45, 17.3, 0), hole(0, 1.7, 14.45, 17.3, 0), hole(2.22, 1.2, 14.45, 17.3, 0)];
  pierced(f, -INNER[0], INNER[0], MAIN, wall, [three], detail, { ...glass, w: 0.16 });
  if (!detail) { for (const o of three) bars(f, o.u, 2 * o.half, 14.45, 17.3, o.u ? 2 : 3, 4, -0.31); kit.material = 'stone'; f.block(-3.1, 3.1, 14.25, 14.45, 0, 0.2); }
  const pz = FRONT - 1.2;
  kit.material = 'stone'; f.block(-INNER[0], INNER[0], wall, wall + 0.24, 0, 0.14); f.block(-INNER[0], INNER[0], wall + 0.24, TOP, 0, 0.36);
  kit.quad(f.at(-INNER[0], TOP, 0), f.at(INNER[0], TOP, 0), f.at(INNER[0], TOP, -1.2), f.at(-INNER[0], TOP, -1.2), UP);
  kit.material = 'white'; rearOf(pz).panel(-INNER[0], INNER[0], 16.5, TOP, 0);
  crest(kit, f, detail);
  if (detail === 2) {
    // from afar the openings that make the front are painted on
    kit.material = 'glass';
    for (const s of [-1, 1]) { f.panel(s * 6.35 - 0.72, s * 6.35 + 0.72, 7.9, 10.75, 0.05); f.panel(s * 2.86 - 0.64, s * 2.86 + 0.64, 7.9, 10.75, 0.05); }
    for (const o of three) f.panel(o.u - o.half, o.u + o.half, 14.45, 17.3, 0.05);
    kit.material = 'dark'; for (const s of [-1, 1]) f.panel(s * 6.35 - 0.58, s * 6.35 + 0.58, 15.15, 17.7, 0.05);
  }

  // nave, chancel and store step down the hill one behind the other, each with its own gable
  const saddle = (b: Box, eaves: number, ridge: number, ends: readonly ['gable' | 'open', 'gable' | 'open'], windows: number) => {
    const low = under(ground, b), half = (b[3] - b[1]) / 2;
    for (const s of [-1, 1]) {
      const g = facade(kit, s < 0 ? b[0] : b[2], (b[1] + b[3]) / 2, s, 0);
      kit.material = 'white'; pierced(g, -half, half, low, eaves, windows ? [[hole(0, 1.5, eaves - 4.2, eaves - 1.2, 0.35)]] : [], detail, glass);
      if (detail < 2) { kit.material = 'stone'; g.block(-half, half, eaves - 0.42, eaves - 0.12, 0, 0.24); }
    }
    kit.material = 'white'; facade(kit, (b[0] + b[2]) / 2, b[1], 0, -1).panel(-(b[2] - b[0]) / 2, (b[2] - b[0]) / 2, low, eaves, 0);
    tiled(kit, b, eaves, ridge, 'z', detail, { ends, wall: 'white', over: 0.38 });
  };
  const ridge = 20.1, eaves = 15.5;
  saddle([x0, NAVE_END, x1, BACK], eaves, ridge, ['gable', 'open'], 0);
  // The ridge runs on between the towers to the back of the passage.
  kit.material = 'tile';
  for (const s of [-1, 1]) { const y = ridge - (ridge - eaves) * INNER[0] / HALF; kit.quad(v3(C, ridge, BACK), v3(C, ridge, pz), v3(C + s * INNER[0], y, pz), v3(C + s * INNER[0], y, BACK), v3(s * 0.5, 1, 0)); }
  saddle([C - 7.35, CHANCEL_END, C + 7.35, NAVE_END], 14.6, 18.5, ['gable', 'open'], 1);
  saddle([C - 4.6, STORE_END, C + 5.75, CHANCEL_END], 14.6, 17.15, ['gable', 'open'], 0);
  if (detail < 2) {
    // a little bell-cot on the nave's rear gable, crosses of stone on both
    const z = NAVE_END + 0.3;
    kit.material = 'stone'; latin(kit, C, z, ridge, 1.5, detail); latin(kit, C, CHANCEL_END + 0.2, 18.45, 1.3, detail);
    const g = rearOf(NAVE_END); kit.material = 'glass'; g.panel(-0.35, 0.35, 18.75, 19.3, 0.04);
  }

  // on the right the sacristy under a single slope, before it since 1946 the friars' house
  const side = (b: Box, low: number, high: number, rows: ReturnType<typeof hole>[], front: boolean) => {
    const deep = under(ground, b), g = facade(kit, b[2], (b[1] + b[3]) / 2, 1, 0), half = (b[3] - b[1]) / 2, w = (b[2] - b[0]) / 2;
    kit.material = 'white'; pierced(g, -half, half, deep, low, rows.length ? [rows] : [], detail, glass);
    for (const [z, n] of [[b[1], -1], [b[3], 1]] as const) {
      if (front && n < 0) continue; // it leans on the sacristy
      const e = facade(kit, (b[0] + b[2]) / 2, z, 0, n), us = [-1.7, 1.7];
      kit.material = 'white'; pierced(e, -w, w, deep, low, front && n > 0 ? [us.map((u) => hole(u, 1, 1.6, 3.4, 0)), us.map((u) => hole(u, 1, 5.4, 7.2, 0))] : [], detail, glass);
    }
    leanTo(kit, b, 'r', low, high, detail, { wall: 'white' });
  };
  side([x1, -29, 12.1, -17.7], 10.3, 13.2, [hole(-2.4, 1.1, 6.9, 8.7, 0), hole(2.4, 1.1, 6.9, 8.7, 0)], false);
  if (year >= 1946) side([x1, -17.7, 12.3, 0], 9.8, 11.95, [-6, -2, 2, 6].map((u) => hole(u, 1, 6.6, 8.3, 0)), true);
};
