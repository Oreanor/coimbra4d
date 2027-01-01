import { collegeApron } from './altaWalk.ts';
import { facade, highOf, portal, ring, steps, v3, wing, type Box, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';
import { espiritoStreet } from './espiritoStreet.ts';
import type { Monument } from '../city.ts';

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };

// Three colleges of Rua da Sofia, range by range: x along the street as one faces it from the street, z into the block, heights over the
// college's floor. Dossier: sites/coimbra-timeline/dossiers/today/rua-da-sofia/colleges.md.
//   MEASURED: Graça by the survey of its barracks of 1879 (1:400) and the laser survey of 2024; Carmo by the laser survey of 2024, its courts
//   the same on the plan of about 1880; Espírito Santo before 2026 by that plan and by the two courts that still stand.
//   RESTORED: what stood before the 19th century on the same lines; the heights of Carmo before the hospital of 1851-54.
// Where two ranges meet in one outer wall, the lower stands back 0.4 m: two walls in one plane would cut each other's windows.
type Range = {
  box: Box; eaves: number; ridge: number; floors: number;
  /** An open court in the middle, with a gallery round it if `step` is given: how far apart its arches stand. */
  court?: Box; step?: number;
  along?: 'x' | 'z'; roof?: 'gable' | 'hip' | 'flat';
  from?: number; to?: number;
  /** Its street wall is drawn apart, by a photograph. */
  bare?: true;
  /** How far its eaves reach out, 0.4 m if not said. */
  over?: number;
  /** No windows of its own. */
  blind?: true;
};

const graca: Range[] = [
  { box: [-44.5, -10, 44.5, 0], eaves: 16.1, ridge: 18.7, floors: 3, along: 'x' },
  // its end by the church: the laser has the roof 1.5 m further, over a great pier of stone at the corner (dossiers/sofia-sculpture.md)
  { box: [44.5, -10, 46, 0], eaves: 16.1, ridge: 18.7, floors: 3, along: 'x', blind: true },
  { box: [-44.1, -18.5, -38.8, -9.5], eaves: 14.8, ridge: 16.3, floors: 3, along: 'z' },
  { box: [-47.8, -50, 49.7, -35], eaves: 18, ridge: 20.6, floors: 4, along: 'x', roof: 'hip' },
  // three double arches on a side (SIPA 2714)
  { box: [17.6, -35.3, 44.1, -8], court: [22.5, -30.2, 39.9, -12.7], step: 2.9, eaves: 12.9, ridge: 14.7, floors: 2 },
  { box: [9, -35.3, 17.6, -9], eaves: 11.7, ridge: 13.7, floors: 2, along: 'z' },
  // the kitchen and the stable of the barracks
  { box: [1.3, -25, 9, -9], eaves: 10.9, ridge: 13.2, floors: 2, along: 'z', from: 1840, to: 2000 },
  { box: [-.3, -25, 9, -9], eaves: 10.9, ridge: 13.2, floors: 2, along: 'z', from: 2000 },
  { box: [.1, -35.3, 9, -24.6], eaves: 7.4, ridge: 9, floors: 2, along: 'z', from: 2000 },
  { box: [-43.4, -33, -8.5, -23.5], eaves: 10.4, ridge: 12.4, floors: 2, along: 'x', from: 1840 },
  { box: [-29, -54.6, -9.3, -49.4], eaves: 16.4, ridge: 16.4, floors: 4, roof: 'flat', from: 2000 },
];

const carmo: Range[] = [
  { box: [-23.75, -13, 0, 0], eaves: 14.2, ridge: 17.2, floors: 3, along: 'x' },
  // (it ends at the tower of the church, by the laser survey and the front of 2012)
  { box: [0, -10.3, 23.1, 0], eaves: 14.2, ridge: 15.7, floors: 3, along: 'x' },
  { box: [0, -32, 23.35, -6], court: [7, -21.6, 20, -10.8], step: 3.2, eaves: 12.6, ridge: 14.7, floors: 2 },
  { box: [-19.2, -33.5, 4, -22.7], eaves: 15.2, ridge: 17.9, floors: 3, along: 'x' },
  // round the two small courts
  { box: [-5.5, -23, .5, -12.5], eaves: 10.5, ridge: 12.6, floors: 2, along: 'z' },
  { box: [-19.2, -23, -12.5, -12.5], eaves: 6.6, ridge: 8, floors: 1, along: 'z' },
  { box: [-5, -41, 3.8, -33], eaves: 12.4, ridge: 14.2, floors: 2, along: 'z' },
  { box: [14.8, -41, 23.75, -32], eaves: 11.5, ridge: 13.6, floors: 2, along: 'z' },
  { box: [-9, -44.8, 23.35, -40.6], eaves: 12, ridge: 13.1, floors: 2, along: 'x' },
  // the long court behind and the ranges at its end
  { box: [-23.35, -58, -17, -40], eaves: 15.9, ridge: 17.3, floors: 3, along: 'z' },
  { box: [-23.75, -69.3, 23.75, -57.4], eaves: 19.7, ridge: 21.3, floors: 4, along: 'x', to: 1854 },
  { box: [-23.75, -69.3, 40.5, -57.4], eaves: 19.7, ridge: 21.3, floors: 4, along: 'x', from: 1854 },
  // both on the plan of about 1880
  { box: [-17.4, -43.2, -4.6, -37.2], eaves: 11.6, ridge: 13.2, floors: 2, along: 'x', from: 1854 },
  { box: [35, -57.8, 41.2, -42.5], eaves: 15.6, ridge: 17.2, floors: 3, along: 'z', from: 1854 },
  { box: [3.6, -36.8, 15, -31.8], eaves: 9.2, ridge: 9.2, floors: 2, roof: 'flat', from: 2000 },
  { box: [-15.8, -16.6, -3, -12.6], eaves: 11.8, ridge: 11.8, floors: 2, roof: 'flat', from: 2000 },
];

const espirito: Range[] = [
  { box: [-35.15, -37, -5, 0], court: [-25.2, -27.4, -9.8, -11.9], step: 3.9, eaves: 12.7, ridge: 15.2, floors: 3, to: 1900 },
  { box: [-5, -37, 26, 0], court: [-.3, -27.4, 18.4, -9.8], step: 3.7, eaves: 12.7, ridge: 15.2, floors: 3, to: 1900 },
  // the two parts of the street front in one plane; the roof towards the street lies over that of the court, at the heights of 2024
  { box: [-34.8, -37, -5, -1], court: [-25.2, -27.4, -9.8, -11.9], step: 3.9, eaves: 12.7, ridge: 14.85, floors: 3, from: 1900, bare: true },
  { box: [-34.8, -12, -9.4, 0], eaves: 12.88, ridge: 15.1, floors: 0, along: 'x', from: 1900, bare: true, over: 0 },
  // (its west wall stands clear of the doors and windows of the front)
  { box: [-4.8, -37, 25.87, 0], court: [-.3, -27.4, 18.4, -9.8], step: 3.7, eaves: 12.51, ridge: 14.6, floors: 3, from: 1900, bare: true },
  { box: [-9.2, -9.8, 1.3, 0], eaves: 12.51, ridge: 14.6, floors: 0, along: 'x', from: 1900, bare: true },
  { box: [26, -16, 35.15, 0], eaves: 11.6, ridge: 13.6, floors: 3, along: 'x' },
  // the narrow court behind, with its range of the 18th century
  { box: [-29.5, -53.3, 20, -46.6], eaves: 9.6, ridge: 11.6, floors: 2, along: 'x', from: 1700 },
  { box: [12.5, -47, 19.6, -36.6], eaves: 9.6, ridge: 11.4, floors: 2, along: 'z', from: 1700 },
];

/** Before the hospital the college of Carmo had two floors to the street. */
const lowered = (r: Range): Range => {
  const eaves = Math.max(4.4, r.eaves * .61);
  return { ...r, eaves, ridge: eaves + (r.ridge - r.eaves), floors: Math.max(1, Math.min(2, r.floors)) };
};
/** The ranges of a college in a year; undefined: it is not one of the three. */
export function sofiaRanges(id: string, year: number): Range[] | undefined {
  const all = id === 'graca' ? graca : id === 'carmo' ? carmo : id === 'carmo-first' ? carmo.map(lowered)
    : id === 'espirito-santo' ? espirito : undefined;
  return all?.filter(r => year >= (r.from ?? -Infinity) && year < (r.to ?? Infinity));
}

const inside = ([x0, z0, x1, z1]: Box, x: number, z: number) => x > x0 && x < x1 && z > z0 && z < z1;
const rowsOf = ({ eaves, floors }: Range): Row[] => Array.from({ length: floors }, (_, i): Row => {
  const s = eaves / floors;
  return { y: i * s + (i ? s * .26 : Math.min(1.5, s * .34)), t: i * s + s * (i ? .76 : .68), w: i ? .62 : .55, bars: [2, 3],
    head: i === 1 && floors > 2 ? 'ledge' : undefined };
});

/** The pier at the corner of Graça by the church: a plinth to the height of its railing, a round moulding, a plain shaft up to the eaves. */
function cornerPier(kit: MeshKit, ground: Ground, detail: Detail) {
  const x = 45.35, z = -.12, low = ground(x, 1) - .6, o = 1.93, half = (e: number, y0: number, y1: number) => kit.box(x, z, y0, y1, .82 + e, .62 + e);
  kit.material = 'stone';
  if (detail === 2) { half(.1, low, o + .95); half(0, o + .95, 16.05); return; }
  half(.22, low, o + .72); half(.27, o + .72, o + .8); half(.33, o + .8, o + .92); half(.16, o + .92, o + .98);
  const n = detail ? 2 : 6, ring = (k: number) => { const t = -Math.PI / 2 + Math.PI * k / n; return [.1 + .09 * Math.cos(t), o + 1.1 + .12 * Math.sin(t)] as const; };
  for (let k = 0; k < n; k++) { const [a, b] = ring(k), [c, e] = ring(k + 1); for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const p = (q: number, y: number, s: number) => sx ? v3(x + sx * (.82 + q), y, z + s * (.62 + q)) : v3(x + s * (.82 + q), y, z + sz * (.62 + q)); kit.quad(p(a, b, -1), p(a, b, 1), p(c, e, 1), p(c, e, -1), v3(sx, (k + .5) / n - .5, sz)); } }
  half(.05, o + 1.22, o + 1.3); half(0, o + 1.3, 14.9); half(.06, 14.9, 15.05); half(.03, 15.05, 15.6); half(.12, 15.6, 15.75); half(.22, 15.75, 16.05);
}

export function sofiaCollege(kit: MeshKit, it: Monument, ground: Ground, detail: Detail, year: number): boolean {
  const ranges = sofiaRanges(it.id, year);
  if (!ranges) return false;
  for (const r of ranges) {
    const [x0, z0, x1, z1] = r.box;
    // no window where another range leans on the wall
    const leave = (side: string, u: number, y: number) => {
      const f = side === 'f' ? facade(kit, (x0 + x1) / 2, z1, 0, 1) : side === 'b' ? facade(kit, (x0 + x1) / 2, z0, 0, -1)
        : side === 'r' ? facade(kit, x1, (z0 + z1) / 2, 1, 0) : facade(kit, x0, (z0 + z1) / 2, -1, 0);
      if (side === 'f' && z1 === 0 && y < 4 && Math.abs(f.at(u, 0, 0).x) < 2.6) return true;
      return [-.35, .35].some(e => {
        const p = f.at(u + e, 0, .3);
        return ranges.some(q => q !== r && q.eaves > y + .4 && inside(q.box, p.x, p.z) && !(q.court && inside(q.court, p.x, p.z)));
      });
    };
    const rows = r.blind ? [] : rowsOf(r), s = r.eaves / r.floors, street = z1 === 0 && !r.bare;
    const common = { box: r.box, eaves: r.eaves, rise: r.ridge - r.eaves, skin: WHITE, rows, leave, cellar: false, hide: r.bare && 'f',
      step: 4.2, bands: street && r.floors > 1 ? [[s - .1, .3, .12]] as const : [] };
    if (r.court) ring(kit, { ...common, court: r.court, inner: detail === 2 ? [] : rows, innerStep: r.step,
      courtFloor: Math.max(0, highOf(ground, r.court, 1.5)),
      arcades: r.step ? [{ step: r.step, w: Math.min(1.3, r.step * .37), spring: Math.min(2.8, s * .52), rise: Math.min(1.3, r.step * .37), top: s, deep: 3.4 }] : [] }, ground, detail);
    else wing(kit, { ...common, along: r.along, roof: r.roof ?? 'gable', over: r.over ?? .4 }, ground, detail);
  }
  if (it.id === 'espirito-santo' && year >= 1900) {
    espiritoStreet(kit, Math.min(-.3, ground(-33, 1), ground(23, .6)) - .25, 12.88, detail, year, 12.51);
    return true;
  }
  const f = facade(kit, 0, 0, 0, 1);
  if (it.id === 'graca') cornerPier(kit, ground, detail);
  portal(f, { half: 1.25, top: 3.6, beam: 4.3, y0: .3, gable: 'peak', columns: 1, out: .5 }, WHITE.trim, detail);
  steps(f, 0, 1.9, .3, ground, detail, { landing: 1.1, apron: collegeApron(it.id) });
  return true;
}
