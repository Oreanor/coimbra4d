import type { Builder } from '../build.ts';
import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { mould } from './bronze.ts';
import { especiosaCast } from './especiosaCast.ts';
import { especiosaGroups } from './especiosaSites.ts';
import { facade } from './medievalKit.ts';
import { within } from './medievalVolumes.ts';
import { face } from './seVelhaParts.ts';

const moulds: Record<string, ReturnType<typeof mould>> = {};
/** Over the sill: the ground of the third storey's niches, from which its casts are measured. */
const THIRD = 13.7;
/** The two saints of the flanks: where their feet are in the niche, along the wall, over its floor and out of it, and how far each turns to the street. */
const NICHES: Record<string, { side: number; feet: [number, number, number]; yaw: number }> = {
  john: { side: -1, feet: [-.02, .025, -.15], yaw: 39.4 }, prophet: { side: 1, feet: [.01, .025, -.15], yaw: -40.5 },
};

/** especiosaFigures: the sculpture of Porta Especiosa in the frame of portaEspeciosa.ts, u to the west and d out of the church's wall. */
export const especiosaFigures: Builder = (own, it, land, detail, year) => {
  if (detail) return;
  const { kit } = within('portaEspeciosa', own, it, land), f = facade(kit, -9.95, -16.05, -1, 0), { casts, until = {} } = especiosaGroups[it.id];
  const white = year < 1800 || it.id !== 'especiosa-upper' && it.id !== 'especiosa-high' && NICHES[casts[0]] === undefined && year >= 1900;
  kit.material = white ? 'carvedAnca' : 'carvedAncaOld';
  for (const name of [...casts, ...Object.keys(until).filter(n => year < until[n])]) {
    const { vertices, indices } = moulds[name] ??= mould(especiosaCast[name]), niche = NICHES[name];
    let set: (v: V3) => V3 = v => f.at(v.x, v.y, v.z);
    if (niche) {
      const p = (u: number, d: number): [number, number] => { const q = f.at(u, 0, d); return [q.x, q.z]; }, s = niche.side, wall = s < 0 ? [p(-4.4, .15), p(-3.4, 1.55)] : [p(3.4, 1.55), p(4.4, .15)];
      const g = face(kit, wall[0], wall[1]).f, [u, y, d] = niche.feet, c = Math.cos(niche.yaw * Math.PI / 180), n = Math.sin(niche.yaw * Math.PI / 180);
      set = v => g.at(u + c * v.x + n * v.z, 3.35 + y + v.y, d - n * v.x + c * v.z);
      g.block(-.33, .33, 3.34, 3.35 + y, -.35, .13); // the thin slab under his feet
    } else if (name !== 'lower' && name !== 'lower-head' && name !== 'tympanum') set = v => f.at(v.x, THIRD + v.y, v.z);
    kit.smoothSurface(vertices.map(set), indices);
  }
};
