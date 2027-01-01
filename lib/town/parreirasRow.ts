import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { House, P, RoofPart } from './city.ts';
import type { Look } from './houses.ts';
import { cardFront, type CardFront } from './corpoRoofs.ts';

// North row of Rua das Parreiras, Nos. 3 to 47, from Street View of September 2026 (ticket 497). Roofs are those of ticket 55.
// Dossier: sites/coimbra-timeline/dossiers/today/rua-das-parreiras/row497.md
const WHITE = { frame: 'white', pane: 'casement', shop: 'white' } as const, STONE = { plinth: 'rubbleWarm', plinthHeight: 0.55 };
const END = 1679807748;
const fronts: readonly CardFront[] = [
  { seed: 1763969730, first: -600, floors: 2, ground: 'd-', rows: ['w-'], more: { ...WHITE, wall: 'plaster', plinth: 'stone', plinthHeight: 0.4 } }, // 5436, No. 3
  { seed: 1229688821, first: -596.8, floors: 2, ground: 'dw', rows: ['ww'], more: { wall: 'rose', pane: 'casement', frame: 'timberDark', shop: 'timberDark' } }, // 5233, No. 5
  { seed: 358025442, first: -593.8, floors: 2, ground: 'dd', rows: ['ww'], more: { ...WHITE, wall: 'white', entryColours: { 1: 'lead', 2: 'doorGreen' } } }, // 6095, Nos. 7 and 9
  { seed: 1482677190, first: -589.7, floors: 3, heights: [2.15, 1.95, 1.75], ground: 'dwd', rows: ['-sw', '-ww'], more: { ...WHITE, wall: 'white', entryColours: { 1: 'lead', 3: 'timberDark' } } }, // Nos. 11 to 15: the top windows touch the eaves
  { seed: 2102123814, first: -585.4, floors: 2, ground: '-wd', rows: ['-w-'], more: { ...WHITE, wall: 'limeCream', entryColours: { 3: 'doorRed' } } }, // No. 17
  { seed: 444810930, first: -581.8, floors: 2, ground: 'dw-', rows: ['-w-'], more: { ...WHITE, wall: 'plaster', sides: { 2: { ground: '-', rows: ['-'] } } } }, // No. 19
  { seed: 603404276, first: -577.6, floors: 2, ground: 'wd', rows: ['ww'], more: { ...WHITE, wall: 'ochre' } }, // between Nos. 19 and 27, its ochre plaster is coming off
  { seed: 1222843897, first: -573.4, floors: 2, ground: 'dw', rows: ['ww'], more: { ...WHITE, wall: 'white', entryColours: { 1: 'lead' } } }, // No. 27
  { seed: 431759847, first: -570.4, floors: 2, ground: 'wd', rows: ['-w-'], more: { ...WHITE, ...STONE, wall: 'limeCream', entryColours: { 2: 'lead' } } }, // No. 29
  { seed: 1145956408, first: -567, floors: 2, ground: 'dwd', rows: ['www'], more: { ...WHITE, ...STONE, wall: 'blue' } }, // Nos. 31 and 33
  { seed: 1248855635, first: -560.2, floors: 2, ground: 'dw', rows: ['j'], more: { ...WHITE, wall: 'white', plinth: 'limeGrey', frame: 'lead', shop: 'lead', sides: { 3: { ground: '--ww-', rows: ['-w-w-'] } } } }, // No. 35: the first metres of its west side stand against No. 33
  { seed: 364760059, first: -556.2, floors: 2, ground: 'd-', rows: ['ww'], more: { ...WHITE, wall: 'white', shop: 'timberDark',
    facingPanels: [{ levels: [2], span: [0, 1], height: [0, 0.36], finish: 'white', depth: 0.75 }, { levels: [2], span: [0.36, 0.64], height: [0.13, 0.24], finish: 'dark', depth: 0.765 }] } }, // No. 41: a balcony behind a solid parapet over the whole width
  { seed: END, first: -550.8, floors: 1, ground: 'wdw-d-', rows: [], more: { ...WHITE, wall: 'concrete', groundWeights: [0.21, 0.19, 0.12, 0.22, 0.22, 0.04], entryColours: { 2: 'lead', 5: 'lead' } } }, // Nos. 43 to 47
  // Yard buildings behind the row: an opening of each lay inside its neighbour
  { seed: 973954916, first: -590, floors: 1, ground: '-', rows: [] }, // 5578
  { seed: 740993810, first: -592.7, floors: 1, ground: '-', rows: [] }, // 7838
];

/** Nos. 43 to 47: over the last door a roof of its own that falls to the garden gate. The laser of 2024 has it from 23.85 to 22.75 m, level from the street inwards. */
const SPLIT: P = [-546.21, 930.3], BEHIND: P = [-549.342, 925.811];
/** The street wall of the raised rear, west and east end: by the same laser its eaves run 1.3 to 1.5 m before the line of the slice, so the wall stands 0.95 m nearer the street. */
const RAISED: readonly [P, P] = [[-553.76, 929.141], [-547.027, 924.058]];
function ownRoof(h: House): House {
  const profile = h.front?.profile, [low, high, ...rest] = profile?.parts ?? [];
  if (h.seed !== END || !high || rest.length || low.ring.length !== 5 || low.edges[0] !== 0) return h;
  const [a, b, c, d] = low.ring, [west, east] = RAISED;
  const left: RoofPart = { ...low, ring: [a, SPLIT, BEHIND, west], edges: [0, -1, -1, low.edges[4]] };
  const right: RoofPart = { ...low, ring: [SPLIT, b, c, d, east, BEHIND], edges: [0, low.edges[1], low.edges[2], -1, -1, -1], eaves: 22.75, ridge: 23.85, planes: [[-0.1845, 0.1287, 23.85]] };
  return { ...h, front: { ...h.front!, profile: { ...profile!, parts: [left, right, { ...high, ring: [...high.ring.slice(0, -1), west, east], edges: [...high.edges, -1] }] } } };
}
export const parreirasRow = (h: House): House => ownRoof(cardFront(h, fronts));

/** The openings of the whole front, each on the part of the wall it stands in. */
export function parreirasEnd(h: House, look: Look): Look {
  if (h.seed !== END || h.front?.profile?.parts?.length !== 3) return look;
  const [a, b] = h.outline!, whole = Math.hypot(b[0] - a[0], b[1] - a[1]), cut = Math.hypot(SPLIT[0] - a[0], SPLIT[1] - a[1]);
  return { ...look, holes(s, i, l) {
    const from = Math.abs(l - cut) < 0.05 ? 0 : Math.abs(l - (whole - cut)) < 0.05 ? cut : undefined;
    if (s.edge !== undefined && s.edge !== 0 || !s.first || i || from === undefined) return look.holes(s, i, l);
    const shift = from + l / 2 - whole / 2;
    return look.holes({ ...s, l: whole }, i, whole).map((o) => ({ ...o, u: o.u - shift })).filter((o) => Math.abs(o.u) + o.half < l / 2);
  } };
}

/** What closes the street beside Nos. 43 to 47: the yard wall towards No. 41 with its boarded door, the gate, the green shed and the wall of the garden. */
export function parreirasYards(kit: MeshKit, h: House, detail: Detail) {
  if (h.seed !== END || h.outline?.[0][0] !== -550.8) return;
  const { material } = kit, foot = 19.9, street = 20.2;
  const along = (a: P, b: P) => {
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dz), f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / l, dx / l), back = f.out.clone().negate();
    /** A block that stands free, closed behind. */
    const slab = (finish: string, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => {
      kit.material = finish; const [p, q] = [u0 - l / 2, u1 - l / 2];
      f.block(p, q, y0, y1, d0, d1); kit.quad(f.at(p, y0, d0), f.at(q, y0, d0), f.at(q, y1, d0), f.at(p, y1, d0), back);
    };
    return { l, slab, at: (u: number): P => { const p = f.at(u - l / 2, 0, 0); return [p.x, p.z]; } };
  };
  const [a, b] = h.outline, house = along(a, b), { slab, l } = house;
  // towards No. 41
  slab('limeCream', -2.68, 0, foot, 22.72, -0.28, 0);
  slab('tile', -2.68, 0, 22.72, 22.9, -0.4, 0.14);
  slab('stone', -2.03, -0.77, street, 22.55, 0, 0.05);
  slab('brickRed', -1.83, -0.97, street + 0.16, 22.32, 0, 0.07);
  if (!detail) for (let i = 1; i < 6; i++) slab('timberDark', -1.83 + i * 0.143 - 0.008, -1.83 + i * 0.143 + 0.008, street + 0.16, 22.32, 0, 0.078);
  // the gate of the garden and the shed beside it
  for (const u of [l + 0.16, l + 2.06]) slab('stoneOld', u - 0.14, u + 0.14, foot, 22.65, -0.3, 0.02);
  slab('rust', l + 0.3, l + 1.92, street + 0.05, 22.35, -0.16, -0.1);
  slab('green', l + 2.2, l + 5.2, foot, 22.95, -2.2, 0);
  slab('stoneOld', l + 2.2, l + 5.2, 22.95, 23.05, -2.25, 0.06);
  slab('stoneOld', l + 2.75, l + 5, 22.3, 22.8, 0, 0.04);
  const garden = along(house.at(l + 5.2), [-505, 902.8]);
  garden.slab('plaster', 0, 5, foot, 21.9, -0.28, 0);
  garden.slab('timber', 5, 5.95, street, 21.85, -0.18, -0.1);
  garden.slab('plaster', 5.95, garden.l, foot, 21.8, -0.28, 0);
  // two windows of the raised rear over the low roof, its wall runs a little askew to the street
  for (const u of [1.8, 5.3]) {
    const d = -(5.27 + (u - 0.08) * 0.037);
    slab('timberDark', u - 0.6, u + 0.6, 24.45, 25.85, d - 0.05, d + 0.07);
    slab('limeFaint', u - 0.48, u + 0.48, 24.57, 25.73, d - 0.05, d + 0.09);
  }
  kit.material = material;
}

