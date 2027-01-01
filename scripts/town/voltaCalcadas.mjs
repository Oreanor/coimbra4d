// Rua da Volta das Calçadas and the south of Rua Carlos Alberto Pinto de Abreu, 2026 only (ticket 516).
// Plans of the survey, roofs by the laser of 2024 (DGT). Openings are in lib/town/voltaFronts.ts, colours by Street View, 2022 to 2026.
// Dossier: dossiers/today/rua-carlos-alberto-pinto-de-abreu/516
// `turn` is the corner of the survey's plan at the left end of the street front. A slope: rise per metre east and south, height at the point `by`.
const BLIND = { ground: '-', rows: ['-', '-', '-', '-'] };
const sides = (...edges) => Object.fromEntries(edges.map(i => [i, BLIND]));
const PLAIN = { frame: 'white', pane: 'casement', bare: true, roof: 'eaves' };
const chimney = (x, z, top, half = .4) => ({ ring: [[x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half]], plane: [0, 0, top], chimney: true });
/** A row house of one storey: party walls left and right, a foot of colour. */
const row = (first, turn, wall, plinth, foot, by, front, back, eaves, ridge, more = {}) => ({ first, turn, floors: 1, by, slopes: [front, back], eaves, ridge,
  front: { ...PLAIN, wall, plinth, plinthHeight: foot, ground: 'wdw', rows: [], sides: sides(1, 3), ...more } });
const shed = (first, height, more = {}) => ({ first, turn: 0, floors: 1, eaves: height, ridge: height, front: { ...PLAIN, wall: 'white', plinth: 'white', plinthHeight: .3, roof: 'flat', ground: '-', rows: ['-'], blindSides: true, ...more } });

const HOUSES = {
  4536: { ...row([-868.6, 1051.4], 0, 'white', 'timberWorn', 1.9, [-868.6, 1051.4], [.505, .105, 57.83], [-.513, -.097, 60.42], 57.1, 59.7, { sides: sides(1, 7) }), more: [[-.365, .018, 59.22]], groups: [[0, 1], [0, 2]] },
  4485: row([-870.9, 1063.3], 0, 'limeOld', 'stoneOld', .7, [-870.9, 1063.3], [.495, .094, 59.2], [-.425, -.075, 61.32], 58.3, 61.1, { frame: 'ochre', sides: sides(1, 7) }),
  5883: row([-866.3, 1083.4], 2, 'limeOld', 'stoneOld', .7, [-873.7, 1076], [.483, .101, 60.64], [-.428, -.11, 63.5], 60.3, 62.9, { frame: 'yellow' }),
  6285: row([-874.6, 1081.1], 0, 'pink', 'wine', .9, [-874.8, 1081], [.479, .124, 60.53], [-.439, -.075, 63.32], 60.2, 62.6),
  5591: row([-875.9, 1086.6], 0, 'limePeach', 'wine', 1, [-876.1, 1086.5], [.539, .16, 61.73], [-.367, -.096, 64.65], 61.4, 63.5),
  5691: { ...row([-877.3, 1092.5], 0, 'limeCream', 'limeSmoke', .5, [-877.8, 1092.4], [.385, .099, 62.83], [-.324, -.076, 66.7], 62.5, 64.9, { rows: ['w-w'], storeyWeights: [2.6, 2.23] }), floors: 2 },
  5972: row([-870.9, 1107.1], 2, 'white', 'limeSmoke', .9, [-879.2, 1098.8], [.525, .053, 62.6], [-.335, -.077, 65.02], 62.2, 64.1),
  // The yard side of the attic is raised almost to a flat roof.
  5803: { ...row([-872.7, 1112.5], 2, 'white', 'brickRed', 1, [-880.2, 1104.2], [.45, .06, 63.7], [.05, .007, 64.55], 63.4, 65.1), caps: [chimney(-875.2, 1109.6, 66.1)] },
  6307: { ...row([-881.9, 1110.3], 0, 'limeLemon', 'pink', .8, [-882.1, 1110.2], [.432, .174, 63.23], [-.308, -.086, 65.7], 62.9, 64.8, { sides: sides(1, 2, 3, 4) }), caps: [chimney(-879.2, 1114.6, 65.8)] },
  3806: { first: [-876.4, 1140.4], turn: 2, floors: 4, by: [-882.3, 1126.7], slopes: [[.422, .209, 72.27], [-.408, -.2, 77.28]], eaves: 72.2, ridge: 74.8,
    front: { ...PLAIN, wall: 'panelPale', plinth: 'panelPale', plinthHeight: .3, ground: 'wwd', rows: ['ssw', 'ssw', 'ssw'], storeyWeights: [2.25, 3.3, 3.1, 3.3], wallSection: [.79, .985, 'limeCream'], sides: sides(1, 3) } },
  1669: { first: [-886.4, 1135.8], turn: 0, floors: 4, by: [-886.4, 1135.8], slopes: [[.406, .191, 73.39], [-.394, -.188, 77.86]], eaves: 73.2, ridge: 75.6,
    caps: [chimney(-884.6, 1147.6, 77.6, .5), chimney(-879.8, 1139.9, 76.2, .5)],
    front: { ...PLAIN, wall: 'panelPale', plinth: 'panelPale', plinthHeight: .3, ground: 'wwdww', rows: ['sswss', 'sswss', 'sswss'], storeyWeights: [2.3, 3.1, 3.1, 3.05], wallSection: [.45, .585, 'limeCream'], sides: { 1: { ground: '-', rows: ['w', 'w', 'w'] }, 5: BLIND } } },
  1540: { first: [-845.4, 1045.5], turn: 0, floors: 3, by: [-847.1, 1045.7], slopes: [[.364, -.07, 56.45], [-.359, .072, 63.01]], eaves: 56.6, ridge: 60, caps: [chimney(-835.6, 1056.1, 60.9, .5), chimney(-834.6, 1044.4, 61.6)],
    front: { ...PLAIN, wall: 'limeLemon', plinth: 'limeCream', plinthHeight: .5, ground: 'w', rows: ['s', 's'], storeyWeights: [5.3, 3.3, 4.3], sides: { 1: BLIND, 2: { ground: 'w', rows: ['w', 'w'] }, ...sides(3, 4, 5, 6, 7, 8, 9) } } },
  613: { first: [-840.8, 1066.9], turn: 0, floors: 3, by: [-843.3, 1067.4], slopes: [[.378, -.071, 57.64], [-.374, .071, 64.7]], eaves: 58.2, ridge: 61.2, caps: [chimney(-833.6, 1085.9, 61.9), chimney(-832.4, 1092.8, 62), chimney(-833.8, 1074.8, 61.9)],
    front: { ...PLAIN, wall: 'brickRed', plinth: 'white', plinthHeight: .2, ground: 'wwdwww', rows: ['wwswww', 'wwswww'], storeyWeights: [3.9, 3.4, 4], sides: { 1: BLIND, 5: BLIND } } },
  5410: { first: [-850.4, 1093.9], turn: 0, floors: 2, by: [-850.4, 1093.9], slopes: [[.601, -.06, 62.25], [-.623, .079, 56.14]], eaves: 56, ridge: 59.2,
    front: { ...PLAIN, wall: 'yellow', frame: 'stone', plinth: 'stoneOld', plinthHeight: 1, corners: 'white', ground: 'dww', rows: ['wsw'], storeyWeights: [4.1, 3.9] } },
  7775: { first: [-852.7, 1080.6], turn: 5, floors: 1, eaves: 52.6, ridge: 52.6, front: { ...PLAIN, wall: 'yellow', plinth: 'stoneOld', plinthHeight: .5, roof: 'flat', ground: 'd', rows: [] } },
  4180: { first: [-849.9, 1115.3], turn: 0, floors: 2, by: [-849.9, 1115.3], slopes: [[-.361, -.001, 55.94], [.357, -.006, 60.05]], eaves: 55.9, ridge: 58,
    front: { ...PLAIN, wall: 'limeRose', plinth: 'stoneAnca', plinthHeight: .3, frame: 'stoneAnca', ground: 'ww', rows: ['ww'], storeyWeights: [3.35, 4], sides: sides(1) } },
  4866: { first: [-857.2, 1104.8], turn: 2, floors: 3, eaves: 57.4, ridge: 57.4, front: { ...PLAIN, wall: 'limeRose', plinth: 'stoneAnca', plinthHeight: .3, frame: 'stoneAnca', roof: 'flat', ground: 'dw', rows: ['ww', 'ww'], storeyWeights: [3.25, 2.3, 3.3], sides: sides(5, 6, 7) } },
  // The rear wing meets the main roof just under its ridge; the third slope keeps it off the street eaves.
  2111: { first: [-860, 1115.3], turn: 4, floors: 2, by: [-850.4, 1130.3], slopes: [[-.425, -.006, 56.86], [.465, .019, 61.48], [-.005, .298, 58.89], [0, -.3, 57.15], [-.9, 0, 54.5]], groups: [[0, 1], [2, 3, 4]], eaves: 56.8, ridge: 59.1,
    front: { ...PLAIN, wall: 'pink', frame: 'stone', plinth: 'pink', plinthHeight: .3, ground: 'wwddww', rows: ['wwsww'], storeyWeights: [4.4, 3.6], sides: { 1: BLIND, 5: BLIND } } },
  4370: { first: [-858.6, 1170], turn: 3, floors: 2, by: [-861.1, 1178.8], slopes: [[-.186, .563, 68.74], [.197, -.598, 64.51], [-.541, -.179, 63.74], [.622, .182, 71.04]], eaves: 63.8, ridge: 66.5,
    front: { ...PLAIN, wall: 'panelPale', frame: 'white', corners: 'yellow', plinth: 'yellow', plinthHeight: 2.9, ground: 'wdw', rows: ['wsw'], storeyWeights: [6.65, 4.4] } },
  888: { first: [-872.3, 1207.4], turn: 17, floors: 5, eaves: 70.1, ridge: 70.1,
    front: { ...PLAIN, wall: 'brick', plinth: 'white', plinthHeight: 1.95, roof: 'flat', ground: '-', rows: ['swwww', 'swwww', 'swwww', 'swwww'], storeyWeights: [2.3, 2.7, 2.75, 2.75, 4.4], sides: { 1: BLIND, 2: { ground: '-', rows: ['w', 'w', 'w', 'w'] }, 3: BLIND, 4: { ground: '-', rows: ['w', 'w', 'w', 'w'] }, 6: { ground: '-', rows: ['-', 'w', 'w', 'w'] } } } },
  5805: { first: [-876.4, 1196], turn: 2, floors: 1, eaves: 58.3, ridge: 58.3, front: { ...PLAIN, wall: 'limeSmoke', plinth: 'white', plinthHeight: 2.6, roof: 'flat', ground: '-', rows: [], blindSides: true } },
  3428: { first: [-906.9, 1284], turn: 3, floors: 3, by: [-896.9, 1283.6], slopes: [[-.473, -.162, 71.99], [.483, .157, 77.38], [-.17, .47, 77], [.135, -.38, 74.16]], eaves: 72.1, ridge: 74.8,
    front: { ...PLAIN, wall: 'limeCream', frame: 'white', corners: 'white', plinth: 'stoneOld', plinthHeight: 4.3, ground: 'www', rows: ['wss', 'wss'], storeyWeights: [7.75, 3.4, 2.4] } },
  // Garages with green gates under a lean-to; the two-storey end to the south is a plot of its own.
  3280: { first: [-898.7, 1242.1], ring: [[-891.8, 1236.2], [-889.2, 1220.2], [-894.6, 1218.8], [-897.6, 1235.6]], floors: 1, by: [-892.8, 1242.1], slopes: [[-.173, -.032, 62.26]], eaves: 62.3, ridge: 63.3,
    front: { ...PLAIN, wall: 'white', plinth: 'white', plinthHeight: .3, roof: 'shed', ground: 'ddddd', rows: [], blindSides: true } },
  // Yards held up by a whitewashed wall behind the garages, not houses.
  1908: { ...shed([-897.8, 1205.1], 67.4), turn: 2, floors: 2 }, 6308: { ...shed([-892.3, 1206], 66.8), turn: 2, floors: 2 },
  // Pavilions in the garden of the Quinta das Lágrimas, seen from the air only: the openings of 1656 and 2198 are a guess.
  1656: { first: [-772.9, 1182.3], turn: 3, floors: 1, by: [-784.3, 1176.9], slopes: [[.342, -.011, 30.18], [-.365, .017, 33.99], [0, .37, 27.95], [0, -.37, 38.5], [-.36, 0, 32.29]], groups: [[0, 1, 2, 3], [0, 3, 4]], eaves: 30.1, ridge: 32, front: { ...PLAIN, wall: 'white', plinth: 'white', plinthHeight: .3, ground: 'wwdww', rows: [] } },
  2198: { first: [-769.2, 1292.7], turn: 5, floors: 1, by: [-763.3, 1286.3], slopes: [[.164, .274, 24.37], [0, 0, 29.2], [.002, .042, 27.77]], groups: [[0, 1], [2]], eaves: 27.3, ridge: 29.2, front: { ...PLAIN, wall: 'white', plinth: 'white', plinthHeight: .3, ground: 'wdw', rows: [] } },
  765: { first: [-789.7, 1287.7], turn: 1, floors: 1, by: [-781.1, 1296.2], slopes: [[-.253, -.231, 27.77], [.257, .272, 33.08]], eaves: 28.1, ridge: 30.3, finish: 'white', front: { ...PLAIN, wall: 'white', plinth: 'white', plinthHeight: .3, ground: '-', rows: [], blindSides: true } },
  // An open car shelter and a canopy in a yard: lib/town/voltaFronts.ts draws posts and a roof, no walls.
  4019: { ...shed([-884.1, 1120.3], 62), turn: 7 }, 5957: { ...shed([-866.8, 1166.4], 59.6), turn: 2 },
  // Low sheds in the yards. Their fronts are not seen from any street, so no openings are drawn.
  6166: { ...shed([-864.1, 1110.3], 56.7), turn: 2 }, 5203: shed([-884.6, 1175.9], 64.3), 6591: shed([-893.3, 1190.5], 64.8), 7100: shed([-884.6, 1162.3], 63), 7958: shed([-875, 1162.3], 62.8), 8072: shed([-891.4, 1188.3], 64.2), 8213: shed([-890.5, 1155.4], 63.1), 8316: shed([-867.3, 1152.7], 62.9),
};
const SOUTH = { ring: [[-892.8, 1242.1], [-891.8, 1236.2], [-897.6, 1235.6], [-898.7, 1242.1]], floors: 2, by: [-892.8, 1242.1], slopes: [[-.18, -.037, 65.29]], eaves: 65.3, ridge: 66.4,
  front: { ...PLAIN, wall: 'white', plinth: 'white', plinthHeight: .3, roof: 'shed', ground: '-', rows: ['w'], storeyWeights: [3.1, 2.7], blindSides: true } };
/** 7215: the laser finds the ground there at 45.1 m, a terrace beside No. 159. */
const NONE = { 7215: [-822.1, 1090.7] };

const same = (o, first) => o && !o.front && !o.seen && !o.cleared && o.ring[0][0] === first[0] && o.ring[0][1] === first[1];
function profile(ring, { by, slopes, more = [], groups, eaves, ridge, caps, finish }) {
  if (!slopes) return { eaves, ridge, fullDepth: true };
  const own = [...slopes, ...more].map(([a, b, c]) => [a, b, Math.round((c + a * (ring[0][0] - by[0]) + b * (ring[0][1] - by[1])) * 100) / 100]);
  return { eaves, ridge, fullDepth: true, measured: { outline: ring, roof: { slopes: own, groups: groups ?? [own.map((_, i) => i)], ...(caps && { caps }), ...(finish && { finish }) } } };
}
export function voltaCalcadas(plots) {
  if (![...Object.entries(HOUSES).map(([no, h]) => [no, h.first]), ...Object.entries(NONE)].every(([no, first]) => same(plots[no], first))) return;
  for (const no in NONE) plots[no] = { ...plots[no], cleared: true };
  for (const [no, h] of Object.entries(HOUSES)) {
    const was = plots[no], ring = h.ring ?? [...was.ring.slice(h.turn), ...was.ring.slice(0, h.turn)].map(p => [...p]);
    plots[no] = { ...was, ring, edge: 0, floors: h.floors, sure: true, seen: { up: h.floors }, front: { from: 2026, ...structuredClone(h.front), profile: profile(ring, h) } };
  }
  // The two tiled blocks by the lower street: their plan and roofs are in pintoAbreu.mjs, storeys by the windows (pintoPairFronts.ts). The ends are plastered.
  for (const [no, up, end] of [[550, 0, 'terracotta'], [546, 1.5, 'terracottaBrown']]) {
    const o = plots[no], parts = o?.front?.profile?.parts; if (!parts) continue;
    const floor = [33.28, 34.69][up ? 1 : 0], rows = [[34.5, 37.5, 40.4], [36.05, 39, 42]];
    o.front = { ...o.front, wall: 'azulejoLilac', plinth: 'azulejoLilac', bare: true, frame: 'white', sides: Object.fromEntries([3, 9].map(i => [i, { ...BLIND, wall: end, plinth: end }])),
      profile: { ...o.front.profile, parts: parts.map((p, k) => { const at = [floor, ...rows[k].map(y => y + up), p.eaves]; return { ...p, storeys: at.slice(1).map((y, i) => Math.round((y - at[i]) * 100) / 100) }; }) } };
  }
  const { age, zone, since, old, on, built } = plots[3280], { ring, floors, front } = SOUTH, m = [0, 1].map(k => ring.reduce((s, p) => s + p[k], 0) / 4);
  plots.push({ built, age, zone, since, old, ...(on && { on }), floors, sure: true, ring, m, size: 37, seen: { up: floors }, edge: 0, front: { from: 2026, ...structuredClone(front), profile: profile(ring, SOUTH) } });
}
