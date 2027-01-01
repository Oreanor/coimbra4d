import type { HouseFeatures } from '../../lib/architecture/builders.ts';
import type { FacadeProfile } from '../../lib/architecture/styles.ts';
import type { House } from '../../lib/town/city.ts';
import { dice } from '../../lib/town/dice.ts';
import { mainStreet } from './romanStreets.ts';
import { onMarket } from './marketStreets.ts';
import { pracaFront } from '../../lib/town/pracaShops.ts';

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
export const madeIn = (h: Pick<House, 'built' | 'manner' | 'seed'>, year: number) => h.manner ?? h.built ?? (year < 1800 ? year : year < 1900 ? (dice(h.seed, 90) < 0.96 ? 1800 : 1868) : year < 2000 ? (dice(h.seed, 90) < 0.55 ? 1810 : 1905) : 1960);
export function styleOf(h: Pick<House, 'built' | 'manner' | 'seed' | 'floors' | 'kind' | 'old'>, year: number): Style {
  if (year < 600 || year === 650) return 'roman';
  if (year < 1100) return 'andalusi';
  if (year < 1560 || h.old) return 'medieval';
  const y = madeIn(h, year);
  if (h.kind === 'farm' && y < 1922) return 'farm';
  return y < 1862 ? 'modest' : y < 1922 ? 'iron' : y < 1950 ? 'villa' : h.floors <= 2 ? 'villa' : 'block';
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const pick = (list: readonly string[], seed: number) => list[seed % list.length];
/** How many of the old houses have a ground floor of stone. Contracts of the 1390s to the 1430s ask for it under a wooden storey, and for a coat of good lime over it
 * (Campos 2012, PDF 338, 379; Barreira 2023, PDF 85-86); the poor low town had clay and adobe too (Alarcão 2008, in Campos 2014, PDF 122). The shares are guesses (ticket 1140). */
export const stoneGround = (h: Pick<House, 'floors'>, year: number) => year > 1350 && year < 1560 && h.floors > 1 ? 0.85 : 0.62;
// The terrain sampler needs the same clear width as the renderer for a door
// within a broad expanse of glass. Keep the existing widths in one place.
export function jambWidth(h: Pick<House,'seed'|'built'|'manner'|'kind'|'floors'>, style: Style, year: number) {
  switch (style) {
    case 'modest': return h.kind==='palace' ? .2 : mix(.12,.17,dice(h.seed,13));
    case 'iron': return .16;
    case 'villa': return madeIn(h,year)>1950 ? (dice(h.seed,7)<.4 ? .1 : 0) : .13;
    case 'farm': return .12;
    case 'medieval': return h.kind==='tower' || (year>1350 && dice(h.seed,5)<stoneGround(h,year)) ? .13 : 0;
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
  const front = pracaFront(h.at, year);
  return {
    late: year > 1350, limedShare: limedShare(year), roofCaps,
    jamb: jambWidth(h, 'medieval', year), stoneGround: stoneGround(h, year),
    streetJoinery: baixaJoinery || front, frontStall: front,
    stairWindows: market && (h.seed === 428547559 || h.seed === 1261539261),
    oppositeDoor: market && h.seed === 428547559,
    market, sideStall: westShop,
  };
}

/** Fronts whose windows have a stone panel under the sill (janelas de avental): in use to the end of the 17th century at least (Alarcão 2022, PDF 264),
 * on 53 of 87 old houses of the inventory of the upper town and on 4 of 168 of the 19th century. The shares are rounded down, for some were dated by the panels. */
const apronsOf = (made: number) => made < 1700 ? 0.4 : made < 1800 ? 0.3 : 0.16;

/** Houses with the two stones that carried a lattice still beside a window in 1947 (Inventário Artístico de Portugal II, pp. 176-184, entries 45, 46, 145, 174, 220, 228, 234, 240, 247, 253, 263, 297 of dossiers/inventario-1947-419):
 * they had one. That these stones were for lattices says the same inventory, in Freguesia de Santa Cruz, PDF 263. Those said to be for flowers, or under a balcony, are left out.
 * The wall to the street the entry names (an edge of the plot), how many windows of a storey, how many storeys down from the top. */
const LATTICED: Readonly<Record<number, readonly [edge: number, windows: number, storeys: number]>> = { 1274129942: [0, 1, 2], 1618333790: [0, 1, 1], 1070902167: [0, 1, 1], 714571435: [1, 3, 1], 2140799849: [0, 2, 1], 14668378: [3, 2, 1], 94933004: [0, 2, 1], 91059411: [0, 4, 1], 557799037: [0, 1, 1], 1165255383: [0, 2, 2], 905577792: [0, 1, 1] };

/** Rua da Sofia of 1535: the town wanted "toda ha fromtarja de pedra e call", the whole front of stone and lime (Trindade 2004, PDF 21). The line of the street in data/streets.json, its houses 6.25 m off. */
const SOFIA = [[-570.4, -642.3], [-559.9, -631.8], [-315, -275.7], [-310.4, -269.3]];
const onSofia = ([x, z]: readonly number[]) => SOFIA.slice(1).some(([bx, bz], i) => {
  const [ax, az] = SOFIA[i], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - ax - dx * t, z - az - dz * t) < 7.25;
});

/** Date boundaries and observed local exceptions stay with the city. */
export function featuresOf(h: House, year: number, style: Style): HouseFeatures {
  switch (style) {
    case 'roman': {
      // Porticoes near the forum only, where Alarcão supposes them (lib/town/romanPortico.ts). Which shops have one is a guess.
      const main = mainStreet(h), near = main && !main.id.startsWith('via-') && main.away < 130;
      return { roofCaps, infill: year === 650, shops: !!main, portico: near ? 2.4 + 0.5 * dice(h.seed, 320) : undefined };
    }
    case 'andalusi': return { roofCaps, reusedFooting: !!h.plot650, counter: year === 1000 && onMarket(h) };
    case 'medieval': return narrowFrontFeatures(h, year);
    case 'block': return { roofCaps, late: madeIn(h, year) > 1978 };
    case 'villa': return {
      roofCaps,
      late: madeIn(h, year) > 1950, allowFlat: madeIn(h, year) > 1995,
      paint: paint(h.seed, year), jamb: jambWidth(h, style, year),
    };
  }
  // the last of the old timber fronts, that stand out over the street: narrow houses of the low town (three are left today in the Rua do Sargento-Mor and near it; how many there were is a guess)
  const timber = h.kind !== 'palace' && h.w < 6 && h.floors > 1 && !(h.outline && h.outline.length > 4) && h.floor < 28 && (h.built ?? 0) < 1660 && dice(h.seed, 88) < (year < 1700 ? 0.12 : year < 1800 ? 0.06 : 0.015) && !(year > 1534 && year < 1770 && onSofia(h.at));
  return {
    timber, limedShare: limedShare(year), roofCaps, paint: paint(h.seed, year), jamb: jambWidth(h, style, year),
    sash: madeIn(h, year) > 1740 || year > 1800, old: year <= 1800,
    awnings: year > 1880,
    // Lattices (adufas, gelosias): their hinges are in the town's price list of 1550 beside those of windows (Carvalho 1922, PDF 84), the windows with a panel under the sill, from about 1550 to the first years of the
    // 18th century, had stones for them (Freguesia de Santa Cruz, PDF 263). Of 225 houses with such panels in 1947 a dozen kept the stones: how many had lattices is a guess, and so is the share of the shops. By 1777 glass
    // came in, and the views show most windows dark: no more than before (ticket 1143).
    latticeShare: year > 1700 ? 0.35 : 0.2, apronLattice: year > 1700 ? 0 : 0.3, latticed: LATTICED[h.seed],
    grandFronts: year > 1700,
    // Houses of Coimbra had them in the 17th century: plain iron railings on the main floor (Gonçalves 2019 I, PDF 360), windows of the 16th century cut down to the floor
    // behind railings then (Alarcão 2022, PDF 146), the bishop's palace and one of Rua das Fangas (Correia 1938, in Freitas 2015 II, PDF 66). Nothing in the library tells of one before 1600 (ticket 1242).
    noBalconies: year < 1600,
    // plain bars on stone fronts to the end of the 17th century at least (Alarcão 2022, PDF 93, 264)
    ironRails: year > 1750 || !timber, earlyDormers: year > 1750,
    colouredBase: year > 1850, stack: year < 1850, seam: year > 1850,
    glazedShops: year > 1860, parapets: year >= 1900, tiledShare: year >= 1900 ? 0.05 : 0, // glazed or ceramic: 8 of some 500 fronts of the old centre (Costa 2012, PDF 76)
    apronShare: timber ? 0 : style === 'iron' ? 0.025 : style === 'modest' ? apronsOf(madeIn(h, year)) : 0,
  };
}
