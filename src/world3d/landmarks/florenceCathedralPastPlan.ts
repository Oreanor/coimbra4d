import { FLORENCE_CATHEDRAL_ENTRY, florenceSolids } from './florenceCathedralPlan.ts';
import type { PastLook } from './past.ts';
import type { Landmark } from './registry.ts';

/** Florence's cathedral in the summer of 1420, when the building of the dome began: in the frame of today's model. */
export const FLORENCE_1420: Landmark = {
  ...FLORENCE_CATHEDRAL_ENTRY, id: 'florence_cathedral@1420',
  sourceRefs: [
    'Walls, nave, tribunes, campanile and baptistery as today (see florence_cathedral)',
    'The dome begun on 7 August 1420 on a drum 13 m high whose top lies at 54-55 m, the lantern from 1446, the gallery on the drum 1512-1515: it.wikipedia.org/wiki/Cupola_del_Brunelleschi; the nave finished by 1380: en.wikipedia.org/wiki/Florence_Cathedral',
    'The old front of marble in its lower part only, taken down in 1587: en.wikipedia.org/wiki/Florence_Cathedral',
    'Guesses: how high the old marble front reached (17 m) and its pattern; the marble on the drum, perhaps later; the round tribunes at the drum taken as later than 1420; the third tribune shown finished; the timber walk, the crane\'s place and size (cranes of this kind are known from drawings after Brunelleschi\'s machines)',
  ],
  dimensionsMeters: [222.8, 89.8, 99.2], bounds: [-173.2, -5, -49.6, 49.6, 84.8, 49.6],
  collider: florenceSolids(true),
};

export const FLORENCE_CATHEDRAL_PAST: PastLook[] = [{ of: 'florence_cathedral', year: 1420, shows: [FLORENCE_1420] }];
