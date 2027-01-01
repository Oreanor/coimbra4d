import type { CompoundRoof, House, HouseFront, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { line, out, within, type Wall } from './saragoca510.ts';
import { arched, balusters, bow, crest, door3, front, G21, G23, hood, poly, rails, shop } from './bandeira540.ts';
import { plan, turned } from './surveyKit.ts';

// Praça da República, 2026 (ticket 570): the north row, the glass pavilion under the planes and what stands in the yards behind the row.
// Panoramas of August 2014, March 2022 (no leaves, no scaffolding) and May 2025, orthophoto of 2025, DGT heights of 2024.
// What was seen from where: sites/coimbra-timeline/dossiers/today/republica/north-570.md
// Along a wall in metres from its left end; heights here are over the sea, since the floors of these houses go with the ground.
// `old` is the row as it stood about 1960: the same walls, tall openings on the axes of the windows instead of shop windows, white paint, small white dormers
// (the card delcampe-1221935080, the air view after 1961, the slide commons-134 of 1962; dossiers/year-1960/praca-da-republica-houses.md).

const CORNER = 162643829, WEST = 509185176, EAST = 1996907827, EIGHT = 2033036508, CREAM = 2048413187, YELLOW = 1592483796;
const TERRACE = 1014671765, PAVILION = 1749045585, PALACE = 69913203, LOW = 1587551072;
const YARD = 1081666699, LEAN = 1811241447, LINK = 812444158, FLAT = 2069687484, DECK = 760747791;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [CORNER]: [468.5, -101.5, 8], [WEST]: [488.6, -100.1, 4], [EAST]: [498.2, -99.6, 6], [EIGHT]: [508.2, -98.7, 4], [CREAM]: [527.8, -97.4, 4], [YELLOW]: [538.3, -96.9, 4],
  [TERRACE]: [466.2, -102.8, 4], [PAVILION]: [463, -54.5, 8], [PALACE]: [498.6, 3, 7], [LOW]: [479, 23, 4],
  [YARD]: [528.7, -115.6, 6], [LEAN]: [479.9, -113.8, 6], [LINK]: [501.8, -111.9, 4], [FLAT]: [533.7, -113.8, 4], [DECK]: [550.6, -132.9, 4],
};
const known = (h: House) => { const p = PLOTS[h.seed], r = h.outline; return !!p && r?.length === p[2] && r[0][0] === p[0] && r[0][1] === p[1]; };
export const republica570Seeds = Object.keys(PLOTS).map(Number);

type Cap = NonNullable<CompoundRoof['caps']>[number];
export function republicaPlot(h: House): House {
  if (!known(h)) return h;
  const r = h.outline!, k = plan(r);
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], groups: number[][], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups, ...more } });
  /** A dormer `s` along the front and `at` into the plot; its window looks to the street or to the yard. */
  const cap = (s: number, at: number, half: number, deep: number, y: number, gable: number, yard = false): Cap => {
    const q = turned([k.at(s - half, at), k.at(s + half, at), k.at(s + half, at + deep), k.at(s - half, at + deep)]), face = k.at(s, yard ? at + deep : at);
    // (the window stands in the last edge of the ring)
    const mid = (i: number) => Math.hypot((q[i][0] + q[(i + 1) % 4][0]) / 2 - face[0], (q[i][1] + q[(i + 1) % 4][1]) / 2 - face[1]);
    const i = [0, 1, 2, 3].reduce((a, b) => mid(b) < mid(a) ? b : a);
    return { ring: [1, 2, 3, 4].map(j => q[(i + j) % 4]), plane: [0, 0, y], dormer: true, tiled: true, gable };
  };
  const stack = (s: number, at: number, a: number, b: number, y: number): Cap => ({ ring: k.box(s - a, s + a, at - b, at + b), plane: [0, 0, y], chimney: true });
  const blank = (wall: string, flat = false): HouseFront => ({ from: 2026, bare: true, wall, band: wall, plinth: wall, ground: '-', rows: [], roof: flat ? 'flat' : 'eaves', sides: Object.fromEntries(r.map((_, i) => [i, { ground: '-', rows: ['-'] }])) });
  switch (h.seed) {
    // Ridge along the square, three dormers to the yard (those of the front are drawn with it), a flat-topped stair at the back.
    case CORNER: return { ...h, floors: 3, lidar: roof(78.8, 82.6, [k.pitch(78.6, .58), k.pitch(86.6, -.58)], [[0, 1]],
      { caps: [...[6, 11, 15.2].map(s => cap(s, 9.2, .95, 2.9, 80, .6, true)), stack(1.2, 8.2, .35, .6, 83.6), { ring: k.box(5, 7.3, 12.6, 14.9), plane: [0, 0, 79.7] }] }) };
    case EAST: return { ...h, floors: 3, lidar: roof(78.9, 82.9, [k.pitch(78.9, .59), k.pitch(87.5, -.63)], [[0, 1]]) };
    // The back slope breaks to a gentler one halfway down.
    case EIGHT: return { ...h, floors: 3, lidar: roof(78.7, 84.1, [k.pitch(78.5, .68), k.pitch(88.7, -.56), k.pitch(84.6, -.25)], [[0, 1], [0, 2]], { caps: [stack(19.2, 12, .5, .9, 85.7)] }) };
    // Half of the front goes on up in a gable flush with the wall: it is drawn with the front, its roof runs back to the ridge.
    case CREAM: case YELLOW: return { ...h, floors: 3, lidar: roof(80.1, 84.8, h.seed === YELLOW ? [k.pitch(80.6, .74), k.pitch(89.1, -.7)] : [k.pitch(80, .7), k.pitch(89.4, -.7)], [[0, 1]], h.seed === YELLOW ? { caps: [stack(9.5, 11.6, .4, .6, 85.7)] } : {}) };
    case TERRACE: return { ...h, floors: 1, lidar: roof(69.7, 69.7, [[0, 0, 69.7]], [[0]], { finish: 'gravel' }) };
    // Two flat wings of glass, the southern one climbing to a portal at the corner.
    case PAVILION: return { ...h, floors: 1, lidar: roof(68.75, 69.7, [k.pitch(68.75, 0, .072), k.pitch(76.4, 0, -.5), [0, 0, 68.75]], [[0, 1], [2]], { finish: 'slate' }) };
    // An L under two low hips behind the balustrade.
    case PALACE: { const e = plan(r, 5); // (the wall on Rua Oliveira Matos)
      return { ...h, lidar: roof(80.1, 81.9, [k.pitch(80, .35), k.pitch(83.7, -.36), k.pitch(79.2, 0, .4), e.pitch(79.9, .36), e.pitch(83.6, -.42), e.pitch(80, 0, .5)], [[0, 1, 2, 3], [0, 3, 4, 5]]) }; }
    case LOW: return h.lidar?.compound ? h : { ...h, lidar: roof(71.1, 71.7, [[.09, 0, 71.75]], [[0]], { finish: 'tile' }) };
    // Yards, roofs only: nobody sees these walls from a public street.
    case YARD: return { ...h, floor: 75.4, foot: Math.min(h.foot, 72.6), floors: 1, front: blank('limeOld', true), lidar: roof(78.5, 80.1, [k.pitch(78.5, 0, .09)], [[0]], { finish: 'slate' }) };
    case LEAN: return { ...h, floor: 66, floors: 1, front: blank('limeOld'), lidar: roof(68.6, 69.8, [[-.16, 0, 68.6]], [[0]]) };
    case LINK: return { ...h, floors: 1, front: blank('limeOld', true), lidar: roof(74, 74, [[0, 0, 74]], [[0]], { finish: 'white' }) };
    case FLAT: return { ...h, floors: 2, front: blank('limeOld', true), lidar: roof(78.35, 78.35, [[0, 0, 78.35]], [[0]], { finish: 'gravel' }) };
    case DECK: return { ...h, floors: 1, front: blank('limeOld', true), lidar: roof(84.2, 84.2, [[0, 0, 84.2]], [[0]], { finish: 'gravel' }) };
  }
  return h;
}

type Height = (y: number) => number;
/** Storeys between the given heights over the sea. */
const storeys = (h: House, ...tops: number[]) => tops.map((t, i) => t - (i ? tops[i - 1] : h.floor));
/** A flat or bowed head of stone over a window, with a block in its middle. */
const headed = (kit: MeshKit, f: Wall, u: number, half: number, y: number) => { hood(kit, f, u, half + .1, y + .06, .3, .16, .16, 4); crest(f, u, y + .28, .2, .13); };
/** Moulded cornice under the tiles. */
const cornice = (kit: MeshKit, f: Wall, y: number, l: number) => { kit.material = 'stone'; f.block(0, l, y - .75, y - .6, 0, .08); f.block(0, l, y - .3, y - .15, 0, .2); f.block(0, l, y - .15, y, 0, .34); };

/** A dormer of red boards with a tiled gable. */
const dormer = (kit: MeshKit, f: Wall, c: number, half: number, y: number, top: number, face: number, deep: number, rise: number, paint = 'brickRed') => {
  kit.material = paint; f.slab(c - half, c + half, y, top, face - deep, face); poly(kit, f, [[c - half, top], [c + half, top], [c, top + rise]], face - deep, face);
  kit.material = 'tile'; const e = half + .2, l = top - .13, r = top + rise;
  poly(kit, f, [[c - e, l], [c, r], [c, r + .12], [c - e, l + .12]], face - deep - .2, face + .25); poly(kit, f, [[c, r], [c + e, l], [c + e, l + .12], [c, r + .12]], face - deep - .2, face + .25);
  kit.material = 'white'; f.block(c - .52, c + .52, top - 1.15, top - .05, face, face + .05);
  kit.material = 'glass'; f.panel(c - .4, c + .4, top - 1.05, top - .15, face + .07);
  kit.material = 'white'; f.block(c - .03, c + .03, top - 1.05, top - .15, face + .05, face + .1);
};

/** The pavement before a place on a wall, over the sea. */
export const pavement = (h: House, k: number, u: number) => {
  const land = h.land, r = h.outline!, n = r.length; if (!land) return h.floor;
  const from = land[k], next = land[(k + 1) % n], list = [...(Array.isArray(from) ? from : [from]), Array.isArray(next) ? next[0] : next] as number[];
  const at = Math.min(.999, Math.max(0, u / Math.hypot(r[(k + 1) % n][0] - r[k][0], r[(k + 1) % n][1] - r[k][1]))) * (list.length - 1), i = Math.floor(at);
  return h.floor + list[i] + (list[i + 1] - list[i]) * (at - i);
};
/** Glass in the arch over a door, with its spokes. */
export const fan = (kit: MeshKit, f: Wall, u: number, half: number, y: number, rise: number, detail: number, paint: string) => {
  const ray = (deg: number, k: number, t = 0): [number, number] => { const a = deg * Math.PI / 180; return [u + (half - .06) * k * Math.cos(a) - t * Math.sin(a), y + .05 + (rise - .09) * k * Math.sin(a) + t * Math.cos(a)]; };
  kit.material = 'glass'; poly(kit, f, bow(u, half - .05, y + .05, rise - .08), -.2, -.03);
  if (detail) return;
  kit.material = paint; for (const deg of [45, 90, 135]) poly(kit, f, [ray(deg, .3, -.018), ray(deg, 1, -.018), ray(deg, 1, .018), ray(deg, .3, .018)], -.03, -.012);
  poly(kit, f, bow(u, half * .3, y + .05, rise * .3, 6), -.03, -.01);
};
/** The dark outer frame that white casements stand in, drawn along the edge of the opening. */
export const outer = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, paint: string, bar = 1 / 3) => {
  kit.material = paint; for (const q of [-1, 1]) f.block(u + q * (half - .035) - .035, u + q * (half - .035) + .035, y0, y1, -.12, -.012);
  f.block(u - half, u + half, y1 - .07, y1, -.12, -.012); f.block(u - half, u + half, y1 - (y1 - y0) * bar - .04, y1 - (y1 - y0) * bar + .04, -.12, -.03);
};

function corner(h: House, a: Height): Front {
  const l = 20.15, us = [1.95, 4.7, 8.5, 11.2, 15, 17.7], [e1, e2] = [69.2, 73.25], old = !!h.drawnAs;
  const rows = (sill: number, top: number, deck: number) => us.map((u, i) => i === 2 || i === 3 ? w(u, .55, a(deck + .05), a(top), { rise: .16, ...G23, ...(i === 2 ? { balcony: 'iron' as const, rail: [7.3, 12.4] as const } : {}) }) : w(u, .52, a(sill), a(top), { rise: .16, ...G21 }));
  // (glass doors, so that they stand on the pavement wherever the ground lies)
  const glassDoor = (u: number) => d(u, .6, a(67.85), { rise: .4, glazed: true, colour: old ? 'timberDark' : 'dark', ...(old && pavement(h, 0, u) > h.floor + .05 ? { y0: a(pavement(h, 0, u) + .05), raisedEntry: true } : {}) });
  return front({ length: l, floors: storeys(h, e1, e2, 78.8),
    rows: [[door3(1.95, .7, a(67.85), .5, 'wine'), glassDoor(4.7), glassDoor(8.35), ...(old ? [] : [shop(9.85, .5, a(66), a(67.6))]), glassDoor(11.35), glassDoor(15), door3(17.7, .62, a(67.85), .45, 'wine')], rows(70.35, 72.1, e1 + .1), rows(74.4, 76.3, e2 + .1)],
    look: { wall: old ? 'white' : 'teotonioCream', band: 'limeOld', wide: .2, frame: 'white' },
    draw: ({ kit, f, side, around, detail }) => {
      // The end wall over the terrace: small lights on either side of the middle; three axes and a light of three parts in the gable before.
      const end = side(7); if (old) { for (const u of [4.7, 8.35, 11.35, 15]) fan(kit, f, u, .6, 67.85, .4, detail, 'timberDark'); kit.material = 'limeOld'; end.block(5.55, 8.45, 79.15, 81.35, 0, .06); for (const [u, k] of [[6.1, .36], [7, .42], [7.9, .36]] as const) { kit.material = 'white'; end.block(u - k, u + k, 79.3, 81.2, .06, .09); kit.material = 'glass'; end.panel(u - k + .08, u + k - .08, 79.4, 81.1, .1); } }
      for (const u of old ? [3.3, 7, 10.4] : [4.2, 9]) for (const y of [70.9, 75]) { kit.material = 'limeOld'; end.block(u - .58, u + .58, y - .16, y + 1.56, 0, .05); kit.material = 'white'; end.block(u - .44, u + .44, y, y + 1.4, .05, .07); kit.material = 'glass'; end.panel(u - .37, u + .37, y + .07, y + 1.33, .08); if (!detail) { kit.material = 'white'; end.block(u - .03, u + .03, y + .07, y + 1.33, .07, .1); } }
      for (const c of [3.5, 8.6, 13.6]) if (old) dormer(kit, f, c, .62, 78.9, 80.2, -.8, 3, .55, 'white'); else dormer(kit, f, c, .9, 78.9, 80.3, -.8, 3.4, .75);
      kit.material = 'limeOld'; around(0, l, a(h.foot), a(66.05), .05);
      line(kit, f, 'limeOld', e1 - .12, e1 + .08, .1); line(kit, f, 'limeOld', e2 - .1, e2 + .06, .08);
      kit.material = 'white'; for (const u of [0, 6.2, 12.9, l - .6]) f.block(u, u + .6, 66.05, 78, 0, .06);
      cornice(kit, f, 78.8, l);
      if (detail > 1) return;
      kit.material = 'limeOld'; for (const y of [72.1, 76.3]) for (const u of us) headed(kit, f, u, .54, y + .1);
      kit.material = 'stoneOld'; for (const y of [e1, e2]) for (const u of [7.7, 9.85, 12]) f.slab(u - .12, u + .12, y - .4, y, 0, .6);
    } });
}
/** One half of the pale house with two entrances, seen from the square; the other half is the same in a mirror. */
function half(h: House, a: Height, l: number, m: (u: number) => number): Front {
  const [e1, e2, top] = [69.45, 74, 79], at = (list: Hole[]) => list.map(o => ({ ...o, u: m(o.u), ...(o.rail ? { rail: [m(o.rail[0]), m(o.rail[1])].sort((p, q) => p - q) as [number, number] } : {}) })).sort((p, q) => p.u - q.u);
  const east = h.seed === EAST, old = !!h.drawnAs;
  return front({ length: l, floors: storeys(h, e1, e2, top),
    rows: [at(old ? [door3(1.45, .68, a(67.9), .6, 'wine'), ...[3.9, 5.6, 7.95].map((u) => d(u, .6, a(67.9), { rise: .35, glazed: true, colour: 'timberDark' }))] : [door3(1.45, .68, a(67.9), .6, 'wine'), shop(4.75, 1.65, a(65.6), a(68.2)), ...(east ? [shop(8.3, .35, a(66.7), a(67.6))] : [shop(7.9, .65, a(65.6), a(68.2))])]),
      at([out(1.45, .52, a(e1 + .1), a(72.75), .45, 2.45, G23), out(3.9, .5, a(e1 + .1), a(72.75), 3.05, 6.5, G23), w(5.6, .5, a(e1 + .1), a(72.75), G23), w(7.95, .5, a(70.7), a(72.75), G21)]),
      at([w(1.45, .5, a(75), a(77.25), G21), out(3.9, .5, a(e2 + .1), a(77.25), 3.05, 6.5, G23), w(5.6, .5, a(e2 + .1), a(77.25), G23), w(7.95, .5, a(75), a(77.25), G21)])],
    look: { wall: old ? 'white' : 'teotonioCream', band: 'stone', wide: .2, frame: 'white' },
    draw: ({ kit, f, around, detail }) => {
      if (old) for (const u of [3.9, 5.6, 7.95]) fan(kit, f, m(u), .6, 67.9, .35, detail, 'timberDark');
      kit.material = 'stone'; around(0, l, a(h.foot), a(66.2), .06); line(kit, f, 'stone', e1 - .2, e1 + .02, .12); line(kit, f, 'stone', e2 - .16, e2 + .02, .1);
      for (const u of [m(.22), ...(east ? [] : [m(l - .22)])]) f.block(u - .22, u + .22, 66.2, 78.2, 0, .07);
      cornice(kit, f, top, l);
      if (detail > 1) return;
      kit.material = 'stone'; for (const [y, list] of [[72.75, [1.45, 3.9, 5.6, 7.95]], [77.25, [1.45, 3.9, 5.6, 7.95]]] as const) for (const u of list) { const c = m(u); f.block(c - .78, c + .78, y + .3, y + .46, 0, .2); if (y < 74) crest(f, c, y + .44, .3, .12); }
      for (const [y, list] of [[e1, [.7, 2.2, 3.3, 6.2]], [e2, [3.3, 6.2]]] as const) for (const u of list) { const c = m(u); f.slab(c - .11, c + .11, y - .38, y, 0, .55); }
    } });
}

function eight(h: House, a: Height): Front {
  const l = 19.64, us = [1.3, 3.55, 5.9, 8.3, 11.34, 13.74, 16.09, 18.34], [e1, e2, top] = [69.65, 74.6, 78.7], old = !!h.drawnAs;
  return front({ length: l, floors: storeys(h, e1, e2, top),
    rows: [old ? us.map((u, i) => i === 0 || i === 2 ? w(u, .55, a(66.5), a(68.3), G23) : i === 4 ? door3(u, .6, a(68), .3, 'timberDark') : d(u, .6, a(68.3), { glazed: true, colour: 'timberDark' })) : [shop(1.7, 1.1, a(65.6), a(68.4)), shop(4.5, .95, a(65.6), a(68.4)), d(6.7, .6, a(68.3), { colour: 'limeGrey', blind: true }), d(8.6, .55, a(68.3), { glazed: true, colour: 'dark' }), door3(10.6, .6, a(68), .3, 'timberDark'), shop(13.6, 1.6, a(65.6), a(68.6)), shop(17.4, 1.65, a(65.6), a(68.6))],
      us.map((u, i) => i % 2 ? w(u, .52, a(e1 + .1), a(72.8), G23) : out(u, .52, a(e1 + .1), a(72.8), u - .95, us[i + 1] + .95, G23)),
      us.map((u, i) => [1, 5].includes(i) ? out(u, .5, a(e2 + .1), a(77.3), u - .95, us[i + 1] + .95, G23) : w(u, .5, a([2, 6].includes(i) ? e2 + .1 : 75.4), a(77.3), G23))],
    look: { wall: old ? 'white' : 'limeSand', band: 'limeOld', wide: .2, frame: 'white' },
    draw: ({ kit, f, around, detail }) => {
      kit.material = 'limeOld'; around(0, l, a(h.foot), a(66.1), .05); line(kit, f, 'limeOld', e1 - .2, e1 + .02, .14); line(kit, f, 'limeOld', e2 - .16, e2, .09);
      for (const u of [0, l - .4]) f.block(u, u + .4, 66.1, 78, 0, .06);
      cornice(kit, f, top, l);
      // Red boarded dormers: a gable with an arched light between two flat-topped ones, twice.
      for (const c of [5.8, 13.8]) {
        if (old) { dormer(kit, f, c, .8, 79, 80.7, -.75, 3.4, .7, 'white'); continue; }
        dormer(kit, f, c, .95, 79, 80.75, -.75, 3.4, .75);
        for (const s of [c - 2.5, c + 2.5]) { kit.material = 'brickRed'; f.slab(s - .62, s + .62, 79, 80.45, -2.9, -.75); f.slab(s - .78, s + .78, 80.45, 80.6, -3.1, -.55); kit.material = 'glass'; f.panel(s - .42, s + .42, 79.5, 80.3, -.72); if (!detail) { kit.material = 'white'; f.block(s - .03, s + .03, 79.5, 80.3, -.75, -.69); } }
      }
      if (detail > 1) return;
      kit.material = 'limeOld'; for (const u of us) { f.block(u - .75, u + .75, 73.02, 73.16, 0, .2); headed(kit, f, u, .52, 73.05); headed(kit, f, u, .5, 77.4); }
      for (const [y, list] of [[e1, us], [e2, [2.8, 6.6, 13, 16.8]]] as const) for (const u of list) f.slab(u - .11, u + .11, y - .38, y, 0, .55);
    } });
}

/** Two houses built to one drawing, cream and yellow. */
function twin(h: House, a: Height): Front {
  const old = !!h.drawnAs, cream = h.seed === CREAM, l = cream ? 10.51 : 10.04, us = [1.4, 3.85, l - 3.85, l - 1.4], [e1, e2, top] = [70.05, 75.3, 80.1], wall = cream || old ? 'limeFaint' : 'limeHoney', g = h.foot;
  return front({ length: l, floors: storeys(h, e1, e2, top),
    rows: [old ? us.map((u, i) => i === (cream ? 1 : 0) ? door3(u, .62, a(68.9), 0, 'timberDark') : d(u, .62, a(68.9), { glazed: true, colour: !cream || i === 2 ? 'doorMaroon' : 'timberDark' })) : cream ? [shop(1.5, .95, a(65.7), a(68.9)), door3(3.9, .6, a(68.9), 0, 'timberDark'), d(6.2, .6, a(68.9), { glazed: true, colour: 'dark' }), door3(8.8, .6, a(68.9), 0, 'red')]
      : [door3(1.3, .6, a(68.9), 0, 'ironWhite'), shop(4.7, 1.9, a(65.9), a(69)), d(8.5, .7, a(68.9), { glazed: true, colour: 'dark' })],
      [w(us[0], .52, a(71.3), a(73.5), G23), out(us[1], .52, a(e1 + .1), a(73.5), us[1] - 1, us[2] + 1, G23), w(us[2], .52, a(e1 + .1), a(73.5), G23), w(us[3], .52, a(71.3), a(73.5), G23)],
      us.map(u => w(u, .52, a(76.4), a(78.7), G23))],
    look: { wall, band: old ? 'limeGrey' : 'white', wide: .18, frame: 'white' },
    draw: ({ kit, f, around, detail }) => {
      kit.material = 'limeOld'; around(0, l, a(g), a(66.3), .05); line(kit, f, 'white', e1 - .2, e1 + .02, .12); line(kit, f, 'white', e2 - .14, e2 + .04, .08);
      kit.material = 'white'; for (const u of [0, l - .4]) f.block(u, u + .4, 66.3, 79.4, 0, .06);
      f.block(0, l, 79.35, 79.5, 0, .08); f.block(0, l, 79.8, 80.1, 0, .3);
      // The wide gable with its two windows stands on the wall itself.
      const c = l / 2, k = 2.95;
      kit.material = wall; f.slab(c - k, c + k, 80.1, 82.45, -4, .02); poly(kit, f, [[c - k, 82.45], [c + k, 82.45], [c, 84.45]], -6.4, .02);
      kit.material = 'tile'; for (const s of [-1, 1]) poly(kit, f, s < 0 ? [[c - k - .35, 82.2], [c, 84.45], [c, 84.65], [c - k - .35, 82.4]] : [[c, 84.45], [c + k + .35, 82.2], [c + k + .35, 82.4], [c, 84.65]], -6.6, .3);
      for (const u of [c - 1.15, c + 1.15]) { kit.material = 'white'; f.block(u - .62, u + .62, 80.45, 82.35, .02, .08); kit.material = 'glass'; f.panel(u - .46, u + .46, 80.6, 82.2, .09); if (detail < 2) { kit.material = 'white'; f.block(u - .035, u + .035, 80.6, 82.2, .08, .13); f.block(u - .46, u + .46, 81.6, 81.66, .08, .13); } }
      if (detail > 1) return;
      if (old && !detail) us.forEach((u, i) => { outer(kit, f, u, .52, i % 3 ? e1 + .1 : 71.3, 73.5, 'timberDark'); outer(kit, f, u, .52, 76.4, 78.7, 'timberDark'); });
      kit.material = old ? 'limeGrey' : 'white'; for (const u of us) for (const y of old ? [68.9, 73.5, 78.7] : [73.5, 78.7]) f.block(u - .72, u + .72, y + .22, y + .36, 0, .16);
      for (const u of [us[1] - .7, c, us[2] + .7]) f.slab(u - .11, u + .11, e1 - .38, e1, 0, .55);
    } });
}

/** One storey under a terrace that bends round the corner of the two avenues. */
function terrace(h: House, a: Height): Front {
  const L = [2.64, 13.51, 4.1, 12.73], floor = 69.7 - h.floor, old = !!h.drawnAs;
  return { floors: [floor], rows: { 0: [[arched(1.32, .7, a(64.8), a(67.3), .4, { pane: 'shop', own: true })]], 1: [[]], 2: [[]],
    3: [old ? [3.3, 6.9, 11.7].map((u) => d(u, .85, a(67.9), { glazed: true, colour: 'timberDark' })) : [w(1.1, .4, a(65.2), a(66.5), G21), door3(3.9, .75, a(67.4), .5, 'timberDark'), w(6.5, .55, a(65.6), a(67.1), { pane: 'plain', rollerDrop: .97 }), arched(8.6, .6, a(64.7), a(67.3), .4, { pane: 'shop', own: true }), arched(11.2, .6, a(64.8), a(67.3), .4, { pane: 'shop', own: true })]] },
    look: { wall: old ? 'white' : 'teotonioCream', band: 'limeOld', wide: .2, frame: 'white' },
    draw: ({ kit, side, detail }) => { for (const e of [0, 3, 2]) { const f = side(e); kit.material = 'limeOld'; f.block(0, L[e], 69.05, 69.25, 0, .1); f.block(0, L[e], 69.5, 69.75, 0, .28); if (old) { kit.material = 'iron'; rails(f, 0, L[e], 69.75, 70.65, .05, detail); } else balusters(f, 0, L[e], 69.75, -.05, detail, .9, .26); } } };
}

/** Dark concrete frames round walls of glass. */
function pavilion(h: House, a: Height): Front {
  const L = [13.32, 2.22, 7.31, 5.21, 12.08, 1.98, 8.38, 10.1], g = 65.95;
  const panes = (from: number, to: number, n: number, top: number): Hole[] => Array.from({ length: n }, (_, i) => shop(from + (to - from) * (i + .5) / n, (to - from) / n / 2 - .05, a(g), a(top), { band: 'dark', colour: 'dark' } as Partial<Hole>));
  return { floors: [68.75 - h.floor], rows: { 0: [[...panes(.4, 4.6, 3, 68.4), d(5.4, .6, a(68), { glazed: true, colour: 'iron' }), ...panes(6.2, 9.6, 2, 68.4), d(11.4, .8, a(68.2), { glazed: true, colour: 'dark' })]], 1: [[]],
    2: [panes(.2, 7.1, 5, 68.4)], 3: [panes(.2, 5, 3, 68.4)], 4: [[...panes(.4, 6, 4, 68.4), d(8, .8, a(68.1), { glazed: true, colour: 'dark' })]], 5: [[]], 6: [[]], 7: [[]] },
    look: { wall: 'limeDark', band: 'limeDark', wide: .06, frame: 'dark' },
    draw: ({ kit, side }) => {
      kit.material = 'limeDark';
      for (const e of [0, 2, 3, 4]) { const f = side(e); if (e) f.slab(0, L[e], 68.4, 68.85, -.1, .25); }
      const f = side(0), edge = (u: number) => 68.8 + .072 * u;
      poly(kit, f, [[0, 68.42], [L[0], 69.2], [L[0], edge(L[0]) + .1], [0, edge(0) + .08]], -.05, .35);
      // The two piers of the portal and the pier at either end.
      for (const [p, q] of [[0, .3], [9.7, 10.1], [12.75, L[0]]] as const) f.slab(p, q, h.foot, edge(p), -.1, .35);
    } };
}

const make: Record<number, (h: House, a: Height) => Front> = {
  [CORNER]: corner, [WEST]: (h, a) => half(h, a, 9.61, u => u), [EAST]: (h, a) => half(h, a, 10.04, u => 10.04 - u),
  [EIGHT]: eight, [CREAM]: twin, [YELLOW]: twin, [TERRACE]: terrace, [PAVILION]: pavilion,
};
export function republica570(h: House, look: Look): Look {
  if (!known(h) || !make[h.seed]) return look;
  const made = make[h.seed](h, y => y - h.floor);
  return { ...dress(h, look, made), seam: undefined, parapet: undefined };
}
