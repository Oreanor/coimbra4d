import type { House } from './city.ts';
import type { Hole, Look, Side } from './houses.ts';
import { like1934 } from './like1934.ts';
import { earlyAprons } from './fangas1144.ts';

/**
 * Stone panels under the sill (janelas de avental) of single houses, ticket 429.
 * 1934: the inventory of 1947 (Inventário Artístico de Portugal II, pp. 174-185). 2026: only where a photograph on the city's card of 2008 shows them.
 * Each entry gives the storeys over the ground floor, from the first up, each as seen from the street from left to right:
 *   A window with a panel, w plain window, b a balcony, the one of the model where it has it, s a door on an iron balcony, - nothing, . whatever the model has. With another number of bays than the model has the row is laid out anew.
 *   '*' every opening of the storey is a window with a panel, '~' only those that are windows already, '' the storey stays as it is.
 * `edges`: the sides of the outline they are on, else the front alone. Houses and sources: sites/coimbra-timeline/dossiers/inventario-1947-419/.
 */
type Rows = { rows: readonly string[]; edges?: readonly number[]; /** colour of the panels, stone unless a photograph shows another */ finish?: string };
type Entry = { no: number; 1934?: Rows; 2026?: Rows };
const both = (no: number, rows: readonly string[], edges?: readonly number[]): Entry => ({ no, 1934: { rows, edges }, 2026: { rows, edges } });
const book = (no: number, ...rows: string[]): Entry => ({ no, 1934: { rows } });
const photo = (no: number, ...rows: string[]): Entry => ({ no, 2026: { rows } });

const houses = new Map<number, Entry>([
  // named by the book, the card and seen on its photograph
  [1056776283, both(1598, ['', '*'], [0, 4])], [819444358, both(1884, ['', 'AbA'])], [46531562, both(1897, ['', '*'], [0, 8])],
  [1498452508, both(3534, ['*'])], [2029477993, both(3665, ['AA', 'AA', 'AA'])], [1460446257, both(4182, ['', '*'])], [1201857274, both(4192, ['*'], [0, 1, 3])],
  [827427455, { no: 4885, 1934: { rows: ['AA', 'AA'] }, 2026: { rows: ['AA', 'AA'], finish: 'rose' } }], [521930977, both(5072, ['', '*'], [0, 1])], [3449733, both(5149, ['AA'])], [1548500741, { no: 5249, 1934: { rows: ['wAA', 'wAA'] }, 2026: { rows: ['AA', 'AAw', 'AA'] } }],
  [984434150, both(5350, ['AA', 'AA'])], [2011865761, both(5452, ['A', 'A'])], [347553716, { no: 5504, 1934: { rows: ['AA', 'AA'] }, 2026: { rows: ['AA', 'AA'], finish: 'pink' } }], [378681492, both(5520, ['AAA', 'AAA'])],
  [1293422462, both(5896, ['wbw', '-AA'])], [1545164485, both(6083, ['AA', 'AA'])], [226270638, both(6866, ['*', '*'], [0, 3, 4])],
  [799354407, both(6915, ['A', 'A'])], [471490, both(7033, ['A', 'A', 'A'])], [860607608, both(7115, ['-A', '-A'])], [1880058898, both(7153, ['AA', 'AA'])],
  [883950853, both(7439, ['A', 'A'])],
  [1799514705, both(2319, ['AAAAA-', 'wAAAAAA'])],
  [1373895067, { no: 7577, 2026: { rows: ['-A', 'AA'], finish: 'white' } }],
  [1134905159, photo(7138, 'Aw')], [52534648, photo(4135, 'A....', 'AA')], [819869066, photo(4245, 'AA')],
  [1274129942, photo(4115, '', 'A', 'A')], [2052359638, photo(3336, 'AAA', 'AAA')], [1395101101, photo(3632, 'wA')], [1235434610, { no: 7651, 2026: { rows: ['A', 'A'], edges: [0, 6] } }],
  // named by the book alone (1934)
  [1906625611, book(2447, '', '', 'AsA')], [880034531, book(2791, '', '', 'AAAA', 'AAAA')], [91059411, book(2913, 'AAAA', 'AAAA')],
  [406315628, book(3349, '~', '~', '~')], [1618333790, book(3358, '', 'Abbb')], [175176132, book(3545, '*', '*')], [169423226, book(3635, '', 'AAA')],
  [1561144332, book(3793, 'AAA')], [1006449074, { ...book(3836, '', '*'), 2026: { rows: ['', '~', '~'], edges: [0, 1] } }], [1314810155, book(3893, '~', '~', '~')], [269838659, book(4239, 'Ab')],
  [426341932, book(4301, '~', '~', '~')], [1571455871, book(4347, '*')], [707973136, book(4520, '', 'bAA')], [1153871627, book(4555, '*')],
  [455590762, book(4599, '~', '~')], [1452503443, book(4685, '*', '*')], [496675463, book(4858, '*', '*')], [1525291817, book(4882, '*')],
  [2140799849, book(4922, 'AA', 'AA')], [2052146113, book(4929, '*', '*')], [1840765736, book(4970, '*', '*')], [1436117271, book(4997, '*', '*')],
  [1955459352, book(5173, '*', '*')], [1001471632, book(5185, '~', '~', '~')], [835264811, book(5212, 'AA', 'AA')], [1714156365, book(5219, '*', '*')],
  [1687904243, book(5231, '*', '*', '*')], [864662999, book(5281, '*', '*')], [714571435, book(5315, '*', '*', '*')], [2037499037, book(5374, '', 'AA')],
  [68441224, book(5565, 'AA', 'AA')], [1890471666, book(5869, '', '*')], [864388281, book(5895, '', '*', '*')], [1454440418, book(5903, 'A', 'A', 'A')],
  [1155274655, book(5996, '~', '~', '~')], [1588995515, book(6068, '', 'AA', 'AA')], [1689833974, book(6081, '', '*', '*')], [827483847, book(6088, 'AA')],
  [343493560, book(6200, 'AA', 'AA')], [1999554281, book(6226, 'AA', 'AA')], [94933004, book(6241, 'AA')], [1914778047, book(6394, 'A', 'A')],
  [296229878, book(6506, 'AA', 'AA', 'AA')], [111920221, book(6511, 'AA', 'AA')], [542202736, book(6603, '', 'AA')], [1901703328, book(6792, 'AA', 'AA')],
  [2057555749, book(6796, '*', '*')], [900171891, book(6952, '', 'AA', 'AA')], [41428161, book(6961, 'AA')], [243075514, book(6987, '', 'AA')],
  [1393097964, book(7027, 'AA')], [1682070202, book(7075, 'AA', 'AA')], [1296474528, book(7116, '*', '*')], [409348818, book(7121, 'AA', 'AA')],
  [228156154, book(7185, '', 'AA')], [216981539, book(7232, 'AA')], [1770238111, book(7484, 'AA', 'AA')], [14668378, book(7486, '', 'AA', 'AA')],
  [372345766, book(7890, '*', '*')],
]);

const isWindow = (o: Hole) => !o.balcony && !o.rail && o.y0 >= .3 && !o.raisedEntry && !o.blind && o.pane !== 'taberna';
const panel = (o: Hole, finish = 'stone'): Hole => ({ ...o, apron: finish, y0: Math.max(o.y0, .75), sill: true });
const window = (o: Hole, like: Hole | undefined): Hole => isWindow(o) ? o :
  ({ u: o.u, half: Math.min(o.half, like?.half ?? .5), y0: like?.y0 ?? .85, y1: like?.y1 ?? 2.15, rise: like?.rise, pane: like?.pane ?? 'casement', sill: true });

/** The entry of the house for the year, as lib/town/houses.ts keeps it in its look. */
export function aventalRows(h: House, year: number): Rows | undefined {
  const known = houses.get(h.seed);
  return year === 2026 ? known?.[2026] : like1934(year, h.built) || earlyAprons(h.seed, year) ? known?.[1934] : undefined;
}
/** The openings of the storey with the panels of the house. */
export function withAvental(look: Look, s: Side, i: number, row: Hole[]): Hole[] {
  const { rows, edges, finish } = look.avental!, spec = rows[i - 1];
  if (!spec || !(edges ? s.edge != null && edges.includes(s.edge) : s.first) || !row.length) return row;
  const like = row.find(isWindow) ?? look.floors.map((_, k) => k).filter(k => k > 0).flatMap(k => look.holes(s, k, s.l)).find(isWindow);
  if (spec === '*') return row.map(o => panel(window(o, like), finish));
  if (spec === '~') return row.map(o => isWindow(o) ? panel(o, finish) : o);
  // seven in a row keep clear of the corner stones
  const span = s.l - (spec.length > 6 ? 1 : 0), step = span / spec.length, same = spec.length === row.length, first = row.find(isWindow) ?? row[0];
  return [...spec].flatMap((c, k) => {
    if (c === '-') return [];
    if (c === '.' && same) return [row[k]];
    const o = same ? row[k] : { ...first, u: (k + .5) * step - span / 2, half: Math.min(first.half, step / 2 - look.wide - .1), rail: undefined };
    if (c === 's' || c === 'b' && !o.balcony) return [{ u: o.u, half: Math.min(o.half, .5), y0: .05, y1: 2.3, pane: 'casement', balcony: 'iron' }];
    return [c === 'b' ? o : c === 'A' ? panel(window(o, like), finish) : { ...window(o, like), apron: undefined }];
  });
}
