import type { House, P } from './city.ts';
import type { Hole } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { fenced, leaves, made, wall, type Run } from './melo616.ts';
import { bridge, gateOn, win } from './nicolau594.ts';
import { rails } from './bandeira540.ts';
import { bush } from './guarda571.ts';
import { climbing, deck, flight } from './augusto581.ts';
import { bareOf, blind, painter, perch } from './augusto558.ts';
import { box, face, flat, frame, gabled, housed, light, ring, type Wall } from './augustoKit.ts';

// The four blocks of flats of the second part of Rua Augusto Matos (ticket 554; sources in augusto554.ts): the grey one and the white one joined end to end, № 101 with brown balconies, № 90 with terracotta bands.
export const GREY = 1754161722, WHITE = 1204377706, BROWN = 1604380761, BAND = 185721646;
export const BLOCK_PLOTS: Record<number, readonly [number, number, number]> = { [GREY]: [-1230.3, 786, 8], [WHITE]: [-1238.1, 770.9, 8], [BROWN]: [-1259.5, 807.9, 4], [BAND]: [-1260.8, 823.6, 14] };
const F = { grey: frame([-1233.12, 787.54], [-1241.02, 772.54]), white: frame([-1241.02, 772.54], [-1249.22, 757.34]), brown: frame([-1260.37, 807], [-1246.07, 800.72]), band: frame([-1262.47, 822.27], [-1261.41, 818.93]), bandRoof: frame([-1269.4, 825.7], [-1261, 823.6]) };
const PLACED: Record<number, P[]> = {
  [GREY]: ring(F.grey, [[1.67, 0], [17.95, 0], [17.95, 12.4], [6, 12.4], [6, 13.6], [-.6, 13.6], [-.6, 6.1], [1.67, 6.1]]),
  [WHITE]: box(F.white, 1, 16.5, 0, 12.4),
  [BROWN]: box(F.brown, 0, 15.9, 0, 11.8),
  [BAND]: ring(F.band, [[0, 0], [3.45, 0], [3.45, 3.6], [7.2, 3.6], [7.2, 7], [8.7, 7], [8.7, 11.4], [7.5, 11.4], [7.5, 13.7], [-5, 13.7], [-5, 7], [-3.7, 7], [-3.7, 3.6], [0, 3.6]]),
};
const S = { grey: [F.grey.plane(107.165, 0, .247), F.grey.plane(110.52, 0, -.289)], white: [F.white.plane(106.62, 0, .255), F.white.plane(110.19, 0, -.286)], band: [F.bandRoof.plane(112.2, -.269, .177), F.bandRoof.plane(113.91, .263, -.174)] };
const GROUND: Record<number, number[]> = {
  185721646: [97.69, 97.37, 96.95, 96.61, 96.13, 96.03, 94.83, 94.97, 94.3, 95.67, 96.94, 96.86, 97.51, 97.26],
  1204377706: [91.55, 90.12, 89.09, 91.09],
  1604380761: [95.67, 95.49, 92.95, 92.68],
  1754161722: [93.75, 91.55, 91.08, 93.01, 93, 94.24, 94.29, 93.86],
};

export function blockHouse(h: House): House {
  const r = PLACED[h.seed], g = (y: number) => GROUND[h.seed] ?? r.map(() => y);
  if (h.seed === GREY) return housed(h, r, 91.6, 5, g(92.5), 106.6, 108.75, [S.grey], { finish: 'tile' });
  if (h.seed === WHITE) return housed(h, r, 90.2, 5, g(90.2), 106.5, 108.3, [S.white], { finish: 'tile' });
  if (h.seed === BROWN) return housed(h, r, 96.8, 4, g(96.5), 107.7, 108.15, [[F.brown.plane(107.71, 0, .043), F.brown.plane(108.48, 0, -.055)]], { finish: 'red' });
  const own = housed(h, r, 95.4, 5, g(98), 110.4, 113, [S.band], { finish: 'tile' }); return { ...own, lidar: { ...own.lidar!, openingEaves: 110.6 } };
}

/** A square pier of the garden walls under a flat coping. */
export const pier = ({ kit }: Run, [x, z]: P, foot: number, top: number, colour: string, half = .2, cope = colour) => { const q = face(kit, [x - half, z], [x + half, z]); kit.material = colour; q.slab(0, 2 * half, foot, top - .06, -half, half); kit.material = cope; q.slab(-.03, 2 * half + .03, top - .06, top, -half - .03, half + .03); };
/** A balcony whose front is concrete in some parts and bars in others: `solid` are the concrete ones. */
const mixed = (kit: MeshKit, q: Wall, u0: number, u1: number, y: number, deep: number, solid: readonly (readonly [number, number])[], colour: string, iron: string, detail: number, high = .95, edge = colour, ends: readonly [boolean, boolean] = [true, true]) => {
  kit.material = edge; q.slab(u0, u1, y - .25, y, 0, deep); kit.material = colour; for (const [a, b] of solid) q.slab(a, b, y, y + high, deep - .1, deep);
  kit.material = iron; let at = u0; for (const [a, b] of [...solid, [u1, u1] as const]) { if (a > at + .1) rails(q, at + .03, a - .03, y, y + high, deep - .05, detail, .17); at = Math.max(at, b); }
  if (detail < 2) for (const [u, yes] of [[u0 + .05, ends[0]], [u1 - .05, ends[1]]] as const) if (yes) { const s = face(kit, q.point(u, .02), q.point(u, deep - .06)); kit.material = iron; rails(s, 0, s.l, y, y + high, 0, detail, .2); }
};
/** Plain chimneys with flat lids where the laser has them. */
const chimneys = (kit: MeshKit, list: readonly (readonly [number, number, number])[]) => { for (const [x, z, top] of list) { const q = face(kit, [x + .25, z + .48], [x - .25, z - .48]); kit.material = 'limeCream'; q.slab(0, q.l, top - 2, top, -.32, .32); kit.material = 'limeDark'; q.slab(-.08, q.l + .08, top, top + .08, -.4, .4); } };
/** A glazed loggia: a solid front, panes in white over it, a lid. */
const glazed = (kit: MeshKit, q: Wall, u0: number, u1: number, y: number, top: number, deep: number, colour: string, detail: number, panes = 4) => {
  kit.material = colour; q.slab(u0, u1, y - .2, y + .95, 0, deep); q.slab(u0, u1, top, top + .1, 0, deep); kit.material = 'glass'; q.slab(u0 + .04, u1 - .04, y + .95, top, .05, deep - .05);
  kit.material = 'white'; if (detail < 2) for (let i = 0; i <= panes; i++) { const u = u0 + (u1 - u0 - .07) * i / panes; q.slab(u, u + .07, y + .95, top, deep - .06, deep); } q.slab(u0, u1, y + .95, y + 1.01, deep - .06, deep + .01); q.slab(u0, u1, top - .06, top, deep - .06, deep + .01);
};
/** Fields of a darker render between the windows of a column. */
const column = (kit: MeshKit, q: Wall, colour: string, u0: number, u1: number, y0: number, y1: number, rows: readonly (readonly [number, number])[]) => { kit.material = colour; let y = y0; for (const [a, b] of [...rows, [y1, y1] as const]) { if (a - y > .05) q.block(u0, u1, y, a, 0, .02); y = b; } };

/** Grey block: fields of dark render between the windows, concrete balconies round its southern corner, two garages at the other end. */
function grey(h: House): Front {
  const r = h.outline!, A = F.grey, FL = [94.5, 97.3, 100.1, 102.95], rows = [[95.45, 96.5], [98.4, 99.3], [101.25, 102.2], [104.15, 104.95]] as const, slots = [[97.85, 98.3], [100.6, 101.02], [103.45, 103.87], [105.9, 106.2]] as const, holes: Hole[] = [], south: Hole[] = [];
  rows.forEach(([a, b], i) => { holes.push(blind(4.28, 5.6, a, b, [1, .3, 1, 1][i]), blind(9.75, 11.05, a, b, [1, 1, .5, .9][i])); for (const [u0, u1] of [[.8, 2.25], [12.9, 14.2]]) holes.push(blind(u0, u1, FL[i] + .05, b, [1, .8, .9, 1][i])); south.push(blind(.25, 1.75, a, b, [.9, .1, .7, 1][i]), blind(3.45, 4.95, FL[i] + .05, b, [1, .6, 1, .95][i])); });
  slots.forEach(([a, b]) => { for (const u of [6.7, 8.02]) holes.push(win(u, u + .62, a, b, { frame: 'limeCream', grid: [1, 1] })); });
  const yard = (l: number, step: number) => FL.flatMap((y, i) => Array.from({ length: Math.floor(l / step) }, (_, k) => blind(step * k + .9, step * k + 2.2, y + .95, rows[i][1], (k * .37 + i * .23) % 1)));
  return made({ length: 16.28, floor: h.floor, tops: [94.35, 97.2, 100, 102.9, 106.6], holes, more: { ...bareOf(r), 2: yard(11.95, 3.9), 4: [], 5: FL.map((y, i) => blind(3.6, 4.5, y + .95, rows[i][1], .8)), 7: [...south, win(.95, 2.05, 106.35, 107.3)] }, look: { wall: 'limeGrey', band: 'limeGrey', wide: .04, frame: 'white', stripTop: 105 },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1245, 785] }, s = side(7), e5 = side(5), e4 = side(4), dark = 'limeSmoke', con = 'limeSmoke';
      column(kit, f, dark, 4.2, 5.68, 94.6, 104.15, rows); column(kit, f, dark, 9.67, 11.13, 94.3, 104.15, rows); for (const u of [6.5, 7.9]) column(kit, f, dark, u, u + .95, 95.7, 105, slots.slice(0, 3)); column(kit, s, dark, .17, 1.83, 93.4, 104.15, rows); on(con); f.block(0, 16.28, 105.1, 106.95, 0, .025); for (const y of [97.2, 100, 102.9]) { e5.block(0, e5.l, y - .03, y + .03, 0, .02); }
      // Balconies: three at the corner of the street and the yard, four beside the white block
      for (const [i, y] of FL.entries()) {
        mixed(kit, f, -1.3, 3.35, y, 1.3, [[.55, 2.55]], con, 'white', detail, .95, con, [false, true]); mixed(kit, s, .1, s.l + 1.3, y, 1.3, [[3.1, s.l + .9]], con, 'white', detail, .95, con, [true, false]);
        mixed(kit, f, 11.5, 15.7, y, 1.25, [[13.3, 15.7]], con, 'limeCream', detail, .95, con);
        glazed(kit, e4, .1, e4.l, y, y + 2.45, .9, 'limeDark', detail, 6); glazed(kit, e5, 0, 2.2, y, y + 2.45, .35, 'limeDark', detail, 2);
      }
      // Entrance of glass in white, two grey shutters
      light(kit, f, 6.6, 8.75, 92.5, 95, 0, detail, 'white', -.02, 3); on('white'); f.block(6.6, 8.75, 93.95, 94.03, .03, .07); gateOn(kit, f, 9.75, 12.2, 91.3, 93.9, 'limeSteel', detail, .01); gateOn(kit, f, 12.85, 15.35, 91.3, 93.9, 'limeSteel', detail, .01);
      gabled(kit, A, S.grey[0], S.grey[1], { u0: 1.67, u1: 17.95, deep: 12.4, ridge: 6.26, out: .8, rear: 0, lap: .5, end: 0 }, 'tile', 'limeDark', 'limeFaint'); deck(kit, S.grey[1], ring(A, [[-1.05, 6.1], [-.6, 6.1], [-.6, 14.2], [-1.05, 14.2]]), 'tile', 'limeDark', 'limeFaint'); deck(kit, S.grey[1], ring(A, [[-.6, 13.6], [6.4, 13.6], [6.4, 14.2], [-.6, 14.2]]), 'tile', 'limeDark', 'limeFaint'); deck(kit, S.grey[1], ring(A, [[6.4, 12.4], [17.95, 12.4], [17.95, 13], [6.4, 13]]), 'tile', 'limeDark', 'limeFaint');
      chimneys(kit, [[-1243.5, 783.3, 109.35], [-1243.2, 785, 109.35], [-1242.6, 790, 109.1]]);
      for (const u of [3.6, 11.3]) { on(con); f.slab(u, u + .1, 92.6, 106.4, .02, .12); }
      // The hedge and the low wall of the garden on the street
      const line: P[] = [[-1226.6, 788.6], [-1228.7, 783.4], [-1230.7, 778.3]]; for (let i = 0; i < 2; i++) { wall(run, line[i], line[i + 1], [93.2, 92.6], [i ? 94.35 : 94.8, i ? 93.95 : 94.35], 'limeDark', 'limeDark'); if (detail < 2) for (let k = 0; k < 4; k++) { const t = (k + .5) / 4; bush(kit, line[i][0] + (line[i + 1][0] - line[i][0]) * t - 1, line[i][1] + (line[i + 1][1] - line[i][1]) * t, 93.4 - .5 * i, 1, 1.9 + .5 * (k % 2)); } }
      if (!detail) { on('limeCream'); f.slab(11.6, 13.2, 94.6, 95.4, 1.19, 1.21); }
      if (detail < 2) for (const [u, v, a, y] of [[.2, -2.2, 1.1, 2.2], [3.6, -2.4, 1.2, 2.4], [7.2, -3.2, 1, 3.4], [-2.6, 1.5, 1.2, 2.3], [-3, 4.6, 1.3, 2.6]] as const) bush(kit, ...A.at(u + 1.67, v), 93.2, a, y);
    } });
}

/** White block with grey fields, eight balconies of black wrought iron, an entrance in a niche under them. */
function white(h: House): Front {
  const A = F.white, FL = [93.6, 96.4, 99.2, 102], rows = [[94.6, 95.6], [97.45, 98.45], [100.3, 101.25], [103.15, 104.1]] as const, holes: Hole[] = [];
  rows.forEach(([a, b], i) => { holes.push(blind(.45, 1.95, a, b, [.45, .6, .7, 1][i]), blind(6.77, 8.15, a, b, [0, .6, .1, .3][i]), blind(13.05, 14.35, a, b, [.6, 1, 1, .8][i]), blind(3.58, 5.1, FL[i] + .05, FL[i] + 2.1, [.25, .1, .2, .9][i]), blind(9.9, 11.4, FL[i] + .05, FL[i] + 2.1, [1, .9, .2, .6][i])); });
  const niche: Hole = { u: 7.35, half: 1.15, y0: 90.35, y1: 93.05, pane: 'dark', own: true, recess: 1.1 } as Hole; holes.push(blind(.25, 2.2, 91.2, 92.75, 1), niche, blind(9.96, 11.05, 90.35, 92.5, .1), blind(13.15, 14.35, 91.4, 92.5, .5));
  const back = FL.flatMap((y, i) => [1.2, 4.4, 8.2, 12].map((u, k) => blind(u, u + 1.4, y + .95, rows[i][1], (k * .31 + i * .27) % 1))), end = FL.flatMap(y => [win(3.2, 4.1, y + 1, y + 1.9), win(8.6, 9.8, y + .95, y + 2)]);
  return made({ length: 15.5, floor: h.floor, tops: [93.3, 96.25, 99.05, 101.9, 106.5], holes, more: { ...bareOf(h.outline!), 1: end, 2: back }, look: { wall: 'limeOld', band: 'limeOld', wide: .04, frame: 'white', stripTop: 104.2 },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1252, 768] }, n = side(1), b = side(2), g = 'limeGrey';
      for (const [u0, u1] of [[.4, 2], [6.7, 8.22], [13, 14.42]]) column(kit, f, g, u0, u1, 93.5, 103.15, rows); on(g); f.block(0, 15.5, 104.25, 106.55, 0, .025); on('slateDark'); for (const [a, c] of [[0, 3.2], [5.45, 6.15], [8.55, 9.9], [11.1, 15.5]]) f.block(a, c, 89.6, 90.95, 0, .03);
      gateOn(kit, f, 3.25, 5.4, 90, 92.8, 'white', detail, .01);
      { const d = detail ? -.05 : 1; on('white'); if (!detail) f.slab(6.2, 8.5, 90.35, 93.05, -1.12, -1.06); light(kit, f, 6.5, 7.9, 90.4, 92.9, 0, detail, 'white', d, 3); on('white'); f.slab(6.15, 8.55, 93.05, 93.2, 0, .9); }
      for (const y of FL) for (const [a, c] of [[2.34, 5.95], [7.95, 12.45]]) { on('limeOld'); f.slab(a, c, y - .25, y, 0, 1.2); perch(kit, f, a, c, y, y, 1.2, 'limeOld', .88, 'iron', detail, .17); if (!detail) { on('hedge'); for (let u = a + .3, i = 0; u < c - .5; u += .8, i++) if ((i + Math.round(y)) % 3) f.slab(u, u + .35, y, y + .35 + .2 * (i % 2), .85, 1.1); } }
      on('iron'); rails(f, 9.8, 11.2, 90.4, 91.2, .3, detail, .13); on('limeDark'); for (const u of [.04, 15.36]) f.slab(u, u + .1, 90.5, 106.2, .03, .13);
      for (const y of FL) glazed(kit, b, 5.9, 7.9, y, y + 2.4, .8, 'limeAsh', detail, 3);
      gabled(kit, A, S.white[0], S.white[1], { u0: 1, u1: 16.5, deep: 12.4, ridge: 6.6, out: .75, rear: .7, lap: 0, end: .5 }, 'tile', 'limeDark', 'limeFaint'); void n;
      chimneys(kit, [[-1253.5, 767.3, 109.2], [-1251.8, 770.4, 109.6], [-1246.4, 775.2, 109.2]]);
      // Forecourt: a grey wall along the pavement and between it and the drive of the garages, iron by the entrance
      const c = 'limeDark'; wall(run, A.at(.7, -.1), A.at(.5, -5.6), [90.5, 90.5], [93.05, 92.8], c, c); wall(run, A.at(.5, -5.6), A.at(9.6, -6.6), [90.3, 89.2], [92.8, 92], c, c); wall(run, A.at(11.6, -6.6), A.at(16.4, -6.4), [89.2, 88.4], [91.7, 91.1], c, c); { const q = face(kit, A.at(9.4, -2.6), A.at(12.6, -2.8)); on('limeSteel'); rails(q, 0, q.l, 90.3, 91.25, 0, detail, .17); } bridge(run, A.at(10.6, -6.7), A.at(7.4, -.1), .8, 90.15, 90.4, 'limeAsh');
      if (detail < 2) for (const [u, v, a, y] of [[9.6, -1, .5, 1.1], [13.8, -2.4, .8, 1.3]] as const) bush(kit, ...A.at(u, v), 90, a, y);
    } });
}

/** № 101: cream between brown bands, balconies of rough brown render as wide as the middle of the front, a heavy rim of concrete for a roof. */
function brown(h: House): Front {
  const FL = [99.4, 102.25, 105.05], rows = [[97.6, 98.7], [100.5, 101.55], [103.4, 104.45], [106.25, 107.25]] as const, holes: Hole[] = [], band = 'oxblood', rough = 'oxblood';
  rows.forEach(([a, b], i) => { holes.push(blind(.95, 2.75, a, b, [1, .98, .9, .9][i]), blind(13.58, 14.95, a, b, [1, .75, .6, .95][i])); const y = i ? FL[i - 1] : 96.95; for (const [k, u0, u1] of [[0, 4.25, 6], [1, 10.68, 12.05], ...(i ? [[2, 7.7, 9.2]] : [])]) holes.push(blind(u0, u1, y + .05, b, [[1, .4, 1, .3], [1, .05, .5, .6], [0, .1, .55, .3]][k][i])); });
  holes.push(win(7.5, 9.2, 96.9, 98.75, { frame: 'white', grid: [3, 2] }));
  const ends = rows.flatMap(([a, b]) => [win(2.6, 3.3, a + .1, b - .1), win(7.6, 8.9, a, b)]), back = rows.flatMap(([a, b], i) => [1.2, 4.6, 8.2, 12.6].map((u, k) => blind(u, u + 1.5, a, b, (k * .33 + i * .29) % 1)));
  return made({ length: 15.9, floor: h.floor, tops: [99.3, 102.2, 105, 107.6], holes, more: { ...bareOf(h.outline!), 1: ends, 2: back, 3: ends }, look: { wall: 'limeFaint', band: 'limeFaint', wide: .04, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1256, 798] }, C = F.brown;
      for (const y of [99.15, 102.1, 104.8]) { on(band); f.block(.5, 3.2, y, y + .34, 0, .03); f.block(13.45, 15.45, y, y + .34, 0, .03); for (const e of [1, 3]) { const q = side(e); q.block(.4, q.l - .4, y, y + .34, 0, .03); } }
      on(band); for (const [a, c] of [[0, .5], [15.45, 15.9]]) f.block(a, c, 96.2, 107.7, 0, .04); for (const e of [1, 3]) { const q = side(e); q.block(0, .4, 96, 107.7, 0, .04); q.block(q.l - .4, q.l, 96, 107.7, 0, .04); }
      for (const y of FL) { on(rough); f.slab(3.25, 13.4, y - .2, y, 0, 1.3); for (const [a, c, up] of [[3.25, 6.75, .5], [6.75, 10.2, .95], [10.2, 13.4, .5]]) { on(rough); f.slab(a, c, y - .2, y + up, 1.18, 1.3); if (up < .9) { on('white'); rails(f, a + .04, c - .04, y + up, y + .95, 1.24, detail, .16); } } on(rough); for (const u of [3.25, 13.28]) f.slab(u, u + .12, y, y + .5, 0, 1.18); on('limeFaint'); for (const u of [6.7, 10.15]) f.slab(u, u + .1, y, y + 2.55, 0, .75);
        if (!detail) { on('hedge'); for (let u = 3.5, i = 0; u < 13; u += .7, i++) if (i % 3 !== 1) f.slab(u, u + .4, y + .5, y + .85 + .25 * (i % 2), .9, 1.15); } }
      // Rim of bare concrete, forward over the balconies
      on('limeDark'); f.slab(3.2, 13.45, 107.5, 108.75, 0, 1.35); for (const [a, c] of [[-.12, 3.2], [13.45, 16.02]]) f.slab(a, c, 107.65, 108.5, -.15, .14); for (const e of [1, 2, 3]) { const q = side(e); q.slab(-.12, q.l + .12, 107.65, 108.5, -.15, .14); } on('limeSmoke'); f.slab(3.2, 13.45, 108.75, 108.8, -.1, 1.4);
      on('limeFaint'); for (const u of [3.05, 13.5]) f.slab(u, u + .1, 96.8, 107.5, .02, .12); for (const [u, v] of [[5.6, 6.2], [7.2, 4.6], [8.4, 8.6]] as const) { const q = face(kit, C.at(u - .4, v), C.at(u + .4, v)); on('white'); q.slab(0, .8, 107.9, 108.9, -.3, .3); }
      perch(kit, f, 3.25, 7.2, 96.95, 96.95, 1.5, 'limeAsh', .6, 'white', detail, .16);
      // Brown wall on the pavement, the white wings of the steps
      const w = 'oxblood'; for (const [a, b, x, y] of [[[-1261.6, 815.2], [-1254.9, 812.3], 98.9, 98.8], [[-1254.9, 812.3], [-1250.7, 809.2], 98.8, 98.6], [[-1248.5, 807.5], [-1242.9, 804.4], 98.4, 98.3]] as const) wall(run, a as unknown as P, b as unknown as P, [96.6, 96.6], [x, y], w, w);
      bridge(run, [-1249.6, 808.4], C.at(8.35, -.1), .9, 97.35, 96.9, 'limeTan'); for (const k of [-1, 1]) { const a = C.at(8.35 + k * 1.15, -.9); wall(run, [-1249.6 + k * 1.05, 808.4 - k * .8], a, [96.5, 96.5], [98.3, 97.5], 'white', 'white'); }
      if (detail < 2) for (const [u, v, a, y] of [[1, -1.8, 1.2, 1.4], [3, -2.4, .9, 1.1], [12.8, -1.6, .7, 1.6], [14.4, -1.5, .8, 1.4], [11, -1.6, .5, 1.6]] as const) bush(kit, ...C.at(u, v), 96.8, a, y);
    } });
}

/** № 90: cream with bands of terracotta, a glazed stair in a tower towards the street, a corner opened for the entrance, a storey more on the garden side. */
function band(h: House): Front {
  const r = h.outline!, T = F.band, rows = [[103.1, 104.12], [105.95, 106.97], [108.8, 109.82]] as const, strips = { frame: 'limeSand', grid: [9, 1] as const }, tall = [[98.45, 100.4], [101.85, 103.6], [104.7, 106.5], [107.55, 109.3]] as const, west = [[99.35, 100.4], [102.4, 103.65], [105.2, 106.5], [108.1, 109.35]] as const;
  const porch: Hole = { u: 1.9, half: 1.65, y0: 98.75, y1: 101.1, pane: 'dark', own: true, recess: 2 } as Hole;
  const tower = [win(.33, 3.13, 101.85, 102.95, strips), win(.33, 3.13, 104.7, 105.68, strips), win(.33, 3.13, 107.65, 108.55, strips)], back = [...west, [96.4, 97.5]].flatMap(([a, b], i) => [1.4, 5.4, 9.4].map((u, k) => blind(u, u + 1.5, a, b, (k * .35 + i * .21) % 1)));
  return made({ length: 3.45, floor: h.floor, tops: [98.1, 101.3, 104.25, 107.15, 110.4], holes: tower, more: { ...bareOf(r), 2: rows.map(([a, b], i) => blind(1.62, 3, a, b, [.6, .9, 1][i])), 8: back, 9: [...tall.map(([a, b], i) => blind(1.05, 2.45, a, b, [.55, .5, .5, .1][i])), ...west.map(([a, b], i) => blind(4.1, 5.5, a, b, [.35, 1, 1, .9][i]))], 12: [porch, ...rows.map(([a, b], i) => blind(1.1, 2.5, a, b, [.8, .6, .6][i]))] },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .04, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const on = painter(kit), run: Run = { kit, detail, back: [-1266, 818] }, t = 'limeTerra';
      for (let e = 1; e < 14; e++) { const q = side(e); on(t); if (![1, 13].includes(e)) q.block(0, q.l, 101.25, 101.72, 0, .03); if (![1, 13].includes(e) && !tallEnd(e)) q.block(0, q.l, 110.15, 110.9, 0, .03); }
      on(t); for (const [a, b] of [[0, .24], [3.21, 3.45]]) f.block(a, b, 98.4, 102.3, 0, .03); f.block(.24, 3.21, 98.4, 99.5, 0, .03); for (const e of [1, 13]) side(e).block(0, side(e).l, 98.4, 99.4, 0, .03);
      on('timberDark'); for (const u of [.04, 3.3]) f.slab(u, u + .1, 98.6, 110.3, .03, .13);
      gateOn(kit, side(2), .7, 2.85, 98.5, 100.95, 'slateDark', detail, .01); gateOn(kit, side(9), .35, 2.9, 95.3, 97.7, 'timber', detail, .01);
      { const q = side(12); on('limeFaint'); if (!detail) { q.slab(.25, 3.55, 98.75, 101.1, -2.02, -1.96); } on(t); q.slab(.25, 3.55, 98.6, 99.15, detail ? .03 : -.1, detail ? .05 : .03); light(kit, q, 2.5, 3.4, 98.8, 100.95, 0, detail, 'timberDark', detail ? -.06 : 1.94, 2); }
      { const g = side(9); on('iron'); for (const [a] of tall) rails(g, .95, 2.55, a + .05, a + .95, .2, detail, .14); }
      // Balconies at the northern end, cut and glazed each in its own way
      { const q = side(5); for (const [i, y] of [101.75, 104.6, 107.45].entries()) if (i === 1) glazed(kit, q, .1, q.l - .1, y, y + 2.4, 1.1, 'limeFaint', detail, 4); else { perch(kit, q, .1, q.l - .1, y, y + .95, 1.1, 'limeFaint', i ? 0 : .12, 'iron', detail); light(kit, q, 1, 3.3, y + .05, y + 2.1, .5, detail, 'white', -.01, 3); } }
      const eave = (p: 0 | 1, l: [number, number][]) => deck(kit, S.band[p], ring(T, l), 'tile', 'timberDark', 'limeFaint');
      eave(0, [[-.6, -.7], [4.05, -.7], [4.05, 0], [-.6, 0]]); eave(0, [[3.45, 0], [4.05, 0], [4.05, 3.6], [3.45, 3.6]]); eave(0, [[-.6, 0], [0, 0], [0, 3.6], [-.6, 3.6]]); eave(0, [[4.05, 3], [7.8, 3], [7.8, 3.6], [4.05, 3.6]]); eave(0, [[-4.3, 3], [-.6, 3], [-.6, 3.6], [-4.3, 3.6]]); eave(0, [[7.2, 3.6], [7.8, 3.6], [7.8, 7], [7.2, 7]]); eave(0, [[-4.3, 3.6], [-3.7, 3.6], [-3.7, 7], [-4.3, 7]]); eave(1, [[-5.5, 13.7], [8, 13.7], [8, 14.3], [-5.5, 14.3]]);
      // Yard: terracotta walls and dark gates, the steps down along the gable
      const w = t; pier(run, [-1260.3, 824], 98.2, 99.75, w, .22); leaves(run, [-1260.2, 823.75], [-1259.95, 822.9], 98.6, 99.4, 99.4, 'sheetTar'); pier(run, [-1259.75, 822.5], 98.2, 99.6, w, .28); leaves(run, [-1259.5, 822.1], [-1258.7, 818.9], 98.5, 99.35, 99.35, 'sheetTar'); pier(run, [-1258.4, 818.6], 98, 99.6, w, .25); wall(run, [-1258.2, 818.4], [-1260.9, 813], [97.3, 96.9], [99.4, 99.6], w, w); wall(run, [-1260.9, 813], [-1264.6, 811.2], [96.5, 95.5], [99.6, 99.6], w, w);
      wall(run, [-1260.5, 824.2], [-1265.6, 827], [98, 97.3], [99.9, 100.1], w, w); wall(run, [-1265.6, 827], [-1266.1, 826.2], [97.3, 97.3], [100.1, 100.1], w, w); wall(run, [-1267.4, 825.3], [-1271.6, 828.3], [97, 96.6], [99.2, 98.3], w, w); wall(run, [-1271.6, 828.3], [-1272.6, 826.4], [96.6, 96], [98.3, 98.2], w, w); { const q = face(kit, [-1270.9, 829.4], [-1266.2, 826]); on('pathSand'); flight(q, 0, q.l, 97.4, 98.75, -1.5, -.05, 8, 96.4); on('iron'); climbing(kit, q, 0, q.l, 97.4, 98.75, -.1, [.5, .9], detail, 1.2); }
      on('limeSand'); deck(kit, flat(98.55), [[-1260.6, 823.9], [-1258.8, 818.7], [-1261, 813.6], [-1264.4, 815.4], [-1262.3, 822.5]], 'limeSand', 'limeSand', 'limeSand', .1);
      if (detail < 2) for (const t of [.25, .6, .9]) bush(kit, -1268 - 3.6 * t, 825.3 + 2.2 * t, 98.1 - t, .55, 1.25);
    } });
}
/** The gables rise past the frieze: it is not drawn level on them. */
const tallEnd = (e: number) => e === 9 || e === 5;
export const blockFronts: Record<number, (h: House) => Front> = { [GREY]: grey, [WHITE]: white, [BROWN]: brown, [BAND]: band };
