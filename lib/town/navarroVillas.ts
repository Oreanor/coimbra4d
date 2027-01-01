import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { front, type Wall } from './saragoca510.ts';
import { balusters, bow, hood, poly } from './bandeira540.ts';
import { fan } from './republica570.ts';
import { arc, band, curve, level } from './evenBand.ts';

// The villas of Avenida Emídio Navarro from Largo da Portagem to the park, all of before 1935, today and in 1960 (ticket 1175).
// Fronts off the panoramas of June and September 2026, each frame laid flat on its wall by the place of the camera; widths are those of the plots, the heights of the eaves are the laser's.
// See dossiers/year-1960/avenida-navarro-south.md. Along a wall in metres from its left end; heights in the drawings are over the pavement, each house has its own pavement.
// The paint of today stands only today: a house of an earlier year keeps the colour the rules give it. Tiles and stone are of the age of the house.
type Draw = { kit: MeshKit; f: Wall; /** height over the pavement to the height in the town */ y: (v: number) => number; detail: number; paint: string; around: (a: number, b: number, y0: number, y1: number, out: number) => void };
type Villa = { l: number; /** the pavement over the ground floor, m */ foot: number; /** heights times this, where the laser gives the eaves higher than the view does */ k?: number; tops: number[]; holes: Hole[]; look: Partial<Look>; /** of today only */ wall?: string; draw: (x: Draw) => void };

const STONE = 'limeSand', PALE = 'limeFaint', WORN = 'limeTan';
const make = (v: Villa, paint: string): Front => {
  const at = (t: number) => t * (v.k ?? 1) + v.foot, floors = v.tops.map((t, i) => at(t) - (i ? at(v.tops[i - 1]) : 0));
  const rows = v.tops.map((t, i) => v.holes.filter(o => { const m = (o.y0 + o.y1) / 2; return m < t && (!i || m >= v.tops[i - 1]); }).sort((p, q) => p.u - q.u).map(o => ({ ...o, y0: Math.max(0, at(o.y0)), y1: at(o.y1) })));
  return front({ length: v.l, floors, rows, look: { ...v.look, wall: paint, topWall: paint, balustrade: undefined, oculi: undefined, hoods: undefined, wide: v.look.wide ?? .16, measuredStoreys: true } as Partial<Look>,
    draw: ({ kit, f, y, detail, around }) => v.draw({ kit, f, detail, paint, y: t => y + at(t), around: (a, b, y0, y1, out) => around(a, b, at(y0), at(y1), out) }) });
};

// ---- what these fronts are made of ---------------------------------------------------------------------------------
const casement = (u: number, half: number, y0: number, y1: number, rise = .12, more: Partial<Hole> = {}): Hole => w(u, half, y0, y1, { grid: [2, 1], transom: true, rise, ...more } as Partial<Hole>);
/** A prism standing on a plan given along the wall and out from it. */
const block = (kit: MeshKit, f: Wall, plan: readonly (readonly [number, number])[], y0: number, y1: number) => {
  const ring = (y: number) => plan.map(([u, at]) => { const [x, z] = f.point(u, at); return new Vector3(x, y, z); });
  kit.loft(ring(y0), ring(y1), [true, true]);
};
/** Mouldings one over the other: [from, to, how far out]. */
const mould = ({ kit, f, y }: Draw, a: number, b: number, paint: string, steps: readonly (readonly [number, number, number])[]) => { kit.material = paint; for (const [y0, y1, out] of steps) f.slab(a, b, y(y0), y(y1), -.02, out); };
const dentils = ({ kit, f, y, detail }: Draw, a: number, b: number, y0: number, y1: number, out: number, step: number, paint: string) => {
  if (detail) return; kit.material = paint; const n = Math.round((b - a) / step);
  for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n; f.block(u - step * .27, u + step * .27, y(y0), y(y1), 0, out); }
};
/** An iron rail on a stone slab; `out` tells how far it stands out along its length, 0…1. */
const ironwork = ({ kit, f, y, detail }: Draw, a: number, b: number, deck: number, top: number, out: (t: number) => number, paint = 'iron', slab = .2, stone = STONE) => {
  const curved = Math.abs(out(.5) - out(.02)) > .03, n = curved ? [12, 6, 4][detail] : 1, at = (i: number) => a + (b - a) * i / n;
  for (let i = 0; i < n; i++) {
    const u = at(i), v = at(i + 1), p = out(i / n), q = out((i + 1) / n), ring = (x: number, z: number) => [[u, p - x], [v, q - x], [v, q - z], [u, p - z]] as const;
    kit.material = stone; block(kit, f, [[u, 0], [v, 0], [v, q], [u, p]], y(deck - slab), y(deck)); if (detail < 2) block(kit, f, [[u, 0], [v, 0], [v, q * .86], [u, p * .86]], y(deck - slab - .1), y(deck - slab));
    kit.material = paint; block(kit, f, ring(.08, .03), y(top - .05), y(top)); block(kit, f, ring(.07, .04), y(deck + .08), y(deck + .12));
    if (!detail) block(kit, f, ring(.07, .04), y(top - .24), y(top - .21));
  }
  kit.material = paint;
  for (const u of [a + .03, b - .06]) { const e = out(u < (a + b) / 2 ? 0 : 1) - .04; f.slab(u, u + .03, y(top - .05), y(top), 0, e); f.slab(u, u + .03, y(deck + .08), y(deck + .12), 0, e); if (detail < 2) for (let k = 1; k < 4; k++) f.slab(u, u + .025, y(deck), y(top), e * k / 4, e * k / 4 + .025); }
  const bars = Math.round((b - a) / [.12, .36, .9][detail]);
  for (let i = 0; i <= bars; i++) { const t = i / bars, u = a + .04 + (b - a - .08) * t, e = out(t) - .055; f.slab(u - .012, u + .012, y(deck), y(top - .03), e - .012, e + .012); if (!detail && i % 2) f.slab(u - .045, u + .045, y(deck + .38), y(deck + .47), e - .008, e + .008); }
};
/** Iron before the foot of a window, between its jambs. */
const guard = ({ kit, f, y, detail }: Draw, u: number, half: number, y0: number, y1: number, paint = 'iron') => {
  if (detail > 1) return; kit.material = paint; for (const v of [y0 + .03, y1 - .04]) f.slab(u - half, u + half, y(v), y(v + .03), .02, .05);
  const n = detail ? 3 : 8; for (let i = 0; i <= n; i++) { const x = u - half + .02 + (2 * half - .04) * i / n; f.slab(x - .01, x + .01, y(y0), y(y1), .025, .045); }
  if (!detail) for (let i = 0; i < n; i += 2) { const x = u - half + (2 * half) * (i + 1) / n; f.slab(x - .07, x + .07, y((y0 + y1) / 2 - .03), y((y0 + y1) / 2 + .03), .028, .042); }
};
/** A scroll of stone under a slab, kept to three steps. */
const console_ = ({ f, y }: Draw, u: number, top: number, high: number, out: number, half = .14) => { f.slab(u - half, u + half, y(top - high * .4), y(top), 0, out); f.slab(u - half * .9, u + half * .9, y(top - high * .72), y(top - high * .4), 0, out * .62); f.slab(u - half * .8, u + half * .8, y(top - high), y(top - high * .72), 0, out * .3); };
/** A balcony of stone: slab, little columns between two end piers, scrolls below. */
const stoneBalcony = (x: Draw, a: number, b: number, deck: number, top: number, out: number, under: readonly number[], high: number, paint = STONE, piers: readonly number[] = []) => {
  const { kit, f, y, detail } = x; kit.material = paint;
  f.slab(a, b, y(deck - .22), y(deck), 0, out); f.slab(a + .08, b - .08, y(deck - .34), y(deck - .22), 0, out - .1);
  for (const u of [a + .11, ...piers, b - .11]) f.slab(u - .11, u + .11, y(deck), y(top), out - .24, out - .02);
  balusters(f, a + .2, b - .2, y(deck), out - .13, detail, top - deck, .22);
  for (const u of [a + .1, b - .1]) { f.slab(u - .1, u + .1, y(top - .14), y(top), 0, out - .2); f.slab(u - .1, u + .1, y(deck), y(deck + .14), 0, out - .2); if (detail < 2) for (let k = 0; k < 3; k++) { const e = (out - .25) * (k + .5) / 3; f.slab(u - .05, u + .05, y(deck + .14), y(top - .14), e - .05, e + .05); } }
  for (const u of under) console_(x, u, deck - .34, high, out * .8, .15);
};
/** Jambs and a round or flat arch of stone with its block in the middle. */
const arch = ({ kit, f, y, detail }: Draw, u: number, half: number, y0: number, spring: number, rise: number, wide: number, by: number, paint: string, key = true) => {
  kit.material = paint; if (spring > y0) for (const q of [-1, 1]) f.slab(u + q * (half + wide / 2) - wide / 2, u + q * (half + wide / 2) + wide / 2, y(y0), y(spring), 0, by);
  hood(kit, f, u, half, y(spring), rise, wide, by, detail ? 6 : 12);
  if (key) f.slab(u - .1, u + .1, y(spring + rise - .04), y(spring + rise + wide + .07), 0, by + .05);
};
/** A light bowed ledge over a window that turns down to its two ends. */
const brow = ({ kit, f, y, detail }: Draw, u: number, half: number, v: number, rise: number, by: number, paint: string) => { kit.material = paint; hood(kit, f, u, half, y(v), rise, .11, by, detail ? 4 : 8); for (const q of [-1, 1]) f.slab(u + q * (half + .06) - .13, u + q * (half + .06) + .13, y(v - .07), y(v + .05), 0, by); };
const sill = ({ kit, f, y }: Draw, u: number, half: number, v: number, paint: string, out = .16) => { kit.material = paint; f.slab(u - half, u + half, y(v - .14), y(v), 0, out); f.slab(u - half + .08, u + half - .08, y(v - .24), y(v - .14), 0, out * .6); };
/** Corner stones, long and short. */
const quoins = ({ kit, f, y, detail }: Draw, u: number, side: 1 | -1, y0: number, y1: number, wide: number, paint: string, by = .07, step = .42) => {
  kit.material = paint; const n = Math.max(1, Math.round((y1 - y0) / step));
  if (detail > 1) { f.slab(Math.min(u, u + side * wide), Math.max(u, u + side * wide), y(y0), y(y1), 0, by); return; }
  for (let i = 0; i < n; i++) { const k = u + side * wide * (i % 2 ? .8 : 1), a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n; f.slab(Math.min(u, k), Math.max(u, k), y(a + .025), y(b - .025), 0, by); f.slab(Math.min(u, k), Math.max(u, k), y(a - .025), y(a + .025), 0, by * .4); }
};
/** A round window in the wall, or a round frame standing free. */
const oculus = ({ kit, f, y, detail }: Draw, u: number, v: number, r: number, wide: number, paint: string, glass = true, at = 0) => {
  const n = detail ? 10 : 20, ring = (k: number) => arc(u, y(v), k, 0, 2 * Math.PI, n); kit.material = paint; band(kit, f, ring(r), ring(r + wide), at, at + .09, false);
  if (glass) { kit.material = 'glass'; poly(kit, f, Array.from({ length: n }, (_, i) => [u + r * Math.cos(2 * Math.PI * i / n), y(v) + r * Math.sin(2 * Math.PI * i / n)] as const), at + .005, at + .02); kit.material = 'white'; if (!detail) { f.slab(u - .02, u + .02, y(v - r), y(v + r), at + .02, at + .04); f.slab(u - r, u + r, y(v - .02), y(v + .02), at + .02, at + .04); } }
};
/** An urn on its foot, with the fruit or the flames that fill it. */
const urn = ({ kit, f, y, detail }: Draw, u: number, v: number, high: number, at: number, paint = STONE, leafy = false) => {
  const [x, z] = f.point(u, at), s = high / 1.2, p = (r: number, h: number): [number, number] => [r * s, y(v) + h * s], n = [14, 8, 5][detail];
  kit.material = paint; f.slab(u - .2 * s, u + .2 * s, y(v), y(v + .1 * s), at - .2 * s, at + .2 * s);
  turned(kit, x, z, [p(.13, .1), p(.07, .2), p(.12, .27), p(.26, .42), p(.3, .58), p(.25, .68), p(.3, .74), p(.3, .79), p(.17, .8)], n);
  if (!leafy || detail > 1) { turned(kit, x, z, [p(.17, .79), p(.19, .9), p(.13, 1.04), p(.02, 1.2)], n); return; }
  turned(kit, x, z, [p(.16, .79), p(.19, .86), p(.12, .95), p(.01, .98)], n); // a crown of pointed leaves, bent outwards
  for (let i = 0; i < 9; i++) { const k = i * 2.4, lean = i ? .1 + .11 * (i % 3) : 0, top = new Vector3(x + Math.cos(k) * lean * s, y(v) + (i ? 1.2 - .09 * (i % 3) : 1.26) * s, z + Math.sin(k) * lean * s), low = y(v) + .88 * s, c = Math.cos(k), q = Math.sin(k), ring = [[-.05, .03], [.05, .03], [0, .11]].map(([a, b]) => new Vector3(x + (c * b - q * a) * s, low, z + (q * b + c * a) * s)); kit.loft(ring, ring.map(() => top.clone())); }
};
/** A gable standing on the wall: its field and the ledge that climbs its two sides. */
const gable = ({ kit, f, y }: Draw, a: number, b: number, v: number, tip: number, wall: string, trim: string, thick: number, by: number, back = -.3) => {
  const m = (a + b) / 2; kit.material = wall; poly(kit, f, [[a, y(v)], [b, y(v)], [m, y(tip)]], back, .02);
  kit.material = trim; for (const [p, q] of [[[a, v], [m, tip]], [[m, tip], [b, v]]] as const) {
    poly(kit, f, [[p[0], y(p[1])], [q[0], y(q[1])], [q[0], y(q[1] + thick)], [p[0], y(p[1] + thick)]], back, by); poly(kit, f, [[p[0], y(p[1] - thick * .6)], [q[0], y(q[1] - thick * .6)], [q[0], y(q[1])], [p[0], y(p[1])]], back, by * .5);
  }
};
/** Two leaves of boards with raised panels. */
const leaves = ({ kit, f, y, detail }: Draw, u: number, half: number, y0: number, y1: number, paint: string) => {
  if (detail) return; kit.material = paint; const n = Math.max(3, Math.round((y1 - y0) / .7));
  for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const a = y0 + .1 + (y1 - y0 - .15) * i / n, b = y0 + .02 + (y1 - y0 - .15) * (i + 1) / n, m = u + q * half / 2; f.slab(m - half * .32, m + half * .32, y(a), y(b), -.14, -.07); }
};

// ---- the houses, from the park to Largo da Portagem ----------------------------------------------------------------
const villas = new Map<number, Villa>();
/** nº 64. Ground storey of green tiles between tall openings, a fourth low storey over the cornice, eaves of tiles. */
villas.set(128961552, (() => {
  const us = [1.4, 3.95, 6.45, 9.15], HALF = .55;
  return { l: 10.98, foot: -.4, tops: [5.35, 10.4, 12.9], wall: 'white',
    holes: [...us.slice(0, 3).map(u => casement(u, HALF, 1.15, 4.5, .18, { grid: [2, 2] })), d(us[3], .68, 4.5, { rise: .18, colour: 'oxblood', fanlight: true }),
      ...us.map((u, i) => casement(u, HALF, i % 3 ? 5.95 : 6.7, 8.95, .2)), ...us.map(u => casement(u, .3, 11.15, 11.9, .22, { grid: [2, 1] }))],
    look: { band: PALE, wide: .24, frame: 'white' },
    draw: x => {
      const { kit, f, y, around } = x, l = f.l; kit.material = 'azulejoStraw'; around(.25, l - .25, .95, 5.15, .02);
      kit.material = PALE; around(0, l, -.6, .95, .06); for (const a of [0, l - .28]) f.block(a, a + .28, y(.95), y(10.3), 0, .05);
      mould(x, 0, l, PALE, [[5.2, 5.35, .1], [5.35, 5.45, .16]]); mould(x, 0, l, PALE, [[9.95, 10.12, .06], [10.3, 10.48, .12], [10.48, 10.75, .24], [10.75, 11.02, .38]]); mould(x, 0, l, PALE, [[12.3, 12.48, .1], [12.48, 12.66, .2], [12.66, 12.82, .3]]);
      for (const u of us) { brow(x, u, HALF + .3, 9.25, .2, .16, PALE); arch(x, u, .42, 12.1, 12.1, .22, .1, .08, PALE); kit.material = PALE; f.slab(u - .1, u + .1, y(4.68), y(5.05), 0, .12); }
      for (const u of [us[0], us[3]]) sill(x, u, .8, 6.7, PALE);
      for (const u of [us[0], us[2]]) { kit.material = 'dark'; f.block(u - .4, u + .4, y(.3), y(.65), .06, .07); kit.material = 'iron'; if (!x.detail) for (let i = 0; i < 6; i++) f.slab(u - .36 + i * .14, u - .34 + i * .14, y(.3), y(.65), .07, .09); }
      ironwork(x, 2.45, 7.95, 5.75, 6.85, () => .75, 'rust', .22, PALE); kit.material = PALE; for (const u of [2.9, 5.2, 7.5]) console_(x, u, 5.45, .45, .5);
      leaves(x, us[3], .68, 0, 3.2, 'oxblood');
    } };
})());
/** nº 65, the house of 1902, a hotel since 1955: patterned tiles, clay crests over its windows, a blind attic with four urns. */
villas.set(1497822372, (() => {
  const us = [1.25, 3.4, 5.15, 6.9, 9], low = [1.25, 3.4, 6.9, 9], HALF = .47;
  return { l: 9.98, foot: -.4, tops: [5.85, 12.73], wall: 'limeFaint',
    holes: [...low.slice(0, 2).map(u => casement(u, HALF, 2.8, 4.75, .12)), d(5.3, .55, 4.35, { y0: 1.1, raisedEntry: true, rise: .55, colour: 'timberDark', blind: true }), ...low.slice(2).map(u => casement(u, HALF, 2.8, 4.75, .12)),
      ...us.map((u, i) => casement(u, HALF, i % 4 ? 6.08 : 6.95, 8.9, .1))],
    look: { hiddenEaves: true, band: PALE, wide: .28, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail, around } = x, l = f.l;
      kit.material = 'azulejoStraw'; around(.3, l - .3, 1.38, 10.45, .02); kit.material = PALE; around(0, l, -.6, 1.38, .05);
      for (const [a, b] of [[0, .36], [1.98, 2.5], [7.74, 8.2], [l - .36, l]]) { kit.material = PALE; f.block(a, b, y(1.38), y(10.9), 0, .08); if (!detail) { const m = (a + b) / 2; oculus(x, m, 8.3, .09, .06, PALE, false, .08); f.slab(m - .05, m + .05, y(7), y(8.1), .08, .1); f.slab(m - .05, m + .05, y(8.5), y(9.4), .08, .1); } }
      kit.material = PALE; around(.36, l - .36, 2.45, 2.62, .05);
      mould(x, 0, l, PALE, [[5.55, 5.7, .1], [5.7, 5.92, .18]]);
      // stone heads under a crest of burnt clay
      for (const [list, v] of [[low, 4.87], [us, 9]] as const) for (const u of list) {
        kit.material = PALE; hood(kit, f, u, HALF, y(v - .1), .12, .3, .07, detail ? 4 : 8); brow(x, u, HALF + .18, v + .16, .2, .15, 'render');
        kit.material = 'render'; if (detail < 2) { poly(kit, f, bow(u, .3, y(v + .44), .32, 8), 0, .1); for (const q of [-1, 1]) poly(kit, f, bow(u + q * .36, .17, y(v + .38), .18, 6), 0, .08); f.slab(u - .07, u + .07, y(v + .6), y(v + .84), 0, .13); }
      }
      for (const u of low) { kit.material = 'dark'; f.block(u - .45, u + .45, y(.45), y(.9), .05, .06); kit.material = 'iron'; if (!detail) { for (let i = 0; i < 7; i++) f.slab(u - .42 + i * .135, u - .4 + i * .135, y(.45), y(.9), .06, .08); f.slab(u - .45, u + .45, y(.66), y(.69), .06, .08); } }
      arch(x, 5.3, .55, 1.1, 4.35, .55, .22, .1, PALE); fan(kit, f, 5.3, .55, y(4.35), .55, detail, 'iron'); leaves(x, 5.3, .55, 1.15, 4.2, 'timberDark');
      kit.material = 'terracotta'; for (let i = 0; i < 5; i++) f.slab(4.78, 5.82, y(0), y(1.1 - .22 * i), 0, .06 + .2 * i);
      const swell = (t: number) => .62 + .3 * Math.sin(Math.PI * t) ** 2; ironwork(x, 2.5, 7.75, 6.04, 7.1, swell, 'iron', .2, PALE); kit.material = PALE; for (const u of [3, 7.25]) console_(x, u, 5.75, .6, .5); console_(x, 5.3, 5.75, .7, .72, .2);
      // the band of painted tiles: blue and ochre scrolls on white
      kit.material = 'azulejoWhite'; f.block(.36, l - .36, y(10.42), y(10.92), 0, .05);
      if (!detail) for (let i = 0; i < 22; i++) { const u = .6 + i * .42; if ([2.24, 7.97].some(m => Math.abs(m - u) < .3)) continue; kit.material = i % 3 ? 'azulejo' : 'render'; band(kit, f, curve(u - .17, u + .17, 6, () => y(10.64)), curve(u - .17, u + .17, 6, p => y(10.7 + .16 * Math.sqrt(Math.max(0, 1 - ((p - u) / .17) ** 2)))), .05, .06); }
      mould(x, 0, l, PALE, [[10.92, 11.1, .12], [11.1, 11.3, .26], [11.3, 11.5, .44], [11.5, 11.68, .6]]);
      kit.material = PALE; f.slab(0, l, y(11.68), y(12.9), -.3, .08); f.slab(-.06, l + .06, y(12.9), y(13.05), -.36, .2);
      for (const u of [.22, 2.24, 7.97, l - .22]) { kit.material = PALE; f.slab(u - .26, u + .26, y(11.68), y(13.05), -.34, .18); urn(x, u, 13.05, 1.15, -.06, STONE, true); }
      kit.material = 'limeCream'; f.block(4.3, 5.9, y(12.1), y(12.7), .08, .1);
    } };
})());
/** Nº 66-67. Round arches in pairs, corners of cut stone with Ionic heads, a pierced parapet, a bowed iron balcony. */
villas.set(407454258, (() => {
  const pair = [1.75, 3.3, 7.35, 8.95], HALF = .5, LOW = [2.45, 4.35], UP = [6.5, 8.45];
  return { l: 10.68, foot: -.15, tops: [5.5, 10.95], wall: 'teotonioPale',
    holes: [...pair.slice(0, 2).map(u => casement(u, HALF, LOW[0], LOW[1], HALF)), d(5.25, .62, 4.3, { rise: .6, colour: 'timberWorn', blind: true }), ...pair.slice(2).map(u => casement(u, HALF, LOW[0], LOW[1], HALF)),
      ...pair.map(u => casement(u, HALF, UP[0], UP[1], HALF)), casement(5.25, .6, 6.02, UP[1], .58)],
    look: { hiddenEaves: true, band: WORN, wide: .16, frame: 'timberDark' },
    draw: x => {
      const { kit, f, y, detail, around } = x, l = f.l; kit.material = WORN; around(0, l, -.6, 1.2, .05);
      for (const s of [1, -1] as const) { const u = s > 0 ? 0 : l, m = u + s * .33; quoins(x, u, s, 1.2, 9.45, .62, PALE); kit.material = PALE; f.slab(m - .33, m + .33, y(9.5), y(9.62), 0, .14); f.slab(m - .36, m + .36, y(9.95), y(10.05), 0, .18); f.slab(m - .28, m + .28, y(9.62), y(9.95), 0, .1); for (const q of [-1, 1]) if (detail < 2) poly(kit, f, Array.from({ length: 10 }, (_, i) => [m + q * .3 + .17 * Math.cos(i * .6283), y(9.78) + .17 * Math.sin(i * .6283)] as const), .02, .2); }
      // the arches stand on short capitals that run from window to window
      for (const [v, us] of [[LOW[1], pair], [UP[1], [...pair, 5.25]]] as const) for (const u of us) { const k = u === 5.25 ? .6 : HALF; kit.material = PALE; hood(kit, f, u, k, y(v), k, .2, .1, detail ? 6 : 12); hood(kit, f, u, k + .2, y(v), k + .2, .06, .15, detail ? 6 : 12); for (const q of [-1, 1]) f.slab(u + q * (k + .14) - .16, u + q * (k + .14) + .16, y(v - .12), y(v + .04), 0, .14); }
      arch(x, 5.25, .62, 0, 4.3, .6, .26, .12, WORN); fan(kit, f, 5.25, .62, y(4.3), .6, detail, 'iron'); leaves(x, 5.25, .62, .05, 4.2, 'timberWorn');
      for (const [a, b] of [[.95, 4.1], [6.55, 9.7]]) for (const v of [2.45, 6.5]) { sill(x, (a + b) / 2, (b - a) / 2, v, WORN, .2); if (!detail) for (const u of [a + .2, b - .2]) f.slab(u - .1, u + .1, y(v - .42), y(v - .24), 0, .12); }
      for (const u of pair) for (const v of [2.45, 6.5]) guard(x, u, HALF, v, v + .28);
      mould(x, 0, l, PALE, [[5.3, 5.48, .08], [5.48, 5.66, .15]]);
      const swell = (t: number) => .5 + .42 * Math.sin(Math.PI * t); ironwork(x, 3.95, 6.55, 5.98, 7.05, swell, 'iron', .24, WORN); kit.material = WORN; for (const u of [4.4, 5.25, 6.1]) console_(x, u, 5.66, .42, .5, .17);
      mould(x, -.04, l + .04, WORN, [[10.05, 10.2, .1], [10.42, 10.6, .22], [10.6, 10.82, .4], [10.82, 11, .55]]); dentils(x, 0, l, 10.2, 10.42, .2, .26, WORN);
      // pierced stone: a row of rings and crosses between two rails
      const a = .75, b = l - .75, v0 = 11.2, v1 = 11.92; kit.material = WORN; f.slab(0, l, y(11), y(v0), -.22, .06); f.slab(0, l, y(v1), y(12.08), -.24, .1);
      for (const u of [0, l - .75]) f.slab(u, u + .75, y(v0), y(v1), -.22, .08);
      if (detail === 2) f.slab(a, b, y(v0), y(v1), -.16, -.02); else { const n = 11, s = (b - a) / n, m = (v0 + v1) / 2; for (let i = 0; i < n; i++) { const u = a + s * (i + .5), k = detail ? 8 : 14; band(kit, f, arc(u, y(m), .17, 0, 2 * Math.PI, k), arc(u, y(m), .3, 0, 2 * Math.PI, k), -.15, -.03, false); f.slab(u + s / 2 - .09, u + s / 2 + .09, y(v0), y(v1), -.15, -.02); f.slab(u - .035, u + .035, y(v0), y(v1), -.13, -.05); f.slab(u - s / 2, u + s / 2, y(m - .035), y(m + .035), -.13, -.05); } }
      kit.material = PALE; f.slab(4.85, 5.75, y(12.08), y(12.2), -.2, .06); poly(kit, f, bow(5.3, .36, y(12.2), .2), -.1, .02); oculus(x, 5.3, 12.52, .36, .2, PALE, false, -.16);
      kit.material = 'render'; for (const u of [.34, l - .34]) { poly(kit, f, bow(u, .2, y(12.08), .72, 8), -.14, -.02); if (!detail) for (const q of [-1, 1]) poly(kit, f, bow(u + q * .15, .1, y(12.08), .5, 6), -.1, .02); }
    } };
})());
/** Nº 68-69. Four storeys; balconies of stone that change places from floor to floor, gables in a bow over the two ends, teeth between them. */
villas.set(802625518, (() => {
  const U = [1.7, 4.95, 7.8, 11.55], HALF = .66, ends = (u: number) => u === U[0] || u === U[3];
  const gate = (u: number, half: number): Hole => d(u, half, 2.75, { rise: half * .82, colour: 'doorGreen', glazed: true, fanlight: true });
  return { l: 13.52, foot: -.2, tops: [4.2, 7.95, 11.85, 16.6], wall: 'limeFaint',
    holes: [gate(U[0], .65), gate(U[1], 1.05), gate(U[2], 1.05), gate(U[3], .65),
      ...U.map(u => casement(u, ends(u) ? HALF : .5, ends(u) ? 4.35 : 5.4, 7, .14, { grid: [ends(u) ? 3 : 2, 2] })), ...U.map(u => casement(u, ends(u) ? .64 : .5, ends(u) ? 9.15 : 8.45, 11, .06, { grid: [ends(u) ? 3 : 2, 2] })),
      ...U.map(u => casement(u, ends(u) ? HALF : .52, ends(u) ? 12.3 : 12.95, 14.9, 0, { grid: [ends(u) ? 3 : 2, 2] }))],
    look: { hiddenEaves: true, band: STONE, wide: .16, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail, paint, around } = x, l = f.l; kit.material = STONE; around(0, l, -.6, .85, .07);
      // green glazed bricks between piers of stone
      for (const [u, half] of [[U[0], .65], [U[1], 1.05], [U[2], 1.05], [U[3], .65]] as const) { arch(x, u, half, 0, 2.75, half * .82, .3, .13, STONE); fan(kit, f, u, half, y(2.75), half * .82, detail, 'doorGreen'); }
      for (const [a, b] of [[.3, .7], [2.7, 3.05], [3.35, 3.6], [9.2, 9.55], [9.9, 10.2], [12.6, 13.05]]) { kit.material = STONE; f.block(a - .1, b + .1, y(.85), y(2.62), 0, .05); kit.material = 'azulejoEmerald'; f.block(a, b, y(.95), y(2.5), .05, .07); }
      for (const u of [.02, 3.05, 9.75, l - .28]) { kit.material = STONE; f.block(u, u + .26, y(.85), y(4.05), 0, .1); }
      for (const [v, out] of [[4.05, .2], [7.85, .14], [11.75, .2]] as const) mould(x, 0, l, STONE, [[v - .14, v, out * .5], [v, v + .18, out]]);
      const over = (u: number, half: number, v: number) => { kit.material = STONE; for (const q of [-1, 1]) console_(x, u + q * (half + .17), v, .5, .24, .09); f.slab(u - half - .34, u + half + .34, y(v), y(v + .16), 0, .32); };
      for (const u of U) {
        const e = ends(u), h1 = e ? HALF : .5; over(u, h1, 7.28); if (detail < 2) { kit.material = STONE; f.slab(u - .12, u + .12, y(7.1), y(7.8), 0, .17); f.slab(u - .25, u + .25, y(7.5), y(7.62), 0, .12); }
        kit.material = STONE; hood(kit, f, u, h1 + .1, y(11.05), .32, .14, .2, detail ? 4 : 8); poly(kit, f, bow(u, h1 - .05, y(11.1), .3, 8), 0, .12);
        over(u, e ? HALF : .52, 15.25);
        if (!e) { sill(x, u, .78, 5.4, STONE, .26); sill(x, u, .8, 12.95, STONE, .26); kit.material = STONE; poly(kit, f, [[u - .86, y(15.41)], [u + .86, y(15.41)], [u + .5, y(15.72)], [u - .5, y(15.72)]], 0, .22); if (detail < 2) for (const v of [5.16, 12.7]) for (const q of [-.55, .55]) f.slab(u + q - .08, u + q + .08, y(v - .25), y(v), 0, .18); } else sill(x, u, .95, 9.15, STONE, .26);
      }
      stoneBalcony(x, .35, 2.95, 4.55, 5.42, .85, [.75, 2.55], .5); stoneBalcony(x, 10.3, 12.95, 4.55, 5.42, .85, [10.7, 12.55], .5);
      stoneBalcony(x, 4.1, 8.95, 8.55, 9.42, .85, [4.5, 6.45, 8.55], .5, STONE, [6.05, 6.85]);
      stoneBalcony(x, .35, 2.95, 12.45, 13.4, .85, [.75, 2.55], .6); stoneBalcony(x, 10.3, 12.95, 12.45, 13.4, .85, [10.7, 12.55], .6);
      dentils(x, 3.35, 10, 14.75, 14.95, .05, .28, WORN); dentils(x, 3.5, 9.9, 16.05, 16.25, .2, .3, STONE);
      mould(x, 3.45, 9.95, STONE, [[15.95, 16.05, .1], [16.25, 16.5, .25], [16.5, 16.72, .42]]); kit.material = paint; f.slab(3.4, 10, y(16.7), y(16.95), -.3, .06); kit.material = STONE; for (let i = 0; i < 10; i++) f.slab(3.7 + i * .61, 4 + i * .61, y(16.95), y(17.25), -.3, .06);
      // the two ends go up into a bowed gable, a fan of painted tiles under it, a block on top
      for (const m of [U[0], U[3]]) {
        const a = m - 1.72, b = m + 1.72, n = detail ? 6 : 12, top = (k: number) => curve(a, b, n, u => y(k + .75 * (1 - ((u - m) / 1.72) ** 2)));
        kit.material = paint; band(kit, f, level(top(16.5), y(16.3)), top(17.25), -.3, .05); kit.material = STONE; band(kit, f, top(17.2), top(17.5), -.36, .34); band(kit, f, top(17.02), top(17.2), -.3, .2);
        kit.material = 'azulejoWhite'; poly(kit, f, bow(m, .95, y(15.75), .7), .05, .07); kit.material = 'azulejo'; if (!detail) for (const q of [-.5, 0, .5]) poly(kit, f, bow(m + q, .18, y(15.95), .26, 6), .07, .08);
        arch(x, m, .97, 15.75, 15.75, .7, .17, .16, STONE, false); if (detail < 2) { kit.material = WORN; for (let i = 0; i < 5; i++) poly(kit, f, bow(m - .68 + i * .34, .15, y(15.45), .2, 5), 0, .2); }
        kit.material = STONE; for (const q of [-1, 1]) { const u = m + q * 1.58; f.slab(u - .15, u + .15, y(14.9), y(17.3), 0, .2); console_(x, u, 17.3, .9, .4, .17); console_(x, u, 15.9, .7, .3, .13); }
        f.slab(m - .17, m + .17, y(17.75), y(18.55), -.28, .3); f.slab(m - .28, m + .28, y(18.5), y(18.72), -.3, .34); f.slab(m - .13, m + .13, y(18.72), y(18.95), -.24, .2);
      }
    } };
})());
/** Nº 63. White, strips of flowers on tiles between its three bays, a high attic with a tower in the middle. */
villas.set(351622151, (() => {
  const us = [1.75, 4.95, 8.05], HALF = .5;
  return { l: 9.34, foot: -.35, tops: [5.1, 12.3], wall: 'white',
    holes: [casement(us[0], HALF, 1.45, 3.8, .2), d(us[1], .6, 3.25, { rise: .65, colour: 'timberWorn', blind: true }), casement(us[2], HALF, 1.45, 3.8, .2), ...us.map(u => casement(u, HALF, 5.5, 8, .22))],
    look: { hiddenEaves: true, band: 'limeMoss', wide: .05, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail, paint, around } = x, l = f.l; kit.material = PALE; around(0, l, -.6, .75, .05);
      for (const u of [0, 3.05, 6.5, l - .38]) { kit.material = PALE; f.block(u, u + .38, y(.75), y(9.9), 0, .07); }
      for (const v of [1.9, 2.5, 3.1]) { if (detail) break; kit.material = PALE; around(.4, l - .4, v, v + .03, .03); }
      for (const u of [3.75, 6.12]) for (const [a, b] of [[2.3, 4], [6, 8.1]]) { kit.material = 'limeCelery'; f.block(u - .14, u + .14, y(a), y(b), 0, .03); if (!detail) for (let i = 0; i < 9; i++) { kit.material = i % 3 ? 'leaf' : 'orange'; const v = a + .1 + (b - a - .2) * i / 8, q = i % 2 ? .06 : -.06; poly(kit, f, Array.from({ length: 6 }, (_, k) => [u + q + .075 * Math.cos(k * 1.047), y(v) + .075 * Math.sin(k * 1.047)] as const), .03, .045); } }
      mould(x, 0, l, PALE, [[4.95, 5.06, .07], [5.06, 5.22, .15]]); for (const u of us) brow(x, u, HALF + .16, 8.3, .26, .1, PALE);
      for (const u of [1, 2.5, 4.2, 5.7, 7.3, 8.8]) for (const v of [4.95, 8.75]) { kit.material = PALE; console_(x, u, v, .42, .16, .11); }
      poly(kit, f, [[us[1] - .75, y(8.55)], [us[1] + .75, y(8.55)], [us[1], y(8.85)]], 0, .12);
      guard(x, us[0], HALF, 1.45, 2.1); guard(x, us[2], HALF, 1.45, 2.1); for (const u of us) { guard(x, u, HALF, 5.5, 6.15); }
      arch(x, us[1], .6, 0, 3.25, .65, .2, .1, PALE); fan(kit, f, us[1], .6, y(3.25), .65, detail, 'iron'); leaves(x, us[1], .6, .05, 3.2, 'timberWorn');
      mould(x, 0, l, PALE, [[9.2, 9.3, .06], [9.55, 9.72, .16], [9.72, 9.92, .32], [9.92, 10.05, .42]]);
      // the attic: two lower wings with a round light, the tower between its pilasters
      for (const [a, b, u] of [[0, 3.5, 1.9], [6.35, l, 8.1]]) { kit.material = paint; f.slab(a, b, y(10.05), y(11.5), -.28, .04); mould(x, a, b, PALE, [[11.5, 11.68, .14], [11.68, 11.85, .28]]); oculus(x, u, 10.75, .32, .15, PALE, true, .04); }
      kit.material = paint; f.block(3.5, 6.35, y(10.05), y(13), 0, .06); kit.material = PALE; for (const a of [3.5, 5.97]) f.block(a, a + .38, y(10.05), y(13), .06, .14);
      kit.material = PALE; f.slab(3.35, 6.5, y(13), y(13.2), -.3, .3); poly(kit, f, [[3.45, y(13.2)], [6.4, y(13.2)], [us[1], y(14.12)]], -.3, .18); arch(x, us[1], .34, 10.35, 11.65, .2, .13, .12, PALE);
      kit.material = 'glass'; f.block(us[1] - .34, us[1] + .34, y(10.35), y(11.65), .06, .07); poly(kit, f, bow(us[1], .34, y(11.65), .2), .06, .07); kit.material = 'white'; f.block(us[1] - .03, us[1] + .03, y(10.35), y(11.85), .07, .1); f.block(us[1] - .34, us[1] + .34, y(11.5), y(11.55), .07, .1);
      for (const u of [.25, l - .25]) { kit.material = PALE; f.slab(u - .24, u + .24, y(11.85), y(12), -.3, .16); urn(x, u, 12, .8, -.06, PALE); }
    } };
})());
/** Nº 58-60, raised to four storeys: plain windows with two rows of doors on shared balconies. */
villas.set(1488650564, (() => {
  const win = [1.42, 9.35], door = [4.15, 6.45], rows = [[5.2, 6.5, 4.3], [8.35, 9.65, 7.5], [11.55, 12.85, 10.7]];
  return { l: 10.98, foot: -.4, tops: [4, 7.2, 10.4, 14.2], wall: 'limeButter',
    holes: [d(1.5, .85, 2.45, { glazed: true, colour: 'timberDark' }), w(4.9, 1.9, .5, 2.45, { pane: 'plain' }), w(8.7, 1.3, .5, 2.45, { pane: 'plain' }), ...rows.flatMap(([a, b, c]) => [...win.map(u => w(u, .5, a, b, { grid: [2, 1] })), ...door.map(u => w(u, .5, c + .03, b + .05, { grid: [2, 1] }))])],
    look: { band: 'limeCream', wide: .1, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail } = x, l = f.l; kit.material = PALE; f.slab(.1, l, y(2.75), y(3.25), 0, .65);
      for (const [a, , c] of rows) { ironwork(x, 3.05, 7.75, c, c + .95, () => .8, 'rust', .16, 'limeCream'); for (const u of win) sill(x, u, .62, a, 'limeCream', .12); if (!detail) { kit.material = 'limeCream'; for (const u of [1.45, 9.35]) { f.block(u - .11, u + .11, y(a - .75), y(a - .25), 0, .03); kit.material = 'dark'; f.block(u - .07, u + .07, y(a - .7), y(a - .3), .03, .035); kit.material = 'limeCream'; } } }
      mould(x, 0, l, 'limeCream', [[7.02, 7.15, .06], [13.5, 13.75, .12], [13.75, 13.95, .3]]); for (const u of [.02, l - .12]) { kit.material = 'lead'; f.slab(u, u + .1, y(.2), y(13.7), .03, .13); }
    } };
})());
/** Nº 54. White, five axes under bowed ledges, a pediment over the middle three behind one iron balcony, rosettes in the parapet. */
villas.set(435383363, (() => {
  const us = [2.2, 5.3, 7.3, 9.35, 12.2], HALF = .47;
  return { l: 13.93, foot: -.35, tops: [5, 9.2], wall: 'white',
    holes: [...us.map((u, i) => i === 2 ? d(u, .6, 3.3, { rise: .56, colour: 'doorCrimson', blind: true }) : casement(u, HALF, 1.85, 3.55, .12)), ...us.map((u, i) => casement(u, HALF, i % 4 ? 5.03 : 5.8, 7.55, .12))],
    look: { hiddenEaves: true, band: PALE, wide: .17, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail, paint, around } = x, l = f.l; kit.material = PALE; around(0, l, -.6, .8, .05);
      for (const u of [.02, 3.5, 10.45, l - .55]) { kit.material = PALE; f.block(u, u + .5, y(.8), y(8.85), 0, .07); }
      for (const [i, u] of us.entries()) { if (i !== 2) { brow(x, u, HALF + .28, 3.72, .24, .15, PALE); sill(x, u, .68, 1.85, PALE); } brow(x, u, HALF + .28, 7.72, .24, .15, PALE); if (!(i % 4)) sill(x, u, .68, 5.8, PALE); if (i !== 2) { kit.material = 'dark'; poly(kit, f, bow(u, .36, y(.3), .32, 6), .05, .06); } }
      arch(x, us[2], .6, 0, 3.3, .56, .22, .12, PALE); fan(kit, f, us[2], .6, y(3.3), .56, detail, 'white'); leaves(x, us[2], .6, .05, 3.2, 'doorCrimson');
      mould(x, 0, l, PALE, [[4.3, 4.42, .07], [4.75, 4.95, .1]]); ironwork(x, 3.65, 10.4, 5, 6.02, () => .8, 'ironGreen', .24, PALE); kit.material = PALE; for (const u of [4.1, 6.2, 8.4, 10]) console_(x, u, 4.68, .4, .5);
      mould(x, 0, l, PALE, [[8.7, 8.85, .08], [8.95, 9.1, .2], [9.1, 9.3, .36]]);
      for (const [a, b, m] of [[0, 3.35, 1.7], [10.7, l, 12.3]]) { kit.material = paint; f.slab(a, b, y(9.3), y(10.35), -.28, .04); mould(x, a, b, PALE, [[10.3, 10.5, .14]]); kit.material = PALE; if (detail < 2) { oculus(x, m, 9.8, .17, .09, PALE, false, .04); poly(kit, f, Array.from({ length: 8 }, (_, k) => [m + .1 * Math.cos(k * .785), y(9.8) + .1 * Math.sin(k * .785)] as const), .04, .11); for (const q of [-1, 1]) f.slab(m + q * .95 - .45, m + q * .95 + .45, y(9.55), y(10.1), .04, .06); } }
      gable(x, 3.35, 10.7, 9.3, 11.75, paint, PALE, .2, .34); arch(x, us[2], .3, 9.6, 10.15, .3, .13, .12, PALE); kit.material = 'glass'; poly(kit, f, [[us[2] - .3, y(9.6)], [us[2] + .3, y(9.6)], ...bow(us[2], .3, y(10.15), .3, 8).slice().reverse()], .02, .035); kit.material = 'white'; if (!detail) { f.slab(us[2] - .02, us[2] + .02, y(9.6), y(10.43), .035, .05); f.slab(us[2] - .3, us[2] + .3, y(10), y(10.04), .035, .05); }
    } };
})());
/** Nº 52. Plain, two rows of round heads, one iron balcony in a bow, deep eaves. */
villas.set(1555641944, (() => {
  const us = [1.65, 3.85, 6, 8.2];
  return { l: 9.98, foot: -.35, tops: [4.15, 8.1, 11.6], wall: 'white',
    holes: [d(1.6, .42, 2.6, { glazed: true, colour: 'white', own: true }), w(3.1, .46, .1, 2.6, { pane: 'plain', own: true }), d(4.85, .95, 2.6, { glazed: true, colour: 'timberHoney', own: true }), w(6.75, .6, .1, 2.6, { pane: 'plain', own: true }), d(8.7, .5, 2.6, { colour: 'timberWorn', own: true }),
      ...us.map((u, i) => casement(u, .47, i % 3 ? 4.05 + .2 : 5, 6.85, .45)), ...us.map(u => casement(u, .47, 8.75, 9.85, .44))],
    look: { band: PALE, wide: .2, frame: 'white' },
    draw: x => {
      const { kit, f, detail } = x; kit.material = PALE; for (const [a, b] of [[.95, 1.18], [2.02, 2.64], [3.56, 3.9], [5.8, 6.15], [7.35, 8.2], [9.2, 9.4]]) f.block(a, b, x.y(-.2), x.y(2.6), 0, .06); f.block(.95, 9.4, x.y(2.6), x.y(2.85), 0, .08);
      for (const u of us) { hood(kit, f, u, .67, x.y(6.85), .65, .07, .09, detail ? 6 : 12); hood(kit, f, u, .67, x.y(9.85), .64, .07, .09, detail ? 6 : 12); sill(x, u, .72, 8.75, PALE, .1); } sill(x, us[0], .72, 5, PALE, .1); sill(x, us[3], .72, 5, PALE, .1);
      ironwork(x, 2.8, 7.45, 4.22, 5.2, t => .55 + .25 * Math.sin(Math.PI * t) ** .6, 'limeCream', .22, 'limeCream'); mould(x, 2.7, 7.55, PALE, [[3.6, 3.85, .12]]);
      mould(x, 0, f.l, 'limeCream', [[10.95, 11.1, .2], [11.1, 11.3, .45], [11.3, 11.5, .7]]);
    } };
})());
/** Nº 47. Seven axes, pilasters round the middle three, which stand under a pediment; balustrades with urns over the sides. Today only this wall is left. */
villas.set(1908497252, (() => {
  const us = [1.3, 4, 7.15, 9.83, 12.5, 15.65, 18.35], HALF = .58, mid = [2, 3, 4];
  return { l: 19.66, foot: -.35, tops: [4.35, 10.05], wall: 'pink',
    holes: [...us.map((u, i) => mid.includes(i) || i === 5 ? d(u, HALF, 3.05, { rise: .2, colour: 'timberWorn' }) : casement(u, HALF, 1.1, 3.05, .2)), ...us.map((u, i) => casement(u, HALF, mid.includes(i) ? 4.5 : 5.5, 7.35, .2))],
    look: { band: 'white', wide: .2, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail, around } = x, l = f.l; kit.material = 'white'; around(0, l, -.6, .8, .06);
      for (const u of [.02, 5.55, 13.5, l - .58]) { kit.material = 'white'; f.block(u, u + .55, y(.8), y(9.35), 0, .09); f.slab(u - .05, u + .6, y(9.0), y(9.15), 0, .16); f.slab(u - .05, u + .6, y(9.3), y(9.5), 0, .2); }
      for (const u of us) for (const v of [3.3, 7.6]) { kit.material = 'white'; hood(kit, f, u, HALF + .17, y(v - .05), .24, .09, .13, detail ? 4 : 8); f.slab(u - .11, u + .11, y(v), y(v + .36), 0, .14); }
      for (const i of [0, 1, 5, 6]) sill(x, us[i], .85, 5.5, 'white'); mould(x, 0, l, 'white', [[4.05, 4.2, .07], [4.2, 4.38, .14]]);
      ironwork(x, 5.9, 13.75, 4.48, 5.6, () => .7, 'rust', .2, STONE); kit.material = STONE; for (const u of [6.4, 8.5, 11.15, 13.25]) console_(x, u, 4.2, .4, .45);
      for (const [a, b] of [[0, 6], [13.6, l]]) { mould(x, a, b, STONE, [[9.5, 9.66, .16], [9.66, 9.86, .34], [9.86, 10.05, .46]]); kit.material = 'white'; balusters(f, a + .3, b - .3, y(10.05), -.05, detail, .9, .34); for (const u of [a + .28, b - .28]) { kit.material = 'white'; f.slab(u - .28, u + .28, y(10.05), y(11), -.3, .14); urn(x, u, 11, .95, -.08); } }
    } };
})());
/** Nº 45. One hall under a gable: three wide arches, a balcony of stone before each bay, corner blocks. */
villas.set(1921755288, (() => {
  const A = [[3.35, 1.95], [9.2, 1.68], [15, 1.92]] as const, up = [3.3, 8.35, 10.25, 15.2];
  return { l: 18.75, foot: -.3, tops: [5.35, 9.3], wall: 'white',
    holes: [...A.map(([u, half], i) => w(u, half, i === 1 ? .05 : .5, 3.15, { pane: 'plain', rise: 1.35, own: true })), ...up.map(u => casement(u, .68, 6.13, 8.55, .36))],
    look: { hiddenEaves: true, band: 'limeCream', wide: .22, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail, paint } = x, l = f.l, n = detail ? 6 : 14;
      for (const [u, half] of A) { arch(x, u, half, .1, 3.15, 1.4, .36, .12, 'limeCream', false); kit.material = 'limeCream'; if (u !== A[1][0]) { f.slab(u - half, u + half, y(2.8), y(3), -.12, .06); poly(kit, f, [[u - half, y(3)], [u + half, y(3)], [u + .3, y(3.4)], [u - .3, y(3.4)]], -.1, .03); f.slab(u - .15, u + .15, y(2.95), y(3.75), -.1, .1); } else f.slab(u - half, u + half, y(3.02), y(3.22), -.12, .06); }
      for (const [a, b] of [[.05, .95], [5.55, 7.25], [11.15, 12.85], [17.15, l - .05]]) { kit.material = 'limeCream'; f.block(a, b, y(0), y(.55), 0, .16); f.slab(a, b, y(3.45), y(3.62), 0, .17); f.block(a + .12, b - .12, y(.8), y(3.2), 0, .05); }
      mould(x, 0, l, 'limeCream', [[5.3, 5.42, .07]]);
      stoneBalcony(x, 1.95, 4.6, 6.08, 7.05, .95, [3.28], .8, 'limeCream'); stoneBalcony(x, 6.15, 12.65, 6.08, 7.05, .95, [6.65, 9.35, 12.15], .95, 'limeCream'); stoneBalcony(x, 13.95, 16.55, 6.08, 7.05, .95, [15.25], .8, 'limeCream');
      for (const u of [up[0], up[3]]) { brow(x, u, .95, 8.9, .36, .2, 'limeCream'); kit.material = 'limeCream'; for (const q of [-1, 1]) console_(x, u + q * 1.1, 8.95, .5, .2, .13); }
      // one broad hood over the two windows of the middle, its ends turned out
      const wave = (k: number) => curve(6.9, 11.7, n + 4, u => y(k + 1.02 * Math.cos(Math.PI * Math.min(1, Math.abs(u - 9.3) / 2.4) / 2) ** 1.2)); kit.material = 'limeCream'; band(kit, f, wave(9.1), wave(9.32), 0, .26); for (const q of [-1, 1]) console_(x, 9.3 + q * 2.15, 9.3, .85, .24, .17); console_(x, 9.3, 9, .5, .18, .14); oculus(x, 9.3, 9.72, .24, .09, 'limeCream', false, .03);
      for (const u of [5.75, 12.6]) { console_(x, u, 9.9, .55, .26, .2); if (!detail) f.slab(u - .05, u + .05, y(6.9), y(9.3), 0, .05); }
      gable(x, -.12, l + .12, 9.75, 14.6, paint, 'limeCream', .3, .55); gable(x, .7, l - .7, 9.75, 14.1, paint, 'limeCream', .01, .18); oculus(x, 9.37, 11.85, .68, .22, 'limeCream', true, .03);
      kit.material = 'limeCream'; for (const u of [7.9, 10.85]) console_(x, u, 13.05, .75, .3, .22);
      for (const u of [.3, l - .3]) { kit.material = 'limeCream'; f.slab(u - .42, u + .42, y(9.35), y(9.6), -.3, .5); f.slab(u - .5, u + .5, y(9.6), y(10.05), -.4, .7); f.slab(u - .25, u + .25, y(10.05), y(10.7), -.2, .25); poly(kit, f, bow(u, .32, y(10.7), .7, 8), -.15, .2); console_(x, u, 9.35, .8, .32, .2); }
      f.slab(9.1, 9.65, y(14.7), y(15.1), -.3, .5); poly(kit, f, bow(9.37, .42, y(15.1), .95, 8), -.15, .25);
    } };
})());
/** Nº 44, dated on its wall. Three pointed windows behind one balcony with a bow in its middle, small lights in frames of eight sides, corners of cut stone. */
villas.set(36665985, (() => {
  const us = [3.45, 7.2, 10.95], HALF = .88;
  return { l: 14.5, foot: -.1, k: 1.05, tops: [4.35, 11.45], wall: 'limeTerra',
    holes: [d(3.3, 1.45, 3.35, { glazed: true, colour: 'timberDark' }), w(7.3, 1.55, .95, 3.35, { pane: 'plain' }), w(11, 1.6, .95, 3.35, { pane: 'plain' }), ...us.map(u => casement(u, HALF, 5.55, 7.7, 1.2, { grid: [2, 1] }))],
    look: { band: PALE, wide: .17, frame: 'white' },
    draw: x => {
      const { kit, f, y, detail, paint, around } = x, l = f.l; kit.material = paint; f.slab(0, l, y(10.2), y(11.3), -.3, .01); for (const s of [1, -1] as const) quoins(x, s > 0 ? 0 : l, s, .7, 10.95, .85, PALE, .08, .4);
      kit.material = PALE; around(0, l, -.6, .7, .08); around(1.3, 13.2, .7, 4.1, .05); mould(x, 1.3, 13.2, PALE, [[4.1, 4.28, .12]]); for (const u of [5.2, 9.15]) f.block(u - .1, u + .1, y(.7), y(4.1), .05, .12);
      for (const u of us) { // a round head under a hood that comes to a point
        const n = detail ? 4 : 9, turn = (k: number, a: number, b: number): readonly [number, number] => [a * Math.cos(k * Math.PI / 2), y(7.7 + b * Math.sin(k * Math.PI / 2))], tip = (k: number): readonly [number, number] => [(HALF + .26) * (1 - k ** 2.4), y(7.7 + 1.72 * k ** .95)];
        const line = (q: number, f2: (k: number) => readonly [number, number]) => Array.from({ length: n + 1 }, (_, i) => { const [a, b] = f2(i / n); return [u + q * a, b] as const; });
        kit.material = PALE; for (const q of [-1, 1]) { band(kit, f, line(q, k => turn(k, HALF, 1.2)), line(q, tip), 0, .09); band(kit, f, line(q, tip), line(q, k => { const [a, b] = tip(k); return [a + .07 * (1 - k), b + .07]; }), 0, .15); f.slab(u + q * (HALF + .14) - .22, u + q * (HALF + .14) + .22, y(7.5), y(7.68), 0, .16); } f.slab(u - .09, u + .09, y(9.1), y(9.6), 0, .17);
      }
      ironwork(x, .95, 12.75, 5.52, 6.5, t => .72 + .34 * Math.exp(-(((t - .53) / .09) ** 4)), 'iron', .22, WORN); kit.material = WORN; for (const u of [1.9, 3.95, 5.95, 7.9, 10, 11.85]) console_(x, u, 5.2, .5, .6, .2);
      for (const u of us) { const ring = (r: number) => Array.from({ length: 9 }, (_, i) => [u + r * 1.25 * Math.cos((i + .5) * Math.PI / 4), y(10.05) + r * Math.sin((i + .5) * Math.PI / 4)] as const); kit.material = PALE; band(kit, f, ring(.2), ring(.36), 0, .07, false); kit.material = 'glass'; poly(kit, f, ring(.2).slice(0, 8), .01, .02); }
      kit.material = PALE; f.block(6.95, 7.45, y(9.15), y(9.38), 0, .04);
      mould(x, 0, l, PALE, [[10.95, 11.08, .08]]);
    } };
})());

export const navarroVillaSeeds = [...villas.keys()];
/** The front as surveyed, laid over the look of the house; a house of an earlier year keeps its own paint. */
export const navarroVillas = (h: House, look: Look): Look => {
  const v = villas.get(h.seed); if (!v || h.outline == null) return look;
  return dress(h, look, make(v, h.drawnAs ? look.wall : v.wall ?? look.wall));
};
