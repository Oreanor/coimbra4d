import { inRing } from '../../src/geometry/planar.ts';
import type { Street, Town } from '../../lib/town/city.ts';
import type { Pattern, Paving } from '../../lib/town/paving.ts';
import { clamp, type Path } from '../../lib/town/walls.ts';
import { innerIn1960, isOf1960, MACADAM, paving1960, settsOf } from './roads1960.ts';

/** The main street under the wall: paved with stone long before the others (hence its old name, the Calçada), and since the end of the 20th century for walkers. */
const CALCADA = /^rua-(ferreira-borges|visconde-da-luz)(-\d+)?$/;
/** The climb from the gate of Almedina to the bishop's palace, as its pieces are called before and after 1400. */
const CLIMB = /^(arco-de-almedina|rua-de-quebra-costas|rua-borges-carneiro)-(900|1400)$/;
const RHOMBS: Pattern = { of: 'settsDark', line: 0.17, long: 1.9, across: 2, beside: 2 }, BANDS: Pattern = { of: 'paving', line: 0.5, long: 7, across: 1, beside: 0 };
/** About 1960: after the trams went one way only (30 October 1954) the main street had one track in a narrow strip of asphalt, and broad pale pavements with dark rhombs on both
 * sides. KNOWN after 1954 and by 1962: portugal-725 and delcampe-498649876 (Rua Ferreira Borges; the sign of a weekly that ended in 1962). That it was so by 1960, and in Rua
 * Visconde da Luz too, is a guess. Measured by the gauge of 1 m: rhombs 0.8 by 1.1 m, the roadway 3 m by Largo da Portagem (delcampe-498649876), 4 m by São Tiago in the 1970s
 * (delcampe-2056937853). Dossier: sites/coimbra-timeline/dossiers/year-1960/roads.md. */
const LOZENGES: Pattern = { of: 'settsDark', line: 0.06, long: 1.1, across: 0, beside: 3 }, ONE_WAY = 3.4;
/** Rua da Sofia today: asphalt, and on both pavements pale setts with a great lattice of dark ones, a rhomb of 1.6 by 1.8 m over the whole width and finer lines that part it in four. Measured on the
 * panorama of 2026 before no. 149 (camera 2.4 m high); the same at both ends of the street on photographs of August 2025. Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md. */
const LATTICE: Pattern = { of: 'settsDark', line: 0.06, broad: 0.11, long: 0.8, across: 0, beside: 2 };
/** Most old streets of today have a strip of smooth grey slabs down the middle, for walkers: how broad, m. Seen street by street on photographs of August 2025 (Threeohsix, Wikimedia Commons) and
 * panoramas of 2025 and 2026; the widths are estimated in Rua da Louça, Borges Carneiro, Fernandes Tomás, da Ilha and Couraça dos Apóstolos, the others go by them; in Rua Direita the slabs take 2.2 m out of some 4.6, and here the same share of a street drawn narrower. Not there: Rua do Loureiro, da Matemática, das Flores, de São
 * Salvador, Couraça da Estrela, Couraça de Lisboa. In Rua do Norte it runs along one wall and is left out. */
const LOWER: Record<string, number> = { 'rua-adelino-veiga': 0.7, 'rua-da-louca': 0.6, 'rua-da-moeda': 0.6, 'rua-das-azeiteiras': 0.6, 'rua-das-padeiras': 0.7, 'rua-do-corvo': 0.7, 'rua-eduardo-coelho': 0.6,
  'rua-do-poco': 0.7, 'rua-do-paco-do-conde': 0.5, 'rua-do-almoxarife': 0.6, 'rua-da-gala': 0.6, 'rua-dos-esteireiros': 0.7, 'travessa-dos-gatos': 0.8, 'rua-direita': 1.7 };
const UPPER: Record<string, number> = { 'rua-borges-carneiro': 1.1, 'rua-dos-coutinhos': 1.1, 'rua-de-sobre-ribas': 1.1, 'rua-do-cabido': 1.1, 'rua-joaquim-antonio-de-aguiar': 1.1, 'rua-guilherme-moreira': 1.1,
  'rua-do-corpo-de-deus': 1.1, 'rua-do-colegio-novo': 1.1, 'rua-da-ilha': 1.1, 'couraca-dos-apostolos': 1.1, 'rua-fernandes-tomas': 0.9, 'rua-da-estrela': 0.9, 'rua-das-esteirinhas': 0.9 };
/**
 * What is laid in the pale setts of the main street of today, by metres south of the forum (looked at in 2026 on panoramas of 2014 and 2018): small dark rhombs in Rua
 * Visconde da Luz and in the south of Rua Ferreira Borges, broad grey bands by the stairs of São Tiago and before the gate of Almedina, and between those two plain slabs.
 */
const inSetts = (z: number): Pattern | null => (z < -46 || z > 52 ? RHOMBS : z > -20 && z < 9 ? null : BANDS);
/** Local section before joining it to its neighbours. Width governs the
 * kerbs. For undocumented surfaces, age and traffic class are proxies. */
export function coimbraPaving({ kind, width, id = '', from }: Pick<Street, 'kind' | 'width'> & Partial<Pick<Street, 'id' | 'from'>>, year: number): Paving {
  const main = kind === 'street' || kind === 'road' || kind === 'bridge', side = id === 'calcada-martim-de-freitas' && width > 11.5 ? 2.09 : clamp(width * 0.19, 1.1, 3.4);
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
  // The flood of June 1411 tore up most of the stone paving from the bishop's palace down to the gate of Almedina; steep streets were paved in the 13th and 14th centuries (Trindade 2004, p. 128, n. 21).
  if ((year === 1395 || year === 1500) && CLIMB.test(id)) return { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  if (year < 1400) return kind === 'square' ? { way: 'earth' } : main ? { way: 'earth', middle: 'gravel', worn: 0.45 } : { way: 'earth' };
  if (year < 1850) return kind === 'square' ? { way: year < 1700 ? 'gravel' : 'cobbles' } : kind === 'road' ? { way: 'earth', middle: 'gravel', worn: 0.55 } : kind === 'lane' && year < 1550 ? { way: 'earth' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  // the railway to Lousã, and the red lanes of the Metrobus on its bed: no pavements
  if (/^linha-/.test(id)) return { way: 'gravel' };
  if (id.startsWith('metrobus-')) return { way: 'busAsphalt', lines: width >= 6 };
  if (id === 'praca-da-republica-hoje') return { way: 'setts' };
  // The climb to the Arco do Castelo (alta-102, 144, 280), and the walk from
  // Porta Férrea towards D. Dinis (Rua Larga panorama, June 2026).
  if ((year === 1934 && id === 'rua-de-sao-bento') || (year >= 1960 && id === 'rua-larga'))
    return { way: year === 1960 ? 'asphalt' : 'cobbles', side, walk: 'setts', kerb: 'stone' }; // asphalt: delcampe-260631085, 2098424928
  // the carriageway within the mosaic of monuments/portaFerreaPaving.ts: asphalt on the photographs of the 1950s to 1970s, pale setts on those of 2018 and 2024
  if (id === 'largo-da-porta-ferrea') return { way: year < 2000 ? 'asphalt' : 'setts' };
  // asphalt round the paved island, which is in monuments/dinis.ts (delcampe-260631085, orthophotograph of 2025)
  if (id === 'largo-dom-dinis') return { way: 'asphalt' };
  // a narrow pale kerb round the grass of monuments/joaoPauloII.ts (orthophotograph of 2025); the roadway is of round brown and grey cobbles, without painted
  // lines: panorama sZzQTq7_N-O69gMWaQNVgQ of September 2026 (ticket 1326)
  if (id === 'praca-joao-paulo-ii') return { way: 'cobbles', side: 1.1, walk: 'marble', kerb: 'stone' };
  // the roadway by the north wall of the town hall, one with the street beside it
  if (id === 'rua-olimpio-nicolau-rui-fernandes-1960') return { way: 'asphalt' };
  // the loop of asphalt within the pale setts of monuments/seNovaPaving.ts (delcampe-2414384829, orthophotograph of 2025)
  if (id === 'largo-da-feira-dos-estudantes' && year >= 1956) return { way: 'asphalt' };
  // the islands of the garden about 1960: small pale stones all over (gaps1-501, delcampe-1011866360); the streets round them are asphalt
  if (/^jardim-sa-da-bandeira-1955-/.test(id ?? '')) return { way: 'marble' };
  // the ramp behind the stone wall: asphalt, and setts only at its mouth (panorama of June 2026 at 40.2123708, -8.4171774; almeidaWall.ts)
  if (id === 'rua-adolfo-coelho-3') return { way: 'asphalt', first: { to: 6.6, way: 'cobbles' } };
  // dark setts with a line of pale ones down the middle, but asphalt at the top, before the university: Street View of September 2026 (ticket 1245)
  if (id === 'calcada-martim-de-freitas' && year >= 2000) return { way: 'settsDark', side, walk: 'marble', kerb: 'stone', lines: true, seam: 'setts', first: { to: 43, way: 'asphalt' } };
  // large pale slabs before the church of São João: arquin-24948 (1951-1953), photographs of 2017 and 2022
  if (id === 'largo-doutor-jose-rodrigues-yard') return { way: 'paving' };
  // the pavement beside it is in monuments/seNovaTerrace.ts, and there is none at the tower of São João (delcampe-239423858)
  if (id === 'largo-doutor-jose-rodrigues-2') return { way: 'asphalt' };
  // after the new bridge: asphalt up to the kerbs, which are in the model of the garden (portugal-719, 1958; delcampe-2279678815)
  if ((id === 'largo-da-portagem' && year >= 1954) || id === 'avenida-emidio-navarro-oeste-1954') return { way: 'asphalt' };
  // setts till 1954, then asphalt between broad pavements; today pale setts with a pattern for walkers
  if (CALCADA.test(id)) { if (isOf1960(year)) return { way: 'asphalt', side: (width - ONE_WAY) / 2, walk: 'marble', kerb: 'stone', pattern: () => LOZENGES }; if (year >= 1990) return { way: 'setts', side, walk: 'setts', kerb: 'settsDark', high: 0.02, pattern: inSetts }; if (year < 1920) return { way: 'cobbles', side, walk: 'paving', kerb: 'stone' }; if (year >= 1960) return { way: 'cobbles', side, walk: 'marble', kerb: 'stone' }; }
  // still of stone between their pavements, with no line: Street View of 2025 and June 2026 by no. 14 of the first and no. 8 of the second (ticket 1298)
  if (year >= 2000 && STONE_TODAY.test(id)) return { way: id === 'rua-alexandre-herculano' ? 'settsDark' : 'cobbles', side, walk: 'marble', kerb: 'stone' };
  // round the Praça da República too, between the red lane and the houses: panoramas of May 2025 and June 2026; the map says sett for all but the short piece at Avenida Sá da Bandeira (ticket 1334)
  if (id === 'praca-da-republica-faixa') return { way: 'settsDark', side, walk: 'marble', kerb: 'stone' };
  // asphalt from wall to wall, neither pavements nor lines: panoramas z_sBNR4FdFR0Xwso-MECzw and P41wz6DEY68JFoCpwn_mxg of June 2026 (ticket 692)
  if (id === 'rua-de-dom-joao-2' && year >= 2000) return { way: 'asphalt' };
  // its pavements differ from side to side and are strips of their own; north of the travessa the asphalt meets the walls on the west: panoramas culdxxWor9_awx4b_whCvw and txEy8nnN1P0ZO1iOrTUqlQ of March 2022 (ticket 1373)
  if (/^rua-do-milagre-das-rosas(-3)?$/.test(id) && year >= 2000) return { way: 'asphalt' };
  // pale earth along the park: orthophotograph of 2025, panorama of June 2026
  if (id === 'passeio-parque-navarro') return { way: 'gravel' };
  if (id === 'arcos-do-jardim') return { way: 'cobbles' };
  if (id.startsWith('passeio-sao-bento-')) return { way: 'setts' };
  // asphalt between pavements: panorama of September 2026, orthophotograph of 2025
  if (id === 'rua-do-arco-da-traicao-2000') return { way: 'asphalt', side: 1, walk: 'marble', kerb: 'stone' };
  const strip = year >= 2000 ? LOWER[id] ?? UPPER[id] : undefined;
  if (strip) return { way: id in LOWER ? 'setts' : 'cobbles', middle: 'slabGrey', worn: Math.min(0.74, strip / width) };
  if (year >= 2000 && id === 'rua-da-sofia') return { way: 'asphalt', side: 2.6, walk: 'setts', kerb: 'stone', lines: true, pattern: () => LATTICE };
  if (isOf1960(year) && (kind === 'street' || kind === 'road' || kind === 'lane')) return paving1960({ kind, width, id, from }, side);
  if (year < 1920) return kind === 'square' ? { way: 'gravel' } : main && width >= 6 ? { way: 'gravel', side, walk: 'paving', kerb: 'stone' } : kind === 'road' ? { way: 'gravel' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  if (year < 1960) return kind === 'square' ? { way: 'cobbles' } : main && width >= 6 ? { way: kind === 'road' ? 'asphalt' : 'cobbles', side, walk: 'marble', kerb: 'stone' } : { way: 'cobbles' };
  // setts on the squares of the 1950s and 60s: gaps1-588 (8 de Maio), alta-414 (Comércio), commons-134 and makers-397 (República), gaps2-28 (Sé Velha); until when is a guess
  if (kind === 'square') return { way: year < 1980 ? 'cobbles' : 'marble' };
  if (main && width >= 5.5) return { way: 'asphalt', side, walk: 'marble', kerb: 'stone', lines: width >= 8 };
  return kind === 'road' || (kind === 'street' && (from ?? 0) >= 1945) ? { way: 'asphalt' } : { way: 'cobbles' };
}

const pedestrian = /^(passeio|escadas|cemiterio)-/;
/** Seen on panoramas: what most streets round them are laid with does not count. */
const STONE_TODAY = /^rua-(alexandre-herculano|venancio-rodrigues)$/, SEEN_TODAY = /^rua-(alexandre-herculano|venancio-rodrigues|do-arco-da-traicao-2000|do-milagre-das-rosas(-3)?)$/;
const reserved = /^(linha-|metrobus-|rua-larga$|rua-de-sao-bento$)/;

export function coimbraSurfaces(year: number, quarters: Town['quarters']) {
  const core = (quarters ?? []).filter(q => q.kind === 'town' && q.id !== 'bairro-de-santa-cruz');
  const inner = isOf1960(year) ? (quarters ?? []).filter(innerIn1960) : [];
  const infer = (w: Street, paving: Paving) => !pedestrian.test(w.id) && !(w.id.startsWith('beco-') && w.width < 5.5)
    && !reserved.test(w.id) && !CALCADA.test(w.id) && paving.middle !== 'slabGrey' && !(year >= 2000 && SEEN_TODAY.test(w.id)) && !paving.pattern && !paving.first
    && !(year === 650 && paving.slabs) && !(year === 1395 && CLIMB.test(w.id)); // (the climb was paved, the earth of Rua Fernandes Tomás that goes on from it was not)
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
        if (!unpaved || p.middle === 'asphalt' || w.kind === 'square' || !(w.from >= 1945) || w.paving || MACADAM.has(w.id) || reserved.test(w.id)) continue;
        const path = courseOf(w), samples = Math.max(1, Math.ceil(path.length / 24)), within = (quarter: typeof core) => {
          let n = 0; for (let k = 0; k < samples; k++) { const { x, z } = path.spot((k + 0.5) * path.length / samples); if (quarter.some(q => inRing(x, z, q.outline))) n++; }
          return n * 2 >= samples;
        };
        if (within(core) || ((p.way === 'gravel' || w.kind === 'lane') && within(inner))) map.set(w, settsOf(p));
      }
      // A piece of a street that is a track only by the general rule goes on with the setts of its other pieces.
      const whole = (w: Street) => w.id.replace(/-\d{1,2}$/, ''), set = new Set(run.filter(w => map.get(w)!.way === 'cobbles').map(whole));
      for (const w of run) if (!w.paving && map.get(w)!.way === 'earth' && map.get(w)!.middle === 'gravel' && set.has(whole(w))) map.set(w, { way: 'cobbles' });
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
