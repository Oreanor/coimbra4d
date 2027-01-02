import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';

// Rua Cano dos Amores, 2026 (ticket 513): openings of uneven heights and balconies that a record cannot say. Plans, roofs and colours are in
// scripts/town/canoAmores.mjs. Street View of March 2022 and June 2026, sizes from the views, +-0.3 m. Dossier: dossiers/today/rua-cano-dos-amores
type Hole = ReturnType<Look['holes']>[number];
type Paint = NonNullable<Look['front']>;
/** Distances from the left corner of a wall: centre, half-width, sill and head over the floor of the storey. */
const window = (u: number, half: number, y0: number, y1: number): Hole => ({ u, half, y0, y1, pane: 'casement', sill: true });
const door = (u: number, half: number, y1: number, more: Partial<Hole> = {}): Hole => ({ u, half, y0: 0, y1, pane: 'door', colour: 'white', ...more });
const french = (u: number, half: number, balcony?: Hole['balcony']): Hole => ({ u, half, y0: .05, y1: 2.25, pane: 'casement', ...(balcony && { balcony }) });

/** By the edge of the outline and by the storey. */
type Openings = Record<number, readonly (readonly Hole[])[]>;
const CORNER: Openings = {
  0: [[window(2.07, .2, .55, .95), window(5.1, .29, .35, 1.15), door(7.5, .42, 1.95), window(8.9, .14, .65, 1.2), window(12.38, .2, .6, 1.25)],
    [window(5.1, .36, .22, 1.35), window(7.2, .38, .22, 1.35), window(9.13, .4, .22, 1.35)]],
  1: [[.9, 3.2, 4.9].map((u) => window(u, .58, .75, 1.9)).concat(door(8.35, .5, 2.05)),
    [...[.9, 3.2, 4.9].map((u) => window(u, .58, 1.1, 2.45)), { ...french(8.35, .55), y1: 2.4 }]],
  6: [[], [window(1.17, .5, .5, 1.7)]],
};
/** The house behind the corner, on the court: one long iron balcony before a door and the window beside it. */
const COURT: Openings = { 0: [[window(.85, .55, .75, 1.95), window(4.15, .58, .75, 1.95), door(6.75, .55, 2.1, { colour: 'timberDark' }), door(9.5, .55, 2.1, { colour: 'timberDark' })],
  [window(.9, .55, .9, 2.15), window(4.1, .58, .9, 2.15), french(7.1, .75)]] };
const upper = (doors: readonly number[], windows: readonly number[]) => Array(4).fill([...doors.map((u) => french(u, .95)), ...windows.map((u) => window(u, .8, 1, 2.3))]) as Hole[][];
const DOORS = [2.1, 6.15, 14.75], BRICK = { west: [[8.6, 10.2], [12, 12.75], [16.75, 18.3], [20.1, 21.9], [23.8, 24.5]], east: [[4.95, 5.3], [6.6, 8.7]] };
/** From the left corner of the front: two balconies of the eastern stair stand side by side at its end. */
const BALCONIES = { west: DOORS.map((c) => [c - 1.95, c + 1.95]), east: [[1.6, 5.35], [8.7, 12.25], [12.37, 15.7]] };
/** The way in of the western stair: a niche in the brick, a dark door of two leaves at its back, a landing with a white wall and a green rail before it. The model's land is a metre too low there. */
const NICHE = { u: 22.85, half: 1.3, top: 2.35, deep: .9, leaf: .75, head: 1.95, from: 17.6, out: 2.4 };
const FLATS: Record<'west' | 'east', Openings> = {
  west: { 0: [[door(14.75, 1.8, 2.35, { colour: 'doorGreen' }), window(19.2, .8, .6, 1.75), door(NICHE.u, NICHE.half, NICHE.top, { pane: 'dark', recess: NICHE.deep, raisedEntry: true, surveyedEntry: true, own: true })], ...upper(DOORS, [11.1, 19.2, 22.85])], 1: [] },
  east: { 0: [[window(3.6, .8, .95, 2.1), window(5.95, .62, .95, 2.1), window(10.85, .85, .95, 2.1), window(14.05, .85, .95, 2.1)],
    ...Array(4).fill([french(3.6, .85), window(5.95, .62, 1, 2.3), french(10.9, .85), french(14.1, .8)]) as Hole[][]], 1: [], 5: [] },
};

/** A box that stands out of the wall and is closed behind. */
export function box(f: Facade, a: number, b: number, y0: number, y1: number, d0: number, d1: number) {
  f.block(a, b, y0, y1, d0, d1);
  f.kit.quad(f.at(b, y0, d0), f.at(a, y0, d0), f.at(a, y1, d0), f.at(b, y1, d0), f.out.clone().negate());
}
function entrance(f: Facade, y: number, foot: number, detail: number) {
  const { kit } = f, { u, half, top, deep, leaf, head, from, out } = NICHE, c = u - 12.25, a = from - 12.25, b = 12.25, back = -deep + .02;
  for (const s of [-1, 1]) { kit.material = 'rust'; const [p, q] = s < 0 ? [c - half, c - leaf] : [c + leaf, c + half]; f.block(p, q, y, y + top, back, back + .04); }
  kit.material = 'limeCream'; f.block(c - leaf, c + leaf, y + head, y + top, back, back + .04);
  kit.material = 'timberDark'; for (const v of [-leaf, -.05, leaf - .09]) f.block(c + v, c + v + .1, y, y + head, back, back + .07);
  for (const v of [0, .85, head - .1]) f.block(c - leaf, c + leaf, y + v, y + v + .1, back, back + .06);
  kit.material = 'limeGrey'; box(f, a, b, y - .2, y, 0, out - .2); kit.material = 'white'; box(f, a, b, foot - 1, y - .2, 0, out - .2);
  box(f, a, b, foot - 1, y + .06, out - .2, out); for (const [p, q] of [[a, a + .2], [b - .2, b]]) box(f, p, q, foot - 1, y + .75, .05, out);
  if (detail === 2) return;
  kit.material = 'doorGreen'; box(f, a + .1, b - .1, y + .68, y + .74, out - .13, out - .07); for (const p of [.3, .6]) f.block(a + (b - a) * p - .025, a + (b - a) * p + .025, y + .05, y + .7, out - .13, out - .07);
}
/** The lower court of the east stair. The kerb breaks just beyond the higher entrance, not in the middle of the slope. */
function pavedCourt(f: Facade, y: number) {
  const { kit } = f, a = -Math.hypot(15.3, 3.6) / 2, b = -a, lip = .15, out = NICHE.out;
  kit.material = 'limeGrey';
  box(f, a, b - lip, y - .14, y, 0, out - lip);
  kit.material = 'white';
  box(f, a, b - lip, y - 2.6, y - .14, 0, out - lip);
  box(f, b - lip, b, y - 2.6, y + .14, 0, out);
  for (const [left, right] of [[a, a + 1.65], [a + 2.8, b - lip]]) box(f, left, right, y - 2.6, y + .14, out - lip, out);
  kit.material = 'limeGrey';
  box(f, a + 1.65, a + 2.8, y - 2.6, y - .09, out - lip, out + .14);
}
/** Nos. 21 and 23: strips of brown brick to the eaves, in the eastern stair only over the ground storey, balconies with cream breasts between brown ends, a green bar over them. */
const flats = (side: 'west' | 'east'): Paint => (f, levels, top, detail) => {
  const { kit } = f, l = side === 'west' ? 24.5 : 15.74, foot = levels[0] - 2.4;
  kit.material = 'rust';
  for (const [a, b] of BRICK[side]) {
    const low = side === 'west' ? foot : levels[1] - .15, [n0, n1] = [NICHE.u - NICHE.half, NICHE.u + NICHE.half];
    if (side === 'east' || b <= n0 || a >= n1) { f.block(a - l / 2, b - l / 2, low, top, 0, .05); continue; }
    f.block(a - l / 2, b - l / 2, levels[0] + NICHE.top, top, 0, .05);
    if (a < n0) f.block(a - l / 2, n0 - l / 2, low, levels[0] + NICHE.top, 0, .05);
    if (b > n1) f.block(n1 - l / 2, b - l / 2, low, levels[0] + NICHE.top, 0, .05);
  }
  if (side === 'west') entrance(f, levels[0], foot, detail);
  if (side === 'east') for (const u of [3.6, 10.85, 14.05]) f.block(u - .87 - l / 2, u + .87 - l / 2, levels[0] + .3, levels[0] + .92, 0, .04);
  if (side === 'east') pavedCourt(f, levels[0] + .29);
  for (const y of levels.slice(1)) for (const [from, to] of BALCONIES[side]) {
    const [a, b] = [from - l / 2, to - l / 2];
    kit.material = 'limeCream'; box(f, a, b, y - .2, y + .02, 0, 1.2); box(f, a, b, y, y + .95, 1.12, 1.2);
    kit.material = 'rust'; for (const u of [a, b - .12]) box(f, u, u + .12, y - .22, y + 1, 0, 1.22);
    if (detail) continue;
    kit.material = 'doorGreen'; box(f, a, b, y + 1.06, y + 1.12, 1.13, 1.19);
    for (const u of [a + .1, (a + b) / 2, b - .1]) f.block(u - .02, u + .02, y + .95, y + 1.08, 1.14, 1.18);
  }
};
export const side = (kit: MeshKit, [p, q]: [P, P]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { l, f: facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -(q[1] - p[1]) / l, (q[0] - p[0]) / l) }; };
/** A long balcony: slab, top rail and posts, `a` and `b` from the left corner of the wall. White concrete or iron. */
export function gallery(f: Facade, a: number, b: number, y: number, white: boolean, detail: number) {
  const { kit } = f, [thick, step, top] = white ? [.09, .22, .1] : [.025, .13, .04], d = 1;
  kit.material = 'white'; box(f, a, b, y - .15, y, 0, d + .05);
  if (!white) kit.material = 'iron';
  box(f, a, b, y + .92 - top, y + .92, d - thick, d);
  for (const u of [a, b - thick]) box(f, u, u + thick, y + .92 - top, y + .92, 0, d - thick);
  if (detail) return;
  const n = Math.round((b - a) / step), m = Math.round(d / step);
  for (let i = 0; i <= n; i++) { const u = a + (b - a - thick) * i / n; box(f, u, u + thick, y, y + .92 - top, d - thick, d); }
  for (let i = 1; i < m; i++) for (const u of [a, b - thick]) box(f, u, u + thick, y, y + .92 - top, d * i / m, d * i / m + thick);
}
/** The gable end of No. 21 has two tall narrow strips of brown brick and no windows. */
function gable(kit: MeshKit, edge: [P, P], y0: number, y1: number) {
  const { l, f } = side(kit, edge);
  kit.material = 'rust'; for (const u of [.52, .6]) f.block((u - .5) * l - .2, (u - .5) * l + .2, y0, y1, 0, .05);
}
/** No. 3: six stone brackets of a lost balcony under the upper windows of the south wall. */
function brackets(kit: MeshKit, edge: [P, P], y: number) {
  const { l, f } = side(kit, edge);
  kit.material = 'stoneAncaOld';
  for (const c of [4.25, 5.95, 6.5, 8.2, 8.85, 10.55]) { const u = c - l / 2; f.block(u - .17, u + .17, y - .12, y + .06, 0, .36); f.block(u - .15, u + .15, y - .3, y - .12, 0, .2); }
}
/** No. 3: steps from the pavement up to the door of the low wing, their number and rise are a guess. */
function stairs(kit: MeshKit, h: House, y1: number) {
  const f = facade(kit, -762.95, 924.1, -.25, .97), y0 = h.foot ?? h.floor, n = 11;
  kit.material = 'limeCream';
  for (let i = 0; i < n; i++) f.block(-.6, .6, y0 - .3, y0 + (y1 - y0) * (i + 1) / n, -3.1, -.27 * i);
  kit.material = 'rust';
  for (const r of [.5, .9]) kit.beam(f.at(-.56, y0 + r + .2, 0), f.at(-.56, y1 + r, -2.9), .05, .05, v3(0, 1, 0));
  for (const t of [0, .5, 1]) f.block(-.58, -.54, y0 + (y1 - y0) * t, y0 + (y1 - y0) * t + 1.05, -2.9 * t - .04, -2.9 * t);
}
/** No. 6: one yellow frame with a flat pointed head over the door and the window beside it. */
const pointed: Paint = (f, [y]) => {
  const { kit } = f, l = Math.hypot(7.5, 1.9), [a, b] = [5.83 - l / 2, 7.72 - l / 2], line: [number, number][] = [[a, 1.75], [a + .3, 2.25], [(a + b) / 2, 2.62], [b - .3, 2.25], [b, 1.75]];
  kit.material = 'yellow';
  for (const u of [a, b]) f.block(u - .08, u + .08, y - .2, y + 1.78, 0, .07);
  for (let i = 1; i < line.length; i++) kit.beam(f.at(line[i - 1][0], y + line[i - 1][1], .035), f.at(line[i][0], y + line[i][1], .035), .16, .07, v3(0, 1, 0));
};

/** 13886–7, June 2026. A low guard at street level, solid cheeks on the projecting balcony above. */
function bluePair(look: Look, west: boolean): Look {
  return { ...look, holes(s, i, l) {
    const holes = look.holes(s, i, l);
    if (!s.first) return holes;
    return holes.map(o => {
      if (i === 1 && o.u < 0) return { ...o, balcony: undefined };
      if (i === 1) return { ...o, pane: 'plain', half: .73, y0: 1.02, y1: 2.12 };
      if (i || o.u < 0) return o;
      const land = (u: number) => { const p = s.f.at(u, 0, .5); return look.land?.(p.x, p.z) ?? 0; };
      const y0 = Math.max(o.y0, Math.max(land(o.u - o.half), land(o.u + o.half)) + .07);
      return { ...o, y0, y1: y0 + 2.5, raisedEntry: true, surveyedEntry: true };
    });
  }, front(f, levels, top, detail) {
    look.front?.(f, levels, top, detail);
    const { kit } = f, { material } = kit, [ground, upper] = levels, a = -2.13, b = -.51, d = .76;
    const grille = (left: number, right: number, y: number, high: number, out: number) => {
      kit.material = 'iron';
      for (const v of [y + .04, y + high - .04]) box(f, left, right, v, v + .04, out, out + .04);
      if (!detail) for (let u = left + .06; u < right; u += .135) box(f, u, u + .022, y + .08, y + high - .04, out + .01, out + .03);
    };
    grille(-1.92, -.72, ground + .85, .58, .12);
    kit.material = 'limeCream';
    box(f, a, b, upper - .14, upper + .02, 0, d);
    kit.material = 'limeSky';
    for (const u of [a, b - .11]) box(f, u, u + .11, upper + .02, upper + 1, 0, d);
    grille(a + .11, b - .11, upper + .02, .98, d - .06);
    if (west) {
      kit.material = 'stoneAnca';
      for (const [p, q] of [[-3.19, -1.72], [-.92, .3]]) f.block(p, q, ground, ground + .7, 0, .07);
      for (const [low, high] of [[0, .37], [.61, .7]]) f.block(-1.72, -.92, ground + low, ground + high, 0, .07);
      kit.material = 'iron'; f.block(-1.72, -.92, ground + .37, ground + .61, .035, .045);
    }
    kit.material = material;
  } };
}

export function canoFront(h: House, look: Look): Look {
  const [x, z] = h.outline?.[0] ?? [], from = h.front?.from === 2026;
  const at = (a: number, b: number) => from && x === a && z === b;
  if (h.seed === 56628047 && at(-756.2, 935.4)) return bluePair(look, false);
  if (h.seed === 1285505960 && at(-762.5, 936.6)) return bluePair(look, true);
  const flat = at(-843.5, 933.3) ? 'west' : at(-819.6, 927.8) ? 'east' : undefined, corner = at(-761.5, 924.2) && h.outline!.length === 8;
  const court = at(-749.6, 910.1), own = flat ? FLATS[flat] : corner ? CORNER : court ? COURT : undefined;
  if (own) {
    const paint = look.front, more = flat ? flats(flat) : undefined;
    return { ...look, holes(s, i, l) {
        const rows = own[s.edge ?? (s.first ? 0 : -1)];
        if (rows) return (rows[i] ?? []).map((o) => ({ ...o, u: o.u - l / 2 }));
        const holes = look.holes(s, i, l), land = look.land;
        if (flat !== 'east' || i || s.edge !== 4 || !land) return holes;
        // The rear court rises across the threshold. Only lift the existing
        // opening on this return, keeping the surveyed street front intact.
        const ground = (u: number) => { const p = s.f.at(u, 0, .5); return land(p.x, p.z); };
        return holes.map(o => {
          if (o.pane !== 'shop') return o;
          const y0 = Math.max(ground(o.u - o.half), ground(o.u + o.half)) + .03;
          return y0 > o.y0 ? { ...o, y0, y1: o.y1 + y0 - o.y0, raisedEntry: true } : o;
        });
      },
      front(f, levels, top, detail) {
        paint?.(f, levels, top, detail); const { material } = f.kit;
        more?.(f, levels, top, detail);
        if (flat === 'east') gable(f.kit, [h.outline![1], h.outline![2]] as [P, P], levels[0] - 2.4, top - .1);
        if (corner) { stairs(f.kit, h, levels[1]); brackets(f.kit, [h.outline![0], h.outline![1]] as [P, P], levels[1]); const { f: east, l } = side(f.kit, [h.outline![1], h.outline![2]] as [P, P]); gallery(east, 7.35 - l / 2, 10.7 - l / 2, levels[1] + .02, true, detail); }
        if (court) { const l = Math.hypot(2.7, 11); gallery(f, 3 - l / 2, 8.2 - l / 2, levels[1] + .02, false, detail); }
        f.kit.material = material;
      } };
  }
  if (!at(-792.6, 929.2)) return look;
  return { ...look, front(f, levels, top, detail) { look.front?.(f, levels, top, detail); const { material } = f.kit; pointed(f, levels, top, detail); f.kit.material = material; } };
}
