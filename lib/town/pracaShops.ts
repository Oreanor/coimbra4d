import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail, MeshKit } from './build.ts';
import { drawAwning } from './marketWays.ts';
import type { Side } from './houses.ts';

// The fronts of the shops on the Praça, 1395 and 1500: sites/coimbra-timeline/dossiers/praca-shops-1139/README.md. Goods were shown on the sill, under a lean-to roof (alpendre) and on
// stone seats (poiais) before the wall (Trindade 2002, p. 71); a poial before a house of this very square is fought over in 1534-38 (Loureiro 1960, I, p. 135). Which shops had them,
// how many and of what size: a guess. No goods are shown.
type Extra = { /** a lean-to over the front: tiled, or of boards */ roof?: 'tile' | 'boards'; /** a seat of stone along the wall */ seat?: true };
const SHOPS: Readonly<Record<number, Extra>> = {
  // the east row, two doors apart
  105442562: { roof: 'tile' }, 1689833974: { seat: true }, 792870377: { roof: 'boards' }, 1532000000: { seat: true }, 825587421: { seat: true },
  // the west side; the last two stood till the Royal Hospital of 1504 (data/praca-1500.json)
  900171891: { roof: 'tile', seat: true }, 1115480296: { roof: 'boards', seat: true }, 1398604312: { seat: true },
};
export const pracaShop = (h: { seed: number }, year: number) => year === 1395 || year === 1500 ? SHOPS[h.seed] : undefined;
/** The shops of 1500 that have a counter on the square, as in 1395: clear of the meat stalls of 1398, which stand before the north end of the east row. */
export const pracaFront = ([x, z]: readonly number[], year: number) => year === 1500 && x > -331 && x < -302 && z > -6 && z < 42;

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type Gap = { u: number; half: number; pane: string };
const isWay = (o: Gap) => o.pane === 'door' || o.pane === 'halfdoor';

/** The longest stretch of the wall `l` long with no door in it. A seat may run on under a counter. */
export function seatOf(l: number, holes: readonly Gap[]): [number, number] | undefined {
  const ways = holes.filter(isWay).sort((a, b) => a.u - b.u), edge = l / 2 - 0.06;
  let best: [number, number] | undefined, from = -edge;
  for (const o of [...ways, undefined]) {
    const to = o ? o.u - o.half - 0.16 : edge;
    if (to - from > Math.max(0.8, best ? best[1] - best[0] : 0)) best = [from, to];
    if (o) from = o.u + o.half + 0.16;
  }
  return best && best[1] - best[0] > 2.6 ? (best[0] === -edge ? [best[0], best[0] + 2.6] : [best[1] - 2.6, best[1]]) : best;
}
/** What the roof covers: the door and the counter, or a door and the seat by it. */
export function roofOf(l: number, holes: readonly Gap[], seat?: readonly [number, number]): [number, number] {
  const all = holes.filter((o) => isWay(o) || o.pane === 'stall').map((o) => [o.u - o.half, o.u + o.half]), edge = l / 2 - 0.08, every = seat ? [...all, seat] : all;
  return [Math.max(-edge, Math.min(...every.map((s) => s[0])) - 0.22), Math.min(edge, Math.max(...every.map((s) => s[1])) + 0.22)];
}
/** Height of the roof at the wall: under the beams of the floor above; with no room for a head under its edge there is none. */
export const roofAt = (storey: number) => { const y = Math.min(2.72, storey - 0.3); return y >= 2.32 ? y : undefined; };

/** Tiles on boards, two brackets and a plate; after the alpendre of no. 47 on the Calçada (calcadaPorch in houses.ts). */
function tiled(kit: MeshKit, { f }: Side, a: number, b: number, y: number, detail: Detail) {
  const deep = 1.02, fall = 0.3, at = (u: number, d: number, k = 0) => f.at(u, y - fall * d / deep + k, d);
  kit.material = 'timber';
  kit.quad(at(a, 0, -0.085), at(b, 0, -0.085), at(b, deep, -0.085), at(a, deep, -0.085), DOWN);
  kit.quad(at(a, deep, -0.085), at(b, deep, -0.085), at(b, deep), at(a, deep), f.out);
  for (const sign of [-1, 1]) {
    const edge = sign < 0 ? a : b, u = edge - sign * 0.16;
    kit.quad(at(edge, 0, -0.085), at(edge, deep, -0.085), at(edge, deep), at(edge, 0), f.at(1, 0, 0).sub(f.at(0, 0, 0)).multiplyScalar(sign));
    if (detail) continue;
    f.block(u - 0.06, u + 0.06, y - 0.86, y - 0.1, 0, 0.1);
    kit.beam(f.at(u, y - 0.8, 0.07), f.at(u, y - fall * 0.8 - 0.13, 0.8), 0.085, 0.1, UP);
  }
  kit.material = 'tileOld';
  kit.quad(at(a, 0), at(b, 0), at(b, deep), at(a, deep), UP);
  if (detail) return;
  const n = Math.round((b - a) / 0.24);
  for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + 0.5) / n; kit.beam(at(u, 0, 0.005), at(u, deep + 0.03, 0.005), 0.07, 0.05, UP, [false, true]); }
}
/** A block of rubble and a slab on it; `foot` is under the ground before the wall. */
function seat(kit: MeshKit, { f }: Side, a: number, b: number, y: number, foot: number) {
  kit.material = 'stoneOld'; f.block(a + 0.03, b - 0.03, foot, y - 0.09, 0, 0.4);
  kit.material = 'slabWorn'; f.block(a, b, y - 0.09, y, 0, 0.45);
}

/** `holes`: what opens in the ground floor of the front on the square, `storey` its height to the floor above; `land`: the ground before the wall. */
export function drawPracaShop(kit: MeshKit, side: Side, floor: number, holes: readonly Gap[], storey: number, it: Extra, detail: Detail, land?: (x: number, z: number) => number) {
  if (detail > 1) return;
  const keep = kit.material, place = it.seat && seatOf(side.l, holes), y = it.roof && roofAt(storey);
  if (place) {
    const beds = [place[0], (place[0] + place[1]) / 2, place[1]].map((u) => { const p = side.f.at(u, 0, 0.42); return land?.(p.x, p.z) ?? floor; });
    seat(kit, side, ...place, Math.min(floor + 0.46, Math.max(...beds) + 0.5), Math.min(...beds) - 0.3);
  }
  if (y) {
    const [a, b] = roofOf(side.l, holes, place || undefined);
    if (it.roof === 'tile') tiled(kit, side, a, b, floor + y, detail); else drawAwning(kit, side, floor, { from: a, to: b, y }, detail);
  }
  kit.material = keep;
}
