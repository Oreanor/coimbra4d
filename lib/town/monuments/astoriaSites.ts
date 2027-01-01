import type { Town } from '../city.ts';
import { GENIUS } from './astoria.ts';

/** The winged bronze before the dome of the Hotel Astoria, gone by 2002 as R. Anacleto supposes. See dossiers/astoria-genius.md. */
export function astoriaSites(town: Town) {
  const host = town.monuments.find(it => it.kind === 'astoria');
  if (host && town.year < GENIUS.until) town.monuments.push({
    id: 'astoria-genius', kind: 'astoriaGenius', site: host.site, from: host.from, to: GENIUS.until, model: 'fine', trust: 'restored', floor: host.floor, floorFrom: host.id,
    at: [...host.at], turn: host.turn, size: [...host.size], look: { pad: false, open: true },
    source: 'Carved after photographs of 1925-1958 (portugal-269, portugal-125, portugal-905); the small forms after Alberto Nunes\'s Genius of Independence of 1886 in Lisbon, which it repeats, see dossiers/astoria-genius.md',
  });
}
