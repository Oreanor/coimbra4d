import type { Ground } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import { DOWN, UP, archCurve, boxFaces, facade, rect, swept, turned, v3, type Facade, type Opening } from './medievalKit.ts';
import { flight, belfry as bellStage, flat, hole, parapet, pyramid, string, towerBox, under, type Teeth } from './medievalParts.ts';
import { ALL, BODIES, CASTLE, SKEW, X, Z, type Body } from './cruzTowerPlan.ts';
import { within } from './medievalVolumes.ts';

// The bell tower of Santa Cruz, or of Montarroio: a small castle on the slope over the monastery that grew for five hundred years, a belfry
// set on it by Prior Brás de Braga and built anew in 1758; brought down on 3 January 1935.
//   KNOWN: plan, place and heights of what fell: J. L. Madeira's plans and elevations in J. de Alarcão 2013, by F. Almeida 2023, pp. 43-49,
//   read off to a hand or two (sites/coimbra-timeline/refs/tower-santa-cruz); photographs of about 1870 to 1935.
//   AN OPINION (Alarcão's): which body is of which century. RESTORED: the belfry of the 1530s, by Baldi's view of 1669 (the clock, five small
//   arches in a row, a hipped roof with a curled gable). GUESSED: how high the first body stood, the tower's windows to the north and the east.
// Frame: the middle of the south front of the south body, on the street of 1935 (25 m over the sea); in the plan u runs east, v north from its corner.

type Side = 'f' | 'r' | 'b' | 'l';
const TOP = 19.1, WALL: Record<Body, string> = { first: 'wallRough', east: 'wallRough', south: 'wallDressed', corner: 'wallRough', north: 'wallRough', west: 'stone' };
const MERLONS: Teeth = { w: 0.7, gap: 0.6, h: 1.15, thick: 0.5, peak: 0.4 };

/** Openings of a body's side: how far along it (u or v), and the opening itself. */
const OPENINGS: Partial<Record<Body, Partial<Record<Side, readonly (readonly [along: number, w: number, y0: number, top: number, rise: number, back?: string])[]>>>> = {
  south: {
    f: [[12.2, 1.4, 1.9, 5.65, 0.7, 'door'], [14.4, 0.35, 7.3, 7.7, 0], [15.7, 0.35, 7.3, 7.7, 0], [17, 0.35, 7.3, 7.7, 0], [8.75, 1.05, 11.3, 13.2, 0.52]],
    r: [[2.65, 2, 13.6, 17.6, 1.6, 'brick']],
    l: [[5.1, 0.85, 1.8, 4.9, 0, 'door'], [5, 1.1, 7, 9.15, 0.5], [4.1, 1, 11.3, 13.6, 0.75], [3, 1.15, 15.5, 17.9, 0.55]],
  },
  north: { l: [[16.4, 0.75, 15.3, 17.3, 0.6]], b: [[0.8, 0.5, 14, 15.4, 0.25]] },
  west: { l: [[12.7, 0.35, 12, 12.8, 0], [12, 0.35, 14, 15, 0], [12, 0.35, 16.7, 17.7, 0]] },
  first: { b: [[6.4, 0.55, 13.6, 15, 0.27], [10, 0.55, 13.6, 15, 0.27]], f: [[8.2, 0.5, 13.2, 14.6, 0.25]], l: [[14.5, 0.5, 12.6, 14, 0.25]], r: [[12, 0.5, 13.2, 14.6, 0.25]] },
  east: { r: [[12, 0.6, 12.6, 14.2, 0.3]] },
};

/** What of a body's side none of the others stands against. */
function bare(body: Body, side: Side, others: Body[]) {
  const [u0, v0, u1, v1] = BODIES[body].box, wide = side === 'f' || side === 'b', at = { f: v0 - 0.05, b: v1 + 0.05, l: u0 - 0.05, r: u1 + 0.05 }[side];
  let list: [number, number][] = [wide ? [u0, u1] : [v0, v1]];
  for (const name of others) {
    const [a0, b0, a1, b1] = BODIES[name].box, [c0, c1, l0, l1] = wide ? [b0, b1, a0, a1] : [a0, a1, b0, b1];
    if (name === body || at < c0 || at > c1) continue;
    list = list.flatMap(([p, q]): [number, number][] => l1 <= p || l0 >= q ? [[p, q]] : [[p, Math.max(p, l0)], [Math.min(q, l1), q]]).filter(([p, q]) => q - p > 0.05);
  }
  return list;
}
/** A stretch p..q of a body's side as a face, with its two ends and the way from u or v to it. */
function stretch(kit: MeshKit, body: Body, side: Side, [p, q]: [number, number]) {
  const [u0, v0, u1, v1] = BODIES[body].box, m = (p + q) / 2, h = (q - p) / 2;
  // the north-western corner is cut askew: its outer wall runs from [-2.5, 19.2] to [4, 20]
  if (body === 'north' && side === 'b') { const l = Math.hypot(6.5, SKEW); return { f: facade(kit, X(0.75), Z(20 - SKEW / 2), -SKEW / l, -6.5 / l), a: -l / 2, b: l / 2, to: (u: number) => 0.75 - u }; }
  const f = side === 'f' ? facade(kit, X(m), Z(v0), 0, 1) : side === 'b' ? facade(kit, X(m), Z(v1), 0, -1) : side === 'r' ? facade(kit, X(u1), Z(m), 1, 0) : facade(kit, X(u0), Z(m), -1, 0);
  return { f, a: body === 'north' && side === 'l' ? SKEW - h : -h, b: h, to: (at: number) => side === 'f' || side === 'r' ? at - m : m - at };
}

/** look.body: 'first', the first tower alone | 'castle', it and all that grew round it before 1500 | 'west', the last body; look.bells, the belfry on them: '1530' | '1758'. */
export const santaCruzTower: Builder = (own, it, land, detail, year) => {
  if (it.look?.bells) { const { kit } = within('santaCruzBells', own, it, land); if (it.look.bells === '1758') belfry(kit, detail); else oldBelfry(kit, detail); return; }
  const what = it.look?.body, { kit, ground } = within(what === 'first' ? 'santaCruzTowerFirst' : what === 'west' ? 'santaCruzTowerWest' : 'santaCruzTower', own, it, land), mine: Body[] = what === 'first' ? ['first'] : what === 'west' ? ['west'] : CASTLE;
  const bells = year >= 1530, late = year >= 1758, stand = what === 'first' ? mine : ALL.filter((name) => BODIES[name].from <= year || mine.includes(name));
  for (const name of mine) {
    const [u0, v0, u1, v1] = BODIES[name].box, foot = under(ground, [X(u0), Z(v1), X(u1), Z(v0)]);
    for (const side of ['f', 'r', 'b', 'l'] as const) {
      for (const part of bare(name, side, mine)) {
        const { f, a, b, to } = stretch(kit, name, side, part), buried = (o: Opening) => { const c = f.at(o.u, 0, 0.5); return ground(c.x, c.z) > o.y0 + 0.5; };
        const list = (OPENINGS[name]?.[side] ?? []).filter(([at]) => at > part[0] + 0.3 && at < part[1] - 0.2).map(([at, w, y0, top, rise, back]) => ({ o: hole(to(at), w, y0, top, rise), back: back ?? 'dark' })).filter(({ o }) => !buried(o));
        // The eastern arch is known from the late views. Its blocking is undated.
        // Leave the earlier elevation plain rather than infer an exit high over the slope.
        if (!late && name === 'south' && side === 'r') list.length = 0;
        kit.material = WALL[name]; wall(f, a, b, foot, TOP, list, detail);
        // (its western door stood at the head of a straight flight between two walls: Alarcão 2013)
        for (const { o, back } of list) if (back === 'door') {
          if (side === 'f') southSteps(f, o, ground, detail);
          else flight(f, o.u, o.half + 0.2, o.y0, ground, detail, { landing: 0.5, side: 0 });
        }
      }
      // the edge of the terrace: merlons all round at first; once the bells hung there a plain breast to the south and west, and an iron rail by the time of the photographs
      for (const part of bare(name, side, stand)) {
        const { f, a, b } = stretch(kit, name, side, part); if (b - a < 0.6) continue;
        if (detail < 2) string(f, a, b, TOP - 0.16, detail, { h: 0.16, d: 0.12, m: 'stoneOld' });
        kit.material = WALL[name];
        if (!bells || name !== 'south' && name !== 'west') parapet(f, a, b, TOP, bells ? 0.25 : 0.5, detail, MERLONS);
        else if (!late) breast(f, a, b, TOP, 0.95);
        else if (detail < 2) rail(f, a, b, TOP, detail);
      }
    }
    kit.material = 'paving';
    if (name === 'north') kit.quad(v3(X(u0), TOP, Z(v0)), v3(X(u1), TOP, Z(v0)), v3(X(u1), TOP, Z(20)), v3(X(u0), TOP, Z(20 - SKEW)), UP); else flat(kit, [X(u0), Z(v1), X(u1), Z(v0)], TOP);
    // Gregório Lourenço (19 March 1522) reports existing timber and tiles
    // above three occupied floors. Two low hipped roofs inside the parapet
    // are a conjecture for the priors' lodging, not a measured roof plan.
    if (!bells && what === 'castle' && (name === 'first' || name === 'south')) {
      kit.material = 'tileOld';
      pyramid(kit, [X(u0 + .86), Z(v1 - .86), X(u1 - .86), Z(v0 + .86)], TOP + .025, TOP + 1.55, .08, detail);
    }
    if (name !== 'south' || detail === 2) continue;
    // A smooth footing and, after the rebuilding, the clock in its stone frame.
    const s = facade(kit, 0, 0, 0, 1);
    if (foot < 1.2) { kit.material = 'stone'; for (const [a, b] of [[-8.75, 2.7], [4.2, 8.75]]) s.block(a, b, foot, 1.2, -0.05, 0.12); s.block(2.7, 4.2, foot, 0.9, -0.05, 0.12); }
    if (late) clock(s, 0, 17.3, detail);
  }
};
// The elevation gives the sill and the short upper steps, not the approach from
// the older, lower valley floor. Continue down on the same axis to meet it.
function southSteps(f: Facade, o: Opening, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, w = o.half + .18, keep = kit.material;
  const low = (d: number) => Math.min(...[-w, 0, w].map(du => {
    const p = f.at(o.u + du, 0, d);
    return ground(p.x, p.z);
  }));
  const run = .28, rise = .19, depth = (i: number) => .86 + i * run;
  let n = 0;
  while (n < 48 && o.y0 - (n + 1) * rise > low(depth(n)) + .025) n++;
  const base = Math.min(low(0), low(depth(n)), o.y0 - n * rise) - .55;
  const stride = detail ? 3 : 1;
  for (let i = 0; i <= n; i += stride) {
    const end = depth(Math.min(n, i + stride - 1)), y = o.y0 - i * rise;
    kit.material = 'wallFoot';
    f.block(o.u - w, o.u + w, base, y - .12, i ? depth(i - 1) : 0, end);
    kit.material = 'wallQuoin';
    f.block(o.u - w - .03, o.u + w + .03, y - .12, y, i ? depth(i - 1) : 0, end + .025);
  }
  kit.material = keep;
}
/** A white dial with twelve marks and two hands in a frame of stone. */
function clock(f: Facade, u: number, y: number, detail: Detail) {
  const { kit } = f; kit.material = 'stone'; f.panel(u - 1.6, u + 1.6, y - 1.5, y + 1.5, 0.05); kit.material = 'white'; disc(f, u, y, 1.2, 0.09, detail); kit.material = 'iron';
  if (detail === 0) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, c = Math.cos(a), s = Math.sin(a), p = (r: number, w: number) => f.at(u + c * r - s * w, y + s * r + c * w, 0.11); kit.quad(p(0.9, -0.04), p(1.1, -0.04), p(1.1, 0.04), p(0.9, 0.04), f.out); }
  f.panel(u - 0.05, u + 0.05, y, y + 0.88, 0.13); f.panel(u, u + 0.6, y - 0.05, y + 0.05, 0.13);
}
/** A wall with small deep openings, each closed with its own matter. */
function wall(f: Facade, u0: number, u1: number, y0: number, y1: number, list: { o: Opening; back: string }[], detail: Detail) {
  const { kit } = f, stone = kit.material;
  if (detail > 0) { f.panel(u0, u1, y0, y1, 0); if (detail === 1) for (const { o, back } of list) { kit.material = back; f.fill(o, 0.05, 4); } kit.material = stone; return; }
  // openings that share a height go into one band of the wall
  const rows: { o: Opening; back: string }[][] = [];
  for (const it of [...list].sort((a, b) => a.o.y0 - b.o.y0)) { const r = rows.at(-1); if (r && it.o.y0 < Math.max(...r.map(({ o }) => o.spring + o.rise)) + 0.2) r.push(it); else rows.push([it]); }
  let y = y0;
  rows.forEach((r, i) => {
    const top = Math.max(...r.map(({ o }) => o.spring + o.rise)), next = rows[i + 1], end = next ? (top + Math.min(...next.map(({ o }) => o.y0))) / 2 : y1;
    f.wall(u0, u1, y, end, r.map(({ o }) => o).sort((a, b) => a.u - b.u), 5, { depth: 0.42, reveal: 'stoneDark' });
    for (const { o, back } of r) { kit.material = back; f.fill(o, -0.42, 5); if (o.half > 0.4) { kit.material = 'stone'; f.surround(o, 0.2, 0.05, 5); } }
    kit.material = stone; y = end;
  });
  if (!rows.length) f.panel(u0, u1, y0, y1, 0);
}
const disc = (f: Facade, u: number, y: number, r: number, d: number, detail: Detail) => f.kit.fan(Array.from({ length: detail ? 8 : 20 }, (_, k) => { const a = k * Math.PI / (detail ? 4 : 10); return f.at(u + Math.cos(a) * r, y + Math.sin(a) * r, d); }), f.out);
/** A plain breast on a wall's edge. */
function breast(f: Facade, u0: number, u1: number, y: number, h: number) {
  const { kit, at } = f; f.panel(u0, u1, y, y + h, 0); kit.quad(at(u0, y, -0.4), at(u1, y, -0.4), at(u1, y + h, -0.4), at(u0, y + h, -0.4), f.out.clone().negate()); kit.quad(at(u0, y + h, 0), at(u1, y + h, 0), at(u1, y + h, -0.4), at(u0, y + h, -0.4), UP);
  for (const [u, s] of [[u0, -1], [u1, 1]] as const) kit.quad(at(u, y, 0), at(u, y, -0.4), at(u, y + h, -0.4), at(u, y + h, 0), at(s, 0, 0).sub(at(0, 0, 0)));
}
function rail(f: Facade, u0: number, u1: number, y: number, detail: Detail) {
  const { kit } = f, n = Math.round((u1 - u0) / 0.45), both = (a: number, b: number, y0: number, y1: number) => { f.panel(a, b, y0, y1, -0.2); f.kit.quad(f.at(a, y0, -0.22), f.at(b, y0, -0.22), f.at(b, y1, -0.22), f.at(a, y1, -0.22), f.out.clone().negate()); };
  kit.material = 'iron'; both(u0, u1, y + 0.95, y + 1.01); both(u0, u1, y + 0.12, y + 0.16);
  if (detail === 0) for (let k = 0; k <= n; k++) { const u = Math.min(u1 - 0.02, Math.max(u0 + 0.02, u0 + k * (u1 - u0) / n)); both(u - 0.018, u + 0.018, y, y + 0.95); }
}

/** The belfry's middle and half its side */
const C = [X(8.65), Z(5.9)] as const, H = 4.65;
/** A bell in an arch: its yoke of wood, its mouth down. */
function bell(kit: MeshKit, f: Facade, u: number, y: number, r: number, d: number) {
  const p = f.at(u, 0, d); kit.material = 'iron'; turned(kit, p.x, p.z, [[r, y], [r * 0.78, y + r * 0.35], [r * 0.6, y + r * 0.9], [r * 0.52, y + r * 1.35], [0, y + r * 1.6]], 8);
  const a = f.at(u - r * 1.25, y + r * 1.75, d), b = f.at(u + r * 1.25, y + r * 1.75, d); kit.material = 'timber'; kit.beam(a, b, 0.22, 0.4, UP, [true, true]);
}

/** As it was built in 1758: two bells' arches on each side under one great blind arch with a round light, four vases, an onion of eight sides. */
function belfry(kit: MeshKit, detail: Detail) {
  const [x, z] = C, B = [x - H, z - H, x + H, z + H] as const, y0 = TOP - 0.4, sill = 21.5, crown = 30.4, cornice = 32.7, far = detail === 2, n = detail ? 4 : 10;
  const great: Opening = { u: 0, half: 3.1, y0: sill - 0.05, spring: 27.3, rise: 3.1 }, arches = [-1.4, 1.4].map((u): Opening => ({ u, half: 0.85, y0: sill, spring: 26.05, rise: 0.85 })), T = 0.35, IN = 1.35;
  for (const { f } of boxFaces(kit, ...B)) {
    kit.material = 'stone';
    if (far) { f.panel(-H, H, y0, cornice, 0); kit.material = 'dark'; for (const o of arches) f.panel(o.u - 0.8, o.u + 0.8, sill, 26.6, 0.05); continue; }
    if (detail === 1) { f.panel(-H, H, y0, cornice, 0); kit.material = 'stoneOld'; f.fill(great, 0.03, 6); kit.material = 'dark'; for (const o of arches) f.fill(o, 0.07, 4); disc(f, 0, 28.9, 0.8, 0.07, detail); }
    else {
      f.wall(-H, H, y0, cornice, [great], 12, { depth: T, reveal: 'stoneOld' });
      // under the great arch a thinner wall, open through and through where the bells hang
      const p = f.at(0, 0, -T), g = facade(kit, p.x, p.z, f.out.x, f.out.z), q = f.at(0, 0, -IN), i = facade(kit, q.x, q.z, -f.out.x, -f.out.z), inner = H - IN;
      kit.material = 'stone'; g.wall(-3.1, 3.1, sill - 0.05, 27.2, arches, 8, { depth: IN - T, reveal: 'stoneOld' }); g.panel(-3.1, 3.1, 27.2, crown, 0);
      kit.material = 'stoneOld'; i.wall(-inner, inner, sill - 0.4, 27.2, arches, 6, {}); i.panel(-inner, inner, 27.2, 30.6, 0);
      kit.material = 'stoneOld'; ringOf(g, 0, 28.95, 0.82, 1.12, 0.1); kit.material = 'dark'; disc(g, 0, 28.95, 0.82, 0.02, 0);
      kit.material = 'stone'; g.block(-3.1, 3.1, 27.2, 27.6, 0, 0.22); for (const o of arches) g.surround(o, 0.22, 0.08, 8); g.block(-3.1, 3.1, sill - 0.05, sill + 0.12, 0, 0.14);
      f.surround({ ...great, y0: 27.3 }, 0.3, 0.12, 12, false);
      for (const o of arches) bell(kit, f, o.u, 23.6, 0.55, -T - 0.5);
    }
    // the plinth, the corner piers with their feet, the ledges
    kit.material = 'stone';
    f.block(-H - 0.25, H + 0.25, y0, 21.2, -0.1, 0.25); for (const s of [-1, 1]) { const u = s * (H - 0.72); f.block(u - 0.72, u + 0.72, y0, 30.6, 0, 0.18); if (detail === 0) { f.block(u - 0.95, u + 0.95, y0, 21.9, 0.18, 0.36); f.block(u - 0.8, u + 0.8, 30.2, 30.6, 0.18, 0.3); } }
    f.block(-H - 0.1, H + 0.1, 30.7, 31.1, -0.1, 0.24);
  }
  if (detail === 0) { const r = H - IN + 0.02, b = [x - r, z - r, x + r, z + r] as const; kit.material = 'paving'; flat(kit, b, sill - 0.4); kit.material = 'timber'; flat(kit, b, 30.6, DOWN); }
  kit.material = 'stoneOld';
  swept(kit, rect(...B), far ? [[0.2, 31.7], [0.95, 32.4], [0.95, 32.75]] : [[0.1, 31.5], [0.3, 31.7], [0.3, 31.95], [0.85, 32.35], [0.95, 32.4], [0.95, 32.75]]);
  // the attic over the cornice, and what stands on it
  kit.material = 'stone'; for (const { f, half } of boxFaces(kit, x - H + 0.15, z - H + 0.15, x + H - 0.15, z + H - 0.15)) { f.panel(-half, half, 32.7, 34.1, 0); if (detail < 2) for (const s of [-1, 1]) f.block(s * (half - 0.55) - 0.55, s * (half - 0.55) + 0.55, 32.7, 34.25, 0, 0.12); }
  kit.material = 'stoneOld'; flat(kit, [x - H + 0.15, z - H + 0.15, x + H - 0.15, z + H - 0.15], 34.1);
  const m = far ? 6 : 8, a = far ? 0 : Math.PI / 8, k = far ? 1.05 : 1 / Math.cos(Math.PI / 8), skin = (list: [number, number][]) => turned(kit, x, z, list.map(([r, y]): [number, number] => [r * k, y]), m, a);
  kit.material = 'stoneOld';
  skin(far ? [[2.75, 34.1], [2.7, 35.2], [3.25, 36.3], [2.3, 37.5], [0.5, 39.3], [0, 43.4]]
    : [[2.95, 34.1], [2.95, 34.35], [2.55, 34.6], [2.45, 35.1], [2.6, 35.3], [3, 35.5], [3.2, 35.95], [3.2, 36.45], [2.95, 36.95], [2.45, 37.25], [2.35, 37.4], [1.5, 37.8], [0.95, 38.3], [0.62, 38.9], [0.5, 39.3]]);
  if (far) return;
  kit.material = 'stone'; turned(kit, x, z, [[0.75, 39.25], [0.75, 39.5], [0.42, 39.65], [0.5, 40.2], [1.12, 40.55], [1.12, 40.75], [0.62, 40.95], [0.36, 41.4], [0.55, 41.55], [0.55, 41.7], [0.3, 41.85], [0.3, 42.05], [0.58, 42.35], [0.62, 42.7], [0.5, 43.1], [0.2, 43.35], [0, 43.4]], detail ? 5 : 10);
  kit.material = 'stoneOld'; for (const i of [-1, 1]) for (const j of [-1, 1]) turned(kit, x + i * (H - 0.7), z + j * (H - 0.7), detail ? [[0.45, 34.2], [0.2, 34.9], [0.42, 35.5], [0, 36.6]] : [[0.42, 34.2], [0.42, 34.45], [0.2, 34.65], [0.2, 34.85], [0.42, 35.1], [0.5, 35.4], [0.3, 35.7], [0.18, 35.8], [0.32, 36], [0.34, 36.2], [0.12, 36.6], [0, 36.75]], detail ? 4 : 8);
  // the rod with its cock
  kit.material = 'iron'; turned(kit, x, z, [[0.05, 43.3], [0.03, 47.7]], 4);
  const cock: [number, number][] = [[-0.75, 45.25], [-0.55, 45.75], [-0.35, 45.35], [0.05, 45.2], [0.3, 45.55], [0.38, 45.85], [0.62, 45.6], [0.42, 45.45], [0.3, 45], [0, 44.7], [-0.35, 44.85]], w = v3(0.55, 0, 0.83);
  for (const s of [-1, 1]) for (let i = 1; i < cock.length - 1; i++) kit.tri(v3(x, 45.05, z), v3(x + cock[i][0] * w.z, cock[i][1], z - cock[i][0] * w.x), v3(x + cock[i + 1][0] * w.z, cock[i + 1][1], z - cock[i + 1][0] * w.x), w.clone().multiplyScalar(s));
}
/** A flat ring on a face. */
function ringOf(f: Facade, u: number, y: number, r0: number, r1: number, d: number, n = 16) {
  const p = (k: number, r: number, e = d) => f.at(u + Math.cos(k / n * Math.PI * 2) * r, y + Math.sin(k / n * Math.PI * 2) * r, e);
  for (let k = 0; k < n; k++) { f.kit.quad(p(k, r0), p(k + 1, r0), p(k + 1, r1), p(k, r1), f.out); f.kit.quad(p(k, r1), p(k + 1, r1), p(k + 1, r1, 0), p(k, r1, 0), p(k + 0.5, r1).sub(p(k + 0.5, r0))); f.kit.quad(p(k, r0), p(k + 1, r0), p(k + 1, r0, 0), p(k, r0, 0), p(k + 0.5, r0).sub(p(k + 0.5, r1))); }
}

/** The first belfry, until the earthquake of 1755 had shaken it too much: lower and plainer, a row of small arches over a great clock, a tiled roof. */
function oldBelfry(kit: MeshKit, detail: Detail) {
  const [x, z] = C, y0 = TOP - 0.4, eaves = 29.2, ridge = 31.6;
  for (const [i, { f }] of boxFaces(kit, x - H, z - H, x + H, z + H).entries()) {
    const row = Array.from({ length: 5 }, (_, k) => hole((k - 2) * 1.62, 0.8, 26.1, 28.2));
    kit.material = 'stoneOld';
    if (detail) f.panel(-H, H, y0, eaves, 0); else f.wall(-H, H, y0, eaves, row, 6, { depth: 0.8, reveal: 'stoneDark', back: 'dark' });
    if (detail === 1) { kit.material = 'dark'; for (const o of row) f.fill(o, 0.05, 4); }
    if (detail === 2) { kit.material = 'dark'; f.panel(-3.4, 3.4, 26.4, 27.8, 0.05); }
    // (Baldi drew one side with the clock; that it had one to the south and one to the river is a guess)
    if (i === 0 || i === 3) { kit.material = 'stone'; disc(f, 0, 23, 1.75, 0.05, detail); kit.material = 'white'; disc(f, 0, 23, 1.5, 0.1, detail); kit.material = 'iron'; if (detail < 2) { f.panel(-0.06, 0.06, 23, 24.2, 0.14); f.panel(0, 0.85, 22.94, 23.06, 0.14); } }
    string(f, -H, H, 25.4, detail, { m: 'stone' }); string(f, -H, H, eaves - 0.3, detail, { m: 'stone', h: 0.3, d: 0.3 });
    if (detail === 2) continue;
    // the curled gable over the middle of each side
    kit.material = 'stone'; const c = archCurve(1.05, 1.05, detail ? 4 : 8), at = (k: number, d: number) => f.at(c[k][0], eaves + 1.1 + c[k][1], d);
    for (const [d, s] of [[0.1, 1], [-0.5, -1]] as const) { const o = f.out.clone().multiplyScalar(s); kit.quad(f.at(-1.5, eaves, d), f.at(1.5, eaves, d), f.at(1.05, eaves + 1.1, d), f.at(-1.05, eaves + 1.1, d), o); for (let k = 1; k < c.length - 1; k++) kit.tri(at(0, d), at(k, d), at(k + 1, d), o); }
    const line = [[-1.5, eaves], [-1.05, eaves + 1.1], ...c.map(([u, y]) => [u, eaves + 1.1 + y]).slice(1), [1.5, eaves]];
    for (let k = 0; k < line.length - 1; k++) { const [p, q] = [line[k], line[k + 1]]; kit.quad(f.at(p[0], p[1], 0.1), f.at(q[0], q[1], 0.1), f.at(q[0], q[1], -0.5), f.at(p[0], p[1], -0.5), f.at(p[1] - q[1], q[0] - p[0], 0).sub(f.at(0, 0, 0))); }
    kit.material = 'dark'; f.fill(hole(0, 0.6, eaves + 0.6, eaves + 1.6), 0.14, 4);
  }
  kit.material = 'tile'; const e = H + 0.45, y = eaves - 0.02, c = [v3(x - e, y, z - e), v3(x + e, y, z - e), v3(x + e, y, z + e), v3(x - e, y, z + e)], a = v3(x - 1.3, ridge, z), b = v3(x + 1.3, ridge, z);
  kit.quad(c[0], c[1], b, a, v3(0, 1, -1)); kit.quad(c[3], c[2], b, a, v3(0, 1, 1)); kit.tri(c[0], c[3], a, v3(-1, 1, 0)); kit.tri(c[1], c[2], b, v3(1, 1, 0));
  if (detail < 2) { kit.material = 'stoneOld'; kit.quad(c[0], c[1], c[2], c[3], DOWN); kit.material = 'stone'; turned(kit, x, z, [[0.22, ridge - 0.2], [0.42, ridge + 0.25], [0.42, ridge + 0.55], [0.1, ridge + 0.9], [0.05, ridge + 3.4], [0, ridge + 3.5]], detail ? 4 : 8); }
}

/** A bell tower of the 12th century standing alone, for any size: rough walls with a slit or two, an arch in every side of its top for the bells, a low tiled roof. That of Santa Cruz is without bells from about 1540. */
export const bellTower: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, b = [-w / 2, -d, w / 2, 0] as const, top = h - w * 0.3, stage = top - Math.max(3.4, h * 0.2);
  kit.material = 'rough'; towerBox(kit, b, under(ground, b), stage, detail, { teeth: null, breast: 0, oneDoor: it.look?.door === 'front', open: [[hole(0, 1.2, 0.2, 2.6)], [hole(0, 0.4, stage * 0.55, stage * 0.55 + 1.3)]] });
  kit.material = 'rough'; bellStage(kit, b, stage, top, detail, { arches: w > 5 ? 2 : 1, w: 1.1, wall: 'rough', bells: !(it.id === 'santa-cruz-bells-jewry' && year >= 1540) }); kit.material = 'tileOld'; pyramid(kit, b, top, h, 0.35, detail);
};
