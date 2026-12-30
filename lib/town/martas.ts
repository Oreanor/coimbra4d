import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { AdjoiningRoof, CompoundRoof, House, HouseFront, P, RoofPlane } from './city.ts';

// Beco dos Martas in 2026. Street panoramas of June and September 2026, CMC orthophotos of 2021 and 2024,
// DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/beco-dos-martas/README.md

/** First corner and number of corners of the outline each survey belongs to. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  1484629692: [-792.5, 840.7, 4], 2011660165: [-784.3, 840.3, 8], 170815505: [-788.8, 851.2, 7],
  2096430803: [-790.6, 859.9, 4], 1941643857: [-782.4, 884.5, 4], 847045535: [-775.6, 872.7, 6],
  1551031858: [-768.8, 895.5, 4], 1411494723: [-816.2, 867.6, 4], 951724345: [-820.7, 893.2, 4],
  1744857074: [-780.2, 841.7, 4],
};
const HOUSE = 1484629692, GALLERY = 2011660165, ROW = 170815505;

function surveyed(h: House) {
  const p = PLOTS[h.seed], r = h.outline;
  return p && r && r.length === p[2] && r[0][0] === p[0] && r[0][1] === p[1] ? r : null;
}

/** Metres along the first wall and in behind it, as coordinates of the town. */
function local(r: P[]) {
  const [a, b] = r, x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z);
  const v = (u: number, t: number): P => [(u * x - t * z) / l, (u * z + t * x) / l];
  const inward = (u: number, t: number): P => v(u, -t);
  const at = (u: number, t: number): P => { const [dx, dz] = inward(u, t); return [a[0] + dx, a[1] + dz]; };
  /** A plane by its rise along the wall, its rise inward and its height at the first corner. */
  const plane = (along: number, deep: number, y: number): RoofPlane => { const [e, s] = inward(along, deep); return [e, s, y]; };
  const rect = (u: number, t: number, w: number, d: number): P[] => [at(u, t), at(u + w, t), at(u + w, t + d), at(u, t + d)];
  return { at, plane, rect };
}

export function martasPlot(h: House): House {
  const r = surveyed(h);
  if (!r || h.front || h.streetWalls || h.courts || h.adjoining) return h;
  const { at, plane, rect } = local(r);
  type Cap = NonNullable<CompoundRoof['caps']>[number];
  const stack = (u: number, t: number, top: number, w = .8, d = .6): Cap => ({ ring: rect(u - w / 2, t - d / 2, w, d), plane: [0, 0, top], chimney: true });
  const dormer = (u: number, t: number, w: number, d: number, top: number, gable = .4): Cap => ({ ring: [at(u + w / 2, t), at(u + w / 2, t + d), at(u - w / 2, t + d), at(u - w / 2, t)], plane: [0, 0, top], dormer: true, gable, tiled: true });
  const put = (front: HouseFront, eaves: number, ridge: number, roof: CompoundRoof, more: Partial<House> = {}): House => ({
    ...h, kind: 'house', lidar: undefined, ...more,
    front: { from: 2026, bare: true, ...front, profile: { eaves, ridge, fullDepth: true, measured: { outline: r, roof } } },
  });
  const shed = (slope: RoofPlane, finish?: CompoundRoof['finish']): CompoundRoof => ({ slopes: [slope], groups: [[0]], finish });
  const beside = (...list: AdjoiningRoof[]): Partial<House> => ({ adjoining: list });

  switch (h.seed) {
    // Two storeys and a lived-in attic. martasTrim adds the three low windows of the gable.
    case HOUSE: return put({
      wall: 'white', band: 'red', frame: 'timber', pane: 'casement', plinth: 'limeDark', roof: 'gable', bays: 4, tileLip: [0, 1],
      ground: 'wwww', rows: ['--ww'],
      sides: {
        1: { ground: '-ddd-', groundWeights: [3.1, 2.4, 2.5, 2.6, 1.8], rows: ['-www-'], upperWeights: [3.1, 2.4, 2.5, 2.6, 1.8], entryColours: { 2: 'timber', 3: 'timber', 4: 'timber' }, band: 'red' },
        3: { ground: 'w-d', rows: ['---'], band: 'red' },
      },
    }, 29.1, 32.6, {
      slopes: [[-.05002, -.47323, 29.64166], [.05154, .48761, 35.60742]], groups: [[0, 1]],
      caps: [
        ...[[-800.1, 829.3, 2.4, 30.8], [-797.1, 829.1, 3, 31.3], [-793.9, 828.8, 2.4, 30.8]].map(([x, z, d, y]): Cap => ({ ring: [[x - .7, z], [x - .7, z + d], [x + .7, z + d], [x + .7, z]], plane: [0, 0, y], dormer: true, gable: .35, tiled: true })),
        ...[[-799.1, 840.2, 1.9, 30.7], [-796.7, 840, 2.2, 31], [-794.3, 839.8, 1.9, 30.7]].map(([x, z, d, y]): Cap => ({ ring: [[x + .65, z], [x + .65, z - d], [x - .65, z - d], [x - .65, z]], plane: [0, 0, y], dormer: true, gable: .3, tiled: true })),
        { ring: [[-795.1, 840.6], [-795.1, 839.8], [-795.8, 839.8], [-795.8, 840.6]], plane: [0, 0, 33], chimney: true },
      ],
    }, { floors: 2 });

    // A gallery with concrete balusters crosses the whole upper storey; martasTrim draws it.
    case GALLERY: return put({
      wall: 'white', band: 'white', frame: 'white', pane: 'casement', roof: 'hip', bays: 5,
      ground: '-GGd-', groundWeights: [1.3, 2.8, 2.8, 1.4, 2.06], entryColours: { 2: 'red', 3: 'timber', 4: 'wine' }, entryHeads: '---o-', entryWidths: { 4: .85 }, pavementDoors: true, tileLip: [3, 4],
      rows: ['-w-w-'], upperWeights: [1.3, 2.8, 2.8, 1.4, 2.06],
    }, 27.75, 29.6, {
      slopes: [plane(0, .48, 27.75), plane(0, -.3, 30.5), plane(.32, 0, 27.85)], groups: [[0, 1, 2]],
    }, beside({ edge: 1, start: 0, end: 1.46, top: 28.4 }, { edge: 2, start: 0, end: 5.25, top: 28.4 }, { edge: 5, start: 0, end: 1.9, top: 27.1 }, { edge: 6, start: 0, end: 1, top: 27.1 }));

    // Six small dwellings, each with a door and a window. The third is ochre.
    case ROW: return put({
      wall: 'white', band: 'stoneOld', frame: 'timberWorn', pane: 'casement', roof: 'eaves', bays: 12, pavementDoors: true, plinth: 'limeTan', plinthHeight: .35, tileLip: [0, 4],
      ground: 'wddwwddwwddw', wallSection: [.325, .49, 'ochre'],
      entryColours: { 2: 'doorGreen', 3: 'timberDark', 6: 'wine', 7: 'timber', 10: 'timber', 11: 'timber' },
    }, 27.4, 28.7, {
      // The slope to the yards breaks at 4.5 m: almost level beyond it. Six dormers look each way; the northern ones are of boards.
      slopes: [plane(0, .54, 27.4), plane(0, -.55, 30.05), plane(0, .04, 27.4)], groups: [[0, 1], [2]], finish: 'tile',
      caps: [
        ...[5.5, 9.5, 15.7, 19.5, 26.4, 30.4].map((u, i): Cap => ({ ...dormer(u, .35, 1.6, 2.25, 28.62, .45), cheeks: i < 3 ? 'timberWorn' : undefined })),
        ...[4, 10.8, 14.7, 21.8, 25.3, 31.7].map((u, i): Cap => ({ ring: [at(u - .8, 4.95), at(u - .8, 2.85), at(u + .8, 2.85), at(u + .8, 4.95)], plane: [0, 0, 28.5], dormer: true, gable: .4, tiled: true, cheeks: i < 3 ? 'timberWorn' : undefined })),
        stack(7.6, .95, 29.5, .8, .7), stack(18.12, .75, 32, .7, .8), stack(28.3, .75, 29.6, .8, .6),
      ],
    }, beside({ edge: 2, start: 0, end: 12.37, top: 28.1 }, { edge: 3, start: 0, end: 1.03, top: 28.1 }, { edge: 5, start: 0, end: 5.25, top: 28.5 }));

    case 2096430803: return put({
      wall: 'limeCream', band: 'panelBrown', frame: 'white', pane: 'casement', roof: 'eaves', plinth: 'panelBrown', plinthHeight: .75, bays: 4, pavementDoors: true, tileLip: [0, 2],
      ground: 'wdw-', groundWeights: [2.4, 2, 1.9, 1.83], entryColours: { 2: 'doorGreen' },
    }, 26.3, 27.7, {
      slopes: [plane(-.029, .452, 26.307), plane(.002, -.147, 28.148)], groups: [[0, 1]],
      caps: [stack(6.9, 1.7, 29.4, .75, .6)],
    }, beside({ edge: 3, start: 0, end: 5.41, top: 27.8 }));

    // Corrugated grey sheets. The ridge lies nearer the lane, the long slope runs to the gardens.
    case 1941643857: return put({
      wall: 'white', band: 'pink', frame: 'white', pane: 'casement', roof: 'eaves', plinth: 'pink', plinthHeight: .8, bays: 9, pavementDoors: true,
      ground: 'wdwwdwwdw', groundWeights: [3.2, 3.2, 3.2, 3.2, 3.2, 3.1, 2.4, 2.2, 2.23], entryColours: { 2: 'timber', 5: 'timber', 8: 'red' },
    }, 26.1, 27.8, {
      finish: 'slate', slopes: [plane(.009, .507, 26.062), plane(-.004, -.173, 28.354)], groups: [[0, 1]],
      caps: [stack(25.2, 2.1, 31.1, .8, .7), stack(16.6, 1.6, 29.3, .8, .65)],
    }, beside({ edge: 1, start: 0, end: 5.41, top: 27.8 }));

    // A shed behind the hall of Feitoria dos Linhos: shut in on three sides, its own openings unknown.
    case 847045535: return { ...h, ...beside(
      { edge: 0, start: 0, end: 12.4, top: 28.2 }, { edge: 1, start: 0, end: 5.96, top: 26.6 }, { edge: 2, start: 0, end: 1.46, top: 26.6 },
      { edge: 3, start: 0, end: 8.29, top: 29 }, { edge: 4, start: 0, end: 25.43, top: 29 }) };

    case 1551031858: return { ...h, ...beside({ edge: 2, start: 0, end: 5.17, top: 29 }, { edge: 3, start: 0, end: 6.43, top: 29.5 }),
      lidar: { eaves: 26, ridge: 26.7, compound: shed(plane(0, .1, 26.05), 'tile') } };
    case 1411494723: return { ...h, ...beside({ edge: 3, start: 0, end: 5.97, top: 30.4 }),
      lidar: { eaves: 30.4, ridge: 31.48, compound: shed(plane(-.003, -.178, 31.483), 'tile') } };
    case 951724345: return { ...h, ...beside({ edge: 3, start: 0, end: 7.02, top: 30.5 }),
      lidar: { eaves: 30.5, ridge: 31.3, previous: 2, compound: shed(plane(-.002, .118, 30.498), 'slate') } };
    case 1744857074: return { ...h, ...beside({ edge: 1, start: 0, end: 6.8, top: 27.5 }),
      lidar: { eaves: 26.1, ridge: 27.28, compound: shed(plane(.032, -.143, 27.024), 'slate') } };
  }
  return h;
}

const UP = v3(0, 1, 0);

/** The glazed gallery of the corner house, the footbridge over the lane, the balcony, its cover and the stair opposite. */
export function martasTrim(kit: MeshKit, h: House, detail: Detail) {
  if (h.seed !== HOUSE && h.seed !== GALLERY && h.seed !== ROW) return;
  const r = surveyed(h);
  if (!r || h.front?.from !== 2026) return;
  const save = kit.material, DECK = 24.6;
  const wall = (i: number) => {
    const [x, z] = r[i], [u, v] = r[(i + 1) % r.length], l = Math.hypot(u - x, v - z);
    return { l, f: facade(kit, (x + u) / 2, (z + v) / 2, (z - v) / l, (u - x) / l) };
  };
  /** Concrete rail with balusters between two points of the deck. */
  const rail = (a: P, b: P, y: number, finish: string, y1 = y) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (t: number, up: number) => v3(a[0] + (b[0] - a[0]) * t, y + (y1 - y) * t + up, a[1] + (b[1] - a[1]) * t);
    kit.material = finish;
    kit.beam(p(0, .87), p(1, .87), .2, .12, UP, [true, true]);
    if (detail > 1) { kit.beam(p(0, .45), p(1, .45), .1, .8, UP, [true, true]); return; }
    kit.beam(p(0, .07), p(1, .07), .18, .14, UP, [true, true]);
    const n = Math.max(2, Math.round(l / (detail ? .5 : .24)));
    for (let i = 0; i <= n; i++) { const c = p(i / n, 0), end = i % n === 0; kit.box(c.x, c.z, c.y + .1, c.y + (end ? .98 : .83), end ? .1 : .05, end ? .1 : .05); }
  };

  if (h.seed === ROW) {
    // The ochre dwelling stands on a red-brown plinth, broken by its door
    const { f, l } = wall(0);
    kit.material = 'brickRed';
    for (const [a, b] of [[11.62, 15.62], [17.12, 17.46]]) f.block(a - l / 2, b - l / 2, 22.4, 24, 0, .035);
  } else if (h.seed === HOUSE) {
    const south = wall(3), east = wall(0), deep = 1.15, turn = 1.6, end = 4.4, top = 26.95;
    for (const [{ f, l }, from, to] of [[south, -south.l / 2, south.l / 2 + deep], [east, -east.l / 2 - deep, -east.l / 2 + turn]] as const) {
      kit.material = 'white'; f.block(from, to, DECK - .28, DECK, 0, deep);
      kit.material = 'red'; f.block(from, to, DECK, DECK + .3, deep - .1, deep);
      kit.material = 'white'; f.block(from, to, DECK + .3, DECK + .85, deep - .1, deep);
      kit.material = 'glass'; f.block(from + .05, to - .05, DECK + .85, top - .15, deep - .07, deep - .04);
      kit.material = 'red';
      f.block(from, to, DECK + .85, DECK + .93, deep - .11, deep + .02); f.block(from, to, top - .15, top, deep - .11, deep + .02);
      const n = Math.max(2, Math.round((to - from) / 1.7));
      for (let i = 0; i <= n; i++) { const u = from + .06 + (to - from - .12) * i / n; f.block(u - .06, u + .06, DECK + .85, top, deep - .11, deep + .02); }
      if (detail === 0) {
        kit.material = 'timber';
        const m = Math.round((to - from) / .42);
        for (let i = 1; i < m; i++) { const u = from + (to - from) * i / m; f.block(u - .015, u + .015, DECK + .93, top - .15, deep - .045, deep - .02); }
        for (const y of [DECK + 1.25, DECK + 1.6]) f.block(from, to, y - .015, y + .015, deep - .045, deep - .02);
      }
      // Corrugated sheets fall outward from the wall, on the east also over the landing of the bridge
      const far = f === east.f ? -east.l / 2 + end : to;
      const a = f.at(from - .15, top + .4, 0), b = f.at(far + .15, top + .4, 0), c = f.at(far + .15, top + .03, deep + .3), d = f.at(from - .15, top + .03, deep + .3);
      kit.material = 'slate';
      kit.loft([a, b, c, d].map(p => p.clone().addScaledVector(UP, -.05)), [a, b, c, d], [true, true]);
    }
    {
      const { f, l } = east, u = (t: number) => t - l / 2, [door, foot, rest] = [.9, 2.2, end].map(u);
      // Behind the glass the landing: open to the bridge, then a solid parapet
      kit.material = 'red'; f.block(u(turn) - .06, u(turn) + .06, DECK, top, 0, deep);
      kit.material = 'glass'; f.block(u(turn) + .06, u(turn) + .07, DECK + .85, top - .15, .1, deep - .12);
      kit.material = 'concrete'; f.block(u(turn), rest, DECK - .28, DECK, 0, deep);
      f.block(foot, rest, DECK, DECK + .9, deep - .12, deep); f.block(rest - .12, rest, DECK, DECK + .9, 0, deep - .12);
      if (detail < 2) {
        kit.material = 'timber'; f.block(u(2.4), u(3.25), DECK, DECK + 2, 0, .05);
        kit.material = 'iron'; f.block(rest - .05, rest, DECK + .9, top + .2, deep - .06, deep - .01);
      }
      for (const at of [3.6, 6.9, 10.2]) {
        kit.material = 'red'; f.block(u(at) - .5, u(at) + .5, 29.6, 30.85, 0, .03);
        kit.material = 'glass'; f.block(u(at) - .37, u(at) + .37, 29.73, 30.72, .03, .036);
        if (detail) continue;
        kit.material = 'timber';
        for (const x of [-.37, 0, .37]) f.block(u(at) + x - .03, u(at) + x + .03, 29.73, 30.72, .036, .05);
        for (const y of [29.75, 30.35, 30.7]) f.block(u(at) - .37, u(at) + .37, y - .025, y + .025, .036, .05);
      }
      // Brick stacks with round pots at the foot of the north slope
      for (const [x, z] of [[-792.45, 828.35], [-796.1, 828.45]]) {
        kit.material = 'brick'; kit.box(x, z, 29, 31.35, .24, .24);
        if (detail < 2) { kit.box(x, z, 31.35, 31.45, .3, .3); kit.box(x, z, 31.45, 31.9, .13, .13); kit.box(x, z, 31.9, 32, .22, .22); } else kit.box(x, z, 31.35, 32, .15, .15);
      }
      // The footbridge bends a little at the pier in the corner of the yard and ends over the gate at the gallery opposite
      const start = f.at((door + foot) / 2, 0, deep), way: P[] = [[start.x, start.z], [-787.9, 840.75], [-785.75, 841.1]], w = .65;
      const side = way.slice(1).map(([x, z], i): P => { const [a, b] = way[i], n = Math.hypot(x - a, z - b); return [-(z - b) / n, (x - a) / n]; });
      const across = way.map((_, i): P => { const p = side[Math.max(0, i - 1)], q = side[Math.min(1, i)], k = 1 + p[0] * q[0] + p[1] * q[1]; return [(p[0] + q[0]) / k, (p[1] + q[1]) / k]; });
      const line = (d: number) => way.map(([x, z], i): P => [x + across[i][0] * d, z + across[i][1] * d]), left = line(-w), right = line(w);
      for (const i of [0, 1]) {
        const plan = [left[i], left[i + 1], right[i + 1], right[i]], level = (y: number) => plan.map(([x, z]) => v3(x, y, z));
        kit.material = 'concrete'; kit.loft(level(DECK - .28), level(DECK), [true, true]);
        for (const d of [-w + .08, w - .08]) { const p = line(d); rail(p[i], p[i + 1], DECK, 'concrete'); }
      }
      const [px, pz] = way[1];
      kit.material = 'rough'; kit.box(px + .05, pz, 20.9, DECK - .28, .38, .5);
      // Under it the boards of the yard gate, and the brick wall of the yard along the lane
      kit.material = 'timberWorn'; kit.beam(v3(px + .4, 22.95, pz + .05), v3(-785.2, 22.95, 841.25), .07, 2.5, UP, [true, true]);
      kit.material = 'brick'; kit.beam(v3(px - .12, 22.5, pz - .45), v3(-787.25, 22.5, 834.6), .24, 3.2, UP, [true, true]);
      kit.material = 'rough'; kit.box(-787.25, 834.4, 20.5, 24.3, .2, .2);
    }
  } else {
    const { f, l } = wall(0), deep = 1.2, at = (u: number, d: number): P => { const p = f.at(u, 0, d); return [p.x, p.z]; };
    kit.material = 'white'; f.block(-l / 2, l / 2, DECK - .22, DECK, 0, deep);
    // Open to the footbridge at its north end
    rail(at(-l / 2 + 1.75, deep - .1), at(l / 2 - .1, deep - .1), DECK, 'white');
    if (detail < 2) {
      kit.material = 'doorGreen'; f.block(5.5 - l / 2 - .42, 5.5 - l / 2 + .42, DECK, DECK + 2, 0, .05);
      kit.material = 'timber'; f.block(9.3 - l / 2 - .45, 9.3 - l / 2 + .45, DECK, DECK + 2.1, 0, .05);
      kit.material = 'iron';
      for (let i = 0; i < 6; i++) { const [x, z] = at(-l / 2 + .15 + (l - .3) * i / 5, deep - .1); kit.box(x, z, DECK + .95, 27.25, .025, .025); }
    }
    const roof = [f.at(-l / 2 - .2, 27.62, 0), f.at(l / 2, 27.62, 0), f.at(l / 2, 27.25, deep + .35), f.at(-l / 2 - .2, 27.25, deep + .35)];
    kit.material = 'slate';
    kit.loft(roof.map(p => p.clone().addScaledVector(UP, -.05)), roof, [true, true]);
    // Down along the end wall of the row beside it
    const from: P = [-785.9, 849.45], to: P = [-789.1, 850.75], steps = 14, foot = 22.35, dx = (to[0] - from[0]) / steps, dz = (to[1] - from[1]) / steps, long = Math.hypot(dx, dz);
    kit.material = 'stoneOld';
    for (let i = 0; i < steps; i++) {
      const y = DECK - (DECK - foot) * (i + 1) / (steps + 1), x = from[0] + dx * (i + .5), z = from[1] + dz * (i + .5);
      kit.beam(v3(x, foot - .5, z), v3(x, y, z), 1, long + .01, v3(dx / long, 0, dz / long), [true, true]);
    }
    const o: P = [dz / long * .45, -dx / long * .45], out = (to[1] - from[1]) * o[0] - (to[0] - from[0]) * o[1] > 0 ? 1 : -1;
    const side = (p: P): P => [p[0] - o[0] * out, p[1] - o[1] * out];
    rail(side(from), side(to), DECK, 'stoneOld', foot + .1);
  }
  kit.material = save;
}
