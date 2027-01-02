import type { P, Street } from '../city.ts';
import { pathOf } from '../walls.ts';
import { along, bend, tramSections, trainSections, type Section } from './tram.ts';

// The tramway about 1960, as far as it still ran: lines 1, 3, 4, 7 and 8 (E. Kers, Coimbra trams, 2021, the lines by early 1961).
// Gone by then: Rua da Sofia to Estação Velha (1954), the round by Calhabé (1951), the climb to the University (18 October 1959).
// From 30 October 1954 trams and trolleybuses went one way round the lower town: Rua da Sofia, Rua Manuel Rodrigues, Avenida
// Fernão de Magalhães, Estação Nova, Avenida Navarro, Portagem, Rua Ferreira Borges, Rua Visconde da Luz. The wires of the trolleybus
// are drawn on this round only: how they hung on the bridge and how line 5 went is not known to us.
// The tracks along the quay, at Portagem and at Praça 8 de Maio, and the railway beside them, are traced from the town plan of 1960
// (coimbra-46), good to 1-2 m; at Praça 8 de Maio it lies some 5 m too far west. Elsewhere: the right-hand side of the street,
// by the way the cars went (gaps1-540, gaps1-582), how far from the kerb is a guess. Dossier: sites/coimbra-timeline/dossiers/year-1960.md

type Way = Pick<Street, 'id' | 'line'>;
const last = <T>(list: readonly T[]) => list[list.length - 1];
/** The same way `u` metres to the right of it for who goes along it. */
function beside(line: readonly P[], u: number): P[] {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (b[1] - a[1]) / l * u, p[1] + (b[0] - a[0]) / l * u];
  });
}
/** From a to b along the street with no two points nearer than 8 m: a street of today has many in its bends. */
function course(line: readonly P[], a: P, b: P): P[] {
  const all = along(line, a, b), kept = [a];
  for (const p of all.slice(1, -1)) if (Math.hypot(p[0] - last(kept)[0], p[1] - last(kept)[1]) > 8 && Math.hypot(p[0] - b[0], p[1] - b[1]) > 8) kept.push(p);
  return [...kept, b];
}
/** Where the line through a and b meets that through c and d. */
function cross([a, b]: readonly P[], [c, d]: readonly P[]): P {
  const ux = b[0] - a[0], uz = b[1] - a[1], vx = d[0] - c[0], vz = d[1] - c[1], t = ((c[0] - a[0]) * vz - (c[1] - a[1]) * vx) / (ux * vz - uz * vx);
  return [a[0] + ux * t, a[1] + uz * t];
}
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const HALF = 1.23;
/** In the narrow streets the trolleybus kept near the track, on the side away from the kerb: a guess. */
const BUS = { off: [1, 1] as [number, number] };

// Rua Olímpio Nicolau has two tracks. The northern one comes down and goes round the Inquisition into Rua da Sofia, the southern one
// comes up from Visconde da Luz.
const FORK: P = [-208.7, -280.2], LOWER_END: P = [-294, -265.2];
// (where the two tracks are one section, its ends are square to the street)
const DOWN: readonly P[] = [beside([LOWER_END, FORK], -HALF)[0], [-208.67, -281.43]], UP: readonly P[] = [beside([LOWER_END, FORK], HALF)[0], [-208.73, -278.97]];
const FROM_LUZ: P = [-287.85, -182.7], HALL: readonly P[] = [[-288.4, -210], [-289.3, -236]], AT_HALL = bend(HALL[1], cross(HALL, UP), UP[1], 15);
// The round of the lower town keeps to the right of each street.
const SOFIA = beside([[-315, -275.7], [-559.9, -631.8]], 2.6), MANUEL = beside([[-507.9, -557.1], [-646.5, -461.3]], 1.7), AVENUE = beside([[-651.1, -434.4], [-648.5, -421.7]], 3.4);
const TO_SOFIA = bend(DOWN[1], cross(DOWN, SOFIA), SOFIA[1], 14), TO_MANUEL = bend(SOFIA[0], cross(SOFIA, MANUEL), MANUEL[1], 12), BUS_TO_SOFIA = bend(HALL[1], cross(HALL, SOFIA), SOFIA[1], 18), TO_AVENUE = bend(MANUEL[0], cross(MANUEL, AVENUE), AVENUE[1], 12);
// On to the shed in the old gasworks, closed in 1972: down Rua João Machado, which was not there in 1934, and across to its mouth.
const SHED = beside([[-570.4, -642.3], [-603.7, -600.8]], 2.6), MOUTH: P = [-640.5, -568.1], TO_SHED = [...bend(TO_MANUEL[0], cross(SOFIA, SHED), SHED[1], 12), ...bend(SHED[0], SHED[1], MOUTH, 30), ...bend(SHED[1], MOUTH, [-650, -575], 11)];
// Before Estação Nova the plan ends; how the track turned there is a guess.
const BEFORE: P = [-487.4, -24.8], STATION: P = [-524, 50], LEAVE: P = [-504, 84];
const TO_STATION = bend(BEFORE, [-472.1, 14], STATION, 12), AT_STATION = bend(last(TO_STATION), STATION, LEAVE, 11);

// Along the quay, and where the way to the depot parts from that to Rua Ferreira Borges, round the garden.
const PARTS: P = [-384.8, 192.2], MID: P = [-430, 155.1];
const QUAY: P[] = [LEAVE, [-487.5, 109.3], [-478, 117], [-465.5, 127], [-449, 140.3], [-439, 148], MID], ON_QUAY: P[] = [MID, [-421.5, 162], [-406.1, 175], [-388.9, 188.6], PARTS];
const ISLAND_MAST: P = [-509.5, 84.5];
/** The two posts before the station: a dark one at the corner by the river (gaps1-337, 1954, its camera from the front of the station: 1-2 m), a white one with a lamp to either hand on the other side
 * (commons-146, 1969, good to 3 m; in 1954 it was not there, for 1960 it is taken from the masts of the quay, which are like it). */
const STATION_POSTS: readonly [P, P] = [[-536.4, 58.2], [-519.3, 31.9]];
/** The post with a lamp in the open ground north of the Arcos do Jardim (commons-14, 1964). Its camera from the edges of four arches, whose places are known, and a lens of 50 mm: the post good to 8 m along the view. */
const ARCOS_MAST: P = [472.2, 240.4];
/** A mast of the trams on the sand of the Praça da República, in its north-east corner (commons-134, 1962). */
export const REPUBLICA_MAST: P = [543.4, -77.7];
export const ARCOS_HEAD: P = [471.3, 239.6];
/** The thick post before the arch of honour, on the side of the town (arquin-24625, 1951-53; commons-125, 1964; commons-126, 1968). The camera of the slide from the arches and the round corner of no. 2185: along its
 * ray good to 0.3 m. How far out on it: a man who stands level with its foot is 129 px tall there, 1.68 m, so 50 m, good to 4 m; the ray of commons-125 gives 42 m, good to no more than 20. It stands in the fork of
 * the two tracks, clear of both. 9.6 m high, by the same man. */
export const ARCH_POST = { at: [498.6, 262.8] as P, high: 9.6 };
/** The posts of 1960 on the colour slides: dark green. Against white walls in the same light 83 95 83 (arquin-24625) and 49 94 110 (commons-126); this paint is 75 104 95. Those of 1934 have no picture in colour. */
const GREEN = 'bronzePatina';
/** The two posts before the villas of Cruz de Celas: an arm over the roadway and, lower, a globe (delcampe-441037247, Hilda 17; its camera from the corners of the villas and the kerb of the plan of 1960: 3 m). */
export const CELAS_MASTS: readonly P[] = [[1067.4, -492.6], [1079.3, -513.8]];
/** The two tracks there, each 2.6 m from its kerb (the same card: rails 2.1 and 3 m from the kerb of the villas; the kerbs off the plan of 1960). The curve of 1934 between them is not on the card. */
const CELAS_NORTH: P[] = [[962, -488.2], [985.2, -491.4], [1008, -491], [1021, -491.3], [1033.5, -496.3], [1043.9, -499.6], [1052, -503.3], ...bend([1052, -503.3], [1071.5, -513.5], [1085, -535.4], 25), [1085, -535.4]];
const CELAS_SOUTH: P[] = [[1051.8, -473.1], [1054.6, -478.6], [1060, -485.4], [1071, -505], [1077.5, -516.6], [1081, -524.5], [1085, -535.4]];
/** The white masts along it, some 30 m apart: a pair across the avenue, and on those by the houses a street lamp on an arm (coimbra-68, 124, 131).
 * By the station the first two on the river's side and the one on the island of the shelter have a lamp to either hand (delcampe-301117329, whose
 * camera was found from the houses and the plan of 1960: the masts good to 2 m; also delcampe-874482121). Those nearer to the bridge have none (delcampe-2106582951). */
/** From the post to the lamp, m, against the height of the posts on delcampe-1265799188 and 301117329. */
export const LAMP_ARM = 1.55;
const QUAY_MASTS = (() => {
  const way = pathOf([...QUAY, ...ON_QUAY.slice(1)]), rows = { town: [] as P[], river: [] as P[], heads: [] as P[] };
  const pair = ([x, z]: P, s: number) => { const { nx, nz } = way.spot(s); for (const u of [-LAMP_ARM, LAMP_ARM]) rows.heads.push([x + nx * u, z + nz * u]); };
  for (let s = 20; s < way.length - 4; s += 30) { const p = way.spot(s), at = (u: number): P => [p.x + p.nx * u, p.z + p.nz * u]; rows.town.push(at(-10.4)); rows.river.push(at(7.2)); rows.heads.push(at(LAMP_ARM - 10.4)); }
  rows.river.slice(0, 2).forEach((p, i) => pair(p, 20 + 30 * i)); rows.river.unshift(ISLAND_MAST); pair(ISLAND_MAST, 0);
  const [x, z] = STATION_POSTS[1]; rows.heads.push([x + 1.45, z - 0.55], [x - 1.45, z + 0.55]);
  return rows;
})();
/** The lamps of the quay, for their light. */
export const QUAY_HEADS = QUAY_MASTS.heads;
const masts = (here: (x: number) => boolean) => ({ posts: [...QUAY_MASTS.town, ...QUAY_MASTS.river].filter(([x]) => here(x)), heads: QUAY_HEADS, pale: true, bare: true });
const GARDEN: P[] = [PARTS, [-380.1, 195.7], [-375.5, 198.4], [-369.5, 200.1], [-362.5, 200.2], [-355.8, 198.6], [-346.8, 194.5], [-335, 187.3], [-322.3, 179.1], [-315.9, 174.4], [-309.6, 168.4], [-304.9, 161.8], [-301.9, 155], [-300.2, 149]];
const DEPOT_WAY: P[] = [PARTS, [-376.6, 198.4], [-367.8, 205.6], [-359.4, 212.3], [-351.4, 218.9], [-340.2, 227.3], [-329.2, 235.2], [-317.3, 244.2], [-308.8, 251.5], [-303.2, 256.4]];
// (on the plan it lies 2-3 m nearer to the river in Avenida Navarro than here, where the street is narrower)
const DEPOT: readonly P[] = beside([[-62.3, 470.9], [30.7, 553.9]], 5.2), AT_DEPOT: P = [-12, DEPOT[0][1] + (-12 - DEPOT[0][0]) * (DEPOT[1][1] - DEPOT[0][1]) / (DEPOT[1][0] - DEPOT[0][0])];
/** (Before the station it passes the island of the tram stop and crosses the roadway, along the wing of the station by the river: the plan of 1960 and the card delcampe-301117329, good to 2 m.) */
export const TRAIN: P[] = [[-559.4, 44.1], ...bend([-559.4, 44.1], [-539.5, 65.3], [-505, 97.5], 90), ...bend([-539.5, 65.3], [-505, 97.5], [-487.5, 114.5], 90), [-487.5, 114.5], [-478, 122.2], [-465.5, 132.2], [-449, 145.5], [-430, 160.5], [-421.5, 167.2], [-400, 184.9], [-388.1, 193.5], [-383.4, 197.3], [-374.8, 204.2], [-366.3, 211], [-357.8, 218.1], [-346.4, 228], [-335.5, 236.8], [-325.5, 245.4], [-310.8, 259.2], [-300, 268.8], [-290, 278]];

// The Arcos do Jardim: to the garden's alley as in 1934, and, from 1959, under the arch of honour to Rua de Santa Teresa.
const ARCH: P = [495.2, 262], CUMEADA: P = [968, 233.5], TERESA = bend([686, 322], [724, 292], [788.2, 274.8], 30);
const AT_CUMEADA = bend([885.3, 247.4], cross([[885.3, 247.4], [951.9, 262.9]], [[959.7, 250.2], CUMEADA]), CUMEADA, 12);
// through the village of Olivais as on the plan of 1960 (Gonçalves 2010, fig. 32, PDF p. 80), where the tram is drawn in the street
const OLIVAIS: P[] = [[1745.9, -915.6], [1755.3, -923.9], [1761.7, -933.7], [1771, -948.5], [1776.3, -955.3], [1781.7, -960.7], [1791, -966.1], [1800.4, -970.1], [1807.1, -971.5], [1832.6, -970.2], [1858, -967.6], [1872.8, -966], [1894.2, -966.1]];
/** On the road to Tovim the track kept to the northern edge, with the whole roadway on its other side: its middle 1.65 m from the edge of the setts (commons-140 of 1968 by the two houses at
 * 2474, -724; commons-143 of 1969 under Santo António). Along the older western part, where houses stand 3.1 m from the middle of the road, it is a metre nearer to it: a guess. Metres to the left of who goes to Tovim. */
export const NORTH = 2.5;
const NORTH_WEST = 1.5;
const TOVIM = (() => {
  const a: P = [2289.3, -895.6], b: P = [2324, -934.1], c: P = [2344.5, -942.9], d: P = [2354.3, -943], e: P = [2379.5, -932.4], f: P = [2397.9, -891.4];
  const [ab, bc, cd, de, ef] = ([[a, b], [b, c], [c, d], [d, e], [e, f]] as P[][]).map((l) => beside(l, -NORTH));
  return [...bend(ab[0], cross(ab, bc), cross(bc, cd), 20), ...bend(cross(cd, de), cross(de, ef), ef[1], 19)];
})();
/** The way west of its bends, from the middle of the village street over to the northern edge. */
function westOfTovim(line: readonly P[]): P[] {
  const all = course(line, last(OLIVAIS), [2289.3, -895.6]), out = all.map(([x], i) => beside(all.slice(Math.max(0, i - 1), i + 2), -NORTH_WEST * clamp01((x - 1894) / 60) - (NORTH - NORTH_WEST) * clamp01((x - 2216) / 50))[i ? 1 : 0]);
  return [last(OLIVAIS), ...out.slice(1), TOVIM[0]];
}

/** The corner by Rua de Entre-Muros, where the track of Rua Padre António Vieira turns down to the square. */
const VIEIRA = bend([318, -74.7], [351.5, -46.4], [390.4, -91.7], 11), /** its end at the head of Couraça dos Apóstolos */ MUSEU: P[] = [[33.8, -136.1], ...bend([33.8, -136.1], [31.1, -151.8], [61.3, -169.6], 14)];

/** The tracks of 1960 in a street, by its id; none in the others. */
export function tramSections1960({ id, line }: Way): Section[] {
  const as = (old: string) => tramSections({ id: old, line });
  switch (id) {
    // the round of the lower town
    case 'rua-da-sofia':
      return [
        { line: [DOWN[1], ...TO_SOFIA, ...TO_MANUEL], bus: { ...BUS, line: [last(BUS_TO_SOFIA), ...TO_MANUEL] } },
        { line: [TO_MANUEL[0], ...TO_SHED, [-650, -575]] },
      ];
    case 'rua-doutor-manuel-rodrigues':
      return [{ line: [last(TO_MANUEL), ...TO_AVENUE], bus: BUS }];
    case 'avenida-fernao-de-magalhaes':
      return [{ line: [last(TO_AVENUE), ...beside(course(line, [-648.5, -421.7], [-484.4, -26.6]), 3.4).slice(1, -1), BEFORE, ...TO_STATION], bus: BUS }];
    case 'largo-das-ameias':
      return [{ line: [last(TO_STATION), ...AT_STATION, LEAVE], posts: [[-495, 24], ...STATION_POSTS], heads: QUAY_HEADS, pale: [STATION_POSTS[1]], bus: { off: [1, 3.3] } }];
    case 'avenida-emidio-navarro-oeste-1954': // the trolleybus on the side of the houses (coimbra-131)
      return [{ line: QUAY, ...masts((x) => x < MID[0]), bus: { off: [3.3, 3.3] } }];
    case 'largo-da-portagem':
      return [
        { line: ON_QUAY, ...masts((x) => x >= MID[0]), bus: { off: [3.3, 3.3] } },
        { line: GARDEN, posts: [[-371.5, 186.4], [-349.6, 201.2], [-345, 183.3], [-328.3, 171.6], [-311.6, 177.6]], bare: true, pale: true, bus: { off: [3.3, 1] } },
        { line: DEPOT_WAY, posts: [[-333.9, 223.7], [-322.7, 232.3], [-356.6, 228], [-297.5, 245]], bare: true, pale: true },
      ];
    case 'rua-ferreira-borges': // one way, northwards
      return [{ line: [last(GARDEN), [-285.8, 33.5], [-285, 0], [-282.2, -23], [-282, -29]], bus: BUS }];
    case 'rua-visconde-da-luz':
      return [{ line: [[-282, -29], [-282.6, -34], [-284.4, -41], [-286.6, -110], [-287.9, -170], FROM_LUZ], bus: BUS }];
    case 'praca-8-de-maio':
      return [{ line: [FROM_LUZ, ...HALL, ...AT_HALL, UP[1]], posts: [[-303.5, -240]], bus: { ...BUS, line: [FROM_LUZ, HALL[0], ...BUS_TO_SOFIA] } }];
    case 'rua-olimpio-nicolau-rui-fernandes':
      return [{ line: along(line, FORK, [27.1, -289.8]), two: [[-Infinity, Infinity]] }, ...as('rua-olimpio-nicolau-rui-fernandes-1889').slice(1)];
    // to the depot in Rua da Alegria
    case 'avenida-emidio-navarro':
      return [{ line: [last(DEPOT_WAY), ...beside(course(line, [-285.3, 261.6], [-62.3, 470.9]), 5.2), AT_DEPOT] }];
    case 'rua-da-alegria': {
      const corner = cross(DEPOT, [[5, 500], [5, 560]]);
      return [{ line: [[45.9, 494.6], ...bend([45.9, 494.6], [47.6, 513.4], corner, 10), ...bend([47.6, 513.4], corner, AT_DEPOT, 12), AT_DEPOT] }];
    }
    // as in 1934, but for the pair of posts before the garden of Sá da Bandeira
    case 'avenida-sa-da-bandeira-norte':
      return as(id).map((section) => ({ ...section, twins: undefined }));
    case 'praca-da-republica': // and the dark mast on a block of concrete at the north-east corner of the sand (commons-134, 1962: to 1 m)
      return as(id).map((section, i) => i === 1 ? { ...section, posts: [...section.posts!, REPUBLICA_MAST], shod: [REPUBLICA_MAST] } : section);
    case 'avenida-sa-da-bandeira-head': case 'avenida-sa-da-bandeira-sul':
    case 'rua-lourenco-de-almeida-azevedo': case 'caminho-dos-olivais': case 'caminho-dos-olivais-1960':
    case 'rua-da-manutencao-militar': case 'rua-de-saragoca': case 'rua-doutor-antonio-jose-de-almeida': case 'rua-antonio-jose-de-almeida': case 'rua-antonio-jose-de-almeida-2':
    case 'avenida-marnoco-e-sousa': case 'avenida-dias-da-silva':
      return as(id);
    // line 1-Museu, up to the head of Couraça dos Apóstolos
    // (on the card of 1956, delcampe-1307604158, the posts stand by the wall of the Jesuits' garden and hold an arm of about 3.7 m over the roadway)
    case 'rua-padre-antonio-vieira-1960':
      return [{ line: [...MUSEU, ...along(line, [61.3, -169.6], VIEIRA[0]).slice(0, -1), ...VIEIRA], toward: [200, 0], mains: 'arms' }];
    case 'rua-padre-antonio-vieira-1960-2':
      return [{ line: [VIEIRA.at(-1)!, ...bend([351.5, -46.4], [390.4, -91.7], [340, -129.4], 12), [340, -129.4]] }];
    case 'rua-augusto-rocha': {
      return as(id).slice(0, 1);
    }
    case 'largo-da-cruz-de-celas': {
      // (on the card none stands in the open mouth of the two streets)
      const off: [number, number, number][] = [[1058, -493, 16], [1079.3, -513.8, 9]], [north, south] = as(id);
      return [{ ...north, line: CELAS_NORTH, off }, { ...south, line: CELAS_SOUTH, off, posts: [...CELAS_MASTS], arms: true, mains: 'rows' }];
    }
    case 'rua-alexandre-herculano': {
      const [{ line: old }] = as(id), corner = old.findIndex(([, z]) => z > 218), turn = old.findIndex(([x]) => x < 486);
      return [
        { line: [...old.slice(0, turn), [486.5, 261.9]], two: [[-Infinity, -62]] },
        { line: [old[corner], [496.3, 233], [495.6, 248], ARCH], posts: [ARCOS_MAST], shod: [ARCOS_MAST], heads: [ARCOS_HEAD], span: 24, stout: [ARCH_POST] },
      ];
    }
    case 'estrada-de-santana': // under the arch of honour
      return [{ line: [ARCH, [495.6, 286], ...course(line, [497.2, 335.9], [686, 322]), TERESA[0]] }];
    case 'rua-de-santa-teresa':
      return [{ line: [...TERESA, ...course(line, [788.2, 274.8], [885.3, 247.4]), ...AT_CUMEADA, CUMEADA], posts: [[948.3, 250.3]], off: [[945.6, 253.8, 6]] }]; // (the post at the corner by commons-145, 1963)
    case 'alameda-do-jardim-botanico-west-1960': // under the arches and west of the two narrow islands, along the fence of the garden
      return [{ line: [[486.5, 261.9], ...bend([486.5, 261.9], [449.3, 257.4], [452.4, 280], 13), ...course(line, [452.4, 280], [519, 596])] }];
    // line 7, to Tovim, from 28 May 1954
    case 'rua-capitao-luis-gonzaga':
      return [{ line: [...course(line, [1628, -847.6], [1733.5, -904.6]), OLIVAIS[0]] }];
    case 'rua-capitao-luis-gonzaga-1960':
      return [{ line: OLIVAIS }];
    case 'rua-brigadeiro-correia-cardoso':
      return [{ line: westOfTovim(line) }];
    case 'rua-brigadeiro-correia-cardoso-4':
      return [{ line: TOVIM }];
    case 'rua-brigadeiro-correia-cardoso-2':
      return [{ line: [last(TOVIM), ...beside(course(line, [2397.9, -891.4], [2578.1, -622.6]), -NORTH)], mains: 'rows' }];
  }
  return [];
}

/** The railway to Lousã in the paving of the quay, a second track beside the tram's (coimbra-68, coimbra-124, portugal-73); no wires over it. */
export function trainSections1960({ id }: Pick<Street, 'id'>): Section[] {
  const to = TRAIN.findIndex(([x]) => x === MID[0]);
  return id === 'avenida-emidio-navarro-oeste-1954' ? [{ gauge: 1.668, line: TRAIN.slice(0, to + 1) }] : id === 'largo-da-portagem' ? [{ gauge: 1.668, line: TRAIN.slice(to) }] : [];
}

/** The tracks of a year in a street. Only the slices of 1934 and 1960 have any. */
export const tramsIn = (way: Way, year: number): Section[] => year === 1934 ? tramSections(way) : year === 1960 ? tramSections1960(way).map((s) => ({ ...s, paint: GREEN })) : [];
export const trainsIn = (way: Pick<Street, 'id'>, year: number): Section[] => year === 1934 ? trainSections(way) : year === 1960 ? trainSections1960(way) : [];
