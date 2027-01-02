import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Facade } from '../../src/world3d/landmarks/parts.ts';
import { box, gallery, side } from './canoFronts.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';

// Rua da Volta das Calçadas and the south of Rua Carlos Alberto Pinto de Abreu, 2026 (ticket 516): where each opening is, the balconies,
// steps and gates. Plans, roofs and colours are in scripts/town/voltaCalcadas.mjs. Street View of 2022 to 2026, sizes from the views, +-0.3 m.
// Dossier: dossiers/today/rua-carlos-alberto-pinto-de-abreu/516
type Hole = ReturnType<Look['holes']>[number];
type Kind = 'w' | 'd' | 's' | 'l' | 'b' | 'n' | 'slider';
/** What, from and to along the wall from its left corner, sill and head over the eye of the camera, the colour of a door. */
type Cut = readonly [kind: Kind, a: number, b: number, y0: number, y1: number, colour?: string];
type Draw = (f: Facade, l: number, y: (h: number) => number, detail: number, levels: readonly number[], kit: MeshKit, h: House) => void;
/** `eye`: the height of the camera, m; `k` corrects the height scale of a wall that stands farther back than the plan says. */
type Front = { eye: number; k?: number; /** the rise of flat arches over all openings */ arch?: number; /** a party wall behind: no windows below the ground floor */ noCellar?: true; cuts: Record<number, readonly Cut[]>; draw?: Draw };

const PANE: Record<Kind, Hole['pane']> = { w: 'casement', d: 'door', s: 'casement', l: 'loggia', b: 'plain', n: 'plain', slider: 'casement' };
const each = (us: readonly (readonly [number, number])[], kind: Kind, y0: number, y1: number): Cut[] => us.map(([a, b]) => [kind, a, b, y0, y1]);

/** Steps up to a door from the pavement: the lowest farthest out. */
function steps(f: Facade, a: number, b: number, sill: number, n = 3, finish = 'limeSmoke') {
  f.kit.material = finish;
  for (let i = 0; i < n; i++) box(f, a, b, sill - 3, sill - .02 - .17 * i, 0, .32 * (i + 1));
}
/** A balcony with a closed front, a blue rail over it where `rail` is given. */
function breast(f: Facade, a: number, b: number, y: number, high: number, out: number, finish: string, rail?: string, under = 'limeSmoke') {
  f.kit.material = under; box(f, a, b, y - .18, y, 0, out);
  f.kit.material = finish; box(f, a, b, y, y + high, out - .1, out);
  for (const u of [a, b - .1]) box(f, u, u + .1, y, y + high, 0, out - .1);
  if (!rail) return;
  f.kit.material = rail; box(f, a, b, y + high + .12, y + high + .17, out - .08, out - .02);
  for (let u = a + .05; u < b; u += (b - a - .1) / 3 - .001) f.block(u - .02, u + .02, y + high, y + high + .12, out - .07, out - .03);
}
/** Garage doors of sheet: a leaf in the plane of the wall with upright ribs. */
function gate(f: Facade, a: number, b: number, y0: number, y1: number, finish: string, detail: number) {
  f.kit.material = finish; f.block(a, b, y0, y1, 0, .06);
  if (!detail) for (let u = a + .15; u < b - .1; u += .3) f.block(u, u + .05, y0 + .05, y1 - .05, .06, .085);
}
/** South end of the garage row, 13889. The landing shelters the left gate only.
 * The parked car hides the foot of the stairs. The run is estimated along the white wall. */
function garageEnd(f: Facade, l: number, floor: number, landing: number, detail: number) {
  const { kit } = f, left = -l / 2, turn = left - 2, right = left + 2.85, out = 1.35;
  for (const [a, b] of [[.42, 2.48], [3.25, 5.57]]) {
    // Closed sheet down to the sloping drive, with no pedestrian step in front of it.
    gate(f, left + a, left + b, floor - .4, floor + 2.2, 'doorGreen', detail);
  }
  kit.material = 'white';
  box(f, turn, right, landing - .21, landing, 0, out);
  box(f, turn, left, floor - 1, landing - .21, 0, out);
  const count = 18, run = count * .28, base = floor - .41;
  const at = (i: number) => turn - run + i * .28, rise = (i: number) => base + (landing - base) * i / count;
  box(f, at(0), left, floor - 1.2, landing + .15, -.17, 0);
  for (let i = 0; i < count; i++) {
    kit.material = 'white'; box(f, at(i), at(i + 1), floor - 1.2, rise(i + 1) - .055, 0, out);
    kit.material = 'limeGrey'; box(f, at(i), at(i + 1), rise(i + 1) - .055, rise(i + 1), 0, out);
  }
  kit.material = 'iron';
  const post = (u: number, y: number, d: number) => box(f, u - .022, u + .022, y, y + .95, d - .022, d + .022);
  for (const rail of [.47, .95]) {
    const low = landing + rail - .02;
    box(f, turn, right - .05, low, low + .04, out - .07, out - .03);
    box(f, right - .07, right - .03, low, low + .04, 0, out - .07);
    kit.beam(f.at(at(0), rise(1) + rail, out - .05), f.at(turn, landing + rail, out - .05), .04, .04, v3(0, 1, 0));
  }
  for (let i = 0; i < count; i += 6) post(at(i) + .03, rise(i + 1), out - .05);
  for (let i = 0; i <= 3; i++) post(turn + (right - .05 - turn) * i / 3, landing, out - .05);
  post(right - .05, landing, .05);
}
/** The raised yard before a house: a white wall on the pavement, a fence on it with a gap before the door. */
function yard(f: Facade, a: number, b: number, top: number, out: number, gap: readonly [number, number] | undefined, wall: string, detail: number) {
  f.kit.material = wall; box(f, a, b, top - 4, top + .5, out - .2, out); f.kit.material = 'limeSmoke'; box(f, a, b, top - 4, top, 0, out - .2);
  f.kit.material = 'iron';
  for (const [p, q] of gap ? [[a, gap[0]], [gap[1], b]] : []) {
    for (const v of [.7, 1.35]) f.block(p, q, top + v, top + v + .04, out - .12, out - .08);
    if (!detail) for (let u = p + .06; u < q; u += .14) f.block(u - .012, u + .012, top + .5, top + 1.55, out - .11, out - .09);
  }
}
const white = (f: Facade, spans: readonly (readonly [number, number])[], y0: number, y1: number, finish = 'white', out = .035) => { f.kit.material = finish; for (const [a, b] of spans) f.block(a, b, y0, y1, 0, out); };
/** A coat of another colour on a wall, up to the slopes of the roof or to `top`; `clear`: openings it leaves free, from, to, sill and head. */
function coat(kit: MeshKit, h: House, edge: number, finish: string, clear: readonly (readonly [number, number, number, number])[] = [], top?: number) {
  const o = h.outline!, [x0, z0] = o[0], roof = h.front!.profile!.measured?.roof, a = o[edge], b = o[(edge + 1) % o.length], { f, l } = side(kit, [a, b] as [P, P]);
  const head = (u: number) => { if (top || !roof) return top ?? h.floor; const x = a[0] + (b[0] - a[0]) * u / l - x0, z = a[1] + (b[1] - a[1]) * u / l - z0; return Math.max(...roof.groups.map((g) => Math.min(...g.map((i) => { const [p, q, c] = roof.slopes[i]; return p * x + q * z + c; })))) - .04; };
  const us = [0, l, ...clear.flatMap(([p, q]) => [p, q]), ...Array.from({ length: Math.floor(l / .5) }, (_, i) => (i + 1) * .5)].sort((p, q) => p - q);
  kit.material = finish;
  for (const u of [0, l]) kit.quad(f.at(u - l / 2, h.foot - .2, 0), f.at(u - l / 2, h.foot - .2, .02), f.at(u - l / 2, head(u), .02), f.at(u - l / 2, head(u), 0), f.at(u ? 1 : -1, 0, 0).sub(f.at(0, 0, 0)));
  for (let i = 1; i < us.length; i++) {
    const [u, v] = [us[i - 1], us[i]]; if (v - u < .01) continue;
    let from = h.foot - .2;
    for (const [, , low, high] of clear.filter(([p, q]) => u >= p - .001 && v <= q + .001)) { kit.quad(f.at(u - l / 2, from, .02), f.at(v - l / 2, from, .02), f.at(v - l / 2, low, .02), f.at(u - l / 2, low, .02), f.out); from = high; }
    kit.quad(f.at(u - l / 2, from, .02), f.at(v - l / 2, from, .02), f.at(v - l / 2, head(v), .02), f.at(u - l / 2, head(u), .02), f.out);
  }
}
/** The pale stone of the lower storey of No. 104, free of its openings. */
const stoneFoot = (kit: MeshKit, h: House, cuts: readonly Cut[], y: (v: number) => number) =>
  coat(kit, h, 0, 'stoneAnca', cuts.filter((c) => y(c[3]) < 51.7).map(([, a, b, y0, y1]) => [a - .06, b + .06, y(y0) - .06, y(y1) + .06] as const).sort((p, q) => p[2] - q[2]), 51.72);
const row = (eye: number, cuts: readonly Cut[], n = 3): Front => ({ eye, cuts: { 0: cuts }, draw(f, l, y) { for (const [kind, a, b, y0] of cuts) if (kind === 'd') steps(f, a - .15 - l / 2, b + .15 - l / 2, y(y0), n); } });

/** One of the two parts of the blue house: closed balconies before pairs of windows, a cream strip with narrow lights over the entrance. */
const blue = (balconies: readonly (readonly [number, number])[], strip: readonly [number, number], slabs: readonly number[], more?: (kit: MeshKit, h: House) => void): Draw => (f, l, y, _, __, kit, h) => {
  more?.(kit, h);
  for (const at of slabs) for (const [a, b] of balconies) breast(f, a - l / 2, b - l / 2, y(at), .95, 1, 'limeFaint');
  white(f, [[strip[0] - .25 - l / 2, strip[0] - l / 2], [strip[1] - l / 2, strip[1] + .25 - l / 2]], y(-2.3), y(8.6), 'white', .06);
  white(f, [[-l / 2, strip[0] - .25 - l / 2], [strip[1] + .25 - l / 2, l / 2]], y(slabs[0]) - .2, y(slabs[0]), 'white', .03); kit.material = 'limeSmoke'; box(f, strip[0] - l / 2, strip[1] - l / 2, y(-5), y(-2.17), 0, .5);
};
const PAIR = [[1.86, 3.72], [4.36, 6.61]] as const, NORTH = [[1.46, 3.6], [5.54, 7.7]] as const, SOUTH = [[12.7, 14.8], [16.45, 18.2]] as const;
const COLUMNS = [[2.83, 4.09], [5.66, 7.12], [15.43, 16.86], [20.73, 22.2], [23.52, 24.93]] as const, NARROW = [17.45, 18.8] as const, DOOR = [12.3, 13.72] as const, STAIR = [9.5, 10.55] as const;
const flat = (y0: number, y1: number, door: number): Cut[] => [...each(COLUMNS, 'w', y0, y1), ['n', ...NARROW, y0 + .3, y1], ['n', ...STAIR, y1 - 1.4, y1 - .75], ['s', ...DOOR, door, y1]];
const BRICK = [[8.07, 9.35], [10.38, 11.72]] as const, ROWS = [[1.02, 2.27], [3.7, 5.1], [6.47, 7.9], [9.25, 10.6]] as const, DECKS = [.1, 2.85, 5.6, 8.35];

const FRONTS: Record<number, Front> = {
  1173721807: row(56.2, [['w', 1.5, 2.3, -1.75, -.1], ['d', 3.45, 4.2, -2.4, -.1, 'wine'], ['w', 4.94, 5.73, -1.75, -.1], ['w', 7.31, 8.15, -1.77, -.09], ['d', 9.09, 9.84, -2.33, -.07, 'timberDark'], ['w', 10.76, 11.57, -1.77, -.09]]),
  2093985813: { ...row(57.6, [['w', 1.52, 2.35, -1.55, .05], ['d', 3.5, 4.25, -2.36, .05, 'oxblood'], ['w', 4.98, 5.91, -1.6, .05], ['w', 7.39, 8.35, -1.56, .05], ['d', 9.17, 10.06, -2.26, .08, 'limeCream'], ['w', 10.88, 11.8, -1.55, .05]]) },
  297752087: row(60, [['d', 1.1, 1.85, -3.35, -1.17], ['w', 2.67, 3.85, -2.63, -1.09]]),
  2008203015: row(59.1, [['w', .87, 1.86, -1.09, .28], ['d', 2.72, 3.45, -1.98, .36, 'wine'], ['w', 3.98, 4.82, -1.16, .28]]),
  1620515743: row(60, [['w', .56, 1.42, -1.22, .38], ['d', 1.95, 2.7, -2.2, .36, 'white'], ['w', 3.85, 4.75, -1.22, .38]]),
  1792345498: row(60.8, [['w', 1.3, 2.18, -1.9, -.96], ['d', 2.95, 3.72, -2.7, -1.02, 'timberDark'], ['w', 4.26, 5.25, -1.88, -.95], ['n', 1.25, 2.02, .49, 1.02], ['n', 4.35, 5.12, .49, 1.02]]),
  1783165990: row(61.1, [['w', .92, 1.73, -1.2, -.1], ['d', 2.6, 3.4, -2, -.05, 'timberPale'], ['w', 4.07, 5.05, -1.26, -.1]], 4),
  1840307207: row(62, [['w', .75, 1.69, -1.45, -.3], ['d', 2.65, 3.5, -2.45, -.32, 'white'], ['w', 4.74, 5.63, -1.45, -.3]], 4),
  1855038886: row(62, [['w', .58, 1.49, -1.38, -.27], ['d', 2.23, 3.1, -2.2, -.26, 'timberDark'], ['w', 3.78, 4.95, -1.36, -.26]], 4),
  1312243911: { eye: 63.5, cuts: { 0: [...each(PAIR, 'w', -2.95, -1.65), ['d', 8.4, 9.7, -2.15, .1, 'timberDark'], ...each(PAIR, 's', -1.0, 1.2), ...each(PAIR, 's', 2.35, 4.7), ...each(PAIR, 's', 5.4, 8), ...([1.15, 4.5, 6.8] as const).map((v): Cut => ['n', 8.2, 9.75, v, v + .5])] }, draw: blue([[.9, 6.75]], [7.95, 9.8], [-1.09, 2.24, 5.25]) },
  2061997660: { eye: 64.6, cuts: { 0: [['w', 2.12, 3.87, -2.75, -1.7], ['w', 5.4, 7.4, -2.75, -1.7], ['d', 9.4, 11.2, -2.15, .1, 'timberDark'], ...each([[12.72, 15.1], [16.43, 18.2]], 'w', -2.75, -1.7), ...[...each(NORTH, 's', -1.2, 1), ...each(SOUTH, 's', -1.2, 1)], ...each([...NORTH, ...SOUTH], 's', 2.2, 4.3), ...each([...NORTH, ...SOUTH], 's', 5.4, 7.6), ...([1.15, 4.4, 6.7] as const).map((v): Cut => ['n', 9.2, 11.3, v, v + .5])],
    1: [.1, 3.2, 6.4].map((v): Cut => ['w', 5, 6, v, v + 1.1]) }, draw: blue([[.6, 7.87], [12.45, 18.3]], [8.95, 11.5], [-1.3, 2.1, 5.3], (kit, h) => coat(kit, h, 1, 'white', [.1, 3.2, 6.4].map((v) => [4.85, 6.15, 64.6 + v - .15, 64.6 + v + 1.25] as const))) },
  // No. 141: the long wall stands behind the loggias of the north end; those of the south end are its last bay.
  205712070: { eye: 46.8, noCellar: true, k: 1.08, cuts: { 0: [['n', 1.9, 3.5, -.15, .6], ['l', .3, 3.4, 2.05, 4.4], ['l', .3, 3.4, 5.15, 7.7]],
    2: [['b', 1.35, 3.75, -2.2, .95], ['w', 4.5, 5.65, -.25, .77], ['w', 7.8, 8.95, -.9, .77], ['w', 9.35, 10.55, -.9, .8], ...[2.1, 5].flatMap((v): Cut[] => [['w', 1.55, 2.95, v, v + 1.7], ['w', 5, 6.65, v + .15, v + 2], ['l', 8.45, 11.75, v - .02, v + 2.5]])] },
    draw(f, l, y, detail, _, kit, h) {
      const s = side(kit, [h.outline![2], h.outline![3]] as [P, P]);
      for (const v of [2, 5.08]) for (const [at, a, b] of [[f, .25 - l / 2, 3.45 - l / 2], [s.f, 8.4 - s.l / 2, 11.8 - s.l / 2]] as const) { kit.material = 'white'; box(at, a, b, y(v) - .2, y(v), 0, .35); kit.material = 'blueSteel'; for (const r of [.3, .6, .95]) at.block(a, b, y(v) + r, y(v) + r + .05, .28, .33); }
      if (!detail) { kit.material = 'limeAsh'; for (let u = 1.35 + .3; u < 3.75; u += .3) s.f.block(u - s.l / 2 - .015, u - s.l / 2 + .015, y(-2.2), y(.95), 0, .03); for (let v = -1.9; v < .9; v += .28) s.f.block(1.35 - s.l / 2, 3.75 - s.l / 2, y(v), y(v) + .03, 0, .03); }
    } },
  // No. 159: red tile, white strips from the ground to the eaves behind the openings.
  1058252975: { eye: 48.8, k: 1.1, cuts: { 0: [['d', ...DOOR, -1.01, 1.01, 'white'], ...each(COLUMNS, 'w', -.75, 1), ['n', ...NARROW, .35, 1], ...flat(2.6, 4, 1.95), ...flat(5.75, 7.1, 5.05)] },
    draw(f, l, y, detail, levels, kit, h) {
      for (const edge of [1, 5]) coat(kit, h, edge, 'white');
      const at = (u: number) => u - l / 2, foot = levels[0] - 1.6, strips = [...COLUMNS, NARROW, STAIR, DOOR], top = y(8.55);
      const cuts = FRONTS[1058252975].cuts[0];
      f.kit.material = 'white';
      for (const [a, b] of strips) { // the wall between the openings of one strip
        let from = foot;
        for (const [, , , y0, y1] of cuts.filter((c) => c[1] === a).sort((p, q) => p[3] - q[3])) { if (y(y0) - .1 > from) f.block(at(a - .05), at(b + .05), from, y(y0) - .08, 0, .035); from = y(y1) + .08; }
        f.block(at(a - .05), at(b + .05), from, top, 0, .035);
      }
      for (const [a, b] of [[-.1, 8.2], [19.3, 27.05]]) for (const v of [-1.3, 1.85, 4.95]) gallery(f, at(a), at(b), y(v), true, detail);
      for (const v of [1.85, 4.95]) gallery(f, at(10.95), at(14.45), y(v), true, detail);
      steps(f, at(12.1), at(13.9), y(-1.01), 6);
    } },
  // No. 102: an iron balcony on stone corbels.
  1918475136: { eye: 50.3, cuts: { 0: [['d', 1.07, 1.85, -2.16, .39, 'doorGreen'], ['w', 4.05, 4.93, -1.5, .4], ['w', 5.4, 6.3, -1.5, .4], ['w', 1.3, 2.2, 2.63, 4.5], ['s', 3.38, 4.32, 1.97, 4.5], ['w', 5.45, 6.4, 2.6, 4.5]] },
    draw(f, l, y, detail) { gallery(f, 2.81 - l / 2, 6 - l / 2, y(1.93), false, detail); f.kit.material = 'stone'; for (const u of [3.05, 4.4, 5.75]) box(f, u - .12 - l / 2, u + .12 - l / 2, y(1.4), y(1.78), 0, .6); } },
  // The garage beside No. 102: four white glazed leaves, a terrace on it.
  2072785337: { eye: 50.3, cuts: { 0: [] }, draw(f, l, y, detail, levels) {
    f.kit.material = 'white'; f.block(.2 - l / 2, l / 2 - .2, levels[0], levels[0] + 2.3, 0, .05); f.kit.material = 'glass'; for (let i = 0; i < 4; i++) { const w = (l - .5) / 4, u = .25 - l / 2 + w * i; f.block(u + .07, u + w - .07, levels[0] + .7, levels[0] + 2.15, .05, .06); }
    f.kit.material = 'iron'; for (const v of [.1, .5, .9]) f.block(-l / 2, l / 2, 52.65 + v, 52.65 + v + .04, -.06, -.02);
  } },
  765924120: { eye: 50.6, cuts: { 0: [['w', 1.65, 3.2, -.84, .46], ['w', 5.8, 7.4, -.84, .46], ['w', 1.45, 4.3, 1.75, 4.05], ['w', 5.95, 7.9, 1.75, 4.05]] },
    draw(f, l, y, _, __, kit, h) { stoneFoot(kit, h, FRONTS[765924120].cuts[0], y); f.kit.material = 'azulejoBlue'; for (const u of [1.3, 4.35, 5.8, 7.95]) f.block(u - .14 - l / 2, u - l / 2, y(1.75), y(4.05), 0, .05); } },
  1481287049: { eye: 50.6, cuts: { 0: [['d', .2, 2.9, -2.4, 1.05, 'timberDark'], ['n', 4.1, 6.3, -.93, -.5], ['w', 1.05, 1.95, 1.6, 2.6], ['w', 4.1, 6.4, 1.35, 3.05], ['w', .75, 1.3, 3.7, 6.1], ['w', 1.95, 2.6, 3.7, 6.1], ['w', 4.1, 6.4, 3.65, 6]] },
    draw(f, l, y, _, __, kit, h) { stoneFoot(kit, h, FRONTS[1481287049].cuts[0], y); steps(f, .1 - l / 2, 3 - l / 2, y(-2.4) + .15, 2, 'marble'); } },
  // No. 106: five bays with stone arches, two green doors, an iron balcony over them.
  418012539: { eye: 51.2, arch: .22, cuts: { 0: [...[1.2, 4.27, 10.87, 13.8].map((u): Cut => ['w', u - .6, u + .6, -1.5, .5]), ['d', 6.15, 7.3, -2.45, .5, 'doorGreen'], ['d', 7.65, 9.15, -2.45, .5, 'doorGreen'], ...[1.2, 4.27, 10.87, 13.8].map((u): Cut => ['w', u - .58, u + .58, 3.05, 4.95]), ['s', 7, 8.2, 2.05, 4.9]] },
    draw(f, l, y, detail, levels, kit, h) {
      gallery(f, 6.4 - l / 2, 8.9 - l / 2, y(2.02), false, detail);
      const o = h.outline!, s = side(kit, [o[5], o[0]] as [P, P]); coat(kit, h, 5, 'limeFaint'); kit.material = 'limeSmoke';
      for (const u of [3.2, 7.4]) s.f.block(u - s.l / 2, u + 1.1 - s.l / 2, levels[0] + 1, levels[0] + 2.9, 0, .04); // walled-up windows
    } },
  // No. 112 stands on a raised yard behind a white wall with a spiked fence.
  1632656205: { eye: 54.6, cuts: { 0: [['w', 1.8, 2.7, 2.07, 3.7], ['d', 4.4, 5.3, 1.12, 3.65, 'timberDark'], ['w', 6.6, 7.5, 2.07, 3.7], ['w', 1.85, 2.7, 5.5, 7.3], ['s', 4.4, 5.25, 5, 7.35], ['w', 6.65, 7.5, 5.5, 7.3]] },
    draw(f, l, y, detail) { yard(f, -l / 2, l / 2, 54.7, 2.1, [4.1 - l / 2, 5.6 - l / 2], 'white', detail); steps(f, 4.2 - l / 2, 5.5 - l / 2, y(1.12), 5); gallery(f, 3.2 - l / 2, 5.6 - l / 2, y(4.85), false, detail); } },
  // No. 122: brick over a white garage level, brick balconies with blue rails.
  320698936: { eye: 56.85, cuts: { 0: ROWS.flatMap(([a, b], i) => [...each(BRICK, 'w', a, b), ['s', 2, 4.4, DECKS[i] + .25, b] as Cut]), 2: ROWS.map(([, b], i): Cut => ['s', 1.1, 3.3, DECKS[i] + .25, b]), 4: ROWS.map(([, b], i): Cut => ['s', 1.4, 4.2, DECKS[i] + .25, b]) },
    draw(f, l, y, detail, _, kit, h) {
      const o = h.outline!, wing = [2, 4].map((i) => side(kit, [o[i], o[i + 1]] as [P, P]));
      for (const v of DECKS) { breast(f, .6 - l / 2, 5.9 - l / 2, y(v), .95, 1.3, 'brick', 'blueSteel'); for (const s of wing) breast(s.f, .05 - s.l / 2, s.l / 2 - .05, y(v), .95, 1, 'brick', 'blueSteel'); }
      kit.material = 'blueSteel'; const s = wing[1]; // the lowest balcony of the north wing is glazed
      for (let i = 0; i <= 4; i++) { const u = .1 - s.l / 2 + (s.l - .3) * i / 4; s.f.block(u, u + .1, y(1.05), y(2.5), .9, .98); }
      s.f.block(.05 - s.l / 2, s.l / 2 - .05, y(2.45), y(2.55), .9, .98); kit.material = 'glass'; s.f.block(.2 - s.l / 2, s.l / 2 - .2, y(1.05), y(2.45), .92, .95);
      for (const [a, b] of [[2.61, 4.77], [6.13, 8.94], [10.36, 12.89]]) gate(f, a - l / 2, b - l / 2, y(-2.7), y(-.6), 'doorGreen', detail);
      gate(wing[0].f, .9 - wing[0].l / 2, 3.1 - wing[0].l / 2, y(-2.3), y(-.3), 'doorGreen', detail); gate(s.f, 1.6 - s.l / 2, 4 - s.l / 2, y(-2.3), y(-.2), 'doorGreen', detail);
    } },
  1221290494: { eye: 56.85, cuts: { 0: [] }, draw(f, l, y, detail) { for (const [a, b] of [[.5, 2.9], [3.7, 6]]) gate(f, a - l / 2, b - l / 2, y(-2.9), y(.2), 'doorGreen', detail); } },
  1791215056: { eye: 61.9, cuts: { 0: [] }, draw(f, l, y, detail) { for (const u of [1.8, 4.95, 8.1, 11.25, 14.4]) gate(f, u - 1.25 - l / 2, u + 1.25 - l / 2, y(-3.4), y(-.35), 'doorGreen', detail); } },
  1738182219: { eye: 60.07, cuts: { 0: [['d', .18, 1.07, 2.8, 4.8, 'iron'], ['slider', 3.53, 4.55, 4.02, 4.86]] },
    draw(f, l, _, detail, [floor, landing]) { garageEnd(f, l, floor, landing, detail); } },
  // No. 136, empty: a cream house on a stone foot, two axes of balconies.
  863552602: { eye: 61.2, cuts: { 0: [['w', 1.68, 2.9, 2.6, 3.58], ['w', 4.3, 5.35, 2.6, 3.58], ['w', 6.9, 7.95, 2.6, 3.58], ['w', 1.66, 2.86, 5.6, 6.8], ['s', 4.38, 5.27, 5.3, 6.85], ['s', 6.96, 7.85, 5.3, 6.85], ['w', 1.68, 2.84, 8.8, 10.05], ['s', 4.38, 5.29, 8.7, 10.1], ['s', 6.96, 7.87, 8.7, 10.1]] },
    draw(f, l, y, detail) {
      for (const v of [5.25, 8.65]) for (const u of [4.02, 6.6]) gallery(f, u - l / 2, u + 1.6 - l / 2, y(v), false, detail);
      white(f, [[3.5 - l / 2, 3.8 - l / 2], [8.5 - l / 2, 8.8 - l / 2]], y(1.9), y(10.8), 'white', .06);
      yard(f, -l / 2, l / 2, 60.6, 2.4, undefined, 'stoneOld', detail);
    } },
};

/** A roof on posts with nothing under it: the car shelter 4019 of rusty sheet and the canopy 5957 in the yard of No. 112. */
const SHELTER: Record<number, { finish: string; post: string; planes: readonly { ring: readonly P[]; at: (x: number, z: number) => number }[] }> = {
  1316508466: { finish: 'rust', post: 'iron', planes: [{ ring: [[-883.2, 1115.7], [-884.1, 1120.3], [-879.6, 1121.7], [-876.4, 1123.9], [-876.4, 1129], [-870.5, 1131.7], [-872.3, 1120.3], [-875.9, 1116.2]], at: (x) => 62.1 + .017 * (x + 878) }] },
  993960089: { finish: 'tile', post: 'timber', planes: [
    { ring: [[-865, 1159.5], [-868.2, 1159.1], [-870, 1165.4], [-866.8, 1166.4]], at: (x, z) => 58.8 - .115 * (x + 860.9) - .123 * (z - 1159.5) },
    { ring: [[-860.9, 1159.5], [-860.9, 1155.4], [-864.5, 1155.1], [-864.5, 1159.5]], at: (x) => 59.04 - .37 * (x + 860.9) },
    { ring: [[-864.5, 1159.5], [-864.5, 1155.1], [-866.8, 1155], [-868.6, 1155.9], [-868.2, 1159.1]], at: (x) => 60.37 + .173 * (x + 864.5) }] },
};
export const isShelter = (h: House) => h.front?.from === 2026 && h.seed in SHELTER;
export function shelter(kit: MeshKit, h: House) {
  const { finish, post, planes } = SHELTER[h.seed];
  for (const { ring, at } of planes) {
    const top = ring.map(([x, z]) => v3(x, at(x, z), z)), under = ring.map(([x, z]) => v3(x, at(x, z) - .12, z)), turned = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0;
    if (turned) { top.reverse(); under.reverse(); }
    kit.material = finish; kit.loft(under, top, [true, true]);
    kit.material = post; for (const p of under) kit.beam(v3(p.x, h.foot - .3, p.z), p, .12, .12, v3(1, 0, 0));
  }
}

/**
 * The laser meets cars, bushes and steps before a wall and the land there comes out too high, so openings seen in Street View were left out.
 * Along the walls `edges`, whose openings are all measured, the ground is taken to lie no higher than the floor.
 */
export function openGround(h: House, look: Look, edges: readonly number[]): Look {
  const land = look.land, ring = h.outline; if (!land || !ring) return look;
  const walls = edges.filter((i) => i >= 0 && i < ring.length).map((i) => [ring[i], ring[(i + 1) % ring.length]] as const);
  const by = (x: number, z: number) => walls.some(([p, q]) => { const dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t) < .8; });
  return { ...look, land: (x, z) => by(x, z) ? Math.min(0, land(x, z)) : land(x, z) };
}

export function voltaFront(h: House, look: Look): Look {
  const own = h.front?.from === 2026 && h.outline ? FRONTS[h.seed] : undefined;
  if (!own) return look;
  const y = (v: number) => own.eye + (own.k ?? 1) * v, levels = look.floors.map((_, i) => h.floor + look.floors.slice(0, i).reduce((s, v) => s + v, 0)), paint = look.front;
  const holes = (cuts: readonly Cut[], i: number, l: number): Hole[] => cuts.filter(([, , , a, b]) => { const mid = (y(a) + y(b)) / 2; return mid >= levels[i] !== (i === 0 && mid < levels[0]) && (i === levels.length - 1 || mid < levels[i + 1]); })
    .map(([kind, a, b, y0, y1, colour]) => {
      const low = Math.max(.02, y(y0) - levels[i]), high = Math.min(look.floors[i] - .12, y(y1) - levels[i]);
      if (kind === 'slider') return { u: (a + b) / 2 - l / 2, half: (b - a) / 2, y0: low, y1: high, pane: PANE[kind], grid: [2, 1] as const, sill: true };
      return { u: (a + b) / 2 - l / 2, half: (b - a) / 2, y0: low, y1: high - (own.arch ?? 0), ...(own.arch && { rise: own.arch }), pane: PANE[kind], ...(kind === 'd' && { colour: colour ?? 'white', ...(low > .28 && { raisedEntry: true, surveyedEntry: true }) }), ...((kind === 'w' || kind === 'n') && { sill: true }) };
    }).sort((p, q) => p.u - q.u); // the walls take them from left to right
  return { ...openGround(h, look, Object.keys(own.cuts).map(Number)), ...(own.noCellar && { lowerStoreys: 0 }),
    holes(s, i, l) { const cuts = own.cuts[s.edge ?? (s.first ? 0 : -1)]; return cuts ? holes(cuts, i, l) : look.holes(s, i, l); },
    front(f, at, top, detail) {
      paint?.(f, at, top, detail); const { material } = f.kit;
      own.draw?.(f, Math.hypot(h.outline![1][0] - h.outline![0][0], h.outline![1][1] - h.outline![0][1]), y, detail, at, f.kit, h);
      f.kit.material = material;
    } };
}
