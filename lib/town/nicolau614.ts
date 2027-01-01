import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { poly, rails } from './bandeira540.ts';
import { door, fenced, leaves, long, made, pane, post, wall, type Run } from './melo616.ts';
import { bridge, coat, FRENCH, garages, gateOn, rear, shut, tray, TWO, win, type Shed } from './nicolau594.ts';
import { inset, plan } from './surveyKit.ts';

// Rua Nicolau Chanterenne, the first part: 31 houses, 2026 (ticket 614). Blocks of flats with trays of balconies on the north side, pairs of houses behind garden walls on the south side, garages and sheds in the yards.
// Panoramas of September 2026, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-nicolau-chanterenne/nicolau-614.md
// Along a wall in metres from its first corner; heights are over the sea.

type Wall = ReturnType<typeof wallOf>;
const CORNER = 1151089525, BLUE = 314297929, SAND = 1672627520, STEPS = 1201876779, LACE = 1214972648, PINK = 1034380618, VILLA = 1235292267, GRID = 64121661, RAIL = 773659384, WEDGE_E = 1073519390, WEDGE_W = 451503818, RED = 794481931, BRICK = 270486493, LEAN = 1806503323, LONG = 159580525, YARD = 672988429;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [CORNER]: [640.9, -603.6, 12], [BLUE]: [609.9, -602.7, 9], [SAND]: [578, -604.5, 8], [STEPS]: [547.4, -600.8, 8], [LACE]: [515, -596.7, 8], [PINK]: [486.3, -593.5, 12], [VILLA]: [601.7, -585.7, 9], [GRID]: [547, -579.9, 6], [RAIL]: [535.5, -578.5, 4],
  [WEDGE_E]: [518.7, -575.8, 6], [WEDGE_W]: [507.7, -574.8, 4], [RED]: [489.9, -572.6, 6], [BRICK]: [478.5, -570.7, 6],
};
/** Garages, sheds and canopies: first corner, number of corners, floor, top, the wall with the doors and how many. */
const SHEDS: Record<number, Shed> = {
  439655821: [650, -638.7, 4, 107.9, 110.66, 2, 6], 537320325: [638.2, -630.9, 4, 107.6, 110.3, 2, 3], 2075297671: [607.1, -625.9, 4, 107.2, 110.2, 0, 3], 1022152333: [604, -631.4, 4, 106.5, 108.82, 1, 1], 926560615: [578.4, -624.5, 4, 105.6, 108.42, 3, 1],
  1640973458: [541.5, -627.3, 4, 107.2, 110.7, 2, 3], 1582965691: [526.9, -615, 4, 108.1, 110.9, 3, 2], 2018425714: [510, -623.2, 4, 108.1, 111.1, 2, 3], 907531570: [479.5, -613.6, 4, 108.2, 111.15, 0, 3],
  1587143195: [612.6, -575.3, 4, 111.9, 113.96], 1302021606: [613.5, -580.8, 4, 111.2, 113.52, 0, 3], 2073106242: [604, -570.7, 4, 112.1, 114.3], 937347261: [601.7, -573, 4, 112.67, 115.8], [LEAN]: [591.2, -569.4, 10, 112.5, 116.7],
  1423081619: [509.1, -558, 4, 110.65, 113.1], [LONG]: [517.3, -555.2, 4, 110.69, 113.95], 1557085571: [503.2, -559.8, 4, 109.9, 112.35], [YARD]: [468.1, -548.8, 8, 109, 111.55],
};
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed] ?? SHEDS[h.seed]; return !!p && starts(h.outline, p[0], p[1], p[2]); };
export const nicolau614Seeds = [...Object.keys(PLOTS), ...Object.keys(SHEDS)].map(Number);
/** The villa stands behind the line of the map, which follows its garden wall on the street and its eaves at the sides. */
const villaRing = (r: P[]) => inset(r, r.map((_, i) => i === 0 ? 2.2 : i === 1 || i === 8 ? .7 : 0)).map(([x, z]) => [Math.round(x * 100) / 100, Math.round(z * 100) / 100] as P);
/** A plane so steep that it stands for a wall between two levels of roof. */
const STEEP = 40;
const ease = (v: number) => Math.round(v * 100) / 100;

export function nicolau614House(h: House): House {
  if (!known(h) || h.front) return h;
  const r = h.seed === VILLA ? villaRing(h.outline!) : h.outline!, from = (k: number) => plan(r, k), over = (e: number, y: number, by: number): RoofPlane => from(e).pitch(y, by, 0, r[0]), flat = (y: number): RoofPlane => [0, 0, y];
  /** Rises like a wall at a distance from an edge. */
  const at = (e: number, d: number, y: number) => over(e, y - STEEP * d, STEEP);
  const roof = (eaves: number, ridge: number, sets: RoofPlane[][], more: Partial<CompoundRoof> = {}): House['lidar'] => { let n = 0; return { eaves, ridge, compound: { slopes: sets.flat(), groups: sets.map(s => s.map(() => n++)), ...more } }; };
  /** A chimney, or the head of the stairs, over a point of the map. */
  const stack = (x: number, z: number, top: number, a = .45, b = .45): NonNullable<CompoundRoof['caps']>[number] => ({ ring: [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]], plane: [0, 0, top], chimney: true });
  const shed = SHEDS[h.seed];
  if (shed) {
    const up = (v: number) => ease(v + h.floor - shed[3]), land = h.land?.map(v => Array.isArray(v) ? v.map(up) : up(v)) as House['land'], top = shed[4], own = (sets: RoofPlane[][], low = top) => ({ ...h, floor: shed[3], floors: 1, ...(land && { land }), lidar: roof(low, top, sets, { finish: 'gravel' }) });
    if (h.seed === LEAN) return own([[over(0, 116.8, -.31)]], 113.9);
    if (h.seed === LONG) return own([[flat(113.4)], [flat(113.95), at(1, 10, 113.4)]], 113.4);
    if (h.seed === YARD) return own([[flat(110.95)], [flat(111.55), at(7, 8.6, 110.9)]], 110.95);
    return own([[flat(top)]]);
  }
  switch (h.seed) {
    // A flat roof over the third storey, and two metres behind its edge one more storey that bends with the street.
    case CORNER: return { ...h, floors: 4, lidar: roof(122.9, 126.9, [[flat(122.9)], [flat(126.85), over(0, 125.45, .115), over(3, 125.45, .115), ...[0, 1, 2, 3].map(e => at(e, 2, 122.9))]], { finish: 'limeSmoke' }) };
    case BLUE: return { ...h, floors: 3, lidar: roof(121.2, 123.6, [[over(0, 121.1, .33), over(2, 121.1, .33), over(1, 121.1, .5), over(8, 121.1, .5)], [over(0, 122.15, .2), over(2, 121.1, .33), at(8, 4, 121.2), at(1, 4, 121.2)], [over(5, 120.9, .32), over(0, 121.1, .33), at(4, .3, 121), at(6, .3, 121)]], { finish: 'tile', caps: [stack(620.1, -613.1, 123.9), stack(625.7, -613.1, 123.5)] }) };
    case SAND: return { ...h, floors: 4, lidar: roof(121.3, 123.7, [[over(0, 121.2, .42), over(2, 121.2, .42), over(1, 121.2, .5), over(7, 121.2, .5)], [over(4, 120.3, .35), over(0, 121.2, .42), at(3, .2, 120.5), at(5, .2, 120.5)]], { finish: 'tile', caps: [stack(591.8, -614.5, 124.3, 1, 1.2)] }) };
    case STEPS: return { ...h, floors: 4, lidar: roof(121.1, 123.5, [[over(0, 121, .42), over(2, 121, .42), over(1, 121, .5), over(7, 121, .5)], [over(4, 120.6, .3), over(0, 121, .42), at(3, .2, 120.5), at(5, .2, 120.5)]], { finish: 'tile', caps: [stack(564.1, -612.9, 123.9, .8, .7), stack(554, -611.7, 123.9)] }) };
    case LACE: return { ...h, floors: 3, lidar: roof(119.9, 122.5, [[over(0, 119.8, .42), over(2, 119.8, .42), over(1, 119.8, .5), over(7, 119.8, .5)], [over(4, 120, .35), over(0, 119.8, .42), at(3, .2, 120), at(5, .2, 120)]], { finish: 'tile', caps: [stack(531, -608.9, 123.3, .8, .5), stack(525, -608.3, 122.9, .6, .5)] }) };
    case PINK: return { ...h, floors: 3, lidar: roof(119.6, 122.7, [[over(0, 119.55, .5), over(4, 119.5, .42), over(3, 119.5, .5), over(9, 119.5, .5)], [flat(123.1), over(0, 119.55, .5), at(6, 2.5, 119.5), at(5, .2, 119.5), at(7, .2, 119.5)]], { finish: 'tile' }) };
    case VILLA: return { ...h, outline: r, floors: 2, lidar: roof(118.3, 120.5, [[over(0, 118.35, .42), over(5, 118.4, .32), over(1, 118.35, 1.2), over(8, 118.35, 1.2)]], { finish: 'tile' }) };
    // A shallow trough behind a fringe of tiles
    case GRID: return { ...h, floors: 2, lidar: roof(116.9, 116.9, [[over(0, 116.95, -.1)], [over(2, 116.9, -.1)]], { finish: 'slate' }) };
    case RAIL: return { ...h, floors: 2, lidar: roof(116.9, 119.45, [[over(0, 116.95, .48), over(2, 116.75, .48)]], { finish: 'tile' }) };
    case WEDGE_E: return { ...h, floors: 2, lidar: roof(117.7, 118.8, [[over(0, 117.85, .25), over(2, 116.5, .28)]], { finish: 'tile' }) };
    case WEDGE_W: return { ...h, floors: 2, lidar: roof(116.4, 117.5, [[over(3, 116.45, .085)]], { finish: 'slate' }) };
    case RED: return { ...h, floors: 3, lidar: roof(119.1, 121.7, [[over(0, 119.2, .48), over(2, 118.5, .36), over(5, 118.9, .45)]], { finish: 'tile' }) };
    case BRICK: return { ...h, floors: 4, lidar: roof(121.1, 122.8, [[over(0, 121, .36), over(2, 120.7, .36)], [flat(121.2)]], { finish: 'tile' }) };
  }
  return h;
}

// ---- what fronts are made of ----
const plot = (h: House) => { const r = h.outline!; return { r, L: long(r), c: [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length) as unknown as P }; };
/** An open tray with an iron rail instead of a solid front. */
const railed = (kit: MeshKit, f: Wall, a: number, b: number, y: number, deep: number, slab: string, detail: number, iron = 'iron', high = 1) => { kit.material = slab; f.slab(a, b, y - .18, y, 0, deep); kit.material = iron; rails(f, a + .03, b - .03, y, y + high, deep - .06, detail, .16); };
/** An upright between two loggias, as deep as they are. */
const cheek = (kit: MeshKit, f: Wall, u: number, y0: number, y1: number, deep: number, colour: string, half = .09) => { kit.material = colour; f.slab(u - half, u + half, y0, y1, 0, deep); };
/** A white grid of concrete before the wall. */
const grille = (kit: MeshKit, f: Wall, a: number, b: number, y0: number, y1: number, detail: number, step = .3, by = .05) => { kit.material = 'limeGrey'; f.block(a, b, y0, y1, .01, .02); kit.material = 'ironWhite'; const k = detail > 1 ? step * 3 : step; for (let u = a; u <= b + .01; u += k) f.slab(u - .025, u + .025, y0, y1, by, by + .07); for (let y = y0; y <= y1 + .01; y += k) f.slab(a, b, y - .025, y + .025, by, by + .07); };
/** A window on a face that stands out before the wall. */
const facePane = (kit: MeshKit, f: Wall, a: number, b: number, y0: number, y1: number, by: number, blind = 0) => { const m = (a + b) / 2, y = y1 - (y1 - y0) * blind; kit.material = 'white'; f.block(a - .07, b + .07, y0 - .07, y1 + .07, by, by + .03); if (blind) { kit.material = 'limeCream'; f.block(a, b, y, y1, by + .03, by + .05); } kit.material = 'glass'; if (blind < 1) { f.block(a, m - .03, y0, y, by + .03, by + .05); f.block(m + .03, b, y0, y, by + .03, by + .05); } };
const none = (n: number) => Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, [] as Hole[]]));
type Pairs = (a: number, b: number) => (readonly [number, number])[];
const about = (M: number): Pairs => (a, b) => [[M + a, M + b], [M - b, M - a]];
const both = (at: Pairs, a: number, b: number, draw: (a: number, b: number, k: number) => void) => at(a, b).forEach(([p, q], k) => draw(p, q, k));
/** Windows of both halves, some with the blind half down. */
const row = (at: Pairs, spans: readonly (readonly [number, number])[], y0: number, y1: number, drop = .5): Hole[] => spans.flatMap(([a, b], i) => at(a, b).map(([p, q], k) => (i + k) % 2 ? shut(p, q, y0, y1, drop) : win(p, q, y0, y1)));
/** The back of a block: windows on the long walls, none on the sides, which stand blind to their neighbours. */
const backs = (r: P[], edges: readonly number[], sills: readonly number[]) => ({ ...none(r.length), ...Object.fromEntries(edges.map(e => [e, rear(long(r, e), sills, 3.1)])) });
const hedge = (kit: MeshKit, f: Wall, a: number, b: number, y0: number, y1: number, by0: number, by1: number, detail: number) => { kit.material = 'hedge'; const n = Math.max(1, Math.round((b - a) / .9)); for (let i = 0; i < n; i++) if (detail < 2 || i % 2) f.slab(a + (b - a) * i / n, a + (b - a) * (i + 1) / n + .04, y0, y1 + .14 * Math.sin(i * 1.9), by0, by1); };

// ---- the north side ----
/** Corner block bent round the crossing: balconies with bars in concrete fronts, a café under a dark awning, one more storey set back. */
function corner(h: House): Front {
  const { r, L, c } = plot(h), levels = [114.1, 117.2, 120.15] as const, E = long(r, 3);
  const street = [...levels.flatMap((y, i) => [shut(.7, 2.4, y + 1.25, y + 2.4, .9), win(4, 5.35, y + 1.25, y + 2.4), win(6.5, 7.1, y + .08, y + 2.5, FRENCH), shut(8, 9.6, y + 1.25, y + 2.4, [.4, .7, 1][i]), win(10.4, 11, y + .08, y + 2.5, FRENCH)]), shut(.8, 2.4, 112.4, 113.4), win(4, 5.6, 112.1, 113.25), door(7.05, .42, 111.95, 113.9, 'limeDark'), win(8.5, 9.95, 112.1, 113.25)];
  const east = [...levels.flatMap(y => [win(3.5, 5.2, y + .6, y + 2, TWO), win(6.25, 7, y + .6, y + 2), win(8.15, 9.85, y + .6, y + 2), shut(12.4, 14.15, y + .8, y + 1.95, 1)]), win(3.9, 5.1, 112.3, 113), pane(1.2, 1.1, 112.75, 115)];
  const bend = (l: number) => [...levels.slice(1).map(y => win(.5, l - .5, y + .08, y + 2.4, { frame: 'white', grid: [4, 1] })), pane(l / 2, l / 2 - .2, 112.75, 115.1)];
  return made({ length: L, floor: h.floor, tops: [114, 117.1, 120.05, 122.95], holes: street, more: { ...backs(r, [4, 7, 9, 11], [109.6, 112.4, 115.4, 118.4, 121.2]), 1: bend(long(r, 1)), 2: bend(long(r, 2)), 3: east },
    look: { wall: 'limeFaint', band: 'white', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      coat(kit, f, 'limeBlush', 0, 3.75, 108.6, 122.9, street, .03); coat(kit, side(3), 'limeBlush', 11.3, E, 109, 122.9, east, .03); cheek(kit, f, 3.85, 111.5, 123.1, 1, 'white', .1); cheek(kit, side(3), 11.2, 113.9, 123.1, 1, 'white', .1); cheek(kit, side(3), 2.15, 111.5, 122.95, 1.1, 'white', .18);
      const front = (q: Wall, a: number, b: number, y: number) => { kit.material = 'white'; q.slab(a, b, y - .18, y, 0, 1.05); q.slab(a, b, y, y + .24, .95, 1.05); q.slab(a, b, y + .84, y + .98, .93, 1.07); const n = Math.max(2, Math.round((b - a) / (detail > 1 ? 1.2 : .3))); for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n; q.slab(u - .05, u + .05, y + .24, y + .84, .97, 1.03); } };
      for (const y of levels) { front(f, 3.95, L - .3, y); front(side(3), 2.4, 11.1, y); }
      // The edge of the roof, the awning and the glass of the café, a hedge on a low wall before it
      const run: Run = { kit, detail, back: c }, p0 = f.point(L - .15, 1.05), p3 = side(3).point(2.15, 1.05), pm: P = [660.2, -604.05];
      // The bend itself is one smooth bow: a circle through its two ends and its middle
      const o = ((): P => { const [ax, az] = p0, [bx, bz] = pm, [cx, cz] = p3, d = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz)), A = ax * ax + az * az, Q = bx * bx + bz * bz, C = cx * cx + cz * cz; return [(A * (bz - cz) + Q * (cz - az) + C * (az - bz)) / d, (A * (cx - bx) + Q * (ax - cx) + C * (bx - ax)) / d]; })();
      const R = Math.hypot(pm[0] - o[0], pm[1] - o[1]), t0 = Math.atan2(p0[1] - o[1], p0[0] - o[0]), t3 = Math.atan2(p3[1] - o[1], p3[0] - o[0]), span = Math.atan2(Math.sin(t3 - t0), Math.cos(t3 - t0)), on = (t: number, by = 0): P => [o[0] + (R + by) * Math.cos(t0 + span * t), o[1] + (R + by) * Math.sin(t0 + span * t)];
      const parts = detail > 1 ? 4 : 12, bow = (colour: string, y0: number, y1: number, d0: number, d1: number, by = 0) => { kit.material = colour; for (let i = 0; i < parts; i++) { const q = wallOf(kit, [on(i / parts, by), on((i + 1) / parts, by), c], 0); q.slab(-.01, q.l + .01, y0, y1, d0, d1); } };
      const standing = (t: number, by: number, k: number, y0: number, y1: number) => { const [x, z] = on(t, by), at = (e: number, y: number) => new Vector3(x + k * Math.cos(e), y, z + k * Math.sin(e)); for (let i = 0; i < 8; i++) { const e = Math.PI * i / 4, g = e + Math.PI / 4; kit.quad(at(e, y0), at(g, y0), at(g, y1), at(e, y1), new Vector3(Math.cos(e + .39), 0, Math.sin(e + .39))); } };
      for (const y of levels.slice(1)) {
        bow('white', y - .2, y, -1.5, 0); bow('white', y, y + .72, -.1, 0); bow('iron', y + .94, y + .98, -.07, -.03);
        if (detail < 2) { kit.material = 'iron'; for (let i = 0; i <= 44; i++) standing(i / 44, -.05, .015, y + .72, y + .95); }
      }
      // Pierced blocks hang under each floor and under the roof; two round green columns and a thin wall part the loggias
      for (const top of [117, 119.95, 122.9]) { for (const k of [0, .28, .56]) bow('white', top - .62 + k, top - .56 + k, -.16, -.06); kit.material = 'white'; if (detail < 2) for (let i = 0; i <= 40; i++) standing(i / 40, -.11, .05, top - .6, top); }
      for (const y of levels.slice(1)) { kit.material = 'shutter'; for (const t of [.3, .7]) standing(t, -.24, .13, y, y + 2.75); wall(run, on(.48, -.05), on(.48, -1.5), [y, y], [y + 2.66, y + 2.66], 'white', 'white'); }
      cheek(kit, f, L - .15, 115.6, 122.95, 1.05, 'white');
      // A thin white edge of the roof, a low coping of tiles on it, and the storey set back behind: pink tiles, small panes, a white eave
      bow('white', 122.9, 123.12, -1.5, .06); kit.material = 'white'; f.slab(3.9, L, 122.9, 123.12, -.2, 1.1); side(3).slab(2, 13.3, 122.9, 123.12, -.2, 1.1); kit.material = 'limeRose'; f.slab(3.9, L - .1, 123.12, 123.36, .85, 1); side(3).slab(2.1, 13.3, 123.12, 123.36, .85, 1); bow('limeRose', 123.12, 123.36, -.2, -.05);
      const top = inset(r, r.map((_, i) => i < 4 ? 2 : 0)); for (let e = 0; e < 4; e++) { const q = wallOf(kit, [top[e], top[e + 1], c], 0); kit.material = 'limeRose'; q.slab(0, q.l, 122.9, 125.5, -.02, .07); kit.material = 'white'; q.slab(-.05, q.l + .05, 125.5, 125.72, -.1, .4); const n = Math.max(1, Math.round(q.l / 3.4)); for (let i = 0; i < n; i++) { const u = q.l * (i + .5) / n, k = Math.min(.55, q.l / 2 - .3); kit.material = 'limeFaint'; q.slab(u - k - .07, u + k + .07, 124.2, 124.75, .07, .1); kit.material = 'glass'; q.slab(u - k, u + k, 124.27, 124.68, .1, .11); } }
      bow('sheetTar', 115.4, 115.6, -2.3, 0, .85); bow('sheetTar', 115.02, 115.45, -.1, 0, .85);
      const s = side(2), g = side(3), low = (q: Wall, a: number, b: number, by: number) => { kit.material = 'limeCream'; q.slab(a, b, 111.3, 112.35, by, by + .5); hedge(kit, q, a, b, 112.35, 113.35, by + .02, by + .48, detail); };
      low(s, 2.2, s.l + 1.6, 3); low(g, .9, 5.5, 3); low(side(1), -1.5, side(1).l + .4, 3); kit.material = 'limeAsh'; for (let i = 0; i < 3; i++) s.slab(.7, 2, 112.6 - .3 * (i + 1), 112.6 - .3 * i, 2.2, 2.9 + .35 * i);
      fenced(run, [639.5, -599.3], [650.2, -599.2], [111.3, 111.8], [112.1, 112.3], .6, 'limeRose'); post(run, [639.3, -599.3], 111.3, 112.9, 'limeCream'); post(run, [636.4, -599.2], 111.1, 112.7, 'limeCream'); bridge(run, [651, -599.4], [650.9, -603.2], .7, 111.9, 111.9, 'limeAsh', 'iron');
    } });
}

/** Two halves under one roof, pink and blue inside their loggias, tiled piers between them, a low attic behind the edge of the roof. */
function blue(h: House): Front {
  const { r, L, c } = plot(h), M = L / 2, at = about(M), floors = [114.8, 117.7] as const, deep = .8;
  const holes = [...floors.flatMap(y => [...row(at, [[.7, 2.9]], y + .1, y + 2.15), ...row(at, [[7.1, 9.1], [9.4, 11.3]], y + .1, y + 2.15)]), ...row(at, [[3.6, 5.1]], 112.9, 114, 1), ...row(at, [[6.2, 8.4], [9, 11.1]], 112.9, 114, .8), door(M - .75, .42, 111.95, 113.95, 'limeDark'), door(M + .75, .42, 111.95, 113.95, 'limeDark')];
  return made({ length: L, floor: h.floor, tops: [114.65, 117.55, 121.15], holes, more: backs(r, [2, 5, 7], [109.7, 112.7, 115.7, 118.7]), look: { wall: 'white', band: 'white', wide: .06, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      coat(kit, f, 'limeBlush', 0, M, 114.7, 121.1, holes, .03); coat(kit, f, 'limeIce', M, L, 108.5, 121.1, holes, .03);
      for (const [i, y] of floors.entries()) {
        both(at, 6.25, 12.15, (a, b) => i ? tray(kit, f, a, b, y, y + 1, deep, 'white', detail) : railed(kit, f, a, b, y, deep, 'white', detail));
        both(at, .1, 3.45, (a, b) => i ? railed(kit, f, a, b, y, deep, 'white', detail) : tray(kit, f, a, b, y, y + .95, deep, 'white', detail));
      }
      both(at, 3.4, 6.25, (a, b, k) => { kit.material = k ? 'limeFaint' : 'limeIce'; f.slab(a, b, 114.55, 121.1, 0, deep); for (const [y0, y1] of [[115.85, 116.95], [119, 120.25]]) facePane(kit, f, (a + b) / 2 - .78, (a + b) / 2 + .78, y0, y1, deep, k && y0 < 117 ? 0 : 1); });
      for (const u of [.1, M, L - .1]) cheek(kit, f, u, 114.55, 121.2, deep, 'white'); kit.material = 'white'; f.slab(0, L, 120.95, 121.35, -.2, deep + .05); f.slab(0, L, 114.5, 114.65, 0, deep);
      // The attic and its strips of windows
      kit.material = 'white'; f.slab(4, L - 4, 121.2, 122.4, -.9, -.1); for (const u of [5.2, 8, 10.6, 14, 16.6, 19.2]) { kit.material = 'glass'; f.block(u - .7, u + .7, 121.75, 122.15, -.1, -.07); }
      kit.material = 'limeRose'; f.block(.05, .55, 108.6, 114.5, .03, .07); f.block(L - .55, L - .05, 108.6, 114.5, 0, .07); f.block(.6, M - 1.4, 108.6, 112.15, .03, .06); f.block(M + 1.4, L - .6, 108.6, 112.15, 0, .06);
      const run: Run = { kit, detail, back: c }; fenced(run, [609, -599], [618.6, -599], [110.7, 110.9], [111.5, 111.6], .55, 'white'); leaves(run, [619, -599], [620.6, -599], 110.95, 112.3, 111.1, 'iron'); leaves(run, [622.3, -599], [623.9, -599], 110.95, 112.3, 111.1, 'iron'); wall(run, [620.8, -599], [622.1, -599], [110.9, 110.9], [112.3, 112.3], 'white'); fenced(run, [624.2, -599], [635.4, -598.9], [110.9, 111.2], [111.8, 112], .5, 'white');
      bridge(run, [619.8, -599.2], [621.5, -602.6], .6, 111, 111.9, 'limeAsh', 'iron'); bridge(run, [623.1, -599.2], [623, -602.6], .6, 111, 111.9, 'limeAsh', 'iron');
    } });
}

/** Sand-coloured block: closed trays of balconies the whole width, a tall white frame with strips of glass over the door. */
function sand(h: House): Front {
  const { r, L, c } = plot(h), M = L / 2, at = about(M), floors = [115.25, 118.25] as const, deep = 1.2, spans = [[2.8, 4.4], [6.8, 8.4], [10.6, 12.2]] as const;
  const holes = [...row(at, spans, 116.25, 117.65, 1), ...row(at, spans, 119.25, 120.65), ...row(at, spans, 113.35, 114.6), ...row(at, spans, 110.55, 111.5, 1)];
  return made({ length: L, floor: h.floor, tops: [112.2, 115.1, 118.1, 121.25], holes, more: backs(r, [2, 4, 6], [108.5, 110.7, 113.4, 116.3, 119.3]), look: { wall: 'limeSand', band: 'white', wide: .06, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      for (const y of floors) both(at, 1.7, 12.95, (a, b) => { tray(kit, f, a, b, y, y + 1.1, deep, 'limeSand', detail); });
      both(at, 9.1, 9.3, (a, b) => { kit.material = 'limeFaint'; f.slab(a, b, 115.2, 121.2, 0, deep); }); both(at, 12.75, 12.95, (a, b) => { kit.material = 'limeFaint'; f.slab(a, b, 115.2, 121.2, 0, deep); });
      kit.material = 'limeSand'; f.slab(0, L, 121, 121.4, -.2, deep + .05); f.slab(0, L, 115.05, 115.2, 0, deep); both(at, 12.5, 13, (a, b) => { kit.material = 'stone'; f.block(a, b, 107, 115, 0, .05); });
      // The stair behind white uprights, the frame of the door under it
      kit.material = 'white'; both(at, 1.25, 1.65, (a, b) => f.slab(a, b, 115.2, 121.2, 0, deep + .1)); f.slab(M - 1.65, M + 1.65, 120.8, 121.3, 0, deep + .1); kit.material = 'glass'; f.slab(M - 1.25, M + 1.25, 115.5, 120.8, .6, .65); kit.material = 'white'; for (let i = -1; i < 2; i++) f.slab(M + i * .63 - .07, M + i * .63 + .07, 115.5, 120.8, .65, .8); f.slab(M - 1.25, M + 1.25, 115.2, 115.6, .5, .85); if (detail < 2) for (let y = 116.3; y < 120.7; y += .75) f.slab(M - 1.25, M + 1.25, y, y + .05, .65, .72);
      both(at, 1.15, 1.35, (a, b) => f.slab(a, b, 110.9, 115.05, 0, .25)); f.slab(M - 1.35, M + 1.35, 114.75, 115, 0, .25); kit.material = 'limeDark'; f.block(M - .75, M + .75, 110.95, 113.7, 0, .05); kit.material = 'glass'; for (const e of [-.37, .37]) f.block(M + e - .27, M + e + .27, 111.3, 113.5, .05, .07); kit.material = 'limeCream'; f.block(M - .78, M + .78, 113.75, 114.6, 0, .04);
      // Glass blocks beside the door: pale above, the lowest third dark blue
      both(at, .8, 1.12, (a, b) => { kit.material = 'azulejoBlue'; f.block(a, b, 111.05, 112.2, 0, .04); kit.material = 'azulejoTeal'; f.block(a, b, 112.2, 114.5, 0, .04); kit.material = 'limeAsh'; if (detail < 2) { f.block((a + b) / 2 - .01, (a + b) / 2 + .01, 112.2, 114.5, .04, .05); for (let y = 111.25; y < 114.5; y += .19) f.block(a, b, y - .01, y + .01, .04, .05); } });
      const run: Run = { kit, detail, back: c }; fenced(run, [577.6, -599.8], [589.6, -599.7], [110, 110.3], [111.1, 111.25], .45, 'white', undefined, 'rust'); post(run, [589.8, -599.7], 110.3, 112, 'limeAsh'); leaves(run, [590.05, -599.7], [592.1, -599.7], 110.4, 112, 110.9, 'rust'); post(run, [592.3, -599.7], 110.3, 112, 'limeAsh'); fenced(run, [592.5, -599.7], [604.6, -599.6], [110.3, 110.6], [111.25, 111.4], .45, 'white', undefined, 'rust'); bridge(run, [591.1, -599.8], [591.05, -604.1], .9, 110.5, 110.95, 'limeAsh');
    } });
}

/** Cream block with two flights of steps side by side: pink loggias, white piers with one window on a floor, railed balconies at the ends. */
function steps(h: House): Front {
  const { r, L, c } = plot(h), M = L / 2, at = about(M), floors = [114.85, 117.95] as const, deep = .9;
  const holes = [...floors.flatMap(y => [...row(at, [[1.1, 2.5], [4.3, 6]], y + .1, y + 2.1, .6), ...at(9.9, 11.1).map(([a, b]) => shut(a, b, y + .08, y + 2.15, .55))]), ...row(at, [[2, 3.1], [4.3, 6], [7.2, 8.4], [9.5, 11.2]], 112.8, 113.95, .8), ...row(at, [[3.4, 5.4], [6.6, 8.2], [9, 10.8]], 110.45, 110.95, .2), door(M - .72, .47, 111.8, 113.85, 'timberDark'), door(M + .72, .47, 111.8, 113.85, 'timberDark')];
  return made({ length: L, floor: h.floor, tops: [111.5, 114.65, 117.75, 121.1], holes, more: backs(r, [2, 4, 6], [107.9, 110.3, 112.9, 115.9, 119]), look: { wall: 'limeCream', band: 'white', wide: .06, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      coat(kit, f, 'limeBlush', 0, L, 114.75, 121, holes, .03);
      for (const y of floors) { both(at, .1, 6.4, (a, b) => { tray(kit, f, a, b, y, y + .55, deep, 'limeFaint', detail, .4); }); both(at, 8.7, L / 2 - .1, (a, b) => railed(kit, f, a, b, y, deep, 'limeFaint', detail)); }
      both(at, 6.4, 8.7, (a, b) => { kit.material = 'limeFaint'; f.slab(a, b, 114.65, 121.05, 0, deep); for (const y of floors) facePane(kit, f, (a + b) / 2 - .52, (a + b) / 2 + .52, y + 1.15, y + 2.25, deep, 1); });
      for (const u of [.1, M, L - .1]) cheek(kit, f, u, 114.65, 121.1, deep, 'limeCream'); kit.material = 'limeCream'; f.slab(0, L, 120.85, 121.2, -.2, deep + .1); f.slab(0, L, 114.55, 114.67, 0, deep);
      // Two flights, a white parapet between and beside them
      for (const s of [-1, 1]) { const u = M + s * .72; kit.material = 'limeAsh'; for (let i = 0; i < 8; i++) f.slab(u - .6, u + .6, 109.9, 111.8 - .22 * i, .3 * i, .3 * (i + 1)); kit.material = 'limeFaint'; for (let i = 0; i < 5; i++) f.slab(u + s * .62, u + s * .8, 109.9, 112.5 - .36 * i, .5 * i, .5 * (i + 1)); kit.material = 'timberDark'; f.block(u + s * .62, u + s * .85, 112.3, 113.5, .03, .08); } kit.material = 'limeFaint'; for (let i = 0; i < 5; i++) f.slab(M - .1, M + .1, 109.9, 112.5 - .36 * i, .5 * i, .5 * (i + 1));
      const run: Run = { kit, detail, back: c }; fenced(run, [547.6, -596.6], [557.6, -597.5], [109.6, 109.8], [110.5, 110.7], .5, 'limeFaint'); leaves(run, [557.9, -597.5], [559.3, -597.6], 109.9, 111.3, 110.1, 'iron'); wall(run, [559.4, -597.6], [559.8, -597.7], [109.8, 109.8], [111.4, 111.4], 'limeFaint'); leaves(run, [559.9, -597.7], [561.3, -597.8], 109.9, 111.3, 110.1, 'iron'); fenced(run, [561.6, -597.8], [572.6, -598.8], [109.8, 110.1], [110.8, 111], .5, 'limeFaint');
    } });
}

/** Pale rose half and white half: railed balconies, piers with one window, screens of pierced concrete at either end, strips of windows below. */
function lace(h: House): Front {
  const { r, L, c } = plot(h), M = L / 2, at = about(M), floors = [113.75, 117.05] as const, deep = 1, low = [[1.8, 2.9], [4.5, 5.8], [7.4, 9.1], [9.9, 11.8]] as const;
  const holes = [...floors.flatMap(y => row(at, [[.6, 1.7], [1.9, 3.5], [8.1, 10], [10.3, 12.2]], y + .08, y + 2.2, .6)), ...row(at, low, 111.6, 112.65), door(M - .62, .43, 110.5, 112.6, 'limeDark'), door(M + .62, .43, 110.5, 112.6, 'ironWhite')];
  return made({ length: L, floor: h.floor, tops: [113.4, 116.7, 119.95], holes, more: backs(r, [2, 4, 6], [110.5, 113.7, 117]), look: { wall: 'limeFaint', band: 'white', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      coat(kit, f, 'limeRose', 0, M, 108.2, 119.9, holes, .03); coat(kit, side(7), 'limeRose', 0, side(7).l, 107.5, 119.8, [], .03); both(at, 2.95, 9.85, (a, b) => { kit.material = 'limeGrey'; for (const [p, q] of [[a, a + 1.5], [b - .75, b], [(a + b) / 2 - .75, (a + b) / 2 + .7]]) f.block(p, q, 111.6, 112.65, .03, .045); });
      for (const y of floors) { both(at, .12, 4, (a, b) => railed(kit, f, a, b, y, deep, 'limeFaint', detail)); both(at, 7.45, L / 2 - .15, (a, b) => railed(kit, f, a, b, y, deep, 'limeFaint', detail)); }
      both(at, 4, 7.45, (a, b, k) => { kit.material = k ? 'limeRose' : 'limeFaint'; f.slab(a, b, 113.5, 119.9, 0, deep); for (const y of floors) facePane(kit, f, (a + b) / 2 - .75, (a + b) / 2 + .75, y + 1.1, y + 2.25, deep, k ? 1 : y < 115 ? .7 : 1); });
      cheek(kit, f, M, 113.5, 120, deep, 'limeFaint'); kit.material = 'limeFaint'; f.slab(0, L, 119.7, 120.15, -.2, deep + .1); f.slab(0, L, 113.42, 113.58, 0, deep);
      // Pierced screens at the ends, one balcony closed with glass
      for (const u of [.1, L - .1]) { kit.material = 'limeFaint'; f.slab(u - .08, u + .08, 113.5, 119.9, .04, .16); f.slab(u - .08, u + .08, 113.5, 119.9, deep - .12, deep); const by = detail > 1 ? .9 : .3; for (let y = 113.8; y < 119.8; y += by) f.slab(u - .05, u + .05, y, y + .09, .16, deep - .12); if (detail < 2) for (let d = .36; d < deep - .15; d += .2) f.slab(u - .05, u + .05, 113.5, 119.9, d, d + .05); }
      kit.material = 'glass'; f.slab(M - 3.95, M - .12, 114.8, 116.75, deep - .08, deep - .03); kit.material = 'ironWhite'; for (let i = 0; i <= 5; i++) f.slab(M - 3.97 + .76 * i, M - 3.91 + .76 * i, 114.7, 116.85, deep - .1, deep); for (const y of [114.75, 115.7, 116.75]) f.slab(M - 3.97, M - .1, y - .03, y + .03, deep - .1, deep);
      const run: Run = { kit, detail, back: c }; fenced(run, [514.6, -591.9], [527.4, -593.3], [109, 109.2], [109.9, 110], .5, 'limeFaint'); leaves(run, [527.7, -593.3], [529.9, -593.6], 109.35, 110.9, 109.6, 'iron'); wall(run, [530.2, -593.6], [541.6, -594.8], [109.2, 109.5], [110.3, 110.5], 'limeFaint'); const q = wallOf(kit, [[530.2, -593.6], [541.6, -594.8], c], 0); hedge(kit, q, 1.4, q.l, 110.3, 110.95, -.9, -.25, detail); bridge(run, [528.4, -593.6], [527.9, -597.9], .55, 109.5, 110.45, 'limeAsh'); bridge(run, [529.5, -593.7], [529.3, -598], .55, 109.5, 110.45, 'limeAsh');
    } });
}

/** Block with long closed balconies in rose over the whole middle, its sides standing back with a window on a floor between white bands. */
function pink(h: House): Front {
  const { r, L, c } = plot(h), M = L / 2, at = about(M), floors = [113.1, 116.15] as const, deep = 1.1, spans = [[1.4, 2.6], [4.7, 5.8], [7.8, 9.1]] as const;
  const holes = [...row(at, spans, 114.15, 115.3, .8), ...row(at, spans, 117.2, 118.45, .9), ...row(at, spans, 111.2, 112.35, 1), door(M, .48, 110.05, 112.3, 'limeDark')], wing = (l: number) => [111.2, 114.15, 117.2].map(y => win(l / 2 - .6, l / 2 + .6, y, y + 1.15));
  return made({ length: L, floor: h.floor, tops: [112.9, 116, 119.55], holes, more: { ...backs(r, [4, 6, 8], [111, 114.1, 117.2]), 2: wing(long(r, 2)), 10: wing(long(r, 10)) }, look: { wall: 'limeFaint', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      for (const e of [2, 3, 9, 10]) { const q = side(e); coat(kit, q, 'limeBlush', 0, q.l, 108, 119.5, e === 2 || e === 10 ? wing(q.l) : [], .02); kit.material = 'limeFaint'; for (const y of [113, 116.05]) q.slab(0, q.l, y - .15, y + .12, 0, .14); kit.material = 'stone'; q.slab(0, q.l, 108, 110.1, 0, .06); }
      for (const y of floors) both(at, .1, M - .05, (a, b) => { tray(kit, f, a, b, y, y + .95, deep, 'limeBlush', detail); kit.material = 'limeFaint'; f.slab(a, b, y - .2, y - .02, 0, deep + .04); f.slab(a, b, y + .9, y + 1, deep - .14, deep + .04); });
      for (const u of [.1, M, L - .1]) cheek(kit, f, u, 112.95, 119.5, deep, 'limeFaint'); kit.material = 'limeFaint'; f.slab(-.15, L + .15, 119.25, 119.65, -.2, deep + .15);
      // The porch between two white cheeks, two steps to it, a plinth of broken stone
      for (const u of [M - 1.45, M + 1.45]) cheek(kit, f, u, 109, 112.95, .9, 'white'); kit.material = 'limeAsh'; f.slab(M - 1.4, M + 1.4, 109, 110.03, 0, .9); for (let i = 0; i < 4; i++) f.slab(M - .9, M + .9, 108.7, 109.83 - .22 * i, .9 + .3 * i, 1.2 + .3 * i); kit.material = 'stone'; f.block(0, M - 1.55, 108, 110.15, 0, .05); f.block(M + 1.55, L, 108, 110.15, 0, .05);
      const run: Run = { kit, detail, back: c }; wall(run, [485.2, -589.8], [495.9, -591], [108.5, 108.6], [109.6, 109.75], 'stoneSe'); leaves(run, [496.2, -591], [498.2, -591.2], 108.7, 109.9, 108.9, 'iron'); wall(run, [498.5, -591.3], [510, -592.6], [108.6, 108.9], [109.75, 109.95], 'stoneSe');
    } });
}

// ---- the south side ----
/** Villa behind a tall garden wall and a hedge: a balcony on iron rails before two doors, dark green shutters. */
function villa(h: House): Front {
  const { r, L, c } = plot(h), leaf = { frame: 'white', grid: [2, 2] as const };
  const holes = [win(2.95, 4.2, 115.6, 116.65, leaf), win(7.8, 9.05, 114.68, 116.7, FRENCH), win(10.4, 11.65, 114.68, 116.7, FRENCH), win(2.7, 3.7, 112.6, 114, leaf), win(7.8, 9.05, 112, 113.8, FRENCH)];
  return made({ length: L, floor: h.floor, tops: [114.4, 118.3], holes, more: { ...none(r.length), 1: [win(3, 4.1, 115.6, 116.7, leaf)], 5: rear(long(r, 5), [112.8, 115.5], 3.5), 7: rear(long(r, 7), [112.8, 115.5], 3.5) }, look: { wall: 'limeFaint', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      kit.material = 'shutter'; for (const [a, b, y0, y1] of [[2.95, 4.2, 115.6, 116.65], [7.8, 9.05, 114.68, 116.7], [10.4, 11.65, 114.68, 116.7], [2.7, 3.7, 112.6, 114]]) { const k = (b - a) / 2; f.slab(a - k - .05, a - .05, y0, y1, 0, .06); f.slab(b + .05, Math.min(L, b + k + .05), y0, y1, 0, .06); }
      railed(kit, f, 7, 12.4, 114.6, 1, 'limeFaint', detail); kit.material = 'shutter'; for (const u of [.05, L - .15]) f.slab(u, u + .1, 110.9, 117.8, 0, .1);
      const run: Run = { kit, detail, back: c }, line: P[] = [[595.7, -585.9], [583.2, -585.9], [579.6, -583.3]]; wall(run, line[0], line[1], [110.3, 110.1], [112.75, 112.75], 'limeSand'); wall(run, line[1], line[2], [110.1, 110], [112.75, 112.5], 'limeSand'); 
      // The way in on the left: a wicket, two pairs of wide black leaves, three stone posts
      leaves(run, [595.8, -586.1], [596.9, -586.1], 110.9, 112.5, 111, 'iron'); for (const x of [597.1, 600.8, 604.5]) post(run, [x, -586.1], 110.6, 112.95, 'stone'); for (const x of [597.3, 601]) leaves(run, [x, -586.1], [x + 3.3, -586.1], 110.95, 112.65, 111.6, 'iron');
      // Across the way to the garages the garden of the next house: a low wall and a hedge on it
      for (const [a, b] of [[[614, -581.6], [614, -587]], [[614, -587], [629, -587.3]]] as [P, P][]) { const { q: g } = wall(run, a, b, [110.5, 110.5], [112.95, 112.95], 'limeSand'); hedge(kit, g, 0, g.l, 112.95, 114.15, -.6, .05, detail); }
      const q = wallOf(kit, [line[0], line[1], c], 0); hedge(kit, q, 0, q.l, 111, 114.3, -1.1, -.2, detail);
    } });
}

/** Eastern half of a pair: a fringe of tiles on rafters along the front, panels of the balcony between brick piers, a grid of concrete beside the door. */
function grid(h: House): Front {
  const { r, L, c } = plot(h), deep = 1.2, holes = [win(2.6, 3.4, 114.5, 115.5), shut(4.75, 7.5, 113.4, 115.6, .35), win(7.7, 8.45, 113.4, 115.55, FRENCH), shut(9.3, 11.25, 113.4, 115.6, 1), door(6.6, .52, 110.95, 112.9, 'timberDark'), shut(9.45, 11.2, 111.9, 112.9, .9)];
  return made({ length: L, floor: h.floor, tops: [113.15, 116.9], holes, more: { ...none(r.length), 2: rear(long(r, 2), [111.6, 114.4]), 4: [win(1.3, 2.5, 114.4, 115.5)] }, look: { wall: 'limeCream', band: 'limeAsh', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      kit.material = 'limeAsh'; f.slab(4.35, L, 113.1, 113.3, 0, deep); f.slab(0, L, 116.75, 117, -.1, .2); for (const [a, b] of [[4.45, 6.6], [6.75, 8.95], [9.1, L - .1]]) { kit.material = 'limeCream'; f.slab(a, b, 113.4, 114.25, deep - .08, deep); } for (const u of [4.4, L - .05]) cheek(kit, f, u, 110, 116.2, deep, 'limeFaint', .05); cheek(kit, f, .15, 113.2, 116.2, deep, 'limeFaint', .05);
      // The fringe: tiles falling to the street on a row of rafters
      for (let i = 0; i < 4; i++) { kit.material = 'terracotta'; f.slab(0, L, 116.4 - .1 * i, 116.5 - .1 * i, .35 * i, .35 * (i + 1)); } kit.material = 'limeFaint'; if (detail < 2) for (let u = .2; u < L; u += .55) f.slab(u - .05, u + .05, 115.95, 116.08, 0, deep + .1);
      kit.material = 'gateGreen'; f.slab(0, L, 117, 117.12, -.1, .25); grille(kit, f, 4.5, 6, 111, 112.9, detail); grille(kit, f, 7.2, 8.75, 111.9, 112.9, detail); kit.material = 'terracotta'; f.slab(8.85, 9.3, 110, 113.1, 0, .25); f.slab(11.25, L, 110, 113.1, 0, .25);
      const run: Run = { kit, detail, back: c }, green = (a: P, b: P) => { wall(run, a, b, [109.5, 109.7], [111.2, 111.2], 'limeFaint'); const q = wallOf(kit, [a, b, c], 0); kit.material = 'gateGreen'; const by = detail > 1 ? .5 : .16; for (let u = .05; u < q.l - .1; u += by) q.slab(u, u + by - .03, 111.2, 112.05, -.1, -.06); q.slab(0, q.l, 111.4, 111.46, -.14, -.1); };
      green([548.2, -583.2], [541.6, -582.5]); leaves(run, [541.3, -582.5], [539.8, -582.3], 109.7, 111.7, 109.9, 'gateGreen'); green([539.5, -582.3], [535.9, -581.9]); bridge(run, [540.5, -582.3], [540.4, -579.2], .6, 109.9, 110.9, 'limeAsh');
    } });
}

/** Western half: two white beams the whole width, a white rail between them. */
function rail(h: House): Front {
  const { r, L, c } = plot(h), deep = 1.2, holes = [shut(.5, 2.4, 113.45, 115.65, 1), win(3.2, 3.95, 113.45, 115.65, FRENCH), shut(4.2, 6.95, 113.45, 115.65, .6), win(8.4, 9.3, 114.6, 115.65), shut(.45, 2.3, 111.95, 112.9, 1), door(6.15, .45, 110.95, 112.9, 'timberDark'), win(8.35, 9.1, 111.85, 112.9, TWO)];
  return made({ length: L, floor: h.floor, tops: [113.15, 116.85], holes, more: { ...none(4), 1: [win(7.5, 8.4, 115, 116)], 2: rear(L, [111.6, 114.4]) }, look: { wall: 'limeCream', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      kit.material = 'limeFaint'; f.slab(0, L + .3, 113.05, 113.3, 0, deep); f.slab(0, L + .3, 116.1, 116.35, .9, deep); if (detail < 3) for (const u of [.1, 7.1, L + .2]) { f.slab(u - .07, u + .07, 113.3, 116.1, deep - .14, deep); f.slab(u - .07, u + .07, 116.1, 116.35, 0, .9); } kit.material = 'ironWhite'; rails(f, .1, 7, 113.3, 114.3, deep - .06, detail, .14);
      kit.material = 'terracotta'; f.slab(0, .3, 110, 113.05, 0, .25); kit.material = 'limeFaint'; f.slab(0, L, 116.7, 116.95, -.1, .25); grille(kit, f, 4.5, 5.35, 111.75, 112.9, detail, .22, .1);
      const run: Run = { kit, detail, back: c }; wall(run, [535.7, -581.9], [524.2, -580.5], [109.6, 109.4], [111.2, 111.1], 'limeFaint'); const q = wallOf(kit, [[535.7, -581.9], [524.2, -580.5], c], 0); kit.material = 'limeFaint'; q.slab(0, q.l, 111.45, 111.55, -.2, -.05); for (let u = .1; u < q.l; u += detail > 1 ? 1 : .3) q.slab(u, u + .08, 111.15, 111.45, -.16, -.09);
    } });
}

/** A pair under wedges of dark cladding that widen to the party wall: a balcony in each, a grid of concrete beside the door below. */
const wedge = (east: boolean) => (h: House): Front => {
  const { r, L, c } = plot(h), deep = 1.1, holes = east ? [shut(.8, 2.95, 114.6, 115.7, 1), shut(4.75, 7.9, 113.6, 115.5, .5), win(9.85, 10.5, 114.45, 115.45), win(1, 2.8, 111.9, 112.9), door(6.2, .5, 111.05, 113, 'timberDark')] : [win(1.35, 2.05, 114.45, 115.4), shut(3.95, 6.85, 113.6, 115.4, .4), shut(9.15, 11, 114.5, 115.7, 1), shut(9.15, 11, 111.8, 112.95, 1), door(5.6, .42, 111.05, 113, 'timberDark')];
  return made({ length: L, floor: h.floor, tops: [113.3, 117.5], holes, more: { ...none(r.length), [east ? 3 : 2]: rear(long(r, east ? 3 : 2), [111.6, 114.5]), ...((east ? { 5: [] } : {}) as Record<number, Hole[]>) }, look: { wall: 'limeCream', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      const [a, b, p, q] = east ? [3.95, L, 0, 3.95] : [0, 8.1, 8.1, L], lo = (u: number) => east ? 117.35 - .9 * u / L : 116.45 + .9 * u / L;
      // The box beside the balcony stands out with it, its windows on its face
      kit.material = 'limeCream'; f.slab(p, q, 113.3, lo((p + q) / 2), 0, deep); f.slab(p, p + .15, 110, 113.3, 0, deep); f.slab(q - .15, q, 110, 113.3, 0, deep); for (const [x, y] of east ? [[.9, 2.95]] : [[9, 10.9]]) facePane(kit, f, x, y, 114.55, 115.65, deep, 1);
      kit.material = 'limeFaint'; f.slab(a, b, 113.3, 113.5, 0, deep); f.slab(a, b, 115.95, 116.15, 0, deep); kit.material = 'ironWhite'; rails(f, a + .03, b - .03, 113.5, 114.45, deep - .06, detail, .14); cheek(kit, f, east ? L - .06 : .06, 110, 116.4, deep, 'limeFaint', .06);
      kit.material = 'limeCream'; poly(kit, f, [[0, 116], [L, 116], [L, lo(L)], [0, lo(0)]], deep - .1, deep); kit.material = 'plasterDark'; poly(kit, f, [[0, lo(0)], [L, lo(L)], [L, 117.75], [0, 117.75]], deep - .25, deep + .08); f.slab(0, L, 117.65, 117.75, 0, deep); if (detail < 2) { kit.material = 'limeGrey'; for (let u = .3; u < L; u += .9) f.slab(u, u + .05, lo(u), 117.7, deep + .08, deep + .1); }
      if (east) { grille(kit, f, 8.7, L - .1, 111.1, 113.2, detail); } else { grille(kit, f, .15, 2.2, 111.1, 113.2, detail); grille(kit, f, 6.1, 7.1, 111.1, 113, detail, .24); }
      const run: Run = { kit, detail, back: c }, s = (east ? 5.9 : 5.6), w0 = f.point(s, .1), w1 = f.point(s, 2.6); bridge(run, [w1[0], w1[1]], [w0[0], w0[1]], .7, 110, 110.95, 'limeAsh');
      if (east) { wall(run, [519.6, -578.4], [515.9, -578], [109, 109], [110.5, 110.5], 'limeRose'); leaves(run, [515.7, -578], [513.6, -577.8], 109, 110.5, 110.4, 'ironWhite'); wall(run, [513.4, -577.7], [506.4, -577], [109, 108.9], [110.5, 110.4], 'limeRose'); }
      else { fenced(run, [506.2, -577], [500.7, -576.4], [108.9, 108.8], [110.15, 110.1], .7, 'limeCream', undefined, 'ironWhite'); leaves(run, [500.5, -576.4], [499, -576.2], 108.8, 110.5, 109, 'ironWhite'); fenced(run, [498.8, -576.2], [495.3, -575.8], [108.8, 108.7], [110.15, 110.1], .6, 'limeCream', undefined, 'ironWhite'); }
    } });
};

/** Red house of three storeys: a white upright and white shelves of balconies, tall glazed openings against the brick one. */
function red(h: House): Front {
  const { r, L, c } = plot(h), deep = 1.2, glazed = { frame: 'white', grid: [3, 3] as const }, holes = [shut(1.15, 3.65, 111.5, 112.55, .8), shut(1.15, 3.65, 114.7, 115.75, .8), shut(1.15, 3.65, 117.7, 118.7, .8), shut(4.95, 7.25, 111.5, 112.6, .9), shut(5, 7.25, 114.75, 115.8, .7), win(7.6, 8.45, 113.7, 115.8, { frame: 'white', grid: [1, 3] }), win(9.8, 11.15, 113.7, 116, glazed), shut(5, 7.25, 117.7, 118.7, .7), win(7.6, 8.45, 116.9, 118.8, { frame: 'white', grid: [1, 3] }), win(9.8, 11.15, 116.9, 118.95, glazed), door(9.3, .5, 110.45, 112.6, 'white'), win(10.1, 11.15, 110.5, 112.6, glazed)];
  return made({ length: L, floor: h.floor, tops: [113.3, 116.3, 119.15], holes, more: { ...none(r.length), 2: rear(long(r, 2), [111.6, 114.5, 117.3]), 4: rear(long(r, 4), [111.6, 114.5, 117.3]) }, look: { wall: 'limeCrimson', band: 'white', wide: .14, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      cheek(kit, f, 4.5, 109, 118.9, deep, 'white', .2); kit.material = 'white'; for (const y of [113.5, 116.55]) { f.slab(4.7, L, y - .2, y, 0, deep); f.slab(4.7, L, y + .05, y + .3, deep - .1, deep); f.slab(4.7, L, y + .62, y + .74, deep - .12, deep + .02); for (const u of [4.8, 8.2, L - .1]) f.slab(u - .05, u + .05, y, y + .7, deep - .1, deep - .02); }
      f.slab(0, L, 118.95, 119.25, -.1, deep + .1); f.block(0, L, 109, 110.45, 0, .05); kit.material = 'stone'; f.slab(0, .3, 108.3, 119, 0, .15);
      const run: Run = { kit, detail, back: c }; wall(run, [490.5, -576.8], [482.3, -575.5], [108.4, 108.5], [110.2, 110.2], 'limeFaint'); leaves(run, [482.1, -575.5], [480.3, -575.2], 108.5, 110.1, 108.7, 'ironWhite'); wall(run, [480.1, -575.1], [478.2, -574.8], [108.5, 108.5], [110.3, 110.3], 'limeFaint'); bridge(run, [481.2, -575.4], [480.4, -571.2], .7, 108.9, 110.4, 'limeAsh', 'iron');
    } });
}

/** Brick house one storey taller: closed pale balconies as far as an upright, short white sills before the windows beyond it and under the roof. */
function brick(h: House): Front {
  const { r, L, c } = plot(h), deep = 1.2, dark = { frame: 'plasterDark', grid: [2, 1] as const }, pale = 'limeFaint';
  const holes = [win(4.5, 6.6, 111.5, 112.6), win(8.2, 10.5, 111.5, 112.6), win(8.2, 10.5, 114.7, 115.75), shut(8.2, 10.5, 117.85, 118.8, 1), win(.3, 1.9, 113.3, 115.9, dark), win(3.6, 6.6, 114.5, 115.75, { frame: 'white', grid: [3, 1] }), shut(.5, 1.7, 116.4, 118.6, .8), shut(3.6, 6.6, 117.2, 118.6, .8), door(1.6, 1.2, 110.3, 112.7, 'limeDark')];
  return made({ length: L, floor: h.floor, tops: [112.9, 115.9, 119, 121.05], holes, more: { ...none(r.length), 2: rear(long(r, 2), [111.6, 114.5, 117.4]), 4: rear(long(r, 4), [111.6, 114.5, 117.4]) }, look: { wall: 'brickOrange', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      for (const y of [113, 116.1]) tray(kit, f, .02, 7.1, y, y + 1.2, deep, pale, detail); cheek(kit, f, 7.3, 109, 121.1, deep, pale, .2);
      // The top storey comes forward over the balconies
      kit.material = 'brickOrange'; f.slab(.02, 7.1, 119, 121.1, 0, deep); f.slab(7.5, L, 119, 121.1, 0, .35); for (const [a, b] of [[.7, 1.7], [3.9, 5.9]]) { facePane(kit, f, a, b, 119.95, 120.6, deep); kit.material = pale; f.slab(a - .3, b + .4, 119.25, 119.9, deep, deep + .45); } facePane(kit, f, 8.3, 10.3, 119.95, 120.6, .35);
      kit.material = pale; for (const y of [113.9, 117.1, 119.4]) f.slab(7.95, 10.8, y, y + .55, .35 * +(y > 119), .55 + .35 * +(y > 119)); f.slab(0, L, 121, 121.3, -.1, deep + .25); kit.material = 'stone'; f.slab(L - .3, L, 108, 121, 0, .2); f.block(0, L, 108, 110.35, 0, .04);
      const run: Run = { kit, detail, back: c }; wall(run, [478, -574.8], [476.2, -574.5], [108.4, 108.4], [110.7, 110.7], 'limeCream'); leaves(run, [476, -574.5], [474.5, -574.2], 108.4, 110.2, 108.6, 'plasterDark'); post(run, [474.2, -574.2], 108.4, 110.7, 'limeCream'); fenced(run, [474, -574.1], [466.4, -572.9], [108.4, 108.1], [110.05, 109.9], .65, 'limeCream'); bridge(run, [475.3, -574.4], [476.9, -570.9], .7, 108.7, 110.25, 'limeAsh');
    } });
}

/** A canopy over cars beside the villa: open between its posts, a green rim all round. */
function canopy(h: House): Front {
  const [, , n, floor, top] = SHEDS[h.seed], r = h.outline!, open = (l: number): Hole[] => { const k = Math.max(1, Math.round(l / 3)); return Array.from({ length: k }, (_, i) => pane(l * (i + .5) / k, l / k / 2 - .12, floor + .05, top - .45)); };
  return made({ length: long(r), floor, tops: [top], holes: open(long(r)), more: { ...none(n), 1: open(long(r, 1)) }, look: { wall: 'limeAsh', band: 'limeAsh', wide: .03, frame: 'limeAsh' }, draw: ({ kit, f, side }) => { kit.material = 'gateGreen'; for (let i = 0; i < n; i++) { const q = i ? side(i) : f; q.slab(0, q.l, top - .4, top + .1, -.1, .18); } } });
}
/** A shed under roofs of two heights, or under one slope: plain walls and a rim that follows nothing but its lowest edge. */
function shedFront(h: House): Front {
  const [, , n, floor] = SHEDS[h.seed], r = h.outline!; return made({ length: long(r), floor, tops: [h.lidar!.eaves], holes: [], more: none(n), look: { wall: 'limeAsh', band: 'limeGrey', wide: .04, frame: 'limeGrey' }, draw: ({ kit, f, side, detail }) => { const q = h.seed === LEAN ? side(1) : f, m = q.l / 2; gateOn(kit, q, m - .5, m + .5, h.foot - .3, floor + 2, 'limeSmoke', detail, 0); } });
}

const make: Record<number, (h: House) => Front> = { [CORNER]: corner, [BLUE]: blue, [SAND]: sand, [STEPS]: steps, [LACE]: lace, [PINK]: pink, [VILLA]: villa, [GRID]: grid, [RAIL]: rail, [WEDGE_E]: wedge(true), [WEDGE_W]: wedge(false), [RED]: red, [BRICK]: brick, 1302021606: canopy, [LEAN]: shedFront, [LONG]: shedFront, [YARD]: shedFront };
export function nicolau614(h: House, look: Look): Look {
  const shed = SHEDS[h.seed], draw = make[h.seed] ?? (shed && ((g: House) => garages(g, shed))); if (!draw || h.front || !h.lidar?.compound) return look;
  const p = PLOTS[h.seed] ?? shed, own = h.seed === VILLA ? h.outline?.length === 9 : starts(h.outline, p[0], p[1], p[2]);
  return own ? { ...dress(h, look, draw(h)), seam: undefined, parapet: undefined } : look;
}
