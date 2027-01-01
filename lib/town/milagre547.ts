import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { surveyed, withFloor } from './montarroio506.ts';

// Rua do Milagre das Rosas, 2026 (ticket 547): three blocks of flats on the east side, the low row facing them and the houses up the hill.
// Fronts off the Street View of 2019, 2022 and 2026, each frame laid flat on its wall; roofs in scripts/town/milagre547.mjs.
// Backs and side walls are not seen from the street, except the brown band of stair lights in the gables of the flats.
// See dossiers/today/rua-do-milagre-das-rosas/README.md. Metres along a wall from its left end as seen from outside.

type Side = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const none: Hole[] = [];
const times = <T>(n: number, row: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => row(i));
const STEP = 2.92;
const gate = (u: number, half: number, top: number, colour: string): Hole => d(u, half, top, { blind: true, colour });
const glazed = (u: number, half: number, top: number, colour = 'limeGrey'): Hole => d(u, half, top, { glazed: true, colour });
const sash = (u: number, half: number, y0: number, y1: number, across = 2): Hole => w(u, half, y0, y1, { grid: [across, 1] });
/** Blinds stand at different heights, as on the views. */
const blind = (u: number, half: number, y0: number, y1: number, i: number): Hole => roll(u, half, y0, y1, [.25, .6, .9, .4][i % 4]);
const rails = (kit: MeshKit, f: Side, a: number, b: number, y: number, top: number, out: number, colour: string, detail: number) => {
  kit.material = colour;
  f.slab(a, b, top - .05, top, out - .05, out); f.slab(a, b, y + .08, y + .12, out - .05, out);
  if (detail > 1) return;
  const n = Math.max(2, Math.round((b - a) / (detail ? .3 : .15)));
  for (let k = 0; k <= n; k++) { const u = a + (b - a) * k / n; f.slab(u - .012, u + .012, y, top, out - .04, out - .01); }
};
/** The paint at the foot of a wall: it stops at the jambs of doors and goes round low windows. `level`: the floor the openings are counted from. */
const foot = (kit: MeshKit, f: Side, colour: string, y0: number, y1: number, level: number, holes: readonly Hole[], wide = .04) => {
  kit.material = colour;
  let from = 0;
  const piece = (a: number, b: number, v0: number, v1: number) => { if (b > a + .02 && v1 > v0 + .02) f.block(a, b, v0, v1, 0, .03); };
  for (const o of [...holes].sort((p, q) => p.u - q.u)) {
    const a = o.u - o.half - wide, b = o.u + o.half + wide, door = o.y0 < .3, top = level + o.y1 + wide;
    piece(from, a, y0, y1); if (!door) piece(a, b, y0, Math.min(y1, level + o.y0 - wide)); piece(a, b, Math.max(y0, top), y1);
    from = b;
  }
  piece(from, f.l, y0, y1);
};
/** The concrete rim of the eaves, a metre out over the street. */
const rim = (kit: MeshKit, f: Side, y: number, under: string) => { kit.material = under; f.slab(-.1, f.l + .1, y - .52, y - .42, -.05, 1); kit.material = 'concrete'; f.slab(-.1, f.l + .1, y - .55, y - .25, .96, 1.06); };
/** Bars from the wall out to the parapet, at the open end of a balcony. */
const endRails = (kit: MeshKit, f: Side, u: number, y: number, top: number, out: number, colour: string, detail: number) => {
  kit.material = colour; f.slab(u, u + .04, top - .05, top, 0, out); f.slab(u, u + .04, y + .08, y + .12, 0, out);
  if (detail < 2) for (let k = 1; k < (detail ? 4 : 7); k++) { const v = out * k / (detail ? 4 : 7); f.slab(u + .01, u + .03, y, top, v - .012, v + .012); }
};
/** A porch sunk in the wall: steps up inside it, `landing` high, and the solid foot of the door. `from`: the level of the sill of the opening. */
const porch = (kit: MeshKit, f: Side, u: number, half: number, from: number, landing: number, risers: number, deep: number, stone = 'limeMauve', tread = stone) => {
  const rise = .17, back = (risers - 1) * .3 - .15, top = tread === stone ? 0 : .035;
  const step = (low: number, high: number, d0: number, d1: number) => {
    kit.material = stone; f.slab(u - half, u + half, low, high - top, d0, d1);
    if (top) { kit.material = tread; f.slab(u - half, u + half, high - top, high, d0, d1 + .02); }
  };
  step(from - .1, from + landing, -deep, -back);
  for (let k = 1; k < risers; k++) step(from - .4, from + landing - k * rise, -back + (k - 1) * .3, -back + k * .3);
};
/** A leaf of the roof carried out past the walls. Corners as metres along the wall and out from it, in order round the leaf; `y`: the top of the tiles there. */
const leaf = (kit: MeshKit, f: Side, corners: readonly (readonly [number, number])[], y: (u: number, out: number) => number, thick: number, tile: string, under: string) => {
  const at = (drop: number) => corners.map(([u, out]) => { const [x, z] = f.point(u, out); return v3(x, y(u, out) - drop, z); }), [a, b] = [at(0), at(thick)], up = v3(0, 1, 0);
  const mid = a.reduce((m, p) => m.add(p), v3(0, 0, 0)).multiplyScalar(1 / a.length);
  kit.material = tile; kit.quad(a[0], a[1], a[2], a[3], up);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, out = a[i].clone().add(a[j]).multiplyScalar(.5).sub(mid); kit.quad(a[i], a[j], b[j], b[i], out); }
  kit.material = under; kit.quad(b[0], b[1], b[2], b[3], up.clone().negate());
};

/** Nº 24–28 and 36: two flats to a storey, balconies of raw concrete each side of a brown shaft. `base`: pavement, `first`: floor of the first storey, `porchAt`: the landing before the door, four steps over the street. */
const twin = (base: number, first: number, eaves: number, porchAt: number, gates: string): Front => {
  const floors = [first - base, STEP, STEP, STEP, eaves - first - 3 * STEP], head = first - base - .75;
  // The way in is an open porch under the shaft, its glazed door a step back from the street.
  const street = [gate(2.4, 1.15, head, gates), gate(5.9, 1.15, head, gates), { ...glazed(10.55, 1.1, head + .25), recess: 1.6 }, gate(14.9, 1.15, head, gates), gate(18.4, 1.15, head, gates)];
  return { floors,
    rows: {
      0: [street,
        ...times(4, i => [blind(2.3, .6, .95, 2.1, i), blind(5.9, 1.05, .05, 2.1, i + 1), blind(8.7, .6, .95, 2.1, i + 2), blind(12.1, .6, .95, 2.1, i + 3), blind(14.9, 1.05, .05, 2.1, i), blind(18.5, .6, .95, 2.1, i + 1)])],
      1: times(5, i => [w(5.6, .4, 1.3, 1.9), w(8.2, .4, 1.3, 1.9)].slice(0, i ? 2 : 1)),
      3: times(5, i => [w(5.6, .4, 1.3, 1.9), w(8.2, .4, 1.3, 1.9)].slice(0, i ? 2 : 1)),
    },
    look: { wall: 'limeCream', band: 'limeCream', wide: .04, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), c = f.l / 2;
      for (let i = 0; i < 4; i++) {
        const y = first + i * STEP;
        for (const [a, b, r0, r1] of [[.1, c - .62, 4.6, 7.9], [c + .62, f.l - .1, 12.9, 16.1]] as const) {
          kit.material = 'concrete';
          f.block(a, b, y - .2, y, 0, 1);
          for (const [u, v] of [[a, r0], [r1, b]] as const) f.slab(u, v, y - .2, y + 1.1, .88, 1);
          // Concrete against the shaft, bars at the open end.
          const inner = a < c ? b - .12 : a; f.block(inner, inner + .12, y, y + 1.1, 0, .9); endRails(kit, f, a < c ? a + .02 : b - .06, y, y + 1.05, .88, 'dark', detail);
          rails(kit, f, r0, r1, y, y + 1.05, .97, 'dark', detail);
        }
      }
      // The shaft over the way in: two brown fins and the wall between them.
      kit.material = 'panelBrown';
      for (const u of [c - .62, c + .5]) f.block(u, u + .12, first - .25, eaves - .3, 0, 1.1);
      f.block(c - .5, c + .5, first - .25, eaves - .3, 0, .06);
      const up = porchAt - base; porch(kit, f, 10.55, 1.1, base, up, 4, 1.58, 'mosaicGrey', 'limeSand'); kit.material = 'white'; f.slab(9.5, 11.6, porchAt, porchAt + .7, -1.58, -1.54);
      foot(kit, f, 'limeMauve', base - .6, base + .75, base, street);
      kit.material = 'panelBrown';
      for (const k of [1, 3]) { const s = side(k); s.block(6.3, 7.5, base + .5, eaves - .2, 0, .04); s.block(0, s.l, base - .6, base + .4, 0, .03); }
      rim(kit, f, eaves, 'concrete');
    } };
};

/** The low lights in the basement of nº 3, their blinds half down. */
const CELLARS = [1.75, 4.25, 7.15, 10.45, 13.35, 15.85].map(u => roll(u, .5, .32, .95, .5));
/** Nº 42 to 44 on the street: a shutter and the glass beside it, the porch, a shop window with its door, the way through to the yard. */
// (the pavement climbs 1.1 m along the front: the barred window keeps its sill over it)
const SHOPS: Hole[] = [glazed(2.2, .9, 2.1), gate(5.4, .9, 2.3, 'limeSmoke'), glazed(7.5, .85, 2.3, 'ironWhite'), { ...glazed(11.2, 1.05, 2.75, 'ironWhite'), recess: 1.1 },
  glazed(13.05, .4, 2.3, 'ironWhite'), w(14.6, .85, 1.3, 2.35, { frame: 'ironWhite', grid: [2, 1] }), gate(16.4, .55, 2.3, 'dark')];
const fronts = new Map<number, Front>([
  // 1224. Nº 24 to 28, doors of ribbed sheet painted the colour of rust.
  [1207771808, twin(98.5, 101.75, 113.5, 99.4, 'sheetRust')],
  // 1186. Nº 36, the same house a storey down the hill; its doors are white, with the rust coming through.
  [1457331099, twin(95.5, 99.15, 110.8, 96.65, 'limeSand')],
  // 1423. Nº 42 to 44: shops in pale metal frames under a mezzanine, a porch between them, parapets of board-marked concrete over soffits of wood.
  [1478592188, { floors: [2.85, 1.35, STEP, STEP, STEP, 109 - 97.2 - 3 * STEP],
    rows: {
      0: [SHOPS,
        [w(2.2, .85, .3, .95), w(5.6, .85, .3, .95), w(8.5, .9, .3, .95), w(11.1, .9, .3, .95), w(13.6, .95, .3, .95), w(16, .95, .3, .95)],
        ...times(4, i => [blind(1.9, 1, .05, 2.1, i), blind(4.9, 1, .05, 2.1, i + 2), blind(8.6, .85, .05, 2.1, i + 1), w(11, .85, .12, 1.9), blind(13.3, .95, .05, 2.1, i + 3), blind(16.2, 1.1, .05, 2.1, i)])],
    },
    look: { wall: 'white', band: 'white', wide: .04, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      for (let i = 0; i < 4; i++) {
        const y = 97.2 + i * STEP;
        for (const [a, b] of [[.2, 7.1], [12, 18.2]] as const) {
          kit.material = 'timber'; f.block(a, b, y - .22, y - .16, 0, 1);
          kit.material = 'concrete'; f.block(a, b, y - .16, y, 0, 1); f.slab(a, b, y - .2, y + .78, .88, 1);
          for (const u of [a, b - .12]) f.block(u, u + .12, y, y + .78, 0, .9);
          // A plank of concrete carried over the parapet on short stubs.
          f.slab(a - .1, b + .1, y + .98, y + 1.08, .8, 1.1);
          if (detail < 2) for (let k = 0; k < 4; k++) { const u = a + .3 + (b - a - .6) * k / 3; f.slab(u - .06, u + .06, y + .78, y + .98, .88, 1); }
        }
        rails(kit, f, 7.5, 12, y, y + 1, .1, 'ironWhite', detail);
        // The stair has two low lights to a storey, one over the other: a strip of wall between them.
        kit.material = 'white'; f.slab(10.14, 11.86, y + .72, y + 1.3, -.28, .005);
      }
      porch(kit, f, 11.2, 1.05, 93, 1.05, 2, 1.08);
      foot(kit, f, 'limeOlive', 92.3, 93.9, 93, SHOPS);
      rim(kit, f, 109, 'timber');
    } }],
  // 5357. Nº 21, two storeys the colour of apricot, the left half under a parapet.
  [1117914729, { floors: [2.95, 3.25],
    rows: { 0: [[sash(2.1, .43, .85, 2.05), d(4.48, .4, 2.05, { colour: 'dark' }), sash(5.48, .34, .85, 2.05)], [sash(2.05, .42, .95, 2.05), glazed(4.95, .85, 1.95, 'white')]] },
    look: { wall: 'limeButter', band: 'stoneOld', wide: .12 },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      kit.material = 'limeButter'; f.slab(0, 3.75, 104, 105, -.25, .05); kit.material = 'stoneOld'; f.block(0, 3.75, 104, 104.18, 0, .12); f.slab(0, 3.75, 105, 105.08, -.28, .08);
      f.block(3.65, 6.2, 100.78, 101, 0, .8);
      kit.material = 'dark'; for (const h of [.2, .4, .6, .8, .98]) f.slab(3.65, 6.2, 101 + h - .02, 101 + h + .02, .74, .78);
      if (detail < 2) for (const u of [3.67, 4.9, 6.18]) f.slab(u - .025, u + .025, 101, 102, .73, .78);
    } }],
  // 5378. Nº 23, one storey with boarded shutters of dark green.
  [1505424884, { floors: [2.85],
    rows: { 0: [[roll(.83, .43, 1, 2.1, 1, { rollerFinish: 'doorGreen' }), d(1.9, .36, 2.1, { colour: 'doorGreen' }), roll(4.77, .42, 1, 2.1, 1, { rollerFinish: 'doorGreen' })]] },
    look: { wall: 'white', band: 'white', wide: .1 }, draw: ({ kit, side }) => { const f = side(0); kit.material = 'doorGreen'; f.slab(0, f.l, 100.62, 100.74, -.05, .22); } }],
  // 6355. Nº 25, the south half of the pair with the tall chimneys.
  [1512579, { floors: [2.8],
    rows: { 0: [[roll(2.5, .42, 1.05, 2.1, .35, { rollerFinish: 'doorGreen' }), roll(4.25, .42, 1.05, 2.1, .35, { rollerFinish: 'doorGreen' }), d(7, .38, 2.1, { colour: 'white' }), roll(8.35, .4, 1.05, 2.1, .35, { rollerFinish: 'doorGreen' })]] },
    look: { wall: 'white', band: 'white', wide: .1 }, draw: ({ kit, side }) => chimney(kit, side(0), 5.6) }],
  // 5806. Nº 27, its mirror.
  [1194191740, { floors: [2.8],
    rows: { 0: [[sash(1.5, .38, 1.05, 2.05, 4), d(2.9, .36, 2.1, { colour: 'limeGrey', glazed: true }), sash(5.3, .38, 1.05, 2.05, 4), sash(6.95, .36, 1.05, 2.05)]] },
    look: { wall: 'white', band: 'white', wide: .14 }, draw: ({ kit, side }) => chimney(kit, side(0), 4) }],
  // 5341. Nº 31: the wide light of the closed terrace, then windows under flat arches. The right half stands outside the frame and repeats the axis.
  // The short back wall ends at the next house, nº 2547: no window there.
  [968159574, { floors: [2.2, 2.9],
    rows: { 0: [[glazed(.8, .32, 1.9, 'ironWhite'), d(2.85, .38, 1.95, { glazed: true, colour: 'dark', grille: 'bars' })], [sash(1.07, .85, 1.6, 2.5, 3), sash(2.85, .36, .85, 2.25), glazed(4.6, .36, 2.2, 'ironWhite'), sash(6.6, .36, .85, 2.25), sash(8.5, .36, .85, 2.25)]], 3: [none, none] },
    look: { wall: 'white', band: 'white', wide: .18 },
    draw: ({ kit, side, detail }) => { const f = side(0); kit.material = 'white'; f.block(3.95, 5.3, 94.42, 94.62, 0, .5); rails(kit, f, 3.98, 5.27, 94.62, 95.6, .48, 'dark', detail); kit.material = 'white'; f.slab(0, f.l, 97.1, 97.35, -.05, .18); } }],
  // 2164. Nº 3, a pair of two storeys over a basement, a shared balcony in the middle.
  [903652931, { floors: [1.5, 2.6, 2.85],
    rows: { 0: [CELLARS,
      [1.75, 4.25, 7.15, 10.45, 13.35, 15.85].map((u, i) => roll(u, .52, .65, 1.8, i === 2 ? .45 : .95)),
      [blind(1.75, .55, 1.1, 2.25, 2), blind(4.25, .55, 1.1, 2.25, 2), glazed(7.15, .5, 2.25, 'white'), glazed(10.5, .5, 2.25, 'white'), blind(13.35, .55, 1.1, 2.25, 2), blind(15.85, .55, 1.1, 2.25, 2)]] },
    look: { wall: 'white', band: 'limeSand', wide: .12 },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      foot(kit, f, 'limeTan', 106, 108.35, 106.9, CELLARS, .12);
      kit.material = 'white'; f.block(5.8, 11.75, 110.72, 110.95, 0, 1); f.slab(5.8, 11.75, 110.95, 111.75, .9, 1); for (const u of [5.8, 8.7, 11.65]) f.block(u, u + .1, 110.95, 111.75, 0, .9);
      rails(kit, f, 5.8, 11.75, 111.75, 112.1, .97, 'dark', detail);
      kit.material = 'doorGreen'; f.slab(-.3, f.l + .3, 113.5, 113.64, .7, .85); kit.material = 'limeSand'; f.slab(-.3, f.l + .3, 113.45, 113.52, -.05, .75);
    } }],
  // 2583. Nº 1, ochre under a grey band, balconies of glass and steel.
  [1204046441, { floors: [2.7, 4.35],
    rows: { 0: [[{ ...blind(2.95, .75, .05, 2, 2), surveyedEntry: true }, { ...gate(6.45, 1.8, 1.85, 'limeDark'), recess: 1.6 }], [blind(2.95, .75, .05, 2.45, 2), sash(7.2, .75, 1.1, 2.4)]], 1: [none, [w(1, .35, 1.1, 2.4)]], 2: [[{ ...blind(3.2, .6, .05, 2, 2), surveyedEntry: true }], [glazed(3.2, .6, 2.45, 'white')]] },
    look: { wall: 'ochre', band: 'ochre', wide: .05 },
    draw: ({ kit, side, detail }) => {
      // The way in: an open porch lined with dark grey, a white door at its back and a pillar near the right end.
      const p = side(0), y = 109.95;
      kit.material = 'limeDark'; p.slab(4.66, 4.7, y, y + 1.85, -1.58, -.02); p.slab(8.2, 8.24, y, y + 1.85, -1.58, -.02); p.slab(4.66, 8.24, y + 1.81, y + 1.85, -1.58, -.02);
      kit.material = 'white'; p.slab(6.9, 7.7, y, y + 1.78, -1.58, -1.5); kit.material = 'ochre'; p.slab(7.74, 8.02, y - .3, y + 1.85, -.3, 0);
      // One straight edge of tiles over the whole front, the recess on the right under it too, a dark gutter below; on the right the roof runs out past the gable.
      const near = (u: number, out: number) => 116.913 - .0096 * u - .38 * out, far = (u: number, out: number) => 121.516 + .0126 * u + .3264 * out;
      const end = 14.2, past = 14.85, crest = -6.96;
      leaf(kit, p, [[-.1, .55], [8.7, .55], [8.7, -.02], [-.1, -.02]], near, .12, 'tile', 'limeGrey');
      leaf(kit, p, [[8.7, .55], [past, .55], [past, -1.97], [8.7, -1.97]], near, .12, 'tile', 'limeGrey');
      leaf(kit, p, [[end, -1.97], [past, -1.97], [past, crest], [end, crest]], near, .12, 'tile', 'limeGrey');
      leaf(kit, p, [[end, crest], [past, crest], [past, -11.1], [end, -11.1]], far, .12, 'tile', 'limeGrey');
      leaf(kit, p, [[-.1, .66], [past, .66], [past, .5], [-.1, .5]], u => near(u, .55) - .09, .13, 'dark', 'dark');
      // The grey band goes round into the recess, up to the boards of the eaves.
      kit.material = 'limeDark';
      const jog = ([u, out]: readonly [number, number], y: number) => { const [x, z] = p.point(u, out); return v3(x, y, z); }, [j0, j1] = [[8.69, .03], [8.96, -1.97]] as const;
      kit.quad(jog(j0, 116), jog(j1, 116), jog(j1, near(...j1) - .1), jog(j0, near(...j0) - .1), jog([1, 0], 0).sub(jog([0, 0], 0)));
      for (const [k, a, b] of [[0, .3, 4.5], [2, 2, 5.3]] as const) {
        const f = side(k);
        kit.material = 'limeDark'; f.slab(0, f.l, 116, k ? 117.5 : 116.75, -.05, .03);
        kit.material = 'limeGrey'; f.block(a, b, 112.47, 112.65, 0, .95); rails(kit, f, a, b, 112.65, 113.6, .92, 'limeGrey', 2);
        if (detail < 2) for (const u of [a, (a + b) / 2, b]) f.slab(u - .02, u + .02, 112.65, 113.6, .88, .92);
        kit.material = 'glassClear'; f.slab(a, b, 112.75, 113.5, .89, .9);
      }
    } }],
]);
/** A chimney the height of the roof on the street wall, ending in two points. */
function chimney(kit: MeshKit, f: Side, u: number) {
  kit.material = 'white'; f.slab(u - .45, u + .45, 96, 101, -.55, .12);
  for (const s of [-.2, .2]) { f.slab(u + s - .16, u + s + .16, 101, 101.2, -.5, .05); f.slab(u + s - .07, u + s + .07, 101.2, 101.4, -.35, -.1); }
}

export const milagre547Seeds = [...fronts.keys()];
export const milagre547 = surveyed(fronts);
/** Ground storeys are counted from the street before each house, not from the middle of its plot. */
const FLOOR = new Map<number, number>([[1207771808, 98.5], [1457331099, 95.5], [1478592188, 93], [1117914729, 98.05], [1505424884, 97.9], [1512579, 96.3], [1194191740, 96.3], [968159574, 92.4], [903652931, 106.9], [1204046441, 109.95]]);
/** Houses whose walls no view shows: only the roof, off the laser of 2024. Slopes from the first corner `at`. */
const roofs = new Map<number, { at: readonly [number, number]; eaves: number; ridge: number; slopes: [number, number, number][] }>([
  // 2313, a hip of four slopes behind Beco do Forno; the rest are level decks of sheds and garages: 7592, 7700, 7751, 7902, 8345.
  [951394028, { at: [-1041.5, 1020], eaves: 103.6, ridge: 106, slopes: [[-.3433, .3129, 108.546], [.3204, .3786, 103.409], [.3653, -.3167, 104.063], [-.2819, -.1752, 108.506]] }],
  [1805011796, { at: [-1127.7, 1215.2], eaves: 112.7, ridge: 112.7, slopes: [[0, 0, 112.7]] }],
  [1277556720, { at: [-1161, 1174.6], eaves: 109.5, ridge: 109.5, slopes: [[0, 0, 109.5]] }],
  [2000878539, { at: [-1126.8, 1170], eaves: 110, ridge: 110, slopes: [[0, 0, 110]] }],
  [1888911873, { at: [-1155.9, 1174.1], eaves: 109.6, ridge: 109.6, slopes: [[0, 0, 109.6]] }],
  [921411960, { at: [-1091.2, 1060.1], eaves: 98, ridge: 98, slopes: [[0, 0, 98]] }],
]);
export const milagre547House = (h: House): House => {
  const r = roofs.get(h.seed), o = h.outline?.[0];
  if (r && !h.front && o && o[0] === r.at[0] && o[1] === r.at[1]) return { ...h, lidar: { eaves: r.eaves, ridge: r.ridge, compound: { slopes: r.slopes, groups: [r.slopes.map((_, i) => i)], finish: r.slopes.length > 1 ? 'tile' : 'gravel' } } } as House;
  const y = FLOOR.get(h.seed);
  return y != null && h.front?.from === 2026 && h.front.profile?.fullDepth ? withFloor(h, y) : h;
};
