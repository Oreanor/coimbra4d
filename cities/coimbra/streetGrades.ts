import type { Street } from '../../lib/town/city.ts';
import { clamp } from '../../lib/town/walls.ts';

// DGT ground returns through the trees on Calçada Martim de Freitas. Metres
// above sea level every 10 m along the centre, interpolating the gaps from
// the opposite kerb. The last station is on the approach to the roundabout.
export const freitas = { id: 'calcada-martim-de-freitas', step: 10, heights: [97.69, 97.19, 96.46, 95.64, 94.78, 93.79, 92.86, 91.94, 91.06, 90.26, 89.27, 88.37, 87.57, 86.58, 85.79, 85.08, 84.68, 84.48, 84.4, 84.39, 84.38, 84.34, 84.33, 84.46, 84.57] } as const;

// On the shoulder of the upper town the old lanes are cut into a bank.
// The light paving follows it. A transverse levelling fill at the clipped
// end of a lane creates a false riser across the adjoining street.
export const hillLane = (way: Street) =>
  (way.kind === 'lane' || way.kind === 'street') &&
  (/^(rua-|travessa-|beco-|largo-|caminho-|couraca-|palacios-|arco-|roman-|decumanus-|mantas-)/.test(way.id) ||
    (way.id === 'cardo-maximus' && way.line.some(([x,z])=>x>20 && z<0))) &&
  way.line.some(([x,z]) => x > -282 && x < 280 && z > -175 && z < 317);

// Short transition to the grades of the roads below the walls.
function hillWeight(x: number, z: number) {
  return clamp(Math.min(x+281, 282-x, z+175, 318-z, z+.6*x+305,
    z-.51*x+199, 384-z-.79*x, 336-z+.35*x) / 12, 0, 1);
}

// Allowed offsets above the bank, in metres. A weight of zero leaves
// the normal hill treatment in place except on the Entre-Muros approach.
type Bed = { low: number; high: number; weight?: (x: number, z: number) => number; exclusive?: boolean };
function bedOf(way: Street): Bed | undefined {
  const { id } = way;
  // Follow the crossfall along the entire exposed retaining wall.
  if (id.startsWith('couraca-de-lisboa')) return { low: 0, high: .03 };
  // São Marcos, lower Colégio Novo junction and Quinchorro steps.
  if (id.startsWith('rua-do-colegio-novo') || id === 'acesso-porta-nova') {
    return { low: 0, high: .03, weight: (x, z) => {
      const distance = id === 'acesso-porta-nova' ? Math.hypot(x+46.7,z+173.3) :
        Math.min(Math.hypot(x+169,z+112)-7,Math.hypot(x+138.3,z+175.4),Math.hypot(x+180,z+83));
      return clamp((16-distance)/10,0,1);
    } };
  }
  // The earthen descent meets the low edge of Rua da Alegria.
  if (id === 'couraca-water-path' || id === 'rua-da-alegria-1517')
    return { low: 0, high: .025, weight: (x,z) => id === 'couraca-water-path' ? 1 : clamp((21-Math.hypot(x+133.5,z-328.1))/13,0,1) };
  // The observatory bank must not lift the road into the São Bento vault.
  if (id.startsWith('rua-do-arco-da-traicao-') && id !== 'rua-do-arco-da-traicao-2000')
    return { low: 0, high: .025, weight: (x,z) => clamp((10-Math.hypot(x-286.5,z-161.4))/6,0,1) };
  if (id.startsWith('quinta-entrada') || id === 'estrada-de-entre-muros' || /^estrada-de-entre-muros-(1600|1845)-alem$/.test(id))
    return { low: 0, high: .055, exclusive: true, weight: x => clamp((x-102)/12,0,1) };
  if (id === 'estrada-baixa-da-ribela') return { low: 0, high: .035 };
  // Up the slope east of Praça the smoothed road stood 0.3-0.6 m over the pavement
  // and hid the sills of thirteen houses. Laser 2024 and Street View agree with the land (ticket 602).
  if (id === 'rua-antero-de-quental') return { low: 0, high: .04, weight: x => clamp((x-425)/14,0,1) };
  // Different thresholds on the two sides of the old Calçada. Keep the
  // same bed on both sides of the Santiago steps, from Sansão to Portagem.
  if ((id === 'rua-visconde-da-luz-1210' || id === 'rua-ferreira-borges-1392') && way.room?.length)
    return { low: -.02, high: .04 };
}

/** How far from its middle a street takes its height off the land, m. About 1960 the roadway of the main street was narrowed for one track (paving.ts), yet the street stayed
 * where it was: its height is taken as of the older, broader roadway. */
export const gradeHalf = (way: Street, half: number) => /^rua-(ferreira-borges|visconde-da-luz)$/.test(way.id) && half < way.width / 2 ? Math.max(half, way.width / 2 - clamp(way.width * 0.19, 1.1, 3.4)) : half;

export function gradeRules(way: Street) {
  // Here the uphill edge of one lane crosses the low side of the next.
  // Limit the fill towards the open edge, using the narrowed street width.
  const cruz = way.kind === 'lane' && /^(rua-martins-de-carvalho|travessa-martins-de-carvalho|rua-do-corpo-de-deus|rua-de-montarroio|travessa-de-montarroio|rua-pedro-da-rocha|rua-do-colegio-novo|caminho-da-ribela|caminho-da-runa|caminho-de-montarroio|rua-da-porta-nova)/.test(way.id);
  // The earlier single-file track has no paved junction to Travessa.
  const fork = (way.id.startsWith('rua-martins-de-carvalho') && way.to !== 1530) || way.id === 'travessa-martins-de-carvalho';
  const hill = (!cruz || way.id === 'rua-da-porta-nova') && hillLane(way);
  const belcouce = way.id.startsWith('couraca-da-estrela');
  const apostolos = way.id.startsWith('couraca-dos-apostolos');
  const bento = way.id.startsWith('rua-de-sao-bento');
  // The gate and approaches extend past the edge of the hill polygon.
  const weight = (east: number, south: number) => Math.max(hillWeight(east, south),
    belcouce ? clamp((23-Math.hypot(east+255,south-240))/9,0,1) : 0,
    apostolos ? clamp((south+191)/12,0,1) : 0,
    bento ? clamp((42-Math.hypot(east-286,south-161))/12,0,1) : 0);
  const fade = (x: number, z: number) => clamp(Math.min(x+342,-102-x,z+326,-138-z)/12,0,1);
  return {
    fade: cruz ? fade : undefined,
    landing: fork ? { x: -174, z: -200, sampleZ: -197, rise: .27, dx: .19, dz: .08, radius: 12, blend: 7 } : undefined,
    // At the east exit the fill used to add a step on top of the marble kerb.
    exit: way.id === 'rua-visconde-da-luz' ? { length: 9, blend: 5, drop: .04 } : undefined,
    hill: hill ? weight : undefined,
    bed: bedOf(way),
  };
}
