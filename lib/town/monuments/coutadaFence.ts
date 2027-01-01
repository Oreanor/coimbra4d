import * as THREE from 'three';
import type { Builder } from '../build.ts';

// The wall of grey blocks along the upper bend of Rua Coelho da Rocha, from the corner of nº 110 over the yard of house 8317, with a dark green gate in it.
// Off the street panorama of June 2026 at 40.2061983, -8.4389464, looking 80°: its line, its heights and the place of the gate. Its date is not known.
// It stands on the land as drawn, which lies here 2 to 3 m under the laser of 2024 (ticket 1289): once that is put right the wall goes up with it.
// Dossier: sites/coimbra-timeline/dossiers/today/rua-da-coutada/README.md.

/** Ends of the line, metres from the forum: the corner of nº 110 and the last block. */
export const FENCE_LINE = [[-1120.4, 315.8], [-1120.6, 323.8]] as const;
/** Lengths of the wall, m from the corner of the house: from, to, the height at each end. */
export const FENCE_RUNS: readonly (readonly [number, number, number, number])[] = [[0, 3.25, 1.5, 1.3], [4.15, 8, 1.1, .8]];
export const FENCE_GATE: readonly [number, number] = [3.25, 4.15];

/** Its turn is 180, so that its frame is that of the town moved to `at`. */
const coutadaFence: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, [[ax, az], [bx, bz]] = FENCE_LINE, l = Math.hypot(bx - ax, bz - az), t = [(bx - ax) / l, (bz - az) / l];
  const place = (s: number, o: number) => [ax + t[0] * s + t[1] * o - x0, az + t[1] * s - t[0] * o - z0] as const;
  const land = (s: number) => { const [x, z] = place(s, 0); return ground(x, z); };
  /** An upright strip over the land, its head falling evenly between the ends. */
  const strip = (a: number, b: number, ha: number, hb: number, half: number, low: number) => {
    const n = Math.max(1, Math.round((b - a) / (detail ? 2 : 1)));
    for (let i = 0; i < n; i++) {
      const [s, e] = [a + (b - a) * i / n, a + (b - a) * (i + 1) / n];
      const end = (s: number) => { const y = land(s), h = ha + (hb - ha) * (s - a) / (b - a); return [[-half, low], [half, low], [half, h], [-half, h]].map(([o, v]) => { const [x, z] = place(s, o); return new THREE.Vector3(x, y + v, z); }); };
      kit.loft(end(s), end(e), [i === 0, i === n - 1]);
    }
  };
  kit.material = 'mosaicGrey';
  for (const [a, b, ha, hb] of FENCE_RUNS) strip(a, b, ha, hb, .1, -.5);
  const [g, h] = FENCE_GATE; strip(h, h + .22, 1.4, 1.4, .13, -.5);
  if (!detail) { kit.material = 'sheetGrey'; for (const k of [.2, .42, .64]) strip(h + .22, 8, k, k + .015, .104, k - .005); }
  // sheet below, bars over it
  kit.material = 'doorGreen'; strip(g + .02, h - .02, .85, .85, .03, .06);
  if (detail === 2) return;
  strip(g + .02, h - .02, 1.32, 1.32, .02, 1.28);
  for (let k = 0; k < 7; k++) { const s = g + .04 + k * .13; strip(s, s + .025, 1.3, 1.3, .012, .85); }
};
export const COUTADA_FENCE_KINDS: Record<string, Builder> = { coutadaFence };
