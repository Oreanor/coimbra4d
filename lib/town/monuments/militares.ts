import type { Builder } from '../build.ts';
import { PLAIN, facade, finial, footOf, front, ledge, paved, pilaster, portal, rail, v3, window, wing, type Box, type Facade, type Row } from './modernParts.ts';
import { sidePlan } from './militaresPlan.ts';

/** Colégio dos Militares. The long rectangle in the snapshots includes
 * the buildings downhill of the college. The yellow ward on coimbra-342
 * is a proposal. Only the raised central part has the garden loggia. */
export const militares: Builder = (kit, _it, land, detail, year) => {
  const box: Box = [-37, -12, 4, 0], middle = -16.5, low = Math.min(-4.3, footOf(land, box)), late = year >= 1933;
  const tall = window(5.18, 2.64, .69, { bars: [3, 5], rail: true });
  const upper = late ? tall : window(5.92, 1.57, .72, { bars: [3, 3] });
  const main = window(.98, late ? 2.2 : 1.56, .68, { bars: [3, 4] });
  const lower = window(-1.94, 1.41, .62, { bars: [3, 3] });
  const rows = [lower, main, upper];
  wing(kit, { box, foot: low, eaves: 9.2, rise: 2.8, quoins: .54, bands: [[4.7, .27, .21]],
    hide: 'b', cellar: false, step: 5.2,
    leave: (face, u) => face === 'f' && u + middle > -9.6 && u + middle < 0,
    faces: {
      l: [{ ...main, only: i => i === 1 }, upper],
      f: [window(.12, 2.57, .8, { back: 'door', deep: false, only: i => i === 1 || i === 5 }),
        { ...main, only: i => i !== 1 && i !== 5 }, { ...upper, rail: false }],
    } }, land, detail);
  if (late && detail < 2) {
    const court = facade(kit, middle, 0, 0, 1);
    kit.material = 'stone'; court.block(-16, 5, 4.93, 5.15, 0, 1.05);
    rail(court, -16, 5, 5.15, .95, .96, 'iron', detail, false);
  }
  // Facing the garden. Three square bays on each side on alta-128.
  // Five by the hospital photographs (alta-59). The date is approximate.
  const f = facade(kit, middle, -12, 0, -1), a = 5.55;
  for (const [left, right] of [[-20.5, -a], [a, 20.5]]) {
    front(f, left, right, low, 9.2, rows, PLAIN, detail, { n: late ? 5 : 3, cellar: false, land, far: 2 });
  }
  const h = 4.77;
  front(f, -a, a, h, 9.2, [upper], PLAIN, detail, { n: 3, cellar: false });
  const openings = [-3.7, 0, 3.7].map(u => ({ u, half: 1.53, y0: -3.48, spring: 2.28, rise: 1.53 }));
  kit.material = 'stone';
  if (detail === 2) {
    f.panel(-a, a, low, h, 0); kit.material = 'stoneDark';
    for (const o of openings) f.fill(o, .06, 3);
  } else {
    f.wall(-a, a, low, h, openings, detail ? 5 : 12, { depth: 1.7, reveal: 'stoneDark' });
    for (const o of openings) f.surround(o, .18, .09, detail ? 5 : 12);
    const entry = Math.max(-3.42, land(middle, -12) + .05);
    const inner: Row[] = [window(entry, -.23 - entry, .76, { rise: .18, back: 'door', only: i => i === 1 }),
      window(.22, 2.33, .63, { bars: [3, 5], rail: true })];
    const rear = facade(kit, middle, -10.3, 0, -1);
    front(rear, -a, a, low, h, inner, PLAIN, detail, { n: 3, cellar: false, land });
    kit.material = 'stone';
    for (const u of [-3.7, 3.7]) {
      const o = { u, half: .65, y0: -1.51, spring: -.55, rise: .21 };
      if (land(middle - u, -10.4) > o.y0) continue;
      kit.material = 'stone'; rear.surround(o, .15, .06, 6);
      kit.material = 'glass'; rear.fill(o, .04, 6);
    }
    kit.material = 'stone';
    for (const u of [-1.85, 1.85]) f.block(u - .48, u + .48, 2.08, 2.28, -1.7, .14);
    for (const u of [-20, -a, a, 20]) {
      pilaster(f, u, .47, low, 8.82, .24, detail);
      finial(kit, middle - u, -11.85, 9.14, 1.46, detail, true);
    }
    ledge(f, -20.5, 20.5, 4.69, 4.99, .32, detail);
    ledge(f, -20.5, 20.5, 8.78, 9.2, .45, detail);
  }
  // The broken roof line and the service yard, downhill from the main
  // block. Leave the low middle stretch open (alta-128 and alta-59).
  wing(kit, { box: [4, -10.3, 12.5, -.8], eaves: 4.7, rise: 1.87, step: 4.2,
    cellar: false, hide: 'l', rows: [window(1.48, 1.31, .49)], faces: { r: [] } }, land, detail);
  wing(kit, { box: [30, -10.3, 37, -.8], eaves: 4.3, rise: 2, step: 3.9,
    cellar: false, rows: [window(-2.1, 1.19, .45), window(1.58, 1.23, .5)], faces: { l: [] } }, land, detail);
  const yard = facade(kit, 0, -10.25, 0, -1);
  kit.material = 'plaster'; yard.block(-30, -12.5, footOf(land, [12.5, -10.3, 30, -9.7]), 2.6, -.55, 0);
  facade(kit, 0, -9.7, 0, 1).panel(12.5, 30, footOf(land, [12.5, -10.3, 30, -9.7]), 2.6, 0);
  kit.material = 'stone'; yard.block(-30, -12.5, 2.6, 2.79, -.65, .1);
  facade(kit, 0, -9.6, 0, 1).panel(12.5, 30, 2.6, 2.79, 0);
};

/** Separate frame. The long sides are parallel, the street end and the
 * joint with the garden range have different skews. See coimbra-342..344. */
export const militaresSide: Builder = (kit, _it, land, detail) => {
  const { half: w, skew, left, right, gallery, inner } = sidePlan;
  const a = gallery[0], b = gallery[3], top = 10.1, deck = 7.01;
  const low = footOf(land, [-w, left, w, skew]);
  const street = Math.hypot(w, skew), face = facade(kit, 0, 0, skew / street, w / street);
  const court = facade(kit, -w, 0, -1, 0), side = facade(kit, w, 0, 1, 0);
  const high = window(7.59, 1.56, .54, { bars: [3, 4], head: 'ledge' });
  const middle = window(4.49, 1.63, .52, { bars: [3, 4] });
  const wall = { land, cellar: false };
  // Only one light on the short upper end. The stairs on the middle
  // plan line up with the corridor on the left, not with this window.
  front(face, -street, street, low, top, [high], PLAIN, detail, { ...wall, n: 1 });
  front(side, skew, -right, low, top, [middle, high], PLAIN, detail, { ...wall, n: 5 });
  front(court, left, a, low, top, [], PLAIN, detail, wall);
  front(court, b, skew, low, top, [], PLAIN, detail, wall);
  front(court, a, b, deck, top, [high], PLAIN, detail, { ...wall, n: 3 });
  const back = facade(kit, inner, 0, -1, 0);
  front(back, a, b, low, deck, [], PLAIN, detail, wall);
  kit.material = 'white';
  for (const [z, s] of [[a, 1], [b, -1]]) {
    const f = facade(kit, (-w + inner) / 2, z, 0, s), r = (w + inner) / 2;
    f.panel(-r, r, low, deck, 0);
  }
  kit.material = 'stone';
  kit.quad(v3(-w, deck, a), v3(inner, deck, a), v3(inner, deck, b), v3(-w, deck, b), v3(0, -1, 0));
  for (const z of gallery) {
    kit.box(-w + .16, z, low, deck, .225, .225);
    if (detail === 2) continue;
    kit.box(-w + .16, z, deck - .441, deck - .151, .344, .344);
    const sill = land(-w - .12, z);
    kit.box(-w + .16, z, sill - .17, sill + .338, .314, .314);
  }
  if (detail < 2) {
    // Both thresholds follow the slope at the door, not the datum of
    // the garden block. Solid risers reach below the downhill corner.
    const door = (f: Facade, u: number, half: number, rise: number) => {
      const p = f.at(u, 0, .64), y = land(p.x, p.z) + rise;
      const h = Math.min(2.24, (f === back ? deck - .15 : top) - .48 - y);
      portal(f, { u, y0: y, half, top: y + h, beam: y + h + .48, columns: 0, gable: 'none' }, 'stone', detail);
      kit.material = 'stone';
      for (let i = 0; i < 2; i++) f.block(u - half - .259, u + half + .259, low, y - .154 * i, 0, .409 + .304 * i);
      if (detail) return;
      kit.material = 'timber';
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const x = u + s * half * .5, t = y + i * h / 3;
        f.block(x - half * .412, x + half * .412, t + .074, t + h / 3 - .074, .06, .105);
      }
      kit.material = 'iron'; f.block(u + .083, u + .132, y + .898, y + 1.095, .09, .168);
    };
    paved(kit, [-w - .284, a, inner, b], land, 'paving', detail, { step: 1.05, over: .065 });
    door(face, -3.1, .756, .317);
    door(back, (a + b) / 2, .628, .34);
    kit.material = 'stone';
    ledge(court, a - .3, b + .3, deck - .23, deck + .059, .24, detail);
    for (const [f, x0, x1] of [[face, -street, street], [court, left, skew], [side, skew, -right]] as const) {
      ledge(f, x0, x1, top - .34, top, .341, detail);
      if (detail || f === court) continue;
      const raised = (u: number) => {
        const p = f.at(u, 0, .18);
        return land(p.x, p.z) + .38;
      };
      for (let i = 0; i < 8; i++) {
        const u = x0 + (x1 - x0) * i / 8, v = x0 + (x1 - x0) * (i + 1) / 8;
        if (f === face && u < -2.05) continue;
        kit.quad(f.at(u, low, .062), f.at(v, low, .062), f.at(v, raised(v), .062), f.at(u, raised(u), .062), f.out);
      }
    }
    for (const s of [-1, 1]) pilaster(face, s * (street - .238), .238, low, top - .34, .116, detail);
  }
  // The ridge dies into the main roof. The front hip follows the street.
  const e = w + .42, peak = top + 2.25;
  const A = v3(-e, top, skew + .6), B = v3(e, top, -skew + .23);
  const C = v3(e, top, right - 1.13), D = v3(-e, top, left - 1.39);
  const P = v3(0, peak, -5.15), Q = v3(0, peak, -22.52);
  kit.material = 'tile';
  kit.tri(A, B, P, v3(0, 1, 0));
  kit.quad(B, C, Q, P, v3(1, 1, 0));
  kit.quad(D, A, P, Q, v3(-1, 1, 0));
  kit.tri(C, D, Q, v3(0, 1, 0));
  if (detail === 0) {
    kit.beam(P, Q, .21, .16, v3(0, 1, 0));
    for (const p of [A, B]) kit.beam(p, P, .164, .146, v3(0, 1, 0));
    kit.material = 'stone'; kit.quad(A, B, C, D, v3(0, -1, 0));
  }
};
