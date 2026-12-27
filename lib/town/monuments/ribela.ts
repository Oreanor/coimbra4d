import { rect, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, footOf, front, highOf, PLAIN, v3, window, type Box, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// Casa da Quinta da Ribela. See dossiers/ribela.md for the two plan fits and the limits of each view.
// In the local frame the valley is in front, east on the left. The courtyard is offset to the west.
const COURT: Box = [-3.35, -16.7, 7.1, -7.35];
const FLOOR = 4.45, EAVES = 8.95, GALLERY = 3.65;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Four linked tiled roof ranges. Both slopes meet at a continuous ridge around the open court. */
function roof(kit: MeshKit, half: number, depth: number, high: number, detail: Detail) {
  const [l, back, r, fore] = COURT;
  const edge = (box: Box, y: number) => rect(...box).map(([x, z]) => v3(x, y, z));
  const outside = edge([-half - 0.38, -depth - 0.38, half + 0.38, 0.38], EAVES);
  const inside = edge([l + 0.28, back + 0.28, r - 0.28, fore - 0.28], EAVES);
  const ridge = edge([(l - half) / 2, (back - depth) / 2, (r + half) / 2, fore / 2], high - 0.09);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    kit.material = 'tileOld';
    for (const ring of [outside, inside]) {
      kit.quad(ring[i], ring[j], ridge[j], ridge[i], UP);
      if (detail < 2) kit.beam(ring[i], ring[j], 0.14, 0.16, UP, [true, true]);
    }
    if (detail === 2) continue;
    kit.material = 'tile';
    kit.beam(ridge[i], ridge[j], 0.22, 0.18, UP, [true, true]);
    kit.beam(outside[i], ridge[i], 0.2, 0.14, UP);
    // Soffits under the overhang on either side of the roof.
    kit.material = 'timberWorn';
    const below = (p: typeof UP) => p.clone().setY(EAVES - 0.08);
    kit.quad(below(outside[i]), below(outside[j]), below(inside[j]), below(inside[i]), DOWN);
  }
}

/** Straight rails, also across the short returns in Vivian's plate XIV. */
function rail(f: Facade, left: number, right: number, d: number, detail: Detail) {
  const { kit, at } = f;
  kit.material = 'iron';
  kit.beam(at(left, FLOOR + 1, d), at(right, FLOOR + 1, d), 0.08, 0.08, UP);
  if (detail) return;
  kit.beam(at(left, FLOOR + 0.14, d), at(right, FLOOR + 0.14, d), 0.045, 0.055, UP);
  const n = Math.ceil((right - left) / 0.19);
  for (let i = 1; i < n; i++) {
    const x = left + (right - left) * i / n;
    kit.beam(at(x, FLOOR, d), at(x, FLOOR + 1, d), 0.034, 0.034, f.out);
  }
}

/** Four large piers with pyramids and balls divide the gallery into three groups of four bays. */
function gallery(kit: MeshKit, half: number, glazed: boolean, detail: Detail) {
  const face = facade(kit, 0, 0, 0, 1), span = half - 0.43, bay = span / 6;
  if (detail === 2) {
    kit.material = glazed ? 'glass' : 'dark';
    face.panel(-half, half, FLOOR, EAVES, 0);
    kit.material = 'white';
    for (let i = -1; i <= 1; i++) face.panel(i * 4 * bay - 2 * bay + 0.15, i * 4 * bay + 2 * bay - 0.15, FLOOR, FLOOR + (glazed ? 1.15 : 0.15), 0.06);
    return;
  }
  kit.material = 'stoneOld';
  kit.box(0, -GALLERY / 2, FLOOR - 0.23, FLOOR, half + 0.11, GALLERY / 2 + 0.12);
  kit.box(0, -0.18, EAVES - 0.38, EAVES - 0.08, half + 0.16, 0.45);
  for (let i = 0; i <= 12; i++) {
    const x = (i - 6) * bay, big = i % 4 === 0;
    if (!big && glazed) continue;
    // Let the corner stones project a little past the plaster of the return.
    const w = big ? 0.46 : 0.18;
    kit.material = big ? 'stone' : 'limeCream';
    kit.box(x, -0.24, FLOOR, EAVES - 0.37, w, big ? 0.39 : 0.2);
    if (!detail) {
      kit.material = 'stoneOld';
      kit.box(x, -0.24, FLOOR, FLOOR + 0.23, w + 0.06, w + 0.06);
      kit.box(x, -0.24, EAVES - 0.62, EAVES - 0.38, w + 0.08, w + 0.08);
    }
    if (!big) continue;
    kit.material = 'stone';
    kit.box(x, -0.16, EAVES - 0.2, EAVES + 0.55, 0.34, 0.34);
    turned(kit, x, -0.16, [[0.56, EAVES + 0.52], [0.56, EAVES + 0.65], [0.42, EAVES + 0.69], [0.06, EAVES + 1.52]], 4, Math.PI / 4);
    turned(kit, x, -0.16, [[0.06, EAVES + 1.5], [0.17, EAVES + 1.66], [0.12, EAVES + 1.78], [0, EAVES + 1.83]], detail ? 4 : 8);
  }
  if (!glazed) {
    kit.material = 'limeDark';
    facade(kit, 0, -GALLERY, 0, 1).panel(-half, half, FLOOR, EAVES, 0);
    rail(face, -span, span, -0.23, detail);
    for (const side of [-1, 1]) {
      const end = facade(kit, side * half, -GALLERY / 2, side, 0);
      kit.material = 'stone';
      kit.box(side * (half - 0.22), -GALLERY / 2, FLOOR, EAVES, 0.22, 0.18);
      rail(end, -GALLERY / 2, GALLERY / 2, -0.22, detail);
    }
    return;
  }
  // Parreira fig. 86. Small panes across the former gallery, with the central pair reaching the floor.
  const wall = facade(kit, 0, -0.1, 0, 1);
  for (let i = 0; i < 12; i++) {
    const x = (i - 6) * bay, door = i === 5 || i === 6;
    const a = x + (i % 4 === 0 ? 0.43 : 0), b = x + bay - (i % 4 === 3 ? 0.43 : 0);
    front(wall, a, b, FLOOR, EAVES - 0.37, [
      { y: FLOOR + (door ? 0.05 : 1.12), t: FLOOR + 3.25, w: (b - a) / 2 - 0.17, bars: [4, 4], deep: true, frame: 0.09 },
    ], { ...PLAIN, trim: 'ironWhite' }, detail, { n: 1, inset: 0.15 });
  }
  rail(face, -bay, bay, 0.1, detail);
  // The clusters of white chimney pots on the right of the photograph.
  kit.material = 'limeFaint';
  for (const x of [6.8, 7.35, 11.6]) {
    kit.box(x, -2.5, EAVES + 0.85, EAVES + 2.45, 0.19, 0.22);
    kit.box(x, -2.5, EAVES + 2.45, EAVES + 2.57, 0.24, 0.27);
  }
}

/** The stair against the back of the court and its return are on the CAPOCUC overlay.
 * The little porch on one square post is described in the Inventário Artístico, p. 170. */
function stair(kit: MeshKit, y: number, detail: Detail) {
  const [, back, r] = COURT, top = r - 2.35, n = detail ? 5 : Math.ceil((FLOOR - y) / 0.18);
  kit.material = 'stoneOld';
  for (let i = 0; i < n; i++) {
    kit.box(top - 6 + (i + 0.5) * 6 / n, back + 0.85, y, y + (FLOOR - y) * (i + 1) / n, 3 / n, 0.85);
  }
  kit.box(r - 1.175, back + 1.1, y, FLOOR, 1.175, 1.1);
  kit.material = 'stone';
  kit.box(top + 0.24, back + 1.97, FLOOR, FLOOR + 2.55, 0.16, 0.16);
  kit.material = 'door';
  facade(kit, r - 0.04, back + 1, -1, 0).panel(-0.57, 0.57, FLOOR, FLOOR + 2.2, 0);
  const a = v3(top - 0.22, FLOOR + 3.15, back), b = v3(r, a.y, back);
  const c = v3(r, FLOOR + 2.55, back + 2.55), d = v3(a.x, c.y, c.z);
  kit.material = 'tileOld'; kit.quad(a, b, c, d, UP);
  kit.material = 'timber'; kit.quad(a, b, c, d, DOWN); kit.beam(d, c, 0.15, 0.16, UP);
}

export const ribelaHouse: Builder = (kit, it, ground, detail, year) => {
  const [width, depth, high] = it.size, half = width / 2, foot = footOf(ground, [-half, -depth, half, 0]);
  // Before the 18th-century works only the mass is inferred. The dates select snapshots, not dated alterations.
  const early = year < 1700, glazed = year >= 1930;
  const valley = facade(kit, 0, 0, 0, 1);
  front(valley, -half, half, foot, early ? EAVES : FLOOR - 0.23,
    glazed ? [window(1.05, 2.05, 0.49, { frame: 0.1, back: 'dark' })] : [], PLAIN, detail,
    { n: 5, hide: u => Math.abs(u) > width / 4 });
  if (!early) gallery(kit, half, glazed, detail);
  kit.material = 'white';
  facade(kit, 0, -depth, 0, -1).panel(-half, half, foot, EAVES, 0);
  for (const s of [-1, 1]) {
    const end = early || glazed || detail === 2 ? 0 : -GALLERY;
    const f = facade(kit, s * half, (end - depth) / 2, s, 0), w = (depth + end) / 2;
    // Only the east return is shown by Vivian. Leave the two unseen faces plain.
    front(f, -w, w, foot, EAVES, !early && s < 0 ? [window(5.58, 1.58, 0.54, { deep: true, frame: 0.14, bars: [2, 3] })] : [], PLAIN, detail, { n: 4 });
    if (end < 0) {
      kit.material = 'white';
      facade(kit, s * half, end / 2, s, 0).panel(end / 2, -end / 2, foot, FLOOR - 0.23, 0);
    }
  }
  const [l, back, r, fore] = COURT, y = highOf(ground, COURT) + 0.12;
  kit.material = 'paving'; kit.box((l + r) / 2, (back + fore) / 2, foot, y, (r - l) / 2, (fore - back) / 2);
  kit.material = 'limeCream';
  facade(kit, 0, back, 0, 1).panel(l, r, y, EAVES, 0);
  facade(kit, 0, fore, 0, -1).panel(-r, -l, y, EAVES, 0);
  facade(kit, l, 0, 1, 0).panel(-fore, -back, y, EAVES, 0);
  facade(kit, r, 0, -1, 0).panel(back, fore, y, EAVES, 0);
  if (!early && detail < 2) stair(kit, y, detail);
  roof(kit, half, depth, high, detail);
};
