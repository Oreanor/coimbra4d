import type { Builder } from '../build.ts';
import { facade, front, v3, window, type Row, type Skin } from './modernParts.ts';
import { bays, gabledHall } from './worksHall.ts';

// The brewery of 1922-24 on the river avenue as it stood in 1934: a front of two storeys with a parapet
// across the ends of two long halls, an older range beside it, more halls behind, to Rua da Alegria.
// Plan: the town plan of 1934 in lines; roofs: sheet 16 of the coloured plan. The front: an undated
// photograph (Ferreira 2012, fig. 10), set to the width on the plan, good to about half a metre. Its
// letters are left off. Guesses: the heights and windows of all that stands behind and beside the front.
//
// Frame: the front's south-eastern corner 0, x to the south-east along the avenue, z out to it, floor 21.9.

const SKIN: Skin = { wall: 'limeCream', trim: 'limeGrey', roof: 'tileOld' }, SIDE: Skin = { ...SKIN, wall: 'limeWarm' };
export const FRONT = { x: [-21.8, 0], cornice: 9, top: 10 } as const;
/** The axes of the front from its left end, off the photograph. */
export const AXES = [2, 6.5, 9.7, 13, 16.1, 20] as const;
const PIERS = [0.22, 4.05, 18.2, 21.58] as const, BAND = 4.5, UP = v3(0, 1, 0);

export const brewery: Builder = (kit, it, ground, detail) => {
  void it;
  const [x0] = FRONT.x, w = -x0, f = facade(kit, x0 / 2, 0, 0, 1), u = (a: number) => a - w / 2, land = () => -1;
  const cuts = [0, 4.05, 8.1, 11.35, 14.55, 18.2, w];
  AXES.forEach((a, i) => {
    const wide = i === 0 || i === 5, gate = i === 5, r = Math.min(a - cuts[i], cuts[i + 1] - a), l = u(a - r), h = u(a + r);
    const low: Row = { y: 0.05, t: gate ? 3.3 : 3.4, w: gate ? 1.12 : 0.62, rise: 0.2, frame: 0.18, ...(i === 0 || gate ? { back: 'door' } : { bars: [2, 3] }) };
    const high: Row = { y: 5.5, t: 7.6, w: 0.5, frame: 0.2, bars: [2, 3] };
    if (wide) { // two lights in one frame above
      front(f, l, h, -1, BAND, [low], SKIN, detail, { n: 1, land, cellar: false });
      const two = [-0.6, 0.6].map((d) => ({ u: u(a) + d })), r0 = 0.46, y0 = 5.5, y1 = 7.6, L = u(a) - 1.24, H = u(a) + 1.24;
      kit.material = SKIN.wall;
      f.panel(L, H, BAND, y0, 0); f.panel(L, H, y1, FRONT.cornice, 0);
      for (const [p, q] of [[L, two[0].u - r0], [two[0].u + r0, two[1].u - r0], [two[1].u + r0, H]]) f.panel(p, q, y0, y1, 0);
      for (const o of two) {
        const [p, q] = [o.u - r0, o.u + r0], side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), in0 = -0.24;
        kit.material = 'glass'; f.panel(p, q, y0, y1, in0);
        if (detail === 2) continue;
        kit.material = SKIN.trim;
        kit.quad(f.at(p, y0, 0), f.at(p, y0, in0), f.at(p, y1, in0), f.at(p, y1, 0), side); kit.quad(f.at(q, y0, 0), f.at(q, y0, in0), f.at(q, y1, in0), f.at(q, y1, 0), side.clone().negate());
        kit.quad(f.at(p, y0, 0), f.at(q, y0, 0), f.at(q, y0, in0), f.at(p, y0, in0), UP); kit.quad(f.at(p, y1, 0), f.at(q, y1, 0), f.at(q, y1, in0), f.at(p, y1, in0), v3(0, -1, 0));
      }
      if (detail === 0) for (const o of two) { // jambs and the bars of the sashes
        kit.material = SKIN.trim; f.panel(o.u - 0.6, o.u - 0.46, 5.4, 7.75, 0.04); f.panel(o.u + 0.46, o.u + 0.6, 5.4, 7.75, 0.04);
        kit.material = 'limeOld'; f.panel(o.u - 0.03, o.u + 0.03, 5.5, 7.6, -0.18); for (const y of [6.2, 6.9]) f.panel(o.u - 0.46, o.u + 0.46, y - 0.025, y + 0.025, -0.18);
      }
      kit.material = SKIN.wall; f.panel(l, u(a) - 1.24, BAND, FRONT.cornice, 0); f.panel(u(a) + 1.24, h, BAND, FRONT.cornice, 0);
      if (detail === 0) { kit.material = SKIN.trim; f.panel(u(a) - 1.35, u(a) + 1.35, 5.28, 5.45, 0.08); f.panel(u(a) - 1.35, u(a) + 1.35, 7.72, 7.9, 0.08); }
    } else front(f, l, h, -1, FRONT.cornice, [low, high], SKIN, detail, { n: 1, land, cellar: false });
    // what the bay has beside its opening
    for (const [p, q] of [[u(cuts[i]), l], [h, u(cuts[i + 1])]]) if (q - p > 0.01) { kit.material = SKIN.wall; f.panel(p, q, -1, FRONT.cornice, 0); }
  });
  // the parapet, seen from both sides, plain
  const T = FRONT.top, C = FRONT.cornice, d = -0.45;
  kit.material = SKIN.wall; f.panel(u(0), u(w), C, T, 0);
  kit.quad(v3(x0, 6.5, d), v3(0, 6.5, d), v3(0, T, d), v3(x0, T, d), v3(0, 0, -1));
  for (const [x, s] of [[x0, -1], [0, 1]] as const) kit.quad(v3(x, 6.5, d), v3(x, 6.5, 0), v3(x, T, 0), v3(x, T, d), v3(s, 0, 0));
  // its thickness below, back to the halls
  for (const [x, s] of [[x0, -1], [0, 1]] as const) kit.quad(v3(x, -1, -0.6), v3(x, -1, 0), v3(x, 6.9, 0), v3(x, 6.9, -0.6), v3(s, 0, 0));
  kit.material = SKIN.trim; kit.quad(v3(x0, T, d), v3(0, T, d), v3(0, T, 0), v3(x0, T, 0), UP);
  if (detail < 2) {
    const ledge = (y0: number, y1: number, out: number) => { f.panel(u(0), u(w), y0, y1, out); kit.quad(v3(x0, y1, 0), v3(0, y1, 0), v3(0, y1, out), v3(x0, y1, out), UP); kit.quad(v3(x0, y0, 0), v3(0, y0, 0), v3(0, y0, out), v3(x0, y0, out), v3(0, -1, 0)); for (const [x, s] of [[x0, -1], [0, 1]] as const) kit.quad(v3(x, y0, 0), v3(x, y0, out), v3(x, y1, out), v3(x, y1, 0), v3(s, 0, 0)); };
    ledge(C - 0.35, C - 0.12, 0.14); ledge(C - 0.12, C, 0.28); ledge(T - 0.14, T, 0.08); ledge(BAND - 0.12, BAND + 0.06, 0.07);
    for (const p of PIERS) f.panel(u(p) - 0.2, u(p) + 0.2, -1, C - 0.35, 0.05);
  }
  const small = window(4.9, 1.7, 0.55, { frame: 0.14, bars: [2, 3] }), low = window(1.3, 1.7, 0.55, { frame: 0.14, bars: [2, 3] });
  // the two long halls behind the front
  gabledHall(kit, { x: [x0, x0 / 2], z: [-43, -0.6], eaves: 6.9, top: 9.5, front: false, right: false, left: [], back: [small], free: [true, false], over: 0.15 }, SKIN, ground, detail);
  gabledHall(kit, { x: [x0 / 2, 0], z: [-43, -0.6], eaves: 6.9, top: 9.5, front: false, left: false, right: [low, small], back: [small], sides: { step: 4.6 }, free: [false, true], over: 0.15 }, SKIN, ground, detail);
  // their two tails on Rua da Alegria
  gabledHall(kit, { x: [-21, -12.6], z: [-53.2, -43], eaves: 5.2, top: 7.2, front: [], left: [], right: [low], back: [low], over: 0.15 }, SKIN, ground, detail);
  gabledHall(kit, { x: [-7.8, 0.5], z: [-54.2, -43], eaves: 5.2, top: 7.2, front: [], left: [low], right: [low], back: [low], over: 0.15 }, SKIN, ground, detail);
  // two halls in the court
  gabledHall(kit, { x: [-41.2, -30.6], z: [-49.4, -14.2], eaves: 6.6, top: 9.2, left: [low, small], back: [small], sides: { step: 4.6 }, over: 0.2, free: [true, false] }, SIDE, ground, detail);
  gabledHall(kit, { x: [-30.6, -21.8], z: [-43, -13], eaves: 5.4, top: 7.4, right: false, front: [low], back: [low], over: 0.2, free: [false, false] }, SIDE, ground, detail);
  // the older range on the avenue: two houses under one line of eaves, the one by the front shallower
  for (const [a, b, depth, n] of [[-52.6, -40.5, 14.2, 4], [-40.5, -21.8, 9.6, 6]] as const) {
    const m = (a + b) / 2, h = (b - a) / 2, e = 8.8, top = e + depth * 0.2, foot = Math.min(ground(a, 0), ground(b, 0), ground(a, -depth), ground(b, -depth)) - 0.6;
    const o = { n, land, cellar: false } as const, up: Row = { y: 5.4, t: 7.3, w: 0.52, frame: 0.18, bars: [2, 3] };
    const door: Row = { y: 0.05, t: 3, w: 0.6, frame: 0.18, back: 'door' }, pane: Row = { y: 1.1, t: 3, w: 0.52, frame: 0.18, bars: [2, 3] };
    bays(kit, [m, 0, 0, 1], -h, h, foot, e, Array.from({ length: n }, (_, i) => [i % 3 === 1 ? door : pane, up]), SIDE, detail, { land });
    front(facade(kit, m, -depth, 0, -1), -h, h, foot, e, [up], SIDE, detail, o);
    if (detail < 2) { const g = facade(kit, m, 0, 0, 1); kit.material = SIDE.trim; g.panel(-h, h, BAND - 0.1, BAND + 0.05, 0.05); g.panel(-h, h, e - 0.3, e, 0.12); }
    for (const [x, s] of [[a, -1], [b, 1]] as const) {
      front(facade(kit, x, -depth / 2, s, 0), -depth / 2, depth / 2, foot, e, [], SIDE, detail);
      kit.material = SIDE.wall; kit.tri(v3(x, e, 0), v3(x, e, -depth), v3(x, top, -depth / 2), v3(s, 0, 0));
    }
    const k = 0.4, y = e - k * 0.4; kit.material = SIDE.roof;
    kit.quad(v3(a, y, k), v3(b, y, k), v3(b, top, -depth / 2), v3(a, top, -depth / 2), v3(0, 1, 0.4)); kit.quad(v3(a, y, -depth - k), v3(b, y, -depth - k), v3(b, top, -depth / 2), v3(a, top, -depth / 2), v3(0, 1, -0.4));
    if (detail === 0) { kit.material = 'tile'; kit.beam(v3(a, top + 0.03, -depth / 2), v3(b, top + 0.03, -depth / 2), 0.24, 0.12, UP, [true, true]); }
  }
};
export const BREWERY_KINDS: Record<string, Builder> = { brewery };
