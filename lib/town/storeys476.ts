import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { roofHeight } from './roofPlanes.ts';

// Four houses of 2026 whose storeys were guessed, ticket 476: Montarroio 24 and the blue house between Montarroio and Saragoça, Rua Carlos
// Alberto Pinto de Abreu beyond No. 79, Rua das Parreiras 1. Openings from Street View of 2026, heights from the DGT laser survey of 2024.
// Dossier: sites/coimbra-timeline/dossiers/today/rua-de-montarroio/storeys476.md
// Rua do Cabido 1-7 at the corner of Largo da Sé Velha, ticket 72, by the same method: dossiers/today/cabido/README.md

type Hole = ReturnType<Look['holes']>[number];
/** [middle from the left end, half width, sill, head], absolute heights; the sill of a door is its threshold. */
type Opening = readonly [number, number, number, number, Partial<Hole>?];
type Wall = { levels: readonly number[]; rows: readonly (readonly Opening[])[]; base?: readonly [string, number] };

const BLUE = 860266228, ABREU = 2051843127, PARREIRAS = 1761332492, MONTARROIO = 423154749, CABIDO = 2036896486;
const door = { pane: 'door', raisedEntry: true } as const, light = { pane: 'casement', sill: true } as const, tall = { pane: 'casement' } as const;
const rail = (u: number, half: number, l: number) => ({ balcony: 'iron' as const, flush: true, rail: [u - l / 2 - half, u - l / 2 + half] as const });

/** The doors of the blue house on Montarroio stand between the windows, 2.17 m apart. */
const bay = (i: number) => 1.45 + 2.17 * i, lane = 19.86, thresholds = [50.45, 0, 50.72, 0, 50.85, 0, 51.25];
const sash = { pane: 'sash', sill: true } as const, french = (u: number, half: number, l: number) => ({ ...tall, ...rail(u, half, l) });
const balcony = (u: number, l: number) => ({ ...tall, balcony: 'iron', rail: [u - l / 2 - 1.25, u - l / 2 + 1.25] }) as const;
const cabidoLevels = [61.36, 66.5, 70.2, 73.1, 76.7], square = 10.15, street = 14.9;
const walls: Record<string, Wall> = {
  // Largo da Sé Velha: two bays, the glazed doors of the café open on its raised platform
  [`${CABIDO}:0`]: { levels: cabidoLevels, rows: [
    [2.25, 7.1].map((u) => [u, 0.72, 62.15, 65.7, { ...door, colour: 'ironGreen', shopfront: { leaf: 'glassPair', transom: true } }] as const), [2.25, 7.1].map((u) => [u, 0.6, 67.35, 69.1, sash] as const),
    [2.25, 7.1].map((u) => [u, 0.5, 70.25, 72.5, balcony(u, square)] as const), [2.25, 7.1].map((u) => [u, 0.55, 73.95, 75.7, sash] as const),
  ] },
  // Rua do Cabido: two bays of the corner, then the three of No. 3 with its portal
  [`${CABIDO}:1`]: { levels: cabidoLevels, rows: [
    [...([[2.1, 62.4], [5.25, 63.05], [7.95, 63.6], [10.55, 64.1]] as const).map(([u, y]) => [u, 0.55, y, 66.05, { ...door, colour: 'timberDark' }] as const), [12.9, 0.42, 65.4, 66.05, { ...tall, grille: 'grid' }]],
    [2.1, 5.3, 7.95, 10.5, 12.9].map((u) => [u, 0.52, 67.5, 69.1, sash] as const),
    [2.1, 5.3, 7.95, 10.5, 12.9].map((u) => [u, 0.5, 70.25, 72.3, u === 7.95 ? balcony(u, street) : french(u, 0.5, street)] as const),
    [2.1, 5.3, 7.95, 10.5, 12.9].map((u) => u === 7.95 ? [u, 0.5, 73.15, 75.2, balcony(u, street)] as const : [u, 0.5, u < 6 ? 73.9 : 73.5, u < 6 ? 75.6 : 75, sash] as const),
  ] },
  // Rua de Saragoça: one tall storey over a grey base with barred lights
  [`${BLUE}:0`]: { levels: [54.72, 60.8], base: ['lead', 56.1], rows: [[
    ...[1.8, 4.65, 7.5, 10.3].map((u) => [u, 0.5, 56.95, 58.6, { ...light, rise: 0.18, cellarLight: { half: 0.45, y0: 55.45, y1: 55.8 } }] as const),
    [13, 0.55, 55, 58.35, { ...door, rise: 0.18 }], [15.8, 0.5, 56.95, 58.6, { ...light, rise: 0.18 }], [18.4, 0.5, 55.35, 58.35, { ...door, rise: 0.18 }],
  ]] },
  // Rua de Montarroio, three metres lower: three storeys, the last bay with pairs of arches
  [`${BLUE}:2`]: { levels: [50.3, 54.5, 57.45, 60.95], base: ['lead', 51.75], rows: [
    [0, 1, 2, 3, 4, 5, 6].map((i) => i % 2 ? [bay(i), 0.5, 52.3, 53.8, light] as const : [bay(i), 0.55, thresholds[i], 53.8, { ...door, colour: 'lead' }] as const),
    [...[0, 1, 2, 3, 4, 5, 6].map((i) => i % 2 ? [bay(i), 0.5, 54.6, 57.05, { ...tall, ...rail(bay(i), 0.55, lane) }] as const : [bay(i), 0.45, 55.4, 57.05, light] as const),
      ...[17.15, 18.6].map((u) => [u, 0.5, 54.75, 56.45, { ...tall, rise: 0.48 }] as const)],
    [...[0, 1, 2, 3, 4, 5, 6].map((i) => [bay(i), 0.48, 57.5, 59.9, tall] as const), ...[17.15, 18.6].map((u) => [u, 0.5, 57.5, 59.5, { ...tall, rise: 0.35 }] as const)],
  ] },
  [`${ABREU}:0`]: { levels: [37.79, 41.35, 46.05], rows: [
    [[2.35, 0.55, 37.4, 39.7, door], [4.92, 0.62, 38.45, 39.7, light], [7.45, 0.58, 37.5, 39.75, door], [10.05, 0.62, 37.7, 39.75, door]],
    [[2.25, 0.48, 42.5, 44.2, light], [4.8, 0.55, 41.5, 44.35, { ...tall, ...rail(4.8, 0.55, 12.33) }], [7.45, 0.55, 41.5, 44.35, { ...tall, ...rail(7.45, 0.55, 12.33) }], [10.1, 0.48, 42.5, 44.3, light]],
  ] },
  [`${PARREIRAS}:0`]: { levels: [20.9, 23.05, 25.05], base: ['brick', 21.3], rows: [
    [[2.3, 0.46, 21.65, 22.6, light], [4.25, 0.42, 20.85, 22.7, { ...door, colour: 'white' }], [6.28, 0.46, 21.65, 22.6, light]],
    [[2.3, 0.44, 23.65, 24.6, light], [4.28, 0.3, 23.85, 24.6, light], [6.28, 0.46, 23.65, 24.6, light]],
  ] },
  // One storey over a pink base with barred lights
  [`${MONTARROIO}:0`]: { levels: [50.15, 57.05], base: ['rose', 51.4], rows: [[
    [1.05, 0.75, 50.55, 54.05, door], ...[4.75, 7.72].map((u) => [u, 0.5, 52.25, 54.2, { ...light, cellarLight: { half: 0.45, y0: 50.52, y1: 50.92 } }] as const),
  ]] },
};

/** Frame of an edge: `at` a point along it and back from it. */
function frame(ring: readonly P[], i: number) {
  const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
  return { l, x, z, at: (u: number, t: number): P => [a[0] + x * u + z * t, a[1] + z * u - x * t] };
}
const same = (h: House, first: P) => h.outline?.[0][0] === first[0] && h.outline[0][1] === first[1];

export function storeys476(h: House): House {
  const r = h.outline, measured = h.front?.profile?.measured;
  if (h.seed === BLUE && r && measured && same(h, [-9.4, -358.2])) {
    // A strip along Montarroio carries the three storeys of that street, the rest the one storey of the other.
    const thin = 0.6, on = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * thin / l, a[1] + (b[1] - a[1]) * thin / l]; };
    const west = on(r[2], r[1]), east = on(r[3], r[0]), roof = measured.roof;
    const shift = (o: P): RoofPlane[] => roof.slopes.map(([x, z, y]) => [x, z, y + x * (o[0] - r[0][0]) + z * (o[1] - r[0][1])]);
    const parts: RoofPart[] = [
      { ring: [r[0], r[1], west, east], edges: [0, 1, -1, 3], eaves: 60.8, ridge: 63.53, planes: shift(r[0]), groups: roof.groups, caps: roof.caps, panels: roof.panels },
      { ring: [r[2], r[3], east, west], edges: [2, 3, -1, 1], eaves: 60.95, ridge: 61.6, planes: shift(r[2]), groups: roof.groups, base: 50.3 },
    ];
    return { ...h, front: { ...h.front!, profile: { eaves: 60.8, ridge: 63.53, fullDepth: true, parts } } };
  }
  if (h.seed === ABREU && measured && h.front!.profile!.eaves === 45.31) return { ...h, floors: 2, front: { ...h.front!, profile: { ...h.front!.profile!, eaves: 46.05 } } };
  if (h.seed === PARREIRAS && measured) return { ...h, floors: 2, front: { ...h.front!, storeyWeights: undefined } };
  const survey = h.lidar?.compound;
  if (h.seed === MONTARROIO && r && survey && !h.front?.profile && same(h, [-0.8, -342.9])) {
    const { lidar: _, ...house } = h;
    return { ...house, floors: 1, front: { ...h.front, from: 2026, wall: 'blue', profile: { eaves: 57.05, ridge: 59.55, fullDepth: true,
      parts: [{ ring: r, edges: [0, 1, 2, 3], eaves: 57.05, ridge: 59.55, planes: survey.slopes, groups: survey.groups, caps: survey.caps, panels: survey.panels }] } } };
  }
  return h;
}

const changed = (h: House) => [BLUE, ABREU, PARREIRAS, MONTARROIO, CABIDO].includes(h.seed);
/** The storeys and openings of a wall seen from the street; `base` is the level the storeys are counted from. */
export function storeys476Look(h: House, look: Look, edge: number, base: number, year = 2026): Look {
  const wall = changed(h) ? walls[`${h.seed}:${edge}`] : undefined;
  if (!wall) return look;
  const { levels, rows } = wall, land = look.land, down = h.floor - base;
  // the doors of nos 13-14 were measured from the land of the build, which stands up to 0.6 m over the laser survey there: where the square is laid on the survey (seVelha1960.ts) they go down with it
  const settled = h.seed === CABIDO && (h.foot ?? 99) < 61;
  return { ...look, floors: levels.slice(1).map((y, i) => y - (i ? levels[i] : base)), jetty: 0, low: undefined, belts: undefined,
    land: land && ((x, z) => land(x, z) + down), ...(wall.base ? { base: [wall.base[0], wall.base[1] - base] as const, baseRound: true } : { base: undefined }),
    holes: (s, i, l) => {
      const own = s.edge === edge ? rows : h.seed === CABIDO ? walls[`${h.seed}:${s.edge}`]?.rows : undefined;
      if (!own) return h.seed !== BLUE && !(h.seed === MONTARROIO && s.edge === 1) ? look.holes(s, i, l).filter((o) => !(h.seed === ABREU && s.edge === 2 && o.u + l / 2 < 3)) // the roof of No. 5984 stands there
        : [];
      return (own[i] ?? []).map(([u, half, y0, y1, seen]): typeof own[number][number] => [u, half, y0, y1, year < 2000 && seen && 'shopfront' in seen ? { ...tall, transom: true, colour: 'lead' } : seen]).map(([u, half, y0, y1, more]) => ({ pane: 'casement' as const, ...more, u: u - l / 2, half, y0: y0 - levels[i] - (settled && !i && y0 < 65 ? (y0 > 64 ? 0.18 : y0 > 63.5 ? 0.4 : 0.6) : 0), y1: y1 - levels[i],
        ...(more?.cellarLight && { cellarLight: { ...more.cellarLight, y0: more.cellarLight.y0 - levels[i], y1: more.cellarLight.y1 - levels[i] } }) }));
    } };
}

/** Blocks on a wall: from u0 to u1 along it, d0 to d1 out of it, y0 to y1 up. */
function boxes(kit: MeshKit, f: ReturnType<typeof frame>) {
  const out = v3(-f.z, 0, f.x), along = v3(f.x, 0, f.z), up = v3(0, 1, 0);
  const at = (u: number, d: number, y: number) => { const p = f.at(u, -d); return v3(p[0], y, p[1]); };
  return (u0: number, u1: number, d0: number, d1: number, y0: number, y1: number) => {
    for (const [d, dir] of [[d1, out], [d0, out.clone().negate()]] as const) kit.quad(at(u0, d, y0), at(u1, d, y0), at(u1, d, y1), at(u0, d, y1), dir);
    for (const [y, dir] of [[y1, up], [y0, up.clone().negate()]] as const) kit.quad(at(u0, d0, y), at(u1, d0, y), at(u1, d1, y), at(u0, d1, y), dir);
    for (const [u, dir] of [[u1, along], [u0, along.clone().negate()]] as const) kit.quad(at(u, d0, y0), at(u, d1, y0), at(u, d1, y1), at(u, d0, y1), dir);
  };
}

/** The balcony of the whole third storey on Montarroio, a stone slab with an iron rail. */
export function storeys476Rails(kit: MeshKit, h: House, detail: 0 | 1 | 2) {
  if (h.seed === MONTARROIO && h.front?.profile?.parts) return gableWindow(kit, h);
  if (h.seed === CABIDO && h.front?.profile && detail < 2) return cabidoPortal(kit, h);
  if (h.seed !== BLUE || h.front?.profile?.parts?.length !== 2) return;
  const f = frame(h.outline!, 2), box = boxes(kit, f);
  const y = 57.45, end = f.l - 0.1, deep = 0.7;
  kit.material = 'limeSand';
  box(0.1, end, 0, deep, y - 0.16, y); box(0.1, end, 0, 0.4, y - 0.34, y - 0.16);
  kit.material = 'iron';
  for (const [level, high] of [[y + 0.07, 0.03], [y + 0.6, 0.025], [y + 0.9, 0.045]] as const) {
    box(0.12, end - 0.02, deep - 0.06, deep - 0.03, level, level + high);
    for (const u of [0.12, end - 0.05]) box(u, u + 0.03, 0, deep - 0.06, level, level + high);
  }
  if (detail === 2) return;
  const n = Math.round((end - 0.2) / (detail ? 0.32 : 0.14));
  for (let i = 0; i <= n; i++) { const u = 0.14 + (end - 0.22) * i / n; box(u, u + 0.018, deep - 0.054, deep - 0.036, y, y + 0.92); }
}

/** The west gable of Montarroio 24 is white down to the ground, without the pink base, with an attic window in a stone surround. */
function gableWindow(kit: MeshKit, h: House) {
  const f = frame(h.outline!, 1), out = v3(-f.z, 0, f.x), u = 3.2, sill = 56.75, head = 57.95;
  const flat = (a: number, b: number, y0: number, y1: number, d: number) => {
    const at = (e: number, y: number) => { const p = f.at(e, -d); return v3(p[0], y, p[1]); };
    kit.quad(at(a, y0), at(b, y0), at(b, y1), at(a, y1), out);
  };
  const [part] = h.front!.profile!.parts!, top = (e: number) => roofHeight(part.planes!, part.ring[0], f.at(e, 0), part.groups) - 0.12;
  const at = (e: number, y: number) => { const p = f.at(e, -0.04); return v3(p[0], y, p[1]); };
  kit.material = 'white';
  for (let i = 0, n = 12; i < n; i++) { const a = f.l * i / n, b = f.l * (i + 1) / n; kit.quad(at(a, h.foot - 0.5), at(b, h.foot - 0.5), at(b, top(b)), at(a, top(a)), out); }
  for (const [e, dir] of [[0, v3(-f.x, 0, -f.z)], [f.l, v3(f.x, 0, f.z)]] as const) { // its edges, 4 cm deep
    const back = (y: number) => { const p = f.at(e, 0); return v3(p[0], y, p[1]); };
    kit.quad(back(h.foot - 0.5), at(e, h.foot - 0.5), at(e, top(e)), back(top(e)), dir);
  }
  kit.material = 'limeSand'; flat(u - 0.57, u + 0.57, sill - 0.15, head + 0.15, 0.06);
  kit.material = 'white'; flat(u - 0.42, u + 0.42, sill, head, 0.07);
  kit.material = 'glass'; for (const side of [-1, 1]) flat(u + side * 0.205 - 0.165, u + side * 0.205 + 0.165, sill + 0.06, head - 0.06, 0.08);
}

/** The portal of Rua do Cabido 3: a moulded shelf over the door and a waisted panel up to the window. */
function cabidoPortal(kit: MeshKit, h: House) {
  const box = boxes(kit, frame(h.outline!, 1)), u = 7.95;
  kit.material = 'stone';
  for (const [half, deep, y0, y1] of [[0.85, 0.1, 66.2, 66.5], [0.95, 0.2, 66.5, 66.62], [1.05, 0.28, 66.62, 66.76], [0.62, 0.1, 66.76, 66.92], [0.42, 0.1, 66.92, 67.16], [0.6, 0.1, 67.16, 67.36]]) box(u - half, u + half, 0, deep, y0, y1);
}
