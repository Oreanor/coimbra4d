import type { Builder } from '../build.ts';
import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { mould } from './bronze.ts';
import { flameUrn } from './flameUrn.ts';
import { viaLatinaCast } from './viaLatinaCast.ts';
import { GATE, PORTICO } from './viaLatinaSites.ts';

/** The sill of the gate on the stair, over the ground of the lane before it. */
export const gateSill = (lane: number) => Math.min(-3, Math.max(-8.5, lane)) + 1.5;
export const GATE_TOP = 5.33; // of the pedestal over the sill
export const APEX = { y: 15.88, z: -.02, scale: 1.06 };
/** Four burning urns behind the raking cornice, by Bonney's view of 1940: along the front and up. */
export const URNS = { at: [[-5.82, 12.5], [-1.9, 14.51], [1.9, 14.51], [5.82, 12.5]] as const, z: -.32 };

const moulds: Record<string, ReturnType<typeof mould>> = {};
/** One cast, turned over for the pieces that stand on either side of the middle. */
function put(kit: MeshKit, name: string, origin: V3, scale = 1) {
  const { vertices, indices } = moulds[name] ??= mould(viaLatinaCast[name]);
  for (const s of name.endsWith('-side') ? [1, -1] : [1]) {
    const p = vertices.map(v => v3(origin.x + s * scale * v.x, origin.y + scale * v.y, origin.z + scale * v.z));
    kit.smoothSurface(p, s > 0 ? indices : indices.map((_, i) => indices[i % 3 === 0 ? i : i % 3 === 1 ? i + 1 : i - 1]));
  }
}

/** viaLatinaMarble: the group of the king, the arms in the gable, Wisdom twice, and the urns of the gable. */
export const viaLatinaMarble: Builder = (kit, it, land, detail) => {
  if (detail) return;
  if (it.id === 'via-latina-urns') { kit.material = 'carvedKerb'; for (const [x, y] of URNS.at) flameUrn(kit, x, URNS.z, y, detail); return; }
  kit.material = 'marble';
  if (it.id === 'minerva-wisdom') { put(kit, 'minerva', v3(0, gateSill(land(0, GATE.fan)) + GATE_TOP + .09, -.2)); return; }
  if (it.id === 'via-latina-wisdom') { put(kit, 'wisdom', v3(0, APEX.y, APEX.z), APEX.scale); return; }
  const name = it.id.replace('via-latina-', ''), high = name === 'arms' || name === 'scrolls';
  // The casts are measured from the deck and a plane three metres behind the front of the portico, those of the gable
  // from 8.7 m over the deck and the front itself.
  const origin = high ? v3(0, PORTICO.deck + 8.7, 0) : v3(0, PORTICO.deck, -3 - PORTICO.back);
  for (const part of [name, name + '-side']) if (viaLatinaCast[part]) put(kit, part, origin);
};
