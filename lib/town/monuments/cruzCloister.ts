import { ringJets } from '../flow.ts';
import { upright } from '../glazing.ts';
import type { Detail, MeshKit } from '../build.ts';
import { budded, course, roll, type P2 } from './cruzCarving.ts';
import { archCurve, DOWN, facade, turned, UP, v3, type Hole } from './cruzKit.ts';
import { courtFaces } from './medievalKit.ts';
import { flat, type Box } from './medievalParts.ts';

// The Cloister of Silence, Marcos Pires, 1517-22: the arcade round its court, the walk over it, the fountain. Sizes by the state's drawings and photographs in
// sites/coimbra-timeline/dossiers/santa-cruz-brief.md, part 11; heights here over its own floor. In the brief's frame, but for the ranges round it.

const MX = -25.2, MZ = -54, R = 12.5, BAY = 5.29, WALL = 0.55, EAVES = 8.48;
/** the arches of a side: three of 3.93 m and a narrower one at each end; pointed, 4.82 to the crown */
const ARCHES: readonly P2[] = [[-10.2, 1.54], [-BAY, 1.965], [0, 1.965], [BAY, 1.965], [10.2, 1.54]];

// SIPA DES.00049361 / 49353, Thompson 1866–68. Only the lower walk cuts
// across the south-east corner. The two regular arcades continue behind it.
function cornerBasin(kit: MeshKit, Y: (y: number) => number, near: boolean) {
  const x = MX + R, z = MZ - R, k = Math.SQRT1_2, span = R - 1.5 * BAY;
  const f = facade(kit, x - span / 2 - 0.32, z + span / 2 + 0.32, -k, k);
  const p = f.at(0, 0, -0.5), back = facade(kit, p.x, p.z, k, -k);
  const o = { u: 0, half: 2.85, y0: Y(0.1), spring: Y(2.42), rise: 2.38 }, n = near ? 14 : 6;
  kit.material = 'stone';
  f.wall(-3.33, 3.33, Y(0.03), Y(5.32), [o], n, { depth: 0.5 });
  back.wall(-3.33, 3.33, Y(0.03), Y(5.32), [o], n);
  for (const [h, normal] of [[0.1, UP], [5.23, DOWN], [5.32, UP]] as const) {
    kit.material = h === 0.1 ? 'paving' : 'stoneOld';
    const edge = span + 0.64;
    kit.tri(v3(x, Y(h), z), v3(x - edge, Y(h), z), v3(x, Y(h), z + edge), normal);
  }
  if (near) {
    kit.material = 'stone';
    f.surround(o, 0.18, 0.085, n);
    for (const r of [0.06, 0.24]) roll(f, archCurve(o.half + r, o.rise + r, n).map(([u, y]): P2 => [u, o.spring + y]), 0.12, 0.09, 0.055);
    course(f, -3.32, 3.32, Y(5.12), [[0, 0], [0.13, 0.08], [0.13, 0.2], [0, 0.2]]);
    for (const s of [-1, 1]) {
      const u = s * 3.08;
      f.block(u - 0.31, u + 0.31, Y(0.03), Y(0.44), -0.45, 0.23);
      f.block(u - 0.29, u + 0.29, Y(2.32), Y(2.48), -0.45, 0.2);
      kit.beam(v3(x - 0.42, Y(3), z + 0.42), f.at(s * 1.7, Y(5.18), -0.5), 0.16, 0.18, UP);
    }
  }
  const bx = x - 2, bz = z + 2;
  // Cluster at the actual meeting of the walks, behind the free rim.
  kit.material = 'stone';
  turned(kit, x - 0.26, z + 0.26, [[0.81, Y(0.09)], [0.81, Y(0.46)], [0.64, Y(0.57)], [0.64, Y(5.24)]], 8);
  if (near) for (const a of [0.22, 0.5, 0.78, 1.07, 1.35]) {
    turned(kit, x - 0.26 - Math.cos(a) * 0.61, z + 0.26 + Math.sin(a) * 0.61,
      [[0.15, Y(0.46)], [0.11, Y(0.72)], [0.11, Y(2.84)], [0.16, Y(3.08)], [0.16, Y(3.23)]], 6);
  }
  kit.material = 'stoneOld';
  turned(kit, bx, bz, near ? [[0.94, Y(0.08)], [0.94, Y(0.21)], [0.83, Y(0.26)], [0.83, Y(0.63)], [0.91, Y(0.68)], [0.91, Y(0.78)], [0.67, Y(0.78)], [0.67, Y(0.21)]] : [[0.88, Y(0.08)], [0.88, Y(0.78)], [0.67, Y(0.78)]], near ? 16 : 8);
  kit.material = 'dark';
  const bottom = Y(near ? 0.22 : 0.77);
  turned(kit, bx, bz, [[0.68, bottom], [0, bottom]], near ? 16 : 8);
}

/** `outer`: the inner faces of the ranges round it, where the walks end; `top`: how high the roof goes there. */
export function silenceCourt(kit: MeshKit, floor: number, outer: Box, top: number, detail: Detail, year: number) {
  const Y = (y: number) => floor + y, near = detail === 0, open: Box = [MX - R, MZ - R, MX + R, MZ + R], arches = ARCHES.map(([u, half]): Hole => ({ u, half, y0: Y(0.29), spring: Y(4.82 - half * 1.08), rise: half * 1.08 }));
  const upper = [-BAY * 1.5, -BAY / 2, BAY / 2, BAY * 1.5], bays = [-R + 0.1, ...upper, R - 0.1];
  const ring = (y: number, up = UP) => { for (const b of [[outer[0], outer[1], outer[2], open[1]], [outer[0], open[3], outer[2], outer[3]], [outer[0], open[1], open[0], open[3]], [open[2], open[1], outer[2], open[3]]] as Box[]) flat(kit, b, y, up); };
  // grass since the 20th century, flags before (a guess); the walks
  kit.material = year > 1900 ? 'lawn' : 'paving'; flat(kit, open, Y(0.02));
  if (detail < 2) {
    kit.material = 'paving'; ring(Y(0.1));
    kit.material = 'stoneOld'; ring(Y(5.25), DOWN);
    kit.material = 'paving'; ring(Y(5.35));
    kit.material = 'timber'; ring(Y(8.42), DOWN);
    // Keep the inner plaster off the external masonry of the adjacent range.
    kit.material = 'white';
    for (const { f, half } of courtFaces(kit, outer)) f.panel(-half, half, Y(-0.5), Y(8.45), .035);
  }
  for (const [side, { f }] of courtFaces(kit, open).entries()) {
    kit.material = 'stone';
    if (detail === 2) { f.panel(-R, R, Y(-0.5), Y(EAVES), 0); kit.material = 'dark'; for (const o of arches) f.panel(o.u - o.half * 0.85, o.u + o.half * 0.85, Y(0.4), Y(4.2), 0.05); f.panel(-R + 0.7, R - 0.7, Y(6.1), Y(7.5), 0.05); continue; }
    f.wall(-R, R, Y(-0.5), Y(5.28), arches, near ? 8 : 4, { depth: WALL, reveal: 'stone' });
    // One intermediate tread from the lower courtyard to each stone sill.
    if (near) for (const o of arches) {
      const q = f.at(o.u, 0, 0);
      if (q.x - MX - (q.z - MZ) < 19.8)
        f.block(o.u - o.half, o.u + o.half, Y(-.05), Y(.155), 0, .34);
    }
    const p = f.at(0, 0, -WALL), back = facade(kit, p.x, p.z, -f.out.x, -f.out.z); kit.material = 'stone'; back.wall(-R - WALL, R + WALL, Y(-0.5), Y(5.28), arches.map((o) => ({ ...o, u: -o.u })).reverse(), near ? 8 : 4, {});
    // in each arch a slim shaft, two round-headed lights and an almond-shaped eye over them
    for (const o of arches) {
      const h = o.half / 2 - 0.03, q = f.at(o.u, 0, -0.27), s = Y(2.78); kit.material = 'stone';
      turned(kit, q.x, q.z, near ? [[0.17, Y(0.29)], [0.17, Y(0.75)], [0.09, Y(0.9)], [0.075, Y(1)], [0.075, s - 0.3], [0.15, s - 0.08], [0.15, s + 0.02]] : [[0.1, Y(0.29)], [0.1, s]], near ? 6 : 4);
      if (!near) { f.block(o.u - 0.06, o.u + 0.06, s, Y(4.7), -0.33, -0.21); continue; }
      const flatBar = (line: P2[]) => { for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]]; kit.beam(f.at(a[0], a[1], -0.27), f.at(b[0], b[1], -0.27), 0.13, 0.16, f.out); } };
      for (const t of [-1, 1]) flatBar(archCurve(h, h, 6).map(([u, y]): P2 => [o.u + t * (h + 0.03) + u, s + y]));
      for (const t of [-1, 1]) flatBar([[0, s + 0.35], [t * 0.28, s + 0.75], [t * 0.36, s + 1.12], [t * 0.2, s + 1.55], [0, o.spring + o.rise - 0.05]].map(([u, y]): P2 => [o.u + u, y]));
      kit.material = 'stoneOld'; roll(f, archCurve(o.half + 0.09, o.rise + 0.1, 8).map(([u, y]): P2 => [o.u + u, o.spring + y]), 0.16, 0, 0.07);
    }
    // the walk over it: in every bay three flat round-ended openings between short pillars. 1934: iron frames with coloured glass, the east side bricked up; 2026: panes on the north side, open next to it.
    // (which years after 1522 it was built is not known: it is drawn from the first)
    const bricked = year >= 1900 && year < 1990 && side === 0, glazed = year >= 1900 && (year < 1990 || side !== 2), holes: Hole[] = [];
    for (let i = 0; i < bays.length - 1; i++) { const a = bays[i] + 0.36, w = (bays[i + 1] - 0.36 - a) / 3; for (let j = 0; j < 3; j++) holes.push({ u: a + (j + 0.5) * w, half: w / 2 - 0.1, y0: Y(6.08), spring: Y(7.25), rise: 0.37 }); }
    kit.material = bricked ? 'brick' : 'plaster';
    if (near && !bricked) f.wall(-R, R, Y(5.28), Y(EAVES), holes, 4, { depth: WALL, reveal: 'stone' });
    else { f.panel(-R, R, Y(5.28), Y(EAVES), 0); if (!bricked) { kit.material = glazed ? 'glass' : 'dark'; for (const o of holes) f.fill(o, 0.04, 3); } }
    // Inside face of the parapet and the window reveals, visible on foot.
    kit.material = bricked ? 'brick' : 'plaster';
    if (near && !bricked) {
      back.wall(-R-WALL,R+WALL,Y(5.28),Y(EAVES),holes.map(o=>({...o,u:-o.u})).reverse(),4,{});
      if (glazed) {
        kit.material = 'glass';
        // Two faces of a single sheet behind the perforated masonry.
        f.panel(-R,R,Y(6.07),Y(7.64),-.42);
        back.panel(-R,R,Y(6.07),Y(7.64),.01);
      }
    } else back.panel(-R-WALL,R+WALL,Y(5.28),Y(EAVES),0);
    if (near && glazed && !bricked) { kit.material = 'iron'; for (const o of holes) { for (const v of [-1, 0, 1]) upright(f, o, 4, o.u + v * o.half * 0.5 - 0.012, o.u + v * o.half * 0.5 + 0.012, o.y0, -0.36); f.panel(o.u - o.half, o.u + o.half, Y(6.7), Y(6.725), -0.355); } }
    kit.material = 'stone'; if (near) { course(f, -R, R, Y(5.1), [[0, 0], [0.12, 0.07], [0.12, 0.17], [0, 0.27]]); course(f, -R, R, Y(5.98), [[0, 0], [0.09, 0.04], [0.09, 0.1], [0, 0.11]]); course(f, -R, R, Y(EAVES - 0.3), [[0, 0], [0.1, 0.1], [0.22, 0.2], [0.22, 0.3], [0, 0.3]]); }
    else { f.block(-R, R, Y(5.15), Y(5.33), 0, 0.12); f.block(-R, R, Y(EAVES - 0.2), Y(EAVES), 0, 0.2); }
    // buttresses in two offsets, each with a gargoyle and a cross that stands free before the eaves
    for (const u of upper) {
      const step = (y0: number, y1: number, d: number, w: number, next: number) => { f.block(u - w, u + w, y0, y1, 0, d); kit.quad(f.at(u - w, y1, d), f.at(u + w, y1, d), f.at(u + w, y1 + (d - next) * 1.2, next), f.at(u - w, y1 + (d - next) * 1.2, next), f.out.clone().add(UP)); for (const s of [-1, 1]) kit.tri(f.at(u + s * w, y1, d), f.at(u + s * w, y1, next), f.at(u + s * w, y1 + (d - next) * 1.2, next), f.at(s, 0, 0).sub(f.at(0, 0, 0))); };
      kit.material = 'stone'; f.block(u - 0.39, u + 0.39, Y(-0.5), Y(0.7), 0, 1.22); step(Y(0.7), Y(3.18), 1.12, 0.3, 0.86); step(Y(3.18), Y(5.28), 0.86, 0.3, 0.56); f.block(u - 0.27, u + 0.27, Y(5.28), Y(7.88), 0, 0.56);
      const q = f.at(u, 0, 0.42); if (near) { kit.beam(f.at(u, Y(5.55), 0.5), f.at(u, Y(5.4), 1.25), 0.2, 0.24, UP, [false, true]); turned(kit, q.x, q.z, [[0.3, Y(7.88)], [0.3, Y(8)], [0.13, Y(8.3)], [0.13, Y(8.45)]], 4, Math.PI / 4); }
      budded(kit, q.x, Y(near ? 8.4 : 7.88), q.z, near ? 1.1 : 1.58, near, f.out.z ? 0 : Math.PI / 2);
    }
  }
  if (detail < 2) cornerBasin(kit, Y, near);
  // one roof over all four walks
  kit.material = 'tile'; const e = R + 0.02 - 0.42, i = [[-e, -e], [e, -e], [e, e], [-e, e]].map(([x, z]) => v3(MX + x, Y(EAVES), MZ + z)), o = [v3(outer[0], top, outer[1]), v3(outer[2], top, outer[1]), v3(outer[2], top, outer[3]), v3(outer[0], top, outer[3])], to = [v3(0, 1, 0.3), v3(-0.3, 1, 0), v3(0, 1, -0.3), v3(0.3, 1, 0)];
  for (let k = 0; k < 4; k++) kit.quad(i[k], i[(k + 1) % 4], o[(k + 1) % 4], o[k], to[k]);
  if (detail < 2) { kit.material = 'timber'; for (const { f } of courtFaces(kit, open)) kit.quad(f.at(-e, Y(EAVES) - 0.02, 0.42), f.at(e, Y(EAVES) - 0.02, 0.42), f.at(R, Y(EAVES) - 0.02, 0), f.at(-R, Y(EAVES) - 0.02, 0), DOWN); }
  // the fountain: eight-sided basin, two bowls on a stem, a figure
  const n = near ? 16 : 8; kit.material = 'stoneOld'; turned(kit, MX, MZ, detail === 2 ? [[2.7, Y(-0.3)], [2.7, Y(0.7)], [0, Y(0.7)]] : [[2.84, Y(-0.3)], [2.84, Y(0.12)], [2.72, Y(0.16)], [2.72, Y(0.6)], [2.84, Y(0.7)], [2.45, Y(0.7)], [2.45, Y(0.3)]], 8, Math.PI / 8); if (detail === 2) return;
  turned(kit, MX, MZ, [[0.6, Y(0.1)], [0.5, Y(0.9)], [0.25, Y(1.1)], [0.36, Y(1.4)], [0.22, Y(1.75)], [1.1, Y(1.92)], [1.95, Y(2.2)], [1.95, Y(2.28)], [0.3, Y(2.12)], [0.2, Y(2.4)], [0.26, Y(2.7)], [0.16, Y(2.95)], [0.7, Y(3.1)], [1.1, Y(3.3)], [1.1, Y(3.37)], [0.2, Y(3.25)], [0.2, Y(3.6)], [0.26, Y(3.7)], [0.2, Y(4.3)], [0.26, Y(4.5)], [0.1, Y(4.65)], [0.14, Y(4.82)], [0, Y(5)]], n);
  kit.material = 'water'; for (const [r, y] of [[2.5, 0.52], [1.7, 2.23], [0.95, 3.33]]) kit.fan(Array.from({ length: n }, (_, k) => v3(MX + Math.cos((k + 0.5) * 2 * Math.PI / n) * r, Y(y), MZ + Math.sin((k + 0.5) * 2 * Math.PI / n) * r)), UP);
  if (near) {
    ringJets(kit, MX, MZ, 4, [1.1, Y(3.37)], [1.36, Y(2.23)], 0.18);
    ringJets(kit, MX, MZ, 4, [1.95, Y(2.28)], [2.12, Y(0.52)], 0.125);
  }
}
