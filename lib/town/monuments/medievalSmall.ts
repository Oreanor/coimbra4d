import { UP, boxFaces, domeProfile, edge, facade, latin, swept, rect, turned, v3, type Facade } from './medievalKit.ts';
import { belfry, corbels, flat, flight, hole, hood, horseshoe, orders, parapet, pierced, props, pyramid, string, teeth, tiled, towerBox, twin, under, wing, type Box, type Rows, type Teeth } from './medievalParts.ts';
import type { Ground, Monument } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

// The smaller buildings, each by its kind and `size`.

/**
 * A friday mosque of the 9th-11th centuries: a walled court, a hall of parallel aisles under their own roofs running to the back wall, a
 * square minaret by the gate. That Coimbra's stood under the Sé Velha is a tradition nobody has proved or disproved (Alarcão 2021,
 * pp. 163-164): its place and look here are a guess, after those of Mértola and Córdoba.
 */
const STEPPED: Teeth = { w: 0.6, gap: 0.45, h: 0.8, thick: 0.35, peak: 0.45 };
export const mosque: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, court = d * 0.42, eaves = 5, wall = 4.6, foot = under(ground, [-W, -d, W, 0]), m = Math.min(4.8, w * 0.2), n = Math.max(3, Math.round(w / 4.6) | 1);
  // the court's walls with the gate, a gallery along either side
  const front = facade(kit, 0, 0, 0, 1);
  kit.material = 'white'; front.panel(-W, W, foot, wall, 0); kit.material = 'plaster'; for (const s of [-1, 1]) facade(kit, s * W, -court / 2, s, 0).panel(-court / 2, court / 2, foot, wall, 0);
  if (detail < 2) { kit.material = 'white'; front.block(-2.6, 2.6, foot, wall + 0.8, 0, 0.5); const g = facade(kit, 0, 0.5, 0, 1); horseshoe(g, 0, 1.15, 0, 2, detail); kit.material = 'white'; teeth(g, -2.6, 2.6, wall + 0.8, detail, STEPPED); flight(g, 0, 1.5, 0, ground, detail); }
  kit.material = 'white'; for (const [f, half] of [[front, W], [facade(kit, -W, -court / 2, -1, 0), court / 2], [facade(kit, W, -court / 2, 1, 0), court / 2]] as [Facade, number][]) { kit.material = 'white'; const c = f.at(0, 0, -0.5), b = facade(kit, c.x, c.z, -f.out.x, -f.out.z); b.panel(-half, half, -0.5, wall, 0); kit.quad(f.at(-half, wall, 0), f.at(half, wall, 0), f.at(half, wall, -0.5), f.at(-half, wall, -0.5), UP); teeth(f, -half, half, wall, detail, STEPPED); }
  kit.material = 'paving'; flat(kit, [-W + 0.5, -court, W - 0.5, -0.5], 0.06);
  if (detail < 2) { kit.material = 'stoneOld'; for (const { f, half } of boxFaces(kit, -1.6, -court / 2 - 1.6, 1.6, -court / 2 + 1.6)) f.block(-half, half, -0.2, 0.55, -0.35, 0); kit.material = 'water'; flat(kit, [-1.25, -court / 2 - 1.25, 1.25, -court / 2 + 1.25], 0.35); }
  const gal = Math.min(3, w * 0.12); for (const s of [-1, 1]) {
    const f = facade(kit, s * (W - 0.5 - gal), -court / 2 - 0.5, -s, 0), half = court / 2 - 0.9, k = Math.max(2, Math.round(half * 2 / 2.7));
    kit.material = 'white'; if (detail === 0) f.wall(-half, half, -0.4, 3.5, Array.from({ length: k }, (_, i) => hole(-half + (i + 0.5) * half * 2 / k, half * 2 / k - 0.7, 0, 2.7)), 8, { depth: 0.45, reveal: 'plaster', back: 'dark' }); else f.panel(-half, half, -0.4, 3.5, 0);
    kit.material = 'tile'; const x0 = s * (W - 0.4), x1 = s * (W - 0.8 - gal); kit.quad(v3(x0, 4.3, -0.5), v3(x0, 4.3, -court), v3(x1, 3.3, -court), v3(x1, 3.3, -0.5), v3(-s * 0.3, 1, 0));
  }
  // the hall
  const z0 = -d + 0.6, len = d - court - 0.6, aw = (w - 1.6) / (n + 0.6), hall: Box = [-W, z0, W, -court];
  for (const [i, { f, half }] of boxFaces(kit, ...hall).entries()) {
    kit.material = i ? 'plaster' : 'white'; f.panel(-half, half, foot, eaves + 0.5, 0);
    if (i) { props(f, Array.from({ length: Math.round(half * 2 / 4) + 1 }, (_, k) => Math.max(-half + 0.5, Math.min(half - 0.5, -half + k * half * 2 / Math.round(half * 2 / 4)))), 0.9, 0.7, foot, eaves - 0.4, detail); if (detail < 2 && i !== 2) { kit.material = 'dark'; const k = Math.round(half * 2 / 4); for (let j = 0; j < k; j++) f.fill(hole(-half + (j + 0.5) * half * 2 / k, 0.7, 2.8, 3.9), 0.05, 5); } }
    kit.material = i ? 'plaster' : 'white'; teeth(f, -half, half, eaves + 0.5, detail, STEPPED); const c = f.at(0, 0, -0.35), b = facade(kit, c.x, c.z, -f.out.x, -f.out.z); b.panel(-half, half, eaves - 0.6, eaves + 0.5, 0); kit.quad(f.at(-half, eaves + 0.5, 0), f.at(half, eaves + 0.5, 0), f.at(half, eaves + 0.5, -0.35), f.at(-half, eaves + 0.5, -0.35), UP);
  }
  const f = facade(kit, 0, -court, 0, 1);
  for (let i = 0; i < n; i++) {
    const c = (i - (n - 1) / 2), mid = c === 0, half = (mid ? aw * 0.8 : aw / 2), x = mid ? 0 : Math.sign(c) * (aw * 0.8 + (Math.abs(c) - 0.5) * aw), b: Box = [x - half, z0 + 0.4, x + half, -court - 0.4];
    horseshoe(f, x, half * 0.52, 0, mid ? 2.3 : 2.1, detail, { back: 'dark', frame: 'plaster' });
    tiled(kit, b, eaves - 0.3 + (mid ? 0.9 : 0), eaves - 0.3 + half * 0.75 + (mid ? 0.9 : 0), 'z', detail, { wall: 'white', over: 0 });
    if (mid) for (const s of [-1, 1]) { kit.material = 'white'; facade(kit, s * half, (b[1] + b[3]) / 2, s, 0).panel(-len / 2 + 0.4, len / 2 - 0.4, eaves - 0.6, eaves + 0.65, 0); }
  }
  // the niche that shows the way to Mecca stands out of the back wall
  kit.material = 'white'; const niche: Box = [-1.6, -d - 0.6, 1.6, z0]; for (const [i, { f: g, half }] of boxFaces(kit, ...niche).entries()) if (i) g.panel(-half, half, foot, 4, 0); kit.material = 'tile'; pyramid(kit, niche, 4, 5.2, 0.2, detail);
  // the minaret
  const tower: Box = [-W, -m, -W + m, 0], up = Math.max(9, h * 0.8), small: Box = [-W + m * 0.24, -m * 0.76, -W + m * 0.76, -m * 0.24];
  kit.material = 'stoneOld'; for (const { f: g, half } of towerBox(kit, [tower[0] - 0.15, tower[1], tower[2], 0.15], foot, up, detail, { teeth: STEPPED, breast: 0.3 })) if (detail < 2) { for (const y of [up * 0.5, up * 0.78]) twin(g, 0, half * 0.8, y, y + 1.8, detail); string(g, -half, half, up * 0.7, detail, { m: 'brick' }); string(g, -half, half, up - 0.3, detail, { m: 'brick' }); }
  kit.material = 'white'; belfry(kit, small, up, h - 0.9, detail, { w: m * 0.2, wall: 'white', trim: 'brick' }); kit.material = 'white'; turned(kit, -W + m / 2, -m / 2, domeProfile(m * 0.24, h - 0.9, h, 0.05, 3), detail === 0 ? 10 : 6);
};

/**
 * Baths in the Islamic manner, still used under the counts and kings: a changing room, then three vaulted rooms side by side, cold, warm
 * and hot, lit through star holes in the vaults, the furnace behind the last. After those of Silves, Loulé and Baños de la Encina.
 */
export const baths: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, first = d * 0.32, foot = under(ground, [-W, -d, W, 0]), low = h * 0.52, n = 3, deep = (d - first) / n;
  wing(kit, [-W, -first, W, 0], h * 0.62, h, ground, detail, { wall: 'white', long: 'x', ends: ['gable', 'gable'], windows: 'rl', rows: [[2.2, 2.9, 0.3]], foot });
  const f = facade(kit, 0, 0, 0, 1); horseshoe(f, 0, 0.75, 0, 1.5, detail); if (detail < 2) { kit.material = 'dark'; for (const s of [-1, 1]) f.fill(hole(s * W * 0.6, 0.5, 2, 2.9), 0.05, 5); } flight(f, 0, 1.1, 0, ground, detail);
  const k = [8, 5, 3][detail];
  for (let i = 0; i < n; i++) {
    const z1 = -first - i * deep, z0 = z1 - deep, r = deep / 2 - 0.2, m = (z0 + z1) / 2, X = W;
    for (const s of [-1, 1]) { kit.material = 'rough'; const g = facade(kit, s * X, m, s, 0); g.panel(-deep / 2, deep / 2, foot, low, 0); g.fill({ u: 0, half: r, y0: low, spring: low, rise: r * 0.8 }, 0, k * 2); }
    kit.material = i === 1 ? 'plaster' : 'brick';
    for (let j = 0; j < k * 2; j++) { const a = Math.PI * j / (k * 2), b = Math.PI * (j + 1) / (k * 2), p = (t: number, x: number) => v3(x, low + Math.sin(t) * r * 0.8, m + Math.cos(t) * r); kit.quad(p(a, -X), p(a, X), p(b, X), p(b, -X), v3(0, Math.sin((a + b) / 2), Math.cos((a + b) / 2))); }
    kit.material = 'plaster'; for (const z of [z1 - 0.1, z0 + 0.1]) kit.quad(v3(-X, low, z - 0.1), v3(X, low, z - 0.1), v3(X, low, z + 0.1), v3(-X, low, z + 0.1), UP);
    // the holes for light
    if (detail < 2) { kit.material = 'dark'; const c = Math.max(2, Math.round(X * 2 / 1.9)); for (let j = 0; j < c; j++) for (const t of [0.35, 0.5, 0.65]) { const x = -X + (j + 0.5) * X * 2 / c, a = Math.PI * t, up = v3(0, Math.sin(a), Math.cos(a)), o = v3(x, low + Math.sin(a) * r * 0.8, m + Math.cos(a) * r).addScaledVector(up, 0.06), e = v3(0, Math.cos(a), -Math.sin(a)); kit.fan(Array.from({ length: detail === 0 ? 8 : 4 }, (_, q) => { const b2 = q * Math.PI / (detail === 0 ? 4 : 2), R = q % 2 && detail === 0 ? 0.1 : 0.2; return o.clone().addScaledVector(e, Math.sin(b2) * R).add(v3(Math.cos(b2) * R, 0, 0)); }), up); } }
  }
  const b = facade(kit, 0, -d, 0, -1); kit.material = 'rough'; b.panel(-W, W, foot, low, 0);
  // the furnace: a low shed of rubble, its chimney
  const s: Box = [-W * 0.5, -d - 2.4, W * 0.35, -d]; wing(kit, s, low * 0.6, low * 0.95, ground, detail, { wall: 'rough', long: 'x', faces: 'rbl', windows: '', tile: 'tileOld' });
  kit.material = 'brick'; swept(kit, rect(W * 0.4, -d - 0.9, W * 0.4 + 0.9, -d), [[0, foot], [0, h * 1.1], [0.1, h * 1.12], [0.1, h * 1.18]]);
};

/** A small medieval synagogue: a tall hall on a yard shut off from the street, as those of Tomar and Castelo de Vide are. The Jewish quarter lay by the Corpo de Deus; what its house of prayer was like nobody knows. */
export const synagogue: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, yard = Math.min(5, d * 0.28), b: Box = [-W, -d, W, -yard], foot = under(ground, [-W, -d, W, 0]), eaves = h * 0.72;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    const n = Math.max(2, Math.round(half * 2 / 3.4)), us = Array.from({ length: n }, (_, k) => -half + (k + 0.5) * half * 2 / n), door = hole(0, 1.5, 0.1, 2.9, 0.95);
    kit.material = 'white'; pierced(f, -half, half, foot, eaves, i === 0 ? [[door], us.map((u) => hole(u, 0.8, eaves * 0.6, eaves * 0.6 + 1.5))] : i === 2 ? [[hole(0, 0.9, eaves * 0.62, eaves * 0.62 + 0.9)]] : [us.map((u) => hole(u, 0.8, eaves * 0.6, eaves * 0.6 + 1.5))], detail, { trim: 'stone' });
    if (i === 0) { hood(f, door, 0.3, 0.14, detail, 'stone', true); if (detail === 0) { kit.material = 'door'; f.fill(hole(0, 1.45, 0.1, 2.85, 0.9), -0.4, 6); kit.material = 'stone'; f.block(-0.9, 0.9, 3.6, 4.2, 0, 0.08); } }
  }
  tiled(kit, b, eaves, h, 'z', detail, { ends: ['hip', 'hip'] });
  // the yard's wall and its gate
  for (const [f, half] of [[facade(kit, 0, 0, 0, 1), W], [facade(kit, W, -yard / 2, 1, 0), yard / 2], [facade(kit, -W, -yard / 2, -1, 0), yard / 2]] as [Facade, number][]) { kit.material = 'plaster'; f.panel(-half, half, foot, 2.6, 0); const c = f.at(0, 0, -0.45), g = facade(kit, c.x, c.z, -f.out.x, -f.out.z); g.panel(-half, half, foot, 2.6, 0); kit.material = 'tile'; kit.quad(f.at(-half, 2.55, 0.12), f.at(half, 2.55, 0.12), f.at(half, 2.8, -0.22), f.at(-half, 2.8, -0.22), f.out.clone().add(UP)); kit.quad(f.at(-half, 2.55, -0.57), f.at(half, 2.55, -0.57), f.at(half, 2.8, -0.22), f.at(-half, 2.8, -0.22), f.out.clone().negate().add(UP)); }
  const f = facade(kit, 0, 0, 0, 1), gate = hole(W * 0.35, 1.3, 0, 2.2, 0.65); if (detail < 2) { hood(f, gate, 0.22, 0.12, detail, 'stone', true); kit.material = 'door'; f.fill(gate, 0.07, 6); flight(f, gate.u, 0.9, 0, ground, detail, { landing: 0.5 }); }
  kit.material = 'paving'; flat(kit, [-W + 0.45, -yard, W - 0.45, -0.45], 0.05);
};

/**
 * A tower lived in: of the town wall or of a nobleman's house. look: roof (else teeth), door 'manueline'
 * wall (a name of the palette), chimney (a great square one with slots under a rounded
 * tiled cap, at the back corner on the right, as on the Torre de Anto: photographs of before 1866 and about 1935).
 */
export const towerHouse: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, l = it.look ?? {}, W = w / 2, b: Box = [-W, -d, W, 0], foot = under(ground, b), roofed = l.roof !== false, rise = roofed ? Math.min(w, d) * 0.26 : 1.7, top = h - rise, wall = String(l.wall ?? 'wallDressed'), floors = Math.max(2, Math.round(top / 4)), fh = top / floors, late = l.door === 'manueline', fine = year >= 1500;
  const anto = it.id === 'anto' || it.id === 'anto-old';
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    if (anto) {
      // The local front points north. The lane is on the east (3), the access off the walk on the south (2).
      // CMC 180038, Temudo & Silva fig. 9, Imago gaps1-663. Above the walk the levels are estimated.
      const modern = it.id === 'anto', sill = 4.65;
      const door = hole(2.42, 1.15, sill, sill + 2.45, 0.79);
      const pair = [-0.95, 0.25].map(u => hole(u, 0.83, 5.18, 7.47, 0.64));
      const rows = i === 3 ? [modern ? pair : [hole(-0.4, 0.81, 5.22, 7.13, 0.61)]]
        : i === 2 ? [[hole(-2.2, 0.77, 1.1, 2.95, 0.59)], [hole(-2.2, 0.77, 5.1, 6.95, 0.59), door]]
        : [[hole(0, 0.68, 1.3, 2.92, 0.5)], [hole(-0.76, 0.72, 5.33, 7.12, 0.56), hole(0.65, 0.2, 5.44, 6.48, 0)]];
      if (modern) rows.push(i === 3 ? [hole(-0.98, 0.88, 9.73, 11.12, 0), hole(1.69, 0.43, 9.84, 10.77, 0)] : [hole(0.58, 0.94, 9.75, 11.08, 0)]);
      kit.material = 'wallFoot'; f.panel(-half, half, foot, 0.56, 0);
      kit.material = 'wallRough'; pierced(f, -half, half, 0.56, top, rows, detail, { trim: 'stone', w: 0.14, back: 'dark' });
      if (detail < 2) {
        kit.material = 'wallQuoin';
        for (let k = 0; k < Math.floor((top - 0.65) / 0.55); k++) {
          const y = 0.56 + k * 0.55, width = (k + i) % 2 ? 0.62 : 0.38;
          f.block(-half, -half + width, y, y + 0.545, 0, 0.035);
          f.block(half - width, half, y, y + 0.545, 0, 0.035);
        }
        if (i === 2) {
          kit.material = 'door'; f.fill(door, detail ? 0.08 : -0.39, 8);
          flight(f, door.u, 0.82, sill, ground, detail, { landing: 0.84, side: 0 });
        }
        if (i === 3 && modern && detail === 0) {
          kit.material = 'stone';
          for (const q of pair) {
            f.block(q.u - 0.034, q.u + 0.034, q.y0, q.spring, -0.1, 0.015);
            f.block(q.u - q.half, q.u + q.half, q.spring - 0.055, q.spring + 0.015, -0.1, 0.015);
          }
          f.block(1.02, 2.28, 5.42, 7.19, 0, 0.085);
        }
      }
      continue;
    }
    const rows = Array.from({ length: floors - 1 }, (_, k) => { const y = (k + 1) * fh + 0.9; return [hole(half * (i === 0 ? 0.15 : 0) + (k % 2 ? -0.25 : 0.2) * half, fine ? 1.05 : 0.7, y, y + (fine ? 1.75 : 1.3), fine && !late ? 0 : fine ? 0.4 : 0.35)]; });
    const door = hole(i === 0 ? -half * 0.25 : 0, late ? 1.7 : 1.3, 0, 2.6, late ? 0.7 : 0.8);
    kit.material = wall; pierced(f, -half, half, foot, top, i === 0 ? [[door], ...rows] : rows, detail, { trim: 'stone', w: 0.2, back: fine ? 'glass' : 'dark' });
    if (detail < 2 && !wall.startsWith('wall')) { kit.material = 'stoneOld'; const n = detail === 0 ? Math.floor(top / 1) : 0; for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const q = k % 2 ? 0.42 : 0.7; f.block(s < 0 ? -half : half - q, s < 0 ? -half + q : half, k, k + 0.94, 0, 0.03); } }
    if (i === 0) {
      kit.material = 'door'; if (detail === 0) f.fill({ ...door, half: door.half - 0.02 }, -0.38, 8); flight(f, door.u, door.half + 0.4, 0, ground, detail, { landing: 0.5 });
      if (late) { manueline(f, door.u, door.half, 2.6, detail); }
    }
    corbels(f, -half, half, top - 0.25, detail, { d: roofed ? 0.22 : 0.34 }); kit.material = wall; if (!roofed) parapet(f, -half, half, top, 0.5, detail);
  }
  if (roofed && l.chimney) {
    const x = anto ? -W + 0.85 : W - 0.75, z = -d + 0.75, y = h + 1.1, r = 0.5; kit.material = 'plaster'; swept(kit, rect(x - r, z - r, x + r, z + r), [[0, top], [0, y], [0.12, y + 0.05], [0.12, y + 0.18]]);
    kit.material = 'tileOld'; turned(kit, x, z, [[(r + 0.12) * Math.SQRT2, y + 0.18], [r, y + 0.5], [0, y + 0.72]], 4, Math.PI / 4);
    if (detail === 0) for (const { f } of boxFaces(kit, x - r, z - r, x + r, z + r)) { kit.material = 'dark'; for (const u of [-0.22, 0.22]) f.panel(u - 0.07, u + 0.07, y - 0.55, y - 0.2, 0.02); }
  }
  if (roofed) { kit.material = 'tile'; pyramid(kit, b, top, h, 0.45, detail); } else { kit.material = 'paving'; flat(kit, b, top); }
};
/** A door of about 1514 in twisted stone: a curling arch of thick cords, a cross in a niche over it. */
function manueline(f: Facade, u: number, half: number, top: number, detail: Detail) {
  const { kit } = f; if (detail === 2) return;
  kit.material = 'stone';
  const n = detail === 0 ? 16 : 6, line = (r: number, y: number) => Array.from({ length: n + 1 }, (_, i) => { const t = -1 + 2 * i / n, a = Math.abs(t); return f.at(u + t * r, y + (1 - a) * 1.1 + Math.abs(Math.sin(a * Math.PI * 1.5)) * 0.28, 0.14); });
  for (const [r, y] of [[half + 0.35, top - 0.15], [half + 0.75, top + 0.2]] as const) { const p = line(r, y); for (let i = 0; i < n; i++) kit.beam(p[i], p[i + 1], 0.2, 0.28, f.out); for (const s of [-1, 1]) { const q = f.at(u + s * r, 0, 0.14); turned(kit, q.x, q.z, [[0.2, 0], [0.2, 0.35], [0.12, 0.45], [0.12, y], [0.2, y + 0.15]], 6); } }
  kit.material = 'stoneDark'; f.fill(hole(u, 0.9, top + 1.9, top + 3.4), 0.05, 6); hood(f, hole(u, 0.9, top + 1.9, top + 3.4), 0.18, 0.12, detail, 'stone', true); const c = f.at(u, 0, 0.1); kit.material = 'stone'; latin(kit, c.x, c.z, top + 2, 1.1, detail, 0);
}

/** A Portuguese tower mill: a white round tower, a turning cap, four sails of cloth on eight poles. look.wind: where the sails look, degrees from the front. */
export const windmill: Builder = (kit, it, ground, detail) => {
  const [w, , h] = it.size, r = w / 2, z = -r, up = h * 0.72, foot = under(ground, [-r, -w, r, 0]), n = [16, 10, 6][detail], a = Number(it.look?.wind ?? 130) * Math.PI / 180, ox = Math.sin(a), oz = Math.cos(a);
  kit.material = 'white'; turned(kit, 0, z, [[r, foot], [r, 0], [r * 0.8, up]], n);
  kit.material = 'thatch'; turned(kit, 0, z, [[r * 0.92, up - 0.1], [r * 0.5, up + (h - up) * 0.62], [0, h]], n);
  if (detail < 2) { const f = facade(kit, 0, -0.06, 0, 1), door = hole(0, 0.95, 0, 2, 0); kit.material = 'stone'; f.block(-0.7, 0.7, 0, 2.2, -0.4, 0.08); kit.material = 'door'; f.fill(door, 0.1, 2); flight(f, 0, 0.7, 0, ground, detail, { landing: 0.5 }); for (const t of [0.9, 2.3, 4.2]) { const g = facade(kit, Math.sin(t) * r * 0.87, z + Math.cos(t) * r * 0.87, Math.sin(t), Math.cos(t)); kit.material = 'dark'; g.panel(-0.25, 0.25, up * 0.62, up * 0.62 + 0.6, 0.06); } }
  // the shaft, the poles and the three-cornered sails
  const y = up + (h - up) * 0.3, hub = v3(ox * r * 1.25, y, z + oz * r * 1.25), side = v3(oz, 0, -ox), R = Math.min(y - 0.8, h * 0.62), tip = (k: number, q = 1) => hub.clone().addScaledVector(side, Math.cos(k * Math.PI / 4 + 0.2) * R * q).add(v3(0, Math.sin(k * Math.PI / 4 + 0.2) * R * q, 0)), out = v3(ox, 0, oz);
  kit.material = 'timber'; kit.beam(v3(0, y, z), hub.clone().addScaledVector(out, 0.5), 0.26, 0.26, UP, [true, true]);
  if (detail < 2) for (let k = 0; k < 8; k++) kit.beam(hub, tip(k), 0.1, 0.1, out, [false, true]);
  kit.material = 'plaster'; for (let k = 0; k < 8; k += 2) for (const s of [1, -1]) kit.tri(tip(k, 0.12), tip(k, 0.96), tip(k + 1, 0.8), out.clone().multiplyScalar(s));
};

/** A corn mill on a leat: a low house of rubble, a wooden wheel at its side. look.wheel: 'left' | 'right'. */
export const watermill: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, s = it.look?.wheel === 'left' ? -1 : 1, foot = under(ground, [-W, -d, W, 0]) - 0.6, eaves = h * 0.62, R = Math.min(2.4, h * 0.42), x = s * (W + 0.75), z = -d * 0.5, y = Math.min(0.9, ground(x, z) + R * 0.8);
  wing(kit, [-W, -d, W, 0], eaves, h, ground, detail, { wall: 'rough', tile: 'tileOld', foot, windows: 'fb', rows: [[1.5, 2.2, 0.35]], bay: 4 });
  const f = facade(kit, 0, 0, 0, 1), door = hole(-W * 0.35, 1.2, 0, 2.1, 0); if (detail < 2) { kit.material = 'stoneOld'; f.block(door.u - 0.85, door.u + 0.85, -0.2, 2.35, 0, 0.09); kit.material = 'door'; f.fill(door, 0.12, 2); flight(f, door.u, 0.9, 0, ground, detail, { landing: 0.5 }); }
  const n = [12, 8, 6][detail], p = (k: number, r: number, e: number) => v3(x + e, y + Math.sin(k / n * Math.PI * 2) * r, z + Math.cos(k / n * Math.PI * 2) * r);
  kit.material = 'timber';
  for (const e of [-0.45, 0.45]) for (let k = 0; k < n; k++) for (const t of [1, -1]) kit.quad(p(k, R * 0.82, e), p(k + 1, R * 0.82, e), p(k + 1, R, e), p(k, R, e), v3(t, 0, 0));
  for (let k = 0; k < n; k++) { const up = p(k + 1, 1, 0).sub(p(k, 1, 0)); for (const t of [1, -1]) kit.quad(p(k, R * 0.72, -0.45), p(k, R * 0.72, 0.45), p(k, R * 1.08, 0.45), p(k, R * 1.08, -0.45), up.clone().multiplyScalar(t)); }
  if (detail < 2) for (let k = 0; k < n; k += 2) for (const e of [-0.4, 0.4]) kit.beam(v3(x + e, y, z), p(k, R * 0.85, e), 0.12, 0.1, v3(1, 0, 0));
  kit.beam(v3(s * (W - 0.2), y, z), v3(x + s * 0.8, y, z), 0.3, 0.3, UP, [true, true]);
  // the wooden trough that brings the water over the wheel from behind
  const tz = z - R * 0.2, ty = y + R + 0.35; for (const e of [-0.4, 0.4]) kit.beam(v3(x + e, ty, tz), v3(x + e, ty + 0.35, -d - 5), 0.08, 0.35, v3(1, 0, 0), [true, true]); kit.beam(v3(x, ty - 0.12, tz), v3(x, ty + 0.23, -d - 5), 0.85, 0.08, UP, [true, true]); kit.material = 'water'; kit.quad(v3(x - 0.36, ty + 0.05, tz), v3(x + 0.36, ty + 0.05, tz), v3(x + 0.36, ty + 0.4, -d - 5), v3(x - 0.36, ty + 0.4, -d - 5), UP);
  kit.material = 'timber'; if (detail < 2) for (const q of [-d - 0.6, -d - 4.6]) for (const e of [-0.4, 0.4]) kit.beam(v3(x + e, foot, q), v3(x + e, ty + 0.3, q), 0.14, 0.14, v3(1, 0, 0));
};
export type { Ground };
export { edge, orders };
