// Rua João de Deus, 2026 only (ticket 611): plans of the survey cut into volumes, roofs fitted to the laser of 2024 (DGT).
// Openings and relief are in lib/town/deus611.ts, off Street View of June 2026. Dossier: dossiers/today/rua-joao-de-deus
const PLAIN = { frame: 'white', pane: 'casement', bare: true, ground: 'w', plinthHeight: .3, roof: 'eaves' };
export const cent = v => Math.round(v * 1000) / 1000;
/** Metres along a wall and into the house. */
export const frame = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [t[1], -t[0]];
  return { l, t, m, p: (u, v) => [cent(a[0] + t[0] * u + m[0] * v), cent(a[1] + t[1] * u + m[1] * v)] }; };
/** A plane fitted from the corner `from`, written from the corner `to`. */
export const moved = ([a, b, h], from, to) => [a, b, cent(h + a * (to[0] - from[0]) + b * (to[1] - from[1]))];
/** Caps turn the way of the house plans. */
export const turned = r => r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0) > 0 ? [...r].reverse() : r;
export const box = (f, u0, u1, v0, v1) => turned([f.p(u0, v0), f.p(u1, v0), f.p(u1, v1), f.p(u0, v1)]);
/** A dormer with a gable, its corners from the right of the front round the back: its middle and width along the wall, its front and its depth, height of its sides and of the gable. */
export const dormer = (f, u, wide, v0, v1, y, gable) => ({ ring: [f.p(u + wide / 2, v0), f.p(u + wide / 2, v1), f.p(u - wide / 2, v1), f.p(u - wide / 2, v0)], plane: [0, 0, y], dormer: true, tiled: true, gable });
export const chimney = (f, u0, u1, v0, v1, y) => ({ ring: box(f, u0, u1, v0, v1), plane: [0, 0, y], chimney: true });
export const part = (ring, edges, base, storeys, ridge, planes, more = {}) => ({ ring, edges, base, storeys, eaves: cent(base + storeys.reduce((s, v) => s + v, 0)), ridge, planes, groups: [planes.map((_, i) => i)], ...more });

/** Left corner of each front on the map, and the number of its corners: a later survey is never overwritten. */
const mapped = { 3784: [670.1, -218.7, 6], 3928: [674.6, -195.9, 4], 1922: [678.3, -210, 4], 3567: [681.2, -188.8, 6], 4249: [701.6, -220.5, 4], 4041: [691.1, -194.9, 4], 4230: [713, -200.9, 4], 2517: [677.8, -160.7, 8], 2708: [697, -187.7, 10] };

/** The corner of nº 16 is round: five walls of one arc in place of the two chamfers of the map. The second and the last are as wide as the two windows in it. */
const ROUND = [0, .65, 1.9, 3.03, 4.15, 5.4].map(s => s / 5.4);
function rounded(v) {
  const [a, b] = [v[3], v[4]], [c, d] = [v[0], v[1]], f = frame(a, b), g = frame(c, d), det = f.t[0] * g.t[1] - f.t[1] * g.t[0];
  const s = ((c[0] - a[0]) * g.t[1] - (c[1] - a[1]) * g.t[0]) / det, top = [a[0] + f.t[0] * s, a[1] + f.t[1] * s], T = 4;
  const from = [top[0] - f.t[0] * T, top[1] - f.t[1] * T], turn = Math.acos(f.t[0] * g.t[0] + f.t[1] * g.t[1]), R = T / Math.tan(turn / 2), o = [from[0] + f.m[0] * R, from[1] + f.m[1] * R];
  const q = [from[0] - o[0], from[1] - o[1]], way = Math.sign(det), arc = ROUND.map(s => { const k = way * turn * s, cs = Math.cos(k), sn = Math.sin(k); return [cent(o[0] + q[0] * cs - q[1] * sn), cent(o[1] + q[0] * sn + q[1] * cs)]; });
  return [arc[5], v[1], v[2], v[3], ...arc.slice(0, 5)];
}

const HOUSES = {
  3784: v => { const r = rounded(v), f = frame(r[0], r[1]), n = frame(r[3], r[4]), e = frame(r[1], r[2]),
      // the eaves run level round the corner, so each wall has a slope square to it: foot of the slope and its pitch
      slope = (foot, pitch) => (p, i) => { const { m } = frame(p, r[(i + 1) % r.length]); return [cent(m[0] * pitch), cent(m[1] * pitch), cent(foot - pitch * (m[0] * (p[0] - r[0][0]) + m[1] * (p[1] - r[0][1])))]; };
    return { ring: r, wall: 'white', floors: 2, parts: [part(r, r.map((_, i) => i), 89.34, [2.35, 5.71], 100.6, r.map((p, i) => slope(...i === 1 ? [97.4, .65] : i === 2 ? [97.8, .7] : [97.4, .6])(p, i)),
      // the third one is known from the laser only
      { caps: [dormer(f, 2.67, 1.2, .3, 3, 98.85, .65), dormer(n, 4.6, 1.8, .3, 3, 98.75, .8), dormer(e, 4.3, 1.9, .5, 3, 99.05, .65)] })] }; },
  3928: v => ({ wall: 'limeCream', floors: 4, parts: [part(v, [0, 1, 2, 3], 86.7, [3.05, 3.2, 3.2, 3.23], 102.76, [[-.3715, .1821, 99.38], [.4159, -.208, 106.52]])] }),
  1922: v => { const f = frame(v[0], v[1]), s = frame(v[3], v[0]);
    return { wall: 'white', floors: 4, parts: [part(v, [0, 1, 2, 3], 86.3, [2.7, 2.8, 2.7, 2.51], 100.9, [[-.3571, .1599, 104.27], [.2795, -.2337, 97.94]], { caps: [chimney(f, 6.7, 8.4, 1.6, 3.1, 101.35), chimney(s, 5.03, 5.77, .02, .76, 101.75)] })] }; },
  3567: v => { const f = frame(v[0], v[1]), a = .485;
    return { wall: 'limeDamask', floors: 2, parts: [part(v, [0, 1, 2, 3, 4, 5], 85.7, [4.7, 5.75], 99.2, [[cent(f.m[0] * a), cent(f.m[1] * a), 96.06], [.3492, -.2377, 102.38]], { caps: [1.95, 4.95, 7.9].map(u => dormer(f, u, 1.7, .5, 4.4, 97.5, .7)) })] }; },
  4249: v => ({ wall: 'limeOld', floors: 1, parts: [part(v, [0, 1, 2, 3], 87.05, [2.35], 90.25, [[.1384, -.039, 89.37]])] }),
  4041: v => { const f = frame(v[0], v[1]);
    return { wall: 'white', floors: 2, parts: [part(v, [0, 1, 2, 3], 85.2, [3.85, 4.6], 96.14, [[-.4059, .3453, 98.37], [.4215, -.359, 93.81]],
      { caps: [dormer(f, 4.8, 1.7, .45, 3.2, 95.05, .7), chimney(f, .3, 1, 5.5, 6.2, 96.1), chimney(f, 4.6, 5.3, 7.8, 8.5, 95.5), chimney(f, 8.3, 9, 5.3, 6, 96.3)] })] }; },
  // the strip of 2.3 m along its east side is open ground in the laser
  4230: v => { const cut = (p, q, by) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [cent(p[0] + (q[0] - p[0]) * by / l), cent(p[1] + (q[1] - p[1]) * by / l)]; };
    const r = [cut(v[0], v[1], 2.3), v[1], v[2], cut(v[3], v[2], 2.3)];
    return { ring: r, wall: 'limeOld', floors: 1, parts: [part(r, [0, 1, 2, 3], 85.93, [2.45], 90.2, [[-.2078, -.2915, 92.05], [.2149, .2651, 88.47]].map(p => moved(p, v[0], r[0])), { finish: 'slate' })] }; },
  2517: v => { const s = frame(v[7], v[0]), main = [v[0], v[1], v[2], v[5], v[6], v[7]], low = [v[2], v[3], v[4], v[5]];
    return { wall: 'limeCream', floors: 3, parts: [part(main, [0, 1, -1, 5, 6, 7], 82.02, [1.58, 3.1, 4.95], 95.8, [[-.4955, .2323, 91.66], [-.2471, -.5093, 91.67], [.6984, -.2886, 101.78], [.1193, .4755, 98.44]], { caps: [dormer(s, 6.2, 1.8, .9, 3.6, 93.7, .6)] }),
      part(low, [2, 3, 4, -1], 82.02, [1.58, 3.1, 4.2], 91.1, [[0, 0, 90.9]])] }; },
  // the old house, its glazed porch and the terrace on a low wing that runs to the street
  2708: v => { const f = frame(v[0], v[1]), out = ([x, z]) => [cent(x + f.t[0] * 1.9), cent(z + f.t[1] * 1.9)], a = out(v[2]), b = out(v[7]);
    const cross = [[.55, 90.69], [-.55, 95.91]].map(([k, y]) => [cent(f.t[0] * k), cent(f.t[1] * k), y]);
    return { wall: 'limeButter', floors: 2, parts: [
      part([v[0], v[1], v[2], v[7], v[8], v[9]], [0, 1, -1, 7, 8, 9], 84.5, [4, 2.7], 93.7, [[-.4516, .3737, 96.24], [.385, -.3365, 91.2], ...cross], { groups: [[0, 1], [0, 2, 3]] }),
      part([v[2], a, b, v[7]], [2, -1, 6, -1], 82.6, [2.65, 2.9], 88.8, [[cent(-f.t[0] * .35), cent(-f.t[1] * .35), 88.8]], { finish: 'slate' }),
      part([a, v[3], v[4], v[5], v[6], b], [2, 3, 4, 5, 6, -1], 82.3, [2.95], 85.25, [[0, 0, 85.25]], { finish: 'gravel' })] }; },
};

export function deus611(plots) {
  // the survey begins each plan anywhere: it is turned to begin with the left corner of the front
  const from = no => plots[no].ring.findIndex(p => Math.hypot(p[0] - mapped[no][0], p[1] - mapped[no][1]) < .8);
  for (const [no, [, , n]] of Object.entries(mapped)) { const o = plots[no]; if (!o || o.front || o.seen || o.cleared || o.ring.length !== n || from(no) < 0) return; }
  for (const [no, make] of Object.entries(HOUSES)) { const o = plots[no], i = from(no), v = [...o.ring.slice(i), ...o.ring.slice(0, i)].map(p => [...p]), { ring = v, wall, floors, parts } = make(v);
    plots[no] = { ...o, ring, edge: 0, floors, sure: true, seen: { up: floors }, front: { from: 2026, ...PLAIN, wall, plinth: wall, storeyWeights: Array(floors).fill(1),
      profile: { eaves: Math.max(...parts.map(p => p.eaves)), ridge: Math.max(...parts.map(p => p.ridge)), fullDepth: true, parts } } }; }
}
