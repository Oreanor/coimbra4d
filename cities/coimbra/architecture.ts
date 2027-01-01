import type { HouseFeatures } from '../../lib/architecture/builders.ts';
import type { FacadeProfile } from '../../lib/architecture/styles.ts';
import type { House } from '../../lib/town/city.ts';
import { dice } from '../../lib/town/dice.ts';

export const profiles = {
  roman: { layout: 'broadBays' },
  andalusi: { layout: 'closedFront' },
  medieval: { layout: 'narrowFront' },
  modest: { layout: 'regularFront' },
  iron: { layout: 'balconyFront' },
  villa: { layout: 'lowRise' },
  block: { layout: 'apartment' },
  farm: { layout: 'rural' },
} as const satisfies Record<string, FacadeProfile>;

export type Style = keyof typeof profiles;
/** The year a house's front is of: what is known of it, else the time of the town it stands in. */
export const madeIn = (h: Pick<House, 'built' | 'seed'>, year: number) => h.built ?? (year < 1800 ? year : year < 1900 ? (dice(h.seed, 90) < 0.96 ? 1800 : 1868) : year < 2000 ? (dice(h.seed, 90) < 0.55 ? 1810 : 1905) : 1960);
export function styleOf(h: Pick<House, 'built' | 'seed' | 'floors' | 'kind' | 'old'>, year: number): Style {
  if (year < 600 || year === 650) return 'roman';
  if (year < 1100) return 'andalusi';
  if (year < 1560 || h.old) return 'medieval';
  const y = madeIn(h, year);
  if (h.kind === 'farm' && y < 1922) return 'farm';
  return y < 1862 ? 'modest' : y < 1922 ? 'iron' : y < 1950 ? 'villa' : h.floors <= 2 ? 'villa' : 'block';
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const pick = (list: readonly string[], seed: number) => list[seed % list.length];
// The terrain sampler needs the same clear width as the renderer for a door
// within a broad expanse of glass. Keep the existing widths in one place.
export function jambWidth(h: Pick<House,'seed'|'built'|'kind'>, style: Style, year: number) {
  switch (style) {
    case 'modest': return h.kind==='palace' ? .2 : mix(.12,.17,dice(h.seed,13));
    case 'iron': return .16;
    case 'villa': return madeIn(h,year)>1950 ? (dice(h.seed,7)<.4 ? .1 : 0) : .13;
    case 'farm': return .12;
    case 'medieval': return h.kind==='tower' || (year>1350 && dice(h.seed,5)<.62) ? .13 : 0;
    default: return 0;
  }
}

/** What a wall is painted with in a year: lime for most. The colours of the 19th century gave way to white from the middle of the 20th (Costa 2012, PDF 42);
 * of the limed fronts of today's old centre 82 % are white, ochre comes next, then pink (PDF 79). The shares before 1934 are guesses. */
const LIME = ['white', 'plaster', 'white', 'white', 'plaster', 'white', 'wall', 'white', 'plaster', 'white'];
/** Lime with some earth in it, in the years of the coloured town. */
const WARM = ['white', 'plaster', 'limeCream', 'white', 'limeWarm', 'white', 'limeCream', 'plaster', 'white', 'limeWarm'];
const PAINT: readonly (readonly [until: number, share: number, tints: readonly string[]])[] = [[1800, 0.06, ['ochre', 'yellow', 'pink']], [1900, 0.22, ['ochre', 'pink', 'yellow', 'ochre', 'rose']], [2000, 0.3, ['ochre', 'pink', 'yellow', 'rose', 'yellow']], [Infinity, 0.18, ['ochre', 'pink', 'ochre', 'ochre', 'pink', 'ochre']]];
const paint = (seed: number, year: number) => { const [, share, tints] = PAINT.find(([until]) => year < until)!; return dice(seed, 91) < share ? pick(tints, seed >> 7) : pick(year >= 1800 && year < 1900 ? WARM : LIME, seed); };

/** Tiles laid with lines of lime mortar: on some roofs of the photograph of 1863 (Possidónio da Silva); Trindade 2002, PDF 89, has the custom for Portugal, not for this town.
 * The share, and all of it before the 19th century, is an assumption. */
const limedShare = (year: number) => year >= 1395 && year <= 1873 ? 0.2 : 0;

/** Rows of tiles over the joints of the slopes, in every age: seen on photographs of the town from 1863 on. Before that an assumption:
 * the roofs were of tiles (of tegula and imbrex in Conimbriga, Correia 2013, p. 197), and a joint of two slopes has to be covered. */
const roofCaps = true;

function narrowFrontFeatures(h: House, year: number): HouseFeatures {
  // The trade streets run from Portagem to Sansão. The documented shop
  // fronts concern a district, not the ownership of a specific plot.
  const [x,z] = h.at;
  const baixaJoinery = year === 1395 && x > -370 && x < -260 && z > -225 && z < 213;
  // Augusto pp. 96–97, 136, 154. The upper door of a through lot
  // opens on Calçada. Different trades and living quarters on the two
  // streets are possible. Bay widths and the choice of shops are inferred.
  const market = year === 1395 && x > -308 && x < -302 && z > -17 && z < 38;
  const westShop = year === 1395 && h.kind === 'shop' && h.floors === 1 &&
    x > -332 && x < -310 && z > 18 && z < 56;
  return {
    late: year > 1350, limedShare: limedShare(year), roofCaps,
    jamb: jambWidth(h, 'medieval', year),
    streetJoinery: baixaJoinery,
    stairWindows: market && (h.seed === 428547559 || h.seed === 1261539261),
    oppositeDoor: market && h.seed === 428547559,
    market, sideStall: westShop,
  };
}

/** Fronts whose windows have a stone panel under the sill (janelas de avental): in use to the end of the 17th century at least (Alarcão 2022, PDF 264),
 * on 53 of 87 old houses of the inventory of the upper town and on 4 of 168 of the 19th century. The shares are rounded down, for some were dated by the panels. */
const apronsOf = (made: number) => made < 1700 ? 0.4 : made < 1800 ? 0.3 : 0.16;

/** Date boundaries and observed local exceptions stay with the city. */
export function featuresOf(h: House, year: number, style: Style): HouseFeatures {
  switch (style) {
    case 'roman': return { roofCaps, infill: year === 650 };
    case 'andalusi': return { roofCaps, reusedFooting: !!h.plot650 };
    case 'medieval': return narrowFrontFeatures(h, year);
    case 'block': return { roofCaps, late: madeIn(h, year) > 1978 };
    case 'villa': return {
      roofCaps,
      late: madeIn(h, year) > 1950, allowFlat: madeIn(h, year) > 1995,
      paint: paint(h.seed, year), jamb: jambWidth(h, style, year),
    };
  }
  // the last of the old timber fronts, that stand out over the street: narrow houses of the low town (three are left today in the Rua do Sargento-Mor and near it; how many there were is a guess)
  const timber = h.kind !== 'palace' && h.w < 6 && h.floors > 1 && !(h.outline && h.outline.length > 4) && h.floor < 28 && (h.built ?? 0) < 1660 && dice(h.seed, 88) < (year < 1700 ? 0.12 : year < 1800 ? 0.06 : 0.015);
  return {
    timber, limedShare: limedShare(year), roofCaps, paint: paint(h.seed, year), jamb: jambWidth(h, style, year),
    sash: madeIn(h, year) > 1740 || year > 1800, old: year <= 1800,
    awnings: year > 1880, latticeShare: year > 1700 ? 0.35 : 0.2,
    grandFronts: year > 1700, // plain bars on stone fronts to the end of the 17th century at least; when they began is not known (Alarcão 2022, PDF 93, 264)
    ironRails: year > 1750 || !timber, earlyDormers: year > 1750,
    colouredBase: year > 1850, stack: year < 1850, seam: year > 1850,
    glazedShops: year > 1860, parapets: year >= 1900, tiledShare: year >= 1900 ? 0.05 : 0, // glazed or ceramic: 8 of some 500 fronts of the old centre (Costa 2012, PDF 76)
    apronShare: timber ? 0 : style === 'iron' ? 0.025 : style === 'modest' ? apronsOf(madeIn(h, year)) : 0,
  };
}
