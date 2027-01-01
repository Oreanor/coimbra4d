// Travessa Moura e Sá, 2026 only (ticket 587): plans of the survey cut into volumes, roofs fitted to the laser of 2024 (DGT).
// Openings and relief are in lib/town/moura587.ts, off Street View of September 2026. Dossier: dossiers/today/travessa-moura-e-sa
import { box, cent, chimney, frame, moved, part } from './deus611.mjs';
const PLAIN = { frame: 'white', pane: 'casement', bare: true, ground: 'w', plinthHeight: .3, roof: 'eaves' };
/** Left corner of each front on the survey and the number of its corners: a later survey is never overwritten. */
const mapped = { 5417: [279.7, -482.3, 4], 7243: [286.5, -481.3, 4], 3626: [280.6, -490.9, 4], 4101: [283.8, -498.7, 4], 1854: [285.6, -516.5, 4], 3418: [272.9, -485.9, 10], 3907: [273.8, -493.2, 6], 4987: [274.7, -502.3, 6], 4395: [276.1, -510.5, 9], 5965: [277.9, -525.6, 4],
  7963: [289.3, -473.1, 4], 7956: [293.8, -489.1, 6], 3302: [317.6, -486.8, 6], 4890: [312.5, -492.7, 4] };
/** A plane that stands at `y` over a wall and rises `s` a metre behind it, written from the corner `o`. */
const lean = (f, y, s, o) => { const [x, z] = f.p(0, 0); return [cent(f.m[0] * s), cent(f.m[1] * s), cent(y + s * ((o[0] - x) * f.m[0] + (o[1] - z) * f.m[1]))]; };
const all = r => r.map((_, i) => i);
const flat = (wall, base, storeys, y, finish = 'gravel') => v => ({ wall, floors: storeys.length, parts: [part(v, all(v), base, storeys, y, [[0, 0, y]], { finish })] });

const HOUSES = {
  // the broad dormer stands on the very front
  5417: v => { const f = frame(v[0], v[1]);
    return { wall: 'limeFaint', floors: 2, parts: [part(v, all(v), 106.45, [4.55, 3.4], 115.8, [[.5, .05, 114.5], [-.3583, -.0432, 116.65]],
      { caps: [{ ring: [f.p(6.8, .02), f.p(6.8, 3.4), f.p(2.9, 3.4), f.p(2.9, .02)], plane: [0, 0, 115.85], dormer: true, tiled: true }] })] }; },
  7243: v => ({ wall: 'teotonioPale', floors: 2, parts: [part(v, all(v), 107.1, [3.6, 2.85], 114, [[-.1143, -.0107, 113.98]], { finish: 'white' })] }),
  3626: v => { const f = frame(v[0], v[1]);
    return { wall: 'limeButter', floors: 2, parts: [part(v, all(v), 106.4, [4.75, 3.55], 117.1, [[.4787, .001, 115.35], [-.0959, .4714, 115.44], [.0249, -.6, 119.8], [-.4805, -.083, 120.47]], { caps: [chimney(f, 2.2, 2.9, 7.1, 7.8, 117.9)] })] }; },
  // behind the eaves a flat attic runs along the party wall
  4101: v => { const f = frame(v[0], v[1]);
    return { wall: 'limeOld', floors: 4, parts: [part(v, all(v), 106.4, [2, 2.6, 2.6, 2.7], 118.7, [[.3698, .01, 116.68], [-.3687, -.022, 120.48]], { overhang: [f.p(0, -.85), f.p(f.l, -.85)], caps: [{ ring: box(f, 5.2, 7.45, 2.1, 9.8), plane: [0, 0, 118.8], finish: 'slate' }] })] }; },
  // the glazed stair stands back in the middle of the front; to the north the roof stops before a terrace of 3 m behind the fascia
  1854: v => { const f = frame(v[0], v[1]), r = [v[0], f.p(8.75, 0), f.p(8.75, .9), f.p(11.25, .9), f.p(11.25, 0), v[1], v[2], v[3]], n = [cent(f.t[0] * 40), cent(f.t[1] * 40), cent(117 - 40 * 2.9)];
    return { ring: r, wall: 'brickOrange', floors: 4, parts: [part(r, all(r), 105, [3.35, 2.7, 2.7, 3.25], 119.95, [[.3466, .0407, 118.07], [-.321, -.0418, 121.71], n, [0, 0, 117]], { groups: [[0, 1, 2], [3]], caps: [chimney(f, 11.1, 12.1, 4.6, 5.6, 121.6), chimney(f, 7.1, 7.8, 3.6, 5.2, 120.5), chimney(f, 6, 6.7, 8.2, 9, 120.2)] })] }; },
  3418: v => { const t = [264.07, -486.6], r = [...v.slice(0, 7), t, ...v.slice(7)], f = frame(v[0], v[1]), at = p => moved(p, v[0], v[2]);
    return { ring: r, wall: 'white', floors: 2, parts: [
      part([r[0], r[1], r[2], r[6], t, r[10]], [0, 1, -1, 6, -1, 10], 106.5, [4.45, 3.75], 117.1, [[.5071, -.0551, 118.85], [-.4083, -.1067, 114.78]], { caps: [{ ring: [f.p(5.6, .3), f.p(5.6, 3), f.p(2.6, 3), f.p(2.6, .3)], plane: [0, 0, 116.1], dormer: true, tiled: true }] }),
      part([t, r[8], r[9], r[10]], [7, 8, 9, -1], 106.5, [4.45, 2.5], 113.6, [[0, -.15, 113.6]]),
      part([r[2], r[3], r[4], r[5], r[6]], [2, 3, 4, 5, -1], 106.5, [4.45, 3.2], 115.5, [[.3033, .0279, 119.48], [-.3342, .1103, 112.37]].map(at))] }; },
  // a yard under low sheets that fall to a gutter in the middle
  3907: v => { const f = frame(v[0], v[1]), s = [-.0229, .2744, 110.74], n = [.034, -.1795, 108.02], k = lean(f, 109.15, .35, v[0]), lid = [f.p(.6, 1.2), f.p(5.6, 1.2), f.p(5.6, 9), f.p(.6, 9)];
    return { wall: 'white', floors: 1, parts: [part(v, all(v), 106.55, [2.9], 110.7, [s, n, k], { groups: [[0, 2], [1, 2]], caps: [{ ring: [...lid].reverse(), plane: [s[0], s[1], s[2] + .08], finish: 'red' }] })] }; },
  4987: v => { const f = frame(v[0], v[1]);
    return { wall: 'limeApricotDeep', floors: 2, parts: [part(v, all(v), 106.3, [4.85, 2.65], 116.3, [[-.5665, -.081, 113.77], [.565, .0573, 118.95]], { caps: [chimney(f, 7.2, 7.9, 8.4, 9.2, 118)] })] }; },
  4395: v => { const s = [267.3, -511.67], r = [...v, s], f = frame(v[0], v[1]);
    return { ring: r, wall: 'teotonioPale', floors: 1, parts: [
      part([r[0], r[1], r[2], r[3], s], [0, 1, 2, -1, 9], 106.4, [5.25], 114.2, [[-.5197, -.0523, 111.71], [.4685, .0673, 116.36]], { caps: [{ ring: [f.p(4.9, 1), f.p(4.9, 3.6), f.p(3, 3.6), f.p(3, 1)], plane: [0, 0, 112.95], dormer: true, tiled: true, gable: .45 }] }),
      part([r[3], r[4], r[5], r[6], r[7], r[8], s], [3, 4, 5, 6, 7, 8, -1], 106.2, [4.6], 112, [moved([.2327, .2019, 114.7], v[0], v[3])])] }; },
  5965: flat('limeMint', 102.4, [3], 105.4),
  7963: flat('limeOld', 107, [2.9], 110), 7956: flat('limeOld', 107.3, [3.1], 110.5, 'slate'), 3302: flat('limeOld', 107, [2.7, 2.5], 112.3, 'slate'), 4890: flat('limeRosa', 103.3, [2.7], 106.05),
};

export function moura587(plots) {
  const from = no => plots[no].ring.findIndex(p => Math.hypot(p[0] - mapped[no][0], p[1] - mapped[no][1]) < .8);
  for (const [no, [, , n]] of Object.entries(mapped)) { const o = plots[no]; if (!o || o.front || o.seen || o.cleared || o.ring.length !== n || from(no) < 0) return; }
  for (const [no, make] of Object.entries(HOUSES)) { const o = plots[no], i = from(no), v = [...o.ring.slice(i), ...o.ring.slice(0, i)].map(p => [...p]), { ring = v, wall, floors, parts } = make(v);
    plots[no] = { ...o, ring, edge: 0, floors, sure: true, seen: { up: floors }, front: { from: 2026, ...PLAIN, wall, plinth: wall, storeyWeights: Array(floors).fill(1),
      profile: { eaves: Math.max(...parts.map(p => p.eaves)), ridge: Math.max(...parts.map(p => p.ridge)), fullDepth: true, parts } } }; }
}
