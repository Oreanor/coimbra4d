import type { Street } from '../../lib/town/city.ts';
import { isPortela } from '../../lib/town/monuments/portela.ts';
import { isViaduct } from '../../lib/town/monuments/viaduct.ts';
import { pathOf } from '../../lib/town/walls.ts';

/** Match the original archive identifiers and dates only in Coimbra snapshots. */
export function coimbraBridge({ id, from, line }: Pick<Street, 'id' | 'from' | 'line'>) {
  if (isViaduct(id)) return 'viaduct';
  if (isPortela(id)) return 'portela';
  if (/a[cç]ude|weir/i.test(id)) return 'acude';
  if (/pedro|ines|inês/i.test(id)) return 'pedroInes';
  if (/rainha|europa|isabel/i.test(id)) return 'rainha';
  if (pathOf(line).length < 110 || from >= 1970) return 'small';
  if (from < 1000) return 'roman';
  if (from < 1400) return 'afonsine';
  if (from < 1800) return 'manueline';
  if (from < 1920) return 'iron';
  return 'santaClara';
}
