import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { corner as almedinaCorner } from './arcoAlmedina.ts';
import { borgesOriel, ROUND_ORIEL } from './borgesOriel.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { CHIADO_SPAN, CHIADO_STOREYS, chiadoFront, chiadoNeighbour } from './chiado.ts';
import type { House, HouseFront, P } from './city.ts';
import { band, curve, raised } from './evenBand.ts';
import { d, w } from './flores483.ts';
import { onCalcada } from './fronts.ts';
import type { Hole, Look } from './houses.ts';

// Rua Ferreira Borges and Rua Visconde da Luz in 1960, off the cards delcampe-391121157 (about 1950), 498649876 (1954–1962) and 422567281, the processions portugal-899,
// 969–971 and, where a front is the same today, the street view of April 2014. Dossier: sites/coimbra-timeline/dossiers/year-1960/rua-ferreira-borges-houses.md.
const CHIADO = 1320891522, ORIEL = 1675513216, BANK = 1006061788, GATE = 2072014029, CRUZ = 1649159905, TERRACE = 374360508, TOWER = 25035612;
type Seen = HouseFront & { storeys?: number };
const old = { from: 1960, whole: true, frame: 'white' } as const;
const seen = new Map<number, Seen>([
  [CHIADO, { ...old, bays: 1, wall: 'rose', bare: true, rows: ['T', 'T', 'T', 'T'], roof: 'hip', curtains: [{ span: CHIADO_SPAN as [number, number], panes: 3, frame: 'wine', recess: 0.62 }], storeyWeights: CHIADO_STOREYS,
    ground: 'dsdsd', groundWeights: [0.95, 2.75, 1.25, 2.75, 0.95], shop: 'wine', shopfronts: { 1: { transom: true }, 2: { display: 1, transom: true }, 3: { transom: true }, 4: { display: 1, transom: true }, 5: { transom: true } }, profile: { eaves: 43.17, ridge: 45.2 } }],
  // №3699 with its oriel over the street, there already on the card of 1954–1962
  [ORIEL, { ...old, storeys: 7, bays: 3, wall: 'limeGrey', bare: true, pane: 'casement', railFinish: 'iron', rows: ['sss', 'j-j', 'j-j', 'w-w', 'sss', '---'], ground: 'dsds', groundWeights: [0.6, 1.2, 0.6, 1.2], shop: 'timberDark', roof: 'eaves', profile: { eaves: 50, ridge: 52 } }],
  // №2015 beside the round oriel, of 1923 by the town's map: the front it has today. The carved head over its shop shows on portugal-974
  [831192586, { ...old, bays: 2, ground: 'ds', up: 'ess', rows: ['jj', 'ss', 'ss'], wall: 'white', low: 'limeOld', band: 'limeFaint', frame: 'white', pane: 'casement', railFinish: 'iron', tall: true, entryWidths: { 1: 1.28, 2: 4.47 }, entryHeights: { 1: 3.34, 2: 3.48 }, groundWeights: [1.92, 5.08], shopRecess: [0.39, 0.18], entryColours: { 1: 'doorGreen', 2: 'ironWhite' }, shopfronts: { 1: { openBay: true, surround: 'limeFaint' }, 2: { display: 1, transom: true, apron: 'limeSand', surround: 'limeFaint' } }, upperWeights: [2.64, 4.35], upperTop: 3.08, transomRows: [2, 3, 4], headRise: { 2: { 1: 0.6, 2: 0.43 } }, bayDetails: { 2: { 1: { width: 1.51, carvedFrame: true }, 2: { width: 3.12, sideLights: true, carvedFrame: true } }, 3: { 1: { width: 1.38, carvedFrame: true }, 2: { width: 2.99, sideLights: true, curvedRail: true } }, 4: { 1: { width: 1.38, carvedFrame: true }, 2: { width: 2.89, sideLights: true, carvedFrame: true } } }, balconyDetail: { 3: { pattern: 'scroll' }, 4: { pattern: 'rings' } }, storeyWeights: [4.7, 4.51, 4.2, 4.46], roof: 'eaves', profile: { eaves: 45.74, ridge: 51.08 } }],
  // №3002, next to the Chiado on delcampe-498649876: casements under a low light, over them a long balcony on stone brackets and sashes in small panes
  [883913739, { ...old, bays: 4, wall: 'yellow', pane: 'casement', rows: ['wwww', 'llll', 'wwww', 'wwww'], balconyDetail: { 3: { pattern: 'scroll', corbels: 4 } }, ground: 'dss', groundWeights: [0.8, 1, 1], shop: 'timberDark', roof: 'eaves', profile: { eaves: 41.95, ridge: 45.85 } }],
  // №4903, one bay of dark tiles with sashes
  [576653876, { ...old, bays: 1, wall: 'azulejo', band: 'white', pane: 'sash', rows: ['w', 'l', 'w'], ground: 's', shop: 'timberDark', roof: 'eaves', profile: { eaves: 39.83, ridge: 43.21 } }],
  // №7090: three stone arches, blue tiles, one long balcony of iron scrolls over them; №7160 with a broad shop window beside it
  [1750825231, { ...old, bays: 2, wall: 'azulejo', band: 'stoneOld', pane: 'casement', ground: 'ddd', entryHeads: 'aaa', rows: ['ll', 'ii', 'ii', 'll'], rowRise: [0, 0.35, 0, 0], balconyDetail: { 2: { pattern: 'scroll', corbels: 4 } }, shop: 'doorGreen', roof: 'eaves', profile: { eaves: 41.87, ridge: 43.74 } }],
  [1762890226, { ...old, bays: 2, wall: 'rose', band: 'stoneOld', pane: 'casement', ground: 's', rows: ['ll', 'ii', 'ww', 'ww'], rowRise: [0, 0.2, 0, 0], railFinish: 'ironWhite', balconyDetail: { 2: { pattern: 'ringBand' } }, shop: 'timberDark', roof: 'eaves', profile: { eaves: 42.34, ridge: 44.38 } }],
  [GATE, { ...old, wall: 'yellow', roof: 'hip', setback: true, setbackDepth: 1.1, profile: { eaves: 47.41, ridge: 48.86 } }],
  [CRUZ, { ...old, wall: 'limeOld', roof: 'eaves', sideGable: true, profile: { eaves: 41.12, ridge: 44.08 } }],
  [BANK, { ...old, storeys: 4, wall: 'limeSand', roof: 'hip', profile: { eaves: 45.2, ridge: 46.8 } }],
  // the narrow house between the streets, with its attic storey: the front it has today
  [TOWER, { ...old, storeys: 6, bays: 3, wall: 'plaster', band: 'limeCream', corners: 'limeCream', belts: 'limeCream', pane: 'casement', ground: 'sds', shop: 'timberDark', rows: ['w-w', 'www', 'sws', 'www', 'sws'], upperHalf: 0.61, tall: true, upperTop: 2.03, transomRows: [2, 3, 4, 5, 6],
    balconyDetail: { 4: { pattern: 'scroll', corbels: 2 }, 6: { pattern: 'scroll', corbels: 2 } }, railFinish: 'iron', archedAttic: { 0: 3, 1: 1 }, ceramicCrest: 2, storeyWeights: [3.18, 2.38, 2.43, 2.68, 2.38, 2.68], sides: { 1: { ground: '-', rows: ['-', 'w', 'w', 'w', 's'], transomRows: [3, 4, 5, 6], upperTop: 2.03 } }, profile: { eaves: 45.8, ridge: 47.2 } }],
  // Praça 8 de Maio, right of the kiosk (delcampe-1011866822): white, a balcony all along the second row
  [614976453, { ...old, bays: 4, wall: 'white', low: 'white', band: 'stone', corners: 'stone', pane: 'casement', ground: 'sdsd', shop: 'timberDark', rows: ['ssss', 'llll', 'wwww'], tall: true, upperHalf: 0.828, upperTop: 2.96, transomRows: [2, 3, 4], roof: 'hip' }],
]);

/** №3699 before the house with the oriel: in the middle of the picture of 1935 (portugal-310), between the Chiado and №4348. */
const SASHES: Seen = { ...old, bays: 4, wall: 'plaster', roof: 'eaves', profile: { eaves: 43.8, ridge: 45.8 } };

/** The shop of the narrow house lies on the street: its floor as the build of today has it, not the one of the lane behind. */
const TOWER_FLOOR = 28.83;
/** The corner by the gate: how much of it is cut off, m along either wall. */
const CUT = 1.4;
/** The outline begun `k` walls further on, and all that is told by the number of a wall with it. */
function begun(h: House, k: number): House {
  const ring = h.outline!, n = ring.length, to = (e: number) => (e - k + n) % n, [a, b] = [ring[k], ring[(k + 1) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = (Math.atan2(-(b[1] - a[1]) / l, -(b[0] - a[0]) / l) * 180 / Math.PI + 360) % 360;
  return { ...h, outline: ring.map((_, i) => ring[(i + k) % n]), at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn, w: l,
    ...(h.land && { land: h.land.map((_, i) => h.land![(i + k) % n]) }), ...(h.eaves && { eaves: h.eaves.map(([e, p, q]) => [to(e), p, q] as [number, number, number]) }),
    ...(h.beside && { beside: h.beside.map((o) => ({ ...o, edge: to(o.edge) })) }), open: h.open?.map((o) => typeof o === 'number' ? to(o) : [to(o[0]), o[1], o[2]] as const), joined: undefined };
}
/** In 1934 already: on the picture of the procession of 1935 (portugal-310) the Chiado with its glass, the sashes of №3699, the arches of №4348 and the corner house; the others by their
 *  year of building and for want of anything older. The seven storeys with the oriel on the plot of №3699 are later. */
const IN_1934 = new Set([CHIADO, ORIEL, BANK, GATE, CRUZ, TERRACE, TOWER, 831192586, 883913739, 576653876, 1750825231, 1762890226]);
export function borges1960Plot(h: House, year = 1960): House {
  const it = year === 1934 && h.seed === ORIEL ? SASHES : seen.get(h.seed);
  if (!it || h.front || !h.outline || (year === 1934 && !IN_1934.has(h.seed))) return h;
  const { storeys, ...known } = it, front: HouseFront = { ...known, from: year };
  let plot = h;
  if (h.seed === TOWER) { // the build turns it to the lane behind
    const k = h.outline.findIndex(([x, z]) => Math.hypot(x + 279.9, z + 58.1) < 0.3);
    if (k < 0 || h.outline.length !== 4) return h;
    const up = h.floor - TOWER_FLOOR; // the ground round a house is told from its floor
    if (k) plot = begun(h, k);
    if (Math.abs(up) > 0.01) plot = { ...plot, floor: TOWER_FLOOR, ...(plot.land && { land: plot.land.map((v) => typeof v === 'number' ? v + up : v.map((q) => q + up)) }) };
  }
  if (h.seed === BANK) {
    const [a, b, c, e] = h.outline; if (h.outline.length !== 4) return h;
    const along = (p: P, q: P): P => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * CUT / l, p[1] + (q[1] - p[1]) * CUT / l]; }, from = along(a, b);
    plot = { ...h, outline: [from, b, c, e, along(a, e)], at: [(from[0] + b[0]) / 2, (from[1] + b[1]) / 2], w: h.w - CUT, ...(h.land?.length === 4 && { land: [...h.land, h.land[0]] }), open: [3, 4] };
  }
  return { ...plot, ...(storeys ? { floors: storeys } : {}), front };
}

const lightsOn = (us: readonly number[], half: number, y0: number, y1: number, more: Partial<Hole> = {}) => us.map((u) => w(u, half, y0, y1, { grid: [2, 3], ...more }));
/** What is set out window by window, by the wall of the plan; metres from the left end of a wall. */
const laid = new Map<number, (h: House) => Front>([
  // №5939: four arched lights to the street, curled brows over them, one balcony all along; the gable on the steps as in 2014. The shop lies at 25.5 m, as borgesCorner.ts has it
  [CRUZ, (h) => {
    const four = [0.95, 2.6, 4.25, 5.9], two = [2.26, 5.66], at = 25.5 - h.floor;
    return { floors: [at, 3.25, 3.1, 3, 2.7, 41.12 - 37.55], look: { wall: 'limeOld', band: 'stoneOld', wide: 0.14, roof: { form: 'eaves', over: 0.45, pitch: 0.45, tile: 'tile' } },
      rows: {
        2: [[], [d(0.95, 0.5, 2.55, { colour: 'timberDark', fanlight: true }), d(4.1, 2.2, 2.6, { pane: 'shop', colour: 'timberDark' })], lightsOn(four, 0.5, 0.05, 2.15, { rise: 0.32 }).map((o, i) => i ? o : { ...o, balcony: 'iron', rail: [-3.3, 3.3] as const }),
          lightsOn(four, 0.5, 0.75, 2.1, { rise: 0.28 }), lightsOn(four, 0.5, 0.65, 1.9, { rise: 0.24 }), lightsOn(four, 0.48, 0.8, 2.2)],
        3: [[], [1.5, 3.96, 6.4].map((u) => w(u, 0.72, 0.35, 2.1, { pane: 'plain', rise: 0.45 })), ...[0.8, 0.8, 0.7].map((y) => lightsOn(two, 0.46, y, y + 1.42)), lightsOn(two, 0.46, 0.9, 2.5)],
      },
      draw: ({ kit, side, levels, detail }) => {
        if (levels.length < 6 || detail > 1) return;
        const f = side(2), g = side(3);
        kit.material = 'stoneOld';
        f.block(0, f.l, levels[2] - 0.16, levels[2] - 0.02, 0, 0.16); g.block(0, g.l, levels[2] - 0.16, levels[2] - 0.02, 0, 0.1);
        f.block(0, f.l, levels[5] - 0.16, levels[5] + 0.1, 0, 0.24);
        for (const u of [0.13, f.l - 0.13]) f.block(u - 0.12, u + 0.12, levels[2], levels[5] - 0.16, 0, 0.05);
        for (const i of [2, 3, 4]) { // strips between the bays; the moulding over each light rises over its arch and runs on between them
          for (const u of [1.775, 3.425, 5.075]) f.block(u - 0.07, u + 0.07, levels[i], levels[i + 1] - 0.2, 0, 0.03);
          if (detail || i > 3) continue;
          const spring = levels[i] + (i === 2 ? 2.15 : 2.1) + 0.3;
          for (const u of four) { const brow = curve(u - 0.726, u + 0.726, 14, (v) => spring - 0.05 + 0.32 * Math.cos(Math.abs(v - u) / 0.726 * Math.PI / 2) ** 2); band(kit, f, brow, raised(brow, 0.1), 0, 0.12); }
        }
      } };
  }],
  // №4348, №2–8 of the lane under the gate: three rows of arches as today; over them a cornice and a railing, the low storey standing back under a wide eave on brackets (portugal-310, delcampe-498649876)
  [GATE, (h) => {
    const floors = [4.76, 4.08, 4.12, 4.12, 47.41 - h.floor - 17.08], ring = h.outline!, long = (k: number) => { const [a, b] = [ring[k], ring[(k + 1) % ring.length]]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
    const wall = (k: number) => floors.map((v, i) => almedinaCorner(k, i, long(k), v).map((o) => ({ ...o, u: o.u + long(k) / 2, colour: i ? o.colour : 'timberDark' })));
    return { floors, rows: { 0: wall(0), 6: wall(6) }, look: { wall: 'yellow', band: 'stoneOld', wide: 0.14, wrapRails: [[3, 6, 0]], setback: true, setbackDepth: 1.1, roof: { form: 'hip', over: 0.95, pitch: 0.3, tile: 'tile' } },
      draw: ({ kit, side, levels, detail }) => {
        const f = side(0), g = side(6), y = h.floor + 17.08, eaves = 47.41;
        if (levels.length !== 4) { // the storey that stands back: brackets under its eave
          if (detail < 2) { kit.material = 'timberDark'; for (let u = 0.4; u < f.l; u += (f.l - 0.8) / 5) f.slab(u - 0.06, u + 0.06, eaves - 0.42, eaves - 0.04, -1.1, -0.3); }
          return;
        }
        kit.material = 'stoneOld';
        for (const [v0, v1, o] of [[-0.42, -0.24, 0.14], [-0.24, 0.02, 0.42], [0.02, 0.12, 0.5]] as const) { f.block(0, f.l, y + v0, y + v1, 0, o); g.block(g.l - 3, g.l, y + v0, y + v1, 0, o * 0.6); }
        kit.material = 'limeOld'; for (const a of [0, f.l - 0.34]) f.block(a, a + 0.34, levels[1], y - 0.42, 0, 0.06);
        if (detail === 2) return;
        kit.material = 'iron'; f.slab(0.05, f.l - 0.05, y + 0.98, y + 1.03, 0.02, 0.07);
        for (const u of [0.05, f.l / 2, f.l - 0.11]) f.slab(u, u + 0.06, y + 0.1, y + 1, 0.01, 0.07);
        if (!detail) for (let u = 0.19; u < f.l - 0.1; u += 0.14) f.slab(u, u + 0.022, y + 0.1, y + 0.98, 0.03, 0.055);
      } };
  }],
  // №2672: the pale corner house with a cupola that stood at the gate until the 1960s. Seen: the cut corner, one bay of the south wall, the bays to the street; the rest repeats them
  [BANK, (h) => {
    const top = 45.2 - h.floor, floors = [top - 12.2, 4.1, 4.1, 4], south = [2.4, 4.8, 7.2, 9.5], west = [2.1, 5.9, 9.7];
    const arch = (us: readonly number[], half: number, i: number) => lightsOn(us, half, [0, 0.75, 0.6, 0.5][i], [0, 3.1, 2.85, 2.5][i], { rise: half * 0.8, balcony: 'iron', sill: false, grid: [2, 2] });
    return { floors, look: { wall: 'limeSand', band: 'limeOld', wide: 0.16, roof: { form: 'hip', over: 0, pitch: 0.3, tile: 'tile' } },
      rows: {
        0: [south.map((u) => w(u, 0.6, 2.1, 3.6, { pane: 'lattice', colour: 'iron' })), arch(south, 0.6, 1), arch(south, 0.6, 2), arch(south, 0.6, 3)],
        3: [[...west.slice(0, 2).map((u) => w(u, 1.1, 0.9, 3.3, { pane: 'plain', rise: 0.3 })), d(west[2], 0.9, 3.1, { colour: 'timberDark', rise: 0.5, fanlight: true })], arch(west, 0.85, 1).map((o, i) => i < 2 ? o : { ...o, balcony: undefined }), arch(west, 0.85, 2), arch(west, 0.85, 3)],
        4: [[], arch([CUT * 0.7], 0.42, 1), arch([CUT * 0.7], 0.42, 2), arch([CUT * 0.7], 0.42, 3)],
      },
      draw: ({ kit, side, levels, detail }) => {
        if (levels.length < 4) return;
        const end = levels[3] + 4, walls = [0, 3, 4].map(side);
        for (const f of walls) {
          kit.material = 'stone'; f.block(0, f.l, h.foot, levels[0] + 1.1, 0, 0.1);
          f.block(0, f.l, levels[1] - 0.6, levels[1] - 0.05, 0, 0.24); f.block(0, f.l, end - 0.35, end, 0, 0.55);
          kit.material = 'limeSand'; f.slab(0, f.l, end, end + 0.85, -0.3, 0.02);
          kit.material = 'stone'; f.slab(0, f.l, end + 0.85, end + 0.98, -0.36, 0.1);
        }
        kit.material = 'white'; // broad pale pilasters from the course to the cornice
        for (const u of [0.42, 4, 7.8, walls[1].l - 0.42]) walls[1].block(u - 0.42, u + 0.42, levels[1] - 0.05, end - 0.35, 0, 0.3);
        for (const u of [0.42, walls[0].l - 0.42]) walls[0].block(u - 0.42, u + 0.42, levels[1] - 0.05, end - 0.35, 0, 0.16);
        { // the balcony over the doorway is of stone (delcampe-391121157)
          const f = walls[1], a = west[2] - 1.2, b = west[2] + 1.2, y = levels[1] - 0.05; kit.material = 'stone';
          f.block(a, b, y - 0.2, y, 0.2, 0.85); f.slab(a, b, y, y + 0.9, 0.72, 0.85); for (const u of [a, b - 0.13]) f.slab(u, u + 0.13, y, y + 0.9, 0.2, 0.72);
          f.slab(a - 0.04, b + 0.04, y + 0.9, y + 1, 0.68, 0.9); for (const u of [a + 0.15, b - 0.4]) f.block(u, u + 0.25, y - 0.6, y - 0.2, 0, 0.5);
        }
        // the belvedere over the corner (portugal-310): eight sides with arched lights, a broad cornice, a low lid. The cartouche below is left to the sculptor
        const [x, z] = walls[2].point(walls[2].l / 2, -1.1), r = 1.05, n = 8, drum = end + 2.9, rise = 0.45, lid = 1.32, ring = (k: number, by: number, y: number) => v3(x + Math.cos(k / n * 2 * Math.PI) * r * by, y, z + Math.sin(k / n * 2 * Math.PI) * r * by);
        for (let k = 0; k < n; k++) {
          const m = (k + 0.5) / n * 2 * Math.PI, out = v3(Math.cos(m), 0, Math.sin(m)), up = v3(Math.cos(m), 1, Math.sin(m));
          kit.material = 'limeSand'; kit.quad(ring(k, 1, end - 0.1), ring(k + 1, 1, end - 0.1), ring(k + 1, 1, drum), ring(k, 1, drum), out);
          kit.material = 'stone'; kit.quad(ring(k, lid, drum), ring(k + 1, lid, drum), ring(k + 1, lid, drum + 0.18), ring(k, lid, drum + 0.18), out); kit.quad(ring(k, 1, drum), ring(k + 1, 1, drum), ring(k + 1, lid, drum), ring(k, lid, drum), v3(0, -1, 0));
          if (detail < 2) { // an arched light in every side, in a stone frame
            const mid = Math.cos(Math.PI / n) * r, cx = x + Math.cos(m) * mid, cz = z + Math.sin(m) * mid, put = (u: number, y: number, o: number) => v3(cx - Math.sin(m) * u + Math.cos(m) * o, y, cz + Math.cos(m) * u + Math.sin(m) * o);
            for (const [paint, half, o] of [['white', 0.34, 0.025], ['glass', 0.24, 0.04]] as const) {
              kit.material = paint; const low = end + 0.95, spring = end + 2.15, c = put(0, spring, o);
              kit.quad(put(-half, low, o), put(half, low, o), put(half, spring, o), put(-half, spring, o), out);
              for (let j = 0; j < 6; j++) { const [p, q] = [j, j + 1].map((v) => v / 6 * Math.PI); kit.tri(c, put(half * Math.cos(p), spring + half * Math.sin(p), o), put(half * Math.cos(q), spring + half * Math.sin(q), o), out); }
            }
          }
          kit.material = 'lead';
          for (let j = 0; j < 4; j++) { const [p, q] = [j, j + 1].map((v) => v / 4 * Math.PI / 2), a = [lid * Math.cos(p), drum + 0.18 + rise * Math.sin(p)], b = [lid * Math.cos(q), drum + 0.18 + rise * Math.sin(q)];
            if (j < 3) kit.quad(ring(k, a[0], a[1]), ring(k + 1, a[0], a[1]), ring(k + 1, b[0], b[1]), ring(k, b[0], b[1]), up); else kit.tri(ring(k, a[0], a[1]), ring(k + 1, a[0], a[1]), v3(x, b[1], z), up); }
        }
        // behind it, over the same roof, a box with a grille under a flat lid, and something round on top (portugal-310). Its place, about 3 m from the street, is a guess
        { const f = walls[0], [a, b] = [0.9, 3.3], [far, near] = [-4.7, -2.3], lidAt = end + 2.9;
          kit.material = 'limeSand'; f.slab(a, b, end - 0.1, lidAt + 0.15, far, near);
          kit.material = 'stone'; f.slab(a - 0.3, b + 0.3, lidAt + 0.15, lidAt + 0.33, far - 0.3, near + 0.3);
          if (detail < 2) { kit.material = 'dark'; f.panel(a + 0.35, b - 0.35, end + 1.1, end + 2.5, near + 0.02); kit.material = 'iron'; for (let u = a + 0.45; u < b - 0.35; u += detail ? 0.5 : 0.2) f.panel(u - 0.02, u + 0.02, end + 1.1, end + 2.5, near + 0.04); }
          const [cx, cz] = f.point((a + b) / 2, (far + near) / 2), m = [12, 8, 6][detail], at = (k: number, rr: number, yy: number) => v3(cx + Math.cos(k / m * 2 * Math.PI) * rr, yy, cz + Math.sin(k / m * 2 * Math.PI) * rr);
          kit.material = 'lead'; for (let k = 0; k < m; k++) { const t = (k + 0.5) / m * 2 * Math.PI, out = v3(Math.cos(t), 0, Math.sin(t)), [p, q] = [lidAt + 0.3, end + 4.8]; kit.quad(at(k, 0.6, p), at(k + 1, 0.6, p), at(k + 1, 0.6, q), at(k, 0.6, q), out); kit.tri(at(k, 0.6, q), at(k + 1, 0.6, q), v3(cx, q + 0.12, cz), v3(0, 1, 0)); } }
      } };
  }],
]);

/** №3699 in 1934, heights and axes measured on portugal-310 by the reviewer's camera, good to 0.3 m. The shop is hidden by the crowd and the rails of the balconies by cloths: both are guesses. */
function sashes(h: House): Front {
  const us = [1.3, 3.4, 6.2, 8.2], levels = [31.75, 33.5, 37.05, 40.25, 43.8], floors = levels.map((v, i) => v - (i ? levels[i - 1] : h.floor)), frame = { pane: 'sash' as const, sill: true };
  return { floors, look: { wall: 'plaster', band: 'limeOld', wide: 0.16, roof: { form: 'eaves', over: 0.5, pitch: 0.4, tile: 'tile' } },
    rows: { 0: [
      [d(1.3, 0.55, 2.7, { colour: 'timberDark', fanlight: true }), d(4.3, 1.5, 2.9, { pane: 'shop', colour: 'timberDark' }), d(7.9, 1.3, 2.9, { pane: 'shop', colour: 'timberDark' })],
      us.map((u) => w(u, 0.55, 0.35, 1.25, { grid: [2, 2] })),
      us.map((u) => w(u, 0.55, 0.05, 2.65, { grid: [2, 4], balcony: 'iron', sill: false })),
      us.map((u, i) => w(u, 0.55, 1.05, 2.65, { ...frame, grid: i > 1 ? [5, 6] : [3, 4] })),
      us.map((u) => w(u, 0.55, 0.65, 2.15, { ...frame, grid: [3, 4] })),
    ] },
    draw: ({ kit, side, levels: at, detail }) => {
      if (at.length < 5 || detail > 1) return;
      const f = side(0), top = 43.8; kit.material = 'limeOld';
      for (const [a, b] of [[0, 0.4], [f.l - 0.55, f.l - 0.08]]) f.block(a, b, at[1], top - 0.3, 0, 0.1);
      f.block(0, f.l, at[1] - 0.14, at[1] + 0.06, 0, 0.16); f.block(0, f.l, top - 0.3, top - 0.05, 0, 0.3);
    } };
}

/** №4567 on the terrace side: a shop and two rows under the eaves, drawn apart from the storeys of the square below, which lie at other heights. */
function terraceSide(h: House, kit: Parameters<typeof wallOf>[0], detail: number) {
  const f = wallOf(kit, h.outline!, 2), street = 26.9, us = [f.l * 0.2, f.l * 0.5, f.l * 0.8];
  const light = (u: number, half: number, y0: number, y1: number, frame: string, rows: number) => {
    kit.material = 'stoneOld'; f.block(u - half - 0.14, u + half + 0.14, y0 - 0.12, y1 + 0.14, 0, 0.05);
    kit.material = frame; f.panel(u - half, u + half, y0, y1, 0.06);
    kit.material = 'glass'; for (const s of [-1, 1]) f.panel(u + s * half / 2 - half / 2 + 0.05, u + s * half / 2 + half / 2 - 0.05, y0 + 0.06, y1 - 0.06, 0.065);
    if (!detail) { kit.material = frame; for (let k = 1; k < rows; k++) f.panel(u - half, u + half, y0 + (y1 - y0) * k / rows - 0.02, y0 + (y1 - y0) * k / rows + 0.02, 0.07); }
  };
  for (const u of us) { light(u, 0.95, street + 0.1, street + 2.75, 'timberDark', 2); light(u, 0.52, street + 4.1, street + 6.1, 'white', 2); light(u, 0.48, street + 7.55, street + 9.1, 'white', 3); }
  kit.material = 'stoneOld'; f.block(0, f.l, street + 3.4, street + 3.56, 0, 0.14);
  f.block(us[0] - 0.8, us[1] + 0.8, street + 3.88, street + 4.02, 0, 0.75);
  kit.material = 'iron'; f.block(us[0] - 0.78, us[1] + 0.78, street + 4.94, street + 4.99, 0.68, 0.73);
  for (const u of [us[0] - 0.78, us[1] + 0.75]) f.block(u, u + 0.03, street + 4.94, street + 4.99, 0, 0.7);
  if (!detail) for (let u = us[0] - 0.78; u < us[1] + 0.78; u += 0.14) f.block(u, u + 0.022, street + 4.02, street + 4.94, 0.69, 0.715);
}

/** Nearly every shop on the cards has a deep pale awning on iron arms, many with narrow stripes, and a scalloped edge. Not on the Chiado, which has its glass, nor on the corner house by the gate; the squares at either end have modules of their own. */
const BARE = new Set([CHIADO, BANK, GATE, TOWER]), REACH = 1.45;
const dice = ([x, z]: P, n: number) => { const v = Math.sin(Math.round(x * 2) * 12.9898 + Math.round(z * 2) * 78.233 + n * 37.719) * 43758.5453; return v - Math.floor(v); };
const facing = (ring: readonly P[], k: number) => { const [a, b] = [ring[k], ring[(k + 1) % ring.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return l > 2.2 && onCalcada({ at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: Math.atan2(-(b[1] - a[1]) / l, -(b[0] - a[0]) / l) * 180 / Math.PI }); };
function awnings(h: House, look: Look): Look {
  const ring = h.outline;
  if (!ring || h.at[1] < -165 || h.at[1] > 170 || BARE.has(h.seed) || (h.kind !== 'shop' && h.kind !== 'house')) return look;
  const street = ring.map((_, k) => k).filter((k) => facing(ring, k));
  if (!street.length) return look;
  const shops = new Map<number, { i: number; from: number; to: number; top: number }>(), before = look.front;
  return { ...look,
    holes: (s, i, l) => {
      const k = s.edge ?? (s.face === 'front' ? 0 : -1), row = look.holes(s, i, l), glass = street.includes(k) && i < 3 ? row.filter((o) => o.pane === 'shop') : [];
      if (!glass.length) return row;
      // one awning for the whole shop; the two of №1674 have the doorway with its carving between them
      const sets = h.seed === ROUND_ORIEL ? glass.map((o) => [o]) : [glass];
      if (dice(h.at, k) < 0.85) sets.forEach((set, j) => shops.set(k + j * 100, { i, from: Math.min(...set.map((o) => o.u - o.half)) + l / 2, to: Math.max(...set.map((o) => o.u + o.half)) + l / 2, top: Math.max(...set.map((o) => o.y1 + (o.rise ?? 0))) }));
      return row.map((o) => o.awning ? { ...o, awning: undefined } : o);
    },
    front: (f, heights, top, detail, settled) => {
      before?.(f, heights, top, detail, settled);
      if (detail || Math.abs(heights[0] - h.floor) > 1) return;
      const { kit } = f;
      for (const [k, { i, from, to, top: head }] of shops) {
        if (heights[i] === undefined) continue;
        const g = wallOf(kit, ring, k % 100), y = Math.min(heights[i] + head + 0.58, (heights[i + 1] ?? top) - 0.08), a = Math.max(0.1, from - 0.15), b = Math.min(g.l - 0.1, to + 0.15), n = Math.max(2, Math.round((b - a) / 0.16)), striped = dice(h.at, k + 9) < 0.5, edge = y - 0.78;
        const at = (u: number, v: number, out: number) => { const [x, z] = g.point(u, out); return v3(x, v, z); }, out = v3(g.n[0], 0, g.n[1]), up = v3(0, 1, 0), down = v3(0, -1, 0);
        for (let j = 0; j < n; j++) {
          const [p, q] = [a + (b - a) * j / n, a + (b - a) * (j + 1) / n], m = (p + q) / 2;
          kit.material = striped && j % 2 ? 'limeGrey' : 'white';
          const sheet = [at(p, y, 0.06), at(q, y, 0.06), at(q, edge, REACH), at(p, edge, REACH)] as const;
          kit.quad(...sheet, up); kit.quad(...sheet, down);
          kit.quad(at(p, edge, REACH), at(q, edge, REACH), at(q, edge - 0.14, REACH), at(p, edge - 0.14, REACH), out); kit.tri(at(p, edge - 0.14, REACH), at(q, edge - 0.14, REACH), at(m, edge - 0.22, REACH), out);
        }
        kit.material = 'iron'; for (const u of [a + 0.03, b - 0.03]) kit.beam(at(u, edge - 0.5, 0.05), at(u, edge, REACH - 0.03), 0.03, 0.03, up);
      }
    } };
}

export function borges1960(h: House, look: Look, year = 1960): Look {
  const set = year === 1934 && h.seed === ORIEL ? sashes : laid.get(h.seed);
  if (set && h.front?.from === year && h.outline) look = dress(h, look, set(h));
  if (h.seed === 883913739 && h.front?.from === year) { const { holes } = look; look = { ...look, holes: (s, i, l) => holes(s, i, l).map((o) => i > 1 && o.pane === 'casement' ? { ...o, pane: 'sash', grid: [4, 6] } : o) }; }
  if (h.seed === CHIADO || (h.seed === ORIEL && year === 1960)) {
    const before = look.front, bare = { ...h, front: undefined }, { floors } = look;
    look = { ...look, front: (f, heights, top, detail, settled) => {
      before?.(f, heights, top, detail, settled);
      if (h.seed === CHIADO) chiadoFront(f.kit, bare, floors, detail); else chiadoNeighbour(f.kit, bare, floors, detail);
    } };
  }
  if (h.seed === TERRACE && h.outline?.length === 4) {
    const { front: before, holes } = look, all = look.floors.reduce((a, b) => a + b, 0), eaves = h.front?.profile?.eaves;
    look = { ...look, floors: eaves ? look.floors.map((v) => v * (eaves - h.floor) / all) : look.floors, holes: (s, i, l) => s.edge === 2 ? [] : holes(s, i, l), front: (f, heights, top, detail, settled) => { before?.(f, heights, top, detail, settled); if (detail < 2) terraceSide(h, f.kit, detail); } };
  }
  return awnings(h, borgesOriel(h, look, year));
}
