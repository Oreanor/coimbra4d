import { APRON_COURSES } from './altaWalk.ts';
import { dormitoryOverlap } from './altaCourts.ts';
import { pierce } from './cruzPassages.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { jeronimoRoof } from './altaRoofs.ts';
import { belfry, crossOn, facade, footOf, front, ledge, portal, rail, rim, ring, steps, v3, window, wing, type Box, type Detail, type Facade, type MeshKit, type Row, type Skin } from './modernParts.ts';

/*
 * The college of São Jerónimo by the castle gate, in its three parts. Measured: A. A. da Costa Simões's plans and fronts of the hospitals, 1868-84
 * (https://am.uc.pt, coimbra/c1870-1884-costa-simoes-fronts-b-coimbra-464.jpg): church 15.4 by 36 m, dormitory 90 m long with five towers on its east, cloister with
 * a court of 14 by 11 m, a stair hall; and the street front of 1934 in Vilas Boas 2010 (no. 10): 15.8 m from the street to the cornice, 22 to the ridge.
 *   jeronimoChurch: look.state 'church' (to 1871; the outside after Lobo 1999, p. 63: gables, corner piers with balls, a bell tower over the stair on
 *     the left), 'wards' (three rows of windows and a low roof), 'mansard' (one storey more in the roof, about 1920).
 *   jeronimoHouse: the entrance side with the cloister. look.state 'plain' (before the works of João V's time: a guess) or 'baroque'.
 *   jeronimoDormitory: look.floors 2, or 3 after the phased replacement of the attic in 1928–32.
 */
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };

/** An oval window lying on a wall, in a stone frame. */
function oval(f: Facade, u: number, y: number, a: number, b: number, detail: Detail) {
  if (detail === 2) return;
  const n = detail ? 8 : 16, put = (grow: number, out: number, matter: string) => { f.kit.material = matter; f.kit.fan(Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * (a + grow), y + Math.sin(i / n * Math.PI * 2) * (b + grow), out)), f.out); };
  put(0.24, 0.05, 'stone'); put(0, 0.1, 'glass');
}
/** A window standing up out of the lower slope of a roof, its face `d` from the wall's. */
function dormer(f: Facade, u: number, y: number, h: number, w: number, deep: number, d: number, detail: Detail) {
  const { kit } = f;
  if (detail === 2) { kit.material = 'glass'; f.panel(u - w, u + w, y + 0.3, y + h, d + 0.02); return; }
  kit.material = 'white'; f.block(u - w - 0.22, u + w + 0.22, y, y + h + 0.2, d - deep, d);
  kit.material = 'glass'; f.panel(u - w, u + w, y + 0.25, y + h, d + 0.04);
  kit.material = 'stone'; f.block(u - w - 0.4, u + w + 0.4, y + h + 0.2, y + h + 0.42, d - deep, d + 0.2);
  if (detail) return;
  kit.material = 'white'; f.panel(u - 0.03, u + 0.03, y + 0.25, y + h, d + 0.06); for (const t of [0.36, 0.68]) f.panel(u - w, u + w, y + 0.25 + (h - 0.25) * t - 0.03, y + 0.25 + (h - 0.25) * t + 0.03, d + 0.06);
}
/** Only the roof over a box. */
const roof = (kit: MeshKit, box: Box, eaves: number, rise: number, detail: Detail, more: { roof?: 'hip' | 'gable'; along?: 'x' | 'z'; over?: number } = {}) => wing(kit, { box, eaves, rise, skin: SKIN, hide: 'frbl', ...more }, () => 0, detail);

const jeronimoChurch: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, X = w / 2, T = detail === 2, E = 15.8, state = String(it.look?.state ?? 'church'), sacred = state === 'church', foot = footOf(ground, [-X, -d, X, 0]);
  const rows: Row[] = [window(1, 3.7, 0.66, { bars: [2, 4], head: 'ledge', rail: state === 'mansard' }), window(7, 2.7, 0.66, { bars: [4, 4], head: 'ledge' }), window(11.4, 2.7, 0.66, { bars: [4, 4], head: 'ledge' })];
  const f = facade(kit, 0, 0, 0, 1), b = facade(kit, 0, -d, 0, -1), r = facade(kit, X, -d / 2, 1, 0), l = facade(kit, -X, -d / 2, -1, 0);
  const blank = (g: Facade, u0: number, u1: number) => { kit.material = 'white'; g.panel(u0, u1, foot, E, 0); }, bays = (g: Facade, u0: number, u1: number, n: number, set: readonly Row[] = rows) => front(g, u0, u1, foot, E, set, SKIN, detail, { n, cellar: false, land: ground, inset: 0.3 });
  blank(l, -d / 2, d / 2);
  if (sacred) {
    blank(b, -X, X); blank(f, -X, X); blank(r, -d / 2, d / 2);
    // two small windows high up to the street, one over the altar; the front of Lobo's drawing
    const small = (g: Facade, u: number, y: number, h: number, half: number) => { if (T) return; kit.material = 'stone'; g.panel(u - half - 0.25, u + half + 0.25, y - 0.25, y + h + 0.25, 0.05); kit.material = 'glass'; g.panel(u - half, u + half, y, y + h, 0.09); };
    small(r, -d * 0.12, 8.6, 1.9, 0.7); small(r, d * 0.3, 8.6, 1.9, 0.7); small(b, 0, 10.4, 1.9, 0.7);
    small(f, 0, 8.7, 2.7, 0.75); for (const s of [-1, 1]) small(f, s * 3.6, 1.7, 2.1, 0.55);
    portal(f, { half: 1.25, top: 4, beam: 5.7, y0: 0.35, gable: 'none', columns: 1, out: 0.45 }, 'stone', detail);
    if (!T) { kit.material = 'paving'; steps(f, 0, 2.2, 0.35, ground, detail); }
    // gables at both ends, the roof between them
    const top = E + 5.6; roof(kit, [-X, -d, X, 0], E, 5.6, detail, { roof: 'gable', along: 'z' });
    for (const g of [f, b]) {
      oval(g, 0, E + 0.6, 0.6, 0.6, detail);
      if (T) continue;
      kit.material = 'stone'; for (const s of [-1, 1]) kit.beam(g.at(s * (X + 0.1), E + 0.25, -0.05), g.at(0, top + 0.28, -0.05), 0.5, 0.34, v3(0, 1, 0)); crossOn(g, 0, top + 0.3, 1.9, -0.05, detail);
      for (const s of [-1, 1]) { const p = g.at(s * (X - 0.5), 0, -0.5); kit.material = 'stone'; kit.box(p.x, p.z, E - 0.1, E + 1.5, 0.5, 0.5); turned(kit, p.x, p.z, [[0.2, E + 1.5], [0.24, E + 1.75], [0.55, E + 2.2], [0.24, E + 2.7], [0, E + 2.75]], detail ? 5 : 8); }
    }
  } else {
    // three windows to the front and the back, five along the street; the bay by the castle gate stays blind, for the great arch leant on it till 1947
    bays(b, -X + 1.2, X - 1.2, 3); for (const s of [-1, 1]) { blank(b, s < 0 ? -X : X - 1.2, s < 0 ? -X + 1.2 : X); blank(f, s < 0 ? -X : X - 1.2, s < 0 ? -X + 1.2 : X); }
    bays(f, -X + 1.2, X - 1.2, 3, [{ ...rows[0], y: 0.35, t: 3.9, rail: false, only: (i) => i !== 1 }, rows[1], rows[2]]);
    kit.material = 'door'; f.panel(-0.9, 0.9, 0.2, 3.7, 0.08); if (!T) { kit.material = 'stone'; f.block(-1.15, -0.9, 0.2, 3.7, 0, 0.14); f.block(0.9, 1.15, 0.2, 3.7, 0, 0.14); f.block(-1.3, 1.3, 3.7, 4.05, 0, 0.2); kit.material = 'paving'; steps(f, 0, 1.5, 0.2, ground, detail); }
    blank(r, -d / 2, -d / 2 + 7.5); bays(r, -d / 2 + 7.5, -d / 2 + 33.4, 5); blank(r, -d / 2 + 33.4, d / 2);
    if (state === 'mansard' && year===2026 && it.id==='sao-jeronimo-wards-1920') {
      jeronimoRoof(kit,w,d,E,detail);
    } else if (state === 'mansard') {
      const y1 = E + 3.4, i = 1.1, O: Box = [-X - 0.15, -d - 0.15, X + 0.15, 0.15], I: Box = [-X + i, -d + i, X - i, -i];
      kit.material = 'tile'; rim(kit, O, I, E, y1);
      for (const [g, us, half] of [[f, [-4.1, 0, 4.1], X], [b, [-4.1, 0, 4.1], X], [r, [-15.4, -7.95, -2.77, 2.41, 7.59, 12.77], d / 2], [l, [-12, -6, 0, 6, 12], d / 2]] as [Facade, number[], number][]) {
        for (const u of T ? us.filter((_, k) => k % 2 === 0) : us) dormer(g, u, E + 0.1, 2.75, 0.66, 1.5, -0.12, detail);
        if (!T) { kit.material = 'stone'; g.block(-half + i - 0.2, half - i + 0.2, y1 - 0.15, y1 + 0.12, -i - 0.3, -i + 0.3); }
      }
      roof(kit, I, y1 + 0.1, 3, detail, { over: 0.4 });
    } else roof(kit, [-X, -d, X, 0], E, 3.7, detail);
  }
  // dressed stone up the corners, wider at the foot, and the cornice
  if (!T) for (const [g, half] of [[f, X], [b, X], [r, d / 2], [l, d / 2]] as const) { kit.material = 'stone'; for (const s of [-1, 1]) { const at = (wide: number, y0: number, y1: number, out: number) => g.block(s > 0 ? half - wide : -half - out, s > 0 ? half + out : -half + wide, y0, y1, 0, out); at(1.2, foot, E - 0.9, 0.1); if (g !== l) at(1.35, foot, 1.6, 0.2); } if (!sacred || g === r || g === l) ledge(g, -half, half, E - 0.95, E, 0.42, detail); }
  // the stair between the church and the house, a slit to each turn; the bells over it as long as it was a church (in the plan of 1884 its front is one with the church's; the
  // house's front lies further back on today's map than there, and the stair stands between the two)
  const s0: Box = [-X - 5, -21, -X, -2.2], x = -X - 2.5;
  wing(kit, { box: s0, eaves: E, rise: 0, roof: 'none', skin: SKIN, hide: 'r', faces: { l: [], b: [], f: [1.2, 4.2, 7.4, 10.6].map((y) => window(y + 2, 1.5, 0.24, { frame: 0.14, bars: [1, 2] })) }, step: 2.5, cellar: false }, ground, detail);
  roof(kit, s0, E, 1.7, detail);
  if (sacred) belfry(kit, x, -4.7, 2.35, E - 0.6, E + 0.4, E + 4.9, 'dome', 2.7, SKIN, detail);
};

/** Its rooms and its entrance; x to the right from the street, the church beyond the right end. */
const jeronimoHouse: Builder = (kit, it, ground, detail) => {
  const [w] = it.size, X = w / 2, E = 13.3, T = detail === 2, grand = it.look?.state === 'baroque', bay = 5.05, foot = footOf(ground, [-X, -12.6, X, 0]);
  const upper = window(7, 2.7, 0.62, grand ? { rise: 0.3, bars: [3, 4], head: 'ledge', frame: 0.26 } : { bars: [2, 3] }), rows: Row[] = [window(1.4, 1.8, 0.55), upper];
  // the great stair on the left, the ranges round the cloister on the right (its court was 14 by 11 m); the street front is one
  wing(kit, { box: [-X, -12.6, -1, 0], eaves: E, rise: 3.3, skin: SKIN, rows, hide: 'fr', step: 4.2, cellar: false }, ground, detail);
  ring(kit, { box: [-1, -16.6, X, 0], court: [3, -13.6, 16.4, -4], eaves: E, rise: 1.6, skin: SKIN, rows: [upper], hide: 'fr', step: 3.4, inner: T ? [] : [window(5.9, 2.7, 0.6, { rail: true })], arcades: T ? [] : [{ step: 3.3, w: 1.15, spring: 2.9, rise: 1.15, top: 5.3, deep: 2.9 }], cellar: false, far: 0 }, ground, detail);
  kit.material = 'white'; const right = facade(kit, X, -8.3, 1, 0); right.panel(-8.3, 8.3, foot, E, 0);
  const f = facade(kit, 0, 0, 0, 1);
  if (grand) for (const s of [-1, 1]) front(f, s < 0 ? -X + 0.8 : bay + 0.5, s < 0 ? -bay - 0.5 : X - 0.8, foot, E, [upper], SKIN, detail, { n: 4, cellar: false });
  else for (const s of [-1, 1]) front(f, s < 0 ? -X + 0.8 : bay + 0.5, s < 0 ? -bay - 0.5 : X - 0.8, foot, E, [window(2, 1.3, 0.45, { bars: [2, 2], only: (i) => i % 2 === 0 }), upper], SKIN, detail, { n: 4, cellar: false });
  kit.material = 'white'; for (const s of [-1, 1]) { f.panel(s < 0 ? -X : X - 0.8, s < 0 ? -X + 0.8 : X, foot, E, 0); f.panel(s < 0 ? -bay - 0.5 : bay - 0.5, s < 0 ? -bay + 0.5 : bay + 0.5, foot, E, 0); }
  front(f, -bay + 0.5, bay - 0.5, foot, E, [grand ? { ...upper, y: 6.3, t: 9.6 } : upper], SKIN, detail, { n: 3, cellar: false });
  if (!T) { kit.material = 'stone'; for (const u of [-X + 0.55, -bay, bay, X - 0.55]) f.block(u - 0.5, u + 0.5, foot, E - 0.6, 0, 0.14); ledge(f, -X, X, E - 0.6, E, 0.38, detail); }
  if (grand) {
    portal(f, { half: 1.15, top: 3.3, rise: 0.35, beam: 4.75, y0: 0.2, gable: 'round', columns: 1, r: 0.27, out: 0.55 }, 'stone', detail);
    for (const s of [-1, 1]) oval(f, s * 3.4, 4.1, 0.75, 0.55, detail);
    if (!T) for (const u of [-3.02, 0, 3.02]) { kit.material = 'stone'; f.block(u - 1.15, u + 1.15, 6.02, 6.24, 0, 0.7); for (const s of [-1, 1]) f.block(u + s * 0.8 - 0.13, u + s * 0.8 + 0.13, 5.6, 6.02, 0, 0.4); rail(f, u - 1.15, u + 1.15, 6.24, 0.85, 0.58, 'stone', detail); for (const s of [-1, 1]) f.block(u + s * 1.07 - 0.08, u + s * 1.07 + 0.08, 6.24, 7.1, 0, 0.66); }
  } else portal(f, { half: 1.05, top: 2.9, beam: 3.9, y0: 0.2, gable: 'peak', columns: 0 }, 'stone', detail);
  if (!T) { kit.material = 'paving'; steps(f, 0, 1.9, 0.2, ground, detail, { landing: 1, apron: APRON_COURSES }); }
};

const jeronimoDormitory: Builder = (kit, it, ground, detail, year) => {
  const soffit = 4.55;
  const restore = pierce(kit, year, 0, 0, 0, [[...dormitoryOverlap, soffit]]);
  try { drawDormitory(kit,it,ground,detail,year); } finally { restore?.(); }

  // The neighbouring cloister meets this range at an angle. Finish the
  // exposed recess on the dormitory side without crossing the walk.
  const [l, back, r] = dormitoryOverlap;
  const low = footOf(ground, [l, back, r, 0]);
  kit.material = SKIN.wall;
  facade(kit, 0, back, 0, 1).panel(l, r, low, soffit, 0);
  facade(kit, l, 0, 1, 0).panel(0, -back, low, soffit, 0);
  facade(kit, r, 0, -1, 0).panel(back, 0, low, soffit, 0);
  kit.quad(v3(l, soffit, back), v3(r, soffit, back), v3(r, soffit, 0), v3(l, soffit, 0), v3(0, -1, 0));
};
const drawDormitory: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, X = w / 2, hospital = year >= 1886, three = year >= 1931 && it.look?.floors === 3, E = three ? 15.6 : 11.4, rise = 3.3, T = detail === 2, foot = footOf(ground, [-X, -d, X, 0]);
  const rows: Row[] = [window(0.7, 2.9, 0.6, { bars: [2, 4], head: 'ledge' }), window(6.1, 2.9, 0.6, { bars: [2, 4], head: 'ledge' }), ...(three ? [window(10.9, 2.7, 0.6, { bars: [2, 4], head: 'ledge' })] : [])];
  wing(kit, { box: [-X, -d, X, 0], eaves: E, rise, skin: SKIN, rows, hide: hospital ? 'fl' : '', step: 5.2, bands: [[5.1, 0.28, 0.12]], quoins: 0.9, cellar: false, far: 5 }, ground, detail);
  // Costa Simões's 55 m, 5 + 3 + 5 front (coimbra-464, Lobo pp.146–147)
  // faces the common yard, not the public street. A later operating room
  // obscures the south end of this run. Keep the historic footprint.
  if (hospital) {
    const f = facade(kit, 0, 0, 0, 1), end = -X + 55;
    front(f, -X, end, foot, E, [{ y: 0.28, t: 3.48, w: 0.8, back: 'door' }, ...rows.slice(1)], SKIN, detail, { n: 13, land: ground, cellar: false });
    front(f, end, X, foot, E, rows, SKIN, detail, { step: 5.2, land: ground, cellar: false });
    kit.material = 'stone';
    if (!T) for (const j of [5, 8]) {
      const u = -X + 55 * j / 13;
      f.block(u - 0.29, u + 0.29, foot, E, 0, 0.21);
    }
    // Three windows and the terrace at the north end, 8.80 by 3.60 m.
    const north = facade(kit, -X, -d / 2, -1, 0);
    front(north, -d / 2, d / 2, foot, E, rows, SKIN, detail, { n: 3, land: ground, cellar: false });
    kit.material = 'stone';
    north.block(-4.4, 4.4, 4.73, 5.08, 0, 3.6);
    for (const u of [-4, 0, 4]) north.block(u - 0.32, u + 0.32, foot, 4.73, 2.85, 3.49);
    if (!T) {
      rail(north, -4.4, 4.4, 5.08, 0.98, 3.49, 'iron', detail, false);
      for (const s of [-1, 1]) rail(facade(kit, -X - 1.8, -d / 2 + s * 4.3, 0, s), -1.8, 1.8, 5.08, 0.98, 0, 'iron', detail, false);
    }
  }
  // the stone wall under it on the east, with five towers up to a terrace each; the middle two are a hollow one with an arch and a round one
  const b = facade(kit, 0, -d, 0, -1); kit.material = 'stoneOld'; b.panel(-X, X, foot, -0.2, 0.12);
  for (const [u, half, out, how] of [[-31.3, 1.8, 3.5, ''], [-20.7, 2.75, 2.8, 'arch'], [-8.6, 1.6, 4.3, ''], [7.8, 2.5, 3, 'round'], [23.8, 2.2, 4.4, '']] as const) {
    const top = 5.05, p = b.at(u, 0, 0), low = footOf(ground, [p.x - half, p.z - out, p.x + half, p.z]);
    kit.material = 'stoneOld';
    if (how === 'round') { const n = T ? 3 : 7, q = (i: number, y: number) => b.at(u - Math.cos(i / n * Math.PI) * half, y, Math.sin(i / n * Math.PI) * out); for (let i = 0; i < n; i++) { const mid = q(i + 0.5, 0).sub(b.at(u, 0, 0)); kit.quad(q(i, low), q(i + 1, low), q(i + 1, top + 0.95), q(i, top + 0.95), mid); kit.tri(q(i, top + 0.95), q(i + 1, top + 0.95), b.at(u, top + 0.95, 0), v3(0, 1, 0)); } continue; }
    b.block(u - half, u + half, low, top, 0, out);
    if (how === 'arch') { const g = facade(kit, b.at(u, 0, out).x, b.at(u, 0, out).z, 0, -1), o = { u: 0, half: 1.3, y0: 0.4, spring: 1.6, rise: 1.3 }; if (!T) { kit.material = 'stone'; g.surround(o, 0.25, 0.08, detail ? 4 : 8); } kit.material = 'dark'; g.fill(o, 0.05, detail ? 3 : 8); }
    if (T) continue;
    for (const [e, a, c] of [[b.at(u, 0, out - 0.1), half, 0], [b.at(u - half + 0.1, 0, out / 2), out / 2, -1], [b.at(u + half - 0.1, 0, out / 2), out / 2, 1]] as const) { const g = c ? facade(kit, e.x, e.z, -c, 0) : facade(kit, e.x, e.z, 0, -1); rail(g, -a + 0.05, a - 0.05, top, 0.95, 0, 'iron', detail, false); }
  }
  if (detail < 2 && hospital && !three) for (let i = 0; i < 8; i++) { const u = -X + 7 + i * (w - 14) / 7, y = E + 0.5; dormer(b, u, y, 1.15, 0.42, 3.2, -1, detail); }
};

export const JERONIMO_KINDS: Record<string, Builder> = { jeronimoChurch, jeronimoHouse, jeronimoDormitory };
