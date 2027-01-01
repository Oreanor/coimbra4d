// Rua Guerra Junqueiro, second part, 2026 only (ticket 543): plans of the survey cut into volumes, roofs fitted to the laser of 2024 (DGT).
// Houses with a garden before them keep the wall of the plan: without a front of their own the builder moves it up to three metres to the pavement.
// Openings and relief: lib/town/junqueiroWalls.ts, off Street View of June 2026. Dossier: dossiers/today/rua-guerra-junqueiro/parte-2-543.md
import { cent, chimney, frame, moved, part } from './deus611.mjs';

const PLAIN = { frame: 'white', pane: 'casement', bare: true, ground: 'w', plinthHeight: .3, roof: 'eaves' };
/** Left corner of each front on the map, and the number of its corners: a later survey is never overwritten. */
const mapped = { 2441: [20.2, -424.8, 4], 3153: [8.8, -427.1, 4], 2438: [-7.6, -430.3, 4], 1339: [-31.3, -434.8, 12], 2221: [-132.1, -490, 6], 2958: [-124.4, -484.5, 4], 2232: [-86, -468.1, 4], 3463: [-4.9, -442.1, 8],
  4552: [8.4, -439.4, 8], 2992: [-32.2, -447.6, 4], 3077: [53, -422.1, 4], 3047: [-113.4, -471.3, 6], 3360: [-123, -475, 6], 1841: [-168.1, -500, 4], 1703: [-154.1, -494.8, 4], 8268: [-110.2, -469, 4] };
const all = v => v.map((_, i) => i);
/** One volume on the whole plan, its roof fitted from the corner `from`. */
const whole = (wall, v, base, storeys, ridge, from, planes, more = {}) => ({ ring: v, wall, floors: storeys.length, parts: [part(v, all(v), base, storeys, ridge, planes.map(p => moved(p, from, v[0])), more)] });
/** The side of a plan from the front to the back moved out along the front. */
const wider = (v, by) => { const f = frame(v[0], v[1]), out = p => [cent(p[0] + f.t[0] * by), cent(p[1] + f.t[1] * by)]; return [v[0], out(v[1]), out(v[2]), v[3]]; };

/** A flat-topped front with the last storey set back `by` behind it, as the laser has nº 91 and nº 134. Edges: front, right side twice, back, left side twice. */
const setBack = (wall, v, by, base, storeys, top, ridge, planes) => { const on = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [cent(p[0] + (q[0] - p[0]) / l * by), cent(p[1] + (q[1] - p[1]) / l * by)]; }, R = on(v[1], v[2]), L = on(v[0], v[3]), low = base + storeys.reduce((a, b) => a + b, 0);
  return { ring: [v[0], v[1], R, v[2], v[3], L], wall, floors: storeys.length, parts: [part([v[0], v[1], R, L], [0, 1, -1, 5], base, storeys, cent(low + .1), [[0, 0, cent(low - .1)]], { finish: 'gravel' }),
    part([L, R, v[2], v[3]], [-1, 2, 3, 4], base, [...storeys.slice(0, -1), cent(storeys.at(-1) + top - low)], ridge, planes.map(p => moved(p, v[0], L)))] }; };

const HOUSES = {
  2441: v => whole('limeBlush', v, 78.95, [3.2, 3.15, 3.15, 3.15, 3.6], 98.1, [19.34, -425.12], [[-.0881, .4654, 95.36], [.1195, -.4687, 100.94]]),
  3153: v => whole('limeButter', wider(v, .7), 80.05, [2.05, 3.2, 3.15, 3.15, 3.6], 98.1, [8.81, -426.95], [[-.0999, .4781, 95.41], [.0312, -.1959, 98.86]]),
  2438: v => whole('limeAsh', wider(v, 1.3), 79.15, [2.5, 3.15, 3.15, 3.15, 4.05], 98.2, [-7.77, -430.58], [[-.0846, .4268, 95.35], [.0839, -.3744, 99.94]]),
  // the villa: a house of two storeys, its low wing with the two porches, and the low rooms round the back
  1339: () => { const f = frame([-30.7, -437.5], [-40.3, -439.8]), q = f.p, from = q(1.3, 2.9), wing = q(10.2, 4.4);
    const r = [q(1, 2.9), q(9.9, 2.9), q(9.9, 4.4), q(20, 4.4), q(20, 15.7), q(20, 17.4), q(-1, 17.4), q(-1, 3.3), q(1, 3.3)], a = q(9.9, 15.7), b = q(1, 15.7);
    const low = [cent(-f.m[0] * .12), cent(-f.m[1] * .12)];
    return { ring: r, wall: 'limeIce', floors: 2, parts: [
      part([r[0], r[1], r[2], a, b, r[8]], [0, 1, -1, -1, -1, 8], 84.5, [4.15, 5.3], 96, [[-.0832, .471, 94.1], [.0627, -.4222, 99.07], [-.4796, -.0915, 93.32], [.545, .1203, 98.95]].map(p => moved(p, from, r[0]))),
      part([r[2], r[3], r[4], a], [2, 3, -1, -1], 84.5, [5.9], 93.3, [[-.1029, .5012, 90.39], [.0955, -.5254, 96.18], [.5371, .1082, 95.84]].map(p => moved(p, wing, r[2])), { caps: [chimney(f, 18.75, 19.35, 6.2, 6.8, 94.55)] }),
      part([r[4], r[5], r[6], r[7], r[8], b], [4, 5, 6, 7, -1, -1], 84.5, [4.5], 90.2, [[...low, 89.45]])] }; },
  2221: v => whole('yellow', v, 85, [3.3, 3.8, 4], 98.3, [-132.1, -490], [[-.1424, .3657, 101.69], [-.3553, -.1471, 98.07], [.1488, -.3773, 95.77], [.3774, .1303, 98.95]]),
  // the open terrace over the loggia is a lower volume on the right
  2958: v => { const f = frame(v[0], v[1]), a = f.p(7.2, 0), b = f.p(7.2, 2.6), c = f.p(f.l, 2.6);
    return { ring: [v[0], a, v[1], v[2], v[3]], wall: 'limeRaspberry', floors: 3, parts: [
      part([v[0], a, b, c, v[2], v[3]], [0, -1, -1, 2, 3, 4], 83.34, [3.75, 4.1, 4], 97.4, [[-.21, .482, 102.6], [-.5341, -.2011, 100.54], [-.1749, -.2605, 96.68], [.4566, .1507, 95.71]].map(p => moved(p, [-124.6, -484], v[0]))),
      part([a, v[1], c, b], [1, 2, -1, -1], 83.34, [3.75, 3.56], 90.8, [[0, 0, 90.65]], { finish: 'gravel' })] }; },
  2232: v => whole('rose', v, 86, [3.9, 3.75, 6.1], 101.8, [-86, -468.1], [[-.1667, .3095, 103.36], [.2363, -.4293, 99.53]]),
  // (an overhang no wider than the wall: nº 84 and nº 88 end in a parapet, without tiled eaves)
  // on the right the upper storey stands back behind a terrace over the two metal doors
  3463: v => { const f = frame(v[0], v[1]), a = f.p(7.8, 0), b = f.p(7.8, 2.4), c = f.p(f.l, 2.4), e = frame(v[1], v[2]), side = [cent(v[1][0] + e.t[0] * 2.4), cent(v[1][1] + e.t[1] * 2.4)];
    return { ring: [v[0], a, v[1], side, ...v.slice(2)], wall: 'limeCream', floors: 2, parts: [
      part([v[0], a, b, side, ...v.slice(2)], [0, -1, -1, 3, 4, 5, 6, 7, 8, 9], 83.85, [4.5, 4.3], 94.4, [[-.0737, .4207, 96.03], [-.02, -.15, 93.1]], { overhang: [v[0], a] }),
      part([a, v[1], side, b], [1, 2, -1, -1], 83.85, [4.5], 88.5, [[0, 0, 88.35]], { finish: 'gravel' })] }; },
  4552: v => whole('limeIce', v, 83.9, [3.6, 3.3, 3.8], 96.3, [8.3, -438.9], [[-.1536, .3162, 98.01], [.1376, -.574, 94.22], [-.1372, -.2794, 95.88]]),
  // on the right the stair stands under an open terrace with a pergola, four metres deep
  2992: v => { const f = frame(v[0], v[1]), a = f.p(13.9, 0), b = f.p(13.9, 4.3), e = frame(v[1], v[2]), side = [cent(v[1][0] + e.t[0] * 4.3), cent(v[1][1] + e.t[1] * 4.3)], storeys = [4.05, 3.45, 3.3];
    return { ring: [v[0], a, v[1], side, v[2], v[3]], wall: 'limeTan', floors: 3, parts: [
      part([v[0], a, b, side, v[2], v[3]], [0, -1, -1, 3, 4, 5], 84.5, storeys, 98.6, [[-.1092, .5896, 101.63], [-.5077, -.1691, 103.33], [.1302, -.6179, 95.85], [.5453, .0898, 96.31]].map(p => moved(p, [-32.2, -447.4], v[0])), { overhang: [v[0], a] }),
      part([a, v[1], side, b], [1, 2, -1, -1], 84.5, [4.05, 3.65], 92.3, [[0, 0, 92.1]], { finish: 'gravel' })] }; },
  3077: v => whole('white', v, 82.3, [6.2, 3.8], 94.5, [53, -422.1], [[-.0891, .4436, 92.37], [.0383, -.3927, 96.04]]),
  // on the left the gate stands under an open terrace: the house itself begins behind it and beside it
  3047: v => { const f = frame(v[0], v[1]), a = f.p(3.1, 0), b = f.p(3.1, 2.8), left = f.p(0, 2.8), from = [-113.4, -471.3];
    return { ring: [v[0], a, ...v.slice(1), left], wall: 'limeButter', floors: 3, parts: [
      part([a, ...v.slice(1), left, b], [1, 2, 3, 4, 5, 6, -1, -1], 82.6, [4.05, 2.85, 4.5], 96.3, [[-.0397, .4963, 95.3], [-.3873, .1494, 93], [.0932, -.0454, 96.95], [.4227, .2176, 99.49]].map(p => moved(p, from, a))),
      part([v[0], a, b, left], [0, -1, -1, 7], 82.6, [5.1], 87.8, [[0, 0, 87.6]], { finish: 'gravel' })] }; },
  3360: v => whole('mosaicUmber', v, 82, [5.3, 4.3], 94.3, [-123, -475], [[-.2548, .5003, 91.43], [-.5891, -.2403, 91.14], [.207, -.5426, 98.21], [.4304, .2282, 96.27]]),
  1841: v => setBack('azulejoWhite', v, 1.25, 80.6, [3.85, 2.95, 2.95, 4.35], 97.25, 99.9, [[.1145, -.3155, 97.08], [-.1119, .3075, 102.08]]),
  1703: v => setBack('panelBrown', v, 1.25, 81.3, [4.35, 2.85, 2.86, 2.84], 96.9, 99.8, [[-.1247, .3312, 102.67], [.1328, -.3396, 96.46]]),
  // the garage of nº 99, under a terrace
  8268: v => whole('limeCream', v, 84, [2.5], 86.7, v[0], [[0, 0, 86.5]], { finish: 'gravel' }),
};

export function junqueiro543(plots) {
  // the survey begins each plan anywhere: it is turned to begin with the left corner of the front
  const from = no => plots[no].ring.findIndex(p => Math.hypot(p[0] - mapped[no][0], p[1] - mapped[no][1]) < .3);
  for (const [no, [, , n]] of Object.entries(mapped)) { const o = plots[no]; if (!o || o.front || o.seen || o.cleared || o.ring.length !== n || from(no) < 0) return; }
  for (const [no, make] of Object.entries(HOUSES)) { const o = plots[no], i = from(no), v = [...o.ring.slice(i), ...o.ring.slice(0, i)].map(p => [...p]), { ring, wall, floors, parts } = make(v);
    plots[no] = { ...o, ring, edge: 0, floors, sure: true, seen: { up: floors }, front: { from: 2026, ...PLAIN, wall, plinth: wall, storeyWeights: Array(floors).fill(1),
      profile: { eaves: Math.max(...parts.map(p => p.eaves)), ridge: Math.max(...parts.map(p => p.ridge)), fullDepth: true, parts } } }; }
}
