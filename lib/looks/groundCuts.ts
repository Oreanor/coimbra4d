import * as THREE from 'three';
import { court13Cuts } from '../town/couracaLevels.ts';
import { correiosCuts } from '../town/correiosLevels.ts';
import { cutEdges, type GroundCut } from '../town/groundCut.ts';
import { collegeCuts } from '../town/monuments/collegeLevels.ts';
import { cruzCuts } from '../town/monuments/cruzLevels.ts';
import { rampCuts } from '../town/monuments/riverRamp.ts';
import { riverQuayCuts } from '../town/monuments/riverQuay.ts';
import { riverDeckCuts } from '../town/monuments/riverPavilions.ts';
import { quayCuts } from '../town/monuments/stationQuay.ts';
import { bentoCuts } from '../town/monuments/bentoChapel.ts';

// The ground is left out inside some courts, cloisters and stairs (lib/town/groundCut.ts). The outlines
// of the year on show go to the shader as numbers. Written out in its code they were 59 branches with a
// `discard` each, and the driver took ten seconds longer to build the program of the land.

export const groundCuts: readonly GroundCut[] = [...cruzCuts, ...collegeCuts, ...court13Cuts, ...correiosCuts, ...rampCuts, ...riverQuayCuts, ...riverDeckCuts, ...quayCuts, ...bentoCuts];
export const cutsOf = (year: number) => groundCuts.filter(({ from, to }) => year >= from && year < to);

/** The snapshots before it have none, and one shader without this code. */
export const firstCut = Math.min(...groundCuts.map((cut) => cut.from));
const MOST = Math.max(...groundCuts.map((cut) => cutsOf(cut.from).length));

export const cutUniforms = () => ({
  uCutCount: { value: 0 },
  /** the middle of all of them and how far they reach from it, metres from the forum */
  uCutsIn: { value: new THREE.Vector4() },
  /** three to a cut: middle and lowest height, then a and b of the four edges */
  uCuts: { value: Array.from({ length: MOST * 3 }, () => new THREE.Vector4()) },
});

export function layCuts({ uCutCount, uCutsIn, uCuts }: ReturnType<typeof cutUniforms>, year: number) {
  const cuts = cutsOf(year), all = cuts.flatMap((cut) => cut.ring);
  uCutCount.value = cuts.length;
  cuts.forEach((cut, i) => {
    const { x, z, edges } = cutEdges(cut), [a, b] = [0, 1].map((k) => edges.map((edge) => edge[k]));
    uCuts.value[i * 3].set(x, z, cut.above, 0);
    uCuts.value[i * 3 + 1].fromArray(a);
    uCuts.value[i * 3 + 2].fromArray(b);
  });
  const span = (k: 0 | 1) => { const v = all.map((p) => p[k]), low = Math.min(...v), high = Math.max(...v); return [(low + high) / 2, (high - low) / 2]; };
  if (all.length) { const [x, wide] = span(0), [z, deep] = span(1); uCutsIn.value.set(x, z, wide, deep); }
}

export const CUTS_HEAD = /* glsl */ `
  uniform int uCutCount;
  uniform vec4 uCutsIn;
  uniform vec4 uCuts[${MOST * 3}];
  bool leftOut(vec2 town, float height) {
    if (any(greaterThan(abs(town - uCutsIn.xy), uCutsIn.zw))) return false;
    bool gone = false;
    for (int i = 0; i < uCutCount; i++) {
      vec4 middle = uCuts[i * 3];
      if (height < middle.z) continue;
      vec2 off = town - middle.xy;
      if (all(lessThan(uCuts[i * 3 + 1] * off.x + uCuts[i * 3 + 2] * off.y, vec4(1.0)))) { gone = true; break; }
    }
    return gone;
  }
`;
