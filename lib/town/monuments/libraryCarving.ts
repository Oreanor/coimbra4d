import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Facade } from '../../../src/world3d/landmarks/parts.ts';
import type { Detail } from '../build.ts';
import { bronze } from './bronze.ts';
import { libraryCast } from './libraryCast.ts';
import { libraryReliefs } from './libraryReliefs.ts';

// What is carved on the front of the General Library. Two groups of three by António Duarte, 1944-1950, in place by April 1951; six sunk reliefs by Duarte Angélico, 1945-1950.
// Places and sizes: photographs of 2011-2022 against the surveyed front. Dossier: sites/coimbra-timeline/dossiers/general-library.md.
const figure = (who: 'man' | 'left' | 'right' | 'reader' | 'laurel' | 'lyre') => bronze([libraryCast[who], libraryCast[`${who}Far`], libraryCast[`${who}Mass`]]);

/** x: the middle of the pedestal, which has half its width, its depth and its top; then the plinth and the block the two at the back stand on, each from, to, depth and top; where the block gives way to the one in front. */
export const GROUPS = [
  { who: [figure('laurel'), figure('reader'), figure('lyre')], x: -22.27, half: 1.18, deep: 1.75, top: 2.2, plinth: [-1.03, 1.04, 1.71, 2.35], block: [-0.94, 0.83, 0.97, 2.78], gap: [-0.34, 0.28, 0.72] },
  { who: [figure('left'), figure('man'), figure('right')], x: 22.17, half: 1.03, deep: 1.7, top: 2.23, plinth: [-0.94, 0.94, 1.61, 2.37], block: [-0.72, 0.87, 1.03, 2.8], gap: [-0.24, 0.42, 0.7] },
] as const;

export const ofStone = (year: number) => (year <= 1960 ? { carved: 'carvedAncaPale', plain: 'stoneAnca' } : { carved: 'carvedAncaGrey', plain: 'stoneAncaOld' });

export function groups(kit: MeshKit, foot: number, detail: Detail, year: number) {
  const { carved, plain } = ofStone(year), UP = v3(0, 1, 0);
  for (const { who, x, half, deep, top, plinth, block, gap } of GROUPS) {
    const stand = plinth[3];
    kit.material = plain;
    if (detail === 2) { kit.box(x, deep / 2, foot, stand, half, deep / 2, [false, true]); kit.box(x + (block[0] + block[1]) / 2, block[2] / 2, stand, block[3], (block[1] - block[0]) / 2, block[2] / 2, [false, true]); }
    else {
      kit.box(x, deep / 2, foot, top, half, deep / 2, [false, true]);
      kit.box(x + (plinth[0] + plinth[1]) / 2, plinth[2] / 2, top, stand, (plinth[1] - plinth[0]) / 2, plinth[2] / 2, [false, true]);
      // the block, its front corners cut off and hollowed behind the figure before it
      const [a, b, z, y] = block, [p, q, back] = gap, c = 0.14;
      const wall: [number, number][] = [[a, 0], [a, z - c], [a + c, z], [p - 0.05, z], [p, back], [q, back], [q + 0.05, z], [b - c, z], [b, z - c], [b, 0]];
      for (let i = 1; i < wall.length; i++) {
        const [x0, z0] = wall[i - 1], [x1, z1] = wall[i];
        kit.quad(v3(x + x0, stand, z0), v3(x + x1, stand, z1), v3(x + x1, y, z1), v3(x + x0, y, z0), v3(z0 - z1, 0, x1 - x0));
      }
      const at = ([u, w]: readonly [number, number]) => v3(x + u, y, w);
      kit.fan([wall[0], wall[1], wall[2], wall[3], wall[4], [p, 0] as const].map(at), UP);
      kit.fan([[p, 0] as const, wall[4], wall[5], [q, 0] as const].map(at), UP);
      kit.fan([[q, 0] as const, wall[5], wall[6], wall[7], wall[8], wall[9]].map(at), UP);
    }
    for (const draw of who) draw(kit, v3(x, stand, 0), detail, carved);
  }
}

/** From the viewer's left, the doors between the third and the fourth. */
const SIX = (['biology', 'physics', 'mathematics', 'logic', 'grammar', 'ethics'] as const).map((who) => bronze([libraryReliefs[who], libraryReliefs[`${who}Far`]]));
/** A plate of the cast, and how high its foot is. */
export const PLATE = { half: 0.89, tall: 2.12, foot: 1.72 };

/** The slab under a window, from the base to a narrow ledge, `d` out from the face; the relief is let into it. Close by and at middle distance only. */
export function relief(f: Facade, kit: MeshKit, i: number, u: number, half: number, low: number, top: number, wall: number, d: number, detail: 0 | 1, year: number) {
  const { half: w, tall, foot } = PLATE, { carved } = ofStone(year), p = f.at(u, foot, d);
  kit.material = carved;
  f.panel(u - half, u - w, low, top, d); f.panel(u + w, u + half, low, top, d);
  f.panel(u - w, u + w, low, foot, d); f.panel(u - w, u + w, foot + tall, top, d);
  kit.quad(f.at(u - half, top, d), f.at(u + half, top, d), f.at(u + half, top + 0.03, wall), f.at(u - half, top + 0.03, wall), v3(0, 1, 0));
  SIX[i](kit, v3(p.x, p.y, p.z), detail, carved);
}
