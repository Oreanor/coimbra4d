import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { facade, MeshKit, rail, v3, walling } from './modernParts.ts';

// The water reservoir in the wood of the Botanical Garden, 1889: two vaulted cells in the slope under the Couraça de Lisboa, their roof a level terrace.
//   KNOWN: its outline, the machine house in the middle of its south edge and the ventilators, by the town plan of 1934 (1:1000, sheet 16), which also shows
//   the vaults bare; the level of the terrace, its edges and the ten ventilators by the laser survey of 2024 (they stand in rows, good to 0.3 m); the look of the
//   house, the stair, the wall and a tank by the photographs in J. Amado Mendes's booklet (Águas de Coimbra).
//   GUESSED: which four ventilators are the larger; the height of the bare vaults and the year they were covered (between the plan of 1960 and 1995);
//   the second tank's place; that stair and tanks are as old as the house; the year of the railing.
// Here x is to the right of one who looks at the wall from below, z out of that wall, y over the terrace.
// Everything: sites/coimbra-timeline/dossiers/botanic-reservoir.md

export const RESERVOIR = { at: [47.43, 312.09], turn: 165, floor: 72.1, half: 22.3, deep: 18.1 } as const;
/** The ventilators: x, z and whether it is one of the four larger. */
export const VENTS: readonly (readonly [number, number, boolean])[] = [
  ...[-4.7, 4.7].flatMap((x) => [-13, -5.1].map((z) => [x, z, true] as const)),
  ...[-17, 17].flatMap((x) => [-13.2, -5.3].map((z) => [x, z, false] as const)),
  [-12.8, -8.9, false], [12.8, -8.9, false],
];
/** The last year for which a plan shows the vaults, and a little after. */
export const COVERED = 1965;
const RAILED = 2000;
const { half: W, deep: D } = RESERVOIR, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** The hillside behind it by the laser of 2024: x, how high it stands over the terrace, how far back it takes for that. A slope in the west, nearly upright in the east. */
const HILL = [[-22.3, 4.5, 3.8], [-15, 2.9, 1.5], [-8, 3.6, 1.6], [0, 4.4, 1.9], [8, 5, 0.9], [15, 5.1, 0.9], [22.3, 5.7, 0.5]] as const;
const hillAt = (x: number, k: 1 | 2) => { const i = Math.max(1, HILL.findIndex((p, n) => n > 0 && x <= p[0])), [p, q] = [HILL[i - 1], HILL[i]]; return p[k] + (q[k] - p[k]) * (x - p[0]) / (q[0] - p[0]); };
/** How far behind the terrace the building draws the ground itself. */
export const BACK = 5.4;
/** The cobbled way at the foot of the wall: it climbs to the east. */
export const wayAt = (x: number) => -3.43 + 0.0235 * x;
const WAY = 3.1;
/** By the laser of 2024 the ground before the cobbles runs on level to here; then it falls away steeply, below the drawn relief by this line. Past both ends it is let down over ASIDE. */
const LEVEL = 5.8, FOOT = 9, ASIDE = 4;
const TURN = RESERVOIR.turn * Math.PI / 180;
export const reservoirPoint = (x: number, z: number): [number, number] => [RESERVOIR.at[0] - Math.cos(TURN) * x + Math.sin(TURN) * z, RESERVOIR.at[1] - Math.sin(TURN) * x - Math.cos(TURN) * z];
/** The relief is drawn in triangles of 14.6 m: it lay up to 4 m over the back of the terrace. It is left out over the terrace, the foot of the hillside and the way. */
export const reservoirCuts: readonly GroundCut[] = [{ from: 1889, to: 9999, above: RESERVOIR.floor - 4.35, ring: [reservoirPoint(-W + 0.05, -D - BACK + 0.2), reservoirPoint(W - 0.05, -D - BACK + 0.2), reservoirPoint(W - 0.05, WAY - 0.1), reservoirPoint(-W + 0.05, WAY - 0.1)] }];

/** The way, the level ground before it and the bank: drawn here up to 1.4 m over the relief on which the trees are rooted, so none is planted there (scripts/town/plantClearance.mjs). */
export const reservoirBank: readonly (readonly [number, number])[] = [reservoirPoint(-W - ASIDE, 0), reservoirPoint(W + ASIDE, 0), reservoirPoint(W + ASIDE, FOOT), reservoirPoint(-W - ASIDE, FOOT)];

const HOUSE = { half: 3.1, long: 5.95, ridge: 4, slope: 0.371, over: 0.4, verge: 0.3, thick: 0.14 } as const;
const roofAt = (x: number) => HOUSE.ridge - HOUSE.slope * Math.abs(x);

/** A round eye in a wall: a ring of bricks with four longer ones, glass and bars. */
function eye(kit: MeshKit, f: ReturnType<typeof facade>, u: number, y: number, detail: Detail) {
  const r = 0.21, R = 0.33, n = detail ? 8 : 20, at = (k: number, q: number, d: number) => f.at(u + Math.cos(k * 2 * Math.PI / n) * q, y + Math.sin(k * 2 * Math.PI / n) * q, d);
  for (let k = 0; k < n; k++) {
    kit.material = 'glass'; kit.tri(f.at(u, y, 0.012), at(k, r, 0.012), at(k + 1, r, 0.012), f.out);
    kit.material = 'brick'; kit.quad(at(k, r, 0.07), at(k + 1, r, 0.07), at(k + 1, R, 0.07), at(k, R, 0.07), f.out);
    if (detail) continue;
    const m = at(k + 0.5, 1, 0).sub(f.at(u, y, 0));
    kit.quad(at(k, R, 0), at(k + 1, R, 0), at(k + 1, R, 0.07), at(k, R, 0.07), m); kit.quad(at(k, r, 0), at(k + 1, r, 0), at(k + 1, r, 0.07), at(k, r, 0.07), m.clone().negate());
  }
  if (detail) return;
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) f.block(u + a * 0.36 - (a ? 0.07 : 0.11), u + a * 0.36 + (a ? 0.07 : 0.11), y + b * 0.36 - (b ? 0.07 : 0.11), y + b * 0.36 + (b ? 0.07 : 0.11), 0, 0.085);
  kit.material = 'iron'; for (const a of [-0.07, 0.07]) f.block(u + a - 0.01, u + a + 0.01, y - 0.19, y + 0.19, 0.01, 0.035);
}

function house(kit: MeshKit, detail: Detail) {
  const { half: h, long: L, over, verge, thick } = HOUSE, eaves = roofAt(h) - thick, door = { u: 0, half: 0.5, y0: 0.1, spring: 1.78, rise: 0.24 };
  for (const [z, s] of [[0, 1], [-L, -1]] as const) {
    const f = facade(kit, 0, z, 0, s), foot = s > 0 ? wayAt(0) - 1 : -0.8;
    kit.material = 'limeSmoke';
    if (detail === 2) f.panel(-h, h, foot, eaves, 0); else f.wall(-h, h, foot, eaves, [door], detail ? 3 : 8, { depth: 0.22, reveal: 'brick', back: 'timberDark' });
    kit.material = 'limeSmoke'; kit.tri(f.at(-h, eaves, 0), f.at(h, eaves, 0), f.at(0, roofAt(0) - thick, 0), f.out);
    if (detail === 2) continue;
    kit.material = 'brick'; f.surround(door, 0.24, 0.06, detail ? 3 : 8);
    if (!detail) { kit.material = 'concrete'; f.block(-0.75, 0.75, 0, 0.1, 0, s > 0 ? 0.12 : 0.45); kit.material = 'timberDark'; f.block(-0.015, 0.015, 0.1, 2, -0.22, -0.19); }
  }
  for (const s of [-1, 1]) {
    const f = facade(kit, s * h, -L / 2, s, 0);
    kit.material = 'limeSmoke'; f.panel(-L / 2, L / 2, -0.8, eaves, 0);
    if (detail < 2) for (const u of [-1.35, 1.35]) eye(kit, f, u, 1.5, detail);
  }
  // the roof: two slopes of tiles, a plastered board under their ends
  const e = h + over, z0 = -L - verge, z1 = verge;
  for (const s of [-1, 1]) {
    const p = (x: number, y: number, z: number) => v3(s * x, y, z), low = roofAt(e), top = HOUSE.ridge;
    kit.material = 'tile'; kit.quad(p(e, low, z0), p(e, low, z1), p(0, top, z1), p(0, top, z0), v3(s * HOUSE.slope, 1, 0));
    if (detail === 2) { kit.quad(p(e, low - 0.05, z0), p(e, low - 0.05, z1), p(0, top - 0.05, z1), p(0, top - 0.05, z0), v3(-s * HOUSE.slope, -1, 0)); continue; }
    kit.quad(p(e, low - 0.06, z0), p(e, low - 0.06, z1), p(e, low, z1), p(e, low, z0), v3(s, 0, 0));
    kit.material = 'limeSmoke'; kit.quad(p(e, low - thick, z0), p(e, low - thick, z1), p(e, low - 0.06, z1), p(e, low - 0.06, z0), v3(s, 0, 0));
    kit.quad(p(e, low - thick, z0), p(e, low - thick, z1), p(0, top - thick, z1), p(0, top - thick, z0), DOWN);
    for (const [z, t] of [[z0, -1], [z1, 1]]) kit.quad(p(e, low - thick - 0.1, z), p(0, top - thick - 0.1, z), p(0, top, z), p(e, low, z), v3(0, 0, t));
    for (const [z, t] of [[z0 + 0.06, 1], [z1 - 0.06, -1]]) kit.quad(p(e, low - thick - 0.1, z), p(0, top - thick - 0.1, z), p(0, top - thick, z), p(e, low - thick, z), v3(0, 0, t));
    for (const z of [z0, z1 - 0.06]) kit.quad(p(e, low - thick - 0.1, z), p(0, top - thick - 0.1, z), p(0, top - thick - 0.1, z + 0.06), p(e, low - thick - 0.1, z + 0.06), DOWN);
  }
}

/** A ventilator: a low block with a round back, a hole in each end. */
function vent(kit: MeshKit, x: number, z: number, large: boolean, foot: number, detail: Detail) {
  const [w, high, l] = large ? [0.42, 1, 0.75] : [0.34, 0.82, 0.58], n = detail ? 4 : 12, line: [number, number][] = [[w, foot], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI * i / n; return [Math.cos(a) * w, high - w + Math.sin(a) * w]; }), [-w, foot]];
  kit.material = 'ribAsh';
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; kit.quad(v3(x + a[0], a[1], z - l), v3(x + b[0], b[1], z - l), v3(x + b[0], b[1], z + l), v3(x + a[0], a[1], z + l), v3(b[1] - a[1], a[0] - b[0], 0)); }
  for (const s of [-1, 1]) {
    const c = v3(x, foot, z + s * l); kit.material = 'ribAsh';
    for (let i = 0; i + 1 < line.length; i++) kit.tri(c, v3(x + line[i][0], line[i][1], z + s * l), v3(x + line[i + 1][0], line[i + 1][1], z + s * l), v3(0, 0, s));
    if (detail) continue;
    kit.material = 'timberDark'; const y = high * 0.64, r = large ? 0.09 : 0.075;
    for (let k = 0; k < 12; k++) { const p = (q: number) => v3(x + Math.cos(q * Math.PI / 6) * r, y + Math.sin(q * Math.PI / 6) * r, z + s * (l + 0.006)); kit.tri(v3(x, y, z + s * (l + 0.006)), p(k), p(k + 1), v3(0, 0, s)); }
  }
}

/** The bare vaults, five over each cell, and the strip between the cells. */
function vaults(kit: MeshKit, detail: Detail) {
  const from = 2.4, to = W - 0.2, w = (to - from) / 5, rise = 0.6, n = [10, 6, 3][detail], z0 = -D, z1 = -0.4;
  kit.material = 'concrete'; kit.quad(v3(-from, 0, z0), v3(from, 0, z0), v3(from, 0, z1), v3(-from, 0, z1), UP);
  for (const s of [-1, 1]) kit.quad(v3(s * from, -rise, z0), v3(s * from, -rise, z1), v3(s * from, 0, z1), v3(s * from, 0, z0), v3(s, 0, 0));
  kit.material = 'mosaicTaupe';
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const a = s > 0 ? from + i * w : -from - (i + 1) * w, at = (k: number): [number, number] => [a + w * k / n, -rise + rise * Math.sin(Math.PI * k / n)];
    for (let k = 0; k < n; k++) {
      const [p, q] = [at(k), at(k + 1)];
      kit.quad(v3(...p, z0), v3(...q, z0), v3(...q, z1), v3(...p, z1), v3(p[1] - q[1], q[0] - p[0], 0));
      for (const [z, t] of [[z0, -1], [z1, 1]]) kit.tri(v3(a + w / 2, -rise, z), v3(...p, z), v3(...q, z), v3(0, 0, t));
    }
  }
}

/** A tank against the wall, a broad rim round it; two brick piers beside its tap. */
function tank(kit: MeshKit, x0: number, x1: number, detail: Detail) {
  const deep = 2, foot = wayAt(x0) - 0.6, top = wayAt((x0 + x1) / 2) + 1.35, rim = 0.26, over = 0.07;
  const f = facade(kit, (x0 + x1) / 2, deep, 0, 1), h = (x1 - x0) / 2;
  kit.material = 'plasterDark'; f.panel(-h, h, foot, top - 0.1, 0); for (const s of [-1, 1]) facade(kit, s > 0 ? x1 : x0, deep / 2, s, 0).panel(-deep / 2, deep / 2, foot, top - 0.1, 0);
  kit.material = 'concrete';
  const [a, b, c] = [x0 - over, x1 + over, deep + over], [p, q, r] = [x0 + rim, x1 - rim, deep - rim], low = top - 0.42;
  if (detail === 2) { kit.quad(v3(a, top, 0), v3(b, top, 0), v3(b, top, c), v3(a, top, c), UP); kit.quad(v3(a, top - 0.1, c), v3(b, top - 0.1, c), v3(b, top, c), v3(a, top, c), v3(0, 0, 1)); return; }
  kit.quad(v3(a, top, 0), v3(p, top, 0), v3(p, top, c), v3(a, top, c), UP); kit.quad(v3(q, top, 0), v3(b, top, 0), v3(b, top, c), v3(q, top, c), UP); kit.quad(v3(p, top, r), v3(q, top, r), v3(q, top, c), v3(p, top, c), UP);
  kit.quad(v3(a, top - 0.1, c), v3(b, top - 0.1, c), v3(b, top, c), v3(a, top, c), v3(0, 0, 1)); kit.quad(v3(a, top - 0.1, deep), v3(b, top - 0.1, deep), v3(b, top - 0.1, c), v3(a, top - 0.1, c), DOWN);
  for (const [x, w, s] of [[a, x0, -1], [b, x1, 1]]) { kit.quad(v3(x, top - 0.1, 0), v3(x, top - 0.1, c), v3(x, top, c), v3(x, top, 0), v3(s, 0, 0)); kit.quad(v3(x, top - 0.1, 0), v3(w, top - 0.1, 0), v3(w, top - 0.1, deep), v3(x, top - 0.1, deep), DOWN); }
  kit.quad(v3(p, low, 0), v3(q, low, 0), v3(q, low, r), v3(p, low, r), UP); kit.quad(v3(p, low, r), v3(q, low, r), v3(q, top, r), v3(p, top, r), v3(0, 0, -1)); kit.quad(v3(p, low, 0.01), v3(q, low, 0.01), v3(q, top, 0.01), v3(p, top, 0.01), v3(0, 0, 1));
  for (const [x, s] of [[p, 1], [q, -1]]) kit.quad(v3(x, low, 0), v3(x, low, r), v3(x, top, r), v3(x, top, 0), v3(s, 0, 0));
  kit.material = 'brick'; if (!detail) for (const u of [-h + 0.12, -h + 0.95]) f.block(u, u + 0.24, foot, top - 0.1, 0, 0.035);
}

/** From the door down to the way: a landing, then steps along the wall to the east. */
function stair(kit: MeshKit, detail: Detail) {
  const wide = 1.3, x0 = -0.95, x1 = 1.15, go = 0.28, n = 17, foot = wayAt(x1 + n * go), rise = -foot / n, low = foot - 1, end = x1 + (n - 1) * go, f = facade(kit, 0, wide, 0, 1);
  kit.material = 'concrete';
  kit.quad(v3(x0, 0, 0), v3(x1, 0, 0), v3(x1, 0, wide), v3(x0, 0, wide), UP);
  if (detail === 2) kit.quad(v3(x1, 0, 0), v3(end, foot, 0), v3(end, foot, wide), v3(x1, 0, wide), v3(1, 1, 0));
  else for (let i = 1; i <= n; i++) {
    const x = x1 + (i - 1) * go, y = -(i - 1) * rise;
    kit.quad(v3(x, y - rise, 0), v3(x, y - rise, wide), v3(x, y, wide), v3(x, y, 0), v3(1, 0, 0));
    if (i < n) kit.quad(v3(x, y - rise, 0), v3(x + go, y - rise, 0), v3(x + go, y - rise, wide), v3(x, y - rise, wide), UP);
  }
  kit.material = 'plasterDark'; f.panel(x0, x1, low, 0, 0); facade(kit, x0, wide / 2, -1, 0).panel(-wide / 2, wide / 2, low, 0, 0);
  if (detail === 2) kit.tri(v3(x1, 0, wide), v3(x1, low, wide), v3(end, foot, wide), v3(0, 0, 1)); else for (let i = 1; i < n; i++) f.panel(x1 + (i - 1) * go, x1 + i * go, low, -i * rise, 0);
  rail(f, x0, x1, 0, 0.95, -0.06, 'iron', detail, false); rail(facade(kit, x0, wide / 2, -1, 0), -wide / 2, wide / 2, 0, 0.95, -0.06, 'iron', detail, false);
}

/** How high the land stands over the terrace just past one of its ends. */
const landPast = (ground: Ground, s: number, z: number) => ground(s * (W + 0.05), z) + 0.12;
/** From the front back to here the end of the terrace is free: a railing, no wall over it. */
const freeTo = (ground: Ground, s: number) => { let z = -0.4; while (z > -D && landPast(ground, s, z - 0.25) < 0.2) z -= 0.25; return z; };

/** The hillside behind the terrace, the walls that hold it at the two ends, and the ends of the way. */
function hillside(kit: MeshKit, ground: Ground, detail: Detail, foot: number) {
  const parts = [18, 9, 3][detail], back = -D - BACK;
  // (the land of the older years lies lower there: the hillside goes no higher than it)
  const rim = (x: number) => ground(x, back) + 0.05, top = (x: number) => Math.min(hillAt(x, 1), Math.max(0.5, rim(x)));
  for (let i = 0; i < parts; i++) {
    const a = -W + 2 * W * i / parts, b = -W + 2 * W * (i + 1) / parts, za = -D - hillAt(a, 2), zb = -D - hillAt(b, 2);
    kit.material = (a + b) / 2 > 4 ? 'plasterDark' : 'pathEarth'; kit.quad(v3(a, foot, -D), v3(b, foot, -D), v3(b, top(b), zb), v3(a, top(a), za), v3(0, 1, 1));
    kit.material = 'pathEarth'; kit.quad(v3(a, top(a), za), v3(b, top(b), zb), v3(b, rim(b), back), v3(a, rim(a), back), UP);
    kit.quad(v3(a, rim(a) - 1, back), v3(b, rim(b) - 1, back), v3(b, rim(b), back), v3(a, rim(a), back), v3(0, 0, -1));
  }
  for (const s of [-1, 1]) {
    const x = s * W, zt = -D - hillAt(x, 2), inner = s * (W - 0.4), outer = s * (W + 0.1), n = [16, 8, 4][detail], low = (z: number) => z > -D ? 0 : Math.max(0, top(x) * Math.min(1, (-D - z) / (-D - zt)));
    kit.material = 'pathEarth'; kit.tri(v3(x, foot, -D), v3(x, foot, zt), v3(x, top(x), zt), v3(s, 0, 0)); kit.quad(v3(x, foot, zt), v3(x, foot, back), v3(x, rim(x), back), v3(x, top(x), zt), v3(s, 0, 0));
    for (let i = 0; i < n; i++) {
      const p = back * i / n, q = back * (i + 1) / n, [hp, hq] = [p, q].map((z) => Math.max(low(z), landPast(ground, s, z))); if (hp < 0.02 && hq < 0.02) continue;
      kit.material = 'plasterDark'; kit.quad(v3(inner, -0.8, p), v3(inner, -0.8, q), v3(inner, hq, q), v3(inner, hp, p), v3(-s, 0, 0)); const [fp, fq] = [[hp, p], [hq, q]].map(([h, z]) => Math.min(h - 1, landPast(ground, s, z) - 1)); // (the land of the older years lies lower behind the terrace: the wall goes down into it)
      kit.quad(v3(outer, fp, p), v3(outer, fq, q), v3(outer, hq, q), v3(outer, hp, p), v3(s, 0, 0));
      if (!i) kit.quad(v3(inner, -0.8, 0), v3(outer, -0.8, 0), v3(outer, hp, 0), v3(inner, hp, 0), v3(0, 0, 1));
      kit.material = 'concrete'; kit.quad(v3(inner, hp, p), v3(inner, hq, q), v3(outer, hq, q), v3(outer, hp, p), UP);
    }
    // where the land by the way stands over its cobbles
    const land = (z: number) => Math.max(wayAt(x), ground(x, z) + 0.05); kit.material = 'pathEarth';
    kit.quad(v3(x, wayAt(x) - 0.5, 0), v3(x, wayAt(x) - 0.5, WAY), v3(x, land(WAY), WAY), v3(x, land(0), 0), v3(-s, 0, 0));
  }
}

/** The level ground before the cobbles, the bank under it, and its two ends let down to the relief, which lies up to 2.5 m too low there (its points are 7.3 m apart). */
function bank(kit: MeshKit, ground: Ground, parts: number) {
  const foot = (x: number) => Math.min(wayAt(x), ground(x, FOOT)) - 0.15;
  for (let i = 0; i < parts; i++) {
    const a = -W + 2 * W * i / parts, b = -W + 2 * W * (i + 1) / parts;
    kit.material = 'pathEarth'; kit.quad(v3(a, wayAt(a), WAY), v3(b, wayAt(b), WAY), v3(b, wayAt(b), LEVEL), v3(a, wayAt(a), LEVEL), UP);
    kit.material = 'lawn'; kit.quad(v3(a, wayAt(a), LEVEL), v3(b, wayAt(b), LEVEL), v3(b, foot(b), FOOT), v3(a, foot(a), FOOT), v3(0, 1, 1));
  }
  for (const s of [-1, 1]) {
    const x = s * W, far = s * (W + ASIDE), y = wayAt(x), out = (z: number) => Math.min(y, ground(far, z)) - 0.15;
    kit.material = 'pathEarth'; kit.quad(v3(x, y, 0), v3(far, out(0), 0), v3(far, out(WAY), WAY), v3(x, y, WAY), UP);
    kit.material = 'lawn'; kit.quad(v3(x, y, WAY), v3(far, out(WAY), WAY), v3(far, out(LEVEL), LEVEL), v3(x, y, LEVEL), UP);
    kit.tri(v3(x, y, LEVEL), v3(far, out(LEVEL), LEVEL), v3(x, foot(x), FOOT), v3(s, 1, 1));
    // the side towards the hill, where the relief lies lower than it
    kit.quad(v3(x, y - 2.5, 0), v3(far, out(0) - 0.5, 0), v3(far, out(0), 0), v3(x, y, 0), v3(0, 0, -1));
  }
}

/** Long light slabs that show between the leaves on the terrace (photograph from the north). */
function slabs(kit: MeshKit) {
  kit.material = 'concrete';
  [-7.6, -9.5, -11.6, -13.6, -15.8].forEach((z, row) => {
    for (let x = -W + 1.2 + row * 0.7, k = row; x < W - 2; k++) { const end = Math.min(W - 0.8, x + 1.5 + (k * 7 % 5) * 0.7), a = z - 0.3 - (k * 5 % 7) * 0.04, b = z + 0.24 + (k * 3 % 5) * 0.06; kit.quad(v3(x, 0.025, a), v3(end, 0.025, a), v3(end, 0.025, b), v3(x, 0.025, b), UP); x = end + [0.1, 0.7, 0.25, 1.6, 0.4][(k * 3 + row) % 5]; }
  });
}

const reservoir: Builder = (kit, _it, ground: Ground, detail, year) => {
  const bare = year < COVERED, h = HOUSE.half, wall = { top: 0, cope: 'concrete' }, curb = 0.22;
  // the walls round it: the front one on both sides of the house, the two ends
  for (const [a, b] of [[[-W, -0.2], [-h, -0.2]], [[h, -0.2], [W, -0.2]], [[-W + 0.2, -D], [-W + 0.2, 0]], [[W - 0.2, -D], [W - 0.2, 0]]] as const) walling(kit, a, b, 0.4, (x, z) => Math.min(ground(x, z), a[0] === b[0] ? 0 : wayAt(x)), 'plasterDark', detail, wall);
  if (bare) vaults(kit, detail); else { kit.material = 'earth'; kit.quad(v3(-W + 0.4, 0, -D), v3(W - 0.4, 0, -D), v3(W - 0.4, 0, -0.4), v3(-W + 0.4, 0, -0.4), UP); if (detail < 2) slabs(kit); }
  // their coping and, on it, the railing
  const sides = [facade(kit, 0, -0.4, 0, 1), facade(kit, -W + 0.4, -D / 2, -1, 0), facade(kit, W - 0.4, -D / 2, 1, 0)] as const;
  const runs = [[sides[0], -W - 0.05, -h], [sides[0], h, W + 0.05], [sides[1], freeTo(ground, -1) + D / 2, D / 2 - 0.4], [sides[2], -D / 2 + 0.4, -D / 2 - freeTo(ground, 1)]] as const;
  for (const [f, u0, u1] of runs) {
    if (u1 - u0 < 0.5) continue;
    kit.material = 'concrete'; f.block(u0, u1, 0, curb, 0, 0.45);
    kit.quad(f.at(u0, 0, 0.4), f.at(u1, 0, 0.4), f.at(u1, 0, 0.45), f.at(u0, 0, 0.45), DOWN);
    if (detail < 2) kit.quad(f.at(u0, 0, 0), f.at(u1, 0, 0), f.at(u1, curb, 0), f.at(u0, curb, 0), f.out.clone().negate());
    if (year >= RAILED) for (let i = 0, m = Math.ceil((u1 - u0) / 10); i < m; i++) rail(f, u0 + (u1 - u0) * i / m + (i ? 0 : 0.06), u0 + (u1 - u0) * (i + 1) / m - (i < m - 1 ? 0 : 0.06), curb, 0.95, 0.24, 'iron', detail, false);
  }
  // the land is left out over it (reservoirCuts): what closes the hole behind, at the two ends and across the way
  hillside(kit, ground, detail, bare ? -0.7 : 0);
  house(kit, detail); stair(kit, detail); tank(kit, 7.2, 10.8, detail); tank(kit, -10.6, -7, detail);
  if (detail < 2) for (const [x, z, large] of VENTS) vent(kit, x, z, large, bare ? -0.7 : -0.05, detail);
  // the oval iron lid in the wall
  if (!detail) { kit.material = 'sheetGrey'; const q = (k: number, r: number) => v3(12.9 + Math.cos(k * Math.PI / 12) * 0.62 * r, -1.25 + Math.sin(k * Math.PI / 12) * 0.42 * r, 0.05); for (let k = 0; k < 24; k++) { kit.tri(v3(12.9, -1.25, 0.05), q(k, 1), q(k + 1, 1), v3(0, 0, 1)); kit.quad(q(k, 1), q(k + 1, 1), q(k + 1, 1).setZ(0), q(k, 1).setZ(0), q(k + 0.5, 1).sub(v3(12.9, -1.25, 0.05))); } }
  // the way along its foot
  const m = [12, 6, 2][detail], wide = WAY; kit.material = 'cobbles';
  for (let i = 0; i < m; i++) {
    const a = -W + 2 * W * i / m, b = -W + 2 * W * (i + 1) / m;
    kit.quad(v3(a, wayAt(a), 0), v3(b, wayAt(b), 0), v3(b, wayAt(b), wide), v3(a, wayAt(a), wide), UP);
  }
  bank(kit, ground, m);
};
export const BOTANIC_RESERVOIR_KINDS = { botanicReservoir: reservoir };
