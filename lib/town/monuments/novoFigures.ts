import type { Builder } from '../build.ts';
import { mould } from './bronze.ts';
import { v3 } from './medievalKit.ts';
import { novoCast } from './novoCast.ts';
import { novoGroups } from './novoSites.ts';

const moulds: Record<string, ReturnType<typeof mould>> = {};
/** novoFigures: one saint of Colégio Novo or its arch, in the frame of its host; at hand only, the host draws its mass for the distance. */
export const novoFigures: Builder = (kit, it, _land, detail) => {
  if (detail) return;
  const { cast, feet: [x, y, z], turn, size } = novoGroups[it.id], { vertices, indices } = moulds[cast] ??= mould(novoCast[cast]), c = Math.cos(turn * Math.PI / 180) * size, s = Math.sin(turn * Math.PI / 180) * size;
  kit.material = 'carvedAncaPale'; kit.smoothSurface(vertices.map(v => v3(x + v.x * c + v.z * s, y + v.y * size, z - v.x * s + v.z * c)), indices);
};
