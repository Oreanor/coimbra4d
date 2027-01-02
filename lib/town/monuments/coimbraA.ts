import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import {
  facade, front, ledge, pilaster, rail, rowLayout, scroll, shaped, v3, wing,
  type Box, type Detail, type Facade, type MeshKit, type Row, type Skin,
} from './modernParts.ts';

// Coimbra-A, contour 202. See dossiers/today/largo-das-ameias for the survey
// and the elevation on p. 225 of the 1933 CP bulletin. Local +x faces Ameias.
const skin: Skin = { wall: 'limeCream', trim: 'white', roof: 'tile' };
// Heights over 21 m. LiDAR of 2024: walls 10.65, cornice 9.1, gutters 10.3 and
// 9.85 at the drums, gallery 1.0. The rest from the elevation, 29.4 px a metre
// between that gallery and that wall top.
const floor = 1, top = 10.65, gutter = 10.3, low = 9.85;
// How far the street lies under the floor before the entrance and before the baggage office. Until the avenue was raised for the bridge of 1954 eleven steps led up
// (CP bulletin of 1933, p. 224; 1.9 and 2.3 m on its elevation, p. 225). Today by the laser survey of 2024.
const streetUnder = (year: number) => year < 1955 ? { front: 1.9, side: 2.3 } : { front: 1, side: 1.9 };
const upper: Row = { y: 6.57, t: 8.1, w: 0.58, bars: [2, 3], frame: 0.15 };
const lower: Row = { y: 2.2, t: 4.7, w: 0.58, bars: [2, 4], frame: 0.16 };
const door: Row = { ...lower, y: floor, t: 3.95, bars: [2, 5] };
const up = v3(0, 1, 0);

// The lower moulding stops at the windows of the upper floor, `gaps`.
function cornice(f: Facade, from: number, to: number, detail: Detail, gaps: readonly number[] = []) {
  if (detail === 2) return;
  f.kit.material = 'stoneDark';
  f.block(from, to, -3.2, floor - 0.08, 0, 0.06);
  f.kit.material = 'white';
  let start = from;
  for (const u of [...gaps, Infinity]) {
    const end = Math.min(to, u - upper.w - upper.frame!);
    if (end > start) ledge(f, start, end, 7, 7.35, 0.2, detail);
    start = u + upper.w + upper.frame!;
  }
  ledge(f, from, to, 8.7, 9.07, 0.42, detail);
  ledge(f, from, to, floor, floor + 0.12, 0.17, detail);
}

/** Where the windows of a face stand, as front() sets them. */
const bays = (from: number, to: number, o: { n?: number; step?: number }) => {
  const { n, pitch } = rowLayout(to - from, [lower, upper], o);
  return Array.from({ length: n }, (_, i) => (from + to) / 2 + (i - (n - 1) / 2) * pitch);
};

// A tiled roof that rises behind its parapet.
function sunk(kit: MeshKit, box: Box, rise: number, detail: Detail, inset = 0.35) {
  const [x0, z0, x1, z1] = box, base = detail === 2 ? top : gutter;
  wing(kit, { box: [x0 + inset, z0 + inset, x1 - inset, z1 - inset], eaves: base, rise: rise - (base - gutter), skin, roof: 'hip', hide: 'frbl', over: 0 }, () => 0, detail);
}

// Three round-headed windows on the outer quadrant. Subdivide by bays so the
// window reveals follow the faces of the drum instead of cutting through them.
function ticketOffice(kit: MeshKit, side: number, detail: Detail) {
  const x = side < 0 ? -13.1 : 13.9, z = -5.38, r = 5.3;
  if (detail === 2) {
    kit.material = skin.wall;
    turned(kit, x, z, [[r, -3.2], [r, top]], 8);
    kit.material = skin.roof;
    turned(kit, x, z, [[r, top], [0, 11.6]], 8);
    return;
  }
  const half = r * Math.sin(Math.PI / 12), apothem = r * Math.cos(Math.PI / 12), inner = r - 0.35;
  for (let i = 0; i < 12; i++) {
    const a = (i + 0.5) * Math.PI / 6, nx = side * Math.cos(a), nz = Math.sin(a);
    const f = facade(kit, x + nx * apothem, z + nz * apothem, nx, nz);
    // The inner half stands in the building and has no parapet of its own.
    const open = i < 5 || i > 9, high = open ? top : low;
    const rows: Row[] = i < 3 ? [{ y: 2.48, t: 5.09, w: 0.9, rise: 0.9, frame: 0.16, bars: [5, 6] }] : [];
    front(f, -half, half, -3.2, high, rows, skin, detail, { n: 1 });
    if (open) {
      const at = (k: number, q: number, y: number) => v3(x + side * q * Math.cos(k * Math.PI / 6), y, z + q * Math.sin(k * Math.PI / 6));
      kit.material = 'white';
      kit.quad(at(i, r, top), at(i + 1, r, top), at(i + 1, inner, top), at(i, inner, top), up);
      kit.material = skin.wall;
      kit.quad(at(i, inner, low), at(i + 1, inner, low), at(i + 1, inner, top), at(i, inner, top), v3(-nx, 0, -nz));
      for (const [k, s] of [[i, -1], [i + 1, 1]]) if (k === 5 || k === 10) {
        const t = k * Math.PI / 6;
        kit.quad(at(k, inner, low), at(k, r, low), at(k, r, top), at(k, inner, top), v3(-s * side * Math.sin(t), 0, s * Math.cos(t)));
      }
    }
    if (i < 4 || i === 11) cornice(f, -half, half, detail);
    if (i < 3) pilaster(f, -half + 0.11, 0.1, 2.1, 7, 0.08, detail);
  }
  kit.material = 'tile';
  turned(kit, x, z, [[r, low], [0.18, 11.6]], 12);
}

// Stout, 1.5 m high, bellied over the foot, as on both photographs.
function obelisk(kit: MeshKit, x: number, z: number, y: number, detail: Detail) {
  const line: [number, number][] = detail ? [[0.36, 0], [0, 1.5]] : [[0.38, 0], [0.38, 0.22], [0.25, 0.3], [0.37, 0.55], [0.2, 1.15], [0.24, 1.22], [0, 1.5]];
  turned(kit, x, z, line.map(([r, h]) => [r, y + h]), 4, Math.PI / 4);
}

/** The two lamps on the ends of the steps, gone by 1965 or so (they stand on portugal-515 of 1937, delcampe-2663503985, delcampe-2663502986 and gaps1-337 of 1954,
 * no more on portugal-742). Where in the frame of the building, and how high over its zero their globes hang. */
export const STEP_LAMPS = { at: [[0.35 - 6.9, 8.2], [0.35 + 6.9, 8.2]] as const, globes: 3.35, until: 1965 };
/** A pale post with four globes of milk glass hung from scrolled arms. */
function stepLamp(kit: MeshKit, x: number, z: number, detail: Detail) {
  const foot = floor - 0.1, n = 9, y = STEP_LAMPS.globes;
  // (from afar a post, one thin plate for each pair of arms and eight faces to a globe)
  if (detail) {
    kit.material = 'stone'; turned(kit, x, z, [[0.1, foot], [0, foot + 3.9]], 3);
    for (const [c, s] of [[1, 0], [0, 1]]) for (const side of [1, -1]) kit.quad(v3(x - c * 0.78, foot + 2.82, z - s * 0.78), v3(x + c * 0.78, foot + 2.82, z + s * 0.78), v3(x + c * 0.78, foot + 2.9, z + s * 0.78), v3(x - c * 0.78, foot + 2.9, z - s * 0.78), v3(-s * side, 0, c * side));
    kit.material = 'white';
    for (const [c, s] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const e of [1, -1]) for (const g of [1, -1]) for (const [h, up] of [[0.26, 1], [-0.22, -1]]) {
      const mx = x + c * 0.78, mz = z + s * 0.78; kit.tri(v3(mx + e * 0.2, y, mz), v3(mx, y, mz + g * 0.2), v3(mx, y + h, mz), v3(e, up, g));
    }
    return;
  }
  kit.material = 'stone';
  turned(kit, x, z, [[0.17, foot], [0.17, foot + 0.12], [0.11, foot + 0.2], [0.08, foot + 0.5], [0.05, foot + 2.3], [0.085, foot + 2.38], [0.05, foot + 2.46], [0.045, foot + 3.1], [0.075, foot + 3.2], [0.02, foot + 3.34], [0.006, foot + 3.62]], n);
  for (const [c, s] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const on = (r: number, h: number) => v3(x + c * r, foot + h, z + s * r), bend = [[0, 2.42], [0.16, 2.72], [0.38, 2.96], [0.6, 3], [0.74, 2.9], [0.78, 2.74]];
    kit.material = 'stone';
    for (let i = 1; i < bend.length; i++) kit.beam(on(bend[i - 1][0], bend[i - 1][1]), on(bend[i][0], bend[i][1]), 0.04, 0.04, v3(-s, 0, c));
    kit.beam(on(0.03, 2.9), on(0.4, 2.62), 0.025, 0.025, v3(-s, 0, c));
    kit.material = 'white';
    turned(kit, x + c * 0.78, z + s * 0.78, [[0.02, y - 0.24], [0.12, y - 0.2], [0.195, y - 0.09], [0.21, y + 0.02], [0.17, y + 0.14], [0.08, y + 0.24], [0.07, y + 0.32]], n);
  }
}

function entrance(kit: MeshKit, detail: Detail, year: number) {
  const f = facade(kit, 0.35, 2, 0, 1);
  const arches: Row[] = [{ y: floor, t: 4.5, w: 1.2, rise: 1.2, frame: 0.23, bars: [4, 6] }];
  const hall: Box = [-7.95, -8.45, 8.65, 2];
  wing(kit, { box: hall, roof: 'flat', eaves: gutter, rise: 0, parapet: top - gutter,
    skin: { ...skin, wall: 'stone' }, faces: { b: arches }, step: 5.5, hide: 'f' }, () => -2, detail);
  sunk(kit, hall, 2.65, detail);
  front(f, -5.5, 5.5, -2, top, arches, { ...skin, wall: 'stone' }, detail, { n: 3, far: 3 });
  kit.material = 'stone';
  f.panel(-8.3, -5.5, -2, top, 0);
  f.panel(5.5, 8.3, -2, top, 0);
  cornice(f, -8.3, 8.3, detail);
  if (detail === 2) {
    kit.material = 'stone';
    kit.box(0.35, 0.4, top, 14.2, 2, 1.9);
    return;
  }
  kit.material = 'stone';
  // The clock stands above a short transverse ridge, not on an isolated panel.
  wing(kit, { box: [-1.45, -2.35, 2.15, 1.65], eaves: 12.95, rise: 1.15,
    foot: 10.8, roof: 'gable', along: 'z', over: 0.12, hide: 'f', skin }, () => 0, detail);
  kit.material = 'stone';
  // Volutes lead up to the clock; an obelisk stands on each shoulder.
  shaped(f, 0, [...scroll(3.2, 1.98, top, 12.3, detail ? 2 : 6), [1.98, 13.5]], -0.5, 0.35, true);
  kit.material = 'white';
  shaped(f, 0, [[2.4, 13.5], [2.4, 13.74]], -0.6, 0.5, true);
  kit.material = 'stone';
  shaped(f, 0, [[1.8, 13.74], [0.02, 14.9]], -0.5, 0.4, true);
  kit.material = 'white';
  for (const sign of [-1, 1]) {
    const u = sign * 6.7;
    shaped(f, u, [[1.63, 9.07], [0.02, 10.2]], 0, 0.31);
    kit.material = 'stoneDark';
    shaped(f, u, [[1.08, 9.22], [0.02, 9.95]], 0.31, 0.33);
    kit.material = 'white';
    pilaster(f, u + sign * 1.32, 0.25, floor, 8.7, 0.22, detail);
    for (const pos of [5.9, 7.95]) obelisk(kit, 0.35 + sign * pos, 1.75, top, detail);
    obelisk(kit, 0.35 + sign * 2.1, 1.95, 13.74, detail);
  }
  {
    const clock = 12.15;
    for (const [radius, depth, material] of [[1.2, 0.37, 'stoneDark'], [1, 0.4, 'white']] as const) {
      kit.material = material;
      kit.fan(Array.from({ length: 24 }, (_, i) => f.at(radius * Math.cos(i * Math.PI / 12), clock + radius * Math.sin(i * Math.PI / 12), depth)), f.out);
    }
    kit.material = 'iron';
    f.panel(-0.045, 0.045, clock - 0.03, clock + 0.85, 0.43);
    f.panel(-0.03, 0.58, clock - 0.04, clock + 0.05, 0.44);
    if (!detail) for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const p = (r: number) => f.at(r * Math.sin(a), clock + r * Math.cos(a), 0.43);
      kit.beam(p(0.8), p(0.93), 0.06, 0.04, f.out);
    }
    kit.material = 'white';
    for (const u of [-5.5, -11 / 6, 11 / 6, 5.5]) {
      pilaster(f, u, 0.16, floor, 7, 0.19, detail);
      kit.beam(f.at(u, 4.12, 0.2), f.at(u, 4.98, 2.45), 0.17, 0.19, v3(1, 0, 0));
    }
  }
  kit.material = 'stoneDark';
  for (const sign of [-1, 1]) f.block(sign * 6.9 - 1, sign * 6.9 + 1, -1.5, floor - 0.1, 0, 6.8);
  if (year < STEP_LAMPS.until) for (const [x, z] of STEP_LAMPS.at) stepLamp(kit, x, z, detail);
  const count = detail ? 4 : 11, { front: down } = streetUnder(year);
  kit.material = 'stoneOld';
  for (let i = 0; i < count; i++) {
    const d = 3.1 + 3.7 * i / count, y = floor - down * i / count;
    kit.material = 'stoneOld';
    f.block(-5.9, 5.9, -down, y, 0, d);
    if (!detail) {
      kit.material = 'stone';
      f.block(-5.9, 5.9, y - 0.045, y, d, d + 0.04);
    }
  }
  // Iron and glass canopy, three shallow segmental roofs in an 11 × 3 m frame.
  const n = detail === 0 ? 8 : 2;
  for (const mid of [-11 / 3, 0, 11 / 3]) {
    const point = (i: number, d: number) => f.at(mid + (i / n - 0.5) * 11 / 3, 4.98 + 0.46 * Math.sin(i * Math.PI / n), d);
    for (let i = 0; i < n; i++) {
      kit.material = 'glassRoof';
      kit.quad(point(i, 0), point(i + 1, 0), point(i + 1, 3), point(i, 3), up);
      kit.quad(point(i, 0), point(i + 1, 0), point(i + 1, 3), point(i, 3), v3(0, -1, 0));
      kit.material = 'iron';
      kit.beam(point(i, 3), point(i + 1, 3), 0.08, 0.12, f.out);
      if (i % 2 === 0) kit.beam(point(i, 0), point(i, 3), 0.07, 0.1, up);
    }
  }
}

function ameias(kit: MeshKit, detail: Detail, year: number) {
  // The projecting baggage office interrupts the two three-bay end sections.
  for (const [x, start, end, count] of [[19.2, 10.8, 22, 3], [20.9, 22, 37.8, 5], [19.2, 37.8, 49.7, 3]]) {
    const f = facade(kit, x, 0, 1, 0);
    front(f, start, end, -3.2, top, [count === 5 ? door : lower, upper], skin, detail, { n: count });
    if (detail === 2) continue;
    cornice(f, start, end, detail, bays(start, end, { n: count }));
    kit.material = 'white';
    for (let i = 0; i <= count; i++) {
      const u = start + i * (end - start) / count;
      pilaster(f, Math.max(start + 0.22, Math.min(end - 0.22, u)), 0.18, 2.1, 7, 0.15, detail);
    }
    if (count === 5) {
      for (const u of [24.55, 35.25]) shaped(f, u, [[2.4, 9.07], [0.02, 10.2]], 0, 0.35);
      // The laser survey of 2024 finds no roof over this gallery any more.
      if (year > 2000) continue;
      kit.material = 'lead';
      f.block(22.78, 37.03, 4.1, 4.24, 0, 2.4);
      if (!detail) for (let u = 23; u < 37; u += 2.75) {
        kit.material = 'iron';
        kit.beam(f.at(u, 5.1, 0), f.at(u, 4.24, 2.1), 0.09, 0.1, v3(0, 0, 1));
      }
    }
  }
  if (detail === 2) return;
  const gallery = facade(kit, 19.2, 0, 1, 0);
  kit.material = 'stoneDark';
  gallery.block(19, 41, -3.2, floor - 0.03, 0, 4.25);
  rail(gallery, 19, 41, floor, 1.04, 4.18, 'iron', detail, false);
  const count = detail ? 5 : 15, { side: down } = streetUnder(year);
  kit.material = 'stoneOld';
  for (let i = 0; i < count; i++) gallery.block(14 + i * 5 / count, 19, -2, floor - (count - 1 - i) * down / count, 1.5, 4.23);
}

function platforms(kit: MeshKit, detail: Detail) {
  for (const [x, z, hx, hz] of [[0, -11.85, 10.85, 3.45], [-7.45, -32.5, 3.45, 17.2], [7.4, -32.5, 3.25, 17.2], [-15.6, -42.75, 4.7, 6.95]]) {
    if (detail === 2) {
      kit.material = 'lead';
      kit.quad(v3(x-hx, 5.17, z-hz), v3(x+hx, 5.17, z-hz), v3(x+hx, 5.17, z+hz), v3(x-hx, 5.17, z+hz), up);
      continue;
    }
    kit.material = 'paving';
    kit.box(x, z, -2.5, floor - 0.07, hx, hz);
    kit.material = 'lead';
    kit.box(x, z, 4.98, 5.17, hx, hz);
    kit.material = 'iron';
    const post = (a: number, b: number) => kit.box(a, b, floor - 0.07, 5, 0.08, 0.08);
    if (x === 0) for (const a of [-4.25, 0, 4.25]) post(a, -14.9);
    else for (let b = z - hz + 0.4; b < z + hz; b += 6.85) post(x - Math.sign(x) * (hx - 0.42), b);
  }
  // Plot 96 continues beyond the passenger building. CMC 2024 and DGT
  // 2025 retain the broad riverside roof and the narrower opposite one.
  for (const river of [true, false]) {
    const end = river ? -116 : -113.8;
    const section = (t: number) => {
      const z = -49.7 + (end + 49.7) * t;
      const left = river ? -20.3 + 1.65 * t : 4.15 + .42 * t;
      const right = river ? -4 - 2.1 * t : 10.65 - 2.19 * t;
      const crown = river ? -13 + .65 * t : 6.2;
      return {z, left, right, crown};
    };
    const a = section(0), b = section(1);
    const edge = (y: number) => [
      v3(a.left, y, a.z), v3(b.left, y, b.z), v3(b.right, y, b.z), v3(a.right, y, a.z)
    ];
    const [l, m, n, r] = edge(5);
    const h = v3(a.crown, river ? 6.02 : 4.8, a.z);
    const k = v3(b.crown, river ? 5.65 : 4.8, b.z);
    kit.material = 'lead';
    kit.quad(l, m, k, h, up);
    kit.quad(h, k, n, r, up);
    if (river) {
      const joint = v3(0, 0, 1);
      kit.tri(l, h, r, joint);
      kit.tri(r, h, l, v3(0, 0, -1));
    }
    // The underside hangs a little lower and folds along the same diagonals: two warped sheets must not cross.
    const down = v3(0, -1, 0), [hl, kl, ll, ml, nl, rl] = [h, k, l, m, n, r].map(p => v3(p.x, p.y - .07, p.z));
    kit.quad(ll, hl, kl, ml, down);
    kit.quad(hl, rl, nl, kl, down);
    for (const [a0, a1, b1, b0, out] of [[l, m, ml, ll, v3(-1, 0, 0)], [n, r, rl, nl, v3(1, 0, 0)],
      [m, k, kl, ml, v3(0, 0, -1)], [k, n, nl, kl, v3(0, 0, -1)]] as const) kit.quad(a0, a1, b1, b0, out);
    if (detail === 2) continue;
    kit.material = 'paving';
    const deck = edge(floor - .07), base = edge(-3.4);
    kit.quad(deck[0], deck[1], deck[2], deck[3], up);
    for (let i = 0; i < 3; i++) {
      const normal = i === 1 ? v3(0, 0, -1) : v3(i - 1, 0, 0);
      kit.quad(deck[i], deck[i+1], base[i+1], base[i], normal);
    }
    // The spacing follows the surviving run beside the station.
    kit.material = 'iron';
    for (let i = 0; i < 10; i++) {
      const t = (i + .95) / 10;
      const {z, left, right, crown} = section(t);
      const post = (x: number) => kit.box(x, z, floor - .07, river ? 4.94 : 4.84, .08, .08);
      post(left + .46);
      if (river) post(right - .46);
      const centre = v3(crown, river ? 5.94 - .37 * t : 4.72, z);
      kit.beam(v3(left, 4.92, z), centre, .13, .16, up);
      kit.beam(centre, v3(right, 4.92, z), .13, .16, up);
      if (detail === 0) kit.beam(v3(left + .3, 4.76, z), v3(right - .3, 4.76, z), .13, .14, up);
    }
  }
}

export const coimbraA: Builder = (kit, _it, ground, detail, year) => {
  const rows = [lower, upper], step = 3.55;
  for (const side of [-1, 1]) {
    const river = side < 0;
    const x0 = river ? -18.9 : 10.1, x1 = river ? -10.4 : 19.2;
    const end = river ? -35.8 : -49.7, box: Box = [x0, end, x1, -10.8];
    wing(kit, { box, roof: 'flat', eaves: gutter, rise: 0, parapet: top - gutter, rows, skin,
      faces: { f: [] }, hide: river ? '' : 'r', step }, ground, detail);
    sunk(kit, box, 1.6, detail);
    if (river) {
      const f = facade(kit, x0, (end - 10.8) / 2, -1, 0), half = (-10.8 - end) / 2;
      cornice(f, -half, half, detail, bays(-half, half, { step }));
    }
    // Narrow links between the straight wings, the rotundas and the hall.
    const [l0, l1] = river ? [-13.1, -7.5] : [7.9, 13.9];
    wing(kit, { box: [l0, -11.2, l1, -1.75], eaves: low, rise: 1.4, skin, over: 0.02 }, ground, detail);
    kit.material = skin.wall;
    kit.box((x0 + x1) / 2, -9.45, -3.2, low, (x1 - x0) / 2 - 0.22, 1.46);
    if (detail < 2) {
      const from = river ? -9.3 : 8.65, to = river ? -7.95 : 10.1, back = river ? [-10.4, -7.95] : [8.65, 10.1];
      kit.box((from + to) / 2, -1.93, low - 0.4, top, (to - from) / 2, 0.19);
      kit.box((back[0] + back[1]) / 2, -11.02, low - 0.4, top, (back[1] - back[0]) / 2, 0.19);
      kit.box(river ? x0 + 0.4 : x1 - 0.4, -9.45, low - 0.4, top, 0.19, 1.46);
      cornice(facade(kit, river ? x0 + 0.2 : x1 - 0.2, -9.45, side, 0), -1.4, 1.4, detail);
      cornice(facade(kit, (from + to) / 2, -1.74, 0, 1), -(to - from) / 2, (to - from) / 2, detail);
    }
    ticketOffice(kit, side, detail);
  }
  // The baggage office stands out from the wing under a higher roof across it.
  wing(kit, { box: [17.6, -37.8, 20.9, -22], roof: 'flat', eaves: gutter, rise: 0, parapet: top - gutter, skin, hide: 'lr' }, ground, detail);
  sunk(kit, [10.1, -37.8, 20.9, -22], 2, detail);
  entrance(kit, detail, year);
  ameias(kit, detail, year);
  platforms(kit, detail);
  if (detail === 0) for (const [x, z, top] of [[-13, -25, 12], [12.4, -15, 12], [12.4, -20, 12], [12.4, -26, 12.35], [12.4, -36.5, 13.6]]) {
    kit.material = 'limeCream';
    kit.box(x, z, 10.1, top - 0.16, 0.22, 0.28);
    kit.material = 'stoneDark';
    kit.box(x, z, top - 0.16, top, 0.31, 0.36);
  }
};
