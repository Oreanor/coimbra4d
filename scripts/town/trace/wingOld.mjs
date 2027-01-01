// What wing.mjs cannot read off today's map by itself: the old roads of the wing, the railway and the busway, bridges, and corrections by hand.
// Lines: { osm: ways of the map one after another, a minus: turned round } | { legs: [{ via: places the shortest course over the map's ways goes by } | { line: as it is }] } | { line }.
/** ways of OpenStreetMap that are not drawn, by their number */
export const SKIP = new Set([
  762572917, // the stairs of the footbridge over the Avenida da Guarda Inglesa: flat on the land they cut the pavement; drawn with the bridge in lib/town/guarda571.ts
  95994515, 95994516, // the ring road under Rotunda do Tovim, which lies on the land: the road stops at the ring on both sides
  23103962, 23103977, 174739191, // the same under the ring at the south end of the bridge Rainha Santa Isabel’s ways
  821670311, // the drive-through of a restaurant
  206969281, 206969481, 1590491972, 1590491973, 1590491974, 1590491975, 1590491976, 1590491977, 1590491978, 1590491979, 1590491980, 1590491987, 1590491988, 1590491989, 1590491990, 1590491991, // the two stairs of Santo António dos Olivais, drawn as buildings (olivais-stair, olivais-cemetery-stair)
  1545645542, // the way in the cemetery there, by hand (BY_HAND)
  15419279, // the side way of Avenida Bissaya Barreto by the chapel of Senhor dos Remédios, a row of its own (avenida-doutor-bissaya-barreto-2)
  155636127, // the west end of the weir bridge, a row of its own (ponte-acude)
  143429643, // twelve metres of path over the ring of Praça da Fonte da Talha
]);
/** bridges of the map that only carry a street over a path: drawn as streets on the land. All on the ring of Praça da Fonte da Talha. */
export const LAND = new Set([641678763, 364797178, 364797166]);
/** ways without a name that are drawn though no house needs them: without them a named street hangs in the air */
export const JOIN = new Set([58336114, 174739372, 1132029738, 225342160, 81913029, 174858347, 174739350]);
/** Nearer than 1050 m to the forum the streets have been drawn by hand: only these are missing there (names, or ways of the map). */
export const CORE = new Set(['Rua do Arnado', 'Rua do Carmo', 'Rua das Parreiras', 'Rua de Aveiro', 'Rotunda da Guarda Inglesa', 699522734]);
/** m from house to house, or with the pavements, where it was measured: name -> { group or all } */
export const WIDE = {};

const OSM = 'line: © OpenStreetMap contributors';
// The two plans that show the wing before it was built over; only facts are read off them.
//   C34: "Planta de reconstituição de Coimbra, c. 1934", drawn after the plan of 1934 (Calmeiro 2021, drawing 13); laid on our metres by the houses that stood then, good to some 5 m; it reaches x 2100, z 1050.
//   P50: "Plano Regulador de Coimbra, Zonamento", 195?: what stood is in black; laid on our metres (sites/coimbra-timeline/data-in/wing_plan.py), good to some 10 to 30 m.
const C34 = 'plan of the town about 1934 in Calmeiro 2021', P50 = 'plan of zones of the 1950s, in black what there was', TODAY = 'today’s road on its line, © OpenStreetMap contributors';
/** An old way that nobody drew before the 1930s. */
const before = (why) => `guess: ${why}; ${TODAY}`;
/**
 * Old roads. `spans`: [from, to, trust, kind, width, source]; the row's id gets the year it begins in. Their widths are guesses throughout: 3 to 5 m for cart roads.
 * All end in 1945: from then on they are today's streets (wing.mjs).
 */
export const OLD = [
  { id: 'estrada-da-beira-portela', legs: [{ line: [[1499.7, 894.1], [1555, 914], [1575, 917.5], [1588, 922], [1603, 927.5]] }, { via: [[1700, 960], [1924, 1075], [1957, 1290], [1961, 1696], [1964, 1879], [2033, 2050], [2060, 2101]] }, { via: [[2099, 2224], [2121, 2353], [2154, 2446], [2246, 2629]] }, { line: [[2262, 2648], [2285, 2660], [2330, 2664], [2380, 2668], [2430, 2677], [2461, 2694]] }], spans: [
    [1500, 1868, 'guess', 'road', 4.5, before('the old way from Coimbra past what is now Calhabé to the crossing of the Mondego at Portela, where the road of 1868 runs')],
    [1868, 1945, 'known', 'road', 9, `Estrada da Beira, begun in 1868, by the right bank and the bridge of Portela (Calmeiro 2021, p. 96 and note 174); its line: ${P50}; ${TODAY}; the width is a guess`]] },
  { id: 'estrada-da-beira-velha-leste', legs: [{ line: [[687, 695.3]] }, { via: [[700, 706], [800, 704], [945, 712], [1040, 706], [1180, 762], [1310, 800]] }, { line: [[1345, 846.7]] }], spans: [
    [1500, 1868, 'guess', 'road', 4.5, before('the old road to Beira went down to the Alpenduradas (Nogueira Gonçalves, 1952) and on to Calhabé')],
    [1868, 1945, 'restored', 'lane', 5, `Rua das Alpenduradas and Rua do Teodoro: ${C34}; ${P50}; ${TODAY}`]] },
  { id: 'caminho-dos-olivais-igreja', legs: [{ line: [[1604.5, -835.7]] }, { via: [[1614, -834], [1724, -888], [1760, -938], [1806, -968]] }], spans: [
    [1217, 1900, 'guess', 'road', 4.5, before('on to the church of the friars of Santo António dos Olivais (1217)')],
    [1900, 1945, 'known', 'street', 8, `${C34}; ${TODAY}; the width is a guess`]] },
  { id: 'estrada-do-tovim', legs: [{ via: [[1806, -968], [1870, -965], [2010, -950], [2165, -905], [2270, -890], [2335, -950], [2400, -830], [2530, -640], [2590, -590], [2720, -560]] }], spans: [
    [1500, 1900, 'guess', 'road', 4, before('the way from Olivais to the village of Tovim')],
    [1900, 1945, 'restored', 'road', 5, `its beginning: ${C34}; all of it as a main road: ${P50}; ${TODAY}`]] },
  { id: 'estrada-de-eiras', legs: [{ via: [[1208, -636], [1310, -870], [1345, -1000], [1352, -1250], [1372, -1540]] }], spans: [
    [1500, 1900, 'guess', 'road', 3.5, before('the way north from Celas to Eiras')],
    [1900, 1945, 'known', 'road', 5.4, `to z -1300 on the ${C34}, all of it on the ${P50}; ${TODAY}; the width is a guess`]] },
  { id: 'caminho-de-lordemao', legs: [{ via: [[1724, -888], [1660, -1000], [1574, -1290], [1540, -1430], [1480, -1540]] }], spans: [
    [1700, 1900, 'guess', 'road', 4, before('the way north from Olivais')],
    [1900, 1945, 'known', 'road', 5, `${C34} and ${P50}; ${TODAY}; the width is a guess`]] },
  { id: 'calcada-do-gato', legs: [{ line: [[1758.2, -926.5]] }, { via: [[1760, -938], [1785, -1010], [1790, -1250], [1880, -1360], [1995, -1330], [1900, -1500]] }], spans: [
    [1700, 1900, 'guess', 'lane', 3.5, before('the steep way down from Olivais to São Romão')],
    [1900, 1945, 'restored', 'lane', 4, `${P50}; ${TODAY}`]] },
  { id: 'calcada-do-espirito-santo', legs: [{ via: [[1806, -968], [1880, -1085]] }, { line: [[1930, -1140], [1990, -1190], [2085, -1191], [2140, -1190]] }], spans: [
    [1700, 1900, 'guess', 'lane', 3, 'guess: the lane from the friars’ church to the chapel of Espírito Santo, as the plan of about 1934 has it'],
    [1900, 1945, 'restored', 'lane', 4, `traced off the ${C34}`]] },
  // The steep lane on down to the chapel of the Holy Spirit (lib/town/monuments/espiritoErmida.ts): Vasconcelos 1932 tells of it, no old plan shows its foot; the line is that of today's Calçada do Espírito Santo.
  { id: 'caminho-da-ermida-do-espirito-santo', legs: [{ via: [[1806, -968], [1880, -1085]] }, { line: [[1930, -1140], [1934, -1170], [1938, -1192], [1945, -1221], [1947, -1240], [1957, -1259], [1965, -1255], [1974, -1244], [1996, -1231], [2014, -1219], [2017, -1214.5]] }], spans: [[1372, 1700, 'guess', 'lane', 3, before('the steep lane from the friars’ church down to the chapel, told of by Vasconcelos in 1932')]] },
  { id: 'caminho-da-ermida-do-espirito-santo-fundo', line: [[1930, -1140], [1934, -1170], [1938, -1192], [1945, -1221], [1947, -1240], [1957, -1259], [1965, -1255], [1974, -1244], [1996, -1231], [2014, -1219], [2017, -1214.5]], spans: [[1700, 1945, 'guess', 'lane', 3, before('the foot of the steep lane to the chapel, told of by Vasconcelos in 1932')]] },
  { id: 'rua-do-brejo', line: [[2072, -935], [2078, -962], [2100, -1100], [2150, -1212], [2200, -1312], [2225, -1362]], spans: [[1900, 1945, 'restored', 'lane', 4, `traced off the ${P50}`]] },
  { id: 'caminho-de-sao-sebastiao', legs: [{ via: [[2204, -892], [2300, -780], [2330, -640], [2300, -520], [2230, -330], [2160, -110]] }, { line: [[2100, 40], [2085, 156]] }], spans: [[1900, 1945, 'restored', 'lane', 4, `the ${P50}; in part ${TODAY}`]] },
  { id: 'caminho-do-tovim-de-baixo', line: [[1479.1, 42.7], [1560, 92], [1650, 155], [1740, 214], [1850, 205], [1960, 185], [2050, 152], [2150, 165], [2230, 125], [2330, 20], [2440, -130], [2480, -105], [2600, -190], [2720, -240]], spans: [[1900, 1945, 'restored', 'lane', 4, `traced off the ${P50}; its beginning: ${C34}; built over since`]] },
  { id: 'rua-da-maozinha', legs: [{ via: [[1724, -888], [1795, -740], [1798, -620], [1660, -640]] }, { line: [[1622, -630.5]] }], spans: [[1900, 1945, 'known', 'lane', 5, `${C34}; ${TODAY}; the width is a guess`]] },
  { id: 'rua-visconde-de-montessao', legs: [{ via: [[1880, -962], [1945, -870], [1955, -750], [1968, -560]] }], spans: [[1900, 1945, 'known', 'lane', 5, `${C34}; ${TODAY}; the width is a guess`]] },
  { id: 'caminho-do-cidral', line: [[1303.5, 309.4], [1342, 317], [1425, 337], [1454, 354], [1458, 458], [1400, 473], [1360, 512], [1352, 575], [1379, 583], [1400, 750], [1410, 804], [1423, 870.6]], spans: [
    [1700, 1873, 'guess', 'lane', 3, 'guess: the way from the Cidral down to the road, as the plan of about 1934 has it (Calmeiro 2021)'],
    [1873, 1945, 'restored', 'lane', 4, `traced off the ${C34}; built over since`]] },
  { id: 'caminho-da-vila-marini', line: [[1410, 804], [1442, 787], [1600, 658], [1562, 550], [1517, 400], [1512, 338], [1454, 354]], spans: [[1900, 1945, 'restored', 'lane', 4, `traced off the ${C34}; built over since`]] },
  { id: 'ladeira-do-chao-do-bispo', legs: [{ line: [[1458, 881.4], [1471, 854], [1621, 775], [1658, 721], [1733, 679], [1800, 667], [1892, 617], [1950, 558], [2017, 479], [2090, 486], [2135, 508], [2168, 513]] }, { via: [[2260, 545], [2400, 572], [2500, 600], [2620, 660]] }], spans: [
    [1500, 1900, 'guess', 'road', 3.5, before('the way from the road to Beira to the farms of Chão do Bispo')],
    [1900, 1945, 'restored', 'road', 4.5, `to x 2010 traced off the ${C34}, on from there: ${P50}; ${TODAY}`]] },
  { id: 'rua-da-casa-branca', legs: [{ line: [[1930, 1084]] }, { via: [[1960, 1066], [2100, 1080], [2270, 1160]] }, { line: [[2330, 1164], [2352, 1165], [2420, 1152], [2500, 1135]] }, { via: [[2560, 1125], [2690, 1072]] }], spans: [
    [1800, 1900, 'guess', 'road', 3.5, before('the way from the road to Beira to Casa Branca and Porteladinha')],
    [1900, 1945, 'restored', 'road', 4.5, `${P50}; ${TODAY}`]] },
  { id: 'caminho-do-areeiro', legs: [{ via: [[2060, 2101], [2150, 2062], [2222, 2039], [2290, 2020], [2460, 2000], [2530, 1976.5]] }], spans: [
    [1500, 1900, 'guess', 'road', 3.5, before('the way to the farms of Areeiro')],
    [1900, 1945, 'restored', 'road', 4.5, `${P50}; ${TODAY}`]] },
  { id: 'caminho-da-cheira', line: [[463.5, 1544], [560, 1585], [650, 1555], [760, 1495], [900, 1405], [1000, 1310], [1045, 1288], [1120, 1272], [1210, 1278], [1340, 1305], [1500, 1360], [1600, 1395], [1700, 1390], [1800, 1358], [1855, 1338], [1880, 1312], [1922, 1250], [1955.5, 1190]], spans: [
    [1700, 1900, 'guess', 'road', 3.5, 'guess: the way over the hill of Arregaça to the farm of Cheira, as the plan of the 1950s has it'],
    [1900, 1945, 'restored', 'road', 4.5, `traced off the ${P50}`]] },
  { id: 'travessa-da-lomba', line: [[965, 1058], [990, 1120], [1010, 1200], [1045, 1288]], spans: [[1900, 1945, 'restored', 'lane', 3.5, `traced off the ${P50}`]] },
  { id: 'estrada-da-arregaca', legs: [{ line: [[458.8, 1023.5], [459.8, 1031], [463.3, 1039], [464.6, 1047], [463.2, 1056], [455, 1075], [456, 1120], [452, 1205], [447, 1259], [432, 1330], [424, 1450], [416, 1560], [415, 1640], [440, 1690], [490, 1750], [520, 1795], [650, 1806], [760, 1828]] }, { via: [[835, 1850], [1000, 2060], [1100, 2180], [1280, 2335], [1330, 2400]] }], spans: [
    [1300, 1900, 'guess', 'road', 3.5, 'guess: the way by the river to Arregaça, where the canons of São Jorge held land in the 13th century, and on to their house; its line as on the plan of the 1950s'],
    [1900, 1945, 'restored', 'road', 4.5, `to x 760 traced off the ${P50}, on from there ${TODAY}`]] },
  { id: 'caminho-da-lomba-da-arregaca', legs: [{ via: [[772, 868], [800, 910], [925, 985], [965, 1058], [735, 1270], [600, 1400], [480, 1540]] }, { line: [[416, 1560]] }], spans: [[1900, 1945, 'restored', 'lane', 4, `${P50}; ${TODAY}`]] },
  { id: 'caminho-do-pinhal-de-marrocos', legs: [{ via: [[1966, 1905], [1905, 1965], [1850, 2060], [1740, 2110], [1510, 2130], [1450, 2220], [1340, 2320], [1280, 2335]] }], spans: [
    [1700, 1900, 'guess', 'road', 3.5, before('the way to the farm of Marrocos')],
    [1900, 1945, 'restored', 'road', 4.5, `${P50}; ${TODAY}`]] },
  { id: 'caminho-da-cumeada', line: [[1489.2, -699.3], [1503.3, -689], [1540, -682], [1592, -651], [1622, -630.5], [1651, -610], [1674, -587], [1704, -540], [1733, -487], [1756, -417]], spans: [[1900, 1945, 'restored', 'lane', 4, `traced off the ${C34}: before Rua Luís de Camões was laid out beside it`]] },
  // the branch of the railway from Coimbra to Lousã
  { id: 'linha-da-lousa', osm: [1379011132, 1547568560, 155716681, 174514362, -121183626, -1560642430, -1312481785, -56978407], spans: [[1906, 1945, 'known', 'road', 5, `the railway from Coimbra to Lousã, opened on 16 December 1906 (Calmeiro 2021), one line of broad gauge; closed in January 2010; ${OSM}`]] },
  { id: 'linha-da-lousa-portela', osm: [-58043417], spans: [[1906, 1945, 'known', 'road', 5, `the same railway beyond Alto de São João, which it goes through in a tunnel; ${OSM}`]] },
];
/** Rows of today by hand: the Metrobus (Sistema de Mobilidade do Mondego), on the bed of the railway. Its two short underpasses are drawn on the land, as crossings; the tunnel under Alto de São João is not drawn. */
const BUS = (opened) => `Metrobus, ${opened}; red asphalt, one or two lanes of 3.5 m (sites/coimbra-timeline/data-in/metrobus-2026.json); ${OSM}`;
export const BY_HAND = [
  { id: 'cemiterio-dos-olivais', from: 1925, trust: 'known', kind: 'lane', width: 2.5, osm: [-1545645542], source: `the way from the head of the stair into the cemetery of Santo António dos Olivais; ${OSM}; the year is a guess, that of the stair` },
  { id: 'metrobus-cais', from: 2026, trust: 'known', kind: 'road', width: 7, osm: [1379011132], source: BUS('to Portagem since 10 September 2026, from there on since 29 August 2025') },
  { id: 'metrobus-parque', from: 2025, trust: 'known', kind: 'road', width: 7, osm: [1547568560, 155716681], source: BUS('since 29 August 2025') },
  { id: 'metrobus-solum', from: 2025, trust: 'known', kind: 'road', width: 7, osm: [14489825], source: BUS('since 29 August 2025') },
  { id: 'metrobus-casa-branca', from: 2025, trust: 'known', kind: 'road', width: 7, osm: [-121183626, -1560642430, -1312481785], source: BUS('since 29 August 2025') },
  { id: 'metrobus-alto-de-sao-joao', from: 2025, trust: 'known', kind: 'road', width: 4, osm: [-56978407], source: BUS('since 29 August 2025') },
  { id: 'metrobus-vale-das-flores', from: 2025, trust: 'known', kind: 'road', width: 4, osm: [1357836103, 1357836102], source: BUS('since 29 August 2025') },
  { id: 'metrobus-vale-das-flores-2', from: 2025, trust: 'known', kind: 'road', width: 4, osm: [1357836104, 1357836105], source: BUS('since 29 August 2025') },
  { id: 'metrobus-vale-das-flores-3', from: 2025, trust: 'known', kind: 'road', width: 4, osm: [1357836100], source: BUS('since 29 August 2025') },
  { id: 'metrobus-vale-das-flores-4', from: 2025, trust: 'known', kind: 'road', width: 4, osm: [1357836101], source: BUS('since 29 August 2025') },
  { id: 'metrobus-portela', from: 2025, trust: 'known', kind: 'road', width: 4, osm: [-58043417], source: BUS('since 29 August 2025') },
];
/** Bridges. Those that begin with viaduto- or passagem- are drawn by lib/town/monuments/viaduct.ts, which has their heights. Their years are guesses by the roads they carry. */
const OVER = (what) => `stands: ${what}; ${OSM}; its width by the air photograph of 2025 (DGT); the year is a guess`;
export const BRIDGES = [
  { id: 'viaduto-ic2-norte', from: 1990, trust: 'known', kind: 'bridge', width: 11, osm: [393009923, 287832078], source: OVER('the IC2 northwards on piers from the weir bridge over Casa do Sal') },
  { id: 'viaduto-ic2-sul', from: 1990, trust: 'known', kind: 'bridge', width: 11, osm: [1039045355, 872758413, 1039045354, 21109704, 780719127], source: OVER('the IC2 southwards on piers over Casa do Sal to the weir bridge') },
  { id: 'viaduto-ic2-almegue', from: 1981, trust: 'known', kind: 'bridge', width: 12, osm: [762572964, 1043478588], source: OVER('the IC2 from the weir bridge to Almegue') },
  { id: 'viaduto-ic2-almegue-2', from: 1981, trust: 'known', kind: 'bridge', width: 9, osm: [174481699], source: OVER('the IC2 from Almegue to the weir bridge') },
  { id: 'viaduto-guarda-inglesa', from: 1981, trust: 'known', kind: 'bridge', width: 7, osm: [155636114], source: OVER('the way up from Guarda Inglesa to the weir bridge') },
  { id: 'viaduto-casa-do-sal', from: 1990, trust: 'known', kind: 'bridge', width: 7, osm: [18958843], source: OVER('the way down from the IC2 to Casa do Sal') },
  { id: 'viaduto-casa-do-sal-2', from: 1990, trust: 'known', kind: 'bridge', width: 7, osm: [21269391], source: OVER('the way up from Casa do Sal to the IC2') },
  { id: 'viaduto-casa-do-sal-3', from: 1990, trust: 'known', kind: 'bridge', width: 6, osm: [174858411], source: OVER('a way up beside it') },
  { id: 'viaduto-ic2-subida', from: 1990, trust: 'known', kind: 'bridge', width: 7, osm: [58470120], source: OVER('the way up to the IC2 towards the weir bridge') },
  { id: 'viaduto-ic2-arnado', from: 1981, trust: 'known', kind: 'bridge', width: 8, osm: [17521176, 308282651], source: OVER('the way from the weir bridge down into the lower town') },
  // (their western ends are cut where the bridge Rainha Santa Isabel begins, x 314)
  { id: 'viaduto-mendes-silva', from: 2004, trust: 'known', kind: 'bridge', width: 12, osm: [641678767], source: OVER('Viaduto da Avenida Mendes Silva, from the bridge Rainha Santa Isabel over Praça da Fonte da Talha, eastwards') },
  { id: 'viaduto-mendes-silva-2', from: 2004, trust: 'known', kind: 'bridge', width: 12, of: [364799666], line: [[644.3, 1797.3], [472.9, 1804.7], [394.5, 1806.7], [314, 1810.8]], source: OVER('Viaduto da Avenida Mendes Silva, westwards to the bridge Rainha Santa Isabel') },
  { id: 'viaduto-mendes-silva-descida', from: 2004, trust: 'known', kind: 'bridge', width: 7, osm: [286676079, 447270137], source: OVER('the way from the bridge Rainha Santa Isabel southwards') },
  { id: 'viaduto-mendes-silva-descida-2', from: 2004, trust: 'known', kind: 'bridge', width: 7, osm: [447270129], source: OVER('the way beside it to Avenida da Boavista') },
  { id: 'viaduto-mendes-silva-subida', from: 2004, trust: 'known', kind: 'bridge', width: 7, of: [362807545, 641678766, 641678765], line: [[426.3, 1848], [422, 1836.8], [414.7, 1822.4], [404.8, 1810.7], [395.3, 1803.9], [383.7, 1796.5], [375.3, 1793.7], [365.3, 1791.6], [350.8, 1791], [337.2, 1793.5], [328, 1796.5], [314, 1803.7]], source: OVER('the way from the south, under the viaduct and up to the bridge Rainha Santa Isabel westwards') },
  { id: 'viaduto-mendes-silva-acesso', from: 2004, trust: 'known', kind: 'bridge', width: 6, osm: [364797207], source: OVER('the way from Praça da Fonte da Talha to it') },
  { id: 'viaduto-fonte-da-talha', from: 2004, trust: 'known', kind: 'bridge', width: 10, osm: [780403108, 364797175], source: OVER('the west of the ring of Praça da Fonte da Talha') },
  { id: 'viaduto-fonte-da-talha-2', from: 2004, trust: 'known', kind: 'bridge', width: 6.5, osm: [121846521], source: OVER('the way from that ring southwards') },
  { id: 'viaduto-do-calhabe', from: 1985, trust: 'known', kind: 'bridge', width: 9, osm: [14620292], source: OVER('Viaduto do Calhabé over Rua do Brasil and the Metrobus, once the railway') },
  { id: 'viaduto-urbano-duarte', from: 2004, trust: 'known', kind: 'bridge', width: 14, osm: [23275772], source: OVER('Avenida Cónego Urbano Duarte over the Metrobus') },
  { id: 'viaduto-do-areeiro', from: 2004, trust: 'known', kind: 'bridge', width: 11, osm: [23027999], source: OVER('Rua do Areeiro over the ring road') },
  { id: 'passagem-vale-das-flores', from: 2000, trust: 'known', kind: 'bridge', width: 3, osm: [60786380], source: OVER('the footbridge over Avenida Mendes Silva') },
  { id: 'passagem-elisio-de-moura', from: 2000, trust: 'known', kind: 'bridge', width: 3, of: [206973852, 207146472], line: [[2360, -217.2], [2366.7, -214], [2415.5, -190.7], [2431.9, -226.9]], source: OVER('the footbridge over Avenida Elísio de Moura') },
  { id: 'viaduto-vaz-serra', from: 2000, trust: 'known', kind: 'bridge', width: 10, osm: [58868216], source: OVER('the ring road towards the river over the ways up to it') },
  { id: 'viaduto-vaz-serra-2', from: 2000, trust: 'known', kind: 'bridge', width: 10, osm: [58868218], source: OVER('the ring road from the river over the ways up to it') },
  { id: 'viaduto-alvaro-correia', from: 2000, trust: 'known', kind: 'bridge', width: 9, osm: [58868224], source: OVER('Rua Álvaro Correia over the ring road') },
  { id: 'viaduto-de-coselhas', from: 2000, trust: 'known', kind: 'bridge', width: 9, osm: [58868205], source: OVER('Estrada de Coselhas over the ring road') },
  { id: 'passagem-da-boavista', from: 2004, trust: 'known', kind: 'bridge', width: 2, of: [174739346], line: [[1225, 2907.6], [1251, 2911.6], [1250.8, 2914], [1223.6, 2910.2], [1216.2, 2956.3], [1243.2, 2960.2], [1243, 2962.6], [1218, 2958.9]], source: OVER('the footbridge over Avenida da Boavista, with its ramps') },
  { id: 'viaduto-da-ponte-da-portela', from: 2004, trust: 'known', kind: 'bridge', width: 16, line: [[2446, 2711], [2574.5, 2865]], source: `the new bridge of Portela, opened in June 2004 (Lusa/RTP, 3.6.2013); ${OSM}; its width by the air photograph of 2025 (DGT)` },
  { id: 'ponte-da-portela-1873', from: 1873, to: 1940, trust: 'known', kind: 'bridge', width: 7, line: [[2461.2, 2693.6], [2580.6, 2851]], source: `opened in July 1873, of iron, in place of a ferry (Lusa/RTP, 3.6.2013; Boletim da Academia de Belas-Artes 32); straight girders on a postcard of about 1910; ${OSM}; that they stood until about 1940 is a guess` },
  { id: 'ponte-da-portela-velha', from: 1940, trust: 'known', kind: 'bridge', width: 7.5, line: [[2461.2, 2693.6], [2580.6, 2851]], source: `the old bridge with its later steel arches, two photographs of José Joaquim, 1930-1975 (images/portugal); for walkers since about 2014; ${OSM}; the year of the arches is a guess` },
  { id: 'ponte-ferroviaria-da-portela', from: 1906, trust: 'known', kind: 'bridge', width: 6, osm: [-41997949], source: `the railway bridge of the line to Lousã, opened on 16 December 1906, in 2026 for the Metrobus; two photographs of José Joaquim, 1930-1975 (images/portugal); ${OSM}` },
];
