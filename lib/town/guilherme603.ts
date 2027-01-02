import * as THREE from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { poly, rails } from './bandeira540.ts';
import { door, fenced, leaves, long, made, pane, post, wall, type Run } from './melo616.ts';
import { bridge, coat, FRENCH, gateOn, rear, shut, tray, TWO, win } from './nicolau594.ts';
import { inset, plan } from './surveyKit.ts';
import { BLUE_YARD } from './gableYard.ts';

// Rua Guilherme Gomes Fernandes: 21 houses, 2026 (ticket 603). Pairs of houses behind garden walls on the west side, a block of flats with a yard for cars, villas under the street on the east side.
// Panoramas of June and September 2026, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-guilherme-gomes-fernandes/README.md
// Along a wall in metres from its first corner; heights are over the sea.

type Wall = ReturnType<typeof wallOf>;
const LEANTO = 1132989388, GABLE = 1846620053, GARAGE = 874048588, ROOM = 1440808244, OCHRE = 1181002045, YELLOW = 1002953191, PINK = 1705308416, LOGGIAS = 288571224, TERRACE = 1458483340, PERGOLA = 1526490401, SALMON = 1017349196,
  SLATE = 892802744, WHITE = 1103297924, APRICOT = 544803212, BLOCK = 1956566910, BLUE = 964289401, MANSARD = 169681618, MINT = 417455589, GATE = 204215747, TILED = 652479794, LOW = 1495957333;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [LEANTO]: [-337.7, -832.2, 8], [GABLE]: [-335.5, -821.6, 6], [GARAGE]: [-330.5, -808.8, 6], [ROOM]: [-340.1, -806.1, 4], [OCHRE]: [-326.6, -793.6, 4], [YELLOW]: [-322.3, -780.1, 4], [PINK]: [-318.2, -772.3, 4], [LOGGIAS]: [-310.4, -760, 4],
  [TERRACE]: [-297.2, -767.7, 10], [PERGOLA]: [-296.3, -742.2, 4], [SALMON]: [-291.7, -733.5, 4], [SLATE]: [-279.5, -722.8, 4], [WHITE]: [-277.1, -714.4, 6], [APRICOT]: [-271.2, -700.7, 4], [BLOCK]: [-264.8, -688.4, 10], [BLUE]: [-249.6, -694, 4],
  [MANSARD]: [-261.6, -669.7, 6], [MINT]: [-245.5, -678.5, 6], [GATE]: [-257.2, -668, 4], [TILED]: [-255, -642.9, 8], [LOW]: [-243.4, -655.1, 4],
};
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && starts(h.outline, ...p); };
export const guilherme603Seeds = Object.keys(PLOTS).map(Number);

/** The map follows the eaves: how far the walls stand behind each of its edges. Party walls stay where they are. */
const BEHIND: Record<number, readonly number[]> = {
  [LEANTO]: [1.3, .2, 0, 0, 0, 0, 0, 0], [GABLE]: [1.4, 0, 0, 0, .3, .3], [OCHRE]: [.55, .55, .55, .55], [YELLOW]: [.6, .55, .5, 0], [PINK]: [.6, 0, .5, .55], [LOGGIAS]: [.55, .55, .5, 0], [TERRACE]: [.6, 0, 0, 0, 0, 0, 0, 0, 0, .5],
  [PERGOLA]: [.6, .57, .5, 0], [SALMON]: [.55, 0, .5, .55], [SLATE]: [1.4, .54, .5, 0], [WHITE]: [.55, 0, 0, 0, 0, .55], [APRICOT]: [.55, .57, .4, 0], [BLUE]: [1, .6, 0, .4], [MANSARD]: [.4, 0, 0, 0, 0, .4], [MINT]: [.55, .5, .3, .3, .4, .5], [TILED]: [.6, .3, 0, 0, 0, 0, 0, 0],
};
/** Part of the front that stands back, in a house open at that end: from `u` to the end of the wall. */
const RECESS: Record<number, readonly [u: number, deep: number]> = { [SALMON]: [7.5, 4], [SLATE]: [5.8, .7], [BLUE]: [7.2, .9] };
const cm = (r: P[]) => r.map(([x, z]) => [Math.round(x * 100) / 100, Math.round(z * 100) / 100] as P);
/** The walls of the block: its front in one line, the shop before it left out, for it is a storey high. */
const SHOP_END = 5.3, SHOP_DEEP = 3;
/** North of `BLOCK_END` the house stands back, behind a tall frame of a beam and a post. */
const BLOCK_END = 14.05, BLOCK_BACK = 1.7;
const blockRing = (r: P[]): P[] => { const q = plan(r, 8); return [q.at(SHOP_END, -.8), q.at(BLOCK_END, -.8), q.at(BLOCK_END, BLOCK_BACK), q.at(17.3, BLOCK_BACK), ...r.slice(2, 8), q.at(0, SHOP_DEEP), q.at(SHOP_END, SHOP_DEEP)]; };
function ring(h: House): P[] {
  const o = h.outline!; if (h.seed === BLOCK) return cm(blockRing(o)); const by = BEHIND[h.seed]; if (!by) return o;
  const r = inset(o, by), q = plan(r), cut = RECESS[h.seed];
  if (cut) return cm([r[0], q.at(cut[0], 0), q.at(cut[0], cut[1]), q.at(q.l, cut[1]), ...r.slice(2)]);
  // The pink half of the pair: its share of the hollow between the two houses is at its left end.
  if (h.seed === PERGOLA) return cm([q.at(1, 0), r[1], r[2], r[3], q.at(0, 4), q.at(1, 4)]);
  return cm(r);
}
/** A plane so steep that it stands for a wall between two levels of roof. */
const STEEP = 40;
/** Floors of the ground storey. The map has some on the slope or in the cellar, and all of them move with the ground. */
const FLOORS: Record<number, number> = { [LEANTO]: 90.97, [GABLE]: 91.22, [ROOM]: 92.96, [OCHRE]: 90.83, [YELLOW]: 91.9, [PINK]: 91.23, [SLATE]: 87.82, [TILED]: 81.41, [GARAGE]: 90.95, [LOGGIAS]: 91.65, [TERRACE]: 83.7, [PERGOLA]: 91.2, [SALMON]: 91.2, [WHITE]: 87.9, [APRICOT]: 85.25, [BLOCK]: 83.7, [BLUE]: 80.2, [MANSARD]: 81.9, [MINT]: 80.6, [GATE]: 81.4, [LOW]: 81.1 };

export function guilherme603House(h: House): House {
  if (!known(h) || h.front) return h;
  const r = ring(h), from = (k: number) => plan(r, k), over = (e: number, y: number, by: number): RoofPlane => from(e).pitch(y, by, 0, r[0]), flat = (y: number): RoofPlane => [0, 0, y];
  /** Rises like a wall at a distance from an edge. */
  const at = (e: number, d: number, y: number) => over(e, y - STEEP * d, STEEP);
  const floor = FLOORS[h.seed] ?? h.floor, up = (v: number) => Math.round((v + h.floor - floor) * 100) / 100, land0 = h.land?.map(v => Array.isArray(v) ? v.map(up) : up(v)) as House['land'];
  const first = (v: unknown) => Array.isArray(v) ? v[0] : v, land = land0 && (RECESS[h.seed] || h.seed === BLOCK ? (d => [d, d, d, ...land0.slice(1)])(h.seed === BLUE ? Math.round((BLUE_YARD.floor - floor) * 100) / 100 : first(land0[0])) : h.seed === PERGOLA ? [...land0.slice(0, 4), first(land0[0]), first(land0[0])] : land0) as House['land'];
  const roof = (eaves: number, ridge: number, sets: RoofPlane[][], more: Partial<CompoundRoof> = {}): House['lidar'] => { let n = 0; return { eaves, ridge, compound: { slopes: sets.flat(), groups: sets.map(s => s.map(() => n++)), ...more } }; };
  const own = (floors: number, lidar: House['lidar']): House => ({ ...h, outline: r, floor, floors, ...(land && { land }), eaves: undefined, lidar });
  /** A chimney, or the head of the stairs, at metres along the front and behind it. */
  const stack = (u: number, d: number, top: number, a = .4, b = .4): NonNullable<CompoundRoof['caps']>[number] => ({ ring: from(0).box(u - a, u + a, d - b, d + b), plane: [0, 0, top], chimney: true });
  switch (h.seed) {
    case LEANTO: return own(1, roof(93.8, 94.1, [[over(0, 93.85, .02)]], { finish: 'white' }));
    // A gable to the street, and south of it a second slope that rises to the lane.
    case GABLE: { const q = from(0), ridge = (s: number, by: number): RoofPlane => q.pitch(97.3 - by * s, 0, by, r[0]); return own(2, roof(95.9, 97.3, [[ridge(6.3, .42), ridge(6.3, -.42), q.pitch(96.2 - 9 * 3.3, 0, 9, r[0])], [q.pitch(96.95, 0, -.23, r[0])]], { finish: 'tile' })); }
    case GARAGE: return own(1, roof(94, 94, [[flat(94.05)]], { finish: 'white' }));
    case ROOM: return own(1, roof(95.9, 96, [[flat(96)]], { finish: 'white' }));
    case OCHRE: return own(3, roof(100, 102.3, [[over(0, 100.1, .47), over(1, 100.1, .5), over(2, 100.1, .47), over(3, 100.1, .5)]], { finish: 'tile' }));
    // One hipped roof over both halves
    case PINK: return own(2, roof(98.5, 101.1, [[over(0, 98.6, .5), over(3, 98.6, .36), over(2, 98.5, .5)]], { finish: 'tile' }));
    case YELLOW: return own(2, roof(98.5, 101.2, [[over(0, 98.6, .5), over(1, 98.6, .5), over(2, 98.8, .55)]], { finish: 'tile' }));
    case LOGGIAS: return own(3, roof(100.9, 104.2, [[over(0, 100.9, .52), over(1, 100.9, .48), over(2, 100.9, .5)]], { finish: 'tile', caps: [stack(1, 9.3, 105.4)] }));
    case TERRACE: return own(4, roof(96.5, 99.2, [[over(0, 96.6, .27), over(4, 95.9, .27)]], { finish: 'tile', caps: [stack(3.5, 2.6, 98.1), stack(12.6, 3, 98.4)] }));
    // The first five metres are a terrace under a pergola.
    case PERGOLA: return own(2, roof(97.6, 100.4, [[flat(97.6)], [over(0, 97.05, .41), over(2, 98, .34), at(0, 4.6, 97.6)]], { finish: 'tile' }));
    case SALMON: return own(3, roof(99.8, 101.7, [[over(0, 99.8, .24), over(4, 99.7, .26)]], { finish: 'tile' }));
    case SLATE: return own(3, roof(97.9, 100.4, [[over(0, 97.95, .31), over(3, 97.95, .33), over(4, 98.7, .25)]], { finish: 'tile' }));
    case WHITE: return own(3, roof(98.1, 100.4, [[over(0, 98.1, .3), over(5, 98.3, .29), over(2, 97.8, .34)]], { finish: 'tile', caps: [stack(7.4, 13.7, 101.1)] }));
    case APRICOT: return own(3, roof(94.1, 97.2, [[over(0, 94.4, .4), over(1, 94.1, .42), over(2, 93.7, .4)]], { finish: 'tile', caps: [stack(1.7, 5.8, 99.8), stack(1.8, 12.6, 97, .45, .35)] }));
    // Two levels of flat roof behind a pale parapet
    case BLOCK: return own(4, roof(97.1, 98.3, [[flat(97.1)], [flat(98.25), at(9, 12.6, 97.1), at(0, 5.4, 97.1)]], { finish: 'tile' }));
    // Two slopes and behind them a terrace one storey lower
    case BLUE: return own(4, roof(92.9, 95.1, [[over(0, 93, .34), over(4, 92, .33), at(4, 3.3, 89.9)], [flat(89.9)], [flat(90.7), at(0, 14, 89.9)]], { finish: 'tile' }));
    case MANSARD: return own(3, roof(92.3, 93.9, [[over(0, 92.5, .36), over(4, 91.95, .33)]], { finish: 'tile' }));
    case MINT: return own(2, roof(87, 89.8, [[over(0, 87.05, .36), over(1, 87.05, .36), over(4, 87.05, .36), over(5, 87.05, .36)]], { finish: 'tile', caps: [stack(.4, 4.5, 89.3), stack(.4, 7.9, 89.4)] }));
    case GATE: return own(1, roof(84.8, 84.9, [[flat(84.9)]], { finish: 'gravel' }));
    case TILED: return own(4, roof(94.3, 97.9, [[over(0, 94.3, .5), over(0, 99.2, -.19)]], { finish: 'tile', caps: [stack(9, 7.8, 99.5, .7, .7)] }));
    case LOW: return own(1, roof(85.5, 85.6, [[flat(85.6)]], { finish: 'white' }));
  }
  return h;
}

// ---- what fronts are made of ----
const plot = (h: House) => { const r = h.outline!; return { r, L: long(r), c: [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length) as unknown as P }; };
/** An open balcony: a slab and an iron rail on three sides. */
const railed = (kit: MeshKit, f: Wall, a: number, b: number, y: number, deep: number, slab: string, detail: number, iron = 'iron', high = .95) => { kit.material = slab; f.slab(a, b, y - .2, y, 0, deep); kit.material = iron; rails(f, a + .03, b - .03, y, y + high, deep - .06, detail, .16); for (const u of [a, b - .04]) { f.slab(u, u + .04, y + high - .05, y + high, 0, deep); if (detail < 2) for (let d = .15; d < deep - .1; d += .16) f.slab(u + .01, u + .03, y, y + high, d, d + .02); } };
/** Steps from a height at some distance before the wall up to a landing nearer to it. */
const flight = (kit: MeshKit, f: Wall, a: number, b: number, d0: number, d1: number, y0: number, y1: number, colour: string, foot = y0 - .4) => { const n = Math.max(2, Math.round((y1 - y0) / .18)); kit.material = colour; for (let i = 0; i < n; i++) f.slab(a, b, foot, y0 + (y1 - y0) * (i + 1) / n, d0 + (d1 - d0) * (i + 1) / n, d0 + (d1 - d0) * i / n); };
/** The sloping cheek of such steps, or a rail over it. */
const cheekOf = (kit: MeshKit, f: Wall, u: number, d0: number, d1: number, y0: number, y1: number, high: number, colour: string, half = .07, foot = .3) => { const q = wallOf(kit, [f.point(u, d0), f.point(u, d1), f.point(u - 3, (d0 + d1) / 2)], 0), near = Math.hypot(q.point(0)[0] - f.point(u, d0)[0], q.point(0)[1] - f.point(u, d0)[1]) < .01, [s, e] = near ? [y0, y1] : [y1, y0]; kit.material = colour; poly(kit, q, [[0, s - foot], [q.l, e - foot], [q.l, e + high], [0, s + high]], -half, half); };
/** Tiles carried over a part of the front that stands back, white boards under them. */
const brow = (kit: MeshKit, f: Wall, a: number, b: number, y: number, slope: number, deep: number, out: number, under = 'white') => { kit.material = under; f.slab(a, b, y - .22, y - .12, 0, deep + out); kit.material = 'tile'; const n = 4, by = (deep + out) / n; for (let i = 0; i < n; i++) f.slab(a, b, y - .12, y + .04 + slope * (deep - by * (i + 1)), by * i, by * (i + 1)); };
/** Boards of the eaves along a wall. */
const boards = (kit: MeshKit, f: Wall, y: number, out: number, colour: string, a = -.4, b = f.l + .4) => { kit.material = colour; f.slab(a, b, y - .16, y, -.05, out); };
const loggia = (a: number, b: number, y0: number, y1: number, colour: string): Hole => ({ u: (a + b) / 2, half: (b - a) / 2, y0, y1, pane: 'loggia', own: true, colour });
/** An opening with nothing in it: its front draws the room behind. */
const open = (a: number, b: number, y0: number, y1: number, colour: string): Hole => ({ ...loggia(a, b, y0, y1, colour), through: true });
/** The wall at the back of a loggia, with glass doors or without. */
const inner = (kit: MeshKit, f: Wall, a: number, b: number, y0: number, y1: number, colour: string, panes: readonly (readonly [number, number, number, number])[] = [], blind = 0) => { kit.material = colour; f.slab(a + .02, b - .02, y0, y1, -1.12, -1.02); for (const [p, q, u0, u1] of panes) { kit.material = 'white'; f.block(p - .07, q + .07, u0, u1 + .07, -1.02, -.99); kit.material = 'limeCream'; const y = u1 - (u1 - u0) * blind; if (blind) f.block(p, q, y, u1, -.99, -.97); kit.material = 'glass'; if (blind < 1) { const m = (p + q) / 2; f.block(p, m - .03, u0 + .05, y, -.99, -.97); f.block(m + .03, q, u0 + .05, y, -.99, -.97); } } };
/** A shop window whose foot is of the colour of its wall. */
const lights = (u: number, hw: number, y0: number, y1: number, colour: string): Hole => ({ ...pane(u, hw, y0, y1), colour });
const none = (n: number) => Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, [] as Hole[]]));
/** Walls that no street shows: plain windows where there is room before them, nothing on party walls. */
const backs = (r: P[], edges: readonly number[], sills: readonly number[], step = 3.4) => ({ ...none(r.length), ...Object.fromEntries(edges.map(e => [e, rear(long(r, e), sills, step)])) });
/** Bushes along a line: each a rough round of its own height. */
const hedge = (kit: MeshKit, a: P, b: P, back: P, y0: number, y1: number, detail: number, d0 = -1.1, d1 = -.25) => {
  const q = wallOf(kit, [a, b, back], 0), n = Math.max(1, Math.round(q.l / (detail > 1 ? 1.6 : .85))), w = q.l / n, m = (d0 + d1) / 2, deep = (d1 - d0) / 2; kit.material = 'hedge';
  for (let i = 0; i < n; i++) {
    const wild = (k: number) => Math.abs(Math.sin(i * 7.3 + k * 3.1 + q.l)), high = (y1 - y0) * (.62 + .38 * wild(1)), u = w * (i + .5), d = m + deep * .2 * (wild(2) - .5), sides = detail > 1 ? 4 : 7;
    const ring = (k: number, by: number, y: number) => Array.from({ length: sides }, (_, e) => { const t = 2 * Math.PI * (e + .3 * i) / sides, r = by * (.86 + .22 * wild(e + k)), [x, z] = q.point(Math.min(q.l, Math.max(0, u + w * .72 * r * Math.cos(t))), d + deep * r * Math.sin(t)); return new THREE.Vector3(x, y, z); });
    const low = ring(3, .8, y0), mid = ring(5, 1.08, y0 + high * .5), top = ring(9, .66, y0 + high); kit.loft(low, mid); kit.loft(mid, top, [false, true]);
  }
};
/** A garden wall with a row of openings between square posts under its coping. */
const pierced = (run: Run, a: P, b: P, foot: readonly [number, number], top: readonly [number, number], colour: string, cope = 'limeSmoke') => { const low = [top[0] - .62, top[1] - .62] as const, { q, at } = wall(run, a, b, foot, low, colour, cope), n = Math.max(1, Math.round(q.l / 1.25)); for (let i = 0; i <= n; i++) { const u = Math.min(q.l - .14, Math.max(.14, q.l * i / n)); run.kit.material = colour; q.slab(u - .14, u + .14, at(u) + .05, at(u) + .48, -.12, .12); } run.kit.material = cope; poly(run.kit, q, [[0, at(0) + .46], [q.l, at(q.l) + .46], [q.l, at(q.l) + .62], [0, at(0) + .62]], -.15, .15); };
/** A wall of this street with a low iron rail of loops or spikes on it. */
const looped = (run: Run, a: P, b: P, foot: readonly [number, number], top: readonly [number, number], colour: string, high = .4, iron = 'iron', cope = 'limeSmoke') => { const { q, at } = wall(run, a, b, foot, top, colour, cope), n = Math.max(1, Math.round(q.l / 2)); run.kit.material = iron; for (let i = 0; i < n; i++) { const u = q.l * i / n, v = q.l * (i + 1) / n, y = Math.max(at(u), at(v)) + .07; rails(q, u, v, y, y + high, 0, run.detail, .3); } };

// ---- the west side, from the north ----
/** Open porch of the white house with the gable: a shuttered door in the notch, a white awning on posts before it. */
function leanto(h: House): Front {
  const { L } = plot(h);
  return made({ length: L, floor: h.floor, tops: [93.8], holes: [win(.45, Math.min(2.3, L - .4), 92, 93.2)], more: { ...none(8), 6: [] }, look: { wall: 'limeFaint', band: 'white', wide: .05, frame: 'white' },
    draw: ({ kit, f }) => { kit.material = 'white'; f.slab(-.3, L + .1, 93.75, 93.9, 0, 1.3); for (const u of [-.2, L - .05]) f.slab(u, u + .1, 90.6, 93.75, 1.15, 1.25); } });
}
/** White house with its gable to the street; a fringe of tiles runs over the shuttered window and the white door, stairs climb along its southern side. */
function gable(h: House): Front {
  const { r, L, c } = plot(h), holes = [shut(4.3, 5.15, 94.9, 95.7, .7), shut(7.3, 8.15, 94.9, 95.65, .7)];
  return made({ length: L, floor: h.floor, tops: [93.95, 96.1], holes, more: { ...none(6), 4: rear(long(r, 4), [92.4, 94.7]), 5: [win(1.2, 2.2, 94.7, 95.6)] }, look: { wall: 'limeFaint', band: 'white', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      // The ground storey stands a metre forward.
      kit.material = 'limeFaint'; f.slab(.1, L, 90.5, 93.55, 0, .95); for (let i = 0; i < 3; i++) { kit.material = 'tile'; f.slab(3.4, L + .15, 93.55, 94.1 - .16 * i, .35 * i, .35 * (i + 1)); } kit.material = 'limeAsh'; f.slab(.1, 3.4, 93.55, 93.7, 0, 1.05);
      const face = (a: number, b: number, y0: number, y1: number, fill: string) => { kit.material = 'white'; f.block(a - .07, b + .07, y0 - .07, y1 + .07, .95, .98); kit.material = fill; f.block(a, b, y0, y1, .98, 1); };
      face(4.5, 5.65, 92.15, 93.15, 'limeCream'); face(7.55, 8.4, 91.3, 93.3, 'white'); kit.material = 'glass'; f.block(7.65, 7.95, 91.9, 93.15, 1, 1.02); f.block(8, 8.3, 91.9, 93.15, 1, 1.02); face(1.6, 2.5, 92, 93, 'glass');
      // The passage south of the house: a level yard behind the gate, a free flight of eleven steps and a terrace two metres over the yard. The drawn hillside is left out here (gableYard.ts).
      const s = side(5), n = 11, from = 5.15, to = 2.25, top = 93.65; kit.material = 'limeCream'; s.slab(to, 9.9, 90.6, 91.2, .02, 3.7);
      for (let i = 0; i < n; i++) { const u = from - (from - to) * i / n, v = from - (from - to) * (i + 1) / n, y = 91.2 + (top - 91.2) * (i + 1) / n; kit.material = 'limeTan'; s.slab(v, u, 91, y - .05, 1.55, 2.7); kit.material = 'limeFaint'; s.slab(v, u + .03, y - .05, y, 1.52, 2.73); }
      kit.material = 'limeSmoke'; s.slab(-.3, to, 90.6, top - .12, .02, 3.12); kit.material = 'limeFaint'; s.slab(-.3, to, top - .12, top, 0, 3.12); s.slab(to, 3.5, top - .14, top, 0, 1.5); // (the landing goes on over the nook beside the flight)
      kit.material = 'iron'; rails(s, to, 3.5, top, top + .95, 1.45, detail, .16); for (const [a, b, u] of [[.05, 1.45, 3.46], [2.76, 3.08, to - .04]]) { for (let w = a; w <= b + .01; w += .17) s.slab(u, u + .03, top, top + .95, w, w + .025); s.slab(u, u + .03, top + .92, top + .97, a, b + .03); }
      kit.material = 'limeDark'; s.slab(8.35, 9.9, 90.6, 91.55, -.12, .04);
      const run: Run = { kit, detail, back: c }, a: P = [-332.9, -818.9], b: P = [-333.3, -820.6], d: P = [-333.6, -822.1], e: P = [-335.15, -829.7], g: P = [-335.45, -830.8], z: P = [-336.7, -834.9];
      wall(run, a, b, [90.5, 90.5], [92.05, 92.05], 'limeDark'); leaves(run, b, d, 90.75, 92, 90.95, 'iron'); wall(run, d, e, [90.4, 90.3], [92, 92.1], 'limeDark'); hedge(kit, d, e, c, 91.2, 92.5, detail, -.8, -.2); post(run, e, 90.3, 92.45, 'limeDark'); leaves(run, e, g, 90.55, 92.1, 91.2, 'iron'); post(run, g, 90.3, 92.45, 'limeDark'); wall(run, g, z, [90.2, 90.2], [92.1, 92.25], 'limeDark');
      bridge(run, e.map((v, i) => (v + g[i]) / 2) as unknown as P, [-337.9, -829.3], .55, 90.5, 91.25, 'limeAsh');
    } });
}
/** White garage at the edge of the pavement: four tall leaves with ribbed glass, high windows, a deep parapet. */
function garage(h: House): Front {
  const { r, L } = plot(h), holes = [win(1, 2.8, 92.9, 93.45, { frame: 'limeAsh', grid: [3, 1] }), win(3.3, 5, 92.9, 93.45, { frame: 'limeAsh', grid: [3, 1] })];
  return made({ length: L, floor: h.floor, tops: [94.05], holes, more: none(r.length), look: { wall: 'limeAsh', band: 'limeGrey', wide: .05, frame: 'limeAsh' },
    draw: ({ kit, f, side, detail }) => {
      for (const q of [f, side(1), side(5)]) { kit.material = 'limeAsh'; q.slab(0, q.l, 93.85, 94.45, -.18, .06); kit.material = 'limeDark'; q.slab(-.05, q.l + .05, 94.45, 94.58, -.24, .14); }
      const a = 5.65, w = 1.06; kit.material = 'limeSmoke'; f.block(a - .08, a + 4 * w + .08, 90.5, 93.55, .01, .03);
      for (let i = 0; i < 4; i++) { const u = a + w * i; kit.material = 'white'; f.block(u + .02, u + w - .02, 90.6, 93.45, .03, .06); kit.material = 'glass'; f.block(u + .1, u + w - .1, 91.85, 92.95, .06, .07); f.block(u + .1, u + w - .1, 93.1, 93.38, .06, .07); kit.material = 'white'; if (detail < 2) for (let k = 1; k < 4; k++) f.slab(u + .1 + (w - .2) * k / 4 - .025, u + .1 + (w - .2) * k / 4 + .025, 91.85, 92.95, .06, .085); }
    } });
}
const room = (h: House): Front => made({ length: long(h.outline!), floor: h.floor, tops: [95.95], holes: [], more: none(4), look: { wall: 'limeFaint', band: 'white', wide: .05, frame: 'white' } });

/** Ochre house of three floors: two loggias one over the other at its left, one shuttered window on a floor at its right, a white slab for eaves. */
function ochre(h: House): Front {
  // No window of the side wall opens into the loggias at its end.
  const { r, L, c } = plot(h), flank = rear(long(r, 3), [92.3, 95, 97.9], 3.4).filter(o => o.u < long(r, 3) - 2.6), holes = [loggia(.15, 3.6, 97.25, 99.75, 'ochre'), loggia(.15, 3.6, 94.35, 96.85, 'ochre'), shut(5.28, 6.9, 97.85, 99.2, .8), shut(5.28, 6.9, 95, 96.4, .55), shut(1.1, 2.85, 92.3, 93.65, .9), shut(5.25, 6.9, 92.3, 93.65, .6)];
  return made({ length: L, floor: h.floor, tops: [94, 96.95, 100.1], holes, more: { ...backs(r, [2], [92.3, 95, 97.9]), 3: flank }, look: { wall: 'ochre', band: 'white', wide: .09, frame: 'white', loggiaOpen: true },
    draw: ({ kit, f, side, detail }) => {
      coat(kit, f, 'limeApricotDeep', 0, L, 90, 93.95, holes); for (const e of [1, 3]) coat(kit, side(e), 'limeApricotDeep', 0, side(e).l, 90.2, 93.95, e === 3 ? flank : []);
      for (const y of [94.3, 97.2]) { inner(kit, f, .15, 3.6, y, y + 2.55, 'ochre', [[1.75, 3.2, y + .05, y + 2]], .2); railed(kit, f, -.05, 3.7, y, .35, 'white', detail); }
      kit.material = 'white'; f.slab(3.6, 3.75, 94.1, 99.9, 0, .04); for (let e = 0; e < 4; e++) boards(kit, e ? side(e) : f, 100.25, .75, 'white', -.75, (e ? side(e).l : L) + .75);
      const run: Run = { kit, detail, back: c }, W = 'limeAsh', g: P = [-323.35, -790.7], a: P = [-324.4, -792.9], b: P = [-329.2, -803.1], d: P = [-330.35, -805.5];
      post(run, g, 90.2, 92.5, W); leaves(run, g, a, 90.5, 92.75, 91, 'gateGreen'); const { q, at } = wall(run, a, b, [90.2, 90.4], [92.2, 92.25], W); kit.material = 'gateGreen'; rails(q, .1, q.l - .1, at(0) + .15, at(0) + .85, 0, detail, .3);
      post(run, b, 90.3, 92.5, W, .25); leaves(run, b, d, 90.6, 92.75, 91.05, 'gateGreen'); post(run, d, 90.3, 92.6, W, .25); wall(run, d, [-330.8, -808.2], [90.3, 90.4], [92.3, 92.3], W);
    } });
}

/** One half of the pair: three windows over two and the door, a balcony on brackets over it, boxes for flowers under the windows. */
const half = (pink: boolean) => (h: House): Front => {
  const { r, L, c } = plot(h), colour = pink ? 'limeRosa' : 'limePrimrose', [a, m, b] = pink ? [[1.05, 2.15], [3.6, 4.6], [6.05, 7.05]] : [[.95, 2.25], [3.5, 4.5], [5.9, 7.15]], up = 95.15;
  const holes = [shut(a[0], a[1], 95.75, 97.05, pink ? .9 : .65), { ...shut(m[0], m[1], up + .04, 97.1, pink ? .85 : .55) }, shut(b[0], b[1], 95.75, 97.05, pink ? .95 : .65), win(a[0], a[1], 92.9, 94.2, FRENCH), door((m[0] + m[1]) / 2, .46, h.floor + .05, 94.15, 'doorGreen'), pink ? win(b[0], b[1], 92.9, 94.15, FRENCH) : shut(b[0], b[1] + .1, 92.95, 94.2, 1)];
  return made({ length: L, floor: h.floor, tops: [95, 98.55], holes, more: backs(r, [2, pink ? 3 : 1], [93, 95.9]), look: { wall: colour, band: pink ? 'limeButter' : colour, wide: pink ? .05 : .03, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const box = pink ? 'limeButter' : 'limePrimrose', shelf = (p: number, q: number, y: number) => { kit.material = box; f.slab(p - .3, q + .3, y - .12, y, 0, .4); for (const u of [p - .1, q - .05]) f.slab(u, u + .16, y - .34, y - .12, 0, .28); kit.material = pink ? 'gateGreen' : 'white'; if (detail < 2) { f.slab(p - .3, q + .3, y + .16, y + .2, .35, .39); for (let u = p - .28; u < q + .3; u += .3) f.slab(u, u + .03, y, y + .16, .35, .38); } else f.slab(p - .3, q + .3, y, y + .2, .36, .38); };
      shelf(a[0], a[1], 95.6); shelf(b[0], b[1], 95.6); if (pink) shelf(a[0], a[1], 92.75);
      railed(kit, f, m[0] - 1.1, m[1] + .7, up, .75, box, detail, pink ? 'iron' : 'ironWhite'); kit.material = box; for (const u of [m[0] - .75, m[1] + .3]) { f.slab(u, u + .2, up - .45, up - .2, 0, .5); f.slab(u, u + .2, up - .65, up - .45, 0, .25); }
      if (pink) { kit.material = 'limeButter'; f.slab(m[0] - .25, m[0] - .03, h.floor, 94.3, 0, .1); f.slab(m[1] + .03, m[1] + .25, h.floor, 94.3, 0, .1); f.slab(m[0] - .25, m[1] + .25, 94.3, 94.55, 0, .12); }
      kit.material = 'limeAsh'; flight(kit, f, m[0] - .2, m[1] + .2, 1.5, .5, 90.6, h.floor, 'limeAsh'); f.slab(m[0] - .2, m[1] + .2, 90.3, h.floor, 0, .5);
      for (const e of pink ? [0, 2, 3] : [0, 1, 2]) boards(kit, e ? side(e) : f, 98.55, .62, pink ? 'limeFaint' : 'limeButter', pink || e !== 0 ? -.55 : 0, (e ? side(e).l : L) + (pink && !e ? 0 : .55));
      kit.material = 'limeAsh'; if (pink) f.slab(L - .06, L + .06, 90.5, 98.6, 0, .07);
      // The garden wall: rose before this half, grey before the other, pierced under its coping.
      const run: Run = { kit, detail, back: c }, at = (u: number): P => [-315.1 - .465 * u, -773.9 - .885 * u];
      if (pink) { pierced(run, at(-1), at(2.3), [89.8, 89.9], [92.15, 92.15], 'limeRosa'); post(run, at(2.35), 89.8, 92.3, 'limeSmoke', .15); leaves(run, at(2.5), at(3.9), 90, 91.95, 91, 'gateGreen'); post(run, at(4.05), 89.8, 92.3, 'limeSmoke', .15); pierced(run, at(4.2), at(9.35), [89.9, 90], [92.2, 92.2], 'limeRosa'); bridge(run, at(3.2), f.point((m[0] + m[1]) / 2, 1.5), .6, 90, 90.6, 'limeAsh'); hedge(kit, at(5), at(9), c, 90.5, 92.4, detail, -2, -1); }
      else { pierced(run, at(9.45), at(14.4), [90, 90.1], [92.2, 92.2], 'limeAsh'); post(run, at(14.5), 90, 92.3, 'limeSmoke', .15); leaves(run, at(14.65), at(15.9), 90.1, 92.1, 90.2, 'limeAsh'); post(run, at(16.05), 90, 92.3, 'limeSmoke', .15); wall(run, at(16.2), [-323.2, -790.4], [90, 90.2], [92.1, 92.2], 'limeAsh', 'limeSmoke'); bridge(run, at(15.3), f.point((m[0] + m[1]) / 2, 1.5), .6, 90.1, 90.6, 'limeAsh'); hedge(kit, at(10.4), at(13.2), c, 90.5, 93.2, detail, -2.2, -.9); }
    } });
};

/** Cream half of a tall pair: loggias at the corner on all three floors, two windows on a floor, a tall lattice and two rosettes on its side. */
function loggias(h: House): Front {
  const { r, L, c } = plot(h), y = [91.65, 95.1, 97.95] as const, tops = [94.45, 97.45, 100.95], rows = [[92.55, 93.85], [95.65, 96.9], [98.6, 99.85]] as const;
  const holes = [...rows.flatMap(([a, b], i) => [shut(1, 2.25, a, b, i ? .8 : .95), shut(3.55, 4.7, a, b, i === 1 ? .9 : .7)]), ...y.map(v => open(5.7, L - .4, v, v + 2.3, 'limeCream'))], flank = [shut(7.9, 9, 98.3, 99.4, .6), shut(7.9, 9, 95.5, 96.6, 1)];
  return made({ length: L, floor: h.floor, tops, holes, more: { ...backs(r, [2], [92.6, 95.6, 98.5]), 1: [...flank, ...y.map(v => open(.4, 1.75, v, v + 2.3, 'limeCream'))] }, look: { wall: 'limeCream', band: 'limeButter', wide: .07, frame: 'white', loggiaOpen: true },
    draw: ({ kit, f, side, detail }) => {
      // Each loggia is open to the street and to the side, a square post stands at the corner.
      const s = side(1); for (const [i, v] of y.entries()) {
        kit.material = 'limeCream'; f.slab(5.55, L - .02, v, v + 2.4, -1.85, -1.75); f.slab(5.55, 5.7, v, v + 2.4, -1.75, -.02); f.slab(5.55, L - .02, v - .05, v + .02, -1.75, -.02); f.slab(5.55, L - .02, v + 2.3, i ? v + 2.4 : 94.7, -1.75, -.02);
        if (i) { kit.material = 'white'; f.block(6.63, 7.57, v + .02, v + 2.1, -1.75, -1.72); kit.material = 'glass'; for (const u of [6.7, 7.13]) f.block(u, u + .37, v + .3, v + 2.03, -1.72, -1.71); } else { kit.material = 'timberDark'; f.block(6.1, 6.95, v + .02, v + 2.1, -1.75, -1.7); }
        if (i) { kit.material = 'limeCream'; f.slab(5.45, L + .1, v - .45, v, 0, .12); s.slab(-.1, 1.95, v - .45, v, 0, .12); f.slab(5.7, L - .4, v, v + .35, -.14, .04); s.slab(.4, 1.75, v, v + .35, -.14, .04); kit.material = 'iron'; rails(f, 5.7, L - .4, v + .35, v + .9, -.04, detail, .2); rails(s, .4, 1.75, v + .35, v + .9, -.04, detail, .2); }
      }
      kit.material = 'limeCream'; for (const u of [5.45, L - .4]) f.slab(u, u + .25, 91.4, 97.5, 0, .1);
      // The stairs are lit through a tall lattice of bars. Two rosettes: a ring with petals of bars, under the ceilings of the second and the third floor.
      const tall = [5.1, 6.05, 93.4, 99.6] as const, sun = [[3.5, 99.95], [3.5, 96.9]] as const; kit.material = 'glass'; s.block(tall[0], tall[1], tall[2], tall[3], 0, .01); kit.material = 'limeCream'; for (const u of [tall[0] - .08, tall[1]]) s.slab(u, u + .08, tall[2], tall[3], 0, .06); s.slab(tall[0], tall[1], tall[3], tall[3] + .08, 0, .06); s.slab(tall[0], tall[1], tall[2] - .08, tall[2], 0, .06);
      kit.material = 'limeDark'; const cross = detail > 1 ? 1.2 : .3; for (let v = tall[2] + cross; v < tall[3] - .05; v += cross) s.slab(tall[0], tall[1], v - .02, v + .02, .02, .05); for (let k = 1; k < 4; k++) { const u = tall[0] + .95 * k / 4; s.slab(u - .02, u + .02, tall[2], tall[3], .02, .05); }
      for (const [u, v] of sun) { const at = (t: number, by: number) => [u + by * Math.cos(t), v + by * Math.sin(t)] as const, N = detail > 1 ? 6 : 12; kit.material = 'limeSmoke'; poly(kit, s, Array.from({ length: N }, (_, i) => at(2 * Math.PI * i / N, .4)), 0, .01); kit.material = 'timberDark';
        for (let i = 0; i < N; i++) { const a = 2 * Math.PI * i / N, b = 2 * Math.PI * (i + 1) / N; poly(kit, s, [at(a, .44), at(b, .44), at(b, .37), at(a, .37)], .01, .06); poly(kit, s, [at(a, .14), at(b, .14), at(b, .1), at(a, .1)], .01, .05); }
        for (let i = 0; i < 6 && detail < 2; i++) { const t = Math.PI * i / 3, w = .3; for (const k of [-1, 1]) poly(kit, s, [at(t - .1 * k, .13), at(t + w * k, .27), at(t + w * k, .31), at(t, .13)], .01, .05); for (const k of [-1, 1]) poly(kit, s, [at(t + w * k, .27), at(t, .38), at(t + .08 * k, .38), at(t + w * k, .31)], .01, .05); } }
      for (const e of [0, 1, 2]) boards(kit, e ? side(e) : f, 101, .6, 'limeCream', e ? -.55 : 0, (e ? side(e).l : L) + .55);
      const run: Run = { kit, detail, back: c }, a: P = [-313.5, -771.8], b: P = [-311.6, -769.4], d: P = [-304.2, -760.1], W = 'limeCream';
      post(run, a, 89.5, 91.5, W); leaves(run, a, b, 89.8, 91.35, 89.95, 'iron'); post(run, b, 89.5, 91.4, W); wall(run, b, d, [89.4, 88.8], [91.15, 91.05], W, 'limeSmoke'); hedge(kit, b, d, c, 90.3, 91.8, detail, -1, -.2); bridge(run, [-312.5, -770.6], f.point(6.4, .3), .6, 89.8, 91.6, 'limeAsh');
    } });
}

/** End of a row of white houses with rosy brown frames: two bands of wide dark windows, a porch up its steps, a bay that stands back; three balconies one over another on its northern gable. */
function terrace(h: House): Front {
  const { r, L, c } = plot(h), FR = 'graniteRose', dark = { frame: 'timberDark', grid: [3, 2] as const }, E = long(r, 9), z = (a: number, b: number) => [E - b, E - a] as const;
  const holes = [win(4.6, 6, 93.75, 95.5, { frame: 'timberDark', grid: [2, 1] }), shut(4.65, 6, 90.75, 92.1, .9), ...([[90.9, 92.3], [94, 95.4]] as const).map(([a, b]) => win(10.35, L - .35, a, b, { frame: 'timberDark', grid: [5, 2] })), loggia(7.75, 10, 89.65, 92.45, 'limeFaint')];
  const flank = [...[93.1, 90.1].map(y => { const [a, b] = z(2.1, 3.5); return shut(a, b, y, y + 2, .6); }), ...[91, 94].flatMap(y => [z(5.3, 6), z(6.9, 7.6)].map(([a, b]) => win(a, b, y, y + 1.2, { frame: 'timberDark', grid: [1, 1] })))];
  return made({ length: L, floor: h.floor, tops: [86.6, 89.55, 92.75, 96.55], holes, more: { ...backs(r, [2, 4, 5, 7], [84.5, 87.4, 90.5, 93.7]), 9: flank }, look: { wall: 'limeFaint', band: FR, wide: .14, frame: 'timberDark', loggiaOpen: true },
    draw: ({ kit, f, side, detail }) => {
      for (const [a, b] of [[90.9, 92.3], [94, 95.4]]) { kit.material = FR; f.block(12.5, 12.75, a - .05, b + .05, -.15, .05); }
      // The porch: a door at its back, four steps, and the plinth along the wall
      inner(kit, f, 7.75, 10, 89.65, 92.45, 'limeFaint'); kit.material = 'timberDark'; f.block(9.1, 9.9, 89.7, 91.75, -1.02, -.98); kit.material = FR; f.slab(7.6, 7.78, 88, 92.6, 0, .06); f.slab(9.98, 10.2, 88, 92.6, 0, .06); f.slab(7.6, 10.2, 92.45, 92.65, 0, .06); f.block(0, 7.6, 88, 89.15, 0, .05); f.block(10.2, L, 88, 89.45, 0, .05); flight(kit, f, 7.75, 10, 1.3, 0, 88.75, 89.65, 'limeSand', 88);
      kit.material = 'sheetTar'; f.slab(-.5, L, 96.35, 96.6, -.05, .65); f.slab(-.5, L, 96.6, 96.7, .5, .66);
      // The gable: trays that lean out of the wall, a last one under the roof
      const s = side(9), [a, b] = z(1.3, 4.6), [p, q] = z(2.3, 4);
      // The gable: a white box with a rail of glass, a tray with a high edge over it, the last one under the dark opening of the attic
      kit.material = 'limeFaint'; s.slab(a, b, 88.85, 90.1, 0, 1); kit.material = 'limeSteel'; s.slab(a + .03, b - .03, 90.15, 90.8, .93, .95); for (const u of [a + .03, b - .05]) s.slab(u, u + .02, 90.15, 90.8, 0, .93); kit.material = 'iron'; s.slab(a, b, 90.8, 90.85, .91, .97); for (const u of [a, (a + b) / 2, b - .04]) s.slab(u, u + .04, 90.1, 90.8, .91, .97);
      tray(kit, s, a, b, 93.05, 93.95, 1, 'limeFaint', detail); tray(kit, s, a + .7, b, 94.75, 95.6, 1, 'limeFaint', detail); kit.material = 'timberDark'; s.block(p - .1, q + .1, 95.5, 97.2, .01, .04); kit.material = 'glass'; s.block(p, q, 95.6, 97.05, .04, .05);
      kit.material = 'sheetTar'; poly(kit, s, [[E + .5, 96.35], [E + .5, 96.65], [E - 10.9, 99.5], [E - 10.9, 99.2]], -.05, .5); kit.material = 'limeAsh'; s.slab(E - .3, E - .2, 88.5, 96.5, 0, .1);
      const run: Run = { kit, detail, back: c }, at = (u: number): P => [-298.96 + .623 * u, -766.3 + .783 * u], W = 'limeSand', A = 'limeSmoke';
      wall(run, at(-1.5), at(6), [88.7, 88.2], [89.95, 89.45], W, A); post(run, at(6.15), 88, 89.75, FR, .15); leaves(run, at(6.3), at(7.9), 88.2, 89.4, 88.3, 'gateGreen'); post(run, at(8.05), 88, 89.75, FR, .15); wall(run, at(8.2), at(L), [88, 87.7], [89.35, 89.2], W, A); bridge(run, at(7.1), f.point(8.6, 1.3), .8, 88.2, 88.75, 'limeSand');
    } });
}

/** Rose half with a terrace on its roof: a white frame of beams over it, a balcony at the corner, a white screen of concrete under it. */
function pergola(h: House): Front {
  const { r, L, c } = plot(h), W = 'limeBlush', holes = [shut(.6, 1.9, 95, 96.35, .9), win(3.8, 4.85, 94.6, 96.6, FRENCH), shut(.7, 1.95, 91.7, 93.1, .6), win(4, 5.4, 91.5, 93.2, FRENCH)];
  return made({ length: L, floor: h.floor, tops: [94.35, 97.6], holes, more: { ...backs(r, [2], [92.3, 95.2]), 1: [win(5.5, 6.6, 95, 96.2), win(9, 10.1, 95, 96.2), win(5.5, 6.6, 92, 93.2)], 4: [win(.15, .85, 94.5, 95.5), win(.15, .85, 97, 97.9)], 5: [] }, look: { wall: 'rose', band: 'limeButter', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const s = side(1); kit.material = W; f.slab(2.95, L + .9, 94.1, 94.5, 0, 1.2); s.slab(-1.2, 4, 94.1, 94.5, 0, .9); kit.material = 'limeSmoke'; rails(f, 3, L + .85, 94.5, 95.35, 1.12, detail, .25); rails(s, -1.1, 3.95, 94.5, 95.35, .84, detail, .25);
      kit.material = 'limeFaint'; for (let i = 0; i <= 4; i++) { const u = L - 1.1 + .48 * i; f.slab(u, u + .1, 91, 94.1, .95, 1.1); } for (let v = 91.3; v < 94.1; v += .46) f.slab(L - 1.1, L + .9, v, v + .1, .95, 1.1);
      // The parapet, its rail and the beams of the pergola
      kit.material = W; for (const q of [f, s]) q.slab(-.1, q === f ? L + .1 : 4.6, 97.45, 97.8, -.12, .14); kit.material = 'iron'; rails(f, .1, L - .1, 97.8, 98.35, .02, detail, .3); rails(s, .1, 4.5, 97.8, 98.35, .02, detail, .3);
      kit.material = 'white'; for (const d of [-.6, -3.9]) { f.slab(.1, L - .1, 98.95, 99.15, d - .1, d + .1); for (const u of [.2, L / 2, L - .3]) f.slab(u, u + .14, 97.6, 98.95, d - .07, d + .07); } const n = detail > 1 ? 6 : 20, w = (L - .45) / n; for (let i = 0; i <= n; i++) { const u = .15 + w * i; f.slab(u, u + w * .6, 99.05, 99.25, -4.3, -.3); } f.slab(0, L, 98.95, 99.3, -4.35, -4.2); f.slab(0, L, 98.95, 99.3, -.35, -.2);
      const run: Run = { kit, detail, back: c }; yardWall(run, [-292.45, -745.35], [-297.5, -752], [88, 88.4], [89.75, 90.2]);
    } });
}
/** The wall of the pair: worn white over a stone foot, a low rail of bent iron on it. */
const yardWall = (run: Run, a: P, b: P, foot: readonly [number, number], top: readonly [number, number]) => { looped(run, a, b, foot, top, 'limeAsh', .35, 'limeSmoke'); const q = wallOf(run.kit, [a, b, run.back], 0); run.kit.material = 'stoneSe'; q.slab(0, q.l, Math.min(...foot), Math.min(...foot) + .65, .1, .15); };

/** Salmon half: broad balconies at its southern corner, a deep hollow beside the other half with the stairs of both. */
function salmon(h: House): Front {
  const { r, L, c } = plot(h), y = [94.55, 97.6] as const, holes = [shut(4.05, 5.45, 98.05, 99.25, .8), shut(4.05, 5.45, 94.9, 96.3, .5), ...y.flatMap(v => [win(.7, 1.9, v + .06, v + 2, FRENCH), win(2.2, 3.4, v + .06, v + 2, FRENCH)]), shut(4.1, 5.4, 91.9, 93.1, .8), win(.9, 3, 91.4, 93.4, FRENCH)];
  return made({ length: L, floor: h.floor, tops: [94.4, 97.5, 99.9], holes, more: { ...none(r.length), 1: [], 2: [win(.3, 1.3, 94.6, 95.6), win(.3, 1.3, 97.5, 98.5), door(.9, .5, 91.25, 93.3, 'timberDark')], 4: rear(long(r, 4), [92.3, 95.2, 98]), 5: rear(long(r, 5), [92.2, 95.2, 98.1], 4) }, look: { wall: 'limeSalmon', band: 'limeButter', wide: .07, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const s = side(5), E = s.l; for (const v of y) { kit.material = 'limeBlush'; f.slab(-.9, 3.95, v - .45, v - .02, 0, 1.15); s.slab(E - 4, E + 1.15, v - .45, v - .02, 0, .9); kit.material = 'limeSmoke'; rails(f, -.85, 3.9, v, v + .85, 1.08, detail, .22); rails(s, E - 3.95, E + 1.1, v, v + .85, .84, detail, .22); kit.material = 'limeSalmon'; f.slab(3.85, 4, v - .45, v + .1, 0, 1.15); }
      for (const q of [f, s]) boards(kit, q, 99.95, .65, 'timberDark', q === f ? -.6 : 0, q.l + (q === f ? .1 : .6));
      // Two flights behind two gates, a low wall between them
      const back = side(2); flight(kit, back, 0, 2.9, 7.2, 5.3, 88.9, 90.1, 'limeAsh', 88); kit.material = 'limeAsh'; back.slab(0, 2.9, 88.5, 90.1, 3.6, 5.3); flight(kit, back, 0, 2.9, 3.6, 1.8, 90.1, 91.2, 'limeAsh', 88.5); back.slab(0, 2.9, 89, 91.2, 0, 1.8); cheekOf(kit, back, 1.45, 7.2, 1.8, 88.9, 91.2, .5, 'limeFaint', .08);
      const run: Run = { kit, detail, back: c }, g: P[] = [[-289.55, -741.7], [-290.9, -743.5], [-292.3, -745.2]]; for (const p of g) post(run, p, 87.5, 90.15, 'limeDark', .14); leaves(run, g[0], g[1], 88, 89.75, 88.1, 'limeSmoke'); leaves(run, g[1], g[2], 88, 89.75, 88.1, 'limeSmoke'); bridge(run, g[1], back.point(1.45, 7.2), 1.45, 88, 88.9, 'limeAsh');
      yardWall(run, g[0], [-285.5, -736.5], [87.6, 87.1], [89.55, 89.2]); hedge(kit, g[0], [-285.9, -737], c, 89, 90.6, detail, -2.6, -.9);
    } });
}

/** Blue-grey house with pale stone frames: white teeth under the eaves of its right part, two long white balconies there, a white stair up to a door under a shaped stone head. */
function slate(h: House): Front {
  const { r, L, c } = plot(h), R = long(r, 2), at = (u: number) => u - 5.8, holes = [win(.7, 1.95, 94.4, 95.95, TWO), shut(3.3, 4.65, 94.3, 96.15, .9), door(1.4, .55, 91.15, 92.85, 'white'), win(3.35, 4.7, 91.35, 93.05), door(1.35, .55, 88, 89.85, 'white'), shut(3.35, 4.75, 88.5, 90.05, .9)];
  return made({ length: L, floor: h.floor, tops: [90.65, 93.5, 97.9], holes, more: { ...none(r.length), 2: [shut(at(6.8), at(8.05), 93.7, 95.95, .6), win(at(6.8), at(8.05), 90.85, 92.85, FRENCH), shut(at(6.75), at(8), 88.2, 90, .9)], 3: rear(long(r, 3), [88.8, 91.5, 94.6], 4), 4: rear(long(r, 4), [91.5, 94.6]) }, look: { wall: 'limeSlate', band: 'limeButter', wide: .13, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const b = side(2), d = .7; kit.material = 'white'; for (const y of [90.75, 93.6]) { b.slab(-1, R + .9, y - .22, y, 0, d + 1); kit.material = 'ironWhite'; rails(b, -.95, R + .85, y, y + .95, d + .94, detail, .16); kit.material = 'white'; side(3).slab(-1, 2.5, y - .22, y, 0, .9); kit.material = 'ironWhite'; rails(side(3), -1.6, 2.45, y, y + .95, .84, detail, .16); kit.material = 'white'; }
      brow(kit, b, 0, R + .5, 97.9, .27, d, .5); for (let u = .2; u < R + .3; u += .62) { kit.material = 'white'; b.slab(u, u + .22, 97.35, 97.85, 0, d + .1); b.slab(u, u + .22, 97.15, 97.35, 0, .35); } boards(kit, f, 97.95, .5, 'terracotta', 0, L); kit.material = 'white'; f.slab(L - .05, L + .04, 88, 97.8, -.02, .07);
      // The shaped head of the upper door
      kit.material = 'limeButter'; poly(kit, f, [[.6, 92.85], [2.2, 92.85], [2.1, 93.2], [1.75, 93.4], [1.62, 93.75], [1.4, 93.95], [1.18, 93.75], [1.05, 93.4], [.7, 93.2]], 0, .1);
      // Two flights: from the gate along the house up to a landing on a white block, then straight up to the door. The lower door is seen under the upper one.
      const LAND = 89.6, D0 = 1.75, D1 = 2.8, step = (i: number, n: number, a: number, b: number) => a + (b - a) * i / n;
      kit.material = 'white'; f.slab(.15, 2.65, 90.93, 91.1, 0, .5); kit.material = 'limeSand'; for (let i = 0; i < 8; i++) { const y = step(i + 1, 8, LAND, 91.13); f.slab(.9, 1.95, y - .3, y, step(i + 1, 8, D0, .3), step(i, 8, D0, .3)); }
      kit.material = 'white'; f.slab(.82, 2.05, 87, LAND, D0, D1); kit.material = 'limeSand'; for (let i = 0; i < 9; i++) f.slab(step(i, 9, 2.05, 4.3), step(i + 1, 9, 2.05, 4.3), 87, step(i + 1, 9, LAND, 88), D0, D1);
      const slope = (d: number, by: number, half: number, colour: string) => { kit.material = colour; poly(kit, f, [[2.05, LAND + by], [4.3, 88 + by], [4.3, 88.07 + by], [2.05, LAND + .07 + by]], d - half, d + half); }; slope(D1 - .04, .88, .025, 'ironWhite'); kit.material = 'white'; poly(kit, f, [[2.05, 87], [4.3, 87], [4.3, 88.12], [2.05, LAND + .12]], D1, D1 + .08);
      for (let i = 0; i < (detail > 1 ? 4 : 14); i++) { const n = detail > 1 ? 4 : 14, u = step(i + .5, n, 2.05, 4.3), y = step(i + .5, n, LAND, 88); kit.material = 'ironWhite'; f.slab(u - .012, u + .012, y, y + .9, D1 - .05, D1 - .03); }
      kit.material = 'ironWhite'; rails(f, .84, 2.05, LAND, LAND + .92, D1 - .04, detail, .15); for (const [a, b] of [[.17, .86], [1.98, 2.63]]) rails(f, a, b, 91.1, 92, .46, detail, .15); for (const u of [.15, 2.61]) f.slab(u, u + .04, 91.95, 92, 0, .48);
      for (const u of [.86, 1.99]) { cheekOf(kit, f, u, D0, .3, LAND, 91.13, .1, 'white', .05, .32); cheekOf(kit, f, u, D0, .3, LAND + .87, 92, .06, 'ironWhite', .025, 0); const n = detail > 1 ? 3 : 9; kit.material = 'ironWhite'; for (let i = 0; i < n; i++) { const t = (i + .5) / n, v = LAND + 1.53 * t, e = D0 - 1.45 * t; f.slab(u - .012, u + .012, v, v + .9, e - .012, e + .012); } }
      // The wall stands behind the pavement: its line by the step in the heights of 2024.
      const run: Run = { kit, detail, back: c }, W = 'limeDove', p = (u: number): P => [-277.9 - .3317 * u, -722.6 - .9434 * u], low = (a: number, b: number, y: readonly [number, number], t: readonly [number, number]) => { const { q, at: top } = wall(run, p(a), p(b), y, t, W, 'limeAsh'); kit.material = 'ironWhite'; rails(q, .1, q.l - .1, Math.max(top(0), top(q.l)) + .08, Math.max(top(0), top(q.l)) + .45, 0, detail, .25); };
      low(.15, 3.75, [85.6, 85.9], [87.45, 87.6]); post(run, p(3.9), 86, 88, W, .16); leaves(run, p(4.05), p(5.15), 86.4, 87.6, 86.5, 'ironWhite'); post(run, p(5.3), 86, 88, W, .16); low(5.45, 9.4, [85.9, 86.3], [87.65, 87.9]); bridge(run, p(4.6), f.point(4.6, D0 + .2), .5, 86.5, 87.6, 'limeAsh');
      // Two gates into two drives, a wall between the drives
      const m = (u: number): P => [-281.2 - .727 * u, -731.9 - .687 * u]; post(run, m(0), 86.3, 88.35, W, .24); leaves(run, m(.25), m(2.75), 86.8, 88.1, 86.9, 'ironWhite'); post(run, m(3), 86.5, 88.9, 'limeAsh', .2); wall({ ...run, back: [-282, -727] }, m(3), [-291.3, -730], [86.5, 87], [88.7, 89.6], 'limeAsh', 'limeSmoke'); leaves(run, m(3.25), m(4.75), 86.9, 88.3, 87, 'ironWhite'); post(run, m(5), 86.7, 88.7, 'limeAsh', .25);
      wall(run, m(5.1), [-285.5, -736.5], [86.7, 87.1], [88.6, 89.2], 'limeAsh', 'limeSmoke'); hedge(kit, p(6.5), p(9), c, 87.1, 88.5, detail, -1.5, -.3);
    } });
}

/** White half under a dark flat edge: two balconies before glass doors over a garage between stone piers, a slot under the eaves. */
function white(h: House): Front {
  const { r, L, c } = plot(h), holes = [shut(.5, 3.4, 94, 96.2, .75), win(.55, 3.1, 90.9, 92.75, { frame: 'white', grid: [4, 1] }), shut(5.25, 7.05, 94.4, 95.85, 1), shut(5.2, 6.95, 91.25, 92.8, 1), door(5.85, .5, h.floor + .05, 90, 'limeCream')];
  return made({ length: L, floor: h.floor, tops: [90.65, 93.75, 98.1], holes, more: { ...backs(r, [2, 4], [91.3, 94.4]), 5: [win(3.2, 3.9, 91.6, 92.6), win(6.4, 7.1, 91.6, 92.6), win(9.6, 10.3, 94.6, 95.6), win(12.8, 13.5, 94.6, 95.6), win(6.4, 7.1, 94.6, 95.6)] }, look: { wall: 'white', band: 'limeButter', wide: .07, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      railed(kit, f, -.1, 4.55, 93.95, 1.05, 'white', detail, 'ironWhite'); railed(kit, f, -.1, 4.95, 90.8, 1.05, 'white', detail, 'ironWhite'); kit.material = 'limeAqua'; f.block(4.15, 5.2, 87.9, 90.35, 0, .03); kit.material = 'limeAsh'; if (detail < 2) { for (let y = 88.1; y < 90.3; y += .2) f.block(4.15, 5.2, y, y + .02, .03, .04); for (let u = 4.35; u < 5.2; u += .2) f.block(u, u + .02, 87.9, 90.35, .03, .04); } gateOn(kit, f, .65, 3.3, 87.4, 90.05, 'limeCream', detail); kit.material = 'stoneSe'; f.slab(0, .6, 86.9, 90.58, 0, .12); f.slab(3.4, 4.1, 86.9, 90.58, 0, .12); const s = side(5); s.slab(s.l - 4.5, s.l, 86.9, 90.58, 0, .08);
      for (const q of [f, s]) { kit.material = 'sheetTar'; q.slab(q === f ? -.55 : 0, q.l + (q === f ? 0 : .55), 97.95, 98.25, -.05, .6); } kit.material = 'limeButter'; f.block(5.2, 7, 96.95, 97.55, 0, .03); kit.material = 'glass'; f.block(5.28, 6.92, 97.03, 97.47, .03, .04); kit.material = 'timberDark'; for (const u of [5.69, 6.1, 6.51]) f.slab(u - .03, u + .03, 97.03, 97.47, .03, .06);
      kit.material = 'iron'; f.slab(.1, .2, 87, 98, 0, .1);
      // The wall stands behind the pavement: white over a foot of stone, a white gate for cars with its lower half shut, a small gate with a path to the door.
      const run: Run = { kit, detail, back: c }, W = 'white', g: P = [-274.25, -713.3], a: P = [-275.35, -715.95], z: P = [-277.85, -722.45], T = Math.hypot(z[0] - a[0], z[1] - a[1]), p = (u: number): P => [a[0] + (z[0] - a[0]) * u / T, a[1] + (z[1] - a[1]) * u / T];
      post(run, g, 84.8, 87.35, W, .2); leaves(run, g, a, 85.75, 87.25, 86.5, 'white'); post(run, a, 85, 87.75, W, .26);
      const low = (u0: number, u1: number, y: number, top: number) => { wall(run, p(u0), p(u1), [y, y + .1], [top, top + .1], W, 'limeAsh'); const q = wallOf(kit, [p(u0), p(u1), c], 0); kit.material = 'stoneSe'; q.slab(0, q.l, y, top - .45, .1, .17); };
      low(.25, 3.5, 85.2, 86.85); post(run, p(3.65), 85.2, 87.35, W, .2); leaves(run, p(3.85), p(4.9), 86, 87.1, 86.1, 'limeSmoke'); post(run, p(5.1), 85.3, 87.4, W, .2); low(5.3, T - .2, 85.4, 86.75); { const q = wallOf(kit, [p(5.3), p(T - .2), c], 0); kit.material = 'limeSmoke'; rails(q, .05, q.l - .05, 86.95, 87.4, 0, detail, .12); } post(run, p(T - .1), 85.3, 87.55, W, .24);
      bridge(run, p(4.4), f.point(5.85, .1), .6, 86.1, 87.9, 'limeSand'); hedge(kit, p(.5), p(3.3), c, 86.7, 88.5, detail, -1.7, -.4);
    } });
}

/** Apricot house of two floors over a garage: white slats between the windows, white trays at the corner, an outside stair along its side. */
function apricot(h: House): Front {
  const { r, L, c } = plot(h), awn = [[.7, 1.9], [3.15, 4.3]] as const, holes = [...awn.map(([a, b]) => win(a, b, 91.85, 92.95)), win(4.95, 5.8, 91.65, 93.1, FRENCH), win(6, 6.85, 91.65, 93.1, FRENCH), win(.75, 4.25, 89, 90.15, { frame: 'white', grid: [5, 2] }), win(4.95, 5.8, 88.75, 90.2, FRENCH), win(6, 6.85, 88.75, 90.2, FRENCH), win(5.9, 7, 86.6, 87.55)];
  return made({ length: L, floor: h.floor, tops: [87.85, 90.75, 94.15], holes, more: { ...none(4), 1: [win(2.6, 3.6, 92, 93), win(5.6, 6.6, 92, 93), win(2.6, 3.6, 89.2, 90.2), door(8.2, .45, 88.8, 90.8, 'timberDark')], 2: rear(long(r, 2), [89.2, 92]) }, look: { wall: 'limeApricot', band: 'white', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      gateOn(kit, f, 1.3, 3.65, 85.1, 87.6, 'doorGreen', detail); kit.material = 'white'; if (detail < 2) for (let y = 91.85; y < 93; y += .16) f.block(1.97, 3.08, y, y + .11, .01, .05); else f.block(1.97, 3.08, 91.85, 92.95, .01, .04);
      for (const [a, b] of awn) { kit.material = 'shutter'; f.slab(a - .05, b + .05, 92.55, 92.98, .02, .12); f.slab(a - .05, b + .05, 92.35, 92.6, .1, .32); }
      const s = side(1); for (const y of [88.6, 91.5]) { tray(kit, f, 4.55, L + .9, y - .55, y + .15, 1.1, 'white', detail, .55); kit.material = 'white'; s.slab(0, 3.4, y - .55, y + .15, .8, .9); s.slab(0, 3.4, y - .7, y - .54, 0, .9); }
      // The stair starts at the front corner and goes up along the northern side to the door of the first floor: fourteen steps of stone behind a white cheek.
      const n = 14, by = .34, u0 = .35, u1 = u0 + by * n, rise = (88.75 - 85.1) / n; kit.material = 'limeSand'; for (let i = 0; i < n; i++) s.slab(u0 + by * i, u0 + by * (i + 1), 84.6, 85.1 + rise * (i + 1), 0, 1.1); kit.material = 'limeAsh'; s.slab(u1, 8.9, 84.8, 88.75, 0, 1.1); kit.material = 'iron'; rails(s, u1, 8.85, 88.75, 89.65, 1.05, detail, .18);
      kit.material = 'white'; poly(kit, s, [[u0, 84.6], [u1, 84.6], [u1, 89.2], [u0, 85.55]], 1.1, 1.22);
      for (const e of [0, 1, 2]) boards(kit, e ? side(e) : f, 94.2, .6, 'limeFaint', e ? -.55 : 0, (e ? side(e).l : L) + .55);
      const run: Run = { kit, detail, back: c }, W = 'limeAsh', a: P = [-274, -712.9], b: P = [-271.9, -709.2], e: P = [-267.2, -703.6]; post(run, a, 84.8, 87, W, .16); leaves(run, a, b, 85.3, 86.6, 85.9, 'shutter'); post(run, b, 84.7, 86.9, W, .25); wall(run, b, e, [84.5, 84], [86.25, 85.9], W, 'limeSmoke'); wall(run, e, [-271.3, -700.9], [84, 84.5], [85.9, 86.2], W, 'limeSmoke');
      hedge(kit, [-271.1, -708.3], [-268, -704.6], c, 85, 87.4, detail, -2, -.5);
    } });
}

/** Block of flats of bare beige plaster: a shop with a terrace on it, a dark gate, an arcade; two glazed boxes and a deep balcony between them, tall slots, a hollow under the roof at its northern end. */
function block(h: House): Front {
  const { r, L, c } = plot(h), W = 'limeSand', G = 'limeDark', lev = [87, 90, 93.05] as const, slotGlass = { frame: 'limeSmoke', grid: [1, 2] as const };
  const bays = [[2.7, 5.6], [6.1, 8.25]] as const, LOW = 83.72, TOP = 86.5, R = long(r, 2), F = L + R;
  const holes = [...lev.map((y, i) => shut(7.3, 8.15, y + 1.2, y + 2.35, [1, .3, .9][i])), loggia(2.7, 5.4, 90.35, 92.3, W), ...bays.map(([a, b]) => open(a, b, LOW, TOP, W))], back = [...lev.map(y => win(.55, 1.35, y + .55, y + 2.45, slotGlass)), lights(1.55, 1.15, 84.1, 86.45, 'limeSmoke')];
  const tower = [...lev.map(y => shut(.3, 1, y + 1, y + 2.4, .5)), ...lev.map((y, i) => win(2.55, 4.7, y + [1.55, 1.05, 1.05][i], y + 2.3, { frame: 'white', grid: [3, 1] }))], wing = (l: number) => lev.map(y => win(.25, l - .25, y + 1.1, y + 2.35, { frame: 'white', grid: [3, 1] }));
  return made({ length: L, floor: h.floor, tops: [86.9, 89.9, 92.95, 97.1], holes, more: { ...backs(r, [8], [84.8, 88.1, 91.1, 94.1]), 2: back, 4: wing(long(r, 4)), 6: lev.map(y => win(1.9, 2.6, y + .5, y + 2.5, slotGlass)), 10: tower }, look: { wall: W, band: W, wide: .04, frame: 'limeSmoke', loggiaOpen: true },
    draw: ({ kit, f, side, detail }) => {
      // Parapet
      for (let e = 0; e < r.length; e++) if (e !== 9 && e !== 7) { const q = e ? side(e) : f; kit.material = 'limeAsh'; q.slab(-.05, q.l + .05, 97, 97.45, -.2, .1); }
      // Glazed boxes on the first and the third floor, the open balcony between them
      for (const y of [lev[0], lev[2]]) { kit.material = W; f.slab(2.4, 5.65, y + .1, y + 1.15, 0, 1.3); f.slab(2.4, 5.65, y + 2.35, y + 2.6, 0, 1.3); f.slab(2.4, 2.6, y + 1.15, y + 2.35, 0, 1.3); f.slab(5.55, 5.65, y + 1.15, y + 2.35, 0, 1.3); kit.material = 'glass'; f.slab(2.6, 5.55, y + 1.15, y + 2.35, 0, 1.18); kit.material = 'white'; for (let i = 0; i <= 4; i++) f.slab(2.6 + .72 * i, 2.66 + .72 * i, y + 1.15, y + 2.35, 1.18, 1.24); f.slab(2.6, 5.6, y + 1.15, y + 1.22, 1.18, 1.25); f.slab(2.6, 5.6, y + 2.28, y + 2.35, 1.18, 1.25); }
      inner(kit, f, 2.7, 5.4, 90.35, 92.3, W, [[3.6, 5, 90.4, 92.2]]); kit.material = W; f.slab(2.4, 5.65, 90.1, 90.9, 1.15, 1.3); f.slab(2.4, 5.65, 89.6, 90.1, 0, 1.3);
      // Tall strip of dark slots at the left
      kit.material = 'limeSmoke'; f.block(.15, .8, 87.3, 96.6, 0, .03); for (const y of lev) { kit.material = 'shutter'; f.block(.2, .75, y + 1.1, y + 2.5, .03, .05); kit.material = 'limeCream'; f.block(.2, .75, y + .35, y + 1.05, .03, .05); }
      // The northern end stands back. Before it a beam at the height of the third floor lies on a post that stands free from the ground; only the ceiling of the arcade goes through.
      const P0 = F - .55, deep = BLOCK_BACK + .8; kit.material = W; f.slab(L - .05, F, 93.1, 94, -.45, 0); f.slab(P0, F, 82.8, 93.1, -.45, 0); f.slab(L - .05, F, 86.75, 87.1, -deep, 0); f.slab(L - .05, F, 83.2, LOW, -deep, 0);
      // The arcade: free pillars, a door up three steps and glass with white lattices a good way behind them
      const B = 1.5, hall = (a: number, b: number) => { kit.material = W; f.slab(a, b, LOW, TOP, -B - .1, -B); f.slab(a, a + .06, LOW, TOP, -B, -.02); f.slab(b - .06, b, LOW, TOP, -B, -.02); kit.material = 'limeGrey'; f.slab(a, b, 83.4, LOW + .02, -B, -.02); kit.material = W; f.slab(a, b, TOP, TOP + .1, -B, -.02); }; for (const [a, b] of bays) hall(a, b);
      kit.material = 'limeSand'; for (let i = 0; i < 3; i++) f.slab(2.76, 5.54, 83.5, LOW + .17 * (i + 1), -B, -.55 - .25 * i); kit.material = 'sheetTar'; f.block(3.35, 4.5, LOW + .51, TOP - .15, -B, -B + .04); kit.material = 'glass'; f.block(3.45, 3.9, LOW + .7, TOP - .3, -B + .04, -B + .05); f.block(3.97, 4.4, LOW + .7, TOP - .3, -B + .04, -B + .05);
      kit.material = 'glass'; f.block(6.25, 8.1, LOW + .35, TOP - .1, -B, -B + .02); const net = (q: Wall, a: number, b: number, d: number) => { kit.material = 'limeSmoke'; const g = detail > 1 ? .6 : .25; for (let u = a; u <= b; u += g) q.slab(u - .012, u + .012, 84.1, 86.35, d, d + .02); for (let y = 84.2; y < 86.4; y += g) q.slab(a, b, y - .012, y + .012, d, d + .02); }; net(f, 6.25, 8.1, -B + .05); net(side(2), .45, 2.65, .05);
      // The gate of upright boards, a grating over them
      kit.material = W; f.slab(0, L, 86.75, 87, 0, .1); for (const u of [2.2, 5.6, 8.25]) f.slab(u, u + .5, 83.2, 86.8, 0, .12); kit.material = 'sheetTar'; f.block(.05, 2.1, 85.6, 86.7, .01, .02); kit.material = 'doorGreen'; f.block(.05, 2.1, 83.4, 85.6, .03, .06); kit.material = 'timberDark'; if (detail < 2) for (let u = .25; u < 2.05; u += .2) f.block(u, u + .02, 83.5, 85.55, .06, .065); kit.material = 'doorGreen'; rails(f, .05, 2.1, 85.6, 86.7, .05, detail, .12);
      // The shop: glass to the ground between its walls, a terrace with a parapet on it
      const t = side(10), D = SHOP_DEEP, S = t.l; kit.material = W; t.slab(0, .3, 83, 87.1, 0, D); t.slab(S - .3, S, 83, 87.1, 0, D); t.slab(0, S, 86.65, 87.1, 0, D); t.slab(0, S, 87.1, 88.05, D - .15, D); t.slab(0, .15, 87.1, 88.05, 0, D); t.slab(S - .15, S, 87.1, 88.05, 0, D); kit.material = 'glass'; t.slab(.3, S - .3, 83.8, 86.65, 0, D - .35); kit.material = 'white'; for (const u of [.3, 2.05, 3.75, S - .36]) t.slab(u, u + .07, 83.6, 86.65, D - .35, D - .27); t.slab(.3, S - .3, 86.2, 86.27, D - .35, D - .27); t.slab(.3, S - .3, 83.5, 83.85, 0, D - .25);
      kit.material = G; for (const y of lev) { t.slab(2.3, 4.95, y + .1, y + .95, 0, .5); } const w2 = side(4); for (const y of lev) { kit.material = G; w2.slab(.1, w2.l - .1, y + .05, y + 1, 0, .25); }
      // The terrace over the blind wall of the northern end, its lattice, the yard with posts
      const n: P[] = [[-268.95, -696.1], [-271.25, -700.5]], q = wallOf(kit, [n[0], n[1], c], 0); kit.material = W; q.slab(0, q.l, 83, 86.95, -3.4, 0); kit.material = 'timberDark'; q.slab(0, q.l, 86.95, 87.05, -.12, 0); rails(q, .05, q.l - .05, 87.05, 88, -.06, detail, .18); if (detail < 2) for (const y of [87.35, 87.65]) q.slab(0, q.l, y, y + .04, -.08, -.04);
      kit.material = 'limeAsh'; for (const p of [[-259, -690.6], [-261.2, -695.1]] as P[]) { const o = wallOf(kit, [p, [p[0] + .2, p[1]], [p[0], p[1] - 1]], 0); o.slab(0, .2, 82.6, 84, -.1, .1); }
      const run: Run = { kit, detail, back: c }; wall(run, [-262.9, -679.2], [-257.4, -682.6], [82.4, 82.3], [84.3, 83.7], 'limeAsh', 'limeSmoke');
    } });
}

/** Pale house with a strip of red tiles under its eaves, rolling shutters, a garden behind a grey wall. */
function mansard(h: House): Front {
  const { r, L, c } = plot(h), holes = [shut(1, 2.55, 88, 89.3, 1), shut(5.85, 7.35, 88, 89.35, 1), shut(1, 2.5, 85, 86.25, 1), shut(5.9, 7.4, 85, 86.3, 1)], side5 = [shut(1.2, 2.2, 88.3, 89.3, .8), win(5.4, 6.3, 88.2, 89.2), win(4.9, 5.9, 85.2, 86.2)];
  return made({ length: L, floor: h.floor, tops: [84.35, 87.35, 92.4], holes, more: { ...backs(r, [2, 4], [85.3, 88.3]), 5: side5 }, look: { wall: 'limeFaint', band: 'limeButter', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      // A strip of steep tiles, two small lights in it
      for (let i = 0; i < 5; i++) { kit.material = i % 2 ? 'terracotta' : 'tile'; f.slab(.1, L, 90.95 + .24 * i, 91.2 + .24 * i, 0, .3 - .05 * i); } for (const [a, b] of [[1.7, 3.1], [5.9, 7.3]]) { kit.material = 'limeFaint'; f.slab(a - .1, b + .1, 91.15, 92.1, 0, .32); kit.material = 'glass'; f.block(a, b, 91.35, 91.95, .32, .34); kit.material = 'white'; f.slab((a + b) / 2 - .03, (a + b) / 2 + .03, 91.35, 91.95, .32, .36); }
      kit.material = 'limeFaint'; f.slab(-.15, L, 90.7, 90.95, 0, .4); boards(kit, f, 92.4, .65, 'white', -.3, L); kit.material = 'limeAsh'; if (detail < 2) for (const u of [2, 6.9]) f.block(u - .07, u + .07, 86.75, 87.1, 0, .04);
      const run: Run = { kit, detail, back: c }, W = 'limeDark'; wall(run, [-257, -672.4], [-257.4, -682.6], [81.6, 82.2], [83.6, 83.7], W, 'limeSmoke'); wall(run, [-257, -672.4], [-260.3, -670.7], [81.6, 81.5], [83.6, 83.75], W, 'limeSmoke'); hedge(kit, [-257, -673.4], [-257.3, -681.4], c, 82.7, 84, detail, -1.4, -.3);
    } });
}
/** A black gate between blue posts under a flat lid: the way into the yard of the tiled block. */
const gated = (h: House): Front => { const L = long(h.outline!); return made({ length: L, floor: h.floor, tops: [84.9], holes: [], more: none(4), look: { wall: 'limeAsh', band: 'limeGrey', wide: .04, frame: 'limeGrey' },
  draw: ({ kit, f, detail }) => { gateOn(kit, f, .35, L - .35, 81.2, 83.75, 'sheetTar', detail); kit.material = 'limeSky'; f.slab(0, .32, 81, 83.9, 0, .1); f.slab(L - .32, L, 81, 83.9, 0, .1); kit.material = 'limeGrey'; f.slab(-.05, L + .05, 84.7, 85.05, -.2, .12); } }); };

/** Long front of grey-blue plaster with panels of blue and white tiles: two stacks of long balconies with flared ends, blue pilasters, glass and shutters below. */
function tiled(h: House): Front {
  const { r, L } = plot(h), T = 'azulejoLilac', B = 'limeSky', lev = [84.95, 88, 91.05] as const, left = [4.85, 10.5] as const, right = [12, 17.2] as const;
  const holes = [...lev.flatMap((y, i) => [shut(.35, 2.25, y + 1.05, y + 2.25, 1), ...([[5.3, 7], [7.8, 9.9]] as const).map(([a, b], k) => shut(a, b, y + .06, y + 2.2, (i + k) % 2 ? .95 : .5)), ...([[12.6, 14.2], [14.8, 16.4]] as const).map(([a, b], k) => shut(a, b, y + .06, y + 2.2, (i + k) % 2 ? .45 : .9)), shut(19.1, 20.5, y + 1.05, y + 2.2, [1, .1, .4][i])]), lights(2, 1.6, 81.9, 84.4, 'limeSky'), door(11.05, .58, 81.6, 84.25, 'limeSmoke', { pane: 'shop' }), door(13.35, .72, 81.6, 84.4, 'white', { pane: 'shop' }), lights(15.9, 1.2, 81.9, 84.35, 'limeSky'), lights(18.95, 1.2, 81.9, 84.35, 'limeSky')];
  return made({ length: L, floor: h.floor, tops: [84.75, 87.8, 90.85, 94.3], holes, more: backs(r, [3, 5], [82.3, 86, 89.1, 92.1]), look: { wall: 'limeDove', band: 'limeAsh', wide: .05, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      for (const y of lev) for (const [a, b] of [[2.45, 4.75], [10.55, 11.9], [17.35, 18.95]]) { kit.material = T; f.block(a, b, y - .15, y + 2.45, 0, .03); if (detail < 2) { kit.material = 'azulejoSky'; for (let v = y + .2; v < y + 2.4; v += .44) f.block(a, b, v, v + .03, .03, .035); for (let u = a + .3; u < b; u += .44) f.block(u, u + .03, y - .15, y + 2.45, .03, .035); } }
      kit.material = B; for (const [a, b] of [[0, .25], [7.15, 7.65], [14.3, 14.7], [L - .25, L]]) f.slab(a, b, 81, 94.2, 0, .12); for (const [a, b] of [[3.75, 4.2], [7.5, 7.9], [9.7, 10.2], [11.85, 12.4], [14.2, 14.6], [17.2, 17.65]]) f.slab(a, b, 81, 84.7, 0, .1); f.slab(0, L, 84.55, 84.75, 0, .08); f.slab(0, L, 81, 81.75, 0, .05);
      for (const y of lev) for (const [a, b] of [left, right]) { kit.material = 'limeSteel'; f.slab(a, b, y - .2, y + .3, 0, 1.15); for (const [u, s] of [[a, -1], [b, 1]] as const) { f.slab(Math.min(u, u + s * .14), Math.max(u, u + s * .14), y - .55, y + 1, 0, 1.25); } kit.material = 'limeSmoke'; rails(f, a + .05, b - .05, y + .3, y + 1, 1.08, detail, .2); }
      for (const [a, b] of [[4.35, 7.3], [7.95, 9.55]]) gateOn(kit, f, a, b, 81.3, 84.3, 'limeSmoke', detail);
      kit.material = 'limeDark'; f.slab(-.05, L + .5, 94.15, 94.42, -.05, .85); kit.material = 'limeFaint'; f.slab(-.05, L + .5, 94.05, 94.15, -.05, .75); side(1).slab(-.6, side(1).l, 94.15, 94.42, -.05, .45); kit.material = 'limeAsh'; for (const u of [.3, L - .35]) f.slab(u, u + .09, 81.4, 94, .12, .21);
    } });
}

// ---- the east side ----
/** Bright blue house of three floors on a stone base: windows in broad stone frames, balconies that turn the corner with bowed black rails, a small picture of tiles. */
function blue(h: House): Front {
  const { r, L, c } = plot(h), R = long(r, 2), fl = [83.25, 86.55, 89.7] as const, D = .9, W = 'limeLagoon', at = (u: number) => u - 7.2, st = { frame: 'white', grid: [2, 2] as const };
  const holes = [...[[90.65, 91.9], [87.7, 88.95], [84.45, 85.7]].flatMap(([a, b], i) => [i === 2 ? win(1.68, 2.88, a, b, st) : shut(1.68, 2.88, a, b, i ? .5 : .7), i === 1 ? win(4.83, 6.02, a, b, st) : shut(4.83, 6.02, a, b, i ? .95 : .6)]), shut(1.7, 2.9, 81.65, 82.5, 1), shut(4.83, 6, 81.65, 82.5, 1)];
  const flank = [...fl.slice(1).map(y => win(2, 3, y + .06, y + 2, FRENCH)), win(1.6, 2.5, 84.3, 85.7, st), door(3.9, .48, 83.3, 85.35, 'timberDark'), ...fl.flatMap(y => [win(6.6, 7.6, y + 1, y + 2.3, st), win(10, 11, y + 1, y + 2.3, st)])];
  return made({ length: L, floor: h.floor, tops: [83.1, 86.35, 89.5, 93], holes, more: { ...none(r.length), 2: [win(at(8.05), at(9.1), 89.76, 91.35, FRENCH), win(at(8.05), at(9.1), 86.65, 88.55, FRENCH)], 3: flank, 4: rear(long(r, 4), [80.9, 84.2, 87.4]), 5: rear(long(r, 5), [84.3, 87.5, 90.6], 4) }, look: { wall: W, band: 'limeButter', wide: .17, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const b = side(2), s = side(3); brow(kit, b, 0, R + .55, 93, .34, D, .65); boards(kit, f, 93.05, .7, 'limeFaint', -.4, L + .05); boards(kit, s, 93.05, .55, 'limeFaint', -1.5, s.l - 2.8);
      for (const [i, y] of fl.entries()) { kit.material = 'limeFaint'; const end = i ? 6.1 : 5.4; b.slab(-.35, R + 1.05, y - .3, y, 0, D + 1.15); s.slab(-.05, end, y - .3, y, 0, 1.05); kit.material = 'iron'; const bowed = (q: Wall, a: number, e: number, deep: number) => { rails(q, a, e, y + .03, y + .5, deep + .08, detail, .17); rails(q, a, e, y + .5, y + .95, deep, detail, .17); }; bowed(b, -.3, R + 1, D + 1.05); bowed(s, -1.95, end - .05, .96); }
      coat(kit, f, 'limeTan', 0, L, 80, 83, holes, .05); b.block(0, R, 80, 83, 0, .05); kit.material = 'limeTan'; s.block(0, s.l, 80, 82.9, 0, .05); kit.material = W; f.slab(L - .8, L - .72, 83, 92.9, 0, .1);
      // The picture of tiles by the balcony of the ground floor: a town under a pale sky, seen only as colours
      kit.material = 'azulejoUmber'; b.block(at(8.15), at(9.2), 85, 85.75, 0, .04); kit.material = 'azulejoSky'; b.block(at(8.2), at(9.15), 85.4, 85.7, .04, .05); kit.material = 'azulejoStraw'; b.block(at(8.35), at(8.95), 85.15, 85.5, .05, .06);
      // The yard under the pavement: its floor, the wall that holds the walk up, the two ends (gableYard.ts).
      const [n0, s0, s1, n1] = BLUE_YARD.ring, y0 = BLUE_YARD.floor, up = new THREE.Vector3(0, 1, 0), V = (p: readonly number[], y: number) => new THREE.Vector3(p[0], y, p[1]), held = (p: readonly number[], q: readonly number[], a: number, e: number) => { kit.material = 'limeAsh'; kit.quad(V(p, y0 - .2), V(q, y0 - .2), V(q, e), V(p, a), new THREE.Vector3((n0[0] + s1[0]) / 2 - (p[0] + q[0]) / 2, 0, (n0[1] + s1[1]) / 2 - (p[1] + q[1]) / 2).normalize()); };
      kit.material = 'paving'; kit.quad(V(n0, y0), V(s0, y0), V(s1, y0), V(n1, y0), up); held(n0, s0, 83.1, 82.5); held(s0, s1, 82.6, 82.3); held(n1, n0, 82.2, 83.1);
      const run: Run = { kit, detail, back: c }, A: P = [-252.2, -695.8], B: P = [-249.9, -686.7], C: P = [-249.5, -685.2], E: P = [-248.5, -682], WW = W; looped(run, A, B, [83, 82.4], [83.95, 83.45], WW, .42, 'iron', 'limeSmoke'); post(run, B, 82.2, 84, 'limeAsh', .18); leaves(run, B, C, 82.6, 83.9, 82.7, 'iron'); post(run, C, 82.1, 84, 'limeAsh', .18); leaves(run, C, E, 82.4, 83.75, 82.5, 'iron'); post(run, E, 82, 83.9, 'limeAsh', .18); bridge(run, [-249.7, -685.9], b.point(R - .4, D + 1.1), .6, 82.6, 83.2, 'limeDark', 'iron');
    } });
}

/** Mint villa below the street: a broad white edge of roof, the door up an open stair in a deep porch with black uprights and a dark relief on its wall. */
function mint(h: House): Front {
  const { r, L, c } = plot(h), W = 'limeAqua', a = 6.55, b = 11.5, holes = [shut(1.2, 3.55, 84.4, 85.85, .75), loggia(a, b, 83.65, 86.75, W), ...[[.75, 1.65], [2.75, 3.6], [4.8, 5.65]].map(([p, q]) => win(p, q, 81, 82.45, { frame: 'timberDark', grid: [2, 3] })), open(7.95, b, 80.75, 82.95, W)];
  return made({ length: L, floor: h.floor, tops: [83.45, 87.05], holes, more: { ...none(6), 1: [win(2, 3, 84.5, 85.7)], 4: rear(long(r, 4), [81.4, 84.5]), 5: rear(long(r, 5), [84.5], 4.5) }, look: { wall: W, band: 'limeButter', wide: .1, frame: 'white', loggiaOpen: true },
    draw: ({ kit, f, side, detail }) => {
      inner(kit, f, a, b, 83.65, 86.75, W); kit.material = W; f.slab(7.85, b + .05, 80.75, 83.05, -2.1, -2); f.slab(7.85, 7.95, 80.75, 83.05, -2, -.02); f.slab(b, b + .1, 80.75, 83.05, -2, -.02); f.slab(7.85, b + .1, 82.95, 83.05, -2, -.02); kit.material = 'limeGrey'; f.slab(7.85, b + .1, 80.5, 80.77, -2, -.02); kit.material = 'doorMaroon'; f.block(7.1, 7.9, 83.7, 85.75, -1.02, -.98); kit.material = 'limeButter'; f.block(7, 7.1, 83.7, 85.85, -1.02, -.99); f.block(7.9, 8, 83.7, 85.85, -1.02, -.99);
      // The relief is a dark slab with a ragged edge; what it shows is not to be made out.
      kit.material = 'sheetTar'; poly(kit, f, [[9, 84.9], [10.3, 84.85], [10.45, 85.2], [10.3, 85.45], [10.5, 85.95], [10.25, 86.2], [9.5, 86.1], [9.15, 85.9], [9.2, 85.5], [8.95, 85.25]], -1.02, -.94);
      kit.material = W; f.slab(7.9, b + .1, 83.3, 83.75, -.1, .1); f.slab(7.9, b + .1, 83.9, 84.4, -.1, .1); f.slab(7.9, b + .1, 82.95, 83.3, -.1, .08); kit.material = 'limeFaint'; f.slab(7.9, b + .1, 84.4, 84.48, -.14, .14); kit.material = 'iron'; for (let i = 0; i < 7; i++) f.slab(8.1 + .5 * i, 8.17 + .5 * i, 84.48, 86.75, -.06, .02); kit.material = W; f.slab(b, L, 80.2, 86.9, 0, .3);
      for (let e = 0; e < 6; e++) if (e !== 2) { const q = e ? side(e) : f; kit.material = 'limeFaint'; q.slab(-.6, q.l + .6, 86.85, 87.15, -.05, .7); }
      flight(kit, f, 6.6, 7.85, 2.1, 0, 81.85, 83.65, 'limeDark', 81.2); for (const u of [6.52, 7.93]) { cheekOf(kit, f, u, 2.1, 0, 81.85, 83.65, .55, W, .07, .4); cheekOf(kit, f, u, 2.1, 0, 82.4, 84.2, .07, 'limeFaint', .1, 0); }
      const run: Run = { kit, detail, back: c }, P0: P = [-248, -680.3], A: P = [-246.5, -672.6], B: P = [-246.2, -671.1], Z: P = [-245.1, -665.4], V = 'limeFaint'; bridge(run, [-246.35, -671.85], f.point(7.2, 2.05), .7, 81.9, 81.9, 'limeDark'); looped(run, P0, A, [81.9, 81.8], [82.95, 82.8], V, .42); post(run, A, 81.7, 83.35, V, .16); leaves(run, A, B, 81.95, 83.25, 82.05, 'iron'); post(run, B, 81.7, 83.35, V, .16); looped(run, B, Z, [81.8, 81.6], [82.75, 82.6], V, .42); looped(run, Z, [-244.4, -656.2], [81.6, 81.4], [82.6, 82.5], V, .9);
      if (detail < 2) { kit.material = 'limeTan'; for (const [p, q] of [[P0, A], [B, Z]] as [P, P][]) { const w = wallOf(kit, [p, q, c], 0); for (let y = 82; y < 82.6; y += .12) w.slab(.3, w.l - .3, y, y + .05, .12, .14); } }
    } });
}

/** White house of one floor at the corner of the square: dark red doors and a window with figured glass, a panel of scored plaster, a flat edge of roof. */
function low(h: House): Front {
  const { r, L } = plot(h), RED = 'doorMaroon', holes = [win(4.5, 6.3, 82.1, 83.9, { frame: RED, grid: [2, 3] })];
  return made({ length: L, floor: h.floor, tops: [85.55], holes, more: { ...none(4), 2: rear(long(r, 2), [82.4], 4) }, look: { wall: 'limeFaint', band: 'limeAsh', wide: .1, frame: RED },
    draw: ({ kit, f, side, detail }) => {
      for (const [a, b] of [[2.2, 3.15], [8.8, 11]] as const) { kit.material = 'limeAsh'; f.slab(a - .12, b + .12, 81, 83.97, 0, .06); kit.material = RED; f.block(a, b, 81.1, 83.85, .06, .08); const m = (a + b) / 2; kit.material = 'glass'; for (const [p, q] of [[a + .1, m - .05], [m + .05, b - .1]]) { f.block(p, q, 82.2, 83.25, .08, .09); f.block(p, q, 83.35, 83.75, .08, .09); } }
      kit.material = 'limeAsh'; f.block(6.5, 8.6, 81.1, 83.9, 0, .04); if (detail < 2) { kit.material = 'limeSmoke'; for (let i = 1; i < 7; i++) f.block(6.5, 8.6, 81.1 + .4 * i, 81.115 + .4 * i, .04, .045); for (let i = 0; i < 7; i++) for (const u of [.55, 1.25]) f.block(6.5 + u + (i % 2 ? .3 : 0), 6.515 + u + (i % 2 ? .3 : 0), 81.1 + .4 * i, 81.5 + .4 * i, .04, .045); }
      for (let e = 0; e < 4; e++) { const q = e ? side(e) : f; kit.material = 'limeAsh'; q.slab(-.3, q.l + .3, 85.45, 85.75, -.15, .4); } kit.material = 'limeSmoke'; f.slab(.35, .65, 83.9, 86.3, .05, .35); f.slab(0, L, 80.7, 81.05, 0, .9);
    } });
}

const make: Record<number, (h: House) => Front> = { [LEANTO]: leanto, [GABLE]: gable, [GARAGE]: garage, [ROOM]: room, [OCHRE]: ochre, [YELLOW]: half(false), [PINK]: half(true), [LOGGIAS]: loggias, [TERRACE]: terrace, [PERGOLA]: pergola, [SALMON]: salmon, [SLATE]: slate, [WHITE]: white, [APRICOT]: apricot, [BLOCK]: block, [BLUE]: blue, [MANSARD]: mansard, [MINT]: mint, [GATE]: gated, [TILED]: tiled, [LOW]: low };
export function guilherme603(h: House, look: Look): Look {
  const draw = make[h.seed]; if (!draw || h.front || !h.lidar?.compound) return look;
  return { ...dress(h, look, draw(h)), seam: undefined, parapet: undefined };
}
