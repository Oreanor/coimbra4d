import { barn } from './cruzHouses.ts';
import { santaRita } from './santaRita.ts';
import { collegeApron } from './altaWalk.ts';
import { melos } from './melos.ts';
import { nicheWall, novaNiches } from './novaNiches.ts';
import { novaParapet, novaUpper } from './novaUpper.ts';
import { francisco } from './franciscoToday.ts';
import { claraNova } from './claraNovaToday.ts';
import { espiritoSantoToday } from './espiritoSantoToday.ts';
import { santaTeresa } from './santaTeresa.ts';
import { sofiaCollege } from './sofiaColleges.ts';
import { pedreiraLanding, pedreiraLevel } from './altaAccess.ts';
import { pedreiraToday } from './pedreiraToday.ts';
import { collegeLevels } from './collegeLevels.ts';
import { pedreiraCourt } from './altaCourts.ts';
import { trindade } from './trindade.ts';
import { trindadeChurch } from './trindadeChurch.ts';
import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { upright } from '../glazing.ts';
import { jesusCollege, receptionCourt, eastRange } from './jesusCollege.ts';
import { sacristyRange } from './seNovaRanges.ts';
import { militares, militaresSide } from './militares.ts';
import { belfry, crossOn, facade, fan, finial, footOf, front, ledge, pilaster, placeOf, portal, ring, round, scroll, shaped, steps, v3, walling, window, wing, within, type Box, type Complex, type Detail, type Facade, type Ground, MeshKit, type Part, type Place, type Row, type Skin } from './modernParts.ts';

// The new cathedral, the colleges and the convents from the 16th to the 18th century.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, STONE: Skin = { wall: 'stone', trim: 'stoneOld', roof: 'tile' };

/**
 * The Jesuits' hill in the frame of Se Nova's front, off today's outline and Elsden's plans of 1772 (Livro de Provisoes: the cathedral, the
 * public hospital, the natural history cabinets), which agree with it to a metre or two; the Colegio das Artes and the laboratory by them too.
 */
// (the floor of the church and its sacristy: the platform of the steps lies at 98.7 m by the laser survey of 2024, `base` over it; the others stand on the ground before them)
export const JESUITS: Complex = { at: [100, -28], turn: 167.5, floor: 97.1 };
export const JESUIT_PARTS = {
  seNova: { u: 0, v: 0.5, nx: 0, nz: 1, size: [30, 60, 41] },
  // round two courts behind the church, 1547 on: college look { courts: '2x1', deep: 14, floors: 3, cloister: 'plain', door: false }
  jesusCollege: { u: 10.05, v: -60.2, nx: 0, nz: 1, size: [96.3, 57.8, 15] },
  // the sacristy's ranges on the church's west; its cloister on the east: college look { deep: 6, floors: 2 }
  sacristy: { u: -26.4, v: -6.5, nx: 0, nz: 1, size: [23.4, 54, 11] },
  seNovaCloister: { u: 28.5, v: -7, nx: 0, nz: 1, size: [27.4, 53.5, 11] },
  // the Museum of Natural History, 1773-75, along the street: college look { floors: 2, crest: true }
  naturalHistory: { u: 58.5, v: -62, nx: 1, nz: 0, size: [111.4, 16.6, 16.5] },
} satisfies Record<string, Part>;
/** at, turn, size, floor for data/monuments.json. */
export const jesuitPlaces = (): Record<string, Place> => ({
  ...Object.fromEntries(Object.entries(JESUIT_PARTS).map(([id, part]) => [id, placeOf(JESUITS, part)])),
  // college look { courts: '1x1', deep: 17, floors: 2 }: 76 by 72 m in 1772, its court 44 by 38 between the arches
  colegioDasArtes: { at: [215.5, -8.4], turn: 168.8, size: [76, 72, 14], floor: 108.2 },
  laboratory: { at: [165.7, -119.4], turn: 257.8, size: [56, 32.6, 13.1], floor: 99 },
});

/** The stone under Peter and under Paul on the ends of the first cornice; their mass for the distance. */
function apostle(f: Facade, s: number, y: number, detail: Detail) {
  const { kit } = f, u = s * 14.2, p = f.at(u, 0, -0.5), keep = kit.material;
  kit.material = 'stone'; f.block(u - 0.53, u + 0.53, y, y + 0.28, -0.95, -0.02);
  if (detail) { kit.material = 'carvedNova'; robed(kit, p.x, p.z, y + 0.28, 3.7, detail); }
  kit.material = keep;
}

/** how high its door lies over what its drawing counts from: the platform of its steps, m (scripts/land.mjs asks) */
export const NOVA_STEPS = 1.6;
/** The chancel was lengthened for the canons' choir by order of Bishop Lemos in 1772 (SIPA 2809; R. Lobo fig. 75); G. Elsden still drew it short. */
export const NOVA_CHOIR = 1773;
/** What was added, over the corridor of the college that runs behind the old end wall: it starts above the corridor's ceiling, inside the college. */
export const NOVA_ADDED = { box: [-8.5, -71, 8.5, -60] as const, low: 4.6, high: 24.2 };
/**
 * seNova: the Jesuits' church (begun 1598, front finished 1698), since 1772 the cathedral. Plan by G. Elsden's survey of 1772 (Livro de Provisoes).
 * Heights off the laser survey of 2024, over the floor its drawing counts from: one roof over the nave and its chapels, eaves 18.3, ridge 24.4; the arms of
 * the crossing 20.7 and 23.7; the square block over it 27.5 with a low dome to 32 and a lantern; the chancel 20.8 and 24.2, as far as z = -71; two towers
 * at z = -9.5, 29.3 to the cornice. The front: first cornice 17.8, terrace 20.2, second cornice 28.4, the cross 40.9; its parts across off makers-363.
 * look.state 'nave': as it was used from 1640 to 1698: nave and towers shut off by a wall from the works behind it, the front without its upper part
 * (that is of 1700-24, SIPA). How far those works had come, and the plain gable over the front, are guesses. Dossier: dossiers/se-nova-church.md.
 */
export const seNova: Builder = (kit, it, ground, detail, year) => {
  const H = it.size[0] / 2, base = NOVA_STEPS, f = facade(kit, 0, 0, 0, 1), y1 = 17.8, attic = 20.2, y2 = 28.4, T = detail === 2, early = it.look?.state === 'nave', long = !early && year >= NOVA_CHOIR;
  const UP = v3(0, 1, 0), p = v3, up = (h: number) => base + h * (y1 - base) / 14.9, foot = footOf(ground, [-H, -60, H, 0]), N = 13.7, C = 8.5, z0 = -31.6, z1 = -49.5, z2 = -59.6, zc = (z0 + z1) / 2, back = long ? -71 : z2;
  const panel = (x: number, z: number, nx: number, nz: number, u0: number, u1: number, a: number, b: number, m = 'white') => { kit.material = m; facade(kit, x, z, nx, nz).panel(u0, u1, a, b, 0); };
  /** a gable roof along z between two walls; it leaves its ends open */
  const saddle = (x0: number, x1: number, y: number, xr: number, r: number, za: number, zb: number, yb = y) => { kit.material = 'tile'; kit.quad(p(x0, y, za), p(x0, y, zb), p(xr, r, zb), p(xr, r, za), UP); kit.quad(p(x1, yb, za), p(x1, yb, zb), p(xr, r, zb), p(xr, r, za), UP); };
  const side = (s: number, x: number, za: number, zb: number, a: number, b: number, m = 'white') => panel(s * x, (za + zb) / 2, s, 0, -Math.abs(za - zb) / 2, Math.abs(za - zb) / 2, a, b, m);
  // the nave and its chapels under one roof
  const nf = early ? -1.2 : -9, e = 0.35, slope = (24.4 - 18.3) / N, at = (x: number) => 24.4 - Math.abs(x) * slope;
  for (const s of [-1, 1]) {
    side(s, N, -12.6, z0, foot, 18.3);
    kit.material = 'tile'; kit.quad(p(s * (N + e), at(N + e), -12.6), p(s * (N + e), at(N + e), z0), p(0, 24.4, z0), p(0, 24.4, -12.6), UP); kit.quad(p(s * 7.7, at(7.7), nf), p(s * 7.7, at(7.7), -12.6), p(0, 24.4, -12.6), p(0, 24.4, nf), UP);
  }
  if (!T) { kit.material = 'stone'; for (const s of [-1, 1]) facade(kit, s * N, (z0 - 12.6) / 2, s, 0).block((z0 + 12.6) / 2, -(z0 + 12.6) / 2, 17.8, 18.12, 0, 0.3); }
  // the ends of the front: a terrace either side of the room between the towers
  for (const s of [-1, 1]) {
    side(s, H, -1.6, -6.3, foot, attic, 'stoneOld'); panel(s * (H + 7.6) / 2, -6.3, 0, -1, -(H - 7.6) / 2, (H - 7.6) / 2, foot, attic, 'stoneOld'); panel(s * (H - 0.25), -1.6, 0, 1, -0.25, 0.25, y1 - 1, attic, 'stoneOld');
    kit.material = 'stoneDark'; kit.quad(p(s * 7.6, attic, -6.3), p(s * H, attic, -6.3), p(s * H, attic, -1), p(s * 7.6, attic, -1), UP);
  }
  // the narrow flat strip where the ranges on both sides lean on the church
  for (const s of [-1, 1]) { const x = s < 0 ? 15.25 : 14.95, y = s < 0 ? 12.6 : 14, end = early ? z0 : z2; side(s, x, -6.4, end, foot, y); panel(s * (x + N - 0.5) / 2, end, 0, -1, -(x - N + 0.5) / 2, (x - N + 0.5) / 2, foot, y); panel(s * (x + N) / 2, -6.4, 0, 1, -(x - N) / 2, (x - N) / 2, foot, y); kit.material = 'stoneDark'; kit.quad(p(s * (N - 0.5), y, -6.4), p(s * x, y, -6.4), p(s * x, y, end), p(s * (N - 0.5), y, end), UP); }
  if (early) {
    // a plain gable over the front, and a wall behind the nave
    kit.material = 'white'; kit.fan([p(-7.7, 17, nf), p(7.7, 17, nf), p(7.7, at(7.7), nf), p(0, 24.4, nf), p(-7.7, at(7.7), nf)], p(0, 0, 1)); for (const s of [-1, 1]) side(s, 7.7, nf, -6.3, attic, at(7.7));
    kit.fan([p(-N, foot, z0), p(N, foot, z0), p(N, 18.3, z0), p(0, 24.4, z0), p(-N, 18.3, z0)], p(0, 0, -1));
    // the walls of the crossing and the choir as far as they had risen, open to the sky
    const a = 13.6, c = 7.9; for (const s of [-1, 1]) for (const [q, r, t] of [[[s * a, z0], [s * a, z1], [9.5, 6.5]], [[s * a, z1], [s * c, z1], [6.5, 7.5]], [[s * c, z1], [s * c, z2 + 0.5], [7.5, 4]], [[s * c, z2 + 0.5], [0, z2 + 0.5], [4, 4]]] as const) walling(kit, q, r, 1.2, ground, 'stoneOld', detail, { top: t });
    if (!T) { kit.material = 'earth'; kit.quad(p(-a, 0.1, z1), p(a, 0.1, z1), p(a, 0.1, z0), p(-a, 0.1, z0), UP); }
  } else {
    // the room between the towers
    for (const s of [-1, 1]) { side(s, 7.6, -1.2, -9, 19.5, 27.7, 'stoneOld'); } panel(0, -9, 0, -1, -7.6, 7.6, 20, 27.7, 'stoneOld');
    kit.material = 'tile'; { const r = 30.3, b = -4.4; for (const s of [-1, 1]) kit.quad(p(s * 7.9, 27.6, -1.2), p(s * 7.9, 27.6, -9.3), p(0, r, b), p(0, r, -1.2), UP); kit.tri(p(-7.9, 27.6, -9.3), p(7.9, 27.6, -9.3), p(0, r, b), p(0, 1, -1)); kit.material = 'stoneOld'; kit.tri(p(-7.9, 27.6, -1.2), p(7.9, 27.6, -1.2), p(0, r, -1.2), p(0, 0, 1)); }
    // the arms of the crossing, a wide half-round light in either gable
    const A = 14.1, ae = 20.7, ar = 23.7;
    for (const s of [-1, 1]) {
      const g = facade(kit, s * A, zc, s, 0), h = (z0 - z1) / 2, l = 2.7, y = 18.4;
      kit.material = 'white'; kit.fan([p(s * A, foot, z1), p(s * A, foot, z0), p(s * A, ae, z0), p(s * A, ar, zc), p(s * A, ae, z1)], p(s, 0, 0));
      for (const [z, q] of [[z0, 1], [z1, -1]] as const) panel(s * (A + C) / 2, z, 0, q, -(A - C) / 2, (A - C) / 2, foot, ae);
      kit.material = 'tile'; for (const z of [z0 + e, z1 - e]) kit.quad(p(s * C, ae - 0.1, z), p(s * (A + 0.25), ae - 0.1, z), p(s * (A + 0.25), ar, zc), p(s * C, ar, zc), UP);
      if (!T) { kit.material = 'stone'; f0(g, l + 0.3, y - 0.3); g.block(-h, h, ae - 0.4, ae - 0.1, 0, 0.2); }
      kit.material = 'glass'; g.fill({ u: 0, half: l, y0: y, spring: y, rise: l }, 0.1, T ? 3 : 10);
      if (detail === 0) { kit.material = 'stone'; for (const u of [-0.95, 0.95]) g.panel(u - 0.14, u + 0.14, y, y + 2.5, 0.16); }
    }
    // over the crossing a square block, urns on its cornice, a low dome and its lantern
    for (const s of [-1, 1]) side(s, C, z0 - 0.3, z1 + 0.2, 20, 27.5, 'stone'); panel(0, z0 - 0.3, 0, 1, -C, C, 20, 27.5, 'stone'); panel(0, z1 + 0.2, 0, -1, -C, C, 20, 27.5, 'stone');
    if (!T) for (const [x, z, nx, nz, h] of [[C, zc, 1, 0, 8.7], [-C, zc, -1, 0, 8.7], [0, z0 - 0.3, 0, 1, C], [0, z1 + 0.2, 0, -1, C]] as const) { const g = facade(kit, x, z, nx, nz); kit.material = 'stone'; ledge(g, -h, h, 26.8, 27.5, 0.45, detail); }
    kit.material = 'stoneDark'; kit.quad(p(-C, 27.5, z1 + 0.2), p(C, 27.5, z1 + 0.2), p(C, 27.5, z0 - 0.3), p(-C, 27.5, z0 - 0.3), UP);
    kit.material = 'stone'; const n = [24, 10, 5][detail];
    turned(kit, 0, zc - 0.2, T ? [[6.7, 27.5], [4.5, 30.4], [1.3, 32.1]] : [[6.8, 27.5], [6.6, 27.75], [6, 28.6], [5.2, 29.8], [4.2, 30.7], [3, 31.45], [1.3, 32.1]], n);
    if (detail === 0) { kit.material = 'dark'; turned(kit, 0, zc - 0.2, [[1, 32.1], [1, 34.8]], 8); kit.material = 'stone'; turned(kit, 0, zc - 0.2, [[1.45, 31.9], [1.45, 32.5], [1.1, 32.6]], 8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; turned(kit, Math.cos(a) * 1.2, zc - 0.2 + Math.sin(a) * 1.2, [[0.17, 32.5], [0.17, 34.7]], 4); } }
    else { kit.material = 'stone'; turned(kit, 0, zc - 0.2, [[1.25, 32], [1.25, 34.8]], T ? 4 : 6); }
    kit.material = 'stone'; turned(kit, 0, zc - 0.2, T ? [[1.5, 34.8], [0, 36.8]] : [[1.25, 34.7], [1.65, 34.8], [1.65, 35.1], [1.2, 35.8], [0.3, 36.4], [0.3, 36.9], [0, 37.2]], T ? 4 : detail ? 6 : 8);
    if (!T) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const u = -8.2 + i * 16.4 / 3; finial(kit, s * 8.2, zc - 0.05 + u, 27.5, 2, detail, true); if (i % 3) finial(kit, u, zc - 0.05 + s * 8.2, 27.5, 2, detail, true); }
    // the chancel and the two blocks beside it
    const he = 20.8, hr = 24.2;
    for (const s of [-1, 1]) {
      side(s, C, z2, back, long ? NOVA_ADDED.low : foot, he); side(s, A, z1, z2, foot, 21.5);
      saddle(s * (A + 0.2), s * 8.3, 21.4, s * 11.1, 23.1, z1, z2 - 0.2, 21);
      kit.material = 'white'; kit.fan([p(s * 8.3, foot, z2), p(s * A, foot, z2), p(s * A, 21.45, z2), p(s * 11.1, 23.1, z2), p(s * 8.3, 21, z2)], p(0, 0, -1)); kit.tri(p(s * A, 20.5, z1), p(s * 8.3, 20.5, z1), p(s * 11.1, 23.1, z1), p(0, 0, 1)); kit.tri(p(s * A, 20.5, z1), p(s * A, 21.45, z1), p(s * 11.1, 23.1, z1), p(0, 0, 1));
    }
    saddle(-C - 0.3, C + 0.3, he - 0.1, 0, hr, z1 + 0.2, back - 0.3);
    kit.material = 'white'; panel(0, z2, 0, -1, -C, C, foot, long ? NOVA_ADDED.low + 0.3 : he); kit.fan([p(-C, long ? NOVA_ADDED.low : foot, back), p(C, long ? NOVA_ADDED.low : foot, back), p(C, he, back), p(0, hr, back), p(-C, he, back)], p(0, 0, -1));
  }
  // two towers behind the shoulders of the front; Baldi drew them in 1669 with thin spires
  for (const s of [-1, 1]) { const x = s * 10.85, z = -9.45, r = 3.2; belfry(kit, x, z, r, 12, 23.6, 29.3, early ? 'spire' : 'pyramid', early ? 9 : 5.4, { ...STONE, roof: 'stone' }, detail); if (!early && !T) { for (const a of [-1, 1]) for (const b of [-1, 1]) finial(kit, x + a * (r - 0.1), z + b * (r - 0.1), 29.3, 1.3, detail, true); finial(kit, x, z, 34.4, 1.6, detail, true); } }
  // the lower order
  const door = 5.3; kit.material = 'stone';
  if (detail === 0) for (const s of [-1, 1]) { nicheWall(f, s, 9, 11, foot, y1); f.panel(Math.min(s * 11, s * H), Math.max(s * 11, s * H), foot, y1, 0); }
  if (detail === 0) f.wall(-9, 9, foot, y1, [-door, 0, door].map((u) => ({ u, half: u ? 0.85 : 1.25, y0: base, spring: up(u ? 3.1 : 4.4), rise: 0 })), 2, { depth: 0.7, reveal: 'stone', back: 'door' });
  else { f.panel(-H, H, foot, y1, 0); kit.material = 'door'; for (const u of T ? [0] : [-door, 0, door]) f.panel(u - 1, u + 1, base, up(u ? 3.1 : 4.4), 0.1); }
  kit.material = 'stone'; if (T) f.panel(-H + 0.3, H - 0.3, y1, attic, -0.1); else novaParapet(kit, detail, !early); for (const [a, b] of early || T ? [[0.3 - H, H - 0.3]] : [[0.3 - H, -8.5], [8.5, H - 0.3]]) kit.quad(p(a, attic, -1), p(b, attic, -1), p(b, attic, -0.1), p(a, attic, -0.1), UP);
  for (const s of [-1, 1]) { kit.quad(p(s * H, foot, 0), p(s * H, y1, 0), p(s * H, y1, -1.6), p(s * H, foot, -1.6), p(s, 0, 0)); kit.quad(p(s * H, foot, -1.6), p(s * H, y1, -1.6), p(s * (H - 0.5), y1, -1.6), p(s * (H - 0.5), foot, -1.6), p(0, 0, -1)); kit.quad(p(s * (H - 0.3), y1, -0.1), p(s * (H - 0.3), attic, -0.1), p(s * (H - 0.3), attic, -1.6), p(s * (H - 0.3), y1, -1.6), p(s, 0, 0)); kit.quad(p(s * (H - 0.3), y1, -1.6), p(s * (H - 0.3), y1, 0), p(s * H, y1, 0), p(s * H, y1, -1.6), UP); }
  if (!T) for (const u of [-14.3, -12.4, -7.9, -3.1, 3.1, 7.9, 12.4, 14.3]) { pilaster(f, u, 0.52, base, y1 - 1.8, 0.32, detail); }
  if (!T) ledge(f, -H, H, foot, base, 0.35, detail); ledge(f, -H - 0.4, H + 0.4, y1 - 0.6, y1, 0.95, detail); if (!T) { ledge(f, -H, H, y1 - 1.8, y1 - 1.2, 0.35, detail); }
  const pane = (u: number, y: number, hw: number, h: number, rise = 0, cap = true) => {
    if (T) { kit.material = 'glass'; f.panel(u - hw, u + hw, y, y + h, 0.12); return; }
    kit.material = 'stoneOld'; if (rise) f.fill({ u, half: hw + 0.28, y0: y - 0.25, spring: y + h, rise: rise + 0.28 }, 0.08, 6); else f.panel(u - hw - 0.28, u + hw + 0.28, y - 0.25, y + h + 0.28, 0.08);
    kit.material = 'glass'; f.fill({ u, half: hw, y0: y, spring: y + h, rise }, 0.13, 6);
    if (detail) return;
    kit.material = 'white'; for (let i = 1; i < 4; i++) upright(f, { u, half: hw, spring: y + h, rise }, 6, u - hw + i * hw / 2 - 0.03, u - hw + i * hw / 2 + 0.03, y, 0.15); for (let i = 1; i < 5; i++) f.panel(u - hw, u + hw, y + h * i / 5 - 0.03, y + h * i / 5 + 0.03, 0.15);
    if (cap) { kit.material = 'stone'; shaped(f, u, [[hw + 0.6, y + h + 0.45], [hw + 0.6, y + h + 0.65], [0, y + h + 0.65 + hw * 0.6]], 0, 0.4); }
  };
  if (!T) {
    kit.material = 'stone';
    // the three doors: a frame, a lintel on it and its pediment, as on Conway's photograph (makers-363); a string course at the sills of the windows
    if (detail === 0) for (const u of [-door, 0, door]) {
      const half = u ? 0.85 : 1.25, top = up(u ? 3.1 : 4.4), wide = u ? 1.5 : 2.1; kit.material = 'stoneOld';
      f.surround({ u, half, y0: base, spring: top, rise: 0 }, 0.32, 0.12, 2); f.panel(u - wide + 0.15, u + wide - 0.15, top + 0.32, up(u ? 3.5 : 4.9), 0.1);
      kit.material = 'stone'; f.block(u - wide - 0.1, u + wide + 0.1, up(u ? 3.5 : 4.9) - 0.16, up(u ? 3.5 : 4.9), 0, u ? 0.6 : 0.75); kit.material = 'stoneOld'; // the field of the pediment
      const line = u ? round(1.15, up(3.86), 0.5, 4) : [[1.6, up(5.36)], [0, up(6.24)]] as [number, number][]; kit.fan([...line.map(([a, y]) => f.at(u + a, y, u ? 0.56 : 0.71)), ...line.slice(0, -1).reverse().map(([a, y]) => f.at(u - a, y, u ? 0.56 : 0.71))], f.out);
    }
    if (detail === 0) { const at = [-14.3, -12.4, -7.9, -3.1, 3.1, 7.9, 12.4, 14.3]; for (let i = 0; i + 1 < at.length; i++) f.block(at[i] + 0.52, at[i + 1] - 0.52, up(7.56), up(7.7), 0, 0.14); }
    kit.material = 'stone';
    shaped(f, 0, [[2.1, up(4.9)], [2.1, up(5.3)], [0, up(6.5)]], 0, 0.7);
    for (const s of [-1, 1]) { shaped(f, s * door, [[1.5, up(3.5)], [1.5, up(3.8)], ...round(1.5, up(3.8), 0.75, 4).slice(1)], 0, 0.55); if (detail) novaNiches(f, s, detail); } // (near at hand the niches are carved in novaArms.ts)
  }
  pane(0, up(7.9), 1.15, 3.6, 0, false); if (!T) for (const s of [-1, 1]) pane(s * door, up(8.4), 0.75, 2.5);
  const apron = () => { kit.material = 'paving'; fan(f, 0, 9.2, 11.8, Math.min(base - 0.3, ground(0, 13)), base, detail, 5); };
  if (early) { if (!T) { kit.material = 'stone'; for (const s of [-1, 1]) apostle(f, s, attic, detail); crossOn(facade(kit, 0, -1.2, 0, 1), 0, 24.4, 2.2, -0.4, detail); apron(); } return; }
  // the upper order, the gable and the scrolls of 1700-24
  novaUpper(kit, detail, year >= 1934);
  if (!T) { for (const s of [-1, 1]) apostle(f, s, attic, detail); apron(); }
};
/** A round volute standing out of the foot of a scroll. */
function volute(f: Facade, u: number, y: number, r: number, n = 14) {
  const ring = (q: number, d: number) => Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * q, y + Math.sin(i / n * Math.PI * 2) * q, d)), a = ring(r, 0.1), b = ring(r, -1.2), { kit } = f;
  kit.material = 'stone'; kit.fan(a, f.out); kit.fan(b, f.out.clone().negate());
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; kit.quad(a[i], a[j], b[j], b[i], a[i].clone().add(a[j]).multiplyScalar(0.5).sub(f.at(u, y, 0.1))); }
  kit.material = 'stoneOld'; kit.fan(ring(r * 0.55, 0.14), f.out);
}
/** The stone surround of a half-round light. */
const f0 = (f: Facade, half: number, y: number) => f.fill({ u: 0, half, y0: y, spring: y + 0.3, rise: half }, 0.05, 10);

/** The front of a college's church: two orders of flat piers with a door, and a gable of its time. */
function churchFront(f: Facade, half: number, eaves: number, dress: string, skin: Skin, ground: Ground, detail: Detail, porch = false) {
  const { kit } = f, grand = dress === 'baroque', mid = eaves * 0.56, top = eaves + (grand ? 1.6 : 0.6), foot = footOf(ground, [f.at(-half, 0, 0).x, f.at(0, 0, 0).z - 1, f.at(half, 0, 0).x, f.at(0, 0, 0).z]);
  const wide = Math.min(1.5, half * 0.2), door = Math.min(4.2, mid * 0.6), sill = 0.45;
  if (porch) {
    kit.material = skin.wall;
    const bay = half * 0.56, arches = [-bay, 0, bay].map((u) => ({ u, half: half * 0.2, y0: 0, spring: mid * 0.52, rise: half * 0.2 }));
    if (detail === 0) { f.wall(-half, half, foot, mid, arches.map((o) => ({ ...o, y0: Math.max(foot + 0.01, 0) })), 8, { depth: 0.8, reveal: skin.trim, back: 'dark' }); kit.material = skin.trim; for (const o of arches) f.surround(o, 0.35, 0.1, 8); }
    else { f.panel(-half, half, foot, mid, 0); kit.material = 'dark'; for (const o of arches) f.fill(o, 0.1, detail === 1 ? 4 : 2); }
    kit.material = skin.wall; f.panel(-half, half, mid, eaves, 0);
  } else { kit.material = skin.wall; f.panel(-half, half, foot, eaves, 0); }
  kit.material = skin.trim;
  if (detail < 2) {
    for (const s of [-1, 1]) for (const u of half > 5 ? [half - 0.5, half * 0.42] : [half - 0.45]) { pilaster(f, s * u, Math.min(0.55, half * 0.07), foot < -2 ? -0.5 : foot, mid - 0.5, 0.25, detail); pilaster(f, s * u, Math.min(0.5, half * 0.065), mid, eaves - 0.7, 0.2, detail); }
    ledge(f, -half, half, mid - 0.5, mid, 0.45, detail); ledge(f, -half - 0.2, half + 0.2, eaves - 0.7, eaves, 0.6, detail);
  }
  if (!porch) portal(f, { half: wide, top: sill + door, rise: grand ? wide * 0.4 : 0, beam: sill + door + (grand ? 1.6 : 1.1), y0: sill, gable: grand ? 'round' : 'peak', columns: half > 5 ? 1 : 0 }, skin.trim, detail);
  const o: Row[] = [window(mid + 0.8, Math.min(3, (eaves - mid) * 0.42), wide * 0.75, { bars: [3, 4], head: 'ledge' })];
  front(f, -wide * 2, wide * 2, mid + 0.02, eaves - 0.72, o, skin, detail, { n: 1, cellar: false });
  if (half > 6 && detail < 2) for (const s of [-1, 1]) for (const [y, h] of [[mid + 0.9, 1.7], ...(porch ? [] : [[mid * 0.52, 1.8]])]) { kit.material = skin.trim; const u = s * half * 0.71; f.panel(u - 0.75, u + 0.75, y - 0.2, y + h + 0.2, 0.05); kit.material = 'glass'; f.panel(u - 0.55, u + 0.55, y, y + h, 0.09); }
  kit.material = skin.wall;
  if (grand) {
    const g = half * 0.95, n = detail === 2 ? 1 : 5, r = Math.min(half, 7.5), c = half * 0.44;
    shaped(f, 0, [[half, eaves], [half, top], ...scroll(g, c, top, top + r * 0.42, n), [c, top + r * 0.6], [c + 0.4, top + r * 0.62], [c + 0.4, top + r * 0.68], ...round(c + 0.2, top + r * 0.68, r * 0.24, detail === 2 ? 2 : 5)], -0.8, 0.1, true);
    if (detail < 2) { kit.material = skin.trim; f.fill({ u: 0, half: r * 0.16 + 0.22, y0: top + r * 0.06, spring: top + r * 0.28, rise: r * 0.16 + 0.22 }, 0.14, 6); for (const s of [-1, 1]) pilaster(f, s * (c - 0.4), 0.35, top, top + r * 0.6, 0.26, detail); ledge(f, -c - 0.4, c + 0.4, top + r * 0.62, top + r * 0.68, 0.4, detail); kit.material = 'glass'; f.fill({ u: 0, half: r * 0.16, y0: top + r * 0.1, spring: top + r * 0.28, rise: r * 0.16 }, 0.18, 6); }
    crossOn(f, 0, top + r * 0.9, 2, -0.3, detail);
    if (detail < 2) for (const s of [-1, 1]) finial(kit, f.at(s * (half - 0.5), 0, -0.4).x, f.at(0, 0, -0.4).z, top, 2, detail);
  } else {
    const g = half * 0.46;
    shaped(f, 0, [[half + 0.2, eaves], [0, eaves + g]], -0.8, 0.12, true);
    if (detail < 2) { kit.material = skin.trim; for (const s of [-1, 1]) { const a = f.at(s * (half + 0.3), eaves + 0.1, 0.1), b = f.at(0, eaves + g + 0.25, 0.1); kit.beam(a, b, 0.7, 0.4, v3(0, 1, 0)); finial(kit, f.at(s * (half - 0.4), 0, -0.3).x, f.at(0, 0, -0.3).z, eaves + 0.3, 1.8, detail); } }
    crossOn(f, 0, eaves + g + 0.1, 1.8, -0.2, detail);
  }
}
/** A church with its front at z = `face`: a nave (between chapels, if it is wide), a crossing under a dome, a lower choir, a bell on its flank. */
type Church = { x0: number; x1: number; face: number; long: number; /** to the ridge */ high: number; dress: string; skin: Skin; hide?: string; porch?: boolean; dome?: boolean; tower?: string };
function church(kit: MeshKit, o: Church, ground: Ground, detail: Detail) {
  const { x0, x1, face, long, skin } = o, x = (x0 + x1) / 2, half = (x1 - x0) / 2, wide = half > 8, n = wide ? half * 0.62 : half, eaves = o.high - n * 0.55, back = face - long, choir = back + long * 0.24, cross = o.dome ? choir + Math.min(long * 0.26, n * 1.9) : choir;
  const rows: Row[] = [window(eaves * (wide ? 0.72 : 0.6), eaves * 0.17, 0.7, { bars: [2, 4] })];
  wing(kit, { box: [x - n, cross, x + n, face - 0.7], eaves, rise: n * 0.55, along: 'z', roof: 'gable', skin, hide: 'f' + (o.hide ?? ''), rows, faces: { b: [] }, step: 5.4, cellar: false }, ground, detail);
  if (wide) for (const s of [-1, 1]) {
    const a = s < 0 ? x0 : x + n - 0.2, b = s < 0 ? x - n + 0.2 : x1, top = eaves * 0.62;
    wing(kit, { box: [a, cross, b, face - 0.7], eaves: top, rise: 0, roof: 'none', skin, rows: [window(top * 0.45, 1.8, 0.55)], hide: (s < 0 ? 'r' : 'l') + 'f', faces: { b: [] }, step: 5.4, cellar: false }, ground, detail);
    kit.material = skin.roof; const out = s < 0 ? a - 0.4 : b + 0.4, inn = s < 0 ? b : a; kit.quad(v3(out, top, cross - 0.3), v3(out, top, face - 0.7), v3(inn, top + (half - n) * 0.42, face - 0.7), v3(inn, top + (half - n) * 0.42, cross - 0.3), v3(s * 0.3, 1, 0));
    kit.material = skin.wall; kit.tri(v3(s < 0 ? a : b, top, cross), v3(inn, top, cross), v3(inn, top + (half - n) * 0.42, cross), v3(0, 0, -1));
  }
  if (o.dome) {
    wing(kit, { box: [x0, choir, x1, cross], eaves: eaves * 0.96, rise: n * 0.5, along: 'x', roof: 'gable', skin, rows: [window(eaves * 0.6, eaves * 0.2, 1, { rise: 1 })], faces: { f: [], b: [] }, step: 40, cellar: false }, ground, detail);
    const z = (choir + cross) / 2, m = [16, 8, 5][detail], r = Math.min(n * 0.78, (cross - choir) / 2); kit.material = skin.wall; turned(kit, x, z, [[r, eaves], [r, eaves + n * 0.75]], m); kit.material = 'tile'; turned(kit, x, z, [[r + 0.4, eaves + n * 0.75], [r * 0.7, eaves + n * 1.15], [r * 0.2, eaves + n * 1.3]], m); kit.material = skin.trim; if (detail < 2) turned(kit, x, z, [[r * 0.2, eaves + n * 1.25], [r * 0.2, eaves + n * 1.5], [0, eaves + n * 1.75]], m);
  }
  const c = Math.min(n * 0.95, half * 0.72);
  wing(kit, { box: [x - c, back, x + c, choir + 0.3], eaves: eaves * 0.84, rise: c * 0.55, along: 'z', skin, hide: 'f', rows: rows.map((r) => ({ ...r, y: eaves * 0.5, t: eaves * 0.66 })), faces: { b: [] }, step: 5.4, cellar: false }, ground, detail);
  churchFront(facade(kit, x, face, 0, 1), half, eaves, o.dress, skin, ground, detail, o.porch);
  const foot = footOf(ground, [x0, face - 1, x1, face]); kit.material = skin.wall;
  for (const s of [-1, 1]) kit.quad(v3(x + s * half, foot, face), v3(x + s * half, eaves, face), v3(x + s * half, eaves, face - 0.8), v3(x + s * half, foot, face - 0.8), v3(s, 0, 0));
  kit.quad(v3(x0, wide ? eaves * 0.4 : eaves - 0.5, face - 0.79), v3(x1, wide ? eaves * 0.4 : eaves - 0.5, face - 0.79), v3(x1, eaves, face - 0.79), v3(x0, eaves, face - 0.79), v3(0, 0, -1));
  const bell = o.tower === 'both' ? [-1, 1] : o.tower === 'left' ? [-1] : o.tower === 'right' ? [1] : [], r = Math.min(2.2, half * 0.24), grand = o.dress === 'baroque';
  for (const s of bell) belfry(kit, x + s * (half - r), o.tower === 'both' ? face - r - 0.9 : face - long * 0.6, r, footOf(ground, [x0, back, x1, face]), eaves + 1.6, eaves + 5.6, grand ? 'dome' : 'pyramid', grand ? 2.8 : 2.3, skin, detail);
}
/**
 * collegeChurch: the church of a college or convent alone, its front to the street, for any size (across, long, up to the ridge).
 * look.dress: 'plain' | 'renaissance' | 'baroque'; look.porch: three arches in its foot (S. Bento and the Carmo have them in Haupt's plans of
 * 1890); look.dome: over a crossing; look.tower: 'left' | 'right' | 'both'; look.stone: bare stone, no plaster; look.light: a wide oval window in
 * a plain gable (the Estrela).
 */
export const collegeChurch: Builder = (kit, it, ground, detail, year) => {
  if (it.id === 'trindade-church') return trindadeChurch(kit, it, ground, detail, year);
  const { dress = 'renaissance', porch, dome, tower, stone } = it.look ?? {}, [w, d, h] = it.size;
  church(kit, { x0: -w / 2, x1: w / 2, face: 0, long: d, high: h, dress: String(dress), skin: stone ? STONE : WHITE, porch: Boolean(porch), dome: Boolean(dome), tower: String(tower ?? '') }, ground, detail);
  if (it.look?.light && detail < 2) { const half = w / 2, n = half > 8 ? half * 0.62 : half, y = h - n * 0.55 + half * 0.15, f = facade(kit, 0, 0.12, 0, 1), m = detail ? 8 : 20, oval = (r: number, out: number, matter: string) => { kit.material = matter; kit.fan(Array.from({ length: m }, (_, i) => f.at(Math.cos(i / m * Math.PI * 2) * r * 1.25, y + Math.sin(i / m * Math.PI * 2) * r, out)), f.out); }; oval(half * 0.24, 0.05, 'stone'); oval(half * 0.18, 0.1, 'glass'); }
  if (detail < 2) { kit.material = 'paving'; steps(facade(kit, 0, 0, 0, 1), 0, porch ? w * 0.4 : 2.4, porch ? 0.05 : 0.45, ground, detail); }
  if(year===2026 && it.id==='estrela-church' && detail<2) {
    // Two flues on the chapel side, CMC 2021/24 and the 56.9 m returns.
    for(const z of [-7.33,-6.53]) {
      kit.material='white';
      turned(kit,-5.32,z,[[.27,10.84],[.27,12.78],[.33,12.81],[.33,13.07],[.2,13.07],[.2,12.83]],detail?6:12);
      kit.material='stoneDark';
      turned(kit,-5.32,z,[[.2,12.83],[0,12.83]],detail?6:12);
    }
  }
};

/** What the reform of 1772 put on a long front: a parapet with urns and a gable in its middle. */
function crest(kit: MeshKit, [x0, , x1, z1]: Box, eaves: number, detail: Detail) {
  const x = (x0 + x1) / 2, half = (x1 - x0) / 2, f = facade(kit, x, z1, 0, 1), g = Math.min(8, half * 0.2);
  kit.material = 'stone';
  if (detail < 2) { f.block(-half, half, eaves, eaves + 1.1, -0.5, 0.05); for (let i = 0, n = Math.round(half / 3); i <= n; i++) { const p = f.at(-half + 0.4 + (half * 2 - 0.8) * i / n, 0, -0.22); finial(kit, p.x, p.z, eaves + 1.1, 1.3, detail, true); } for (const u of [-g, -g / 3, g / 3, g]) pilaster(f, u, 0.4, 0, eaves, 0.3, detail); }
  shaped(f, 0, [[g + 0.6, eaves], [g + 0.6, eaves + 0.8], [0, eaves + 0.8 + g * 0.42]], -2.5, 0.45, true);
}
/**
 * college: ranges round a cloister, whole on all sides, for any size; its church is a volume of its own beside it. look.dress: 'plain' |
 * 'renaissance' | 'baroque'; look.floors; look.courts: '2x1' (across x back) for more than one; look.deep: from the street to the open court, m;
 * look.cloister: 'arches' (none said: that) | 'plain'; look.arches: an arched ground floor to the street; look.stone: bare stone; look.door: false; look.crest: a gable and
 * urns on a single long range; look.church: 'left' | 'right' | 'middle' while it has no entry of its own: drawn inside the college's outline.
 */
export const college: Builder = (kit, it, ground, detail, year) => {
  if(year===2026 && (it.id==='casa-dos-melos'||it.id==='casa-dos-melos-east'))return melos(kit,it,ground,detail,year);
  if (it.id === 'espirito-santo' && year === 2026) return espiritoSantoToday(kit, it, ground, detail, year);
  if (it.id === 'santa-cruz-barn') return barn(kit, it, ground, detail, year);
  if (it.id === 'santa-rita') return santaRita(kit, it, ground, detail, year);
  if (it.id === 'trindade') return trindade(kit, it, ground, detail, year);
  if (it.id === 'santa-teresa') return santaTeresa(kit, it, ground, detail, year);
  if (sofiaCollege(kit, it, ground, detail, year)) return;
  if (it.id==='pedreira') {
    // The small lintelled cloister and the rising street, alta-295/296.
    // The earlier footprint and the return to the gate are inferred.
    const [w,d]=it.size;
    if (year===2026) pedreiraToday(kit,ground,detail);
    else ring(kit,{box:[-w/2,-d,w/2,0],court:pedreiraCourt,courtFloor:0,
      eaves:10.45,rise:2.55,skin:WHITE,step:4.2,cellar:false,
      rows:[window(1.7,1.3,.51),window(6.2,1.6,.56)],
      faces:{b:[window(2.6,.62,.48),window(6.3,.75,.49)]},
      leave:(side,u)=>side==='b'&&Math.abs(Math.abs(u)-16.5)<2,
      arcades:[{step:2.35,w:1.04,spring:3,rise:0,top:3.6,deep:2.2}]},ground,detail);
    const [l,t,r,b]=pedreiraLanding;
    kit.material='stoneOld';
    facade(kit,0,b,0,-1).block(-r,-l,Math.min(ground(l,b),ground(r,b),-1.6)-.2,pedreiraLevel,0,b-t);
    const f=facade(kit,-16.5,-d,0,-1);
    if (year===2026 && detail<2) {
      // Alta-295. The projecting plinths flank the landing. The two
      // imposts stop at the arch rather than crossing its crown.
      kit.material='dark';
      f.fill({u:0,half:1.17,y0:3.12,spring:3.13,rise:.87},.06,detail===0 ? 16 : 8);
      kit.material='stoneOld';
      f.surround({u:0,half:1.17,y0:pedreiraLevel,spring:3.13,rise:.87},.26,.19,detail===0 ? 16 : 8);
      for (const u of [-1.46,1.46]) {
        f.block(u-.285,u+.285,pedreiraLevel-.22,.58,0,.36);
        f.block(u-.31,u+.31,.58,.68,0,.39);
        pilaster(f,u,.21,.68,3.16,.27,detail);
        f.block(u-.34,u+.34,3.16,3.32,0,.43);
        const p=f.at(u,0,.21);
        turned(kit,p.x,p.z,[[.16,3.32],[.11,3.43],[.225,3.65],[.07,3.82],
          [.05,3.95],[.09,4.01],[0,4.13]],detail===0 ? 8 : 4);
      }
      f.block(-.19,.19,4.08,4.43,0,.26);
      f.block(-.24,.24,4.43,4.54,0,.3);
      return;
    }
    portal(f,{half:1.17,y0:-.47,top:3.13,rise:.87,beam:4.65,gable:'none',columns:0},'stoneOld',detail);
    if(detail<2)for(const u of [-1.46,1.46]){
      pilaster(f,u,.21,.24,3.16,.27,detail);
      const p=f.at(u,0,.17);
      finial(kit,p.x,p.z,3.38,1.06,detail);
    }
    return;
  }
  if (it.id === 'jesus-college') return jesusCollege(kit, it, ground, detail, year);
  if (it.id === 'se-nova-sacristy') return sacristyRange(kit, it, ground, detail, year);
  if (it.id === 'se-nova-cloister') return receptionCourt(kit, it, ground, detail, year);
  if (it.id === 'natural-history' || it.id === 'jesuits-east-old') return eastRange(kit, it, ground, detail, year);
  if (it.id === 'militares') return militares(kit, it, ground, detail, year);
  if (it.id === 'militares-side') return militaresSide(kit, it, ground, detail, year);
  const look = it.look ?? {}, [w, d, h] = it.size, T = detail === 2, dress = String(look.dress ?? 'renaissance'), skin: Skin = look.stone ? { ...STONE, wall: 'stone' } : WHITE;
  if (look.church) {
    const mid = look.church === 'middle', cw = Math.max(10, Math.min(18, w * 0.25)), x = mid ? 0 : (w - cw) / 2 * (look.church === 'left' ? -1 : 1), { church: _, dome, ...rest } = look;
    church(kit, { x0: x - cw / 2, x1: x + cw / 2, face: mid ? 1.2 : 0.4, long: Math.min(d, cw * 2.7), high: h * 1.32, dress, skin, dome: Boolean(dome), tower: mid ? 'both' : String(look.church) }, ground, detail);
    const size = [mid ? w : w - cw + 0.3, d, h] as const, u = mid ? 0 : -(cw - 0.3) / 2 * Math.sign(x);
    within(kit, { u: -u, v: 0, nx: 0, nz: 1, size }, ground, (own, land) => college(own, { ...it, size, look: { ...rest, ...(mid ? { door: false } : {}) } }, land, detail, year));
    return;
  }
  const [nx, nz] = look.courts ? String(look.courts).split('x').map(Number) : [Math.max(1, Math.round(w / 62)), Math.max(1, Math.round(d / 68))];
  const cx = w / nx, cz = d / nz, deep = Number(look.deep ?? Math.max(4.5, Math.min(17, Math.min(cx, cz) * 0.24))), rise = Math.min(4.4, deep * 0.42), eaves = Math.max(4, h - rise), n = Number(look.floors ?? Math.max(1, Math.round(eaves / 4.7))), s = eaves / n;
  const rows = Array.from({ length: n }, (_, i): Row => { const y = i * s + (i ? s * 0.26 : Math.min(1.5, s * 0.34)), t = i * s + s * (i ? 0.76 : 0.68); return look.arches && i === 0 ? { y: 0.5, t: s * 0.56, w: 0.95, rise: 0.95, bars: [2, 3] } : { y, t, w: i ? 0.62 : 0.55, bars: [2, 3], head: i === 1 && dress !== 'plain' ? 'ledge' : undefined }; });
  const bands = n > 1 ? [[s - 0.1, 0.3, 0.12]] as const : [], step = Math.max(3.8, Math.min(5.2, w / 14));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const box: Box = [-w / 2 + i * cx, -d + (nz - 1 - j) * cz, -w / 2 + (i + 1) * cx, -d + (nz - j) * cz], main = i === Math.floor(nx / 2) && j === 0;
    const hide = (i > 0 ? 'l' : '') + (i < nx - 1 ? 'r' : '') + (j > 0 ? 'f' : '') + (j < nz - 1 ? 'b' : ''), leave = (face: string, u: number, y: number) => {
      return main && face === 'f' && look.door !== false && y < s && Math.abs(u - (nx % 2 ? 0 : -cx / 2)) < 2.6;
    };
    if (Math.min(cx, cz) < 17) { wing(kit, { box, eaves, rise, skin, rows, hide, step, bands, quoins: 0.8, leave }, ground, detail); if (look.crest) crest(kit, box, eaves, detail); continue; }
    const gallery = { step: 3.9, w: 1.35, spring: Math.min(3, s * 0.52), rise: 1.35, top: s, deep: Math.min(3.8, deep * 0.55) }, open = look.cloister === 'plain' || n < 2;
    ring(kit, { box, courtFloor: collegeLevels.some(c=>c.id===it.id) ? 0 : undefined, court: [box[0] + deep, box[1] + deep, box[2] - deep, box[3] - deep], eaves, rise, skin, step, rows, inner: T ? [] : rows, hide, well: !open, arcades: open || (T && nx * nz > 2) ? [] : [gallery], bands, quoins: 0.8, far: T && nx * nz > 1 ? 2 : 3, leave }, ground, detail);
  }
  if (look.door === false) return;
  const f = facade(kit, 0, 0, 0, 1), y0 = 0.3;
  portal(f, { half: 1.25, top: Math.min(3.6, s * 0.72), beam: Math.min(4.6, s * 0.95), y0, gable: dress === 'baroque' ? 'round' : 'peak', columns: dress === 'plain' ? 0 : 1, out: 0.5 }, skin.trim, detail);
  steps(f, 0, 1.9, y0, ground, detail, { landing: 1.1, apron: collegeApron(it.id) });
};

/** Santa Clara-a-Nova in the frame of its dormitory's front, off today's outline on the map: one outline for all of it. */
export const CLARA: Complex = { at: [-977, 612.4], turn: 76.7, floor: 65.3 };
export const CLARA_PART: Part = { u: 20, v: 1, nx: 0, nz: 1, size: [266, 113, 27] };
/**
 * santaClaraNova: the convent over the left bank (begun 1649 by Joao Turriano; lived in from 1677, church 1696, cloister finished 1760).
 * Drawn in claraNovaToday.ts off the survey of 2024. This entry is the dormitory and the long range by the cloister; the church, the gate
 * tower and the later stores are entries of their own (claraNovaParts.ts), and so are the cloister (claraCloister) and the lodging (claraLodging).
 */
export const santaClaraNova: Builder = (own, _it, land, detail, year = 2026) => within(own, CLARA_PART, land, (kit, ground) => claraNova(kit, ground, detail, year));

/** saoFrancisco: the friars' second house, by the bridge's foot (1602 on). Drawn in franciscoToday.ts off the survey of 2024 and Laurent's photograph of 1869. */
export const saoFrancisco: Builder = francisco;
