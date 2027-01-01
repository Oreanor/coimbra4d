import type { Builder } from '../build.ts';
import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { mould } from './bronze.ts';
import { especiosaCast } from './especiosaCast.ts';
import { especiosaGroups } from './especiosaSites.ts';
import { facade } from './medievalKit.ts';
import { within } from './medievalVolumes.ts';
import { block } from './especiosaKit.ts';
import { especiosaStone, flank } from './portaEspeciosa.ts';

const moulds: Record<string, ReturnType<typeof mould>> = {};
/** The casts of the third storey are measured from here, up over the sill. */
const THIRD = 13.7;
/** The two saints of the flanks: where their feet are in the niche, along the wall from the church, over its floor and out of it, how far each turns to the street; the
 * casts were carved for a niche 2.4 high, the measured one is 2.17. */
const NICHES: Record<string, { side: number; feet: [number, number, number]; yaw: number }> = {
  john: { side: -1, feet: [.83, .02, -.2], yaw: 39.4 }, prophet: { side: 1, feet: [.84, .02, -.2], yaw: -40.5 },
}, FLOOR = 3.25, TALL = .91;
/** How far each figure of a cast moves into its measured place, [across away from the axis, up, out]: read where the rays of the two photographs of 2026 meet. */
const SEAT = { apostle: [0, .17, -.56], bust: [-.17, -.21, -.11], tympanum: [0, 0, .16], middle: [0, -.49, .46], lesser: [-.05, -.5, .42], upper: [0, .01, .13] } as const;
const seat = (name: string, v: V3) => name === 'tympanum' ? SEAT.tympanum : name === 'high' ? SEAT.upper : name === 'upper' || name === 'lost' ? Math.abs(v.x) > .9 ? SEAT.lesser : SEAT.middle : v.y > 4 ? SEAT.bust : SEAT.apostle;

/** The colour of each, off the photograph of 2026: golden under the arch, darker in the niches where the soot stayed. */
function stone(name: string, v: V3, year: number) {
  if (year < 1800) return 'carvedAnca'; const at = NICHES[name] ? undefined : seat(name, v), { high, warm } = especiosaStone(year);
  return !at ? 'stoneSe' : at === SEAT.apostle || at === SEAT.tympanum ? warm : at === SEAT.bust ? year < 1900 ? 'carvedAncaGrey' : 'carvedAnca' : at === SEAT.middle ? 'stoneSeMid' : at === SEAT.upper ? 'carvedAncaGrey' : high;
}

/** especiosaFigures: the sculpture of Porta Especiosa in the frame of portaEspeciosa.ts, u to the west and d out of the church's wall. */
export const especiosaFigures: Builder = (own, it, land, detail, year) => {
  if (detail) return;
  const { kit } = within('portaEspeciosa', own, it, land), f = facade(kit, -9.95, -16.05, -1, 0), { casts, until = {} } = especiosaGroups[it.id];
  for (const name of [...casts, ...Object.keys(until).filter(n => year < until[n])]) {
    const { vertices, indices } = moulds[name] ??= mould(especiosaCast[name]), niche = NICHES[name];
    const up = name === 'upper' || name === 'high' || name === 'lost' ? THIRD : 0;
    let set: (v: V3) => V3 = v => { const [u, y, d] = seat(name, v); return f.at(v.x + Math.sign(v.x) * u, up + v.y + y, v.z + d); };
    if (niche) {
      const g = flank(f, niche.side), [u, y, d] = niche.feet, c = Math.cos(niche.yaw * Math.PI / 180), n = Math.sin(niche.yaw * Math.PI / 180), e = niche.side;
      set = v => g.at(u - e * TALL * (c * v.x + n * v.z), FLOOR + y + TALL * v.y, d + TALL * (c * v.z - n * v.x));
      kit.material = stone(name, vertices[0], year); block(g, .55, 1.15, FLOOR - .01, FLOOR + y, -.4, -.02, 'b'); // the thin slab under his feet
    }
    const parts = new Map<string, number[]>(); for (let i = 0; i < indices.length; i += 3) { const m = stone(name, vertices[indices[i]], year); const own = parts.get(m) ?? []; own.push(indices[i], indices[i + 1], indices[i + 2]); parts.set(m, own); }
    for (const [m, own] of parts) { const order = [...new Set(own)], place = new Map(order.map((v, i) => [v, i])); kit.material = m; kit.smoothSurface(order.map(i => set(vertices[i])), new Uint16Array(own.map(i => place.get(i)!))); }
  }
};
