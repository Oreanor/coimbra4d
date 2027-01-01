// The colours of the town, by name. The names also say what a thing is made of: the engine's matterOf (src/world3d/landmarks/surface.ts)
// reads them (tile: rows of tiles; stone…, base: courses of ashlar; rough, foot: rubble; wall, white, ochre…: plaster; brick; glass; iron; paving, earth…).
// One material for all the town goes with each name: a new shade is a new name here, never a colour in a builder.

export const PALETTE: Record<string, string> = {
  // the hill's own yellowish limestone, dressed; older and greyer; in rubble
  stone: '#d2c3a0', stoneOld: '#b9ab8d', stoneDark: '#94886f', rough: '#b0a385', foot: '#a0947a', base: '#c4b592',
  // plaster
  white: '#ece6d8', plaster: '#ddd2bb', wall: '#d6c6a4', ochre: '#cfa963', pink: '#d3a08a', red: '#a65645', yellow: '#dcc07c', blue: '#a9b8c0', green: '#a8b196', orange: '#cf9468', rose: '#d9b7a8',
  // roofs, wood, ironwork, panes
  tile: '#b06a48', tileOld: '#a0725a', tilePale: '#bd8262', slate: '#5f6166', thatch: '#a08d62', lead: '#8d9094',
  // glazed tiles of blue and white, as they mix a little way off (the dome of Sé Velha)
  azulejo: '#8295ac',
  timber: '#6f5640', door: '#5d4a38', doorGreen: '#2c3d35', shutter: '#58705c', dark: '#2f2a26', iron: '#3a3a3c', glass: '#46545c',
  // an old house in its last state (Casa Medieval, off photographs of 2017 and 2025): its lime gone grey, sandy, black; the render under it; beams, frames and doors, rust, a jamb of yellow stone
  limeOld: '#e2dfd6', limeFaint: '#e4dccb', limeCream: '#d9d2c4', teotonioCream: '#dfd6ae', teotonioPale: '#ece6cf', teotonioPanel: '#b9c7b2', teotonioPier: '#6d8f73', limeSand: '#cfc5b1', limeTan: '#c5b79f', limeWarm: '#bba98c', limeAsh: '#d6d3ca', limeGrey: '#c8c4bb', limeSmoke: '#aeaaa1', limeDark: '#918d85', limeRose: '#cdb8b0', render: '#b8916a',
  // the pale green front of 1942 in Rua Doutor Manuel Rodrigues (off the views of June and September 2026)
  limeGreen: '#d3d8b8', limePeach: '#dfb28b', limeLemon: '#dcd6a4', limeLilac: '#aaa6c6', limeHotel: '#c9cce0', limeMoss: '#b3bb63', limeLagoon: '#8dbbd2', limeApricot: '#ecc9b0', limeButter: '#ecdab8', limeTerra: '#cf8d72', limeRaspberry: '#a3525f',
  // the houses of 2001-2002 in Rua Luís Lopes da Conceição (off the views of 2022)
  // Rua Guerra Junqueiro (off the views of June 2026): the raspberry plaster of nº 29, old varnished doors, the black and white tesserae of nº 48 from afar
  // Rua Dom Afonso Castelo Branco (off the views of September 2026): the small tiles of its three blocks, grey, brown and taupe, with rose, misty and straw fields; the orange plaster over the garage
  mosaicPearl: '#9ba19e', mosaicUmber: '#9d8468', mosaicTaupe: '#a29b8b', mosaicSand: '#b7ab92', mosaicRose: '#bda79b', mosaicMist: '#a2abb0', mosaicStraw: '#c2a97d', limeOchre: '#b0763f', gateGreen: '#457f50', stoneBuff: '#cbb999', bambooLeaf: '#a3ab52',
  // Rua Nicolau Chanterenne (off the views of September 2026): the coloured fields of its long blocks, lagoon tiles and ribbed green, moss, ash, clay and ochre; lattices of rusty red; jade panels over windows, bands of rosy brick
  mosaicLagoon: '#94b3ba', ribGreen: '#5b9961', ribMoss: '#7d906b', ribAsh: '#a79e95', ribClay: '#b7754d', ribOchre: '#cda473', latticeRust: '#8a5942', panelJade: '#73887d', brickRose: '#b9806a',
  // (limeDamask: nº 3 of Rua João de Deus, June 2026, against the stone round its windows)
  limeDamask: '#cb8582', limeMadder: '#b06e6a', limeCrimson: '#a23b46', limeAqua: '#bcd3cb', limeSteel: '#a5afbf', limeCelery: '#c0d5b4', doorMaroon: '#5f322c', mosaicGrey: '#858d90', graniteRose: '#927a77',
  // Rua Tenente Valadim (off the views of December 2021): the salmon, ultramarine, coral and scarlet plaster of its east side, pale blue tiles in relief, crimson doors, new varnish
  limeSalmon: '#e0a390', limeUltra: '#3c72c8', limeCoral: '#cf7a69', limeScarlet: '#c04c4d', limePrimrose: '#ead798', azulejoSky: '#a3c5d8', doorCrimson: '#8a2c3c', timberHoney: '#b07a40',
  limeIce: '#ccd9e2', limeMint: '#d5e0da', limeBlush: '#e2cbc1', limeHoney: '#e2c88c', limeFaded: '#d3bf90', frameNavy: '#2c3e50',
  // the slabs of the low block in Rua da Ilha (off the view of March 2022)
  slabHoney: '#d0b795',
  // the Alma centre (street views of June and September 2026): pale and golden panels, the dark granite along the street
  panelPale: '#c5cdc8', panelGold: '#c4a466', graniteDark: '#66696b',
  timberDark: '#3a2e28', timberPale: '#80623f', timberWorn: '#54402c', timberPole: '#857b6d', oxblood: '#85624d', doorRed: '#764d3a', mosaicRed: '#ad5f4a', brickGlazed: '#8c4f38', sheetGrey: '#5f6166', rust: '#8f6245', jamb: '#a8956b',
  // the roof of the shut kiosk by the Escadas Monumentais: tarred sheet gone rusty (off the photograph of 2024)
  sheetTar: '#4c3b38', roofFelt: '#47464a',
  // the frames and the door of Rua do Sargento-Mor 8 (off the photographs of 2025)
  wine: '#80434f',
  // the tower of bells of Ribatejo in the small Portugal (off a photograph of 2020)
  stoneBrown: '#82705a',
  // pale green and blue-grey fronts of Rua Doutor Antonio Jose de Almeida (off the views of September 2026)
  limePistachio: '#b8cd92', limeLichen: '#c5c69c', limeDove: '#b9bfc8', limeHeather: '#aa9bb0',
  // Avenida Fernão de Magalhães 26 and 18 (off the views of September 2026): violet balcony screens, brown glazed cladding, frosted panes
  violet: '#66509c', limeSky: '#93acd0', plasterOrange: '#c97a45', azulejoLilac: '#8e99bd', terracotta: '#b0573a', terracottaBrown: '#84503f', azulejoUmber: '#93816f', azulejoTeal: '#84a09f', azulejoStraw: '#b9b59a', glassFrost: '#b4ccc7',
  // the painted ground storey of the houses by the Porta Férrea (alta-249, alta-184: near black on the photographs, its hue unknown)
  plasterDark: '#5a5552',
  // underfoot
  paving: '#a89c84', cobbles: '#9a9080', earth: '#a68d68', sand: '#c9b78f', gravel: '#b8ab90', asphalt: '#6c6a68', busAsphalt: '#71504a', concrete: '#c3beb2',
  slabPale: '#b0a48c', slabWorn: '#a0947d', slabGrey: '#868583',
  hotelGlass: '#447582', hotelSpandrel: '#315665', blueSteel: '#4d7592', cobalt: '#3f63a0', coral: '#c4625c',
  setts: '#cdc6b8', settsDark: '#77726b',
  marble: '#ddd6c8', brick: '#a8664a', gold: '#c9a24a', water: '#5d7f86', hedge: '#6d8350', leaf: '#7c9455',
  // the Botanical Garden: its walks of beaten sand (off the air photograph of 2018), the earth of its beds and between them, kerbs, lawn; the glasshouse, white iron and clear panes with what is behind them, its roof from above; laths against the sun
  pathSand: '#c8b698', pathEarth: '#b3a083', bedEarth: '#8d7859', kerb: '#c9bea4', lawn: '#7f8464', litter: '#756a4b', ironWhite: '#e6e7e2', glassClear: '#b5b3a4', glassRoof: '#c0c0b6', slats: '#8a7355',
  // the two terraced blocks by the Alma centre (off a picture of 2026, their front in the shade): long pale bricks, red-brown panels and steel, yellow stone
  brickPale: '#ba9678', panelBrown: '#77534a', signCyan: '#3aa3cb', pillarStone: '#b39669',
  // the balconies of the blocks in Rua Helena Carrington (off the views of June 2026)
  ochreOlive: '#8d7d52',
  // Rua do Milagre das Rosas 24-44 (off the views of March 2022): the paint at the foot of the walls, garage doors of ribbed sheet
  limeMauve: '#b6a198', /* Rua António José de Almeida 127-129 (off the view of September 2026) */ limeRosa: '#d8a8a2', limePlum: '#b08a99', limeOlive: '#9aa484', sheetRust: '#945734',
  // the doors of Bairro Sousa Pinto 39-41 (off the view of September 2026)
  oliveGrey: '#68685a',
  // Rua Augusto Matos (off the views of June 2026): the mossy galleries of the stepped block, the brown balconies of the ochre one
  oliveGreen: '#7c8055', limeUmber: '#8c6f5a', limeGarnet: '#823f3e',
  // the roof of the two halls by the stadium (off the air photograph of 2025); the scales of glazed clay, honey and green, on the chapels of the stair at Olivais (SIPA 2790), as they mix a little way off
  roofGreen: '#dff2e6', tileGlazed: '#6f7350',
  // the aqueduct of São Sebastião (off open photographs of 2005-2024): small rubble, warm below, grey with old lime above, near black on the side of the shade; lichen on its ledges; the plaster under its arches; the ochre blocks of the arch of honour
  rubbleWarm: '#b79d70', rubbleGrey: '#aba390', rubbleDark: '#8f8879', lichen: '#918975', moss: '#5f6a3f', tufa: '#8f7a66', soffit: '#b1976f', dressed: '#ccb080', dressedPale: '#d3bd90',
  // the town's wall, its towers and gates (off open and printed photographs of what stands): their stones are drawn by lib/looks/masonry.ts. The colour is what the whole of the wall has, joints and all
  wallRough: '#bcae92', wallFoot: '#bcb29b', wallDressed: '#cfbfa2', wallCrest: '#b8ab90', wallQuoin: '#cfc4aa',
  // the old cathedral (off open photographs of 2026: dossiers/se-velha-brief.md, 11): its yellow stone, the grey upper third, the black foot, the stone of 1898-1934, new in 1185; the steps of 1934; the white stone of the Porta Especiosa, its worn top; the glazed tiles of the dome
  stoneSe: '#c0ac96', stoneSeMid: '#a49484', stoneSeHigh: '#857a72', stoneSeFoot: '#6b5e4e', stoneSeNew: '#cfc4b7', stoneSeStep: '#8c837c', stoneAnca: '#e3d2bc', stoneAncaOld: '#c7bbaf', carvedAnca: '#e3d2bc', carvedAncaPale: '#d9d2c5', carvedNova: '#dacdae', carvedAncaGrey: '#c3bdb1', carvedAncaDark: '#aea89c', carvedLioz: '#8f8c84', carvedKerb: '#c9bea4', azulejoWhite: '#dfe3dc', azulejoBlue: '#2f3f6e', azulejoRib: '#7f9f2a', rubbleSe: '#b5a28c',
  // the church of Lurdes at Montes Claros (off photographs of 2013): its red bricks, the sheets of wood that are its doors
  // Travessa Moura e Sá (off the views of September 2026): the bright bricks of nº 18, the weathered pink plaster of nº 17
  brickOrange: '#b0583b', limeApricotDeep: '#dba888',
  brickRed: '#94473a', plywood: '#b08648',
  // the Water Museum and the restaurants by the river: rusted steel, on the walls terracottaBrown and here, darker, on the roof; grey felt on the flat roofs (off the orthophotograph of 2025 and street views of 2014)
  cortenRoof: '#73504a', slateDark: '#5f6366',
  // pots and jars: the red clay of the place, pale clay from the south
  clay: '#a5735a', clayPale: '#c9b08c',
  bronze: '#4b4a4b', bronzeShadow: '#242326', bronzeWorn: '#5d5956', bronzePatina: '#4b685f', bronzeWarm: '#76523b', bronzeWarmWorn: '#a07a45',
  bridgeTeal: '#258298',
  // the paint of the bandstand in the park: its lace and leaves, its rosettes (photograph of 2007)
  // the glossy green tiles of Rua Alexandre Herculano 16 (off the views of June 2026)
  azulejoEmerald: '#3a8f4b', limeSlate: '#8791a8', limeCobalt: '#7597dc',
  ironGreen: '#2f6a5b', ironPale: '#a3a49e', leafLime: '#86a640',
  pitch: '#486f52',
  // old tiles with lines of mortar down the slope: the mean of both; the near view draws the lines apart (lib/looks/surfaces.ts)
  tileLimed: '#a97f68',
  // the turrets of the Sereia garden (off the photograph of 2011): courses of cream and of green-glazed tiles among the plain ones
  tileCream: '#d9b995', tileGreen: '#35503c',
  // glazed tiles of the university's great hall and library (letter of 9 July 1773). The letter gives no colour: a clear glaze over clay,
  // darker than the roofs beside it as on the photographs of about 1870 (dossiers/joanina.md)
  tileSheen: '#96612f',
};
export { candleShare } from '../../cities/coimbra/night.ts';
/** Night emission. By day these paints have exactly their ordinary colour and surface. */
export const CANDLE: Record<string, number> = {
  darkCandle: 0.46, glassCandle: 0.46, darkCandles: 1.24, glassCandles: 1.24,
  stoneCandle: 0.085, stoneOldCandle: 0.085,
};
/** How much of the sky a clear pane mirrors, of what a window does: the great glasshouse is pale on every photograph, not blue. */
export const MIRRORS: Record<string, number> = { glassClear: 0.22, glassRoof: 0.2, hotelGlass: 0.36 };
/** How much of the sky a thing mirrors that is neither glass nor metal. */
export const SHEEN: Record<string, number> = { tileSheen: 0.28 };
/** (tileOld, tilePale: rows of tiles too, whatever the engine makes of their names) */
/** Metres to a tile of the pattern, where it is not the engine's: small stones underfoot, not the long blocks of a wall. */
export const TILE: Record<string, number> = { rubbleSe: 1.7, cobbles: 0.9, setts: 0.7, settsDark: 0.7, rubbleWarm: 1.7, rubbleGrey: 1.7, rubbleDark: 1.7, dressed: 2.5, dressedPale: 2.5 };
export const AS: Record<string, string> = { bridgeTeal: 'iron', busAsphalt: 'asphalt', hotelGlass: 'glass', hotelSpandrel: 'glass', bronzeShadow: 'bronze', bronzeWorn: 'bronze', rubbleSe: 'rough', tufa: 'rough', wallRough: 'rough', wallFoot: 'rough', wallCrest: 'rough', wallDressed: 'stone', wallQuoin: 'stone', tileOld: 'tile', tilePale: 'tile', tileLimed: 'tile', tileCream: 'tile', tileGreen: 'tile', tileGlazed: 'tile', tileSheen: 'tile', roofGreen: 'white', cobbles: 'rough', setts: 'rough', settsDark: 'rough', gravel: 'earth', thatch: 'earth', limeOld: 'white', limeFaint: 'white', limeCream: 'white', teotonioCream: 'white', teotonioPier: 'white', limeSand: 'white', limeTan: 'white', limeWarm: 'white', limeAsh: 'white', limeGrey: 'white', limeSmoke: 'white', limeDark: 'white', limeRose: 'white', render: 'plaster', jamb: 'rough', pathSand: 'earth', pathEarth: 'earth', bedEarth: 'earth', kerb: 'stone', lawn: 'leaf', ironWhite: 'white', glassClear: 'glass', glassRoof: 'glass', slats: 'timber', plywood: 'timber', wine: 'white', pillarStone: 'rough', rubbleWarm: 'rough', rubbleGrey: 'rough', rubbleDark: 'rough', lichen: 'plaster', roofFelt: 'plaster', soffit: 'plaster', dressed: 'stone', dressedPale: 'stone' };

// The rows of tiles over the joints of a roof (roofCaps.ts): the tile of the slopes, or white with mortar. The way a row runs
// is in the length of its normals: a paint is one byte, so there can be 255 of them in all (tests/townWorker.test.ts).
for (const [row, of] of [['capTile', 'tile'], ['capTileOld', 'tileOld'], ['capTilePale', 'tilePale'], ['capTileLimed', 'limeSand']])
  { PALETTE[row] = PALETTE[of]; AS[row] = 'clay'; }
AS.bronzePatina = 'bronze'; AS.bronzeWarm = 'bronze'; AS.bronzeWarmWorn = 'bronze';
AS.azulejoEmerald = 'azulejo'; AS.limeSlate = AS.limeCobalt = 'white'; AS.ironGreen = AS.ironPale = 'iron'; AS.leafLime = 'iron';
AS.pitch = 'leaf';
AS.slabPale = AS.slabWorn = AS.slabGrey = 'paving';
AS.plasterDark = 'white';
AS.limeCoral = AS.limeDamask = AS.cortenRoof = AS.slateDark = 'white';
AS.plasterOrange = AS.limeSky = AS.violet = AS.glassFrost = AS.terracotta = AS.terracottaBrown = 'white'; AS.azulejoLilac = AS.azulejoUmber = AS.azulejoTeal = AS.azulejoStraw = 'azulejo';
AS.limeGreen = AS.limePeach = AS.limeLemon = AS.limeLilac = AS.limeHotel = AS.limeMoss = 'white'; AS.limeApricot = AS.limeButter = AS.limeTerra = 'white';
AS.slabHoney = AS.oliveGrey = AS.oliveGreen = AS.limeUmber = AS.limeGarnet = 'white'; AS.limeApricotDeep = 'white';
AS.limeRosa = AS.limeMauve = AS.limePlum = AS.limeOlive = AS.sheetRust = 'white';
AS.mosaicLagoon = 'azulejo'; AS.ribGreen = AS.ribMoss = AS.ribAsh = AS.ribClay = AS.ribOchre = AS.latticeRust = AS.panelJade = 'white';
AS.gateGreen = 'iron'; AS.stoneBuff = 'stoneOld'; AS.bambooLeaf = 'hedge'; AS.mosaicPearl = AS.mosaicUmber = AS.mosaicTaupe = AS.mosaicSand = AS.mosaicRose = AS.mosaicMist = AS.mosaicStraw = 'azulejo'; AS.limeOchre = 'white';
AS.limePistachio = AS.limeLichen = AS.limeDove = AS.limeHeather = 'white'; AS.limeMadder = AS.limeCrimson = AS.limeAqua = AS.limeSteel = AS.limeCelery = 'white'; AS.mosaicGrey = 'azulejo'; AS.graniteRose = 'white';
AS.panelPale = AS.panelGold = AS.graniteDark = 'white';
for (const name of Object.keys(CANDLE)) {
  const base = name.replace(/Candles?$/, '');
  PALETTE[name] = PALETTE[base];
  AS[name] = base;
}
