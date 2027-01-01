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
  limeOld: '#e2dfd6', limeFaint: '#e4dccb', limeCream: '#d9d2c4', limeSand: '#cfc5b1', limeTan: '#c5b79f', limeWarm: '#bba98c', limeAsh: '#d6d3ca', limeGrey: '#c8c4bb', limeSmoke: '#aeaaa1', limeDark: '#918d85', render: '#b8916a',
  timberDark: '#3a2e28', timberPale: '#80623f', timberWorn: '#54402c', oxblood: '#85624d', doorRed: '#764d3a', rust: '#8f6245', jamb: '#a8956b',
  slabHoney: '#d0b795',
  // the Alma centre (street views of June and September 2026): pale and golden panels, the dark granite along the street
  panelPale: '#c5cdc8', panelGold: '#c4a466', graniteDark: '#66696b',
  // the frames and the door of Rua do Sargento-Mor 8 (off the photographs of 2025)
  wine: '#80434f',
  // the painted ground storey of the houses by the Porta Férrea (alta-249, alta-184: near black on the photographs, its hue unknown)
  plasterDark: '#5a5552',
  // underfoot
  paving: '#a89c84', cobbles: '#9a9080', earth: '#a68d68', sand: '#c9b78f', gravel: '#b8ab90', asphalt: '#6c6a68', busAsphalt: '#aa4939', concrete: '#c3beb2',
  slabPale: '#b0a48c', slabWorn: '#a0947d',
  hotelGlass: '#447582', hotelSpandrel: '#315665',
  setts: '#cdc6b8', settsDark: '#77726b',
  marble: '#ddd6c8', brick: '#a8664a', gold: '#c9a24a', water: '#5d7f86', hedge: '#6d8350', leaf: '#7c9455',
  // the Botanical Garden: its walks of beaten sand (off the air photograph of 2018), the earth of its beds and between them, kerbs, lawn; the glasshouse, white iron and clear panes with what is behind them, its roof from above; laths against the sun
  pathSand: '#c8b698', pathEarth: '#b3a083', bedEarth: '#8d7859', kerb: '#c9bea4', lawn: '#7f8464', ironWhite: '#e6e7e2', glassClear: '#b5b3a4', glassRoof: '#c0c0b6', slats: '#8a7355',
  // the two terraced blocks by the Alma centre (off a picture of 2026, their front in the shade): long pale bricks, red-brown panels and steel, yellow stone
  brickPale: '#ba9678', panelBrown: '#77534a', pillarStone: '#b39669',
  // the roof of the two halls by the stadium (off the air photograph of 2025); the scales of glazed clay, honey and green, on the chapels of the stair at Olivais (SIPA 2790), as they mix a little way off
  roofGreen: '#dff2e6', tileGlazed: '#6f7350',
  // the aqueduct of São Sebastião (off open photographs of 2005-2024): small rubble, warm below, grey with old lime above, near black on the side of the shade; lichen on its ledges; the plaster under its arches; the ochre blocks of the arch of honour
  rubbleWarm: '#b79d70', rubbleGrey: '#aba390', rubbleDark: '#8f8879', lichen: '#918975', soffit: '#b1976f', dressed: '#ccb080', dressedPale: '#d3bd90',
  // the town's wall, its towers and gates (off open and printed photographs of what stands): their stones are drawn by lib/looks/masonry.ts. The colour is what the whole of the wall has, joints and all
  wallRough: '#bcae92', wallFoot: '#bcb29b', wallDressed: '#cfbfa2', wallCrest: '#b8ab90', wallQuoin: '#cfc4aa',
  // the old cathedral (off open photographs of 2026: dossiers/se-velha-brief.md, 11): its yellow stone, the grey upper third, the black foot, the stone of 1898-1934, new in 1185; the steps of 1934; the white stone of the Porta Especiosa, its worn top; the glazed tiles of the dome
  stoneSe: '#c0ac96', stoneSeMid: '#a49484', stoneSeHigh: '#857a72', stoneSeFoot: '#6b5e4e', stoneSeNew: '#cfc4b7', stoneSeFresh: '#cfba98', stoneSeStep: '#8c837c', stoneAnca: '#e3d2bc', stoneAncaOld: '#c7bbaf', azulejoWhite: '#dfe3dc', azulejoBlue: '#2f3f6e', azulejoRib: '#7f9f2a', rubbleSe: '#b5a28c',
  // the church of Lurdes at Montes Claros (off photographs of 2013): its red bricks, the sheets of wood that are its doors
  brickRed: '#94473a', plywood: '#b08648',
  // pots and jars: the red clay of the place, pale clay from the south
  clay: '#a5735a', clayPale: '#c9b08c',
  bronze: '#4b4a4b', bronzeShadow: '#242326', bronzeWorn: '#5d5956', bronzePatina: '#4b685f',
  bridgeTeal: '#258298',
  pitch: '#486f52',
  // old tiles with lines of mortar down the slope: the mean of both; the near view draws the lines apart (lib/looks/surfaces.ts)
  tileLimed: '#a97f68',
};
export { candleShare } from '../../cities/coimbra/night.ts';
/** Night emission. By day these paints have exactly their ordinary colour and surface. */
export const CANDLE: Record<string, number> = {
  darkCandle: 0.46, glassCandle: 0.46, darkCandles: 1.24, glassCandles: 1.24,
  stoneCandle: 0.085, stoneOldCandle: 0.085,
};
/** How much of the sky a clear pane mirrors, of what a window does: the great glasshouse is pale on every photograph, not blue. */
export const MIRRORS: Record<string, number> = { glassClear: 0.22, glassRoof: 0.2, hotelGlass: 0.36 };
/** (tileOld, tilePale: rows of tiles too, whatever the engine makes of their names) */
/** Metres to a tile of the pattern, where it is not the engine's: small stones underfoot, not the long blocks of a wall. */
export const TILE: Record<string, number> = { rubbleSe: 1.7, cobbles: 0.9, setts: 0.7, settsDark: 0.7, rubbleWarm: 1.7, rubbleGrey: 1.7, rubbleDark: 1.7, dressed: 2.5, dressedPale: 2.5 };
export const AS: Record<string, string> = { bridgeTeal: 'iron', busAsphalt: 'asphalt', hotelGlass: 'glass', hotelSpandrel: 'glass', bronzeShadow: 'bronze', bronzeWorn: 'bronze', rubbleSe: 'rough', wallRough: 'rough', wallFoot: 'rough', wallCrest: 'rough', wallDressed: 'stone', wallQuoin: 'stone', tileOld: 'tile', tilePale: 'tile', tileLimed: 'tile', tileGlazed: 'tile', roofGreen: 'white', cobbles: 'rough', setts: 'rough', settsDark: 'rough', gravel: 'earth', thatch: 'earth', limeOld: 'white', limeFaint: 'white', limeCream: 'white', limeSand: 'white', limeTan: 'white', limeWarm: 'white', limeAsh: 'white', limeGrey: 'white', limeSmoke: 'white', limeDark: 'white', render: 'plaster', jamb: 'rough', pathSand: 'earth', pathEarth: 'earth', bedEarth: 'earth', kerb: 'stone', lawn: 'leaf', ironWhite: 'white', glassClear: 'glass', glassRoof: 'glass', slats: 'timber', plywood: 'timber', wine: 'white', pillarStone: 'rough', rubbleWarm: 'rough', rubbleGrey: 'rough', rubbleDark: 'rough', lichen: 'plaster', soffit: 'plaster', dressed: 'stone', dressedPale: 'stone' };

AS.bronzePatina = 'bronze';
AS.pitch = 'leaf';
AS.slabPale = AS.slabWorn = 'paving';
AS.plasterDark = 'white';
AS.slabHoney = 'white';
AS.panelPale = AS.panelGold = AS.graniteDark = 'white';
for (const name of Object.keys(CANDLE)) {
  const base = name.replace(/Candles?$/, '');
  PALETTE[name] = PALETTE[base];
  AS[name] = base;
}
