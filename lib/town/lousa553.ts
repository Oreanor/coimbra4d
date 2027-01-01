import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { bars, planes } from './manuel512.ts';
import { layTiles } from './roofTiles.ts';
import { onFloor } from './sameFloor.ts';

// Avenida da Lousã, 2026 (ticket 553): the petrol station with its pavilion, the sheds behind the wall across the avenue, the small houses of the Parque Verde.
// Street View of July 2014 (from the park), September 2026 (from the avenue); roofs off the laser of 2024 and the orthophotograph of 2025.
// See dossiers/today/avenida-da-lousa/553.md. Metres along a wall from its left end, heights over the floor.
type Arg = Parameters<NonNullable<Front['draw']>>[0];
type Wall = ReturnType<Arg['side']>;
type Kit = Arg['kit'];
const none: Hole[][] = [[]];
const UP = new Vector3(0, 1, 0), DOWN = new Vector3(0, -1, 0);

/** A box of any plan between two heights, closed all round. */
const block = (kit: Kit, ring: readonly P[], low: number, high: number) => {
  const mid = [0, 1].map(k => ring.reduce((s, p) => s + p[k], 0) / ring.length), at = ([x, z]: P, y: number) => new Vector3(x, y, z);
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; kit.quad(at(a, low), at(b, low), at(b, high), at(a, high), new Vector3((a[0] + b[0]) / 2 - mid[0], 0, (a[1] + b[1]) / 2 - mid[1])); });
  kit.fan(ring.map(p => at(p, high)), UP); kit.fan(ring.map(p => at(p, low)), DOWN);
};
/** A frame on a plan: `s` along the first way from a corner, `v` across it. */
const frame = ([x, z]: P, [ux, uz]: P, [nx, nz]: P) => {
  const at = (s: number, v: number): P => [x + ux * s + nx * v, z + uz * s + nz * v];
  return { at, box: (kit: Kit, s0: number, s1: number, v0: number, v1: number, low: number, high: number) => block(kit, [at(s0, v0), at(s1, v0), at(s1, v1), at(s0, v1)], low, high) };
};

// ---- 1551: the canopy over the pumps, open on three sides ----
export const CANOPY = { seed: 1604243926, top: 27.1, soffit: 26.2, sill: 24.9, posts: [[3.35, 3.15], [3.35, 13.35], [11.25, 3.15], [11.25, 13.35]] as P[] } as const;
export const isPetrolCanopy = (h: House, year: number) => year === 2026 && h.seed === CANOPY.seed && h.outline?.length === 4;
/** `s` from the wall of the far side to the avenue, `v` along the avenue from north to south. */
const canopyFrame = (h: House) => { const [a, b, c] = h.outline!, l = Math.hypot(a[0] - b[0], a[1] - b[1]), k = Math.hypot(b[0] - c[0], b[1] - c[1]); return { ...frame(c, [(b[0] - c[0]) / k, (b[1] - c[1]) / k], [(a[0] - b[0]) / l, (a[1] - b[1]) / l]), wide: k, long: l }; };
export const canopySolids = (h: House) => { const f = canopyFrame(h), box = (s0: number, s1: number, v0: number, v1: number): P[] => [f.at(s0, v0), f.at(s1, v0), f.at(s1, v1), f.at(s0, v1)]; return { posts: CANOPY.posts.map(([s, v]) => box(s - .25, s + .25, v - .25, v + .25)), wall: box(0, .3, 0, f.long) }; };
export const petrolCanopy = (kit: Kit, h: House, detail: number, ground?: (x: number, z: number) => number) => {
  const f = canopyFrame(h), { top, soffit, sill, posts } = CANOPY, { wide, long } = f, foot = h.foot - .4;
  const land = (s: number, v: number) => { const p = f.at(s, v); return ground?.(p[0], p[1]) ?? h.floor - .2; };
  // the deck: dark edges with a light band along the foot, pale above and below
  kit.material = 'slateDark'; f.box(kit, 0, wide, 0, long, soffit + .02, top);
  kit.material = 'limeSmoke'; kit.fan([f.at(.15, .15), f.at(wide - .15, .15), f.at(wide - .15, long - .15), f.at(.15, long - .15)].map(([x, z]) => new Vector3(x, top + .01, z)), UP);
  kit.material = 'ironWhite'; f.box(kit, .06, wide - .06, .06, long - .06, soffit - .04, soffit + .06);
  kit.material = 'signCyan'; for (const [s0, s1, v0, v1] of [[wide, wide + .03, 0, long], [0, wide, -.03, 0], [0, wide, long, long + .03]]) f.box(kit, s0, s1, v0, v1, soffit + .1, soffit + .26);
  for (const [s, v] of posts) {
    kit.material = 'ironWhite'; f.box(kit, s - .22, s + .22, v - .22, v + .22, foot, soffit);
    const y = land(s, v);
    kit.material = 'concrete'; f.box(kit, s - .6, s + .6, v - 2.1, v + 2.1, foot, y + .16);
    if (detail === 2) continue;
    kit.material = 'limeIce'; f.box(kit, s - .36, s + .36, v - .36, v + .36, y + .16, y + 1.35);
    for (const t of [-1.3, 1.3]) { kit.material = 'panelPale'; f.box(kit, s - .24, s + .24, v + t - .42, v + t + .42, y + .16, y + 1.6); kit.material = 'slateDark'; f.box(kit, s - .26, s + .26, v + t - .3, v + t + .3, y + 1.05, y + 1.45); }
  }
  // the far side: a pale wall, a row of lights under the deck
  kit.material = 'limeCream'; f.box(kit, 0, .3, 0, long, foot, sill);
  kit.material = 'glassClear'; f.box(kit, .13, .17, 0, long, sill, soffit);
  if (detail < 2) { kit.material = 'limeSmoke'; for (let i = 0; i <= 12; i++) { const v = .05 + (long - .1) * i / 12; f.box(kit, .08, .22, v - .05, v + .05, sill, soffit); } f.box(kit, .04, .26, 0, long, sill, sill + .06); }
};

// ---- the other seven ----
/** Boards laid level, a dark joint under each. */
const boards = (f: Wall, y: number, top: number, kit: Kit, detail: number, gap?: readonly [number, number, number, number]) => { if (detail) return; kit.material = 'timberDark'; for (let t = y + .16; t < top - .05; t += .16) for (const [a, b] of gap && t > gap[2] && t < gap[3] ? [[.02, gap[0]], [gap[1], f.l - .02]] : [[.02, f.l - .02]]) f.panel(a, b, t - .012, t + .012, .012); };
/** The thin red roof of the park kiosks, just past the walls. */
const lid = (kit: Kit, ring: readonly P[], low: number) => { const m = [0, 1].map(k => ring.reduce((s, p) => s + p[k], 0) / ring.length); kit.material = 'oxblood'; block(kit, ring.map(([x, z]): P => { const l = Math.hypot(x - m[0], z - m[1]), k = (l + .2) / l; return [m[0] + (x - m[0]) * k, m[1] + (z - m[1]) * k]; }), low, low + .09); };
const TWIN: P[] = [[26.3, 744.6], [29.4, 743.1], [30.4, 745.4], [27.4, 746.8]];
export const SHAFT: P[] = [[-33.9, 724.6], [-32.7, 723.9], [-32, 725.1], [-33.2, 725.8]];

const fronts = new Map<number, Front>([
  // 4028. The pavilion of the station: grey sheets, a glazed corner under the canopy, a white porch at the south end.
  [995089915, { floors: [4], rows: {
      0: none, 1: [[w(.6, .55, .9, 2.6, { pane: 'plain', frame: 'iron' }), d(2.9, .95, 2.3, { blind: true, colour: 'ironWhite' })]], 2: none, 3: none, 4: none,
      5: [[w(2.15, .5, 1.25, 2.2, { pane: 'plain', frame: 'iron' }), d(9.65, .48, 2.15, { blind: true, colour: 'limeIce' })]] },
    look: { wall: 'mosaicPearl', band: 'mosaicPearl', wide: 0, frame: 'iron' },
    draw: ({ kit, side, y, detail }) => {
      const a = side(0), b = side(1), s = side(5), top = 25.62;
      if (!detail) { kit.material = 'limeDark'; for (const [f, n, k] of [[a, 2, 2.15 / 2], [b, 2, 2.1], [s, 9, s.l / 9], [side(4), 11, side(4).l / 11]] as const) for (let i = 1; i <= n; i++) f.panel((f === b ? 2.1 : 0) + i * k - .012, (f === b ? 2.1 : 0) + i * k + .012, y + (f === s && i < 8 || f === b && i === 1 ? 2.45 : .1), top - .05, .01); }
      // the glass goes round the corner; over it a dark band
      kit.material = 'glass'; a.block(2.84, a.l, y + .9, y + 2.6, 0, .03); kit.material = 'iron'; for (const [u0, u1, y0, y1] of [[2.78, 2.84, .84, 2.66], [2.84, a.l, .84, .9], [2.84, a.l, 2.6, 2.66], [a.l - .05, a.l + .04, .84, 2.66]]) a.block(u0, u1, y + y0, y + y1, 0, .05);
      kit.material = 'slateDark'; a.block(2.78, a.l + .05, y + 2.72, top - .25, 0, .05); b.block(-.05, 1.25, y + 2.72, top - .25, 0, .05);
      kit.material = 'limeSmoke'; for (const f of [a, b, side(3), side(4), s]) f.slab(0, f.l, top - .12, top + .1, -.1, .04);
      // the porch: a broad pier, two posts, a deep beam, the slab behind it
      const out = 1.05; kit.material = 'limeFaint';
      for (const [u0, u1, v0] of [[0, 1.5, .8], [4.4, 4.72, .75], [7.5, 7.82, .75]]) s.slab(u0, u1, y - 1, y + 3.05, v0, out);
      s.slab(0, .25, y - 1, y + 3.05, 0, .8); s.slab(0, 8.15, y + 3.05, top + .08, .75, out); s.slab(0, 8.15, top - .3, top + .04, 0, .75); s.slab(7.9, 8.15, y + 3.05, top - .3, 0, .75);
      kit.material = 'concrete'; s.slab(0, 8.15, y - 1, y - .12, 0, out - .02);
      // the vault of sheets over the north-west end: from over the canopy down to the flat roof
      const f = frame([40.3, 648.7], [.798, -.602], [.602, .798]), line: [number, number][] = [[-1.1, 27.95], [.2, 28.02], [1.5, 27.92], [2.5, 27.66], [3.6, 27.05], [4.6, 26.45], [5.55, top]];
      const at = (s0: number, v: number, h: number) => { const [x, z] = f.at(s0, v); return new Vector3(x, h, z); }, l = 4.95;
      for (let i = 0; i + 1 < line.length; i++) {
        const [v0, h0] = line[i], [v1, h1] = line[i + 1]; kit.material = 'limeSmoke';
        kit.quad(at(-.1, v0, h0), at(l, v0, h0), at(l, v1, h1), at(-.1, v1, h1), UP); kit.quad(at(-.1, v0, h0 - .14), at(l, v0, h0 - .14), at(l, v1, h1 - .14), at(-.1, v1, h1 - .14), DOWN);
        for (const [s0, n] of [[-.1, -1], [l, 1]] as const) kit.quad(at(s0, v0, h0 - .14), at(s0, v1, h1 - .14), at(s0, v1, h1), at(s0, v0, h0), new Vector3(.798 * n, 0, -.602 * n));
        if (i) { kit.material = 'mosaicPearl'; for (const [s0, n] of [[.02, -1], [l - .12, 1]] as const) kit.quad(at(s0, v0, top - .1), at(s0, v1, top - .1), at(s0, v1, h1 - .1), at(s0, v0, h0 - .1), new Vector3(.798 * n, 0, -.602 * n)); }
      }
      const n = new Vector3(-.602, 0, -.798); kit.material = 'limeSmoke'; kit.quad(at(-.1, -1.1, 27.81), at(l, -1.1, 27.81), at(l, -1.1, 27.95), at(-.1, -1.1, 27.95), n);
      kit.material = 'mosaicPearl'; kit.quad(at(.02, .2, top - .1), at(l - .12, .2, top - .1), at(l - .12, .2, 27.92), at(.02, .2, 27.92), n);
    } }],
  // 3084. A long low shed under old sheets; no picture of its walls, the door is a guess.
  [1883761427, { floors: [1.9], rows: { 0: [[d(9, 1.1, 1.75, { blind: true, colour: 'timberWorn' })]], 1: none, 2: none, 3: none }, look: { wall: 'limeSmoke', band: 'limeSmoke', wide: 0 } }],
  // 3640. The southern pavilion of the restaurants: red tiles on three sides, glass to the river, a terrace on top.
  [1938872144, { floors: [3.5], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'brickRed', band: 'brickRed', wide: 0 },
    draw: ({ kit, side, y, detail }) => {
      const top = 22.6;
      for (const k of [1, 2, 3]) { const f = side(k); if (detail) continue; kit.material = 'oxblood'; for (const t of [top - .95, top - 1.9, top - 2.85]) f.panel(0, f.l, t - .015, t + .015, .012); const n = Math.round(f.l / 1.05); for (let i = 1; i < n; i++) f.panel(f.l * i / n - .015, f.l * i / n + .015, y - .3, top - .05, .012); }
      const f = side(0), n = 8; kit.material = 'glass'; f.block(.3, f.l - .3, y + .02, top - .35, 0, .03);
      kit.material = 'concrete'; f.block(0, f.l, top - .35, top + .02, 0, .12); for (const [a, b] of [[0, .3], [f.l - .3, f.l]]) f.block(a, b, y - .4, top - .35, 0, .1);
      if (detail < 2) { kit.material = 'iron'; for (let i = 0; i <= n; i++) { const u = .34 + (f.l - .68) * i / n; f.block(u - .035, u + .035, y + .02, top - .35, .03, .09); } f.block(.3, f.l - .3, y + 2.3, y + 2.37, .03, .08); bars(kit, f, .05, f.l - .05, top + .1, top + 1.05, -.1, .14, detail); }
      kit.material = 'ribAsh'; kit.fan([0, 1, 2, 3].map(k => { const [x, z] = side(k).point(0); return new Vector3(x, top + .03, z); }), UP);
      kit.material = 'slateDark'; block(kit, SHAFT, top, 26.35);
    } }],
  // 7794. A narrow shed behind the wall of the avenue, its gable over it.
  [1282618314, { floors: [2.9], rows: { 0: none, 1: [[d(7.4, .45, 2.05, { blind: true, colour: 'timberWorn' })]], 2: none, 3: none }, look: { wall: 'limeAsh', band: 'limeAsh', wide: 0 },
    draw: ({ kit, side, detail }) => { for (const k of [1, 3]) eave(kit, side(k), 24.5, .36, detail); } }],
  // 8365. A shed of two metres by six in the bushes: only its red roof is seen, from the air.
  [1280567882, { floors: [2.2], rows: { 0: [[d(1.1, .42, 1.95, { blind: true, colour: 'timberWorn' })]], 1: none, 2: none, 3: none }, look: { wall: 'limeAsh', band: 'limeAsh', wide: 0 },
    draw: ({ kit, side, detail }) => eave(kit, side(1), 23.45, .18, detail) }],
  // 8456 and 8451. The kiosks of the park: boards laid level under a thin red roof. The second has a twin at its back.
  [423739824, { floors: [2.35], rows: { 0: [[w(2.75, .78, 1.05, 2, { pane: 'shutter', colour: 'timberDark', frame: 'timberDark' })]], 1: none, 2: none, 3: none }, look: { wall: 'timberPale', band: 'timberPale', wide: 0, frame: 'timberDark' },
    draw: ({ kit, side, y, detail }) => { for (const k of [0, 1, 2, 3]) boards(side(k), y - .1, 22, kit, detail, k ? undefined : [1.9, 3.6, y + 1, y + 2.1]); lid(kit, [0, 1, 2, 3].map(k => side(k).point(0)), 22.02); } }],
  [790867418, { floors: [2.3], rows: { 0: none, 1: [[w(1.6, .8, 1.05, 1.95, { pane: 'shutter', colour: 'timberDark', frame: 'timberDark' })]], 2: none, 3: none }, look: { wall: 'timberWorn', band: 'timberWorn', wide: 0, frame: 'timberDark' },
    draw: ({ kit, side, y, detail }) => {
      for (const k of [0, 1, 2, 3]) boards(side(k), y - .1, 22.03, kit, detail, k === 1 ? [.75, 2.45, y + 1, y + 2.05] : undefined); lid(kit, [0, 1, 2, 3].map(k => side(k).point(0)), 22.05);
      kit.material = 'timberWorn'; block(kit, TWIN, y - .5, 22.02); lid(kit, TWIN, 22.02);
    } }],
]);
/** The tiles run a little past the long walls, over a board. */
function eave(kit: Kit, f: Wall, y: number, fall: number, detail: number) {
  const out = .28, p = [[-.1, -.04, y + .04 * fall + .03], [f.l + .1, -.04, y + .04 * fall + .03], [f.l + .1, out, y - out * fall + .03], [-.1, out, y - out * fall + .03]].map(([u, v, t]) => { const [x, z] = f.point(u, v); return new Vector3(x, t, z); });
  kit.material = 'tile'; if (detail) kit.quad(p[0], p[1], p[2], p[3], UP); else layTiles(kit, [p]);
  const q = p.map(v => v.clone().setY(v.y - .04)); kit.material = 'timberWorn'; kit.quad(q[0], q[1], q[2], q[3], DOWN); f.slab(-.1, f.l + .1, y - out * fall - .08, y - out * fall + .03, out - .03, out);
}

type Roof = { was: number; floor?: number; eaves: number; ridge: number; slopes: readonly (readonly [number, number, number])[]; groups: number[][]; finish?: CompoundRoof['finish'] };
const roofs = new Map<number, Roof>([
  [995089915, { was: 21.52, eaves: 25.62, ridge: 25.62, finish: 'gravel', slopes: [[0, 0, 25.62]], groups: [[0]] }],
  [1883761427, { was: 21.41, eaves: 23.3, ridge: 23.9, finish: 'limeSmoke', slopes: [[0, .105, 23.32], [0, -.105, 24.47]], groups: [[0, 1]] }],
  [1938872144, { was: 18.96, eaves: 22.6, ridge: 22.6, finish: 'gravel', slopes: [[0, 0, 22.6]], groups: [[0]] }],
  [1282618314, { was: 21.39, eaves: 24.5, ridge: 25.05, slopes: [[.36, 0, 24.5], [-.36, 0, 25.61]], groups: [[0, 1]] }],
  [1280567882, { was: 21.25, eaves: 23.45, ridge: 23.9, slopes: [[.18, 0, 23.45]], groups: [[0]] }],
  [423739824, { was: 19.66, eaves: 22.02, ridge: 22.02, finish: 'slate', slopes: [[0, 0, 22.02]], groups: [[0]] }],
  [790867418, { was: 19.75, eaves: 22.05, ridge: 22.05, finish: 'slate', slopes: [[0, 0, 22.05]], groups: [[0]] }],
]);

export const lousa553Seeds = [...fronts.keys()];
export const lousa553House = (h: House): House => {
  const r = roofs.get(h.seed);
  if (!r || !h.outline || h.front || !onFloor(h, r.was)) return h;
  return { ...h, outline: [...h.outline], floors: 1, floor: r.floor ?? h.floor, lidar: { eaves: r.eaves, ridge: r.ridge, compound: { slopes: planes(h.outline, r.slopes), groups: r.groups, finish: r.finish } } };
};
export const lousa553 = (h: House, look: Look): Look => {
  const f = fronts.get(h.seed), r = roofs.get(h.seed);
  if (!r || !f || !h.outline || !onFloor(h, r.was)) return look;
  return dress(h, look, { ...f, look: { ...f.look, measuredStoreys: true }, follow: true });
};
