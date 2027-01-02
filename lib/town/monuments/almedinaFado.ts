import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';
import { almedinaFado as cast } from './almedinaFadoCast.ts';
import { terraceTop } from './almedinaTerrace.ts';
import { bronze } from './bronze.ts';

// "Almedina", the monument to fado by Celestino Alves André, 2013, behind the Arco de Almedina: a woman who is a Portuguese guitar. The figure is scripts/town/almedina-fado.py.
// Place, size and sources: dossiers/today/arco-de-almedina/fado-1371.md.
/** From the middle of the train on the ground to the foot of the neck of the guitar, metres; how high she stands. */
export const FADO = { right: -0.17, back: -0.045, high: 2.51 } as const;
const PARTS = [[bronze(cast.warm), 'bronzeWarm'], [bronze(cast.worn), 'bronzeWorn'], [bronze(cast.dark), 'bronze'], [bronze(cast.green), 'bronzePatina']] as const;

export const almedinaFado: Builder = (kit: MeshKit, m, _ground, detail) => {
  const foot = v3(FADO.right, terraceTop(1.88), -m.size[1] / 2 + FADO.back); // on the terrace, not on the slope of the relief under it
  for (const [draw, metal] of PARTS) draw(kit, foot, detail, metal);
  if (detail) return;
  // the twelve strings of a Portuguese guitar lie in six pairs on the neck
  kit.material = 'bronze';
  for (let i = 0; i < 6; i++) { const x = foot.x + (i - 2.5) * 0.0125; kit.box(x, foot.z + 0.0925, foot.y + 1.478, foot.y + 2.05, 0.0021, 0.0017); }
};
