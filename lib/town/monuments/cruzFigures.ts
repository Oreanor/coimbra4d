import type { Builder } from '../build.ts';
import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { mould } from './bronze.ts';
import { cruzCast } from './cruzCast.ts';
import { ORIGIN } from './cruzClosePlan.ts';
import { cruzGroups, cruzStone } from './cruzSites.ts';
import { UP, v3 } from './medievalKit.ts';
import { within } from './medievalVolumes.ts';

const moulds: Record<string, ReturnType<typeof mould>> = {};
/** Lips and bell of the trumpets, from the feet of the angel, m. */
export const TRUMPETS: Record<string, [[number, number, number], [number, number, number]]> = { 'angel-left': [[-.03, 1.478, .2], [-.74, 1.24, .83]], 'angel-right': [[.033, 1.462, .2], [.8, 1.2, .88]] };
/** The bell: how far along from its rim, and how wide. */
const BELL = [[-.2, .017], [-.09, .03], [-.03, .058], [0, .095], [-.005, .08], [-.05, .035]] as const;

/** cruzFigures: the sculpture of the front of Santa Cruz in the frame of cruzFront.ts. */
export const cruzFigures: Builder = (own, it, land, detail, year) => {
  if (detail) return;
  const { host, stand, until = {} } = cruzGroups[it.id], { kit } = within(host === 'santa-cruz' ? 'santaCruz' : 'santaCruzArch', own, it, land);
  const stone = cruzStone(it.id, year);
  for (const { cast, feet, back } of stand) for (const name of [cast, ...Object.keys(until).filter(n => year < until[n])]) {
    const { vertices, indices } = moulds[name] ??= mould(cruzCast[name]), k = back ? -1 : 1;
    const set = (v: V3) => v3(ORIGIN.x + feet[0] + k * v.x, ORIGIN.y + feet[1] + v.y, ORIGIN.z + feet[2] + k * v.z);
    kit.material = stone; kit.smoothSurface(vertices.map(set), indices);
    if (!TRUMPETS[name]) continue;
    const [lips, bell] = TRUMPETS[name].map(q => v3(...q)), d = bell.clone().sub(lips).normalize(), u = UP.clone().addScaledVector(d, -d.y).normalize(), w = d.clone().cross(u), n = 10;
    const ring = (p: V3, r: number) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return set(p.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r)); });
    kit.material = 'iron';
    const rows = [ring(lips, .011), ...BELL.map(([t, r]) => ring(bell.clone().addScaledVector(d, t), r))];
    for (let i = 0; i < rows.length - 1; i++) kit.loft(rows[i], rows[i + 1], [i === 0, i === rows.length - 2]);
  }
};
