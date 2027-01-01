import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { v3 } from './medievalKit.ts';
import { facade, footOf, shaped, steps } from './modernParts.ts';

/**
 * saoJose: the parish church of Alvaro da Fonseca, 1954-62. Dossier: sites/coimbra-timeline/dossiers/sao-jose/README.md, ticket 469.
 *   KNOWN: place, plan and every height by the laser of 2024, to about 0.2 m; arches, slits, the loggias at the corners, the tower's clock and lantern by photographs of 2014-21.
 *   GUESSED: the depth of the porch, the ceiling of the galleries, the windows of the low ring on its far side.
 * The two angels, Saint Joseph over the middle arch and the reliefs belong to the sculpture pass.
 */
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const NAVE = 7.3, SIDE = 11.5, PORCH = 7.6, FRONT = -1.05, GABLE = -6.65, CROSS0 = -35.05, CROSS1 = -42.05, APSE = -48.4, CHOIR = 6.9, RING = 11.1;

export const saoJose: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, far = detail === 2, foot = footOf(ground, [-SIDE, -60, SIDE, 0]), f = facade(kit, 0, FRONT, 0, 1);
  /** A long wall facing east or west, spoken to by z. */
  const long = (s: number, x: number) => { const g = facade(kit, s * x, 0, s, 0), U = (z: number) => -s * z; return { g, U, panel: (z0: number, z1: number, y0: number, y1: number, d = 0) => g.panel(Math.min(U(z0), U(z1)), Math.max(U(z0), U(z1)), y0, y1, d) }; };
  const slab = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => { kit.material = 'white'; kit.box((x0 + x1) / 2, (z0 + z1) / 2, y0, y1, (x1 - x0) / 2, (z1 - z0) / 2, [true, true]); };
  const slits = (g: ReturnType<typeof facade>, u: number, y0: number, y1: number, n: number, gap: number, w: number) => { kit.material = 'dark'; for (let i = 0; i < n; i++) { const c = u + (i - (n - 1) / 2) * gap; g.panel(c - w, c + w, y0, y1, 0.03); } };

  // the porch: three pointed arches in stone bands, upright fins over them, two plain piers, a flat deck
  const holes = [-5.1, 0, 5.1].map(u => ({ u, half: 1.65, y0: 0, spring: 1.4, rise: 3.7 }));
  kit.material = 'white';
  if (far) { f.panel(-PORCH, PORCH, foot, 10.9, 0); kit.material = 'dark'; for (const o of holes) f.fill(o, 0.1, 2); kit.material = 'limeSmoke'; f.panel(-6.2, 6.2, 6, 10.7, 0.08); }
  else {
    if (foot < 0) f.panel(-PORCH, PORCH, foot, 0, 0);
    f.wall(-PORCH, PORCH, 0, 10.9, holes, near ? 12 : 6, { depth: 0.6, reveal: 'marble' });
    const D = -3.1; kit.material = 'white'; f.panel(-PORCH, PORCH, 0, 5.4, D);
    kit.quad(f.at(-PORCH, 5.4, -0.6), f.at(PORCH, 5.4, -0.6), f.at(PORCH, 5.4, D), f.at(-PORCH, 5.4, D), DOWN);
    for (const s of [-1, 1]) facade(kit, s * PORCH, FRONT - 1.55, -s, 0).panel(-1.55, 1.55, 0, 5.4, 0);
    kit.material = 'paving'; kit.quad(f.at(-PORCH, 0.02, 0), f.at(PORCH, 0.02, 0), f.at(PORCH, 0.02, D), f.at(-PORCH, 0.02, D), UP);
    kit.material = 'door'; f.panel(-1.3, 1.3, 0.02, 3.6, D + 0.06);
    const n = near ? 26 : 13, w = 12.4 / n, low = (u: number) => { const x = Math.min(...holes.map(o => Math.abs(u - o.u))); return 5.75 - (x / 2.55) ** 2 * 2.3; };
    kit.material = 'limeSmoke'; for (let i = 0; i < n; i++) { const u = -6.2 + (i + 0.5) * w; f.panel(u - w / 2, u + w / 2, low(u), 10.85, 0.02); }
    kit.material = 'white'; for (let i = 0; i <= n; i++) { const u = -6.2 + i * w, h = near ? 0.13 : 0.24; f.block(u - h, u + h, low(u), 10.85, 0, near ? 0.26 : 0.2); }
    kit.material = 'yellow'; for (const o of holes) f.surround(o, 0.72, 0.36, near ? 12 : 6);
    kit.material = 'marble'; for (const s of [-1, 1]) f.block(s > 0 ? 6.3 : -PORCH, s > 0 ? PORCH : -6.3, foot, 10.85, 0, 0.32);
    f.block(-0.55, 0.55, 5.9, 6.7, 0, 0.7); // the corbel of Saint Joseph
  }
  kit.material = 'white'; for (const s of [-1, 1]) long(s, PORCH).panel(GABLE, FRONT, foot, 10.9);
  slab(-8, GABLE - 0.1, 8, -0.66, 10.85, 11.2); kit.material = 'lead'; kit.quad(v3(-7.8, 11.22, GABLE), v3(7.8, 11.22, GABLE), v3(7.8, 11.22, -0.9), v3(-7.8, 11.22, -0.9), UP);
  if (!far) {
    kit.material = 'marble'; kit.box(0, -2.15, 11.2, 11.55, 3.1, 0.8, [false, true]); kit.box(0, -2.15, 11.55, 12.2, 0.75, 0.6, [false, true]);
    kit.box(0, -2.15, 12.2, 16.4, 0.2, 0.2, [false, true]); kit.box(0, -2.15, 14.9, 15.3, 1.15, 0.2, [true, true]);
  }
  // the gable that stands over the porch in front of the nave's roof
  kit.material = 'white'; shaped(facade(kit, 0, GABLE, 0, 1), 0, [[7.75, 11.2], [7.75, 11.75], [0, 15]], -0.5, 0, true);

  // the nave and the straight part of the choir under one roof, then the half round
  for (const s of [-1, 1]) {
    const w = long(s, NAVE); kit.material = 'white'; w.panel(CROSS0, GABLE, foot, 11.35); long(s, CHOIR).panel(APSE, CROSS1, foot, 11.35);
    if (!far) { slab(...(s > 0 ? [NAVE, CROSS0, 7.75, GABLE - 0.5] : [-7.75, CROSS0, -NAVE, GABLE - 0.5]) as [number, number, number, number], 11.1, 11.38); slab(...(s > 0 ? [CHOIR, APSE, 7.75, CROSS1] : [-7.75, APSE, -CHOIR, CROSS1]) as [number, number, number, number], 11.1, 11.38); }
    kit.material = 'tile'; kit.quad(v3(s * 7.7, 11.33, GABLE - 0.4), v3(s * 7.7, 11.33, APSE), v3(0, 14.5, APSE), v3(0, 14.5, GABLE - 0.4), v3(s * 0.4, 1, 0));
    // the strip of light over the gallery's roof, one group to a bay
    for (let i = 0; i < 7; i++) { const z = -33 + i * 3.87; if (near) slits(w.g, w.U(z), 9.7, 10.9, 7, 0.45, 0.13); else { kit.material = 'dark'; if (!far) w.panel(z - 1.4, z + 1.4, 9.7, 10.9, 0.04); } }
    const c = long(s, CHOIR); if (!far) slits(c.g, c.U(-45.6), 5.2, 10.5, 7, 0.62, 0.14);
  }
  const m = near ? 32 : far ? 8 : 16, arc = (r: number, a: number, y: number) => v3(Math.cos(a) * r, y, APSE - Math.sin(a) * r);
  for (let i = 0; i < m / 2; i++) {
    const a = i / m * Math.PI * 2, b = (i + 1) / m * Math.PI * 2, c = (a + b) / 2, out = v3(Math.cos(c), 0, -Math.sin(c));
    kit.material = 'white'; kit.quad(arc(CHOIR, a, foot), arc(CHOIR, b, foot), arc(CHOIR, b, 11.35), arc(CHOIR, a, 11.35), out);
    kit.quad(arc(RING, a, foot), arc(RING, b, foot), arc(RING, b, 3.4), arc(RING, a, 3.4), out);
    if (!far) { kit.quad(arc(CHOIR, a, 11.1), arc(CHOIR, b, 11.1), arc(7.75, b, 11.1), arc(7.75, a, 11.1), DOWN); kit.quad(arc(7.75, a, 11.1), arc(7.75, b, 11.1), arc(7.75, b, 11.38), arc(7.75, a, 11.38), out); kit.quad(arc(RING, a, 3.25), arc(RING, b, 3.25), arc(11.5, b, 3.28), arc(11.5, a, 3.28), DOWN); }
    kit.material = 'tile'; kit.tri(arc(7.75, a, 11.38), arc(7.75, b, 11.38), v3(0, 14.5, APSE), out.clone().add(UP));
    kit.quad(arc(11.5, a, 3.28), arc(11.5, b, 3.28), arc(CHOIR, b, 4.8), arc(CHOIR, a, 4.8), out.clone().multiplyScalar(0.35).add(UP));
  }
  // tall slits in groups all round the choir (from the middle distance too: one dark field made the pale drum black)
  if (!far) for (let i = 0; i < 5; i++) for (let j = -3; j <= 3; j++) {
    const as = (i + 0.5) / 5 * Math.PI + j * 0.076, half = Math.PI / m, at = Math.floor(as / 2 / half) * 2 * half + half, a = near ? as : Math.min(at + half - 0.022, Math.max(at - half + 0.022, as)), q = near ? CHOIR - 0.03 : CHOIR * Math.cos(half) / Math.cos(a - at), o = near ? a : at;
    const g = facade(kit, Math.cos(a) * q, APSE - Math.sin(a) * q, Math.cos(o), -Math.sin(o)); kit.material = 'dark'; g.panel(-0.13, 0.13, 5.2, 10.5, 0.04);
  }
  // the low ring of vestries: a straight piece on either side, small barred windows, pale plastered piers standing up through its eaves
  for (const s of [-1, 1]) {
    const w = long(s, RING); kit.material = 'white'; w.panel(APSE, CROSS1, foot, 3.4); if (!far) { kit.quad(v3(s * RING, 3.25, APSE), v3(s * RING, 3.25, CROSS1), v3(s * 11.5, 3.28, CROSS1), v3(s * 11.5, 3.28, APSE), DOWN); }
    kit.material = 'tile'; kit.quad(v3(s * 11.5, 3.28, APSE), v3(s * 11.5, 3.28, CROSS1), v3(s * CHOIR, 4.8, CROSS1), v3(s * CHOIR, 4.8, APSE), v3(s * 0.35, 1, 0));
    if (far) continue;
    kit.material = 'door'; w.panel(-44.9, -43.9, 0, 2.3, 0.04);
    if (near) { kit.material = 'limeSmoke'; for (const z of [-43.35, -45.45]) { kit.box(s * (RING + 0.1), z, foot, 3.8, 0.45, 0.28, [false, true]); kit.box(s * (RING - 0.05), z, 3.8, 4.55, 0.28, 0.2, [false, true]); } }
    if (near) for (const t of [13, 46, 76]) { const a = t * Math.PI / 180, x = s * Math.cos(a) * RING, z = APSE - Math.sin(a) * RING; kit.material = 'limeSmoke'; turned(kit, x, z, [[0.45, foot], [0.45, 3.8], [0.28, 3.85], [0.22, 4.5], [0, 4.55]], 4, Math.PI / 4 + a * s); }
    const pane = (g: ReturnType<typeof facade>, u: number) => { kit.material = 'glass'; g.panel(u - 0.5, u + 0.5, 1.1, 2.2, 0.03); if (near) { kit.material = 'iron'; for (let i = 0; i < 5; i++) g.panel(u - 0.4 + i * 0.2 - 0.015, u - 0.4 + i * 0.2 + 0.015, 1.1, 2.2, 0.07); } };
    for (const z of [-46.6, -48]) pane(w.g, w.U(z));
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 11 * Math.PI, c = s * Math.cos(a), d = -Math.sin(a), r = RING - 0.02; pane(facade(kit, c * r, APSE + d * r, c, d), 0); }
  }

  // the crossing's arms: plain gables with a cross cut in outline
  const mid = -38.9;
  for (const s of [-1, 1]) {
    const w = long(s, SIDE), g = facade(kit, s * SIDE, mid, s, 0); kit.material = 'white'; w.panel(CROSS1, CROSS0, foot, 11.2); for (const z of [CROSS0, CROSS1]) { const y = 13.3 - Math.abs(z - mid) * 0.546; kit.quad(v3(s * SIDE, 11.2, mid), v3(s * SIDE, 11.2, z), v3(s * SIDE, y, z), v3(s * SIDE, 13.3, mid), v3(s, 0, 0)); }
    for (const [z, n] of [[CROSS0, 1], [CROSS1, -1]] as const) { const h = facade(kit, s * (CHOIR + SIDE) / 2, z, 0, n), l = (SIDE - CHOIR) / 2; kit.material = 'white'; h.panel(-l, l, foot, 13.3 - Math.abs(z - mid) * 0.546, 0); if (n < 0 && !far) slits(h, 0, 5.6, 10.2, 3, 0.42, 0.06); }
    kit.material = 'tile';
    for (const n of [-1, 1]) {
      kit.material = 'tile'; { const e = far ? SIDE + 0.05 : 12.15, o = far ? (n > 0 ? CROSS0 - mid : mid - CROSS1) + 0.05 : 4.2, y = 13.5 - o * 0.56; kit.quad(v3(s * e, y, mid + n * o), v3(s * 3, y, mid + n * o), v3(s * 3, 13.5, mid), v3(s * e, 13.5, mid), v3(0, 1, n * 0.55)); }
      if (far) continue;
      kit.material = 'white'; // the eave and the raking edge: one pale band, seen from below too
      const a = v3(s * 12.15, 11.13, mid + n * 4.2), b = v3(s * 12.15, 13.48, mid), a0 = v3(s * 12.15, 10.88, mid + n * 4.2), b0 = v3(s * 12.15, 13.2, mid);
      kit.quad(a0, b0, b, a, v3(s, 0, 0)); kit.quad(a0, b0, v3(s * SIDE, 13.2, mid), v3(s * SIDE, 10.88, mid + n * 4.2), DOWN);
      kit.quad(v3(s * NAVE, 10.88, mid + n * 4.2), a0, a, v3(s * NAVE, 11.13, mid + n * 4.2), v3(0, 0, n)); kit.quad(v3(s * NAVE, 10.88, mid + n * 4.2), v3(s * SIDE, 10.88, mid + n * 4.2), v3(s * SIDE, 10.88, n > 0 ? CROSS0 : CROSS1), v3(s * NAVE, 10.88, n > 0 ? CROSS0 : CROSS1), DOWN); // out to the wall only: beyond it the raking soffit goes on
      { const z = n > 0 ? CROSS0 : CROSS1, y = 10.88 + (4.2 - Math.abs(z - mid)) * 0.5524; kit.tri(v3(s * SIDE, 10.88, mid + n * 4.2), v3(s * SIDE, 10.88, z), v3(s * SIDE, y, z), v3(s, 0, 0)); }
    }
    if (!far) { kit.material = 'dark'; const line = (u0: number, u1: number, y0: number, y1: number) => g.panel(u0, u1, y0, y1, 0.03), t = 0.05;
      for (const e of [-1, 1]) { const o = e * 0.28; line(o - t, o + t, 1.1, 8.6); line(o - t, o + t, 9.1, 10.7); for (const y of [8.6, 9.1]) line(e > 0 ? 0.28 : -1.6, e > 0 ? 1.6 : -0.28, y - t, y + t); line(e * 1.6 - t, e * 1.6 + t, 8.55, 9.15); } line(-0.33, 0.33, 10.65, 10.75); }
    kit.material = 'stone'; if (near) w.g.block(Math.min(w.U(CROSS0), w.U(CROSS1)), Math.max(w.U(CROSS0), w.U(CROSS1)), foot, 0.9, 0, 0.06);

    // the gallery beside the nave: seven pointed arches (Street View, June 2026; the way to the tower stands before the seventh on its side), three slits over each, and at the street an open corner on one round column
    const END = -6.3, U = [w.U(CROSS0), w.U(END)].sort((a, b) => a - b), bays = [0, 1, 2, 3, 4, 5, 6].slice(0, s > 0 ? 7 : 6).map(i => w.U(-33 + i * 3.87)).sort((a, b) => a - b), arches = bays.map(u => ({ u, half: 1.35, y0: 0, spring: 1.2, rise: 3.1 }));
    kit.material = 'white';
    if (near) {
      if (foot < 0) w.g.panel(U[0], U[1], foot, 0, 0);
      w.g.wall(U[0], U[1], 0, 9.05, arches, 10, { depth: 0.55, reveal: 'marble' });
      kit.material = 'white'; kit.quad(v3(s * (SIDE - 0.55), 5.8, CROSS0), v3(s * NAVE, 5.8, CROSS0), v3(s * NAVE, 5.8, END), v3(s * (SIDE - 0.55), 5.8, END), DOWN);
      w.g.panel(U[0], U[1], 4.35, 5.8, -0.55); // the inner side of the arched wall over the crowns is the ceiling's edge
      // its inner wall is ochre, with a window at the street's end
      const inner = long(s, NAVE + 0.02); kit.material = 'yellow'; inner.panel(CROSS0, END - 0.2, 0.02, 5.8); if (s > 0) slits(inner.g, inner.U(-9.8), 0.9, 2.6, 3, 0.42, 0.06);
      kit.material = 'paving'; kit.quad(v3(s * SIDE, 0.02, CROSS0), v3(s * NAVE, 0.02, CROSS0), v3(s * NAVE, 0.02, END), v3(s * SIDE, 0.02, END), UP);
      facade(kit, s * (NAVE + SIDE) / 2, END - 0.2, 0, -1).panel(-2.1, 2.1, 0, 5.8, 0);
    } else { w.g.panel(U[0], U[1], foot, 9.05, 0); kit.material = 'plywood'; for (const o of arches) w.g.fill(o, 0.08, far ? 2 : 4); } // (from afar the ochre inner wall in the shade)
    if (!far) { kit.material = 'yellow'; for (const o of arches) w.g.surround(o, 0.42, 0.1, near ? 10 : 4); for (const u of bays) slits(w.g, u, 6.2, 8.5, 3, 0.42, 0.06); }
    const e = facade(kit, s * (NAVE + SIDE) / 2, END, 0, 1); kit.material = 'yellow'; e.panel(-2.1, 2.1, foot, 9.05, 0); kit.material = 'dark'; if (!far) { e.panel(-1.1, 1.1, 0.02, 4.6, 0.04); kit.material = 'white'; }
    const x0 = s > 0 ? NAVE : -12.15, x1 = s > 0 ? 12.15 : -NAVE;
    slab(x0, CROSS0, x1, -1.74, 9.05, 9.4); kit.material = 'lead'; kit.quad(v3(x0, 9.42, CROSS0), v3(x1, 9.42, CROSS0), v3(x1, 9.42, GABLE), v3(x0, 9.42, GABLE), UP);
    kit.material = 'white';
    if (far) kit.box(s * 11.2, -2.4, foot, 9.05, 0.28, 0.28, [false, false]);
    else {
      kit.material = 'marble'; turned(kit, s * 11.2, -2.4, [[0.29, foot], [0.26, 9.05]], near ? 14 : 8);
      const step = [[s * 9.4, -2.15, 1.8, 0.2], [s * 11.3, (END - 2.1) / 2, 0.2, (-2.1 - END) / 2]]; for (const [x, z, a, b] of step) kit.box(x, z, foot, 0.75, a, b, [false, true]);
      kit.material = 'paving'; kit.quad(v3(s * PORCH, 0.02, END), v3(s * SIDE, 0.02, END), v3(s * SIDE, 0.02, -2), v3(s * PORCH, 0.02, -2), UP);
    }
  }

  // the link to the tower and the tower: four plain corners, three dark slits up each side, a clock, a round lantern
  const X = -18.6, Z = -9.8, B = 2.45, base = footOf(ground, [X - 3, Z - 3, -SIDE, Z + 3]);
  kit.material = 'white'; kit.box((X + B - SIDE) / 2, -10.2, base, 9.4, (-SIDE - X - B) / 2, 2.2, [false, true]);
  if (!far) for (const n of [-1, 1]) slits(facade(kit, (X + B - SIDE) / 2 - 0.1, -10.2 + n * 2.2, 0, n), 0, 0.8, 8.9, 3, 0.42, 0.07);
  kit.material = 'white'; kit.box(X, Z, base, 30, B, B, [false, false]);
  if (!far) for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const g = facade(kit, X + nx * B, Z + nz * B, nx, nz); kit.material = 'white'; for (const u of [-1, 1]) g.block(u * 2.02 - 0.58, u * 2.02 + 0.58, base, 30, 0, 0.15);
    slits(g, 0, 0.9, 26.2, 3, 0.44, 0.08);
    const disc = (r: number, d: number, mat: 'dark' | 'white') => { kit.material = mat; const n = near ? 20 : 8; kit.fan(Array.from({ length: n }, (_, i) => g.at(Math.cos(i / n * Math.PI * 2) * r, 28 + Math.sin(i / n * Math.PI * 2) * r, d)), g.out); };
    disc(1.08, 0.04, 'dark'); disc(0.98, 0.07, 'white');
    kit.material = 'dark'; if (near) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = Math.sin(a) * 0.82, y = 28 + Math.cos(a) * 0.82; g.panel(c - 0.05, c + 0.05, y - 0.08, y + 0.08, 0.09); }
    g.panel(-0.03, 0.03, 28, 28.72, 0.09); g.panel(-0.5, 0, 27.96, 28.04, 0.09);
    if (near) { kit.material = 'iron'; const r = facade(kit, X + nx * 3, Z + nz * 3, nx, nz); for (let i = 0; i <= 14; i++) r.panel(-3 + i * 3 / 7 - 0.02, -3 + i * 3 / 7 + 0.02, 30.3, 31.3, 0); r.panel(-3, 3, 31.26, 31.32, 0); const q = facade(kit, X + nx * 3, Z + nz * 3, -nx, -nz); q.panel(-3, 3, 31.26, 31.32, 0); }
  }
  slab(X - 3.12, Z - 3.12, X + 3.12, Z + 3.12, 29.95, 30.3);
  const n = near ? 16 : far ? 5 : 8; kit.material = 'door'; turned(kit, X, Z, [[1.62, 30.3], [1.62, 36.3]], n);
  if (!far) { kit.material = 'white'; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; facade(kit, X + Math.sin(a) * 1.6, Z + Math.cos(a) * 1.6, Math.sin(a), Math.cos(a)).block(-0.2, 0.2, 30.3, 36.3, 0, 0.22); }
    if (near) { kit.material = 'dark'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = facade(kit, X + Math.sin(a) * 1.63, Z + Math.cos(a) * 1.63, Math.sin(a), Math.cos(a)); for (let y = 30.9; y < 36; y += 0.42) g.panel(-0.38, 0.38, y, y + 0.1, 0.02); } } }
  kit.material = 'white'; turned(kit, X, Z, [[1.6, 36.25], [2.4, 36.3], [2.4, 36.7], [0.7, 36.95], ...(far ? [[0.9, 38.4], [0, 39.4]] : [[0.45, 37.4], [0.72, 37.7], [0.95, 38.4], [0.7, 39.1], [0, 39.4]])] as [number, number][], n);
  if (!far) { kit.material = 'iron'; kit.box(X, Z, 39.3, 42.4, 0.05, 0.05, [false, true]); kit.box(X, Z, 41.2, 41.3, 0.75, 0.05, [true, true]); }
  kit.material = 'paving'; steps(f, 0, 7.9, 0, ground, detail, { landing: 1.2 });
};
