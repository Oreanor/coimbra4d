import { artesHospital, EAVES } from './artesHospital.ts';
import { artesOld } from './artesOld.ts';
import type { Builder } from '../build.ts';
import { facade, finial, footOf, front, ledge, portal, shaped, steps, v3, window, type Detail, type Facade, type Skin } from './modernParts.ts';

/*
 * artesCollege: the College of Arts beside São Jerónimo, 76 by 72 m round a court. Two storeys over the court on all sides; on the west and north, where the
 * ground falls away, the stone cellars under them stand open to the street. Plan: Elsden's of about 1773 (coimbra/c1772-1777-elsden-colegio-das-artes-coimbra-323.jpg):
 * ranges of 12.6 m, a gallery of 4 m, a court of 44 by 38 m.
 *   look.state 'old' (artesOld.ts): to 1911, window by window off the survey of 1868.
 *   'hospital' (artesHospital.ts): as rebuilt by the hospitals: tall windows in every row, arches set on the old columns, an iron gallery over them, a lower
 *     northern range and the eastern block. The southern half of the west front had this look before 1885, all of it by 1911.
 */
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };

/** A gable standing on a wall over the eaves, with a carved shield in a round frame. */
function gable(f: Facade, u: number, half: number, eaves: number, up: number, detail: Detail) {
  const { kit } = f, y = eaves + up * 0.42, top = eaves + up;
  kit.material = 'white'; shaped(f, u, [[half, eaves - 0.3], [half, y], [0, top]], -6, 0.12, true);
  kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(f.at(u + s * (half + 0.12), y, -0.1), f.at(u, top + 0.06, -0.1), f.at(u, top + 0.06, -6), f.at(u + s * (half + 0.12), y, -6), f.at(s, 1, 0).sub(f.at(0, 0, 0)));
  if (detail === 2) return;
  kit.material = 'stone';
  for (const s of [-1, 1]) kit.beam(f.at(u + s * (half + 0.2), y + 0.05, 0), f.at(u, top + 0.14, 0), 0.5, 0.3, v3(0, 1, 0));
  const n = detail ? 8 : 14, disc = (r: number, d: number, m: string) => { kit.material = m; kit.fan(Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * r, y + 0.1 + Math.sin(i / n * Math.PI * 2) * r, d)), f.out); }; disc(0.62, 0.17, 'stone'); disc(0.42, 0.21, 'stoneDark'); // (a carved shield today)
}

export const artesCollege: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, X = w / 2, old = it.look?.state !== 'hospital', E = EAVES, T = detail === 2, foot = footOf(ground, [-X, -d, X, 0]);
  if (old) artesOld(kit, it.size, ground, detail, year);
  else artesHospital(kit, detail, year, ground);
  const f = facade(kit, 0, 0, 0, 1), l = facade(kit, -X, -d / 2, -1, 0), r = facade(kit, X, -d / 2, 1, 0), b = facade(kit, 0, -d, 0, -1);
  if (!T && !old) { kit.material = 'stone'; for (const [g, half] of [[f, X], [b, X], [l, d / 2], [r, d / 2]] as const) for (const s of [-1, 1]) { if (g === f && s > 0 || g === r && s < 0) continue; const a = s > 0 ? half - 1.3 : -half - 0.12; g.block(a, a + 1.42, foot, E - 0.42, 0, 0.12); } }
  if (!old) {
    // the narrow bay in the middle of the west front, its door on the street
    const M = 1; gable(l, M, 3.3, E, 2.3, detail);
    const p = l.at(M, 0, 1.2), y0 = ground(p.x, p.z) + 0.3; kit.material = 'stone';
    if (!T) {
      for (const s of [-1, 1]) l.block(M + s * 2.45 - 0.28, M + s * 2.45 + 0.28, foot, E - 0.42, 0, 0.16);
      for (const y of [1.3, 8]) { kit.material = 'stone'; l.panel(M - 1.3, M + 1.3, y - 0.2, y + 4.2, 0.05); for (const q of [-0.6, 0.6]) { kit.material = 'glass'; l.panel(M + q - 0.5, M + q + 0.5, y, y + 4, 0.09); if (!detail) { kit.material = 'white'; l.panel(M + q - 0.03, M + q + 0.03, y, y + 4, 0.11); for (const h of [0.8, 1.6, 2.4, 3.2]) l.panel(M + q - 0.5, M + q + 0.5, y + h - 0.03, y + h + 0.03, 0.11); } } }
      kit.material = 'stone';
    }
    // The proposed principal stair was dropped in 1895. Only a service
    // doorway at street level is visible here (alta-71).
    if (!T) {
      kit.material = 'stone'; l.panel(M - 1, M + 1, y0, y0 + 2.86, 0.1);
      kit.material = 'door'; l.panel(M - 0.78, M + 0.78, y0, y0 + 2.62, 0.13);
      kit.material = 'paving'; steps(l, M, 1.15, y0, ground, detail, { landing: 0.8 });
    }
  }
  // The lower west corridor (Lobo p.47) comes out above the lane at
  // Jesus's upper storey. Grandi 1732 shows three lights. An earlier
  // existence in the 1660 view is an inference, see alta-676.md.
  if (year === 1660 && it.id === 'artes') {
    const z = -d + 6, run = 14.55, mid = -X - run / 2, h = run / 2;
    const floor = -4.64, top = -1.32;
    for (const s of [-1, 1]) {
      const side = facade(kit, mid, z + s * 1.85, 0, s);
      front(side, -h, h, floor, top, [window(floor + 1.05, 1.52, 0.54, { bars: [2, 3] })], SKIN, detail, { n: 3, cellar: false, land: () => floor });
      kit.material = 'stone';
      if (!T) side.block(-h, h, top - 0.12, top + 0.04, -0.07, 0.23);
      kit.material = 'tile';
      kit.quad(side.at(-h, top, 0.23), side.at(h, top, 0.23), side.at(h, top + 0.97, -1.85), side.at(-h, top + 0.97, -1.85), v3(0, 1, s * 0.47));
    }
    kit.material = 'stone';
    facade(kit, mid, z, 0, 1).block(-h, h, floor - 0.36, floor, -1.94, 1.94);
  }
  // the south door: of 1715 with paired columns and a broken gable, plain before
  portal(f, year >= 1715 ? { half: 1.3, top: 3.5, beam: 5.2, y0: 0.35, gable: 'none', columns: 2, r: 0.2, out: 0.65 } : { half: 1.3, top: 3.3, beam: 4.2, y0: 0.35, gable: 'none', columns: 0 }, 'stone', detail);
  if (year >= 1715 && !T) {
    // Broken pediment with paired scrolls on the south front, alta-345.
    kit.material = 'stone';
    for (const s of [-1, 1]) {
      const q = (i: number) => f.at(s * (0.66 + 2.03 * Math.cos(i * Math.PI / 14)), 5.2 + 1.06 * Math.sin(i * Math.PI / 14), 0.48);
      for (let i = 0; i < 7; i++) {
        kit.beam(q(i), q(i + 1), 0.3, 0.38, f.out);
        kit.quad(q(i), q(i + 1), f.at(q(i + 1).x, 5.17, 0.48), f.at(q(i).x, 5.17, 0.48), f.out);
      }
      for (const [r, d, m] of [[0.46, 0.72, 'stone'], [0.28, 0.74, 'stoneDark'], [0.18, 0.76, 'stone']] as const) {
        kit.material = m;
        kit.fan(Array.from({ length: 14 }, (_, j) => f.at(s * 1.35 + r * Math.cos(j * Math.PI / 7), 5.88 + r * Math.sin(j * Math.PI / 7), d)), f.out);
      }
      const p = f.at(s * 1.31, 0, 0.44);
      finial(kit, p.x, p.z, 6.14, 0.9, detail, true);
    }
  }
  if (!T) { if (!old) ledge(f, -X, X, E - 0.42, E, 0.3, detail); kit.material = 'paving'; steps(f, 0, 2.4, 0.35, ground, detail); }
};
