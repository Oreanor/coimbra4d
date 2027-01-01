// Largo da Conchada and Rua Rego do Bonfim, 2026 only (ticket 588): plans of the survey cut into volumes, heights by the laser of 2024 (DGT).
// Openings and relief are in lib/town/conchada588Fronts.ts, off Street View of 2023 and 2026. Dossier: dossiers/today/largo-da-conchada/588
import { fitted, hips, level, part, plant, whole } from './santana605.mjs';

/** The transformer house, the blind box beside it and the garage that carries the terrace of no. 3937. */
const FLATS = { 5313: [[-234.7, -651], 82.15, 'white'], 7032: [[-231.5, -657.4], 82, 'limeMint'], 7955: [[-232.4, -589.9], 85.9, 'white'] };
const on = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
/** The point `u` along the wall p-q and `d` metres in from it. */
const at = (p, q, u, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = on(p, q, u); return [c[0] + (q[1] - p[1]) * d / l, c[1] - (q[0] - p[0]) * d / l]; };
/** A rectangle on the roof behind the wall p-q. */
const box = (p, q, u0, u1, d0, d1) => [at(p, q, u0, d0), at(p, q, u1, d0), at(p, q, u1, d1), at(p, q, u0, d1)];
const INNER = [-1, -1, -1, -1];
/** The points of a round corner from `p` to `q`, between the wall that comes from `a` and the one that goes to `b`; the survey has only its chord. */
const round = (a, p, q, b, shares) => {
  const way = (s, t) => Math.atan2(t[1] - s[1], t[0] - s[0]), h = way(a, p), turn = Math.atan2(Math.sin(way(q, b) - h), Math.cos(way(q, b) - h)), r = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 / Math.sin(Math.abs(turn) / 2), out = []; let at0 = p, done = 0;
  for (const s of shares.slice(0, -1)) { const d = h + turn * (done + s / 2), c = 2 * r * Math.sin(Math.abs(turn) * s / 2); at0 = [at0[0] + Math.cos(d) * c, at0[1] + Math.sin(d) * c]; out.push(at0); done += s; }
  return out; };
const WINGS = {
  // black and white, round to the square, its roof cut off short of a flat strip at the back
  1834: { first: [-238.8, -601.3], floors: 3, wall: 'white', eaves: 92.3, ridge: 95.5, plan: ([a, b, c, d, e]) => [a, b, ...round(a, b, c, d, [.3, .3, .4]), c, d, e],
    parts: v => { const s = [at(v[5], v[6], 11, 1.9), at(v[5], v[6], 0, 1.9)];
      return [{ ...part(v, v.map((_, i) => i), 82.1, [3.45, 3.4, 3.35], 95.5, hips([0, 92.35, .46], [2, 92.35, .46], [4, 92.3, .5], [6, 92.35, .53], [s[1], s[0], 92.3, 9], 95.4, 92.2)), groups: [[0, 1, 2, 3, 4, 5], [6]] },
        part(box(v[6], v[0], 11.4, 14.9, .5, 3.6), INNER, 92, [1.9], 94.6, hips([0, 94, .16])), part(box(v[6], v[0], 2, 4.7, .5, 3.9), INNER, 92, [3], 95.7, hips([0, 95.1, .17]))]; } },
  // white, with three narrow windows to a storey on its round corner
  2574: { first: [-232.4, -619.5], floors: 3, wall: 'white', eaves: 92.1, ridge: 94.4, plan: v => [...v, ...round(v[7], v[8], v[0], v[1], [1 / 3, 1 / 3, 1 / 3])],
    parts: whole(82.3, [3.3, 3.35, 3.15], 94.4, fitted([-0.078, 0.213, 94.00], [0.336, -0.275, 92.48], [-0.212, 0.152, 95.31], [-0.237, -0.251, 96.82])) },
  // grey, tiles over the middle and grey sheets over the back and the right corner; the laser has its blind wall .7 m out from the plan
  1806: { first: [-219.7, -606.3], floors: 3, wall: 'limeSmoke', eaves: 93.5, ridge: 96.8,
    plan: v => { const k = on(v[1], v[0], 3.68), d = [k[0] - v[0][0], k[1] - v[0][1]]; return [k, ...v.slice(1, 9), [v[9][0] + d[0], v[9][1] + d[1]]]; },
    parts: v => { const b = on(v[9], v[0], 2.8), c = on(v[8], v[7], 2.8), k = on(c, b, 1.2), up = [3.85, 3.1, 3.5];
      return [part([v[0], v[1], v[2], v[3], v[4], k, b], [0, 1, 2, 3, -1, -1, -1], 83.1, up, 96.8, hips([0, 93.6, .5], [2, 93.5, .515], [v[9], v[0], 93.6, .45], [v[8], v[9], 93.3, .353], [v[5], v[6], 92.4, .43], 96.7)),
        part([v[4], v[5], v[6], v[7], c, k], [4, 5, 6, 7, -1, -1], 83.1, up, 94.9, hips([0, 93.4, .22], [1, 93.4, .22]), 'sheetGrey'), part([b, k, c, v[8], v[9]], [-1, -1, -1, 8, 9], 83.1, up, 94.4, hips([3, 93.45, .22]), 'sheetGrey')]; } },
  // olive over a stone ground floor, a wide dormer to the street, a terrace at the back
  3937: { first: [-230.6, -581.2], floors: 3, wall: 'limeTan', eaves: 92.4, ridge: 95,
    parts: v => [part(v, v.map((_, i) => i), 83.1, [2.75, 2.75, 3.8], 95, hips([0, 92.35, .4], [1, 92.25, .51], [7, 93.3, .3], [4, 92.5, .42], 94.9)), part(box(v[0], v[1], 2.4, 5.8, .7, 4), INNER, 92, [1.7], 94.2, hips([0, 93.7, .13]))] },
  // pink, behind the square: the wall to the west stands back behind a gallery that the front draws
  3144: { first: [-260.3, -571.6], floors: 2, wall: 'limeBlush', eaves: 85.2, ridge: 88.2, plan: ([a, b, c, d]) => [a, b, on(c, b, 1.3), on(d, a, 1.3)],
    parts: v => whole(79.4, [2.95, 2.85], 88.2, hips([0, 85.3, .5], [1, 85.1, .5], [on(v[2], v[1], -1.3), on(v[3], v[0], -1.3), 85.3, .46], [3, 85.5, .36], 88.1))(v) },
  6992: { first: [-253.9, -576.2], floors: 2, wall: 'limeBlush', eaves: 86.1, ridge: 87.7, parts: whole(80.8, [2.6, 2.6], 87.7, r => [[.187, .165, 87.81 + .187 * (r[0][0] + 246.6) + .165 * (r[0][1] + 577.6)]]) },
};

export const conchada588 = plots => { plant(plots, { FLATS, WINGS });
  // the garage beside no. 3937 covers its ground floor only: the wall over the terrace has windows
  const f = plots[3937]?.front; if (f?.from === 2026 && f.profile?.parts) f.end = 'right'; };
