import type { Builder } from '../build.ts';
import { facade, footOf, v3, type Box, type Detail, type MeshKit } from './modernParts.ts';
import { almedina, eastWing, library, light, subRipas, westHouses } from './pequenitosAlmedina.ts';
import { DOWN, group, person, plaque, square, turned, UP } from './pequenitosParts.ts';
import { ASHLAR, band, bars, column, disc, obelisk, pierced, pointed, tiles, TRIM, U0, V1, type Hole, type Site } from './pequenitosPatioParts.ts';

/*
 * The south half of the House of Coimbra, round the same court as the Via Latina (pequenitosCoimbra.ts). The photograph gaps1-649 («Coimbra, patio») looks at it from the south, the postcards delcampe-498649699,
 * 498649702, 1168730309 and 250074121 from the west and from the court; 1461711664 shows its east portal edge-on. Their cameras were solved together with the corners they share and with the laser survey
 * of 2024: the median miss is 1.7 points of a picture, 1 to 2 cm here. All measures are in the frame of the park: u to the east, v to the south, heights over its paths.
 * Not seen on any of them, and so left plain: the north side of the east tower, the back of the east wing, the room behind the library door.
 */
/** The gallery of two storeys, seven bays, open right through to the court. */
function gallery({ kit, detail, foot, g, X, Z, n }: Site) {
  const mid = 18.92, p = 0.851, half = p * 3.5, F = 59.9, B = 58.6, m = n(10, 6, 4), T = 0.12, axes = Array.from({ length: 8 }, (_, i) => -half + i * p), holes = axes.slice(1).map(u => ({ u: u - p / 2, half: 0.36, y0: 1.24, spring: 1.25, rise: 0.36 })); const box = (v0: number, v1: number, e = 0): Box => g.to([mid - half - e, v0, mid + half + e, v1]);
  for (const u of [15.9, 21.94]) { const q = g.to([u - 0.03, B, u + 0.06, F]); kit.material = TRIM; kit.box((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 1.24, 2.66, 0.045, 0.6, [false, false]); } // the joints with the towers
  kit.material = 'white'; g.block([mid - half, B - 0.1, mid + half, F + 0.1], 0.19, { wall: 'white', trim: TRIM, roof: 'tileOld' }, {}, TRIM);
  for (const [v, s] of [[F, 1], [B, -1]] as const) {
    kit.material = TRIM; const f = pierced(kit, X(mid), Z(v) + s * T / 2, 0, s, -half, half, 1.24, 1.84, holes, T, m);
    if (detail < 2) { for (const h of holes) f.surround(h, 0.05, 0.014, m, false); f.block(-half, half, 1.8, 1.84, 0, 0.03); if (!detail) for (const u of axes.slice(1, 7)) { disc(f, u, 1.655, 0.055, 0.012, 12); disc(f, u, 1.655, 0.03, 0.024, 8, 1, 0.012); } }
    axes.forEach((u, i) => { const x = X(mid) + u * s, z = Z(v), end = i === 0 || i === 7; kit.material = TRIM; // (the last ones stand half in the towers)
      if (end) kit.box(x, z, 0.19, 2.66, 0.065, 0.062, [false, true]);  else { column(kit, x, z, 0.19, 1.22, 0.048, detail); if (detail < 2) kit.box(x, z, 1.2, 1.245, 0.07, 0.07, [true, false]); column(kit, x, z, 2.05, 2.66, 0.032, detail); }
      if (detail === 2) kit.box(x, z, 1.9, 2.05, 0.13, 0.08, [false, true]); else { kit.box(x, z, 1.9, 1.93, 0.145, 0.095, [false, true]); kit.box(x, z, 1.93, 2.02, 0.12, 0.075, [false, false]); kit.box(x, z, 2.02, 2.05, 0.14, 0.09, [true, true]); } });
    for (let i = 0; i < 7; i++) { const a = axes[i], b = axes[i + 1], at = (u: number, y: number) => v3(X(mid) + u, y, Z(v)); bars(kit, at(a + 0.14, 1.92), at(b - 0.14, 1.92), 0.16, 6, detail); if (v === B && i === 3) continue; // the way in from the court
      kit.material = TRIM; f.block(a + 0.05, b - 0.05, 0.4, 0.47, -T / 2 - 0.05, -T / 2 + 0.05); facade(kit, X(mid), Z(v), 0, -s).panel(-b + 0.05, -a - 0.05, 0.4, 0.47, 0.05); if (detail) { f.panel(a, b, 0.19, 0.4, -T / 2); facade(kit, X(mid), Z(v), 0, -s).panel(-b, -a, 0.19, 0.4, 0); } else for (let k = 0; k < 7; k++) kit.box(X(mid) + s * (a + (k + 0.5) * p / 7), Z(v), 0.19, 0.4, 0.03, 0.025, [false, false]); }
  }
  kit.material = TRIM; const slab = box(B - 0.1, F + 0.1); band(kit, slab, 1.84, 1.9, 0.001, 0.03); kit.quad(v3(slab[0], 1.84, slab[1]), v3(slab[2], 1.84, slab[1]), v3(slab[2], 1.84, slab[3]), v3(slab[0], 1.84, slab[3]), DOWN);
  const beam = box(B - 0.06, F + 0.06); band(kit, beam, 2.66, 2.72, 0.001, 0.001, false); kit.quad(v3(beam[0], 2.66, beam[1]), v3(beam[2], 2.66, beam[1]), v3(beam[2], 2.66, beam[3]), v3(beam[0], 2.66, beam[3]), DOWN); band(kit, beam, 2.72, 2.81, 0.025, 0.05);
  g.tiled([mid - half, B - 0.14, mid + half, F + 0.14], 2.84, 3.14, 'x', { wall: TRIM, trim: TRIM, roof: 'tileOld' }, 0.09); for (const [v, s] of [[F + 0.24, 1], [B - 0.24, -1]] as const) tiles(facade(kit, X(mid), Z(v), 0, s), -half, half, 2.79, 0, detail, 0.36);
  if (detail < 2) { kit.material = TRIM; const f = facade(kit, X(mid), Z(F + 0.11), 0, 1); f.block(-0.06, 0.06, 2.72, 2.84, 0, 0.05); kit.material = 'door'; const e = facade(kit, X(21.99), Z(59.25), -1, 0); e.fill({ u: 0, half: 0.24, y0: 0.19, spring: 1.15, rise: 0 }, 0.012, 1); e.fill({ u: 0, half: 0.2, y0: 1.9, spring: 2.55, rise: 0 }, 0.012, 1); kit.material = TRIM; e.surround({ u: 0, half: 0.24, y0: 0.19, spring: 1.15, rise: 0 }, 0.07, 0.03, 1); }
}

/** The stepped tower at the east end: a plain shaft with a shield, a terrace, a room with two arches and two round windows to each side, a smaller step under iron railings. */
function steppedTower({ kit, detail, foot, g, X, Z, n }: Site) {
  const low: Box = g.to([21.99, 58.3, 23.6, 59.9]), x = X(22.795), z = Z(59.1), m = n(10, 6, 4), h = 0.5; kit.material = ASHLAR;
  for (const [nx, nz, a, l] of [[0, 1, 0.8, 0.805], [1, 0, 0.805, 0.8], [0, -1, 0.8, 0.805], [-1, 0, 0.805, 0.8]] as const) { const f = facade(kit, x + nx * a, z + nz * a, nx, nz), slit: Hole = { u: 0.24, half: 0.055, y0: 0.86, spring: 1.49, rise: 0.055 }; kit.material = ASHLAR;
    if (nz === 1 && detail < 2) { f.wall(-l, l, foot, 3.68, [slit], 6, { depth: 0.14, reveal: ASHLAR, back: 'dark' }); kit.material = ASHLAR; kit.quad(f.at(0.185, 0.86, 0), f.at(0.295, 0.86, 0), f.at(0.31, 0.78, 0.02), f.at(0.17, 0.78, 0.02), UP);
      const arch = { u: -0.08, half: 0.1, y0: 2.3, spring: 2.38, rise: 0.1 }; f.surround(arch, 0.05, 0.008, m); // a blind arch let into the blocks
      { const u = -0.05; kit.material = TRIM; plaque(f, u, 2.98, 3.36, 0.24, 0, 0.055, detail); f.block(u - 0.09, u + 0.09, 3.38, 3.42, 0, 0.07); if (!detail) { for (const k of [-0.085, -0.03, 0.03, 0.085]) { const q = f.at(u + k, 0, 0.045); turned(kit, q.x, q.z, [[0.02, 3.42], [0.034, 3.49], [0.02, 3.55], [0, 3.58]], 6); } for (const s of [-1, 1]) { const q = f.at(u + s * 0.135, 0, 0.03); turned(kit, q.x, q.z, [[0, 3.06], [0.03, 3.1], [0.02, 3.18], [0.035, 3.28], [0, 3.36]], 6); } } const q = f.at(u, 0, 0.03); turned(kit, q.x, q.z, [[0, 2.86], [0.04, 2.92], [0.08, 2.99]], n(8, 5, 4)); } }
    else f.panel(-l, l, foot, 3.68, 0);
    // the balustrade of the terrace: five posts, iron between
    kit.material = TRIM; for (let i = 0; i < 5; i++) { const u = -l + 0.055 + (2 * l - 0.11) * i / 4; if (i < 4) { const p = f.at(u, 0, -0.05); if (detail < 2) { kit.box(p.x, p.z, 3.74, 3.94, 0.05, 0.05, [false, true]); } else if (i === 0) kit.box(p.x, p.z, 3.74, 3.94, 0.06, 0.06, [false, true]); } }
    if (detail < 2) for (let i = 0; i < 4; i++) { const u = (k: number) => -l + 0.055 + (2 * l - 0.11) * k / 4; bars(kit, f.at(u(i) + 0.05, 3.74, -0.05), f.at(u(i + 1) - 0.05, 3.74, -0.05), 0.17, 7, detail); } }
  kit.material = TRIM; band(kit, low, 3.68, 3.74, 0.02, 0.045);
  // the room above: its walls lean in a little
  const t = 0.11, holes = [-0.215, 0.215].map(u => ({ u, half: 0.105, y0: 4.24, spring: 4.58, rise: 0.105 })); kit.material = TRIM; band(kit, [x - h, z - h, x + h, z + h], 3.74, 4.02, 0.03, 0.03, true);
  for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) { kit.material = 'white'; const f = detail === 2 ? facade(kit, x + nx * h, z + nz * h, nx, nz) : pierced(kit, x + nx * h, z + nz * h, nx, nz, -h, h, 4.02, 5.3, holes, t, m); if (detail === 2) { f.panel(-h, h, 4.02, 5.3, 0); kit.material = 'dark'; for (const o of holes) f.fill(o, 0.01, 4); continue; }
    kit.material = TRIM; for (const s of [-1, 1]) f.block(s > 0 ? h - 0.1 : -h, s > 0 ? h : -h + 0.1, 4.02, 5.3, 0, 0.018, false, false); f.block(-h + 0.1, h - 0.1, 4.82, 4.86, 0, 0.022); disc(f, 0, 5.05, 0.105, 0.02, n(14, 8, 6), 0.72); kit.material = 'dark'; disc(f, 0, 5.05, 0.075, 0.026, n(12, 8, 6), 0.68, 0.02); }
  kit.material = TRIM; const q: Box = [x - h, z - h, x + h, z + h]; band(kit, q, 5.3, 5.36, 0.02, 0.06, false); band(kit, q, 5.36, 5.42, 0.11, 0.13);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { kit.box(x + a * 0.45, z + b * 0.45, 5.42, 5.68, 0.06, 0.06, [false, true]); if (detail < 2) kit.box(x + a * 0.45, z + b * 0.45, 5.68, 5.71, 0.075, 0.075, [true, true]); }
  if (detail < 2) for (const f of square(kit, x, z, 0, 1, 0.45)) bars(kit, f.at(-0.39, 5.43, 0), f.at(0.39, 5.43, 0), 0.2, 8, detail);
  kit.material = TRIM; kit.box(x, z, 5.42, 5.86, 0.24, 0.24, [false, false]); band(kit, [x - 0.24, z - 0.24, x + 0.24, z + 0.24], 5.86, 5.91, 0.03, 0.04); turned(kit, x, z, [[0.26, 5.91], [0.2, 5.98], [0.05, 6.05], [0, 6.07]], n(12, 8, 4));
}

/** The gateway east of it: a pointed passage, over it a stepped gable that carries a little temple with a dome. */
function gateway({ kit, detail, foot, g, X, Z, n }: Site) {
  g.block([23.7, 58.9, 24.8, 59.5], 3.2, { wall: ASHLAR, trim: TRIM, roof: ASHLAR }, {}, ASHLAR); // the wall that ties it to the stepped tower
  const u0 = 24.45, u1 = 26.95, mid = 25.72, F = 59.9, B = 58.5, m = n(12, 8, 6), arch: Hole = { u: 0, half: 0.8, y0: foot, spring: 1.06, rise: 0.84 }; kit.material = ASHLAR;
  const f = pierced(kit, X(mid), Z(F), 0, 1, u0 - mid, u1 - mid, foot, 2.16, [arch], F - B, m); if (detail < 2) { f.surround({ ...arch, y0: 1.06 }, 0.13, 0.014, m, false); for (const [a, b] of [[u0 - mid, -0.8], [0.8, u1 - mid]]) f.block(a, b, 1.03, 1.09, 0, 0.035); }
  for (const [u, s] of [[u0, -1], [u1, 1]] as const) facade(kit, X(u), Z((F + B) / 2), s, 0).panel(-(F - B) / 2, (F - B) / 2, foot, 2.16, 0); g.deck(g.to([u0, B, u1, F]), 2.16); band(kit, g.to([u0, B, u1, F]), 2.14, 2.2, 0.02, 0.045);
  // the gable: two slopes, a shoulder, the slab under the temple
  const line = [[-0.82, 2.2], [0.82, 2.2], [0.6, 2.62], [0.6, 2.72], [0.5, 2.74], [0.46, 3.1], [-0.46, 3.1], [-0.5, 2.74], [-0.6, 2.72], [-0.6, 2.62]] as const, c = 25.62 - mid, P = (d: number) => line.map(([a, y]) => f.at(a + c, y, d)), a = P(0), b = P(-(F - B)); kit.fan([a[0], a[1], a[2], a[9]], f.out); kit.fan([a[9], a[2], a[3], a[8]], f.out); kit.fan([a[7], a[4], a[5], a[6]], f.out); for (const q of [[0, 1, 2, 9], [9, 2, 3, 8], [7, 4, 5, 6]]) kit.fan(q.map(i => b[i]), f.out.clone().negate()); for (let i = 1; i < 10; i++) { const j = (i + 1) % 10, o = v3(line[j][1] - line[i][1], line[i][0] - line[j][0], 0); if (i !== 5) kit.quad(a[i], a[j], b[j], b[i], o); }
  kit.material = ASHLAR; g.block([26.1, B + 0.1, u1, F - 0.25], 3.02, { wall: ASHLAR, trim: TRIM, roof: ASHLAR }, {}, ASHLAR, 2, 2.16); // the block beside it, set back
  const x = X(25.62), z = Z(59.2), h = 0.52; kit.material = TRIM; band(kit, [x - h, z - h, x + h, z + h], 3.1, 3.17, 0.06, 0.08);
  for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) column(kit, x + s * 0.43, z + t * 0.43, 3.17, 3.86, 0.042, detail); kit.material = ASHLAR; facade(kit, x, z - 0.4, 0, 1).block(-0.36, 0.36, 3.17, 3.6, -0.06, 0); facade(kit, x, z - 0.46, 0, -1).panel(-0.36, 0.36, 3.17, 3.6, 0);
  kit.material = TRIM; const q: Box = [x - h, z - h, x + h, z + h]; band(kit, q, 3.86, 3.92, 0.001, 0.001, false); kit.quad(v3(q[0], 3.86, q[1]), v3(q[2], 3.86, q[1]), v3(q[2], 3.86, q[3]), v3(q[0], 3.86, q[3]), DOWN); band(kit, q, 3.92, 3.99, 0.03, 0.07);
  turned(kit, x, z, [[0.34, 3.99], [0.34, 4.02], [0.31, 4.12], [0.23, 4.22], [0.12, 4.28], [0.09, 4.3], [0.09, 4.42], [0.12, 4.43], [0.12, 4.45], [0.06, 4.5], [0.025, 4.53], [0.015, 4.66], [0, 4.7]], n(16, 10, 6)); if (detail < 2) for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) turned(kit, x + s * 0.5, z + t * 0.5, [[0.03, 3.99], [0.02, 4.02], [0.045, 4.07], [0.02, 4.12], [0, 4.14]], n(8, 5, 4));
  kit.material = 'white'; g.block([23.6, 58.9, u0, 59.6], 2.86, { wall: 'white', trim: TRIM, roof: TRIM }, {}, TRIM); // the wall that joins it to the tower
}

/** The dome of the Old Cathedral in small: rows of glazed scales, a lantern of columns, the angel. */
function scaled(kit: MeshKit, x: number, z: number, y: number, r: number, h: number, detail: Detail) {
  const at = (t: number, q: number, a: number) => { const e = t * Math.PI / 2; return v3(x + Math.cos(a) * (Math.cos(e) * r * 0.86 + r * 0.14 * (1 - t) + q), y + Math.sin(e) * h, z + Math.sin(a) * (Math.cos(e) * r * 0.86 + r * 0.14 * (1 - t) + q)); }, top = 0.86;
  kit.material = 'azulejo'; const n = [20, 12, 6][detail], m = [6, 4, 2][detail]; for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, b = (k + 1) / n * Math.PI * 2; kit.quad(at(i / m * top, 0, a), at(i / m * top, 0, b), at((i + 1) / m * top, 0, b), at((i + 1) / m * top, 0, a), v3(Math.cos((a + b) / 2), 0.4, Math.sin((a + b) / 2))); }
  if (detail < 2) { const R = (q: number) => Array.from({ length: n }, (_, k) => at(0, q, k / n * Math.PI * 2)); kit.fan(R(0), DOWN); }
  if (detail) return; const rows = 9, w = 22;
  for (let i = 0; i < rows; i++) for (let k = 0; k < w; k++) { const c = (k + (i % 2) / 2) / w * Math.PI * 2, d = Math.PI / w * 0.94, hi = Math.min(top, (i + 1.15) / rows * top), lo = Math.max(0, (i - 0.05) / rows * top), mid = lo + (hi - lo) * 0.35; kit.material = (i + k) % 2 ? 'azulejo' : 'marble'; kit.fan([at(hi, 0.004, c - d), at(hi, 0.004, c + d), at(mid, 0.02, c + d), at(lo, 0.024, c + d * 0.45), at(lo, 0.024, c - d * 0.45), at(mid, 0.02, c - d)], v3(Math.cos(c), 0.5, Math.sin(c))); }
}

/** The tower of the Old Cathedral: its south front between two buttresses, the belfry, the dome. */
function domedTower({ kit, detail, foot, g, X, Z, n }: Site) {
  const cx = X(14.7), cz = Z(58.255), m = n(10, 6, 4), S = 59.75, skin = { wall: ASHLAR, trim: TRIM, roof: ASHLAR };
  // the shaft; what stands between the buttresses is set back
  const f = facade(kit, X(14.77), Z(S), 0, 1), w = 0.64, twin = (a: number, half: number, y0: number, spring: number): Hole[] => [-1, 1].map(s => ({ u: a + s * (half / 2 + 0.03), half: half / 2 - 0.03, y0, spring, rise: half / 2 - 0.03 })); kit.material = ASHLAR;
  for (const s of [-1, 1]) f.panel(s * 0.68 - 0.045, s * 0.68 + 0.045, foot, 3.62, -0.01); // to the buttresses
  const low = twin(0.02, 0.56, 0.42, 1.04), high = twin(0, 0.24, 2.5, 2.84); if (detail === 2) { f.panel(-w, w, foot, 3.62, 0); kit.material = 'dark'; for (const o of [...low, ...high]) f.fill(o, 0.01, 4); }
  else { f.wall(-w, w, foot, 1.95, low, m, { depth: 0.16, reveal: TRIM, back: 'dark' }); kit.material = ASHLAR; f.wall(-w, w, 1.95, 3.62, high, m, { depth: 0.12, reveal: TRIM, back: 'dark' }); kit.material = TRIM;
    f.surround({ u: 0.02, half: 0.6, y0: 0.42, spring: 1.07, rise: 0.74 }, 0.05, 0.03, m + 2); for (const o of low) f.surround({ ...o, y0: o.spring }, 0.03, 0.018, m, false); // the pointed arch round two round ones, a rose of eight petals over them
    { const y = 1.49; disc(f, 0.02, y, 0.115, 0.012, n(16, 8, 6)); kit.material = 'dark'; disc(f, 0.02, y, 0.05, 0.02, 8, 1, 0.012); if (!detail) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; disc(f, 0.02 + Math.cos(a) * 0.062, y + Math.sin(a) * 0.062, 0.024, 0.02, 6, 1, 0.012); } }
    kit.material = TRIM; for (const u of [-0.58, 0.02, 0.62]) { const p = f.at(u, 0, 0.03); column(kit, p.x, p.z, 0.42, 1.06, 0.038, detail); } f.block(-w, w, 0.36, 0.42, 0, 0.08); f.block(-w, w, foot, 0.1, 0, 0.05);
    f.surround({ u: 0, half: 0.27, y0: 2.5, spring: 2.82, rise: 0.27 }, 0.05, 0.02, m); for (const u of [-0.29, -0.035, 0.035, 0.29]) { const p = f.at(u, 0, 0.025); column(kit, p.x, p.z, 2.5, 2.84, 0.02, detail); } f.block(-0.36, 0.36, 2.44, 2.5, 0, 0.05); }
  // a narrow roof of tiles on brackets over the lower arch
  { const y = 2.1; kit.material = 'tileOld'; kit.quad(f.at(-w, y, 0.3), f.at(w, y, 0.3), f.at(w, y + 0.18, 0), f.at(-w, y + 0.18, 0), v3(0, 1, 0.6)); if (detail < 2) kit.quad(f.at(-w, y - 0.01, 0.3), f.at(w, y - 0.01, 0.3), f.at(w, y - 0.01, 0), f.at(-w, y - 0.01, 0), DOWN); tiles(f, -w, w, y - 0.02, 0.32, detail, 0.55); if (detail < 2) { kit.material = TRIM; f.block(-w, w, 2.03, 2.09, 0, 0.2); for (let i = 0; i < 5; i++) { const u = -0.54 + i * 0.27; f.block(u - 0.035, u + 0.035, 1.95, 2.03, 0, 0.14); } } }
  kit.material = ASHLAR; pointed(f, -w + 0.1, w - 0.06, 4, 3.62, 0.26, 0.17, 0.12, detail); g.deck(g.to([13.68, 57.3, 15.9, S]), 3.6); { const [a, b, c, d] = g.to([13.68, 57.3, 15.9, S]); kit.quad(v3(a, 3.595, b), v3(c, 3.595, b), v3(c, 3.595, d), v3(a, 3.595, d), DOWN); }
  for (const [a, b] of [[13.68, 14.07], [15.43, 15.89]]) { g.block([a, 59.3, b, 60.2], 3.66, skin, {}, ASHLAR); const q = facade(kit, X((a + b) / 2), Z(60.2), 0, 1), l = (b - a) / 2; kit.material = ASHLAR; pointed(q, -l, l, 2, 3.66, 0.25, 0.16, 0.13, detail); pointed(facade(kit, X(a), Z(59.75), -1, 0), -0.4, 0.28, 2, 3.66, 0.25, 0.16, 0.13, detail); pointed(facade(kit, X(b), Z(59.75), 1, 0), -0.28, 0.4, 2, 3.66, 0.25, 0.16, 0.13, detail); if (detail < 2) q.block(-l, l, foot, 0.12, 0, 0.05); }
  facade(kit, X(13.68), Z(58.5), -1, 0).panel(-1.3, 1.3, foot, 3.6, 0); facade(kit, X(15.89), Z(59), 1, 0).panel(-0.9, 0.9, foot, 3.6, 0);
  // the belfry: two arches to each side, seen through
  const h = 0.814, t = 0.16, holes = [-0.215, 0.215].map(u => ({ u, half: 0.115, y0: 4.02, spring: 4.47, rise: 0.115 }));
  for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) { kit.material = ASHLAR; if (detail === 2) { const q = facade(kit, cx + nx * h, cz + nz * h, nx, nz); q.panel(-h, h, 3.5, 4.9, 0); kit.material = 'dark'; for (const o of holes) q.fill(o, 0.01, 4); continue; }
    const q = pierced(kit, cx + nx * h, cz + nz * h, nx, nz, -h, h, 3.5, 4.9, holes, t, m); kit.material = TRIM; for (const o of holes) { q.surround(o, 0.03, 0.012, m, false); q.surround({ ...o, half: 0.165, rise: 0.165 }, 0.035, 0.028, m, false); }
    for (const u of [-0.385, -0.045, 0.045, 0.385]) { const p = q.at(u, 0, 0.018); column(kit, p.x, p.z, 4.02, 4.47, 0.026, detail); } for (const [a, b] of [[-h, -0.35], [0.35, h]]) q.block(a, b, 4.47, 4.51, 0, 0.03); q.block(-0.45, 0.45, 3.98, 4.02, 0, 0.03); }
  kit.material = ASHLAR; const Q: Box = [cx - h, cz - h, cx + h, cz + h]; if (detail < 2) kit.fan([v3(Q[0] + t, 3.98, Q[1] + t), v3(Q[2] - t, 3.98, Q[1] + t), v3(Q[2] - t, 3.98, Q[3] - t), v3(Q[0] + t, 3.98, Q[3] - t)], UP); kit.material = TRIM; band(kit, Q, 4.88, 4.99, 0.01, 0.1);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = cx + a * 0.76, z = cz + b * 0.76; kit.box(x, z, 4.99, 5.14, 0.085, 0.085, [false, true]); if (detail < 2) kit.box(x, z, 5.14, 5.17, 0.1, 0.1, [true, true]); obelisk(kit, x, z, 5.17, 0.47, 0.14, detail); }
  if (detail < 2) for (const q of square(kit, cx, cz, 0, 1, 0.76)) { for (const u of [-0.27, 0.27]) { const p = q.at(u, 0, 0); kit.material = TRIM; kit.box(p.x, p.z, 4.99, 5.19, 0.06, 0.06, [false, true]); if (u < 0) turned(kit, p.x, p.z, [[0.02, 5.19], [0.05, 5.24], [0.05, 5.28], [0, 5.34]], n(8, 5, 4)); } for (const [a, b] of [[-0.67, -0.33], [-0.21, 0.21], [0.33, 0.67]]) bars(kit, q.at(a, 5, 0), q.at(b, 5, 0), 0.16, 4, detail); }
  kit.material = TRIM; turned(kit, cx, cz, [[0.72, 4.99], [0.72, 5.06]], n(20, 12, 6)); scaled(kit, cx, cz, 5.05, 0.68, 0.86, detail);
  kit.material = TRIM; turned(kit, cx, cz, [[0.27, 5.86], [0.27, 5.9], [0.23, 5.92], [0.23, 5.99], [0.26, 6], [0.26, 6.03], [0.13, 6.04], [0.13, 6.42], [0.2, 6.43], [0.2, 6.47], [0.24, 6.5], [0.24, 6.53], [0.19, 6.55], [0.17, 6.64], [0.1, 6.72], [0.03, 6.75], [0.03, 6.78], [0.05, 6.81], [0.05, 6.85], [0, 6.89]], n(16, 10, 6));
  if (detail < 2) for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; column(kit, cx + Math.cos(a) * 0.17, cz + Math.sin(a) * 0.17, 6.03, 6.43, 0.024, 1); }
  kit.material = 'iron'; const up = (y: number, u = 0) => v3(cx + u, y, cz); kit.beam(up(6.88), up(7.74), 0.014, 0.014, v3(1, 0, 0)); kit.beam(up(7.62, -0.09), up(7.62, 0.09), 0.014, 0.014, UP);
  if (detail < 2) { person(kit, cx - 0.03, cz, 6.9, 0.48, 0, detail ? 'still' : 'raised', 1, -1); for (const s of [1, -1]) kit.fan([[0.02, 7.28], [0.11, 7.31], [0.19, 7.12], [0.22, 6.96], [0.1, 7.06], [0.02, 7.1]].map(([u, y]) => up(y, u)), v3(0, 0, s)); }
}

/** The wing west of that tower: a loggia of paired arches under a tiled roof, a great round arch with a smaller one on twisted columns in it; behind it the battlements. */
function westWing({ kit, detail, foot, g, X, Z, n }: Site) {
  const u0 = 10, u1 = 13.68, F = 60.1, mid = (u0 + u1) / 2, l = (u1 - u0) / 2, f = facade(kit, X(mid), Z(F), 0, 1), m = n(12, 7, 4), U = (u: number) => u - mid, skin = { wall: 'white', trim: TRIM, roof: 'tileOld' };
  // what the trees leave to see are the two arches by the tower; the next pair repeats them
  const pair = (c: number): Hole[] => [-0.205, 0.205].map(s => ({ u: U(c) + s, half: 0.165, y0: 2.06, spring: 2.38, rise: 0.165 })), high = [...pair(11.2), ...pair(13.13)], low = [11.2, 13].map(c => ({ u: U(c), half: 0.47, y0: 0.42, spring: 1.07, rise: 0.47 }));
  kit.material = 'white'; if (detail === 2) { f.panel(-l, l, foot, 2.72, 0); kit.material = 'dark'; for (const o of [...low, ...high]) f.fill(o, 0.01, 4); }
  else { f.wall(-l, l, foot, 1.96, low, m, { depth: 0.2, reveal: TRIM, back: 'dark' }); kit.material = 'white'; f.wall(-l, l, 1.96, 2.72, high, m, { depth: 0.16, reveal: TRIM, back: 'dark' }); kit.material = TRIM; f.block(-l, l, 1.98, 2.06, 0, 0.05); f.block(-l, l, foot, 0.06, 0, 0.05);
    for (const o of low) { f.surround({ ...o, y0: 1.07 }, 0.1, 0.03, m, false); const s = { u: o.u - 0.02, half: 0.25, y0: 0.42, spring: 1.06, rise: 0.25 }; f.surround({ ...s, y0: s.spring }, 0.05, -0.05, m, false); for (const q of [-1, 1]) { const p = f.at(s.u + q * 0.275, 0, -0.07); column(kit, p.x, p.z, 0.42, 1.08, 0.036, detail); } f.block(o.u - 0.47, o.u + 0.47, 0.34, 0.42, 0, 0.06); }
    for (const c of [11.2, 13.13]) for (const s of [-0.4, 0, 0.4]) { const p = f.at(U(c) + s, 0, 0.02); column(kit, p.x, p.z, 2.06, 2.4, 0.024, detail); } { const p = f.at(l - 0.1, 0, 0.05); turned(kit, p.x, p.z, [[0.03, 1.55], [0.09, 1.66], [0.09, 1.72], [0.05, 1.76], [0.05, 2.6], [0.08, 2.68], [0.08, 2.72]], n(8, 5, 4)); } } // the slender shaft on a bracket in the corner
  // the west end, known from the later card: a wide pointed arch with a window in its shade, a roof of tiles on the slope, over it a wall with battlements of its own and an arched window
  { const c = 59.06, w = facade(kit, X(u0), Z(c), -1, 0), o: Hole = { u: 0, half: 0.95, y0: foot, spring: 0.62, rise: 1.42 }; kit.material = 'white'; if (detail < 2) { w.wall(-1.56, 1.04, foot, 2.56, [o], n(16, 10, 6), { depth: 0.3, reveal: 'white', back: 'white' }); kit.material = ASHLAR; w.surround({ ...o, y0: 0.62 }, 0.1, 0.03, n(16, 10, 6), false); light(facade(kit, X(u0 + 0.3), Z(c), -1, 0), -0.5, 0.2, 0.78, 1.18, detail, 0.05); } else w.panel(-1.56, 1.04, foot, 2.56, 0); }
  { const q = 0.55, a = 57.5, P = (u: number, v: number, y: number) => v3(X(u), y, Z(v)), w = facade(kit, X(u0 + q), Z((a + 59.45) / 2), -1, 0), h = (59.45 - a) / 2, o: Hole = { u: 58.72 - (a + 59.45) / 2, half: 0.24, y0: 2.9, spring: 2.92, rise: 0.24 }; kit.material = 'tileOld'; kit.quad(P(u0 - 0.12, a, 2.5), P(u0 - 0.12, F + 0.1, 2.5), P(u0 + q, F + 0.1, 2.86), P(u0 + q, a, 2.86), UP); tiles(facade(kit, X(u0 - 0.12), Z((a + F) / 2), -1, 0), -(F - a) / 2, (F - a) / 2 + 0.1, 2.47, 0.02, detail, 0.5); kit.material = TRIM; kit.quad(P(u0 - 0.12, a, 2.49), P(u0 - 0.12, F + 0.1, 2.49), P(u0, F + 0.1, 2.49), P(u0, a, 2.49), DOWN);
    g.block([u0 + q, a, u0 + 1.9, 59.45], 3.56, { ...skin, wall: ASHLAR }, {}, ASHLAR); if (detail < 2) { kit.material = 'dark'; w.fill(o, 0.008, m); kit.material = TRIM; w.surround({ ...o, y0: 2.92 }, 0.06, 0.03, m, false); } kit.material = ASHLAR; pointed(w, -h, h, 6, 3.56, 0.4, 0.2, 0.13, detail); pointed(facade(kit, X(u0 + q + 0.67), Z(59.45), 0, 1), -0.6, 0.67, 4, 3.56, 0.4, 0.2, 0.13, detail); pointed(facade(kit, X(u0 + 1.9), Z((a + 59.45) / 2), 1, 0), -h, -0.1, 3, 3.56, 0.4, 0.2, 0.13, detail); }
  const e = 0.12, P = (u: number, v: number, y: number) => v3(X(u), y, Z(v)); kit.material = 'tileOld'; kit.quad(P(u0 - e, F + e, 2.7), P(u1, F + e, 2.7), P(u1, 58.3, 3.05), P(u0 - e, 58.3, 3.05), UP); kit.material = TRIM; f.block(-l, l, 2.64, 2.72, 0, 0.07); kit.quad(P(u0 - e, F + e, 2.7), P(u1, F + e, 2.7), P(u1, F, 2.69), P(u0 - e, F, 2.69), DOWN); tiles(facade(kit, X(mid), Z(F + e), 0, 1), -l - e, l, 2.68, 0.02, detail, 0.19); kit.material = 'white'; kit.fan([P(u0, F, 2.7), P(u0, 58.3, 2.7), P(u0, 58.3, 3.04)], v3(-1, 0, 0)); kit.material = TRIM; kit.fan([P(u0 - e, F, 2.69), P(u0 - e, 58.3, 2.69), P(u0 - e, 58.3, 3.05), P(u0 - e, F + e, 2.7)], v3(-1, 0, 0)); kit.quad(P(u0 - e, F, 2.69), P(u0, F, 2.69), P(u0, 58.3, 2.69), P(u0 - e, 58.3, 2.69), DOWN);
  g.block([u0, 57.7, u1, 58.3], 3.5, { ...skin, wall: ASHLAR }, {}, ASHLAR); const w = facade(kit, X(mid), Z(58.3), 0, 1); kit.material = ASHLAR; pointed(w, -l + 0.02, l - 0.02, 12, 3.5, 0.26, 0.17, 0.13, detail); if (detail < 2) { kit.material = TRIM; w.block(-l, l, 3.46, 3.5, 0, 0.02); }
  // the round turret by the corner of the tower of Almedina: a broad shaft, a skirt of plaster that draws in to a small lantern under a hat of iron
  const k = n(20, 10, 6), tx = X(9.27), tz = Z(57.86), R = 0.43; kit.material = 'white'; turned(kit, tx, tz, [[R, foot], [R, 1.47]], k); kit.material = TRIM; turned(kit, tx, tz, [[R + 0.02, 1.45], [R + 0.07, 1.48], [R + 0.07, 1.53], [R + 0.02, 1.56]], k); kit.material = 'white'; turned(kit, tx, tz, [[R + 0.01, 1.55], [R - 0.08, 1.64], [R - 0.17, 1.76], [0.2, 1.9], [0.155, 2.02], [0.15, 2.3]], k, 0, 'open'); kit.material = 'stoneDark'; turned(kit, tx, tz, [[0.21, 2.28], [0.21, 2.31], [0.13, 2.38], [0.07, 2.47], [0.03, 2.6], [0, 2.62]], k); if (detail < 2) { kit.material = 'iron'; turned(kit, tx, tz, [[0.012, 2.58], [0.012, 2.68], [0.03, 2.72], [0.012, 2.76], [0.01, 2.86], [0, 2.88]], 5);
    const q = facade(kit, tx, tz, -0.84, 0.54); kit.material = 'dark'; q.fill({ u: 0.02, half: 0.03, y0: 2.06, spring: 2.24, rise: 0 }, 0.152, 1); const w = facade(kit, tx - 0.84 * (R - 0.02), tz + 0.54 * (R - 0.02), -0.84, 0.54); light(w, 0.16, 0.07, 0.94, 1.36, 1, 0.045); }
}

export const pequenitosPatio: Builder = (kit, it, ground, detail) => {
  const foot = footOf(ground, [-it.size[0] / 2, -it.size[1], it.size[0] / 2, 0]), s: Site = { kit, detail, foot, g: group(kit, detail, foot, U0, V1), X: u => u - U0, Z: v => v - V1, n: (a, b, c) => [a, b, c][detail] };
  gallery(s); steppedTower(s); gateway(s); domedTower(s); westWing(s); subRipas(s); almedina(s); westHouses(s); library(s); eastWing(s);
};
