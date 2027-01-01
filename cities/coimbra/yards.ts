import type { House } from '../../lib/town/city.ts';

/** Great houses that had grounds of their own; a church, a palace or a school stands in the open. */
const GROUNDS = /^(college|loios|saoBento|colegioNovo|inquisition|artesCollege|jeronimoHouse|jeronimoDormitory|monastery|celas|santaClaraVelha|santaClaraNova|santaAna|santaCruz|saoFrancisco|bishopsPalace|romanDomus|hospital|plainRange|donasConvent|queensPalace|queensHospice|santaClaraVelhaSmall)$/;

/** How the yards of a year are kept: the share of them that is paved, those with a garden behind, and what of these is vines or, today, lawn. */
export function habitsOf(year: number) {
  if (year < 500) return { paved: 0.4, garden: 0.5, vines: 0.2, lawn: 0 };
  if (year < 1400) return { paved: 0.03, garden: 0.55, vines: 0.25, lawn: 0 };
  if (year < 1600) return { paved: 0.05, garden: 0.6, vines: 0.25, lawn: 0 };
  if (year < 1850) return { paved: 0.14, garden: 0.62, vines: 0.25, lawn: 0 };
  if (year < 1920) return { paved: 0.4, garden: 0.6, vines: 0.2, lawn: 0.04 };
  if (year <= 1960) return { paved: 0.55, garden: 0.55, vines: 0.12, lawn: 0.15 };
  return { paved: 0.9, garden: 0.34, vines: 0.06, lawn: 0.6 };
}

export function coimbraYards(year: number) {
  const habit = { ...habitsOf(year), fallow: .14, laid: year >= 1950 };
  return {
    habit,
    gardenShare(h: House, apart: boolean) {
      const farm = h.kind === 'farm';
      if (habit.laid && !farm && !(h.kind === 'house' && h.floors <= 2)) return 0;
      return habit.garden * (apart || farm ? 1.2 : 1);
    },
    pavingShare: (farm: boolean) => habit.paved * (farm ? .3 : 1),
    surveyed: year === 2026,
    hasGrounds: (kind: string) => GROUNDS.test(kind),
    isClose: (id: string) => id.startsWith('cerca'),
  };
}
