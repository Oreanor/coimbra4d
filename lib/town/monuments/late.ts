import { lateBases, lateRooms } from './forumPlan.ts';
// The non-forum parts of the 650 study. All the upper work and the uses of the surviving plots are conjectural.
// Local axes of the Roman buildings are retained. The church is an independent hypothesis. See sites/catalog/facts/coimbra-650.md.
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { crate, door, footOf, gable, sides, slot } from './roman.ts';
import { lateForum } from './lateForum.ts';

const up = v3(0, 1, 0);

// A line of low masonry, on the ground even on the steep side of the northern hill.
function fragment(k: MeshKit, ground: Ground, detail: Detail, a: P, b: P, high: number, width = 0.6) {
  const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
  const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
  const f = facade(k, x, z, -dz / length, dx / length);
  const back = f.out.clone().negate(); // (a wall that stands free: a block has no back of its own)
  const n = Math.max(1, Math.ceil(length / (detail === 2 ? 5 : 2.2)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, y = ground(a[0] + dx * t, a[1] + dz * t);
    const top = y + high * (0.82 + 0.18 * Math.sin(2.4 * i + a[0] + b[1]));
    const l = length * (i / n - 0.5), r = l + length / n;
    k.material = i % 3 ? 'wallRough' : 'rough';
    f.block(l, r, y - 2.2, top, -width / 2, width / 2);
    k.quad(f.at(l, y - 2.2, -width / 2), f.at(r, y - 2.2, -width / 2), f.at(r, top, -width / 2), f.at(l, top, -width / 2), back);
    if (!detail) {
      k.material = i % 2 ? 'stoneOld' : 'wallCrest';
      f.block(l + 0.02, r - 0.02, top, top + 0.11, -width / 2 + 0.04, width / 2 - 0.04);
      const d = -width / 2 + 0.04; k.quad(f.at(l + 0.02, top, d), f.at(r - 0.02, top, d), f.at(r - 0.02, top + 0.11, d), f.at(l + 0.02, top + 0.11, d), back);
    }
  }
}

function range(k: MeshKit, ground: Ground, detail: Detail, x: number, X: number, z: number, Z: number, h: number, ridge: number, base: number, wide = false) {
  const foot = Math.min(footOf(ground, x, X, z, Z), base - 0.42), w = (X - x) / 2;
  k.material = 'rough'; crate(k, x, X, foot, base + 0.47, z, Z, 'fblr');
  k.material = 'limeSand'; crate(k, x, X, base + 0.47, h, z, Z, 'fblr');
  k.material = 'tileOld'; gable(k, x, X, z, Z, h, ridge, X - x > Z - z ? 'x' : 'z', 0.38, 'limeSand', detail);
  const [front, right, back, left] = sides(k, x, X, z, Z);
  door(front.f, 0, wide ? 1.34 : 0.59, base, wide ? 2.74 : 2.13, detail, 'stoneOld', 'timberDark');
  if (detail === 2) return;
  for (const f of [right, left]) {
    const count = Math.max(1, Math.round(f.half / 2.3));
    for (let i = 0; i < count; i++) slot(f.f, f.half * ((2 * i + 1) / count - 1), h - 1.27, 0.27, 0.74, detail);
  }
  for (const s of [-1, 1]) {
    slot(back.f, s * w * 0.48, h - 1.24, 0.28, 0.64, detail);
    if (w >= 3) slot(front.f, s * w * 0.63, h - 1.45, 0.3, 0.75, detail, 'timber');
  }
  k.material = 'stoneOld';
  front.f.block(-1.6, 1.6, foot, base + 0.03, 0, 0.4);
  if (!detail) for (const s of [-1, 1]) {
    const u = s * w;
    k.material = 'wallQuoin';
    for (let i = 0; base + 0.5 + i * 0.65 < h; i++) {
      const y = base + 0.48 + i * 0.65;
      front.f.block(u - (s > 0 ? 0.43 : 0), u + (s < 0 ? 0.43 : 0), y, Math.min(h, y + 0.29), 0, 0.034);
    }
  }
}

// A proposed early Christian hall, on a tentative site near the future cathedral. No Romanesque portals or towers.
const lateChurch: Builder = (k, _it, ground, detail) => {
  const foot = footOf(ground, -7.4, 7.4, -24, 0);
  const hall = (w: number, z: number, Z: number, h: number, ridge: number) => {
    k.material = 'stoneOld'; crate(k, -w, w, foot, 0.62, z, Z, 'fblr');
    k.material = 'limeCream'; crate(k, -w, w, 0.62, h, z, Z, 'fblr');
    k.material = 'tile'; gable(k, -w, w, z, Z, h, ridge, 'z', 0.32, 'limeCream', detail);
    k.material = 'timber';
    for (const s of [-1, 1]) crate(k, s * w - 0.085, s * w + 0.085, h - 0.17, h - 0.03, z, Z, 'fbrld');
  };
  hall(3.65, -19.3, 0, 7.14, 8.6);
  hall(2.75, -24, -19.29, 4.93, 6);
  const front = facade(k, 0, 0, 0, 1), rear = facade(k, 0, -24, 0, -1);
  door(front, 0, 1.04, 0.13, 2.73, detail, 'wallDressed', 'door');
  k.material = 'stoneOld';
  for (let i = 0; i < 3; i++) front.block(-1.83, 1.83, foot, 0.14 - 0.18 * i, i * 0.36, (i + 1) * 0.36);
  // Narrow arched lights in the clerestory and the east wall.
  const light = (f: typeof front, u: number, y: number, r: number) => {
    const o = { u, y0: y, half: r, spring: y + 0.86, rise: r };
    k.material = 'dark'; f.fill(o, 0.025, detail ? 4 : 9);
    if (!detail) {
      k.material = 'stoneOld'; f.surround(o, 0.12, 0.07, 9);
      f.block(u - r - 0.18, u + r + 0.18, y - 0.11, y, 0, 0.14);
      k.material = 'timber'; f.block(u - 0.026, u + 0.026, y, o.spring + r, 0.03, 0.06);
    }
  };
  for (const i of [-1, 0, 1]) light(front, i * 1.49, 4.92, 0.35);
  light(rear, 0, 2.57, 0.32);
  if (!detail) {
    k.material = 'timberDark';
    front.block(-0.05, 0.05, 0.16, 2.87, 0.034, 0.055);
    for (const y of [0.59, 2.36]) {
      k.material = 'iron'; front.block(-0.97, 0.97, y, y + 0.066, 0.058, 0.074);
    }
    k.material = 'wallDressed';
    front.block(-1.48, 1.48, 2.93, 3.27, 0, 0.17);
    front.block(-0.071, 0.071, 3.46, 4.61, 0, 0.12);
    front.block(-0.43, 0.43, 4.05, 4.18, 0, 0.12);
  }
  for (const s of [-1, 1]) {
    const x = s * 3.65, X = s * 7.4, a = Math.min(x, X), b = Math.max(x, X);
    k.material = 'wallRough'; crate(k, a, b, foot, 0.62, -18.9, -0.22, 'fbrl');
    k.material = 'limeSand'; crate(k, a, b, 0.62, 3.76, -18.9, -0.22, 'fbrl');
    for (const z of [-18.9, -0.22]) k.tri(v3(x, 3.76, z), v3(x, 5.09, z), v3(X, 3.76, z), v3(0, 0, z < -1 ? -1 : 1));
    const pt = (u: number, z: number, y = 0) => v3(s * u, 5.17 - (u - 3.65) * 0.36 + y, z);
    k.material = 'tileOld'; k.quad(pt(3.6, -19.16), pt(3.6, 0.02), pt(7.78, 0.02), pt(7.78, -19.16), up);
    k.material = 'timber';
    k.quad(pt(3.6, -19.16, -0.13), pt(3.6, 0.02, -0.13), pt(7.78, 0.02, -0.13), pt(7.78, -19.16, -0.13), v3(0, -1, 0));
    for (const z of [-19.16, 0.02]) k.quad(pt(3.6, z), pt(7.78, z), pt(7.78, z, -0.13), pt(3.6, z, -0.13), v3(0, 0, Math.sign(z)));
    crate(k, s * 7.75 - 0.03, s * 7.75 + 0.03, 3.54, 3.7, -19.16, 0.02);
    const clerestory = facade(k, x, -9.65, s, 0), side = facade(k, X, -9.65, s, 0);
    if (detail < 2) {
      for (let i = -2; i <= 2; i++) {
        light(clerestory, i * 3.45, 5.49, 0.31);
        if (i !== 0 || s < 0) slot(side, i * 3.45, 1.93, 0.25, 0.92, detail);
      }
      if (s > 0) door(side, 0, 0.6, 0, 2.14, detail);
      for (const z of [-0.22, -18.9]) light(facade(k, s * 5.53, z, 0, z < -1 ? -1 : 1), 0, 1.91, 0.3);
    }
  }
};

// Inherited court. The north side follows the two rooms of Silva 2015 I pp. 76–80. Even the other Roman shops are conjectural.
const lateCourt: Builder = (k, _it, ground, detail) => {
  const part = (a: P, b: P, h: number) => fragment(k, ground, detail, a, b, h);
  for (const [a, b] of lateRooms) {
    k.material = 'rose';
    crate(k, -30.4, -24.6, -1.3, 0.8, a, b);
    for (const z of [a, b]) part([-30.7, z], [-24.3, z], 1.53);
    part([-30.7, a], [-30.7, b], 1.8);
    k.material = 'stoneOld';
    crate(k, -24.7, -24.1, -0.5, 0.83, a + 0.3, b - 0.3);
  }
  part([30.6, -24], [30.6, -5], 1.37);
  part([30.6, -24], [20, -24], 1.22);
  part([-23, -27.1], [-4.3, -27.1], 0.88);
  part([5.5, -27.1], [16, -27.1], 1.06);
  for (const {x,z,i} of lateBases) {
    const y = ground(x, z);
    k.material = 'stoneOld';
    crate(k, x - 0.31, x + 0.31, y - 1.4, y + 0.32, z - 0.31, z + 0.31);
    if (!detail) turned(k, x, z, [[0.24, y + 0.32], [0.2, y + 0.41], [0.19, y + 0.63 + i % 3 * 0.42], [0.001, y + 0.63 + i % 3 * 0.42]], 9);
  }
};

const lateBlock: Builder = (k, _it, ground, detail) => {
  range(k, ground, detail, -6.8, 3.9, -11.2, -3, 3.53, 4.9, 0.19);
  fragment(k, ground, detail, [8.44, -13.6], [8.44, -3], 1.56, 0.52);
  fragment(k, ground, detail, [4.1, -3], [8.44, -3], 0.97, 0.52);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 4.5, y = Math.max(0.13, ground(x, -0.26) + 0.04);
    k.material = 'stoneOld'; crate(k, x - 0.47, x + 0.47, -2.6, y + 0.27, -0.76, 0.1);
    k.material = 'dressed';
    crate(k, x - 0.33, x + 0.33, y + 0.27, y + [0.41, 1.32, 0.79, 0.54][i], -0.61, 0.01);
  }
};

function hollow(oval: boolean): Builder {
  return (k, _it, ground, detail) => {
    const point = (t: number, inner: boolean): P => {
      const angle = t * Math.PI * (oval ? 2 : 1);
      const x = oval ? (inner ? 19 : 33) : inner ? 8.2 : 24.8;
      const z = oval ? (inner ? 13.3 : 25.5) : x;
      return [x * Math.cos(angle), (oval ? -25.5 : -10.6) - z * Math.sin(angle)];
    };
    const n = (oval ? 2 : 1) * [28, 16, 10][detail];
    for (const inner of [false, true]) for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      if (oval ? (Math.abs(t - 0.5) < 0.04 || Math.abs(t - 0.75) < 0.07 || t > 0.96) : (t < 0.11 || t > 0.91)) continue;
      if (Math.cos((t + (inner ? 0.4 : 0)) * (oval ? 26 : 15)) < -0.52) continue;
      fragment(k, ground, detail, point(i / n, inner), point((i + 1) / n, inner), (inner ? 0.81 : 1.59) + 0.45 * Math.sin(t * 43), inner ? 0.74 : 1.2);
    }
    if (!oval) {
      fragment(k, ground, detail, [-14.5, -3.8], [5.8, -3.8], 1.46, 1.05);
      fragment(k, ground, detail, [-14.5, -3.8], [-14.5, -8.3], 1.34);
      fragment(k, ground, detail, [8, -3.8], [15, -3.8], 1.06);
    }
  };
}

const lateDomus: Builder = (k, _it, ground, detail) => {
  // Roman roof width of about 6.5 m. No claim that the excavated mosaic was exposed in 650.
  range(k, ground, detail, -11.9, 11.9, -34, -27.54, 3.53, 4.8, 0.1);
  const old = (a: P, b: P, h: number) => fragment(k, ground, detail, a, b, h);
  for (const s of [-1, 1]) {
    old([s * 11.7, -27.54], [s * 11.7, -0.3], s < 0 ? 2.8 : 1.68);
    old([s * 11.7, -0.3], [s * 1.3, -0.3], 1.24);
    old([s * 5.52, -6.48], [s * 5.52, -19.2], 0.73);
    for (const z of [-6.48, -12.4, -19.2]) old([s * 5.52, z], [s * 11.7, z], 1.06);
    for (let i = 0; i < 6; i++) {
      const x = s * 3.42, z = -8.58 - i * 3.35;
      k.material = 'stoneOld'; crate(k, x - 0.33, x + 0.33, -0.9, 0.12, z - 0.33, z + 0.33);
      if (detail < 2 && i !== 2) {
        const h = 0.42 + ((i + s + 2) % 4) * 0.52;
        turned(k, x, z, [[0.27, 0.12], [0.23, 0.21], [0.18, h], [0.001, h]], 9);
      }
    }
  }
  k.material = 'paving'; crate(k, -3.1, 3.1, -0.42, 0.016, -25.6, -8.4);
  k.material = 'earth'; crate(k, -2.54, 2.54, 0.016, 0.04, -24.9, -9.1);
};

const lateBaths: Builder = (k, _it, ground, detail) => {
  for (const x of [-14.45, -5, 3, 14.45]) fragment(k, ground, detail, [x, -23.5], [x, x === 3 ? -9 : -0.5], x > 0 ? 1.17 : 1.95, 0.82);
  for (const z of [-23.5, -12, -0.5]) fragment(k, ground, detail, [-14.45, z], [z < -20 ? 14.45 : 3, z], 1.5, 0.78);
  if (detail === 2) return;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    // Scattered brick piers of a hypothetical hypocaust.
    if ((i + j * 2) % 4 === 1) continue;
    const x = -12 + i * 0.87, z = -9 + j * 0.88, y = ground(x, z);
    k.material = 'brick'; crate(k, x - 0.21, x + 0.21, y - 1.25, y + 0.24 + 0.17 * ((i + j) % 3), z - 0.21, z + 0.21);
  }
};

const lateStore: Builder = (k, _it, ground, detail) => {
  range(k, ground, detail, -8.1, 1.7, -15.5, -0.25, 3.63, 5.4, 0.26, true);
  fragment(k, ground, detail, [2.4, -15.5], [12.6, -15.5], 2.3);
  fragment(k, ground, detail, [12.6, -15.5], [12.6, -2.6], 1.94);
  if (detail === 2) return;
  for (let i = 0; i < 4; i++) {
    const x = 4.7 + i * 1.36, z = -10.2 + 0.26 * (i % 2), y = ground(x, z);
    k.material = 'timberWorn'; crate(k, x - 0.52, x + 0.52, y - 0.18, y + 0.73, z - 0.45, z + 0.45);
    for (const s of [-1, 1]) {
      k.material = 'timber'; crate(k, x + 0.36 * s - 0.06, x + 0.36 * s + 0.06, y - 0.13, y + 0.75, z - 0.47, z + 0.47);
    }
  }
};

const lateTombs: Builder = (k, _it, ground, detail) => {
  for (const [x, z, h] of [[-16, -3, 0.5], [-10, -7, 1.5], [-7, -2, 0.39], [1, -4, 0.31], [5, -8, 0.84], [11, -2, 1.28], [15, -5, 0.68]]) {
    const y = ground(x, z);
    k.material = 'rough'; crate(k, x - 0.67, x + 0.67, y - 1, y + 0.2, z - 0.75, z + 0.75);
    k.material = 'stoneOld'; crate(k, x - 0.44, x + 0.44, y + 0.19, y + h, z - 0.31, z + 0.31);
    if (!detail && h > 1) {
      k.material = 'stone'; crate(k, x - 0.55, x + 0.55, y + h - 0.17, y + h, z - 0.4, z + 0.4);
    }
  }
};

const lateWater: Builder = (k, _it, ground, detail) => {
  for (const x of [-2.4, 2.4]) fragment(k, ground, detail, [x, -5.2], [x, 0], 1.52, 0.69);
  fragment(k, ground, detail, [-2.4, -5.2], [2.4, -5.2], 1.6, 0.69);
  fragment(k, ground, detail, [-2.4, 0], [1.12, 0], 1.1, 0.69);
  k.material = 'brick'; crate(k, -1.6, 1.6, -2.24, -0.76, -4.7, -0.84);
};

export const LATE: Record<string, Builder> = {
  lateForum, lateCourt, lateBlock, lateChurch, lateDomus, lateStore, lateBaths, lateWater, lateTombs,
  lateTheatre: hollow(false), lateArena: hollow(true),
};
