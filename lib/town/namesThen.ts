import type { Lang } from '../../src/i18n/messages.ts';
import type { Trust } from '../coimbra.ts';

/**
 * What a place was called in its own time, till the year from which it needs another name: a cathedral is the old one only once there is a new one.
 * (With `from`: what it is called from that year on, where the building stays the same and only its use is new.)
 * The plate over it says this; what is told of it goes by the name it has today (placeTexts.ts).
 */
const THEN: Record<string, { from?: number; until: number; name: Record<Lang, string> }> = {
  'bishops-palace-old': { until: Infinity, name: { en: 'Bishop’s palace', pt: 'Paço Episcopal', ru: 'Дворец епископа' } },
  'sao-joao-first': { until: Infinity, name: { en: 'São João', pt: 'Igreja de São João', ru: 'Сан-Жуан' } },
  'sao-salvador-first': { until: Infinity, name: { en: 'São Salvador', pt: 'Igreja de São Salvador', ru: 'Сан-Салвадор' } },
  'sao-bartolomeu-first': { until: Infinity, name: { en: 'São Bartolomeu', pt: 'Igreja de São Bartolomeu', ru: 'Сан-Бартоломеу' } },
  'santa-cruz-bells-jewry': { until: Infinity, name: { en: 'Bell tower of Santa Cruz', pt: 'Torre dos sinos de Santa Cruz', ru: 'Колокольня Санта-Круш' } },
  'santa-cruz-tower-first': { until: Infinity, name: { en: 'Tower of Santa Cruz', pt: 'Torre de Santa Cruz', ru: 'Башня Санта-Круш' } },
  'sao-jose-first': { until: Infinity, name: { en: 'São José', pt: 'Igreja de São José', ru: 'Сан-Жозе' } },
  'se-nova': { until: 1772, name: { en: 'Church of the Jesuits', pt: 'Igreja dos Jesuítas', ru: 'Церковь иезуитов' } },
  // the see moved to the church of the Jesuits in 1772
  'se-velha': { until: 1772, name: { en: 'Cathedral', pt: 'Sé', ru: 'Собор' } },
  'sao-bartolomeu-old': { until: Infinity, name: { en: 'São Bartolomeu', pt: 'Igreja de São Bartolomeu', ru: 'Сан-Бартоломеу' } },
  // the new church on the Rua da Sofia side was begun in 1710
  'old-santa-justa': { until: 1710, name: { en: 'Santa Justa', pt: 'Igreja de Santa Justa', ru: 'Санта-Жушта' } },
  'santa-ana-velha': { until: Infinity, name: { en: 'Convent of Sant’Ana', pt: 'Convento de Sant’Ana', ru: 'Монастырь Сантана' } },
  // the friars moved to the Rua da Sofia from 1546 on
  'old-sao-domingos-church': { until: 1546, name: { en: 'Convent of São Domingos', pt: 'Convento de São Domingos', ru: 'Монастырь Сан-Домингуш' } },
  // the nuns went up to the new convent in 1677
  'santa-clara-velha': { until: 1677, name: { en: 'Convent of Santa Clara', pt: 'Convento de Santa Clara', ru: 'Монастырь Санта-Клара' } },
  // the bishop was put out in February 1912, the museum opened in it in October 1913
  'bishops-palace': { from: 1913, until: Infinity, name: { en: 'Machado de Castro Museum', pt: 'Museu Machado de Castro', ru: 'Музей Машаду де Каштру' } },
  // Anto is the poet António Nobre, who had a room in it in October 1890
  'anto': { until: 1890, name: { en: 'Tower of the Prior of Ameal', pt: 'Torre do Prior do Ameal', ru: 'Башня приора Амеала' } },
};
export const nameThen = (id: string, year: number) => { const it = THEN[id]; return it && year >= (it.from ?? -Infinity) && year < it.until ? it.name : undefined; };

/** How sure the river's banks are: from the surveys of 1873 on they are known, before that worked out from the levels on record since 1513, and guessed before those. */
export const riverTrust = (year: number): Trust => year >= 1873 ? 'known' : year >= 1500 ? 'restored' : 'guess';

/** One building, two entries: the king's palace stood inside the walls of the alcazaba and is its later state. Where the one has a plate, the other needs none. */
const UNDER: Record<string, readonly string[]> = { alcacova: ['royal-palace-first', 'royal-palace'] };
/** Does the plate of `id` give way, when all of `there` have theirs? */
export const givesWay = (id: string, there: ReadonlySet<string>) => UNDER[id]?.some((it) => there.has(it)) ?? false;
