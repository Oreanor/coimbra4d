import type { House, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { strip } from '../../src/world3d/landmarks/parts.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { iron } from './azevedo601.ts';
import { fan, outer, pavement } from './republica570.ts';
import { balusters, bow, crest, G21, G23, hood, oval, poly, rails } from './bandeira540.ts';
import { band, raised } from './evenBand.ts';
import { glazed, type Wall } from './saragoca510.ts';
import { around, plan } from './surveyKit.ts';

// The three houses on the south side of Praça da República in 1960, and the paint of the house at the head of Rua Lourenço de Almeida Azevedo.
// The walls are of before 1922 and carry the same carving today: measured on the Street View of March 2022 and January 2023, by rays from the camera to the wall.
// The paint and the doors of the ground floor are those of the slides makers-387 and makers-397 of 1969 and commons-134 of 1962.
// `today`: the same walls in the paint of the Street View of June 2026 and March 2022 (ticket 1310).
// Dossier: sites/coimbra-timeline/dossiers/year-1960/praca-da-republica-houses.md. Metres along each wall from its left end, heights over the sea.

const SQUARE = 791345927, PALACE = 69913203, LODGE = 1863992589, AZEVEDO = 1501395087;
/** First corner and number of corners of the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = { [SQUARE]: [520.5, 5.7, 5], [PALACE]: [498.6, 3, 7], [LODGE]: [480.8, 1.6, 4], [AZEVEDO]: [548.2, -93.8, 4] };
const known = (h: House) => { const p = PLOTS[h.seed], r = h.outline; return !!p && r?.length === p[2] && r[0][0] === p[0] && r[0][1] === p[1]; };
export const republica1960Seeds = Object.keys(PLOTS).map(Number);

/** The roofs are those the laser shows; the record of today's front, rougher than this one, is left out. */
export function republica1960Plot(h: House): House {
  if (!known(h) || h.seed === AZEVEDO) return h;
  const k = plan(h.outline!), whole = (floors: number, eaves: number, ridge: number, slopes: RoofPlane[], groups: number[][]): House => ({ ...h, floors, front: undefined, lidar: { eaves, ridge, compound: { slopes, groups } } });
  switch (h.seed) {
    case SQUARE: return whole(3, 81, 83.9, [[.48, .045, 81.05], [-.48, -.044, 97.73], [-.026, .472, 81.74], [.025, -.472, 85.61], [0, 0, 81.05]], [[0, 1, 2, 3], [4]]);
    // An L under two low hips behind the balustrade: the slopes start a little lower than the top of the cornice.
    case PALACE: { const e = plan(h.outline!, 5); return whole(3, 79.4, 81.9, [k.pitch(79.4, .47), k.pitch(83.7, -.36), k.pitch(79.2, 0, .4), e.pitch(79.4, .46), e.pitch(83.6, -.42), e.pitch(79.5, 0, .5)], [[0, 1, 2, 3], [0, 3, 4, 5]]); }
    case LODGE: return whole(4, 80.75, 84.6, [[-.5291, -.0261, 80.75], [.0432, -.5408, 88.5], [-.0312, .5311, 80.9], [.5732, .0484, 89.35]], [[0, 1, 2, 3]]);
  }
  return h;
}

/** A door from the pavement up to its own head, which keeps to the line of the others wherever the street lies. */
const way = (h: House, k: number, u: number, half: number, head: number, colour: string, more: Partial<Hole> = {}): Hole => d(u, half, head, { y0: pavement(h, k, u) + .05, raisedEntry: true, colour, ...more });

/** The stone under a door, down into the ground. */
const sill = (kit: MeshKit, h: House, f: Wall, k: number, u: number, half: number) => { kit.material = 'stoneOld'; f.block(u - half - .17, u + half + .17, h.foot - .6, pavement(h, k, u) + .05, 0, .1); };

/** Storeys between heights over the sea, with the openings of each wall given in the same heights. */
const sea = (h: House, tops: readonly number[], walls: Record<number, readonly Hole[][]>): Pick<Front, 'floors' | 'rows'> => {
  const base = [h.floor, ...tops];
  return { floors: tops.map((t, i) => t - base[i]), rows: Object.fromEntries(Object.entries(walls).map(([k, rows]) => [k, rows.map((row, i) => row.map((o) => ({ ...o, y0: o.raisedEntry ? o.y0 - base[i] : Math.max(0, o.y0 - base[i]), y1: o.y1 - base[i] })))])) };
};

type Cut = readonly [t0: number, t1: number, y0: number, y1: number];
/** The rounded corner of two walls. The plot has it cut straight: here the wall bulges over the cut, flush with both its neighbours. `turn` is the angle between them. */
const bend = (kit: MeshKit, f: Wall, turn: number, detail: number) => {
  const R = f.l / 2 / Math.sin(turn / 2), low = R * Math.cos(turn / 2), n = detail > 1 ? 4 : 10;
  const at = (t: number, by: number): [number, number] => { const a = (t - .5) * turn, [x, z] = f.point(f.l / 2 + (R + by) * Math.sin(a), (R + by) * Math.cos(a) - low); return [x, z]; };
  const path = (t0: number, t1: number, by: number) => { const k = Math.max(1, Math.round((t1 - t0) * n)); return Array.from({ length: k + 1 }, (_, i) => at(t0 + (t1 - t0) * i / k, by)); };
  /** A piece of the curve from one part of it to another, standing out from the wall by so much. */
  const piece = (a: number, b: number, y0: number, y1: number, by: number, from = -.3) => { const t0 = a ? a : -.02, t1 = b < 1 ? b : 1.02; if (t1 - t0 > .001 && y1 - y0 > .005) strip(kit, path(t0, t1, from), path(t0, t1, by), y0, y1); };
  const wall = (y0: number, y1: number, cuts: readonly Cut[]) => {
    const ts = [...new Set([0, 1, ...cuts.flatMap((c) => [c[0], c[1]])])].sort((a, b) => a - b);
    for (let i = 0; i + 1 < ts.length; i++) {
      const m = (ts[i] + ts[i + 1]) / 2; let from = y0;
      for (const [, , lo, hi] of cuts.filter((c) => c[0] < m && c[1] > m).sort((a, b) => a[2] - b[2])) { piece(ts[i], ts[i + 1], from, lo, 0); from = hi; }
      piece(ts[i], ts[i + 1], from, y1, 0);
    }
  };
  /** Two leaves and a light over them in a cut of the wall, with a band of stone round it. */
  const light = ([a, b, y0, y1]: Cut, band: string, sash: string, bar = .68) => {
    const e = .12 / (R * turn), s = .05 / (R * turn), m = (a + b) / 2, mid = y0 + (y1 - y0) * bar;
    kit.material = 'glass'; piece(a, b, y0, y1, -.14);
    kit.material = sash; for (const t of [a, m - s / 2, b - s]) piece(t, t + s, y0, y1, -.1); for (const y of [y0, mid, y1 - .06]) piece(a, b, y, y + .06, -.1);
    kit.material = band; piece(a - e, a, y0 - .12, y1 + .12, .05); piece(b, b + e, y0 - .12, y1 + .12, .05); piece(a, b, y1, y1 + .12, .05); piece(a - e * 1.6, b + e * 1.6, y0 - .12, y0, .1);
  };
  return { piece, wall, light, R, /** how far the middle of the curve stands before the cut */ deep: R - low, arc: R * turn };
};

/** A pilaster of rusticated blocks: every other course reaches further. */
const quoins = (kit: MeshKit, f: Wall, a: number, b: number, y0: number, y1: number, by: number, detail: number, paint: string, more = 0) => {
  kit.material = paint; f.block(a, b, y0, y1, 0, by);
  if (detail > 1) return;
  if (more) for (let y = y0, i = 0; y < y1 - .2; y += .42, i++) if (i % 2) f.block(a - more, b + more, y, Math.min(y1, y + .42), 0, by * .9);
  if (!detail) { kit.material = 'limeTan'; for (let y = y0 + .42; y < y1 - .1; y += .42) f.block(a, b, y - .012, y + .012, 0, by + .004); }
};
/** A low iron rail across the foot of a window. */
const guard = (kit: MeshKit, f: Wall, u: number, half: number, y: number, detail: number, paint = 'iron') => { if (detail > 1) return; kit.material = paint; rails(f, u - half, u + half, y - .02, y + .36, .07, detail, .12); };
/** A straight shelf over a window with its frieze, and a sunk apron under it. */
const shelf = (f: Wall, u: number, half: number, y0: number, y1: number, apron = .5) => {
  f.block(u - half - .16, u + half + .16, y1 + .14, y1 + .34, 0, .07); f.block(u - half - .32, u + half + .32, y1 + .34, y1 + .46, 0, .2);
  if (apron) f.block(u - half - .16, u + half + .16, y0 - apron, y0 - .1, 0, .06);
};
/** The stone round every window of nº 726: wide jambs, a head bent with the light from shoulder to shoulder, a moulding along it, a keystone with low carving on it. `y` is where the light begins to bend, `rise` how far; `deep` the face of the wall there. */
const bentStone = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y: number, rise: number, detail: number, deep = 0) => {
  const W = .25, H = half + W, top = (x: number) => y + .14 + (rise + .16) * (1 - (x / H) ** 2), n = detail ? 4 : 8;
  const inner: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [half * Math.cos(a), y + rise * Math.sin(a)]; }), low: [number, number][] = [[-H, y], ...inner, [H, y]];
  const high = low.map(([x]) => [u + x, top(x)] as const), at = deep ? deep - .12 : 0;
  band(kit, f, low.map(([x, v]) => [u + x, v] as const), high, at, deep + .09);
  if (detail > 1) return;
  for (const q of [-1, 1]) f.block(u + q * (half + W / 2) - W / 2, u + q * (half + W / 2) + W / 2, y0, y, at, deep + .07);
  band(kit, f, raised(high, -.03), raised(high, .05), at, deep + .15);
  poly(kit, f, [[u - .08, y + rise], [u + .08, y + rise], [u + .13, y + rise + .34], [u - .13, y + rise + .34]], at, deep + .17);
  poly(kit, f, bow(u, .44, y + rise + .2, .3, detail ? 5 : 9), at, deep + .1); poly(kit, f, bow(u, .17, y + rise + .3, .32, detail ? 4 : 7), at, deep + .16);
};
/** Only the frame round a light with a bent head: `fanned` draws what is in it. */
const BARE: Partial<Hole> = { grid: [1, 1], bayDetail: { archedGrid: true } };
/** White leaves drawn on a casement: the bar under its upper light, a thinner one across the leaves. */
const fanned = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, bar: number, cross?: number) => {
  kit.material = 'white'; const at = (t: number) => y0 + (y1 - y0) * t; f.block(u - half, u + half, at(bar) - .045, at(bar) + .045, -.12, -.03);
  if (cross) { f.block(u - half, u + half, at(cross) - .02, at(cross) + .02, -.12, -.05); f.block(u - .05, u + .05, y0, at(bar), -.12, -.03); }
};
/** A little gable of stone over an opening. */
const gablet = (kit: MeshKit, f: Wall, u: number, half: number, y: number, rise: number, by = .2) => {
  f.block(u - half, u + half, y, y + .1, 0, by); poly(kit, f, [[u - half, y + .1], [u + half, y + .1], [u, y + .1 + rise]], 0, by * .5);
  for (const s of [-1, 1]) poly(kit, f, s < 0 ? [[u - half - .06, y + .1], [u, y + .06 + rise], [u, y + .18 + rise], [u - half - .06, y + .2]] : [[u, y + .06 + rise], [u + half + .06, y + .1], [u + half + .06, y + .2], [u, y + .18 + rise]], 0, by);
};

/** nº 726: eleven arches, a long balcony and a gable over the middle three bays, a rounded corner. */
function square(h: House, today = false): Front {
  const us = [3.15, 5.65, 8.2, 10.75, 14.6, 17.1, 19.6, 23.45, 26, 28.55, 31.05], mid = (u: number) => u > 12 && u < 22, side = [3.3, 6.63], WALL = today ? 'limeOld' : 'ironWhite', TRIM = today ? 'stoneAnca' : 'limeAsh', L = 33.35;
  const YARD = 5.7; // (the one bay of the wall over the terraces of nº 1532, measured in the view of June 2026)
  const [e1, e2, top] = [71.15, 75.2, 81], turn = 87.9 * Math.PI / 180;
  // (glass doors with a fan over them: the cafés of 1969 had all of them open to the pavement)
  const arch = (k: number) => (u: number): Hole => way(h, k, u, .6, 69.45, k && mid(u) ? 'wine' : 'timberDark', { rise: .6, ...(k && mid(u) ? { blind: true } : { glazed: true }) });
  // (today the café has cut a hatch and a door under its awnings instead of the two arches up the street)
  const bar = [w(3.2, .7, 68.73, 69.93, { pane: 'dark', own: true, recess: .3 }), w(6.52, .48, 67.63, 69.48, { pane: 'dark', own: true, recess: .3 })], low0 = today ? [] : side;
  const first = (u: number) => mid(u) ? w(u, .5, 71.4, 74.2, { rise: .1, ...BARE }) : w(u, .5, 71.9, 74.2, { rise: .1, ...G23 });
  const second = (u: number) => mid(u) ? w(u, .48, 75.4, 78.3, { rise: .1, ...BARE }) : w(u, .48, 76.15, 78.3, { rise: .1, ...G23 });
  return { ...sea(h, [e1, e2, top], { 3: [us.map(arch(3)), us.map(first), us.map(second)], 4: [[], [], []], 0: [today ? bar : side.map(arch(0)), side.map(first), side.map(second)], 2: today ? [[], [w(YARD, .46, 72.35, 74.3, G23)], [w(YARD, .46, 76.45, 78.4, G23)]] : [[], [w(3.7, .5, 71.9, 74.2, G23), w(7.2, .5, 71.9, 74.2, G23)], [w(3.7, .48, 76.15, 78.3, G23), w(7.2, .48, 76.15, 78.3, G23)]] }),
    look: { wall: WALL, band: TRIM, wide: .17, frame: 'white', ...(today ? { roofLights: { 2: [.54] } } : {}) }, // (the dormer over the yard; over Rua Alexandre Herculano the view of June 2026 shows bare sky above the cornice)
    draw: ({ kit, side: of, detail }) => {
      const f = of(3), c = of(4), s = of(0), b = bend(kit, c, turn, detail);
      const door: Cut = [.5 - .62 / b.arc, .5 + .62 / b.arc, h.foot - .5, 70.05], low: Cut = [.5 - .5 / b.arc, .5 + .5 / b.arc, 71.9, 74.25], high: Cut = [.5 - .48 / b.arc, .5 + .48 / b.arc, 76.15, 78.35];
      kit.material = WALL; b.wall(h.foot - .5, 81.1, [door, low, high]);
      // The way in at the corner, under an arch like the others.
      kit.material = 'glass'; b.piece(door[0], door[1], 66.3, door[3], -.16); kit.material = 'timberDark'; for (const t of [door[0], .485, door[1] - .035]) b.piece(t, t + .035, 66.3, 69.45, -.11); b.piece(door[0], door[1], 69.4, 69.5, -.11); b.piece(door[0], door[1], 66.2, 66.9, -.12);
      { const u = c.l / 2, at = b.deep; kit.material = WALL; for (const q of [-1, 1]) poly(kit, c, [[u + q * .62, 69.45], [u + q * .62, 70.06], [u, 70.06], [u + q * .24, 70], [u + q * .44, 69.87], [u + q * .57, 69.68]], at - .2, at - .03); kit.material = TRIM; hood(kit, c, u, .6, 69.45, .6, .2, at + .05); }
      const e = .17 / b.arc; for (const t of [door[0] - e, door[1]]) b.piece(t, t + e, h.foot - .5, 69.45, .05);
      b.light(low, TRIM, 'white'); b.light(high, TRIM, 'white');
      kit.material = TRIM; { const u = c.l / 2; for (const [half, y0, y1] of [[.5, 71.9, 74.25], [.48, 76.15, 78.35]] as const) bentStone(kit, c, u, half, y0, y1 - .1, .1, detail, b.deep); }
      for (const wall of [f, s]) { const l = wall.l;
        kit.material = TRIM; wall.block(0, l, 70.98, 71.18, 0, .12);
        wall.block(0, l, 79.15, 79.3, 0, .1); wall.block(0, l, 79.7, 79.85, 0, .3); wall.block(0, l, 79.85, 80.05, 0, .5); wall.block(0, l, 80.95, 81.15, -.3, .1);
        kit.material = WALL; wall.slab(0, l, 80.05, 80.95, -.3, 0);
        kit.material = 'limeSand'; around(wall, 0, l, h.foot - .5, 67.05, .06, (wall === f ? us : low0).map((u) => [u, .78, 0, 99] as const));
        for (const u of wall === f ? us : low0) sill(kit, h, wall, wall === f ? 3 : 0, u, .6);
      }
      kit.material = TRIM; b.piece(0, 1, 70.98, 71.18, .12); b.piece(0, 1, 79.15, 79.3, .1); b.piece(0, 1, 79.7, 79.85, .3); b.piece(0, 1, 79.85, 80.05, .5); b.piece(0, 1, 80.95, 81.15, .1);
      for (const [wall, list] of [[f, [[.35, 1.05], [12.45, 13.15], [21.05, 21.75], [L - 1.05, L - .35]]], [s, [[.35, 1.05], [s.l - .8, s.l - .1]]]] as const) for (const [p, q] of list) { kit.material = today ? WALL : TRIM; wall.block(p, q, 67.05, 70.98, 0, .07); wall.block(p, q, 71.18, 79.15, 0, .07); }
      kit.material = TRIM;
      for (const [wall, list] of [[f, us], [s, low0]] as const) for (const u of list) fan(kit, wall, u, .6, 69.45, .6, detail, wall === f && mid(u) ? 'wine' : 'timberDark');
      kit.material = TRIM;
      for (const [wall, list] of [[f, us], [s, side]] as const) for (const u of list) { const m = wall === f && mid(u); bentStone(kit, wall, u, .5, m ? 71.35 : 71.9, 74.2, .1, detail); bentStone(kit, wall, u, .48, m ? 75.35 : 76.15, 78.3, .1, detail); if (m) { if (!detail) { fanned(kit, wall, u, .5, 71.4, 74.3, .79, .42); fanned(kit, wall, u, .48, 75.4, 78.4, .79, .42); } kit.material = TRIM; continue; } for (const [y, half] of [[71.9, .5], [76.15, .48]] as const) { kit.material = TRIM; wall.block(u - half - .28, u + half + .28, y - .16, y, 0, .18); guard(kit, wall, u, half, y, detail, today ? 'stoneAnca' : 'iron'); kit.material = TRIM; } }
      if (detail < 2) for (const [wall, list] of [[f, us], [s, low0]] as const) for (const u of list) wall.block(u - .12, u + .12, 70, 70.34, 0, .12);
      if (today && detail < 2) { const yard = of(2); for (const [y, foot] of [[72.35, 71.9], [76.45, 75.9]] as const) { kit.material = TRIM; yard.block(YARD - .6, YARD + .6, foot - .1, y - .02, 0, .05); kit.material = 'stoneOld'; yard.block(YARD - .42, YARD + .42, foot + .02, y - .12, 0, .07); } kit.material = TRIM; yard.block(0, yard.l, 80.35, 80.55, 0, .1); yard.block(0, yard.l, 80.55, 80.95, 0, .28); }
      // One balcony along the middle of the first floor, one for each door above it.
      iron(kit, f, 12.95, 21.25, 71.35, detail, .8, false); for (const u of [14.6, 17.1, 19.6]) { iron(kit, f, u - 1.05, u + 1.05, 75.35, detail, .6, false); if (detail < 2) { kit.material = TRIM; f.block(u - .95, u + .95, 75.05, 75.19, 0, .45); } }
      if (detail < 2) { kit.material = TRIM; for (let i = 0; i < 6; i++) { const u = 13.67 + i * 1.372; f.block(u - .13, u + .13, 70.92, 71.19, 0, .62); f.block(u - .1, u + .1, 70.66, 70.92, 0, .4); } }
      // The garden wall up the street behind it, pink in 1969: it holds the ground as far as the next house.
      { const from = h.outline![1], far: [number, number] = [518.7, 34.3], garden = wallOf(kit, [from, far, [far[0] + 20, far[1]], [from[0] + 20, from[1]]], 0); kit.material = today ? 'limeSmoke' : 'limeRose'; garden.block(0, garden.l, 65.5, 73.2, -.35, .02); wallOf(kit, [from, far, [far[0] - 20, far[1]], [from[0] - 20, from[1]]], 0).block(0, garden.l, 65.5, 73.2, 0, .35); kit.material = 'stoneOld'; garden.block(0, garden.l, 73.2, 73.32, -.4, .08); }
      // The gable over the middle, with a light of four lobes, and its roof running back to the ridge.
      const [p, m, q] = [12, 17.1, 22.2], foot = 80.05, peak = 83.75;
      kit.material = today ? 'limeGrey' : WALL; poly(kit, f, [[p, foot], [q, foot], [m, peak]], -.35, .04);
      kit.material = TRIM; for (const [a, z, k] of [[.26, 0, .28], [.5, .24, .14]] as const) { poly(kit, f, [[p - .3, foot + .02 - z], [m, peak - z], [m, peak + .26 - z], [p - .3, foot + a - z]], -.35, k + .1); poly(kit, f, [[m, peak - z], [q + .3, foot + .02 - z], [q + .3, foot + a - z], [m, peak + .26 - z]], -.35, k + .1); }
      kit.material = 'tile'; poly(kit, f, [[p - .4, foot + .22], [m, peak + .24], [m, peak + .36], [p - .4, foot + .34]], -5.4, .42); poly(kit, f, [[m, peak + .24], [q + .4, foot + .22], [q + .4, foot + .34], [m, peak + .36]], -5.4, .42);
      kit.material = TRIM; poly(kit, f, oval(m, 81.3, .64, .6, 12), 0, .09);
      kit.material = 'dark'; for (const [x, y] of [[0, .2], [.2, 0], [0, -.2], [-.2, 0]] as const) poly(kit, f, oval(m + x, 81.3 + y, .23, .23, 8), .05, .1);
    } };
}

/** nº 1112: two bays on either side of a doorway with a round balcony, a shaped gable with carving over it, a balustrade, a rounded corner. */
function palace(h: House, today = false): Front {
  const us = [2.75, 5.25, 9.5, 13.8, 16.15], WALL = today ? 'limePeach' : 'limeRosa', TRIM = today ? 'limeSand' : 'limeCream', [e1, e2, top] = [70.65, 74.55, 79.4], turn = 89.6 * Math.PI / 180;
  const left = [1.8, 4.05, 6.45, 8.85], right = [12.35, 16];
  return { ...sea(h, [e1, e2, top], {
    0: [us.map((u) => u === 9.5 ? way(h, 0, u, .8, 68.65, 'wine', { rise: .8, blind: true }) : w(u, .56, 67.6, 69.6, G21)),
      us.map((u) => u === 9.5 ? w(u, .6, 70.75, 73.45, G21) : w(u, .54, 71.3, 73.35, G21)), us.map((u) => w(u, u === 9.5 ? .56 : .53, 75.05, u === 9.5 ? 77.25 : 77.05, G21))],
    6: [[], [], []],
    5: [[way(h, 5, 1.8, .45, 69.9, 'wine', { blind: true }), ...[4.15, 6.3, 8.45].map((u) => w(u, .75, 67.9, 69.85, { grid: [3, 1] as const })), way(h, 5, 12.35, .66, 69.9, 'wine', { blind: true }), w(15.95, .6, 67.9, 69.85, G21)],
      [...left.map((u) => w(u, .5, 71.7, 73.5, G21)), ...right.map((u) => w(u, .52, 71.3, 73.45, G21))], [...left, ...right].map((u) => w(u, .5, 75.05, 77.15, G21))],
    2: [[], [w(6.8, .5, 71.5, 73.5, G21), w(8.9, .5, 71.5, 73.5, G21)], [w(6.8, .5, 75.05, 77.05, G21), w(8.9, .5, 75.05, 77.05, G21)]] }),
    look: { wall: WALL, band: TRIM, wide: .16, frame: 'white' },
    draw: ({ kit, side: of, detail }) => {
      const f = of(0), c = of(6), s = of(5), b = bend(kit, c, turn, detail), cuts: Cut[] = [];
      for (const t of [.3, .7]) for (const [half, y0, y1] of [[.38, 67.6, 69.6], [.38, 71.3, 73.35], [.36, 75.05, 77.05]] as const) cuts.push([t - half / b.arc, t + half / b.arc, y0, y1]);
      kit.material = WALL; b.wall(h.foot - .4, 79.45, cuts); for (const cut of cuts) b.light(cut, TRIM, 'white', .74);
      const ring = (y0: number, y1: number, by: number) => { b.piece(0, 1, y0, y1, by); for (const wall of [f, s]) wall.block(0, wall.l, y0, y1, 0, by); };
      kit.material = TRIM; ring(70.5, 70.72, .1); ring(78.6, 78.72, .07); ring(79, 79.15, .24); ring(79.15, 79.42, .42);
      b.piece(0, 1, h.foot - .4, 66.5, .07); around(f, 0, f.l, h.foot - .4, 66.5, .07, [[9.5, 1.05, 0, 99]]); around(s, 0, s.l, h.foot - .4, 66.9, .07, [[1.8, .6, 0, 99], [12.35, .85, 0, 99]]);
      // Piers: two by two at the door, one at every end of a wall.
      for (const [a, z] of [[6.72, 7.1], [7.18, 7.8], [11.2, 11.82], [11.9, 12.28]] as const) { const by = z - a > .5 ? .16 : .09; quoins(kit, f, a, z, h.foot - .4, 70.5, by, detail, TRIM); kit.material = TRIM; f.block(a, z, 70.72, 79, 0, by); if (detail < 2) { f.block(a + .08, z - .08, 69.9, 70.5, 0, by + .12); f.block(a - .03, z + .03, 78.72, 79, 0, by + .1); } }
      for (const [wall, a, z] of [[f, .12, .72], [f, f.l - .65, f.l - .05], [s, .05, .7], [s, 10.1, 10.8], [s, s.l - .72, s.l - .12]] as const) { quoins(kit, wall, a, z, h.foot - .4, 70.5, .08, detail, TRIM); kit.material = TRIM; wall.block(a, z, 70.72, 79, 0, .08); if (detail < 2) wall.block(a + .06, z - .06, 70, 70.5, 0, .18); }
      kit.material = TRIM;
      for (const u of us) if (u !== 9.5) { shelf(f, u, .56, 67.6, 69.6, .28); shelf(f, u, .54, 71.3, 73.35); shelf(f, u, .53, 75.05, 77.05); } else shelf(f, u, .56, 75.05, 77.25, .35);
      for (const u of left) { shelf(s, u, .5, 71.7, 73.5, .25); shelf(s, u, .5, 75.05, 77.15, .25); } for (const u of right) { shelf(s, u, .52, 71.3, 73.45); shelf(s, u, .5, 75.05, 77.15); } shelf(s, 12.35, .66, 67, 69.95, 0); shelf(s, 15.95, .6, 67.9, 69.85, .28);
      b.piece(.1, .9, 73.72, 73.84, .22); b.piece(.1, .9, 77.42, 77.54, .18); b.piece(.1, .9, 69.95, 70.07, .18); b.piece(.12, .88, 70.75, 71.15, .05); b.piece(.12, .88, 74.5, 74.9, .05);
      { const m = c.l / 2, at = b.deep; for (const q of [-1, 1]) hood(kit, c, m + q * .55, .42, 73.84, .3, .12, at + .1, 5); crest(c, m, 73.84, .3, at + .26); }
      for (const u of us) if (u !== 9.5) { guard(kit, f, u, .54, 71.3, detail); guard(kit, f, u, .53, 75.05, detail); } guard(kit, f, 9.5, .56, 75.05, detail);
      for (const u of left) guard(kit, s, u, .5, 75.05, detail); for (const u of right) { guard(kit, s, u, .52, 71.3, detail); guard(kit, s, u, .5, 75.05, detail); }
      if (!detail) for (const [t0, t1, y] of cuts) if (y > 70) { kit.material = 'iron'; b.piece(t0, t1, y + .3, y + .35, .06, .02); for (let t = t0; t < t1; t += .04) b.piece(t, t + .008, y, y + .3, .06, .03); }
      sill(kit, h, f, 0, 9.5, .8); sill(kit, h, s, 5, 1.8, .45); sill(kit, h, s, 5, 12.35, .66); fan(kit, f, 9.5, .8, 68.65, .8, detail, 'wine');
      // Every window has two leaves under a light of a quarter of its height.
      if (!detail) {
        for (const u of us) { if (u !== 9.5) fanned(kit, f, u, .56, 67.6, 69.6, .74); fanned(kit, f, u, u === 9.5 ? .6 : .54, u === 9.5 ? 70.75 : 71.3, u === 9.5 ? 73.45 : 73.35, .76); fanned(kit, f, u, u === 9.5 ? .56 : .53, 75.05, u === 9.5 ? 77.25 : 77.05, .74); }
        for (const u of left) { fanned(kit, s, u, .5, 71.7, 73.5, .74); fanned(kit, s, u, .5, 75.05, 77.15, .74); } for (const u of right) { fanned(kit, s, u, .52, 71.3, 73.45, .74); fanned(kit, s, u, .5, 75.05, 77.15, .74); } fanned(kit, s, 15.95, .6, 67.9, 69.85, .74);
        for (const u of [6.8, 8.9]) for (const y of [71.5, 75.05]) fanned(kit, of(2), u, .5, y, y + 2, .74);
      }
      // The doorway: an arch with a keystone, over it the round balcony and a broken pediment.
      kit.material = TRIM; hood(kit, f, 9.5, .8, 68.65, .8, .28, .14); for (const q of [-1, 1]) { f.block(9.5 + q * .94 - .14, 9.5 + q * .94 + .14, h.foot - .4, 68.65, 0, .14); f.block(9.5 + q * .96 - .2, 9.5 + q * .96 + .2, 68.5, 68.68, 0, .2); } f.block(9.35, 9.65, 69.4, 70, 0, .28);
      for (const [half, deep] of [[1.6, .5], [1.5, .78], [1.15, .98]] as const) { f.slab(9.5 - half, 9.5 + half, 70.45, 70.68, -.02, deep); f.slab(9.5 - half, 9.5 + half, 71.58, 71.72, deep - .22, deep); }
      for (const q of [-1, 1]) { f.slab(9.5 + q * 1.5 - .1, 9.5 + q * 1.5 + .1, 70.68, 71.6, .02, .5); f.slab(9.5 + q * .78 - .12, 9.5 + q * .78 + .12, 70.68, 71.6, .74, .97); f.block(9.5 + q * .85 - .14, 9.5 + q * .85 + .14, 69.95, 70.45, 0, .5); }
      if (detail < 2) for (const [a, z, at] of [[-.66, .66, .87], [-1.4, -.9, .66], [.9, 1.4, .66]] as const) for (let u = a + .06; u < z; u += .2) f.slab(9.5 + u - .05, 9.5 + u + .05, 70.68, 71.6, at - .05, at + .05); else f.slab(8.1, 10.9, 70.68, 71.6, .62, .68);
      f.block(8.6, 10.4, 73.75, 73.9, 0, .28); for (const q of [-1, 1]) { f.block(9.5 + q * .76 - .1, 9.5 + q * .76 + .1, 70.75, 73.75, 0, .1); hood(kit, f, 9.5 + q * .5, .36, 73.9, .36, .13, .28, 6); } crest(f, 9.5, 73.95, .3, .34);
      // The shaped gable, its carving, and the balustrade on either side.
      const [p, q] = [7.1, 11.9]; kit.material = WALL; poly(kit, f, [[p, 79.42], [q, 79.42], [q, 80.75], [10.55, 80.75], [10.45, 81], ...[...bow(9.5, .85, 81, .6, 8)].reverse(), [8.55, 81], [8.45, 80.75], [p, 80.75]], -.3, .1);
      kit.material = TRIM; f.slab(p - .12, 8.5, 80.75, 80.92, -.36, .24); f.slab(10.5, q + .12, 80.75, 80.92, -.36, .24); hood(kit, f, 9.5, .82, 81, .58, .17, .24); for (const u of [p, q - .5]) f.slab(u, u + .5, 79.42, 80.75, -.3, .2);
      if (detail < 2) { poly(kit, f, oval(9.5, 80.25, .42, .5, 10), .05, .22); f.block(8.3, 10.7, 79.75, 79.88, 0, .2); for (const k of [-1, 1]) { hood(kit, f, 9.5 + k * .95, .3, 79.95, .22, .1, .2, 5); f.block(9.5 + k * 1.5 - .12, 9.5 + k * 1.5 + .12, 79.9, 80.1, 0, .18); } }
      kit.material = TRIM; b.piece(0, 1, 79.42, 80.2, .02); b.piece(0, 1, 80.1, 80.24, .1);
      const open = (wall: Wall, a: number, z: number) => balusters(wall, a, z, 79.42, -.08, detail, .8, .24), closed = (wall: Wall, a: number, z: number) => { if (z - a < .02) return; wall.slab(a, z, 79.42, 80.14, -.24, .05); wall.slab(a, z, 80.08, 80.22, -.28, .1); };
      for (const [wall, list] of [[f, [[1.9, 3.75], [4.15, 6], [13, 14.7], [15.1, 16.8]]], [s, [[11.1, 13.6], [14.1, 16.7]]]] as const) { let from = 0; for (const [a, z] of list) { closed(wall, from, Math.max(from, a)); kit.material = TRIM; open(wall, a, z); from = z; } closed(wall, from, wall.l); }
    } };
}

/** nº 1920: two end bays with pediments between rusticated piers, three plain bays, a top storey over the tiled cornice. */
function lodge(h: House, today = false): Front {
  const us = [1.87, 5.45, 7.52, 9.59, 13.17], west = [5.65, 7.65, 9.7, 11.75], end = (u: number) => u < 2 || u > 13, WALL = today ? 'limeRose' : 'limeSand', TRIM = today ? 'limeBlush' : 'limeOld', [e1, e2, e3, top] = [70.25, 74.3, 78.45, 80.75];
  const first = (u: number, tall: boolean) => tall ? glazed(u, .5, 73.5, 'white', { y0: 70.55 }) : w(u, .5, 71.45, 73.35, G23), second = (u: number, tall: boolean) => w(u, .5, tall ? 75.35 : 75.15, tall ? 77.25 : 77.05, G23), attic = (u: number) => w(u, .48, 78.95, 80.2, G21);
  return { ...sea(h, [e1, e2, e3, top], {
    0: [[way(h, 0, us[0], .53, 69.25, 'wine', { blind: true, fanlight: true }), ...us.slice(1, 4).map((u) => w(u, .5, 67.6, 69.5, G23)), way(h, 0, us[4], .56, 69.25, 'timberDark', { glazed: true })], us.map((u) => first(u, end(u))), us.map((u) => second(u, end(u))), us.map(attic)],
    // (the ground floor of this wall is hidden by an awning today: its windows stand under those above by guess)
    1: [[w(1.6, .5, 67.6, 69.3, G23), ...west.map((u) => w(u, .48, 67.6, 69.3, G23))], [first(1.6, true), ...west.map((u) => first(u, false))], [second(1.6, true), ...west.map((u) => second(u, false))], [1.6, ...west].map(attic)] }),
    look: { wall: WALL, band: TRIM, wide: .16, frame: 'white' },
    draw: ({ kit, side: of, detail }) => {
      const f = of(0), s = of(1);
      for (const wall of [f, s]) { const l = wall.l, front = wall === f;
        kit.material = TRIM; around(wall, 0, l, h.foot - .5, 66.35, .07, front ? [[us[0], .7, 0, 99], [us[4], .75, 0, 99]] : []);
        wall.block(0, l, 70.15, 70.4, 0, .1); wall.block(0, l, 77.75, 77.88, 0, .08); wall.block(0, l, 78.05, 78.2, 0, .32); wall.block(0, l, 78.2, 78.45, 0, .5);
        kit.material = 'tile'; poly(kit, wall, [[-.5, 78.45], [l + (front ? .5 : 0), 78.45], [l + (front ? .5 : 0), 78.53], [-.5, 78.53]], 0, .6); wall.block(0, l, 78.53, 78.72, 0, .3);
        kit.material = TRIM; wall.block(0, l, 80.45, 80.62, 0, .12); wall.block(0, l, 80.62, 80.78, 0, .28);
      }
      for (const [wall, list] of [[f, [[.05, .6], [3.45, 4.05], [10.98, 11.58], [f.l - .6, f.l - .05]]], [s, [[.05, .55], [3.05, 3.6], [s.l - .55, s.l - .05]]]] as const) for (const [a, z] of list) { const inner = a > 1 && z < wall.l - 1; quoins(kit, wall, a, z, h.foot - .5, 70.15, .1, detail, TRIM, 0); quoins(kit, wall, a, z, 70.4, 77.75, .09, detail, TRIM, inner ? .12 : 0); }
      sill(kit, h, f, 0, us[0], .53); sill(kit, h, f, 0, us[4], .56);
      // The panel round the doorway of the café at the right end was red in 1969.
      if (!today) { kit.material = 'limeCrimson'; around(f, 11.6, f.l - .62, 66.35, 70.13, .03, [[us[4], .7, 0, 69.4]]); }
      for (const [wall, u] of [[f, us[0]], [f, us[4]], [s, 1.6]] as const) {
        kit.material = TRIM; if (wall === f) { for (const q of [-1, 1]) { wall.block(u + q * .72 - .12, u + q * .72 + .12, 66.1, 69.35, 0, .12); } wall.block(u - .85, u + .85, 69.35, 69.75, 0, .12); gablet(kit, wall, u, .9, 69.75, .28, .18); }
        gablet(kit, wall, u, .86, 73.68, .36, .26); gablet(kit, wall, u, .8, 77.42, .22, .16); wall.block(u - .7, u + .7, 75.05, 75.19, 0, .14);
        // A balcony of pierced slabs on two brackets.
        wall.slab(u - .98, u + .98, 70.34, 70.5, -.02, .62); wall.slab(u - .96, u + .96, 71.32, 71.45, .46, .62); for (const q of [-1, 1]) { wall.slab(u + q * .88 - .08, u + q * .88 + .08, 70.5, 71.32, .02, .6); wall.block(u + q * .6 - .12, u + q * .6 + .12, 69.95, 70.34, 0, .4); }
        if (detail > 1) wall.slab(u - .82, u + .82, 70.5, 71.32, .5, .56); else for (const q of [-.42, .42]) { poly(kit, wall, [[u + q - .4, 70.5], [u + q - .24, 70.5], [u + q + .4, 71.32], [u + q + .24, 71.32]], .5, .58); poly(kit, wall, [[u + q + .24, 70.5], [u + q + .4, 70.5], [u + q - .24, 71.32], [u + q - .4, 71.32]], .5, .58); wall.slab(u + q - .1, u + q + .1, 70.8, 71.02, .49, .6); }
      }
      kit.material = TRIM; for (const [wall, list] of [[f, us.slice(1, 4)], [s, west]] as const) for (const u of list) for (const [y0, y1] of wall === f ? [[67.6, 69.5], [71.45, 73.35], [75.15, 77.05]] as const : [[71.45, 73.35], [75.15, 77.05]] as const) {
        wall.block(u - .8, u + .8, y1 + .2, y1 + .3, 0, .18); wall.block(u - .72, u + .72, y0 - .14, y0, 0, .14); if (detail < 2) crest(wall, u, y1 + .24, .26, .16);
      }
    } };
}

/** 1782: grey between cream frames in 1962, cream all over today; white casements in dark frames, a carved frieze and a shelf over every window, an apron under it. */
const azevedo = (h: House, look: Look, today = false): Look => {
  const tall = look.floors.reduce((a, b) => a + b, 0), us = [1.8, 4.3, 6.7, 9.05, 11.6, 14.5], rows = us.flatMap((u, i) => { const in1 = i > 0 && i < 5, in2 = i === 1 || i === 4; return [
    ...(in1 ? [[u, .55, 1.3, 3.5, 0]] : []), [u, .52, in1 ? .1 : .95, 2.75, 1], [u, in2 ? .5 : .48, in2 ? .1 : .95, 2.65, 2]] as [number, number, number, number, number][]; });
  return { ...look, ...(today ? {} : { wall: 'mosaicGrey' }), frame: 'white', holes: (s, i, l) => today && l < 3 ? look.holes(s, i, l) : look.holes(s, i, l).map((o) => o.frame === 'doorRed' ? { ...o, frame: 'white' } : o.colour === 'doorRed' ? { ...o, colour: o.blind ? 'timberDark' : 'white' } : o),
    wingFront: (f, heights, top, detail, settled) => {
      look.wingFront?.(f, heights, top, detail, settled); if (detail > 1 || top - heights[0] < tall - 1) return;
      const kit = f.kit, s = wallOf(kit, h.outline!, 0);
      for (const [u, half, low, high, i] of rows) { const on = (v: number) => settled?.(0, heights[i] + v) ?? heights[i] + v, y = on(0), y0 = on(low) - y, y1 = on(high) - y, // (the eaves of this wall lie lower than the top of the house: its windows come down with them)
         foot = y0 > .5 && i ? y0 - .4 : y0;
        if (!detail) { outer(kit, s, u, half, y + y0, y + y1, today ? 'doorRed' : 'timberDark', .3); if (y0 < .5) { kit.material = 'white'; s.block(u - .05, u + .05, y + y0, y + y1 - (y1 - y0) * .3 - .04, -.12, -.03); for (const q of [-1, 1]) s.block(u + q * (half - .1) - .03, u + q * (half - .1) + .03, y + y0, y + y1 - .07, -.12, -.03); } }
        // one piece of stone: jambs, the carved frieze on them with its shelf, and the apron between the ears
        kit.material = today ? 'stoneSeNew' : 'limeCream'; for (const q of [-1, 1]) s.block(u + q * (half + .09) - .09, u + q * (half + .09) + .09, y + foot - (foot < y0 ? .1 : 0), y + y1, 0, .07);
        s.block(u - half - .18, u + half + .18, y + y1, y + y1 + .42, 0, .07); s.block(u - half - .25, u + half + .25, y + y1 + .42, y + y1 + .5, 0, .17); if (foot < y0) s.block(u - half, u + half, y + foot, y + y0 - .1, 0, .06); }
    } };
};

const make: Record<number, (h: House, today?: boolean) => Front> = { [SQUARE]: square, [PALACE]: palace, [LODGE]: lodge };
export function republica1960(h: House, look: Look, today = false): Look {
  if (!known(h)) return look;
  if (h.seed === AZEVEDO) return azevedo(h, look, today);
  const made = dress(h, look, make[h.seed](h, today));
  // (behind a parapet the tiles stop at the wall)
  return { ...made, seam: undefined, parapet: undefined, ...(h.seed === LODGE ? {} : { roof: { ...made.roof, over: 0 } }) };
}
