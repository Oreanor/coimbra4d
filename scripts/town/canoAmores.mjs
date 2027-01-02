// Rua Cano dos Amores, 2026 only (ticket 513). Plans and roofs: laser survey of 2024 (DGT) and the orthophoto of CMC 2024.
// Fronts: Street View, March 2022 and June 2026. What the records cannot say is in lib/town/canoFronts.ts.
// Dossier: dossiers/today/rua-cano-dos-amores
// A ring begins at the left of the street front. A slope: rise per metre east and south, height at the first corner.
const same = (o, first) => o && !o.front && !o.seen && !o.cleared && o.ring[0][0] === first[0] && o.ring[0][1] === first[1];
const BLIND = { ground: '-', rows: ['-'] };
const sides = (...edges) => Object.fromEntries(edges.map(i => [i, BLIND]));
/** A row house of the years about 2000: stone surrounds, a stone foot, a window and a porch, over them a balcony and a window. */
const ROW = { frame: 'white', pane: 'casement', band: 'limeCream', bare: true, plinth: 'stoneAnca', plinthHeight: .45, roof: 'eaves', upperTop: 2.2, upperHalf: .62 };
const PORCH = { ...ROW, ground: 'wP', groundWeights: [3.75, 2.95], entryWidths: { 1: 1.3, 2: 1.7 }, entryHeights: { 1: 2.35, 2: 2.5 }, rows: ['sw'], upperWeights: [3.75, 2.95] };
const BLUE = { ...PORCH, wall: 'limeSky', wallSection: [.55, 1, 'limeCream'], sides: sides(1, 3) };
const roof = (ring, slopes, eaves, ridge, more = {}) => ({ eaves, ridge, fullDepth: true, measured: { outline: ring, roof: { slopes, groups: [slopes.map((_, i) => i)], ...more } } });
const light = (x, z, half = .45) => ({ kind: 'skylight', corner: [x - half, z + half], across: [2 * half, 0], up: [0, -2 * half] });

const R4644 = [[-749.6, 934.2], [-756.2, 935.4], [-754.2, 947.5], [-747.8, 946.1]], R4841 = [[-768.8, 937.7], [-774.7, 938.8], [-772.9, 951.1], [-766.5, 950.2]];
const R4875 = [[-743.7, 932.9], [-749.6, 934.2], [-747.8, 946.1], [-741.4, 945.2]], R5751 = [[-785, 926.8], [-778.2, 925.2], [-779.9, 917.6], [-786.5, 919.2]];
const R2681 = [[-761.5, 924.2], [-747.3, 921], [-749.6, 910.1], [-759.6, 912.3], [-758.7, 915.1], [-765.6, 916.9], [-764.7, 921], [-762.4, 920.6]];
const R3706 = [[-749.6, 910.1], [-752.3, 899.1], [-762.4, 902.3], [-759.6, 912.3]];
const R5305 = [[-792.6, 929.2], [-785.1, 927.3], [-786.5, 919.2], [-788.4, 919.6], [-788.8, 918.3], [-795.2, 919.6]];
const R5793 = [[-779.2, 908.7], [-785.6, 909.1], [-783.8, 916.4], [-781.1, 915.5], [-780.6, 917.8], [-775.1, 916.4], [-776.1, 913.7], [-777.9, 914.2]];
// No. 300 is two stair houses side by side, the eastern one 1.6 m lower.
const L = [-843.5, 933.3], END = [-804.3, 924.2], CUT = [-819.6, 927.8], BACK = [-822.8, 913.4];
const WEST = [L, CUT, BACK, [-835.8, 916], [-836.3, 913.3], [-847.2, 915.1]], EAST = [CUT, END, [-808, 906.4], [-818.5, 908.2], [-817.6, 912.3], BACK];
const moved = (slopes, from, to) => slopes.map(([a, b, c]) => [a, b, Math.round((c + a * (to[0] - from[0]) + b * (to[1] - from[1])) * 100) / 100]);
const FLATS = { plinth: 'limeCream', plinthHeight: .3, wall: 'limeCream', frame: 'white', pane: 'casement', bare: true, roof: 'eaves' };

const HOUSES = {
  4875: { first: [-747.8, 946.1], ring: R4875, floors: 2, front: { ...ROW, wall: 'teotonioCream', ground: 'ww-', groundWeights: [3, 2.2, .84], entryWidths: { 1: 1.06, 2: 1.06 }, rows: ['ws-'], upperWeights: [3, 2.2, .84], storeyWeights: [3.25, 3.65],
    sides: { 1: BLIND, 3: { ground: 'dw', rows: ['ws'], wall: 'teotonioCream' } }, profile: roof(R4875, [[-.028, .315, 28.62], [-.123, -.311, 33.24], [-.44, .083, 28.75]], 28.7, 31.4) } },
  4644: { first: [-749.6, 934.2], ring: R4644, floors: 2, front: { ...PORCH, wall: 'yellow', storeyWeights: [3.35, 3.4], sides: sides(1, 3),
    profile: roof(R4644, [[.07, .504, 28.7], [-.085, -.501, 35]], 28.7, 31.8, { panels: [light(-755, 943.1), light(-751.9, 942.5)], caps: [{ ring: [[-750.9, 939.2], [-749.9, 939], [-749.75, 940], [-750.75, 940.2]], plane: [0, 0, 32.6], chimney: true }] }) } },
  4841: { first: [-772.9, 951.1], ring: R4841, floors: 2, front: { ...PORCH, wall: 'yellow', ground: 'wd', groundWeights: [3.9, 2], entryWidths: { 1: 1.25, 2: 1 }, entryHeights: { 1: 2.35, 2: 2.3 }, entryColours: { 2: 'timberDark' }, upperWeights: [4, 1.9], storeyWeights: [3.4, 3.3], sides: sides(1, 3),
    profile: roof(R4841, [[.07, .384, 29.41], [-.069, -.363, 33.97]], 29.3, 31.7, { panels: [light(-773.5, 946.9, .35)] }) } },
  2681: { first: [-759.6, 912.3], ring: R2681, floors: 2, front: { plinth: 'yellow', plinthHeight: .3, frame: 'white', pane: 'casement', band: 'limeCream', bare: true, wall: 'yellow', roof: 'eaves', ground: 'wwdww', rows: ['-www-'], storeyWeights: [2.45, 2.05], sides: { 1: { ground: 'wwwd', rows: ['wwws'], wall: 'yellow' }, 2: BLIND, 3: BLIND, 4: BLIND, 5: BLIND, 6: { ground: '-', rows: ['w'], wall: 'yellow' }, 7: BLIND },
    profile: roof(R2681, [[-.096, -.443, 26.48], [-.477, .06, 34.58], [.258, -.221, 26.37], [-.224, -.432, 27.87]], 26.4, 30.5, { panels: [light(-753.7, 913.4, .35), light(-758.1, 915.3, .4), light(-755.3, 916.5, .35)], caps: [{ ring: [[-760.5, 920.2], [-759.2, 919.9], [-759.05, 920.6], [-760.35, 920.9]], plane: [0, 0, 30], chimney: true }] }) } },
  3706: { first: [-762.4, 902.3], ring: R3706, floors: 2, front: { plinth: 'yellow', plinthHeight: .3, frame: 'white', pane: 'casement', band: 'limeCream', bare: true, wall: 'yellow', roof: 'eaves', ground: 'wwdd', groundWeights: [2.2, 3.9, 1.9, 2.6], entryWidths: { 1: 1.1, 2: 1.1, 3: 1, 4: 1 }, entryColours: { 3: 'timberDark', 4: 'timberDark' }, rows: ['www-'], storeyWeights: [2.95, 2.85], sides: sides(1, 3),
    // the ridge runs to the south wall; at the north a hip comes down to the foot of the neighbour's slope
    profile: { eaves: 28.4, ridge: 30.9, fullDepth: true, measured: { outline: R3706, roof: { slopes: [[-.439, .117, 28.13], [.458, -.108, 33.6], [0, .55, 33.1], [-.107, -.337, 25.65]], groups: [[0, 1, 2], [3]] } } } } },
  5751: { first: [-785.2, 926], ring: R5751, floors: 1, front: { plinth: 'white', plinthHeight: .3, frame: 'white', pane: 'casement', bare: true, wall: 'white', roof: 'eaves', ground: 'wd', groundWeights: [4.4, 2.7], entryWidths: { 1: .95, 2: .95 }, entryColours: { 2: 'lead' }, rows: [], sides: sides(1, 3),
    profile: roof(R5751, [[-.1, -.396, 27.89], [.09, .399, 30.94]], 27.6, 29.4, { panels: [light(-784.4, 925.6, .5), light(-781.5, 924.8, .5), light(-785.4, 920.7), light(-782.4, 920.3), light(-781.2, 919.4, .3), light(-784.1, 922.4, .3)] }) } },
  5305: { first: [-792.9, 927.8], ring: R5305, floors: 1, front: { plinth: 'teotonioCream', plinthHeight: .5, frame: 'yellow', band: 'yellow', pane: 'casement', bare: true, wall: 'white', roof: 'eaves', ground: 'w-wd-', groundWeights: [2.56, 3.5, .8, .9, .15], entryWidths: { 1: .72, 3: .75, 4: .8 }, entryHeights: { 1: 1.95, 3: 2.1, 4: 2.1 }, entryColours: { 4: 'timberDark' }, rows: [], sides: sides(1, 5),
    profile: roof(R5305, [[-.074, -.34, 27.75], [.089, .341, 30.67]], 27.5, 29.4) } },
  5937: { first: [-795.2, 919.6], ring: [[-799.2, 930.6], [-792.6, 929.2], [-795.2, 919.6], [-801.1, 921.5]], floors: 1, front: { plinth: 'white', plinthHeight: .3, frame: 'white', pane: 'casement', bare: true, wall: 'white', roof: 'eaves', ground: 'wd-', groundWeights: [3.3, 1.1, 2.28], entryWidths: { 1: 1, 2: 1 }, entryHeights: { 1: 2.05, 2: 2 }, entryColours: { 1: 'white', 2: 'white' }, rows: [], sides: sides(1, 3) } },
  // Lean-to of dark sheet in the yard behind 5751, seen from above only.
  5793: { first: [-776.1, 913.7], ring: R5793, floors: 1, front: { plinth: 'white', plinthHeight: .3, wall: 'white', roof: 'shed', bare: true, ground: '-', rows: [], blindSides: true, profile: roof(R5793, [[-.24, .066, 25.06]], 25, 26.9, { finish: 'slate' }) } },
  // A shed in the shade of the yard, its top 27.6 m by the laser. No openings are invented.
  8160: { first: [-803.4, 912.8], floors: 1, front: { plinth: 'white', plinthHeight: .3, wall: 'white', roof: 'flat', bare: true, ground: '-', rows: [], blindSides: true, profile: { eaves: 27.6, ridge: 27.6, fullDepth: true } } },
  300: { first: [-808, 906.4], ring: WEST, floors: 5, front: { ...FLATS, ground: 'w', rows: ['sswsww', 'sswsww', 'sswsww', 'sswsww'], storeyWeights: [2.5, 3.2, 3.15, 3.15, 3.3],
    profile: roof(WEST, [[-.066, -.299, 44.72], [.055, .272, 50]], 44.5, 47.5) } },
};
// Eastern stair house (13888, ticket 1366). CMC 2021/24 and DGT 2024.
// The white roof over the stair ends at 45.55 m. The dishes above it do not
// set its height. Align openings and stacks with the eaves of this half.
const patch = (x, z, w, d) => {
  const across = [.974 * w, -.226 * w], up = [-.226 * d, -.974 * d];
  return { corner: [x - (across[0] + up[0]) / 2, z - (across[1] + up[1]) / 2], across, up };
};
const opening = (...args) => ({ kind: 'skylight', ...patch(...args) });
const stack = (x, z, w, d, top) => {
  const { corner, across, up } = patch(x, z, w, d);
  const at = (u, v) => corner.map((p, k) => p + u * across[k] + v * up[k]);
  return { ring: [at(0, 1), at(1, 1), at(1, 0), corner], plane: [0, 0, top], chimney: true };
};
const EAST_ROOF = {
  caps: [
    { ring: [[-817.7, 912.7], [-813.7, 911.8], [-812.9, 915.55], [-816.9, 916.45]], plane: [0, 0, 45.55], finish: 'white' },
    stack(-817.65, 909.8, .62, .55, 44.7),
    stack(-814.1, 922.15, 1, .6, 46),
    stack(-809.8, 921.3, .72, 1.15, 45.7),
    stack(-806.55, 918.45, .4, .45, 46.45),
  ],
  panels: [
    opening(-818.25, 925.1, 1.1, 1.1), opening(-816, 924.25, 1.1, 1.1),
    opening(-814.9, 923.15, .55, .7), opening(-811.25, 923.3, .5, .65),
    opening(-808.45, 921.1, 1.05, .85), opening(-806.95, 920.75, 1.25, .85),
    opening(-816.1, 911.4, .55, .65), opening(-812.45, 911.95, 1.05, 1.15),
    opening(-809.6, 911.3, 1.05, 1.15), opening(-812.6, 914.65, .5, .8),
  ],
};
const NEW = [
  { floors: 2, built: 2023, like: 4644, ring: [[-756.2, 935.4], [-762.5, 936.6], [-760.4, 948.9], [-754.2, 947.5]], front: { ...BLUE, storeyWeights: [3.4, 3.4] }, slopes: [[.064, .467, 29.04], [-.086, -.467, 34.89]], eaves: 29, ridge: 31.9 },
  { floors: 2, built: 2023, like: 4644, ring: [[-762.5, 936.6], [-768.8, 937.7], [-766.5, 950.2], [-760.4, 948.9]], front: { ...BLUE, storeyWeights: [3.4, 3.4] }, slopes: [[.079, .441, 29.26], [-.087, -.427, 34.61]], eaves: 29.2, ridge: 31.9 },
  { floors: 5, like: 300, ring: EAST, front: { ...FLATS, ground: 'w', rows: ['swss', 'swss', 'swss', 'swss'], storeyWeights: [2.6, 3.1, 3.1, 3.1, 3.2] }, slopes: moved([[-.064, -.291, 43.22], [.064, .285, 48.45]], L, CUT), eaves: 43.2, ridge: 45.9, more: EAST_ROOF },
];

export function canoAmores(plots) {
  if (!Object.entries(HOUSES).every(([no, { first }]) => same(plots[no], first))) return;
  for (const [no, { ring, floors, front }] of Object.entries(HOUSES))
    plots[no] = { ...plots[no], ...(ring && { ring }), edge: 0, floors, sure: true, seen: { up: floors }, front: { from: 2026, ...structuredClone(front) } };
  for (const { like, ring, floors, built, front, slopes, eaves, ridge, more } of NEW) {
    const { age, zone, since, old, on, built: year } = plots[like];
    const m = [0, 1].map(k => ring.reduce((s, p) => s + p[k], 0) / ring.length);
    const size = Math.abs(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    plots.push({ built: built ?? year, age: built ? [2022, 2024, 'B'] : age, zone, since, old, ...(on && { on }), floors, sure: true, ring, m, size, seen: { up: floors }, edge: 0,
      front: { from: 2026, ...structuredClone(front), profile: roof(ring, slopes, eaves, ridge, structuredClone(more)) } });
  }
}
