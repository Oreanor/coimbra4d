import { DOWN, UP, facade, latin, rect, swept, turned, v3, type Facade } from './medievalKit.ts';
import { flat, flight, hole, hood, string, pierced, teeth, tiled, under, type Box, type Hole } from './medievalParts.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

// Small places of the town that J. Pinto Loureiro, Toponímia de Coimbra (1960-64), has with their years, and that are gone, all but one: arches with houses upon them,
// a water pipe carried over a street, the gaol, the toll shed and the bridge's gate on the Portagem, wayside chapels, an inn. Whoever walks must get through every arch: look.way is
// the width of its opening (lib/town/solids.ts), and nothing of the model stands in it.

/** The Virgin over the arms of the kingdom, on a bracket in the middle of a wall; `box`: in a wooden case with a little roof. */
function virgin(f: Facade, y: number, box: boolean, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, keep = kit.material;
  if (box) { kit.material = 'timber'; f.block(-0.62, 0.62, y - 0.12, y + 1.75, 0, 0.42); kit.material = 'dark'; f.fill(hole(0, 0.9, y, y + 1.55, 0.3), 0.44, 3); kit.material = 'timber'; f.block(-0.75, 0.75, y + 1.75, y + 1.87, 0, 0.58); }
  else { kit.material = 'stone'; f.block(-0.55, 0.55, y - 0.2, y, 0, 0.4); f.block(-0.62, 0.62, y + 1.55, y + 1.72, 0, 0.42); }
  const p = f.at(0, 0, box ? 0.5 : 0.24);
  kit.material = 'stone'; turned(kit, p.x, p.z, [[0.26, y], [0.2, y + 0.55], [0.24, y + 0.85], [0.09, y + 1.02], [0.13, y + 1.18], [0, y + 1.34]], detail ? 4 : 7);
  // the shield under her
  f.block(-0.38, 0.38, y - 1.15, y - 0.35, 0, 0.12); if (detail === 0) { kit.material = 'stoneDark'; f.block(-0.2, 0.2, y - 0.98, y - 0.52, 0.12, 0.16); }
  kit.material = keep;
}

/**
 * An arch over a street with a house upon it, or none. size: across from house to house, along the street, up to the ridge (or the merlons).
 * look: way, the opening, and high, how high its crown is, m (more than half as high again as wide from the springing: a pointed one); floors on it; end: 'roof', 'teeth'
 * or 'flat'; arms: the Virgin over the king's arms on its front, 'stone' or in a wooden 'case'; cut: the edges of the arch cut off; wall: what the floors are of.
 */
const houseArch: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, W = w / 2, look = it.look ?? {}, half = Number(look.way) / 2, crown = Number(look.high), rise = Number(look.rise ?? half), n = Number(look.floors ?? 1), end = look.end ?? 'roof', wall = String(look.wall ?? 'plaster');
  const foot = under(ground, [-W, -d, W, 0]), way: Hole = { u: 0, half, y0: foot, spring: crown - rise, rise }, low = crown + 0.55, top = end === 'roof' ? h - Math.min(1.7, d * 0.3) : end === 'teeth' ? h - 0.95 : h, tall = (top - low) / Math.max(1, n);
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s);
    kit.material = 'stoneOld';
    if (detail === 0) f.wall(-W, W, foot, low, [way], 10, { depth: s > 0 ? d : 0.02, reveal: 'stoneDark' });
    else { const y = crown - rise * 0.35; f.panel(-W, -half, foot, low, 0); f.panel(half, W, foot, low, 0); f.panel(-half, half, y, low, 0); if (s > 0) { for (const k of [-1, 1]) facade(kit, k * half, -d / 2, -k, 0).panel(-d / 2, d / 2, foot, y, 0); kit.material = 'stoneDark'; flat(kit, [-half, -d, half, 0], y, DOWN); } }
    hood(f, way, look.cut ? 0.5 : 0.42, look.cut ? 0.05 : 0.09, detail, 'stone', true);
    if (n) {
      kit.material = wall;
      const rows = Array.from({ length: n }, (_, k) => { const y = low + tall * k + 0.75, t = Math.min(y + 1.35, low + tall * (k + 1) - 0.35), at = k === 0 && look.arms && s > 0 ? [-W * 0.62, W * 0.62] : w > 6 ? [-W * 0.6, 0, W * 0.6] : [-W * 0.45, W * 0.45]; return at.map((u) => hole(u, 0.85, y, t, 0)); });
      // The room over the arch is inferred from the medieval references.
      // Show plain board shutters, without the later sculpture or glazing.
      const early = year === 1395 && it.id === 'arco-pequeno-1227';
      pierced(f, -W, W, low, top, rows, detail, { back: early ? 'dark' : 'glass', trim: 'stone', w: 0.14 });
      if (early && !detail) for (const row of rows) for (const o of row) {
        const l = o.u - o.half, r = o.u + o.half;
        kit.material = 'stone';
        f.block(l - .17, r + .17, o.y0 - .14, o.y0, -.14, .16);
        kit.material = 'timber';
        for (let j = 0; j < (o.u < 0 ? 2 : 4); j++) {
          const x = l + j * o.half / 2;
          f.block(x + .008, x + o.half / 2 - .008, o.y0, o.spring, -.12, -.065);
        }
        kit.material = 'iron';
        for (const y of [o.y0 + .22, o.spring - .22]) {
          f.block(l, o.u - .09, y, y + .045, -.066, -.045);
          if (o.u > 0) f.block(o.u + .09, r, y, y + .045, -.066, -.045);
        }
      }
      string(f, -W, W, low - 0.1, detail, { m: 'stone' });
    }
    if (look.arms && s > 0) virgin(f, low + 1.15, look.arms === 'case', detail);
    if (end === 'teeth') { kit.material = 'stoneOld'; teeth(f, -W, W, top, detail, { w: 0.7, gap: 0.6, h: 0.95, thick: 0.4 }); }
  }
  for (const s of [-1, 1]) { kit.material = n ? wall : 'stoneOld'; facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, top, 0); }
  if (end === 'roof') tiled(kit, [-W, -d, W, 0], top, h, 'x', detail, { wall, over: 0.3 });
  else { kit.material = 'stoneOld'; flat(kit, [-W, -d, W, 0], top); }
};

/** A bare arch of cut stone across a lane. size: from wall to wall, how thick, high. look: way and high as above; pipe: a water pipe lies on it. */
const bareArch: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, half = Number(it.look?.way) / 2, crown = Number(it.look?.high), rise = Number(it.look?.rise ?? half), foot = under(ground, [-W, -d, W, 0]), way: Hole = { u: 0, half, y0: foot, spring: crown - rise, rise }, top = it.look?.pipe ? h - 0.35 : h;
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s);
    kit.material = 'stoneOld';
    if (detail === 0) f.wall(-W, W, foot, top, [way], 10, { depth: s > 0 ? d : 0.02, reveal: 'stoneDark' });
    else { const y = crown - rise * 0.35; f.panel(-W, -half, foot, top, 0); f.panel(half, W, foot, top, 0); f.panel(-half, half, y, top, 0); if (s > 0) { for (const k of [-1, 1]) facade(kit, k * half, -d / 2, -k, 0).panel(-d / 2, d / 2, foot, y, 0); kit.material = 'stoneDark'; flat(kit, [-half, -d, half, 0], y, DOWN); } }
    hood(f, way, 0.38, 0.05, detail, 'stone', true);
  }
  kit.material = 'stoneOld'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, top, 0);
  if (it.look?.pipe) { kit.material = 'stoneDark'; swept(kit, rect(-W, -d / 2 - 0.2, W, -d / 2 + 0.2), [[0, top - 0.02], [0, h]]); }
  kit.material = 'stone'; flat(kit, [-W, -d, W, 0], top);
};

/**
 * The gaol of the Portagem, by the photograph of 1856: long and low against the slope, below rough stone with next to no openings, above a white floor with a row of small
 * barred windows, a hipped roof; before the door a stair of stone (Loureiro II 384; the plan by Miranda has it at the end by the arch).
 */
const portagemGaol: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, eaves = h - 2, floor = h * 0.42, foot = under(ground, [-W, -d, W, 1]), f = facade(kit, 0, 0, 0, 1), us = Array.from({ length: 8 }, (_, k) => -W + (k + 0.75) * w / 8.5), door = W - 2.4;
  kit.material = 'rough'; pierced(f, -W, W, foot, floor, [[hole(-W * 0.62, 0.8, 1.6, 2.3, 0), hole(-W * 0.1, 0.8, 1.6, 2.3, 0), hole(door, 1.3, 0.55, 2.75)]], detail, { trim: 'stoneOld', w: 0.16 });
  kit.material = 'white'; pierced(f, -W, W, floor, eaves, [us.map((u) => hole(u, 0.85, floor + 0.8, floor + 1.95, 0))], detail, { trim: 'stone', w: 0.15 });
  if (detail < 2) {
    string(f, -W, W, floor - 0.12, detail, { m: 'stoneOld' });
    kit.material = 'iron'; for (const u of us) { for (const k of detail ? [0] : [-0.24, 0, 0.24]) f.block(u + k - 0.02, u + k + 0.02, floor + 0.8, floor + 1.95, 0, 0.05); if (!detail) for (const k of [0.35, 0.8]) f.block(u - 0.42, u + 0.42, floor + 0.8 + k - 0.02, floor + 0.8 + k + 0.02, 0, 0.05); }
    flight(f, door, 1, 0.55, ground, detail, { landing: 0.8 });
    // the boundary stone before it
    const p = f.at(door - 2.2, 0, 1.6), y = ground(p.x, p.z); kit.material = 'stoneOld'; swept(kit, rect(p.x - 0.16, p.z - 0.12, p.x + 0.16, p.z + 0.12), [[0, y - 0.4], [0, y + 0.75]]);
  }
  for (const s of [-1, 1]) { const g = facade(kit, s * W, -d / 2, s, 0); kit.material = 'rough'; g.panel(-d / 2, d / 2, foot, floor, 0); kit.material = 'white'; pierced(g, -d / 2, d / 2, floor, eaves, [[-d / 4, d / 4].map((u) => hole(u, 0.8, floor + 0.8, floor + 1.9, 0))], detail); }
  const b = facade(kit, 0, -d, 0, -1); kit.material = 'rough'; b.panel(-W, W, foot, eaves, 0);
  tiled(kit, [-W, -d, W, 0], eaves, h, 'x', detail, { ends: ['hip', 'hip'], wall: 'white', tile: 'tileOld' });
};

/** What is left of a house pulled down: a hand's breadth of its walls. size: across, deep, high. */
const gonePlot: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, t = 0.7, low = under(ground, [-W, -d, W, 0]);
  const wall = (x0: number, z0: number, x1: number, z1: number, k: number) => { const n = detail ? 1 : 3, along = Math.abs(x1 - x0) > Math.abs(z1 - z0); for (let i = 0; i < n; i++) { const [a, b] = [i / n, (i + 1) / n], box: Box = along ? [x0 + (x1 - x0) * a, z0, x0 + (x1 - x0) * b, z1] : [x0, z0 + (z1 - z0) * a, x1, z0 + (z1 - z0) * b], y = ground((box[0] + box[2]) / 2, (box[1] + box[3]) / 2) + h * (0.45 + 0.55 * Math.abs(Math.sin(k * 7 + i * 2.4))); kit.material = 'rough'; swept(kit, rect(...box), [[0, low], [0, y]]); kit.material = 'stoneDark'; flat(kit, box, y); } };
  wall(-W, -t, W * 0.2, 0, 1); wall(W * 0.55, -t, W, 0, 2); wall(-W, -d, W, -d + t, 3); wall(-W, -d + t, -W + t, -t, 4); wall(W - t, -d + t, W, -t, 5); if (detail < 2) wall(-t / 2, -d * 0.7, t / 2, -t, 6);
};

/** The gate one came through from the square to the bridge, beside its tower: a round arch in a plain wall with a balustrade along its top (Magne's profile of the street, about 1775). */
const bridgeGate: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, half = Number(it.look?.way) / 2, crown = Number(it.look?.high), wall = h - 1.05, foot = under(ground, [-W, -d, W, 0]), way: Hole = { u: 0, half, y0: foot, spring: crown - half, rise: half };
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s);
    kit.material = 'stoneOld';
    if (detail === 0) f.wall(-W, W, foot, wall, [way], 10, { depth: s > 0 ? d : 0.02, reveal: 'stoneDark' });
    else { const y = crown - half * 0.35; f.panel(-W, -half, foot, wall, 0); f.panel(half, W, foot, wall, 0); f.panel(-half, half, y, wall, 0); if (s > 0) { for (const k of [-1, 1]) facade(kit, k * half, -d / 2, -k, 0).panel(-d / 2, d / 2, foot, y, 0); kit.material = 'stoneDark'; flat(kit, [-half, -d, half, 0], y, DOWN); } }
    hood(f, way, 0.4, 0.08, detail, 'stone', true); string(f, -W, W, wall - 0.25, detail, { m: 'stone' });
  }
  kit.material = 'stoneOld'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, wall, 0);
  flat(kit, [-W, -d, W, 0], wall);
  kit.material = 'stone';
  for (const z of [-0.18, -d + 0.18]) {
    if (detail === 2) { swept(kit, rect(-W, z - 0.12, W, z + 0.12), [[0, wall], [0, h]]); flat(kit, [-W, z - 0.12, W, z + 0.12], h); continue; }
    kit.beam(v3(-W, h - 0.1, z), v3(W, h - 0.1, z), 0.28, 0.2, UP, [true, true]);
    const n = Math.round(w / (detail ? 1.2 : 0.42)); for (let i = 0; i <= n; i++) { const x = -W + 0.14 + (w - 0.28) * i / n; if (i % 4 === 0) swept(kit, rect(x - 0.13, z - 0.13, x + 0.13, z + 0.13), [[0, wall], [0, h - 0.18]]); else turned(kit, x, z, [[0.09, wall], [0.05, wall + 0.2], [0.11, wall + 0.45], [0.06, h - 0.2]], 5); }
  }
};

/**
 * A wayside chapel: one whitewashed room under tiles, no picture of it known. look: open: an arch in front of it, a stone cross within; state 'ruin': no roof, walls broken;
 * bell: a little arch for a bell over the front.
 */
const waysideChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, look = it.look ?? {}, ruin = look.state === 'ruin', eaves = h - (ruin ? 0.2 : w * 0.24), foot = under(ground, [-W, -d, W, 1]), f = facade(kit, 0, 0, 0, 1), face = ruin ? 'rough' : 'white';
  if (ruin) {
    // four walls of uneven height
    const t = 0.55, walls: [Box, number][] = [[[-W, -t, -0.6, 0], 0.62], [[0.6, -t, W, 0], 0.9], [[-W, -d + t, -W + t, -t], 0.5], [[W - t, -d + t, W, -t], 0.72], [[-W, -d, W * 0.2, -d + t], 0.96], [[W * 0.2, -d, W, -d + t], 0.55]];
    for (const [b, k] of walls) { kit.material = face; swept(kit, rect(...b), [[0, foot], [0, h * k]]); kit.material = 'stoneDark'; flat(kit, b, h * k); }
    return;
  }
  const way = look.open ? hole(0, w * 0.5, 0.05, eaves - 0.45) : hole(0, 1.15, 0.05, 2.35);
  kit.material = face;
  if (detail === 0) f.wall(-W, W, foot, eaves, [way], 8, { depth: look.open ? d * 0.6 : 0.3, reveal: face, back: look.open ? 'plaster' : 'door' }); else { f.panel(-W, W, foot, eaves, 0); kit.material = look.open ? 'stoneDark' : 'door'; f.fill(way, 0.05, 4); }
  hood(f, way, 0.22, 0.08, detail, 'stone', true);
  if (look.open && detail === 0) { kit.material = 'stoneOld'; swept(kit, rect(-0.35, -d * 0.45 - 0.3, 0.35, -d * 0.45 + 0.3), [[0, 0], [0, 0.55]]); latin(kit, 0, -d * 0.45, 0.55, 1.7, detail, 0); }
  flight(f, 0, way.half + 0.15, 0.05, ground, detail, { landing: 0.3 });
  kit.material = face; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, eaves, 0); facade(kit, 0, -d, 0, -1).panel(-W, W, foot, eaves, 0);
  tiled(kit, [-W, -d, W, 0], eaves, h, 'z', detail, { wall: face, over: 0.28 });
  if (detail < 2) {
    kit.material = 'stone'; latin(kit, 0, -0.2, h, 0.8, detail, 0);
    if (look.bell) { const x = -W + 0.55; for (const s of [1, -1]) { const g = facade(kit, x, s > 0 ? -0.05 : -0.5, 0, s); kit.material = face; g.wall(-0.45, 0.45, eaves - 0.1, eaves + 1.35, [hole(0, 0.42, eaves + 0.35, eaves + 1.05)], 5, { depth: 0.2, reveal: 'stone' }); } kit.material = face; for (const s of [-1, 1]) facade(kit, x + s * 0.45, -0.275, s, 0).panel(-0.225, 0.225, eaves - 0.1, eaves + 1.35, 0); flat(kit, [x - 0.45, -0.5, x + 0.45, -0.05], eaves + 1.35); }
  }
};

/**
 * Santo Antoninho da Estrela, by the middle of the front that J. C. Magne drew for it about 1780, "to be made": two banded pilasters, a door under a curved hood, a pediment with
 * a round field, a cross, three steps. Its side parts, bent back with urns on them, are left out. size: across, deep, up to the pediment's tip.
 */
const antoninhoChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, eaves = h - 1.55, foot = under(ground, [-W, -d, W, 1]), f = facade(kit, 0, 0, 0, 1), door = hole(0, 1.3, 0.45, 3.05, 0);
  kit.material = 'white'; pierced(f, -W, W, foot, eaves, [[door]], detail, { back: 'door', reveal: 'stone', depth: 0.3, trim: 'stone', w: 0.22 });
  if (detail < 2) {
    kit.material = 'stone';
    for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-W, -W + 0.8] : [W - 0.8, W]; f.block(a, b, foot, 0.75, 0, 0.16); if (detail) f.block(a, b, 0.75, eaves - 0.35, 0, 0.1); else { const n = 9, k = (eaves - 1.1) / n; for (let i = 0; i < n; i++) f.block(a, b, 0.75 + i * k + 0.03, 0.75 + (i + 1) * k - 0.03, 0, 0.1); } }
    f.block(-0.95, 0.95, door.spring + 0.22, door.spring + 0.4, 0, 0.28); f.block(-0.5, 0.5, door.spring + 0.4, door.spring + 0.62, 0, 0.26);
    f.block(-W - 0.1, W + 0.1, eaves - 0.35, eaves, 0, 0.3);
  }
  // the pediment
  kit.material = 'white'; kit.tri(f.at(-W, eaves, 0.02), f.at(W, eaves, 0.02), f.at(0, h - 0.05, 0.02), f.out);
  if (detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) kit.beam(f.at(s * (W + 0.15), eaves + 0.08, 0.12), f.at(0, h + 0.05, 0.12), 0.36, 0.2, UP, [true, true]); f.fill({ u: 0, half: 0.32, y0: eaves + 0.62, spring: eaves + 0.62, rise: 0.32 }, 0.06, 6); latin(kit, 0, 0, h + 0.1, 1.15, detail, 0); }
  flight(f, 0, 0.95, 0.45, ground, detail, { landing: 0.45 });
  kit.material = 'white'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, eaves, 0); facade(kit, 0, -d, 0, -1).panel(-W, W, foot, eaves, 0);
  tiled(kit, [-W, -d, W, -0.05], eaves, h - 0.1, 'z', detail, { wall: 'white', over: 0.2 });
};

/** An open shed on posts, its back to the river: where the toll was taken (the low roof beside the pillory on Magne's profile of about 1775). */
const tollShed: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, eaves = h - 1.1, foot = under(ground, [-W, -d, W, 0]), n = 4;
  kit.material = 'plaster'; swept(kit, rect(-W, -d, W, -d + 0.45), [[0, foot], [0, eaves]]);
  for (const s of [-1, 1]) swept(kit, rect(Math.min(s * W, s * (W - 0.45)), -d + 0.45, Math.max(s * W, s * (W - 0.45)), -d * 0.45), [[0, foot], [0, eaves]]);
  kit.material = 'stoneOld'; for (let i = 0; i <= n; i++) { const x = -W + 0.2 + (w - 0.4) * i / n; swept(kit, rect(x - 0.17, -0.37, x + 0.17, -0.03), [[0, foot], [0, eaves - 0.2]]); }
  kit.material = 'timber'; kit.beam(v3(-W, eaves - 0.1, -0.2), v3(W, eaves - 0.1, -0.2), 0.24, 0.2, UP, [true, true]);
  // the table where one paid
  if (detail < 2) { const y = Math.max(0, ground(0, -d * 0.55)); kit.material = 'timber'; swept(kit, rect(-1.1, -d * 0.55 - 0.4, 1.1, -d * 0.55 + 0.4), [[0, y - 0.1], [0, y + 0.8]]); flat(kit, [-1.1, -d * 0.55 - 0.4, 1.1, -d * 0.55 + 0.4], y + 0.8); }
  tiled(kit, [-W, -d, W, 0], eaves, h, 'x', detail, { wall: 'plaster', tile: 'tileOld' });
};

/** An inn for carriers: a long low house with a way in for carts in its middle, rooms over it, few windows. No picture of it is known. */
const carriersInn: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, eaves = h - 1.6, mid = eaves * 0.54, foot = under(ground, [-W, -d, W, 0]);
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), us = [-0.78, -0.45, 0.45, 0.78].map((k) => k * W);
    kit.material = 'plaster'; pierced(f, -W, W, foot, mid, [s > 0 ? [hole(us[0], 0.8, 0.9, 1.9, 0), hole(us[1], 1.05, 0.05, 2.1, 0), hole(0, 2.7, 0.05, mid - 0.25), hole(us[3], 0.8, 0.9, 1.9, 0)] : [hole(us[1], 0.7, 1, 1.8, 0), hole(us[2], 0.7, 1, 1.8, 0)]], detail, { back: 'door', trim: 'stoneOld', w: 0.16 });
    kit.material = 'plaster'; pierced(f, -W, W, mid, eaves, [us.map((u) => hole(u, 0.8, mid + 0.6, eaves - 0.45, 0))], detail, { back: 'dark', trim: 'timber', w: 0.12 });
  }
  kit.material = 'plaster'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, eaves, 0);
  tiled(kit, [-W, -d, W, 0], eaves, h, 'x', detail, { wall: 'plaster', tile: 'tileOld' });
};

export const LOUREIRO: Record<string, Builder> = { houseArch, bareArch, portagemGaol, gonePlot, bridgeGate, waysideChapel, antoninhoChapel, tollShed, carriersInn };
