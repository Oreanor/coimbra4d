import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import { pillarBox } from './comercioSquare.ts';

// Pillar boxes of the post as they stand today: red ones of the old pattern, and a blue one for the quick mail beside the red by the Arco da Traição. Places © OpenStreetMap contributors,
// ODbL (25.12.2026), and the street panoramas of April 2014 and September 2026. Their form is that of the box of Praça do Comércio (comercioSquare.ts).
// Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md. No writing is drawn on them. Three more boxes are on the map (-281,-181; -521,26; -149,16), of a form not seen.

/** Each: where it stands in the town, its colour, and which way its slot looks. */
export const POST_BOXES: Record<string, readonly { at: P; colour: 'limeScarlet' | 'cobalt'; front: P }[]> = {
  'post-box-almedina': [{ at: [-280.5, 18.7], colour: 'limeScarlet', front: [-1, 0] }],
  'post-boxes-arco-da-traicao': [{ at: [256, 190.4], colour: 'limeScarlet', front: [0.7, 0.714] }, { at: [255.2, 189.7], colour: 'cobalt', front: [0.7, 0.714] }],
};
const postBoxes: Builder = (kit, it, ground, detail) => {
  // (the monument is turned by 180°: so its own x and z run as those of the town)
  for (const { at: [x, z], colour, front } of POST_BOXES[it.id] ?? []) { const X = x - it.at[0], Z = z - it.at[1]; pillarBox(kit, [X, Z], ground(X, Z) + 0.1, detail, colour, front); }
};
export const POST_BOX_KINDS: Record<string, Builder> = { postBoxes };
