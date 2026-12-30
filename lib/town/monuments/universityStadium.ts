import type { Builder } from '../build.ts';
import { v3 } from './modernParts.ts';

// CMC 2024 and DGT. See dossiers/today/avenida-de-conimbriga, outline 2.
// The front reference is the back of the covered stand, 66 m from the pitch.
export const universityStadium: Builder = (kit, _it, ground, detail) => {
  const up = v3(0, 1, 0), centre = -66, level = .15;
  const ends = [32, 18, 10][detail];
  // Two semicircles joined by straight runs. Keep the centre level and
  // ease the outer edge of the track into the higher riverside pavement.
  const oval = (r: number, i: number, lift = 0) => {
    const side = i <= ends ? 1 : -1;
    const angle = (i % (ends + 1) / ends - .5) * Math.PI;
    const x = side * (60 + r * Math.cos(angle)), z = centre + side * r * Math.sin(angle);
    const bank = Math.max(0, ground(x, z) + .05 - level) * Math.max(0, (r - 41) / 9);
    return v3(x, level + bank + lift, z);
  };
  const n = 2 * (ends + 1);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    kit.material = 'pathEarth';
    kit.tri(oval(41, i), oval(41, j), v3(0, level, centre), up);
    kit.material = 'orange';
    kit.quad(oval(41, i), oval(50, i), oval(50, j), oval(41, j), up);
    if (detail < 2) {
      kit.material = 'white';
      for (const r of [41, 49.9]) {
        kit.quad(oval(r, i, .025), oval(r + .09, i, .025), oval(r + .09, j, .025), oval(r, j, .025), up);
      }
    }
    kit.material = 'concrete';
    const a = oval(50, i), b = oval(50, j);
    kit.quad(a, b, v3(b.x, -.85, b.z), v3(a.x, -.85, a.z), v3(a.x, 0, a.z - centre));
  }
  kit.material = 'pitch';
  kit.box(0, centre, level, level + .04, 60, 39, [false, true]);
  if (detail < 2) {
    kit.material = 'ironWhite';
    for (const x of [-50, 50]) {
      for (const sign of [-1, 1]) kit.box(x, centre + sign * 3.66, level, 2.63, .065, .065);
      kit.box(x, centre, 2.63, 2.76, .065, 3.73);
    }
  }

  // Only the west straight has high seating. Four short stair aisles
  // interrupt the longer treads. The central canopy slopes to the rear.
  kit.material = 'concrete';
  const rows = [9, 5, 2][detail];
  const steps = (left: number, right: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const z = -12 + (i + .5) * 8 / count;
      kit.box((left + right) / 2, z, -.8, .2 + (i + 1) * 3.1 / count,
        (right - left) / 2, 4 / count, [false, true]);
    }
  };
  if (detail === 0) {
    let start = -53;
    for (const x of [-32, -11.5, 15, 34]) {
      steps(start, x - .6, rows);
      steps(x - .6, x + .6, rows * 2);
      start = x + .6;
    }
    steps(start, 56, rows);
  } else steps(-53, 56, rows);
  kit.box(1.5, -3, -.8, 3.3, 54.5, 1);
  kit.box(1.5, -1, -.8, 3.3, 13.5, 1);
  if (detail < 2) {
    kit.material = 'iron';
    for (const x of [-11.4, -4.8, 1.5, 7.8, 14.4]) {
      const fall = .025 * Math.abs(x - 1.5);
      kit.box(x, -1, 3.3, 6.38 - fall, .13, .13);
      kit.beam(v3(x, 5, -1), v3(x, 6.58 - fall, -5.8), .15, .16, up);
    }
  }
  kit.material = 'concrete';
  const cover = (x: number, z: number, h: number) => v3(x, h - .025 * Math.abs(x - 1.5) - .055 * z, z);
  for (const x of [-12, 1.5]) {
    const corners = (h: number) => [cover(x, 0, h), cover(x + 13.5, 0, h),
      cover(x + 13.5, -7, h), cover(x, -7, h)];
    kit.loft(corners(6.26), corners(6.48), [true, true]);
  }
};
