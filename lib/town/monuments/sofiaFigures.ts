import type { Builder } from '../build.ts';
import { mould } from './bronze.ts';
import { v3 } from './medievalKit.ts';
import { sofiaCast } from './sofiaCast.ts';
import { sofiaGroups } from './sofiaSites.ts';

const moulds: Record<string, ReturnType<typeof mould>> = {};
/** sofiaFigures: one statue of a church front in Rua da Sofia, in the frame of sofiaChurch; at hand only, the host draws its mass for the distance. */
export const sofiaFigures: Builder = (kit, it, _land, detail) => {
  if (detail) return;
  const { cast, feet: [x, y, z], size } = sofiaGroups[it.id], { vertices, indices } = moulds[cast] ??= mould(sofiaCast[cast]);
  kit.material = 'carvedNova'; kit.smoothSurface(vertices.map(v => v3(x + v.x * size, y + v.y * size, z + v.z * size)), indices);
};
