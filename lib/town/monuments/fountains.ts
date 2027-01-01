import type { Builder } from '../build.ts';
import { jet } from '../flow.ts';
import { disc, roll, shield } from './cruzCarving.ts';
import { facade, rect, swept, turned, UP, v3, type Detail, type Facade, type MeshKit } from './medievalKit.ts';
import { flat } from './medievalParts.ts';
import { footOf, front, wing } from './modernParts.ts';
import { samson } from './samson.ts';

// Fronts in metres. The uncertainty of the early views, dates and positions is
// recorded in the cards and sites/coimbra-timeline/dossiers/fountains.md.
function bica(f: Facade, level: number, water: number, detail: Detail, reach: number, radius: number) {
  if (detail === 2) return;
  const { kit, at } = f;
  if (detail === 1) {
    kit.material = 'iron'; kit.beam(at(0, level, 0), at(0, level, 0.398), 0.094, 0.094, UP);
    kit.material = 'water'; kit.beam(at(0, level, 0.398), at(0, water, 0.398 + reach), 0.048, 0.048, f.out);
    return;
  }
  kit.material = 'stoneDark';
  disc(f, 0, level, 0.192, 0, 0.065, 12);
  kit.material = 'stone';
  disc(f, 0, level, 0.147, 0.065, 0.093, 12);
  kit.material = 'iron';
  disc(f, 0, level, 0.085, 0.093, 0.158);
  kit.beam(at(0, level, 0.14), at(0, level - 0.036, 0.38), 0.082, 0.082, UP);
  disc(f, 0, level - 0.036, 0.058, 0.349, 0.398);
  jet(kit, at(0, level - 0.036, 0.398), at(0, water, 0.398 + reach), radius, 0, 0.041);
}

const sansao: Builder = (kit, _m, ground, detail, year) => {
  const z = -2.6, n = [40, 12, 8][detail];
  const y = Math.max(0, ...[-1.85, 0, 1.85].flatMap(x => [ground(x, z - 1.6), ground(x, z + 1.6)]));
  const stone = footOf(ground, [-2.6, -5.2, 2.6, 0]), water = y + 0.88;
  if (detail === 2) {
    kit.material = 'stoneOld';
    turned(kit, 0, z, [[2.6, stone], [2.6, y + 0.25], [2.01, y + 0.29], [2.01, y + 1.01]], n);
    kit.material = 'water'; turned(kit, 0, z, [[1.8, y + 1.02]], n);
    kit.material = 'stone'; kit.box(0, z, y + 1, y + (year < 1592 ? 2.07 : 2.48), 0.518, 0.518);
    if (year >= 1592 && year < 1819) samson(kit, y + 2.48, z, detail);
    return;
  }
  kit.material = 'stoneDark';
  turned(kit, 0, z, [[2.6, stone], [2.6, y + 0.127], [2.56, y + 0.164]], n);
  kit.material = 'stoneOld';
  turned(kit, 0, z, [[2.295, y + 0.164], [2.295, y + 0.298], [2.264, y + 0.329]], n);
  kit.material = 'stone';
  turned(kit, 0, z, [[2.035, y + 0.329], [2.035, y + 0.433], [1.961, y + 0.498],
    [1.992, y + 0.873], [2.072, y + 0.934], [2.072, y + 0.998], [2.026, y + 1.038],
    [1.807, y + 1.038], [1.779, y + 1.005], [1.779, y + 0.65]], n);
  if (!detail) {
    // Radial joints in the individual coping stones.
    kit.material = 'stoneOld';
    for (let i = 0; i < n; i += 2) {
      const t = 2 * Math.PI * i / n;
      const p = (r: number, h: number) => v3(Math.cos(t) * r, y + h, z + Math.sin(t) * r);
      kit.beam(p(1.805, 1.039), p(2.027, 1.039), 0.012, 0.005, UP);
      kit.beam(p(1.964, 0.498), p(1.994, 0.874), 0.012, 0.006, v3(Math.cos(t), 0, Math.sin(t)));
    }
  }
  kit.material = 'water';
  turned(kit, 0, z, [[1.779, water]], n);
  if (year < 1592) {
    // Only the heavy centre of T on Hoefnagel's view is legible.
    kit.material = 'stoneOld';
    turned(kit, 0, z, [[0.633, water - 0.05], [0.633, y + 1.06], [0.49, y + 1.17],
      [0.49, y + 1.74], [0.572, y + 1.8], [0.572, y + 1.895], [0.429, y + 1.97], [0.12, y + 2.12]], 8, Math.PI / 8);
    for (const s of [-1, 1]) bica(facade(kit, 0, z + s * 0.45, 0, s), y + 1.46, water, detail, 0.495, 0.35);
    return;
  }
  const post = rect(-0.455, z - 0.455, 0.455, z + 0.455);
  kit.material = 'stoneOld';
  swept(kit, post, [[0.21, water - 0.03], [0.21, y + 1.021], [0.17, y + 1.079], [0.131, y + 1.106],
    [0.131, y + 1.193], [0.036, y + 1.32], [0.036, y + 1.392], [0, y + 1.398], [0, y + 2.117]]);
  kit.material = 'stone';
  swept(kit, post, [[0, y + 2.117], [0.064, y + 2.161], [0.064, y + 2.202],
    [0.161, y + 2.307], [0.161, y + 2.366], [0.197, y + 2.4], [0.197, y + 2.471]]);
  for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const face = facade(kit, 0.455 * dx, z + 0.455 * dz, dx, dz);
    if (!detail) {
      kit.material = 'stone';
      for (const s of [-1, 1]) face.block(s * 0.393 - 0.027, s * 0.393 + 0.027, y + 1.398, y + 2.117, 0, 0.035);
    }
    bica(face, y + 1.793, water, detail, 0.514, 0.35);
  }
  if (year < 1819) {
    kit.material = 'stoneAncaOld';
    swept(kit, post, [[0.037, y + 2.471], [0.037, y + 2.544], [-0.014, y + 2.596]]);
    samson(kit, y + 2.596, z, detail);
  }
};

// Hoefnagel V. The description says that three outlets seemed to make nine.
// Here each stream fans into three as it falls into the tazza.
/** The bowl on a foot of Hoefnagel's V. look.basin: his Q on the market square: the same over a round tank, with three plain jets. */
const saoJoaoBasin: Builder = (kit, it, ground, detail) => {
  const n = [32, 10, 8][detail], z = -2.05, tank = it.look?.basin === true, land = Math.max(0, ...Array.from({ length: 8 }, (_, i) => ground(2.05 * Math.cos(i * Math.PI / 4), z + 2.05 * Math.sin(i * Math.PI / 4)) - 0.1)), y = land + (tank ? 0.3 : 0);
  kit.material = 'stoneDark';
  turned(kit, 0, z, [[2.05, footOf(ground, [-2.05, -4.1, 2.05, 0])], [2.05, land + 0.14]], n);
  if (tank) {
    kit.material = 'stoneOld'; turned(kit, 0, z, [[1.98, land + 0.14], [1.98, land + 0.66], [1.76, land + 0.66], [1.76, land + 0.3]], n);
    if (detail < 2) { kit.material = 'water'; turned(kit, 0, z, [[1.77, land + 0.52]], n); }
  }
  if (detail === 2) {
    kit.material = 'stone';
    turned(kit, 0, z, [[0.682, y + 0.14], [0.302, y + 0.66], [0.45, y + 1.045],
      [1.476, y + 1.51], [1.476, y + 1.637]], n);
    turned(kit, 0, z, [[0.194, y + 1.637], [0.146, y + 2.677]], 5);
    return;
  }
  kit.material = 'stoneOld';
  turned(kit, 0, z, [...(tank ? [[0.834, land + 0.14]] as [number, number][] : [[1.731, y + 0.14], [1.731, y + 0.296]] as [number, number][]), [0.834, y + 0.296],
    [0.834, y + 0.382], [0.591, y + 0.451], [0.37, y + 0.537], [0.291, y + 0.74],
    [0.302, y + 0.86], [0.464, y + 1.05]], n);
  kit.material = 'stone';
  turned(kit, 0, z, [[0.46, y + 1.05], [0.719, y + 1.11], [1.16, y + 1.295],
    [1.392, y + 1.509], [1.473, y + 1.563], [1.473, y + 1.647], [1.31, y + 1.647], [1.28, y + 1.45]], n);
  const water = y + 1.557;
  kit.material = 'water';
  turned(kit, 0, z, [[1.296, water]], n);
  kit.material = 'stone';
  turned(kit, 0, z, [[0.27, water - 0.04], [0.24, y + 1.71], [0.143, y + 1.835],
    [0.143, y + 2.133], [0.23, y + 2.267], [0.23, y + 2.324], [0.12, y + 2.4],
    [0.149, y + 2.53], [0.112, y + 2.624], [0.023, y + 2.679]], 12);
  if (detail) return;
  for (const t of [0, 2 * Math.PI / 3, 4 * Math.PI / 3]) {
    const f = facade(kit, 0, z, Math.sin(t), Math.cos(t));
    kit.material = 'iron';
    f.block(-0.065, 0.065, y + 2.155, y + 2.268, 0.12, 0.268);
    for (const s of tank ? [0] : [-1, 0, 1]) {
      jet(kit, f.at(0, y + 2.22, 0.268), f.at(s * 0.318, water, s ? 0.886 : 1.075), 0.195, 0.57, s ? 0.023 : 0.041);
    }
  }
};

function trough(kit: MeshKit, x: number, z: number, y: number, half: number, depth: number, rim: number) {
  const tank = rect(x - half, z, x + half, z + depth);
  kit.material = 'stoneOld';
  swept(kit, tank, [[0.085, y], [0.085, y + 0.108], [0, y + 0.173], [0, rim - 0.113]], false);
  kit.material = 'stone';
  swept(kit, tank, [[0, rim - 0.113], [0.052, rim - 0.087], [0.052, rim - 0.023], [0.022, rim],
    [-0.131, rim], [-0.16, rim - 0.025], [-0.16, rim - 0.234]]);
  const water = rim - 0.114;
  kit.material = 'water';
  flat(kit, [x - half + 0.16, z + 0.16, x + half - 0.16, z + depth - 0.16], water);
  return water;
}

// The pedestal in the centre of the replacement was never given its statue.
const sansaoWall: Builder = (kit, _m, ground, detail) => {
  const y = Math.max(0, ground(-2.2, 0), ground(2.2, 0)), foot = footOf(ground, [-2.34, -1.52, 2.34, 0]);
  kit.material = 'stoneDark'; kit.box(0, -0.75, foot, y + 0.125, 2.34, 0.75);
  kit.material = 'paving';
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.588;
    kit.box(x, 0.27, foot, ground(x, 0.52) + 0.042, 0.294, 0.644);
  }
  kit.material = 'stoneOld';
  swept(kit, rect(-2.14, -1.52, 2.14, -1.16), [[0, foot], [0, y + 1.81], [0.072, y + 1.921], [0.072, y + 2.024]]);
  const water = trough(kit, 0, -1.28, y + 0.125, 2.053, 1.109, y + 0.789);
  kit.material = 'stone';
  swept(kit, rect(-0.345, -1.457, 0.345, -0.797), [[0.122, water - 0.05], [0.122, y + 1.021],
    [0, y + 1.132], [0, y + 2.46], [0.108, y + 2.569], [0.108, y + 2.683], [0.072, y + 2.74]]);
  for (const s of [-1, 1]) bica(facade(kit, s * 1.193, -1.16, 0, 1), y + 1.394, water, detail, 0.191, 0.222);
};

// The reservoir at the *east* edge of the old Largo da Feira. On coimbra-288
// there are four courses of points, a grille to the left, and the gable stands
// over the taps, appreciably to the right of the centre of the wall.
const axis = 1.64, faceZ = -1.52;
function diamondFront(f: Facade, y: number, detail: Detail) {
  const { kit, at } = f;
  if (detail === 2) return;
  for (let row = 0; row < 4; row++) for (let col = 0; col < 12; col++) {
    const x = (col - 5.5) * 0.82, h = y + 0.999 + row * 0.572;
    if ((col === 2 || col === 3) && (row === 1 || row === 2)) continue;
    kit.material = ['stone', 'base', 'stone', 'stone', 'stoneOld', 'stone', 'base'][(row * 5 + col * 3) % 7];
    const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(x + a * 0.404, h + b * 0.28, 0.007));
    const apex = at(x, h, 0.135);
    for (let i = 0; i < 4; i++) kit.tri(ring[i], ring[(i + 1) % 4], apex, f.out);
  }
  kit.material = 'stoneOld';
  f.block(-3.284, -1.642, y + 1.288, y + 2.426, 0, 0.049);
  kit.material = 'stone';
  for (const x of [-2.814, -2.112]) f.block(x - 0.056, x + 0.056, y + 1.224, y + 2.394, 0.049, 0.118);
  f.block(-2.907, -2.018, y + 2.394, y + 2.487, 0.028, 0.136);
  f.block(-2.907, -2.018, y + 1.196, y + 1.285, 0.028, 0.143);
  kit.material = 'dark'; f.panel(-2.758, -2.167, y + 1.285, y + 2.394, 0.055);
  kit.material = 'iron';
  for (let i = -2; i <= 2; i++) {
    const x = -2.463 + i * 0.109;
    f.block(x - 0.011, x + 0.011, y + 1.285, y + 2.394, 0.066, 0.088);
  }
  for (const h of [1.589, 2.085]) f.block(-2.758, -2.167, y + h, y + h + 0.029, 0.076, 0.107);
}

function pediment(f: Facade, y: number, detail: Detail, rail: boolean) {
  const { kit, at, out } = f;
  const h = y + 3.227, peak = h + 0.967, half = 1.262;
  kit.material = 'stone';
  for (const d of [0, -0.312]) {
    kit.tri(at(axis - half, h, d), at(axis + half, h, d), at(axis, peak, d), v3(0, 0, d ? -1 : 1));
  }
  for (const s of [-1, 1]) {
    const end = axis + s * half, edge = 5.179 * s, mid = (edge + end) / 2;
    kit.material = 'stoneOld';
    kit.box(mid, faceZ - 0.152, h, h + 0.083, Math.abs(edge - end) / 2, 0.237);
    kit.beam(at(end + s * 0.04, h + 0.029, -0.152), at(axis - s * 0.026, peak + 0.048, -0.152), 0.113, 0.474, out, [true, true]);
    kit.material = 'stoneDark';
    kit.box(mid, faceZ - 0.152, h + 0.083, h + 0.144, Math.abs(edge - end) / 2 + 0.036, 0.274);
    kit.beam(at(end - s * 0.015, h + 0.103, -0.152), at(axis - s * 0.021, peak + 0.118, -0.152), 0.072, 0.548, out, [true, true]);
    if (detail === 2 || !rail) continue;
    kit.material = 'iron';
    const bars = Math.ceil(Math.abs(edge - end) / (detail ? 0.94 : 0.095));
    for (let i = 0; i <= bars; i++) {
      const x = end + (edge - end) * i / bars;
      const r = i % 11 === 0 ? 0.019 : 0.008;
      kit.box(x, faceZ - 0.167, h + 0.144, h + (i % 11 ? 0.878 : 0.941), r, r);
    }
    for (const v of [0.247, 0.805]) kit.box(mid, faceZ - 0.167, h + v, h + v + 0.023, Math.abs(edge - end) / 2, 0.015);
  }
}

// Small low relief. The crowned head and cup recall the arms of Coimbra.
// The year on the dark stone is cut in individual strokes.
function cityStone(f: Facade, y: number, detail: Detail) {
  const { kit, at, out } = f, h = y + 3.578;
  kit.material = 'stoneOld';
  f.block(axis - 0.346, axis + 0.346, h - 0.978, h - 0.282, 0, 0.219);
  kit.material = 'stoneDark'; shield(f, axis, h, 0.605, 0.661, 0.003, 0.237);
  kit.material = 'stoneAnca'; shield(f, axis, h - 0.04, 0.531, 0.575, 0.234, 0.268);
  kit.material = 'slate'; f.block(axis - 0.292, axis + 0.292, h - 0.929, h - 0.688, 0.219, 0.241);
  if (detail) return;
  kit.material = 'stoneDark';
  disc(f, axis, h - 0.21, 0.058, 0.268, 0.286, 12);
  for (const s of [-1, 0, 1]) f.block(axis + 0.046 * s - 0.017, axis + 0.046 * s + 0.017, h - 0.168, h - 0.125, 0.268, 0.289);
  kit.tri(at(axis - 0.101, h - 0.287, 0.284), at(axis + 0.101, h - 0.287, 0.284), at(axis, h - 0.429, 0.284), out);
  f.block(axis - 0.015, axis + 0.015, h - 0.489, h - 0.389, 0.268, 0.287);
  f.block(axis - 0.067, axis + 0.067, h - 0.493, h - 0.471, 0.268, 0.287);
  for (const s of [-1, 1]) roll(f, [[axis + s * 0.112, h - 0.238], [axis + s * 0.178, h - 0.2],
    [axis + s * 0.157, h - 0.34], [axis + s * 0.097, h - 0.391]], 0.037, 0.268, 0.29);
  kit.material = 'marble';
  const lines = [
    [[-0.65, 0.5], [0, 1], [0, -1]],
    [[0, 0], [-1, 0.44], [-0.71, 0.96], [0.63, 1], [1, 0.46], [0, 0], [-1, -0.42], [-0.63, -1], [0.704, -1], [1, -0.42], [0, 0]],
    [[0.682, 1], [-0.367, 0.84], [-1, 0.251], [-1, -0.567], [-0.465, -1], [0.674, -1], [1, -0.394], [0.729, 0.037], [-0.968, 0.001]],
    [[0.622, -1], [0.622, 1], [-1, -0.29], [1, -0.29]],
  ];
  lines.forEach((line, i) => roll(f, line.map(([x, v]) => [axis + 0.121 * (i - 1.5) + 0.04 * x, h - 0.807 + v * 0.07]), 0.014, 0.242, 0.252));
}

const feira: Builder = (kit, _m, ground, detail, year) => {
  const carved = year >= 1747, f = facade(kit, 0, faceZ, 0, 1);
  const y = Math.max(0, ground(-1, 0), ground(4.4, 0)), foot = footOf(ground, [-5.26, -6.6, 5.26, 0]);
  const top = y + (carved ? 3.227 : 2.71);
  kit.material = 'rough';
  kit.box(0, (faceZ - 6.6) / 2, foot, top - 0.116, 5.1, (faceZ + 6.6) / 2);
  kit.material = 'stoneOld';
  kit.box(0, (faceZ - 6.6) / 2, top - 0.116, top, 5.14, (faceZ + 6.6) / 2);
  f.panel(-5.1, 5.1, foot, top - 0.116, 0.004);
  kit.material = 'stoneDark';
  f.block(-5.14, 5.14, foot, y + 0.367, 0, 0.116);
  kit.material = 'stone';
  for (const x of [-5.049, 5.049]) f.block(x - 0.129, x + 0.129, y + 0.367, top, -0.123, 0.134);
  if (carved) {
    diamondFront(f, y, detail);
    pediment(f, y, detail, year >= 1864);
    if (year >= 1864) cityStone(f, y, detail);
  } else {
    kit.material = 'stoneDark';
    kit.box(0, faceZ - 0.19, top, top + 0.13, 5.22, 0.377);
  }
  kit.material = 'stoneDark';
  kit.box(axis, -0.74, foot, y + 0.114, 2.63, 0.74);
  const water = trough(kit, axis, faceZ, y + 0.114, 2.405, 1.324, y + (year < 1907 ? 0.835 : 0.591));
  for (const x of [axis - 1.64, axis, axis + 1.64]) {
    kit.material = 'stoneOld';
    f.block(x - 0.211, x + 0.211, y + 0.854, y + 1.289, 0, 0.094);
    bica(facade(kit, x, faceZ + 0.094, 0, 1), y + 1.073, water, detail, 0.398, 0.257);
  }
};

// Right of the stonework in coimbra-288. The opening and two narrow windows
// are visible. Its use is unclear. Kept separate from the earlier reservoir.
const feiraEnd: Builder = (kit, _m, ground, detail) => {
  const y = Math.max(0, ground(2.15, -1.27)), z = -1.27, f = facade(kit, 0, z, 0, 1);
  const skin = { wall: 'limeCream', trim: 'stoneOld', roof: 'paving' };
  wing(kit, {
    box: [-2.276, -6.6, 2.276, z], eaves: y + 3.166, parapet: 0.228, roof: 'flat', rise: 0,
    skin, hide: 'f', over: 0.089,
  }, ground, detail);
  // The door and the two windows share a lintel but have different sills.
  const foot = footOf(ground, [-2.276, -6.6, 2.276, z]);
  for (const i of [-1, 0, 1]) {
    const x = i * 1.516;
    front(f, x - 0.758, x + 0.758, foot, y + 3.394, [i
      ? { y: y + 1.173, t: y + 2.634, frame: 0.108, w: 0.331, bars: [2, 4] }
      : { y: y + 0.134, t: y + 2.634, frame: 0.114, w: 0.474, back: 'timberDark' }], skin, detail, { n: 1 });
  }
  kit.material = 'stone'; kit.box(0, z + 0.156, -0.4, y + 0.135, 0.645, 0.178);
  if (detail) return;
  kit.material = 'stoneDark';
  f.block(-2.276, 2.276, y + 3.241, y + 3.394, 0, 0.063);
  for (const x of [-1.52, 1.52]) f.block(x - 0.531, x + 0.531, y + 1.013, y + 1.101, 0, 0.162);
  kit.material = 'iron';
  for (const x of [-0.722, 0.722]) turned(kit, x, z + 0.225, [[0.119, -0.35], [0.119, y + 0.293], [0.058, y + 0.416]], 8);
  const side = facade(kit, 2.276, -3.27, 1, 0);
  disc(side, -1.18, y + 0.398, 0.114, 0, 0.018);
  kit.material = 'timberDark'; side.block(-0.794, 2.016, y + 1.129, y + 2.941, 0, 0.059);
  kit.material = 'limeOld'; side.panel(-0.698, 1.92, y + 1.22, y + 2.85, 0.062);
  // A single lamp at the corner, just clear of the doorway.
  const lx = 2.191, lz = -0.438;
  kit.material = 'stoneDark';
  turned(kit, lx, lz, [[0.216, -0.4], [0.216, y + 0.106], [0.129, y + 0.287],
    [0.099, y + 0.322], [0.066, y + 4.99], [0.159, y + 5.073], [0.126, y + 5.157]], 12);
  kit.material = 'glassClear';
  turned(kit, lx, lz, [[0.126, y + 5.157], [0.212, y + 5.309], [0.212, y + 5.489], [0.127, y + 5.622]], 12);
  kit.material = 'iron';
  turned(kit, lx, lz, [[0.198, y + 5.572], [0.198, y + 5.624], [0.028, y + 5.714]], 12);
};

export const FOUNTAIN_KINDS: Record<string, Builder> = { sansao, saoJoaoBasin, sansaoWall, feira, feiraEnd };
