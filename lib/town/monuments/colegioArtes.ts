import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { courtFaces, facade, finial, footOf, ledge, portal, ring, shaped, steps, v3, window, type Box, type Detail, type Facade, type Row, type Skin } from './modernParts.ts';

/*
 * artesCollege: the College of Arts beside São Jerónimo, 76 by 72 m round a court. Two storeys over the court on all sides; on the west and north, where the
 * ground falls away, the stone cellars under them stand open to the street. Plan: Elsden's of about 1773 (coimbra/c1772-1777-elsden-colegio-das-artes-coimbra-323.jpg):
 * ranges of 12.6 m, a gallery of 4 m, a court of 44 by 38 m.
 *   look.state 'old': to 1911, off photographs of about 1885 and of 1905: a row of tall windows, one of small ones close under the eaves, gables over the south
 *     door and in the middle of the long fronts; in the court stone columns on high feet under a straight beam, a lean-to roof over the gallery (Lobo 1999).
 *   'hospital': as rebuilt by the hospitals: tall windows in every row, eaves 14 m over the court (A. A. da Costa Simões's fronts of 1884, coimbra/1884-
 *     colegio-das-artes-side-front.jpg; the photograph of about 1945 shows it built so, with a narrower gable), arches set on the old columns. The southern
 *     half of the west front had this look before 1885, all of it by 1911.
 */
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };

/** A gable standing on a wall over the eaves, with a round light, and three pinnacles if it is of the old kind. */
function gable(f: Facade, u: number, half: number, eaves: number, up: number, detail: Detail, old: boolean) {
  const { kit } = f, y = eaves + up * 0.42, top = eaves + up;
  kit.material = 'white'; shaped(f, u, [[half, eaves - 0.3], [half, y], [0, top]], -6, 0.12, true);
  kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(f.at(u + s * (half + 0.12), y, -0.1), f.at(u, top + 0.06, -0.1), f.at(u, top + 0.06, -6), f.at(u + s * (half + 0.12), y, -6), f.at(s, 1, 0).sub(f.at(0, 0, 0)));
  if (detail === 2) return;
  kit.material = 'stone';
  for (const s of [-1, 1]) kit.beam(f.at(u + s * (half + 0.2), y + 0.05, 0), f.at(u, top + 0.14, 0), 0.5, 0.3, v3(0, 1, 0));
  const n = detail ? 8 : 14, disc = (r: number, d: number, m: string) => { kit.material = m; kit.fan(Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * r, y + 0.1 + Math.sin(i / n * Math.PI * 2) * r, d)), f.out); }; disc(0.62, 0.17, 'stone'); disc(0.42, 0.21, 'glass');
  if (old) { kit.material = 'stone'; for (const [k, h] of [[-half + 0.2, y], [half - 0.2, y], [0, top]]) { const p = f.at(u + k, 0, -0.2); finial(kit, p.x, p.z, h, 1.5, detail); } }
}

export const artesCollege: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, X = w / 2, box: Box = [-X, -d, X, 0], old = it.look?.state !== 'hospital', E = old ? 9.6 : 14, T = detail === 2, foot = footOf(ground, box), D = 12.6, G = 4.1, inner: Box = [-X + D + G, -d + D + G, X - D - G, -D - G];
  const tall = old ? window(2.2, 2.9, 0.62, { bars: [3, 4], head: 'ledge' }) : window(1.3, 4, 0.62, { bars: [2, 5], head: 'ledge' }), high = old ? window(7, 1.35, 0.42, { bars: [2, 2] }) : window(8, 4, 0.62, { bars: [2, 5], head: 'ledge' });
  // the cellars' openings where they stand free: the wall hides what would lie in the ground
  const west: Row[] = old ? [window(-4.7, 2.3, 0.5, { bars: [2, 2] }), tall, high] : [window(-6.6, 4.6, 0.62, { bars: [2, 6], only: (i, n) => i < n * 0.4 }), window(-3.3, 2.1, 0.62, { bars: [2, 2], only: (i, n) => i >= n * 0.4 }), tall, high];
  const north: Row[] = old ? [window(-4.7, 1.8, 0.45, { bars: [2, 2], only: (i) => i % 3 === 1 }), tall, high] : [window(-4.6, 2.9, 0.62, { bars: [2, 4] }), tall, high];
  const walls = { faces: { l: west, b: north }, rows: [tall, high], step: old ? 7.2 : 5.1, cellar: false, bands: old ? [[-0.35, 0.3, 0.12] as const] : [[-0.35, 0.3, 0.12] as const, [6.6, 0.3, 0.12] as const], far: 4, leave: (face: string, u: number, y: number) => face === 'f' && y < 6 && Math.abs(u) < 3.4 || !old && face === 'l' && Math.abs(u) < 2.6 };
  if (old) {
    const back: Box = [-X + D, -d + D, X - D, -D];
    ring(kit, { box, court: back, eaves: E, rise: 4.2, skin: SKIN, ...walls, inner: T ? [] : [{ y: 0.12, t: 2.5, w: 0.65, back: 'door', only: (i) => i % 3 === 1 }, window(1.5, 1.4, 0.5, { bars: [2, 2], only: (i) => i % 3 !== 1 }), window(7.4, 1.2, 0.42, { bars: [2, 2] })], paving: 'earth' }, ground, detail);
    // the gallery: a paved step, columns on feet a metre high, a beam, the lean-to roof
    const sides = courtFaces(kit, inner), walls4 = courtFaces(kit, back);
    for (const [i, { f, half }] of sides.entries()) {
      const n = Math.round(half * 2 / 2.95), W = walls4[i], q = (u: number, y: number, out: number) => f.at(u, y, out), h1 = half + G;
      kit.material = 'paving'; kit.quad(q(-half, 0.14, 0), q(half, 0.14, 0), q(h1, 0.14, -G), q(-h1, 0.14, -G), v3(0, 1, 0)); f.panel(-half, half, -1, 0.14, 0);
      kit.material = 'tile'; kit.quad(q(-half + 0.4, 5, 0.4), q(half - 0.4, 5, 0.4), q(h1, 6.5, -G), q(-h1, 6.5, -G), v3(0, 1, 0).add(f.out));
      kit.material = 'stone'; f.block(-half - 0.2, half + 0.2, 4.55, 5, -0.5, 0.02);
      if (T) { kit.material = 'dark'; W.f.panel(-W.half, W.half, 0.6, 4.4, 0.04); continue; }
      kit.material = 'timber'; kit.quad(q(-half + 0.4, 4.92, 0.4), q(half - 0.4, 4.92, 0.4), q(h1, 6.4, -G), q(-h1, 6.4, -G), v3(0, -1, 0));
      kit.material = 'stone';
      for (let k = 0; k < n; k++) { const p = f.at(-half + k * half * 2 / n, 0, -0.25); kit.box(p.x, p.z, 0.1, 1.1, 0.34, 0.34); turned(kit, p.x, p.z, [[0.24, 1.1], [0.2, 4.25], [0.33, 4.55]], detail ? 4 : 8); }
    }
  } else {
    ring(kit, { box, court: inner, eaves: E, rise: 4.4, skin: SKIN, ...walls, inner: T ? [] : [window(7.4, 3.9, 0.62, { bars: [2, 5], rail: detail === 0 })], arcades: T ? [] : [{ step: 2.95, w: 1.26, spring: 3.5, rise: 1.26, top: 6.6, deep: G }], paving: 'gravel' }, ground, detail);
    // the old columns on their feet carry the arches
    if (!detail) for (const { f, half } of courtFaces(kit, inner)) { const n = Math.round(half * 2 / 2.95); kit.material = 'stone'; for (let k = 0; k < n; k++) { const p = f.at(-half + k * half * 2 / n + (k ? 0 : 0.1), 0, -0.22); kit.box(p.x, p.z, -0.2, 1.1, 0.36, 0.36); turned(kit, p.x, p.z, [[0.32, 1.1], [0.3, 1.25], [0.29, 3.15], [0.4, 3.5], [0, 3.51]], 8); } }
  }
  const f = facade(kit, 0, 0, 0, 1), l = facade(kit, -X, -d / 2, -1, 0), r = facade(kit, X, -d / 2, 1, 0), b = facade(kit, 0, -d, 0, -1);
  if (!T) { kit.material = 'stone'; for (const [g, half] of [[f, X], [b, X], [l, d / 2], [r, d / 2]] as const) for (const s of [-1, 1]) { const a = s > 0 ? half - 1.3 : -half - 0.12; g.block(a, a + 1.42, foot, E - 0.42, 0, 0.12); } }
  if (old) { gable(f, 0, 3, E, 4.4, detail, true); gable(l, -4, 3, E, 4.4, detail, true); gable(r, -4, 3, E, 4.4, detail, true); }
  else {
    // the narrow bay in the middle of the west front, its door on the street
    gable(l, 0, 2.7, E, 3, detail, false);
    const p = l.at(0, 0, 1.2), y0 = ground(p.x, p.z) + 0.3; kit.material = 'stone';
    if (!T) { for (const s of [-1, 1]) l.block(s * 2.45 - 0.28, s * 2.45 + 0.28, foot, E - 0.42, 0, 0.16); for (const [y, h] of [[1.3, 4], [8, 4]]) { kit.material = 'stone'; l.panel(-1.15, 1.15, y - 0.2, y + h + 0.2, 0.05); kit.material = 'glass'; l.panel(-0.95, 0.95, y, y + h, 0.09); } kit.material = 'stone'; }
    portal(l, { half: 0.95, top: y0 + 2.6, rise: 0.55, beam: y0 + 4, y0, gable: 'none', columns: 0, out: 0.35 }, 'stone', detail); if (!T) { kit.material = 'paving'; steps(l, 0, 1.4, y0, ground, detail, { landing: 0.8 }); }
  }
  // the south door: of 1715 with paired columns and a broken gable, plain before
  portal(f, year >= 1715 ? { half: 1.3, top: 3.5, beam: 5.2, y0: 0.35, gable: 'round', columns: 2, r: 0.2, out: 0.65 } : { half: 1.3, top: 3.3, beam: 4.2, y0: 0.35, gable: 'none', columns: 0 }, 'stone', detail);
  if (!T) { ledge(f, -X, X, E - 0.42, E, 0.3, detail); kit.material = 'paving'; steps(f, 0, 2.4, 0.35, ground, detail); }
};
