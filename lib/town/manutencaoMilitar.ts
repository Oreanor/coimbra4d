import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, thick, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House } from './city.ts';

/**
 * Manutenção Militar on Avenida Sá da Bandeira, built from 1899: its first front, one floor in the wings and two in the middle.
 * The front, the parapets and the brick stack: a postcard (delcampe-437178889) taken after 1919 and before the wings were raised;
 * the year of that is not known, so it is taken to have stood in 1934. Outline: town plans of 1919 and 1934, the same as today's.
 * Heights: the postcard, set to the width of the front and to the stack, whose place and top are today's by the laser.
 * Guesses: the right wing (like the left one, half hidden by a tram), the back, the colour. Lettering and arms on the gables are left off.
 * Dossier: sites/coimbra-timeline/dossiers/1934/manutencao-militar-375.md
 */
const SEED = 1562149520;
export const isManutencaoOld = (h: House, year: number) => h.seed === SEED && h.outline?.length === 6 && h.outline[0][0] === 66.7 && year >= 1899 && year < 1945;

const UP = v3(0, 1, 0);
/** Metres along the front from its western corner: the two joints of the middle part. */
const A = 11.65, B = 22.15, L = 33.1, FLOOR = 38.4, WING = 44.3, MID = 48, PLINTH = 38.15;
type Kind = 'wing' | 'gate' | 'low' | 'high' | 'door' | 'balcony' | 'side';
type Hole = readonly [u: number, kind: Kind];
const SIZE: Record<Kind, readonly [half: number, sill: number, spring: number, rise: number]> = {
  wing: [.52, 39.4, 42.1, .2], gate: [1.05, 38.3, 42, .32], low: [.5, 39.2, 41.7, .2], high: [.5, 44, 46.3, .2], door: [.72, 37.4, 41.9, .1], balcony: [.6, 43.6, 46.3, .2], side: [.75, 41, 42.3, .3],
};

export function manutencaoOld(kit: MeshKit, h: House, detail: Detail, ground?: Ground) {
  const [p0, p1, p2, p3, p4, p5] = h.outline!, x = (p1[0] - p0[0]) / L, z = (p1[1] - p0[1]) / L, wall = 'limeWarm', trim = 'white', n = detail ? 4 : 8;
  const at = (s: number, t: number): [number, number] => [p0[0] + s * x + t * z, p0[1] + s * z - t * x];
  const foot = Math.min(h.foot, ...h.outline!.map(([a, b]) => ground?.(a, b) ?? h.foot)) - .8;
  const run = (a: readonly number[], b: readonly number[]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l), l: l / 2 }; };
  const strip = (f: Facade, a: number, b: number, y0: number, y1: number, d: number, paint = trim, from = 0) => { kit.material = paint; if (from < 0) thick(f, a, b, y0, y1, from, d); else f.block(a, b, y0, y1, from, d); };
  const dress = (f: Facade, o: Opening, kind: Kind) => {
    const { u, half, y0, spring, rise } = o; kit.material = trim; f.surround(o, .2, .07, n);
    if (kind !== 'door' && kind !== 'gate' && kind !== 'balcony') f.block(u - half - .3, u + half + .3, y0 - .18, y0, 0, .16);
    if (kind === 'gate') f.block(u - .28, u + .28, spring + rise + .1, spring + rise + .42, 0, .14);
    if (detail) return;
    if (kind === 'door') { kit.material = 'door'; f.panel(u - half, u + half, y0, 41.1, -.18); return; }
    if (kind === 'gate') { // boards below, an iron lattice before the glass above
      kit.material = 'door'; f.panel(u - half, u + half, y0, y0 + 1.05, -.16); kit.material = 'iron';
      const w = 2 * half, lo = y0 + 1.05, m = 6, step = w / 3;
      for (let i = -m; i <= m; i++) for (const s of [-1, 1]) { // the diagonals, cut at the jambs
        const c = u + i * step / 2 * 2, from = Math.max(lo, lo + (s > 0 ? u - half - c : c - u - half)), to = Math.min(spring, lo + (s > 0 ? u + half - c : c - u + half));
        if (to - from > .2) kit.beam(f.at(c + s * (from - lo), from, -.12), f.at(c + s * (to - lo), to, -.12), .035, .03, f.out, [false, false]);
      }
      return;
    }
    kit.material = 'white'; const bar = (a: number, b: number, c: number, d: number) => f.block(a, b, c, d, -.22, -.15), light = spring - (spring - y0) * .25;
    for (const k of [-1, 1]) bar(u + k * (half - .04) - .04, u + k * (half - .04) + .04, y0, spring); bar(u - .05, u + .05, y0, spring); for (const y of [y0 + .05, light, spring]) bar(u - half, u + half, y - .05, y + .05);
  };
  const face = (f: Facade, l: number, y0: number, y1: number, row: Hole[]) => {
    const holes = [...row].sort((a, b) => a[0] - b[0]), list = holes.map(([u, k]): Opening => { const [half, sill, spring, rise] = SIZE[k]; return { u, half, y0: sill, spring, rise }; }); kit.material = wall;
    if (detail === 2) { f.panel(-l, l, y0, y1, 0); list.forEach((o, i) => { kit.material = holes[i][1] === 'door' ? 'door' : 'glass'; f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise * .6, .03); }); return; }
    f.wall(-l, l, y0, y1, list, n, { depth: .26, reveal: trim, back: 'glass' }); list.forEach((o, i) => dress(f, o, holes[i][1]));
  };
  /** Cornice, row of small brackets, parapet with its back. */
  const crest = (f: Facade, l: number, y: number, rail: number, teeth = false) => {
    strip(f, -l, l, y, y + rail, 0, wall, -.35); if (detail === 2) return;
    strip(f, -l - .18, l + .18, y - .32, y - .12, .2); strip(f, -l - .38, l + .38, y - .12, y + .06, .4); strip(f, -l - .06, l + .06, y + rail, y + rail + .14, .08, trim, -.43);
    if (teeth && !detail) for (let i = 0, m = Math.round(l * 2 / .55); i < m; i++) { const u = -l + (i + .5) * 2 * l / m; strip(f, u - .11, u + .11, y - .62, y - .32, .14, wall); }
  };
  /** A gable with hollow sides under a flat arch: half widths at foot and neck, heights. */
  const gable = (f: Facade, y: number, foot0: number, neck: number, high: number, rise: number, peak = false) => {
    const m = detail === 2 ? 2 : detail ? 4 : 8, line: [number, number][] = [];
    for (let i = 0; i <= m; i++) { const w = i / m * Math.PI / 2; line.push([neck + (foot0 - neck) * (1 - Math.sin(w)), y + high * .62 * (1 - Math.cos(w))]); }
    line.push([neck, y + high]); for (let i = 1; i <= m; i++) { const w = i / m; line.push([neck * (1 - w), y + high + rise * (peak ? w : 1 - (1 - w) ** 2)]); }
    const side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, c] = line[i], [b, d] = line[i + 1]; kit.material = wall;
      if (d > c) for (const [q, out] of [[.06, f.out], [-.35, f.out.clone().negate()]] as const) kit.quad(f.at(-a, c, q), f.at(a, c, q), f.at(b, d, q), f.at(-b, d, q), out);
      kit.material = trim; for (const s of [-1, 1]) kit.quad(f.at(s * a, c, .1), f.at(s * b, d, .1), f.at(s * b, d, -.39), f.at(s * a, c, -.39), side.clone().multiplyScalar(s * (d - c)).add(v3(0, a - b, 0)));
    }
    if (detail < 2) { // the raised frame of the panel, empty
      const lo = y + .75, hi = y + high - .1, w = neck - .55; for (const s of [-1, 1]) strip(f, s * w - .06, s * w + .06, lo, hi, .13); strip(f, -w, w, lo - .06, lo + .06, .13); strip(f, -w, w, hi - .06, hi + .06, .13);
      if (!detail) for (let i = 0; i < 12; i++) { const q = (k: number) => f.at(neck * (k / 6 - 1), y + high + rise * (peak ? 1 - Math.abs(k / 6 - 1) : 1 - (k / 6 - 1) ** 2), .1); kit.beam(q(i), q(i + 1), .16, .34, f.out, [true, true]); }
    }
  };
  const joint = [at(A, 0), at(B, 0)], left = run(p0, joint[0]), mid = run(joint[0], joint[1]), right = run(joint[1], p1), k = 3.5;
  for (const q of [left, right]) { face(q.f, q.l, foot, WING, [[-k, 'wing'], [0, 'gate'], [k, 'wing']]); crest(q.f, q.l, WING, .85, true); gable(q.f, WING + .85, 3.5, 2.35, 2.3, .75); }
  const hi = run(joint[0], joint[1]);
  face(mid.f, mid.l, foot, 42.8, [[-3.3, 'low'], [0, 'door'], [3.3, 'low']]); face(hi.f, hi.l, 42.8, MID, [[-3.3, 'high'], [0, 'balcony'], [3.3, 'high']]); crest(hi.f, hi.l, MID, .85, true); gable(hi.f, MID + .85, 2.3, 1.25, 2.5, .8, true);
  if (detail < 2) {
    for (const q of [left, mid, right]) strip(q.f, -q.l, q.l, foot, PLINTH, .08, 'plaster');
    kit.material = 'door'; mid.f.panel(-.72, .72, 37.35, PLINTH, .1); kit.material = trim; for (const s of [-1, 1]) mid.f.block(s * .82 - .1, s * .82 + .1, 37.35, PLINTH, 0, .15);
    for (const [q, top, us] of [[left, WING, [-1, 1]], [right, WING, [1]], [mid, MID, [-1, 1]]] as const) for (const s of us) strip(q.f, s * (q.l - .32) - .3, s * (q.l - .32) + .3, PLINTH, top - .3, .12);
    strip(mid.f, -1.5, 1.5, 43.3, 43.5, .75); for (const s of [-1, 1]) strip(mid.f, s * 1.1 - .12, s * 1.1 + .12, 42.7, 43.3, .5);
    kit.material = 'iron'; for (const y of [43.6, 44.45]) mid.f.block(-1.45, 1.45, y, y + .05, .66, .71); if (!detail) for (let i = 0; i <= 22; i++) { const u = -1.42 + i * 2.84 / 22; mid.f.block(u - .012, u + .012, 43.5, 44.45, .67, .7); }
    for (const s of [-1, 1]) for (const y of [43.6, 44.45]) mid.f.block(s * 1.43 - .02, s * 1.43 + .02, y, y + .05, 0, .7);
  }
  // Sides, back, and what of the middle part stands over the wings
  const deep = 14.2, j2 = [at(A, deep), at(B, deep)];
  const around: [readonly number[], readonly number[], Hole[]][] = [[p1, p2, [[5.5, 'side'], [-1, 'side']]], [p2, p3, []], [p3, p4, []], [p4, p5, []], [p5, p0, [[9.3, 'side'], [3.5, 'side']]]];
  for (const [a, b, holes] of around) { const q = run(a, b); face(q.f, q.l, foot, WING, holes); crest(q.f, q.l, WING, .85); }
  for (const [a, b] of [[joint[1], j2[1]], [j2[1], j2[0]], [j2[0], joint[0]]]) { const q = run(a, b); kit.material = wall; q.f.panel(-q.l, q.l, WING - .2, MID, 0); crest(q.f, q.l, MID, .85); }
  // Roofs behind the parapets: flat leads, a low hip over each wing and one over the middle
  const roof = (c: [number, number][], y: number, top: number) => {
    const e = c.map(([a, b]) => v3(a, y, b)), w = Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) / 2, l = Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]), a = e[0].clone().lerp(e[1], .5), b = e[3].clone().lerp(e[2], .5), t = Math.min(.45, w / l);
    const r0 = a.clone().lerp(b, t).setY(top), r1 = b.clone().lerp(a, t).setY(top); kit.material = 'tileOld'; kit.tri(e[0], e[1], r0, UP); kit.quad(e[1], e[2], r1, r0, UP); kit.tri(e[2], e[3], r1, UP); kit.quad(e[3], e[0], r0, r1, UP);
    if (!detail) { kit.material = 'tile'; for (const [q, r] of [[r0, r1], [e[0], r0], [e[1], r0], [e[2], r1], [e[3], r1]]) kit.beam(q, r, .22, .1, UP, [true, true]); }
  };
  const y = WING + .02; kit.material = 'slate'; const flat = (c: readonly (readonly number[])[]) => { for (let i = 1; i + 1 < c.length; i++) kit.tri(v3(c[0][0], y, c[0][1]), v3(c[i][0], y, c[i][1]), v3(c[i + 1][0], y, c[i + 1][1]), UP); };
  flat([p0, p1, p2, p3]); flat([p0, p3, p4, p5]);
  roof([at(.8, .8), at(A - .3, .8), at(A - .3, 18), at(.8, 18)], y + .02, 46.3); roof([at(B + .3, .8), at(L - .8, .8), at(L - .8, 17.6), at(B + .3, 17.6)], y + .02, 46.3); roof([at(A + .4, .4), at(B - .4, .4), at(B - .4, deep - .4), at(A + .4, deep - .4)], MID + .02, 49.8);
  // The stack of brick with its stepped head, where today's stands
  const [cx, cz] = [69.19, -307.05], box = (r: number, y0: number, y1: number, paint: string) => { kit.material = paint; const c = [[-r, r], [r, r], [r, -r], [-r, -r]]; kit.loft(c.map(([a, b]) => v3(cx + a, y0, cz + b)), c.map(([a, b]) => v3(cx + a, y1, cz + b)), [false, true]); };
  box(.85, WING, 46.2, trim); box(.62, 46.2, detail < 2 ? 55.4 : 56.95, 'brick'); if (detail < 2) { box(.74, 55.4, 55.7, 'brick'); box(.62, 55.7, 56.2, 'brick'); box(.78, 56.2, 56.55, 'brick'); box(.68, 56.55, 56.95, 'brick'); }
}
