import { portico, swept, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { balcony, boxFaces, crossOn, facade, finial, footOf, front, ledge, pilaster, portal, rail, round, shaped, steps, v3, window, wing, type Box, type Detail, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The town's own buildings from the Marquis of Pombal's reform to the 1930s, the garden, and what stands on squares.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, STONE: Skin = { wall: 'stone', trim: 'marble', roof: 'tile' };
const UP = v3(0, 1, 0);
const ringOf = (x: number, z: number, r: number, n: number, y: number, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return v3(x + Math.cos(a) * r, y, z + Math.sin(a) * r); });

/**
 * laboratory: the Laboratorio Chimico (1773-77), off Guilherme Elsden's own drawings (1772-77): one high storey of arched windows between
 * pairs of piers, 9.6 m to the cornice, a balustrade with urns; nine bays on the long front with a porch of four columns, an arm of
 * 33.7 m back along its right end.
 */
export const laboratory: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, k = w / 56, T = detail === 2, e = h * 0.73, deep = Math.min(d, 14 * k), arm = Math.min(w, 23.4 * k), foot = footOf(ground, [-w / 2, -d, w / 2, 0]);
  const rows: Row[] = [{ y: 1.5, t: e * 0.55, w: 1.2 * k, rise: 1.2 * k, bars: [4, 6], frame: 0.3 }], bands = [[0, 0.5, 0.14], [e - 1.5, 0.3, 0.14]] as const, step = 5.9 * k;
  const parts: [Box, string][] = [[[-w / 2, -deep, w / 2, 0], ''], ...(d > deep + 6 ? [[[w / 2 - arm, -d, w / 2, -deep + 0.3], 'f'] as [Box, string]] : [])];
  for (const [box, hide] of parts) {
    const [x0, z0, x1, z1] = box, i: Box = [x0 + 1.4, z0 + 1.4, x1 - 1.4, hide ? z1 + 4 : z1 - 1.4];
    wing(kit, { box, eaves: e, rise: 0, roof: 'none', skin: WHITE, rows, step, bands, foot, cellar: false, hide, leave: (face, u) => !hide && (face === 'f' && Math.abs(u) < 2.4 * k || face === 'b' && u < -w / 2 + arm) }, ground, detail);
    kit.material = 'stone'; kit.quad(v3(x0, e, z0), v3(x1, e, z0), v3(x1, e, z1), v3(x0, e, z1), UP);
    wing(kit, { box: i, eaves: e, rise: h - e, over: 0, skin: WHITE, hide: 'frbl' }, ground, 2);
    if (T) continue;
    for (const [n, { f, half }] of boxFaces(kit, x0, z0, x1, z1).entries()) {
      if (hide && n === 0) continue;
      const m = Math.max(1, Math.round(half * 2 / step)), s = half * 2 / m;
      rail(f, -half, half, e, 1.1, -0.25, 'stone', detail);
      for (let j = 0; j <= m; j++) { const u = -half + j * s, both = j === 0 ? [0.55] : j === m ? [-0.55] : [-0.75, 0.75]; for (const o of both) { kit.material = 'stone'; pilaster(f, u + o, 0.42, 0.5, e - 1.5, 0.16, detail); } const p = f.at(Math.max(-half + 0.3, Math.min(half - 0.3, u)), 0, -0.25); kit.material = 'stone'; finial(kit, p.x, p.z, e + 1.1, 1.5, detail, true); }
    }
  }
  const f = facade(kit, 0, 0, 0, 1);
  portico(f, { half: 5.4 * k, out: 3.2, count: 4, y0: 0.6, y1: e - 1.4, y2: e, rise: 2.4, r: 0.5, back: Math.min(4, deep / 2), steps: 3 }, { shaft: 'stone', stone: 'stone', trim: 'stone', field: 'stoneOld', roof: 'tile' }, detail);
  portal(f, { half: 1.25, top: 4.4, rise: 1.25, beam: 6.3, y0: 0.6, columns: 0, out: 0.2, gable: 'none' }, 'stone', detail);
};

/** hospital: long wards of three rows round a taller middle; from 1950 on slabs with bands of windows. look.dress: 'old' | 'modern'. */
export const hospital: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, modern = it.look?.dress ? it.look.dress === 'modern' : (it.from > 1000 ? it.from : year) >= 1950, n = Number(it.look?.floors ?? Math.max(1, Math.round(h * (modern ? 1 : 0.8) / (modern ? 3.8 : 4.6))));
  if (modern) {
    const skin: Skin = { wall: 'white', trim: 'concrete', roof: 'gravel' }, s = h / n, rows = Array.from({ length: n }, (_, i): Row => ({ y: i * s + 1, t: i * s + s - 0.7, w: 1.45, frame: 0, bars: [2, 1] })), deep = Math.min(d, 18);
    wing(kit, { box: [-w / 2, -deep, w / 2, 0], eaves: h, rise: 0, roof: 'flat', parapet: 0.8, skin, step: detail === 1 && w * n > 900 ? 5 : 3.4, lite: true, rows, faces: { l: [], r: [] }, bands: n < 9 ? rows.slice(1).map((r) => [r.y - 1.1, 0.3, 0.12] as const) : [], far: 5 }, ground, detail);
    if (d > 26) { wing(kit, { box: [-w * 0.12, -d, w * 0.12, -deep], eaves: h * 0.86, rise: 0, roof: 'flat', skin, step: 3.4, lite: true, rows: rows.filter((r) => r.t < h * 0.84), hide: 'f' }, ground, detail); wing(kit, { box: [-w * 0.46, -d, w * 0.46, -deep - (d - deep) * 0.45], eaves: Math.min(8, h * 0.4), rise: 0, roof: 'flat', skin, step: 3.4, lite: true, rows: rows.filter((r) => r.t < Math.min(8, h * 0.4) - 0.3) }, ground, detail); }
    if (detail < 2) { const f = facade(kit, 0, 0, 0, 1); kit.material = 'concrete'; f.block(-8, 8, 3.6, 4.1, 0, 5); for (const u of [-7.4, 7.4]) { const p = f.at(u, 0, 4.6); kit.box(p.x, p.z, -1, 3.6, 0.2, 0.2); } kit.material = 'glass'; f.panel(-5, 5, 0.2, 3.2, 0.08); }
    return;
  }
  const rise = Math.min(4.4, h * 0.22), e = h - rise, s = e / n, rows = Array.from({ length: n }, (_, i) => window(i * s + 1.2, s - 2.3, 0.62, { bars: [2, 4] })), deep = Math.min(12, d * 0.4), base = { skin: WHITE, rows, step: detail === 1 && w * n > 900 ? 5 : 3.8, bands: [[s - 0.1, 0.3, 0.12] as const] };
  wing(kit, { ...base, box: [-w / 2, -deep, w / 2, 0], eaves: e, rise, quoins: 0.8, leave: (face, u) => face === 'f' && Math.abs(u) < 7 }, ground, detail);
  for (const x of w > 46 ? [-w / 2, w / 2 - deep] : []) if (d > deep + 8) wing(kit, { ...base, box: [x, -d, x + deep, -deep], eaves: e, rise, hide: 'f' }, ground, detail);
  if (d > deep + 8) wing(kit, { ...base, box: [-6, -d * 0.9, 6, -deep], eaves: e, rise, hide: 'f' }, ground, detail);
  const f = facade(kit, 0, 1.2, 0, 1), top = e + 1.2;
  wing(kit, { box: [-7, -deep + 0.6, 7, 1.2], eaves: top, rise: 0, roof: 'none', skin: WHITE, rows: rows.map((r, i) => i ? { ...r, w: 0.75, head: 'ledge' as const } : { ...r, only: (k: number) => k !== 1 }), step: 4.6, quoins: 0.9 }, ground, detail);
  kit.material = 'white'; shaped(f, 0, [[7.5, top], [0, top + 3]], -deep - 0.6, 0.3, true);
  kit.material = 'tile'; for (const q of [-1, 1]) kit.quad(v3(q * 7.7, top, 1.6), v3(0, top + 3.1, 1.6), v3(0, top + 3.1, -deep + 0.4), v3(q * 7.7, top, -deep + 0.4), v3(q, 2, 0));
  portal(f, { half: 1.3, top: 3.6, beam: 4.8, y0: 0.3, gable: 'peak' }, 'stone', detail); if (detail < 2) { crossOn(f, 0, top + 2.8, 1.8, 0, detail); steps(f, 0, 2.6, 0.3, ground, detail); }
};

/** cityHall: Pacos do Concelho beside Santa Cruz (1876-79), off a card of about 1905: ashlar, two storeys, three in its middle, arms over them. */
export const cityHall: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, mid = Math.min(12, w * 0.27), e = h * 0.68, s = e * 0.5, skin: Skin = { ...STONE, wall: 'plaster', trim: 'stone' };
  const rows: Row[] = [{ y: 1.5, t: s - 1.2, w: 0.7, rise: 0.35, bars: [2, 3], frame: 0.26 }, { y: s + 1.1, t: e - 1.7, w: 0.72, bars: [2, 3], frame: 0.24, head: 'ledge' }];
  wing(kit, { box: [-w / 2, -d, w / 2, 0], eaves: e, rise: 2.8, skin, step: 3.7, rows, bands: [[0, 0.8, 0.12], [s - 0.1, 0.45, 0.22]], quoins: 0.9, leave: (face, u) => face === 'f' && Math.abs(u) < mid / 2 + 0.3 }, ground, detail);
  const b: Box = [-mid / 2, -Math.min(d, 13), mid / 2, 0.9], f = facade(kit, 0, b[3], 0, 1);
  wing(kit, { box: b, eaves: h - 1.2, rise: 0, roof: 'flat', parapet: 1.2, skin: { ...skin, wall: 'stone' }, step: mid / 3, bands: [[s - 0.1, 0.45, 0.25], [e - 0.1, 0.4, 0.25]], quoins: 0.7,
    faces: { f: [{ y: 0.25, t: s - 1.9, w: 0.95, rise: 0.95, back: 'door', frame: 0.3 }, { y: s + 0.5, t: e - 1.6, w: 0.75, bars: [2, 3], head: 'ledge' }, { y: e + 0.6, t: h - 2, w: 0.7, bars: [2, 3], head: 'ledge' }], l: [{ y: e + 0.9, t: h - 2, w: 0.65 }], r: [{ y: e + 0.9, t: h - 2, w: 0.65 }], b: [] } }, ground, detail);
  if (detail === 2) return;
  if (detail === 0) { balcony(f, 0, mid / 2 - 0.3, s + 0.4, 'stone', 1.1); for (const u of [-1, 0, 1]) balcony(f, u * mid / 3, 1.1, e + 0.5, 'stone', 0.5); }
  const g = facade(kit, 0, 0, 0, 1); for (const q of [-1, 1]) rail(g, q > 0 ? mid / 2 : -w / 2, q > 0 ? w / 2 : -mid / 2, e, 1.05, -0.15, 'stone', detail);
  kit.material = 'stone'; shaped(f, 0, [[1.9, h], [1.6, h + 0.8], [1.1, h + 1.9], [0.5, h + 2.6], [0.3, h + 3.2]], -0.6, 0.1, true); steps(f, 0, mid / 2, 0.25, ground, detail);
};

/** A steep roof cut flat on top, as on the pavilions of 1900-1930. */
function mansard(kit: MeshKit, [x0, z0, x1, z1]: Box, y0: number, y1: number, lean: number, matter: string, top = 'lead') {
  const a = [v3(x0, y0, z0), v3(x1, y0, z0), v3(x1, y0, z1), v3(x0, y0, z1)], b = [v3(x0 + lean, y1, z0 + lean), v3(x1 - lean, y1, z0 + lean), v3(x1 - lean, y1, z1 - lean), v3(x0 + lean, y1, z1 - lean)];
  kit.material = matter; kit.loft(a, b); kit.material = top; kit.quad(b[0], b[1], b[2], b[3], UP);
}

/** station: Coimbra-A (Cottinelli Telmo and Luis Cunha, 1925-31): a hall between two steep-roofed pavilions, the platforms' roofs behind. */
export const station: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, p = w * 0.27, e = h * 0.66, head = Math.min(d, Math.max(14, w * 0.42)), skin: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, s = e * 0.52;
  const rows: Row[] = [{ y: 0.4, t: s - 1.7, w: 0.85, rise: 0.85, bars: [3, 4], frame: 0.24 }, { y: s + 0.9, t: e - 1.1, w: 0.75, bars: [2, 3], frame: 0.22 }];
  for (const q of [-1, 1]) {
    const box: Box = [q > 0 ? w / 2 - p : -w / 2, -head, q > 0 ? w / 2 : -w / 2 + p, 0.8];
    wing(kit, { box, eaves: e, rise: 0, roof: 'none', skin, step: 3.4, rows, bands: [[s - 0.1, 0.35, 0.18]], quoins: 0.8 }, ground, detail);
    mansard(kit, [box[0] - 0.4, box[1] - 0.4, box[2] + 0.4, box[3] + 0.4], e, h, Math.min(p, head) * 0.27, 'tile');
    if (detail < 2) for (const x of [box[0] + p * 0.27, box[2] - p * 0.27]) finial(kit, x, box[3] - p * 0.24, h, 1.6, detail);
  }
  // the hall with its three great lights and the clock
  const mid = w / 2 - p, f = facade(kit, 0, 0, 0, 1), box: Box = [-mid, -head + 1, mid, 0];
  wing(kit, { box, eaves: e - 0.8, rise: h * 0.2, along: 'x', roof: 'gable', skin, faces: { f: [{ y: 0.3, t: e * 0.56, w: mid / 3 - 0.75, rise: mid / 3 - 0.75, bars: [5, 6], frame: 0.4, deep: true }], b: [{ y: 0.3, t: e * 0.5, w: mid / 3 - 0.75, bars: [4, 4], frame: 0 }] }, step: mid * 2 / 3, hide: 'lr' }, ground, detail);
  if (detail < 2) {
    kit.material = 'stone'; f.block(-mid, mid, e - 0.9, e, 0, 0.4); shaped(f, 0, [[2.4, e], [2.4, e + 1.8], ...round(2.4, e + 1.8, 1.4, detail ? 3 : 6)], -0.6, 0.3, true);
    kit.material = 'white'; kit.fan(ringOf(0, 0, 0.95, 16, 0).slice(0, 16).map((v) => f.at(v.x, e + 1.7 + v.z, 0.36)), f.out); kit.material = 'iron'; f.panel(-0.05, 0.05, e + 1.7, e + 2.4, 0.4); f.panel(0, 0.5, e + 1.66, e + 1.74, 0.4);
    kit.material = 'iron'; f.block(-mid + 0.3, mid - 0.3, 3.5, 3.62, 0, 2.6); kit.material = 'stone'; steps(f, 0, mid - 0.6, 0.3, ground, detail);
  }
  // roofs over the platforms on iron posts, a train's length back
  if (d > head + 10) for (const q of [-1, 1]) {
    const x0 = q > 0 ? w / 2 - p * 0.95 : -w / 2 + 0.4, x1 = q > 0 ? w / 2 - 0.4 : -w / 2 + p * 0.95, m = (x0 + x1) / 2;
    kit.material = 'concrete'; kit.box((x0 + x1) / 2, -(d + head) / 2, -1, 0.75, (x1 - x0) / 2, (d - head) / 2, [false, true]);
    kit.material = 'tilePale'; for (const g of [-1, 1]) { kit.quad(v3(m, 5.6, -head), v3(m, 5.6, -d), v3(g > 0 ? x1 : x0, 4.5, -d), v3(g > 0 ? x1 : x0, 4.5, -head), v3(g, 4, 0)); if (detail < 2) { kit.material = 'timber'; kit.quad(v3(m, 5.5, -head), v3(m, 5.5, -d), v3(g > 0 ? x1 : x0, 4.4, -d), v3(g > 0 ? x1 : x0, 4.4, -head), v3(-g, -4, 0)); kit.material = 'tilePale'; } }
    kit.material = 'iron'; if (detail < 2) for (let z = -head - 4; z > -d; z -= detail ? 16 : 7) { kit.box(m, z, 0.7, 5.5, 0.09, 0.09, [false, false]); if (!detail) kit.beam(v3(x0 + 0.3, 4.5, z), v3(x1 - 0.3, 4.5, z), 0.1, 0.12, UP); }
  }
};

/** A round corner with its floors and a cupola, `r` across half: a0 to a1 is the arc that is seen, radians from +x to +z. */
function drumCorner(kit: MeshKit, x: number, z: number, r: number, foot: number, floors: readonly (readonly [number, number])[], top: number, dome: number, skin: Skin, detail: Detail, a0: number, a1: number, m: number) {
  const n = [m * 4, m * 2, m][detail], at = (a: number, y: number, o = 0) => v3(x + Math.cos(a) * (r + o), y, z + Math.sin(a) * (r + o));
  kit.material = skin.wall;
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; kit.quad(at(a, foot), at(b, foot), at(b, top), at(a, top), v3(Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2))); }
  const w = (a1 - a0) / m;
  for (const [y, t] of floors) for (let i = 0; i < m; i++) {
    const c = a0 + (i + 0.5) * w, f = facade(kit, x + Math.cos(c) * r * Math.cos(w * 0.12), z + Math.sin(c) * r * Math.cos(w * 0.12), Math.cos(c), Math.sin(c)), hw = Math.min(0.75, r * w * 0.3), d = r * (1 - Math.cos(w * 0.12)) + 0.06;
    if (detail === 0) { kit.material = skin.trim; f.panel(-hw - 0.2, hw + 0.2, y - 0.2, t + 0.25, d); }
    kit.material = 'glass'; f.panel(-hw, hw, y, t, d + 0.05);
    if (detail === 0) { kit.material = 'white'; f.panel(-0.04, 0.04, y, t, d + 0.08); f.panel(-hw, hw, t - 0.7, t - 0.62, d + 0.08); }
  }
  kit.material = skin.trim;
  if (detail < 2) for (const y of [...floors.slice(1).map((q) => q[0] - 0.75), top - 0.55]) for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, o = y > top - 1 ? 0.6 : 0.3, out = v3(Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2));
    kit.quad(at(a, y, o), at(b, y, o), at(b, y + 0.35, o), at(a, y + 0.35, o), out); kit.quad(at(a, y + 0.35, 0), at(b, y + 0.35, 0), at(b, y + 0.35, o), at(a, y + 0.35, o), UP); if (!detail) kit.quad(at(a, y, 0), at(b, y, 0), at(b, y, o), at(a, y, o), v3(0, -1, 0));
  }
  kit.material = 'lead'; turned(kit, x, z, [[r * 1.02, top - 0.2], [r * 1.02, top + dome * 0.12], [r * 0.94, top + dome * 0.4], [r * 0.68, top + dome * 0.66], [r * 0.3, top + dome * 0.82], [r * 0.2, top + dome * 0.9], [0, top + dome]], [16, 10, 6][detail]);
}

/**
 * hotel: the Astoria (Adaes Bermudes, 1925-26), off the cards of the 1930s and Novais's view over the river: a narrow wedge of five
 * floors with gabled ends, its point rounded under a cupola. The front is the long side to the river, the point is on its right.
 */
export const hotel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, r = Math.min(4.6, d * 0.36), e = h * 0.72, s = e / 5, skin: Skin = { wall: 'plaster', trim: 'stone', roof: 'slate' }, x1 = w / 2 - r, cz = -r, T = detail === 2, foot = footOf(ground, [-w / 2, -d, w / 2, 0]);
  const floors: Row[] = [{ y: 0.5, t: s * 0.72, w: 1.1, rise: 0.5, bars: [2, 2], frame: 0.2 }, ...[1, 2, 3].map((i): Row => ({ y: s * i + 0.55, t: s * i + s * 0.82, w: 0.7, bars: [2, 3], frame: 0.24, head: i < 3 ? 'ledge' : undefined })), { y: s * 4 + 0.6, t: s * 4 + s * 0.72, w: 0.62, bars: [2, 2] }];
  // its back runs aslant to the point
  const a = [-w / 2, -d] as const, b = [x1, cz - r * 0.98] as const, len = Math.hypot(b[0] - a[0], b[1] - a[1]), back = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / len, -(b[0] - a[0]) / len);
  const f = facade(kit, (x1 - w / 2) / 2, 0, 0, 1), H = (x1 + w / 2) / 2, side = facade(kit, -w / 2, -d / 2, -1, 0);
  front(f, -H, H, foot, e, floors, skin, detail, { step: 3.3, land: ground, cellar: false }); front(back, -len / 2, len / 2, foot, e, floors, skin, detail, { step: 3.6, land: ground, cellar: false }); front(side, -d / 2, d / 2, foot, e, floors.slice(1), skin, detail, { step: 4, land: ground, cellar: false });
  kit.material = 'stone';
  if (!T) for (const [g, half] of [[f, H], [back, len / 2], [side, d / 2]] as const) { for (const y of [s, s * 2, s * 4]) ledge(g, -half, half, y - 0.1, y + 0.25, 0.32, detail); ledge(g, -half, half, e - 0.4, e, 0.6, detail); }
  if (detail === 0) { for (let i = 0, n = Math.round(H * 2 / 3.3); i < n; i++) for (const k of [1, 2]) if ((i + k) % 2) balcony(f, -H + (i + 0.5) * 2 * H / n, 1.05, s * k + 0.4, 'stone', 0.7); }
  // mansard on three sides, dormers, two gabled fronts
  const lean = 1.7, top = h * 0.89, A = [v3(-w / 2, e, 0), v3(x1, e, 0), v3(b[0], e, b[1]), v3(a[0], e, a[1])], B = [v3(-w / 2 + lean, top, -lean), v3(x1, top, -lean), v3(b[0], top, b[1] + lean * 0.8), v3(a[0] + lean, top, a[1] + lean)];
  kit.material = 'slate'; kit.loft(A, B); kit.material = 'lead'; kit.quad(B[0], B[1], B[2], B[3], UP);
  if (!T) for (const [u, wide] of [[-H + 3, 2.6], [H - 2.2, 2]] as const) { kit.material = 'plaster'; shaped(f, u, [[wide, e], [wide, e + 3.4], [wide + 0.3, e + 3.5], [wide + 0.3, e + 3.8], ...round(wide + 0.1, e + 3.8, 1.6, detail ? 3 : 6)], -3, 0.35, true); kit.material = 'glass'; f.fill({ u, half: 0.8, y0: e + 0.9, spring: e + 2.6, rise: 0.8 }, 0.4, 5); finial(kit, f.at(u, 0, 0).x, 0, e + 5.2, 1.5, detail, true); }
  if (detail === 0) for (let u = -H + 7.4; u < H - 5; u += 3.3) { kit.material = 'stone'; shaped(f, u, [[0.8, e + 0.3], [0.8, e + 2.2], ...round(0.8, e + 2.2, 0.5, 4)], -1.6, -0.1); kit.material = 'glass'; f.panel(u - 0.5, u + 0.5, e + 0.7, e + 2.1, -0.06); }
  drumCorner(kit, x1, cz, r, foot, [[0.6, s * 0.76], ...[1, 2, 3].map((i) => [s * i + 0.6, s * i + s * 0.8] as const), [s * 4 + 0.5, s * 4 + s * 0.78], [e + 0.6, e + 2.6]], e + 3.4, h - e - 3.4 + 1, skin, detail, -Math.PI * 0.62, Math.PI * 0.5, 6);
  if (!T) { kit.material = 'gold'; turned(kit, x1, cz, [[0.3, h + 0.8], [0.55, h + 1.3], [0.2, h + 1.8], [0, h + 2.4]], 6); }
};

/** bank: Banco de Portugal's house at the Portagem (Adaes Bermudes, 1912): two rich storeys, a rail on top, a small cupola at the right corner. */
export const bank: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, e = h * 0.74, s = e * 0.5, r = Math.min(3, w * 0.13), skin: Skin = { wall: 'yellow', trim: 'stone', roof: 'tile' }, x1 = w / 2 - r, rows: Row[] = [{ y: 1.4, t: s - 1.6, w: 0.75, rise: 0.75, bars: [2, 3], frame: 0.26 }, { y: s + 0.9, t: e - 1.5, w: 0.72, bars: [2, 3], frame: 0.26, head: 'gable' }];
  wing(kit, { box: [-w / 2, -d, x1, 0], eaves: e, rise: 0, roof: 'none', skin, step: 3.2, rows, hide: 'r', bands: [[0, 0.9, 0.14], [s - 0.15, 0.45, 0.28]], quoins: 0.7 }, ground, detail);
  const R = facade(kit, w / 2, -(d + r) / 2, 1, 0), half = (d - r) / 2, foot = footOf(ground, [-w / 2, -d, w / 2, 0]); front(R, -half, half, foot, e, rows, skin, detail, { step: 3.2, land: ground });
  kit.material = skin.wall; kit.quad(v3(x1, foot, -d), v3(w / 2, foot, -d), v3(w / 2, e, -d), v3(x1, e, -d), v3(0, 0, -1));
  kit.material = 'stone'; if (detail < 2) { ledge(R, -half, half, s - 0.15, s + 0.3, 0.28, detail); ledge(R, -half, half, e - 0.4, e, 0.4, detail); rail(facade(kit, 0, 0, 0, 1), -w / 2, x1 - r, e, 1.1, -0.2, 'stone', detail); rail(R, -half, half, e, 1.1, -0.2, 'stone', detail); }
  mansard(kit, [-w / 2 + 0.6, -d + 0.6, w / 2 - 0.6, -0.8], e, h - 1, Math.min(5, d * 0.3), 'tile', 'tile');
  drumCorner(kit, x1, -r, r, foot, [[0.6, s - 0.8], [s + 0.9, e - 1]], e + 1.4, h - e + 0.6, skin, detail, 0, Math.PI / 2, 2);
  const f = facade(kit, 0, 0, 0, 1); portal(f, { u: -w * 0.05, half: 1, top: 3, rise: 0.9, beam: s - 0.2, y0: 0.4, gable: 'none' }, 'stone', detail); if (detail === 0) for (const u of [-w * 0.05]) balcony(f, u, 1.6, s + 0.35, 'stone', 0.8);
};

/** factory: sheds of one storey under toothed roofs behind a front of brick or plaster, a boiler's chimney. look.wall, look.chimney. */
export const factory: Builder = (kit, it, ground, detail, year) => {
  const look = it.look ?? {}, [w, d, h] = it.size, wall = String(look.wall ?? (year >= 1950 ? 'concrete' : 'plaster')), skin: Skin = { wall, trim: wall === 'brick' ? 'stone' : 'brick', roof: 'tilePale' }, e = h * 0.6, fd = Math.min(9, d * 0.3), n = Math.max(2, Math.round(w / 9)), s = w / n, floors = Math.max(1, Math.round(h / 4.6)), k = h * 0.82 / floors;
  wing(kit, { box: [-w / 2, -fd, w / 2, 0], eaves: h * 0.82, rise: h * 0.18, skin, step: 3.8, rows: Array.from({ length: floors }, (_, i): Row => ({ y: i * k + 1.1, t: i * k + k - 1.3, w: 1.05, rise: 0.3, bars: [4, 4], frame: 0.2 })), leave: (face, u, y) => face === 'f' && Math.abs(u) < 2.4 && y < 3 }, ground, detail);
  kit.material = 'door'; facade(kit, 0, 0, 0, 1).panel(-1.8, 1.8, 0, 3.4, 0.08);
  const foot = footOf(ground, [-w / 2, -d, w / 2, -fd]), T = detail === 2;
  for (const [x, q] of [[-w / 2, -1], [w / 2, 1]] as const) front(facade(kit, x, -(d + fd) / 2, q, 0), -(d - fd) / 2, (d - fd) / 2, foot, e, [{ y: 1.4, t: e - 1, w: 1.2, bars: [4, 3], frame: 0.18 }], skin, detail, { step: 5, land: ground });
  front(facade(kit, 0, -d, 0, -1), -w / 2, w / 2, foot, e, [{ y: 1.4, t: e - 1, w: 1.2, bars: [4, 3], frame: 0.18 }], skin, detail, { step: 5, land: ground });
  for (let i = 0; i < n; i++) { // teeth: the steep side of glass to the left
    const a = -w / 2 + i * s, b = a + s, y = e + s * 0.42;
    kit.material = 'glass'; kit.quad(v3(a, e, -fd), v3(a, e, -d), v3(a + s * 0.16, y, -d), v3(a + s * 0.16, y, -fd), v3(-1, 0.4, 0));
    kit.material = 'tilePale'; kit.quad(v3(a + s * 0.16, y, -fd), v3(a + s * 0.16, y, -d), v3(b, e, -d), v3(b, e, -fd), v3(0.5, 1, 0));
    if (!T) { kit.material = wall; kit.tri(v3(a, e, -d), v3(b, e, -d), v3(a + s * 0.16, y, -d), v3(0, 0, -1)); }
  }
  if (look.chimney !== false) { const x = w * 0.36, z = -d * 0.8, H = h * 2.3; kit.material = 'brick'; kit.box(x, z, foot, e + 3, 1.6, 1.6); turned(kit, x, z, [[1.25, e + 3], [0.8, H - 1], [1.05, H - 0.8], [1.05, H]], [12, 8, 5][detail]); }
};

/**
 * statue: a figure on its pedestal. look.who names it on the map only; look.matter: 'marble' (none said) or 'lead' for bronze; look.robe:
 * false for a man in a coat; look.base: 'high' stepped block as D. Dinis's (Francisco Franco, 1950: 14 m in all) or 'plain'.
 */
export const statue: Builder = (kit, it, _ground, detail) => {
  const look = it.look ?? {}, h = it.size[2], w = Math.max(1.2, it.size[0]), b = h * 0.5, half = Math.min(w / 2, h * 0.17), z = -it.size[1] / 2;
  kit.material = 'paving'; if (detail < 2) turned(kit, 0, z, [[half * 2.1, -0.8], [half * 2.1, 0.18]], detail ? 10 : 20);
  kit.material = 'stone';
  if (look.base === 'high') { kit.box(0, z, -0.8, b * 0.42, half * 0.86, half * 0.86); swept(kit, [[-half * 1.05, z - half * 1.05], [half * 1.05, z - half * 1.05], [half * 1.05, z + half * 1.05], [-half * 1.05, z + half * 1.05]], [[-0.1, b * 0.42], [0, b * 0.46], [0, b * 0.84], [-0.35, b * 0.94], [-0.35, b]]); }
  else { kit.box(0, z, -0.8, b * 0.12, half * 1.25, half * 1.25); kit.box(0, z, b * 0.12, b * 0.9, half * 0.85, half * 0.85); kit.box(0, z, b * 0.9, b, half * 1.05, half * 1.05); }
  kit.material = String(look.matter ?? 'marble');
  const t = h - b, n = detail === 0 ? 10 : 6;
  if (detail === 2) { turned(kit, 0, z, [[t * 0.17, b], [t * 0.12, b + t * 0.8], [0, h]], 4); return; }
  if (look.robe === false) {
    for (const s of [-1, 1]) turned(kit, s * t * 0.07, z, [[t * 0.05, b], [t * 0.045, b + t * 0.24], [t * 0.075, b + t * 0.48]], n - 3);
    turned(kit, 0, z, [[t * 0.16, b + t * 0.36], [t * 0.12, b + t * 0.58], [t * 0.16, b + t * 0.78], [t * 0.05, b + t * 0.84]], n);
  } else turned(kit, 0, z, [[t * 0.19, b], [t * 0.17, b + t * 0.2], [t * 0.13, b + t * 0.52], [t * 0.17, b + t * 0.76], [t * 0.05, b + t * 0.84]], n);
  turned(kit, 0, z, [[t * 0.045, b + t * 0.83], [t * 0.07, b + t * 0.88], [t * 0.07, b + t * 0.94], [look.robe === false ? 0 : t * 0.075, h]], n - 2);
  for (const s of [-1, 1]) { const a = v3(s * t * 0.15, b + t * 0.76, z), e = v3(s * t * 0.19, b + t * 0.56, z + t * 0.05), g = v3(s * t * 0.05, b + t * 0.58, z + t * 0.16); kit.beam(a, e, t * 0.075, t * 0.075, v3(0, 0, 1), [true, true]); kit.beam(e, g, t * 0.06, t * 0.06, UP, [true, true]); }
};

/** bandstand: an iron kiosk of eight sides on a stone floor, as in the park by the river (1904). */
export const bandstand: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, r = Math.min(w, d) / 2, z = -d / 2, floor = 1.2, e = h * 0.66, n = 8, a = Math.PI / 8;
  kit.material = 'stone'; turned(kit, 0, z, [[r, Math.min(0, ground(0, z)) - 1], [r, floor - 0.15], [r + 0.12, floor - 0.12], [r + 0.12, floor]], n, a);
  const p = (k: number, o: number, y: number) => v3(Math.cos(a + k * Math.PI / 4) * o, y, z + Math.sin(a + k * Math.PI / 4) * o);
  kit.material = 'green'; for (let k = 0; k < n; k++) { const q = p(k, r * 0.94, 0); if (detail === 2) continue; turned(kit, q.x, q.z, [[0.14, floor], [0.07, floor + 0.7], [0.06, e - 0.5], [0.16, e]], detail ? 4 : 6); }
  if (detail < 2) { kit.material = 'iron'; for (let k = 0; k < n; k++) { if (k === 1) continue; const A = p(k, r * 0.94, 0), B = p(k + 1, r * 0.94, 0), f = facade(kit, (A.x + B.x) / 2, (A.z + B.z) / 2, Math.cos(a + (k + 0.5) * Math.PI / 4), Math.sin(a + (k + 0.5) * Math.PI / 4)), half = r * 0.94 * Math.sin(a); rail(f, -half, half, floor, 0.95, 0, 'iron', detail, false); if (!detail) f.panel(-half, half, e - 0.45, e, 0.02); } }
  kit.material = 'slate'; turned(kit, 0, z, [[r * 1.12, e - 0.05], [r * 1.12, e + 0.12], [r * 0.6, e + (h - e) * 0.42], [r * 0.26, e + (h - e) * 0.62]], n, a); kit.material = 'green'; turned(kit, 0, z, [[r * 0.24, e + (h - e) * 0.55], [r * 0.24, e + (h - e) * 0.8], [r * 0.3, e + (h - e) * 0.82], [0, h]], n, a);
  if (detail === 0) { kit.material = 'timber'; kit.fan(Array.from({ length: n }, (_, k) => p(k, r * 1.1, e - 0.06)), v3(0, -1, 0)); }
  kit.material = 'stone'; steps(facade(kit, 0, z + r * Math.cos(a), 0, 1), 0, 1.1, floor, ground, detail, { landing: 0.35, run: 0.3, spread: false });
};

/** stadium: a field with a running track in a ring of stepped stands; look.roof: a roof over the stand at the front; look.open: the stand on the front only. */
export const stadium: Builder = (kit, it, ground, detail) => {
  const look = it.look ?? {}, [w, d, h] = it.size, z = -d / 2, high = Math.max(2, h * (look.roof ? 0.6 : 0.9)), deep = Math.min(w, d) * 0.13, n = [40, 24, 12][detail], tiers = [Math.max(3, Math.min(9, Math.round(high / 1.1))), 3, 1][detail], base = 0.15;
  // a round-ended ring: half the length straight
  const at = (o: number, i: number): [number, number] => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), rx = w / 2 - o, rz = d / 2 - o, p = 0.62; return [Math.sign(c) * Math.abs(c) ** p * rx, z + Math.sign(s) * Math.abs(s) ** p * rz]; };
  const skip = (i: number) => look.open && at(0, i + 0.5)[1] < z + d * 0.18;
  const q = (o0: number, y0: number, o1: number, y1: number, i: number, out: ReturnType<typeof v3>) => { const [a, b, c, e] = [at(o0, i), at(o0, i + 1), at(o1, i + 1), at(o1, i)]; kit.quad(v3(a[0], y0, a[1]), v3(b[0], y0, b[1]), v3(c[0], y1, c[1]), v3(e[0], y1, e[1]), out); };
  const foot = footOf(ground, [-w / 2, -d, w / 2, 0]);
  for (let i = 0; i < n; i++) {
    const [x, y] = at(0, i + 0.5), out = v3(x / (w / 2), 0, (y - z) / (d / 2));
    if (skip(i)) continue;
    kit.material = 'concrete'; q(0, foot, 0, high, i, out);
    for (let t = 0; t < tiers; t++) { const a = high * (t + 1) / tiers, o = deep * (tiers - t - 1) / tiers, b = deep * (tiers - t) / tiers; kit.material = 'concrete'; q(o, a, b, a, i, UP); q(b, a - high / tiers, b, a, i, out.clone().negate()); }
  }
  kit.material = 'orange'; for (let i = 0; i < n; i++) { const a = at(deep, i), b = at(deep, i + 1); kit.tri(v3(a[0], base, a[1]), v3(b[0], base, b[1]), v3(0, base, z), UP); }
  kit.material = 'leaf'; const X = w / 2 - deep - 9, Z = d / 2 - deep - 9; kit.quad(v3(-X, base + 0.05, z - Z), v3(X, base + 0.05, z - Z), v3(X, base + 0.05, z + Z), v3(-X, base + 0.05, z + Z), UP);
  if (detail === 0) { kit.material = 'white'; for (const [a, b, c, e] of [[-X + 3, z - Z + 3, X - 3, z - Z + 3.15], [-X + 3, z + Z - 3.15, X - 3, z + Z - 3], [-X + 3, z - Z + 3, -X + 3.15, z + Z - 3], [X - 3.15, z - Z + 3, X - 3, z + Z - 3], [-0.08, z - Z + 3, 0.08, z + Z - 3]]) kit.quad(v3(a, base + 0.08, b), v3(c, base + 0.08, b), v3(c, base + 0.08, e), v3(a, base + 0.08, e), UP); }
  if (look.roof) { const half = w * 0.36, f = facade(kit, 0, 0, 0, 1); kit.material = 'concrete'; f.panel(-half, half, foot, h - 1, 0.1); for (const [y, o] of [[h, 1], [h - 0.6, -1]] as const) kit.quad(v3(-half, y + o * 0.01, 1.5), v3(half, y + o * 0.01, 1.5), v3(half, y - 1, -deep - 2), v3(-half, y - 1, -deep - 2), v3(0, o, 0)); kit.quad(v3(-half, h - 1.6, -deep - 2), v3(half, h - 1.6, -deep - 2), v3(half, h - 1, -deep - 2), v3(-half, h - 1, -deep - 2), v3(0, 0, -1)); if (detail < 2) for (let i = 0; i <= 8; i++) kit.box(-half + i * half / 4, -deep * 0.4, high * 0.5, h - 0.8, 0.16, 0.16, [false, false]); }
};
