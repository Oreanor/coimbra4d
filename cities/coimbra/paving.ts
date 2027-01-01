import { inRing } from '../../src/geometry/planar.ts';
import type { Street, Town } from '../../lib/town/city.ts';
import type { Pattern, Paving } from '../../lib/town/paving.ts';
import { clamp, type Path } from '../../lib/town/walls.ts';
import { innerIn1960, isOf1960, paving1960, settsOf } from './roads1960.ts';

/** The main street under the wall: paved with stone long before the others (hence its old name, the Calçada), and since the end of the 20th century for walkers. */
const CALCADA = /^rua-(ferreira-borges|visconde-da-luz)(-\d+)?$/;
const RHOMBS: Pattern = { of: 'settsDark', line: 0.17, long: 1.9, across: 2, beside: 2 }, BANDS: Pattern = { of: 'paving', line: 0.5, long: 7, across: 1, beside: 0 };
/**
 * What is laid in the pale setts of the main street of today, by metres south of the forum (looked at in 2026 on panoramas of 2014 and 2018): small dark rhombs in Rua
 * Visconde da Luz and in the south of Rua Ferreira Borges, broad grey bands by the stairs of São Tiago and before the gate of Almedina, and between those two plain slabs.
 */
const inSetts = (z: number): Pattern | null => (z < -46 || z > 52 ? RHOMBS : z > -20 && z < 9 ? null : BANDS);
/** Local section before joining it to its neighbours. Width governs the
 * kerbs. For undocumented surfaces, age and traffic class are proxies. */
export function coimbraPaving({ kind, width, id = '', from }: Pick<Street, 'kind' | 'width'> & Partial<Pick<Street, 'id' | 'from'>>, year: number): Paving {
  const main = kind === 'street' || kind === 'road' || kind === 'bridge', side = clamp(width * 0.19, 1.1, 3.4);
  // The slabs vary a little in tone, but share one paving texture and
  // scale. Keep wall ashlar and gravel off individual stones.
  if (id === 'couraca-water-path') return { way: 'earth', middle: 'gravel', worn: 0.4 };
  if (year < 500) return kind === 'square' ? { way: 'paving' } : main || width >= 4 ? { way: 'paving', slabs: ['paving', 'slabPale', 'paving', 'slabWorn'], rims: width >= 4 } : { way: 'gravel' };
  // Some of the earlier paving might still have been usable. Its extent in the 7th century is unknown.
  if (year === 650 && (id.startsWith('decumanus-') || id === 'cardo-maximus' || kind === 'bridge'))
    return { way: 'paving', slabs: ['slabWorn', 'paving', 'slabWorn', 'slabPale'] };
  // Campos 2021, p. 613 n. 62: the new paved road to Portagem in 1392.
  // The size of the stones is unknown. Do not extend it to Rua de Coruche.
  if (year === 1395 && id === 'rua-ferreira-borges-1392') return { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  if (year < 1400) return kind === 'square' ? { way: 'earth' } : main ? { way: 'earth', middle: 'gravel', worn: 0.45 } : { way: 'earth' };
  if (year < 1850) return kind === 'square' ? { way: year < 1700 ? 'gravel' : 'cobbles' } : kind === 'road' ? { way: 'earth', middle: 'gravel', worn: 0.55 } : kind === 'lane' && year < 1550 ? { way: 'earth' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  // the railway to Lousã, and the red lanes of the Metrobus on its bed: no pavements
  if (/^linha-/.test(id)) return { way: 'gravel' };
  if (id.startsWith('metrobus-')) return { way: 'busAsphalt', lines: width >= 6 };
  if (id === 'praca-da-republica-hoje') return { way: 'setts' };
  // The climb to the Arco do Castelo (alta-102, 144, 280), and the walk from
  // Porta Férrea towards D. Dinis (Rua Larga panorama, June 2026).
  if ((year === 1934 && id === 'rua-de-sao-bento') || (year >= 1960 && id === 'rua-larga'))
    return { way: 'cobbles', side, walk: 'setts', kerb: 'stone' };
  if (id === 'largo-dom-dinis') return { way: 'setts' };
  // after the new bridge: asphalt up to the kerbs, which are in the model of the garden (portugal-719, 1958; delcampe-2279678815)
  if ((id === 'largo-da-portagem' && year >= 1954) || id === 'avenida-emidio-navarro-oeste-1954' || id === 'arcos-do-jardim-1959') return { way: 'asphalt' };
  // setts, never asphalt (data/cards/rua-ferreira-borges.json); today pale ones with a pattern
  if (CALCADA.test(id)) { if (year >= 1990) return { way: 'setts', side, walk: 'setts', kerb: 'settsDark', high: 0.02, pattern: inSetts }; if (year < 1920) return { way: 'cobbles', side, walk: 'paving', kerb: 'stone' }; if (year >= 1960) return { way: 'cobbles', side, walk: 'marble', kerb: 'stone' }; }
  if (isOf1960(year) && (kind === 'street' || kind === 'road' || kind === 'lane')) return paving1960({ kind, width, id, from }, side);
  if (year < 1920) return kind === 'square' ? { way: 'gravel' } : main && width >= 6 ? { way: 'gravel', side, walk: 'paving', kerb: 'stone' } : kind === 'road' ? { way: 'gravel' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  if (year < 1960) return kind === 'square' ? { way: 'cobbles' } : main && width >= 6 ? { way: kind === 'road' ? 'asphalt' : 'cobbles', side, walk: 'marble', kerb: 'stone' } : { way: 'cobbles' };
  // setts on the squares of the 1950s and 60s: gaps1-588 (8 de Maio), alta-414 (Comércio), commons-134 and makers-397 (República), gaps2-28 (Sé Velha); until when is a guess
  if (kind === 'square') return { way: year < 1980 ? 'cobbles' : 'marble' };
  if (main && width >= 5.5) return { way: 'asphalt', side, walk: 'marble', kerb: 'stone', lines: width >= 8 };
  return kind === 'road' || (kind === 'street' && (from ?? 0) >= 1945) ? { way: 'asphalt' } : { way: 'cobbles' };
}

const pedestrian = /^(passeio|escadas|cemiterio)-/;
const reserved = /^(linha-|metrobus-|rua-larga$|rua-de-sao-bento$)/;

export function coimbraSurfaces(year: number, quarters: Town['quarters']) {
  const core = (quarters ?? []).filter(q => q.kind === 'town' && q.id !== 'bairro-de-santa-cruz');
  const inner = isOf1960(year) ? (quarters ?? []).filter(innerIn1960) : [];
  const infer = (w: Street, paving: Paving) => !pedestrian.test(w.id) && !(w.id.startsWith('beco-') && w.width < 5.5)
    && !reserved.test(w.id) && !CALCADA.test(w.id)
    && !(year === 650 && paving.slabs);
  const narrows = (w: Street, other: Street) => year >= 1920 && Math.min(w.width, other.width) >= 5 ||
    year >= 1400 && year < 1550 && (w.kind === 'street' || other.kind === 'street');
  // A country road can run straight up to the paved town gate.
  // Its greater length says nothing about the street inside.
  const separate = (w: Street, other: Street) => year >= 1400 && year < 1920 && (w.kind === 'road') !== (other.kind === 'road');
  function apply(run: Street[], map: Map<Street, Paving>, courseOf: (w: Street) => Path) {
    // Sample by length, not by the number of vertices in a bend. Old
    // residential streets usually keep stone. New districts and through
    // traffic favour asphalt, including a short narrow neck without kerbs.
    if (isOf1960(year)) {
      // Only what came after 1945 is asked which quarter it lies in: in the old town it has setts like the rest, in the inner quarters if it was built up or is a lane.
      for (const w of run) {
        const p = map.get(w)!, unpaved = p.way === 'gravel' || p.way === 'earth';
        if (!unpaved || p.middle === 'asphalt' || w.kind === 'square' || !(w.from >= 1945) || w.paving || reserved.test(w.id)) continue;
        const path = courseOf(w), samples = Math.max(1, Math.ceil(path.length / 24)), within = (quarter: typeof core) => {
          let n = 0; for (let k = 0; k < samples; k++) { const { x, z } = path.spot((k + 0.5) * path.length / samples); if (quarter.some(q => inRing(x, z, q.outline))) n++; }
          return n * 2 >= samples;
        };
        if (within(core) || ((p.way === 'gravel' || w.kind === 'lane') && within(inner))) map.set(w, settsOf(p));
      }
      return;
    }
    const votes = new Map<string, number>();
    for (const w of run) {
      const path = courseOf(w), length = path.length;
      let surface = map.get(w)!.way;
      if (year >= 1960 && w.kind !== 'road') {
        const samples = Math.max(1, Math.ceil(length / 24));
        let old = 0;
        for (let k = 0; k < samples; k++) {
          const { x, z } = path.spot((k + 0.5) * length / samples);
          if (core.some(q => inRing(x, z, q.outline))) old++;
        }
        const historic = core.length ? old * 2 >= samples : w.from < 1900;
        if (historic && w.width < 10) surface = 'cobbles';
        else if (!historic && (w.kind === 'street' || (w.width >= 3.5 && w.from >= 1900))) surface = 'asphalt';
      }
      votes.set(surface, (votes.get(surface) ?? 0) + length * (w.kind === 'lane' ? 1 : 2));
    }
    const busy = year >= 1920 && run.some(w => w.kind === 'road' && map.get(w)!.way === 'asphalt');
    const pavedStreet = year >= 1400 && year < 1550 && run.some(w => w.kind === 'street');
    const surface = busy ? 'asphalt' : pavedStreet ? 'cobbles' : [...votes].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1))[0][0];
    // Keep wear and drainage continuous too. A gutter has a fixed
    // width, wheel wear a share of the carriageway. Kerbs stay local.
    const worn = surface === 'earth' && run.some(w => map.get(w)!.middle === 'gravel') ? (year < 1400 ? 0.45 : 0.55) : 0;
    const gutter = surface === 'cobbles' && year < 1920 && !run.some(w => map.get(w)!.side);
    for (const w of run) {
      const p = map.get(w)!;
      // The asphalt of a country road stops at the town: its streets kept their setts, with tram rails in them, until the 1950s
      // (portugal-301, 865; alta-102, 419; coimbra-120; dossiers/paving-1934.md).
      if (busy && year < 1960 && w.kind === 'street') continue;
      if (worn) map.set(w, { way: surface, middle: 'gravel', worn });
      else if (gutter) map.set(w, { way: surface, middle: 'paving', worn: 0.5 / w.width });
      else if (surface === p.way && !p.middle) continue;
      else if (p.side) map.set(w, { ...p, way: surface, lines: year >= 1960 && surface === 'asphalt' && w.width >= 8 });
      else if (year < 500 && surface === 'paving') map.set(w, { ...coimbraPaving({ kind: 'street', width: w.width }, year), rims: false });
      else map.set(w, { way: surface });
    }
  }
  return { infer, narrows, separate, apply };
}
