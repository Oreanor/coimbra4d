import type { Vector3 } from 'three';
import type { MeshKit } from '../build.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';

// The passage between the long house (№625, longHouse2026.ts) and Hotel Avenida: level and paved for the whole length of the end wall, shut by the wall that holds the garden behind, a low shed under tiles at its foot.
// Level by the laser of 2024 (22.4 to 22.5 m over the sea; the garden 33.7 to 34.6), the wall and the shed by the street view UxNEznIbYGkM9cUQ3pCiuA of June 2026, good to 0.3 m.
// The points of the relief, 7.3 m apart, make one slope of it, up to 9 m over the paving: the land is left out here. GUESSED: the right end of the shed (a net hides it), and that it all was so in 1960.
// Dossier: sites/coimbra-timeline/dossiers/today/long-house-1330/README.md. `u` along the end wall from the street, `v` out from it, m.
const FROM: P = [-260.3, 271.6], TO: P = [-251.6, 256.1], LONG = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), E: P = [(TO[0] - FROM[0]) / LONG, (TO[1] - FROM[1]) / LONG];
export const passageAt = (u: number, v: number): P => [FROM[0] + E[0] * u - E[1] * v, FROM[1] + E[1] * u + E[0] * v];
/** The long house was rebuilt after 1954. */
export const PASSAGE = { from: 1955, /** it opens on the slant, from the corner of the house to that of the hotel, which stands so far before it */ slant: 5.68, /** before the edge of Couraça da Estrela, which lies behind this wall */ back: 17.2, wide: 4.8, level: 22.47, /** the top of the wall at the house and at the hotel */ top: [34.55, 35.3], thick: .5 } as const;
export const SHED = { u: 14.5, v: [.62, 4.7], eave: 24.78, ridge: 25.32 } as const;
const mouth = (v: number) => -PASSAGE.slant * v / PASSAGE.wide;
const box = (u0: number, v0: number, u1: number, v1: number, far = u0): GroundCut['ring'] => [passageAt(u0, v0), passageAt(u1, v0), passageAt(u1, v1), passageAt(far, v1)];
/** A hand inside the walls about it, so that no edge of a triangle of the land comes through them. */
export const passageCuts: readonly GroundCut[] = [{ from: PASSAGE.from, to: Infinity, above: 22.2, ring: box(0, -.3, PASSAGE.back + .3, PASSAGE.wide + .5, mouth(PASSAGE.wide)) }];
export const passageFloor = () => ({ ring: [...box(.1, 0, PASSAGE.back, PASSAGE.wide, mouth(PASSAGE.wide))], height: PASSAGE.level });
export const passageSolids = () => [
  { ring: [...box(PASSAGE.back, 0, PASSAGE.back + PASSAGE.thick, PASSAGE.wide)], low: 21, high: PASSAGE.top[1] },
  { ring: [...box(SHED.u, SHED.v[0], PASSAGE.back, SHED.v[1])], low: 21, high: SHED.ridge },
];
/** The paving: as high as the land at its mouth, two metres in at its own level. `at`: a place of the passage and its height over the sea in the axes of the kit; `land`: how high the land is there. */
export function passagePaving(kit: MeshKit, at: (u: number, v: number, y: number) => Vector3, land: (u: number, v: number) => number, detail: number) {
  const { back, wide, level } = PASSAGE, n = detail ? 2 : 5, from = (v: number) => mouth(v) - .2, edge = (v: number) => Math.max(level, land(from(v), v) + .05), up = at(0, 0, 1).sub(at(0, 0, 0)), out = at(-1, 0, 0).sub(at(0, 0, 0));
  kit.material = 'setts';
  for (let i = 0; i < n; i++) {
    const [a, b] = [wide * i / n, wide * (i + 1) / n];
    kit.quad(at(from(a), a, edge(a)), at(from(a) + 2.2, a, level), at(from(b) + 2.2, b, level), at(from(b), b, edge(b)), up); kit.quad(at(from(a) + 2.2, a, level), at(2, a, level), at(2, b, level), at(from(b) + 2.2, b, level), up);
    kit.quad(at(from(a), a, edge(a) - .9), at(from(b), b, edge(b) - .9), at(from(b), b, edge(b)), at(from(a), a, edge(a)), out);
  }
  kit.quad(at(2, 0, level), at(back, 0, level), at(back, wide, level), at(2, wide, level), up);
}
