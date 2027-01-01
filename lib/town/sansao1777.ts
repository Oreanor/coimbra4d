import type { House } from './city.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import type { Hole, Look } from './houses.ts';
import { Vector3 } from 'three';

// The house between the two streets on the south side of Praça de Sansão, as drawn about 1780-1796 (alta-364; its windows coloured on Magne's panorama, coimbra-1): two fronts of three bays under one roof,
// each with a tiled pent roof on timber brackets over two doors of its shops. Widths are shared out over the 14.6 m of the plot; heights by the same scale, good to about 0.5 m.
const MIDDLE = 614976453, LEFT = [1, 3.3, 5.45], RIGHT = [8.45, 10.7, 12.95], PART = 6.55;
const lattice = (us: readonly number[], half: number, y0: number, y1: number, more: Partial<Hole> = {}) => us.map((u) => w(u, half, y0, y1, { pane: 'lattice', colour: 'timber', sill: false, ...more }));
const front: Front = {
  floors: [3.6, 3.9, 3.6, 2.4],
  look: { wall: 'white', band: 'stoneOld', wide: 0.14, chimneys: 0 },
  rows: { 0: [
    [d(3.3, 0.58, 2.6, { colour: 'timberDark' }), d(5.3, 0.58, 2.6, { colour: 'timberDark' }), ...RIGHT.map((u) => d(u, 0.58, 2.6, { colour: 'timberDark' }))],
    [...LEFT.map((u) => w(u, 0.36, 0.85, 2.3, { pane: 'shutter' })), ...RIGHT.map((u) => w(u, 0.62, 0.05, 2.8, { pane: 'sash', grid: [4, 6], balcony: 'iron', sill: false }))],
    [...lattice(LEFT, 0.5, 0.05, 2.5, { balcony: 'iron' }), ...lattice(RIGHT, 0.6, 0.05, 2.55, { balcony: 'iron' })],
    lattice(LEFT, 0.42, 0.45, 1.8),
  ] },
  draw: ({ kit, side, levels, detail }) => {
    if (levels.length < 4) return;
    const f = side(0), top = levels[3] + 2.4, y = levels[0]; kit.material = 'stoneOld';
    for (const a of [PART, f.l - 0.42]) { f.block(a, a + 0.42, y - 0.3, y + 0.95, 0, 0.12); if (detail) f.block(a + 0.03, a + 0.39, y + 0.95, top - 0.5, 0, 0.05); else for (let v = y + 0.95, i = 0; v < top - 0.7; v += 0.42, i++) f.block(a + (i % 2 ? 0.1 : 0), a + (i % 2 ? 0.32 : 0.42), v + 0.015, v + 0.405, 0, 0.05); }
    f.block(PART, f.l, top - 0.5, top - 0.32, 0, 0.1); f.block(PART, f.l, top - 0.32, top - 0.05, 0, 0.22);
    f.block(0.05, PART, levels[1] + 0.3, levels[1] + 0.42, 0, 0.1);
    if (!detail) for (const u of LEFT) f.block(u - 0.72, u + 0.72, levels[2] + 2.72, levels[2] + 2.86, 0, 0.16);
    const at = (u: number, h: number, o: number) => { const [x, z] = f.point(u, o); return new Vector3(x, h, z); }, up = new Vector3(0, 1, 0), down = new Vector3(0, -1, 0), out = new Vector3(f.n[0], 0, f.n[1]);
    for (const [a, b] of [[2.2, 6.35], [9.75, 14]] as const) { // the pent roofs: rows of tiles on a ledge, brackets beside and between the doors
      const high = y + 3.42, low = y + 2.86, deep = 1.05, n = detail ? 1 : Math.round((b - a) / 0.24);
      kit.material = 'tile'; for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map((k) => a + (b - a) * k / n), m = (p + q) / 2, lift = detail ? 0 : 0.05;
        for (const [s, e, ls, le] of [[p, m, 0, lift], [m, q, lift, 0]] as const) kit.quad(at(s, high + ls, 0.02), at(e, high + le, 0.02), at(e, low + le, deep), at(s, low + ls, deep), up); }
      kit.material = 'timberDark'; kit.quad(at(a, high - 0.06, 0.02), at(b, high - 0.06, 0.02), at(b, low - 0.06, deep - 0.02), at(a, low - 0.06, deep - 0.02), down); kit.quad(at(a, low - 0.06, deep), at(b, low - 0.06, deep), at(b, low, deep), at(a, low, deep), out);
      if (detail > 1) continue;
      for (const u of [a + 0.2, (a + b) / 2, b - 0.2]) { kit.beam(at(u, y + 2.2, 0.04), at(u, low - 0.07, 0.9), 0.08, 0.08, up); kit.beam(at(u, low - 0.05, 0.03), at(u, low - 0.1, 0.95), 0.08, 0.08, up); }
    }
    for (const u of RIGHT) { // three little lights in the roof
      kit.material = 'white'; f.slab(u - 0.42, u + 0.42, top + 0.2, top + 0.98, -2.2, -0.85); kit.material = 'dark'; f.panel(u - 0.26, u + 0.26, top + 0.36, top + 0.86, -0.83);
      kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(at(u, top + 1.38, -0.75), at(u, top + 1.38, -2.9), at(u + s * 0.55, top + 0.95, -2.9), at(u + s * 0.55, top + 0.95, -0.75), new Vector3(s * f.n[1] * -1, 2, s * f.n[0]));
      kit.material = 'white'; kit.tri(at(u - 0.42, top + 0.98, -0.85), at(u + 0.42, top + 0.98, -0.85), at(u, top + 1.32, -0.85), out);
    }
  },
};
export const sansao1777 = (h: House, look: Look): Look => h.seed === MIDDLE && h.outline?.length === 6 && !h.front ? dress(h, look, front) : look;
