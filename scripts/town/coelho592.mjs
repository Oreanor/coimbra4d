// Rua Coelho da Rocha, second part, the western row, 2026 only (ticket 592): plans of the survey cut into volumes, roofs fitted to the laser of 2024 (DGT).
// A garden lies before each house: without a front of its own the builder moves the wall up to three metres to the pavement.
// Openings and relief: lib/town/coelho592Walls.ts, off Street View of June 2026. Dossier: dossiers/today/coelho-da-rocha/README.md
import { cent, chimney, frame, moved, part } from './deus611.mjs';

const PLAIN = { frame: 'white', pane: 'casement', bare: true, ground: 'w', plinthHeight: .3, roof: 'eaves' };
/** Left corner of each front on the map, and the number of its corners: a later survey is never overwritten. */
const mapped = { 4932: [-1290, 459.5, 4], 5164: [-1291.8, 465.4, 4], 4990: [-1295.5, 477.7, 4], 4752: [-1297.3, 484.1, 4], 5003: [-1301, 496, 6], 5094: [-1303.2, 501.9, 4], 4058: [-1307.8, 516, 10], 3972: [-1310.1, 522.9, 12] };
const all = v => v.map((_, i) => i);
const whole = (wall, v, base, storeys, ridge, planes, more = {}) => ({ ring: v, wall, floors: storeys.length, parts: [part(v, all(v), base, storeys, ridge, planes, more)] });
/** The eaves that go on over an open corner: a strip of the street slope from `a` to `b` along the front, its outer corner cut off on the side of the yard. */
const over = (f, [p, q, y], from, a, b, deep) => { const at = (u, v) => { const [x, z] = f.p(u, v); return [x, z, cent(y + p * (x - from[0]) + q * (z - from[1]))]; }, s = Math.sign(b - a);
  return { finish: 'tile', corners: [at(a, -.5), at(b - s * .75, -.5), at(b + s * .35, .55), at(b + s * .35, deep), at(a, deep)] }; };

const HOUSES = {
  4932: v => { const f = frame(v[0], v[1]); return whole('rose', v, 57.9, [2.4, 2.85, 3.35], 69, [[-.3855, -.0858, 66.53], [.3934, .0882, 71.04], [-.2004, .5127, 70.1]], { caps: [chimney(f, 5.1, 5.75, 10.35, 11, 71.3), chimney(f, .05, .6, 6.3, 7, 70.5)] }); },
  5164: v => whole('white', v, 59.4, [3.75, 3.3], 68.9, [[-.3876, -.097, 66.45], [.3523, .1432, 71.05], [.1605, -.5502, 66.55]]),
  // the half with the balconies stands back above the gate, open at the corner
  4990: v => { const f = frame(v[0], v[1]), a = f.p(2.83, 0), g = f.p(6.02, 0), i = f.p(6.02, 1.05), b = f.p(2.83, 1.05), c = [cent(v[1][0] + (v[2][0] - v[1][0]) * 1.05 / 11.98), cent(v[1][1] + (v[2][1] - v[1][1]) * 1.05 / 11.98)];
    const slopes = [[-.4919, -.1364, 67.52], [.5085, .1516, 74.46]];
    return { ring: [v[0], a, g, i, c, v[2], v[3]], wall: 'white', floors: 3, parts: [
      part([v[0], a, b, i, c, v[2], v[3]], [0, -1, -1, 3, 4, 5, 6], 59, [2.4, 3.1, 3.02], 71.1, slopes, { covers: [over(f, slopes[0], v[0], 2.83, f.l, 1.05)] }),
      part([a, g, i, b], [1, 2, -1, -1], 59, [2.4], 61.6, [[0, 0, 61.4]], { finish: 'gravel' })] }; },
  4752: v => { const f = frame(v[0], v[1]), a = f.p(3.65, 0), g = f.p(.35, 0), i = f.p(.35, 1.05), b = f.p(3.65, 1.05), c = [cent(v[0][0] + (v[3][0] - v[0][0]) * 1.05 / 11.95), cent(v[0][1] + (v[3][1] - v[0][1]) * 1.05 / 11.95)];
    const slopes = [[-.5041, -.1389, 67.39], [.4778, .1698, 74.39]].map(p => moved(p, v[0], a));
    return { ring: [g, a, v[1], v[2], v[3], c, i], wall: 'limeMint', floors: 3, parts: [
      part([a, v[1], v[2], v[3], c, i, b], [1, 2, 3, 4, 5, -1, -1], 59.1, [2.3, 3.1, 2.95], 70.9, slopes, { covers: [over(f, slopes[0], a, 3.65, 0, 1.05)] }),
      part([g, a, b, i], [0, -1, -1, 6], 59.1, [2.3], 61.6, [[0, 0, 61.4]], { finish: 'gravel' })] }; },
  5003: v => whole('limeCream', v, 60.1, [2.5, 3.05, 4.03], 71.8, [[-.2868, -.1014, 69.68], [.2976, .0933, 73.78]]),
  5094: v => { const f = frame(v[0], v[1]); return whole('limeCream', v, 61.3, [3.95, 3.07], 71.4, [[-.4285, -.1872, 68.32], [.4821, .1295, 74.39], [.1079, -.4388, 68.57]], { caps: [chimney(f, .05, .75, 10, 10.7, 71.7)] }); },
  4058: v => { const f = frame(v[0], v[1]); return whole('limeCream', v, 62, [4.6, 3.08], 72.4, [[-.3646, -.1178, 69.68], [.2866, .0938, 74.07]], { caps: [chimney(f, 1.4, 2, 6.1, 6.8, 73.3), chimney(f, 2.5, 3.1, 12.2, 12.9, 72.3)] }); },
  // the slope to the street is that of its pair; on its northern half a small attic under a flat white roof: laser of 2024, air photograph of 2025, Street View
  3972: v => { const f = frame(v[0], v[1]), attic = { ring: [f.p(3.8, .95), f.p(7.1, .95), f.p(7.1, 3.6), f.p(3.8, 3.6)].reverse(), plane: [0, 0, 71.4] };
    return whole('limeIce', v, 62.9, [3.7, 2.95], 72.7, [[-.3646, -.1178, 69.68], [.2866, .0938, 74.07]].map(p => moved(p, [-1307.8, 516], v[0])), { caps: [attic, chimney(f, .3, .9, 5.5, 6.1, 73.6)] }); },
};

export function coelho592(plots) {
  // the survey begins each plan anywhere: it is turned to begin with the left corner of the front
  const from = no => plots[no].ring.findIndex(p => Math.hypot(p[0] - mapped[no][0], p[1] - mapped[no][1]) < .3);
  for (const [no, [, , n]] of Object.entries(mapped)) { const o = plots[no]; if (!o || o.front || o.seen || o.cleared || o.ring.length !== n || from(no) < 0) return; }
  for (const [no, make] of Object.entries(HOUSES)) { const o = plots[no], i = from(no), v = [...o.ring.slice(i), ...o.ring.slice(0, i)].map(p => [...p]), { ring, wall, floors, parts } = make(v);
    plots[no] = { ...o, ring, edge: 0, floors, sure: true, seen: { up: floors }, front: { from: 2026, ...PLAIN, wall, plinth: wall, storeyWeights: Array(floors).fill(1),
      profile: { eaves: Math.max(...parts.map(p => p.eaves)), ridge: Math.max(...parts.map(p => p.ridge)), fullDepth: true, parts } } }; }
}
