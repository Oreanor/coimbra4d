import * as THREE from 'three';
import { almeidaCuts } from '../town/almeidaYard.ts';
import { almedinaCuts } from '../town/monuments/almedinaTerrace.ts';
import { beiraCuts } from '../town/beiraRoad.ts';
import { bellCuts } from '../town/bellYard.ts';
import { castilhoCuts } from '../town/castilhoYard.ts';
import { coelhoCuts } from '../town/coelhoYard.ts';
import { coutadaCuts } from '../town/coutadaYard.ts';
import { court13Cuts } from '../town/couracaLevels.ts';
import { correiosCuts } from '../town/correiosLevels.ts';
import { cutEdges, type GroundCut } from '../town/groundCut.ts';
import { gableCuts } from '../town/gableYard.ts';
import { junqueiroCuts } from '../town/junqueiroYard.ts';
import { milagreCuts } from '../town/milagreYards.ts';
import { gulbenkianCuts } from '../town/gulbenkianYard.ts';
import { planchardCuts } from '../town/planchardYard.ts';
import { augustoCuts } from '../town/augustoYard.ts';
import { mendesCuts } from '../town/mendesYard.ts';
import { augustoStreetCuts } from '../town/augustoStreetYard.ts';
import { collegeCuts } from '../town/monuments/collegeLevels.ts';
import { cruzCuts } from '../town/monuments/cruzLevels.ts';
import { passageCuts } from '../town/monuments/longHousePassage.ts';
import { navarroCuts } from '../town/navarroWalk.ts';
import { wedgeCuts } from '../town/monuments/portagem1934.ts';
import { rampCuts } from '../town/monuments/riverRamp.ts';
import { riverQuayCuts } from '../town/monuments/riverQuay.ts';
import { marketCuts } from '../town/monuments/marketYard.ts';
import { quay1955Cuts } from '../town/monuments/quay1955.ts';
import { bridgeHeadCuts, bridgeWayCuts } from '../town/monuments/santaClaraHeads.ts';
import { regrasCuts } from '../town/monuments/regrasAvenue.ts';
import { riverDeckCuts } from '../town/monuments/riverPavilions.ts';
import { quayCuts } from '../town/monuments/stationQuay.ts';
import { montarroioStepsCuts } from '../town/monuments/montarroioStepsPlan.ts';
import { bentoCuts } from '../town/monuments/bentoChapel.ts';
import { reservoirCuts } from '../town/monuments/botanicReservoir.ts';
import { claraCuts } from '../town/monuments/claraVelha1960.ts';
import { velhaCuts } from '../town/monuments/velhaTerrace.ts';

// The ground is left out inside some courts, cloisters and stairs (lib/town/groundCut.ts). The outlines
// of the year on show go to the shader as numbers. Written out in its code they were 59 branches with a
// `discard` each, and the driver took ten seconds longer to build the program of the land. They lie in a
// small texture, a row to an outline: as plain uniforms the 55 of 2026 took 165 vectors of the 224 a card
// need have for everything. (Not in a uniform block: the maps of two years share the program of the land, and
// three.js leaves a program with the first block it was given: the ground would be cut as in the other year.)

export const groundCuts: readonly GroundCut[] = [...beiraCuts, ...bellCuts, ...montarroioStepsCuts, ...cruzCuts, ...velhaCuts, ...claraCuts, ...collegeCuts, ...court13Cuts, ...correiosCuts, ...rampCuts, ...wedgeCuts, ...passageCuts, ...navarroCuts, ...riverQuayCuts, ...quay1955Cuts, ...bridgeHeadCuts, ...bridgeWayCuts, ...marketCuts, ...riverDeckCuts, ...quayCuts, ...bentoCuts, ...reservoirCuts, ...milagreCuts, ...regrasCuts, ...gableCuts, ...coelhoCuts, ...planchardCuts, ...augustoCuts, ...mendesCuts, ...augustoStreetCuts, ...gulbenkianCuts, ...almeidaCuts, ...almedinaCuts, ...coutadaCuts, ...castilhoCuts, ...junqueiroCuts];
export const cutsOf = (year: number) => groundCuts.filter(({ from, to }) => year >= from && year < to);

/** The snapshots before it have none, and one shader without this code. */
export const firstCut = Math.min(...groundCuts.map((cut) => cut.from));
const MOST = Math.max(...groundCuts.map((cut) => cutsOf(cut.from).length));

const rows = () => {
  const texture = new THREE.DataTexture(new Float32Array(MOST * 3 * 4), 3, MOST, THREE.RGBAFormat, THREE.FloatType);
  texture.name = 'ground cuts';
  return texture;
};
export const cutUniforms = () => ({
  uCutCount: { value: 0 },
  /** the middle of all of them and how far they reach from it, metres from the forum */
  uCutsIn: { value: new THREE.Vector4() },
  /** three to a cut: middle and lowest height, then a and b of the four edges */
  uCuts: { value: rows() },
});

export function layCuts({ uCutCount, uCutsIn, uCuts }: ReturnType<typeof cutUniforms>, year: number) {
  const cuts = cutsOf(year), all = cuts.flatMap((cut) => cut.ring);
  uCutCount.value = cuts.length;
  cuts.forEach((cut, i) => {
    const { x, z, edges } = cutEdges(cut), [a, b] = [0, 1].map((k) => edges.map((edge) => edge[k]));
    uCuts.value.image.data.set([x, z, cut.above, 0, ...a, ...b], i * 12);
  });
  uCuts.value.needsUpdate = true;
  const span = (k: 0 | 1) => { const v = all.map((p) => p[k]), low = Math.min(...v), high = Math.max(...v); return [(low + high) / 2, (high - low) / 2]; };
  if (all.length) { const [x, wide] = span(0), [z, deep] = span(1); uCutsIn.value.set(x, z, wide, deep); }
}

export const CUTS_HEAD = /* glsl */ `
  uniform int uCutCount;
  uniform vec4 uCutsIn;
  uniform highp sampler2D uCuts;
  bool leftOut(vec2 town, float height) {
    if (any(greaterThan(abs(town - uCutsIn.xy), uCutsIn.zw))) return false;
    bool gone = false;
    for (int i = 0; i < uCutCount; i++) {
      vec4 middle = texelFetch(uCuts, ivec2(0, i), 0);
      if (height < middle.z) continue;
      vec2 off = town - middle.xy;
      if (all(lessThan(texelFetch(uCuts, ivec2(1, i), 0) * off.x + texelFetch(uCuts, ivec2(2, i), 0) * off.y, vec4(1.0)))) { gone = true; break; }
    }
    return gone;
  }
`;
