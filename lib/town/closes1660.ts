import type { Ground } from './city.ts';
import type { Builder, Detail, MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { bySofia, ridge, type P } from './closes1570.ts';
import { claraGate, claraRow, claraYardDoor } from './claraRow1660.ts';

// The small things of the ways and closes about 1660, as P. M. Baldi drew them in 1669 from the hill of Santa Clara (castle-1). His standpoint, about (-1010, 945), and a bearing for
// every point of the sheet put each on the map; he is good to a degree or so, 25-40 m on the far bank. KNOWN from him: the row of posts by the way up from the bridge, the cross and
// the small house at the head of the bridge, two dark banks between the river and the Arnado, a close in furrows on the hill of the Sofia. An ASSUMPTION: the rails over the posts,
// what the banks are made of, the stone benches by two church doors. The walls are in data/walls.json, the trees in data/greens.json. Dossier: era-details.md, no. 443.
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Posts at the upper edge of the way up from the bridge, below the town wall. */
export const POSTS: readonly P[] = [[-210.9, 267], [-207.3, 269.6], [-204, 272.5], [-199.6, 275], [-195.6, 277.8], [-191.7, 280.5], [-187.8, 283.3]];
export const BANKS: readonly { id: string; line: readonly P[] }[] = [
  { id: 'bank-low', line: [[-745, -365], [-722, -425], [-703, -470]] },
  { id: 'bank-town', line: [[-690, -275], [-662, -322], [-637, -360]] },
];
/** By metres of `bySofia`: [t0, t1, d0, d1]. */
export const FURROWS = [150, 212, 96, 146] as const;
// He draws the house close by the mouth of the bridge, its long side about as broad as that mouth (some 18 m between the parapets), its end half as broad; the cross rises behind its left corner.
export const CROSS: P = [-677.4, 641.3], HOUSE = { at: [-671.7, 651.5] as P, turn: 80.8, w: 18, d: 9, eaves: 4.6, top: 7.3 } as const;
/** A bench's middle, and the way it looks. */
export const BENCHES: readonly { id: string; at: P; turn: number }[] = [
  { id: 'carmo-church', at: [-406.8, -419.51], turn: 234.9 }, { id: 'carmo-church', at: [-396.91, -405.44], turn: 234.9 },
  { id: 'terceiros-church', at: [-507.12, -566.1], turn: 236.3 }, { id: 'terceiros-church', at: [-501.35, -557.45], turn: 236.3 },
];

const land = (ground: Ground, p: P, y = 0) => v3(p[0], ground(p[0], p[1]) + y, p[1]);
/** An upright block: its middle, half its sides along `u` and across, its foot and top. */
export function block(kit: MeshKit, [x, z]: P, angle: number, a: number, b: number, y0: number, y1: number, top = 1) {
  const c = Math.cos(angle), s = Math.sin(angle), at = (i: number, j: number, y: number, k = 1) => v3(x + (c * i * a + s * j * b) * k, y, z + (-s * i * a + c * j * b) * k);
  const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]] as const;
  for (let k = 0; k < 4; k++) { const [i, j] = q[k], [m, n] = q[(k + 1) % 4], e = [(i + m) / 2, (j + n) / 2]; kit.quad(at(i, j, y0), at(m, n, y0), at(m, n, y1, top), at(i, j, y1, top), v3(c * e[0] + s * e[1], 0, -s * e[0] + c * e[1])); }
  kit.quad(at(-1, 1, y1, top), at(1, 1, y1, top), at(1, -1, y1, top), at(-1, -1, y1, top), UP);
}

type Draw = (kit: MeshKit, ground: Ground, move: (p: P) => P, detail: Detail) => void;
const bank = (line: readonly P[]): Draw => (kit, ground, move, detail) => {
  for (let i = 1; i < line.length; i++) { kit.material = 'earth'; ridge(kit, ground, move(line[i - 1]), move(line[i]), 3.4, 0.9, 1.3, detail ? 12 : 4); }
};
const PARTS: Record<string, Draw> = {
  posts(kit, ground, move, detail) {
    const high = 2.7, p = POSTS.map(move), way = Math.atan2(-(p[6][1] - p[0][1]), p[6][0] - p[0][0]);
    for (const q of p) { const y = ground(...q); kit.material = 'stoneOld'; block(kit, q, way, 0.2, 0.2, y - 0.4, y + high); if (!detail) block(kit, q, way, 0.27, 0.27, y - 0.4, y + 0.28); }
    // rails from post to post and short ones across
    kit.material = 'timberWorn'; const on = (i: number, u: number) => land(ground, p[i], high + 0.07).add(v3(Math.sin(way) * u, 0, Math.cos(way) * u));
    for (let i = 1; i < p.length; i++) kit.beam(on(i - 1, 0), on(i, 0), 0.13, 0.13, UP, [true, true]);
    if (!detail) for (let i = 1; i < p.length; i++) for (const t of [0.2, 0.5, 0.8]) { const m = (u: number) => on(i - 1, u).lerp(on(i, u), t).add(v3(0, 0.1, 0)); kit.beam(m(-0.75), m(0.75), 0.07, 0.07, UP, [true, true]); }
  },
  rossio(kit, ground, move, detail) {
    const c = move(CROSS), y = ground(...c), turn = 0.8; kit.material = 'stoneOld';
    for (const [a, h0, h1] of [[1.1, -0.4, 0.22], [0.75, 0.22, 0.44], [0.42, 0.44, 0.8]]) block(kit, c, turn, a, a, y + h0, y + h1);
    block(kit, c, turn, 0.14, 0.14, y + 0.8, y + 3.5, 0.85); if (detail < 2) { const u = v3(Math.cos(turn) * 0.62, 0, -Math.sin(turn) * 0.62), m = v3(c[0], y + 2.95, c[1]); kit.beam(m.clone().sub(u), m.clone().add(u), 0.2, 0.2, UP, [true, true]); }
    // the house under a hipped roof: he shows two blank walls, so its door is put in the end towards the bridge
    const h = move(HOUSE.at), a = -HOUSE.turn * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), W = HOUSE.w / 2, D = HOUSE.d / 2, spot = (u: number, v: number): P => [h[0] + co * u + si * v, h[1] - si * u + co * v];
    const floor = Math.max(...[[-W, -D], [W, -D], [W, D], [-W, D], [0, 0]].map(([u, v]) => ground(...spot(u, v)))) + 0.05, foot = floor - 1.2, top = floor + HOUSE.eaves; kit.material = 'limeOld'; block(kit, h, a, W, D, foot, top);
    const at = (u: number, v: number, t: number) => { const [x, z] = spot(u, v); return v3(x, floor + t, z); }, o = 0.35, lie = (u: number, v: number, t: number) => v3(co * u + si * v, t, -si * u + co * v).normalize(), E = HOUSE.eaves, T = HOUSE.top, R = W - D;
    const [p, q, r, s] = [at(-W - o, D + o, E), at(W + o, D + o, E), at(W + o, -D - o, E), at(-W - o, -D - o, E)], [m, n] = [at(-R, 0, T), at(R, 0, T)]; kit.material = 'tileOld';
    kit.quad(p, q, n, m, lie(0, 1, 1.6)); kit.quad(r, s, m, n, lie(0, -1, 1.6)); kit.tri(q, r, n, lie(1, 0, 1.6)); kit.tri(s, p, m, lie(-1, 0, 1.6)); kit.material = 'timberWorn'; kit.quad(p, q, r, s, DOWN);
    if (detail < 2) {
      const f = -W - 0.03, out = lie(-1, 0, 0); kit.material = 'timber'; kit.quad(at(f, -0.55, 0), at(f, 0.55, 0), at(f, 0.55, 2.05), at(f, -0.55, 2.05), out);
      kit.material = 'stoneOld'; for (const g of [-0.66, 0.66]) kit.beam(at(-W, g, -0.2), at(-W, g, 2.05), 0.22, 0.16, out, [true, true]); kit.beam(at(-W, -0.77, 2.17), at(-W, 0.77, 2.17), 0.24, 0.16, out, [true, true]); kit.beam(at(-W - 0.14, -0.77, -0.06), at(-W - 0.14, 0.77, -0.06), 0.16, 0.42, out, [true, true]);
    }
  },
  'clara-row': claraRow, 'clara-gate': (kit, ground, move, detail) => { claraGate(kit, ground, move, detail); if (detail < 2) claraYardDoor(kit, ground, move, detail); },
  'bank-low': bank(BANKS[0].line), 'bank-town': bank(BANKS[1].line),
  furrows(kit, ground, move, detail) {
    const [t0, t1, d0, d1] = FURROWS; kit.material = 'bedEarth';
    // they run aslant, up the hill and along it
    for (let t = t0 - (d1 - d0) * 0.5; t < t1; t += detail ? 4.8 : 2.4) { const a = Math.max(0, (t0 - t) * 2), b = Math.min(d1 - d0, (t1 - t) * 2); if (b - a > 4) ridge(kit, ground, move(bySofia(t + a / 2, d0 + a)), move(bySofia(t + b / 2, d0 + b)), detail ? 2.4 : 1.3, 0.14, 0.5, detail ? 9 : 3); }
  },
  benches(kit, ground, move, detail) {
    if (detail > 1) return;
    for (const b of BENCHES) {
      const p = move(b.at), a = -b.turn * Math.PI / 180, x = (u: number): P => [p[0] + Math.cos(a) * u, p[1] - Math.sin(a) * u], y = Math.max(ground(...x(-0.9)), ground(...x(0.9)), ground(...p)) + 0.44;
      kit.material = 'stoneOld'; for (const u of [-0.62, 0.62]) block(kit, x(u), a, 0.14, 0.17, ground(...x(u)) - 0.3, y - 0.12); kit.material = 'stone'; block(kit, p, a, 0.95, 0.22, y - 0.12, y); kit.quad(...([[-0.95, 0.22], [0.95, 0.22], [0.95, -0.22], [-0.95, -0.22]] as const).map(([u, v]) => v3(p[0] + Math.cos(a) * u + Math.sin(a) * v, y - 0.12, p[1] - Math.sin(a) * u + Math.cos(a) * v)) as [ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>], DOWN);
    }
  },
};
/** garden1660: one of them, `look.part`. Its turn is 180, so that its frame is that of the town moved to `at`. */
const garden1660: Builder = (kit, it, ground, detail) => { const [x0, z0] = it.at; PARTS[String(it.look?.part)](kit, ground, ([x, z]) => [x - x0, z - z0], detail); };
export const CLOSES_1660_KINDS: Record<string, Builder> = { garden1660 };
