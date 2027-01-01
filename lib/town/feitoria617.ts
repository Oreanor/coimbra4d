import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { House, P } from './city.ts';

// The white block between Rua Carlos Alberto Pinto de Abreu and Travessa da Rua Feitoria dos Linhos, 2026. Two roofs of one slope each
// climb to a step in the middle. Levels: DGT laser of 2024. Openings: street panoramas of June 2026
// (sites/coimbra-timeline/dossiers/today/travessa-dos-martas/README.md); those of the north side of the western half are partly guessed.

const [E, S]: [P, P] = [[.9863, -.1651], [.1651, .9863]];
/** Metres to the east and south of the corner over the garages. */
const p = (e: number, s: number): P => [-804.3 + E[0] * e + S[0] * s, 786.5 + E[1] * e + S[1] * s];
const YARD = 24.8, TERRACE = 30.5, ANNEX = 33.45, SHOP = 32.65, FLOORS = [24.8, 27.65, 30.5, 33.45, 36.3, 39.2];
/** Roof heights over the axis of the block, single returns of the laser. */
const west = (e: number) => 45.55 + .243 * (e + 20.2), east = (e: number) => 42.3 - .327 * (e + 20.2);

export const isFeitoria617 = (h: House) => h.seed === 1484006568 && h.podium === TERRACE && h.towers?.length === 1 && h.towers[0].top === 45.3;

export function feitoria617(kit: MeshKit, h: House, detail: Detail) {
  const at = (e: number, s: number, y: number) => { const [x, z] = p(e, s); return v3(x, y, z); };
  const UP = v3(0, 1, 0), foot = h.foot - 1;
  /** A wall between two points of the plan, seen from outside left to right. */
  const wall = (a: P, b: P) => { const [x, z] = p(...a), [u, v] = p(...b), l = Math.hypot(u - x, v - z); return { l, f: facade(kit, x, z, (z - v) / l, (u - x) / l) }; };
  type Wall = ReturnType<typeof wall>;
  const sides = (e0: number, e1: number, s0: number, s1: number) => ({ s: wall([e0, s1], [e1, s1]), e: wall([e1, s1], [e1, s0]), n: wall([e1, s0], [e0, s0]), w: wall([e0, s0], [e0, s1]) });
  const deck = (e0: number, e1: number, s0: number, s1: number, y: number, finish = 'concrete') => { kit.material = finish; kit.quad(at(e0, s0, y), at(e1, s0, y), at(e1, s1, y), at(e0, s1, y), UP); };
  const glazed = ({ f }: Wall, u: number, w: number, y0: number, y1: number, panes: number, blind = 0) => {
    kit.material = 'glass'; f.panel(u - w / 2, u + w / 2, y0, y1, .012);
    if (detail === 2) return;
    if (blind) { kit.material = 'white'; f.panel(u - w / 2, u + w / 2, y1 - (y1 - y0) * blind, y1, .024); }
    kit.material = 'lead';
    for (const y of [y0, y1]) f.block(u - w / 2, u + w / 2, y - .035, y + .035, 0, .05);
    for (let i = 0; i <= panes; i++) { const x = u - w / 2 + w * i / panes; f.block(x - .03, x + .03, y0, y1, 0, .045); }
  };
  /** The face of a parapet towards its deck: blocks have none. */
  const inner = (f: Wall['f'], u0: number, u1: number, y0: number, y1: number, d: number) => kit.quad(f.at(u1, y0, d), f.at(u0, y0, d), f.at(u0, y1, d), f.at(u1, y1, d), f.out.clone().negate());
  /** White slab with a solid front and a dark rail over it. */
  const balcony = ({ f }: Wall, u0: number, u1: number, y: number, deep: number, front = .75) => {
    kit.material = 'limeOld'; f.block(u0, u1, y - .28, y, 0, deep);
    f.block(u0, u1, y, y + front, deep - .12, deep); inner(f, u0, u1, y, y + front, deep - .12);
    for (const u of [u0, u1 - .12]) f.block(u, u + .12, y, y + front, 0, deep - .12);
    if (detail === 2) return;
    kit.material = 'timberWorn'; f.block(u0, u1, y + 1, y + 1.05, deep - .09, deep - .04);
    const n = Math.max(1, Math.round((u1 - u0) / (detail ? 3 : 1.3)));
    for (let i = 0; i <= n; i++) { const u = u0 + .06 + (u1 - u0 - .12) * i / n; f.block(u - .02, u + .02, y + front, y + 1, deep - .085, deep - .045); }
  };
  /** Low parapet of a terrace with two rails. */
  const guard = ({ f, l }: Wall, y: number, from = 0, to = l) => {
    kit.material = 'limeOld'; f.block(from, to, y - .3, y + .35, -.14, .04); inner(f, from, to, y - .05, y + .35, -.14);
    if (detail === 2) return;
    kit.material = 'timberWorn'; for (const d of [.65, 1]) f.block(from, to, y + d - .025, y + d + .025, -.07, -.02);
    const n = Math.max(1, Math.round((to - from) / (detail ? 4 : 1.6)));
    for (let i = 0; i <= n; i++) { const u = from + .03 + (to - from - .06) * i / n; f.block(u - .02, u + .02, y + .35, y + 1, -.065, -.025); }
  };
  const plaster = (list: Wall[], lo: number, hi: number, finish = 'limeOld') => { kit.material = finish; for (const { f, l } of list) f.panel(0, l, lo, hi, 0); };

  // The yard deck over the garages, on the outline of the plot
  {
    const r = h.outline!, ring = r.map(([x, z]) => v3(x, YARD, z));
    kit.material = 'concrete';
    // the plan is concave: three pieces, each convex
    deck(-22.5, -.17, 0, 11.9, YARD); deck(-32, -22.5, -1.3, 12.6, YARD); kit.fan([at(-22.7, 11.9, YARD), at(-5.2, 11.9, YARD), at(-5.2, 13.9, YARD), at(-22.7, 13.7, YARD)], UP);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], l = a.distanceTo(b), f = facade(kit, a.x, a.z, (a.z - b.z) / l, (b.x - a.x) / l);
      kit.material = 'limeOld'; f.panel(0, l, foot, YARD, 0);
      if (i === 3 || i === 4) guard({ f, l }, YARD);
      if (i !== 4) return;
      // To the travessa: a wide wine-red gate by the corner and a base of the same colour
      kit.material = 'wine'; f.panel(.9, 4.3, foot, h.floor + 1.95, .03);
      for (const [u, w] of [[0, .9], [4.3, l]]) f.panel(u, w, foot, h.floor + .35, .02);
      if (detail < 2) { kit.material = 'iron'; f.panel(.9, 4.3, h.floor + 1.95, h.floor + 2.15, .03); }
      if (detail === 0) { kit.material = 'timberDark'; for (let u = 1.15; u < 4.3; u += .28) f.block(u - .012, u + .012, h.floor - .5, h.floor + 1.95, .03, .045); }
    });
  }

  // Two storeys towards the garden under a terrace, deep balconies to the east
  const low = sides(-12, -2.3, .9, 12.5), deep = 1.4;
  plaster([low.s, low.e, low.n], YARD, TERRACE); deck(-12, -.9, .9, 12.5, TERRACE);
  kit.material = 'limeOld';
  {
    const { f, l } = low.e;
    for (const y of [27.65, TERRACE]) f.block(0, l, y - .3, y, 0, deep);
    for (const u of [0, l / 2 - .1, l - .2]) f.block(u, u + .2, YARD, TERRACE - .3, 0, deep);
    balcony(low.e, 0, l, 27.65, deep);
    for (const y of [YARD, 27.65]) for (const u of [2.4, 7.4]) glazed(low.e, u, 2.1, y + .05, y + 2.15, 2, .35);
    const rim = sides(-12, -.9, .9, 12.5);
    guard(rim.e, TERRACE); guard(rim.n, TERRACE, 0, rim.n.l - 2.4); guard(rim.s, TERRACE, 2.4);
    for (const y of [YARD, 27.65]) { glazed(low.n, 4, 1, y + .9, y + 2.05, 2); glazed(low.s, 5.5, 1.2, y + .9, y + 2.05, 2); }
  }
  // One storey more beside the tower
  const annex = sides(-12, -9.4, .9, 12.5);
  plaster([annex.s, annex.e, annex.n], TERRACE, ANNEX); deck(-12, -9.4, .9, 12.5, ANNEX); guard(annex.e, ANNEX);
  for (const u of [2.4, 7.4]) glazed(annex.e, u, 1.8, TERRACE + .05, TERRACE + 2.15, 2, .3);

  // The two halves. Their gable walls run up to the slope of the roof.
  const halves = [{ e0: -31.2, e1: -20.2, s0: .45, s1: 11.2, y: west }, { e0: -20.2, e1: -12, s0: .9, s1: 11.3, y: east }] as const;
  for (const [i, { e0, e1, s0, s1, y }] of halves.entries()) {
    const w = sides(e0, e1, s0, s1), top = (e: number) => y(e) - .2;
    kit.material = 'limeOld';
    for (const s of [s0, s1]) {
      const out = s === s0 ? v3(-S[0], 0, -S[1]) : v3(S[0], 0, S[1]);
      kit.quad(at(e0, s, YARD), at(e1, s, YARD), at(e1, s, top(e1)), at(e0, s, top(e0)), out);
    }
    if (i) w.e.f.panel(0, w.e.l, YARD, top(e1), 0);
    else { w.w.f.panel(0, w.w.l, YARD, top(e0), 0); w.e.f.panel(0, w.e.l, YARD, top(e1), 0); }
    // A sheet of tiles with dark edges, 0.8 m past the walls
    const o = .8, a = i ? e0 - .1 : e0 - o, b = i ? e1 + o : e1 + .35;
    const sheet = (d: number) => [at(a, s1 + o, y(a) + d), at(b, s1 + o, y(b) + d), at(b, s0 - o, y(b) + d), at(a, s0 - o, y(a) + d)];
    kit.material = 'doorRed'; kit.loft(sheet(-.26), sheet(-.03), [true, false]);
    kit.material = 'tile'; kit.fan(sheet(0), UP);
  }
  const [A, B] = halves, a = sides(A.e0, A.e1, A.s0, A.s1), b = sides(B.e0, B.e1, B.s0, B.s1);
  // South: one window to a floor in the western half, five long balconies in the eastern
  for (const y of FLOORS.slice(4)) glazed(a.s, 5.2, 2.3, y + .9, y + 2.15, 2, .45);
  glazed(a.s, 3, 3, SHOP + .7, SHOP + 2.95, 3);
  for (const y of FLOORS.slice(1)) {
    balcony(b.s, .1, b.s.l + (y < TERRACE + .1 ? 1.5 : .1), y, 1.4);
    glazed(b.s, 1.1, .8, y + .02, y + 2.05, 1);
    if (y < 39) glazed(b.s, 4.6, 2.4, y + .02, y + 2.05, 2, .3); else glazed(b.s, 3.3, 1.6, y + .02, y + 1.75, 2);
  }
  // East, under the eaves
  balcony(b.e, .3, b.e.l - 3, 36.3, 1.2); glazed(b.e, 2.6, 1.9, 36.35, 38.4, 2, .4); glazed(b.e, 7.6, 1.3, 37.2, 38.4, 2);
  glazed(b.e, 5, 1.8, ANNEX + .05, ANNEX + 2.1, 2, .4);
  // North: small and larger lights one over another
  for (const y of FLOORS) {
    if (y < 39) glazed(b.n, 2.2, 1, y + 1, y + 2.1, 2);
    glazed(b.n, 5.4, .6, y + 1.2, y + 2, 1);
    glazed(a.n, 2.6, 1.1, y + .95, y + 2.1, 2, .4); glazed(a.n, 7.4, 1.1, y + .95, y + 2.1, 2, .4);
  }
  // West, to the upper street: a glazed ground floor behind posts, two storeys of balconies
  {
    const { f, l } = a.w;
    for (const [u, w] of [[5.1, 2.9], [8.7, 3.4]] as const) glazed(a.w, u, w, SHOP + .1, SHOP + 2.95, 3);
    glazed(a.w, 2.4, 1, SHOP, SHOP + 2.4, 1);
    kit.material = 'limeOld';
    for (const u of [3.45, 6.75, l - .15]) f.block(u - .15, u + .15, SHOP, 36.05, 0, .5);
    for (const y of FLOORS.slice(4)) {
      balcony(a.w, 0, 2.9, y, 1.1); glazed(a.w, 1.5, 1.6, y + .02, y + 2.05, 2, .5);
      balcony(a.w, 5.7, l, y, 1.2); glazed(a.w, 4.4, 1.4, y + .95, y + 2.1, 1, .8); glazed(a.w, 8.4, 3.1, y + .02, y + 2.05, 3, .5);
    }
  }
  // The deck before the shops, and a stack on the western slope
  deck(-39, -31.2, .2, 12.5, SHOP); kit.material = 'limeOld';
  for (const { f, l } of [wall([-39, 12.5], [-31.2, 12.5]), wall([-31.2, .2], [-39, .2]), wall([-39, .2], [-39, 12.5]), wall([-31.2, 12.5], [-31.2, 11.2]), wall([-31.2, .45], [-31.2, .2])]) f.panel(0, l, foot, SHOP, 0);
  const [cx, cz] = p(-27, 8.6), roof = west(-27);
  kit.material = 'limeOld'; kit.box(cx, cz, roof - .3, roof + .75, .5, .35);
  if (detail < 2) { kit.material = 'lead'; kit.box(cx, cz, roof + .9, roof + 1, .6, .45); for (const d of [-.4, .4]) kit.box(cx + d, cz, roof + .75, roof + .9, .05, .3); }
}
